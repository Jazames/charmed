import {group,part,tube,box,rod,batchParts,pet} from './art.mjs'
import {surface} from './paths.mjs'
import {animals} from './rules.mjs'
import {posts,trip} from './campaign.mjs'

const bone='#fff3ce',ash='#cda986',ink='#2d253f',red='#ac3654',steel='#556086',gold='#efbb52',wood='#87432b',log='#cb7940'
const sides=[-1,1]
export const jail={x:0,z:212,icon:'🔒',name:'Castle prison'}
/// <summary>Create a silver blade along local Y with a swept guard and jewel pommel.</summary>
export function sword(parent){
 const h=group(parent)
 tube(h,wood,0,0,0,.037,.175,.037)
 part(h,gold,0,-.18,0,.066)
 box(h,gold,0,.158,0,.205,.032,.056)
 box(h,'#c5e3f5',0,.64,0,.077,.468,.032)
 box(h,'#faffff',-.039,.64,.032,.036,.467,.01)
 part(h,'#def6ff',0,1.191,0,.085,.098,.038,'cone')
 part(h,red,0,.165,.049,.048)
 batchParts(h)
 return h
}
/// <summary>Model a toy skull, with the same face on the soldier and the fallen pile.</summary>
function skull(g){
 part(g,bone,0,.039,0,.306,.287,.26)
 part(g,bone,0,-.105,.076,.268,.167,.211)
 for(const side of sides){
  part(g,ink,side*.131,.001,.223,.097,.106,.046)
  part(g,'#ffbd68',side*.124,-.007,.264,.027)
  part(g,ash,side*.24,-.105,.158,.049)
 }
 part(g,ink,0,-.123,.276,.045,.04,.022,'rock')
 box(g,ink,0,-.223,.172,.147,.041,.05)
 for(let i=-2;i<=2;i++)box(g,bone,i*.069,-.223,.213,.028,.039,.022)
 batchParts(g)
}
/// <summary>Assemble an articulated marching soldier, herald or plumed general.</summary>
export function soldier(parent,rank='guard',disarmed=false){
 const root=group(parent),chest=group(root,0,.87),head=group(chest,0,.805)
 const general=rank==='general',herald=rank==='herald',coat=general?red:herald?'#136e78':steel
 skull(head)
 part(head,coat,0,.205,-.012,.331,.179,.283)
 tube(head,general?gold:ink,0,.163,0,.342,.042,.3)
 part(head,gold,0,.19,.295,.055,.068,.025,'rock')
 if(general)for(let j=-3;j<=3;j++)part(head,red,0,.49-.008*j*j,j*.085,.064,.156,.087)
 const trunk=group(chest)
 tube(trunk,bone,0,.265,0,.063,.36,.058)
 for(let i=0;i<4;i++)part(trunk,bone,0,.22+.097*i,0,.211+.019*i,.041,.144,'ring').rotation.x=Math.PI/2
 box(trunk,bone,0,.37,.131,.03,.189,.024)
 part(trunk,coat,0,.03,0,.24,.125,.162)
 box(trunk,gold,0,.045,.165,.071,.052,.022)
 if(general)part(trunk,red,0,.078,-.151,.405,.557,.079,'skirt').rotation.x=-.18
 batchParts(trunk)
 const legs=[],arms=[]
 for(const side of sides){
  const leg=group(root,side*.122,.85,0),arm=group(chest,side*.31,.538,0)
  legs.push(leg);arms.push(arm)
  tube(leg,bone,0,-.38,0,.046,.35,.046)
  part(leg,ash,0,-.366,0,.077)
  part(leg,ink,0,-.759,.053,.118,.093,.194)
  part(arm,coat,0,0,0,.142,.1,.138)
  tube(arm,bone,0,-.18,0,.043,.178,.043)
  part(arm,ash,0,-.37,0,.067)
  rod(arm,bone,.043,[0,-.37,0],[0,-.502,.253])
  part(arm,bone,0,-.502,.25,.081)
  if(disarmed)continue
  if(herald){
   box(arm,'#ffe6ae',-side*.151,-.41,.29,.161,.228,.014)
   for(const y of [-.63,-.185])tube(arm,log,-side*.151,y,.29,.032,.17,.034).rotation.z=Math.PI/2
  }else if(side===1){
   const blade=sword(arm)
   blade.position.set(0,-.5,.26);blade.rotation.set(.81,0,-.21)
   blade.scale.setScalar(.8)
  }else{
   part(arm,coat,0,-.407,.326,.311,.367,.074)
   part(arm,gold,0,-.407,.4,.284,.339,.026,'ring')
   part(arm,gold,0,-.407,.414,.123,.168,.044,'rock')
  }
 }
 /// <summary>Move opposite arms and legs together. Lift the knee and swing the sword on contact.</summary>
 function pose(t,walk=1,strike=0){
  const beat=Math.sin(t*7.5)*walk
  chest.position.y=.87+.047*Math.abs(beat)
  head.rotation.y=.07*Math.sin(t*3)
  for(let i=0;i<2;i++){
   const step=beat*sides[i]
   legs[i].rotation.x=.563*step
   legs[i].position.y=.85+.085*Math.max(0,step)
   arms[i].rotation.x=herald?-.6:-.12-.43*step-(i?strike*1.36:0)
  }
 }
 return {root,pose}
}
/// <summary>Scatter long bones and a tilted skull before settling into a heap.</summary>
export function remains(parent){
 const pile=group(parent)
 const head=group(pile,0,.275,0)
 skull(head);head.rotation.set(.15,.36,-.55)
 for(let i=0;i<7;i++){
  const a=i*2.4,r=.245+i*.028
  const stick=group(pile,Math.cos(a)*r,.054+i*.014,Math.sin(a)*r)
  stick.rotation.set(0,a*3,Math.PI/2)
  tube(stick,bone,0,0,0,.047,.24,.047)
  for(const side of sides)part(stick,bone,0,side*.235,0,.085,.059,.072)
 }
 batchParts(pile)
 return pile
}
/// <summary>Build a barred stone cell with a lock. A separate door can slide shut during the capture.</summary>
export function prison(parent){
 const g=group(parent),door=group(g)
 for(const side of sides){
  for(const z of [-1,1])box(g,steel,side*1.46,1.46,z,.145,1.46,.143)
  for(let i=-2;i<=2;i++)tube(g,ink,side*1.47,1.39,.337*i,.04,1.39,.04)
 }
 for(let i=-4;i<=4;i++){
  tube(g,ink,.312*i,1.36,-1,.043,1.36,.043)
  tube(door,ink,.312*i,1.36,1,.043,1.36,.043)
 }
 for(let y of [.19,2.54])box(door,steel,0,y,1,.15+1.22,.098,.062)
 box(door,gold,.874,1,1.075,.161,.172,.05)
 part(door,ink,.876,1.04,1.131,.061)
 box(door,ink,.876,.976,1.131,.027,.048,.013)
 box(g,steel,0,2.86,0,1.76,.182,1.31)
 box(g,ink,0,-.13,0,1.69,.15,1.24)
 for(let i=-2;i<=2;i++)box(g,steel,i*.716,3.129,1,.194,.197,.178)
 return {root:g,door}
}
/// <summary>Place a working sawmill, mine entrance or lookout tower beside the marked trail.</summary>
export function workSite(parent,index){
 const g=group(parent),machine=group(g)
 if(index===0){
  for(let i=0;i<6;i++){
   const y=i<3?.28:i<5?.75:1.22,z=(i<3?i-1:i<5?i-3.5:0)*.53
   tube(g,wood,0,y,z,.28,1.58,.28).rotation.z=Math.PI/2
   for(const side of sides)tube(g,'#ffc272',side*1.59,y,z,.214,.024,.214).rotation.z=Math.PI/2
  }
  machine.position.set(0,1.54,0)
  tube(machine,steel,0,0,0,.63,.04,.63).rotation.x=Math.PI/2
  for(let j=0;j<14;j++)part(machine,'#a9bfd7',.62*Math.cos(j*.449),.62*Math.sin(j*.449),0,.096,.108,.059,'rock')
  part(machine,gold,0,0,.064,.112)
  g.userData.run=t=>{machine.rotation.z=t*2.7}
 }else if(index===1){
  part(g,'#797089',0,.91,-.54,2.46,2.4,1.46,'rock')
  box(g,ink,0,1,.74,1.1,1.16,.082)
  for(const side of sides){
   box(g,wood,side*1.12,1.164,.91,.164,1.28,.165)
   box(g,steel,side*.46,.064,1.94,.041,.074,1.14)
   for(let i=0;i<4;i++)part(g,'#aeccde',side*(1.36+.18*i),.24,1.022-.366*i,.37,.35,.46,'rock')
  }
  box(g,log,0,2.33,.965,1.52,.19,.18)
  for(let i=0;i<5;i++)box(g,log,0,.056,1.11+.414*i,.69,.054,.106)
  box(machine,steel,0,.464,0,.566,.233,.43)
  for(const side of sides){
   for(const z of [-.27,.27])tube(machine,ink,side*.461,.2,z,.156,.073,.156).rotation.z=Math.PI/2
   part(machine,'#aebcd2',side*.23,.713,0,.276,.266,.31,'rock')
  }
  g.userData.run=t=>{machine.position.z=1.77+.82*Math.sin(t*1.6)}
 }else{
  for(const side of sides)for(const z of [-.92,.92]){
   tube(g,wood,side*.918,1.95,z,.108,2.02,.108)
   rod(g,log,.076,[side*.918,.26,z],[-side*.918,2.19,z])
  }
  box(g,log,0,2.4,0,1.28,.176,1.28)
  part(g,red,0,4.4,0,2.12,.82,2.12,'cone').rotation.y=.78
  machine.position.set(.48,3.04,1.03)
  tube(g,wood,.48,2.81,1.03,.046,.242,.046)
  tube(machine,gold,0,0,0,.128,.514,.128).rotation.x=1.48
  tube(machine,ink,0,.044,.52,.109,.019,.109).rotation.x=1.48
  g.userData.run=t=>{machine.rotation.y=.86*Math.sin(t*1.2)}
 }
 // Keep animated parts out of the static batch.
 g.remove(machine);batchParts(g);batchParts(machine);g.add(machine)
 return g
}
/// <summary>Leave physical landmarks in the valley once the quest scenes end.</summary>
export function campaignSites(parent,s){
 const w=s.siege
 if(!w||w.captured)return
 const stations=[]
 for(const [i,post] of posts.entries()){
  if(w.posts.length<=i&&post!==trip(s))continue
  const g=group(parent,post.x,surface(post.x,post.z),post.z)
  if(w.posts.length>i){
   const station=workSite(g,i),q=s.pets[w.posts[i]]
   const helper=q.away||s.carry===w.posts[i]?null:pet(g,animals[q.id],q.rare)
   if(helper){
    helper.scale.setScalar(.64)
    helper.position.set(i===1?-.99:-.54,i===2?2.59:0,i===2?.88:1.86)
    helper.rotation.y=i===2?0:2.43
   }
   stations.push({post,g,station,helper})
  }else{
   tube(g,wood,0,1.23,0,.082,1.26,.082)
   part(g,gold,0,2.57,0,.49,.689,.49,'rock')
  }
 }
 if(w.stage==='won'){
  const cell=prison(parent)
  cell.root.position.set(jail.x,0,jail.z)
  soldier(cell.root,'general',true)
 }
 return (t,p)=>{
  for(const {post,g,station,helper} of stations){
   g.visible=Math.hypot(post.x-p.x,post.z-p.z)<65
   if(!g.visible)continue
   station.userData.run(t)
   helper?.userData.pose(t,.16,0)
  }
 }
}
