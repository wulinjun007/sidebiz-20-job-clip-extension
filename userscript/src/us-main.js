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
