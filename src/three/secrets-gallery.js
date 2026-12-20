import {node,random,TAU,sin} from './shape.js'
import {liftAt,decorations} from '../secrets.js'
import {stoneLift} from './grotto.js'
import {makeButterfly} from './butterfly.js'
import {findable} from './ornaments.js'

function spout(parent){
 const root=node(parent),rise=stoneLift(node(root,0,.32,0),random(914))
 return {root,pose(id,t){
    rise(TAU*t,id==='low'?.428:id==='high'?2.804:liftAt(t*5.14))
 }}
}
function charm(parent,id){
 const root=node(parent),gift=findable(root,id)
 gift.root.position.y=.681
 return {root,pose(clip,t){gift.pose(clip,t)}}
}
export const secretsGallery=[
 {id:'butterfly',label:'Blue butterfly',clips:[['flutter','Flutter',1.82],['glide','Glide',3.5],['perch','Rest',2.2]],create:makeButterfly,height:1.12,aspect:1.23,info:'A little blue butterfly marks each secret. When you find its decoration, look for the butterfly back home.'},
 {id:'fountain',label:'Spring lift',clips:[['lift','Rise & fall',5.14],['high','High',4.2],['low','Low',4.2]],create:spout,height:3.35,info:'The spring carries a stone high above the pool. Jump to the right just before the stone reaches its peak.'},
 ...decorations.map(({id,name,hint})=>({id:id+'Charm',label:name,clips:[['spin','Sparkle',2.6],['collect','Collect',1.16]],create:parent=>charm(parent,id),height:1.43,info:hint}))
]
