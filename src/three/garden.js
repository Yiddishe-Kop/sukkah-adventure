import {wildflower} from './flowers.js'
import {makeTree} from './orchard.js'
export {makeTree}
import {makeField} from './field.js'
export {makeField}
import {makeBridge} from './bridge.js'
export {makeBridge}
import {makeTerrace} from './terrain.js'
export {makeTerrace}
import {makeWater} from './stream.js'
export {makeWater}
import {TAU,cos,sin} from './shape.js'
const greens=[0x638f2a,0x8daf23,0xacc927,0x416e25,0x89b737]
export function flowers(b,rng,x,y,z,scale=1){
 const kind=rng()
 wildflower(b,rng,x,y,z,scale,kind<.51?'red':kind<.782?'gold':'white')
}
export function bush(b,rng,x,y,z,r){
 b.ball(0x476c2a,x,y,z,r*.93,r*.72,r*.74,null,9)
 for(let j=0;j<12;j++){
   let a=rng(0,TAU),k=rng(0,1.4),d=rng(.31,.53)*r
   let dx=cos(a)*cos(k),dy=sin(k),dz=sin(a)*cos(k)
   b.ball(greens[dy>.8?2:j%5],x+r*dx*.74,y+.49*r*dy,z+.55*r*dz,d,d*rng(.79,1.11),d,[rng(-.4,.4),a,rng(-.65,.65)],8,.24)
 }
}
export const garden=[
 {id:'tree',label:'Esrog tree',height:4.8,aspect:1.1,create:makeTree,clips:[['sway','Breeze',5],['shake','Shake',.86]],info:'A gnarled trunk with a moving crown. Look up through the branches to inspect the fruit.'},
 {id:'field',label:'Flax bed',height:1.85,aspect:2.43,create:makeField,clips:[['seed','Seedlings',2.2],['water','Grow',6.5],['bloom','Bloom',2.6],['cut','Harvest',.46]],info:'Choose One stem, then Grow. Watch the shoot climb and each leaf unfurl. Pick the flax when its blue flowers open.'},
 {id:'terrace',label:'Limestone terrace',height:3.1,aspect:2.13,create:p=>{let m=makeTerrace(p);m.root.position.set(0,2.3,1.5);return m},clips:[['idle','Breeze',2.8]],info:'Land on the sandy centre path. Clumps of grass and flowers mark the edge.'},
 {id:'bridge',label:'Rope bridge',height:2.362,aspect:1.93,create:p=>{let m=makeBridge(p);m.root.position.y=1.101;return m},clips:[['idle','Sway',3.8]],info:'Walk over the suspended boards or jump for the coin trail.'},
 {id:'water',label:'Hillside stream',height:3.35,aspect:1.842,create:makeWater,clips:[['flow','Flow',12],['rush','Rapids',7],['leap','Fish leap',5.4],['underwater','Underwater',16]],info:'Watch the little fish leap out of the pool. Try Underwater for a closer look at the pebbles and the fish.'}
]
