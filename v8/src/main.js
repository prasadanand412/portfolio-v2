/* v8 / main.js — plate navigation, generated ASCII gallery, controls, content. */

import { createAtlas } from './scene.js'
import { PLATES, FACTS, SKILLS, EXPERIENCE, PROJECTS, CONTACTS, asciiArt } from './data.js'

const canvas = document.getElementById('stage')
const rail = document.getElementById('plate-rail')
const plateNo = document.getElementById('plate-no')
const plateName = document.getElementById('plate-name')
const plateCaption = document.getElementById('plate-caption')
const plateNote = document.getElementById('plate-note')
const spillLabel = document.getElementById('spill-label')
const sourceLabel = document.getElementById('source-label')
const sourceCoord = document.getElementById('source-coord')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const atlas = createAtlas(canvas, {
  onLabels: (data) => {
    if (!data) {
      if (spillLabel) spillLabel.classList.remove('show')
      if (sourceLabel) sourceLabel.classList.remove('show')
      return
    }
    const { spill, source, sourcePoint } = data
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
  onInspect: () => {},
})

/* ---- plate rail + captions ---------------------------------------------- */
let currentPlate = 0
function selectPlate(i) {
  currentPlate = (i + PLATES.length) % PLATES.length
  const p = PLATES[currentPlate]
  atlas.setPlate(p.id)
  plateNo.textContent = `PLATE ${p.no} / 0${PLATES.length}`
  plateName.textContent = p.name
  plateCaption.textContent = p.caption
  plateNote.textContent = p.note
  rail.querySelectorAll('button').forEach((b, n) => b.classList.toggle('active', n === currentPlate))
  const card = document.getElementById('plate-card')
  card.classList.remove('turn')
  void card.offsetWidth
  card.classList.add('turn')
  document.body.classList.toggle('is-drift', p.id === 'drift')
}

PLATES.forEach((p, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.innerHTML = `<span>${p.no}</span><b>${p.name}</b>`
  b.addEventListener('click', () => selectPlate(i))
  rail.appendChild(b)
})

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') selectPlate(currentPlate + 1)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') selectPlate(currentPlate - 1)
})

/* ---- drift controls ------------------------------------------------------ */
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
    windDir: +fields.windDir.value, windSpeed: +fields.windSpeed.value,
    currentSpeed: +fields.currentSpeed.value, tidePhase: +fields.tidePhase.value, sst: +fields.sst.value,
  }
}
function paint() {
  values.windDir.textContent = `${fields.windDir.value}°`
  values.windSpeed.textContent = `${fields.windSpeed.value} kn`
  values.currentSpeed.textContent = `${fields.currentSpeed.value} kn`
  values.tidePhase.textContent = `${fields.tidePhase.value}°`
  values.sst.textContent = `${fields.sst.value}°C`
}
Object.values(fields).forEach((el) => el.addEventListener('input', () => { paint(); atlas.setParams(params()) }))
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
    paint(); atlas.setParams(p)
    document.querySelectorAll('[data-preset]').forEach((x) => x.classList.toggle('active', x === b))
  })
})

/* ---- generated gallery --------------------------------------------------- */
const gallery = document.getElementById('gallery')
if (gallery) {
  gallery.innerHTML = PLATES.map((p, i) => `
    <figure class="plate reveal">
      <div class="plate-frame">
        <div class="plate-corner tl"></div><div class="plate-corner tr"></div>
        <div class="plate-corner bl"></div><div class="plate-corner br"></div>
        <pre>${p.generator()}</pre>
      </div>
      <figcaption>
        <span>PLATE ${p.no} — ${p.name}</span>
        <p>${p.caption}</p>
        <small>${p.note}</small>
      </figcaption>
    </figure>
  `).join('')
}

const heroArt = document.getElementById('hero-art')
if (heroArt) heroArt.textContent = asciiArt('ATLAS', 64)

/* ---- content ------------------------------------------------------------- */
const byId = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html }
byId('facts', FACTS.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join(''))
byId('skills-list', SKILLS.map(([t, items]) => `<div class="skill-row"><span>${t}</span><p>${items}</p></div>`).join(''))
byId('xp-list', EXPERIENCE.map(([d, r, o, t]) => `<article class="xp"><div class="xp-date">${d}</div><div><h3>${r}</h3><p class="org">${o}</p><p>${t}</p></div></article>`).join(''))
byId('project-list', PROJECTS.map(([n, name, kind, text, link]) => `
  <article class="proj">
    <div class="proj-head"><span>${n}</span><span>${kind}</span></div>
    <h3>${name}</h3><p>${text}</p>
    ${link ? `<a href="${link}" target="_blank" rel="noopener">open source ↗</a>` : '<span class="muted">internal · cubeage</span>'}
  </article>
`).join(''))
byId('contact-list', CONTACTS.map(([k, v, href]) => `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span>${k}</span><b>${v}</b><i>↗</i></a>`).join(''))

/* ---- nav / reveal -------------------------------------------------------- */
const navLinks = document.querySelectorAll('.nav a')
const sections = ['work', 'gallery-section', 'about', 'skills', 'experience', 'projects', 'contact']
  .map((id) => document.getElementById(id)).filter(Boolean)
function nav() {
  const y = window.scrollY + Math.min(180, window.innerHeight * 0.3)
  let active = sections[0] && sections[0].id
  sections.forEach((s) => { if (s.offsetTop <= y) active = s.id })
  navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${active}`))
}
window.addEventListener('scroll', nav, { passive: true })
nav()

const reveals = document.querySelectorAll('.reveal')
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 })
  reveals.forEach((el) => io.observe(el))
} else reveals.forEach((el) => el.classList.add('in'))

/* ---- clock + commit ------------------------------------------------------ */
function clock() {
  const t = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  const a = document.getElementById('v8-clock')
  const b = document.getElementById('v8-clock-bottom')
  if (a) a.textContent = `${t} IST`
  if (b) b.textContent = `${t} IST`
}
clock(); setInterval(clock, 1000)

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
  const a = document.getElementById('v8-commit')
  const b = document.getElementById('v8-commit-bottom')
  if (a) a.textContent = text
  if (b) b.textContent = text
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
loadCommit(); setInterval(loadCommit, 5 * 60 * 1000)

if (reduced) atlas.setPaused(true)
selectPlate(0)
