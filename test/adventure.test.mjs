import assert from 'node:assert/strict'
import {test} from 'node:test'
import {newGame,step,tick} from '../src/game.js'
import {canUseHere,context,goal,ingredients,job,milestones,nearest,places,secondsLeft,stations} from '../src/adventure.js'

function stand(g,id){
 const [x,y]=stations[id]
 Object.assign(g.p,{x,y,ground:true,vx:0,vy:0})
 assert.equal(nearest(g)?.id,id)
}
function wait(g,n){
 for(let i=0;i<n;i++)step(g,{})
}
function use(g,id){
 stand(g,id)
 assert.equal(canUseHere(g),true)
 step(g,{use:true})
 for(let i=0;g.p.action&&i<240;i++)step(g,{})
 assert.equal(g.p.action,null)
}
test('An up press only interacts where a ground-level use label is available',()=>{
 const g=newGame()
 assert.equal(canUseHere(g),false)
 for(const where of places(g)){
    stand(g,where.id)
    assert.equal(canUseHere(g),true)
    assert.equal(context(g)[2],where.id)
    g.p.ground=false
    assert.equal(canUseHere(g),false)
    g.p.ground=true
    g.p.x+=where.radius+.01
    assert.notEqual(nearest(g)?.id,where.id)
 }
 stand(g,'loom')
 g.p.y=2.49
 assert.equal(canUseHere(g),false)
 g.p.y=0
 g.rope=true
 assert.equal(canUseHere(g),false)
 assert.deepEqual(job(g,nearest(g)),[null,'Rope made',true])
})
test('Only the nearest label in overlapping door and loom ranges can act',()=>{
 const g=newGame()
 g.p.x=10.93
 assert.equal(context(g)[2],'weaver')
 g.p.x=11.03
 assert.equal(context(g)[2],'loom')
 step(g,{use:true})
 assert.equal(g.review,'loom')
 g.p.x=10.93
 step(g,{})
 assert.equal(g.review,null)
})
test('The cottage jug and each coin reward can be claimed just once. Doors still work.',()=>{
 const g=newGame()
 for(const [door,action] of [['house','jug'],['weaver','pouch'],['farmhouse','pouch'],['orchard','pouch']]){
    const wallet=g.wallet
    use(g,door)
    assert.equal(g.room,door)
    assert.equal(goal(g)[3],'shelf')
    stand(g,'shelf')
    assert.equal(context(g)[0],action)
    use(g,'shelf')
    assert.equal(goal(g)[3],'exit')
    assert.equal(canUseHere(g),false)
    use(g,'exit')
    assert.equal(g.room,null)
    assert.equal(context(g)[1],'Visit again')
    use(g,door)
    stand(g,'shelf')
    assert.equal(context(g),null)
    step(g,{use:true})
    wait(g,68)
    assert.equal(g.wallet,wallet+(action==='pouch'?3:0))
    use(g,'exit')
    assert.equal(nearest(g).id,door)
 }
 assert.ok(g.jug)
})
test('A missing tool or ingredient opens only the requested recipe. Walking away clears it.',()=>{
 const g=newGame()
 for(const id of ['well','farm','home','loom']){
    stand(g,id)
    assert.equal(g.review,null)
    use(g,id)
    assert.equal(g.review,id)
    const [,rows]=ingredients(g,id)
    assert.ok(rows.some(([, ,got,need])=>got<need))
    use(g,id)
    assert.equal(g.review,null)
    use(g,id)
    g.p.x=3
    step(g,{})
    assert.equal(g.review,null)
 }
 assert.ok(!g.water&&!g.watered&&!g.rope&&!g.won)
 g.leaves=2
 assert.deepEqual(ingredients(g,'home')[1].map(t=>t.slice(2)),[[0,1],[2,3]])
})
test('Water comes from a filled jug. A growing bed counts down, blooms once and records completed work.',()=>{
 const g=newGame()
 use(g,'house');use(g,'shelf');use(g,'exit')
 use(g,'farm')
 assert.equal(g.review,'farm')
 assert.deepEqual(ingredients(g,'farm')[1].map(t=>t.slice(2)),[[1,1],[0,1]])
 use(g,'well')
 assert.ok(g.water&&g.jug)
 use(g,'farm')
 assert.ok(g.watered&&!g.water)
 assert.equal(secondsLeft(g),9)
 assert.equal(canUseHere(g),false)
 wait(g,4/tick)
 assert.equal(secondsLeft(g),5)
 assert.equal(goal(g)[2],'branch')
 wait(g,5/tick)
 assert.equal(secondsLeft(g),0)
 assert.equal(g.events.filter(e=>e.kind==='bloom').length,1)
 assert.equal(context(g)[0],'harvest')
 use(g,'farm')
 assert.equal(canUseHere(g),false)
 assert.equal(job(g,nearest(g))[1],'Flax picked')
 use(g,'loom')
 assert.equal(canUseHere(g),false)
 assert.ok(g.harvest&&g.rope)
 assert.deepEqual(milestones(g).map(row=>row[2]),[true,true,true,false,true,false])
 use(g,'home')
 assert.equal(g.review,'home')
 assert.deepEqual(ingredients(g,'home')[1].map(t=>t.slice(2)),[[1,1],[0,3]])
})
