import * as T from 'three'
import {Batch,node,PI,TAU,sin,cos,clamp,random,satin,solid} from './shape.js'
import {Timber,bind,blossom,pine,oak,honey,cedar,twine,lapis,linen,iron,sides,vessel,sprout} from './craft.js'
import {pick,stoneMat} from './masonry.js'
import {rock} from './river.js'
import {isDetailed} from './detail.js'
import {sparkle} from './coin.js'

function flowers(b,r,x,y,z,col,s){
 // Five overlapping, cupped petals and a paler blue throat.
 const fine=isDetailed(),tilt=r(.151,.716),angle=r(-.544,.31)
 for(let j=0;j<5;j++){
   const a=j*TAU/5+angle
   const xx=x+.076*sin(a)*s,yy=y+.073*cos(a)*s*cos(tilt),zz=z-.073*cos(a)*s*sin(tilt)
   b.ball(col,xx,yy,zz,.069*s,.091*s,.034*s,[-tilt,0,-a],fine?15:7,.167)
   if(fine)b.ball(0xb6edff,x+.04*sin(a)*s,y+.041*cos(a)*s*cos(tilt)+.01,z-.04*cos(a)*s*sin(tilt)+.018,.024*s,.047*s,.014*s,[-tilt,0,-a],10)
 }
 b.ball(0xffcd25,x,y+.035*sin(tilt),z+.037*cos(tilt),.039*s,.042*s,.038*s,null,fine?13:7)
}
export function makeField(parent){
 const root=node(parent),soil=new Batch(),props=new Batch(),r=random(17823)
 const fine=isDetailed(),timber=new Timber(),growth=node(root,0,.151,0)
 soil.box(0x783716,0,.042,0,3.891,.137,1.52,.061)
 for(let i=0;i<9;i++){
    const x=(i-4)*.411
    for(let j=-2;j<=2;j++){
       const z=j*.274
       rock(soil,r,x+r(-.051,.057),.082+r(-.023,.012),z,.244,r(.068,.123),.212,pick(r,[0x944728,0x87441e,0xa35426,0xad5a28]))
    }
 }
 for(let j=0;j<(fine?164:57);j++){
   const x=r(-1.922,1.896),z=r(-.675,.668),l=r(.019,.078)
   soil.puff(pick(r,[0x823916,0xc88034,0x713c22,0xe29e4b]),x,r(.131,.192),z,l,l*.529,l*.71)
 }
 for(let i of sides){
    for(let j=0;j<22;j++){
       const d=r(.057,.152),x=(j-10.5)*.184
       rock(soil,r,x,.049,i*.718+r(-.043,.056),d,d*r(.59,.97),.118,pick(r,[0xd49043,0xe3ac68,0xc08346,0xefc379,0x984420]))
    }
    timber.box(cedar,i*1.931,.133,0,.129,.123,1.566,.029)
    for(let k of sides){
       props.bar(oak,[i*1.931,.014,k*.629],[i*1.931,.352,k*.623],.065,.061,10)
       props.bar(pine,[i*1.931,.352,k*.623],[i*1.931,.367,k*.623],.061,.057,10)
       bind(props,i*1.931,.227,k*.623,.069,3)
    }
    for(let j=0;j<5;j++)sprout(props,r,i*1.978,0,r(-.71,.714),r(.42,.831),5)
 }
 vessel(props,0xba5722,-2.226,0,.159,.962,true)
 // Small plant marker painted with a blue flax flower.
 timber.box(oak,1.775,.336,-.649,.084,.69,.094,.019,[0,0,-.135])
 timber.box(pine,1.812,.638,-.647,.456,.377,.077,.038,[0,0,-.097])
 props.box(linen,1.812,.641,-.601,.389,.307,.023,.021,[0,0,-.097])
 flowers(props,r,1.812,.641,-.542,0x1875d9,.896)
 timber.mesh(root);soil.mesh(root,stoneMat);props.mesh(root)
 // The stem's growth point travels along a curve. Nodes already reached
 // remain in place while the tip climbs past them and a new leaf unfurls.
 const sprouts=new Batch(),dew=new Batch(),gems=[],plants=[],crop=new Batch()
 const foliage=[0x348620,0x5ba51d,0x288033,0x7cac16,0x429b28,0x5da929]
 const cylinder=new T.CylinderGeometry(.009,.016,1,fine?10:6,fine?22:11)
 const ease=x=>clamp(x)**2*(3-2*clamp(x))
 function piece(build){
   const start=crop.p.length
   build()
   return {start,end:crop.p.length}
 }
 for(let j=-1;j<=1;j++)for(let i=-4;i<=4;i++){
   const x=i*.401+r(-.039,.041)+j*.031,z=j*.454+r(-.039,.046),h=r(.816,1.148)-j*.133
   const dx=r(-.126,.124),dz=r(-.114,.116),bend=r(-.051,.049)
   const delay=r(0,.097)+.091*(i+4)/8
   const seedTip=.121
   const seedStart=sprouts.i.length,cropStart=crop.i.length
   for(let side of sides)sprouts.leaf(side>0?0x8fc626:0x71b31a,x,seedTip-.026,z,.118,.167,[-.127,r(-.253,.312),side*r(1.07,1.39)],.064)
   sprouts.bar(0x6f9e25,[x,-.033,z],[x,seedTip,z],.018,.014,7)
   const stalk=piece(()=>crop.put(cylinder,0x4e9423,0,.5,0))
   const leaves=[]
   // Alternate left and right up the central stalk. Each new leaf first
   // points to the sky, then opens and gently rolls away from the stem.
   for(let k=0;k<8;k++){
      const level=.126+k*.092+r(-.014,.014),side=k%2?1:-1
      const width=.101-level*.05,length=h*r(.225,.338)*(1-.267*level)
      const leaf=piece(()=>crop.leaf(foliage[k%6],0,0,0,width,length,null,-.223))
      leaves.push({...leaf,level,side,length,twist:.58*sin(k*1.238+i)+r(-.28,.29),angle:r(.745,1.245)})
   }
   const spear=piece(()=>crop.leaf(0xa2cd2d,0,0,0,.037,.103,null,-.06))
   const bud=piece(()=>crop.ball(0x79a61a,0,0,0,.046,.069,.046,null,fine?13:7))
   const flower=piece(()=>flowers(crop,r,0,0,0,pick(r,[0x2374e5,0x5389fa,0x5358e5,0x3196ed,0x5b8bff]),r(.806,1.103)))
   plants.push({x,z,h,dx,dz,bend,delay,seedTip,stalk,leaves,spear,bud,flower,
     seedRange:[seedStart,sprouts.i.length-seedStart],cropRange:[cropStart,crop.i.length-cropStart]})
   if(i%2===0)dew.ball(0x63eaff,x-.093,.151,z+.031,.019,.018,.02,null,fine?14:6)
 }
 const seedLeaves=sprouts.mesh(growth)
 const stems=crop.mesh(growth)
 stems.frustumCulled=false
 const focus=plants[13]
 function isolate(on){
   // Inspect the same growing plant at the same time in the animation.
   // Restrict the submitted indices, without allocating a second model.
   seedLeaves.geometry.setDrawRange(...(on?focus.seedRange:[0,Infinity]))
   stems.geometry.setDrawRange(...(on?focus.cropRange:[0,Infinity]))
   showDew=!on;drops.visible=on?false:wasWet
   for(const star of gems)star.visible=wasWet&&!on
 }
 const drops=dew.mesh(growth,satin)
 let showDew=true,wasWet=false
 const attr=stems.geometry.attributes.position,shape=attr.array.slice(),vertices=attr.array
 // Interpolate the actual growth phase when changing clips. This lets
 // the animator retrace the same botanical process rather than lerp vertices.
 const state=stems.userData.parameters={stage:-1,cut:-1}
 stems.userData.rebuild=grow
 function grow({stage,cut}){
   if(stage===state.stage&&cut===state.cut)return
   Object.assign(state,{stage,cut})
   for(const plant of plants){
     const {x,z,h,dx,dz,bend,delay,seedTip,stalk,leaves,spear,bud,flower}=plant
     const age=clamp((stage-delay)/.802)
     const reached=ease(age/.813)
     const picked=ease((cut-.052-.48*(x+1.86)/3.75)/.462)
     const gather=1-ease((picked-.55)/.45)
     const X=u=>x+dx*u*u+bend*sin(PI*u)-.159*picked*u
     const Z=u=>z+dz*u*u
     const Y=u=>seedTip-.031+(h-seedTip+.031)*u+picked*.633
     for(let k=stalk.start;k<stalk.end;k+=3){
       const v=shape[k+1],u=Math.min(v,reached)
       // Reveal one new section at the tip. All sections below it stay put.
       const radius=gather*(.016-.007*u)/(.016-.007*v)
       vertices[k]=X(u)+shape[k]*radius
       vertices[k+1]=Y(u)
       vertices[k+2]=Z(u)+shape[k+2]*radius
     }
     // As the tip passes a node, a tightly rolled blade grows to length,
     // opens across its width and nods outward. Older blades stay still.
     function openLeaf(part,u,length,width,angle,twist=0){
        const cx=X(u),cy=Y(u),cz=Z(u)
        const s=sin(angle),c=cos(angle),a=sin(twist),b=cos(twist)
        for(let k=part.start;k<part.end;k+=3){
           const vx=shape[k]*width*gather,vy=shape[k+1]*length*gather,vz=shape[k+2]*length*gather
           const along=vx*c-vy*s
           vertices[k]=cx+along*b+vz*a
           vertices[k+1]=cy+vx*s+vy*c
           vertices[k+2]=cz+vz*b-along*a
        }
     }
     for(const blade of leaves){
       const t=clamp((reached-blade.level)/.207)
       // A fully opened blade stays exactly where it grew until harvest.
       // Rewinding the timeline invalidates it as soon as its node closes.
       const fixed=t===1&&picked===0
       if(fixed&&blade.deployed)continue
       blade.deployed=fixed
       const u=Math.min(reached,blade.level)
       const cx=X(u),cy=Y(u),cz=Z(u)
       if(t===0){
          for(let k=blade.start;k<blade.end;k+=3){
             vertices[k]=cx;vertices[k+1]=cy;vertices[k+2]=cz
          }
          continue
       }
       // A blade slides out tip first, then rolls open from base to point.
       // Each cross-section travels the actual distance it has emerged.
       const hidden=blade.length*(1-ease(t*1.46))
       const a=sin(blade.twist),b=cos(blade.twist)
       for(let k=blade.start;k<blade.end;k+=3){
          const out=Math.max(0,shape[k+1]-hidden)
          const fold=ease((t-.056-.31*shape[k+1]/blade.length)*1.59)
          const angle=blade.side*(.093+blade.angle*fold+.041*sin(PI*t))
          const s=sin(angle),c=cos(angle),release=ease(out/(.084*blade.length))
          const vx=shape[k]*release*(.081+.919*fold)*gather,vy=out*gather
          const vz=shape[k+2]*release*(.133+.867*fold)*gather
          const along=vx*c-vy*s
          vertices[k]=cx+along*b+vz*a
          vertices[k+1]=cy+vx*s+vy*c
          vertices[k+2]=cz+vz*b-along*a
       }
     }
     const open=ease((age-.783)/.217)
     const tip=ease(age/.12)*(1-ease((age-.67)/.107))
     openLeaf(spear,reached,tip,tip,-.138)
     const size=ease((age-.638)/.16)*(1-.57*open)
     openLeaf(bud,reached,size,size,0)
     openLeaf(flower,reached,open,open,.198*(1-open))
   }
   attr.needsUpdate=true
   stems.geometry.computeVertexNormals()
 }
 if(fine)for(let i=0;i<5;i++){
    const star=sparkle(growth)
    star.position.set((i-2)*.773,.369+.113*sin(i),.496)
    gems.push(star)
 }
 function pose(id,t){
   const cut=id==='cut'?t:id==='empty'?1:0
   const age=id==='seed'?0:id==='water'?clamp(t):1
   grow({stage:age,cut})
   const wet=id==='water'?1-ease(t/.538):0
   growth.rotation.x=.034*sin(t*TAU)
   seedLeaves.visible=cut<1
   stems.visible=cut<1
   wasWet=wet>0
   drops.visible=showDew&&wasWet
   for(const [j,star] of gems.entries()){
     star.visible=showDew&&wet>.01
     star.scale.setScalar(.001+wet*Math.max(0,sin(TAU*t*3+j*2.4))**6*.579)
   }
 }
 pose('seed',0)
 return {root,pose,stems,plants,focus,isolate}
}

export function wheat(parent){
 const root=node(parent,29.693,0,-2.581),b=new Batch(),r=random(578)
 for(let i=0;i<76;i++){
   const x=r(-2.363,2.171),z=r(-.693,.734),h=r(.887,1.322)-z*.111,dx=r(-.169,.218)
   const col=pick(r,[0xe39a1a,0xffb811,0xf6ac21,0xffcb34])
   b.bar(0xd08a18,[x,-.056,z],[x+dx,h+.28,z],.026,.011,5)
   for(let j of sides)b.leaf(col,x+dx*.353,h*.311,z,.087,r(.343,.721),[.157,.612,-dx*1.383+j*.578],-.313)
   for(let j=0;j<6;j++){
     const s=j%2?1:-1,px=x+dx*(.781+.042*j)
     const y=h+.051*j
     b.puff(j%2?0xffca27:0xffdd4a,px+.032*s,y,z,.046,.089,.061,[0,.213,-.491*s-dx])
     if(j>=3)b.bar(0xfbc846,[px+.047*s,y,z],[px+.103*s,y+.213,z],.008,.001,4)
   }
 }
 b.mesh(root,solid,false)
 return root
}
