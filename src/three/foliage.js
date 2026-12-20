import * as T from 'three'
import {isDetailed} from './detail.js'
const {cos,sin,abs,pow,PI}=Math
const cache=new Map()

// A closed mesh between two poles. Adjacent profiles share vertices, even
// around the rim. This lets the light roll over an edge without a crease.
function shell(rings,n,point,forward=true){
 const pos=[],tints=[],indices=[]
 function at(i,j){
   if(i<=0)return 0
   if(i>=rings)return 1+n*(rings-1)
   return 1+(i-1)*n+(n+j)%n
 }
 for(let i=0;i<=rings;i++){
   for(let j=0;j<(i===0||i===rings?1:n);j++){
     const [x,y,z,shade,tip=0]=point(i/rings,j)
     pos.push(x,y,z)
     tints.push(shade*(1+.33*tip),shade*(1+.066*tip),shade*(1-.28*tip))
   }
   if(!i)continue
   for(let j=0;j<n;j++){
     let a=at(i-1,j),b=at(i,j),c=at(i,j+1),d=at(i-1,j+1)
     if(i<rings)indices.push(a,b,c)
     if(i>1)indices.push(a,c,d)
   }
 }
 if(!forward)indices.reverse()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('tint',new T.Float32BufferAttribute(tints,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function leafShape(curve,small=false){
 const k=Math.round(curve*10)/10
 const fine=isDetailed()&&!small
 const key='leaf'+k+fine
 if(!cache.has(key)){
   const n=fine?14:6,m=fine?8:3
   const g=shell(m,n,(t,j)=>{
     const a=j*2*PI/n,dx=sin(a),dz=cos(a)
     const v=pow(Math.max(0,sin(PI*t)),.746)
     const x=v*dx*(.579-.165*t)
     // Arch, a folded blade and a rounded underside. Even the thinnest
     // leaves have a back surface and their own side silhouette.
     const rib=pow(abs(dz),12),fold=.054*dz+.033*dz*rib+.038*(1-abs(dx))
     const z=k*t*t+v*(.123+fold)+x*(t-.5)*.23
     return [x,t,z,.69+.38*t+.13*dz+.18*rib,t]
   },false)
   cache.set(key,g)
 }
 return cache.get(key)
}

// Five soft lobes flow from a heart-shaped base. Rather than cutting an
// outline out of a plane, wrap a curved front and back around the same rim.
export function grapeShape(bend=0,detail=isDetailed()?1:0){
 const key='grape'+bend+'-'+detail
 if(cache.has(key))return cache.get(key)
 const half=[
   [0,-.107],[-.103,-.026],[-.232,-.016],[-.325,-.059],[-.367,-.153],
   [-.315,-.286],[-.445,-.261],[-.511,-.327],[-.495,-.451],[-.379,-.568],
   [-.275,-.594],[-.212,-.539],[-.225,-.715],[-.14,-.849],[-.052,-.925],[0,-.992]]
 const outline=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
 const curve=new T.CatmullRomCurve3(outline.map(([x,y])=>new T.Vector3(x,y,0)),true,'catmullrom',.56)
 const n=[13,44,100][detail],m=[4,10,22][detail]
 const path=Array.from({length:n},(_,i)=>curve.getPoint(i/n))
 const g=shell(m,n,(t,j)=>{
    const rho=sin(PI*t),section=cos(PI*t)
    const x=path[j].x*rho
    const y=-.371+(path[j].y+.371)*rho
    const length=-y
    const midrib=Math.exp(-((x/.047)**2))
    const lateral=Math.exp(-(((length-.264-.369*abs(x))/.039)**2))
    const vein=Math.max(midrib,lateral)*Math.min(1,2.91*(1-rho))
    const roll=(.235+.083*bend)*length**2+.079*sin(length*PI*1.17)+.26*x*x+.23*x*bend*(length-.143)
    const dome=.147*section+.049*(1-rho*rho)
    const z=roll+dome+.023*vein*section
    const light=.91+.11*section+.25*vein+.055*sin(7*x-length*4)
    return [x,y,z,light,.83*length+.46*vein]
 })
 cache.set(key,g)
 return g
}
