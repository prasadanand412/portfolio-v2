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
    videoDuration: '02:00',
    videoCaption: 'Detection → backtracking → AIS ranking → forecast',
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
    video: '/videos/wellness-demo.mp4',
    videoPoster: '/videos/wellness-demo-poster.jpg',
    videoDuration: '01:46',
    videoCaption: 'Health records → symptom predictor',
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
    video: '/videos/bloodbank-demo.mp4',
    videoPoster: '/videos/bloodbank-demo-poster.jpg',
    videoDuration: '01:30',
    videoCaption: 'Sign-in → donors → inventory → requests',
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
  batchmargin: {
    no: '06',
    title: 'BatchMargin',
    subtitle: 'Find what fits. Verify the training step still agrees.',
    meta: ['2026 · v0.13.0 ON PYPI', 'Python · PyTorch · CUDA'],
    problem: 'Training jobs die hours in: out of memory at batch 64, gradients that never reach some parameters, accumulation that quietly changes the effective batch. The bugs are cheap to catch before the run and expensive after.',
    build: 'A PyTorch library and CLI for a single NVIDIA GPU. It audits gradients and optimizer updates, tunes batch sizes and DataLoader settings, and exports JSON and Markdown reports for CI. In v0.13.0, the checkpointing tuner can test which operations to save and which to recompute.',
    broke: 'In a Vision Transformer test on an RTX 5060 Laptop GPU, training without checkpointing exceeded the 2,600 MiB reserved VRAM budget. The selective policy fit and matched all 152 parameter gradients. A deliberately unstable policy failed the gradient check.',
    change: 'I’d repeat the comparison on other models and GPUs before treating the winning policy as a default. A policy only qualifies when every timed trial fits the budget and both the gradients and registered model buffers pass the audit.',
    figure: 'batchmargin',
    link: 'https://github.com/prasadanand412/batchmargin',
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
                <strong id="case-video-title">Watch the ${c.title} demo</strong>
                <small>${c.videoCaption}</small>
              </span>
              <span class="case-video-meta">${c.videoDuration} · 1080p</span>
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
            <small>Click play to expand · ${c.videoDuration} · 1080p</small>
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
    let seekGuardUntil = 0
    video?.addEventListener('seeking', () => {
      seekGuardUntil = Date.now() + 900
    })
    video?.addEventListener('pause', () => {
      // Seeking the timeline can fire a brief pause/play pair; only shrink
      // when playback is still paused shortly afterwards.
      if (Date.now() < seekGuardUntil) return
      window.setTimeout(() => {
        if (!video.paused || !videoSection.classList.contains('is-expanded')) return
        videoSection.classList.remove('is-expanded')
        videoPlayer.setAttribute('aria-hidden', 'true')
        videoOpenButton.setAttribute('aria-expanded', 'false')
        if (document.activeElement === video || document.activeElement === document.body) {
          videoOpenButton.focus()
        }
      }, 450)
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
