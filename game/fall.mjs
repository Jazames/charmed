import {flightPoint,openStretch} from './world.mjs'

/// <summary>Start on the collision frame, spending the fraction of the step left after wheel contact.</summary>
export function launch(fall,speed,travel,dt){
 const distance=Math.hypot(fall.landing.x-fall.park.x,fall.landing.z-fall.park.z)
 if(fall.cactus){
  fall.cactus.breakApart()
  const start={...fall.park},sin=Math.sin(start.face),cos=Math.cos(start.face)
  /// <summary>Project the bike and rider into the lane opened by the broken cactus.</summary>
  const point=(d,w=0)=>({x:start.x+sin*d+cos*w,z:start.z+cos*d-sin*w})
  let coast=0
  const velocity=Math.max(4.6,speed),range=Math.min(10,velocity*.7)
  for(let d=.15;d<=range;d+=.15){
   if(!openStretch(start,point(d),.02))break
   coast=d
  }
  const takeoff=Math.min(.43,Math.max(.21,(Math.hypot(start.x-fall.cactus.x,start.z-fall.cactus.z)+.18)/velocity))
  const duration=Math.max(.36,2*coast/velocity)
  const ride=coast*(1-Math.max(0,1-takeoff/duration)**2)
  const from=point(ride)
  let landed=false
  for(const forward of [.67,.35,0])for(const width of [1.48,1.04,.68])for(const side of [start.side,-start.side]){
   const to=point(ride+(coast-ride)*forward,width*side)
   if(!landed&&openStretch(from,to,.04)){
    fall.landing=to;fall.sign=side;landed=true
   }
  }
  Object.assign(fall.park,point(coast))
  Object.assign(fall,{start,coast,duration,takeoff,flight:takeoff+.54,time:0,rising:true,end:5.47})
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
 const {start,duration,coast,takeoff,flight}=fall
 const jump=blend(t,takeoff,flight),air=Math.sin(Math.PI*jump),scatter=reduced?.45:1
 const roll=1-Math.max(0,1-t/duration)**2
 const bike={...park,x:start.x+(park.x-start.x)*roll,z:start.z+(park.z-start.z)*roll}
 const breath=blend(t,3.97,4.29)-blend(t,4.29,5.38)
 const grimace=blend(t,.04,.22)-blend(t,3.89,4.14)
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
  x:bike.x+(landing.x-bike.x)*jump,z:bike.z+(landing.z-bike.z)*jump,
  bike,spin:coast*roll/.36,grimace,breath,close:blend(t,.54,1.33)-blend(t,4.69,5.47),
  tuck:air*.39,crouch:.42*(blend(t,flight-.19,flight)-blend(t,flight,flight+.2)),
  height:air*.68*scatter,prone:0,
  pan:sign*2.96*blend(t,.14,1.24)*(1-blend(t,4.67,5.47))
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
