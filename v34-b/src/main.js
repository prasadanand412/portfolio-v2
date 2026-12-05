/* v34-b / main.js — rebuilt visual experience with a bold entry. */

import { createBlockScene } from './blockscene.js'
import { createGlyphHeadings } from './glyphhead.js'
import { initIndex, initPlotter, initBoot, initMagnetic, initClickPulse } from './polish.js'
import { initCaseStudies } from './cases.js'
import { initInteractive } from './interactive.js'
import { initEvaluation, initConstellation, initFocusMode } from './upgrades.js'
import { initLanding } from './landing.js'

initIndex()
initPlotter()
initBoot()
initMagnetic()
initClickPulse()
initCaseStudies()
initInteractive()
initEvaluation()
initConstellation()
initFocusMode()
initLanding('b')

// threshold label
const evalThr = document.getElementById('eval-threshold')
const evalThrVal = document.getElementById('eval-thr-val')
evalThr?.addEventListener('input', () => {
  if (evalThrVal) evalThrVal.textContent = (Number(evalThr.value) / 100).toFixed(2)
})

/* ---- section progress rail ------------------------------------------------- */
const spFill = document.getElementById('sp-fill')
const spName = document.getElementById('sp-name')
const spSections = ['about', 'beliefs', 'models', 'process', 'pune', 'work', 'now', 'studies', 'contact']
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
createGlyphHeadings()

let scrollSpeed = 0

/* ---- cursor ink spill ----------------------------------------------------- */
const spillLayer = document.getElementById('ink-spill')
if (spillLayer && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const inkChars = '█▓▒░'
  let lastSpawn = 0
  let px = 0, py = 0
  window.addEventListener('pointermove', (e) => {
    const now = performance.now()
    const travel = Math.hypot(e.clientX - px, e.clientY - py)
    px = e.clientX; py = e.clientY
    if (now - lastSpawn < 34 || travel < 3) return
    lastSpawn = now
    const node = document.createElement('span')
    node.className = 'ink-bit'
    node.textContent = inkChars[Math.floor(Math.random() * inkChars.length)]
    node.style.left = `${e.clientX + (Math.random() - 0.5) * 22}px`
    node.style.top = `${e.clientY + (Math.random() - 0.5) * 22}px`
    node.style.fontSize = `${12 + Math.min(12, travel * 0.35)}px`
    node.style.setProperty('--rot', `${(Math.random() - 0.5) * 120}deg`)
    node.style.setProperty('--dur', `${650 + Math.random() * 650}ms`)
    spillLayer.appendChild(node)
    setTimeout(() => node.remove(), 1400)
  }, { passive: true })
}

/* ---- telemetry edge ------------------------------------------------------- */
const telemetry = document.getElementById('telemetry')
if (telemetry) {
  const feed = '0123456789ABCDEF▓▒░#*+=~'
  let lastTick = 0
  let speedEase = 0
  function telemetryLoop(now) {
    if (now - lastTick > 60) {
      lastTick = now
      speedEase += (scrollSpeed - speedEase) * 0.25
      scrollSpeed *= 0.88
      const active = Math.max(0, Math.min(18, Math.round(Math.abs(speedEase) / 7)))
      const noise = Math.max(3, 18 - active)
      const chars = Array.from({ length: noise }, () =>
        feed[Math.floor(Math.random() * feed.length)]
      ).join('')
      const bar = '█'.repeat(active) + '·'.repeat(18 - active)
      const arrow = scrollSpeed > 1 ? '↓' : scrollSpeed < -1 ? '↑' : '·'
      telemetry.textContent = bar + chars.slice(0, Math.max(0, 18 - active)) + arrow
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
  try { localStorage.setItem('v34-b-theme', t) } catch (e) { /* non-fatal */ }
}
let saved = 'light'
try { saved = localStorage.getItem('v34-b-theme') || 'light' } catch (e) { /* default */ }
theme(saved)
if (themeBtn) themeBtn.addEventListener('click', () => theme(root.dataset.theme === 'light' ? 'dark' : 'light'))

/* ---- nav + progress ------------------------------------------------------ */
const navLinks = document.querySelectorAll('.nav a')
const sections = ['top', 'beliefs', 'process', 'pune', 'work', 'now', 'contact']
  .map((id) => document.getElementById(id)).filter(Boolean)
const progress = document.getElementById('progress')

const scrim = document.getElementById('page-scrim')
const heroEl = document.getElementById('top')

let lastScrollY = window.scrollY
function onScroll() {
  const y = window.scrollY
  const delta = y - lastScrollY
  lastScrollY = y
  scrollSpeed = scrollSpeed * 0.6 + delta * 0.4
  if (Math.abs(delta) > 12) blocks.pulse(Math.min(0.7, Math.abs(delta) / 110))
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

/* ---- expandable ML cards + camera focus ------------------------------------ */
document.querySelectorAll('.ml-card').forEach((card) => {
  const toggle = () => {
    const detail = card.querySelector('.ml-detail')
    const open = card.getAttribute('aria-expanded') === 'true'
    card.setAttribute('aria-expanded', String(!open))
    if (detail) detail.hidden = open
    const hint = card.querySelector('.ml-hint')
    if (hint) hint.textContent = open ? '+ detail' : '− less'
  }
  card.addEventListener('click', (e) => {
    if (e.target.closest('a')) return
    if (card.contains(e.target.closest('.chart-control, input'))) return
    toggle()
    document.body.classList.toggle('camera-focus', card.getAttribute('aria-expanded') === 'true')
  })
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggle()
      document.body.classList.toggle('camera-focus', card.getAttribute('aria-expanded') === 'true')
    }
  })
})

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

/* ---- engraving draw-on-scroll --------------------------------------------- */
const engraving = document.querySelector('.engraving')
if (engraving) {
  if (reduced || !('IntersectionObserver' in window)) {
    engraving.classList.add('visible')
  } else {
    const engravingIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { engraving.classList.add('visible'); engravingIO.unobserve(e.target) }
    }), { threshold: 0.25 })
    engravingIO.observe(engraving)
  }
}

/* ---- data portrait draw --------------------------------------------------- */
const portrait = document.querySelector('.data-portrait')
if (portrait) {
  if (reduced || !('IntersectionObserver' in window)) portrait.classList.add('visible')
  else {
    const pIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { portrait.classList.add('visible'); pIO.unobserve(e.target) }
    }), { threshold: 0.2 })
    pIO.observe(portrait)
  }
}

/* ---- studies video -------------------------------------------------------- */
const studyVideo = document.querySelector('.study video')
if (studyVideo && reduced) { studyVideo.removeAttribute('autoplay'); studyVideo.pause() }

/* ---- ML figures ----------------------------------------------------------- */
const areaInput = document.getElementById('area')
const areaOut = document.getElementById('area-out')
const chartMarker = document.getElementById('chart-marker')
const chartDot = document.getElementById('chart-dot')

function updateArea() {
  if (!areaInput) return
  const v = Number(areaInput.value) / 100
  const x = 40 + v * 520
  const y = 46 + Math.pow(Math.abs(v * 2 - 1), 1.8) * 108
  if (chartMarker) { chartMarker.setAttribute('x1', x); chartMarker.setAttribute('x2', x) }
  if (chartDot) { chartDot.setAttribute('cx', x); chartDot.setAttribute('cy', y) }
  let label = 'stable band'
  if (v < 0.18) label = 'missed · area too small'
  else if (v > 0.82) label = 'fragmented · area too large'
  else if (v < 0.3 || v > 0.7) label = 'borderline'
  if (areaOut) areaOut.textContent = `${Math.round(v * 500)} km² · ${label}`
}
if (areaInput) { areaInput.addEventListener('input', updateArea); updateArea() }

const matrix = document.getElementById('matrix')
if (matrix) {
  const values = [0.91, 0.02, 0.01, 0.03, 0.04, 0.84, 0.05, 0.02, 0.02, 0.06, 0.79, 0.04, 0.03, 0.02, 0.05, 0.90]
  matrix.innerHTML = values.map((v, i) => `<span class="${i % 5 === 0 ? 'hi' : ''}" title="${v.toFixed(2)}">${v.toFixed(2)}</span>`).join('')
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
    .catch(() => gh(`/users/${USER}/events/public?per_page=100&_=${Date.now()}`))
    .then((es) => {
      const p = (es || []).find((e) => e.type === 'PushEvent' && e.created_at)
      if (!p) throw new Error('none')
      const repo = p.repo && p.repo.name ? p.repo.name.split('/').pop() : 'main'
      commit(p.created_at, repo)
    })
    .catch(() => {})
}
loadCommit(); setInterval(loadCommit, 5 * 60 * 1000)

/* ---- landing choreography ------------------------------------------------- */
window.addEventListener('landing:enter', () => document.body.classList.add('brutal-enter'))
