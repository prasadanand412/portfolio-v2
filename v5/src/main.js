/* v5 / main.js — chapter tabs, the open page, sticky notes and live details. */

import { createBook } from './scene.js'
import { CHAPTERS } from './data.js'

const canvas = document.getElementById('stage')
const tabs = document.getElementById('tabs')
const kicker = document.getElementById('kicker')
const titleEl = document.getElementById('title')
const introEl = document.getElementById('intro')
const bodyEl = document.getElementById('body')
const factsEl = document.getElementById('facts')
const pageNum = document.getElementById('page-num')
const note = document.getElementById('note')
const page = document.getElementById('page')

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let current = 0
let noteTimer = null
let clockText = '--:--:-- IST'
let commitText = '—'

const book = createBook(canvas, {
  onInspect: (text) => showNote(text),
  onPositions: (p) => {
    const mark = document.getElementById('mark')
    if (!mark) return
    mark.style.left = `${p.x.toFixed(1)}px`
    mark.style.top = `${p.y.toFixed(1)}px`
  },
})

function showNote(text) {
  note.textContent = text
  note.classList.remove('show')
  void note.offsetWidth
  note.classList.add('show')
  clearTimeout(noteTimer)
  noteTimer = setTimeout(() => note.classList.remove('show'), reduced ? 6000 : 4200)
}

function openChapter(i) {
  current = (i + CHAPTERS.length) % CHAPTERS.length
  const ch = CHAPTERS[current]
  book.setChapter(ch.id)

  kicker.textContent = ch.kicker
  titleEl.textContent = ch.title
  introEl.textContent = ch.intro
  bodyEl.innerHTML = ch.body
  factsEl.innerHTML = ch.facts.map((f, n) => `<span style="--i:${n}">${f}</span>`).join('')
  pageNum.textContent = `${current + 1} / ${CHAPTERS.length}`

  tabs.querySelectorAll('button').forEach((b, n) => b.classList.toggle('active', n === current))
  page.classList.remove('turn')
  void page.offsetWidth
  page.classList.add('turn')

  const commitEl = document.getElementById('v5-commit')
  if (commitEl) commitEl.textContent = commitText
  const clockEl = document.getElementById('v5-clock')
  if (clockEl) clockEl.textContent = clockText
  note.classList.remove('show')
}

CHAPTERS.forEach((ch, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span>${ch.tab}`
  b.addEventListener('click', () => openChapter(i))
  tabs.appendChild(b)
})

document.getElementById('prev').addEventListener('click', () => openChapter(current - 1))
document.getElementById('next').addEventListener('click', () => openChapter(current + 1))
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') openChapter(current + 1)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') openChapter(current - 1)
})

function tickClock() {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  clockText = `${time} IST`
  const el = document.getElementById('v5-clock')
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
  const el = document.getElementById('v5-commit')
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
    .catch(() => { /* leave the dash */ })
}
loadCommit()
setInterval(loadCommit, 5 * 60 * 1000)

if (reduced) book.setPaused(true)
openChapter(0)
