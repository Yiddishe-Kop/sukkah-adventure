import arrival from '../art/arrival.jpg'
import {levelPoints} from './journey/points.js'
import {showTrail} from './journey/mini.js'
import {returnToFlag} from './journey/checkpoint.js'
import {makeMap} from './journey/map.js'
import {readBook,playStop,capture,mergeBook,saveKey} from './journey/journal.js'
import {chapter,ready,nextStop,journey} from './journey/atlas.js'
import {canUseHere} from './adventure.js'
import {makeMarkers,route} from './markers.js'
import {decorations} from './secrets.js'
import {drawHud,missionArt,bump,symbol} from './hud-art.js'
import {createWorld} from './three/world.js'
import {tick,step,context,goal,trials} from './game.js'
import {prepareSound,enable,mute,effect,setLevel,settings,follow,muted,hush} from './effects.js'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const book=readBook()
let start,g,world,markers,guide=false,paused=false,finished=false,busy=false
let messageUntil=-1,hideHelp=false,lastSave=0,saved=true,opened
let last=0,remainder=0,slow=0
const keys=new Set(),pending={jump:false,use:false},jumpKeys=['Space','ArrowUp','KeyW']
const map=makeMap(book,enter,returnToGame,()=>g)
drawHud()
function startupError(error){
 const missing=/WebGL context|WebGL 2/i.test(error.message)
 $('load').hidden=false
 $('loading-title').hidden=true
 $('load-error').hidden=false
 if(missing){
    $('problem').textContent='The 3D view couldn’t start'
    $('solution').textContent='This adventure needs WebGL 2. Close other game tabs and try again, or open the game in a browser with hardware acceleration.'
 }
 $('retry').focus()
 console.error(error)
}
function save(){
 if(!g||g.practice)return
 lastSave=g.clock
 saved=capture(book,g)
}
function markerPress(id){
 if(!map.open&&!paused&&!finished&&context(g)?.[2]===id){enable();pending.use=true}
}
const touch=matchMedia('(pointer: coarse)').matches
for(const control of document.querySelectorAll('#touch .gem:empty')){
   const degrees={ArrowLeft:180,ArrowRight:0,ArrowDown:90,Space:-90}[control.dataset.k]
   control.innerHTML='<svg style="rotate:'+degrees+'deg" aria-hidden="true" viewBox="0 0 48 48"><path d="M5 16H22V6L43 24L22 42V32H5Z" fill="#fffde8" stroke="#fffde8" stroke-width="4" stroke-linejoin="round"/></svg>'
}
if(touch)$('help').textContent='Hold ↑ for a high jump and Run to sprint. Tap E to interact. Use ↓ to drop through a wooden ledge.'
const challenges={
 canopy:'Jump left onto the market awning. Follow the coin trail as you bounce.',
 falls:'Step left onto the little rock under the waterfall. Press E or ↑ on the rock to slip behind the water.',
 citrus:'Walk past the final palm bundle. Jump up to the glint in the branches of the last tree.',
 hop:'Jump from the edge of the field. Hold your jump to clear the stream and collect the palm bundle.',
 goat:'Jump onto the goat’s back. Keep holding the jump button to bounce even higher.',
 spring:'Land in the hay and steer right to the upper path. Open the treasure chest there.',
 ledge:'Leap between the wooden ledges to reach the pomegranate.',
 garden:'Water the flax and pick it when the blue flowers open. Head left over the bridge to weave your rope.',
 roof:'Your rope and schach are ready! Stand beside the posts and build your family Sukkah.'
}
const heartIcons=[...$('hearts').children]
function volume(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"><path fill="currentColor" stroke-linejoin="round" d="M2 9h4l5-5v16l-5-5H2z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8M19 4q7 8 0 16')+'"/></svg>'
 $('sound').setAttribute('aria-pressed',!muted)
}
volume()
$('sound').onclick=()=>{mute(!muted);volume()}
for(const input of $('mixer').querySelectorAll('input')){
 const key=input.id
 input.value=Math.round(settings[key]*100)
 const update=()=>{
   input.parentElement.querySelector('output').textContent=input.value==='0'?'Off':input.value+'%'
   input.style.setProperty('--level',input.value+'%')
 }
 update()
 input.oninput=()=>{
   if(muted){mute(false);volume()}
   enable();setLevel(key,Number(input.value)/100);update()
 }
}
function release(){
 keys.clear();pending.jump=pending.use=false
 for(let b of document.querySelectorAll('[data-k]'))b.classList.remove('down')
}
function showTreasures(){
 const count=decorations.filter(({id})=>g.decorations[id]!=null).length
 $('treasure-count').textContent='Decorations  '+count+'/'+decorations.length
 const defaultHint=count===decorations.length?'All three are hanging on your Sukkah!':'Optional · Choose a ? for a clue'
 const list=$('keepsakes')
 list.replaceChildren()
 $('clue').textContent=defaultHint
 for(const [index,{id,name,hint}] of decorations.entries()){
   const got=g.decorations[id]!=null
   const icon=document.createElement('button')
   icon.type='button';icon.className=got?'got':'missing'
   icon.setAttribute('aria-label',got?name+' found':'Clue for missing decoration '+(index+1))
   icon.setAttribute('aria-pressed','false')
   icon.innerHTML=got?symbol(id+'Charm'):'?'
   icon.onclick=()=>{
      const open=icon.getAttribute('aria-pressed')!=='true'
      for(const other of list.children)other.setAttribute('aria-pressed',String(open&&other===icon))
      $('clue').textContent=open?(got?name+' · Hanging on the Sukkah':hint):defaultHint
   }
   list.appendChild(icon)
 }
}
const compactTrials=new Set(['hop','goat','spring','ledge','canopy','falls','citrus'])
function villageGuide(){
 if(g.room==='falls')return g.decorations.drop!=null?'The spring jewel is yours. Leave through the arch on the left.':'Hop onto the rising stone and ride it up. Jump right to the blue jewel. The arch on the left leads outside.'
 if(g.room)return 'Walk to the table to collect your gift. Go back through the blue door to return to the path.'
 if(g.practice)return challenges[start]
 return !g.jug?'Step inside the blue-door cottage to the left. Take the jug from the table, then fill it at the well.':
   !g.watered?g.water?'Carry the full jug across the bridge. Water the flax beside the wheat.':'Walk right past the fruit stall to the village well. Fill the jug before you cross the bridge.':
   g.leaves<3?'Follow the coins through the orchard. Collect three palm bundles for the roof. The flax keeps growing while you explore.':
   !g.harvest?'Return to the farm and pick the flax when the blue flowers open.':
   !g.rope?'Bring your flax across the bridge to the weaving bench and make a rope.':'Take the rope and three palm bundles to the posts next to your cottage.'
}
function panel(){
 const open=paused||finished,level=chapter(start)||chapter('village'),finale=start==='temple'
 const maps=!g.practice&&!g.room&&!finished
 const mini=paused&&guide&&maps
 $('guide').hidden=!maps
 $('guide').textContent=mini?'Controls':'Level map'
 $('guide').setAttribute('aria-expanded',String(mini))
 $('mini').hidden=!mini
 $('panel').classList.toggle('guide',mini)
 if(mini)showTrail($('mini'),g,visitFlag,touch)
 hush(paused);$('mixer').hidden=finished||mini
 canvas.parentElement.classList.toggle('show-result',finished)
 $('panel').hidden=!open;$('panel').classList.toggle('done',finished)
 $('hud').hidden=finished;$('hud').inert=open
 $('touch').hidden=open
 $('help').hidden=finished||mini
 $('tip').hidden=open||hideHelp
 $('tip-level').hidden=g.practice
 $('practice').hidden=open||!g.practice
 $('markers').hidden=open;$('message').hidden=true
 $('sub').textContent=g.practice?'PRACTICE  ·  '+trials[start].label.toUpperCase():
    finale?'בית המקדש':finished?'LEVEL '+(level.index+1)+' COMPLETE':'LEVEL '+(level.index+1)+' OF '+journey.length
 if(!finished&&!g.practice&&book.best[start])$('sub').textContent+='  ·  BEST '+book.best[start]+' PTS'
 $('title').textContent=finished&&finale?'Chag Sameach!':level.title
 $('summary').textContent=finished?level.ending:g.course?g.course.hint:villageGuide()
 $('route').hidden=finished||compactTrials.has(start)
 $('treasures').hidden=!!g.course||mini
 if(open&&!g.course)showTreasures()
 if(open&&!finished)route(g)
 $('result').hidden=!finished
 const next=finished&&opened&&!book.finished?chapter(nextStop(book,start)):null
 $('portrait').hidden=!finished||!finale||g.practice
 $('unlocked').hidden=!next||next.previous!==start
 if(next)$('unlocked').innerHTML=symbol(next.id==='temple'?'sanctuary':next.icon)+'<div><span>LEVEL '+(next.index+1)+' UNLOCKED</span><strong>'+next.title+'</strong></div>'
 if(finished){
    const bonus=finale?Object.values(book.stars).reduce((a,b)=>a+b,0):g.bonus
    const perfect=bonus===(finale?3*journey.length:3)
    $('result').innerHTML='<span class="total-points">'+levelPoints(g)+' pts</span><span aria-label="'+g.wallet+' coins">'+symbol('coin')+g.wallet+'</span><span class="'+(perfect?'perfect':'')+'">'+symbol('fruit')+bonus+'/'+(finale?3*journey.length:3)+(perfect?' ✓':'')+'</span>'
 }
 $('view-map').hidden=finished
 $('restart').hidden=finished||mini
 $('replay').hidden=!finished
 $('primary').textContent=finished?(finale?'View journey':!next?'Journey map':'Next level'):'Resume'
 $('restart').textContent=g.practice?'Full adventure':'Restart level'
 $('practice').classList.toggle('compact',compactTrials.has(start))
 $('supplies').hidden=compactTrials.has(start)
 if(g.practice)$('practice').textContent='↻  '+trials[start].label+(touch?'':'   ·   R')
 release()
}
const photo=$('postcard')
let photoButton
function closePhoto(){
 if(photo.hidden)return
 photo.hidden=true
 $(photoButton==='portrait'?'panel':'map').inert=false
 $('print').removeAttribute('src')
 $('keep-photo').removeAttribute('href')
 $(photoButton).focus({preventScroll:true})
 last=0
}
function showPhoto(jpg,button){
 if(!jpg||busy||!photo.hidden)return
 photoButton=button
 photo.hidden=false
 $(button==='portrait'?'panel':'map').inert=true
 photo.classList.toggle('all-fruit',journey.every(n=>book.stars[n.id]===3))
 $('print').src=jpg
 $('keep-photo').href=jpg
 $('close-photo').focus({preventScroll:true})
}
$('close-photo').onclick=closePhoto
$('portrait').onclick=()=>{
 if(finished&&start==='temple'&&!g.practice)showPhoto(world.familyPhoto(g),'portrait')
}
// The map can open before a 3D world exists. Keep the same scene available
// after a reload using the full-resolution still captured from the level.
$('souvenir').onclick=()=>{
 if(book.finished&&map.open)showPhoto(arrival,'souvenir')
}
function visitFlag(index){
 if(!paused||!guide||!returnToFlag(g,index))return
 world.recenter()
 g.events.length=0
 world.render(g,0)
 remainder=last=0
 guide=paused=false
 panel();save()
 effect('arrival')
 messageUntil=g.clock+1.42
 set('message',index<0?'Back at the start':'Back at flag '+(index+1))
}
function pause(withMap=false){
 if(!g||busy||map.open||g.won||finished)return
 paused=!paused
 guide=paused&&withMap===true
 if(paused)save()
 panel()
}
function showMap(id,walk){
 if(busy)return
 release();hush(true);save()
 for(const node of ['hud','panel','markers','touch','practice'])$(node).inert=true
 $('load').hidden=true
 map.show(id,walk,saved)
}
function dismissMap(){
 map.hide()
 for(const node of ['hud','panel','markers','touch','practice'])$(node).inert=false
 last=0
}
function returnToGame(act){
 if(!g)return false
 if(act){dismissMap();panel()}
 return true
}
function enter(id){
 if(busy||!ready(book,id))return
 enable()
 if(id===start&&!g.won){
   paused=false;returnToGame(true)
 }else travel(id)
}
async function travel(id,restart=false){
 if(busy)return
 const trial=Object.hasOwn(trials,id)&&id!=='village'
 if(!trial&&!ready(book,id)){showMap(id);return}
 if(!restart)save()
 release()
 const level=chapter(id)||chapter('village')
 busy=true
 $('loading-title').innerHTML=symbol(level.icon)+(trial?trials[id].label:level.title)
 $('load').hidden=false
 dismissMap()
 // Allow the browser to display the destination while its scenery is built.
 await new Promise(resolve=>setTimeout(resolve,24))
 try{
    const same=world&&start===id
    g=playStop(book,id,trial,restart)
    start=g.start
    if(!g.practice&&location.hash&&location.hash!=='#map')try{history.replaceState(null,'',location.pathname+location.search+'#map')}catch{}
    paused=finished=hideHelp=guide=false
    last=remainder=slow=0;messageUntil=-1
    lastSave=g.clock
    opened=!g.practice&&!book.done[id]
    if(!same){
       const shared=world?.renderer
       world?.dispose()
       world=createWorld(canvas,g,shared)
    }
    markers=makeMarkers(world,markerPress,g)
    $('curtain').style.opacity=0
    panel()
    world.layout()
    if(!same)await world.prepare()
    world.render(g,0)
    hud()
    if(!g.practice)save()
    busy=false
    $('load').hidden=true
    if(!running){running=true;requestAnimationFrame(loop)}
 }catch(e){startupError(e)}
}
function destination(){
 closePhoto()
 const options=new URLSearchParams(location.hash.slice(1))
 const trial=options.get('start'),id=options.get('chapter'),pin=options.get('map')
 if(Object.hasOwn(trials,trial))travel(trial)
 else if(chapter(id)&&ready(book,id))travel(id)
 else showMap(chapter(pin)?pin:chapter(id)?id:book.runs[book.current]?book.current:null)
}
function viewMap(){
 if(!g||busy||g.won&&!finished)return
 if(finished&&!g.practice){
   const next=nextStop(book,start)
   showMap(next,opened?start:null)
   opened=false
 }else showMap(g.practice?null:start)
}
function reset(){travel(start,true)}
$('pause').onclick=()=>pause()
$('task').onclick=$('supplies').onclick=()=>pause(true)
$('guide').onclick=()=>{guide=!guide;panel()}
$('replay').onclick=reset
$('journey').onclick=$('view-map').onclick=viewMap
$('primary').onclick=()=>finished?viewMap():pause()
$('restart').onclick=()=>g.practice?showMap():reset()
window.addEventListener('hashchange',destination)
window.addEventListener('storage',e=>{
 if(e.key!==saveKey||!e.newValue)return
 mergeBook(book,readBook(),g?.start)
 if(map.open)map.show(map.selected,null,saved)
})
$('practice').onclick=reset
function press(k){
 enable()
 if(k==='KeyJ'){viewMap();return}
 if(!$('mini').hidden&&/^(Digit|Numpad)[0-9]$/.test(k)){
    $('mini').querySelector('[data-post="'+(Number(k.at(-1))-1)+'"]')?.click()
    return
 }
 if(k==='KeyT'&&!g.room&&!g.practice&&!finished){if(paused&&!guide){guide=true;panel()}else pause(true);return}
 if(k==='Escape'&&g.review&&!paused){g.review=null;return}
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(k==='KeyM'){$('sound').click();return}
 if((g.practice||finished)&&k==='KeyR'){reset();return}
 if(paused||finished){
   if(k==='Space'||k==='Enter')$('primary').click()
   return
 }
 if(k==='ArrowUp'&&canUseHere(g)){pending.use=true;return}
 keys.add(k)
 if(jumpKeys.includes(k))pending.jump=true
 if(k==='KeyE')pending.use=true
}
onkeydown=e=>{
 if(busy)return
 if(!photo.hidden){
   if(e.code==='Escape'){e.preventDefault();closePhoto()}
   if(e.code==='Tab'){
      e.preventDefault()
      $(document.activeElement===$('close-photo')?'keep-photo':'close-photo').focus()
   }
   return
 }
 if(map.open){if(!e.altKey&&!e.metaKey&&!e.ctrlKey)map.key(e);return}
 if(!g)return
 if((e.code==='Enter'||(e.code==='Space'&&(paused||finished)))&&e.target.closest?.('button,a'))return
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT'||e.target.tagName==='INPUT'&&e.code!=='Escape'&&e.code!=='KeyP')return
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 if(!e.repeat)press(e.code)
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{release();hush(true);if(!busy&&!map.open&&g&&!g.won&&!paused&&g.clock>2)pause()}
onfocus=()=>hush(paused||map.open)
window.addEventListener('pagehide',()=>{if(!busy&&!map.open)save()})
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.classList.add('down');press(b.dataset.k)}
 b.onlostpointercapture=()=>{b.classList.remove('down');keys.delete(b.dataset.k)}
}
function set(id,value){if($(id).textContent!==String(value))$(id).textContent=value}
function eventMessage(ev){
 if(ev.text)return ev.text
 if(ev.kind==='fruit')return g.bonus===3?'All three pomegranates!':'Golden pomegranate  '+g.bonus+'/3'
 if(ev.kind==='bounce')return '+2  ·  Goat bounce!'
 if(ev.kind!=='branch')return ''
 if(g.leaves<3)return 'Schach gathered  '+g.leaves+'/3'
 if(g.practice)return 'Three bundles! Head back to the farm.'
 return touch?'Three bundles! Tap the scroll to travel back.':'Three bundles! Press T to travel back.'
}
function hud(){
 const p=g.p,[x,name,art,station,y]=goal(g)
 if(+$('score').textContent!==g.wallet){
    const coins=$('score').parentElement
    coins.classList.toggle('wide',g.wallet>=1000)
    bump(coins)
 }
 if($('fruit').textContent!==g.bonus+'/3')bump($('fruit').parentElement)
 set('score',g.wallet);set('fruit',g.bonus+'/3')
 const points=levelPoints(g)
 if(+$('points').textContent!==points){
    set('points',points)
    if(points)bump($('points').parentElement)
 }
 $('hearts').setAttribute('aria-label',p.hp+' hearts')
 heartIcons.forEach((o,j)=>o.classList.toggle('lost',j>=p.hp))
 const current=g.won?(start==='temple'?'Chag Sameach!':'Level complete!'):name
 if($('task-label').textContent!==current){
    set('task-label',current)
    $('task').setAttribute('aria-label',current+(g.room||g.practice?'. View mission':'. View mission and level map'))
    missionArt(art)
    bump($('mission-art'))
 }
 const here=context(g)?.[2]===station&&!!station
 const close=Math.abs(x-p.x)<=1.45
 const vertical=close&&Number.isFinite(y)&&Math.abs(y-p.y-(station?0:1))>1.15
 $('compass').hidden=(station?here:close&&!vertical)||g.won||!!station&&g.p.target===station
 $('compass').className=vertical?(y>p.y?'up':'below'):x<p.x?'left':''
 markers(g,art)
 for(let ev of g.events){
   if(ev.kind==='arrival')messageUntil=0
   effect(ev.kind)
   const msg=eventMessage(ev)
   if(msg){messageUntil=g.clock+2;set('message',msg)}
 }
 $('message').hidden=messageUntil<=g.clock||g.won
 hideHelp=hideHelp||!!p.action||!!g.review||p.x>10||g.clock>8.5||g.won
 $('tip').style.opacity=hideHelp||messageUntil>=g.clock?0:1
 if(g.clock-lastSave>2.5||g.events.some(e=>['win','craft','check','decoration','fruit','chest','arrival'].includes(e.kind)))save()
 if(g.won){
    $('hud').hidden=$('touch').hidden=$('markers').hidden=true
    $('practice').hidden=true
 }
 if(g.won&&!finished&&g.clock>g.wonAt+(start==='temple'?3.74:1.58)){finished=true;save();panel()}
}
let running=false
const held=(...list)=>list.some(k=>keys.has(k))
function loop(now){
 const raw=last?Math.max(0,(now-last)/1000):0;last=now
 const dt=Math.min(.074,raw)
 if(!paused&&!busy&&!map.open&&photo.hidden){
   const k={dir:+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),run:held('ShiftLeft','ShiftRight'),down:held("ArrowDown","KeyS"),held:held(...jumpKeys),...pending}
   remainder+=dt
   g.events.length=0
   while(remainder>=tick){step(g,k);remainder-=tick;k.jump=k.use=pending.jump=pending.use=false}
   if(g.clock>2&&slow<32){
      slow=raw>.028?slow+1:Math.max(0,slow-2)
      if(slow===32)world.layout(true)
   }
   world.render(g,dt)
   follow(g)
   if(!finished)hud()
 }
 requestAnimationFrame(loop)
}
new ResizeObserver(()=>{if(world&&!busy){world.layout();if(paused||finished){g.events.length=0;world.render(g,0)}}}).observe(canvas)
prepareSound()
destination()
