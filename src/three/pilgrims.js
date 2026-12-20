import {Batch,node,satin,solid,random,PI,TAU,sin,cos,clamp} from './shape.js'
import {Smooth,cocoaMat,velvet} from './sculpt.js'
import {sides,gold,cream,lapis} from './craft.js'
import {good} from './goods.js'

const linen=0xfff9e9,skin=0xf6a263,black=0x301620
const clothes={
 kohen:[linen,0x84365d,0x342027,linen,0xcd3b32],
 father:[0x70a7c7,0x1d5a90,0x502412,0x205091,0xf7bb34],
 mother:[0xf5ae5b,0x1a827d,0x5b2e18,0x1b948f,0xffe0a2],
 shepherd:[0xecd091,0xa14b24,0x783e1e,0x813a15,0xe49c42],
 traveller:[0xedc38c,0x8a4832,0x77432a,0x8a4e39,0xffca61],
 companion:[0x83b89d,0x1a7179,0x482719,0xad4152,0xffcc61],
 baker:[0xffecd4,0x166678,0x522314,0xe46d1e,0xffdc62]
}
const headscarf=role=>role==='mother'||role==='baker'||role==='companion'
function face(parent,role){
 const [, ,hair,wrap,trim]=clothes[role],woman=headscarf(role),priest=role==='kohen'
 const face=new Smooth(),waves=new Smooth(),cap=new Smooth(),eyes=[],accents=new Smooth()
 face.ball(skin,0,0,0,.414,.436,.39,null,28)
 face.ball(0xffb979,0,-.078,.381,.061,.056,.052)
 face.tube(0x903829,[[-.103,-.159,.349],[-.069,-.184,.359],[0,-.199,.361],[.069,-.184,.359],[.103,-.159,.349]],.019)
 face.ball(0xfa8152,0,-.197,.354,.049,.02,.012)
 for(const i of sides){
    face.ball(skin,i*.39,-.066,.021,.079,.108,.069)
    face.ball(0xe17b43,i*.416,-.056,.082,.038,.061,.027)
    face.ball(0xf98260,i*.248,-.121,.285,.062,.032,.025,[0,i*.756,0])
    const eye=node(parent,i*.171,.002,.351),b=new Smooth()
    eye.rotation.y=.42*i
    b.ball(0xfff9e1,0,0,-.014,.086,.106,.041)
    b.ball(0x6e391b,-i*.014,0,.013,.07,.09,.04)
    b.ball(black,-i*.015,.014,.023,.062,.075,.04)
    b.ball(0xffffff,-i*.016-.018,.048,.064,.022,.023,.012)
    b.ball(0xffdb98,-i*.013+.023,-.022,.061,.011)
    b.mesh(eye,cocoaMat,false)
    eyes.push(eye)
    face.tube(hair,[[i*.096,.122,.356],[i*.148,.143,.338],[i*.201,.144,.308],[i*.249,.123,.288]],t=>.021-.009*t)
    if(!woman)for(let j=0;j<6;j++){
       const t=j/5
       waves.ball(hair,i*(.353-.308*t),-.137-.226*t,.167+.074*t,.087+.027*t,.126,.108)
    }
    for(let j=0;j<4;j++){
       waves.ball(hair,i*(.376-.285*j/5),.09+.029*j,.139+.036*j,.089,.101,.105,[0,0,i*-.32])
    }
 }
 if(!woman){
    waves.ball(hair,0,-.302,.092,.316,.194,.231)
    for(const i of sides)waves.ball(hair,i*.218,-.217,.201,.127,.119,.105)
 }else{
    waves.ball(hair,0,.011,-.17,.438,.429,.358)
    cap.ball(wrap,0,-.084,-.221,.468,.521,.36)
    accents.ring(gold,-.402,-.17,.09,.043,.01)
    accents.ring(gold,.402,-.17,.09,.043,.01)
 }
 if(priest||woman){
    cap.form(wrap,[[.182,.391,.392],[.243,.472,.463],[.372,.437,.426],[.439,.376,.347],[.493,.281,.303],[.532,.081,.081],[.533,.001,.001]],32)
    for(let j=0;j<3;j++){
       const y=.239+j*.079
       cap.ring(woman?(j===0?trim:wrap):(j===0?0xffeccb:linen),0,y,0,.416-.014*j*j,.062,[PI/2+.089*sin(j*4),0,.087*cos(j*4)])
    }
 }else{
    cap.form(wrap,[[.207,.368],[.259,.425],[.359,.384],[.449,.249],[.483,.081],[.484,.001]])
    cap.ring(trim,0,.272,0,.418,.018,[PI/2,0,0])
 }
 face.mesh(parent,velvet);waves.mesh(parent,velvet);cap.mesh(parent,velvet);accents.mesh(parent,satin,false)
 return t=>{for(const e of eyes)e.scale.y=1-.946*clamp(1-Math.abs(t-.623)*29)}
}
export function pilgrim(parent,role='kohen'){
 const root=node(parent),chest=node(root,0,.861),head=node(chest,0,.861),b=new Smooth()
 const priest=role==='kohen',woman=headscarf(role)
 const [robe,belt,,wrap,trim]=clothes[role]
 const blink=face(head,role)
 b.form(robe,[[-.724,.321,.236],[-.701,.404,.286],[-.61,.398,.291],[-.057,.302,.215],[.026,.28,.201],[.356,.336,.233],[.464,.256,.19],[.507,.114,.115]])
 b.form(belt,[[-.079,.311,.232],[.068,.303,.226]])
 for(let j of [-1,0,1])b.form(j===0?trim:priest?lapis:cream,[[j*.047-.009,.314,.235],[j*.047+.007,.313,.234]])
 for(const side of sides){
    b.tube(priest?0xf4e8cb:belt,[[.169*side,.451,.095],[.103*side,.362,.224],[0,.298,.237]],.017)
    b.form(priest?0xf5e7c9:belt,[[-.668,.402,.292],[-.636,.403,.294]])
    if(woman)b.tube(wrap,[[side*.334,.611,-.042],[side*.291,.414,.113],[side*.22,.242,.199],[side*.093,.156,.221]],.058)
 }
 const feet=[]
 for(const i of sides){
    const foot=node(root),legs=new Smooth(),x=i*.177
    legs.ball(skin,x,.099,.049,.119,.101,.183)
    if(priest)for(let j=0;j<4;j++)legs.ball(skin,x+i*(j-1.5)*.044,.049,.205-j*.009,.035-j*.003,.034,.068-j*.004)
    if(!priest){
       legs.ball(0x73321b,x,.045,.061,.141,.051,.226)
       legs.ball(0xb94d16,x,.108,.104,.124,.078,.063)
    }
    legs.mesh(foot,velvet);feet.push(foot)
 }
 b.mesh(chest,velvet)
 const arms=sides.map(i=>{
    const arm=node(chest,i*.289,.381,0),b=new Smooth()
    b.bar(robe,[0,.011,0],[i*.107,-.417,.03],.136,.154)
    b.ball(robe,0,-.011,0,.14,.14,.14)
    b.bar(priest?0xffe5bf:belt,[i*.102,-.373,.026],[i*.106,-.414,.03],.153,.158)
    b.bar(skin,[i*.092,-.315,.034],[i*.132,-.591,.087],.086,.092)
    b.ball(skin,i*.135,-.595,.089,.104,.117,.103)
    b.ball(skin,i*.076,-.561,.14,.056,.061,.065)
    b.mesh(arm,velvet)
    return arm
 })
 if(role==='shepherd'){
    const hook=new Smooth()
    hook.tube(0x8a461f,[[.563,0,.196],[.553,1.86,.211],[.52,2.158,.211],[.724,2.291,.203],[.871,2.176,.202],[.849,2.078,.187]],.038,9,38)
    hook.mesh(root)
 }
 const bread=role==='traveller'?good(chest,'bread'):null
 if(bread){
    bread.position.set(0,-.005,.55)
    bread.scale.setScalar(.76)
 }
 if(role==='father'){
    const grip=node(arms[0],-.128,-.559,.106)
    grip.rotation.set(.836,-.121,-.019)
    const species=good(grip,'kinds')
    species.position.set(.079,.172,.014);species.scale.setScalar(.582)
    const fruit=species.getObjectByName('Esrog')
    const hand=node(arms[1],.128,-.531,.093)
    hand.rotation.set(.836,.121,.293)
    hand.add(fruit);fruit.position.set(-.01,.136,.012);fruit.scale.setScalar(.488)
 }
 function pose(id,t){
   const a=TAU*t,wave=id==='wave',greet=id==='welcome',walk=id==='walk',fed=id==='share'
   if(bread)bread.visible=fed
   chest.position.y=.861+(walk?.046*(1-cos(a*2)):.019*sin(a))
   chest.rotation.set(walk?.066:0,walk?.089*cos(a):0,walk?.033*sin(a):0)
   for(const [j,foot] of feet.entries()){
      const lift=walk?Math.max(0,sides[j]*cos(a)):0
      foot.position.set(0,.124*lift,walk?.246*sides[j]*sin(a):0)
      foot.rotation.x=-.164*lift
   }
   head.rotation.set(.062+.059*sin(2*a)+(greet?.103:0),.155*sin(a),.059*cos(a))
   for(let j=0;j<2;j++){
      const i=sides[j],lift=wave&&i<0,hold=role==='father'||fed
      arms[j].rotation.set(hold?-.866:greet?-.894:lift?-.382:walk?-.183+i*.359*sin(a):-.112+.103*sin(a+i),0,
        i*(hold?-.361:lift?1.901+.267*sin(a*3):greet?.296:.106+.046*cos(a)))
   }
   blink(t)
 }
 pose('idle',0)
 return {root,pose}
}
export function family(parent,travellers=false){
 const root=node(parent),adults=travellers?[pilgrim(root,'companion'),pilgrim(root,'traveller')]:[pilgrim(root,'mother'),pilgrim(root,'father')]
 adults[0].root.position.set(-.611,0,0);adults[0].root.rotation.y=.417
 adults[1].root.position.set(.612,0,-.118);adults[1].root.rotation.y=-.311
 return {root,pose(id,t){
   // Keep the shoulders apart when the pair turns along the path.
   const walking=id==='walk'
   adults[0].root.position.set(walking?-.56:-.611,0,walking?-.26:0)
   adults[1].root.position.set(walking?.56:.612,0,walking?.26:-.118)
   adults[0].root.rotation.y=walking?.053:.417
   adults[1].root.rotation.y=walking?-.104:-.311
   adults[0].pose(id==='share'?'wave':id,t)
   adults[1].pose(id==='wave'?'welcome':id,(t+.263)%1)
 }}
}
