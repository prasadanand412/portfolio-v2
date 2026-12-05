/* v4 / the query set. Choosing a query runs a miniature RAG pipeline in 3D;
   the "grounded answer" is the real portfolio content for that topic. */

export const QUERIES = [
  {
    id: 'about',
    chip: 'who is prasad?',
    query: 'Tell me about Prasad Anand',
    docs: [
      { label: 'bio.md', score: 0.94 },
      { label: 'profile.json', score: 0.78 },
      { label: 'notes.txt', score: 0.61 },
    ],
    answer: {
      kicker: 'GROUNDED ANSWER / 01',
      title: 'A short readme.',
      lead: 'Sources: bio.md · profile.json · notes.txt',
      body: `
        <p>Computer engineering student and software intern in <em>Pune, India</em>, working where applied machine learning meets pragmatic backend systems.</p>
        <p>Transformer-based NLP, zero-shot document classification with NLI models, and the evaluation harnesses that tell you whether it works. Retrieval is the newer ground. On the other side: ETL, PostgreSQL schemas, Vercel and Supabase deployments.</p>
        <div class="facts"><div><span>CURRENT</span><b>ML intern @ Cubeage Technologies</b></div><div><span>FOCUS</span><b>NLP · RAG · document AI</b></div><div><span>OPEN TO</span><b>Remote · collaboration · research</b></div></div>
      `,
    },
  },
  {
    id: 'skills',
    chip: 'which models & tools?',
    query: 'What does Prasad work with?',
    docs: [
      { label: 'stack.yaml', score: 0.96 },
      { label: 'experiments.csv', score: 0.73 },
      { label: 'toolkit.md', score: 0.67 },
    ],
    answer: {
      kicker: 'GROUNDED ANSWER / 02',
      title: 'Working toolkit.',
      lead: 'Sources: stack.yaml · experiments.csv · toolkit.md',
      body: `
        <div class="group"><span>01 / DAILY DRIVER</span><div class="chips"><i>Python</i><i>C / C++</i><i>NumPy</i><i>PostgreSQL</i><i>Git</i><i>Linux</i></div></div>
        <div class="group"><span>02 / COMFORTABLE</span><div class="chips"><i>NLP · spaCy · Transformers</i><i>PyTorch</i><i>scikit-learn</i><i>JavaScript · React</i><i>Supabase</i></div></div>
        <div class="group"><span>03 / EXPLORING</span><div class="chips"><i>RAG · embeddings · vector search</i><i>Ollama · Qwen 2.5</i><i>Gemini API</i><i>Docker · FastAPI · Rust</i></div></div>
        <div class="group"><span>04 / FOUNDATIONS</span><div class="chips"><i>Data structures</i><i>Graph algorithms</i><i>Linear algebra</i><i>Probability</i></div></div>
      `,
    },
  },
  {
    id: 'experience',
    chip: 'where has he worked?',
    query: 'Summarise Prasad’s experience',
    docs: [
      { label: 'resume.pdf', score: 0.97 },
      { label: 'timeline.json', score: 0.82 },
      { label: 'roles.md', score: 0.58 },
    ],
    answer: {
      kicker: 'GROUNDED ANSWER / 03',
      title: "Where I've shipped.",
      lead: 'Sources: resume.pdf · timeline.json · roles.md',
      body: `
        <div class="entry"><span>JUN 2026 — PRESENT</span><b>ML Intern · Cubeage Technologies</b><p>Zero-shot document analyzer on bart-large-mnli; NLP and RAG systems.</p></div>
        <div class="entry"><span>JAN — FEB 2026</span><b>Software Intern, AI/ML · Tantrata Digital</b><p>Feature extraction, evaluation harnesses and internal Python tooling.</p></div>
        <div class="entry"><span>JUN — JUL 2025</span><b>Data Intern · Greenfinch Digital</b><p>Data cleaning, process modelling and prototype dashboards.</p></div>
      `,
    },
  },
  {
    id: 'projects',
    chip: 'show selected work',
    query: 'What projects has Prasad built?',
    docs: [
      { label: 'oiltrace/README.md', score: 0.95 },
      { label: 'docusense/README.md', score: 0.91 },
      { label: 'projects/index.json', score: 0.86 },
    ],
    answer: {
      kicker: 'GROUNDED ANSWER / 04',
      title: 'Selected works.',
      lead: 'Sources: oiltrace/README.md · docusense/README.md · projects/index.json',
      body: `
        <div class="entry"><span>01 / ML · SYSTEMS</span><b>OilTrace</b><p>Detects oil spills in SAR satellite imagery and backtraces drift to the source using wind, current, tide and SST.</p><a href="https://github.com/prasadanand412/oiltrace" target="_blank" rel="noopener">github ↗</a></div>
        <div class="entry"><span>02 / NLP</span><b>DocuSense</b><p>Long-form documents to structured clauses, terms and risks. Local LLMs via Ollama, Gemini fallback.</p><a href="https://github.com/prasadanand412/DocuSense-document-extractor" target="_blank" rel="noopener">github ↗</a></div>
        <div class="entry"><span>03 / WEB · ML</span><b>WellnessPlus</b><p>Health signals over time plus symptom-based prediction. React + Supabase.</p><a href="https://wellnesspluss.vercel.app/" target="_blank" rel="noopener">live ↗</a></div>
        <div class="entry"><span>04 / SYSTEMS</span><b>Blood Bank Management</b><p>Donor registry, inventory and request routing in Python + SQL.</p><a href="https://github.com/prasadanand412/blood-bank-management-system" target="_blank" rel="noopener">github ↗</a></div>
        <div class="entry"><span>05 / NLP</span><b>Zero-Shot Classifier</b><p>NLI entailment head labels documents without retraining — current work at Cubeage.</p></div>
      `,
    },
  },
  {
    id: 'contact',
    chip: 'how can i reach him?',
    query: 'Find Prasad’s contact details',
    docs: [
      { label: 'contactCard.vcf', score: 0.98 },
      { label: 'links.json', score: 0.84 },
      { label: 'resume.pdf', score: 0.63 },
    ],
    answer: {
      kicker: 'GROUNDED ANSWER / 05',
      title: 'Open a connection.',
      lead: 'Sources: contactCard.vcf · links.json · resume.pdf',
      body: `
        <div class="links">
          <a href="mailto:prasadanand412@gmail.com"><span>EMAIL</span><b>prasadanand412@gmail.com</b><i>↗</i></a>
          <a href="https://www.linkedin.com/in/prasad-anand/" target="_blank" rel="noopener"><span>LINKEDIN</span><b>/in/prasad-anand</b><i>↗</i></a>
          <a href="https://github.com/prasadanand412" target="_blank" rel="noopener"><span>GITHUB</span><b>/prasadanand412</b><i>↗</i></a>
          <a href="https://leetcode.com/u/Prasad_Anand/" target="_blank" rel="noopener"><span>LEETCODE</span><b>/u/Prasad_Anand</b><i>↗</i></a>
          <a href="https://codeforces.com/profile/AArray" target="_blank" rel="noopener"><span>CODEFORCES</span><b>/AArray</b><i>↗</i></a>
          <a href="/prasad-anand-resume.pdf" target="_blank" rel="noopener"><span>RÉSUMÉ</span><b>download PDF</b><i>↓</i></a>
        </div>
        <div class="facts"><div><span>LAST COMMIT</span><b id="v4-commit">—</b></div><div><span>LOCAL TIME</span><b id="v4-clock">--:--:-- IST</b></div></div>
      `,
    },
  },
]
