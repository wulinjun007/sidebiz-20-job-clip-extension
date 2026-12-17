/* JD 摘录板 · 页面交互与可视化
   数据来自 site-data.js（由 samples/ranked-repos.json 与 trials 结果生成）
   无框架、无外部请求、无跟踪 */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var D = window.SITE_DATA || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return Number(n).toLocaleString('en-US'); }
  function toneFor(repo) {
    if (repo.rank === 20) return 'red';
    if (repo.status === '实测受限') return 'orange';
    if (repo.status === '实测通过') return 'mint';
    return 'blue';
  }
  function tagClass(tone) {
    return { mint: 'tag-mint', orange: 'tag-orange', red: 'tag-red', blue: 'tag-blue' }[tone] || 'tag-gray';
  }
  function statusLabel(repo) {
    if (repo.rank === 20) return '反例 · 只读核验';
    return repo.status;
  }

  /* ---------- GitHub 20 ---------- */
  var repos = D.repos || [];
  var repoByRank = {};
  repos.forEach(function (r) { repoByRank[r.rank] = r; });

  function renderRepoBars() {
    var host = $('#repoBars');
    if (!host) return;
    host.innerHTML = repos.map(function (r) {
      var tone = toneFor(r);
      return '<button type="button" class="rb-row" data-tone="' + tone + '" data-rank="' + r.rank + '">' +
        '<span class="rb-rank">' + String(r.rank).padStart(2, '0') + '</span>' +
        '<span class="rb-name">' + esc(r.short) + '</span>' +
        '<span class="rb-track" aria-hidden="true"><i style="--w:' + r.score + '%"></i></span>' +
        '<span class="rb-score">' + r.score + '</span><span class="sr-only">，第 ' + r.rank + ' 名 ' + esc(r.name) + '，' + esc(r.status) + '</span></button>';
    }).join('');
  }

  function renderRepoFilters() {
    var host = $('#repoFilters');
    if (!host) return;
    var groups = [{ key: 'all', label: '全部', count: repos.length }].concat(D.repoGroups || []);
    host.innerHTML = groups.map(function (g) {
      return '<button type="button" class="filter-btn" data-group="' + g.key + '" aria-pressed="' + (g.key === 'all') + '">' + esc(g.label) + ' <span>' + g.count + '</span></button>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.filter-btn');
      if (!b) return;
      var key = b.dataset.group;
      $$('.filter-btn', host).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var visible = 0;
      $$('.repo-card', $('#repoGrid')).forEach(function (card) {
        var show = key === 'all' || card.dataset.group === key;
        card.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      var countEl = $('#repoCount');
      if (countEl) countEl.textContent = key === 'all' ? '显示全部 ' + repos.length + ' 个' : '显示 ' + visible + ' / ' + repos.length + ' 个';
    });
  }

  function renderRepoGrid() {
    var host = $('#repoGrid');
    if (!host) return;
    host.innerHTML = repos.map(function (r) {
      var tone = toneFor(r);
      var featured = r.rank <= 4;
      return '<button type="button" class="repo-card tile' + (featured ? ' is-featured' : '') + '" data-rank="' + r.rank + '" data-group="' + r.group + '" data-tone="' + tone + '">' +
        '<span class="rc-top"><span class="rc-rank">#' + String(r.rank).padStart(2, '0') + ' · ' + esc(r.where) + '</span><span class="tag ' + tagClass(tone) + '">' + esc(statusLabel(r)) + '</span></span>' +
        '<span class="rc-name">' + esc(r.short) + '</span>' +
        '<span class="rc-repo">' + esc(r.name) + '</span>' +
        '<span class="rc-mech">' + esc(r.mech) + '</span>' +
        (featured ? '<span class="rc-ev"><b>实测：</b>' + esc(r.ev) + '</span>' : '') +
        '<span class="rc-foot"><span class="rc-meta"><span>★ ' + num(r.stars) + '</span><span>' + esc(r.lic) + '</span></span><span class="rc-score"><b>' + r.score + '</b><i style="--w:' + r.score + '%" aria-hidden="true"></i></span></span>' +
        '</button>';
    }).join('');
    var countEl = $('#repoCount');
    if (countEl) countEl.textContent = '显示全部 ' + repos.length + ' 个';
  }

  function renderExcluded() {
    var host = $('#excludedList');
    if (!host) return;
    host.innerHTML = (D.repoLinks || []).map(function (x) {
      return '<li><b>' + esc(x.name) + '</b>' + esc(x.reason) + '</li>';
    }).join('');
  }

  function openRepoDialog(rank) {
    var r = repoByRank[rank];
    var dialog = $('#repoDialog');
    var body = $('#repoDialogBody');
    if (!r || !dialog || !body) return;
    var tone = toneFor(r);
    var crit = [
      { k: '适配', v: r.fit, max: 40 },
      { k: '协同', v: r.collab, max: 25 },
      { k: '追踪恢复', v: r.track, max: 25 },
      { k: '维护许可', v: r.maint, max: 10 }
    ];
    body.innerHTML =
      '<div class="rd-head">' +
        '<div><p class="tile-kicker">#' + String(r.rank).padStart(2, '0') + ' · GITHUB REPO · ' + esc(r.where) + '</p>' +
        '<h3 class="rd-title" id="repoDialogTitle">' + esc(r.short) + '</h3>' +
        '<p class="rd-repo">' + esc(r.name) + '</p></div>' +
        '<div class="rd-score"><b>' + r.score + '</b><span>总分 / 100</span></div>' +
      '</div>' +
      '<div class="rd-meta"><span class="tag ' + tagClass(tone) + '">' + esc(statusLabel(r)) + '</span><span>★ ' + num(r.stars) + '</span><span class="sep">·</span><span>' + esc(r.lic) + '</span><span class="sep">·</span><span>commit ' + esc(r.sha) + ' · ' + esc(r.date) + '</span></div>' +
      '<div class="rd-criteria">' + crit.map(function (c) {
        return '<div class="rd-crit"><span>' + c.k + '<b>' + c.v + '/' + c.max + '</b></span><i style="--w:' + Math.round(c.v / c.max * 100) + '%"></i></div>';
      }).join('') + '</div>' +
      '<div class="rd-section"><h4>核心机制</h4><p>' + esc(r.mech) + '</p></div>' +
      '<div class="rd-section"><h4>能借什么</h4><p>' + esc(r.borrow) + '</p></div>' +
      '<div class="rd-section"><h4>实测证据</h4><p>' + esc(r.ev) + '</p></div>' +
      '<div class="rd-section"><h4>边界与注意</h4><p>' + esc(r.ctrl) + '</p></div>' +
      '<div class="rd-foot"><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">打开 GitHub 仓库 ↗</a><span>Stars / 许可 / commit 为 2026-12-17 核验值</span></div>';
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }

  /* ---------- global map ---------- */
  var activeToolId = 'jd';
  function toolColor(t) {
    if (t.id === 'jd' || t.id === 'obsidian') return 'var(--mint)';
    if (t.id === 'simplify') return 'var(--red)';
    if (t.id === 'huntr' || t.id === 'teal' || t.id === 'jobscan') return 'var(--orange)';
    return 'var(--blue)';
  }
  function toolTagClass(t) {
    if (t.id === 'jd' || t.id === 'obsidian') return 'tag-mint';
    if (t.id === 'simplify') return 'tag-red';
    if (t.id === 'huntr' || t.id === 'teal' || t.id === 'jobscan' || t.id === 'obsidian') return 'tag-orange';
    return 'tag-blue';
  }
  function setMapNote(id) {
    var tools = D.globalTools || [];
    var t = tools.filter(function (x) { return x.id === id; })[0];
    var host = $('#mapNote');
    if (!t || !host) return;
    activeToolId = id;
    $$('.map-dot', $('#globalMap')).forEach(function (d) { d.classList.toggle('is-active', d.dataset.id === id); });
    host.innerHTML =
      '<span class="tag ' + toolTagClass(t) + '">' + esc(t.kind) + '</span>' +
      '<b>' + esc(t.name) + '</b>' +
      '<p>' + esc(t.desc) + '</p>' +
      '<p class="map-take"><span>取舍</span>' + esc(t.take) + '</p>' +
      (t.link ? '<a href="' + esc(t.link) + '" target="_blank" rel="noopener noreferrer">打开官网 ↗</a>' : '');
  }
  function renderGlobalMap() {
    var host = $('#globalMap');
    if (!host) return;
    (D.globalTools || []).forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-dot' + (t.id === 'jd' ? ' is-self' : '');
      b.dataset.id = t.id;
      b.dataset.pos = t.pos || 'bottom';
      b.style.left = t.x + '%';
      b.style.top = (100 - t.y) + '%';
      b.style.background = toolColor(t);
      b.setAttribute('aria-label', t.name + '，' + t.kind + '：' + t.desc + ' 取舍：' + t.take);
      b.innerHTML = '<span class="map-label">' + esc(t.name) + '</span>';
      b.addEventListener('click', function () { setMapNote(t.id); });
      b.addEventListener('pointerenter', function () { setMapNote(t.id); });
      b.addEventListener('focus', function () { setMapNote(t.id); });
      host.appendChild(b);
    });
  }

  /* ---------- design refs ---------- */
  function renderDesignRefs() {
    var host = $('#designRefs');
    if (!host) return;
    host.innerHTML = (D.designRefs || []).map(function (r) {
      return '<a class="ref-chip" href="' + esc(r.href) + '" target="_blank" rel="noopener noreferrer"><b>' + esc(r.name) + ' ↗</b><span>' + esc(r.use) + '</span></a>';
    }).join('');
  }

  /* ---------- failures ---------- */
  function failureTone(type) {
    if (type === '真实缺陷') return 'red';
    if (type === '可访问性') return 'blue';
    if (type === '模拟器问题') return 'gray';
    return 'orange';
  }
  function renderFailures() {
    var host = $('#failureList');
    if (!host) return;
    var types = ['手算错误', '兼容', '兼容', '真实缺陷', '可访问性', '模拟器问题'];
    host.innerHTML = (D.failures || []).map(function (f, i) {
      var tone = failureTone(types[i] || f.type);
      return '<li class="failure-item">' +
        '<span class="fi-type" data-tone="' + tone + '">' + esc(f.type) + '</span>' +
        '<div><span class="fi-test">' + esc(f.test) + '</span>' +
        '<span class="fi-first">首轮：' + esc(f.first) + '</span>' +
        '<span class="fi-fix">' + esc(f.fix) + '</span></div></li>';
    }).join('');
  }

  /* ---------- salary chart ---------- */
  var SALARY_SHORT = {
    '入门': 'UI / 交互设计师',
    '中级': '座舱 HMI 交互',
    '资深': '资深 HMI / 工具',
    '负责人': '设计运营 / 负责人'
  };
  function renderSalaryChart() {
    var host = $('#salaryChart');
    if (!host) return;
    host.innerHTML = (D.salary || []).map(function (s) {
      var val = s.plus ? s.min + ' 万+' : s.min + '–' + s.max + ' 万';
      var max = s.plus ? 80 : s.max;
      return '<div class="sal-row" title="' + esc(s.role + '：' + val + '。证据：' + s.evidence) + '">' +
        '<div class="sal-label"><b>' + esc(s.level) + '</b><span>' + esc(SALARY_SHORT[s.level] || s.role) + '</span></div>' +
        '<div class="sal-track" aria-hidden="true"><i class="sal-range" style="--min:' + s.min + ';--max:' + max + '"></i></div>' +
        '<em class="sal-val">' + esc(val) + '</em></div>';
    }).join('');
  }

  /* ---------- risks ---------- */
  function riskByNo(no) {
    return (D.risks || []).filter(function (r) { return r.no === no; })[0];
  }
  function renderRiskGroups() {
    var host = $('#riskGroups');
    if (!host) return;
    host.innerHTML = (D.riskGroups || []).map(function (g) {
      return '<div class="risk-group"><div class="rg-head"><b><i class="dot dot-' + g.color + '"></i>' + esc(g.label) + '</b><span>' + g.items.length + ' 项</span></div><div>' +
        g.items.map(function (no) {
          var r = riskByNo(no);
          return r ? '<button type="button" class="risk-item" data-risk="' + no + '"><span class="ri-no">' + String(no).padStart(2, '0') + '</span><span>' + esc(r.title) + '</span></button>' : '';
        }).join('') + '</div></div>';
    }).join('');
  }
  function catLabel(key) {
    var g = (D.riskGroups || []).filter(function (x) { return x.key === key; })[0];
    return g ? g.label : key;
  }
  function renderRiskModal() {
    var host = $('#riskModalList');
    if (!host) return;
    host.innerHTML = (D.risks || []).map(function (r) {
      return '<article class="risk-modal-item" data-risk="' + r.no + '">' +
        '<div class="rm-head"><span class="rm-no">' + String(r.no).padStart(2, '0') + '</span><span class="rm-title">' + esc(r.title) + '</span></div>' +
        '<p class="rm-action"><b>' + esc(catLabel(r.cat)) + ' · </b>' + esc(r.action) + '</p>' +
        '<p class="rm-hmi">' + esc(r.hmi) + '</p></article>';
    }).join('');
  }

  /* ---------- parser lab ---------- */
  function renderParser() {
    var input = $('#parseInput');
    var host = $('#parseOutput');
    if (!input || !host || !window.JobClip) return;
    var text = input.value;
    if (!text.trim()) {
      host.innerHTML = '<div class="po-empty">在左边粘贴一段 JD 文字，这里会按真实规则拆出字段。</div>';
      return;
    }
    var clip = window.JobClip.makeClip({
      text: text,
      title: 'HMI 交互设计师 - 示例招聘网',
      url: 'https://jobs.example/role/hmi-designer?utm_source=xhs&spm=a1#apply'
    }, ['Figma', 'HMI']);
    var sal = window.JobClip.salaryText(clip.salary) || '未识别';
    var ratio = clip.match && clip.match.ratio != null ? '命中 ' + clip.match.ratio + '%' : '未算命中';
    var metaParts = [clip.company, clip.city, sal, clip.exp, clip.edu].filter(Boolean);
    var fields = [
      ['薪资', sal], ['经验', clip.exp || '未识别'], ['学历', clip.edu || '未识别'], ['城市', clip.city || '未识别']
    ];
    host.innerHTML =
      '<div class="po-head"><span class="po-badge">已拆分 · 只在本机</span><span class="po-ratio" title="已勾选技能：Figma、HMI">' + esc(ratio) + '</span></div>' +
      '<h4 class="po-title">' + esc(clip.title || '未命名岗位') + '</h4>' +
      '<p class="po-meta">' + esc(metaParts.join(' · ') || '没有识别出公司、城市或薪资') + '</p>' +
      '<div class="po-fields">' + fields.map(function (f) {
        return '<div class="po-field"><i>' + f[0] + '</i><b>' + esc(f[1]) + '</b></div>';
      }).join('') + '</div>' +
      '<div class="po-skills">' + (clip.skills.length ? clip.skills.map(function (s) {
        return '<span>' + (clip.match.hit.indexOf(s) >= 0 ? '✓ ' : '') + esc(s) + '</span>';
      }).join('') : '<span>未识别出技能关键词</span>') + '</div>' +
      '<div class="po-source"><span>技能来自：' + esc(clip.skillsFrom) + '</span><span>已勾选：Figma、HMI</span></div>' +
      '<p class="po-url">链接：' + esc(clip.url || '—') + '</p>';
  }

  /* ---------- motion & navigation ---------- */
  function initReveal() {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduced) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: .08, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function initSpotlight() {
    if (reduced) return;
    $$('[data-spotlight]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  function initHero() {
    var hero = $('#heroProduct');
    if (!hero) return;
    var stage = $('.mock-stage', hero);
    if (!reduced) setTimeout(function () { hero.classList.add('is-playing'); }, 260);
    else hero.classList.add('is-playing');
    var replay = $('#heroReplay');
    if (replay) {
      replay.addEventListener('click', function () {
        hero.classList.remove('is-playing');
        void hero.offsetWidth;
        if (!reduced) {
          hero.classList.add('is-playing');
        }
      });
    }
    if (!reduced && stage && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var raf = 0, tx = 0, ty = 0;
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - .5;
        var py = (e.clientY - r.top) / r.height - .5;
        tx = Math.max(-2.4, Math.min(2.4, -py * 4));
        ty = Math.max(-2.4, Math.min(2.4, px * 4));
        if (!raf) raf = requestAnimationFrame(function () {
          raf = 0;
          stage.style.transform = 'perspective(1100px) rotateX(' + tx.toFixed(2) + 'deg) rotateY(' + ty.toFixed(2) + 'deg)';
        });
      });
      hero.addEventListener('pointerleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        stage.style.transform = '';
      });
    }
  }

  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduced) {
      els.forEach(function (el) { el.textContent = el.dataset.count; });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = Number(el.dataset.count), start = performance.now(), dur = 900;
        io.unobserve(el);
        if (target === 0) { el.textContent = '0'; return; }
        (function step(now) {
          var p = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased);
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = target;
        })(start);
      });
    }, { threshold: .4 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initScroll() {
    var bar = $('#scrollProgress');
    var links = $$('.chapter[data-chapter]');
    var sections = $$('.chapter-section[data-section]');
    var crumbNo = $('#crumbNo'), crumbName = $('#crumbName');
    var current = '';
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || window.pageYOffset;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0) + ')';
      var probe = window.innerHeight * .34;
      var active = sections[0];
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= probe) active = sections[i];
      }
      if (active && active.dataset.section !== current) {
        current = active.dataset.section;
        links.forEach(function (a) {
          var on = a.dataset.chapter === current;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
        if (crumbNo) crumbNo.textContent = active.dataset.no || '';
        if (crumbName) crumbName.textContent = active.dataset.title || '';
      }
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  function initNav() {
    var sidebar = $('#sidebar'), toggle = $('#navToggle'), scrim = $('#navScrim');
    if (!sidebar || !toggle) return;
    function setOpen(open) {
      sidebar.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭章节导航' : '打开章节导航');
      if (scrim) scrim.hidden = !open;
      document.body.classList.toggle('nav-open', open);
      if (open) {
        var first = $('.chapter', sidebar);
        if (first) setTimeout(function () { first.focus(); }, 60);
      } else {
        toggle.focus({ preventScroll: true });
      }
    }
    toggle.addEventListener('click', function () { setOpen(!sidebar.classList.contains('is-open')); });
    if (scrim) scrim.addEventListener('click', function () { setOpen(false); });
    sidebar.addEventListener('click', function (e) {
      if (e.target.closest('.chapter') && sidebar.classList.contains('is-open')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar.classList.contains('is-open')) setOpen(false);
    });
  }

  function initDialogs() {
    $$('dialog').forEach(function (dialog) {
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) dialog.close();
      });
      $$('[data-close-dialog]', dialog).forEach(function (b) {
        b.addEventListener('click', function () { dialog.close(); });
      });
    });
    document.addEventListener('click', function (e) {
      var card = e.target.closest('.repo-card, .rb-row');
      if (card && card.dataset.rank) openRepoDialog(Number(card.dataset.rank));
    });
    var openRisk = $('#openRiskDialog');
    var riskDialog = $('#riskDialog');
    if (openRisk && riskDialog) {
      openRisk.addEventListener('click', function () {
        if (typeof riskDialog.showModal === 'function') riskDialog.showModal(); else riskDialog.setAttribute('open', '');
      });
    }
    var riskGroups = $('#riskGroups');
    if (riskGroups && riskDialog) {
      riskGroups.addEventListener('click', function (e) {
        var b = e.target.closest('.risk-item');
        if (!b) return;
        if (typeof riskDialog.showModal === 'function') riskDialog.showModal(); else riskDialog.setAttribute('open', '');
        var target = riskDialog.querySelector('.risk-modal-item[data-risk="' + b.dataset.risk + '"]');
        if (target) {
          target.classList.add('is-focus');
          setTimeout(function () { target.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); }, 60);
          setTimeout(function () { target.classList.remove('is-focus'); }, 2400);
        }
      });
    }
  }

  function initSimStatus() {
    var label = $('#simState'), pill = $('#simLive');
    if (!label) return;
    var tries = 0;
    (function poll() {
      tries++;
      if (window.SIM && window.SIM.ready) {
        label.textContent = '模拟器就绪 · 原文件已载入';
        if (pill) pill.classList.add('is-ready');
        return;
      }
      if (window.SIM && window.SIM.errors && window.SIM.errors.length) {
        label.textContent = '模拟器加载失败，请刷新重试';
        return;
      }
      if (tries < 80) setTimeout(poll, 100);
    })();
  }

  function initParser() {
    var input = $('#parseInput');
    if (!input) return;
    var doing = false;
    function schedule() {
      if (doing) return;
      doing = true;
      requestAnimationFrame(function () { doing = false; renderParser(); });
    }
    input.addEventListener('input', schedule);
    renderParser();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderRepoBars();
    renderRepoFilters();
    renderRepoGrid();
    renderExcluded();
    renderGlobalMap();
    renderDesignRefs();
    renderFailures();
    renderSalaryChart();
    renderRiskGroups();
    renderRiskModal();
    initReveal();
    initSpotlight();
    initHero();
    initCounters();
    initScroll();
    initNav();
    initDialogs();
    initSimStatus();
    initParser();
  });
})();
