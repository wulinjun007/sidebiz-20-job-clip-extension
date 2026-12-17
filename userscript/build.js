#!/usr/bin/env node
// 把核心逻辑和脚本主体拼成一个 .user.js（不压缩，方便审查）
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const head = ['// ==UserScript==', '// @name         JD 摘录板（示例）', '// @namespace    https://wulinjun007.github.io/sidebiz-20-job-clip-extension/', '// @version      0.1.0',
  '// @description  选中招聘页上的岗位文字，按 Alt+Shift+J 存成卡片；数据存在脚本管理器本地，不联网。', '// @match        *://*/*', '// @noframes',
  '// @grant        GM_getValue', '// @grant        GM_setValue', '// @grant        GM_registerMenuCommand', '// @run-at       document-idle', '// @license      MIT', '// ==/UserScript==', ''].join('\n');
const core = fs.readFileSync(path.join(root, 'lib/jobclip-core.js'), 'utf8');
const main = fs.readFileSync(path.join(__dirname, 'src/us-main.js'), 'utf8');
fs.writeFileSync(path.join(__dirname, 'jobclip.user.js'), head + core + '\n' + main);
console.log('built', fs.statSync(path.join(__dirname, 'jobclip.user.js')).size);
