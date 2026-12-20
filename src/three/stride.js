import {soleHeight} from './sandals.js'
import {clamp,sin,cos} from './shape.js'
import {strideLength} from '../gait.js'

// Fore/aft reach, clearance above the ground and foot pitch at key poses.
// The planted interval runs from heel strike through forefoot push-off.
const keys=[
 [0,-.1,.081,.74],
 [.1,.125,.132,.16],
 [.24,.333,.137,-.37],
 [.325,.328,.084,-.29],
 [.42,.218,0,-.155],
 [.49,.03,0,0],
 [.524,-.066,0,.022],
 [.611,-.224,0,.54],
 [.704,-.334,.066,.92],
 [.81,-.368,.143,1.15],
 [.922,-.253,.135,1.074],
 [1,-.1,.081,.74]
]
function spline(u,j){
 let i=0
 while(i<keys.length-2&&u>keys[i+1][0])i++
 const a=keys[i-1]||keys[keys.length-2],b=keys[i],c=keys[i+1],d=keys[i+2]||keys[1]
 const h=c[0]-b[0],t=(u-b[0])/h,t2=t*t,t3=t2*t
 const slope=(a,b,c)=>{
   const p=(b[j]-a[j])/(b[0]-a[0]+(b[0]<a[0]?1:0))
   const q=(c[j]-b[j])/(c[0]-b[0]+(c[0]<b[0]?1:0))
   return p*q<=0?0:2*p*q/(p+q)
 }
 return b[j]+(c[j]-b[j])*(3*t2-2*t3)+h*((t3-2*t2+t)*slope(a,b,c)+(t3-t2)*slope(b,c,d))
}

// Solve the two joints in the sagittal plane, keeping the knee facing
// forward. Limit reach by raising the heel when the foot is in flight.
export const thighLength=.25, shinLength=.233
function place(joints,hip,y,z,pitch){
 const {thigh,shin,foot,i}=joints
 const a=thighLength,b=shinLength
 const dy=Math.min(hip-y,Math.sqrt(Math.max(0,(a+b-.004)**2-z*z)))
 const knee=Math.acos(clamp((dy*dy+z*z-a*a-b*b)/(2*a*b),-1,1))
 const leg=Math.atan2(z,dy)+Math.atan2(b*sin(knee),a+b*cos(knee))
 thigh.rotation.set(-leg,0,0)
 shin.rotation.set(knee,0,0)
 foot.rotation.set(pitch+leg-knee,i*.087,0)
}

export function plant(joints,hip,z=0,pitch=0,lift=0){
 place(joints,hip,soleHeight(pitch)+lift,z,pitch)
}

export function runStep(joints,hip,t,sprint){
 const u=(t+(joints.i>0?0:.5))%1
 const pitch=spline(u,3)
 const clearance=spline(u,2)
 const reach=spline(u,1)*(sprint?1.1:1)
 // Roll about the point of contact, rather than swivelling about the ankle.
 const stance=(.5-u)*strideLength(sprint)+.115*sin(pitch)+(pitch>0?.204:-.11)*(1-cos(pitch))
 const weight=clamp(Math.min((u-.33)/.09,(.72-u)/.109))
 const z=reach+(stance-reach)*weight*weight*(3-2*weight)
 place(joints,hip,soleHeight(pitch)+clearance*(sprint?1.33:1),z,pitch)
}
