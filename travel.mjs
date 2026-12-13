import {Scene} from './game/vendor/three.module.js'
import {valley,sites,home,shop,route,clear,advance} from './game/world.mjs'
import assert from 'node:assert/strict'
valley(new Scene())
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
/// <summary>Exercise the guided ride at several frame rates, including bridge approaches.</summary>
function simulate(start,end,dt){
 let p={...start},path=route(p,end)
 for(let i=0;i<1500;i++){
  while(path.length&&distance(p,path[0])<.65)path.shift()
  if(distance(p,end)<4.1)return p
  if(!path.length)break
  let dx=path[0].x-p.x,dz=path[0].z-p.z,len=Math.hypot(dx,dz),step=9*Math.min(1,len*1.5)*dt
  if(!advance(p,dx/len*step,dz/len*step))break
 }
 assert.fail('Stuck at '+JSON.stringify(p)+' heading to '+JSON.stringify(end))
}
for(let a of [...sites,shop]){
 assert(clear(a.x,a.z))
 for(let dt of [1/60,1/30,.08]){
  let p=simulate(home,a,dt)
  simulate(p,home,dt)
 }
}
console.log('Guided trips passed')