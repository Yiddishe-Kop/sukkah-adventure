import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {newGame,step,tick} from '../src/game.js'
import {animator} from '../src/three/motion.js'
import {makeBoy,boyState} from '../src/three/hero.js'
import {levelOfDetail} from '../src/three/detail.js'
import {soleHeight} from '../src/three/sandals.js'

for(const hz of [120,60,30]){
 test('both sandals stay attached after water and checkpoint returns at '+hz+' Hz',()=>{
   levelOfDetail(false)
   const g=newGame('hop'),boy=makeBoy(new Group()),sample=animator(boy)
   let frames=0,landings=0
   function play(n,controls={}){
     for(let j=0;j<n;j++){
       step(g,controls)
       if(++frames%Math.round(1/(tick*hz)))continue
       const [clip,t]=boyState(g)
       assert.ok(t>=0&&t<=1,clip+' at '+t)
       if(clip==='land')landings++
       sample(clip,t,1/hz,{world:true,grounded:true,time:g.clock},clip==='land'?.045:.104)
       boy.root.updateMatrixWorld(true)
       for(const {thigh,shin,foot} of boy.legs)for(const joint of [thigh,shin,foot]){
         assert.ok(joint.visible)
         assert.ok(joint.matrixWorld.elements.every(Number.isFinite),'invalid pose during '+clip)
       }
     }
   }
   for(let i=1;i<=3;i++){
     play(52,{dir:1})
     play(175)
     assert.equal(g.falls,i)
     assert.equal(g.p.ground,true)
     assert.equal(g.p.hp,3-(i%3))
     for(const {foot} of boy.legs)assert.ok(Math.abs(foot.matrixWorld.elements[13]-soleHeight(0))<.001)
   }
   assert.ok(landings>=3)
   play(17,{dir:-1})
   play(1,{jump:true,held:true})
   play(37,{dir:-1,held:true})
   assert.ok(g.p.y>2)
   play(120)
   assert.equal(g.p.ground,true)
 })
}
