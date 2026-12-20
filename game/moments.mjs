import * as T from './vendor/three.module.js'
import {group,part,tube,pet,release,batchParts} from './art.mjs'
import {fitting} from './bikes.mjs'
import {animals,colors} from './rules.mjs'
import {createPlayer} from './player/player.mjs'
import {prince} from './outings.mjs'
import {serve} from './snacks.mjs'
import {ornament,station} from './finery.mjs'
import {rooms,foyer} from './hall.mjs'
import {surface} from './paths.mjs'
import {park,stops} from './town.mjs'

const ease=T.MathUtils.smoothstep
/// <summary>Bundle three flowers and a ribbon for an in-person gift.</summary>
function flowers(g){
 for(let n=-1;n<=1;n++){
  const stem=group(g)
  stem.rotation.z=n*.43
  tube(stem,'#388053',0,.115,0,.017,.23,.017)
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4
   part(stem,n?'#ff4276':'#fff8dc',.069*Math.sin(a),.36+.069*Math.cos(a),0,.052,.074,.056,'ball',-a)
  }
  part(stem,'#ffbc3b',0,.36,.05,.048)
 }
 for(const side of [-1,1])part(g,'#f87c93',side*.051,.044,0,.071,.046,.04,'ball',side*.56)
 batchParts(g)
}
/// <summary>Keep a visiting animal in scale with the player, including large species.</summary>
function visitor(root,q,height){
 const model=pet(root,animals[q.id],q.rare)
 model.scale.setScalar(model.userData.fit(height,1.72*height,.93))
 return model
}
/// <summary>Anchor the encounter to the counter, guest or doorway where it began.</summary>
function locate(root,p,scene){
 const {person,id}=scene
 if(person&&p.inside)root.position.set(foyer.x,0,foyer.z)
 else if(person&&id!=='discover')root.position.set(person.x-.95,0,person.z)
 else if(p.inside){
  const side=Math.sign(p.x)
  if(id==='sleep'||id==='bedroom'){
   const room=rooms.find(r=>r.id==='bedroom')
   root.position.set(room.x+1.82,0,room.z)
   root.rotation.y=-Math.PI/2
  }else if(Math.abs(p.x)>2.05){
   const room=rooms.filter(r=>Math.sign(r.x)===side).sort((a,b)=>Math.abs(p.z-a.z)-Math.abs(p.z-b.z))[0]
   root.position.set(side*(['games','opponents','kitchen','trade','decor'].includes(id)?8.15:6.57),0,room.z)
   root.rotation.y=-side*Math.PI/2
  }else root.position.set(0,0,Math.max(-29.8,Math.min(4,p.z)))
 }else if(id==='spa'||id==='trade'||id==='bikes'){
  const shop=id==='spa'?stops.spa:id==='bikes'?stops.bike:stops.market
  root.position.set(shop.x,0,shop.z-1.4)
 }else if(id==='invitePet'||scene.park){
  root.position.set(park.x,0,park.z+10.8)
 }else{
  root.position.set(p.x,0,p.z)
  root.rotation.y=p.yaw
 }
 if(!p.inside)root.position.y=surface(root.position.x,root.position.z)
}
/// <summary>Place the pair on the street and move a gift from one set of hands to the other.</summary>
function conversation(root,hero,info){
 const {person,present,guest,q,id}=info
 const royal=prince(root,person)
 const gift=group(root)
 if(present?.flowers){flowers(gift);gift.scale.setScalar(.85)}
 if(present?.food!=null)serve(gift,present.food).plate.scale.setScalar(1.29)
 const fieldGift=id==='discover'&&present
 const reply=present?.returnFood!=null||present?.returnColor!=null?group(root):null
 if(present?.returnFood!=null)serve(reply,present.returnFood)
 if(present?.returnColor!=null){
  const parcel=group(reply,present.returnFood!=null?.27:0,.06,0)
  part(parcel,colors[present.returnColor],0,0,0,.129,.106,.098,'box')
  part(parcel,'#ffe8a7',0,0,0,.027,.111,.101,'box')
  for(const side of [-1,1])part(parcel,'#ffe8a7',side*.044,.135,0,.047,.031,.018,'ring',side*.48)
 }
 const animal=guest||q
 const friend=animal?visitor(root,animal,1.02):null
 return (t,elapsed,reduced)=>{
  if(id==='date'){
   for(const [i,m] of [hero,royal].entries()){
    const a=elapsed*(reduced?.42:1.22)+i*Math.PI
    m.root.position.set(-.565*Math.sin(a),0,-.565*Math.cos(a))
    m.root.rotation.y=a
    m.animate(t,{steps:t*5.8,moving:true},0,0,0,1,null,{dance:1})
   }
   return
  }
  const u=ease(elapsed,0,reduced?.25:1.04)
  const v=fieldGift?u:reply?(reduced?1:ease(elapsed,1.05,2.26)):0
  const reach=fieldGift?1-v:u-v
  const walk=!present&&!reduced?1-ease(elapsed,0,.62):0
  const giving=present?Math.sin(Math.PI*(v||u)):0
  hero.root.position.set(-.95+.28*giving-walk*.85,0,.06)
  hero.root.rotation.y=1.05
  hero.animate(t,{steps:elapsed*10,moving:walk>.04},present?1-reach*.83:.08,0)
  royal.root.position.set(.95-.28*giving,0,0)
  royal.root.rotation.y=-.98
  const talk=info.voice?.speaking ? .53+.39*Math.sin(elapsed*19) : 0
  royal.animate(t,{steps:0},present?.9*reach:.1,0,0,1,null,{talk})
  gift.position.set(-.56+1.12*u,1.26+.28*giving,.302)
  gift.rotation.y=-.29*u
  if(reply){
   gift.visible=v<.12
   reply.scale.setScalar(1.66*(fieldGift?1:ease(v,0,.14)))
   reply.position.set(.55-1.12*v,1.3+.23*giving,.34)
   reply.rotation.y=.48*v
  }
  if(friend&&id==='discover'){
   friend.position.set(0,.06+(reduced?0:.25*Math.sin(Math.PI*ease(elapsed,0,.84))),.78)
   friend.rotation.y=-.27
   friend.userData.pose(t,.93,1-u)
  }else if(friend){
   const pass=present?.pet?u:guest?1:0
   friend.position.set(-1.49+2.98*pass,.04+(reduced?.12:.54)*Math.abs(Math.sin(pass*Math.PI*3)),.46)
   friend.rotation.y=.65-pass*1.3
   friend.userData.pose(t,.75,present?.pet?giving:0)
  }
 }
}
/// <summary>Have the pet leap to meet the throw and send the ball back to the player's hands.</summary>
function play(root,hero,info){
 const {q,kind,food}=info,catching=kind==='catch'
 const friend=visitor(root,q,1.38)
 const ball=catching?group(root):null
 const meal=catching?null:serve(root,food)
 const mouth=new T.Vector3(),hand=new T.Vector3(-.39,1.23,.23)
 if(ball){
  part(ball,'#d94673',0,0,0,.146)
  tube(ball,'#fff6df',0,0,0,.15,.038,.15)
  for(const side of [-1,1])part(ball,'#ffbf49',0,.11*side,0,.104,.056,.106)
 }
 const reach=catching?1.31:.85
 hero.root.position.x=-reach;hero.root.rotation.y=1.21
 friend.position.x=reach;friend.rotation.y=-1.17
 return (t,elapsed,reduced)=>{
  const phase=Math.min(2,Math.max(0,t-info.thrown)*1.16)
  const u=1-Math.abs(phase-1)
  const hop=ease(u,.61,1)*(reduced?.09:.43)
  const bite=meal?Math.sin(Math.PI*ease(elapsed,.52,2.65)*3)**2:0
  hero.animate(t,{steps:0},meal?1:1-.52*u,0)
  friend.position.y=ball?hop:.025
  friend.userData.pose(t,.8,0,false,bite)
  friend.updateMatrix()
  mouth.copy(friend.userData.mouth).applyMatrix4(friend.matrix)
  if(ball){
   mouth.x-=.09
   ball.position.set(-reach+.44,1.27,.19).lerp(mouth,u)
   ball.position.y+=(reduced?1:4.4)*u*(1-u)
   ball.rotation.z=-phase*6
  }else{
   mouth.x-=.105
   mouth.y=Math.max(.045,mouth.y-.147)
   meal.plate.position.lerpVectors(hand,mouth,ease(elapsed,0,.72))
   meal.plate.scale.setScalar(1.22)
   meal.food.scale.setScalar(1-.96*ease(elapsed,.56,2.65))
  }
 }
}
/// <summary>Set the player's head on the pillow and tuck the rest under a quilt.</summary>
function quilt(root){
 const cover=group(root)
 for(let i=0;i<7;i++){
  const x=-.515+i*.24
  part(cover,i%2?'#865490':'#985f9f',x,1.015,-.026,.285,.403,.72)
  for(const z of [-.49,0,.49])part(cover,'#ffd484',x,1.419-.45*z*z,z,.036,.019,.036,'rock')
 }
 part(cover,'#ffebc5',-.621,1.097,-.02,.147,.323,.716)
 batchParts(cover)
}
/// <summary>Keep the selected resident, recipe or ornament beside the player in the room.</summary>
function atCounter(root,hero,info){
 const stand=group(root)
 if(info.id==='sleep')quilt(root)
 let current,animal,dish,flower,suitor,changed
 return (t,elapsed,reduced)=>{
  if(info.choice!==current){
   release(stand);current=info.choice;changed=t
   suitor=current.suitor?prince(stand,current.suitor):null
   const q=current.friend||info.q
   const product=current.product??(info.id==='arrival'?q?.id:null)
   if(product!=null){
    const goods=group(stand,1.52,0,-.5)
    station(goods,product);batchParts(goods)
   }
   animal=q?visitor(stand,q,info.id==='sleep'?.65:1.44):null
   dish=current.recipe!=null?serve(stand,current.recipe).plate:null
   flower=current.decoration!=null?group(stand):null
   if(flower){
    ornament(flower,0,0,colors[current.decoration],current.decoration)
    batchParts(flower)
   }
  }
  const u=reduced?1:ease(t-changed,0,.52)
  if(suitor){
   suitor.root.position.set(.82+.72*(1-u),0,0)
   suitor.root.rotation.y=-.67
   suitor.animate(t,{steps:t*9,moving:u<1},.2+.5*Math.sin(Math.PI*u),0)
  }
  const paired=suitor||animal||dish||flower||current.product!=null||info.id==='games'
  const sleep=info.id==='sleep'
  if(sleep){
   hero.root.rotation.set(-Math.PI/2,0,Math.PI/2,'XYZ')
   hero.root.position.set(.91,1.157+.012*Math.sin(t*3),-.08)
   hero.animate(t,{steps:0},0,0,0,1,null,{sleep:true})
  }else{
   hero.root.position.set(paired?-.87:0,0,info.id==='bedroom'?1.14:0)
   hero.root.rotation.y=info.bridal&&paired?.51:paired?.83:.14
   hero.animate(t,{steps:0},dish?.95:.09,0)
  }
  if(animal){
   const height=sleep?1.25:info.id==='bedroom'?.91:.034
   animal.position.set((sleep?1.08:.89)+(1-u)*.72,height+.32*Math.sin(Math.PI*u),sleep?.36:0)
   animal.rotation.y=-.72
   animal.userData.pose(t,.7,1-u,false)
  }
  if(dish){
   dish.scale.setScalar(2.03*(.55+.45*u))
   dish.position.set(-.39,1.26+.16*Math.sin(Math.PI*u),.39)
   dish.rotation.y=.27*Math.sin(t)
  }
  if(flower){flower.position.x=.87;flower.scale.setScalar(.69*u);flower.rotation.y=.37*Math.sin(t)}
 }
}
/// <summary>Try a wardrobe change or a bike on the spot. Browsing leaves the save untouched.</summary>
function tryOn(root,s,info){
 const bike=info.id==='bikes'
 let last,model,changed
 return (t,elapsed,reduced)=>{
  const option=info.choice.bike||info.choice.outfit
  if(!model||option&&option!==last){
   last=option;changed=t
   release(root)
   const look=bike?{garage:option?fitting(s,option):s.garage}:option
   model=createPlayer(root,{...s,...look},bike)
  }
  const u=reduced?1:ease(t-changed,0,.47)
  const turn=info.turn?ease(t-info.turn,0,2.65):0
  model.root.position.y=bike?0:.057*Math.sin(u*Math.PI)
  model.root.rotation.y=(bike?1.18:.14)+(u-1)*.45+Math.PI*2*turn+.13*Math.sin(t*1.65)
  model.animate(t,{steps:0,bike,steer:bike?.17*Math.sin(t*2):0})
 }
}
/// <summary>Share a reusable camera with both the hall and the valley, leaving room for bottom controls.</summary>
export function moments(){
 const camera=new T.PerspectiveCamera(42,1,.08,300),point=new T.Vector3()
 let root,active,animate,start
 /// <summary>Release temporary actors when control returns to the walker.</summary>
 function leave(){
  if(!active)return
  release(root);root.removeFromParent()
  active=root=animate=null
 }
 /// <summary>Change actors only when the activity changes, and keep the world itself intact.</summary>
 function frame(world,aspect,s,p,info,t,reduced){
  if(active!==info){
   leave();active=info;start=t
   root=group(world);locate(root,p,info)
   if(['uniform','fit','sew','closet','bikes'].includes(info.id))animate=tryOn(root,s,info)
   else{
    const look=info.bridal?{...s,style:'bridal'}:info.id==='sleep'?{...s,style:2}:s
    const hero=createPlayer(root,look,false)
    animate=info.person?conversation(root,hero,info):info.kind?play(root,hero,info):atCounter(root,hero,info)
   }
  }
  const elapsed=t-start
  animate(t,elapsed,reduced)
  const high=['sleep','games','opponents'].includes(info.id)
  const wide=info.kind==='catch'||info.person
  const d=Math.max(['uniform','fit','closet','bikes'].includes(info.id)?5.08:4.5,(wide?5.55:4.68)/aspect)+(reduced?0:.29*(1-ease(elapsed,0,.84)))
  camera.aspect=aspect
  camera.position.set(0,high?3.48:1.28+.223*d,d)
  camera.position.applyQuaternion(root.quaternion).add(root.position)
  point.copy(root.position);point.y+=high?.96:info.id==='bikes'?1.23:1.16
  camera.lookAt(point);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  return camera
 }
 return {frame,point,leave}
}
