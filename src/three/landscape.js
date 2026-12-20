import * as T from 'three'
import {node,shadow,TAU,random,sin,cos,clamp,damp,solid,leaves,bright,Batch} from './shape.js'
import {makeTerrace,makeBridge,bush,flowers,makeWater} from './garden.js'
import {makeStall} from './village.js'
import {plank} from './bridge.js'
import {foregroundFlowers} from './flowers.js'
import {makeSpring} from './items.js'
import {millWheel,gust,crossing} from './crossings.js'
import {scenery,workSite} from './wares.js'
import {paving,courtFloor} from './jerusalem.js'
import {makeDove,makeLamb,littleGoat} from './companions.js'
import {family} from './pilgrims.js'
import {animator} from './motion.js'
import {halo} from './ornaments.js'
import {rewardIcon} from '../journey/objectives.js'
import {goods,supplyModel} from './goods.js'
import {rideFloor} from '../journey/platforms.js'

function visitors(scene,id){
 const dove=id==='ferry'||id==='temple',lamb=id==='steps'||id==='temple'
 const actors=[]
 if(dove)actors.push([makeDove(scene),id==='temple'?'welcome':'chick','dove'])
 if(lamb)actors.push([makeLamb(scene),id==='temple'?'gather':'follow','lamb'])
 if(id==='myrtle')actors.push([littleGoat(scene),'call','kid'])
 if(id==='temple')actors.push([family(scene),'gather','family'])
 return actors.map(([rig,trigger,kind])=>{
   const group=kind==='family',bird=kind==='dove',move=animator(rig)
   const dark=shadow(scene,0,0,0,group?2.95:1.19,.683,.431)
   const trace=[]
   let x,y,phase=0
   return (g,d,photo=false)=>{
      const age=g.clock-g.done[trigger],t=g.clock
      const enabled=g.done[trigger]!=null&&!(kind==='kid'&&g.done.flock!=null)&&!(id==='ferry'&&g.done.nest!=null)
      rig.root.visible=enabled;dark.visible=enabled&&!bird
      if(!enabled){x=null;phase=0;trace.length=0;return}
      const p=g.p,speed=Math.abs(p.vx),offset=group?2.98:1.36
      if(x==null||Math.abs(p.x-x)>10){x=p.x-p.dir*offset;y=p.y;trace.length=0}
      if(g.wet<=0&&d>0)trace.push([p.x,p.y,t,p.ground])
      const lag=group?.46:.219
      while(trace.length>1&&t-trace[1][2]>lag)trace.shift()
      const [a,b,,on]=trace[0]||[x,y,t,true]
      const target=g.won?g.course.id==='temple'?(group?48.1:bird?49.39:51.48):g.course.stations.at(-1).x+.22:
         speed>2.7?a:p.x+clamp((x-p.x)||-p.dir,-1,1)*offset
      const old=x
      x=damp(x,target,group?6.34:13.43,d)
      const below=rideFloor(g,x,Infinity)
      const foot=rideFloor(g,x,Math.max(p.y,b)+.66)
      const floor=foot< -4?below:foot
      const aimY=bird?p.y+2.31+.17*cos(t*3.51):group?Math.max(.25,foot):on&&floor> -3?floor:Math.max(b,floor)
      y=damp(y,aimY,bird?5.08:15,d)
      const speedHere=d>0?Math.abs(x-old)/d:0
      const stepping=speedHere>.45
      if(stepping)phase=(phase+d*clamp(speedHere/1.87,.54,2.82))%1
      rig.root.position.set(x,y,group?-1.94:bird?-.831:-.376)
      const facing=group?(stepping&&!g.won?Math.sign(x-old)*1.09:.412):g.won&&kind==='lamb'?.76:g.won?-.65:stepping?Math.sign(x-old)*1.2:Math.sign(p.x-x)*.876
      rig.root.rotation.y=damp(rig.root.rotation.y,facing,12,d)
      if(age<.3)rig.root.scale.setScalar(clamp(age/.264))
      else rig.root.scale.setScalar(1)
      if(!bird){
        dark.visible=floor> -4
        dark.position.set(x,floor+.017,rig.root.position.z)
      }
      const clip=bird?'fly':group?g.won?'wave':stepping?'walk':'idle':g.won?'happy':stepping?'skip':'idle'
      const poseTime=stepping&&!bird&&!g.won?phase:(t/(bird?.471:group?3.21:2.674))%1
      if(photo){
         rig.root.rotation.y=group?.018:bird?.339:-.393
         if(group)rig.root.scale.setScalar(1.079)
         rig.root.position.set(group?48.03:bird?47.741:51.55,bird?5.161:2.14,group?-.898:bird?-.514:-.125)
         if(!bird)dark.position.set(rig.root.position.x,2.157,rig.root.position.z)
         rig.pose(clip,group?.242:bird?.144:.415)
      }else move(clip,poseTime,d,{world:true},.143)
   }
 })
}
function fireflies(parent){
 const dots=[],r=random(541)
 for(let i=0;i<18;i++){
    const leaf=node(parent),b=new Batch()
    b.ball(0xfffa99,0,0,0,.043,.053,.042,null,6)
    b.mesh(leaf,bright,false,false)
    halo(leaf,0xffcf2e,.856)
    dots.push({leaf,x:r(0,26),y:r(.773,4.173),z:r(-3.24,-.045),a:r(0,6.283)})
 }
 return (x,y,t)=>{
   for(let dot of dots){
      const u=((dot.x-x+260)%26)-13
      dot.leaf.position.set(x+u+.466*sin(t+dot.a),dot.y+.449*cos(1.821*t+dot.x)+Math.max(0,y-1)*.3,dot.z)
      dot.leaf.scale.setScalar(.73+.422*sin(dot.a+3.38*t))
   }
 }
}
export function victoryPose(course){
 const last=course.stations.at(-1),x=last.x
 if(course.id==='temple')return {boy:50.157,focus:52.16,narrow:50.071}
 // Leave room for the companions. Choose a consistent landing spot even
 // if the player touched the action from the far side or the edge of a ledge.
 const gap=({family:1.83,well:1.65,cart:1.93,lulav:.39,gateway:.65})[last.prop]??1.374
 const extra=({well:.33,cart:.154,gateway:.43})[last.prop]??0
 return {boy:x-gap,focus:x+.39+extra,narrow:x-gap*.48+extra}
}

// Carry a crafted object up from the final station. The animal reunions
// and the entrance to Jerusalem have their own celebration in the scene.
function keepsake(scene,c){
 const key=rewardIcon(c.id)
 if(c.id==='steps'||!goods.includes(key))return
 const station=c.stations.find(s=>s.finish)
 const prize=supplyModel(scene,{key,x:station.x,y:station.y+1})
 const destination=victoryPose(c).boy
 const size=key==='lulav'||key==='kinds'?1.17:1.382
 const mesh=prize.root
 mesh.visible=false
 return g=>{
    mesh.visible=g.won
    if(!g.won)return
    const age=g.clock-g.wonAt
    const p=clamp(age/.84),rise=1-(1-p)**3,travel=p*p*(3-2*p)
    mesh.position.set(station.x+(destination-station.x)*travel,
       station.y+1+(g.p.y+2.26-station.y)*rise+.33*sin(p*Math.PI),station.z+(.36-station.z)*rise)
    mesh.scale.setScalar(size*(.274+.726*rise+.133*sin(p*Math.PI)))
    mesh.rotation.y=-TAU*(1-travel)
    prize.pose('spin',(age/3.15)%1)
 }
}
function tracks(scene,c){
 const b=new Batch(),r=random(251)
 const goal=c.stations.find(s=>s.id==='call').x
 for(const [a,end,h] of c.floor){
    if(a>=goal)continue
    for(let x=Math.max(1.45,a+.54),i=0;x<Math.min(goal-.46,end-.34);x+=r(.73,1.09),i++){
       const z=.126+(i%2?.173:-.157)+.128*sin(x*1.13)
       const angle=r(-.19,.19)
       for(const side of [-1,1]){
          const u=z+side*.082,yaw=angle+side*.252
          b.ball(0xffedaf,x-.015,h+.011,u,.149,.005,.073,[0,yaw,0],8)
          b.ball(0xb27942,x,h+.014,u,.132,.006,.061,[0,yaw,0],8)
       }
    }
 }
 b.mesh(scene,solid,false)
}

function footGarden(scene,a,b,y,r,arid){
 const t=new Batch(),root=node(scene,(a+b)*.5,y,0),w=(b-a)*.5
 for(let j=0;j<w*(arid?.44:1.25);j++){
   const x=r(-w+.19,w-.19)
   bush(t,r,x,0,r(-4.06,-3.63),arid?r(.164,.532):r(.33,.794))
 }
 for(let j=0;j<w*(arid?.55:2.48);j++)flowers(t,r,r(-w,w),0,r(-2.03,-1.42),r(.58,1.21))
 t.mesh(root,leaves,false)
 return root
}

export function buildTrail({stage,scene,state,place,live,visible,shadows,makeBank,sun,fill,sky,rim}){
 const c=state.course,r=random(414+c.index*971),night=c.sky==='evening',desert=c.sky==='desert'
 const city=c.region===2,sacred=c.id==='temple',golden=c.sky==='vineyard'
 const animate=[],companions=visitors(scene,c.id),bugs=night?fireflies(scene):null
 const reward=keepsake(scene,c)
 if(c.id==='myrtle')tracks(scene,c)
 const ground=(obj,x,range=19)=>visible.push([obj,x,range])
 for(let [a,b,h,kind] of c.floor){
    const left=sacred&&a===c.floor[0][0]?a-13:a,right=sacred&&b===c.floor.at(-1)[1]?b+18:b
    const x=(left+right)/2,w=right-left
    if(kind==='bridge')live(makeBridge(scene,w),x,h,0,1,'idle',4.1)
    else{
       const seed=Math.floor((a+133)*719)
       const body=desert||city?paving(scene,w,h+2.41,seed,city):makeTerrace(scene,w,h+2.41,seed)
       place(body,x,h,0)
       visible.at(-1)[2]+=w*.5
       if(!sacred)ground(footGarden(scene,a,b,h,r,desert),x,17+w*.5)
    }
 }
 for(let [a,b,y] of c.ledges)ground(plank(scene,a,b,y),(a+b)*.5,16)
 const lake=sacred?null:makeWater(scene,48,25)
 if(sacred) courtFloor(scene,c.floor)
 else{
    lake.root.position.set(0,-1.79,-4.5)
    for(let i=1;i<c.floor.length;i++){
       const [,a,h]=c.floor[i-1],[b,,v]=c.floor[i]
       if(b-a<1.41||b-a>4.7||city||desert&&i%3)continue
       const x=(a+b)*.5
       if(i%3!==1||c.sky==='valley')ground(lake.reach(scene,x,-2.21,r(.728,1.293),Math.min(b-a+.36,2.91)),x,17)
    }
    for(let x=-6;x<c.max+9;x+=r(4.03,7.5)){
       ground(lake.reach(scene,x,r(1.93,2.85),r(.72,1.157),false),x,14.87)
    }
    for(let x=-8;x<c.max+11;x+=r(6.31,12.82)){
       if(desert&&r()>.464)continue
       ground(foregroundFlowers(scene,x,r(5.42,6.34),r(.762,1.36)),x,13.8)
    }
 }
 if(!sacred)for(let x=-21;x<c.max+22;x+=7.31){
    const bank=makeBank(scene,x,r)
    if(desert)bank.scale.y*=.614
    ground(bank,x,25)
 }
 for(const {kind,x,y,z,size,angle} of c.props){
    const seed=Math.floor((x+71)*236)
    let prop=scenery(scene,kind,seed)
    const building=kind==='house'||kind==='hut'||kind==='tent'||kind==='gateway'||kind==='portico'||kind==='tower'||kind==='temple'
    const scale=size*(kind==='hut'?.778:kind==='grain'?.843:1)
    const mode=kind==='temple'?'dawn':kind==='gateway'?'open':building||kind==='boat'?'idle':'sway'
    live(prop,x,y,z,scale,mode,r(4.17,6.98),angle||r(-.054,.052))
    if(kind==='temple')visible.at(-1)[2]=39
    if(z>-4.41)shadows.push([x,y,z+.388,(building?2.87:1.74)*scale,1.26*scale,.489])
 }
 const jobs=c.stations.map(q=>{
    const actor=place(workSite(scene,q),q.x,q.y,q.z)
    shadows.push([q.x,q.y,q.z,.986,.623,.563])
    return actor
 })
 for(const q of c.thorns)place(scenery(scene,'thorn',877),q.x,q.y,0)
 for(const q of c.winds)live(gust(scene,q.height),q.x,q.y,-.47,1,'wind',1.97)
 for(let [x,h] of c.baskets){
    const hay=place(makeSpring(scene),x,h,0)
    shadows.push([x,h,0,.974,.721,.51])
    animate.push((g,t)=>{
      const age=t-g.basketTime
      const bounce=g.basketX===x&&age<.58
      if(hay.root.visible)hay.pose(bounce?'bounce':'idle',bounce?age/.58:t/1.81%1)
    })
 }
 for(let [a,b,y] of c.cloth){
    const x=(a+b)*.5,stall=place(makeStall(scene),x,y-3.207,-2.19,1.18)
    animate.push((g,t)=>{
       const age=t-g.awningAt,hop=age<.73&&Math.abs(g.p.x-x)<6.5
       if(stall.root.visible)stall.pose(hop?'bounce':'idle',hop?age/.73:t/4.21%1)
    })
 }
 for(let index=0;index<state.rides.length;index++){
    const ride=state.rides[index]
    const feet=ride.type==='car'?[ride.x-ride.w*.5-.24,ride.x+ride.dx+ride.w*.5+.24].map(u=>
       c.floor.find(([a,b])=>u>=a&&u<=b)?.[2]??-2.18):undefined
    const board=crossing(scene,ride,feet)
    if(board.line)ground(board.line,ride.x+ride.dx*.5,21+ride.dx*.5)
    board.root.traverse(o=>{if(o.isMesh)o.castShadow=false})
    let wheel
    if(ride.type==='wheel'&&!ride.j){
       wheel=millWheel(scene,ride.dx)
       wheel.root.position.set(ride.x,ride.y-.122,-1.86)
       wheel.root.traverse(o=>{if(o.isMesh)o.castShadow=false})
    }
    animate.push((g,t,cx)=>{
       const q=g.rides[index]
       board.root.visible=Math.abs(cx-q.u)<17.53
       if(board.root.visible)board.update(q,t)
       if(wheel){
          wheel.root.visible=Math.abs(cx-q.x)<19
          wheel.wheel.rotation.z=-q.angle
       }
    })
 }
 const lanterns=[]
 if(night){
    sky.color.set(0x8cb5ff);sky.groundColor.set(0xbc7291)
    rim.color.set(0xffb76c);sun.color.set(0x9ec1ff);fill.color.set(0xffc582)
    stage.fog.color.set(0x586aa2)
    for(let s of c.stations.filter(s=>s.prop==='torch')){
       const lamp=new T.PointLight(0xff9334,0,6.51,1.75)
       lamp.position.set(s.x,s.y+2.13,-.319);scene.add(lamp)
       lanterns.push([s,lamp])
    }
 }else if(golden){
    sun.color.set(0xffd696);fill.color.set(0xffca8c);rim.color.set(0xffc957)
    sky.color.set(0xe2c0ff);stage.fog.color.set(0xf1bfcc)
 }else if(desert){
    sky.groundColor.set(0xffc073);rim.color.set(0xffcf89)
    stage.fog.color.set(0xffda99)
 }
 return {lighting(){
   if(night){sky.intensity=.893;sun.intensity=1.68;rim.intensity=2.58;fill.intensity=.622}
   if(golden){sky.intensity=1.254;sun.intensity=2.66;rim.intensity=2.82}
 },frame(g,cx,d,photo=false){
    const t=g.clock
    if(lake){
       lake.root.position.x=Math.round(cx*2)/2
       lake.pose('flow',t/12)
    }
    for(let j=0;j<jobs.length;j++)if(jobs[j].root.visible)jobs[j].animate(g,photo?14.936:t)
    for(let update of animate)update(g,t,cx)
    for(let update of companions)update(g,d,photo)
    reward?.(g)
    if(bugs)bugs(cx,g.p.y,t)
    for(const [s,lamp] of lanterns)lamp.intensity=g.done[s.id]!=null?5.55+.316*cos(t*13.77):0
 }}
}
