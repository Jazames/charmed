import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from './game/vendor/three.module.js'
import {landscape} from './game/landscape.mjs'
import {valley,home,clear,route} from './game/world.mjs'
import {posts,beginCampaign} from './game/campaign.mjs'
import {surface} from './game/paths.mjs'
import {orders} from './game/orders.mjs'
import {construction,workerPose} from './game/construction.mjs'
import {workerSpots} from './game/worksites.mjs'
import {campaignSites} from './game/regiment.mjs'
import {fresh,animals} from './game/rules.mjs'

test('the passengers jump down, perform their jobs and land at their permanent stations',()=>{
 for(const [index,[x,y,z]] of workerSpots.entries()){
  assert.equal(workerPose(index,0).y,1.36)
  assert.ok(workerPose(index,.94).y>1.4)
  assert.ok(Math.abs(workerPose(index,1.5).y)<1e-6)
  const pose=workerPose(index,11.6)
  assert.ok(Math.hypot(pose.x-x,pose.y-y,pose.z-z)<1e-6)
 }
 assert.equal(workerPose(0,3.5).bite,1)
 assert.equal(workerPose(0,5.4).bite,0)
 assert.equal(workerPose(1,3.5).dig,1)
 assert.equal(workerPose(1,5.4).dig,0)
 assert.ok(workerPose(2,6).y>workerSpots[2][1])
})

test('the badger faces the way it walks when leaving the mine',()=>{
 for(let t=5.2;t<7.43;t+=.05){
  const pose=workerPose(1,t),next=workerPose(1,t+.01)
  if(!pose.stride)continue
  const dx=next.x-pose.x,dz=next.z-pose.z
  assert.ok(dx*Math.sin(pose.facing)+dz*Math.cos(pose.facing)>0,'walking backward at '+t)
 }
})

/// <summary>Keep the real meshes, camera and collisions. Only the canvas textures and GPU are stubbed.</summary>
function testValley(){
 const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>ctx)})
 globalThis.Path2D=class{}
 globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({addEventListener:noop,removeEventListener:noop})}
 const scene=new T.Scene()
 scene.background=new T.Color(0x98b3fd)
 valley(scene)
 return {scene,env:landscape(scene)}
}
/// <summary>Ignore effects and browser-only callbacks.</summary>
function noop(){}

test('build, replay and skip in the real valley, then change flowers and restore the terrain',()=>{
 const {scene,env}=testValley()
 const s={...fresh(),spouse:'amir',pets:animals.map(({id})=>({id,name:'Pip'}))}
 beginCampaign(s)
 s.siege.stage='prepare'
 const legacyHeights=posts.map(a=>surface(a.x,a.z))
 const {timber}=env
 assert.ok(!clear(timber.x,timber.z))
 const renderer={clear:noop,render:noop}
 const parts=[['Untrimmed trees','Trimmed trunks','Kindling','Stump'],['Excavation','Cart track','Tailings and iron'],['Stone terrace','Tower legs','Nest']]
 /// <summary>Update view-dependent foliage and check the camera at each sampled time.</summary>
 function draw(camera,t){
  camera.updateMatrixWorld()
  env.update(camera,t,0,true)
  assert.ok(camera.matrixWorld.elements.every(Number.isFinite))
 }
 for(const [index,post] of posts.entries()){
  const p={x:post.x,z:post.z+3,bike:true}
  s.carry=post.ids[0]
  s.siege.riding=true
  let active,actions,saved
  /// <summary>Observe changes between the movie and the spoken report.</summary>
  function show(id,title,message,list,cancel,q,idx,info){active=info;actions=list}
  /// <summary>Bind the same camera and job progression as the game.</summary>
  function workScene(state,i,effect){return construction(scene,state,i,env,draw,effect)}
  const order=orders(s,p,{show,workScene,card:(pic,name,fn)=>({name,fn}),effect:noop,save:()=>{saved=structuredClone(s)},sound:noop,go:noop})
  order.arrive()
  assert.equal(saved.siege.posts.length,index+1)
  assert.equal(saved.carry,undefined)
  assert.equal(actions[0].name,'Skip')
  let elapsed=0
  const root=scene.children.at(-1)
  for(const target of [0,.94,1.57,3.93,5.96,8.19,11.7]){
   active.theater.draw(renderer,1.67,target-elapsed)
   elapsed=target
   root.updateMatrixWorld(true)
   root.traverse(m=>{if(m.isMesh)assert.ok(m.matrixWorld.elements.every(Number.isFinite),m.name)})
  }
  assert.ok(active.theater.finished)
  active.finish()
  assert.ok(active.line)
  assert.ok(clear(timber.x,timber.z))
  actions.find(a=>a.name==='Watch again').fn()
  active.theater.draw(renderer,1.67,.1)
  assert.equal(active.theater.finished,false)
  actions[0].fn()
  active.theater.dispose()
  assert.ok(clear(p.x,p.z)&&route(p,home).length)
  assert.notEqual(surface(post.x,post.z),legacyHeights[index])
  assert.ok(Math.abs(surface(post.x,post.z)-surface(post.x+3,post.z+1))<.01)
  assert.deepEqual(s.siege.posts,saved.siege.posts)
  const yard=new T.Group()
  campaignSites(yard,saved)(1,p)
  for(const name of parts[index])assert.ok(yard.getObjectByName(name)?.visible,name)
 }
 env.setWorks(0)
 assert.ok(!clear(timber.x,timber.z))
 assert.deepEqual(legacyHeights,posts.map(a=>surface(a.x,a.z)))
 env.setWorks(s.siege.posts.length)
 assert.ok(clear(timber.x,timber.z))
 env.setWorks(0)
})
