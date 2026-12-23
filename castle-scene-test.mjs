import {sit,seatNear,relax,returnGuest,chairs,sauna,tub,toilet,sittingPose} from './game/seating.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,Frustum,Matrix4,Vector3} from './game/vendor/three.module.js'
import {siegeView} from './game/siegeView.mjs'
import {battlefield} from './game/battle.mjs'
import {architecture,courtyard} from './game/castleArt.mjs'
import {bathhouse} from './game/baths.mjs'
import {places,basin,worldPoint,saunaDoor,onFloor,annexes,inSauna,walkHall,hallRoute} from './game/castlePlan.mjs'
import {fresh,animals,garment,deliver} from './game/rules.mjs'
import {stepResidents} from './game/residents.mjs'
import {createHall} from './game/hall.mjs'
import {createPlayer} from './game/player/player.mjs'
import {companion} from './game/outings.mjs'
import {petLabel} from './game/pictures.mjs'

// Provide only the paint API. The geometry, animation, camera, paths and visibility tests use the real scene.
const brush=new Proxy({},{get:(obj,key)=>obj[key]??(()=>brush)})
globalThis.document={createElement:()=>({getContext:()=>brush})}
globalThis.Path2D=class{}

test('the baths have a dry aisle, a corner waterfall and two independently closing doors',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),building=architecture(scene)
 const bath=building.shells.find(shell=>shell.r===places.bath)
 const animate=bathhouse(bath)
 assert.ok(bath.g.getObjectByName('Waterfall'))
 assert.equal(basin(worldPoint(places.bath,3.35,1.46)),undefined)
 assert.equal(basin(worldPoint(places.bath,-3.56,4.43)),'tub')
 camera.position.set(-22,9,-48)
 for(const [u,name] of [[saunaDoor,'sauna'],[3,'washroom']]){
  const p=worldPoint(places.bath,u,-5.05)
  const door=bath.g.getObjectByName(name+' door')
  for(let i=0;i<34;i++){
   walkHall(p,-.15,0)
   animate(i/10,camera,p)
   assert.ok(onFloor(p.x,p.z))
   assert.equal(basin(p),undefined)
   if(i===11)assert.ok(door.position.x< -1.99)
  }
  assert.ok(Math.abs(door.position.x)<.01)
  assert.equal(inSauna(p),u<0)
  assert.equal(seatNear(p),u<0?sauna:toilet)
 }
 for(const to of annexes){
  let p=worldPoint(places.bath,0,6.5)
  const path=hallRoute(p,to)
  assert.ok(path.length)
  for(const step of path){
   for(let i=0;i<=40;i++)assert.equal(basin({x:p.x+(step.x-p.x)*i/40,z:p.z+(step.z-p.z)*i/40}),undefined)
   p=step
  }
 }
 const aisle=worldPoint(places.bath,3,4)
 for(let i=0;i<95;i++){
  walkHall(aisle,-.15,0)
  assert.equal(basin(aisle),undefined)
 }
 assert.equal(seatNear(aisle),toilet)
})

test('all chairs have a walkable approach and the prince joins only peaceful shared baths after ten seconds',()=>{
 assert.equal(chairs.length,13)
 for(const c of chairs){
  const near={x:c.x-Math.sin(c.face)*.9,z:c.z-Math.cos(c.face)*.9}
  assert.ok(onFloor(near.x,near.z),JSON.stringify(c))
  assert.equal(seatNear(near),c)
 }
 for(const spot of [sauna,tub,toilet,chairs[0]]){
  const session=sit(spot)
  const s={...fresh(),spouse:'leo'}
  relax(session,s,10)
  assert.equal(session.guest,null)
  for(let i=0;i<600;i++){
   relax(session,s,1/60)
   const g=session.guest
   if(g&&g.path.length>1)assert.ok(onFloor(g.x,g.z),JSON.stringify(g))
  }
  if(spot===sauna||spot===tub){
   assert.equal(session.guest.sitting,1)
   let visitor=session.guest
   for(let i=0;i<60;i++)visitor=returnGuest(visitor,.05)
   assert.equal(visitor.sitting,1)
   for(let i=0;i<700&&visitor;i++)visitor=returnGuest(visitor,.05)
   assert.equal(visitor,null)
   assert.ok(Math.hypot(session.guest.x-spot.x,session.guest.z-spot.z)>1)
  }else assert.equal(session.guest,null)
  for(const state of [{},{spouse:'leo',siege:{stage:'prepare'}}]){
   const blocked=sit(spot)
   relax(blocked,state,15)
   assert.equal(blocked.guest,null)
  }
 }
})

test('the seated visitor renders once in swimwear and returns home when the rider stands',()=>{
 const hall=createHall(),s={...fresh(),spouse:'leo'}
 const hero=createPlayer(hall.scene,s,true),renderer={clear(){},render(scene){scene.updateMatrixWorld(true)}}
 hall.sync(s)
 for(const spot of [tub,sauna]){
  const session=sit(spot)
  const p={...places.bath,inside:true,pitch:0,yaw:0,steps:0}
  relax(session,s,10)
  for(let i=0;i<190;i++)relax(session,s,.05)
  hall.draw(renderer,hero,sittingPose(p,session),20,.05,false,1.6,()=>{},()=>{})
  const bather=hall.scene.getObjectByName('Bath visitor')
  assert.equal(bather.visible,true)
  assert.equal(bather.position.x,session.guest.target.x)
  bather.traverseVisible(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
  hall.draw(renderer,hero,p,21,.05,false,1.6,()=>{},()=>{})
  assert.equal(bather.visible,false)
 }
})

test('each bed has one mesh of roses and daffodils and only the near garden wall cuts away',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(54,1.6,.1,90)
 const building=architecture(scene),garden=courtyard(scene)
 const beds=garden.children.filter(m=>m.name==='Roses and daffodils')
 assert.equal(beds.length,4)
 for(const bed of beds){
  assert.ok(bed.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(bed.geometry.index.count/3<6000)
 }
 const walls=scene.children.filter(m=>m.name==='Courtyard wall')
 assert.equal(walls.length,4)
 camera.position.set(0,10,-9)
 camera.lookAt(0,1,-18)
 building.frameRooms(camera,{x:0,z:-18},[],.04)
 assert.equal(walls.filter(m=>!m.visible).length,1)
 const near=walls.find(m=>!m.visible)
 assert.equal(near.position.z,-12)
 camera.position.z=-20
 building.frameRooms(camera,{x:0,z:-18},[],.1)
 assert.ok(near.userData.cover>0&&near.userData.cover<1)
 for(let i=0;i<6;i++)building.frameRooms(camera,{x:0,z:-18},[],.1)
 assert.equal(near.userData.cover,1)
 assert.equal(places.closet.cz,-12)
 assert.equal(places.sewing.cz,-24)
})

test('the castle draws a full roster, furnished closet, courtyard and baths with finite transforms',()=>{
 const hall=createHall(),s={...fresh(),castleCamera:true}
 const hero=createPlayer(hall.scene,s,true)
 s.pets=animals.map(a=>({id:a.id,name:'Pip'}))
 s.closet=Array.from({length:12},(_,i)=>garment(i,i))
 hall.sync(s)
 const counts=[]
 const renderer={
  /// <summary>Skip clearing the nonexistent drawing surface.</summary>
  clear(){},
  /// <summary>Count the geometry reaching the camera after frustum rejection.</summary>
  render(scene,camera){
   scene.updateMatrixWorld(true)
   const frustum=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   let triangles=0,calls=0
   scene.traverseVisible(m=>{
    if(!m.isMesh)return
    assert.ok(m.matrixWorld.elements.every(Number.isFinite))
    if(m.frustumCulled&&!frustum.intersectsObject(m))return
    const geo=m.geometry
    triangles+=(geo.index?.count??geo.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)
    calls++
   })
   counts.push({triangles,calls})
  }
 }
 for(const [x,z] of [[0,4],[-16,-23],[0,-30],[-23,-48],[25,-24]]){
  hall.draw(renderer,hero,{x,z,face:Math.PI,yaw:0,pitch:0,steps:0,inside:true},1,.04,false,1.6,()=>{},()=>{})
 }
 assert.equal(counts.length,5)
 assert.ok(counts.every(r=>r.triangles>0&&r.triangles<420000))
 if(process.env.CASTLE_STATS)console.table(counts)
})

test('near and distant castle pets move, turn and animate on every visible frame',()=>{
 const hall=createHall(),s={...fresh(),castleCamera:true}
 const hero=createPlayer(hall.scene,s,true)
 const p={x:0,z:-19,face:Math.PI,yaw:0,pitch:0,steps:0,inside:true}
 const distances=[4,8,12,12]
 s.pets=[4,35,36,1].map(id=>({id,name:'Pip'}))
 const members=hall.sync(s)
 for(const [i,b] of members.entries()){
  const x=i===3?3:0,z=p.z-distances[i]
  Object.assign(b,{x,z,face:0,flying:i===3,path:[{x:x+2,z}]})
 }
 const renderer={clear:()=>{},render:()=>{}},dt=1/60
 const draw=t=>hall.draw(renderer,hero,p,t,dt,false,1.6,()=>{},()=>{})
 draw(0)
 const poses=members.map(()=>0)
 for(const [i,b] of members.entries()){
  assert.ok(b.model?.visible)
  const data=b.model.userData,pose=data.pose
  data.pose=(...args)=>{poses[i]++;return pose(...args)}
 }
 for(let frame=1;frame<=12;frame++){
  stepResidents(members,p,dt,frame*dt)
  draw(frame*dt)
  for(const [i,b] of members.entries()){
   assert.equal(b.model.position.x,b.x,'pet at '+distances[i]+' units on frame '+frame)
   assert.equal(b.model.position.z,b.z)
   assert.equal(b.model.position.y,.055+b.y)
   assert.equal(b.model.position.x,b.shadow.position.x)
   assert.ok(b.model.rotation.y>0)
   assert.equal(poses[i],frame)
  }
 }
})

test('a resident travels in a wicker basket and both guest names can be displayed on delivery',()=>{
 const scene=new Scene(),s={...fresh(),closet:[0]}
 const hero=createPlayer(scene,s,true)
 const q={id:4,site:4,name:'Bean'}
 s.pets=[q];s.carry=0
 companion(hero,q,s)
 hero.carry({t:1,seat:1})
 const passenger=hero.root.children.at(-1)
 assert.equal(passenger.position.z,-.782)
 assert.ok(hero.frame.getObjectByName('Rear basket'))
 hero.carry({t:2,seat:0})
 assert.equal(passenger.position.z,.443)
 s.guest={id:0,site:0,name:'Maple'}
 s.frontGuest={id:3,site:3,name:'Daisy'}
 deliver(s)
 assert.equal(s.pets.length,3)
 for(const friend of s.pets)assert.ok(petLabel(friend.name).includes(friend.name))
})

test('both field uniforms and the collector appear in the playable valley and leave no combat actors behind',()=>{
 for(const uniform of [4,5]){
  const scene=new Scene(),s={...fresh(),siege:{uniform,recruits:[]},pets:[{id:1},{id:44},{id:40}]}
  const f=battlefield(s,'battle')
  let drawn=false
  const theater=siegeView(s,'battle',f,{scene,draw(){drawn=true}})
  theater.draw({},1.6,.04)
  assert.ok(drawn&&scene.getObjectByName('Royal collector')&&scene.getObjectByName('Field coat'))
  scene.updateMatrixWorld(true)
  scene.traverseVisible(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)))
  theater.dispose()
  assert.equal(scene.children.length,0)
 }
})

import {village,obelisk} from './game/townLife.mjs'
import {meadow,princes,memorial} from './game/town.mjs'
import {clear,setLandmarks} from './game/world.mjs'

test('families run errands, hide during the invasion, and return to honor the pets',()=>{
 const scene=new Scene(),update=village(scene),s=fresh(),p={x:-14,z:42}
 const actors=scene.children[0].children
 const home=princes[0].x
 update(s,p,.1,0)
 assert.equal(actors.filter(a=>a.visible).length,20)
 scene.updateMatrixWorld(true)
 scene.traverseVisible(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)))
 const elder=actors[0],start=elder.position.clone()
 for(let i=1;i<92;i++)update(s,p,.1,i*.1)
 assert.ok(elder.position.distanceTo(start)>2)
 assert.notEqual(princes[0].x,home)
 s.siege={stage:'prepare'};s.spouse='leo'
 update(s,p,.1,10)
 assert.equal(princes[0].x,home)
 assert.ok(actors.filter(a=>a.visible).length<=12)
 assert.equal(actors.filter(a=>a.name==='elder'&&a.visible).length,2)
 s.siege.stage='won'
 setLandmarks(true)
 assert.ok(!clear(meadow.x,meadow.z)&&clear(memorial.x,memorial.z))
 const stone=obelisk(scene,['Fern','Petal'])
 assert.equal(stone.position.x,meadow.x)
 let visited=false
 for(let i=0;i<760&&!visited;i++){
  update(s,p,.1,10+i*.1)
  for(const a of actors){
   if(a.name!=='parent'||a.children[0].rotation.x<.13)continue
   const hand=a.getObjectByName('Right hand').getWorldPosition(new Vector3())
   if(Math.abs(hand.x-meadow.x)<.6&&Math.abs(hand.z-meadow.z-.71)<.1&&hand.y>1)visited=true
  }
 }
 setLandmarks(false)
 assert.ok(visited)
 assert.equal(actors.filter(a=>a.visible).length,20)
})

import {checkSky,validVoyage,cargo,portGate} from './game/voyage.mjs'
import {expedition} from './game/expedition.mjs'
import {spaceport} from './game/spaceView.mjs'

test('two guests unlock the voyage in order, then four launches lead to two safe exits',()=>{
 let s={...fresh(),spouse:'leo',siege:{stage:'won',victoryCount:25},pets:Array.from({length:31},()=>({id:0,name:'Pip'}))}
 const p={inside:true,x:0,z:0}
 let view,choice,savepoint,exit
 const renderer={
  clear(){},
  render(scene,camera){
   scene.updateMatrixWorld(true)
   camera.updateMatrixWorld()
   assert.ok(camera.matrixWorld.elements.every(Number.isFinite))
   scene.traverseVisible(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
   assert.ok(scene.getObjectByName('The jungle planet'))
  }
 }
 const api={
  card:(pic,name,fn)=>({name,fn}),sound(){},
  save(){assert.ok(validVoyage(s));savepoint=JSON.stringify(s)},
  show(id,title,desc,list,back,q,focus,scene){
   view?.theater?.dispose()
   choice=list
   view=scene
   view?.theater?.draw(renderer,1.6,.21,true)
   if(s.voyage.phase==='survey')view.theater.draw(renderer,.7,4.1)
  },
  go(){exit='keep'},slots(){exit='slots'},
  travel(i){s.voyage.trip=i;Object.assign(p,cargo(s),{inside:false})},
  home(){p.inside=true}
 }
 const resume=()=>expedition(s,p,api)
 assert.ok(checkSky(s,false))
 resume().open()
 /// <summary>Follow the first highlighted controller action on every screen.</summary>
 function press(){choice[0].fn()}
 for(const phase of ['discovery','letter','clue']){
  assert.equal(s.voyage.phase,phase);press()
 }
 for(const phase of ['optics','port']){
  assert.equal(s.voyage.phase,phase)
  for(let i=0;i<2;i++){press();resume().pickup()}
  press()
  assert.ok(p.inside&&checkSky(s,false))
  resume().open();press()
  if(phase==='optics')press()
 }
 const town=new Scene()
 spaceport(town,s)
 assert.ok(town.getObjectByName('Bell Town Spaceport'))
 press()
 assert.equal(p.x,portGate.x)
 delete s.voyage.trip
 resume().open()
 for(let i=0;i<4;i++){
  press()
  s=JSON.parse(savepoint)
  assert.ok(s.voyage.flying)
  resume().open()
  assert.equal(view.theater.finished,false)
  for(let k=0;k<105;k++)view.theater.draw(renderer,1.68,.1)
  assert.ok(view.theater.finished)
  view.finish()
 }
 assert.equal(s.voyage.phase,'credits')
 const credits=savepoint
 assert.deepEqual(choice.map(c=>c.name),['Keep playing','Main menu'])
 press()
 assert.equal(exit,'keep')
 assert.equal(JSON.parse(savepoint).voyage.phase,'complete')
 s=JSON.parse(credits);resume().open();choice[1].fn()
 assert.equal(exit,'slots')
 assert.equal(JSON.parse(savepoint).voyage.phase,'complete')
 assert.equal(checkSky(s,true),false)
 assert.equal(s.pets.length,31)
 view.theater.dispose()
})
