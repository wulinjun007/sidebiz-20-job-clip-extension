# -*- coding: utf-8 -*-
# 20 个仓库：(name, 适配40, 协同25, 追踪恢复25, 维护许可10, 状态, 核心机制, 能借给本插件什么, 用在哪, 证据, 试跑指令, 反向对照/注意, 许可备注)
R = [
 ("mozilla/web-ext", 37, 23, 22, 10, "实测通过", "命令行跑 addons-linter：检查 manifest、权限、CSP 和不安全写法", "发布前固定跑 lint；首轮查出 2 个 Firefox 兼容错误", "发布前检查", "t4：ext/ 0 错误、3 条已知警告；反向对照（加 <all_urls>、unsafe-eval、字符串 setTimeout）多报 4 类问题", "npx web-ext lint --source-dir ext --no-config-discovery", "innerHTML 警告保留：所有值都先转义，t2 用恶意选区验证不执行", "MPL-2.0"),
 ("microsoft/playwright", 36, 23, 23, 8, "实测通过", "用 Chromium 持久化上下文加载未打包扩展，拿到 service worker 调用后台函数", "扩展和油猴脚本的自动测试都靠它", "t2 / t3 / t5", "t2：真实 MV3 扩展 22 项检查；t3：油猴脚本 13 项；无手势注入被拒也在这里验证", "npx playwright-core install chromium && node trials/t2_ext.mjs", "按键 Alt+Shift+J 发给网页，不经过浏览器的扩展快捷键：这一项受限", "Apache-2.0"),
 ("mozilla/readability", 34, 20, 21, 9, "实测通过", "Firefox 阅读模式的正文提取：按段落密度打分，去掉导航和侧栏", "v0.2 备选：没选中文字时提取整页正文（当前版本不做）", "对照实验", "t4：示例岗位页提取 142 字，含「岗位职责」，去掉了「相似岗位」侧栏和顶部提示", "node trials/t4_top3.mjs", "整页提取会读到选区以外的内容，和「只读用户选中的」承诺冲突，所以 MVP 不用", "Apache-2.0"),
 ("mixmark-io/turndown", 31, 20, 20, 10, "实测通过", "把 HTML 转成 Markdown，可配置标题和列表格式", "v0.2 备选：保留 JD 的标题和列表结构再导出", "对照实验", "t4：岗位 A 转出「# HMI 交互设计师」「## 岗位职责」；但 <script> 里的文字会原样留下", "node trials/t4_top3.mjs", "直接转选区 HTML 要先清洗；MVP 只存纯文本，避开这个问题", "MIT"),
 ("GoogleChrome/chrome-extensions-samples", 32, 20, 18, 9, "只读核验", "官方 MV3 示例：api-samples 下 38 个目录，其中 action、commands、contextMenus、scripting、storage 各有独立示例", "本扩展的权限组合（activeTab + scripting，不要 host 权限）照官方示例的思路写", "权限设计", "api-samples 目录列表（getFileContents 读取）", "git clone --depth 1 https://github.com/GoogleChrome/chrome-extensions-samples", "示例只演示单个 API，组合后的行为要自己测（t2）", "Apache-2.0"),
 ("obsidianmd/obsidian-clipper", 31, 19, 18, 9, "只读核验", "网页剪藏成本地 Markdown 文件，支持模板和高亮", "「存成你自己的文件」是信任点；导出 Markdown 照这个方向做", "导出格式", "README：内容存成可离线读取的 Markdown 文件；三大浏览器商店都有", "git clone --depth 1 https://github.com/obsidianmd/obsidian-clipper", "依赖 Obsidian 生态；本插件不绑定任何笔记软件", "MIT"),
 ("wxt-dev/wxt", 28, 19, 17, 10, "只读核验", "扩展开发框架：一份代码构建 Chrome / Firefox / Edge，带热更新", "做跨浏览器版本时再迁移；MVP 不引入构建链", "v0.2 构建", "仓库描述与 README；2026-12 仍有提交", "npx wxt@latest init", "引入框架会让「可读的单文件源码」变成构建产物，审查变难", "MIT"),
 ("lisonge/vite-plugin-monkey", 27, 19, 16, 9, "只读核验", "用 Vite 构建 .user.js，自动写入元数据块", "油猴版变复杂后可以换成它；现在用 30 行 build.js 拼接", "油猴构建", "README：支持 Tampermonkey、Violentmonkey、ScriptCat 等", "npm create monkey", "当前脚本 15 KB、无依赖，拼接就够", "MIT"),
 ("siyeongkkk-web/job-application-tracker-extension", 30, 14, 15, 8, "只读核验", "打开岗位详情页点插件，自动抓取岗位、公司、JD 原文，进投递看板，导出 Excel", "竞品证据：同类免费开源工具已经存在；同链接同岗位更新而不是重复保存，和本插件思路一致", "竞品", "README：可选配置 DeepSeek API Key 做 AI 识别；星露谷像素风界面", "git clone --depth 1 https://github.com/siyeongkkk-web/job-application-tracker-extension", "它抓整页、可接 AI；本插件只读选区、不联网，差异点在隐私和技能命中", "MIT"),
 ("zoepan0109-coder/job-application-tracker-extension", 30, 12, 15, 9, "只读核验", "针对 Boss直聘、猎聘、LinkedIn 和公司官网做岗位提取，CSV 对齐秋招进度表", "竞品证据：中文求职场景已有免费工具，还配了 AI 安装 Skill", "竞品", "README：仅在用户主动操作时显示确认表单；当前版本 0.5.0", "git clone --depth 1 https://github.com/zoepan0109-coder/job-application-tracker-extension", "许可证是 PolyForm Noncommercial：代码不能用于商业，本插件没有复制它的任何代码", "PolyForm-Noncommercial-1.0.0（LICENSE 文件）"),
 ("violentmonkey/violentmonkey", 27, 16, 15, 10, "实测受限", "开源用户脚本管理器，支持 GM_* API", "油猴版的真实运行环境之一", "油猴运行", "README 读取；t3 用 GM 垫片代替，没有装真实管理器", "git clone --depth 1 https://github.com/violentmonkey/violentmonkey && cd violentmonkey && yarn && yarn build", "需要从源码构建再加载，耗时长；留给你在自己浏览器装管理器后验证", "MIT"),
 ("Tampermonkey/tampermonkey", 25, 15, 14, 6, "只读核验", "最常用的用户脚本管理器", "用户最可能装的管理器；脚本只用了它支持的 3 个 GM API", "油猴运行", "README：仓库只有 2.9 以前的源码，新版本是专有许可", "git clone --depth 1 https://github.com/Tampermonkey/tampermonkey", "仓库最后提交 2025-03，不能代表当前版本行为", "GPL-3.0（仅旧版源码）"),
 ("scriptscat/scriptcat", 25, 15, 14, 9, "只读核验", "国内团队维护的用户脚本管理器（脚本猫）", "国内用户的另一个运行环境；元数据写法兼容", "油猴运行", "仓库描述；2026-12 仍有提交", "git clone --depth 1 https://github.com/scriptscat/scriptcat", "README 取不到（抓取返回空），只核验了描述和提交", "GPL-3.0"),
 ("greasyfork-org/greasyfork", 24, 14, 14, 9, "只读核验", "用户脚本发布站的站点源码", "上架油猴平台时要看它的规则（受限，等你决定）", "上架规则", "仓库描述；README 抓取 404，规则需要到站点页面确认", "git clone --depth 1 https://github.com/greasyfork-org/greasyfork", "站点规则以页面为准，源码不等于规则", "GPL-3.0"),
 ("gildas-lormeau/SingleFile", 22, 14, 14, 9, "只读核验", "把整页存成一个 HTML 文件", "反面参照：整页保存适合存档，不适合拆字段", "定位对照", "仓库描述；README 抓取 404", "git clone --depth 1 https://github.com/gildas-lormeau/SingleFile", "AGPL-3.0，不能把代码并进收费产品", "AGPL-3.0"),
 ("crxjs/chrome-extension-tools", 22, 14, 13, 5, "只读核验", "Vite 插件：扩展开发热更新、零配置", "和 WXT 二选一的构建方案", "v0.2 构建", "README 读取；GitHub API 和根目录 LICENSE 都没取到许可证", "npm create crxjs@latest", "许可证未查到，引用前要再确认", "未查到"),
 ("PlasmoHQ/plasmo", 21, 14, 12, 5, "只读核验", "扩展开发框架（React 为主）", "参照其商店发布流程文档", "v0.2 构建", "仓库描述；最后提交 2025-05", "npm create plasmo", "一年半没有新提交，选型时排在 WXT 后面", "MIT"),
 ("quoid/userscripts", 20, 13, 12, 8, "只读核验", "Safari 上的开源用户脚本管理器", "Mac Safari 用户的油猴版入口", "油猴运行", "仓库描述", "git clone --depth 1 https://github.com/quoid/userscripts", "Safari 下 GM API 支持范围不同，需要单独验证", "GPL-3.0"),
 ("fregante/Awesome-WebExtensions", 20, 12, 12, 9, "只读核验", "扩展开发资源清单", "找存储、选项页、测试工具的入口", "资料入口", "仓库描述；README 抓取 404", "git clone --depth 1 https://github.com/fregante/Awesome-WebExtensions", "清单不等于推荐，条目要自己核验", "CC0-1.0"),
 ("yangfeng20/boss_batch_push", 10, 6, 8, 6, "只读核验", "油猴脚本：批量投简历、自动发招呼语", "反例：本插件不做任何自动投递、自动发消息", "风险对照", "README：站点新页面推出后，本项目未适配，作者让用户迁移到新项目", "（不建议运行）", "批量自动操作可能违反招聘网站条款；站点一改版就失效", "Apache-2.0"),
]
EXCLUDED = [
 ("mozilla/webextension-polyfill", "仓库已归档（archived）"),
 ("darkreader/darkreader", "和摘录、整理无关"),
 ("raizer88/fai-impazzire-hr", "自动在 LinkedIn 举报岗位，属于对第三方平台的自动化操作，不纳入"),
 ("scrum-gang/jobhub-chrome", "已归档，最后提交 2019-03"),
 ("Jianxuan-Li/junt", "没有许可证，2024-01 后无提交"),
]
