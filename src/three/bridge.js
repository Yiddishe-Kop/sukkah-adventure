import {Batch,node,PI,TAU,cos,sin,clamp,random,solid,satin} from './shape.js'
import {Timber,sides,honey,oak,pine,cedar,bronze,iron,linen,lapis,twine,cream,gold,carob,rivet,bind,blossom} from './craft.js'
import {isDetailed} from './detail.js'
import {creeper} from './terrain.js'
import {pick} from './masonry.js'

const boards=[0xe4993b,0xdf852f,0xf2af4e,0xe29845,0xe09332,0xed9d4b]
function slats(parent,width,depth,count,r,ledge=false){
 const timber=new Timber(),fittings=new Batch(),fine=isDetailed()
 for(let j=0;j<count;j++){
   const x=width*((j+.5)/count-.5),d=depth+r(-.051,.043)
   const w=width/count-.008,h=r(.171,.215)
   const hue=pick(r,boards)
   timber.box(hue,x,-h*.5,0,w,h,d,.028,[.004*sin(x),r(-.018,.018),r(-.015,.019)])
   for(let side of sides){
      const y=-.105,z=(d/2+.002)*side
      fittings.bar(bronze,[x,-.019,side*(depth/2-.165)],[x,.007,side*(depth/2-.165)],.043,.039,9)
      fittings.ball(0xe5b370,x,.006,side*(depth/2-.165),.024,.009,.023,null,7)
      if(fine){
        for(let k=0;k<2;k++){
           const path=[]
           const ox=x+w*.081*sin(8*j)
           for(let i=0;i<=9;i++){
              const a=i/9*2.31+.271,l=w*(.109+.066*k)
              path.push([ox+l*cos(a),y+.068-.614*l*sin(a),z])
           }
           fittings.tube(0xbf762d,path,.007,4,10)
        }
      }
   }
 }
 for(const i of sides){
    const z=i*(depth*.5-.18)
    timber.box(oak,0,-.262,z,width-.025,.173,.185,.025)
    timber.box(cedar,0,-.186,z+i*.069,width-.061,.076,.088,.017)
    if(ledge){
       for(let j of sides){
          const x=(width/2-.334)*j
          timber.beam(oak,[x,-.514,z],[x-j*.488,-.236,z],.126,.102)
          timber.box(cedar,x,-.323,z+i*.055,.192,.486,.192,.022)
          bind(fittings,x,-.406,z+i*.055,.117,2)
          rivet(fittings,x,-.232,z+.156,.042)
       }
    }
 }
 timber.mesh(parent);fittings.mesh(parent)
}
function rail(parent,sign,w,r){
 const rope=new Batch(),fine=isDetailed()
 const z=1.037*sign
 const path=[]
 const point=u=>[w*(2*u-1),.579-.322*4*u*(1-u),z+sign*.053*sin(PI*u)]
 for(let j=0;j<=20;j++)path.push(point(j/20))
 rope.tube(0xbe712d,path,.043,8,fine?52:20)
 for(let j=0;j<3;j++){
    const n=fine?216:68,spiral=[]
    for(let i=0;i<=n;i++){
       const t=i/n,p=point(t),a=t*TAU*(fine?24:12)+j*TAU/3
       spiral.push([p[0],p[1]+.028*sin(a),p[2]+.028*cos(a)])
    }
    rope.tube(j===0?0xffda77:j===1?0xf4ac4b:0xd9862d,spiral,.025,fine?7:4,n)
 }
 for(let side of sides){
   const x=w*side
   rope.tube(0xe09741,[[x,.526,z],[x-.124*side,.484,z+.137],[x-.132*side,.351,z+.156],[x-.092*side,.238,z+.151]],.029,7,12)
   for(let i=-1;i<=1;i++)rope.bar(twine,[x-.092*side,.252,z+.151],[x-.094*side+i*.036,.163+r(-.033,.017),z+.146],.013,.009,5)
   rope.ball(0xe49740,x-.092*side,.241,z+.153,.036)
 }
 return rope.mesh(parent)
}
export function makeBridge(parent,width=4){
 const root=node(parent),r=random(123),swing=node(root),frame=new Timber(),wood=new Batch(),vine=new Batch(),fine=isDetailed()
 const w=width*.5-.173
 slats(swing,width,2.123,Math.round(width/.383),r)
 const rails=[]
 for(let side of sides){
   for(let end of sides){
     const x=w*end,z=side*1.037
     // Paired cedar piles with growth rings on the polished end grain.
     wood.bar(0x743717,[x,-1.103,z],[x,.839,z],.132,.116,fine?19:9)
     wood.bar(pine,[x,.836,z],[x,.879,z],.116,.103,16)
     wood.bar(0xf5bd65,[x,.873,z],[x,.889,z],.103,.092,16)
     for(let k=0;k<2;k++)wood.ring(0xc97932,x+.011,.888,z-.014,.031+k*.031,.006,[PI/2,0,0],fine?17:9)
     if(fine)for(let i=0;i<9;i++){
        const a=i*TAU/9
        const path=[]
        for(let j=0;j<5;j++){
           const d=a+.048*sin(.51*i+j*2.9)
           const h=.29*j-.514,rad=.125-h*.009
           path.push([x+rad*sin(d),h,z+rad*cos(d)])
        }
        wood.tube(i%2?0x9c5122:0xad6028,path,.009,5,9)
     }
     bind(wood,x,.573,z,.123,4)
     bind(wood,x,-.237,z,.134,3)
     frame.beam(cedar,[x,-.852,z*.827],[x-end*.766,-.27,z*.826],.147)
     frame.box(oak,x,-.777,z*.949,.214,.157,.255,.032)
     rivet(wood,x,-.768,z+.099,.052)
     if(side===1){
        creeper(vine,r,x-end*.206,-.19,1.092,end<0?.65:.492,.81)
        creeper(vine,r,x-end*.387,-.191,1.072,.269,.743)
     }
   }
   rails.push(rail(root,side,w,r))
 }
 frame.mesh(root);wood.mesh(root);vine.mesh(swing,solid,false)
 function pose(id,t){
    const a=TAU*t
    swing.rotation.x=.014*sin(a);swing.position.y=-.011*(1-cos(a))
    for(let i=0;i<2;i++){
      rails[i].position.y=.012*sin(a+.6*i);rails[i].position.z=.019*cos(a+.39*i)
    }
 }
 return {root,pose}
}
export function plank(parent,a,b,y,suspended=false){
 const g=node(parent,(a+b)*.5,y),r=random(Math.floor((a+4)*443)),w=b-a
 // The chest sits on the rear half of its platform, behind the running lane.
 const extra=a<72.5&&b>72.5?.878:0
 g.position.z-=extra*.5
 slats(g,w,1.41+extra,Math.round(w/.385),r,!suspended)
 if(suspended)return g
 const leaves=new Batch()
 for(let sign of sides)creeper(leaves,r,(w*.5-.663)*sign,-.151,.711+extra*.5,r(.284,.614),.798)
 leaves.mesh(g,solid,false)
 return g
}
