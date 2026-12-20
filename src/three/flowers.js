import * as T from 'three'
import {Batch,TAU,PI,sin,cos,clamp,random,node,solid} from './shape.js'
import {isDetailed} from './detail.js'

const petals=new Map()
const green=[0x477825,0x79a413,0x2e6b29,0x94ba22,0x618c1d,0x9bab19]
const crimson=[0xf0220e,0xf13417,0xf83014,0xd91619]
const white=[0xfffbdf,0xffefe0,0xfffff5]
const pink=[0xed1759,0xff2674,0xdb1752,0xff4676]
const gold=[0xffb50d,0xffc91b,0xffa709]
const choose=(r,arr)=>arr[Math.floor(r(0,arr.length))]
function petal(fine,red){
 const key=''+fine+red
 if(petals.has(key))return petals.get(key)
 const g=new T.SphereGeometry(1,fine?14:6,fine?10:4),a=g.attributes.position,shades=[]
 for(let j=0;j<a.count;j++){
   const s=a.getX(j),t=(1+a.getY(j))*.5,w=a.getZ(j)
   const rim=clamp((t-.18)*1.48)
   const x=s*(red?.166+.318*t:.209),y=t*(1-.066*Math.abs(s))
   const z=.084*w+.117*s*s+.271*t*t+.041*t*sin(s*6)
   a.setXYZ(j,x,y,z)
   const v=.359+.781*rim+.111*w+.044*cos(6*s)
   shades.push(v*(1+.22*rim),v*(.75+.33*rim),v*(.79+.245*rim))
 }
 g.computeVertexNormals()
 g.setAttribute('tint',new T.Float32BufferAttribute(shades,3))
 petals.set(key,g)
 return g
}

// The red anemones have a black eye and a warm halo of stamens. The pale
// spring daisies have smaller, narrower petals around a honey-yellow centre.
export function flowerHead(b,r,x,y,z,radius,kind='red',tilt=.56,yaw=0){
 const red=kind==='red',daisy=kind==='white'||kind==='gold',fine=isDetailed()&&radius>.069
 const variants=red?crimson:kind==='white'?white:kind==='pink'?pink:gold
 const major=daisy?9:red?6:5,shape=petal(fine,!daisy)
 const face=new T.Quaternion().setFromEuler(new T.Euler(-tilt,yaw,r(-.45,.39),'YXZ'))
 const q=new T.Quaternion(),e=new T.Euler()
 const at=(u,v,w)=>new T.Vector3(u,v,w).applyQuaternion(face).multiplyScalar(radius).add(new T.Vector3(x,y,z)).toArray()
 for(let j=0;j<major;j++){
    const angle=j*TAU/major+r(-.078,.072)
    q.setFromEuler(e.set(r(-.05,.097),r(-.117,.274),-angle,'ZXY')).premultiply(face)
    const size=radius*r(.882,1.132)
    b.put(shape,choose(r,variants),x,y,z,size*r(.97,1.14),size,size,q,.123)
 }
 b.ball(0x4c7b13,...at(0,0,-.077),radius*.358,radius*.367,radius*.14,face,fine?12:6)
 b.ball(red?0x401526:kind==='gold'?0xc05c0f:0xffb613,...at(0,0,.121),radius*.257,radius*.269,radius*.16,face,fine?16:7)
 if(red)b.ball(0x1f1530,...at(0,0,.237),radius*.169,radius*.171,radius*.107,face,fine?14:6)
 if(fine)for(let j=0;j<14;j++){
    let a=TAU*j/14
    b.ball(red?(j%3?0x351625:0xd5781b):0xffcd3a,...at(.244*cos(a),.241*sin(a),.187+r(-.017,.032)),.039*radius,.052*radius,.034*radius,face,6)
 }
}
export function blades(b,r,x,y,z,s=1,n=7){
 for(let i=0;i<n;i++){
   const angle=i*2.399+r(-.107,.214),length=s*r(.212,.461)
   const rx=r(-.186,.467),spread=r(.138,1.281)*(i%2?1:-1)
   b.leaf(choose(r,green),x+r(-.047,.049)*s,y,z+r(-.068,.066)*s,s*r(.066,.12),length,[rx,angle,spread],-.39)
 }
}
export function wildflower(b,r,x,y,z,s=1,kind='red',grass=true){
 const h=r(.332,.624)*s,dx=r(-.141,.173)*s,dz=r(-.11,.094)*s
 const side=r(-.587,.59),tilt=r(.251,.937)
 const end=[x+dx,y+h,z+dz],mid=[x+dx*.73,y+h*.609,z+dz*.394]
 const fine=isDetailed()
 if(fine)b.tube(0x487023,[[x,y,z],mid,end],t=>s*(.015-.007*t),6,8)
 else b.bar(0x4d771d,[x,y,z],end,s*.014,s*.009,5)
 if(grass)blades(b,r,x,y,z,s,fine?11:5)
 for(let j of [-1,1])b.leaf(j<0?0x387729:0x669b23,x+dx*.419,y+.32*h,z+dz*.22,.102*s,.248*s,[r(-.364,.647),r(-.4,.49),j*1.088],-.225)
 const v=(kind==='red'?.154:kind==='pink'?.121:.115)*s
 flowerHead(b,r,...end,v,kind,tilt,side)
}
export function spray(b,r,x,y,z,s=1,kind='red',count=3){
 blades(b,r,x,y,z,s*1.06,9)
 for(let i=0;i<count;i++){
    const a=i*2.487,d=i===0?0:s*r(.146,.278)
    const col=i===count-1&&count>3?(kind==='pink'?'white':'gold'):kind
    wildflower(b,r,x+d*cos(a),y,z+d*sin(a),s*r(.634,1.135),col,i%2===1)
 }
}
export function trailingBlossoms(b,r,x,y,z,s=1,count=7){
 const line=[]
 for(let i=0;i<count;i++){
    const t=i/(count-1),size=s*(1.049-.46*t)
    const u=x+.079*s*sin(6*t+.5),v=y-t*count*.094*s,w=z+.044*cos(t*6)
    line.push([u,v,w])
    const sign=i%2?1:-1
    b.leaf(choose(r,green),u,v,w,.15*size,.275*size,[-.089,.062,PI+sign*.994],-.261)
    if(i%3!==2){
       for(let j=0;j<3;j++){
          const a=j*TAU/3+.793
          const tint=choose(r,pink)
          b.leaf(tint,u+.038*sign,v,w+.036,.122*size,.159*size,[.116,0,a],.101)
       }
       b.ball(0xffdf69,u+.038*sign,v,w+.065,.022*size,.024*size,.019*size,null,7)
    }
 }
 b.tube(0x4e7621,line,t=>.019*s*(1-.716*t),5,9)
}
export function foregroundFlowers(scene,x,z,scale){
 const group=node(scene,x,-1.79,z),b=new Batch(),r=random(Math.floor(x*974+1317))
 for(let k=0;k<12;k++){
    const xx=r(-1.629,1.534),zz=r(-.237,.38),h=.106+.089*cos(2.3*xx)
    b.ball(choose(r,green),xx,h-.18,zz,.441,.299,.423,null,7,.278)
    blades(b,r,xx,h,zz,r(.812,1.616),8)
 }
 for(let j=0;j<5;j++){
    const xx=r(-1.316,1.307),h=.113+.084*cos(2.3*xx)
    wildflower(b,r,xx,h,.056,r(1.05,1.74),j%4===3?'gold':'red')
 }
 for(let i=0;i<6;i++)wildflower(b,r,r(-1.5,1.528),.147,.116,r(.458,.741),i%2?'gold':'white',false)
 b.mesh(group,solid,false,false)
 group.scale.setScalar(scale)
 return group
}
