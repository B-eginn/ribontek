/* One reversible timeline. Native scrolling stays in charge of the page. */
;(()=>{
  'use strict'
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
  const clamp=n=>Math.max(0,Math.min(1,n))
  const ease=t=>t*t*(3-2*t)
  const zone=(t,a,b)=>ease(clamp((t-a)/(b-a)))
  const slide=(x,y)=>'translate3d('+x+'px,'+y+'px,0)'
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const main=$('main'), route=$('.route'), meter=$('.read-meter')
  const launch=$('.launch'),deck=$('.deck'),studio=$('.studio'),stand=$('.stand')
  const mark=$('.sculpture'),canvas=$('#model'),toggle=$('#spin'),ground=$('.floor-shadow')
  const stats=all('.stats'),copy=$('.hero-copy'),dust=$('.dust'), orbit=$('.orbit')
  const choose=$('.choose'),lines=[...choose.children],planets=all('.planet'),arc=$('.arc')
  const runway=$('.runway'),catalog=$('.collection'),display=$('.exhibit'),menu=$('.picker')
  const names=all('.family'),pictures=all('.exhibit img'),counter=$('.directory b')
  const sectors=$('.industries'),units=all('.industry'),faq=$('.ask'),summary=all('.ask details')
  const trail=$('.trail'),stroke=$('#path'),lit=$('#traced'),bead=$('.bead')
  const bars=$('.stripes'),finish=$('.finish'),closing=$('.finish>div')
  let current=0,lastY=-1,frame=0,layout=true,metric={},flight=false,reel=false,small=false
  let manual=false,oldP=-1,oldI=-1
  bars.innerHTML=Array.from({length:48},(_,i)=>'<i style="flex:'+[1,3,1,2,4,1,1,2,3,1,3][i%11]+'"></i>').join('')
  function show(n){
    if(n===current)return
    current=n
    names.forEach((item,i)=>{
      item.classList.toggle('active',i===n)
      pictures[i].classList.toggle('selected',i===n)
    })
    counter.textContent='0'+(n+1)
  }
  names.forEach((item,i)=>{
    item.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){manual=true;show(i)}})
    item.addEventListener('focus',()=>{
      manual=true
      if(item.matches(':focus-visible')&&reel){
        const y=metric.y1+metric.range*i/(names.length-1)
        if(Math.abs(y-scrollY)>2)scrollTo({top:y,behavior:'instant'})
      }
      show(i)
    })
  })
  function resume(){manual=false;queue()}
  menu.addEventListener('pointerleave',resume)
  menu.addEventListener('focusout',resume)
  // Tabbing to a control inside the other half of the sticky scene reveals that half.
  deck.addEventListener('focusin',e=>{
    if(!flight || !e.target.matches(':focus-visible'))return
    if(choose.contains(e.target)&&oldP<.8)scrollTo({top:metric.distance,behavior:'instant'})
    else if(studio.contains(e.target)&&oldP>.17)scrollTo({top:0,behavior:'instant'})
  })
  // The dots form the actual two parts of the mark, then peel away like a print screen.
  const board=$('#printing'),ctx=board.getContext('2d'),dots=[]
  if(ctx){
    const ink=new Path2D('M-94 96V-96H6C47-96 75-72 75-34C75 6 46 32 6 32H-47V96Z')
    const tape=new Path2D('M-26-24C-25-14-19-9-9 0L96 96H27L-45 23C-59 7-54-12-26-24Z')
    for(let y=-93;y<96;y+=6)for(let x=-93;x<96;x+=6){
      const orange=ctx.isPointInPath(tape,x,y)
      if(orange || ctx.isPointInPath(ink,x,y)&&Math.hypot(x-1.5,y+34.3)>31.2){
        const f=(Math.sin(x*3.7+41.7*y)+1)*.5
        dots.push({x,y,f,orange,order:clamp(.5+x/520+y/486+.11*f)})
      }
    }
  }
  let drawn=-1
  function halftone(v,leave){
    if(!ctx)return
    const enter=zone(v,.02,.46)
    board.style.opacity=enter*(1-leave)
    const key=Math.round((enter+leave)*120)
    if(drawn===key)return
    drawn=key
    if(!enter || leave>=1)return
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,720,720)
    ctx.translate(360,360)
    ctx.scale(3.07,3.07)
    for(const d of dots){
      const grow=zone(enter,d.order*.43,.56+d.order*.44)
      const shed=zone(leave,d.order*.5,.5+d.order*.5)
      const t=grow*(1-shed)
      if(t<.01)continue
      const a=(1-grow)*.88-shed*.43
      const r=1+(1-t)*(.5+d.f*1.3)
      const x=(d.x*Math.cos(a)-d.y*Math.sin(a))*r
      const y=(d.y*Math.cos(a)+d.x*Math.sin(a))*r
      ctx.fillStyle=d.orange?'#ff6501':'#01204c'
      ctx.beginPath()
      ctx.arc(x,y,2.55*t,0,Math.PI*2)
      ctx.fill()
    }
  }
  function measure(){
    small=innerWidth<=700
    const enabled=!reduced.matches
    flight=enabled && innerHeight>=(small?620:560)
    reel=enabled && innerHeight>=(small?555:540)
    main.classList.toggle('flying',flight)
    main.classList.toggle('reel',reel)
    main.style.setProperty('--travel',(small?107:112)+'svh')
    // Read layout coordinates only. Transformed outgoing copy extends the scroll box
    // while the scene is pinned, including when a FAQ changes the document height.
    const heroHeight=copy.offsetTop+copy.offsetHeight+(innerWidth<=900?92:0)
    if(flight && (heroHeight>studio.clientHeight+3 || choose.offsetHeight+(small?orbit.offsetHeight+148:120)>deck.clientHeight)){
      flight=false;main.classList.remove('flying')
    }
    if(reel && (menu.offsetHeight+(small?display.offsetHeight+142:80)>catalog.clientHeight)){
      reel=false;main.classList.remove('reel')
    }
    const a=stand.getBoundingClientRect(),b=orbit.getBoundingClientRect(),root=route.getBoundingClientRect()
    const center=(a,b)=>b.left+b.width/2-a.left-a.width/2
    const top=el=>el.getBoundingClientRect().top-root.top
    const R=runway.getBoundingClientRect(),height=root.height,width=root.width
    const y0=(flight?R.top-root.top-deck.clientHeight+b.top-deck.getBoundingClientRect().top:b.top-root.top)+b.height*(small?.92:.97)
    const y1=top(runway),y2=top(sectors),y3=top(faq)
    const x0=b.left+b.width/2-root.left,x1=width*.507
    const x2=Math.max(10,(width-sectors.querySelector('a').offsetWidth)*.24)
    const x3=width*.399
    const radius=Math.min(157,width*.092)
    const first=Math.min(radius,(y1-y0)*.8)
    // Route in real CSS pixels so the drawing head travels exactly at reading height.
    const corner=(xa,xb,y,r)=>{
      const sign=Math.sign(xb-xa)
      return ' V'+(y-r)+' Q'+xa+' '+(y-r*.25)+' '+(xa+sign*r*.86)+' '+(y-r*.21)+
       ' L'+(xb-sign*r*.86)+' '+(y+r*.21)+' Q'+xb+' '+(y+r*.25)+' '+xb+' '+(y+r)
    }
    let curve='M'+x0+' '+y0+corner(x0,x1,y1,first)+corner(x1,x2,y2,radius)+corner(x2,x3,y3,radius)+' V'+height
    if(small)curve='M'+width*.032+' '+Math.max(y0,0)+' V'+height
    stroke.setAttribute('d',curve)
    trail.setAttribute('viewBox','0 0 '+width+' '+height)
    const length=stroke.getTotalLength()
    lit.style.strokeDasharray=length+' '+length
    trail.dataset.ready='true'
    metric={
      dx:center(a,b),dy:b.top+b.height/2-a.top-a.height/2,
      scale:b.width*.35/a.width,diam:b.width,
      distance:Math.max(1,launch.offsetHeight-deck.offsetHeight),
      length,y0,y1,y2,y3,height,range:Math.max(1,R.height-catalog.offsetHeight),
      layers:units.map(item=>[top(item),item.offsetHeight]),
      details:summary.map(item=>top(item)),end:top(finish),page:document.documentElement.scrollHeight
    }
    oldP=oldI=-1
    layout=false
  }
  function drawFlight(p,exit){
    if(oldP===p&&oldI===exit)return
    oldP=p;oldI=exit
    const m=metric,f=flight?zone(p,.015,.87):0
    const close=flight?zone(p,.065,.365):0
    const open=flight?zone(p,.24,.78):1
    studio.style.setProperty('--paper',zone(f,.1,.94))
    dust.style.opacity=1-f
    copy.style.opacity=1-close
    copy.style.transform=slide(0,close*62)
    stats.forEach((s,i)=>{
      s.style.opacity=1-close
      s.style.transform=slide((i?1:-1)*close*130,0)
    })
    toggle.style.opacity=1-close
    studio.style.pointerEvents=close>.93?'none':''
    mark.style.pointerEvents=f>.01?'none':''
    ground.style.opacity=1-f
    mark.style.transform=flight?slide(m.dx*f,m.dy*f-Math.sin(f*Math.PI)*Math.min(innerHeight*.085,90))+' scale('+(1+(m.scale-1)*f)+')':''
    canvas.travel=f
    choose.style.pointerEvents=open<.62?'none':'auto'
    lines.forEach((line,i)=>{
      const n=flight?zone(p,.32+i*.062,.56+i*.065):1
      line.style.opacity=n
      line.style.translate='0 '+(1-n)*44+'px'
    })
    arc.style.opacity=open
    arc.style.transform='rotate('+(f*55+exit*44)+'deg) scale('+(.67+.33*open)+')'
    planets.forEach((el,i)=>{
      const t=flight?zone(p,.24+i*.032,.71+i*.035):1
      const angle=(i*60-16+101*(1-t)+27*f+exit*38)*Math.PI/180
      const radius=m.diam*(.365+.016*Math.cos(i*2.1)+exit*.05)*(.18+.82*t)
      el.style.opacity=zone(t,.06,.54)
      el.style.transform='translate(-50%,-50%) '+slide(Math.sin(angle)*radius,-Math.cos(angle)*radius)+' scale('+(.22+t*(.78+.066*Math.cos(i*3.1)))+')'
    })
  }
  function trace(y){
    const m=metric
    if(y<m.y0-1){lit.style.strokeDashoffset=m.length;bead.style.opacity=0;bead.style.transform='translate3d(0px,0px,0)';return}
    bead.style.opacity=1-zone(y,m.height-14,m.height+5)
    let l=0,r=m.length
    for(let j=0;j<16;j++){
      const k=(l+r)/2
      if(stroke.getPointAtLength(k).y<y)l=k
      else r=k
    }
    const pt=stroke.getPointAtLength(r)
    lit.style.strokeDashoffset=m.length-r
    bead.style.transform=slide(pt.x,pt.y)
  }
  let glide,stamp
  function update(now){
    frame=0
    if(layout)measure()
    const y=Math.max(0,scrollY),v=innerHeight,m=metric,calm=reduced.matches
    if(y!==lastY)manual=false
    lastY=y
    const depart=flight?clamp(y/m.distance):0
    // Dampen individual wheel notches without intercepting touch or browser scrolling.
    const lag=now-stamp
    stamp=now
    if(!flight || glide==null || !Number.isFinite(lag) || y>m.distance+v*.15 || Math.abs(depart-glide)>.55)glide=depart
    else{
      const dt=lag>110?20:Math.max(1,lag)
      glide+=(depart-glide)*(1-Math.exp(-dt/83))
      if(Math.abs(glide-depart)>.0004)queue()
      else glide=depart
    }
    drawFlight(glide,calm?0:clamp((y+v-m.y1)/v))
    const q=calm?1:clamp((v+y-m.y1)/v),prog=clamp((y-m.y1)/m.range)
    if(!manual && !calm){
      const n=reel?Math.min(4,Math.floor(.23+prog*4.54)):Math.floor(4.999*clamp((v*.52-menu.getBoundingClientRect().top)/menu.offsetHeight))
      show(n)
    }
    if(!calm){
      meter.style.transform='scaleX('+clamp(y/Math.max(1,m.page-v))+')'
      trace(y+v*.59)
    }
    // The first photo shares one mix with the dots, independent of product tab fades.
    const reveal=calm || !ctx?1:zone(q,.56,.89)
    halftone(q,reveal)
    display.style.setProperty('--present',reveal)
    menu.style.opacity=calm?1:zone(q,.13,.60)
    menu.style.translate='0 '+(calm?0:54*(1-zone(q,.12,.64)))+'px'
    names.forEach((el,i)=>{
      const t=calm?1:zone(q,.17+i*.05,.58+i*.055)
      el.style.translate=(1-t)*50+'px 0'
      el.style.opacity=t
    })
    const head=sectors.querySelector('h2')
    const title=calm?1:zone((v+y-m.y2)/v,.09,.46)
    head.style.translate='0 '+((1-title)*50)+'px'
    head.style.opacity=title
    for(const [i,item] of units.entries()){
      const [start,h]=m.layers[i]
      const reach=(v+y-start)/v,t=calm?1:zone(reach,.01,.31)
      const focus=calm?1:zone(reach,.09,.38)*(1-zone(reach,.6,.95))
      item.classList.toggle('lit',!calm&&y+.59*v>=start&&y+.59*v<start+h)
      item.style.opacity=.15+.85*t
      item.style.translate='0 '+(1-t)*36+'px'
      item.style.setProperty('--zoom',1+.19*(1-focus))
      item.style.setProperty('--grey',.88*(1-focus))
      item.style.setProperty('--level',calm?0:zone(reach,.21,.49))
      item.querySelector('figure').style.clipPath='inset(0 '+((1-t)*100)+'% 0 0 round 14px)'
    }
    summary.forEach((el,i)=>{
      const t=calm?1:zone((v+y-m.details[i])/v,.015,.23)
      el.style.opacity=t
      el.style.translate=(1-t)*34+'px 0'
    })
    const finishProgress=calm?1:zone((v+y-m.end)/Math.min(v*.55,finish.offsetHeight),.01,.98)
    closing.style.opacity=.15+.85*finishProgress
    closing.style.translate='0 '+((1-finishProgress)*44)+'px'
    if(finishProgress!==bars.step){
      bars.step=finishProgress
      Array.from(bars.children).forEach((line,i)=>line.style.transform='scaleY('+zone(finishProgress,i*.009,.45+i*.011)+')')
    }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  function refresh(){layout=true;queue()}
  addEventListener('scroll',queue,{passive:true})
  addEventListener('resize',refresh)
  addEventListener('pageshow',refresh)
  reduced.addEventListener('change',refresh)
  document.fonts.ready.then(refresh)
  new ResizeObserver(refresh).observe(route)
  update()
})()
