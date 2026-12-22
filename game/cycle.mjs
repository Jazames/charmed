import {inWater} from './paths.mjs'

/// <summary>Allow old saves to acquire motion state without restoring momentum.</summary>
export function stop(p){
 Object.assign(p,{speed:0,steer:0,lean:0,moving:false,cruise:false,pedaling:false,look:0,brakePause:0,inPlants:false})
}
/// <summary>Follow the shortest arc across the angle wrap.</summary>
export function turnTo(x,y,k){return x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*k}
/// <summary>Look a fixed distance down the curve even as the number of samples changes.</summary>
function bearing(p,path,reach){
 let last=p
 for(const point of path){
  const dx=point.x-last.x,dz=point.z-last.z,length=Math.hypot(dx,dz)
  if(length>=reach)return Math.atan2(last.x-p.x+dx*reach/length,last.z-p.z+dz*reach/length)
  reach-=length;last=point
 }
 return Math.atan2(last.x-p.x,last.z-p.z)
}
/// <summary>Apply the plant penalty after terrain and vehicle upgrades, even on an assisted ride.</summary>
export function plantFactor(p,mount){
 return p.inPlants?(mount?.horse?.85:.7):1
}
/// <summary>Spend the entire distance budget along the checked curve. Anticipate bends before banking.</summary>
export function guide(p,path,dt,slow,remaining,bike){
 const speed=p.speed||0,near=bearing(p,path,1.1),ahead=bearing(p,path,3.4+speed*.32)
 const heading=turnTo(near,ahead,.45),turn=turnTo(near,ahead,1)-near
 const error=turnTo(p.face,heading,1)-p.face
 const wet=inWater(p.x,p.z)
 const boost=bike?.electric?1.35:1
 const top=(wet?1.85:(slow&&!bike?.mountain&&!bike?.horse?8.8:11.8)*boost)*plantFactor(p,bike)
 const limit=Math.min(top,11.8*boost/(1+1.7*Math.abs(turn)),Math.max(1.8,2*(remaining-3)))
 // Turn the bike around before setting off on the return trip.
 const target=limit*Math.max(0,Math.cos(error))
 p.speed=Math.max(speed-dt*12*boost,Math.min(speed+dt*6*boost,target))
 if(wet||p.inPlants)p.speed=Math.min(p.speed,top)
 p.face+=error*(1-Math.exp(-dt*8))
 p.lean+=(-Math.max(-.32,Math.min(.32,turn*p.speed*.099))-p.lean)*(1-Math.exp(-dt*6))
 p.steer+=(-Math.max(-1,Math.min(1,turn*1.55))-p.steer)*(1-Math.exp(-dt*8))
 let budget=dt*p.speed
 while(path.length&&budget>0){
  const next=path[0],dx=next.x-p.x,dz=next.z-p.z,d=Math.hypot(dx,dz)
  if(d>budget){
   p.x+=dx*budget/d;p.z+=dz*budget/d
   break
  }
  p.x=next.x;p.z=next.z;budget-=d;path.shift()
 }
 p.moving=true;p.pedaling=p.speed>.05
 p.steps+=dt*p.speed/.4;p.cadence=(p.cadence||0)+dt*p.speed*1.36
}
/// <summary>Low-pass steering, coast between pedal strokes and bank toward the center of a turn.</summary>
export function cycle(p,dt,steering,pedal,brake,slow,advance,bike){
 const ease=n=>1-Math.exp(-n*dt)
 let speed=p.speed||0
 if(brake>.02)p.cruise=false
 let effort=Math.max(pedal,p.cruise?.78:0)
 const wet=inWater(p.x,p.z)
 const rough=slow&&!bike?.mountain&&!bike?.horse
 const factor=plantFactor(p,bike)
 const limit=(wet?1.85:(rough?8.6:11.8)*(bike?.electric?1.35:1))*factor
 const reverse=(wet?1.15:rough?2.45:3.25)*factor
 // A short brake stops at zero. Holding it through the stop backs out at walking speed.
 if(brake>0){
  if(speed>0){
   speed=Math.max(0,speed-dt*(2+12*brake));p.brakePause=.26
  }else if(p.brakePause>0||pedal>0){
   p.brakePause=Math.max(0,(p.brakePause||0)-dt)
   speed=Math.min(0,speed+dt*10)
  }else speed+=(-reverse*brake-speed)*ease(2.6)
 }else{
  p.brakePause=0
  if(effort>0)speed=speed<0?Math.min(0,speed+dt*10):speed+(limit*effort-speed)*ease(speed>limit?2.8:1.02)
  else if(speed<0)speed=Math.min(0,speed+dt*4.3)
  else speed=Math.max(0,speed-dt*(.85+.19*speed))
 }
 p.pedaling=speed<0?brake>0:effort>0&&!brake
 // A stationary child can scoot through a tight turn with just the steering control.
 if(Math.abs(steering)>.24&&!brake&&!effort&&speed>=0&&speed<1.95)speed=Math.min(1.95,speed+dt*4)
 if(wet||p.inPlants)speed=Math.min(limit,Math.max(-reverse,speed))
 p.steer+=(steering-p.steer)*ease(steering?8:11)
 let angle=p.steer*(.78/(1+Math.abs(speed)*.29))
 let rate=speed*Math.tan(angle)/1.33
 p.face-=rate*dt
 p.lean+=(Math.atan(rate*speed/24)-p.lean)*ease(7)
 let d=speed*dt,x=p.x,z=p.z
 if(d)advance(p,Math.sin(p.face)*d,Math.cos(p.face)*d,speed,dt)
 let actual=Math.sign(d)*Math.hypot(p.x-x,p.z-z)
 if(Math.abs(actual)<Math.abs(d)*.22){speed=0;p.cruise=false}
 p.steps+=actual/.4
 p.speed=speed;p.moving=Math.abs(actual)>.0001
 if(p.pedaling)p.cadence=(p.cadence||0)+actual*1.36
}
