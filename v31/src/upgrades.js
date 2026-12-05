/* ---------------------------------------------------------------------------
   v31 / upgrades.js — evaluation playground, skill constellation, focus mode.
   --------------------------------------------------------------------------- */

/* ---- 1. evaluation playground --------------------------------------------- */
export function initEvaluation() {
  const slider = document.getElementById('eval-threshold')
  const out = document.getElementById('eval-output')
  const matrix = document.getElementById('matrix')
  if (!slider || !out || !matrix) return

  // underlying confusion counts: [[tp,fn],[fp,tn]] per threshold step
  const base = [
    [91, 4, 3, 2],
    [5, 84, 6, 5],
    [2, 2, 79, 9],
    [3, 2, 5, 90],
  ]

  function update() {
    const t = Number(slider.value) / 100
    // higher threshold -> more confident predictions, fewer positives overall
    const cells = base.map((row, i) => row.map((v, j) => {
      // stronger operating-point shift so the trade-off is visible
      const scale = i === j ? (0.65 + t * 0.7) : (2.2 - t * 1.9)
      return Math.max(1, Math.round(v * scale))
    }))
    const tp = cells[0][0] + cells[1][1] + cells[2][2] + cells[3][3]
    const fn = cells[0][1] + cells[1][0] + cells[2][1] + cells[3][2]
    const fp = cells[0][2] + cells[1][3] + cells[2][0] + cells[3][1]
    const precision = tp / (tp + fp)
    const recall = tp / (tp + fn)
    const f1 = 2 * precision * recall / (precision + recall)

    out.innerHTML = `
      <div class="eval-metric"><span>PRECISION</span><b>${precision.toFixed(2)}</b></div>
      <div class="eval-metric"><span>RECALL</span><b>${recall.toFixed(2)}</b></div>
      <div class="eval-metric"><span>F1</span><b>${f1.toFixed(2)}</b></div>
    `
    const nodes = matrix.querySelectorAll('span')
    cells.flat().forEach((v, i) => {
      const node = nodes[i]
      if (!node) return
      const max = Math.max(...cells.flat())
      node.textContent = (v / max).toFixed(2)
      node.style.background = i % 5 === 0
        ? `color-mix(in oklab, var(--accent) ${Math.round((v / max) * 30)}%, transparent)`
        : ''
    })
  }

  slider.addEventListener('input', update)
  update()
}

/* ---- 2. skill constellation ------------------------------------------------ */
const SKILLS = [
  ['Python', ['oiltrace', 'docusense', 'wellness', 'bloodbank', 'classifier']],
  ['C / C++', ['oiltrace']],
  ['PyTorch', ['oiltrace', 'classifier']],
  ['CUDA', ['oiltrace']],
  ['NLP', ['docusense', 'classifier']],
  ['Transformers', ['docusense', 'classifier']],
  ['RAG', ['docusense']],
  ['PostgreSQL', ['bloodbank']],
  ['SQL', ['bloodbank']],
  ['React', ['wellness']],
  ['Supabase', ['wellness']],
  ['Ollama', ['docusense']],
  ['bart-large-mnli', ['classifier']],
  ['Linux', ['oiltrace', 'docusense']],
  ['Git', ['oiltrace', 'docusense', 'wellness', 'bloodbank', 'classifier']],
]

export function initConstellation() {
  const mount = document.getElementById('constellation')
  if (!mount) return

  const center = { x: 50, y: 50 }
  mount.innerHTML = ''
  const nodes = SKILLS.map(([name, projects], i) => {
    const a = (i / SKILLS.length) * Math.PI * 2 - Math.PI / 2
    const ring = i % 3
    const r = 22 + ring * 10
    const x = center.x + Math.cos(a) * r * 1.5
    const y = center.y + Math.sin(a) * r
    return { name, projects, x, y }
  })

  // SVG edges
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'constellation-lines')
  svg.setAttribute('viewBox', '0 0 100 100')
  svg.setAttribute('preserveAspectRatio', 'none')
  nodes.forEach((n, i) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('x1', '50'); line.setAttribute('y1', '50')
    line.setAttribute('x2', n.x); line.setAttribute('y2', n.y)
    line.dataset.skill = String(i)
    svg.appendChild(line)
  })
  mount.appendChild(svg)

  const chips = nodes.map((n, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'constellation-node'
    b.textContent = n.name
    b.style.left = `${n.x}%`
    b.style.top = `${n.y}%`
    b.dataset.index = String(i)
    mount.appendChild(b)
    return b
  })

  const detail = document.getElementById('constellation-detail')
  function highlight(i) {
    const n = nodes[i]
    chips.forEach((b, j) => b.classList.toggle('active', j === i))
    svg.querySelectorAll('line').forEach((l, j) => l.classList.toggle('active', j === i))
    document.querySelectorAll('.work-rail [data-case]').forEach((row) => {
      row.classList.toggle('linked', n.projects.includes(row.dataset.case))
    })
    if (detail) detail.textContent = n.projects.length
      ? `USED IN ${n.projects.length} PROJECT${n.projects.length > 1 ? 'S' : ''}`
      : 'UNUSED'
  }
  function clear() {
    chips.forEach((b) => b.classList.remove('active'))
    svg.querySelectorAll('line').forEach((l) => l.classList.remove('active'))
    document.querySelectorAll('.work-rail [data-case]').forEach((r) => r.classList.remove('linked'))
    if (detail) detail.textContent = 'HOVER A TOOL'
  }
  chips.forEach((b, i) => {
    b.addEventListener('pointerenter', () => highlight(i))
    b.addEventListener('pointerleave', clear)
    b.addEventListener('focus', () => highlight(i))
    b.addEventListener('blur', clear)
  })
  mount.addEventListener('pointerleave', clear)
}

/* ---- 3. focus mode --------------------------------------------------------- */
export function initFocusMode() {
  const btn = document.getElementById('focus-toggle')
  function toggle() {
    const on = document.body.classList.toggle('focus-mode')
    btn?.setAttribute('aria-pressed', String(on))
    if (btn) btn.textContent = on ? 'EXIT FOCUS' : 'FOCUS'
  }
  btn?.addEventListener('click', toggle)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'f' && !/input|textarea/i.test(document.activeElement?.tagName || '')) toggle()
  })
}
