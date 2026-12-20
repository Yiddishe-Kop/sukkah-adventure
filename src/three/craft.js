import {wildflower} from './flowers.js'
// A shared set of small carpentry, basketry and textile details.
import * as T from 'three'
import {Batch,PI,TAU,sin,cos,node,solid,satin,clamp,random} from './shape.js'
import {isDetailed} from './detail.js'
export const iron=0x59302a,bronze=0x803a19,copper=0xd9762d,oak=0x733316,cedar=0xac4e1b,carob=0x532612,
             pine=0xd78334,honey=0xf3aa3d,linen=0xffe9ba,twine=0xf0b761,lapis=0x175ba4,indigo=0x113565,
             gold=0xffb126,cream=0xfff0c6
export const sides=[-1,1]
const grain=solid.clone()
grain.shininess=11
grain.onBeforeCompile=shader=>{
 shader.vertexShader='attribute vec3 plank;varying vec3 woodPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwoodPos=plank;')
 shader.fragmentShader='varying vec3 woodPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=woodPos;
   float across=p.y+.72*p.z;
   float along=p.x;
   float u=across*124.+sin(7.*along+31.*across)+sin(4.*along-13.*across)*1.42;
   float k=sin(u)+.54*sin(u*2.19)+.14*sin(u*4.);
   float band=.069*k-.174*smoothstep(1.05,1.44,k);
   float grainMask=1.-smoothstep(.76,3.51,fwidth(u));
   diffuseColor.rgb*=1.+band*grainMask+.045*sin(52.*across+3.*along);
 `)
}
const a=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
export class Timber extends Batch{
 constructor(){super();this.coord=[]}
 box(col,x,y,z,w,h,d,r=.022,rot=null){
    const n=this.p.length
    super.box(col,x,y,z,w,h,d,r,rot,.115)
    if(rot?.isQuaternion)q.copy(rot)
    else q.setFromEuler(e.set(...(rot||[0,0,0])))
    q.invert()
    for(let i=n;i<this.p.length;i+=3){
      a.set(this.p[i]-x,this.p[i+1]-y,this.p[i+2]-z).applyQuaternion(q)
      if(h>w&&h>d)this.coord.push(a.y+y*.5,a.x+x*.19,a.z+z*.197)
      else if(d>w)this.coord.push(a.z+z*.5,a.x+x*.09,a.y+y*.29)
      else this.coord.push(a.x+x*.5,a.y+y*.29,a.z+z*.091)
    }
    return this
 }
 beam(col,start,end,w,d=w,round=w*.172){
   const from=new T.Vector3(...start),to=new T.Vector3(...end)
   const delta=to.clone().sub(from)
   const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize())
   return this.box(col,...from.lerp(to,.5).toArray(),w,delta.length(),d,round,rot)
 }
 mesh(parent){
   const obj=super.mesh(parent,grain)
   obj.geometry.setAttribute('plank',new T.Float32BufferAttribute(this.coord,3))
   return obj
 }
}
export function rivet(b,x,y,z,size=.028){
 b.ball(iron,x,y,z,size,size,size*.82,null,isDetailed()?11:6)
 if(isDetailed())b.ball(0xda8235,x-.004,y+.004,z+.42*size,.66*size,.65*size,.46*size,null,8)
}
export function bind(b,x,y,z,r,loops=3,side=false){
 const diam=r*.226
 for(let i=0;i<loops;i++){
   const off=(i-(loops-1)/2)*diam*1.87
   b.ring(i%2?0xe39a47:twine,x+(side?off:0),y+(side?0:off),z,r,diam,side?[0,PI/2,.041]:[PI/2+.043,0,.018],isDetailed()?22:10)
 }
}
export function vessel(b,color,x,y,z,s,paint=false){
 const n=isDetailed()?26:10
 const rows=[[0,.139],[.024,.166],[.113,.19],[.229,.222],[.332,.214],[.411,.168],[.455,.113],[.519,.094],[.543,.121],[.573,.12],[.578,.081],[.509,.079],[.456,.001]].map(([h,w])=>[y+h*s,w*s,w*s,z,x])
 b.form(color,rows,n)
 b.bar(0x572517,[x,y+.528*s,z],[x,y+.535*s,z],.077*s,.078*s,n)
 for(let h of [.559,.46])b.ring(paint?lapis:0xee934c,x,y+h*s,z,.109*s,.013*s,[PI/2,0,0],n)
 b.tube(color,[[x+.105*s,y+.501*s,z],[x+.233*s,y+.451*s,z],[x+.24*s,y+.331*s,z],[x+.179*s,y+.28*s,z]],.028*s,7,isDetailed()?14:7)
 if(paint){
   b.form(cream,[[y+.157*s,.211*s,.211*s,z,x],[y+.242*s,.231*s,.231*s,z,x],[y+.336*s,.221*s,.221*s,z,x]],n)
   for(let [h,w] of [[.167,.21],[.339,.215]])b.ring(lapis,x,y+h*s,z,w*s,.012*s,[PI/2,0,0],n)
   if(isDetailed())for(let j=0;j<16;j++){
     const a=j*PI/8
     b.ball(lapis,x+.229*s*sin(a),y+.246*s,z+.229*s*cos(a),.022*s,.061*s,.012*s,[0,a,j%2?.587:-.587],8)
   }
 }
}
export function basket(b,x,y,z,r,h,handle=false){
 const fine=isDetailed()
 b.form(0x88451e,[[y,.015],[y+.004,.731],[y+.072*h,.771],[y+.95*h,.986],[y+h,.957],[y+h*.82,.899],[y+h*.28,.677],[y+h*.27,0]].map(([v,w])=>[v,w*r,w*r,z,x]),fine?32:12)
 const n=fine?22:12
 for(let i=0;i<n;i++){
    const a=i*TAU/n
    b.bar(i%2?0xed9b38:0xd77820,[x+.765*r*cos(a),y+.042*h,z+.765*r*sin(a)],[x+r*cos(a),y+.99*h,z+r*sin(a)],r*.039,r*.033,5)
 }
 const count=fine?6:3
 for(let j=0;j<count;j++){
   const l=(j+.65)/count,w=r*(.79+.226*l)
   if(fine){
     const path=[]
     for(let i=0;i<=n;i++){
       const a=i*TAU/n,d=w*(1+((j+i)%2?.047:-.031))
       path.push([x+d*cos(a),y+h*l,z+d*sin(a)])
     }
     b.tube(j%2?0xe78c28:0xffb643,path,.078*h,5,n*2)
   }else b.ring(j%2?0xec9027:0xf8b644,x,y+h*l,z,w,.085*h,[PI/2,0,0],12)
 }
 b.ring(0xffc056,x,y+h,z,r,.057*r,[PI/2,0,0],fine?32:14)
 if(handle){
   const pts=[]
   for(let j=0;j<=10;j++){
     const a=j*PI/10
     pts.push([x+.97*r*cos(a),y+h*.86+r*1.17*sin(a),z])
   }
   b.tube(0xd67e27,pts,r*.073,8,fine?22:12)
 }
}

// A fabric grid with tailored hems. Colour stripes and the cloth share the
// same draping surface, so the trim never detaches in a fold.
export function cloth(b,cols,rows,point,color){
 const g=new T.PlaneGeometry(1,1,cols,rows)
 const p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++)p.setXYZ(i,...point(uv.getX(i),1-uv.getY(i)))
 g.computeVertexNormals()
 const first=b.p.length
 b.put(g,0xffffff,0,0,0)
 const tint=new T.Color()
 for(let i=0;i<p.count;i++){
   const u=uv.getX(i),v=1-uv.getY(i)
   const light=.96+.098*g.attributes.normal.getY(i)
   tint.set(color(u,v)).multiplyScalar(light).toArray(b.c,first+i*3)
 }
}
export const fabric=solid.clone()
fabric.side=T.DoubleSide;fabric.specular.set(0x181207);fabric.shininess=6
export function sprout(b,r,x,y,z,s=1,n=7){
 for(let i=0;i<n;i++){
   const a=i*TAU/n
   b.leaf([0x428235,0x81ad24,0xadc327,0x52882c][i%4],x,y,z,s*r(.079,.183),s*r(.143,.336),[r(-1.07,1.07),a,r(-1.544,1.464)],.14)
 }
}
export function blossom(b,r,x,y,z,s,col){
 const kind=col===0xffeecc||col===0xfff1c7?'white':((col>>8)&255)>144?'gold':'red'
 wildflower(b,r,x,y,z,s*.809,kind,false)
}
