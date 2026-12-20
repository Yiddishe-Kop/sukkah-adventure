import {chapter} from './atlas.js'

// A single layout drives the platformer, the camera and the meshes. All
// heights are the height of a player's feet, including a boat's gunwale.
export function trail(id,floor){
 const c={...chapter(id),floor,ledges:[],baskets:[],moves:[],cloth:[],checkpoints:[],
    props:[],goats:[],prizes:[],stations:[],winds:[],platforms:[],thorns:[],arcs:[],
    start:[1.3,floor[0][2]],min:floor[0][0]+1.2,max:floor.at(-1)[1]-1.22}
 const surface=x=>{
   const s=floor.find(([a,b])=>x>=a&&x<=b)
   if(!s)throw Error(id+' has no ground at '+x)
   return s[2]
 }
 function prize(kind,x,y,key){
   c.prizes.push({x,y,kind,key,age:0,taken:false})
 }
 function arc(x,y,u,v,h=1.36,count=Math.max(3,Math.round((u-x)/1.08))){
   for(let i=0;i<count;i++){
     const t=(i+.5)/count
     prize('coin',x+(u-x)*t,y+(v-y)*t+4*t*(1-t)*h)
   }
 }
 function ledge(x,y,w=3.35){c.ledges.push([x-w/2,x+w/2,y])}
 function fruit(x,y){prize('fruit',x,y)}
 function basket(x,y=surface(x)){c.baskets.push([x,y])}
 function canopy(x,y=surface(x)){c.cloth.push([x-2.07,x+2.07,y+3.207])}
 function move(type,x,y,dx,dy,w,period,phase=0,needs=''){
   c.moves.push({type,x,y,dx,dy,w,period,phase,needs})
 }
 function wind(x,y,height=4.3,w=1.58){c.winds.push({x,y,height,w})}
 function thorn(x,y=surface(x)){c.thorns.push({x,y})}
 function goat(a,b){c.goats.push([a,b,surface(a)])}
 function supply(key,...positions){
    for(let pos of positions){
       const [x,y]=Array.isArray(pos)?pos:[pos,surface(pos)+1.04]
       prize('supply',x,y,key)
    }
 }
 function prop(kind,x,y=surface(x),z=-2.8,size=1,angle=0){
   c.props.push({kind,x,y,z,size,angle})
 }
 function stop(id,x,prop,label,need={},opts={}){
    const {y=surface(x),z=-1.53,height=2.54,radius=1.43,duration=.82,
      pose='weave',after,icon=prop,tip,finish=false,coins=0}=opts
    c.stations.push({id,x,y,prop,icon,label,need,height,radius,duration,pose,z,
       tip,finish,coins,after:after||label+' ✓'})
 }
 function check(...xs){for(let x of xs)c.checkpoints.push([x,surface(x)])}
 function build(){
   c.platforms=[...floor,...c.ledges]
   // Coins outline jumps. Special crossings have their own hand-placed
   // line, e.g. a trail at the highest point of a wheel's rotation.
   for(let j=0;j<floor.length-1;j++){
      const [,a,y]=floor[j],[b,,v]=floor[j+1]
      if(b-a>.1&&b-a<=4.15)arc(a-1.23,y+.9,b+1.27,v+.9,2.33)
   }
   for(const [a,b,h] of c.ledges)arc(a+.06,h+.85,b-.06,h+.85,.21)
   for(const [a,b,y] of c.goats)arc(a+.36,y+.91,b-.36,y+.91,2.44)
   // Keep important pickups easy to read at the center of a coin arc.
   const special=c.prizes.filter(p=>p.kind!=='coin')
   const coins=[]
   for(const p of c.prizes)if(p.kind==='coin'&&
      special.every(q=>(q.x-p.x)**2+(q.y-p.y)**2>1.05)&&
      coins.every(q=>(q.x-p.x)**2+(q.y-p.y)**2>.5))coins.push(p)
   c.prizes=[...special,...coins]
   return c
 }
 return {c,surface,arc,ledge,fruit,basket,canopy,wind,goat,move,supply,prop,stop,check,thorn,build}
}
