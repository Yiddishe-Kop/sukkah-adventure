import * as T from 'three'
import {Batch,node,random,PI,TAU,sin,cos,satin,solid,bright} from './shape.js'
import {rock,riverClock,clearWater,riverStone,wakes,wakePatch} from './river.js'
import {cascades,waterfall,sprayMaterial,froth} from './cascade.js'
import {lowStep,liftAt,lift,highStep,steppingStone,grottoDoor} from '../secrets.js'
import {mineralTexture} from './limestone.js'
import {halo} from './ornaments.js'
import {blades,wildflower} from './flowers.js'
import {gold,bronze,iron,sides} from './craft.js'
import {archPath,pick,stoneMat} from './masonry.js'
import {creeper} from './terrain.js'
import {contacts} from './sunlight.js'

// A subtler use of the limestone grain for walls in deep shade. The pool
// throws turquoise light up the rock, and amber lamps warm the alcoves.
const shadedRock=solid.clone()
shadedRock.shininess=6;shadedRock.specular.set(0x0b0c13)
shadedRock.onBeforeCompile=shader=>{
 shader.uniforms.mineral={value:mineralTexture()}
 shader.vertexShader='varying vec3 cave;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncave=position;')
 shader.fragmentShader='uniform sampler2D mineral;varying vec3 cave;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 st=vec2(cave.x+.671*cave.z,cave.y-.228*cave.x+.548*cave.z);
    vec3 a=texture2D(mineral,st*.476).rgb;
    vec3 b=texture2D(mineral,st*1.5).rgb;
    float under=1.-smoothstep(.0,2.751,cave.y);
    float shade=smoothstep(-6.2,-1.,cave.z);
    outgoingLight*=.64+.3*shade+.34*(a.r-.5)+.22*(b.r-.5)-.08*a.g;
    outgoingLight+=a.b*vec3(.014,.019,.033);
    outgoingLight+=under*vec3(.002,.144,.179)*(.392+.561*a.r);
    outgoingLight+=vec3(.28,.062,.006)*exp(-1.6*length(cave.xy-vec2(-3.09,2.639)));
    outgoingLight+=vec3(.008,.088,.136)*exp(-1.1*length(cave.xy-vec2(1.979,4.297)));
    #include <opaque_fragment>
  `)
}
const slate=[0x39405c,0x403351,0x374d68,0x2c344f,0x51425d,0x423f5f]
const amber=[0xd58c4e,0xeead65,0xd6985a,0xc07349,0xfcd385]
const moss=[0x619525,0x7daa27,0x568636,0x91ac37]

function lamp(parent,x,y,z,size){
 const g=node(parent,x,y,z),metal=new Batch(),flame=new Batch()
 g.scale.setScalar(size)
 metal.bar(iron,[0,-.226,-.349],[0,-.201,0],.048,.052,9)
 metal.form(bronze,[[-.295,.05],[-.23,.123],[-.164,.227],[-.104,.246],[-.071,.129]],14)
 metal.ring(gold,0,-.108,0,.217,.034,[PI/2,0,0])
 metal.bar(bronze,[0,-.111,0],[0,.022,0],.048,.033,8)
 metal.mesh(g,satin,false)
 flame.form(0xffab14,[[-.036,.016],[.003,.096],[.091,.123],[.183,.102],[.264,.057,.044,0,.027],[.361,.028,.023,0,.034],[.432,.005,.005,0,-.014]],12)
 flame.ball(0xfff994,.001,.102,.083,.068,.119,.052)
 const lit=flame.mesh(g,bright,false,false)
 const glow=halo(g,0xff9d23,2.774)
 glow.position.set(0,.148,.145)
 return t=>{
   const f=.089*sin(t*8+x)+.082*cos(t*17+x)+.074*cos(t*23)
   lit.scale.y=1+f;lit.rotation.z=f*.398
   glow.scale.setScalar(2.53+f)
 }
}
function opening(parent,r,x,y,z,s,daylight=null){
 const g=node(parent,x,y,z),stones=new Batch(),ferns=new Batch()
 g.scale.setScalar(s)
 const mouth=new T.ShapeGeometry(archPath(0,-.067,1.21,1.043),24)
 const view=new T.Mesh(mouth,new T.ShaderMaterial({
   uniforms:{day:{value:daylight?1:0},outside:{value:daylight}},
   vertexShader:`varying vec2 spot; void main(){
     spot=position.xy;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec2 spot;uniform float day;uniform sampler2D outside;
    void main(){
     float d=length((spot-vec2(0.,.89))*vec2(.964,.783));
     float soft=1.-smoothstep(.16,1.22,d);
     vec3 sky=mix(vec3(.119,.788,.89),vec3(1.,.893,.391),1.-smoothstep(.2,1.72,spot.y));
     vec2 uv=vec2(.618,.39)+spot*vec2(.129,.164);
     vec3 landscape=texture2D(outside,uv).rgb;
     vec3 color=mix(vec3(.09,.214,.164),landscape*.91+sky*.22,.436+.68*soft);
     gl_FragColor=vec4(mix(vec3(.033,.009,.036)+.071*soft*vec3(.438,.086,.013),color,day),1.);
     #include <colorspace_fragment>
    }`
 }))
 g.add(view)
 for(const i of sides){
    for(let j=0;j<3;j++){
       rock(stones,r,1.042*i,.205+j*.394,.053,r(.222,.367),.307,.256,pick(r,amber))
    }
    blades(ferns,r,.902*i,-.044,.329,.964,8)
    wildflower(ferns,r,.796*i,-.02,.348,.824,'gold')
 }
 for(let j=0;j<=8;j++){
    const a=PI*j/8
    rock(stones,r,cos(a)*1.054,1.213+sin(a)*1.045,.049,.336,r(.264,.375),.335,pick(r,amber))
 }
 for(let i of sides)creeper(ferns,r,i*.811,2.077,.366,i>0?.816:.493,.863)
 stones.mesh(g,stoneMat,false);ferns.mesh(g,solid,false)
 return lamp(g,-.732,1.217,.342,.863)
}

function slab(parent,r,[a,b,y],depth,style){
 const width=b-a,group=node(parent,(a+b)/2,y,0)
 const body=new Batch(),green=new Batch()
 const h=style==='bank'?1.362:style==='lift'?.402:.647
 const warm=style!=='lift'
 body.box(warm?0xbd763e:0x4389a2,0,-h/2,0,width,h,depth,.162)
 body.box(warm?0xfee3a5:0x9ae4db,0,-.088,0,width+.016,.178,depth+.027,.078)
 for(let i=0;i<Math.ceil(width*2.796);i++){
    const x=r(-width*.473,width*.473),z=depth*.462
    const col=pick(r,warm?amber:[0x77bdc2,0x5ba7b2,0x3d91a9,0x256582])
    rock(body,r,x,-h*r(.469,.703),z,r(.199,.397),h*r(.332,.53),r(.109,.256),col)
 }
 for(const side of sides){
   const end=(width*.5-.171)*side
   blades(green,r,end,-.033,-.293,.643,6)
   if(style!=='lift'){
     wildflower(green,r,end,-.038,-.437,.851,'gold')
     wildflower(green,r,end-.156*side,-.013,-.459,.647,'white')
   }
 }
 for(let j=0;j<width*11;j++){
    const x=r(-width*.489,width*.489)
    const z=depth*(j%3===0?-.419:.456)
    green.ball(pick(r,moss),x,-.049,z,r(.092,.272),r(.061,.114),.151,null,7,.216)
 }
 if(style==='lift'){
   body.box(0x14637c,0,-.245,depth*.5+.119,width*.981,.167,.095,.052)
   for(let i=-3;i<=3;i++){
      body.box(gold,i*.251,-.237,depth*.5+.178,.098,.098,.054,.022,[0,0,PI/4])
   }
 }
 if(style==='bank'||style==='high'){
   for(let j=0;j<width*1.54;j++){
      const x=r(-width*.496,width*.496)
      const z=depth*(j%2?-.442:.432)
      blades(green,r,x,-.069,z,r(.32,.895),7)
      if(j%3===0)wildflower(green,r,x,-.016,z-.127,r(.427,.791),j%2?'white':'gold')
   }
   for(let j=0;j<width*5;j++){
      green.puff(j%3?0xe9c082:0xbf9472,r(-width*.45,width*.45),.003,r(-.481,.481),r(.043,.113),.012,r(.029,.074))
   }
 }
 if(style==='high')for(let i=0;i<3;i++)creeper(green,r,(-.32+i*.318)*width,-.018,depth*.5+.246,r(.737,1.316))
 body.mesh(group,stoneMat,false)
 green.mesh(group,solid,false)
 return group
}

export function fallsEntrance(parent){
 const [a,b,y]=steppingStone
 const root=node(parent,(a+b)*.5,y,0),r=random(854)
 slab(root,r,[-(b-a)*.5,(b-a)*.5,0],1.689,'bank')
 const passage=new Batch()
 passage.box(0xce935c,0,-.408,-1.737,b-a,.801,2.341,.145)
 for(let i of sides){
   rock(passage,r,i*1.137,.547,-2.864,.478,1.179,.683,0x834731)
   rock(passage,r,i*.931,-.609,-1.326,.424,.83,.634,0xa76941)
 }
 passage.mesh(root,stoneMat,false)
 const flicker=opening(root,r,0,-.042,-2.457,.814)
 const glow=halo(root,0xffb625,1.154)
 glow.position.set(-.504,1.113,-.341)
 const marker=new Batch()
 for(let i of sides)wildflower(marker,r,i*.654,0,-.408,.892,'white')
 marker.mesh(root)
 function pose(time,parted){
    flicker(time)
    glow.scale.setScalar((1.17+.18*sin(time*4))*(1-.73*parted))
 }
 return {root,pose}
}

// Broken shafts of daylight and drifting specks between the pool and
// the far wall. They recede behind the hand-shaped silhouette of the rocks.
function skylight(parent,r){
 const plane=new T.PlaneGeometry(18,11)
 const light=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:{value:0}},
   vertexShader:`varying vec2 p;void main(){
     p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`uniform float time;varying vec2 p;
   void main(){
      float x=(p.x-.512*p.y-1.467)/(1.356-p.y*.099);
      float ripple=.7+.2*cos(x*9.+.28*sin(time*.83))+.1*cos(18.*x+time*.6);
      float ray=(1.-smoothstep(.24,2.14,abs(x)))*ripple;
      ray+=max(0.,1.-abs(x+2.79)*2.)*.28;
      ray*=smoothstep(-5.4,4.,p.y);
      gl_FragColor=vec4(mix(vec3(.054,.571,.847),vec3(1.,.96,.667),smoothstep(0.,4.7,p.y)),ray*.58);
   }`
 })
 const mesh=new T.Mesh(plane,light)
 mesh.position.set(0,4.113,-3.64);parent.add(mesh)
 const dust=new Batch()
 for(let i=0;i<76;i++){
    const d=r(.009,.032)
    dust.ball(i%3?0xfdead0:0x94edff,r(-6.4,6.4),r(.1,8.319),r(-3.348,-2.431),d,d*1.29,d,null,6)
 }
 const flecks=dust.mesh(parent,bright,false,false)
 return t=>{
    light.uniforms.time.value=t
    flecks.position.set(.286*sin(t*.521),.135*sin(t*.777),0)
 }
}
function caveWall(parent,r){
 const stones=new Batch(),garden=new Batch(),quartz=new Batch()
 const lights=[]
 for(let j=0;j<6;j++){
    for(let x=-15;x<15;){
       const w=r(.82,1.841)
       const h=r(.895,1.448)
       rock(stones,r,x+w,.222+j*1.729,-7.126+r(-.565,.294),w*1.264,h,r(.837,1.726),pick(r,slate))
       x+=w*1.814
    }
 }
 for(let side of sides){
   for(let j=0;j<5;j++){
      const x=(5.764+r(.139,.644))*side
      rock(stones,r,x,.486+j*1.62,-3.892,1.65,1.48,1.892,pick(r,slate))
      rock(stones,r,x+side*1.42,.471+j*1.637,-1.05,1.685,1.462,1.658,pick(r,slate))
   }
   for(let j=0;j<6;j++){
      const x=r(2.89,5.471)*side,z=r(-4.524,-2.681)
      rock(stones,r,x,-.039,z,r(.723,1.119),r(.675,1.342),r(.594,.94),pick(r,slate))
      blades(garden,r,x,.549,z+.467,r(1.22,2.19),10)
   }
   // A spur of the cave wall supports the shelf and the crystal clusters.
   for(let j=0;j<5;j++){
      const x=(3.347+.767*j)*side,z=-4.543+.231*j
      for(let y=0;y<5;y+=1.391)rock(stones,r,x,y,z,1.024,.886,1.26,pick(r,slate))
   }
   // Calcite needles around a small, honey-coloured oil lamp.
   for(let k=0;k<3;k++){
     const x=(2.669+k*1.83)*side,y=side===1?(k===0?2.037:4.73):k===0?2.331:3.641
     const z=-2.109-k*.348
     rock(stones,r,x,y-.651,z-.627,.747,.559,.874,pick(r,slate))
     rock(stones,r,x+side*.331,y-.943,z-1.292,1.039,.753,1.449,pick(r,slate))
     for(let j=-2;j<=2;j++){
        const top=[x+j*.199,y+r(.242,.717),z-.103]
        quartz.bar(0x2ebcbc,[x+j*.088,y-.257,z-.071],top,.13,.078,5,.204)
        quartz.bar(0x9ffae2,top,[top[0]+j*.035,top[1]+.162,top[2]],.078,.006,5,.154)
     }
     // Narrow calcite columns carry the lower shelves all the way into the pool.
     if(k===0){
        for(let j=0;j<4;j++){
          const h=.261+j*.358
          rock(stones,r,x+side*.23,h-.254,z-.79,.562+.123*cos(j*2),.598,.78,pick(r,slate))
        }
        creeper(garden,r,x+side*.36,y-.17,z+.26,1.23,.71)
        blades(garden,r,x-.25*side,y-.168,z+.137,.945,7)
     }
     if(k!==1&&(side===-1||k!==0)){
       rock(stones,r,x+.38*side,y-.356,z+.017,.291,.436,.365,0x6e5062)
       lights.push(lamp(parent,x+.38*side,y+.267,z+.193,1.134))
     }
   }
 }
 for(let j=0;j<19;j++){
   const x=j*1.026-9.4,z=r(-3.62,-1.371)
   const h=7.987+.5*cos(x*2.31)+r(-.481,.34)
   rock(stones,r,x,h,z,.961,1.174,1.028,pick(r,slate))
   for(let k=0;k<3;k++){
      const px=x+r(-.475,.451),d=r(.328,1.331)
      stones.bar(pick(r,slate),[px,h-.215,z+.315],[px+.086,h-d-1,z+.516],.36,.037,8)
   }
   if(j%2)creeper(garden,r,x,h-.524,z+.987,r(.965,2.371),1.097)
 }
 stones.mesh(parent,shadedRock,false)
 garden.mesh(parent,solid,false)
 quartz.mesh(parent,satin,false)
 const beams=skylight(parent,r)
 return t=>{beams(t);for(const f of lights)f(t)}
}

export function stoneLift(root,r){
 const raft=slab(root,r,[...lift,0],1.502,'lift')
 const jet=node(root,0,-.321,-.193)
 const fountain=riverClock()
 const column=waterfall(jet,cascades(fountain),0,0,0,1.126,1,1452,true)
 column.userData.animateShader=true
 const splash=node(raft,0,-.431,-.103)
 froth(splash,sprayMaterial(fountain),0,0,1.29,.52,r)
 return function rise(t,y){
    fountain.phase.value=-t
    raft.position.y=y
    jet.scale.y=y+.034
 }
}

export function makeGrotto(parent,bg){
 const root=node(parent),r=random(1048)
 const wall=caveWall(root,r)
 const sun=opening(root,r,grottoDoor[0],0,-1.039,1.084,bg)
 const levels=new Batch(),growth=new Batch()
 slab(root,r,[-6.239,6.239,0],1.682,'bank')
 slab(root,r,lowStep,1.336,'low')
 const moveStone=stoneLift(root,r)
 slab(root,r,highStep,1.682,'high')
 const pool=node(root,0,-.365,-.784)
 const clock=riverClock(),foam=sprayMaterial(clock),fall=cascades(clock)
 const huge=new T.Mesh(new T.PlaneGeometry(30,13,110,66).rotateX(-PI/2),clearWater(clock))
 huge.renderOrder=3;pool.add(huge)
 const bed=new Batch()
 bed.box(0x116989,0,-1.109,.211,29,.5,12.8)
 for(let i=0;i<114;i++){
    const x=r(-9.48,9.461),z=r(2.05,5.34),d=r(.119,.623)
    rock(bed,r,x,r(-.76,-.216),z,d,d*.819,d*.787)
    if(d>.567)blades(growth,r,x,-.417,z-.611,.833,6)
 }
 bed.mesh(pool,riverStone(clock),false,false)
 growth.mesh(root,solid,false)
 // Secondary falls emerge from a cleft at the back of the cavern.
 waterfall(pool,fall,1.687,0,-2.392,1.469,4.825,92)
 waterfall(pool,fall,-1.968,0,-2.77,.895,2.954,594)
 froth(pool,foam,1.687,-2.392,1.418,1.222,r)
 froth(pool,foam,-1.968,-2.77,.874,.903,r)
 const ledgePlants=new Batch()
 for(let i=0;i<2;i++){
   const x=i?-1.968:1.687,h=i?2.354:4.147,z=i?-5.227:-5.62
   for(let j=0;j<7;j++){
     const side=j%2?1:-1,s=x+r(.964,1.367)*side
     rock(levels,r,s,h-r(.36,1.18),z+.452,r(.553,.843),1.395,.879,pick(r,slate))
     if(j%3)creeper(ledgePlants,r,s,h+.094,z+1.32,r(.659,1.863),.837)
     rock(levels,r,x+r(-.78,.781),h*.39,z,.85,h*.61,.728,pick(r,slate))
   }
   for(let j=-2;j<=2;j++){
     rock(levels,r,x+j*.62,h-.037,z,.635,.336,.691,pick(r,slate))
     blades(ledgePlants,r,x+j*.691,h+.053,z,r(.85,1.269),7)
   }
 }
 ledgePlants.mesh(root,solid,false)
 for(let j=0;j<17;j++){
    const x=r(.47,3.392),h=4.698+.176*cos(x*4)+r(-.26,.238)
    rock(levels,r,x,h,-5.745,.728,.459,.429,pick(r,slate))
 }
 levels.mesh(root,shadedRock,false)
 froth(pool,foam,0,.836,1.581,1.036,r)
 wakePatch(pool,wakes(clock),[[0,1.812,2.481,1.587,1],[3.877,2.883,.691,.647,0]])
 contacts(root,[[lowStep[0]+.616,.738,0,.795,.559,.24],[4.417,highStep[2],0,.619,.481,.361]])
 root.visible=false
 function pose(g){
    const t=g.clock
    const y=liftAt(g.caveTime)
    clock.phase.value=TAU*t/12
    moveStone(clock.phase.value*.836,y)
    wall(t);sun(t)
 }
 return {root,pose}
}
