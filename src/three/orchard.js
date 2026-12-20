import * as T from 'three'
import {Batch,node,PI,TAU,cos,sin,clamp,random,solid,satin} from './shape.js'
import {blades} from './flowers.js'
import {isDetailed} from './detail.js'

// Follow the path of each branch with curved grooves. Vertex shading on
// the same surface keeps the bark attached through all camera angles.
function bough(batch,points,radius,tint,main=false){
 const fine=isDetailed(),rows=main?(fine?48:25):(fine?16:8),n=main?(fine?64:29):(fine?20:9)
 const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const g=new T.TubeGeometry(line,rows,1,n)
 const {position:p}=g.attributes,shades=[]
 const center=new T.Vector3(),v=new T.Vector3()
 for(let i=0;i<=rows;i++){
   const t=i/rows
   line.getPointAt(t,center)
   for(let j=0;j<=n;j++){
     const a=TAU*j/n
     const w=a+.773*t+.24*sin(t*6.9)+.056*sin(12*t+3*a)
     const folds=.55*cos(5*w)+.34*sin(8*w+.7)+.105*cos(13*w-1.1)
     const grain=1+.506*folds+.205*cos(w*17+cos(w*4))+.13*cos(w*3+t*4)+.068*cos(28*w+sin(22*t))
     const index=i*(n+1)+j
     v.fromBufferAttribute(p,index).sub(center).multiplyScalar(radius(t)*(1+.174*folds)).add(center)
     p.setXYZ(index,v.x,v.y,v.z)
     const light=grain*(.74+.45*sin(t*PI*.94))
     shades.push(light,light*(.95+.133*folds),light*(.88+.18*folds))
   }
 }
 g.setAttribute('tint',new T.Float32BufferAttribute(shades,3))
 g.computeVertexNormals()
 // Join the lighting at the duplicated U edge of Three's tube.
 const normal=g.attributes.normal
 for(let i=0;i<=rows;i++){
    const first=i*(n+1),last=first+n
    v.fromBufferAttribute(normal,first).add(center.fromBufferAttribute(normal,last)).normalize()
    normal.setXYZ(first,v.x,v.y,v.z);normal.setXYZ(last,v.x,v.y,v.z)
 }
 batch.put(g,tint,0,0,0)
}

const skins=new Map()
export function citron(){
 const fine=isDetailed()
 if(skins.has(fine))return skins.get(fine)
 const n=fine?44:14,rows=fine?34:11
 const g=new T.SphereGeometry(1,n,rows)
 const {position:p,uv}=g.attributes,shade=[],randomness=random(980)
 for(let i=0;i<p.count;i++){
    const t=uv.getY(i),y=p.getY(i),a=TAU*uv.getX(i)
    const width=1+.119*y-.293*Math.exp(-(((y+.789)/.222)**2))
    const ridge=.038*sin(7*a+1.57*t)+.025*cos(4*a-2.59*t)
    const rough=.021*sin(13*a+34*t)+.015*cos(7*a-42*t)
    const w=.193*width*(1+ridge+rough)
    p.setXYZ(i,p.getX(i)*w,.266*y-.036*(1-t)**7,p.getZ(i)*w)
    const v=1+randomness(-.03,.067)+rough*2
    shade.push(v,v*(.633+.653*t),v*(.93-.44*t))
 }
 g.setAttribute('tint',new T.Float32BufferAttribute(shade,3))
 g.computeVertexNormals()
 skins.set(fine,g)
 return g
}
function esrog(batch,leaves,start,x,y,z,r,size){
 const s=size*r(.94,1.06),a=r(-.48,.398)
 const bend=[x+r(-.085,.097),y+s*.524,z-.125*Math.sign(z)]
 const stem=[x,y+.218*s,z]
 batch.tube(0x66762a,[start,bend,stem],t=>.018+.017*(1-t),6,7)
 batch.put(citron(),0xffcc13,x,y,z,s,s,s,[0,a,0],.095)
 batch.bar(0x975724,[x,y-.335*s,z],[x,y-.275*s,z],.016*s,.023*s,8)
 batch.ball(0xb46621,x,y-.335*s,z,.032*s,.017*s,.028*s,null,8)
 for(let side of [-1,1]){
    leaves.leaf(side<0?0x488331:0x7da32a,x,y+.262*s,z,.205*s,.393*s,[r(-.24,.62),a*1.3,side*r(1.153,1.817)],-.281)
 }
 if(isDetailed()){
    for(let j=0;j<3;j++){
       const h=.382+j*.065
       leaves.leaf(0x749c21,bend[0],y+h*s,bend[2],.12*s,.212*s,[.13,2.398*j,1.19],-.273)
    }
 }
}

// The leaf bases stay pinned. The tips on nearby twigs travel together,
// then flutter a little out of phase as each gust passes through the canopy.
function leafWind(batch,parent,lengths){
 const mat=solid.clone()
 mat.specular.set(0x20230f);mat.shininess=23
 mat.uniforms={season:{value:0},gust:{value:1}}
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,mat.uniforms)
   shader.vertexShader=`
    attribute float tip;
    uniform float season, gust;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float wave=season*2.+position.x*2.1+position.z*1.47;
     float lift=sin(wave+position.y*.94)*.037+cos(wave*2.+position.y*3.3)*.013;
     transformed+=tip*gust*vec3(.048*sin(wave)+.02*sin(season),lift,.021*cos(wave));
   `)
 }
 const mesh=batch.mesh(parent,mat)
 while(lengths.length<batch.p.length/3)lengths.push(0)
 mesh.geometry.setAttribute('tip',new T.Float32BufferAttribute(lengths,1))
 mesh.userData.animateShader=true
 return mat.uniforms
}

const goldLeaf=[0x19472b,0x265b27,0x387523,0x5f9620,0x82af22,0xacc528,0xcbdc3a]
const oliveLeaf=[0x1e463b,0x2c5c39,0x416f34,0x5e8632,0x7b9d39,0x9fb43c,0xb2c654]

// A branch ends in a loose spray. The opening underneath each one lets
// sunlight pass right through to the fruit, trunk and grass on the ground.
function spray(wood,green,tips,r,centre,radius,lemon){
 const fine=isDetailed(),[x,y,z]=centre,colors=lemon?goldLeaf:oliveLeaf
 const n=fine?23:16
 const f=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),q=new T.Quaternion(),m=new T.Matrix4()
 const phase=r(0,TAU)
 for(let j=0;j<n;j++){
   const a=j*2.39996+phase
   const elevation=(j+.5)/n*1.95-.95,d=Math.sqrt(1-elevation*elevation)
   const length=r(.314,.561)*radius
   const bx=x+cos(a)*length*d,by=y+elevation*length*.78,bz=z+sin(a)*length*d
   const start=[bx,by,bz]
   if(fine)wood.tube(0x6d5222,[centre,[(x+bx)*.5,(y+by)*.5+.052,(z+bz)*.5],start],t=>.023-.014*t,5,4)
   else wood.bar(0x735028,centre,start,.026,.01,4)
   const hue=3.03+(by-2.8)*1.59+elevation*1.1+r(-.79,.56)
   for(let k=-1;k<=1;k++){
     const theta=a+k*r(.672,.934)
     const pitch=.272+elevation*.761+r(-.424,.339)
     f.set(cos(theta)*cos(pitch),sin(pitch),sin(theta)*cos(pitch))
     right.set(-sin(theta),0,cos(theta)).applyAxisAngle(f,r(-.85,.85))
     up.crossVectors(right,f)
     q.setFromRotationMatrix(m.makeBasis(right,f,up))
     const color=colors[Math.round(clamp(hue+r(-.71,.93),0,6))]
     const len=radius*r(.444,.658)*(k?.923:1)
     green.leaf(color,bx,by,bz,len*r(lemon?.478:.371,lemon?.647:.507),len,q,r(-.61,-.28))
     // Distance from the twig drives the bend, with zero weight at the joint.
     for(let i=tips.length*3;i<green.p.length;i+=3){
       const ratio=Math.hypot(green.p[i]-bx,green.p[i+1]-by,green.p[i+2]-bz)/len
       tips.push(ratio*ratio)
     }
   }
 }
}
function blossoms(b,centre,direction){
 const [x,y,z]=centre
 const a=direction+.627
 const base=[x+.504*sin(a),y+.02,z+.489*cos(a)]
 const tip=[x+.937*sin(a),y+.116,z+.873*cos(a)]
 b.tube(0x73902a,[centre,base,tip],t=>.023-.013*t,5,5)
 for(let i of [-1,1]){
   b.leaf(0x68962d,...base,.171,.361,[.21,a,i*1.04],-.4)
 }
 const face=new T.Quaternion().setFromEuler(new T.Euler(-.46,a,0,'YXZ'))
 const q=new T.Quaternion()
 for(let j=0;j<5;j++){
   q.setFromEuler(new T.Euler(.261,0,TAU*j/5)).premultiply(face)
   b.leaf(0xfff5dc,...tip,.09,.117,q,.223)
 }
 b.ball(0xffbd13,...tip,.049,.046,.048,null,8)
 const u=[tip[0]-.113*cos(a),tip[1]+.082,tip[2]+.113*sin(a)]
 b.bar(0x618337,tip,u,.013,.009,6)
 b.ball(0xffd4be,...u,.037,.068,.036,[.09,0,.43],8)
}
function oldWood(root,limbs,r){
 const trunk=new Batch(),x=r(-.254,-.132),y=r(.451,.536),side=r(-.116,.136)
 const spine=[[0,.018,0],[x*.61,.164,.079],[x,y,.13],[.008,.812,.049],[.027,1.105,0],[-.271,1.453,-.069],[-.66,1.63,-.087],[-1.021,1.748,side],[-1.32,2.11,.052]]
 bough(trunk,spine,t=>.113+.279*(1-t)**2+.029*sin(16*t),0x965427,true)
 for(let j=0;j<7;j++){
   const a=TAU*j/7+.125,len=r(.74,1.042)
   bough(trunk,[[x,y,.13],[.23*cos(a)+x*.53,.221,.234*sin(a)+.073],[.516*cos(a+.161),.098,.444*sin(a+.161)],[len*cos(a),.009,.783*len*sin(a)]],t=>.153*(1-t)+.01,0x8b4d27)
 }
 bough(trunk,[[x+.08,.191,.02],[-.03,.558,.106],[.24,.898,.055],[.308,1.169,.104],[.59,1.399,.16],[1.12,1.714,.13],[1.36,2.12,-.043]],t=>.083+.103*(1-t)+.023*cos(9*t),0x9e5b2d,true)
 // A curl of bark around a dark knot in the old wood.
 trunk.ball(0x703616,x+.057,y+.143,.354,.097,.151,.034,[0,.18,-.476],12)
 trunk.ball(0x402019,x+.069,y+.143,.365,.068,.093,.034,[0,.18,-.476],11)
 bough(trunk,[[x-.146,.255,.196],[x-.092,.45,.322],[x-.036,y+.189,.362],[x+.108,y+.283,.334],[x+.214,y+.219,.253],[x+.2,y+.12,.277],[x+.146,y+.04,.292],[x*.65,.196,.381]],t=>.044+.021*sin(PI*t),0xaa6231)
 // A low skirt closes the root flare against the ground at every angle.
 trunk.ball(0x774422,-.046,.037,.015,.452,.117,.391,null,16)
 for(let j=0;j<9;j++){
   const a=TAU*j/9,d=r(.49,.811)
   const x=d*cos(a),z=.956*d*sin(a)
   if(j%3!==0)blades(trunk,r,x,0,z,r(.478,.76),5)
   if(j%2)trunk.ball(0x99734b,x,.027,z,.14,.065,.085,[.19,a,.04],7)
 }
 trunk.mesh(root)
 // Secondary forks sit inside the main branches at their shared pivot.
 bough(limbs,[[-.041,1.203,-.059],[-.008,1.602,-.228],[.29,1.996,-.314],[.21,2.686,-.223]],t=>.164-.111*t,0x87502b)
 bough(limbs,[[-.578,1.574,-.091],[-.812,1.964,-.266],[-.697,2.22,-.381],[-.924,2.63,-.33]],t=>.112-.079*t,0x8d5027)
 bough(limbs,[[.477,1.322,.152],[.623,1.868,.142],[.81,2.021,.085],[1.013,2.357,.17]],t=>.113-.065*t,0x94512b)
}


export function makeTree(parent,lemon=true,seed=271){
 const root=node(parent),sway=node(root,0,1.15,0),crown=node(sway,0,-1.15,0)
 const wood=new Batch(),green=new Batch(),fruit=new Batch(),tips=[]
 const r=random(seed),foliage=random(seed*17)
 oldWood(root,wood,r)
 const forks=[[-1.23,2,.044],[-.748,2.212,-.37],[.207,2.564,-.22],[.89,2.112,.118],[1.29,1.976,.005]]
 const boughs=[]
 const lean=r(-.217,.286),rise=lemon?r(-.051,.077):r(.118,.487)
 for(const [fork,x,y,z,radius] of [
   [0,-1.933,2.46,.34,.9],[0,-1.49,2.675,-.59,.861],[0,-1.1,2.859,1.003,.783],
   [1,-1.182,3.241,.107,1.052],[1,-.519,3.03,-.968,.934],[1,-.422,3.143,.67,.962],
   [2,.072,3.579,-.119,.968],[2,.519,3.201,-.892,.89],[2,.983,3.33,.177,.849],
   [3,.547,2.924,.992,.963],[3,1.292,2.676,1.046,.743],
   [4,1.788,2.56,.298,.948],[4,1.524,2.461,-.754,.793],[2,.154,2.641,-1.296,.691]
 ]){
    const c=[x+lean*(y-2)+r(-.108,.089),y+rise*(y-2)+r(-.109,.113),z+r(-.086,.09)]
    boughs.push(c)
    const f=forks[fork],mid=[(f[0]+c[0])*.5+r(-.117,.117),(f[1]+c[1])*.5-.12,(f[2]+c[2])*.5]
    bough(wood,[f,mid,c],t=>.079-.048*t,0x8d5126)
    spray(wood,green,tips,foliage,c,radius*r(.942,1.045),lemon)
 }
 if(lemon){
    const pick=random(seed*13)
    for(const [index,a] of [[0,-1.2],[3,-.73],[6,-.48],[9,-.296],[11,.032],[12,2.116],[4,2.9]])blossoms(fruit,boughs[index],a)
    for(const [k,x,y,z,size] of [
      [0,-1.944,1.713,.683,1.17],[2,-1.32,2.249,1.474,1.064],[5,-.616,2.57,1.332,.93],
      [9,.294,2.029,1.198,1.163],[10,1.173,2.128,1.41,1.056],[11,1.973,1.756,.589,1.19],
      [12,1.462,1.674,-1.064,1.117],[13,.456,1.933,-1.621,.991],[4,-.758,2.19,-1.436,.946],[1,-1.776,1.885,-.972,1.16]
    ])esrog(fruit,green,boughs[k],x+pick(-.086,.084),y+pick(-.055,.049),z,pick,size)
 }
 wood.mesh(crown)
 const wind=leafWind(green,crown,tips)
 fruit.mesh(crown,satin)
 function pose(id,t){
   const time=TAU*t,shake=id==='shake'?sin(time*4)*(1-t)**2:0
   sway.rotation.z=.013*sin(time)+.103*shake
   sway.rotation.x=.006*cos(time)+.029*shake
   wind.season.value=time;wind.gust.value=id==='shake'?1+1.62*(1-t):1
 }
 return {root,pose}
}
