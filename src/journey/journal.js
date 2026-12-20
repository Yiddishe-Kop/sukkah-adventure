import {levelPoints} from './points.js'
import {rewardIcon} from './objectives.js'
import {newGame,platforms,checkpoints,goal} from '../game.js'
import {journey,chapter,ready} from './atlas.js'
import {beginChapter} from './levels.js'
import {syncRides} from './platforms.js'

export const saveKey='sukkah.journey.1'
export function blankBook(){
 return {version:1,current:'village',wallet:0,done:{},runs:{},best:{},stars:{},picked:{},charms:[],finished:false}
}
const facts=['jug','water','watered','harvest','rope','chest']
const visits=['weaver','farmhouse','orchard']
const charms=['sun','drop','esrog']
const count=(n,max=999999)=>Number.isInteger(n)&&n>0?Math.min(n,max):0
const known=(a,o)=>Array.isArray(a)?o.filter(id=>a.includes(id)):[]
// Three permanent slots, in walking order. A save from an earlier build
// only has its best count. Keep that score until we know more locations.
const slots=[0,1,2]
const fruitInOrder=g=>g.prizes.filter(p=>p.kind==='fruit').sort((a,b)=>a.x-b.x)
function remember(book,id,found,best=0){
 const next=known([...(book.picked[id]||[]),...found],slots)
 const stars=Math.max(book.stars[id]||0,next.length,best)
 if(stars){
   book.stars[id]=stars
   book.picked[id]=stars===3?slots.slice():next
 }
}
function restoreTreasures(book,g){
 const fruit=fruitInOrder(g)
 for(const i of book.picked[g.start]||[]){
    const p=fruit[i]
    if(p&&!p.taken){p.taken=true;p.age=1;g.bonus++}
 }
 if(g.start==='village')for(const p of g.prizes){
   if(p.kind==='decoration'&&book.charms.includes(p.id)&&!p.taken){
      p.taken=true;p.age=1
      g.decorations[p.id]=-8
   }
 }
}
export function readBook(storage){
 const book=blankBook()
 try{
   const raw=JSON.parse((storage||window.localStorage).getItem(saveKey))
   if(!raw||raw.version!==1)return book
   for(const {id} of journey){
     if(!ready(book,id))continue
     if(raw.done?.[id]===true){
       book.done[id]=true
       if(count(raw.best?.[id]))book.best[id]=count(raw.best[id])
     }
     const data=raw.runs?.[id]
     if(data&&typeof data==='object'&&Array.isArray(data.taken)&&Array.isArray(data.safe))book.runs[id]=data
     remember(book,id,known(raw.picked?.[id],slots),count(raw.stars?.[id],3))
   }
   book.wallet=count(raw.wallet)
   book.charms=known(raw.charms,charms)
   if(chapter(raw.current)&&ready(book,raw.current))book.current=raw.current
   book.finished=!!book.done.temple
 }catch{}
 return book
}

function record(g){
 // Never serialize a moving object, a jump in progress or a fall. Save the
 // last permanent surface even during an interaction, a ferry trip or a swim.
 return {safe:(g.wet>0?g.reentry:g.safe).slice(),entry:g.entryWallet??0,wallet:g.wallet,hp:g.p.hp,dir:g.p.dir,checkpoint:g.checkpoint,
   flags:g.flags.map(Boolean),clock:g.clock,falls:g.falls,stomps:g.stomps,
   taken:g.prizes.flatMap((p,i)=>p.taken?[i]:[]),
   ...(g.course?{done:Object.keys(g.done)}:
     {facts:facts.filter(k=>g[k]),visits:Object.keys(g.visits),growth:g.growth,
      awning:g.awningAt>=0,decorations:Object.keys(g.decorations)})}
}
function resume(g,s){
 const floor=g.course?.platforms||platforms,posts=g.course?.checkpoints||checkpoints
 const [x,y]=s.safe
 if(!Number.isFinite(x)||!floor.some(([a,b,h])=>x>a&&x<b&&h===y))return
 if(Number.isInteger(s.wallet))g.wallet=count(s.wallet)
 g.p.x=x;g.p.y=y;g.p.hp=count(s.hp,3)||3;g.p.dir=s.dir===-1?-1:1;g.p.inv=1.41
 g.clock=Number.isFinite(s.clock)&&s.clock>0?Math.min(s.clock,1e7):0
 g.safe=[x,y];g.falls=count(s.falls);g.stomps=count(s.stomps)
 if(Number.isInteger(s.checkpoint)&&posts[s.checkpoint]){
   g.checkpoint=s.checkpoint;g.respawn=posts[g.checkpoint].slice()
 }
 g.flags=posts.map((_,i)=>s.flags?.[i]===true)
 for(const [index,p] of g.prizes.entries())if(s.taken.includes(index)){
   p.taken=true;p.age=1
   if(p.kind==='branch')g.leaves++
   if(p.kind==='fruit')g.bonus++
   if(p.kind==='supply')g.bag[p.key]=(g.bag[p.key]||0)+1
 }
 if(g.course){
   for(const job of g.course.stations)if(!job.finish&&s.done?.includes?.(job.id))g.done[job.id]=0
   syncRides(g)
 }else{
   for(const id of known(s.facts,facts))g[id]=true
   for(const id of known(s.visits,visits))g.visits[id]=true
   for(const id of known(s.decorations,charms))g.decorations[id]=-8
   if(s.awning)g.awningAt=0
   if(Number.isFinite(s.growth))g.growth=Math.min(1,Math.max(0,s.growth))
 }
}

export function playStop(book,id,practice=false,restart=false){
 if(!practice&&!ready(book,id))id=book.current
 const g=chapter(id)?beginChapter(newGame(),id,practice):newGame(id)
 if(practice)g.practice=true
 if(g.practice)return g
 const run=book.runs[id]
 g.replay=!!book.done[id]
 // The coin total on arrival is the restart point. Picking up the same
 // three coins and restarting should never turn them into six.
 g.entryWallet=!g.replay&&Number.isInteger(run?.entry)?count(run.entry):book.wallet
 g.wallet=restart?g.entryWallet:book.wallet
 if(!restart&&run)resume(g,run)
 restoreTreasures(book,g)
 book.current=id
 return g
}
// Read the saved objective without changing the level that will open on
// reload. A locked stop must not reveal a later task or offer a resume.
export function stopDetails(book,id,active){
 const n=chapter(id)
 if(!n)return null
 const icon=n.id==='temple'?'sanctuary':n.icon
 if(!ready(book,id))return {icon,note:'First, finish level '+n.index+' · '+chapter(n.previous).title+'.'}
 if(book.runs[id]){
    const g=active?.start===id&&!active.practice&&!active.won?active:playStop({...book},id)
    const [,task,art]=goal(g)
    const flags=g.flags.filter(Boolean).length
    return {icon:art,label:book.done[id]?'Replay':'Next up',note:task,
       progress:flags?flags+' '+(flags===1?'flag':'flags')+' raised':''}
 }
 if(book.done[id])return {icon:rewardIcon(id),label:n.reward,note:n.ending}
 return {icon,note:n.story}
}
export function capture(book,g,storage){
 if(g.practice||!ready(book,g.start))return false
 const id=g.start
 book.current=id
 // Replaying a cleared route can improve its fruit medal, but replay
 // earnings never inflate the shared purse.
 if(!book.done[id])book.wallet=g.wallet
 remember(book,id,fruitInOrder(g).flatMap((p,i)=>p.taken?[i]:[]),g.bonus)
 book.charms=[...new Set([...book.charms,...Object.keys(g.decorations)])]
 if(g.won){
    book.done[id]=true
    book.best[id]=Math.max(book.best[id]||0,levelPoints(g))
    delete book.runs[id]
    if(id==='temple')book.finished=true
 }else if(!book.done[id]||g.replay)book.runs[id]=record(g)
 return writeBook(book,storage)
}
// A second tab can finish a stage while this one is in the gallery or
// paused. Protect earned medals and the longest cleared prefix.
export function mergeBook(book,other,active){
 const newer=Object.keys(other.done).length>Object.keys(book.done).length
 for(const {id} of journey){
    remember(book,id,other.picked[id]||[],other.stars[id]||0)
    if(other.best[id]>(book.best[id]||0))book.best[id]=other.best[id]
    if(other.done[id]&&!book.done[id]){
       book.done[id]=true
       delete book.runs[id]
    }
    if(active!==id&&other.runs[id]&&(!book.done[id]||other.done[id]))book.runs[id]=other.runs[id]
 }
 book.charms=[...new Set([...book.charms,...other.charms])]
 if(newer){
   book.current=other.current
   book.wallet=other.wallet
   book.finished=other.finished
 }
}
export function writeBook(book,storage){
 try{(storage||window.localStorage).setItem(saveKey,JSON.stringify(book));return true}
 catch{return false}
}
