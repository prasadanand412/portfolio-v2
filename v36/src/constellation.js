/* ---------------------------------------------------------------------------
   v35 / constellation.js — a bounded, readable toolkit graph.

   The old graph placed nodes at 50 ± radius*1.5, which pushed several chips
   outside the container. This version derives rings from how widely a tool is
   used, distributes nodes evenly inside fixed ellipses, draws curved edges,
   and gives the whole thing a real detail readout with click-to-pin.
   --------------------------------------------------------------------------- */

const SKILLS = [
  ['Python', ['oiltrace', 'docusense', 'wellness', 'bloodbank', 'classifier']],
  ['Git', ['oiltrace', 'docusense', 'wellness', 'bloodbank', 'classifier']],
  ['PyTorch', ['oiltrace', 'classifier']],
  ['NLP', ['docusense', 'classifier']],
  ['Transformers', ['docusense', 'classifier']],
  ['Linux', ['oiltrace', 'docusense']],
  ['C / C++', ['oiltrace']],
  ['CUDA', ['oiltrace']],
  ['RAG', ['docusense']],
  ['Ollama', ['docusense']],
  ['PostgreSQL', ['bloodbank']],
  ['SQL', ['bloodbank']],
  ['React', ['wellness']],
  ['Supabase', ['wellness']],
  ['bart-large-mnli', ['classifier']],
]

const NAMES = {
  oiltrace: 'OilTrace',
  docusense: 'DocuSense',
  wellness: 'WellnessPlus',
  bloodbank: 'Blood Bank',
  classifier: 'Zero-shot Classifier',
}

const SVG_NS = 'http://www.w3.org/2000/svg'

export function initConstellation() {
  const mount = document.getElementById('constellation')
  const detail = document.getElementById('constellation-detail')
  if (!mount) return

  /* ---- bounded radial layout ---------------------------------------------- */
  const groups = [[], [], []]
  SKILLS.forEach(([name, projects], i) => {
    const ring = projects.length >= 4 ? 0 : projects.length >= 2 ? 1 : 2
    groups[ring].push({ name, projects, index: i, ring })
  })

  const radii = [
    { x: 17, y: 15 },
    { x: 28, y: 25 },
    { x: 38, y: 34 },
  ]

  const nodes = []
  groups.forEach((group, ring) => {
    const offset = ring === 1 ? Math.PI / group.length : -Math.PI / 2
    group.forEach((node, k) => {
      const a = offset + (k / group.length) * Math.PI * 2
      node.x = 50 + Math.cos(a) * radii[ring].x
      node.y = 50 + Math.sin(a) * radii[ring].y
      nodes.push(node)
    })
  })
  nodes.sort((a, b) => a.index - b.index)

  mount.innerHTML = ''
  mount.classList.add('constellation--v35')

  /* ---- SVG: guide ellipses, curved edges, centre core ---------------------- */
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('class', 'constellation-lines')
  svg.setAttribute('viewBox', '0 0 100 100')
  svg.setAttribute('preserveAspectRatio', 'none')

  radii.forEach((r, i) => {
    const e = document.createElementNS(SVG_NS, 'ellipse')
    e.setAttribute('class', 'constellation-guide')
    e.setAttribute('cx', '50'); e.setAttribute('cy', '50')
    e.setAttribute('rx', r.x); e.setAttribute('ry', r.y)
    e.dataset.ring = String(i)
    svg.appendChild(e)
  })

  const paths = nodes.map((n) => {
    const mx = (50 + n.x) / 2
    const my = (50 + n.y) / 2
    // a gentle bow, alternating sides so edges stay legible
    const bow = n.index % 2 ? 4 : -4
    const cx = mx + (n.y - 50) / 50 * bow
    const cy = my - (n.x - 50) / 50 * bow
    const p = document.createElementNS(SVG_NS, 'path')
    p.setAttribute('class', 'constellation-edge')
    p.setAttribute('d', `M50 50 Q${cx.toFixed(2)} ${cy.toFixed(2)} ${n.x.toFixed(2)} ${n.y.toFixed(2)}`)
    p.dataset.index = String(n.index)
    svg.appendChild(p)
    return p
  })
  mount.appendChild(svg)

  const core = document.createElement('div')
  core.className = 'constellation-core'
  core.innerHTML = '<b>STACK</b><span>15 TOOLS</span>'
  mount.appendChild(core)

  /* ---- node chips ---------------------------------------------------------- */
  const chips = nodes.map((n) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'constellation-node'
    b.textContent = n.name
    b.style.left = `${n.x.toFixed(2)}%`
    b.style.top = `${n.y.toFixed(2)}%`
    b.dataset.index = String(n.index)
    b.dataset.ring = String(n.ring)
    b.setAttribute('aria-pressed', 'false')
    b.setAttribute('aria-label', `${n.name}, used in ${n.projects.length} projects`)
    mount.appendChild(b)
    return b
  })

  /* ---- highlight / pin ------------------------------------------------------ */
  let pinned = null

  function render(i) {
    const n = i === null ? null : nodes.find((x) => x.index === i)
    chips.forEach((b) => {
      b.classList.toggle('active', !!n && Number(b.dataset.index) === i)
      b.classList.toggle('pinned', pinned === Number(b.dataset.index))
    })
    paths.forEach((p) => p.classList.toggle('active', !!n && Number(p.dataset.index) === i))
    svg.querySelectorAll('.constellation-guide').forEach((e) => {
      e.classList.toggle('active', !!n && Number(e.dataset.ring) === n.ring)
    })
    document.querySelectorAll('.work-rail [data-case]').forEach((row) => {
      row.classList.toggle('linked', !!n && n.projects.includes(row.dataset.case))
    })
    if (!detail) return
    if (!n) {
      detail.innerHTML = '<span class="cd-hint">HOVER A TOOL · CLICK TO PIN</span>'
    } else {
      detail.innerHTML = `
        <b class="cd-name">${n.name}</b>
        <span class="cd-count">${n.projects.length} PROJECT${n.projects.length > 1 ? 'S' : ''}</span>
        <span class="cd-projects">${n.projects.map((p) => NAMES[p] || p).join(' · ')}</span>
      `
    }
  }

  function show(i) { if (pinned === null) render(i) }
  function clear() { if (pinned === null) render(null) }

  chips.forEach((b, k) => {
    const i = Number(b.dataset.index)
    b.addEventListener('pointerenter', () => show(i))
    b.addEventListener('pointerleave', clear)
    b.addEventListener('focus', () => show(i))
    b.addEventListener('blur', clear)
    b.addEventListener('click', () => {
      pinned = pinned === i ? null : i
      render(pinned)
    })
  })

  mount.addEventListener('pointerleave', () => { if (pinned === null) render(null) })
  render(null)
}
