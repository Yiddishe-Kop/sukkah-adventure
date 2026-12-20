import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group} from 'three'
import {levelOfDetail} from '../src/three/detail.js'
import {models} from '../src/three/catalog.js'
import {makeField} from '../src/three/field.js'

function checkBuffer(attribute,message){
 const a=attribute.array
 for(let i=0;i<a.length;i++){
   if(!Number.isFinite(a[i]))assert.fail(message+' at '+i)
 }
}

for(const high of [false,true]){
 const mode=high?'studio':'course'
 test(mode+' models have finite vertex data and valid indices',()=>{
   levelOfDetail(high)
   for(const model of models){
      const actor=model.create(new Group())
      actor.pose(model.clips[0][0],.48)
      actor.root.traverse(mesh=>{
        if(!mesh.isMesh)return
        const g=mesh.geometry
        for(const [name,attribute] of Object.entries(g.attributes)){
          assert.equal(attribute.count,g.attributes.position.count,model.id+' '+name)
          checkBuffer(attribute,model.id+' '+name)
        }
        if(g.index)for(const index of g.index.array){
           if(index>=g.attributes.position.count)assert.fail(model.id+' invalid mesh index')
        }
      })
   }
 })
 test(mode+' flax emerges one node at a time and keeps older leaves in place',()=>{
   levelOfDetail(high)
   const {pose,stems,plants,focus,isolate}=makeField(new Group())
   assert.equal(plants.length,27)
   assert.equal(focus.leaves.length,8)
   const positions=stems.geometry.attributes.position
   const section=part=>positions.array.slice(part.start,part.end)
   const spread=part=>{
      const a=section(part)
      let size=0
      for(let i=3;i<a.length;i+=3)size=Math.max(size,Math.hypot(a[i]-a[0],a[i+1]-a[1],a[i+2]-a[2]))
      return size
   }
   pose('water',0)
   for(const leaf of focus.leaves)assert.equal(spread(leaf),0)
   pose('water',focus.delay+.35)
   const lower=section(focus.leaves[0])
   assert.ok(spread(focus.leaves[0])>.11)
   assert.equal(spread(focus.leaves[7]),0)
   assert.equal(spread(focus.flower),0)
   pose('water',1)
   assert.deepEqual(section(focus.leaves[0]),lower)
   assert.ok(spread(focus.leaves[7])>.08)
   assert.ok(spread(focus.flower)>.101)
   for(const p of plants){
      for(let j=1;j<p.leaves.length;j++)assert.ok(p.leaves[j-1].level<p.leaves[j].level)
   }
   isolate(true)
   assert.deepEqual(stems.geometry.drawRange,{start:focus.cropRange[0],count:focus.cropRange[1]})
   isolate(false)
   assert.equal(stems.geometry.drawRange.count,Infinity)
   pose('water',.15)
   checkBuffer(positions,'rewind')
   pose('cut',1)
   assert.equal(stems.visible,false)
 })
}
