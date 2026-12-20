import {wildflower,trailingBlossoms} from './flowers.js'
import {arbor} from './arbor.js'
import * as T from 'three'
import {Batch,node,PI,TAU,cos,sin,clamp,random,leaves,solid,satin,bright} from './shape.js'
import {isDetailed} from './sculpt.js'
import {Masonry,stoneMat,pick,dressed,cut,archPath,voussoirs} from './masonry.js'
import {wood,oak,honey,rope} from './items.js'

const sides=[-1,1],linen=0xffefc8,bronze=0x5d3323,ochre=0xb07b4d,clay=0xc45629
const brass=0xffb52f,ink=0x292237
const palette=[
 [0x114b91,0x1579bb,0x2c91cb,0x176eb6],
 [0x0e575c,0x138382,0x239b89,0x148577],
 [0x16488b,0x1f61a7,0x2982c7,0x185cb0]
]
// Front wall is in +Z. The remaining three walls are independent, so
// the side door reveal and the interior can be seen as the door swings.
const cx=-.5,rad=.656,spring=1.965,threshold=.216
const front=1.234,back=-1.79,half=2.22,top=3.21
function walls(root,r){
 const b=new Masonry()
 const cutout=new T.Shape()
 cutout.moveTo(-half+.148,0);cutout.lineTo(cx-rad,0)
 cutout.lineTo(cx-rad,spring);cutout.absarc(cx,spring,rad,PI,0,true)
 cutout.lineTo(cx+rad,0);cutout.lineTo(half-.148,0)
 cutout.lineTo(half-.148,top);cutout.lineTo(-half+.148,top);cutout.closePath()
 cut(b,ochre,cutout,front-.29,.204,0)
 b.box(0xa9774c,0,top/2,back+.18,4.35,top,.203)
 for(const side of sides)b.box(0xac7e51,side*(half-.18),top/2,-.27,.212,top,2.86)
 const heights=[0,.524,1.056,1.495,1.966,2.352,2.769,top]
 for(let row=0;row<heights.length-1;row++){
   const h=heights[row+1]-heights[row],y=heights[row]+h*.5
   const corner=row%2?.389:.718
   for(let side of sides)for(let end of isDetailed()?[front,back]:[front]){
     const z=end+(end===front?-1:1)*(row%2?.293:.177)
     b.block(r,pick(r,dressed),side*(half-corner/2),y,z,corner+.012,h+.005,row%2?.639:.398,.058)
   }
   const lay=(a,end,f)=>{
     for(let u=a;u<end-.025;){
       const w=r(.517,1.317),length=end-u<w+.323?end-u:w
       f(u+length*.5,length);u+=length
     }
   }
   const long=half-corner
   const face=(x,w)=>b.block(r,pick(r),x,y,front-.118+r(-.024,.02),w+.009,h+.006,.245,r(.049,.078),r(-.013,.013),'dress')
   if(heights[row]<spring+rad){
     const dx=Math.sqrt(Math.max(0,rad*rad-Math.max(0,heights[row]-spring)**2))+.127
     lay(-long,cx-dx,face);lay(cx+dx,long,face)
   }else lay(-long,long,face)
   if(isDetailed())lay(-long,long,(x,w)=>b.block(r,pick(r),x,y,back+.112+r(-.017,.018),w+.005,h+.005,.244,r(.04,.067),0,'back'))
   const d=row%2?.592:.341
   for(let side of sides)lay(back+d,front-d,(z,w)=>b.block(r,pick(r),side*(half-.116+r(-.017,.017)),y,z,.243,h+.003,w+.01,r(.046,.071),0,side<0?'left':'right'))
 }
 // Thick stone jambs are proud of the rough courses around the doorway.
 for(let side of sides){
   for(let i=0;i<4;i++){
     const h=(spring-threshold)/4,w=i===0?.352:.278+r(-.006,.024)
     b.block(r,pick(r,dressed),cx+side*(rad+w/2),threshold+h*(i+.5),1.191,w,h-.006,.48,.036)
   }
   b.block(r,0xffe3ac,cx+side*(rad+.137),spring-.042,1.211,.354,.106,.522,.024)
 }
 voussoirs(b,r,cx,spring,1.011,rad+.015,.272,.442,11)
 b.block(r,0xf4c681,cx,.062,1.7,2.067,.128,.682,.048)
 b.block(r,0xffdfa4,cx,.147,1.353,1.868,.149,.764,.04)
 for(const end of [front,back])for(let j=-3;j<=3;j++){
   b.block(r,pick(r,dressed),j*.658,top+.083,end-.066*Math.sign(end),.658,.191,.376,.045)
 }
 for(const i of sides)for(let j=-2;j<=2;j++){
   b.block(r,pick(r,dressed),i*2.124,top+.083,-.279+j*.504,.335,.192,.512,.04)
 }
 b.mesh(root,stoneMat)
}
function roof(root,r,variant){
 const b=new Masonry()
 b.box(0xeac18b,0,3.19,-.27,4.36,.212,2.99,.096)
 // Low plaster dome over the main room with a raised stone ring.
 const center=-.19,cz=-.285
 b.form(0xf7d099,[[3.24,1.662,1.389,cz,center],[3.378,1.67,1.377,cz,center],[3.427,1.58,1.33,cz,center]],isDetailed()?64:28)
 const vault=[]
 for(let j=0;j<=20;j++){
   const a=PI*.5*j/20
   vault.push([3.357+sin(a)*(variant===1?.633:.895),1.59*cos(a),1.312*cos(a),cz,center])
 }
 b.form(0xffe9bc,vault,isDetailed()?64:30,.04)
 // Little square flue with an overhanging cap, off centre to the rear.
 for(let k=0;k<4;k++)b.block(r,pick(r),1.53,3.399+k*.23,-1.06,.527,.239,.51,.037)
 b.block(r,0xb06b36,1.53,4.199,-1.06,.588,.086,.59,.019)
 b.block(r,0xf9d19b,1.53,4.285,-1.06,.647,.129,.638,.034)
 b.box(0x633627,1.53,4.352,-1.06,.395,.018,.38,.008)
 b.mesh(root,stoneMat)
}
export function door(root,colors=palette[0]){
 const panel=node(root,cx-rad+.042,threshold,1.232),b=new Batch(),hardware=new Batch()
 const radius=rad-.042,y=spring-threshold
 cut(b,colors[0],archPath(radius,0,y,radius+.004),-.085,.087,.009)
 for(let i=0;i<7;i++){
   const w=radius*2/7,a=i*w+.012,end=a+w-.022
   const shape=new T.Shape()
   shape.moveTo(a,.023);shape.lineTo(end,.023)
   for(let j=0;j<=6;j++){
     const x=end+(a-end)*j/6
     shape.lineTo(x,y+Math.sqrt(Math.max(0,radius**2-(x-radius)**2)))
   }
   shape.closePath()
   cut(b,colors[[1,3,1,2,1,3,1][i]],shape,-.01,.051,.008)
   if(isDetailed())for(let k=0;k<2;k++){
     const x=a+.06+.062*k,from=.153+.028*(i%3)+.34*k
     b.tube(k?colors[3]:colors[2],[[x,from,.042],[x+.016,from+.56,.042],[x-.004,from+1.1,.042]],.004,4,9)
   }
 }
 for(let h of [.298,1.56]){
   b.box(colors[0],radius,h,.071,radius*2.005,.152,.097,.031)
   b.box(colors[2],radius,h+.048,.123,1.18,.021,.011,.005)
   hardware.box(bronze,.206,h,.129,.425,.069,.031,.016)
   hardware.box(0x864025,.009,h,.091,.068,.209,.14,.021)
   hardware.ball(bronze,.414,h,.127,.063,.063,.022)
   for(let x of [.079,.221,.416,1.102])hardware.ball(brass,x,h,.154,.023,.023,.016,null,9)
 }
 if(isDetailed())for(let v of [.404,1.284]){
   b.box(0x123773,radius,v,-.107,1.196,.124,.047,.019)
   for(let x of [.081,1.054])hardware.ball(brass,x,v,-.134,.021,.021,.021,null,7)
 }
 if(isDetailed())for(let j=0;j<6;j++)b.box(colors[3],(j+1)*radius*2/7,.891,-.096,.017,1.662,.012,.003)
 b.mesh(panel)
 const hole=radius*1.58
 hardware.box(0x113768,hole,.935,.059,.148,.207,.045,.028,[0,0,-.34])
 hardware.ball(0xd47615,hole,.95,.105,.083,.078,.046)
 hardware.ball(brass,hole,.961,.153,.048,.047,.041)
 hardware.ring(0xf9ae28,hole,.849,.165,.115,.026,null,26)
 // Slim, capped mezuzah case on the right jamb.
 const casework=new Batch()
 casework.box(0x984620,cx+rad+.108,1.565,1.454,.076,.338,.051,.017,[0,0,.156])
 for(let i of sides)casework.box(brass,cx+rad+.108-i*.024,1.565+i*.147,1.457,.081,.045,.055,.012,[0,0,.156])
 casework.mesh(root,satin)
 hardware.mesh(panel,satin)
 return panel
}

function windowFrame(root,x,y,z,turn,colors,r,withShutters=true){
 const frame=node(root,x,y,z)
 frame.rotation.y=turn
 const b=new Masonry(),woodwork=new Batch(),light=new Batch()
 const shutters=[],radius=.371,h=.644
 cut(woodwork,0x4f2c20,archPath(0,0,h,radius+.028),-.044,.111,.008)
 cut(light,0xffc253,archPath(0,.034,h,radius-.035),.07,.015,.008)
 voussoirs(b,r,0,h,-.081,radius+.025,.159,.217,7)
 for(let side of sides){
   for(let j=0;j<3;j++)b.block(r,pick(r,dressed),side*.46,(j+.5)*h/3,.037,.143,h/3,.191,.024)
   woodwork.box(oak,.169*side,h*.51,.112,.037,h*1.04,.058,.009)
   woodwork.bar(oak,[0,h,.102],[side*.24,h+.244,.102],.022,.021,6)
   if(withShutters){
     const hinge=node(frame,side*.398,0,.159)
     const shutter=new Batch()
     for(let j=0;j<3;j++)shutter.box(j%2?colors[1]:colors[3],side*(j+.5)*.122,h*.5,0,.122,h+.03,.078,.024)
     for(let v of [.116,.51]){
       shutter.box(colors[0],side*.183,v,.044,.371,.074,.054,.016)
       for(let u of [.058,.31])shutter.ball(0xffcc6d,side*u,v,.073,.013,.013,.01,null,7)
     }
     shutter.mesh(hinge)
     shutters.push({hinge,side})
   }
 }
 for(let v of [.337,h])woodwork.box(0x773522,0,v,.114,.761,.051,.078,.011)
 woodwork.box(oak,0,.507,.099,.049,.965,.077,.014)
 b.block(r,0xffdfa2,0,-.018,.062,1.234,.157,.364,.038)
 b.mesh(frame,stoneMat);woodwork.mesh(frame)
 const warm=light.mesh(frame,bright,false,false)
 return {shutters,frame,warm}
}

function planter(b,x,y,z,s=1,paint=true){
 const shape=(h,w)=>[y+h*s,w*s,w*s,z,x]
 const bands=(h,w,col)=>b.ring(col,x,y+h*s,z,w*s,.017*s,[PI/2,0,0],isDetailed()?30:15)
 b.form(paint?0xe79c50:0xbe5425,[[.01,.144],[.04,.17],[.117,.181],[.206,.244],[.335,.263],[.415,.242],[.48,.184],[.54,.181],[.554,.21],[.59,.211],[.607,.174],[.572,.161],[.496,.142],[.493,.001]].map(v=>shape(...v)),isDetailed()?32:15)
 b.bar(0x622e1a,[x,y+.506*s,z],[x,y+.557*s,z],.159*s,.157*s,15)
 bands(.558,.203,paint?0x1e5282:0xe78d41)
 bands(.073,.173,paint?0xac5427:0x834422)
 for(let i of sides)b.tube(paint?0xcf6f2d:0x9a3f20,[[x+i*.187*s,y+.5*s,z],[x+i*.295*s,y+.47*s,z],[x+i*.289*s,y+.314*s,z],[x+i*.209*s,y+.28*s,z]],s*.032,7,9)
 if(!paint)return
 b.form(linen,[[.211,.249],[.332,.27],[.421,.248]].map(v=>shape(...v)),isDetailed()?32:15)
 for(let h of [.222,.414])bands(h,.248,0x145993)
 for(let j=0;j<14;j++){
   const a=j*TAU/14
   b.ball(0x1866a0,x+.266*s*sin(a),y+.312*s,z+.266*s*cos(a),.029*s,.068*s,.014*s,[0,a,j%2?.68:-.68],7)
 }
}

const leafColors=[0x356829,0x5c8e1d,0x87a823,0xa5b825,0xc0ce36]
function posy(b,r,x,y,z,s=1,tone=0){
 wildflower(b,r,x,y,z,s*.877,['red','gold','white','pink'][tone%4],false)
}
function spray(b,r,x,y,z,scale,n){
 for(let j=0;j<n;j++){
   const a=j*2.39
   b.leaf(pick(r,leafColors),x+.037*cos(a),y,z+.031*sin(a),scale*r(.115,.217),scale*r(.218,.494),[r(-1,1),a,r(-1.64,1.64)],.26)
 }
}
function flowerBox(frame,r){
 const box=new Batch()
 box.box(clay,0,.118,.216,1.045,.207,.327,.054)
 box.box(0xef8b3d,0,.208,.216,1.088,.086,.369,.026)
 box.box(0x6e301f,0,.254,.216,1.002,.014,.286,.008)
 for(let i of sides)box.box(oak,i*.37,-.126,.133,.073,.215,.196,.016,[.411,0,0])
 const a=new Batch()
 for(let i=0;i<9;i++){
   const x=(i-4)*.111
   spray(a,r,x,.249,.236,.75,6)
   if(isDetailed()||i%2===0)posy(a,r,x,.253,.343,r(.63,.99),[0,3,2,0,1,0,3,2,0][i])
 }
 for(let i=0;i<3;i++){
   let x=i===0?-.405:i===1?.412:.107
   for(let j=0;j<(i===2?3:6);j++)a.leaf(pick(r,leafColors),x+.023*sin(j*2),.31-.076*j,.428,.129,.148,[.06,0,PI+(j%2?-.71:.71)],.18)
 }
 for(let i of [-1,1])trailingBlossoms(a,r,i*.381,.262,.412,.634,5)
 box.mesh(frame);a.mesh(frame,leaves,false)
}

function furnishings(root,r,colors){
 const b=new Batch(),t=new Batch()
 // The far wall, an ochre floor and a little shelf of vessels are visible
 // through the arched opening from the turntable.
 b.box(0x774125,0,1.48,-.6,4.25,3.02,1.62,.034)
 if(isDetailed()){
 b.box(0xb97538,0,.093,.731,3.99,.19,.835,.03)
 b.box(0x873526,cx,.199,.774,1.061,.032,1.176,.012)
 for(let i=0;i<4;i++)b.box(i%2?0xeb8e24:0xf4c16a,cx,.222,.83+i*.083,1.023,.022,.036,.006)
 b.box(0x4f2519,-.454,.918,.416,2.179,.096,.412,.028)
 planter(b,-.187,.984,.381,.792,true)
 planter(b,-.706,.984,.381,.561,false)
 for(let i=0;i<4;i++)b.ring(0xeeb45b,-.376,.368+i*.07,.42,.265,.04,[PI/2,0,0],12)
 b.box(0x5c3226,-.376,.275,.42,.47,.18,.48,.08)
 b.box(0xffc962,-.477,2.108,.254,.676,.426,.016,.007)
 for(let j=-1;j<=1;j++)b.box(0x5d2a19,-.477+.166*j,2.108,.286,.033,.435,.052,.007)
 }
 planter(b,-1.716,0,1.674,1.37,true)
 planter(b,1.68,0,1.704,1.18,false)
 planter(b,1.17,0,1.602,.813,true)
 for(let k=0;k<4;k++){
   const x=-1.719+.044*k,z=1.694+.068*cos(k*4)
   spray(t,r,x,.785,z,1.17,13)
   spray(t,r,1.646+.04*k,.637,z,1.17,11)
   if(isDetailed()||k%2===0)posy(t,r,1.553+.114*k,.612,z+.072,1.58,k===2?1:0)
 }
 // A twisted olive growing in the large painted jar.
 b.tube(0x633218,[[-1.72,.76,1.677],[-1.79,.965,1.685],[-1.727,1.258,1.699]],u=>.048-.031*u,7,9)
 for(let j=0;j<9;j++){
   const a=j*2.4,h=1.21+.179*sin(a*1.87)
   const x=-1.73+.307*cos(a),z=1.669+.233*sin(a)
   b.bar(oak,[-1.762,.99,1.68],[x,h,z],.027,.011,5)
   for(let k=0;k<11;k++)t.leaf([0x265438,0x688128,0x7da736,0x567639][k%4],x,h,z,.099,r(.16,.331),[r(-1,1),k*1.78,r(-2.16,2.16)],.12)
 }
 if(isDetailed())for(let side of sides)for(let k=0;k<7;k++){
    const x=side*r(2.127,2.48),z=r(-1.7,1.49)
    b.ball(pick(r,dressed),x,.015,z,r(.101,.24),r(.057,.133),r(.081,.224),null,8)
    spray(t,r,x,.048,z,.79,7)
    if(k%3===1)posy(t,r,x,.081,z,1.05,k)
 }
 b.mesh(root);t.mesh(root,leaves,false)
}

function porch(root,r){
 const wall=new Batch(),glass=new Batch(),metal=new Batch()
 const x=-1.743
 wall.box(bronze,x,2.425,1.275,.15,.34,.122,.031)
 wall.tube(0x472319,[[x,2.341,1.268],[x,2.526,1.46],[x,2.577,1.698],[x,2.504,1.814],[x,2.436,1.759]],.027,8,14)
 const hook=node(root,x,2.473,1.756)
 metal.ring(0x5e3524,0,-.077,0,.068,.015,null,16)
 metal.ball(brass,0,-.158,0,.057,.048,.057,null,9)
 metal.form(0x693319,[[-.278,.189],[-.249,.184],[-.22,.12],[-.169,.054],[-.159,0]],8)
 metal.ring(0xe8932d,0,-.285,0,.164,.014,[PI/2,0,0],8)
 glass.form(0xffdf73,[[-.588,.105],[-.288,.157]],8)
 for(let i=0;i<4;i++){
   const a=TAU*(i+.5)/4
   metal.bar(bronze,[.113*sin(a),-.576,.113*cos(a)],[.161*sin(a),-.27,.161*cos(a)],.016,.02,6)
 }
 metal.form(bronze,[[-.656,.019],[-.631,.076],[-.598,.128],[-.561,.128],[-.548,.102]],8)
 metal.ball(brass,0,-.646,0,.037,.048,.037,null,9)
 for(let i of sides){
   const xx=2.52+i*.019
   wall.bar(0x884822,[xx+.312,0,.429+i*.364],[xx-.2,3.663,.429+i*.364],.047,.042)
   for(let j of [1,7])wall.ring(rope,xx+.312-.052*j,.376*j,.429+i*.364,.048,.014,[1.61,0,.142],10)
 }
 for(let i=0;i<9;i++){
    const y=.292+.367*i,xx=2.843-y*.14
    wall.bar(i%2?0xa55423:0xac6029,[xx,y,.011],[xx,y,.849],.044,.041,8)
 }
 wall.mesh(root);metal.mesh(hook,satin);glass.mesh(hook,bright,false,false)
 return hook
}

export function makeHouse(parent,variant=0){
 const root=node(parent),r=random(4533+variant*397),colors=palette[variant%3]
 walls(root,r);roof(root,r,variant)
 const cascade=new Batch()
 for(let j=0;j<(isDetailed()?6:3);j++){
   const x=2.162-j*.13
   trailingBlossoms(cascade,r,x,3.434,1.761,1.04-.055*j,10-j)
   wildflower(cascade,r,x,3.234,1.595,1.047,'pink',false)
 }
 cascade.mesh(root,solid,false)
 const panel=door(root,colors),light=porch(root,r),breeze=arbor(root,731+variant)
 const windows=[
   windowFrame(root,1.264,1.144,1.279,0,colors,r),
   ...isDetailed()?[windowFrame(root,-2.251,1.337,-.22,-PI/2,colors,r),
   windowFrame(root,2.251,1.375,-.925,PI/2,colors,r,false),
   windowFrame(root,-.575,1.151,back-.036,PI,colors,r)]:[]
 ]
 for(let j of isDetailed()?[0,1,3]:[0])flowerBox(windows[j].frame,r)
 furnishings(root,r,colors)
 function pose(id,t){
   const open=id==='welcome'?clamp(Math.min(t,1-t)*3.45):0
   const wind=id==='gust'?2.12:1
   breeze(t,wind)
   light.rotation.z=.102*sin(TAU*t)*wind+.048*sin(2*TAU*t)
   light.rotation.x=.048*cos(TAU*t)
   panel.rotation.y=-1.46*open*open*(3-2*open)
   for(let {shutters} of windows)for(let {hinge,side} of shutters){
     hinge.rotation.y=-side*(.367+.045*sin(TAU*t+side*.6)+(id==='shutters'?2.64*sin(PI*t)**2:0))
   }
 }
 pose('idle',0)
 return {root,pose}
}
