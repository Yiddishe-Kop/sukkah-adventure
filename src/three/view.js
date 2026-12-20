import {lightRig} from './sunlight.js'
import * as T from 'three'
export function view(canvas,alpha=false,shared=null){
 const renderer=shared||new T.WebGLRenderer({canvas,antialias:true,alpha,powerPreference:'high-performance'})
 const gl=renderer.getContext()
 const device=gl.getExtension('WEBGL_debug_renderer_info')
 const software=device&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(device.UNMASKED_RENDERER_WEBGL))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.04,125)
 const {sky,sun,rim,fill,setSun}=lightRig(scene)
 function resize(dpr=1.65){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(w<1||h<1)return
   const ratio=Math.min(dpr,window.devicePixelRatio||1,Math.sqrt(2850000/(w*h)))
   renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
   camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 return {renderer,scene,camera,sun,sky,fill,rim,setSun,resize,software}
}
