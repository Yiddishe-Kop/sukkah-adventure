import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {models} from '../src/three/catalog.js'
import {levelOfDetail} from '../src/three/detail.js'

test('the held esrog keeps the pitom on top as the Four Kinds turn',()=>{
 for(const detail of [false,true]){
    levelOfDetail(detail)
    const show=models.find(m=>m.id==='kinds'),actor=show.create(new Group())
    const fruit=actor.root.getObjectByName('Esrog'),tip=fruit.getObjectByName('Pitom')
    for(const [clip] of show.clips)for(let j=0;j<=36;j++){
       actor.pose(clip,j/36)
       const delta=tip.getWorldPosition(new Vector3()).sub(fruit.getWorldPosition(new Vector3()))
       assert.ok(delta.y>.35)
    }
 }
})

test('Abba carries the esrog with the pitom up in every pose, including walking',()=>{
 for(const detail of [false,true]){
    levelOfDetail(detail)
    const show=models.find(m=>m.id==='family'),actor=show.create(new Group())
    const fruit=actor.root.getObjectByName('Esrog'),tip=fruit.getObjectByName('Pitom')
    for(const [clip] of show.clips)for(let j=0;j<=36;j++){
       actor.pose(clip,j/36)
       const delta=tip.getWorldPosition(new Vector3()).sub(fruit.getWorldPosition(new Vector3()))
       assert.ok(delta.normalize().y>.98,clip)
    }
 }
})
