/* ---------------------------------------------------------------------------
   v28 / polish.js — viewfinder, index overlay, plotter scan, boot, magnetic UI.
   --------------------------------------------------------------------------- */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches

/* ---- 1. viewfinder cursor ------------------------------------------------- */
export function initViewfinder() {
  const vf = document.getElementById('viewfinder')
  const lens = document.getElementById('vf-lens')
  const coord = document.getElementById('vf-coord')
  if (!vf || !fine || reduced) return

  let x = window.innerWidth / 2
  let y = window.innerHeight / 2
  let tx = x
  let ty = y

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX
    ty = e.clientY
    vf.classList.add('active')
    if (coord) {
      const cx = Math.round((e.clientX / window.innerWidth) * 9999).toString().padStart(4, '0')
      const cy = Math.round((e.clientY / window.innerHeight) * 9999).toString().padStart(4, '0')
      coord.textContent = `${cx} · ${cy}`
    }
    if (lens) {
      const px = (e.clientX / window.innerWidth) * 100
      const py = (e.clientY / window.innerHeight) * 100
      lens.style.backgroundPosition = `${px}% ${py}%`
    }
  }, { passive: true })

  document.addEventListener('pointerleave', () => vf.classList.remove('active'))

  function loop() {
    x += (tx - x) * 0.22
    y += (ty - y) * 0.22
    vf.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    requestAnimationFrame(loop)
  }
  loop()
}

/* ---- 2. full-screen index ------------------------------------------------- */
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
    ['08', 'STUDIES', '#studies'],
    ['09', 'CONTACT', '#contact'],
  ]
  list.innerHTML = entries.map(([n, label, href]) =>
    `<a href="${href}" data-href="${href}"><span>${n}</span><b>${label}</b><i>↗</i></a>`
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
    setCursor(0)
    trigger?.setAttribute('aria-expanded', 'true')
  }
  function hide() {
    if (!open) return
    open = false
    overlay.hidden = true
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

/* ---- 3. plotter scan-in --------------------------------------------------- */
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

/* ---- 4. boot sequence ----------------------------------------------------- */
export function initBoot() {
  const boot = document.getElementById('boot')
  const linesEl = document.getElementById('boot-lines')
  if (!boot || !linesEl) return

  let seen = false
  try { seen = sessionStorage.getItem('v28-boot') === '1' } catch (e) { /* noop */ }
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
    try { sessionStorage.setItem('v28-boot', '1') } catch (e) { /* noop */ }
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

/* ---- 5. magnetic interactions --------------------------------------------- */
export function initMagnetic() {
  if (!fine || reduced) return
  document.querySelectorAll('.btn, .work-link, .index-trigger, .plate-rail a, .hero-projects a').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect()
      const dx = (e.clientX - (b.left + b.width / 2)) / b.width
      const dy = (e.clientY - (b.top + b.height / 2)) / b.height
      el.style.transform = `translate(${dx * 7}px, ${dy * 5}px)`
    })
    el.addEventListener('pointerleave', () => { el.style.transform = '' })
  })
}
