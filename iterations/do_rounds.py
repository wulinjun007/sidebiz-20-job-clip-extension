# 5 轮去 AI 味：每轮先查出问题，再改，再用脚本检查。运行一次即可（重复运行会因找不到原句而停止）。
import re, json, subprocess
R = []
def sub(f, old, new, cnt=1):
    s = open(f, encoding='utf-8').read(); assert old in s, (f, old[:60]); open(f, 'w', encoding='utf-8').write(s.replace(old, new, cnt))
def gen(): subprocess.run(['python3', '_gen_site.py'], check=True, capture_output=True)
def text():
    h = open('index.html', encoding='utf-8').read(); h = re.sub(r'<section id="rounds".*?</section>', '', h, flags=re.S)
    h = re.sub(r'<script.*?</script>', '', h, flags=re.S); return re.sub(r'<[^>]+>', '', h)
CL = '赋能 闭环 抓手 颠覆 极致 一站式 全方位 无缝 助力 打造 引领 重新定义 不仅仅是 不只是 而是 而不是 正好 恰好 本身也是 不靠 值得一提 总而言之 众所周知 毋庸置疑'.split()
# R1 套话
t = text(); b_hits = [w for w in CL if w in t]; b_zj = t.count('直接'); b_jiu = t.count('就')
sub('_gen_site.py', '授权跟着用户动作走，而不是安装时一次性要走。', '授权跟着用户动作走，不在安装时一次要齐。')
sub('_content.py', '拿到 service worker 直接调用', '拿到 service worker 调用后台函数')
sub('_gen_site.py', '反向对照：不经用户操作直接读取', '反向对照：不经用户操作去读取')
sub('sim/app.js', "toast('先选中文字（或点「选中整段 JD」）')", "toast('先选中文字，或点「① 选中整段 JD」')")
gen(); t = text()
R.append(dict(r=1, title='套话和口头禅', found=f'套话词扫描命中 {b_hits}（「最值得移植的机制」一段用了「而不是」）；「直接」出现 {b_zj} 次，其中按钮文案「不经用户操作直接读取」和 playwright 卡片的「直接调用」不带信息。', change='「而不是」句改成正面写法；删掉两处「直接」；模拟器提示补上按钮编号「①」，和按钮文字对应。', check='数页面文本（去掉本节和脚本）', result=f'套话词 {len(b_hits)} → {len([w for w in CL if w in t])}；「直接」{b_zj} → {t.count("直接")}'))
# R2 事实对账
t = text(); f_os = t.count('免费开源')
sub('_sections.py', '"GitHub 上已有 2 个中文求职投递扩展免费开源（本次核验），单卖代码难有理由（推断）"', '"GitHub 上已有 2 个中文求职投递扩展免费公开源码（一个 MIT 开源，一个 PolyForm 非商用许可，本次核验），单卖代码难有理由（推断）"')
sub('_sections.py', '本次在 GitHub 核验到 2 个中文求职投递扩展（MIT 和 PolyForm Noncommercial），都免费。', '本次在 GitHub 核验到 2 个中文求职投递扩展，都免费：一个 MIT 开源；另一个是 PolyForm Noncommercial，源码公开但不允许商用，严格说不算开源许可。')
sub('_sections.py', '"Excel / 飞书表格；2 个免费开源投递扩展"', '"Excel / 飞书表格；2 个免费的投递扩展（源码公开）"')
sub('_sections.py', '"竞品免费开源；用它换信任和咨询"', '"竞品免费；用它换信任和咨询"')
sub('_sections.py', '("竞品基线", "先承认免费开源工具已存在", "① 已知证据")', '("竞品基线", "先承认免费的同类工具已存在", "① 已知证据")')
sub('_sections.py', '("竞品免费开源", "代码也开源；收费点放在词表、模板、定制", "HMI 组件库同样要找差异点")', '("竞品免费", "代码也开源；收费点放在词表、模板、定制", "HMI 组件库同样要找差异点")')
ua = json.load(open('trials/t2_out.json'))['summary'].get('ua', '')
gen(); t = text()
R.append(dict(r=2, title='事实对账', found=f'页面 {f_os} 处把两个竞品都叫「免费开源」，但 zoepan0109-coder 的仓库是 PolyForm Noncommercial：源码公开、禁止商用，不属于开源许可。另外 ③ 写「只在 Chromium 160 测过」，这个版本号是从安装日志抄的，t2 并没有记录。', change='竞品统一改成「免费、源码公开」，并写清一个 MIT、一个非商用许可；t2 增加记录浏览器 UA：显示 HeadlessChrome/160（UA 只给主版本号），和安装日志一致；③ 改写为「Chromium 160（t2 记录的 UA）」。', check='grep「免费开源」；t2 summary.ua', result=f'「免费开源」{f_os} → {t.count("免费开源")}；t2 UA 主版本 {json.load(open("trials/t2_out.json"))["summary"].get("chromeVersion", "?").split(".")[0]}'))
# R3 展示
sub('_gen_site.py', """f'{S5.get("passed")}/{S5.get("checks")}；axe 主页面 {json.dumps(S5.get("axe", {}), ensure_ascii=False)}'""", """f'{S5.get("passed")}/{S5.get("checks")}；axe 主页面和摘录板 critical / serious 均为 {S5.get("axe", {}).get("critical", 0) + S5.get("axe", {}).get("serious", 0) + S5.get("axeBoard", {}).get("critical", 0) + S5.get("axeBoard", {}).get("serious", 0)}'""")
sub('_gen_site.py', """<path d="M{W - 120},{H - 70} l6,-6 l6,6 l6,-6 l6,6" """, """<path d="M{W - 120},312 l6,-6 l6,6 l6,-6 l6,6" """)
gen(); t = text()
R.append(dict(r=3, title='说的和画的对不上', found='验证表把 axe 结果原样打成 JSON（{"critical": 0, …}），读者要自己解析；项目卡右下角的锯齿装饰压在「维护许可」进度条上（截图核对）。', change='验证表改成一句话：主页面和摘录板的 critical / serious 合计数；装饰线挪到文字和进度条之间的空白处。', check='grep 页面里的 "critical": ；重新截图', result=f'页面 JSON 片段 {t.count(chr(34) + "critical" + chr(34))} 处；截图见 screenshots/04-cards.png'))
# R4 说大话
t = text(); n_gb = t.count('改版不会失效') + t.count('改版不影响')
sub('_sections.py', '不依赖招聘网站的页面结构，站点改版不会失效"', '不依赖招聘网站的页面结构，页面改版不影响读取；但薪资、年限的写法变了仍可能识别不出"')
sub('_sections.py', '("反脆弱", "不依赖站点结构，改版不影响", "07 风险")', '("反脆弱", "不依赖站点结构；文字写法变化靠补规则和测试", "07 风险")')
sub('_sections.py', '("站点改版导致失效", "不依赖页面结构，只解析选中文字", "HMI 也要应对上游数据格式变化")', '("站点改版导致失效", "不依赖页面结构，只解析选中文字；写法变化靠 D2 补规则", "HMI 也要应对上游数据格式变化")')
sub('_sections.py', '"版本兼容：Chrome / Edge 最近版本（本次只在 Playwright 自带的 Chromium 160 测过）；Firefox 只过了 web-ext lint，没有实际运行。"', '"版本兼容：目标是 Chrome / Edge 近期版本；本次只在 Playwright 自带的 Chromium 160 里测过（t2 记录的 UA），Edge 没测；Firefox 只过了 web-ext lint，没有实际运行。"')
gen(); t = text()
R.append(dict(r=4, title='说大话检查', found=f'「站点改版不会失效」「改版不影响」共 {n_gb} 处：只读选区确实不依赖页面结构，但招聘网站把「25-40K·15薪」换成别的写法时，薪资照样识别不出；③ 的兼容说明把没测过的 Edge 写在了支持范围里。', change='改成「页面改版不影响读取，写法变化仍可能识别不出」；兼容说明改成「目标 Chrome / Edge，实测只有 Playwright Chromium，Edge 没测」。', check='数页面里的「改版不会失效 / 改版不影响」', result=f'{n_gb} → {t.count("改版不会失效") + t.count("改版不影响")}'))
# R5 按用户读卡片
s = open('lib/jobclip-core.js', encoding='utf-8').read()
sub('lib/jobclip-core.js', "  function matchSkills(jd, mine) {", """  // 技能只从「标题 + 任职要求」里找；没有要求段时才用全文（「与视觉、动效协作」这类职责描述不算技能要求）
  var REQ = /(任职要求|岗位要求|职位要求|任职资格|要求[:：])/;
  function skillScope(text) {
    var t = String(text || ''), k = t.search(REQ);
    if (k < 0) return { text: t, from: '全文' };
    return { text: (lines(t)[0] || '') + '\\n' + t.slice(k), from: '标题 + 任职要求' };
  }
  function matchSkills(jd, mine) {""")
sub('lib/jobclip-core.js', "    var skills = findSkills(text), co = guessCompanySrc(text, p.title);", "    var sc = skillScope(text), skills = findSkills(sc.text), co = guessCompanySrc(text, p.title);")
sub('lib/jobclip-core.js', "      skills: skills, match: matchSkills(skills, mySkills),", "      skills: skills, skillsFrom: sc.from, match: matchSkills(skills, mySkills),")
sub('lib/jobclip-core.js', "    if (String(clip.text || '').length >= String(old.text || '').length) { m.text = clip.text; m.truncated = clip.truncated; }", "    if (String(clip.text || '').length >= String(old.text || '').length) { m.text = clip.text; m.truncated = clip.truncated; m.skillsFrom = clip.skillsFrom; }")
sub('lib/jobclip-core.js', "findSkills: findSkills, matchSkills: matchSkills,", "findSkills: findSkills, skillScope: skillScope, matchSkills: matchSkills,")
sub('ext/board.js', """'<div class="tags">' + (sk || '<span class="muted small">没识别出技能关键词</span>') + '</div>' +""", """'<div class="tags">' + (sk || '<span class="muted small">没识别出技能关键词</span>') + (c.skillsFrom ? '<span class="muted small">技能来自：' + esc(c.skillsFrom) + '</span>' : '') + '</div>' +""")
subprocess.run('cp lib/jobclip-core.js ext/lib/ && node userscript/build.js', shell=True, check=True, capture_output=True)
# 期望值在改代码前手算：A 的技能从 10 项变 7 项（去掉座舱、动效、视觉设计），Figma+HMI 命中 2/7 = 29%
sub('trials/t1_core.mjs', "skills: ['Figma', 'ProtoPie', 'Kanzi', 'HMI', '座舱', '交互设计'], ratio: 33", "skills: ['Figma', 'ProtoPie', 'Kanzi', 'HMI', '交互设计'], ratio: 40")
sub('trials/t1_core.mjs', "md.includes('缺 ProtoPie、Kanzi、座舱、交互设计')", "md.includes('缺 ProtoPie、Kanzi、交互设计')")
sub('trials/t1_core.mjs', "['updated', '某某智能汽车科技有限公司', 40, 6, true, '已投', 17]", "['updated', '某某智能汽车科技有限公司', 40, 5, true, '已投', 20]")
sub('trials/t1_core.mjs', "const big = J.makeClip(", """ok('技能只取「标题 + 任职要求」：职责里的「与视觉、动效协作」不算', [J.makeClip({ text: 'HMI 设计师\\n岗位职责：与视觉、动效和研发协作\\n任职要求：熟悉 Figma', title: 't', url: 'https://a.example/' }, []).skills, J.makeClip({ text: 'HMI 设计师\\n岗位职责：与视觉、动效和研发协作\\n任职要求：熟悉 Figma', title: 't', url: 'https://a.example/' }, []).skillsFrom], [['Figma', 'HMI'], '标题 + 任职要求']);
ok('负样本：没有要求段时仍用全文', J.makeClip({ text: '视觉设计师\\n负责 Figma 组件', title: 't', url: 'https://a.example/' }, []).skillsFrom, '全文', true);
const big = J.makeClip(""")
sub('trials/t2_ext.mjs', "skills: ['Figma', 'ProtoPie', 'Unity', 'Kanzi', 'HMI', '座舱', '车载', '动效', '交互设计', '视觉设计'] };", "skills: ['Figma', 'ProtoPie', 'Unity', 'Kanzi', 'HMI', '车载', '交互设计'] };")
sub('trials/t2_ext.mjs', "ok('勾选我的技能 Figma、HMI：岗位 A 命中 2/10 = 20%', ratioA.trim() === '命中 20%', ratioA);", "ok('勾选我的技能 Figma、HMI：岗位 A 命中 2/7 = 29%', ratioA.trim() === '命中 29%', ratioA);")
sub('trials/t3_userscript.mjs', "c.skills.length === 10", "c.skills.length === 7")
sub('trials/t3_userscript.mjs', "ok('面板里填「Figma, HMI」：岗位 A 命中 20%，写回存储', JSON.stringify(s2.mySkills) === '[\"Figma\",\"HMI\"]' && A.match.ratio === 20,", "ok('面板里填「Figma, HMI」：岗位 A 命中 29%，写回存储', JSON.stringify(s2.mySkills) === '[\"Figma\",\"HMI\"]' && A.match.ratio === 29,")
sub('trials/t5_tool.mjs', "ok('摘录板里勾选 Figma、HMI：岗位 A 命中 20%', ratio.trim() === '命中 20%', ratio);", "ok('摘录板里勾选 Figma、HMI：岗位 A 命中 29%（技能只取标题 + 任职要求）', ratio.trim() === '命中 29%', ratio);")
R.append(dict(r=5, title='按求职者的眼光读卡片', found='岗位 A 的卡片列了 10 个技能，其中「视觉设计」「动效」「座舱」来自职责里的「与视觉、动效和研发协作」「智能座舱 HMI」，并不是任职要求；结果你勾了 Figma 和 HMI 只显示命中 20%，低估了匹配度。', change='技能只从「标题 + 任职要求」段里找，没有要求段时才用全文；卡片上写明「技能来自：标题 + 任职要求 / 全文」。期望值先手算（A：7 项，命中 2/7 = 29%），再改 t1、t2、t3、t5。', check='t1 加 2 项（含 1 个负样本）；t2 / t3 / t5 的 A 命中率改为 29%', result='见 t1–t5 重跑结果'))
json.dump(R, open('iterations/rounds.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps([(x['r'], x['result']) for x in R], ensure_ascii=False))
