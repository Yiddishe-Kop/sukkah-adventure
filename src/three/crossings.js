import * as T from 'three'
import {Batch,node,random,solid,satin,leaves,PI,TAU,sin,cos,clamp,bright} from './shape.js'
import {Timber,cloth,fabric,sides,bronze,gold,lapis,cream,oak,pine,twine,rivet,bind} from './craft.js'
import {plank,makeBridge} from './bridge.js'
import {stoneLift} from './grotto.js'
import {isDetailed} from './detail.js'
import {sparkle} from './coin.js'

// The deck of a crossing is always y=0 in local coordinates.
export function boat(parent,width=3.91){
 const root=node(parent),b=new Batch(),mast=new Batch(),sails=new Batch(),g=node(root),flag=node(g)
 const w=width*.5,n=isDetailed()?42:21
 for(let j=0;j<4;j++){
    const u=j/3
    // Section through the keel. Planks come up at the bow and stern.
    const h=-1.24+.226*j
    cloth(b,n,13,(a,v)=>{
       const x=2*a-1,tip=Math.abs(x),th=PI*(v-.5)
       const z=.981*sin(th)*(1-.84*tip**4)
       return [x*w*(.865+.135*u),h+.264*v/2+.389*tip**4+.353*(1-cos(th)),z*(.87+.14*u)]
    },()=>[0x8c421c,0xa35421,0xcc7125,0xd78428][j])
 }
 b.form(0x8f4115,[[-1.253,w*.521,.281],[-1.11,w*.699,.471],[-.62,w*.92,.709],[-.177,w,.82],[-.106,w,.847]],n)
 for(let j=0;j<9;j++){
   const x=j/4-1,d=1.561*(1-.685*x**4)
   b.box(j%2?0xefac56:0xd28c40,x*w*.881,-.081,0,width*.12,.161,d,.019)
 }
 const rope=(q,y,z)=>Array.from({length:23},(_,j)=>{
   const x=j/11-1
   return [w*x,q+y*Math.abs(x)**5,z*(1-.821*x**4)]
 })
 for(const i of sides){
    b.tube(lapis,rope(-.158,.301,i*.841),.132)
    b.tube(gold,rope(-.106,.321,i*.939),.049)
    b.tube(0xffdf92,rope(.019,.32,i*.821),.049)
    for(let j=-4;j<5;j++)b.ball(gold,j*w*.201,-.202+.26*(j/5)**4,.967*i*(1-.808*(j/5)**4),.046)
    b.bar(0xc06521,[w*i*.899,-.286,0],[w*i, .382,0],.133,.061)
    b.ball(gold,w*i,.381,0,.091)
 }
 mast.bar(oak,[0,-.26,-.67],[0,2.961,-.67],.089,.066)
 mast.bar(pine,[-1.36,2.53,-.67],[1.322,2.53,-.67],.057,.048)
 for(const s of sides)mast.tube(twine,[[s*w*.81,.086,-.439],[s*.815,1.231,-.641],[s*.065,2.751,-.682]],.017)
 for(const y of [.29,2.43])bind(mast,0,y,-.67,.095)
 mast.ball(gold,0,3,-.67,.098)
 b.mesh(root,fabric,false);mast.mesh(root,solid,false)
 const sail=node(root,0,2.502,-.701)
 cloth(sails,25,20,(u,v)=>[(u-.5)*(2.34-.52*v)-.084*v,-v*1.926-.079*sin(u*PI),
    -.385*sin(PI*v)*sin(PI*u)],(u,v)=>u<.054||u>.943||v>.814&&v<.906?0x2989b1:v>.711&&v<.776?gold:cream)
 sails.mesh(sail,fabric,false)
 const bnr=new Batch()
 cloth(bnr,11,7,(u,v)=>[-.697*u,2.958-v*.28*(1-u),-.659+.086*sin(u*7)],()=>0xe62c21)
 bnr.mesh(flag,fabric,false)
 function pose(id,t){
    const a=t*TAU
    g.rotation.y=.072*sin(a)
    sail.scale.y=id==='furled'?.123:id==='raise'?.121+.879*clamp(t):1+.012*sin(a)
    sail.rotation.x=.065*cos(a)
    flag.rotation.y=.144*sin(2*a)
 }
 return {root,pose}
}

export function millWheel(parent,radius=2.77){
 const root=node(parent),wheel=node(root),t=new Timber(),m=new Batch(),h=radius
 for(const side of sides){
    const z=side*.214
    for(const [r,size,col] of [[h,.107,oak],[h-.233,.06,pine],[h+.077,.038,gold],[.517,.086,bronze],[.385,.043,gold]]){
       m.ring(col,0,0,z,r,size,null,isDetailed()?83:44)
    }
 }
 for(let j=0;j<16;j++){
    const a=j*TAU/16,x=sin(a),y=cos(a)
    if(j%2===0)t.beam(0xb55d22,[x*.338,y*.338,0],[x*h,y*h,0],.172,.261)
    t.box(j%2?0xad4e1e:0xd77926,x*(h-.02),y*(h-.02),0,.338,.206,.643,.036,[0,0,-a])
    m.ball(gold,x*(h-.017),y*(h-.017),.341,.066,.066,.048)
 }
 m.bar(pine,[0,0,-.41],[0,0,.354],.422,.422,20)
 m.bar(0x116785,[0,0,.345],[0,0,.437],.321,.307,22)
 m.ball(gold,0,0,.461,.209,.209,.099)
 m.mesh(wheel,satin,false);t.mesh(wheel).castShadow=false
 return {root,wheel,pose(id,t){wheel.rotation.z=-TAU*t}}
}
export function gust(parent,height){
 const root=node(parent),blades=[]
 const r=random(187)
 for(let j=0;j<17;j++){
   const b=new Batch(),seed=r(),span=r(.36,1.19)
   b.leaf(j%3===0?0xffdd44:0x8aca25,0,0,0,.082,.283,[0,0,.633])
   const leaf=b.mesh(root,leaves,false)
   blades.push({leaf,seed,span})
 }
 for(let j=0;j<4;j++){
   const b=new Batch()
   b.tube(0xfff4c8,Array.from({length:21},(_,i)=>[sin(i/5)*.89,i*.032,cos(i/5)*.624]),t=>.002+.019*sin(PI*t),5,26)
   const swirl=b.mesh(root,bright,false)
   blades.push({leaf:swirl,seed:j*.25,swirl:true})
 }
 return {root,pose(id,t){
    for(let {leaf,seed,span,swirl} of blades){
       const y=(t+seed)%1,a=TAU*(2*y+seed)
       const k=Math.pow(sin(PI*y),.58)
       leaf.scale.setScalar(k)
       leaf.position.set(swirl?0:span*sin(a),y*height,swirl?0:span*cos(a))
       leaf.rotation.set(swirl?0:a*2,a,swirl?0:a)
    }
 }}
}

// A moving platform hangs from a trolley behind the playable lane.
// The pulley and both rope anchors follow the same line as the footboard.
export function ropeway(parent,ride,feet=[-2.21,-2.21]){
 const {x,y,w,dx,dy}=ride,slope=dy/dx
 const root=node(parent),line=node(parent,x,y,0)
 const run=new Batch(),posts=new Timber(),basket=new Batch(),spool=new Batch()
 const height=2.58,radius=.225,z=-1.48
 const fine=isDetailed()
 const margin=w*.5+.24
 const anchors=[-margin,dx+margin]
 for(const [index,u] of anchors.entries()){
    const foot=feet[index]-y,h=height+slope*u,dir=index?-1:1
    posts.box(0xa8521b,u,(foot+h+.47)/2,z,.23,h+.47-foot,.235,.043)
    posts.beam(oak,[u,h-.71,z],[u+.53*dir,h-.063,z],.127,.135)
    posts.box(pine,u+.11*dir,h-.093,z,.931,.164,.309,.032)
    run.bar(lapis,[u,h+.073,z],[u,h+.39,z],.179,.16)
    for(const v of [.08,.346])run.ring(gold,u,h+v,z,.166,.026,[PI/2,0,0])
    run.ball(gold,u,h+.435,z,.187,.123,.17)
    bind(run,u,h-.37,z,.152)
    bind(run,u,h+.029,z,.153,3)
    rivet(run,u,h-.1,z+.165,.051)
    run.bar(0x794217,[u,foot,z],[u,foot+.322,z],.217,.182)
    bind(run,u,foot+.318,z,.159,2)
 }
 run.bar(oak,[anchors[0],height+anchors[0]*slope,z],[anchors[1],height+anchors[1]*slope,z],.061,.061)
 const count=fine?197:81
 for(let strand=0;strand<2;strand++){
    const points=[]
    for(let j=0;j<=count;j++){
       const t=j/count,u=anchors[0]+(anchors[1]-anchors[0])*t
       const phi=TAU*(t*(fine?33:17)+strand*.5)
       points.push([u,height+u*slope+.035*sin(phi),z+.035*cos(phi)])
    }
    run.tube(strand?0xb2631b:twine,points,.033,fine?6:4,count)
 }
 posts.mesh(line).castShadow=false
 run.mesh(line,solid,false)
 plank(root,-w*.5,w*.5,0,true)
 const wheel=node(root,0,height+radius+.028,z)
 for(const sign of sides){
    spool.ring(0x8a3913,0,0,.062*sign,radius,.061,null,fine?30:15)
    spool.ring(gold,0,0,.088*sign,radius-.039,.029)
    spool.bar(0xb96421,[0,0,.066*sign],[0,0,.097*sign],.204,.21)
    for(let j=0;j<6;j++)spool.ball(0xffce49,.123*cos(TAU*j/6),.123*sin(TAU*j/6),.093*sign,.028,.028,.019,null,7)
    const edge=sign*(w*.5-.192)
    for(const side of sides){
       const a=[edge,-.036,.525*side]
       // Front ropes join the rear ropes at the outer corners. They
       // leave a clear opening around the player, even on the highest jump.
       const b=[edge*.963,.778,-.643]
       basket.bar(0xb57129,a,b,.039,.034)
       basket.ball(gold,...a,.081)
    }
    basket.bar(twine,[edge*.963,.778,-.643],[0,height-.093,z+.12],.048,.048)
    basket.ball(gold,edge*.963,.778,-.643,.092)
    basket.box(lapis,edge,-.127,.719,.229,.255,.084,.028)
    basket.ball(gold,edge,-.127,.764,.059,.059,.027)
 }
 basket.box(lapis,0,-.169,.716,w-.152,.125,.05,.017)
 basket.box(gold,0,-.066,.713,w-.166,.047,.061,.011)
 basket.bar(0x71441e,[0,height-.094,z+.141],[0,height+radius+.045,z+.141],.071,.087)
 basket.ball(gold,0,height+radius+.028,z+.189,.089,.089,.039)
 basket.ring(lapis,0,height-.104,z+.119,.109,.039)
 spool.mesh(wheel,satin,false)
 basket.mesh(root,satin,false)
 root.traverse(o=>{if(o.isMesh)o.castShadow=false})
 return {root,line,wheel,update(r){
    root.position.set(r.u,r.h,0)
    wheel.rotation.z=-(r.u-x)*Math.hypot(1,slope)/radius
 }}
}

export function crossing(parent,ride,feet){
 if(ride.type==='car')return ropeway(parent,ride,feet)
 const root=node(parent),{w,type}=ride
 if(type==='lift'){
    const foot=ride.y-.377
    const shaft=node(root,ride.x,foot,0)
    shaft.scale.x=w/2
    const rise=stoneLift(shaft,random(Math.floor(ride.x*917)))
    return {root,update(r,t){rise(.76*t,r.h-foot)}}
 }
 const part=type==='boat'?boat(root,w):type==='draw'?makeBridge(root,w):null
 if(!part)plank(root,-w*.5,w*.5,0)
 if(type==='wheel'){
    const iron=new Batch()
    iron.bar(0x723414,[0,-.114,.226],[0,-.114,-1.638],.098,.098)
    iron.mesh(root,solid,false)
 }
 return {root,update(r,t){
    root.position.set(r.u,r.h,0)
    root.visible=r.active
    if(part){
       const raise=type==='boat'&&r.needs&&r.angle<.63
       part.pose(raise?r.angle?'raise':'furled':'idle',raise?r.angle/.63:t/3.36%1)
    }
 }}
}
