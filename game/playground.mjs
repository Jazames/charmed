import {MathUtils} from './vendor/three.module.js'
import {group,part,box,tube,rod,pet,release,batchParts} from './art.mjs'
import {createPlayer} from './player/player.mjs'
import {animals} from './rules.mjs'
import {park,rides} from './town.mjs'

const teal='#13878c',sea='#174965',gold='#ffb637',berry='#d83d67',ivory='#fff3ce',sides=[-1,1]
const smooth=MathUtils.smoothstep
/// <summary>Use the same sloped surface for the two lanes and both passengers.</summary>
export function slidePoint(u){
 const t=MathUtils.clamp(u,0,1)
 return {z:-1.95+5.08*t,y:.31+2.49*(1-t*t*(3-2*t)),angle:Math.atan(2.49*6*t*(1-t)/5.08)}
}
/// <summary>Give each ride a scalloped play mat with a gold border and inset dots.</summary>
function mat(g,w,d,color){
 for(const [i,c] of [sea,ivory,color].entries())tube(g,c,0,.025+i*.013,0,w-i*.08,.016,d-i*.08)
 for(let j=0;j<36;j++){
  const a=j*Math.PI/18
  part(g,j%3?ivory:gold,Math.sin(a)*(w-.32),.069,Math.cos(a)*(d-.32),.055,.012,.055)
 }
}
/// <summary>Build a roofed play tower, ladder, and twin curved chutes with raised edges.</summary>
function slides(g){
 mat(g,2.74,4.26,'#e4ac6d')
 box(g,sea,0,2.69,-2.51,1.64,.108,.61)
 for(const side of sides){
  for(const z of [-3.04,-1.98]){
   tube(g,teal,side*1.57,2.21,z,.092,2.21,.092)
   for(const y of [.2,2.79,4.23])tube(g,gold,side*1.57,y,z,.128,.078,.128)
  }
  for(const y of [3.15,3.58])box(g,ivory,side*1.57,y,-2.5,.044,.048,.54)
  rod(g,sea,.07,[side*.59,.08,-3.89],[side*.59,3.41,-3.05])
  box(g,berry,side*.86,4.81,-2.5,1.049,.098,.99).rotation.z=-side*.457
  for(let j=0;j<6;j++)part(g,j%2?ivory:gold,side*1.76,4.34,-3.32+j*.33,.122,.16,.178)
 }
 for(let i=0;i<8;i++)box(g,gold,0,.354+i*.33,-3.81+i*.084,.6,.047,.097)
 tube(g,sea,0,5.55,-2.5,.036,.48,.036)
 part(g,gold,0,6.04,-2.5,.09)
 box(g,berry,.34,5.77,-2.5,.33,.15,.033)
 for(let i=0;i<42;i++){
  const a=slidePoint(i/42),b=slidePoint((i+1)/42)
  const segment=group(g,0,(a.y+b.y)/2,(a.z+b.z)/2)
  segment.rotation.x=Math.atan2(a.y-b.y,b.z-a.z)
  const half=Math.hypot(a.y-b.y,b.z-a.z)/2+.006
  for(const side of sides)box(segment,side<0?'#22b9b5':'#ef5777',side*.76,-.06,0,.76,.06,half)
  for(const x of [-1.52,0,1.52]){
   box(segment,sea,x,.028,0,.066,.15,half+.008)
   box(segment,gold,x,.195,0,.075,.03,half+.008)
  }
 }
 for(const x of [-1.52,0,1.52])part(g,gold,x,.47,3.13,.086)
}
/// <summary>Suspend two independent seats from a braced frame.</summary>
function swings(g,root){
 mat(g,3.25,3.08,'#68bdb5')
 for(const side of sides){
  const x=side*2.17
  for(const z of [-1.34,1.34]){
   rod(g,teal,.114,[x,3.98,0],[side*2.48,.04,z])
   tube(g,sea,side*2.48,.15,z,.185,.15,.185)
  }
  box(g,gold,side*2.36,1.47,0,.086,.073,.94)
  part(g,berry,x,4.02,0,.222)
  part(g,gold,x,4.23,0,.128)
 }
 rod(g,sea,.129,[-2.4,3.98,0],[2.4,3.98,0])
 return sides.map(side=>{
  const pivot=group(root,side*.96,3.95,0)
  for(const x of [-.54,.54]){
   rod(pivot,gold,.033,[x,0,0],[x,-3.1,0])
   for(const y of [-3.04,-.16])part(pivot,sea,x,y,0,.07)
   rod(pivot,teal,.047,[x,-2.65,0],[x,-3.08,0])
  }
  box(pivot,sea,0,-3.15,0,.638,.066,.408)
  box(pivot,side<0?berry:gold,0,-3.045,0,.614,.067,.4)
  batchParts(pivot)
  return pivot
 })
}
/// <summary>The handrails, padded seats and passengers all share one fulcrum.</summary>
function seesaw(g,root){
 mat(g,3.28,1.74,'#d88386')
 for(const z of [-.35,.35]){
  part(g,teal,0,.58,z,.56,.64,.132,'skirt')
  part(g,sea,0,1.1,z,.29,.29,.16)
  part(g,gold,0,1.1,z*1.45,.149)
 }
 const beam=group(root,0,1.1,0)
 box(beam,sea,0,0,0,2.52,.125,.196)
 box(beam,gold,0,.092,0,2.55,.062,.21)
 for(const side of sides){
  box(beam,teal,side*1.99,.21,0,.448,.085,.359)
  box(beam,berry,side*1.99,.302,0,.436,.045,.347)
  const x=side*1.57
  tube(beam,teal,x,.534,0,.061,.41,.06)
  rod(beam,sea,.06,[x,.942,-.31],[x,.942,.31])
  for(const z of [-.35,.35])part(beam,gold,x,.942,z,.081)
  part(beam,sea,side*2.24,-.196,0,.185,.178,.188)
 }
 batchParts(beam)
 return beam
}
/// <summary>Build the visible equipment once. Keep each moving joint outside the static batches.</summary>
export function buildPlayground(scene){
 const equipment=group(scene),guests=group(scene),models={}
 for(const ride of rides){
  const root=group(equipment,ride.x,0,ride.z),fixed=group(root)
  if(ride.kind==='slide')slides(fixed)
  const seats=ride.kind==='swing'?swings(fixed,root):null
  const beam=ride.kind==='seesaw'?seesaw(fixed,root):null
  batchParts(fixed)
  root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})
  models[ride.kind]={root,seats,beam}
 }
 let current=null
 /// <summary>Restore empty seats and free only the two visiting characters.</summary>
 function leave(){
  if(!current)return
  release(guests)
  models.swing.seats.forEach(seat=>seat.rotation.x=0)
  models.seesaw.beam.rotation.z=0
  current=null
 }
 /// <summary>Put the player beside the equipment or on it with the selected household pet.</summary>
 function begin(s,kind,petOnly=false){
  leave()
  const q=s.pets[s.carry]
  const friend=q?pet(guests,animals[q.id],q.rare):null
  if(friend)friend.scale.setScalar(Math.min(.68,1.24/friend.userData.height))
  const player=createPlayer(guests,s,false)
  guests.traverse(m=>{if(m.isMesh)m.castShadow=true})
  current={player,friend,kind,petOnly:petOnly&&!!q&&kind!=='seesaw',start:performance.now()/1000}
 }
 /// <summary>Place one character relative to the ride joint, with the player's hips resting on the seat.</summary>
 function mount(actor,pivot,x,y,z,yaw,tilt=0){
  const m=actor.root||actor
  m.position.set(x,y,z).applyQuaternion(pivot.quaternion).add(pivot.position)
  m.rotation.set(tilt,yaw,0,'YXZ')
  m.quaternion.premultiply(pivot.quaternion)
  if(actor.root)m.translateY(-.84)
 }
 /// <summary>Frame the whole park or the current activity, leaving the lower edge for controls.</summary>
 function frame(camera,t,reduced){
  const {kind,player,friend,petOnly,start}=current
  const elapsed=Math.max(0,t-start),model=models[kind]
  const x=model?.root.position.x??park.x,z=model?.root.position.z??park.z
  guests.position.set(x,0,z)
  const slide=kind==='slide',swing=kind==='swing',straddle=kind==='seesaw'
  const joined=model&&!petOnly
  const time=elapsed*(reduced?.73:1)
  const power=(reduced?.53:1)*smooth(time,0,1.1)
  let cx=0,cy=10,cz=18,aim=.52,shift=2.13
  if(model)shift=0
  if(slide){
   cx=-5.8;cy=3.45;cz=6.46;aim=1.99
   for(const [actor,side] of [[joined?player:null,-1],[friend,1]]){
    if(!actor)continue
    const u=MathUtils.clamp((time-(side===1?.46:.72))/2.1,0,1)
    const a=slidePoint(u*u*(2.54-1.54*u))
    const tilt=a.angle*(actor.root?.84:.55)
    const m=actor.root||actor
    m.position.set(side*.76,a.y+.04,a.z)
    m.rotation.set(tilt,0,0)
    if(actor.root)m.translateY(-.84)
   }
   const follow=smooth(time,.7,2.74)
   aim-=follow*1.05;shift=follow*2.46-.81
   if(!reduced){cx+=follow*1.94;cz+=follow*.49;cy-=follow*1.13}
  }else if(swing){
   cx=1.13;cy=2.36;cz=6.93;aim=1.64
   const [left,right]=model.seats
   left.rotation.x=joined?power*.61*Math.sin(time*1.77):0
   right.rotation.x=friend?power*.65*Math.sin(time*1.77+.49):0
   if(joined)mount(player,left,0,-2.97,0,0)
   if(friend)mount(friend,right,0,-2.97,0,0)
  }else if(straddle){
   cx=.85;cy=2.67;cz=6.16;aim=1.24
   model.beam.rotation.z=.284*power*Math.sin(time*2.09)
   mount(player,model.beam,-1.99,.355,0,Math.PI/2)
   if(friend)mount(friend,model.beam,1.99,.355,0,-Math.PI/2)
  }
  if(!joined){
   player.root.position.set(slide?-2.49:swing?-2.74:-.94,.08,slide?2.61:swing?1.82:5.21)
   player.root.rotation.y=model?1.37:.44
   if(!model&&friend)friend.position.set(.74,.08,5.27)
  }
  player.animate(t,{steps:0},0,0,0,1,null,joined?{seated:true,slide,swing,straddle}:null)
  friend?.userData.pose(t,.72,0,true)
  const extent=model?1.34:1.57,scale=Math.max(1,extent/camera.aspect)
  camera.fov=50;camera.updateProjectionMatrix()
  camera.position.set(x+cx*scale,cy*scale,z+cz*scale)
  camera.lookAt(x,aim,z+shift)
  camera.updateMatrixWorld()
 }
 return {begin,leave,frame,equipment}
}
