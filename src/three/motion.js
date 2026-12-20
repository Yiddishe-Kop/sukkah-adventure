// Ease from the *visible* pose. A second switch starts from the blend currently
// on the screen, not from either clip's first frame. Physics never waits for a blend.
import {clamp} from './shape.js'

function read(object,data) {
 data.position.copy(object.position)
 data.orientation.copy(object.quaternion)
 data.size.copy(object.scale)
 data.visible=object.visible
 if(data.params)Object.assign(data.params,object.userData.parameters)
 if(data.surface)data.surface.set(object.geometry.attributes.position.array)
 if(data.uniforms){
   for(const key in data.uniforms)data.uniforms[key]=object.material.uniforms[key].value
 }
}
function track(object){
 const data={position:object.position.clone(),orientation:object.quaternion.clone(),size:object.scale.clone(),visible:object.visible}
 if(object.userData.parameters)data.params={...object.userData.parameters}
 if(object.userData.expression||object.userData.deform)data.surface=object.geometry.attributes.position.array.slice()
 if(object.userData.expression||object.userData.animateShader){
   data.uniforms={}
   for(const key of Object.keys(object.material.uniforms))data.uniforms[key]=object.material.uniforms[key].value
 }
 return data
}
function blend(object,a,b,u){
 object.position.lerpVectors(a.position,b.position,u)
 object.quaternion.slerpQuaternions(a.orientation,b.orientation,u)
 object.scale.lerpVectors(a.size,b.size,u)
 object.visible=a.visible||b.visible
 if(a.visible!==b.visible){
   const visible=b.visible?u:1-u
   object.scale.multiplyScalar(Math.max(.0001,visible))
 }
 if(a.params){
   const params={}
   for(const key in a.params)params[key]=a.params[key]*(1-u)+b.params[key]*u
   object.userData.rebuild(params)
 }
 if(a.surface){
   let p=object.geometry.attributes.position
   for(let j=0;j<a.surface.length;j++)p.array[j]=a.surface[j]*(1-u)+b.surface[j]*u
   p.needsUpdate=true
   if(object.userData.deform)object.geometry.computeVertexNormals()
 }
 if(a.uniforms){
   for(let key in a.uniforms)object.material.uniforms[key].value=a.uniforms[key]*(1-u)+b.uniforms[key]*u
 }
}
function restore(object,data){
 object.position.copy(data.position);object.quaternion.copy(data.orientation);object.scale.copy(data.size)
 object.visible=data.visible
 if(data.params)object.userData.rebuild(data.params)
 if(data.surface){
   object.geometry.attributes.position.array.set(data.surface)
   object.geometry.attributes.position.needsUpdate=true
 }
 if(data.uniforms){
   for(const key in data.uniforms)object.material.uniforms[key].value=data.uniforms[key]
 }
}

export function animator(rig){
 let tracks=[],last='',elapsed=0,duration=0,mixed=false
 rig.root.traverse(o=>tracks.push({object:o,from:track(o),target:track(o)}))
 return function sample(id,t,dt,options={},fade=.3,cut=false){
   // Skip the outer transform when the game controller owns its world position.
   const first=options.world?1:0
   if(last!==id&&!cut){
     for(let j=first;j<tracks.length;j++)read(tracks[j].object,tracks[j].from)
     elapsed=0;duration=last?fade:0
   }
   if(cut)duration=0
   if(mixed){
     for(let j=first;j<tracks.length;j++)restore(tracks[j].object,tracks[j].target)
     mixed=false
   }
   last=id
   rig.pose(id,t,options)
   if(elapsed<duration){
     elapsed+=dt
     const t=clamp(elapsed/duration)
     const ease=t*t*(3-2*t)
     if(ease===1)return
     for(let j=first;j<tracks.length;j++){
       const {object,from,target}=tracks[j]
       read(object,target);blend(object,from,target,ease)
     }
     mixed=true
   }
 }
}
