/* ---------------------------------------------------------------------------
   v9 / scene.js — a theme-aware generative ASCII canvas. Several live pieces
   rotate through the feature frame; colours come from the active theme, so the
   same code reads as dark ink on paper or luminous glyphs on charcoal.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const GLYPHS = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@', '>', 'o', '~', '^']
const clamp = (v, a, b) => Math.min(b, Math.max(a, b))

function atlas() {
  const cell = 48
  const c = document.createElement('canvas')
  c.width = cell * GLYPHS.length; c.height = cell
  const x = c.getContext('2d')
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height)
  x.fillStyle = '#fff'
  x.font = `bold ${Math.round(cell * 0.72)}px ui-monospace, Menlo, monospace`
  x.textAlign = 'center'; x.textBaseline = 'middle'
  GLYPHS.forEach((g, i) => x.fillText(g, i * cell + cell / 2, cell / 2 + 2))
  const t = new THREE.CanvasTexture(c)
  t.minFilter = t.magFilter = THREE.LinearFilter
  return t
}

function sampleWord(text, count) {
  const W = 1000, H = 260
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const x = c.getContext('2d', { willReadFrequently: true })
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H)
  let s = 170
  x.font = `900 ${s}px ui-monospace, monospace`
  const w = x.measureText(text).width
  if (w > W * 0.92) { s = Math.floor(s * (W * 0.92) / w); x.font = `900 ${s}px ui-monospace, monospace` }
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.fillText(text, W / 2, H / 2)
  const d = x.getImageData(0, 0, W, H).data
  const lit = []
  for (let y = 0; y < H; y++) for (let xp = 0; xp < W; xp++) if (d[(y * W + xp) * 4] > 140) lit.push(xp, y)
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * (lit.length / 2)) * 2
    out[i * 3] = (lit[k] / W - 0.5) * 15
    out[i * 3 + 1] = (0.5 - lit[k + 1] / H) * 4.5
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.6
  }
  return out
}

const vertPlain = /* glsl */ `
  attribute float aGlyph, aTone, aSeed;
  uniform float uSize, uPixelRatio;
  varying float vGlyph, vTone, vSeed;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (16.0 / max(-mv.z, 0.1));
    vGlyph = aGlyph; vTone = aTone; vSeed = aSeed;
  }
`
const vertMorph = /* glsl */ `
  attribute vec3 aPos0, aPos1, aPos2, aPos3, aPos4, aPos5;
  attribute float aGlyph, aTone, aSeed;
  uniform float uSize, uPixelRatio, uMix, uTime;
  uniform int uFrom, uTo;
  varying float vGlyph, vTone, vSeed;
  vec3 targetFor(int i) {
    if (i == 0) return aPos0; if (i == 1) return aPos1; if (i == 2) return aPos2;
    if (i == 3) return aPos3; if (i == 4) return aPos4; return aPos5;
  }
  void main() {
    vec3 p = mix(targetFor(uFrom), targetFor(uTo), uMix);
    p.y += sin(uTime * 0.7 + aSeed * 22.0) * 0.1;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (16.0 / max(-mv.z, 0.1));
    vGlyph = aGlyph; vTone = aTone; vSeed = aSeed;
  }
`
const frag = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uCols, uTime, uOpacity;
  uniform vec3 uBase, uHot;
  varying float vGlyph, vTone, vSeed;
  void main() {
    float idx = floor(vGlyph + 0.5);
    vec2 uv = vec2((mod(idx, uCols) + gl_PointCoord.x) / uCols, 1.0 - gl_PointCoord.y);
    float g = texture2D(uAtlas, uv).r;
    if (g < 0.04) discard;
    float flicker = 0.62 + 0.38 * sin(uTime * 5.0 + vSeed * 39.0);
    vec3 col = mix(uBase, uHot, clamp(vTone, 0.0, 1.0));
    gl_FragColor = vec4(col, min(1.0, g * flicker * uOpacity * 1.5));
  }
`

export function createStage(canvas, handlers = {}) {
  const { onInspect = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }) }
  catch (e) { document.body.classList.add('no-stage'); return { setTheme() {}, setPiece() {}, setPaused() {}, destroy() {} } }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
  camera.position.set(0, 0, 16)

  const tex = atlas()
  const uTime = { value: 0 }
  const materials = []
  function mat(base, hot, size, morph = false) {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: tex }, uCols: { value: GLYPHS.length }, uTime,
        uSize: { value: size }, uPixelRatio: { value: renderer.getPixelRatio() },
        uBase: { value: new THREE.Color(base) }, uHot: { value: new THREE.Color(hot) },
        uOpacity: { value: 1 }, uFrom: { value: 0 }, uTo: { value: 1 }, uMix: { value: 1 },
      },
      vertexShader: morph ? vertMorph : vertPlain,
      fragmentShader: frag,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    })
    materials.push(m)
    return m
  }

  const pieces = {}
  let active = 'words'
  let wordsUpdate

  // ---- 1. morphing words --------------------------------------------------
  {
    const g = new THREE.Group()
    const m = mat('#d9ebe0', '#ffb057', 13, true)
    const N = 2600
    const WORDS = ['PRASAD', 'LEARN', 'BUILD', 'RETRIEVE', 'CREATE', 'ANAND']
    const targets = WORDS.map((w) => sampleWord(w, N))
    const glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      glyph[i] = Math.random() > 0.8 ? 9 : Math.random() > 0.5 ? 7 : 6
      tone[i] = Math.random() > 0.9 ? 1 : 0.05
      seed[i] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(targets[0].slice(), 3))
    targets.forEach((a, i) => geo.setAttribute(`aPos${i}`, new THREE.BufferAttribute(a, 3)))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, m))
    let from = 0, to = 1, mix = 1, timer = 0
    wordsUpdate = (dt, t, paused) => {
      if (!paused) {
        timer += dt; mix = Math.min(1, mix + dt / 0.9)
        if (timer > 3) { timer = 0; from = to; to = (to + 1) % WORDS.length; mix = 0 }
        g.rotation.y = Math.sin(t * 0.25) * 0.12
        for (let i = 0; i < N; i++) tone[i] = 0.04 + 0.4 * Math.max(0, Math.sin(t * 2 + seed[i] * 40))
        geo.attributes.aTone.needsUpdate = true
      }
      m.uniforms.uFrom.value = from; m.uniforms.uTo.value = to; m.uniforms.uMix.value = mix
    }
    pieces.words = { group: g, camera: [0, 0, 16], look: [0, 0, 0], update: wordsUpdate }
  }

  // ---- 2. rotating globe --------------------------------------------------
  {
    const g = new THREE.Group()
    const m = mat('#7fd6a6', '#ffb057', 11)
    const N = 3000
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = Math.PI * (3 - Math.sqrt(5)) * i
      pos[i * 3] = Math.cos(th) * r * 4.3
      pos[i * 3 + 1] = y * 4.3
      pos[i * 3 + 2] = Math.sin(th) * r * 4.3
      glyph[i] = 1 + Math.round((Math.sin(y * 9) * Math.cos(th * 3) * 0.5 + 0.5) * 5)
      seed[i] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, m))
    pieces.globe = {
      group: g, camera: [0, 1, 13], look: [0, 0, 0],
      update(dt, t, paused) {
        if (!paused) {
          g.rotation.y += dt * 0.14
          for (let i = 0; i < N; i++) tone[i] = 0.1 + 0.6 * Math.max(0, Math.sin(t * 1.2 + seed[i] * 30 + pos[i * 3] * 0.4))
          geo.attributes.aTone.needsUpdate = true
        }
      },
    }
  }

  // ---- 3. attention field -------------------------------------------------
  {
    const g = new THREE.Group()
    const m = mat('#7fd6a6', '#ffb057', 10.5)
    const COLS = 60, ROWS = 30, N = COLS * ROWS
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c
      pos[i * 3] = (c / (COLS - 1) - 0.5) * 16
      pos[i * 3 + 1] = (0.5 - r / (ROWS - 1)) * 8
      seed[i] = Math.random(); glyph[i] = 7
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, m))
    pieces.attention = {
      group: g, camera: [0, 0, 15], look: [0, 0, 0],
      update(dt, t, paused) {
        if (!paused) {
          for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
            const i = r * COLS + c
            const ii = c / COLS * 60, jj = r / ROWS * 60
            const diag = Math.exp(-Math.abs(ii - jj) * 0.16)
            const block = Math.floor(ii / 10) === Math.floor(jj / 10) ? 0.22 : 0
            const v = diag * 0.7 + block + Math.sin(t * 1.5 + seed[i] * 6) * 0.08
            tone[i] = v
            glyph[i] = v > 0.6 ? 9 : v > 0.3 ? 7 : 3
          }
          geo.attributes.aTone.needsUpdate = true
          geo.attributes.aGlyph.needsUpdate = true
        }
      },
    }
  }

  // ---- 4. mandala ---------------------------------------------------------
  {
    const g = new THREE.Group()
    const m = mat('#c9a8ff', '#ffb057', 10)
    const N = 2200
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 * 40
      const r = 1 + (i / N) * 6.2
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = Math.sin(a) * r * 0.92
      pos[i * 3 + 2] = Math.sin(r * 2) * 0.4
      glyph[i] = 1 + (i % 9 === 0 ? 5 : 0)
      seed[i] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, m))
    pieces.mandala = {
      group: g, camera: [0, 0, 16], look: [0, 0, 0],
      update(dt, t, paused) {
        if (!paused) {
          g.rotation.z += dt * 0.05
          for (let i = 0; i < N; i++) {
            const r = Math.hypot(pos[i * 3], pos[i * 3 + 1])
            tone[i] = 0.2 + 0.6 * Math.max(0, Math.sin(t * 1.8 - r * 1.4))
          }
          geo.attributes.aTone.needsUpdate = true
        }
      },
    }
  }

  // ---- 5. flow field ------------------------------------------------------
  {
    const g = new THREE.Group()
    const m = mat('#7fd6a6', '#ffb057', 10)
    const TRAILS = 130, LEN = 28, N = TRAILS * LEN
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    const heads = Array.from({ length: TRAILS }, () => ({ x: (Math.random() - 0.5) * 22, y: (Math.random() - 0.5) * 12, age: Math.random() * 8 }))
    for (let i = 0; i < N; i++) { seed[i] = Math.random(); glyph[i] = 1 }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, m))
    const field = (x, y, t) => ({ x: Math.cos(y * 0.4 + t * 0.3) + Math.sin(x * 0.2) * 0.4, y: Math.sin(x * 0.35 - t * 0.2) + Math.cos(y * 0.22) * 0.4 })
    pieces.flow = {
      group: g, camera: [0, 0, 17], look: [0, 0, 0],
      update(dt, t, paused) {
        if (!paused) {
          heads.forEach((h, ti) => {
            if (h.age > 9 || Math.abs(h.x) > 12 || Math.abs(h.y) > 7) { h.x = (Math.random() - 0.5) * 20; h.y = (Math.random() - 0.5) * 11; h.age = 0 }
            let x = h.x, y = h.y
            for (let k = 0; k < LEN; k++) {
              const i = ti * LEN + k
              pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = 0
              glyph[i] = k < 3 ? 5 : k < 10 ? 3 : 1
              tone[i] = (1 - k / LEN) * (0.6 + 0.4 * Math.sin(t + ti) ** 2)
              const v = field(x, y, t)
              x -= v.x * dt * 0.5; y -= v.y * dt * 0.5
            }
            const v = field(h.x, h.y, t)
            h.x += v.x * dt * 1.4; h.y += v.y * dt * 1.4; h.age += dt
          })
          geo.attributes.position.needsUpdate = true
          geo.attributes.aGlyph.needsUpdate = true
          geo.attributes.aTone.needsUpdate = true
        }
      },
    }
  }

  Object.values(pieces).forEach((p) => { p.group.visible = false; scene.add(p.group) })

  // ---- theme --------------------------------------------------------------
  function setTheme(theme) {
    const light = theme === 'light'
    const base = light ? '#2b2620' : '#d9ebe0'
    materials.forEach((m, i) => {
      m.uniforms.uBase.value.set(base)
      m.uniforms.uHot.value.set(light ? '#b1481f' : (i % 2 ? '#ffb057' : '#7fd6a6'))
      m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending
      m.uniforms.uOpacity.value = light ? 1 : 1
      m.needsUpdate = true
    })
  }

  // ---- loop ---------------------------------------------------------------
  const clock = new THREE.Clock()
  const camPos = new THREE.Vector3(...pieces.words.camera)
  const camLook = new THREE.Vector3(...pieces.words.look)
  let paused = reduced, running = true, frameId = 0, reveal = 0

  function setPiece(name) {
    if (!pieces[name] || name === active) return
    pieces[active].group.visible = false
    active = name; reveal = 0
    pieces[active].group.visible = true
    pieces[active].group.scale.setScalar(0.01)
  }

  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    materials.forEach((m) => { m.uniforms.uPixelRatio.value = renderer.getPixelRatio() })
  }

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    if (!paused) uTime.value += dt
    reveal = Math.min(1, reveal + dt * 1.8)
    pieces[active].group.scale.setScalar(Math.max(0.01, 1 - Math.pow(1 - reveal, 3)))
    const p = pieces[active]
    camPos.lerp(new THREE.Vector3(...p.camera), 0.05)
    camLook.lerp(new THREE.Vector3(...p.look), 0.05)
    camera.position.copy(camPos); camera.lookAt(camLook)
    if (p.update) p.update(dt, t, paused)
    renderer.render(scene, camera)
  }

  function onPointerDown() { onInspect(active) }
  function onWheel(e) { e.preventDefault() }

  window.addEventListener('resize', resize, { passive: true })
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true })
  canvas.addEventListener('wheel', onWheel, { passive: false })
  resize(); pieces.words.group.visible = true; tick()

  return {
    setTheme, setPiece,
    setPaused(v) { paused = v },
    destroy() {
      running = false; cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('wheel', onWheel)
      renderer.dispose()
    },
  }
}
