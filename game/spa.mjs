import * as T from './vendor/three.module.js'
import {group,box,part,tube,pet,rod,release,batchParts} from './art.mjs'
import {createPlayer} from './player/player.mjs'
import {animals} from './rules.mjs'

const jade='#247b78',pine='#174752',mint='#95d7c0',cream='#fff3d7',rose='#de6484',gold='#efbb52',wood='#854f46'
const sides=[-1,1],tau=Math.PI*2
/// <summary>Decorate the tiled spa with fluted arches, candlelight and potted lilies.</summary>
function salon(scene){
 const g=group(scene)
 box(g,'#f4c9a9',0,2,-2.66,14,6,.1)
 for(let i=-10;i<=10;i++)for(let j=-5;j<=6;j++)box(g,(i+j)%2?'#f7d8ae':'#fff2d5',i*.78,-.068,j*.78,.388,.065,.388)
 for(let i=-22;i<=22;i++)box(g,i%2?jade:'#41988c',i*.44,.62,-2.46,.214,.62,.082)
 for(const y of [.08,1.26,1.36])box(g,gold,0,y,-2.4,12,.04,.083)
 for(let i=-3;i<=3;i++){
  const x=i*2.54
  for(const [z,c,r] of [[-2.42,pine,1.13],[-2.38,gold,1.066],[-2.34,mint,1.017]]){
   part(g,c,x,2.59,z,r,r,.045)
   box(g,c,x,1.995,z,r,.607,.04)
  }
  for(let j=-2;j<=2;j++)box(g,cream,x+.36*j,2.43,-2.275,.014,.94-.08*Math.abs(j),.012)
  part(g,cream,x,2.59,-2.21,.48,.48,.05)
  for(let k=-2;k<=2;k++)part(g,k%2?jade:rose,x+.116*k,2.55,-2.14,.074,.31-.052*Math.abs(k),.04,'ball',-.49*k)
 }
 for(const side of sides){
  const x=side*2.94
  tube(g,pine,x,.39,-.97,.439,.39,.439)
  tube(g,gold,x,.76,-.97,.456,.044,.456)
  for(let j=-3;j<=3;j++){
   part(g,j%2?jade:'#4baf79',x+j*.145,1.2+.23*Math.cos(j),-1,.129,.62,.107,'ball',-j*.31)
   part(g,j%2?cream:rose,x+j*.214,1.68+.32*Math.cos(j),-.92,.12,.183,.138)
  }
  for(let k=0;k<3;k++){
   const u=side*(2.18+.27*k),h=.24+.18*(k%2)
   tube(g,cream,u,h/2,.37,.12,h/2,.12)
   part(g,'#ffae36',u,h+.066,.37,.043,.097,.043)
  }
 }
 batchParts(g)
}
/// <summary>Build one treatment station for each visitor. Moving brushes and rollers stay separate.</summary>
function station(parent,x,animal,height){
 const root=group(parent,x,0,0),sets=Array.from({length:4},()=>group(root))
 const [bath,hair,nails,massage]=sets
 for(const [y,r,h,c] of [[.14,.84,.12,pine],[.52,.93,.38,jade],[.24,.95,.028,gold],[.86,.97,.068,gold],[.9,.93,.042,'#91dedf']])tube(bath,c,0,y,0,r,h,r)
 for(let i=0;i<32;i++){
  const a=tau*i/32
  part(bath,i%2?cream:'#e2fcfd',.777*Math.sin(a),.97+.04*Math.cos(a*5),.777*Math.cos(a),.144,.124,.154)
  if(!(i%2))part(bath,cream,.938*Math.sin(a),.54,.938*Math.cos(a),.047,.165,.041,'rock')
 }
 for(const room of [hair,nails]){
  tube(room,pine,0,.088,0,.566,.084,.566)
  tube(room,gold,0,.414,0,.093,.33,.093)
  box(room,rose,0,.757,0,.542,.105,.416)
  box(room,rose,0,1.11,-.396,.54,.376,.075)
  for(const side of sides)box(room,gold,side*.525,.97,0,.039,.23,.348)
 }
 const level=animal?.97:1.153
 box(nails,wood,0,level-.099,.588,.74,.059,.251)
 box(nails,cream,0,level-.028,.588,.744,.034,.26)
 for(const side of sides)box(nails,wood,side*.61,level/2-.08,.61,.04,level/2-.08,.043)
 for(let j=0;j<3;j++){
  const u=-.618+j*.134
  tube(nails,[rose,jade,'#9b6bbb'][j],u,level+.077,.69,.058,.073,.058)
  tube(nails,gold,u,level+.205,.69,.029,.056,.029)
 }
 box(massage,wood,0,.563,0,.65,.106,1.27)
 box(massage,cream,0,.743,0,.669,.115,1.29)
 box(massage,mint,0,.882,-.47,.68,.041,.78)
 for(const side of sides)for(const end of sides)box(massage,wood,side*.55,.27,end*1.08,.065,.27,.065)
 part(massage,cream,0,.93,.877,.476,.127,.301)
 for(const g of sets)batchParts(g)
 const foam=Array.from({length:21},(_,i)=>part(bath,i%3?'#c4f5f0':'#ffe5f5',0,0,0,.1))
 const comb=group(hair)
 box(comb,rose,0,0,0,.099,.189,.055)
 rod(comb,gold,.039,[0,-.16,0],[0,-.39,0])
 for(let i=-3;i<=3;i++)box(comb,cream,0,i*.041,-.064,.079,.011,.053)
 const polish=group(nails)
 tube(polish,pine,0,.25,0,.047,.107,.047)
 tube(polish,gold,0,.093,0,.013,.081,.013)
 part(polish,rose,0,0,0,.029,.043,.026)
 const roller=group(massage)
 rod(roller,jade,.09,[-.208,0,0],[.208,0,0])
 for(const side of sides)rod(roller,gold,.026,[side*.223,0,0],[0,.224,0])
 tube(roller,wood,0,.302,0,.046,.112,.046)
 /// <summary>Move the tools in short strokes over the visitor.</summary>
 return (stage,u)=>{
  sets.forEach((g,i)=>g.visible=stage===i)
  const wave=Math.sin(tau*u*2)
  if(stage===0)foam.forEach((b,i)=>{
   const a=i*tau/21,v=(u+i*.618)%1
   b.position.set(.84*Math.cos(a),.99+v*1.68,Math.abs(Math.cos(a))<.64?-.59:.64*Math.sin(a))
   b.scale.setScalar((.068+.027*(i%3))*Math.sin(Math.PI*v))
  })
  if(stage===1){
   comb.position.set((animal?.406:.334)-.074*wave,(animal?.86+height*.82:1.961)+.174*wave,animal?.304:.026)
   comb.rotation.set(.1,.97,.52+.26*wave)
  }
  if(stage===2){
   polish.position.set(.207*(u>.5?1:-1)+.026*wave,level+.058+.08*Math.abs(wave),animal?.462:.477)
   polish.rotation.z=-.46
  }
  if(stage===3){
   roller.position.set(0,animal?1.006+height*.82:1.495,(animal?.13:.143)*wave+(animal?-.08:.328))
   roller.rotation.x=.26*wave
  }
 }
}
/// <summary>Four equal shots share a ten-second clock and finish on a still frame until dismissed.</summary>
export function spaShot(seconds){
 const time=Math.max(0,Math.min(10,seconds)),stage=Math.min(3,Math.floor(time/2.5))
 return {time,stage,u:time/2.5-stage}
}
/// <summary>Provide the same spa for solo, combined and drop-off visits.</summary>
export function createSpa(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.06,32)
 scene.background=new T.Color('#ffe3bc')
 const sun=new T.DirectionalLight('#ffeac7',1.76)
 sun.position.set(-4,8,4)
 scene.add(sun,new T.HemisphereLight('#fffaff','#ffddbb',1.75))
 salon(scene)
 const guests=group(scene)
 let session=null
 /// <summary>Dispose models on departure without touching the household or park companion.</summary>
 function leave(){
  if(session)release(guests)
  session=null
 }
 /// <summary>Seat only the guests selected at the spa counter.</summary>
 function begin(s,q,petOnly){
  leave()
  const hero=petOnly?null:createPlayer(guests,{...s,style:'swim'},false)
  const friend=q?pet(guests,animals[q.id],q.rare):null
  const offset=hero&&friend?1.07:0
  if(friend)friend.scale.setScalar(Math.min(.69,1.26/friend.userData.height))
  const tools=[]
  if(hero)tools.push(station(guests,-offset,false,0))
  if(friend)tools.push(station(guests,offset,true,friend.userData.height*friend.scale.x))
  session={hero,friend,offset,tools,start:performance.now()/1000}
 }
 /// <summary>Cut between a bath, styling chair, nail table and massage bed.</summary>
 function draw(renderer,aspect,t,reduced){
  const {hero,friend,offset,tools,start}=session
  const {time,stage,u}=spaShot(t-start)
  const massage=stage===3,bath=stage===0
  for(const tool of tools)tool(stage,u)
  if(hero){
   hero.root.position.set(-offset,massage?1.175:bath?-.319:.022,massage?-1.084:0)
   hero.root.rotation.set(massage?Math.PI/2:0,0,0)
   hero.animate(time,{steps:0},0,0,0,1,null,{seated:!massage,nails:stage===2,massage})
  }
  if(friend){
   friend.position.set(offset,bath?.734:massage?.929:.865,0)
   friend.rotation.y=massage?Math.PI*.27:-.13
   friend.userData.pose(time,.48,0,true)
  }
  const target=[1.03,1.04,1.075,.673][stage]
  const angle=[.083,-.175,.112,.363][stage]+(reduced?0:(u-.5)*.094)
  const d=Math.max([5.05,4.72,4.35,5.27][stage],(offset?6.7:3.88)/aspect)
  camera.aspect=aspect
  camera.position.set(d*Math.sin(angle),target+d*[.31,.19,.365,.77][stage],d*Math.cos(angle))
  camera.lookAt(0,target,0);camera.updateProjectionMatrix()
  renderer.clear();renderer.render(scene,camera)
  const label=document.querySelector('#panel p')
  const name=time===10?'All refreshed!':['Bubble bath',hero&&friend?'Hair & fur styling':hero?'Hair styling':'Grooming',hero&&friend?'Nails & paws':hero?'Manicure':'Paw care','Massage'][stage]
  if(label.textContent!==name)label.textContent=name
  label.style.setProperty('--played',time*10+'%')
 }
 return {begin,draw,leave}
}
