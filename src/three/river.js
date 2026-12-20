import * as T from 'three'
import {PI,TAU,cos,sin,solid} from './shape.js'
import {isDetailed} from './detail.js'
import {pick} from './masonry.js'

// All the stream surfaces, rippling light on the pebbles and waterfall
// spray use the same clock and world coordinates. Wakes stay attached to
// their rocks when the course moves the surface beneath the camera.
export function riverClock(){
 return {phase:{value:0},current:{value:1}}
}
const waveField=`
 uniform float phase,current;
 float wave(vec2 p){
    float t=phase;
    return current*(.027*sin(2.29*p.x+3.18*p.y-4.*t)
           +.019*sin(5.13*p.y-1.36*p.x-6.*t)
           +.009*cos(5.74*p.x+4.37*p.y+8.*t)
           +.009*sin(8.31*p.y-7.*t+cos(3.6*p.x-3.*t)));
 }
 float ripples(vec2 p){
    p+=vec2(.28*cos(1.62*p.y+phase*3.),.25*sin(1.71*p.x-phase*2.));
    vec2 a=p*6.9;
    float x=sin(a.x+cos(a.y+phase*3.)+.67*sin(1.29*a.x+a.y-phase*3.)-phase*4.);
    float y=cos(a.y+.6*sin(1.23*a.x-phase*4.)+phase*3.);
    float b=sin(dot(a,vec2(-1.06,.7))+phase*2.);
    float k=abs(x+y*.77+b*.83+.4);
    return (1.-smoothstep(.0,.235,k))*.67+(1.-smoothstep(.0,.77,k))*.33;
 }
`
export function clearWater(uniforms,side=false){
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,
   defines:side?{SECTION:1}:{},
   vertexShader:waveField+`
   varying vec3 local,eye;
   varying float distanceFromTop;
   void main(){
      vec3 p=position;
      vec2 st=(modelMatrix*vec4(p,1.)).xz;
      float shift=wave(st);
      distanceFromTop=-p.y;
      #ifdef SECTION
        p.y+=shift*(1.-smoothstep(0.,.36,distanceFromTop));
      #else
        p.y+=shift;
      #endif
      local=vec3(st.x,p.y,st.y);
      eye=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:waveField+`
    varying vec3 local,eye;
    varying float distanceFromTop;
    void main(){
     vec2 p=local.xz;
     float a=phase;
     #ifdef SECTION
       float d=clamp(distanceFromTop*.858,0.,1.);
       float crest=1.-smoothstep(.002,.045,d);
       float streak=pow(.5+.5*cos((p.x+.34*d)*14.+sin(5.*p.y-a*2.)+sin(7.*p.x+a*3.)),5.);
       vec3 c=mix(vec3(.022,.632,.685),vec3(.002,.09,.175),d);
       c+=vec3(.26,.54,.41)*streak*(1.-d)*.35;
       c=mix(c,vec3(.66,1.,.97),crest*.87);
       gl_FragColor=vec4(c,.248+.178*d+.51*crest);
     #else
       vec3 v=normalize(eye);
       float w=wave(p);
       vec2 delta=vec2(w-wave(p+vec2(.021,0.)),w-wave(p+vec2(0.,.021)))/.021;
       vec3 n=normalize(vec3(delta.x,1.,delta.y));
       float fres=pow(1.-clamp(abs(dot(v,n)),0.,1.),3.);
       // Broad blue-green reflections broken up by finer, faster capillaries.
       float undulation=sin(p.y*4.68+cos(p.x*2.94+a*3.)+a*2.);
       float lobe=cos(5.96*p.x+1.34*p.y+sin(p.y*5.96+a*4.)-a*3.);
       float wash=delta.y+.41*delta.x+.057*undulation+.079*lobe;
       float facet=smoothstep(.059,.225,wash);
       float band=cos(19.81*p.y+3.13*sin(2.9*p.x+2.41*p.y-a*2.)-a*11.);
       float crossWave=sin(29.83*p.y-4.3*p.x+sin(p.x*9.7+a*3.)-a*15.);
       float grain=sin(11.53*p.x+24.6*p.y+cos(p.y*7.17+a*7.)-a*4.);
       float flare=sin(18.45*p.x-3.57*p.y+2.28*undulation+a*6.);
       float streak=smoothstep(.885,1.161,.57*band+.54*crossWave+.258*grain);
       float sparkle=smoothstep(.867,1.,flare*.51+grain*.54)*smoothstep(.32,.91,band);
       float shine=facet*streak+sparkle*.81;
       float cell=ripples(p*vec2(.817,1.063));
       vec3 c=mix(vec3(.002,.072,.151),vec3(.006,.524,.448),smoothstep(-.097,.082,w+.038*undulation+.025*lobe));
       c+=vec3(.024,.176,.264)*fres+vec3(.051,.131,.149)*cell;
       c=mix(c,vec3(.146,.717,.815),facet*(.338+.237*crossWave+.154*grain));
       c=mix(c,vec3(.969,.996,1.),clamp(shine,0.,1.));
       gl_FragColor=vec4(c,clamp(.346+.247*fres+.161*facet+.554*shine,.26,.99));
     #endif
     #include <colorspace_fragment>
    }
   `
 })
 mat.forceSinglePass=true
 return mat
}

// A separately modelled wet zone gives even the rocks that break the
// surface an underwater colour. Caustics are projected on the physical bed.
export function riverStone(uniforms){
 const mat=solid.clone()
 mat.shininess=17;mat.specular.set(0x231e1d)
 mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 riverPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriverPos=(modelMatrix*vec4(position,1.)).xyz;riverPos.y=position.y;')
    shader.fragmentShader=waveField+'varying vec3 riverPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 p=riverPos;
       float grain=sin(13.5*p.x+2.*sin(6.1*p.z)+7.1*p.y)*sin(12.72*p.z+14.2*p.y+sin(19.*p.x));
       float speckle=sin(p.x*79.+3.*sin(26.*p.z)+p.y*65.)*sin(p.z*67.+p.y*58.);
       outgoingLight*=1.+.118*grain+.057*speckle;
       float wet=1.-smoothstep(.036,.133,p.y-wave(p.xz));
       if(wet>0.){
          float caustic=ripples(p.xz+p.y*.38);
          vec3 lit=outgoingLight*vec3(.499,.788,.837)+vec3(.004,.092,.139);
          lit*=1.-.589*clamp(-p.y,0.,1.);
          lit+=vec3(.116,.261,.251)*caustic*(.53+smoothstep(-.18,.61,sin(p.z*6.9+phase*3.+p.x)*sin(p.x*3.41+phase*2.)));
          outgoingLight=mix(outgoingLight,lit,wet*.967);
          float line=1.-smoothstep(.003,.054,abs(p.y-wave(p.xz)-.018));
          outgoingLight=mix(outgoingLight,vec3(.52,1.,.959),line*(.436+.291*sin(p.x*17.4+phase*5.+p.z*12.)));
       }
       #include <opaque_fragment>
    `)
 }
 return mat
}

const pebbleColors=[0xceb688,0xa3724f,0xf9db9e,0x7b6256,0xaca48a,0xc88c51,0x7b7c64,0xd69e68]
const rockCache=new Map()
function boulder(shape,n,m){
 const key=[shape,n,m].join()
 if(rockCache.has(key))return rockCache.get(key)
 const pos=[],idx=[],tint=[]
 const round=x=>Math.sign(x)*Math.abs(x)**.781
 // Round off the fracture planes of several shapes of weathered limestone.
 for(let i=0;i<=m;i++){
   const phi=PI*(i/m-.5),y=round(sin(phi)),r=Math.max(0,cos(phi))**.78
   for(let k=0;k<n;k++){
     const a=k*TAU/n
     const px=r*round(sin(a)),pz=r*round(cos(a))
     const wobble=sin(4.51*px+3.71*pz+shape+.78*sin(5*y+shape))*cos(5.47*pz+1.3*y+shape)
     const x=px*(1+.073*wobble)-.12*y+.043*sin(y*3+shape)
     const z=pz*(1+.119*wobble)-y*.107
     const h=y+.099*wobble+.089*px*cos(shape+1)+.096*pz
     const t=1+.213*y+.053*wobble
     pos.push(x,h,z);tint.push(t,t*.977,t*(1+.092*y))
     if(i>0){
        const l=(i-1)*n+k,u=(i-1)*n+(k+1)%n
        idx.push(l,u,l+n,u,u+n,l+n)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
 g.computeVertexNormals()
 rockCache.set(key,g)
 return g
}
export function rock(b,r,x,y,z,w,h=w*.69,d=w*.84,color=pick(r,pebbleColors)){
 const big=w>.321,high=isDetailed()
 const [n,m]=big?(high?[21,13]:[10,6]):(high?[10,7]:[7,4])
 b.put(boulder(Math.floor(r(0,7)),n,m),color,x,y,z,w,h,d,[r(-.096,.108),r(-.53,.631),r(-.133,.123)],.068)
}

// Whitewater runs out across the surface, breaking into flecks as it
// spreads. A smaller version makes a thin, moving lip around bank stones.
export function wakes(uniforms){
 return new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:waveField+`
     varying vec2 st,basin;
     varying float rapids;
     attribute float force;
     void main(){
       vec3 p=position;
       st=uv;rapids=force;
       basin=(modelMatrix*vec4(p,1.)).xz;
       p.y=wave(basin)+.012;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:waveField+`
     varying vec2 st,basin;
     varying float rapids;
     void main(){
       float a=phase;
       vec2 p=basin;
       float band=sin(p.x*8.3+sin(p.y*4.3+a*3.)-a*5.)*.42+cos(p.y*12.7+a*4.+p.x*5.)*.36;
       float noise=sin(21.*p.x+32.*p.y-a*9.+cos(18.*p.y+a*7.))*.29+
                 .36*cos(31.*p.x-16.*p.y+2.*sin(16.*p.y-a*6.)+a*5.)+.34*band;
       float r=length(st)+.047*band+.034*noise;
       float plume=1.-smoothstep(.21,.73,length(vec2(st.x,st.y*2.73))-.17*noise);
       float wash=(1.-smoothstep(.29,1.,r))*rapids;
       float ring=sin(24.*r-a*(rapids>.5?11.:5.)+band*.86);
       float flicker=smoothstep(.36,.76,ring*.71+noise+band*.23);
       float foam=max(rapids*plume*.869,clamp(wash+.16,0.,1.)*flicker);
       float lip=(1.-smoothstep(.016,.077,abs(r-.641)))*(.66+band*.48);
       foam+=lip*(1.-rapids);
       float alpha=(foam+wash*.274)*(1.-smoothstep(.71,.975,r));
       gl_FragColor=vec4(mix(vec3(.019,.662,.735),vec3(.956,1.,1.),smoothstep(.14,.82,foam+noise*.49)),alpha);
       #include <colorspace_fragment>
     }`
 })
}
export function wakePatch(parent,mat,points){
 if(!points.length)return
 const pos=[],uv=[],flow=[],idx=[]
 for(const [x,z,w,d,force] of points){
    const n=force?15:6,first=flow.length
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const u=2*i/n-1,t=2*j/n-1
      pos.push(x+u*w,0,z+t*d);uv.push(u,t);flow.push(force)
      if(i&&j){
        const at=first+j*(n+1)+i
        idx.push(at-n-2,at-n-1,at,at,at-1,at-n-2)
      }
    }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(idx)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('force',new T.Float32BufferAttribute(flow,1))
 mat.forceSinglePass=true
 const wake=new T.Mesh(geo,mat)
 wake.renderOrder=4
 parent.add(wake)
}
