/* ---------------------------------------------------------------------------
   v14 / blockscene.js — japanese-arch.jpg rendered as four-level block glyphs
   (█▓▒░) directly in the browser, at the viewer's native pixel resolution.
   The effect is deliberately subtle: the photo stays recognisable, with just
   a hint of character texture. A slow breathing zoom keeps it alive.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const BLOCKS = [0x2588, 0x2593, 0x2592, 0x2591] // full, dark, medium, light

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
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

export function createBlockScene(canvas) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'high-performance' })
  } catch (e) {
    document.body.classList.add('no-blocks')
    return { destroy() {} }
  }

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const uniforms = {
    uImage: { value: null },
    uAtlas: { value: blockAtlas() },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uCell: { value: 5 },        // CSS pixels per glyph, scaled by DPR below
    uStrength: { value: 0.42 }, // how much of the block texture shows
    uTime: { value: 0 },
    uImageAspect: { value: 547 / 365 },
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uImage, uAtlas;
      uniform vec2 uResolution;
      uniform float uCell, uStrength, uTime, uImageAspect;

      void main() {
        vec2 frag = gl_FragCoord.xy;

        // cover-fit the photo to the viewport (with a very slow breathing zoom)
        float screenAspect = uResolution.x / uResolution.y;
        float z = 1.0 + 0.025 * sin(uTime * 0.25);
        vec2 scale = vec2(1.0);
        if (screenAspect > uImageAspect) scale.y = uImageAspect / screenAspect;
        else scale.x = screenAspect / uImageAspect;
        vec2 uv = (frag / uResolution - 0.5) * scale / z + 0.5;
        vec3 photo = texture2D(uImage, uv).rgb;

        // quantise brightness into the four block densities
        float lum = dot(photo, vec3(0.299, 0.587, 0.114));
        float level = clamp(floor(lum * 4.0), 0.0, 3.0);

        vec2 local = fract(frag / uCell);
        float mask = texture2D(uAtlas, vec2((level + local.x) / 4.0, local.y)).r;

        // keep the photograph, with only a whisper of the block pattern
        vec3 col = photo * mix(1.0, 0.62 + 0.62 * mask, uStrength);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let running = true
  let frameId = 0
  let paused = reduced
  const clock = new THREE.Clock()

  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    const buffer = renderer.getDrawingBufferSize(new THREE.Vector2())
    uniforms.uResolution.value.copy(buffer)
    uniforms.uCell.value = 5 * renderer.getPixelRatio()
  }

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)
    if (!paused) uniforms.uTime.value += Math.min(clock.getDelta(), 0.05)
    renderer.render(scene, camera)
  }

  new THREE.TextureLoader().load('/japanese-arch.jpg', (tex) => {
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.colorSpace = THREE.SRGBColorSpace
    uniforms.uImage.value = tex
    uniforms.uImageAspect.value = tex.image.width / tex.image.height
  })

  window.addEventListener('resize', resize, { passive: true })
  resize()
  tick()

  return {
    setPaused(v) { paused = v },
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      renderer.dispose()
    },
  }
}
