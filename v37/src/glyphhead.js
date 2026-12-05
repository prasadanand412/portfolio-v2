/* ---------------------------------------------------------------------------
   v32 / glyphhead.js — elegant letter-by-letter heading reveal.
   No block glyphs, no scrambling. Each letter simply rises into place in the
   serif face, one after another, when the heading enters view.
   --------------------------------------------------------------------------- */

export function createGlyphHeadings() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  document.querySelectorAll('.section-head h2').forEach((h) => {
    const original = h.textContent
    h.setAttribute('aria-label', original.trim())
    h.dataset.heading = 'true'
    h.textContent = ''

    original.split('').forEach((c, i) => {
      const span = document.createElement('span')
      span.className = 'head-char'
      span.style.setProperty('--delay', `${i * 42}ms`)
      span.textContent = c === ' ' ? '\u00a0' : c
      h.appendChild(span)
    })
  })

  if (reduced || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.section-head h2').forEach((h) => h.classList.add('revealed'))
    return { update() {} }
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed')
        io.unobserve(e.target)
      }
    })
  }, { threshold: 0.25 })

  document.querySelectorAll('.section-head h2').forEach((h) => io.observe(h))
  return { update() {} }
}
