import {blades,wildflower,flowerHead,spray} from './flowers.js'
import * as T from 'three'
import {Batch,node,PI,TAU,cos,sin,clamp,random,solid,leaves} from './shape.js'
import {Masonry,stoneMat,pick,dressed} from './masonry.js'
import {rock} from './river.js'
import {isDetailed} from './detail.js'
import {sides,cloth,fabric,blossom,sprout} from './craft.js'
import {grapeShape} from './foliage.js'

const limestone=[0xf4cf99,0xecbb83,0xefd0aa,0xdcb287,0xffdb9c,0xc69867,0xe3ad7c,0xeabf85,0xd9af82]
const moss=[0x73941a,0xa1b921,0x91b327,0x82b42e,0xbfca26,0x74951d]
const ivy=[0x63921a,0x527a19,0x82b327,0x97b71f,0x97b22a,0xb7c82d]

export function creeper(b,r,x,y,z,h,size=1){
 const n=Math.max(3,Math.round(h/(size*.11)))
 const line=[]
 for(let k=0;k<=n;k++){
   const v=k/n,angle=5*v+x*7,sign=k%2?-1:1
   const u=x+.079*size*sin(angle*1.144)+.031*size*sin(14*v)
   const p=[u,y-h*v,z+.02*size*sin(angle)+.033*size*v]
   line.push(p)
   const s=size*r(.175,.281)*(1.168-.546*v)
   const tilt=sign*r(.542,1.278)
   b.put(grapeShape(k%3-1,isDetailed()?1:0),pick(r,ivy),...p,s,s,s,[r(-.18,.125),-.313*sign,tilt],.115)
   if(k%3===0)b.leaf(pick(r,ivy),...p,.761*s,s*1.14,[-.277,.063,PI+tilt*.648],.101)
   if(k%4===2&&h>.6){
     const color=k%3?0xffecae:0xfcc726
     flowerHead(b,r,u+.046,y-h*v-.062,p[2]+.083,.071*size,k%3?'white':'gold',.34,.173)
   }
 }
 b.tube(0x587523,line,t=>.021*size*(1-.828*t),5,Math.min(n+2,12))
}

// The central strip stays at the collision height. The rough edge verges
// rise and fall independently, so the path keeps a crisp readable silhouette.
export function makeTerrace(parent,width=5,height=2.3,seed=31){
 const root=node(parent),front=new Masonry(),r=random(seed)
 const fine=isDetailed(),stone=new Batch(),growth=new Batch(),dirt=new Batch()
 const span=width*.5,zNear=1.415,zFar=-4.386,depth=zNear-zFar
 const rows=Math.max(2,Math.round(height/.922)),heights=[-.116]
 const chunks=[]
 let length=height-.116
 for(let i=0;i<rows;i++){
   const h=(length/(rows-i))*(i===rows-1?1:r(.814,1.087))
   chunks.push([heights[i]-h*.5,h])
   heights.push(heights[i]-h)
   length-=h
 }
 // A dark recessed core visible in the joints. Stones at the ends turn
 // the corner so no long, unbroken slabs appear when a gap comes into view.
 front.box(0x71412d,0,-height*.5-.056,-1.498,width-.206,height-.128,depth-.248,.088)
 function row(from,to,small,large,put){
    for(let a=from;a<to-.021;){
      const u=r(small,large),n=to-a<u+small*.663?to-a:u
      put(a+n/2,n)
      a+=n
    }
 }
 for(let j=0;j<chunks.length;j++){
   const [y,h]=chunks[j],d=j%2?.541:.853
   for(let side of fine?sides:[1]){
     const end=side===1?zNear:zFar
     row(-span,span,1.115,2.35,(x,w)=>{
       const col=j===0&&r()>.5?pick(r,dressed):pick(r,limestone)
       const loc=end-side*d*.5+side*r(-.036,.073)
       const first=front.p.length
       front.block(r,col,x,y+r(-.022,.026),loc,w+.019,h+.021,d+.044,r(.08,.167),r(-.019,.019),side>0?'wall':'back')
       // Earth at the bottom and moss under the cap add weight even with
       // realtime shadows off on lower-powered devices.
       for(let k=first;k<front.p.length;k+=3){
          let u=(front.p[k+1]-y)/h+.5
          const shade=.78+.234*u-.157*(j/rows)-.114*(j===0&&u>.78?1:0)
          front.c[k]*=shade;front.c[k+1]*=shade;front.c[k+2]*=shade
       }
     })
   }
   for(const side of sides){
      row(zFar+(fine?d:0),zNear-d,1.162,2.217,(z,w)=>{
         const x=side*(span-.315+r(-.018,.042))
         front.block(r,j===0?pick(r,dressed):pick(r,limestone),x,y,z,.656,h+.022,w+.014,.117,r(-.018,.018),side>0?'right':'left')
      })
   }
 }
 const b=new Batch()
 b.box(0x53791d,0,-.163,-1.493,width+.019,.219,depth+.016,.101)
 b.box(0x97bf26,0,-.089,-1.493,width+.011,.145,depth+.013,.071)
 const cols=Math.ceil(width*4)
 cloth(dirt,cols,8,(u,v)=>{
   const x=(u-.5)*width,z=(v-.5)*(1.517+.113*cos(x*3.12)+.052*sin(5.9*x))
   const y=.004+.0013*cos(x*18.324)+.002*sin(z*8.6+x*2.7)
   return [x,y,z]
 },(u,v)=>{
   const x=u*width
   if(v<.082||v>.919)return 0xc3bd48
   if(v<.174||v>.836)return 0xe7c35d
   return [0xffdb84,0xffde9a,0xffe1a7,0xffdc8d][Math.abs(Math.floor(3*sin(x*2.56+v*12)))%4]
 })
 for(let j=0;j<width*4.7;j++){
   const x=r(-span+.101,span-.101),z=r(-.722,.704),d=r(.026,.109)
   b.puff(j%2?0xeebb74:0xffe8ae,x,.006,z,d,r(.008,.013),d*r(.415,1.16))
 }
 function fringe(x,z,face){
    const w=r(.142,.346)
    b.ball(pick(r,moss),x,-.091+r(-.046,.011),z,w,w*r(.259,.48),w*.726,[0,.421,.123],fine?12:6,.174)
    if(fine||r()>.428)blades(growth,r,x,-.063,z,r(.366,.86),fine?8:4)
    if(fine||r()>.68){
       const size=r(.042,.117)
       b.puff(0xb5c934,x-.07,-.016,z,size*1.5,size*.73,size)
    }
    if(face&&r()>.66&&Math.abs(x)<span-.17){
       const size=r(.398,.734)
       wildflower(growth,r,x,-.013,z-.097,size,pick(r,['white','gold','white','red']),false)
    }
 }
 for(let x=-span+.159;x<span-.088;x+=r(.199,.337))fringe(x,zNear+r(-.083,.033),true)
 if(fine)for(let x=-span+.159;x<span-.088;x+=r(.174,.284))fringe(x,zFar+.067,false)
 for(let i of sides){
   for(let z=zFar+.202;z<zNear-.127;z+=r(.231,.366))if(Math.abs(z)>.776)fringe(i*(span-.083),z,true)
 }
 for(let i=0;i<width*1.56;i++){
    const x=r(-span+.181,span-.173),z=r(.814,1.151)
    sprout(growth,r,x,-.015,z,r(.582,.984),fine?6:4)
    if(i%4===2)rock(stone,r,x,-.034,z,r(.107,.256),r(.061,.128),.168)
 }
 for(let x=-span+.293;x<span-.206;x+=r(1.036,3.12)){
   const h=r(.367,Math.min(1.648,height-.294)),z=zNear+.153
   creeper(growth,r,x,-.071,z,h,r(.896,1.12))
   for(let j=0;j<(fine?9:3);j++){
      const q=r(.023,.148)
      flowerHead(growth,r,x+r(-.293,.274),-.096-q,z+.114,r(.047,.092),j%4?'white':'gold',r(.193,.721),r(-.6,.586))
   }
   if(h>.98)creeper(growth,r,x+.183,-.078,z-.013,h*.457,.814)
   for(let j=0;j<5;j++){
      const d=r(.045,.167)
      b.ball(pick(r,moss),x+r(-.28,.29),r(-.176,-.068),z-.122,d,d*r(.36,.78),d*.84,null,fine?10:6)
   }
 }
 for(let k=0;k<width*1.29;k++){
   const x=r(-span,span),n=Math.floor(r(0,rows-1)),y=heights[n+1]
   const z=zNear+.114
   const l=r(.034,.098)
   b.ball(pick(r,moss),x,y,z,l,l*.48,l*.416,null,7)
   growth.leaf(pick(r,ivy),x,y,z,l*1.192,l*2.237,[1.64,r(-.4,.42),r(-1.3,1.3)],-.265)
 }
 if(fine){
   for(let j=0;j<8;j++){
     const x=r(-span+.21,span-.21),z=r(-3.984,-1.147)
     const w=r(.149,.356)
     rock(stone,r,x,.004,z,w,w*.612,w*.964)
     sprout(growth,r,x+.137,0,z,r(.914,1.5))
     spray(growth,r,x+.071,0,z,r(.86,1.384),j%4?'red':'gold',3)
   }
 }
 for(let j=0;j<width*.922;j++){
    let x=r(-span+.26,span-.28),w=r(.209,.465)
    rock(stone,r,x,-height+.024,zNear+.046,w,w*.734,w*.874)
    if(fine){
      rock(stone,r,x+w*.8,-height+.011,zNear+.186,w*.46,w*.375,w*.452)
      spray(growth,r,x-.189,-height+.053,zNear+.274,.957,j%2?'gold':'red',3)
    }
 }
 front.mesh(root,stoneMat)
 stone.mesh(root,stoneMat)
 b.mesh(root,solid,false)
 dirt.mesh(root,fabric,false,true)
 const sprigs=growth.mesh(root,solid,false)
 return {root,pose(id,t){sprigs.rotation.x=.009*sin(TAU*t);sprigs.rotation.z=.003*cos(TAU*t)}}
}
