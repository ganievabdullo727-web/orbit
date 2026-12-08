const solarBodies = {
  sun: {
    title:'Солнце', category:'Звезда', number:'☉', diameter:1392700, distance:0, year:0,
    texture:'sun', relief:0, squash:1, rotate:.4, tilt:7, color:'#ffd296',
    description:'Свет этой звезды освещает планеты, а её гравитация удерживает Солнечную систему.'
  },
  mercury: {
    title:'Меркурий', category:'Каменистая планета', number:'01', diameter:4879, distance:57.9, year:88,
    texture:'mercury', relief:.011, squash:1, rotate:.8, tilt:0, color:'#d3bfae',
    description:'Ближайшая к Солнцу планета. На её каменистой поверхности заметны многочисленные ударные кратеры.'
  },
  venus: {
    title:'Венера', category:'Каменистая планета', number:'02', diameter:12104, distance:108.2, year:224.7,
    texture:'venus_atmosphere', relief:0, squash:1, rotate:.6, tilt:3, color:'#ffd2a0',
    description:'Плотная облачная оболочка скрывает поверхность Венеры: здесь виден именно её облачный слой.'
  },
  earth: {
    title:'Земля', category:'Каменистая планета', number:'03', diameter:12756, distance:149.6, year:365.2,
    texture:'earth_daymap', relief:0, squash:.9966, rotate:-1.8, tilt:23.4, color:'#8bc5ff',
    description:'Облака движутся поверх океанов и континентов, а на ночной стороне проступают огни городов.'
  },
  moon: {
    title:'Луна', category:'Спутник Земли', number:'☾', diameter:3475, distance:149.6, year:27.3,
    texture:'moon', relief:.009, squash:1, rotate:-.8, tilt:7, color:'#d0d8e4',
    description:'Спутник Земли. Тёмные лунные моря — обширные равнины из застывшей лавы.'
  },
  mars: {
    title:'Марс', category:'Каменистая планета', number:'04', diameter:6792, distance:228, year:687,
    texture:'mars', relief:.012, squash:.994, rotate:.7, tilt:25, color:'#ffa184',
    description:'Красноватые равнины, вулканы и ударные бассейны заметны даже с орбиты.'
  },
  jupiter: {
    title:'Юпитер', category:'Газовый гигант', number:'05', diameter:142984, distance:778.5, year:4331,
    texture:'jupiter', relief:0, squash:.94, rotate:1.21, tilt:3, color:'#efd2fb',
    description:'В облачных поясах Юпитера движутся вихри. Самый известный из них — Большое красное пятно.'
  },
  saturn: {
    title:'Сатурн', category:'Газовый гигант', number:'06', diameter:120536, distance:1432, year:10747,
    texture:'saturn', relief:0, squash:.90, rotate:.21, tilt:27, color:'#ffd9a7',
    description:'Кольца из частиц льда образуют яркие полосы и отбрасывают тень на облака Сатурна.'
  },
  uranus: {
    title:'Уран', category:'Ледяной гигант', number:'07', diameter:51118, distance:2867, year:30589,
    texture:'uranus', relief:0, squash:.977, rotate:.3, tilt:82, color:'#a4f0ec',
    description:'Уран вращается почти лёжа на боку. Его голубовато-зелёный оттенок связан с метаном в атмосфере.'
  },
  neptune: {
    title:'Нептун', category:'Ледяной гигант', number:'08', diameter:49528, distance:4515, year:59800,
    texture:'neptune', relief:0, squash:.983, rotate:.8, tilt:28, color:'#7190fa',
    description:'Самая дальняя планета от Солнца. В её атмосфере дуют очень сильные ветры.'
  },
  pluto: {
    title:'Плутон', category:'Карликовая планета', number:'♇', diameter:2376, distance:5906.4, year:90560,
    texture:'pluto', relief:.005, squash:1, rotate:-1.56, tilt:58, color:'#dfb9a8',
    description:'Ледяной мир за орбитой Нептуна. Светлую область в форме сердца сняла станция New Horizons.'
  }
}

const solarCdnRoot = 'https://i0.wp.com/cloud.solarsystemscope.com/textures/download/'
const solarTexture = name => solarCdnRoot + '2k_' + name + '.jpg?ssl=1'
const plutoTexture = 'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/solar/2023/09/p/l/pluto_color_mapmosaic.jpg?fit=clip&w=2048'
const plutoSource = 'https://science.nasa.gov/resource/pluto-global-color-map/'
const solarAtlasOrder = Object.keys(solarBodies)
window.orbitSolar = { bodies:solarBodies, order:solarAtlasOrder, solarTexture, plutoTexture }


const backdrop = document.querySelector('.scene')
const field = document.querySelector('.stars')
const fieldContext = field.getContext('2d')
const noTwinkle = matchMedia('(prefers-reduced-motion: reduce)')
let starSeed = 73612

function nextStarValue() {
  starSeed = (Math.imul(starSeed,1664525) + 1013904223) >>> 0
  return starSeed / 4294967296
}

const citySky = Array.from({length:350}, (_,i) => ({
  x:nextStarValue(), y:nextStarValue(),
  size:.28 + nextStarValue() ** 4 * 1.02,
  opacity:.12 + nextStarValue() * .48,
  twinkle:i % 9 === 0, phase:nextStarValue() * Math.PI * 2,
  temperature:i % 5 === 0 ? '198,219,255' : i % 7 === 0 ? '255,219,181' : '247,246,255'
}))

let skyWidth = 0
let skyHeight = 0
let skyScale = 1
let skyFrame = 0

function pickSkySize() {
  skyWidth = backdrop.clientWidth
  skyHeight = Math.max(600, Math.min(innerHeight * 1.35, 1800))
  skyScale = Math.min(devicePixelRatio || 1, 1.5)
  field.width = Math.round(skyWidth * skyScale)
  field.height = Math.round(skyHeight * skyScale)
  fieldContext.setTransform(skyScale,0,0,skyScale,0,0)
}

function drawSky(time) {
  if (fieldContext && (!skyFrame || time - skyFrame > 66)) {
    skyFrame = time
    if (!document.hidden) {
      const wave = time * .0007
      fieldContext.clearRect(0,0,skyWidth,skyHeight)
      citySky.forEach(s => {
        const x = s.x * skyWidth
        const y = s.y * skyHeight
        const a = noTwinkle.matches || !s.twinkle ? s.opacity : s.opacity * (.72+.28*Math.sin(wave+s.phase))
        if (s.twinkle && s.size > .7) {
          const halo = fieldContext.createRadialGradient(x,y,0,x,y,s.size*3.5)
          halo.addColorStop(0,'rgba('+s.temperature+','+a*.44+')')
          halo.addColorStop(1,'rgba('+s.temperature+',0)')
          fieldContext.fillStyle = halo
          fieldContext.fillRect(x-s.size*4,y-s.size*4,s.size*8,s.size*8)
        }
        fieldContext.fillStyle = 'rgba('+s.temperature+','+a+')'
        fieldContext.beginPath()
        fieldContext.arc(x,y,s.size,0,Math.PI*2)
        fieldContext.fill()
      })
    }
  }
  requestAnimationFrame(drawSky)
}
if (fieldContext) {
  pickSkySize()
  addEventListener('resize',pickSkySize)
  requestAnimationFrame(drawSky)
}



(() => {
    const bodies = solarBodies

    const missions = {
      lights: {
        body:'earth', title:'Когда гаснет день', detail:'Пролети вдоль границы дня и ночи: за ней облака темнеют, а на поверхности проступают огни городов.',
        credit:'https://science.nasa.gov/earth/'
      },
      storm: {
        body:'jupiter', title:'Внутри полос Юпитера', detail:'Найди Большое красное пятно. Камера повернётся к гигантскому вихрю в южном полушарии.',
        credit:'https://science.nasa.gov/jupiter/jupiter-facts/'
      },
      rings: {
        body:'saturn', title:'Над кольцами Сатурна', detail:'Поднимись выше плоскости колец и посмотри, как свет проходит через разные полосы.',
        credit:'https://science.nasa.gov/saturn/'
      },
      mars: {
        body:'mars', title:'Над долинами Марса', detail:'Приблизься к экваториальным областям и рассмотри контраст между пыльными равнинами и тёмными породами.',
        credit:'https://science.nasa.gov/mars/'
      }
    }

    const hero = document.querySelector('.hero')
    const catalogue = document.querySelector('.catalogue')
    const journal = document.querySelector('#journal-page')
    const compare = document.querySelector('#compare-page')
    const system = document.querySelector('#system-page')
    const routeLinks = [...document.querySelectorAll('[data-route]')]
    const metricView = document.querySelector('#comparison-output')
    const firstPicker = document.querySelector('#compare-first')
    const secondPicker = document.querySelector('#compare-second')
    const format = new Intl.NumberFormat('ru-RU')
    const motion = matchMedia('(prefers-reduced-motion: reduce)')

    function card([id, p]) {
      return '<a class="atlas-card" data-gloss style="--body-color:' + p.color + '" href="#/planet/' + id + '" data-planet="' + id + '">' +
        '<span class="card-num">' + p.number + '</span><span class="card-arrow" aria-hidden="true">↗</span>' +
        '<i class="card-orbit" aria-hidden="true"></i><i class="planet-chip" data-disk aria-hidden="true"></i>' +
        '<strong>' + p.title + '</strong><small>' + p.category + '</small></a>'
    }

    const portraits = {
      earth:'https://cdn.jsdelivr.net/gh/Depal-Jakub/orbital-bloom@main/public/assets/earth-day-2048.jpg',
      mars:'https://cdn.jsdelivr.net/gh/Sanghel/solar-system-3d@develop/public/textures/mars.jpg',
      jupiter:'https://cdn.jsdelivr.net/gh/Sanghel/solar-system-3d@develop/public/textures/jupiter.jpg',
      saturn:'https://cdn.jsdelivr.net/gh/Sanghel/solar-system-3d@develop/public/textures/saturn.jpg'
    }

    function missionCard([id, m], index) {
      return '<article class="mission-card" data-gloss data-mission="' + m.body + '">' +
        '<i aria-hidden="true" class="mission-visual" style="background-image:url(' + portraits[m.body] + ')"></i>' +
        '<span class="section-tag">0' + (index + 1) +
        ' / ' + bodies[m.body].title + '</span><h3>' + m.title + '</h3><p>' + m.detail +
        '</p><a class="downlink" href="#/observe/' + id + '">Начать пролёт <span aria-hidden="true">↗</span></a></article>'
    }

    document.querySelector('#atlas-cards').innerHTML = Object.entries(bodies).map(card).join('')
    document.querySelector('#mission-preview').innerHTML = Object.entries(missions).slice(0,2).map(missionCard).join('')
    document.querySelector('#mission-list').innerHTML = Object.entries(missions).map(missionCard).join('')

    const options = Object.entries(bodies).map(([id,p]) =>
      '<option value="' + id + '">' + p.title + '</option>').join('')
    firstPicker.innerHTML = options
    secondPicker.innerHTML = options
    firstPicker.value = 'earth'
    secondPicker.value = 'jupiter'

    function updateComparison() {
      const a = bodies[firstPicker.value]
      const b = bodies[secondPicker.value]
      function stat(title, key, unit) {
        const largest = Math.max(a[key], b[key], 1)
        function bar(p) {
          return '<div class="metric-label"><span>' + p.title + '</span><strong>' + format.format(p[key]) +
            ' ' + unit + '</strong></div><div class="metric-track" aria-hidden="true"><i style="width:' +
            (p[key] / largest * 100).toFixed(2) + '%"></i></div>'
        }
        return '<div class="metric"><h3>' + title + '</h3>' + bar(a) + bar(b) + '</div>'
      }
      metricView.innerHTML = stat('Диаметр','diameter','км') + stat('Среднее расстояние от Солнца','distance','млн км')
      document.dispatchEvent(new Event('orbit:compare'))
    }

    firstPicker.addEventListener('change', updateComparison)
    secondPicker.addEventListener('change', updateComparison)
    updateComparison()

    let ready = false
    let requested = null

    function requestView(id, focus, caption) {
      if (!ready) { requested = { id, focus, caption }; return }
      requested = null
      document.dispatchEvent(new CustomEvent('orbit:target', { detail: { id, focus, caption } }))
    }

    document.addEventListener('orbit:ready', () => {
      ready = true
      if (requested) requestView(requested.id, requested.focus, requested.caption)
    })

    function getRoute() {
      const chunks = (location.hash || '#/').replace(/^#\//,'').split('/')
      return { view: chunks[0] || 'home', id: chunks[1] || '' }
    }

    function renderRoute(initial = false) {
      const route = getRoute()
      const inJournal = route.view === 'missions'
      const inCompare = route.view === 'compare'
      const inSystem = route.view === 'system'
      const inHome = !inJournal && !inCompare && !inSystem
      hero.hidden = !inHome
      catalogue.hidden = !inHome
      journal.hidden = !inJournal
      compare.hidden = !inCompare
      system.hidden = !inSystem

      const current = inJournal ? 'missions' : inCompare ? 'compare' : inSystem ? 'system' : 'home'
      routeLinks.forEach(link => {
        if (link.dataset.route === current) link.setAttribute('aria-current','page')
        else link.removeAttribute('aria-current')
      })

      document.title = (inJournal ? 'Экспедиции' : inCompare ? 'Сравнение' : inSystem ? 'Орбиты' : 'Обсерватория') + ' · ORBIT'

      if (!inHome) {
        requested = null
        document.dispatchEvent(new Event('orbit:cancel-target'))
      } else if (route.view === 'observe' && missions[route.id]) {
        const m = missions[route.id]
        requestView(m.body, route.id, m.title)
      } else if (route.view === 'planet' && bodies[route.id]) {
        requestView(route.id, '', '')
      }

      if (!initial) {
        if (route.view === 'catalog') {
          document.querySelector('#atlas-catalogue').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' })
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' })
          if (!inHome) (inJournal ? journal : inCompare ? compare : system).querySelector('h2')?.focus({preventScroll:true})
        }
      }
    }

    addEventListener('hashchange', () => renderRoute())
    renderRoute(true)
  })();

(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const dock = document.querySelector('.glass')
    const glaze = document.createElement('span')
    glaze.className = 'glaze-passage'
    glaze.setAttribute('aria-hidden', 'true')

    const shimmer = document.createElement('i')
    glaze.append(shimmer)
    dock.append(glaze)

    let reflection
    let lastGlaze = -900

    function flash() {
      if (reduced.matches || performance.now() - lastGlaze < 260) return
      lastGlaze = performance.now()
      reflection?.cancel()
      reflection = shimmer.animate([
        { transform: 'translateX(-85%)', opacity: 0 },
        { opacity: .54, offset: .35 },
        { transform: 'translateX(88%)', opacity: 0 }
      ], { duration: 720, easing: 'cubic-bezier(.2,.75,.33,1)' })
    }

    dock.addEventListener('pointerenter', flash)
    dock.addEventListener('click', event => {
      if (event.target.closest('button[data-id]')) flash()
    })

    document.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType === 'touch') return
      const glass = event.target.closest('[data-gloss]')
      if (!glass) return
      const region = glass.getBoundingClientRect()
      glass.style.setProperty('--glow-x', ((event.clientX - region.left) / region.width * 100).toFixed(1) + '%')
      glass.style.setProperty('--glow-y', ((event.clientY - region.top) / region.height * 100).toFixed(1) + '%')
    }, { passive: true })

    const angle = document.querySelector('#sun-angle')
    const degreeOutput = document.querySelector('#sun-value')
    const preview = document.querySelector('#light-preview')
    const ctx = preview.getContext('2d')
    let queuedLight = false
    let viewerReady = false

    function paintLight() {
      if (!ctx) return
      const width = preview.clientWidth
      const height = preview.clientHeight
      if (width < 2 || height < 2) return

      const pixelRatio = Math.min(devicePixelRatio || 1, 2)
      preview.width = width * pixelRatio
      preview.height = height * pixelRatio
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const cx = width * .50
      const cy = height * .51
      const radius = Math.min(width, height) * .37
      const offset = Number(angle.value) * Math.PI / 180
      const dx = Math.sin(offset) * .92
      const depth = Math.cos(offset)
      const glow = ctx.createRadialGradient(cx, cy, radius * .32, cx, cy, radius * 1.36)
      glow.addColorStop(0, depth > 0 ? '#bba0ff4f' : '#9995ff31')
      glow.addColorStop(1, '#8492ff00')
      ctx.fillStyle = glow
      ctx.fillRect(cx-radius*1.6,cy-radius*1.6,radius*3.2,radius*3.2)

      ctx.save()
      ctx.beginPath()
      ctx.arc(cx,cy,radius,0,Math.PI*2)
      ctx.clip()
      ctx.fillStyle = '#121a37'
      ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2)
      const focus = cx + dx * radius * .82
      const gradient = ctx.createRadialGradient(focus,cy-radius*.32,radius*.04,focus,cy-radius*.32,radius*(.8+.35*Math.max(0,depth)))
      gradient.addColorStop(0, depth > -.3 ? '#fff2d4' : '#9e9adb')
      gradient.addColorStop(.32,'#a59bea')
      gradient.addColorStop(.68,'#4a487f')
      gradient.addColorStop(1,'#141834')
      ctx.fillStyle = gradient
      ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2)

      ctx.globalAlpha = .22
      ctx.strokeStyle = '#eff2ff'
      for (let k=-3;k<=3;k++) {
        const row = radius*k*.23
        ctx.beginPath()
        ctx.ellipse(cx,cy+row,radius*Math.sqrt(1-(row/radius)**2),radius*.13,0,0,Math.PI*2)
        ctx.stroke()
      }

      for (let k=1;k<=3;k++) {
        ctx.beginPath()
        ctx.ellipse(cx,cy,radius*k/3,radius,-.22,0,Math.PI*2)
        ctx.stroke()
      }
      ctx.restore()

      ctx.strokeStyle = '#f5ddff7d'
      ctx.beginPath()
      ctx.arc(cx,cy,radius+.6,0,Math.PI*2)
      ctx.stroke()
    }

    function updateLight() {
      degreeOutput.value = angle.value + '°'
      paintLight()
    }

    function applyLighting() {
      if (!viewerReady) { queuedLight = true; return }
      queuedLight = false
      document.dispatchEvent(new CustomEvent('orbit:light', { detail: Number(angle.value) }))
    }

    document.addEventListener('orbit:ready', () => {
      viewerReady = true
      if (queuedLight) applyLighting()
    })
    angle.addEventListener('input', updateLight)
    document.querySelector('#apply-light').addEventListener('click', () => {
      applyLighting()
      document.querySelector('.hero').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' })
    })
    document.querySelector('#reset-light').addEventListener('click', () => {
      angle.value = 0
      updateLight()
      if (viewerReady) document.dispatchEvent(new Event('orbit:default-light'))
    })
    new ResizeObserver(paintLight).observe(preview)
    updateLight()
  })();

  (() => {
  const page = document.querySelector('#system-page')
  const map = document.querySelector('#orbit-map')
  const svg = document.querySelector('#orbit-drawing')
  const key = document.querySelector('#orbit-key')
  const guide = document.querySelector('#orbit-radius')
  const day = document.querySelector('#orbit-day')
  const value = document.querySelector('#orbit-day-value')
  const play = document.querySelector('#orbit-play')
  const title = document.querySelector('#orbit-body')
  const period = document.querySelector('#orbit-period')
  const distance = document.querySelector('#orbit-distance')
  const jump = document.querySelector('#orbit-jump')
  const fmt = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1})
  const namespace = 'http://www.w3.org/2000/svg'
  const create = name => document.createElementNS(namespace,name)
  const layouts = {
    mercury:[40,23,-2.2,9], venus:[63,35,.85,11], earth:[87,48,-.62,13],
    mars:[114,63,2.18,10], jupiter:[160,87,-2.75,17], saturn:[202,110,.43,16],
    uranus:[239,127,-1.30,13], neptune:[271,146,2.70,13], pluto:[296,161,.12,8]
  }
  const arcs = create('g')
  const belt = create('g')
  const moonOrbit = create('circle')
  moonOrbit.setAttribute('r','21')
  moonOrbit.setAttribute('fill','none')
  moonOrbit.setAttribute('stroke','#c1dbff62')
  moonOrbit.setAttribute('stroke-dasharray','2 3')
  svg.insertBefore(belt,guide)
  svg.insertBefore(arcs,guide)
  svg.insertBefore(moonOrbit,guide)

  Object.entries(layouts).forEach(([id,[rx,ry]]) => {
    const path = create('ellipse')
    path.setAttribute('cx','320')
    path.setAttribute('cy','200')
    path.setAttribute('rx',String(rx))
    path.setAttribute('ry',String(ry))
    path.setAttribute('fill','none')
    path.setAttribute('stroke',id==='pluto'?'#dfbdc07d':'#adc3ff55')
    if (id === 'pluto') path.setAttribute('stroke-dasharray','3 6')
    arcs.append(path)
  })

  function speckledBelt(amount,inner,outer,color) {
    for (let i=0;i<amount;i++) {
      const angle=i*2.39996323
      const radius=inner+(outer-inner)*((i*73%149)/149)
      const grain = create('circle')
      grain.setAttribute('cx',(320+Math.cos(angle)*radius).toFixed(2))
      grain.setAttribute('cy',(200+Math.sin(angle)*radius*.54).toFixed(2))
      grain.setAttribute('r',(i%11===0?1.10:.46).toString())
      grain.setAttribute('fill',color)
      grain.setAttribute('opacity',(.22+(i%6)*.07).toFixed(2))
      belt.append(grain)
    }
  }
  speckledBelt(225,124,149,'#eed3b9')
  speckledBelt(160,278,302,'#baacff')

  let days=0, active='earth', playing=false, frame=0, time0=0
  const nodes = new Map()
  const keys = new Map()

  function position(id) {
    if (id==='sun') return {x:320,y:200}
    if (id==='moon') {
      const earth = position('earth')
      const angle=days*Math.PI*2/solarBodies.moon.year+.75
      return {x:earth.x+Math.cos(angle)*21,y:earth.y+Math.sin(angle)*21}
    }
    const [rx,ry,phase]=layouts[id]
    const angle=phase+days*Math.PI*2/solarBodies[id].year
    return {x:320+Math.cos(angle)*rx,y:200+Math.sin(angle)*ry}
  }

  function draw() {
    const earth = position('earth')
    moonOrbit.setAttribute('cx',earth.x)
    moonOrbit.setAttribute('cy',earth.y)
    for (const [id,node] of nodes) {
      const p=position(id)
      node.style.left=(p.x/640*100)+'%'
      node.style.top=(p.y/400*100)+'%'
    }
    const p=position(active)
    guide.setAttribute('x1',active==='moon'?earth.x:320)
    guide.setAttribute('y1',active==='moon'?earth.y:200)
    guide.setAttribute('x2',p.x)
    guide.setAttribute('y2',p.y)
    day.value=Math.floor(days)
    value.value=fmt.format(Math.floor(days))+' дн.'
  }

  function pick(id) {
    active=id
    const a=solarBodies[id]
    title.textContent=a.title
    period.textContent=a.year?fmt.format(a.year)+' дн.':'—'
    distance.textContent=id==='moon'?'384 тыс. км от Земли':a.distance?fmt.format(a.distance)+' млн км':'Центр системы'
    jump.href='#/planet/'+id
    for (const [rid,node] of nodes) {
      const current=String(rid===id)
      node.setAttribute('aria-pressed',current)
      keys.get(rid).setAttribute('aria-pressed',current)
    }
    draw()
  }

  for (const [id, body] of Object.entries(solarBodies)) {
    const marker=document.createElement('button')
    marker.type='button'
    marker.className='orbit-node'
    marker.dataset.body=id
    marker.title=body.title
    marker.setAttribute('aria-label',body.title+' на карте')
    marker.style.setProperty('--disc',(layouts[id]?.[3] || (id==='sun'?25:6))+'px')
    marker.style.setProperty('--world-color',body.color)
    marker.append(document.createElement('i'))
    marker.addEventListener('click',()=>pick(id))
    nodes.set(id,marker)
    map.append(marker)

    const button=document.createElement('button')
    button.type='button'
    button.textContent=body.title
    button.addEventListener('click',()=>pick(id))
    keys.set(id,button)
    key.append(button)
  }

  function stop() {
    playing=false
    play.textContent='Запустить время'
    play.setAttribute('aria-pressed','false')
    cancelAnimationFrame(frame)
    time0=0
  }

  function tick(time) {
    if (!playing || page.hidden) return stop()
    const dt=time0?Math.min(48,time-time0):0
    time0=time
    days=Math.min(Number(day.max),days+dt*.079)
    draw()
    if (days>=Number(day.max)) stop()
    else frame=requestAnimationFrame(tick)
  }

  pick('earth')
  play.addEventListener('click',()=>{
    if (playing) return stop()
    if (days>=Number(day.max)) days=0
    playing=true
    play.textContent='Остановить время'
    play.setAttribute('aria-pressed','true')
    frame=requestAnimationFrame(tick)
  })
  day.addEventListener('input',()=>{days=Number(day.value);draw()})
  addEventListener('hashchange',()=>{ if(page.hidden && playing) stop() })
})();