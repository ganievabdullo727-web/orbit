(() => {
  <script defer src="./i18n.js"></script>
  const menu = document.querySelector('.top nav')
  const hero = document.querySelector('.hero')
  const header = document.querySelector('.top')
  if (!menu || !hero || !header) return

  const links = [...menu.querySelectorAll('a[data-route]')]
  if (!links.length) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const svgNS = 'http://www.w3.org/2000/svg'

  function el(tag, cls) {
    const item = document.createElement(tag)
    if (cls) item.className = cls
    return item
  }

  function svg(tag, props = {}) {
    const item = document.createElementNS(svgNS,tag)
    for (const [key, value] of Object.entries(props)) item.setAttribute(key,String(value))
    return item
  }

  const morph = el('span','route-liquid')
  morph.setAttribute('aria-hidden','true')
  const graphic = svg('svg')
  const defs = svg('defs')
  const gradient = svg('linearGradient',{id:'orbit-nav-gel',x1:'10%',x2:'86%',y1:'4%',y2:'100%'})

  for (const [offset,color,alpha] of [
    ['0%','#fff9ef',.72],
    ['23%','#e5e6ff',.37],
    ['50%','#bacaff',.17],
    ['74%','#e5d6ff',.24],
    ['100%','#d7e7ff',.51]
  ]) {
    gradient.append(svg('stop',{offset,'stop-color':color,'stop-opacity':alpha}))
  }

  const skin = svg('path',{fill:'url(#orbit-nav-gel)',stroke:'#e8e6ff','stroke-opacity':.59,'stroke-width':.9})
  const rim = svg('path',{fill:'none',stroke:'#fff','stroke-opacity':.69,'stroke-linecap':'round','stroke-width':1.12})
  defs.append(gradient)
  graphic.append(defs,skin,rim)
  morph.append(graphic)

  const rinse = el('span','route-ripple')
  rinse.setAttribute('aria-hidden','true')
  const reflected = el('i')
  rinse.append(reflected)
  menu.prepend(morph,rinse)
  menu.classList.add('glass-route-nav','has-route-liquid')

  const wash = el('div','route-wash')
  wash.setAttribute('aria-hidden','true')
  const beam = el('i')
  wash.append(beam)
  document.body.append(wash)

  const physics = {
    x:0, width:0, bias:0,
    tx:0, tw:0, tb:0,
    vx:0, vw:0, vb:0
  }
  let frame = 0
  let timestamp = 0
  let drag = null
  let highlighted = null
  let suppressUntil = 0
  let routeTicket = 0
  let outgoing = null
  let incoming = null
  let shine = null
  let wave = null
  let lastDirection = 1
  let lastRoute = ''

  const clamp = (v,min,max) => Math.min(Math.max(v,min),max)

  function selected() {
    return links.find(a => a.getAttribute('aria-current') === 'page') || links[0]
  }

  function preview(link) {
    if (highlighted === link) return
    highlighted?.classList.remove('is-route-preview')
    highlighted = link
    highlighted?.classList.add('is-route-preview')
  }

  function paint() {
    const w = clamp(physics.width,12,Math.max(12,menu.clientWidth-7))
    const x = clamp(physics.x,3,Math.max(3,menu.clientWidth-w-3))
    const h = Math.max(18,menu.clientHeight-8)
    const mid = h/2
    const bias = clamp(physics.bias,-1,1)
    const pinch = Math.abs(bias)*3.9
    const start = Math.min(h*.54 + bias*5,w*.34)
    const end = Math.min(h*.54 - bias*5,w*.34)
    const pulled = bias*Math.min(w*.12,10)

    morph.style.width = w+'px'
    morph.style.transform = 'translate3d('+x+'px,0,0)'
    morph.style.opacity = '1'
    graphic.setAttribute('viewBox','0 0 '+w+' '+h)

    skin.setAttribute('d',[
      'M',1,mid,
      'C',1,mid*.27,start*.51,2,start+pulled,2,
      'C',w*.34,2+pinch,w*.68,2+pinch,w-end+pulled,2,
      'C',w-end*.45,2,w-1,mid*.24,w-1,mid,
      'C',w-1,h-mid*.24,w-end*.45,h-2,w-end+pulled,h-2,
      'C',w*.68,h-2-pinch,w*.34,h-2-pinch,start+pulled,h-2,
      'C',start*.51,h-2,1,h-mid*.27,1,mid,'Z'
    ].join(' '))

    rim.setAttribute('d',[
      'M',start*.73,5,
      'Q',w*.35+pulled,1.1,w*.67,3.9
    ].join(' '))
  }

  function step(now) {
    const dt = Math.min(.024,(now-(timestamp || now-16))/1000)
    timestamp = now
    const active = Boolean(drag?.started)
    const k = active ? 408 : 248
    const d = active ? 35 : 28
    let delta = 0

    for (const [pos,target,speed] of [['x','tx','vx'],['width','tw','vw'],['bias','tb','vb']]) {
      physics[speed] += ((physics[target]-physics[pos])*k - physics[speed]*d)*dt
      physics[pos] += physics[speed]*dt
      delta += Math.abs(physics[target]-physics[pos]) + Math.abs(physics[speed])*.025
    }
    if (delta > .045) frame = requestAnimationFrame(step)
    else {
      physics.x=physics.tx;physics.width=physics.tw;physics.bias=physics.tb
      physics.vx=physics.vw=physics.vb=0
      timestamp=frame=0
    }
    paint()
  }

  function position(x,w,bias=0,instant=false) {
    physics.tx=x;physics.tw=w;physics.tb=bias
    if (instant || reduced.matches || !physics.width) {
      cancelAnimationFrame(frame)
      frame=timestamp=0
      physics.x=x;physics.width=w;physics.bias=bias
      physics.vx=physics.vw=physics.vb=0
      paint()
    } else if (!frame) {
      frame=requestAnimationFrame(step)
    }
  }

  function dockTo(a,instant=false) {
    if (!a) return
    position(a.offsetLeft,a.offsetWidth,0,instant)
  }

  function snap() {
    if (!drag?.started) dockTo(selected())
  }

  function center(a) {
    return a.offsetLeft + a.offsetWidth/2
  }

  function nearest(x) {
    return links.reduce((first,second) => Math.abs(center(first)-x) <= Math.abs(center(second)-x) ? first : second)
  }

  function sweep(direction) {
    if (reduced.matches) return
    shine?.cancel()
    wave?.cancel()

    shine=reflected.animate([
      {opacity:0,transform:'translateX('+(-56*direction)+'%)'},
      {opacity:.94,offset:.32},
      {opacity:0,transform:'translateX('+(70*direction)+'%)'}
    ],{duration:560,easing:'cubic-bezier(.22,.72,.29,1)'})
    wave=wash.animate([
      {opacity:0,transform:'translateX('+(-4*direction)+'%) scale(1.09)'},
      {opacity:.45,offset:.25},
      {opacity:0,transform:'translateX('+(4*direction)+'%) scale(1)'}
    ],{duration:510,easing:'ease-out'})
  }

  function visiblePage() {
    return [hero,...document.querySelectorAll('.exp-view')].find(view => !view.hidden)
  }

  function animateIn(direction) {
    if (reduced.matches) return
    incoming?.cancel()
    const page=visiblePage()
    if (!page) return
    incoming=page.animate([
      {opacity:.43,transform:'translate3d('+(direction*14)+'px,8px,0) scale(.996)'},
      {opacity:1,transform:'translate3d(0,0,0) scale(1)'}
    ],{duration:500,easing:'cubic-bezier(.17,.73,.34,1)'})
  }

  function changePage(link) {
    const old=selected()
    const dest=new URL(link.href,location.href)
    if (dest.hash === location.hash || (dest.hash === '#/' && !location.hash)) {
      dockTo(old)
      return
    }
    const direction=links.indexOf(link) >= links.indexOf(old) ? 1 : -1
    lastDirection=direction
    dockTo(link)
    const ticket=++routeTicket
    outgoing?.cancel()
    incoming?.cancel()
    const page=visiblePage()

    function commit() {
      if (ticket !== routeTicket) return
      const oldURL=location.href
      history.pushState(history.state,'',dest.href)
      dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:location.href}))
    }

    if (reduced.matches || !page) { commit(); return }
    outgoing=page.animate([
      {opacity:1,transform:'translate3d(0,0,0)'},
      {opacity:.52,transform:'translate3d('+(-direction*8)+'px,3px,0)'}
    ],{duration:135,easing:'cubic-bezier(.5,0,.74,.3)'})
    outgoing.onfinish=commit
  }

  menu.addEventListener('pointerdown',event => {
    const a=event.target.closest('a[data-route]')
    if (!a || event.button !== 0 || drag || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,last:event.clientX,time:performance.now(),speed:0,started:false}
  })

  window.addEventListener('pointermove',event => {
    if (event.pointerId !== drag?.id) return
    const dx=event.clientX-drag.x
    const dy=event.clientY-drag.y

    if (!drag.started) {
      if (Math.abs(dy)>8 && Math.abs(dy)>Math.abs(dx)) { drag=null; return }
      if (Math.abs(dx)<7) return
      drag.started=true
      menu.setPointerCapture(event.pointerId)
      menu.classList.add('is-route-dragging')
    }

    const now=performance.now()
    const speed=(event.clientX-drag.last)/Math.max(8,Math.min(48,now-drag.time))
    drag.speed=.55*drag.speed+.45*speed
    drag.last=event.clientX
    drag.time=now

    const x=event.clientX-menu.getBoundingClientRect().left
    const first=center(links[0])
    const last=center(links.at(-1))
    const cx=clamp(x,first,last)
    const next=nearest(cx)
    const offset=Math.abs(cx-center(next))/Math.max(next.offsetWidth,1)
    const pull=reduced.matches?0:clamp(Math.abs(drag.speed)*.17+offset*.51,0,.48)
    const width=Math.min(next.offsetWidth*(1+pull),menu.clientWidth-7)
    const bias=reduced.matches?0:clamp(drag.speed/.95,-1,1)
    preview(next)
    position(clamp(cx-width/2+bias*8,3,menu.clientWidth-width-3),width,bias)
  },{passive:true})

  function release(event,commit) {
    if (event.pointerId!==drag?.id) return
    const moved=drag.started
    const choice=highlighted
    drag=null
    if (!moved) return
    if (menu.hasPointerCapture(event.pointerId)) menu.releasePointerCapture(event.pointerId)
    menu.classList.remove('is-route-dragging')
    suppressUntil=performance.now()+220
    preview(null)
    if (commit && choice) changePage(choice)
    else snap()
  }

  window.addEventListener('pointerup',event=>release(event,true))
  window.addEventListener('pointercancel',event=>release(event,false))
  menu.addEventListener('lostpointercapture',event=>{ if (event.target===menu) release(event,false) })

  menu.addEventListener('click',event => {
    if (event.detail && performance.now()<suppressUntil) {
      event.preventDefault()
      return
    }
    const a=event.target.closest('a[data-route]')
    if (!a || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    changePage(a)
  })

  menu.addEventListener('keydown',event => {
    const index=links.indexOf(event.target)
    if (index<0) return
    const jump={ArrowLeft:(index+links.length-1)%links.length,ArrowRight:(index+1)%links.length,Home:0,End:links.length-1}[event.key]
    if (jump===undefined) return
    event.preventDefault()
    links[jump].focus()
  })

  const headerEnd=header.querySelector('.masthead')
  const root=el('span','focus-entry')
  if (headerEnd) headerEnd.before(root)
  else header.append(root)
  if (headerEnd) root.append(headerEnd)

  const focusButton=el('button','orbit-focus-btn')
  focusButton.type='button'
  focusButton.setAttribute('aria-pressed','false')
  focusButton.innerHTML='<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" stroke-linecap="round"/></svg> Наблюдение'
  root.append(focusButton)

  const back=el('button','orbit-focus-exit')
  back.type='button'
  back.hidden=true
  back.innerHTML='<svg viewBox="0 0 18 18" width="13" height="13" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke-linecap="round"/></svg> Выйти'
  hero.append(back)

  let scrollPos=0

  function observe(on,returnFocus=true) {
    if (on && hero.hidden) return
    if (on===document.body.classList.contains('is-observing')) return
    if (on) scrollPos=window.scrollY
    document.body.classList.toggle('is-observing',on)
    focusButton.setAttribute('aria-pressed',String(on))
    back.hidden=!on
    document.dispatchEvent(new Event('orbit:focus-mode'))

    if (on) back.focus({preventScroll:true})
    else {
      if (returnFocus && !hero.hidden) {
        window.scrollTo({top:scrollPos,behavior:'instant'})
        focusButton.focus({preventScroll:true})
      }
    }
  }

  focusButton.addEventListener('click',()=>observe(true))
  back.addEventListener('click',()=>observe(false))
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && document.body.classList.contains('is-observing')) {
      event.preventDefault()
      observe(false)
    }
  })

  function followRoute() {
    focusButton.hidden=hero.hidden
    if (hero.hidden) observe(false,false)
    snap()

    const route=selected().dataset.route
    if (route===lastRoute) return
    if (lastRoute) {
      sweep(lastDirection)
      animateIn(lastDirection)
    }
    lastRoute=route
  }

  addEventListener('hashchange',()=>requestAnimationFrame(followRoute))
  new MutationObserver(followRoute).observe(menu,{subtree:true,attributes:true,attributeFilter:['aria-current']})
  new ResizeObserver(snap).observe(menu)
  followRoute()
})()
