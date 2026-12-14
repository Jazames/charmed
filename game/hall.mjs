import * as T from './vendor/three.module.js'
import {group,part,box,tube,rod,batchParts,release,pet} from './art.mjs'
import {animals,colors} from './rules.mjs'
import {turnTo} from './cycle.mjs'
import {ballroom} from './ballroom.mjs'
import {station} from './finery.mjs'

const brass='#e9ae50',ivory='#fff0cb',oak='#914b36',walnut='#502633',plum='#442641',blue='#234765',rose='#ae2855',jade='#197971'
const sides=[-1,1],tau=Math.PI*2
export const rooms=[
 {id:'kitchen',name:'Kitchen',icon:'🥪',x:-6.7,z:-5.65,face:Math.PI},
 {id:'friends',name:'Friends',icon:'🐾',x:0,z:-5.65,face:Math.PI},
 {id:'sewing',name:'Sewing',icon:'🧵',x:6.7,z:-5.65,face:Math.PI},
 {id:'book',name:'Book',icon:'📖',x:-8.15,z:-.85,face:-Math.PI/2},
 {id:'closet',name:'Closet',icon:'👗',x:8.15,z:-.85,face:Math.PI/2},
 {id:'sell',name:'Sell',icon:'🪙',x:-8.15,z:4.55,face:-Math.PI/2},
 {id:'decor',name:'Decorate',icon:'🌷',x:8.15,z:4.55,face:Math.PI/2},
 {id:'exit',name:'Ride out',icon:'🚲',x:0,z:7.58,face:0}
]
/// <summary>Keep the rider on the walkable floor, with an opening in the near wall.</summary>
export function walkHall(p,dx,dz){
 p.x=T.MathUtils.clamp(p.x+dx,-8.7,8.7)
 p.z=T.MathUtils.clamp(p.z+dz,-6.13,Math.abs(p.x)<2.16?7.6:6.6)
}
/// <summary>Give each resident a home in its workroom quadrant, leaving the central aisle clear.</summary>
export function beds(pets){
 const counts=[0,0,0,0]
 return pets.map((q,i)=>{
  const job=q.id%4,n=counts[job]++,row=Math.floor(n/5)
  const x=(job%2?1:-1)*(2.08+1.27*(n%5))
  const z=job>=2?-1.98-1.22*(row%3):.65+1.33*(row%4)
  return {q,x,z,i}
 })
}
/// <summary>Follow the nearest aisle, then cross between the rows of beds at the carpet or the end of a row.</summary>
export function hallRoute(p,room){
 const lane=x=>Math.abs(x)<4.1?0:Math.sign(x)*8.3
 const start=lane(p.x),end=lane(room.x)
 const path=[]
 if(start!==end){
  const cost=z=>Math.abs(z-p.z)+Math.abs(z-room.z)
  const cross=[-.85,-5.65,5.94].sort((a,b)=>cost(a)-cost(b))[0]
  if(Math.abs(p.z-cross)>.14)path.push({x:start,z:p.z},{x:start,z:cross})
  if(Math.abs(room.z-cross)>.14)path.push({x:end,z:cross},{x:end,z:room.z})
 }else if(Math.abs(p.z-room.z)>.14){
  path.push({x:start,z:p.z},{x:end,z:room.z})
 }
 path.push(room)
 return path
}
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
 rect(0,0,22,18,'#8d625e')
 pen.save();pen.rotate(Math.PI/4)
 for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){
  rect(i,j,.991,.991,(i+j)%2?'#ebcba1':'#fff0ce')
  rect(i+.5,j+.5,.146,.146,'#b17c63')
 }
 pen.restore()
 for(const [w,c] of [[3.65,walnut],[3.53,'#e7b05e'],[3.42,'#8d234d'],[3.08,'#ffc681'],[3.015,'#b53055']]){
  rect(0,0,w,18,c);rect(0,-.85,22,w,c)
 }
 for(const side of sides)for(let i=-18;i<=18;i++){
  const d=i*.55
  if(Math.abs(d+.85)>1.83)rect(1.619*side,d,.068,.23,ivory)
  if(Math.abs(d)>1.83)rect(d,-.85+1.619*side,.23,.068,ivory)
 }
 compass(0,-.85,2.12)
 for(const r of rooms){
  const {x,z}=r
  compass(x,z,.66)
 }
 const vignette=pen.createRadialGradient(0,0,4,0,0,13)
 vignette.addColorStop(0,'#47163900');vignette.addColorStop(1,'#47163988')
 rect(0,0,22,18,vignette)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(22,18),new T.MeshStandardMaterial({map,roughness:.72}))
 mesh.rotation.x=-Math.PI/2;scene.add(mesh)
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
/// <summary>Make a distinctive, fully modeled counter for each activity.</summary>
function workshop(parent,r){
 const g=group(parent,r.x+Math.sin(r.face)*1.82,0,r.z+Math.cos(r.face)*1.82)
 g.rotation.y=r.face-Math.PI
 const id=r.id
 const paint={kitchen:rose,sewing:jade,closet:'#775186',book:oak,sell:blue,decor:jade,friends:rose}[id]
 box(g,walnut,0,.57,0,1.8,.57,.55)
 for(const x of [-1.14,0,1.14]){
  box(g,paint,x,.56,.566,.526,.44,.033)
  box(g,brass,x,.56,.61,.39,.279,.022)
  box(g,paint,x,.56,.64,.345,.233,.024)
  part(g,ivory,x,.56,.684,.103,.105,.04,'rock',.75)
 }
 box(g,brass,0,1.138,0,1.908,.075,.648)
 box(g,ivory,0,1.224,0,1.937,.058,.67)
 if(id==='kitchen'){
  box(g,oak,0,2.04,-.23,.89,.73,.43)
  part(g,walnut,0,1.77,.208,.733,.739,.082)
  for(let j=-3;j<=3;j++)part(g,j%2?'#ff8631':'#ffc044',j*.155,1.727,.288,.111,.15+.3*Math.cos(j*.57),.065,'rock',.16*j)
  for(const s of sides)for(let j=0;j<3;j++){
   const x=s*(.98+.31*j)
   part(g,'#dc873c',x,1.455,.26,.171,.166,.379)
   for(let i=-1;i<=1;i++)part(g,ivory,x,1.598,.26+.171*i,.134,.017,.038)
  }
 }else if(id==='book'||id==='closet'){
  for(const s of sides)box(g,oak,s*1.71,2.52,-.21,.098,1.29,.39)
  box(g,oak,0,3.81,-.21,1.88,.105,.47)
  if(id==='book'){
   for(let j=0;j<3;j++){
    const y=1.364+j*.786
    box(g,oak,0,y,-.21,1.68,.049,.386)
    for(let i=0;i<15;i++){
     const h=.253+.055*Math.sin(i*5+j),x=-1.47+i*.209
     box(g,colors[(i+j*3)%12],x,y+h+.06,-.086,.093,h,.218)
     box(g,brass,x,y+.2,.139,.091,.028,.013)
    }
   }
  }else{
   rod(g,brass,.04,[-1.72,3.48,0],[1.72,3.48,0])
   for(let j=-2;j<=2;j++){
    const x=j*.621,c=colors[j+2]
    part(g,brass,x,3.37,0,.107,.14,.08,'ring')
    part(g,c,x,2.95,0,.259,.319,.172)
    part(g,c,x,2.166,0,.338,.592,.25,'skirt')
    tube(g,ivory,x,2.67,0,.191,.058,.178)
   }
  }
 }else if(id==='sewing'){
  tube(g,brass,0,1.76,0,.055,.5,.055)
  part(g,jade,0,2.51,0,.372,.543,.275)
  part(g,jade,0,2.02,0,.586,.529,.426,'skirt')
  tube(g,brass,0,2.317,0,.39,.057,.302)
  for(let s of sides)for(let j=0;j<3;j++){
   const x=s*(.85+.39*j),h=.36+.16*(j%2)
   tube(g,colors[(s+1)*2+j],x,1.29+h,0,.18,h,.18)
   for(let k of [0,2])tube(g,oak,x,1.3+k*h,0,.202,.047,.202)
  }
 }else if(id==='friends'){
  for(let i=0;i<4;i++){
   const work=group(g,(i-1.5)*.85+1.19,1.29,-.5);work.scale.setScalar(1.15)
   station(work,i)
  }
  for(let s of sides){
   box(g,rose,s*1.56,3.13,-.42,.32,1.12,.052)
   part(g,brass,s*1.56,3.32,-.34,.241,.321,.054,'rock')
  }
 }else if(id==='sell'){
  for(let i=-5;i<=5;i++)for(let j=0;j<1+(i*i+3)%7;j++)tube(g,brass,i*.317,1.34+j*.095,.17*Math.sin(i),.151,.045,.151)
  rod(g,walnut,.061,[0,1.31,-.34],[0,2.67,-.34])
  rod(g,brass,.048,[-1,2.53,-.34],[1,2.53,-.34])
  for(let s of sides){
   for(let k of sides)rod(g,brass,.016,[s,2.56,-.34],[s+.3*k,1.99,-.34])
   part(g,brass,s,1.98,-.34,.376,.119,.366)
  }
 }else{
  for(let i=-2;i<=2;i++){
   const x=i*.71
   tube(g,'#d2794b',x,1.53,0,.29,.26,.29)
   for(let j=-1;j<=1;j++){
    part(g,'#548849',x+j*.19,1.926,0,.153,.316,.203,'ball',-.45*j)
    part(g,colors[2+i+(j+1)*3],x+j*.232,2.26-.14*Math.abs(j),0,.17,.179,.17)
   }
  }
 }
 batchParts(g)
 return g
}
/// <summary>Construct the great hall once, then update the residents when the household changes.</summary>
export function createHall(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,90)
 scene.background=new T.Color('#493047')
 const sun=new T.DirectionalLight('#ffe9be',1.93)
 sun.position.set(-4,9,6)
 scene.add(sun,new T.HemisphereLight('#ffffef','#f6b4ac',1.68))
 floor(scene)
 const back=gallery(scene,0,-8.9,0,22,[-6.7,0,6.7])
 const left=gallery(scene,-10.94,0,Math.PI/2,18,[-5,-.85,4.55])
 const right=gallery(scene,10.94,0,-Math.PI/2,18,[-4.55,.85,5])
 const front=group(scene)
 for(let s of sides){
  box(front,blue,s*6.59,.44,8.84,4.42,.43,.144)
  box(front,brass,s*6.59,.91,8.84,4.42,.055,.23)
  tube(front,ivory,s*2.37,1.11,8.48,.214,1.11,.22)
  part(front,brass,s*2.37,2.31,8.48,.31)
  box(front,oak,s*2.61,1.02,7.56,.091,1.01,.937)
  for(let y of [.2,1.73])box(front,brass,s*2.61,y,7.56,.112,.06,.96)
 }
 batchParts(front)
 const cabinets=rooms.filter(r=>r.id!=='exit').map(r=>({r,g:workshop(scene,r)}))
 const pets=group(scene)
 let roster=[],members=[],lastCall=-10,party=null,active=null
 /// <summary>Keep all residents, including regional friends and legacy duplicates, in the hall.</summary>
 function sync(s){
  if(active!==(s.ball||null)){
   party?.end()
   active=s.ball||null
   party=active?ballroom(scene,s):null
   pets.visible=!party
   sun.intensity=party?1.37:1.93
  }
  if(roster.length===s.pets.length&&roster.every((q,i)=>s.pets[i]===q))return
  release(pets);roster=s.pets.slice()
  const mats=group(pets)
  members=beds(roster).map(bed=>{
   const {q,x,z}=bed,m=pet(pets,animals[q.id],q.rare)
   const size=Math.min(.67,1.29/m.userData.height)
   m.scale.setScalar(size);m.rotation.y=x>0?-.81:.81
   part(mats,'#753949',x,.023,z,.63,.032,.56)
   part(mats,['#6aa554','#9765a3','#ca7547','#448d99'][q.id%4],x,.057,z,.573,.04,.497)
   return {...bed,m,next:0}
  })
  batchParts(mats)
 }
 /// <summary>Frame the room as a cutaway, removing only the wall between the camera and the player.</summary>
 function draw(renderer,hero,p,t,dt,menu,aspect,label,onCue){
  const yaw=p.yaw,x=p.x*(party?.49:.69),z=p.z*(party?.39:.59)
  const d=(party?13.38:11.55)+Math.max(0,1.42-aspect)*6
  camera.aspect=aspect;camera.updateProjectionMatrix()
  camera.position.set(x+Math.sin(yaw)*d,(party?6.71:8.9)+p.pitch,z+Math.cos(yaw)*d)
  camera.lookAt(x,1.16,z);camera.updateMatrixWorld()
  back.visible=camera.position.z> -8.7;left.visible=camera.position.x> -10.8;right.visible=camera.position.x<10.8
  for(const {g,r} of cabinets){
   g.visible=!party&&(r.x< -8?left.visible:r.x>8?right.visible:back.visible)
  }
  hero.root.visible=!menu
  hero.frame.visible=false
  hero.root.position.set(p.x,.025,p.z);hero.root.rotation.set(0,p.face,0)
  if(!active?.dancing)hero.animate(t,p,0,0)
  if(party){
   party.draw(hero,p,camera,menu)
   renderer.clear();renderer.render(scene,camera)
   return
  }
  let closest=null
  for(const b of members){
   const {q,m,x,z,i}=b,dx=p.x-x,dz=p.z-z,dist=Math.hypot(dx,dz)
   const phase=t*.85+i*3.7
   const nudge=.57*(1-T.MathUtils.smoothstep(dist,.1,1.05))
   const avoid=Math.atan2(dx,dz)
   b.avoid??=avoid
   b.avoid=turnTo(b.avoid,avoid,1-Math.exp(-dt*8))
   m.position.set(x+.094*Math.sin(phase)-nudge*Math.sin(b.avoid),.075,z+.065*Math.sin(phase*.9)-nudge*Math.cos(b.avoid))
   const attentive=dist<2.7
   const face=attentive?avoid:Math.sin(phase*.31)*.71-Math.sign(x)*.44
   m.rotation.y=turnTo(m.rotation.y,face,1-Math.exp(-dt*5))
   if(t>=b.next){
    m.userData.pose(t+i*1.76,attentive?.8:0,0)
    b.next=t+(dist<4?.04:dist<9?.103:.23)
   }
   if(!menu&&dist<3.8&&(!closest||dist<closest.dist))closest={q,dist,x,z}
  }
  if(closest&&t-lastCall>8){
   onCue('call',closest.q.id,closest.dist,closest.x-p.x,closest.z-p.z);lastCall=t
  }
  label(camera)
  renderer.clear();renderer.render(scene,camera)
 }
 return {scene,sync,draw}
}
