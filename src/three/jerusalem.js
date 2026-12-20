import {Shape} from 'three'
import {Batch,node,sin,cos,PI,TAU,random,solid,satin,bright,clamp} from './shape.js'
import {isDetailed} from './detail.js'
import {Masonry,pick,dressed,stoneMat,archPath,cut,voussoirs} from './masonry.js'
import {sides,Timber,bronze,gold,lapis,rivet} from './craft.js'
import {creeper} from './terrain.js'
import {halo} from './ornaments.js'
import {sparkle} from './coin.js'

const white=[0xfff5df,0xfff7e6,0xffefcc,0xfff7e2,0xfff4d4]
const marble=0xfff3d9,ivory=0xffeac2,leafGold=0xfbaa23,sunGold=0xffd146,darkGold=0xaf550b
const enamel=satin.clone()
enamel.specular.set(0xe6a444);enamel.shininess=34

function ashlarPanel(b,r,x,y,z,w,h,depth,rows,cols,palette=white,sculpted=false){
 for(let j=0;j<rows;j++){
    const cuts=[-w*.5]
    for(let i=1;i<cols;i++)cuts.push(w*((i+(j%2?-.376:0)+r(-.072,.072))/cols-.5))
    cuts.push(w*.5)
    for(let i=0;i<cols;i++){
       const u=x+(cuts[i]+cuts[i+1])*.5,v=y+h*(j+.5)/rows,a=cuts[i+1]-cuts[i],d=h/rows,c=pick(r,palette)
       if(sculpted)b.block(r,c,u,v,z,a,d,depth,.052,0,'dress')
       else b.box(c,u,v,z,a,d,depth,.027)
    }
 }
}
export function paving(parent,width,height,seed,city=true){
 const root=node(parent),b=new Masonry(),r=random(seed),tile=new Batch(),dry=!city
 const cols=Math.max(1,Math.round(width/1.95)),rows=Math.max(1,Math.round((height-.18)/.84))
 const def=city?dressed:[0xf2b064,0xc9783a,0xe69446,0xf6be73,0xd68649]
 ashlarPanel(b,r,0,-height,-1.49,width,height-.165,5.896,rows,cols,def,true)
 const trim=dry?0xffca76:0xffe1a6
 tile.box(dry?0xc68343:0xc68853,0,-.183,-1.49,width,.136,5.98,.024)
 for(let j=0;j<5;j++){
    const n=cols+(j%2)
    for(let k=0;k<n;k++){
       const w=width/n,z=.984-j*1.221
       tile.box(dry?trim:pick(r,white),w*(k+.5-n/2),-.083,z,w,.168,1.221,dry?.009:.032)
       if(j===0&&!dry){
         tile.box(0xce903b,w*(k+.5-n/2),-.08,1.599,w,.048,.019)
         tile.box(0xfeb945,w*(k+.5-n/2),-.08,1.612,.102,.102,.038,.021,[0,0,PI/4])
       }
    }
 }
 if(dry){
    for(let i=0;i<width*5.42;i++){
      const x=r(-width*.5,width*.5),z=r(.871,1.51),s=r(.063,.32)
      tile.ball(pick(r,[0xeaa74e,0xffdf87,0xf2b85e]),x,-.044,z,s,s*.437,s*.73,null,7)
      tile.puff(0xeeac5b,x,.012,r(-.81,.81),.094,.008,.072)
    }
 }
 b.mesh(root,stoneMat);tile.mesh(root,stoneMat)
 return {root}
}
// Pave the distance between the playable steps and the temple plinth.
// At an oblique camera angle the side walls and the landing are both visible.
export function courtFloor(parent,floor){
 const tiles=new Batch(),r=random(9183)
 for(const [a,b,y] of floor){
    const x0=a===floor[0][0]?a-13:a,x1=b===floor.at(-1)[1]?b+18:b
    const cols=Math.ceil((x1-x0)/2.36),w=(x1-x0)/cols
    tiles.box(0xe1b678,(x0+x1)/2,y-1.03,-9.51,x1-x0,1.91,10.616)
    for(let j=0;j<5;j++)for(let i=0;i<cols;i++){
       const x=x0+(i+.5)*w,z=-5.18-j*2.16
       tiles.box(pick(r,white),x,y-.083,z,w,.142,2.16,.025)
    }
    if(x0<33){
       const length=x1-x0
       tiles.box(0xe7c58a,(x0+x1)/2,y+.25,-8.51,length,.51,.58,.033)
       tiles.box(marble,(x0+x1)/2,y+.53,-8.51,length,.13,.71,.027)
    }
 }
 // The wings sit slightly above the approach on the left. Their broad
 // foundation meets each of the last risers, including in the final pan.
 tiles.box(0xf2cf98,53.2,1.758,-12.41,37.29,.747,8.21,.022)
 tiles.mesh(parent,stoneMat,false)
}

function column(b,m,x,y,z,h,w,grand=false){
 const fine=isDetailed(),n=fine?24:12
 b.box(0xf0d399,x,y+.094,z,w*2.92,.19,w*2.92,.034)
 b.bar(marble,[x,y+.174,z],[x,y+h-.227,z],w,w*.873,n)
 for(const [v,d,r,c] of [[.208,.124,1.34,ivory],[.321,.079,1.19,sunGold],[h-.362,.09,1.076,leafGold],[h-.25,.13,1.21,leafGold]]){
   const p=c===ivory?b:m
   p.bar(c,[x,y+v-d*.5,z],[x,y+v+d*.5,z],w*r,w*r,n)
 }
 b.box(marble,x,y+h-.078,z,w*2.95,.156,w*2.95,.022)
 if(grand){
    for(let k=0;k<9;k++){
       const a=k*TAU/9
       m.leaf(k%2?gold:sunGold,x+w*.871*sin(a),y+h-.612,z+w*.871*cos(a),w*.71,.413,[.294,a,0],.28)
    }
    for(let i of sides){
       m.ring(sunGold,x+i*w,y+h-.212,z+w,.076,.027)
       m.ball(leafGold,x+i*w,y+h-.212,z+w,.042)
    }
 }
}

function wing(b,m,r,length,x=0,y=0,z=0,count=9,high=2.97){
 const w=length/count
 ashlarPanel(b,r,x,y,z-1.631,length,high,.499,4,Math.ceil(length/2))
 b.box(0xf9da9e,x,y+.203,z-.497,length+.153,.41,2.56,.042)
 for(let j=0;j<count;j++)column(b,m,x+w*(j+.5-count/2),y+.387,z+.267,high-.387,.161,true)
 for(const [h,height,depth,c] of [[high,.158,3.006,ivory],[high+.099,.086,3.071,leafGold],[high+.226,.17,3.214,marble]]){
   ;(c===leafGold?m:b).box(c,x,y+h,z-.494,length+.157,height,depth,.027)
 }
}

export function portico(parent){
 const root=node(parent),b=new Masonry(),m=new Batch()
 wing(b,m,random(823),7.83,0,0,0,5,3.87)
 b.mesh(root,stoneMat);m.mesh(root,enamel)
 return {root,pose(){}}
}
export function temple(parent){
 const root=node(parent),stone=new Masonry(),metal=new Batch(),steps=new Batch(),r=random(1783)
 const n=isDetailed()?16:10
 // The structure is seen across the outer court. The central building and
 // the two flanking colonnades have real depth and cast their own shadows.
 const plinth=.87,front=2.21,h=8.18,w=8.32
 for(let j=0;j<8;j++){
    const d=7.281-.381*j
    steps.box(pick(r,white),0,.0545+j*.109,1.57-.182*j,12.66-j*.18,.117,d,.026)
    steps.box(0xe5be7f,0,.029+j*.109,1.57-.182*j+d/2,12.66-j*.18,.039,.046,.013)
 }
 steps.box(0xecce94,0,.318,-2.55,36.74,.655,9.473,.042)
 steps.box(marble,0,.747,-2.524,37,.239,9.621,.044)
 for(let i of sides){
    wing(stone,metal,r,12.91,10.694*i,0,-.81,9,3.76)
    ashlarPanel(stone,r,i*16.562,0,-.207,2.61,4.333,3.94,6,2)
    stone.box(marble,i*16.562,4.35,-.207,2.96,.194,4.255,.036)
    metal.box(gold,i*16.562,4.469,-.207,2.963,.087,4.266,.027)
    for(let k=-3;k<=3;k++)stone.box(ivory,i*16.562+k*.409,4.632,1.662,.215,.261,.254,.022)
    stone.box(0x6a4534,i*16.562,2.227,1.793,.749,1.644,.075,.02)
    ashlarPanel(stone,r,3.097*i,plinth,0,2.174,h-1.016,front*2,9,2)
 }
 ashlarPanel(stone,r,0,plinth,-1.393,7.04,6.78,3.02,7,5)
 ashlarPanel(stone,r,0,6.31,1.111,4.087,1.723,2.132,3,3)
 // The sanctuary remains closed. Gold panels sit in a deep square reveal.
 stone.box(0x533328,0,3.64,.302,4.07,5.51,.485,.047)
 for(let i of sides){
    stone.box(0x71361f,.762*i,3.53,.567,1.511,5.24,.109,.032)
    for(let j=0;j<5;j++){
       const x=.762*i,y=1.44+j*1.031
       metal.box(j%2?0xb25a11:0xcc721a,x,y,.652,1.418,.992,.09,.035)
       metal.box(leafGold,x,y,.699,1.162,.789,.043,.052)
       metal.box(0xe68b24,x,y,.732,1.044,.697,.032,.027)
       metal.box(sunGold,x,y,.756,.299,.299,.089,.034,[0,0,PI/4])
       for(const s of sides)metal.ball(sunGold,x+.64*s,y,.728,.041)
    }
    for(let k=0;k<4;k++){
       const x=1.548+k*.041
       metal.box(k%2?0xbe620d:0xeb9c24,i*x,3.63,.951+k*.362,.146,5.496,.369,.017)
       metal.box(k%2?0xf1ac35:0xa84307,0,6.164,.971+k*.373,3.31,.192,.391,.022)
    }
    metal.box(sunGold,i*1.728,3.812,2.17,.327,5.861,.337,.026)
    metal.box(darkGold,i*1.938,3.812,2.162,.105,5.871,.192,.031)
    metal.box(leafGold,i*2.033,3.812,2.258,.12,5.931,.26,.021)
    for(const x of [2.456,3.73])column(stone,metal,i*x,plinth,front+.026,6.997,.255,true)
 }
 for(let j=0;j<5;j++){
    metal.box([darkGold,sunGold,leafGold,0xec8d14,gold][j],0,6.065+j*.169,2.31,3.106+j*.437,.18,.261+j*.061,.021)
 }
 for(let j=0;j<21;j++){
    const x=(j-10)*.204
    metal.ball(sunGold,x,6.423,2.561,.065,.071,.022)
 }
 // Golden grapevine over the doorway.
 for(const i of sides){
    const points=[]
    for(let j=0;j<16;j++)points.push([j*.118*i,6.94+.078*sin(j*.74),2.48])
    metal.tube(leafGold,points,.036,6,17)
    for(let j=0;j<8;j++){
       const x=(j+.5)*.219*i
       metal.leaf(gold,x,6.967,2.482,.114,.281,[.29,0,j%2?-.94:.621],.11)
       if(j%2===1)for(let k=0;k<7;k++){
          metal.ball(0xffc315,x+.063*cos(k*2.41),6.926-.041*k,2.534+.055*sin(k*2.41),.051,.063,.047,null,8)
       }
    }
 }
 for(const [y,v,d,c] of [[7.882,.24,.25,ivory],[8.025,.114,.465,leafGold],[8.207,.278,.554,0xffd593],[8.394,.133,.719,sunGold],[8.509,.102,.855,marble],[8.615,.127,.883,gold]]){
   ;(c===ivory||c===marble?stone:metal).box(c,0,y,0,w+d,v,front*2+d,.045)
 }
 for(let i=-15;i<=15;i++){
   const x=i*.287
   metal.ball(leafGold,x,8.191,2.482,.089,.086,.072,null,10)
   metal.box(sunGold,x,8.715,2.484,.157,.179,.169,.013,[0,0,PI/4])
   metal.bar(leafGold,[x,8.707,2.481],[x,8.991+(i%3?0:.151),2.481],.065,.009,n)
 }
 for(let i of sides)for(let j=-7;j<=7;j++){
   const z=j*.305
   metal.bar(leafGold,[i*4.369,8.614,z],[i*4.369,8.999,z],.069,.006,7)
 }
 steps.mesh(root,stoneMat);stone.mesh(root,stoneMat);metal.mesh(root,enamel)
 const shine=[]
 for(let i=0;i<12;i++){
    const star=sparkle(root)
    star.position.set(r(-4.31,4.31),i%3?8.44:6.52,2.721)
    shine.push(star)
 }
 function pose(id,t){
    const a=TAU*t
    for(let i=0;i<shine.length;i++){
       const sparkle=shine[i]
       sparkle.scale.setScalar(.001+(id==='dawn'?3.21:1.59)*Math.max(0,cos(a*(1+i%2)+i*2.4))**23)
       sparkle.rotation.z=.456*sin(a*2+i)
    }
 }
 return {root,pose}
}

export function tower(parent){
 const root=node(parent),b=new Masonry(),r=random(54),plants=new Batch()
 ashlarPanel(b,r,0,0,0,3.57,4.382,2.541,7,3,dressed,true)
 b.box(marble,0,4.39,0,3.88,.238,2.85,.038)
 for(let i=-2;i<=2;i++){
    for(let j of sides)b.box(pick(r,dressed),i*.779,4.736,j*1.117,.492,.532,.474,.057)
    if(Math.abs(i)<2)creeper(plants,r,i*1.266,4.37,1.39,r(.55,1.32))
 }
 for(let i of sides){
   b.box(0x4f2915,i*.71,3.021,1.276,.381,1.043,.061,.039)
   b.box(0xffe9b3,i*.71,2.526,1.345,.619,.11,.212,.023)
 }
 b.mesh(root,stoneMat);plants.mesh(root)
 return {root,pose(){}}
}
export function gateway(parent){
 const root=node(parent),walls=new Masonry(),r=random(229),deco=new Batch(),panels=[]
 const rad=1.587,h=2.542
 for(let i of sides){
   ashlarPanel(walls,r,2.467*i,0,0,1.792,4.816,2.132,7,2,dressed,true)
   column(walls,deco,i*2.657,0,1.163,4.741,.228,true)
   const hinge=node(root,i*rad,0,.241),door=new Timber(),metal=new Batch()
   for(let j=0;j<8;j++){
      const x=(j+.5)*rad/8
      const top=h+Math.sqrt(rad**2-(rad-x)**2)
      door.box(j%2?0x87431b:0xac5a1a,-x*i,top*.5,0,rad/8,top,.291,.024)
   }
   for(const y of [.331,2.02,2.891]){
     door.box(0x582713,-.77*i,y,.17,1.48,.159,.12)
     for(let j=0;j<4;j++)metal.ball(gold,-(.222+.35*j)*i,y,.237,.05)
   }
   metal.ring(gold,-i*1.231,1.382,.272,.152,.034)
   metal.ball(0xffbb49,-i*1.231,1.536,.237,.084)
   door.mesh(hinge);metal.mesh(hinge,satin);panels.push(hinge)
 }
 const spandrel=new Shape()
 spandrel.moveTo(-rad,h)
 spandrel.lineTo(-rad,4.681)
 spandrel.lineTo(rad,4.681)
 spandrel.lineTo(rad,h)
 spandrel.absarc(0,h,rad,0,PI,false)
 spandrel.closePath()
 cut(walls,0xf9d49b,spandrel,-.95,1.986,.019)
 voussoirs(walls,r,0,h,.885,rad,.526,.328,15)
 walls.box(0xf5dda9,0,4.683,0,6.68,.326,2.084,.059)
 walls.box(0xffdfa3,0,4.918,0,7.056,.288,2.64,.052)
 deco.box(leafGold,0,4.856,1.341,7.06,.058,.053,.024)
 for(let j=-5;j<=5;j++)walls.box(pick(r,dressed),j*.62,5.24,.633,.391,.455,.495,.051)
 walls.mesh(root,stoneMat);deco.mesh(root,satin)
 function pose(id,t){
    const k=id==='open'?1:id==='swing'?.5-.5*cos(TAU*t):0
    panels.forEach((p,i)=>p.rotation.y=-sides[i]*1.417*k)
 }
 return {root,pose}
}
