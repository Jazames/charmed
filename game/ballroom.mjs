import * as T from './vendor/three.module.js'
import {part,group,tube,rod,box,rider,pet,release,batchParts} from './art.mjs'
import {animals,word,goods} from './rules.mjs'
import {contribution,guestName,guestNames,guestPosition,nearestGuest} from './ball.mjs'
import {princes,castlePrince} from './town.mjs'
import {prince as royalGuest} from './outings.mjs'
import {beatLength} from './waltz.mjs'
import {serve} from './snacks.mjs'
import {banquet} from './festoons.mjs'

const ivory='#fff5e1',gilt='#f7bc57',tau=2*Math.PI
const attire=[6,5,11,15,6,24,13,6,26,14,15,6]
/// <summary>Make a small violin, bridge, fingerboard, strings and a bow that travels independently.</summary>
function violin(parent){
 const instrument=group(parent,.02,1.453,.247)
 instrument.rotation.set(.159,.287,.34)
 for(const [x,r] of [[.107,.142],[-.103,.114]]){
  part(instrument,'#763021',x,0,0,r,.047,r*.79)
  part(instrument,'#ce6228',x,.027,0,r*.964,.036,r*.754)
 }
 box(instrument,'#a5401b',0,0,0,.15,.043,.053)
 box(instrument,'#3c2330',-.271,.049,0,.219,.023,.033)
 box(instrument,ivory,.078,.078,0,.009,.028,.056)
 for(let j=-1;j<=1;j++)rod(instrument,ivory,.003,[.19,.052,.017*j],[-.476,.077,.016*j])
 part(instrument,'#783a28',-.498,.047,0,.056,.033,.04)
 batchParts(instrument)
 const bow=group(instrument,0,.113,0)
 rod(bow,'#743025',.01,[0,0,-.39],[0,0,.39])
 rod(bow,ivory,.004,[0,-.025,-.39],[0,-.025,.39])
 return bow
}
/// <summary>Place a pair on opposite sides of a shared axis. The partners turn together on the first beat.</summary>
function waltz(model,x,z,angle,phase,t,side){
 const yaw=angle+side*Math.PI,r=.555+.026*Math.cos(phase*2)
 model.root.position.set(x-r*Math.sin(yaw),.024,z-r*Math.cos(yaw))
 model.root.rotation.y=yaw
 model.animate(t,{steps:phase+side*Math.PI,moving:true},0,0,0,1,null,{dance:1})
}
/// <summary>Build a celebration in the existing hall, with one visitor from each house in Bell Town.</summary>
export function ballroom(scene,s){
 const root=group(scene),ball=s.ball,chef=s.pets[ball.chef],decorator=s.pets[ball.decorator]
 const theme=contribution(decorator.id),dish=contribution(chef.id)
 const clearMaps=banquet(root,theme,dish)
 const lunch=ball.kind==='luncheon'
 const plates=lunch?guestNames.map(()=>serve(root,dish.food).plate):[]
 const spouse=castlePrince(s)
 const cast=attire.map((style,i)=>{
  const name=guestName(ball,i,spouse)
  const royal=princes.find(person=>person.name===name||person.name==='Prince '+name)
  if(royal&&(ball.kind==='wedding'||royal===spouse))return royalGuest(root,royal)
  const prince=!!royal
  const model=rider(root,{style,prince,color:[8,4,0,9,6,2,1,10,11,5,8,8][i],skin:[2,0,3,1,0,2,1,3,2,1,0,2][i],
   hair:[1,2,0,1,3,1,0,1,3,2,0,1][i],cut:[4,2,1,4,4,3,2,4,1,0,4,4][i]},false,true)
  model.root.scale.setScalar(i===11?1.1:.94+i%4*.048)
  return model
 })
 const marker=group(root)
 part(marker,gilt,0,0,0,.22,.23,.22,'rock')
 part(marker,ivory,0,.2,0,.095)
 if(ball.kind==='wedding'){
  const arbor=group(root,0,0,.48)
  for(const side of [-1,1])tube(arbor,ivory,side*1.52,1.35,0,.091,1.35,.091)
  for(let i=0;i<=24;i++){
   const a=Math.PI*i/24,x=1.52*Math.cos(a),y=2.7+1.28*Math.sin(a)
   part(arbor,'#4a9458',x,y,0,.22)
   part(arbor,i%2?ivory:'#ff8daa',x,y,.16,.159)
  }
  for(let i=0;i<3;i++)tube(arbor,ivory,-2.32,.2+i*.37,1,.53-i*.11,.19,.53-i*.11)
  batchParts(arbor)
 }
 const bow=violin(cast[11].root)
 const pets=[chef,decorator,...s.pets.filter(q=>q!==chef&&q!==decorator).slice(0,4)].map((q,i)=>{
  const m=pet(root,animals[q.id],q.rare)
  m.scale.setScalar(m.userData.fit(i<2?1.94:1.18,i<2?2.26:1.83,1.08))
  const side=i%2?1:-1
  m.position.set(side*(i<2?3.43:6.11),i<2?.609:.027,i<2?-5.61:i<4?-3.59:-.39)
  m.rotation.y=-side*.395
  if(i<2){
   const badge=group(root,m.position.x,.389,m.position.z+.928)
   part(badge,gilt,0,0,0,.366,.345,.034)
   part(badge,theme.dark,0,0,.022,.317,.298,.034)
   if(i===0){
    box(badge,ivory,0,-.064,.062,.127,.093,.027)
    for(let j=-1;j<=1;j++)part(badge,ivory,j*.103,.121-.062*Math.abs(j),.068,.106,.105,.038)
    for(let j=-1;j<=1;j++)box(badge,gilt,.067*j,-.064,.094,.006,.056,.009)
   }else{
    for(const sign of [-1,1]){
     part(badge,theme.light,sign*.124,.036,.064,.128,.085,.051,'ball',sign*.31)
     box(badge,theme.light,sign*.071,-.097,.07,.041,.103,.025).rotation.z=sign*.53
    }
    part(badge,gilt,0,0,.114,.063)
   }
   batchParts(badge)
  }
  return m
 })
 const shadows=group(root)
 for(let i=0;i<cast.length;i++)part(shadows,'#6c362b',0,0,0,.401,.009,.295)
 const line=word(goods[decorator.id]).toLowerCase()
 const chat=[
  [6,'Try '+chef.name+'’s '+dish.label.toLowerCase()+'!'],[7,'Save a plate for me!'],
  [8,'I love the '+line+' decorations!'],[9,decorator.name+' planned it all.'],
  [7,'May I have the next dance?'],[6,'Yes! I love this waltz.'],
  [9,'I heard the violin from town.'],[8,'Shall we try a turn?']
 ]
 const bubble=document.getElementById('chatter'),pin=new T.Vector3()
 for(const x of [-5,5]){
  const lamp=new T.PointLight('#ffd293',16,11)
  lamp.position.set(x,4.4,-2.22);root.add(lamp)
 }
 const sparkles=group(root)
 for(let i=0;i<43;i++){
  const a=i*2.39996,r=1.8+i%9*.88
  part(sparkles,i%3?ivory:theme.light,r*Math.cos(a),1.4+i%8*.53,r*.78*Math.sin(a),.028,.061,.026,'rock')
 }
 batchParts(sparkles)
 /// <summary>Play a waltz, alternating lines and listening gestures between the two conversations.</summary>
 function draw(hero,p,camera,menu){
  const t=ball.elapsed,beat=t/beatLength,phase=beat*Math.PI
  const turn=beat*tau/9
  const [speaker,lineText]=chat[Math.floor(beat/6)%chat.length]
  const words=ball.kind==='wedding'&&speaker===6?'Cheers for you and '+guestName(ball,10)+'!':lunch?'What a lovely lunch!':lineText
  const voice=(beat%6)<4.9
  for(let j=0;j<3;j++){
   const x=(j-1)*3.36+.48*Math.sin(turn+j*2),z=(j===1?-2.83:-.66)+.57*Math.cos(turn+j*2)
   for(let k=0;k<2;k++){
    const i=j*2+k,m=cast[i]
    if(!lunch&&(!ball.dancing||Math.floor(ball.partner/2)!==j))waltz(m,x,z,turn+j*2,phase+j*1.1,t,k)
    else{
     const pos=guestPosition(i,lunch?0:turn)
     m.root.position.set(pos.x,.024,pos.z)
     m.root.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z)
     m.animate(t,{steps:0},.2,0)
    }
   }
  }
  for(let i=6;i<=9;i++){
   const m=cast[i],side=i<8?-1:1,pos=guestPosition(i,turn)
   m.root.position.set(pos.x,.028,pos.z)
   m.root.rotation.y=(i%2?-1:1)*(1.43-.29*side)
   const talk=i===speaker&&voice?.53+.38*Math.sin(t*19):0
   m.animate(t+i,{steps:0},.125,0,0,1,null,{talk})
  }
  const player=cast[11]
  player.root.position.set(0,.515,-5.94);player.root.rotation.y=.16*Math.sin(phase/3)
  player.animate(t,{steps:0},0,0,0,1,null,{violin:1,bow:phase})
  bow.position.z=.233*Math.sin(phase);bow.rotation.y=.099*Math.sin(phase+.49)
  const solo=guestPosition(10,turn)
  cast[10].root.position.set(solo.x,.028,solo.z)
  cast[10].root.rotation.y=Math.atan2(p.x-solo.x,p.z-solo.z)
  cast[10].animate(t,{steps:0},.26+.124*Math.sin(phase/3),0)
  for(const [i,plate] of plates.entries()){
   plate.visible=ball.met.includes(i)
   if(!plate.visible)continue
   const m=cast[i].root
   plate.position.set(m.position.x+.4*Math.sin(m.rotation.y),1.14,m.position.z+.4*Math.cos(m.rotation.y))
   plate.scale.setScalar(1.4)
  }
  const selected=ball.dancing?ball.partner:nearestGuest(p,lunch?0:turn)
  if(ball.dancing){
   const {x,z}=ball.center
   waltz(cast[selected],x,z,turn,phase,t,0)
   waltz(hero,x,z,turn,phase,t,1)
  }
  marker.visible=selected>=0&&!menu
  if(marker.visible){
   marker.position.copy(cast[selected].root.position)
   marker.position.y=3.14+.105*Math.sin(phase)
   marker.rotation.y=t*2
  }
  for(let i=0;i<pets.length;i++){
   const m=pets[i]
   m.rotation.y=.33*Math.sin(phase/3+i)+(i%2?-.37:.37)
   m.userData.pose(t+i,.4,.18)
  }
  cast.forEach(({root},i)=>{
   shadows.children[i].position.copy(root.position)
   shadows.children[i].position.y=i===11?.51:.021
  })
  sparkles.rotation.y=t*.062
  sparkles.position.y=Math.cos(phase/3)*.26
  pin.copy(cast[speaker].root.position);pin.y+=2.59;pin.project(camera)
  bubble.hidden=!!menu||!voice||Math.abs(pin.x)>.98||Math.abs(pin.y)>.91||pin.z>1
  if(!bubble.hidden){
   if(bubble.textContent!==words)bubble.textContent=words
   const limit=bubble.offsetWidth/2+8
   bubble.style.left=Math.max(limit,Math.min(innerWidth-limit,(pin.x+1)*innerWidth/2))+'px'
   bubble.style.top=Math.max(83,(1-pin.y)*innerHeight/2)+'px'
  }
 }
 /// <summary>Return the room to daily use and release all party-specific meshes and textures.</summary>
 function end(){
  bubble.hidden=true;clearMaps();release(root);root.removeFromParent()
 }
 return {draw,end}
}
