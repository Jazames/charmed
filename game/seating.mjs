import {places,worldPoint,localPoint,hotTub,saunaDoor,basin,inSauna,roomAt,hallRoute,princeSpot} from './castlePlan.mjs'
import {castlePrince} from './town.mjs'
import {turnTo} from './cycle.mjs'

const half=Math.PI/2
/// <summary>Keep a cushion's render transform and its sit prompt together.</summary>
function chair(room,u,v,angle,scale,red=false){
 return {room,u,v,angle,scale,red,kind:'chair',height:.705*scale,
  ...worldPoint(places[room],u,v),face:places[room].angle+angle}
}
export const chairs=[chair('royal',-3,-.79,-half,.73)]
for(const side of [-1,1]){
 for(const end of [-1,1])chairs.push(chair('book',side*3,-.61+end*1.19,end===1?Math.PI:0,.83,end<0))
 for(let i=-1;i<=1;i++)chairs.push(chair('dining',i*1.73,-1+side*1.568,side===1?Math.PI:0,.74))
 chairs.push(chair('games',side*1.991,-.72,-side*half,.9,true))
}
/// <summary>Place both bathers on separate spots on the same bench or tub ledge.</summary>
function bathSeat(kind,u,v,height,angle=0){
 return {kind,room:'bath',...worldPoint(places.bath,u,v),face:places.bath.angle+angle,height}
}
export const toilet=bathSeat('toilet',3,-11.37,.55)
export const sauna=bathSeat('sauna',-2.37,-11.37,.61)
export const tub=bathSeat('hot tub',hotTub.u-.48,hotTub.v-.65,.53,half-.34)
const partner=new Map([[sauna,bathSeat('sauna',-3.67,-11.37,.61)],[tub,bathSeat('hot tub',hotTub.u-.48,hotTub.v+.65,.53,half+.34)]])
/// <summary>Find only reachable seats in this room, never through a partition.</summary>
export function seatNear(p){
 const room=roomAt(p)?.id
 if(room==='bath'){
  const {u,v}=localPoint(places.bath,p)
  if(basin(p)==='tub'||Math.abs(v-hotTub.v)<.92&&u>=hotTub.u&&u<=hotTub.u+2.78)return tub
  if(inSauna(p)&&v< -9.25&&u> -4.91)return sauna
  if(Math.abs(u-3)<1.36&&v< -9.25)return toilet
  return
 }
 let nearest,dist=1.36
 for(const spot of chairs)if(room===spot.room){
  const gap=Math.hypot(spot.x-p.x,spot.z-p.z)
  if(gap<dist){nearest=spot;dist=gap}
 }
 return nearest
}
/// <summary>Hold only transient animation state. The saved position stays in the aisle.</summary>
export function sit(spot){
 return {spot,time:0,guest:null}
}
/// <summary>Enter through the hall, follow the dry path beside the pool and take the second seat.</summary>
function visitor(spot){
 const bath=places.bath,target=partner.get(spot)
 const points=spot===sauna?[[2.64,3.46],[2.81,-3.84],[1.69,-4.95],[saunaDoor,-5.06],[saunaDoor,-8.58],[-3.67,-10.55]]:
  [[-.42,5.36],[-1.29,4.77],[-2.32,4.83]]
 return {...worldPoint(bath,.36,8.49),face:bath.face,steps:0,moving:true,target,
  path:[...points.map(([u,v])=>worldPoint(bath,u,v)),target]}
}
/// <summary>Wait for ten continuous seconds of peaceful rest before the spouse enters.</summary>
export function relax(session,s,dt){
 session.time+=dt
 if(!partner.has(session.spot)||!castlePrince(s)||s.siege&&s.siege.stage!=='won'){
  session.guest=null
  return
 }
 if(session.time<=10)return
 const g=session.guest??=visitor(session.spot)
 moveGuest(g,dt)
}
/// <summary>Let a departing bather linger, rise and walk back through the doors to his own bedroom.</summary>
export function returnGuest(g,dt){
 if(!g)return null
 if(g.delay==null)g.delay=3.6
 if(g.delay>0){g.delay-=dt;return g}
 if(g.sitting>0){g.sitting=Math.max(0,g.sitting-dt*2);return g}
 if(!g.returning){
  const exit=worldPoint(places.bath,.36,8.49)
  const aisle=g.target.kind==='sauna'?[[-3.67,-10.55],[saunaDoor,-8.58],[saunaDoor,-5.06],[1.69,-4.95],[2.81,-3.84],[2.64,3.46]]:
   [[-2.32,4.83],[-1.29,4.77],[-.42,5.36]]
  g.path=[...aisle.map(([u,v])=>worldPoint(places.bath,u,v)),exit,...hallRoute(exit,princeSpot)]
  g.moving=g.returning=true
 }
 moveGuest(g,dt)
 return g.moving?g:null
}
/// <summary>Walk a single leg or settle onto the bench.</summary>
function moveGuest(g,dt){
 if(!g.moving){
  g.sitting=Math.min(1,g.sitting+dt*2.5)
  g.face=turnTo(g.face,g.target.face,1-Math.exp(-dt*10))
  return
 }
 const point=g.path[0],dx=point.x-g.x,dz=point.z-g.z,d=Math.hypot(dx,dz)
 const step=Math.min(d,dt*3.38)
 g.face=turnTo(g.face,Math.atan2(dx,dz),1-Math.exp(-dt*14))
 if(d){g.x+=dx*step/d;g.z+=dz*step/d;g.steps+=step*3.9}
 if(step===d)g.path.shift()
 if(!g.path.length){g.moving=false;g.sitting=0}
}
/// <summary>Move onto the seat before lowering the hips, preserving independent camera movement.</summary>
export function sittingPose(p,session,visitor){
 if(!session)return visitor?{...p,guest:visitor}:p
 const {spot,time,guest}=session
 const u=Math.min(1,time*2.5),t=u*u*(3-2*u)
 return {...p,x:p.x+(spot.x-p.x)*t,z:p.z+(spot.z-p.z)*t,face:turnTo(p.face,spot.face,t),
  sitting:t,spot,guest:guest||visitor,moving:false}
}
