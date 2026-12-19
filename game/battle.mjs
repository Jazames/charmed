const {sin,cos,hypot,atan2,min,max,PI}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
/// <summary>Build a fresh encounter from the checkpoint. Injuries never alter a saved pet.</summary>
export function battlefield(s,kind){
 const training=kind==='training',rescue=kind==='rescue'
 const rider={x:0,z:5,face:PI,steps:0,bike:true,speed:0,cadence:0,cool:0}
 const team=training?[]:[...new Set([...(rescue?[]:s.siege.recruits),...s.pets.map((_,i)=>i)])]
  .filter(i=>!s.pets[i].away).slice(0,9)
 const allies=team.map((i,j)=>{
  const q=s.pets[i],heavy=[40,42].includes(q.id)
  return {q,x:(j%5-2)*3,z:2+Math.floor(j/5)*2,face:PI,hp:heavy?6:2,power:[42,44].includes(q.id)?2:1,
   pace:q.id===44?4.8:2.6,cool:0,hit:0,down:0}
 })
 const foes=Array.from({length:training?3:rescue?20:18},(_,i)=>({
  x:training?(i-1)*5:(i%6-2.5)*2.75,z:training?(i===1?.4:-4):-4-Math.floor(i/6)*2.1,
  face:0,hp:training?1:3,pace:1.25+i%4*.21,cool:0,hit:0,down:0
 }))
 return {rider,allies,foes,kind,time:0,left:foes.length,finish:0}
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
  a.cool=a.q?1.17:1.54
  b.hp-=a.power||1;b.hit=.25
 }
}
/// <summary>Separate crowded combatants without moving targets, fallen pets or bone piles.</summary>
function space(list){
 for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
  const a=list[i],b=list[j],d=distance(a,b)
  if(!a.hp||a.hp<0||b.hp<=0||d>1.25||!d)continue
  const x=(b.x-a.x)*(.625/d-.5),z=(b.z-a.z)*(.625/d-.5)
  a.x-=x;a.z-=z;b.x+=x;b.z+=z
 }
}
/// <summary>Move in screen directions. Holding slash without steering follows the closest target.</summary>
export function advanceBattle(field,dt,x,z,slash){
 const {rider:r,foes,allies,kind}=field
 field.time+=dt
 for(const a of [r,...allies,...foes]){
  a.cool=max(0,a.cool-dt)
  a.hit=max(0,(a.hit||0)-dt)
  if(a.hp<=0)a.down+=dt
 }
 if(!field.left){field.finish+=dt;return}
 const target=nearest(r,foes),d=distance(r,target)
 if(!x&&!z&&slash&&d>1.7){x=(target.x-r.x)/d;z=(target.z-r.z)/d}
 const power=min(1,hypot(x,z))
 if(power||slash){
  const face=power?atan2(x,z):atan2(target.x-r.x,target.z-r.z)
  const delta=atan2(sin(face-r.face),cos(face-r.face))
  r.face+=delta*min(1,dt*12)
  r.lean=-.13*sin(delta);r.steer=sin(delta)*.55
 }
 r.speed+=(power*7.5-r.speed)*min(1,dt*12)
 r.moving=r.speed>.05
 r.x=max(-10,min(10,r.x+sin(r.face)*r.speed*dt))
 r.z=max(-9,min(7,r.z+cos(r.face)*r.speed*dt))
 r.steps+=dt*r.speed*2.5;r.cadence+=dt*r.speed*1.7
 if(slash&&!r.cool){
  r.cool=.52
  for(const foe of foes)if(foe.hp>0&&distance(r,foe)<2.9){
   const angle=atan2(foe.x-r.x,foe.z-r.z)-r.face
   if(cos(angle)>-.3||distance(r,foe)<1.45){foe.hp=0;foe.hit=.25}
  }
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
