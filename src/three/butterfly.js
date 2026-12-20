import * as T from 'three'
import {Batch,PI,TAU,cos,sin,clamp,node,satin} from './shape.js'
import {isDetailed} from './detail.js'
import {decorations,steppingStone} from '../secrets.js'

// A domed, scalloped wing with a dark hem. The blue grades into cyan
// towards the tips. Both faces share the eyespots when the wings close.
const shapes=new Map()
function wing(upper){
 const key=upper+'-'+isDetailed()
 if(shapes.has(key))return shapes.get(key)
 const g=new T.SphereGeometry(1,isDetailed()?44:15,isDetailed()?30:11)
 const {position:p}=g.attributes
 const tint=[]
 const dark=new T.Color(0x142349),blue=new T.Color(upper?0x0e79f8:0x0d4fe5)
 const edge=new T.Color(upper?0x31eeff:0x19ceec),gold=new T.Color(0xffb526)
 const col=new T.Color()
 for(let k=0;k<p.count;k++){
    const u=p.getX(k),v=p.getY(k),w=p.getZ(k)
    const t=(1+u)/2,a=Math.atan2(v,u)
    const rim=Math.hypot(u,v)
    const flute=.024*cos(8*a)*rim**4
    const x=.024+t*(upper?.527:.421)+flute
    const width=upper?.232:.206
    const y=(upper?.021+.304*t:-.052-.176*t)+v*width*(.737+.476*t)+flute*v
    const z=.036*w+.047*sin(PI*t)-.095*t*t+.029*v*t
    p.setXYZ(k,x,y,z)
    const radial=Math.atan2(v,t*2)
    const vein=Math.max(0,cos(radial*18.6+.681*rim))**19
    col.copy(blue).lerp(edge,clamp(t+.22*v))
    col.multiplyScalar(.685+.33*Math.abs(w)-.26*vein)
    col.lerp(dark,clamp((rim-.721+.044*cos(a*7))/.146))
    if(!upper)col.lerp(gold,clamp(1-Math.abs(rim-.763)*19)*t)
    tint.push(col.r,col.g,col.b)
 }
 g.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
 g.computeVertexNormals();shapes.set(key,g)
 return g
}
export function makeButterfly(parent){
 const root=node(parent),body=node(root),b=new Batch(),parts=[]
 b.ball(0x17183a,0,-.063,0,.057,.226,.06,null,11)
 b.ball(0x35346f,0,.081,.007,.068,.127,.065,null,10)
 b.ball(0x222443,0,.186,0,.082,.095,.083,null,14)
 for(const i of [-1,1]){
   b.tube(0x182032,[[0,.214,0],[i*.043,.327,.023],[i*.113,.399,.038]],.011,5,5)
   b.ball(0xffc935,i*.113,.399,.038,.022,.029,.023,null,8)
   b.ball(0x101126,i*.038,.203,.063,.031,.039,.021,null,8)
   b.ball(0xfffbe6,i*.042,.219,.082,.01,.012,.009,null,7)
   const hinge=node(body),w=new Batch()
   w.put(wing(true),0xffffff,0,0,0)
   w.put(wing(false),0xffffff,0,0,-.018)
   // Pearly dots follow the arc close to the outer edge.
   for(const j of [0,1,2])for(const side of [-1,1]){
     const t=.948-.084*j,z=.047*sin(PI*t)-.095*t*t
     const x=.024+.527*t,y=.021+.304*t+[.027,.105,.167][j]
     w.ball(0xfffbdb,x,y,z+side*.025,.028,.026,.014,null,7)
     if(j===0){
       w.ball(0x162449,.322,-.251,-.027+side*.036,.06,.066,.019,null,8)
       w.ball(0x67e8ff,.332,-.257,-.027+side*.052,.028,.031,.014,null,7)
     }
   }
   const item=w.mesh(hinge,satin,false,false)
   item.scale.x=i
   parts.push(hinge)
 }
 b.mesh(body,satin,false)
 function pose(id,t){
   const a=t*TAU,rest=id==='perch',soar=id==='glide'
   const flap=rest?1.12+.156*sin(a):soar?.41+.125*cos(a):.382+.758*sin(9*a)
   parts[0].rotation.y=flap;parts[1].rotation.y=-flap
   body.position.y=rest?.311:.486+.071*sin(a*2)+.021*sin(a*9)
   body.rotation.set(rest?-.23:-.249+.144*cos(a*3),soar?.42*sin(a):.18*cos(a),rest?-.28:.213*sin(a))
 }
 pose('flutter',0)
 return {root,pose}
}

export function gardenVisitors(scene){
 const spots=[[8.64,3.438,-.617],[(steppingStone[0]+steppingStone[1])*.5+.37,-.736,.184],[118.49,5.937,-.348]]
 const group=decorations.map(({id},j)=>({id,actor:makeButterfly(scene),spot:spots[j]}))
 return function pose(g,cx){
   for(const [j,{id,actor,spot}] of group.entries()){
     const {root}=actor,age=g.clock-g.decorations[id]
     const home=age>=1.82
     const [x,y,z]=home?[.314+2.21*(j-1),j===1?4.257:2.636,-.19]:spot
     const t=g.clock/3.691+j*.63,a=t*TAU
     const arc=.5-.5*cos(a)
     root.visible=Math.abs(cx-x)<14
     if(!root.visible)continue
     let size=.6,dx=0,dy=0
     if(home){
        size=.552*clamp((age-1.82)/.63)
        dx=.537*sin(a);dy=.481*cos(a)
     }else if(age>=0){
        size*=clamp(1-age/1.396)
        dx=.659*sin(a);dy=1.4*age
     }else if(j===0){
        // The butterfly skips off the awning, then heads up and to the left.
        dx=-1.388*arc;dy=1.208*arc+.212*sin(3*a)
     }else if(j===1){
        dx=.45*sin(a);dy=.517*arc
     }else{
        dx=.782*sin(a);dy=.631*arc+.166*sin(3*a)
     }
     root.position.set(x+dx,y+dy,z+.15*cos(a))
     root.rotation.z=.376*cos(a)
     root.scale.setScalar(size)
     actor.pose('flutter',(g.clock*.592+.376*j)%1)
   }
 }
}
