import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Smooth} from './sculpt.js'
import {Batch,node,TAU,PI,sin,cos,clamp,random,satin,bright,solid} from './shape.js'
import {basket,vessel,sides,gold,lapis,twine,cream,oak} from './craft.js'
import {citron} from './orchard.js'
import {halo} from './ornaments.js'
import {sparkle} from './coin.js'
import {isDetailed} from './detail.js'

export const goods=['reed','willow','grape','bell','myrtle','pin','date','lulav','wool','kinds',
 'cloth','pack','wheat','flour','honey','olives','oil','wick','clay','lamp','bread','key','crate','esrog']
const jade=0x147a57,blue=0x268ec2,berry=0xe93d29
const hue=[0x94bd22,0x27753b,0x8ec439,0x359643,0xb3dc2b]
export function sheaf(b,id,tied=false){
 const wheat=id==='wheat',reed=id==='reed',myrtle=id==='myrtle',lulav=id==='lulav'
 const n=lulav?1:myrtle||wheat||reed?3:2
 for(let j=0;j<n;j++){
   const side=(j-(n-1)*.5),x=side*.197
   const h=(lulav?.488:.454)-.087*Math.abs(side)
   const color=wheat?0xe98b12:reed?0x759529:0x428438
   b.bar(color,[-x*.25,-.504,.03],[x,h,0],.027,.018,7)
   if(wheat){
     for(let k=0;k<6;k++)for(const a of sides){
       const y=.066*k+h-.36,u=x*(.65+k*.06)+a*.049
       b.ball(k%2?0xfec536:0xffab12,u,y,.03,.052,.085,.059,[0,0,-.484*a+side*-.134],10)
       if(k>2)b.bar(0xf8bf40,[u,y,0],[u+.053*a,h+.105,.04],.008,.001,5)
     }
     b.leaf(0xf3bd32,x*.26,-.17,.04,.117,.414,[.17,.1,-side*.971],.35)
   }else if(reed){
      b.bar(0x974224,[x*.68,h-.253,.022],[x,h,.019],.057,.053,10)
      b.ball(0xd16526,x,h,.019,.053,.057,.05)
      b.leaf(0x88c423,x*.42,-.186,.041,.12,.71,[0,0,-.61*side],.18)
   }else if(lulav){
      for(let i=-3;i<=3;i++){
        const top=.64-.114*Math.abs(i)
        b.leaf(i%2?0x9acd1b:0x69b014,0,-.29,.03-.012*Math.abs(i),.086,top+.356,[-.008,i*.158,i*.066],.042)
      }
      for(let y of [-.057,.126,.317])b.ring(0xc9af38,0,y,.013,.078,.012,[PI/2,0,0])
   }else{
      for(let k=0;k<5;k++){
        const y=k*.124-.079,u=x*(.23+k*.128)
        for(const a of sides)b.leaf(hue[(k+j+(a+1))%5],u,y,.026,myrtle?.121:.07,myrtle?.189:.315,[.202,.26*a,-a*(myrtle?.87:.671)-.21*side],.15)
        if(myrtle)b.leaf(0x267743,u,y,.048,.101,.171,[.643,0,-side*.278],.12)
      }
   }
 }
 if(tied)return
 for(let k=0;k<3;k++)b.ring(k===1?0x48b3ef:lapis,0,-.221+.042*k,.016,.103,.03,[PI/2,.01,.05])
 b.ball(gold,0,-.176,.122,.057)
}
function cluster(b,id){
 const date=id==='date',grape=id==='grape'
 const color=grape?[0x68309c,0xa344b7,0x892ba3,0x742799]:date?[0xb73916,0xec6923,0xc84c12,0xa42a0e]:[0x749714,0xa9bf1f,0x61951e,0x596d12]
 const n=grape?16:date?7:5
 for(let i=0;i<n;i++){
    const a=i*2.401,t=i/n,r=grape?.231*(1-.78*t):.238*(1-.54*t)
    const h=grape?.218-t*.614:.127-t*.361
    const x=cos(a)*r,z=sin(a)*r,s=grape?.123:.141
    b.ball(color[i%4],x,h,z,s,date?.212:s*1.086,s,[0,a,.127+cos(a)*.328],isDetailed()?18:10)
    b.ball(grape?0xe494ef:date?0xffb85e:0xdbf984,x-.036,h+.056,z+s*.847,.028,.037,.021)
 }
 b.tube(oak,[[0,.07,0],[0,.311,0],[.097,.516,0]],.03)
 for(const a of sides)b.leaf(a===1?0x75bc10:0x439521,.015,.31,.01,grape?.23:.146,.385,[.153,0,a*(grape?1.28:1.17)],.36)
}
export function loaf(b,x,y,z,s){
 b.ball(0xe78221,x,y,z,.424*s,.203*s,.235*s,null,18)
 for(let i=-1;i<=1;i++)b.ball(0xffcb62,x+.179*i*s,y+.139*s-.022*s*Math.abs(i),z+.06*s,.064*s,.062*s,.154*s,[.36,.375,0])
 for(let i=0;i<11;i++){
    const a=i*2.4,u=.337*sin(a)
    b.ball(0xffdd8d,x+s*u,y+s*(.087+.026*cos(i)),z+s*.205*Math.sqrt(1-u*u/.143),.017*s,.009*s,.008*s)
 }
}
export function sack(b,x,y,z,s){
 const profile=[[0,.17],[.045,.282],[.216,.379],[.391,.345],[.534,.273],[.648,.145],[.701,.135],[.777,.219],[.812,.193],[.764,.124]]
 b.form(0xffd48d,profile.map(([h,w])=>[y+h*s,w*s,w*s*.88,z,x]),18)
 b.ring(0xb65520,x,y+.657*s,z,.142*s,.035*s,[PI/2,0,0])
 b.ball(cream,x,y+.786*s,z,.16*s,.077*s,.147*s)
 b.ball(0xa4551b,x,y+.317*s,z+.299*s,.163*s,.152*s,.029*s)
 for(let j=-1;j<=1;j++)b.leaf(0xffd448,x,y+.214*s,z+.321*s,.06*s,.172*s,[.14,0,j*.425])
}
function wool(b){
 const r=random(129)
 b.ball(0xffe4c9,0,-.043,0,.275,.301,.253)
 for(let j=0;j<21;j++){
   const a=j*2.401,t=.244+2.71*j/21,s=r(.126,.19)
   b.ball(j%5?0xfff8e5:0xffdab8,.253*sin(t)*cos(a),-.036+.231*cos(t),.243*sin(t)*sin(a),s,s,s,null,12)
 }
 b.tube(cream,[[-.122,.163,.074],[.044,.397,.051],[.167,.362,.085],[.143,.284,.134]],.052)
}
export function bell(b){
 const n=isDetailed()?58:20
 // The dark inner wall and swinging clapper are visible from below.
 b.form(0x9e4214,[[.289,.005],[.221,.17],[.029,.217],[-.128,.263],[-.222,.335],[-.243,.353]],n)
 b.form(gold,[[-.242,.349],[-.249,.377],[-.234,.397],[-.196,.398],[-.143,.343],[-.083,.307],[.043,.265],[.201,.232],[.286,.177],[.321,.105],[.338,.002]],n)
 b.ring(0xffde79,0,-.199,0,.393,.016,[PI/2,0,0],n)
 b.ring(0xc36209,0,-.131,0,.337,.011,[PI/2,0,0],n)
 b.ring(0xe18110,0,.359,0,.102,.035,null,n)
 b.ring(0xffd043,0,.361,0,.116,.01,[0,0,0],n)
 b.bar(0x94420b,[0,.163,0],[0,-.254,0],.041)
 b.ball(0xde7016,0,-.262,0,.097)
 b.form(0x169795,[[.096,.261],[.114,.258],[.172,.247],[.188,.243]],n)
 for(const [y,r] of [[.098,.259],[.181,.245]])b.ring(0xffdd62,0,y,0,r,.012,[PI/2,0,0],n)
 for(let j=0;j<12;j++){
   const a=j*TAU/12
   b.ball(cream,.251*sin(a),.14,.251*cos(a),.023,.027,.013,[.031,a,0],8)
 }
}
function travelPack(b){
 const fine=isDetailed()
 function leather(c,x,y,z,w,h,d,r){
    b.put(new RoundedBoxGeometry(w,h,d,fine?4:1,r),c,x,y,z,1,1,1,null,.1)
 }
 leather(0x964219,0,-.028,0,.752,.692,.448,.106)
 leather(0xc4661e,0,-.038,.012,.734,.642,.463,.125)
 leather(0xf8a03c,0,.199,.017,.774,.37,.531,.105)
 b.tube(0x964119,[[-.153,.356,0],[-.119,.446,0],[0,.478,0],[.119,.446,0],[.153,.356,0]],.036)
 for(const i of sides){
   const x=i*.232
   b.tube(0x783116,[[x,.288,-.214],[x,.132,-.332],[x,-.134,-.311],[x,-.274,-.158]],.038)
   leather(0x8e411a,x,.234,.272,.084,.311,.045,.018)
   leather(0x814019,x,-.111,.25,.086,.344,.04,.018)
   leather(0x733316,x,.045,.276,.132,.139,.047,.021)
   leather(gold,x,.053,.298,.133,.136,.04,.015)
   leather(0x783214,x,.054,.319,.081,.072,.016,.007)
   b.bar(0xffd965,[x,.101,.333],[x,.041,.333],.011)
   b.ball(0xffb222,x,-.161,.269,.021,.021,.008)
   if(fine){
      for(let j=0;j<4;j++)b.ball(0xffcf76,x,.157+.05*j,.296,.008,.013,.005)
      for(let j=0;j<4;j++)b.ball(0x552311,x,-.049-.04*j,.271,.007,.007,.002)
   }
 }
 if(fine)for(let j=-5;j<=5;j++){
    b.ball(0xffce75,j*.031,.084,.278,.011,.006,.008)
    b.ball(0xf29f4f,j*.053,-.281,.232,.012,.005,.008)
 }
 b.ring(0xffce4c,0,.199,.292,.083,.017,null,fine?43:17)
 b.ball(0x036489,0,.199,.303,.071,.071,.03)
 b.ball(0x069ec2,0,.208,.315,.056,.054,.025)
 b.ball(0xf2ffff,-.018,.225,.339,.014,.01,.004)
}
function clayLamp(root,b){
 const fine=isDetailed(),n=fine?61:22
 b.form(0xc46320,[[-.321,.001],[-.321,.16],[-.311,.181],[-.295,.196],[-.272,.263],[-.208,.363],[-.143,.418],[-.113,.409],[-.084,.359],[-.047,.215],[-.027,.168],[-.013,.158],[-.028,.132],[-.091,.127],[-.136,.02]],n)
 b.form(0x723a15,[[-.041,.123],[-.041,.007]],n)
 b.tube(0xdf7f21,[[-.274,-.065,0],[-.366,.023,0],[-.481,.056,0],[-.559,-.036,0],[-.522,-.134,0],[-.388,-.201,0],[-.311,-.184,0]],.048,12,41)
 b.ring(0xcc681d,0,-.301,0,.184,.018,[PI/2,0,0],n)
 b.ring(0xeda639,0,-.018,0,.155,.022,[PI/2,0,0],n)
 b.form(0x158691,[[-.178,.408],[-.159,.42],[-.126,.425],[-.099,.4]],n)
 for(const y of [-.168,-.104])b.ring(gold,0,y,0,y<-.15?.412:.401,.014,[PI/2,0,0],n)
 for(let j=0;j<23;j++){
   const a=j*TAU/23
   b.ball(0xffed96,.425*sin(a),-.136,.425*cos(a),.017,.015,.006,[0,a,0],7)
 }
 const wick=new Smooth(),fire=new Smooth()
 wick.tube(0x4a2716,[[0,-.071,0],[0,.02,0],[.013,.086,0],[.041,.119,0]],.029)
 wick.mesh(root,solid,false).name='Wick'
 fire.form(0xffffff,[[.034,.005],[.061,.073],[.142,.123],[.19,.135],[.239,.126,.123,0,.012],[.351,.075,.08,0,.041],[.438,.034,.036,0,.071],[.554,.002,.002,0,.062]],20)
 // A gradient across the actual flame volume reads even without a light.
 for(let i=0;i<fire.p.length;i+=3){
    const x=fire.p[i],y=fire.p[i+1],z=fire.p[i+2]
    const k=clamp(1-(Math.hypot(x-.013,z)*.94+Math.abs(y-.081)*.36)*3.7)
    fire.c[i]=1;fire.c[i+1]=.174+.787*k*k;fire.c[i+2]=.01+.087*k
 }
 fire.form(0xffec58,[[.059,.006,.007,.077],[.13,.067,.049,.101],[.194,.076,.052,.093],[.263,.048,.029,.104],[.32,.005,.005,.101,.026]],16)
 fire.mesh(root,bright,false,false).name='Flame'
}
export function good(parent,id){
 const root=node(parent),b=['pack','lamp','bell'].includes(id)?new Smooth():new Batch()
 switch(id){
   case 'reed':case 'wheat':case 'willow':case 'myrtle':case 'lulav':sheaf(b,id);break
   case 'date':case 'grape':case 'olives':cluster(b,id);break
   case 'bell':bell(b);break
   case 'wool':wool(b);break
   case 'esrog':{
     // A picked esrog is held with its narrow blossom end (pitom) up.
     // Orchard fruit and the hanging charm keep their natural orientation.
     root.name='Esrog'
     b.put(citron(),0xffda11,0,0,0,1.54,1.53,1.54,[0,.164,PI],.084)
     b.bar(0x808127,[0,-.388,0],[0,-.446,0],.063,.033)
     b.ball(0x956327,0,-.439,0,.035,.027,.033)
     const pitom=node(root,0,.448,0),tip=new Batch()
     pitom.name='Pitom'
     tip.bar(0x93541c,[0,-.041,0],[0,.079,0],.031,.019)
     tip.ball(0xb36a21,0,.068,0,.045,.034,.047)
     for(let i=0;i<5;i++)tip.ball(0xd79641,.031*sin(TAU*i/5),.081,.03*cos(TAU*i/5),.018,.016,.018)
     tip.mesh(pitom,satin,false)
     break
   }
   case 'kinds':{
     const esrog=good(root,'esrog')
     esrog.position.set(.333,-.235,.142);esrog.scale.setScalar(.816)
     for(const [i,k] of ['willow','lulav','myrtle'].entries()){
        const stem=new Batch()
        sheaf(stem,k,true)
        const part=stem.mesh(root,satin,false)
        part.scale.setScalar(i===1?1.34:.905)
        if(i===2)part.scale.x=.664
        part.position.set(-.137+(i-1)*.132,i===1?.051:-.04,i===1?.04:-.02)
        part.rotation.z=(1-i)*.206
     }
     for(let j=0;j<8;j++){
       const y=-.429+j*.036
       b.ring([0xa18924,0xe6c447,0xd5b839,0xffd758][j%4],-.137,y,.012,.125+j*.006,.022,[PI/2+.031,0,.048])
     }
     break
   }
   case 'pin':
     b.bar(0xb14e14,[0,-.438,0],[0,.311,0],.11,.151)
     for(const y of [-.244,-.155,-.066])b.ring(gold,0,y,0,.131,.033,[PI/2,0,0])
     b.bar(0xe47d1d,[0,.218,0],[0,.422,0],.294,.298,8)
     b.ring(0xffce55,0,.361,0,.282,.041,[PI/2,0,0],8)
     b.ball(0x28bdde,0,.343,.278,.123,.124,.075)
     root.rotation.z=-.43;break
   case 'key':
     b.ring(0xba4913,0,.285,-.041,.193,.085)
     b.ring(gold,0,.3,.02,.188,.074)
     b.bar(0xffbf24,[0,.15,0],[0,-.519,0],.077,.088,12)
     for(let i=0;i<2;i++)b.box(0xffac12,.122,-.429+.169*i,0,.258,.111,.141,.022)
     b.ball(0x19bcc9,0,.118,.067,.071,.075,.051)
     root.rotation.z=-.57;break
   case 'cloth':
     for(let j=0;j<3;j++){
        const y=(j-1)*.187
        b.box([berry,cream,lapis][j],0,y,0,.744,.197,.49,.086,[0,-.09*j,0])
        b.box([0xffaf31,berry,blue][j],.02,y,.212,.699,.071,.049,.022,[0,-.088*j,0])
     }
     for(const a of sides)b.box(gold,a*.197,0,0,.062,.598,.557,.025)
     break
   case 'pack':travelPack(b);break
   case 'flour':sack(b,0,-.441,0,1.08);break
   case 'oil':case 'honey':
     vessel(b,id==='oil'?0x328255:0xf09022,0,-.43,0,1.56,true)
     b.bar(0xa15218,[0,.391,0],[0,.513,0],.115,.137,12)
     if(id==='honey')for(let k=-2;k<=2;k++){
        const a=k*.536
        b.tube(0xffa907,[[.136*sin(a),.397,.136*cos(a)],[.213*sin(a),.23,.213*cos(a)],[.321*sin(a),.124+(k%2)*.09,.321*cos(a)]],.052)
     }
     break
   case 'wick':
     for(let k=0;k<6;k++)b.ring(k%2?0xffeecb:0xffce70,0,k*.087-.212,0,.311,.067,[PI/2,0,.061])
     b.tube(cream,[[.3,-.23,.046],[.441,.128,.037],[.352,.429,.051],[.113,.446,.072]],.061)
     for(const a of sides)b.box(berry,.127*a,0,.296,.091,.55,.107,.038)
     break
   case 'clay':
     for(let k=0;k<3;k++)b.ball([0x9b3c15,0xd6642c,0xf48846][k],0,k*.213-.284,0,.437-k*.054,.159,.311,[0,0,.066*(k-1)])
     b.ball(0xffaf66,-.153,.237,.111,.101,.048,.091)
     break
   case 'lamp':clayLamp(root,b);break
   case 'bread':
     loaf(b,0,-.14,.086,1.036);loaf(b,.064,.126,-.039,.892);break
   case 'crate':
     basket(b,0,-.42,0,.389,.473,true)
     for(let i=0;i<7;i++){
        const a=i*2.4,x=.231*sin(a),z=.227*cos(a)
        b.ball(i%3?0xe32c25:0xffbe29,x,.091,z,.134)
        b.leaf(jade,x,.193,z,.093,.135,[.11,.21,-.7])
     }
     break
   default:throw Error('Unknown item '+id)
 }
 b.mesh(root,satin,false)
 return root
}

export function supplyModel(parent,item){
 const root=node(parent,item.x,item.y,.163)
 const pivot=node(root),object=good(pivot,item.key)
 const glow=halo(pivot,0xffdc57,1.822)
 glow.position.z=-.214
 const stars=[sparkle(pivot),sparkle(pivot)]
 function pose(id,t){
    const a=t*TAU,p=id==='collect'?clamp(t):0
    pivot.rotation.set(.091*cos(a),.382*sin(a)+p*TAU,.106*sin(a*2))
    pivot.position.y=.113*cos(a)+.943*p
    pivot.scale.setScalar(1.056*(1+.309*sin(PI*p)-p*p))
    glow.scale.setScalar(2.179+.18*sin(2*a))
    stars.forEach((s,i)=>{
       const angle=a+i*PI
       s.position.set(.457*cos(angle),.494*sin(angle),.293)
       s.rotation.z=.33*sin(angle)
       s.scale.setScalar(.066+1.49*Math.max(0,sin(3*angle))**6)
    })
 }
 pose('spin',0)
 return {root,pose,object}
}
