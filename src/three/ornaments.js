import * as T from 'three'
import {Batch,TAU,PI,cos,sin,node,satin,clamp} from './shape.js'
import {citron} from './orchard.js'
import {sparkle} from './coin.js'
import {decorations} from '../secrets.js'

const gold=0xffba12,lemon=0xffdd48,bronze=0xa7470b
const enamel=satin.clone()
enamel.shininess=51;enamel.specular.set(0xaba581)
const light=new T.PlaneGeometry(1,1)
export function halo(parent,color,diameter){
 const material=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{glow:{value:new T.Color(color)}},
    vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 glow;varying vec2 p;
    void main(){float k=max(0.,1.-length(p));gl_FragColor=vec4(glow,k*k*.88);}`
 })
 const mesh=new T.Mesh(light,material)
 parent.add(mesh)
 mesh.scale.setScalar(diameter)
 mesh.renderOrder=2
 return mesh
}
function sun(b){
 for(let j=0;j<12;j++){
    const a=j*TAU/12,s=j%2?.112:.152
    b.ball(0xd4690a,sin(a)*.334,cos(a)*.334,0,.076,s+.023,.052,[0,0,-a])
    b.ball(j%2?gold:lemon,sin(a)*.334,cos(a)*.334,.019,.063,s,.061,[0,0,-a])
 }
 b.ball(bronze,0,0,0,.326,.326,.114)
 b.ring(gold,0,0,.063,.287,.039)
 b.ball(0x137fb7,0,0,.062,.275,.275,.099)
 for(let j=0;j<16;j++){
   const a=TAU*j/16
   b.ball(lemon,.237*cos(a),.237*sin(a),.135,.018,.018,.021,null,7)
 }
 b.ring(0xffc230,0,0,.145,.161,.038)
 b.ball(0xf53e15,0,0,.181,.145,.145,.096)
 b.ball(0xfff5d4,-.061,.067,.258,.036,.028,.021)
}
function drop(b){
 const outline=[[-.386,.012],[-.355,.122],[-.291,.219],[-.201,.273],[-.124,.281],[-.032,.27],[.104,.218],[.29,.092],[.45,.011]]
 b.form(0x019be7,outline.map(([h,r])=>[h,r,r*.673]),22,.258)
 const line=outline.map(([y,x])=>[x,y,0])
 const path=[...line,...line.slice().reverse().map(([x,y])=>[-x,y,0]),line[0]]
 b.tube(gold,path,.049,8,42)
 b.tube(0xffeb8a,path.map(([x,y,z])=>[x,y,z+.039]),.011,6,42)
 b.ball(0x80f5ff,-.109,.041,.137,.06,.136,.018,[0,-.5,-.463])
 b.ball(0xffffff,-.172,-.135,.161,.029,.032,.017)
 for(let i of [-1,1])b.ball(lemon,i*.279,-.112,.013,.076,.078,.069)
}
function esrog(b){
 b.put(citron(),0xffc813,0,-.025,0,1.54,1.55,1.54,[0,-.19,.157])
 b.bar(0x82431c,[.067,-.439,0],[.087,-.521,0],.034,.026)
 b.ball(gold,.087,-.518,0,.051,.027,.053)
 b.leaf(0x2ba52b,-.052,.314,.036,.274,.426,[-.24,.24,1.357],-.426)
 b.leaf(0x73c62c,-.052,.315,.027,.232,.456,[.23,-.22,-1.068],-.41)
 b.ball(0xffeba2,-.156,.068,.258,.052,.093,.021,[0,-.42,-.412])
 b.ball(0xfff9cb,-.13,.194,.215,.028)
}
export function ornament(parent,id){
 const b=new Batch()
 if(id==='sun')sun(b)
 if(id==='drop')drop(b)
 if(id==='esrog')esrog(b)
 const x=id==='esrog'?-.054:0,h=id==='sun'?.537:id==='drop'?.504:.389
 b.ring(gold,x,h,0,.076,.022,null,14)
 b.ball(bronze,x,h-.071,0,.063,.047,.043)
 b.ball(lemon,x,h-.054,.036,.059,.025,.026)
 return b.mesh(parent,enamel,false,false)
}
export function findable(parent,id){
 const root=node(parent),float=node(root),item=ornament(float,id)
 const glow=halo(float,id==='drop'?0x62faff:0xffbc35,2.281)
 glow.position.z=-.043
 const stars=[sparkle(float),sparkle(float),sparkle(float)]
 function pose(clip,t){
   const u=TAU*t,grab=clip==='collect'?t:0
   float.position.y=.096*sin(u)+.96*grab
   float.scale.setScalar((id==='esrog'?1.17:1.049)*(1+.44*sin(PI*grab)-grab*grab))
   item.rotation.y=.486*sin(u)+TAU*grab
   item.rotation.z=.095*cos(u)
   glow.scale.setScalar(2.46+.25*cos(u*2))
   stars.forEach((f,j)=>{
      const theta=u+j*TAU/3
      f.position.set(.532*cos(theta),.542*sin(theta),.296)
      f.rotation.z=.38*sin(theta)
      f.scale.setScalar(.025+1.24*Math.max(0,cos(j*2.19+u*2))**5)
   })
 }
 return {root,pose}
}
// The three keepsakes hang from the lintel, so the player can see each
// discovery on returning home, including before construction is finished.
export function hangingOrnaments(parent){
 const hangers=decorations.map(({id},j)=>{
   const hook=node(parent,(j-1)*.949,2.594,1.413)
   const b=new Batch()
   b.bar(0xc86816,[0,0,0],[0,-.205,0],.015,.013,7)
   b.ball(lemon,0,-.046,0,.053)
   b.mesh(hook,satin,false)
   const jewel=ornament(hook,id)
   jewel.scale.setScalar(.559);jewel.position.y=id==='esrog'?-.416:-.438
   return {id,hook}
 })
 return function display(found,time){
   for(const [i,{id,hook}] of hangers.entries()){
     hook.visible=found[id]!=null
     if(!hook.visible)continue
     hook.rotation.z=.109*sin(time*2.7+i)
     hook.rotation.y=.29*cos(time*2.3+i*.63)
     hook.scale.setScalar(clamp((time-found[id])/.529,.001,1))
   }
 }
}
