/* v8 / content + generators for the ASCII art plates. */

export function asciiArt(text, cols = 64) {
  const c = document.createElement('canvas')
  c.width = 900
  c.height = 220
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, c.width, c.height)
  let size = 150
  ctx.font = `900 ${size}px ui-monospace, monospace`
  const w = ctx.measureText(text).width
  if (w > c.width * 0.94) { size = Math.floor(size * (c.width * 0.94) / w); ctx.font = `900 ${size}px ui-monospace, monospace` }
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, c.width / 2, c.height / 2)
  const d = ctx.getImageData(0, 0, c.width, c.height).data
  const rows = Math.max(7, Math.round(cols * (c.height / c.width) * 0.58))
  const ramp = [' ', '.', ':', '+', '*', '#', '@']
  const out = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let col = 0; col < cols; col++) {
      const px = Math.floor((col + 0.5) / cols * c.width)
      const py = Math.floor((r + 0.5) / rows * c.height)
      const v = d[(py * c.width + px) * 4] / 255
      line += ramp[Math.min(6, Math.round(v * 6))]
    }
    out.push(line.replace(/\s+$/, ''))
  }
  return out.join('\n')
}

const RAMP = ' .:-=+*#%@'

export function asciiWave(cols = 56, rows = 14, phase = 0) {
  const out = []
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      const v = Math.sin(x * 0.22 + y * 0.34 + phase) * 0.5 + Math.sin(x * 0.09 - y * 0.18) * 0.3 + 0.5
      line += RAMP[Math.max(0, Math.min(9, Math.round(v * 9)))]
    }
    out.push(line)
  }
  return out.join('\n')
}

export function asciiGlobe(cols = 44, rows = 18) {
  const out = []
  const cx = cols / 2
  const cy = rows / 2
  const rx = cols * 0.46
  const ry = rows * 0.46
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      const nx = (x - cx) / rx
      const ny = (y - cy) / ry
      const r = nx * nx + ny * ny
      if (r > 1) line += ' '
      else {
        const lat = Math.abs(ny)
        line += lat > 0.86 ? '=' : r > 0.86 ? ':' : (Math.sin(x * 0.7 + y * 0.9) > 0.2 ? '+' : '.')
      }
    }
    out.push(line.replace(/\s+$/, ''))
  }
  return out.join('\n')
}

export function asciiRose(cols = 44, rows = 18) {
  const out = []
  const cx = cols / 2
  const cy = rows / 2
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      const dx = (x - cx) / (cols * 0.46)
      const dy = (y - cy) / (rows * 0.46)
      const r = Math.hypot(dx, dy)
      const a = Math.atan2(dy, dx)
      const petal = Math.abs(Math.sin(a * 5)) * 0.65 + 0.25
      if (r < petal && r > petal - 0.16) line += r > petal - 0.05 ? '#' : '+'
      else if (r < 0.12) line += '@'
      else if (r < 0.9) line += '.'
      else line += ' '
    }
    out.push(line.replace(/\s+$/, ''))
  }
  return out.join('\n')
}

export function asciiMatrix(cols = 40, rows = 16) {
  const cells = ['0.91', '0.04', '0.02', '0.03', '0.06', '0.84', '0.05', '0.05', '0.01', '0.09', '0.78', '0.12', '0.02', '0.03', '0.11', '0.90']
  const out = []
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      const bx = Math.floor(x / 10)
      const by = Math.floor(y / 4)
      const val = cells[by * 4 + bx] || '0.00'
      const ix = x % 10
      const iy = y % 4
      if (iy === 0 && (ix === 0 || ix === 9)) line += '+'
      else if (ix === 0 || ix === 9) line += '|'
      else if (iy === 0) line += '-'
      else if (iy === 2 && ix >= 2 && ix <= 7) line += val[ix - 2] || ' '
      else line += ' '
    }
    out.push(line.replace(/\s+$/, ''))
  }
  return out.join('\n')
}

export const PLATES = [
  {
    id: 'drift', no: '01', name: 'DRIFT FIELD', word: 'OILTRACE',
    caption: 'A detected slick, rendered as text, drifting through a live velocity field built from wind, current, tide and temperature.',
    note: 'Custom glyph shader · 4,000 animated characters',
    generator: () => asciiWave(56, 14, 0.4),
  },
  {
    id: 'globe', no: '02', name: 'THE ORBIT', word: 'SENTINEL',
    caption: 'A planet of glyphs, rotating. A marker over the Arabian Sea — where the satellite tile was pulled — and a great-circle trace home.',
    note: 'Procedural sphere · rotating glyph shell',
    generator: () => asciiGlobe(),
  },
  {
    id: 'type', no: '03', name: 'TYPE STUDY', word: 'PRASAD',
    caption: 'Words are material here. The field assembles into a name, a model, a method — then dissolves back into characters.',
    note: 'Canvas-sampled typography · morphing glyph cloud',
    generator: () => asciiArt('PRASAD', 44),
  },
  {
    id: 'field', no: '04', name: 'FLOW LINES', word: 'CURRENT',
    caption: 'Thousands of short glyph trails follow the drift field. The art is the physics — every mark is a parcel of water and oil.',
    note: 'Generative streamlines · vector field',
    generator: () => asciiWave(56, 14, 2.1),
  },
  {
    id: 'matrix', no: '05', name: 'CONFUSION', word: 'ENTAIL',
    caption: 'A four-class confusion matrix. The diagonal is the part that matters — and the part that keeps me honest about zero-shot classification.',
    note: 'Radial glyph grid · evaluation study',
    generator: () => asciiMatrix(),
  },
]

export const FACTS = [
  ['CURRENT', 'ML intern @ Cubeage Technologies'],
  ['FOCUS', 'NLP · RAG · document AI'],
  ['OPEN TO', 'Remote collaboration · research'],
  ['BASE', 'Pune, India · IST'],
]

export const SKILLS = [
  ['DAILY DRIVER', 'Python · C/C++ · NumPy · PostgreSQL · Git · Linux'],
  ['COMFORTABLE', 'NLP · spaCy · Transformers · PyTorch · scikit-learn · JavaScript · React · Supabase'],
  ['EXPLORING', 'RAG · vector search · Ollama · Qwen 2.5 · Gemini · Docker · FastAPI · Rust'],
]

export const EXPERIENCE = [
  ['JUN 2026 — PRESENT', 'ML Intern', 'Cubeage Technologies Pvt. Ltd.', 'Zero-shot document analyzer on bart-large-mnli; NLP and RAG systems.'],
  ['JAN — FEB 2026', 'Software Intern, AI/ML', 'Tantrata Digital Solutions Pvt. Ltd.', 'Feature-extraction pipelines, evaluation harnesses and internal Python tooling.'],
  ['JUN — JUL 2025', 'Data Intern', 'Greenfinch Digital Business Solutions Pvt. Ltd.', 'Data cleaning, business-process modelling and prototype dashboards.'],
]

export const PROJECTS = [
  ['01', 'OilTrace', 'Satellite imagery · PyTorch · CUDA', 'Detects oil spills in SAR imagery and backtraces drift to its source using wind, current, tide and SST.', 'https://github.com/prasadanand412/oiltrace'],
  ['02', 'DocuSense', 'NLP · local LLMs · Gemini', 'Long-form documents to structured terms, clauses and risks using Qwen 2.5 via Ollama.', 'https://github.com/prasadanand412/DocuSense-document-extractor'],
  ['03', 'WellnessPlus', 'React · Supabase · ML', 'Health signals over time plus symptom-based prediction.', 'https://wellnesspluss.vercel.app/'],
  ['04', 'Blood Bank', 'Python · SQL', 'Donor registry, inventory and request routing across hospital records.', 'https://github.com/prasadanand412/blood-bank-management-system'],
  ['05', 'Zero-Shot Classifier', 'bart-large-mnli', 'NLI entailment turns labels into hypotheses, so new types need no retraining.', null],
]

export const CONTACTS = [
  ['EMAIL', 'prasadanand412@gmail.com', 'mailto:prasadanand412@gmail.com'],
  ['LINKEDIN', '/in/prasad-anand', 'https://www.linkedin.com/in/prasad-anand/'],
  ['GITHUB', '/prasadanand412', 'https://github.com/prasadanand412'],
  ['LEETCODE', '/u/Prasad_Anand', 'https://leetcode.com/u/Prasad_Anand/'],
  ['CODEFORCES', '/AArray', 'https://codeforces.com/profile/AArray'],
  ['RESUME', 'download PDF', '/prasad-anand-resume.pdf'],
]
