/// <summary>Allow old saves to acquire motion state without restoring momentum.</summary>
export function stop(p){
 Object.assign(p,{speed:0,steer:0,lean:0,moving:false,cruise:false,pedaling:false,look:0,brakePause:0})
}
/// <summary>Follow the shortest arc across the angle wrap.</summary>
export function turnTo(x,y,k){return x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*k}
/// <summary>Low-pass steering, coast between pedal strokes and bank toward the center of a turn.</summary>
export function cycle(p,dt,steering,pedal,brake,slow,advance){
 const ease=n=>1-Math.exp(-n*dt)
 let speed=p.speed||0
 if(brake>.02)p.cruise=false
 let effort=Math.max(pedal,p.cruise?.78:0)
 let limit=slow?8.6:11.8
 // A short brake stops at zero. Holding it through the stop backs out at walking speed.
 if(brake>0){
  if(speed>0){
   speed=Math.max(0,speed-dt*(2+12*brake));p.brakePause=.26
  }else if(p.brakePause>0||pedal>0){
   p.brakePause=Math.max(0,(p.brakePause||0)-dt)
   speed=Math.min(0,speed+dt*10)
  }else speed+=(-(slow?2.45:3.25)*brake-speed)*ease(2.6)
 }else{
  p.brakePause=0
  if(effort>0)speed=speed<0?Math.min(0,speed+dt*10):speed+(limit*effort-speed)*ease(speed>limit?2.8:1.02)
  else if(speed<0)speed=Math.min(0,speed+dt*4.3)
  else speed=Math.max(0,speed-dt*(.85+.19*speed))
 }
 p.pedaling=speed<0?brake>0:effort>0&&!brake
 // A stationary child can scoot through a tight turn with just the steering control.
 if(Math.abs(steering)>.24&&!brake&&!effort&&speed>=0&&speed<1.95)speed=Math.min(1.95,speed+dt*4)
 p.steer+=(steering-p.steer)*ease(steering?8:11)
 let angle=p.steer*(.78/(1+Math.abs(speed)*.29))
 let rate=speed*Math.tan(angle)/1.33
 p.face-=rate*dt
 p.lean+=(Math.atan(rate*speed/24)-p.lean)*ease(7)
 let d=speed*dt,x=p.x,z=p.z
 if(d)advance(p,Math.sin(p.face)*d,Math.cos(p.face)*d)
 let actual=Math.sign(d)*Math.hypot(p.x-x,p.z-z)
 if(Math.abs(actual)<Math.abs(d)*.22){speed=0;p.cruise=false}
 p.steps+=actual/.4
 p.speed=speed;p.moving=Math.abs(actual)>.0001
 if(p.pedaling)p.cadence=(p.cadence||0)+actual*1.36
}
