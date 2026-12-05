/* ---------------------------------------------------------------------------
   v36 / sphere.js — the toolkit as a rotatable 3D sphere.

   Tools sit on a Fibonacci sphere, sized and coloured by how widely they're
   used. Arcs between tools that share a project bow above the surface. Labels
   are HTML, projected from 3D every frame, so text stays crisp. Drag to spin,
   hover a tool to trace its connections, click to pin.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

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
  oiltrace: 'OilTrace', docusense: 'DocuSense', wellness: 'WellnessPlus',
  bloodbank: 'Blood Bank', classifier: 'Zero-shot Classifier',
}

const R = 1.55
const ACCENT = 0xff8a4c
const HUB = 0xffb07d
const MID = 0x7fd1c8
const DIM = 0x8fa9ad

export function initSphere() {
  const mount = document.getElementById('constellation')
  const detail = document.getElementById('constellation-detail')
  if (!mount) return

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  mount.innerHTML = ''
  mount.classList.add('constellation--sphere')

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
    labelLayer.innerHTML = '<span class="sphere-fallback-note">3D view unavailable on this device.</span>'
    return
  }
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  camera.position.set(0, 0, 5.6)
  const group = new THREE.Group()
  scene.add(group)

  /* ---- sphere shell: clean latitude / longitude rings ---------------------- */
  const gridMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false })
  function ring(points) {
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), gridMat)
    group.add(line)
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

  /* ---- nodes on a Fibonacci sphere ---------------------------------------- */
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
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(size, 16, 12),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthWrite: false })
    )
    mesh.position.copy(pos)
    group.add(mesh)
    return { name, projects, index: i, pos, mesh, color, hub }
  })

  /* ---- surface arcs between tools that share a project --------------------- */
  const edges = []
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const shared = nodes[i].projects.filter((p) => nodes[j].projects.includes(p))
      if (!shared.length) continue
      const a = nodes[i].pos.clone().normalize()
      const b = nodes[j].pos.clone().normalize()
      const angle = a.angleTo(b)
      if (angle < 0.001 || angle > Math.PI - 0.002) continue
      // spherical interpolation keeps the arc on the shell instead of cutting
      // through the middle of the globe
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
      // heavily used tools get fainter arcs so the globe doesn't turn to mush
      const opacity = shared.length >= 4 ? 0.05 : shared.length === 3 ? 0.075 : shared.length === 2 ? 0.1 : 0.13
      const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity, depthWrite: false })
      const line = new THREE.Line(geo, mat)
      group.add(line)
      edges.push({ line, a: i, b: j, base: opacity })
    }
  }

  /* ---- HTML labels --------------------------------------------------------- */
  const labels = nodes.map((n) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'sphere-label'
    b.textContent = n.name
    b.dataset.index = String(n.index)
    b.setAttribute('aria-label', `${n.name}, used in ${n.projects.length} projects`)
    labelLayer.appendChild(b)
    return b
  })

  /* ---- state + highlight --------------------------------------------------- */
  let pinned = null
  let current = null

  function paint(i) {
    const active = i === null ? null : nodes[i]
    nodes.forEach((n, k) => {
      const isActive = active && k === i
      const linked = active && n.projects.some((p) => active.projects.includes(p))
      n.mesh.material.color.setHex(isActive ? ACCENT : n.color)
      n.mesh.material.opacity = !active ? 0.95 : isActive ? 1 : linked ? 0.85 : 0.28
      n.mesh.scale.setScalar(isActive ? 1.7 : 1)
      labels[k].classList.toggle('active', !!isActive)
      labels[k].classList.toggle('pinned', pinned === k)
      labels[k].classList.toggle('dim', !!active && !isActive && !linked)
    })
    edges.forEach((e) => {
      const on = active && (e.a === i || e.b === i)
      e.line.material.color.setHex(on ? ACCENT : 0xffffff)
      e.line.material.opacity = !active ? e.base : on ? 0.95 : 0.015
    })
    shell.material.opacity = active ? 0.06 : 0.12
    document.querySelectorAll('.work-rail [data-case]').forEach((row) => {
      row.classList.toggle('linked', !!active && active.projects.includes(row.dataset.case))
    })
    if (!detail) return
    if (!active) {
      detail.innerHTML = '<span class="cd-hint">DRAG TO SPIN · HOVER A TOOL · CLICK TO PIN</span>'
    } else {
      detail.innerHTML = `
        <b class="cd-name">${active.name}</b>
        <span class="cd-count">${active.projects.length} PROJECT${active.projects.length > 1 ? 'S' : ''}</span>
        <span class="cd-projects">${active.projects.map((p) => NAMES[p] || p).join(' · ')}</span>
      `
    }
  }

  function show(i) { if (pinned === null) { current = i; paint(i) } }
  function clear() { if (pinned === null) { current = null; paint(null) } }

  labels.forEach((b) => {
    const i = Number(b.dataset.index)
    b.addEventListener('pointerenter', () => show(i))
    b.addEventListener('pointerleave', clear)
    b.addEventListener('focus', () => show(i))
    b.addEventListener('blur', clear)
    b.addEventListener('click', () => {
      pinned = pinned === i ? null : i
      current = pinned
      paint(pinned)
    })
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
  function frame() {
    requestAnimationFrame(frame)
    if (!visible) return
    if (!dragging && !reduced && pinned === null) targetY += 0.0013
    curX += (targetX - curX) * 0.12
    curY += (targetY - curY) * 0.12
    group.rotation.set(curX, curY, 0)
    group.updateMatrixWorld(true)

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
  frame()
  paint(null)
}
