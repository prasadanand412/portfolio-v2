/* ---------------------------------------------------------------------------
   v30 / cases.js — five full case studies, opened from the work rail.
   --------------------------------------------------------------------------- */

const CASES = {
  oiltrace: {
    no: '01',
    title: 'OilTrace',
    subtitle: 'Finding where an oil spill came from, not just where it is.',
    meta: ['2026 · IN PROGRESS', 'PyTorch · CUDA · SAR imagery'],
    problem: 'Detection tells you a slick exists. Response teams need to know where it started — the source determines responsibility, and the drift determines who gets hit next.',
    build: 'A segmentation model on Sentinel-1 SAR tiles finds the slick. A particle-drift model then runs the environmental record backwards — wind, current, tide, and sea-surface temperature — to a predicted release point.',
    broke: 'Phase 1 was inconsistent at the extremes. Slicks below roughly 40 km² went missed; very large ones fragmented into pieces the backtrace couldn\'t reconcile. Same weights, two different failure modes.',
    change: 'Fix scale handling before adding more drift features. The physics was never the bottleneck — the representation was.',
    figure: 'oiltrace',
    link: 'https://github.com/prasadanand412/oiltrace',
  },
  docusense: {
    no: '02',
    title: 'DocuSense',
    subtitle: 'Long documents, read once and returned as data.',
    meta: ['2026 · SHIPPED', 'Python · Qwen 2.5 · Gemini'],
    problem: 'Agreements, land records and résumés are dense and repetitive. People skim them, miss clauses, and paste the same text into chat tools with no guarantee of consistent output.',
    build: 'Documents are chunked, passed through a local Qwen 2.5 model via Ollama, and returned as structured terms, clauses and risks. Gemini is a fallback. Résumés get an ATS-style score.',
    broke: 'Chunk boundaries. Split a clause in half and the model loses the subject — it would report a risk without knowing which party carried it. Tuning the prompt never fixed that.',
    change: 'Spend more time on chunk boundaries before tuning prompts. Structure the input before asking the model to structure the output.',
    figure: 'docusense',
    link: 'https://github.com/prasadanand412/DocuSense-document-extractor',
  },
  wellness: {
    no: '03',
    title: 'WellnessPlus',
    subtitle: 'Signals over time, not a single reading.',
    meta: ['2025 · LIVE', 'React · Supabase · Tailwind'],
    problem: 'A step count or heart-rate sample means very little alone. What matters is the trend and the symptoms reported alongside it.',
    build: 'A React front end logs daily signals and symptoms. Supabase handles auth and row-level-secure persistence. A lightweight model maps the history to likely conditions.',
    broke: 'Auth and row-level security took longer than the prediction code. Every tutorial made it look like a config flag; in practice it was the whole deployment.',
    change: 'Set up auth and permissions first, not last. The model was the easy part.',
    figure: 'wellness',
    link: 'https://wellnesspluss.vercel.app/',
  },
  bloodbank: {
    no: '04',
    title: 'Blood Bank Management',
    subtitle: 'The one where nothing is allowed to be approximate.',
    meta: ['2025 · SHIPPED', 'Python · SQL'],
    problem: 'Donor records, inventory and hospital requests have to agree. A wrong quantity isn\'t a bad demo — it\'s a real problem for someone waiting on blood.',
    build: 'A Python and SQL system for donor registration, inventory tracking and request routing across hospital records, with a clean admin surface.',
    broke: 'Nothing dramatic. The constraints kept it honest: schema correctness and transactional integrity forced the design to be right.',
    change: 'Nothing much. It\'s the project I\'m most quietly proud of, precisely because there was no room for cleverness.',
    figure: 'bloodbank',
    link: 'https://github.com/prasadanand412/blood-bank-management-system',
  },
  classifier: {
    no: '05',
    title: 'Zero-Shot Classifier',
    subtitle: 'A new document type should be a config change.',
    meta: ['NOW · CUBEAGE', 'bart-large-mnli · Transformers'],
    problem: 'Document categories change faster than labelled datasets can be collected. Retraining for every new type doesn\'t scale.',
    build: 'Each candidate label becomes a natural-language hypothesis. The document is the premise. bart-large-mnli scores entailment, and the highest-scoring label wins — no fine-tuning.',
    broke: 'Unknown documents. The model confidently assigns one of the known labels even when the document belongs to none of them. Testing on real out-of-distribution docs came late.',
    change: 'Test the label set on real "unknown" documents earlier. A threshold on entailment is a product decision, not a model detail.',
    figure: 'classifier',
    link: null,
  },
}

export function initCaseStudies() {
  const overlay = document.getElementById('case-overlay')
  const body = document.getElementById('case-body')
  if (!overlay || !body) return

  function open(id) {
    const c = CASES[id]
    if (!c) return
    body.innerHTML = `
      <div class="case-top">
        <span class="case-no">CASE ${c.no} / 05</span>
        <button class="case-close" type="button" aria-label="Close case study">CLOSE ✕</button>
      </div>
      <h2 class="case-title">${c.title}</h2>
      <p class="case-sub">${c.subtitle}</p>
      <div class="case-meta">${c.meta.map((m) => `<span>${m}</span>`).join('')}</div>
      <div class="case-grid">
        <section><h3>THE PROBLEM</h3><p>${c.problem}</p></section>
        <section><h3>WHAT I BUILT</h3><p>${c.build}</p></section>
        <section><h3>WHAT BROKE</h3><p>${c.broke}</p></section>
        <section><h3>WHAT I'D CHANGE</h3><p>${c.change}</p></section>
      </div>
      ${c.link ? `<a class="case-link" href="${c.link}" target="_blank" rel="noopener">VIEW SOURCE ↗</a>` : '<div class="case-link muted">INTERNAL · CUBEAGE</div>'}
    `
    overlay.hidden = false
    document.body.classList.add('case-open')
    body.querySelector('.case-close')?.focus()
  }

  function close() {
    overlay.hidden = true
    document.body.classList.remove('case-open')
  }

  document.querySelectorAll('.work-rail .work-row').forEach((row, i) => {
    row.setAttribute('tabindex', '0')
    row.setAttribute('role', 'button')
    row.dataset.case = Object.keys(CASES)[i]
    row.addEventListener('click', (e) => {
      if (e.target.closest('a')) return
      open(row.dataset.case)
    })
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); open(row.dataset.case) }
    })
  })

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('.case-close')) close()
  })
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) close()
  })
}
