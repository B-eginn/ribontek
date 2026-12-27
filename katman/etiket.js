(() => {
'use strict'
const scene=document.querySelector('.scene'), panel=scene.parentElement, screen=scene.querySelector('canvas'), view=screen.getContext('2d')
const controls=Array.from(document.querySelectorAll('[data-layer-id]')), caption=document.querySelector('#caption'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
const descriptions=[
 'Kâğıt veya film kaplaması, ribon seçimini etkiler.',
 'Yapışkanı, ambalajın dokusuna ve sıcaklığına göre seçin.',
 'Taşıyıcı, etiketi yazıcıdan geçirir. Enini ayrıca ölçün.'
]
const S=1.75,L=960,H=L/2,angle=.78,flat=.91,phi=Math.acos(flat),depth=Math.sin(phi)
const paper=()=>{const c=document.createElement('canvas'); c.width=L*S; c.height=L*S; return c.getContext('2d')}
const base=paper(),front=paper(),back=paper(),plate=paper()
let seed=247
const rand=()=>(seed=seed*16807%2147483647)/2147483647
function material(ctx,kind){
 let w=kind?694:744,h=kind?456:506
 ctx.save()
 ctx.scale(S,S);ctx.translate(H,H);ctx.rotate(-angle);ctx.translate(-w/2,-h/2)
 ctx.beginPath();ctx.roundRect(0,0,w,h,kind?24:2);ctx.clip()
 let ramp=ctx.createLinearGradient(0,0,w,h)
 const stops=[['#f5eed8','#ebdfc4','#cbb696'],['#fffef9','#fffdf6','#ded7cd'],['#ebdcc4','#fcf4e6','#f9f7ed']][kind]
 stops.forEach((t,i)=>ramp.addColorStop(i/2,t))
 ctx.fillStyle=ramp;ctx.fillRect(0,0,w,h)
 if(!kind){
  ctx.strokeStyle='#876744';ctx.globalAlpha=.32;ctx.lineWidth=1.3
  for(let x=12;x<w;x+=72)for(let y=12;y<h;y+=69){
   ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+5,y);ctx.moveTo(x,y-5);ctx.lineTo(x,y+5);ctx.stroke()
  }
  ctx.globalAlpha=1
  ctx.strokeStyle='#ad987d';ctx.lineWidth=2;ctx.strokeRect(0,0,w,h)
  ctx.shadowColor='#654b33';ctx.shadowBlur=9
  ctx.beginPath();ctx.roundRect(26,27,w-52,h-52,22);ctx.strokeStyle='#73553d66';ctx.lineWidth=1.5;ctx.stroke()
 }
 if(kind===1){
  const ink='#1b1916'
  function txt(t,x,y,size,weight=610,spacing=0.005){
   ctx.fillStyle=ink;ctx.font=weight+' '+size+'px Inter, Arial, sans-serif';ctx.letterSpacing=size*spacing+'px';ctx.fillText(t,x,y)
  }
  function rect(x,y,w,h){ctx.fillStyle=ink;ctx.fillRect(x,y,w,h)}
  txt('RibonTek',31,143,123,665,-.068)
  ctx.save();ctx.translate(601,99);ctx.fillStyle='#ef4120'
  for(let j=0;j<3;j++){
   ctx.beginPath();ctx.moveTo(-47,-17+j*23);ctx.lineTo(0,-35+j*23);ctx.lineTo(47,-17+j*23);ctx.lineTo(0,j*23);ctx.fill()
   ctx.fillStyle=j===0?'#ed4120':'#ed4120'
  }
  ctx.restore()
  rect(39,187,w-78,2)
  txt('RİBON VE ETİKET',40,222,19,680,.018)
  txt('TERMAL TRANSFER',293,222,19,680,.018)
  rect(39,242,w-78,2)
  let x=42
  for(let i=0;x<390;i++){const width=[2.3,2.3,5.2,7.2,3.7][Math.floor(rand()*5)];rect(x,281,width,93);x+=width+(rand()>.6?5.5:3.1)}
  txt('R  I  B  O  N  T  E  K  .  C  O  M',42,407,19,560,.074)
  ctx.strokeStyle=ink;ctx.lineWidth=9
  ctx.beginPath();ctx.moveTo(518,366);ctx.lineTo(610,284);ctx.lineTo(610,349);ctx.moveTo(610,284);ctx.lineTo(544,284);ctx.stroke()
 }
 if(kind===2){
  ctx.globalAlpha=.06;ctx.fillStyle='#a29076'
  for(let y=0;y<h;y+=3)for(let x=(y%2)*1.5;x<w;x+=3)ctx.fillRect(x,y,1,1)
 }
 ctx.restore()
 let texture=ctx.getImageData(0,0,L*S,L*S),d=texture.data
 for(let i=0;i<d.length;i+=4)if(d[i+3]>0){let g=(rand()+rand()-1)*15;d[i]+=g;d[i+1]+=g;d[i+2]+=g}
 ctx.putImageData(texture,0,0)
}
let layer=0, state=-1, task, made=false
function draw(p){
 const knee=p<0?149-p*284:149-p*122, radius=78+Math.max(0,p)*9
 const turn=2.34-Math.max(0,p-1)*.42
 const edge=radius*(1-depth), end=radius*(Math.sin(turn+phi)-depth)
 const offset=H+knee*flat
 const W=L*S
 // Project the cylindrical fold into a section perpendicular to its axis.
 function surface(x,reverse){
  if(!reverse&&x<=0)return knee+x/flat
  if(reverse&&x<end)return knee+radius*turn+(x-end)/Math.cos(turn+phi)
  const t=Math.asin(Math.min(1,x/radius+depth))
  return knee+radius*((reverse?Math.PI-t:t)-phi)
 }
 plate.clearRect(0,0,W,W)
 const split=Math.round((offset+edge)*S)
 const fold=Math.round(offset*S)
 plate.drawImage(front.canvas,0,0,(H+knee)*S,W,H*(1-flat)*S,0,fold-H*(1-flat)*S,W)
 function bend(reverse){
  const start=reverse?Math.max(0,Math.floor((offset+end+Math.cos(turn+phi)*(H-knee-radius*turn))*S)):fold
  const finish=Math.min(split,W)
  if(start>finish)return
  const tex=reverse?back:front
  for(let x=start;x<finish;x+=1){
   const u=surface(x/S-offset,reverse),v=surface((x+1)/S-offset,reverse)
   plate.drawImage(tex.canvas,(H+Math.min(u,v))*S,0,Math.max(.5,Math.abs(u-v)*S),W,x,0,1,W)
  }
 }
 bend(false)
 plate.globalCompositeOperation='source-atop'
 let g=plate.createLinearGradient(fold-70*S,0,split,0)
 g.addColorStop(0,'#b29d7c00');g.addColorStop(.6,'#aa957215');g.addColorStop(1,'#342314a6')
 plate.fillStyle=g;plate.fillRect(0,0,W,W)
 plate.globalCompositeOperation='source-over'
 view.clearRect(0,0,screen.width,screen.height)
 view.save()
 const k=1.45-Math.max(0,p-1)*.19
 view.translate(700+Math.max(0,p-1)*85,580+Math.max(0,p-1)*58);view.scale(k,k);view.rotate(.545);view.translate(-H,-H)
 function liner(){view.drawImage(base.canvas,H*(1-flat),0,L*flat,L)}
 view.save()
 view.shadowOffsetY=45;view.shadowOffsetX=14;view.shadowBlur=64;view.shadowColor='#5a1206a8';liner()
 view.shadowOffsetY=12;view.shadowBlur=16;view.shadowColor='#50170433';liner()
 view.restore()
 view.save();view.translate(1.8,2.8);liner();view.restore();liner()
 view.drawImage(plate.canvas,0,0,L,L)
 plate.clearRect(0,0,W,W)
 bend(true)
 plate.globalCompositeOperation='source-atop'
 const width=radius*2.8*S
 g=plate.createLinearGradient(split-width,0,split,0)
 ;[[0,'#8b705426'],[.4,'#fff9ee10'],[.59,'#fffefa5c'],[.73,'#e1d7c961'],[.87,'#725d47a3'],[.95,'#3d3124c8'],[1,'#150e09df']].forEach(([x,c])=>g.addColorStop(x,c))
 plate.fillStyle=g;plate.fillRect(0,0,W,W)
 plate.globalCompositeOperation='source-over'
 view.save()
 view.shadowColor='#25140491';view.shadowOffsetY=43;view.shadowOffsetX=21;view.shadowBlur=53;view.drawImage(plate.canvas,0,0,L,L)
 view.shadowOffsetY=9;view.shadowBlur=14;view.shadowColor='#28190f34';view.drawImage(plate.canvas,0,0,L,L)
 view.restore();view.restore()
}
function run(to,ms){
 cancelAnimationFrame(task)
 if(!made)return
 if(reduce.matches){draw(state=to);return}
 let begin=performance.now(), from=state
 function move(t){
  const u=Math.min(1,Math.max(0,(t-begin)/ms)),f=u*u*(3-2*u)
  draw(state=from+(to-from)*f)
  if(u<1)task=requestAnimationFrame(move)
 }
 task=requestAnimationFrame(move)
}
function select(i,ms=780){
 layer=i;panel.dataset.layer=i
 controls.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 caption.textContent=descriptions[i]
 run(i,ms)
}
controls.forEach((b,i)=>b.addEventListener('click',()=>select(i)))
let drag=null,suppressClick=false
scene.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!made)return
 suppressClick=false
 drag={id:e.pointerId,start:e.clientX,from:layer,target:layer}
 scene.setPointerCapture(e.pointerId)
})
scene.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const dx=drag.start-e.clientX
 if(!suppressClick&&Math.abs(dx)<7)return
 suppressClick=true
 drag.target=Math.max(0,Math.min(2,drag.from+dx*4/scene.clientWidth))
 cancelAnimationFrame(task)
 if(!reduce.matches)task=requestAnimationFrame(()=>{if(drag)draw(state=drag.target)})
})
function endDrag(e){
 if(!drag||e.pointerId!==drag.id)return
 if(suppressClick)select(e.type==='pointercancel'?layer:Math.round(drag.target),300)
 drag=null
}
scene.addEventListener('pointerup',endDrag)
scene.addEventListener('pointercancel',endDrag)
scene.addEventListener('click',e=>{
 if(suppressClick&&e.detail){suppressClick=false;return}
 select((layer+1)%3)
})
scene.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  select((layer+(e.key==='ArrowRight'?1:2))%3)
 }
})
document.fonts.ready.then(()=>{
 material(base,0);material(front,1);material(back,2)
 made=true
 // The opening already animates the fold. Draw the final pose just once beneath it.
 if(document.getElementById('rt-opening'))draw(state=layer)
 else run(layer,1040)
})
})()

