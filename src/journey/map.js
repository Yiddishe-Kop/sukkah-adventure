import {curve,locationOnMap,regionEntry,regionExit} from './path.js'
import {stopDetails} from './journal.js'
import {thumbnails} from '../thumbs/index.js'
import styles from './map.css'
import fields from '../../art/map-kinds.jpg'
import road from '../../art/map-road.jpg'
import city from '../../art/map-city.jpg'
import arrival from '../../art/arrival.jpg'
import {journey,chapter,regions,ready,nextStop} from './atlas.js'
import {symbol} from '../hud-art.js'

const images=[fields,road,city]
const $=id=>document.getElementById(id)
const lock='<svg aria-hidden="true" viewBox="0 0 24 26"><path d="M6 13V9a6 6 0 1 1 12 0v5" fill="none" stroke="currentColor" stroke-width="3.5"/><rect x="2" y="11" width="20" height="14" rx="4" fill="currentColor"/><circle cx="12" cy="18" r="2.7" fill="#42351e"/></svg>'
const check='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 12 6 6L21 5" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>'

const badge=node=>symbol(node.id==='temple'?'sanctuary':node.icon)

export function makeMap(book,enter,back,active){
 const style=document.createElement('style')
 style.textContent=styles;document.head.append(style)
 let selected,front,page
 const folded=matchMedia('(max-aspect-ratio:1/1)')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const position=id=>locationOnMap(id,folded.matches)
 folded.addEventListener('change',()=>{
    if(!map.hidden){page=-1;select(selected)}
 })
 const map=$('map'),hero=$('traveller'),go=$('set-out'),nodes=$('stops')
 const tabs=regions.map((name,index)=>{
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>browse(index)
    $('regions').append(button)
    return button
 })
 hero.innerHTML='<span></span>'
 hero.style.setProperty('--sheet','url("'+thumbnails.traveller+'")')
 function browse(region){
    if(region===page)return
    const group=journey.filter(n=>n.region===region)
    const focus=group.find(n=>n.id===front)||group.find(n=>n.id===book.current)||group[0]
    select(focus.id)
 }
 function place(node){
    const done=!!book.done[node.id],open=ready(book,node.id)
    const b=document.createElement('button')
    b.type='button';b.dataset.stop=node.id
    const stars=book.stars[node.id]||0,picked=book.picked[node.id]||[]
    const found=i=>picked.length===stars?picked.includes(i):i<stars
    b.className='stop '+(done?'cleared':open?'waiting':'locked')+(done&&stars===3?' perfect':'')
    b.style.left=node.x+'%';b.style.top=node.y+'%'
    b.setAttribute('aria-label',`${node.index+1}. ${node.title}. ${done?'Cleared':open?'Open':'Locked'}${open?', '+stars+' out of 3 pomegranates':''}`)
    b.innerHTML='<span class="disc">'+badge(node)+'<b>'+(node.index+1)+'</b>'+
       (done||!open?'<i>'+(done?check:lock)+'</i>':'')+
       (done||stars?'<span class="medal">'+[0,1,2].map(i=>'<span class="'+(found(i)?'found':'empty')+'"></span>').join('')+'</span>':'')+'</span>'+
       '<span class="place-name">'+node.title+'</span>'
    b.onclick=()=>{
       if(selected===node.id&&open)go.click()
       else select(node.id)
    }
    nodes.append(b)
 }
 // The path meets the edge of each page. On changing regions the boy
 // enters along the continuation, just as he would between nearby stops.
 function paint(region,walk){
   page=region
   tabs.forEach((b,i)=>{
      const levels=journey.filter(n=>n.region===i)
      const cleared=levels.filter(n=>book.done[n.id]).length
      b.setAttribute('aria-pressed',i===region)
      b.classList.toggle('region-cleared',cleared===levels.length)
      b.classList.toggle('region-current',i!==region&&i===chapter(front).region&&!book.finished)
      b.title=regions[i]+' · '+cleared+' of '+levels.length+' cleared'
      b.setAttribute('aria-label',b.title)
   })
   $('map-art').src=images[page]
   const souvenir=$('souvenir')
   souvenir.hidden=!book.finished||page!==chapter('temple').region
   if(!souvenir.hidden&&!souvenir.firstElementChild.style.backgroundImage){
      souvenir.firstElementChild.style.backgroundImage='url("'+arrival+'")'
   }
   const group=journey.filter(n=>n.region===page).map(n=>position(n.id))
   const trails=[]
   nodes.replaceChildren()
   function line(before,node,open,shine){
      const d=curve(before,node).d
      trails.push(`<g class="${open?'traveled':'ahead'}${shine?' just-opened':''}"><path d="${d}"/><path d="${d}"/><path d="${d}"/></g>`)
   }
   for(const node of group){
      const before=position(node.previous)
      if(before)line(before.region===page?before:regionEntry(node),node,ready(book,node.id),walk===before.id&&node.id===front)
      place(node)
   }
   const last=group.at(-1)
   if(page+1<regions.length)line(last,regionExit(last),!!book.done[last.id],false)
   $('trails').innerHTML=trails.join('')
   const end=position(front)
   hero.hidden=page!==end.region
   for(const anim of hero.getAnimations())anim.cancel()
   if(!hero.hidden){
      hero.style.left=end.x+'%';hero.style.top=end.y+'%'
      hero.className=''
      hero.dataset.place=end.id
      if(walk&&walk===end.previous&&!reduced.matches){
         const start=position(walk)
         hero.className=start.x>end.x&&start.region===page?'walking west':'walking'
         const path=curve(start.region===page?start:regionEntry(end),end)
         const frames=Array.from({length:37},(_,i)=>{
            const point=path.at(i/36)
            const rise=1.5*Math.abs(Math.sin(i/36*4*Math.PI))
            point.top=(parseFloat(point.top)-rise)+'%'
            return point
         })
         const badge=nodes.querySelector('[data-stop="'+end.id+'"] .disc')
         const latch=document.createElement('i')
         latch.className='unlatch'
         latch.innerHTML=lock
         badge.append(latch)
         latch.addEventListener('animationend',()=>latch.remove(),{once:true})
         const trip=hero.animate(frames,{duration:1150,easing:'ease-in-out'})
         trip.onfinish=()=>{hero.className='';pulse(end.id)}
      }
   }
 }
 function pulse(id){
   if(reduced.matches)return
   const node=nodes.querySelector('[data-stop="'+id+'"] .disc')
   if(!node)return
   const rays=document.createElement('span')
   rays.className='round-rays'
   rays.setAttribute('aria-hidden','true')
   for(let j=0;j<9;j++){
      const star=document.createElement('span')
      star.style.setProperty('--a',j*40+'deg')
      rays.append(star)
   }
   node.append(rays)
   rays.addEventListener('animationend',()=>rays.remove(),{once:true})
   node.animate([{transform:'scale(1)'},{transform:'scale(1.13) rotate(-6deg)'},{transform:'scale(.96) rotate(4deg)'},{transform:'none'}],{duration:486})
 }
 function select(id,walk){
   const n=chapter(id)
   if(page!==n.region)paint(n.region,walk)
   selected=id
   const open=ready(book,id),done=book.done[id],run=book.runs[id]
   for(const b of nodes.children)b.setAttribute('aria-pressed',b.dataset.stop===id)
   $('place-title').textContent=(n.index+1)+' · '+n.title
   const details=stopDetails(book,id,active())
   const info=$('description')
   info.replaceChildren()
   if(details.label){
      const tag=document.createElement('b')
      tag.textContent=(done&&!run?'✓ ':'')+details.label
      info.append(tag,'  ')
   }
   info.append(details.note+(details.progress?'  ·  '+details.progress:''))
   $('place-art').innerHTML=symbol(details.icon)
   $('place-prize').innerHTML=open?symbol('fruit')+' '+(book.stars[id]||0)+'/3':lock+' Locked'
   go.classList.toggle('locked',!open)
   go.textContent=open?(run?'Continue':done?'Replay':'Let’s go!'):'Go to '+(chapter(front).index+1)
   go.onclick=()=>open?enter(id):select(front)
 }
 function show(id,walk,saved){
   front=nextStop(book,book.current)
   page=-1
   map.hidden=false
   $('cleared').innerHTML=symbol('flag')+Object.keys(book.done).length+'/'+journey.length
   $('cleared').setAttribute('aria-label',Object.keys(book.done).length+' of '+journey.length+' levels cleared')
   const fruit=Object.values(book.stars).reduce((a,b)=>a+b,0)
   map.classList.toggle('all-fruit',fruit===journey.length*3)
   $('total').innerHTML=symbol('fruit')+fruit+'/'+journey.length*3
   $('total').setAttribute('aria-label',fruit+' of '+journey.length*3+' pomegranates')
   $('save-warning').hidden=saved
   select(id||front,walk)
   $('back').hidden=!back()
   go.focus({preventScroll:true})
 }
 function key(e){
    if(e.code==='KeyJ'||e.code==='Escape'){back(true);return}
    if(e.code==='Tab'){
       // The two dialogs and all game controls are inert behind the map.
       const group=[...map.querySelectorAll('button:not([hidden])')]
       if(e.shiftKey&&document.activeElement===group[0]){e.preventDefault();group.at(-1).focus()}
       if(!e.shiftKey&&document.activeElement===group.at(-1)){e.preventDefault();group[0].focus()}
       return
    }
    if(e.code==='Space'||e.code==='Enter'){
       e.preventDefault()
       if(!e.repeat){
          const b=document.activeElement
          if(b?.tagName==='BUTTON'&&map.contains(b))b.click()
          else go.click()
       }
       return
    }
    const delta=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,KeyA:-1,KeyD:1})[e.code]
    if(delta){
       e.preventDefault()
       const target=journey[chapter(selected).index+delta]
       if(target)select(target.id)
       go.focus({preventScroll:true})
    }
 }
 // Gestures on the painted land turn the page. A swipe never also
 // activates a button under the player's finger.
 let swipe,swiped=false
 const land=$('land')
 // Ignore only the click synthesized by the swipe itself. A new press
 // starts a new gesture, even when it follows the swipe immediately.
 map.addEventListener('pointerdown',()=>{swiped=false},true)
 map.addEventListener('click',event=>{
   if(!swiped||!event.detail)return
   swiped=false
   event.preventDefault()
   event.stopImmediatePropagation()
 },true)
 land.addEventListener('pointerdown',e=>{
   if(e.isPrimary&&e.pointerType!=='mouse')swipe=[e.clientX,e.clientY]
 })
 land.addEventListener('pointercancel',()=>{swipe=null})
 land.addEventListener('pointerup',e=>{
    if(!swipe||!e.isPrimary)return
    const [x,y]=swipe
    swipe=null
    const dx=e.clientX-x
    if(Math.abs(dx)<Math.max(40,Math.abs(e.clientY-y)*1.8))return
    const next=page-Math.sign(dx)
    if(next>=0&&next<regions.length)browse(next)
    swiped=true
 })
 $('back').onclick=()=>back(true)
 return {show,key,hide(){map.hidden=true},get selected(){return selected},get open(){return !map.hidden}}
}
