import {Batch,PI,TAU,sin,cos,node,solid,satin,clamp,random} from './shape.js'
import {Timber,sides,honey,oak,pine,cedar,bronze,iron,linen,lapis,twine,cream,gold,carob,basket,rivet,bind,vessel,fabric,cloth,sprout,blossom} from './craft.js'
import {Masonry,dressed,stoneMat,pick} from './masonry.js'
import {isDetailed} from './detail.js'
import {grapeShape} from './foliage.js'

// A fired-clay spout leads into a low drinking trough at the oasis.
function makeOutlet(parent){
 const root=node(parent),m=new Batch(),n=isDetailed()?42:22
 const start=[1.052,.82,.688],end=[.62,.823,.511]
 m.bar(0xb4561d,end,start,.143,.106,n)
 m.bar(0xffb33e,[.974,.82,.659],start,.141,.138,n)
 m.bar(0x693a1c,start,[1.065,.82,.69],.096,.093,n)
 const bowl=node(root,1.448,0,.827)
 m.mesh(root,satin)
 const stone=new Batch()
 stone.form(0xe6b672,[[.008,.315],[.051,.394],[.102,.408],[.128,.376],[.221,.479],[.304,.512],[.364,.512],[.366,.441],[.297,.436],[.126,.319],[.07,.001]],n)
 stone.ring(0xffde91,0,.351,0,.48,.046,[PI/2,0,0],n)
 stone.ring(0xd18d44,0,.118,0,.41,.027,[PI/2,0,0],n)
 stone.mesh(bowl,solid)
 const fill=new Batch(),rings=new Batch()
 fill.bar(0x29cde1,[0,-.093,0],[0,0,0],.37,.443,n)
 const pool=fill.mesh(bowl,satin,false)
 rings.ring(0xb7fff4,0,.01,0,.275,.021,[PI/2,0,0],n)
 const ripple=rings.mesh(bowl,satin,false)
 const jet=node(root,...start),water=new Batch()
 for(let i=-1;i<=1;i++){
   const path=[]
   for(let j=0;j<=18;j++){
      const u=j/18
      path.push([.433*u+.027*i,-.543*u*u+.117*u,.132*u+i*.053])
   }
   water.tube(i===1?0x8bfbff:i?0x1b9cd3:0x2adeff,path,u=>(i?.027:.078)*(1-.48*u),8,19)
 }
 water.mesh(jet,satin,false)
 const drops=[]
 for(let j=0;j<8;j++){
    const b=new Batch()
    b.ball(j%2?0x38d2f6:0xbeffff,0,0,0,.028,.044,.028,null,7)
    drops.push(b.mesh(bowl,satin,false))
 }
 return {root,flow(k,t){
    const full=clamp((k-.26)/.74)
    jet.visible=k>0
    pool.visible=ripple.visible=full>.03
    pool.position.y=.137+.194*full+.006*cos(t*10)
    const fall=start[1]-pool.position.y+.016
    jet.scale.set(Math.min(1,k*2.6),fall/.426*Math.min(1,k*2.3),.956+.066*sin(t*8))
    const radius=.74+.26*full
    pool.scale.set(radius,1,radius)
    ripple.position.y=pool.position.y
    ripple.scale.setScalar(.711+.356*cos(t*8.24))
    for(const [j,drop] of drops.entries()){
       const u=(t*1.617+j*.171)%1,a=j*2.41
       drop.position.set(.277*u*sin(a),pool.position.y+(.28+.024*j)*4*u*(1-u),.29*u*cos(a))
       drop.scale.setScalar(full*(1-u*u))
    }
 }}
}
export function makeWell(parent,spring=false){
 const root=node(parent),b=new Masonry(),frame=new Timber(),hardware=new Batch(),r=random(319)
 const fine=isDetailed()
 for(let j=0;j<3;j++){
   const radius=.759,w=j===2?.404:.31,h=j===2?.239:.357,n=[8,9,8][j]
   for(let i=0;i<n;i++){
     const angle=TAU*(i+(j%2)*.5)/n,start=b.p.length
     b.block(r,j===2?pick(r,dressed):pick(r),0,j*.357+h*.5,radius,w*.017+TAU*radius/n,h+.005,w,.046,0,'well')
     // Bend the courses into a true hollow cylinder, including the inside edge.
     for(let k=start;k<b.p.length;k+=3){
       const a=angle+b.p[k]/radius,rad=b.p[k+2],nx=b.n[k],nz=b.n[k+2]
       b.p[k]=rad*sin(a);b.p[k+2]=rad*cos(a)
       b.n[k]=nx*cos(a)+nz*sin(a);b.n[k+2]=nz*cos(a)-nx*sin(a)
     }
   }
 }
 b.mesh(root,stoneMat)
 for(let i of sides){
   const x=.783*i
   frame.box(cedar,x,1.656,0,.171,1.87,.216,.028)
   frame.box(pine,x,2.521,0,.217,.093,.268,.022)
   for(let j of sides)frame.beam(oak,[x,1.472,0],[x,.919,j*.372],.089)
   bind(hardware,x,1.083,0,.141,3)
   bind(hardware,x,2.473,0,.133,2)
   hardware.bar(iron,[.645*i,2.24,0],[.915*i,2.24,0],.167,.153,16)
   hardware.bar(honey,[.913*i,2.24,0],[.953*i,2.24,0],.133,.116,16)
   rivet(hardware,x,1.476,.101,.037)
 }
 const spindle=node(root,0,2.24,0),wheel=new Batch()
 wheel.bar(oak,[-1.094,0,0],[1.166,0,0],.119,.12,18)
 for(let x of [-1.092,1.148])wheel.bar(pine,[x-.027,0,0],[x+.028,0,0],.107,.11,16)
 for(let j=-5;j<=5;j++){
    wheel.ring(j%2?0xd58535:twine,.058*j,0,0,.124,.032,[0,PI/2,.076],fine?24:12)
 }
 for(let i of sides)wheel.bar(cedar,[i*.351,0,0],[i*.398,0,0],.179,.164,16)
 wheel.box(0x7a3414,1.112,-.228,0,.086,.548,.103,.033)
 wheel.bar(iron,[1.069,-.451,0],[1.434,-.451,0],.041,.039,12)
 wheel.bar(0xe39c3a,[1.216,-.451,0],[1.431,-.451,0],.062,.067,12)
 wheel.ball(bronze,1.443,-.451,0,.044)
 wheel.mesh(spindle)
 const bucket=node(root,0,0,.138),pail=new Batch(),cord=new Batch()
 cord.bar(twine,[0,0,0],[0,1,0],.023,.021,7)
 const string=cord.mesh(root)
 for(let j=0;j<12;j++){
   const a=j*TAU/12
   pail.box(j%2?pine:cedar,.208*sin(a),.186,.208*cos(a),.119,.37,.038,.013,[0,a,0])
 }
 for(let h of [.061,.301]){
   pail.bar(iron,[0,h,0],[0,h+.037,0],.235,.235,24)
   if(fine)for(let j=0;j<6;j++)pail.ball(gold,.234*sin(j*PI/3),h+.018,.234*cos(j*PI/3),.013,.014,.013,null,8)
 }
 pail.tube(iron,[[-.224,.306,0],[-.205,.471,0],[0,.552,0],[.205,.471,0],[.224,.306,0]],.021,8,16)
 pail.ring(gold,0,.556,0,.038,.013,null,16)
 pail.mesh(bucket)
 const liquid=new Batch()
 liquid.bar(0x3ecfd6,[0,.341,0],[0,.356,0],.192,.191,22)
 const drink=liquid.mesh(bucket,satin)
 const water=new Batch()
 water.bar(0x108faa,[0,.514,0],[0,.591,0],.644,.641,40)
 const surface=water.mesh(root,satin)
 const wave=new Batch()
 wave.ring(0x99f5ee,0,.602,.108,.293,.011,[PI/2,0,0],32)
 const ripple=wave.mesh(root,satin,false)
 const decor=new Batch()
 vessel(decor,0xd5742d,-.995,0,.572,1.126,true)
 vessel(decor,0xc35924,-.692,0,.88,.71,false)
 for(let k=0;k<18;k++){
    const a=k*.375,d=r(.86,1.017),x=d*sin(a),z=d*cos(a)
    if(k%3===1)bushStone(decor,r,x,z)
    if(Math.abs(x)>.36)sprout(decor,r,x,.014,z,.859,5)
    if(k>=2&&k<6)blossom(decor,r,x,.047,z,1.13,[0xffc840,0xf23720,0xffeecc][k%3])
 }
 const path=[]
 for(let j=0;j<20;j++){
    const a=j*.581,x=-.795+.168*sin(a),y=.774+.087*j,z=.17*cos(a)
    path.push([x,y,z])
    if(j%2||fine)decor.put(grapeShape(j%3-1),j%2?0x5b8a26:0x97bc23,x,y,z,.193,.242,.18,[0,a,(j%2?.94:-.52)],.14)
 }
 decor.tube(0x456a22,path,.016,6,36)
 frame.mesh(root);hardware.mesh(root,satin);decor.mesh(root)
 const outlet=spring||fine?makeOutlet(root):null
 function flow(k,t){
    surface.visible=drink.visible=k>.22
    surface.position.y=ripple.position.y=outlet?.root.visible ? .29*k : 0
    outlet?.flow(k,t)
 }
 function pose(id,t){
    const repair=id==='repair'
    if(outlet)outlet.root.visible=spring||repair
    if(!spring)flow(repair?clamp((t-.114)*4.27):1,t*4)
    const draw=id==='draw',u=draw?sin(PI*t)**2:0
    const height=1.398-1.043*u+.017*cos(t*TAU)
    bucket.position.y=height
    spindle.rotation.x=(height-1.398)/.154
    bucket.rotation.y=.085*sin(TAU*t)
    string.position.set(0,height+.555,.138)
    string.scale.y=2.24-height-.555
    ripple.visible=u>.734
    ripple.scale.setScalar(1+.381*sin(TAU*t*2));ripple.scale.y=1
 }
 pose('idle',0)
 return {root,pose,flow}
}
function bushStone(b,r,x,z){
 b.ball(pick(r,dressed),x,.028,z,.147,.091,.102,[0,r(0,TAU),0],9)
}

// The horizontal beam takes up the linen as a wooden shuttle passes through
// the two banks of warp. The coil beside it is the player's finished rope.
export function makeBench(parent){
 const root=node(parent),table=new Timber(),trim=new Batch(),fibre=new Batch(),r=random(543)
 const fine=isDetailed()
 for(const i of sides){
    const x=i*.839
    for(const j of sides){
       const z=.349*j
       table.beam(j<0?oak:cedar,[1.036*x,0,z*1.184],[x,.778,z],.152)
       table.beam(oak,[x,.357,z],[.663*x,.746,z],.083)
       table.box(cedar,x,.686,z*1.117,.251,.097,.225,.016)
       if(j>0){rivet(trim,x,.676,.509,.029);bind(trim,x*1.031,.115,.4,.097,2)}
    }
    table.box(oak,x,.374,0,.114,.109,.813,.016)
    table.box(pine,x,.399,.451,.075,.073,.074,.012)
 }
 table.box(oak,0,.349,0,1.949,.118,.132)
 table.box(cedar,0,.69,.361,1.716,.159,.108)
 for(let j=-1;j<=1;j++)table.box(j===0?0xe09b4f:pine,0,.808,.36*j,2.34,.151,.359,.026)
 const frame=node(root,-.141,.882,.078),sidesOfLoom=new Timber(),parts=new Batch()
 frame.rotation.x=-.237
 for(const i of sides){
   const x=.649*i
   sidesOfLoom.box(cedar,x,.565,0,.119,1.27,.124,.019)
   sidesOfLoom.beam(oak,[x,.052,-.413],[x,.691,0],.073)
   sidesOfLoom.box(0xe19134,x,1.175,0,.143,.064,.151,.014)
   bind(parts,x,.877,0,.076,3)
   for(const y of [.164,1.039]){
      parts.bar(oak,[x,y,0],[x*1.226,y,0],.084,.077,12)
      parts.bar(honey,[x*1.221,y,0],[x*1.256,y,0],.059,.055,12)
      rivet(parts,x,y,.057,.031)
   }
 }
 parts.bar(pine,[-.665,1.039,0],[.665,1.039,0],.055,.055,15)
 const roller=node(frame,0,.164,0),beam=new Batch()
 beam.bar(cedar,[-.648,0,0],[.648,0,0],.068,.068,14)
 for(let i of sides)beam.bar(0xe6a040,[i*.538,0,0],[i*.584,0,0],.092,.092,13)
 beam.mesh(roller)
 for(let k=-13;k<=13;k++){
   let x=k*.038,z=k%2?.033:.049
   parts.bar(k%2?0xeeb457:linen,[x,.18,z],[x,1.042,z],.011,.01,5)
   parts.ring(cream,x,1.039,0,.054,.012,[0,PI/2,0],fine?14:7)
 }
 const fabricWoven=new Batch()
 cloth(fabricWoven,50,40,(u,v)=>[u-0.5,1-v,.083+.007*cos(25*TAU*u)+.009*sin(21*v)],(u,v)=>{
   const d=Math.abs((u*5)%1-.5)+Math.abs(v-.534)*3.45
   if(v<.07||v>.928||u<.03||u>.97||Math.abs(v-.26)<.047||Math.abs(v-.795)<.047)return lapis
   if(v>.145&&v<.196||v>.863&&v<.891||d<.139)return honey
   if(d<.428&&d>.287)return 0x146e9b
   return cream
 })
 const linenPanel=fabricWoven.mesh(frame,fabric)
 linenPanel.position.y=.109
 const shuttle=node(frame),bobbin=new Batch()
 bobbin.tube(0x18599e,[[0,.018,0],[.033,-.03,-.029],[.046,-.092,-.054],[.013,-.15,-.054]],.008,5,9)
 bobbin.bar(oak,[0,.008,-.028],[0,.008,-.118],.026,.021)
 bobbin.ball(0x8c4416,0,0,0,.205,.038,.044,null,16)
 bobbin.bar(0xeba040,[-.127,0,.014],[.123,0,.014],.04,.04,11)
 for(let i=-3;i<=3;i++)bobbin.ring(i%2?0x1787b7:lapis,i*.022,0,.021,.039,.014,[0,PI/2,0],10)
 bobbin.mesh(shuttle)
 // Spare spools of blue and saffron thread and a basket of hand-spun yarn.
 for(const [x,z,col,h] of [[-.935,.319,lapis,.26],[-1,-.017,0xea5c16,.387],[.934,-.266,0x158882,.317]]){
   for(let y of [.899,.899+h])trim.bar(cedar,[x,y-.015,z],[x,y+.017,z],.113,.114,14)
   trim.bar(twine,[x,.898,z],[x,.952+h,z],.043,.041,10)
   for(let j=0;j<6;j++)fibre.ring(j%2?col:col+0x091300,x,.915+h*(j+.25)/6,z,.079,.109*h,[PI/2,0,0],fine?16:8)
 }
 basket(fibre,-.412,0,.301,.327,.285)
 for(let i=0;i<4;i++){
   const x=-.408+.16*sin(i*2.4),y=.288+.051*i,z=.304+.138*cos(i*2.4)
   const color=[linen,honey,lapis,twine][i]
   fibre.ball(color,x,y,z,.134,.127,.135,null,fine?14:8)
   if(fine)for(let k=-3;k<=3;k++)fibre.ring(color,x,y+.022*k,z,.136-.002*k*k,.009,[PI/2+.24*i,.21,.18],16)
 }
 // A hand-tied sheaf leans against the bench.
 for(let j=0;j<(fine?34:15);j++){
   const a=j*2.4,x=1.068+r(-.114,.114),z=.442+r(-.112,.112),y=r(.536,.803)
   const tip=[1.043+.178*cos(a),y,.368+.154*sin(a)]
   fibre.tube(j%2?0xe09a2b:0xf9c25a,[[x,.015,z],[1.064+.049*cos(a),.352,.414+.052*sin(a)],tip],.014,5,6)
   fibre.ball(j%2?0xf2ae30:twine,...tip,.028,.067,.029,[.197,0,-.27*cos(a)],7)
 }
 for(let i=-1;i<=1;i++)fibre.ring(i?lapis:0x228bc3,1.065,.344+.032*i,.41,.077,.021,[PI/2,0,0],14)
 const cord=new Batch()
 const coilPoints=[]
 for(let j=0;j<=96;j++){
    let a=j/96*TAU*4
    coilPoints.push([.239*sin(a),.038+.276*j/96,.238*cos(a)])
 }
 coilPoints.push([.139,.29,.211],[.286,.131,.185],[.244,.045,.273],[.056,.037,.338])
 cord.tube(0xd4892a,coilPoints,.039,8,fine?188:78)
 if(fine)for(let j=0;j<2;j++){
   const yarn=[]
   for(let k=0;k<=432;k++){
     let t=k/432,a=t*TAU*4,v=a*15+j*PI,r=.24+.018*sin(v)
     yarn.push([r*sin(a),.038+.276*t+.018*cos(v),r*cos(a)])
   }
   cord.tube(j?0xf8c969:0xffdd80,yarn,.022,5,432)
 }
 const coil=cord.mesh(root)
 coil.position.set(.729,.893,.15)
 table.mesh(root);trim.mesh(root,satin);fibre.mesh(root)
 sidesOfLoom.mesh(frame);parts.mesh(frame)
 function pose(id,t){
   const u=id==='done'?1:id==='weave'?clamp(t):0
   const height=.277+.465*u
   linenPanel.scale.y=height
   shuttle.position.set(-.434*cos(u*TAU*3),.25+height,.132)
   shuttle.rotation.z=.054*sin(u*TAU*3)
   roller.rotation.x=-u*TAU*1.155
   coil.visible=u>0
   coil.scale.set(1,.001+.999*u,1)
   coil.rotation.y=TAU*2*(1-u)
 }
 pose('bare',0)
 return {root,pose}
}
