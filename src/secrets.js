// Optional routes. Coordinates and motion are shared by the fixed-step
// controller and the 3D scene, including the water-powered stepping stone.
export const canopy=[4.93,9.07,3.207]
export const steppingStone=[55.757,57.545,-.692]
export const grottoDoor=[-4.87,0]
export const caveWidth=5.767
export const lowStep=[-3.112,-1.786,.738]
export const lift=[-1.025,.996]
export const highStep=[2.48,6.46,3.185]
export const decorations=[
 {id:'sun',name:'Sun medallion',hint:'Jump left from the weaver’s ledge onto the striped awning.',x:3.17,y:8.864},
 {id:'drop',name:'Spring jewel',hint:'Look below the waterfall just before the bouncing basket.',x:4.43,y:4.206},
 {id:'esrog',name:'Golden esrog',hint:'Jump for the glint in the very last tree.',x:117.51,y:5.97}
]
export function liftAt(seconds){
 return .428+1.188*(1-Math.cos(seconds*Math.PI/2.57))
}
export function caveFloor(x,below,seconds){
 let h=0
 for(const [a,b,y] of [lowStep,highStep,[...lift,liftAt(seconds)]]){
   if(x>=a-.145&&x<=b+.145&&y<=below+.016)h=Math.max(h,y)
 }
 return h
}
export function secretPrizes(){
 const prizes=[]
 const add=(kind,x,y,extra)=>prizes.push({kind,x,y,taken:false,age:0,...extra})
 for(const {id,x,y} of decorations)add('decoration',x,y,{id,room:id==='drop'?'falls':null,trail:id==='sun'?'sky':null})
 for(const [x,y] of [[7.14,5.57],[6.526,6.694],[5.808,7.579],[4.964,8.34],[4.118,8.782],[2.055,8.74],[1.392,7.578],[.694,6.349],[.047,4.803]]){
    add('coin',x,y,{trail:'sky'})
 }
 for(const [x,y] of [[-3.417,1.582],[-2.576,1.934],[-1.716,1.725],[-.01,1.461],[-.01,2.226],[-.01,2.992],[1.027,3.895],[1.828,4.458],[2.63,4.596],[3.432,4.293]]){
    add('coin',x,y,{room:'falls'})
 }
 for(let j=0;j<9;j++){
    const end=112.782+.824*j
    add('coin',end,2.776+.637*Math.sin(j*Math.PI/4)**2,{trail:'shower',delay:j*.043})
 }
 return prizes
}
export function available(g,a){
 if((a.room||null)!==g.room)return false
 if(a.trail==='shower')return g.decorations.esrog!=null&&g.clock>=g.decorations.esrog+a.delay
 if(a.trail==='sky')return g.awningAt>=0
 return true
}
// The collection test uses the same trajectory as the drawing. A missed
// coin settles on the path and stays there for the walk home.
export function prizePosition(g,a){
 if(a.taken||a.trail!=='shower')return a
 const t=Math.max(0,Math.min(1,(g.clock-g.decorations.esrog-a.delay)/.843))
 if(t===1)return a
 return {x:117.51+(a.x-117.51)*t,y:5.67+(a.y-5.67)*t+6.44*t*(1-t)}
}
