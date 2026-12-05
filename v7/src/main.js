/* v7 / main.js — boot sequence, terminal controls, ASCII headings and content. */

import { createAsciiOcean } from './scene.js'
import { asciiArt, ASCII_ICONS, BOOT_LINES, FACTS, SKILLS, EXPERIENCE, PROJECTS, CONTACTS } from './data.js'

const canvas = document.getElementById('stage')
const bootEl = document.getElementById('boot')
const spillLabel = document.getElementById('spill-label')
const sourceLabel = document.getElementById('source-label')
const sourceCoord = document.getElementById('source-coord')
const inspect = document.getElementById('inspect')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---- generated ASCII art ------------------------------------------------ */
const artTarget = document.getElementById('ascii-art')
if (artTarget) artTarget.textContent = asciiArt('OILTRACE', 70)

const iconTargets = document.querySelectorAll('[data-ascii]')
iconTargets.forEach((el) => {
  const key = el.dataset.ascii
  if (ASCII_ICONS[key]) el.textContent = ASCII_ICONS[key]
})

/* ---- boot sequence ------------------------------------------------------- */
function runBoot() {
  if (!bootEl) return
  if (reduced) {
    bootEl.textContent = BOOT_LINES.join('\n')
    return
  }
  let line = 0
  let char = 0
  let out = ''
  const step = () => {
    const current = BOOT_LINES[line]
    if (!current) return
    char++
    out = BOOT_LINES.slice(0, line).join('\n') + (line ? '\n' : '') + current.slice(0, char)
    bootEl.textContent = out + '\n▌'
    if (char >= current.length) {
      line++
      char = 0
      if (line >= BOOT_LINES.length) {
        bootEl.textContent = BOOT_LINES.join('\n') + '\n> ready.'
        return
      }
      setTimeout(step, 130)
      return
    }
    setTimeout(step, 16 + Math.random() * 22)
  }
  setTimeout(step, 260)
}
runBoot()

/* ---- scene --------------------------------------------------------------- */
const ocean = createAsciiOcean(canvas, {
  onLabels: ({ spill, source, sourcePoint }) => {
    if (spillLabel) {
      spillLabel.style.left = `${spill.x.toFixed(1)}px`
      spillLabel.style.top = `${(spill.y - 18).toFixed(1)}px`
      spillLabel.classList.toggle('show', spill.visible)
    }
    if (sourceLabel) {
      sourceLabel.style.left = `${source.x.toFixed(1)}px`
      sourceLabel.style.top = `${(source.y - 22).toFixed(1)}px`
      sourceLabel.classList.toggle('show', source.visible)
    }
    if (sourceCoord && sourcePoint) {
      sourceCoord.textContent = `${(18.51 + sourcePoint.z * 0.01).toFixed(3)} N / ${(73.85 + sourcePoint.x * 0.01).toFixed(3)} E`
    }
  },
  onInspect: () => {
    if (!inspect) return
    inspect.classList.remove('show')
    void inspect.offsetWidth
    inspect.classList.add('show')
    clearTimeout(inspect._t)
    inspect._t = setTimeout(() => inspect.classList.remove('show'), 3800)
  },
})

/* ---- controls ------------------------------------------------------------ */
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
function params() {
  return {
    windDir: +fields.windDir.value,
    windSpeed: +fields.windSpeed.value,
    currentSpeed: +fields.currentSpeed.value,
    tidePhase: +fields.tidePhase.value,
    sst: +fields.sst.value,
  }
}
function paint() {
  values.windDir.textContent = `${fields.windDir.value}°`
  values.windSpeed.textContent = `${fields.windSpeed.value} kn`
  values.currentSpeed.textContent = `${fields.currentSpeed.value} kn`
  values.tidePhase.textContent = `${fields.tidePhase.value}°`
  values.sst.textContent = `${fields.sst.value}°C`
  const ticker = document.getElementById('ticker-live')
  const text = `WIND ${fields.windDir.value}°/${fields.windSpeed.value}KN · CURRENT ${fields.currentSpeed.value}KN · TIDE ${fields.tidePhase.value}° · SST ${fields.sst.value}°C`
  if (ticker) ticker.textContent = text
  const ticker2 = document.getElementById('ticker-live-2')
  if (ticker2) ticker2.textContent = text
}
Object.values(fields).forEach((el) => {
  el.addEventListener('input', () => { paint(); ocean.setParams(params()) })
})
paint()

const PRESETS = {
  calm: { windDir: 38, windSpeed: 5, currentSpeed: 6, tidePhase: 25, sst: 26 },
  monsoon: { windDir: 212, windSpeed: 19, currentSpeed: 13, tidePhase: 160, sst: 29 },
  tidal: { windDir: 95, windSpeed: 8, currentSpeed: 11, tidePhase: 310, sst: 24 },
}
document.querySelectorAll('[data-preset]').forEach((b) => {
  b.addEventListener('click', () => {
    const p = PRESETS[b.dataset.preset]
    Object.entries(p).forEach(([k, v]) => { if (fields[k]) fields[k].value = v })
    paint()
    ocean.setParams(p)
    document.querySelectorAll('[data-preset]').forEach((x) => x.classList.toggle('active', x === b))
  })
})

/* ---- build content ------------------------------------------------------- */
const factsEl = document.getElementById('facts')
if (factsEl) factsEl.innerHTML = FACTS.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')

const skillsEl = document.getElementById('skills-list')
if (skillsEl) skillsEl.innerHTML = SKILLS.map(([t, items]) => `<div class="skill-row"><span>${t}</span><p>${items}</p></div>`).join('')

const xpEl = document.getElementById('xp-list')
if (xpEl) xpEl.innerHTML = EXPERIENCE.map(([d, r, o, t]) => `<article class="xp"><div class="xp-date">${d}</div><div><h3>${r}</h3><p class="xp-org">${o}</p><p>${t}</p></div></article>`).join('')

const projEl = document.getElementById('project-list')
if (projEl) projEl.innerHTML = PROJECTS.map(([n, name, kind, text, link]) => `
  <article class="proj">
    <div class="proj-head"><span>${n}</span><span>${kind}</span></div>
    <h3>${name}</h3>
    <p>${text}</p>
    ${link ? `<a href="${link}" target="_blank" rel="noopener">open source ↗</a>` : '<span class="muted">internal · cubeage</span>'}
  </article>
`).join('')

const contactEl = document.getElementById('contact-list')
if (contactEl) contactEl.innerHTML = CONTACTS.map(([k, v, href]) => `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span>${k}</span><b>${v}</b><i>↗</i></a>`).join('')

/* ---- nav / reveal -------------------------------------------------------- */
const navLinks = document.querySelectorAll('.nav a')
const sections = ['work', 'about', 'skills', 'experience', 'projects', 'contact']
  .map((id) => document.getElementById(id)).filter(Boolean)
function nav() {
  const y = window.scrollY + Math.min(180, window.innerHeight * 0.3)
  let active = sections[0] && sections[0].id
  sections.forEach((s) => { if (s.offsetTop <= y) active = s.id })
  navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${active}`))
  document.body.classList.toggle('scrolled', window.scrollY > 30)
}
window.addEventListener('scroll', nav, { passive: true })
nav()

const reveals = document.querySelectorAll('.reveal')
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 })
  reveals.forEach((el) => io.observe(el))
} else reveals.forEach((el) => el.classList.add('in'))

/* ---- clock + commit ------------------------------------------------------ */
function clock() {
  const t = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  const el = document.getElementById('v7-clock')
  if (el) el.textContent = `${t} IST`
  const bottom = document.getElementById('v7-clock-bottom')
  if (bottom) bottom.textContent = `${t} IST`
}
clock()
setInterval(clock, 1000)

const USER = 'prasadanand412'
function gh(path) {
  return fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store',
  }).then((r) => {
    if (!r.ok) throw new Error(`github ${r.status}`)
    return r.json()
  })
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
  const a = document.getElementById('v7-commit')
  if (a) a.textContent = text
  const b = document.getElementById('v7-commit-hero')
  if (b) b.textContent = text
  const c = document.getElementById('v7-commit-bottom')
  if (c) c.textContent = text
}
function loadCommit() {
  if (!window.fetch) return
  gh(`/search/commits?q=author:${USER}&sort=committer-date&order=desc&per_page=1&_=${Date.now()}`)
    .then((d) => {
      const i = d && d.items && d.items[0]
      const c = i && i.commit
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
loadCommit()
setInterval(loadCommit, 5 * 60 * 1000)

if (reduced) ocean.setPaused(true)
