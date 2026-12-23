import {cycle,turnTo} from './cycle.mjs'
import {bikeFor} from './bikes.mjs'
import {offRoad} from './paths.mjs'
import {takesFlight} from './residents.mjs'
import {meadow} from './town.mjs'
const {sin,cos,hypot,atan2,min,max,PI}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
/// <summary>Keep hit points separate from the pet so injuries never enter a save.</summary>
export function strength(id){
 const bird=takesFlight(id,8),bear=[21,34,47].includes(id)
 const hp=bird?1:[40,42].includes(id)?5:bear||id===5?4:[7,16,19,24,30,36,39,41,43,44].includes(id)?3:2
 return {hp,power:bear||[42,44].includes(id)?3:1,bird,pace:bird?4.55:[23,36,39,41,43,44].includes(id)?4.1:2.85}
}
/// <summary>Spread both ranks across the grass north of the shops, with the collector in the rear.</summary>
export function battlefield(s,kind){
 const training=kind==='training',rescue=kind==='rescue'
 const {x,z}=meadow
 const rider={x,z:z+16,face:PI,yaw:0,pitch:0,steps:0,bike:true,speed:0,cadence:0,cool:0,steer:0,lean:0}
 const team=training?[]:[...new Set([...(rescue?[]:s.siege.recruits),...s.pets.map((_,i)=>i)])]
  .filter(i=>s.pets[i]&&!s.pets[i].away)
 const allies=team.map((i,j)=>{
  const q=s.pets[i]
  return {q,...strength(q.id),x:x+((j%12)-5.5)*2.46,z:z+11+Math.floor(j/12)*1.95,face:PI,cool:0,hit:0,down:0}
 })
 const foes=Array.from({length:training?3:rescue?60:54},(_,i)=>({
  x:x+(training?(i-1)*5:(i%12-5.5)*2.54),z:z+(training?(i===1?10:4):-11-Math.floor(i/12)*2.3),
  face:0,hp:training?1:3,pace:1.93+i%4*.21,cool:0,hit:0,down:0
 }))
 const general=training?null:{x:x+1.2,z:z-25,face:0,walk:true,down:0}
 return {rider,bike:bikeFor(s),general,allies,foes,kind,time:0,hold:0,left:foes.length,finish:0}
}
/// <summary>Find a living opponent, breaking ties in formation order.</summary>
function nearest(a,list){
 let best=null,gap=Infinity
 for(const b of list)if(b.hp>0&&distance(a,b)<gap){gap=distance(a,b);best=b}
 return best
}
/// <summary>Run up, strike, then give the opponent a moment to recover.</summary>
function fight(a,targets,dt){
 if(a.hp<=0)return
 const b=nearest(a,targets)
 a.walk=false
 if(!b)return
 const d=distance(a,b)
 a.face=atan2(b.x-a.x,b.z-a.z)
 if(d>1.33){
  a.walk=true
  a.x+=sin(a.face)*a.pace*dt;a.z+=cos(a.face)*a.pace*dt
 }else if(!a.cool){
  a.cool=a.q?1.17:1.32
  if(b.bird&&Math.random()<.7)return
  b.hp-=a.power||1;b.hit=.25
 }
}
/// <summary>Separate crowded combatants without moving targets, fallen pets or bone piles.</summary>
function space(list){
 for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
  const a=list[i],b=list[j],d=distance(a,b)
  if(a.hp<=0||b.hp<=0||d>1.25||!d)continue
  const x=(b.x-a.x)*(.625/d-.5),z=(b.z-a.z)*(.625/d-.5)
  a.x-=x;a.z-=z;b.x+=x;b.z+=z
 }
}
/// <summary>Keep the skirmish in the cleared meadow, with room to turn behind both lines.</summary>
function roll(p,dx,dz){
 p.x=max(meadow.x-25,min(meadow.x+25,p.x+dx))
 p.z=max(meadow.z-29,min(meadow.z+24,p.z+dz))
}
/// <summary>Use ordinary bike physics. Only holding attack with no steering engages assisted pursuit.</summary>
export function advanceBattle(field,dt,x,z,slash,controls={}){
 const {rider:r,foes,allies,kind,general}=field
 field.time+=dt
 for(const a of [r,...allies,...foes]){
  a.cool=max(0,a.cool-dt)
  a.hit=max(0,(a.hit||0)-dt)
  if(a.hp<=0)a.down+=dt
 }
 if(!field.left){field.finish+=dt;return}
 const target=nearest(r,foes),d=distance(r,target)
 if(general){
  general.down=max(0,general.down-dt)
  const rear=min(...foes.filter(f=>f.hp>0).map(f=>f.z))
  general.walk=!general.down&&general.z<rear-4
  if(general.walk)general.z+=dt*1.75
 }
 let pedal=min(1,max(0,-z,controls.pedal||0)),brake=min(1,max(0,z,controls.brake||0))
 field.hold=slash&&!x&&!pedal&&!brake?field.hold+dt:0
 if(field.hold>.32){
  const angle=atan2(target.x-r.x,target.z-r.z)
  r.face=turnTo(r.face,angle,1-Math.exp(-dt*8))
  pedal=min(1,d*.35)
 }
 cycle(r,dt,max(-1,min(1,x)),pedal,brake,offRoad(r.x,r.z),roll,field.bike)
 const pan=controls.pan||0
 r.look=pan||controls.drag?1.55:max(0,(r.look||0)-dt)
 r.yaw-=pan*dt*2.6
 r.pitch=min(3.4,max(-.75,r.pitch+(controls.pitch||0)*dt*3))
 if(!r.look&&r.moving)r.yaw=turnTo(r.yaw,r.face-PI,1-Math.exp(-dt*5))
 if(slash&&!r.cool){
  r.cool=.52
  const inArc=a=>distance(r,a)<2.9&&(cos(atan2(a.x-r.x,a.z-r.z)-r.face)>-.3||distance(r,a)<1.45)
  if(general&&!general.down&&inArc(general))general.down=3
  for(const foe of foes)if(foe.hp>0&&inArc(foe)){foe.hp=0;foe.hit=.25}
 }
 if(kind!=='training'){
  for(const a of allies)fight(a,foes,dt)
  for(const f of foes){
   fight(f,allies,dt)
   if(f.hp>0&&!allies.some(a=>a.hp>0)&&distance(f,r)>1.7){
    f.face=atan2(r.x-f.x,r.z-f.z);f.walk=true
    f.x+=sin(f.face)*dt;f.z+=cos(f.face)*dt
   }
  }
  space([...foes,...allies])
 }
 field.left=foes.filter(a=>a.hp>0).length
}
