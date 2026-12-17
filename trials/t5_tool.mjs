// t5：页面工具（模拟器）浏览器测试。URLX 可指向线上地址。
import { chromium } from 'playwright-core'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
const require = createRequire(import.meta.url); const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let server = null; let BASE = process.env.URLX; if (!BASE) { server = await serve(ROOT, 8933); BASE = 'http://127.0.0.1:8933/'; }
const OUT = process.env.T5OUT ? path.resolve(process.env.T5OUT) : path.join(ROOT, 'trials/t5_out.json');
const host = new URL(BASE).host;
const checks = []; const ok = (name, pass, info = '') => checks.push({ name, pass: !!pass, info: typeof info === 'string' ? info : JSON.stringify(info) });
const browser = await chromium.launch({ headless: true }); const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
const reqs = new Set(); ctx.on('request', r => { const u = new URL(r.url()); if (u.host !== host && !['data:', 'blob:', 'about:'].includes(u.protocol)) reqs.add(u.origin); });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
await p.goto(BASE + 'index.html'); await p.waitForFunction(() => window.SIM && window.SIM.ready, null, { timeout: 20000 });
await p.evaluate(() => { localStorage.clear(); SIM.mock.reset(); }); await p.waitForTimeout(300);
const B = () => p.frameLocator('#boardFrame');
const cards = () => B().locator('.card').count();
const badge = () => p.evaluate(() => document.getElementById('badge').hidden ? '' : document.getElementById('badge').textContent);
const toastT = () => p.textContent('#simToast');
const bgLocal = fs.readFileSync(path.join(ROOT, 'ext/background.js'), 'utf8');
const bgRemote = await p.evaluate(() => fetch('ext/background.js').then(r => r.text()));
ok('模拟器运行的 background.js 与下载文件逐字一致', bgRemote === bgLocal, bgLocal.length + ' 字符');
const menus = await p.evaluate(() => Object.keys(SIM.mock.menus));
ok('后台原文件在模拟器里注册了右键菜单', JSON.stringify(menus) === '["jobclip","jobclip-open"]', menus);
await p.click('#selAll'); await p.click('#btnMenu'); await p.waitForTimeout(500);
const n1 = await cards(); const c1 = await B().locator('.card').first().textContent();
ok('选中岗位 A → 右键摘录：摘录板出现 1 张卡，角标 1', n1 === 1 && c1.includes('HMI 交互设计师') && c1.includes('25-40k/月 × 15薪') && (await badge()) === '1', [n1, await badge()]);
const href = await B().locator('.card a').first().getAttribute('href');
ok('原链接去掉了 utm_source、spm 和 #apply', href === new URL('sim/jobs/job-a.html', BASE).href, href);
await p.click('#btnCmd'); await p.waitForTimeout(500);
ok('同一岗位按 Alt+Shift+J 再摘：更新不新增', (await cards()) === 1 && (await toastT()).includes('同一岗位已存在'), await toastT());
for (const i of [1, 2]) { await p.evaluate(i => SIM.open(i), i); await p.waitForTimeout(700); await p.click('#selAll'); await p.click('#btnMenu'); await p.waitForTimeout(500); }
ok('再摘岗位 B、C：共 3 张，角标 3', (await cards()) === 3 && (await badge()) === '3', [await cards(), await badge()]);
await p.click('#btnNoGesture'); await p.waitForTimeout(400);
const ng = [await toastT(), await badge(), await cards()];
ok('反向对照：不经用户操作直接读取 → 被拒，角标 !，不新增', ng[0].includes('被拒') && ng[1] === '!' && ng[2] === 3, ng);
await p.waitForTimeout(1700);
await p.evaluate(() => document.getElementById('jobFrame').contentWindow.getSelection().removeAllRanges()); await p.click('#btnCmd'); await p.waitForTimeout(400);
ok('反向对照：没有选中文字时什么也不存', (await toastT()).includes('没有选中文字') && (await cards()) === 3, await toastT());
await p.waitForTimeout(1700);
await p.evaluate(() => SIM.open(0)); await p.waitForTimeout(700);
const fb = await p.locator('#jobFrame').boundingBox();
const jf = p.frames().find(f => f.url().includes('job-a.html'));
await jf.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#jd h1')); getSelection().removeAllRanges(); getSelection().addRange(r); });
const h1box = await jf.locator('#jd h1').boundingBox();
await p.mouse.click(h1box.x + 20, h1box.y + 10, { button: 'right' }); await p.waitForTimeout(200);
const menuVisible = await p.isVisible('#ctxMenu');
await p.click('#ctxMenu button'); await p.waitForTimeout(500);
ok('在页面里真的点右键：出现自定义菜单，点「摘录到 JD 摘录板」生效（只选标题也能存）', menuVisible && (await toastT()).includes('HMI 交互设计师'), [menuVisible, await toastT()]);
await B().locator('.chip[data-s="Figma"]').click(); await B().locator('.chip[data-s="HMI"]').click(); await p.waitForTimeout(400);
const ratio = await B().locator('.card', { hasText: '示例智行' }).locator('.ratio').textContent();
ok('摘录板里勾选 Figma、HMI：岗位 A 命中 29%（技能只取标题 + 任职要求）', ratio.trim() === '命中 29%', ratio);
await B().locator('.card', { hasText: '示例智行' }).locator('select.st').selectOption('已投'); await p.waitForTimeout(300);
await p.reload(); await p.waitForFunction(() => window.SIM && window.SIM.ready); await p.waitForTimeout(600);
const st = await B().locator('.card', { hasText: '示例智行' }).locator('select.st').inputValue();
ok('刷新页面后卡片和状态还在（localStorage 模拟 chrome.storage.local）', (await cards()) === 3 && st === '已投', [await cards(), st]);
const [d] = await Promise.all([p.waitForEvent('download'), B().locator('#csv').click()]);
const csv = fs.readFileSync(await d.path(), 'utf8');
ok('摘录板导出 CSV：BOM + 表头 + 3 行', csv.charCodeAt(0) === 0xfeff && csv.trim().split('\r\n').length === 4, d.suggestedFilename());
const dls = await p.evaluate(() => [...document.querySelectorAll('.dl a[download]')].map(a => a.getAttribute('href')));
let same = 0; for (const h of dls) { const t = await p.evaluate(h => fetch(h).then(r => r.text()), h); if (t === fs.readFileSync(path.join(ROOT, h), 'utf8')) same++; }
ok('9 个下载文件与仓库文件逐字一致', dls.length === 9 && same === 9, same + '/' + dls.length);
const zip = await p.getAttribute('.dl a[href$="main.zip"]', 'href');
ok('提供整个仓库 ZIP 链接（GitHub 自动打包）', zip === 'https://github.com/wulinjun007/sidebiz-20-job-clip-extension/archive/refs/heads/main.zip', zip);
const site = await p.evaluate(() => ({
  sections: [...document.querySelectorAll('main > .chapter-section')].map(s => s.id),
  repos: document.querySelectorAll('.repo-card').length,
  featured: document.querySelectorAll('.repo-card.is-featured').length,
  bars: document.querySelectorAll('.rb-row').length,
  mapDots: document.querySelectorAll('.map-dot').length,
  risks: document.querySelectorAll('.risk-item').length,
  refs: document.querySelectorAll('.ref-chip').length,
  parsed: (document.querySelector('#parseOutput') || {}).textContent || '',
  dl: document.querySelectorAll('.dl a[download]').length
}));
ok('七个章节齐全：总览到策略与边界', JSON.stringify(site.sections) === JSON.stringify(['overview', 'tool', 'flow', 'github', 'global', 'verify', 'strategy']), site.sections);
ok('20 个仓库卡片、4 个实测主卡、20 行分数图', site.repos === 20 && site.featured === 4 && site.bars === 20, [site.repos, site.featured, site.bars]);
ok('实时解析调用核心：岗位 A 命中 29%', site.parsed.includes('HMI 交互设计师') && site.parsed.includes('命中 29%') && site.parsed.includes('25-40k/月 × 15薪'), site.parsed.slice(0, 90));
await p.click('.filter-btn[data-group="tested"]'); await p.waitForTimeout(250);
const vis = await p.locator('.repo-card:not(.is-hidden)').count();
ok('筛选「实测」只剩 4 个', vis === 4, vis);
await p.click('.filter-btn[data-group="all"]'); await p.waitForTimeout(150);
await p.click('.repo-card[data-rank="1"]'); await p.waitForTimeout(250);
const rd = await p.textContent('#repoDialog'); const rdOpen = await p.isVisible('#repoDialog');
ok('点开仓库卡出现详情弹窗', rdOpen && rd.includes('核心机制') && rd.includes('实测证据') && rd.includes('边界与注意'), rd.slice(0, 90));
await p.keyboard.press('Escape'); await p.waitForTimeout(150);
await p.fill('#parseInput', '视觉设计实习生\n示例出行科技有限公司\n深圳 · 应届/在校 · 本科及以上\n200-300元/天\n\n职位描述\n参与 App 视觉设计和运营图制作，熟悉 Figma。'); await p.waitForTimeout(300);
const parsed2 = await p.textContent('#parseOutput');
ok('改一段文字，实时解析更新为实习日薪', parsed2.includes('视觉设计实习生') && parsed2.includes('200-300 元/天') && parsed2.includes('Figma'), parsed2.slice(0, 100));
await p.click('.map-dot[data-id="huntr"]'); await p.waitForTimeout(150);
const mapNote = await p.textContent('#mapNote');
ok('全球定位图 9 个点，点击可看说明', site.mapDots === 9 && mapNote.includes('Huntr') && mapNote.includes('卡片只放本机'), [site.mapDots, mapNote.slice(0, 80)]);
await p.click('#openRiskDialog'); await p.waitForTimeout(200);
const riskCount = await p.locator('#riskModalList .risk-modal-item').count();
ok('20 项风险清单可打开', riskCount === 20, riskCount);
await p.keyboard.press('Escape');
ok('8 个设计参考链接与 9 个本地下载文件', site.refs === 8 && site.dl === 9, [site.refs, site.dl]);
await p.addScriptTag({ content: AXE });
const ax = await p.evaluate(async () => { const r = await axe.run(document, { resultTypes: ['violations'], iframes: false }); const c = { critical: 0, serious: 0, moderate: 0, minor: 0 }; r.violations.forEach(v => c[v.impact] = (c[v.impact] || 0) + v.nodes.length); return { c, ids: r.violations.map(v => v.id + ':' + v.nodes.length) }; });
const neg = await p.evaluate(async () => { const el = document.createElement('button'); document.querySelector('main').appendChild(el); const r = await axe.run(el, { runOnly: ['button-name'] }); el.remove(); return r.violations.length; });
ok('axe 主页面无 critical / serious；反向对照会报', ax.c.critical === 0 && ax.c.serious === 0 && neg === 1, ax);
const bf = p.frames().find(f => f.parentFrame() === p.mainFrame() && f.url() === 'about:srcdoc');
await bf.addScriptTag({ content: AXE });
const axB = await bf.evaluate(async () => { const r = await axe.run(document, { resultTypes: ['violations'] }); const c = { critical: 0, serious: 0, moderate: 0, minor: 0 }; r.violations.forEach(v => c[v.impact] = (c[v.impact] || 0) + v.nodes.length); return { c, ids: r.violations.map(v => v.id + ':' + v.nodes.length) }; });
ok('axe 扫摘录板（ext/board.html）：无 critical / serious', axB.c.critical === 0 && axB.c.serious === 0, axB);
ok('没有对外网络请求', reqs.size === 0, [...reqs]);
ok('无运行时错误', errs.length === 0, errs);
const m = await ctx.newPage(); await m.setViewportSize({ width: 390, height: 844 }); await m.goto(BASE + 'index.html'); await m.waitForFunction(() => window.SIM && window.SIM.ready);
const mob = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, btn: !!document.getElementById('btnMenu').offsetWidth }));
ok('手机宽度 390：没有横向溢出，模拟器按钮可见', mob.sw <= 391 && mob.btn, mob);
await m.click('#navToggle'); await m.waitForTimeout(400);
const nav = await m.evaluate(() => ({ open: document.getElementById('sidebar').classList.contains('is-open'), scrim: !document.getElementById('navScrim').hidden, exp: document.getElementById('navToggle').getAttribute('aria-expanded') }));
ok('手机导航抽屉可开，遮罩与 aria-expanded 同步', nav.open && nav.scrim && nav.exp === 'true', nav);
await browser.close(); if (server) server.close();
const summary = { checks: checks.length, passed: checks.filter(c => c.pass).length, axe: ax.c, axeBoard: axB.c, origins: reqs.size };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), base: BASE, summary, checks }, null, 1));
console.log(JSON.stringify(summary)); checks.filter(c => !c.pass).forEach(c => console.log('FAIL', c.name, '→', c.info));
