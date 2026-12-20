import * as T from 'three'
import {random,clamp,cos,sin,PI,TAU} from './shape.js'
import {isDetailed} from './detail.js'

// A small tileable sample of stone. Channels carry height, darker inclusions
// and pale veins separately. It is generated once, shared by the whole course
// and mipmapped so that the fine pits don't shimmer as the camera moves.
function mineralTile(){
 const n=256,r=random(799),a=new Uint8Array(n*n*4),noise=new Float32Array(n*n)
 for(let i=0;i<noise.length;i++)noise[i]=r()
 function value(x,y,count){
   const i=Math.floor(x),j=Math.floor(y),mask=count-1
   let dx=x-i,dy=y-j
   dx*=dx*(3-2*dx);dy*=dy*(3-2*dy)
   const u=i&mask,v=(i+1)&mask,k=(j&mask)*n,l=((j+1)&mask)*n
   return (1-dx)*(noise[k+u]*(1-dy)+noise[l+u]*dy)+dx*(noise[k+v]*(1-dy)+noise[l+v]*dy)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n
    const broad=value(4*x,4*y,4)
    const u=x+.108*broad,v=y+.04*value(x*8,y*8,8)
    const b=value(u*8,v*8,8),c=value(u*16,v*16,16)
    const d=value(u*32,v*32,32),e=value(u*64,v*64,64),f=value(x*128,y*128,128)
    const bed=.39*broad+.26*b+.16*c+.109*d+.062*e+.023*f
    const vein=1-clamp(Math.abs(b+.206*c+.071*e-.588)*15)
    const pit=clamp((f+.28*e+.192*d-1.039)*4)+clamp((d+c*.28-.985)*7)*.64
    const idx=(i+j*n)*4
    a[idx]=255*clamp(bed+.098*e+.044*noise[i+j*n]-.161*pit)
    a[idx+1]=255*clamp(pit+.113*noise[i+j*n])
    a[idx+2]=255*clamp(vein*.543+clamp((c+.76*d-.978)*1.54))
    a[idx+3]=255
 }
 const tex=new T.DataTexture(a,n,n,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
let mineral
export function mineralTexture(){return mineral??=mineralTile()}
export function stoneShader(shader){
 shader.uniforms.limestone={value:mineralTexture()}
 shader.vertexShader='varying vec3 quarry;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nquarry=position;')
 shader.fragmentShader='uniform sampler2D limestone;varying vec3 quarry;\n'+shader.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 tileA=vec2(quarry.x+.718*quarry.z,quarry.y-.182*quarry.x+.613*quarry.z);
    vec2 tileB=vec2(quarry.z+.34*quarry.y-.861*quarry.x,quarry.y+.591*quarry.x+.466*quarry.z);
    vec3 a=texture2D(limestone,tileA*.731).rgb;
    vec3 b=texture2D(limestone,tileB*1.48).rgb;
    vec3 d=texture2D(limestone,tileA*2.437).rgb;
    float ridges=.62*a.r+.29*b.r+.09*d.r;
    float pores=smoothstep(.227,.8,max(a.g,.78*d.g));
    float bleach=clamp(.52*a.b+.23*b.b+.32*d.b,0.,1.);
    float relief=ridges*.061-.004*pores;
    float variation=1.+.496*(ridges-.558)-.337*pores;
    diffuseColor.rgb*=variation*vec3(1.,.936+.144*a.r,.814+.341*a.r);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.892,.719),bleach*.371);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
    vec3 udir=cross(dv,normal),vdir=cross(normal,du);
    float det=dot(du,udir);
    vec3 slope=dFdx(relief)*udir+dFdy(relief)*vdir;
    float grit=1.-smoothstep(.025,.126,length(fwidth(quarry)));
    normal=normalize(normal-sign(det)*slope*grit/max(abs(det),.000000001));
  `)
}

// A single hand-dressed ashlar, with four different corner breaks, coursed
// bedding faces, a narrow drafted margin and a raised centre. Build closed
// rings with shared vertices; soft lighting follows the actual cuts.
export function ashlar(batch,r,col,x,y,z,width,height,depth,bevel,tilt,style){
 const local=random(Math.floor(r(0,2147483646))),fine=isDetailed()
 const side=style==='left'||style==='right'
 const w=side?depth:width,h=height,d=side?width:depth
 const a=w*.5,b=h*.5,c=d*.5,small=Math.min(h,w)
 const foundation=style==='wall'||side
 const drafted=foundation||style==='dress'||style==='well'||(h>.248&&w>.411)
 const front=style==='back'?-1:1
 const corner=Math.min(bevel,small*.185)*local(.73,1.24)
 const bound=Math.min(w,h,d)
 const margin=Math.min(small*(drafted?local(.069,.121):.06),.116)
 const rough=foundation?1:style==='well'?.57:.69
 const relief=Math.min(small*.081,d*.16)*local(.613,1.268)*rough
 const edge=Math.min(bound*.105,bevel*.492)
 const topSlope=local(-.037,.039)*h,baseSlope=local(-.023,.022)*h
 const west=local(-.054,.049)*small,east=local(-.051,.046)*small
 const cuts=[],contour=[]
 for(let j=0;j<4;j++){
    const length=corner*local(.514,1.37)
    cuts.push([Math.min(length*local(.688,1.86),a*.538),Math.min(length*local(.617,1.339),b*.583)])
 }
 for(let j=0;j<4;j++){
    const [cx,cy]=cuts[j],sx=j===0||j===3?1:-1,sy=j<2?1:-1
    const n=fine?3:1
    for(let k=0;k<=n;k++){
       const angle=(j+k/n)*PI*.5
       const breakage=k===0||k===n?1:local(.786,1.053)
       contour.push([sx*(a-cx)+cx*cos(angle)*breakage,sy*(b-cy)+cy*sin(angle)*breakage])
    }
 }
 const outline=[]
 for(let i=0;i<contour.length;i++){
   const [X,Y]=contour[i],[xx,yy]=contour[(i+1)%contour.length]
   const len=Math.hypot(X-xx,Y-yy),n=Math.min(fine?8:3,Math.max(1,Math.ceil(len/(fine?.166:.664))))
   for(let k=0;k<n;k++){
     const u=k/n
     const U=X*(1-u)+xx*u,V=Y*(1-u)+yy*u
     const chip=local()<.129?local(.031,.069)*rough:0
     const px=U+V/b*(U>0?east:west)+small*local(-.014,.011)-chip*small*U/a
     const py=V+U/a*(V>0?topSlope:baseSlope)+small*local(-.013,.012)-chip*small*V/b
     outline.push([px,py,local(-.23,.31),local(-.21,.21),local(-.31,.31)-(chip?1.03:0)])
   }
 }
 const n=outline.length
 const coords=[],tints=[],triangles=[]
 const color=new T.Color(col),cs=cos(tilt),ss=sin(tilt)
 const add=(u,v,q,light)=>{
   const px=u*cs-v*ss,py=u*ss+v*cs
   if(side){
      const sign=style==='left'?-1:1
      coords.push(sign*q,py,-sign*px)
   }else coords.push(front*px,py,front*q)
   tints.push(color.r*light,color.g*light,color.b*light)
 }
 const face=c-relief*.376
 const boss=drafted?relief:relief*.25
 const profiles=[
    [edge,-c,.632,0],
    [0,-c+edge,.741,0],
    [0,face-edge,.612,0],
    [edge*.436,face-.151*edge,.797,0],
    [edge*.857,face,1.027,0]
 ]
 if(drafted){
    profiles.push([margin+edge*.338,face,.992,.066],[margin+edge*.632,face+boss*.537,.796,.54])
    if(fine)profiles.push([margin+edge*1.181,face+boss*.734,.981,.81])
 }
 profiles.push([Math.min(small*.328,margin+edge*1.31+boss*.467),face+boss,1,1])
 if(fine)profiles.push([small*.351,face+boss*1.016,.99,1])
 profiles.push([small*.405,face+boss*1.022,1,1])
 const count=profiles.length
 const salt=local(0,TAU)
 for(let j=0;j<count;j++){
   const [inset,depth,shade,crag]=profiles[j]
   for(let i=0;i<n;i++){
     const [px,py,du,dv,dq]=outline[i]
     const fade=clamp((count-1-j)/2.3)
     let X=px*(1-inset/a)+du*crag*margin*.565*fade
     let Y=py*(1-inset/b)+dv*crag*margin*.565*fade
     const bump=sin(X*17+salt+Y*22)*cos(Y*9+X*7+salt)
     const Z=depth+boss*fade*(.123*dq+crag*(.169*bump+.33*dq))
     const light=shade*(1+.072*Y/b+crag*fade*(.047*bump+.087*dq))
     add(X,Y,Z,light)
     if(j>0){
        const l=(j-1)*n+i,k=(j-1)*n+(i+1)%n
        triangles.push(l,k,k+n,l,k+n,l+n)
     }
   }
 }
 const mid=count*n,end=(count-1)*n
 add(0,0,-c,.77);add(local(-.076,.076)*w,local(-.037,.037)*h,face+boss*1.031,1.053)
 for(let i=0;i<n;i++){
   const next=(i+1)%n
   triangles.push(mid,next,i,mid+1,end+i,end+next)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('tint',new T.Float32BufferAttribute(tints,3))
 g.setIndex(triangles);g.computeVertexNormals()
 // Blend the nearly flat interior of the boss toward the face normal.
 // Long, shallow triangles must not imprint a radial pattern on the stone.
 const normals=g.attributes.normal,normal=new T.Vector3()
 const outward=new T.Vector3(side?(style==='left'?-1:1):0,0,side?0:front)
 for(let k=(count-2)*n;k<mid;k++){
   normal.fromBufferAttribute(normals,k).lerp(outward,k>=end?.979:.719).normalize()
   normals.setXYZ(k,normal.x,normal.y,normal.z)
 }
 batch.put(g,0xffffff,x,y,z)
}
