import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {models} from '../src/three/catalog.js'
import {animator} from '../src/three/motion.js'
const pose=(rig)=>{
 const r=[]
 rig.root.traverse(j=>{
   r.push(...j.position,...j.quaternion,...(j.visible?j.scale:[0,0,0]))
   if(j.userData.parameters)r.push(...Object.values(j.userData.parameters))
   if(j.userData.expression||j.userData.animateShader){
     for(const entry of Object.values(j.material.uniforms))if(typeof entry.value==='number')r.push(entry.value)
   }
   if(j.userData.expression||j.userData.deform||j.userData.parameters){
     const a=j.geometry.attributes.position.array
     for(let i=0;i<a.length;i+=11)r.push(a[i])
   }
 })
 return r
}
const error=(a,b)=>a.reduce((n,x,i)=>Math.max(n,Math.abs(x-b[i])),0)
for(let model of models){
 test(model.id+' transitions, interruptions, direct scrubbing and settling',()=>{
   const rig=model.create(new Group()),sample=animator(rig)
   const [first]=model.clips[0]
   sample(first,.33,0)
   for(let [clip] of model.clips){
     const prev=pose(rig)
     sample(clip,.03,0)
     if(clip!==first)assert.ok(error(prev,pose(rig))<.0002,'instant transition '+clip)
     sample(clip,.1,.1)
     const mid=pose(rig)
     assert.ok(mid.every(Number.isFinite))
     if(clip!==first){
       sample(first,.1,0)
       assert.ok(error(mid,pose(rig))<.0002,'interruption '+clip)
     }
     sample(clip,.2,.125)
     sample(clip,.77,.32)
     const result=pose(rig)
     sample(clip,.77,.04,{},.3,true)
     assert.ok(error(pose(rig),result)<.0002,'settling '+clip)
   }
 })
}
