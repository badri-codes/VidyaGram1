import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE_AUDIT_REPORT, DARK_PALETTE_AUDIT_REPORT } from '../src/utils/contrastAudit.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const pass = (label) => console.log(`PASS ${label}`);
const fail = (label, detail = '') => { failures.push(label); console.error(`FAIL ${label}${detail ? `: ${detail}` : ''}`); };
async function walk(dir) { const entries = await readdir(dir, { withFileTypes: true }); return (await Promise.all(entries.map((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]))).flat(); }
const files = [...(await walk(path.join(root, 'src'))), path.join(root, 'index.html')];
const content = (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n');
const check = (label, condition, detail) => condition ? pass(label) : fail(label, detail);
check('No href="#" placeholders', !/href\s*=\s*[{]?\s*["']#/.test(content));
check('No Lorem/TBD/TODO/Coming soon/Demo room placeholders', !/lorem|\btbd\b|\btodo\b|coming\s+soon|demo\s+room/i.test(content));
check('Valid tel: links present', /href\s*=\s*\{?`tel:\$\{[^}]+\}`\}?|href\s*=\s*["']tel:\+?[\d ()-]{8,}["']/i.test(content));
check('Valid mailto: links present', /href\s*=\s*\{?`mailto:\$\{[^}]+\}`\}?|href\s*=\s*["']mailto:[^"'\s@]+@[^"'\s@]+\.[^"'\s@]+["']/i.test(content));
const index = await readFile(path.join(root, 'index.html'), 'utf8');
check('public/favicon.svg exists and is referenced', (await access(path.join(root, 'public/favicon.svg')).then(() => true, () => false)) && /href=["']\/favicon\.svg["']/.test(index));
const app = await readFile(path.join(root, 'src/App.jsx'), 'utf8');
check('404 view registered in App.jsx', /NotFoundView/.test(app) && /isNotFound|not_found/.test(app));
check('Dynamic copyright year uses getFullYear()', /getFullYear\s*\(/.test(content));
check('No empty onClick handlers', !/onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*\{\s*\}\s*\}/.test(content));
const contrast = [...PALETTE_AUDIT_REPORT, ...DARK_PALETTE_AUDIT_REPORT];
check('Contrast audit passes WCAG AA (all ratios ≥ 4.5)', contrast.length > 0 && contrast.every((row) => row.wcagAACompliant && row.ratio >= 4.5), contrast.filter((row) => !row.wcagAACompliant).map((row) => `${row.foreground}/${row.background}=${row.ratio}`).join(', '));
if (failures.length) { console.error(`\n${failures.length} verification check(s) failed.`); process.exitCode = 1; } else console.log('\nAll upgrade verification checks passed.');
