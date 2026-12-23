import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,Frustum,Matrix4} from './game/vendor/three.module.js'
import {architecture,courtyard} from './game/castleArt.mjs'
import {bathhouse} from './game/baths.mjs'
import {places,basin,worldPoint,saunaDoor,onFloor,annexes,inSauna,walkHall} from './game/castlePlan.mjs'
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

test('walk from the pool under the falls to the sauna as the water parts',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),building=architecture(scene)
 const bath=building.shells.find(shell=>shell.r===places.bath)
 const animate=bathhouse(bath),p=worldPoint(places.bath,saunaDoor,-3.25)
 const waterfall=bath.g.getObjectByName('Waterfall')
 assert.ok(waterfall)
 camera.position.set(-22,9,-48)
 animate(0,camera,p)
 assert.equal(basin(p),'pool')
 assert.equal(waterfall.children[0].scale.x,1)
 for(let i=0;i<30;i++){
  walkHall(p,-.15,0)
  animate(i/10,camera,p)
  assert.ok(onFloor(p.x,p.z))
  if(i===20)assert.ok(waterfall.children[0].scale.x<.34)
 }
 assert.ok(inSauna(p))
 assert.ok(Math.abs(p.z-annexes[0].door.z)<.01)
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
 assert.equal(walls.find(m=>!m.visible).position.z,-12)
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
