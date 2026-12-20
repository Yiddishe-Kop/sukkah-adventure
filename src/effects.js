import {landscape,ambientBuffers} from './ambience.js'
let buffers,ctx,noise,output,master,mix,quiet=false,game,activated=false
export const settings={music:0,nature:.74,effects:.83}
export let muted=false
const stored='sukkah-volume-1'
try{
 const saved=JSON.parse(localStorage.getItem(stored))
 if(saved){
   for(let key of Object.keys(settings))if(Number.isFinite(saved[key]))settings[key]=Math.max(0,Math.min(1,saved[key]))
   if(saved.music===.43&&saved.version!==2)settings.music=0
   muted=saved.muted===true
 }
}catch{}
function save(){
 try{localStorage.setItem(stored,JSON.stringify({...settings,muted,version:2}))}catch{}
}
export function setLevel(key,v){
 settings[key]=v;save()
 if(output)output.gain.setTargetAtTime(.43*settings.effects,ctx.currentTime,.013)
 if(mix&&game)mix(game,settings)
}
export function follow(g){
 game=g
 if(activated&&mix&&!muted&&!quiet)mix(g,settings)
}
function volume(){
 if(!master)return
 const level=!activated||muted||quiet||document.hidden?0:1
 master.gain.setTargetAtTime(level,ctx.currentTime,level?.061:.015)
}
export function hush(flag){quiet=flag;volume()}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',volume)
// Build the expensive ambient loops without asking for playback. Create
// the live output once the player actually presses a control.
export function prepareSound(){
 if(muted||!window.AudioContext||!window.AudioBuffer||buffers||ctx)return
 try{buffers=ambientBuffers()}catch{}
}
export function enable(){
 if(muted||!window.AudioContext)return
 if(!ctx){
    try{ctx=new AudioContext()}catch{return}
    master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
    output=ctx.createGain();output.gain.value=.43*settings.effects;output.connect(master)
    volume()
    mix=landscape(ctx,master,settings,buffers)
    buffers=undefined
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.7),ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 if(!activated){activated=true;volume()}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
}
export function mute(flag){
 muted=flag;save()
 if(!flag)enable()
 volume()
}
function hiss(cutoff,end,duration,amount,resonance=1,delay=0){
 let t=ctx.currentTime+delay
 const src=ctx.createBufferSource(),flt=ctx.createBiquadFilter(),gain=ctx.createGain()
 src.buffer=noise;flt.type='bandpass';flt.Q.value=resonance
 flt.frequency.setValueAtTime(cutoff,t);flt.frequency.exponentialRampToValueAtTime(end,t+duration)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amount,t+.007);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 src.connect(flt).connect(gain).connect(output)
 src.start(t,Math.random()*.04);src.stop(t+duration)
}
export function effect(kind){
 if(!ctx||muted||!settings.effects||quiet)return
 switch(kind){
 case 'door':hiss(390,123,.34,.52);hiss(1421,559,.12,.206,1,.162);break
 case 'arrival':hiss(308,161,.246,.391,.88);break
 case 'inspect':hiss(1639,359,.21,.21,.83);break
 case 'well':hiss(761,314,.259,.353);hiss(1651,640,.42,.469,1,.329);break
 case 'foot':hiss(640,110,.073,.17);break
 case 'jump':hiss(460,2300,.265,.54,2);break
 case 'land':hiss(320,80,.19,.64,.7);hiss(2400,1200,.108,.09);break
 case 'hit':hiss(540,72,.31,.94,.84);break
 case 'charge':case 'skid':hiss(1200,380,.24,.49);break
 case 'coin':hiss(7720,4810,.117,.73,12);hiss(4160,3780,.098,.36,23,.015);break
 case 'paw':hiss(600,110,.13,.61);hiss(770,300,.15,.48,1,.21);break
 case 'pour':case 'splash':hiss(640,2960,.62,.74,.56);hiss(1040,318,.46,.67);break
 case 'rustle':hiss(3443,726,.79,.359);hiss(1500,3223,.489,.195,1,.16);break
 case 'decoration':hiss(2712,8711,.57,.69,7);hiss(8927,3108,.56,.369,9,.17);break
 case 'awning':case 'bounce':case 'spring':hiss(154,1321,.236,1,4);break
 case 'work':case 'craft':hiss(654,240,.17,.66);hiss(536,189,.126,.61,2,.24);break
 case 'bloom':case 'fruit':case 'branch':case 'heal':hiss(2720,6540,.28,.48);hiss(220,691,.145,.96,1);break
 case 'win':case 'chest':hiss(690,210,.26,.75);hiss(4210,1786,.61,.45,.62,.082);break
 }
}
