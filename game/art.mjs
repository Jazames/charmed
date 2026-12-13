import * as T from './vendor/three.module.js'
import {colors,animals,word} from './rules.mjs'
const geo={ball:new T.SphereGeometry(1,12,9),rock:new T.DodecahedronGeometry(1),box:new T.BoxGeometry(2,2,2),cone:new T.CylinderGeometry(.02,1,2,12),tube:new T.CylinderGeometry(1,1,2,16),skirt:new T.CylinderGeometry(.48,1,2,16),ring:new T.TorusGeometry(1,.1,6,24)}
const mats=new Map()
export const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
/// <summary>Use shared meshes and materials across all toys.</summary>
export function part(g,c,x,y,z,w,h=w,d=w,shape='ball',tilt=0){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}))
 let m=new T.Mesh(geo[shape],mats.get(c))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=tilt;g.add(m);return m
}
export const box=(...args)=>part(...args,'box')
export const tube=(...args)=>part(...args,'tube')
const white='#fff9ec',ink='#291d39',pink='#ff8c95',gold='#ffbf35'
/// <summary>Build a rounded toy animal facing positive Z, with species-specific silhouettes.</summary>
export function pet(parent,a,rare=false){
 let g=group(parent),id=a.id,c=rare?'#ffb7e6':a.tint,n=word(a.label),has=re=>re.test(n)
 let bird=has(/Pigeon|Raven|Duck|Parrot|Owl|Penguin|Flamingo|Macaw|Swan|Mallard/),frog=has(/frog/i),shell=has(/turtle|tortoise/i),long=has(/Swan|Flamingo|Camel|Pony|Unicorn/),horn=has(/Bison|Cow|Deer/),low=shell||has(/Gecko|Crocodile|Crab/),ears=has(/Rabbit|bunny/),point=has(/Fox|Fennec|wolf|Kitten|Raccoon|Pony|Unicorn/),flat=has(/Seal|Otter|Beaver/)
 let h=low?.54:long?1.55:1.05
 part(g,c,0,.59,-.1,.52,.52,.65)
 part(g,white,0,.54,.26,.39,.4,.32)
 if(long)part(g,c,0,1,.31,.23,.58,.23)
 if(shell||has(/Hedgehog|Bison|Camel/))part(g,shell?'#387754':c,0,.85,-.34,.63,.57,.63,'rock')
 let head=group(g,0,h,low?.49:.29)
 g.userData.head=head
 part(head,c,0,0,0,.64,.55,.54)
 for(let s of [-1,1]){
  if(!bird&&!frog&&!low&&!flat){
   let b=has(/Panda/)?ink:c
   part(head,b,.42*s,ears?.76:.44,0,.2,ears?.56:point?.34:.23,.17,point?'cone':'ball',-s*.24)
   part(head,pink,.42*s,ears?.76:.43,.105,.1,ears?.39:.12,.07,'ball',-s*.24)
  }
  if(horn)part(head,white,s*.53,.53,.07,.12,id===32?.4:.23,.12,'cone',-s*.55)
  if(has(/Panda|Raccoon|Owl/)||frog)part(head,frog?c:id===13?white:ink,s*.26,frog?.39:.08,.37,.25,.24,.17)
  let y=frog?.42:.06
  part(head,ink,s*.25,y,.51,.095,.128,.069)
  part(head,'white',s*.25-.023,y+.046,.57,.038)
  part(head,pink,s*.39,-.09,.427,.094,.047,.055)
  part(g,bird?(id===12?'#3dc0a4':c):c,s*.46,.56,0,.17,.31,bird?.47:.19,'ball',s*.29)
  for(let z of (bird?[0]:[-.39,.35]))part(g,bird?gold:c,s*.29,.2,z,.18,.2,.24)
  if(id===25)part(g,c,s*.8,.61,.25,.27,.27,.16)
  if(id===6)part(head,white,s*.23,.43,.23,.28)
  if(id===7)part(g,ink,s*.47,.66,-.24,.1,.18,.23)
 }
 if(bird)part(head,gold,0,-.1,.57,.18,.105,.2)
 else if(!frog){
  part(head,id===7?pink:white,0,-.18,.46,.28,.17,.16)
  part(head,ink,0,-.1,.61,.09,.055,.05)
 }else part(head,ink,0,-.14,.529,.12,.023,.024)
 if(id===3)for(let j=-1;j<=1;j++)part(head,'#713922',j*.115,.42,.295,.034,.11,.08)
 if(id===1)part(g,'#40a995',0,.77,.34,.39,.09,.16)
 if(id===9||id===31)part(head,'#f1b03c',0,-.11,.61,.255,.076,.225)
 if(id===22)for(let j of [-1,1])part(g,c,j*.31,.21,-.69,.22,.1,.42)
 if(id===27||id===12)for(let j of [-1,1])part(g,id===27?gold:'#3584dc',j*.55,.48,-.21,.116,.21,.42)
 if(id===39)part(head,gold,0,.62,.26,.14,.37,.14,'cone')
 if(has(/Squirrel|Chipmunk|Fox|Fennec|Raccoon|Kitten|Puppy/)){
  part(g,c,.48,.79,-.63,.34,.69,.32,'ball',-.47)
  part(g,id<4?c:white,.68,1.27,-.62,.36)
 }
 if(bird)part(g,id===12?'#4086db':c,0,.64,-.75,.18,.12,.51)
 if(rare)for(let i=-1;i<=1;i++)part(head,gold,i*.18,.63,.1,.12,.17,.12,'cone')
 return g
}
/// <summary>Create the rider, wardrobe and step-through bicycle, with independent feet and wheels.</summary>
export function rider(parent,s,bike){
 let root=group(parent),g=group(root,0,bike?.36:0,0),c=colors[s.color],f=s.style
 let hair=['#502531','#241c34','#ffc34b','#af4637','#9764cf'][s.hair],skin=['#ffd1a1','#d9925f','#945036','#593331'][s.skin]
 let dress=[0,4,5,9,8].includes(f),feet=[],wheels=[]
 part(g,c,0,.99,0,.34,.42,.25)
 if(dress)part(g,c,0,.69,0,f===5?.64:.47,f===5?.39:.22,.43,'skirt')
 if(f===8)part(g,white,0,.58,0,.57,.09,.49)
 if(f===9)part(g,c,0,.89,-.24,.51,.53,.17,'skirt')
 if(f===1)tube(g,skin,0,.8,0,.28,.07,.22)
 if(f===6)part(g,white,0,1.19,.205,.1,.17,.04,'cone').rotation.x=Math.PI
 if(f===7)box(g,'#4274a7',0,.94,.205,.19,.21,.06)
 part(g,skin,0,1.73,0,.52,.54,.5)
 part(g,hair,0,1.86,-.1,.565,.545,.54)
 part(g,hair,-.19,2.07,.32,.35,.155,.18,'ball',.3)
 for(let sign of [-1,1]){
  part(g,hair,sign*.45,1.92,.12,.116,.33,.21)
  if(s.cut===0||s.cut===2)part(g,hair,sign*.49,s.cut===2?2.16:1.52,-.26,.24,s.cut===2?.24:.45,.28)
  if(s.cut===3)part(g,hair,sign*.24,1.53,-.37,.29,.61,.22)
  part(g,ink,sign*.19,1.76,.463,.061,.092,.039)
  part(g,white,sign*.19-.017,1.79,.498,.021)
  part(g,pink,sign*.299,1.64,.401,.074,.038,.032)
  let leg=group(g,sign*(bike?.26:.155),.73,0)
  feet.push(leg)
  part(leg,dress||f===3?skin:[1,7].includes(f)?'#4274a7':c,0,-.31,0,f===2?.18:.12,.33,.135)
  part(leg,white,0,-.61,.05,.145,.113,.21)
  let arm=group(g,sign*.31,1.24,0)
  arm.rotation.x=bike?-1.12:0;arm.rotation.z=sign*.15
  part(arm,c,0,-.17,0,.117,.235,.124);part(arm,skin,0,-.4,0,.105)
 }
 for(let j=-2;j<=2;j++)part(g,'#a2394c',j*.029,1.575+j*j*.007,.477,.018)
 if(f===5){
  tube(g,'#ffe2a0',0,.995,0,.354,.043,.266)
  for(let j=0;j<14;j++)part(g,'#fff5d5',.596*Math.sin(j*.449),.36,.412*Math.cos(j*.449),.085,.054,.074)
  for(let j=-1;j<=1;j++)part(g,gold,j*.134,2.32,.08,.092,j?.14:.19,.09,'cone')
 }
 if(f===4)tube(g,white,0,.99,0,.352,.15,.265)
 if(f===3)for(let j of [-1,1])tube(g,c,j*.167,.66,0,.175,.16,.21)
 if(f===6)for(let j=0;j<3;j++)part(g,gold,0,.9+j*.09,.252,.025)
 for(let i=-1;i<=1;i++)part(g,i?c:gold,.34+i*.105,2.13,.373,.09,i?.137:.07,.07,'ball',i*.52)
 if(bike){
  for(let sign of [-1,1]){
   let w=group(root,0,.445,sign*.82);w.rotation.y=Math.PI/2;wheels.push(w)
   part(w,ink,0,0,0,.4,.4,.4,'ring')
   part(w,white,0,0,0,.35,.35,.35,'ring')
   for(let j=0;j<4;j++)part(w,white,0,0,0,.35,.012,.012,'box',j*Math.PI/4)
   part(w,gold,0,0,0,.087)
   tube(root,'#21bda8',0,.72,sign*.48,.057,.47,.057).rotation.x=-sign*.91
  }
  box(root,'#21bda8',0,.45,0,.053,.05,.83)
  tube(root,ink,0,1,.75,.04,.55,.04)
  box(root,ink,0,1.42,.54,.46,.04,.04);box(root,ink,0,1.42,.66,.04,.04,.14)
  box(root,'#d39243',0,1.09,-.88,.43,.22,.42)
  box(root,'#ffce78',0,1.27,-.88,.46,.06,.46)
 }
 return {root,feet,wheels}
}