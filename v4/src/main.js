/* ---------------------------------------------------------------------------
   v4 / main.js — query selection, pipeline log, grounded answer panel and
   live signals. The 3D scene reports stage changes; this is the console.
   --------------------------------------------------------------------------- */

import { createPipeline } from './scene.js'
import { QUERIES } from './data.js'

const canvas = document.getElementById('stage')
const queryList = document.getElementById('query-list')
const queryText = document.getElementById('query-text')
const logEl = document.getElementById('log')
const answer = document.getElementById('answer')
const answerKicker = document.getElementById('answer-kicker')
const answerTitle = document.getElementById('answer-title')
const answerLead = document.getElementById('answer-lead')
const answerBody = document.getElementById('answer-body')
const stationLabels = document.getElementById('station-labels')
const steps = document.querySelectorAll('.step')

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let current = 0
let clockText = '--:--:-- IST'
let commitText = '—'
let answerTimer = null

const STAGE_LOGS = [
  'encode query → 7 token vectors',
  'vector search → 24 candidates',
  'rerank → top-3 by cosine similarity',
  'generate → grounded answer',
]

function log(line, tone = '') {
  const el = document.createElement('div')
  el.className = `log-line ${tone}`
  el.textContent = `› ${line}`
  logEl.appendChild(el)
  logEl.scrollTop = logEl.scrollHeight
}

const pipeline = createPipeline(canvas, {
  onStage: (stage) => {
    log(STAGE_LOGS[stage], stage === 3 ? 'hot' : '')
    steps.forEach((s, i) => s.classList.toggle('active', i <= stage))
    steps.forEach((s, i) => s.classList.toggle('current', i === stage))
    clearTimeout(answerTimer)
    if (stage === 3) {
      answerTimer = setTimeout(showAnswer, reduced ? 0 : 950)
    } else {
      answer.classList.remove('open')
    }
  },
  onInspect: (label) => log(`inspect: ${label}`, 'dim'),
  onPositions: (positions) => {
    Object.entries(positions).forEach(([key, p]) => {
      const el = stationLabels.querySelector(`[data-station="${key}"]`)
      if (!el) return
      el.style.left = `${p.x.toFixed(1)}px`
      el.style.top = `${p.y.toFixed(1)}px`
      el.classList.toggle('show', p.visible)
    })
  },
})

function showAnswer() {
  const q = QUERIES[current]
  answerKicker.textContent = q.answer.kicker
  answerTitle.textContent = q.answer.title
  answerLead.textContent = q.answer.lead
  answerBody.innerHTML = q.answer.body
  Array.from(answerBody.children).forEach((el, i) => el.style.setProperty('--i', String(i)))
  const commitEl = document.getElementById('v4-commit')
  if (commitEl) commitEl.textContent = commitText
  const clockEl = document.getElementById('v4-clock')
  if (clockEl) clockEl.textContent = clockText
  answer.classList.add('open')
  log('answer ready · sources cited', 'ok')
}

function selectQuery(i, replay = false) {
  current = (i + QUERIES.length) % QUERIES.length
  const q = QUERIES[current]
  queryText.textContent = q.query
  queryList.querySelectorAll('button').forEach((b, n) => b.classList.toggle('active', n === current))
  answer.classList.remove('open')
  if (!replay) {
    logEl.innerHTML = ''
    log(`query #${String(current + 1).padStart(2, '0')} → "${q.query}"`, 'dim')
  } else {
    log('re-running pipeline …', 'dim')
  }
  pipeline.run(current)
}

QUERIES.forEach((q, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span>${q.chip}`
  b.addEventListener('click', () => selectQuery(i))
  queryList.appendChild(b)
})

document.getElementById('replay').addEventListener('click', () => selectQuery(current, true))

window.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= String(QUERIES.length)) selectQuery(Number(e.key) - 1)
  if (e.key === 'ArrowRight') selectQuery(current + 1)
  if (e.key === 'ArrowLeft') selectQuery(current - 1)
  if (e.key === 'r' || e.key === 'R') selectQuery(current, true)
})

// ---- station labels -------------------------------------------------------
const stationDefs = [
  ['query', '01 / QUERY'],
  ['retrieve', '02 / RETRIEVE'],
  ['rerank', '03 / RERANK'],
  ['generate', '04 / GENERATE'],
]
stationDefs.forEach(([key, text]) => {
  const el = document.createElement('span')
  el.dataset.station = key
  el.textContent = text
  stationLabels.appendChild(el)
})

// ---- clock + live commit --------------------------------------------------
function tickClock() {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  clockText = `${time} IST`
  const topClock = document.getElementById('clock')
  if (topClock) topClock.textContent = clockText
  const el = document.getElementById('v4-clock')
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
  const el = document.getElementById('v4-commit')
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
    .catch(() => { /* keep em-dash */ })
}
loadCommit()
setInterval(loadCommit, 5 * 60 * 1000)

if (reduced) pipeline.setPaused(true)
selectQuery(0)
