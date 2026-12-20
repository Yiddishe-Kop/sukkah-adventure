import {buildTrail,victoryPose} from './landscape.js'
import {supplyModel} from './goods.js'
import {rideFloor} from '../journey/platforms.js'
import {landscapes} from '../journey/pictures.js'
import {gardenVisitors} from './butterfly.js'
import {findable,hangingOrnaments,halo} from './ornaments.js'
import {makeGrotto,fallsEntrance} from './grotto.js'
import {available,prizePosition,caveFloor} from '../secrets.js'
import {cottageInterior} from './interior.js'
import {cottages,stations} from '../adventure.js'
import {lightMaterials,contacts} from './sunlight.js'
import {foregroundFlowers} from './flowers.js'
import {wheat} from './field.js'
import {plank} from './bridge.js'
import * as T from 'three'
import {Batch,clamp,node,random,damp,shadow,leaves,solid,PI,sin,cos} from './shape.js'
import {levelOfDetail} from './sculpt.js'
import {view} from './view.js'
import {animator} from './motion.js'
import {makeBoy,boyState} from './hero.js'
import {makeGoat} from './goat.js'
import {makeHouse,makeSukkah,makeStall,makeWell,makeBench} from './village.js'
import {makeTree,makeTerrace,makeWater,makeField,makeBridge,bush,flowers} from './garden.js'
import {makeFlag,makeCoin,makeBundle,makePomegranate,makeChest,makeSpring} from './items.js'
import {floor,ledges,baskets,getFloor,checkpoints} from '../game.js'
import image from '../../art/bg.png'

// Keep the painted valley visible between the terraces. The low opposite
// bank just masks the far edge of the stream and moves with the camera.
function makeBank(scene,x,r){
 const root=node(scene,x,-1.81,r(-12.19,-10.83)),bank=new Batch()
 const h=r(.38,.83)
 bank.ball(0x747536,0,-.398,-.2,5.46,h+.431,3.286,null,14,.27)
 const greens=[0x516e35,0x5c8735,0x6f922d,0x889c32,0xaab53f]
 for(let j=-5;j<=5;j++){
   const u=j*.711+r(-.18,.18),z=r(.68,2.56),size=r(.342,.835)
   const y=h*.34+r(-.073,.194)
   bank.ball(0x3b612d,u,y,z,size,size*.72,size*.94,null,7,.29)
   // Tip the sunlit clusters toward the gold and sage of the distant hills.
   for(let k=0;k<13;k++){
     const a=k*2.398,angle=r(-.235,1.53),rise=sin(angle)
     const w=size*r(.231,.543)
     const hue=greens[Math.round(clamp(r(-.29,1.09)+rise*2.68,0,4))]
     bank.puff(hue,u+.748*size*cos(a)*cos(angle),y+size*rise*.643,z+size*sin(a)*cos(angle)*.78,w,w*r(.713,1.15),w,null,.328)
   }
 }
 // Irregular, paired cypress crowns punctuate a few of the bends.
 if(r()<.427){
    const site=r(-1.98,1.6),n=r()<.448?2:1
    for(let j=0;j<n;j++){
       const u=site+j*r(.63,1.01),z=r(-.678,.012),height=r(1.47,3.453)
       const width=r(.212,.33),lean=r(-.169,.172)
       for(let k=0;k<26;k++){
          const t=k/26,a=k*2.4,w=width*(.783+.391*sin(PI*t))*(1-.762*t**2)
          bank.puff(k%5?0x34572b:0x53712e,u+lean*t+w*.391*cos(a),h*.41+t*height,z+w*.4*sin(a),w*.73,.332*height*(.657-t*.522),w*.771,[.116*cos(a),a,-lean-.31*w*sin(a)],.336)
       }
    }
 }
 for(let j=0;j<16;j++){
   const w=r(.223,.582),u=r(-3.74,3.74),z=r(2.47,3.6)
   bank.ball([0x9e724a,0xe6ba79,0xc79756,0xaf7842][j%4],u,-.051,z,w,w*r(.44,.937),w*.751,[0,r(-.36,.36),r(-.256,.256)],7,.31)
   if(j%3===0)for(let k=-3;k<=3;k++){
      bank.puff(greens[(k+4)%5],u+k*.056,.149,z-.142,.057,r(.166,.421),.07,[0,0,-k*.23],.259)
   }
 }
 bank.mesh(root,solid,false,false)
 return root
}

function groundDecor(parent,a,b,y){
 const r=random(22414+Math.round(a*501))
 const group=node(parent,(a+b)/2,y),width=b-a,t=new Batch()
 if(a<stations.home[0]&&b>stations.home[0]){
   for(let j=-2;j<=2;j++){
      const x=stations.home[0]+j*.943-group.position.x
      bush(t,r,x,0,-4.45,r(.41,.836))
      flowers(t,r,x+.191,0,-4.02,r(.62,.951))
   }
 }
 for(let j=0;j<width*.58;j++){
   const x=r(-width*.5+.28,width*.5-.28),z=r(-4,-2.6)
   const location=x+group.position.x
   if(Math.abs(location-stations.home[0])<2.24||cottages.some(h=>Math.abs(h.x-location)<h.size*2.48))continue
   bush(t,r,x,0,z,r(.45,1.19))
 }
 for(let j=0;j<width*1.55;j++){
    const x=r(-width*.5,width*.5),location=x+group.position.x
    if(Math.abs(location-stations.home[0])<1.82||cottages.some(h=>Math.abs(location-h.door)<.72))continue
    flowers(t,r,x,0,r(-2,-1.4),r(.65,1.3))
 }
 t.mesh(group,leaves,false)
 return group
}
function post(parent,x,y){
 const marker=makeFlag(parent)
 marker.root.position.set(x,y,-1.3)
 marker.pose('low',0)
 return marker
}
function sparkSystem(parent){
 const pool=[],geom=new T.IcosahedronGeometry(1,0),paint=new T.MeshBasicMaterial({vertexColors:false})
 const mesh=new T.InstancedMesh(geom,paint,210);mesh.count=0;mesh.frustumCulled=false
 const dummy=new T.Object3D(),col=new T.Color(),rng=random(399)
 parent.add(mesh)
 const options={
   decoration:[37,0xffbd29,3.55],rustle:[24,0xb3dd38,3.19],awning:[13,0xffdc5b,2.461],
   win:[94,0xffbd27,6],coin:[6,0xffdf52,1.55],spring:[16,0xffbb2b,2.54],bounce:[11,0xffde3f,2.5],
   chest:[25,0xffdc52,3.1],branch:[15,0xbadc37,3],fruit:[16,0xff5252,2.86],craft:[18,0xffde81,2.13],heal:[10,0xff4e4e,2.04],
   splash:[32,0x93f4ff,4.6],drop:[2,0x3dd6f2,.19],dust:[1,0xffebbc,.84],jump:[4,0xfff5cf,.93],foot:[1,0xffedae,.71],land:[6,0xffd995,.91],hit:[8,0xff5021,2.04],skid:[8,0xffefc5,1.36],charge:[6,0xffe0bf,1.4],paw:[3,0xffdc9b,.84]
 }
 function pop({kind,x,y,z=.27}){
   if(!options[kind])return
   const [n,color,power]=options[kind]
   for(let i=0;i<n;i++){
     const life=rng(.19,.45)+power*.041
     pool.push({x,y,z,u:rng(-1,1)*power,v:rng(.55,1.84)*power,w:rng(-.54,.68)*power,life,age:0,color:kind==='win'?[0x28befd,0xf5402c,0xffd627,0xa3ce21][i%4]:i%4?color:0xfff5ce,r:rng(.034,.086)})
   }
 }
 function update(d){
   mesh.count=0
   for(let j=pool.length-1;j>=0;j--){
     const a=pool[j]
     a.age+=d
     if(a.age>a.life||mesh.count>=210){pool.splice(j,1);continue}
     a.x+=a.u*d;a.y+=a.v*d;a.z+=a.w*d;a.v-=9.7*d
     dummy.position.set(a.x,a.y,a.z)
     const k=a.r*(1-(a.age/a.life)**2)
     dummy.scale.set(k,k*1.38,k)
     dummy.rotation.set(a.age*3,0,a.age*4);dummy.updateMatrix()
     mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,col.set(a.color))
   }
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 return {pop,update,clear(){pool.length=0;mesh.count=0}}
}
function makeVillage(scene,place,live,visible,shadows){
 const rng=random(412)
 for(let [a,b,y,kind] of floor){
   if(kind==='bridge'){
     live(makeBridge(scene,b-a),(a+b)/2,y,0,1,'idle',3.8)
     continue
   }
   place(makeTerrace(scene,b-a,y+2.3,Math.floor((a+20)*413)),(a+b)/2,y,0)
   visible[visible.length-1][2]+=Math.max(0,(b-a)*.5-2)
   const decor=groundDecor(scene,a,b,y)
   visible.push([decor,(a+b)/2,18+(b-a)/2])
 }
 for(let [a,b,y] of ledges)visible.push([plank(scene,a,b,y),(a+b)/2,14])
 const visitors=gardenVisitors(scene)
 const entrance=fallsEntrance(scene)
 const reservoir=makeWater(scene,46,23)
 reservoir.root.position.set(0,-1.79,-4.5)
 // Only local stones and waterfalls need to move through the frustum.
 for(let [x,z,s,width] of [[19.5,-2.77,.83,2.97],[34.77,-1.82,.907,2.24],[42.9,-1.78,1.49,2.172],[stations.falls[0],-.623,2.059,2.47],[63.3,-1.65,1.03,2.461],[77.41,-1.86,1.57,2.037],[84.47,-2.16,1.28,2.489],[93.92,-1.73,1.68,2.362],[108.3,-2.14,1.812,2.582]]){
   visible.push([reservoir.reach(scene,x,z,s,width,x===stations.falls[0]),x,16])
 }
 for(let x=-7;x<121;x+=rng(3.18,6.77)){
   visible.push([reservoir.reach(scene,x,rng(1.67,2.693),rng(.74,1.263),false),x,16])
 }
 const nearBank=random(147)
 for(let x=-11.69;x<123;x+=nearBank(6.4,10.3)){
   visible.push([foregroundFlowers(scene,x,nearBank(5.54,6.34),nearBank(.873,1.493)),x,13.72])
 }
 // Separate silhouettes behind the course move more slowly as the camera tracks.
 for(let x=-18;x<142;x+=7.37)visible.push([makeBank(scene,x,rng),x,25])
 for(let [x,y,s,t] of [[-7.4,0,1.32,0],[4.47,0,.91,0],[14.14,0,1.08,0],[31.78,0,1.16,0],[38.42,.55,1.07,1],[45.76,1.25,.93,1],[52.63,1.25,1.21,1],[65.84,.85,.83,0],[73.87,.85,1,1],[81.11,1.55,.96,1],[87.34,1.05,.96,1],[100.82,1.7,1.1,0],[111.47,2,1,1],[117.53,2,1.36,1]]){
   shadows.push([x,y,-2.46,1.952*s,1.346*s,.51],[x,y,-2.85,.676*s,1.082*s,.45])
   const byStall=x===4.47
   live(makeTree(scene,!!t,Math.floor((x+18)*308)),x,y,byStall?-3.731:-2.95,s,'sway',rng(4,6),byStall?-1.314:0)
 }
 const houses=cottages.map(({id,x,y,size,variant})=>({id,actor:place(makeHouse(scene,variant),x,y,-3.03,size,rng(-.072,.069))}))
 const well=place(makeWell(scene),15.68,0,-1.95)
 const stall=place(makeStall(scene),7,0,-2.17,1.18)
 const loom=place(makeBench(scene),stations.loom[0],0,-1.243,.914)
 const home=place(makeSukkah(scene),.25,0,-1.83,1.19)
 const hang=hangingOrnaments(home.root)
 const crops=place(makeField(scene),26.25,0,-.89)
 const grain=wheat(scene);visible.push([grain,30,16])
 const chest=place(makeChest(scene),72.5,4.67,-.867)
 const basket=place(makeSpring(scene),...baskets[0],0)
 for(let [x,y,s] of [...cottages.map(h=>[h.x,h.y,h.size]),[7,0,.828],[stations.loom[0],0,.55],[15.68,0,.55],[26.25,0,.858]]){
   const z=x===26.25?-.923:x===stations.loom[0]?-1.15:-1.654
   shadows.push([x,y,z,s*3.217,1.483,.41])
 }
 shadows.push([60.42,.65,0,.966,.716,.53],[72.5,4.67,-.838,.884,.584,.47])
 return {visitors,entrance,reservoir,houses,well,stall,loom,home,hang,crops,grain,chest,basket}
}

export function createWorld(canvas,state,shared=null){
 levelOfDetail(false)
 const {camera,renderer,scene:stage,setSun,resize,sun,software,sky,rim,fill}=view(canvas,false,shared)
 const course=state.course,finale=course?.id==='temple'
 const landing=course?victoryPose(course):null
 const portrait=matchMedia('(orientation:portrait)')
 const scene=node(stage)
 renderer.shadowMap.enabled=true
 // Network images can still be in flight when geometry is ready. Wait for
 // the painting before revealing the scene, with sky blue for offline errors.
 const bg=new T.Texture()
 bg.colorSpace=T.SRGBColorSpace
 const clearSky=new T.Color(0x63c7f9)
 const painting=new T.ImageLoader().loadAsync(course?landscapes[course.sky]:image).then(img=>{
    bg.image=img;bg.needsUpdate=true;stage.background=bg
 }).catch(()=>{})
 stage.fog=new T.Fog(0x9ad5f0,25.82,48.53)
 camera.fov=31;camera.updateProjectionMatrix()
 sun.shadow.normalBias=.024;sun.shadow.bias=-.00012
 const visible=[],animated=[]
 const place=(obj,x,y,z,s=1,r=0)=>{
   const root=obj.root||obj
   root.position.set(x,y,z);root.scale.setScalar(s);root.rotation.y=r
   visible.push([root,x,(z< -5?23:16)])
   return obj
 }
 const live=(rig,x,y,z,s,mode,period,r=0)=>{
   place(rig,x,y,z,s,r)
   animated.push([rig,mode,period])
   return rig
 }
 const shadows=[]
 const {visitors,entrance,reservoir,houses,well,stall,loom,home,hang,crops,grain,chest,basket}=course?{}:makeVillage(scene,place,live,visible,shadows)
 const path=course?buildTrail({scene,stage,state,visible,place,live,shadows,makeBank,sun,sky,rim,fill}):null
 const posts=course?.checkpoints||checkpoints
 const flags=posts.map(([x,y],i)=>post(scene,x-(!course&&(i===1||i===3)?1.13:0),y))
 for(const f of flags)visible.push([f.root,f.root.position.x,16])
 // Two draws for the entire coin trail, including the highlights.
 const coin=makeCoin(null,true)
 const instances=mesh=>{
    const batch=new T.InstancedMesh(mesh.geometry,mesh.material,state.prizes.length)
    batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
    stage.add(batch);return batch
 }
 const gold=instances(coin.spinning.children[0]),twinkles=instances(coin.star)
 const point=new T.Object3D()
 const items=state.prizes.map(item=>{
    if(item.kind==='coin')return null
    if(item.kind==='supply')return supplyModel(stage,item)
    if(item.kind==='decoration'){
       const obj=findable(stage,item.id)
       obj.root.position.set(item.x,item.y,.093)
       return obj
    }
    const obj=item.kind==='fruit'?makePomegranate(stage):makeBundle(stage)
    obj.root.position.set(item.x,item.y-.619,.13)
    return obj
 })
 const gear=course?.id==='ridge'?'ridge':course?.index>=9&&course?.index<=14?'pack':''
 const hero=makeBoy(stage,gear),move=animator(hero),shade=shadow(stage,0,0,0,1.38,.74,.57)
 const flame=hero.lamp?new T.PointLight(0xff9d38,2.61,4.94,1.541):null
 if(flame){flame.position.set(0,.17,.144);hero.lamp.add(flame)}
 const recovery=halo(stage,0xffd750,3.05)
 const goats=state.goats.map(()=>{
   const a=makeGoat(scene)
   return {actor:a,move:animator(a),shadow:shadow(scene,0,0,0,1.99,.845,.57)}
 })
 for(let [x,y] of posts)shadows.push([x,y,-1.241,.482,.367,.31])
 contacts(scene,shadows)
 const moving=[]
 for(let actor of [hero,...goats.map(g=>g.actor),...items,crops,...flags].filter(Boolean)){
   actor.root.traverse(m=>{if(m.castShadow)moving.push(m)})
 }
 const fx=sparkSystem(stage)
 const interior=course?null:cottageInterior(stage,bg)
 const grotto=course?null:makeGrotto(stage,bg)
 const deep=new T.Color(0x192c4a)
 const indoors=new T.Color(0x542f21)
 lightMaterials(stage)
 let parted=0
 let shadowCentre=-145,shadowHouse=''
 let cx,cy,heading,shake=0,wellTime=-10,figTime=-10,chestTime=-10,low=!!software,turnLag=0,previous
 // Keep the boy inside the frame even at the two ends on a tall phone.
 function followLimit(x){
   const half=20.88*clamp(1.53/camera.aspect,1,1.194)*Math.tan(camera.fov*PI/360)*camera.aspect
   const margin=Math.max(1.64,half-2.457)
   if(course)return clamp(x,Math.min(course.min+margin,course.min+6),Math.max(course.max-margin,course.max-6))
   return clamp(x,Math.min(-2.13,-5.79+margin),Math.max(113.1,119.8-margin))
 }
 function reset(g){
   cx=followLimit(g.p.x+g.p.dir*(camera.aspect<1.1?2.95:1.78));cy=g.p.y+2.135;heading=g.p.dir;fx.clear();shake=turnLag=0;wellTime=figTime=chestTime=-10
   hero.root.rotation.y=heading*1.35
   previous=g;parted=0
 }
 function render(g,d,photo=false){
   if(g!==previous)reset(g)
   const p=g.p,time=g.clock
   const cave=g.room==='falls',inside=!!g.room
   const craft=p.action
   scene.visible=!inside
   if(!course){interior.root.visible=inside&&!cave;grotto.root.visible=cave}
   stage.background=cave?deep:inside?indoors:bg.image?bg:clearSky
   sky.intensity=cave?1.237:inside?1.116:1.297;sun.intensity=cave?2.116:inside?1.873:2.825
   rim.intensity=inside?1.83:2.202;fill.intensity=inside?.91:.774
   if(path)path.lighting(g)
   for(const event of g.events){
     fx.pop(event)
     if(event.kind==='hit'||event.kind==='splash')shake=.19
     if(event.kind==='chest')chestTime=time
     if(event.kind==='fig')figTime=time
     if(event.kind==='well')wellTime=time
     if(event.kind==='return')cx=followLimit(p.x+heading*1.84)
     if(event.kind==='arrival'){
       fx.clear();heading=p.dir;turnLag=0;shake=0
       cx=inside?0:followLimit(p.x+heading*1.73);cy=cave?2.647:inside?1.797:p.y+2.135
       if(g.door==='falls'&&!cave)parted=1
       hero.root.rotation.y=heading*1.35
     }
   }
   if(heading!==p.dir){turnLag+=d;if(turnLag>.12){heading=p.dir;turnLag=0}}else turnLag=0
   const win=g.won?clamp((time-g.wonAt)*(finale?.45:.94)):0
   const pan=inside?clamp((1.58-camera.aspect)*2.51):0
   const aim=camera.aspect<1.1&&!course&&!g.practice&&!g.jug&&p.x>1.9&&heading===-1?2.95:1.86
   const cavePan=clamp(p.x+p.dir*.71,-4.578,4.578)*clamp((1.671-camera.aspect)*1.016)
   if(cave&&g.clock-g.arrived<.02)cx=cavePan
   const targetX=cave?cavePan:inside?pan*clamp(p.x,-1.083,1.083):followLimit(p.x+heading*aim+clamp(p.vx*.105,-1.2,1.2))
   if(g.won){
      const focus=landing?(portrait.matches?landing.narrow:landing.focus):camera.aspect<1.25?1.03:2.22
      cx=damp(cx,focus,4.5,d)
   }else cx=damp(cx,targetX,6.1,d)
   const base=cave?caveFloor(p.x,p.y+.023,g.caveTime):inside?0:course?rideFloor(g,p.x,p.y+.025):getFloor(p.x,p.y+.025)
   const y=base< -4?cy-2.135:base
   const reveal=finale?clamp((p.x-32)/12):0
   const targetY=1.07*reveal+clamp(Math.max(Math.min(p.y,y+.57)+2.135,p.y+1.07),2.135,course?10.74:7.96)
   cy=damp(cy,cave?2.647+.249*p.y:inside?1.766:g.won?(course?p.y+(finale?3.32:1.79):1.825):targetY,4.4,d)
   const w=camera.aspect
   const dist=cave?15.537*clamp(1.65/w,1,1.134):inside?10.645*clamp(1.625/w,1,1.21):(20.88-(finale?-1.26:6.29)*win)*clamp(1.53/w,1,1.194)
   const offset=Math.sin(time*88)*shake*.37
   if(shake>0)shake=Math.max(0,shake-d)
   camera.position.set(cx+offset-win*(finale?4.83:1.63),cy+dist*.153+offset,dist*.988)
   camera.lookAt(cx+offset,cy+offset,0)
   if(photo){
      camera.position.set(48.47,4.08,8.14)
      camera.lookAt(49.797,4.947,0)
   }
   camera.updateMatrixWorld()
   bg.repeat.x=Math.min(.913,w/1.7778*.946);bg.repeat.y=Math.min(1,1.7778/w)*.938
   bg.offset.x=(1-bg.repeat.x)*(course?.sky==='city'?.405+.184*cx/course.max:.124+cx/158);bg.offset.y=(1-bg.repeat.y)*.58
   // Cache the landscape shadows for a stretch of the path. Moving actors are lit by this map but leave no stale outline.
   const section=cave?'grotto':inside?'room':g.won?'ready':p.action==='build'?'building':'posts'
   if(Math.abs(cx-shadowCentre)>3.87||shadowHouse!==section||path&&g.events.some(e=>e.kind==='craft'||e.kind==='win')){
      shadowCentre=cx;shadowHouse=section
      setSun(cave?12.784:inside?8.4:15.87,Math.round(cx*15)/15,2)
      sun.shadow.needsUpdate=true
   }
   if(cave){
   grotto.pose(g)
   }else if(inside){
   interior.pose(g)
   }else{
   for(let [o,x,r] of visible)o.visible=Math.abs(cx-x)<r
   for(const [rig,id,period] of animated)if(rig.root.visible){
      const delay=time-g.decorations.esrog
      if(rig.root.position.x===117.53&&delay<.86)rig.pose('shake',delay/.86)
      else rig.pose(id,(time/period+rig.root.position.x+25)%1)
   }
   if(path)path.frame(g,cx,d,photo)
   else{
   visitors(g,cx)
   reservoir.root.position.x=Math.round(cx*2)/2
   reservoir.pose('flow',time/12)
   entrance.root.visible=Math.abs(cx-stations.falls[0])<16
   if(entrance.root.visible){
     const close=Math.abs(p.x-stations.falls[0])<1.101&&p.y<.282
     parted=damp(parted,close?1:0,close?7.76:3.86,d)
     reservoir.part(parted)
     entrance.pose(time,parted)
   }
   grain.rotation.x=.091*sin(time*2.18)
   for(const {actor,id} of houses)if(actor.root.visible){
     const entering=craft==='enter'&&p.target===id
     const leaving=g.door===id&&time-g.arrived<.57
     const t=entering?.373*(1-p.delay/p.duration):leaving?.617+.382*(time-g.arrived)/.57:time/3.8%1
     actor.pose(entering||leaving?'welcome':'idle',t)
   }
   if(well.root.visible){
     const drawing=time-wellTime<1.37
     well.pose(drawing?'draw':'idle',drawing?(time-wellTime)/1.37:time/3.5%1)
   }
   if(stall.root.visible){
     const buying=time-figTime<1.25
     const bounce=time-g.awningAt
     if(bounce<.73)stall.pose('bounce',bounce/.73)
     else stall.pose(buying?'buy':'idle',buying?(time-figTime)/1.25:time/4.36%1)
   }
   hang(g.decorations,time)
   home.pose(g.won?'built':craft==='build'?'build':'bare',g.won?(time-g.wonAt)/5.5%1:1-p.delay/1.35)
   loom.pose(g.rope?'done':craft==='weave'?'weave':'bare',1-p.delay/.92)
   if(crops.root.visible)crops.pose(g.harvest?'empty':craft==='harvest'?'cut':g.growth>=1?'bloom':g.watered?'water':'seed',craft==='harvest'?1-p.delay/.54:g.growth>=1?time%3/3:g.growth)
   chest.pose(g.chest?'open':'closed',g.chest?clamp((time-chestTime)/.77):time%2/2)
   const age=time-g.basketTime
   basket.pose(age<.58?'bounce':'idle',age<.58?age/.58:time%1.6/1.6)
   }
   flags.forEach((actor,i)=>{
      const y=damp(actor.flag.position.y,g.flags[i]?2.005:.93,5,d)
      if(actor.root.visible)actor.pose(g.flags[i]?'raised':'low',(time/2.6+i*.17)%1)
      actor.flag.position.y=y
   })
   }
   gold.count=twinkles.count=0
   for(let j=0;j<items.length;j++){
     const o=items[j],prize=g.prizes[j]
     const show=available(g,prize)&&Math.abs(prize.x-cx)<12&&(!prize.taken||prize.age<.32)
     if(o)o.root.visible=show
     if(!show)continue
     const t=clamp(prize.age/.32)
     if(prize.kind==='coin'){
       const {x,y}=prizePosition(g,prize)
       point.rotation.y=.18+time*2.78+prize.x*.31+t*6
       point.position.set(x,y+.054*sin(time*3.3+prize.x*2)+t*.89,.061)
       point.scale.setScalar(.8*(1-t*t));point.updateMatrix()
       gold.setMatrixAt(gold.count++,point.matrix)
       const shine=Math.max(0,cos(point.rotation.y))**10
       if(shine>.035){
         coin.star.scale.setScalar(shine);coin.star.updateMatrix()
         twinkles.setMatrixAt(twinkles.count++,point.matrix.multiply(coin.star.matrix))
       }
     }else o.pose(prize.taken?'collect':'spin',prize.taken?t:(time/2.6+prize.x)%1)
   }
   gold.instanceMatrix.needsUpdate=twinkles.instanceMatrix.needsUpdate=true
   const [clip,t]=boyState(g)
   const standing=clip==='wave'||g.won
   const target=craft==='enter'||craft==='exit'?p.dir*2.95:standing?.13:p.dir*1.36
   hero.root.rotation.y=damp(hero.root.rotation.y,target,22,d)
   const cheer=course&&!finale?clamp((win-.208)*1.55):win
   hero.root.position.set(p.x+((landing?.boy??2.58)-p.x)*cheer*cheer*(3-2*cheer),p.y+.006,0)
   hero.root.visible=g.wet<=0
   recovery.visible=hero.root.visible&&p.inv>.01&&time-g.arrived>1.36&&p.hit<=0
   if(recovery.visible){
      recovery.position.set(p.x,p.y+1,-.34)
      recovery.scale.setScalar((3.42+.53*cos(time*17.6))*clamp(p.inv/.29))
   }
   move(clip,t,d,{world:true,grounded:!g.won,filling:craft==='fill',rise:clamp(p.vy/13,-1,1),time,facing:standing?0:p.dir},clip==='land'?.045:clip==='jump'?.061:.104)
   if(photo){
      hero.root.rotation.y=-.053
      hero.pose('wave',.352,{world:true,grounded:true,time:1.22})
   }
   if(flame){
      hero.settleLamp()
      flame.intensity=1.823+.178*sin(time*14)+.089*cos(time*23)
   }
   if(craft==='fill'&&p.delay<.413&&p.delay>.118)fx.pop({kind:'drop',x:course?p.x:15.68,y:p.y+1.89,z:-1.19})
   if(craft==='water'&&p.delay>.099&&p.delay<.71){
     const tip=new T.Vector3(0,.165,0)
     hero.jar.localToWorld(tip)
     fx.pop({kind:'drop',x:tip.x+p.dir*.075,y:tip.y,z:tip.z})
   }
   shade.visible=base>-4&&g.wet<=0
   shade.position.set(hero.root.position.x,base+.021,0)
   shade.material.uniforms.op.value=.56/(1+Math.max(0,p.y-base)*.62)
   if(!inside)for(let j=0;j<goats.length;j++){
     const a=g.goats[j],v=goats[j]
     v.actor.root.visible=v.shadow.visible=Math.abs(cx-a.x)<14
     if(!v.actor.root.visible)continue
     v.actor.root.position.set(a.x,a.y,0)
     v.shadow.position.set(a.x,a.y+.018,0)
     v.actor.root.rotation.y=damp(v.actor.root.rotation.y,a.dir*1.355,14,d)
     const duration={curious:3.3,walk:.86,charge:.4,warn:g.settings.warning,dizzy:2.25,rise:.48,graze:2.6}[a.mode]
     v.move(a.mode,(a.clock/duration)%1,d,{world:true,facing:a.dir},a.mode==='dizzy'?.085:.18)
   }
   fx.update(d);renderer.render(stage,camera)
 }
 function layout(slow=low){
   low=slow;resize(low?(software?.87:1):1.42)
   sun.shadow.autoUpdate=false
   shadowCentre=-145
   for(let m of moving)m.castShadow=false
 }
 function project(x,y,z=0){
   const pos=new T.Vector3(x,y,z).project(camera)
   return [(pos.x+1)*50,(1-pos.y)*50]
 }
 async function prepare(){
   // Draw the first frame while the loading screen is still up. Upload
   // the off-camera geometry with a tiny scissor before the first run.
   // This also warms the shaders for materials that first occur at the farm.
   if(software)return painting
   const uncull=[]
   stage.traverse(o=>{
      if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;uncull.push(o)}
   })
   try{
      if(interior)interior.root.visible=false
      await Promise.all([painting,renderer.compileAsync(scene,camera,stage)])
      renderer.setScissor(0,0,2,2);renderer.setScissorTest(true)
      render(state,0)
      for(const [object] of visible)object.visible=true
      renderer.render(stage,camera)
      if(course)return
      scene.visible=false;interior.root.visible=true;stage.background=indoors
      camera.position.set(0,3.57,10.96);camera.lookAt(0,1.71,0)
      await renderer.compileAsync(interior.root,camera,stage)
      renderer.render(stage,camera)
      interior.root.visible=false;grotto.root.visible=true
      await renderer.compileAsync(grotto.root,camera,stage)
      renderer.render(stage,camera)
   }finally{
      for(const o of uncull)o.frustumCulled=true
      scene.visible=true;stage.background=bg.image?bg:clearSky
      if(!course){interior.root.visible=false;grotto.root.visible=false}
      renderer.setScissorTest(false)
      shadowCentre=-145;previous=null
   }
 }
 // Render the souvenir from its own camera position so a phone gets the
 // same full-resolution picture. Read this frame before WebGL clears it.
 function familyPhoto(g){
   if(!finale||!g.won)return
   const width=canvas.width,height=canvas.height,fov=camera.fov,aspect=camera.aspect
   try{
      renderer.setSize(1800,1200,false)
      camera.fov=46;camera.aspect=1.5;camera.updateProjectionMatrix()
      render(g,0,true)
      return canvas.toDataURL('image/jpeg',.952)
   }finally{
      renderer.setSize(width,height,false)
      camera.fov=fov;camera.aspect=aspect;camera.updateProjectionMatrix()
      hero.root.rotation.y=.13
      render(g,0)
   }
 }
 // Keep a single WebGL context across all eighteen stops. Shared materials
 // can be recompiled by Three. Drop GPU buffers and per-stage shadows here.
 function dispose(){
   const resources=new Set([bg])
   stage.traverse(obj=>{
     if(obj.geometry)resources.add(obj.geometry)
     if(obj.material)resources.add(obj.material)
     if(obj.isInstancedMesh)resources.add(obj)
     if(obj.isLight)obj.shadow?.dispose()
   })
   for(const resource of resources)resource.dispose()
   renderer.renderLists.dispose()
 }
 return {render,layout,project,familyPhoto,renderer,fx,prepare,dispose,recenter(){previous=null;shadowCentre=-145}}
}
