import {goods,good} from '../src/three/goods.js'
import {lightMaterials} from '../src/three/sunlight.js'
import {ornament} from '../src/three/ornaments.js'
import {decorations} from '../src/secrets.js'
import {models} from '../src/three/catalog.js'
import {view} from '../src/three/view.js'
import * as T from 'three'

// Orthographic crops are computed from the visible vertices of each pose.
// No studio UI, sky or floor is baked into the thumbnails.
const canvas=document.createElement('canvas')
const {renderer,scene}=view(canvas,true)
renderer.shadowMap.enabled=false
renderer.setSize(156,156,false)
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,60)
const views={
 ropeway:[.384,.197,'ride',.227],bell:[.436,.116,'ring',.023],esrog:[.163,.1,'show',0],pack:[.41,.183],lamp:[.473,.17],
 temple:[.257,.182,'dawn',.047],dove:[.49,.1,'coo',.27],lamb:[.62,.125,'idle',.413],kinds:[.104,.134],
 boy:[.51,.094,'wave',.34],goat:[.93,.113,'curious',.325],sandals:[.727,.42],
 coin:[.27,.1,'spin',0],branch:[.108,.076],fruit:[.15,.081,'spin',0],
 spring:[.6,.324],chest:[.51,.298,'open',.48],flag:[.24,.132],
 butterfly:[.156,.09,'glide',.087],fountain:[.381,.231,'lift',.344],sunCharm:[.14,.016],dropCharm:[.11,.067],esrogCharm:[.33,.058],
 tree:[.352,.107],vine:[.03,.089],water:[.59,.728],field:[.69,.287,'bloom'],
 terrace:[.646,.396],bridge:[.67,.45],home:[.429,.24],
 market:[.292,.215],well:[.475,.29],loom:[.46,.432,'done'],sukkah:[.656,.23]
}
const icons={}
const keepsakes=decorations.map(({id})=>({
 id:id+'Charm',clips:[['show']],create(parent){
    ornament(parent,id)
    return {pose(){}}
 }
}))
const resources=goods.filter(id=>!models.some(m=>m.id===id)).map(id=>({id,clips:[['still']],create(parent){
 good(parent,id)
 return {pose(){}}
}}))
for(const model of [...resources,...models.filter(m=>!m.id.endsWith('Charm')),...keepsakes]){
 const holder=new T.Group()
 scene.add(holder)
 const actor=model.create(holder)
 lightMaterials(holder)
 const [yaw,pitch,clip=model.clips[0][0],t=.11]=views[model.id]||[.54,.16]
 actor.pose(clip,t)
 holder.updateMatrixWorld(true)
 camera.position.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(20)
 camera.lookAt(0,0,0);camera.updateMatrixWorld()
 const matrix=new T.Matrix4(),bounds=new T.Box3(),v=new T.Vector3()
 holder.traverseVisible(mesh=>{
   if(!mesh.isMesh)return
   matrix.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)
   const p=mesh.geometry.attributes.position
   for(let i=0;i<p.count;i++)bounds.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(matrix))
 })
 const {x,y}=bounds.getCenter(new T.Vector3())
 bounds.getSize(v)
 const pad=.532*Math.max(v.x,v.y)
 Object.assign(camera,{left:x-pad,right:x+pad,top:y+pad,bottom:y-pad})
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 icons[model.id]=canvas.toDataURL('image/png').split(',')[1]
 if(model.id==='temple'){
   // Keep the long courtyard in the gallery and give the central doors
   // their own legible close view on the map.
   const half=.688*v.y
   Object.assign(camera,{left:x-half,right:x+half,top:y+half,bottom:y-half})
   camera.updateProjectionMatrix()
   renderer.render(scene,camera)
   icons.sanctuary=canvas.toDataURL('image/png').split(',')[1]
 }
 scene.remove(holder)
 holder.traverse(o=>o.geometry?.dispose())
}
// A tiny sprite sheet of the actual character rig lets him walk the map
// at full detail without keeping a second WebGL scene or context alive.
const boy=models.find(m=>m.id==='boy').create(scene)
lightMaterials(boy.root)
const frames=16,w=124,h=156
renderer.setSize(w*frames,h*2,false)
renderer.setScissorTest(true)
camera.position.set(0,3.58,20)
camera.lookAt(0,1,0)
Object.assign(camera,{left:-1.115*w/h,right:1.115*w/h,top:1.115,bottom:-1.115})
camera.updateProjectionMatrix()
for(let row=0;row<2;row++){
   for(let j=0;j<frames;j++){
     renderer.setViewport(j*w,row*h,w,h)
     renderer.setScissor(j*w,row*h,w,h)
     boy.root.rotation.y=row?.387:1.146
     boy.pose(row?'wave':'run',j/frames)
     renderer.render(scene,camera)
   }
}
icons.traveller=canvas.toDataURL('image/png').split(',')[1]
document.body.textContent=JSON.stringify(icons)
