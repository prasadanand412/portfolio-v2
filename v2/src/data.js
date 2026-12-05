/* Content for v2. Node ids/labels/parents are shared by the scene and the
   specimen cards so both always agree on which object is which. The tabletop
   positions and shapes live in scene.js. */

export const NODES = [
  { id: 'core', label: 'ROOT', type: 'core', pos: [0, 0, 0], size: 0.62, rail: '00 · root' },

  { id: 'about', label: 'ABOUT', type: 'category', pos: [-4.4, 1.9, 0.8], size: 0.42, rail: '01 · about' },
  { id: 'skills', label: 'SKILLS', type: 'category', pos: [4.3, 1.8, -1.0], size: 0.42, rail: '02 · skills' },
  { id: 'experience', label: 'EXPERIENCE', type: 'category', pos: [-3.8, -2.4, -1.2], size: 0.42, rail: '03 · experience' },
  { id: 'projects', label: 'PROJECTS', type: 'category', pos: [4.0, -2.1, 1.0], size: 0.42, rail: '04 · projects' },
  { id: 'contact', label: 'CONTACT', type: 'category', pos: [0.2, 4.2, -1.4], size: 0.42, rail: '05 · contact' },
  { id: 'now', label: 'NOW', type: 'live', pos: [0, -4.2, 1.4], size: 0.4, rail: '06 · live signal' },

  { id: 'p1', label: 'OILTRACE', type: 'project', parent: 'projects', pos: [6.4, -1.0, 1.8], size: 0.26 },
  { id: 'p2', label: 'DOCUSENSE', type: 'project', parent: 'projects', pos: [5.9, -3.7, 0.2], size: 0.26 },
  { id: 'p3', label: 'WELLNESSPLUS', type: 'project', parent: 'projects', pos: [3.4, -3.9, 2.6], size: 0.26 },
  { id: 'p4', label: 'BLOOD BANK', type: 'project', parent: 'projects', pos: [2.4, -0.7, 2.3], size: 0.26 },
  { id: 'p5', label: 'CLASSIFIER', type: 'project', parent: 'projects', pos: [6.9, -2.6, -0.8], size: 0.26 },

  { id: 'e1', label: 'CUBEAGE', type: 'role', parent: 'experience', pos: [-6.4, -1.3, -1.8], size: 0.26 },
  { id: 'e2', label: 'TANTRATA', type: 'role', parent: 'experience', pos: [-5.7, -4.2, -0.3], size: 0.26 },
  { id: 'e3', label: 'GREENFINCH', type: 'role', parent: 'experience', pos: [-2.2, -4.6, -2.1], size: 0.26 },
]

export const EDGES = [
  ['core', 'about'], ['core', 'skills'], ['core', 'experience'],
  ['core', 'projects'], ['core', 'contact'], ['core', 'now'],
  ['projects', 'p1'], ['projects', 'p2'], ['projects', 'p3'], ['projects', 'p4'], ['projects', 'p5'],
  ['experience', 'e1'], ['experience', 'e2'], ['experience', 'e3'],
]

const chip = (text, cls = '') => `<span class="chip ${cls}">${text}</span>`
const row = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`
const para = (text) => `<p>${text}</p>`

export const DOSSIER = {
  core: {
    kicker: 'ROOT NODE / 00',
    title: 'Prasad Anand',
    lead: 'AI / ML engineer · Pune, India',
    body: `
      ${para('I build retrieval systems and document intelligence — applied machine learning that leaves the notebook and actually runs.')}
      ${row('CURRENT', 'ML intern @ Cubeage Technologies')}
      ${row('FOCUS', 'NLP · RAG · document AI')}
      ${row('OPEN TO', 'Remote · collaboration · research')}
      ${row('BASE', 'Pune, Maharashtra · IST')}
      <div class="jump">
        <button data-jump="about">about ↗</button>
        <button data-jump="projects">projects ↗</button>
        <button data-jump="contact">contact ↗</button>
      </div>
    `,
  },

  about: {
    kicker: 'NODE 01 / ABOUT',
    title: 'A short readme.',
    lead: 'Where I come from and what I optimise for.',
    body: `
      ${para("I'm a computer engineering student and software intern in Pune, working where <em>applied machine learning</em> meets pragmatic backend systems.")}
      ${para('My work sits between two disciplines. On one side: training and evaluating models — currently transformer-based NLP, zero-shot document classification with NLI models, and the evaluation harnesses that tell you whether it actually works. Retrieval is the newer ground I am working through.')}
      ${para('On the other: the unglamorous plumbing that makes any of it useful — ETL, schema design in PostgreSQL, deployment on Vercel and Supabase. Python is where I think; C++ is where I measure.')}
      ${row('LOCATION', 'Pune, IN · IST')}
      ${row('FOCUS', 'NLP · RAG · document AI')}
    `,
  },

  skills: {
    kicker: 'NODE 02 / TOOLKIT',
    title: 'Working toolkit.',
    lead: 'Ordered by comfort and time under the hood.',
    body: `
      <div class="group"><span>01 / DAILY DRIVER</span><div class="chips">${chip('Python', 'hot')}${chip('C / C++', 'hot')}${chip('NumPy', 'hot')}${chip('PostgreSQL', 'hot')}${chip('Git', 'hot')}${chip('Linux shell', 'hot')}</div></div>
      <div class="group"><span>02 / COMFORTABLE</span><div class="chips">${chip('NLP · spaCy · Transformers')}${chip('PyTorch')}${chip('TensorFlow / Keras')}${chip('scikit-learn')}${chip('Pandas')}${chip('JavaScript · ES2022')}${chip('React')}${chip('Supabase')}</div></div>
      <div class="group"><span>03 / EXPLORING</span><div class="chips">${chip('RAG · vector search', 'dim')}${chip('Local LLMs · Ollama', 'dim')}${chip('Gemini API', 'dim')}${chip('CUDA basics', 'dim')}${chip('Docker', 'dim')}${chip('FastAPI', 'dim')}${chip('Rust', 'dim')}</div></div>
      <div class="group"><span>04 / FOUNDATIONS</span><div class="chips">${chip('Data structures & algorithms', 'dim')}${chip('Graph algorithms', 'dim')}${chip('Linear algebra', 'dim')}${chip('Probability & statistics', 'dim')}</div></div>
    `,
  },

  experience: {
    kicker: 'NODE 03 / TIMELINE',
    title: "Where I've shipped.",
    lead: 'Three internships · one active · reverse chronological.',
    body: `
      <div class="entry"><span>JUN 2026 — PRESENT</span><b>ML Intern · Cubeage Technologies</b>${para('Building NLP and RAG systems — a zero-shot document analyzer on bart-large-mnli.')}<button data-jump="e1">open node ↗</button></div>
      <div class="entry"><span>JAN — FEB 2026</span><b>Software Intern, AI/ML · Tantrata Digital</b>${para('Feature-extraction pipelines, evaluation harnesses and internal Python tooling.')}<button data-jump="e2">open node ↗</button></div>
      <div class="entry"><span>JUN — JUL 2025</span><b>Data Intern · Greenfinch Digital</b>${para('Data cleaning, business-process modelling and prototype dashboards.')}<button data-jump="e3">open node ↗</button></div>
    `,
  },

  projects: {
    kicker: 'NODE 04 / SELECTED WORK',
    title: 'Selected works.',
    lead: 'Five nodes spanning ML, systems and the web.',
    body: `
      <div class="entry"><span>01 / ML · SYSTEMS</span><b>OilTrace — spill origin tracer</b>${para('Detects spills in satellite imagery and backtraces drift to the source.')}<button data-jump="p1">open node ↗</button></div>
      <div class="entry"><span>02 / NLP</span><b>DocuSense — document extractor</b>${para('Long-form documents to structured clauses, terms and risks.')}<button data-jump="p2">open node ↗</button></div>
      <div class="entry"><span>03 / WEB · ML</span><b>WellnessPlus — health tracker</b>${para('Health signals over time plus symptom-based prediction.')}<button data-jump="p3">open node ↗</button></div>
      <div class="entry"><span>04 / SYSTEMS</span><b>Blood Bank Management</b>${para('Donor registry, inventory and request routing in Python + SQL.')}<button data-jump="p4">open node ↗</button></div>
      <div class="entry"><span>05 / NLP</span><b>Zero-Shot Document Classifier</b>${para('NLI entailment head labels documents without retraining.')}<button data-jump="p5">open node ↗</button></div>
    `,
  },

  contact: {
    kicker: 'NODE 05 / UPLINK',
    title: 'Open a connection.',
    lead: 'Available for remote collaborations and internships.',
    body: `
      <div class="links">
        <a href="mailto:prasadanand412@gmail.com"><span>EMAIL</span><b>prasadanand412@gmail.com</b><i>↗</i></a>
        <a href="https://www.linkedin.com/in/prasad-anand/" target="_blank" rel="noopener"><span>LINKEDIN</span><b>/in/prasad-anand</b><i>↗</i></a>
        <a href="https://github.com/prasadanand412" target="_blank" rel="noopener"><span>GITHUB</span><b>/prasadanand412</b><i>↗</i></a>
        <a href="https://leetcode.com/u/Prasad_Anand/" target="_blank" rel="noopener"><span>LEETCODE</span><b>/u/Prasad_Anand</b><i>↗</i></a>
        <a href="https://codeforces.com/profile/AArray" target="_blank" rel="noopener"><span>CODEFORCES</span><b>/AArray</b><i>↗</i></a>
        <a href="/prasad-anand-resume.pdf" target="_blank" rel="noopener"><span>RÉSUMÉ</span><b>download PDF</b><i>↓</i></a>
      </div>
    `,
  },

  now: {
    kicker: 'NODE 06 / LIVE SIGNAL',
    title: 'Current state.',
    lead: 'Pulled from public signals — no manual edits.',
    body: `
      ${row('LAST COMMIT', '<span id="v2-commit">—</span>')}
      ${row('FOCUS', 'NLP · RAG · document AI')}
      ${row('ROLE', 'ML intern · Cubeage Technologies')}
      ${row('LOCAL TIME', '<span id="v2-clock">--:--:-- IST</span>')}
      ${para('A commit to any public repository refreshes the stamp on load, on tab focus, and every five minutes while the page stays open.')}
    `,
  },

  p1: {
    kicker: 'PROJECT 01 / ML · SYSTEMS',
    title: 'OilTrace',
    lead: 'Satellite-based spill origin tracer · in development',
    body: `
      ${para('Feed it a satellite image and it finds an oil spill, then backtraces the drift to its likely source using particle physics — wind, current, tide and sea-surface temperature.')}
      ${row('STACK', 'PyTorch · CUDA · SAR imagery')}
      ${row('STATUS', 'In development · SIH')}
      <div class="external"><a href="https://github.com/prasadanand412/oiltrace" target="_blank" rel="noopener">github ↗</a></div>
    `,
  },
  p2: {
    kicker: 'PROJECT 02 / NLP',
    title: 'DocuSense',
    lead: 'Document extractor · shipped · hackathon',
    body: `
      ${para('Reads long-form documents — agreements, land records, résumés — and returns important terms, clauses and risks as structured data. For résumés it produces an ATS-style score. Runs on local LLMs (Qwen 2.5 via Ollama) with Gemini as a fallback.')}
      ${row('STACK', 'Python · Qwen 2.5 · Gemini · Ollama')}
      <div class="external"><a href="https://github.com/prasadanand412/DocuSense-document-extractor" target="_blank" rel="noopener">github ↗</a></div>
    `,
  },
  p3: {
    kicker: 'PROJECT 03 / WEB · ML',
    title: 'WellnessPlus',
    lead: 'Health tracker · live',
    body: `
      ${para('Tracks day-to-day signals like steps and vitals, surfaces insights over time, and analyses reported symptoms to predict likely conditions. React front end with Supabase auth and row-level-secure persistence.')}
      ${row('STACK', 'React · Supabase · Tailwind')}
      <div class="external">
        <a href="https://wellnesspluss.vercel.app/" target="_blank" rel="noopener">live ↗</a>
        <a href="https://github.com/prasadanand412/wellnesspluss" target="_blank" rel="noopener">github ↗</a>
      </div>
    `,
  },
  p4: {
    kicker: 'PROJECT 04 / SYSTEMS',
    title: 'Blood Bank Management',
    lead: 'Data systems · shipped',
    body: `
      ${para('Python + SQL system for donor registration, inventory tracking and request routing across hospital records. Focus on schema correctness, transactional integrity and a clean admin surface.')}
      ${row('STACK', 'Python · SQL')}
      <div class="external"><a href="https://github.com/prasadanand412/blood-bank-management-system" target="_blank" rel="noopener">github ↗</a></div>
    `,
  },
  p5: {
    kicker: 'PROJECT 05 / NLP',
    title: 'Zero-Shot Classifier',
    lead: 'Document Analyzer · in development · Cubeage',
    body: `
      ${para('Labels documents by type — contracts, notices, invoices, identity records — by turning each candidate label into a hypothesis and scoring it against the document with bart-large-mnli’s entailment head. Adding a new type means editing a label set, not retraining.')}
      ${row('STACK', 'Python · bart-large-mnli · Transformers · PyTorch')}
      ${row('STATUS', 'Internal · Cubeage Technologies')}
    `,
  },

  e1: {
    kicker: 'ROLE 01 / JUN 2026 — PRESENT',
    title: 'ML Intern',
    lead: 'Cubeage Technologies Pvt. Ltd.',
    body: `
      ${para('Building NLP and RAG systems. Developing a document analyzer and classifier on bart-large-mnli — zero-shot inference to label document types without task-specific training data.')}
      ${row('TAGS', 'python · nlp · rag · transformers')}
      <div class="jump"><button data-jump="p5">related project ↗</button></div>
    `,
  },
  e2: {
    kicker: 'ROLE 02 / JAN — FEB 2026',
    title: 'Software Intern, AI/ML',
    lead: 'Tantrata Digital Solutions Pvt. Ltd.',
    body: `
      ${para('Specialised software cycles focused on data-driven logic inside AI/ML workflows: feature-extraction pipelines, model evaluation harnesses and internal tooling in Python.')}
      ${row('TAGS', 'python · numpy · pandas · model eval')}
    `,
  },
  e3: {
    kicker: 'ROLE 03 / JUN — JUL 2025',
    title: 'Data Intern',
    lead: 'Greenfinch Digital Business Solutions Pvt. Ltd.',
    body: `
      ${para('Digital-transformation projects — data cleaning, business-process modelling and prototype dashboards. Focused summer program.')}
      ${row('TAGS', 'sql · dashboards · data modelling')}
    `,
  },
}

export const NODE_BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]))
