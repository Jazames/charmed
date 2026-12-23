import {group,part,tube,rider,pet,batchParts,carrier} from './art.mjs'
import {animals,colors} from './rules.mjs'
import {companionSeat} from './bikes.mjs'
import {MathUtils,Vector3} from './vendor/three.module.js'

const gold='#f8b845'
/// <summary>Lift a resident from the princess's arms into the nearest unoccupied bicycle basket.</summary>
export function companion(hero,q,s){
 if(!q)return
 const bag=group(hero.root)
 const friend=pet(bag,animals[q.id],q.rare)
 friend.scale.setScalar(friend.userData.fit(.59,.81,.38))
 const destination=new Vector3(),frame=hero.frame
 let seatPoint
 if(frame&&s){
  const slot=hero.horse?null:companionSeat(s)
  if(slot){
   if(slot.x)carrier(frame,false,slot.x)
   seatPoint=new Vector3(slot.x,slot.y,slot.z)
  }else{
   const x=s.frontGuest?0:(s.guest?1:-1)*(hero.horse.width+.092)
   seatPoint=new Vector3(x,x?1.393:1.686,-.794)
   part(frame,'#57312b',x,seatPoint.y-.15,-.794,.262,.191,.254)
   part(frame,gold,x,seatPoint.y-.049,-.794,.269,.069,.26)
  }
  part(frame,'#efabb4',seatPoint.x,seatPoint.y-.035,seatPoint.z,.24,.058,.208)
 }
 let pickup
 /// <summary>Remember the pet's position so the lift starts there even if the player walks off.</summary>
 hero.lift=bed=>{pickup={bed,start:performance.now()/1000}}
 /// <summary>Lift the resident into the rider’s arms and transfer them to the basket when mounting.</summary>
 hero.carry=({seat=0,t,hide=false,walker})=>{
  bag.visible=!hide
  bag.position.set(0,1.219+.012*Math.sin(t*4),.443)
  if(seatPoint&&seat>0){
   const u=MathUtils.smoothstep(seat,.04,.94),lift=Math.sin(Math.PI*u)
   destination.copy(seatPoint).multiply(frame.scale).applyQuaternion(frame.quaternion).add(frame.position)
   bag.position.lerp(destination,u)
   bag.position.y+=lift*(hero.horse?.86:.45)
   if(seatPoint.z<0)bag.position.x+=lift*(frame.position.x<0?-.67:.67)
  }
  if(pickup){
   const {bed,start}=pickup,root=hero.root
   const u=MathUtils.smoothstep(t-start,.13,.89)
   const dx=bed?bed.x-root.position.x:0,dz=bed?bed.z-root.position.z:0
   if(walker&&!walker.moving){
    const angle=walker.yaw-root.rotation.y
    root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*MathUtils.smoothstep(t-start,.32,.89)
   }
   const a=root.rotation.y
   bag.position.x=(dx*Math.cos(a)-dz*Math.sin(a))*(1-u)
   bag.position.z=MathUtils.lerp(bed?dx*Math.sin(a)+dz*Math.cos(a):.88,bag.position.z,u)
   bag.position.y=MathUtils.lerp(.06+(bed?.y||0),bag.position.y,u)+.22*Math.sin(Math.PI*u)
   bag.scale.setScalar(MathUtils.lerp(bed?.scale?bed.scale/friend.scale.x:1.64,1,u))
   if(u===1){
    if(walker&&!walker.moving)walker.face=root.rotation.y
    pickup=null
   }
  }
  friend.rotation.y=seat*Math.PI+.17*Math.sin(t*1.8)
  friend.userData.pose(t,.55,0,true)
  return pickup?Math.sin(Math.PI*MathUtils.smoothstep(t-pickup.start,0,.78)):0
 }
}
/// <summary>Give the princes different suits, hair and jeweled coronets.</summary>
export function prince(root,person,bike=false,swim=false){
 const model=rider(root,{...person,style:swim?3:6,cut:4,prince:true,swim},bike,true)
 if(swim)return model
 const crown=group(model.root,0,bike?2.034:2.114,bike?.21:-.048)
 tube(crown,gold,0,0,0,.22,.054,.22)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  part(crown,gold,.195*Math.sin(a),.073,.195*Math.cos(a),.067,.108,.067,'rock')
 }
 part(crown,colors[person.color],0,.027,.223,.046)
 batchParts(crown)
 model.crown=crown
 return model
}
