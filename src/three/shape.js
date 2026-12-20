import {leafShape} from './foliage.js'
// Model coordinates: Y up, Z toward the viewer. Each batch belongs to one rigid joint.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const PI = Math.PI, TAU = PI*2, {sin,cos,abs,max,min} = Math
export const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x))
export const damp = (a,b,k,dt) => b+(a-b)*Math.exp(-k*dt)
export function random(seed) {
  return (a=0,b=1) => {
    seed = (Math.imul(1664525, seed)+1013904223)>>>0
    return a+(b-a)*(seed/4294967296)
  }
}

const v3 = new T.Vector3(), v2 = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler()
const up = new T.Vector3(0,1,0), m = new T.Matrix4(), normal = new T.Matrix3()
const color = new T.Color(), palette=new Map(), cache = new Map()
function geo(k,make) {if (!cache.has(k)) cache.set(k,make());return cache.get(k)}
export const solid = new T.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x161313})
export const satin = new T.MeshPhongMaterial({vertexColors:true,shininess:35,specular:0x38302a})
export const bright = new T.MeshBasicMaterial({vertexColors:true})
export const leaves = solid.clone()
leaves.side=T.DoubleSide
export function node(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}

export class Batch {
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 // Build a vertex-coloured indexed mesh once, rather than a draw call per petal or brick.
 put(shape,clr,x,y,z,w=1,h=1,d=1,rot,shade=0) {
    if(rot?.isQuaternion) q.copy(rot)
    else if(rot) q.setFromEuler(e.set(...rot))
    else q.identity()
    m.compose(v3.set(x,y,z),q,v2.set(w,h,d));normal.getNormalMatrix(m)
    const a=shape.attributes.position,b=shape.attributes.normal,tint=shape.attributes.tint,idx=shape.index,base=this.p.length/3
    if(!palette.has(clr))palette.set(clr,new T.Color(clr))
    color.copy(palette.get(clr))
    for(let j=0;j<a.count;j++){
      v3.fromBufferAttribute(a,j).applyMatrix4(m)
      v2.fromBufferAttribute(b,j).applyNormalMatrix(normal)
      this.p.push(v3.x,v3.y,v3.z);this.n.push(v2.x,v2.y,v2.z)
      const s=1+shade*v2.y
      if(tint)this.c.push(color.r*s*tint.getX(j),color.g*s*tint.getY(j),color.b*s*tint.getZ(j))
      else this.c.push(color.r*s,color.g*s,color.b*s)
    }
    if(idx)for(let j=0;j<idx.count;j++)this.i.push(base+idx.array[j])
    else for(let j=0;j<a.count;j++)this.i.push(base+j)
    return this
 }
 ball(col,x,y,z,rx,ry=rx,rz=rx,rot=null,n=12,shade=.06){
   return this.put(geo('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.68)))),col,x,y,z,rx,ry,rz,rot,shade)
 }
 puff(col,x,y,z,rx,ry=rx,rz=rx,rot=null,shade=.18){
   return this.put(geo('ico',()=>{
     const g=new T.IcosahedronGeometry(1,0)
     const p=g.attributes.position,n=g.attributes.normal
     for(let i=0;i<p.count;i++){
       v3.fromBufferAttribute(p,i).lerp(v2.fromBufferAttribute(n,i),.22).normalize()
       n.setXYZ(i,v3.x,v3.y,v3.z)
     }
     return g
   }),col,x,y,z,rx,ry,rz,rot,shade)
 }
 box(col,x,y,z,w,h,d,r=0,rot=null,shade=.04) {
   if(!r)return this.put(geo('box',()=>new T.BoxGeometry()),col,x,y,z,w,h,d,rot,shade)
   // Cache similar proportions while preserving outer dimensions.
   const f=Math.min(w,h,d),round=t=>Math.max(.01,Math.round(t/f*10)*.1)
   let a=round(w),b=round(h),c=round(d),k=round(Math.min(r,f*.5))
   const key='b'+[a,b,c,k].join(',')
   const g=geo(key,()=>new RoundedBoxGeometry(a,b,c,1,k))
   return this.put(g,col,x,y,z,w/a,h/b,d/c,rot,shade)
 }
 // Frustum from its lower to upper centre
 bar(col,from,to,r,top=r,n=10,shade=.04){
   const [x,y,z]=from,dx=to[0]-x,dy=to[1]-y,dz=to[2]-z
   const len=Math.hypot(dx,dy,dz)
   if(len<.0001)return this
   q.setFromUnitVectors(up,v3.set(dx,dy,dz).normalize())
   const factor=Math.round(top/r*100)/100
   return this.put(geo('bar'+n+':'+factor,()=>new T.CylinderGeometry(factor,1,1,n)),col,x+dx/2,y+dy/2,z+dz/2,r,len,r,q,shade)
 }
 ring(col,x,y,z,r,t,rot=null,n=20){
   const ratio=Math.round(t/r*100)/100
   return this.put(geo('ring'+n+':'+ratio,()=>new T.TorusGeometry(1,ratio,6,n)),col,x,y,z,r,r,r,rot)
 }
 // Smooth ellipsoidal lathe profile. Each row is [height, radiusX, radiusZ?, centreZ?, centreX?].
 form(col,rows,n=20,shade=.08){
   const pos=[],idx=[]
   for(let j=0;j<rows.length;j++){
     const [y,a,b=a,z=0,x=0]=rows[j]
     for(let i=0;i<n;i++){
       const angle=TAU*i/n
       pos.push(x+a*sin(angle),y,z+b*cos(angle))
       if(j){const l=(j-1)*n+i,r=(j-1)*n+(i+1)%n;idx.push(l,r,l+n,r,r+n,l+n)}
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
   return this.put(g,col,0,0,0,1,1,1,null,shade)
 }
 tube(col,points,r,n=7,steps=0){
   const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   const g=new T.TubeGeometry(line,steps||points.length*3,1,n,false)
   let v=g.attributes.position
   for(let i=0;i<v.count;i++){
     let t=Math.floor(i/(n+1))/(steps||points.length*3)
     const center=line.getPointAt(t)
     const radius=typeof r==='number'?r:r(t)
     v3.fromBufferAttribute(v,i).sub(center).multiplyScalar(radius).add(center)
     v.setXYZ(i,v3.x,v3.y,v3.z)
   }
   return this.put(g,col,0,0,0)
 }
 // +Y runs from the stem to the tip of the blade.
 leaf(col,x,y,z,w,h,rot,curve=.2){
   return this.put(leafShape(curve,h<.165),col,x,y,z,w,h,h,rot,.136)
 }
 mesh(parent,material=solid,cast=true,receive=true){
   if(!this.p.length)return
   let g=new T.BufferGeometry()
   for(const [key,src] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(key,new T.Float32BufferAttribute(src,3))
   g.setIndex(this.i)
   const mesh=new T.Mesh(g,material);mesh.castShadow=cast;mesh.receiveShadow=receive
   if(parent)parent.add(mesh)
   return mesh
 }
}
export function shadow(parent,x,y,z,w,d,opacity=.45){
 const mat=new T.ShaderMaterial({uniforms:{op:{value:opacity}},transparent:true,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 st;uniform float op;void main(){float a=1.-smoothstep(0.,1.,length(st*2.-1.));gl_FragColor=vec4(.12,.048,.013,a*op);}'})
 const a=new T.Mesh(geo('shade',()=>new T.PlaneGeometry()),mat)
 a.rotation.x=-PI/2;a.position.set(x,y+.014,z);a.scale.set(w,d,1);parent.add(a)
 return a
}
