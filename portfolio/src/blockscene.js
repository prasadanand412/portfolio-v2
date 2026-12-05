/* ---------------------------------------------------------------------------
   v18 / blockscene.js — a still block print that responds to scroll and cursor.
   No time-based animation: the duotone grade shifts from cool daylight to warm
   dusk with page progress, and the image drifts a few pixels toward the pointer.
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
    return { setPaused() {}, update() {}, destroy() {} }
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
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uImage, uAtlas;
      uniform vec2 uResolution, uParallax;
      uniform float uCell, uImageAspect, uProgress;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        vec2 frag = gl_FragCoord.xy;
        vec2 res = uResolution;

        float screenAspect = res.x / res.y;
        vec2 scale = vec2(1.0);
        if (screenAspect > uImageAspect) scale.y = uImageAspect / screenAspect;
        else scale.x = screenAspect / uImageAspect;

        // tiny scroll zoom + pointer drift (no wave, no time-based motion)
        float zoom = 1.0 + uProgress * 0.025;
        vec2 uv = (frag / res - 0.5) * scale / zoom + 0.5 + uParallax * 0.008;

        float ca = 0.0025;
        vec3 photo = vec3(
          texture2D(uImage, uv + vec2(ca, 0.0)).r,
          texture2D(uImage, uv).g,
          texture2D(uImage, uv - vec2(ca, 0.0)).b
        );

        vec3 post = floor(photo * 6.0 + 0.5) / 6.0;
        float lum = dot(post, vec3(0.299, 0.587, 0.114));

        // two print states, crossfaded by page progress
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
        vec3 col = mix(post, duo, 0.68);

        float level = clamp(floor(lum * 4.0), 0.0, 3.0);
        vec2 local = fract(frag / uCell);
        float mask = texture2D(uAtlas, vec2((level + local.x) / 4.0, local.y)).r;
        col *= mix(1.0, 0.55 + 0.75 * mask, 0.58);

        col += (hash(frag) - 0.5) * 0.055;
        float vig = 1.0 - smoothstep(0.35, 1.0, length((frag / res - 0.5) * vec2(1.15, 1.0)));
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

  window.addEventListener('resize', resize, { passive: true })
  resize()

  return {
    setPaused() { /* effects driven only by input, never by time */ },
    update(progress, px, py) {
      uniforms.uProgress.value = progress
      uniforms.uParallax.value.set(px, py)
      draw()
    },
    destroy() {
      window.removeEventListener('resize', resize)
      renderer.dispose()
    },
  }
}
