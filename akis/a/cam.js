/* RibonTek · a pair of bevelled glass solids, centred on a shared vertical axis. */
(() => {
  'use strict'
  const T=window.THREE
  const wrap=document.getElementById('model')
  const canvas=document.getElementById('crystal')
  const shadow=document.querySelector('.floor-shadow')
  const control=document.getElementById('spin')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const dust=document.querySelectorAll('.dust i')
  if(!wrap)return
  let opening=document.getElementById('rt-stage')
  let renderer, draw
  try {
    const context=T && canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
    if(context)renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  } catch { /* Use the pre-rendered rotation on devices without WebGL. */ }

  function setupWebGL(){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(19,1,.1,30)
  const group=new T.Group()
  scene.add(group)
  camera.position.set(0,.08,6.88)
  camera.lookAt(0,0,0)
  renderer.setClearColor(0,0)
  const back=new T.Shape()
  back.moveTo(-.94,-.935)
  back.lineTo(-.94,.931)
  back.quadraticCurveTo(-.94,.965,-.894,.965)
  back.lineTo(.06,.965)
  back.bezierCurveTo(.47,.965,.753,.717,.753,.336)
  back.bezierCurveTo(.753,-.055,.457,-.316,.063,-.316)
  back.lineTo(-.475,-.316)
  back.lineTo(-.475,-.934)
  back.quadraticCurveTo(-.475,-.965,-.505,-.965)
  back.lineTo(-.908,-.965)
  back.quadraticCurveTo(-.94,-.965,-.94,-.935)
  const hole=new T.Path()
  // Close precisely so the bore has a continuous, polished inner wall.
  hole.moveTo(.327,.343)
  hole.bezierCurveTo(.327,.5153,.1873,.655,.015,.655)
  hole.bezierCurveTo(-.1573,.655,-.297,.5153,-.297,.343)
  hole.bezierCurveTo(-.297,.1707,-.1573,.031,.015,.031)
  hole.bezierCurveTo(.1873,.031,.327,.1707,.327,.343)
  back.holes.push(hole)

  const strip=new T.Shape()
  strip.moveTo(-.26,.244)
  strip.bezierCurveTo(-.248,.145,-.195,.088,-.094,.002)
  strip.lineTo(.957,-.965)
  strip.lineTo(.271,-.965)
  strip.lineTo(-.449,-.226)
  strip.bezierCurveTo(-.593,-.072,-.535,.12,-.26,.244)

  // A procedural studio reflection model keeps the glass readable at the edge and from behind.
  const vertexShader=`
    varying vec3 vN,vPos,vP;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      vN=normalMatrix*normal;vPos=p.xyz;vP=position;
      gl_Position=projectionMatrix*p;
    }`
  const fragmentShader=`
    varying vec3 vN,vPos,vP;
    uniform float ribbon;
    uniform float depth;
    uniform float seconds;
    uniform float night;
    uniform float sweep;
    float band(float x,float h,float w){
      float d=(x-h)/w;return exp(-d*d);
    }
    void main(){
      vec3 N=normalize(vN), V=normalize(-vPos);
      vec3 P=vP;
      vec3 R=reflect(-V,N);
      float nv=max(0.,dot(N,V));
      float fres=pow(1.-nv,3.);
      float face=abs(N.z);
      float tilt=P.y*.28+P.x*.22;
      float roll=.5+.5*sin(seconds*.71);
      float u=R.x+.135*R.y+.094*P.y+.071*P.x;
      float v=R.y+.16*P.x;
      float front=smoothstep(depth-.036,depth,abs(P.z));
      float bevel=band(abs(P.z),depth-.014,.012);
      float edge=pow(1.-abs(N.z),.6);
      vec3 low=mix(vec3(.003,.038,.133),vec3(.58,.103,.004),ribbon);
      vec3 high=mix(vec3(.008,.184,.452),vec3(1.1,.407,.008),ribbon);
      vec3 rim=mix(vec3(.47,.705,1.),vec3(1.,.71,.45),ribbon);
      vec3 glare=mix(vec3(.91,.958,1.),vec3(1.,.94,.86),ribbon);
      float diagonal=(P.x+P.y)*1.2;
      float diff=.45+.23*tilt+.22*R.y+.07*R.x+.12*P.y+.21*band(diagonal,-.49,.23);
      vec3 c=mix(low,high,clamp(diff+.28*ribbon,0.,1.));
      float side=.27+.52*pow(abs(sin(u*4.+.9)),2.)+.13*band(v,.02,.26);
      c*=mix(side,1.,front);
      c+=rim*.12*band(u,.2-.75*roll,.28);
      c+=rim*.031*sin(P.x*2.8+P.y*2.-seconds*.36);
      // Large windows, narrow strip lights and a white floor reflected by the fillets.
      float panels=band(u,.79,.115)*.42+band(u,-.67,.12)*.51+band(v,.48,.14)*.40;
      float glint=band(u,.71,.014)*.88+band(u,-.62,.023)*.74+band(v,.76,.046)*.95
          +band(v,-.72,.028)*.91+band(u,-.94,.052)*.6;
      float skim=band(u,.87,.13)*band(v,.13,.28)+band(u,-.8,.1)*band(v,-.2,.37);
      float line=band(abs(P.z),depth-.003,.0027);
      c+=glare*(panels*(.1+.8*edge)+glint*(.04+1.2*edge)+skim*.31);
      float ribs=band(abs(P.z),depth-.006,.0017)+band(abs(P.z),depth-.029,.002);
      c+=glare*ribs*(.52+.23*sin(P.x*3.6+P.y*6.1+seconds*.65));
      c+=rim*band(abs(P.z),depth-.062,.009)*(.5+.25*sin(R.x*13.));
      c+=glare*band(v,.73,.085)*band(u,.28,.42);
      c*=1.-.51*bevel*(1.-.5*glint);
      c+=rim*(line*.48+fres*.49);
      c+=rim*pow(edge,2.)*band(v,-.16,.075);
      c+=glare*.29*band(u+P.x*.12,.65*sin(seconds*.93),.22)*.32;
      c=mix(c,low*.52,pow(1.-nv,8.)*.82);
      vec3 tint=mix(vec3(.17,.57,.8),vec3(1.04,.75,.36),ribbon);
      c*=mix(vec3(1.),tint,front*.93);
      // A travelling strip light refracts at the junction of the two pieces.
      float axis=P.x+P.y*.34;
      float spot=band(axis,sweep,.11);
      float lightbox=band(axis,sweep,.43);
      vec3 glass=c*mix(1.06,.93,ribbon)+rim*.035;
      glass+=rim*(.32*lightbox+edge*.16+line*.27);
      glass+=glare*(.43*spot+bevel*.23+fres*.72);
      glass+=glare*band(axis,sweep,.018)*(.21+edge*.8);
      c=mix(c,glass,night);
      gl_FragColor=vec4(c,1.);
    }`
  function solid(shape,thickness,bevel,isRibbon){
    const geo=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:14,curveSegments:42,steps:1})
    geo.translate(0,0,-thickness/2)
    // Weld only the normals of vertices at the same position. Keep face winding and UVs intact.
    const pos=geo.attributes.position,norm=geo.attributes.normal
    const averages=new Map(),keys=[]
    for(let i=0;i<pos.count;i++){
      const v=new T.Vector3().fromBufferAttribute(pos,i)
      const key=v.toArray().map(x=>Math.round(x*100000)).join('/')
      if(!averages.has(key))averages.set(key,new T.Vector3())
      averages.get(key).add(new T.Vector3().fromBufferAttribute(norm,i))
      keys.push(key)
    }
    for(let i=0;i<keys.length;i++){
      const n=averages.get(keys[i]).normalize()
      if(Math.abs(pos.getZ(i))>thickness/2+bevel-.00001) norm.setXYZ(i,0,0,Math.sign(pos.getZ(i)))
      else norm.setXYZ(i,n.x,n.y,n.z)
    }
    const shader=new T.ShaderMaterial({
      uniforms:{night:{value:0},sweep:{value:-2},seconds:{value:0},depth:{value:thickness/2+bevel},ribbon:{value:isRibbon?1:0}},
      vertexShader,fragmentShader
    })
    const mesh=new T.Mesh(geo,shader)
    group.add(mesh)
    return mesh
  }
  const body=solid(back,.32,.046,false)
  const leg=solid(strip,.398,.032,true)
  leg.position.z=.005

  return function paint(x,y,z,scale,time,openingFrame){
    const split=openingFrame?.part || 0
    body.position.set(-.52*split,.33*split,-.19*split)
    body.rotation.set(.46*split,-.87*split,.34*split)
    leg.position.set(.79*split,-.43*split,.005+.64*split)
    leg.rotation.set(-.47*split,1.46*split,-.85*split)
    for(const piece of [body,leg]){
      const uniforms=piece.material.uniforms
      uniforms.night.value=openingFrame ? 1-openingFrame.exit : 0
      uniforms.sweep.value=openingFrame ? -1.7+3.4*openingFrame.scan : -2
    }
    group.rotation.set(x,y,z,'YXZ')
    group.position.y=.003+.019*Math.sin(time*1.84)
    group.scale.setScalar(scale)
    body.material.uniforms.seconds.value=leg.material.uniforms.seconds.value=time
    renderer.render(scene,camera)
    return true
  }
  }
  function setupFrames(){
    const ctx=canvas.getContext('2d')
    if(!ctx)return null
    const openingStrip=opening?new Image():null
    if(openingStrip)openingStrip.src='a/giris.webp'
    const atlas=new Image()
    atlas.onload=()=>request()
    atlas.src='a/turn.webp'
    return function paint(x,y,z,scale,time,openingFrame){
      if(openingFrame && openingStrip?.naturalWidth){
        const n=Math.min(65,Math.floor(openingFrame.t*24))
        const w=canvas.width
        ctx.clearRect(0,0,w,w)
        ctx.drawImage(openingStrip,(n%11)*432,Math.floor(n/11)*432,432,432,0,0,w,w)
        return true
      }
      if(!atlas.naturalWidth)return false
      const i=(Math.round(y*96/(Math.PI*2))%96+96)%96
      const w=canvas.width
      ctx.clearRect(0,0,w,w)
      ctx.save()
      ctx.translate(w/2,w/2-Math.sin(time*1.84)*w*.008)
      ctx.rotate(z);ctx.scale(scale,scale)
      ctx.drawImage(atlas,i%12*400,Math.floor(i/12)*400,400,400,-w/2,-w/2,w,w)
      ctx.restore()
      return true
    }
  }
  draw=renderer?setupWebGL():setupFrames()
  if(!draw){opening?.finish();return}

  let running=!reduce.matches, visible=true, raf=0,previous=0,seconds=running?0:1.94
  let targetY=0,targetX=0,pitch=0,yaw=0,offset=0,pointer=null,dirty=true
  let departure=null
  if(opening)opening.mount(canvas,()=>{
    opening=null
    seconds=1.94
    previous=0
    dirty=true
    request()
  })
  function render(now){
    raf=0
    if(!visible || document.hidden)return
    if(dirty){
      const size=Math.round(Math.min(opening?1280:1120,canvas.clientWidth*Math.min(devicePixelRatio,2)))
      if(size<1)return
      if(renderer)renderer.setSize(size,size,false)
      else canvas.width=canvas.height=size
      dirty=false
    }
    if(previous && running && !pointer && !dirty && now-previous<15){request();return}
    const dt=previous?Math.min((now-previous)*.001,.06):.016
    previous=now
    if(opening){
      const frame=opening.advance(now)
      if(frame){
        const time=1.94*frame.t/2.76
        const yaw=.285+.145*Math.sin(time*1.32)-1.38*frame.part
        const pitch=.024+.026*Math.sin(time*1.19)-.22*frame.part
        const roll=-.012*Math.sin(time*.96)-.17*frame.part
        draw(pitch,yaw,roll,frame.scale,time,frame)
        request()
        return
      }
      // The canvas is back in its original parent. Match the last pose before resuming.
      if(dirty){cancelAnimationFrame(raf);render(now);return}
    }
    const travel=wrap.travel||0
    if(running && !pointer && travel===0)seconds+=dt
    const lead=Math.min(1,seconds/1.55)
    const start=1-(1-lead)**3
    const cycle=7.4, phase=Math.max(0,seconds-2.15)/cycle
    const t=phase%1
    // Linger at the readable pose, then complete a turn without a jump at the loop boundary.
    const u=Math.max(0,Math.min(1,(t-.025)/.68))
    const orbit=(u*u*(3-2*u)+Math.floor(phase))*Math.PI*2
    const chase=1-Math.exp(-dt*6)
    if(!pointer && running)offset+=(Math.round(offset/(2*Math.PI))*(2*Math.PI)-offset)*chase*.6
    yaw+=(targetY-yaw)*chase
    pitch+=(targetX-pitch)*chase
    let angle=.285+orbit-2.34*(1-start)+.145*Math.sin(seconds*1.32)+offset+yaw
    if(travel===0)departure=null
    else if(running){
      if(departure===null)departure=angle
      const turn=2*Math.PI
      const target=turn*(1+Math.round(departure/turn))+.16
      angle=departure+(target-departure)*travel
    }
    const x=.024+.026*Math.sin(seconds*1.19)+pitch+.135*Math.sin(travel*Math.PI)
    const z=-.012*Math.sin(seconds*.96)-.11*Math.sin(travel*Math.PI)
    if(draw(x,angle,z,.7+.3*start,seconds)){
      if(!wrap.classList.contains('live'))wrap.classList.add('live')
      shadow.style.transform='scaleX('+(.39+.61*Math.abs(Math.cos(angle)))+')'
    }
    if(running && !pointer)request()
  }
  function request(){if(!raf && visible && !document.hidden)raf=requestAnimationFrame(render)}
  function setRunning(on){
    running=on
    control.hidden=false
    control.classList.toggle('off',!running)
    const label=running?'Hareketi durdur':'Hareketi başlat'
    control.setAttribute('aria-label',label);control.title=label
    dust.forEach(i=>i.style.animationPlayState=on?'running':'paused')
    if(!running && opening)opening.finish()
    if(!running && seconds<1.55)seconds=1.55
    previous=0
    request()
  }
  control.addEventListener('click',()=>setRunning(!running))
  reduce.addEventListener('change',()=>setRunning(!reduce.matches))
  wrap.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return
    pointer={x:e.clientX,angle:offset}
    wrap.setPointerCapture(e.pointerId)
  })
  wrap.addEventListener('pointermove',e=>{
    const r=wrap.getBoundingClientRect()
    if(pointer){
      offset=pointer.angle+(e.clientX-pointer.x)/r.width*5.4
      request()
    }else if(running && e.pointerType==='mouse'){
      targetY=((e.clientX-r.x)/r.width-.5)*.66
      targetX=((e.clientY-r.y)/r.height-.5)*.38
    }
  })
  wrap.addEventListener('pointerleave',()=>{targetX=targetY=0})
  wrap.addEventListener('lostpointercapture',()=>{pointer=null; previous=0; request()})
  document.addEventListener('visibilitychange',()=>{previous=0;request()})
  new ResizeObserver(()=>{dirty=true;request()}).observe(wrap)
  new IntersectionObserver(([entry])=>{visible=!!opening || entry.isIntersecting;previous=0;request()}).observe(wrap)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();opening?.finish();visible=false;wrap.classList.remove('live');control.hidden=true})
  canvas.addEventListener('webglcontextrestored',()=>{visible=true;setRunning(running)})
  setRunning(running)
})()
