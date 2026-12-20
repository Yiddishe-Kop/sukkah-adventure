import * as T from 'three'

// All colours are linear at this point in the Phong shader. Soften the
// bright end before converting to display colour, leaving small highlights
// on glazed fruit, golden coins and eyes. The warm edge follows the sun.
const lit=new WeakSet()
export function lightMaterials(root){
 root.traverse(o=>{
   const paint=o.material
   if(!paint?.isMeshPhongMaterial||lit.has(paint))return
   lit.add(paint)
   const compile=paint.onBeforeCompile
   const key=paint.customProgramCacheKey()
   paint.customProgramCacheKey=()=>key+'|orchard'
   paint.onBeforeCompile=function(shader,renderer){
      compile.call(paint,shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 V=normalize(vViewPosition);
        float edge=pow(max(0.,1.-max(0.,dot(normal,V))),2.7);
        vec3 upSun=normalize(mat3(viewMatrix)*vec3(.69,.82,-.67));
        float warmth=smoothstep(.05,.7,dot(normal,upSun));
        vec3 bounce=mix(vec3(.24,.41,.88),vec3(1.,.73,.29),warmth);
        outgoingLight+=bounce*edge*(.026+.167*warmth)*(.34+diffuseColor.rgb);
        vec3 excess=max(vec3(0.),outgoingLight-.768);
        outgoingLight-=excess-excess/(1.+excess*2.42);
        #include <opaque_fragment>
      `)
   }
   paint.needsUpdate=true
 })
}

// A local contact pool is independent of the directional shadow map.
// Darkest directly below the object, with a soft, cool-tinted falloff.
export function contacts(parent,locations){
 const points=[],uv=[],indices=[],values=[]
 for(let [x,y,z,rx,rz,weight=.39] of locations){
    const start=points.length/3
    for(let [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      points.push(x+u*rx,y+.019,z+v*rz)
      uv.push(u,v);values.push(weight)
    }
    indices.push(start,start+1,start+2,start,start+2,start+3)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('strength',new T.Float32BufferAttribute(values,1))
 geometry.setIndex(indices)
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 at;attribute float strength;varying float weight;
   void main(){at=uv;weight=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 at;varying float weight;
   void main(){
     float d=dot(at,at);
     gl_FragColor=vec4(.084,.055,.083,weight*(1.-smoothstep(.02,1.,d)));
   }`
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.renderOrder=-1
 parent.add(mesh)
 return mesh
}

export function lightRig(scene){
 const sky=new T.HemisphereLight(0xc9e4ff,0xffba89,1.297)
 const sun=new T.DirectionalLight(0xffebc7,2.825)
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536)
 sun.shadow.normalBias=.01;sun.shadow.bias=-.000126;sun.shadow.intensity=.853
 const rim=new T.DirectionalLight(0xffe6aa,2.202)
 rim.position.set(2.24,2.837,-4.699)
 const fill=new T.DirectionalLight(0xc5deff,.774)
 fill.position.set(2.537,.33,4.367)
 scene.add(sky,sun,sun.target,rim,fill)
 function setSun(width=4,x=0,y=0){
   Object.assign(sun.shadow.camera,{left:-width,right:width,top:width,bottom:-width,near:.1,far:width*4+30})
   sun.shadow.camera.updateProjectionMatrix()
   sun.position.set(x-width*1.021,y+width*1.32,width*.671)
   sun.target.position.set(x,y,0)
 }
 setSun()
 return {sky,sun,rim,fill,setSun}
}
