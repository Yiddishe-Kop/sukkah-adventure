import {grapeShape} from './foliage.js'
// A fan of lobed leaves wraps the corner of the stone cottage. The entire
// pergola is built from the same geometry in the village and on the turntable.
import * as T from 'three'
import {Batch,node,PI,TAU,cos,sin,random,leaves,solid,satin} from './shape.js'
import {isDetailed} from './sculpt.js'
const leafPalette=[0x416c21,0x669327,0x93b825,0x7da81c,0xb2ce2b,0x94b832]
const vineWood=0x704022

const greenGlaze=solid.clone()
greenGlaze.shininess=19
greenGlaze.specular.set(0x28351b)

function sprig(b,r,x,y,z,size,angle,detail){
 const dot=leafPalette[Math.floor(r(0,leafPalette.length))]
 const a=r(-.57,.52),k=r(-.94,.94),bend=Math.floor(r(-1,2))
 const g=grapeShape(bend,detail)
 b.put(g,dot,x,y,z,size*r(.88,1.14),size,size,[a,k,angle],.18)
}
function bunch(b,f,r,x,y,z,size,preview=false){
 f.tube(0x688224,[[x+.063*size,y+.155*size,z-.118*size],[x-.033*size,y+.118*size,z],[x,y-.074*size,z]],size*.017,5,6)
 const fruit=[0x6d287d,0x8c3ca0,0xa946aa,0x57245f,0x853295]
 const lobes=isDetailed()?[5,6,5,4,3,1]:[4,5,3,1]
 for(let j=0;j<lobes.length;j++){
   const count=lobes[j],w=(isDetailed()?[.072,.102,.084,.063,.043,0]:[.074,.092,.05,0])[j]
   for(let k=0;k<count;k++){
     const a=TAU*k/count+.535*j,l=size*r(.058,.073)
     const col=fruit[Math.floor(r(0,j===0?3:5))]
     b.ball(col,x+size*w*cos(a),y-size*(j*(isDetailed()?.079:.122)+r(-.017,.017)),z+w*size*sin(a),l,l*1.088,l,null,preview?22:isDetailed()?11:6,.26)
   }
 }
 sprig(f,r,x-.03,y+.119,z+.053,size*.216,-.98)
 sprig(f,r,x+.03,y+.146,z+.04,size*.24,.89)
}

export function arbor(root,seed){
 const frame=node(root,0,3.216,1.358),timber=new Batch(),cluster=new Batch(),green=new Batch()
 const r=random(seed)
 for(const x of [-2.026,-1.22,.198,1.221,2.046]){
   timber.box(0x8e4921,x,-.052,-.047,.131,.153,.816,.023)
   timber.ball(0xd18642,x,-.047,.368,.049,.043,.009,null,8)
 }
 timber.bar(0x703115,[-2.388,-.038,.172],[2.37,.004,.172],.067,.065,10)
 timber.bar(0x9a582c,[-2.334,.018,.284],[2.342,-.02,.284],.046,.061,9)
 timber.mesh(frame)
 const vine=node(frame)
 function run(length,origin,phase){
   const pts=[]
   for(let i=0;i<9;i++){
     const u=i/8
     pts.push([origin+u*length,.086+.07*sin(u*11+phase),.202+.117*cos(u*12+phase)])
   }
   green.tube(vineWood,pts,t=>.019+.024*(1-t),6,22)
   for(let i=0;i<length*8;i++){
     const x=origin+i/8,y=.109+.061*sin(x*4)+.045*cos(x*5.8)
     const height=.371+.106*cos(phase+x*3.7)
     if(i%3!==0)sprig(green,r,x,y+.016,.13+r(-.118,.184),r(.251,.419),r(1.71,4.589))
     sprig(green,r,x,y,.223+r(-.047,.074),r(.246,.381),r(-1.52,1.26))
     sprig(green,r,x,y-.026,.25+r(.061,.139),height*r(.62,1.13),r(-1.16,1.31))
   }
 }
 run(4.65,-2.316,.2)
 for(let [x,y,z,s] of [[-2.084,-.072,.318,.82],[-1.399,-.074,.383,1.08],[-1.086,-.016,.231,.72],[.344,-.013,.294,.82],[.656,-.091,.422,1.04],[1.721,-.057,.298,.94],[2.08,-.166,.351,.86]]){
    bunch(cluster,green,r,x,y,z,s)
 }
 // Hanging tendrils and a woody stem climb the sunny corner.
 for(let side of [-1,1]){
   const x=2.164*side
   const h=side>0?1.69:.843
   const pts=[]
   for(let j=0;j<=10;j++){
     const k=j/10
     pts.push([x+.082*sin(k*8.43)*side,-h*k,.245-.287*k])
   }
   green.tube(vineWood,pts,t=>.031-.019*t,6,16)
   for(let j=0;j<h*11;j++){
     const y=-j/11
     sprig(green,r,x+.074*sin(y*7),y,.264+.154*y,r(.145,.367),.98*(j%2?1:-1))
   }
 }
 if(isDetailed())for(let x of [-1.922,-.754,.872,1.495]){
    const p=[]
    for(let j=0;j<=28;j++){
      const a=j/28
      p.push([x+.064*sin(a*9),-.051-.118*a+.077*cos(a*9),.324+.099*a])
    }
    green.tube(0x819121,p,.008,5,26)
 }
 cluster.mesh(vine,satin,false)
 green.mesh(vine,greenGlaze,isDetailed())
 // Continue the greenery along the western parapet.
 const side=node(root,-2.28,3.16,-.252)
 side.rotation.y=-PI/2
 const lateral=new Batch(),grapes=new Batch()
 lateral.tube(vineWood,[[-1.56,.028,.046],[-.591,-.069,.058],[.566,.024,.113],[1.79,.171,.141]],.044)
 for(let j=0;j<21;j++){
   const x=j*.154-1.454
   sprig(lateral,r,x,.119,.074,r(.246,.442),r(-.97,.932))
   if(j%3!==0)sprig(lateral,r,x,.128,.072,r(.218,.463),r(1.84,4.16))
 }
 for(let x of [-.937,.824])bunch(grapes,lateral,r,x,-.165,.164,.917)
 lateral.mesh(side,greenGlaze,false);grapes.mesh(side,satin,false)
 return (t,wind)=>{
   const a=TAU*t
   vine.rotation.x=wind*(.048*sin(a)+.026*sin(3*a))
   vine.rotation.z=wind*.0075*sin(a*2)
   side.rotation.x=wind*.066*sin(a+.9)
 }
}

export function makeGrapevine(parent){
 const root=node(parent),stem=new Batch(),r=random(178)
 stem.tube(vineWood,[[-.48,.721,-.055],[-.246,.794,-.045],[.037,.771,0],[.288,.821,-.017],[.41,.788,-.061]],u=>.031-.017*u,9,24)
 const curl=[]
 for(let j=0;j<42;j++){
   const a=j/41
   curl.push([.366-.19*a+.063*sin(a*11),.797-.34*a+.048*sin(a*13),-.065+.136*a])
 }
 stem.tube(0x638126,curl,.007,6,42)
 stem.mesh(root)
 const leafA=node(root,-.027,.784,.033),leafB=node(root,.018,.776,.025)
 for(const [o,col,s,bend] of [[leafA,0x79aa1d,.536,1],[leafB,0xa3bb26,.348,-1]]){
    const leaf=new Batch()
    leaf.put(grapeShape(bend,2),col,0,.028,0,s,s,s*.78,null,.12)
    leaf.tube(0x688c25,[[0,0,0],[0,-.052,.029],[0,-.123,.066]],.012,8,10)
    leaf.mesh(o,greenGlaze)
 }
 const cluster=node(root,.049,.755,0),b=new Batch(),f=new Batch()
 bunch(b,f,r,0,-.174,.015,1.016,true)
 f.tube(0x688224,[[0,.022,0],[.034,.004,-.043],[.066,-.016,-.104]],.014,7,8)
 b.mesh(cluster,satin);f.mesh(cluster,greenGlaze)
 function pose(id,t){
    const wind=id==='wind'?1:.35,phase=t*TAU
    const swing=id==='turn'?1.84*sin(PI*t)**2:0
    leafA.rotation.set(.067+wind*.33*sin(phase),swing-.09+.376*wind*sin(phase*2),-.852+.24*wind*sin(phase))
    leafB.rotation.set(-.11+.28*wind*cos(phase),-.42+.41*wind*sin(phase),1.174+.19*wind*sin(phase+.9))
    cluster.rotation.z=.202*wind*cos(phase-.9)
 }
 pose('idle',0)
 return {root,pose}
}
