import {places,job,nearest,ingredients,secondsLeft,milestones,allStations,goal} from './adventure.js'
import {storyList} from './journey/objectives.js'
import {symbol,bump} from './hud-art.js'

const $=id=>document.getElementById(id)
const cell=(image,label,total,required)=>'<span class="ingredient '+(total>=required?'enough':'')+'"><i>'+symbol(image)+'</i><span>'+label+'</span><b>'+total+'/'+required+'</b></span>'

export function route(g){
 const steps=milestones(g)
 const target=g.course&&goal(g)[2]
 const next=g.course?steps.findIndex(step=>!step[2]&&step[0]===target):!g.jug?0:!g.watered?g.water?2:1:g.leaves<3?3:!g.harvest?2:g.rope?5:4
 $('route').innerHTML=steps.map(([art,name,done],index)=>
    '<div class="'+(done?'got':next===index?'current':'')+'" aria-label="'+name+(done?', done':next===index?', next':'')+'"><i>'+symbol(art)+'</i>'+name+'</div>').join('')
}
function checklist(g,goalArt){
 const list=g.course?storyList(g):[
  ['jug','Jug',g.jug],['drop',g.watered?'Watered':'Water',g.watered||g.water],
  ['flax',g.harvest?'Picked':'Flax',g.harvest],['coil','Rope',g.rope],['branch','Schach',g.leaves===3,g.leaves+'/3']
 ]
 const row=$('supplies')
 const target=g.course?goalArt:!g.jug?'jug':!g.watered?(g.water?'flax':'drop'):
    g.leaves<3?'branch':!g.harvest?'flax':!g.rope?'coil':null
 const next=list.findIndex(([art,,done])=>art===target&&!done)
 const state=list.map(([,name,done,count],i)=>name+' '+(count||(done?'done':'needed'))+(i===next?', next':'')).join(', ')
 if(row.dataset.status===state)return
 row.dataset.status=state;row.setAttribute('aria-label','Mission progress. '+state+'. Open checklist')
 for(const [i,[art,name,done,count]] of list.entries()){
    let part=row.children[i]
    if(!part){
       part=document.createElement('span');part.className='supply'
       part.innerHTML='<i>'+symbol(art)+'</i><small></small><b></b>'
       row.appendChild(part)
    }
    const changed=part.title&&part.title!==name+' '+(count||(done?'done':'needed'))
    part.title=name+' '+(count||(done?'done':'needed'))
    part.querySelector('small').textContent=name
    part.querySelector('b').textContent=count||(done?'✓':'')
    part.classList.toggle('earned',done)
    part.classList.toggle('next',i===next)
    if(changed)bump(part)
 }
}

const activity={build:'Building…',weave:'Weaving…',fill:'Filling…',water:'Watering…',harvest:'Picking…',enter:'Going in…',exit:'Going out…',jug:'Taking jug…',pouch:'Taking coins…'}
const growthTimer='<div class="growing" role="timer" hidden><i>'+symbol('sprout')+'</i> Growing <b></b></div>'
const growthRing='<span class="growth-ring" role="progressbar" aria-label="Flax growth" hidden>'+
 '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">'+
 '<circle cx="20" cy="20" r="16.5" fill="#39281438" stroke="#392814eb" stroke-width="6.2"/>'+
 '<circle cx="20" cy="20" r="16.5" stroke="#fffbd537" stroke-width="3.7"/>'+
 '<circle class="growth-arc" cx="20" cy="20" r="16.5" stroke="#c2f75e" stroke-width="3.7" stroke-linecap="round" '+
 'transform="rotate(-90 20 20)" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>'+
 '</svg></span>'
function markerNode(place,onUse){
 const slot=document.createElement('div')
 const field=place.id==='farm'
 slot.className='marker';slot.hidden=true;slot.id='marker-'+place.id
 slot.innerHTML='<div class="marker-content"><button class="recipe" hidden aria-keyshortcuts="E ArrowUp Escape"></button>'+
  '<button class="action" hidden aria-keyshortcuts="E ArrowUp"><span></span></button>'+
  '<div class="finished" hidden><i>'+symbol('check')+'</i><span></span></div>'+
  (field?growthTimer:'')+
  '<div class="pointer">'+symbol('point')+(field?growthRing:'')+'</div></div>'
 $('markers').appendChild(slot)
 const [recipe,button,done]=slot.firstElementChild.children
 const arrow=slot.querySelector('.pointer')
 // On touchscreens the whole chevron also acts as part of the nearby
 // button. The label remains the single focusable control.
 button.onclick=recipe.onclick=arrow.onclick=()=>onUse(place.id)
 const node={slot,recipe,button,done,arrow,label:button.lastElementChild}
 if(field){
    node.timer=slot.querySelector('.growing')
    node.ring=arrow.querySelector('.growth-ring')
    node.arc=arrow.querySelector('.growth-arc')
 }
 return node
}
function showElement(el,show){
 const hidden=!show
 if(el.hidden!==hidden)el.hidden=hidden
}
function recipeCard(node,g,id,show){
 const card=node.recipe
 showElement(card,show)
 if(!show)return
 const [title,rows,hint]=ingredients(g,id)
 const state=JSON.stringify([title,rows,hint])
 if(card.dataset.state===state)return
 card.dataset.state=state
 card.setAttribute('aria-label',title+'. '+rows.map(([,name,count,need])=>name+' '+count+' of '+need).join(', ')+'. '+hint+'. Close')
 card.innerHTML='<strong>'+title+'</strong><div>'+rows.map(row=>cell(...row)).join('')+'</div><small>'+hint+'</small>'
}
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
function set(el,text){if(el.textContent!==text)el.textContent=text}

function paintGrowth(node,g,growing,near){
 const {ring,arc,timer}=node
 showElement(ring,growing)
 showElement(timer,growing&&near)
 if(!growing)return
 // The simulation owns the clock. Pausing, leaving and returning to the
 // field always show the same progress as the growing stems.
 const progress=g.growth*100
 arc.setAttribute('stroke-dashoffset',(100-progress).toFixed(2))
 const percent=Math.floor(progress)
 if(node.percent!==percent){
    node.percent=percent
    ring.setAttribute('aria-valuenow',percent)
 }
 if(!near)return
 const seconds=secondsLeft(g)
 if(node.seconds!==seconds){
    node.seconds=seconds
    set(timer.lastElementChild,seconds+'s')
    timer.setAttribute('aria-label','Flax growing, '+seconds+' seconds left')
 }
}

// Markers are projected from anchors on the props. Walking or jumping moves
// the camera, never the anchor. Only the nearest station accepts an input.
export function makeMarkers(world,onUse,state){
 $('markers').replaceChildren()
 $('supplies').replaceChildren()
 delete $('supplies').dataset.status
 const nodes=new Map((state.course?.stations||allStations).map(place=>[place,markerNode(place,onUse)]))
 const portrait=matchMedia('(max-aspect-ratio: 2/3)')
 const narrow=matchMedia('(max-width: 610px)')
 const curtain=$('curtain')
 let lastRoom
 return function paint(g,goalArt){
   checklist(g,goalArt)
   const active=nearest(g),p=g.p
   if(lastRoom!==g.room){
     for(const {slot} of nodes.values())slot.hidden=true
     lastRoom=g.room
   }
   const transition=p.action==='enter'||p.action==='exit'
   const fade=transition?clamp((1-p.delay/p.duration-.47)/.53,0,1):clamp(1-(g.clock-g.arrived)/.31,0,1)
   if(curtain.style.opacity!==String(fade))curtain.style.opacity=fade
   for(const place of places(g)){
      const {id,x,y,z,height}=place,n=nodes.get(place)
      const {slot,button,done,arrow,label}=n
      const near=place===active
      const [kind,text,completed]=job(g,place)
      const grow=kind==='grow'
      if(g.won||transition||(place.secret&&!near)||(!grow&&Math.abs(x-p.x)>20)){
         if(!slot.hidden)slot.hidden=true
         continue
      }
      // The chevron keeps its position as the player crosses the use radius.
      // Only the text above it changes. The overlay sits above the WebGL view.
      const [left,top]=world.project(x,y+height,z)
      if(!grow&&((!kind&&!near)||left<.37||left>99.63||top<0||top>100)){
         if(!slot.hidden)slot.hidden=true
         continue
      }
      if(slot.hidden)slot.hidden=false
      const showCard=near&&g.review===id
      const margin=showCard?(portrait.matches?40:16):near?(portrait.matches?24:10):2
      // Keep the same marker in sight during the short trip into the orchard.
      // Only the chevron turns towards the field. The arc always starts at 12.
      const inset=narrow.matches?5.4:2.55
      const tip=grow?clamp(left,inset,100-inset):left
      const edge=grow?clamp((Math.abs(left-50)-50)/8,0,1):0
      const center=clamp(tip,margin,100-margin)
      const anchor=clamp(top+(52-top)*edge,5,98)
      if(n.center!==center){
        n.center=center
        slot.style.left=center.toFixed(3)+'%'
      }
      if(n.anchor!==anchor){
        n.anchor=anchor
        slot.style.setProperty('--anchor',anchor.toFixed(3)+'cqh')
      }
      const shift=tip-center
      if(n.shift!==shift){
        n.shift=shift
        slot.style.setProperty('--shift',shift.toFixed(3)+'cqw')
      }
      const mode='marker'+(near?' near':'')+(showCard?' info':'')+
         (edge>0?(left<0?' field-left':' field-right'):'')+
         (near&&kind&&kind!=='grow'&&!p.action?' usable':'')
      if(slot.className!==mode)slot.className=mode
      recipeCard(n,g,id,showCard)
      const showAction=near&&kind&&!showCard&&!grow
      showElement(button,showAction)
      if(showAction){
         const working=p.target===id&&!!p.action
         set(label,working?(g.course?text+'…':activity[p.action]):text)
         if(button.disabled!==working)button.disabled=working
      }
      const complete=near&&completed&&!kind
      showElement(done,complete)
      if(complete)set(done.lastElementChild,text)
      if(n.ring)paintGrowth(n,g,grow,near)
      showElement(arrow,kind)
   }
 }
}
