/* v10 / bg.js — a deliberately quiet three.js layer. One full-screen quad,
   a slow noise field, very low opacity. It sets a mood; it is not the point. */

import * as THREE from 'three'

export function createBackground(canvas) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false })
  } catch (e) {
    document.body.classList.add('no-bg')
    return { setTheme() {}, destroy() {} }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uTint: { value: new THREE.Color('#a8431f') },
    uStrength: { value: 0.055 },
    uResolution: { value: new THREE.Vector2(1, 1) },
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uStrength;
      uniform vec2 uPointer, uResolution;
      uniform vec3 uTint;
      varying vec2 vUv;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x),
                   mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
        return v;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / uResolution;
        vec2 p = uv * 3.2 + uPointer * 0.18;
        float n = fbm(p + vec2(uTime * 0.018, -uTime * 0.012));
        float glow = smoothstep(0.42, 0.85, n);
        float edge = smoothstep(1.15, 0.2, length((uv - 0.5) * vec2(1.4, 1.0)));
        float a = glow * uStrength * edge;
        gl_FragColor = vec4(uTint, a);
      }
    `,
  })

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))

  let running = true
  let frameId = 0
  let paused = false
  const pointer = new THREE.Vector2()

  function onPointer(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
  }
  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    uniforms.uResolution.value.set(window.innerWidth, window.innerHeight)
  }
  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    if (!paused) {
      uniforms.uTime.value += 0.016
      uniforms.uPointer.value.lerp(pointer, 0.025)
    }
    renderer.render(scene, camera)
  }

  window.addEventListener('resize', resize, { passive: true })
  window.addEventListener('pointermove', onPointer, { passive: true })
  resize()
  tick()

  return {
    setTheme(theme) {
      uniforms.uTint.value.set(theme === 'light' ? '#a8431f' : '#e08a5b')
      uniforms.uStrength.value = theme === 'light' ? 0.055 : 0.07
    },
    setPaused(v) { paused = v },
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      renderer.dispose()
    },
  }
}
