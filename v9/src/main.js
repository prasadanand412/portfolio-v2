/* v9 / main.js — theme, live artwork, gallery of exhibits, and content. */

import { createStage } from './scene.js'
import { EXHIBITS, ABOUT, SKILLS, EXPERIENCE, PROJECTS, CONTACTS } from './data.js'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const root = document.documentElement

/* ---- theme ---------------------------------------------------------------- */
const themeBtn = document.getElementById('theme-toggle')
function setTheme(t) {
  root.dataset.theme = t
  if (themeBtn) {
    themeBtn.textContent = t === 'light' ? 'DARK ◐' : 'LIGHT ◐'
    themeBtn.setAttribute('aria-pressed', String(t === 'dark'))
  }
  stage.setTheme(t)
  try { localStorage.setItem('v9-theme', t) } catch (e) { /* non-fatal */ }
}
let saved = 'light'
try { saved = localStorage.getItem('v9-theme') || 'light' } catch (e) { /* default */ }

const canvas = document.getElementById('stage')
const stage = createStage(canvas, { onInspect: () => {} })

/* ---- live artwork --------------------------------------------------------- */
const LIVE = [
  { id: 'words', title: 'Words as material', note: 'Morphing typography' },
  { id: 'globe', title: 'Orbit', note: 'Rotating glyph sphere' },
  { id: 'attention', title: 'Attention', note: 'Transformer heatmap' },
  { id: 'mandala', title: 'Mandala', note: 'Radial symmetry' },
  { id: 'flow', title: 'Flow field', note: 'Generative streamlines' },
]
const liveNav = document.getElementById('live-nav')
const liveTitle = document.getElementById('live-title')
const liveNote = document.getElementById('live-note')
let liveIndex = 0
function selectLive(i) {
  liveIndex = (i + LIVE.length) % LIVE.length
  const p = LIVE[liveIndex]
  stage.setPiece(p.id)
  if (liveTitle) liveTitle.textContent = p.title
  if (liveNote) liveNote.textContent = p.note
  liveNav.querySelectorAll('button').forEach((b, n) => b.classList.toggle('active', n === liveIndex))
}
LIVE.forEach((p, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = p.title
  b.addEventListener('click', () => selectLive(i))
  liveNav.appendChild(b)
})

setTheme(saved)
selectLive(0)

if (themeBtn) themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'))
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') selectLive(liveIndex + 1)
  if (e.key === 'ArrowLeft') selectLive(liveIndex - 1)
})

/* ---- gallery of exhibits -------------------------------------------------- */
const gallery = document.getElementById('gallery-grid')
if (gallery) {
  gallery.innerHTML = EXHIBITS.map((e) => `
    <figure class="exhibit reveal" data-tag="${e.tag}">
      <div class="frame"><pre>${e.art()}</pre><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span></div>
      <figcaption>
        <div class="exhibit-top"><span>${e.no} / ${e.kind}</span></div>
        <h3>${e.title}</h3>
        <p>${e.cap}</p>
      </figcaption>
    </figure>
  `).join('')
}

/* ---- content -------------------------------------------------------------- */
const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html }
const aboutEl = document.getElementById('about-text')
if (aboutEl) aboutEl.textContent = ABOUT
set('skills-list', SKILLS.map(([t, items]) => `<div class="skill-row"><span>${t}</span><p>${items}</p></div>`).join(''))
set('xp-list', EXPERIENCE.map(([d, r, o, t]) => `<article class="xp"><div class="xp-date">${d}</div><div><h3>${r}</h3><p class="org">${o}</p><p>${t}</p></div></article>`).join(''))
set('project-list', PROJECTS.map(([n, name, kind, text, link]) => `
  <article class="proj"><div class="proj-head"><span>${n}</span><span>${kind}</span></div><h3>${name}</h3><p>${text}</p>
  ${link ? `<a href="${link}" target="_blank" rel="noopener">open ↗</a>` : '<span class="muted">internal · cubeage</span>'}</article>
`).join(''))
set('contact-list', CONTACTS.map(([k, v, href]) => `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span>${k}</span><b>${v}</b><i>↗</i></a>`).join(''))

/* ---- nav / reveal --------------------------------------------------------- */
const navLinks = document.querySelectorAll('.nav a')
const sections = ['work', 'gallery', 'about', 'skills', 'experience', 'projects', 'contact']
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
  }), { rootMargin: '0px 0px -5% 0px', threshold: 0.05 })
  reveals.forEach((el) => io.observe(el))
} else reveals.forEach((el) => el.classList.add('in'))

/* ---- clock + commit ------------------------------------------------------- */
function clock() {
  const t = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  const a = document.getElementById('clock'); const b = document.getElementById('clock-bottom')
  if (a) a.textContent = `${t} IST`
  if (b) b.textContent = `${t} IST`
}
clock(); setInterval(clock, 1000)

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
  const a = document.getElementById('commit'); const b = document.getElementById('commit-bottom')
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

if (reduced) stage.setPaused(true)
