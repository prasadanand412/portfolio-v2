/* v6 / content. One portfolio, built around the OilTrace work. */

export const PROFILE = {
  name: 'Prasad Anand',
  role: 'AI / ML Engineer',
  location: 'Pune, India · IST',
  email: 'prasadanand412@gmail.com',
  summary:
    'Computer engineering student and ML intern working on NLP, retrieval systems and document intelligence. I care about the part after the demo — schemas, deployments, and whether the thing is still correct on a Tuesday morning.',
}

export const FACTS = [
  { k: 'Current', v: 'ML intern @ Cubeage Technologies' },
  { k: 'Focus', v: 'NLP · RAG · document AI' },
  { k: 'Open to', v: 'Remote collaboration · research' },
  { k: 'Based in', v: 'Pune, Maharashtra, India' },
]

export const SKILLS = [
  { tier: 'Daily driver', items: ['Python', 'C / C++', 'NumPy', 'PostgreSQL', 'Git', 'Linux'] },
  { tier: 'Comfortable', items: ['NLP · spaCy · Transformers', 'PyTorch', 'scikit-learn', 'JavaScript', 'React', 'Supabase'] },
  { tier: 'Exploring', items: ['RAG · vector search', 'Ollama · Qwen 2.5', 'Gemini API', 'Docker', 'FastAPI', 'Rust'] },
]

export const EXPERIENCE = [
  {
    dates: 'Jun 2026 — present',
    role: 'ML Intern',
    org: 'Cubeage Technologies Pvt. Ltd.',
    text: 'Building NLP and RAG systems. Currently a document analyzer and classifier on bart-large-mnli using zero-shot inference to label document types without task-specific training data.',
  },
  {
    dates: 'Jan 2026 — Feb 2026',
    role: 'Software Intern, AI/ML',
    org: 'Tantrata Digital Solutions Pvt. Ltd.',
    text: 'Feature-extraction pipelines, model evaluation harnesses and internal Python tooling for AI/ML workflows.',
  },
  {
    dates: 'Jun 2025 — Jul 2025',
    role: 'Data Intern',
    org: 'Greenfinch Digital Business Solutions Pvt. Ltd.',
    text: 'Digital-transformation projects: data cleaning, business-process modelling and prototype dashboards.',
  },
]

export const PROJECTS = [
  {
    id: 'oiltrace',
    name: 'OilTrace',
    kind: 'Satellite imagery · PyTorch · CUDA',
    text: 'Detects oil spills in SAR satellite imagery and backtraces drift to the likely source using wind, current, tide and sea-surface temperature. The interactive scene above is a simplified model of that drift problem.',
    status: 'In development',
    link: 'https://github.com/prasadanand412/oiltrace',
  },
  {
    id: 'docusense',
    name: 'DocuSense',
    kind: 'NLP · Local LLMs · Gemini',
    text: 'Reads long-form documents and returns the important terms, clauses and risks as structured data. Runs on Qwen 2.5 via Ollama with a Gemini fallback.',
    status: 'Shipped · hackathon',
    link: 'https://github.com/prasadanand412/DocuSense-document-extractor',
  },
  {
    id: 'wellness',
    name: 'WellnessPlus',
    kind: 'React · Supabase · ML',
    text: 'Tracks day-to-day health signals over time and analyses reported symptoms to predict likely conditions.',
    status: 'Live',
    link: 'https://github.com/prasadanand412/wellnesspluss',
  },
  {
    id: 'bloodbank',
    name: 'Blood Bank Management',
    kind: 'Python · SQL',
    text: 'Donor registration, inventory tracking and request routing across hospital records, with a focus on schema correctness and transactional integrity.',
    status: 'Shipped',
    link: 'https://github.com/prasadanand412/blood-bank-management-system',
  },
  {
    id: 'classifier',
    name: 'Zero-Shot Document Classifier',
    kind: 'bart-large-mnli · Transformers',
    text: 'Turns candidate labels into natural-language hypotheses and scores them with the entailment head, so adding a document type means editing a label set rather than retraining.',
    status: 'In development · Cubeage',
    link: null,
  },
]

export const CONTACTS = [
  { k: 'Email', v: 'prasadanand412@gmail.com', href: 'mailto:prasadanand412@gmail.com' },
  { k: 'LinkedIn', v: '/in/prasad-anand', href: 'https://www.linkedin.com/in/prasad-anand/' },
  { k: 'GitHub', v: '/prasadanand412', href: 'https://github.com/prasadanand412' },
  { k: 'LeetCode', v: '/u/Prasad_Anand', href: 'https://leetcode.com/u/Prasad_Anand/' },
  { k: 'Codeforces', v: '/AArray', href: 'https://codeforces.com/profile/AArray' },
  { k: 'Résumé', v: 'Download PDF', href: '/prasad-anand-resume.pdf' },
]
