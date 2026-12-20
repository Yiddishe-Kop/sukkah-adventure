import {lightMaterials} from './three/sunlight.js'
import {thumbnails} from './thumbs/index.js'
import {journey,chapter} from './journey/atlas.js'
import {trials} from './game.js'
import {models} from './three/catalog.js'
import {animator} from './three/motion.js'
import * as T from 'three'
import {view} from './three/view.js'
import {PI,TAU,clamp,shadow} from './three/shape.js'
import backdrop from '../art/bg.png'
const $=id=>document.getElementById(id)
const icons={
 play:'M6 3v18l14-9Z',pause:'M7 4v16M17 4v16',next:'M18 5v14M5 5l9 7-9 7Z',prev:'M6 5v14M19 5l-9 7 9 7Z',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',rotate:'M4 8a10 6 0 1 1 -1 7M2 5l1 6 6-1',reset:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5M9 12h6M12 9v6',copy:'M8 8h12v13H8ZM4 16V3h12',down:'M6 10l6 6 6-6',
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='pause'?4:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
for(let k of ['prev','next','rotate','minus','plus','reset','copy'])$(k).innerHTML=icon(k)+$(k).textContent
for(let sel of document.querySelectorAll('.select'))sel.insertAdjacentHTML('beforeend',icon('down'))
const course=location.protocol==='file:'?'Sukkah%20Adventure%203D.html':'/play'
$('test').href=course+'#map'
for(const [key,t] of Object.entries(trials))$('trial').add(new Option(t.label,key))
const destinations=document.createElement('optgroup')
destinations.label='Journey map'
for(const n of journey.slice(1))destinations.append(new Option((chapter(n.id).index+1)+' · '+n.title,n.id))
$('trial').append(destinations)
$('trial').onchange=()=>{
 const id=$('trial').value
 $('try').href=course+(chapter(id)?'#map=':'#start=')+id
 $('try').textContent=chapter(id)?'Map':'Try'
}

const canvas=document.querySelector('canvas')
const {scene,camera,renderer,setSun,resize}=view(canvas)
const ground=new T.Mesh(new T.PlaneGeometry(260,260),new T.ShadowMaterial({opacity:.236,color:0x45334a}))
ground.rotation.x=-PI/2;ground.receiveShadow=true;scene.add(ground)
const grid=new T.GridHelper(38,76,0xb7b29f,0xb7b29f)
grid.material.transparent=true;grid.material.opacity=.26;grid.material.depthWrite=false;grid.renderOrder=-2;grid.position.y=-.015;scene.add(grid)
scene.fog=new T.Fog(0xeee9dd,6,13)
let dirty=true,dive=0,autoAim
const bg=new T.TextureLoader().load(backdrop,()=>{dirty=true})
bg.colorSpace=T.SRGBColorSpace
const studio=new T.CanvasTexture(Object.assign(document.createElement('canvas'),{width:2,height:512}))
const ctx=studio.image.getContext('2d'),wash=ctx.createLinearGradient(0,0,0,512)
wash.addColorStop(0,'#dcebe8');wash.addColorStop(.58,'#f9f6ea');wash.addColorStop(1,'#e4dfcc')
ctx.fillStyle=wash;ctx.fillRect(0,0,2,512);studio.colorSpace=T.SRGBColorSpace
let lift=0,cut=true,feet=false,stem=false;let model,rig,clip,progress=0,playing=true,yaw=.72,pitch=.125,zoom=1,rotating=false,inGame=false,instance,contact
function layout(){
 dirty=true
 resize()
 const a=camera.aspect,uv=Math.min(1,a*9/16)
 bg.repeat.set(uv,Math.min(1,1.7778/a));bg.offset.set((1-uv)/2,(1-bg.repeat.y)/2)
}
new ResizeObserver(layout).observe(canvas);layout()
function angle(){
 dirty=true
 for(let b of document.querySelectorAll('[data-view]')){
   const v=b.dataset.view
   const on=stem?v==='stem':feet?v==='feet':inGame?v==='game':v!=='game'&&v!=='feet'&&v!=='stem'&&Math.abs(Math.sin((yaw-presets[v])/2))<.001
   b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)
 }
 $('rotate').classList.toggle('on',rotating)
}
const presets={front:0,side:PI/2,angle:.72,back:PI,game:1.36,feet:1.13,stem:.056}
for(let b of document.querySelectorAll('[data-view]')) b.onclick=()=>{const wasGame=inGame;autoAim=null
 inGame=b.dataset.view==='game';feet=b.dataset.view==='feet'
 stem=b.dataset.view==='stem';rig.isolate?.(stem)
 if(wasGame!==inGame&&!playing)cut=true
 yaw=presets[b.dataset.view];pitch=feet?.19:inGame?.158:.12;zoom=1;rotating=false;angle()}
function playback(v){playing=v;$('play').setAttribute('aria-label',v?'Pause animation':'Play animation');$('play').innerHTML=icon(v?'pause':'play')}
function choose(id,switching=false){
 if(model.id==='water'&&!inGame){
   const down=id==='underwater'
   autoAim=down?[0,.036]:[.244,.326]
   rotating=false
 }
 clip=model.clips.find(c=>c[0]===id)||model.clips[0];if(!(switching&&model.id==='water'))progress=0
 if(model.id==='well'&&(clip[0]==='repair'||$('trial').value==='oasis')){
   $('trial').value=clip[0]==='repair'?'oasis':'village'
   $('trial').onchange()
 }
 if(model.id==='boy'&&(clip[0]==='lantern'||$('trial').value==='ridge')){
   $('trial').value=clip[0]==='lantern'?'ridge':'hop'
   $('trial').onchange()
 }
 for(let b of $('clips').children){b.classList.toggle('active',b.value===clip[0]);b.setAttribute('aria-pressed',b.value===clip[0])}
 playback(true)
}
const rigs=new Map()
function load(id,pose){
 autoAim=null
 if(model?.id==='water'&&!inGame){yaw=.72;pitch=.125}
 model=models.find(m=>m.id===id)||models[0]
 $('model-name').textContent=model.label
 for(let b of $('model').children){
   const selected=b.value===model.id
   b.setAttribute('aria-checked',selected)
   b.tabIndex=selected?0:-1
 }
 feet=stem=false;rig?.isolate?.(false)
 document.querySelector('[data-view=stem]').hidden=model.id!=='field'
 document.querySelector('[data-view=feet]').hidden=model.id!=='boy'
 if(instance)instance.visible=false
 if(!rigs.has(model.id)){
   const group=new T.Group();scene.add(group)
   const actor=model.create(group);lightMaterials(group);actor.sample=animator(actor)
   const foot=shadow(group,0,0,0,model.height*.65,model.height*.48,.42)
   rigs.set(model.id,[group,actor,foot])
 }
 ;[instance,rig,contact]=rigs.get(model.id);instance.visible=true
 setSun(model.height*1.9)
 $('trial').value=({ropeway:'oasis',lamp:'lamp',esrog:'citron',bell:'vine',pack:'camp',temple:'temple',kohen:'temple',family:'steps',lamb:'bazaar',boat:'ferry',dove:'ferry',oven:'bread',cart:'camp',press:'oil',millWheel:'wheat',gateway:'gate',tower:'gate',palm:'palms',willowTree:'brook',kinds:'citron',butterfly:'canopy',fountain:'falls',dropCharm:'falls',sunCharm:'canopy',esrogCharm:'citrus',goat:'goat',spring:'spring',chest:'spring',field:'garden',loom:'garden',branch:'hop',sukkah:'roof',fruit:'ledge',home:'village',vine:'vine',market:'canopy',tree:'citrus',water:'falls',well:'village'})[model.id]||'hop'
 $('trial').onchange()
 $('details').textContent=model.info
 $('clips').replaceChildren()
 for(const [key,name] of model.clips){const b=document.createElement('button');b.textContent=name;b.value=key;b.onclick=()=>choose(key,true);$('clips').append(b)}
 choose(pose);zoom=1;cut=true
 if(autoAim){[yaw,pitch]=autoAim;autoAim=null}
 angle()
}
const gallery=$('model')
for(const m of models){
 const button=document.createElement('button'),pic=new Image()
 button.type='button';button.value=m.id;button.title=m.label
 button.setAttribute('role','radio')
 button.setAttribute('aria-label',m.label)
 pic.alt='';pic.src=thumbnails[m.id==='temple'?'sanctuary':m.id];pic.draggable=false
 button.append(pic);gallery.append(button)
 button.onpointerenter=()=>{$('model-name').textContent=m.label}
 button.onpointerleave=()=>{$('model-name').textContent=model.label}
 button.onclick=()=>{if(m!==model)load(m.id)}
}
gallery.onkeydown=e=>{
 if(e.code==='Space'||e.code==='Enter'){e.stopPropagation();return}
 const col=getComputedStyle(gallery).gridTemplateColumns.split(' ').length
 const i=models.indexOf(model),n=models.length
 const next={Home:0,End:n-1,ArrowUp:i-col,ArrowDown:i+col,ArrowLeft:i-1,ArrowRight:i+1}[e.code]
 if(next==null)return
 e.preventDefault();e.stopPropagation()
 const choice=gallery.children[(next+n)%n]
 choice.click();choice.focus({preventScroll:true})
}
$('set').onchange=()=>{dirty=true;let hills=$('set').value==='hills';scene.background=hills?bg:studio;grid.visible=!hills}
function readLink(){
 const hash=new URLSearchParams(location.hash.slice(1))
 $('set').value=hash.get('bg')==='hills'?'hills':'studio';$('set').onchange()
 load(hash.get('model'),hash.get('clip'))
 const num=(key,fallback)=>hash.has(key)&&Number.isFinite(+hash.get(key))?+hash.get(key):fallback
 feet=hash.get('feet')==='1'&&model.id==='boy'
 stem=hash.get('stem')==='1'&&model.id==='field';rig.isolate?.(stem)
 inGame=!feet&&!stem&&hash.get('game')==='1';rotating=false
 yaw=num('yaw',feet?presets.feet:stem?presets.stem:inGame?presets.game:model.id==='water'?yaw:presets.angle)
 pitch=clamp(num('pitch',feet?.19:model.id==='water'?pitch:.125),-.25,1.38);zoom=clamp(num('zoom',1),.55,3.6)
 if(hash.has('t')){progress=clamp(num('t',0));playback(false)}
 angle()
}
readLink()
window.addEventListener('hashchange',readLink)
$('play').onclick=()=>playback(!playing)
$('scrub').oninput=e=>{playback(false);cut=true;progress=e.target.value/1000}
function step(d){playback(false);cut=true;progress=(progress+1+d/60/clip[2])%1}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('rotate').onclick=()=>{autoAim=null;if(inGame&&!playing)cut=true;inGame=false;rotating=!rotating;angle()}
$('plus').onclick=()=>{dirty=true;zoom=clamp(zoom*1.2,.55,3.6)}
$('minus').onclick=()=>{dirty=true;zoom=clamp(zoom/1.2,.55,3.6)}
$('reset').onclick=()=>{autoAim=null;yaw=model.id==='water'?.244:.72;pitch=model.id==='water'?.326:.125;zoom=1;rotating=false;feet=stem=false;rig.isolate?.(false);if(inGame&&!playing)cut=true;inGame=false;angle()}
canvas.onwheel=e=>{dirty=true;e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.002),.55,3.6)}
let lastPoint
canvas.onpointerdown=e=>{autoAim=null;canvas.setPointerCapture(e.pointerId);lastPoint=e;rotating=false;angle()}
canvas.onpointermove=e=>{
 if(!canvas.hasPointerCapture(e.pointerId)||!lastPoint)return
 yaw+=(e.clientX-lastPoint.clientX)*.009;pitch=clamp(pitch+(e.clientY-lastPoint.clientY)*.006,-.25,1.38);lastPoint=e;if(inGame&&!playing)cut=true;inGame=false;angle()
}
onkeydown=e=>{
 if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT')return
 if(e.code==='Space'){e.preventDefault();playback(!playing)}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();step(e.code==='ArrowRight'?1:-1)}
}
let timeout
$('copy').onclick=async()=>{
 playback(false);rotating=false;angle();cut=true
 const h=new URLSearchParams({model:model.id,clip:clip[0],t:progress.toFixed(5),yaw:yaw.toFixed(4),pitch:pitch.toFixed(4),zoom:zoom.toFixed(3),game:inGame?1:0,feet:feet?1:0,stem:stem?1:0,bg:$('set').value})
 history.replaceState(null,'','#'+h)
 try{await navigator.clipboard.writeText(model.label+' · '+clip[1]+' · '+(progress*clip[2]).toFixed(2)+'s\n'+location.href);$('notice').textContent='Pose copied. Paste it in the chat with your notes.'}
 catch{$('notice').textContent='Pose saved in the address bar. Copy its link to share.'}
 clearTimeout(timeout);timeout=setTimeout(()=>$('notice').textContent='',3400)
}
let last=performance.now()
function frame(now){
 let dt=Math.max(0,Math.min(.075,(now-last)*.001));last=now
 if(!playing&&!rotating&&!cut&&!dirty){requestAnimationFrame(frame);return}
 dirty=false
 const diveTo=clip[0]==='underwater'&&!inGame?1:0
 if(playing||cut)dive+=(diveTo-dive)*(cut?1:1-Math.exp(-6.7*dt))
 if(autoAim&&(playing||cut)){
    const k=cut?1:1-Math.exp(-7*dt)
    const turn=Math.atan2(Math.sin(autoAim[0]-yaw),Math.cos(autoAim[0]-yaw))
    yaw+=k*turn;pitch+=k*(autoAim[1]-pitch)
    if(Math.abs(turn)+Math.abs(pitch-autoAim[1])<.001){[yaw,pitch]=autoAim;autoAim=null}
    angle()
 }
 if(playing){
   const next=progress+dt*Number($('speed').value)/clip[2]
   const complete=model.id==='field'&&['water','cut'].includes(clip[0])&&progress<1&&next>=1
   progress=complete?1:next%1
   if(complete){cut=true;playback(false)}
 }
 if(rotating){yaw=(yaw+dt*.6)%TAU;angle()}
 const h=stem?1.51:model.height
 if(playing||cut)rig.sample(clip[0],progress,dt,{facing:inGame?1:0},Math.min(.32,clip[2]*.4),cut)
 contact.material.uniforms.op.value=(model.id==='bridge'||model.id==='ropeway'?0:.46)/(1+(rig.pivot?.position.y||0)*6)
 const targetLift=({jump:.68,bounce:model.id==='boy'?1.04:0,cheer:.48,prance:.35,collect:.41})[clip[0]]||0
 if(playing||cut)lift+=(targetLift-lift)*(cut?1:1-Math.exp(-11*dt));cut=false
 scene.fog.near=26;scene.fog.far=43;const distance=(feet?1.72:inGame?19.6:(h+lift)*2.62*(1-.545*dive))/zoom*Math.max(1,(feet?1.6:stem?.68:model.aspect||.75)/camera.aspect)
 const y=feet?rig.pivot.position.y+.283:stem?.783:model.id==='field'?.782:(1-dive)*(lift*.5+h*(.51+clamp((zoom-1)*.22,0,.33)))+.876*dive
 const x=stem?rig.focus.x:0,z=stem?rig.focus.z:0
 camera.position.set(x-distance*Math.cos(pitch)*Math.sin(yaw),y+distance*Math.sin(pitch),z+distance*Math.cos(pitch)*Math.cos(yaw))
 camera.lookAt(x,y,z)
 if(!playing||Math.round(progress*1000)!==+$('scrub').value){
 $('scrub').value=Math.round(progress*1000)
 $('scrub').style.background='linear-gradient(to right,#116758 '+progress*100+'%,#d6dfd9 '+progress*100+'%)'
 $('time').innerHTML=(progress*clip[2]).toFixed(2)+'<span> / '+clip[2].toFixed(2)+'</span>s'
 }
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
frame(last)
