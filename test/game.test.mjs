import assert from 'node:assert/strict'
import {test} from 'node:test'
import {newGame,context,goal,step,tick,checkpoints,getFloor,trials,stations} from '../src/game.js'
import {playThrough} from './route.mjs'

function advance(g,n,input={}){
 for(let i=0;i<n;i++){
   g.events.length=0;step(g,input)
 }
}
test('Complete the outing, all three bonus fruits, the chest and the homeward crafts with controls alone',()=>{
 const {g,events}=playThrough()
 assert.equal(g.bonus,3)
 assert.equal(g.leaves,3)
 assert.ok(g.chest&&g.watered&&g.harvest&&g.rope&&g.won)
 assert.equal(g.falls,0)
 assert.ok(g.stomps>=1)
 assert.ok(events.some(e=>e.kind==='spring'))
 assert.ok(g.wallet>=15)
 assert.equal(g.checkpoint,0)
 assert.deepEqual(events.filter(e=>['arrival','branch','win','fruit','pour','chest','craft'].includes(e.kind)).map(e=>e.kind),
 ['arrival','craft','arrival','pour','fruit','pour','branch','fruit','chest','branch','fruit','branch','craft','craft','win'])
})
test('Short hops, full jumps and sprint jumps have distinct arcs',()=>{
 function arc(held,run){
   const g=newGame('hop'),p=g.p
   p.x=-4.65 // Give the sprint a flat landing before the first high ledge.
   advance(g,48,{dir:1,run})
   const x=p.x
   step(g,{dir:1,jump:true,run,held})
   let height=p.y
   for(let i=0;i<160&&!p.ground;i++){step(g,{dir:1,run,held});height=Math.max(height,p.y)}
   assert.ok(p.ground)
   return {height,reach:p.x-x}
 }
 const short=arc(false,false),high=arc(true,false),fast=arc(true,true)
 assert.ok(short.height<high.height*.65&&high.height>2.95)
 assert.ok(high.reach>5&&fast.reach>high.reach+2)
})
test('Running off an edge gives a short grace period. Early jump presses buffer until landing.',()=>{
 const g=newGame('hop'),p=g.p
 while(p.ground&&g.clock<2)step(g,{dir:1})
 advance(g,7,{dir:1})
 assert.ok(!p.ground&&p.coyote>0)
 step(g,{dir:1,jump:true,held:true})
 assert.ok(p.vy>12)
 advance(g,3,{dir:1,held:true})
 step(g,{jump:true,held:true})
 assert.equal(p.buffer,.136-tick)
 assert.ok(p.vy<13)
 Object.assign(p,{x:39,y:.68,vy:-2,vx:0,coyote:0})
 step(g,{jump:true,held:true})
 advance(g,9,{held:true})
 assert.ok(!p.ground&&p.vy>10)
})
test('Changing direction skids and one-way ledges can be dropped through',()=>{
 const g=newGame(),p=g.p
 advance(g,72,{dir:1,run:true})
 step(g,{dir:-1})
 assert.ok(p.brake>0&&p.vx>0)
 advance(g,34,{dir:-1})
 assert.ok(p.vx<0&&p.dir===-1)
 Object.assign(p,{x:12,y:2.49,vx:0,ground:true})
 step(g,{down:true})
 advance(g,76)
 assert.equal(p.y,0)
 assert.ok(p.ground)
})
test('A missed ledge hits the terrace side and returns to safe ground. Collected supplies survive.',()=>{
 const g=newGame('hop'),p=g.p
 Object.assign(p,{x:35.89,y:.21,vy:-3,vx:7,ground:false,hp:1})
 Object.assign(g,{leaves:2,watered:true,wallet:7})
 advance(g,4,{dir:1})
 assert.ok(p.x<36.1)
 advance(g,105)
 assert.equal(g.falls,1)
 assert.equal(g.wallet,4)
 assert.equal(g.leaves,2)
 assert.ok(g.watered)
 assert.equal(p.hp,3)
 assert.ok(p.inv>0&&p.ground)
 assert.equal(getFloor(p.x),p.y)
})
test('A goat telegraphs, charges, and causes one hit. A landing on its back stuns it.',()=>{
 const g=newGame('goat'),a=g.goats[0],p=g.p
 step(g,{})
 assert.equal(a.mode,'warn')
 advance(g,95)
 assert.equal(a.mode,'charge')
 Object.assign(p,{x:a.x-.35,y:a.y})
 step(g,{})
 assert.equal(p.hp,2)
 advance(g,12)
 assert.equal(p.hp,2)
 Object.assign(p,{x:a.x,y:a.y+1.17,vy:-3,vx:0,ground:false,inv:0,hit:0})
 step(g,{held:true})
 assert.equal(a.mode,'dizzy')
 assert.equal(g.stomps,1)
 assert.equal(p.takeoff,'bounce')
 assert.equal(p.vy,g.settings.stomp)
 advance(g,290)
 assert.equal(a.mode,'rise')
})
test('A use press before landing opens the chest only once',()=>{
 const g=newGame('spring'),p=g.p
 Object.assign(p,{x:72.5,y:4.99,vy:-3,ground:false,hp:1})
 step(g,{use:true})
 advance(g,26)
 assert.ok(g.chest&&p.hp===3)
 const saved=g.wallet
 advance(g,24,{use:true})
 assert.equal(g.wallet,saved)
})
test('Market purchases require coins and missing health',()=>{
 const g=newGame(),p=g.p
 p.x=7;p.hp=2;g.wallet=1
 step(g,{use:true})
 assert.equal(p.hp,2)
 g.wallet=4
 step(g,{use:true})
 assert.equal(p.hp,3)
 assert.equal(g.wallet,2)
 step(g,{use:true})
 assert.equal(g.wallet,2)
})
test('Crafting needs mature flax and a rope. The garden grows while the boy is away.',()=>{
 const g=newGame('garden'),p=g.p
 assert.equal(context(g)[0],'water')
 step(g,{use:true});advance(g,116)
 assert.equal(context(g)[0],'grow')
 p.x=11.77
 step(g,{use:true});advance(g,127)
 assert.ok(!g.rope)
 advance(g,1080)
 assert.equal(g.growth,1)
 p.x=26.25;step(g,{use:true});advance(g,84)
 assert.equal(goal(g)[0],stations.loom[0])
 p.x=11.77;step(g,{use:true});advance(g,140)
 assert.ok(g.rope)
 p.x=.25;step(g,{use:true});advance(g,172)
 assert.ok(g.won)
})
test('All starting points and flags are on solid ground',()=>{
 for(let start of Object.keys(trials)){
    const g=newGame(start)
    assert.equal(getFloor(g.p.x,g.p.y),g.p.y)
    assert.ok(goal(g)[1])
 }
 for(let [x,y] of checkpoints)assert.equal(getFloor(x,y),y)
})
