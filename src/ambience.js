// Procedural field sounds, with unrelated loop lengths to keep the bed
// from audibly repeating. Nothing is fetched or recorded.
import {minuet} from './minuet.js'
import {floor} from './game.js'
const falls=[19.5,...floor.slice(2,-1).map((s,i)=>(s[1]+floor[i+3][0])*.5)]
const {min,max,PI,sin,exp,abs,random}=Math
const rate=24000,tau=PI*2
const rand=(a,b)=>a+random()*(b-a)
function bed(ctx,seconds,make){
 const length=Math.floor(seconds*rate)
 const b=ctx?ctx.createBuffer(2,length,rate):new AudioBuffer({numberOfChannels:2,length,sampleRate:rate})
 for(let channel=0;channel<2;channel++){
   const data=b.getChannelData(channel)
   make(data,channel)
   for(let i=0;i<997;i++){
      const fade=i/997
      data[i]*=fade;data[length-i-1]*=fade
   }
 }
 return b
}
function current(data,side){
 let slow=0,fast=0,foam=0,drift=0
 for(let i=0;i<data.length;i++){
   const n=2*random()-1,t=i/rate
   slow+=.047*(n-slow)
   fast+=.242*(n-fast)
   foam+=.667*(n-foam)
   drift+=.00086*(n-drift)
   const swell=1+.173*sin(t*2.714+side)+.089*sin(t*7.53)+drift*3.85
   data[i]=((fast-slow)*.224+(foam-fast)*.058+(slow-drift)*.208)*swell
 }
 // Little air bubbles breaking at different depths just below the falls.
 for(let j=0;j<780;j++){
    const start=Math.floor(rand(1280,data.length-2600)),f=rand(269,1724)
    const volume=rand(.005,.089)*min(1,982/f),decay=rand(58,156)
    for(let i=0;i<2048;i++){
      const t=i/rate
      data[start+i]+=volume*(1-exp(-1286*t))*exp(-decay*t)*sin(tau*f*t*(1+t*2.86))
    }
 }
}
function grove(data,side){
 let gust=0,branch=0,leaf=0,dc=0
 for(let i=0;i<data.length;i++){
   const n=2*random()-1,t=i/rate
   dc+=.012*(n-dc);branch+=.039*(n-branch);leaf+=.436*(n-leaf);gust+=.00012*(n-gust)
   const swell=.415+.278*sin(.831*t+side*.9)+.121*sin(3.89*t)+6*gust
   data[i]=((branch-dc)*.374+(leaf-branch)*.039)*max(.087,swell)
 }
}
function calls(data,side){
 // Irregular, sliding, noisy warbles, with a different bird on either side.
 let time=side?5.27:1.18
 while(time<data.length/rate-2){
   const center=rand(1830,3250),n=Math.floor(rand(2,5)),amp=rand(.023,.061)
   for(let j=0;j<n;j++){
      const duration=rand(.078,.218),start=Math.floor(time*rate)
      let p=0,phase=rand(0,tau)
      const slope=rand(-.33,.36),peak=rand(.06,.296),shiver=rand(20,46)
      for(let i=0;i<duration*rate;i++){
         const u=i/rate/duration,v=i/rate
         p+=tau*center*(.87+slope*u+peak*sin(u*PI)+.026*sin(v*shiver*tau+phase)+rand(-.017,.017))/rate
         const wave=(sin(p)+.143*sin(2.006*p)+.025*rand(-1,1))*(.8+.191*Math.cos(phase+v*95))
         data[start+i]+=amp*wave*sin(u*PI)**2
      }
      time+=duration+rand(.038,.149)
   }
   time+=rand(3.68,8.841)
 }
}
export function surroundings(g){
 if(g.room==='falls')return {water:.368,pan:-.08,wind:.039,birds:.016,music:.68}
 if(g.room)return {water:.018,pan:0,wind:.036,birds:.029,music:.868}
 const c=g.course
 if(c){
   // Use this trail’s actual channels and lifts. The sound retreats in
   // the desert and becomes a soft breeze in the outer court.
   const valley=c.sky==='valley',night=c.sky==='evening',arid=c.sky==='desert'
   const city=c.sky==='city',temple=c.sky==='summit'
   let dx=Infinity
   const hear=x=>{if(abs(g.p.x-x)<abs(dx))dx=x-g.p.x}
   if(!temple){
      for(let j=1;j<c.floor.length;j++){
         const a=c.floor[j-1][1],b=c.floor[j][0]
         if(b-a>1.41&&(!arid||j%3===0))hear((a+b)/2)
      }
      for(const r of g.rides)if(r.type==='lift'&&r.active&&(!r.needs||g.done[r.needs]!=null))hear(r.x)
      if(c.id==='oasis'&&g.done.fix!=null)hear(94.14)
   }
   const atWater=exp(-((dx/(valley?6.5:4.57))**2))*min(1,exp(-.152*(g.p.y-.64)))
   return {
      water:temple?0:city?.021+.081*atWater:arid?.028+.216*atWater:(valley?.188:.083)+.349*atWater,
      pan:min(.54,max(-.54,dx*.183))*atWater,
      wind:temple?.16:g.p.gust?.66:arid?.429:night?.271:.323,
      birds:temple?.123:city?.213:night?.051:arid?.18:valley?.368:.312,
      music:.966-.159*atWater
   }
 }
 let dx=Infinity
 for(let x of falls)if(abs(g.p.x-x)<abs(dx))dx=x-g.p.x
 const amount=exp(-((dx/4.85)**2))*min(1,exp(-.149*(g.p.y-.4)))
 return {
   water:.093+.39*amount,pan:min(.57,max(-.57,dx*.18))*amount,
   wind:g.p.x>31?.379:.312,birds:g.p.x>21?.368:.266,music:.972-.193*amount
 }
}
function loop(ctx,output,buffer){
 const src=ctx.createBufferSource()
 const volume=ctx.createGain();volume.gain.value=0
 src.buffer=buffer;src.loop=true;src.connect(volume);volume.connect(output);src.start()
 return volume.gain
}
export function ambientBuffers(ctx){
 return {water:bed(ctx,8.718,current),wind:bed(ctx,11.79,grove),birds:bed(ctx,24.39,calls)}
}
export function landscape(ctx,master,settings,buffers=ambientBuffers(ctx)){
 const river=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain()
 river.connect(master)
 const levels={
   water:loop(ctx,river,buffers.water),
   wind:loop(ctx,master,buffers.wind),
   birds:loop(ctx,master,buffers.birds),
 }
 if(settings.music>0)levels.music=loop(ctx,master,minuet(ctx))
 const previous={}
 return function mix(g,settings){
   if(!levels.music&&settings.music>0)levels.music=loop(ctx,master,minuet(ctx))
   const env=surroundings(g)
   for(let [key,param] of Object.entries(levels)){
     const value=env[key]*settings[key==='music'?'music':'nature']
     if(previous[key]===undefined||abs(value-previous[key])>.002||!value&&previous[key]){
       param.setTargetAtTime(value,ctx.currentTime,value?.256:.028);previous[key]=value
     }
   }
   if(river.pan&&(previous.pan===undefined||abs(env.pan-previous.pan)>.008)){
     river.pan.setTargetAtTime(env.pan,ctx.currentTime,.19);previous.pan=env.pan
   }
 }
}
