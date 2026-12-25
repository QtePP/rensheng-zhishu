/**
 * 穿梭人生 · 副本模式。
 *
 * 和《如果》共用同一个纯 JS 引擎（@ohos/dsh-life/engine），
 * 只是把 data 换成 instances.json 里的一段人生：
 * 每个副本 3 页 × 3 个选择 × 3–4 个结局，读同一套六个数值和 flags。
 *
 * 副本标题来自 B站 @穿梭人生Up 的 47 个视频；剧情为本游戏原创。
 * 抖音 @潦草人生 的“潦草结局”已经写进《如果》的结局池，这里暂不重复。
 */

import instancesData from './data/instances.json'
import lifeData from './data/life.json'
import {
  createSave,
  sceneOf,
  choose
} from './engine/life.js'

const app = document.getElementById('app')

const PROGRESS_KEY = 'rensheng-copybook-progress-v1'
const LIFE_SEEN_KEY = 'xiaoshi-life-seen-v2'
const SANGUO_SEEN_KEY = 'sanguo-demo-endings-v1'

const STATS = [
  ['money', '钱'],
  ['health', '健康'],
  ['love', '爱'],
  ['freedom', '自由'],
  ['parents', '父母'],
  ['regret', '遗憾']
]

const CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'feature', label: '长篇' },
  { id: 'work', label: '职场与钱' },
  { id: 'family', label: '情感与家' },
  { id: 'sport', label: '体育与技艺' },
  { id: 'youth', label: '青春与选择' }
]

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]))

const INSTANCE_META = {
  salary3000: { cat: 'work', themes: ['work', 'grind', 'money'] },
  'marry-love': { cat: 'family', themes: ['marriage', 'love', 'betrayal'] },
  misdiagnosis: { cat: 'work', themes: ['work', 'crisis', 'responsibility'] },
  village: { cat: 'family', themes: ['home', 'roots', 'solitude'] },
  'top-donor': { cat: 'work', themes: ['money', 'desire', 'internet'] },
  'single-mom': { cat: 'family', themes: ['family', 'resilience', 'love'] },
  delivery: { cat: 'work', themes: ['work', 'grind', 'youth'] },
  bully: { cat: 'work', themes: ['work', 'past', 'revenge'] },
  scam: { cat: 'work', themes: ['money', 'crisis', 'trap'] },
  'rich-kid': { cat: 'work', themes: ['money', 'gamble', 'fall'] },
  billionaire: { cat: 'work', themes: ['money', 'success', 'past'] },
  'mom-shop': { cat: 'family', themes: ['family', 'home', 'money'] },
  inlaw: { cat: 'family', themes: ['marriage', 'secret', 'family'] },
  'ai-friend': { cat: 'youth', themes: ['solitude', 'internet', 'self'] },
  badge: { cat: 'family', themes: ['marriage', 'secret', 'past'] },
  gaokao: { cat: 'youth', themes: ['school', 'youth', 'pressure'] },
  pool: { cat: 'sport', themes: ['craft', 'youth', 'grind'] },
  frugal: { cat: 'work', themes: ['money', 'self', 'discipline'] },
  installment: { cat: 'work', themes: ['money', 'desire', 'trap'] },
  phone: { cat: 'youth', themes: ['internet', 'self', 'habit'] },
  simp: { cat: 'family', themes: ['love', 'desire', 'self'] },
  zihan: { cat: 'family', themes: ['family', 'pressure', 'social'] },
  mayor: { cat: 'work', themes: ['work', 'success', 'abroad'] },
  wushu: { cat: 'sport', themes: ['sport', 'craft', 'discipline'] },
  subway: { cat: 'work', themes: ['work', 'grind', 'solitude'] },
  fangirl: { cat: 'youth', themes: ['youth', 'desire', 'internet'] },
  lowEQ: { cat: 'work', themes: ['work', 'social', 'self'] },
  desk: { cat: 'youth', themes: ['school', 'youth', 'pressure'] },
  cheer: { cat: 'sport', themes: ['sport', 'youth', 'stage'] },
  pingpong: { cat: 'sport', themes: ['sport', 'discipline', 'pressure'] },
  stilts: { cat: 'sport', themes: ['craft', 'home', 'roots'] },
  'disabled-athlete': { cat: 'sport', themes: ['sport', 'resilience', 'discipline'] },
  equestrian: { cat: 'sport', themes: ['sport', 'money', 'craft'] },
  kickboxing: { cat: 'sport', themes: ['sport', 'resilience', 'grind'] },
  skier: { cat: 'sport', themes: ['sport', 'solitude', 'discipline'] },
  glasses: { cat: 'youth', themes: ['youth', 'self', 'resilience'] },
  moonlight: { cat: 'family', themes: ['marriage', 'love', 'betrayal'] },
  sloppy: { cat: 'work', themes: ['work', 'self', 'habit'] },
  sugar: { cat: 'family', themes: ['love', 'money', 'trap'] },
  acting: { cat: 'youth', themes: ['school', 'youth', 'self'] },
  basketball: { cat: 'sport', themes: ['sport', 'school', 'youth'] },
  weightlifting: { cat: 'sport', themes: ['sport', 'discipline', 'resilience'] },
  jumprope: { cat: 'sport', themes: ['sport', 'school', 'discipline'] },
  cycling: { cat: 'sport', themes: ['sport', 'resilience', 'solitude'] },
  barber: { cat: 'family', themes: ['family', 'home', 'craft'] },
  betrayal: { cat: 'family', themes: ['marriage', 'betrayal', 'crisis'] },
  frenemy: { cat: 'family', themes: ['social', 'betrayal', 'self'] },
  npd: { cat: 'family', themes: ['love', 'trap', 'self'] },
  phoenix: { cat: 'family', themes: ['marriage', 'family', 'money'] },
  affair: { cat: 'family', themes: ['marriage', 'betrayal', 'desire'] }
}

const FEATURE_ITEMS = [
  {
    id: '__life__',
    attr: 'data-life',
    title: '小狮 · 如果',
    subtitle: '1985 · 东莞 · 七十种结局 · 最长的一条',
    keywords: '小狮 如果 1985 东莞 长篇 主线 七十种结局'
  },
  {
    id: '__sanguo__',
    attr: 'data-sanguo',
    title: '三国 · 东汉末年',
    subtitle: '十二幕 · 从涿郡桑树到白帝托孤 · 另一个游戏',
    keywords: '三国 东汉末年 刘备 关羽 张飞 诸葛亮 十二幕 长篇 历史'
  }
]

const TOTAL_SHORT_ENDINGS = instancesData.instances.reduce(
  (sum, item) => sum + (Array.isArray(item.endings) ? item.endings.length : 0),
  0
)

let instance = null
let state = null
let scene = null
let result = null
let ending = null
let endingWasNew = false
let mode = 'hub'
let simulating = false
let simTimer = null
let activeCategory = 'all'
let searchQuery = ''
let activeSheet = null
let sheetKeyHandler = null
let hubSearchOpen = false

function clearSheetKey() {
  if (sheetKeyHandler) {
    document.removeEventListener('keydown', sheetKeyHandler)
    sheetKeyHandler = null
  }
}

function hasDangerStat(stats) {
  if (!stats) return false
  return (stats.regret ?? 0) >= 55 || (stats.health ?? 100) <= 40
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function top() {
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function metaOf(id) {
  return INSTANCE_META[id] ?? { cat: 'youth', themes: ['self'] }
}

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}')
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
    const clean = {}
    for (const [id, list] of Object.entries(raw)) {
      if (Array.isArray(list)) {
        const unique = [...new Set(list.filter((x) => typeof x === 'string' && x.length > 0))]
        if (unique.length > 0) clean[id] = unique
      }
    }
    return clean
  } catch {
    return {}
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
  } catch { /* ignore */ }
}

function recordEnding(instanceId, endingId) {
  if (!instanceId || !endingId) return false
  const progress = loadProgress()
  const existing = new Set(progress[instanceId] ?? [])
  const isNew = !existing.has(endingId)
  existing.add(endingId)
  progress[instanceId] = [...existing]
  saveProgress(progress)
  return isNew
}

function loadLifeSeenCount() {
  try {
    const raw = JSON.parse(localStorage.getItem(LIFE_SEEN_KEY) ?? '[]')
    if (!Array.isArray(raw)) return 0
    return new Set(raw.filter((id) => typeof id === 'string')).size
  } catch {
    return 0
  }
}

function loadSanguoSeenCount() {
  try {
    const raw = JSON.parse(localStorage.getItem(SANGUO_SEEN_KEY) ?? '[]')
    if (!Array.isArray(raw)) return 0
    return new Set(raw.filter((id) => typeof id === 'string' && id.length > 0)).size
  } catch {
    return 0
  }
}

function progressSummary(progress) {
  let unlockedEndings = 0
  let clearedInstances = 0
  for (const item of instancesData.instances) {
    const validIds = new Set((item.endings ?? []).map((e) => e.id))
    const seen = (progress[item.id] ?? []).filter((id) => validIds.has(id))
    if (seen.length > 0) clearedInstances += 1
    unlockedEndings += seen.length
  }
  return {
    unlockedEndings,
    totalEndings: TOTAL_SHORT_ENDINGS,
    clearedInstances,
    totalInstances: instancesData.instances.length
  }
}

function statsBar(stats) {
  return `
    <div class="card-stats life" aria-label="当前数值">
      ${STATS.map(([key, label]) => {
        const value = stats[key] ?? 0
        const danger = (key === 'regret' && value >= 55) || (key === 'health' && value <= 40)
        return `<span class="stat ${danger ? 'danger' : ''}">
          <span class="stat-top"><b>${label}</b><i>${value}</i></span>
          <span class="stat-bar"><span style="width:${value}%"></span></span>
        </span>`
      }).join('')}
    </div>`
}

function shell(inner, extra = '') {
  return `
    <main class="table">
      <section class="card ${extra}">${inner}</section>
    </main>`
}

function topbar(actLabel, stats = null) {
  const danger = hasDangerStat(stats)
  return `
    <div class="card-topbar">
      <div class="topbar-left">
        <button class="top-back" data-hub aria-label="返回副本库" title="副本库">‹</button>
        <p class="act">${actLabel}</p>
      </div>
      <div class="topbar-tools">
        ${simulating ? '<button class="top-pill active-tool" data-simulate>停模拟</button>' : ''}
        <button class="top-pill ${danger ? 'has-warn' : ''}" data-sheet="status" aria-expanded="${activeSheet === 'status' ? 'true' : 'false'}">状态</button>
        <button class="top-pill top-more" data-sheet="menu" aria-label="更多操作" aria-expanded="${activeSheet === 'menu' ? 'true' : 'false'}">⋯</button>
      </div>
    </div>`
}

function renderSheet(stats, sceneTitle = '', optionsHtml = '', optionCount = 0) {
  if (!activeSheet) return ''
  if (activeSheet === 'choices' && optionCount > 0) {
    return `
      <div class="card-sheet choice-drawer" role="dialog" aria-modal="true" aria-label="选择列表">
        <div class="sheet-head">
          <p class="sheet-title">${esc(sceneTitle)} · ${optionCount} 选 1</p>
          <button class="sheet-close" data-close-sheet>收起</button>
        </div>
        <div class="choice-drawer-grid ${optionCount <= 4 ? 'single-col' : ''}">${optionsHtml}</div>
      </div>`
  }
  if (activeSheet === 'status' && stats) {
    return `
      <div class="card-sheet status-sheet" role="dialog" aria-modal="true" aria-label="当前状态">
        <div class="sheet-head">
          <p class="sheet-title">${esc(instance?.title ?? '副本')} · 状态</p>
          <button class="sheet-close" data-close-sheet>返回</button>
        </div>
        <div class="sheet-body">
          ${statsBar(stats)}
          ${instance?.premise ? `<p class="instance-premise">${esc(instance.premise)}</p>` : ''}
        </div>
      </div>`
  }
  if (activeSheet === 'menu') {
    return `
      <div class="card-sheet menu-sheet" role="dialog" aria-modal="true" aria-label="卡片菜单">
        <div class="sheet-head">
          <p class="sheet-title">功能菜单</p>
          <button class="sheet-close" data-close-sheet>返回</button>
        </div>
        <div class="sheet-body menu-list">
          ${mode === 'play' ? `<button class="menu-btn ${simulating ? 'active-tool' : ''}" data-simulate>${simulating ? '停止自动模拟' : '开启自动模拟'}</button>` : ''}
          <button class="menu-btn" data-life>进入长篇《如果》</button>
          <button class="menu-btn" data-hub>返回副本库</button>
          <button class="menu-btn danger-btn" data-restart>重开当前副本</button>
        </div>
      </div>`
  }
  return ''
}

function matchesSearch(haystack, query) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const tokens = q.split(/\s+/).filter(Boolean)
  const text = haystack.toLowerCase()
  return tokens.every((token) => text.includes(token))
}

function renderHubListMarkup(progress) {
  const q = searchQuery.trim()
  const lifeSeen = loadLifeSeenCount()
  const lifeTotal = Array.isArray(lifeData.endings) ? lifeData.endings.length : 70
  const sanguoSeen = loadSanguoSeenCount()
  const blocks = []

  if (activeCategory === 'all' || activeCategory === 'feature') {
    for (const feat of FEATURE_ITEMS) {
      const hay = `${feat.title} ${feat.subtitle} ${feat.keywords}`
      if (!matchesSearch(hay, q)) continue
      const badge = feat.id === '__life__'
        ? (lifeSeen > 0
            ? `<em class="item-badge done">已解锁 ${lifeSeen}/${lifeTotal}</em>`
            : `<em class="item-badge">长篇</em>`)
        : (sanguoSeen > 0
            ? `<em class="item-badge done">已解锁 ${sanguoSeen}/8</em>`
            : `<em class="item-badge">十二幕</em>`)
      const doneCls = (feat.id === '__life__' && lifeSeen > 0) || (feat.id === '__sanguo__' && sanguoSeen > 0)
        ? ' completed'
        : ''
      blocks.push(`
        <button class="instance-item feature${doneCls}" ${feat.attr}>
          <div class="item-head">
            <b>${esc(feat.title)}</b>
            ${badge}
          </div>
          <small>${esc(feat.subtitle)}</small>
          <span aria-hidden="true">›</span>
        </button>`)
    }
  }

  if (activeCategory !== 'feature') {
    for (const item of instancesData.instances) {
      const meta = metaOf(item.id)
      if (activeCategory !== 'all' && meta.cat !== activeCategory) continue
      const tags = item.start?.tags ?? {}
      const catName = CATEGORY_LABEL[meta.cat] ?? ''
      const hay = `${item.title} ${item.subtitle} ${item.premise ?? ''} ${tags.city ?? ''} ${tags.job ?? ''} ${catName}`
      if (!matchesSearch(hay, q)) continue

      const total = item.endings?.length ?? 0
      const validIds = new Set((item.endings ?? []).map((e) => e.id))
      const unlocked = (progress[item.id] ?? []).filter((id) => validIds.has(id)).length
      const done = unlocked > 0
      const perfect = total > 0 && unlocked >= total
      const badge = perfect
        ? `<em class="item-badge perfect">✓ 全收集</em>`
        : done
          ? `<em class="item-badge done">✓ ${unlocked}/${total}</em>`
          : `<em class="item-badge subtle">${esc(catName)}</em>`

      blocks.push(`
        <button class="instance-item${done ? ' completed' : ''}${perfect ? ' perfect' : ''}" data-instance="${esc(item.id)}">
          <div class="item-head">
            <b>${esc(item.title)}</b>
            ${badge}
          </div>
          <small>${esc(item.subtitle)}</small>
          <span aria-hidden="true">›</span>
        </button>`)
    }
  }

  if (blocks.length === 0) {
    return `
      <div class="hub-empty">
        <p>没有找到匹配的副本</p>
        <button class="hub-reset" data-reset-filter>查看全部 ${instancesData.instances.length + 2} 个副本</button>
      </div>`
  }

  return blocks.join('')
}

function updateHubList() {
  const listEl = app.querySelector('[data-hub-list]')
  if (!listEl) return
  const progress = loadProgress()
  listEl.innerHTML = renderHubListMarkup(progress)
  const clearBtn = app.querySelector('[data-clear-search]')
  if (clearBtn) clearBtn.hidden = searchQuery.trim().length === 0
  app.querySelectorAll('[data-cat]').forEach((btn) => {
    const active = btn.dataset.cat === activeCategory
    btn.classList.toggle('active', active)
    btn.setAttribute('aria-pressed', active ? 'true' : 'false')
  })
}

function renderHub() {
  clearSim()
  simulating = false
  activeSheet = null
  clearSheetKey()
  mode = 'hub'
  const progress = loadProgress()
  const summary = progressSummary(progress)
  const pct = summary.totalEndings > 0
    ? Math.min(100, Math.round((summary.unlockedEndings / summary.totalEndings) * 100))
    : 0
  const showSearch = hubSearchOpen || searchQuery.trim().length > 0

  app.innerHTML = `
    <main class="table">
      <section class="card back hub-card">
        <div class="hub-inner">
          <div class="hub-header">
            <div class="hub-header-row">
              <div class="hub-brand">
                <h1 class="back-title">人生之书</h1>
                <span class="hub-progress-inline" aria-label="短副本收集进度"><b>${summary.unlockedEndings}</b>/${summary.totalEndings}</span>
              </div>
              <div class="hub-head-actions">
                <button class="hub-icon-btn ${showSearch ? 'active' : ''}" data-toggle-search aria-label="搜索副本" aria-expanded="${showSearch ? 'true' : 'false'}">搜</button>
                <button class="hub-sim" data-simulate-random title="随机选一段人生自动推演">随机</button>
              </div>
            </div>
            <div class="hub-progress-bar"><span style="width:${pct}%"></span></div>
          </div>
          <div class="hub-controls">
            ${showSearch ? `
            <div class="hub-search-row">
              <div class="hub-search-wrap">
                <input
                  type="search"
                  class="hub-search"
                  data-hub-search
                  placeholder="搜标题、职业、城市或关键词…"
                  value="${esc(searchQuery)}"
                  aria-label="搜索副本"
                  autocomplete="off"
                >
                <button class="hub-search-clear" data-clear-search aria-label="清空搜索" ${searchQuery.trim() ? '' : 'hidden'}>×</button>
              </div>
            </div>` : ''}
            <div class="hub-tabs" role="tablist" aria-label="副本分类">
              ${CATEGORIES.map((cat) => `
                <button
                  class="hub-tab${activeCategory === cat.id ? ' active' : ''}"
                  data-cat="${esc(cat.id)}"
                  aria-pressed="${activeCategory === cat.id ? 'true' : 'false'}"
                >${esc(cat.label)}</button>`).join('')}
            </div>
          </div>
          <div class="hub-list" data-hub-list>
            ${renderHubListMarkup(progress)}
          </div>
        </div>
      </section>
    </main>`
  bind()
}

function startInstance(id, sim = false) {
  const found = instancesData.instances.find((item) => item.id === id)
  if (!found) return
  clearSim()
  simulating = sim
  instance = found
  state = createSave(`instance-${id}-${Date.now().toString(36)}`)
  state.stats = { ...instance.start.stats }
  state.year = instance.start.year
  state.age = instance.start.age
  state.tags = { ...instance.start.tags }
  state.premise = ''
  scene = sceneOf(state, instance)
  result = null
  ending = null
  endingWasNew = false
  mode = 'play'
  top()
  render()
}

function renderScene() {
  if (!scene || scene.finished) { finish(); return }
  mode = 'play'
  const openOptions = scene.options.filter((option) => !option.locked)
  const useDrawer = openOptions.length > 2
  if (!useDrawer && activeSheet === 'choices') activeSheet = null
  const options = openOptions.map((option) => `
    <button class="choice" data-choice="${esc(option.id)}">
      <span class="choice-text"><span class="choice-label">${esc(option.label)}</span><span class="choice-tags"><span class="desire">${esc(option.desireLabel)}</span></span></span>
      <span class="arrow" aria-hidden="true">›</span>
    </button>`).join('')

  const actionsHtml = useDrawer
    ? `<div class="card-actions"><button class="primary drawer-trigger" data-open-drawer aria-expanded="${activeSheet === 'choices' ? 'true' : 'false'}">做出选择（${openOptions.length}）</button></div>`
    : `<div class="card-actions">${options}</div>`

  app.innerHTML = shell(`
    <div class="card-grid">
      ${topbar(`第${scene.chapter + 1}/${scene.total}页`, scene.stats)}
      <header class="card-head">
        <h1>${esc(scene.title)}</h1>
        <div class="card-meta"><span>${scene.year}年</span><span>${scene.age}岁</span><span>${esc(state.tags.city)}</span></div>
      </header>
      <div class="card-story">
        ${scene.chapter === 0 ? `<p class="instance-premise">${esc(instance.premise)}</p>` : ''}
        <p class="narration">${esc(scene.narration)}</p>
      </div>
      ${actionsHtml}
    </div>
    ${renderSheet(scene.stats, scene.title, options, openOptions.length)}`)
  bind()
}

function renderResult() {
  mode = 'play'
  if (activeSheet === 'choices') activeSheet = null
  if (!result) return renderScene()
  const option = result.option
  app.innerHTML = shell(`
    <div class="card-grid">
      ${topbar(`第${result.chapter + 1}/${instance.chapters.length}页 · 结算`, state.stats)}
      <header class="card-head">
        <h1>${esc(option.label)}</h1>
        <div class="card-meta">
          <span>欲望：${esc(option.desireLabel)}</span>
          ${result.mult > 1 ? `<span class="compound">复利 ×${result.mult.toFixed(2)}</span>` : ''}
        </div>
      </header>
      <div class="card-story">
        <p class="narration">${esc(option.note)}</p>
        <div class="deltas">${Object.entries(result.effects ?? {}).filter(([, value]) => value !== 0).map(([key, value]) => {
          const label = STATS.find(([id]) => id === key)?.[1] ?? key
          return `<span class="delta ${value > 0 ? 'up' : 'down'}">${label} ${value > 0 ? '+' : ''}${value}</span>`
        }).join('')}</div>
      </div>
      <div class="card-actions"><button class="primary" data-continue>继续</button></div>
    </div>
    ${renderSheet(state.stats)}`, 'result-card')
  bind()
}

function stableHash(str) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h
}

function nextCopies() {
  const list = instancesData.instances
  const progress = loadProgress()
  if (!instance) {
    return list.slice(0, 2).map((item) => ({ item, tag: '推荐' }))
  }

  const currentMeta = metaOf(instance.id)
  const currentThemes = new Set(currentMeta.themes)
  const currentCity = instance.start?.tags?.city ?? ''

  const scored = list
    .filter((item) => item.id !== instance.id)
    .map((item) => {
      const meta = metaOf(item.id)
      const seenCount = (progress[item.id] ?? []).length
      const totalEndings = item.endings?.length ?? 0
      const unplayed = seenCount === 0
      const unfinished = seenCount < totalEndings
      const sameCat = meta.cat === currentMeta.cat
      let sharedThemes = 0
      for (const t of meta.themes) {
        if (currentThemes.has(t)) sharedThemes += 1
      }
      const sameCity = Boolean(currentCity && item.start?.tags?.city === currentCity)

      let score = 0
      if (unplayed) score += 60
      else if (unfinished) score += 16
      if (sameCat) score += 28
      score += sharedThemes * 18
      if (sameCity) score += 6

      const tie = (stableHash(`${instance.id}:${item.id}`) % 997) / 1000
      return { item, meta, unplayed, sameCat, sharedThemes, score: score + tie }
    })
    .sort((a, b) => b.score - a.score)

  const picks = []
  if (scored.length > 0) picks.push(scored[0])
  if (scored.length > 1) {
    const first = scored[0]
    const varied = scored.slice(1).find(
      (cand) => cand.unplayed === first.unplayed && (cand.sharedThemes > 0 || cand.sameCat) && cand.meta.themes[0] !== first.meta.themes[0]
    )
    picks.push(varied ?? scored[1])
  }

  return picks.map((entry) => {
    let tag = '换个视角'
    if (entry.unplayed && (entry.sameCat || entry.sharedThemes > 0)) tag = '未玩 · 同频'
    else if (entry.sameCat || entry.sharedThemes > 0) tag = '同题材'
    else if (entry.unplayed) tag = '未玩过'
    return { item: entry.item, tag }
  })
}

function renderEnding() {
  mode = 'ending'
  simulating = false
  if (activeSheet === 'choices') activeSheet = null
  clearSim()
  if (!ending) return
  const progress = loadProgress()
  const totalEndings = instance.endings?.length ?? 0
  const validIds = new Set((instance.endings ?? []).map((e) => e.id))
  const seenCount = (progress[instance.id] ?? []).filter((id) => validIds.has(id)).length
  const recommendations = nextCopies()

  app.innerHTML = shell(`
    <div class="card-grid">
      ${topbar(`结局 · ${esc(instance.title)}`, state.stats)}
      <header class="card-head">
        <h1>${esc(ending.title)}</h1>
        <div class="card-meta">
          <span>${esc(ending.subtitle)}</span>
          <span class="${endingWasNew ? 'ending-new' : ''}">${endingWasNew ? '新解锁 · ' : ''}${seenCount}/${totalEndings}</span>
        </div>
      </header>
      <div class="card-story">
        <p class="narration ending-text">${esc(ending.text)}</p>
        <p class="ending-comment">${esc(ending.comment)}</p>
        <div class="ending-copies">
          <p class="copy-title">下一段人生 · 关联推荐</p>
          <div class="copy-buttons">
            ${recommendations.map(({ item, tag }) => `
              <button class="copy-chip" data-instance="${esc(item.id)}">
                <span class="copy-chip-main"><b>${esc(item.title)}</b><span>${esc(item.subtitle)}</span></span>
                <em class="copy-chip-tag">${esc(tag)}</em>
              </button>`).join('')}
          </div>
        </div>
      </div>
      <div class="card-actions ending-actions">
        <button class="primary" data-hub>再走一个副本</button>
        <button class="secondary" data-restart>重开</button>
      </div>
    </div>
    ${renderSheet(state.stats)}`, 'ending-card')
  bind()
}

function utility(state) {
  const s = state.stats
  return s.money + s.health + s.love + s.freedom + s.parents - s.regret * 0.8
}

function rollout(state) {
  let s = state
  for (let i = 0; i < 6 && s.finished !== true; i += 1) {
    const scene = sceneOf(s, instance)
    if (scene.finished) break
    let best = null
    for (const option of scene.options) {
      if (option.locked) continue
      const next = choose(s, instance, option.id).state
      const value = utility(next)
      if (best === null || value > best.value) best = { id: option.id, value }
    }
    if (best === null) break
    s = choose(s, instance, best.id).state
  }
  return utility(s)
}

function bestChoice() {
  const scene = sceneOf(state, instance)
  if (scene.finished) return null
  let best = null
  for (const option of scene.options) {
    if (option.locked) continue
    const next = choose(state, instance, option.id).state
    const value = rollout(next)
    if (best === null || value > best.value) best = { id: option.id, value }
  }
  return best === null ? null : best.id
}

function clearSim() {
  if (simTimer !== null) { clearTimeout(simTimer); simTimer = null }
}

function stopSim(resume = true) {
  simulating = false
  clearSim()
  if (resume && mode !== 'hub') render()
}

function scheduleSim() {
  clearSim()
  if (!simulating || mode !== 'play') return
  simTimer = setTimeout(() => {
    simTimer = null
    if (!simulating) return
    if (result) { result = null; render(); return }
    if (!scene || scene.finished) { simulating = false; render(); return }
    const id = bestChoice()
    if (id) chooseOption(id)
  }, 900)
}

function chooseOption(id) {
  if (!scene || scene.finished) return
  const out = choose(state, instance, id)
  state = out.state
  result = {
    option: out.option,
    effects: out.effects,
    mult: out.mult,
    chapter: scene.chapter
  }
  scene = out.next
  top()
  render()
}

function finish() {
  if (ending) return
  if (!scene || !scene.finished) return
  ending = scene.ending
  if (instance && ending?.id) {
    endingWasNew = recordEnding(instance.id, ending.id)
  }
}

function restart() {
  if (instance) startInstance(instance.id, simulating)
}

function render() {
  if (mode === 'hub') { renderHub(); return }
  if (result) renderResult()
  else {
    if (!ending && scene && scene.finished) finish()
    if (ending) renderEnding()
    else if (scene) renderScene()
    else renderHub()
  }
  if (simulating && mode === 'play' && !ending) scheduleSim()
}

function bind() {
  const hubList = app.querySelector('[data-hub-list]')
  if (hubList) {
    hubList.addEventListener('click', (event) => {
      const target = event.target.closest('button')
      if (!target || !hubList.contains(target)) return
      if (target.hasAttribute('data-instance')) {
        startInstance(target.dataset.instance)
      } else if (target.hasAttribute('data-life')) {
        window.__openLife?.()
      } else if (target.hasAttribute('data-sanguo')) {
        window.__openSanguo?.()
      } else if (target.hasAttribute('data-reset-filter')) {
        searchQuery = ''
        activeCategory = 'all'
        const input = app.querySelector('[data-hub-search]')
        if (input) input.value = ''
        updateHubList()
      }
    })
  } else {
    app.querySelectorAll('[data-instance]').forEach((node) => {
      node.addEventListener('click', () => startInstance(node.dataset.instance))
    })
    app.querySelectorAll('[data-life]').forEach((node) => node.addEventListener('click', () => window.__openLife?.()))
    app.querySelectorAll('[data-sanguo]').forEach((node) => node.addEventListener('click', () => window.__openSanguo?.()))
  }

  const searchInput = app.querySelector('[data-hub-search]')
  if (searchInput) {
    let composing = false
    searchInput.addEventListener('compositionstart', () => { composing = true })
    searchInput.addEventListener('compositionend', () => {
      composing = false
      searchQuery = searchInput.value
      updateHubList()
    })
    searchInput.addEventListener('input', () => {
      if (composing) return
      searchQuery = searchInput.value
      updateHubList()
    })
    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && searchInput.value) {
        searchInput.value = ''
        searchQuery = ''
        updateHubList()
      }
    })
  }

  const clearBtn = app.querySelector('[data-clear-search]')
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchQuery = ''
      const input = app.querySelector('[data-hub-search]')
      if (input) {
        input.value = ''
        input.focus()
      }
      updateHubList()
    })
  }

  app.querySelectorAll('[data-cat]').forEach((node) => {
    node.addEventListener('click', () => {
      activeCategory = node.dataset.cat || 'all'
      updateHubList()
      const listEl = app.querySelector('[data-hub-list]')
      if (listEl) listEl.scrollTop = 0
    })
  })
  app.querySelectorAll('[data-toggle-search]').forEach((node) => {
    node.addEventListener('click', () => {
      hubSearchOpen = !hubSearchOpen
      if (!hubSearchOpen) searchQuery = ''
      renderHub()
      if (hubSearchOpen) {
        const input = app.querySelector('[data-hub-search]')
        if (input) input.focus()
      }
    })
  })

  clearSheetKey()
  if (activeSheet && app.querySelector('.card-sheet')) {
    sheetKeyHandler = (event) => {
      if (event.key === 'Escape') {
        activeSheet = null
        clearSheetKey()
        render()
      }
    }
    document.addEventListener('keydown', sheetKeyHandler)
  }
  app.querySelectorAll('[data-sheet]').forEach((node) => {
    node.addEventListener('click', () => {
      const target = node.dataset.sheet
      activeSheet = activeSheet === target ? null : target
      render()
      const closeBtn = app.querySelector('[data-close-sheet]')
      if (closeBtn) closeBtn.focus()
    })
  })
  app.querySelectorAll('[data-open-drawer]').forEach((node) => {
    node.addEventListener('click', () => {
      activeSheet = 'choices'
      renderScene()
      const closeBtn = app.querySelector('[data-close-sheet]')
      if (closeBtn) closeBtn.focus()
    })
  })
  app.querySelectorAll('[data-close-sheet]').forEach((node) => {
    node.addEventListener('click', () => {
      activeSheet = null
      clearSheetKey()
      render()
    })
  })

  app.querySelectorAll('[data-choice]').forEach((node) => {
    node.addEventListener('click', () => {
      activeSheet = null
      chooseOption(node.dataset.choice)
    })
  })
  app.querySelectorAll('[data-continue]').forEach((node) => {
    node.addEventListener('click', () => {
      result = null
      render()
    })
  })
  app.querySelectorAll('[data-hub]').forEach((node) => node.addEventListener('click', renderHub))
  app.querySelectorAll('[data-restart]').forEach((node) => node.addEventListener('click', () => {
    activeSheet = null
    restart()
  }))
  app.querySelectorAll('[data-simulate]').forEach((node) => node.addEventListener('click', () => {
    activeSheet = null
    if (simulating) return stopSim(true)
    simulating = true
    if (result) result = null
    render()
  }))
  app.querySelectorAll('[data-simulate-random]').forEach((node) => {
    node.addEventListener('click', () => simulateRandom())
  })
}

function openInstance(id) {
  startInstance(id, false)
}

function simulateRandom() {
  const progress = loadProgress()
  const unplayed = instancesData.instances.filter((item) => !(progress[item.id]?.length > 0))
  const pool = unplayed.length > 0 ? unplayed : instancesData.instances
  const pick = pool[Math.floor(Math.random() * pool.length)]
  startInstance(pick.id, true)
}

function cleanupInstance() {
  simulating = false
  clearSim()
  activeSheet = null
  clearSheetKey()
}

export { renderHub, render, openInstance, simulateRandom, cleanupInstance }
