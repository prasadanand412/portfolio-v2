/* ---------------------------------------------------------------------------
   v3 / main.js — stage navigation, panel transitions, theme inversion,
   pointer reticle and the live signals.
   --------------------------------------------------------------------------- */

import { createField } from './scene.js'
import { STAGES } from './data.js'

const root = document.documentElement
const canvas = document.getElementById('stage')
const reticle = document.getElementById('reticle')
const kicker = document.getElementById('kicker')
const title = document.getElementById('title')
const lead = document.getElementById('lead')
const body = document.getElementById('body')
const rail = document.getElementById('rail')
const ticks = document.getElementById('ticks')
const facts = document.getElementById('facts')
const counter = document.getElementById('counter')
const modeBtn = document.getElementById('mode-btn')

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let stage = 0
let theme = 'paper'
let lastWheel = 0
let clockText = '--:--:-- IST'
let commitText = '—'

const field = createField(canvas, {
  onPointer: (p) => {
    const x = (p.x * 0.5 + 0.5) * window.innerWidth
    const y = (-p.y * 0.5 + 0.5) * window.innerHeight
    reticle.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
  },
})

/* ---- stage navigation ---------------------------------------------------- */
function goTo(next, force = false) {
  const i = (next + STAGES.length) % STAGES.length
  if (!force && i === stage) return
  stage = i
  const s = STAGES[i]

  field.setStage(i)

  kicker.textContent = s.kicker
  title.textContent = s.title
  lead.textContent = s.lead
  body.innerHTML = s.body
  Array.from(body.children).forEach((el, n) => el.style.setProperty('--i', String(n)))

  facts.innerHTML = s.facts.map((f, n) =>
    `<span style="--i:${n}"><i></i>${f}</span>`
  ).join('')

  rail.querySelectorAll('button').forEach((b, n) => {
    b.classList.toggle('active', n === i)
    b.setAttribute('aria-current', n === i ? 'true' : 'false')
  })
  ticks.querySelectorAll('button').forEach((b, n) => b.classList.toggle('active', n === i))
  counter.textContent = `${String(i).padStart(2, '0')} / ${String(STAGES.length).padStart(2, '0')}`
  root.style.setProperty('--p', `${(i / (STAGES.length - 1)) * 100}%`)

  document.body.classList.remove('panel-in')
  void body.offsetWidth
  document.body.classList.add('panel-in')

  const commitEl = document.getElementById('v3-commit')
  if (commitEl) commitEl.textContent = commitText
  const clockEl = document.getElementById('v3-clock')
  if (clockEl) clockEl.textContent = clockText
}

STAGES.forEach((s, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.innerHTML = `<span>${String(i).padStart(2, '0')}</span><b>${s.title.replace(/\.$/, '')}</b>`
  b.addEventListener('click', () => goTo(i))
  rail.appendChild(b)

  const t = document.createElement('button')
  t.type = 'button'
  t.setAttribute('aria-label', `Go to ${s.title}`)
  t.addEventListener('click', () => goTo(i))
  ticks.appendChild(t)
})

window.addEventListener('wheel', (e) => {
  e.preventDefault()
  const now = Date.now()
  if (now - lastWheel < 620 || Math.abs(e.deltaY) < 8) return
  lastWheel = now
  goTo(stage + (e.deltaY > 0 ? 1 : -1))
}, { passive: false })

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
    e.preventDefault()
    goTo(stage + 1)
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    goTo(stage - 1)
  } else if (e.key === 'Home') goTo(0)
  else if (e.key === 'End') goTo(STAGES.length - 1)
})

body.addEventListener('click', (e) => {
  const jump = e.target.closest('[data-jump]')
  if (jump) goTo(Number(jump.dataset.jump))
})

/* ---- theme inversion ---------------------------------------------------- */
modeBtn.addEventListener('click', () => {
  theme = theme === 'paper' ? 'night' : 'paper'
  root.dataset.theme = theme
  modeBtn.textContent = theme === 'night' ? 'PAPER ◐' : 'NIGHT ◐'
  field.setTheme(theme)
})

/* ---- live clock + commit ------------------------------------------------ */
function tickClock() {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  clockText = `${time} IST`
  const el = document.getElementById('v3-clock')
  if (el) el.textContent = clockText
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
  commitText = `${timeAgo(iso)} · ${repo}`
  const el = document.getElementById('v3-commit')
  if (el) el.textContent = commitText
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
    .catch(() => { /* keep the em-dash */ })
}
loadCommit()
setInterval(loadCommit, 5 * 60 * 1000)

/* ---- intro -------------------------------------------------------------- */
if (reduced) field.setPaused(true)
goTo(0, true)
