/* ---------------------------------------------------------------------------
   v5 / scene.js — "PAPER": a pop-up field guide. Everything is flat paper,
   cardboard and real shadows. No glow, no wireframes, no sci-fi. Selecting a
   chapter unfolds its little diorama; individual pieces carry handwritten
   notes you can click to read.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'
import { CHAPTERS, PIECES } from './data.js'

const C = {
  cream: 0xf7f1e6, paper: 0xfffaf0, ink: 0x2b2620,
  coral: 0xe05a3a, mustard: 0xe6b23c, teal: 0x3f8f86,
  sky: 0x8bb8cc, brown: 0xb69268, red: 0xc4472f,
  green: 0x7a9f78, lilac: 0xb6a2c4, sand: 0xe8d8ba,
}

export function createBook(canvas, handlers = {}) {
  const { onInspect = () => {}, onPositions = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch (e) {
    document.body.classList.add('no-book')
    return { setChapter() {}, setPaused() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  camera.position.set(0, 5.6, 13.5)
  camera.lookAt(0, -0.4, 0)

  scene.add(new THREE.HemisphereLight(0xfff6e8, 0x9c866c, 1.55))
  const key = new THREE.DirectionalLight(0xfff2df, 2.3)
  key.position.set(-6, 11, 8)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -14
  key.shadow.camera.right = 14
  key.shadow.camera.top = 14
  key.shadow.camera.bottom = -14
  key.shadow.bias = -0.0006
  key.shadow.radius = 4
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xdce8f0, 0.4)
  fill.position.set(7, 4, -5)
  scene.add(fill)

  // ---- the table and backdrop --------------------------------------------
  const tableMat = new THREE.MeshStandardMaterial({ color: C.brown, roughness: 1 })
  const table = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 18), tableMat)
  table.position.set(0, -2.35, 0)
  table.receiveShadow = true
  scene.add(table)

  const backMat = new THREE.MeshStandardMaterial({ color: C.cream, roughness: 1, side: THREE.DoubleSide })
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), backMat)
  backdrop.position.set(0, 4, -7)
  backdrop.receiveShadow = true
  scene.add(backdrop)

  const stage = new THREE.Group()
  scene.add(stage)
  const chapters = new Map()

  // ---- helpers ------------------------------------------------------------
  function register(group, mesh, info) {
    mesh.castShadow = true
    mesh.receiveShadow = true
    const targetRot = mesh.rotation.clone()
    const targetPos = mesh.position.clone()
    mesh.userData.targetRot = targetRot
    mesh.userData.targetPos = targetPos
    mesh.userData.info = info || ''
    mesh.userData.phase = Math.random() * Math.PI * 2
    mesh.userData.progress = reduced ? 1 : 0
    mesh.rotation.x = targetRot.x - 1.15
    mesh.position.y = targetPos.y + 0.45
    mesh.scale.setScalar(reduced ? 1 : 0.01)
    group.userData.pieces.push(mesh)
    group.add(mesh)
    return mesh
  }

  function sheet(group, w, h, color, pos, rot = [0, 0, 0], info = '') {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide })
    )
    m.position.set(...pos)
    m.rotation.set(...rot)
    return register(group, m, info)
  }

  function card(group, w, h, d, color, pos, rot = [0, 0, 0], info = '') {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 1 })
    )
    m.position.set(...pos)
    m.rotation.set(...rot)
    return register(group, m, info)
  }

  function coin(group, r, color, pos, rot = [0, 0, 0], info = '') {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(r, 28),
      new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide })
    )
    m.position.set(...pos)
    m.rotation.set(...rot)
    return register(group, m, info)
  }

  function cone(group, r, h, color, pos, rot = [0, 0, 0], info = '') {
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 3),
      new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true })
    )
    m.position.set(...pos)
    m.rotation.set(...rot)
    return register(group, m, info)
  }

  function line(group, from, to, color = C.ink) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(...from), new THREE.Vector3(...to),
    ])
    return group.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.4 })))
  }

  function makeGroup(id) {
    const g = new THREE.Group()
    g.userData.pieces = []
    g.userData.id = id
    g.visible = false
    stage.add(g)
    chapters.set(id, g)
    return g
  }

  // ---- about: a desk, a person, and a very crooked matrix -----------------
  {
    const g = makeGroup('about')
    const notes = PIECES.about
    sheet(g, 9, 5.2, C.paper, [-1.4, 0.6, -2.4], [0, 0, -0.02], notes[1])
    card(g, 5, 0.28, 2.1, C.brown, [0.7, -1.35, 0.2], [0, 0, 0], notes[0])
    card(g, 0.28, 1.9, 0.28, C.brown, [-1.5, -0.5, 0.8], [0, 0, 0.08])
    card(g, 0.28, 1.9, 0.28, C.brown, [2.9, -0.5, 0.8], [0, 0, -0.08])
    sheet(g, 1.9, 1.3, C.ink, [0.8, -0.15, -0.5], [-0.18, 0, 0], notes[2])
    sheet(g, 1.9, 0.95, C.sand, [0.8, -1.15, 0.55], [-1.15, 0, 0])
    coin(g, 0.55, C.mustard, [0.8, 0.95, 0.15], [0, 0, 0], notes[4])
    cone(g, 0.42, 0.8, C.coral, [0.8, 1.85, 0.15], [0, 0, 0.15])
    sheet(g, 2.1, 1.05, C.paper, [-2.3, 1.55, 0.9], [0, 0.22, 0], notes[4])
    cone(g, 0.16, 0.4, C.paper, [-1.4, 1.0, 0.9], [0, 0, -2.4])
    // a small, wonky confusion matrix pinned to the notebook
    for (let r = 0; r < 4; r++) {
      for (let c2 = 0; c2 < 4; c2++) {
        const on = r === c2
        sheet(g, 0.26, 0.26, on ? C.coral : C.sand,
          [-3.3 + c2 * 0.32, 1.6 - r * 0.32, -2.25], [0, 0, 0.03], notes[3])
      }
    }
  }

  // ---- skills: a pegboard of hanging tools --------------------------------
  {
    const g = makeGroup('skills')
    const notes = PIECES.skills
    sheet(g, 8.5, 5.2, C.mustard, [0, 0.7, -2.6], [0, 0, 0], notes[4])
    const xs = [-3.1, -1.85, -0.6, 0.65, 1.9, 3.15]
    xs.forEach((x, i) => {
      const y = 0.7 + (i % 2 ? -0.45 : 0.2)
      line(g, [x, 2.6, -2.4], [x, y + 0.5, 0.1])
      coin(g, 0.075, C.ink, [x, 2.6, -2.35], [0, 0, 0])
      if (i === 0) sheet(g, 0.95, 1.25, C.coral, [x, y, 0.15], [0, 0, 0.05], notes[0])
      if (i === 1) cone(g, 0.5, 1.3, C.ink, [x, y, 0.15], [0, 0, Math.PI], notes[1])
      if (i === 2) sheet(g, 1.15, 0.35, C.teal, [x, y, 0.15], [0, 0, -0.2], notes[2])
      if (i === 3) coin(g, 0.55, C.sky, [x, y, 0.15], [0, 0, 0], notes[3])
      if (i === 4) sheet(g, 0.8, 1.1, C.lilac, [x, y, 0.15], [0, 0, 0.24], notes[5])
      if (i === 5) coin(g, 0.45, C.green, [x, y, 0.15], [0, 0, 0], notes[5])
    })
    sheet(g, 3.4, 0.55, C.paper, [0, -1.85, 0.4], [0, 0, -0.02], notes[3])
  }

  // ---- experience: three steps with paper tickets ------------------------
  {
    const g = makeGroup('experience')
    const notes = PIECES.experience
    const steps = [
      { x: -3.3, y: -1.85, c: C.green },
      { x: 0, y: -1.15, c: C.sky },
      { x: 3.3, y: -0.45, c: C.coral },
    ]
    steps.forEach((s, i) => {
      card(g, 2.9, 0.55, 2.2, s.c, [s.x, s.y, 0], [0, 0, 0], notes[i])
      sheet(g, 2.2, 1.15, C.paper, [s.x, s.y + 1.0, -0.3], [0, 0, (i - 1) * 0.04], notes[i])
      card(g, 0.06, 0.9, 0.06, C.ink, [s.x + 1.15, s.y + 1.15, -0.2])
      cone(g, 0.3, 0.55, C.mustard, [s.x + 1.32, s.y + 1.5, -0.2], [0, 0, -1.1])
    })
    sheet(g, 6.4, 0.6, C.sand, [0, -2.05, 1.7], [0, 0, 0], notes[4])
  }

  // ---- projects: five standing cards with tiny symbols -------------------
  {
    const g = makeGroup('projects')
    const notes = PIECES.projects
    const cols = [C.sky, C.teal, C.green, C.red, C.lilac]
    const xs = [-4.1, -2.05, 0, 2.05, 4.1]
    xs.forEach((x, i) => {
      const tilt = (i - 2) * 0.035
      sheet(g, 1.7, 2.6, cols[i], [x, -0.55, 0], [0, 0, tilt], notes[i])
      sheet(g, 1.3, 0.14, C.paper, [x, 0.25, 0.04], [0, 0, tilt])
      if (i === 0) {
        coin(g, 0.32, C.paper, [x, -0.5, 0.08], [0, 0, tilt], notes[0])
        cone(g, 0.2, 0.42, C.paper, [x - 0.28, -0.75, 0.08], [0, 0, tilt - 2.2], notes[0])
      }
      if (i === 1) sheet(g, 0.95, 1.2, C.paper, [x, -0.55, 0.08], [0, 0, tilt], notes[1])
      if (i === 2) {
        coin(g, 0.2, C.paper, [x - 0.14, -0.4, 0.08], [0, 0, tilt], notes[2])
        coin(g, 0.2, C.paper, [x + 0.14, -0.4, 0.08], [0, 0, tilt], notes[2])
        cone(g, 0.28, 0.5, C.paper, [x, -0.72, 0.08], [0, 0, tilt + Math.PI], notes[2])
      }
      if (i === 3) card(g, 0.5, 0.9, 0.08, C.paper, [x, -0.55, 0.08], [0, 0, tilt], notes[3])
      if (i === 4) {
        for (let k = 0; k < 3; k++) sheet(g, 1.0, 0.16, C.paper, [x, -0.25 - k * 0.28, 0.08 + k * 0.01], [0, 0, tilt], notes[4])
      }
    })
  }

  // ---- contact: an outbox and a paper aeroplane --------------------------
  {
    const g = makeGroup('contact')
    const notes = PIECES.contact
    const plane = new THREE.Mesh(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([
        0, 0.35, 0, -1.1, -0.25, 0.15, 0.12, -0.08, -0.2,
        0, 0.35, 0, 1.1, -0.25, 0.15, 0.12, -0.08, -0.2,
        -1.1, -0.25, 0.15, 1.1, -0.25, 0.15, 0.12, -0.08, -0.2,
      ], 3)),
      new THREE.MeshStandardMaterial({ color: C.paper, roughness: 1, side: THREE.DoubleSide })
    )
    plane.geometry.computeVertexNormals()
    plane.position.set(-1.7, 1.35, 0.9)
    plane.rotation.set(-0.3, 0.1, 0.12)
    register(g, plane, notes[0])
    g.userData.plane = plane

    card(g, 2.4, 1.5, 1.6, C.coral, [2.2, -1.25, 0], [0, 0, 0], notes[1])
    card(g, 2.3, 0.16, 1.7, C.ink, [2.2, -0.45, 0], [0, 0, 0])
    card(g, 0.08, 0.75, 0.08, C.ink, [3.2, 0.15, -0.2])
    sheet(g, 0.55, 0.4, C.mustard, [3.45, 0.45, -0.2], [0, 0, 0])
    sheet(g, 1.5, 1.75, C.paper, [-2.6, -0.75, -1.4], [0, 0.2, 0.05], notes[2])
    coin(g, 0.52, C.teal, [-2.6, -0.55, -1.3], [0, 0, 0], notes[2])
    sheet(g, 3.2, 0.5, C.sand, [0, -2.0, 1.8], [0, 0, 0], notes[3])
  }

  // ---- dust motes ---------------------------------------------------------
  const dustGeo = new THREE.BufferGeometry()
  const dustPos = new Float32Array(120 * 3)
  for (let i = 0; i < 120; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 20
    dustPos[i * 3 + 1] = Math.random() * 8 - 2
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 10
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.45 }))
  scene.add(dust)

  // ---- interaction --------------------------------------------------------
  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const clock = new THREE.Clock()
  const projected = new THREE.Vector3()
  const titleAnchor = new THREE.Vector3(0, 3.5, -1.5)

  let active = null
  let paused = reduced
  let yaw = 0
  let targetYaw = 0
  let dragging = false
  let moved = false
  let startX = 0
  let lastX = 0
  let running = true
  let frameId = 0

  function setChapter(id) {
    if (!chapters.has(id) || id === active) return
    active = id
    chapters.forEach((g, key) => {
      g.visible = key === id
      if (key === id) {
        g.userData.elapsed = 0
        g.userData.pieces.forEach((p, i) => {
          p.userData.progress = reduced ? 1 : 0
          p.userData.delay = i * 0.035
        })
      }
    })
  }

  function pick() {
    if (!active) return null
    ray.setFromCamera(pointer, camera)
    const hits = ray.intersectObjects(chapters.get(active).userData.pieces, false)
    return hits.length ? hits[0].object : null
  }

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    if (dragging) {
      if (Math.abs(e.clientX - startX) > 5) moved = true
      targetYaw = THREE.MathUtils.clamp(targetYaw + (e.clientX - lastX) * 0.003, -0.32, 0.32)
      lastX = e.clientX
      return
    }
    canvas.style.cursor = pick() ? 'pointer' : 'grab'
  }

  function onPointerDown(e) {
    dragging = true
    moved = false
    startX = lastX = e.clientX
    canvas.style.cursor = 'grabbing'
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId)
  }

  function onPointerUp(e) {
    if (!dragging) return
    dragging = false
    canvas.releasePointerCapture && canvas.releasePointerCapture(e.pointerId)
    canvas.style.cursor = 'grab'
    if (moved) return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    const hit = pick()
    if (hit) onInspect(hit.userData.info || 'a small detail worth noticing')
  }

  function onResize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
  }

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    const raw = clock.getDelta()
    const dt = Math.min(raw, 0.05)
    const t = clock.elapsedTime

    yaw += (targetYaw - yaw) * 0.06
    stage.rotation.y = yaw

    if (active) {
      const g = chapters.get(active)
      g.userData.elapsed += raw
      g.userData.pieces.forEach((p) => {
        const pr = reduced ? 1 : Math.min(1, Math.max(0, (g.userData.elapsed - (p.userData.delay || 0)) * 2.4))
        p.userData.progress = pr
        const eased = 1 - Math.pow(1 - pr, 3)
        const target = p.userData.targetRot
        const sway = paused ? 0 : Math.sin(t * 0.8 + p.userData.phase) * 0.018
        p.rotation.x = target.x - (1 - eased) * 1.15
        p.rotation.z = target.z + sway
        p.position.y = p.userData.targetPos.y + (1 - eased) * 0.45 + (paused ? 0 : Math.sin(t * 0.9 + p.userData.phase) * 0.025)
        p.scale.setScalar(Math.max(0.01, eased))
      })
      if (g.userData.plane && !paused) {
        g.userData.plane.position.y += Math.sin(t * 1.2) * 0.0015
        g.userData.plane.rotation.z = 0.12 + Math.sin(t * 0.7) * 0.05
      }
    }

    if (!paused) {
      const pos = dust.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, pos.getY(i) + dt * 0.12)
        if (pos.getY(i) > 6.5) pos.setY(i, -2)
      }
      pos.needsUpdate = true
    }

    projected.copy(titleAnchor).project(camera)
    onPositions({
      x: (projected.x * 0.5 + 0.5) * window.innerWidth,
      y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
    })

    renderer.render(scene, camera)
  }

  window.addEventListener('resize', onResize, { passive: true })
  canvas.addEventListener('pointermove', onPointerMove, { passive: true })
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp)

  onResize()
  setChapter('about')
  tick()

  return {
    setChapter,
    setPaused(value) { paused = value },
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      renderer.dispose()
    },
  }
}
