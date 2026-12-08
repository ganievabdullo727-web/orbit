import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

(() => {
    const glass = document.querySelector('nav.glass')
    if (!glass) return

    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const surface = document.createElement('span')
    surface.className = 'liquid-surface'
    surface.setAttribute('aria-hidden', 'true')

    const grip = document.createElement('button')
    grip.type = 'button'
    grip.className = 'liquid-grip'
    grip.setAttribute('aria-label', 'Переместить панель: стрелки. Вернуть на место: Home.')
    grip.title = 'Потяни панель. Двойной щелчок — вернуть на место.'
    grip.innerHTML = '<svg width="14" height="17" viewBox="0 0 14 17" aria-hidden="true"><path d="M4 3h.01M10 3h.01M4 8.5h.01M10 8.5h.01M4 14h.01M10 14h.01" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>'

    glass.prepend(surface, grip)
    glass.classList.add('liquid-drag')

    let x = 0, y = 0, targetX = 0, targetY = 0
    let vx = 0, vy = 0, water = 0, frame = 0, last = 0
    let pointer = null, startX = 0, startY = 0, fromX = 0, fromY = 0
    let moved = false

    const clamp = (n, min, max) => Math.min(Math.max(n, min), max)

    function limit(nextX, nextY) {
      const rect = glass.getBoundingClientRect()
      const left = rect.left - x
      const top = rect.top - y
      const maxX = innerWidth - rect.width - left - 8
      const maxY = innerHeight - rect.height - top - 8
      return [
        clamp(nextX, Math.min(8 - left, maxX), maxX),
        clamp(nextY, Math.min(8 - top, maxY), maxY)
      ]
    }

    function paint() {
      glass.style.setProperty('--drag-x', x + 'px')
      glass.style.setProperty('--drag-y', y + 'px')
      glass.style.setProperty('--water', water)
      glass.style.setProperty('--squash', clamp((Math.abs(vx) - Math.abs(vy)) / 5000, -.10, .10))
    }

    function render(time) {
      const dt = Math.min((time - (last || time - 16)) / 1000, .024)
      last = time

      if (still.matches) {
        x = targetX; y = targetY
        vx = 0; vy = 0; water = 0
      } else {
        vx += ((targetX - x) * 260 - vx * 25) * dt
        vy += ((targetY - y) * 260 - vy * 25) * dt
        x += vx * dt
        y += vy * dt
        const shine = pointer !== null
          ? clamp(.18 + Math.hypot(vx, vy) / 1150, .18, .88)
          : clamp(Math.hypot(vx, vy) / 1150, 0, .56)
        water += (shine - water) * Math.min(1, dt * 11)
      }

      paint()

      if (Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(vx) + Math.abs(vy) < .2 &&
          pointer === null && water < .01) {
        x = targetX; y = targetY; water = 0
        paint()
        frame = 0
        last = 0
        return
      }

      frame = requestAnimationFrame(render)
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(render)
    }

    function lightAt(event) {
      const rect = glass.getBoundingClientRect()
      const px = clamp(event.clientX - rect.left, 0, rect.width)
      const py = clamp(event.clientY - rect.top, 0, rect.height)
      glass.style.setProperty('--wet-x', px / rect.width * 100 + '%')
      glass.style.setProperty('--wet-y', py / rect.height * 100 + '%')
      return [px, py]
    }

    function ripple(px, py, strong = false) {
      if (still.matches) return
      const wave = document.createElement('span')
      wave.className = 'liquid-wave'
      wave.style.left = px + 'px'
      wave.style.top = py + 'px'
      surface.append(wave)
      const animation = wave.animate([
        { transform: 'scale(.4)', opacity: strong ? .9 : .6 },
        { transform: 'scale(3)', opacity: .48, offset: .30 },
        { transform: 'scale(10, 5)', opacity: 0 }
      ], { duration: strong ? 780 : 620, easing: 'cubic-bezier(.15,.60,.32,1)' })
      animation.onfinish = () => wave.remove()
      animation.oncancel = () => wave.remove()
    }

    glass.addEventListener('pointerdown', event => {
      if (event.button !== 0 || pointer !== null || event.target.closest('button[data-id]')) return
      pointer = event.pointerId
      startX = event.clientX; startY = event.clientY
      fromX = x; fromY = y
      moved = false
      targetX = x; targetY = y
      vx = 0; vy = 0
      glass.setPointerCapture(pointer)
      glass.classList.add('is-dragging')
      ripple(...lightAt(event))
      wake()
    })

    glass.addEventListener('pointermove', event => {
      if (pointer !== event.pointerId) return
      const dx = event.clientX - startX
      const dy = event.clientY - startY
      if (Math.hypot(dx, dy) > 8) moved = true
      ;[targetX, targetY] = limit(fromX + dx, fromY + dy)
      lightAt(event)
    })

    function release(event) {
      if (pointer !== event.pointerId) return
      const id = pointer
      pointer = null
      glass.classList.remove('is-dragging')
      if (glass.hasPointerCapture(id)) glass.releasePointerCapture(id)
      if (event.type === 'pointerup' && moved) ripple(...lightAt(event), true)
      wake()
    }

    glass.addEventListener('pointerup', release)
    glass.addEventListener('pointercancel', release)
    glass.addEventListener('lostpointercapture', release)

    glass.querySelectorAll('button[data-id]').forEach(button => {
      button.addEventListener('click', () => {
        const rect = button.getBoundingClientRect()
        ripple(...lightAt({ clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 }))
      })
    })

    function reset() {
      targetX = 0; targetY = 0
      wake()
    }

    grip.addEventListener('dblclick', reset)
    grip.addEventListener('keydown', event => {
      const shifts = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }
      if (event.key === 'Home') { event.preventDefault(); reset(); return }
      const delta = shifts[event.key]
      if (!delta) return
      event.preventDefault()
      ;[targetX, targetY] = limit(targetX + delta[0], targetY + delta[1])
      wake()
    })

    window.addEventListener('resize', () => {
      if (!targetX && !targetY) return
      ;[targetX, targetY] = limit(targetX, targetY)
      wake()
    })
  })();

const art = document.querySelector('.art')
const stage = document.querySelector('#stage')
const status = document.querySelector('#viewer-status')
const root = document.querySelector('.scene')
const title = document.querySelector('#name')
const label = document.querySelector('#number')
const description = document.querySelector('#description')
const buttons = [...document.querySelectorAll('button[data-id]')]
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

const { bodies, order:catalogOrder, solarTexture, plutoTexture } = window.orbitSolar
const knownTextures = {
  earth:'https://cdn.jsdelivr.net/gh/Depal-Jakub/orbital-bloom@main/public/assets/earth-day-2048.jpg',
  saturn:'https://cdn.jsdelivr.net/gh/Sanghel/solar-system-3d@develop/public/textures/saturn.jpg',
  jupiter:'https://cdn.jsdelivr.net/gh/Sanghel/solar-system-3d@develop/public/textures/jupiter.jpg',
  mars:'https://cdn.jsdelivr.net/gh/Sanghel/solar-system-3d@develop/public/textures/mars.jpg',
}
const planets = Object.fromEntries(catalogOrder.map(id => {
  const b = bodies[id]
  const source = knownTextures[id] || (id === 'pluto' ? plutoTexture : solarTexture(b.texture))
  return [id, [b.number,b.title,b.description,source,b.squash,b.rotate,b.tilt]]
}))

const bodyPicker = document.querySelector('#body-jump')
bodyPicker.innerHTML = catalogOrder.map(id=>'<option value="'+id+'">'+bodies[id].title+'</option>').join('')

function positionDock(id) {
  const at = catalogOrder.indexOf(id)
  const first = Math.max(0, Math.min(catalogOrder.length-4, at-1))
  const shown = catalogOrder.slice(first,first+4)
  buttons.forEach(button => { button.hidden = !shown.includes(button.dataset.id) })
  bodyPicker.value = id
}

async function launch() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.08
  stage.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(43, 1, 0.08, 80)
  const controls = new OrbitControls(camera, stage)
  controls.enableDamping = true
  controls.dampingFactor = 0.085
  controls.enablePan = false
  controls.rotateSpeed = 0.70
  controls.zoomSpeed = 0.70
  stage.addEventListener('wheel', event => {
    if (!event.altKey) event.stopImmediatePropagation()
  }, { capture: true, passive: true })
  controls.minDistance = 2.90
  controls.maxDistance = 18
  controls.minPolarAngle = 0.025
  controls.maxPolarAngle = Math.PI - 0.025

  const sunlight = new THREE.DirectionalLight(0xfff7ed, 3.05)
  sunlight.position.set(-4.0, 3.2, 4.1)
  scene.add(sunlight, new THREE.AmbientLight(0xaab9df, 0.11))

  const geometry = new THREE.SphereGeometry(1, 144, 96)
  const textureLoader = new THREE.TextureLoader()
  async function texture(source) {
    const map = await textureLoader.loadAsync(source)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy())
    return map
  }

  const sunDirection = sunlight.position.clone().normalize()
  const ringInner = 1.16
  const ringOuter = 2.28

  let earthClouds = null
  const cloudDrift = { value: 0 }

  function addEarthNight(material, cityMap, cloudMap) {
    material.onBeforeCompile = shader => {
      shader.uniforms.cityMap = { value: cityMap }
      shader.uniforms.cloudShadowMap = { value: cloudMap }
      shader.uniforms.earthSun = { value: sunDirection }
      shader.uniforms.cloudOffset = cloudDrift

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 earthWorld;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nearthWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;')

      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', [
          '#include <common>',
          'varying vec3 earthWorld;',
          'uniform sampler2D cityMap;',
          'uniform sampler2D cloudShadowMap;',
          'uniform vec3 earthSun;',
          'uniform float cloudOffset;'
        ].join('\n'))
        .replace('#include <emissivemap_fragment>', [
          '#include <emissivemap_fragment>',
          'vec3 globeNormal = normalize(earthWorld);',
          'float solarHeight = dot(globeNormal, earthSun);',
          'float darkness = 1.0 - smoothstep(-.20, .02, solarHeight);',
          'float city = texture2D(cityMap, vMapUv).r;',
          'float groundCloud = texture2D(cloudShadowMap, vec2(fract(vMapUv.x + cloudOffset), vMapUv.y)).r;',
          'totalEmissiveRadiance += vec3(1.0, .57, .22) * pow(city, .65) * darkness * (1.1 - groundCloud * .78);',
        ].join('\n'))
        .replace('#include <lights_fragment_end>', [
          '#include <lights_fragment_end>',
          'float cloudsAhead = texture2D(cloudShadowMap, vec2(fract(vMapUv.x + cloudOffset + .006), vMapUv.y + .003)).r;',
          'reflectedLight.directDiffuse *= 1.0 - cloudsAhead * .24;',
          'reflectedLight.directSpecular *= 1.0 - cloudsAhead * .36;',
          'vec3 seaPixel = texture2D(map, vMapUv).rgb;',
          'float maritime = smoothstep(.007,.045,seaPixel.b-max(seaPixel.r,seaPixel.g));',
          'vec3 earthEye = normalize(cameraPosition-earthWorld);',
          'float seaFlare = pow(max(0.,dot(globeNormal,normalize(earthEye+earthSun))),62.);',
          'reflectedLight.directSpecular += vec3(1.0,.86,.66)*seaFlare*maritime*(1.0-cloudsAhead*.7)*.32;'
        ].join('\n'))
    }

    material.customProgramCacheKey = () => 'earth-sunrise-night-lights'
  }

  function cloudShell(cloudMap, flattening, rotation) {
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        cloudTexture: { value: cloudMap },
        earthSun: { value: sunDirection }
      },
      vertexShader: [
        'varying vec2 globeUV;',
        'varying vec3 globeWorld;',
        'void main() {',
        '  globeUV = uv;',
        '  globeWorld = (modelMatrix * vec4(position, 1.0)).xyz;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 globeUV;',
        'varying vec3 globeWorld;',
        'uniform sampler2D cloudTexture;',
        'uniform vec3 earthSun;',
        'void main() {',
        '  float rawCloud = texture2D(cloudTexture, globeUV).r;',
        '  float cover = smoothstep(.03, .85, rawCloud);',
        '  float sun = dot(normalize(globeWorld), earthSun);',
        '  float day = smoothstep(-.19, .70, sun);',
        '  float amber = 1.0 - smoothstep(.10, .42, abs(sun));',
        '  vec3 shade = mix(vec3(.021, .034, .064), vec3(.93, .97, 1.), day);',
        '  shade = mix(shade, vec3(.73, .42, .21), amber * day * .28);',
        '  gl_FragColor = vec4(shade, cover * .86);',
        '  #include <colorspace_fragment>',
        '}'
      ].join('\n')
    })
    const shell = new THREE.Mesh(geometry, material)
    shell.scale.set(1.010, flattening * 1.010, 1.010)
    shell.rotation.y = rotation
    return shell
  }


  function castRingShadow(material, ringMap, axisTilt) {
    const axis = new THREE.Vector3(-Math.sin(axisTilt), Math.cos(axisTilt), 0)
    material.onBeforeCompile = shader => {
      shader.uniforms.orbitRingStrip = { value: ringMap }
      shader.uniforms.orbitRingNormal = { value: axis }
      shader.uniforms.orbitSun = { value: sunDirection }

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 orbitWorld;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\norbitWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;')

      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', [
          '#include <common>',
          'varying vec3 orbitWorld;',
          'uniform sampler2D orbitRingStrip;',
          'uniform vec3 orbitRingNormal;',
          'uniform vec3 orbitSun;',
          'float ringTransmission() {',
          '  float d = dot(orbitSun, orbitRingNormal);',
          '  if (abs(d) < .003) return 1.;',
          '  float t = -dot(orbitWorld, orbitRingNormal) / d;',
          '  if (t <= 0.) return 1.;',
          '  vec3 crossing = orbitWorld + t * orbitSun;',
          '  float radius = length(crossing);',
          '  float u = (radius - 1.16) / 1.12;',
          '  if (u <= 0. || u >= 1.) return 1.;',
          '  float soft = max(fwidth(u), 0.0015);',
          '  float central = texture2D(orbitRingStrip, vec2(u, .5)).a;',
          '  float edges = texture2D(orbitRingStrip, vec2(u - soft, .5)).a + texture2D(orbitRingStrip, vec2(u + soft, .5)).a;',
          '  return 1. - clamp((central * .5 + edges * .25) * 1.10, 0., .84);',
          '}'
        ].join('\n'))
        .replace('#include <lights_fragment_end>', [
          '#include <lights_fragment_end>',
          'float ringLight = ringTransmission();',
          'reflectedLight.directDiffuse *= ringLight;',
          'reflectedLight.directSpecular *= ringLight;'
        ].join('\n'))
    }

    material.customProgramCacheKey = () => 'saturn-ring-shadow'
  }

  // Тонкая прозрачная оболочка сильнее рассеивает свет у края диска.
  function atmosphere(id, flattening) {
    const tint = { venus:'#e8af6d',uranus:'#83e5e8',neptune:'#688cff',earth: '#6aaeff', mars: '#df965e', jupiter: '#d9c1a8', saturn: '#e3c794' }[id]
    const depth = { venus:.028,uranus:.016,neptune:.018,earth: .021, mars: .018, jupiter: .009, saturn: .008 }[id]
    const density = { venus:.30,uranus:.21,neptune:.24,earth: .39, mars: .23, jupiter: .16, saturn: .13 }[id]

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        glowTint: { value: new THREE.Color(tint) },
        density: { value: density },
        sunlightDirection: { value: sunDirection }
      },
      vertexShader: [
        'varying vec3 localNormal;',
        'varying vec3 eyeRay;',
        'void main() {',
        '  vec4 viewPoint = modelViewMatrix * vec4(position, 1.0);',
        '  localNormal = normalize(normalMatrix * normal);',
        '  eyeRay = -viewPoint.xyz;',
        '  gl_Position = projectionMatrix * viewPoint;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec3 localNormal;',
        'varying vec3 eyeRay;',
        'uniform vec3 glowTint;',
        'uniform vec3 sunlightDirection;',
        'uniform float density;',
        'void main() {',
        '  vec3 n = normalize(localNormal);',
        '  vec3 v = normalize(eyeRay);',
        '  vec3 light = normalize((viewMatrix * vec4(sunlightDirection, 0.)).xyz);',
        '  float limb = clamp(dot(n, v), 0., 1.);',
        '  float day = smoothstep(-.16, .74, dot(n, light));',
        '  float haze = pow(1. - limb, 4.2) * smoothstep(0., .15, limb);',
        '  float scattering = .84 + .16 * pow(dot(v, light), 2.);',
        '  float dusk = exp(-18. * abs(dot(n, light) + .045));',
        '  vec3 litAir = mix(glowTint, vec3(.52, .60, .84), dusk * .16);',
        '  float amount = haze * density * (day * scattering + dusk * .12);',
        '  gl_FragColor = vec4(litAir, amount);',
        '  #include <colorspace_fragment>',
        '}'
      ].join('\n')
    })

    const haze = new THREE.Mesh(geometry, material)
    haze.scale.set(1 + depth, flattening * (1 + depth), 1 + depth)
    return haze
  }


  // Из карты поверхности выделяем мелкие детали для света вблизи.
  // Это визуальный bump, а не геодезическая карта высот Марса.
  function makeMarsBump(map) {
    const width = Math.min(map.image.width, 2048)
    const height = Math.round(width * map.image.height / map.image.width)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null

    ctx.drawImage(map.image, 0, 0, width, height)
    const source = ctx.getImageData(0, 0, width, height)
    const output = ctx.createImageData(width, height)
    const values = new Float32Array(width * height)

    for (let i = 0; i < values.length; i++) {
      const k = i * 4
      values[i] = source.data[k] * .24 + source.data[k + 1] * .63 + source.data[k + 2] * .13
    }

    for (let y = 0; y < height; y++) {
      const above = Math.max(0, y - 3) * width
      const below = Math.min(height - 1, y + 3) * width
      const row = y * width

      for (let x = 0; x < width; x++) {
        const i = row + x
        const local = (values[above + x] + values[below + x] +
          values[row + (x + width - 3) % width] + values[row + (x + 3) % width]) * .25
        const heightValue = Math.round(128 + (values[i] - local) * 3.2)
        output.data.set([heightValue, heightValue, heightValue, 255], i * 4)
      }
    }

    ctx.putImageData(output, 0, 0)
    const bump = new THREE.CanvasTexture(canvas)
    bump.wrapS = THREE.RepeatWrapping
    return bump
  }


  const maps = {}
  const groups = {}
  const previewMaps = {}
  const detailMaps = {
    earth: '8k_earth_daymap.jpg',
    mars: '8k_mars.jpg',
    jupiter: '8k_jupiter.jpg',
    saturn: '8k_saturn.jpg'
  }
  let detailVersion = 0
  let sharpMap = null

  async function sharpenPlanet(id) {
    const version = ++detailVersion
    if (sharpMap && sharpMap.id === id) { stage.dataset.texture = sharpMap.map.image.width >= 4096 ? '4k' : 'detail'; return }
    if (sharpMap) {
      maps[sharpMap.id].material.map = previewMaps[sharpMap.id]
      sharpMap.map.dispose()
      sharpMap = null
    }

    if (!detailMaps[id]) return
    const request = 'https://i0.wp.com/cloud.solarsystemscope.com/textures/download/' +
      detailMaps[id] + '?resize=4096,2048&ssl=1'

    try {
      const map = await texture(request)
      if (version !== detailVersion) { map.dispose(); return }
      maps[id].material.map = map
      sharpMap = { id, map }
      stage.dataset.texture = map.image.width >= 4096 ? '4k' : 'detail'
      document.querySelector('#texture-info').hidden = true
    } catch {
      if (version === detailVersion) stage.dataset.texture = 'standard'
    }
  }



  function glowOfSun() {
    const graphic = document.createElement('canvas')
    graphic.width = graphic.height = 256
    const g = graphic.getContext('2d')
    const gradient = g.createRadialGradient(128,128,45,128,128,124)
    gradient.addColorStop(0,'#fff0c9e6')
    gradient.addColorStop(.45,'#ffb34057')
    gradient.addColorStop(.74,'#f4812719')
    gradient.addColorStop(1,'#ffac3800')
    g.fillStyle=gradient
    g.fillRect(0,0,256,256)
    const map=new THREE.CanvasTexture(graphic)
    map.colorSpace=THREE.SRGBColorSpace
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({
      map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false
    }))
    sprite.scale.set(3.12,3.12,1)
    return sprite
  }

  function alternateTexture(id) {
    const canvas=document.createElement('canvas')
    canvas.width=512
    canvas.height=256
    const context=canvas.getContext('2d')
    const base=new THREE.Color(bodies[id].color)
    const pixel=context.createImageData(canvas.width,canvas.height)
    const gas=['sun','jupiter','saturn','uranus','neptune','venus'].includes(id)

    for(let y=0;y<canvas.height;y++) {
      for(let x=0;x<canvas.width;x++) {
        const i=(x+y*canvas.width)*4
        const a=x/canvas.width*Math.PI*2
        const b=y/canvas.height*Math.PI
        const detail=Math.sin(9*b+Math.sin(14*a)*.34)+Math.cos(19*b+Math.sin(12*a)*.71)*.45
        const rough=Math.sin(24*a+29*b)*Math.sin(31*b-13*a)*.38
        const value=.76+(gas?detail:rough)*.12
        const triplet=base.clone().multiplyScalar(value).convertLinearToSRGB()
        pixel.data[i]=triplet.r*255
        pixel.data[i+1]=triplet.g*255
        pixel.data[i+2]=triplet.b*255
        pixel.data[i+3]=255
      }
    }

    context.putImageData(pixel,0,0)
    const texture=new THREE.CanvasTexture(canvas)
    texture.colorSpace=THREE.SRGBColorSpace
    texture.userData.illustration=true
    return texture
  }


  async function loadPlanet(id) {
    const [, , , source, flattening, longitude, tilt] = planets[id]
    const map = await texture(source).catch(() => {
      if (id === 'earth') {
        return texture('https://raw.githubusercontent.com/Depal-Jakub/orbital-bloom/main/public/assets/earth-day-2048.jpg').catch(() => alternateTexture(id))
      }
      return alternateTexture(id)
    })
    const group = new THREE.Group()
    group.rotation.z = THREE.MathUtils.degToRad(tilt)
    const material = id === 'sun'
      ? new THREE.MeshBasicMaterial({ map, toneMapped:false })
      : new THREE.MeshStandardMaterial({ map, roughness:1, metalness:0 })

    if (id === 'earth') {
      const [cityMap, cloudMap] = await Promise.all([
        texture('https://cdn.jsdelivr.net/gh/Depal-Jakub/orbital-bloom@main/public/assets/earth-night-2048.jpg').catch(() => texture('https://raw.githubusercontent.com/Depal-Jakub/orbital-bloom/main/public/assets/earth-night-2048.jpg')),
        texture('https://cdn.jsdelivr.net/gh/Depal-Jakub/orbital-bloom@main/public/assets/earth-clouds-2048.jpg').catch(() => texture('https://raw.githubusercontent.com/Depal-Jakub/orbital-bloom/main/public/assets/earth-clouds-2048.jpg'))
      ])
      addEarthNight(material, cityMap, cloudMap)
      earthClouds = cloudShell(cloudMap, flattening, longitude)
      group.add(earthClouds)
    }

    if (bodies[id].relief > 0) {
      material.bumpMap = makeMarsBump(map)
      material.bumpScale = bodies[id].relief
    }

    const surface = new THREE.Mesh(geometry, material)
    surface.rotation.y = longitude
    surface.scale.y = flattening
    group.add(surface)
    if (id === 'sun') group.add(glowOfSun())
    else if (['earth','mars','venus','jupiter','saturn','uranus','neptune'].includes(id)) group.add(atmosphere(id, flattening))

    if (id === 'saturn') {
      const ringMap = await texture('https://cdn.jsdelivr.net/gh/RTF22/Orrery@master/public/textures/saturn/ring.png').catch(() => texture('https://raw.githubusercontent.com/RTF22/Orrery/master/public/textures/saturn/ring.png'))
      castRingShadow(material, ringMap, group.rotation.z)
      const ringGeometry = new THREE.RingGeometry(ringInner, ringOuter, 360, 1)
      ringGeometry.rotateX(-Math.PI / 2)
      const ringMaterial = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        uniforms: {
          strip: { value: ringMap },
          lightDirection: { value: sunDirection },
          ringAxis: { value: new THREE.Vector3(-Math.sin(group.rotation.z), Math.cos(group.rotation.z), 0) },
        },
        vertexShader: [
          'varying vec3 worldPoint;',
          'varying float radius;',
          'void main() {',
          '  radius = length(position.xz);',
          '  worldPoint = (modelMatrix * vec4(position, 1.0)).xyz;',
          '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
          '}',
        ].join('\n'),
        fragmentShader: [
          'uniform sampler2D strip;',
          'uniform vec3 lightDirection;',
          'uniform vec3 ringAxis;',
          'float metric(vec3 a, vec3 b) {',
          '  return dot(a, b) + .234568 * dot(a, ringAxis) * dot(b, ringAxis);',
          '}',
          'varying vec3 worldPoint;',
          'varying float radius;',
          'void main() {',
          '  float u = (radius - 1.16) / 1.12;',
          '  float footprint = max(.00046, fwidth(u));',
          '  vec4 material = texture2D(strip, vec2(u, .5)) * .62;',
          '  material += texture2D(strip, vec2(clamp(u - footprint, 0., 1.), .5)) * .19;',
          '  material += texture2D(strip, vec2(clamp(u + footprint, 0., 1.), .5)) * .19;',
          '  float t = max(0., -metric(worldPoint, lightDirection) / metric(lightDirection, lightDirection));',
          '  vec3 closest = worldPoint + t * lightDirection;',
          '  float shadow = smoothstep(.977, 1.025, sqrt(metric(closest, closest)));',
          '  vec3 eye = normalize(cameraPosition - worldPoint);',
          '  float incidence = max(.045, abs(dot(ringAxis, lightDirection)));',
          '  float emergence = max(.065, abs(dot(ringAxis, eye)));',
          '  float phase = dot(eye, lightDirection);',
          '  float backscatter = .76 + .24 * pow(max(0., phase), 2.);',
          '  float ringIllumination = (.28 + .82 * incidence / (incidence + emergence)) * backscatter;',
          '  material.a *= 1. - .15 * emergence;',
          '  if (material.a < 0.025) discard;',
          '  gl_FragColor = vec4(material.rgb * ringIllumination * mix(0.10, 1.24, shadow), material.a);',
          '  #include <colorspace_fragment>',
          '}',
        ].join('\n')
      })
      ringMaterial.forceSinglePass = true
      group.add(new THREE.Mesh(ringGeometry, ringMaterial))
    }

    previewMaps[id] = map
    maps[id] = surface
    groups[id] = group
    scene.add(group)
    group.visible = false
    return group
  }

  let current = 'saturn'
  let loaded = false
  function distance() {
    const radius = current === 'saturn' ? 2.28 : current === 'sun' ? 1.35 : 1.0
    const vertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    return Math.max(current === 'saturn' ? 5.5 : 3.65, radius * 1.18 / (vertical * Math.min(1.45, camera.aspect)))
  }

  function reset() {
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = true
    const d = distance()
    camera.position.set(0.10 * d, (current === 'saturn' ? 0.32 : 0.12) * d, d)
    controls.target.set(0, 0, 0)
    controls.update()
  }

  let stageWasVisible = false
  function resize() {
    if (stage.clientWidth < 2 || stage.clientHeight < 2) { stageWasVisible = false; return }
    const width = Math.max(1, stage.clientWidth)
    const height = Math.max(1, stage.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    if (innerWidth > 800 && !document.body.classList.contains('is-observing')) {
      camera.setViewOffset(width, height, Math.round(-width * .141), 0, width, height)
    } else {
      camera.clearViewOffset()
    }
    camera.updateProjectionMatrix()
    if (!loaded || !stageWasVisible) reset()
    stageWasVisible = true
  }

  resize()
  new ResizeObserver(resize).observe(stage)
  document.addEventListener('orbit:focus-mode', resize)
  const ids = Object.keys(planets)
  await Promise.allSettled(ids.map(loadPlanet))
  if (!groups[current]) current = ids.find(id => groups[id])
  if (!current) throw new Error('Не загрузилась ни одна карта планеты')


  let flight = null
  let queuedPlanet = null

  const numberFormat = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1})
  const facts = Object.fromEntries(catalogOrder.map(id => {
    const b = bodies[id]
    const distance = id === 'moon' ? '384 тыс. км от Земли' : b.distance ? numberFormat.format(b.distance)+' млн км' : 'Центр системы'
    return [id,[b.category,numberFormat.format(b.diameter)+' км',distance,b.description]]
  }))
  const order = Object.fromEntries(catalogOrder.map((id,i)=>[id,i]))
  const colors = Object.fromEntries(catalogOrder.map(id=>[id,bodies[id].color]))
  const starsLayer = document.querySelector('.stars')
  const panel = document.querySelector('nav.glass')
  const info = document.querySelector('.info')

  const flare = document.createElement('div')
  flare.setAttribute('aria-hidden', 'true')
  Object.assign(flare.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '1',
    pointerEvents: 'none',
    opacity: '0',
    mixBlendMode: 'screen'
  })
  stage.append(flare)

  const easeOut = t => 1 - (1 - t) ** 3
  const easeInOut = t => t * t * (3 - 2 * t)
  const mix = (a, b, t) => a + (b - a) * t

  function showPlanet(id) {
    current = id
    stage.dataset.texture = detailMaps[id] ? 'loading' : 'standard'
    if (detailMaps[id] || sharpMap) sharpenPlanet(id)
    document.querySelector('#texture-info').hidden = !previewMaps[id]?.userData.illustration
    positionDock(id)
    sunlight.position.set(...(id === 'earth' ? [-5.8, 2.0, 1.45] : [-4.0, 3.2, 4.1]))
    sunDirection.copy(sunlight.position).normalize()
    root.dataset.light = '0'
    controls.minDistance = id === 'saturn' ? 2.90 : id === 'jupiter' ? 2.22 : 1.96
    root.dataset.planet = id

    const [number, name] = planets[id]
    const [type, diameter, sunDistance, detail] = facts[id]
    title.textContent = name
    label.textContent = number + ' / СОЛНЕЧНАЯ СИСТЕМА'
    description.textContent = detail
    document.querySelector('#planet-type').textContent = type
    document.querySelector('#planet-diameter').textContent = diameter
    document.querySelector('#planet-distance').textContent = sunDistance

    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.id === id))
    })
    Object.entries(groups).forEach(([key, group]) => {
      group.visible = key === id
    })
  }

  function setView(theta, phi, radius) {
    const view = new THREE.Spherical(
      radius,
      THREE.MathUtils.clamp(phi, 0.025, Math.PI - 0.025),
      theta
    )
    camera.position.setFromSpherical(view)
    camera.lookAt(controls.target)
  }

  function glassWave(id, direction) {
    const water = document.createElement('span')
    water.setAttribute('aria-hidden', 'true')
    Object.assign(water.style, {
      position: 'absolute',
      inset: '0',
      borderRadius: 'inherit',
      pointerEvents: 'none',
      overflow: 'hidden'
    })

    const streak = document.createElement('span')
    Object.assign(streak.style, {
      position: 'absolute',
      inset: '-24% 0',
      background: 'linear-gradient(105deg, transparent 20%, ' + colors[id] + '80 50%, transparent 80%)',
      filter: 'blur(6px)',
      mixBlendMode: 'screen'
    })
    water.append(streak)
    panel.append(water)

    const wave = streak.animate([
      { transform: 'translateX(' + (-80 * direction) + '%) scaleX(.55)', opacity: 0 },
      { opacity: .8, offset: .38 },
      { transform: 'translateX(' + (80 * direction) + '%) scaleX(1.35)', opacity: 0 }
    ], { duration: 690, easing: 'cubic-bezier(.22,.7,.3,1)' })

    wave.onfinish = () => water.remove()
    wave.oncancel = () => water.remove()
  }

  function select(id) {
    if (flight) {
      queuedPlanet = id
      return
    }

    if (!loaded || reduceMotion.matches) {
      showPlanet(id)
      reset()
      return
    }

    if (id === current) return

    const direction = order[id] >= order[current] ? 1 : -1
    const depart = 410
    const arrive = 760
    let startTime = null
    let destination = null
    let switched = false

    flight = { id }
    controls.enabled = false
    controls.enableDamping = false
    controls.update()

    const origin = new THREE.Spherical().setFromVector3(camera.position)
    const far = Math.min(17.5, Math.max(9.8, origin.radius * 1.75))

    flare.style.background = 'radial-gradient(ellipse at 50% 50%, ' + colors[id] + '42, transparent 62%)'
    glassWave(id, direction)

    info.animate([
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-8px)', offset: .32 },
      { opacity: 0, transform: 'translateY(10px)', offset: .43 },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 950, easing: 'ease-in-out' })

    if (starsLayer) {
      starsLayer.animate([
        { transform: 'scale(1) translateX(0)' },
        { transform: 'scale(1.13) translateX(' + (-2.5 * direction) + '%)', offset: .38 },
        { transform: 'scale(1) translateX(0)' }
      ], { duration: depart + arrive, easing: 'ease-in-out' })
    }

    function move(time) {
      if (startTime === null) startTime = time
      const ms = time - startTime

      if (ms < depart) {
        const t = Math.min(1, ms / depart)
        const curve = t * t * (1.12 - .12 * t)
        setView(
          origin.theta + direction * .45 * curve,
          origin.phi + .13 * curve,
          mix(origin.radius, far, curve)
        )
        stage.style.opacity = String(1 - easeInOut(t))
        flare.style.opacity = String(.8 * easeInOut(t))
        requestAnimationFrame(move)
        return
      }

      if (!switched) {
        showPlanet(id)
        const d = distance()
        destination = new THREE.Spherical().setFromVector3(
          new THREE.Vector3(.10 * d, (id === 'saturn' ? .32 : .12) * d, d)
        )
        switched = true
      }

      const t = Math.min(1, (ms - depart) / arrive)
      const curve = easeOut(t)
      const entry = Math.min(17.5, Math.max(10.2, destination.radius * 1.78))

      setView(
        destination.theta - direction * .63 * (1 - curve),
        destination.phi - .15 * (1 - curve),
        mix(entry, destination.radius, curve)
      )

      stage.style.opacity = String(easeInOut(Math.min(1, t * 2)))
      flare.style.opacity = String(.8 * (1 - curve))

      if (t < 1) {
        requestAnimationFrame(move)
        return
      }

      stage.style.opacity = ''
      flare.style.opacity = '0'
      controls.enableDamping = true
      controls.enabled = true
      controls.update()

      flight = null
      const next = queuedPlanet
      queuedPlanet = null
      if (next && next !== current) select(next)
    }

    requestAnimationFrame(move)
  }

  [...bodyPicker.options].forEach(option => { option.disabled = !groups[option.value] })
  buttons.forEach(button => {
    button.disabled = !groups[button.dataset.id]
    button.onclick = () => { cancelMission(); select(button.dataset.id) }
  })

  bodyPicker.addEventListener('change', () => { cancelMission(); select(bodyPicker.value) })

  document.querySelector('#reset').onclick = () => {
    if (!flight) { cancelMission(); reset() }
  }

  stage.addEventListener('keydown', event => {
    if (flight || focusing) return
    const key = event.key
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0'].includes(key)) return
    event.preventDefault()
    if (key === '0') { reset(); return }
    const view = new THREE.Spherical().setFromVector3(camera.position)
    if (key === 'ArrowLeft') view.theta -= 0.16
    if (key === 'ArrowRight') view.theta += 0.16
    if (key === 'ArrowUp') view.phi -= 0.13
    if (key === 'ArrowDown') view.phi += 0.13
    if (key === '-' || key === '+' || key === '=') {
      view.radius = THREE.MathUtils.clamp(view.radius * (key === '-' ? 1.14 : 0.88), controls.minDistance, controls.maxDistance)
    }
    view.makeSafe()
    camera.position.setFromSpherical(view)
    controls.update()
  })

  const spin = document.querySelector('#spin')
  let spinEnabled = !reduceMotion.matches

  function updateSpin() {
    spin.setAttribute('aria-pressed', String(spinEnabled))
  }

  function stepZoom(factor) {
    if (flight) return
    const offset = camera.position.clone().sub(controls.target)
    const radius = THREE.MathUtils.clamp(
      offset.length() * factor,
      controls.minDistance,
      controls.maxDistance
    )
    camera.position.copy(controls.target).add(offset.setLength(radius))
    controls.update()
  }

  document.querySelector('#zoom-in').onclick = () => stepZoom(.84)
  document.querySelector('#zoom-out').onclick = () => stepZoom(1.19)
  spin.onclick = () => {
    spinEnabled = !spinEnabled
    updateSpin()
  }
  reduceMotion.addEventListener('change', event => {
    spinEnabled = !event.matches
    updateSpin()
  })
  updateSpin()

  select(current)
  loaded = true
  art.classList.add('ready')
  status.hidden = true

  // Линза читает уже нарисованный 3D-кадр.
  // Каждый ряд сдвигается на свою величину: кольца и звёзды «ломаются» в стекле.
  function makeLiquidLens() {
    const dock = document.querySelector('nav.glass')
    const sky = document.querySelector('.stars')
    const lens = document.createElement('canvas')
    lens.className = 'glass-optics'
    lens.setAttribute('aria-hidden', 'true')
    const selection = document.createElement('span')
    selection.className = 'glass-selection'
    selection.setAttribute('aria-hidden', 'true')
    dock.prepend(lens, selection)
    dock.classList.add('has-selection')

    const ns = 'http://www.w3.org/2000/svg'
    const liquidSvg = document.createElementNS(ns,'svg')
    liquidSvg.setAttribute('aria-hidden','true')
    const create = name => document.createElementNS(ns,name)
    const defs = create('defs')
    const fill = create('linearGradient')
    fill.id = 'liquid-skin'
    fill.setAttribute('x1','17%')
    fill.setAttribute('y1','3%')
    fill.setAttribute('x2','77%')
    fill.setAttribute('y2','100%')

    for (const [position,color,opacity] of [
      ['0%','#ffffff','.67'],
      ['23%','#dfe6ff','.32'],
      ['56%','#d8cbff','.13'],
      ['87%','#c6e5ff','.26'],
      ['100%','#f3eeff','.41']
    ]) {
      const stop = create('stop')
      stop.setAttribute('offset',position)
      stop.setAttribute('stop-color',color)
      stop.setAttribute('stop-opacity',opacity)
      fill.append(stop)
    }

    defs.append(fill)
    const body = create('path')
    body.setAttribute('fill','url(#liquid-skin)')
    body.setAttribute('stroke','#eef2ff')
    body.setAttribute('stroke-opacity','.56')
    body.setAttribute('stroke-width','.9')

    const rim = create('path')
    rim.setAttribute('fill','none')
    rim.setAttribute('stroke','#ffffff')
    rim.setAttribute('stroke-width','1.25')
    rim.setAttribute('stroke-opacity','.6')
    rim.setAttribute('stroke-linecap','round')

    liquidSvg.append(defs,body,rim)
    selection.append(liquidSvg)

    function liquidContour(w, h, squish, lean) {
      const height = h * squish - 3
      const top = (h - height) / 2
      const bottom = h - top
      const mid = h / 2
      const left = Math.min(height * (.53 + lean * .12),w * .31)
      const right = Math.min(height * (.53 - lean * .12),w * .31)
      const shift = lean * Math.min(w * .12,12)
      const pinch = Math.abs(lean) * 3.3

      liquidSvg.setAttribute('viewBox','0 0 ' + w + ' ' + h)
      body.setAttribute('d',[
        'M',1,mid,
        'C',1,top+4,left*.54,top,left+shift,top,
        'C',w*.44,top+pinch,w*.60,top+pinch,w-right+shift,top,
        'C',w-right*.28,top,w-1,top+6,w-1,mid,
        'C',w-1,bottom-6,w-right*.28,bottom,w-right+shift,bottom,
        'C',w*.60,bottom-pinch,w*.44,bottom-pinch,left+shift,bottom,
        'C',left*.54,bottom,1,bottom-4,1,mid,'Z'
      ].join(' '))
      rim.setAttribute('d',[
        'M',left*.64,top+3.5,
        'Q',w*.35+shift,top-1,w*.66+shift,top+2
      ].join(' '))
    }


    const visibleTabs = () => [...dock.querySelectorAll('button[data-id]:not(:disabled):not([hidden])')]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let drag = null
    let preview = null
    let pending = null
    let ignoreClickUntil = 0
    let waveClear = 0

    const motion = {
      x: 0, width: 0, squash: 1, bias: 0,
      tx: 0, tw: 0, ts: 1, tb: 0,
      vx: 0, vw: 0, vs: 0, vb: 0
    }
    let bubbleFrame = 0
    let bubbleTime = 0

    function drawBubble() {
      const width = Math.min(Math.max(34, motion.width), dock.clientWidth - 10)
      const x = Math.max(5, Math.min(motion.x, dock.clientWidth - width - 5))
      selection.style.width = width + 'px'
      selection.style.transform = 'translate3d(' + x + 'px, 0, 0)'
      selection.style.opacity = '1'
      liquidContour(width, dock.clientHeight - 12, Math.min(1.04, Math.max(.87, motion.squash)), Math.max(-1, Math.min(1, motion.bias)))
    }

    function tickBubble(now) {
      const dt = Math.min(.025, (now - (bubbleTime || now - 16)) / 1000)
      bubbleTime = now
      const spring = drag?.started ? 420 : 214
      const damping = drag?.started ? 34 : 25
      let error = 0

      for (const [key, target, velocity] of [
        ['x','tx','vx'], ['width','tw','vw'], ['squash','ts','vs'], ['bias','tb','vb']
      ]) {
        motion[velocity] += ((motion[target] - motion[key]) * spring - motion[velocity] * damping) * dt
        motion[key] += motion[velocity] * dt
        error += Math.abs(motion[target] - motion[key]) + Math.abs(motion[velocity]) * .04
      }

      if (error > .08) bubbleFrame = requestAnimationFrame(tickBubble)
      else {
        motion.x = motion.tx; motion.width = motion.tw
        motion.squash = motion.ts; motion.bias = motion.tb
        motion.vx = motion.vw = motion.vs = motion.vb = 0
        bubbleFrame = 0; bubbleTime = 0
      }

      drawBubble()
    }

    function morphTo(x, width, squash = 1, bias = 0) {
      motion.tx = x; motion.tw = width
      motion.ts = squash; motion.tb = bias
      if (!motion.width || reduced.matches) {
        motion.x = x; motion.width = width
        motion.squash = squash; motion.bias = bias
        motion.vx = motion.vw = motion.vs = motion.vb = 0
        if (bubbleFrame) cancelAnimationFrame(bubbleFrame)
        bubbleFrame = 0; bubbleTime = 0
        drawBubble()
      } else if (!bubbleFrame) {
        bubbleFrame = requestAnimationFrame(tickBubble)
      }
    }


    function activeTab() {
      return visibleTabs().find(button => button.getAttribute('aria-pressed') === 'true')
    }

    function setCapsule(button) {
      if (!button) return
      morphTo(button.offsetLeft, button.offsetWidth)
    }

    function alignCapsule() {
      if (drag?.started) return
      const active = activeTab()
      if (active === pending) pending = null
      setCapsule(pending || active)
    }

    function center(button) {
      return button.offsetLeft + button.offsetWidth / 2
    }

    function closest(x) {
      return visibleTabs().reduce((a, b) => Math.abs(center(a) - x) <= Math.abs(center(b) - x) ? a : b)
    }

    function previewTab(button) {
      if (preview === button) return
      preview?.removeAttribute('data-liquid-preview')
      preview = button
      preview?.setAttribute('data-liquid-preview', '')
    }

    function shapeCapsule(event) {
      const bounds = dock.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const tabs = visibleTabs()
      if (!tabs.length) return
      const first = tabs[0]
      const last = tabs[tabs.length - 1]
      const cx = THREE.MathUtils.clamp(x, center(first), center(last))
      const goal = closest(cx)

      const start = center(first)
      const end = center(last)
      const total = Math.max(1, end - start)
      const time = performance.now()
      if (!drag) return
      const dt = Math.max(8, Math.min(50, time - drag.lastTime))
      const velocity = (event.clientX - drag.lastX) / dt

      drag.speed = drag.speed * .55 + velocity * .45
      drag.lastX = event.clientX
      drag.lastTime = time

      const between = Math.sin(Math.abs(cx - center(goal)) / Math.max(1, goal.offsetWidth) * Math.PI)
      const stretch = reduced.matches ? 0 : Math.min(.46, Math.abs(drag.speed) * .15 + between * .24)
      const extension = goal.offsetWidth * stretch
      const width = Math.min(goal.offsetWidth + extension, dock.clientWidth - 10)
      const slip = THREE.MathUtils.clamp(drag.speed * 13, -19, 19)
      const left = THREE.MathUtils.clamp(cx - width / 2 + slip, 5, dock.clientWidth - width - 5)

      previewTab(goal)
      const bias = reduced.matches ? 0 : THREE.MathUtils.clamp(drag.speed / 1.25, -1, 1)
      morphTo(left, width, 1 - stretch * .21, bias)
      dock.style.setProperty('--tab-water', Math.max(.24, stretch * 1.7))
      dock.style.setProperty('--tab-focus', ((cx - start) / total * 100) + '%')
    }

    dock.addEventListener('pointerdown', event => {
      const button = event.target.closest('button[data-id]')
      if (!button || button.disabled || event.button !== 0 || drag) return
      drag = {
        pointer: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastTime: performance.now(),
        speed: 0,
        started: false
      }
    })

    window.addEventListener('pointermove', event => {
      if (drag?.pointer !== event.pointerId) return
      if (!drag.started) {
        if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return
        drag.started = true
        dock.setPointerCapture(event.pointerId)
        dock.classList.add('scrubbing')
      }
      shapeCapsule(event)
    }, { passive: true })

    function releaseTab(event, commit) {
      if (drag?.pointer !== event.pointerId) return
      const wasDragging = drag.started
      const winner = preview
      drag = null

      if (!wasDragging) return
      if (dock.hasPointerCapture(event.pointerId)) dock.releasePointerCapture(event.pointerId)
      ignoreClickUntil = performance.now() + 240
      dock.classList.remove('scrubbing')
      previewTab(null)

      if (commit && winner) {
        pending = winner
        setCapsule(winner)
        winner.click()
      } else {
        alignCapsule()
      }

      dock.style.setProperty('--tab-water', '.37')
      clearTimeout(waveClear)
      waveClear = setTimeout(() => dock.style.removeProperty('--tab-water'), 380)
    }

    window.addEventListener('pointerup', event => releaseTab(event, true))
    window.addEventListener('pointercancel', event => releaseTab(event, false))
    dock.addEventListener('lostpointercapture', event => {
      if (event.target === dock) releaseTab(event, false)
    })

    dock.addEventListener('click', event => {
      if (event.detail && performance.now() < ignoreClickUntil) {
        event.preventDefault()
        event.stopImmediatePropagation()
        return
      }
      const button = event.target.closest('button[data-id]')
      if (!button || button.disabled) return
      pending = button === activeTab() ? null : button
      setCapsule(button)
    }, true)

    new MutationObserver(alignCapsule).observe(dock, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-pressed','hidden']
    })
    new ResizeObserver(alignCapsule).observe(dock)
    alignCapsule()


    const context = lens.getContext('2d')
    const sample = document.createElement('canvas')
    const glassFrame = sample.getContext('2d')
    const padding = 20
    let lastFrame = -100
    let liquidEnergy = 0

    function drawLayer(canvas, view, opacity) {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height || rect.right < view.left - padding ||
          rect.left > view.right + padding || rect.bottom < view.top - padding ||
          rect.top > view.bottom + padding || opacity <= 0) return

      glassFrame.globalAlpha = opacity
      glassFrame.drawImage(
        canvas,
        rect.left - view.left + padding,
        rect.top - view.top + padding,
        rect.width,
        rect.height
      )
    }

    return function paintLens(time) {
      if (!context || !glassFrame || document.hidden ||
          time - lastFrame < (reduceMotion.matches ? 80 : 40)) return
      const elapsed = Math.max(.008, Math.min(.075, (time - lastFrame) / 1000))
      lastFrame = time

      const view = dock.getBoundingClientRect()
      const width = Math.max(1, Math.round(view.width))
      const height = Math.max(1, Math.round(view.height))

      if (lens.width !== width || lens.height !== height) {
        lens.width = width
        lens.height = height
        sample.width = width + padding * 2
        sample.height = height + padding * 2
      }

      glassFrame.clearRect(0, 0, sample.width, sample.height)
      drawLayer(sky, view, .8)
      const sceneOpacity = stage.style.opacity === '' ? 1 : Number(stage.style.opacity)
      drawLayer(renderer.domElement, view, sceneOpacity)
      glassFrame.globalAlpha = 1

      const requestedStrength = Math.max(
        Number(dock.style.getPropertyValue('--water') || 0),
        Number(dock.style.getPropertyValue('--tab-water') || 0)
      )
      liquidEnergy += (requestedStrength - liquidEnergy) * (1 - Math.exp(-elapsed / .13))
      const strength = reduced.matches ? 0 : liquidEnergy
      dock.style.setProperty('--glass-energy', Math.min(.85, .18 + strength * .7))
      const touchX = parseFloat(
        dock.style.getPropertyValue('--tab-focus') || dock.style.getPropertyValue('--wet-x')
      )
      const focus = (Number.isFinite(touchX) ? touchX : 50) * width / 100
      const moving = !reduceMotion.matches && strength > .01
      const phase = time * .006
      const strip = 1
      context.clearRect(0, 0, width, height)
      context.imageSmoothingEnabled = true

      for (let y = 0; y < height; y += strip) {
        const v = ((y + strip * .5) / height) * 2 - 1
        const edge = Math.pow(Math.abs(v), 2.1)
        const magnification = 1.025 + edge * .13
        const sampledWidth = width / magnification
        const water = moving ? Math.sin(v * 6 + phase) * strength * 5 : 0
        const pull = moving ? (focus - width / 2) * strength * edge * .055 : 0
        const sampleX = padding + (width - sampledWidth) * .5 + water + pull
        const sampleY = padding + y - v * edge * 8
        context.drawImage(sample, sampleX, sampleY, sampledWidth, strip, 0, y, width, strip)
      }
    }
  }

  const paintLens = makeLiquidLens()


  let last = 0
  let moving = false
  let resume = 0
  controls.addEventListener('start', () => { moving = true })
  controls.addEventListener('end', () => { moving = false; resume = performance.now() + 2500 })
  const missionStatus = document.querySelector('#mission-status')
  let focusVersion = 0
  let focusing = false
  let focusFrame = 0

  function cancelMission() {
    focusVersion++
    cancelAnimationFrame(focusFrame)
    if (focusing) controls.enabled = true
    focusing = false
    missionStatus.hidden = true
  }

  function pointOnSurface(body, u, latitude) {
    const lat = THREE.MathUtils.degToRad(latitude)
    const a = u * Math.PI * 2
    const local = new THREE.Vector3(
      -Math.cos(a) * Math.cos(lat),
      Math.sin(lat),
      Math.sin(a) * Math.cos(lat)
    )
    return maps[body].localToWorld(local).normalize()
  }

  function missionPose(id) {
    if (id === 'storm') {
      return pointOnSurface('jupiter', .367, -20).multiplyScalar(2.63)
    }
    if (id === 'rings') {
      return new THREE.Vector3(.42, .88, .69).normalize().multiplyScalar(4.35)
    }
    if (id === 'lights') {
      const night = pointOnSurface('earth', .74, 36)
      const nightSide = sunDirection.clone().multiplyScalar(-1)
      return night.lerp(nightSide, .36).normalize().multiplyScalar(2.07)
    }
    return pointOnSurface('mars', .319, -14).multiplyScalar(2.58)
  }

  function startMission(detail) {
    cancelMission()
    if (!groups[detail.id]) return
    const version = focusVersion
    const viewerWidth = stage.clientWidth
    if (viewerWidth > 0 && Math.abs(camera.aspect - viewerWidth / Math.max(1, stage.clientHeight)) > .04) {
      resize()
      if (!flight) reset()
    }

    select(detail.id)
    if (!detail.focus) return

    function awaitPlanet(time) {
      if (version !== focusVersion) return
      if (flight || current !== detail.id) {
        focusFrame = requestAnimationFrame(awaitPlanet)
        return
      }

      const start = new THREE.Spherical().setFromVector3(camera.position)
      const goalPosition = missionPose(detail.focus)
      const goal = new THREE.Spherical().setFromVector3(goalPosition)
      const initialLight = sunDirection.clone()
      const goalLight = (detail.focus === 'storm' || detail.focus === 'mars')
        ? goalPosition.clone().normalize().add(new THREE.Vector3(-.32, .32, .10)).normalize()
        : initialLight
      const lightVector = new THREE.Vector3()

      const tau = Math.PI * 2
      const theta = THREE.MathUtils.euclideanModulo(goal.theta - start.theta + Math.PI, tau) - Math.PI
      const duration = reduceMotion.matches ? 0 : 1480
      const t0 = time
      focusing = true
      controls.enabled = false
      missionStatus.textContent = detail.caption
      missionStatus.hidden = false

      function approach(now) {
        if (version !== focusVersion) return
        const raw = duration ? Math.min(1, (now - t0) / duration) : 1
        const t = raw * raw * raw * (raw * (raw * 6 - 15) + 10)

        setView(
          start.theta + theta * t,
          mix(start.phi, goal.phi, t),
          mix(start.radius, goal.radius, t)
        )

        lightVector.copy(initialLight).lerp(goalLight, t).normalize()
        sunlight.position.copy(lightVector).multiplyScalar(6.3)
        sunDirection.copy(lightVector)

        if (raw < 1) {
          focusFrame = requestAnimationFrame(approach)
          return
        }

        focusing = false
        controls.enabled = true
        controls.update()
        resume = now + 2800
      }

      approach(time)
    }

    focusFrame = requestAnimationFrame(awaitPlanet)
  }

  document.addEventListener('orbit:target', event => startMission(event.detail))
  document.addEventListener('orbit:cancel-target', cancelMission)
  const solarAxis = new THREE.Vector3(0,1,0)
  let lightFrame = 0

  function setCustomLight(degrees) {
    cancelAnimationFrame(lightFrame)

    const angle = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(Number(degrees) || 0,-180,180))
    const from = sunDirection.clone()
    const baseline = current === 'earth'
      ? new THREE.Vector3(-5.8,2.0,1.45)
      : new THREE.Vector3(-4.0,3.2,4.1)
    const target = baseline.normalize().applyAxisAngle(solarAxis,angle)
    const start = performance.now()
    const length = reduceMotion.matches ? 0 : 760
    const fromPose = new THREE.Spherical().setFromVector3(from)
    const toPose = new THREE.Spherical().setFromVector3(target)
    const twist = THREE.MathUtils.euclideanModulo(toPose.theta-fromPose.theta+Math.PI, Math.PI*2)-Math.PI

    function paintSun(time) {
      const raw = length ? Math.max(0,Math.min(1,(time-start)/length)) : 1
      const eased = raw*raw*(3-2*raw)
      sunDirection.setFromSpherical(new THREE.Spherical(
        1, mix(fromPose.phi,toPose.phi,eased), fromPose.theta+twist*eased
      )).normalize()
      sunlight.position.copy(sunDirection).multiplyScalar(6.3)
      root.dataset.light = raw === 1 ? String(degrees || 0) : 'moving'
      if (raw < 1) lightFrame = requestAnimationFrame(paintSun)
    }

    lightFrame = requestAnimationFrame(paintSun)
  }

  document.addEventListener('orbit:light',event => setCustomLight(event.detail))
  document.addEventListener('orbit:default-light',() => setCustomLight(0))

  const comparison = document.querySelector('#compare-stage')
  const comparePage = document.querySelector('#compare-page')
  const chooser = [
    document.querySelector('#compare-first'),
    document.querySelector('#compare-second')
  ]
  let comparisonRender = null
  let surfaces = []
  let queuedFrame = 0
  const neutralSun = new THREE.Vector3(-4,3,4.6).normalize()

  function requestComparisonFrame() {
    if (!queuedFrame && comparisonRender && !comparePage.hidden) {
      queuedFrame = requestAnimationFrame(drawComparison)
    }
  }

  function makeCompareSurface(slot) {
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 60)
    const controls = new OrbitControls(camera, slot)

    controls.enablePan = false
    controls.enableZoom = false
    controls.enableDamping = true
    controls.dampingFactor = .13
    controls.rotateSpeed = .73

    const light = new THREE.DirectionalLight(0xfff5ee, 2.82)
    light.position.copy(neutralSun).multiplyScalar(6)
    scene.add(light, new THREE.AmbientLight(0xabbde4, .14))

    controls.addEventListener('change', requestComparisonFrame)
    return { slot, scene, camera, controls, model: null, id: null }
  }

  function ensurePreviewRenderer() {
    if (comparisonRender) return true

    try {
      comparisonRender = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      })
    } catch {
      return false
    }

    comparisonRender.setPixelRatio(Math.min(devicePixelRatio || 1, 1.45))
    comparisonRender.outputColorSpace = THREE.SRGBColorSpace
    comparisonRender.toneMapping = THREE.NeutralToneMapping
    comparisonRender.toneMappingExposure = 1.08
    comparisonRender.setClearColor(0x000000, 0)
    comparisonRender.domElement.setAttribute('aria-hidden', 'true')
    return true
  }

  function mountPreviewCanvas(host, className) {
    const canvas = comparisonRender.domElement
    if (canvas.parentElement === host && canvas.className === className) return
    canvas.style.cssText = ''
    canvas.className = className
    host.prepend(canvas)
  }

  function initializeComparison() {
    if (!ensurePreviewRenderer()) return false
    mountPreviewCanvas(comparison, 'compare-canvas')
    if (surfaces.length) return true

    surfaces = [...comparison.querySelectorAll('.compare-pane')].map(makeCompareSurface)
    new ResizeObserver(requestComparisonFrame).observe(comparison)

    comparison.querySelector('#compare-reset').addEventListener('click', () => {
      surfaces.forEach(surface => useComparePlanet(surface, surface.id, true))
      requestComparisonFrame()
    })

    return true
  }

  function useComparePlanet(surface, id, resetView = false) {
    if (!groups[id]) return

    if (id !== surface.id) {
      if (surface.model) surface.scene.remove(surface.model)

      surface.model = groups[id].clone(true)
      surface.model.visible = true
      surface.scene.add(surface.model)
      surface.id = id
      resetView = true
    }

    if (resetView) {
      surface.camera.position.set(.2, .46, 6)
      surface.controls.target.set(0, 0, 0)
      surface.controls.update()
    }

    const name = bodies[id].title
    surface.slot.querySelector('strong').textContent = name
    surface.slot.setAttribute('aria-label', name + ': поворачиваемая 3D-модель в общем масштабе')
  }

  function drawComparison() {
    queuedFrame = 0
    if (!comparisonRender || comparePage.hidden || comparisonRender.domElement.parentElement !== comparison) return

    const bounds = comparison.getBoundingClientRect()
    const w = Math.round(bounds.width)
    const h = Math.round(bounds.height)
    if (w < 2 || h < 2) return

    const pair = surfaces
      .filter(surface => surface.model)
      .map(surface => ({ surface, box: surface.slot.getBoundingClientRect() }))
    if (pair.length !== 2) return

    const diameters = pair.map(({ surface }) => bodies[surface.id].diameter)
    const largest = Math.max(...diameters)
    const smallest = Math.min(...diameters)

    // У исходных сфер радиус 1. Один коэффициент для обеих моделей
    // сохраняет их настоящие пропорции, а не выравнивает их под карточки.
    let largestRadius = 1
    for (const { surface } of pair) {
      const scale = bodies[surface.id].diameter / largest
      surface.model.scale.setScalar(scale)
      const extent = surface.id === 'saturn' ? 2.28 : surface.id === 'sun' ? 1.35 : 1
      largestRadius = Math.max(largestRadius, scale * extent)
    }

    const available = Math.min(...pair.map(({ box }) => Math.min(box.width, box.height)))
    const pixelsPerUnit = available * .83 / (largestRadius * 2)

    const ratio = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })
      .format(largest / smallest)
    const smallInPixels = 2 * pixelsPerUnit * smallest / largest
    const note = largest === smallest
      ? 'Один масштаб для обеих моделей. Диаметры совпадают.'
      : 'Один масштаб для обеих моделей. Отношение диаметров — ' + ratio + ':1.'
    const tip = comparison.querySelector('#compare-tip')
    const nextTip = smallInPixels < 3
      ? note + ' Меньшая модель почти не видна в этой паре.'
      : note + ' Перетащи модель, чтобы её повернуть.'

    if (tip.textContent !== nextTip) tip.textContent = nextTip

    const prevSun = sunDirection.clone()
    sunDirection.copy(neutralSun)

    const size = comparisonRender.getSize(new THREE.Vector2())
    if (size.x !== w || size.y !== h) comparisonRender.setSize(w, h, false)

    comparisonRender.setScissorTest(false)
    comparisonRender.clear()
    comparisonRender.setScissorTest(true)

    for (const { surface, box } of pair) {
      const x = Math.round(box.left - bounds.left)
      const y = Math.round(bounds.bottom - box.bottom)
      const width = Math.round(box.width)
      const height = Math.round(box.height)
      if (width < 2 || height < 2) continue

      const camera = surface.camera
      camera.left = -width / (2 * pixelsPerUnit)
      camera.right = -camera.left
      camera.top = height / (2 * pixelsPerUnit)
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()

      surface.controls.update()
      comparisonRender.setViewport(x, y, width, height)
      comparisonRender.setScissor(x, y, width, height)
      comparisonRender.render(surface.scene, camera)
    }

    sunDirection.copy(prevSun)
    comparisonRender.setScissorTest(false)
  }

  function syncComparison() {
    if (comparePage.hidden) return
    if (!initializeComparison()) {
      comparison.querySelector('#compare-tip').textContent = 'Для 3D-сравнения нужен браузер с WebGL.'
      return
    }
    surfaces.forEach((s,i)=>useComparePlanet(s,chooser[i].value))
    requestComparisonFrame()
  }

  document.addEventListener('orbit:compare',syncComparison)
  addEventListener('hashchange',syncComparison)
  syncComparison()


  document.dispatchEvent(new Event('orbit:ready'))

  function initCataloguePreviews() {
    const grid = document.querySelector('#atlas-cards')
    if (!grid || !('IntersectionObserver' in window)) return

    const catalogue = grid.closest('.catalogue')
    const slots = [...grid.querySelectorAll('.atlas-card[data-planet]')]
    if (!slots.length) return

    const visible = new Set()
    const previews = new Map()
    const lightDirection = new THREE.Vector3(-3.2, 2.55, 4.9).normalize()
    const bufferSize = new THREE.Vector2()
    const savedSun = new THREE.Vector3()
    let queued = 0
    let renderedAt = -100
    let previous = 0

    grid.style.position = 'relative'

    function createSlot(card) {
      const id = card.dataset.planet
      const original = groups[id]
      if (!original) return null

      const world = new THREE.Scene()
      const object = original.clone(true)
      const pivot = new THREE.Group()
      object.visible = true
      pivot.add(object)
      world.add(pivot)

      const key = new THREE.DirectionalLight(0xfff2e4, 2.9)
      key.position.copy(lightDirection).multiplyScalar(6)
      world.add(key, new THREE.AmbientLight(0xb4c4ff, .17))

      const camera = new THREE.PerspectiveCamera(36, 1, .08, 35)
      const range = id === 'saturn' ? 5.75 : id === 'sun' ? 4.9 : 4.0
      camera.position.set(.13 * range, (id === 'saturn' ? .32 : .16) * range, range)
      camera.lookAt(0, 0, 0)

      const data = { id, world, camera, pivot, tx: 0, ty: 0, spin: 0, yaw: 0 }

      card.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch' || reduceMotion.matches) return
        const box = card.getBoundingClientRect()
        data.ty = THREE.MathUtils.clamp((event.clientX - box.left) / box.width - .5, -.5, .5)
        data.tx = THREE.MathUtils.clamp((event.clientY - box.top) / box.height - .40, -.25, .25)
        wakeCatalogue()
      }, { passive: true })

      card.addEventListener('pointerleave', () => {
        data.tx = data.ty = 0
        wakeCatalogue()
      })

      return data
    }

    function wakeCatalogue() {
      if (!queued && visible.size && !catalogue.hidden && comparePage.hidden && !document.hidden) {
        queued = requestAnimationFrame(renderCatalogue)
      }
    }

    function renderCatalogue(time) {
      queued = 0
      if (!visible.size || catalogue.hidden || !comparePage.hidden || document.hidden ||
          document.body.classList.contains('is-observing')) return

      if (!ensurePreviewRenderer()) return

      if (time - renderedAt < 39) {
        wakeCatalogue()
        return
      }

      const dt = previous ? Math.min(.05, (time - previous) / 1000) : .016
      renderedAt = previous = time

      const frame = grid.getBoundingClientRect()
      const width = Math.round(frame.width)
      const height = Math.round(frame.height)
      if (width < 2 || height < 2) return

      mountPreviewCanvas(grid, 'catalogue-canvas')
      const canvas = comparisonRender.domElement

      Object.assign(canvas.style, {
        position: 'absolute',
        inset: '0',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: '1'
      })

      comparisonRender.getSize(bufferSize)
      if (bufferSize.x !== width || bufferSize.y !== height) {
        comparisonRender.setSize(width, height, false)
      }

      savedSun.copy(sunDirection)
      sunDirection.copy(lightDirection)
      comparisonRender.setScissorTest(false)
      comparisonRender.clear()
      comparisonRender.setScissorTest(true)

      for (const card of visible) {
        let item = previews.get(card)
        if (!item) {
          item = createSlot(card)
          if (!item) continue
          previews.set(card, item)
        }

        const box = card.getBoundingClientRect()
        if (box.bottom < 0 || box.top >= innerHeight) continue

        const viewportWidth = Math.max(2, Math.round(box.width * .91))
        const viewportHeight = Math.max(2, Math.round(box.height * .65))
        const left = Math.round(box.left - frame.left + (box.width - viewportWidth) / 2)
        const bottom = Math.round(frame.bottom - box.top - box.height * .12 - viewportHeight)

        if (!reduceMotion.matches) {
          item.spin += dt * (item.id === 'sun' ? .13 : .29)
          const easing = 1 - Math.exp(-dt * 8)
          item.pivot.rotation.x = THREE.MathUtils.lerp(item.pivot.rotation.x, item.tx, easing)
          item.yaw = THREE.MathUtils.lerp(item.yaw, item.ty, easing)
          item.pivot.rotation.y = item.spin + item.yaw
        } else {
          item.pivot.rotation.set(0, 0, 0)
        }

        item.camera.aspect = viewportWidth / viewportHeight
        item.camera.updateProjectionMatrix()
        comparisonRender.setViewport(left, bottom, viewportWidth, viewportHeight)
        comparisonRender.setScissor(left, bottom, viewportWidth, viewportHeight)
        comparisonRender.render(item.world, item.camera)

        if (!card.hasAttribute('data-3d-preview')) {
          card.setAttribute('data-3d-preview', '')
          const placeholder = card.querySelector('.planet-chip')
          if (placeholder) placeholder.style.visibility = 'hidden'
        }
      }

      sunDirection.copy(savedSun)
      comparisonRender.setScissorTest(false)

      if (!reduceMotion.matches) wakeCatalogue()
    }

    const watcher = new IntersectionObserver(records => {
      for (const record of records) {
        if (record.isIntersecting) visible.add(record.target)
        else visible.delete(record.target)
      }
      previous = 0
      wakeCatalogue()
    }, { rootMargin: '90px 0px' })

    slots.forEach(card => watcher.observe(card))

    new ResizeObserver(wakeCatalogue).observe(grid)
    addEventListener('hashchange', wakeCatalogue)
    addEventListener('scroll', wakeCatalogue, { passive: true })
    document.addEventListener('visibilitychange', wakeCatalogue)
    document.addEventListener('orbit:focus-mode', wakeCatalogue)
    reduceMotion.addEventListener('change', wakeCatalogue)
  }

  initCataloguePreviews()

  let mainInView = true
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(records => {
      mainInView = records.some(entry => entry.isIntersecting)
    }, {rootMargin:'80px 0px'}).observe(art)
  }


  renderer.setAnimationLoop(time => {
    const dt = Math.min((time - last) / 1000, 0.05)
    last = time
    if (art.closest('[hidden]') || (!mainInView && !document.body.classList.contains('is-observing'))) return
    if (spinEnabled && !flight && !focusing && !moving && time >= resume) {
      maps[current].rotation.y += dt * .055
      if (current === 'earth' && earthClouds) {
        cloudDrift.value = (cloudDrift.value + dt * .009 / (2 * Math.PI)) % 1
        earthClouds.rotation.y = maps.earth.rotation.y + cloudDrift.value * 2 * Math.PI
      }
    }
    controls.update()
    renderer.render(scene, camera)
    paintLens(time)
  })
}

launch().catch(error => {
  status.textContent = 'Не удалось загрузить 3D. Проверь интернет и WebGL в браузере.'
  console.error(error)
})