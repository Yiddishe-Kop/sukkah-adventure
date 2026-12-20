import {thumbnails} from './thumbs/index.js'
const $=id=>document.getElementById(id)
const paintings={...thumbnails,house:thumbnails.home,pool:thumbnails.water}
const icon=key=>'<img alt="" draggable="false" src="'+paintings[key]+'">'

// Individual SVG shapes stay sharp on a phone. The gradients have separate
// IDs so a missing heart never changes the sheen on the other two.
function heart(i){
 return `<svg viewBox="0 0 84 80" aria-hidden="true"><defs>
 <radialGradient id="berry${i}" cx=".33" cy=".18" r=".85"><stop stop-color="#ff9976"/><stop offset=".33" stop-color="#ff4739"/><stop offset=".61" stop-color="#ff201a"/><stop offset=".896" stop-color="#d90912"/><stop offset="1" stop-color="#aa0719"/></radialGradient>
 <linearGradient id="candy${i}" x1="0" x2=".3" y2="1"><stop stop-color="#fff3b8"/><stop offset=".55" stop-color="#ff5135"/><stop offset="1" stop-color="#a50917"/></linearGradient></defs>
 <path fill="#930514" stroke="#4a180f" stroke-linejoin="round" stroke-width="4.1" d="M42 76C32 70 4 53 3 30C1 5 27-4 42 14C57-4 83 5 81 30C80 52 52 70 42 76Z"/>
 <path fill="url(#berry${i})" stroke="url(#candy${i})" stroke-width="2" d="M42 71C27 61 6 45 6 27C6 8 28-1 42 18C56-1 78 8 78 27C78 47 55 63 42 71Z"/>
 <path fill="#ffc5b4" opacity=".75" d="M10 31C9 19 17 8 27 11Q35 12 34 17Q27 17 24 23Q15 34 10 31Z"/>
 <ellipse fill="#fff" cx="19" cy="19" rx="7.7" ry="4.1" transform="rotate(-37 19 19)"/>
 <path d="M49 16Q61 3 71 15" fill="none" stroke="#ffc3af" stroke-width="3.7" stroke-linecap="round"/>
 <path d="M68 44Q63 54 45 65" fill="none" stroke="#ff593c" stroke-width="2" stroke-linecap="round"/>
 <circle cx="12" cy="29" r="2" fill="#fff8df"/></svg>`
}
const paper=`<svg class="parchment" aria-hidden="true" viewBox="0 0 390 88" preserveAspectRatio="none">
 <defs>
 <linearGradient id="vellum" x1=".16" x2=".158" y2="1">
 <stop stop-color="#e9963f"/><stop offset=".08" stop-color="#ffdd8b"/><stop offset=".22" stop-color="#fff1c8"/><stop offset=".55" stop-color="#fff4d2"/><stop offset=".8" stop-color="#ffebbe"/><stop offset=".938" stop-color="#f4c06a"/><stop offset="1" stop-color="#d18a3e"/>
 </linearGradient>
 <linearGradient id="fold" x2=".2" y2=".93"><stop stop-color="#fff3bf"/><stop offset=".33" stop-color="#ffe094"/><stop offset=".75" stop-color="#d99648"/><stop offset="1" stop-color="#a45019"/></linearGradient>
 </defs>
 <path fill="#ae642a" stroke="#642a0e" stroke-linejoin="round" stroke-width="3" d="M22 8L355 8Q387 8 379 32L377 50Q386 83 359 84L25 84C0 86 8 65 11 48C19 23 2 5 22 8Z"/>
 <path fill="url(#vellum)" stroke="#883d15" stroke-linejoin="round" stroke-width="2.5" d="M22 5L75 5L80 10L82 5L166 6Q233 3 304 6L315 5L317 10L321 5L364 5Q375 6 376 13L373 28L368 32L374 33L372 52Q372 70 364 79L335 79L332 73L327 79Q268 78 211 80L169 78L164 74L160 79L22 79L14 71Q20 46 15 32L21 30L15 27L12 13Q14 5 22 5Z"/>
 <path d="M25 12L71 11M86 11Q166 15 308 10M326 11L361 11" fill="none" stroke="#fff8cd" stroke-width="4"/>
 <path d="M363 7C389 0 387 18 381 31L376 54C377 66 385 71 378 78Q373 85 356 79Q365 76 362 62Q359 45 366 26Q373 9 363 7Z" fill="url(#fold)" stroke="#8a4518" stroke-width="2.4"/>
 <path d="M366 58Q379 50 383 64Q385 75 375 76Q367 76 369 68Q370 62 377 65Q370 69 375 71Q381 69 376 62L366 63Z" fill="#a15c28" stroke="#73310d" stroke-width="1.8"/>
 <path d="M22 5C1 3 1 18 9 33C15 49 3 60 7 74Q9 85 29 80C38 77 33 65 26 62Q30 37 21 26Q14 8 28 6Z" fill="url(#fold)" stroke="#843a15" stroke-width="2.5"/>
 <path fill="#a55b27" stroke="#763011" stroke-width="2" d="M9 74Q8 61 24 62Q39 64 30 76Q20 83 17 74Q16 65 25 68Q22 70 23 73Q31 72 25 67Q14 64 13 76Z"/>
 <path d="M76 18l8 3m-15 45 12-2m260-45 10 2m-57 46 5-1m-161 6 16-1m86-56 13-1" fill="none" stroke="#da9e4f" opacity=".63" stroke-linecap="round" stroke-width="2"/>
 </svg>`
const jug=`<svg viewBox="0 0 100 92" aria-hidden="true">
 <defs><radialGradient id="jug" cx=".315" cy=".27" r=".78"><stop stop-color="#ffdb70"/><stop offset=".48" stop-color="#ed962a"/><stop offset=".81" stop-color="#c75c15"/><stop offset="1" stop-color="#80320f"/></radialGradient>
 <linearGradient id="pour" x2=".2" y2="1"><stop stop-color="#d5faff"/><stop offset=".4" stop-color="#29c7f4"/><stop offset="1" stop-color="#0464c8"/></linearGradient></defs>
 <g transform="rotate(42 46 44)" stroke-linecap="round">
 <path d="M38 35C0 26 2 63 30 62" fill="none" stroke="#642508" stroke-width="13"/><path d="M38 35C0 26 2 63 30 62" fill="none" stroke="#e78b2b" stroke-width="7"/>
 <path d="M36 13H57Q52 29 60 31C79 41 79 65 59 76H35C13 64 16 39 33 31Q41 26 36 13Z" fill="url(#jug)" stroke="#632408" stroke-width="3.6"/>
 <path d="M21 43Q46 53 72 43L74 58Q46 67 20 57Z" fill="#2167ad" stroke="#ffe380" stroke-width="2.9"/>
 <path d="M23 49l8 6 7-4 8 6 7-5 8 4 9-7" fill="none" stroke="#ffedb6" stroke-width="2.78"/>
 <path d="M34 75Q47 78 60 75L58 80Q45 84 34 79Z" fill="#d5771b" stroke="#70300b" stroke-width="2.5"/>
 <ellipse cx="46" cy="13" rx="16" ry="6" stroke="#753110" stroke-width="4" fill="#622606"/>
 <path d="M29 14Q46 25 63 14M37 27Q46 31 54 27" stroke="#ffbd4a" stroke-width="4" fill="none"/>
 <path d="M37 35L32 39" stroke="#fff5bd" stroke-width="4"/>
 </g>
 <path fill="url(#pour)" stroke="#135b99" stroke-width="2" d="M72 28Q95 30 95 56L88 55Q89 37 72 32ZM93 59Q103 71 94 74Q86 75 93 59M82 50Q89 61 82 63Q76 61 82 50Z"/>
 <path d="M77 31Q92 35 92 46" stroke="#c4faff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
export const arrow=`<svg aria-hidden="true" viewBox="0 0 56 56"><path fill="#76340b" stroke="#76340b" stroke-width="6" stroke-linejoin="round" d="M5 21H26V9L50 29L26 49V37H5Z"/><path fill="#fca425" d="M5 19H26V7L50 27L26 47V35H5Z"/><path d="M8 22H29V14L42 24" fill="none" stroke="#fff6a3" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`
const spark=`<svg class="spark" viewBox="0 0 40 40" aria-hidden="true"><path fill="#fff7bd" d="M20 0Q20 19 40 20Q21 21 20 40Q19 21 0 20Q19 19 20 0"/></svg>`
export function drawHud(){
 $('hearts').innerHTML=[0,1,2].map(heart).join('')
 $('currency').innerHTML=icon('coin')+spark
 $('pom').innerHTML=icon('fruit')
 $('task').insertAdjacentHTML('afterbegin',paper)
 $('compass').innerHTML=arrow

}
export function missionArt(id){
 if($('mission-art').dataset.symbol===id)return
 $('mission-art').dataset.symbol=id
 $('mission-art').innerHTML=symbol(id)
}
export function bump(el){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 el.animate([{transform:'scale(1)'},{transform:'scale(1.19) rotate(-4deg)',offset:.39},{transform:'scale(.952) rotate(1deg)',offset:.73},{transform:'scale(1)'}],{duration:390,easing:'ease-out'})
}

const drop='<path fill="#0d568e" stroke="#073969" stroke-width="5" stroke-linejoin="round" d="M32 4Q55 32 55 42A23 20 0 0 1 9 42Q9 31 32 4Z"/><path fill="#20bffd" d="M32 5Q55 32 54 40A22 18 0 0 1 10 40Q10 31 32 5"/><path fill="#65edff" d="M32 8Q55 42 35 46Q17 47 18 32Z"/><ellipse fill="#fffce1" cx="23" cy="31" rx="4.6" ry="9" transform="rotate(27 23 31)"/>'
const coil='<g stroke-linecap="round" fill="none"><path d="M45 42Q51 56 58 54" stroke="#54210e" stroke-width="11"/><path d="M45 42Q51 56 58 54" stroke="#ffb333" stroke-width="6"/>'+[24,16,8].map(r=>'<circle cx="30" cy="31" r="'+r+'" stroke="#753310" stroke-width="12"/><circle cx="30" cy="30" r="'+r+'" stroke="#ffb433" stroke-width="7"/><circle cx="30" cy="29" r="'+r+'" stroke="#ffe987" stroke-width="4" stroke-dasharray="2 6"/>').join('')+'<path stroke="#91491e" stroke-width="5" d="M37 56L47 36"/><path stroke="#f8e8ad" stroke-width="3" d="M37 56L47 36"/></g>'
const flax='<path d="M32 59Q34 49 29 19" fill="none" stroke="#457521" stroke-width="6" stroke-linecap="round"/><path d="M32 55Q11 56 8 36Q25 34 32 55M33 46Q33 29 55 29Q51 45 33 46" fill="#80c723" stroke="#25622c" stroke-width="3"/>'+Array.from({length:5},(_,k)=>'<ellipse cx="29" cy="10" rx="9" ry="9.5" fill="#4ba6ff" stroke="#1c54b4" stroke-width="2.5" transform="rotate('+k*72+' 29 22)"/>').join('')+'<circle cx="29" cy="22" r="7" fill="#ffcb33" stroke="#fff1a8" stroke-width="2"/>'
const sprout='<path d="M32 56Q29 37 37 14" stroke="#366626" fill="none" stroke-width="6" stroke-linecap="round"/><path d="M30 44Q8 48 5 24Q24 21 30 44M34 32Q31 10 59 6Q58 29 34 32" fill="#93d834" stroke="#356822" stroke-width="3"/><path d="M11 28Q20 27 25 36M40 20L52 12" fill="none" stroke="#e1ff82" stroke-width="4" stroke-linecap="round"/>'
const check='<path d="M10 34L25 50L55 14" fill="none" stroke="#135e34" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 31L25 47L55 11" fill="none" stroke="#fffef0" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>'
const point='<path d="M7 14Q9 10 14 13L32 25L50 13Q56 10 57 17L56 31Q56 34 53 37L36 52Q32 56 28 52L9 36Q7 34 7 31Z" fill="#b95708" stroke="#53250d" stroke-width="5"/><path d="M8 14L32 27L56 14L55 29L32 47L9 29Z" fill="#ffb115"/><path d="M10 15L32 27L54 15L50 23L32 36L14 23Z" fill="#fff397"/><path d="M14 16L32 27L48 18" fill="none" stroke="#fffdd7" stroke-width="4" stroke-linecap="round"/>'
const marks={drop,coil,flax,check,sprout,point}
const empty=jug.slice(0,jug.indexOf('<path fill="url(#pour)"')).replace('rotate(42 46 44)','translate(4 4)')+'</svg>'
function unique(svg,key){
 return svg.replaceAll('id="jug"','id="jug-'+key+'"').replaceAll('#jug)','#jug-'+key+')')
   .replaceAll('id="pour"','id="pour-'+key+'"').replaceAll('#pour)','#pour-'+key+')')
}
let serial=0
export function symbol(key){
 if(key==='jug'||key==='water')return unique(key==='jug'?empty:jug,serial++)
 if(marks[key])return '<svg viewBox="0 0 64 64" aria-hidden="true">'+marks[key]+'</svg>'
 return icon(key)
}
