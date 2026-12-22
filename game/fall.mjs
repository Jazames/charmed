import {flightPoint} from './world.mjs'

/// <summary>Start on the collision frame, spending the fraction of the step left after wheel contact.</summary>
export function launch(fall,speed,travel,dt){
 const distance=Math.hypot(fall.landing.x-fall.park.x,fall.landing.z-fall.park.z)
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
/// <summary>Carry momentum over the bars, open out face down, then plant the palms and rise.</summary>
export function tumblePose(fall,reduced=false){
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
  pan:reduced?0:fall.sign*1.17*blend(u,0,.78)*(1-blend(t,push+.07,end))
 }
}
