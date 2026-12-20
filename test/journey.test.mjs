import assert from 'node:assert/strict'
import {test} from 'node:test'
import {step,goal,context} from '../src/game.js'
import {playThrough} from './route.mjs'
import {full,route} from './chapter-routes.mjs'
import {blankBook,readBook,playStop,capture,saveKey} from '../src/journey/journal.js'
import {journey,ready,pending,nextStop} from '../src/journey/atlas.js'
import {recipe,storyList} from '../src/journey/objectives.js'

function storage(){
 let raw=null
 return {setItem(k,v){assert.equal(k,saveKey);raw=v},getItem(){return raw}}
}
function run(g,script,callback){
 let injuries=0
 for(const word of script.split(' ')){
   const [,jump,key,n]=word.match(/^(J?)([RLNE])(\d+)$/)
   if(key==='E')assert.ok(context(g),g.start+' E at '+g.p.x)
   for(let i=0;i<+n;i++){
     g.events.length=0
     step(g,{dir:key==='R'?1:key==='L'?-1:0,jump:!!jump&&!i,held:key!=='E',use:key==='E'&&!i})
     if(g.events.some(e=>e.kind==='hit'))injuries++
   }
   assert.ok(Number.isFinite(g.p.x+g.p.y))
   if(callback)callback(g,word)
 }
 assert.equal(g.falls,0)
 assert.equal(injuries,0)
 assert.equal(g.won,true,JSON.stringify(goal(g)))
}
const choices=[
 ['ferry','brook','vine','myrtle','oasis','palms','citron','camp','wheat','bread','oil','lamp','ridge','gate','bazaar','steps','temple'],
 journey.slice(1).map(n=>n.id)
]
for(const [i,order] of choices.entries())test('story by controls, route '+(i+1)+(i?' with all fruit':''),()=>{
 const store=storage()
 let book=blankBook()
 assert.deepEqual(pending(book).map(c=>c.id),['village'])
 assert.equal(playStop(book,'temple').start,'village')
 const {g:start}=playThrough()
 capture(book,start,store)
 assert.deepEqual(pending(book).map(c=>c.id),['ferry'])
 for(const id of order){
   book=readBook(store)
   const cash=book.wallet
   assert.ok(ready(book,id),id)
   assert.deepEqual(pending(book).map(n=>n.id),[id])
   for(const locked of order.slice(order.indexOf(id)+1))assert.equal(ready(book,locked),false)
   if(id==='camp')assert.equal(ready(book,'ridge'),false)
   const g=playStop(book,id)
   assert.equal(g.wallet,cash)
   assert.equal(g.start,id)
   assert.equal(g.prizes.filter(a=>a.kind==='fruit').length,3)
   assert.ok(storyList(g).every(([a,b])=>a&&b))
   for(const s of g.course.stations){
     const [title,list]=recipe(g,s.id)
     assert.ok(title&&list.every(q=>q[0]&&q[1]))
   }
   run(g,(i?full:route)[id],(g,key)=>{
      if(!key.startsWith('E')||g.won)return
      assert.ok(capture(book,g,store))
      const resumed=playStop(readBook(store),id)
      assert.equal(resumed.wallet,g.wallet)
      assert.deepEqual(resumed.bag,g.bag,id+' bag')
      assert.deepEqual(Object.keys(resumed.done),Object.keys(g.done))
      assert.deepEqual(resumed.safe,g.safe)
      assert.equal(resumed.bonus,g.bonus)
      assert.deepEqual(goal(resumed),goal(g))
   })
   if(i)assert.equal(g.bonus,3,id)
   assert.ok(capture(book,g,store))
   assert.ok(book.done[id])
   assert.equal(book.runs[id],undefined)
   assert.equal(book.wallet,g.wallet)
   if(!book.finished)assert.equal(ready(book,nextStop(book,id)),true)
 }
 assert.deepEqual(pending(book),[])
 assert.equal(book.finished,true)
 assert.equal(Object.keys(book.done).length,journey.length)
 if(i)assert.equal(Object.values(book.stars).reduce((a,b)=>a+b),journey.length*3)
})
test('practice previews cannot unlock a chapter or spend money in the story',()=>{
 const store=storage(),book=blankBook()
 const practice=playStop(book,'bazaar',true)
 run(practice,full.bazaar)
 assert.equal(capture(book,practice,store),false)
 assert.deepEqual(readBook(store),blankBook())
 assert.equal(book.current,'village')
})
test('bad or inaccessible storage never prevents play',()=>{
 for(const getItem of [()=>'{oops',()=>{throw Error()},()=>JSON.stringify({version:1,current:'temple',wallet:-42,done:{steps:true}})]){
   const book=readBook({getItem})
   assert.equal(book.current,'village')
   assert.equal(book.wallet,0)
   assert.equal(ready(book,'temple'),false)
   assert.equal(capture(book,playStop(book,'village'),{}),false)
 }
})
test('a fall and a moving ride both load back on a safe bank',()=>{
 const store=storage(),book=blankBook()
 book.done.village=true
 const g=playStop(book,'ferry')
 let riding,fall
 run(g,full.ferry,()=>{if(g.p.rider&&!riding){capture(book,g,store);riding=playStop(readBook(store),g.start)}})
 assert.ok(riding)
 assert.equal(riding.p.rider,null)
 assert.equal(riding.p.x,riding.safe[0])
 const trial=playStop(blankBook(),'village')
 for(let i=0;i<890;i++){
    step(trial,{dir:1})
    if(trial.wet>0){capture(book,trial,store);fall=playStop(readBook(store),'village');break}
 }
 assert.ok(fall)
 assert.equal(fall.wet,0)
 assert.equal(fall.p.y,fall.safe[1])
 assert.ok(fall.p.hp)
})

test('the compass spots the early willow and myrtle sprigs on the way to the next job',()=>{
 const brook=playStop(blankBook(),'brook',true)
 assert.equal(goal(brook)[3],'sluice')
 brook.done.sluice=12
 brook.p.x=24.83
 assert.equal(goal(brook)[0],37.44)
 const willow=brook.prizes.find(p=>p.key==='willow')
 willow.taken=true
 brook.bag.willow=1
 assert.equal(goal(brook)[3],'sluice2')

 const trail=playStop(blankBook(),'myrtle',true)
 const sprigs=trail.prizes.filter(p=>p.key==='myrtle')
 for(const sprig of sprigs.slice(0,2)){
    assert.equal(goal(trail)[0],sprig.x)
    sprig.taken=true
    trail.bag.myrtle=(trail.bag.myrtle||0)+1
    trail.p.x=sprig.x
 }
 assert.equal(goal(trail)[3],'call')
 trail.done.call=12
 assert.equal(goal(trail)[0],sprigs[2].x)
 // A nearby action still has priority, even if the player raced past
 // a sprig and plans to use a flag to return for it.
 trail.p.x=95.32
 assert.equal(goal(trail)[3],'flock')
 trail.done.flock=18
 assert.equal(goal(trail)[0],sprigs[2].x)
})

test('the first key is enough for the bridge and the checklist still tracks all three',()=>{
 const g=playStop(blankBook(),'gate',true)
 const keys=g.prizes.filter(p=>p.key==='key')
 assert.equal(goal(g)[1],'Find keys  0/3')
 for(const [i,key] of keys.entries()){
    key.taken=true
    g.bag.key=i+1
    const row=storyList(g).find(([art])=>art==='key')
    assert.equal(row[2],i===2)
    assert.equal(row[3],(i+1)+'/3')
    if(i===0){
       assert.equal(goal(g)[3],'lock')
       assert.deepEqual(recipe(g,'lock')[1][0],['key','Keys',1,1])
       g.done.lock=1.7
    }
    if(i<2)assert.equal(goal(g)[1],'Find keys  '+(i+1)+'/3')
 }
 assert.equal(goal(g)[3],'turn')
})
