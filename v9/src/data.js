/* v9 / generators and content. A gallery of many ASCII artworks, not one story. */

const RAMP = ' .:-=+*#%@'
const ri = (v) => RAMP[Math.max(0, Math.min(9, Math.round(v * 9)))]

/* word -> blocky ASCII */
export function wordArt(text, cols = 56) {
  const c = document.createElement('canvas')
  c.width = 900; c.height = 220
  const x = c.getContext('2d', { willReadFrequently: true })
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height)
  let s = 160
  x.font = `900 ${s}px ui-monospace, monospace`
  const w = x.measureText(text).width
  if (w > c.width * 0.94) { s = Math.floor(s * (c.width * 0.94) / w); x.font = `900 ${s}px ui-monospace, monospace` }
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.fillText(text, c.width / 2, c.height / 2)
  const d = x.getImageData(0, 0, c.width, c.height).data
  const rows = Math.max(7, Math.round(cols * (c.height / c.width) * 0.58))
  const out = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let col = 0; col < cols; col++) {
      const px = Math.floor((col + 0.5) / cols * c.width)
      const py = Math.floor((r + 0.5) / rows * c.height)
      line += ri(d[(py * c.width + px) * 4] / 255)
    }
    out.push(line.replace(/\s+$/, ''))
  }
  return out.join('\n')
}

/* value noise */
function hash(n) { const s = Math.sin(n) * 43758.5453; return s - Math.floor(s) }
function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y)
  const fx = x - ix, fy = y - iy
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
  const a = hash(ix + iy * 57), b = hash(ix + 1 + iy * 57)
  const cc = hash(ix + (iy + 1) * 57), d = hash(ix + 1 + (iy + 1) * 57)
  return (a * (1 - u) + b * u) * (1 - v) + (cc * (1 - u) + d * u) * v
}

export const ART = {
  /* a portrait built from a radial field */
  portrait(cols = 46, rows = 20) {
    const out = []
    const cx = cols / 2, cy = rows / 2
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const dx = (x - cx) / (cols * 0.42), dy = (y - cy) / (rows * 0.48)
        const r = Math.hypot(dx, dy)
        const n = noise2(x * 0.34, y * 0.42)
        let v = (1 - r) * 0.8 + n * 0.35
        const face = Math.abs(dx) < 0.55 && dy > -0.5 && dy < 0.55
        if (face) v += 0.12
        if (r > 1) v = 0
        line += ri(v)
      }
      out.push(line.replace(/\s+$/, ''))
    }
    return out.join('\n')
  },

  /* transformer attention heatmap */
  attention(cols = 48, rows = 18) {
    const out = []
    const N = Math.min(cols, rows * 2)
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const i = (x / cols) * N, j = (y / rows) * N
        const diag = Math.exp(-Math.abs(i - j) * 0.35)
        const block = (Math.floor(i / 6) === Math.floor(j / 6)) ? 0.25 : 0
        const v = diag * 0.7 + block + noise2(x * 0.2, y * 0.3) * 0.18
        line += ri(v)
      }
      out.push(line)
    }
    return out.join('\n')
  },

  /* layered neural network */
  network(cols = 52, rows = 18) {
    const out = Array.from({ length: rows }, () => Array(cols).fill(' '))
    const layers = [7, 11, 13, 9, 6]
    const xs = layers.map((_, l) => Math.round(3 + l * (cols - 7) / (layers.length - 1)))
    layers.forEach((count, l) => {
      const y0 = 2, y1 = rows - 3
      layers[l] = Array.from({ length: count }, (_, k) => y0 + Math.round(k * (y1 - y0) / (count - 1)))
    })
    for (let l = 0; l < layers.length - 1; l++) {
      layers[l].forEach((ya) => layers[l + 1].forEach((yb) => {
        for (let x = xs[l]; x <= xs[l + 1]; x++) {
          const y = Math.round(ya + (yb - ya) * (x - xs[l]) / (xs[l + 1] - xs[l]))
          if (y >= 0 && y < rows && out[y][x] === ' ') out[y][x] = (x % 5 === 0) ? '.' : ':'
        }
      }))
    }
    layers.forEach((ys, l) => ys.forEach((y) => { out[y][xs[l]] = '@' }))
    return out.map((r) => r.join('').replace(/\s+$/, '')).join('\n')
  },

  globe(cols = 46, rows = 20) {
    const out = []
    const cx = cols / 2, cy = rows / 2, rx = cols * 0.46, ry = rows * 0.46
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry
        const r = nx * nx + ny * ny
        if (r > 1) line += ' '
        else {
          const n = noise2(x * 0.3, y * 0.45)
          line += Math.abs(ny) > 0.88 ? '=' : n > 0.55 ? '#' : n > 0.32 ? '+' : '.'
        }
      }
      out.push(line.replace(/\s+$/, ''))
    }
    return out.join('\n')
  },

  wave(cols = 54, rows = 15, phase = 0) {
    const out = []
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const v = Math.sin(x * 0.24 + y * 0.3 + phase) * 0.45 + Math.sin(x * 0.08 - y * 0.16) * 0.25 + 0.5
        line += ri(v)
      }
      out.push(line)
    }
    return out.join('\n')
  },

  mandala(cols = 46, rows = 22) {
    const out = []
    const cx = cols / 2, cy = rows / 2
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const dx = (x - cx) / (cols * 0.46), dy = (y - cy) / (rows * 0.46)
        const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx)
        const petal = Math.abs(Math.sin(a * 6)) * 0.6 + 0.25
        if (r < 0.1) line += '@'
        else if (Math.abs(r - petal) < 0.07) line += '#'
        else if (Math.abs(r - petal * 0.6) < 0.05) line += '+'
        else if (r < 0.92) line += '.'
        else line += ' '
      }
      out.push(line.replace(/\s+$/, ''))
    }
    return out.join('\n')
  },

  /* knowledge graph as nodes + edges */
  graph(cols = 54, rows = 20) {
    const out = Array.from({ length: rows }, () => Array(cols).fill(' '))
    const nodes = Array.from({ length: 16 }, (_, i) => ({
      x: Math.round(3 + hash(i * 3.1) * (cols - 7)),
      y: Math.round(2 + hash(i * 7.7 + 1) * (rows - 5)),
    }))
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i]
      const near = nodes.map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
        .filter((o) => o.j !== i).sort((p, q) => p.d - q.d).slice(0, 2)
      near.forEach(({ j }) => {
        const b = nodes[j]
        const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))
        for (let s = 0; s <= steps; s++) {
          const x = Math.round(a.x + (b.x - a.x) * s / steps)
          const y = Math.round(a.y + (b.y - a.y) * s / steps)
          if (out[y] && out[y][x] === ' ') out[y][x] = '-'
        }
      })
    }
    nodes.forEach((n) => { if (out[n.y]) out[n.y][n.x] = '@' })
    return out.map((r) => r.join('').replace(/\s+$/, '')).join('\n')
  },

  /* falling code columns */
  code(cols = 54, rows = 18) {
    const out = []
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const speed = 0.3 + hash(x * 1.7) * 0.9
        const head = hash(x * 9.3) * rows
        const dist = (head - y + rows) % rows
        const v = Math.max(0, 1 - dist / 8) * speed
        line += v > 0.7 ? '@' : v > 0.45 ? '#' : v > 0.2 ? '+' : v > 0.05 ? '.' : ' '
      }
      out.push(line.replace(/\s+$/, ''))
    }
    return out.join('\n')
  },

  terrain(cols = 54, rows = 18) {
    const out = []
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const v = noise2(x * 0.14, y * 0.2) * 0.7 + noise2(x * 0.4, y * 0.5) * 0.3
        line += ri(v)
      }
      out.push(line)
    }
    return out.join('\n')
  },

  spiral(cols = 52, rows = 22) {
    const out = Array.from({ length: rows }, () => Array(cols).fill(' '))
    const cx = cols / 2, cy = rows / 2
    for (let t = 0; t < 320; t++) {
      const a = t * 0.16
      const r = t * 0.055
      const x = Math.round(cx + Math.cos(a) * r * 1.9)
      const y = Math.round(cy + Math.sin(a) * r * 0.95)
      if (x >= 0 && x < cols && y >= 0 && y < rows) out[y][x] = r > 7 ? '+' : r > 4 ? '*' : '@'
    }
    return out.map((r) => r.join('').replace(/\s+$/, '')).join('\n')
  },

  matrix(cols = 48, rows = 18) {
    const vals = ['0.91', '0.03', '0.02', '0.04', '0.05', '0.86', '0.04', '0.05', '0.02', '0.07', '0.79', '0.12', '0.01', '0.02', '0.06', '0.92']
    const out = []
    for (let y = 0; y < rows; y++) {
      let line = ''
      for (let x = 0; x < cols; x++) {
        const bx = Math.floor(x / 12), by = Math.floor(y / (rows / 4))
        const val = vals[by * 4 + bx] || '0.00'
        const ix = x % 12, iy = y % (rows / 4) | 0
        if (iy === 0) line += ix === 0 || ix === 11 ? '+' : '-'
        else if (ix === 0 || ix === 11) line += '|'
        else if (iy === 3 && ix >= 3 && ix <= 8) line += val[ix - 3] || ' '
        else line += ' '
      }
      out.push(line.replace(/\s+$/, ''))
    }
    return out.join('\n')
  },
}

/* Every artwork is one exhibit in the gallery. */
export const EXHIBITS = [
  { no: '01', title: 'Self, in pixels', kind: 'PORTRAIT / GENERATIVE', art: () => ART.portrait(), cap: 'A likeness assembled from a radial noise field — a face made of characters rather than features.', tag: 'about' },
  { no: '02', title: 'Attention', kind: 'TRANSFORMER / HEATMAP', art: () => ART.attention(), cap: 'What a model looks at when it reads: diagonal focus, local blocks, a little noise. The architecture underneath most of my NLP work.', tag: 'skills' },
  { no: '03', title: 'Layers', kind: 'NETWORK / DIAGRAM', art: () => ART.network(), cap: 'Nodes and edges. An homage to the networks I train, evaluate, and occasionally coax into behaving.', tag: 'skills' },
  { no: '04', title: 'OilTrace', kind: 'SATELLITE / DRIFT', art: () => ART.wave(54, 15, 0.6), cap: 'One piece among many: a slick found in SAR imagery, then traced back through wind and current to its source.', tag: 'projects' },
  { no: '05', title: 'DocuSense', kind: 'DOCUMENT / PARSER', art: () => ART.code(), cap: 'Streams of text becoming structured data — the long documents that give up their clauses and risks.', tag: 'projects' },
  { no: '06', title: 'Graph', kind: 'RETRIEVAL / KNOWLEDGE', art: () => ART.graph(), cap: 'Retrieval is a graph problem: documents, embeddings and the edges that connect a question to an answer.', tag: 'projects' },
  { no: '07', title: 'Orbit', kind: 'SATELLITE / GLOBE', art: () => ART.globe(), cap: 'A planet of glyphs, turning. A small reminder of where the satellite imagery comes from.', tag: 'experience' },
  { no: '08', title: 'Wellness', kind: 'SIGNAL / TIME SERIES', art: () => ART.wave(54, 15, 2.4), cap: 'Steps, heartbeats and symptoms — signals over time, rendered as a rolling field of marks.', tag: 'projects' },
  { no: '09', title: 'Confusion', kind: 'EVALUATION / MATRIX', art: () => ART.matrix(), cap: 'The diagonal is the part that matters, and the part that keeps me honest about a model.', tag: 'experience' },
  { no: '10', title: 'Spiral', kind: 'PROCESS / STUDY', art: () => ART.spiral(), cap: 'Iterate, evaluate, revise. A shape that keeps returning to where it started, a little better each time.', tag: 'about' },
  { no: '11', title: 'Terrain', kind: 'NOISE / LANDSCAPE', art: () => ART.terrain(), cap: 'Layered value noise — the kind of landscape a loss surface might have, if you could see it.', tag: 'skills' },
  { no: '12', title: 'Mandala', kind: 'SYMMETRY / STUDY', art: () => ART.mandala(), cap: 'Pure pattern, no purpose. A reminder that not everything has to ship to be worth making.', tag: 'contact' },
]

export const ABOUT = 'I build NLP, retrieval and document-intelligence systems — applied machine learning that leaves the notebook and actually runs. This gallery is a small exhibition of the ideas I keep coming back to.'
export const SKILLS = [
  ['DAILY DRIVER', 'Python · C/C++ · NumPy · PostgreSQL · Git · Linux'],
  ['COMFORTABLE', 'NLP · spaCy · Transformers · PyTorch · scikit-learn · JavaScript · React · Supabase'],
  ['EXPLORING', 'RAG · vector search · Ollama · Qwen 2.5 · Gemini · Docker · FastAPI · Rust'],
]
export const EXPERIENCE = [
  ['JUN 2026 — PRESENT', 'ML Intern', 'Cubeage Technologies Pvt. Ltd.', 'NLP and RAG systems. A zero-shot document analyzer on bart-large-mnli.'],
  ['JAN — FEB 2026', 'Software Intern, AI/ML', 'Tantrata Digital Solutions Pvt. Ltd.', 'Feature extraction, evaluation harnesses and internal Python tooling.'],
  ['JUN — JUL 2025', 'Data Intern', 'Greenfinch Digital Business Solutions Pvt. Ltd.', 'Data cleaning, business-process modelling and prototype dashboards.'],
]
export const PROJECTS = [
  ['01', 'OilTrace', 'PyTorch · CUDA · SAR', 'Spill detection in satellite imagery with drift backtraced to its source.', 'https://github.com/prasadanand412/oiltrace'],
  ['02', 'DocuSense', 'Qwen 2.5 · Gemini', 'Long documents to structured terms, clauses and risks.', 'https://github.com/prasadanand412/DocuSense-document-extractor'],
  ['03', 'WellnessPlus', 'React · Supabase', 'Health signals over time plus symptom-based prediction.', 'https://wellnesspluss.vercel.app/'],
  ['04', 'Blood Bank', 'Python · SQL', 'Donor registry, inventory and request routing.', 'https://github.com/prasadanand412/blood-bank-management-system'],
  ['05', 'Zero-Shot Classifier', 'bart-large-mnli', 'NLI entailment labels documents without retraining.', null],
]
export const CONTACTS = [
  ['EMAIL', 'prasadanand412@gmail.com', 'mailto:prasadanand412@gmail.com'],
  ['LINKEDIN', '/in/prasad-anand', 'https://www.linkedin.com/in/prasad-anand/'],
  ['GITHUB', '/prasadanand412', 'https://github.com/prasadanand412'],
  ['LEETCODE', '/u/Prasad_Anand', 'https://leetcode.com/u/Prasad_Anand/'],
  ['CODEFORCES', '/AArray', 'https://codeforces.com/profile/AArray'],
  ['RESUME', 'download PDF', '/prasad-anand-resume.pdf'],
]
