/* ---------------------------------------------------------------------------
   v4 / scene.js — "VECTOR": a tiny retrieval-augmented generation pipeline you
   can watch. Four stations (query → retrieve → rerank → generate) animate in
   sequence whenever a question is chosen. This one is about Prasad's actual
   domain: embeddings, similarity search, reranking and grounded answers.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'
import { QUERIES } from './data.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, b))
const STATION_X = [-8.5, -2.8, 2.8, 8.5]

function documentTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 90
  const ctx = c.getContext('2d')
  ctx.fillStyle = 'rgba(90,140,190,0.10)'
  ctx.fillRect(0, 0, 64, 90)
  ctx.strokeStyle = 'rgba(150,205,255,0.75)'
  ctx.lineWidth = 2
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.moveTo(9, 12 + i * 12)
    ctx.lineTo(i % 3 === 0 ? 40 : 54, 12 + i * 12)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createPipeline(canvas, handlers = {}) {
  const { onStage = () => {}, onInspect = () => {}, onPositions = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch (e) {
    document.body.classList.add('no-pipeline')
    return { run() {}, setPaused() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
  const world = new THREE.Group()
  scene.add(world)

  const COL = {
    cyan: new THREE.Color('#54d6e8'),
    violet: new THREE.Color('#a88bff'),
    amber: new THREE.Color('#ffc46b'),
    muted: new THREE.Color('#4d6f8c'),
    doc: new THREE.Color('#a9cbe4'),
    line: new THREE.Color('#2e5573'),
  }

  scene.add(new THREE.HemisphereLight(0xcfe9ff, 0x0a1220, 1.1))
  const key = new THREE.DirectionalLight(0xe8f6ff, 1.8)
  key.position.set(-6, 12, 10)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xa88bff, 0.7)
  rim.position.set(8, 4, -8)
  scene.add(rim)

  // ---- floor grid + pipeline rail ----------------------------------------
  const grid = new THREE.GridHelper(70, 70, 0x24445c, 0x183044)
  grid.position.y = -3.4
  grid.material.transparent = true
  grid.material.opacity = 0.28
  scene.add(grid)

  const railPts = [new THREE.Vector3(-11.5, -3.25, 0), ...STATION_X.map((x) => new THREE.Vector3(x, -3.25, 0)), new THREE.Vector3(11.5, -3.25, 0)]
  const railCurve = new THREE.CatmullRomCurve3(railPts)
  const railGeo = new THREE.BufferGeometry().setFromPoints(railCurve.getPoints(120))
  const rail = new THREE.Line(railGeo, new THREE.LineBasicMaterial({ color: COL.line, transparent: true, opacity: 0.55 }))
  scene.add(rail)

  // ---- station 1: QUERY ---------------------------------------------------
  const queryGroup = new THREE.Group()
  queryGroup.position.x = STATION_X[0]
  world.add(queryGroup)

  const orbMat = new THREE.MeshStandardMaterial({
    color: COL.cyan, emissive: COL.cyan, emissiveIntensity: 0.35,
    roughness: 0.35, metalness: 0.1,
  })
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.72, 32, 24), orbMat)
  queryGroup.add(orb)
  const orbShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.12, 1),
    new THREE.MeshBasicMaterial({ color: COL.cyan, wireframe: true, transparent: true, opacity: 0.28 })
  )
  queryGroup.add(orbShell)

  const tokenMat = new THREE.MeshStandardMaterial({ color: COL.violet, emissive: COL.violet, emissiveIntensity: 0.25, roughness: 0.5 })
  const tokens = []
  for (let i = 0; i < 7; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), tokenMat)
    queryGroup.add(t)
    tokens.push({ mesh: t, phase: (i / 7) * Math.PI * 2, y: (i % 3 - 1) * 0.42 })
  }

  // ---- station 2: RETRIEVE ------------------------------------------------
  const corpusGroup = new THREE.Group()
  corpusGroup.position.x = STATION_X[1]
  world.add(corpusGroup)

  const docTex = documentTexture()
  const docs = []
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996
    const r = 1.15 + (i % 5) * 0.33
    const mat = new THREE.MeshBasicMaterial({
      map: docTex, color: COL.doc, transparent: true, opacity: 0.68,
      side: THREE.DoubleSide, depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.64), mat)
    mesh.position.set(Math.cos(a) * r, Math.sin(i * 1.7) * 1.5, Math.sin(a) * r)
    mesh.rotation.set(Math.sin(i) * 0.4, a, Math.cos(i) * 0.3)
    mesh.userData.docIndex = i
    corpusGroup.add(mesh)
    docs.push({ mesh, mat, base: mesh.position.clone(), phase: i * 0.7, active: false })
  }

  // beams from the query orb to the retrieved documents
  const beamGeo = new THREE.BufferGeometry()
  beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3))
  const beamMat = new THREE.LineBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.7 })
  const beams = new THREE.LineSegments(beamGeo, beamMat)
  scene.add(beams)

  // ---- station 3: RERANK --------------------------------------------------
  const rankGroup = new THREE.Group()
  rankGroup.position.x = STATION_X[2]
  world.add(rankGroup)

  const bars = []
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: COL.muted, emissive: COL.muted, emissiveIntensity: 0.16, roughness: 0.5,
    })
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), mat)
    bar.position.set((i - 2) * 0.85, -2.9, 0)
    rankGroup.add(bar)
    bars.push({ bar, mat, height: 0.4, target: 0.4 })
  }
  const threshold = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.4, -0.8, 0), new THREE.Vector3(2.4, -0.8, 0)]),
    new THREE.LineDashedMaterial({ color: COL.amber, transparent: true, opacity: 0.3, dashSize: 0.2, gapSize: 0.14 })
  )
  threshold.computeLineDistances()
  rankGroup.add(threshold)

  // ---- station 4: GENERATE ------------------------------------------------
  const genGroup = new THREE.Group()
  genGroup.position.x = STATION_X[3]
  world.add(genGroup)

  const coreMat = new THREE.MeshStandardMaterial({
    color: COL.violet, emissive: COL.violet, emissiveIntensity: 0.45,
    roughness: 0.3, metalness: 0.15, flatShading: true,
  })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 2), coreMat)
  genGroup.add(core)
  const coreWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.42, 1),
    new THREE.MeshBasicMaterial({ color: COL.cyan, wireframe: true, transparent: true, opacity: 0.22 })
  )
  genGroup.add(coreWire)

  const contextMat = new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.07, side: THREE.DoubleSide })
  const context = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), contextMat)
  context.position.set(0, 0, 1.9)
  genGroup.add(context)
  const scanMat = new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.5 })
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.015), scanMat)
  scan.position.set(0, -0.7, 1.92)
  genGroup.add(scan)

  // ---- flow packets -------------------------------------------------------
  const flowCurve = new THREE.CatmullRomCurve3(STATION_X.map((x) => new THREE.Vector3(x, -2.6, 0.6)))
  const packets = []
  for (let i = 0; i < 16; i++) {
    const m = new THREE.MeshBasicMaterial({ color: i % 4 === 3 ? COL.amber : COL.cyan, transparent: true, opacity: 0.75 })
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), m)
    scene.add(p)
    packets.push({ mesh: p, mat: m, t: i / 16 })
  }

  // ---- state --------------------------------------------------------------
  const pointer = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const clock = new THREE.Clock()
  const tmp = new THREE.Vector3()
  const tmp2 = new THREE.Vector3()

  let pipelineT = 1.4
  let runningPipeline = false
  let activeQuery = 0
  let lastStage = -1
  let azimuth = 0
  let targetAzimuth = 0
  let tilt = 0
  let targetTilt = 0
  let dragging = false
  let moved = false
  let startX = 0
  let lastX = 0
  let lastY = 0
  let dist = 21
  let hovered = null
  let paused = reduced
  let running = true
  let frameId = 0

  const labelNodes = {
    query: new THREE.Vector3(STATION_X[0], 2.1, 0),
    retrieve: new THREE.Vector3(STATION_X[1], 2.1, 0),
    rerank: new THREE.Vector3(STATION_X[2], 2.1, 0),
    generate: new THREE.Vector3(STATION_X[3], 2.1, 0),
  }

  function run(index) {
    activeQuery = clamp(index, 0, QUERIES.length - 1)
    pipelineT = 0
    runningPipeline = true
    lastStage = -1
    const q = QUERIES[activeQuery]
    docs.forEach((d) => { d.active = false })
    q.docs.forEach((doc, i) => { if (docs[i]) docs[i].active = true })
    bars.forEach((b, i) => { b.target = i < q.docs.length ? q.docs[i].score : 0.25 })
  }

  function hitTest() {
    ray.setFromCamera(pointer, camera)
    const hits = ray.intersectObjects([orb, core, ...docs.map((d) => d.mesh)], false)
    if (!hits.length) return null
    const o = hits[0].object
    if (o === orb) return { type: 'query' }
    if (o === core) return { type: 'core' }
    return { type: 'doc', index: o.userData.docIndex }
  }

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    if (dragging) {
      if (Math.abs(e.clientX - startX) > 5) moved = true
      targetAzimuth = clamp(targetAzimuth + (e.clientX - lastX) * 0.003, -0.65, 0.65)
      targetTilt = clamp(targetTilt + (e.clientY - lastY) * 0.002, -0.25, 0.35)
      lastX = e.clientX
      lastY = e.clientY
      return
    }
    const h = hitTest()
    const id = h ? `${h.type}:${h.index ?? ''}` : null
    if (id !== hovered) {
      hovered = id
      canvas.style.cursor = h ? 'pointer' : 'grab'
    }
  }

  function onPointerDown(e) {
    dragging = true
    moved = false
    startX = lastX = e.clientX
    lastY = e.clientY
    canvas.style.cursor = 'grabbing'
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId)
  }

  function onPointerUp(e) {
    if (!dragging) return
    dragging = false
    canvas.releasePointerCapture && canvas.releasePointerCapture(e.pointerId)
    canvas.style.cursor = hovered ? 'pointer' : 'grab'
    if (moved) return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    const h = hitTest()
    if (!h) return
    if (h.type === 'doc') {
      const q = QUERIES[activeQuery]
      const doc = q.docs.find((_, i) => i === h.index)
      onInspect(doc ? doc.label : `doc_${h.index}`)
    } else if (h.type === 'core') {
      onInspect('grounded answer')
    } else {
      onInspect('query encoded')
    }
  }

  function onWheel(e) {
    e.preventDefault()
    dist = clamp(dist + e.deltaY * 0.01, 15, 29)
  }

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  function setPaused(value) { paused = value }

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    const raw = clock.getDelta()
    const dt = Math.min(raw, 0.05)
    const t = clock.elapsedTime

    if (runningPipeline) {
      pipelineT += raw / 2.4
      if (pipelineT >= 1) { pipelineT = 1; runningPipeline = false }
      const stage = pipelineT < 0.18 ? 0 : pipelineT < 0.45 ? 1 : pipelineT < 0.72 ? 2 : 3
      if (stage !== lastStage) { lastStage = stage; onStage(stage) }
    }

    // query tokens
    tokens.forEach((tk, i) => {
      const a = tk.phase + (paused ? 0 : t * 0.32)
      tk.mesh.position.set(Math.cos(a) * 1.7, tk.y + Math.sin(a * 2) * 0.25, Math.sin(a) * 1.7)
      tk.mesh.rotation.y += dt * 0.5
    })
    orbShell.rotation.y += dt * 0.12
    const pulse = 1 + Math.sin(t * 2.2) * 0.05
    orb.scale.setScalar(pipelineT < 0.1 ? pulse : 1)

    // corpus documents drift; retrieved ones lift toward the query
    const retrieveAmount = clamp((pipelineT - 0.1) / 0.35, 0, 1)
    docs.forEach((d) => {
      const wobble = paused ? 0 : Math.sin(t * 0.7 + d.phase) * 0.12
      const targetScale = d.active ? 1.25 + retrieveAmount * 0.55 : 1
      d.mesh.scale.setScalar(d.mesh.scale.x + (targetScale - d.mesh.scale.x) * 0.08)
      d.mesh.position.y += ((d.base.y + wobble + (d.active ? retrieveAmount * 0.55 : 0)) - d.mesh.position.y) * 0.08
      d.mesh.rotation.y += dt * (d.active ? 0.35 : 0.12)
      const targetOpacity = d.active ? 0.98 : retrieveAmount > 0.1 ? 0.45 : 0.68
      d.mat.opacity += (targetOpacity - d.mat.opacity) * 0.08
      d.mat.color.copy(d.active ? COL.amber : COL.doc)
    })

    // beams from query orb to the three retrieved documents
    const beamOn = clamp((pipelineT - 0.15) / 0.2, 0, 1) * (1 - clamp((pipelineT - 0.55) / 0.25, 0, 1))
    orb.getWorldPosition(tmp)
    const pos = beamGeo.attributes.position
    QUERIES[activeQuery].docs.forEach((_, i) => {
      const d = docs[i]
      if (!d) return
      d.mesh.getWorldPosition(tmp2)
      pos.setXYZ(i * 2, tmp.x, tmp.y, tmp.z)
      pos.setXYZ(i * 2 + 1, tmp2.x, tmp2.y, tmp2.z)
    })
    pos.needsUpdate = true
    beamMat.opacity = beamOn * (0.45 + 0.25 * Math.sin(t * 5))

    // rerank bars rise to their similarity scores
    bars.forEach((b, i) => {
      b.height += (b.target - b.height) * 0.06
      const h = 0.4 + b.height * 2.7
      b.bar.scale.y = h
      b.bar.position.y = -3.1 + h / 2
      const lit = pipelineT > 0.42 && i === 0
      b.mat.color.copy(lit ? COL.amber : COL.muted)
      b.mat.emissive.copy(lit ? COL.amber : COL.muted)
      b.mat.emissiveIntensity = lit ? 0.32 : 0.12
    })

    // generation core + context scan
    core.rotation.y += dt * 0.16
    core.rotation.x += dt * 0.07
    coreWire.rotation.y -= dt * 0.1
    const answerAmount = clamp((pipelineT - 0.7) / 0.3, 0, 1)
    coreMat.emissiveIntensity = 0.28 + answerAmount * 0.5 + Math.sin(t * 2.6) * 0.06
    contextMat.opacity = 0.05 + answerAmount * 0.12
    scan.position.y = -0.8 + ((t * 0.55) % 1) * 1.6
    scanMat.opacity = 0.18 + answerAmount * 0.45

    // packets flow along the rail faster while the pipeline is running
    packets.forEach((p, i) => {
      p.t = (p.t + dt * (runningPipeline ? 0.28 : 0.07)) % 1
      flowCurve.getPointAt(p.t, p.mesh.position)
      p.mat.opacity = 0.25 + 0.6 * Math.sin(Math.PI * p.t)
    })

    // camera orbit + parallax
    azimuth += (targetAzimuth - azimuth) * 0.06
    tilt += (targetTilt - tilt) * 0.06
    camera.position.set(
      Math.sin(azimuth) * dist + (paused ? 0 : pointer.x * 0.35),
      3.6 + tilt * 9,
      Math.cos(azimuth) * dist
    )
    camera.lookAt(1.4, -0.2, 0)

    // project station labels into the DOM
    const positions = {}
    Object.entries(labelNodes).forEach(([key, v]) => {
      tmp.copy(v).project(camera)
      positions[key] = {
        x: (tmp.x * 0.5 + 0.5) * window.innerWidth,
        y: (-tmp.y * 0.5 + 0.5) * window.innerHeight,
        visible: tmp.z > -1 && tmp.z < 1,
      }
    })
    onPositions(positions)

    renderer.render(scene, camera)
  }

  window.addEventListener('resize', resize, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('wheel', onWheel, { passive: false })

  resize()
  tick()
  if (reduced) { paused = true }

  return {
    run,
    setPaused,
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('wheel', onWheel)
      renderer.dispose()
    },
  }
}
