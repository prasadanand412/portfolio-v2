/* ---------------------------------------------------------------------------
   v2 / main.js — tags, specimen card, index rail, material palettes, keyboard
   navigation, linear index mode and the live signals.
   --------------------------------------------------------------------------- */

import { createTable } from './scene.js'
import { NODES, DOSSIER, NODE_BY_ID } from './data.js'

const canvas = document.getElementById('stage')
const labelsLayer = document.getElementById('labels')
const card = document.getElementById('card')
const cardKicker = document.getElementById('card-kicker')
const cardTitle = document.getElementById('card-title')
const cardLead = document.getElementById('card-lead')
const cardBody = document.getElementById('card-body')
const indexRail = document.getElementById('index')
const indexView = document.getElementById('index-view')
const indexBody = document.getElementById('index-body')
const viewBtn = document.getElementById('view-btn')
const paletteBtn = document.getElementById('palette-btn')
const readout = document.getElementById('readout')

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const palettes = ['clay', 'ink', 'citrus']
const paletteNames = { clay: 'CLAY', ink: 'INK', citrus: 'CITRUS' }
const railOrder = NODES.filter((n) => n.rail).map((n) => n.id)

let selected = null
let hovered = null
let paletteIndex = 0
let listOpen = false
let commitText = '—'
let clockText = '--:--:-- IST'

// ---- tags ------------------------------------------------------------------
const tags = new Map()
NODES.forEach((node) => {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = `obj-label kind-${node.type}`
  el.textContent = node.label
  el.setAttribute('aria-label', `Open ${node.label} object`)
  el.addEventListener('click', (e) => { e.stopPropagation(); select(node.id) })
  el.addEventListener('pointerenter', () => setHover(node.id))
  el.addEventListener('pointerleave', () => setHover(null))
  labelsLayer.appendChild(el)
  tags.set(node.id, el)
})

function tagVisible(node) {
  if (!node.parent) return true
  return selected === node.id || selected === node.parent || hovered === node.id || hovered === node.parent
}

function updateTagPositions(positions) {
  tags.forEach((el, id) => {
    const p = positions[id]
    const show = p && p.visible && tagVisible(NODE_BY_ID[id])
    el.classList.toggle('show', Boolean(show))
    if (show) {
      el.style.left = `${p.x.toFixed(1)}px`
      el.style.top = `${p.y.toFixed(1)}px`
    }
  })
}

function applyHover(id) {
  hovered = id
  tags.forEach((el, nid) => el.classList.toggle('lit', nid === id))
}

function setHover(id) {
  applyHover(id)
  table.setHovered(id)
}

// ---- table -----------------------------------------------------------------
const table = createTable(canvas, {
  onHover: applyHover,
  onSelect: (id) => select(id),
  onPositions: updateTagPositions,
  onDrag: markInteracted,
})

function markInteracted() { document.body.classList.add('interacted') }

// ---- card + rail -----------------------------------------------------------
function updateRail() {
  indexRail.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.id === selected))
}

function updateReadout() {
  const i = railOrder.indexOf(selected)
  const number = String(i >= 0 ? i + 1 : 0).padStart(2, '0')
  const total = String(railOrder.length).padStart(2, '0')
  readout.textContent = `${number} / ${total} · ${selected ? NODE_BY_ID[selected].label : 'OVERVIEW'}`
}

function select(id) {
  selected = id
  table.setSelected(id)
  markInteracted()

  const entry = id && DOSSIER[id]
  if (!entry) {
    card.classList.remove('open')
    updateRail()
    updateReadout()
    return
  }

  cardKicker.textContent = entry.kicker
  cardTitle.textContent = entry.title
  cardLead.textContent = entry.lead
  cardBody.innerHTML = entry.body
  Array.from(cardBody.children).forEach((child, i) => child.style.setProperty('--i', String(i)))

  const commitEl = document.getElementById('v2-commit')
  if (commitEl) commitEl.textContent = commitText
  const clockEl = document.getElementById('v2-clock')
  if (clockEl) clockEl.textContent = clockText

  card.classList.add('open')
  updateRail()
  updateReadout()
}

railOrder.forEach((id, i) => {
  const node = NODE_BY_ID[id]
  const b = document.createElement('button')
  b.type = 'button'
  b.dataset.id = id
  b.innerHTML = `<span>${String(i).padStart(2, '0')}</span><b>${node.label}</b>`
  b.addEventListener('click', () => select(id))
  b.addEventListener('pointerenter', () => setHover(id))
  b.addEventListener('pointerleave', () => setHover(null))
  indexRail.appendChild(b)
})

function handleDelegatedClick(e) {
  const jump = e.target.closest('[data-jump]')
  if (jump) {
    e.preventDefault()
    if (listOpen) toggleList(false)
    select(jump.dataset.jump)
  }
}
cardBody.addEventListener('click', handleDelegatedClick)
indexBody.addEventListener('click', handleDelegatedClick)
document.getElementById('card-close').addEventListener('click', () => select(null))

// ---- linear index ----------------------------------------------------------
indexBody.innerHTML = railOrder.map((id) => {
  const d = DOSSIER[id]
  return `<section class="index-section" id="index-${id}">
    <div class="idx-kicker">${d.kicker}</div>
    <h2>${d.title}</h2>
    <p class="idx-lead">${d.lead}</p>
    <div class="index-content">${d.body}</div>
  </section>`
}).join('')

function toggleList(force) {
  listOpen = typeof force === 'boolean' ? force : !listOpen
  indexView.hidden = !listOpen
  viewBtn.textContent = listOpen ? 'TABLE ↩' : 'INDEX'
  viewBtn.setAttribute('aria-pressed', String(listOpen))
  table.setPaused(listOpen || reduced)
  if (listOpen) card.classList.remove('open')
}

viewBtn.addEventListener('click', () => toggleList())
document.getElementById('index-close').addEventListener('click', () => toggleList(false))

// ---- materials -------------------------------------------------------------
paletteBtn.addEventListener('click', () => {
  paletteIndex = (paletteIndex + 1) % palettes.length
  const name = palettes[paletteIndex]
  document.documentElement.dataset.palette = name
  paletteBtn.textContent = paletteNames[name]
  table.setPalette(name)
})

// ---- keyboard --------------------------------------------------------------
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (listOpen) toggleList(false)
    else select(null)
    return
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const i = railOrder.indexOf(selected)
    const next = e.key === 'ArrowRight'
      ? (i + 1) % railOrder.length
      : (i - 1 + railOrder.length) % railOrder.length
    select(railOrder[next])
  }
  if (e.key === 'i' || e.key === 'I') toggleList()
})

// ---- clock -----------------------------------------------------------------
function tickClock() {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date())
  clockText = `${time} IST`
  document.getElementById('clock').textContent = clockText
  const el = document.getElementById('v2-clock')
  if (el) el.textContent = clockText
}
tickClock()
setInterval(tickClock, 1000)

// ---- live commit -----------------------------------------------------------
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
  const el = document.getElementById('v2-commit')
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadCommit() })

if (window.innerWidth > 700) select('core')
else { updateRail(); updateReadout() }
