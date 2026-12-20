import {newGame,step} from '../src/game.js'

// Play with the same controls used by the keyboard handler. Nothing in the
// world is repositioned or granted. Keep the changes for browser replay.
export function playThrough(){
 const g=newGame(),p=g.p,inputs=[],events=[]
 let tick=0,dir=1
 function play(input){
   inputs.push({tick,...input})
   g.events.length=0
   step(g,input)
   tick++
   for(const e of g.events)events.push({tick,kind:e.kind})
 }
 function move(x,jump=false){
   for(let j=0;j<1500;j++){
     play({dir,held:jump,jump:jump&&j===0})
     if((p.x-x)*dir>=0)return
   }
   throw Error('Stuck on the way to '+x+' at '+p.x)
 }
 function stop(use=true){
   for(let j=0;j<186;j++)play({dir:0,use:use&&j===22})
 }
 function chain(first,...targets){
   move(first)
   for(const x of targets)move(x,true)
 }
 dir=-1
 move(-3.78);stop()
 dir=1;move(1.4);stop()
 dir=-1;move(-2.18);stop()
 dir=1;move(15.24);stop()
 dir=-1;move(7.62);stop(false)
 dir=1;chain(8.72,13.65,19.2)
 move(25.72);stop()
 chain(32.4,40.55,47,54.4,59.4)
 chain(67.56,72);stop()
 chain(74,81.8,88.2,94.1,100.4,106,115.62)
 stop(false)
 dir=-1
 chain(110.5,103,97.7,92.85,86.5,79.7,72.5,65.8,58.5,51.2,45,37.7,26.7)
 stop();move(12);stop();move(.67);stop()
 return {g,inputs,events}
}
