// A small implicit surface modeller for continuous, rounded character shapes.
// We sample soft unions of ellipsoids once at load time. Surface nets put one
// vertex in each intersected cell. Central differences give continuous normals.
import * as T from 'three'
import {Batch,clamp} from './shape.js'
import {detailed as fine} from './detail.js'
export {levelOfDetail,isDetailed} from './detail.js'
const A=new T.Vector3(),B=new T.Vector3(),rot=new T.Euler()
const cache=new Map()
export function sculpt(id,parent,blobs,color,mat,step=.014,shade=null){
 const key=id+(fine?'high':'low')
 if(cache.has(key)){
   const mesh=new T.Mesh(cache.get(key),mat);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh
 }
 const dx=step*(fine?1:2.84)
 const lo=new T.Vector3(Infinity,Infinity,Infinity),hi=new T.Vector3(-Infinity,-Infinity,-Infinity)
 for(const [x,y,z,rx,ry,rz] of blobs){
   const d=Math.max(rx,ry,rz)+dx*4
   lo.min(A.set(x-d,y-d,z-d));hi.max(B.set(x+d,y+d,z+d))
 }
 const [X,Y,Z]=hi.sub(lo).divideScalar(dx).ceil().toArray(),row=X,plane=X*Y
 const values=new Float32Array(plane*Z).fill(10)
 for(const [x,y,z,a,b,c,k=.05,r=[0,0,0]] of blobs){
   const q=new T.Quaternion().setFromEuler(rot.set(...r)).invert()
   const m=new T.Matrix4().makeRotationFromQuaternion(q).elements
   const ra=1/a,rb=1/b,rc=1/c, d=Math.min(a,b,c)
   // Clip the raster box to the blend band round this lobe.
   const scale=1+(k+dx*2)/d
   const wx=Math.hypot(m[0]*a,m[1]*b,m[2]*c)*scale
   const wy=Math.hypot(m[4]*a,m[5]*b,m[6]*c)*scale
   const wz=Math.hypot(m[8]*a,m[9]*b,m[10]*c)*scale
   const i0=Math.max(0,Math.floor((x-wx-lo.x)/dx)),i1=Math.min(X,Math.ceil((x+wx-lo.x)/dx))
   const j0=Math.max(0,Math.floor((y-wy-lo.y)/dx)),j1=Math.min(Y,Math.ceil((y+wy-lo.y)/dx))
   const l0=Math.max(0,Math.floor((z-wz-lo.z)/dx)),l1=Math.min(Z,Math.ceil((z+wz-lo.z)/dx))
   for(let l=l0;l<l1;l++)for(let j=j0;j<j1;j++){
     const yy=lo.y+dx*j-y,zz=lo.z+dx*l-z
     const u=m[4]*yy+m[8]*zz,v=m[5]*yy+m[9]*zz,w=m[6]*yy+m[10]*zz
     for(let i=i0,idx=i0+j*row+l*plane;i<i1;i++,idx++){
       const xx=lo.x+dx*i-x
       const px=(m[0]*xx+u)*ra,py=(m[1]*xx+v)*rb,pz=(m[2]*xx+w)*rc
       const dist=(Math.sqrt(px*px+py*py+pz*pz)-1)*d,old=values[idx]
       const blend=Math.max(0,k-Math.abs(dist-old))
       values[idx]=Math.min(old,dist)-blend*blend/(4*k)
     }
   }
 }
 const pos=[],norm=[],index=[],colors=[]
 const cells=new Int32Array(values.length),strides=[1,row,plane]
 const edges=[],corners=[]
 for(let i=0;i<8;i++){
   const a=i%2,b=(i>>1)%2,c=i>>2,l=a+b*row+c*plane
   corners.push(l)
   for(let j=0;j<3;j++)if(!(i&(1<<j)))edges.push([l,l+strides[j],a,b,c,j])
 }
 const tint=new T.Color(color),base=tint.clone()
 for(let z=1;z<Z-2;z++)for(let y=1;y<Y-2;y++)for(let x=1,k=1+y*row+z*plane;x<X-2;x++,k++){
   const outside=values[k]>0
   let mask=0
   for(let i=0;i<8;i++)if(values[k+corners[i]]>0)mask|=1<<i
   if(mask===0||mask===255)continue
   let fx=0,fy=0,fz=0,count=0
   for(let e of edges){
     const u=values[k+e[0]],v=values[k+e[1]]
     if((u>0)===(v>0))continue
     const t=u/(u-v)
     fx+=e[2]+(e[5]===0?t:0);fy+=e[3]+(e[5]===1?t:0);fz+=e[4]+(e[5]===2?t:0);count++
   }
   fx/=count;fy/=count;fz/=count
   const px=lo.x+(x+fx)*dx,py=lo.y+(y+fy)*dx,pz=lo.z+(z+fz)*dx
   const id=cells[k]=pos.length/3
   pos.push(px,py,pz)
   A.set(0,0,0)
   for(let i=0;i<8;i++){
     const l=k+corners[i],w=((i&1)?fx:1-fx)*((i&2)?fy:1-fy)*((i&4)?fz:1-fz)
     A.x+=w*(values[l+1]-values[l-1]);A.y+=w*(values[l+row]-values[l-row]);A.z+=w*(values[l+plane]-values[l-plane])
   }
   A.normalize();norm.push(A.x,A.y,A.z)
   tint.copy(base)
   if(shade)shade(tint,px,py,pz,A)
   tint.multiplyScalar(1+.11*A.y)
   colors.push(tint.r,tint.g,tint.b)
   for(let axis=0;axis<3;axis++){
     if((values[k+strides[axis]]>0)===outside)continue
     const a=strides[(axis+1)%3],b=strides[(axis+2)%3],i1=cells[k-a],i2=cells[k-a-b],i3=cells[k-b]
     if(outside)index.push(id,i3,i2,id,i2,i1)
     else index.push(id,i1,i2,id,i2,i3)
   }
 }
 const g=new T.BufferGeometry()
 for(const [k,arr] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(arr,3))
 g.setIndex(index)
 cache.set(key,g)
 const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh
}

// In the turntable increase angular resolution and sample smooth profiles.
// At platforming distance a smaller mesh keeps the frame budget for animation.
export class Smooth extends Batch {
 ball(col,x,y,z,a,b=a,c=a,r=null,n=12,k=.055){
  const seg=fine?Math.max(n,Math.min(44,Math.round(12+Math.sqrt(Math.max(a,b,c))*53))):Math.min(n,Math.round(6+Math.sqrt(Math.max(a,b,c))*16))
  return super.ball(col,x,y,z,a,b,c,r,seg,k)
 }
 bar(col,s,e,a,b=a,n=10,k=.04){return super.bar(col,s,e,a,b,fine?(a<.004?n:Math.max(n,28)):Math.min(n,12),k)}
 tube(col,p,r,n=7,steps=0){return super.tube(col,p,r,fine?Math.max(n,16):Math.min(n,7),fine?(steps||p.length*6):Math.min(steps||p.length*3,p.length*3))}
 form(col,rows,n=20,k=.08){
   if(!fine)return super.form(col,rows,Math.min(n,22),k)
   if(rows.length<3)return super.form(col,rows,Math.max(n,52),k)
   const profile=rows.map(([y,a,b=a,z=0,x=0])=>[y,a,b,z,x])
   const curve=[]
   // Monotone cubic Hermite segments avoid overshooting the lip of a garment.
   const slope=(a,b)=>a*b<=0?0:2*a*b/(a+b)
   const steps=4
   for(let j=0;j<profile.length-1;j++){
     const a=profile[j-1]||profile[j],b=profile[j],c=profile[j+1],d=profile[j+2]||c
     for(let s=0;s<steps;s++){
       let t=s/steps,t2=t*t,t3=t*t2
       curve.push(b.map((v,i)=>v+(c[i]-v)*(3*t2-2*t3)+(t3-2*t2+t)*slope(v-a[i],c[i]-v)+(t3-t2)*slope(c[i]-v,d[i]-c[i])))
     }
   }
   curve.push(profile[profile.length-1])
   return super.form(col,curve,Math.max(n,52),k)
 }
}
export const cocoaMat=new T.MeshPhongMaterial({vertexColors:true,specular:0x50423a,shininess:19})
export const velvet=new T.MeshPhongMaterial({vertexColors:true,specular:0x292523,shininess:15})
export function blush(c,x,y,z){
 if(z<0)return
 const k=Math.exp(-((Math.abs(x)-.238)**2/.0065+(y+.135)**2/.0026))*clamp(z*4)
 c.r+=.036*k;c.g*=1-.42*k;c.b*=1-.19*k
}
