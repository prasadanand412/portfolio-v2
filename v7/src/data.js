/* v7 / content + a small ASCII-art generator. */

/* Rasterise any word into blocky ASCII art. */
export function asciiArt(text, cols = 64) {
  const c = document.createElement('canvas')
  c.width = 720
  c.height = 180
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, c.width, c.height)

  let size = 120
  ctx.font = `900 ${size}px ui-monospace, monospace`
  const w = ctx.measureText(text).width
  if (w > c.width * 0.94) {
    size = Math.floor(size * (c.width * 0.94) / w)
    ctx.font = `900 ${size}px ui-monospace, monospace`
  }
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, c.width / 2, c.height / 2)

  const data = ctx.getImageData(0, 0, c.width, c.height).data
  const rows = Math.max(6, Math.round(cols * (c.height / c.width) * 0.62))
  const ramp = [' ', '.', ':', '+', '*', '#', '@']
  const lines = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let col = 0; col < cols; col++) {
      const px = Math.floor((col + 0.5) / cols * c.width)
      const py = Math.floor((r + 0.5) / rows * c.height)
      const v = data[(py * c.width + px) * 4] / 255
      line += ramp[Math.min(ramp.length - 1, Math.round(v * (ramp.length - 1)))]
    }
    lines.push(line.replace(/\s+$/, ''))
  }
  return lines.join('\n')
}

export const ASCII_ICONS = {
  satellite: [
    '      .    .      ',
    '   .-+---+.       ',
    '   |  o   |  .    ',
    '   \'---+-\' /     ',
    '      / | /       ',
    '     \'  v  \'      ',
  ].join('\n'),
  wave: [
    '  ~   ~   ~   ~   ',
    ' ~  ~  ~  ~  ~  ~ ',
    '-----------------',
    '  =   =   =   =   ',
  ].join('\n'),
  document: [
    ' +-------------+ ',
    ' | #######     | ',
    ' | ##########  | ',
    ' | #####       | ',
    ' | ##########  | ',
    ' +-------------+ ',
  ].join('\n'),
}

export const BOOT_LINES = [
  'mount /dev/sentinel1 ... ok',
  'apply speckle filter ... ok',
  'candidate slick found @ tile 0',
  'confidence 0.84 / area 18.4 km2',
  'wind 038deg 12kn  current 08kn',
  'integrating backtrace ... 140 steps',
  'source estimate locked',
]

export const FACTS = [
  ['CURRENT', 'ML intern @ Cubeage Technologies'],
  ['FOCUS', 'NLP · RAG · document AI'],
  ['OPEN TO', 'Remote collaboration · research'],
  ['LOCATION', 'Pune, India · IST'],
]

export const SKILLS = [
  ['DAILY DRIVER', 'Python · C/C++ · NumPy · PostgreSQL · Git · Linux'],
  ['COMFORTABLE', 'NLP · spaCy · Transformers · PyTorch · scikit-learn · React · Supabase'],
  ['EXPLORING', 'RAG · vector search · Ollama · Qwen 2.5 · Gemini · Docker · FastAPI · Rust'],
]

export const EXPERIENCE = [
  ['JUN 2026 — PRESENT', 'ML Intern', 'Cubeage Technologies Pvt. Ltd.',
    'NLP and RAG systems. A zero-shot document analyzer on bart-large-mnli that labels document types without task-specific training data.'],
  ['JAN — FEB 2026', 'Software Intern, AI/ML', 'Tantrata Digital Solutions Pvt. Ltd.',
    'Feature-extraction pipelines, model evaluation harnesses and internal Python tooling.'],
  ['JUN — JUL 2025', 'Data Intern', 'Greenfinch Digital Business Solutions Pvt. Ltd.',
    'Data cleaning, business-process modelling and prototype dashboards.'],
]

export const PROJECTS = [
  ['01', 'OilTrace', 'Satellite imagery · PyTorch · CUDA',
    'Detects oil spills in SAR imagery and backtraces drift to the likely source using wind, current, tide and sea-surface temperature.',
    'https://github.com/prasadanand412/oiltrace'],
  ['02', 'DocuSense', 'NLP · local LLMs · Gemini',
    'Long-form documents to structured terms, clauses and risks using Qwen 2.5 via Ollama with a Gemini fallback.',
    'https://github.com/prasadanand412/DocuSense-document-extractor'],
  ['03', 'WellnessPlus', 'React · Supabase · ML',
    'Health signals over time plus symptom-based prediction.',
    'https://wellnesspluss.vercel.app/'],
  ['04', 'Blood Bank Management', 'Python · SQL',
    'Donor registry, inventory and request routing across hospital records.',
    'https://github.com/prasadanand412/blood-bank-management-system'],
  ['05', 'Zero-Shot Classifier', 'bart-large-mnli · Transformers',
    'NLI entailment turns labels into hypotheses, so adding a type means editing a label set, not retraining.',
    null],
]

export const CONTACTS = [
  ['EMAIL', 'prasadanand412@gmail.com', 'mailto:prasadanand412@gmail.com'],
  ['LINKEDIN', '/in/prasad-anand', 'https://www.linkedin.com/in/prasad-anand/'],
  ['GITHUB', '/prasadanand412', 'https://github.com/prasadanand412'],
  ['LEETCODE', '/u/Prasad_Anand', 'https://leetcode.com/u/Prasad_Anand/'],
  ['CODEFORCES', '/AArray', 'https://codeforces.com/profile/AArray'],
  ['RESUME', 'download PDF', '/prasad-anand-resume.pdf'],
]
