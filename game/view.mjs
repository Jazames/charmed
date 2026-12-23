import {realisticAnimals,selectAnimalStyle} from './animalStyle.mjs'
import {construction} from './construction.mjs'
import {siegeView} from './siegeView.mjs'
import {campaignSites} from './regiment.mjs'
import {buildPlayground} from './playground.mjs'
import {createSpa} from './spa.mjs'
import {turnTo} from './cycle.mjs'
import {surface} from './paths.mjs'
import {landscape} from './landscape.mjs'
import * as T from './vendor/three.module.js'
import {ornament} from './finery.mjs'
import {part,group,pet,tube,release,batchParts} from './art.mjs'
import {ridingPony} from './bikes.mjs'
import {createPlayer} from './player/player.mjs'
import {pearEffects} from './pricklyPear.mjs'
import {tumblePose} from './fall.mjs'
import {sites,valley,setLandmarks,openStretch,occupiedSites,escortPose} from './world.mjs'
import {createHall} from './hall.mjs'
import {rooms,princeSpot,roomAt,annexes,places} from './castlePlan.mjs'
import {residentScale,takesFlight} from './residents.mjs'
import {moments} from './moments.mjs'
import {companion,prince} from './outings.mjs'
import {spaceport} from './spaceView.mjs'
import {hasPort} from './voyage.mjs'
import {village,obelisk} from './townLife.mjs'
import {shops,princes,park,castlePrince,stops,courting,curfew} from './town.mjs'
import {icon,illustrated} from './pictures.mjs'
import {serve} from './snacks.mjs'
import {animals,foods,favorite,colors,teacher,passengers,hasSeat,onBoard} from './rules.mjs'
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:false,powerPreference:'low-power'})
renderer.autoClear=false
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),studio=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,382),portrait=new T.OrthographicCamera(-3,3,3,-3,.1,40)
const sky=new T.Color('#faeeda'),night=new T.Color('#898bdc')
scene.background=sky.clone();scene.fog=new T.FogExp2(new T.Color('#c7dbea'),.0073)
/// <summary>Use soft hemisphere fill and a single warm directional key.</summary>
function light(g){
 let sun=new T.DirectionalLight('#fff0cf',2)
 sun.position.set(-9,12,7);g.add(sun,new T.HemisphereLight('#fffaff','#ffdac5',1.57))
 return sun
}
const sun=light(scene);light(studio)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:50})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(768,768);sun.shadow.normalBias=.018;sun.shadow.bias=-.00026
scene.add(sun.target)
const mills=valley(scene),environment=landscape(scene),showPears=pearEffects(scene)
const playArea=buildPlayground(scene),moment=moments()
export const playInPark=playArea.begin
let spa
/// <summary>Prepare the spa only on the first check-in.</summary>
export function spaDay(s,q,petOnly){
 spa??=createSpa()
 spa.begin(s,q,petOnly)
}
export const brush=environment.brush,plantCells=environment.clusters
// The world pauses in menus. Keep a soft still of it on the GPU and draw the
// animated model at a higher resolution without redrawing the whole valley.
const backdrop=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace})
let quality=1,elapsed=0,frames=0,inStudio=false,backgroundKey=''
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
/// <summary>Recapture the valley after the last texture arrives or the GPU resets.</summary>
function invalidateView(){backgroundKey=''}
T.DefaultLoadingManager.onLoad=invalidateView
renderer.domElement.addEventListener('webglcontextrestored',invalidateView)
/// <summary>Bound raster cost independently of laptop display scaling.</summary>
function resize(){
 let aspect=innerWidth/innerHeight
 camera.aspect=aspect;camera.updateProjectionMatrix()
 const scale=inStudio?Math.min(1.32,1560/innerWidth,960/innerHeight):quality
 renderer.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale),false)
 invalidateView()
 portrait.left=-3*aspect;portrait.right=3*aspect;portrait.updateProjectionMatrix()
}
resize();window.onresize=resize
let runStations
const actors=group(scene),model=group(studio),yard=group(scene),trail=group(scene)
const v=new T.Vector3(),bubbleRoot=document.querySelector('#bubbles')
let hall
const signs=document.getElementById('signs')
const roomSigns=[...rooms,...annexes].map(room=>{
 const button=document.createElement('button')
 button.dataset.room=room.id;button.innerHTML=illustrated(room.icon+' '+room.name)
 signs.append(button)
 return {button,room}
})
/// <summary>Put a clickable name over the resident prince only in a married household.</summary>
function labelPrince(person){
 const index=roomSigns.findIndex(({room})=>room.id==='spouse')
 if(!person){
  if(index!==-1)roomSigns.splice(index,1)[0].button.remove()
  return
 }
 const button=roomSigns[index]?.button||document.createElement('button')
 button.textContent='💍 '+person.name
 if(index===-1){
  button.dataset.room='spouse';signs.append(button)
  roomSigns.push({button,room:{id:'spouse',...princeSpot}})
 }
}
/// <summary>Anchor each clickable sign to the floor in front of its workshop.</summary>
function labelRooms(camera,p,actor){
 const inside=roomAt(p)
 // Keep clickable room signs out of the way of the rider and the action prompts.
 actor.head.localToWorld(v.set(0,.54,0)).project(camera)
 const headX=(v.x+1)*innerWidth/2,headY=(1-v.y)*innerHeight/2
 const clearance=Math.min(54,Math.max(40,innerWidth*.039))
 for(const {room,button} of roomSigns){
  const doorway=!!room.door&&inside!==room
  const point=doorway?room.door:room
  v.set(point.x,room.id==='exit'?.8:room.id==='spouse'?2.61:doorway?2.57:1.87,point.z).project(camera)
  button.classList.toggle('doorway',doorway)
  button.hidden=v.z>1||v.z<0||Math.abs(v.x)>.97||Math.abs(v.y)>.96||Math.hypot(point.x-p.x,point.z-p.z)>12.6||
   room.id==='spouse'&&inside!==places.royal||room===places.royal&&inside===room&&roomSigns.some(s=>s.room.id==='spouse')||
   annexes.includes(room)&&inside!==places.bath||inside&&inside!==room&&room!==places.exit&&room.id!=='spouse'&&!annexes.includes(room)
  if(button.hidden)continue
  const border=button.offsetWidth/2+7
  const left=Math.max(border,Math.min(innerWidth-border,(v.x+1)*innerWidth/2))
  let top=Math.max(innerHeight*.16,Math.min(innerHeight*.862,(1-v.y)*innerHeight/2))
  const horizontal=overhead.hidden?clearance:clearance*3.6
  if(Math.abs(left-headX)<border+horizontal&&top>headY-clearance*1.3&&top<headY+clearance*2.3){
   top=Math.max(innerHeight*.16,headY-clearance*1.3)
  }
  button.style.left=left+'px'
  button.style.top=top+'px'
  button.classList.toggle('near',Math.hypot(room.x-p.x,room.z-p.z)<1.8)
  button.classList.toggle('next',room.id===signs.dataset.next)
 }
}
const wildFrustum=new T.Frustum(),wildProjection=new T.Matrix4(),wildBounds=new T.Sphere()
const entries=sites.map((a,i)=>{
 let b=document.createElement('div');b.className='bubble';bubbleRoot.append(b)
 return {a,b,i,heading:i===0?.7:Math.sin(i*23)*2.4,attention:0,dx:0,dz:0}
})
const townLife=village(scene)
const courtiers=princes.map(person=>{
 const m=prince(scene,person),b=document.createElement('div')
 m.root.position.set(person.x,surface(person.x,person.z),person.z)
 shadow(m.root,.53)
 b.className='bubble courtier';b.textContent='👑 '+person.name;bubbleRoot.append(b)
 return {m,b,person}
})
const markets=shops.map(vendor=>{
 const b=document.createElement('div');b.className='bubble';b.innerHTML=illustrated(vendor.icon+' '+vendor.name)
 bubbleRoot.append(b);return {vendor,b}
})
let spinStart=-10
/// <summary>Turn the fitting model through one complete rotation.</summary>
export function spin(){spinStart=performance.now()/1000}
let reaching=0,hero,royalRider,riders=[],showRider,showPet,start=0,dish
/// <summary>Add a soft-looking contact patch beneath a toy.</summary>
function shadow(g,r){
 let shade=new T.Mesh(new T.PlaneGeometry(r*2,r*3),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 point; void main(){point=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 point; void main(){gl_FragColor=vec4(.09,.036,.1,.55*(1.-smoothstep(.03,.5,length(point))));}'
 }))
 shade.rotation.x=-Math.PI/2;shade.position.y=.022;g.add(shade)
}
const overhead=document.getElementById('overhead')
let groundPet
/// <summary>Project the crown through the same camera that draws the rider, including the ballroom camera.</summary>
function followHead(lens,actor=hero){
 if(overhead.hidden)return
 actor.head.localToWorld(v.set(0,.54,0)).project(lens)
 overhead.style.visibility=v.z>1||v.z<0?'hidden':'visible'
 overhead.style.left='clamp(0px, '+((1+v.x)*50)+'% - var(--half-width), 100% - 2 * var(--half-width))'
 overhead.style.top=Math.max(13,Math.min(87,(1-v.y)*50))+'%'
}
/// <summary>Lower the pet from the princess's hands, then let it watch her from the floor.</summary>
function placePet(spot,inside){
 const {q,walker,start,x,z,fromX,fromZ}=spot
 const friend=pet(actors,animals[q.id],q.rare)
 const held=friend.userData.fit(.59,.81,.38),size=inside?residentScale(q.id,friend):friend.userData.wildScale
 const floor=inside ? .025 : surface(x,z)+.018
 const height=(inside?0:surface(fromX,fromZ))+1.22
 friend.rotation.y=walker.face
 return t=>{
  const u=T.MathUtils.smoothstep(t-start,0,.5)
  friend.position.set(fromX+(x-fromX)*u,height+(floor-height)*u,fromZ+(z-fromZ)*u)
  friend.scale.setScalar(held+(size-held)*u)
  friend.rotation.y=turnTo(friend.rotation.y,Math.atan2(walker.x-x,walker.z-z),.12)
  friend.userData.pose(t,Math.hypot(walker.x-x,walker.z-z)<2?.87:0,0,true)
 }
}
/// <summary>Start the pickup after rebuilding the companion on its new owner.</summary>
export function liftPet(bed){hero.lift?.(bed)}
/// <summary>Apply the flower's animal style and terrain before drawing previews or checking collisions.</summary>
export function restoreWorld(s){
 selectAnimalStyle(s)
 environment.visit(s)
 setLandmarks(s.siege?.stage==='won',hasPort(s))
 environment.setWorks(s.siege?.posts.length||0)
}
/// <summary>Refresh outdoor actors after a wardrobe or roster change.</summary>
export function rebuild(s,p,person,resting){
 restoreWorld(s)
 invalidateView();release(actors);release(yard)
 let residents=[]
 if(p.inside){
  hall??=createHall();residents=hall.sync(s,resting);hall.scene.add(actors);labelPrince(castlePrince(s))
 }else scene.add(actors)
 royalRider=person&&!p.inside?prince(actors,person,true):null
 hero=createPlayer(actors,p.inside&&!s.ball?{...s,castleCamera:true}:s,true,p.inside?null:ridingPony(s));companion(hero,s.pets[s.carry],p.inside?null:s);hero.root.traverse(m=>{if(m.isMesh)m.castShadow=true})
 shadow(hero.root,.49);shadow(hero.frame,hero.horse?.9:.58)
 groundPet=resting?placePet(resting,p.inside):null
 dish=null;reaching=0
 riders=passengers(s).map((q,i)=>{
  const passenger=pet(hero.frame,animals[q.id],q.rare)
  const size=passenger.userData.fit(.76,.95,.43)
  const x=hero.horse?(i?1:-1)*(hero.horse.width+.092):0
  const seat=hero.horse?1.393:T.MathUtils.clamp(1.59-size*passenger.userData.height,.958,1.14)+(i?.154:0)
  const z=hero.horse?-.794:i?.88:-.782,angle=hero.horse?Math.sign(x)*1.64:i?.4:-Math.PI*.86
  passenger.scale.setScalar(size);passenger.rotation.y=angle
  passenger.position.set(x,seat,z)
  if(hero.horse){
   part(hero.frame,'#57312b',x,seat-.15,z,.262,.191,.254)
   part(hero.frame,'#efbb52',x,seat-.049,z,.269,.069,.26)
  }
  part(hero.frame,'#efabb4',x,seat-.018,z,hero.horse?.24:.299,.069,.234)
  return {passenger,seat,x,z,angle,side:i?-1:1}
 })
 const taken=occupiedSites(s)
 for(let e of entries){
  e.adopted=taken.has(e.i)
  if(e.toy&&(e.adopted||e.toy.userData.realisticAnimals!==realisticAnimals||e.rare!==!!s.rare?.includes(e.a.id))){release(e.toy);e.toy.removeFromParent();e.toy=null}
 }
 runStations=p.inside?null:campaignSites(yard,s)
 if(!p.inside)spaceport(yard,s)
 if(!p.inside&&s.siege?.stage==='won')obelisk(yard,s.siege.honors||s.pets.map(q=>q.name))
 const garden=group(yard)
 s.decor.forEach(i=>{
  let x=(i%2?1:-1)*(4+Math.floor(i/2)*2)
  ornament(garden,x,191.5-Math.max(0,Math.abs(x)-8)*.45,colors[i],i)
 })
 batchParts(garden)
 return residents
}
/// <summary>Show a rider or animal on a book or character creation page.</summary>
export function preview(s,q=null){
 release(model);spinStart=-10;showRider=showPet=null;start=performance.now()/1000
 tube(model,'#8e3057',0,-.112,0,1.33,.083,1.05)
 tube(model,'#f5bd66',0,-.196,0,1.36,.024,1.08)
 tube(model,'#ffce77',0,-.044,0,1.39,.025,1.11)
 tube(model,'#fff2d5',0,-.014,0,1.33,.019,1.06)
 for(let i=0;i<16;i++)part(model,'#ffe3a2',Math.sin(i*Math.PI/8)*1.31,-.114,Math.cos(i*Math.PI/8)*1.038,.038,.047,.038,'rock')
 if(q){
  showPet=pet(model,animals[q.id],q.rare)
  showPet.scale.setScalar(showPet.userData.fit(3.31,3.46,1.48))
 }else{showRider=createPlayer(model,s,false);showRider.root.scale.setScalar(1.32)}
}
/// <summary>Project a bubble above a visible friend.</summary>
function label(b,x,y,z){
 v.set(x,y,z).project(camera)
 b.hidden=v.z>1||v.z<0||Math.abs(v.x)>1||Math.abs(v.y)>1
 if(!b.hidden)b.style.transform='translate(-50%,-100%) translate('+Math.round((v.x+1)*innerWidth/2)+'px,'+Math.round((1-v.y)*innerHeight/2)+'px)'
}
/// <summary>Carry the embroidered cape star into the paving, with a slow pulse in the direction of travel.</summary>
function trailStars(){
 const outline=new T.Shape()
 for(let i=0;i<16;i++){
  const angle=i*Math.PI/8,r=i%2?.285:i%4?.61:1
  const point=[r*Math.sin(angle),r*Math.cos(angle)]
  if(!i)outline.moveTo(...point)
  else outline.lineTo(...point)
 }
 outline.closePath()
 const stamp=new T.ExtrudeGeometry(outline,{bevelSegments:1,bevelSize:.047,bevelThickness:.064,depth:.066})
 const stars=new T.InstancedMesh(stamp,new T.MeshPhongMaterial({color:'#ffe285',emissive:'#da8212'}),12)
 stars.frustumCulled=false;stars.count=0;trail.add(stars)
 const stampPose=new T.Object3D()
 stampPose.rotation.x=-Math.PI*.5
 const points=[]
 /// <summary>Anchor the markers to every fourth curve sample as the path advances.</summary>
 function position(path){
  points.length=0
  for(let i=path.length%4;i<Math.min(48,path.length);i+=4){
   const {x,z}=path[i]
   points.push({x,z,y:surface(x,z)+.087,index:path.length-i})
  }
  stars.count=points.length
 }
 /// <summary>Use a traveling swell to point along the path even when stopped.</summary>
 function shimmer(time){
  points.forEach(({x,y,z,index},i)=>{
   const phase=reducedMotion.matches?0:Math.max(0,Math.sin(time*3+index*.61))**4
   stampPose.position.set(x,y+.073*phase,z)
   stampPose.scale.setScalar(.228+phase*.095)
   stampPose.updateMatrix();stars.setMatrixAt(i,stampPose.matrix)
  })
  stars.instanceMatrix.needsUpdate=true
 }
 return {position,shimmer}
}
const markers=trailStars()
export const pathDots=markers.position
/// <summary>Balance the plate on both gloves and arc the snack to the moving beak or muzzle.</summary>
function offerDish(target){
 const id=target.a.food
 if(dish?.id!==id){
  dish?.plate.removeFromParent()
  dish={id,...serve(hero.root,id)}
 }
 const {plate,food}=dish
 plate.visible=true
 hero.palms[0].getWorldPosition(plate.position)
 hero.palms[1].getWorldPosition(v)
 hero.root.worldToLocal(plate.position.lerp(v,.5))
 plate.position.y+=.063
 plate.position.z+=.032
 const amount=T.MathUtils.smoothstep(reaching,.49,.86)
 plate.scale.setScalar(amount)
 const gift=target.gift||0
 const travel=T.MathUtils.smoothstep(gift,.06,.67)
 food.position.set(0,.025,0)
 if(travel>0&&amount>0){
  target.toy.localToWorld(v.copy(target.toy.userData.mouth))
  plate.worldToLocal(v)
  food.position.lerp(v,travel)
  food.position.y+=.19*Math.sin(Math.PI*travel)
 }
 food.scale.setScalar(1-T.MathUtils.smoothstep(gift,.38,.69))
}
let viewYaw=0,viewFace=0,viewPitch=0,closeup=0,framing=false,focusX=0,focusZ=0
/// <summary>Leave the frame in world space on foot, and bring it to the rider before she steps on.</summary>
function parkBike(p,transfer,seat,y){
 const frame=hero.frame,spot=transfer?.beside||p.park
 if(!spot||seat===1){
  frame.position.set(0,0,0);frame.rotation.set(0,0,0);frame.scale.setScalar(1);return
 }
 let {x,z,face}=spot,scale=1
 if(transfer?.rising&&transfer.time<.17){
  const from=transfer.parked,u=T.MathUtils.smoothstep(transfer.time,0,.17)
  const close=Math.hypot(from.x-x,from.z-z)<3
  if(close&&openStretch(from,spot)){
   x+=(from.x-x)*(1-u);z+=(from.z-z)*(1-u);face=turnTo(from.face,face,u)
  }else{
   scale=.08+.92*u
   // Recall the bike beside the rider when a trunk separates them.
   if(!close){
    x-=Math.sin(face)*2*(1-u);z-=Math.cos(face)*2*(1-u)
   }
  }
 }
 const dx=x-p.x,dz=z-p.z,c=Math.cos(viewFace),s=Math.sin(viewFace)
 const spare=1-T.MathUtils.smoothstep(seat,.1,.79)
 const roll=1-T.MathUtils.smoothstep(seat,0,.53)
 frame.position.set((dx*c-dz*s)*spare,(surface(x,z)-y)*spare,(dx*s+dz*c)*roll)
 frame.rotation.set(0,turnTo(0,face-viewFace,spare),hero.horse?0:-.116*spare,'YXZ')
 frame.scale.setScalar(scale)
}
/// <summary>Jump down from the parked basket and follow the rider into the hall.</summary>
function escort(p,c,t,{passenger,seat,x,z,side,angle}){
 const start=(c.riding?.71:0)+(side<0?.13:0)
 const hop=T.MathUtils.smoothstep(c.time,start,start+.61)
 const trail=T.MathUtils.smoothstep(c.time,start+.5,start+1.25)
 const frame=hero.frame
 v.set(x,seat,z)
 frame.localToWorld(v)
 v.x+=(side*.86-v.x)*hop
 v.z+=(p.z-.55-v.z)*hop
 v.y+=(.064-v.y)*hop+(reducedMotion.matches?0:Math.sin(Math.PI*hop)*.68)
 passenger.position.copy(frame.worldToLocal(v))
 passenger.rotation.y=turnTo(angle,-.27*side,hop)
 passenger.rotation.z=.116*hop
 passenger.userData.pose(t,.35,trail>0?1:0,hop<.4)
}
/// <summary>Animate nearby friends, pedaling, sky and menu dioramas.</summary>
export function draw(s,p,menu,target,progress,dt,onCue,transfer,tumble,crossing,table,interaction,guidePrince){
 let t=performance.now()/1000
 if(!!s.lightMode===renderer.shadowMap.enabled){
  renderer.shadowMap.enabled=!s.lightMode
  quality=s.lightMode?.64:.92;resize()
  scene.traverse(m=>{if(m.receiveShadow)m.material.needsUpdate=true})
 }
 const atPark=menu==='park'||menu==='parkRide'
 if(!atPark)playArea.leave()
 if(menu!=='spaDay')spa?.leave()
 if(!interaction)moment.leave()
 const previewing=!!menu&&!atPark&&!interaction
 if(inStudio!==previewing){
  inStudio=previewing;resize();frames=elapsed=0
 }
 if(!previewing){elapsed+=dt;frames++}
 if(elapsed>1.6){
  if(frames/elapsed<26&&quality>.71){quality-=.12;resize()}
  elapsed=frames=0
 }
 signs.hidden=!!menu||!p.inside||!!s.ball
 if(menu||!s.ball)document.getElementById('chatter').hidden=true
 if(interaction){
  bubbleRoot.hidden=true;framing=false
  if(interaction.theater){
   moment.leave()
   interaction.theater.draw(renderer,camera.aspect,dt,interaction.voice?.speaking)
   return
  }
  const world=p.inside?hall.scene:scene
  const lens=moment.frame(world,camera.aspect,s,p,interaction,t,reducedMotion.matches)
  actors.visible=false
  if(p.inside){
   hall.focus(lens,moment.point)
   renderer.clear();renderer.render(world,lens)
  }else{
   playArea.equipment.visible=Math.hypot(p.x-park.x,p.z-park.z)<80
   drawBackdrop(lens,t,s,moment.point)
  }
  actors.visible=true
  return
 }
 if(table){
  bubbleRoot.hidden=true
  table.draw(renderer,t,reducedMotion.matches)
  return
 }
 if(menu==='spaDay'){
  bubbleRoot.hidden=true
  spa.draw(renderer,camera.aspect,t,reducedMotion.matches)
  return
 }
 if(atPark){
  bubbleRoot.hidden=true;framing=false
  playArea.equipment.visible=true
  playArea.frame(camera,t,reducedMotion.matches)
  drawBackdrop(camera,t,s,park)
  return
 }
 playArea.equipment.visible=Math.hypot(p.x-park.x,p.z-park.z)<80
 const key=(p.inside?'hall':menu==='slots'||menu==='create'?'title':'pause')+(s.lightMode?'lite':'full')
 if(!menu||backgroundKey!==key){
  if(!menu)groundPet?.(t)
  if(menu){
   const ratio=Math.min(.66,900/innerWidth,540/innerHeight)
   backdrop.setSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio))
   renderer.setRenderTarget(backdrop)
  }
  const fall=tumble?tumblePose(tumble,reducedMotion.matches):null
  if(fall)p={...p,x:fall.x,z:fall.z,yaw:p.yaw+fall.pan,park:fall.bike??p.park,steps:p.steps+(fall.spin||0)}
  if(p.inside){
   bubbleRoot.hidden=true;framing=false
   hall.draw(renderer,hero,p,t,dt,menu,camera.aspect,(cam,actor)=>{
    if(!s.ball&&!menu)labelRooms(cam,p,actor)
    if(!menu)followHead(cam,actor)
   },onCue)
  }else drawValley(s,p,menu,target,progress,dt,onCue,transfer,t,fall,crossing,guidePrince)
  if(menu){
   renderer.setRenderTarget(null)
   studio.background=backdrop.texture
   backgroundKey=key
  }
 }
 if(menu)drawPreview(menu,t)
}
/// <summary>Use the real street, park or shop as the backdrop and avoid duplicate actors.</summary>
function drawBackdrop(lens,t,s,center,work=false){
 environment.update(lens,t,0,s.lightMode);mills(t,lens)
 sun.position.set(center.x-11,18,center.z+8);sun.target.position.set(center.x,0,center.z)
 const hide=[actors,trail,work&&yard,...courtiers.map(c=>c.m.root),...entries.map(e=>e.toy)].filter(g=>g?.visible)
 for(const item of hide)item.visible=false
 renderer.clear();renderer.render(scene,lens)
 for(const item of hide)item.visible=true
}
/// <summary>Place battle actors in the playable valley and render the actual town behind them.</summary>
export function fieldScene(s,field){
 townLife(s,field.rider,0,0)
 return siegeView(s,field.kind,field,{scene,draw:(lens,t)=>drawBackdrop(lens,t,s,field.rider)})
}
/// <summary>Film an operation in the current valley, replacing the marker with the works as they rise.</summary>
export function workScene(s,index,effect){
 return construction(scene,s,index,environment,(lens,t,state,post)=>drawBackdrop(lens,t,state,post,true),effect)
}
/// <summary>Frame the valley and pose only nearby actors for the current view.</summary>
function drawValley(s,p,menu,target,progress,dt,onCue,transfer,t,fall,crossing,guidePrince){
 let dusk=(1-Math.cos(s.time*Math.PI/540))/2
 if(curfew(s))dusk=Math.min(1,dusk+.48*(1-T.MathUtils.smoothstep(Math.hypot(p.x,p.z-50),58,108)))
 scene.background.copy(sky).lerp(night,dusk);scene.fog.color.set('#c7dbea').lerp(night,dusk);sun.intensity=2-dusk*1.23
 let title=menu==='slots'||menu==='create'
 let y=surface(p.x,p.z)
 const seat=fall?.seat??transfer?.seat??Number(p.bike),mounted=T.MathUtils.smoothstep(seat,0,1)
 const blend=framing?1-Math.exp(-dt*(target||transfer?5.7:10)):1
 viewYaw=turnTo(viewYaw,p.yaw,blend)
 viewPitch+=((target?0:p.pitch)-viewPitch)*blend
 viewFace=turnTo(viewFace,p.face,framing?1-Math.exp(-dt*(target?6:19)):1)
 closeup+=(Number(!!target)-closeup)*blend
 focusX+=((target?(target.a.x+target.dx-p.x)*.46:0)-focusX)*blend
 focusZ+=((target?(target.a.z+target.dz-p.z)*.46:0)-focusZ)*blend
 framing=!title
 if(title){camera.position.set(-10,3,162);camera.lookAt(6,10,195)}
 else if(crossing){
  camera.position.set(-4.15,2.43,185.85)
  camera.lookAt(.45,1.3,p.z)
  viewFace=p.face;framing=false
 }else{
  const spread=Math.hypot(focusX,focusZ)
  const liftSeat=hero.horse?.62*mounted:0
  const dir=viewYaw,dist=5.35-2.97*(fall?.close||0)+.5*mounted+liftSeat*2.1-.7*closeup+Math.max(0,spread-1)*1.34,offset=1.23*mounted
  const x=p.x+focusX+Math.sin(dir)*dist+offset*Math.cos(dir),z=p.z+focusZ+Math.cos(dir)*dist-offset*Math.sin(dir)
  const lift=fall?fall.height*.76-fall.crouch*.41-fall.prone*.34:0
  const cameraY=Math.max(surface(x,z)+1.12,y+2.34+liftSeat-.5*closeup+viewPitch+lift+(fall?.prone||0)*2.42)
  camera.position.set(x,cameraY,z)
  camera.lookAt(p.x+focusX-.33*mounted*Math.cos(dir),y+1.67+liftSeat-.63*closeup+lift-(fall?.prone||0)*.71,p.z+focusZ+.33*mounted*Math.sin(dir))
 }
 camera.fov+=(54+Math.min(6,Math.max(0,p.speed||0)*.62)-camera.fov)*blend;camera.updateProjectionMatrix()
 sun.position.set(p.x-11,y+16,p.z+8);sun.target.position.set(p.x,y,p.z)
 environment.update(camera,t,dusk,s.lightMode);mills(t,camera)
 camera.updateMatrixWorld()
 trail.visible=!menu&&s.assist!==false&&!target&&!fall&&!crossing
 if(trail.visible)markers.shimmer(t)
 hero.root.visible=!menu
 hero.root.position.set(p.x,y+.016,p.z);hero.root.rotation.y=viewFace
 hero.root.rotation.order='YXZ'
 let slope=surface(p.x+Math.sin(p.face)*.68,p.z+Math.cos(p.face)*.68)-surface(p.x-Math.sin(p.face)*.68,p.z-Math.cos(p.face)*.68)
 hero.root.rotation.x=fall?0:-mounted*Math.atan(slope/1.36)
 hero.root.rotation.z=p.bike?(p.lean||0)*(hero.horse?.31:1):0
 const serving=target&&!menu&&!target.miss&&(hasSeat(s)||target.gift)
 reaching+=((serving?progress:0)-reaching)*(1-Math.exp(-dt*8))
 const whistle=target&&!target.escape&&progress<.11?T.MathUtils.smoothstep(target.time,-.17,-.063)*(1-T.MathUtils.smoothstep(target.time,.03,.2)):0
 parkBike(p,transfer,fall?0:seat,y)
 if(fall&&!hero.horse){
  hero.frame.rotation.x=fall.pitch
  hero.frame.position.y+=Math.sin(fall.pitch)*.68
 }
 hero.carry?.({seat,t,hide:!!fall||!!serving})
 hero.animate(t,p,hero.carry&&!serving&&!fall?1-seat:reaching,seat,whistle,transfer?.beside.side,fall)
 showPears(hero,fall)
 if(!menu){
  if(fall||crossing||transfer)overhead.style.visibility='hidden'
  else followHead(camera)
 }
 if(dish)dish.plate.visible=false
 for(const rider of riders){
  if(crossing&&!crossing.out)escort(p,crossing,t,rider)
  else rider.passenger.userData.pose(t+rider.side*.31,.26,0,true)
 }
 runStations?.(t,p)
 yard.visible=!title&&(!!s.siege||Math.hypot(p.x,p.z-185)<(s.lightMode?28:54))
 bubbleRoot.hidden=!!menu||!!fall||!!crossing
 if(royalRider){
  royalRider.root.visible=!!guidePrince
  if(guidePrince){
   const solo=s.escort?.ride?.solo
   const pose=solo||escortPose(p,viewFace,transfer?.beside||p.park,mounted)
   const {x,z,face,side=1}=pose,riding=solo?1:mounted
   royalRider.root.position.set(x,surface(x,z)+.02,z)
   royalRider.root.rotation.set(solo?0:hero.root.rotation.x,face,solo?.lean||0,'YXZ')
   royalRider.frame.position.x=(1-riding)*side*.87
   royalRider.crown.position.set(0,2.114-.08*riding,-.048+.258*riding)
   royalRider.animate(t,solo||(seat?p:{steps:0}),0,solo?1:seat,0,side)
  }
 }
 townLife(s,p,menu?0:dt,t,guidePrince)
 const spouse=castlePrince(s)
 for(const {m,b,person} of courtiers){
  b.hidden=true
  const dist=Math.hypot(p.x-person.x,p.z-person.z)
  m.root.visible=courting(s)&&person!==stops[s.siege?.captured?.spouse]&&person!==spouse&&person!==guidePrince&&dist<48
  if(!m.root.visible)continue
  m.root.position.set(person.x,surface(person.x,person.z),person.z)
  m.root.rotation.y=dist<5?Math.atan2(p.x-person.x,p.z-person.z):person.face
  m.animate(t,person,dist<5?.36:0,0)
  if(!menu&&!target&&dist<22)label(b,person.x,m.root.position.y+2.55,person.z)
 }
 for(const {vendor,b} of markets){
  b.hidden=true
  if(!menu&&!target&&Math.hypot(vendor.x-p.x,vendor.z-p.z)<32)label(b,vendor.x,3.66,vendor.z-2.2)
 }
 wildFrustum.setFromProjectionMatrix(wildProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(let e of entries){
  let {a,b}=e,dist=Math.hypot(p.x-a.x,p.z-a.z)
  if(e.adopted||dist>(s.lightMode?55:86)||title||(onBoard(s,e.i)&&e!==target)){b.hidden=true;if(e.toy)e.toy.visible=false;continue}
  if(!e.toy){
   e.rare=!!s.rare?.includes(a.id);e.toy=pet(scene,a,e.rare);e.toy.traverse(m=>{if(m.isMesh)m.castShadow=true});shadow(e.toy,.69)
  }
  let m=e.toy,called=e===target
  const scale=m.userData.wildScale
  let idleAngle=e.i===0?.7:Math.sin(e.i*23)*2.4
  let angle=idleAngle+.18*Math.sin(t*.56+e.i)
  let stride=0,flight=0
  if(e.escape){
   const {time,angle:away}=e.escape
   angle=time<1.48?away:away+Math.PI
   stride=1.54*T.MathUtils.smoothstep(time,.06,.35)*(1-T.MathUtils.smoothstep(time,1.09,1.34))
   if(takesFlight(a.id,e.escape.distance))flight=stride/1.54
  }else if(called){
   angle=Math.atan2(p.x-e.meeting.x,p.z-e.meeting.z)
   const length=Math.hypot(e.meeting.x-e.from.x,e.meeting.z-e.from.z)
   stride=Math.min(1,progress*14,(1-progress)*12,length)
   if(takesFlight(a.id,length)){
    flight=stride
    stride+=.6*flight
   }
   e.returnDistance=0
  }else{
   let offset=Math.hypot(e.dx,e.dz)
   if(offset>.001){
    e.returnDistance=Math.max(offset,e.returnDistance||0)
    angle=Math.atan2(-e.dx,-e.dz)
    let step=Math.min(1,dt*1.82/offset)
    e.dx*=1-step;e.dz*=1-step;stride=Math.min(1,offset*4)
    if(takesFlight(a.id,e.returnDistance)){
     flight=Math.min(1,(e.returnDistance-offset)*1.6,offset*1.6)
     stride+=.6*flight
    }
   }else e.returnDistance=0
  }
  e.attention+=((called||stride?1:0)-e.attention)*(1-Math.exp(-dt*7))
  let diff=angle-e.heading
  e.heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*(e.escape?14:6)))
  m.rotation.y=e.heading;m.scale.setScalar(scale)
  m.position.set(a.x+e.dx,.018+.66*flight+surface(a.x+e.dx,a.z+e.dz),a.z+e.dz)
  // Keep nearby sound cues active behind the camera and animate every visible animal each frame.
  wildBounds.center.copy(m.position)
  wildBounds.radius=scale*Math.max(m.userData.height,m.userData.span)
  if(called||dist<12||wildFrustum.intersectsSphere(wildBounds)){
   const bite=called&&e.gift?Math.sin(Math.PI*T.MathUtils.smoothstep(e.gift,.4,.92)*2)**2:0
   let cue=m.userData.pose(t+e.i*2.734,e.attention,stride,false,bite)
   if(called&&!menu&&!e.replied&&(progress>=.045||e.escape)){
    e.replied=true;cue='hello'
   }else if(!target&&!menu&&dist<10&&t>=(e.callAt||0)){
    cue='call';e.callAt=t+8+e.i%6
   }
   if(cue&&(cue==='hello'||e.lastCue!==cue)&&!menu&&dist<12&&(!target||called))onCue?.(cue,a.id,Math.hypot(p.x-m.position.x,p.z-m.position.z),m.position.x-p.x,m.position.z-p.z)
   e.lastCue=cue
  }
  m.visible=true
  if(called&&serving&&reaching>.49)offerDish(e)
  if(!menu&&dist<23&&(!target||target===e)){
   label(b,m.position.x,m.position.y+scale*m.userData.height+.26,m.position.z)
   const happy=called&&e.gift>=.6
   b.classList.toggle('happy',happy)
   const miss=(called||e.escape)&&e.miss
   const showColor=miss?miss==='color':Math.floor(t/2)%2||(!s.bag[a.food]&&teacher(s,'food',a.food))
   let html=happy?illustrated('💕'):showColor?'<i style="background:'+colors[favorite(s,a)]+'"></i>':icon(foods[a.food])
   if(e.html!==html){e.html=html;b.innerHTML=html}
  }else b.hidden=true
 }
 renderer.clear();renderer.render(scene,camera)
}
/// <summary>Keep menu animation independent of the paused outdoor simulation.</summary>
function drawPreview(menu,t){
  model.visible=menu!=='library'
  const settle=reducedMotion.matches?1:T.MathUtils.smoothstep(t-start,0,.28)
  model.scale.setScalar(.968+.032*settle)
  model.position.set(-1.58*camera.aspect,-1.93-.09*(1-settle),0)
  let u=Math.min(1,(t-spinStart)/3.2)
  model.rotation.y=Math.sin(t*.83)*.21+Math.PI*2*u*u*(3-2*u)
  portrait.position.set(0,2,10);portrait.lookAt(0,0,0)
  if(showPet){
   // Keep the face in view on the page. The full idle routine plays in the valley.
   const attention=menu==='book'||menu==='learn'||menu==='settings'?.68:0
   showPet.userData.pose(t,attention,0,false)
   showPet.rotation.y=menu==='book'||menu==='settings'?-.36:0
  }
  showRider?.animate(t,{steps:0})
  renderer.clear();renderer.render(studio,portrait)
}
export {entries}
