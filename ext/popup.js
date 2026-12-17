(function () {
  var $ = function (id) { return document.getElementById(id); };
  var MSG = { added: '已新增一条', updated: '已更新（同一岗位）', empty: '没有选中文字：先在网页上选中岗位描述', error: '这个页面不能读取（如浏览器内置页、扩展商店）' };
  function show() {
    chrome.storage.local.get(['clips', 'last']).then(function (o) {
      var n = (o.clips || []).length;
      $('count').textContent = '已摘录 ' + n + ' 个岗位';
      $('last').textContent = o.last && o.last.title ? '最近：' + o.last.title : '';
    });
  }
  $('clip').onclick = function () {
    chrome.runtime.sendMessage({ type: 'clip-active' }).then(function (r) { $('msg').textContent = MSG[r && r.action] || '未知结果'; show(); });
  };
  $('open').onclick = function () { chrome.runtime.sendMessage({ type: 'open-board' }); window.close(); };
  show();
})();
