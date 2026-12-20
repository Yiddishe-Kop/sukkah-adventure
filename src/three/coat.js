// Keep the kid's markings in local space. The same curves wrap both flanks
// continuously, with feathered boundaries even on the lighter gameplay mesh.
import {Color} from 'three'
import {velvet} from './sculpt.js'
const rgb=hex=>'vec3('+new Color(hex).toArray().map(n=>n.toFixed(5)).join(',')+')'
const cream=rgb(0xfff6e3),gold=rgb(0xe69753),chestnut=rgb(0xab4f28)

function fur(name,pattern){
 const mat=velvet.clone()
 mat.name=name
 mat.customProgramCacheKey=()=>name
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 furPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n furPos=position;')
   shader.fragmentShader=`
     varying vec3 furPos;
     float edge(float d,float width){
       float delta=width+.55*fwidth(d);
       return 1.-smoothstep(-delta,delta,d);
     }
     float oval(vec2 p,vec2 radii){
       return (length(p/radii)-1.)*min(radii.x,radii.y);
     }
     float joinFur(float a,float b,float radius){
       float h=clamp(.5+.5*(b-a)/radius,0.,1.);
       return mix(b,a,h)-radius*h*(1.-h);
     }
     vec3 marking(vec3 p){
       float side=abs(p.x);
       float h=p.y;
       float z=p.z;
       vec3 milk=${cream};
       vec3 honey=${gold};
       vec3 toast=${chestnut};
       ${pattern}
     }
   `+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=marking(furPos);')
 }
 return mat
}

export const coat=fur('Orchard kid • saddle',`
 // One broad saddle, a narrower shoulder marking, and cream underneath.
 float high=smoothstep(-.16,.4,h);
 float sway=.046*sin(8.*h+.54)+.024*p.x;
 float rear=oval(vec2(z+.319-sway,h-.304),vec2(.202,.439));
 float shoulder=oval(vec2(z-.043-.122*h-.025*sin(h*11.),h-.336),vec2(.091,.299));
 float cap=oval(vec2(z+.139,h-.465),vec2(.322,.124));
 float flank=joinFur(joinFur(rear,shoulder,.063),cap,.104);
 // Pale tail bib and belly follow the volumes of the haunch.
 float bib=oval(vec2(p.x,h-.027),vec2(.194,.24));
 flank=-joinFur(-flank,-joinFur(-bib,-z-.424,.046),.05);
 vec3 fur=mix(toast,honey,.19+.53*high);
 fur=mix(fur,toast,.25*edge(flank+.054,.043));
 float spine=oval(vec2(p.x+.006*sin(z*18.),z+.153),vec2(.062,.354));
 fur=mix(fur,toast,.46*edge(max(spine,.26-h),.017));
 vec3 c=mix(milk,fur,edge(flank,.007));
 float fleck=min(oval(vec2(z+.219,h-.074),vec2(.024,.029)),
                 oval(vec2(z+.278,h-.032),vec2(.015,.018)));
 return mix(c,milk,.84*edge(fleck,.004));
`)

export const blaze=fur('Orchard kid • blaze',`
 // A narrow pale bridge, broadening into the muzzle and forelock.
 float width=.059+.041*smoothstep(.06,.29,h)+.081*smoothstep(.02,.18,-h);
 float bridge=width-side+.008*sin(17.*h);
 float cheek=-.136-h+.066*smoothstep(.15,.362,side);
 float temple=-z+.004+.063*smoothstep(.16,.34,h)-.041*sin(h*12.);
 float mask=-joinFur(joinFur(-bridge,-cheek,.095),-temple,.198);
 float light=.15+.63*smoothstep(-.128,.21,h);
 vec3 c=mix(milk,mix(toast,honey,light),edge(mask,.011));
 // A pale sweep below each eye flows back towards the ear.
 float stripe=oval(vec2(z-.169,h+.024+(z-.19)*.185-.018*sin(z*16.)),vec2(.106,.022));
 c=mix(c,${rgb(0xffda99)},edge(max(stripe,.205-side),.006)*.83);
 float blush=length((vec2(side,h)-vec2(.231,-.092))/vec2(.061,.037));
 c=mix(c,${rgb(0xff9368)},.65*exp(-blush*blush)*smoothstep(.07,.19,z));
 c=mix(c,${rgb(0xffc38f)},smoothstep(.285,.424,z-h*.13));
 return c;
`)
