import {Batch,node,satin,solid,random,PI,TAU,sin,cos,clamp} from './shape.js'
import {Smooth,cocoaMat,velvet} from './sculpt.js'
import {sides,gold,lapis} from './craft.js'
import {makeGoat} from './goat.js'

const snow=0xfff8da,cream=0xffe8bc,ivory=0xfffaed,ink=0x28192b,coral=0xff8179
function eyes(parent,x,y,z,w,h,turn=.32){
 const pivots=[]
 for(const i of sides){
   const pivot=node(parent,i*x,y,z),b=new Smooth()
   pivot.rotation.y=turn*i
   b.ball(ink,0,0,0,w,h,w*.58,null,18)
   b.ball(0x874229,0,-h*.112,w*.237,w*.884,h*.84,w*.44)
   b.ball(0x241635,-.012*w,.117*h,.341*w,w*.817,h*.827,w*.417)
   b.ball(0xffffff,-.292*w,h*.452,w*.697,w*.296,w*.326,w*.19)
   b.ball(0xffea9d,w*.389,-h*.36,w*.602,w*.154,w*.135,w*.113)
   b.mesh(pivot,cocoaMat,false,false)
   pivots.push(pivot)
 }
 return (t,closed=false)=>{
    const blink=closed?1:clamp(1-Math.abs(t-.761)*29)
    for(const p of pivots)p.scale.y=1-.938*blink
 }
}

export function makeDove(parent){
 const root=node(parent),body=node(root,0,.39),head=node(body,0,.224,.16),tail=node(body,0,0,-.231)
 const feathers=new Smooth(),face=new Smooth(),feet=new Smooth()
 feathers.ball(snow,0,0,-.048,.323,.318,.409,[.241,0,0],24)
 feathers.ball(ivory,0,.014,.11,.297,.309,.287,null,24)
 feathers.mesh(body,velvet)
 const fan=new Smooth()
 for(let i=-2;i<=2;i++)fan.ball(i%2?cream:ivory,.071*i,.092,-.14,.102,.081,.257,[.43,-.184*i,0],17)
 fan.mesh(tail,velvet)
 face.ball(ivory,0,0,0,.358,.358,.341,null,32)
 face.ball(0xff9225,0,-.076,.341,.099,.059,.116,[.135,0,0])
 face.ball(0xf06613,0,-.105,.341,.079,.036,.086)
 face.ball(0xffc75e,0,-.063,.381,.082,.051,.112,[.173,0,0])
 for(let i of sides){
   face.ball(0xffab8b,i*.232,-.104,.232,.069,.039,.024,[0,i*.769,0])
   face.ball(ivory,i*.046,.317,-.065,.066,.071,.184,[.435,-.376*i,.02])
   feet.bar(0xe37314,[i*.105,-.205,.046],[i*.114,-.371,.036],.027,.029)
   for(let k=-1;k<=1;k++)feet.ball(0xff9225,i*.114+k*.032,-.371,.089,.029,.026,.082,[.008,k*.36,0])
 }
 face.mesh(head,satin)
 feet.mesh(body,satin)
 const blink=eyes(head,.146,-.022,.306,.067,.09,.41)
 const wings=sides.map(i=>{
   const joint=node(body,i*.232,.131,0),b=new Smooth()
   b.ball(0xf3e8ce,i*.139,-.014,-.04,.241,.085,.259,[.22,i*.157,0])
   for(let k=0;k<5;k++){
      const u=k/4
      b.ball(k%2?0xfff4d7:ivory,i*(.296+.111*u),.028*u,.138-.379*u,.219+.055*u,.067,.085,[.07,.32*i*u,.13*i],17)
   }
   b.ball(snow,i*.212,.044,-.012,.194,.079,.22)
   b.mesh(joint,velvet)
   return joint
 })
 function pose(id,t){
    const a=t*TAU,fly=id==='fly',hop=id==='hop'?Math.max(0,sin(a))**.71:0
    const chirp=id==='coo'?Math.max(0,sin(a*2)):0
    body.position.y=.395+(fly?.374+.069*sin(a*2):hop*.224)
    body.rotation.x=fly?.321+.067*sin(a*2):-.047+.047*cos(a)+.091*hop
    body.scale.y=1+.027*sin(a)+.02*chirp
    head.rotation.set(.111*cos(a)-.13*fly+.127*chirp,.266*cos(a),.189*sin(a))
    head.position.y=.247+.031*cos(a*2)+.065*chirp
    tail.rotation.set(.214+.126*sin(2*a),.16*sin(a),0)
    for(let i=0;i<wings.length;i++){
       const s=sides[i]
       wings[i].rotation.z=s*(fly?.11+.998*sin(a):-.994+.183*hop+.081*sin(a*2))
       wings[i].rotation.y=s*(fly?.091:.96)
    }
    blink(t)
 }
 pose('coo',0)
 return {root,pose}
}

export function makeLamb(parent){
 const root=node(parent),body=node(root,0,.564),neck=node(body,0,.301,.338)
 const tail=node(body,0,.021,-.444),fluff=new Smooth(),wool=new Batch(),r=random(117)
 fluff.ball(cream,0,.011,0,.357,.358,.518,null,23)
 fluff.mesh(body,velvet)
 // Densely overlapping locks follow an ellipsoid. Smooth, lit curls
 // around the silhouette stay smaller than the cheeks and the muzzle.
 for(let j=0;j<108;j++){
    const a=j*2.4,v=1-2*(j+.5)/108,rim=Math.sqrt(1-v*v)
    const x=.297*rim*sin(a),y=.281*v,z=.424*rim*cos(a),s=r(.086,.144)
    wool.ball(j%5===0?0xffe6b8:j%3?0xfff3d7:ivory,x,y,z,s,s*.974,s*1.12,null,12,.14)
 }
 wool.mesh(body,velvet)
 new Smooth().ball(ivory,0,.023,-.101,.102,.101,.149,[.514,0,0]).mesh(tail,velvet)
 const face=new Smooth(),tufts=new Smooth()
 face.ball(0xf3bc89,0,-.022,.096,.309,.318,.28,null,32)
 face.ball(0xffd9a8,0,-.137,.232,.24,.175,.204,null,24)
 face.ball(0x702d26,0,-.117,.424,.069,.039,.029)
 for(const s of sides){
    face.tube(0x703623,[[0,-.147,.432],[s*.036,-.19,.42],[s*.076,-.188,.413],[s*.11,-.166,.408]],.009)
    face.ball(coral,s*.204,-.109,.314,.054,.032,.022,[0,s*.581,0])
    face.tube(0x8b482c,[[s*.117,.106,.33],[s*.151,.123,.312],[s*.19,.106,.292]],.012)
 }
 face.mesh(neck,velvet)
 const blink=eyes(neck,.148,-.031,.338,.064,.085,.422)
 for(let i=0;i<17;i++){
    const angle=TAU*i/17
    tufts.ball(i%4?snow:ivory,.264*sin(angle),.17+.044*cos(3*angle),.069+.202*cos(angle),.124,.127,.12,null,16)
 }
 tufts.ball(snow,0,.219,.061,.268,.158,.236,null,23)
 tufts.mesh(neck,velvet)
 const ears=sides.map(s=>{
    const ear=node(neck,s*.224,.068,.083)
    new Smooth().ball(0xf1b284,s*.156,-.028,0,.195,.086,.081,[0,s*.09,-s*.287])
       .ball(0xfe8770,s*.176,-.041,.043,.145,.048,.05,[0,s*.099,-s*.286]).mesh(ear,velvet)
    return ear
 })
 const legs=[]
 for(let i of sides)for(let j of sides){
    const joint=node(body,.188*i,-.143,j*.251),leg=new Smooth()
    leg.form(0xebb27d,[[-.389,.05],[-.313,.069],[-.16,.071],[-.081,.096],[.038,.104]])
    leg.ball(0x5a3229,0,-.369,.021,.083,.057,.111)
    leg.ball(snow,0,-.094,0,.11,.117,.123)
    leg.mesh(joint,velvet)
    legs.push({joint,i,j})
 }
 function pose(id,t){
    const a=TAU*t,run=id==='skip',joy=id==='happy',graze=id==='graze'
    const bounce=run?.092* Math.abs(sin(a)):joy?.241*Math.max(0,sin(2*a)):0
    body.position.y=.569+bounce+.011*sin(a)
    body.rotation.x=.033*cos(a)+(run?.13*sin(a):0)
    tail.rotation.set(.22+.31*cos(a*3),.41*sin(a*3),0)
    neck.position.y=.311+.041*sin(a*2)-(graze?.431:0)
    neck.position.z=.358+(graze?.174:0)
    neck.rotation.set((graze?1.04:0)+.113*sin(2*a),.196*sin(a),.124*cos(a))
    for(const [k,ear] of ears.entries())ear.rotation.z=sides[k]*(.073+.178*sin(a*2)+(joy?.235:0))
    for(const {joint,i,j} of legs)joint.rotation.x=run?.558*sin(a)*i*j:joy?j*.437*bounce:0
    blink(t,graze&&cos(a)>.77)
 }
 pose('idle',0)
 return {root,pose}
}

export function littleGoat(parent){
 const root=node(parent),goat=makeGoat(root)
 goat.root.scale.setScalar(.681)
 return {root,pose(id,t){
   goat.pose(id==='skip'||id==='happy'?'prance':id==='graze'?'graze':'curious',t)
 }}
}
