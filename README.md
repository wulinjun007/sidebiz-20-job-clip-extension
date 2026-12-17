# 方向 20 · 浏览器效率插件 / 油猴脚本：JD 摘录板（示例）

在线页面：https://wulinjun007.github.io/sidebiz-20-job-clip-extension/

在招聘页选中岗位文字，右键「摘录到 JD 摘录板」或按 Alt+Shift+J：岗位、公司、城市、薪资、经验、学历、技能自动拆开，存在本机。

## 目录
- `ext/`：Chrome MV3 扩展（manifest、background.js、board、popup、lib/jobclip-core.js）
- `userscript/jobclip.user.js`：油猴脚本（由 `node userscript/build.js` 拼接核心和 src/us-main.js）
- `lib/jobclip-core.js`：核心逻辑，扩展、油猴脚本、页面模拟器、测试共用
- `sim/`：页面模拟器（mock chrome.* API + 虚构招聘页）
- `trials/`：t1–t5 测试脚本与结果 JSON，first_run_findings.json 记录首轮失败
- `samples/`：GitHub 核验原始记录
- `iterations/ROUND_LOG.md`：5 轮去 AI 味记录；`report.md`：完整报告

## 安装
- 扩展：chrome://extensions → 开发者模式 → 加载已解压的扩展程序 → 选 `ext` 文件夹。
- 油猴：在 Tampermonkey / 脚本猫里新建脚本，粘贴 `userscript/jobclip.user.js`。

## 它不会做的事
不联网、不上传、不抓整页、不自动投递、不自动发消息、不登录、不绕过任何网站的登录或付费墙。权限只有 storage、contextMenus、activeTab、scripting，没有站点权限。

## 重跑测试
```
cd trials && npm i && npx playwright-core install chromium
node t1_core.mjs && node t2_ext.mjs && node t3_userscript.mjs && node t4_top3.mjs && node t5_tool.mjs
```

## 限制
在你自己的 Chrome 手动安装、扩展快捷键、真实油猴管理器安装、上架 Chrome 商店或油猴平台：都标为受限。Firefox 只过了 web-ext lint。示例招聘页和公司全部虚构。价格是建议值，判断标推断。

许可：MIT（本仓库代码）。
