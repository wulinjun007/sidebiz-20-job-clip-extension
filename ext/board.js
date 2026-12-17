(function () {
  var J = window.JobClip, $ = function (id) { return document.getElementById(id); };
  var S = { list: [], mine: [] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ''; }
  function msg(t) { $('msg').textContent = t; }
  function save(list) { return chrome.storage.local.set({ clips: list }); }
  function load() { return chrome.storage.local.get(['clips', 'mySkills']).then(function (o) { S.list = o.clips || []; S.mine = o.mySkills || []; render(); }); }
  J.STATUSES.forEach(function (s) { var o = document.createElement('option'); o.value = o.textContent = s; $('fs').appendChild(o); });
  function renderSkills() {
    $('skills').innerHTML = J.SKILL_NAMES.map(function (s) { var on = S.mine.indexOf(s) >= 0; return '<button type="button" class="chip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-s="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
  }
  function view() {
    var q = $('q').value.trim().toLowerCase(), fs = $('fs').value, srt = $('sort').value;
    var L = S.list.filter(function (c) { return (!fs || c.status === fs) && (!q || (c.title + ' ' + c.company + ' ' + c.text).toLowerCase().indexOf(q) >= 0); });
    L = L.slice();
    if (srt === 'match') L.sort(function (a, b) { return ((b.match && b.match.ratio) || -1) - ((a.match && a.match.ratio) || -1); });
    if (srt === 'salary') L.sort(function (a, b) { return ((b.salary && b.salary.max) || 0) - ((a.salary && a.salary.max) || 0); });
    return L;
  }
  function card(c) {
    var meta = [c.company, c.city, J.salaryText(c.salary), c.exp, c.edu].filter(Boolean).map(esc).join(' · ');
    var hit = (c.match && c.match.hit) || [];
    var sk = (c.skills || []).map(function (s) { var h = hit.indexOf(s) >= 0; return '<span class="tag ' + (h ? 'hit' : 'miss') + '">' + (h ? '✓ ' : '') + esc(s) + '</span>'; }).join('');
    var u = safeUrl(c.url);
    return '<li class="card" data-id="' + esc(c.id) + '"><div class="ch"><h3>' + esc(c.title) + '</h3>' + (c.match && c.match.ratio != null ? '<span class="ratio" title="岗位要求的技能里你勾选了多少">命中 ' + c.match.ratio + '%</span>' : '') + '</div>' +
      '<p class="meta">' + (meta || '<span class="muted">没识别出公司、城市或薪资</span>') + '</p>' +
      '<div class="tags">' + (sk || '<span class="muted small">没识别出技能关键词</span>') + (c.skillsFrom ? '<span class="muted small">技能来自：' + esc(c.skillsFrom) + '</span>' : '') + '</div>' +
      '<div class="row"><label>状态 <select class="st">' + J.STATUSES.map(function (s) { return '<option' + (s === c.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' +
      '<label class="grow">备注 <input class="nt" value="' + esc(c.note) + '" maxlength="200"></label>' +
      (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">原链接</a>' : '') +
      '<button type="button" class="btn del" aria-label="删除「' + esc(c.title) + '」">删除</button></div>' +
      '<details><summary>摘录原文' + (c.truncated ? '（已截断到 ' + J.MAX_TEXT + ' 字）' : '') + '</summary><pre>' + esc(c.text) + '</pre></details></li>';
  }
  function render() {
    renderSkills();
    var L = view();
    $('list').innerHTML = L.map(card).join('');
    $('empty').hidden = S.list.length > 0;
    $('stat').textContent = S.list.length ? '共 ' + S.list.length + ' 个，显示 ' + L.length + ' 个' : '';
  }
  function update(id, patch) { S.list = S.list.map(function (c) { return c.id === id ? Object.assign({}, c, patch) : c; }); return save(S.list); }
  $('skills').onclick = function (e) {
    var b = e.target.closest('[data-s]'); if (!b) return; var s = b.dataset.s, i = S.mine.indexOf(s);
    if (i >= 0) S.mine.splice(i, 1); else S.mine.push(s);
    S.list = J.rematch(S.list, S.mine);
    chrome.storage.local.set({ mySkills: S.mine, clips: S.list });
  };
  $('list').onchange = function (e) {
    var li = e.target.closest('.card'); if (!li) return;
    if (e.target.classList.contains('st')) update(li.dataset.id, { status: e.target.value });
    if (e.target.classList.contains('nt')) update(li.dataset.id, { note: e.target.value.slice(0, 200) });
  };
  $('list').onclick = function (e) {
    var b = e.target.closest('.del'); if (!b) return; var id = b.closest('.card').dataset.id;
    S.list = S.list.filter(function (c) { return c.id !== id; }); save(S.list); msg('已删除 1 条');
  };
  ['q', 'fs', 'sort'].forEach(function (id) { $(id).oninput = $(id).onchange = render; });
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; a.textContent = name; a.hidden = true;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  var day = function () { return new Date().toISOString().slice(0, 10); };
  $('md').onclick = function () { download('jd-clips-' + day() + '.md', J.toMarkdown(view()), 'text/markdown;charset=utf-8'); msg('已导出 ' + view().length + ' 条（按当前筛选）'); };
  $('csv').onclick = function () { download('jd-clips-' + day() + '.csv', J.toCSV(view()), 'text/csv;charset=utf-8'); msg('已导出 ' + view().length + ' 条（按当前筛选）'); };
  $('bak').onclick = function () { download('jd-clips-backup-' + day() + '.json', JSON.stringify({ app: 'jd-clip', v: J.VERSION, mySkills: S.mine, clips: S.list }, null, 1), 'application/json'); msg('已备份全部 ' + S.list.length + ' 条'); };
  $('imp').onchange = function () {
    var f = this.files[0]; if (!f) return; var input = this;
    f.text().then(function (t) {
      var d; try { d = JSON.parse(t); } catch (e) { msg('导入失败：不是 JSON 文件'); return; }
      var arr = d && d.app === 'jd-clip' && Array.isArray(d.clips) ? d.clips : null;
      if (!arr || !arr.every(function (c) { return c && typeof c.id === 'string' && typeof c.title === 'string' && typeof c.url === 'string'; })) { msg('导入失败：不是 JD 摘录板的备份文件'); return; }
      var list = S.list, add = 0, upd = 0;
      arr.slice().reverse().forEach(function (c) { var r = J.upsert(list, c, S.mine); list = r.list; if (r.action === 'added') add++; else upd++; });
      S.list = J.rematch(list, S.mine); save(S.list); msg('已导入：新增 ' + add + ' 条，更新 ' + upd + ' 条');
    }).finally(function () { input.value = ''; });
  };
  $('clear').onclick = function () { if (!S.list.length) return; if (confirm('清空全部 ' + S.list.length + ' 条摘录？建议先备份 JSON。')) { S.list = []; save([]); msg('已清空'); } };
  chrome.storage.onChanged.addListener(function (ch, area) { if (area === 'local' && (ch.clips || ch.mySkills)) load(); });
  load();
})();
