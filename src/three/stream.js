import * as T from 'three'
import {Batch,node,PI,TAU,sin,cos,clamp,random,solid,satin,bright} from './shape.js'
import {riverClock,clearWater,riverStone,rock,wakes,wakePatch} from './river.js'
import {cascades,waterfall,froth,sprayMaterial} from './cascade.js'
import {isDetailed} from './detail.js'
import {sides,sprout,blossom,cloth} from './craft.js'
import {sparkle} from './coin.js'

const glint=new T.MeshBasicMaterial({vertexColors:true})
const poolDepth=1.193
const shore=t=>{
 const a=TAU*t
 const shape=x=>Math.sign(x)*Math.abs(x)**.761
 return [2.676*shape(cos(a))*(1+.023*sin(5*a)+.024*cos(8*a)),1.823*shape(sin(a))*(1+.067*sin(4*a)+.049*cos(7*a))]
}
export function pool(root,uniforms,bed,r){
 const slices=148,rows=31,water=new Batch(),cross=new Batch()
 const top=(u,v)=>{
    const [x,z]=shore(u)
    return [x*v,0,z*v]
 }
 cloth(water,slices,rows,top,()=>0xffffff)
 cloth(cross,slices,9,(u,v)=>{
   const [x,z]=shore(u),k=1-.075*v
   return [x*k,-poolDepth*v,z*k]
 },()=>0xffffff)
 // The gently scooped basin follows the same shoreline as the water mesh.
 cloth(bed,slices,16,(u,v)=>{
   const [x,_,z]=top(u,1-v)
   return [x,-1.16+.113*(1-v)**3+.038*sin(4*x)*sin(z*6),z]
 },()=>0xcbac65)
 cloth(bed,slices,5,(u,v)=>{
   const [x,_,z]=top(1-u,1-.027*v)
   return [x,-1.049+.031*sin(4*x)*sin(z*6)-.201*v,z]
 },()=>0x97765a)
 cloth(bed,slices,1,(u,v)=>{
   const [x,z]=shore(u)
   return [x*v*.975,-1.241,z*v*.975]
 },()=>0x78543a)
 for(let k=0;k<198;k++){
   const [x,z]=shore(r()),s=Math.sqrt(r(.003,.862)),l=r(.069,.242)
   rock(bed,r,x*s,-1.079+r(-.036,.031),z*s,l,l*r(.417,.894),l*r(.57,1.13))
 }
 const sideMesh=cross.mesh(root,clearWater(uniforms,true),false,false)
 const surface=water.mesh(root,clearWater(uniforms),false,false)
 surface.userData.animateShader=true
 sideMesh.renderOrder=4;surface.renderOrder=3
 return {surface,sideMesh}
}
function rushes(b,r,x,y,z,s,flowers=false){
 const n=isDetailed()?11:6
 for(let j=0;j<n;j++){
   const a=TAU*j/n
   const height=r(.358,1.09)*s
   const col=[0x79b329,0x3b8931,0x9ac427,0x447c17][j%4]
   b.leaf(col,x,y,z,.142*s,height,[r(-.39,.37),a,r(.16,.651)],-.38)
 }
 if(flowers){
    for(let j=0;j<3;j++)blossom(b,r,x+r(-.127,.196)*s,y+.195*s,z+r(-.15,.15)*s,s*r(1.1,1.63),j===1?0xffbf13:0xf8331a)
 }else{
    for(let j of sides){
       const tip=[x+.131*j*s,y+r(.811,1.18)*s,z+.131*j*s]
       b.bar(0x90a127,[x,y,z],tip,.02*s,.011*s,5)
       b.ball(j<0?0x9b4315:0xc7711b,...tip,.042*s,.151*s,.046*s,[.082*j,0,-.098*j],isDetailed()?12:6)
    }
 }
}
export function island(parent,materials,stone,b,r,x,z,s,span,gate=false){
 // The upper ledge is set back from the emerging lip to leave a visible
 // curtain of water between the two large boulders.
 const h=1.473*s,w=span||1.759*s
 if(!gate)rock(stone,r,x,-.058*s,z-.966*s,1.391*s,1.344*s,.573*s,0x886046)
 for(let i of sides){
   if(gate)continue
   const col=i<0?0xc39b67:0xd6a574
   rock(stone,r,x+(.47*w+.493*s)*i,.326*s,z-.537*s,.591*s,1.228*s,.58*s,col)
   rock(stone,r,x+(.46*w+.347*s)*i,.129*s,z-.056*s,.472*s,r(.49,.813)*s,.475*s)
   rock(stone,r,x+1.714*i*s,-.187*s,z+.076*s,.659*s,.791*s,.742*s)
   rock(stone,r,x+1.922*i*s,-.271*s,z+.682*s,.52*s,.641*s,.552*s)
   for(let k=0;k<7;k++){
     const width=r(.199,.519)*s
     rock(stone,r,x+i*r(.99,1.861)*s,r(-.281,-.103)*s,z+r(.284,.804)*s,width,width*r(.521,1.086),width*.814)
   }
   rushes(b,r,x+1.546*i*s,.349*s,z-.064*s,.954*s,true)
   rushes(b,r,x+1.183*i*s,.002,z+.396*s,.69*s)
   sprout(b,r,x+.982*i*s,1.211*s,z-.503*s,1.22*s,10)
   if(isDetailed())blossom(b,r,x+1.113*i*s,1.177*s,z-.496*s,1.02*s,0xffb626)
 }
 let open
 if(gate){
    const curtains=sides.map(side=>waterfall(parent,materials.fall,x+side*w*.25,0,z,w*.525,h,Math.floor(r(0,65536))))
    open=t=>curtains.forEach((m,j)=>{m.position.x=x+sides[j]*(w*.25+.88*t)})
 }else waterfall(parent,materials.fall,x,0,z,w,h,Math.floor(r(0,65536)))
 froth(parent,materials.spray,x,z,w,s,r)
 wakePatch(parent,materials.wake,[[x,z+.209*s,w*1.048,s*1.738,1]])
 return open
}
function fish(root,color,accent,scale){
 const body=node(root),tail=node(body,-.196,0,0),b=new Batch(),t=new Batch()
 const n=isDetailed()?16:8
 body.scale.setScalar(scale)
 b.ball(color,.035,0,0,.238,.133,.114,[0,0,.048],n+4,.19)
 b.bar(color,[-.246,.01,0],[-.071,0,0],.034,.107,14)
 b.ball(0xffe7a6,.067,-.041,0,.184,.099,.104,null,n+2)
 b.ball(accent,-.042,.111,0,.117,.058,.029,[0,0,-.14],n)
 for(let i of sides){
    b.ball(0xfffbce,.158,.032,.088*i,.054,.053,.034,[0,.524*i,0],n)
    b.ball(0x2a2030,.176,.028,.113*i,.034,.039,.021,[0,.511*i,0],n)
    b.ball(0xfffff7,.188,.047,.125*i,.011,.012,.009,null,7)
    b.ball(accent,-.011,-.048,.113*i,.104,.046,.027,[.155,.583*i,.487],n)
    b.ball(accent,.046,.045,.098*i,.036,.074,.017,[0,0,.18],n)
    t.ball(accent,-.089,.057*i,0,.122,.061,.026,[.16,-.084*i,-.558*i],n)
 }
 b.ball(0xe58128,.265,-.011,0,.02,.023,.049,null,n)
 b.mesh(body,satin,false);t.mesh(tail,satin,false)
 const rings=new Batch()
 for(let j=0;j<2;j++)rings.ring(0xcefcff,0,0,0,.402+j*.216,.023-.008*j,[PI/2,0,0],27)
 const ripple=rings.mesh(root,glint,false,false)
 ripple.renderOrder=5
 return (phase,shift,jump=false)=>{
   const u=phase+shift
   ripple.visible=false
   tail.rotation.y=.586*sin(phase*17+shift)
   if(jump){
      const a=u+sin(u)*.611
      const elapsed=Math.atan2(sin(u),cos(u))
      const t=elapsed/.488
      const depth=-.286-.045*cos(u*3)
      const rise=.998*Math.max(0,1-t*t)
      const speed=.876*cos(a)*(1+.611*cos(u))
      const vz=-.283*sin(u)
      const pitch=Math.atan2(-3.86*t*clamp((1.369-Math.abs(t))/.426),Math.hypot(speed,vz))
      body.position.set(.876*sin(a),depth+rise,.531+.283*cos(u))
      body.rotation.set(.049*sin(u*4),Math.atan2(-vz,speed),pitch*.807,'YXZ')
      tail.rotation.y*=1.12-.863*rise
      const pulse=elapsed<.32?(elapsed+.412)/.608:(elapsed-.396)/.698
      ripple.visible=pulse>=0&&pulse<1
      ripple.position.set(elapsed<.32?-.52:.513,.048,.807)
      const radius=Math.max(.0001,.157+pulse*.699)
      ripple.scale.set(radius,.018+Math.max(0,sin(PI*pulse))**.863,radius*.875)
      return
   }
   const rx=1.24+shift*.089,rz=.394+shift*.045
   body.position.set(rx*sin(u),-.527+.127*sin(phase*3+shift)-.058*shift,.441+rz*cos(u))
   body.rotation.set(.076*sin(u*4),Math.atan2(rz*sin(u),rx*cos(u)),.108*cos(phase*3+shift))
 }
}
function bubbles(root,r){
 const groups=[]
 const clear=new T.MeshPhongMaterial({color:0x6beaff,emissive:0x126984,specular:0xf6ffff,shininess:59,transparent:true,opacity:.396,depthWrite:false})
 for(let j=0;j<6;j++){
   const g=node(root),b=new Batch(),dots=new Batch()
   for(let i=0;i<6;i++){
      const x=r(-.17,.197),y=r(.013,.263),z=r(-.08,.088),w=r(.018,.05)
      b.ball(0xffffff,x,y,z,w,w*1.06,w,null,12)
      dots.ball(0xd8fffb,x-w*.29,y+w*.56,z+w*.78,w*.21,w*.246,w*.163,null,8)
   }
   b.mesh(g,clear,false,false).renderOrder=1
   dots.mesh(g,bright,false,false)
   groups.push(g)
 }
 return phase=>groups.forEach((g,j)=>{
   const u=(phase/TAU*(j%2?5:7)+j*.391)%1
   g.position.set((j%2?1:-1)*(1.23+.448*sin(j*2.37))+.073*cos(j+phase*6),-1.064+.993*u,.569+.505*cos(j*1.75))
   g.scale.setScalar(.001+sin(u*PI)**.735)
 })
}

function studioCreek(parent,uniforms,materials){
 const root=node(parent,0,1.266,0),bank=new Batch(),plants=new Batch(),r=random(279)
 const {surface,sideMesh}=pool(root,uniforms,bank,r)
 island(root,materials,bank,plants,r,0,-.811,1)
 for(let j=0;j<28;j++){
   // Leave the near edge open like a natural-history cutaway.
   const a=.397+.689*j/27,[x,z]=shore(a),w=r(.271,.551)
   rock(bank,r,x*.954,-.445,z*.932,w,.699+r(-.166,.211),w*.842)
   rock(bank,r,x*.914,-.917,z*.891,w+.121,.318,w)
   if(j%3===0)rushes(plants,r,x*.904,-.166,z*.89,.859,j%2===0)
 }
 for(let i of sides){
   for(let k=0;k<6;k++){
     const x=i*(2.131-k*.101),z=1.076+.089*k
     rock(bank,r,x,-.303-k*.135,z,.374,.511,.312)
     if(k%2===1)rushes(plants,r,x*.964,-.563-k*.079,z-.181,.461,false)
   }
   for(let k=0;k<6;k++)sprout(plants,r,i*r(.296,1.439),-1.012,r(1.044,1.38),1.148,8)
 }
 bank.mesh(root,materials.stones,true,true)
 plants.mesh(root,solid,false)
 const fishA=fish(root,0xff9914,0xf45619,1.21)
 const fishB=fish(root,0x11bbbc,0x175b9c,.91)
 const air=bubbles(root,r)
 const stars=[]
 for(let i=0;i<11;i++){
   const f=sparkle(root)
   f.position.set(r(-1.87,1.904),.093,r(.067,1.275))
   f.rotation.x=-.497
   stars.push(f)
 }
 function pose(id,t){
    const u=t*TAU
    const force=id==='rush'?1.48:id==='underwater'?.59:1
    uniforms.phase.value=u;uniforms.current.value=force
    fishA(u,id==='leap'?PI:0,id==='leap');fishB(u,2.47);air(u)
    stars.forEach((star,i)=>{
      star.scale.setScalar(.001+.587*Math.max(0,cos(u*5+i*2.38))**16)
      star.rotation.z=.32+.22*sin(u*3+i)
    })
 }
 pose('flow',0)
 return {root,pose,surface,sideMesh}
}
export function makeWater(parent,w,d){
 const uniforms=riverClock(),materials={stones:riverStone(uniforms),fall:cascades(uniforms),spray:sprayMaterial(uniforms),wake:wakes(uniforms)}
 if(w==null)return studioCreek(parent,uniforms,materials)
 const root=node(parent)
 const shape=new T.PlaneGeometry(w,d,Math.ceil(w*4),Math.ceil(d*3)).rotateX(-PI/2)
 const surface=new T.Mesh(shape,clearWater(uniforms))
 surface.renderOrder=3;root.add(surface)
 const swimmers=[]
 let gate
 const basin=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x086e7a}))
 basin.position.y=-1.02;root.add(basin)
 function reach(scene,x,z,size,fall,secret=false){
   const g=node(scene,x,-1.79,z),r=random(Math.floor(x*131+9127)),stone=new Batch(),plants=new Batch()
   if(fall){
     const open=island(g,materials,stone,plants,r,0,0,size,fall,secret)
     if(open)gate=open
     const pocket=node(g,0,0,-z+(secret?.632:.063))
     const amber=Math.floor(x)%3!==0
     const swim=fish(pocket,amber?0xff9f0d:0x55ddec,amber?0xf54716:0x1471c9,amber?1.153:1.018)
     swimmers.push({g,swim,shift:(x*3.1)%TAU})
   }
   if(!fall){
     const edges=[]
     for(let i=0;i<7;i++){
       const dx=r(-1.395,1.536),v=r(-.816,.916),w=size*r(.232,.826)
       const h=w*r(.69,1.2),depth=w*r(.42,.94)
       rock(stone,r,dx,-.201,v,w,h,depth)
       if(h>.203)edges.push([dx,v,w*1.68,depth*1.75,0])
       if(i===0)rushes(plants,r,dx,-.06,v-.078,size*.92,true)
       else if(i===2)sprout(plants,r,dx,.012,v,size*1.419,9)
     }
     wakePatch(g,materials.wake,edges)
   }
   const bed=random(Math.round(997*x))
   for(let j=0;j<(fall?38:83);j++){
     const w=bed(.091,.396)
     rock(stone,bed,bed(-3.26,3.117),bed(-.94,-.498),bed(-1.7,4.969),w,w*bed(.377,.713),w*bed(.614,1.031))
   }
   stone.mesh(g,materials.stones,false);plants.mesh(g,solid,false)
   return g
 }
 function pose(id,t){
   const phase=t*TAU
   uniforms.phase.value=phase
   for(const {g,swim,shift} of swimmers)if(g.visible)swim(phase*2,shift,true)
 }
 return {root,pose,surface,reach,part:t=>gate?.(t)}
}
