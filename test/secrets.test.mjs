import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {newGame,step,tick,context} from '../src/game.js'
import {levelOfDetail} from '../src/three/detail.js'
import {makeGrotto,fallsEntrance} from '../src/three/grotto.js'
import {available,prizePosition,liftAt,decorations} from '../src/secrets.js'

test('the full hidden room and its fountain can be built before the village loads',()=>{
 levelOfDetail(false)
 const scene=new Group()
 const cave=makeGrotto(scene),entrance=fallsEntrance(scene)
 for(const t of [0,.53,2.57,4.921,8.6]){
   cave.pose({clock:t,caveTime:t})
   entrance.pose(t,Math.min(1,t))
   scene.updateMatrixWorld(true)
   scene.traverse(o=>{
     assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name)
     if(!t&&o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
   })
 }
})

function trial(start){
 const g=newGame(start)
 function play(ms,dir=0,jump=false,use=false){
    for(let i=0;i<Math.round(ms/1000/tick);i++)step(g,{dir,jump:!i&&jump,held:jump,use:!i&&use})
 }
 return {g,play}
}

test('the spring supports its rider, then a jump reaches the jewel and the exit still works',()=>{
 const {g,play}=trial('falls')
 play(276,-1);play(827)
 assert.equal(context(g)?.[2],'falls')
 play(732,0,false,true)
 assert.equal(g.room,'falls')
 play(318,1,true);play(3411)
 play(290,1,true);play(633)
 assert.ok(g.p.ground)
 for(let n=0;n<30;n++){
    assert.equal(g.p.y,liftAt(g.caveTime))
    play(50)
 }
 play(998);play(529,1,true);play(437)
 assert.ok(g.decorations.drop>0)
 play(1650,-1);play(190)
 assert.equal(context(g)?.[2],'arch')
 play(800,0,false,true)
 assert.equal(g.room,null)
 assert.equal(g.falls,0)
 assert.deepEqual(Object.keys(g.decorations),['drop'])
})

test('the awning reveals its own arc and the last tree showers coins only once',()=>{
 const {play,g}=trial('canopy')
 const trail=g.prizes.filter(a=>a.trail==='sky')
 assert.ok(trail.every(a=>!available(g,a)))
 play(660,-1,true);play(1498,-1)
 assert.ok(g.decorations.sun>0)
 assert.ok(trail.every(a=>available(g,a)))
 const last=trial('citrus')
 const shower=last.g.prizes.filter(a=>a.trail==='shower')
 assert.equal(shower.length,9)
 assert.ok(shower.every(a=>!available(last.g,a)))
 last.play(456,1);last.play(58);last.play(274,0,true);last.play(270)
 assert.ok(last.g.decorations.esrog>0)
 const when=last.g.decorations.esrog
 last.play(1620)
 for(const coin of shower){
    assert.ok(available(last.g,coin))
    assert.equal(prizePosition(last.g,coin),coin)
 }
 last.play(1000,0,true)
 assert.equal(last.g.decorations.esrog,when)
 assert.equal(last.g.prizes.filter(a=>a.kind==='decoration').length,decorations.length)
})
