import {test} from 'node:test'
import {Group} from 'three'
import {crossing} from '../src/three/crossings.js'
import {victoryPose} from '../src/three/landscape.js'
import assert from 'node:assert/strict'
import {beginChapter} from '../src/journey/levels.js'
import {journey} from '../src/journey/atlas.js'
import {syncRides} from '../src/journey/platforms.js'
import {newGame} from '../src/game.js'
import {surroundings} from '../src/ambience.js'

test('the four footboards stay at the rim and carry the player with them',()=>{
 let wheels=0
 for(const {id} of journey.slice(1)){
   const g=beginChapter(newGame(),id)
   for(const [index,m] of g.course.moves.entries()){
     if(m.type!=='wheel')continue
     wheels++
     const boards=g.rides.filter(r=>r.index===index)
     assert.equal(boards.length,4)
     const r=boards[0]
     Object.assign(g.p,{x:r.u+.3,y:r.h,rider:r,ground:true})
     for(let step=0;step<=64;step++){
       g.clock=step*m.period/64
       syncRides(g,true)
       for(const b of boards)assert.ok(Math.abs(Math.hypot(b.u-m.x,b.h-m.y)-m.dx)<1e-6)
       assert.ok(Math.abs(g.p.x-r.u-.3)<1e-6)
       assert.equal(g.p.y,r.h)
     }
   }
 }
 assert.ok(wheels>=3)
})

test('the landscape mix is finite on every level and the outer court is quiet',()=>{
 for(const {id} of journey){
   const g=beginChapter(newGame(),id)
   for(let x=0;x<=(g.course?.max??90);x+=1.3){
     g.p.x=x
     const mix=surroundings(g)
     assert.ok(Object.values(mix).every(v=>Number.isFinite(v)&&Math.abs(v)<=1),id)
     if(id==='temple')assert.equal(mix.water,0)
   }
 }
})

test('every pulley follows the same rope as its moving platform',()=>{
 let count=0
 for(const {id} of journey.slice(1)){
   const g=beginChapter(newGame(),id)
   for(const r of g.rides.filter(r=>r.type==='car')){
      const {root,line,wheel,update}=crossing(new Group(),r)
      const angle=[]
      for(let j=0;j<=12;j++){
         g.clock=r.period*j/12
         syncRides(g)
         update(r,g.clock)
         assert.equal(root.position.x,r.u)
         assert.equal(root.position.y,r.h)
         assert.ok(Math.abs(r.h-line.position.y-(r.u-line.position.x)*r.dy/r.dx)<1e-6)
         assert.equal(root.rotation.z,0)
         angle.push(wheel.rotation.z)
      }
      assert.ok(Math.abs(angle[0]-angle[6])>6)
      assert.ok(Math.abs(angle[0]-angle.at(-1))<1e-6)
      count++
   }
 }
 assert.ok(count>0)
})

test('every celebration lands safely on the final station’s platform',()=>{
 for(const {id} of journey.slice(1)){
   const {course}=beginChapter(newGame(),id)
   const {boy,focus,narrow}=victoryPose(course),last=course.stations.at(-1)
   assert.ok(last.finish,id)
   assert.ok(course.platforms.some(([a,b,h])=>boy>a+.24&&boy<b-.24&&last.y===h),id)
   assert.ok(Number.isFinite(focus+narrow)&&Math.abs(focus-boy)<3&&Math.abs(narrow-boy)<2,id)
 }
})
