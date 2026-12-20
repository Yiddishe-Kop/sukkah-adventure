// Item ids shared with the actual pickups and the map illustrations.
// A gift from an earlier stop is shown in the recipe but never spent twice.
export const items={
 rope:['Rope','coil'],reed:['Reeds'],boat:['Sailboat'],willow:['Aravos'],aravos:['2 aravos','willow'],
 grape:['Grapes'],bell:['Bell'],myrtle:['Hadassim'],hadassim:['3 hadassim','myrtle'],
 pin:['Bronze pins'],water:['Water','drop'],date:['Dates'],lulav:['Lulav'],wool:['Wool'],
 kinds:['Four Kinds'],cloth:['Cloth'],pack:['Pack'],wheat:['Wheat'],flour:['Flour'],
 honey:['Honey'],olives:['Olives'],oil:['Oil'],wick:['Wick'],clay:['Clay'],lamp:['Lamp'],
 bread:['Bread'],caravan:['Caravan','cart'],key:['Keys'],pass:['Pass','tower'],
 crate:['Baskets','crate'],coin:['Coins'],korban:['Lamb','lamb'],family:['Family','kinds'],
 sail:['Sail','boat'],chick:['Dove','dove'],sluice:['Spring','fountain'],sluice2:['Wheel','fountain'],
 treat:['Treat','grape'],call:['Little kid','goat'],flock:['Reunion','goat'],fix:['Wheel','pin'],
 watered:['Watered','water'],dates:['Shared','date'],box:['Box','chest'],citron:['Esrog','esrogCharm'],
 tie:['Branches','lulav'],store:['Stored','chest'],sew:['Pack','pack'],mill:['Mill','wheat'],
 mix:['Dough','flour'],bake:['Bread','bread'],crush:['Crushed','olives'],press:['Pressed','press'],
 shape:['Lamp','lamp'],wicked:['Fitted','wick'],first:['First','lamp'],second:['Second','lamp'],third:['Third','lamp'],
 lock:['Bridge','bridge'],turn:['Gate','tower'],sale:['Sale','coin'],buy:['Lamb','lamb'],
 follow:['Lamb','lamb'],drink:['Drink','water'],gather:['Family','kinds'],welcome:['Dove','dove']
}
const legacies={
 village:'rope',ferry:'boat',brook:'aravos',vine:'bell',myrtle:'hadassim',oasis:'water',palms:'lulav',
 citron:'kinds',camp:'pack',wheat:'flour',bread:'bread',oil:'oil',lamp:'lamp',ridge:'caravan',gate:'pass',bazaar:'korban',steps:'family'
}
export function rewardIcon(id){
 const legacy=legacies[id]
 return items[legacy]?.[1]||legacy||'sanctuary'
}
export function inherit(course){
 const carried=Object.fromEntries(course.gifts.map(id=>[legacies[id],1]))
 if(course.id==='temple')carried.korban=1
 return carried
}
export const have=(g,id)=>id==='coin'?g.wallet:g.done[id]!=null?1:g.bag[id]||0
const name=id=>items[id]?.[0]||id
const icon=id=>items[id]?.[1]||id
const missing=(g,s)=>Object.keys(s.need).find(key=>have(g,key)<s.need[key])
export function task(g,s){
 if(g.done[s.id]!=null)return [null,doneLabel(s),true]
 return ['story',s.label]
}
function doneLabel(s){
 return ({call:'Kid found',follow:'Lamb following',first:'Lit',second:'Lit',third:'Lit',
    buy:'Paid',sale:'Delivered',sail:'Sail mended',sluice:'Open',sluice2:'Open',
    chick:'Dove safe',lock:'Bridge raised',watered:'Watered',turn:'Gate open',flock:'Reunited'})[s.id]||'Done'
}
function lines(g,s){
 return Object.entries(s.need).map(([id,count])=>[icon(id),name(id),Math.min(have(g,id),count),count])
}
export function recipe(g,id){
 const s=g.course.stations.find(q=>q.id===id)
 const key=missing(g,s)
 const guide=g.course.stations.find(q=>q.id===key)
 return [s.label,lines(g,s),guide?.label||s.tip||g.course.hint]
}
export function storyGoal(g){
 const s=g.course.stations.find(s=>g.done[s.id]==null)
 if(!s)return [g.p.x,g.course.title,g.course.icon]
 const key=missing(g,s)
 if(!key&&g.p.x<s.x-s.radius){
   // A later recipe can use something on the way to this stop. Let
   // players collect it as they pass without changing interaction order.
   let along
   for(const p of g.prizes){
      if(p.kind!=='supply'||p.taken||p.x>=s.x||p.x<g.p.x-2.46)continue
      if(!g.course.stations.some(job=>g.done[job.id]==null&&job.need[p.key]>have(g,p.key)))continue
      if(!along||p.x<along.x)along=p
   }
   if(along){
      const id=along.key
      return [along.x,'Find '+name(id).toLowerCase()+'  '+have(g,id)+'/'+g.totals[id],icon(id),null,along.y]
   }
 }
 if(key){
   let next,dx=Infinity
   for(const p of g.prizes)if(p.key===key&&!p.taken){
     const r=Math.abs(p.x-g.p.x)
     if(r<dx){next=p;dx=r}
   }
   if(next)return [next.x,'Find '+name(key).toLowerCase()+'  '+have(g,key)+'/'+g.totals[key],icon(key),null,next.y]
 }
 return [s.x,s.label,s.icon,s.id,s.y]
}
export function storyList(g){
 const rows=[],seen=new Set()
 for(const station of g.course.stations){
   for(const id of Object.keys(station.need))if(g.totals[id]&&!seen.has(id)){
     // The bridge takes one key. The city gate needs the whole set.
     const n=g.totals[id]
     rows.push([icon(id),name(id),have(g,id)>=n,have(g,id)+'/'+n])
     seen.add(id)
   }
   const id=station.id
   rows.push([station.icon,station.finish?'Finish':name(id),g.done[id]!=null])
 }
 return rows
}
export function beginTask(g,s,emit){
 const p=g.p
 if(missing(g,s)){
   g.review=g.review===s.id?null:s.id
   emit(g,'inspect')
   return
 }
 g.review=null
 p.action=s.pose;p.target=s.id;p.delay=p.duration=s.duration
 p.vx=0;p.dir=p.x<s.x?1:-1
 emit(g,s.pose==='water'?'pour':s.pose==='fill'?'well':s.pose==='wave'?'inspect':'work')
}
export function endTask(g,s,emit){
 const p=g.p
 p.action=p.target=null
 g.done[s.id]=g.clock
 g.wallet+=s.coins-(s.need.coin||0)
 if(s.finish){
    g.won=true;g.wonAt=g.clock
    emit(g,'win',p.x,p.y+1.15)
 }else{
    p.inv=1.13
    emit(g,s.coins?'chest':s.prop==='torch'?'decoration':'craft',s.x,s.y+1.16,s.after)
 }
}
export function collectSupply(g,item,emit){
 const k=item.key
 g.bag[k]=have(g,k)+1
 const end=g.bag[k]===g.totals[k]
 emit(g,end?'decoration':'branch',item.x,item.y,name(k)+'  '+g.bag[k]+'/'+g.totals[k]+(end?'  ✓':''))
}
