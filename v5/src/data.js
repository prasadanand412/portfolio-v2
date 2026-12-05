/* v5 / chapters. Human voice, real content, no "system" language. */

export const CHAPTERS = [
  {
    id: 'about',
    tab: 'about me',
    title: 'A short readme.',
    kicker: 'CHAPTER ONE',
    intro: 'Computer engineering student, ML intern, and someone who likes finishing the boring parts properly.',
    body: `
      <p>I'm Prasad, based in Pune. I work where <em>applied machine learning</em> meets the unglamorous plumbing that makes it useful.</p>
      <p>These days that means transformer-based NLP: zero-shot document classification with NLI models, retrieval pipelines, and the evaluation harnesses that tell you whether any of it actually works. Earlier it meant feature-extraction pipelines, dashboards, and a lot of SQL.</p>
      <p>Python is where I think. C++ is where I measure. I care about the part after the demo — schemas, deployments, and whether the thing is still correct on a Tuesday morning.</p>
    `,
    facts: ['Pune, India', 'ML intern @ Cubeage', 'Open to remote + collaboration'],
  },
  {
    id: 'skills',
    tab: 'the toolkit',
    title: 'Things I reach for.',
    kicker: 'CHAPTER TWO',
    intro: 'A small, well-worn toolkit — ordered by how often I actually use it.',
    body: `
      <p><b>Every day:</b> Python, C/C++, NumPy, PostgreSQL, Git, the Linux shell.</p>
      <p><b>Comfortable:</b> NLP with spaCy and Transformers, PyTorch, scikit-learn, JavaScript, React, Supabase.</p>
      <p><b>Currently poking at:</b> RAG, embeddings and vector search, local LLMs through Ollama, Docker, FastAPI, a little Rust.</p>
      <p><b>Old friends:</b> data structures, graph algorithms, linear algebra, and enough probability to be dangerous.</p>
    `,
    facts: ['31 tools', '4 tiers', 'Sorted by comfort'],
  },
  {
    id: 'experience',
    tab: 'the work',
    title: "Where I've been.",
    kicker: 'CHAPTER THREE',
    intro: 'Three internships, one still in progress.',
    body: `
      <p><b>ML Intern · Cubeage Technologies</b> <span>Jun 2026 — now</span><br>Building NLP and RAG systems. Right now: a document analyzer on bart-large-mnli that labels document types without task-specific training data.</p>
      <p><b>Software Intern, AI/ML · Tantrata Digital</b> <span>Jan — Feb 2026</span><br>Feature-extraction pipelines, evaluation harnesses, and internal Python tooling.</p>
      <p><b>Data Intern · Greenfinch Digital</b> <span>Jun — Jul 2025</span><br>Data cleaning, business-process modelling, and prototype dashboards.</p>
    `,
    facts: ['Cubeage', 'Tantrata', 'Greenfinch'],
  },
  {
    id: 'projects',
    tab: 'selected work',
    title: 'A few things I made.',
    kicker: 'CHAPTER FOUR',
    intro: 'Five small worlds, each with its own collection of stubborn problems.',
    body: `
      <p><b>OilTrace</b> — detects oil spills in satellite SAR imagery and backtraces the drift to its source using wind, current, tide and sea-surface temperature. <a href="https://github.com/prasadanand412/oiltrace" target="_blank" rel="noopener">github ↗</a></p>
      <p><b>DocuSense</b> — reads long documents and returns the terms, clauses and risks that matter, using local LLMs with a Gemini fallback. <a href="https://github.com/prasadanand412/DocuSense-document-extractor" target="_blank" rel="noopener">github ↗</a></p>
      <p><b>WellnessPlus</b> — health signals over time plus symptom-based prediction, built with React and Supabase. <a href="https://wellnesspluss.vercel.app/" target="_blank" rel="noopener">live ↗</a></p>
      <p><b>Blood Bank Management</b> — donor registry, inventory and request routing in Python + SQL. <a href="https://github.com/prasadanand412/blood-bank-management-system" target="_blank" rel="noopener">github ↗</a></p>
      <p><b>Zero-Shot Classifier</b> — NLI entailment turns label names into hypotheses, so adding a document type means editing a list, not retraining.</p>
    `,
    facts: ['OilTrace', 'DocuSense', 'WellnessPlus', 'Blood Bank', 'Classifier'],
  },
  {
    id: 'contact',
    tab: 'say hello',
    title: 'Open a conversation.',
    kicker: 'CHAPTER FIVE',
    intro: 'Available for remote collaborations and internships. I read every message.',
    body: `
      <p><b>Email</b> <a href="mailto:prasadanand412@gmail.com">prasadanand412@gmail.com</a></p>
      <p><b>LinkedIn</b> <a href="https://www.linkedin.com/in/prasad-anand/" target="_blank" rel="noopener">/in/prasad-anand ↗</a></p>
      <p><b>GitHub</b> <a href="https://github.com/prasadanand412" target="_blank" rel="noopener">/prasadanand412 ↗</a></p>
      <p><b>LeetCode</b> <a href="https://leetcode.com/u/Prasad_Anand/" target="_blank" rel="noopener">/u/Prasad_Anand ↗</a> · <b>Codeforces</b> <a href="https://codeforces.com/profile/AArray" target="_blank" rel="noopener">/AArray ↗</a></p>
      <p><b>Résumé</b> <a href="/prasad-anand-resume.pdf" target="_blank" rel="noopener">download PDF ↓</a></p>
      <p class="tiny"><span id="v5-commit">—</span> · <span id="v5-clock">--:--:-- IST</span></p>
    `,
    facts: ['Pune · IST', 'Remote · collab', 'Reply within 48h'],
  },
]

/* little notes attached to individual paper pieces in the scene */
export const PIECES = {
  about: ['a desk, a laptop, and an unreasonable number of tabs', 'the notebook where it all starts', 'measured, then re-measured', 'a confusion matrix, slightly crooked', 'the bit that explains itself'],
  skills: ['hammer for Python, obviously', 'the sharp one for C++', 'a wrench for schemas', 'something for graphs', 'borrowed from the maths shelf', 'still learning this one'],
  experience: ['first ticket: greenfinch', 'second ticket: tantrata', 'third ticket: cubeage', 'still in progress', 'three stamps in a worn passport'],
  projects: ['an oil spill, drifting home', 'a document giving up its secrets', 'steps, heartbeats, and a hunch', 'donors, inventory, requests', 'labels made of hypotheses'],
  contact: ['folded, but not sent yet', 'the outbox', 'a stamp from Pune', 'one of these days I will send it'],
}
