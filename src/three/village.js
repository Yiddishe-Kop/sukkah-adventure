import {makeWell,makeBench} from './workshop.js'
export {makeWell,makeBench}
import {makeStall} from './market.js'
export {makeStall}
import {makeHouse} from './cottage.js'
export {makeHouse}
import {makeSukkah} from './sukkah.js'
export {makeSukkah}
export const village=[
 {id:'home',label:'Stone cottage',height:4.62,aspect:1.39,create:makeHouse,clips:[['idle','Breeze',4.3],['welcome','Open door',2.5],['shutters','Shutters',3.3],['gust','Wind',2.6]],info:'Swing open the blue door to peek inside. Turn the cottage to see the stonework and painted shutters.'},
 {id:'market',label:'Fruit stall',height:3.23,aspect:1.43,create:makeStall,clips:[['idle','Breeze',2.9],['wind','Wind',1.6],['buy','Buy a fig',1.7],['bounce','Bounce',.73]],info:'A fig restores one heart. The stripey awning has a spring of its own.'},
 {id:'well',label:'Village well',height:2.85,aspect:1.2,create:makeWell,clips:[['draw','Draw water',4.2],['idle','Still',2.9],['repair','Oasis spring',4.1]],info:'Rest at the well to fill your hearts and save a checkpoint.'},
 {id:'loom',label:'Weaving bench',height:2.15,aspect:1.32,create:makeBench,clips:[['bare','Flax',2],['weave','Weave',2.36],['done','Rope',2]],info:'Turn harvested flax into a coil of rope here.'},
 {id:'sukkah',label:'Family Sukkah',height:3.56,aspect:1.32,create:makeSukkah,clips:[['built','Ready',5.5],['bare','Posts',2],['build','Build',3.6]],info:'Assemble the family Sukkah after making rope and gathering schach.'}
]
