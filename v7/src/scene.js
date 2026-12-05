/* ---------------------------------------------------------------------------
   v7 / scene.js — the same OilTrace drift problem, drawn entirely in animated
   ASCII glyphs. A grid of characters becomes the SAR ocean, the slick, the
   advected particles and the backtrace. Everything is a three.js point sprite
   sampled from a glyph atlas, with a shader handling flicker and colour.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const GLYPHS = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@', '>', 'X', 'o', '~', '|', '/', '\\', '^']
const SPILL = { x: 3.4, z: 1.6 }
const clamp = (v, a, b) => Math.min(b, Math.max(a, b))

function glyphAtlas() {
  const cell = 48
  const c = document.createElement('canvas')
  c.width = cell * GLYPHS.length
  c.height = cell
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#fff'
  ctx.font = `bold ${Math.round(cell * 0.72)}px ui-monospace, Menlo, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  GLYPHS.forEach((g, i) => ctx.fillText(g, i * cell + cell / 2, cell / 2 + 2))
  const tex = new THREE.CanvasTexture(c)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  return tex
}

function spillRadius(a) {
  return 2.5 + Math.sin(a * 3 + 0.6) * 0.55 + Math.sin(a * 5 - 1.2) * 0.34 + Math.cos(a * 2) * 0.4
}

export function createAsciiOcean(canvas, handlers = {}) {
  const { onLabels = () => {}, onInspect = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch (e) {
    document.body.classList.add('no-ascii')
    return { setParams() {}, setPaused() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
  let azimuth = 0.12
  let targetAzimuth = 0.12
  let distance = 19
  let targetDistance = 19

  const params = { windDir: 38, windSpeed: 12, currentSpeed: 8, tidePhase: 25, sst: 26 }
  const atlas = glyphAtlas()

  function flow(x, z, t) {
    const wd = (params.windDir * Math.PI) / 180
    const ws = params.windSpeed * 0.015
    const cs = params.currentSpeed * 0.022
    const cd = (34 * Math.PI) / 180
    const tide = Math.sin(t * 0.22 + (params.tidePhase * Math.PI) / 180) * 0.028
    const sst = 1 + (params.sst - 26) * 0.012
    return {
      x: (Math.cos(cd) * cs + Math.cos(wd) * ws * 0.9 + tide + Math.sin(z * 0.55 + t * 0.1) * 0.018) * sst,
      z: (Math.sin(cd) * cs + Math.sin(wd) * ws * 0.55 - tide * 0.6 + Math.cos(x * 0.48 - t * 0.08) * 0.016) * sst,
    }
  }

  // ---- shared glyph material ---------------------------------------------
  const uniforms = {
    uAtlas: { value: atlas },
    uCols: { value: GLYPHS.length },
    uTime: { value: 0 },
    uSize: { value: 11 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uBase: { value: new THREE.Color('#5fbf9a') },
    uHot: { value: new THREE.Color('#ffb057') },
    uOpacity: { value: 1 },
  }
  const glyphMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aGlyph, aTone, aSeed;
      uniform float uSize, uPixelRatio;
      varying float vGlyph, vTone, vSeed;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPixelRatio * (16.0 / max(-mv.z, 0.1));
        vGlyph = aGlyph; vTone = aTone; vSeed = aSeed;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      uniform float uCols, uTime, uOpacity;
      uniform vec3 uBase, uHot;
      varying float vGlyph, vTone, vSeed;
      void main() {
        float idx = floor(vGlyph + 0.5);
        vec2 uv = vec2((mod(idx, uCols) + gl_PointCoord.x) / uCols, 1.0 - gl_PointCoord.y);
        float g = texture2D(uAtlas, uv).r;
        if (g < 0.04) discard;
        float flicker = 0.72 + 0.28 * sin(uTime * 5.5 + vSeed * 43.0);
        vec3 col = mix(uBase, uHot, clamp(vTone, 0.0, 1.0));
        gl_FragColor = vec4(col, min(1.0, g * flicker * uOpacity * 1.35));
      }
    `,
  })

  // ---- ocean glyph grid ---------------------------------------------------
  const COLS = 96
  const ROWS = 42
  const COUNT = COLS * ROWS
  const oPos = new Float32Array(COUNT * 3)
  const oGlyph = new Float32Array(COUNT)
  const oTone = new Float32Array(COUNT)
  const oSeed = new Float32Array(COUNT)
  const grid = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c
      const x = -16 + (c / (COLS - 1)) * 32
      const z = -10 + (r / (ROWS - 1)) * 20
      oPos[i * 3] = x
      oPos[i * 3 + 1] = 0
      oPos[i * 3 + 2] = z
      oSeed[i] = Math.random()
      grid.push({ x, z })
    }
  }
  const oGeo = new THREE.BufferGeometry()
  oGeo.setAttribute('position', new THREE.BufferAttribute(oPos, 3))
  oGeo.setAttribute('aGlyph', new THREE.BufferAttribute(oGlyph, 1))
  oGeo.setAttribute('aTone', new THREE.BufferAttribute(oTone, 1))
  oGeo.setAttribute('aSeed', new THREE.BufferAttribute(oSeed, 1))
  scene.add(new THREE.Points(oGeo, glyphMat))

  // ---- drifting glyph particles ------------------------------------------
  const P = 620
  const pPos = new Float32Array(P * 3)
  const pGlyph = new Float32Array(P)
  const pTone = new Float32Array(P)
  const pSeed = new Float32Array(P)
  const pAge = new Float32Array(P)
  const pLife = new Float32Array(P)
  function spawn(i, scatter = false) {
    const a = Math.random() * Math.PI * 2
    const r = scatter ? Math.random() * 5 : Math.random() * 1.2
    pPos[i * 3] = SPILL.x + Math.cos(a) * r
    pPos[i * 3 + 1] = 0.06
    pPos[i * 3 + 2] = SPILL.z + Math.sin(a) * r * 0.7
    pGlyph[i] = 1
    pTone[i] = 0.65
    pSeed[i] = Math.random()
    pAge[i] = scatter ? Math.random() * 6 : 0
    pLife[i] = 5 + Math.random() * 7
  }
  for (let i = 0; i < P; i++) spawn(i, true)
  const pGeo = new THREE.BufferGeometry()
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
  pGeo.setAttribute('aGlyph', new THREE.BufferAttribute(pGlyph, 1))
  pGeo.setAttribute('aTone', new THREE.BufferAttribute(pTone, 1))
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1))
  scene.add(new THREE.Points(pGeo, glyphMat))

  // ---- backtrace glyph trail ---------------------------------------------
  const T = 110
  const tPos = new Float32Array(T * 3)
  const tGlyph = new Float32Array(T)
  const tTone = new Float32Array(T)
  const tSeed = new Float32Array(T)
  for (let i = 0; i < T; i++) {
    tGlyph[i] = 10 // '>'
    tTone[i] = 1
    tSeed[i] = Math.random()
  }
  const tGeo = new THREE.BufferGeometry()
  tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3))
  tGeo.setAttribute('aGlyph', new THREE.BufferAttribute(tGlyph, 1))
  tGeo.setAttribute('aTone', new THREE.BufferAttribute(tTone, 1))
  tGeo.setAttribute('aSeed', new THREE.BufferAttribute(tSeed, 1))
  scene.add(new THREE.Points(tGeo, glyphMat))

  // ---- source marker glyphs ----------------------------------------------
  const M = 9
  const mPos = new Float32Array(M * 3)
  const mGlyph = new Float32Array(M)
  const mTone = new Float32Array(M)
  const mSeed = new Float32Array(M)
  const markerOffsets = [[0, 0], [-0.45, 0.45], [0.45, 0.45], [-0.45, -0.45], [0.45, -0.45], [0, 0.9], [0, -0.9], [0.9, 0], [-0.9, 0]]
  markerOffsets.forEach((o, i) => {
    mGlyph[i] = i === 0 ? 11 : i < 5 ? 15 : 14
    mTone[i] = 1
    mSeed[i] = Math.random()
    mPos[i * 3 + 1] = 0.09
  })
  const mGeo = new THREE.BufferGeometry()
  mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3))
  mGeo.setAttribute('aGlyph', new THREE.BufferAttribute(mGlyph, 1))
  mGeo.setAttribute('aTone', new THREE.BufferAttribute(mTone, 1))
  mGeo.setAttribute('aSeed', new THREE.BufferAttribute(mSeed, 1))
  scene.add(new THREE.Points(mGeo, glyphMat))

  // ---- backtrace ----------------------------------------------------------
  let source = { x: SPILL.x - 3, z: SPILL.z - 2 }
  function updateBacktrace() {
    let x = SPILL.x
    let z = SPILL.z
    for (let i = 0; i < T; i++) {
      const v = flow(x, z, 0)
      x -= v.x * 0.16
      z -= v.z * 0.16
      tPos[i * 3] = x
      tPos[i * 3 + 1] = 0.08
      tPos[i * 3 + 2] = z
      tGlyph[i] = i % 7 === 0 ? 0 : 10
    }
    tGeo.attributes.position.needsUpdate = true
    tGeo.attributes.aGlyph.needsUpdate = true
    source = { x, z }
    markerOffsets.forEach((o, i) => {
      mPos[i * 3] = x + o[0]
      mPos[i * 3 + 2] = z + o[1]
    })
    mGeo.attributes.position.needsUpdate = true
  }
  updateBacktrace()

  // ---- interaction --------------------------------------------------------
  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const projected = new THREE.Vector3()
  const clock = new THREE.Clock()
  let dragging = false
  let moved = false
  let startX = 0
  let lastX = 0
  let paused = reduced
  let running = true
  let frameId = 0

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    if (dragging) {
      if (Math.abs(e.clientX - startX) > 5) moved = true
      targetAzimuth = clamp(targetAzimuth + (e.clientX - lastX) * 0.004, -0.8, 0.8)
      lastX = e.clientX
      return
    }
    // raycast against a small invisible area around the slick
    const dx = (e.clientX / window.innerWidth) * 2 - 1
    canvas.style.cursor = Math.abs(dx) > 0.35 && Math.abs(dx) < 0.72 ? 'pointer' : 'grab'
  }

  function onPointerDown(e) {
    dragging = true
    moved = false
    startX = lastX = e.clientX
    canvas.style.cursor = 'grabbing'
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId)
  }

  function onPointerUp() {
    if (!dragging) return
    dragging = false
    canvas.style.cursor = 'grab'
    if (!moved && Math.abs(pointer.x) > 0.35 && Math.abs(pointer.x) < 0.72) onInspect()
  }

  function onWheel(e) {
    e.preventDefault()
    targetDistance = clamp(targetDistance + e.deltaY * 0.012, 12, 28)
  }

  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    uniforms.uPixelRatio.value = renderer.getPixelRatio()
  }

  function setParams(next) {
    Object.assign(params, next)
    updateBacktrace()
  }

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    if (!paused) uniforms.uTime.value += dt

    if (!paused) {
      // reshape the ocean glyphs from the wave field + spill mask
      for (let i = 0; i < COUNT; i++) {
        const { x, z } = grid[i]
        const wave = Math.sin(x * 0.55 + t * 0.7) * 0.5 + Math.sin(z * 0.7 - t * 0.5) * 0.32
        let g = Math.round(clamp((wave * 0.5 + 0.5) * 8, 0, 9))
        let tone = 0
        const a = Math.atan2((z - SPILL.z) / 0.7, x - SPILL.x)
        const d = Math.hypot(x - SPILL.x, (z - SPILL.z) / 0.7)
        if (d < spillRadius(a)) {
          g = d < spillRadius(a) * 0.55 ? 9 : 8
          tone = 1
        }
        // pointer ripple
        const pd = Math.hypot(x - pointer.x * 16, z + pointer.y * 10)
        const ripple = Math.max(0, 1 - pd * 0.25)
        if (ripple > 0.1) g = Math.min(9, g + Math.round(ripple * 3))
        oGlyph[i] = g
        oTone[i] = tone
        oPos[i * 3 + 1] = wave * 0.12
      }
      oGeo.attributes.aGlyph.needsUpdate = true
      oGeo.attributes.aTone.needsUpdate = true
      oGeo.attributes.position.needsUpdate = true

      // advect glyph particles
      for (let i = 0; i < P; i++) {
        const ix = i * 3
        const v = flow(pPos[ix], pPos[ix + 2], uniforms.uTime.value)
        pPos[ix] += v.x * dt * 2.2
        pPos[ix + 2] += v.z * dt * 2.2
        pGlyph[i] = 1 + Math.min(3, Math.floor(Math.hypot(v.x, v.z) * 60))
        pAge[i] += dt
        if (pAge[i] > pLife[i] || Math.abs(pPos[ix]) > 17 || Math.abs(pPos[ix + 2]) > 11) spawn(i)
      }
      pGeo.attributes.position.needsUpdate = true
      pGeo.attributes.aGlyph.needsUpdate = true

      // trail + source pulse
      for (let i = 0; i < T; i++) tTone[i] = 0.7 + 0.3 * Math.sin(t * 3 - i * 0.15)
      tGeo.attributes.aTone.needsUpdate = true
      for (let i = 0; i < M; i++) mTone[i] = 0.8 + 0.2 * Math.sin(t * 4 + i)
      mGeo.attributes.aTone.needsUpdate = true
    }

    azimuth += (targetAzimuth - azimuth) * 0.06
    distance += (targetDistance - distance) * 0.06
    camera.position.set(Math.sin(azimuth) * 6, 8.2, Math.cos(azimuth) * distance)
    camera.lookAt(2.2, 0, 0)

    const labelData = {}
    projected.set(SPILL.x, 0.3, SPILL.z).project(camera)
    labelData.spill = {
      x: (projected.x * 0.5 + 0.5) * window.innerWidth,
      y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
      visible: projected.z > -1 && projected.z < 1,
    }
    projected.set(source.x, 0.3, source.z).project(camera)
    labelData.source = {
      x: (projected.x * 0.5 + 0.5) * window.innerWidth,
      y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
      visible: projected.z > -1 && projected.z < 1,
    }
    labelData.sourcePoint = source
    onLabels(labelData)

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
