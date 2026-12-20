// Platforms always have the same clock in the rendered scene and in
// fixed-step physics. Each wheel has four free hanging, level footboards.
const tau=Math.PI*2
export function makeRides(course){
 const rides=[]
 for(const [index,m] of course.moves.entries()){
    const n=m.type==='wheel'?4:1
    for(let j=0;j<n;j++)rides.push({...m,index,j,offset:j/n,u:m.x,h:m.y,old:m.y,active:false})
 }
 return rides
}
export function syncRides(g,carry=false){
 const p=g.p
 for(const r of g.rides){
   const ready=!r.needs||g.done[r.needs]!=null
   const seconds=ready?g.clock-(g.done[r.needs]||0):0
   const prev=r.u
   r.old=r.h
   r.active=ready||r.type!=='draw'
   const a=tau*(seconds/r.period+(ready?r.phase:0)+r.offset)
   r.angle=a
   if(r.type==='wheel'){
      r.u=r.x-Math.cos(a)*r.dx
      r.h=r.y+Math.sin(a)*r.dy
   }else{
      r.u=r.x+.5*(1-Math.cos(a))*r.dx
      r.h=r.y+(r.type==='boat'?Math.sin(g.clock*2.3):.5*(1-Math.cos(a)))*r.dy
   }
   if(carry&&p.rider===r&&p.ground){
      p.x+=r.u-prev;p.y=r.h
   }
 }
}
export function rideFloor(g,x,y){
 let h=-10
 for(const s of g.course.platforms)if(x>=s[0]-.145&&x<=s[1]+.145&&s[2]<=y+.02)h=Math.max(h,s[2])
 for(const r of g.rides)if(r.active&&Math.abs(x-r.u)<r.w/2+.145&&r.h<=y+.02)h=Math.max(h,r.h)
 return h
}
export function landRide(g,old,rider,down){
 if(down)return
 const p=g.p
 for(const r of g.rides){
   if(!r.active||Math.abs(p.x-r.u)>r.w/2+.145)continue
   if((rider===r||old>=r.old-.001)&&p.y<=r.h&&p.vy<=0){
     p.y=r.h;p.vy=0;p.ground=true;p.rider=r
   }
 }
}
export function drift(g,d,emit){
 const p=g.p
 const before=p.gust
 p.gust=false
 if(p.ground||!g.holding||p.hit>0)return
 for(const {x,y,height,w} of g.course.winds){
    if(p.y<y-.03||p.y>y+height||Math.abs(x-p.x)>w)continue
    p.gust=true
    if(!before)emit(g,'rustle',x,p.y)
    // A strong initial boost, followed by a gentle hover near the rim.
    p.vy=Math.max(p.vy,Math.min(8,2.36+2*(y+height-p.y)))
    p.takeoff='bounce'
 }
}
