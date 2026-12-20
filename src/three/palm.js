import * as T from 'three'
import {sin,PI,clamp} from './shape.js'
import {isDetailed} from './detail.js'

export const frondColors=[0x2d7831,0x4c9223,0x79aa20,0x9cbb24,0xb7c936]
const vec=p=>new T.Vector3(...p)
// Grow matched pairs of leaflets down a curved rachis. Each leaflet has a
// rounded back, rolled shoulders and a taper, including on the roof underside.
export function palm(batch,random,points,span,index=1,count=10,side=[1,0,0],droop=.1){
 const path=new T.CatmullRomCurve3(points.map(vec)),length=path.getLength()
 const fine=isDetailed()
 const stem=Math.min(.033,.017*length+.006)
 batch.tube(index>2?0xd6c93f:0x829026,points,t=>stem*(1-.773*t),fine?8:5,fine?18:9)
 const sections=fine?count:Math.ceil(count*.73)
 const v=vec(side).normalize(),p=new T.Vector3(),f=new T.Vector3(),normal=new T.Vector3(),right=new T.Vector3()
 const q=new T.Quaternion(),m=new T.Matrix4()
 for(let j=0;j<sections;j++){
    const t=.081+.905*j/sections
    const a=path.getTangent(t)
    const w=span*(.42+.58*sin(PI*t)**.811)*(1-.646*t*t)
    const tilt=.12+.661*t
    for(let sign of [-1,1]){
       path.getPoint(t+sign*.006,p)
       f.copy(v).multiplyScalar(sign*w*random(.87,1.11))
       f.addScaledVector(a,.102*length+tilt*span)
       f.y-=random(.7,1.18)*droop*(1+t)
       const len=f.length()
       f.normalize()
       normal.crossVectors(v,a).normalize()
       if(normal.y<-.01||Math.abs(normal.y)<.01&&normal.z<0)normal.negate()
       right.crossVectors(f,normal).normalize()
       normal.crossVectors(right,f).normalize()
       q.setFromRotationMatrix(m.makeBasis(right,f,normal))
       const hue=Math.round(clamp(index+.82*t+random(-1.04,.83),0,4))
       batch.leaf(frondColors[hue],...p.toArray(),length/count*random(.68,1.117)*(fine?1:1.28),len,q,-.26)
    }
 }
}
