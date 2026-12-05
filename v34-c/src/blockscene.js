/* ---------------------------------------------------------------------------
   v33 / blockscene.js — the block print now has a pulse.

   Still no wave distortion (that was rejected). What is new:
   • a slow, almost imperceptible print drift so the plate never looks dead
   • a soft "development bloom" that follows the pointer and locally deepens
     the ink, so moving the mouse visibly develops the photograph
   • eased parallax with a much larger, readable amplitude
   • a scroll-velocity impulse that briefly tightens the plate and fades

   Reduced motion: render only on input, never on a timer.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const BLOCKS = [0x2588, 0x2593, 0x2592, 0x2591]

function blockAtlas() {
  const size = 32
  const c = document.createElement('canvas')
  c.width = size * BLOCKS.length
  c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#fff'
  ctx.font = `bold ${size - 2}px Consolas, 'Courier New', monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  BLOCKS.forEach((code, i) => ctx.fillText(String.fromCharCode(code), i * size + size / 2, size / 2))
  const tex = new THREE.CanvasTexture(c)
  tex.minFilter = tex.magFilter = THREE.NearestFilter
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

export function createBlockScene(canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'high-performance' })
  } catch (e) {
    document.body.classList.add('no-blocks')
    return { setPaused() {}, update() {}, pulse() {}, destroy() {} }
  }

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const uniforms = {
    uImage: { value: null },
    uAtlas: { value: blockAtlas() },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uCell: { value: 6 },
    uImageAspect: { value: 740 / 415 },
    uProgress: { value: 0 },
    uParallax: { value: new THREE.Vector2(0, 0) },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uHover: { value: 0 },
    uTime: { value: 0 },
    uImpulse: { value: 0 },
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uImage, uAtlas;
      uniform vec2 uResolution, uParallax, uPointer;
      uniform float uCell, uImageAspect, uProgress, uHover, uTime, uImpulse;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        vec2 frag = gl_FragCoord.xy;
        vec2 res = uResolution;
        vec2 st = frag / res;
        float screenAspect = res.x / res.y;

        // gl_FragCoord is bottom-up, pointer arrives top-down
        vec2 pointer = vec2(uPointer.x, 1.0 - uPointer.y);
        float bloom = smoothstep(0.34, 0.015, length((st - pointer) * vec2(screenAspect, 1.0))) * uHover;

        vec2 scale = vec2(1.0);
        if (screenAspect > uImageAspect) scale.y = uImageAspect / screenAspect;
        else scale.x = screenAspect / uImageAspect;

        float zoom = 1.0 + uProgress * 0.03 + uImpulse * 0.016;
        // slow print drift — no wave, just a living plate
        vec2 drift = vec2(sin(uTime * 0.09) * 0.0017, cos(uTime * 0.07) * 0.0013);
        vec2 uv = (st - 0.5) * scale / zoom + 0.5 + uParallax * 0.022 + drift;

        float ca = 0.0025 + bloom * 0.0035;
        vec3 photo = vec3(
          texture2D(uImage, uv + vec2(ca, 0.0)).r,
          texture2D(uImage, uv).g,
          texture2D(uImage, uv - vec2(ca, 0.0)).b
        );

        vec3 post = floor(photo * 6.0 + 0.5) / 6.0;
        float lum = dot(post, vec3(0.299, 0.587, 0.114));

        vec3 inkA   = vec3(0.025, 0.09, 0.14);
        vec3 midA   = vec3(0.11, 0.48, 0.55);
        vec3 litA   = vec3(0.93, 0.88, 0.72);
        vec3 inkB   = vec3(0.09, 0.055, 0.13);
        vec3 midB   = vec3(0.52, 0.29, 0.35);
        vec3 litB   = vec3(0.99, 0.82, 0.60);

        float g = smoothstep(0.0, 1.0, uProgress);
        vec3 ink = mix(inkA, inkB, g);
        vec3 mid = mix(midA, midB, g);
        vec3 lit = mix(litA, litB, g);

        vec3 duo = mix(ink, mid, smoothstep(0.05, 0.6, lum));
        duo = mix(duo, lit, smoothstep(0.55, 1.0, lum));
        vec3 col = mix(post, duo, 0.68 + bloom * 0.16);

        // pointer locally tightens and darkens the print, like development fluid
        float cell = uCell * (1.0 - bloom * 0.30);
        float level = clamp(floor(lum * 4.0), 0.0, 3.0);
        vec2 local = fract(frag / cell);
        float mask = texture2D(uAtlas, vec2((level + local.x) / 4.0, local.y)).r;
        col *= mix(1.0, 0.55 + 0.75 * mask, 0.58 + bloom * 0.20);
        col += vec3(0.16, 0.075, 0.0) * bloom * 0.42;
        col += uImpulse * 0.045;

        col += (hash(frag) - 0.5) * 0.055;
        float vig = 1.0 - smoothstep(0.35, 1.0, length((st - 0.5) * vec2(1.15, 1.0)));
        col *= mix(0.72, 1.0, vig);

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `,
  })

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))

  function draw() { renderer.render(scene, camera) }

  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    uniforms.uResolution.value.copy(renderer.getDrawingBufferSize(new THREE.Vector2()))
    uniforms.uCell.value = 6 * renderer.getPixelRatio()
    draw()
  }

  new THREE.TextureLoader().load('/cliff.avif', (tex) => {
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.colorSpace = THREE.SRGBColorSpace
    uniforms.uImage.value = tex
    uniforms.uImageAspect.value = tex.image.width / tex.image.height
    draw()
  })

  /* ---- eased input state ---------------------------------------------------- */
  let targetX = 0, targetY = 0
  let curX = 0, curY = 0
  let hoverTarget = 0
  let impulse = 0
  let progress = 0
  let time = 0
  let last = performance.now()
  let running = false

  window.addEventListener('pointermove', (e) => {
    targetX = (e.clientX / window.innerWidth) * 2 - 1
    targetY = -(e.clientY / window.innerHeight) * 2 + 1
    uniforms.uPointer.value.set(e.clientX / window.innerWidth, e.clientY / window.innerHeight)
    hoverTarget = 1
    if (reduced) tick(performance.now(), true)
  }, { passive: true })

  document.addEventListener('pointerleave', () => {
    hoverTarget = 0
    if (reduced) tick(performance.now(), true)
  })

  function tick(now, single = false) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time += dt
    curX += (targetX - curX) * 0.075
    curY += (targetY - curY) * 0.075
    uniforms.uParallax.value.set(curX, curY)
    uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * 0.09
    uniforms.uTime.value = time
    impulse *= Math.pow(0.90, dt * 60)
    uniforms.uImpulse.value = impulse
    draw()
    if (!single && !reduced) requestAnimationFrame(tick)
  }

  if (!reduced) {
    running = true
    requestAnimationFrame(tick)
  }

  window.addEventListener('resize', resize, { passive: true })
  resize()

  return {
    setPaused() { running = false },
    update(p, px, py) {
      progress = p
      uniforms.uProgress.value = p
      if (px !== undefined) targetX = px
      if (py !== undefined) targetY = py
      if (reduced) tick(performance.now(), true)
    },
    pulse(strength = 0.5) {
      impulse = Math.min(1, impulse + strength)
      if (reduced) tick(performance.now(), true)
    },
    destroy() {
      running = false
      window.removeEventListener('resize', resize)
      renderer.dispose()
    },
  }
}
