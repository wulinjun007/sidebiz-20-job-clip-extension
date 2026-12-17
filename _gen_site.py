# -*- coding: utf-8 -*-
import json, html, sys, re
from pathlib import Path
from datetime import datetime, timedelta, timezone
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from _content import R as RAW_REPOS, EXCLUDED
from _sections import S, RISKS, MODELS, EXTRA
E = html.escape
INK, MINT, MINT2, SAL, SAL2 = "#111111", "#7ee8c8", "#c9f6e7", "#ff8f7e", "#ffe1da"
SANS = "PingFang SC,Noto Sans SC,Noto Sans CJK SC,Microsoft YaHei,sans-serif"
LIVE = "https://wulinjun007.github.io/sidebiz-20-job-clip-extension/"
REPO = "https://github.com/wulinjun007/sidebiz-20-job-clip-extension"
def J(p):
    f = ROOT / p
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
def sh(t):
    try: return datetime.fromisoformat(t.replace("Z", "+00:00")).astimezone(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S")
    except Exception: return t or ""
RAWJ = J("samples/raw-info.json"); RAWI = {x["name"]: x for x in RAWJ["repos"]}
T1, T2, T3, T4, T5 = J("trials/t1_out.json"), J("trials/t2_out.json"), J("trials/t3_out.json"), J("trials/t4_out.json"), J("trials/t5_out.json")
FR = J("trials/first_run_findings.json") or []
ROUNDS = J("iterations/rounds.json") or []
S1, S2, S3, S4, S5 = T1.get("summary", {}), T2.get("summary", {}), T3.get("summary", {}), T4.get("summary", {}), T5.get("summary", {})
MAN = json.loads((ROOT / "ext/manifest.json").read_text(encoding="utf-8"))
repos = []
for r in RAW_REPOS:
    name, fit, collab, track, maint, status, mech, borrow, where, ev, cmd, ctrl, lic_note = r
    ri = RAWI[name]; info = ri["info"]; cm = ri["commit"]
    repos.append(dict(name=name, sha=cm["sha"][:7], date=sh(cm["date"])[:10], stars=info["stars"], lic=lic_note, fit=fit, collab=collab, track=track, maint=maint,
                      score=fit + collab + track + maint, status=status, mech=mech, borrow=borrow, where=where, ev=ev, cmd=cmd, ctrl=ctrl, msg=cm.get("msg", "")))
repos.sort(key=lambda x: (-x["score"], -x["stars"]))
for i, r in enumerate(repos, 1): r["rank"] = i
TOP3 = repos[:3]
QF, QT = sh(RAWJ.get("queriedFrom", "")), sh(RAWJ.get("queriedTo", ""))
(ROOT / "samples/ranked-repos.json").write_text(json.dumps(repos, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "samples/verified-repos.json").write_text(json.dumps({"queried": QF + " – " + QT[11:], "tz": "Asia/Shanghai", "via": RAWJ.get("via"), "included": [{k: r[k] for k in ("rank", "name", "stars", "lic", "sha", "date", "score", "status")} for r in repos], "excluded": [{"name": a, "reason": b} for a, b in EXCLUDED]}, ensure_ascii=False, indent=1), encoding="utf-8")

def wrap(t, n):
    toks = re.findall(r'[A-Za-z0-9_.\-/+:()=×@#%]+ ?|.', t); out, cur, w = [], "", 0.0
    for tk in toks:
        tw = sum(0.56 if ord(c) < 128 else 1 for c in tk)
        if w + tw > n and cur: out.append(cur.rstrip()); cur, w = "", 0.0
        cur += tk; w += tw
    if cur: out.append(cur.rstrip())
    return out
def tw(s): return sum(14 if ord(c) > 127 else 8 for c in s)
def squig(x, y, w, amp=5, step=14, col=INK, sw=3):
    d = f"M{x},{y}"; i = 0; xx = x
    while xx < x + w:
        xx += step; d += f" Q{xx - step / 2},{y + (amp if i % 2 == 0 else -amp)} {xx},{y}"; i += 1
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>'
def confetti(seed, W, H, n=10):
    import random
    rnd = random.Random(seed); o = []
    for _ in range(n):
        x, y = rnd.randint(10, W - 20), rnd.randint(10, H - 20); k = rnd.randint(0, 3); c = rnd.choice([MINT, SAL, INK])
        if k == 0: o.append(f'<circle cx="{x}" cy="{y}" r="{rnd.randint(3, 6)}" fill="{c}"/>')
        elif k == 1: o.append(f'<path d="M{x},{y} l8,-12 l8,12 z" fill="{c}" stroke="{INK}" stroke-width="1.5"/>')
        elif k == 2: o.append(f'<path d="M{x},{y} l6,-6 l6,6 l6,-6" fill="none" stroke="{c}" stroke-width="2.5"/>')
        else: o.append(f'<rect x="{x}" y="{y}" width="8" height="8" fill="none" stroke="{c}" stroke-width="2" transform="rotate(20 {x} {y})"/>')
    return "".join(o)
def chip_col(st): return {"实测通过": (MINT, INK), "实测受限": (SAL, INK)}.get(st, ("#fff", INK))

def repo_svg(r):
    W, H = 640, 430; o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="{SANS}" role="img" aria-label="{E(r["name"])} 项目卡">']
    acc, acc2 = (MINT, SAL) if r["rank"] % 2 else (SAL, MINT)
    o.append(f'<rect width="{W}" height="{H}" fill="#fff"/>')
    o.append(f'<path d="M{W - 34},14 l12,-0 l-6,12 z" fill="{acc2}" stroke="{INK}" stroke-width="1.5"/><circle cx="{W - 18}" cy="{H - 66}" r="6" fill="{acc}"/><path d="M{W - 120},312 l6,-6 l6,6 l6,-6 l6,6" fill="none" stroke="{INK}" stroke-width="2.5"/>')
    o.append(f'<circle cx="{W - 62}" cy="66" r="40" fill="{acc}" stroke="{INK}" stroke-width="3"/><text x="{W - 62}" y="76" text-anchor="middle" font-size="28" font-weight="800" fill="{INK}">{r["score"]}</text><text x="{W - 62}" y="124" text-anchor="middle" font-size="12" fill="{INK}">总分 / 100</text>')
    o.append(f'<rect x="28" y="28" width="{W - 150}" height="64" fill="none" stroke="{acc2}" stroke-width="3"/><rect x="22" y="22" width="{W - 150}" height="64" fill="#fff" stroke="{INK}" stroke-width="3"/>')
    nm = r["name"] if len(r["name"]) <= 46 else r["name"][:45] + "…"
    fs = 19 if len(nm) <= 34 else 16
    o.append(f'<text x="36" y="48" font-size="13" fill="{INK}">#{r["rank"]:02d} · {E(r["date"])} · commit {E(r["sha"])} · ★{r["stars"]}</text><text x="36" y="74" font-size="{fs}" font-weight="800" fill="{INK}">{E(nm)}</text>')
    bg, fg = chip_col(r["status"]); cw = tw(r["status"]) + 24
    o.append(f'<rect x="22" y="108" width="{cw}" height="28" rx="14" fill="{bg}" stroke="{INK}" stroke-width="2.5"/><text x="{22 + cw / 2}" y="127" text-anchor="middle" font-size="14" font-weight="700" fill="{fg}">{E(r["status"])}</text>')
    o.append(f'<text x="{36 + cw}" y="127" font-size="13" fill="{INK}">用在：{E(r["where"])} · 许可：{E(r["lic"][:28])}</text>')
    y = 166
    for lab, txt in (("核心机制", r["mech"]), ("能借什么", r["borrow"]), ("注意", r["ctrl"])):
        L = wrap(txt, 34)[:2]
        if len(wrap(txt, 34)) > 2: L[1] = L[1][:-1] + "…"
        o.append(f'<text x="22" y="{y}" font-size="13" font-weight="800" fill="{INK}">{lab}</text>')
        for i, ln in enumerate(L): o.append(f'<text x="96" y="{y + i * 20}" font-size="14" fill="{INK}">{E(ln)}</text>')
        y += 20 * len(L) + 14
    bars = [("适配", r["fit"], 40), ("协同", r["collab"], 25), ("追踪恢复", r["track"], 25), ("维护许可", r["maint"], 10)]
    for i, (lab, v, m) in enumerate(bars):
        bx = 22 + (i % 2) * 300; yy = 330 + (i // 2) * 30
        o.append(f'<text x="{bx}" y="{yy + 13}" font-size="12" fill="{INK}">{lab}</text><rect x="{bx + 60}" y="{yy}" width="170" height="16" fill="#fff" stroke="{INK}" stroke-width="2"/><rect x="{bx + 60}" y="{yy}" width="{170 * v / m:.0f}" height="16" fill="{MINT if i % 2 == 0 else SAL}" stroke="{INK}" stroke-width="2"/><text x="{bx + 236}" y="{yy + 13}" font-size="12" fill="{INK}">{v}/{m}</text>')
    o.append(squig(22, H - 22, 280, col=INK)); o.append(squig(W - 260, H - 22, 230, col=acc2))
    o.append("</svg>"); return "".join(o)
(ROOT / "diagrams").mkdir(exist_ok=True)
for r in repos: (ROOT / f"diagrams/repo-{r['rank']:02d}.svg").write_text(repo_svg(r), encoding="utf-8")

def branch_svg():
    W, H = 980, 380; o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="{SANS}" role="img" aria-label="三条分支：正常摘录、空选区、无用户操作被拒">', f'<rect width="{W}" height="{H}" fill="#fff"/>{confetti(77, W, H, 12)}']
    def box(x, y, w, t1, t2="", fill="#fff"):
        o.append(f'<rect x="{x}" y="{y}" width="{w}" height="56" fill="{fill}" stroke="{INK}" stroke-width="3"/><text x="{x + w / 2}" y="{y + 24}" text-anchor="middle" font-size="15" font-weight="800">{E(t1)}</text><text x="{x + w / 2}" y="{y + 44}" text-anchor="middle" font-size="12">{E(t2)}</text>')
    def arrow(x1, y1, x2, y2, dash=False):
        da = ' stroke-dasharray="7 6"' if dash else ''
        o.append(f'<path d="M{x1},{y1} L{x2},{y2}" stroke="{INK}" stroke-width="3" fill="none"{da} marker-end="url(#ah)"/>')
    o.append(f'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker></defs>')
    box(20, 160, 150, "选中 JD 文字", "用户在招聘页拖选")
    box(210, 160, 150, "触发", "右键 / Alt+Shift+J / 按钮", MINT2)
    box(420, 40, 170, "n 正常摘录", "activeTab 授权 → 读选区", MINT)
    box(420, 160, 170, "t 空选区", "没选中文字", SAL2)
    box(420, 280, 170, "r 无用户操作", "后台自己去读", SAL)
    box(640, 40, 150, "解析 + 去重", "core.makeClip / upsert")
    box(820, 40, 140, "存本机", "角标 = 条数", MINT2)
    box(640, 160, 320, "不保存，角标「空」", "提示：先选中岗位文字")
    box(640, 280, 320, "注入被拒，角标「!」", "Cannot access contents of the page")
    arrow(170, 188, 208, 188); arrow(360, 180, 418, 72); arrow(360, 188, 418, 188); arrow(300, 216, 418, 306, True)
    arrow(590, 68, 638, 68); arrow(790, 68, 818, 68); arrow(590, 188, 638, 188); arrow(590, 308, 638, 308)
    o.append(squig(20, 350, 360)); o.append(f'<text x="400" y="356" font-size="13">虚线：没有用户操作的路径（t2、模拟器都有反向对照）</text>')
    o.append("</svg>"); return "".join(o)
def score_svg():
    W = 980; rowh = 26; H = 60 + rowh * len(repos)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="{SANS}" role="img" aria-label="20 个项目得分">', f'<rect width="{W}" height="{H}" fill="#fff"/>']
    cols = [("适配", "fit", MINT), ("协同", "collab", SAL), ("追踪恢复", "track", MINT2), ("维护许可", "maint", SAL2)]
    lx = 380
    for i, (lab, k, c) in enumerate(cols): o.append(f'<rect x="{lx + i * 120}" y="14" width="16" height="16" fill="{c}" stroke="{INK}" stroke-width="2"/><text x="{lx + i * 120 + 22}" y="27" font-size="13">{lab}</text>')
    for j, r in enumerate(repos):
        y = 46 + j * rowh; x = 330
        o.append(f'<text x="320" y="{y + 15}" text-anchor="end" font-size="13">{r["rank"]:02d} {E(r["name"][:40])}</text>')
        for lab, k, c in cols:
            w = r[k] * 5.6; o.append(f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="18" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'); x += w
        o.append(f'<text x="{x + 8:.1f}" y="{y + 15}" font-size="13" font-weight="700">{r["score"]}</text>')
    o.append("</svg>"); return "".join(o)
def tests_svg():
    rows = [("t1 核心单测", S1.get("passed", 0), S1.get("checks", 0)), ("t2 真实扩展", S2.get("passed", 0), S2.get("checks", 0)), ("t3 油猴脚本", S3.get("passed", 0), S3.get("checks", 0)), ("t5 页面工具", S5.get("passed", 0), S5.get("checks", 0))]
    W, H = 980, 70 + 44 * len(rows); mx = max([c for _, _, c in rows] + [1])
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="{SANS}" role="img" aria-label="各组测试通过数">', f'<rect width="{W}" height="{H}" fill="#fff"/>{confetti(5, W, H, 6)}']
    for i, (lab, p, c) in enumerate(rows):
        y = 30 + i * 44; w = 640 * c / mx; pw = 640 * p / mx
        o.append(f'<text x="170" y="{y + 20}" text-anchor="end" font-size="15" font-weight="700">{lab}</text><rect x="190" y="{y}" width="{w:.0f}" height="28" fill="#fff" stroke="{INK}" stroke-width="2.5"/><rect x="190" y="{y}" width="{pw:.0f}" height="28" fill="{MINT if i % 2 == 0 else SAL}" stroke="{INK}" stroke-width="2.5"/><text x="{200 + w:.0f}" y="{y + 20}" font-size="15" font-weight="800">{p} / {c}</text>')
    o.append(squig(190, H - 16, 640)); o.append("</svg>"); return "".join(o)
(ROOT / "media").mkdir(exist_ok=True)
(ROOT / "media/branch.svg").write_text(branch_svg(), encoding="utf-8")
(ROOT / "media/scores.svg").write_text(score_svg(), encoding="utf-8")
(ROOT / "media/tests.svg").write_text(tests_svg(), encoding="utf-8")

def block(b):
    k = b[0]
    if k == "h3": return f"<h3>{E(b[1])}</h3>"
    if k == "p": return f"<p>{E(b[1])}</p>"
    if k == "note": return f'<p class="note">{E(b[1])}</p>'
    if k == "ul": return "<ul>" + "".join(f"<li>{E(x)}</li>" for x in b[1]) + "</ul>"
    if k == "table": return '<div class="tw"><table><thead><tr>' + "".join(f"<th scope=\"col\">{E(h)}</th>" for h in b[1]) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{E(str(c))}</td>" for c in row) + "</tr>" for row in b[2]) + "</tbody></table></div>"
    return ""
def H(no, title, lead, sid):
    return f'<section id="{sid}"><div class="sh"><span class="no">{no}</span><h2>{E(title)}</h2></div><p class="lead">{E(lead)}</p>'
SEC = {x["id"]: x for x in S}
def sec_from(sid): x = SEC[sid]; return H(x["no"], x["title"], x["lead"], sid) + "".join(block(b) for b in x["blocks"]) + "</section>"

DL = [("ext/manifest.json", "manifest.json · 清单"), ("ext/background.js", "background.js · 后台"), ("ext/lib/jobclip-core.js", "jobclip-core.js · 核心"), ("ext/board.html", "board.html · 摘录板"), ("ext/board.js", "board.js"), ("ext/board.css", "board.css"), ("ext/popup.html", "popup.html · 弹出页"), ("ext/popup.js", "popup.js"), ("userscript/jobclip.user.js", "jobclip.user.js · 油猴脚本")]
tool = H("05", "插件模拟器：在网页里跑扩展的原文件", "左边是虚构招聘页，右边是扩展的摘录板 ext/board.html。后台逻辑就是 ext/background.js 原文件，chrome.* API 由 sim/mock-chrome.js 模拟；activeTab 也按真实规则：没有用户操作时读不到页面。", "tool") + f'''
<div class="sim">
 <div class="browser" id="browser">
  <div class="cbar"><div id="tabs" role="tablist" aria-label="示例招聘页"></div>
   <div class="addr"><span class="lock" aria-hidden="true">◎</span><span id="addr"></span><span class="exticon" title="JD 摘录板（扩展图标）">JD<span id="badge" hidden></span></span></div></div>
  <iframe id="jobFrame" title="虚构招聘页"></iframe>
  <div id="ctxMenu" role="menu" hidden><button type="button" role="menuitem">摘录到 JD 摘录板</button></div>
 </div>
 <div class="simctl" role="group" aria-label="模拟器操作">
  <button type="button" id="selAll" class="btn">① 选中整段 JD</button>
  <button type="button" id="btnMenu" class="btn mint">② 右键 → 摘录到 JD 摘录板</button>
  <button type="button" id="btnCmd" class="btn">或 按 Alt+Shift+J</button>
  <button type="button" id="btnNoGesture" class="btn sal">反向对照：不经用户操作去读取</button>
  <button type="button" id="btnReset" class="btn">清空数据</button>
  <button type="button" id="btnRaw" class="btn" aria-expanded="false">查看存储 JSON</button>
 </div>
 <p class="small">也可以在左边页面里自己拖选文字，再点右键。数据只存在这个浏览器的 localStorage 里。</p>
 <div id="boardWrap"><iframe id="boardFrame" title="扩展摘录板 ext/board.html"></iframe></div>
 <div class="logs"><div><h3>chrome API 调用记录</h3><ol id="apiLog"></ol></div><pre id="raw" hidden></pre></div>
 <div id="simToast" role="status" aria-live="polite"></div>
</div>
<h3>下载</h3><p class="dl">''' + "".join(f'<a class="btn" href="{p}" download>{E(t)}</a>' for p, t in DL) + f'''<a class="btn mint" href="{REPO}/archive/refs/heads/main.zip">整个仓库 ZIP（GitHub 自动打包）</a></p>
<p class="small">安装扩展：解压后打开 chrome://extensions → 开启开发者模式 → 加载已解压的扩展程序 → 选 ext 文件夹。油猴：在管理器里新建脚本，粘贴 jobclip.user.js。上架 Chrome 商店或油猴平台：受限，等你决定。</p>
<h3>三条分支</h3><img class="wide" src="media/branch.svg" alt="三条分支：正常摘录、空选区不保存、无用户操作时注入被拒">
</section>'''

cards = "".join(f'<figure class="rcard"><img src="diagrams/repo-{r["rank"]:02d}.svg" alt="{E(r["name"])}：{E(r["mech"])}" loading="lazy"><figcaption><a href="https://github.com/{E(r["name"])}">{E(r["name"])}</a> · commit {E(r["sha"])}（{E(r["date"])}）<br><b>证据</b>：{E(r["ev"])}<br><b>试跑指令</b>：<code>{E(r["cmd"])}</code></figcaption></figure>' for r in repos)
t4s = S4
top3_rows = [
 [TOP3[0]["name"], "web-ext lint 检查 ext/", f'错误 {t4s.get("webext", {}).get("errors")}，警告 {t4s.get("webext", {}).get("warnings")}（只剩已知的 2 类）；反向对照多报 {len(t4s.get("webext", {}).get("negativeNewCodes", []))} 类问题', "实测通过"],
 [TOP3[1]["name"], "加载真实 MV3 扩展和油猴脚本", f't2 {S2.get("passed")}/{S2.get("checks")}，t3 {S3.get("passed")}/{S3.get("checks")}；快捷键一项{S2.get("keyboardShortcut", "")}', "实测通过"],
 [TOP3[2]["name"], "对示例岗位页做整页正文提取（对照）", f'提取 {t4s.get("readability", {}).get("chars")} 字，含岗位职责，去掉侧栏；MVP 不用（会读选区外内容）', "实测通过"],
]
gh = H("03", "20 个 GitHub 项目：谁能接进插件", f"逐个核验最新 commit（{QF} – {QT[11:]}，上海时间，cursor-github 读取）。评分：适配 40 / 协同 25 / 追踪恢复 25 / 维护许可 10；Stars 只在同分时排序。", "github")
gh += '<img class="wide" src="media/scores.svg" alt="20 个项目的分项得分">'
gh += '<h3>Top 3 实测</h3>' + block(("table", ["项目", "做了什么", "结果", "状态"], top3_rows))
gh += f'<p class="small">另外 mixmark-io/turndown 也实测了：标题和列表能转成 Markdown，但 &lt;script&gt; 里的文字会原样留下（{E(t4s.get("turndown", {}).get("scriptTextLeaks") and "已复现" or "未复现")}）。</p>'
gh += '<h3>首轮失败与修复</h3>' + block(("table", ["测试", "首轮发现", "原因", "处理", "类型"], [[x["test"], x["first"], x["cause"], x["fix"], x["type"]] for x in FR]))
gh += '<h3>最值得移植的一项机制</h3><p class="note">activeTab + scripting 代替 host 权限：扩展平时什么页面都读不到，只有用户右键、按快捷键或点按钮的那一刻，才能读当前标签页一次。t2 用反向对照验证了「没有用户操作时注入被拒」。车机应用的权限设计可以照搬这个思路：授权跟着用户动作走，不在安装时一次要齐。</p>'
gh += '<h3>20 张项目卡</h3><div class="cards">' + cards + '</div>'
gh += '<h3>没有纳入的候选</h3>' + block(("table", ["仓库", "原因"], [[a, b] for a, b in EXCLUDED])) + '</section>'

risks = H("07", "20 项风险：方向 20 × HMI 主线", "每一项写本方向的做法，以及在 HMI 主线工作里的对应。", "risks") + block(("table", ["#", "风险", "本方向的做法", "HMI 对应"], [[f"{i + 1:02d}", a, b, c] for i, (a, b, c) in enumerate(RISKS)])) + "</section>"
models = H("08", "20 个思维模型核对", "逐项对照网站内容；另补 6 个。", "models") + block(("table", ["#", "模型", "在方向 20 的落点", "在哪里看"], [[f"{i + 1:02d}", a, b, c] for i, (a, b, c) in enumerate(MODELS)])) + "<h3>补充模型</h3><ul>" + "".join(f"<li><b>{E(a)}</b>：{E(b)}</li>" for a, b in EXTRA) + "</ul></section>"
rounds = H("09", "去 AI 味：5 轮迭代记录", "每轮写发现、改动和检查结果。原始记录见 iterations/ROUND_LOG.md。", "rounds") + '<ol class="rounds">' + "".join(f'<li><b>R{x["r"]} · {E(x["title"])}</b><p>发现：{E(x["found"])}</p><p>改动：{E(x["change"])}</p><p class="small">检查：{E(x["check"])} → {E(x["result"])}</p></li>' for x in ROUNDS) + "</ol></section>"
ver_rows = [
 ["t1 核心逻辑（Node）", f'{S1.get("passed")}/{S1.get("checks")}，其中负样本 {S1.get("negatives")} 个', "trials/t1_out.json"],
 ["t2 真实 MV3 扩展（Playwright Chromium）", f'{S2.get("passed")}/{S2.get("checks")}；快捷键：{S2.get("keyboardShortcut")}', "trials/t2_out.json"],
 ["t3 油猴脚本（GM 垫片）", f'{S3.get("passed")}/{S3.get("checks")}；真实管理器安装：受限', "trials/t3_out.json"],
 ["t4 Top 3 + turndown", f'web-ext 错误 {t4s.get("webext", {}).get("errors")}；Readability {t4s.get("readability", {}).get("chars")} 字；turndown 结构保留', "trials/t4_out.json"],
 ["t5 页面工具（浏览器）", f'{S5.get("passed")}/{S5.get("checks")}；axe 主页面和摘录板 critical / serious 均为 {S5.get("axe", {}).get("critical", 0) + S5.get("axe", {}).get("serious", 0) + S5.get("axeBoard", {}).get("critical", 0) + S5.get("axeBoard", {}).get("serious", 0)}', "trials/t5_out.json"],
 ["Chrome 商店 / 油猴平台上架", "受限，等你决定", "—"],
 ["你本人的 Chrome 里手动安装", "受限，等你验证", "—"],
]
verify = H("10", "验证", "所有测试脚本和结果 JSON 都在仓库 trials/ 里，可以重跑。", "verify") + '<img class="wide" src="media/tests.svg" alt="各组测试通过数">' + block(("table", ["检查", "结果", "原始记录"], ver_rows)) + f'''<h3>口径与限制</h3><ul>
<li>「实测通过」指在本机 Playwright 自带的 Chromium 里跑过；没有在你的 Chrome、Edge、Firefox 里装过。</li>
<li>Firefox 只过了 web-ext lint，没有实际运行。</li>
<li>模拟器只实现了扩展用到的那部分 chrome.* API，不能代替真实浏览器。</li>
<li>闲鱼、小红书数据都是你提供的截图和第三方榜单口径，本次没有打开或抓取小红书。</li>
<li>价格是建议值，人群付费意愿和年薪是推断。</li>
<li>GitHub 核验时间：{QF} – {QT[11:]}（上海时间）。</li></ul></section>'''
NAV = [("tool", "05 模拟器"), ("brief", "01 需求"), ("salary", "02 年薪"), ("github", "03 GitHub"), ("principles", "04 七问"), ("scale", "06 百倍"), ("risks", "07 风险"), ("models", "08 模型"), ("rounds", "09 迭代"), ("verify", "10 验证")]
hero = f'''<header class="hero" id="top"><div class="htxt">
<p class="kicker">SIDEBIZ · 20 · 浏览器扩展 / 油猴脚本</p>
<h1>招聘页上<span class="hl">选中</span>，<br>岗位卡片就<span class="hl2">存好</span>了</h1>
<p>JD 摘录板：一个 Chrome 扩展加一个油猴脚本。选中岗位文字，右键或按 Alt+Shift+J，薪资、经验、技能自动拆开，存在你自己的电脑上。真实扩展在 Chromium 里跑过 {S2.get("passed")} 项检查；页面里的模拟器运行的是同一份源码。上架商店还没做，等你决定。</p>
<div class="facts"><div><b>{len(MAN["permissions"])}</b><span>项权限，没有站点权限</span></div><div><b>0</b><span>次对外网络请求（t2 / t3 / t5）</span></div><div><b>{S1.get("checks")}</b><span>条核心单测，含 {S1.get("negatives")} 个负样本</span></div></div>
<nav class="toc">{"".join(f'<a href="#{a}">{b}</a>' for a, b in NAV)}</nav></div>
<figure class="himg"><img id="heroImg" alt="示意图：网页文字被剪成卡片放进盒子（AI 生成）"><figcaption>示意图（AI 生成）</figcaption></figure></header>'''
imgs = '<div class="aiimgs"><figure><img id="cardsImg" alt="示意图：一叠岗位卡片（AI 生成）"><figcaption>示意图（AI 生成）：卡片</figcaption></figure><figure><img id="privacyImg" alt="示意图：数据锁在本机，不上云（AI 生成）"><figcaption>示意图（AI 生成）：数据留在本机</figcaption></figure></div>'
brief = sec_from("brief").replace("</section>", imgs + "</section>", 1)
page = f'''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>20 · 浏览器效率插件：JD 摘录板（扩展 + 油猴脚本）</title>
<meta name="description" content="方向 20：面向求职设计师的浏览器扩展和油猴脚本，只读选中文字，数据存在本机。含可运行模拟器、真实扩展测试和 20 个 GitHub 项目核验。">
<link rel="stylesheet" href="styles.css"></head>
<body>
<a class="skip" href="#tool">跳到模拟器</a>
<main>
{hero}
{tool}
{brief}
{sec_from("salary")}
{gh}
{sec_from("principles")}
{sec_from("scale")}
{risks}
{models}
{rounds}
{verify}
</main>
<footer><p>方向 20 · 生成于 {datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d")}（上海时间）· <a href="{REPO}">GitHub 仓库</a> · 示例招聘页和公司全部虚构</p></footer>
<script src="assets-data-hero.js"></script><script src="assets-data-cards.js"></script><script src="assets-data-privacy.js"></script>
<script>document.getElementById("heroImg").src=IMG.hero;document.getElementById("cardsImg").src=IMG.cards;document.getElementById("privacyImg").src=IMG.privacy;</script>
<script src="lib/jobclip-core.js"></script><script src="sim/mock-chrome.js"></script><script src="sim/app.js"></script>
</body></html>
'''
(ROOT / "index.html").write_text(page, encoding="utf-8")

def md_table(h, rows): return "| " + " | ".join(h) + " |\n|" + "---|" * len(h) + "\n" + "".join("| " + " | ".join(str(c).replace("|", "／").replace("\n", " ") for c in r) + " |\n" for r in rows)
def md_sec(x):
    o = [f"## {x['no']} {x['title']}\n\n{x['lead']}\n"]
    for b in x["blocks"]:
        if b[0] == "h3": o.append(f"### {b[1]}\n")
        elif b[0] in ("p", "note"): o.append(b[1] + "\n")
        elif b[0] == "ul": o.append("".join(f"- {i}\n" for i in b[1]))
        elif b[0] == "table": o.append(md_table(b[1], b[2]))
    return "\n".join(o)
md = [f"# 方向 20｜浏览器效率插件 / 油猴脚本：JD 摘录板 — 完整报告\n\n在线页面：{LIVE}\n仓库：{REPO}\n\n> 示例招聘页和公司全部虚构；价格为建议值，判断标推断。时间均为上海时间。\n"]
md.append(md_sec(SEC["brief"])); md.append(md_sec(SEC["salary"]))
md.append(f"## 03 GitHub 项目（20 个）\n\n核验时间 {QF} – {QT[11:]}。\n\n" + md_table(["#", "仓库", "commit", "日期", "★", "许可", "分", "状态", "核心机制"], [[r["rank"], r["name"], r["sha"], r["date"], r["stars"], r["lic"], r["score"], r["status"], r["mech"]] for r in repos]))
md.append("### Top 3 实测\n\n" + md_table(["项目", "做了什么", "结果", "状态"], top3_rows))
md.append("### 首轮失败与修复\n\n" + md_table(["测试", "首轮发现", "原因", "处理", "类型"], [[x["test"], x["first"], x["cause"], x["fix"], x["type"]] for x in FR]))
md.append("### 没有纳入\n\n" + md_table(["仓库", "原因"], EXCLUDED))
md.append(md_sec(SEC["principles"])); md.append(md_sec(SEC["scale"]))
md.append("## 07 风险\n\n" + md_table(["#", "风险", "做法", "HMI 对应"], [[i + 1, a, b, c] for i, (a, b, c) in enumerate(RISKS)]))
md.append("## 08 思维模型\n\n" + "".join(f"- **{a}**：{b}（{c}）\n" for a, b, c in MODELS) + "".join(f"- 补充 · **{a}**：{b}\n" for a, b in EXTRA))
md.append("## 09 去 AI 味\n\n" + "".join(f"- R{x['r']} {x['title']}：{x['found']} → {x['change']}（{x['result']}）\n" for x in ROUNDS))
md.append("## 10 验证\n\n" + md_table(["检查", "结果", "原始记录"], ver_rows))
(ROOT / "report.md").write_text("\n".join(md), encoding="utf-8")
print("built", len(repos), "top3", [r["name"] for r in TOP3], len(page), "rounds", len(ROUNDS))
