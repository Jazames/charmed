import {group,part,tube,rider,pet,batchParts} from './art.mjs'
import {animals,colors} from './rules.mjs'
import {serve} from './snacks.mjs'
import {createPlayer} from './player/player.mjs'

const gold='#f8b845',cream='#fff6df',teal='#157e86',pink='#d94673'
/// <summary>Keep a companion on the rider's back while riding and in their arms on foot.</summary>
export function companion(hero,q){
 if(!q)return
 const bag=group(hero.root)
 const friend=pet(bag,animals[q.id],q.rare)
 friend.scale.setScalar(Math.min(.38,.59/friend.userData.height))
 const sling=group(bag)
 part(sling,teal,0,.06,0,.316,.174,.238)
 part(sling,gold,0,.127,0,.319,.06,.24)
 part(sling,pink,0,.063,-.222,.084,.086,.037,'rock')
 batchParts(sling)
 hero.carry=({seat=0,t,hide=false})=>{
  bag.visible=!hide
  bag.position.set(0,1.219+.14*seat+.012*Math.sin(t*4),.443-.692*seat)
  friend.rotation.y=seat*Math.PI+.17*Math.sin(t*1.8)
  sling.visible=seat>.3
  friend.userData.pose(t,.55,0,true)
 }
}
/// <summary>Give the princes different suits, hair and jeweled coronets.</summary>
export function prince(root,person){
 const model=rider(root,{...person,style:6,cut:4,prince:true},false,true)
 const crown=group(model.root,0,2.114,-.048)
 tube(crown,gold,0,0,0,.22,.054,.22)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  part(crown,gold,.195*Math.sin(a),.073,.195*Math.cos(a),.067,.108,.067,'rock')
 }
 part(crown,colors[person.color],0,.027,.223,.046)
 batchParts(crown)
 return model
}
/// <summary>Stage close-up activities on the rotating menu platform.</summary>
export function outing(parent,s,q,visit){
 const {kind,person,food}=visit
 const root=group(parent)
 root.scale.setScalar(kind==='prince'?1.44:1.07)
 const royal=person?prince(root,person):null
 const player=kind==='prince'?null:createPlayer(root,s,false)
 const friend=q?pet(root,animals[q.id],q.rare):null
 if(friend)friend.scale.setScalar(Math.min(.87,1.37/friend.userData.height))
 const paired=player&&friend
 player?.root.position.set(paired?-.73:0,0,0)
 friend?.position.set(paired?.77:0,0,.04)
 const props=group(root)
 let ball,dish
 if(kind==='catch'){
  ball=group(root)
  part(ball,pink,0,0,0,.18)
  tube(ball,cream,0,0,0,.185,.046,.185)
 }else if(kind==='snack'){
  dish=serve(root,food)
  dish.plate.scale.setScalar(2.15)
  dish.plate.position.set(.23,.94,.34)
  tube(props,teal,.23,.875,.34,.51,.057,.51)
  tube(props,gold,.23,.44,.34,.107,.44,.107)
 }
 batchParts(props)
 /// <summary>Animate the dance, shared snack or round trip of the ball.</summary>
 return t=>{
  const phase=t*2.5,step={steps:0}
  if(kind==='date'){
   for(const [i,m] of [player,royal].entries()){
    const a=t*1.26+i*Math.PI
    m.root.position.set(-.56*Math.sin(a),.03,-.56*Math.cos(a))
    m.root.rotation.y=a
    m.animate(t,{steps:t*5.8,moving:true},0,0,0,1,null,{dance:1})
   }
   return
  }
  royal?.animate(t,step,.12,0)
  const play=ball||dish
  if(player){
   player.root.rotation.y=play?1.09:.19
   player.animate(t,step,play?.88:0,0)
  }
  if(friend){
   friend.rotation.y=play?-1.04:-.19
   friend.userData.pose(t,.69,0,false,dish?Math.max(0,Math.sin(phase)):0)
  }
  if(ball){
   const elapsed=performance.now()/1000-visit.thrown
   const u=1-Math.abs(Math.min(2,elapsed*1.16)-1)
   const hop=Math.max(0,u-.7)*1.23
   friend.position.y=hop
   ball.position.set(-.31+.74*u,1.28+4.8*u*(1-u)+u*(friend.scale.x*friend.userData.height*.72-1.28+hop),.25)
   ball.rotation.z=u*4
  }
  if(dish)dish.food.scale.setScalar(1-.76*Math.min(1,t/3))
 }
}
