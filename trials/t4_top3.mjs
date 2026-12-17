// t4：Top 3 仓库实测 —— mozilla/web-ext（lint 扩展）、mozilla/readability（整页正文提取对照）、mixmark-io/turndown（HTML 转 Markdown）
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync, spawnSync } from 'node:child_process';
import { JSDOM } from 'jsdom'; import { Readability } from '@mozilla/readability'; import TurndownService from 'turndown';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const NM = path.join(ROOT, 'trials/node_modules');
const ver = n => JSON.parse(fs.readFileSync(path.join(NM, n, 'package.json'), 'utf8')).version;
const out = { at: new Date().toISOString(), versions: { 'web-ext': ver('web-ext'), '@mozilla/readability': ver('@mozilla/readability'), turndown: ver('turndown'), jsdom: ver('jsdom') }, tests: {} };
function lint(dir) {
  const t = Date.now(); const r = spawnSync(path.join(NM, '.bin/web-ext'), ['lint', '--source-dir', dir, '--output', 'json', '--no-config-discovery'], { encoding: 'utf8' });
  const j = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); return { exit: r.status, ms: Date.now() - t, count: j.count, summary: j.summary, errors: j.errors.map(e => e.code + ': ' + e.message), warnings: j.warnings.map(e => e.code + ': ' + e.message), notices: j.notices.map(e => e.code) };
}
const L1 = lint(path.join(ROOT, 'ext'));
const neg = fs.mkdtempSync(path.join(os.tmpdir(), 'jdneg-')); fs.cpSync(path.join(ROOT, 'ext'), neg, { recursive: true });
const m = JSON.parse(fs.readFileSync(path.join(neg, 'manifest.json'), 'utf8')); m.permissions.push('<all_urls>', 'history'); m.content_security_policy = { extension_pages: "script-src 'self' 'unsafe-eval'; object-src 'self'" };
fs.writeFileSync(path.join(neg, 'manifest.json'), JSON.stringify(m)); fs.appendFileSync(path.join(neg, 'board.js'), '\nsetTimeout("alert(1)", 10); document.body.innerHTML += location.hash;\n');
const L2 = lint(neg);
out.tests.webext = { pass: L1, negative: L2 };
const html = fs.readFileSync(path.join(ROOT, 'sim/jobs/job-a.html'), 'utf8');
const dom = new JSDOM(html, { url: 'http://127.0.0.1/sim/jobs/job-a.html' });
const art = new Readability(dom.window.document.cloneNode(true)).parse();
const sel = dom.window.document.getElementById('jd').textContent;
out.tests.readability = { title: art && art.title, length: art && art.textContent.length, hasDuty: !!art && art.textContent.includes('岗位职责'), hasAsideNoise: !!art && art.textContent.includes('相似岗位'), hasTip: !!art && art.textContent.includes('虚构示例'), selectionLength: sel.length };
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
const mdOut = td.turndown(dom.window.document.getElementById('jd').innerHTML);
const evil = td.turndown('<p>岗位<script>alert(1)</script><img src=x onerror=alert(1)>说明</p>');
out.tests.turndown = { md: mdOut, hasH1: mdOut.startsWith('# HMI 交互设计师'), hasH2: mdOut.includes('## 岗位职责'), evil };
const code = w => w.split(':')[0];
const ALLOW = ['BACKGROUND_SERVICE_WORKER_IGNORED', 'UNSAFE_VAR_ASSIGNMENT'];
const extra1 = [...new Set(L1.warnings.map(code))].filter(c => !ALLOW.includes(c));
const negNew = [...new Set(L2.warnings.map(code))].filter(c => !L1.warnings.map(code).includes(c));
out.summary = {
  webext: { pass: L1.summary.errors === 0 && extra1.length === 0, errors: L1.summary.errors, warnings: L1.summary.warnings, allowedWarnings: ALLOW, unexpected: extra1, negativeNewCodes: negNew, negativeCaught: ['MANIFEST_PERMISSIONS', 'MANIFEST_CSP_UNSAFE_EVAL', 'NO_IMPLIED_EVAL'].every(c => negNew.includes(c)), ms: L1.ms },
  readability: { pass: out.tests.readability.hasDuty && !out.tests.readability.hasAsideNoise, chars: out.tests.readability.length },
  turndown: { pass: out.tests.turndown.hasH1 && out.tests.turndown.hasH2, scriptTextLeaks: out.tests.turndown.evil.includes('alert(1)') }
};
fs.writeFileSync(path.join(ROOT, 'trials/t4_out.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.summary)); if (0) console.log(JSON.stringify({ L1: { exit: L1.exit, s: L1.summary, e: L1.errors, w: L1.warnings }, L2: { exit: L2.exit, s: L2.summary, e: L2.errors, w: L2.warnings }, rd: out.tests.readability, td: { hasH1: out.tests.turndown.hasH1, hasH2: out.tests.turndown.hasH2, evil } }, null, 1));
