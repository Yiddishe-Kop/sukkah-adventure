import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapter,journey,pending,ready,nextStop} from '../src/journey/atlas.js'
import {curve,locationOnMap,regionEntry,regionExit} from '../src/journey/path.js'
import {blankBook,playStop,readBook,capture,mergeBook,stopDetails} from '../src/journey/journal.js'
import {canReturn,returnToFlag,postsFor,spacePins} from '../src/journey/checkpoint.js'
import {context,step,floor,trials} from '../src/game.js'

function store(){
 let value
 return {getItem:()=>value,setItem:(name,text)=>value=text}
}
test('every clear opens just its successor and every previous level remains playable',()=>{
 const book=blankBook()
 for(const [i,node] of journey.entries()){
    assert.deepEqual(pending(book).map(c=>c.id),[node.id])
    assert.equal(nextStop(book,'village'),node.id)
    assert.deepEqual(journey.filter(n=>ready(book,n.id)),journey.slice(0,i+1))
    assert.equal(chapter(node.id).previous,journey[i-1]?.id)
    for(const gift of node.gifts)assert.equal(book.done[gift],true)
    assert.ok(!Object.hasOwn(book.done,node.id))
    book.done[node.id]=true
 }
 assert.equal(pending(book).length,0)
})
test('a skipped finish, malformed save or isolated trial cannot earn a later level',()=>{
 const s=store(),book=blankBook()
 const g=playStop(book,'temple',true)
 g.won=true
 assert.equal(capture(book,g,s),false)
 g.practice=false
 assert.equal(capture(book,g,s),false)
 s.setItem('key',JSON.stringify({...book,done:{village:true,brook:true,temple:true},current:'temple',finished:true}))
 const loaded=readBook(s)
 assert.deepEqual(loaded.done,{village:true})
 assert.equal(loaded.finished,false)
 assert.equal(ready(loaded,'vine'),false)
 assert.notEqual(playStop(loaded,'temple').start,'temple')
})
test('the walking boy reaches his exact badge in either orientation',()=>{
 for(const narrow of [false,true]){
    for(const {id} of journey){
       const b=locationOnMap(id,narrow),a=locationOnMap(b.previous,narrow)
       assert.ok(b.x>7&&b.x<94&&b.y>11&&b.y<90)
       if(!a)continue
       if(a.region!==b.region){
          const outgoing=curve(a,regionExit(a)),incoming=curve(regionEntry(b),b)
          assert.deepEqual(outgoing.at(0),{left:a.x+'%',top:a.y+'%'})
          assert.ok(parseFloat(outgoing.at(1).left)>100)
          assert.ok(parseFloat(incoming.at(0).left)<0)
          assert.deepEqual(incoming.at(1),{left:b.x+'%',top:b.y+'%'})
          continue
       }
       const path=curve(a,b)
       assert.deepEqual(path.at(0),{left:a.x+'%',top:a.y+'%'})
       assert.deepEqual(path.at(1),{left:b.x+'%',top:b.y+'%'})
       for(let i=0;i<=20;i++){
          const pt=path.at(i/20)
          assert.ok([pt.left,pt.top].every(c=>parseFloat(c)>0&&parseFloat(c)<100))
       }
    }
 }
})
test('restart rolls the active level’s purse back to arrival without duplicating earned coins',()=>{
 const s=store(),book=blankBook()
 book.wallet=23
 const g=playStop(book,'village')
 for(let t=0;t<190;t++)step(g,{dir:1,jump:t===33,held:true})
 assert.ok(g.wallet>23)
 capture(book,g,s)
 const loaded=readBook(s)
 assert.equal(playStop(loaded,'village').wallet,g.wallet)
 const restart=playStop(loaded,'village',false,true)
 assert.equal(restart.wallet,23)
 assert.equal(restart.prizes.some(p=>p.taken),false)
 capture(loaded,restart,s)
 assert.equal(readBook(s).wallet,23)
})
test('a later tab keeps the longest path, best fruit and active checkpoint',()=>{
 const s=store(),earlier=blankBook(),later=blankBook()
 const g=playStop(earlier,'village')
 earlier.stars={village:3};later.stars={village:2,ferry:1}
 later.done.village=true;later.wallet=45
 const ferry=playStop(later,'ferry')
 capture(later,ferry,s)
 mergeBook(earlier,later,'village')
 capture(earlier,g,s)
 const final=readBook(s)
 assert.ok(final.done.village)
 assert.equal(final.wallet,45)
 assert.equal(final.stars.village,3)
 assert.equal(final.stars.ferry,1)
 assert.deepEqual(final.runs.ferry.safe,ferry.safe)
 assert.equal(final.runs.village,undefined)
})
test('the family can walk every step of the courtyard without jumping',()=>{
 const g=playStop(blankBook(),'temple',true)
 const visits=[]
 for(let i=0;i<1850&&!g.won;i++){
   const marker=context(g)
   if(marker)visits.push(marker[2])
   step(g,{dir:1,use:!!marker})
 }
 assert.ok(Number.isFinite(g.p.y))
 assert.deepEqual(visits,['gather','welcome','kohen'])
 assert.equal(g.falls,0)
 assert.equal(g.won,true)
})

test('only raised flags and the start are available while playing a level',()=>{
 const book=blankBook()
 for(const n of journey){
    const g=playStop(book,n.id)
    const posts=postsFor(g)
    for(const i of [-2,0,posts.length,1.5,'1'])assert.equal(returnToFlag(g,i),false)
    assert.ok(canReturn(g,-1))
    g.wet=.34
    assert.equal(returnToFlag(g,-1),false)
    g.wet=0
    g.p.action='weave'
    assert.equal(returnToFlag(g,-1),false)
    g.p.action=null
    if(posts.length){
       // Step onto the first flag through physics, then earn some distance.
       const [x,y]=posts[0]
       g.p.x=x;g.p.y=y
       for(let j=0;j<25;j++)step(g,{dir:1})
       assert.ok(g.flags[0],n.id)
       assert.equal(canReturn(g,1),false)
       const {clock,wallet,bonus}=g,inventory=JSON.stringify(g.bag)
       g.p.hp=2
       assert.equal(returnToFlag(g,0),true)
       assert.deepEqual(g.safe,[x,y])
       assert.deepEqual([g.p.x,g.p.y],[x,y])
       assert.equal(g.p.vx,0)
       assert.equal(g.p.vy,0)
       assert.ok(g.p.inv>0)
       assert.equal(g.p.hp,2)
       assert.equal(g.clock,clock)
       assert.equal(g.wallet,wallet)
       assert.equal(g.bonus,bonus)
       assert.equal(JSON.stringify(g.bag),inventory)
       assert.equal(returnToFlag(g,-1),true)
       assert.equal(canReturn(g,0),true)
    }
    g.won=true
    assert.equal(returnToFlag(g,-1),false)
    book.done[n.id]=true
 }
})
test('story progress and supplies survive a flag shortcut, reload and return to the dock',()=>{
 const s=store(),book=blankBook()
 book.done.village=true
 const g=playStop(book,'ferry')
 for(const [jump,key,ticks] of [[0,1,165],[1,1,120],[1,1,90],[1,1,210],[0,0,99]]){
    for(let i=0;i<ticks;i++)step(g,{dir:key,jump:jump&&i===0,held:!!key,use:!key&&i===0})
 }
 assert.equal(g.bag.reed,3)
 assert.ok(g.done.sail)
 const w=g.wallet
 assert.equal(returnToFlag(g,0),true)
 assert.equal(returnToFlag(g,3),false)
 capture(book,g,s)
 const restored=playStop(readBook(s),'ferry')
 assert.equal(restored.bag.reed,3)
 assert.equal(restored.wallet,w)
 assert.ok(restored.done.sail!=null)
 assert.deepEqual(restored.safe,g.safe)
 assert.equal(returnToFlag(restored,1),true)
 assert.equal(ready(book,'brook'),false)
})

test('the map remembers the next task, a finished reward and the correct resume level',()=>{
 const book=blankBook(),save=store()
 assert.equal(stopDetails(book,'village').note,journey[0].story)
 assert.equal(stopDetails(book,'temple').note,'First, finish level 17 · The Southern Steps.')
 assert.equal(stopDetails(book,'bogus'),null)
 const first=playStop(book,'village')
 first.jug=true
 first.flags[0]=true
 capture(book,first,save)
 assert.deepEqual(stopDetails(readBook(save),'village'),{icon:'well',label:'Next up',note:'Fill the jug at the well',progress:'1 flag raised'})
 first.won=true
 capture(book,first,save)
 const ferry=playStop(book,'ferry')
 ferry.done.sail=5.44
 capture(book,ferry,save)
 const clone=readBook(save)
 assert.equal(stopDetails(clone,'village').label,'Rope')
 assert.equal(stopDetails(clone,'village').icon,'coil')
 assert.equal(stopDetails(clone,'ferry').note,'Rescue the dove')
 assert.equal(clone.current,'ferry')
 const before=JSON.stringify(clone)
 for(const n of journey)stopDetails(clone,n.id)
 assert.equal(JSON.stringify(clone),before)
})

test('level map buttons keep their order and stay tappable on the closest flags',()=>{
 assert.deepEqual(spacePins([]),[])
 assert.deepEqual(spacePins([12,45,76]),[12,45,76])
 for(const {id} of journey){
    const g=playStop(blankBook(),id,true)
    const ground=g.course?.floor||floor
    const start=g.course?.start||[trials.village.x]
    const near=ground[0][0],far=ground.at(-1)[1]
    const marks=[start,...postsFor(g)].map(([u])=>3+94*(u-near)/(far-near))
    const centers=spacePins(marks)
    assert.equal(centers.length,marks.length)
    for(const [i,x] of centers.entries()){
       assert.ok(x>=6&&x<=92.001,id)
       if(i>0)assert.ok(x-centers[i-1]>=11.22,id)
       assert.ok(Math.abs(x-marks[i])<5,id)
    }
 }
})

test('individual pomegranates persist across visits without paying twice or clearing a new level',()=>{
 let book=blankBook()
 const s=store()
 const ordered=g=>g.prizes.filter(p=>p.kind==='fruit').sort((a,b)=>a.x-b.x)
 for(const [j,i] of [2,0,1].entries()){
   const g=playStop(book,'village',false,true)
   const fruit=ordered(g)
   assert.equal(g.bonus,j)
   assert.equal(fruit[i].taken,false)
   const {x,y}=fruit[i]
   Object.assign(g.p,{x,y:y-.9,ground:false})
   step(g,{})
   assert.equal(g.bonus,j+1)
   assert.ok(fruit[i].taken)
   g.won=j===0
   capture(book,g,s)
   book=readBook(s)
   assert.equal(book.stars.village,j+1)
   assert.deepEqual(book.picked.village,[[2],[0,2],[0,1,2]][j])
   const reload=playStop(book,'village')
   step(reload,{})
   assert.equal(reload.bonus,j+1)
   assert.equal(ordered(reload).filter(p=>p.taken).length,j+1)
   assert.equal(ready(book,'brook'),false)
 }
 const practice=playStop(book,'village',true)
 assert.equal(practice.bonus,0)
 assert.ok(!ordered(practice).some(p=>p.taken))
})
test('different fruit found in two tabs share a medal and unknown slots stay out of the count',()=>{
 const a=blankBook(),b=blankBook(),s=store()
 for(const [book,index] of [[a,1],[b,2]]){
   const g=playStop(book,'village')
   const p=g.prizes.filter(p=>p.kind==='fruit')[index]
   Object.assign(g.p,{x:p.x,y:p.y-.8,ground:false})
   step(g,{})
   capture(book,g,s)
 }
 mergeBook(b,a,'village')
 mergeBook(a,b,'village')
 for(const book of [a,b]){
    assert.equal(book.stars.village,2)
    assert.deepEqual(book.picked.village,[1,2])
    const g=playStop(book,'village')
    assert.equal(g.bonus,2)
 }
 s.setItem('save',JSON.stringify({...a,picked:{village:[2,2,6,-1],temple:[0,1,2]},stars:{}}))
 const read=readBook(s)
 assert.deepEqual(read.picked,{village:[2]})
 assert.equal(read.stars.village,1)
})
test('returning home keeps the decorations and a prior gold medal, with a fresh crafting quest',()=>{
 const s=store()
 s.setItem('save',JSON.stringify({version:1,done:{village:true},stars:{village:3},charms:['sun','drop','esrog']}))
 const book=readBook(s),g=playStop(book,'village')
 assert.deepEqual(book.picked.village,[0,1,2])
 assert.equal(g.bonus,3)
 assert.equal(g.rope,false)
 assert.equal(g.jug,false)
 assert.equal(g.won,false)
 assert.deepEqual(Object.keys(g.decorations),book.charms)
 assert.ok(g.prizes.every(p=>p.kind!=='decoration'||p.taken))
})
