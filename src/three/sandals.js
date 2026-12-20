import * as T from 'three'
import {node,PI,TAU,sin,cos,solid,satin,clamp} from './shape.js'
import {Smooth,sculpt,isDetailed} from './sculpt.js'
const sole=0x542310,mid=0x94421d,leather=0xad4f20,strap=0xbd5d25,edge=0xe48c41,
      stitch=0xffc77a,skin=0xffae73,brass=0xffc44a

const sq=x=>x*x

function outline(t,side){
 const x=sin(t),z=cos(t)
 // A wider toe box, a narrow instep, and a rounded heel.
 const w=.106-.006*sq(z)+.009*z-.012*Math.exp(-sq((z+.28)/.32))
 return [x*w+side*(.002-.011*z),.054+.191*z]
}

const soleLayers=[
   [.01,-.118,sole],[.85,-.119,sole],[.971,-.115,sole],
   [1,-.109,sole],[1,-.099,sole],[.995,-.094,mid],
   [1,-.093,edge],[1,-.088,0xe79a47],[.979,-.085,mid],
   [.969,-.081,sole],[.983,-.075,mid],[1,-.068,leather],
   [.996,-.061,edge],[.966,-.057,0xd6843a],[.86,-.054,0xd59250],[.001,-.053,0xb5652c]
 ]
// The toe turns up. Calculate support from the real tread, including the
// rolled edges, so the boy and the turntable use the same heel/toe contact.
function solePoint(u,side,[width,h]){
  const [x,z]=outline(u,side)
  return [x*width,h+.018*clamp((z-.166)/.072)**2,.054+(z-.054)*width]
}
const tread=soleLayers.slice(1,4).flatMap(row=>Array.from({length:60},(_,i)=>{
  const [x,y,z]=solePoint(i*TAU/60,1,row)
  return [y,z*cos(.087)-x*sin(.087)]
}))
export function soleHeight(pitch){
 const s=sin(pitch),c=cos(pitch)
 let h=0
 for(let j=0;j<tread.length;j++)h=Math.max(h,tread[j][1]*s-tread[j][0]*c)
 return h
}
function base(group,side){
 const b=new Smooth(),n=isDetailed()?60:18
 const rows=isDetailed()?soleLayers:[0,1,3,5,6,8,10,12,14,15].map(j=>soleLayers[j])
 const point=(u,v)=>{
    return solePoint(u,side,rows[v])
 }
 const v=new T.Vector3(),a=new T.Vector3(),c=new T.Vector3()
 for(let j=0;j<rows.length;j++){
   const color=new T.Color(rows[j][2])
   for(let i=0;i<n;i++){
     const u=i*TAU/n,p=point(u,j)
     a.fromArray(point(u+.002,j)).sub(v.fromArray(point(u-.002,j)))
     c.fromArray(point(u,Math.min(rows.length-1,j+1))).sub(v.fromArray(point(u,Math.max(j-1,0))))
     a.cross(c).normalize()
     b.p.push(...p);b.n.push(a.x,a.y,a.z);b.c.push(color.r,color.g,color.b)
     if(j){
        const l=(j-1)*n+i,r=(j-1)*n+(i+1)%n;b.i.push(l,r,l+n,r,r+n,l+n)
     }
   }
 }
 if(isDetailed())for(let j=0;j<38;j++){
   let u=TAU*j/38
   b.bar(stitch,point(u,13),point(u+.088,13),.0017,.0017,5)
 }
 b.mesh(group)
}


// Leather ribbons with actual thickness and a rounded welt. The central path
// climbs from the outer sole, over the instep and back to the other side.
function band(b,points,half,color,axis=[0,0,1],sewn=false){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const normal=new T.Vector3(...axis),n=isDetailed()?32:10
 const p=new T.Vector3(),a=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3()
 const coords=[[-.9,-1],[.9,-1],[1,-.5],[1,.5],[.9,1],[-.9,1],[-1,.5],[-1,-.5]]
 const first=b.p.length/3
 const tone=new T.Color()
 const threads=[[],[]]
 for(let j=0;j<=n;j++){
    const u=j/n,t=curve.getTangentAt(u)
    curve.getPointAt(u,p)
    c.crossVectors(normal,t).normalize()
    a.crossVectors(t,c).normalize()
    for(let k=0;k<coords.length;k++){
      const [w,d]=coords[k]
      v.copy(p).addScaledVector(a,w*half).addScaledVector(c,d*.0058)
      b.p.push(v.x,v.y,v.z)
      v.copy(a).multiplyScalar(Math.abs(w)>.91?w:w*.12).addScaledVector(c,d).normalize()
      b.n.push(v.x,v.y,v.z)
      tone.set(Math.abs(w)>.91?edge:color);b.c.push(tone.r,tone.g,tone.b)
      if(j){
        const s=first+(j-1)*8+k,l=first+(j-1)*8+(k+1)%8
        b.i.push(s,s+8,l,l,s+8,l+8)
      }
    }
    if(sewn&&isDetailed())for(let k=0;k<2;k++)threads[k].push(v.copy(p).addScaledVector(a,half*(k?-.72:.72)).addScaledVector(c,.0065).toArray())
 }
 if(sewn&&isDetailed())for(let thread of threads)for(let i=1;i<n;i+=2)b.bar(stitch,thread[i],thread[i+1],.0014,.0014,5)
}

function straps(group,i){
 const b=new Smooth()
 // Both sides are finished, including the inside of the heel loop.
 band(b,[[-.084,-.071,.124],[-.094,-.029,.126],[-.072,.008,.127],[0,.025,.129],[.072,.008,.127],[.094,-.029,.126],[.084,-.071,.124]],.027,strap,[0,0,1],true)
 // Mirror the overlap at the instep. The upper ribbon passes clear of the lower one.
 const wrap=(points,width,col)=>band(b,points.map(([x,y,z])=>[x*i,y,z]),width,col,[0,0,1])
 wrap([[-.081,-.066,.084],[-.093,-.016,.082],[-.07,.021,.078],[-.03,.032,.082],[.019,.04,.079],[.061,.045,.059],[.08,.042,.021],[.083,-.015,-.031],[.067,-.066,-.042]],.017,mid)
 wrap([[-.066,-.066,-.042],[-.08,-.014,-.031],[-.079,.042,.021],[-.055,.054,.064],[0,.052,.082],[.048,.036,.089],[.079,.012,.088],[.094,-.025,.082],[.082,-.068,.08]],.016,strap)
 band(b,[[-.078,.046,.012],[-.079,.016,-.056],[-.058,-.001,-.099],[0,-.009,-.116],[.058,-.001,-.099],[.079,.016,-.056],[.078,.046,.012]],.021,mid,[0,1,0])
 for(let dir of [-1,1]){
    const x=dir*.079
    band(b,[[x,.047,-.018],[x*1.055,.01,-.038],[x,-.028,-.055],[x*.815,-.066,-.063]],.017,leather)
    b.ball(brass,dir*.094,-.023,.13,.007,.009,.009)
    if(isDetailed())b.ball(brass,dir*.088,.003,-.042,.004,.006,.006)
 }
 b.form(leather,[[.019,.075,.081],[.021,.081,.084],[.067,.081,.083],[.071,.067,.068]],32)
 if(isDetailed())for(let y of [.023,.067])b.ring(edge,0,y,0,.081,.0024,[PI/2,0,0],32)
 // Small rounded brass buckle on the outside of each ankle.
 b.box(0x743315,i*.082,.046,-.005,.009,.04,.078,.003)
 b.tube(brass,[[.091*i,.024,-.009],[.091*i,.024,-.034],[.091*i,.029,-.039],[.091*i,.062,-.039],[.091*i,.068,-.032],[.091*i,.068,.019],[.091*i,.062,.027],[.091*i,.029,.027],[.091*i,.024,.02],[.091*i,.024,-.01]],.0058,8,32)
 b.bar(brass,[.093*i,.046,-.013],[.093*i,.046,.027],.004,.004,8)
 b.ball(brass,.075*i,.047,.045,.007)
 if(isDetailed())for(let z of [.026,.047,.064])b.ball(sole,-i*.08*Math.sqrt(1-sq(z/.088)),.045,z,.004)
 b.mesh(group,satin)
}
export function sandal(parent,i){
 const g=node(parent)
 base(g,i)
 const foot=[[0,-.012,-.023,.073,.058,.08],[0,.019,0,.073,.069,.073,.012],[0,-.017,.059,.076,.043,.085,.018,[.18,0,0]],[0,-.024,.122,.086,.039,.057,.021]]
 for(let j=0;j<5;j++){
   const z=.186-.0065*j+.002*Math.sin(j*1.8)
   foot.push([i*[-.048,-.01,.022,.049,.07][j],-.027-.001*j,z,.0215-.00265*j,.025-.0011*j,.029-.0017*j,.007])
 }
 sculpt('foot'+i,g,foot,skin,solid,.0036,(c,x,y,z)=>{
    // Warm occlusion under the cuff and toe band.
    const shade=Math.exp(-sq((z-.126)/.029))+.68*clamp((.073-z)/.027)
    c.multiplyScalar(1-.21*shade-.19*clamp((-y-.031)/.022))
 })
 straps(g,i)
 return g
}

export const sandalClips=[['idle','Still',2],['step','Step',1.1],['toes','Heel lift',1.6]]
export function makePair(parent){
 const root=node(parent)
 const feet=[-1,1].map(i=>{
   let g=node(root,.129*i,.119,0)
   sandal(g,i)
   const ankle=new Smooth()
   ankle.form(skin,[[.039,.059],[.09,.065],[.183,.078],[.219,.076],[.231,.06],[.231,0]])
   ankle.mesh(g)
   return g
 })
 function pose(id,t){
   feet.forEach((g,j)=>{
     const pulse=id==='step'?Math.max(0,sin(TAU*t+PI*j)):id==='toes'?sq(sin(PI*t)):0
     const a=pulse*(id==='step'?.62:.4)
     g.rotation.set(a,j?.087:-.087,0)
     g.position.y=soleHeight(a)
     g.position.z=.108*sin(a)+.204*(1-cos(a))
   })
 }
 return {root,pose}
}
