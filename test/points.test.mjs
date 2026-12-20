import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blankBook,capture,playStop,readBook,mergeBook} from '../src/journey/journal.js'
import {levelPoints} from '../src/journey/points.js'
import {returnToFlag} from '../src/journey/checkpoint.js'

function memory(){
  let json
  return {setItem(key,value){json=value},getItem(){return json}}
}

test('level points reward the pickup once, even if its coins are spent or the boy returns to a flag',()=>{
  const store=memory(),book=blankBook()
  book.wallet=37
  const g=playStop(book,'village')
  assert.equal(levelPoints(g),0)
  g.prizes.find(a=>a.kind==='coin').taken=true
  g.wallet++
  g.flags[0]=true
  assert.equal(levelPoints(g),60)
  g.wallet-=2
  assert.ok(returnToFlag(g,0))
  assert.equal(levelPoints(g),60)
  capture(book,g,store)
  const resumed=playStop(readBook(store),'village')
  assert.equal(levelPoints(resumed),60)
  assert.equal(resumed.wallet,36)
})

test('crafting keeps credit for water used up in the field and flax used for rope',()=>{
  const g=playStop(blankBook(),'village')
  g.jug=g.water=true
  assert.equal(levelPoints(g),100)
  g.water=false
  g.watered=true
  assert.equal(levelPoints(g),150)
  g.harvest=true
  g.rope=true
  assert.equal(levelPoints(g),250)
})

test('level bests survive a replay and concurrent saves, even with an older save in one tab',()=>{
  const book=blankBook(),store=memory()
  const g=playStop(book,'village')
  g.prizes.find(a=>a.kind==='coin').taken=true
  g.won=true
  capture(book,g,store)
  assert.equal(readBook(store).best.village,510)
  const replay=playStop(book,'village')
  replay.won=true
  capture(book,replay,store)
  assert.equal(readBook(store).best.village,510)
  const old={...book}
  delete old.best
  store.setItem('book',JSON.stringify(old))
  const other=readBook(store)
  assert.deepEqual(other.best,{})
  mergeBook(other,book)
  assert.equal(other.best.village,510)
  const next=playStop(other,'ferry')
  assert.equal(levelPoints(next),0)
  next.prizes.find(a=>a.kind==='supply').taken=true
  next.prizes.find(a=>a.kind==='fruit').taken=true
  next.done[next.course.stations[0].id]=0
  assert.equal(levelPoints(next),175)
  assert.equal(capture(other,playStop(other,'ferry',true),store),false)
  assert.equal(other.best.ferry,undefined)
})
