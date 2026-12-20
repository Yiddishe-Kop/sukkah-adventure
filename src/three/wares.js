import {Batch,node,shadow,random,solid,satin,bright,PI,TAU,sin,cos,clamp} from './shape.js'
import {Timber,basket,vessel,sides,oak,pine,gold,bronze,cream,lapis,cloth,fabric,rivet,bind} from './craft.js'
import {cut,archPath,voussoirs,Masonry,stoneMat,dressed,pick} from './masonry.js'
import {halo} from './ornaments.js'
import {loaf,sack,good} from './goods.js'
import {makeBench,makeStall,makeWell,makeHouse} from './village.js'
import {makeChest} from './items.js'
import {millWheel,boat} from './crossings.js'
import {gateway,tower,portico,temple} from './jerusalem.js'
import {grove,datePalm} from './groves.js'
import {makeLamb,makeDove,littleGoat} from './companions.js'
import {family,pilgrim} from './pilgrims.js'

export function tent(parent){
 const root=node(parent),canvas=new Batch(),wood=new Timber(),ties=new Batch()
 const r=random(744)
 for(const i of sides){
    wood.box(oak,i*1.87,1.073,.993,.124,2.381,.139)
    wood.box(oak,i*1.87,1.073,-.972,.124,2.381,.139)
    for(let z of [-.92,.92]){
       ties.tube(0x9f5624,[[i*1.881,2.173,z],[i*2.293,1.13,z+.09],[i*2.89,0,z]],.018)
    }
    cloth(canvas,15,8,(u,v)=>[i*(.746+u*1.26+.423*v*(1-u)),(1-v)*2.116,.99+.059*sin(u*PI*5)],(u,v)=>u<.07?gold:u<.221?0xa43127:cream)
 }
 const stripe=(u,v)=>v>.923||v<.092?0xf6b93a:Math.floor(u*14)%2?cream:0xc23e25
 for(const side of sides){
   cloth(canvas,42,12,(u,v)=>[(2*u-1)*2.116,2.174+1.165*(1-Math.abs(2*u-1))-.174*4*v*(1-v),side*1.147*v],(u,v)=>stripe(u,v))
 }
 cloth(canvas,30,10,(u,v)=>[(2*u-1)*1.93,(2.107+1.071*(1-Math.abs(2*u-1)))*(1-v),-.992],()=>0x7e402a)
 for(const i of sides){
    cloth(canvas,12,9,(u,v)=>[i*(1.84+.31*v),2.107*(1-v),u*2.06-1.03],(u,v)=>v<.094||v>.918?gold:u<.118||u>.888?0xa33224:cream)
    wood.beam(pine,[0,3.259,.988],[i*1.913,2.106,.981],.098,.092)
 }
 for(let j=0;j<14;j++){
    const u=(j+.5)/14,x=(2*u-1)*2.116
    canvas.ball(j%2?cream:0xc23e25,x,2.165+1.165*(1-Math.abs(2*u-1)),1.146,.176,.141,.039,null,9)
 }
 wood.beam(pine,[0,3.28,-1.18],[0,3.28,1.236],.091,.091)
 ties.ball(gold,0,3.28,1.29,.09)
 canvas.mesh(root,fabric)
 wood.mesh(root)
 const crates=new Batch()
 sack(crates,-1.397,0,1.12,1.3)
 basket(crates,1.379,0,1.184,.494,.521,true)
 vessel(crates,0xc97824,1.828,.015,1.41,1.66,true)
 ties.mesh(root);crates.mesh(root,satin)
 return {root,pose(){}}
}
export function cart(parent){
 const root=node(parent),t=new Timber(),b=new Batch(),wheels=[]
 for(const i of sides){
   const wheel=millWheel(root,.58)
   wheel.root.position.set(i*1.142,.69,.778)
   wheel.root.scale.z=.63;wheels.push(wheel)
   for(let h of [1.05,1.41])t.box(0xb05716,0,h,i*.69,3.571,.264,.111)
   for(const d of sides){
      t.box(oak,i*1.546,1.27,d*.71,.193,1.119,.171)
      rivet(b,i*1.546,1.391,d*.814,.044)
   }
 }
 for(let i=-2;i<=2;i++)t.box(pine,0,.792,.318*i,3.548,.157,.32)
 sack(b,-1.073,.858,-.009,1.314)
 basket(b,.067,.947,-.102,.681,.638,true)
 vessel(b,0xc46b27,1.139,.864,-.113,1.744,true)
 t.mesh(root);b.mesh(root)
 const pack=good(root,'pack')
 pack.position.set(.344,1.815,0)
 return {root,pose(id,t){
    pack.visible=id!=='empty'
    pack.position.y=1.815+.027*sin(t*TAU)
 }}
}
export function torch(parent){
 const root=node(parent),iron=new Batch(),b=new Batch()
 iron.bar(0x873718,[0,0,0],[0,1.939,0],.127,.086)
 for(let h of [.159,1.426,1.83])bind(iron,0,h,0,.122)
 iron.form(0x953610,[[.001,.348],[.124,.279],[.21,.154]],14)
 iron.form(0xd06c1d,[[1.697,.156],[1.894,.394],[1.916,.39],[1.962,.398]],18)
 iron.ring(gold,0,1.918,0,.399,.047,[PI/2,0,0])
 iron.mesh(root,satin)
 b.form(0xff8d11,[[0,.194],[.142,.281],[.321,.179],[.477,.091,.067,0,.041],[.68,.001,.001,0,.089]],17)
 b.ball(0xfffc86,.039,.192,.153,.128,.238,.115)
 const fire=b.mesh(root,bright,false,false)
 fire.position.y=1.96
 const glow=halo(root,0xff9b12,4.952)
 glow.position.set(0,2.191,.198)
 function pose(id,t){
    fire.visible=glow.visible=id!=='out'
    const a=t*TAU
    fire.scale.y=.93+.137*sin(6*a)+.098*cos(11*a)
    fire.rotation.z=.159*sin(3*a)
    glow.scale.setScalar(4.38+.411*sin(6*a))
 }
 return {root,pose}
}
export function oven(parent){
 const root=node(parent),b=new Masonry(),r=random(379),fire=new Batch()
 b.form(0xe39651,[[0,1.209],[.377,1.218],[1.13,1.104],[1.571,.914],[1.788,.664],[1.917,.391],[1.986,.298],[2.174,.299],[2.232,.314]],32)
 b.bar(0x4c1f16,[0,2.236,0],[0,2.238,0],.263,.264,24)
 for(let h of [.114,1.39,2.144])b.ring(0xb04b24,0,h,0,h>2?.318:h>1?.992:1.212,.055,[PI/2,0,0])
 cut(b,0x4b1a12,archPath(0,.328,.804,.57),.919,.291)
 voussoirs(b,r,0,.804,1.064,.57,.264,.222,11)
 b.box(0xe2b393,0,.329,1.319,1.849,.167,.788,.068)
 for(let i of sides)b.box(pick(r,dressed),.691*i,.589,1.176,.261,.441,.181,.036)
 b.mesh(root,stoneMat)
 for(let i=-3;i<=3;i++){
    fire.ball(i%2?0xffce28:0xf57416,i*.144,.641+.141*cos(i),1.245,.085,.205,.062,[0,0,i*.093])
 }
 const flame=fire.mesh(root,bright,false)
 const glow=halo(root,0xff9a19,2.53);glow.position.set(0,.73,1.27)
 const rolls=new Batch()
 for(let i of sides)loaf(rolls,i*.413,0,.061,.891)
 const food=rolls.mesh(root,satin)
 food.position.set(0,.473,1.414)
 return {root,pose(id,t){
   const p=id==='open'?1:id==='bake'?t:0
   food.scale.setScalar(.654+.357*p)
   food.scale.y=.149+.951*p
   food.position.y=.443+.182*p
   flame.scale.y=1+.093*sin(TAU*t*7)
   glow.scale.setScalar(2.08+.46*sin(TAU*t*7))
 }}
}
export function mill(parent){
 const root=node(parent),b=new Masonry(),wood=new Timber(),r=random(771)
 b.form(0xb68459,[[0,.938],[.198,1.011],[.354,1.042],[.456,1.174],[.617,1.178],[.638,1.045],[.521,1]],32)
 b.bar(0xada16e,[0,.438,0],[0,.487,0],1.068,1.055,28)
 for(let j=0;j<13;j++){
    const a=TAU*j/13
    b.box(pick(r,dressed),1.096*sin(a),.582,1.096*cos(a),.512,.169,.163,.016,[0,a,0])
 }
 b.mesh(root,stoneMat)
 const pivot=node(root),millstone=new Batch(),w=node(pivot,.662,1.04,0)
 millstone.bar(0xac9b7b,[-.271,0,0],[.264,0,0],.549,.551,25)
 millstone.ring(0x877359,.28,0,0,.389,.015,[0,PI/2,0])
 millstone.mesh(w,stoneMat)
 wood.box(0x8a4621,0,1.019,0,.163,1.176,.171)
 wood.box(pine,0,1.074,0,3.451,.136,.146)
 wood.mesh(pivot)
 return {root,pose(id,t){
    pivot.rotation.y=id==='turn'?TAU*t+.62:.62
    w.rotation.x=id==='turn'?-TAU*t:0
 }}
}
export function press(parent){
 const root=node(parent),w=new Timber(),b=new Batch()
 w.box(oak,0,.25,0,2.832,.312,1.27)
 for(const i of sides){
   w.box(pine,1.151*i,1.24,0,.24,2.492,.289)
   bind(b,1.151*i,2.05,0,.173)
 }
 w.box(oak,0,2.216,0,3.177,.281,.361)
 w.mesh(root)
 for(let i=0;i<3;i++)basket(b,0,.412+i*.195,0,.629,.183)
 vessel(b,0xd19a44,.122,0,.856,1.117,true)
 b.mesh(root,satin)
 const head=node(root,0,1.979,0),lever=new Batch()
 lever.bar(0x793814,[0,-.536,0],[0,.842,0],.125,.131)
 lever.bar(0xe6852b,[-.796,.728,0],[.796,.728,0],.068,.068)
 lever.bar(0xc89669,[0,-.686,0],[0,-.487,0],.687,.682,24)
 for(let i=0;i<11;i++)lever.ring(0xb4692c,0,i*.069-.399,0,.119,.03,[PI/2+.137,0,0])
 lever.mesh(head)
 return {root,pose(id,t){
    const q=id==='turn'?t:id==='pressed'?1:0
    head.position.y=1.979-.257*q
    head.rotation.y=q*TAU
 }}
}

function table(parent,kind){
 const root=node(parent),b=new Batch(),t=new Timber()
 if(kind==='pot'){
   vessel(b,0xd47229,0,0,0,2.184,true)
   vessel(b,0xd59141,.714,0,.087,1.149,false)
 }else if(kind==='sack'){
   sack(b,0,0,0,1.651);sack(b,.624,0,.29,1.08)
 }else if(kind==='nest'){
   basket(b,0,0,0,.632,.38)
   for(let n=0;n<15;n++){
     const a=TAU*n/15
     b.leaf(n%3?0xe49d41:0x7faa14,.421*sin(a),.239,.412*cos(a),.143,.458,[1.124,a,.198])
   }
 }else if(kind==='dough'){
   t.box(oak,0,.718,0,2.593,.138,1.065)
   for(let i of sides)for(let j of sides)t.box(pine,i*1.03,.313,j*.381,.142,.653,.14)
   sack(b,-.776,.789,0,.939)
   b.form(0xc57634,[[.768,.313],[.887,.436],[1.114,.533],[1.148,.487]],22)
   b.ball(0xffdf90,0,1.127,0,.444,.147,.444)
   b.bar(oak,[.159,1.069,0],[.501,1.677,0],.053,.039)
   vessel(b,0xa34715,.79,.787,0,1.113,true)
 }else if(kind==='rig'){
   t.box(pine,0,.791,0,2.376,.194,.715)
   for(let i of sides)t.box(oak,.863*i,.581,0,.184,1.167,.218)
   for(let j=0;j<4;j++)b.ring(0xf7bb57,-.56,.967+.069*j,0,.336,.044,[PI/2,0,0])
   const sail=good(root,'cloth');sail.position.set(.486,1.132,.097);sail.scale.setScalar(.861)
 }else if(kind==='wheel'){
   t.box(oak,0,.723,0,.217,1.474,.221)
   const w=millWheel(root,.715)
   w.root.position.set(0,1.212,.212)
   w.root.scale.set(1,1,.61);t.mesh(root)
   return {root,pose(id,t){w.pose(id,id==='turn'?t:0)}}
 }else{
   basket(b,0,0,0,.688,.571,true)
   vessel(b,0xe2ac6e,-.811,0,-.167,1.416,true)
 }
 if(t.p.length)t.mesh(root)
 b.mesh(root,satin)
 return {root,pose(){}}
}
export function scenery(parent,kind,seed){
 switch(kind){
   case 'tower':return tower(parent)
   case 'gateway':return gateway(parent)
   case 'portico':return portico(parent)
   case 'temple':return temple(parent)
   case 'tent':return tent(parent)
   case 'cart':return cart(parent)
   case 'house':case 'hut':return makeHouse(parent,kind==='hut'?2:1)
   case 'boat':return boat(parent)
   case 'stall':return makeStall(parent)
   default:return grove(parent,kind,seed)
 }
}

// Each job has one object in the world. A completed job keeps its new
// appearance across a checkpoint or reload.
export function workSite(parent,place){
 const {prop,id}=place
 const root=node(parent)
 let actor,food
 switch(prop){
   case 'chest':actor=makeChest(root);break
   case 'bench':actor=makeBench(root);break
   case 'well':actor=makeWell(root,id==='draw');break
   case 'stall':actor=makeStall(root);break
   case 'torch':actor=torch(root);break
   case 'cart':actor=cart(root);break
   case 'oven':actor=oven(root);break
   case 'mill':actor=mill(root);break
   case 'press':actor=press(root);break
   case 'gateway':actor=gateway(root);actor.root.position.z=-1.325;break
   case 'dove':actor=makeDove(root);actor.root.rotation.y=-.72;break
   case 'lamb':actor=makeLamb(root);actor.root.rotation.y=-.824;break
   case 'kid':actor=littleGoat(root);actor.root.rotation.y=-.826;break
   case 'family':actor=family(root,id==='picnic');break
   case 'shepherd':case 'baker':case 'kohen':actor=pilgrim(root,prop);actor.root.rotation.y=-.389;break
   case 'esrog':case 'lulav':{
     food=good(root,prop)
     food.scale.setScalar(1.311)
     food.position.y=.935
     const glow=halo(root,0xffd738,2.487);glow.position.set(0,.936,-.318)
     break
   }
   case 'sapling':actor=datePalm(root,821);break
   default:actor=table(root,prop)
 }
 const giftId=({treat:'grape',dates:'date',wrap:'willow',kinds:'kinds',sprigs:'myrtle',shape:'lamp'})[id]
 const gift=giftId?good(root,giftId):null
 if(gift)gift.position.set(0,.987,0)
 if(id==='shape'){
    gift.getObjectByName('Wick').visible=false
    gift.getObjectByName('Flame').visible=false
 }
 const friend=prop==='nest'?makeDove(root):null
 if(friend)friend.root.position.y=.341
 const twins=id==='flock'?sides.map(i=>{
    const kid=littleGoat(root)
    kid.root.scale.setScalar(i===1?1:.927)
    kid.root.position.set(i*.721,0,.753)
    kid.root.rotation.y=-i*.926
    const shade=shadow(root,i*.721,0,.753,.964,.567,.386)
    return {kid,shade}
 }):null
 function animate(g,t){
    const p=g.p,working=p.target===id&&p.action,age=t-g.done[id],done=g.done[id]!=null
    const progress=working?clamp(1-p.delay/p.duration):done?1:0
    const nearby=Math.abs(p.x-place.x)<3
    const u=t/3.54%1
    if(gift){gift.visible=progress>.27&&!(place.finish&&done)&&!(id==='shape'&&g.done.wicked!=null);gift.scale.setScalar(.95*clamp((progress-.27)/.39))}
    if(twins)for(let j=0;j<twins.length;j++){
       const {kid,shade}=twins[j]
       kid.root.visible=shade.visible=done||!j
       if(!kid.root.visible)continue
       const wave=age-j*.147
       const hop=done&&wave>0&&wave<1.31
       const approach=done?1-clamp(age/.544):1
       kid.root.position.x=(j?1:-1)*(.739+(j?.433:.283)*approach)
       shade.position.x=kid.root.position.x
       kid.root.rotation.y=(j?-1:1)*(.92+.087*sin(t*3.7))
       kid.pose(hop?'happy':'idle',hop?wave/1.31:(u+j*.38)%1)
    }
    if(friend){friend.root.visible=progress>.52;friend.pose('coo',u)}
    switch(prop){
       case 'chest':actor.pose(progress?'open':'closed',progress);break
       case 'bench':actor.pose(done?'done':working?'weave':'bare',progress);break
       case 'well':
          actor.pose(working?'draw':'idle',working?progress:u)
          if(id==='draw')actor.flow(g.done.fix==null?0:clamp((t-g.done.fix)/.81),t)
          break
       case 'stall':actor.pose(working?'buy':'idle',working?progress:u);break
       case 'cart':actor.pose(progress>.41?'full':'empty',u);break
       case 'torch':actor.pose(progress>.61?'lit':'out',u);break
       case 'oven':actor.pose(working?'bake':done?'open':'idle',working?progress:u);break
       case 'mill':case 'press':case 'wheel':
          actor.pose(working?'turn':done?'pressed':'idle',progress);break
       case 'gateway':{
          const open=g.done.turn!=null
          const k=open?clamp((t-g.done.turn)*.83):0
          actor.pose(open?'swing':'closed',k*.5)
          break
       }
       case 'kid':case 'lamb':case 'dove':
          actor.root.visible=!done||place.finish
          actor.pose(prop==='dove'?(working?'fly':'coo'):nearby?'happy':'idle',working?progress:u)
          break
       case 'shepherd':case 'baker':case 'family':case 'kohen':
          actor.root.visible=!(id==='gather'&&done)
          actor.pose(id==='picnic'&&progress>.54?'share':working||done?'welcome':nearby?'wave':'idle',u);break
       case 'esrog':case 'lulav':
          root.visible=!done;food.position.y=.963+.136*sin(4*t);food.rotation.y=.433*sin(t*3);break
       case 'sapling':
          actor.root.scale.setScalar(.352+.446*progress);actor.pose('wind',u);break
    }
 }
 return {root,animate}
}
