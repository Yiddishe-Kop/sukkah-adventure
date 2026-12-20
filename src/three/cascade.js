import * as T from 'three'
import {Batch,TAU,sin,cos,random} from './shape.js'
import {isDetailed} from './detail.js'

// A cross section around each channel, including the back, with horizontal
// speed over the lip then accelerating free fall. The tracks share a draw.
export function waterfall(parent,material,x,y,z,width,height,seed=5,fountain=false){
 const fine=isDetailed(),r=random(seed),pos=[],uv=[],stream=[],index=[]
 const cols=fine?24:14,rows=fine?34:19
 function chute(mid,span,side,thin){
    const first=pos.length/3
    const seed=r(0,TAU),depth=thin?r(.046,.084):r(.126,.183)
    const fall=r(.369,.484),bend=side*r(-.083,.064),fan=r(.054,.147)
    const offset=thin?r(.129,.206):r(-.056,.058)
    const stagger=r(-.051,.038)
    for(let j=0;j<=rows;j++){
      const t=j/rows,d=Math.max(0,(t-.188)/.812)
      const spread=1-.217*sin(d*Math.PI)+fan*d
      for(let i=0;i<=cols;i++){
        const theta=TAU*i/cols
        const s=sin(theta),face=cos(theta)
        const u=mid+span*s*.5
        const across=mid+span*s*spread*.5
        const ridge=sin(u*23+seed)*.017+sin(u*39.75+1.81)*.008
        const front=fountain?-.081*sin(Math.PI*t):height*(fall*(d-1)-.357*(1-t/.188)*(t<.188?1:0))
        const thickness=depth*(1-.43*d)*face
        const px=width*(across-.5)+bend*d*d-.038*sin(4*d)*side
        const py=height*(1-d*d)+stagger*(1-d)+ridge*(1-d)-.046*t
        const pz=front+ridge+offset+thickness*Math.min(1,t*4)
        pos.push(px,py,pz)
        uv.push(u,t);stream.push(s,seed,thin?1:0)
        if(i&&j){
          const a=first+j*(cols+1)+i
          index.push(a-cols-2,a-cols-1,a, a,a-1,a-cols-2)
        }
      }
    }
 }
 const n=width>2.3?7:width>1.65?6:5
 for(let i=0,at=0;i<n;i++){
   const end=i===n-1?1:(i+1+r(-.23,.22))/n
   const mid=(at+end)*.5
   chute(mid,(end-at)*r(1.04,1.264),mid*2-1,false)
   if(i%2===0)chute(at+r(.01,.084),r(.013,.042),mid*2-1,true)
   at=end
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('stream',new T.Float32BufferAttribute(stream,3))
 geo.setIndex(index)
 const jets=new T.Mesh(geo,material)
 jets.position.set(x,y,z);parent.add(jets)
 return jets
}
export function cascades(uniforms){
 return new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,
   vertexShader:`
    uniform float phase,current;
    attribute vec3 stream;
    varying vec2 st;
    varying vec3 lane;
    void main(){
      st=uv;lane=stream;
      vec3 p=position;
      float u=uv.x,t=uv.y,seed=stream.y;
      float packet=13.*t-phase*17.+seed;
      float a=sin(28.*u+phase*3.+t*6.+seed)+.51*sin(51.*u+3.*t-phase*5.);
      float b=sin(packet+u*17.)+.54*cos(2.*packet+u*13.);
      p.x+=.016*current*a*t+.01*b*t*t;
      p.z+=current*(.015*b+.021*a)*(.37+.71*t);
      p.y+=.017*sin(u*14.+phase*7.+seed)*(1.-t);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    uniform float phase,current;
    varying vec2 st;
    varying vec3 lane;
    void main(){
      float t=st.y,u=st.x;
      float s=lane.y;
      float v=t*1.163-phase+s/18.;
      float r=u*32.+s+.49*sin(7.*t+phase*2.+s)+.23*cos(v*29.);
      float a=sin(r*1.432+.48*sin(v*25.+r))+.35*sin(r*3.+s+v*18.);
      float b=sin(r*2.7+.63*sin(2.*r-v*18.)+.49*sin(32.*v))+.24*cos(r*5.+v*35.);
      float cloud=sin(v*41.+sin(3.6*r))*.48+cos(22.*v+2.*r)+.62*sin(r*3.48+v*51.);
      float lip=smoothstep(.03,.18,t)*(1.-smoothstep(.19,.39,t));
      float base=smoothstep(.691,1.,t+.043*cloud);
      float edge=smoothstep(.82,.99,abs(lane.x));
      float tone=clamp(.39+.17*sin(r*.61)+.127*a+.104*b+.076*cloud+.18*lip-.14*edge,0.,1.);
      vec3 c=mix(vec3(.009,.145,.274),vec3(.056,.642,.743),tone);
      c=mix(c,vec3(.008,.497,.46),.53*(1.-smoothstep(.0,.24,t)));
      float light=clamp((.28*a+.21*b+.28*cloud+.24*edge+.13)*.71+.476*lip+.29*base,0.,1.);
      c=mix(c,vec3(.601,.923,1.),light*light);
      float foam=cloud*.48+a*.36+b*.26+edge*.63+lip*.95+base*1.29;
      foam+=.209*sin(u*254.+s+.67*sin(7.*t+v*16.));
      float white=smoothstep(.93,1.28,foam+lane.z*.49+(current-1.)*.29);
      c=mix(c,vec3(.902,1.,1.),clamp(white+.695*base+lane.z*.364,0.,1.));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
 })
}


// Droplets follow different ballistic arcs. They start and end inside the
// pool, so the looping emission never teleports a bead in mid-air.
export function sprayMaterial(uniforms){
 return new T.ShaderMaterial({
   uniforms,vertexColors:true,
   vertexShader:`
    uniform float phase,current;
    attribute vec4 arc;
    attribute vec3 origin;
    varying vec3 tint;
    void main(){
      vec3 p=position-origin;
      float t=fract(phase*arc.w/6.2831853+arc.x);
      float h=4.*t*(1.-t);
      if(arc.w>0.){
        p.y*=.83+1.21*abs(2.*t-1.);
        p*=.39+.69*h;
        p+=vec3(arc.y*t,(h*current-.19)*arc.z,.83*arc.z*t);
      }else{
        float a=sin(6.2831853*t);
        p*=vec3(1.+.17*a,current*(.95+.33*a),1.);
        p+=vec3(a*arc.y,.035*a,.024*cos(6.2831853*t));
      }
      tint=color*(.879+.178*normal.y+.046*normal.z);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p+origin,1.);
    }`,
   fragmentShader:`
    varying vec3 tint;
    void main(){
      gl_FragColor=vec4(tint,1.);
      #include <colorspace_fragment>
    }`
 })
}
export function froth(parent,material,x,z,width,size,r){
 const b=new Batch(),arc=[],origin=[],fine=isDetailed()
 for(let j=0;j<2;j++){
   const count=j?(fine?65:29):(fine?54:28)
   for(let i=0;i<count;i++){
     const u=r(-.514,.514)
     const s=j?r(.009,.038):r(.054,.162)
     const cx=u*width,cy=j?.041:r(.012,.097)*size,cz=r(-.023,.163)*size
     const tint=[0xddffff,0x88dafa,0xffffff,0xb6f9ff,0xf1faff][i%5]
     b.ball(tint,cx,cy,cz,s*(j?1:1.351),s*(j?.99:r(.62,1.29)),s*1.217,null,fine?9:6)
     const phase=r(),spread=j?(u*.381+r(-.113,.124))*size:.051
     const rise=r(.178,.559)*size,speed=j?Math.floor(r(17,34)):-Math.floor(r(7,14))
     while(origin.length<b.p.length){
        arc.push(phase,spread,rise,speed)
        origin.push(cx,cy,cz)
     }
   }
 }
 const mesh=b.mesh(parent,material,false,false)
 mesh.geometry.setAttribute('arc',new T.Float32BufferAttribute(arc,4))
 mesh.geometry.setAttribute('origin',new T.Float32BufferAttribute(origin,3))
 mesh.position.set(x,0,z)
 mesh.geometry.computeBoundingSphere();mesh.geometry.boundingSphere.radius+=.9*size
}
