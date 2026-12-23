import * as T from './vendor/three.module.js'
import {group,part,box,tube,batchParts,release,pet} from './art.mjs'
import {animals} from './rules.mjs'
import {turnTo} from './cycle.mjs'
import {ballroom} from './ballroom.mjs'
import {castlePrince} from './town.mjs'
import {prince,companion as carryPet} from './outings.mjs'
import {architecture,courtyard,fadeWall} from './castleArt.mjs'
import {furnish} from './castleRooms.mjs'
import {bathhouse} from './baths.mjs'
import {createPlayer} from './player/player.mjs'
import {princeSpot,basin,inSauna,places} from './castlePlan.mjs'
import {beds,residentScale} from './residents.mjs'
export {rooms,hallRoute,princeSpot,visitPrince,walkHall} from './castlePlan.mjs'
export {beds} from './residents.mjs'

const brass='#e9ae50',ivory='#fff0cb',oak='#914b36',walnut='#502633',plum='#442641',blue='#234765',rose='#ae2855',jade='#197971'
const sides=[-1,1],tau=Math.PI*2
/// <summary>Paint inlaid marble, a runner and a compass rose on one floor plane.</summary>
function floor(scene){
 const canvas=document.createElement('canvas');canvas.width=2200;canvas.height=1800
 const pen=canvas.getContext('2d')
 pen.translate(1100,900);pen.scale(100,100)
 /// <summary>Fill a panel with its center on the requested floor point.</summary>
 function rect(x,z,w,h,col){pen.fillStyle=col;pen.fillRect(x-w/2,z-h/2,w,h)}
 /// <summary>Draw one gilded compass medallion.</summary>
 function compass(x,z,r){
  pen.save();pen.translate(x,z);pen.scale(r,r)
  for(const [size,tint] of [[1,'#562d52'],[.948,'#eeb05c'],[.89,'#284762'],[.79,'#d0954a'],[.769,'#215369']]){
   pen.beginPath();pen.arc(0,0,size,0,tau);pen.fillStyle=tint;pen.fill()
  }
  for(let i=0;i<16;i++){
   pen.rotate(tau/16)
   pen.fillStyle=i%2?'#f0a74c':'#fff1b2'
   pen.beginPath();pen.moveTo(-.12,.095);pen.lineTo(0,i%2?.46:.73);pen.lineTo(.12,.095);pen.fill()
  }
  pen.beginPath();pen.arc(0,0,.195,0,tau);pen.fillStyle='#ed9164';pen.fill();pen.restore()
 }
 rect(0,-11.5,22,41,'#8d625e')
 pen.save();pen.rotate(Math.PI/4)
 for(let j=-32;j<=15;j++)for(let i=-32;i<=15;i++){
  rect(i,j,.991,.991,(i+j)%2?'#ebcba1':'#fff0ce')
  rect(i+.5,j+.5,.146,.146,'#b17c63')
 }
 pen.restore()
 for(const [w,c] of [[3.65,walnut],[3.53,'#e7b05e'],[3.42,'#8d234d'],[3.08,'#ffc681'],[3.015,'#b53055']]){
  rect(0,-11.5,w,41,c)
  for(const z of [-.85])rect(0,z,22,w,c)
 }
 for(const side of sides)for(let i=-18;i<=18;i++){
  const d=i*.55
  if(Math.abs(d+.85)>1.83)rect(1.619*side,d,.068,.23,ivory)
  if(Math.abs(d)>1.83)rect(d,-.85+1.619*side,.23,.068,ivory)
 }
 for(const z of [-.85])compass(0,z,1.58)
 const vignette=pen.createRadialGradient(0,0,4,0,0,13)
 vignette.addColorStop(0,'#47163900');vignette.addColorStop(1,'#47163988')
 rect(0,0,22,18,vignette)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(22,18),new T.MeshStandardMaterial({map,roughness:.72}))
 mesh.rotation.x=-Math.PI/2;mesh.position.z=0;scene.add(mesh)
}
/// <summary>Raise an arch from individual tapered-looking blocks and inset a warm leaded window.</summary>
function arch(g,x,y,z,r,window){
 if(window){
  box(g,blue,x,y/2,z,r,y/2,.09)
  part(g,blue,x,y,z,r,r,.086)
  for(let j=-2;j<=2;j++){
   const w=r*.344,top=y+Math.sqrt(r*r-(j*w)**2)-.21
   const color=j%2?'#8ad9dc':'#ffdd91'
   box(g,color,x+w*j,top/2,z+.1,w*.415,top/2,.04)
   part(g,color,x+w*j,top,z+.1,w*.415,.16,.04)
  }
  for(let h of [1,2.21,y])box(g,brass,x,h,z+.16,r,.035,.04)
  part(g,rose,x,y,z+.2,r*.39,r*.39,.065)
  for(let j=0;j<4;j++)part(g,brass,x,y,z+.27,r*.32,.06,.038,'rock',j*Math.PI/4)
 }
 for(let j=0;j<19;j++){
  const a=Math.PI*(j+.5)/19
  box(g,j===9?brass:j%2?ivory:'#f0c793',x+r*Math.cos(a),y+r*Math.sin(a),z+.18,.155,r*.084,.155).rotation.z=a
 }
 for(const s of sides){
  const u=x+r*s
  tube(g,ivory,u,y/2,z+.12,.145,y/2,.145)
  for(const h of [.13,.34,y-.19,y])tube(g,brass,u,h,z+.12,.22,.079,.22)
 }
}
/// <summary>Build a cutaway wall with tall windows, painted panels and reading lights.</summary>
function gallery(scene,x,z,angle,length,windows){
 const wall=group(scene,x,0,z);wall.rotation.y=angle
 const sill=group(scene,x,0,z);sill.rotation.y=angle
 box(sill,walnut,0,.102,0,length/2,.102,.18)
 box(wall,blue,0,4,0,length/2,4,.15)
 for(const [h,c,w] of [[.2,walnut,.2],[.55,oak,.29],[.86,brass,.045],[5.8,brass,.066],[6.08,plum,.18],[6.34,brass,.045]]){
  box(wall,c,0,h,.13,length/2,w,.16)
 }
 for(const u of windows)arch(wall,u,3.82,.16,1.37,true)
 for(const u of windows.flatMap(v=>[v-1.98,v+1.98])){
  tube(wall,'#eec18d',u,3,.26,.208,3,.208)
  for(const h of [.236,.59,5.4,5.71])tube(wall,brass,u,h,.26,.31,.104,.31)
  box(wall,walnut,u,3.23,.38,.131,.15,.26)
  part(wall,'#fff6b6',u,3.64,.58,.206,.358,.2)
  for(const h of [3.33,3.95])tube(wall,brass,u,h,.58,.22,.055,.216)
 }
 batchParts(wall)
 return wall
}
/// <summary>Use fewer facets on small static props in the pulled-back castle camera.</summary>
function simplifyFurnishings(wings){
 const round=new T.SphereGeometry(1,9,6),post=new T.CylinderGeometry(1,1,2,9)
 wings.traverse(m=>{
  if(!m.isInstancedMesh)return
  const g=m.geometry
  if(g.type==='SphereGeometry'&&g.parameters.widthSegments===16)m.geometry=round
  if(g.type==='CylinderGeometry'&&g.parameters.radiusTop===1&&g.parameters.radiusBottom===1&&g.parameters.height===2)m.geometry=post
 })
}
/// <summary>Construct the great hall once, then update the residents when the household changes.</summary>
export function createHall(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,90)
 scene.background=new T.Color('#c3d9df')
 const sun=new T.DirectionalLight('#ffe9be',1.93)
 sun.position.set(-4,9,6)
 scene.add(sun,new T.HemisphereLight('#ffffef','#f6b4ac',1.68))
 const wings=group(scene),suite=group(scene)
 floor(suite)
 const back=gallery(suite,0,-8.9,0,22,[-6.7,0,6.7])
 const left=gallery(suite,-10.94,0,Math.PI/2,18,[-5,-.85,4.55])
 const right=gallery(suite,10.94,0,-Math.PI/2,18,[-4.55,.85,5])
 const building=architecture(wings),garden=courtyard(wings)
 const rooms=furnish(building.shells,garden)
 const rain=bathhouse(building.shells.find(shell=>shell.r===places.bath))
 simplifyFurnishings(wings)
 const frustum=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere()
 const pets=group(scene),household=group(scene)
 const shadowShape=new T.CircleGeometry(1,16).rotateX(-Math.PI/2)
 const shade=new T.MeshBasicMaterial({color:0x311d34,transparent:true,opacity:.21,depthWrite:false})
 let members=[],lastCall=-10,party=null,active=null,previousStyle
 let resident,royal,companion,swimmer,swimKey,bather
 /// <summary>Settle the prince in the private bedroom, with his gifted animal in the courtyard.</summary>
 function settlePrince(s){
  release(household);royal=companion=bather=null
  resident=castlePrince(s)
  if(!resident)return
  royal=prince(household,resident)
  royal.root.position.set(princeSpot.x,.025,princeSpot.z)
  royal.root.rotation.y=-.72
  const q=s.pets.find(q=>q.away===s.spouse)
  if(q){
   companion=pet(household,animals[q.id],q.rare)
   companion.scale.setScalar(residentScale(q.id,companion))
   companion.position.set(3,.04,-21)
  }
 }
 /// <summary>Use a swim shirt and shorts for the walk from the hall and the shared bath.</summary>
 function joinBath(guest,t){
  if(bather)bather.root.visible=!!guest
  if(!guest)return
  royal.root.visible=false
  if(!bather){
   bather=prince(household,resident,false,true)
   bather.root.name='Bath visitor'
  }
  const rest=guest.sitting||0
  const floor=basin(guest)==='tub'?-.16:.04
  bather.root.position.set(guest.x,floor+(guest.target.height-.816-floor)*rest,guest.z)
  bather.root.rotation.y=guest.face
  bather.animate(t,guest,0,0,0,1,null,{rest})
 }
 /// <summary>Turn to greet the princess from beside the bed.</summary>
 function greetPlayer(p,t,dt){
  const dx=p.x-princeSpot.x,dz=p.z-princeSpot.z,d=Math.hypot(dx,dz)
  const root=royal.root
  root.visible=d<20
  if(root.visible){
   const face=d<5.5?Math.atan2(dx,dz):-.74
   root.rotation.y=turnTo(root.rotation.y,face,1-Math.exp(-dt*6))
   const step=.53*(1-T.MathUtils.smoothstep(d,.08,.89))
   root.position.x=princeSpot.x-step*Math.sin(face)
   root.position.z=princeSpot.z-step*Math.cos(face)
   royal.animate(t,{steps:0},d<3?.24+.13*Math.sin(t*2):.04,0)
  }
  if(companion){
   companion.visible=Math.abs(p.x-3)<18&&Math.abs(p.z+21)<18
   if(!companion.visible)return
   const u=p.x-companion.position.x,v=p.z-companion.position.z
   companion.rotation.y=turnTo(companion.rotation.y,Math.atan2(u,v),1-Math.exp(-dt*4))
   companion.userData.pose(t,Math.hypot(u,v)<3?.8:0,0)
  }
 }
 /// <summary>Keep the positions and schedules of the animals who remain in the castle.</summary>
 function sync(s,resting){
  const styleChanged=previousStyle!==s.realisticAnimals
  previousStyle=s.realisticAnimals
  if(styleChanged||active!==(s.ball||null)){
   party?.end()
   active=s.ball||null
   party=active?ballroom(scene,s):null
   sun.intensity=party?1.37:1.93
  }
  wings.visible=!party;suite.visible=!!party
  const next=beds(s.pets,members,s.carry,resting)
  for(const b of members)if(b.model&&(styleChanged||!next.includes(b))){
   release(b.model);b.model.removeFromParent();b.shadow.removeFromParent();b.model=b.shadow=null
  }
  members=next
  rooms.sync(s)
  settlePrince(s)
  const passenger=s.pets[s.carry]
  const key=[s.color,s.skin,s.hair,s.cut,passenger?.id,passenger?.rare,s.realisticAnimals].join('-')
  if(key!==swimKey){
   if(swimmer){release(swimmer.root);swimmer.root.removeFromParent()}
   swimmer=createPlayer(wings,{...s,style:'swim',castleCamera:true},false)
   carryPet(swimmer,passenger)
   swimmer.root.visible=false;swimKey=key
  }
  return members
 }
 /// <summary>Update visible residents and their shadows together. Distance changes mesh detail only.</summary>
 function animatePets(p,t,dt,onCue){
  let closest
  for(const b of members){
   const {q,x,z,i}=b,dx=p.x-x,dz=p.z-z,dist=Math.hypot(dx,dz)
   bounds.center.set(x,b.y+b.radius,z)
   bounds.radius=Math.max(1,b.radius*2.25)
   if(dist>18||!frustum.intersectsSphere(bounds)){
    if(b.model)b.model.visible=b.shadow.visible=false
    continue
   }
   if(!b.model){
    const m=pet(pets,animals[q.id],q.rare)
    b.model=m;b.scale=residentScale(q.id,m)
    b.shadow=new T.Mesh(shadowShape,shade)
    const radius=Math.max(.16,m.userData.height*b.scale*.39)
    b.shadow.scale.set(radius,1,radius*1.24)
    pets.add(b.shadow)
    m.rotation.y=b.face
   }
   const m=b.model
   if(!m.visible)m.rotation.y=b.face
   m.visible=true;b.shadow.visible=b.y<.2
   b.shadow.position.set(x,.088,z);b.shadow.rotation.y=b.face
   m.userData.setDistant?.(dist>Math.max(4.5,b.radius*4.6))
   const snooze=b.sleep,eating=b.task==='eat'&&!b.path.length,working=b.task==='work'&&!b.path.length
   const phase=t+i*1.76,pace=Math.min(1,b.speed*.57)+.62*b.flight,nibble=eating?.53+.46*Math.sin(phase*5):0
   const turn=dist<2.5&&!b.path.length&&!eating&&snooze<.1
   const turnRate=b.speed>.1?23:6
   m.rotation.y=turnTo(m.rotation.y,turn?Math.atan2(dx,dz):b.face,1-Math.exp(-dt*turnRate))
   m.rotation.order='YXZ'
   m.rotation.z=b.rest==='perch'||b.rest==='reed'?0:snooze*.92
   m.rotation.x=snooze*.13+nibble*.084
   const height=b.scale*m.userData.height
   const lean=Math.sin(m.rotation.z)*height
   m.position.set(x+Math.cos(b.face)*lean*.48,.055+b.y+lean*.155,z-Math.sin(b.face)*lean*.48)
   m.scale.set(b.scale,b.scale*(1+snooze*.022*Math.sin(phase*2)),b.scale)
   m.userData.pose(phase,turn?.83:0,pace,snooze>.42,nibble,working?.82:0)
   if(!snooze&&dist<3.8&&(!closest||dist<closest.dist))closest={q,dist,x,z}
  }
  if(closest&&t-lastCall>8){
   onCue('call',closest.q.id,closest.dist,closest.x-p.x,closest.z-p.z);lastCall=t
  }
 }
 /// <summary>Keep the original party camera, with a follow camera over the surrounding cloister.</summary>
 function draw(renderer,hero,p,t,dt,menu,aspect,label,onCue){
  pets.visible=household.visible=!party
  const yaw=p.yaw,x=party?p.x*.49:p.x-1.1*Math.sin(yaw),z=party?p.z*.39:p.z-1.1*Math.cos(yaw)
  const d=(party?13.38:10.22)+Math.max(0,1.42-aspect)*6
  camera.aspect=aspect;camera.updateProjectionMatrix()
  camera.position.set(x+Math.sin(yaw)*d,(party?6.71:10.5)+p.pitch,z+Math.cos(yaw)*d)
  camera.lookAt(x,1.16,z);camera.updateMatrixWorld()
  fadeWall(back,camera.position.z> -8.7,dt)
  fadeWall(left,camera.position.x> -10.8,dt)
  fadeWall(right,camera.position.x<10.8,dt)
  hero.frame.visible=false
  const water=!party&&basin(p)
  const swim=!!water||!party&&(inSauna(p)||p.spot?.kind==='hot tub')
  const actor=swim?swimmer:hero
  hero.root.visible=!menu&&!swim
  swimmer.root.visible=swim&&!menu
  const floor=water?(water==='pool'?-.87:-.16):.04
  const y=p.spot?floor+(p.spot.height-.902-floor)*p.sitting:floor
  actor.root.position.set(p.x,y,p.z)
  actor.root.rotation.set(0,p.face,0)
  const lifting=actor.carry?.({t,hide:!!active,walker:p})||0
  if(!active?.dancing)actor.animate(t,p,actor.carry&&!active?1:0,0,0,1,lifting?{crouch:lifting}:null,p.sitting?{seated:true,rest:p.sitting}:null)
  if(party)party.draw(hero,p,camera,menu)
  else{
   if(royal){greetPlayer(p,t,dt);joinBath(p.guest,t)}
   building.frameRooms(camera,p,members,dt)
   rooms.fire(t);rooms.workshop(p,dt);rain(t,camera,p,p.guest,dt)
   if(!menu){
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    animatePets(p,t,dt,onCue)
   }
  }
  label(camera,actor)
  renderer.clear();renderer.render(scene,camera)
 }
 /// <summary>Open the appropriate wing for each camera close-up without duplicating actors.</summary>
 function focus(camera,point){
  pets.visible=household.visible=swimmer.root.visible=false
  building.frameRooms(camera,point,members,0)
  const t=performance.now()/1000
  rooms.fire(t);rain(t,camera,point)
 }
 return {scene,sync,draw,focus}
}
