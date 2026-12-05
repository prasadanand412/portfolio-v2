/* v39 / main.js — a desktop portfolio: icons, windows, dock and launchpad. */

import { APPS, ICONS } from './apps.js'

const byId = Object.fromEntries(APPS.map((a) => [a.id, a]))
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const root = document.documentElement
const desktop = document.getElementById('desktop')
const iconLayer = document.getElementById('desktop-icons')
const dock = document.getElementById('dock')
const launchpad = document.getElementById('launchpad')
const launchGrid = document.getElementById('launchpad-grid')
const windowLayer = document.getElementById('window-layer')

let zTop = 20
let openCount = 0
const windows = new Map()

/* ---- icon helper ----------------------------------------------------------- */
function iconSvg(type) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[type] || ICONS.grid}</svg>`
}

/* ---- theme ----------------------------------------------------------------- */
function setTheme(t) {
  root.dataset.theme = t
  const btn = document.getElementById('theme-toggle')
  if (btn) btn.textContent = t === 'dark' ? '☀' : '◐'
  try { localStorage.setItem('v39-theme', t) } catch (e) { /* noop */ }
}
let saved = 'dark'
try { saved = localStorage.getItem('v39-theme') || 'dark' } catch (e) { /* noop */ }
setTheme(saved)
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')
})

/* ---- clock ----------------------------------------------------------------- */
function clock() {
  const t = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date())
  const el = document.getElementById('clock')
  if (el) el.textContent = `${t} IST`
}
clock(); setInterval(clock, 1000)

/* ---- chrome ---------------------------------------------------------------- */
APPS.forEach((app) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'desktop-icon'
  b.dataset.app = app.id
  b.innerHTML = `<span class="di-icon" style="--app:${app.color}">${iconSvg(app.icon)}</span><span class="di-label">${app.name}</span>`
  iconLayer.appendChild(b)

  const d = document.createElement('button')
  d.type = 'button'
  d.className = 'dock-icon'
  d.dataset.app = app.id
  d.title = app.name
  d.innerHTML = `${iconSvg(app.icon)}<i class="dock-dot"></i>`
  dock.appendChild(d)

  const g = document.createElement('button')
  g.type = 'button'
  g.className = 'launch-app'
  g.dataset.app = app.id
  g.innerHTML = `<span class="la-icon" style="--app:${app.color}">${iconSvg(app.icon)}</span><span>${app.name}</span>`
  launchGrid.appendChild(g)
})

/* ---- window content -------------------------------------------------------- */
function section(title, text) {
  return `<div class="w-section"><h3>${title}</h3><p>${text}</p></div>`
}

function content(app) {
  if (app.kind === 'terminal') return `
    <div class="term" id="term">
      <div class="term-out">v39 desktop shell · type <b>help</b> to begin</div>
      <form class="term-form" id="term-form">
        <span>prasad@portfolio:~$</span><input id="term-input" autocomplete="off" aria-label="Terminal input" />
      </form>
    </div>`
  if (app.kind === 'project') return `
    <h2 class="w-h2">${app.name}</h2>
    <p class="w-sub">${app.subtitle}</p>
    <div class="w-meta">${app.meta.map((m) => `<span>${m}</span>`).join('')}</div>
    ${section('THE PROBLEM', app.problem)}
    ${section('WHAT I BUILT', app.build)}
    ${section('WHAT BROKE', app.broke)}
    ${section('WHAT I’D CHANGE', app.change)}
    ${app.links.length ? `<div class="w-links">${app.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener">${l.label}</a>`).join('')}</div>` : ''}`
  const facts = app.facts ? `<div class="w-facts">${app.facts.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>` : ''
  const groups = app.groups ? `<div class="w-groups">${app.groups.map(([k, v]) => `<div><span>${k}</span><p>${v}</p></div>`).join('')}</div>` : ''
  return `
    <h2 class="w-h2">${app.name}</h2>
    <p class="w-sub">${app.subtitle}</p>
    <div class="w-meta">${app.meta.map((m) => `<span>${m}</span>`).join('')}</div>
    ${app.intro ? `<p class="w-intro">${app.intro}</p>` : ''}
    ${facts}${groups}
    ${app.quote ? `<blockquote class="w-quote">${app.quote}</blockquote>` : ''}
    ${app.links.length ? `<div class="w-links">${app.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener">${l.label}</a>`).join('')}</div>` : ''}`
}

/* ---- window manager -------------------------------------------------------- */
function focus(win) {
  zTop += 1
  win.style.zIndex = String(zTop)
  document.querySelectorAll('.os-window').forEach((w) => w.classList.remove('focused'))
  win.classList.add('focused')
  document.querySelectorAll('.dock-icon').forEach((d) => d.classList.toggle('running', windows.has(d.dataset.app) && !windows.get(d.dataset.app).classList.contains('minimized')))
}

function openApp(id) {
  const app = byId[id]
  if (!app) return
  const existing = windows.get(id)
  if (existing) {
    existing.classList.remove('minimized')
    focus(existing)
    return
  }
  const win = document.createElement('section')
  win.className = 'os-window'
  win.dataset.app = id
  const offset = (openCount % 7) * 26
  const w = Math.min(600, window.innerWidth - 32)
  win.style.width = `${w}px`
  win.style.left = `${Math.max(12, (window.innerWidth - w) / 2 - 110 + offset)}px`
  win.style.top = `${Math.min(96 + offset, Math.max(60, window.innerHeight - 260))}px`
  win.innerHTML = `
    <header class="window-bar">
      <div class="traffic">
        <button class="t t-close" type="button" aria-label="Close ${app.name}">×</button>
        <button class="t t-min" type="button" aria-label="Minimize ${app.name}">−</button>
        <button class="t t-max" type="button" aria-label="Maximize ${app.name}">□</button>
      </div>
      <span class="window-title">${iconSvg(app.icon)} ${app.name}</span>
      <span class="window-spacer"></span>
    </header>
    <div class="window-body">${content(app)}</div>
  `
  windowLayer.appendChild(win)
  windows.set(id, win)
  openCount += 1
  focus(win)

  win.querySelector('.t-close').addEventListener('click', () => {
    win.remove(); windows.delete(id); focusTop()
  })
  win.querySelector('.t-min').addEventListener('click', () => {
    win.classList.add('minimized')
    focusTop()
  })
  win.querySelector('.t-max').addEventListener('click', () => {
    win.classList.toggle('maximized')
    if (!win.classList.contains('maximized')) {
      win.style.width = ''; win.style.left = ''; win.style.top = ''
    }
  })
  win.addEventListener('pointerdown', () => focus(win))
  makeDraggable(win)

  if (app.kind === 'terminal') initTerminal(win)
  if (reduced) win.classList.add('no-motion')
}

function focusTop() {
  const top = [...windows.values()].filter((w) => !w.classList.contains('minimized'))
    .sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex)).pop()
  if (top) focus(top)
  else document.querySelectorAll('.dock-icon').forEach((d) => d.classList.remove('running'))
}

function makeDraggable(win) {
  const bar = win.querySelector('.window-bar')
  let dragging = false
  let ox = 0, oy = 0
  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || win.classList.contains('maximized')) return
    const r = win.getBoundingClientRect()
    ox = e.clientX - r.left
    oy = e.clientY - r.top
    dragging = true
    bar.setPointerCapture(e.pointerId)
    win.classList.add('dragging')
  })
  bar.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const x = Math.max(0, Math.min(window.innerWidth - 120, e.clientX - ox))
    const y = Math.max(28, Math.min(window.innerHeight - 60, e.clientY - oy))
    win.style.left = `${x}px`
    win.style.top = `${y}px`
  })
  const stop = () => { dragging = false; win.classList.remove('dragging') }
  bar.addEventListener('pointerup', stop)
  bar.addEventListener('pointercancel', stop)
}

/* ---- terminal -------------------------------------------------------------- */
function initTerminal(win) {
  const out = win.querySelector('.term-out')
  const form = win.querySelector('#term-form')
  const input = win.querySelector('#term-input')
  if (!form) return
  const print = (s) => { out.insertAdjacentHTML('beforeend', `<div>${s}</div>`); out.scrollTop = out.scrollHeight }
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const cmd = input.value.trim().toLowerCase()
    input.value = ''
    print(`<span class="term-prompt">$</span> ${cmd}`)
    if (!cmd) return
    if (cmd === 'help') print('commands: <b>whoami · ls · open &lt;app&gt; · contact · date · clear</b>')
    else if (cmd === 'whoami') print('prasad — AI/ML engineer, Pune, India')
    else if (cmd === 'ls' || cmd === 'ls projects') print(APPS.filter((a) => a.kind === 'project').map((a) => a.name).join('  ·  '))
    else if (cmd === 'contact') print('prasadanand412@gmail.com · github.com/prasadanand412')
    else if (cmd === 'date') print(new Date().toString())
    else if (cmd === 'clear') out.innerHTML = ''
    else if (cmd.startsWith('open ')) {
      const name = cmd.slice(5).toLowerCase()
      const app = APPS.find((a) => a.id === name || a.name.toLowerCase() === name)
      if (app) { print(`opening ${app.name}…`); openApp(app.id) }
      else print('no such app')
    } else print('command not found — try <b>help</b>')
  })
  input.focus()
}

/* ---- global interactions ---------------------------------------------------- */
document.querySelectorAll('[data-app]').forEach((el) => {
  el.addEventListener('click', () => {
    if (!launchpad.hidden) launchpad.hidden = true
    openApp(el.dataset.app)
  })
})

document.getElementById('launch-btn')?.addEventListener('click', () => { launchpad.hidden = !launchpad.hidden })
document.getElementById('apple-btn')?.addEventListener('click', () => { launchpad.hidden = !launchpad.hidden })
launchpad.addEventListener('click', (e) => { if (e.target === launchpad) launchpad.hidden = true })
document.querySelector('.menu-item[data-menu="about"]')?.addEventListener('click', () => openApp('about'))
document.querySelector('.menu-item[data-menu="work"]')?.addEventListener('click', () => { launchpad.hidden = false })
document.querySelector('.menu-item[data-menu="contact"]')?.addEventListener('click', () => openApp('contact'))
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !launchpad.hidden) launchpad.hidden = true
})

/* open one window on arrival so the desktop isn't empty */
openApp('about')
