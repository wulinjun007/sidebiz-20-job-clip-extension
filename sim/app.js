/* 页面模拟器：左边是虚构招聘页（真实 HTML 页面），右边是扩展的摘录板（ext/board.html 原样载入）。
 * 后台逻辑就是 ext/background.js 原文件，靠 sim/mock-chrome.js 提供 chrome.* API。 */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var JOBS = [
    { id: 1, file: 'job-a.html?utm_source=xhs_demo&spm=a1#apply', label: 'HMI 交互设计师' },
    { id: 2, file: 'job-b.html?from=share', label: '游戏 UI 动效设计师' },
    { id: 3, file: 'job-c.html', label: '视觉设计实习生' }
  ];
  var SIM = window.SIM = { ready: false, log: [], errors: [] };
  var cur = JOBS[0], M = null, boardFrame = null, MAN = null, BG = '';
  function toast(t) { var el = $('#simToast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
  function logLine(kind, detail) { SIM.log.push({ kind: kind, detail: detail }); var li = document.createElement('li'); li.textContent = kind + ' · ' + detail; var ol = $('#apiLog'); ol.insertBefore(li, ol.firstChild); while (ol.children.length > 12) ol.removeChild(ol.lastChild); }
  function pageFrame() { return $('#jobFrame'); }
  function tab() { var f = pageFrame(); return { id: cur.id, win: f.contentWindow, title: f.contentDocument ? f.contentDocument.title : '', url: f.contentWindow ? f.contentWindow.location.href : '' }; }
  function selText() { try { return String(pageFrame().contentWindow.getSelection()); } catch (e) { return ''; } }
  function renderTabs() {
    $('#tabs').innerHTML = JOBS.map(function (j) { return '<button type="button" role="tab" aria-selected="' + (j === cur) + '" data-j="' + j.id + '">' + j.label + '</button>'; }).join('');
  }
  function openJob(j) { cur = j; renderTabs(); M && M.revoke(); pageFrame().src = 'sim/jobs/' + j.file; }
  function wirePage() {
    var w = pageFrame().contentWindow, d = pageFrame().contentDocument;
    $('#addr').textContent = w.location.href.replace(location.origin, '').replace(/^\//, '');
    d.addEventListener('contextmenu', function (e) {
      if (!String(w.getSelection()).trim()) return;
      e.preventDefault(); var r = pageFrame().getBoundingClientRect(), wr = $('#browser').getBoundingClientRect();
      var m = $('#ctxMenu'); m.hidden = false; m.style.left = Math.min(e.clientX + r.left - wr.left, wr.width - 220) + 'px'; m.style.top = (e.clientY + r.top - wr.top) + 'px'; m.querySelector('button').focus();
    });
    d.addEventListener('mousedown', function () { $('#ctxMenu').hidden = true; });
    d.addEventListener('keydown', function (e) { if (e.altKey && e.shiftKey && e.code === 'KeyJ') { e.preventDefault(); doCommand(); } });
  }
  function selectAll() {
    var d = pageFrame().contentDocument, r = d.createRange(); r.selectNodeContents(d.getElementById('jd'));
    var s = pageFrame().contentWindow.getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  function after(p) { return new Promise(function (r) { setTimeout(r, 60); }).then(function () { var st = M.store(); return st.last; }); }
  var MSG = { added: '已新增一张卡片', updated: '同一岗位已存在：更新内容，保留状态和备注', empty: '没有选中文字，什么也没存', error: '被拒：没有用户操作，扩展读不到这个页面' };
  function report(last) { if (last) toast(MSG[last.action] + (last.title ? '：' + last.title : '')); }
  function doMenu() { $('#ctxMenu').hidden = true; var t = tab(); M.clickMenu('jobclip', t, selText()); return after().then(report); }
  function doCommand() { M.pressCommand('clip-selection', tab()); return after().then(report); }
  function doNoGesture() { M.revoke(); return window.__jobclip.clipTab({ id: cur.id }).then(function (r) { toast(MSG[r.action] || r.action); return r; }); }
  function mountBoard(html) {
    // 相对路径改成 ext/ 开头（不用 <base>：Chromium 的预加载会忽略 srcdoc 里的 base，先按根目录请求一次）
    var doc = html.replace(/(\s(?:src|href))="(?!https?:|#|data:)([^"]+)"/g, '$1="ext/$2"').replace('<head>', '<head><script>window.chrome = parent.SIMCHROME;<\/script>');
    boardFrame = $('#boardFrame'); boardFrame.srcdoc = doc;
  }
  function boot() {
    Promise.all([fetch('ext/background.js').then(function (r) { return r.text(); }), fetch('ext/board.html').then(function (r) { return r.text(); }), fetch('ext/manifest.json').then(function (r) { return r.json(); })]).then(function (a) {
      BG = a[0]; MAN = a[2]; SIM.bgBytes = BG.length;
      M = SIM.mock = createMockChrome({
        extBase: 'ext/', manifest: MAN, activeTab: function () { return tab(); }, tabById: function (id) { return id === cur.id ? tab() : null; },
        onLog: logLine, onBadge: function (b) { var el = $('#badge'); el.textContent = b.text; el.hidden = !b.text; el.style.background = b.color; },
        onOpenBoard: function () { $('#boardWrap').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      });
      window.SIMCHROME = M.chrome;
      new Function('chrome', BG)(M.chrome);
      M.install();
      mountBoard(a[1]);
      boardFrame.onload = function () { SIM.ready = true; SIM.board = boardFrame; };
    }).catch(function (e) { SIM.errors.push(String(e)); toast('加载失败：' + e); });
  }
  $('#tabs').onclick = function (e) { var b = e.target.closest('[data-j]'); if (b) openJob(JOBS[+b.dataset.j - 1]); };
  pageFrame().addEventListener('load', wirePage);
  $('#selAll').onclick = selectAll;
  $('#ctxMenu button').onclick = doMenu;
  $('#ctxMenu').onkeydown = function (e) { if (e.key === 'Escape') this.hidden = true; };
  $('#btnMenu').onclick = function () { if (!selText().trim()) { toast('先选中文字，或点「① 选中整段 JD」'); return; } doMenu(); };
  $('#btnCmd').onclick = doCommand;
  $('#btnNoGesture').onclick = doNoGesture;
  $('#btnReset').onclick = function () { M.reset(); toast('已清空模拟器里的数据'); };
  $('#btnRaw').onclick = function () { var p = $('#raw'); p.hidden = !p.hidden; p.textContent = JSON.stringify(M.store(), null, 1).slice(0, 6000); this.setAttribute('aria-expanded', String(!p.hidden)); };
  SIM.selectAll = selectAll; SIM.menu = doMenu; SIM.command = doCommand; SIM.noGesture = doNoGesture; SIM.open = function (i) { openJob(JOBS[i]); };
  renderTabs(); openJob(JOBS[0]); boot();
})();
