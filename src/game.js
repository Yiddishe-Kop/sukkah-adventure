import {beginTask,endTask,collectSupply} from './journey/objectives.js'
import {syncRides,drift,landRide} from './journey/platforms.js'
import {steppingStone,canopy,lowStep,highStep,lift,liftAt,caveWidth,decorations,secretPrizes,available,prizePosition} from './secrets.js'
import {strideLength,landingDuration} from './gait.js'
// Coordinates in metres. The boy's feet are the origin. The fixed step is shared by the
// full course, the test stations and the input replays in test/.
export const tick=1/120
export const defaults={speed:6.45,sprint:9.65,launch:13.45,gravity:29.5,air:34,stomp:15.6,charge:7.6,warning:.78}
export const floor=[
 [-8,17.5,0],[17.5,21.5,0,'bridge'],[21.5,33.5,0],[36.1,41.75,.55],
 [44.1,55.5,1.25],[57.8,62,.65],[64.7,76,.85],[78.7,83,1.55],
 [85.8,92.5,1.05],[95.25,107,1.7],[109.5,121,2]
]
export const ledges=[
 [9.8,14,2.49],[16.85,21,3.88],[28.46,31.19,2.58],
 [64.5,68.2,4.26],[70.35,74.9,4.67],[86,89,3.52],[91.35,94.75,5.02],[97.2,101,4.21]
]
export const platforms=[...floor,...ledges,steppingStone]
export {stations,goal,context} from './adventure.js'
import {stations,context,nearest,growthTime} from './adventure.js'
export const baskets=[[60.42,.65]]
export const trials={
 village: {label:'Full adventure',x:2.87,y:0},
 hop:{label:'Jump & sprint',x:31.45,y:0},
 goat:{label:'Goat encounter',x:45,y:1.25},
 spring:{label:'Basket bounce',x:58.6,y:.65},
 garden:{label:'Flax & weaving',x:24.4,y:0},
 roof:{label:'Build the Sukkah',x:1.45,y:0},
 canopy:{label:'Market awning',x:11.68,y:2.49,dir:-1},
 falls:{label:'Hidden grotto',x:58.857,y:.65,dir:-1},
 citrus:{label:'Last tree',x:114.21,y:2},
 ledge:{label:'Upper path',x:86.5,y:1.05}
}
const {abs,max,min,sign}=Math
const limit=(v,a,b)=>max(a,min(b,v))
const toward=(a,b,k)=>a+limit(b-a,-k,k)
const inRange=(x,s,pad=0)=>x>=s[0]-pad&&x<=s[1]+pad
const distance=(x,y,u,v)=>(x-u)**2+(y-v)**2
const footing=.145
export const getFloor=(x,below=Infinity)=>platforms.reduce((h,s)=>inRange(x,s,footing)&&s[2]<=below+.015?max(h,s[2]):h,-10)
function encounters(){
 return [[46.05,53.38,1.25],[66.35,74.72,.85],[96.95,105.48,1.7]].map(([a,b,y],index)=>({
   a,b,y,x:(a+b)/2,dir:-1,mode:index===0?'curious':'walk',clock:0,lock:0,hit:0
 }))
}
function prizes(){
 const list=[]
 function add(kind,x,y){list.push({kind,x,y,taken:false,age:0})}
 function arc(x,y,end,h,n,rise=0){
   for(let i=0;i<n;i++){
     const t=(i+.5)/n
     add('coin',x+(end-x)*t,y+t*rise+4*h*t*(1-t))
   }
 }
 arc(4.1,.79,9.4,1.85,6)
 arc(10.46,3.23,13.39,.26,4)
 arc(13.72,3.39,17.65,2.23,5,1)
 arc(17.64,.72,21.26,.7,4)
 arc(28.58,3.38,31.067,.29,3)
 for(let j=2;j<floor.length-1;j++){
   const [,a,h]=floor[j],[b,,h2]=floor[j+1]
   if(j!==5)arc(a-1.49,h+.75,b+1.42,2.74,6,h2-h)
 }
 arc(46,2.05,53.77,2.39,7)
 arc(60.5,2.23,65.36,2.75,5,3.13)
 arc(65,5,67.9,.23,4)
 arc(68,5.05,71.24,1.89,4,.74)
 arc(67,1.7,73.6,.3,7)
 arc(88.14,4.32,92.26,1.59,4,1.55)
 arc(97.6,4.99,100.35,.32,4)
 arc(111,2.93,114.4,.3,4)
 for(let [x,y] of [[38.85,1.57],[80.63,2.57],[115.92,3.03]])add('branch',x,y)
 for(let [x,y] of [[19.15,5.01],[66.46,6.49],[93.13,6.33]])add('fruit',x,y)
 return list.concat(secretPrizes())
}
export function newGame(start='village',settings={}){
 const t=Object.hasOwn(trials,start)?trials[start]:trials.village
 const practice=t!==trials.village
 let game={
   p:{x:t.x,y:t.y,vx:0,vy:0,dir:t.dir??(practice?1:-1),ground:true,hp:3,inv:0,coyote:0,buffer:0,useBuffer:0,held:0,
      takeoff:'jump',brake:0,action:null,delay:0,landing:0,phase:0,hit:0},
   awningAt:-10,decorations:{},caveTime:0,
   room:null,review:null,visits:{},jug:false,water:false,arrived:-2,clock:0,wallet:0,bonus:0,leaves:0,watered:false,growth:0,harvest:false,rope:false,
   chest:false,won:false,wonAt:0,prizes:prizes(),goats:encounters(),basketTime:-20,
   practice,start,respawn:[t.x,t.y],checkpoint:-1,flags:[],safe:[t.x,t.y],wet:0,
   events:[],turns:0,falls:0,stomps:0,settings:{...defaults,...settings}
 }
 if(start==='roof'||start==='garden'){
   game.jug=true;game.water=start==='garden';game.leaves=3
   for(let a of game.prizes)if(a.kind==='branch'){a.taken=true;a.age=1}
   if(start==='roof'){game.rope=game.harvest=game.watered=true;game.growth=1}
 }
 return game
}

function emit(g,kind,x=g.p.x,y=g.p.y,text=''){g.events.push({kind,x,y,text})}
function act(g){
 const option=context(g),p=g.p
 if(!option)return
 const [kind,,id]=option
 if(g.course)return beginTask(g,nearest(g),emit)
 const say=text=>emit(g,'message',p.x,p.y,text)
 const explain=()=>{g.review=g.review===id?null:id;emit(g,'inspect')}
 const begin=(name,seconds)=>{
   g.review=null
   p.action=name;p.delay=seconds;p.duration=seconds;p.target=id
   p.vx=0;p.dir=p.x<=stations[id][0]?1:-1
 }
 const rest=()=>{
   p.hp=3;g.respawn=stations.well.slice();emit(g,'heal')
 }
 switch(kind){
   case 'enter':case 'exit':begin(kind,.54);emit(g,'door');return
   case 'jug':case 'pouch':begin(kind,.42);return
   case 'fig':
     if(p.hp===3||g.wallet<2)return explain()
     g.review=null;g.wallet-=2;p.hp++;emit(g,'fig');emit(g,'heal');say('One heart restored');return
   case 'well':rest();emit(g,'well');say('Hearts restored · Checkpoint saved');return
   case 'fill':
     rest()
     if(!g.jug)return explain()
     begin(kind,1.37);emit(g,'well');return
   case 'water':
     if(!g.water||!g.jug)return explain()
     begin(kind,.82);emit(g,'pour');return
   case 'harvest':begin(kind,.54);return
   case 'weave':
     if(!g.harvest)return explain()
     begin(kind,.92);emit(g,'work');return
   case 'build':
     if(!g.rope||g.leaves<3)return explain()
     begin(kind,1.35);emit(g,'work');return
   case 'chest':g.chest=true;g.wallet+=15;p.hp=3;emit(g,'chest',72.5,5.48,'15 coins and full hearts');return
   case 'grow':return
 }
}
function complete(g){
 const p=g.p
 if(g.course)return endTask(g,g.course.stations.find(s=>s.id===p.target),emit)
 switch(p.action){
   case 'enter':case 'exit':{
     const entering=p.action==='enter'
     const id=entering?p.target:g.room
     g.room=entering?id:null
     ;[p.x,p.y]=stations[entering?(id==='falls'?'arch':'exit'):id]
     if(id==='falls')g.caveTime=0
     p.dir=1;p.buffer=p.useBuffer=p.coyote=p.brake=p.landing=p.vx=p.vy=0
     if(!entering)p.inv=1.35
     g.arrived=g.clock;g.door=id
     emit(g,'arrival')
     break
   }
   case 'jug':g.jug=true;emit(g,'craft',p.x,p.y+1,'Jug collected · Fill it at the well');break
   case 'pouch':g.visits[g.room]=true;g.wallet+=3;emit(g,'coin',p.x,p.y+1,'Found 3 coins!');break
   case 'fill':g.water=true;emit(g,'pour',15.68,1.4,'Jug full · Checkpoint saved');break
   case 'water':g.watered=true;g.water=false;emit(g,'message',p.x,p.y,g.leaves===3?'Watch for blue flowers':'Follow the coins to the orchard');break
   case 'harvest':g.harvest=true;emit(g,'craft',p.x,p.y,'Flax gathered · Weave it into rope');break
   case 'weave':g.rope=true;emit(g,'craft',stations.loom[0],.9,'Rope ready');break
   case 'build':g.won=true;g.wonAt=g.clock;emit(g,'win',.25,2);break
 }
 p.action=null;p.target=null
}
function injure(g,fall,dir){
 const p=g.p
 if(!fall&&p.inv>0)return
 p.hp--;p.inv=1.72;p.buffer=p.useBuffer=p.coyote=0;p.action=null
 if(fall)g.falls++
 if(!p.hp||fall){
   const lose=p.hp===0
   if(lose){p.hp=3;if(!g.course)g.wallet=max(0,g.wallet-3)}
   p.rider=null
   g.reentry=lose?g.respawn:g.safe
   g.wet=.46
   p.vx=p.vy=0
   emit(g,fall?'splash':'hit',p.x,fall?-1.76:p.y,lose?'Back to the checkpoint · Supplies kept':'')
 }else{
   p.vx=dir*4.65;p.vy=7.35;p.hit=.25;p.ground=false
   emit(g,'hit')
 }
}
function change(a,mode){a.mode=mode;a.clock=0}
function goatStep(g,a,d,old){
 const p=g.p,c=g.settings
 const dx=p.x-a.x,noticed=abs(dx)<6.88&&p.y>=a.y-.21&&p.y<a.y+2.8
 a.clock+=d;a.lock=max(0,a.lock-d)
 switch(a.mode){
   case 'dizzy':if(a.clock>=2.25)change(a,'rise');return
   case 'rise':if(a.clock>=.48){a.lock=1;change(a,'walk')}return
   case 'warn':
     if(a.clock>=c.warning){change(a,'charge');emit(g,'charge',a.x,a.y)}
     break
   case 'charge':
     a.x+=d*a.dir*c.charge
     if(a.x<=a.a||a.x>=a.b||a.clock>1.6){a.x=limit(a.x,a.a,a.b);a.dir*=-1;a.lock=1.1;change(a,'curious')}
     break
   default:
     if(a.mode==='walk'){
       a.x+=d*a.dir*.97
       if(a.x<a.a||a.x>a.b){a.dir*=-1;a.x=limit(a.x,a.a,a.b);change(a,'graze')}
     }else if(a.clock>2.4)change(a,'walk')
     if(noticed&&!a.lock&&abs(dx)<5.3){a.dir=dx>0?1:-1;change(a,'warn');emit(g,'paw',a.x,a.y)}
 }
 const separation=abs(a.x-p.x)
 if(separation>.9||p.inv>0)return
 if(p.vy<0&&old>=a.y+.74&&p.y<=a.y+1.16&&separation<.875){
    p.y=a.y+1.14;p.ground=false;p.coyote=0;p.vy=g.holding?c.stomp:11.3
    p.takeoff='bounce';p.held=.12;p.inv=.29;p.buffer=0;g.stomps++
    change(a,'dizzy');g.wallet+=2;emit(g,'bounce',a.x,a.y+1.1);return
 }
 if(separation<.775&&p.y<a.y+.83&&p.y>a.y-1.39)injure(g,false,sign(p.x-a.x)||-a.dir)
}
function collect(g,d){
 const p=g.p
 for(let item of g.prizes){
   if(item.taken){if(item.age<.32)item.age+=d;continue}
   if(!available(g,item))continue
   if(item.trail==='shower'&&g.clock<g.decorations.esrog+item.delay+.46)continue
   const {x,y}=prizePosition(g,item)
   const dy=max(0,abs(y-(p.y+.875))-.64)
   const radius=item.kind==='coin'?.465:item.kind==='decoration'?.766:.713
   if(distance(x,dy,p.x,0)>=radius*radius)continue
   item.taken=true;item.x=x;item.y=y
   if(item.kind==='supply'){collectSupply(g,item,emit);continue}
   if(item.kind==='branch')g.leaves++
   if(item.kind==='fruit')g.bonus++
   if(item.kind==='coin')g.wallet++
   if(item.kind==='decoration'){
      g.decorations[item.id]=g.clock
      const itemName=decorations.find(a=>a.id===item.id).name
      emit(g,'decoration',x,y,itemName+'  ·  '+Object.keys(g.decorations).length+'/3 decorations')
      if(item.id==='esrog')emit(g,'rustle',x,y-.66)
   }else emit(g,item.kind,x,y)
 }
}

// Keep a rider planted on the moving slab, but let a jump or a drop
// release them immediately. The shallow floor catches every missed jump.
function caveStep(g,old,d,down){
 const p=g.p,before=liftAt(g.caveTime),after=liftAt(g.caveTime+d)
 g.caveTime+=d
 if(p.vy>0)return
 function catchAt(a,b,h,previous=h){
    if(!down&&p.x>=a-footing&&p.x<=b+footing&&old>=previous-.001&&
       (p.y<=h||Math.abs(old-previous)<.0001)){
       p.y=h;p.vy=0;p.ground=true
    }
 }
 catchAt(...lowStep);catchAt(...highStep);catchAt(...lift,after,before)
}
export const checkpoints=[[16.55,0],[38.7,.55],[58.83,.65],[80.3,1.55],[110.85,2]]
export function step(g,controls,d=tick){
 const p=g.p,c=g.settings
 g.clock+=d
 const route=g.course
 if(route)syncRides(g,!g.won)
 if(g.won)return
 if(g.watered&&!g.harvest&&g.growth<1){
    g.growth=min(1,g.growth+d/growthTime)
    if(1-g.growth<1e-8){g.growth=1;emit(g,'bloom',stations.farm[0],.86,'Flax ready to pick!')}
 }
 if(g.review&&nearest(g)?.id!==g.review)g.review=null
 if(g.wet>0){
   g.wet-=d
   if(g.wet<=0){
     ;[p.x,p.y]=g.reentry;p.inv=1.76;p.hit=0;p.ground=true;p.landing=landingDuration;p.buffer=p.coyote=0
     g.safe=g.reentry.slice();emit(g,'return')
   }
   return
 }
 p.inv=max(0,p.inv-d);p.hit=max(0,p.hit-d);p.landing=max(0,p.landing-d);p.brake=max(0,p.brake-d)
 // A press just before landing still counts at the chest or workbench.
 p.useBuffer=controls.use&&!p.action?.175:max(0,p.useBuffer-d)
 if(p.useBuffer&&context(g)){act(g);p.useBuffer=0}
 if(p.action){
   p.delay-=d
   if(p.delay<=0)complete(g)
   return
 }
 const dir=controls.dir||0,run=!!controls.run
 if(controls.jump)p.buffer=.136
 g.holding=!!controls.held
 const old=p.y,wasGround=p.ground,oldX=p.x,rider=p.rider
 p.rider=null
 p.coyote=p.ground?.108:max(0,p.coyote-d)
 if(p.hit<=0){
   const turning=p.vx*dir<0
   if(p.ground&&turning&&abs(p.vx)>4.7&&!p.brake){p.brake=.17;g.turns++;emit(g,'skid')}
   const force=p.ground?(turning?55:dir?42:48):dir?c.air:12
   p.vx=toward(p.vx,dir*(run?c.sprint:c.speed),force*d)
   if(dir&&(!turning||abs(p.vx)<2.1||!p.ground))p.dir=dir
   if(p.buffer>0&&p.coyote>0){
     p.vy=g.room?9.94:c.launch+max(0,abs(p.vx)-c.speed)*.23;p.ground=false
     p.coyote=p.buffer=p.held=p.landing=p.brake=0;p.takeoff='jump';emit(g,'jump')
   }
 }
 p.buffer=max(0,p.buffer-d)
 const bound=g.room==='falls'?caveWidth:3.92
 p.x=limit(p.x+p.vx*d,g.room?-bound:route?.min??-5.79,g.room?bound:route?.max??119.8)
 if(p.vy>0&&p.takeoff==='jump'&&!g.holding&&p.held>.05)p.vy=min(p.vy,7.05)
 p.held+=d
 p.vy=max(-23,p.vy-c.gravity*(p.vy<0?1.28:1)*d)
 if(route)drift(g,d,emit)
 p.y+=p.vy*d;p.ground=false
 if(g.room){
   if(g.room==='falls')caveStep(g,old,d,controls.down)
   if(p.y<=0){p.vy=p.y=0;p.ground=true}
   if(p.ground){
      if(!wasGround){p.landing=landingDuration;emit(g,'land')}
      p.phase+=abs(p.x-oldX)/strideLength(abs(p.vx)>7)
   }
   if(g.room==='falls')collect(g,d)
   return
 }
 // The high, wooden platforms are one-way. Stone terrace sides are solid.
 const ground=route?.floor||floor,wood=route?.ledges||ledges,posts=route?.checkpoints||checkpoints
 for(const [a,b,h,kind] of ground){
   if(kind==='bridge'||max(old,p.y)>=h-.001)continue
   // Short, adjoining stone risers can be walked. A real gap still needs
   // a jump, even when the far bank happens to be less than a step higher.
   if(wasGround&&p.vy<=0&&h-old<=.56&&oldX<=a-footing&&p.x>a-footing&&
      ground.some(([,end,lower])=>end===a&&lower===old)){
      p.y=h;p.vy=0;p.ground=true
      continue
   }
   if(oldX<=a-footing&&p.x>a-footing){p.x=a-footing;p.vx=0}
   else if(oldX>=b+footing&&p.x<b+footing){p.x=b+footing;p.vx=0}
 }
 if(p.vy<=0){
   const cloth=route?route.cloth.find(q=>inRange(p.x,q)):canopy
   if(cloth&&!controls.down&&inRange(p.x,cloth)&&old>=cloth[2]&&p.y<=cloth[2]){
      p.y=cloth[2];p.vy=17.09;p.buffer=p.coyote=0
      g.awningAt=g.clock;p.takeoff='bounce';emit(g,'awning')
   }
   for(let [bx,y] of route?.baskets||baskets)if(abs(bx-p.x)<.81&&p.y<=y+.72&&(old>=y+.704||(wasGround&&abs(bx-p.x)<.6))){
     p.y=y+.72;p.vy=18.95;p.buffer=p.coyote=0
     g.basketTime=g.clock;g.basketX=bx;p.takeoff='bounce';emit(g,'spring',bx,y+.6)
   }
   for(let platform of route?.platforms||platforms){
     const h=platform[2]
     if(controls.down&&wood.includes(platform))continue
     if(inRange(p.x,platform,footing)&&old>=h-.001&&p.y<=h&&p.vy<=0){
       p.y=h;p.ground=true;p.vy=0
     }
   }
 }
 if(route){
   landRide(g,old,rider,controls.down)
   for(const t of route.thorns)if(Math.abs(p.x-t.x)<.55&&p.y<t.y+.54&&p.y>t.y-.92){
      injure(g,false,sign(p.x-t.x)||-p.dir)
   }
 }
 if(p.y<-1.86){injure(g,true);return}
 for(let a of g.goats)goatStep(g,a,d,old)
 if(g.wet>0)return
 if(p.ground){
   if(!wasGround){p.landing=landingDuration;emit(g,'land')}
   const before=p.phase
   p.phase+=abs(p.x-oldX)/strideLength(abs(p.vx)>7)
   if(Math.floor((before+.08)*2)!==Math.floor((p.phase+.08)*2))emit(g,'foot')
   for(let [a,b,h] of ground)if(!p.rider&&p.y===h&&p.x>a+.57&&p.x<b-.57&&!g.goats.some(q=>p.x>=q.a-1&&p.x<=q.b+1)&&!route?.thorns.some(q=>abs(p.x-q.x)<1.25)&&!route?.baskets.some(q=>abs(p.x-q[0])<1))g.safe=[p.x,h]
   for(let [a,b,h] of wood)if(!p.rider&&p.y===h&&p.x>a+.37&&p.x<b-.37)g.safe=[p.x,h]
   for(let j=0;j<posts.length;j++){
     let [x,y]=posts[j]
     if(j!==g.checkpoint&&abs(p.x-x)<1.4&&abs(p.y-y)<.15){
       g.checkpoint=j;g.flags[j]=true;g.respawn=[x,y];emit(g,'check',x,y+.12)
     }
   }
 }
 collect(g,d)
}
