// Christian Petzold, Minuet in G major, BWV Anh. 114. Opening strain
// (bars 1–16), played without ornaments, with a simplified plucked bass.
// Public-domain source: ed. Paul Waldersee, Bach-Gesellschaft Ausgabe
// 43.2, Breitkopf & Härtel, Leipzig, 1894, p. 26.
// https://commons.wikimedia.org/wiki/File:IMSLP532968-PMLP357193-Pezold-BWV114a.pdf
// Durations below are in eighths. The last part of the loop is nature only.
const first=[
 [[74,2],[67,1],[69,1],[71,1],[72,1]],
 [[74,2],[67,2],[67,2]],
 [[76,2],[72,1],[74,1],[76,1],[78,1]],
 [[79,2],[67,2],[67,2]],
 [[72,2],[74,1],[72,1],[71,1],[69,1]],
 [[71,2],[72,1],[71,1],[69,1],[67,1]]
]
const melody=[
 ...first,[[66,2],[67,1],[69,1],[71,1],[67,1]],[[69,4],[62,2]],
 ...first,[[69,2],[71,1],[69,1],[67,1],[66,1]],[[67,6]]
]
const bass=[
 [[43,4],[45,2]],[[47,6]],[[48,6]],[[47,6]],[[45,6]],[[43,6]],[[50,4],[47,2]],[[50,6]],
 [[43,4],[45,2]],[[47,6]],[[48,6]],[[47,6]],[[45,6]],[[43,6]],[[50,4],[38,2]],[[43,6]]
]
export const parts=[melody,bass]
const rate=24000,beat=60/112
const {sin,PI,exp,pow}=Math
// Cache the picked string for each pitch, then schedule the entire phrase
// in a buffer. A lost animation frame cannot move a beat.
function string(midi,low){
 const x=new Float32Array(rate*2.24)
 const f=440*pow(2,(midi-69)/12)
 const angular=2*PI*f
 const decay=low?2.47:3.57
 for(let i=0;i<x.length;i++){
   const t=i/rate,p=angular*t
   const a=(1-exp(-t*(low?180:273)))*exp(-decay*t)
   const body=sin(p)+.248*sin(1.0014*p+.051)+.326*sin(2.00068*p+.13)*exp(-3.15*t)
   const attack=(.117*sin(3.003*p)+.068*sin(4.009*p)+.063*sin(5.019*p))*exp(-14.6*t)
   x[i]=a*(body+attack)*.699
 }
 return x
}
export function minuet(context){
 const cache=new Map()
 const music=context.createBuffer(2,Math.ceil((48*beat+12.15)*rate),rate)
 const channels=[music.getChannelData(0),music.getChannelData(1)]
 let barTime=1.62
 for(let m=0;m<16;m++){
   const scale=m===15?1.146:m===14?1.047:1
   for(const [index,part] of parts.entries()){
     const low=index===1
     let eighth=0
     for(const [pitch,span] of part[m]){
       if(!cache.has(pitch))cache.set(pitch,string(pitch,low))
       const wave=cache.get(pitch),hold=span*beat*.5*scale
       const start=barTime+scale*beat*.5*eighth+(low?0:.008+.006*sin(m*1.71+eighth))
       const level=(low?.095:.101)*(eighth===0?1.036:.816)*(.961+.066*sin(m*2.1+eighth*4.9))
       const pan=low?-.13:.124
       for(let side=0;side<2;side++){
         const data=channels[side],offset=Math.round(start*rate)
         const volume=level*(1+pan*(side?1:-1))
         const until=Math.min(wave.length,Math.floor(rate*(hold+.568)))
         for(let i=0;i<until;i++){
            let t=i/rate
            const release=t<hold*.816?1:exp(-15*(t-hold*.816))
            const v=wave[i]*volume*release
            data[offset+i]+=v
            data[offset+i+(side?1131:785)]+=v*.144
            data[offset+i+(side?2011:2387)]+=v*.072
         }
       }
       eighth+=span
     }
   }
   barTime+=scale*beat*3
 }
 return music
}
