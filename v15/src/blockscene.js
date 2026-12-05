/* ---------------------------------------------------------------------------
   v15 / blockscene.js — the arch photo as an animated print, not a backdrop.
   Native-resolution three.js shader: posterised duotone, flowing distortion,
   chromatic fringing, film grain, vignette, and the █▓▒░ block ramp used as a
   visible halftone. The scene is still recognisable, but clearly an artwork.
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
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'high-performance' })
  } catch (e) {
    document.body.classList.add('no-blocks')
    return { setPaused() {}, destroy() {} }
  }

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const uniforms = {
    uImage: { value: null },
    uAtlas: { value: blockAtlas() },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uCell: { value: 7 },
    uTime: { value: 0 },
    uImageAspect: { value: 547 / 365 },
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uImage, uAtlas;
      uniform vec2 uResolution;
      uniform float uCell, uTime, uImageAspect;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        vec2 frag = gl_FragCoord.xy;
        vec2 res = uResolution;

        // cover-fit
        float screenAspect = res.x / res.y;
        float zoom = 1.0 + 0.03 * sin(uTime * 0.22);
        vec2 scale = vec2(1.0);
        if (screenAspect > uImageAspect) scale.y = uImageAspect / screenAspect;
        else scale.x = screenAspect / uImageAspect;
        vec2 uv = (frag / res - 0.5) * scale / zoom + 0.5;

        // flowing distortion, like heat over water
        uv += vec2(
          sin(uv.y * 18.0 + uTime * 0.7) * 0.004,
          cos(uv.x * 12.0 - uTime * 0.5) * 0.003
        );

        // chromatic fringe
        float ca = 0.0025;
        vec3 photo = vec3(
          texture2D(uImage, uv + vec2(ca, 0.0)).r,
          texture2D(uImage, uv).g,
          texture2D(uImage, uv - vec2(ca, 0.0)).b
        );

        // posterise into flat bands
        vec3 post = floor(photo * 6.0 + 0.5) / 6.0;
        float lum = dot(post, vec3(0.299, 0.587, 0.114));

        // duotone print palette: ink blue -> teal -> warm paper
        vec3 ink   = vec3(0.035, 0.075, 0.14);
        vec3 teal  = vec3(0.10, 0.38, 0.45);
        vec3 paper = vec3(0.96, 0.79, 0.55);
        vec3 duo = mix(ink, teal, smoothstep(0.05, 0.6, lum));
        duo = mix(duo, paper, smoothstep(0.55, 1.0, lum));

        // keep a trace of the original so the red torii survives
        vec3 col = mix(post, duo, 0.68);

        // block halftone from the █▓▒░ atlas
        float level = clamp(floor(lum * 4.0), 0.0, 3.0);
        vec2 local = fract(frag / uCell);
        float mask = texture2D(uAtlas, vec2((level + local.x) / 4.0, local.y)).r;
        col *= mix(1.0, 0.55 + 0.75 * mask, 0.58);

        // grain + vignette
        col += (hash(frag + fract(uTime) * 100.0) - 0.5) * 0.055;
        float vig = 1.0 - smoothstep(0.35, 1.0, length((frag / res - 0.5) * vec2(1.15, 1.0)));
        col *= mix(0.72, 1.0, vig);

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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
    uniforms.uResolution.value.copy(renderer.getDrawingBufferSize(new THREE.Vector2()))
    uniforms.uCell.value = 7 * renderer.getPixelRatio()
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
