/* ---------------------------------------------------------------------------
   scene.js — a small, self-contained three.js "atelier" that lives behind the
   portfolio. Everything is generated in code (no external 3D assets): a
   spiral particle field, a morphing wireframe core, orbiting rings, a
   pointer-following glow and click ripples. The scene is deliberately quiet —
   it reacts to the pointer and to scroll rather than shouting for attention.
   --------------------------------------------------------------------------- */

import * as THREE from 'three'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export function createScene(canvas) {
  if (!canvas) return { setTheme() {}, destroy() {} }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  } catch (err) {
    document.body.classList.add('no-webgl')
    return { setTheme() {}, destroy() {} }
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.set(0, 0, 12)

  const root = new THREE.Group()
  scene.add(root)

  // -- palette (kept in sync with the CSS theme by setTheme) -----------------
  const palette = {
    a: new THREE.Color('#e8794b'),
    b: new THREE.Color('#7d8cff'),
    core: new THREE.Color('#ffb08c'),
    ring: new THREE.Color('#e8794b'),
  }

  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: 2.6 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uDisperse: { value: 0 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uMouseOn: { value: 0 },
    uColorA: { value: palette.a },
    uColorB: { value: palette.b },
    uOpacity: { value: 1 },
  }

  // -- 1. spiral particle field -------------------------------------------
  const COUNT = window.innerWidth < 700 ? 2200 : 4600
  const positions = new Float32Array(COUNT * 3)
  const scales = new Float32Array(COUNT)
  const mixes = new Float32Array(COUNT)

  for (let i = 0; i < COUNT; i++) {
    const t = Math.random()
    const radius = 1.1 + Math.pow(t, 0.72) * 8.6
    const arm = i % 3
    let angle = radius * 0.42 + arm * ((Math.PI * 2) / 3) + (Math.random() - 0.5) * 1.0
    angle += (Math.random() - 0.5) * (0.25 + radius * 0.05)

    positions[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.7
    positions[i * 3 + 1] = (Math.random() - 0.5) * (0.55 + (1 - t) * 2.3)
    positions[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.7

    scales[i] = 0.35 + Math.random() * 0.9
    mixes[i] = clamp(t * 0.9 + (Math.random() - 0.5) * 0.2, 0, 1)
  }

  const particleGeo = new THREE.BufferGeometry()
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
  particleGeo.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1))

  const particleMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aMix;
      uniform float uTime, uSize, uPixelRatio, uDisperse, uMouseOn;
      uniform vec2 uMouse;
      uniform vec3 uColorA, uColorB;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        float r = length(p.xz);

        // slow differential rotation — inner particles turn faster
        float a = uTime * 0.035 + r * 0.012;
        float c = cos(a), s = sin(a);
        p.xz = mat2(c, -s, s, c) * p.xz;

        // gentle vertical breathing
        p.y += sin(r * 1.1 - uTime * 0.7 + a) * 0.22;

        // scroll opens the field up
        p += normalize(p + vec3(0.0001)) * uDisperse * 2.6;

        // pointer pushes nearby particles aside
        vec2 d = p.xy - uMouse;
        float force = exp(-dot(d, d) * 0.5) * uMouseOn;
        p.xy += normalize(d + vec2(0.0001)) * force * 0.9;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;

        float twinkle = 0.72 + 0.28 * sin(uTime * 1.7 + aScale * 41.0);
        gl_PointSize = uSize * aScale * uPixelRatio * twinkle * (11.0 / max(-mv.z, 0.001));
        gl_PointSize = clamp(gl_PointSize, 0.0, 15.0 * uPixelRatio);

        vColor = mix(uColorA, uColorB, aMix);
        vAlpha = (0.3 + 0.7 * aScale) * twinkle;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float a = smoothstep(0.5, 0.06, d);
        a *= a;
        gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
      }
    `,
  })

  const particles = new THREE.Points(particleGeo, particleMat)
  root.add(particles)

  // -- 2. morphing wireframe core -----------------------------------------
  const coreUniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0.75 },
    uColor: { value: palette.core },
    uOpacity: { value: 0.55 },
  }

  const coreMat = new THREE.ShaderMaterial({
    uniforms: coreUniforms,
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime, uMorph;
      varying float vNoise;

      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
      }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }

      void main() {
        vec3 p = position;
        float n1 = noise(p * 1.5 + uTime * 0.22);
        float n2 = noise(p * 3.1 - uTime * 0.16);
        float disp = ((n1 - 0.5) * 0.62 + (n2 - 0.5) * 0.24) * uMorph;
        p += normal * disp;
        vNoise = n1;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vNoise;
      void main() {
        gl_FragColor = vec4(uColor * (0.55 + vNoise * 0.85), uOpacity);
      }
    `,
  })

  const coreGroup = new THREE.Group()
  root.add(coreGroup)

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 4), coreMat)
  coreGroup.add(core)

  // a faint inner mass gives the wireframe something to sit against
  const innerMat = new THREE.MeshBasicMaterial({
    color: palette.a,
    transparent: true,
    opacity: 0.045,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(1.28, 2), innerMat)
  coreGroup.add(inner)

  // -- 3. orbiting rings ---------------------------------------------------
  const ringSpecs = [
    { r: 2.5, rot: [0.35, 0.15, 0.1], speed: 0.13, color: 'ring' },
    { r: 3.35, rot: [1.12, 0.45, -0.32], speed: -0.085, color: 'b' },
    { r: 4.15, rot: [0.72, -0.55, 0.48], speed: 0.055, color: 'ring' },
  ]
  const rings = ringSpecs.map((spec) => {
    const mat = new THREE.MeshBasicMaterial({
      color: palette[spec.color],
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(spec.r, 0.007, 3, 200), mat)
    mesh.rotation.set(...spec.rot)
    coreGroup.add(mesh)
    return { mesh, mat, speed: spec.speed, base: 0.32 }
  })

  // -- 4. pointer glow -----------------------------------------------------
  let glow = null
  if (finePointer && !reduced) {
    const glowCanvas = document.createElement('canvas')
    glowCanvas.width = glowCanvas.height = 128
    const ctx = glowCanvas.getContext('2d')
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(255,255,255,0.85)')
    gradient.addColorStop(0.25, 'rgba(255,255,255,0.22)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)

    const glowTex = new THREE.CanvasTexture(glowCanvas)
    glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: palette.a,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    glow.scale.setScalar(2.6)
    glow.visible = false
    scene.add(glow)
  }

  // -- 5. click ripples ----------------------------------------------------
  const ripples = []
  function spawnRipple(worldPos) {
    if (reduced || ripples.length > 6) return
    const mat = new THREE.MeshBasicMaterial({
      color: palette.core,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 72), mat)
    mesh.position.copy(worldPos)
    scene.add(mesh)
    ripples.push({ mesh, mat, life: 0 })
  }

  // -- interaction state ---------------------------------------------------
  const pointer = new THREE.Vector2(0, 0) // NDC
  const pointerWorld = new THREE.Vector3()
  let mouseOnTarget = 0
  let scrollProgress = 0
  let lastScrollProgress = -1
  let baseCoreY = 0
  let baseCoreScale = 1
  let opacityFactor = 1
  let running = true
  let frameId = 0

  function unprojectToPlane(target) {
    const v = new THREE.Vector3(pointer.x, pointer.y, 0.5).unproject(camera)
    const dir = v.sub(camera.position).normalize()
    const distance = -camera.position.z / dir.z
    return target.copy(camera.position).add(dir.multiplyScalar(distance))
  }

  function onPointerMove(e) {
    if (reduced) return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    mouseOnTarget = 1
    if (glow) {
      unprojectToPlane(pointerWorld)
      glow.position.copy(pointerWorld)
      glow.visible = true
    }
  }

  function onPointerLeave() {
    mouseOnTarget = 0
    if (glow) glow.visible = false
  }

  function onPointerDown(e) {
    if (e.target && e.target.closest('a, button')) return
    if (reduced) return
    unprojectToPlane(pointerWorld)
    spawnRipple(pointerWorld.clone())
  }

  function onScroll() {
    const max = window.innerHeight * 1.15 || 1
    scrollProgress = clamp(window.scrollY / max, 0, 1)
    // let the 3D recede once the visitor is reading sections
    canvas.style.opacity = ((1 - scrollProgress * 0.82) * opacityFactor).toFixed(3)
    if (Math.abs(scrollProgress - lastScrollProgress) > 0.001) lastScrollProgress = scrollProgress
  }

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    uniforms.uPixelRatio.value = renderer.getPixelRatio()

    // keep the core sitting in the hero's right-hand negative space on desktop;
    // on phones it moves up out of the headline and dims so copy stays legible
    coreGroup.position.x = w > 900 ? 3.1 : w > 640 ? 1.4 : 0
    baseCoreY = w < 640 ? 2.4 : w > 900 ? 0.35 : 0
    coreGroup.position.y = baseCoreY
    baseCoreScale = w < 640 ? 0.6 : 1
    coreGroup.scale.setScalar(baseCoreScale)
    opacityFactor = w < 640 ? 0.55 : 1
  }

  // -- theme ---------------------------------------------------------------
  function setTheme(theme) {
    const cs = getComputedStyle(document.documentElement)
    const read = (name, fallback) => (cs.getPropertyValue(name).trim() || fallback)
    palette.a.set(read('--a1', '#e8794b'))
    palette.b.set(read('--a2', '#7d8cff'))
    palette.core.set(read('--a3', '#ffb08c'))
    palette.ring.set(read('--a1', '#e8794b'))

    const light = theme === 'light'
    const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending
    particleMat.blending = blending
    coreMat.blending = blending
    innerMat.blending = blending
    rings.forEach(({ mat }) => { mat.blending = blending })
    ripples.forEach(({ mat }) => { mat.blending = blending })
    if (glow) {
      glow.material.blending = blending
      glow.material.opacity = light ? 0.28 : 0.5
    }
    particleMat.needsUpdate = true
    coreMat.needsUpdate = true
    innerMat.needsUpdate = true
    rings.forEach(({ mat }) => { mat.needsUpdate = true })

    uniforms.uOpacity.value = light ? 0.75 : 1
    coreUniforms.uOpacity.value = light ? 0.34 : 0.55
    rings.forEach((r) => { r.base = light ? 0.22 : 0.32; r.mat.opacity = r.base })
    innerMat.opacity = light ? 0.03 : 0.045
  }

  // -- loop ----------------------------------------------------------------
  const clock = new THREE.Clock()

  function tick() {
    if (!running) return
    frameId = requestAnimationFrame(tick)

    const dt = Math.min(clock.getDelta(), 0.05)
    if (!reduced) uniforms.uTime.value += dt
    coreUniforms.uTime.value = uniforms.uTime.value

    // eased scroll + pointer response
    uniforms.uDisperse.value += (scrollProgress * 0.55 - uniforms.uDisperse.value) * 0.05
    coreUniforms.uMorph.value += (0.7 + scrollProgress * 0.85 - coreUniforms.uMorph.value) * 0.05
    uniforms.uMouseOn.value += (mouseOnTarget - uniforms.uMouseOn.value) * 0.06

    // particle-space pointer position (root is slightly rotated)
    unprojectToPlane(pointerWorld)
    const localMouse = root.worldToLocal(pointerWorld.clone())
    uniforms.uMouse.value.set(localMouse.x, localMouse.y)

    // camera parallax
    const targetX = reduced ? 0 : pointer.x * 1.15
    const targetY = reduced ? 0 : -pointer.y * 0.75
    const targetZ = 12 - scrollProgress * 3.2
    camera.position.x += (targetX - camera.position.x) * 0.045
    camera.position.y += (targetY - camera.position.y) * 0.045
    camera.position.z += (targetZ - camera.position.z) * 0.05
    camera.lookAt(0, 0, 0)

    root.rotation.y += ((reduced ? 0 : pointer.x * 0.11) - root.rotation.y) * 0.04
    root.rotation.x += ((reduced ? 0 : pointer.y * 0.07) - root.rotation.x) * 0.04

    // the core drifts up and contracts as the reader moves past the hero
    const coreTargetY = baseCoreY + scrollProgress * 2.4
    coreGroup.position.y += (coreTargetY - coreGroup.position.y) * 0.05
    const targetScale = baseCoreScale * (1 - scrollProgress * 0.42)
    coreGroup.scale.setScalar(coreGroup.scale.x + (targetScale - coreGroup.scale.x) * 0.05)

    core.rotation.y += dt * (0.14 + scrollProgress * 0.22)
    core.rotation.x += dt * 0.06
    rings.forEach((r, i) => {
      r.mesh.rotation.z += dt * r.speed
      r.mat.opacity = r.base * (0.75 + 0.25 * Math.sin(uniforms.uTime.value * 0.9 + i))
    })

    // ripples expand and dissolve
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]
      rp.life += dt
      const p = rp.life / 1.1
      if (p >= 1) {
        scene.remove(rp.mesh)
        rp.mesh.geometry.dispose()
        rp.mat.dispose()
        ripples.splice(i, 1)
        continue
      }
      rp.mesh.scale.setScalar(0.25 + p * 4.2)
      rp.mat.opacity = 0.55 * (1 - p) * (1 - p)
      rp.mesh.lookAt(camera.position)
    }

    renderer.render(scene, camera)
  }

  window.addEventListener('resize', resize, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave)
  window.addEventListener('blur', onPointerLeave)

  resize()
  onScroll()
  setTheme(document.documentElement.dataset.theme || 'dark')
  tick()

  return {
    setTheme,
    destroy() {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
      renderer.dispose()
    },
  }
}
