// ==UserScript==
// @name         JD 摘录板（示例）
// @namespace    https://wulinjun007.github.io/sidebiz-20-job-clip-extension/
// @version      0.1.0
// @description  选中招聘页上的岗位文字，按 Alt+Shift+J 存成卡片；数据存在脚本管理器本地，不联网。
// @match        *://*/*
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// @license      MIT
// ==/UserScript==
/* JD 摘录板 · 核心逻辑（扩展、油猴脚本、页面模拟器、Node 测试共用同一份）
 * 只处理用户主动选中的文字；不联网，不读取选区以外的页面内容。 */
(function (root) {
  'use strict';
  var VERSION = '0.1.0';
  var MAX_TEXT = 4000;
  var NUM = '(\\d+(?:\\.\\d+)?)';
  var UNIT = '([kK千万wW])';
  var DASH = '\\s*[-~～至到—–]\\s*';
  var CITIES = ['北京','上海','深圳','广州','杭州','成都','南京','苏州','武汉','西安','重庆','长沙','合肥','天津','厦门','青岛','宁波','无锡','郑州','济南','珠海','东莞','佛山','大连','沈阳','福州','昆明','常州','远程'];
  var SKILLS = [
    ['Figma', [/figma/i]], ['Sketch', [/\bsketch\b/i]], ['Axure', [/axure/i]], ['ProtoPie', [/protopie/i]],
    ['AE', [/after\s*effects/i, /\bae\b/i]], ['Lottie', [/lottie/i]], ['Rive', [/\brive\b/i]],
    ['Unity', [/\bunity\b/i]], ['UE', [/unreal/i, /\bue\d?\b/i]], ['Kanzi', [/kanzi/i]], ['Qt', [/\bqt\b/i]],
    ['Blender', [/blender/i]], ['C4D', [/\bc4d\b/i, /cinema\s*4d/i]], ['Maya', [/\bmaya\b/i]],
    ['HMI', [/\bhmi\b/i]], ['座舱', [/座舱/]], ['车载', [/车载/, /车机/]], ['动效', [/动效/, /\bmotion\b/i]],
    ['3D', [/\b3d\b/i, /三维/]], ['交互设计', [/交互/]], ['视觉设计', [/视觉/, /\bui\b/i]], ['用户研究', [/用户研究/, /用研/, /可用性测试/]],
    ['AIGC', [/aigc/i, /midjourney/i, /stable\s*diffusion/i]]
  ];
  var DROP_PARAMS = /^(utm_\w+|spm|from|ka|lid|sid|sessionid|session_id|track\w*|ref|source|share\w*|_t|t)$/i;

  function unitToK(n, u) { u = (u || '').toLowerCase(); if (u === '万' || u === 'w') return n * 10; return n; }
  function r1(n) { return Math.round(n * 10) / 10; }

  function parseSalary(text) {
    var t = String(text || '');
    if (/薪资?面议|面议/.test(t)) return { negotiable: true, raw: '面议' };
    var m = t.match(new RegExp(NUM + '\\s*元?' + DASH + NUM + '\\s*元\\s*/\\s*天'));
    if (m) return { daily: [+m[1], +m[2]], unit: '元/天', raw: m[0] };
    var re = new RegExp(NUM + '\\s*' + UNIT + '?' + DASH + NUM + '\\s*' + UNIT + '(?:\\s*/?\\s*(月|年))?(?:\\s*[·・\\s]\\s*(\\d{2})\\s*薪)?');
    m = t.match(re);
    if (!m) return null;
    var u2 = m[4], u1 = m[2] || u2;
    var a = unitToK(+m[1], u1), b = unitToK(+m[3], u2);
    var per = m[5] || '', guessed = false;
    if (!per && /[万wW]/.test(u2)) { per = b >= 100 ? '年' : '月'; guessed = true; }
    if (per === '年') { a = a / 12; b = b / 12; }
    a = r1(a); b = r1(b);
    if (!(a > 0) || a > b || b > 300) return null;
    var out = { min: a, max: b, unit: 'k/月', raw: m[0].trim() };
    if (per === '年') out.annual = true;
    if (guessed) out.guessed = true;
    if (m[6]) out.months = +m[6];
    return out;
  }
  function parseExp(text) {
    var t = String(text || '');
    if (/经验不限|不限经验/.test(t)) return '不限';
    if (/应届|在校|实习生/.test(t)) return '应届/实习';
    var m = t.match(/(\d{1,2})\s*[-~～至到]\s*(\d{1,2})\s*年(?!薪)/);
    if (m && +m[1] < +m[2] && +m[2] <= 20) return m[1] + '-' + m[2] + '年';
    m = t.match(/(\d{1,2})\s*年以上/);
    if (m && +m[1] <= 20) return m[1] + '年以上';
    return '';
  }
  function parseEdu(text) {
    var t = String(text || '');
    var L = ['博士', '硕士', '本科', '大专'];
    for (var i = L.length - 1; i >= 0; i--) if (t.indexOf(L[i]) >= 0 && /及以上|以上/.test(t.slice(t.indexOf(L[i]), t.indexOf(L[i]) + 6))) return L[i] + '及以上';
    var first = -1, hit = '';
    L.forEach(function (x) { var k = t.indexOf(x); if (k >= 0 && (first < 0 || k < first)) { first = k; hit = x; } });
    if (hit) return hit;
    return /学历不限/.test(t) ? '不限' : '';
  }
  function parseCity(text) {
    var t = String(text || ''), best = '', at = -1;
    CITIES.forEach(function (c) { var k = t.indexOf(c); if (k >= 0 && (at < 0 || k < at)) { at = k; best = c; } });
    return best;
  }
  function findSkills(text) {
    var t = String(text || '');
    return SKILLS.filter(function (s) { return s[1].some(function (re) { return re.test(t); }); }).map(function (s) { return s[0]; });
  }
  // 技能只从「标题 + 任职要求」里找；没有要求段时才用全文（「与视觉、动效协作」这类职责描述不算技能要求）
  var REQ = /(任职要求|岗位要求|职位要求|任职资格|要求[:：])/;
  function skillScope(text) {
    var t = String(text || ''), k = t.search(REQ);
    if (k < 0) return { text: t, from: '全文' };
    return { text: (lines(t)[0] || '') + '\n' + t.slice(k), from: '标题 + 任职要求' };
  }
  function matchSkills(jd, mine) {
    var set = {}; (mine || []).forEach(function (x) { set[String(x).trim().toLowerCase()] = 1; });
    var hit = jd.filter(function (s) { return set[s.toLowerCase()]; });
    var miss = jd.filter(function (s) { return !set[s.toLowerCase()]; });
    return { hit: hit, miss: miss, ratio: jd.length ? Math.round(hit.length / jd.length * 100) : null };
  }
  function normalizeUrl(u) {
    try {
      var x = new URL(u); x.hash = '';
      var keep = []; x.searchParams.forEach(function (v, k) { if (!DROP_PARAMS.test(k)) keep.push([k, v]); });
      keep.sort(function (p, q) { return p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0; });
      x.search = keep.length ? '?' + keep.map(function (p) { return encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1]); }).join('&') : '';
      return x.toString();
    } catch (e) { return String(u || ''); }
  }
  function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function lines(t) { return String(t || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean); }
  function guessTitle(text, pageTitle) {
    var first = lines(text)[0] || '', s = parseSalary(first);
    if (s && s.raw) first = first.replace(s.raw, '').trim();
    if (first.length >= 2 && first.length <= 40) return first;
    return String(pageTitle || '').split(/\s[-_|｜–—]\s|[_｜|]/)[0].trim() || '未命名岗位';
  }
  function guessCompany(text, pageTitle) {
    var L = lines(text);
    return guessCompanySrc(text, pageTitle).name;
  }
  // 公司名来源：text = 选中文字里有公司行（可信）；title = 从页面标题第二段猜（可能是招聘网站名）
  function guessCompanySrc(text, pageTitle) {
    var L = lines(text);
    for (var i = 0; i < L.length && i < 8; i++) if (L[i].length <= 30 && /(公司|科技|集团|有限|工作室|研究院|Studio|Inc\.?|Ltd\.?)/i.test(L[i])) return { name: L[i].replace(/^(公司|企业)[:：]\s*/, ''), from: 'text' };
    var seg = String(pageTitle || '').split(/\s[-_|｜–—]\s|[_｜|]/);
    return seg.length > 1 ? { name: seg[1].trim(), from: 'title' } : { name: '', from: '' };
  }
  function makeClip(p, mySkills) {
    var text = String(p.text || '').replace(/\u00a0/g, ' ').trim().slice(0, MAX_TEXT);
    var url = normalizeUrl(p.url || '');
    var title = guessTitle(text, p.title);
    var sc = skillScope(text), skills = findSkills(sc.text), co = guessCompanySrc(text, p.title);
    return {
      id: hash(url + '|' + title), url: url, title: title, company: co.name, companyFrom: co.from,
      salary: parseSalary(text), exp: parseExp(text), edu: parseEdu(text), city: parseCity(text),
      skills: skills, skillsFrom: sc.from, match: matchSkills(skills, mySkills), text: text, truncated: String(p.text || '').trim().length > MAX_TEXT,
      status: '待投', note: '', at: p.at || new Date().toISOString(), v: VERSION
    };
  }
  // 同一岗位再次摘录：新值非空才覆盖；技能取并集；原文保留较长的一份（只选了标题再摘，不会冲掉之前的完整 JD）
  function merge(old, clip, mine) {
    var m = Object.assign({}, old);
    ['title', 'company', 'city', 'exp', 'edu', 'url'].forEach(function (k) { if (clip[k]) m[k] = clip[k]; });
    if (clip.companyFrom === 'title' && old.company && old.companyFrom !== 'title') { m.company = old.company; m.companyFrom = old.companyFrom; } else if (clip.company) m.companyFrom = clip.companyFrom;
    if (clip.salary) m.salary = clip.salary;
    var sk = (clip.skills || []).slice(); (old.skills || []).forEach(function (s) { if (sk.indexOf(s) < 0) sk.push(s); }); m.skills = sk;
    if (String(clip.text || '').length >= String(old.text || '').length) { m.text = clip.text; m.truncated = clip.truncated; m.skillsFrom = clip.skillsFrom; }
    m.match = mine ? matchSkills(sk, mine) : matchSkills(sk, (old.match && old.match.hit || []).concat(clip.match && clip.match.hit || []));
    m.updatedAt = clip.at; m.v = clip.v;
    return m;
  }
  function upsert(list, clip, mine) {
    var out = (list || []).slice(), i = out.findIndex(function (x) { return x.id === clip.id; });
    if (i >= 0) { out[i] = merge(out[i], clip, mine); return { list: out, action: 'updated' }; }
    out.unshift(clip); return { list: out, action: 'added' };
  }
  function rematch(list, mySkills) { return (list || []).map(function (c) { return Object.assign({}, c, { match: matchSkills(c.skills || [], mySkills) }); }); }
  function salaryText(s) {
    if (!s) return '';
    if (s.negotiable) return '面议';
    if (s.daily) return s.daily[0] + '-' + s.daily[1] + ' 元/天';
    return s.min + '-' + s.max + 'k/月' + (s.months ? ' × ' + s.months + '薪' : '') + (s.annual ? '（由年薪折算）' : '') + (s.guessed ? '（月/年未注明，按数值推断）' : '');
  }
  var STATUSES = ['待投', '已投', '笔试', '面试', 'Offer', '不合适'];
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCSV(list) {
    var head = ['岗位', '公司', '城市', '薪资', '经验', '学历', '技能', '技能命中', '状态', '备注', '链接', '摘录时间'];
    var rows = (list || []).map(function (c) { return [c.title, c.company, c.city, salaryText(c.salary), c.exp, c.edu, (c.skills || []).join(' / '), c.match && c.match.ratio != null ? c.match.ratio + '%' : '', c.status, c.note, c.url, c.at].map(csvCell).join(','); });
    return '\ufeff' + [head.join(',')].concat(rows).join('\r\n') + '\r\n';
  }
  function toMarkdown(list) {
    return (list || []).map(function (c) {
      var meta = [c.company, c.city, salaryText(c.salary), c.exp, c.edu].filter(Boolean).join(' · ');
      return '## ' + c.title + '\n\n- ' + meta + '\n- 状态：' + c.status + (c.note ? '（' + c.note + '）' : '') + '\n- 技能：' + ((c.skills || []).join('、') || '无') + (c.match && c.match.ratio != null ? '（命中 ' + c.match.ratio + '%' + (c.match.miss.length ? '，缺 ' + c.match.miss.join('、') : '') + '）' : '') + '\n- 链接：<' + c.url + '>\n\n> ' + String(c.text || '').split('\n').filter(Boolean).slice(0, 6).join('\n> ') + '\n';
    }).join('\n');
  }
  root.JobClip = { VERSION: VERSION, MAX_TEXT: MAX_TEXT, STATUSES: STATUSES, SKILL_NAMES: SKILLS.map(function (s) { return s[0]; }),
    parseSalary: parseSalary, parseExp: parseExp, parseEdu: parseEdu, parseCity: parseCity, findSkills: findSkills, skillScope: skillScope, matchSkills: matchSkills,
    normalizeUrl: normalizeUrl, guessTitle: guessTitle, guessCompany: guessCompany, makeClip: makeClip, upsert: upsert, merge: merge, rematch: rematch,
    salaryText: salaryText, toCSV: toCSV, toMarkdown: toMarkdown, csvCell: csvCell, hash: hash };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* JD 摘录板 · 油猴脚本主体。只在你按快捷键或点脚本菜单时读取选中文字；不联网，不读取选区以外的页面内容。 */
(function () {
  'use strict';
  var J = (typeof globalThis !== 'undefined' ? globalThis : window).JobClip;
  var HOST_ID = 'jd-clip-panel-host';
  function get(k, d) { var v = GM_getValue(k, d); return v == null ? d : v; }
  function toast(t) {
    var el = document.createElement('div'); el.setAttribute('role', 'status'); el.setAttribute('data-jdclip', 'toast'); el.textContent = t;
    el.style.cssText = 'position:fixed;z-index:2147483647;right:16px;bottom:16px;max-width:320px;background:#fff;color:#111;border:2px solid #111;box-shadow:4px 4px 0 #7ee8c8;padding:8px 12px;font:14px/1.5 sans-serif';
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600);
  }
  function clip() {
    var text = String(window.getSelection ? window.getSelection() : '').slice(0, 6000);
    if (!text.trim()) { toast('JD 摘录板：先选中岗位文字，再按 Alt+Shift+J'); return { action: 'empty' }; }
    var c = J.makeClip({ text: text, title: document.title, url: location.href }, get('mySkills', []));
    var r = J.upsert(get('clips', []), c, get('mySkills', []));
    GM_setValue('clips', r.list);
    toast((r.action === 'added' ? '已摘录：' : '已更新：') + c.title + (c.salary ? '｜' + J.salaryText(c.salary) : '') + '（共 ' + r.list.length + ' 条）');
    if (document.getElementById(HOST_ID)) openPanel();
    return { action: r.action, id: c.id };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; a.textContent = name; a.hidden = true;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function openPanel() {
    var host = document.getElementById(HOST_ID);
    if (!host) { host = document.createElement('div'); host.id = HOST_ID; document.body.appendChild(host); host.attachShadow({ mode: 'open' }); }
    var list = get('clips', []), mine = get('mySkills', []);
    host.shadowRoot.innerHTML = '<style>:host{all:initial}.p{position:fixed;z-index:2147483646;top:12px;right:12px;width:340px;max-height:80vh;overflow:auto;background:#fff;color:#111;border:2px solid #111;box-shadow:6px 6px 0 #ff8f7e;font:13px/1.5 "PingFang SC","Noto Sans SC",sans-serif;padding:10px}h2{font-size:15px;margin:0 0 6px}button,input,select{font:inherit;border:2px solid #111;background:#fff;padding:2px 6px}button{cursor:pointer}ol{padding-left:18px}li{margin:6px 0}.m{color:#444}.r{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}</style>' +
      '<section class="p" role="dialog" aria-label="JD 摘录板"><h2>JD 摘录板 · ' + list.length + ' 条</h2>' +
      '<label>我的技能（逗号分隔）<input id="mine" value="' + esc(mine.join(',')) + '"></label>' +
      '<div class="r"><button id="md" type="button">导出 Markdown</button><button id="csv" type="button">导出 CSV</button><button id="x" type="button">关闭</button></div>' +
      '<ol>' + list.map(function (c) { return '<li data-id="' + esc(c.id) + '"><b>' + esc(c.title) + '</b>' + (c.match && c.match.ratio != null ? ' · 命中 ' + c.match.ratio + '%' : '') + '<br><span class="m">' + esc([c.company, c.city, J.salaryText(c.salary)].filter(Boolean).join(' · ')) + '</span><br><select aria-label="状态">' + J.STATUSES.map(function (s) { return '<option' + (s === c.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></li>'; }).join('') + '</ol></section>';
    var R = host.shadowRoot, day = new Date().toISOString().slice(0, 10);
    R.getElementById('x').onclick = function () { host.remove(); };
    R.getElementById('md').onclick = function () { download('jd-clips-' + day + '.md', J.toMarkdown(get('clips', [])), 'text/markdown;charset=utf-8'); };
    R.getElementById('csv').onclick = function () { download('jd-clips-' + day + '.csv', J.toCSV(get('clips', [])), 'text/csv;charset=utf-8'); };
    R.getElementById('mine').onchange = function () {
      var m = this.value.split(/[,，、\s]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      GM_setValue('mySkills', m); GM_setValue('clips', J.rematch(get('clips', []), m)); openPanel();
    };
    R.querySelector('ol').onchange = function (e) {
      var li = e.target.closest('li'); if (!li) return;
      GM_setValue('clips', get('clips', []).map(function (c) { return c.id === li.dataset.id ? Object.assign({}, c, { status: e.target.value }) : c; }));
    };
  }
  document.addEventListener('keydown', function (e) {
    if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyJ') { e.preventDefault(); clip(); }
  }, true);
  GM_registerMenuCommand('摘录选中文字（Alt+Shift+J）', clip);
  GM_registerMenuCommand('打开 JD 摘录板', openPanel);
})();
