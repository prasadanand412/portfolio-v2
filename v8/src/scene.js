/* ---------------------------------------------------------------------------
   v8 / scene.js — "ATLAS": five generative ASCII artworks in three.js.
   Every plate is drawn with the same glyph-sprite shader; the difference is
   the geometry and the animation. Switching plates dissolves one and folds
   the next into place.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const GLYPHS = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@', '>', 'X', 'o', '~', '|', '/', '\\', '^']
const clamp = (v, a, b) => Math.min(b, Math.max(a, b))
const WORDS = ['OILTRACE', 'PRASAD', 'DRIFT', 'SOURCE', 'CONTACT']
const SPILL = { x: 3.4, z: 1.6 }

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
  tex.minFilter = tex.magFilter = THREE.LinearFilter
  return tex
}

function sampleWord(text, count) {
  const W = 1000, H = 260
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H)
  let size = 170
  ctx.font = `900 ${size}px ui-monospace, monospace`
  const w = ctx.measureText(text).width
  if (w > W * 0.92) { size = Math.floor(size * (W * 0.92) / w); ctx.font = `900 ${size}px ui-monospace, monospace` }
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(text, W / 2, H / 2)
  const d = ctx.getImageData(0, 0, W, H).data
  const lit = []
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4] > 140) lit.push(x, y)
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * (lit.length / 2)) * 2
    out[i * 3] = (lit[k] / W - 0.5) * 15
    out[i * 3 + 1] = (0.5 - lit[k + 1] / H) * 4.4
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.5
  }
  return out
}

const vertexPlain = /* glsl */ `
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

const vertexMorph = /* glsl */ `
  attribute vec3 aPos0, aPos1, aPos2, aPos3, aPos4;
  attribute float aGlyph, aTone, aSeed;
  uniform float uSize, uPixelRatio, uMix, uTime;
  uniform int uFrom, uTo;
  varying float vGlyph, vTone, vSeed;
  vec3 targetFor(int i) {
    if (i == 0) return aPos0;
    if (i == 1) return aPos1;
    if (i == 2) return aPos2;
    if (i == 3) return aPos3;
    return aPos4;
  }
  void main() {
    vec3 p = mix(targetFor(uFrom), targetFor(uTo), uMix);
    p.y += sin(uTime * 0.6 + aSeed * 20.0) * 0.08;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (16.0 / max(-mv.z, 0.1));
    vGlyph = aGlyph; vTone = aTone; vSeed = aSeed;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uCols, uTime, uOpacity;
  uniform vec3 uBase, uHot;
  varying float vGlyph, vTone, vSeed;
  void main() {
    float idx = floor(vGlyph + 0.5);
    vec2 uv = vec2((mod(idx, uCols) + gl_PointCoord.x) / uCols, 1.0 - gl_PointCoord.y);
    float g = texture2D(uAtlas, uv).r;
    if (g < 0.04) discard;
    float flicker = 0.65 + 0.35 * sin(uTime * 6.0 + vSeed * 41.0);
    vec3 col = mix(uBase, uHot, clamp(vTone, 0.0, 1.0));
    gl_FragColor = vec4(col, min(1.0, g * flicker * uOpacity * 1.4));
  }
`

export function createAtlas(canvas, handlers = {}) {
  const { onLabels = () => {}, onInspect = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch (e) {
    document.body.classList.add('no-atlas')
    return { setParams() {}, setPlate() {}, setPaused() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
  const atlas = glyphAtlas()
  const uTime = { value: 0 }

  const materials = []
  function makeMat(base, hot, size, morph = false) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: atlas }, uCols: { value: GLYPHS.length },
        uTime, uSize: { value: size }, uPixelRatio: { value: renderer.getPixelRatio() },
        uBase: { value: new THREE.Color(base) }, uHot: { value: new THREE.Color(hot) },
        uOpacity: { value: 1 }, uFrom: { value: 0 }, uTo: { value: 1 }, uMix: { value: 1 },
      },
      vertexShader: morph ? vertexMorph : vertexPlain,
      fragmentShader: fragment,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    })
    materials.push(material)
    return material
  }

  const params = { windDir: 38, windSpeed: 12, currentSpeed: 8, tidePhase: 25, sst: 26 }
  function flow(x, z, t) {
    const wd = params.windDir * Math.PI / 180
    const ws = params.windSpeed * 0.015
    const cs = params.currentSpeed * 0.022
    const cd = 34 * Math.PI / 180
    const tide = Math.sin(t * 0.22 + params.tidePhase * Math.PI / 180) * 0.028
    const sst = 1 + (params.sst - 26) * 0.012
    return {
      x: (Math.cos(cd) * cs + Math.cos(wd) * ws * 0.9 + tide + Math.sin(z * 0.55 + t * 0.1) * 0.018) * sst,
      z: (Math.sin(cd) * cs + Math.sin(wd) * ws * 0.55 - tide * 0.6 + Math.cos(x * 0.48 - t * 0.08) * 0.016) * sst,
    }
  }
  function spillRadius(a) {
    return 2.5 + Math.sin(a * 3 + 0.6) * 0.55 + Math.sin(a * 5 - 1.2) * 0.34 + Math.cos(a * 2) * 0.4
  }

  const plates = {}
  let active = 'drift'

  // ---------- PLATE 01: DRIFT FIELD ---------------------------------------
  {
    const g = new THREE.Group()
    const mat = makeMat('#5fbf9a', '#ffb057', 10.5)
    const COLS = 88, ROWS = 38, N = COLS * ROWS
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    const cells = []
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c
      const x = -15 + c / (COLS - 1) * 30
      const z = -9 + r / (ROWS - 1) * 18
      pos[i * 3] = x; pos[i * 3 + 2] = z
      seed[i] = Math.random(); cells.push({ x, z })
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, mat))

    // advected particles
    const P = 520
    const pp = new Float32Array(P * 3), pg = new Float32Array(P), pt = new Float32Array(P), ps = new Float32Array(P)
    const age = new Float32Array(P), life = new Float32Array(P)
    function spawn(i, scatter = false) {
      const a = Math.random() * Math.PI * 2
      const r = scatter ? Math.random() * 5 : Math.random() * 1.2
      pp[i * 3] = SPILL.x + Math.cos(a) * r
      pp[i * 3 + 1] = 0.05
      pp[i * 3 + 2] = SPILL.z + Math.sin(a) * r * 0.7
      pg[i] = 1; pt[i] = 0.7; ps[i] = Math.random()
      age[i] = scatter ? Math.random() * 6 : 0; life[i] = 5 + Math.random() * 7
    }
    for (let i = 0; i < P; i++) spawn(i, true)
    const pgeo = new THREE.BufferGeometry()
    pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3))
    pgeo.setAttribute('aGlyph', new THREE.BufferAttribute(pg, 1))
    pgeo.setAttribute('aTone', new THREE.BufferAttribute(pt, 1))
    pgeo.setAttribute('aSeed', new THREE.BufferAttribute(ps, 1))
    g.add(new THREE.Points(pgeo, mat))

    // backtrace + source
    const T = 100
    const tp = new Float32Array(T * 3), tg = new Float32Array(T), ttone = new Float32Array(T), ts = new Float32Array(T)
    for (let i = 0; i < T; i++) { tg[i] = 10; ttone[i] = 1; ts[i] = Math.random() }
    const tgeo = new THREE.BufferGeometry()
    tgeo.setAttribute('position', new THREE.BufferAttribute(tp, 3))
    tgeo.setAttribute('aGlyph', new THREE.BufferAttribute(tg, 1))
    tgeo.setAttribute('aTone', new THREE.BufferAttribute(ttone, 1))
    tgeo.setAttribute('aSeed', new THREE.BufferAttribute(ts, 1))
    g.add(new THREE.Points(tgeo, mat))

    let source = { x: 0, z: 0 }
    function backtrace() {
      let x = SPILL.x, z = SPILL.z
      for (let i = 0; i < T; i++) {
        const v = flow(x, z, 0)
        x -= v.x * 0.16; z -= v.z * 0.16
        tp[i * 3] = x; tp[i * 3 + 1] = 0.1; tp[i * 3 + 2] = z
        tg[i] = i % 7 === 0 ? 0 : 10
      }
      tgeo.attributes.position.needsUpdate = true
      tgeo.attributes.aGlyph.needsUpdate = true
      source = { x, z }
    }
    backtrace()

    const projected = new THREE.Vector3()
    plates.drift = {
      group: g,
      setParams: backtrace,
      camera: { pos: [0, 8.2, 19], look: [2.2, 0, 0] },
      update(dt, t, paused) {
        if (!paused) {
          for (let i = 0; i < N; i++) {
            const { x, z } = cells[i]
            const wave = Math.sin(x * 0.55 + t * 0.7) * 0.5 + Math.sin(z * 0.7 - t * 0.5) * 0.32
            let ch = Math.round(clamp((wave * 0.5 + 0.5) * 8, 0, 9))
            let tn = 0
            const a = Math.atan2((z - SPILL.z) / 0.7, x - SPILL.x)
            const d = Math.hypot(x - SPILL.x, (z - SPILL.z) / 0.7)
            if (d < spillRadius(a)) { ch = d < spillRadius(a) * 0.55 ? 9 : 8; tn = 1 }
            glyph[i] = ch; tone[i] = tn; pos[i * 3 + 1] = wave * 0.12
          }
          geo.attributes.aGlyph.needsUpdate = true
          geo.attributes.aTone.needsUpdate = true
          geo.attributes.position.needsUpdate = true

          for (let i = 0; i < P; i++) {
            const ix = i * 3
            const v = flow(pp[ix], pp[ix + 2], t)
            pp[ix] += v.x * dt * 2.2; pp[ix + 2] += v.z * dt * 2.2
            pg[i] = 1 + Math.min(3, Math.floor(Math.hypot(v.x, v.z) * 60))
            age[i] += dt
            if (age[i] > life[i] || Math.abs(pp[ix]) > 16 || Math.abs(pp[ix + 2]) > 10) spawn(i)
          }
          pgeo.attributes.position.needsUpdate = true
          pgeo.attributes.aGlyph.needsUpdate = true
          for (let i = 0; i < T; i++) ttone[i] = 0.7 + 0.3 * Math.sin(t * 3 - i * 0.15)
          tgeo.attributes.aTone.needsUpdate = true
        }
        projected.set(SPILL.x, 0.3, SPILL.z).project(camera)
        const sp = { x: (projected.x * 0.5 + 0.5) * window.innerWidth, y: (-projected.y * 0.5 + 0.5) * window.innerHeight, visible: projected.z > -1 && projected.z < 1 }
        projected.set(source.x, 0.3, source.z).project(camera)
        const so = { x: (projected.x * 0.5 + 0.5) * window.innerWidth, y: (-projected.y * 0.5 + 0.5) * window.innerHeight, visible: projected.z > -1 && projected.z < 1 }
        onLabels({ spill: sp, source: so, sourcePoint: source })
      },
    }
  }

  // ---------- PLATE 02: GLOBE ---------------------------------------------
  {
    const g = new THREE.Group()
    const mat = makeMat('#6fd39a', '#ffb057', 11)
    const N = 3200
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const theta = Math.PI * (3 - Math.sqrt(5)) * i
      const x = Math.cos(theta) * r
      const z = Math.sin(theta) * r
      const R = 4.3
      pos[i * 3] = x * R; pos[i * 3 + 1] = y * R; pos[i * 3 + 2] = z * R
      const band = Math.sin(y * 9) * Math.cos(theta * 3) * 0.5 + 0.5
      glyph[i] = 1 + Math.round(band * 5)
      tone[i] = band > 0.62 ? 0.8 : 0
      seed[i] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, mat))

    // a great-circle arc + marker cluster
    const M = 120
    const ap = new Float32Array(M * 3), ag = new Float32Array(M), at = new Float32Array(M), asd = new Float32Array(M)
    for (let i = 0; i < M; i++) { ag[i] = 10; at[i] = 1; asd[i] = Math.random() }
    const ageo = new THREE.BufferGeometry()
    ageo.setAttribute('position', new THREE.BufferAttribute(ap, 3))
    ageo.setAttribute('aGlyph', new THREE.BufferAttribute(ag, 1))
    ageo.setAttribute('aTone', new THREE.BufferAttribute(at, 1))
    ageo.setAttribute('aSeed', new THREE.BufferAttribute(asd, 1))
    g.add(new THREE.Points(ageo, mat))

    const K = 13
    const kp = new Float32Array(K * 3), kg = new Float32Array(K), kt = new Float32Array(K), ks = new Float32Array(K)
    ;[[0, 0], [-0.32, 0.32], [0.32, 0.32], [-0.32, -0.32], [0.32, -0.32], [0, 0.55], [0, -0.55], [0.55, 0], [-0.55, 0], [0, 0.85], [0, -0.85], [0.85, 0], [-0.85, 0]].forEach((o, i) => {
      kp[i * 3] = 1.4 + o[0]; kp[i * 3 + 1] = 1.1 + o[1]; kp[i * 3 + 2] = 3.7
      kg[i] = i === 0 ? 11 : 15; kt[i] = 1; ks[i] = Math.random()
    })
    const kgeo = new THREE.BufferGeometry()
    kgeo.setAttribute('position', new THREE.BufferAttribute(kp, 3))
    kgeo.setAttribute('aGlyph', new THREE.BufferAttribute(kg, 1))
    kgeo.setAttribute('aTone', new THREE.BufferAttribute(kt, 1))
    kgeo.setAttribute('aSeed', new THREE.BufferAttribute(ks, 1))
    g.add(new THREE.Points(kgeo, mat))

    for (let i = 0; i < M; i++) {
      const a = (i / (M - 1)) * Math.PI * 1.35
      ap[i * 3] = Math.sin(a) * 4.35
      ap[i * 3 + 1] = 1.1 + Math.sin(i / M * Math.PI) * 1.8
      ap[i * 3 + 2] = Math.cos(a) * 4.35
    }
    ageo.attributes.position.needsUpdate = true

    plates.globe = {
      group: g,
      camera: { pos: [0, 1.6, 13], look: [0, 0, 0] },
      update(dt, t, paused) {
        if (!paused) {
          g.rotation.y += dt * 0.13
          for (let i = 0; i < N; i++) tone[i] = 0.12 + 0.5 * Math.max(0, Math.sin(t * 1.2 + seed[i] * 30 + pos[i * 3] * 0.4))
          geo.attributes.aTone.needsUpdate = true
          for (let i = 0; i < M; i++) at[i] = 0.5 + 0.5 * Math.sin(t * 3 - i * 0.1)
          ageo.attributes.aTone.needsUpdate = true
        }
        onLabels(null)
      },
    }
  }

  // ---------- PLATE 03: TYPE ----------------------------------------------
  {
    const g = new THREE.Group()
    const mat = makeMat('#d9ebe0', '#ffb057', 13, true)
    const N = 2400
    const targets = WORDS.map((w) => sampleWord(w, N))
    const glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      glyph[i] = Math.random() > 0.82 ? 9 : Math.random() > 0.5 ? 7 : 6
      tone[i] = Math.random() > 0.9 ? 1 : 0.06
      seed[i] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(targets[0].slice(), 3))
    targets.forEach((arr, i) => geo.setAttribute(`aPos${i}`, new THREE.BufferAttribute(arr, 3)))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, mat))

    let from = 0, to = 1, morph = 1, timer = 0
    plates.type = {
      group: g,
      camera: { pos: [0, 0, 16], look: [0, 0, 0] },
      update(dt, t, paused) {
        if (!paused) {
          timer += dt
          morph = Math.min(1, morph + dt / 0.9)
          if (timer > 3.2) {
            timer = 0; from = to; to = (to + 1) % WORDS.length; morph = 0
          }
          g.rotation.y = Math.sin(t * 0.22) * 0.12
          for (let i = 0; i < N; i++) tone[i] = 0.05 + 0.35 * Math.max(0, Math.sin(t * 2 + seed[i] * 40))
          geo.attributes.aTone.needsUpdate = true
        }
        mat.uniforms.uFrom.value = from
        mat.uniforms.uTo.value = to
        mat.uniforms.uMix.value = morph
        onLabels(null)
      },
    }
  }

  // ---------- PLATE 04: FLOW LINES ----------------------------------------
  {
    const g = new THREE.Group()
    const mat = makeMat('#5fbf9a', '#ffb057', 11)
    const TRAILS = 140, LEN = 32, N = TRAILS * LEN
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    const heads = []
    for (let i = 0; i < TRAILS; i++) {
      heads.push({ x: (Math.random() - 0.5) * 24, z: (Math.random() - 0.5) * 14, age: Math.random() * 8 })
    }
    for (let i = 0; i < N; i++) { seed[i] = Math.random(); glyph[i] = 1; tone[i] = 0.2 }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, mat))

    plates.field = {
      group: g,
      camera: { pos: [0, 7.5, 16], look: [0, 0, 0] },
      update(dt, t, paused) {
        if (!paused) {
          heads.forEach((h, ti) => {
            if (h.age > 9 || Math.abs(h.x) > 13 || Math.abs(h.z) > 8) {
              h.x = (Math.random() - 0.5) * 22; h.z = (Math.random() - 0.5) * 13; h.age = 0
            }
            const v = flow(h.x, h.z, t)
            h.x += v.x * dt * 2.6; h.z += v.z * dt * 2.6; h.age += dt
            let x = h.x, z = h.z
            for (let k = 0; k < LEN; k++) {
              const i = ti * LEN + k
              pos[i * 3] = x; pos[i * 3 + 1] = 0.08 + k * 0.001; pos[i * 3 + 2] = z
              glyph[i] = k < 3 ? 5 : k < 9 ? 3 : k < 18 ? 2 : 1
              tone[i] = (1 - k / LEN) * (0.6 + 0.4 * Math.sin(t + ti) ** 2)
              const back = flow(x, z, t)
              x -= back.x * 0.1; z -= back.z * 0.1
            }
          })
          geo.attributes.position.needsUpdate = true
          geo.attributes.aGlyph.needsUpdate = true
          geo.attributes.aTone.needsUpdate = true
          g.rotation.y = Math.sin(t * 0.1) * 0.08
        }
        onLabels(null)
      },
    }
  }

  // ---------- PLATE 05: MATRIX --------------------------------------------
  {
    const g = new THREE.Group()
    const mat = makeMat('#6fd39a', '#ffb057', 12)
    const RINGS = 7, PER = 72, N = RINGS * PER
    const pos = new Float32Array(N * 3), glyph = new Float32Array(N), tone = new Float32Array(N), seed = new Float32Array(N)
    for (let r = 0; r < RINGS; r++) for (let i = 0; i < PER; i++) {
      const idx = r * PER + i
      const a = (i / PER) * Math.PI * 2
      const rad = 1.1 + r * 0.92
      pos[idx * 3] = Math.cos(a) * rad
      pos[idx * 3 + 1] = Math.sin(a) * rad
      pos[idx * 3 + 2] = 0
      glyph[idx] = (r % 2 === 0 ? 7 : 3) + (i % 5 === 0 ? 2 : 0)
      tone[idx] = 0
      seed[idx] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(glyph, 1))
    geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.add(new THREE.Points(geo, mat))

    plates.matrix = {
      group: g,
      camera: { pos: [0, 0, 14], look: [0, 0, 0] },
      update(dt, t, paused) {
        if (!paused) {
          g.rotation.z += dt * 0.045
          for (let r = 0; r < RINGS; r++) for (let i = 0; i < PER; i++) {
            const idx = r * PER + i
            const a = (i / PER) * Math.PI * 2
            const petal = Math.abs(Math.sin(a * 5 + t * 0.3)) * 0.6 + 0.3
            tone[idx] = Math.max(0.12, petal - r * 0.08) * (0.72 + 0.28 * Math.sin(t * 2 + idx * 0.05))
          }
          geo.attributes.aTone.needsUpdate = true
        }
        onLabels(null)
      },
    }
  }

  Object.values(plates).forEach((p) => { p.group.visible = false; p.group.scale.setScalar(0.01); scene.add(p.group) })

  // ---- interaction --------------------------------------------------------
  const clock = new THREE.Clock()
  const camPos = new THREE.Vector3(...plates.drift.camera.pos)
  const camLook = new THREE.Vector3(...plates.drift.camera.look)
  let paused = reduced
  let running = true
  let frameId = 0
  let revealProgress = 0

  function setPlate(id) {
    if (!plates[id] || id === active) return
    plates[active].group.visible = false
    active = id
    revealProgress = 0
    plates[active].group.visible = true
    plates[active].group.scale.setScalar(0.01)
  }
  function setParams(next) {
    Object.assign(params, next)
    if (plates.drift.setParams) plates.drift.setParams()
  }

  function onPointerDown() {
    if (reduced) return
    const ids = Object.keys(plates)
    setPlate(ids[(ids.indexOf(active) + 1) % ids.length])
    onInspect(active)
  }
  function onWheel(e) { e.preventDefault() }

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

    revealProgress = Math.min(1, revealProgress + dt * 1.8)
    const eased = 1 - Math.pow(1 - revealProgress, 3)
    plates[active].group.scale.setScalar(Math.max(0.01, eased))

    const cam = plates[active].camera
    camPos.lerp(new THREE.Vector3(...cam.pos), 0.05)
    camLook.lerp(new THREE.Vector3(...cam.look), 0.05)
    camera.position.copy(camPos)
    camera.lookAt(camLook)

    Object.entries(plates).forEach(([id, p]) => { if (id === active && p.update) p.update(dt, t, paused) })
    renderer.render(scene, camera)
  }

  window.addEventListener('resize', resize, { passive: true })
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true })
  canvas.addEventListener('wheel', onWheel, { passive: false })
  resize()
  plates.drift.group.visible = true
  tick()

  return {
    setPlate, setParams,
    setPaused(v) { paused = v },
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('wheel', onWheel)
      renderer.dispose()
    },
  }
}
