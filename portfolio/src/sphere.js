/* ---------------------------------------------------------------------------
   v38 / sphere.js — the toolkit globe, animated.

   New in v38:
   • soft additive halos behind every tool, breathing at different phases
   • points of light travelling along the project arcs
   • a ripple that expands from a tool when you hover or pin it
   • connected arcs draw themselves in when a tool is selected
   • a sparse dust field floating just above the surface

   Still no cursor-following effects — all motion belongs to the globe itself.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const SKILLS = [
  ['Python', ['oiltrace', 'docusense', 'wellness', 'bloodbank', 'classifier', 'medvision']],
  ['Git', ['oiltrace', 'docusense', 'wellness', 'bloodbank', 'classifier', 'medvision']],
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
  ['React', ['wellness', 'medvision']],
  ['Supabase', ['wellness']],
  ['bart-large-mnli', ['classifier']],
  ['Next.js', ['medvision']],
  ['TypeScript', ['medvision']],
  ['FastAPI', ['medvision']],
]

const NAMES = {
  oiltrace: 'OilTrace', docusense: 'DocuSense', wellness: 'WellnessPlus',
  bloodbank: 'Blood Bank', classifier: 'Zero-shot Classifier', medvision: 'MedVision AI',
}

// Entries are limited to uses described in the portfolio. Other associations
// retain the existing project links and identify where details are missing.
const USES = {
  Python: { oiltrace: 'Project language for the SAR and drift workflow.', docusense: 'Builds the document extraction pipeline.', bloodbank: 'Implements the donor, inventory and request system.', medvision: 'Powers the FastAPI backend.' },
  Git: { medvision: 'Tracks the project source and its revisions.' },
  PyTorch: { oiltrace: 'Builds the spill segmentation model.', classifier: 'Supports the model inference workflow.' },
  NLP: { docusense: 'Extracts structured information from documents.', classifier: 'Compares document text with candidate labels.' },
  Transformers: { classifier: 'Runs the BART natural-language inference model.' },
  CUDA: { oiltrace: 'Accelerates the model workflow on a GPU.' },
  Ollama: { docusense: 'Runs the local Qwen model.' },
  SQL: { bloodbank: 'Manages donor, inventory and request records.' },
  React: { wellness: 'Builds the health tracking interface.', medvision: 'Builds the case lab interface.' },
  Supabase: { wellness: 'Provides authentication and data storage.' },
  'bart-large-mnli': { classifier: 'Scores candidate document labels using entailment.' },
  'Next.js': { medvision: 'Builds and exports the case lab frontend.' },
  TypeScript: { medvision: 'Implements the frontend and case manifest.' },
  FastAPI: { medvision: 'Provides the Python API service.' },
}

function showConnections(name, projects) {
  const panel = document.getElementById('tool-connections')
  if (!panel) return
  panel.innerHTML = ''
  const heading = document.createElement('h3')
  heading.className = 'tool-connection-heading'
  heading.id = 'tool-connection-title'
  heading.textContent = name
  const graph = document.createElement('div')
  graph.className = 'tool-connection-graph'
  const root = document.createElement('div')
  root.className = 'tool-connection-root'
  root.textContent = name
  const list = document.createElement('div')
  list.className = 'tool-connection-list'
  projects.forEach((id) => {
    const item = document.createElement('a')
    item.className = 'tool-connection-project'
    item.href = `#work-${id}`
    item.addEventListener('click', (event) => {
      event.preventDefault()
      panel.close()
      const target = document.getElementById(`work-${id}`)
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      target?.focus({ preventScroll: true })
    })
    const title = document.createElement('strong')
    title.textContent = NAMES[id] || id
    const description = document.createElement('span')
    description.textContent = USES[name]?.[id] || 'Specific use is not described in the portfolio yet.'
    item.append(title, description)
    list.appendChild(item)
  })
  const header = document.createElement('div')
  header.className = 'tool-connection-header'
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'tool-connection-close'
  close.textContent = 'CLOSE ✕'
  close.setAttribute('aria-label', 'Close tool connections')
  close.addEventListener('click', () => panel.close())
  header.append(heading, close)
  graph.append(root, list)
  panel.append(header, graph)
  if (!panel.open) panel.showModal()
  close.focus()
}

const R = 1.55
const ACCENT = 0xff8a4c
const HUB = 0xffb07d
const MID = 0x7fd1c8
const DIM = 0x8fa9ad

function haloTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,0.95)')
  g.addColorStop(0.22, 'rgba(255,255,255,0.42)')
  g.addColorStop(0.55, 'rgba(255,255,255,0.10)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

export function initSphere() {
  const mount = document.getElementById('constellation')
  const detail = document.getElementById('constellation-detail')
  if (!mount) return

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const toolList = document.getElementById('toolkit-list')
  if (toolList) {
    toolList.replaceChildren()
    SKILLS.forEach(([name, projects]) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'toolkit-list-button'
      button.textContent = name
      button.setAttribute('aria-label', `${name}, used in ${projects.length} project${projects.length === 1 ? '' : 's'}`)
      button.addEventListener('click', () => showConnections(name, projects))
      toolList.appendChild(button)
    })
  }
  mount.innerHTML = ''
  mount.classList.add('constellation--sphere', 'constellation--animated')

  const canvas = document.createElement('canvas')
  canvas.className = 'sphere-canvas'
  mount.appendChild(canvas)
  const labelLayer = document.createElement('div')
  labelLayer.className = 'sphere-labels'
  mount.appendChild(labelLayer)

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  } catch (e) {
    mount.classList.add('sphere-fallback')
    labelLayer.remove()
    canvas.remove()
    mount.hidden = true
    if (toolList) toolList.classList.add('is-fallback')
    if (detail) detail.textContent = 'SELECT A TOOL BELOW'
    const mobileHint = document.querySelector('.toolkit-mobile-hint')
    if (mobileHint) mobileHint.textContent = 'SELECT A TOOL BELOW'
    return
  }
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  camera.position.set(0, 0, 5.6)
  const group = new THREE.Group()
  scene.add(group)

  /* ---- shell: latitude / longitude rings ----------------------------------- */
  const gridMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false })
  function ring(points) {
    group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), gridMat))
  }
  for (let i = 1; i < 6; i++) {
    const phi = (Math.PI * i) / 6
    const y = Math.cos(phi) * R * 0.99
    const rr = Math.sin(phi) * R * 0.99
    const pts = []
    for (let a = 0; a <= 72; a++) {
      const t = (a / 72) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(t) * rr, y, Math.sin(t) * rr))
    }
    ring(pts)
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const pts = []
    for (let k = 0; k <= 72; k++) {
      const t = (k / 72) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(t) * Math.cos(a) * R * 0.99, Math.sin(t) * R * 0.99, Math.cos(t) * Math.sin(a) * R * 0.99))
    }
    ring(pts)
  }
  const shell = { material: gridMat }

  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.97, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0x183642, transparent: true, opacity: 0.22, depthWrite: false })
  )
  group.add(glow)

  /* ---- dust just above the surface ------------------------------------------ */
  const dustArr = []
  for (let i = 0; i < 170; i++) {
    const y = 1 - (i / 169) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const t = Math.PI * (3 - Math.sqrt(5)) * i
    const v = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r)
      .multiplyScalar(R * (1.015 + Math.random() * 0.06))
    dustArr.push(v.x, v.y, v.z)
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustArr, 3))
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xbfe6e0, size: 0.013, transparent: true, opacity: 0.34,
    depthWrite: false, sizeAttenuation: true,
  }))
  group.add(dust)

  /* ---- nodes with additive halos -------------------------------------------- */
  const haloMap = haloTexture()
  const sphereGeo = new THREE.SphereGeometry(1, 16, 12)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const nodes = SKILLS.map(([name, projects], i) => {
    const y = 1 - (i / (SKILLS.length - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    const pos = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(R)
    const hub = projects.length >= 4
    const mid = projects.length === 2 || projects.length === 3
    const color = hub ? HUB : mid ? MID : DIM
    const size = hub ? 0.078 : mid ? 0.058 : 0.048

    const mesh = new THREE.Mesh(sphereGeo, new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.95, depthWrite: false,
    }))
    mesh.scale.setScalar(size)
    mesh.position.copy(pos)
    group.add(mesh)

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloMap, color, transparent: true, opacity: hub ? 0.55 : 0.35,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    halo.scale.setScalar(hub ? 0.5 : mid ? 0.38 : 0.3)
    halo.position.copy(pos)
    group.add(halo)

    return { name, projects, index: i, pos, mesh, halo, color, size, hub, mid }
  })

  /* ---- surface arcs + travelling light -------------------------------------- */
  const pulseGeo = new THREE.SphereGeometry(0.017, 8, 6)
  const edges = []
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const shared = nodes[i].projects.filter((p) => nodes[j].projects.includes(p))
      if (!shared.length) continue
      const a = nodes[i].pos.clone().normalize()
      const b = nodes[j].pos.clone().normalize()
      const angle = a.angleTo(b)
      if (angle < 0.001 || angle > Math.PI - 0.002) continue

      const pts = []
      const steps = 28
      for (let k = 0; k <= steps; k++) {
        const t = k / steps
        const p = a.clone().multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle))
          .add(b.clone().multiplyScalar(Math.sin(t * angle) / Math.sin(angle)))
          .normalize().multiplyScalar(R * 1.012)
        pts.push(p)
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts)
      const base = shared.length >= 4 ? 0.05 : shared.length === 3 ? 0.075 : shared.length === 2 ? 0.1 : 0.13
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({
        color: 0xffffff, transparent: true, opacity: base, depthWrite: false,
      }))
      group.add(line)

      const pulse = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false,
      }))
      group.add(pulse)

      edges.push({
        line, pulse, a: i, b: j, base, pts, count: pts.length,
        t: (i * 0.173 + j * 0.311) % 1,
        speed: 0.11 + ((i + j) % 4) * 0.035,
        drawT: 1,
      })
    }
  }

  /* ---- HTML labels ---------------------------------------------------------- */
  const labels = nodes.map((n) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'sphere-label'
    b.textContent = n.name
    b.dataset.index = String(n.index)
    b.setAttribute('aria-label', `${n.name}, used in ${n.projects.length} project${n.projects.length === 1 ? '' : 's'}`)
    labelLayer.appendChild(b)
    return b
  })

  /* ---- ripples -------------------------------------------------------------- */
  const ripples = []
  function ripple(node) {
    if (reduced) return
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.055, 0.07, 40),
      new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    )
    m.position.copy(node.pos).multiplyScalar(1.008)
    m.lookAt(node.pos.clone().multiplyScalar(2))
    group.add(m)
    ripples.push({ mesh: m, t: 0 })
  }

  /* ---- selection ------------------------------------------------------------ */
  let pinned = null
  let current = null

  function paint(i) {
    const active = i === null ? null : nodes[i]
    nodes.forEach((n, k) => {
      const isActive = active && k === i
      const linked = active && n.projects.some((p) => active.projects.includes(p))
      n.mesh.material.color.setHex(isActive ? ACCENT : n.color)
      n.mesh.material.opacity = !active ? 0.95 : isActive ? 1 : linked ? 0.85 : 0.25
      n.mesh.scale.setScalar(n.size * (isActive ? 1.8 : 1))
      n.halo.material.color.setHex(isActive ? ACCENT : n.color)
      const haloBase = !active ? (n.hub ? 0.55 : 0.35) : isActive ? 1 : linked ? 0.5 : 0.1
      n.halo.userData.base = haloBase
      n.halo.material.opacity = haloBase
      n.halo.scale.setScalar((n.hub ? 0.5 : n.mid ? 0.38 : 0.3) * (isActive ? 1.7 : 1))
      labels[k].classList.toggle('active', !!isActive)
      labels[k].classList.toggle('pinned', pinned === k)
      labels[k].setAttribute('aria-pressed', String(pinned === k))
      labels[k].classList.toggle('dim', !!active && !isActive && !linked)
    })
    edges.forEach((e) => {
      const on = active && (e.a === i || e.b === i)
      e.line.material.color.setHex(on ? ACCENT : 0xffffff)
      e.line.material.opacity = !active ? e.base : on ? 0.95 : 0.015
      e.pulse.material.color.setHex(on ? ACCENT : 0xffffff)
      e.pulse.material.opacity = !active ? 0.22 : on ? 1 : 0.03
      e.pulse.scale.setScalar(on ? 1.9 : 1)
      if (on && e.drawT >= 1 && !e.wasOn) {
        e.drawT = 0
        e.line.geometry.setDrawRange(0, 2)
      }
      e.wasOn = !!on
    })
    shell.material.opacity = active ? 0.06 : 0.12
    document.querySelectorAll('.work-rail [data-case]').forEach((row) => {
      row.classList.toggle('linked', !!active && active.projects.includes(row.dataset.case))
    })
    if (!detail) return
    if (!active) {
      detail.innerHTML = '<span class="cd-hint">DRAG TO SPIN · SELECT A TOOL</span>'
    } else {
      detail.innerHTML = `
        <b class="cd-name">${active.name}</b>
        <span class="cd-count">${active.projects.length} PROJECT${active.projects.length > 1 ? 'S' : ''}</span>
        <span class="cd-projects">${active.projects.map((p) => NAMES[p] || p).join(' · ')}</span>
      `
    }
  }

  function show(i) {
    if (pinned !== null) return
    current = i
    paint(i)
    ripple(nodes[i])
  }
  function clear() {
    if (pinned !== null) return
    current = null
    paint(null)
  }

  labels.forEach((b) => {
    const i = Number(b.dataset.index)
    b.addEventListener('pointerenter', () => show(i))
    b.addEventListener('pointerleave', clear)
    b.addEventListener('focus', () => show(i))
    b.addEventListener('blur', clear)
    b.addEventListener('click', () => {
      pinned = i
      current = pinned
      paint(pinned)
      ripple(nodes[i])
      showConnections(nodes[i].name, nodes[i].projects)
    })
  })

  document.getElementById('tool-connections')?.addEventListener('close', () => {
    pinned = null
    current = null
    paint(null)
  })

  /* ---- drag to rotate ------------------------------------------------------- */
  let dragging = false
  let lastX = 0, lastY = 0
  let targetX = 0.18, targetY = -0.3
  let curX = 0.18, curY = -0.3
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true
    lastX = e.clientX; lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
    mount.classList.add('dragging')
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return
    targetY += (e.clientX - lastX) * 0.007
    targetX += (e.clientY - lastY) * 0.007
    targetX = Math.max(-1.3, Math.min(1.3, targetX))
    lastX = e.clientX; lastY = e.clientY
  })
  const endDrag = () => { dragging = false; mount.classList.remove('dragging') }
  canvas.addEventListener('pointerup', endDrag)
  canvas.addEventListener('pointercancel', endDrag)

  /* ---- sizing --------------------------------------------------------------- */
  function resize() {
    const w = mount.clientWidth
    const h = mount.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(mount)
  resize()

  /* ---- frame loop ----------------------------------------------------------- */
  let visible = true
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting }, { threshold: 0.02 })
  io.observe(mount)

  const projected = new THREE.Vector3()
  let prev = performance.now()
  function frame(now) {
    requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - prev) / 1000)
    prev = now
    if (!visible) return

    if (!dragging && !reduced && pinned === null) targetY += dt * 0.075

    curX += (targetX - curX) * 0.12
    curY += (targetY - curY) * 0.12
    group.rotation.set(curX, curY, 0)
    group.updateMatrixWorld(true)

    // breathing halos
    if (!reduced) {
      nodes.forEach((n, k) => {
        const pulse = 1 + Math.sin(now * 0.0012 + k * 1.7) * 0.12
        n.halo.material.opacity = (n.halo.userData.base || 0.35) * pulse
      })
    }

    // travelling light + arc draw-on
    if (!reduced) {
      edges.forEach((e) => {
        e.t += dt * e.speed
        if (e.t > 1) e.t -= 1
        const f = e.t * (e.count - 1)
        const i0 = Math.floor(f)
        const i1 = Math.min(e.count - 1, i0 + 1)
        e.pulse.position.copy(e.pts[i0]).lerp(e.pts[i1], f - i0)
        if (e.drawT < 1) {
          e.drawT = Math.min(1, e.drawT + dt * 2.4)
          e.line.geometry.setDrawRange(0, Math.max(2, Math.floor(e.drawT * e.count)))
        } else if (e.line.geometry.drawRange.count < e.count) {
          e.line.geometry.setDrawRange(0, e.count)
        }
      })
    }

    // ripples
    for (let k = ripples.length - 1; k >= 0; k--) {
      const r = ripples[k]
      r.t += dt / 0.85
      if (r.t >= 1) {
        group.remove(r.mesh)
        r.mesh.geometry.dispose()
        r.mesh.material.dispose()
        ripples.splice(k, 1)
        continue
      }
      r.mesh.scale.setScalar(1 + r.t * 5)
      r.mesh.material.opacity = 0.85 * (1 - r.t) * (1 - r.t)
    }

    const w = mount.clientWidth
    const h = mount.clientHeight
    nodes.forEach((n, k) => {
      n.mesh.getWorldPosition(projected)
      const front = projected.z > -R * 0.12
      const v = projected.clone().project(camera)
      const x = (v.x * 0.5 + 0.5) * w
      const y = (-v.y * 0.5 + 0.5) * h
      const label = labels[k]
      label.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
      const depth = Math.max(0.42, Math.min(1, (projected.z / R + 0.3) / 1.2))
      const dimmed = label.classList.contains('dim')
      label.style.opacity = front ? (dimmed ? depth * 0.3 : depth).toFixed(2) : '0'
      label.style.pointerEvents = front ? 'auto' : 'none'
    })
    renderer.render(scene, camera)
  }
  requestAnimationFrame(frame)
  paint(null)
}
