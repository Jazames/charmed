import {Vector3} from './vendor/three.module.js'
import {part,group,box,rod,tube,pet,batchParts} from './art.mjs'
import {animals} from './rules.mjs'

const teal='#126463',gold='#efbb52',leather='#57312b',stitch='#a25a36'
const up=new Vector3(0,1,0)

/// <summary>Cut a velvet saddlecloth with bound edges, two stirrups and a raised leather seat.</summary>
function tack(parent,width){
 const cloth=group(parent)
 part(cloth,teal,0,1.484,-.18,width,.152,.54)
 part(cloth,leather,0,1.591,-.18,.339,.096,.379)
 part(cloth,stitch,0,1.655,-.449,.304,.118,.081)
 part(cloth,leather,0,1.64,.103,.243,.119,.093)
 for(const side of [-1,1]){
  const x=width*side
  const panel=group(cloth,x*.92,1.335,-.173)
  panel.rotation.z=side*.286
  box(panel,teal,0,0,0,.043,.231,.44)
  box(panel,gold,0,-.206,0,.046,.013,.44)
  for(const z of [-.421,.421])box(panel,gold,0,0,z,.046,.217,.014)
  box(panel,gold,side*.046,-.094,-.311,.013,.06,.06).rotation.x=.785
  part(panel,stitch,0,.081,.08,.082,.222,.201)
  rod(cloth,leather,.03,[x,1.452,.076],[x*1.14,1.026,.056])
  const iron=part(cloth,gold,x*1.14,.969,.048,.103,.116,.122,'ring')
  iron.rotation.y=Math.PI/2
  box(cloth,leather,x*1.14,.861,.048,.082,.016,.058)
 }
 batchParts(cloth)
}

/// <summary>Move each rein between the bit and the rider's closed hand with a little slack.</summary>
function rein(parent,side,classic){
 const bit=group(parent)
 part(bit,gold,0,0,0,.038)
 const front=tube(parent,leather,0,0,0,.014,1,.014)
 const rear=tube(parent,leather,0,0,0,.014,1,.014)
 const knot=new Vector3(),bend=new Vector3(),delta=new Vector3()
 /// <summary>Connect the endpoints of one segment without allocating geometry per frame.</summary>
 function span(segment,a,b){
  segment.position.lerpVectors(a,b,.5)
  delta.subVectors(b,a)
  segment.scale.y=delta.length()*.5
  segment.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 /// <summary>Loop the reins over the withers when the princess steps down.</summary>
 return function adjust(mouth,hand,grip,bounce){
  const end=bit.position.copy(mouth)
  end.x+=side*(classic?.245:.139)
  end.y+=.146;end.z-=.133
  knot.set(side*.142,1.7+bounce,.188).lerp(hand,grip)
  bend.lerpVectors(knot,end,.5)
  bend.y-=.09+.068*(1-grip)
  bend.x+=side*.11
  span(front,end,bend)
  span(rear,bend,knot)
 }
}

/// <summary>Use the adopted pony's coat and rig for walking, trotting and waiting beside the rider.</summary>
export function saddle(frame,pony){
 const model=pet(frame,animals[pony.id],pony.rare)
 const data=model.userData,classic=!data.realisticAnimals,scale=classic?1.15:1.2
 model.scale.setScalar(scale)
 const gear=group(frame),width=classic?.506:.402
 tack(gear,width)
 const reins=[-1,1].map(side=>rein(frame,side,classic))
 const mouth=new Vector3()
 /// <summary>Drive the diagonal leg pairs from distance traveled and match the rider to the stride.</summary>
 function animate(t,p,seat){
  const stride=Math.min(1.27,Math.abs(p.speed||0)/6.2)*seat
  const phase=(p.steps||0)*.69
  data.ridePhase=phase
  data.pose(t,.82+.18*seat,stride,true)
  mouth.copy(data.mouth).multiplyScalar(scale)
  gear.position.y=.028*scale*stride*Math.abs(Math.sin(phase))
  return gear.position.y
 }
 /// <summary>Track the actual hands after the arm solver has run.</summary>
 function hold(palms,seat){
  reins.forEach((adjust,i)=>adjust(mouth,palms[i].position,seat,gear.position.y))
 }
 return {animate,hold,model,width}
}
