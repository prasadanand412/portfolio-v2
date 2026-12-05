/* v40 / main.js — desktop OS: spotlight, resize + snap, wallpapers, widgets. */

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

/* ---- persisted appearance --------------------------------------------------- */
let wallpaper = 'cliff'
let accent = '#ff8a4c'
try {
  wallpaper = localStorage.getItem('v40-wallpaper') || 'cliff'
  accent = localStorage.getItem('v40-accent') || '#ff8a4c'
} catch (e) { /* noop */ }
const WALLPAPERS = [['cliff', 'Cliff'], ['dusk', 'Dusk'], ['blueprint', 'Blueprint'], ['ink', 'Ink']]
const ACCENTS = ['#ff8a4c', '#5ec8e0', '#8fd3c7', '#b69cff', '#f5cf8b']

function setWallpaper(id) {
  wallpaper = id
  desktop.dataset.wallpaper = id
  try { localStorage.setItem('v40-wallpaper', id) } catch (e) { /* noop */ }
  syncSettings()
}
function setAccent(c) {
  accent = c
  root.style.setProperty('--accent', c)
  try { localStorage.setItem('v40-accent', c) } catch (e) { /* noop */ }
  syncSettings()
}
setWallpaper(wallpaper)
setAccent(accent)
function syncSettings() {
  document.querySelectorAll('[data-wallpaper]').forEach((b) => b.classList.toggle('selected', b.dataset.wallpaper === wallpaper))
  document.querySelectorAll('[data-accent]').forEach((b) => b.classList.toggle('selected', b.dataset.accent === accent))
}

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
  const widget = document.getElementById('widget-clock')
  if (widget) {
    const full = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    }).format(new Date())
    widget.textContent = `${full} IST`
  }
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
  if (app.kind === 'settings') return `
    <h2 class="w-h2">Settings</h2>
    <p class="w-sub">Make the desktop yours. Changes save locally.</p>
    <div class="set-group">
      <h3>WALLPAPER</h3>
      <div class="set-options">
        ${WALLPAPERS.map(([id, label]) => `<button type="button" class="set-option set-wall" data-wallpaper="${id}"><span class="swatch sw-${id}"></span>${label}</button>`).join('')}
      </div>
    </div>
    <div class="set-group">
      <h3>ACCENT COLOUR</h3>
      <div class="set-options">
        ${ACCENTS.map((c) => `<button type="button" class="set-option set-acc" data-accent="${c}"><span class="swatch" style="background:${c}"></span>${c}</button>`).join('')}
      </div>
    </div>
    <p class="set-note">Tip: right-click the desktop for quick wallpapers, or press ⌘K / Ctrl+K to search apps.</p>
  `
  if (app.kind === 'terminal') return `
    <div class="term" id="term">
      <div class="term-out">v39 desktop shell · type <b>help</b> to begin</div>
      <form class="term-form" id="term-form">
        <span>prasad@portfolio:~$</span><input id="term-input" autocomplete="off" aria-label="Terminal input" />
      </form>
    </div>`
  if (app.kind === 'project') {
    const figure = app.id === 'oiltrace' ? `
      <div class="w-figure">
        <div class="wf-head"><span>SLICK AREA</span><b id="wf-val">120 km²</b></div>
        <svg viewBox="0 0 560 140" class="wf-chart" preserveAspectRatio="none">
          <path class="wf-curve" d="M0 118 C120 118 170 30 280 30 C390 30 440 118 560 118" />
          <line class="wf-line" id="wf-line" x1="240" y1="8" x2="240" y2="132" />
          <circle class="wf-dot" id="wf-dot" cx="240" cy="38" r="5" />
        </svg>
        <input id="wf-area" type="range" min="5" max="95" value="40" aria-label="Slick area" />
        <p class="wf-note" id="wf-note">stable band</p>
      </div>` : app.id === 'classifier' ? `
      <div class="w-figure">
        <div class="wf-head"><span>LABEL SET</span><b>bart-large-mnli</b></div>
        <div class="cf-controls"><input id="cf-input" value="contract, notice, invoice, identity record" aria-label="Labels" /><button type="button" id="cf-run">SCORE →</button></div>
        <div class="cf-out" id="cf-out">Edit the labels, then score them.</div>
      </div>` : ''
    return `
    <h2 class="w-h2">${app.name}</h2>
    <p class="w-sub">${app.subtitle}</p>
    <div class="w-meta">${app.meta.map((m) => `<span>${m}</span>`).join('')}</div>
    ${figure}
    ${section('THE PROBLEM', app.problem)}
    ${section('WHAT I BUILT', app.build)}
    ${section('WHAT BROKE', app.broke)}
    ${section('WHAT I’D CHANGE', app.change)}
    ${app.links.length ? `<div class="w-links">${app.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener">${l.label}</a>`).join('')}</div>` : ''}`
  }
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
    <div class="resize-handle" aria-hidden="true"></div>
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
  if (app.kind === 'settings') initSettings(win)
  if (app.id === 'oiltrace') initFigure(win)
  if (app.id === 'classifier') initScores(win)
  if (reduced) win.classList.add('no-motion')
}

function initSettings(win) {
  win.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wallpaper]')
    const a = e.target.closest('[data-accent]')
    if (w) setWallpaper(w.dataset.wallpaper)
    if (a) setAccent(a.dataset.accent)
  })
  syncSettings()
}

function initFigure(win) {
  const slider = win.querySelector('#wf-area')
  const val = win.querySelector('#wf-val')
  const line = win.querySelector('#wf-line')
  const dot = win.querySelector('#wf-dot')
  const note = win.querySelector('#wf-note')
  if (!slider) return
  const update = () => {
    const v = Number(slider.value) / 100
    const x = 40 + v * 480
    const y = 118 - Math.pow(1 - Math.abs(v * 2 - 1), 1.4) * 82
    line.setAttribute('x1', x); line.setAttribute('x2', x)
    dot.setAttribute('cx', x); dot.setAttribute('cy', y)
    val.textContent = `${Math.round(v * 500)} km²`
    note.textContent = v < 0.18 ? 'missed · area too small' : v > 0.82 ? 'fragmented · area too large'
      : (v < 0.3 || v > 0.7) ? 'borderline' : 'stable band'
  }
  slider.addEventListener('input', update)
  update()
}

function initScores(win) {
  const input = win.querySelector('#cf-input')
  const btn = win.querySelector('#cf-run')
  const out = win.querySelector('#cf-out')
  if (!btn) return
  btn.addEventListener('click', () => {
    const labels = input.value.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6)
    if (!labels.length) { out.textContent = 'add some labels'; return }
    let seed = labels.join('').length
    const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
    const scores = labels.map((l) => ({ l, s: 0.25 + rand() * 0.72 })).sort((a, b) => b.s - a.s)
    out.innerHTML = scores.map((s) => `
      <div class="cf-row ${s === scores[0] ? 'top' : ''}">
        <span>${s.l.replace(/</g, '&lt;')}</span><i><b style="width:${(s.s * 100).toFixed(0)}%"></b></i><em>${s.s.toFixed(2)}</em>
      </div>`).join('')
  })
}

function focusTop() {
  const top = [...windows.values()].filter((w) => !w.classList.contains('minimized'))
    .sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex)).pop()
  if (top) focus(top)
  else document.querySelectorAll('.dock-icon').forEach((d) => d.classList.remove('running'))
}

function makeDraggable(win) {
  const bar = win.querySelector('.window-bar')
  const handle = win.querySelector('.resize-handle')
  let dragging = false, resizing = false
  let ox = 0, oy = 0, ow = 0, oh = 0

  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || win.classList.contains('maximized')) return
    if (win.classList.contains('snapped')) {
      win.classList.remove('snapped')
      win.style.width = '600px'
      win.style.height = ''
    }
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
  const stop = () => {
    if (!dragging) return
    dragging = false
    win.classList.remove('dragging')
    const r = win.getBoundingClientRect()
    if (r.left < 14) snap('left')
    else if (r.right > window.innerWidth - 14) snap('right')
    else if (r.top < 42) win.classList.add('maximized')
  }
  function snap(side) {
    win.classList.remove('maximized')
    win.classList.add('snapped')
    win.style.top = '38px'
    win.style.width = `calc(50vw - 12px)`
    win.style.height = 'calc(100vh - 120px)'
    win.style.left = side === 'left' ? '8px' : `calc(50vw + 4px)`
  }
  bar.addEventListener('pointerup', stop)
  bar.addEventListener('pointercancel', stop)

  handle?.addEventListener('pointerdown', (e) => {
    e.stopPropagation()
    const r = win.getBoundingClientRect()
    ox = e.clientX; oy = e.clientY
    ow = r.width; oh = r.height
    resizing = true
    win.style.maxHeight = 'none'
    handle.setPointerCapture(e.pointerId)
  })
  handle?.addEventListener('pointermove', (e) => {
    if (!resizing) return
    win.style.width = `${Math.max(320, ow + e.clientX - ox)}px`
    win.style.height = `${Math.max(180, oh + e.clientY - oy)}px`
  })
  const stopResize = () => { resizing = false }
  handle?.addEventListener('pointerup', stopResize)
  handle?.addEventListener('pointercancel', stopResize)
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
/* ---- spotlight -------------------------------------------------------------- */
const spotlight = document.getElementById('spotlight')
const spInput = document.getElementById('spotlight-input')
const spResults = document.getElementById('sp-results')
let spMatches = []
let spIndex = 0

function renderSpotlight() {
  const q = spInput.value.trim().toLowerCase()
  spMatches = APPS.filter((a) => !q || a.name.toLowerCase().includes(q) || (a.subtitle || '').toLowerCase().includes(q))
  spIndex = Math.max(0, Math.min(spIndex, spMatches.length - 1))
  spResults.innerHTML = spMatches.length
    ? spMatches.map((a, i) => `<button type="button" class="sp-item ${i === spIndex ? 'active' : ''}" data-app="${a.id}">${iconSvg(a.icon)}<span>${a.name}</span><em>${(a.subtitle || '').replace(/</g, '&lt;')}</em></button>`).join('')
    : '<p class="sp-empty">No applications found</p>'
}
function showSpotlight() {
  spotlight.hidden = false
  spInput.value = ''
  spIndex = 0
  renderSpotlight()
  spInput.focus()
}
function hideSpotlight() { spotlight.hidden = true }
spInput.addEventListener('input', () => { spIndex = 0; renderSpotlight() })
spResults.addEventListener('click', (e) => {
  const b = e.target.closest('[data-app]')
  if (b) { hideSpotlight(); openApp(b.dataset.app) }
})
spotlight.addEventListener('click', (e) => { if (e.target === spotlight) hideSpotlight() })

/* ---- desktop context menu ---------------------------------------------------- */
const ctx = document.getElementById('context-menu')
function showCtx(x, y) {
  ctx.innerHTML = `
    <button type="button" data-act="spotlight">Spotlight Search <kbd>⌘K</kbd></button>
    <button type="button" data-act="launchpad">Open Launchpad</button>
    <hr />
    <span class="ctx-label">WALLPAPER</span>
    ${WALLPAPERS.map(([id, label]) => `<button type="button" data-wallpaper="${id}">${label}${wallpaper === id ? ' ✓' : ''}</button>`).join('')}
    <hr />
    <button type="button" data-act="settings">Settings…</button>
    <button type="button" data-act="closeall">Close All Windows</button>
  `
  ctx.hidden = false
  ctx.style.left = `${Math.min(x, window.innerWidth - 230)}px`
  ctx.style.top = `${Math.min(y, window.innerHeight - ctx.offsetHeight - 12)}px`
}
desktop.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.os-window, .dock, .menubar, #context-menu')) return
  e.preventDefault()
  showCtx(e.clientX, e.clientY)
})
document.addEventListener('pointerdown', (e) => {
  if (!ctx.hidden && !e.target.closest('#context-menu')) ctx.hidden = true
})
ctx.addEventListener('click', (e) => {
  const w = e.target.closest('[data-wallpaper]')
  if (w) { setWallpaper(w.dataset.wallpaper); ctx.hidden = true; return }
  const act = e.target.closest('[data-act]')?.dataset.act
  if (!act) return
  ctx.hidden = true
  if (act === 'spotlight') showSpotlight()
  else if (act === 'launchpad') launchpad.hidden = false
  else if (act === 'settings') openApp('settings')
  else if (act === 'closeall') {
    windows.forEach((w) => w.remove())
    windows.clear()
    document.querySelectorAll('.dock-icon').forEach((d) => d.classList.remove('running'))
  }
})

/* ---- global shortcuts -------------------------------------------------------- */
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    spotlight.hidden ? showSpotlight() : hideSpotlight()
    return
  }
  if (!spotlight.hidden) {
    if (e.key === 'Escape') { e.preventDefault(); hideSpotlight() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); spIndex = Math.min(spMatches.length - 1, spIndex + 1); renderSpotlight() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); spIndex = Math.max(0, spIndex - 1); renderSpotlight() }
    else if (e.key === 'Enter' && spMatches[spIndex]) { e.preventDefault(); const id = spMatches[spIndex].id; hideSpotlight(); openApp(id) }
    return
  }
  if (e.key === 'Escape' && !launchpad.hidden) launchpad.hidden = true
})

/* open one window on arrival so the desktop isn't empty */
openApp('about')
