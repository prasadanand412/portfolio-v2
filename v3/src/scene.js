/* ---------------------------------------------------------------------------
   v3 / scene.js — "INK": a kinetic type field. Thousands of particles sample
   text shapes from a canvas and morph between them. The pointer pushes ink
   aside, clicks send a shockwave through it, and the whole field drifts.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'
import { STAGES } from './data.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/* Rasterise a word into evenly-distributed world-space sample points. */
function sampleWord(text, count) {
  const mobile = window.innerWidth < 700
  const scaleX = mobile ? 0.4 : 1
  const scaleY = mobile ? 0.62 : 1
  const lift = mobile ? 1.9 : 0
  const W = 1200
  const H = 440
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)

  const lines = text.split('\n')
  const font = (s) => `900 ${s}px ui-sans-serif, system-ui, 'Segoe UI', Arial, sans-serif`
  let size = 200
  ctx.font = font(size)
  let widest = 0
  lines.forEach((l) => { widest = Math.max(widest, ctx.measureText(l).width) })
  if (widest > W * 0.88) {
    size = Math.floor(size * (W * 0.88) / widest)
    ctx.font = font(size)
  }
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lineHeight = size * 0.94
  const top = H / 2 - ((lines.length - 1) * lineHeight) / 2
  lines.forEach((line, i) => ctx.fillText(line, W / 2, top + i * lineHeight))

  const data = ctx.getImageData(0, 0, W, H).data
  const lit = []
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4] > 140) lit.push(x, y)
    }
  }

  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    if (lit.length) {
      const k = Math.floor(Math.random() * (lit.length / 2)) * 2
      const px = lit[k] + (Math.random() - 0.5) * 1.6
      const py = lit[k + 1] + (Math.random() - 0.5) * 1.6
      out[i * 3] = (px / W - 0.5) * 17.5 * scaleX
      out[i * 3 + 1] = (0.5 - py / H) * 6.6 * scaleY + lift
    } else {
      out[i * 3] = (Math.random() - 0.5) * 12 * scaleX
      out[i * 3 + 1] = (Math.random() - 0.5) * 4 * scaleY + lift
    }
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.8
  }
  return out
}

export function createField(canvas, handlers = {}) {
  const { onPointer = () => {} } = handlers
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch (e) {
    document.body.classList.add('no-field')
    return { setStage() {}, setTheme() {}, setPaused() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.set(0, 0, window.innerWidth < 700 ? 20 : 18)

  const COUNT = window.innerWidth < 700 ? 3400 : 6200
  const seeds = new Float32Array(COUNT)
  const sizes = new Float32Array(COUNT)
  const stagePositions = STAGES.map((s) => sampleWord(s.word, COUNT))
  for (let i = 0; i < COUNT; i++) {
    seeds[i] = Math.random()
    sizes[i] = 0.55 + Math.random() * 0.85
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(stagePositions[0].slice(), 3))
  const names = ['aPos0', 'aPos1', 'aPos2', 'aPos3', 'aPos4', 'aPos5']
  names.forEach((name, i) => geo.setAttribute(name, new THREE.BufferAttribute(stagePositions[i] || stagePositions[0], 3)))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

  const uniforms = {
    uFrom: { value: 0 },
    uTo: { value: 0 },
    uMix: { value: 1 },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uMouseForce: { value: 0 },
    uShock: { value: new THREE.Vector4(0, 0, -99, 0) },
    uColor: { value: new THREE.Color('#1c1917') },
    uAccent: { value: new THREE.Color('#d8492f') },
    uSize: { value: 3.5 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uOpacity: { value: 0.95 },
  }

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec3 aPos0, aPos1, aPos2, aPos3, aPos4, aPos5;
      attribute float aSeed, aSize;
      uniform int uFrom, uTo;
      uniform float uTime, uMix, uMouseForce, uSize, uPixelRatio;
      uniform vec2 uMouse;
      uniform vec4 uShock;
      varying float vTint, vAlpha;

      vec3 targetFor(int i) {
        if (i == 0) return aPos0;
        if (i == 1) return aPos1;
        if (i == 2) return aPos2;
        if (i == 3) return aPos3;
        if (i == 4) return aPos4;
        return aPos5;
      }

      void main() {
        vec3 p = mix(targetFor(uFrom), targetFor(uTo), uMix);

        // ink drifting in solution
        p.x += sin(uTime * 0.55 + aSeed * 23.0) * 0.07;
        p.y += cos(uTime * 0.48 + aSeed * 17.0) * 0.07;
        p.z += sin(uTime * 0.38 + aSeed * 11.0) * 0.25;

        // the pointer pushes ink aside
        vec2 d = p.xy - uMouse;
        float push = exp(-dot(d, d) * 0.42) * uMouseForce;
        p.xy += normalize(d + vec2(0.0001)) * push * 1.15;

        // click shockwave
        float age = uTime - uShock.z;
        if (uShock.w > 0.5 && age > 0.0 && age < 1.1) {
          float q = distance(p.xy, uShock.xy) - age * 11.0;
          float wave = exp(-q * q * 2.2) * (1.0 - age / 1.1);
          p.xy += normalize(p.xy - uShock.xy + vec2(0.0001)) * wave * 1.4;
        }

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float flicker = 0.85 + 0.15 * sin(uTime * 1.3 + aSeed * 37.0);
        gl_PointSize = uSize * aSize * uPixelRatio * flicker * (18.0 / max(-mv.z, 0.1));
        vTint = aSeed;
        vAlpha = (0.55 + aSeed * 0.45) * flicker;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uAccent;
      uniform float uOpacity;
      varying float vTint, vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float a = smoothstep(0.5, 0.06, d);
        a *= a;
        vec3 c = mix(uColor, uAccent, smoothstep(0.72, 1.0, vTint) * 0.75);
        gl_FragColor = vec4(c, a * vAlpha * uOpacity);
      }
    `,
  })

  const points = new THREE.Points(geo, mat)
  scene.add(points)

  // a single hairline orbit gives the flat type a little depth
  const haloMat = new THREE.MeshBasicMaterial({ color: '#d8492f', transparent: true, opacity: 0.09 })
  const halo = new THREE.Mesh(new THREE.TorusGeometry(9.3, 0.007, 3, 180), haloMat)
  halo.rotation.set(1.15, 0.25, 0.1)
  scene.add(halo)

  // ---- state ---------------------------------------------------------------
  const pointer = new THREE.Vector2(0, 0)
  const ndc = new THREE.Vector2(0, 0)
  const rayPoint = new THREE.Vector3()
  let stageFrom = 0
  let stageTo = 0
  let morphT = 1
  let paused = reduced
  let mouseTarget = 0
  let running = true
  let frameId = 0
  const clock = new THREE.Clock()

  function worldPoint() {
    const v = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(camera)
    const dir = v.sub(camera.position).normalize()
    const dist = -camera.position.z / dir.z
    return rayPoint.copy(camera.position).add(dir.multiplyScalar(dist))
  }

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    ndc.copy(pointer)
    worldPoint()
    uniforms.uMouse.value.set(rayPoint.x, rayPoint.y)
    mouseTarget = 1
  }

  function onPointerLeave() { mouseTarget = 0 }

  function onPointerDown() {
    if (reduced) return
    worldPoint()
    uniforms.uShock.value.set(rayPoint.x, rayPoint.y, uniforms.uTime.value, 1)
  }

  function onResize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    uniforms.uPixelRatio.value = renderer.getPixelRatio()
  }

  function setStage(index) {
    const i = clamp(index, 0, STAGES.length - 1)
    if (i === stageTo) return
    stageFrom = stageTo
    stageTo = i
    morphT = 0
  }

  function setTheme(name) {
    const night = name === 'night'
    uniforms.uColor.value.set(night ? '#f2f0ea' : '#1c1917')
    uniforms.uAccent.value.set(night ? '#7ce7c4' : '#d8492f')
    haloMat.color.set(night ? '#7ce7c4' : '#d8492f')
    uniforms.uOpacity.value = night ? 0.9 : 0.95
  }

  function setPaused(value) { paused = value }

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    const rawDt = clock.getDelta()
    const dt = Math.min(rawDt, 0.05)
    if (!paused) uniforms.uTime.value += dt

    // time-based so the word always finishes forming, even in a throttled tab
    morphT = paused ? 1 : Math.min(1, morphT + rawDt / 0.9)
    const eased = morphT < 0.5
      ? 2 * morphT * morphT
      : 1 - Math.pow(-2 * morphT + 2, 2) / 2
    uniforms.uFrom.value = stageFrom
    uniforms.uTo.value = stageTo
    uniforms.uMix.value = eased
    uniforms.uMouseForce.value += (mouseTarget - uniforms.uMouseForce.value) * 0.07

    const shock = uniforms.uShock.value
    if (shock.w > 0.5 && uniforms.uTime.value - shock.z > 1.1) shock.w = 0

    camera.position.x += (paused ? 0 : pointer.x * 0.65 - camera.position.x) * 0.04
    camera.position.y += (paused ? 0 : pointer.y * 0.45 - camera.position.y) * 0.04
    camera.lookAt(0, 0, 0)
    if (!paused) halo.rotation.z += dt * 0.045

    onPointer(pointer)
    renderer.render(scene, camera)
  }

  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave)
  window.addEventListener('blur', onPointerLeave)

  onResize()
  setTheme('paper')
  tick()

  return {
    setStage, setTheme, setPaused,
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
      renderer.dispose()
    },
  }
}
