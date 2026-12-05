/* v6 / main.js — the OilTrace simulation controls, navigation and content. */

import { createOcean } from './scene.js'

const canvas = document.getElementById('stage')
const spillLabel = document.getElementById('spill-label')
const sourceLabel = document.getElementById('source-label')
const sourceCoord = document.getElementById('source-coord')
const inspect = document.getElementById('inspect')

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const ocean = createOcean(canvas, {
  onLabels: ({ spill, source, origin }) => {
    if (spillLabel) {
      spillLabel.style.left = `${spill.x.toFixed(1)}px`
      spillLabel.style.top = `${(spill.y - 20).toFixed(1)}px`
      spillLabel.classList.toggle('show', spill.visible)
    }
    if (sourceLabel) {
      sourceLabel.style.left = `${source.x.toFixed(1)}px`
      sourceLabel.style.top = `${(source.y - 24).toFixed(1)}px`
      sourceLabel.classList.toggle('show', source.visible)
    }
    if (sourceCoord && origin) {
      sourceCoord.textContent = `${(18.51 + origin.z * 0.01).toFixed(3)}° N  ${(73.85 + origin.x * 0.01).toFixed(3)}° E`
    }
  },
  onInspect: () => {
    if (!inspect) return
    inspect.classList.add('show')
    clearTimeout(inspect._timer)
    inspect._timer = setTimeout(() => inspect.classList.remove('show'), 4200)
  },
})

// ---- simulation controls --------------------------------------------------
const fields = {
  windDir: document.getElementById('wind-dir'),
  windSpeed: document.getElementById('wind-speed'),
  currentSpeed: document.getElementById('current-speed'),
  tidePhase: document.getElementById('tide-phase'),
  sst: document.getElementById('sst'),
}
const values = {
  windDir: document.getElementById('wind-dir-val'),
  windSpeed: document.getElementById('wind-speed-val'),
  currentSpeed: document.getElementById('current-speed-val'),
  tidePhase: document.getElementById('tide-phase-val'),
  sst: document.getElementById('sst-val'),
}

function readParams() {
  return {
    windDir: Number(fields.windDir.value),
    windSpeed: Number(fields.windSpeed.value),
    currentSpeed: Number(fields.currentSpeed.value),
    tidePhase: Number(fields.tidePhase.value),
    sst: Number(fields.sst.value),
  }
}
function paintValues() {
  values.windDir.textContent = `${fields.windDir.value}°`
  values.windSpeed.textContent = `${fields.windSpeed.value} kn`
  values.currentSpeed.textContent = `${fields.currentSpeed.value} kn`
  values.tidePhase.textContent = `${fields.tidePhase.value}°`
  values.sst.textContent = `${fields.sst.value} °C`
}
Object.values(fields).forEach((el) => {
  if (!el) return
  el.addEventListener('input', () => {
    paintValues()
    ocean.setParams(readParams())
  })
})
paintValues()

const PRESETS = {
  calm: { windDir: 38, windSpeed: 5, currentSpeed: 6, tidePhase: 25, sst: 26 },
  monsoon: { windDir: 212, windSpeed: 19, currentSpeed: 13, tidePhase: 160, sst: 29 },
  tidal: { windDir: 95, windSpeed: 8, currentSpeed: 11, tidePhase: 310, sst: 24 },
}
document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = PRESETS[btn.dataset.preset]
    Object.entries(p).forEach(([k, v]) => { if (fields[k]) fields[k].value = v })
    paintValues()
    ocean.setParams(p)
    document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('active', b === btn))
  })
})

// ---- navigation -----------------------------------------------------------
const navLinks = document.querySelectorAll('.nav a')
const sections = ['work', 'about', 'skills', 'experience', 'projects', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean)

function updateNav() {
  const y = window.scrollY + Math.min(180, window.innerHeight * 0.3)
  let active = sections[0] && sections[0].id
  sections.forEach((s) => { if (s.offsetTop <= y) active = s.id })
  navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${active}`))
  document.body.classList.toggle('scrolled', window.scrollY > 30)
}
window.addEventListener('scroll', updateNav, { passive: true })
updateNav()

// ---- reveal ---------------------------------------------------------------
const reveals = document.querySelectorAll('.reveal')
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    })
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 })
  reveals.forEach((el) => io.observe(el))
} else {
  reveals.forEach((el) => el.classList.add('in'))
}

// ---- clock + live commit --------------------------------------------------
function tickClock() {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  const el = document.getElementById('v6-clock')
  if (el) el.textContent = `${time} IST`
}
tickClock()
setInterval(tickClock, 1000)

const USER = 'prasadanand412'
function gh(path) {
  return fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store',
  }).then((r) => {
    if (!r.ok) throw new Error(`github ${r.status}`)
    return r.json()
  })
}
function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`
  if (mins < 43200) return `${Math.round(mins / 1440)}d ago`
  return `${Math.round(mins / 43200)}mo ago`
}
function showCommit(iso, repo) {
  if (!iso || isNaN(new Date(iso).getTime())) return
  const text = `${timeAgo(iso)} · ${repo}`
  const el = document.getElementById('v6-commit')
  if (el) el.textContent = text
  const hero = document.getElementById('v6-commit-hero')
  if (hero) hero.textContent = `last commit ${text}`
}
function loadCommit() {
  if (!window.fetch) return
  gh(`/search/commits?q=author:${USER}&sort=committer-date&order=desc&per_page=1&_=${Date.now()}`)
    .then((data) => {
      const item = data && data.items && data.items[0]
      const c = item && item.commit
      const iso = c && ((c.committer && c.committer.date) || (c.author && c.author.date))
      if (!iso) throw new Error('no commits')
      const repo = item.repository && item.repository.full_name
        ? item.repository.full_name.split('/').pop() : 'main'
      showCommit(iso, repo)
    })
    .catch(() => gh(`/users/${USER}/events/public?per_page=100&_=${Date.now()}`))
    .then((events) => {
      const push = (events || []).find((e) => e.type === 'PushEvent' && e.created_at)
      if (!push) throw new Error('no push events')
      const repo = push.repo && push.repo.name ? push.repo.name.split('/').pop() : 'main'
      showCommit(push.created_at, repo)
    })
    .catch(() => { /* keep em-dash */ })
}
loadCommit()
setInterval(loadCommit, 5 * 60 * 1000)

if (reduced) ocean.setPaused(true)
