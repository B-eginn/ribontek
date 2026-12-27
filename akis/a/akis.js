(() => {
  'use strict'
  const one = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const clamp = v => Math.min(1, Math.max(0, v))
  const header = one('.capsule')
  const nav = one('#nav')
  const narrow = matchMedia('(max-width:900px)')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const groups = all('.nav-group')
  function openGroup(active){
    groups.forEach(group=>{
      group.classList.toggle('on',group===active)
      group.querySelector('button').setAttribute('aria-expanded',String(group===active))
    })
  }
  groups.forEach(group=>{
    const button=group.querySelector('button')
    let openedByHover=false
    button.addEventListener('click',e=>{
      const keepOpen=openedByHover && e.detail>0 && !narrow.matches
      openGroup(!keepOpen && group.classList.contains('on') ? null : group)
      openedByHover=false
    })
    group.addEventListener('pointerenter',e=>{
      if(!narrow.matches && e.pointerType==='mouse'){
        openedByHover=!group.classList.contains('on')
        openGroup(group)
      }
    })
    group.addEventListener('pointerleave',e=>{
      if(!narrow.matches && e.pointerType==='mouse' && !group.contains(document.activeElement))openGroup(null)
    })
    group.addEventListener('focusout',e=>{
      if(e.relatedTarget && !group.contains(e.relatedTarget))openGroup(null)
    })
  })
  document.addEventListener('keydown',e=>{
    const group=one('.nav-group.on')
    if(e.key==='Escape' && group){
      e.stopImmediatePropagation()
      openGroup(null)
      group.querySelector('button').focus()
    }
  },true)
  document.addEventListener('click',e=>{if(!e.target.closest('.nav-group'))openGroup(null)})
  header.addEventListener('focusin',()=>header.classList.remove('is-away'))
  narrow.addEventListener('change',()=>openGroup(null))
  let last=scrollY, queued=false
  function update(){
    queued=false
    const y=Math.max(0,scrollY)
    header.classList.toggle('raised',y>32)
    if(Math.abs(y-last)>6 || y<90) {
      const hide=y>130 && y>last && !header.matches(':focus-within') && !nav.classList.contains('expanded') && !calm.matches
      header.classList.toggle('is-away',hide)
      if(hide)openGroup(null)
      last=y
    }
  }
  function schedule(){if(!queued){queued=true; requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule,{passive:true})
  if(!one('.studio')){update();return}

  const dust=one('.dust')
  let seed=489
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<94;i++){
    const speck=document.createElement('i')
    const size=1+Math.pow(random(),4)*15
    const x=random()**1.24*48
    const color=['#f5f9ff','#ffffff','#ffe7ce','#fff3e7'][i%4]
    speck.style.cssText='left:'+(i%2?x:100-x)+'%;top:'+(8+random()*78)+'%;width:'+size+'px;height:'+size+'px;background:'+color+';filter:blur('+(size*.22)+'px);animation-duration:'+(3+random()*5)+'s;animation-delay:-'+(random()*7)+'s'
    dust.append(speck)
  }
  function introduce(){
    if(calm.matches)return
    for(const [i,node] of all('.hero-copy>*').entries()){
      node.style.animationDelay=(.24+i*.16)+'s'
      node.classList.add('line-in')
    }
    const counts=all('[data-count]')
    const begin=performance.now()
    function count(now){
      const t=clamp((now-begin-190)/1220)
      for(const el of counts)el.textContent=Math.round(Number(el.dataset.count)*(1-(1-t)**3))
      if(t<1 && !calm.matches)requestAnimationFrame(count)
      else counts.forEach(el=>el.textContent=el.dataset.count)
    }
    requestAnimationFrame(count)
    all('.stat').forEach((a,i)=>a.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:790,delay:200+90*i,easing:'cubic-bezier(.2,.7,.17,1)',fill:'backwards'}))
  }
  if(one('#rt-stage'))addEventListener('akis:reveal',introduce,{once:true})
  else introduce()
  update()
})()
