import {chapter} from './atlas.js'

// The narrow map curls vertically to leave room for the boy and the labels.
// Only drawing coordinates change when the device rotates.
const narrow={
 village:[15,33],ferry:[34,16],brook:[75,16],vine:[64.5,39],
 myrtle:[34,56],oasis:[16,79],palms:[54,80],citron:[85,69],
 camp:[15,43],wheat:[32,17],bread:[73,17],oil:[42,69],
 lamp:[73,80],ridge:[85,47],gate:[16,79],bazaar:[27,32],steps:[62.5,48.5],temple:[83,19]
}
export function locationOnMap(id,portrait){
 const n=chapter(id)
 if(!n||!portrait)return n
 const [x,y]=narrow[id]
 return {...n,x,y}
}

// Construct the dotted trail and the boy’s walk from the same curves, in
// map coordinates so that they stay together at every aspect ratio.
export function curve(a,b){
 const x=a.x*10,y=a.y*5,u=b.x*10,v=b.y*5
 const dx=u-x,dy=v-y,side=b.index%2?1:-1
 const mx=(x+u)/2+side*dy*.21,my=(y+v)/2-side*dx*.153
 return {d:`M${x} ${y} Q${mx} ${my} ${u} ${v}`,at(t){
   const s=1-t
   return {left:(s*s*x+2*s*t*mx+t*t*u)/10+'%',top:(s*s*y+2*s*t*my+t*t*v)/5+'%'}
 }}
}

export const regionEntry=node=>({x:-4,y:node.y+6,index:node.index-1})
export const regionExit=node=>({x:104,y:node.y-6,index:node.index+1})
