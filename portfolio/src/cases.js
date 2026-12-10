/* ---------------------------------------------------------------------------
   v30 / cases.js — five full case studies, opened from the work rail.
   --------------------------------------------------------------------------- */

const CASES = {
  oiltrace: {
    no: '01',
    title: 'OilTrace',
    subtitle: 'Finding where an oil spill came from, not just where it is.',
    meta: ['2026 · COMPLETED', 'PyTorch · CUDA · SAR imagery'],
    problem: 'Detection tells you a slick exists. Response teams need to know where it started — the source determines responsibility, and the drift determines who gets hit next.',
    build: 'A segmentation model on Sentinel-1 SAR tiles finds the slick. A particle-drift model then runs the environmental record backwards — wind, current, tide, and sea-surface temperature — to a predicted release point.',
    broke: 'Phase 1 was inconsistent at the extremes. Slicks below roughly 40 km² went missed; very large ones fragmented into pieces the backtrace couldn\'t reconcile. Same weights, two different failure modes.',
    change: 'Fix scale handling before adding more drift features. The physics was never the bottleneck — the representation was.',
    figure: 'oiltrace',
    video: '/videos/oiltrace-demo.mp4',
    videoPoster: '/videos/oiltrace-demo-poster.jpg',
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
    meta: ['2026 · CUBEAGE INTERNSHIP', 'bart-large-mnli · Transformers'],
    problem: 'Document categories change faster than labelled datasets can be collected. Retraining for every new type doesn\'t scale.',
    build: 'Each candidate label becomes a natural-language hypothesis. The document is the premise. bart-large-mnli scores entailment, and the highest-scoring label wins — no fine-tuning.',
    broke: 'Unknown documents. The model confidently assigns one of the known labels even when the document belongs to none of them. Testing on real out-of-distribution docs came late.',
    change: 'Test the label set on real "unknown" documents earlier. A threshold on entailment is a product decision, not a model detail.',
    figure: 'classifier',
    link: null,
  },
  medvision: {
    no: '06',
    title: 'MedVision AI',
    subtitle: 'A teaching lab for exploring medical ML cases.',
    meta: ['IN DEVELOPMENT', 'Next.js · React · TypeScript · FastAPI'],
    problem: 'Learners need a clear way to inspect medical ML cases and understand the distinction between an input, a model prediction and a reference.',
    build: 'A case hub and four modules for ECG, dental images, MRI and oral images. The current development cases use synthetic fixtures, with a versioned manifest for case data.',
    broke: 'Real case assets and model outputs depend on the training handoff. The current cases are synthetic development fixtures.',
    change: 'Continue integrating the case viewers and verified model handoffs as the project develops.',
    link: 'https://github.com/prasadanand412/medvision-ai',
  },

}

export function initCaseStudies() {
  const overlay = document.getElementById('case-overlay')
  const body = document.getElementById('case-body')
  if (!overlay || !body) return

  let previousFocus = null

  function open(id, trigger) {
    const c = CASES[id]
    if (!c) return
    previousFocus = trigger
    body.innerHTML = `
      <div class="case-top">
        <span class="case-no">CASE ${c.no} / 06</span>
        <button class="case-close" type="button" aria-label="Close case study">CLOSE ✕</button>
      </div>
      <h2 class="case-title" id="case-title">${c.title}</h2>
      <p class="case-sub">${c.subtitle}</p>
      <div class="case-meta"><span>${c.meta[0]}</span><span>TECH STACK · ${c.meta[1]}</span></div>
      ${c.video ? `
      <section class="case-video" aria-labelledby="case-video-title">
        <div class="case-video-layout">
          <div class="case-video-stage">
            <button class="case-video-cover" type="button" data-video-open aria-haspopup="true" aria-expanded="false" style="background-image:url('${c.videoPoster}')">
              <span class="case-video-play" aria-hidden="true">▶</span>
              <span class="case-video-copy">
                <strong id="case-video-title">Watch the OilTrace demo</strong>
                <small>Detection → backtracking → AIS ranking → forecast</small>
              </span>
              <span class="case-video-meta">02:00 · 1080p</span>
            </button>
            <div class="case-video-player" aria-hidden="true">
              <video controls playsinline preload="metadata" poster="${c.videoPoster}">
                <source src="${c.video}" type="video/mp4">
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
          <div class="case-video-hint" aria-hidden="true">
            <span>DEMO VIDEO</span>
            <strong>Watch the walkthrough</strong>
            <p>Detection, backtracking, vessel ranking and forecasting in two minutes.</p>
            <small>Click play to expand · 02:00 · 1080p</small>
          </div>
        </div>
        <div class="case-video-actions">
          <button class="case-video-close" type="button" data-video-close>CLOSE PLAYER</button>
          <a href="${c.video}" target="_blank" rel="noopener">OPEN MP4 ↗</a>
        </div>
      </section>` : ''}
      <div class="case-grid">
        <section><h3>THE PROBLEM</h3><p>${c.problem}</p></section>
        <section><h3>WHAT I BUILT</h3><p>${c.build}</p></section>
        <section><h3>WHAT BROKE</h3><p>${c.broke}</p></section>
        <section><h3>WHAT I'D CHANGE</h3><p>${c.change}</p></section>
      </div>
      ${c.link ? `<a class="case-link" href="${c.link}" target="_blank" rel="noopener">VIEW SOURCE ↗</a>` : '<div class="case-link muted">INTERNAL · CUBEAGE</div>'}
    `
    const videoSection = body.querySelector('.case-video')
    const videoOpenButton = body.querySelector('[data-video-open]')
    const videoPlayer = body.querySelector('.case-video-player')
    const video = videoPlayer?.querySelector('video')
    videoOpenButton?.addEventListener('click', () => {
      if (!videoSection || !videoPlayer || !video) return
      videoSection.classList.add('is-expanded')
      videoPlayer.setAttribute('aria-hidden', 'false')
      videoOpenButton.setAttribute('aria-expanded', 'true')
      video.play().catch(() => {})
      window.setTimeout(() => video.focus(), 680)
    })
    video.addEventListener('pause', () => {
      if (!videoSection.classList.contains('is-expanded')) return
      videoSection.classList.remove('is-expanded')
      videoPlayer.setAttribute('aria-hidden', 'true')
      videoOpenButton.setAttribute('aria-expanded', 'false')
      videoOpenButton.focus()
    })
    body.querySelector('[data-video-close]')?.addEventListener('click', () => {
      if (!videoSection || !videoPlayer || !video) return
      video.pause()
      videoSection.classList.remove('is-expanded')
      videoPlayer.setAttribute('aria-hidden', 'true')
      videoOpenButton.setAttribute('aria-expanded', 'false')
      videoOpenButton.focus()
    })
    overlay.showModal()
    overlay.scrollTop = 0
    document.body.classList.add('case-open')
    body.querySelector('.case-close')?.focus({ preventScroll: true })
  }

  function close() {
    overlay.close()
  }

  document.querySelectorAll('.ml-card').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('a, button, input, .chart-control')) return
      open(card.dataset.card, card)
    })
    card.addEventListener('keydown', (event) => {
      if (event.target !== card || !['Enter', ' '].includes(event.key)) return
      event.preventDefault()
      open(card.dataset.card, card)
    })
  })

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay || event.target.closest('.case-close')) close()
  })
  overlay.addEventListener('close', () => {
    document.body.classList.remove('case-open')
    previousFocus?.focus()
  })
}
