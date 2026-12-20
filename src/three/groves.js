import {Batch,PI,TAU,sin,cos,random,node,satin,leaves,solid} from './shape.js'
import {palm} from './palm.js'
import {isDetailed} from './detail.js'
import {sides,Timber,bind,sprout} from './craft.js'
import {pick} from './masonry.js'
import {grapeShape} from './foliage.js'
import {blades,flowerHead} from './flowers.js'
import {rock} from './river.js'
import {makeTree} from './orchard.js'
import {wheat} from './field.js'

export function datePalm(parent,seed=909){
 const root=node(parent),r=random(seed),wood=new Batch(),leaf=new Batch(),fruits=new Batch()
 const h=r(3.42,4.12),bend=r(-.513,.493),fine=isDetailed()
 const trunk=t=>[bend*t*t-.27*sin(PI*t),h*t,.157*sin(PI*t)]
 const crown=node(root,...trunk(1))
 const n=18
 for(let j=0;j<n;j++){
    const a=j/n,d=.17+.078*(1-a)+.057*sin(a*2*PI+.75)**4
    const [x,y,z]=trunk(a),tip=trunk((j+1.08)/n)
    wood.bar([0x8f4d22,0xab5a2b,0xb06830,0xa45521][j%4],[x,y-.025,z],tip,d*.86,d,12)
    for(let k=0;k<7;k++){
       const t=TAU*k/7+.45*j
       wood.ball(k%3?0xbb6a2d:0xda8a48,x+sin(t)*d*.832,y+.118,z+cos(t)*d*.827,.099,.129,.078,[.39,t,.557],fine?13:7,.21)
    }
 }
 for(let j=0;j<6;j++){
   const t=TAU*j/6
   wood.ball(0x8a461c,.171*sin(t),.026,.19*cos(t),.139,.129,.273,[.26,t,0])
   sprout(wood,r,r(-.622,.622),.012,r(.22,.73),1.387,7)
 }
 for(let j=0;j<19;j++){
   const a=j*2.4,x=sin(a),z=cos(a),u=j/19
   const l=r(1.834,2.466)*(1-.615*u*u),v=-1.253+2.98*u
   const path=[[0,-.044,0],[x*l*.277,.472+v*.205,z*l*.277],[x*l*.704,.622+v*.622,z*l*.704],[x*l,v,z*l]]
   palm(leaf,r,path,.281+.173*(1-u),Math.round(u*3),fine?17:10,[z,0,-x],.137)
 }
 for(let j=0;j<6;j++){
   const a=TAU*j/6+.193,x=sin(a),z=cos(a)
   fruits.tube(0xab6a15,[[0,.071,0],[x*.394,.216,z*.394],[x*.584,-.267,z*.584]],.033)
   for(let k=0;k<16;k++){
      const t=k/16,w=.171*(1-.631*t)
      fruits.ball(pick(r,[0xe46112,0xb5370d,0xff9416,0x932618]),x*.584+w*sin(k*2.4),-.242-t*.473,z*.584+w*cos(k*2.4),.074,.116,.071,[.143,k*.293,.291],fine?13:7)
   }
 }
 wood.mesh(root,solid)
 const fan=leaf.mesh(crown,leaves),bunch=fruits.mesh(crown,satin)
 function pose(id,t){
   const a=TAU*t,k=id==='wind'?2.57:1
   fan.rotation.z=.019*k*sin(a)
   fan.rotation.y=.032*k*cos(a)
   bunch.rotation.z=.095*k*sin(a+.621)
 }
 return {root,pose}
}

export function willow(parent,seed=812){
 const root=node(parent),f=new Batch(),b=new Batch(),r=random(seed)
 const trunk=[[0,0,0],[.143,1,0],[-.187,2,.109],[.053,2.89,.153]]
 b.tube(0x76451e,trunk,t=>.294-.162*t,13)
 const group=node(root,0,2.35,0)
 const palette=[0x86b425,0x4d8c2f,0x9dc92e,0x70ae43,0x477427,0xb3d829]
 const fine=isDetailed()
 for(let j=0;j<11;j++){
   const a=j*2.4,x=sin(a),z=cos(a),w=r(1.12,1.91)
   const h=r(.72,1.29)
   b.tube(0x956134,[[0,1.182,0],[x*.356,2.3,z*.356],[x*.59*w,2.895+h*.335,z*w*.59],[x*w,2.38+h,z*w]],t=>.129-.097*t,7,7)
   const cx=x*w*.684,cz=z*w*.692
   f.ball(pick(r,palette.slice(1,2)),cx,h+.048,cz,.61,.291,.623,[.14,a,.12],11,.28)
   // Shingled, arching sprays along each shoulder, with shorter lances
   // where the crown curls into the hanging branchlets.
   for(let u=0;u<(fine?67:38);u++){
      const b=u*2.4,v=(u+.5)/(fine?67:38),k=Math.sqrt(v)
      const y=h+.394-.286*v
      const color=v>.64?pick(r,palette.slice(1,5)):pick(r,[0x92bd22,0xbadc38,0x82b232,0xaac638])
      f.leaf(color,cx+cos(b)*k*.627,y,cz+sin(b)*k*.628,r(.129,.211),r(.382,.685),[1.195+v*1.134,PI/2-b,r(-.22,.22)],.24)
   }
   for(let k=0;k<7;k++){
      const dir=a+(k-3)*.198
      const rad=w*r(.833,1.152),s=sin(dir)*rad,d=cos(dir)*rad
      const l=r(1.27,2.95)
      const color=palette[(k+2*j)%6]
      const point=t=>[s*(.951+.157*sin(t*2))+.054*cos(t*6+a),h+.329-l*t,d*(.978+.151*sin(t*2))]
      f.tube(0x588628,[point(0),point(.35),point(.69),point(1)],.016,4,5)
      for(let i=0,n=fine?16:10;i<n;i++){
         const t=i/n,sz=.442*(1-.438*t)
         f.leaf(i%3?color:pick(r,palette),...point(t),sz*.314,sz,[PI+.187*sin(i),dir,.482*(i%2?-1:1)],.179)
      }
   }
 }
 for(let j=0;j<7;j++){
    const a=j*2.4
    b.tube(0x814724,[[0,.513,0],[.283*sin(a),.182,.283*cos(a)],[.785*sin(a),-.009,.785*cos(a)]],t=>.146-.118*t,7,5)
 }
 b.mesh(root)
 f.mesh(group,leaves)
 return {root,pose(id,t){
    const k=id==='wind'?2.34:1
    group.rotation.z=.041*k*sin(TAU*t);group.rotation.x=.033*k*sin(TAU*t+.57)
 }}
}
export function arbor(parent,seed=278){
 const root=node(parent),posts=new Timber(),b=new Batch(),bunch=new Batch(),r=random(seed)
 for(const i of sides){
   posts.box(0x8e4623,1.96*i,1.37,0,.213,2.857,.229)
   posts.beam(0xb96222,[1.96*i,1.982,0],[1.27*i,2.639,0],.133)
   bind(b,1.96*i,2.351,0,.154)
   b.tube(0x63301d,[[1.86*i,0,.124],[1.814*i,1.12,.059],[1.94*i,1.7,-.126],[1.82*i,2.48,.013],[1.27*i,2.735,.018],[.41*i,2.679,.066]],t=>.074-.058*t)
 }
 posts.box(0xb97033,0,2.674,0,4.74,.218,.26)
 for(let j=0;j<11;j++)posts.box(0xca7232,(j-5)*.42,2.781,-.064,.164,.148,1.696)
 const leavesBatch=new Batch()
 for(let j=0;j<192;j++){
   const x=r(-2.27,2.27),z=r(-.914,.914),y=2.93+.114*cos(x*3)-.254*z*z
   const s=r(.221,.489)
   leavesBatch.put(grapeShape(j%3-1,isDetailed()?1:0),pick(r,[0x84ac19,0x4f7d19,0x4e8711,0xb6c722,0x9ec318]),x,y,z,s,s,s,[r(.251,1.63),r(-.47,.576),r(-PI,PI)],.155)
 }
 for(let j=-4;j<=4;j++){
    const x=.47*j+r(-.077,.069),z=r(.324,.753),l=r(.53,.97)
    bunch.tube(0x58892d,[[x+.056,2.79,z],[x,2.49,z],[x+.087,2.233,z]],.028)
    for(let k=0;k<23;k++){
       const t=k/23,a=2.4*k,w=.163*(1-.869*t)
       bunch.ball(pick(r,[0x6a2881,0x9841a6,0x643087,0x852487]),x+w*sin(a),2.581-l*t,z+w*cos(a),.088,.103,.087,null,8)
    }
 }
 posts.mesh(root);b.mesh(root)
 const vine=leavesBatch.mesh(root,leaves),grapes=bunch.mesh(root,satin)
 return {root,pose(id,t){
    grapes.rotation.z=.013*sin(TAU*t);vine.rotation.x=.014*cos(TAU*t)
 }}
}

function undergrowth(parent,kind,seed){
 const root=node(parent),b=new Batch(),stones=new Batch(),r=random(seed)
 const thorn=kind==='thorn'
 if(kind==='rock'){
   for(let j=0;j<12;j++){
     const x=r(-1.43,1.46),s=r(.421,.981)
     rock(stones,r,x,.163,r(-.93,.4),s,s*1.473,s,pick(r,[0xc87839,0xf6b868,0xd99343]))
   }
 }
 if(thorn){
   // A contrast of plum berries, pointy pale tips and warm leaves.
   for(let j=-4;j<=4;j++){
     const x=.124*j
     b.leaf(j%2?0x881743:0xbb264e,x,.021,.043,.221,.49,[.04,.027,-j*.261],.168)
     b.bar(0xffe399,[x,.143,.061],[x*1.46,.655-.028*Math.abs(j),.06],.072,.008,9)
     b.ball(j%2?0xe93022:0xb51232,x,.18,.122,.111,.129,.122)
   }
 }else if(kind==='myrtle'){
   for(let i=-9;i<=9;i++){
      const x=i*.127,z=r(-.512,.513),h=r(.721,1.64)
      b.bar(0x3e591b,[x,0,z],[x*1.324,h,z],.023,.012,5)
      for(let j=0;j<9;j++){
        const t=j/9
        for(let a of sides){
           b.leaf(pick(r,[0x18633c,0x46931e,0x709c26,0x2d7936]),x*(1+.311*t),t*h,z,.193,.373,[.176,.322*a,a*.7-i*.056],.146)
           if(r()>.791)flowerHead(b,r,x*(1+.32*t),h*t,z+.137,.058,'white',.18,.24)
        }
      }
   }
 }else{
   for(let j=0;j<38;j++){
     const x=r(-1.3,1.31),z=r(-.513,.48),h=r(.63,1.68)
     const tip=[x*1.193,h,z]
     b.bar(0x81a52c,[x,-.14,z],tip,.036,.021,6)
     if(j%3===1)b.bar(0xb36222,tip,[tip[0]+x*.069,h+.361,z],.063,.046,8)
     b.leaf(pick(r,[0x699a23,0x94bd3a,0x487d22]),x,0,z,.121,h*.958,[.06,.132,r(-.71,.71)],.132)
   }
 }
 stones.mesh(root);b.mesh(root,leaves)
 return {root,pose(_,t){root.rotation.z=thorn?0:.025*sin(t*TAU)}}
}
export function grove(parent,kind,seed){
 switch(kind){
   case 'palm':return datePalm(parent,seed)
   case 'willow':return willow(parent,seed)
   case 'arbor':return arbor(parent,seed)
   case 'tree':case 'citrus':case 'olive':return makeTree(parent,kind==='citrus',seed)
   case 'grain':{
     const row=wheat(parent)
     return {root:row,pose(_,t){row.rotation.x=.126*cos(t*TAU)}}
   }
   default:return undergrowth(parent,kind,seed)
 }
}
