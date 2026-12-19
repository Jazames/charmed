import {posts} from './campaign.mjs'
import {inletHeight,bank} from './pools.mjs'
import {townRoad} from './town.mjs'
const {sin,cos,abs}=Math
export const clamp=x=>Math.max(0,Math.min(1,x))
export const bridges=[-288,-128,20,136,288],river=136
/// <summary>The royal avenue bends out of the court toward the old market.</summary>
export function lane(z){return 7*sin((z-180)*.027)+3*sin((z-180)*.071)}
/// <summary>Return the shortest lateral offset to a lane, square or courtyard.</summary>
export function road(x,z){
 let shift=9*sin((x-river)*.032)*clamp((abs(x-river)-12)/21)
 let r=z-shift
 let cross=Math.min(abs(r+288),abs(r+128),abs(r-20),abs(r-136),abs(r-288))
 return Math.max(0,Math.min(abs(x-lane(z)),abs(x+188-13*sin(z*.038)),abs(x-216-10*sin(z*.033)),cross,townRoad(x,z),Math.hypot(x,z-184)-5,Math.max(abs(x)-4,abs(z-191)-7)))
}
/// <summary>Use a generous shoulder so pavement and bridge edges never count as grass.</summary>
export function offRoad(x,z){
 return road(x,z)>3.15&&!(abs(x-river)<12&&bridges.some(b=>abs(z-b)<3.6))
}
/// <summary>Use the same shoreline as the water shader. The river remains passable only on dry bridges.</summary>
export function inWater(x,z){return bank(x,z)<0}
/// <summary>Rolling terrain with level town foundations and bridge approaches.</summary>
function originalHeight(x,z){
 let bank=abs(x-river)
 let rise=clamp((Math.max(abs(x)-92,abs(z-120)-176))/56)*clamp((bank-11)/42)
 let hill=3.1*sin(x*.028+z*.018)+2.9*cos(z*.032-x*.02)+.96*sin(x*.055+z*.038)
 let ridge=Math.max(0,Math.max(abs(x),abs(z))-372)
 return inletHeight(x,z,rise*(hill+5.4)+ridge*.24*(1+.57*sin(x*.055+z*.032))-.86*clamp((9.4-bank)/2))
}
// Earth moving is shared by the ground mesh, bike wheels, route markers and actors.
const levels=posts.map(({x,z},i)=>originalHeight(x,z)+[.06,-.36,.86][i])
let construction=0
/// <summary>Use one fractional stage for the active job and whole stages for completed sites.</summary>
export function gradeSites(stages){construction=stages}
/// <summary>Level the yard, excavate the mine apron, and raise a terrace below the watchtower.</summary>
export function height(x,z){
 const base=originalHeight(x,z)
 for(let i=0;i<construction;i++){
  const post=posts[i],dx=x-post.x,dz=z-post.z
  if(dx*dx+dz*dz>=100)continue
  const u=clamp((10-Math.hypot(dx,dz))/4)
  return base+(levels[i]-base)*u*u*(3-2*u)*clamp(construction-i)
 }
 return base
}
/// <summary>Match wheels to the wooden bridge surface.</summary>
export function surface(x,z){
 return abs(x-river)<10.7&&bridges.some(b=>abs(z-b)<3.5)?.14:height(x,z)
}
