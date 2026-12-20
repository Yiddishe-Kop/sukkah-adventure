import * as T from 'three'
import {Smooth as Batch,sculpt,cocoaMat,isDetailed} from './sculpt.js'
import {node,PI,TAU,sin,cos,min,max,abs,clamp,random,solid,satin} from './shape.js'
const skin=0xffaf76,navy=0x113f9f,gold=0xffc64c,blue=0x277ce1
const sides=[-1,1],sq=x=>x*x
const gaussian=(x,y)=>Math.exp(-x*x-y*y)
const faceMat=solid.clone()
faceMat.emissive.set(0x37170b);faceMat.shininess=12
// Cross-sections from chin to crown. The little pointed chin and the forehead
// sit forward of the ears. Both eyes and the smile lie on this same surface.
const sections=[
 [-.365,.003,.233,.227],[-.357,.052,.273,.172],[-.338,.102,.298,.094],
 [-.299,.177,.319,-.016],[-.249,.242,.341,-.112],[-.184,.293,.357,-.21],
 [-.108,.329,.368,-.293],[-.05,.346,.373,-.345],[.021,.356,.375,-.375],
 [.109,.369,.375,-.4],[.195,.372,.363,-.406],[.276,.321,.319,-.299],
 [.346,.232,.252,-.205],[.376,.123,.155,-.134],[.39,.001,-.012,-.012]
]
function shapeAt(y){
 let j=0
 while(j+2<sections.length&&sections[j+1][0]<y)j++
 const p=sections[max(0,j-1)],q=sections[j],r=sections[j+1],s=sections[min(j+2,sections.length-1)]
 const dt=r[0]-q[0],t=clamp((y-q[0])/dt),a=sq(1-t)*t*dt,b=-sq(t)*(1-t)*dt
 const interp=k=>q[k]+(r[k]-q[k])*sq(t)*(3-2*t)+a*(r[k]-p[k])/(r[0]-p[0])+b*(s[k]-q[k])/(s[0]-q[0])
 return [interp(1),interp(2),interp(3)]
}
function contour(x,y){
 const ax=abs(x)
 return .067*Math.exp(-sq(x/.058))*Math.exp(-Math.pow(abs(y+.059)/.044,2.7))
       +.015*gaussian(x/.038,(y-.006)/.084)
       +.016*gaussian((ax-.043)/.028,(y+.077)/.019)
       +.031*gaussian((ax-.202)/.102,(y+.101)/.08)
       -.013*gaussian((ax-.146)/.1,(y-.008)/.073)
       -.008*gaussian((ax-.121)/.034,(y+.143)/.033)
}
function faceZ(x,y){
 const [w,front,back]=shapeAt(y)
 return (front+back)/2+(front-back)/2*Math.sqrt(max(0,1-sq(x/w)))+contour(x,y)
}
function skull(group){
 const p=[],col=[],idx=[],tone=new T.Color()
 const fine=isDetailed(),n=fine?168:60,m=fine?108:38
 for(let j=0;j<=m;j++){
   const y=-.365+.755*j/m
   const [w,front,back]=shapeAt(y)
   for(let i=0;i<n;i++){
     const a=i*TAU/n,x=w*sin(a),z=(front+back+(front-back)*cos(a))/2+contour(x,y)*clamp(cos(a)*3)
     p.push(x,y,z)
     const ax=abs(x)
     const cheek=gaussian((ax-.212)/.083,(y+.119)/.052)
     const nose=gaussian(x/.052,(y+.07)/.036)
     const socket=gaussian((ax-.16)/.089,(y-.077)/.038)
     tone.set(skin)
     if(z>0){
       tone.g*=1-.39*cheek-.18*nose-.32*socket
       tone.b*=1-.18*cheek-.17*nose-.27*socket
       tone.r*=1+.06*cheek-.08*socket
       tone.multiplyScalar(1-.17*clamp((y-.122)*8)-.11*gaussian(x/.068,(y+.099)/.017))
     }
     col.push(tone.r,tone.g,tone.b)
     if(j){const l=(j-1)*n+i,r=(j-1)*n+(i+1)%n;idx.push(l,r,l+n,r,r+n,l+n)}
   }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(idx)
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,faceMat);mesh.castShadow=true;group.add(mesh)
}
function patch(g,w,h,shader,uniforms={}){
 const geom=new T.PlaneGeometry(1,1,isDetailed()?w:Math.ceil(w*.5),isDetailed()?h:Math.ceil(h*.52))
 const material=new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
   varying vec2 coord;
   ${shader}
   `})
 const mesh=new T.Mesh(geom,material);g.add(mesh)
 mesh.userData.expression=true;mesh.frustumCulled=false
 return function sample(f){
   const p=geom.attributes.position,uv=geom.attributes.uv
   for(let j=0;j<uv.count;j++){
     let [x,y,z]=f(uv.getX(j)*2-1,uv.getY(j))
     p.setXYZ(j,x,y,faceZ(x,y)+z)
   }
   p.needsUpdate=true
 }
}
// The iris, highlights and lid edge have a shared curved cornea, with no
// overlapping eyeball shells. All positions are continuous through a blink.
const irisShader=`
uniform float aim;
uniform float raised;
uniform float shut;
void main(){
  float u=coord.x*2.-1.;
  float v=coord.y;
  float roundness=sqrt(max(0.,1.-u*u));
  vec2 eye=vec2(u,(v-.42)*roundness*1.82);
  vec2 p=eye-vec2(aim,raised);
  float r=length(p*vec2(1.22,.975));
  vec3 ink=vec3(.043,.014,.012);
  vec3 white=mix(vec3(1.,.992,.946),vec3(.81,.755,.72),smoothstep(.58,.99,v));
  vec3 nut=mix(vec3(.68,.37,.12),vec3(.15,.062,.044),smoothstep(-.68,.26,p.y));
  vec3 iris=mix(nut,ink,smoothstep(.72,.84,r));
  iris=mix(vec3(.063,.03,.03),iris,smoothstep(.546,.603,r));
  iris+=vec3(.12,.089,.08)*smoothstep(.04,.55,p.y);
  vec3 c=mix(iris,white,smoothstep(.836,.872,r));
  float gloss=1.-smoothstep(.146,.182,length(p-vec2(-.212,.326)));
  float spark=1.-smoothstep(.055,.079,length(p-vec2(.221,-.385)));
  c=mix(c,vec3(1.,1.,.985),gloss);
  c=mix(c,vec3(1.,.954,.712),spark);
  c=mix(c,vec3(.26,.093,.042),.62*(1.-smoothstep(.0,.042,v)));
  float lid=smoothstep(.852,.885,v+abs(u)*.04+shut*.86);
  gl_FragColor=vec4(mix(c,vec3(.137,.047,.032),lid),1.);
}
`
function eye(group,i){
 const uniforms={aim:{value:0},raised:{value:.12},shut:{value:0}}
 const grid=patch(group,36,19,irisShader,uniforms)
 const b=new Batch()
 const brow=node(group)
 const pts=[]
 for(let k=0;k<=8;k++){
   const u=k/8,x=i*(.07+.173*u),y=.126+.048*sin(u*PI)**.91-.024*u
   pts.push([x,y,faceZ(x,y)+.009])
 }
 b.tube(0x3c1a11,pts,t=>.003+.022*sin(t**.74*PI)**.69,12,26)
 b.mesh(brow,solid,false,false)
 let previous=-1
 return (blink,smile,look,vertical,expression)=>{
   brow.position.y=expression*.019+.005*i+.006*i*smile
   brow.rotation.z=i*(expression*.076+.008)
   uniforms.aim.value=look-.083*i
   uniforms.raised.value=vertical
   uniforms.shut.value=blink
   const state=blink+smile*2
   if(previous===state)return
   previous=state
   grid((u,v)=>{
     const x=.151*i+u*.092
     const round=Math.sqrt(max(0,1-u*u))
     const lower=-.012-.047*round+.011*i*u+smile*.009
     const upper=.011+.096*round+.008*i*u
     const line=.004+.018*round+.012*i*u
     const y=(lower+(upper-lower)*v)*(1-blink)+blink*(line+.012*(v-.5))
     const z=.006+(.019-.014*blink)*(1-u*u)*4*v*(1-v)
     return [x,y,z]
   })
 }
}
function mouth(group){
 const uniforms={joy:{value:1}}
 const grid=patch(group,52,12,`
 uniform float joy;
 void main(){
   float u=coord.x*2.-1.,v=coord.y;
   vec3 base=vec3(.254,.057,.055);
   vec3 pink=mix(vec3(.82,.25,.225),vec3(1.,.477,.43),v*3.);
   float tongue=1.-smoothstep(.29,.326,v+u*u*.7);
   float teeth=smoothstep(.697,.751,v-u*u*.077)*(1.-smoothstep(.771,.96,abs(u)));
   vec3 c=mix(base,pink,tongue*joy);
   c=mix(c,vec3(.996,.96,.87),teeth*joy);
   float edge=min(1.-abs(u),min(v,1.-v)*.66);
   gl_FragColor=vec4(mix(vec3(.237,.051,.035),c,smoothstep(.02,.079,edge)),1.);
 }`,uniforms)
 let previous=''
 return (w,open,grin)=>{
   const key=w+':'+open+':'+grin
   if(key===previous)return
   previous=key
   uniforms.joy.value=clamp((open-.025)*26)
   grid((u,v)=>{
     const x=u*w
     const line=-.165+grin*(u*u*.022+u*.006)
     const y=line-(1-v)*(.006+open*max(0,1-u*u)**.81)
     return [x,y,.0048]
   })
 }
}
function hair(group){
 const locks=[
   [0,.074,-.077,.381,.282,.355,.04,[-.42,0,0]],
   [0,.205,-.032,.362,.21,.386,.022,[-.42,0,0]],
   [0,.197,-.039,.407,.208,.425,.036,[-.47,0,0]],
   [0,-.045,-.24,.337,.233,.231,.033]
 ]
 const rng=random(388)
 for(let j=0;j<16;j++){
   const a=TAU*j/16,f=cos(a),x=sin(a)
   const y=.154+.178*f+.034*sin(4*a+.45)
   locks.push([.353*x,y,.367*f-.047,rng(.096,.122),rng(.105,.134),.11,.017,[.21,a,-.41]])
   if(f<.66){
     locks.push([.351*sin(a+.09),y-.119,.376*f-.058,.112,.103,.112,.016,[.2,a,-.38]])
     if(f<.07)locks.push([.29*x,y-.216,.319*f-.08,.108,.081,.101,.016,[0,a,-.57]])
   }
 }
 for(let i of sides)locks.push([i*.335,.066,.136,.063,.132,.079,.016,[.495,0,-i*.21]])
 // Forelocks sweep to one side to leave the eyebrows unobstructed.
 locks.push([-.076,.31,.345,.183,.079,.108,.015,[0,.05,.42]],[.132,.322,.331,.138,.091,.112,.012],[.259,.264,.268,.087,.102,.107,.019],[.044,.256,.384,.083,.071,.057,.012,[-.29,-.39,.48]])
 sculpt('ringlets',group,locks,0x482418,cocoaMat,.010,(color,x,y,z,n)=>{
   const light=clamp((y+.08)*2.3+.4*z)
   color.multiplyScalar(.51+.61*light+.21*n.y)
 })
 const cap=node(group,0,.293,-.087)
 cap.rotation.x=-.47
 cap.scale.set(.885,.889,.901)
 const k=new Batch()
 k.form(navy,[[-.036,.001],[-.017,.362],[.003,.401],[.028,.4],[.049,.393],[.077,.375],[.108,.343],[.141,.3],[.169,.245],[.192,.181],[.208,.112],[.216,.045],[.217,.001]],72)
 const segments=isDetailed()?72:26
 k.ring(gold,0,.016,0,.401,.01,[PI/2,0,0],segments)
 k.ring(blue,0,.069,0,.382,.014,[PI/2,0,0],segments)
 for(let j=0,n=isDetailed()?32:20;j<n;j++){
   const a=TAU*j/n
   k.ball(gold,.394*sin(a),.05,.394*cos(a),.013,.018,.011,[0,a,.54],7)
 }
 k.mesh(cap,satin)
}
export function head(group){
 skull(group);hair(group)
 const b=new Batch(),eyes=sides.map(i=>eye(group,i)),smile=mouth(group)
 for(let i of sides){
   b.ball(skin,i*.351,-.065,.03,.081,.099,.068,[0,0,-i*.29],24)
   b.ball(0xde7345,i*.377,-.061,.067,.043,.063,.029,[0,0,-i*.29])
   b.ball(skin,i*.37,-.091,.092,.028,.032,.018)
   for(let j=0;j<3;j++){
     let x=i*(.189+.026*j),y=-.113+.018*(j%2)
     b.ball(0xda6f3e,x,y,faceZ(x,y)+.001,.0055,.0055,.004)
   }
 }
 b.mesh(group,faceMat,false,false)
 return (id,t,clock,facing)=>{
   const hurt=id==='hit',joy=id==='cheer'||id==='wave',air=id==='jump'||id==='bounce',work=id==='weave'||id==='water'
   const blink=hurt?1:max(0,1-abs((clock%3.2)-2.54)/.105)
   const walk=id==='run'||id==='dash'
   const glance=clamp((clock%3.2-1.36)*6)*clamp((2.53-clock%3.2)*6)
   const look=facing*.25+(!facing&&id==='idle'?.17*glance:0)
   for(let fn of eyes)fn(blink,joy?1:0,look,work?-.117:air?.192:.106,joy?.47:air?.39:walk?-.61:.051)
   if(hurt)smile(.072,.041,-.8)
   else if(air||joy)smile(.143,.104,1.12)
   else if(work)smile(.095,.007,.69)
   else if(id==='fall')smile(.046,.072,.22)
   else smile(.119,.077,1.03)
 }
}
