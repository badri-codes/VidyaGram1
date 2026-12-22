// VidyaGram - Local-First Express 5 REST API Server
// Created by Team AROHA

import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  displayDbPath,
  getDb,
  closeDb,
  getFullState,
  replaceFullState,
  verifyPin,
  createProfile,
  deleteProfile,
  upsertAttendance,
  upsertMark,
  addRemark,
  addDoubt,
  patchDoubt,
  addNotice,
  deleteNotice,
  upsertScholarship,
  upsertProgress,
  patchSettings,
  resetToSeed,
} from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3001;
const HOST = '0.0.0.0';

// Initialize DB & seed on startup
getDb();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

// Controlled CORS for localhost & private LAN origins (phones on same Wi-Fi/hotspot)
function isAllowedOrigin(origin) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') {
      return true;
    }
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    const match172 = /^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(host);
    if (match172) {
      const second = Number(match172[1]);
      if (second >= 16 && second <= 31) return true;
    }
    return false;
  } catch {
    return false;
  }
}

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Confirm-Reset');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

// Lightweight validation helpers
function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

function isNonEmptyString(val, maxLen = 500) {
  return typeof val === 'string' && val.trim().length > 0 && val.trim().length <= maxLen;
}

function isFiniteNum(val) {
  return typeof val === 'number' && Number.isFinite(val);
}

// Simple in-memory PIN verification throttle (per IP + profileId)
const pinAttempts = new Map();
const PIN_WINDOW_MS = 60_000;
const PIN_MAX_ATTEMPTS = 10;

function checkPinThrottle(key) {
  const now = Date.now();
  const entry = pinAttempts.get(key);
  if (!entry || now - entry.windowStart > PIN_WINDOW_MS) {
    pinAttempts.set(key, { count: 1, windowStart: now });
    return true;
  }
  entry.count += 1;
  return entry.count <= PIN_MAX_ATTEMPTS;
}

// --- /api/local/* Routes ---

app.get('/api/local/health', (req, res) => {
  res.json({
    ok: true,
    storage: 'sqlite',
    dbPath: displayDbPath,
    version: 1,
  });
});

app.get('/api/local/state', (req, res) => {
  res.json(getFullState());
});

app.put('/api/local/state', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || !Array.isArray(body.accounts)) {
    return badRequest(res, 'Request body must include an accounts array.');
  }
  const next = replaceFullState(body);
  res.json({ ok: true, meta: next.meta });
});

app.post('/api/local/auth/verify', (req, res) => {
  const { profileId, pin } = req.body || {};
  if (!isNonEmptyString(profileId, 120) || typeof pin !== 'string' || !/^\d{4}$/.test(pin)) {
    return badRequest(res, 'Valid profileId and 4-digit pin are required.');
  }
  const throttleKey = `${req.ip || 'local'}::${profileId.trim()}`;
  if (!checkPinThrottle(throttleKey)) {
    return res.status(429).json({ ok: false, error: 'Too many PIN attempts. Please wait a minute.' });
  }
  const result = verifyPin(profileId.trim(), pin);
  if (!result.ok) {
    return res.status(401).json({ ok: false, error: 'Invalid PIN.' });
  }
  pinAttempts.delete(throttleKey);
  res.json({ ok: true, profile: result.profile });
});

app.post('/api/local/profiles', (req, res) => {
  const body = req.body || {};
  if (!isNonEmptyString(body.name, 120)) {
    return badRequest(res, 'Profile name is required.');
  }
  const allowedRoles = ['student', 'parent', 'teacher', 'admin'];
  if (!allowedRoles.includes(body.role)) {
    return badRequest(res, 'Role must be one of student, parent, teacher, admin.');
  }
  if (body.pinCode !== undefined && body.pinCode !== '' && !/^\d{4}$/.test(String(body.pinCode))) {
    return badRequest(res, 'PIN must be exactly 4 digits.');
  }
  const profile = createProfile(body);
  res.status(201).json({ ok: true, profile });
});

app.delete('/api/local/profiles/:id', (req, res) => {
  const id = String(req.params.id || '').trim();
  if (!id || id.length > 120) return badRequest(res, 'Valid profile id is required.');
  const result = deleteProfile(id);
  if (!result.ok) {
    return res.status(result.status || 400).json({ error: result.error || 'Could not delete profile.' });
  }
  res.json({ ok: true, id: result.id });
});

app.post('/api/local/attendance', (req, res) => {
  const { studentId, date, status, markedBy, remarks } = req.body || {};
  if (!isNonEmptyString(studentId, 120)) return badRequest(res, 'studentId is required.');
  if (!isNonEmptyString(date, 32) || !/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
    return badRequest(res, 'date must be YYYY-MM-DD.');
  }
  if (!['present', 'absent', 'late', 'excused'].includes(status)) {
    return badRequest(res, 'status must be present, absent, late, or excused.');
  }
  const record = upsertAttendance({
    studentId: studentId.trim(),
    date: date.trim(),
    status,
    markedBy: typeof markedBy === 'string' ? markedBy.slice(0, 120) : null,
    remarks: typeof remarks === 'string' ? remarks.slice(0, 300) : '',
  });
  res.status(201).json({ ok: true, record });
});

app.post('/api/local/marks', (req, res) => {
  const { id, studentId, subject, score, maxScore, ut1, midterm, grade, term, teacher } = req.body || {};
  if (!isNonEmptyString(studentId, 120) || !isNonEmptyString(subject, 120)) {
    return badRequest(res, 'studentId and subject are required.');
  }
  const primaryScore = midterm !== undefined ? Number(midterm) : Number(score);
  if (!Number.isFinite(primaryScore) || primaryScore < 0) {
    return badRequest(res, 'score/midterm must be a non-negative finite number.');
  }
  const max = maxScore !== undefined ? Number(maxScore) : 80;
  if (!Number.isFinite(max) || max <= 0) {
    return badRequest(res, 'maxScore must be a positive finite number.');
  }
  const record = upsertMark({
    id: typeof id === 'string' ? id.slice(0, 120) : undefined,
    studentId: studentId.trim(),
    subject: subject.trim(),
    score: primaryScore,
    maxScore: max,
    ut1: ut1 !== undefined && isFiniteNum(Number(ut1)) ? Number(ut1) : undefined,
    midterm: primaryScore,
    grade: typeof grade === 'string' ? grade.slice(0, 16) : null,
    term: typeof term === 'string' ? term.slice(0, 40) : 'midterm',
    teacher: typeof teacher === 'string' ? teacher.slice(0, 120) : null,
  });
  res.status(201).json({ ok: true, record });
});

app.post('/api/local/remarks', (req, res) => {
  const { id, studentId, teacherId, teacherName, text, category, date } = req.body || {};
  if (!isNonEmptyString(studentId, 120) || !isNonEmptyString(text, 1000)) {
    return badRequest(res, 'studentId and text are required.');
  }
  const remark = addRemark({
    id: typeof id === 'string' ? id.slice(0, 120) : undefined,
    studentId: studentId.trim(),
    teacherId: typeof teacherId === 'string' ? teacherId.slice(0, 120) : null,
    teacherName: typeof teacherName === 'string' && teacherName.trim() ? teacherName.trim().slice(0, 120) : 'Teacher',
    text: text.trim(),
    category: typeof category === 'string' ? category.slice(0, 40) : 'general',
    date: typeof date === 'string' ? date.slice(0, 32) : undefined,
  });
  res.status(201).json({ ok: true, remark });
});

app.post('/api/local/doubts', (req, res) => {
  const { id, studentId, studentName, classId, className, subject, topic, question, aiAssisted } = req.body || {};
  if (!isNonEmptyString(question, 2000)) return badRequest(res, 'question is required.');
  if (!isNonEmptyString(subject, 120)) return badRequest(res, 'subject is required.');
  const doubt = addDoubt({
    id: typeof id === 'string' ? id.slice(0, 120) : undefined,
    studentId: typeof studentId === 'string' ? studentId.slice(0, 120) : null,
    studentName: typeof studentName === 'string' && studentName.trim() ? studentName.trim().slice(0, 120) : 'Student',
    classId: typeof classId === 'string' ? classId.slice(0, 60) : 'cls-8a',
    className: typeof className === 'string' ? className.slice(0, 60) : null,
    subject: subject.trim(),
    topic: typeof topic === 'string' ? topic.slice(0, 160) : '',
    question: question.trim(),
    aiAssisted: Boolean(aiAssisted),
  });
  res.status(201).json({ ok: true, doubt });
});

app.patch('/api/local/doubts/:id', (req, res) => {
  const id = String(req.params.id || '').trim();
  if (!id || id.length > 120) return badRequest(res, 'Valid doubt id is required.');
  const { reply, repliedBy, status, repliedAt } = req.body || {};
  if (status !== undefined && !['open', 'resolved', 'closed'].includes(status)) {
    return badRequest(res, 'status must be open, resolved, or closed.');
  }
  const updated = patchDoubt(id, {
    reply: typeof reply === 'string' ? reply.trim().slice(0, 2000) : undefined,
    repliedBy: typeof repliedBy === 'string' ? repliedBy.trim().slice(0, 120) : undefined,
    status,
    repliedAt: typeof repliedAt === 'string' ? repliedAt.slice(0, 64) : undefined,
  });
  if (!updated) return res.status(404).json({ error: 'Doubt not found.' });
  res.json({ ok: true, doubt: updated });
});

app.post('/api/local/notices', (req, res) => {
  const { id, title, body, category, audience, author, authorName, pinned, date } = req.body || {};
  if (!isNonEmptyString(title, 200) || !isNonEmptyString(body, 2000)) {
    return badRequest(res, 'title and body are required.');
  }
  const notice = addNotice({
    id: typeof id === 'string' ? id.slice(0, 120) : undefined,
    title: title.trim(),
    body: body.trim(),
    category: typeof category === 'string' ? category.slice(0, 40) : 'announcement',
    audience: typeof audience === 'string' ? audience.slice(0, 40) : 'all',
    author: typeof author === 'string' ? author.slice(0, 120) : undefined,
    authorName: typeof authorName === 'string' ? authorName.slice(0, 120) : undefined,
    pinned: Boolean(pinned),
    date: typeof date === 'string' ? date.slice(0, 32) : undefined,
  });
  res.status(201).json({ ok: true, notice });
});

app.delete('/api/local/notices/:id', (req, res) => {
  const id = String(req.params.id || '').trim();
  if (!id || id.length > 120) return badRequest(res, 'Valid notice id is required.');
  const result = deleteNotice(id);
  if (!result.ok) return res.status(404).json({ error: 'Notice not found.' });
  res.json(result);
});

app.post('/api/local/scholarships', (req, res) => {
  const body = req.body || {};
  const title = body.name || body.title;
  if (!isNonEmptyString(title, 250)) {
    return badRequest(res, 'Scholarship name/title is required.');
  }
  const scholarship = upsertScholarship(body);
  res.status(201).json({ ok: true, scholarship });
});

app.post('/api/local/progress', (req, res) => {
  const { profileId, itemType, itemId, completed, progressPct, data } = req.body || {};
  if (!isNonEmptyString(profileId, 120) || !isNonEmptyString(itemType, 60) || !isNonEmptyString(itemId, 160)) {
    return badRequest(res, 'profileId, itemType, and itemId are required.');
  }
  if (progressPct !== undefined && !Number.isFinite(Number(progressPct))) {
    return badRequest(res, 'progressPct must be a finite number.');
  }
  const record = upsertProgress({
    profileId: profileId.trim(),
    itemType: itemType.trim(),
    itemId: itemId.trim(),
    completed: Boolean(completed),
    progressPct: progressPct !== undefined ? Number(progressPct) : undefined,
    data: data && typeof data === 'object' ? data : {},
  });
  res.status(201).json({ ok: true, record });
});

app.patch('/api/local/settings', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return badRequest(res, 'Settings patch must be a JSON object.');
  }
  const updated = patchSettings(body);
  res.json({ ok: true, updated });
});

app.post('/api/local/reset', (req, res) => {
  const confirmed =
    String(req.headers['x-confirm-reset'] || '').toLowerCase() === 'true' ||
    req.body?.confirm === true;
  if (!confirmed) {
    return res.status(400).json({ error: 'Reset requires header X-Confirm-Reset: true or body { confirm: true }.' });
  }
  const state = resetToSeed();
  res.json({ ok: true, meta: state.meta });
});

// Unknown /api/local/* route -> JSON 404
app.use('/api/local', (req, res) => {
  res.status(404).json({ error: 'Local API endpoint not found.' });
});

// Optional local production static serving (ONLY when RUN_PROD_LOCAL === '1')
if (process.env.RUN_PROD_LOCAL === '1') {
  const distDir = path.join(REPO_ROOT, 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    // Express 5 catch-all syntax (never use '*')
    app.get('/{*splat}', (req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
}

// Global JSON error handler (no stack-trace leaks)
app.use((err, req, res, _next) => {
  const status = Number.isInteger(err?.status) ? err.status : (err?.type === 'entity.parse.failed' ? 400 : 500);
  const message = status >= 500 ? 'Internal server error.' : (err?.message || 'Bad request.');
  if (status >= 500) {
    console.error('[vidyagram-local-api]', err?.message || err);
  }
  res.status(status).json({ error: message });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`VidyaGram local API listening on http://${HOST}:${PORT} (SQLite: ${displayDbPath})`);
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(() => {
    closeDb();
    process.exit(0);
  });
  setTimeout(() => {
    closeDb();
    process.exit(0);
  }, 2000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
