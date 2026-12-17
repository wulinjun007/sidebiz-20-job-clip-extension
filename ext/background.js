/* JD 摘录板 · 后台（MV3 service worker）
 * 权限只有 storage / contextMenus / activeTab / scripting：没有 host 权限，
 * 只有用户点右键菜单、按快捷键或点工具栏按钮时，才能读当前标签页的选区。 */
// Chrome：service worker 里用 importScripts 载入核心；Firefox：manifest 的 background.scripts 已先载入核心
if (typeof JobClip === 'undefined' && typeof importScripts === 'function') importScripts('lib/jobclip-core.js');
var KEY = 'clips', SK = 'mySkills';

function grabSelection() {
  var s = window.getSelection ? String(window.getSelection()) : '';
  return { text: s.slice(0, 6000), title: document.title, url: location.href };
}
async function load() {
  var o = await chrome.storage.local.get([KEY, SK]);
  return { list: o[KEY] || [], mine: o[SK] || [] };
}
async function badge(n) {
  await chrome.action.setBadgeBackgroundColor({ color: '#ff8f7e' });
  await chrome.action.setBadgeText({ text: n ? String(n) : '' });
}
async function flash(t) {
  await chrome.action.setBadgeText({ text: t });
  setTimeout(async function () { var s = await load(); badge(s.list.length); }, 1500);
}
async function savePayload(p) {
  if (!p || !String(p.text || '').trim()) { await flash('空'); await chrome.storage.local.set({ last: { action: 'empty', at: new Date().toISOString() } }); return { action: 'empty' }; }
  var s = await load();
  var clip = JobClip.makeClip(p, s.mine);
  var r = JobClip.upsert(s.list, clip, s.mine);
  var o = {}; o[KEY] = r.list; o.last = { action: r.action, title: clip.title, at: clip.at };
  await chrome.storage.local.set(o);
  await badge(r.list.length);
  return { action: r.action, id: clip.id, title: clip.title };
}
async function clipTab(tab, selectionText) {
  try {
    var res = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: grabSelection });
    return await savePayload(res && res[0] && res[0].result);
  } catch (e) {
    if (selectionText) return savePayload({ text: selectionText, title: tab.title || '', url: tab.url || '' });
    await flash('!');
    return { action: 'error', error: String(e && e.message || e) };
  }
}
function openBoard() { return chrome.tabs.create({ url: chrome.runtime.getURL('board.html') }); }

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.create({ id: 'jobclip', title: '摘录到 JD 摘录板', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'jobclip-open', title: '打开 JD 摘录板', contexts: ['action'] });
  load().then(function (s) { badge(s.list.length); });
});
chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId === 'jobclip' && tab) clipTab(tab, info.selectionText);
  if (info.menuItemId === 'jobclip-open') openBoard();
});
chrome.commands.onCommand.addListener(function (cmd, tab) {
  if (cmd === 'clip-selection' && tab) clipTab(tab);
});
chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
  if (msg && msg.type === 'clip-active') {
    chrome.tabs.query({ active: true, currentWindow: true }).then(function (tabs) { return tabs[0] ? clipTab(tabs[0]) : { action: 'error', error: '没有活动标签页' }; }).then(reply);
    return true;
  }
  if (msg && msg.type === 'open-board') { openBoard(); reply({ ok: true }); }
});
globalThis.__jobclip = { grabSelection: grabSelection, savePayload: savePayload, clipTab: clipTab, load: load };
