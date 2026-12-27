/* RibonTek – Three-dimensional thermal-transfer roll. Cylindrical windings, core,
   and moving free span are separate surfaces, in units of the outer radius. */
(()=>{
'use strict'
const canvas=document.querySelector('#sculpt'), root=canvas.parentElement
const rm=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width: 680px)')
const buttons=Array.from(document.querySelectorAll('[data-foil]'))
const samples=[
 ['Film etikette silinme riski varsa yüzey kaplamasını ve temas koşullarını kontrol edin.','resin','Resin rehberi','Açılan siyah termal transfer ribonu ve karton göbeği'],
 ['Kâğıt etikette kısa süreli kullanım için Wax ile başlayın. Sık sürtünme varsa Wax Resin ile karşılaştırın.','wax','Wax rehberi','Taşıyıcı üzerinde sıralı, baskısız kâğıt etiketler'],
 ['Çuval etiketinde dikiş payını ayırın. Barkodun dikişin altında kalmadığından emin olun.','cuval','Çuval etiketi','Dokuma çuval ağzına dikilmiş yapışkansız etiket']
]
let mode=0,start=0,handle=0,visible=true,last=0,x=0,y=0,targetX=0,targetY=0,scroll=0,open=0,paper=0,drag=0,aim=0,down=null,hot=false
let replay=-2000
function wake(){if(!handle&&!document.hidden&&visible&&mode!==2&&gl)handle=requestAnimationFrame(frame)}
function select(n){
 const previous=mode
 mode=n
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
 const [text,url,action,alt]=samples[n],link=document.getElementById('foilgo')
 document.getElementById('foiltext').textContent=text
 link.href=url+'.html';link.textContent=action+' ↗'
 root.dataset.surface=n
 root.setAttribute('aria-label',alt)
 if(mode!==2){
   if(n===previous&&hot)replay=performance.now()
   else{start=performance.now();replay=-2000}
   aim=0;drag=0;x=0;y=0;targetX=targetY=0
 }
 if(mode!==2)paper=mode
 wake()
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)))
const v=`#version 300 es
precision highp float;
in vec2 uv;
uniform vec4 turn; // pitch, tilt, deployment, paper
uniform vec4 cam;  // scaleX,scaleY, panX,panY
uniform vec3 sweep; // turntable, pointer, unroll
uniform highp int piece;
out vec3 P,N,loc;
out vec2 tex;
out float len;
const float pi=3.14159265;
vec2 span(float t){
  float w=smoothstep(.0,2.7,t);
  float a=t*3.34-.28*sweep.z;
  float h=.999-.42*(1.-cos(a))*smoothstep(-.12,1.2,t)*(.52+.12*sweep.y)
    -.59*smoothstep(.65,2.,t)-.36*smoothstep(2.18,3.7,t);
  h+=.095*sin(4.*t-1.8*sweep.z)*w;
  return vec2(t,h);
}
void main(){
  float f=turn.w;
  float t=uv.x*2.*pi;
  float r=1.;
  float bore=.367+.022*f, sleeve=bore+.083;
  float halfWidth=1.43-.44*f;
  float z=(uv.y*2.-1.)*halfWidth;
  float limit=turn.z;
  vec2 R=vec2(cos(t),sin(t));
  vec3 q,normal;
  len=0.;
  if(piece==0){ // film
    q=vec3(R,z);normal=vec3(R,0.);
    len=mod(t-pi*.5+2.*pi,2.*pi);
  }else if(piece==1){ // cut edges of roll
    r=mix(sleeve,1.,uv.y);
    q=vec3(R*r,halfWidth);normal=vec3(0.,0.,1.);
  }else if(piece==2){ // fibre core
    r=mix(bore,sleeve,uv.y);
    q=vec3(R*r,halfWidth+.016);normal=vec3(0.,0.,1.);
  }else if(piece==3||piece==4){
    float s=piece==3?bore:sleeve;
    q=vec3(R*s,z*(1.+.016/halfWidth));
    normal=vec3(R*(piece==3?-1.:1.),0.);
  }else{
    float d=uv.x*limit;
    vec2 xy=span(d);
    vec2 tangent=normalize(span(d+.002)-span(d-.002));
    normal=vec3(-tangent.y,tangent.x,0.);
    float curl=.027*sin(z*3.+d*2.)*smoothstep(1.3,3.,d)*(1.-f);
    q=vec3(xy,z)+normal*curl;
    normal.z-=.081*cos(z*3.+d*2.)*smoothstep(1.3,3.,d)*(1.-f);
    len=-d;
  }
  loc=q;tex=uv;
  float angle=turn.x;
  vec2 tilt=vec2(cos(angle),sin(angle));
  float sa=sin(turn.y),ca=cos(turn.y);
  vec3 axis=vec3(tilt*ca,sa);
  vec3 down=vec3(tilt.y,-tilt.x,0.);
  vec3 back=cross(axis,down);
  mat3 basis=mat3(down,back,axis);
  P=basis*q;
  N=basis*normal;
  
  float w=1.-P.z*.076;
  gl_Position=vec4(P.xy*cam.xy+w*cam.zw,-P.z*.15,w);
}`
const f=`#version 300 es
precision highp float;
in vec3 P,N,loc;
in vec2 tex;
in float len;
uniform vec4 turn;
uniform vec3 sweep;
uniform highp int piece;
out vec4 outColor;
float sat(float x){return clamp(x,0.,1.);}
float line(float x,float pos,float width){return exp(-pow(abs((x-pos)/width),2.));}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 film(vec3 n,vec3 eye,float edge,float grain){
 float facing=abs(dot(eye,n));vec3 R=reflect(-eye,n);
 float key=dot(R,vec3(-.23,.91,.34))-.08*sweep.x;
 float arc=R.y-.25*R.x+.044*R.z;
 float z=tex.y;
 float shape=.8+.2*cos(z*3.-1.1);
 vec3 c=vec3(.024,.031,.043)+vec3(.11,.128,.141)*pow(1.-facing,3.);
 float wide=key+.06*(z-.5);
 float lift=.25+.75*smoothstep(-.02,.95,z);
 c+=vec3(.46,.52,.59)*line(wide,.68,.36)*(.4+.59*lift);
 c+=vec3(.94,.98,1.)*line(wide,.75,.118)*.49*shape;
 c+=vec3(.72,.83,.91)*line(wide,.805,.038)*.34*shape;
 c+=vec3(.54,.70,.74)*line(arc,-.76,.30)*(.24-.15*z);
 c+=vec3(.54,.62,.70)*line(arc,-.84,.072)*(.46-.24*z);
 c+=vec3(.65,.78,.82)*line(arc,-.81,.014)*.24;
 c+=vec3(.69,.81,.88)*line(arc,-.34,.058)*(.21+.20*z);
 c+=vec3(.44,.48,.53)*line(arc,-.25,.14)*.26;
 float rim=dot(R,normalize(vec3(-.54,.89,-.85)));
 c+=vec3(.58,.86,.83)*line(rim,.88,.11)*.58;
 c+=vec3(.30,.40,.45)*line(rim,.66,.2)*.20;
 c+=vec3(.25,.27,.32)*line(wide,-.035,.18)*lift*.44;
 c*=.66+.33*shape;
 c+=vec3(.46,.55,.55)*(.68+.22*sin(4.*tex.y))*line(R.z,-.97,.055)*smoothstep(-.14,.48,n.y);
 c+=vec3(.84,.83,.78)*line(key,.635,.018)*(.26-.09*tex.y);
 c+=vec3(.08,.09,.11)*line(key,.57,.41)*(1.-tex.y);
 c+=vec3(.21,.28,.30)*edge;
 c+=vec3(.78,.88,.95)*(.15+.18*abs(n.y))*smoothstep(.996,1.,abs(2.*z-1.));
 c+=.014*(noise(vec2(z*216.,len*2.))-.5);
 if(piece==5){
  float m=smoothstep(.86,1.5,loc.x);
  c*=mix(.18,.92,m);
  c+=vec3(.46,.53,.56)*smoothstep(.996,1.,tex.x);
 }
 c=vec3(.014,.014,.016)+.85*pow(clamp(c*.92,vec3(0.),vec3(1.)),vec3(2.16));
 c=mix(c,vec3(dot(c,vec3(.33))),.52);
 return c+grain*.014;
}
vec3 paper(vec3 n,float edge,float grain){
 vec3 light=normalize(vec3(-.45,.87,.56));
 float l=dot(n,light);
 float a=.78+.24*l;
 if(piece==5)a*=.56+.44*smoothstep(.88,1.62,loc.x);
 vec2 pt=vec2((tex.y-.5)*1.98,mod(len+turn.z,1.50)-.75);
 vec2 q=abs(pt)-vec2(.85,.626);
 float sd=length(max(q,0.)) + min(max(q.x,q.y),0.)-.082;
 float aa=max(.002,fwidth(sd)*.7);
 float ink=1.-smoothstep(-aa,aa,sd);
 vec3 c=mix(vec3(.90,.85,.735),vec3(.98,.991,.99),ink);
 c*=a;
 c-=vec3(.18,.20,.205)*line(sd,.008,.011);
 c+=.065*line(sd,-.009,.008);
 c+=edge*.033+grain*.038;
 return c;
}
void main(){
 vec3 eye=normalize(vec3(0.,0.,13.158)-P),n=normalize(N);
 if(dot(n,eye)<0.)n=-n;
 float edge=pow(1.-clamp(dot(eye,n),0.,1.),3.);
 float grain=hash(gl_FragCoord.xy)-.5;
 float radius=length(loc.xy);
 float phase=atan(loc.y,loc.x)+sweep.z;
 vec3 c;
 if(piece==1){
   float rd=radius;
   float r1=noise(vec2(rd*153.,.74));
   float r2=noise(vec2(rd*322.,1.11));
   float stripes=.37*r1+.63*r2;
   float t=phase-sweep.z-.78-.34*sweep.x;
   float shine=.29*pow(abs(cos(t)),8.)+.38*pow(abs(cos(t)),66.)+.16*pow(abs(sin(t-.28)),6.);
   float dotShade=.78+.19*sin(t*3.)+.1*sin(t*2.);
   c=(vec3(.066,.079,.098)+vec3(.61,.66,.73)*shine)*dotShade;
   c*=.56+.84*stripes;
   c+=grain*.039+vec3(.068,.071,.077)*stripes;
   if(turn.w>.5)c=vec3(.844,.836,.79)*(.89+.14*stripes)+grain*.055+shine*.06;
   c*=.54+.46*smoothstep(0.,.065,tex.y);
   c+=line(rd,.992,.004)*.27+.11*line(tex.y,.04,.009);
 }else if(piece>=2&&piece<=4){
   float fib=noise(vec2(phase*38.,loc.z*175.+radius*155.));
   float speck=noise(vec2(phase*65.,loc.z*75.+radius*86.));
   float stain=noise(vec2(phase*6.,loc.z*7.+radius*26.));
   float g=.7+.1*stain+.16*fib+.16*speck+grain*.19;
   c=vec3(.727,.529,.36)*g;
   if(piece==2){
    c+=vec3(.035,.022,.018)*cos(380.*radius+phase*1.);
    c+=.19*line(tex.y,.94,.065)+.12*line(tex.y,.07,.08);
   }else{
    float depth=1.-tex.y;
    float factor=.49+.54*dot(n,normalize(vec3(.12,.76,.58)));
    c*=mix(vec3(.48,.31,.24),vec3(1.),sat(factor));
    c*=.023+.84*exp(-depth*9.)*sat(factor+.1);
    c+=.065*line(tex.y,.997,.003);
   }
 }else if(turn.w>.5)c=paper(n,edge,grain);
 else c=film(n,eye,edge,grain);
 outColor=vec4(c,1.);
}`
let gl,program,uniforms={},grids=[]
function init(){
 gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power',premultipliedAlpha:true})
 if(!gl)return
 program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,source);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const uv=gl.getAttribLocation(program,'uv')
 for(const k of ['turn','sweep','piece','cam'])uniforms[k]=gl.getUniformLocation(program,k)
 function grid(nx,ny){
  const verts=[],idx=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   verts.push(i/nx,j/ny)
   const a=i+j*(nx+1),b=a+nx+1
   if(i<nx&&j<ny)idx.push(a,a+1,b,b,a+1,b+1)
  }
  const array=gl.createVertexArray();gl.bindVertexArray(array)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
  gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(uv)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW)
  return {array,count:idx.length}
 }
 grids=[grid(256,1),grid(167,16)]
 // Avoid a second, hidden unwinding animation under the full-screen opening.
 start=document.getElementById('rt-opening') ? -1350 : performance.now()
 wake()
}
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a))
// Match the perspective bounds of the coil and the moving leading edge.
// Leave enough space on every side even during a drag on a narrow viewport.
function view(width,height,angle,tilt,reach,blend){
 const c=Math.cos(angle),s=Math.sin(angle),a=Math.cos(tilt),b=Math.sin(tilt)
 let left=9,right=-9,top=-9,bottom=9
 const test=(down,back,z)=>{
  const depth=1-.076*(b*z-a*back)
  const u=(c*(z*a+back*b)+s*down)/depth,v=(s*(z*a+back*b)-c*down)/depth
  left=Math.min(left,u);right=Math.max(right,u);top=Math.max(top,v);bottom=Math.min(bottom,v)
 }
 const mid=1.43-.44*blend
 for(const end of [-mid,mid]){
  for(let i=0;i<56;i++){const t=i*.112199738;test(Math.cos(t),Math.sin(t),end)}
  for(let i=0;i<=32;i++){
   const t=reach*i/32
   function smooth(a,b,x){let z=clamp((x-a)/(b-a),0,1);return z*z*(3-2*z)}
   const h=.999-.42*(1-Math.cos(t*3.34-.28*reach))*smooth(-.12,1.2,t)*(.52+.12*y)
    -.59*smooth(.65,2,t)-.36*smooth(2.18,3.7,t)+.095*Math.sin(4*t-1.8*reach)*smooth(0,2.7,t)
   test(t,h,end)
  }
 }
 const scale=Math.min(width/(5.16-.04*blend),height/(5.12-.07*blend),width*.925/(right-left),height*.87/(top-bottom))
 return [2*scale/width,2*scale/height,-(left+right)*scale/width,-(top+bottom)*scale/height]
}


function frame(t){
 handle=0
 if(!visible||!gl||document.hidden||mode===2)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(w<1||h<1)return
 const dpr=Math.min(small.matches?2:1.65,devicePixelRatio,1620/w,1320/h)
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 const dt=clamp((t-last)/1000,.006,.06);last=t
 const speed=rm.matches?1:1-Math.exp(-dt*9.8)
 x+=(targetX-x)*speed;y+=(targetY-y)*speed;open+=(scroll-open)*speed;drag+=(aim-drag)*speed
 const pulse=clamp((t-replay)/1200,0,1)
 const k=rm.matches?0:Math.max((1-clamp((t-start)/1350,0,1))**3,pulse<1?.72*Math.sin(pulse*Math.PI)**2:0)
 const tilt=-.69+.13*paper+.125*x-.088*y+.26*k+.07*open
 const pitch=.633+.122*x+.066*y-.16*k+.088*open
 const length=2.68+.12*paper-1.44*k+.37*open+.34*drag
 const camera=view(w,h,tilt,pitch,length,paper)
 gl.viewport(0,0,canvas.width,canvas.height)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform4f(uniforms.turn,tilt,pitch,length,paper)
 gl.uniform4f(uniforms.cam,...camera)
 gl.uniform3f(uniforms.sweep,x*.44+y*.26-.77*k,y,length)
 for(let i=0;i<=5;i++){
   const g=grids[i===5?1:0]
   gl.uniform1i(uniforms.piece,i);gl.bindVertexArray(g.array);gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0)
 }
 if(!hot){hot=true;root.classList.add('live')}
 if(k>0||!rm.matches&&pulse<1||Math.abs(targetX-x)+Math.abs(targetY-y)+Math.abs(open-scroll)+Math.abs(drag-aim)>.002)wake()
}
function reset(){down=null;targetX=targetY=aim=0;scroll=rm.matches?0:clamp(scrollY/innerHeight,0,1);wake()}
canvas.addEventListener('pointermove',e=>{
 if(rm.matches||mode===2)return
 if(down)aim=clamp((e.clientY-down.y-e.clientX+down.x)/canvas.clientWidth*3.4,-1.42,1.42)
 if(e.pointerType!=='mouse'&&!down)return
 targetX=clamp(e.offsetX/canvas.clientWidth*2-1,-1,1)
 targetY=clamp(e.offsetY/canvas.clientHeight*2-1,-1,1)
 wake()
})
canvas.addEventListener('pointerdown',e=>{
 if(mode===2||rm.matches)return
 down={x:e.clientX,y:e.clientY}
 canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointerup',e=>{
 if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6&&!rm.matches){
  replay=performance.now()
  wake()
 }
})
canvas.addEventListener('pointerleave',()=>{if(!down)reset()})
canvas.addEventListener('lostpointercapture',reset)
addEventListener('scroll',()=>{if(!rm.matches){scroll=clamp(scrollY/innerHeight,0,1);wake()}},{passive:true})
addEventListener('resize',wake)
document.addEventListener('visibilitychange',wake)
rm.addEventListener('change',reset)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(canvas)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('live');hot=false;gl=null})
canvas.addEventListener('webglcontextrestored',()=>{init()})
select(0)
try{init()}catch(e){console.warn('Ürün fotoğrafı gösteriliyor.',e);gl=null}
})()
