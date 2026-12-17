/* 模拟 chrome.* API（只覆盖本扩展用到的部分），让 ext/background.js 和 ext/board.html 原样在网页里运行。
 * activeTab 也按真实规则模拟：只有右键菜单、快捷键、工具栏按钮这类用户操作之后，才允许读当前标签页。 */
(function (root) {
  function createMockChrome(env) {
    var KEY = env.storageKey || 'jdclip-sim';
    var store = {}; try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { store = {}; }
    var L = { changed: [], installed: [], menu: [], command: [], message: [] }, menus = {}, badge = { text: '', color: '#ff8f7e' };
    var granted = null;
    function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
    function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
    function log(kind, detail) { if (env.onLog) env.onLog(kind, detail); }
    function fire(changes) { L.changed.slice().forEach(function (fn) { try { fn(clone(changes), 'local'); } catch (e) { /* 已关闭的页面 */ } }); }
    var chrome = {
      storage: { local: {
        get: function (keys) { var o = {}; if (keys == null) o = clone(store); else [].concat(keys).forEach(function (k) { if (k in store) o[k] = clone(store[k]); }); return Promise.resolve(o); },
        set: function (obj) { var ch = {}; Object.keys(obj).forEach(function (k) { ch[k] = { oldValue: clone(store[k]), newValue: clone(obj[k]) }; store[k] = clone(obj[k]); }); persist(); log('storage.set', Object.keys(obj).join(', ')); fire(ch); return Promise.resolve(); },
        remove: function (keys) { var ch = {}; [].concat(keys).forEach(function (k) { ch[k] = { oldValue: clone(store[k]) }; delete store[k]; }); persist(); fire(ch); return Promise.resolve(); },
        clear: function () { var ch = {}; Object.keys(store).forEach(function (k) { ch[k] = { oldValue: store[k] }; }); store = {}; persist(); fire(ch); return Promise.resolve(); }
      }, onChanged: { addListener: function (fn) { L.changed.push(fn); }, removeListener: function (fn) { L.changed = L.changed.filter(function (f) { return f !== fn; }); } } },
      runtime: {
        onInstalled: { addListener: function (fn) { L.installed.push(fn); } },
        onMessage: { addListener: function (fn) { L.message.push(fn); } },
        getURL: function (p) { return env.extBase + p; },
        getManifest: function () { return env.manifest; },
        sendMessage: function (msg) { return new Promise(function (res) { var done = false; L.message.forEach(function (fn) { var r = fn(msg, {}, function (v) { if (!done) { done = true; res(v); } }); }); }); }
      },
      contextMenus: { create: function (o) { menus[o.id] = o; log('contextMenus.create', o.id); }, update: function (id) { return menus[id] ? Promise.resolve() : Promise.reject(new Error('Cannot find menu item with id ' + id)); }, onClicked: { addListener: function (fn) { L.menu.push(fn); } } },
      commands: { onCommand: { addListener: function (fn) { L.command.push(fn); } } },
      action: {
        setBadgeText: function (o) { badge.text = o.text; env.onBadge && env.onBadge(badge); return Promise.resolve(); },
        setBadgeBackgroundColor: function (o) { badge.color = o.color; env.onBadge && env.onBadge(badge); return Promise.resolve(); },
        getBadgeText: function () { return Promise.resolve(badge.text); }
      },
      tabs: {
        query: function () { var t = env.activeTab(); return Promise.resolve(t ? [{ id: t.id, active: true }] : []); },
        create: function (o) { log('tabs.create', o.url); env.onOpenBoard && env.onOpenBoard(); return Promise.resolve({ id: 99 }); }
      },
      scripting: {
        executeScript: function (o) {
          var t = env.tabById(o.target.tabId);
          if (!t || granted !== o.target.tabId) { log('scripting.executeScript', '被拒：没有用户操作授予 activeTab'); return Promise.reject(new Error('Cannot access contents of the page. Extension manifest must request permission to access the respective host.')); }
          var r = t.win.eval('(' + o.func.toString() + ')()');
          log('scripting.executeScript', '读到选区 ' + String(r.text || '').length + ' 字');
          return Promise.resolve([{ result: r }]);
        }
      }
    };
    function gesture(tabId) { granted = tabId; }
    return {
      chrome: chrome, menus: menus, badge: badge, store: function () { return clone(store); },
      reset: function () { store = {}; persist(); badge.text = ''; env.onBadge && env.onBadge(badge); fire({ clips: { newValue: [] } }); },
      install: function () { L.installed.forEach(function (fn) { fn({ reason: 'install' }); }); },
      clickMenu: function (id, tab, selectionText) { gesture(tab.id); L.menu.forEach(function (fn) { fn({ menuItemId: id, selectionText: selectionText }, { id: tab.id, title: tab.title, url: tab.url }); }); },
      pressCommand: function (cmd, tab) { gesture(tab.id); L.command.forEach(function (fn) { fn(cmd, { id: tab.id }); }); },
      clickActionPopupClip: function (tab) { gesture(tab.id); return chrome.runtime.sendMessage({ type: 'clip-active' }); },
      revoke: function () { granted = null; }
    };
  }
  root.createMockChrome = createMockChrome;
})(typeof globalThis !== 'undefined' ? globalThis : this);
