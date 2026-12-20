import {landingDuration} from '../gait.js'
import {vessel} from './craft.js'
import {good} from './goods.js'
import {halo} from './ornaments.js'
import {Vector3} from 'three'
import {thighLength,shinLength,plant,runStep} from './stride.js'
import {sandal} from './sandals.js'
import {head} from './face.js'
import {Smooth as Batch,sculpt,blush,cocoaMat,velvet} from './sculpt.js'
import {node,PI,TAU,sin,cos,min,max,abs,clamp,random,solid,satin} from './shape.js'
const skin=0xf7a667,cheeks=0xf79564,ear=0xc9623b,hair=0x402019,cocoa=0x281419,
linen=0xfff4d7,hem=0xe6c48a,blue=0x1471da,navy=0x153f92,gold=0xffc345,leather=0x9c4926,sole=0x5e291a
const sides=[-1,1]
const cloth=solid.clone()
cloth.shininess=6
function arm(torso,i){
 const joint=node(torso,.207*i,.429,0),b=new Batch()
 b.form(linen,[[-.198,.091],[-.184,.102],[-.02,.09],[.042,.072],[.075,.042],[.084,.001]],16)
 b.bar(hem,[0,-.192,0],[0,-.166,0],.106,.106,16)
 b.bar(linen,[0,-.185,0],[0,-.171,0],.108,.108,16)
 b.ball(skin,0,-.216,0,.07,.087,.07)
 b.mesh(joint)
 const elbow=node(joint,0,-.23,0),f=new Batch()
 f.bar(skin,[0,0,0],[0,-.178,0],.068,.054,14)
 f.ball(skin,0,-.2,.008,.078,.087,.077)
 f.ball(skin,-.044*i,-.183,.061,.04,.051,.037)
 f.mesh(elbow)
 return {joint,elbow,i}
}
function leg(hips,i){
 const thigh=node(hips,i*.12,0,0),b=new Batch()
 b.bar(skin,[0,0,0],[0,-.25,0],.106,.079,14)
 b.ball(skin,0,-.246,0,.08,.082,.082)
 b.mesh(thigh)
 const shin=node(thigh,0,-thighLength,0),s=new Batch()
 s.form(skin,[[-.247,.061],[-.182,.07],[-.102,.085],[-.024,.075],[0,.077]],12)
 s.mesh(shin)
 const foot=node(shin,0,-shinLength,0)
 sandal(foot,i)
 foot.name=i>0?'Sandal R':'Sandal L'
 return {thigh,shin,foot,i}
}
function torsoModel(group){
 const b=new Batch()
 b.form(linen,[[-.146,0],[-.146,.27,.233],[-.118,.273,.231],[.103,.199,.177],[.17,.201,.161],[.29,.214,.18],[.421,.229,.181],[.469,.217,.161],[.521,.127,.108],[.525,0]],24)
 b.form(hem,[[-.139,.277,.238],[-.121,.277,.237]],24)
 b.form(blue,[[.066,.216,.195],[.092,.22,.191],[.161,.212,.18],[.179,.209,.176]],24)
 b.form(navy,[[.096,.223,.193],[.11,.22,.191]],24)
 b.bar(skin,[0,.47,0],[0,.65,0],.12,.109)
 b.ring(hem,0,.502,0,.143,.016,[PI/2,0,0])
 for(let i of sides){
   b.tube(hem,[[i*.093,.496,.107],[i*.036,.432,.18],[0,.398,.182]],.012)
   for(let k=0;k<3;k++){
     const x=i*(.226+.013*k)
     b.tube(0xfffaeb,[[x,-.127,.102],[x+i*.017,-.215,.113],[x+i*.036,-.286-.011*k,.097]],.007,5,4)
   }
 }
 b.tube(leather,[[-.184,.475,-.113],[-.18,.533,.015],[-.17,.468,.127],[0,.286,.19],[.154,.167,.142],[.23,.114,.045]],.033)
 b.ball(gold,.038,.246,.188,.028,.035,.013,[0,.15,-.69])
 b.mesh(group,cloth)
 const satchel=node(group,.243,.13,.024)
 const bag=new Batch()
 bag.box(sole,0,-.075,0,.124,.248,.27,.043)
 bag.box(leather,.006,-.066,0,.134,.233,.257,.038)
 bag.box(0xc46b2c,.027,-.02,0,.122,.13,.268,.028)
 bag.box(sole,.089,-.073,0,.02,.088,.06,.009)
 bag.box(gold,.104,-.079,0,.016,.048,.048,.008)
 bag.mesh(satchel)
 return satchel
}
function sash(parent,i){
 const parts=[]
 let tip=node(parent,i*.124,.145,-.145)
 for(let j=0;j<5;j++){
   let b=new Batch()
   const len=i>0?.112:.086
   b.box(j%2?0x1b69d1:blue,0,0,-len/2,.105-j*.008,.028,len+.015,.01)
   if(j===4)b.box(gold,0,.001,-len+.018,.073,.03,.012)
   b.mesh(tip)
   parts.push(tip);tip=node(tip,0,0,-len)
 }
 return parts
}

export function boyState(g){
 const p=g.p
 if(g.won)return ['cheer',((g.clock-g.wonAt)/1.55)%1]
 if(p.action){
   if(p.action==='wave')return ['wave',1-p.delay/p.duration]
   if(p.action==='enter'||p.action==='exit')return ['idle',.1]
   return [p.action==='water'||p.action==='fill'?'water':'weave',1-p.delay/p.duration]
 }
 if(p.hit>0||g.wet>0)return ['hit',1-p.hit/.25]
 if(!p.ground)return [p.takeoff==='bounce'?'bounce':p.vy< -4?'fall':'jump',clamp(.5-p.vy/30)]
 if(p.brake>0)return ['brake',1-p.brake/.17]
 if(Math.abs(p.vx)>.35)return [Math.abs(p.vx)>7?'dash':'run',p.phase%1]
 if(p.landing>0)return ['land',clamp(1-p.landing/landingDuration)]
 if(g.clock<1.48&&!g.practice)return ['wave',g.clock/1.48]
 return ['idle',g.clock/3.2%1]
}

export const boyClips=[
 ['idle','Idle',3.2],['run','Run',.56],['dash','Sprint',.42],['jump','Jump',.92],['fall','Fall',1.2],['land','Land',.56],['brake','Skid',.8],['bounce','Bounce',.88],['hit','Hurt',.74],['water','Water',1.8],['weave','Weave',1.3],['wave','Wave',2.5],['cheer','Celebrate',1.55],['lantern','Carry lamp',2.37]
]
export function makeBoy(parent,gear='studio'){
 const root=node(parent),pivot=node(root),hips=node(pivot),torso=node(hips)
 const bag=torsoModel(torso),headJoint=node(torso,0,.536,0),skull=node(headJoint,0,.331,0)
 const expression=head(skull)
 const arms=sides.map(i=>arm(torso,i)),legs=sides.map(i=>leg(hips,i)),tails=sides.map(i=>sash(torso,i))
 const jar=node(torso,0,.178,.414),j=new Batch()
 vessel(j,0xdb7325,0,-.164,0,.57,true)
 j.mesh(jar)
 const pack=gear==='pack'||gear==='ridge'||gear==='studio'?good(torso,'pack'):null
 if(pack){
    pack.scale.setScalar(.564)
    pack.position.set(0,.268,-.256)
    pack.rotation.y=PI
 }
 const lamp=gear==='studio'||gear==='ridge'?node(root):null
 let warm,hand
 if(lamp){
    hand=arms[0].elbow
    const vessel=good(lamp,'lamp')
    vessel.scale.setScalar(.582)
    vessel.rotation.y=-PI*.5
    warm=halo(lamp,0xff9a2e,1.457)
    warm.position.set(0,.12,.03)
    lamp.name='Pilgrim lamp'
 }
 const tip=new Vector3()
 // Keep the lamp level and let its handle follow the palm even when the
 // elbow, shoulder and torso are blending between different actions.
 function settleLamp(){
    if(!lamp?.visible)return
    tip.set(0,-.2,.008)
    hand.localToWorld(tip)
    root.worldToLocal(tip)
    lamp.position.set(tip.x,tip.y+.021,tip.z+.263)
 }
 function pose(clip,t,options={}){
   const lantern=clip==='lantern',carrying=lantern||gear==='ridge'
   if(pack)pack.visible=gear!=='studio'||lantern
   if(lamp){
      lamp.visible=carrying
      warm.scale.setScalar(1.388+.09*sin(TAU*6*t)+.056*cos(TAU*9*t))
      warm.rotation.y=options.facing?-options.facing*1.284:0
   }
   const stride=clip==='run'||clip==='dash',sprint=clip==='dash',brake=clip==='brake',wave=clip==='wave',cheer=clip==='cheer'
   const air=clip==='jump'||clip==='bounce'||clip==='fall',land=clip==='land',hit=clip==='hit'
   const work=clip==='weave',water=clip==='water'
   const phase=TAU*t,forward=sin(phase),bob=forward*forward,arc=sin(t*PI)
   const rise=options.rise??(clip==='fall'?-1:1-2*t)
   const crouch=land?sin(PI*clamp(t)**.55)**2:0
   const cycle=options.time??t*3.2
   const breath=sin(cycle*3.8)
   const lean=stride?(sprint?.37:.21):brake?-.36:hit?-.29:air?.077:water?.29*arc:work?.22+.08*sin(phase*3):0
   const hands=cheer?clamp(arc*2):0
   const boost=cheer?sin(PI*clamp((t-.16)/.44))**1.45:0
   pivot.position.y=options.grounded?0:air&&clip!=='fall'?(clip==='bounce'?1.04:.68)*4*t*(1-t):hit?.25*arc:cheer?boost*.48:0
   hips.position.y=stride?.524+(sprint?.114:.091)*bob:.594+.0039*breath-.14*crouch-(brake?.078:0)-(work?.051:0)
   torso.rotation.set(lean+.26*crouch,stride?-.17*forward:wave?-.09*arc:0,stride?.054*forward:wave?.066*arc:0)
   headJoint.rotation.set(-lean*.65+.037*breath+(air?-rise*.2:0)+(water?.29*arc:0)+(work?.24:0)-(cheer?.25*hands:0),stride?.11*forward:wave?-.12*arc:.075*sin(cycle*1.9),wave?-.116*arc:0)
   expression(clip,t,cycle,options.facing||0)
   if(options.facing)headJoint.rotation.y-=options.facing*.49
   bag.rotation.set(.05+(stride?.29*cos(phase):air?-.44*rise:.048*breath),.16,stride?.085*bob:0)
   jar.visible=water||!!options.filling;jar.rotation.x=water&&!options.filling?arc*1.74:0
   for(const {joint,elbow,i} of arms){
     const gait=forward*i
     let swing=stride?gait*(sprint?1.19:.95)-.17:air?i*1.13-.44+rise*.28:brake?.63:hit?-1.48:land?.68*crouch:work?-.91+.36*i*sin(phase*3):water?-.98:cheer?-hands*2.37:.056*breath
     let out=.24+(air?.35:land?.65*crouch:brake?.55:hit?.83:cheer?.59*hands:0)
     let bend=stride?-1.06:air?-.61:work?-1.21:water?-.62:-.19
     if(wave&&i===1){swing=-.3*arc;out=.24+(1.94+.23*sin(phase*3))*clamp(arc*2.8);bend=-.52*arc}
     const lit=carrying&&i<0
     if(lit){
        swing=-.66-lean+(stride?.125*gait:air?-.166:.049*breath)
        out=.323
        bend=-.986+(air?-.153:0)
     }
     joint.rotation.set(swing,0,i*out);elbow.rotation.set(bend,0,(work||water)&&!lit?-i*.55:0)
   }
   settleLamp()
   for(const joints of legs){
     const {thigh,shin,foot,i}=joints,hip=hips.position.y
     if(stride)runStep(joints,hip,t,sprint)
     else if(air){
       const leg=i>0?1.27+.21*rise:.05+.21*rise
       const knee=i>0?1.06:1.61
       const ankle=i>0?-.31:.58
       thigh.rotation.set(-leg,0,.045*i);shin.rotation.set(knee,0,0);foot.rotation.set(-ankle,i*.087,0)
     }else if(brake)plant(joints,hip,.24*i,i>0?-.19:.25)
     else if(hit)plant(joints,hip,(.14+.088*i)*arc,-.21*arc,.081*arc)
     else if(cheer)plant(joints,hip,-.075*boost,.32*boost,.094*boost)
     else plant(joints,hip)
   }
   tails.forEach((tail,j)=>tail.forEach((part,i)=>{
     const wind=sin(cycle*9-i*.8+j*.9)
     part.rotation.set((i===0?(stride?-.12:air?-.13-.47*rise:-1.12):.045)+wind*(stride||air?.145:.065),.056*sin(cycle*5-i*.43)+.05*(j?1:-1),.115*wind)
   }))
 }
 pose('idle',0)
 return {root,pose,pivot,jar,legs,lamp,settleLamp}
}
