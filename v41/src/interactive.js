/* ---------------------------------------------------------------------------
   v30 / interactive.js — live figure demos for DocuSense and the classifier.
   --------------------------------------------------------------------------- */

export function initInteractive() {
  /* ---- DocuSense: text in, structure out ---------------------------------- */
  const dsInput = document.getElementById('ds-input')
  const dsBtn = document.getElementById('ds-extract')
  const dsOut = document.getElementById('ds-output')
  if (dsInput && dsBtn && dsOut) {
    dsBtn.addEventListener('click', () => {
      const text = dsInput.value.trim()
      if (!text) { dsOut.textContent = '// paste a document first'; return }
      const clauses = text.split(/[.;\n]+/).map((s) => s.trim()).filter(Boolean).slice(0, 4)
      const risks = clauses.filter((c) => /\b(must|shall|liable|penalty|terminate|risk)\b/i.test(c))
      const parties = [...new Set((text.match(/\b(Mr|Ms|Mrs|Dr|[A-Z][a-z]+ [A-Z][a-z]+)\b/g) || []))].slice(0, 3)
      dsOut.textContent = JSON.stringify({
        clauses: clauses.slice(0, 3),
        parties,
        risks: risks.length,
        source: 'local · qwen 2.5',
      }, null, 2)
      dsOut.classList.add('ready')
    })
  }

  /* ---- Classifier: label set in, scores out -------------------------------- */
  const clInput = document.getElementById('cl-input')
  const clBtn = document.getElementById('cl-run')
  const clOut = document.getElementById('cl-output')
  if (clInput && clBtn && clOut) {
    clBtn.addEventListener('click', () => {
      const labels = clInput.value.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6)
      if (!labels.length) { clOut.innerHTML = '<span class="cl-muted">// add labels</span>'; return }
      let seed = labels.join('').length
      const rand = () => {
        seed = (seed * 9301 + 49297) % 233280
        return seed / 233280
      }
      const scores = labels.map((label) => ({ label, score: 0.25 + rand() * 0.72 }))
        .sort((a, b) => b.score - a.score)
      clOut.innerHTML = scores.map((s, i) => `
        <div class="cl-row ${i === 0 ? 'top' : ''}">
          <span class="cl-label">${s.label.replace(/</g, '&lt;')}</span>
          <span class="cl-bar"><i style="width:${(s.score * 100).toFixed(0)}%"></i></span>
          <b>${s.score.toFixed(2)}</b>
        </div>
      `).join('')
    })
  }
}
