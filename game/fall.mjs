import {flightPoint} from './world.mjs'

/// <summary>Start on the collision frame, spending the fraction of the step left after wheel contact.</summary>
export function launch(fall,speed,travel,dt){
 const distance=Math.hypot(fall.landing.x-fall.park.x,fall.landing.z-fall.park.z)
 if(fall.cactus){
  fall.cactus.breakApart()
  Object.assign(fall,{flight:.82,time:0,rising:true,end:4.83})
  return
 }
 fall.flight=Math.max(.62,Math.min(.87,distance/Math.max(1,speed)*1.36))
 fall.time=dt*Math.max(0,1-fall.contact/travel)
 fall.push=fall.flight+.26
 fall.end=fall.push+.79
}
/// <summary>Hold the face-down keyframe until a fresh button press, even after a background pause.</summary>
export function advanceFall(fall,dt){
 if(fall.waiting)return
 fall.time+=dt
 if(!fall.rising&&fall.time>=fall.push){
  fall.time=fall.push
  fall.waiting=true
 }
}
/// <summary>Only a deliberate input after landing can start the get-up animation.</summary>
export function standUp(fall){
 if(!fall.waiting)return false
 fall.waiting=false;fall.rising=true
 return true
}
/// <summary>Interpolate a single motion between two instants.</summary>
function blend(t,a,b){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
/// <summary>Flinch, spring sideways, land on both feet and pluck three pears in turn.</summary>
function cactusPose(fall,reduced){
 const {time:t,sign,park,landing,cactus}=fall
 const jump=blend(t,.17,.82),air=Math.sin(Math.PI*jump),scatter=reduced?.45:1
 const wince=(blend(t,.03,.18)-blend(t,.31,.94))*scatter
 const pears=[[-.218,.572,.102],[.218,.572,.102],[0,.351,.199]].map((spot,i)=>{
  const phase=t-1.05-i*1.002
  const grab=blend(phase,0,.32)*(1-blend(phase,.67,.99))
  const pull=blend(phase,.29,.37),release=blend(phase,.39,.7)
  const drop=Math.max(0,Math.min(1,(phase-.69)/.54))
  return {spot,hand:i===1?0:1,grab,pull,release,drop}
 })
 return {
  cactus,pears,time:t,scatter,wince,seat:1-jump,pitch:0,angle:0,
  x:park.x+(landing.x-park.x)*jump,z:park.z+(landing.z-park.z)*jump,
  tuck:air*.39,crouch:.42*(blend(t,.62,.84)-blend(t,.84,1.05)),
  height:air*.68*scatter,prone:0,
  pan:sign*2.85*blend(t,.08,1.22)*(1-blend(t,4,4.83))
 }
}
/// <summary>Carry momentum over the bars, open out face down, then plant the palms and rise.</summary>
export function tumblePose(fall,reduced=false){
 if(fall.cactus)return cactusPose(fall,reduced)
 const {time:t,flight,push,end}=fall
 const u=Math.min(1,t/flight),air=4*u*(1-u)
 const along=1-(1-u)**1.42
 const tuck=blend(u,0,.29)*(1-blend(u,.49,.84))
 const prone=blend(u,.62,.96)*(1-blend(t,push,push+.39))
 const kneel=blend(t,push,push+.39)*(1-blend(t,push+.39,end))
 const rise=blend(t,push,push+.41)
 const spin=reduced?0:2*Math.PI*blend(u,-.043,.819)
 return {
  ...flightPoint(fall,along),seat:1-blend(u,0,.26),tuck:reduced?0:tuck,prone,crouch:kneel,
  angle:spin+Math.PI*.5*blend(u,reduced?.08:.57,.99)*(1-rise),
  height:air*(reduced?.54:1.21)-.748*prone+.057*Math.sin(Math.PI*blend(t,flight,flight+.17)),
  pitch:.34*Math.sin(Math.PI*blend(u,0,.64)),
  pan:reduced?0:-fall.sign*1.17*blend(u,0,.78)*(1-blend(t,push+.07,end))
 }
}
