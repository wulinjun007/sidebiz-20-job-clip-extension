window.SITE_DATA = {
 "verifiedAt": "2026-12-17 09:29:48 – 09:30:17（上海时间）",
 "repoGroups": [
  {
   "key": "tested",
   "label": "实测",
   "count": 4
  },
  {
   "key": "build",
   "label": "构建",
   "count": 4
  },
  {
   "key": "runtime",
   "label": "运行环境",
   "count": 4
  },
  {
   "key": "eco",
   "label": "生态与资料",
   "count": 4
  },
  {
   "key": "competitor",
   "label": "竞品",
   "count": 2
  },
  {
   "key": "reference",
   "label": "对照与反例",
   "count": 2
  }
 ],
 "repos": [
  {
   "name": "mozilla/web-ext",
   "sha": "e4b1a62",
   "date": "2026-12-16",
   "stars": 3159,
   "lic": "MPL-2.0",
   "fit": 37,
   "collab": 23,
   "track": 22,
   "maint": 10,
   "score": 92,
   "status": "实测通过",
   "mech": "命令行跑 addons-linter：检查 manifest、权限、CSP 和不安全写法",
   "borrow": "发布前固定跑 lint；首轮查出 2 个 Firefox 兼容错误",
   "where": "发布前检查",
   "ev": "t4：ext/ 0 错误、3 条已知警告；反向对照（加 <all_urls>、unsafe-eval、字符串 setTimeout）多报 4 类问题",
   "cmd": "npx web-ext lint --source-dir ext --no-config-discovery",
   "ctrl": "innerHTML 警告保留：所有值都先转义，t2 用恶意选区验证不执行",
   "msg": "chore(deps): bump jose from 6.3.0 to 6.3.1 (#3974)",
   "rank": 1,
   "group": "tested",
   "url": "https://github.com/mozilla/web-ext",
   "short": "web-ext"
  },
  {
   "name": "microsoft/playwright",
   "sha": "49c7076",
   "date": "2026-12-17",
   "stars": 102688,
   "lic": "Apache-2.0",
   "fit": 36,
   "collab": 23,
   "track": 23,
   "maint": 8,
   "score": 90,
   "status": "实测通过",
   "mech": "用 Chromium 持久化上下文加载未打包扩展，拿到 service worker 调用后台函数",
   "borrow": "扩展和油猴脚本的自动测试都靠它",
   "where": "t2 / t3 / t5",
   "ev": "t2：真实 MV3 扩展 22 项检查；t3：油猴脚本 13 项；无手势注入被拒也在这里验证",
   "cmd": "npx playwright-core install chromium && node trials/t2_ext.mjs",
   "ctrl": "按键 Alt+Shift+J 发给网页，不经过浏览器的扩展快捷键：这一项受限",
   "msg": "fix(transform): prefer exact tsconfig paths over wildcards (#44826)",
   "rank": 2,
   "group": "tested",
   "url": "https://github.com/microsoft/playwright",
   "short": "playwright"
  },
  {
   "name": "mozilla/readability",
   "sha": "ab4027a",
   "date": "2026-07-09",
   "stars": 11581,
   "lic": "Apache-2.0",
   "fit": 34,
   "collab": 20,
   "track": 21,
   "maint": 9,
   "score": 84,
   "status": "实测通过",
   "mech": "Firefox 阅读模式的正文提取：按段落密度打分，去掉导航和侧栏",
   "borrow": "v0.2 备选：没选中文字时提取整页正文（当前版本不做）",
   "where": "对照实验",
   "ev": "t4：示例岗位页提取 142 字，含「岗位职责」，去掉了「相似岗位」侧栏和顶部提示",
   "cmd": "node trials/t4_top3.mjs",
   "ctrl": "整页提取会读到选区以外的内容，和「只读用户选中的」承诺冲突，所以 MVP 不用",
   "msg": "Bump the npm_and_yarn group across 1 directory with 11 updates",
   "rank": 3,
   "group": "tested",
   "url": "https://github.com/mozilla/readability",
   "short": "readability"
  },
  {
   "name": "mixmark-io/turndown",
   "sha": "207d76e",
   "date": "2026-12-07",
   "stars": 11552,
   "lic": "MIT",
   "fit": 31,
   "collab": 20,
   "track": 20,
   "maint": 10,
   "score": 81,
   "status": "实测通过",
   "mech": "把 HTML 转成 Markdown，可配置标题和列表格式",
   "borrow": "v0.2 备选：保留 JD 的标题和列表结构再导出",
   "where": "对照实验",
   "ev": "t4：岗位 A 转出「# HMI 交互设计师」「## 岗位职责」；但 <script> 里的文字会原样留下",
   "cmd": "node trials/t4_top3.mjs",
   "ctrl": "直接转选区 HTML 要先清洗；MVP 只存纯文本，避开这个问题",
   "msg": "Merge pull request #572 from mixmark-io/deps/domino-2.3.0",
   "rank": 4,
   "group": "tested",
   "url": "https://github.com/mixmark-io/turndown",
   "short": "turndown"
  },
  {
   "name": "GoogleChrome/chrome-extensions-samples",
   "sha": "3070426",
   "date": "2026-12-17",
   "stars": 17916,
   "lic": "Apache-2.0",
   "fit": 32,
   "collab": 20,
   "track": 18,
   "maint": 9,
   "score": 79,
   "status": "只读核验",
   "mech": "官方 MV3 示例：api-samples 下 38 个目录，其中 action、commands、contextMenus、scripting、storage 各有独立示例",
   "borrow": "本扩展的权限组合（activeTab + scripting，不要 host 权限）照官方示例的思路写",
   "where": "权限设计",
   "ev": "api-samples 目录列表（getFileContents 读取）",
   "cmd": "git clone --depth 1 https://github.com/GoogleChrome/chrome-extensions-samples",
   "ctrl": "示例只演示单个 API，组合后的行为要自己测（t2）",
   "msg": "Bump semver in /functional-samples/tutorial.terminate-sw/selenium (#1858)",
   "rank": 5,
   "group": "eco",
   "url": "https://github.com/GoogleChrome/chrome-extensions-samples",
   "short": "chrome-extensions-samples"
  },
  {
   "name": "obsidianmd/obsidian-clipper",
   "sha": "048e5ba",
   "date": "2026-11-30",
   "stars": 5894,
   "lic": "MIT",
   "fit": 31,
   "collab": 19,
   "track": 18,
   "maint": 9,
   "score": 77,
   "status": "只读核验",
   "mech": "网页剪藏成本地 Markdown 文件，支持模板和高亮",
   "borrow": "「存成你自己的文件」是信任点；导出 Markdown 照这个方向做",
   "where": "导出格式",
   "ev": "README：内容存成可离线读取的 Markdown 文件；三大浏览器商店都有",
   "cmd": "git clone --depth 1 https://github.com/obsidianmd/obsidian-clipper",
   "ctrl": "依赖 Obsidian 生态；本插件不绑定任何笔记软件",
   "msg": "1.8.6",
   "rank": 6,
   "group": "eco",
   "url": "https://github.com/obsidianmd/obsidian-clipper",
   "short": "obsidian-clipper"
  },
  {
   "name": "wxt-dev/wxt",
   "sha": "3c03be0",
   "date": "2026-12-16",
   "stars": 10859,
   "lic": "MIT",
   "fit": 28,
   "collab": 19,
   "track": 17,
   "maint": 10,
   "score": 74,
   "status": "只读核验",
   "mech": "扩展开发框架：一份代码构建 Chrome / Firefox / Edge，带热更新",
   "borrow": "做跨浏览器版本时再迁移；MVP 不引入构建链",
   "where": "v0.2 构建",
   "ev": "仓库描述与 README；2026-12 仍有提交",
   "cmd": "npx wxt@latest init",
   "ctrl": "引入框架会让「可读的单文件源码」变成构建产物，审查变难",
   "msg": "docs: Added \"Markway\" to showcase (#2844)",
   "rank": 7,
   "group": "build",
   "url": "https://github.com/wxt-dev/wxt",
   "short": "wxt"
  },
  {
   "name": "lisonge/vite-plugin-monkey",
   "sha": "e6e1567",
   "date": "2026-09-15",
   "stars": 2072,
   "lic": "MIT",
   "fit": 27,
   "collab": 19,
   "track": 16,
   "maint": 9,
   "score": 71,
   "status": "只读核验",
   "mech": "用 Vite 构建 .user.js，自动写入元数据块",
   "borrow": "油猴版变复杂后可以换成它；现在用 30 行 build.js 拼接",
   "where": "油猴构建",
   "ev": "README：支持 Tampermonkey、Violentmonkey、ScriptCat 等",
   "cmd": "npm create monkey",
   "ctrl": "当前脚本 15 KB、无依赖，拼接就够",
   "msg": "docs: add English anchors and local network access guidance",
   "rank": 8,
   "group": "build",
   "url": "https://github.com/lisonge/vite-plugin-monkey",
   "short": "vite-plugin-monkey"
  },
  {
   "name": "violentmonkey/violentmonkey",
   "sha": "eeb0254",
   "date": "2026-12-17",
   "stars": 9353,
   "lic": "MIT",
   "fit": 27,
   "collab": 16,
   "track": 15,
   "maint": 10,
   "score": 68,
   "status": "实测受限",
   "mech": "开源用户脚本管理器，支持 GM_* API",
   "borrow": "油猴版的真实运行环境之一",
   "where": "油猴运行",
   "ev": "README 读取；t3 用 GM 垫片代替，没有装真实管理器",
   "cmd": "git clone --depth 1 https://github.com/violentmonkey/violentmonkey && cd violentmonkey && yarn && yarn build",
   "ctrl": "需要从源码构建再加载，耗时长；留给你在自己浏览器装管理器后验证",
   "msg": "fix: avoid double render + restore scroll more reliably",
   "rank": 9,
   "group": "runtime",
   "url": "https://github.com/violentmonkey/violentmonkey",
   "short": "violentmonkey"
  },
  {
   "name": "siyeongkkk-web/job-application-tracker-extension",
   "sha": "8d44372",
   "date": "2026-09-29",
   "stars": 5,
   "lic": "MIT",
   "fit": 30,
   "collab": 14,
   "track": 15,
   "maint": 8,
   "score": 67,
   "status": "只读核验",
   "mech": "打开岗位详情页点插件，自动抓取岗位、公司、JD 原文，进投递看板，导出 Excel",
   "borrow": "竞品证据：同类免费开源工具已经存在；同链接同岗位更新而不是重复保存，和本插件思路一致",
   "where": "竞品",
   "ev": "README：可选配置 DeepSeek API Key 做 AI 识别；星露谷像素风界面",
   "cmd": "git clone --depth 1 https://github.com/siyeongkkk-web/job-application-tracker-extension",
   "ctrl": "它抓整页、可接 AI；本插件只读选区、不联网，差异点在隐私和技能命中",
   "msg": "Fix tracking multiple roles from the same recruitment page",
   "rank": 10,
   "group": "competitor",
   "url": "https://github.com/siyeongkkk-web/job-application-tracker-extension",
   "short": "job-application-tracker-extension"
  },
  {
   "name": "zoepan0109-coder/job-application-tracker-extension",
   "sha": "274cfc0",
   "date": "2026-07-27",
   "stars": 23,
   "lic": "PolyForm-Noncommercial-1.0.0（LICENSE 文件）",
   "fit": 30,
   "collab": 12,
   "track": 15,
   "maint": 9,
   "score": 66,
   "status": "只读核验",
   "mech": "针对 Boss直聘、猎聘、LinkedIn 和公司官网做岗位提取，CSV 对齐秋招进度表",
   "borrow": "竞品证据：中文求职场景已有免费工具，还配了 AI 安装 Skill",
   "where": "竞品",
   "ev": "README：仅在用户主动操作时显示确认表单；当前版本 0.5.0",
   "cmd": "git clone --depth 1 https://github.com/zoepan0109-coder/job-application-tracker-extension",
   "ctrl": "许可证是 PolyForm Noncommercial：代码不能用于商业，本插件没有复制它的任何代码",
   "msg": "Add Codex skill for extension setup",
   "rank": 11,
   "group": "competitor",
   "url": "https://github.com/zoepan0109-coder/job-application-tracker-extension",
   "short": "job-application-tracker-extension"
  },
  {
   "name": "scriptscat/scriptcat",
   "sha": "796a79c",
   "date": "2026-12-16",
   "stars": 6110,
   "lic": "GPL-3.0",
   "fit": 25,
   "collab": 15,
   "track": 14,
   "maint": 9,
   "score": 63,
   "status": "只读核验",
   "mech": "国内团队维护的用户脚本管理器（脚本猫）",
   "borrow": "国内用户的另一个运行环境；元数据写法兼容",
   "where": "油猴运行",
   "ev": "仓库描述；2026-12 仍有提交",
   "cmd": "git clone --depth 1 https://github.com/scriptscat/scriptcat",
   "ctrl": "README 取不到（抓取返回空），只核验了描述和提交",
   "msg": "📄 明确脚本更新与批量更新的架构契约及 Agent 指引 (#1900)",
   "rank": 12,
   "group": "runtime",
   "url": "https://github.com/scriptscat/scriptcat",
   "short": "scriptcat"
  },
  {
   "name": "greasyfork-org/greasyfork",
   "sha": "3a1d398",
   "date": "2026-12-17",
   "stars": 2183,
   "lic": "GPL-3.0",
   "fit": 24,
   "collab": 14,
   "track": 14,
   "maint": 9,
   "score": 61,
   "status": "只读核验",
   "mech": "用户脚本发布站的站点源码",
   "borrow": "上架油猴平台时要看它的规则（受限，等你决定）",
   "where": "上架规则",
   "ev": "仓库描述；README 抓取 404，规则需要到站点页面确认",
   "cmd": "git clone --depth 1 https://github.com/greasyfork-org/greasyfork",
   "ctrl": "站点规则以页面为准，源码不等于规则",
   "msg": "Update vite further",
   "rank": 13,
   "group": "eco",
   "url": "https://github.com/greasyfork-org/greasyfork",
   "short": "greasyfork"
  },
  {
   "name": "Tampermonkey/tampermonkey",
   "sha": "cdfc253",
   "date": "2025-03-31",
   "stars": 5981,
   "lic": "GPL-3.0（仅旧版源码）",
   "fit": 25,
   "collab": 15,
   "track": 14,
   "maint": 6,
   "score": 60,
   "status": "只读核验",
   "mech": "最常用的用户脚本管理器",
   "borrow": "用户最可能装的管理器；脚本只用了它支持的 3 个 GM API",
   "where": "油猴运行",
   "ev": "README：仓库只有 2.9 以前的源码，新版本是专有许可",
   "cmd": "git clone --depth 1 https://github.com/Tampermonkey/tampermonkey",
   "ctrl": "仓库最后提交 2025-03，不能代表当前版本行为",
   "msg": "Add \"new\" label to new bug reports by default",
   "rank": 14,
   "group": "runtime",
   "url": "https://github.com/Tampermonkey/tampermonkey",
   "short": "tampermonkey"
  },
  {
   "name": "gildas-lormeau/SingleFile",
   "sha": "e7de701",
   "date": "2026-12-17",
   "stars": 23178,
   "lic": "AGPL-3.0",
   "fit": 22,
   "collab": 14,
   "track": 14,
   "maint": 9,
   "score": 59,
   "status": "只读核验",
   "mech": "把整页存成一个 HTML 文件",
   "borrow": "反面参照：整页保存适合存档，不适合拆字段",
   "where": "定位对照",
   "ev": "仓库描述；README 抓取 404",
   "cmd": "git clone --depth 1 https://github.com/gildas-lormeau/SingleFile",
   "ctrl": "AGPL-3.0，不能把代码并进收费产品",
   "msg": "reword the label of a file matching a proof",
   "rank": 15,
   "group": "reference",
   "url": "https://github.com/gildas-lormeau/SingleFile",
   "short": "SingleFile"
  },
  {
   "name": "crxjs/chrome-extension-tools",
   "sha": "27d902c",
   "date": "2026-12-04",
   "stars": 4189,
   "lic": "未查到",
   "fit": 22,
   "collab": 14,
   "track": 13,
   "maint": 5,
   "score": 54,
   "status": "只读核验",
   "mech": "Vite 插件：扩展开发热更新、零配置",
   "borrow": "和 WXT 二选一的构建方案",
   "where": "v0.2 构建",
   "ev": "README 读取；GitHub API 和根目录 LICENSE 都没取到许可证",
   "cmd": "npm create crxjs@latest",
   "ctrl": "许可证未查到，引用前要再确认",
   "msg": "Merge pull request #1262 from tranhoangtu-it/fix/ws-send-custom-event-1260",
   "rank": 16,
   "group": "build",
   "url": "https://github.com/crxjs/chrome-extension-tools",
   "short": "chrome-extension-tools"
  },
  {
   "name": "quoid/userscripts",
   "sha": "8b743e3",
   "date": "2026-05-10",
   "stars": 5012,
   "lic": "GPL-3.0",
   "fit": 20,
   "collab": 13,
   "track": 12,
   "maint": 8,
   "score": 53,
   "status": "只读核验",
   "mech": "Safari 上的开源用户脚本管理器",
   "borrow": "Mac Safari 用户的油猴版入口",
   "where": "油猴运行",
   "ev": "仓库描述",
   "cmd": "git clone --depth 1 https://github.com/quoid/userscripts",
   "ctrl": "Safari 下 GM API 支持范围不同，需要单独验证",
   "msg": "Merge pull request #928 from quoid/theme-setting",
   "rank": 17,
   "group": "runtime",
   "url": "https://github.com/quoid/userscripts",
   "short": "userscripts"
  },
  {
   "name": "fregante/Awesome-WebExtensions",
   "sha": "d3d4c33",
   "date": "2026-09-17",
   "stars": 1529,
   "lic": "CC0-1.0",
   "fit": 20,
   "collab": 12,
   "track": 12,
   "maint": 9,
   "score": 53,
   "status": "只读核验",
   "mech": "扩展开发资源清单",
   "borrow": "找存储、选项页、测试工具的入口",
   "where": "资料入口",
   "ev": "仓库描述；README 抓取 404",
   "cmd": "git clone --depth 1 https://github.com/fregante/Awesome-WebExtensions",
   "ctrl": "清单不等于推荐，条目要自己核验",
   "msg": "Update the Extension.js entry (#126)",
   "rank": 18,
   "group": "eco",
   "url": "https://github.com/fregante/Awesome-WebExtensions",
   "short": "Awesome-WebExtensions"
  },
  {
   "name": "PlasmoHQ/plasmo",
   "sha": "9369e28",
   "date": "2025-05-18",
   "stars": 13359,
   "lic": "MIT",
   "fit": 21,
   "collab": 14,
   "track": 12,
   "maint": 5,
   "score": 52,
   "status": "只读核验",
   "mech": "扩展开发框架（React 为主）",
   "borrow": "参照其商店发布流程文档",
   "where": "v0.2 构建",
   "ev": "仓库描述；最后提交 2025-05",
   "cmd": "npm create plasmo",
   "ctrl": "一年半没有新提交，选型时排在 WXT 后面",
   "msg": "chore: allow canvas to run",
   "rank": 19,
   "group": "build",
   "url": "https://github.com/PlasmoHQ/plasmo",
   "short": "plasmo"
  },
  {
   "name": "yangfeng20/boss_batch_push",
   "sha": "ca5ba96",
   "date": "2026-08-27",
   "stars": 870,
   "lic": "Apache-2.0",
   "fit": 10,
   "collab": 6,
   "track": 8,
   "maint": 6,
   "score": 30,
   "status": "只读核验",
   "mech": "油猴脚本：批量投简历、自动发招呼语",
   "borrow": "反例：本插件不做任何自动投递、自动发消息",
   "where": "风险对照",
   "ev": "README：站点新页面推出后，本项目未适配，作者让用户迁移到新项目",
   "cmd": "（不建议运行）",
   "ctrl": "批量自动操作可能违反招聘网站条款；站点一改版就失效",
   "msg": "docs: README 增加 beacon 面试助手推广位",
   "rank": 20,
   "group": "reference",
   "url": "https://github.com/yangfeng20/boss_batch_push",
   "short": "boss_batch_push"
  }
 ],
 "tests": [
  {
   "id": "t1",
   "name": "核心逻辑",
   "env": "Node",
   "passed": 35,
   "total": 35,
   "note": "含 8 个负样本",
   "source": "trials/t1_out.json"
  },
  {
   "id": "t2",
   "name": "真实 MV3 扩展",
   "env": "Playwright Chromium 160",
   "passed": 22,
   "total": 22,
   "note": "快捷键：受限",
   "source": "trials/t2_out.json"
  },
  {
   "id": "t3",
   "name": "油猴脚本",
   "env": "GM API 垫片",
   "passed": 13,
   "total": 13,
   "note": "真实管理器安装：受限",
   "source": "trials/t3_out.json"
  },
  {
   "id": "t4",
   "name": "Top 3 + turndown",
   "env": "web-ext / Node",
   "passed": null,
   "total": null,
   "note": "web-ext 0 错误、3 条已知警告；Readability 提取 142 字；Turndown 保留 H1 / H2",
   "source": "trials/t4_out.json"
  },
  {
   "id": "t5",
   "name": "页面工具",
   "env": "浏览器",
   "passed": 21,
   "total": 21,
   "note": "axe critical / serious：主页面 0，摘录板 0",
   "source": "trials/t5_out.json"
  }
 ],
 "failures": [
  {
   "test": "t1 核心单测",
   "first": "31/32 · 技能命中率期望写成 50%，实际 33%",
   "cause": "期望值手算错了：示例 JD 补了「座舱」后是 6 项技能，命中 2 项应为 33%；代码没错",
   "fix": "期望值手算错误；改期望值，不改代码",
   "type": "手算错误"
  },
  {
   "test": "t4 web-ext lint",
   "first": "web-ext lint 报 2 个错误：Firefox 无 background 备用、缺扩展 id",
   "cause": "manifest 只写了 Chrome 的 service_worker，Firefox 需要 background.scripts 备用和扩展 id",
   "fix": "补 background.scripts 与 gecko id，后台脚本先判断再 importScripts",
   "type": "兼容"
  },
  {
   "test": "t4 web-ext lint",
   "first": "改后出现最低 Firefox 版本警告",
   "cause": "data_collection_permissions 需要较新的 Firefox（桌面和安卓要求不同）",
   "fix": "strict_min_version 提到 142.0，lint 0 错误",
   "type": "兼容"
  },
  {
   "test": "t5 页面工具",
   "first": "只选标题再摘录，旧的公司、薪资和原文被冲掉",
   "cause": "upsert 用新摘录整条覆盖旧记录；公司名还会从页面标题第二段猜成招聘网站名",
   "fix": "改为合并：新值非空才覆盖，技能取并集，原文保留较长一份",
   "type": "真实缺陷"
  },
  {
   "test": "t5 页面工具",
   "first": "axe 报 link-name（serious）1 处",
   "cause": "导出时临时插入的下载链接没有文字",
   "fix": "下载链接加隐藏文字，主页面与摘录板 critical / serious 均为 0",
   "type": "可访问性"
  },
  {
   "test": "t5 页面工具",
   "first": "模拟器控制台 4 个 404：根目录请求 board.css / board.js",
   "cause": "模拟器给 srcdoc 加 <base href=\"ext/\">，Chromium 预加载没按 base 解析，先按根目录请求",
   "fix": "不用 <base>，相对路径直接改写为 ext/ 开头",
   "type": "模拟器问题"
  }
 ],
 "globalTools": [
  {
   "id": "jd",
   "name": "JD 摘录板",
   "kind": "本项目",
   "x": 18,
   "y": 86,
   "link": "",
   "pos": "right",
   "desc": "只读选区，数据存本机，不联网；只拆岗位字段并按勾选技能算命中。",
   "take": "本地优先 + 求职专用 + 设计岗技能命中。"
  },
  {
   "id": "obsidian",
   "name": "Obsidian Web Clipper",
   "kind": "通用剪藏",
   "x": 12,
   "y": 26,
   "link": "https://obsidian.md/clipper",
   "pos": "right",
   "desc": "把网页剪藏成本地 Markdown，支持模板；绑定 Obsidian 生态。",
   "take": "借鉴「存成自己的文件」；不做通用剪藏。"
  },
  {
   "id": "notion",
   "name": "Notion Web Clipper",
   "kind": "云端收藏",
   "x": 46,
   "y": 22,
   "link": "https://www.notion.com/product/web-clipper",
   "pos": "right",
   "desc": "把页面保存到 Notion，依赖账号与云端工作区。",
   "take": "不绑定笔记软件。"
  },
  {
   "id": "raindrop",
   "name": "Raindrop.io",
   "kind": "书签管理",
   "x": 33,
   "y": 10,
   "link": "https://raindrop.io",
   "pos": "top",
   "desc": "书签、收藏、标签与跨端同步。",
   "take": "不做内容收藏与同步。"
  },
  {
   "id": "readwise",
   "name": "Readwise Reader",
   "kind": "阅读高亮",
   "x": 64,
   "y": 17,
   "link": "https://readwise.io/read",
   "pos": "bottom",
   "desc": "文章、邮件、PDF 的阅读队列与高亮，账号云端同步。",
   "take": "不做阅读器。"
  },
  {
   "id": "huntr",
   "name": "Huntr",
   "kind": "求职看板",
   "x": 73,
   "y": 86,
   "link": "https://huntr.co",
   "pos": "left",
   "desc": "保存岗位、投递看板、联系人管理与简历定制。",
   "take": "卡片只放本机，不建账号。"
  },
  {
   "id": "teal",
   "name": "Teal",
   "kind": "求职管理",
   "x": 82,
   "y": 73,
   "link": "https://www.tealhq.com",
   "pos": "bottom",
   "desc": "求职看板、关键词匹配、提醒与简历工具。",
   "take": "只做选区摘录和本地技能命中。"
  },
  {
   "id": "jobscan",
   "name": "Jobscan",
   "kind": "简历匹配",
   "x": 64,
   "y": 58,
   "link": "https://www.jobscan.co",
   "pos": "left",
   "desc": "对比简历与 JD 的关键词和格式，给出匹配分。",
   "take": "不上传简历，用勾选技能算命中率。"
  },
  {
   "id": "simplify",
   "name": "Simplify",
   "kind": "自动投递",
   "x": 91,
   "y": 86,
   "link": "https://simplify.jobs",
   "pos": "bottom",
   "desc": "自动填表、批量投递与申请记录。",
   "take": "不做自动投递、自动点击或自动发消息。"
  }
 ],
 "riskGroups": [
  {
   "key": "permission",
   "label": "权限与合规",
   "color": "mint",
   "items": [
    1,
    2,
    9,
    10
   ]
  },
  {
   "key": "data",
   "label": "数据与安全",
   "color": "blue",
   "items": [
    4,
    5,
    6,
    7,
    8
   ]
  },
  {
   "key": "compat",
   "label": "兼容与交付",
   "color": "orange",
   "items": [
    3,
    11,
    12,
    13,
    16,
    17
   ]
  },
  {
   "key": "biz",
   "label": "商业与口径",
   "color": "gray",
   "items": [
    14,
    15,
    18,
    19,
    20
   ]
  }
 ],
 "risks": [
  {
   "no": 1,
   "cat": "permission",
   "title": "读取不该读的页面内容",
   "action": "只读选区；没有 host 权限；无手势时注入被拒（t2）",
   "hmi": "车机应用权限同理：只在用户触发时读取"
  },
  {
   "no": 2,
   "cat": "permission",
   "title": "自动化操作违反网站条款",
   "action": "不做批量投递、自动点击、模拟登录",
   "hmi": "座舱里的自动化同样要用户确认"
  },
  {
   "no": 3,
   "cat": "compat",
   "title": "站点改版导致失效",
   "action": "不依赖页面结构，只解析选中文字；写法变化靠 D2 补规则",
   "hmi": "HMI 也要应对上游数据格式变化"
  },
  {
   "no": 4,
   "cat": "data",
   "title": "薪资识别错误",
   "action": "覆盖 K / 千 / 万 / 年薪 / 日薪与负样本；月/年未注明时标「按数值推断」",
   "hmi": "数值展示要写明来源和推断"
  },
  {
   "no": 5,
   "cat": "data",
   "title": "技能词误判",
   "action": "英文词加边界；t1 负样本 community、queue",
   "hmi": "语音识别的误唤醒同类"
  },
  {
   "no": 6,
   "cat": "data",
   "title": "XSS：选区里带 HTML",
   "action": "全部转义；javascript: 链接不渲染（t2 反向对照）",
   "hmi": "车机网页容器同样要防注入"
  },
  {
   "no": 7,
   "cat": "data",
   "title": "CSV 公式注入",
   "action": "以 = + - @ 开头的单元格加单引号（t1）",
   "hmi": "导出给他人的文件都要考虑"
  },
  {
   "no": 8,
   "cat": "data",
   "title": "数据丢失",
   "action": "JSON 备份 / 导入；导入前校验格式（t2）",
   "hmi": "用户数据迁移和恢复"
  },
  {
   "no": 9,
   "cat": "permission",
   "title": "隐私承诺做不到",
   "action": "代码里没有网络调用；t2、t3 统计对外请求为 0",
   "hmi": "隐私说明要能被测试"
  },
  {
   "no": 10,
   "cat": "permission",
   "title": "商店审核被拒",
   "action": "权限最小；web-ext lint 0 错误；上架受限，等本人决定",
   "hmi": "车机应用上架同样有审核"
  },
  {
   "no": 11,
   "cat": "compat",
   "title": "Firefox 兼容",
   "action": "补 background.scripts 和 gecko id 后 lint 通过；未实际运行",
   "hmi": "多平台适配要分开验证"
  },
  {
   "no": 12,
   "cat": "compat",
   "title": "油猴管理器差异",
   "action": "只用 3 个最常见的 GM API；真实管理器安装受限",
   "hmi": "不同车机系统的 API 差异"
  },
  {
   "no": 13,
   "cat": "compat",
   "title": "快捷键冲突",
   "action": "Alt+Shift+J 可在 chrome://extensions/shortcuts 改；自动测试受限",
   "hmi": "方控按键映射要可配置"
  },
  {
   "no": 14,
   "cat": "biz",
   "title": "竞品免费",
   "action": "代码也 MIT 开源；收费点放在词表、模板、定制",
   "hmi": "HMI 组件库同样要找差异点"
  },
  {
   "no": 15,
   "cat": "biz",
   "title": "版权和商标",
   "action": "示例页面全部虚构；标题不用招聘网站名称",
   "hmi": "车企品牌和 IP 不能乱用"
  },
  {
   "no": 16,
   "cat": "compat",
   "title": "长文本性能",
   "action": "选区截断到 4000 字并标记",
   "hmi": "车机上长列表也要限制"
  },
  {
   "no": 17,
   "cat": "compat",
   "title": "售后时间失控",
   "action": "售后范围写死：7 天文字答疑，不代装、不远程",
   "hmi": "项目边界要写清"
  },
  {
   "no": 18,
   "cat": "biz",
   "title": "挤占求职时间",
   "action": "工具本身就是求职工具；止损线写死",
   "hmi": "副业不能影响主线"
  },
  {
   "no": 19,
   "cat": "biz",
   "title": "数据口径误读",
   "action": "闲鱼全店累计、小红书第三方榜单都写明口径",
   "hmi": "调研数据要标来源"
  },
  {
   "no": 20,
   "cat": "biz",
   "title": "推断写成事实",
   "action": "价格标建议值，判断标推断；5 轮迭代专门查",
   "hmi": "评审材料同样要区分事实和推断"
  }
 ],
 "salary": [
  {
   "level": "入门",
   "role": "UI / 交互设计师（会做小工具）",
   "min": 12,
   "max": 20,
   "evidence": "一个能装、能测的扩展 + 油猴脚本"
  },
  {
   "level": "中级",
   "role": "座舱 HMI 交互设计师",
   "min": 20,
   "max": 35,
   "evidence": "采集 → 结构化 → 导出，并说清隐私边界"
  },
  {
   "level": "资深",
   "role": "资深 HMI / 设计工具设计师",
   "min": 35,
   "max": 60,
   "evidence": "权限最小化、负样本测试、跨浏览器取舍"
  },
  {
   "level": "负责人",
   "role": "设计运营 / 设计工具负责人",
   "min": 60,
   "max": 80,
   "evidence": "把团队重复操作变成小工具，控制合规风险",
   "plus": true
  }
 ],
 "designRefs": [
  {
   "name": "Apple HIG",
   "href": "https://developer.apple.com/design/human-interface-guidelines/",
   "use": "层级、留白、材质与减弱动效"
  },
  {
   "name": "appleslides.com",
   "href": "https://appleslides.com",
   "use": "暗色侧栏、bento 节奏、缩略图导航"
  },
  {
   "name": "shadcn/ui",
   "href": "https://github.com/shadcn-ui/ui",
   "use": "设计令牌、组件状态与可组合性"
  },
  {
   "name": "Radix Primitives",
   "href": "https://github.com/radix-ui/primitives",
   "use": "键盘交互、焦点管理与无障碍"
  },
  {
   "name": "Tailwind CSS",
   "href": "https://github.com/tailwindlabs/tailwindcss",
   "use": "间距、响应式与颜色体系"
  },
  {
   "name": "GitHub Primer",
   "href": "https://github.com/primer/css",
   "use": "信息密度、标签与数据展示"
  },
  {
   "name": "IBM Carbon",
   "href": "https://github.com/carbon-design-system/carbon",
   "use": "数据可视化与网格秩序"
  },
  {
   "name": "Adobe Spectrum",
   "href": "https://github.com/adobe/react-spectrum",
   "use": "自适应与无障碍规范"
  }
 ],
 "repoLinks": [
  {
   "name": "mozilla/webextension-polyfill",
   "reason": "仓库已归档"
  },
  {
   "name": "darkreader/darkreader",
   "reason": "与摘录、整理无关"
  },
  {
   "name": "raizer88/fai-impazzire-hr",
   "reason": "自动举报岗位，属第三方平台自动化"
  },
  {
   "name": "scrum-gang/jobhub-chrome",
   "reason": "已归档，最后提交 2019-03"
  },
  {
   "name": "Jianxuan-Li/junt",
   "reason": "无许可证，2024-01 后无提交"
  }
 ]
};
