import {goal,floor,ledges,trials} from '../game.js'
import {landscapes} from './pictures.js'
import {canReturn,postsFor,spacePins} from './checkpoint.js'
import {symbol} from '../hud-art.js'

// The pause map uses actual ground, wood, item and ride positions. The top
// lane is the current objective, the middle is the boy, the bottom is travel.
export function showTrail(container,g,travel,touch){
 const c=g.course,ground=c?.floor||floor,boards=c?.ledges||ledges
 const first=ground[0][0],length=ground.at(-1)[1]-first
 const x=u=>3+94*(u-first)/length
 const y=v=>67-v*3.9
 const [target,label,icon,,height]=goal(g)
 const sky=landscapes[c?.sky||'hills']
 const dry=c?.sky==='desert'||c?.region===2
 let tiles=''
 function surface(a,b,h,bridge=false){
    const left=10*x(a),width=10*(x(b)-x(a)),top=y(h)*2
    if(!bridge)tiles+=`<rect x="${left}" y="${top}" width="${width}" height="138" fill="url(#ashlar)" stroke="#885031" stroke-width="1.2"/>`
    tiles+=`<rect x="${left-.8}" y="${top-2}" width="${width+1.6}" height="7" rx="2.5" stroke="${bridge?'#693510':dry?'#be7127':'#436920'}" stroke-width="1.5" fill="${bridge?'#fdad4c':dry?'#ffdf8a':'#bde044'}"/>`
 }
 for(const [a,b,h,type] of ground)surface(a,b,h,type==='bridge')
 for(const [a,b,h] of boards)surface(a,b,h,true)
 for(const q of g.rides||[])if(q.active)surface(q.u-q.w/2,q.u+q.w/2,q.h,true)
 // Arcs stay secret until found. Only pomegranates and the next task
 // appear here, so the coin trails can still be discovered in play.
 const fruit=g.prizes.filter(q=>q.kind==='fruit')
 const prizes=fruit.map(q=>`<span class="trail-fruit${q.taken?' got':''}" style="left:${x(q.x)}%;top:${y(q.y)}%" aria-label="Pomegranate${q.taken?', found':''}">${symbol('fruit')}</span>`).join('')
 const posts=postsFor(g),start=c?.start||[trials.village.x,0]
 const landmarks=[start,...posts]
 const centers=spacePins(landmarks.map(([u])=>x(u)))
 const pins=landmarks.map(([u,h],i)=>{
    if(posts.length&&Math.abs(centers[i]-x(u))>.4){
       tiles+=`<path d="M${10*centers[i]} 165 L${10*x(u)} ${y(h)*2}" stroke="${!i||g.flags[i-1]?'#80ecff':'#edce92'}" stroke-width="4" stroke-linecap="round"/>`
    }
    const name=i?'flag '+i:'the start',active=canReturn(g,i-1)
    const raised=!i||!!g.flags[i-1]
    const title=active?'Return to '+name+(touch?'':' · '+i):raised?'Return when you’re ready':'Reach '+name+' to open it'
    return `<button data-post="${i-1}" class="${raised?'raised':''}" style="left:${centers[i]}%" title="${title}" aria-label="${title}" ${active?'aria-keyshortcuts="'+i+'"':'disabled'}>${symbol(i?'flag':c?.icon||'home')}${i?'<b>'+i+'</b>':''}</button>`
 }).join('')
 const focus=Math.min(94,Math.max(6,x(target)))
 const top=height??ground.find(([a,b])=>target>=a&&target<=b)?.[2]??0
 const guide=`M${10*focus} 39 L${10*x(target)} ${y(top)*2}`
 const pos=Math.min(96,Math.max(4,x(g.p.x)))
 const junction=Math.abs(focus-pos)<7
 const flags=g.flags.some(Boolean)
 const note=!posts.length?'Follow the golden marker to your family and the Kohen.':
    !canReturn(g,-1)?'Finish your move before returning to a flag.':
    !flags?'Touch a flag on the trail to open a shortcut back.':
    touch?'Choose a blue flag to go back. You keep your supplies.':
    'Choose a blue flag or press its number. 0 takes you to the start.'
 container.innerHTML=`<div class="strip">
   <img class="vista" alt="" src="${sky}"/>
   <svg class="profile" aria-hidden="true" viewBox="0 0 1000 200" preserveAspectRatio="none">
    <defs>
     <linearGradient id="ashlar" x2="0" y2="1"><stop stop-color="#fadd9b"/><stop offset=".4" stop-color="#ca773c"/><stop offset="1" stop-color="#733619"/></linearGradient>
     <linearGradient id="stream" x2="0" y2="1"><stop stop-color="#85f4ff"/><stop offset=".07" stop-color="#1cb2cf"/><stop offset="1" stop-color="#155498"/></linearGradient>
    </defs>
    <rect x="0" y="148" width="1000" height="60" fill="url(#stream)"/>${tiles}
    <path d="${guide}" stroke="#985204" stroke-width="6" stroke-linecap="round" opacity=".71"/>
    <path d="${guide}" stroke="#ffec65" stroke-width="3.4" stroke-linecap="round"/>
   </svg>
   ${prizes}
   <span class="you" style="left:${pos}%;top:${Math.max(junction?57:40,Math.min(70,y(g.p.y)))}%" title="You are here">${symbol('boy')}</span>
   <strong style="left:${focus}%" title="${label}">${symbol(icon)}</strong>
   <div class="posts" role="group" aria-label="Return to a checkpoint">${posts.length?pins:''}</div>
 </div>
 <div class="trail-note"><strong>${label}</strong><span>${note}</span></div>`
 for(const b of container.querySelectorAll('[data-post]'))b.onclick=()=>travel(+b.dataset.post)
}
