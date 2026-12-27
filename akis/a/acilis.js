/* Runs before the page is painted. No stored flag is required for file:// use. */
;(() => {
  'use strict'
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const visit=performance.getEntriesByType('navigation')[0]?.type
  const option=new URLSearchParams(location.search).get('intro')
  if(motion.matches || location.hash || visit==='back_forward' || option==='0' || !window.AbortController)return
  try {
    const key='ribontek:akis:opening'
    if(option!=='1' && visit!=='reload' && sessionStorage.getItem(key))return
    sessionStorage.setItem(key,'1')
  }catch{ /* A new local-file visit can still play without access to storage. */ }

  const stage=document.createElement('div')
  stage.id='rt-stage'
  stage.innerHTML=`
    <div class="rt-room" aria-hidden="true">
      <div class="rt-dust"></div><div class="rt-floor"></div><div class="rt-pool"></div>
      <div class="rt-word"><img src="a/logo.png" alt=""></div>
    </div>
    <div class="rt-actor" aria-hidden="true"></div><div class="rt-flash" aria-hidden="true"></div>
    <button aria-label="Açılışı geç" type="button">Atla
      <svg width="17" height="17" viewBox="0 0 18 18" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m4 4 6 5-6 5M14 4v10"/></svg>
    </button>`
  const q=s=>stage.querySelector(s)
  const room=q('.rt-room'), pool=q('.rt-pool'), title=q('.rt-word'), actor=q('.rt-actor')
  const flare=q('.rt-flash'), skip=q('button')
  let seed=21
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  q('.rt-dust').innerHTML=Array.from({length:58},()=>{
    const x=rand()*100,y=rand()*66,w=1+rand()**3*4
    return `<i style="--x:${x}%;--y:${y}%;--w:${w}px;--intensity:${.06+rand()*.44};filter:blur(${w*.28}px)"></i>`
  }).join('')
  const events=new AbortController()
  const options={passive:true,signal:events.signal}
  let canvas,home,pose,side,cx,cy,opened=false,completed=false,begin,done
  const guard=setTimeout(finish,4800)
  function reveal(){
    if(opened)return
    opened=true
    window.dispatchEvent(new Event('akis:reveal'))
  }
  function finish(){
    if(completed)return
    completed=true
    clearTimeout(guard)
    events.abort()
    if(canvas)home.appendChild(canvas)
    stage.remove()
    reveal()
    if(done)done()
  }
  stage.addEventListener('click',finish,options)
  for(const event of ['wheel','touchmove','pagehide','scroll']) window.addEventListener(event,finish,options)
  addEventListener('keydown',e=>{
    if(['Escape','Tab','Enter',' ','PageDown','ArrowDown','End'].includes(e.key))finish()
  },options)
  motion.addEventListener('change',finish,options)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},options)
  const ease=t=>t*t*(3-2*t)
  const ramp=(v,a,b)=>ease(Math.max(0,Math.min(1,(v-a)/(b-a))))
  function measure(){
    if(!home)return
    pose=home.getBoundingClientRect()
    side=parseFloat(getComputedStyle(actor).width)
    cx=pose.x+pose.width/2-stage.clientWidth/2
    cy=pose.y+pose.height/2-stage.clientHeight/2
  }
  function mount(surface,onDone){
    canvas=surface
    home=canvas.parentNode
    done=onDone
    measure()
    if(!side || scrollY>2 || getComputedStyle(stage).position!=='fixed'){finish();return}
    actor.appendChild(canvas)
    // Mobile browsers can resize as the initial viewport and toolbars settle.
    window.addEventListener('resize',measure,options)
  }
  // The WebGL and frame-sequence paths share one clock and one final camera pose.
  function advance(now){
    if(begin===undefined)begin=now
    const t=(now-begin)/1000
    if(t>=2.76){finish();return null}
    const exit=ramp(t,1.98,2.76)
    const fade=ramp(t,2.06,2.72)
    if(t>=1.89)reveal()
    const y=side*(-.084)*(1-exit)+cy*exit
    const size=.51+.49*exit
    const pixels=.51*side*(1-exit)+pose.width*exit
    actor.style.transform='translate3d('+(cx*exit)+'px,'+y+'px,0) scale('+(pixels/(side*size))+')'
    room.style.opacity=1-fade
    room.style.setProperty('--drift',(-6+6*t)+'%')
    skip.style.opacity=1-ramp(t,1.87,2.21)
    pool.style.opacity=ramp(t,.22,1.05)*(1-exit)
    const word=ramp(t,.85,1.39)
    title.style.opacity=word*(1-ramp(t,1.94,2.27))
    title.style.clipPath='inset(0 '+(100-100*word)+'% 0 0)'
    const scan=ramp(t,.92,1.86)
    const flash=Math.pow(Math.sin(scan*Math.PI),5)
    flare.style.opacity=.5*flash
    flare.style.transform='translate(-50%,-50%) translateX('+((scan-.5)*88)+'%) rotate(-8deg)'
    return {t,exit,scan,scale:size,part:1-ramp(t,0,1.12)}
  }
  Object.assign(stage,{mount,advance,finish})
  document.body.prepend(stage)
})()
