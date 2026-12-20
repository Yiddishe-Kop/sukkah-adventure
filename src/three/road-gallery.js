import {boat,millWheel,ropeway} from './crossings.js'
import {cart,press,oven} from './wares.js'
import {pilgrim,family} from './pilgrims.js'
import {temple,tower,gateway} from './jerusalem.js'
import {datePalm,willow} from './groves.js'
import {makeDove,makeLamb} from './companions.js'
import {good} from './goods.js'
import {node,TAU,sin,cos} from './shape.js'

function tied(parent){
 const root=node(parent),bundle=good(root,'kinds')
 return {root,pose(id,t){
   bundle.position.y=.832+.044*sin(t*TAU)
   bundle.rotation.y=id==='turn'?t*TAU:.227*sin(t*TAU)
   bundle.rotation.z=-.054*sin(2*t*TAU)
 }}
}
function ride(parent){
 const root=node(parent),q={x:-2.15,y:1.846,w:3.2,dx:4.3,dy:.408}
 const rig=ropeway(root,q,[0,0])
 return {root,pose(id,t){
   const u=id==='stop'?.5:(1-cos(TAU*t))*.5
   rig.update({u:q.x+q.dx*u,h:q.y+q.dy*u})
 }}
}
function display(id,y){
 return parent=>{
   const root=node(parent),hook=node(root,0,y,0),model=good(hook,id)
   const wick=model.getObjectByName('Wick'),flame=model.getObjectByName('Flame')
   if(id==='bell')model.position.y=-.356
   return {root,pose(clip,t){
      const a=TAU*t
      hook.rotation.set(0,clip==='turn'?a:.246*sin(a),clip==='ring'?.738*sin(a*2):0)
      if(flame){
         flame.visible=clip==='light'||clip==='turn'
         wick.visible=clip!=='clay'
         flame.scale.y=1+.087*sin(a*7)+.049*cos(a*4)
         flame.rotation.z=.083*sin(a*3)
      }
   }}
 }
}
const welcome=[['idle','Look',3.3],['wave','Wave',2.9],['welcome','Welcome',3.37]]
export const roadGallery=[
 {id:'boat',label:'Sailboat',height:4.53,create:p=>{const a=boat(p);a.root.position.y=1.261;return a},clips:[['idle','Sail',3.8],['furled','Furl',2.6],['raise','Raise sail',2.76]],info:'Bind the reeds to catch the breeze. Step onto the deck and let the current do the work.'},
 {id:'millWheel',label:'Water wheel',height:5.96,create:p=>{const a=millWheel(p);a.root.position.y=2.946;return a},clips:[['turn','Turn',8.2]],info:'The boards on the wheel stay flat all the way around. Jump near the top for the highest fruit.'},
 {id:'press',label:'Olive press',height:3.05,create:press,clips:[['turn','Press',3.5],['pressed','Pressed',3.5],['idle','Ready',3.5]],info:'Turn the wooden lever and squeeze the oil out of the crushed olives.'},
 {id:'oven',label:'Clay oven',height:2.38,create:oven,clips:[['open','Loaves',2.6],['bake','Bake',3.5],['idle','Dough',3.5]],info:'Bake little honey loaves for the travellers.'},
 {id:'cart',label:'Caravan cart',height:2.62,aspect:1.61,create:cart,clips:[['full','Loaded',4.2],['empty','Ready',4.2]],info:'Stitch a pack to protect the Four Kinds and load the caravan cart.'},
 {id:'kohen',label:'The Kohen',height:2.41,create:pilgrim,clips:welcome,info:'A Kohen in white linen greets the family in the outer court at the end of the journey.'},
 {id:'family',label:'The family',height:2.46,aspect:1.15,create:family,clips:[...welcome,['walk','Walk',.827]],info:'The family is ready to greet you on the Southern Steps. Look for the Four Kinds beside Abba.'},
 {id:'temple',label:'Beis Hamikdash',height:2.26,aspect:2.67,create:parent=>{const m=temple(parent);m.root.scale.setScalar(.226);return m},clips:[['dawn','Sunrise',6],['day','Midday',9]],info:'בית המקדש · From the outer court, look up at the golden grapevine, the tall columns and the roof catching the morning sun.'},
 {id:'tower',label:'Hill tower',height:5.24,create:tower,clips:[['idle','Standing',3]],info:'Limestone towers mark the roads leading to Jerusalem.'},
 {id:'gateway',label:'City gate',height:5.88,aspect:1.26,create:gateway,clips:[['swing','Enter',5],['open','Open',3],['closed','Closed',3]],info:'Find the keys and help the gatekeeper swing the heavy doors open.'},
 {id:'palm',label:'Date palm',height:5.89,create:datePalm,clips:[['sway','Breeze',5.4],['wind','Wind',2.6]],info:'Look up under the crown for little clusters of dates. Soar on rising air to reach a lulav.'},
 {id:'willowTree',label:'River willow',height:4.38,aspect:1.25,create:willow,clips:[['sway','Breeze',6.1],['wind','Wind',3.7]],info:'The long fronds trail over the bank of Willow Run. Ride the two springs to gather aravos.'},
 {id:'dove',label:'Feather Bay dove',height:1.46,aspect:1.24,create:makeDove,clips:[['coo','Coo',2.83],['hop','Hop',1.08],['fly','Fly',.438]],info:'Mend the first sail and help this little bird find her way across the lake. She’ll remember you in Jerusalem.'},
 {id:'lamb',label:'Little lamb',height:1.34,aspect:1.36,create:makeLamb,clips:[['idle','Look up',3.08],['skip','Skip',.61],['happy','Hop',1.77],['graze','Graze',3.2]],info:'Lead the lamb up the steps. She follows the boy’s footsteps with a little hop.'},
 {id:'kinds',label:'The Four Kinds',height:1.85,create:tied,clips:[['rest','Sway',4.2],['turn','Turn',6.2]],info:'A lulav with three hadassim and two aravos, beside a golden esrog. Follow the trail from home to gather them.'},
 {id:'ropeway',label:'Rope platform',height:5.57,aspect:1.61,create:ride,clips:[['ride','Ride',5.48],['stop','Halfway',2]],info:'Follow the pulley to see where the hanging board will go. The blue edge marks a moving platform.'},
 {id:'bell',label:'Shepherd’s bell',height:1.17,create:display('bell',.914),clips:[['ring','Swing',1.67],['turn','Turn',4.8]],info:'Pack five bunches of grapes for a hungry little goat. She’ll give you the bell you need to find her brother.'},
 {id:'esrog',label:'Golden esrog',height:1.14,create:display('esrog',.526),clips:[['turn','Turn',5.63],['show','Look',4.1]],info:'The pitom points up. Pack the esrog gently in its little wool-lined box.'},
 {id:'pack',label:'Travel pack',height:.938,create:display('pack',.387),clips:[['show','Look',3.1],['turn','Turn',4.27]],info:'Find the three pieces of cloth, then sew the pack at Caravan Camp. The boy wears it as he travels to Jerusalem.'},
 {id:'lamp',label:'Oil lamp',height:.987,aspect:1.08,create:display('lamp',.333),clips:[['light','Alight',2.67],['clay','Clay',3.2],['wick','Wick',3.2],['turn','Turn',5.75]],info:'Shape a bowl, add a wick and fill it with the oil you pressed. Carry the light across the ridge.'},
]
