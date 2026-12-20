import * as T from 'three'
import {Batch,node,PI,TAU,sin,cos,max,bright} from './shape.js'

const metal=new T.MeshPhongMaterial({vertexColors:true,specular:0xe7972f,shininess:31})
// Warm fill inside the die, narrow reflected highlights on polished bevels.
// Local coordinates keep the light sweep continuous on instanced coins.
metal.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 mint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmint=position;')
 shader.fragmentShader='varying vec3 mint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float spin=sign(mint.z)*normal.x;
   float line=abs(1.24*mint.x-.73*mint.y+spin*.62-.119);
   float gloss=1.-smoothstep(.003,.081,line);
   float glow=pow(1.-abs(normal.z),2.);
   float emboss=smoothstep(.069,.097,abs(mint.z));
   outgoingLight=outgoingLight*.82+diffuseColor.rgb*(.26+mint.y*.81+emboss*.23)
      +vec3(1.,.73,.18)*(.22*gloss+.086*glow);
   #include <opaque_fragment>
 `)
}
export function sparkle(parent){
 const b=new Batch()
 for(let j=0;j<4;j++){
   const a=j*PI*.5
   for(const side of [1,-1]){
     const vertices=[[0,0,side*.025],[.027,-.027,0],[.132,0,0],[.027,.027,0]]
     const start=b.p.length/3
     for(const [x,y,z] of vertices){
       b.p.push(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z)
       b.n.push(0,0,side);b.c.push(1,1,.73)
     }
     const indices=[0,1,2,0,2,3].map(i=>start+i)
     b.i.push(...(side===1?indices:indices.reverse()))
   }
 }
 return b.mesh(parent,bright,false,false)
}

function menorah(b,side,small){
 const detail=small?5:14,base=0x953608,relief=0xffcf36,tip=0xffe783
 // Three pairs of branches spring from one shaft. Their seven cups are
 // level. The dark lower relief gives the raised gold a legible edge.
 for(const under of [true,false]){
   const z=side*(under?.063:.078)
   const col=under?base:relief,w=under?.022:small?.016:.014
   const offset=under?-.004:0
   for(let k=1;k<=3;k++){
     const r=k*.0615,points=[]
     for(let i=0;i<=12;i++){
       const a=(i/12-.5)*PI
       points.push([r*sin(a),.082+offset-r*cos(a),z])
     }
     b.tube(col,points,w,detail,small?10:32)
   }
   b.bar(col,[0,-.157,z],[0,.119,z],w*1.18,w*1.15,detail)
   for(let i=-3;i<=3;i++){
     const x=.0615*i
     b.bar(col,[x,.077+offset,z],[x,.117+offset,z],w,under?.029:w*1.51,detail)
     if(!under&&!small)b.bar(tip,[x,.115,z],[x,.125,z],.025,.024,detail)
   }
   b.bar(col,[0,-.187+offset,z],[0,-.138+offset,z],.036,.021,detail)
   b.bar(col,[-.092,-.186+offset,z],[.092,-.186+offset,z],w*1.19,w*1.19,detail)
   b.bar(col,[-.062,-.153+offset,z],[.062,-.153+offset,z],w,w,detail)
   if(!small){
     for(let i of [-1,1])for(let k of [.062,.092])b.ball(under?base:tip,i*k,(k>.08?-.186:-.153)+offset,z,w,k>.08?w*1.22:w,w)
   }
   if(!under&&!small){
     for(let i of [-1,0,1])b.ball(tip,0,.0615*i-.04,z+.006*side,.021,.022,.022)
   }
 }
}
export function makeCoin(parent,small=false){
 const root=node(parent),spinning=node(root,0,.39,0),b=new Batch()
 const n=small?24:96
 b.bar(0xe68204,[0,0,-.043],[0,0,.043],.317,.317,n)
 if(!small)for(let i=0;i<72;i++){
   const a=TAU*i/72
   b.box(0xffb419,.317*sin(a),.317*cos(a),0,.013,.012,.068,.004,[0,0,-a])
 }
 for(let s of [-1,1]){
   b.bar(0xe98405,[0,0,.041*s],[0,0,.059*s],.294,.283,n)
   b.ring(0xffc019,0,0,.04*s,.298,.027,null,n)
   if(!small){
     b.ring(0xffe774,0,0,.06*s,.304,.006,null,n)
     b.ring(0xba5203,0,0,.059*s,.248,.009,null,n)
     for(let i=0;i<48;i++){
       const a=TAU*i/48
       b.ball(0xffde57,.264*sin(a),.264*cos(a),.061*s,.0086,.0086,.007,null,8)
     }
   }
   b.ring(0xffbc16,0,0,.063*s,.241,.007,null,n)
   const start=b.p.length
   menorah(b,s,small)
   for(let i=start;i<b.p.length;i+=3){b.p[i]*=.944;b.p[i+1]=b.p[i+1]*.944+.022}
 }
 b.mesh(spinning,metal,false,false)
 const star=sparkle(spinning)
 star.rotation.z=.25
 star.position.set(.228,.207,.107)
 const pose=(id,t)=>{
   const collect=id==='collect',turn=id==='show'?0:TAU*t*(collect?3:1)
   spinning.rotation.y=turn
   spinning.position.y=.407+(collect?.68*t:.045*sin(TAU*t))
   spinning.scale.setScalar(collect?max(.001,1-t*t):1)
   star.scale.setScalar(.001+(id==='show'?sin(t*PI)**6:max(0,cos(turn))**12))
   star.rotation.z=.25+.32*sin(t*TAU)
 }
 return {root,pose,spinning,star}
}
