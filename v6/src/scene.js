/* ---------------------------------------------------------------------------
   v6 / scene.js — a simplified SAR ocean and oil-spill drift model. The drift
   is a real velocity field driven by wind, current, tide and temperature;
   changing the controls re-advects the particles and re-computes the
   backtraced source. It is an illustration of the problem, not a research
   model — see the on-page note.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const SPILL = new THREE.Vector2(3.4, 1.6) // x, z on the ocean plane
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function spillTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const cx = 128
  const cy = 128
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 110)
  grad.addColorStop(0, 'rgba(38, 22, 12, 0.96)')
  grad.addColorStop(0.55, 'rgba(72, 44, 22, 0.82)')
  grad.addColorStop(0.82, 'rgba(120, 76, 38, 0.32)')
  grad.addColorStop(1, 'rgba(120, 76, 38, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2
    const r = 70 + Math.sin(a * 3 + 0.6) * 16 + Math.sin(a * 5 - 1.2) * 10 + Math.cos(a * 2) * 12
    const x = cx + Math.cos(a) * r * 1.15
    const y = cy + Math.sin(a) * r * 0.78
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createOcean(canvas, handlers = {}) {
  const { onLabels = () => {}, onInspect = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: true })
  } catch (e) {
    document.body.classList.add('no-ocean')
    return { setParams() {}, setPaused() {}, resize() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#07131a')
  scene.fog = new THREE.FogExp2('#07131a', 0.018)

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
  let azimuth = 0.18
  let targetAzimuth = 0.18
  let elevation = 0.62
  let targetElevation = 0.62
  let distance = 19
  let targetDistance = 19

  const params = {
    windDir: 38,
    windSpeed: 12,
    currentSpeed: 8,
    tidePhase: 25,
    sst: 26,
  }
  const uniforms = { uTime: { value: 0 } }

  // ---- ocean --------------------------------------------------------------
  const oceanGeo = new THREE.PlaneGeometry(44, 44, 180, 180)
  const oceanMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorld;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 0.55 + uTime * 0.55) * 0.11
                + sin(p.y * 0.42 - uTime * 0.42) * 0.09
                + sin((p.x + p.y) * 1.15 + uTime * 0.9) * 0.035;
        p.z += w;
        vWave = w;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorld;
      varying float vWave;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x),
                   mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y);
      }
      void main() {
        vec2 p = vWorld.xz;
        float n = noise(p * 1.1 + vec2(uTime * 0.015, -uTime * 0.01));
        float speck = noise(p * 8.0) * 0.09;
        float swell = sin(p.x * 0.7 + uTime * 0.4) * 0.5 + 0.5;
        vec3 deep = vec3(0.025, 0.085, 0.115);
        vec3 lit = vec3(0.075, 0.19, 0.21);
        vec3 col = mix(deep, lit, clamp(n * 0.62 + swell * 0.15 + speck + vWave * 0.5, 0.0, 1.0));
        vec2 g = abs(fract(p * 0.5) - 0.5);
        float grid = 1.0 - smoothstep(0.0, 0.008, min(g.x, g.y));
        col += grid * 0.028;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const ocean = new THREE.Mesh(oceanGeo, oceanMat)
  ocean.rotation.x = -Math.PI / 2
  scene.add(ocean)

  // ---- spill + contour ----------------------------------------------------
  const spillMat = new THREE.MeshBasicMaterial({
    map: spillTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide,
  })
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.4), spillMat)
  spill.rotation.x = -Math.PI / 2
  spill.position.set(SPILL.x, 0.12, SPILL.y)
  scene.add(spill)

  function spillRadius(a) {
    return 2.5 + Math.sin(a * 3 + 0.6) * 0.55 + Math.sin(a * 5 - 1.2) * 0.34 + Math.cos(a * 2) * 0.4
  }
  const contourPts = []
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2
    const r = spillRadius(a)
    contourPts.push(new THREE.Vector3(SPILL.x + Math.cos(a) * r * 1.0, 0.16, SPILL.y + Math.sin(a) * r * 0.7))
  }
  const contour = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(contourPts),
    new THREE.LineBasicMaterial({ color: '#ffb057', transparent: true, opacity: 0.85 })
  )
  scene.add(contour)

  // ---- drift particles ----------------------------------------------------
  const PCOUNT = 900
  const pPos = new Float32Array(PCOUNT * 3)
  const pAge = new Float32Array(PCOUNT)
  const pLife = new Float32Array(PCOUNT)
  function spawn(i, scatter = false) {
    const a = Math.random() * Math.PI * 2
    const r = scatter ? Math.random() * 4.5 : Math.random() * 1.1
    pPos[i * 3] = SPILL.x + Math.cos(a) * r
    pPos[i * 3 + 1] = 0.18 + Math.random() * 0.06
    pPos[i * 3 + 2] = SPILL.y + Math.sin(a) * r * 0.7
    pAge[i] = scatter ? Math.random() * 6 : 0
    pLife[i] = 5 + Math.random() * 7
  }
  for (let i = 0; i < PCOUNT; i++) spawn(i, true)
  const pGeo = new THREE.BufferGeometry()
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
  const pMat = new THREE.PointsMaterial({
    color: '#ffc27a', size: 0.075, transparent: true, opacity: 0.75,
    sizeAttenuation: true, depthWrite: false,
  })
  const particles = new THREE.Points(pGeo, pMat)
  scene.add(particles)

  // ---- flow field + arrows ------------------------------------------------
  function flow(x, z, t) {
    const wd = (params.windDir * Math.PI) / 180
    const ws = params.windSpeed * 0.015
    const cs = params.currentSpeed * 0.022
    const cd = (34 * Math.PI) / 180
    const tide = Math.sin(t * 0.22 + (params.tidePhase * Math.PI) / 180) * 0.028
    const sstFactor = 1 + (params.sst - 26) * 0.012
    return {
      x: (Math.cos(cd) * cs + Math.cos(wd) * ws * 0.9 + tide + Math.sin(z * 0.55 + t * 0.1) * 0.018) * sstFactor,
      z: (Math.sin(cd) * cs + Math.sin(wd) * ws * 0.55 - tide * 0.6 + Math.cos(x * 0.48 - t * 0.08) * 0.016) * sstFactor,
    }
  }

  const arrowData = []
  const arrowPos = []
  for (let gx = -7; gx <= 7; gx += 2) {
    for (let gz = -6; gz <= 6; gz += 2) {
      const x = gx + 0.5
      const z = gz + 0.5
      arrowData.push({ x, z })
      arrowPos.push(x, 0.08, z, x, 0.08, z, x, 0.08, z, x, 0.08, z, x, 0.08, z, x, 0.08, z)
    }
  }
  const arrowGeo = new THREE.BufferGeometry()
  arrowGeo.setAttribute('position', new THREE.Float32BufferAttribute(arrowPos, 3))
  const arrows = new THREE.LineSegments(
    arrowGeo,
    new THREE.LineBasicMaterial({ color: '#4e8b96', transparent: true, opacity: 0.32 })
  )
  scene.add(arrows)

  function updateArrows() {
    const pos = arrowGeo.attributes.position
    arrowData.forEach((a, i) => {
      const v = flow(a.x, a.z, 0)
      const len = 1.4
      const ex = a.x + v.x * len * 12
      const ez = a.z + v.z * len * 12
      const ang = Math.atan2(v.z, v.x)
      const wing = 0.22
      pos.setXYZ(i * 6, a.x, 0.08, a.z)
      pos.setXYZ(i * 6 + 1, ex, 0.08, ez)
      pos.setXYZ(i * 6 + 2, ex, 0.08, ez)
      pos.setXYZ(i * 6 + 3, ex - Math.cos(ang - wing) * 0.5, 0.08, ez - Math.sin(ang - wing) * 0.5)
      pos.setXYZ(i * 6 + 4, ex, 0.08, ez)
      pos.setXYZ(i * 6 + 5, ex - Math.cos(ang + wing) * 0.5, 0.08, ez - Math.sin(ang + wing) * 0.5)
    })
    pos.needsUpdate = true
  }
  updateArrows()

  // ---- backtrace ----------------------------------------------------------
  const backGeo = new THREE.BufferGeometry()
  backGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 140), 3))
  const backLine = new THREE.Line(
    backGeo,
    new THREE.LineDashedMaterial({ color: '#ffb057', dashSize: 0.22, gapSize: 0.14, transparent: true, opacity: 0.9 })
  )
  scene.add(backLine)

  const sourceGroup = new THREE.Group()
  const sourceRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.49, 48),
    new THREE.MeshBasicMaterial({ color: '#ffb057', transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  )
  sourceRing.rotation.x = -Math.PI / 2
  sourceGroup.add(sourceRing)
  const sourceCross = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.8, 0, 0), new THREE.Vector3(0.8, 0, 0),
      new THREE.Vector3(0, 0, -0.8), new THREE.Vector3(0, 0, 0.8),
    ]),
    new THREE.LineBasicMaterial({ color: '#ffb057', transparent: true, opacity: 0.7 })
  )
  sourceGroup.add(sourceCross)
  scene.add(sourceGroup)

  function updateBacktrace() {
    const pts = []
    let x = SPILL.x
    let z = SPILL.y
    for (let i = 0; i < 140; i++) {
      const v = flow(x, z, 0)
      x -= v.x * 0.16
      z -= v.z * 0.16
      pts.push(new THREE.Vector3(x, 0.2, z))
    }
    backLine.geometry.setFromPoints(pts)
    backLine.computeLineDistances()
    const last = pts[pts.length - 1]
    sourceGroup.position.set(last.x, 0.22, last.z)
    return { x: last.x, z: last.z }
  }
  let source = updateBacktrace()

  // ---- interaction --------------------------------------------------------
  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const projected = new THREE.Vector3()
  const clock = new THREE.Clock()
  let dragging = false
  let moved = false
  let startX = 0
  let lastX = 0
  let lastY = 0
  let paused = reduced
  let running = true
  let frameId = 0

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    if (dragging) {
      if (Math.abs(e.clientX - startX) > 5) moved = true
      targetAzimuth = clamp(targetAzimuth + (e.clientX - lastX) * 0.004, -0.8, 0.8)
      targetElevation = clamp(targetElevation - (e.clientY - lastY) * 0.003, 0.28, 1.05)
      lastX = e.clientX
      lastY = e.clientY
      return
    }
    ray.setFromCamera(pointer, camera)
    canvas.style.cursor = ray.intersectObject(spill, false).length ? 'pointer' : 'grab'
  }

  function onPointerDown(e) {
    dragging = true
    moved = false
    startX = lastX = e.clientX
    lastY = e.clientY
    canvas.style.cursor = 'grabbing'
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId)
  }

  function onPointerUp() {
    if (!dragging) return
    dragging = false
    canvas.style.cursor = 'grab'
    if (moved) return
    ray.setFromCamera(pointer, camera)
    if (ray.intersectObject(spill, false).length) onInspect()
  }

  function onWheel(e) {
    e.preventDefault()
    targetDistance = clamp(targetDistance + e.deltaY * 0.012, 12, 28)
  }

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  function setParams(next) {
    Object.assign(params, next)
    updateArrows()
    source = updateBacktrace()
  }

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    if (!paused) uniforms.uTime.value += dt

    // advect particles through the live flow field
    if (!paused) {
      for (let i = 0; i < PCOUNT; i++) {
        const ix = i * 3
        const v = flow(pPos[ix], pPos[ix + 2], uniforms.uTime.value)
        pPos[ix] += v.x * dt * 2.2
        pPos[ix + 2] += v.z * dt * 2.2
        pAge[i] += dt
        if (pAge[i] > pLife[i] || Math.abs(pPos[ix]) > 18 || Math.abs(pPos[ix + 2]) > 18) spawn(i)
      }
      pGeo.attributes.position.needsUpdate = true
      pMat.opacity = 0.62 + Math.sin(t * 1.4) * 0.08
      sourceRing.rotation.z += dt * 0.4
    }

    azimuth += (targetAzimuth - azimuth) * 0.06
    elevation += (targetElevation - elevation) * 0.06
    distance += (targetDistance - distance) * 0.06
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * distance,
      Math.sin(elevation) * distance,
      Math.cos(azimuth) * Math.cos(elevation) * distance
    )
    camera.lookAt(2.2, 0, 0)

    // project annotation anchors
    projected.set(SPILL.x, 0.4, SPILL.y).project(camera)
    const spillLabel = {
      x: (projected.x * 0.5 + 0.5) * window.innerWidth,
      y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
      visible: projected.z > -1 && projected.z < 1,
    }
    projected.set(source.x, 0.5, source.z).project(camera)
    const sourceLabel = {
      x: (projected.x * 0.5 + 0.5) * window.innerWidth,
      y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
      visible: projected.z > -1 && projected.z < 1,
    }
    onLabels({ spill: spillLabel, source: sourceLabel, origin: source })

    renderer.render(scene, camera)
  }

  window.addEventListener('resize', resize, { passive: true })
  canvas.addEventListener('pointermove', onPointerMove, { passive: true })
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('wheel', onWheel, { passive: false })

  resize()
  tick()

  return {
    setParams,
    setPaused(v) { paused = v },
    resize,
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
