import * as T from 'three'
import {Batch,PI,TAU,sin,cos,node,random,satin,bright,clamp} from './shape.js'
import {Timber,oak,carob,pine,cedar,lapis,twine,linen,iron,gold,sides,vessel,cloth,fabric,basket,sprout,blossom} from './craft.js'
import {Masonry,archPath,cut,dressed,stoneMat,voussoirs,pick} from './masonry.js'
import {door} from './cottage.js'
import {sparkle,makeCoin} from './coin.js'
import {contacts} from './sunlight.js'
import {roomTaken,stations} from '../adventure.js'

// A walkable cutaway. The outside camera and the interior share the player's
// skeleton, carried items and real-world floor height.
function windowSeat(root,r,stones,wood,props,bg){
 const x=.03,z=-2.06,top=2.51,rad=.887
 const glass=new T.ShapeGeometry(archPath(x,1.257,top,rad),29)
 const {position,uv}=glass.attributes
 for(let k=0;k<position.count;k++)uv.setXY(k,.52+position.getX(k)*.17,.314+(position.getY(k)-1.24)*.266)
 const sky=new T.Mesh(glass,new T.MeshBasicMaterial({map:bg}))
 sky.position.z=z;root.add(sky)
 voussoirs(stones,r,x,top,z-.096,rad,.23,.299,11)
 for(let side of sides){
   for(let j=0;j<3;j++)stones.block(r,pick(r,dressed),x+side*(rad+.11),1.366+.451*j,z+.028,.246,.463,.287,.054)
   wood.box(carob,x+side*(rad-.002),1.836,z+.093,.053,1.369,.11)
   wood.box(pine,x+side*1.254,2.051,z+.104,.124,1.721,.098)
 }
 props.tube(oak,Array.from({length:17},(_,i)=>[x+rad*cos(i*PI/16),top+rad*sin(i*PI/16),z+.049]),.041,7,26)
 stones.block(r,0xffd790,x,1.206,z+.113,2.51,.167,.616,.047)
 const drapes=new Batch()
 wood.box(oak,x,3.55,z+.286,2.99,.067,.074,.028)
 for(const sign of sides){
    const drop=(u,v)=>{
       const t=Math.exp(-((v-.643)**2)/.022)
       return [x+sign*(.618+.29*t+u*(.693-.334*t)+.076*v),3.568-2.29*v+.046*sin(12*u)*v,z+.331+.063*sin(u*23+.396*v)*(.93-.662*t)]
    }
    cloth(drapes,24,45,drop,(u,v)=>v>.862&&v<.912||v>.935&&v<.966||u<.057?lapis:v>.614&&v<.688?gold:0xffedbf)
    for(let j=0;j<9;j++){
       const a=drop(j/8,1)
       props.bar(twine,a,[a[0]+sign*.016,a[1]-.114,a[2]],.013,.009,5)
    }
 }
 drapes.mesh(root,fabric)
 for(let k of [-1,1]){
   let ox=x+k*.548
   vessel(props,k>0?0xb54a1c:0xe2932d,ox,1.292,z+.291,.722,k<0)
   for(let j=0;j<7;j++){
      const dx=r(-.165,.165)
      sprout(props,r,ox+dx*.4,1.646,z+.273,.91,4)
      if(j%3===0)blossom(props,r,ox+dx,1.682,z+.329,.876,j===3?0xfbc827:0xf32e1b)
   }
 }
}
function wovenRug(root,props,r){
 const clothwork=new Batch()
 cloth(clothwork,150,44,(u,v)=>[(u-.5)*7.16,.017+.003*cos(u*24)*cos(v*17),.11+(v-.5)*2.536],(u,v)=>{
   const dx=Math.min(u,1-u)*2.83,dy=Math.min(v,1-v),b=Math.min(dx,dy)
   if(b<.026)return 0x862e21
   if(b<.056||b>.115&&b<.166)return 0xffc26b
   if(b<.126)return 0xae301a
   const d=Math.abs(u*10%1-.5)+Math.abs(v-.5)*1.43
   if(d<.109)return 0xfead37
   if(d<.239)return linen
   if(d<.323)return 0x1e4f80
   return 0xb44523
 })
 for(let sign of sides)for(let j=-18;j<=18;j++){
    props.bar(linen,[3.535*sign,.021,.101+j*.067],[sign*r(3.69,3.812),.021,.103+j*.067+r(-.02,.02)],.019,.016,5)
 }
 clothwork.mesh(root,fabric,false)
}
function lamp(parent,props,x,y,z){
 const glass=new Batch()
 for(let i=0;i<8;i++)props.ring(iron,x,y+.109*i+.418,z,.065,.013,[0,i%2*PI/2,0],8)
 props.form(iron,[[.231,.224],[.313,.18],[.396,.077],[.408,0]].map(([h,w])=>[h+y,w,w,z,x]),8)
 props.form(iron,[[-.304,.083],[-.22,.205],[-.196,.214]].map(([h,w])=>[h+y,w,w,z,x]),8)
 for(let i=0;i<6;i++){
   const dx=sin(i*PI/3)*.193,dz=cos(i*PI/3)*.193
   props.bar(iron,[x+dx,y-.222,z+dz],[x+dx,y+.246,z+dz],.016,.014,5)
 }
 for(let h of [.215,-.191])props.ring(gold,x,y+h,z,.199,.017,[PI/2,0,0],12)
 glass.bar(0xffdc67,[x,y-.211,z],[x,y+.222,z],.177,.193,12)
 glass.mesh(parent,bright,false)
 const glow=new T.PointLight(0xff8a1a,2.15,4.37,1.54)
 glow.position.set(x,y,z+.121);parent.add(glow)
 return glow
}

function cupboards(r,wood,props){
 // An open shelf stacked with glazed jars and bowls.
 for(let j=0;j<2;j++){
   const y=2.541+j*.83,x=2.9+.164*j
   wood.box(oak,x,y,-1.796,2.396,.127,.56,.036)
   for(let side of sides)wood.beam(cedar,[x+side*.92,y-.338,-2.024],[x+side*.92,y-.042,-1.621],.083)
   for(let k=0;k<5;k++){
     const xx=x+(k-2)*.442
     if(k===1+j){
       for(let n=0;n<4;n++){
         let base=y+.062+n*.071
         props.form(n%2?lapis:linen,[[base,.132,.132,-1.763,xx],[base+.097,.226,.226,-1.763,xx],[base+.106,.197,.197,-1.763,xx],[base+.019,0,0,-1.763,xx]],16)
       }
     }else vessel(props,[0xc05a21,0xcf822b,0x168389,0xeb9143,0x9e421b][k],xx,y+.057,-1.778,r(.55,.942),k%2!==j)
   }
 }
 const x=stations.shelf[0]
 wood.box(carob,x,.765,-1.161,2.383,.186,.90,.044)
 for(let j=0;j<4;j++)wood.box(pine,x,.887,-1.556+j*.265,2.476,.118,.253,.028)
 for(let i of sides)for(let j of sides){
   const xx=x+i*.947,z=-1.18+.322*j
   wood.box(cedar,xx,.343,z,.173,.823,.175,.042)
   wood.box(oak,xx,.116,z,.23,.23,.233,.046)
   wood.box(pine,xx,.58,z,.194,.099,.182)
 }
 basket(props,x+.791,.951,-1.198,.293,.199)
 for(let j=0;j<5;j++){
   const a=j*TAU/5
   props.ball(j%2?0xffad16:0xae1923,x+.791+.129*cos(a),1.143+r(-.014,.062),-1.188+.125*sin(a),.115,.118,.119)
 }
 vessel(props,0xa6421c,x-.865,0,-1.103,.84,false)
}


export function cottageInterior(parent,bg){
 const root=node(parent),r=random(6523),stones=new Masonry(),wood=new Timber(),props=new Batch()
 const x=stations.exit[0]
 // Beyond the posts the side wings fill wide screens without hard cutoffs.
 stones.box(0x975733,0,2.29,-2.57,24.33,7,.649)
 for(let i=0;i<9;i++){
   for(let u=-9.12-.72*(i%2);u<9;){
      const w=r(.982,1.852)
      stones.block(r,pick(r,[0xd9ae79,0xe8be8b,0xf9d19a,0xedc896,0xe8bc86,0xf8d39d]),u+w*.5,.31+i*.619,-2.266,w+.009,.624,.287,.058)
      u+=w
   }
 }
 for(let row=0;row<7;row++)for(let i=-8;i<9;i++){
    const shade=pick(r,[0xe8b571,0xf2c582,0xd79d61,0xe7b470])
    stones.block(r,shade,1.213*(i+.5*(row%2)),-.109,-1.773+.719*row,1.216,.211,.73,.026)
 }
 stones.box(0x66311c,0,-.93,0,21,1.526,5.69)
 for(const k of sides){
    for(let j=0;j<4;j++){
       const y=.219+j*.48
       stones.block(r,pick(r,dressed),x+k*.812,y,-1.969,.332,.485,.397,.041)
    }
    wood.box(carob,k*4.743,1.949,-1.663,.376,4.793,.413,.043)
    wood.box(cedar,k*4.743,3.958,-1.638,.543,.408,.526,.056)
    wood.beam(oak,[4.698*k,2.947,-1.633],[3.449*k,4.222,-1.603],.182)
    for(let j=0;j<5;j++){
       const xx=(5.27+.742*j)*k,y=.222+j*.087
       wood.box(j%2?0x88421f:0xae5725,xx,y,-1.23,.687,2*y,.757,.031)
       vessel(props,0xbd6336,xx,y*2,-1.16,1.51,j%2===0)
    }
 }
 wood.box(carob,0,4.334,-1.51,20,.397,.636,.055)
 wood.box(oak,0,4.138,-1.26,20,.148,.161,.034)
 for(let j=-8;j<=8;j++)wood.box(j%2?cedar:oak,j*1.077,4.576,-1.789,.215,.279,3.17,.045)
 voussoirs(stones,r,x,1.754,-2.137,.67,.323,.366,11)
 cut(props,0x452116,archPath(x,0,1.758,.682),-2.106,.188,.01)
 const hinge=door(node(root,x+.5,-.201,-3.072))
 const lamps=[lamp(root,props,-3.995,3.051,-1.145),lamp(root,props,3.97,3.151,-1.091)]
 windowSeat(root,r,stones,wood,props,bg)
 cupboards(r,wood,props)
 wovenRug(root,props,r)
 // An olive in a painted amphora and baskets of fresh produce flank the rug.
 for(let side of sides){
    const xx=side*3.98
    vessel(props,side>0?0xf1993d:0xb45621,xx,.004,-1.305,1.513,true)
    for(let j=0;j<19;j++){
       const dx=r(-.513,.512),dy=r(1.045,1.861)
       const end=[xx+dx,dy,-1.248+r(-.231,.182)]
       props.bar(0x715221,[xx,.803,-1.314],end,.018,.013,5)
       sprout(props,r,...end,1.24,6)
       if(j%5===1)blossom(props,r,...end,1.027,j%2?0xfc5817:0xfadc1e)
    }
 }
 basket(props,-1.267,0,-1.16,.461,.41,true)
 for(let j=0;j<15;j++){
    const a=j*2.388
    props.ball(j%3?0xffac23:0xd63217,-1.27+.288*cos(a),r(.369,.529),-1.153+.276*sin(a),.132,.151,.133)
 }
 vessel(props,0xaa4b20,-.55,.01,-1.475,1.13)
 for(let i=0;i<8;i++)sprout(props,r,-.544,.579,-1.427,1.499,6)
 stones.mesh(root,stoneMat,false);wood.mesh(root);props.mesh(root)
 contacts(root,[[1.79,.012,-1.14,1.76,.783,.53],[-1.31,.018,-1.17,.79,.621,.43],[3.98,0,-1.291,.597,.689,.64],[-3.98,0,-1.291,.597,.689,.64]])
 const pickup=node(root,stations.shelf[0],.968,-.955),ceramics=new Batch()
 vessel(ceramics,0xe07322,0,0,0,1.39,true)
 const jug=ceramics.mesh(pickup,satin)
 const coins=makeCoin(pickup,true),star=sparkle(pickup)
 coins.pose('show',.5)
 function pose(g){
   const p=g.p,t=g.clock
   const taking=p.action==='pouch'||p.action==='jug'
   const q=taking?clamp(1-p.delay/p.duration):0
   pickup.visible=!roomTaken(g)
   jug.visible=g.room==='house'
   coins.root.visible=!jug.visible
   coins.spinning.rotation.y=.478*sin(2.3*t)
   pickup.rotation.y=.716+.237*cos(t*2.4)
   pickup.position.y=.964+.058*(1+sin(t*2.639))+.628*sin(PI*q)
   pickup.position.x=stations.shelf[0]*(1-q*q)+p.x*q*q
   pickup.position.z=-.966+q
   pickup.scale.setScalar(1-.96*q*q*q)
   star.position.set(-.419+.973*(t%1),.599+.166*cos(t*5.7),.297)
   star.scale.setScalar(.012+sin(PI*t)**4*.92)
   const open=p.action==='exit'?1-p.delay/p.duration:1-clamp((g.clock-g.arrived)*2.18)
   hinge.rotation.y=-1.47*open
   lamps.forEach((l,i)=>l.intensity=2.56+.18*sin(t*9+i)+.087*cos(t*18))
 }
 return {root,pose}
}
