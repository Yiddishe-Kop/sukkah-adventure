import {Batch,PI,TAU,sin,cos,node,solid,satin,clamp,random} from './shape.js'
import {Timber,sides,honey,oak,pine,cedar,bronze,iron,linen,lapis,twine,cream,gold,basket,rivet,bind,vessel,fabric,cloth,sprout,blossom} from './craft.js'
import {isDetailed} from './detail.js'
import {grapeShape} from './foliage.js'

function marketFruit(b,x,y,z,s,kind,i){
 const fine=isDetailed(),n=fine?15:7
 const palette=[[0xe63814,0xc31a1d,0xfa4220],[0x893458,0x652962,0x984485],[0xf4a013,0xffb912,0xffca24],[0x76a223,0x9fba2b,0xc0cd22]]
 const color=palette[kind][i%3],fig=kind===1
 if(fig){
    const shape=[[0,.031],[.084,.54],[.245,.842],[.581,.934],[.939,.812],[1.274,.451],[1.604,.172],[1.674,.05]]
    b.form(color,shape.map(([v,r])=>[y+(v-.654)*s,r*s,r*s,z,x+.12*v*v*s]),n)
 }else b.ball(color,x,y,z,s,s*(kind===2?1.075:.975),s,null,n,.22)
 const stem=fig?x+.296*s:x
 b.bar(0x633419,[stem,y+.86*s,z],[stem+.08*s,y+1.151*s,z],s*.09,s*.065,5)
 if(i%2===0)b.leaf(i%4?0x5b9122:0x91b437,stem,y+1.034*s,z,.596*s,1.011*s,[.41,0,i%3?1.28:-1.24],.212)
 if(fine)b.ball(0xffdd9c,x-.38*s,y+.48*s,z+.792*s,.127*s,.075*s,.043*s,[.31,-.5,.54],8)
}
function canopy(root){
 const panels=new Batch(),seams=new Batch(),g=node(root,0,3.105,-.894)
 const count=9,width=.423
 for(let j=0;j<count;j++){
    const col=j%2?0xf39017:0xffc533
    const x=(j-4.5)*width
    const surface=(u,v)=>{
      const q=v*PI
      return [x+u*width,-.557*v-.167*sin(q)-.038*cos(PI*(j+u)/4.5-PI/2)-.037*sin(u*PI),2.033*v]
    }
    cloth(panels,12,16,surface,(u,v)=>u<.108||u>.89?j%2?0xce3819:0xffe589:v>.914&&v<.975?0xfdda50:col)
    const fringe=(u,v)=>{
      const p=surface(u,1)
      p[1]-=v*(.172+.112*Math.sqrt(Math.max(0,1-(u*2-1)**2)))
      p[2]+=.029*sin(v*PI)+.018*sin(u*TAU)
      return p
    }
    cloth(panels,12,6,fringe,(u,v)=>v>.84?0xffe587:j%2?0xe97819:0xffb725)
    const bottom=Array.from({length:11},(_,i)=>fringe(i/10,1))
    seams.tube(0xf8ba4d,bottom,.017,6,17)
    if(j%2===0)for(let u of [.064,.935])seams.tube(0xffefd1,Array.from({length:9},(_,k)=>surface(u,k/8)),.008,5,13)
 }
 for(let i of sides){
   const x=1.823*i
   seams.bar(0xc85c16,[x,-.526,2.043],[x,-.881,2.043],.018,.022,7)
   seams.ball(0xffd877,x,-.84,2.043,.044)
   seams.bar(0xdc4a18,[x,-1.004,2.043],[x,-.896,2.043],.063,.023,10)
 }
 panels.mesh(g,fabric);seams.mesh(g)
 return g
}
function bunches(root){
 const hanger=node(root,-1.485,2.371,.718),b=new Batch()
 for(let j=0;j<3;j++){
    const x=j*.152
    b.bar(twine,[x,0,0],[x,-.212,0],.008,.008,5)
    for(let k=0;k<(isDetailed()?14:7);k++){
       const a=k*2.4,y=-.18-k*(isDetailed()?.038:.075)+.052*j
       b.ball(j===1?0xf7ae22:k%2?0xd62913:0xfd4a11,x+.057*cos(a),y,.07*sin(a),.047,.126,.047,[.48*cos(a),0,.496*sin(a)],isDetailed()?11:6,.13)
    }
 }
 for(let j=0;j<5;j++)b.put(grapeShape(j%3-1),0x7da129,.034+.064*j,-.072,.046,.189,.225,.173,[.04,-.09,-1.04+.516*j])
 b.mesh(hanger,satin)
 return hanger
}
export function makeStall(parent){
 const root=node(parent),r=random(73),frame=new Timber(),metal=new Batch(),prop=new Batch(),wares=new Batch(),cloths=new Batch()
 const fine=isDetailed()
 for(let i of sides)for(let j of sides){
   const x=i*1.553,y=j===1?2.36:2.895,z=j*.697
   frame.box(cedar,x,y*.5,z,.149,y,.155,.031)
   frame.beam(oak,[x,y-.586,z],[x-.475*i,y-.116,z],.083)
   frame.box(oak,x,.119,z,.248,.243,.218,.027)
   bind(metal,x,y-.206,z,.105,3)
 }
 for(let i of sides){
   frame.beam(pine,[i*1.54,2.801,-.88],[i*1.54,2.222,1.036],.136)
   frame.box(cedar,0,i>0?2.302:2.801,.739*i,3.667,.154,.158,.038)
   rivet(metal,i*1.54,2.322,.827,.052)
   frame.box(oak,0,.244,.645*i,3.226,.173,.174)
   frame.box(cedar,1.509*i,.593,0,.112,.824,1.23,.026)
   frame.box(pine,0,.949,.72*i,3.341,.115,.111)
 }
 for(let j=0;j<13;j++){
   const x=(j-6)*.228
   frame.box([0xc57630,0xe2933e,0xb96120][j%3],x,.564,.644,.223,.812,.112,.019,[0,0,.013*sin(j)])
   if(fine)frame.box(pine,x,.568,-.593,.214,.79,.107,.017)
   rivet(metal,x,.847,.708)
   rivet(metal,x,.274,.709)
 }
 for(let i=-2;i<=2;i++)frame.box(i%2?0xed9f3b:0xe79436,0,1.043,.303*i,3.448,.143,.305,.024)
 frame.box(cedar,0,.613,-.632,3,.163,.136,.02)
 const awning=canopy(root),chilies=bunches(root)
 // Low woven trays cradle the fruit. Each pyramid has a different crop.
 for(let k=-1;k<=1;k++){
   const x=1.069*k
   basket(prop,x,1.105,.031,.485,.195)
   for(let layer=0;layer<3;layer++){
      const n=layer===0?9:layer===1?5:1
      const radius=[.344,.213,0][layer]
      for(let j=0;j<n;j++){
        const a=TAU*j/n+.681*layer
        if(k===0&&layer===2)continue
        marketFruit(wares,x+radius*cos(a),1.323+.16*layer+r(-.032,.043),radius*sin(a)+.025,.134+r(-.02,.012),k+1,j)
      }
   }
 }
 const fig=new Batch()
 marketFruit(fig,0,0,0,.156,1,0)
 const prize=fig.mesh(root,satin)
 // A folded blue-bordered linen cloth and a basket of orchard greens.
 cloth(cloths,15,26,(u,v)=>[.817+.613*u,.21+.908*(1-v)+.014*cos(u*TAU*2),.831+.036*sin(u*PI*5)+.04*v*v],(u,v)=>v>.721&&v<.804||v>.86&&v<.921?lapis:linen)
 cloth(cloths,15,6,(u,v)=>[.817+.613*u,1.133+.012*cos(u*TAU*2)-.012*v**8,.187+.657*v],(u,v)=>v<.16?lapis:linen)
 for(let i=0;i<12;i++)prop.bar(cream,[.82+i*.055,.236,.854],[.827+i*.055,.132+r(-.041,.031),.887],.012,.008,6)
 basket(prop,-1.477,0,1.037,.413,.436,true)
 for(let i=0;i<7;i++)marketFruit(wares,-1.477+.248*sin(TAU*i/7),.47+r(0,.063),1.034+.243*cos(TAU*i/7),.132,3,i)
 marketFruit(wares,-1.477,.583,1.04,.147,3,0)
 vessel(prop,0xad4b1f,1.848,0,.28,1.18,true)
 vessel(prop,0xe48036,1.938,0,-.292,.808,false)
 sprout(prop,r,1.851,.627,.28,1.31,14)
 for(let k=0;k<4;k++)blossom(prop,r,1.73+.074*k,.639,.329,1.052,k%2?0xe62422:0xffdc3c)
 frame.mesh(root);metal.mesh(root,satin);prop.mesh(root);wares.mesh(root,satin);cloths.mesh(root,fabric)
 function pose(id,t){
   const wind=id==='wind'?1:.376,ph=TAU*t
   const spring=id==='bounce'?sin(2*ph)*(1-t)**2:0
   awning.rotation.x=.028*wind*sin(ph)+.162*spring
   awning.scale.x=1+.087*spring
   chilies.rotation.z=.14*wind*sin(ph+.124)+.37*spring
   chilies.rotation.x=.118*wind*cos(ph)
   const pick=id==='buy'?sin(PI*t)**2:0
   prize.position.set(.011+pick*.213,1.627+.377*sin(pick*PI)-.378*pick,.041+1.461*pick)
   prize.rotation.z=pick*.54
   prize.scale.setScalar(1+.39*pick)
 }
 pose('idle',0)
 return {root,pose}
}
