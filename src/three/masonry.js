import * as T from 'three'
import {stoneShader,ashlar} from './limestone.js'
import {Batch,solid,PI,clamp,cos,sin} from './shape.js'
import {isDetailed} from './sculpt.js'

// Inset faces get a warm bounce from the ground. Slightly cooler shadows and
// fine flecks of mineral colour keep neighbouring limestone blocks distinct.
export const stoneMat=solid.clone()
stoneMat.shininess=4
stoneMat.specular.set(0x0d0906)
stoneMat.onBeforeCompile=stoneShader
export const stones=[0xd9ae82,0xf1cfa9,0xe8b97c,0xf3ce95,0xf9d49e,0xffdfad,0xe8c9a2,0xdeb782]
export const dressed=[0xffdea6,0xf6d5a6,0xf5cb94,0xfce2b9,0xfed8a2]
export function pick(r,list=stones){return list[Math.floor(r(0,list.length))]}
export class Masonry extends Batch{
 block(r,col,x,y,z,w,h,d,bevel=.05,tilt=0,style=''){
   ashlar(this,r,col,x,y,z,w,h,d,bevel,tilt,style)
 }
}

// A curved, bevelled extrusion facing forwards (+Z). All outline coordinates
// are in the XY plane. Profiles may be inset in a recess or hinged to a jamb.
export function cut(b,color,path,z,depth,edge=.012,segments){
 const shape=new T.ExtrudeGeometry(path,{
   steps:1,depth,bevelEnabled:edge>0,bevelSize:edge,bevelThickness:edge,
   bevelSegments:isDetailed()?(segments?2:3):1,curveSegments:segments||(isDetailed()?20:9)
 })
 b.put(shape,color,0,0,z,1,1,1,null,.07)
}

export function archPath(x,bottom,spring,r){
 const path=new T.Shape()
 path.moveTo(x-r,bottom);path.lineTo(x+r,bottom)
 path.lineTo(x+r,spring);path.absarc(x,spring,r,0,PI,false)
 path.lineTo(x-r,bottom);path.closePath()
 return path
}

export function voussoirs(b,r,x,y,z,radius,width,depth,count){
 for(let j=0;j<count;j++){
   const key=j===(count-1)*.5
   const a=PI*j/count+.015,aa=PI*(j+1)/count-.015
   const inside=radius-(key?.026:0),outside=radius+width+(key?.067:r(-.024,.017))
   const wedge=new T.Shape()
   wedge.moveTo(x+inside*cos(a),y+inside*sin(a))
   wedge.lineTo(x+outside*cos(a),y+outside*sin(a))
   wedge.absarc(x,y,outside,a,aa,false)
   wedge.lineTo(x+inside*cos(aa),y+inside*sin(aa))
   wedge.absarc(x,y,inside,aa,a,true)
   wedge.closePath()
   cut(b,key?0xffebbc:pick(r,dressed),wedge,z,depth+(key?.046:r(-.019,.019)),Math.min(.017,width*.08),isDetailed()?3:1)
 }
}
