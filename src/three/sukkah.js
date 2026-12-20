import {Batch,node,PI,TAU,cos,sin,clamp,random,satin,solid} from './shape.js'
import {isDetailed} from './detail.js'
import {Timber,sides,honey,oak,pine,cedar,bronze,iron,linen,lapis,twine,cream,gold,carob,basket,rivet,bind,vessel,fabric,cloth,sprout,blossom} from './craft.js'
import {grapeShape} from './foliage.js'
import {palm} from './palm.js'

const reedColors=[0xbf762a,0xd58732,0xd89741,0xe4a149,0xbc6623,0xe6ae55,0xeeb860]
function reedWall(parent,width,r){
 const g=node(parent),b=new Batch(),rails=new Timber()
 const n=Math.ceil(width/.126),w=width/n,h=2.589
 for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*w,dx=r(-.016,.016),z=r(-.018,.016)
   b.bar(reedColors[Math.floor(r(0,7))],[x,.026,z],[x+dx,h+r(-.062,.083),z],w*.594,w*r(.462,.59),isDetailed()?11:6,.166)
   if(isDetailed())for(let k=0;k<4;k++){
      const y=.251+.621*k+r(-.16,.176)
      b.bar(j%2?0xb86525:0xcd8539,[x+dx*y/h,y,z],[x+dx*y/h,y+.024,z],w*.627,w*.621,9)
   }
 }
 for(let y of [.368,1.33,2.213]){
    rails.box(cedar,0,y,-.097,width,.085,.095,.017)
    if(y!==1.33)rails.box(0x95501e,0,y,.081,width,.079,.066,.01)
    if(isDetailed())for(let x=-width*.47;x<width/2;x+=.45)bind(b,x,y,-.096,.051,2,true)
 }
 rails.mesh(g);b.mesh(g)
 return g
}
function curtain(parent,sign){
 const g=node(parent,sign*1.162,2.605,1.22),drape=new Batch(),decor=new Batch()
 function panel(u,v){
   const cinch=Math.exp(-((v-.528)**2)/.033)
   const edge=1-.533*cinch+.076*sin(v*TAU)
   const x=sign*(.19*cinch-.094*(1-v))+(u-.5)*(.753*edge+.155*(1-v))
   const z=.049*sin(PI*8*u+.148*sin(v*TAU))*(1.17-.659*cinch)+.058*sin(v*PI)+.023
   return [x,-2.36*v+.029*cos(u*PI*6)*v,z]
 }
 cloth(drape,32,48,panel,(u,v)=>{
    if(v>.815&&v<.859||v>.893&&v<.938||v>.121&&v<.144)return lapis
    if(Math.abs(v-.785)<.014||u<.018||u>.982)return 0xf2bf6c
    if(v>.519&&v<.55)return 0xf4a33d
    return 0xffeed4
 })
 const hem=Array.from({length:29},(_,k)=>panel(k/28,1))
 decor.tube(cream,hem,.019,5,32)
 for(let k=0;k<=12;k++){
    const [x,y,z]=panel(k/12,1)
    decor.bar(linen,[x,y,z],[x+sign*.009,y-.117+.02*cos(k*6),z+.006],.012,.018,6)
 }
 for(let j=-1;j<=1;j++)decor.tube(j?twine:0xf49314,Array.from({length:9},(_,i)=>{const [x,y,z]=panel(i/8,.53+j*.013);return [x,y,z+.08]}),.022,7,12)
 const [x,y,z]=panel(sign<0?.915:.085,.53)
 decor.ball(gold,x,y,z+.094,.063)
 decor.tube(honey,[[x,y,z+.087],[x+.026*sign,y-.141,z+.091],[x,y-.241,z+.052]],.015,6)
 decor.bar(0xf69416,[x,y-.4,z+.065],[x,y-.232,z+.053],.074,.026,10)
 decor.ball(twine,x,y-.244,z+.055,.041)
 drape.mesh(g,fabric);decor.mesh(g,satin)
 return g
}
function matAndTable(parent,r){
 const root=node(parent),timber=new Timber(),decor=new Batch(),drapery=new Batch(),food=new Batch()
 const fine=isDetailed()
 // A woven floor mat, a fringed tablecloth and a pair of low stools.
 cloth(drapery,44,28,(u,v)=>[(u-.5)*2.814,.024+.002*sin(17*u),2.172*(v-.5)+.19],(u,v)=>{
   let k=Math.min(u,1-u,v,1-v)
   if(k<.041||Math.abs(k-.113)<.022)return 0x9c3020
   if(k<.159)return honey
   return 0xb64724
 })
 for(let i=0;i<29;i++){
   let x=-1.393+.099*i
   decor.bar(linen,[x,.019,1.255],[x+.016,.018,1.369+r(-.02,.02)],.015,.009,5)
 }
 for(const i of sides){
   const x=i*1.014
   timber.box(pine,x,.461,.274,.521,.117,.627,.044)
   for(let j of sides){
     timber.box(cedar,x,.25,.258+j*.216,.34,.467,.082)
     timber.box(cedar,.733*i,.443,-.163+j*.345,.103,.86,.121)
     rivet(decor,x+.127*j,.375,.538,.024)
   }
   timber.box(oak,.737*i,.667,-.127,.116,.133,.973)
 }
 timber.box(pine,0,.821,-.127,1.829,.117,1.046,.035)
 cloth(drapery,30,14,(u,v)=>[1.927*(u-.5),.898+.006*cos(u*PI*8),1.167*(v-.5)-.133],(u,v)=>u<.03||u>.97?lapis:cream)
 for(let i of sides){
    const surface=(u,v)=>[1.927*(u-.5),.898-.454*v+.029*v*sin(u*PI*7),-.133+i*(.584+.035*v*sin(TAU*5*u))]
    cloth(drapery,36,22,surface,(u,v)=>v>.746&&v<.833||v>.89&&v<.952?lapis:v>.61&&v<.7?0xfbc258:cream)
    for(let j=0;j<=21;j++){
      const p=surface(j/21,1);decor.bar(linen,p,[p[0],p[1]-.065,p[2]+.002],.011,.008,5)
    }
 }
 vessel(decor,0xd16526,.653,.897,-.321,.947,true)
 basket(decor,-.28,.894,-.183,.372,.121)
 // A glossy braided loaf with a golden crust.
 for(let i=0;i<7;i++)food.ball(i%2?0xe58a1f:0xfbaf33,-.288+.084*(i-3),1.063+.016*cos(i-.5),-.182+.058*(i%2),.088,.099,.163,[.164*(i%2?1:-1),i%2?.55:-.57,.02],fine?15:7,.236)
 if(fine)for(let i=0;i<28;i++)food.ball(0xffedab,r(-.536,-.027),1.148,r(-.25,-.092),.01,.007,.022,[0,r(-1,1),0],6)
 for(let j=0;j<4;j++){
    const x=.263+.112*sin(j*2.03),z=.112+.116*cos(j*2.03),h=.998+(j===3?.151:0)
    food.ball(j===1||j===3?0xdc2417:0xffb81c,x,h,z,.111,.112,.11,null,fine?15:7,.25)
    food.leaf(0x71972b,x,h+.092,z,.078,.122,[.47,0,1.32])
 }
 for(let x of [-.73,.721]){
    const z=.204
    decor.form(0xde892a,[[.9,.081],[.915,.08],[.935,.031],[1.058,.025],[1.109,.086],[1.198,.096],[1.194,.076],[1.149,.063],[1.137,.001]].map(([h,r])=>[h,r,r,z,x]),fine?18:9)
    decor.bar(0x902531,[x,1.15,z],[x,1.156,z],.062,.066,12)
    decor.ring(0xffcd45,x,1.191,z,.092,.009,[PI/2,0,0],14)
 }
 timber.mesh(root);drapery.mesh(root,fabric);decor.mesh(root);food.mesh(root,satin)
 return root
}
function shade(parent,r){
 const roof=node(parent,0,2.786,0),b=new Batch()
 const fine=isDetailed()
 // Stagger the fronds and reverse the second layer. A little light can get
 // through, particularly around the curling, leafy fringe.
 for(let j=-5;j<=5;j++){
   const x=j*.317,q=j%2===0?1:-1
   const reach=r(1.277,1.632)
   const h=r(.03,.14),dx=r(-.093,.1)
   palm(b,r,[[x,.036,-1.353*q],[x+dx,h+.153,-.524*q],[x,.14+.145*h,.916*q],[x-dx*1.82,-.092,q*reach]],.379,j%3===0?1.9:.93,14,[1,0,0],.101)
 }
 for(let side of sides){
   for(let j=-2;j<=2;j++){
     let z=.441*j
     palm(b,r,[[.682*side,.237,z],[1.225*side,.354,z+.116],[1.715*side,.163,z],[1.829*side,-.153,z-.028]],.245,1.84,8,[0,0,1],.06)
   }
   for(let j=0;j<10;j++){
      const x=j*.336-1.534
      const h=r(.137,.246)
      palm(b,r,[[x,h+.074,.39*side],[x+.121,h+.063,.835*side],[x-.043,.134,1.298*side],[x+r(-.144,.13),r(-.091,.015),1.584*side]],.245,j%2?1.2:2.53,7,[1,0,0],.09)
   }
 }
 // Top fronds bow across the lower thatch, with a few tips turned skyward.
 for(let j=-2;j<=2;j++){
   const x=.626*j
   const q=j%2===0?1:-1
   palm(b,r,[[x-.376,.232,-.68*q],[x,.374,-.334*q],[x+.462,.419,-.515*q],[x+.678,.274,-.925*q]],.299,2,11,[0,0,1],.064)
 }
 // Little fans of looser leaves break up the rim of the palm roof.
 for(let k=0;k<(fine?62:27);k++){
   const x=r(-1.66,1.66),z=(k%3?1:-1)*r(1.194,1.389)
   b.leaf([0x99bc1b,0x679f16,0x4a8522,0xb9c92c][k%4],x,r(.052,.151),z,r(.112,.23),r(.199,.464),[Math.sign(z)*r(1.73,2.41),r(-.389,.379),r(-.615,.527)],.192)
 }
 b.mesh(roof)
 return roof
}
function garland(parent){
 const g=node(parent,0,2.679,.989),b=new Batch()
 const fine=isDetailed()
 const string=u=>[u*1.556,-.432*(1-u*u)-.033,.057*cos(u*7)]
 b.tube(0xe29734,Array.from({length:15},(_,i)=>string((i-7)/7)),.017,6,29)
 for(let j=-5;j<=5;j++){
   const [x,y,z]=string(j/5.19)
   b.bar(gold,[x,y,z],[x,y-.129,z],.009,.009,6)
   b.ball(0xffc52d,x,y-.079,z,.031,.04,.031,null,8)
   if(j%3===0){
     for(let i=-1;i<=1;i++)b.put(grapeShape(i),i===0?0x779812:0x96b726,x,y-.08,z,.131,.163,.124,[.054,.19,.987*i])
     for(let i=0;i<10;i++)b.ball(i%2?0x9e3e9c:0x702473,x+.062*sin(i*2.39)*(1-i/13),y-.171-.026*i,z+.059*cos(i*2.39)*(1-i/11),.058,.062,.058,null,fine?12:6)
   }else{
     const col=j%2?0xe53414:0xffb40e
     b.ball(col,x,y-.216,z,.103,.116,.108,null,fine?18:8,.213)
     b.leaf(0x7aaa22,x,y-.121,z,.094,.141,[.041,0,1.14*(j%2?1:-1)])
     b.ball(0xffdd82,x-.042,y-.167,z+.089,.016,.011,.01,null,7)
   }
 }
 b.mesh(g,satin)
 return g
}
export function makeSukkah(parent){
 const root=node(parent),r=random(493)
 const frame=node(root),wall=node(root),frameWood=new Timber(),decor=new Batch(),rafters=new Timber()
 for(let i of sides){
    for(let j of sides){
        const x=1.61*i,z=j*1.13
        frameWood.box(pine,x,1.427,z,.161,2.856,.174,.037)
        frameWood.box(cedar,x,.136,z,.201,.267,.204,.029)
        frameWood.box(honey,x,2.81,z,.18,.072,.191,.023)
        for(const y of [.329,2.392])bind(decor,x,y,z,.106,3)
        if(j===1)rivet(decor,x,2.627,1.327,.044)
    }
    frameWood.box(cedar,0,2.63,i*1.246,3.639,.197,.143,.029)
    frameWood.box(0xca7122,1.628*i,2.69,0,.161,.169,2.818,.031)
    const w=reedWall(wall,2.191,r)
    w.rotation.y=-i*PI/2;w.position.x=i*1.612
    for(let j of sides)rafters.beam(oak,[i*1.591,2.077,j*1.135],[i*1.591,2.62,j*.656],.093)
 }
 reedWall(wall,3.135,r).position.z=-1.116
 for(let j=-2;j<=2;j++)rafters.box(cedar,j*.536,2.757,0,.113,.123,2.851,.023)
 const back=new Batch()
 const fabricPanel=(x,y,lift=0)=>[x,y,.061*cos(x*TAU*4/1.618)-.925+lift]
 cloth(back,44,36,(u,v)=>fabricPanel((u-.5)*1.618,2.524-1.832*v),(u,v)=>u<.06||u>.94||Math.abs(v-.174)<.024||Math.abs(v-.889)<.035?lapis:cream)
 const display=new Batch()
 // Embroidered border across the back panel, behind the fruit.
 for(let row of [0,1]){
   for(let j=-4;j<=4;j++){
     const x=j*.146
     cloth(back,4,4,(u,v)=>fabricPanel(x+.047*(u-v),1.83-row*.117+.047*(1-u-v),.006),()=>j%2?0xf2bd54:0x3676a4)
   }
 }
 back.mesh(wall,fabric)
 for(let i of sides){
   vessel(display,i>0?0xb55721:0xcb5e22,1.759*i,0,1.283,.921,i>0)
   sprout(display,r,1.757*i,.523,1.292,.94,9)
   for(let j=0;j<5;j++)blossom(display,r,1.769*i+r(-.128,.131),.531,1.286+r(-.094,.109),r(.631,1.138),j%2?0xfece34:0xe92c1b)
 }
 display.mesh(wall)
 frameWood.mesh(frame);decor.mesh(frame);rafters.mesh(wall)
 const drapes=sides.map(i=>curtain(wall,i))
 const table=matAndTable(root,r),roof=shade(root,r),festoon=garland(root)
 const ease=t=>t*t*(3-2*t)
 function pose(id,t){
   const phase=id==='built'?1:id==='build'?t:0,wind=id==='built'?TAU*t:0
   const posts=ease(clamp(phase/.25))
   frame.scale.y=.921+.079*posts
   for(let [o,start,duration] of [[wall,.147,.392],[roof,.411,.345],[festoon,.567,.321],[table,.679,.321]]){
     const k=clamp((phase-start)/duration),n=ease(k)
     o.visible=k>0
     if(o===roof){
       o.scale.setScalar(.01+.99*n)
       o.position.y=2.786+.654*sin(PI*k)
     }else o.scale.y=.001+.999*n+.065*sin(PI*k*3)*n
   }
   for(const [j,a] of drapes.entries())a.rotation.x=-.044-.042*sin(wind+.43*j)
   roof.rotation.z=.008*sin(wind)
   festoon.rotation.x=.148*sin(wind*2)
   festoon.rotation.z=.013*sin(wind)
 }
 pose('built',0)
 return {root,pose}
}
