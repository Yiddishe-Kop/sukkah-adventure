import {kinds} from './kinds.js'
import {road} from './road.js'
import {city} from './city.js'
import {makeRides,syncRides} from './platforms.js'
import {inherit} from './objectives.js'

const levels={...kinds,...road,...city}
export function layout(id){
 return Object.hasOwn(levels,id)?levels[id]():null
}
export function beginChapter(g,id,practice=false){
 const c=layout(id)
 if(!c)return g
 const [x,y]=c.start
 g.course=c;g.done={};g.bag=inherit(c);g.totals={}
 g.start=id;g.practice=practice
 g.prizes=c.prizes
 for(const p of g.prizes)if(p.key)g.totals[p.key]=(g.totals[p.key]||0)+1
 g.goats=c.goats.map(([a,b,y])=>({a,b,x:(a+b)/2,y,dir:-1,mode:'walk',clock:0,lock:0,hit:0}))
 Object.assign(g.p,{x,y,dir:1,rider:null,ground:true})
 g.safe=[x,y];g.respawn=[x,y]
 g.rides=makeRides(c)
 syncRides(g)
 return g
}
