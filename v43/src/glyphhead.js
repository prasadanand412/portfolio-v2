/* ---------------------------------------------------------------------------
   v26 / glyphhead.js — headings unveil one character at a time.
   Each character is wrapped in a span. A CSS pseudo-element holds a random
   glyph; when the heading enters view, a class triggers a staggered CSS
   animation that fades the glyph out and the real letter in, left to right.
   CSS drives the timing so it stays smooth even if JS frames are throttled.
   --------------------------------------------------------------------------- */

const GLYPHS = '█▓▒░'
const randGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]

export function createGlyphHeadings() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  document.querySelectorAll('.section-head h2').forEach((h) => {
    const original = h.textContent
    h.setAttribute('aria-label', original.trim())
    h.dataset.glyph = 'true'

    h.textContent = ''
    original.split('').forEach((c, i) => {
      const span = document.createElement('span')
      span.className = 'gh-char'
      span.style.setProperty('--delay', `${i * 50}ms`)
      span.style.setProperty('--glyph', `"${c === ' ' ? '' : randGlyph()}"`)
      span.textContent = c === ' ' ? '\u00a0' : c
      h.appendChild(span)
    })
  })

  if (reduced || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.section-head h2').forEach((h) => h.classList.add('resolved'))
    return { update() {} }
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add('resolving')
      else e.target.classList.remove('resolving')
    })
  }, { threshold: 0.25 })

  document.querySelectorAll('.section-head h2').forEach((h) => io.observe(h))
  return { update() {} }
}
