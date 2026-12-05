/* v3 / stages. Each stage has a word the particle field assembles into,
   plus the real portfolio content that fades in beside it. */

export const STAGES = [
  {
    word: 'PRASAD\nANAND',
    kicker: '00 / INTRO',
    title: 'Prasad Anand.',
    lead: 'AI / ML engineer · Pune, India',
    body: `
      <p>I build <em>retrieval systems</em> and <em>document intelligence</em> — applied machine learning that leaves the notebook and actually runs.</p>
      <div class="facts-list">
        <div><span>CURRENT</span><b>ML intern @ Cubeage Technologies</b></div>
        <div><span>FOCUS</span><b>NLP · RAG · document AI</b></div>
        <div><span>OPEN TO</span><b>Remote · collaboration · research</b></div>
      </div>
      <div class="jump">
        <button data-jump="1">about ↗</button>
        <button data-jump="4">projects ↗</button>
        <button data-jump="5">contact ↗</button>
      </div>
    `,
    facts: ['ML INTERN @ CUBEAGE', 'PUNE · IST', 'NLP · RAG · DOC AI'],
  },
  {
    word: 'ABOUT\nME',
    kicker: '01 / ABOUT',
    title: 'A short readme.',
    lead: 'Where I come from and what I optimise for.',
    body: `
      <p>I'm a computer engineering student and software intern in Pune, working where <em>applied machine learning</em> meets pragmatic backend systems.</p>
      <p>My work sits between two disciplines: training and evaluating transformer-based NLP models — zero-shot document classification with NLI — and the unglamorous plumbing that makes them useful: ETL, PostgreSQL schemas, Vercel and Supabase deployments. Python is where I think; C++ is where I measure.</p>
      <div class="facts-list">
        <div><span>BASE</span><b>Pune, Maharashtra · IST</b></div>
        <div><span>INTERNSHIPS</span><b>02 completed · 01 active</b></div>
      </div>
    `,
    facts: ['COMPUTER ENGINEERING', 'PYTHON → THINK', 'C++ → MEASURE'],
  },
  {
    word: 'TOOLKIT',
    kicker: '02 / SKILLS',
    title: 'Working toolkit.',
    lead: 'Ordered by comfort and time under the hood.',
    body: `
      <div class="group"><span>01 / DAILY DRIVER</span><div class="chips"><i>Python</i><i>C / C++</i><i>NumPy</i><i>PostgreSQL</i><i>Git</i><i>Linux</i></div></div>
      <div class="group"><span>02 / COMFORTABLE</span><div class="chips"><i>NLP · Transformers</i><i>PyTorch</i><i>scikit-learn</i><i>JavaScript</i><i>React</i><i>Supabase</i></div></div>
      <div class="group"><span>03 / EXPLORING</span><div class="chips"><i>RAG · vector search</i><i>Ollama · Qwen 2.5</i><i>Gemini API</i><i>Docker</i><i>FastAPI</i><i>Rust</i></div></div>
      <div class="group"><span>04 / FOUNDATIONS</span><div class="chips"><i>Data structures</i><i>Graph algorithms</i><i>Linear algebra</i><i>Probability</i></div></div>
    `,
    facts: ['31 TOOLS', '4 TIERS', 'SORTED BY COMFORT'],
  },
  {
    word: 'WHERE I\nSHIPPED',
    kicker: '03 / EXPERIENCE',
    title: "Where I've shipped.",
    lead: 'Three internships · one active.',
    body: `
      <div class="entry"><span>JUN 2026 — PRESENT</span><b>ML Intern · Cubeage Technologies</b><p>Zero-shot document analyzer on bart-large-mnli; NLP and RAG systems.</p></div>
      <div class="entry"><span>JAN — FEB 2026</span><b>Software Intern, AI/ML · Tantrata Digital</b><p>Feature extraction, evaluation harnesses and internal Python tooling.</p></div>
      <div class="entry"><span>JUN — JUL 2025</span><b>Data Intern · Greenfinch Digital</b><p>Data cleaning, process modelling and prototype dashboards.</p></div>
    `,
    facts: ['CUBEAGE', 'TANTRATA', 'GREENFINCH'],
  },
  {
    word: 'SELECTED\nWORK',
    kicker: '04 / PROJECTS',
    title: 'Selected works.',
    lead: 'Five things that show how I think.',
    body: `
      <div class="entry"><span>01 / ML · SYSTEMS</span><b>OilTrace</b><p>Spill detection in SAR imagery with drift backtraced to the source.</p><a href="https://github.com/prasadanand412/oiltrace" target="_blank" rel="noopener">github ↗</a></div>
      <div class="entry"><span>02 / NLP</span><b>DocuSense</b><p>Long-form documents to structured clauses, terms and risks.</p><a href="https://github.com/prasadanand412/DocuSense-document-extractor" target="_blank" rel="noopener">github ↗</a></div>
      <div class="entry"><span>03 / WEB · ML</span><b>WellnessPlus</b><p>Health signals over time plus symptom-based prediction.</p><a href="https://wellnesspluss.vercel.app/" target="_blank" rel="noopener">live ↗</a></div>
      <div class="entry"><span>04 / SYSTEMS</span><b>Blood Bank Management</b><p>Donor registry, inventory and request routing in Python + SQL.</p><a href="https://github.com/prasadanand412/blood-bank-management-system" target="_blank" rel="noopener">github ↗</a></div>
      <div class="entry"><span>05 / NLP</span><b>Zero-Shot Classifier</b><p>NLI entailment labels documents without retraining.</p></div>
    `,
    facts: ['OILTRACE', 'DOCUSENSE', 'WELLNESSPLUS'],
  },
  {
    word: "LET'S\nCONNECT",
    kicker: '05 / CONTACT',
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
      <div class="facts-list"><div><span>LAST COMMIT</span><b id="v3-commit">—</b></div><div><span>LOCAL TIME</span><b id="v3-clock">--:--:-- IST</b></div></div>
    `,
    facts: ['EMAIL ME', 'REMOTE · COLLAB', 'PUNE · IST'],
  },
]
