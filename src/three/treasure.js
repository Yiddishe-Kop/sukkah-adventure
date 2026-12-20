// The arched cedar lid, its gold hoops and its lock share one rear hinge.
import * as T from 'three'
import {Batch,node,PI,TAU,sin,cos,random,clamp} from './shape.js'
import {Timber,sides} from './craft.js'
import {makeCoin,sparkle} from './coin.js'
import {isDetailed} from './detail.js'

const brass=0xf3a015,highlight=0xffdd58,shadow=0xa35412,deep=0x51200d
const cedar=[0xb6370c,0xd94a0e,0xbe380c,0xf76d19,0xc6450d]
const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:37,specular:0xd87c2b})

function arch(batch,color,x,width,outer,inner=0,from=0,to=PI,bevel=.006){
 const steps=Math.max(3,Math.ceil((to-from)*(isDetailed()?13:5)))
 const section=new T.Shape()
 const point=(t,r)=>[-r*cos(t),r*sin(t)]
 section.moveTo(...point(from,outer))
 for(let j=1;j<=steps;j++)section.lineTo(...point(from+(to-from)*j/steps,outer))
 if(inner>0){
   for(let j=steps;j>=0;j--)section.lineTo(...point(from+(to-from)*j/steps,inner))
 }else section.lineTo(0,0)
 section.closePath()
 const piece=new T.ExtrudeGeometry(section,{depth:width,bevelThickness:bevel,bevelSize:bevel,bevelSegments:isDetailed()?3:1})
 batch.put(piece,color,x-width/2,.044,.44,1,1,1,[0,PI/2,0],.11)
}
function lock(b){
 const plaque=new T.Shape()
 plaque.moveTo(-.138,.079)
 plaque.bezierCurveTo(-.121,.181,.121,.181,.138,.079)
 plaque.lineTo(.15,-.068)
 plaque.bezierCurveTo(.157,-.208,-.157,-.208,-.15,-.068)
 plaque.closePath()
 const rim=new T.ExtrudeGeometry(plaque,{depth:.055,bevelSize:.017,bevelThickness:.017,bevelSegments:3})
 b.put(rim,shadow,0,0,.909,1,1,1)
 b.put(rim,highlight,0,0,.934,.926,.93,.82)
 b.put(rim,brass,0,0,.964,.773,.79,.521)
 const slot=new T.Shape()
 slot.moveTo(-.034,-.077)
 slot.lineTo(-.021,-.013)
 slot.absarc(0,.029,.047,-2.03,-1.11,true)
 slot.lineTo(.034,-.077)
 slot.closePath()
 b.put(new T.ExtrudeGeometry(slot,{depth:.006,bevelSize:.002,bevelThickness:.002,bevelSegments:2}),0x36160c,0,0,1.003)
 for(const x of sides)b.ball(0xfff1a6,x*.095,.013,1.002,.012,.012,.008)
}

export function makeChest(parent){
 const root=node(parent),lid=node(root,0,.622,-.44)
 const base=new Timber(),rim=new Batch(),dome=new Batch(),straps=new Batch()
 const fine=isDetailed(),n=fine?16:8
 base.box(deep,0,.247,0,1.29,.44,.837,.025)
 // The opening is hollow. Coins rest just inside a dark red lining.
 for(let j=0;j<3;j++)for(const s of sides){
   base.box(cedar[j],0,.141+j*.176,s*.394,1.295,.175,.088,.015)
   base.box(cedar[j+1],s*.608,.141+j*.176,0,.085,.175,.793,.015)
 }
 base.box(0x65151b,0,.441,0,1.164,.045,.714,.012)
 for(const s of sides){
   for(const [y,h] of [[.058,.114],[.569,.095]]){
     rim.box(brass,0,y,s*.405,1.376,h,.123,.018)
     rim.box(brass,s*.627,y,0,.121,h,.816,.018)
     rim.box(highlight,0,y+.023,s*.469,1.349,.019,.008,.004)
   }
   rim.box(brass,s*.645,.336,0,.057,.45,.156,.018)
   rim.ring(0x703616,s*.694,.286,0,.096,.021,[0,PI/2,0],n+4)
   rim.bar(shadow,[s*.672,.383,0],[s*.736,.383,0],.062,.054,n+2)
   rim.ball(highlight,s*.74,.383,0,.015,.038,.038,null,n)
   for(const side of sides){
     rim.box(brass,s*.493,.322,.426*side,.13,.531,.071,.016)
     rim.box(highlight,s*.493+.05*side,.33,.461,.013,.452,.009,.004)
     if(side<0)rim.bar(shadow,[s*.488-.079,.614,-.464],[s*.488+.079,.614,-.464],.043,.043,n)
     for(const h of [.167,.453,.567]){
       rim.ball(shadow,s*.493,h,.467*side,.034,.034,.014,null,n)
       rim.ball(highlight,s*.493,h+.003,.473*side,.024,.025,.017,null,n)
     }
   }
 }
 base.mesh(root)
 rim.mesh(root,metal)
 // Radial staves have a real inner surface, visible when the lid opens.
 arch(dome,deep,0,1.27,.401,.377)
 const boards=9
 for(let j=0;j<boards;j++)arch(dome,cedar[(j+1)%5],0,1.292,.426,.402,(j+.056)*PI/boards,(j+.944)*PI/boards,.007)
 for(const s of sides){
   arch(dome,0xa1320a,s*.627,.043,.415)
   arch(straps,brass,s*.634,.053,.448,.386,0,PI,.011)
   arch(straps,brass,s*.493,.112,.456,.428,0,PI,.01)
   arch(straps,highlight,s*.493-.052*s,.009,.465,.453,0,PI,.004)
   for(let j=0;j<5;j++){
     const a=PI*(j+.37)/4.74
     straps.ball(highlight,s*.493,.044+.466*sin(a),.44+.466*cos(a),.032,.032,.032,null,n)
   }
   straps.box(brass,0,.039,.44+.409*s,1.374,.075,.12,.018)
   straps.box(brass,s*.634,.039,.44,.109,.076,.799,.016)
 }
 lock(straps)
 dome.mesh(lid)
 straps.mesh(lid,metal)
 const hoard=node(root),coins=new Batch(),r=random(208)
 for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
    const count=1+Math.floor(r(0,3))
    const x=j*.209+r(-.027,.027),z=k*.211+r(-.019,.019)
    for(let i=0;i<count;i++){
      const y=.473+i*.039
      coins.bar(i%2?brass:0xffc01b,[x,y,z],[x,y+.037,z],.105,.104,n+4)
      coins.ring(highlight,x,y+.037,z,.093,.009,[PI/2,0,0],n+4)
    }
 }
 coins.mesh(hoard,metal)
 const award=makeCoin(hoard,true)
 award.root.position.set(.053,.499,.104)
 award.spinning.rotation.x=-.26
 const shine=sparkle(root)
 function pose(id,t){
   const opening=id==='open',open=opening?1-(1-t)**4:id==='opened'?1:0
   lid.rotation.x=-1.898*open-(opening?.095*sin(t*TAU*1.46)*sin(t*PI):0)
   hoard.position.y=open*.063
   const reveal=opening?clamp((t-.12)/.49):open
   award.root.scale.setScalar(.001+reveal*(.484+.083*sin(PI*reveal)))
   award.pose('show',t)
   award.root.rotation.y=.312*cos(t*TAU)-.264
   const phase=t*TAU
   shine.position.set(.474*cos(phase),.729+.258*open+.097*sin(phase),.481)
   shine.scale.setScalar(.001+sin(t*PI)**5*.82)
 }
 pose('closed',0)
 return {root,pose}
}
