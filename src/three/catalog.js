import {roadGallery} from './road-gallery.js'
import {secretsGallery} from './secrets-gallery.js'
import {makeGrapevine} from './arbor.js'
import {makeFlag} from './items.js'
import {makePair,sandalClips} from './sandals.js'
import {makeBoy,boyClips} from './hero.js'
import {makeGoat,goatClips} from './goat.js'
import {pickups} from './items.js'
import {garden} from './garden.js'
import {village} from './village.js'

export const models=[
 {id:'boy',label:'The boy',clips:boyClips,create:makeBoy,height:1.95,info:'Choose Feet to follow his sandals as he runs. Slow down the animation to see when each foot lands.'},
 {id:'goat',label:'Orchard goat',clips:goatClips,create:makeGoat,height:1.66,aspect:1.25,info:'He paws the ground before he charges. Land on his back to stun him and get an extra bounce.'},
 {id:'sandals',label:'Leather sandals',height:.41,aspect:1.46,create:makePair,clips:sandalClips,info:'Turn the sandals to inspect the leather straps, brass buckles and stitched soles. Choose Heel lift to see how the soles roll forward.'},
 ...pickups,
 {id:'flag',label:'Checkpoint flag',clips:[['raised','Flying',2.6],['low','Lowered',2.6],['raise','Raise',1.6]],height:2.61,create:makeFlag,info:'Pass a flag to mark a safe place to return to, even on the walk home.'},
 {id:'vine',label:'Grapevine',clips:[['idle','Breeze',3.8],['turn','Turn leaf',3.3],['wind','Wind',1.54]],height:.974,aspect:1.3,create:makeGrapevine,info:'Look closely at the folded leaves and curling tendril. Turn leaf shows the rounded rim and underside.'},
 ...garden,...village,...secretsGallery,...roadGallery]
