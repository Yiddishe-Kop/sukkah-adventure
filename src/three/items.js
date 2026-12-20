import * as T from 'three'
import {makeChest} from './treasure.js'
import {makeCoin,sparkle} from './coin.js'
import {Batch,node,PI,TAU,sin,cos,max,clamp,random,satin,leaves} from './shape.js'
import {isDetailed} from './detail.js'
import {palm} from './palm.js'
import {basket,bind,cloth,cream,fabric,lapis,sides,sprout,blossom} from './craft.js'
export {makeCoin,makeChest}
export const wood=0xac5926, oak=0x753715, honey=0xeb9c3c, straw=0xffce64, dark=0x452114, gold=0xffaf0c, sun=0xffe975, rope=0xeab371, teal=0x1d8b86

export function makeBundle(parent){
 const root=node(parent),g=node(root,0,.62,0)
 const r=random(97),b=new Batch(),cut=new Batch()
 // Five cut palm stems meet under the blue wrap. The fronds use the
 // same rolled leaflets that cover the roof once the player gets home.
 for(let j=-2;j<=2;j++){
   const a=j*.426,dx=sin(a),dy=cos(a)
   const end=r(-.518,-.394),z=j%2*.092,len=.83+r(-.07,.064)
   const foot=[-dx*.147,end,z*.72],tip=[dx*.134,-.031,z]
   cut.tube(j%2?0x8a631c:0xc78e31,[foot,[dx*.033,-.173,z*.56],tip],t=>.036-.016*t,8,7)
   cut.ball(0xffd674,...foot,.036,.015,.036,[0,0,-a*.38],9)
   palm(b,r,[tip,[dx*.392,dy*.264,z+.052],[dx*.655,dy*.578,z+.093],[dx*len,dy*len-.018,z+.033]],.235,j===0?3:j<0?1:2,10,[dy,-dx,j*.061],.014)
 }
 cut.form(lapis,[[-.244,.104],[-.212,.12],[-.162,.117],[-.101,.125],[-.086,.108]],18)
 for(const y of [-.227,-.11])cut.ring(sun,0,y,0,.117,.014,[PI/2,0,0])
 for(const i of sides){
   cut.tube(0x1d8dd1,[[0,-.169,.127],[i*.107,-.123,.132],[i*.178,-.103,.136],[i*.191,-.153,.139],[i*.14,-.188,.136],[i*.032,-.164,.118]],.025,7,15)
   cut.tube(lapis,[[0,-.168,.127],[i*.057,-.238,.14],[i*.111,-.295,.143],[i*.133,-.353,.16]],t=>.021+.01*t,7,9)
 }
 cut.ball(0x2499d5,0,-.171,.146,.066,.059,.058,null,14)
 cut.ball(sun,0,-.164,.193,.032,.03,.016,null,11)
 cut.mesh(g,satin)
 b.mesh(g,leaves)
 const star=sparkle(g)
 function pose(id,t){
   const pick=id==='collect'
   g.rotation.set(.071,.27*sin(TAU*t),-.193+.085*sin(TAU*t))
   g.position.y=.64+(pick?.58*t:.076*sin(TAU*t))
   g.scale.setScalar(pick?max(.001,1-t*t):1)
   star.position.set(-.38+.58*t,.36+.21*t,.317)
   star.scale.setScalar(.005+sin(t*PI)**4)
 }
 pose('float',0)
 return {root,pose}
}

const glaze=new T.MeshPhongMaterial({vertexColors:true,specular:0xa36962,shininess:109})
export function makePomegranate(parent){
 const root=node(parent),g=node(root,0,.66,0),spin=node(g)
 const b=new Batch(),calyx=new Batch(),hoop=new Batch()
 const fine=isDetailed(),n=fine?56:24
 const skin=new T.SphereGeometry(1,n,n*.75)
 const glow=new T.Color(0xff5321),attr=skin.attributes.position,tint=[],shade=new T.Color(),r=random(1884)
 // Gentle ribs, a dimple at the stem and a warm blush on the sunny side.
 for(let j=0;j<attr.count;j++){
    const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j)
    const a=Math.atan2(z,x),flute=cos(6*a)*(1-y*y)
    const w=.395*(1+.047*y+.021*flute+.023*(1-y*y))
    attr.setXYZ(j,x*w,y*.377-.044*y**15,z*w)
    shade.set(0xe30b30).lerp(glow,clamp(.177+y*.344+.11*sin(3*a)+.051*flute+r(-.021,.022)))
    shade.multiplyScalar(.926+.39*y+.09*flute).toArray(tint,3*j)
 }
 skin.setAttribute('tint',new T.Float32BufferAttribute(tint,3));skin.computeVertexNormals()
 b.put(skin,0xffffff,0,0,0)
 b.mesh(spin,glaze)
 calyx.form(0xd53e0b,[[.29,.13],[.366,.073],[.385,.095],[.402,.114],[.382,.055],[.359,.001]],n)
 for(let k=0;k<6;k++){
   const a=k*TAU/6
   calyx.leaf(k%2?0xf78712:gold,.062*sin(a),.341,.062*cos(a),.103,.195,[0,a,0,'YXZ'],.51)
   calyx.ball(sun,.104*sin(a),.38,.104*cos(a),.017,.017,.017,null,9)
 }
 calyx.ring(0xffd43f,0,.366,0,.094,.013,[PI/2,0,0],n)
 for(let i of sides){
    calyx.leaf(i===1?0x84b622:0x477d19,0,.329,-.03,.139,i===1?.34:.257,[-.36,-.39,-1.154*i],-.207)
 }
 calyx.mesh(spin,satin)
 // A thin orbit glints without cutting a moving shadow through the fruit.
 hoop.ring(gold,0,0,0,.557,.016,null,n+16)
 hoop.ring(sun,0,0,.013,.561,.005,null,n+16)
 for(let i of sides){
   hoop.ball(sun,.494*i,.259*i,0,.032,.032,.032,null,10)
 }
 const band=hoop.mesh(g,satin,false,false)
 const star=sparkle(g)
 function pose(id,t){
   spin.rotation.y=TAU*t
   band.rotation.set(-.119+.095*sin(TAU*t),.188*cos(TAU*t),.261)
   g.position.y=.662+.075*cos(t*TAU)+(id==='collect'?.8*t:0)
   g.scale.setScalar(id==='collect'?max(.001,1-t):1)
   star.position.set(.432*cos(TAU*t),.35+.182*sin(TAU*t),.263)
   star.scale.setScalar(.001+.95*sin(t*PI)**6)
 }
 pose('spin',0)
 return {root,pose}
}

// A woven basket stays planted. The inner cushion sinks into the rim,
// then the separate sheaves fan out on the rebound.
export function makeSpring(parent){
 const root=node(parent),b=new Batch(),r=random(434),fine=isDetailed()
 basket(b,0,0,0,.711,.445)
 // Blue thread and cream chevrons woven into the reeds, front and back.
 const band=new Batch()
 const radius=y=>.631+y*.379
 const coord=(a,y,add=0)=>[(radius(y)+add)*sin(a),y,(radius(y)+add)*cos(a)]
 cloth(band,fine?80:36,6,(u,v)=>coord(u*TAU,.319-v*.155),(_,v)=>v<.1||v>.9?0x18367a:lapis)
 for(const y of [.16,.319])band.ring(honey,0,y,0,radius(y),.016,[PI/2,0,0],fine?60:32)
 for(let i=0;i<10;i++){
   const a=i*PI/5
   for(let j of sides){
      const paths=[[0,.273],[.021,.271],[.138,.206],[.153,.208]].map(([dx,y])=>coord(a+j*dx,y,.016))
      b.tube(i%5?0x6fbcd9:cream,paths,i%5?.014:.02,6,6)
   }
 }
 band.mesh(root,fabric)
 b.mesh(root)
 const spring=node(root,0,.389,0),pad=new Batch()
 pad.ball(0xe39827,0,.118,0,.684,.191,.682,null,fine?30:16,.16)
 pad.ball(0xffc641,0,.199,0,.587,.118,.585,null,fine?26:12,.25)
 const colors=[0xffd646,0xffe078,0xffb429,0xffec83,0xe88d18,0xffc533]
 const tips=[]
 for(let j=0;j<6;j++){
    const angle=TAU*j/6,group=node(spring),fan=new Batch()
    const count=fine?61:24
    for(let k=0;k<count;k++){
       const a=angle+r(-.578,.578),d=.651*Math.sqrt(r()),dx=sin(a),dz=cos(a)
       const x=dx*d,z=dz*d,y=.328-.317*d*d+r(-.026,.027)
       const tone=colors[Math.floor(r(0,colors.length))]
       const length=r(.123,.212),wide=r(.068,.108)
       const roll=r(.85,1.23)+d*.823
       fan.leaf(tone,x,y-.044,z,wide,length,[roll,a+r(-.429,.429),r(-.358,.358),'YXZ'],-.267)
       if(k%2===0){
          // Combed strands arc outwards and hang over the rim.
          const tip=d+length
          fan.tube(tone,[[x*.82,y-.063,z*.82],[x,y+.022,z],[tip*dx,y+.096-d*.172,tip*dz]],t=>.013*(1-.69*t),4,5)
       }
    }
    fan.mesh(group,leaves)
    tips.push({group,angle})
 }
 pad.mesh(spring)
 function pose(id,t){
   const active=id==='bounce'
   const squeeze=active?sin(TAU*t*1.61)*(1-t)**2:0
   const height=active?1-.774*squeeze:1+.027*sin(t*TAU)
   spring.scale.set(1+squeeze*.095,height,1+squeeze*.095)
   for(const {group,angle} of tips){
      const sway=.054*squeeze+.021*sin(TAU*t+angle)
      group.rotation.set(sway*cos(angle),0,-sway*sin(angle))
   }
 }
 pose('idle',0)
 return {root,pose}
}
export const pickups=[
 {id:'coin',label:'Menorah coin',height:.85,create:makeCoin,clips:[['spin','Spin',2.8],['show','Menorah',2.5],['collect','Collect',.43]],info:'Coins spin above the jump arcs. Two coins buy a fig at the market.'},
 {id:'branch',label:'Schach bundle',height:1.5,create:makeBundle,clips:[['float','Float',2.3],['collect','Collect',.5]],info:'Gather three bundles for the roof of the family Sukkah.'},
 {id:'fruit',label:'Pomegranate',height:1.43,create:makePomegranate,clips:[['spin','Spin',3],['collect','Collect',.53]],info:'Three hidden pomegranates reward the trickier routes.'},
 {id:'spring',label:'Hay basket',height:.99,aspect:1.6,create:makeSpring,clips:[['idle','Idle',1.6],['bounce','Spring',.58]],info:'Drop onto the straw for a high bounce. Steer in the air to reach the upper path.'},
 {id:'chest',label:'Treasure chest',height:1.51,create:makeChest,clips:[['closed','Closed',2],['open','Unlock',1],['opened','Open',2]],info:'Opening the chest refills your hearts and awards 15 coins.'},
]

export function makeFlag(parent){
 const root=node(parent),pole=new Batch(),r=random(12),fine=isDetailed()
 pole.bar(wood,[0,0,0],[0,2.372,0],.072,.052,14)
 pole.bar(dark,[0,.008,0],[0,.144,0],.17,.148,9)
 for(const h of [.182,.354,2.325])bind(pole,0,h,0,h===.182?.096:.067,3)
 pole.bar(0x713817,[0,.146,0],[0,.332,0],.114,.081,12)
 pole.ball(gold,0,2.423,0,.1,.126,.1,null,fine?22:10)
 pole.ring(sun,0,2.414,0,.101,.012,[PI/2,0,0])
 pole.ball(sun,0,2.542,0,.034)
 for(let j of sides){
   sprout(pole,r,.164*j,0,.074,.76,7)
   blossom(pole,r,.195*j,.024,.106,.717,j>0?0xffe141:0xff411e)
 }
 pole.mesh(root)
 const flag=node(root),ties=new Batch()
 for(const j of sides){
   bind(ties,0,.24*j,0,.066,2)
   ties.bar(0xe2a342,[.039,.24*j,0],[.122,.24*j,0],.021,.021,8)
 }
 ties.mesh(flag)
 const b=new Batch()
 // A small swallowtail. The woven edges, sun disk and rays move with
 // the same surface, including when a pose is interrupted mid-raise.
 const shape=(u,v)=>[.081+u*(1.042-.213*(1-Math.abs(2*v-1))),.342-.684*v,0]
 cloth(b,fine?68:30,fine?40:16,shape,(u,v)=>{
   const edge=Math.min(v,1-v)
   if(edge<.018||u>.986)return 0x153585
   if(edge<.079||u>.95||u<.04)return 0xffce4a
   if(Math.abs(edge-.125)<.013)return 0x52afe2
   return lapis
 })
 for(let j of sides){
    b.bar(gold,[.465,0,.004*j],[.465,0,.011*j],.151,.148,fine?48:22)
    b.bar(0xffdc42,[.465,0,.011*j],[.465,0,.014*j],.121,.119,fine?38:18)
    for(let k=0;k<12;k++){
      const a=k*TAU/12
      b.ball(0xffd847,.465+.196*sin(a),.196*cos(a),.009*j,.014,.031,.007,[0,0,-a],fine?9:5)
    }
 }
 const banner=b.mesh(flag,fabric,false)
 const pos=banner.geometry.attributes.position,rest=pos.array.slice()
 pos.setUsage(T.DynamicDrawUsage)
 banner.userData.deform=true
 function pose(id,t){
   const rise=id==='raise'?clamp(t*1.7):id==='raised'?1:0
   flag.position.y=.93+1.064*rise*rise*(3-2*rise)
   const phase=t*TAU
   for(let i=0;i<rest.length;i+=3){
      const x=rest[i],y=rest[i+1],v=x-.081,flow=7.32*v-phase*2-1.42*y
      pos.array[i]=x-.028*v*(1+sin(flow*.5))
      pos.array[i+1]=y+v*(.052*sin(flow*.5)-.05)
      pos.array[i+2]=rest[i+2]+v*(.119*sin(flow)+.047*sin(phase+v*2.6))
   }
   pos.needsUpdate=true
   banner.geometry.computeVertexNormals()
 }
 pose('raised',0)
 return {root,pose,flag}
}
