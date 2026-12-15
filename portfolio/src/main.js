/* v30 / main.js — case studies, interactive demos, section progress. */

import { inject } from '@vercel/analytics'
import { createBlockScene } from './blockscene.js'
import { initIndex, initBoot } from './polish.js'
import { initCaseStudies } from './cases.js'
import { initSphere } from './sphere.js'

// Initialize Vercel Web Analytics
inject()

initIndex()
initBoot()
initCaseStudies()
initSphere()

/* ---- section progress rail ------------------------------------------------- */
const spFill = document.getElementById('sp-fill')
const spName = document.getElementById('sp-name')
const spSections = ['about', 'beliefs', 'work', 'process', 'pune', 'experience', 'skills', 'now', 'activity', 'contact']
  .map((id) => document.getElementById(id)).filter(Boolean)
function sectionProgress() {
  const y = window.scrollY + window.innerHeight * 0.4
  let current = spSections[0]
  spSections.forEach((s) => { if (s.offsetTop <= y) current = s })
  if (!current) return
  const top = current.offsetTop
  const h = current.offsetHeight || 1
  const p = Math.min(1, Math.max(0, (y - top) / h))
  if (spFill) spFill.style.height = `${(p * 100).toFixed(1)}%`
  if (spName) spName.textContent = current.id.toUpperCase()
}
window.addEventListener('scroll', sectionProgress, { passive: true })
sectionProgress()

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const root = document.documentElement
const blocks = createBlockScene(document.getElementById('block-stage'))
/* ---- telemetry edge ------------------------------------------------------- */
const telemetry = document.getElementById('telemetry')
if (telemetry) {
  const feed = '0123456789ABCDEF▓▒░#*+=~'
  let lastTick = 0
  let lastY = window.scrollY
  let dir = 0
  function telemetryLoop(now) {
    if (now - lastTick > 70) {
      lastTick = now
      const y = window.scrollY
      dir = y > lastY ? 1 : y < lastY ? -1 : 0
      lastY = y
      telemetry.textContent = Array.from({ length: 18 }, () =>
        feed[Math.floor(Math.random() * feed.length)]
      ).join('') + (dir ? (dir > 0 ? '↓' : '↑') : '·')
    }
    requestAnimationFrame(telemetryLoop)
  }
  if (!reduced) telemetryLoop(0)
  else telemetry.textContent = 'STATIC · SIGNAL HELD'
}

/* ---- film development ----------------------------------------------------- */
const stage = document.getElementById('block-stage')
function filmDev() {
  if (!stage) return
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const p = window.scrollY / max
  stage.style.filter = `contrast(${(0.72 + p * 0.38).toFixed(2)}) brightness(${(0.82 + p * 0.18).toFixed(2)})`
}
window.addEventListener('scroll', filmDev, { passive: true })
filmDev()

// input-driven print effects, throttled to one redraw per frame
let printDirty = true
let pointerX = 0
let pointerY = 0
function paintPrint() {
  if (!printDirty) return
  printDirty = false
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const progress = Math.min(1, Math.max(0, window.scrollY / max))
  blocks.update(progress, pointerX, pointerY)
}
function requestPrint() {
  printDirty = true
  requestAnimationFrame(paintPrint)
}
window.addEventListener('pointermove', (e) => {
  pointerX = (e.clientX / window.innerWidth) * 2 - 1
  pointerY = -(e.clientY / window.innerHeight) * 2 + 1
  requestPrint()
}, { passive: true })

/* ---- theme ---------------------------------------------------------------- */
const themeBtn = document.getElementById('theme-toggle')
function theme(t) {
  root.dataset.theme = t
  if (themeBtn) {
    themeBtn.textContent = t === 'light' ? 'DARK ◐' : 'LIGHT ◐'
    themeBtn.setAttribute('aria-pressed', String(t === 'dark'))
  }
  try { localStorage.setItem('v30-theme', t) } catch (e) { /* non-fatal */ }
}
let saved = 'light'
try { saved = localStorage.getItem('v30-theme') || 'light' } catch (e) { /* default */ }
theme(saved)
if (themeBtn) themeBtn.addEventListener('click', () => theme(root.dataset.theme === 'light' ? 'dark' : 'light'))

/* ---- nav + progress ------------------------------------------------------ */
const navLinks = document.querySelectorAll('.nav a')
const sections = ['top', 'beliefs', 'work', 'process', 'pune', 'experience', 'skills', 'now', 'activity', 'contact']
  .map((id) => document.getElementById(id)).filter(Boolean)
const progress = document.getElementById('progress')

const scrim = document.getElementById('page-scrim')
const heroEl = document.getElementById('top')

function onScroll() {
  const y = window.scrollY
  let active = sections[0] && sections[0].id
  sections.forEach((s) => { if (s.offsetTop <= y + 140) active = s.id })
  navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${active}`))

  // film is fully visible in the hero, then the paper comes in as you scroll
  const heroH = heroEl ? heroEl.offsetHeight : window.innerHeight
  const fade = Math.min(1, Math.max(0, (y - heroH * 0.15) / (heroH * 0.75)))
  if (scrim) scrim.style.opacity = fade.toFixed(3)
  document.body.classList.toggle('past-hero', y > heroH * 0.5)
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight
    progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`
  }
  requestPrint()
}
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

/* ---- reveals -------------------------------------------------------------- */
const reveals = document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up')
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }), { rootMargin: '0px 0px -5% 0px', threshold: 0.06 })
  reveals.forEach((el) => io.observe(el))
} else reveals.forEach((el) => el.classList.add('in'))

/* ---- plate rail ----------------------------------------------------------- */
const railLinks = document.querySelectorAll('.plate-rail a')
const railTargets = [...railLinks].map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean)
function updateRail() {
  const y = window.scrollY + Math.min(200, window.innerHeight * 0.35)
  let active = null
  railTargets.forEach((sec) => { if (sec.offsetTop <= y) active = sec.id })
  railLinks.forEach((a) => a.classList.toggle('active', a.dataset.section === active))
}
window.addEventListener('scroll', updateRail, { passive: true })
updateRail()

/* ---- ML figures ----------------------------------------------------------- */
const areaInput = document.getElementById('area')
const areaOut = document.getElementById('area-out')
const chartMarker = document.getElementById('chart-marker')
const chartDot = document.getElementById('chart-dot')

function curveY(targetX) {
  const points = targetX <= 300
    ? [[45, 158], [150, 158], [165, 55], [300, 48]]
    : [[300, 48], [435, 55], [450, 158], [555, 158]]
  const bezier = (axis, t) => {
    const u = 1 - t
    return u ** 3 * points[0][axis] + 3 * u ** 2 * t * points[1][axis]
      + 3 * u * t ** 2 * points[2][axis] + t ** 3 * points[3][axis]
  }
  let low = 0
  let high = 1
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2
    if (bezier(0, middle) < targetX) low = middle
    else high = middle
  }
  return bezier(1, (low + high) / 2)
}

const particles = document.getElementById('chart-particles')
const chart = document.querySelector('.detect-chart')
if (particles) {
  const thresholds = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ]
  const namespace = 'http://www.w3.org/2000/svg'
  const fragment = document.createDocumentFragment()
  for (let column = 0; column <= 102; column++) {
    const x = 45 + column * 5
    const top = curveY(x)
    for (let row = 0; row < 26; row++) {
      const y = 45 + row * 5
      if (y < top || y > 175) continue
      const intensity = Math.max(0, 1 - (y - top) / Math.max(1, 175 - top))
      if (intensity * 16 <= thresholds[row % 4][column % 4]) continue
      const pixel = document.createElementNS(namespace, 'rect')
      pixel.setAttribute('x', x)
      pixel.setAttribute('y', y)
      pixel.setAttribute('width', '3')
      pixel.setAttribute('height', '3')
      pixel.style.setProperty('--particle-delay', `${-((column * 17 + row * 23) % 100) / 20}s`)
      fragment.appendChild(pixel)
    }
  }
  particles.appendChild(fragment)
}

function updateArea() {
  if (!areaInput || !chartMarker || !chartDot) return
  const v = Number(areaInput.value) / 100
  const x = 45 + v * 510
  const y = curveY(x)
  chartMarker.setAttribute('x1', x)
  chartMarker.setAttribute('x2', x)
  chartMarker.setAttribute('y1', y)
  chartDot.setAttribute('cx', x)
  chartDot.setAttribute('cy', y)
  if (areaOut) areaOut.textContent = v < 0.25 ? 'Small spill · may be missed' : v > 0.75 ? 'Large spill · may fragment' : 'Mid-sized spill'
}
if (areaInput) {
  areaInput.addEventListener('input', updateArea)
  updateArea()
}

/* ---- BatchMargin figure ---------------------------------------------------- */
const bmInput = document.getElementById('bm-batch')
const bmOut = document.getElementById('bm-out')
const bmCmdBatch = document.getElementById('bm-cmd-batch')
const bmAlloc = document.getElementById('bm-alloc')
const bmReserved = document.getElementById('bm-reserved')
const bmFill = document.getElementById('bm-fill')
const bmThr = document.getElementById('bm-thr')
const bmCompute = document.getElementById('bm-compute')
const bmTime = document.getElementById('bm-time')
const bmCost = document.getElementById('bm-cost')
const bmStamp = document.getElementById('bm-stamp')
const BM_BATCHES = [1, 2, 4, 8, 16, 32, 64]
const BM_BUDGET_MIB = 700

function updateBatch() {
  if (!bmInput || !bmFill) return
  const batch = BM_BATCHES[Number(bmInput.value)] ?? 16
  const alloc = Math.round(90 + batch * 20.1)
  const reserved = Math.round(alloc * 1.33)
  const pct = Math.round((reserved / BM_BUDGET_MIB) * 100)
  const thr = (batch / (batch + 6)) * 100
  const over = reserved > BM_BUDGET_MIB
  const status = over ? 'OVER CAP' : 'FITS'
  if (bmCmdBatch) bmCmdBatch.textContent = `--batch-sizes ${batch}`
  if (bmAlloc) bmAlloc.textContent = `${alloc} MiB`
  if (bmReserved) bmReserved.textContent = `${reserved} MiB`
  bmFill.style.width = `${(Math.min(pct, 150) / 150) * 100}%`
  bmFill.style.opacity = over ? '0.35' : '1'
  if (bmThr) bmThr.textContent = `×${(thr / 40).toFixed(1)}`
  if (bmCompute) bmCompute.textContent = `~${(batch * 3.2).toFixed(batch >= 10 ? 0 : 1)} GFLOP`
  const epochMin = 12.4 / (thr / 40)
  if (bmTime) bmTime.textContent = `~${epochMin.toFixed(1)} min`
  if (bmCost) bmCost.textContent = `~$${epochMin.toFixed(2)}`
  if (bmStamp) {
    bmStamp.textContent = status
    bmStamp.classList.toggle('over', over)
  }
  if (bmOut) {
    bmOut.textContent = `Batch ${batch} · ~${pct}% of budget · ${status}`
  }
}
if (bmInput) {
  bmInput.addEventListener('input', updateBatch)
  updateBatch()
}

/* ---- WellnessPlus figure --------------------------------------------------- */
const wlOut = document.getElementById('wl-out')
const wlCenterVal = document.getElementById('wl-center-val')
const wlCenterLabel = document.getElementById('wl-center-label')
const wlTabBtns = [...document.querySelectorAll('[data-wl-metric]')]
const WL_METRICS = {
  sleep: { ring: 'wl-ring-sleep', pct: 82, val: '7.4h', label: 'SLEEP', out: 'Sleep 7.4h of 9h · 82%' },
  steps: { ring: 'wl-ring-steps', pct: 64, val: '6,410', label: 'STEPS', out: 'Steps 6,410 of 10,000 · 64%' },
  active: { ring: 'wl-ring-active', pct: 84, val: '38m', label: 'ACTIVE', out: 'Active 38 of 45 min · 84%' },
}

function wlSetRing(id, pct, animate) {
  const el = document.getElementById(id)
  if (!el) return
  const c = 2 * Math.PI * Number(el.getAttribute('r'))
  el.style.strokeDasharray = c.toFixed(1)
  el.style.strokeDashoffset = animate ? c.toFixed(1) : (c * (1 - pct / 100)).toFixed(1)
  if (animate) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.strokeDashoffset = (c * (1 - pct / 100)).toFixed(1)
    }))
  }
}

function selectWellnessMetric(key) {
  const m = WL_METRICS[key] ?? WL_METRICS.sleep
  wlTabBtns.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.wlMetric === key))
  Object.entries(WL_METRICS).forEach(([name, metric]) => {
    document.getElementById(metric.ring)?.classList.toggle('dim', name !== key)
  })
  if (wlCenterVal) {
    wlCenterVal.textContent = m.val
    wlCenterVal.style.fontSize = key === 'steps' ? '20px' : '24px'
  }
  if (wlCenterLabel) wlCenterLabel.textContent = m.label
  if (wlOut) wlOut.textContent = m.out
}

if (wlTabBtns.length) {
  Object.values(WL_METRICS).forEach((m) => wlSetRing(m.ring, m.pct, true))
  wlTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectWellnessMetric(btn.dataset.wlMetric))
  })
  selectWellnessMetric('sleep')
}

/* ---- Blood Bank figure ------------------------------------------------------ */
const bbPath = document.getElementById('bb-path')
const bbUnit = document.getElementById('bb-unit')
const bbStockEl = document.getElementById('bb-stock')
const bbReqEl = document.getElementById('bb-req')
const bbOut = document.getElementById('bb-out')
const bbSendBtn = document.getElementById('bb-send')
const bbResetBtn = document.getElementById('bb-reset')
const BB_STOCK_MAX = 8
let bbStockN = BB_STOCK_MAX
let bbFulfilled = 0
let bbAnimating = false

function bbRender() {
  if (bbStockEl) bbStockEl.textContent = `${bbStockN} UNITS`
  if (bbReqEl) bbReqEl.textContent = `${bbFulfilled} FULFILLED`
  if (bbOut) {
    bbOut.textContent =
      bbFulfilled === 0 && bbStockN === BB_STOCK_MAX
        ? 'Shelf full — send a unit'
        : `${bbFulfilled} delivered · ${bbStockN} left${bbStockN === 0 ? ' — shelf empty' : ''}`
  }
}

function bbSendUnit() {
  if (bbAnimating || !bbPath || !bbUnit) return
  const len = bbPath.getTotalLength()
  const bankAt = len * 0.5
  if (bbStockN <= 0) {
    const pt = bbPath.getPointAtLength(bankAt)
    bbUnit.setAttribute('cx', pt.x)
    bbUnit.setAttribute('cy', pt.y)
    bbUnit.style.opacity = '0.35'
    if (bbOut) bbOut.textContent = 'No O+ stock — request escalated'
    window.setTimeout(() => { bbUnit.style.opacity = '0' }, 700)
    return
  }
  bbAnimating = true
  bbUnit.style.opacity = '1'
  if (bbOut) bbOut.textContent = 'Unit dispatched — bank → hospital…'
  const t0 = performance.now()
  function frame(now) {
    const t = Math.min(1, (now - t0) / 900)
    const e = 1 - Math.pow(1 - t, 3)
    const pt = bbPath.getPointAtLength(bankAt + (len - bankAt) * e)
    bbUnit.setAttribute('cx', pt.x.toFixed(1))
    bbUnit.setAttribute('cy', pt.y.toFixed(1))
    if (t < 1) {
      requestAnimationFrame(frame)
    } else {
      bbUnit.style.opacity = '0'
      bbStockN--
      bbFulfilled++
      bbAnimating = false
      bbRender()
    }
  }
  requestAnimationFrame(frame)
}

if (bbSendBtn) bbSendBtn.addEventListener('click', bbSendUnit)
if (bbResetBtn) {
  bbResetBtn.addEventListener('click', () => {
    if (bbAnimating) return
    bbStockN = BB_STOCK_MAX
    bbFulfilled = 0
    if (bbUnit) bbUnit.style.opacity = '0'
    bbRender()
  })
}
bbRender()

/* ---- Classifier figure ------------------------------------------------------ */
const clOut = document.getElementById('cl-out')
const clDocTitle = document.getElementById('cl-doc-title')
const clRows = [...document.querySelectorAll('.classifier-labels span[data-score]')]
const clLineEls = [...document.querySelectorAll('.classifier-document i')]
const clPresetBtns = [...document.querySelectorAll('[data-cl-preset]')]
const CL_PRESETS = {
  invoice: { title: 'INVOICE #1042', lines: [100, 70, 45], scores: [82, 31, 12] },
  contract: { title: 'SERVICE AGREEMENT', lines: [90, 100, 60], scores: [24, 88, 9] },
  unknown: { title: 'UNTITLED NOTE', lines: [55, 85, 40], scores: [38, 34, 29] },
}
const CL_NAMES = ['INVOICE', 'CONTRACT', 'NOTICE']

function updateClassifier(key) {
  const preset = CL_PRESETS[key] ?? CL_PRESETS.invoice
  if (clDocTitle) clDocTitle.textContent = preset.title
  clLineEls.forEach((line, i) => {
    line.style.width = `${preset.lines[i] ?? 60}%`
  })
  let top = 0
  preset.scores.forEach((score, i) => {
    if (score > preset.scores[top]) top = i
    const row = clRows[i]
    if (!row) return
    row.dataset.score = String(score)
    const b = row.querySelector('b')
    if (b) b.textContent = `${score}%`
  })
  clRows.forEach((row, i) => {
    row.classList.toggle('winner', i === top)
    row.classList.toggle('dim', i !== top)
  })
  clPresetBtns.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.clPreset === key))
  const topScore = preset.scores[top]
  if (clOut) {
    clOut.textContent = `${preset.title} · ${CL_NAMES[top]} ${topScore}% — ${topScore >= 50 ? 'classified' : 'uncertain'}`
  }
}
clPresetBtns.forEach((btn) => {
  btn.addEventListener('click', () => updateClassifier(btn.dataset.clPreset))
})
updateClassifier('invoice')
if (chart && areaInput && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  chart.addEventListener('pointermove', (event) => {
    const point = chart.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const matrix = chart.getScreenCTM()
    if (!matrix) return
    const x = point.matrixTransform(matrix.inverse()).x
    areaInput.value = Math.round(Math.max(0, Math.min(1, (x - 45) / 510)) * 100)
    updateArea()
  })
}

/* ---- clock ---------------------------------------------------------------- */
function clock() {
  const t = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  const a = document.getElementById('clock')
  const b = document.getElementById('clock-now')
  if (a) a.textContent = `${t} IST`
  if (b) b.textContent = `${t} IST`
}
clock(); setInterval(clock, 1000)

/* ---- live commit ---------------------------------------------------------- */
const USER = 'prasadanand412'
function gh(p) {
  return fetch(`https://api.github.com${p}`, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error('github'); return r.json() })
}
function ago(iso) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  if (m < 1440) return `${Math.round(m / 60)}h ago`
  if (m < 43200) return `${Math.round(m / 1440)}d ago`
  return `${Math.round(m / 43200)}mo ago`
}
function commit(iso, repo) {
  if (!iso || isNaN(new Date(iso).getTime())) return
  const text = `${ago(iso)} · ${repo}`
  const a = document.getElementById('commit')
  const b = document.getElementById('commit-now')
  if (a) a.textContent = text
  if (b) b.textContent = text
}
function loadCommit() {
  if (!window.fetch) return
  gh(`/search/commits?q=author:${USER}&sort=committer-date&order=desc&per_page=1&_=${Date.now()}`)
    .then((d) => {
      const i = d && d.items && d.items[0], c = i && i.commit
      const iso = c && ((c.committer && c.committer.date) || (c.author && c.author.date))
      if (!iso) throw new Error('none')
      const repo = i.repository && i.repository.full_name ? i.repository.full_name.split('/').pop() : 'main'
      commit(iso, repo)
    })
    .catch(() => gh(`/users/${USER}/events/public?per_page=100&_=${Date.now()}`)
      .then((es) => {
        const p = (es || []).find((e) => e.type === 'PushEvent' && e.created_at)
        if (!p) throw new Error('none')
        const repo = p.repo && p.repo.name ? p.repo.name.split('/').pop() : 'main'
        commit(p.created_at, repo)
      }))
    .catch(() => {})
}
loadCommit(); setInterval(loadCommit, 5 * 60 * 1000)


/* ---- public GitHub activity ---------------------------------------------- */
const contributionChart = document.getElementById('contribution-chart')
const contributionSummary = document.getElementById('contributions-summary')
const contributionYear = document.getElementById('contribution-year')
const contributionDetail = document.getElementById('contribution-detail')
const recentCommits = document.getElementById('recent-commits')
let contributionObserver

function renderContributions(data, period) {
  if (!Array.isArray(data.contributions) || !data.contributions.length) throw new Error('No contribution data')
  const days = data.contributions.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Number.isFinite(day.count))
  if (!days.length) throw new Error('No contribution data')
  contributionObserver?.disconnect()
  contributionChart.classList.remove('is-animating', 'awaiting-animation')
  contributionChart.replaceChildren()
  const firstDay = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement('span')
    blank.className = 'contribution-blank'
    blank.setAttribute('aria-hidden', 'true')
    contributionChart.append(blank)
  }
  days.forEach((day) => {
    const cell = document.createElement('button')
    cell.type = 'button'
    cell.tabIndex = -1
    cell.className = 'contribution-day'
    const angle = Math.random() * Math.PI * 2
    const distance = 18 + Math.random() * 30
    cell.style.setProperty('--entry-x', `${Math.cos(angle) * distance}px`)
    cell.style.setProperty('--entry-y', `${Math.sin(angle) * distance}px`)
    cell.style.setProperty('--entry-delay', `${Math.random() * 450}ms`)
    cell.dataset.level = String(Math.max(0, Math.min(4, Number(day.level) || 0)))
    const date = new Date(`${day.date}T00:00:00Z`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    const description = `${date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`
    cell.setAttribute('aria-label', description)
    cell.addEventListener('pointerenter', () => { contributionDetail.textContent = description })
    cell.addEventListener('focus', () => { contributionDetail.textContent = description })
    cell.addEventListener('pointerleave', () => {
      if (!contributionChart.contains(document.activeElement)) contributionDetail.textContent = 'Hover or focus a day for details'
    })
    cell.addEventListener('blur', (event) => {
      if (!contributionChart.contains(event.relatedTarget)) contributionDetail.textContent = 'Hover or focus a day for details'
    })
    contributionChart.append(cell)
  })
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const label = period === 'last' ? 'the last year' : period
  contributionSummary.textContent = `${total.toLocaleString()} contributions in ${label} · public profile`
  contributionChart.setAttribute('aria-label', `Contribution calendar for ${label}. Use arrow keys to move between days.`)
  contributionChart.querySelector('.contribution-day').tabIndex = 0
  if (!reduced && 'IntersectionObserver' in window) {
    contributionChart.classList.add('awaiting-animation')
    contributionObserver = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return
      contributionChart.classList.remove('awaiting-animation')
      contributionChart.classList.add('is-animating')
      contributionObserver.disconnect()
    }, { threshold: 0.1 })
    contributionObserver.observe(contributionChart)
  }
}

function renderRecentCommits(data) {
  if (!Array.isArray(data.items)) throw new Error('Invalid commit data')
  recentCommits.replaceChildren()
  const commits = data.items.filter((item) => item.commit?.message && item.html_url && item.repository?.full_name).slice(0, 5)
  if (!commits.length) {
    recentCommits.textContent = 'No public commits found.'
    return
  }
  commits.forEach((item) => {
    let url
    try { url = new URL(item.html_url) } catch { return }
    if (url.protocol !== 'https:' || url.hostname !== 'github.com') return
    const row = document.createElement('a')
    row.className = 'commit-row'
    row.href = url.href
    row.target = '_blank'
    row.rel = 'noopener'
    const message = document.createElement('strong')
    message.textContent = item.commit.message.split('\n')[0]
    const meta = document.createElement('span')
    const date = item.commit.committer?.date || item.commit.author?.date
    meta.textContent = `${item.repository.full_name}${date && !isNaN(new Date(date)) ? ' · ' + new Date(date).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}`
    const arrow = document.createElement('i')
    arrow.setAttribute('aria-hidden', 'true')
    arrow.textContent = '↗'
    row.append(message, meta, arrow)
    recentCommits.append(row)
  })
}

if (contributionChart && contributionSummary && contributionYear && contributionDetail) {
  for (let year = new Date().getFullYear(); year >= 2024; year--) {
    contributionYear.add(new Option(String(year), String(year)))
  }
  let pendingRequest
  function loadContributions() {
    pendingRequest?.abort()
    pendingRequest = new AbortController()
    const period = contributionYear.value
    contributionSummary.textContent = 'Loading contributions…'
    contributionDetail.textContent = 'Hover or focus a day for details'
    contributionChart.replaceChildren()
    fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=${encodeURIComponent(period)}`, { signal: pendingRequest.signal })
      .then((response) => { if (!response.ok) throw new Error('Contributions unavailable'); return response.json() })
      .then((data) => renderContributions(data, period))
      .catch((error) => {
        if (error.name !== 'AbortError') contributionSummary.textContent = 'Contribution calendar unavailable. Visit GitHub to see the latest activity.'
      })
  }
  contributionYear.addEventListener('change', loadContributions)
  contributionChart.addEventListener('keydown', (event) => {
    const offsets = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
    const offset = offsets[event.key]
    if (!offset) return
    const cells = [...contributionChart.querySelectorAll('.contribution-day')]
    const index = cells.indexOf(document.activeElement)
    if (index < 0) return
    event.preventDefault()
    const next = cells[Math.max(0, Math.min(cells.length - 1, index + offset))]
    cells[index].tabIndex = -1
    next.tabIndex = 0
    next.focus()
  })
  loadContributions()
}
if (recentCommits) {
  gh(`/search/commits?q=author:${USER}&sort=committer-date&order=desc&per_page=5`)
    .then(renderRecentCommits)
    .catch(() => { recentCommits.textContent = 'Recent commits are unavailable. Visit GitHub to see the latest activity.' })
}
