import {task,recipe,storyGoal,storyList} from './journey/objectives.js'
import {grottoDoor,steppingStone} from './secrets.js'

// Each marker and the E key use the same location, action and inventory.
export const growthTime=9
export const cottages=[
 {id:'house',name:'Family cottage',x:-3.71,y:0,size:1.09,variant:0,door:-4.25},
 {id:'weaver',name:'Weaver’s cottage',x:10.31,y:0,size:.814,variant:1,door:9.87},
 {id:'farmhouse',name:'Farm cottage',x:23.19,y:0,size:.98,variant:2,door:22.65},
 {id:'orchard',name:'Hill cottage',x:105.07,y:1.7,size:.86,variant:1,door:104.62},
]
const outside=[
 ...cottages.map(h=>({id:h.id,x:h.door,y:h.y,z:-1.49,radius:1.19,height:h.size*2.86,room:h.name})),
 {id:'home',x:.25,y:0,z:-1.44,radius:1.91,height:3.24},
 {id:'fig',x:7,y:0,z:-1.17,radius:1.43,height:3.94},
 {id:'loom',x:12.08,y:0,z:-.94,radius:1.37,height:2.63},
 {id:'well',x:15.68,y:0,z:-1.31,radius:1.53,height:2.78},
 {id:'farm',x:26.25,y:0,z:-.89,radius:2.13,height:2.24},
 {id:'falls',x:(steppingStone[0]+steppingStone[1])/2,y:steppingStone[2],z:-.74,radius:1.07,height:2.32,secret:true},
 {id:'chest',x:72.5,y:4.67,z:-.867,radius:1.52,height:2.17}
]
const inside=[
 {id:'exit',x:-2.58,y:0,z:-1.78,radius:1.38,height:2.9},
 {id:'shelf',x:1.73,y:0,z:-1.13,radius:1.57,height:2.34}
]
const cave=[{id:'arch',x:grottoDoor[0],y:grottoDoor[1],z:-1.05,radius:1.235,height:2.873}]
export const allStations=[...outside,...inside,...cave]
export const stations=Object.fromEntries(allStations.map(({id,x,y})=>[id,[x,y]]))
export const places=g=>g.course?g.course.stations:g.room==='falls'?cave:g.room?inside:outside
export const roomTaken=(g,key=g.room)=>key==='house'?g.jug:!!g.visits[key]
export const secondsLeft=g=>Math.max(0,Math.ceil((1-g.growth)*growthTime-1e-6))
export const inReach=(g,s)=>!g.won&&g.p.ground&&g.p.hit<=0&&g.wet<=0&&
  Math.abs(g.p.y-s.y)<.12&&Math.abs(g.p.x-s.x)<s.radius

// A check is a collected reward or completed job. Doors can still be used.
export function job(g,s){
 if(g.course)return task(g,s)
 if(s.room)return ['enter',roomTaken(g,s.id)?'Visit again':'Go inside',roomTaken(g,s.id)]
 switch(s.id){
   case 'falls':return ['enter',g.decorations.drop!=null?'Visit the grotto':'Behind the falls',g.decorations.drop!=null]
   case 'arch':return ['exit','Back to the hills']
   case 'exit':return ['exit','Go outside']
   case 'shelf':return roomTaken(g)?[null,g.room==='house'?'Jug collected':'Coins collected',true]:
      g.room==='house'?['jug','Take the jug']:['pouch','Take 3 coins']
   case 'farm':
     if(g.harvest)return [null,'Flax picked',true]
     if(!g.watered)return ['water','Water flax']
     if(g.growth<1)return ['grow','Growing']
     return ['harvest','Pick flax']
   case 'loom':return g.rope?[null,'Rope made',true]:['weave','Weave rope']
   case 'well':return g.watered||g.water?['well','Rest & save',true]:['fill','Fill jug']
   case 'fig':return ['fig','Eat a fig · 2 coins']
   case 'chest':return g.chest?[null,'Opened',true]:['chest','Open chest']
   case 'home':return ['build','Build Sukkah']
 }
}

export function nearest(g){
 let target,dist=Infinity
 for(const s of places(g)){
    const dx=Math.abs(s.x-g.p.x)
    if(dx<dist&&inReach(g,s)){
       dist=dx;target=s
    }
 }
 return target
}
export function context(g){
 if(g.p.action)return null
 const place=nearest(g)
 if(!place)return null
 const [kind,label]=job(g,place)
 return kind?[kind,label,place.id]:null
}

// Space and W remain dedicated jump buttons. ArrowUp doubles as a use
// key exactly where the visible label offers an action.
export function canUseHere(g){
 const kind=context(g)?.[0]
 return !!kind&&kind!=='grow'
}

export function goal(g){
 if(g.course)return storyGoal(g)
 if(g.room==='falls')return g.decorations.drop!=null?[stations.arch[0],'Back to the hills','pool','arch']:[4.43,'Ride the spring','pool']
 if(g.room){
   if(!roomTaken(g))return [stations.shelf[0],g.room==='house'?'Take the jug':'Find the coins',g.room==='house'?'jug':'coin','shelf']
   return [stations.exit[0],'Go back outside','house','exit']
 }
 if(g.start==='canopy')return [g.p.x,g.decorations.sun!=null?'Sun found!':'Bounce on the awning','market']
 if(g.start==='falls')return [g.p.x,g.decorations.drop!=null?'Jewel found!':'Look below the falls','pool']
 if(g.start==='citrus')return [g.p.x,g.decorations.esrog!=null?'Esrog found!':'Find the golden esrog','tree']
 if(g.practice&&g.start==='goat')return [g.p.x,g.stomps?'Nice bounce!':'Bounce on the goat','goat']
 if(g.practice&&g.start==='hop')return [g.p.x,g.leaves?'Bundle found!':'Jump for the bundle','branch']
 if(g.practice&&g.start==='spring')return [g.p.x,g.chest?'Chest opened!':'Bounce to the chest','chest',g.chest?null:'chest']
 if(g.practice&&g.start==='ledge')return [g.p.x,g.bonus?'Fruit found!':'Reach the high fruit','fruit']
 if(!g.jug)return [stations.house[0],'Find the jug at home','house','house']
 if(!g.watered){
    if(!g.water)return [stations.well[0],'Fill the jug at the well','well','well']
    return [stations.farm[0],'Water the flax','water','farm']
 }
 if(g.leaves<3){
   let closest
   for(const a of g.prizes)if(a.kind==='branch'&&!a.taken&&(!closest||Math.abs(a.x-g.p.x)<Math.abs(closest.x-g.p.x)))closest=a
   if(closest)return [closest.x,'Gather schach  '+g.leaves+'/3','branch']
 }
 if(!g.harvest)return [stations.farm[0],g.growth>=1?'Harvest the flax':'Wait for blue flowers','field','farm']
 if(!g.rope)return [stations.loom[0],'Weave a rope','loom','loom']
 return [stations.home[0],'Build the Sukkah','sukkah','home']
}

// These counts record contributions to the family project. The pause menu
// keeps their history even when the actual flax has been spun into rope.
export function ingredients(g,id){
 if(g.course)return recipe(g,id)
 const rope=['coil','Rope',+g.rope,1],schach=['branch','Schach',g.leaves,3]
 const jug=['jug','Jug',+g.jug,1],water=['drop','Water',+g.water,1]
 const flax=['flax','Flax',+g.harvest,1]
 switch(id){
   case 'home':return ['Family Sukkah',[rope,schach],
     !g.rope?(g.harvest?'Weave rope at the loom':'Weave flax at the loom'):g.leaves<3?'Find palms in the orchard':'Ready to build']
   case 'loom':return ['Weave a rope',[flax],g.watered?'Pick the blue flowers':'Grow flax at the farm']
   case 'well':return ['Fill the jug',[jug],'Find the jug at home']
   case 'farm':return ['Water the flax',[jug,water],g.jug?'Fill your jug at the well':'Find the jug at home']
   case 'fig':return ['Buy a fig',[['coin','Coins',Math.min(2,g.wallet),2]],g.p.hp===3?'All hearts full':'Collect coins on the path']
 }
}
export function milestones(g){
 if(g.course)return storyList(g).map(([art,label,done,count])=>[art,label+(count?' '+count:''),done])
 return [
   ['jug','Get jug',g.jug],
   ['well','Fill jug',g.water||g.watered],
   ['field',g.harvest?'Picked':g.watered?'Pick flax':'Water flax',g.harvest],
   ['branch','Schach '+g.leaves+'/3',g.leaves===3],
   ['coil','Weave',g.rope],
   ['sukkah','Build',g.won]
 ]
}
