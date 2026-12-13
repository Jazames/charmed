import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,InstancedBufferAttribute} from './game/vendor/three.module.js'
import {valley,sites,home,route,clear,treeImpact,flightPoint,freePosition} from './game/world.mjs'
import {plantValley,brushFlowers} from './game/landscape.mjs'
import {guide,stop} from './game/cycle.mjs'
import {offRoad,bridges} from './game/paths.mjs'
import {shop} from './game/town.mjs'
import {fresh,upgrade,offer,deliver,favorite,make,animals,foods} from './game/rules.mjs'

const scene=new Scene()
valley(scene)
const {trees}=plantValley(scene,()=>{})

/// <summary>Check the entire curve, including the space between even the fastest frames.</summary>
function checkTrip(from,to){
 const p={x:from.x,z:from.z,face:Math.PI,steps:0}
 stop(p)
 const path=route(p,to)
 assert.ok(path.length,'No route to '+JSON.stringify(to))
 let last=p
 for(const point of path){
  const dx=point.x-last.x,dz=point.z-last.z,n=Math.ceil(Math.hypot(dx,dz)/.04)
  for(let i=1;i<=n;i++){
   const x=last.x+dx*i/n,z=last.z+dz*i/n
   if(!clear(x,z))assert.fail('Curve crosses scenery at '+x+', '+z)
  }
  last=point
 }
 for(let i=0;i<6500;i++){
  const distance=Math.hypot(p.x-to.x,p.z-to.z)
  if(distance<4.1)return
  assert.ok(path.length)
  const dt=[.016,.027,.08][i%3],x=p.x,z=p.z
  guide(p,path,dt,offRoad(x,z),distance)
  assert.ok(Math.hypot(p.x-x,p.z-z)<=11.8*dt+.00001)
  assert.ok(clear(p.x,p.z))
 }
 assert.fail('Guide stalled going to '+JSON.stringify(to))
}

test('guide reaches every encounter and market in both directions, and uses all five bridges',()=>{
 const gate={x:0,z:180}
 for(const to of [...sites,shop]){
  checkTrip(gate,to)
  checkTrip(to,home)
 }
 for(const z of bridges)checkTrip({x:117,z:z-1.7},{x:155,z:z+1.7})
 const path=route(gate,sites[0])
 const headings=path.slice(1).map((point,i)=>Math.round(Math.atan2(point.x-path[i].x,point.z-path[i].z)*50))
 assert.ok(new Set(headings).size>15)
})

test('a front wheel catches the trunk, the rider clears it, and reverse remains available',()=>{
 const tree=trees.find(t=>t.x===12&&t.z===90)
 for(let i=0;i<8;i++){
  const face=Math.PI*i/4,dx=Math.sin(face),dz=Math.cos(face)
  const p={x:tree.x-2*dx,z:tree.z-2*dz,face}
  assert.equal(treeImpact(p,-dx,-dz),null)
  const hit=treeImpact(p,.94*dx,.94*dz)
  assert.ok(hit&&!hit.blocked)
  assert.ok((hit.landing.x-tree.x)*dx+(hit.landing.z-tree.z)*dz>0)
  for(let j=0;j<=50;j++){
   const point=flightPoint(hit,j/50)
   assert.ok(clear(point.x,point.z))
  }
 }
 const oldSave={x:tree.x,z:tree.z}
 assert.ok(freePosition(oldSave)&&clear(oldSave.x,oldSave.z))
 assert.ok(Math.hypot(oldSave.x-tree.x,oldSave.z-tree.z)<2)
})

test('only flowers swept by a moving tire bend, including across a patch boundary',()=>{
 const plants=[{x:22.3,z:1,h:.8},{x:22.3,z:2,h:.8}]
 plants.bend=new InstancedBufferAttribute(new Float32Array(6),3)
 const clusters=new Map([['1/0/false',plants]])
 assert.equal(brushFlowers(clusters,21.8,1,{x:21.8,z:1},4),false)
 assert.ok(brushFlowers(clusters,21.8,1,{x:22.7,z:1},5))
 assert.ok(plants.bend.getX(0)>0)
 assert.equal(plants.bend.getZ(0),5)
 assert.deepEqual([...plants.bend.array.slice(3)],[0,0,0])
})

test('15 forest sites, two town birds, and all 40 lessons remain reachable from every starting shade',()=>{
 assert.equal(sites.filter(a=>a.x< -110&&a.z< -55&&a.z> -250).length,15)
 assert.deepEqual(sites.filter(a=>Math.abs(a.x)<57&&Math.abs(a.z-52)<42).map(a=>a.id),[1,2])
 for(let start=0;start<12;start++){
  const s=fresh()
  s.start=s.color=start
  for(const a of animals){
   assert.ok(make(s,'cloth',favorite(s,a)))
   assert.equal(offer(s,a),false)
   assert.ok(make(s,'food',a.food))
   assert.ok(offer(s,a))
   s.guest.name='Pip'
   assert.equal(deliver(s).length,1)
  }
  assert.equal(s.goal,-1)
 }
 const legacy={...fresh(),bookVersion:1,closet:[2],pets:[{id:0,name:'Pip'}],bag:Array(21).fill(2)}
 upgrade(legacy)
 assert.equal(legacy.bag.length,foods.length)
 assert.ok(legacy.bag.slice(0,21).every(n=>n===2))
 assert.equal(legacy.pets[0].name,'Pip')
 assert.deepEqual(legacy.closet,[2])
})
