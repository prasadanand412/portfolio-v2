/* ---------------------------------------------------------------------------
   v33 / polish.js — the interactions now answer back.
   Fixed: magnetic targets (they pointed at classes that no longer exist),
   boot session key (it was still v28), plus staggered overlays and click pulses.
   --------------------------------------------------------------------------- */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---- full-screen index ----------------------------------------------------- */
export function initIndex() {
  const overlay = document.getElementById('index-overlay')
  const list = document.getElementById('index-list')
  const trigger = document.getElementById('index-trigger')
  if (!overlay || !list) return

  const entries = [
    ['01', 'ABOUT', '#about'],
    ['02', 'OPINIONS', '#beliefs'],
    ['03', 'SNAPSHOTS', '#models'],
    ['04', 'PROCESS', '#process'],
    ['05', 'PLACE', '#pune'],
    ['06', 'WORK', '#work'],
    ['07', 'NOW', '#now'],
    ['08', 'CONTACT', '#contact'],
  ]
  list.innerHTML = entries.map(([n, label, href], i) =>
    `<a href="${href}" data-href="${href}" style="--i:${i}"><span>${n}</span><b>${label}</b><i>↗</i></a>`
  ).join('')

  const links = [...list.querySelectorAll('a')]
  let cursor = 0
  let open = false

  function setCursor(i) {
    cursor = (i + links.length) % links.length
    links.forEach((a, n) => a.classList.toggle('active', n === cursor))
    links[cursor].scrollIntoView({ block: 'nearest' })
  }

  function show() {
    if (open) return
    open = true
    overlay.hidden = false
    document.body.classList.add('index-open')
    overlay.classList.remove('stagger')
    void overlay.offsetWidth
    overlay.classList.add('stagger')
    setCursor(0)
    trigger?.setAttribute('aria-expanded', 'true')
  }
  function hide() {
    if (!open) return
    open = false
    overlay.hidden = true
    overlay.classList.remove('stagger')
    document.body.classList.remove('index-open')
    trigger?.setAttribute('aria-expanded', 'false')
    trigger?.focus()
  }

  trigger?.addEventListener('click', show)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) hide()
    const link = e.target.closest('a')
    if (link) hide()
  })
  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && !open && !/input|textarea/i.test(document.activeElement?.tagName || '')) {
      e.preventDefault(); show(); return
    }
    if (!open) return
    if (e.key === 'Escape') { e.preventDefault(); hide() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setCursor(cursor + 1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor(cursor - 1) }
    else if (e.key === 'Enter') { e.preventDefault(); links[cursor].click() }
  })
}

/* ---- plotter scan-in ------------------------------------------------------- */
export function initPlotter() {
  const figures = document.querySelectorAll('.ml-figure')
  if (!figures.length) return
  if (reduced || !('IntersectionObserver' in window)) {
    figures.forEach((f) => f.classList.add('plotted'))
    return
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('plotted')
        io.unobserve(e.target)
      }
    })
  }, { threshold: 0.2 })
  figures.forEach((f) => io.observe(f))
}

/* ---- boot sequence --------------------------------------------------------- */
export function initBoot() {
  const boot = document.getElementById('boot')
  const linesEl = document.getElementById('boot-lines')
  if (!boot || !linesEl) return

  const KEY = 'v33-boot'
  let seen = false
  try { seen = sessionStorage.getItem(KEY) === '1' } catch (e) { /* noop */ }
  if (seen || reduced) { boot.remove(); return }

  const lines = [
    'acquiring signal ................ ok',
    'loading plates .................. 05',
    'decoding headings ............... ok',
    'exposing print .................. ok',
  ]
  let i = 0
  let timer = null
  let done = false

  function finish() {
    if (done) return
    done = true
    clearTimeout(timer)
    try { sessionStorage.setItem(KEY, '1') } catch (e) { /* noop */ }
    boot.classList.add('done')
    setTimeout(() => boot.remove(), 600)
  }

  function step() {
    if (i >= lines.length) { timer = setTimeout(finish, 260); return }
    const line = document.createElement('div')
    line.textContent = `> ${lines[i]}`
    linesEl.appendChild(line)
    i++
    timer = setTimeout(step, 210)
  }

  boot.addEventListener('click', finish)
  timer = setTimeout(step, 180)
}
