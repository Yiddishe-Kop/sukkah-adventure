import {checkpoints,trials} from '../game.js'
import {landingDuration} from '../gait.js'

export function postsFor(g){
 return g.course?.checkpoints||checkpoints
}
export function canReturn(g,index){
 if(g.practice||g.room||g.won||g.wet>0||g.p.action||g.p.hit>0)return false
 if(index===-1)return true
 return Number.isInteger(index)&&!!postsFor(g)[index]&&g.flags[index]===true
}

// A flag is a return trip in this level. Keep every collected item, current
// heart count, clock and puzzle state. Never carry velocity across the trip.
export function returnToFlag(g,index){
 if(!canReturn(g,index))return false
 const start=g.course?.start||[trials.village.x,trials.village.y]
 const pos=index===-1?start:postsFor(g)[index]
 g.checkpoint=index
 g.respawn=pos.slice()
 g.safe=pos.slice()
 g.review=null
 g.arrived=g.clock
 Object.assign(g.p,{x:pos[0],y:pos[1],vx:0,vy:0,dir:1,ground:true,rider:null,inv:1.63,
    coyote:0,buffer:0,useBuffer:0,brake:0,held:0,gust:false,target:null,landing:landingDuration})
 return true
}

// Keep the buttons under their flag, sharing any nudge equally with
// neighboring buttons when two would touch. Values are map percentages.
export function spacePins(positions){
 const gap=Math.min(11.23,86/Math.max(1,positions.length-1))
 const blocks=[]
 for(const [i,x] of positions.entries()){
   const next={left:x-gap*i,count:1}
   while(blocks.length&&blocks.at(-1).left>next.left){
     const prev=blocks.pop()
     next.left=(prev.left*prev.count+next.left*next.count)/(prev.count+next.count)
     next.count+=prev.count
   }
   blocks.push(next)
 }
 const limit=92-gap*(positions.length-1)
 return blocks.flatMap(({count,left})=>Array(count).fill(Math.max(6,Math.min(left,limit))))
    .map((x,i)=>x+gap*i)
}
