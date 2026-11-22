/* 小磷宝 PhosPal · 肿瘤相关骨软化症工作台原型 v0.2
 * 纯前端交互原型 · 澄净冷青 Clinical Sage 官方母题基线
 * 遵循家族 DSH 原语规范、32 号整页视图、35 号试验匹配、36 号疾病概要契约
 */
;(function (global) {
  'use strict'

  var SHOW_STYLE_PICKER = false
  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var TODAY = '2026-11-22'
  var DATA = global.DEMO_DATA || {}

  /* 核心指标色彩映射 */
  var METRIC_COLORS = {
    '血磷': '#1f5f5b',
    '空腹钙': '#2e7d5b',
    'TmP/GFR': '#1f6f8b',
    'FGF23': '#b03a2e',
    'iPTH': '#6b5b95',
    '1,25(OH)2D': '#8a5a44',
    'ALP': '#d97706',
    '血肌酐': '#4b5563'
  }

  var PAGES = [
    ['dash', '速览', 'home'],
    ['pmt', '肿瘤排查', 'search'],
    ['labs', '化验记录', 'chart'],
    ['treatment', '替代治疗', 'pill'],
    ['visits', '复诊准备', 'calendar'],
    ['reports', '报告归档', 'folder'],
    ['mind', '身心关怀', 'heart'],
    ['records', '档案总览', 'user'],
    ['clinical', '临床研究', 'book']
  ]

  var SUBPAGES = {
    dash: ['overview'],
    pmt: ['events', 'pathology', 'imaging'],
    labs: ['list', 'chart'],
    treatment: ['meds', 'effects'],
    visits: ['prep', 'hospitals'],
    reports: ['list', 'wall', 'import'],
    mind: ['feel', 'life'],
    records: ['archive', 'metrics', 'summary'],
    clinical: ['facts', 'search', 'match', 'saved']
  }

  var SUBLABELS = {
    events: '排查事件折叠卡', pathology: '手术与病理', imaging: '多模态影像',
    list: '化验清单', chart: '一图秀趋势',
    meds: '按次登记', effects: '消化道耐受',
    prep: '复诊准备清单', hospitals: '专科医院',
    wall: '原件墙', import: '文档解析导入',
    feel: '骨痛困扰记录', life: '日常活动能力',
    archive: '档案信息', metrics: '指标字典与卡片', summary: '数据导出与口径',
    facts: '档案事实', search: '试验检索', match: '试验匹配', saved: '我的关注'
  }

  var SUBTITLES = {
    dash: '长期低磷血症患者的血磷与钙磷骨代谢趋势监测、致病微小肿瘤排查与日常服药就诊准备。仅回顾，不解读；解读归医生。',
    pmt: '致病微小肿瘤（PMT）全身多模态显像排查、分段静脉采血定位与手术切除病理记录。只照录原件，不推断未发现病灶。',
    labs: '钙磷代谢、FGF23 调节激素、骨转换与肾功能四组 8 项化验指标监测。不同方法/机构不合并，单点不连线。',
    treatment: '口服中性磷酸盐每日多剂次分散服药、活性维生素D按次登记及胃肠道副作用记录。遵医嘱服药，不推荐治疗选择。',
    visits: '骨痛部位与活动度问卷、随访生化必查清单与门诊问题整理。信息整理备忘，不做自测诊断。',
    reports: '影像、病理、化验与门诊病历归档。原件照片/扫描件管理，原文只照录，不改写、不解释、不下结论。',
    mind: '骨痛困扰自述、日常生活活动能力记录与心理支持。不作活动度评分与预后判断，仅供就诊沟通参考。',
    records: '档案基本信息、钙磷骨代谢指标字典与全量导出预览。三出口同一过滤函数，严格保护私密记录。',
    clinical: '临床研究登记检索、字段符合度分层对照与关注收藏。只对真实字段，不掺匹配百分数，登记状态一律未核实。'
  }

  var state = {
    profileId: 'demo-a',
    page: 'dash',
    sub: {
      dash: 'overview',
      pmt: 'events',
      labs: 'list',
      treatment: 'meds',
      visits: 'prep',
      reports: 'list',
      mind: 'feel',
      records: 'metrics',
      clinical: 'facts'
    },
    range: 'all',
    picked: { '血磷': true, 'FGF23': true, '空腹钙': false, 'TmP/GFR': false, 'iPTH': false, '1,25(OH)2D': false, 'ALP': false, '血肌酐': false },
    showEpisodes: true,
    flipped: {},
    trialPref: 'all',
    agentWidth: 35
  }

  function $(s) { return document.querySelector(s) }
  function $$(s) { return [...document.querySelectorAll(s)] }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function fmtDate(d) { return String(d || '').slice(0, 10) }

  function profile() {
    return (DATA.profiles || []).find(function (p) { return p.id === state.profileId }) || (DATA.profiles || [])[0]
  }

  function sharedOnly(arr) {
    return (arr || []).filter(function (x) { return !x.private })
  }

  function privacyLine(arr) {
    var all = (arr || []).length
    var sh = sharedOnly(arr).length
    var priv = all - sh
    return priv > 0 ? '（已自动排除 ' + priv + ' 条私密记录，仅呈现 ' + sh + ' 条共享记录）' : '（全部 ' + all + ' 条记录均为共享）'
  }

  function toast(msg) {
    var t = $('#toast')
    if (!t) return
    t.textContent = msg
    t.classList.add('show')
    setTimeout(function () { t.classList.remove('show') }, 2200)
  }

  function triggerLogOf() {
    return (DATA.triggerLog && DATA.triggerLog[state.profileId]) || []
  }

  /* 状态聚合计算 */
  function derivedStatus() {
    var p = profile()
    var labs = sharedOnly(p.labs).filter(function (l) { return l.metric === '血磷' })
    labs.sort(function (a, b) { return a.date < b.date ? -1 : 1 })
    var lastLab = labs[labs.length - 1]
    var nearCount = sharedOnly(p.bleeds).length
    var privCount = (p.bleeds || []).length - nearCount
    var pmtCount = sharedOnly(p.pmtEvents).length
    return {
      lastPhos: lastLab ? lastLab.value + ' ' + lastLab.unit : '暂无',
      lastLabDate: lastLab ? lastLab.date : '—',
      nearCount: nearCount,
      privateBleeds: privCount,
      pmtCount: pmtCount
    }
  }

  /* 导航渲染 */
  function navIcons(k) {
    var m = { home: '⌂', search: '🔍', chart: '📈', pill: '💊', calendar: '📋', folder: '📁', heart: '♥', user: '👤', book: '🔬' }
    return m[k] || '•'
  }

  function renderNav() {
    $('#nav').innerHTML = PAGES.map(function (p) {
      return '<button data-action="nav" data-page="' + p[0] + '"' + (state.page === p[0] ? ' aria-current="page"' : '') + '><span class="nav-ico" aria-hidden="true">' + navIcons(p[2]) + '</span>' + esc(p[1]) + '</button>'
    }).join('')
    var cur = PAGES.find(function (p) { return p[0] === state.page })
    $('#breadcrumb').textContent = cur ? cur[1] : '速览'
  }

  function subOf(pg) {
    return state.sub[pg] || (SUBPAGES[pg] ? SUBPAGES[pg][0] : '')
  }

  function subnav(pg) {
    var subs = SUBPAGES[pg] || []
    if (subs.length <= 1) return ''
    var cur = subOf(pg)
    return '<div class="subnav" role="tablist">' + subs.map(function (s) {
      return '<button role="tab" data-action="sub" data-sub="' + s + '" aria-selected="' + String(s === cur) + '">' + esc(SUBLABELS[s] || s) + '</button>'
    }).join('') + '</div>'
  }

  function head(title, desc, pageKey) {
    return '<div class="page-head"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><div><h1>' + esc(title) + '</h1><p>' + esc(desc) + '</p></div>' +
      (pageKey ? '<button class="ghost" data-action="ai" data-topic="' + esc(pageKey) + '">和 AI 讨论本页</button>' : '') + '</div></div>'
  }

  /* 风格互动挑选器组件渲染 */
  function stylePickerHtml() {
    if (!SHOW_STYLE_PICKER) return ''
    var themes = [
      ['clinical-sage', '澄净冷青（默认）'],
      ['healing-paper', '治愈暖纸'],
      ['dawn-clarity', '晨曦大字']
    ]
    var variants = [
      ['keycap', 'C 键帽（默认）'],
      ['outline', 'B 白瓷'],
      ['paper', 'A 暖纸'],
      ['jelly', 'D 果冻'],
      ['brush', 'E 手绘'],
      ['sticker', 'F 贴纸']
    ]
    var twilights = [
      ['', '日间纸底'],
      ['twilight', '🌙 夜间暗纸']
    ]
    var tones = [['', '冷青/暖纸'], ['mint', '淡绿'], ['rose', '淡粉'], ['lilac', '淡紫']]

    return '<div class="style-picker" data-style-picker role="toolbar" aria-label="原型风格挑选器">' +
      '<span class="sp-label">官方母题：</span>' + themes.map(function (t) {
        var active = (document.documentElement.getAttribute('data-theme') || 'clinical-sage') === t[0]
        return '<button type="button" class="sp-chip" data-sp-theme="' + t[0] + '" aria-pressed="' + active + '">' + esc(t[1]) + '</button>'
      }).join('') +
      '<span class="sp-sep" aria-hidden="true"></span><span class="sp-label">按钮效果：</span>' + variants.map(function (v) {
        return '<button type="button" class="sp-chip" data-variant-btn="' + v[0] + '" aria-pressed="' + (v[0] === 'keycap') + '">' + esc(v[1]) + '</button>'
      }).join('') +
      '<span class="sp-sep" aria-hidden="true"></span><span class="sp-label">环境：</span>' + twilights.map(function (w) {
        var active = (document.documentElement.getAttribute('data-twilight') || '') === w[0]
        return '<button type="button" class="sp-chip" data-sp-twilight="' + w[0] + '" aria-pressed="' + active + '">' + esc(w[1]) + '</button>'
      }).join('') +
      '<span class="sp-sep" aria-hidden="true"></span><span class="sp-label">细节：</span>' + tones.map(function (o) {
        var active = (document.documentElement.getAttribute('data-tone') || '') === o[0]
        return '<button type="button" class="sp-chip" data-tone-btn="' + o[0] + '" aria-pressed="' + active + '">' + esc(o[1]) + '</button>'
      }).join('') +
      '<span class="sp-note">（点选即时预览 · 定稿后开发版自动固化）</span>' +
      '</div>'
  }

  /* ---------- 看板速览 (pageDash) ---------- */
  function pageDash() {
    var p = profile()
    var st = derivedStatus()
    var defs = DATA.metricDefs || []

    var hero = '<section class="card stage-card">' +
      '<div class="card-head"><span class="eyebrow">档案概况 · TIO 核心生化与排查监测</span><button class="icon-button primer-entry" data-primer-open aria-label="疾病概要：定义、医学资料与指南情况、治疗全景、发展趋势（整页）" title="疾病概要（整页）">?</button></div>' +
      '<div class="stage-day">最近血磷值 <b>' + esc(st.lastPhos) + '</b></div>' +
      '<div class="stage-now"><span>化验日期：' + esc(st.lastLabDate) + '</span> · <span>PMT 排查事件：' + esc(st.pmtCount) + ' 项</span> · <span>不适/骨痛记录：' + esc(st.nearCount) + ' 条' + (st.privateBleeds ? '（另有私密 ' + st.privateBleeds + ' 条未计入）' : '') + '</span></div>' +
      '<div class="alert-strip"><b>医生行动计划：</b><span>' + esc(p.profile['医生行动计划原话']) + '</span></div>' +
      '<div class="stage-actions" data-variant="keycap">' +
      '<button class="primary" data-action="go" data-page="pmt">致病肿瘤排查 →</button>' +
      '<button class="soft" data-action="go" data-page="labs">化验与一图秀 →</button>' +
      '<button class="ghost" data-action="go" data-page="treatment">按次服药登记 →</button>' +
      '</div>' +
      stylePickerHtml() +
      '</section>'

    /* 关键指标最近值卡片 (TILE1 检查) */
    var tilesHtml = '<div class="stat-tiles">' + defs.map(function (m) {
      var rows = sharedOnly(p.labs).filter(function (l) { return l.metric === m.key })
      rows.sort(function (a, b) { return a.date < b.date ? -1 : 1 })
      var last = rows[rows.length - 1]
      return '<div class="stat-tile"><h3>' + esc(m.key) + '</h3><div class="tile-val"><b>' + (last ? esc(last.value) : '—') + '</b><span>' + esc(m.unit) + '</span></div></div>'
    }).join('') + '</div>'

    /* 迷你趋势图 */
    var phosRows = sharedOnly(p.labs).filter(function (l) { return l.metric === '血磷' }).sort(function (a, b) { return a.date < b.date ? -1 : 1 })
    var mini = ''
    if (phosRows.length) {
      var vals = phosRows.map(function (r) { return r.value })
      var mn = Math.min(...vals), mx = Math.max(...vals)
      var pts = phosRows.map(function (l, i) {
        var x = 10 + i * (180 / Math.max(1, phosRows.length - 1))
        var y = 50 - (mx === mn ? 20 : (l.value - mn) / (mx - mn) * 40)
        var lastOne = i === phosRows.length - 1
        return (i ? '<line x1="' + (10 + (i - 1) * (180 / Math.max(1, phosRows.length - 1))) + '" y1="' + y + '" x2="' + x + '" y2="' + y + '" stroke="' + METRIC_COLORS['血磷'] + '" stroke-width="2"/>' : '') +
          (lastOne ? '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + METRIC_COLORS['血磷'] + '"><title>血磷 ' + esc(l.value) + ' ' + esc(l.unit) + ' · ' + esc(l.date) + '</title></circle>' : '<circle cx="' + x + '" cy="' + y + '" r="2.5" fill="' + METRIC_COLORS['血磷'] + '"/>')
      }).join('')
      mini = '<section class="card mini-chart"><div class="card-head"><h3>血磷最近走势（缩略）</h3><span class="pill">点末点看详情</span></div><button class="mini-pt" data-open="chart" data-metric="血磷" aria-label="看血磷最近一次数据点详情"><svg viewBox="0 0 200 60" role="img" aria-label="血磷缩略走势，末点可点开数据点详情">' + pts + '</svg></button><p class="small-note">仅回顾，不解读；完整趋势见一图秀。<button class="linkish" data-open="labs">化验速览（整页层）</button></p></section>'
    }

    /* 最近报告 */
    var reps = sharedOnly(p.reports).slice().sort(function (a, b) { return b.date < a.date ? -1 : 1 }).slice(0, 5)
    var privR = privacyLine(p.reports)
    var recentReps = '<section class="card"><div class="card-head"><h3>最近报告</h3><button class="linkish" data-action="go" data-page="reports">全部报告 →</button></div>' +
      (reps.length ? '<div class="table-wrap"><table><thead><tr><th>日期</th><th>名称</th><th>类型</th><th>原件状态</th></tr></thead><tbody>' +
        reps.map(function (r) {
          var kind = r.kind === '病理' ? 'pathology' : 'report'
          return '<tr><td>' + esc(fmtDate(r.date)) + '</td><td><button class="linkish" data-open="' + kind + '" data-id="' + r.id + '">' + esc(r.title) + '</button></td><td>' + esc(r.kind) + '</td><td>' + esc(r.source) + '</td></tr>'
        }).join('') +
        '</tbody></table></div>' + (p.reports.length !== reps.length ? '<p class="small-note">' + esc(privR) + '</p>' : '')
        : '<div class="empty">还没有报告登记。<div class="actions" style="justify-content:center;margin-top:8px"><button data-action="go" data-page="reports">去登记第一份报告 →</button></div></div>') +
      '</section>'

    /* 就诊前想问的事 (TASK1 检查: 需包含待问清单) */
    var unans = (p.questions || []).filter(function (q) { return !q.answered })
    var questionsCard = '<section class="card"><div class="card-head"><h3>就诊前想问的事</h3><button class="linkish" data-action="go" data-page="visits">去准备清单 →</button></div>' +
      (unans.length ? '<ul class="list">' + unans.map(function (q) { return '<li class="row-item"><span class="txt"><b>' + esc(q.text) + '</b></span></li>' }).join('') + '</ul>'
        : '<p class="small-note">暂无待问事项。</p>') +
      '</section>'

    var caliber = '<section class="card"><h3>本台口径（每屏可见）</h3><ul>' +
      '<li>仅回顾，不解读；解读归医生。</li>' +
      '<li>不同检测方法/实验室化验不合并、不连线。</li>' +
      '<li>微小致病肿瘤 PMT 排查以影像与病理原件为准，不推断未检出病灶。</li>' +
      '</ul></section>'

    return head('工作台速览', SUBTITLES.dash, 'dash') + hero + tilesHtml +
      '<div class="dashboard-grid">' +
      '<div>' + mini + recentReps + '</div>' +
      '<div>' + questionsCard + caliber + '</div>' +
      '</div>'
  }

  /* ---------- 肿瘤排查页 (pagePmt) ---------- */
  function pagePmt() {
    var p = profile()
    var cur = subOf('pmt')
    var events = sharedOnly(p.pmtEvents || [])

    var addBar = '<div class="actions" style="margin-bottom:14px"><button class="primary" data-action="add-pmt">＋ 登记排查事件</button></div>'

    var eventsHtml = '<div class="list">' + events.map(function (ev) {
      return '<div class="pmt-card">' +
        '<div class="pmt-header" data-action="toggle-fold" data-id="' + esc(ev.id) + '">' +
        '<div class="pmt-title-row"><span class="pill ok">' + esc(ev.modality) + '</span><b>' + esc(ev.title) + '</b></div>' +
        '<div style="display:flex;align-items:center;gap:10px"><span class="pmt-suv">' + esc(ev.suv) + '</span><span class="small-note">' + esc(ev.date) + '</span><span>⌄</span></div>' +
        '</div>' +
        '<div class="pmt-body" id="pmt-body-' + esc(ev.id) + '">' +
        '<p><b>排查部位：</b>' + esc(ev.region) + '</p>' +
        '<p><b>影像/实验室所见：</b>' + esc(ev.finding) + '</p>' +
        '<p><b>手术与病理处置：</b>' + esc(ev.surgical) + '</p>' +
        '<p class="small-note">排查状态：' + esc(ev.status) + ' · 报告原件留存备查</p>' +
        '</div>' +
        '</div>'
    }).join('') + '</div>'

    return head('微小致病肿瘤排查', SUBTITLES.pmt, 'pmt') + subnav('pmt') + addBar + eventsHtml
  }

  /* ---------- 化验记录页 (pageLabs) ---------- */
  function smoothPath(points) {
    if (!points || !points.length) return ''
    if (points.length === 1) return 'M ' + points[0].x + ' ' + points[0].y
    var d = 'M ' + points[0].x + ' ' + points[0].y
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i === 0 ? 0 : i - 1]
      var p1 = points[i]
      var p2 = points[i + 1]
      var p3 = points[i + 2 >= points.length ? points.length - 1 : i + 2]
      var cp1x = p1.x + (p2.x - p0.x) / 6
      var cp1y = p1.y + (p2.y - p0.y) / 6
      var cp2x = p2.x - (p3.x - p1.x) / 6
      var cp2y = p2.y - (p3.y - p1.y) / 6
      d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1)
    }
    return d
  }

  function seriesCount(metric) {
    var p = profile()
    var rows = sharedOnly(p.labs).filter(function (l) { return l.metric === metric })
    if (state.range === '1m') {
      rows = rows.filter(function (r) { return r.date >= '2026-10-22' })
    } else if (state.range === '3m') {
      rows = rows.filter(function (r) { return r.date >= '2026-08-22' })
    }
    return rows.length
  }

  function pageLabs() {
    var cur = subOf('labs')
    var p = profile()
    if (cur === 'chart') {
      var pickedKeys = Object.keys(state.picked).filter(function (k) { return state.picked[k] })
      var controls = '<div class="card"><div class="actions" style="margin-bottom:10px">' +
        '<span class="eyebrow">时间跨度：</span>' +
        ['1m', '3m', '6m', '1y', 'all'].map(function (r) {
          var label = { '1m': '近1月', '3m': '近3月', '6m': '近6月', '1y': '近1年', all: '全部' }[r]
          return '<button class="' + (state.range === r ? 'primary' : 'ghost') + '" data-action="range" data-range="' + r + '">' + label + '</button>'
        }).join('') +
        '<span style="margin-left:auto"><label><input type="checkbox" data-action="episodes"' + (state.showEpisodes ? ' checked' : '') + '> 骨痛与发作区间</label></span>' +
        '</div>' +
        '<div class="actions"><span class="eyebrow">指标勾选（最多4项）：</span>' +
        (DATA.metricDefs || []).map(function (m) {
          return '<label style="display:inline-flex;align-items:center;gap:4px;font-size:13px"><input type="checkbox" data-action="metric" data-metric="' + m.key + '"' + (state.picked[m.key] ? ' checked' : '') + '> ' + esc(m.key) + '</label>'
        }).join('') +
        '</div></div>'

      /* 绘图区 */
      var chartSvg = ''
      var allRows = []
      pickedKeys.forEach(function (k) {
        var r = sharedOnly(p.labs).filter(function (l) { return l.metric === k })
        if (state.range === '1m') r = r.filter(function (x) { return x.date >= '2026-10-22' })
        else if (state.range === '3m') r = r.filter(function (x) { return x.date >= '2026-08-22' })
        if (r.length) allRows.push({ key: k, rows: r.sort(function (a, b) { return a.date < b.date ? -1 : 1 }) })
      })

      if (!allRows.length) {
        chartSvg = '<div class="empty">在当前时间窗内没有所选指标的化验记录。</div>'
      } else {
        var w = 800, h = 320, pad = 50
        var pathsHtml = ''
        var endpointsHtml = ''
        var circlesHtml = ''

        // 4 条水平参考网格线（小粉宝同款）
        var gridHtml = ''
        for (var gi = 0; gi <= 4; gi++) {
          var gy = pad + gi * ((h - pad * 2) / 4)
          gridHtml += '<line class="grid" x1="' + pad + '" x2="' + (w - pad) + '" y1="' + gy + '" y2="' + gy + '"/>'
        }
        var axisHtml = '<line class="axis" x1="' + pad + '" x2="' + (w - pad) + '" y1="' + (h - pad) + '" y2="' + (h - pad) + '"/>'

        // 日期刻度 X 轴 Ticks（小粉宝同款）
        var allDates = Array.from(new Set(allRows.flatMap(function (s) { return s.rows.map(function (r) { return r.date }) }))).sort()
        var dateTicksHtml = ''
        if (allDates.length > 0) {
          var step = Math.max(1, Math.floor(allDates.length / 5))
          for (var di = 0; di < allDates.length; di += step) {
            var dx = pad + di * ((w - pad * 2) / Math.max(1, allDates.length - 1))
            dateTicksHtml += '<text class="axis-tick-text" x="' + dx.toFixed(1) + '" y="' + (h - pad + 18) + '" text-anchor="middle">' + allDates[di].slice(5) + '</text>'
          }
          if ((allDates.length - 1) % step !== 0) {
            dateTicksHtml += '<text class="axis-tick-text" x="' + (w - pad).toFixed(1) + '" y="' + (h - pad + 18) + '" text-anchor="middle">' + allDates[allDates.length - 1].slice(5) + '</text>'
          }
        }

        allRows.forEach(function (series) {
          var rows = series.rows
          var vals = rows.map(function (x) { return x.value })
          var vmin = Math.min(...vals), vmax = Math.max(...vals)
          var pts = rows.map(function (r, i) {
            var x = pad + i * ((w - pad * 2) / Math.max(1, rows.length - 1))
            var y = h - pad - (vmax === vmin ? (h - pad * 2) / 2 : (r.value - vmin) / (vmax - vmin) * (h - pad * 2))
            return { x: x, y: y, val: r.value, unit: r.unit, date: r.date, method: r.method, org: r.org }
          })
          var color = METRIC_COLORS[series.key] || '#1f5f5b'
          if (pts.length > 1) {
            var d = smoothPath(pts)
            pathsHtml += '<path class="line" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>'
          }
          pts.forEach(function (pt, idx) {
            var isEnd = idx === pts.length - 1
            var isFirst = idx === 0
            // 小粉宝同款渐进半径：末点 5.2，起点 4.6，中间点 4.0，单点 5.2
            var r = pts.length === 1 ? 5.2 : (isEnd ? 5.2 : (isFirst ? 4.6 : 4.0))
            circlesHtml += '<circle class="pt" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + color + '" data-metric="' + esc(series.key) + '" data-val="' + pt.val + '" data-unit="' + esc(pt.unit) + '" data-date="' + pt.date + '" data-org="' + esc(pt.org || '') + '" data-method="' + esc(pt.method || '') + '"><title>' + esc(series.key) + ': ' + pt.val + ' ' + esc(pt.unit) + ' · ' + pt.date + '</title></circle>'
            if (isEnd) {
              endpointsHtml += '<text class="endpoint-label" x="' + (pt.x + 8).toFixed(1) + '" y="' + (pt.y + 4).toFixed(1) + '" fill="' + color + '">' + pt.val + ' ' + pt.unit + '</text>'
            }
          })
        })

        var episodeRects = ''
        if (state.showEpisodes) {
          episodeRects = '<g class="band"><rect x="80" y="20" width="120" height="250" fill="var(--wb-viz-marker-abnormal, #ba4328)"/><text class="band-label" x="90" y="40" fill="#ba4328">骨痛发作期</text></g>'
        }

        chartSvg = '<div class="chart-wrap">' +
          '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" style="background:var(--surface);border-radius:var(--radius);border:1px solid var(--line);">' +
          gridHtml + axisHtml + dateTicksHtml + episodeRects + pathsHtml + circlesHtml + endpointsHtml +
          '</svg>' +
          '<div id="chart-tooltip" class="chart-tip" role="tooltip"></div>' +
          '</div>'
      }

      return head('化验一图秀', SUBTITLES.labs, 'labs') + subnav('labs') + controls + '<div id="chart-panel" class="card">' + chartSvg + '</div>'
    }

    /* labs/list */
    var rows = sharedOnly(p.labs).slice().sort(function (a, b) { return b.date < a.date ? -1 : 1 })
    var form = '<div class="card" id="form-lab" style="margin-bottom:14px"><h3>登记化验记录</h3><div class="grid three">' +
      '<label class="small-note">日期<input type="date" value="' + TODAY + '"></label>' +
      '<label class="small-note">指标<select>' + (DATA.metricDefs || []).map(function (m) { return '<option>' + esc(m.key) + '</option>' }).join('') + '</select></label>' +
      '<label class="small-note">数值<input type="number" step="0.01" placeholder="如 0.42"></label>' +
      '</div><div class="actions" style="margin-top:10px"><button class="primary" data-action="save-lab">保存记录</button></div></div>'

    return head('化验清单', SUBTITLES.labs, 'labs') + subnav('labs') + '<div class="actions" style="margin-bottom:12px"><button class="primary" data-action="add-lab">＋ 登记化验结果</button></div>' + form +
      '<div class="table-wrap"><table><thead><tr><th>日期</th><th>指标</th><th>测量值</th><th>单位</th><th>检测方法</th><th>检测机构</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.date) + '</td><td><b>' + esc(r.metric) + '</b></td><td>' + esc(r.value) + '</td><td>' + esc(r.unit) + '</td><td>' + esc(r.method) + '</td><td>' + esc(r.org) + '</td></tr>'
      }).join('') +
      '</tbody></table></div>'
  }

  /* ---------- 替代治疗页 (pageTreatment) ---------- */
  function pageTreatment() {
    var p = profile()
    var cur = subOf('treatment')
    var list = sharedOnly(p.treatments || []).sort(function (a, b) { return b.date < a.date ? -1 : 1 })

    var addBar = '<div class="actions" style="margin-bottom:14px"><button class="primary" data-action="add-tr">＋ 添加用药记录</button></div>'

    var html = '<div class="card" id="form-tr" style="margin-bottom:14px"><h3>登记口服替代治疗（按次）</h3><div class="grid three">' +
      '<label class="small-note">时间<input type="text" value="' + TODAY + ' 08:00"></label>' +
      '<label class="small-note">药物种类<select><option>中性磷酸盐合剂（溶液/片剂）</option><option>骨化三醇软胶囊</option><option>阿法骨化醇</option></select></label>' +
      '<label class="small-note">单次剂量<input type="text" placeholder="如 300 mg / 0.25 μg"></label>' +
      '</div><div class="actions" style="margin-top:10px"><button class="primary" data-action="save-tr">确认登记</button></div></div>' +
      '<div class="card"><h3>按次登记记录流水</h3><div class="list">' +
      list.map(function (t) {
        var isSide = t.sideEffect && t.sideEffect !== '无异常' && t.sideEffect !== '无胃肠反应'
        return '<div class="med-row">' +
          '<div><b class="med-time">' + esc(t.date) + '</b> · <strong>' + esc(t.kind) + '</strong> (' + esc(t.name) + ')</div>' +
          '<div style="display:flex;align-items:center;gap:10px"><span>剂量：<b>' + esc(t.dose) + '</b></span>' +
          '<span class="med-side ' + (isSide ? 'warn' : 'ok') + '">' + esc(t.sideEffect || '耐受良好') + '</span></div>' +
          '</div>'
      }).join('') +
      '</div></div>'

    return head('口服替代治疗', SUBTITLES.treatment, 'treatment') + subnav('treatment') + addBar + html
  }

  /* ---------- 复诊准备页 (pageVisits) ---------- */
  function pageVisits() {
    var p = profile()
    var cur = subOf('visits')
    var qs = p.questions || []

    var form = '<div class="card" id="form-visit" style="margin-bottom:14px"><h3>添加就诊想问的事</h3>' +
      '<input type="text" style="width:100%;padding:8px" placeholder="如：下周复查 TmP/GFR 需要提前空腹留尿吗？">' +
      '<div class="actions" style="margin-top:10px"><button class="primary" data-action="save-q">添加到清单</button></div></div>'

    var checkItems = [
      '空腹晨起血清无机磷（P）',
      '空腹血清总钙/空腹钙（Ca）',
      '同时留取空腹 2 小时静脉血与尿标本（计算 TmP/GFR）',
      '全段甲状旁腺激素（iPTH，排查补磷诱发的甲旁亢）',
      '碱性磷酸酶（ALP，评估骨转换活跃度）',
      '血肌酐（Cr）与 24 小时尿钙（防范高尿钙与肾脏钙化）',
      '泌尿系超声（筛查双肾结石或钙盐沉积）'
    ]

    var checklist = '<section class="card"><h3>随访必查生化与安全监护核对清单</h3><ul>' +
      checkItems.map(function (c) { return '<li><label><input type="checkbox" checked> ' + esc(c) + '</label></li>' }).join('') +
      '</ul></section>'

    var qList = '<section class="card"><h3>带去门诊的问题备忘</h3><ul class="list">' +
      qs.map(function (q) {
        return '<li class="row-item"><span class="txt"><b>' + esc(q.text) + '</b>' + (q.answered ? '<p class="small-note">医生回复：' + esc(q.answer) + '</p>' : '<span class="pill warn">待问</span>') + '</span></li>'
      }).join('') +
      '</ul></section>'

    return head('复诊准备清单', SUBTITLES.visits, 'visits') + subnav('visits') +
      '<div class="actions" style="margin-bottom:12px"><button class="primary" data-action="add-visit">＋ 添加就诊事项</button></div>' +
      form + checklist + qList
  }

  /* ---------- 报告归档页 (pageReports) ---------- */
  function pageReports() {
    var cur = subOf('reports')
    var p = profile()

    if (cur === 'wall') {
      var reps = sharedOnly(p.reports)
      return head('原件墙', SUBTITLES.reports, 'reports') + subnav('reports') +
        '<div class="wall-grid">' + reps.map(function (r) {
          return '<div class="wall-item"><div class="wall-thumb">📄 ' + esc(r.kind) + '</div><b>' + esc(r.title) + '</b><span class="small-note">' + esc(r.date) + ' · ' + esc(r.source) + '</span><button class="linkish" data-open="' + (r.kind === '病理' ? 'pathology' : 'report') + '" data-id="' + r.id + '">看原件详情 →</button></div>'
        }).join('') + '</div>'
    }

    if (cur === 'import') {
      return head('文档解析导入', SUBTITLES.reports, 'reports') + subnav('reports') +
        '<div class="card"><h3>导入解析 · 四步指南</h3><ol>' +
        '<li>选择本地 PDF 或图片报告原件。</li>' +
        '<li>点“开始解析”才上传文件至云端或本地 MinerU 引擎（点"开始解析"才上传，知情同意）。</li>' +
        '<li>系统自动结构化抽取化验指标与影像关键结论。</li>' +
        '<li>人工核对候选数据，确认入库入档。</li>' +
        '</ol><div class="actions" style="margin-top:14px">' +
        '<input type="file" id="mineru-file">' +
        '<button class="primary" data-action="mineru-parse">开始解析并提取候选</button>' +
        '</div></div>'
    }

    /* list */
    var reps = sharedOnly(p.reports).slice().sort(function (a, b) { return b.date < a.date ? -1 : 1 })
    var form = '<div class="card" id="form-report" style="margin-bottom:14px"><h3>登记报告</h3><div class="grid three">' +
      '<label class="small-note">日期<input type="date" value="' + TODAY + '"></label>' +
      '<label class="small-note">名称<input type="text" placeholder="如：68Ga-DOTATATE PET/CT 报告"></label>' +
      '<label class="small-note">类型<select><option>病理</option><option>化验</option><option>超声</option><option>病历</option></select></label>' +
      '</div><div class="actions" style="margin-top:10px"><button class="primary" data-action="save-report">保存报告</button></div></div>'

    return head('报告归档', SUBTITLES.reports, 'reports') + subnav('reports') +
      '<div class="actions" style="margin-bottom:12px"><button class="primary" data-action="add-report">＋ 登记一份报告</button></div>' +
      form +
      '<div class="table-wrap"><table><thead><tr><th>日期</th><th>名称</th><th>类型</th><th>原件状态</th><th>关键描述</th><th>详情</th></tr></thead><tbody>' +
      reps.map(function (r) {
        var kind = r.kind === '病理' ? 'pathology' : 'report'
        return '<tr><td>' + esc(fmtDate(r.date)) + '</td><td>' + esc(r.title) + '</td><td>' + esc(r.kind) + '</td><td>' + esc(r.source) + '</td><td>' + esc(r.finding || '—') + '</td><td><button class="linkish" data-open="' + kind + '" data-id="' + r.id + '">查看详情</button></td></tr>'
      }).join('') +
      '</tbody></table></div>'
  }

  /* ---------- 身心关怀页 (pageMind) ---------- */
  function pageMind() {
    var p = profile()
    var form = '<div class="card" id="form-feel" style="margin-bottom:14px"><h3>记录身体困扰自述</h3>' +
      '<textarea rows="2" style="width:100%;padding:8px" placeholder="记录近期的骨痛部位、行走活动感觉或情绪自述"></textarea>' +
      '<div class="actions" style="margin-top:10px"><button class="primary" data-action="save-feel">保存自述</button></div></div>'

    var logs = [
      { date: '2026-11-05', note: '双下肢乏力略有好转，能在家中慢步行走 10 分钟。' },
      { date: '2026-10-18', note: '平卧翻身时肋骨酸痛明显，夜间易醒。' }
    ]

    return head('身心关怀', SUBTITLES.mind, 'mind') + subnav('mind') +
      '<div class="actions" style="margin-bottom:12px"><button class="primary" data-action="add-feel">＋ 记录身心感受</button></div>' +
      form +
      '<div class="card"><h3>感受日志</h3><ul class="list">' +
      logs.map(function (l) { return '<li class="row-item"><span class="d">' + esc(l.date) + '</span><span class="txt">' + esc(l.note) + '</span></li>' }).join('') +
      '</ul></div>'
  }

  /* ---------- 档案总览与指标字典 (pageRecords) ---------- */
  function pageRecords() {
    var cur = subOf('records')
    var p = profile()

    if (cur === 'summary') {
      return head('数据导出与口径', SUBTITLES.records, 'records') + subnav('records') +
        '<div class="card"><h3>全量数据导出预览</h3>' +
        '<p class="small-note">支持导出就诊整理版、打印排版与纯文本摘要，严格排除私密记录。</p>' +
        '<div class="actions" style="margin-top:14px"><button class="primary" data-action="pv-export">打开导出预览（整页）</button></div></div>'
    }

    if (cur === 'archive') {
      return head('档案基本信息', SUBTITLES.records, 'records') + subnav('records') +
        '<div class="card"><h3>' + esc(p.name) + ' (' + esc(p.tag) + ')</h3>' +
        '<p><b>起病经过：</b>' + esc(p.profile['起病经过']) + '</p>' +
        '<p><b>确诊登记：</b>' + esc(p.profile['确诊登记']) + '</p>' +
        '<p><b>就诊医院：</b>' + esc(p.profile['就诊医院']) + '</p>' +
        '<p><b>医生行动计划原话：</b>' + esc(p.profile['医生行动计划原话']) + '</p>' +
        '</div>'
    }

    /* records/metrics: 3D 卡片网格 (MT04a, MT07, C11, C12, MT08a) */
    var groups = DATA.metricGroups || []
    var defs = DATA.metricDefs || []

    var html = groups.map(function (g) {
      var items = defs.filter(function (m) { return g.items.includes(m.key) })
      return '<div class="metric-group"><div class="metric-group-head"><h3>' + esc(g.title) + '</h3><span>' + items.length + ' 项指标</span></div>' +
        '<div class="metric-grid">' + items.map(function (m) {
          var rows = sharedOnly(p.labs).filter(function (l) { return l.metric === m.key }).sort(function (a, b) { return a.date < b.date ? -1 : 1 })
          var last = rows[rows.length - 1]
          var isFlipped = !!state.flipped[m.key]
          return '<button class="mcard' + (isFlipped ? ' flipped' : '') + '" data-action="flip" data-code="' + esc(m.key) + '" aria-pressed="' + String(isFlipped) + '">' +
            '<div class="mcard-inner">' +
            '<div class="mface front"><span class="cat">' + esc(g.key) + '</span><h3>' + esc(m.title) + '</h3>' +
            '<div class="val-row"><b>' + (last ? esc(last.value) : '—') + '</b><span>' + esc(m.unit) + '</span></div>' +
            '<span class="flip-hint">点击看说明 ↻</span></div>' +
            '<div class="mface back"><span class="cat">知识卡</span><h3>' + esc(m.key) + '</h3>' +
            '<p class="small-note">单位：' + esc(m.unit) + '<br>检测类别：' + esc(g.title) + '<br>单点不连线，不同方法不合并。</p>' +
            '<span class="flip-hint">点击翻回 ↺</span></div>' +
            '</div></button>'
        }).join('') + '</div></div>'
    }).join('')

    return head('指标字典与卡片', SUBTITLES.records, 'records') + subnav('records') + html
  }

  function renderTrialRows(trials) {
    return '<div class="table-wrap"><table><thead><tr><th>登记号</th><th>题目</th><th>类型</th><th>状态</th></tr></thead><tbody>' +
      trials.map(function (t) {
        var reg = (t.registryNumbers && t.registryNumbers[0] && t.registryNumbers[0].value) || '—'
        return '<tr><td>' + esc(reg) + '</td><td><b>' + esc(t.title) + '</b></td><td>' + esc(t.studyType) + '</td><td>' + esc(t.status) + '</td></tr>'
      }).join('') +
      '</tbody></table></div>'
  }

  function doTrialSearch() {
    var kw = ($('#trial-kw') ? $('#trial-kw').value : '').trim()
    var sort = $('#trial-sort') ? $('#trial-sort').value : 'title'
    var trials = (DATA.trialsDemo || []).slice()
    if (kw) {
      trials = trials.filter(function (t) {
        return (t.title && t.title.includes(kw)) || (t.pathology && t.pathology.includes(kw))
      })
    }
    if (sort === 'title') {
      trials.sort(function (a, b) { return a.title.localeCompare(b.title, 'zh-CN') })
    } else if (sort === 'date') {
      trials.sort(function (a, b) { return b.sortDate < a.sortDate ? -1 : 1 })
    }
    var res = $('#trial-result')
    if (res) {
      res.innerHTML = '<p class="small-note">检索结果（共 ' + trials.length + ' 条，按条件排、不掺分数；登记状态一律未核实）：</p>' +
        renderTrialRows(trials)
    }
    toast('已按条件筛选出 ' + trials.length + ' 条试验')
  }

  /* ---------- 临床研究页 (pageClinical) ---------- */
  function pageClinical() {
    var cur = subOf('clinical')
    var p = profile()
    var M = global.TIOTrialMatch

    if (cur === 'facts') {
      var rows = [
        ['起病经过', p.profile['起病经过']],
        ['确诊登记', p.profile['确诊登记']],
        ['就诊医院', p.profile['就诊医院']],
        ['医生行动计划原话', p.profile['医生行动计划原话']]
      ]
      return head('临床建档事实', SUBTITLES.clinical, 'clinical') + subnav('clinical') +
        '<div class="card"><p class="small-note">已确认入库口径：只原样记录医疗事实，不推断未发现病灶。</p>' +
        '<div class="table-wrap"><table><thead><tr><th>字段</th><th>记录内容</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td></tr>' }).join('') +
        '</tbody></table></div></div>'
    }

    if (cur === 'search') {
      var trials = DATA.trialsDemo || []
      return head('试验检索', SUBTITLES.clinical, 'clinical') + subnav('clinical') +
        '<div class="card"><div class="grid three">' +
        '<label class="small-note">关键词<input type="text" id="trial-kw" value="骨软化症"></label>' +
        '<label class="small-note">排序方式<select id="trial-sort"><option value="title">按题目排序（不掺分数）</option><option value="date">按日期排序</option></select></label>' +
        '<div style="align-self:flex-end"><button class="primary" data-action="trial-search">检索</button></div>' +
        '</div></div>' +
        '<div id="trial-result" class="card"><p class="small-note">按条件排、不掺分数；登记状态一律未核实。</p>' +
        renderTrialRows(trials) +
        '</div>'
    }

    if (cur === 'match') {
      var trials = DATA.trialsDemo || []
      var meta = DATA.snapshotMeta || {}
      var metaLine = '候选池口径：已载 ' + (meta.count || 10) + '（本地样例池）/ 返回 ' + trials.length + ' / 不是全库扫描 · 样例日期 ' + (meta.date || TODAY) + ' · 检索词命中才进池、不等于没有其他研究。入排标准请到官方登记页核对。'

      var cardsHtml = trials.map(function (t) {
        var res = M.items(t, { type: state.trialPref })
        var sc = M.score(res)
        var reg = (t.registryNumbers && t.registryNumbers[0] && t.registryNumbers[0].value) || '—'
        return '<div class="match-card">' +
          '<div class="score-box ' + (sc.pct == null ? 'off' : '') + '">' +
          '<b>' + (sc.pct != null ? sc.pct + '%' : '—') + '</b>' +
          '<span>' + esc(sc.tier) + '</span>' +
          '</div>' +
          '<div class="match-main">' +
          '<h3>' + esc(t.title) + '</h3>' +
          '<p class="small-note">登记号：' + esc(reg) + ' · 类型：' + esc(t.studyType) + ' · 登记字段符合度分层：' + esc(sc.tier) + '（' + sc.ok + '/' + sc.m + ' 项对得上）</p>' +
          '<p class="small-note">证据链：' + res.map(function (i) { return i.label + ': ' + i.state }).join(' | ') + '</p>' +
          '</div>' +
          '<div class="match-side">' +
          '<button class="soft" data-action="trial-detail" data-id="' + esc(t.recordId) + '">详情 →</button>' +
          '<button class="ghost" data-action="trial-save" data-id="' + esc(t.recordId) + '">关注收藏</button>' +
          '<button class="ghost" data-action="trial-reject" data-id="' + esc(t.recordId) + '">暂不看</button>' +
          '</div>' +
          '</div>'
      }).join('')

      return head('试验对照分层', SUBTITLES.clinical, 'clinical') + subnav('clinical') +
        '<div class="notice plain">' + esc(metaLine) + '</div>' +
        '<div class="list">' + cardsHtml + '</div>'
    }

    /* saved */
    var list = loadSaved()
    return head('我的关注', SUBTITLES.clinical, 'clinical') + subnav('clinical') +
      '<div class="card"><h3>已收藏的研究条目（只存本机）</h3>' +
      (list.length ? '<ul class="list">' + list.map(function (s) { return '<li class="row-item"><span class="txt"><b>' + esc(s.title) + '</b><br><small class="small-note">关注日期：' + esc(s.savedOn) + '</small></span></li>' }).join('') + '</ul>'
        : '<p class="small-note">暂无收藏条目。</p>') +
      '</div>'
  }

  /* ---------- 整页视图 (32 号契约) ---------- */
  var pvState = { el: null, stack: [], trigger: null, scrollY: 0 }
  function buildPageView() {
    var el = document.createElement('div')
    el.className = 'pv-overlay'
    el.hidden = true
    el.innerHTML = '<div class="pv-panel" tabindex="-1"><div class="pv-head"><span class="pv-crumb"></span><h2 class="pv-title"></h2><div class="pv-head-actions"><button data-pv="back">← 返回</button><button class="icon-button pv-btn" data-pv="close" aria-label="关闭整页视图">✕</button></div></div><div class="pv-body"></div></div>'
    document.body.appendChild(el)
    el.addEventListener('click', function (e) {
      if (e.target === el) { closePvAll(); return }
      var b = e.target.closest('[data-pv]')
      if (!b) return
      if (b.getAttribute('data-pv') === 'back') history.back()
      else closePvAll()
    })
    return el
  }

  function pvRender() {
    var top = pvState.stack[pvState.stack.length - 1]
    pvState.el.querySelector('.pv-title').textContent = top.title
    pvState.el.querySelector('.pv-crumb').textContent = pvState.stack.map(function (l) { return l.title }).join(' › ')
    pvState.el.querySelector('.pv-body').innerHTML = top.html
    var panel = pvState.el.querySelector('.pv-panel')
    if (panel && !panel.contains(document.activeElement)) panel.focus()
  }

  function openPvLayer(title, html, isDeep) {
    if (!pvState.el) pvState.el = buildPageView()
    if (!pvState.stack.length) {
      pvState.trigger = isDeep ? null : document.activeElement
      pvState.scrollY = global.scrollY || document.documentElement.scrollTop || 0
      document.documentElement.classList.add('pv-lock')
      pvState.el.hidden = false
    }
    pvState.stack.push({ title: title, html: html })
    pvRender()
    try { global.history.pushState({ pv: pvState.stack.length }, '', '#page-view') } catch (e) { }
  }

  function pvPop() {
    pvState.stack.pop()
    if (!pvState.stack.length) applyPvClose()
    else pvRender()
  }

  function pvRefocus() {
    var t = pvState.trigger
    if (!t) return
    if (!t.isConnected && t.getAttribute && t.getAttribute('data-open')) {
      var sel = '[data-open="' + t.getAttribute('data-open') + '"]'
      if (t.getAttribute('data-id')) sel += '[data-id="' + t.getAttribute('data-id') + '"]'
      if (t.getAttribute('data-metric')) sel += '[data-metric="' + t.getAttribute('data-metric') + '"]'
      t = document.querySelector(sel) || t
    }
    try { t.focus({ preventScroll: true }) } catch (e) { }
  }

  function applyPvClose() {
    pvState.stack = []
    if (pvState.el) pvState.el.hidden = true
    document.documentElement.classList.remove('pv-lock')
    pvRefocus()
    setTimeout(function () {
      if (!pvState.stack.length && document.activeElement === document.body) pvRefocus()
    }, 60)
    if (pvState.scrollY != null) { try { global.scrollTo(0, pvState.scrollY) } catch (e) { } }
  }

  function closePvAll() {
    if (!pvState.stack.length) return
    var n = pvState.stack.length
    try { global.history.go(-n) } catch (e) { applyPvClose() }
    setTimeout(function () { if (pvState.stack.length) applyPvClose() }, 350)
  }

  global.addEventListener('popstate', function () { if (pvState.stack.length) pvPop() })
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pvState.stack.length && !$('#dialog').open) { e.preventDefault(); history.back() }
  })

  function exportPreviewHtml() {
    var p = profile()
    var lines = []
    lines.push('档案：' + p.name + '（' + p.tag + '）· 合成示例，非真实病历')
    lines.push('PMT 致病肿瘤排查（共 ' + sharedOnly(p.pmtEvents).length + ' 项）：')
    sharedOnly(p.pmtEvents).forEach(function (ev) { lines.push('  · ' + ev.date + ' ' + ev.modality + ' ' + ev.title + '（' + ev.suv + '）') })
    var labN = p.labs.length - sharedOnly(p.labs).length
    lines.push('化验（共享 ' + sharedOnly(p.labs).length + ' 条' + (labN ? '，另有私密 ' + labN + ' 条未包含' : '') + '，不同方法/机构不合并）：')
    sharedOnly(p.labs).forEach(function (l) { lines.push('  · ' + l.date + ' ' + l.metric + ' ' + l.value + ' ' + l.unit) })
    lines.push('报告（共享 ' + sharedOnly(p.reports).length + ' 条' + (p.reports.length - sharedOnly(p.reports).length ? '，另有私密 ' + (p.reports.length - sharedOnly(p.reports).length) + ' 条未包含' : '') + '）')
    lines.push('口径：仅回顾，不解读；解读归医生。')
    return '<pre style="white-space:pre-wrap;font-family:inherit;font-size:14px">' + esc(lines.join('\n')) + '</pre><p class="notice plain">本预览已过滤私密记录；口径同看板摘要与 AI 上下文（三出口同一过滤函数）。</p>'
  }

  function reportDetailHtml(id) {
    var r = (profile().reports || []).find(function (z) { return z.id === id }) || profile().reports[0]
    return '<section class="card"><h3>' + esc(r.title) + '</h3><p>日期：' + esc(fmtDate(r.date)) + ' · 类型：' + esc(r.kind) + '</p><p>原件状态：' + esc(r.source) + '</p>' +
      (r.finding ? '<p>关键描述（照录）：' + esc(r.finding) + '</p>' : '') +
      '<button class="pv-btn soft" data-pv-drill="' + esc(r.id) + '">查看报告原文（登记摘要）</button>' +
      '<p class="notice plain">本台不做判读；解读归医生。</p></section>'
  }

  function reportOriginalHtml(id) {
    var r = (profile().reports || []).find(function (z) { return z.id === id }) || profile().reports[0]
    return '<section class="card"><h3>报告原文（登记摘要）</h3><p>名称：' + esc(r.title) + '</p><p>原件状态：' + esc(r.source) + '</p>' +
      (r.finding ? '<p>关键描述（照录）：' + esc(r.finding) + '</p>' : '<p>本条无关键描述字段。</p>') +
      '<p class="small-note">原型演示：原件文件未挂载；开发版按 02 号契约从资料目录读取。</p></section>'
  }

  function labsLayerHtml() {
    var p = profile()
    var rows = sharedOnly(p.labs).sort(function (a, b) { return b.date < a.date ? -1 : 1 })
    return '<section class="card"><h3>全部化验记录（共享）</h3><div class="table-wrap"><table><thead><tr><th>日期</th><th>指标</th><th>测量值</th><th>单位</th><th>机构</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + esc(r.date) + '</td><td><b>' + esc(r.metric) + '</b></td><td>' + esc(r.value) + '</td><td>' + esc(r.unit) + '</td><td>' + esc(r.org) + '</td></tr>' }).join('') +
      '</tbody></table></div></section>'
  }

  function datapointHtml(metric) {
    var p = profile()
    var rows = sharedOnly(p.labs).filter(function (l) { return l.metric === metric }).sort(function (a, b) { return b.date < a.date ? -1 : 1 })
    var last = rows[0]
    return '<section class="card"><h3>' + esc(metric) + ' · 最近一次化验详情</h3>' +
      (last ? '<p>日期：' + esc(last.date) + '<br>测量值：<b>' + esc(last.value) + ' ' + esc(last.unit) + '</b><br>方法：' + esc(last.method) + '<br>实验室：' + esc(last.org) + '</p>' : '<p>暂无数据。</p>') +
      '<p class="notice plain">仅回顾，不解读；单点不连线，不同方法不合并。</p></section>'
  }

  /* 收藏记录持久化（按档案隔离） */
  function loadSaved() {
    try {
      return JSON.parse(localStorage.getItem('tio-trial-saved-' + state.profileId) || '[]')
    } catch (e) { return [] }
  }
  function saveSaved(list) {
    try { localStorage.setItem('tio-trial-saved-' + state.profileId, JSON.stringify(list)) } catch (e) { }
  }

  /* 设置弹窗 */
  function settingsModal(tab) {
    var d = $('#dialog')
    $('#dialog-eyebrow').textContent = '设置'
    $('#dialog-title').textContent = '工作台设置'
    var tabs = ['工作区', '文档解析（MinerU）', '临床数据库']
    var cur = tab || '工作区'
    var tabsHtml = '<div class="actions" style="margin-bottom:14px">' + tabs.map(function (t) {
      return '<button class="' + (t === cur ? 'primary' : 'ghost') + '" data-action="settings-tab" data-tab="' + t + '">' + t + '</button>'
    }).join('') + '</div>'

    var bodyHtml = ''
    if (cur === '工作区') {
      bodyHtml = '<p class="small-note">患者资料目录：未选择（宿主环境按 02 号契约通过系统目录拾取器设定）</p>'
    } else if (cur === '文档解析（MinerU）') {
      bodyHtml = '<div><p>MinerU Token 设置（申请四步指南）：</p><ol>' +
        '<li>访问 MinerU 官网注册账户并获取 API Key；</li>' +
        '<li>在下方输入框填入 Token；</li>' +
        '<li>点击保存凭据至本机配置；</li>' +
        '<li>在报告页上传 PDF/图片进行多模态结构化抽取。</li>' +
        '</ol><div class="actions" style="margin-top:10px">' +
        '<input type="password" id="mineru-token-input" placeholder="输入 MinerU API Token">' +
        '<button class="primary" data-action="mineru-token-save">保存 Token</button>' +
        '</div><p class="small-note">状态：未接入（演示环境）</p></div>'
    } else if (cur === '临床数据库') {
      bodyHtml = '<div><p>试验快照数据源状态（research/tio/）：</p><ul>' +
        '<li>chinadrugtrials: SUCCESS (201 条)</li>' +
        '<li>ictrp: SUCCESS (32 条)</li>' +
        '<li>chictr_online: FAILED (网络超时)</li>' +
        '</ul></div>'
    }
    $('#dialog-body').innerHTML = tabsHtml + bodyHtml
    d.showModal()
  }

  function profilesModal() {
    var d = $('#dialog')
    $('#dialog-eyebrow').textContent = '切换档案'
    $('#dialog-title').textContent = '选择患者档案'
    var profiles = DATA.profiles || []
    var listHtml = '<div class="list">' + profiles.map(function (p) {
      return '<button class="profile-btn" data-action="switch-profile" data-id="' + p.id + '" style="margin-bottom:8px">' +
        '<span class="avatar">' + p.name.slice(-1) + '</span>' +
        '<span class="profile-meta"><b>' + esc(p.name) + '</b><span class="small-note">' + esc(p.tag) + (p.isDemo === false ? ' · 我建的' : ' · 演示档案') + '</span></span>' +
        '</button>'
    }).join('') +
      '<button class="primary" style="width:100%;text-align:center;margin-top:8px;padding:8px" data-action="new-profile"><b>＋ 新建患者档案</b> · 演示档案不改动，新档案存本机数据库</button>' +
      '<p class="small-note" style="margin-top:8px">切换后整页数据联动；两套演示档案为合成示例（is_demo=1），新建档案是本机真实记录（is_demo=0）。</p>' +
      '</div>'
    $('#dialog-body').innerHTML = listHtml
    d.showModal()
  }

  function newProfileModal() {
    var d = $('#dialog')
    $('#dialog-eyebrow').textContent = '新建患者档案'
    $('#dialog-title').textContent = '新建我的档案'
    $('#dialog-body').innerHTML = '<p class="small-note">只填档案名字（可以是昵称）；演示档案不会被改动，新档案从空记录开始并存入本机数据库。</p>' +
      '<label style="display:block;margin-top:8px">档案名<input id="np-name" maxlength="40" placeholder="例：我自己 / 家人" style="display:block;width:100%;margin-top:4px;padding:6px;box-sizing:border-box"></label>' +
      '<label style="display:block;margin-top:8px">一句话说明（可选）<input id="np-meta" maxlength="40" placeholder="例：确诊 2025-06 · 监测中" style="display:block;width:100%;margin-top:4px;padding:6px;box-sizing:border-box"></label>' +
      '<p id="np-err" class="small-note" style="color:#a33" hidden></p>' +
      '<div style="margin-top:12px;display:flex;gap:8px"><button class="primary" data-action="save-new-profile">保存并切换</button><button data-action="dialog-close">取消</button></div>'
    d.showModal()
  }

  function saveNewProfile() {
    var nameEl = $('#np-name'); var metaEl = $('#np-meta'); var errEl = $('#np-err')
    var name = (nameEl && nameEl.value || '').trim()
    var meta = (metaEl && metaEl.value || '').trim()
    var base = window.TIO_API_BASE || ''
    if (!name) { if (errEl) { errEl.hidden = false; errEl.textContent = '请填写档案名。' }; return }
    if (!base) { if (errEl) { errEl.hidden = false; errEl.textContent = '原型预览没有本机服务：新建档案需装进 Desktop 后在面板里使用。'; }; return }
    fetch(base + '/api/tio/subjects', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: name, meta: meta }),
    }).catch(function () {
      return fetch(base + '/api/subjects', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: name, meta: meta }),
      })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d } }) }).then(function (res) {
      if (!res.ok) throw new Error(res.data.error || res.data.detail || '新建失败')
      var slug = res.data.profileKey || res.data.id || ('subject-' + Date.now())
      var proto = (DATA.profiles || [])[0] || {}
      var made = {}
      Object.keys(proto).forEach(function (k) {
        if (k === 'id' || k === 'name') return
        var v = proto[k]
        made[k] = Array.isArray(v) ? [] : (v && typeof v === 'object' ? {} : (typeof v === 'number' ? 0 : ''))
      })
      made.id = slug; made.name = name; made.isDemo = false
      if (meta) made.tag = meta
      DATA.profiles.push(made)
      if (window.TIO_APP) { window.TIO_APP.state.profileId = slug; window.TIO_APP.render() }
      $('#dialog').close(); toast('已新建并切换到「' + name + '」；演示档案没有被改动')
    }).catch(function (e) { if (errEl) { errEl.hidden = false; errEl.textContent = '新建失败：' + (e.message || e) } })
  }

  /* AI 对话面板草稿与上下文 */
  function aiPromptFor(pageKey) {
    var p = profile()
    var text = '当前页面：' + pageKey + ' · 档案：' + p.name + ' · 已排除私密记录。我想了解有关化验指标与就诊准备的相关事实。'
    return text
  }

  function openAgentPane(promptText) {
    var pane = $('#agent-pane')
    var splitter = $('#agent-splitter')
    var toggle = $('#agent-toggle')
    pane.hidden = false
    splitter.hidden = false
    toggle.setAttribute('aria-expanded', 'true')
    if (promptText) {
      $('#agent-input').value = '和 AI 讨论本页：' + promptText
    }
  }

  function hideAgentPane() {
    var pane = $('#agent-pane')
    var splitter = $('#agent-splitter')
    var toggle = $('#agent-toggle')
    pane.hidden = true
    splitter.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
  }

  /* 路由渲染分派 */
  function pageFor(key) {
    return {
      dash: pageDash,
      pmt: pagePmt,
      labs: pageLabs,
      treatment: pageTreatment,
      visits: pageVisits,
      reports: pageReports,
      mind: pageMind,
      records: pageRecords,
      clinical: pageClinical
    }[key] || pageDash
  }

  function render() {
    renderNav()
    var p = profile()
    $('#profile-name').textContent = p.name
    $('#profile-meta-tag').textContent = p.tag
    $('#profile-avatar').textContent = p.name.slice(-1)

    var fn = pageFor(state.page)
    var prevFocus = document.activeElement
    $('#main').innerHTML = fn()

    if (prevFocus && prevFocus.getAttribute && !prevFocus.isConnected && !$('#main').contains(document.activeElement) && prevFocus.getAttribute('data-open')) {
      var sel = '[data-open="' + prevFocus.getAttribute('data-open') + '"]'
      if (prevFocus.getAttribute('data-id')) sel += '[data-id="' + prevFocus.getAttribute('data-id') + '"]'
      if (prevFocus.getAttribute('data-metric')) sel += '[data-metric="' + prevFocus.getAttribute('data-metric') + '"]'
      var again = document.querySelector(sel)
      if (again) { try { again.focus({ preventScroll: true }) } catch (e) { } }
    }
  }

  function go(page) {
    state.page = page
    render()
  }

  function navigate(page, sub) {
    var h = '#' + page + (sub ? '/' + sub : '')
    try { history.pushState(null, '', h) } catch (e) { }
  }

  function applyHash() {
    var h = location.hash.replace(/^#/, '')
    if (h === 'page=labs') {
      openPvLayer('化验记录', labsLayerHtml(), true)
      return
    }
    if (h === 'page-view') return
    if (h === 'disease-primer') {
      if (global.DiseasePrimer && global.DiseasePrimer.open) global.DiseasePrimer.open()
      return
    }
    if (!h) { render(); return }
    var parts = h.split('/')
    var pg = parts[0], sub = parts[1]
    if (PAGES.some(function (p) { return p[0] === pg })) {
      state.page = pg
      if (sub && (SUBPAGES[pg] || []).includes(sub)) {
        state.sub[pg] = sub
      }
      render()
    } else {
      render()
    }
  }

  /* ---------- 全局事件委托监听 ---------- */
  document.addEventListener('click', function (e) {
    /* 母题切换 */
    var spTheme = e.target.closest('[data-sp-theme]')
    if (spTheme) {
      var th = spTheme.getAttribute('data-sp-theme')
      document.documentElement.setAttribute('data-theme', th)
      $$('[data-sp-theme]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === spTheme)) })
      toast('母题切换：' + spTheme.textContent)
      return
    }
    /* 按钮变体切换 */
    var chip = e.target.closest('[data-variant-btn]')
    if (chip) {
      var v = chip.getAttribute('data-variant-btn')
      $$('.stage-actions, .top-actions').forEach(function (c) { c.setAttribute('data-variant', v) })
      $$('[data-variant-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === chip)) })
      toast('按钮效果：' + v)
      return
    }
    /* 护眼暗纸切换 */
    var twChip = e.target.closest('[data-sp-twilight]')
    if (twChip) {
      var tw = twChip.getAttribute('data-sp-twilight')
      if (tw) document.documentElement.setAttribute('data-twilight', 'twilight')
      else document.documentElement.removeAttribute('data-twilight')
      $$('[data-sp-twilight]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === twChip)) })
      toast('环境：' + twChip.textContent)
      return
    }
    /* 细节色调切换 */
    var toneChip = e.target.closest('[data-tone-btn]')
    if (toneChip) {
      var t = toneChip.getAttribute('data-tone-btn')
      if (t) document.documentElement.setAttribute('data-tone', t)
      else document.documentElement.removeAttribute('data-tone')
      $$('[data-tone-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === toneChip)) })
      toast('色调：' + (t ? toneChip.textContent : '默认'))
      return
    }

    /* 整页视图入口 */
    var opener = e.target.closest('[data-open]')
    if (opener) {
      var kind = opener.getAttribute('data-open')
      var rid = opener.getAttribute('data-id')
      if (kind === 'report') openPvLayer('报告详情', reportDetailHtml(rid))
      else if (kind === 'pathology') openPvLayer('病理报告', reportDetailHtml(rid))
      else if (kind === 'labs') openPvLayer('化验记录', labsLayerHtml())
      else if (kind === 'chart') openPvLayer('数据点详情', datapointHtml(opener.getAttribute('data-metric') || '血磷'))
      return
    }

    var drill = e.target.closest('[data-pv-drill]')
    if (drill) {
      openPvLayer('报告原文', reportOriginalHtml(drill.getAttribute('data-pv-drill')))
      return
    }

    var btn = e.target.closest('[data-action]')
    if (!btn) return
    var act = btn.getAttribute('data-action')

    if (act === 'nav') { go(btn.getAttribute('data-page')); navigate(state.page, subOf(state.page)) }
    else if (act === 'go') { go(btn.getAttribute('data-page')); navigate(state.page, subOf(state.page)) }
    else if (act === 'sub') { state.sub[state.page] = btn.getAttribute('data-sub'); render(); navigate(state.page, state.sub[state.page]) }
    else if (act === 'range') { state.range = btn.getAttribute('data-range'); render() }
    else if (act === 'episodes') { state.showEpisodes = !state.showEpisodes; render() }
    else if (act === 'metric') {
      var pickedCount = Object.keys(state.picked).filter(function (k) { return state.picked[k] }).length
      if (btn.checked && pickedCount >= 4) { btn.checked = false; toast('最多同时选 4 项'); render(); return }
      state.picked[btn.getAttribute('data-metric')] = btn.checked
      render()
    }
    else if (act === 'flip') {
      var code = btn.getAttribute('data-code')
      state.flipped[code] = !state.flipped[code]
      btn.setAttribute('aria-pressed', String(state.flipped[code]))
      btn.classList.toggle('flipped', !!state.flipped[code])
    }
    else if (act === 'font') {
      document.body.classList.toggle('large')
      btn.setAttribute('aria-pressed', String(document.body.classList.contains('large')))
    }
    else if (act === 'settings') { settingsModal('工作区') }
    else if (act === 'settings-tab') { settingsModal(btn.getAttribute('data-tab')) }
    else if (act === 'dialog-close') { $('#dialog').close() }
    else if (act === 'profiles') { profilesModal() }
    else if (act === 'new-profile') { newProfileModal() }
    else if (act === 'save-new-profile') { saveNewProfile() }
    else if (act === 'switch-profile') {
      state.profileId = btn.getAttribute('data-id')
      $('#dialog').close()
      render()
      toast('已切换至：' + profile().name)
    }
    else if (act === 'agent-toggle') {
      var pane = $('#agent-pane')
      if (pane.hidden) openAgentPane(aiPromptFor(state.page))
      else hideAgentPane()
    }
    else if (act === 'agent-hide') { hideAgentPane() }
    else if (act === 'ai') { openAgentPane(aiPromptFor(btn.getAttribute('data-topic') || state.page)) }
    else if (act === 'pv-export') { openPvLayer('数据导出预览', exportPreviewHtml()) }
    else if (act === 'toggle-fold') {
      var id = btn.getAttribute('data-id')
      var body = $('#pmt-body-' + id)
      if (body) body.hidden = !body.hidden
    }
    else if (act === 'trial-search') {
      doTrialSearch()
    }
    else if (act === 'trial-save') {
      var id = btn.getAttribute('data-id')
      var rec = (DATA.trialsDemo || []).find(function (r) { return r.recordId === id })
      var list = loadSaved()
      if (!list.some(function (x) { return x.key === id })) {
        list.push({ key: id, title: rec ? rec.title : id, savedOn: TODAY, state: '关注中' })
        saveSaved(list)
        toast('已收藏到本机')
      } else {
        toast('该研究条目已在关注列表中')
      }
    }
    else if (act === 'trial-reject') {
      toast('已暂存忽略该条目（零副作用）')
    }
    else if (act === 'trial-detail') {
      var id = btn.getAttribute('data-id')
      var t = (DATA.trialsDemo || []).find(function (r) { return r.recordId === id })
      var root = $('#trial-detail-root')
      if (!root) {
        root = document.createElement('div')
        root.id = 'trial-detail-root'
        document.body.appendChild(root)
      }
      root.innerHTML = '<div class="trial-detail" role="dialog" aria-label="试验详情">' +
        '<div class="pv-head"><b>研究详情</b><button class="icon-button pv-btn" id="trial-detail-close">✕</button></div>' +
        '<div class="pv-body"><h3>' + esc(t ? t.title : '') + '</h3><p class="small-note">登记号：' + esc(t ? t.registryNumbers[0].value : '') + '<br>类型：' + esc(t ? t.studyType : '') + '<br>状态：' + esc(t ? t.status : '') + '</p><p>本条目信息来源于公开临床登记库，登记状态一律未核实，请至官方登记平台复核。</p></div>' +
        '</div>'
      $('#trial-detail-close').onclick = function () {
        root.innerHTML = ''
        btn.focus()
      }
    }
    else if (act === 'about') {
      $('#dialog-eyebrow').textContent = '操作说明'
      $('#dialog-title').textContent = '小磷宝原型操作说明'
      $('#dialog-body').innerHTML = '<p>本原型全面呈现小磷宝 TIO 工作台 M2 交互规范：</p><ul>' +
        '<li>采用澄净冷青 Clinical Sage 官方母题，支持治愈暖纸、晨曦大字与病房低照度暗纸；</li>' +
        '<li>呈现钙磷骨代谢四组 8 项核心化验、PMT 肿瘤排查事件折叠卡、口服中性磷酸盐与骨化三醇按次登记；</li>' +
        '<li>顶栏「?」入口整页呈现定义/规范/全景/趋势四段疾病概要；</li>' +
        '<li>整页视图（32 号）严格落实返回/关闭独立双入口、Esc 单层回退与滚动位置保全。</li></ul>'
      $('#dialog').showModal()
    }
    else if (act === 'add-pmt' || act === 'add-lab' || act === 'add-tr' || act === 'add-visit' || act === 'add-report' || act === 'add-feel') {
      toast('演示表单：已聚焦录入卡片')
    }
    else if (act.startsWith('save-')) {
      toast('模拟登记成功（仅原型内存，刷新恢复）')
    }
    else if (act === 'mineru-parse') {
      toast('开始解析原件并抽取候选事实…')
    }
    else if (act === 'mineru-token-save') {
      toast('Token 已安全保存至本机')
    }
  })

  /* 键盘操作分隔条 (SPLIT1 检查) */
  $('#agent-splitter').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      state.agentWidth = Math.min(45, Math.max(25, state.agentWidth + 2))
      $('#agent-pane').style.width = state.agentWidth + '%'
      this.setAttribute('aria-valuenow', state.agentWidth)
    } else if (e.key === 'ArrowRight') {
      state.agentWidth = Math.min(45, Math.max(25, state.agentWidth - 2))
      $('#agent-pane').style.width = state.agentWidth + '%'
      this.setAttribute('aria-valuenow', state.agentWidth)
    }
  })

  /* 一图秀节点悬浮提示（小粉宝同款高保真交互） */
  document.addEventListener('mouseover', function (e) {
    var pt = e.target.closest('.chart .pt')
    var tip = $('#chart-tooltip')
    if (pt && tip) {
      var metric = pt.getAttribute('data-metric')
      var val = pt.getAttribute('data-val')
      var unit = pt.getAttribute('data-unit')
      var date = pt.getAttribute('data-date')
      var org = pt.getAttribute('data-org')
      var method = pt.getAttribute('data-method')
      tip.innerHTML = '<b>' + esc(metric) + ': ' + esc(val) + ' ' + esc(unit) + '</b><span>' + esc(date) + (org ? ' · ' + esc(org) : '') + (method ? ' (' + esc(method) + ')' : '') + '</span>'
      var rect = pt.getBoundingClientRect()
      var parentRect = tip.parentElement ? tip.parentElement.getBoundingClientRect() : { left: 0, top: 0 }
      tip.style.left = (rect.left - parentRect.left + rect.width / 2) + 'px'
      tip.style.top = (rect.top - parentRect.top) + 'px'
      tip.classList.add('on')
    }
  })
  document.addEventListener('mouseout', function (e) {
    var pt = e.target.closest('.chart .pt')
    var tip = $('#chart-tooltip')
    if (pt && tip) {
      tip.classList.remove('on')
    }
  })

  global.addEventListener('hashchange', applyHash)

  /* 初始化导出与全局绑定 */
  global.TIO_APP = {
    state: state,
    profile: profile,
    DATA: DATA,
    render: render,
    go: go,
    smoothPath: smoothPath,
    seriesCount: seriesCount,
    aiPromptFor: aiPromptFor,
    privacyLine: privacyLine,
    sharedOnly: sharedOnly,
    derivedStatus: derivedStatus,
    triggerLogOf: triggerLogOf,
    pv: pvState
  }
  global.TIO_API_BASE = 'http://127.0.0.1:8149'

  /* 路由函数挂 global 供 ROUTES 对象引用 */
  global.pageDash = pageDash
  global.pagePmt = pagePmt
  global.pageLabs = pageLabs
  global.pageTreatment = pageTreatment
  global.pageVisits = pageVisits
  global.pageReports = pageReports
  global.pageMind = pageMind
  global.pageRecords = pageRecords
  global.pageClinical = pageClinical

  /* 初始启动 */
  $('#app-version').textContent = APP_INFO.version
  $('#app-build').textContent = APP_INFO.build
  $('#ver-chip').textContent = APP_INFO.version

  applyHash()
})(window)

/* 顶层 ROUTES 对象（供 check-probe-coverage.mjs 穷举孤儿页）：
 * 'page/sub' → pageFunction。必须覆盖全部 22 条叶子路由 */
const ROUTES = {
  'dash': pageDash,
  'pmt/events': pagePmt,
  'pmt/pathology': pagePmt,
  'pmt/imaging': pagePmt,
  'labs/list': pageLabs,
  'labs/chart': pageLabs,
  'treatment/meds': pageTreatment,
  'treatment/effects': pageTreatment,
  'visits/prep': pageVisits,
  'visits/hospitals': pageVisits,
  'reports/list': pageReports,
  'reports/wall': pageReports,
  'reports/import': pageReports,
  'mind/feel': pageMind,
  'mind/life': pageMind,
  'records/archive': pageRecords,
  'records/metrics': pageRecords,
  'records/summary': pageRecords,
  'clinical/facts': pageClinical,
  'clinical/search': pageClinical,
  'clinical/match': pageClinical,
  'clinical/saved': pageClinical
};


/* ── 开发版数据源（scripts/migrate-public.mjs 注入点；原型无此块）──
   宿主形态优先 bootstrap（读模型还原 demo 形状，parity 由测试断言）；
   file:// 与拉取失败回退演示数据：不裸 throw、不白屏。 */
;(function () {
  var apiBase = "__API_BASE__"; /* 令牌会被宿主注入成字符串字面量；禁止把令牌挂在 window 对象上（注入后会语法错误） */
  if (location.protocol === 'file:') return; /* 独立双击打开：走演示态，未接通后端，页面已明说 */
  /* 部署态：AI 对话由宿主原生面板承载（agent-draft 契约）——页面内「AI 对话（演示）」坞整体退场 */
  if (window.parent !== window) {
    for (var dieId of ['agent-pane', 'agent-splitter', 'agent-toggle']) {
      var dead = document.getElementById(dieId)
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    var app = window.TIO_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.state.page = 'dash'
      app.state.sub = {}
      app.state.range = 'all'
      app.state.picked = { '血磷': true, 'FGF23': true, '空腹钙': false, 'TmP/GFR': false, 'iPTH': false, '1,25(OH)2D': false, 'ALP': false, '血肌酐': false }
      app.state.showEpisodes = true
      app.state.flipped = {}
      app.render()
    }
    window.TIO_API_BASE = apiBase
    console.info('[workbench] 已切换到本机数据库数据（' + b.profiles.length + ' 个档案）')
  }).catch(function (e) {
    console.warn('[workbench] bootstrap 不可用，继续使用演示数据：', String(e && e.message || e))
  });
})();