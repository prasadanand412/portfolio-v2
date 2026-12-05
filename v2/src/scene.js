/* ---------------------------------------------------------------------------
   v2 / scene.js — "OBJECTS": a tactile tabletop. Solid matte things sit on a
   paper mat, lit by a real light with soft shadows. No glow, no wireframes,
   no neon. The same content graph is now a physical index you can turn.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { NODES, EDGES } from './data.js'

const PALETTES = {
  clay: {
    paper: '#f2ece1', mat: '#e8dfcf', ink: '#25211c',
    tones: ['#b9553a', '#3f6b5b', '#c78b3b', '#6d5a86', '#a8503c'],
  },
  ink: {
    paper: '#e9e7e1', mat: '#dedbd3', ink: '#141414',
    tones: ['#202020', '#4b4b4b', '#77736c', '#2f2f2f', '#b23b2a'],
  },
  citrus: {
    paper: '#f5f0dc', mat: '#ece4c9', ink: '#1d2417',
    tones: ['#e0a129', '#5c8c4b', '#d26a3c', '#3f7d8c', '#aebc38'],
  },
}

// Tabletop coordinates. These are deliberately not the old constellation layout.
const LAYOUT = {
  core: { pos: [0, 0.72, 0], shape: 'knot', tone: 0, size: 0.82 },

  about: { pos: [-4.6, 0.52, 1.7], shape: 'octa', tone: 1, size: 0.62 },
  skills: { pos: [4.5, 0.52, 0.7], shape: 'box', tone: 2, size: 0.58 },
  experience: { pos: [-3.5, 0.5, -3.4], shape: 'disc', tone: 3, size: 0.7 },
  projects: { pos: [3.7, 0.5, -2.6], shape: 'tile', tone: 0, size: 0.78 },
  contact: { pos: [0.3, 0.5, 5.1], shape: 'capsule', tone: 1, size: 0.62 },
  now: { pos: [0.4, 0.5, -5.4], shape: 'sphere', tone: 4, size: 0.6 },

  p1: { pos: [6.0, 0.32, -1.5], shape: 'dice', tone: 0, size: 0.44 },
  p2: { pos: [6.1, 0.32, -3.7], shape: 'dice', tone: 2, size: 0.44 },
  p3: { pos: [4.1, 0.32, -5.0], shape: 'dice', tone: 1, size: 0.44 },
  p4: { pos: [2.0, 0.32, -4.2], shape: 'dice', tone: 3, size: 0.44 },
  p5: { pos: [1.9, 0.32, -1.6], shape: 'dice', tone: 4, size: 0.44 },

  e1: { pos: [-6.2, 0.32, -2.5], shape: 'pebble', tone: 0, size: 0.5 },
  e2: { pos: [-5.7, 0.32, -5.0], shape: 'pebble', tone: 2, size: 0.5 },
  e3: { pos: [-2.6, 0.32, -5.6], shape: 'pebble', tone: 1, size: 0.5 },
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function makeGeometry(shape, s) {
  switch (shape) {
    case 'knot': return new THREE.TorusKnotGeometry(s * 0.52, s * 0.16, 96, 14, 2, 3)
    case 'octa': return new THREE.OctahedronGeometry(s, 0)
    case 'box': return new RoundedBoxGeometry(s * 1.35, s * 1.7, s * 1.35, 4, s * 0.2)
    case 'tile': return new RoundedBoxGeometry(s * 1.9, s * 0.55, s * 1.3, 4, s * 0.16)
    case 'disc': return new THREE.CylinderGeometry(s, s, s * 0.45, 40)
    case 'capsule': return new THREE.CapsuleGeometry(s * 0.42, s * 0.75, 6, 20)
    case 'sphere': return new THREE.SphereGeometry(s * 0.72, 32, 22)
    case 'dice': return new RoundedBoxGeometry(s, s, s, 4, s * 0.17)
    case 'pebble': return new THREE.DodecahedronGeometry(s * 0.72, 0)
    default: return new THREE.SphereGeometry(s, 24, 18)
  }
}

export function createTable(canvas, handlers = {}) {
  const { onHover = () => {}, onSelect = () => {}, onPositions = () => {}, onDrag = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch (e) {
    document.body.classList.add('no-table')
    return { setSelected() {}, setHovered() {}, setPalette() {}, setPaused() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
  const world = new THREE.Group()
  scene.add(world)

  let palette = PALETTES.clay

  // ---- light: one warm key, a soft sky fill, a quiet bounce ----------------
  const hemi = new THREE.HemisphereLight(0xfffaf0, 0x9d8c78, 1.35)
  scene.add(hemi)
  const key = new THREE.DirectionalLight(0xfff2df, 2.5)
  key.position.set(-7, 13, 7)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -13
  key.shadow.camera.right = 13
  key.shadow.camera.top = 13
  key.shadow.camera.bottom = -13
  key.shadow.camera.near = 1
  key.shadow.camera.far = 40
  key.shadow.bias = -0.0006
  key.shadow.radius = 4
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.45)
  fill.position.set(8, 5, -6)
  scene.add(fill)

  // ---- ground + mat -------------------------------------------------------
  const groundMat = new THREE.MeshStandardMaterial({ color: palette.paper, roughness: 1, metalness: 0 })
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const matMat = new THREE.MeshStandardMaterial({ color: palette.mat, roughness: 1, metalness: 0 })
  const mat = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 10.2, 0.09, 96), matMat)
  mat.position.y = 0.045
  mat.receiveShadow = true
  world.add(mat)

  const ringMat = new THREE.MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.1 })
  for (const r of [3.2, 6.2, 9.2]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 3, 160), ringMat)
    ring.rotation.x = Math.PI / 2
    ring.position.y = 0.1
    world.add(ring)
  }

  // ---- objects ------------------------------------------------------------
  const objects = new Map()
  const hitMeshes = []

  NODES.forEach((node) => {
    const layout = LAYOUT[node.id]
    if (!layout) return
    const group = new THREE.Group()
    group.position.set(...layout.pos)

    const material = new THREE.MeshStandardMaterial({
      color: palette.tones[layout.tone],
      roughness: 0.9,
      metalness: 0,
      flatShading: layout.shape === 'octa' || layout.shape === 'pebble',
      transparent: true,
      opacity: 1,
    })
    const mesh = new THREE.Mesh(makeGeometry(layout.shape, layout.size), material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)

    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(layout.size * 1.6, 0.7), 10, 8), hitMat)
    hit.userData.nodeId = node.id
    group.add(hit)
    hitMeshes.push(hit)

    world.add(group)
    objects.set(node.id, {
      id: node.id, group, mesh, material, hit,
      base: new THREE.Vector3(...layout.pos),
      tone: layout.tone, shape: layout.shape,
      phase: Math.random() * Math.PI * 2,
      speed: 0.1 + Math.random() * 0.1,
    })
  })

  // ---- threads between objects -------------------------------------------
  const threadMat = new THREE.LineDashedMaterial({
    color: palette.ink, transparent: true, opacity: 0.24, dashSize: 0.18, gapSize: 0.14,
  })
  const threadPos = []
  const beadPairs = []
  EDGES.forEach(([a, b]) => {
    const la = LAYOUT[a]; const lb = LAYOUT[b]
    if (!la || !lb) return
    threadPos.push(la.pos[0], 0.11, la.pos[2], lb.pos[0], 0.11, lb.pos[2])
    beadPairs.push([new THREE.Vector3(la.pos[0], 0.14, la.pos[2]), new THREE.Vector3(lb.pos[0], 0.14, lb.pos[2])])
  })
  const threadGeo = new THREE.BufferGeometry()
  threadGeo.setAttribute('position', new THREE.Float32BufferAttribute(threadPos, 3))
  const threads = new THREE.LineSegments(threadGeo, threadMat)
  threads.computeLineDistances()
  world.add(threads)

  const beads = beadPairs.map((pair, i) => {
    const m = new THREE.MeshStandardMaterial({ color: palette.tones[i % 5], roughness: 0.8 })
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), m)
    bead.castShadow = true
    bead.position.lerpVectors(pair[0], pair[1], ((i * 0.23) % 1))
    world.add(bead)
    return { bead, m, pair, t: (i * 0.23) % 1, speed: 0.07 + (i % 4) * 0.015 }
  })

  // ---- interaction --------------------------------------------------------
  const pointer = new THREE.Vector2()
  const raycaster = new THREE.Raycaster()
  const clock = new THREE.Clock()

  let selected = null
  let hovered = null
  let paused = reduced
  let targetRotY = -0.28
  let rotVelY = 0
  let distance = 14
  let targetDistance = 14
  let dragging = false
  let moved = false
  let startX = 0
  let startY = 0
  let lastX = 0
  let lastY = 0
  let running = true
  let frameId = 0
  const lookTarget = new THREE.Vector3()

  function relatedTo(id) {
    if (!id) return null
    if (id === 'core') return new Set(NODES.map((n) => n.id))
    const set = new Set([id])
    const node = NODES.find((n) => n.id === id)
    if (node && node.parent) set.add(node.parent)
    NODES.forEach((n) => { if (n.parent === id) set.add(n.id) })
    return set
  }

  function hitTest() {
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(hitMeshes, false)
    return hits.length ? hits[0].object.userData.nodeId : null
  }

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    if (dragging) {
      const dx = e.clientX - lastX
      if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 5) moved = true
      targetRotY += dx * 0.006
      rotVelY = dx * 0.006
      lastX = e.clientX
      lastY = e.clientY
      onDrag(true)
      return
    }
    const id = hitTest()
    if (id !== hovered) {
      hovered = id
      canvas.style.cursor = id ? 'pointer' : 'grab'
      onHover(id)
    }
  }

  function onPointerDown(e) {
    dragging = true
    moved = false
    startX = lastX = e.clientX
    startY = lastY = e.clientY
    rotVelY = 0
    canvas.style.cursor = 'grabbing'
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId)
  }

  function onPointerUp(e) {
    if (!dragging) return
    dragging = false
    canvas.releasePointerCapture && canvas.releasePointerCapture(e.pointerId)
    onDrag(false)
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    canvas.style.cursor = hovered ? 'pointer' : 'grab'
    if (!moved) onSelect(hitTest())
  }

  function onWheel(e) {
    e.preventDefault()
    targetDistance = clamp(targetDistance + e.deltaY * 0.012, 9, 24)
  }

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  function setSelected(id) { selected = id }
  function setHovered(id) { hovered = id }
  function setPaused(value) { paused = value }

  function setPalette(name) {
    palette = PALETTES[name] || PALETTES.clay
    groundMat.color.set(palette.paper)
    matMat.color.set(palette.mat)
    ringMat.color.set(palette.ink)
    threadMat.color.set(palette.ink)
    objects.forEach((o) => o.material.color.set(palette.tones[o.tone]))
    beads.forEach((b, i) => b.m.color.set(palette.tones[i % 5]))
  }

  // ---- loop ---------------------------------------------------------------
  const projected = new THREE.Vector3()
  const worldPos = new THREE.Vector3()

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime

    if (!paused) {
      if (!dragging) {
        targetRotY += rotVelY
        rotVelY *= 0.93
        if (!selected) targetRotY += dt * 0.035
      }
      beads.forEach((b) => {
        b.t = (b.t + dt * b.speed) % 1
        b.bead.position.lerpVectors(b.pair[0], b.pair[1], b.t)
      })
    }

    world.rotation.y += (targetRotY - world.rotation.y) * 0.07
    distance += (targetDistance - distance) * 0.07
    camera.position.set(0, 8 + (distance - 17) * 0.35, distance)

    if (selected && objects.has(selected)) {
      objects.get(selected).group.getWorldPosition(worldPos)
      lookTarget.lerp(worldPos.multiplyScalar(0.28), 0.06)
    } else {
      lookTarget.lerp(new THREE.Vector3(0, 0.4, 0), 0.06)
    }
    camera.lookAt(lookTarget)

    const related = relatedTo(selected)
    objects.forEach((o, id) => {
      const isSel = id === selected
      const isHover = id === hovered
      const dim = related && !related.has(id)
      const bob = paused ? 0 : Math.sin(t * 0.95 + o.phase) * 0.055
      const lift = isSel ? 0.42 : isHover ? 0.16 : 0
      o.group.position.y = o.base.y + bob + lift
      if (!paused) o.mesh.rotation.y += dt * o.speed

      const targetScale = isSel ? 1.2 : isHover ? 1.09 : dim ? 0.9 : 1
      const s = o.group.scale.x + (targetScale - o.group.scale.x) * 0.1
      o.group.scale.setScalar(s)
      const targetOpacity = dim ? 0.42 : 1
      o.material.opacity += (targetOpacity - o.material.opacity) * 0.1
    })

    scene.updateMatrixWorld(true)
    const positions = {}
    objects.forEach((o, id) => {
      o.group.getWorldPosition(projected)
      projected.y += o.base.y > 0.6 ? 1.25 : 0.95
      projected.project(camera)
      positions[id] = {
        x: (projected.x * 0.5 + 0.5) * window.innerWidth,
        y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
        visible: projected.z > -1 && projected.z < 1,
      }
    })
    onPositions(positions)

    renderer.render(scene, camera)
  }

  window.addEventListener('resize', resize, { passive: true })
  canvas.addEventListener('pointermove', onPointerMove, { passive: true })
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointerleave', () => { if (!dragging) { hovered = null; onHover(null); canvas.style.cursor = 'grab' } })
  canvas.addEventListener('wheel', onWheel, { passive: false })

  resize()
  setPalette('clay')
  canvas.style.cursor = 'grab'
  tick()

  return {
    setSelected, setHovered, setPalette, setPaused,
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('wheel', onWheel)
      renderer.dispose()
    },
  }
}
