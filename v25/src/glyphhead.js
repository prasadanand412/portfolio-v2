/* ---------------------------------------------------------------------------
   v25 / glyphhead.js — section headings made of signal.
   Each heading's characters are replaced with drifting █▓▒░ glyphs. When the
   heading enters view they snap into the real letters; when it leaves, they
   dissolve back into noise. Never touches the accessible text (aria-label).
   --------------------------------------------------------------------------- */

const GLYPHS = '█▓▒░'

function scramble(ch) {
  if (ch === ' ' || ch === '\n') return ch
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
}

export function createGlyphHeadings() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const headings = document.querySelectorAll('.section-head h2')
  const systems = []

  headings.forEach((h) => {
    const original = h.textContent
    h.setAttribute('aria-label', original.trim())
    const parts = original.split('')
    h.dataset.glyph = 'true'

    const state = {
      el: h,
      chars: parts.map((c, i) => ({ c, node: null, delay: i * 0.018 + Math.random() * 0.05 })),
      progress: 0,
      target: 0,
      visible: false,
    }

    // wrap each character in a span for independent animation
    h.textContent = ''
    state.chars.forEach((item) => {
      const span = document.createElement('span')
      span.className = 'gh-char'
      span.textContent = item.c === ' ' ? '\u00a0' : scramble(item.c)
      h.appendChild(span)
      item.node = span
    })
    systems.push(state)
  })

  if (reduced) {
    systems.forEach((s) => s.chars.forEach((it) => { it.node.textContent = it.c === ' ' ? '\u00a0' : it.c }))
    return { update() {} }
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const sys = systems.find((s) => s.el === e.target)
      if (sys) sys.target = e.isIntersecting ? 1 : 0
    })
  }, { threshold: 0.35 })
  systems.forEach((s) => io.observe(s.el))

  let last = performance.now()
  function update() {
    const now = performance.now()
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now

    systems.forEach((s) => {
      s.progress += (s.target - s.progress) * Math.min(1, dt * 4)
      s.chars.forEach((item) => {
        const local = clamp01((s.progress - item.delay) / (1 - item.delay))
        if (local > 0.92) {
          if (item.node.textContent !== (item.c === ' ' ? '\u00a0' : item.c)) {
            item.node.textContent = item.c === ' ' ? '\u00a0' : item.c
          }
          item.node.classList.remove('scrambling')
        } else if (local > 0) {
          item.node.classList.add('scrambling')
          if (Math.random() < 0.28) item.node.textContent = scramble(item.c)
        } else {
          item.node.classList.add('scrambling')
          if (Math.random() < 0.08) item.node.textContent = scramble(item.c)
        }
      })
    })
  }

  return { update }
}

function clamp01(v) { return Math.max(0, Math.min(1, v)) }
