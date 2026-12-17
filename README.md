# 方向 20 · 浏览器效率插件 / 油猴脚本：JD 摘录板（示例）

在线页面：https://wulinjun007.github.io/sidebiz-20-job-clip-extension/

在招聘页选中岗位文字，右键「摘录到 JD 摘录板」或按 Alt+Shift+J：岗位、公司、城市、薪资、经验、学历、技能自动拆开，存在本机。

## 目录
- `index.html` / `styles.css` / `site.js` / `site-data.js`：展示站（暗色 bento / Apple keynote 风格）。无外部脚本、无外部字体、无跟踪；`site-data.js` 的数据来自 `samples/ranked-repos.json` 与 `trials/` 结果。
- `ext/`：Chrome MV3 扩展（manifest、background.js、board、popup、lib/jobclip-core.js）
- `userscript/jobclip.user.js`：油猴脚本（由 `node userscript/build.js` 拼接核心和 src/us-main.js）
- `lib/jobclip-core.js`：核心逻辑，扩展、油猴脚本、页面模拟器、测试共用
- `sim/`：页面模拟器（mock chrome.* API + 虚构招聘页）
- `trials/`：t1–t5 测试脚本与结果 JSON；`t5_tool.mjs` 同时覆盖展示站交互、无障碍与移动端检查；`first_run_findings.json` 记录首轮失败
- `samples/`：GitHub 20 个仓库的核验原始记录
- `iterations/ROUND_LOG.md`：5 轮去 AI 味记录；`report.md`：完整报告
- `_gen_site.py` / `_sections.py` / `_content.py` / `assets-data-*.js` / `diagrams/` / `media/`：首版站点与插图的生成脚本和素材，保留作研究记录；当前首页不依赖它们。

## 首页设计参考
- 版式与节奏：Apple HIG、appleslides.com（暗色侧栏 + 缩略图章节 + bento 卡片）
- 组件与交互规范：shadcn/ui、Radix Primitives、Tailwind CSS、GitHub Primer、IBM Carbon、Adobe Spectrum
- 动效：只使用 `transform` / `opacity`；180–640ms；`IntersectionObserver` 触发的入场与数字滚动；完整尊重 `prefers-reduced-motion`；无滚动劫持
- 可访问性：语义化地标、跳过链接、焦点环、原生 `dialog`、键盘可操作的筛选与导航；axe 主页面与摘录板均无 critical / serious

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
最近一次本机复跑：t1 35/35（8 个负样本）、t2 22/22、t3 13/13、t5 29/29（axe 主页面与摘录板 critical / serious 均为 0，无对外请求）。

## 限制
在你自己的 Chrome 手动安装、扩展快捷键、真实油猴管理器安装、上架 Chrome 商店或油猴平台：都标为受限。Firefox 只过了 web-ext lint。示例招聘页和公司全部虚构。价格是建议值，判断标推断。

许可：MIT（本仓库代码）。
