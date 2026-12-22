// VidyaGram - Local-First SQLite Database Layer (Node built-in node:sqlite)
// Created by Team AROHA

import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  INITIAL_ACCOUNTS,
  INITIAL_ACCOUNT_DATA,
  INITIAL_CLASSES,
  INITIAL_LIVE_SESSIONS,
  INITIAL_RECORDINGS,
  INITIAL_MATERIALS,
  INITIAL_QUIZZES,
  INITIAL_DOUBTS,
  INITIAL_SCHOLARSHIPS,
  INITIAL_LIBRARY_BOOKS,
  INITIAL_SCHOOL_SETTINGS,
  INITIAL_HOMEWORK,
  INITIAL_NOTICES,
  INITIAL_SYLLABUS_UNITS,
  INITIAL_TEACHER_REMARKS,
} from '../src/data/demoAccounts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_DB_PATH = path.join(REPO_ROOT, 'data', 'vidyagram.db');

export const dbPath = process.env.VIDYAGRAM_DB_PATH
  ? path.resolve(process.env.VIDYAGRAM_DB_PATH)
  : DEFAULT_DB_PATH;

export const displayDbPath = path.relative(REPO_ROOT, dbPath).replace(/\\/g, '/') || 'data/vidyagram.db';

const ALLOWED_ROLES = new Set(['student', 'parent', 'teacher', 'admin']);
const SEED_FEEDBACKS = [
  {
    id: 'fb-01',
    author: 'Ramesh Sharma (Parent)',
    role: 'parent',
    category: 'Suggestion',
    message: 'Offline audio lessons help both Aarav and Ananya revise on our single shared phone without burning data.',
    status: 'In Review',
    submittedAt: '2026-11-24',
  },
];

let dbInstance = null;

function nowIso() {
  return new Date().toISOString();
}

function safeJsonParse(raw, fallback) {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function toJson(val, fallback = {}) {
  try {
    return JSON.stringify(val === undefined ? fallback : val);
  } catch {
    return JSON.stringify(fallback);
  }
}

function hashPin(pin, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return { salt, hash };
}

function verifyPinHash(pin, salt, expectedHash) {
  if (typeof pin !== 'string' && typeof pin !== 'number') return false;
  if (!salt || !expectedHash) return false;
  const computedHex = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  const computedBuf = Buffer.from(computedHex, 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (computedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(computedBuf, expectedBuf);
}

function stripSensitive(profile) {
  if (!profile || typeof profile !== 'object') return profile;
  const clone = { ...profile };
  delete clone.pin_hash;
  delete clone.pin_salt;
  delete clone.pinCode;
  return clone;
}

function normalizeRole(role) {
  return ALLOWED_ROLES.has(role) ? role : 'student';
}

function runInTransaction(db, fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback errors if already closed/aborted
    }
    throw err;
  }
}

function setSettingRow(db, key, value, updatedAt = nowIso()) {
  db.prepare(
    `INSERT INTO settings (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(key, toJson(value, null), updatedAt);
}

function getSettingRow(db, key, fallback = null) {
  const row = db.prepare('SELECT value_json FROM settings WHERE key = ?').get(key);
  if (!row) return fallback;
  return safeJsonParse(row.value_json, fallback);
}

function touchMeta(db, updatedAt = nowIso()) {
  setSettingRow(db, 'meta', { updatedAt, version: 1 }, updatedAt);
  return updatedAt;
}

function createSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student','parent','teacher','admin')),
      class_name TEXT,
      school_id TEXT,
      pin_hash TEXT NOT NULL,
      pin_salt TEXT NOT NULL,
      avatar TEXT,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      marked_by TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(student_id, date)
    );

    CREATE TABLE IF NOT EXISTS marks (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      score REAL NOT NULL,
      max_score REAL NOT NULL,
      grade TEXT,
      term TEXT NOT NULL DEFAULT 'midterm',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS remarks (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      teacher_id TEXT,
      teacher_name TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS doubts (
      id TEXT PRIMARY KEY,
      student_id TEXT,
      student_name TEXT NOT NULL,
      class_name TEXT,
      subject TEXT NOT NULL,
      question TEXT NOT NULL,
      reply TEXT,
      replied_by TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notices (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      category TEXT,
      author_name TEXT,
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scholarships (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      eligibility TEXT,
      amount TEXT,
      deadline TEXT,
      link TEXT,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS learning_progress (
      profile_id TEXT NOT NULL,
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      progress_pct REAL NOT NULL DEFAULT 0,
      data_json TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL,
      PRIMARY KEY(profile_id, item_type, item_id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function buildSeedSnapshot() {
  return {
    accounts: structuredClone(INITIAL_ACCOUNTS),
    accountDataMap: structuredClone(INITIAL_ACCOUNT_DATA),
    classes: structuredClone(INITIAL_CLASSES),
    liveSessions: structuredClone(INITIAL_LIVE_SESSIONS),
    recordings: structuredClone(INITIAL_RECORDINGS),
    materials: structuredClone(INITIAL_MATERIALS),
    quizzes: structuredClone(INITIAL_QUIZZES),
    doubts: structuredClone(INITIAL_DOUBTS),
    scholarships: structuredClone(INITIAL_SCHOLARSHIPS),
    feedbacks: structuredClone(SEED_FEEDBACKS),
    libraryBooks: structuredClone(INITIAL_LIBRARY_BOOKS),
    schoolSettings: structuredClone(INITIAL_SCHOOL_SETTINGS),
    attendanceThreshold: INITIAL_SCHOOL_SETTINGS.attendanceThreshold ?? 75,
    leaderboardEnabled: true,
    homework: structuredClone(INITIAL_HOMEWORK),
    notices: structuredClone(INITIAL_NOTICES),
    syllabusUnits: structuredClone(INITIAL_SYLLABUS_UNITS),
    teacherRemarks: structuredClone(INITIAL_TEACHER_REMARKS),
  };
}

function writeSnapshotRows(db, snapshot, existingPins = new Map()) {
  const ts = nowIso();

  // Clear relational tables inside caller transaction
  db.exec(`
    DELETE FROM profiles;
    DELETE FROM attendance;
    DELETE FROM marks;
    DELETE FROM remarks;
    DELETE FROM doubts;
    DELETE FROM notices;
    DELETE FROM scholarships;
    DELETE FROM learning_progress;
    DELETE FROM settings;
  `);

  const insertProfile = db.prepare(`
    INSERT INTO profiles (id, name, role, class_name, school_id, pin_hash, pin_salt, avatar, metadata_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAttendance = db.prepare(`
    INSERT INTO attendance (id, student_id, date, status, marked_by, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(student_id, date) DO UPDATE SET
      status = excluded.status,
      marked_by = excluded.marked_by,
      updated_at = excluded.updated_at
  `);
  const insertMark = db.prepare(`
    INSERT INTO marks (id, student_id, subject, score, max_score, grade, term, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRemark = db.prepare(`
    INSERT INTO remarks (id, student_id, teacher_id, teacher_name, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertDoubt = db.prepare(`
    INSERT INTO doubts (id, student_id, student_name, class_name, subject, question, reply, replied_by, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertNotice = db.prepare(`
    INSERT INTO notices (id, title, body, category, author_name, pinned, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertScholarship = db.prepare(`
    INSERT INTO scholarships (id, title, eligibility, amount, deadline, link, metadata_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertProgress = db.prepare(`
    INSERT INTO learning_progress (profile_id, item_type, item_id, completed, progress_pct, data_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(profile_id, item_type, item_id) DO UPDATE SET
      completed = excluded.completed,
      progress_pct = excluded.progress_pct,
      data_json = excluded.data_json,
      updated_at = excluded.updated_at
  `);

  const accounts = Array.isArray(snapshot.accounts) ? snapshot.accounts : [];
  const accountOrder = [];
  accounts.forEach((acc, idx) => {
    if (!acc || !acc.id || !acc.name) return;
    accountOrder.push(String(acc.id));
    const priorPin = existingPins.get(String(acc.id));
    let pinSalt;
    let pinHash;
    if (acc.pinCode !== undefined && acc.pinCode !== null && String(acc.pinCode) !== '') {
      const hashed = hashPin(String(acc.pinCode));
      pinSalt = hashed.salt;
      pinHash = hashed.hash;
    } else if (priorPin) {
      pinSalt = priorPin.salt;
      pinHash = priorPin.hash;
    } else {
      const hashed = hashPin('1234');
      pinSalt = hashed.salt;
      pinHash = hashed.hash;
    }
    const meta = stripSensitive({ ...acc, _order: idx });
    insertProfile.run(
      String(acc.id),
      String(acc.name),
      normalizeRole(acc.role),
      acc.className ? String(acc.className) : null,
      acc.school ? String(acc.school) : 'GHS Rampur 01',
      pinHash,
      pinSalt,
      acc.avatar ? String(acc.avatar) : null,
      toJson(meta, {}),
      ts
    );
  });

  const attendanceMeta = {};
  const marksMeta = {};
  const marksOrder = {};
  const accountDataKeys = [];
  const accountDataMap = snapshot.accountDataMap && typeof snapshot.accountDataMap === 'object'
    ? snapshot.accountDataMap
    : {};

  for (const [profileId, data] of Object.entries(accountDataMap)) {
    if (!data || typeof data !== 'object') continue;
    accountDataKeys.push(profileId);

    // Attendance records
    const attendanceRecords = Array.isArray(data.attendanceRecords) ? data.attendanceRecords : [];
    for (const rec of attendanceRecords) {
      if (!rec || !rec.date) continue;
      const dateStr = String(rec.date);
      const id = `att-${profileId}-${dateStr}`;
      insertAttendance.run(
        id,
        profileId,
        dateStr,
        String(rec.status || 'present'),
        rec.markedBy ? String(rec.markedBy) : null,
        ts
      );
      if (rec.remarks !== undefined) {
        attendanceMeta[`${profileId}::${dateStr}`] = { remarks: rec.remarks };
      }
    }

    // Student marks
    const studentMarks = Array.isArray(data.studentMarks) ? data.studentMarks : [];
    marksOrder[profileId] = [];
    studentMarks.forEach((mark, idx) => {
      if (!mark || !mark.subject) return;
      const subjectStr = String(mark.subject);
      const id = mark.id ? String(mark.id) : `mark-${profileId}-${idx}-${subjectStr.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const score = Number.isFinite(Number(mark.midterm))
        ? Number(mark.midterm)
        : Number.isFinite(Number(mark.score))
          ? Number(mark.score)
          : 0;
      const maxScore = Number.isFinite(Number(mark.maxMarks))
        ? Number(mark.maxMarks)
        : Number.isFinite(Number(mark.maxScore))
          ? Number(mark.maxScore)
          : 80;
      insertMark.run(
        id,
        profileId,
        subjectStr,
        score,
        maxScore,
        mark.grade ? String(mark.grade) : null,
        mark.term ? String(mark.term) : 'midterm',
        ts
      );
      marksOrder[profileId].push(id);
      marksMeta[id] = {
        ...mark,
        _order: idx,
      };
    });

    // Completed labs
    const completedLabs = Array.isArray(data.completedLabs) ? data.completedLabs : [];
    for (const labEntry of completedLabs) {
      const labId = typeof labEntry === 'string' ? labEntry : labEntry?.id;
      if (!labId) continue;
      insertProgress.run(
        profileId,
        'lab',
        String(labId),
        1,
        100,
        typeof labEntry === 'object' ? toJson(labEntry, {}) : toJson({ id: String(labId) }, {}),
        ts
      );
    }

    // Downloads
    const downloads = Array.isArray(data.downloads) ? data.downloads : [];
    downloads.forEach((d, idx) => {
      if (!d || !d.id) return;
      insertProgress.run(
        profileId,
        'download',
        String(d.id),
        d.completed ? 1 : 0,
        d.completed ? 100 : 0,
        toJson({ ...d, _order: idx }, {}),
        ts
      );
    });

    // Quiz attempts
    const quizAttempts = Array.isArray(data.quizAttempts) ? data.quizAttempts : [];
    quizAttempts.forEach((a, idx) => {
      if (!a || !a.quizId) return;
      insertProgress.run(
        profileId,
        'quiz_attempt',
        String(a.quizId),
        1,
        Number.isFinite(Number(a.percentage)) ? Number(a.percentage) : 0,
        toJson({ ...a, _order: idx }, {}),
        ts
      );
    });

    // Subjects
    const subjects = Array.isArray(data.subjects) ? data.subjects : [];
    subjects.forEach((subj, idx) => {
      if (!subj || !subj.id) return;
      const pct = Number.isFinite(Number(subj.progress)) ? Number(subj.progress) : 0;
      insertProgress.run(
        profileId,
        'subject',
        String(subj.id),
        pct >= 100 ? 1 : 0,
        pct,
        toJson({ ...subj, _order: idx }, {}),
        ts
      );
    });

    // Chapter status map
    if (data.chapterStatusMap && typeof data.chapterStatusMap === 'object') {
      for (const [subjectId, chapters] of Object.entries(data.chapterStatusMap)) {
        if (!chapters || typeof chapters !== 'object') continue;
        for (const [chapterId, status] of Object.entries(chapters)) {
          insertProgress.run(
            profileId,
            'chapter',
            `${subjectId}::${chapterId}`,
            status === 'completed' ? 1 : 0,
            status === 'completed' ? 100 : status === 'in_progress' ? 50 : 0,
            toJson({ subjectId, chapterId, status }, {}),
            ts
          );
        }
      }
    }

    // Continue lesson
    if (data.continueLesson && typeof data.continueLesson === 'object') {
      const pct = Number.isFinite(Number(data.continueLesson.progress))
        ? Number(data.continueLesson.progress)
        : 0;
      insertProgress.run(
        profileId,
        'continue_lesson',
        'current',
        pct >= 100 ? 1 : 0,
        pct,
        toJson(data.continueLesson, {}),
        ts
      );
    }

    // Notifications
    const notifications = Array.isArray(data.notifications) ? data.notifications : [];
    notifications.forEach((notif, idx) => {
      if (!notif || !notif.id) return;
      insertProgress.run(
        profileId,
        'notification',
        String(notif.id),
        notif.read ? 1 : 0,
        notif.read ? 100 : 0,
        toJson({ ...notif, _order: idx }, {}),
        ts
      );
    });

    // Badges
    const badges = Array.isArray(data.badges) ? data.badges : [];
    badges.forEach((badge, idx) => {
      if (!badge || !badge.id) return;
      insertProgress.run(
        profileId,
        'badge',
        String(badge.id),
        1,
        100,
        toJson({ ...badge, _order: idx }, {}),
        ts
      );
    });
  }

  // Syllabus units (school-wide)
  const syllabusUnits = Array.isArray(snapshot.syllabusUnits) ? snapshot.syllabusUnits : [];
  syllabusUnits.forEach((unit, idx) => {
    if (!unit || !unit.id) return;
    insertProgress.run(
      'school',
      'syllabus',
      String(unit.id),
      unit.completed ? 1 : 0,
      unit.completed ? 100 : 0,
      toJson({ ...unit, _order: idx }, {}),
      unit.updatedAt ? String(unit.updatedAt) : ts
    );
  });

  // Teacher remarks
  const remarksMeta = {};
  const remarksOrder = [];
  const teacherRemarks = Array.isArray(snapshot.teacherRemarks) ? snapshot.teacherRemarks : [];
  teacherRemarks.forEach((rem, idx) => {
    if (!rem || !rem.id || !rem.studentId || !rem.text) return;
    const id = String(rem.id);
    remarksOrder.push(id);
    insertRemark.run(
      id,
      String(rem.studentId),
      rem.teacherId ? String(rem.teacherId) : null,
      String(rem.teacherName || 'Teacher'),
      String(rem.text),
      String(rem.date || ts.slice(0, 10))
    );
    remarksMeta[id] = {
      category: rem.category || 'general',
      date: rem.date || ts.slice(0, 10),
      _order: idx,
    };
  });

  // Doubts
  const doubtsMeta = {};
  const doubtsOrder = [];
  const doubts = Array.isArray(snapshot.doubts) ? snapshot.doubts : [];
  doubts.forEach((d, idx) => {
    if (!d || !d.id || !d.question) return;
    const id = String(d.id);
    doubtsOrder.push(id);
    const replyText = d.teacherReply?.text ?? (typeof d.reply === 'string' ? d.reply : null);
    const repliedBy = d.teacherReply?.teacherName ?? (d.repliedBy ? String(d.repliedBy) : null);
    const repliedAt = d.teacherReply?.repliedAt ?? (d.repliedAt ? String(d.repliedAt) : null);
    insertDoubt.run(
      id,
      d.studentId ? String(d.studentId) : null,
      String(d.studentName || 'Student'),
      d.className ? String(d.className) : (d.classId ? String(d.classId) : null),
      String(d.subject || 'General'),
      String(d.question),
      replyText ? String(replyText) : null,
      repliedBy ? String(repliedBy) : null,
      String(d.status || (replyText ? 'resolved' : 'open')),
      String(d.createdAt || ts),
      String(repliedAt || d.updatedAt || d.createdAt || ts)
    );
    doubtsMeta[id] = {
      classId: d.classId || null,
      topic: d.topic || null,
      aiAssisted: Boolean(d.aiAssisted),
      repliedAt,
      _order: idx,
    };
  });

  // Notices
  const noticesMeta = {};
  const noticesOrder = [];
  const notices = Array.isArray(snapshot.notices) ? snapshot.notices : [];
  notices.forEach((n, idx) => {
    if (!n || !n.id || !n.title) return;
    const id = String(n.id);
    noticesOrder.push(id);
    insertNotice.run(
      id,
      String(n.title),
      String(n.body || ''),
      n.category ? String(n.category) : 'announcement',
      n.author ? String(n.author) : (n.authorName ? String(n.authorName) : 'School Admin'),
      n.pinned ? 1 : 0,
      String(n.date || n.createdAt || ts.slice(0, 10))
    );
    noticesMeta[id] = {
      audience: n.audience || 'all',
      date: n.date || n.createdAt || ts.slice(0, 10),
      _order: idx,
    };
  });

  // Scholarships
  const scholarshipsOrder = [];
  const scholarships = Array.isArray(snapshot.scholarships) ? snapshot.scholarships : [];
  scholarships.forEach((s, idx) => {
    if (!s || !s.id) return;
    const id = String(s.id);
    scholarshipsOrder.push(id);
    const title = String(s.name || s.title || 'Scholarship');
    const link = s.officialUrl || s.link || null;
    insertScholarship.run(
      id,
      title,
      s.eligibility ? String(s.eligibility) : null,
      s.amount ? String(s.amount) : null,
      s.deadline ? String(s.deadline) : null,
      link ? String(link) : null,
      toJson({ ...s, _order: idx }, {}),
      ts
    );
  });

  // Settings / shared collections
  setSettingRow(db, 'schoolSettings', snapshot.schoolSettings || INITIAL_SCHOOL_SETTINGS, ts);
  setSettingRow(
    db,
    'attendanceThreshold',
    Number.isFinite(Number(snapshot.attendanceThreshold))
      ? Number(snapshot.attendanceThreshold)
      : (INITIAL_SCHOOL_SETTINGS.attendanceThreshold ?? 75),
    ts
  );
  setSettingRow(
    db,
    'leaderboardEnabled',
    snapshot.leaderboardEnabled !== undefined ? Boolean(snapshot.leaderboardEnabled) : true,
    ts
  );
  setSettingRow(db, 'classes', Array.isArray(snapshot.classes) ? snapshot.classes : INITIAL_CLASSES, ts);
  setSettingRow(db, 'liveSessions', Array.isArray(snapshot.liveSessions) ? snapshot.liveSessions : INITIAL_LIVE_SESSIONS, ts);
  setSettingRow(db, 'recordings', Array.isArray(snapshot.recordings) ? snapshot.recordings : INITIAL_RECORDINGS, ts);
  setSettingRow(db, 'materials', Array.isArray(snapshot.materials) ? snapshot.materials : INITIAL_MATERIALS, ts);
  setSettingRow(db, 'quizzes', Array.isArray(snapshot.quizzes) ? snapshot.quizzes : INITIAL_QUIZZES, ts);
  setSettingRow(db, 'feedbacks', Array.isArray(snapshot.feedbacks) ? snapshot.feedbacks : SEED_FEEDBACKS, ts);
  setSettingRow(db, 'libraryBooks', Array.isArray(snapshot.libraryBooks) ? snapshot.libraryBooks : INITIAL_LIBRARY_BOOKS, ts);
  setSettingRow(db, 'homework', Array.isArray(snapshot.homework) ? snapshot.homework : INITIAL_HOMEWORK, ts);
  setSettingRow(db, 'accounts_order', accountOrder, ts);
  setSettingRow(db, 'account_data_keys', accountDataKeys, ts);
  setSettingRow(db, 'attendance_meta', attendanceMeta, ts);
  setSettingRow(db, 'marks_meta', marksMeta, ts);
  setSettingRow(db, 'marks_order', marksOrder, ts);
  setSettingRow(db, 'remarks_meta', remarksMeta, ts);
  setSettingRow(db, 'remarks_order', remarksOrder, ts);
  setSettingRow(db, 'doubts_meta', doubtsMeta, ts);
  setSettingRow(db, 'doubts_order', doubtsOrder, ts);
  setSettingRow(db, 'notices_meta', noticesMeta, ts);
  setSettingRow(db, 'notices_order', noticesOrder, ts);
  setSettingRow(db, 'scholarships_order', scholarshipsOrder, ts);
  touchMeta(db, ts);
}

function seedIfEmpty(db) {
  const row = db.prepare('SELECT COUNT(*) AS count FROM profiles').get();
  if (row && Number(row.count) > 0) return;
  runInTransaction(db, () => {
    writeSnapshotRows(db, buildSeedSnapshot(), new Map());
  });
}

export function getDb() {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  createSchema(db);
  seedIfEmpty(db);
  dbInstance = db;
  return dbInstance;
}

export function closeDb() {
  if (!dbInstance) return;
  try {
    dbInstance.close();
  } finally {
    dbInstance = null;
  }
}

function profileRowToAccount(row) {
  const meta = safeJsonParse(row.metadata_json, {});
  const cleaned = stripSensitive({
    ...meta,
    id: row.id,
    name: row.name,
    role: row.role,
    className: row.class_name ?? meta.className,
    school: row.school_id ?? meta.school ?? 'GHS Rampur 01',
    avatar: row.avatar ?? meta.avatar,
  });
  delete cleaned._order;
  return cleaned;
}

function sortByOrder(items, orderList, getKey = (item) => item.id) {
  if (!Array.isArray(orderList) || !orderList.length) return items;
  const rank = new Map(orderList.map((id, i) => [id, i]));
  return [...items].sort((a, b) => {
    const ra = rank.has(getKey(a)) ? rank.get(getKey(a)) : Number.MAX_SAFE_INTEGER;
    const rb = rank.has(getKey(b)) ? rank.get(getKey(b)) : Number.MAX_SAFE_INTEGER;
    return ra - rb;
  });
}

function sortByEmbeddedOrder(items) {
  return [...items]
    .sort((a, b) => (a._order ?? Number.MAX_SAFE_INTEGER) - (b._order ?? Number.MAX_SAFE_INTEGER))
    .map((item) => {
      if (!item || typeof item !== 'object') return item;
      const clone = { ...item };
      delete clone._order;
      return clone;
    });
}

export function getFullState() {
  const db = getDb();

  // Profiles (never include pin_hash / pin_salt / pinCode)
  const profileRows = db.prepare(
    'SELECT id, name, role, class_name, school_id, avatar, metadata_json, created_at FROM profiles'
  ).all();
  const accountOrder = getSettingRow(db, 'accounts_order', []);
  const accounts = sortByOrder(
    profileRows.map(profileRowToAccount),
    accountOrder
  );

  // Account data map reconstruction
  const accountDataKeys = getSettingRow(db, 'account_data_keys', []);
  const attendanceMeta = getSettingRow(db, 'attendance_meta', {});
  const marksMeta = getSettingRow(db, 'marks_meta', {});
  const marksOrder = getSettingRow(db, 'marks_order', {});
  const accountDataMap = {};

  const ensureAccountBucket = (profileId) => {
    if (!accountDataMap[profileId]) {
      accountDataMap[profileId] = {
        completedLabs: [],
        continueLesson: null,
        subjects: [],
        attendanceRecords: [],
        quizAttempts: [],
        studentMarks: [],
        downloads: [],
        notifications: [],
        badges: [],
        chapterStatusMap: {},
      };
    }
    return accountDataMap[profileId];
  };

  for (const key of accountDataKeys) {
    ensureAccountBucket(key);
  }

  // Attendance rows
  const attRows = db.prepare(
    'SELECT id, student_id, date, status, marked_by, updated_at FROM attendance ORDER BY date DESC'
  ).all();
  for (const row of attRows) {
    const bucket = ensureAccountBucket(row.student_id);
    const meta = attendanceMeta[`${row.student_id}::${row.date}`] || {};
    const entry = {
      date: row.date,
      status: row.status,
      remarks: meta.remarks ?? '',
    };
    if (row.marked_by) entry.markedBy = row.marked_by;
    bucket.attendanceRecords.push(entry);
  }

  // Marks rows
  const markRows = db.prepare(
    'SELECT id, student_id, subject, score, max_score, grade, term, updated_at FROM marks'
  ).all();
  const marksByStudent = new Map();
  for (const row of markRows) {
    const meta = marksMeta[row.id] || {};
    const entry = {
      ...meta,
      subject: row.subject,
      maxMarks: meta.maxMarks ?? row.max_score,
      grade: row.grade ?? meta.grade ?? '',
      midterm: meta.midterm ?? row.score,
    };
    delete entry._order;
    if (!marksByStudent.has(row.student_id)) marksByStudent.set(row.student_id, []);
    marksByStudent.get(row.student_id).push({ id: row.id, _order: meta._order, entry });
  }
  for (const [studentId, list] of marksByStudent.entries()) {
    const bucket = ensureAccountBucket(studentId);
    const ordered = sortByOrder(
      list.sort((a, b) => (a._order ?? Number.MAX_SAFE_INTEGER) - (b._order ?? Number.MAX_SAFE_INTEGER)),
      marksOrder[studentId] || []
    );
    bucket.studentMarks = ordered.map((item) => item.entry);
  }

  // Learning progress rows
  const progressRows = db.prepare(
    'SELECT profile_id, item_type, item_id, completed, progress_pct, data_json, updated_at FROM learning_progress'
  ).all();
  const syllabusRaw = [];
  for (const row of progressRows) {
    const parsed = safeJsonParse(row.data_json, {});
    if (row.profile_id === 'school' && row.item_type === 'syllabus') {
      syllabusRaw.push({
        ...parsed,
        id: row.item_id,
        completed: Boolean(row.completed),
        updatedAt: parsed.updatedAt || row.updated_at,
      });
      continue;
    }
    const bucket = ensureAccountBucket(row.profile_id);
    switch (row.item_type) {
      case 'lab':
        bucket.completedLabs.push(row.item_id);
        break;
      case 'download':
        bucket.downloads.push({ ...parsed, id: row.item_id, completed: Boolean(row.completed) });
        break;
      case 'quiz_attempt':
        bucket.quizAttempts.push({ ...parsed, quizId: parsed.quizId || row.item_id });
        break;
      case 'subject':
        bucket.subjects.push({ ...parsed, id: row.item_id, progress: parsed.progress ?? row.progress_pct });
        break;
      case 'chapter': {
        const subjectId = parsed.subjectId || row.item_id.split('::')[0];
        const chapterId = parsed.chapterId || row.item_id.split('::')[1];
        if (subjectId && chapterId) {
          bucket.chapterStatusMap[subjectId] = bucket.chapterStatusMap[subjectId] || {};
          bucket.chapterStatusMap[subjectId][chapterId] = parsed.status || (row.completed ? 'completed' : 'upcoming');
        }
        break;
      }
      case 'continue_lesson':
        bucket.continueLesson = { ...parsed, progress: parsed.progress ?? row.progress_pct };
        break;
      case 'notification':
        bucket.notifications.push({ ...parsed, id: row.item_id, read: Boolean(row.completed) });
        break;
      case 'badge':
        bucket.badges.push({ ...parsed, id: row.item_id });
        break;
      default:
        break;
    }
  }

  for (const bucket of Object.values(accountDataMap)) {
    bucket.downloads = sortByEmbeddedOrder(bucket.downloads);
    bucket.quizAttempts = sortByEmbeddedOrder(bucket.quizAttempts);
    bucket.subjects = sortByEmbeddedOrder(bucket.subjects);
    bucket.notifications = sortByEmbeddedOrder(bucket.notifications);
    bucket.badges = sortByEmbeddedOrder(bucket.badges);
    if (!bucket.continueLesson) delete bucket.continueLesson;
    if (!Object.keys(bucket.chapterStatusMap).length) delete bucket.chapterStatusMap;
  }

  const syllabusUnits = sortByEmbeddedOrder(syllabusRaw);

  // Remarks
  const remarksMeta = getSettingRow(db, 'remarks_meta', {});
  const remarksOrder = getSettingRow(db, 'remarks_order', []);
  const remarkRows = db.prepare(
    'SELECT id, student_id, teacher_id, teacher_name, text, created_at FROM remarks ORDER BY created_at DESC'
  ).all();
  const teacherRemarks = sortByOrder(
    remarkRows.map((row) => {
      const meta = remarksMeta[row.id] || {};
      const item = {
        id: row.id,
        studentId: row.student_id,
        teacherName: row.teacher_name,
        text: row.text,
        date: meta.date || row.created_at,
        category: meta.category || 'general',
      };
      if (row.teacher_id) item.teacherId = row.teacher_id;
      return item;
    }),
    remarksOrder
  );

  // Doubts
  const doubtsMeta = getSettingRow(db, 'doubts_meta', {});
  const doubtsOrder = getSettingRow(db, 'doubts_order', []);
  const doubtRows = db.prepare(
    'SELECT id, student_id, student_name, class_name, subject, question, reply, replied_by, status, created_at, updated_at FROM doubts ORDER BY created_at DESC'
  ).all();
  const doubts = sortByOrder(
    doubtRows.map((row) => {
      const meta = doubtsMeta[row.id] || {};
      return {
        id: row.id,
        studentId: row.student_id,
        studentName: row.student_name,
        classId: meta.classId || row.class_name || 'cls-8a',
        subject: row.subject,
        topic: meta.topic || '',
        question: row.question,
        status: row.status,
        createdAt: row.created_at,
        teacherReply: row.reply
          ? {
              teacherName: row.replied_by || 'Meera Iyer',
              text: row.reply,
              repliedAt: meta.repliedAt || row.updated_at,
            }
          : null,
        aiAssisted: Boolean(meta.aiAssisted),
      };
    }),
    doubtsOrder
  );

  // Notices
  const noticesMeta = getSettingRow(db, 'notices_meta', {});
  const noticesOrder = getSettingRow(db, 'notices_order', []);
  const noticeRows = db.prepare(
    'SELECT id, title, body, category, author_name, pinned, created_at FROM notices ORDER BY pinned DESC, created_at DESC'
  ).all();
  const notices = sortByOrder(
    noticeRows.map((row) => {
      const meta = noticesMeta[row.id] || {};
      return {
        id: row.id,
        title: row.title,
        body: row.body,
        category: row.category || 'announcement',
        audience: meta.audience || 'all',
        author: row.author_name || 'School Admin',
        date: meta.date || row.created_at,
        pinned: Boolean(row.pinned),
      };
    }),
    noticesOrder
  );

  // Scholarships
  const scholarshipsOrder = getSettingRow(db, 'scholarships_order', []);
  const schRows = db.prepare(
    'SELECT id, title, eligibility, amount, deadline, link, metadata_json, created_at FROM scholarships'
  ).all();
  const scholarships = sortByOrder(
    schRows.map((row) => {
      const meta = safeJsonParse(row.metadata_json, {});
      const item = {
        ...meta,
        id: row.id,
        name: meta.name || row.title,
        eligibility: row.eligibility ?? meta.eligibility ?? '',
        amount: row.amount ?? meta.amount ?? '',
        deadline: row.deadline ?? meta.deadline ?? '',
        officialUrl: row.link ?? meta.officialUrl ?? '',
      };
      delete item._order;
      return item;
    }),
    scholarshipsOrder
  );

  const meta = getSettingRow(db, 'meta', { updatedAt: nowIso(), version: 1 });

  return {
    accounts,
    accountDataMap,
    classes: getSettingRow(db, 'classes', []),
    liveSessions: getSettingRow(db, 'liveSessions', []),
    recordings: getSettingRow(db, 'recordings', []),
    materials: getSettingRow(db, 'materials', []),
    quizzes: getSettingRow(db, 'quizzes', []),
    doubts,
    scholarships,
    feedbacks: getSettingRow(db, 'feedbacks', []),
    libraryBooks: getSettingRow(db, 'libraryBooks', []),
    schoolSettings: getSettingRow(db, 'schoolSettings', INITIAL_SCHOOL_SETTINGS),
    attendanceThreshold: getSettingRow(db, 'attendanceThreshold', 75),
    leaderboardEnabled: getSettingRow(db, 'leaderboardEnabled', true),
    homework: getSettingRow(db, 'homework', []),
    notices,
    syllabusUnits,
    teacherRemarks,
    meta,
  };
}

export function replaceFullState(snapshot) {
  const db = getDb();
  if (!snapshot || typeof snapshot !== 'object') {
    const err = new Error('Invalid state snapshot.');
    err.status = 400;
    throw err;
  }
  const existingRows = db.prepare('SELECT id, pin_hash, pin_salt FROM profiles').all();
  const existingPins = new Map(
    existingRows.map((r) => [r.id, { hash: r.pin_hash, salt: r.pin_salt }])
  );
  runInTransaction(db, () => {
    writeSnapshotRows(db, snapshot, existingPins);
  });
  return getFullState();
}

export function verifyPin(profileId, pin) {
  const db = getDb();
  const row = db.prepare(
    'SELECT id, name, role, class_name, school_id, pin_hash, pin_salt, avatar, metadata_json FROM profiles WHERE id = ?'
  ).get(String(profileId));
  if (!row) return { ok: false };
  const match = verifyPinHash(pin, row.pin_salt, row.pin_hash);
  if (!match) return { ok: false };
  return { ok: true, profile: profileRowToAccount(row) };
}

export function createProfile(payload) {
  const db = getDb();
  const ts = nowIso();
  const role = ALLOWED_ROLES.has(payload.role) ? payload.role : null;
  if (!role) {
    const err = new Error('Invalid role.');
    err.status = 400;
    throw err;
  }
  const rawPin = payload.pinCode !== undefined && payload.pinCode !== '' ? String(payload.pinCode) : '1234';
  if (!/^\d{4}$/.test(rawPin)) {
    const err = new Error('PIN must be exactly 4 digits.');
    err.status = 400;
    throw err;
  }
  const id = payload.id ? String(payload.id) : `acc-${Date.now()}`;
  const { salt, hash } = hashPin(rawPin);
  const className = payload.className
    ? String(payload.className)
    : role === 'student'
      ? 'Class 8'
      : role === 'admin'
        ? 'Admin Console'
        : role === 'teacher'
          ? 'Teacher Mode'
          : 'Parent View';
  const school = payload.school ? String(payload.school) : (getSettingRow(db, 'schoolSettings', INITIAL_SCHOOL_SETTINGS).schoolName || 'GHS Rampur 01');
  const avatar = payload.avatar ? String(payload.avatar) : (role === 'teacher' ? '👩‍🏫' : role === 'admin' ? '👨🏽‍💼' : '🧑‍🎓');

  const meta = stripSensitive({
    ...payload,
    id,
    name: String(payload.name).trim(),
    role,
    className,
    school,
    avatar,
    active: payload.active !== false,
    lockType: payload.lockType || 'none',
  });

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO profiles (id, name, role, class_name, school_id, pin_hash, pin_salt, avatar, metadata_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         role = excluded.role,
         class_name = excluded.class_name,
         school_id = excluded.school_id,
         pin_hash = excluded.pin_hash,
         pin_salt = excluded.pin_salt,
         avatar = excluded.avatar,
         metadata_json = excluded.metadata_json`
    ).run(id, meta.name, role, className, school, hash, salt, avatar, toJson(meta, {}), ts);

    const order = getSettingRow(db, 'accounts_order', []);
    if (!order.includes(id)) {
      setSettingRow(db, 'accounts_order', [...order, id], ts);
    }
    if (role === 'student') {
      const keys = getSettingRow(db, 'account_data_keys', []);
      if (!keys.includes(id)) setSettingRow(db, 'account_data_keys', [...keys, id], ts);
    }
    touchMeta(db, ts);
  });

  return stripSensitive(meta);
}

export function deleteProfile(id) {
  const db = getDb();
  const target = db.prepare('SELECT id, role FROM profiles WHERE id = ?').get(String(id));
  if (!target) {
    return { ok: false, status: 404, error: 'Profile not found.' };
  }
  if (target.role === 'admin') {
    const adminCount = db.prepare("SELECT COUNT(*) AS count FROM profiles WHERE role = 'admin'").get();
    if (Number(adminCount?.count || 0) <= 1) {
      return { ok: false, status: 409, error: 'Cannot remove the last admin profile.' };
    }
  }
  const ts = nowIso();
  runInTransaction(db, () => {
    db.prepare('DELETE FROM profiles WHERE id = ?').run(String(id));
    const order = getSettingRow(db, 'accounts_order', []);
    setSettingRow(db, 'accounts_order', order.filter((item) => item !== String(id)), ts);
    touchMeta(db, ts);
  });
  return { ok: true, id: String(id) };
}

export function upsertAttendance({ studentId, date, status, markedBy = null, remarks = '' }) {
  const db = getDb();
  const ts = nowIso();
  const sId = String(studentId);
  const dStr = String(date);
  const id = `att-${sId}-${dStr}`;

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO attendance (id, student_id, date, status, marked_by, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(student_id, date) DO UPDATE SET
         status = excluded.status,
         marked_by = excluded.marked_by,
         updated_at = excluded.updated_at`
    ).run(id, sId, dStr, String(status), markedBy ? String(markedBy) : null, ts);

    const meta = getSettingRow(db, 'attendance_meta', {});
    meta[`${sId}::${dStr}`] = { remarks: String(remarks || '') };
    setSettingRow(db, 'attendance_meta', meta, ts);

    const keys = getSettingRow(db, 'account_data_keys', []);
    if (!keys.includes(sId)) setSettingRow(db, 'account_data_keys', [...keys, sId], ts);
    touchMeta(db, ts);
  });

  return { id, studentId: sId, date: dStr, status: String(status), markedBy, remarks: String(remarks || ''), updatedAt: ts };
}

export function upsertMark({ id, studentId, subject, score, maxScore = 80, ut1, midterm, grade = null, term = 'midterm', teacher = null }) {
  const db = getDb();
  const ts = nowIso();
  const sId = String(studentId);
  const subj = String(subject).trim();
  const resolvedScore = Number.isFinite(Number(midterm)) ? Number(midterm) : Number(score);
  const resolvedMax = Number(maxScore) || 80;
  const markId = id
    ? String(id)
    : `mark-${sId}-${subj.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO marks (id, student_id, subject, score, max_score, grade, term, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         subject = excluded.subject,
         score = excluded.score,
         max_score = excluded.max_score,
         grade = excluded.grade,
         term = excluded.term,
         updated_at = excluded.updated_at`
    ).run(markId, sId, subj, resolvedScore, resolvedMax, grade ? String(grade) : null, String(term), ts);

    const marksMeta = getSettingRow(db, 'marks_meta', {});
    marksMeta[markId] = {
      ...(marksMeta[markId] || {}),
      subject: subj,
      ut1: ut1 !== undefined && Number.isFinite(Number(ut1)) ? Number(ut1) : (marksMeta[markId]?.ut1 ?? 0),
      midterm: resolvedScore,
      maxMarks: resolvedMax,
      grade: grade ? String(grade) : (marksMeta[markId]?.grade ?? ''),
      teacher: teacher ? String(teacher) : (marksMeta[markId]?.teacher ?? ''),
    };
    setSettingRow(db, 'marks_meta', marksMeta, ts);

    const marksOrder = getSettingRow(db, 'marks_order', {});
    const list = Array.isArray(marksOrder[sId]) ? marksOrder[sId] : [];
    if (!list.includes(markId)) {
      marksOrder[sId] = [...list, markId];
      setSettingRow(db, 'marks_order', marksOrder, ts);
    }

    const keys = getSettingRow(db, 'account_data_keys', []);
    if (!keys.includes(sId)) setSettingRow(db, 'account_data_keys', [...keys, sId], ts);
    touchMeta(db, ts);
  });

  return { id: markId, studentId: sId, subject: subj, score: resolvedScore, maxScore: resolvedMax, grade, term, updatedAt: ts };
}

export function addRemark({ id, studentId, teacherId = null, teacherName, text, category = 'general', date }) {
  const db = getDb();
  const ts = nowIso();
  const remId = id ? String(id) : `remark-${Date.now()}`;
  const remDate = date ? String(date) : ts.slice(0, 10);

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO remarks (id, student_id, teacher_id, teacher_name, text, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         text = excluded.text,
         teacher_name = excluded.teacher_name`
    ).run(remId, String(studentId), teacherId ? String(teacherId) : null, String(teacherName || 'Teacher'), String(text), remDate);

    const meta = getSettingRow(db, 'remarks_meta', {});
    meta[remId] = { category: String(category || 'general'), date: remDate };
    setSettingRow(db, 'remarks_meta', meta, ts);

    const order = getSettingRow(db, 'remarks_order', []);
    setSettingRow(db, 'remarks_order', [remId, ...order.filter((i) => i !== remId)], ts);
    touchMeta(db, ts);
  });

  return { id: remId, studentId: String(studentId), teacherName: String(teacherName || 'Teacher'), text: String(text), category: String(category || 'general'), date: remDate };
}

export function addDoubt({ id, studentId = null, studentName, classId = 'cls-8a', className = null, subject, topic = '', question, aiAssisted = false }) {
  const db = getDb();
  const ts = nowIso();
  const createdAt = ts.replace('T', ' ').slice(0, 16);
  const doubtId = id ? String(id) : `dbt-${Date.now()}`;

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO doubts (id, student_id, student_name, class_name, subject, question, reply, replied_by, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, 'open', ?, ?)`
    ).run(
      doubtId,
      studentId ? String(studentId) : null,
      String(studentName || 'Student'),
      className ? String(className) : String(classId),
      String(subject || 'General'),
      String(question),
      createdAt,
      createdAt
    );

    const meta = getSettingRow(db, 'doubts_meta', {});
    meta[doubtId] = { classId: String(classId || 'cls-8a'), topic: String(topic || ''), aiAssisted: Boolean(aiAssisted), repliedAt: null };
    setSettingRow(db, 'doubts_meta', meta, ts);

    const order = getSettingRow(db, 'doubts_order', []);
    setSettingRow(db, 'doubts_order', [doubtId, ...order.filter((i) => i !== doubtId)], ts);
    touchMeta(db, ts);
  });

  return {
    id: doubtId,
    studentId,
    studentName: String(studentName || 'Student'),
    classId: String(classId || 'cls-8a'),
    subject: String(subject || 'General'),
    topic: String(topic || ''),
    question: String(question),
    status: 'open',
    createdAt,
    teacherReply: null,
    aiAssisted: Boolean(aiAssisted),
  };
}

export function patchDoubt(id, { reply, repliedBy, status, repliedAt }) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM doubts WHERE id = ?').get(String(id));
  if (!existing) return null;
  const ts = nowIso();
  const nowStamp = repliedAt ? String(repliedAt) : ts.replace('T', ' ').slice(0, 16);
  const nextReply = reply !== undefined ? String(reply) : existing.reply;
  const nextRepliedBy = repliedBy !== undefined ? String(repliedBy) : (existing.replied_by || 'Meera Iyer');
  const nextStatus = status !== undefined ? String(status) : (nextReply ? 'resolved' : existing.status);

  runInTransaction(db, () => {
    db.prepare(
      'UPDATE doubts SET reply = ?, replied_by = ?, status = ?, updated_at = ? WHERE id = ?'
    ).run(nextReply, nextRepliedBy, nextStatus, nowStamp, String(id));

    const meta = getSettingRow(db, 'doubts_meta', {});
    meta[String(id)] = { ...(meta[String(id)] || {}), repliedAt: nextReply ? nowStamp : null };
    setSettingRow(db, 'doubts_meta', meta, ts);
    touchMeta(db, ts);
  });

  return {
    id: String(id),
    status: nextStatus,
    teacherReply: nextReply ? { teacherName: nextRepliedBy, text: nextReply, repliedAt: nowStamp } : null,
  };
}

export function addNotice({ id, title, body, category = 'announcement', audience = 'all', author, authorName, pinned = false, date }) {
  const db = getDb();
  const ts = nowIso();
  const noticeId = id ? String(id) : `notice-${Date.now()}`;
  const noticeDate = date ? String(date) : ts.slice(0, 10);
  const resolvedAuthor = String(author || authorName || 'School Admin');

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO notices (id, title, body, category, author_name, pinned, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         body = excluded.body,
         category = excluded.category,
         author_name = excluded.author_name,
         pinned = excluded.pinned`
    ).run(noticeId, String(title), String(body), String(category), resolvedAuthor, pinned ? 1 : 0, noticeDate);

    const meta = getSettingRow(db, 'notices_meta', {});
    meta[noticeId] = { audience: String(audience || 'all'), date: noticeDate };
    setSettingRow(db, 'notices_meta', meta, ts);

    const order = getSettingRow(db, 'notices_order', []);
    setSettingRow(db, 'notices_order', [noticeId, ...order.filter((i) => i !== noticeId)], ts);
    touchMeta(db, ts);
  });

  return {
    id: noticeId,
    title: String(title),
    body: String(body),
    category: String(category),
    audience: String(audience || 'all'),
    author: resolvedAuthor,
    date: noticeDate,
    pinned: Boolean(pinned),
  };
}

export function deleteNotice(id) {
  const db = getDb();
  const ts = nowIso();
  const info = runInTransaction(db, () => {
    const res = db.prepare('DELETE FROM notices WHERE id = ?').run(String(id));
    const meta = getSettingRow(db, 'notices_meta', {});
    delete meta[String(id)];
    setSettingRow(db, 'notices_meta', meta, ts);
    const order = getSettingRow(db, 'notices_order', []);
    setSettingRow(db, 'notices_order', order.filter((i) => i !== String(id)), ts);
    touchMeta(db, ts);
    return res;
  });
  return { ok: Number(info.changes) > 0, id: String(id) };
}

export function upsertScholarship(payload) {
  const db = getDb();
  const ts = nowIso();
  const id = payload.id ? String(payload.id) : `sch-${Date.now()}`;
  const title = String(payload.name || payload.title).trim();
  const link = payload.officialUrl || payload.link || null;
  const meta = {
    ...payload,
    id,
    name: title,
    officialUrl: link || '',
  };

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO scholarships (id, title, eligibility, amount, deadline, link, metadata_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         eligibility = excluded.eligibility,
         amount = excluded.amount,
         deadline = excluded.deadline,
         link = excluded.link,
         metadata_json = excluded.metadata_json`
    ).run(
      id,
      title,
      payload.eligibility ? String(payload.eligibility) : null,
      payload.amount ? String(payload.amount) : null,
      payload.deadline ? String(payload.deadline) : null,
      link ? String(link) : null,
      toJson(meta, {}),
      ts
    );

    const order = getSettingRow(db, 'scholarships_order', []);
    setSettingRow(db, 'scholarships_order', [id, ...order.filter((i) => i !== id)], ts);
    touchMeta(db, ts);
  });

  return meta;
}

export function upsertProgress({ profileId, itemType, itemId, completed = false, progressPct = 0, data = {} }) {
  const db = getDb();
  const ts = nowIso();
  const pId = String(profileId);
  const type = String(itemType);
  const iId = String(itemId);
  const pct = Number.isFinite(Number(progressPct)) ? Number(progressPct) : (completed ? 100 : 0);

  runInTransaction(db, () => {
    db.prepare(
      `INSERT INTO learning_progress (profile_id, item_type, item_id, completed, progress_pct, data_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(profile_id, item_type, item_id) DO UPDATE SET
         completed = excluded.completed,
         progress_pct = excluded.progress_pct,
         data_json = excluded.data_json,
         updated_at = excluded.updated_at`
    ).run(pId, type, iId, completed ? 1 : 0, pct, toJson(data, {}), ts);

    if (pId !== 'school') {
      const keys = getSettingRow(db, 'account_data_keys', []);
      if (!keys.includes(pId)) setSettingRow(db, 'account_data_keys', [...keys, pId], ts);
    }
    touchMeta(db, ts);
  });

  return { profileId: pId, itemType: type, itemId: iId, completed: Boolean(completed), progressPct: pct, data, updatedAt: ts };
}

const ALLOWED_SETTING_KEYS = new Set([
  'schoolSettings',
  'attendanceThreshold',
  'leaderboardEnabled',
  'classes',
  'liveSessions',
  'recordings',
  'materials',
  'quizzes',
  'feedbacks',
  'libraryBooks',
  'homework',
]);

export function patchSettings(patch) {
  const db = getDb();
  const ts = nowIso();
  const updated = {};

  runInTransaction(db, () => {
    if (patch.schoolSettings && typeof patch.schoolSettings === 'object') {
      const current = getSettingRow(db, 'schoolSettings', INITIAL_SCHOOL_SETTINGS);
      const merged = { ...current, ...patch.schoolSettings };
      setSettingRow(db, 'schoolSettings', merged, ts);
      updated.schoolSettings = merged;
      if (Number.isFinite(Number(merged.attendanceThreshold))) {
        setSettingRow(db, 'attendanceThreshold', Number(merged.attendanceThreshold), ts);
        updated.attendanceThreshold = Number(merged.attendanceThreshold);
      }
    }
    for (const [key, value] of Object.entries(patch)) {
      if (key === 'schoolSettings') continue;
      if (ALLOWED_SETTING_KEYS.has(key)) {
        setSettingRow(db, key, value, ts);
        updated[key] = value;
      }
    }
    // Convenience top-level school setting fields
    const directSchoolFields = ['schoolName', 'district', 'helplinePhone', 'helplineDisplay', 'supportEmail', 'address'];
    const directPatch = {};
    for (const field of directSchoolFields) {
      if (patch[field] !== undefined) directPatch[field] = patch[field];
    }
    if (Object.keys(directPatch).length > 0) {
      const current = updated.schoolSettings || getSettingRow(db, 'schoolSettings', INITIAL_SCHOOL_SETTINGS);
      const merged = { ...current, ...directPatch };
      setSettingRow(db, 'schoolSettings', merged, ts);
      updated.schoolSettings = merged;
    }
    touchMeta(db, ts);
  });

  return updated;
}

export function resetToSeed() {
  const db = getDb();
  runInTransaction(db, () => {
    writeSnapshotRows(db, buildSeedSnapshot(), new Map());
  });
  return getFullState();
}
