import {coat,blaze} from './coat.js'
import {Smooth as Batch,sculpt,velvet,isDetailed} from './sculpt.js'
import {Vector3, Quaternion, CatmullRomCurve3, SphereGeometry, ShaderMaterial, Mesh} from 'three'
import {clamp,node,PI,TAU,sin,cos,abs,max,solid,satin,bright} from './shape.js'
const white=0xfff6df, cream=0xf0cc8d, brown=0xa2542c, coffee=0x4a2720, black=0x21181c
export const goatClips=[['curious','Curious',3.3],['prance','Prance',1.85],['walk','Patrol',.86],['graze','Graze',2.6],['warn','Paw',.8],['charge','Charge',.4],['dizzy','Stunned',2],['rise','Get up',.55]]
// +Z is the nose, like the boy. The hooves, bell, ears and tail have independent pivots.
export function makeGoat(parent){
 const root=node(parent),pivot=node(root),body=node(pivot,0,.53,-.087)
 let b=new Batch()
 sculpt('goat',body,[
   [0,.035,-.041,.356,.345,.536],[0,.137,.332,.275,.317,.269,.14],[0,.078,-.343,.321,.306,.276,.103],[0,.252,.403,.248,.344,.225,.056,[.46,0,0]]
 ],0xffffff,coat,.016)
 b.bar(0xd33222,[0,.254,.402],[0,.36,.451],.266,.26,20)
 for(let i of [-1,1])b.ball(0xffc840,.25*i,.315,.493,.033)
 b.mesh(body)
 const bell=node(body,0,.188,.655)
 const clapper=new Batch()
 clapper.form(0xffb51b,[[-.174,.124],[-.155,.122],[-.1,.084],[-.037,.079],[-.012,.052],[0,.001]],14)
 clapper.ball(coffee,0,-.178,0,.048)
 clapper.ring(0xffde69,0,-.151,0,.12,.012,[PI/2,0,0])
 clapper.mesh(bell,satin)
 const tail=node(body,0,.218,-.515)
 const tuft=new Batch()
 tuft.ball(white,0,.094,-.079,.083,.16,.091,[-.63,0,0])
 tuft.ball(cream,.004,.193,-.136,.051,.073,.067,[-.73,0,0])
 tuft.mesh(tail)
 const neck=node(body,0,.357,.322),head=node(neck,0,.179,.21)
 b=new Batch()
 head.scale.setScalar(1.085)
 sculpt('kid',head,[
   [0,.027,-.006,.354,.325,.326],[0,-.093,.097,.318,.199,.202,.081],
   [0,-.151,.269,.204,.155,.148,.087],
   [0,-.298,.164,.077,.099,.079,.041,[.55,0,0]],
   ...[-1,1].map(i=>[i*.079,-.131,.298,.126,.09,.116,.043])
 ],0xffffff,blaze,.0077)
 // Soft little heart-shaped nose and a smile that wraps around the muzzle.
 sculpt('kidnose',head,[[0,-.109,.416,.057,.037,.027],[-.033,-.095,.417,.033,.026,.026,.008],[.033,-.095,.417,.033,.026,.026,.008]],0x54221c,satin,.003)
 b.tube(coffee,[[0,-.129,.429],[0,-.15,.424],[0,-.175,.418]],.006)
 b.tube(coffee,[[-.117,-.155,.404],[-.086,-.182,.409],[-.04,-.187,.415],[0,-.175,.417],[.04,-.187,.415],[.086,-.182,.409],[.117,-.155,.404]],t=>.002+.007*sin(t*PI)**.52)
 for(let i of [-1,1])for(let j=0;j<3;j++)b.ball(0xbf6d3c,i*(.084+.018*j),-.129-.012*(j%2),.416-j*.002,.005)
 const ears=[],lids=[],brows=[]
 for(let i of [-1,1]){
   const eye=node(head,i*.173,.035,.276);eye.rotation.y=.55*i
   const eyeMat=new ShaderMaterial({
     vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`
     varying vec3 p;
     void main(){
       vec2 xy=p.xy-vec2(${(-i*.095).toFixed(3)},.014);
       float r=length(xy);
       vec3 c=mix(vec3(.62,.32,.085),vec3(.135,.052,.037),smoothstep(-.91,.06,xy.y));
       c=mix(c,vec3(.125,.045,.025),smoothstep(.69,.86,r));
       c=mix(vec3(.057,.027,.043),c,smoothstep(.591,.64,r));
       c+=vec3(.14,.126,.132)*smoothstep(.16,.7,p.y);
       c=mix(c,vec3(1.,.982,.924),smoothstep(.832,.862,r));
       c=mix(c,vec3(.163,.051,.018),smoothstep(.886,.954,length(p.xy))*smoothstep(.1,.5,p.y));
       c=mix(c,vec3(1.),1.-smoothstep(.161,.20,length(xy-vec2(-.26,.34))));
       c=mix(c,vec3(1.,.93,.721),1.-smoothstep(.055,.087,length(xy-vec2(.31,-.37))));
       gl_FragColor=vec4(c,1.);
     }`})
   const orb=new Mesh(new SphereGeometry(1,isDetailed()?36:14,isDetailed()?28:10),eyeMat)
   orb.scale.set(.1,.112,.061);eye.add(orb)
   const smile=new Batch()
   smile.tube(coffee,[[-.088,0,.014],[0,.036,.039],[.088,0,.014]],t=>.008+.007*sin(t*PI))
   const shut=smile.mesh(eye,solid,false,false)
   lids.push({orb,shut})
   const eyebrow=node(head,i*.166,.177,.235)
   const brow=new Batch()
   brow.tube(0x6d311c,[[-.052*i,0,.029],[0,.019,.016],[.071*i,.003,-.039]],t=>.001+.016*sin(t*PI)**.55)
   brow.mesh(eyebrow);brows.push(eyebrow)
   const ear=node(head,i*.275,.141,-.06)
   const eb=new Batch()
   eb.ball(0xd08144,i*.152,0,0,.213,.096,.076,[0,0,-i*.11])
   eb.ball(0xffb497,i*.164,-.013,.022,.151,.071,.062,[0,0,-i*.11])
   eb.ball(0xf18e77,i*.145,-.016,.037,.108,.044,.051,[0,0,-i*.11])
   eb.mesh(ear);ears.push(ear)
   const arc=[[i*.148,.242,-.034],[i*.165,.351,-.071],[i*.181,.413,-.162],[i*.191,.392,-.268],[i*.19,.333,-.326]]
   b.tube(0x955028,arc,t=>.082*(1-.851*t),18,32)
   b.ball(0x97552c,...arc[4],.013)
   // Follow the horn tangent: each annulus is flush even on the bend.
   const horn=new CatmullRomCurve3(arc.map(p=>new Vector3(...p)))
   for(let t of [.17,.365,.56]){
     const p=horn.getPointAt(t)
     const q=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),horn.getTangentAt(t))
     b.ring(0xd89451,p.x,p.y,p.z,.081*(1-.851*t),.0095*(1-.5*t),q,isDetailed()?28:12)
   }
 }
 const tuftTop=node(head,0,.232,.115)
 sculpt('fluff',tuftTop,[[0,.058,.059,.143,.094,.135,.04],[.067,.071,.113,.081,.106,.082,.021,[.5,.12,.54]],[-.074,.024,.117,.089,.092,.067,.02],[.011,-.005,.159,.079,.078,.05,.022,[.46,0,-.36]]],0xffeabf,velvet,.0071)
 b.mesh(head)
 const legs=[]
 for(let end of [-1,1])for(let side of [-1,1]){
   const upper=node(body,.172*side,-.004,.294*end)
   const a=new Batch()
   a.form(white,[[-.28,.055],[-.25,.065],[-.2,.084],[-.124,.116],[-.048,.124],[.048,.112],[.104,.065],[.12,.001]])
   a.mesh(upper)
   const knee=node(upper,0,-.253,0)
   const k=new Batch()
   k.form(cream,[[-.215,.062],[-.172,.068],[-.094,.054],[-.013,.06],[.013,.063],[.053,.036],[.064,.001]])
   k.form(coffee,[[-.285,.001],[-.284,.065,.087,.019],[-.267,.08,.104,.02],[-.22,.079,.1,.016],[-.172,.075,.08,.005],[-.154,.062,.063],[-.15,.001]])
   k.mesh(knee);legs.push({end,side,upper,knee})
 }
 const stars=node(root,0,1.24,0),spark=new Batch()
 for(let i=0;i<3;i++){
   let a=i*TAU/3
   for(let k=0;k<3;k++)spark.puff(0xffbf16,.47*sin(a),0,.47*cos(a),.029,.124,.032,[0,a,k*PI/3])
 }
 spark.mesh(stars,bright,false,false)
 function pose(id,t,options={}){
   const curious=id==='curious',prance=id==='prance'
   const tilt=curious?sin(t*PI)**2:0
   const hop=prance?max(0,sin((t-.11)*TAU*2))**1.3:0
   pivot.position.y=hop*.35
   neck.rotation.y=-(options.facing||0)*.32-.26*tilt
   const stunned=id==='dizzy',up=id==='rise',sprint=id==='charge',warn=id==='warn',walk=id==='walk',graze=id==='graze'
   const collapse=stunned?1:up?(1-t)**2:0
   const ph=t*TAU,walkSpeed=sprint?1:walk?.52:0,beat=sin(ph)
   body.position.y=.539-.237*collapse+(1-abs(cos(ph)))*walkSpeed*.109
   body.rotation.x=prance?-.165*hop:warn?.125+.038*sin(ph*3):sprint?.105*beat:graze?.14:0
   neck.rotation.x=graze?1.05+.08*beat:warn?.65+.08*sin(ph*3):sprint?.59:stunned?.18:prance?-.22*hop:curious?-.112*tilt+.04*beat:.079*beat
   neck.rotation.z=.19*collapse*sin(ph*2)+tilt*.39+hop*.12
   bell.rotation.x=walkSpeed*.55*cos(ph)+collapse*.38
   tail.rotation.z=.67*sin(ph*(curious||prance?6:2))
   tuftTop.rotation.x=.13*sin(ph*2)+.16*hop
   stars.visible=stunned;stars.rotation.y=ph*2;stars.position.y=1.24+.04*sin(ph*3)
   for(let j=0;j<2;j++){
     const side=j?1:-1
     ears[j].rotation.y=side*(sprint?.95:.2+.23*beat)
     ears[j].rotation.z=side*(warn?.31:stunned?-.85:-.38+.12*sin(ph*2)+.56*hop+.24*tilt*side)
     const blink=stunned||prance&&hop>.48||curious&&abs(t-.732)<.023
     lids[j].shut.visible=blink;lids[j].orb.visible=!blink
     brows[j].rotation.z=side*(warn||sprint?.63:-.14-.19*tilt)
   }
   for(let {end,side,upper,knee} of legs){
     const phase=sprint?ph+side*.93+(end<0?PI:0):ph+(end*side===1?PI:0)
     const paw=warn&&side<0&&end>0
     upper.rotation.x=hop*end*-.87+collapse*1.1*end+(paw?-.48+.68*sin(ph*3):walkSpeed*.83*sin(phase))
     knee.rotation.x=hop*.84+collapse*.62*end+(paw?1.1+.5*cos(ph*3):walkSpeed*.84*max(0,cos(phase)))
   }
 }
 pose('walk',0)
 return {root,pose,pivot}
}
