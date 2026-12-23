import {restoreJournal,volumes,observe,visit,region} from './game/journal.mjs'
import {mapBounds} from './game/library.mjs'
import {onFloor,places,worldPoint,annexes,entrance,restoreHall,portals,roomAt,basin,inSauna} from './game/castlePlan.mjs'
import {berths,bowls,stepResidents,profile,residentScale,takesFlight} from './game/residents.mjs'
import {showcase} from './game/clothing/wardrobe.mjs'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {posts} from './game/campaign.mjs'
import {jail} from './game/regiment.mjs'
import assert from 'node:assert/strict'
import {pet} from './game/wildlife.mjs'
import {reply} from './game/animal-voices.mjs'
import {Scene,InstancedBufferAttribute} from './game/vendor/three.module.js'
import {animalTrip,escortPrince,rideTogether,rideWithPrince,outingGift,escortPose,valley,sites,home,route,clear,feedingSpot,treeImpact,flightPoint,freePosition,inGate,destination,prepareGoal,lessonHint,occupiedSites,ridingPartners,lunchPartner} from './game/world.mjs'
import {cactusGrove} from './game/pricklyPear.mjs'
import {plantValley,brushFlowers} from './game/landscape.mjs'
import {southernHabitat,firstHerb,sandstones} from './game/habitats.mjs'
import {colorFilter,friendGroups} from './game/carousel.mjs'
import {commandHistory,controller} from './game/controls.mjs'
import {cycle,guide,stop} from './game/cycle.mjs'
import {launch,tumblePose,advanceFall,standUp} from './game/fall.mjs'
import {pools} from './game/pools.mjs'
import {social} from './game/social.mjs'
import {nameVoice} from './game/names.mjs'
import {invitations,guestName,guestNames,nearestGuest,guestPosition,greet,minimumGuests,canHost,contribution,candidates,restoreBall} from './game/ball.mjs'
import {offRoad,bridges,inWater,road} from './game/paths.mjs'
import {shop,bikeShop,shops,stops,rides,nearbyRide,castlePrince,buildings,parkTrees} from './game/town.mjs'
import {slidePoint} from './game/playground.mjs'
import {spaShot} from './game/spa.mjs'
import {newBoard,legalMoves,endJumps,advanceBoard,boardResult,petTurn,squareName} from './game/board.mjs'
import {saddle} from './game/saddle.mjs'
import {city,basket,mountain,electric,hybrid,bikeFor,rideFor,selectRide,ridingPony,ponyId,companionSeat,price,purchase,validGarage} from './game/bikes.mjs'
import {petNames,nameChoices,chooseName,icon} from './game/pictures.mjs'
import {selectAnimalStyle} from './game/animalStyle.mjs'
import {trailLesson,castleLesson} from './game/tutorial.mjs'
import {rooms,beds,walkHall,hallRoute,visitPrince,princeSpot} from './game/hall.mjs'
import {fresh,garment,ready,teacher,goods,word,homeSite,upgrade,offer,deliver,favorite,make,animals,foods,tick} from './game/rules.mjs'

test('closet defaults to the quest, toggles mixed colors and isolates one from All',()=>{
 const colors=colorFilter(4,2)
 assert.deepEqual(colors.order,[0,1,-1,2,3])
 const visible=()=>[0,1,2,3].filter(color=>colors.has(color))
 assert.deepEqual(visible(),[2])
 colors.toggle(1)
 assert.deepEqual(visible(),[1,2])
 colors.toggle(2)
 assert.deepEqual(visible(),[1])
 colors.toggle(1)
 assert.deepEqual(visible(),[])
 colors.toggle(-1)
 assert.equal(colors.has(-1),true)
 colors.toggle(3)
 assert.deepEqual(visible(),[3])
 assert.equal(colorFilter(4,null).has(-1),true)
 assert.equal(colorFilter(4,0).has(-1),false)
})
test('a carried helper is selected on the right page of ballroom invitations',()=>{
 const s={...fresh(),pets:Array.from({length:18},(_,id)=>({id,name:petNames[id]}))}
 let chosen
 const ui={card:(pic,name,fn)=>({fn}),closeCard:()=>({}),
  show:(id,title,text,list,back,q,index)=>{chosen=list[index]}}
 s.carry=16
 invitations(s,ui,'ball')
 assert.equal(chosen.friend,s.pets[16])
 s.carry=17
 invitations(s,ui,'ball')
 chosen.fn()
 assert.equal(chosen.friend,s.pets[17])
})
test('prompt labels follow the last five commands and hold their early tie',()=>{
 const history=commandHistory()
 const pad=()=>history.record(true),keys=()=>history.record(false)
 assert.deepEqual([pad(),keys(),pad(),pad(),pad()],[true,true,true,true,true])
 assert.equal(keys(),true)
 assert.equal(keys(),true)
 assert.equal(keys(),false)
 assert.equal(pad(),false)
 assert.equal(pad(),false)
 assert.equal(pad(),true)
 history.reset()
 assert.equal(keys(),false)
})
test('one held stick or pedal counts once even when menu navigation repeats',()=>{
 let commands=0
 const buttons=Array.from({length:16},()=>({pressed:false}))
 const axes=[0,0,0,0],inputs=[]
 const pad=controller(()=>[{axes,buttons}],key=>inputs.push(key),()=>{},()=>commands++)
 pad.poll(0)
 axes[0]=1
 for(let t=1;t<1000;t+=20)pad.poll(t)
 assert.ok(inputs.length>1)
 assert.equal(commands,1)
 axes[0]=0;pad.poll(1000)
 buttons[7].pressed=true;pad.poll(1100);pad.poll(1200)
 assert.equal(commands,2)
 buttons[0].pressed=true;pad.poll(1300);pad.poll(1400)
 assert.equal(commands,3)
})
const scene=new Scene()
valley(scene)
const {trees,rocks,clusters,cacti}=plantValley(scene,()=>{})

test('regional plants cover the valley but leave paths, water and critter approaches clear',()=>{
 const plants=[]
 for(const group of clusters.values())for(const p of group){
  if(p.type<firstHerb)continue
  const {x,z}=p
  assert.ok(road(x,z)>=2.8&&Math.abs(x-136)>10&&!inWater(x,z)&&clear(x,z))
  assert.ok(!sites.some(a=>(x-a.x)**2+(z-a.z)**2<3.8**2))
  plants.push(p)
 }
 assert.equal(new Set(plants.map(p=>p.type)).size,16)
 // Check the outer edges as well as the named regions and riverbank.
 for(const [x,z] of [[-208,-88],[-356,-353],[-280,120],[-316,300],[32,-320],[-60,-122],
                     [110,75],[246,-290],[300,76],[356,-64],[238,306],[70,328]]){
  const patch=plants.filter(p=>Math.abs(x-p.x)<16&&Math.abs(z-p.z)<16)
  assert.ok(patch.length>=55,'Sparse ground cover at '+x+', '+z)
  assert.ok(new Set(patch.map(p=>p.type)).size>=3)
 }
})

test('a cactus breaks once, three fruit come off in sequence and the rider can leave without falling prone',()=>{
 const grove=cactusGrove(scene,cacti)
 const plant=cacti.find(p=>p.h>1.8&&clear(p.x,p.z+2.2,.16)&&treeImpact({x:p.x,z:p.z+2.2,face:Math.PI},0,-1.2)?.cactus===p)
 const start={x:plant.x,z:plant.z+2.2,face:Math.PI}
 const fall=treeImpact(start,0,-1.2)
 assert.ok(!plant.broken)
 launch(fall,11,1.2,.08)
 assert.ok(plant.broken)
 const first=tumblePose({...fall,time:.14}),hop=tumblePose({...fall,time:fall.takeoff+.23})
 assert.ok(first.z<start.z&&first.seat===1&&hop.bike.z<plant.z&&hop.bike.z>fall.park.z)
 assert.ok(hop.height>0&&hop.grimace>0)
 assert.ok(tumblePose({...fall,time:4.36}).breath>.9)
 assert.notEqual(treeImpact(start,0,-1.2)?.cactus,plant)
 assert.ok(clear(fall.landing.x,fall.landing.z))
 for(let i=0;i<3;i++){
  fall.time=1.5+i
  const pose=tumblePose(fall)
  assert.equal(pose.pears.filter(f=>f.grab>.9).length,1)
  assert.equal(pose.pears[i].pull,1)
  assert.equal(pose.prone,0)
 }
 advanceFall(fall,2)
 assert.ok(!fall.waiting&&fall.time>=fall.end)
 assert.ok(tumblePose(fall).pears.every(f=>f.drop===1))
 grove.visit({})
 assert.ok(!plant.broken)
})
test('sandstone collisions use the same crash as a trunk and release old saves nearby',()=>{
 assert.deepEqual(sandstones(),rocks)
 assert.ok(rocks.some(a=>a.h>8))
 for(const {x,z,r} of rocks){
  assert.ok(road(x,z)>r+4&&sites.every(a=>Math.hypot(x-a.x,z-a.z)>r+7))
  assert.ok(!clear(x,z)&&!clear(x+r,z))
  if(clear(x,z-r-1)){
   const hit=treeImpact({x,z:z-r-1,face:0},0,.75)
   assert.ok(hit?.stone&&clear(hit.landing.x,hit.landing.z))
  }
  const rider={x,z}
  assert.ok(freePosition(rider)&&clear(rider.x,rider.z))
  assert.ok(Math.hypot(x-rider.x,z-rider.z)<12)
 }
})

/// <summary>Check the entire curve, including the space between even the fastest frames.</summary>
function checkTrip(from,to,bike=city){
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
  if(distance<(to===home?.29:to===stops.play?1.15:4.1)){
   if(to===home)assert.ok(inGate(p))
   return
  }
  assert.ok(path.length)
  const dt=[.016,.027,.08][i%3],x=p.x,z=p.z
  guide(p,path,dt,offRoad(x,z),distance,bike)
  assert.ok(Math.hypot(p.x-x,p.z-z)<=11.8*(bike.electric?1.35:1)*dt+.00001)
  assert.ok(clear(p.x,p.z))
 }
 assert.fail('Guide stalled going to '+JSON.stringify(to))
}

test('the three work sites and the cell behind the castle have clear round trips',()=>{
 const gate={x:0,z:187.18}
 for(const to of [...posts,jail]){
  assert.ok(clear(to.x,to.z,2.5),to.name)
  assert.ok(!route(gate,to).some(inGate))
  checkTrip(gate,to)
  checkTrip(to,home)
  checkTrip(gate,to,hybrid)
  checkTrip(to,home,hybrid)
 }
})

test('guide reaches every encounter and market in both directions, and uses all five bridges',()=>{
 const gate={x:0,z:180}
 for(const to of [...sites,shop,bikeShop]){
  checkTrip(gate,to)
  checkTrip(to,home)
  checkTrip(gate,to,hybrid)
  checkTrip(to,home,hybrid)
 }
 for(const z of bridges)checkTrip({x:117,z:z-1.7},{x:155,z:z+1.7})
 const path=route(gate,sites[0])
 const headings=path.slice(1).map((point,i)=>Math.round(Math.atan2(point.x-path[i].x,point.z-path[i].z)*50))
 assert.ok(new Set(headings).size>15)
})

test('bike upgrades credit earlier purchases, swap for free and survive old and new saves',()=>{
 for(const path of [[mountain,electric],[electric,mountain],[electric,hybrid],[mountain,hybrid],[hybrid]]){
  const s=fresh(),before=structuredClone(s)
  assert.equal(bikeFor(s),city)
  assert.ok(validGarage(s))
  assert.equal(purchase(s,hybrid),false)
  assert.deepEqual(s,before)
  s.coins=hybrid.cost+basket.cost
  assert.ok(purchase(s,basket))
  for(const bike of path)assert.ok(purchase(s,bike))
  assert.equal(s.coins,0)
  const loaded=JSON.parse(JSON.stringify(s))
  assert.ok(validGarage(loaded))
  for(const bike of [city,electric,mountain,hybrid]){
   assert.equal(price(loaded,bike),0)
   assert.ok(purchase(loaded,bike))
   assert.equal(bikeFor(loaded),bike)
   assert.equal(loaded.garage.basket,true)
  }
 }
 assert.equal(validGarage({garage:{model:'hybrid',mountain:true}}),false)
})

test('a carried pet sits in an open basket without displacing either new friend',()=>{
 const s=fresh()
 assert.equal(companionSeat(s).z,-.782)
 s.guest={id:0,name:'Pip'}
 assert.ok(companionSeat(s).x>.5)
 s.garage={basket:true}
 assert.equal(companionSeat(s).z,.88)
 s.frontGuest={id:3,name:'Maple'}
 assert.ok(companionSeat(s).x>.5)
})

test('only a resident pony can be saddled and picking a bike preserves its upgrades and both guests',()=>{
 const q={id:ponyId,site:homeSite(ponyId),name:'Pip'}
 const s={...fresh(),garage:{model:'hybrid',basket:true,electric:true,mountain:true},guest:q}
 selectRide(s,q)
 assert.equal(rideFor(s),hybrid)
 deliver(s);s.carry=0
 s.guest={id:0,name:'Maple'};s.frontGuest={id:3,name:'Daisy'}
 selectRide(s,q)
 assert.equal(s.carry,undefined)
 assert.equal(ridingPony(s),q)
 assert.equal(rideFor(JSON.parse(JSON.stringify(s))).horse,true)
 q.away='spa';assert.equal(rideFor(s),hybrid)
 delete q.away
 s.carry=0;assert.equal(rideFor(s),hybrid)
 delete s.carry
 s.pets=[];assert.equal(rideFor(s),hybrid)
 s.pets=[q];assert.equal(ridingPony(s),q)
 assert.ok(purchase(s,mountain))
 assert.equal(rideFor(s),mountain)
 assert.ok(s.garage.electric&&s.garage.basket)
 assert.deepEqual([s.guest.name,s.frontGuest.name],['Maple','Daisy'])
})

test('both ponies keep the reins attached and the saddle follows the trot',()=>{
 for(const realisticAnimals of [false,true]){
  selectAnimalStyle({realisticAnimals})
  const scene=new Scene(),ride=saddle(scene,{id:ponyId,rare:true})
  const hands=[new Scene(),new Scene()]
  assert.equal(ride.model.userData.realisticAnimals,realisticAnimals)
  assert.equal(ride.animate(0,{steps:0,speed:0},0),0)
  assert.ok(ride.animate(.2,{steps:2,speed:10},1)>.03)
  ride.hold(hands,1)
  scene.updateMatrixWorld(true)
  scene.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
 }
})

test('electric speed, mountain and pony traction and water limits apply on manual and guided rides',()=>{
 const s={pets:[{id:ponyId}]}
 selectRide(s,s.pets[0])
 const pony=rideFor(s)
 for(const auto of [false,true]){
  const speed=(bike,slow,x=0,z=180,inPlants=false)=>{
   const p={x,z,face:0,steps:0};stop(p);p.inPlants=inPlants
   for(let i=0;i<100;i++){
    p.z=z
    if(auto)guide(p,[{x,z:z+100}],.08,slow,100,bike)
    else cycle(p,.08,0,1,0,slow,(r,dx,dz)=>{r.z+=dz},bike)
   }
   return p.speed
  }
  assert.equal(speed(pony,true),speed(city,false))
  assert.equal(speed(pony,false),speed(pony,true))
  for(const rough of [false,true])assert.ok(Math.abs(speed(pony,rough,0,180,true)/speed(pony,rough)-.85)<.001)
  assert.ok(speed(pony,true,...pools[0])<=1.85)
  assert.ok(speed(city,true)<speed(city,false))
  assert.equal(speed(mountain,true),speed(city,false))
  for(const bike of [city,electric,mountain,hybrid])for(const rough of [false,true]){
   assert.ok(Math.abs(speed(bike,rough,0,180,true)/speed(bike,rough)-.7)<.001)
  }
  assert.ok(speed(electric,false)>speed(city,false)*1.34)
  assert.ok(speed(electric,true)<speed(electric,false))
  assert.equal(speed(hybrid,true),speed(electric,false))
  assert.ok(speed(hybrid,true,...pools[0])<=1.85)
 }
})

test('both seats, snack counts, unique names, occupied sites and rewards survive a reload',()=>{
 const s=fresh(),first=sites[0],second=sites[1]
 s.closet=[0];s.bag[0]=3
 assert.equal(lunchPartner(s,first),null)
 assert.ok(purchase(s,basket))
 assert.equal(lunchPartner(s,first),second)
 assert.ok(offer(s,first,0))
 assert.equal(offer(s,second,1),false)
 s.guest.name='Pip'
 assert.equal(offer(s,first,0),false)
 assert.equal(ridingPartners(s,first)[0].i,1)
 assert.ok(offer(s,second,1))
 assert.equal(deliver(s).length,0)
 assert.equal(s.pets.length,0)
 const loaded=JSON.parse(JSON.stringify(s))
 assert.ok(!nameChoices(loaded).includes('Pip'))
 loaded.frontGuest.name='Coco'
 assert.equal(offer(loaded,first,40),false)
 assert.equal(loaded.bag[0],1)
 assert.deepEqual([...occupiedSites(loaded)],[0,1])
 assert.equal(deliver(loaded).length,2)
 assert.equal(deliver(loaded).length,0)
 assert.deepEqual(loaded.pets.map(q=>q.name),['Pip','Coco'])
 assert.deepEqual(loaded.stock.slice(0,2),[1,1])
 assert.equal(loaded.goal,2)
 assert.equal(loaded.frontGuest,undefined)
 assert.deepEqual([...occupiedSites(loaded)],[0,1])
})

// The tree nearest the castle entrance has open ground on every side.
const [treeX,treeZ]=parkTrees.reduce((a,b)=>b[1]>a[1]?b:a)
test('a front wheel catches the trunk, the rider clears it, and reverse remains available',()=>{
 const tree=trees.find(t=>t.x===treeX&&t.z===treeZ)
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

test('impact carries the rider forward immediately and leaves her face down before she rises',()=>{
 const start={x:treeX,z:treeZ+1.68,face:Math.PI}
 const fall=treeImpact(start,0,-.48)
 assert.ok(fall&&!fall.blocked)
 const parked={...fall.park}
 launch(fall,8,.48,.06)
 const first=tumblePose(fall)
 assert.equal(standUp(fall),false)
 advanceFall(fall,5)
 assert.equal(tumblePose(fall).prone,1)
 advanceFall(fall,100)
 assert.equal(fall.time,fall.push)
 assert.ok(standUp(fall))
 advanceFall(fall,.8)
 assert.equal(tumblePose(fall).prone,0)
 assert.ok(first.z<parked.z&&first.seat<1)
 assert.ok(fall.flight<.9&&fall.end<2)
 for(const reduced of [false,true]){
  fall.time=fall.flight+.18
  const flat=tumblePose(fall,reduced)
  assert.ok(Math.abs(Math.sin(flat.angle)-1)<.001)
  assert.equal(flat.prone,1)
  assert.ok(flat.height<-.68)
  fall.time=fall.end
  const upright=tumblePose(fall,reduced)
  assert.ok(Math.abs(Math.sin(upright.angle))<.001)
  assert.equal(upright.prone,0)
  assert.equal(upright.crouch,0)
  assert.deepEqual(fall.park,parked)
 }
})

test('every inlet slows pedaling, coasting, cruise, reverse and the guide without slowing bridges',()=>{
 for(const [x,z] of pools){
  assert.ok(inWater(x,z))
  for(const [speed,pedal,brake,cruise] of [[11,1,0,false],[10,0,0,false],[8,0,0,true],[-3,0,1,false]]){
   const p={x,z,face:0,steps:0,steer:0,lean:0,speed,cruise}
   cycle(p,.08,0,pedal,brake,true,(r,dx,dz)=>{r.x+=dx;r.z+=dz})
   assert.ok(Math.abs(p.speed)<=1.85&&Math.abs(p.z-z)<=.149)
  }
  const p={x,z,face:0,steps:0,steer:0,lean:0,speed:11}
  guide(p,[{x,z:z+20}],.08,false,20)
  assert.ok(p.speed>0&&p.speed<=1.85)
 }
 for(const z of bridges){
  assert.equal(inWater(136,z),false)
  const p={x:136,z,face:Math.PI/2,steps:0,steer:0,lean:0,speed:11}
  guide(p,[{x:156,z}],.08,false,20)
  assert.ok(p.speed>=11)
 }
})

test('only food producers cook and only cloth or dye producers decorate, including duplicate species',()=>{
 const s=fresh()
 s.pets=animals.slice(0,minimumGuests-1).map(a=>({id:a.id}))
 const plan={chef:0,decorator:1}
 assert.ok(!canHost(s,plan))
 s.pets.push({id:5})
 assert.ok(canHost(s,plan))
 assert.ok(!canHost(s,{chef:1,decorator:0}))
 s.pets=animals.map(a=>({id:a.id}))
 const cooks=candidates(s,'chef'),designers=candidates(s,'decorator')
 assert.equal(cooks.length,Math.ceil(animals.length/2))
 assert.equal(designers.length,Math.floor(animals.length/2))
 assert.ok(cooks.every(i=>i%2===0&&foods[contribution(i).food]))
 assert.equal(new Set(designers.map(i=>contribution(i).label)).size,designers.length)
 for(const chef of cooks)for(const decorator of designers)assert.ok(canHost(s,{chef,decorator}))
 s.pets.push({id:0})
 s.ball={chef:animals.length,decorator:3,elapsed:19}
 restoreBall(s,{inside:true})
 assert.equal(s.ball.chef,animals.length)
 s.ball.decorator=404
 restoreBall(s,{inside:true})
 assert.equal(s.ball,undefined)
})

test('only flowers swept by a moving tire bend, including across a patch boundary',()=>{
 const plants=[{x:22.3,z:1,h:.8},{x:22.3,z:2,h:.8}]
 plants.bend=new InstancedBufferAttribute(new Float32Array(6),3)
 const herbs=[{x:21.9,z:1,h:.65}]
 herbs.bend=new InstancedBufferAttribute(new Float32Array(3),3)
 const reeds=[{x:22.03,z:1,h:1.8,type:6}]
 reeds.bend=new InstancedBufferAttribute(new Float32Array(3),3)
 const clusters=new Map([['1/0/flowers',plants],['0/0/herbs',herbs],['1/0/shore',reeds]])
 assert.equal(brushFlowers(clusters,21.8,1,{x:21.8,z:1},4),false)
 assert.ok(brushFlowers(clusters,21.8,1,{x:22.7,z:1},5))
 assert.ok(plants.bend.getX(0)>0)
 assert.equal(plants.bend.getZ(0),5)
 assert.ok(herbs.bend.getX(0)>0)
 assert.equal(herbs.bend.getZ(0),5)
 assert.equal(reeds.bend.getZ(0),5)
 assert.deepEqual([...plants.bend.array.slice(3)],[0,0,0])
})

test('17 forest sites, two town birds, and all 50 lessons remain reachable from every starting shade',()=>{
 assert.equal(sites.filter(a=>a.x< -110&&a.z< -55&&a.z> -250).length,17)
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

test('adoption empties only the original site and preserves other regional encounters',()=>{
 const s=fresh()
 s.goal=0;s.goalSite=40
 assert.equal(destination(s),sites[40])
 s.guest={id:0,site:40,name:'Pip'}
 deliver(s)
 assert.equal(s.goalSite,undefined)
 s.goal=0
 assert.deepEqual([...occupiedSites(s)],[40])
 assert.equal(destination(s,40),sites[0])
 s.pets.push({id:0,name:'Maple'})
 assert.equal(destination(s),sites[41])
 s.pets=sites.map((a,site)=>({id:a.id,site,name:petNames[site]}))
 assert.equal(destination(s),undefined)
 assert.equal(occupiedSites(s).size,sites.length)
 const places=beds(s.pets)
 assert.equal(new Set(places.map(b=>b.x+' '+b.z)).size,sites.length)
 assert.ok(places.every(b=>onFloor(b.x,b.z)))
})
test('distant castle meshes share each coat and keep every index in bounds',()=>{
 selectAnimalStyle({realisticAnimals:true})
 const scene=new Scene()
 for(const a of animals){
  const m=pet(scene,a),skin=m.children.find(m=>m.isSkinnedMesh)
  const original=skin.geometry
  m.userData.setDistant(true)
  const far=skin.geometry
  assert.ok(far.index.count<original.index.count,a.label)
  assert.equal(far.attributes.uv,original.attributes.uv)
  assert.ok(far.index.array.every(i=>i<far.attributes.position.count))
  m.userData.setDistant(false)
  assert.equal(skin.geometry,original)
 }
})

test('the courtyard has four gates, solid walls and furnished wings',()=>{
 assert.equal(portals.length,4)
 for(const q of portals)assert.ok(onFloor(q.x,q.z))
 for(const q of [{x:13,z:-24},{x:3,z:4},{x:-13,z:-21},places.kitchen.door]){
  assert.equal(onFloor(q.x,q.z),q===places.kitchen.door)
 }
 const p={...entrance}
 walkHall(p,10,0);assert.ok(p.x<3)
 walkHall(p,0,-p.z);walkHall(p,4,0);assert.ok(p.x>5)
 assert.equal(roomAt(p).id,'book')
 assert.equal(onFloor(places.kitchen.cx,places.kitchen.cz),false)
 assert.equal(basin(worldPoint(places.bath,-1,0)),'pool')
 assert.equal(basin(worldPoint(places.bath,-3.56,4.43)),'tub')
 assert.ok(!inGate({x:3,z:192})&&inGate({x:0,z:192}))
 const old={x:-8,z:3}
 restoreHall({},old);assert.equal(old.z,entrance.z)
 const current={...places.sewing}
 restoreHall({castleVersion:2},current);assert.deepEqual(current,places.sewing)
})
test('all bedroom, bath, courtyard and counter routes stay on the walkable floor',()=>{
 const destinations=[...rooms,...annexes,visitPrince]
 for(const from of destinations)for(const to of destinations){
  const walker={x:from.x,z:from.z},path=hallRoute(walker,to)
  assert.equal(path.at(-1),to)
  for(const point of path){
   walkHall(walker,point.x-walker.x,point.z-walker.z)
   assert.ok(Math.hypot(point.x-walker.x,point.z-walker.z)<.001,from.id+' to '+to.id)
  }
 }
})
test('corner walls keep the hall out of the baths and every bedroom opens onto the north walk',()=>{
 for(const x of [-19,19])for(const z of [-51,-9])assert.equal(onFloor(x,z),false)
 for(const room of [places.lodge,places.bedroom,places.royal,places.meadow]){
  const {x,z}=room.door
  for(let dz=-2;dz<=3;dz+=.25)assert.ok(onFloor(x,z+dz),room.id)
 }
 assert.ok(inSauna(annexes[0]))
 assert.ok(!inSauna(annexes[1]))
 assert.ok(!inSauna(places.bath))
})
test('a full household spends most of the day at home and large animals use both yard activities',()=>{
 const team=beds(animals)
 let atHome=0,samples=0,ran=false,grazed=false
 for(let i=0;i<3300;i++){
  stepResidents(team,entrance,.1,i*.1)
  for(const b of team){
   if(b.large&&b.speed>3.5&&Math.abs(b.x-7)<.3)ran=true
   if(b.large&&b.task==='eat'&&!b.path.length&&b.x>0)grazed=true
   if(i%10)continue
   samples++
   const outside=b.area==='garden'||b.area==='water'
   if(outside?Math.abs(b.x)<13&&b.z>=-48&&b.z<=-12:roomAt(b)?.id===b.area)atHome++
  }
 }
 assert.ok(atHome>samples/2)
 assert.ok(ran&&grazed)
})
test('every species has a suitable reachable bed and a daily routine independent of the camera',()=>{
 for(const a of animals)assert.ok(berths.some(b=>b.type===profile(a.id).rest),a.label)
 for(const b of [...berths,...bowls])assert.equal(hallRoute(entrance,b).at(-1),b)
 const team=beds(sites)
 const activities=new Set()
 for(let i=0;i<2400;i++){
  stepResidents(team,entrance,.1,400+i*.1)
  for(const b of team){
   assert.ok(onFloor(b.x,b.z))
   assert.notEqual(roomAt(b)?.id,'royal')
   if(!b.path.length&&b.target){
    assert.ok(Math.hypot(b.target.x-b.x,b.target.z-b.z)<.11,b.task+' '+b.q.id)
    activities.add(b.task)
   }
  }
 }
 assert.deepEqual([...activities].sort(),['eat','roam','sleep','work'])
 const unheld=beds(sites,team,0)
 assert.equal(unheld[0],team[1])
 assert.ok(!unheld.some(b=>b.i===0))
 const mock={userData:{fit:h=>h}}
 assert.ok(residentScale(40,mock)>residentScale(5,mock)&&residentScale(5,mock)>residentScale(0,mock))
})
test('flying birds use the open gates, land on arrival and walk short errands',()=>{
 for(const id of [1,2,9,12,13,26,27,28,31]){
  assert.equal(takesFlight(id,2),false)
  assert.equal(takesFlight(id,4),true)
 }
 for(const id of [20,29,36,49])assert.equal(takesFlight(id,20),false)
 const team=beds([animals[1],animals[9],animals[20]])
 const flown=new Set(),landed=new Set()
 for(let i=0;i<1200;i++){
  stepResidents(team,entrance,.05,i*.05)
  for(const b of team){
   assert.ok(onFloor(b.x,b.z))
   if(b.flight>.8&&b.y>.6)flown.add(b.q.id)
   if(flown.has(b.q.id)&&!b.path.length&&b.flight<.01)landed.add(b.q.id)
  }
 }
 assert.deepEqual([...flown].sort(),[1,9])
 assert.equal(landed.size,2)
})

test('display one favorite per color, preserving the empty stand across saves',()=>{
 const s={...fresh(),closet:[garment(0,0),garment(1,4),garment(1,8)]}
 assert.equal(showcase(s)[0],null)
 assert.equal(showcase(s)[1],garment(1,4))
 s.color=1;s.style=8;tick(s,22)
 assert.equal(showcase(s)[1],null)
 s.color=0;s.style=0
 assert.equal(showcase(JSON.parse(JSON.stringify(s)))[1],garment(1,8))
})

test('skipped name pages rotate behind unseen choices across reloads and adoptions',()=>{
 const s={...fresh(),guest:{id:0}}
 const pool=nameChoices(s)
 assert.deepEqual(pool.slice(0,4),['Pip','Maple','Daisy','Bean'])
 assert.deepEqual(new Set(pool),new Set(petNames))
 chooseName(s,pool,6)
 assert.equal(s.guest.name,pool[6])
 const loaded=JSON.parse(JSON.stringify(s))
 loaded.frontGuest={id:2}
 const next=nameChoices(loaded)
 assert.deepEqual(next.slice(-7),pool.slice(0,8).filter(n=>n!==s.guest.name))
 assert.ok(!next.includes(s.guest.name))
 chooseName(loaded,next,2)
 assert.equal(loaded.frontGuest.name,next[2])
 loaded.pets.push(loaded.guest,loaded.frontGuest)
 loaded.frontGuest=null
 loaded.guest={id:3}
 const freshPage=nameChoices(loaded).slice(0,4)
 assert.ok(freshPage.every(n=>!loaded.offeredNames.includes(n)))
})
test('a crowded castle never reuses names, even with prisoners and fewer than four free options',()=>{
 const s={...fresh(),guest:{id:2},frontGuest:{id:3}}
 s.pets=petNames.slice(0,-5).map(name=>({name}))
 s.siege={captured:{pets:[{name:petNames.at(-5)}]}}
 s.guest.name=petNames.at(-4)
 assert.deepEqual(nameChoices(s).sort(),petNames.slice(-3).sort())
})
test('households get fresh names and all elapsed minutes of production, capped at 99',()=>{
 const s=fresh()
 assert.ok(petNames.length>=232)
 assert.equal(new Set(petNames).size,petNames.length)
 for(const a of sites){
  s.guest={id:a.id}
  const choices=nameChoices(s)
  assert.ok(choices.every(name=>!s.pets.some(p=>p.name===name)))
  s.pets.push({id:a.id,name:choices[0]})
 }
 assert.equal(new Set(s.pets.map(p=>p.name)).size,sites.length)
 tick(s,184)
 assert.equal(s.stock[0],18)
 assert.equal(s.stock[1],3)
 tick(s,36000)
 assert.ok(s.stock.every(n=>n===99))
})

test('first ride follows the chosen color, real encounter and controls, including detours',()=>{
 const s=fresh(),destination=animals[0]
 s.color=s.start=3;s.bag[0]=1
 const before=structuredClone(s)
 const hint=options=>trailLesson(s,{destination,action:'guide',...options})
 assert.match(hint({}).detail,/Space/)
 assert.match(hint({pad:true}).detail,/Press A/)
 assert.match(hint({moving:true}).title,/gold stars/)
 assert.equal(hint({destination:'shop',distance:4}).focus,'castleRide')
 assert.match(hint({auto:true,distance:20}).detail,/Mint outfits and PB and J/)
 assert.equal(hint({transfer:{}}),null)
 const near=animals[1]
 assert.match(hint({near,action:'whistle'}).title,/pigeon/)
 const target={a:near}
 assert.equal(hint({target}).focus,'')
 assert.equal(hint({target,action:'offer'}).number,3)
 assert.match(hint({target:{a:near,miss:'food',escape:{}}}).detail,/Help/)
 assert.match(hint({target:{a:near,miss:'color'}}).title,/Mint/)
 assert.deepEqual(s,before)
 s.assist=false
 assert.match(hint({moving:true}).title,/map/)
})

test('castle guidance waits for a real adoption and uses the next animal’s recipe and color',()=>{
 const s=fresh(),next=animals[3]
 const lesson=id=>castleLesson(s,next,rooms.find(r=>r.id===id),null,false)
 s.tutorial='ride'
 assert.equal(lesson('exit').number,1)
 s.guest={name:'Pip',id:0}
 const home=trailLesson(s,{destination:'home',action:'home',near:animals[1]})
 assert.equal(home.number,4)
 assert.match(home.title,/Pip/)
 deliver(s)
 s.tutorial='pack'
 assert.equal(lesson('kitchen').number,5)
 assert.ok(lesson('kitchen').title.endsWith(foods[next.food].split(' ').slice(1).join(' ')))
 assert.match(lesson('sewing').title,/Midnight/)
 assert.match(lesson('exit').detail,/Ride out/)
})

test('Bell Town pavement stays clear from curb to curb, including the circular promenade',()=>{
 // Sample the full width used by the paving shader, including the two curving valley roads.
 for(let ix=-570;ix<=570;ix++)for(let iz=100;iz<=940;iz++){
  const x=ix/10,z=iz/10
  if(road(x,z)<=2.43&&!clear(x,z))assert.fail('Obstruction on paving at '+x+', '+z)
 }
 for(const [x,z] of parkTrees){
  assert.ok(trees.some(t=>t.x===x&&t.z===z),'Missing town tree at '+x+', '+z)
  assert.ok(road(x,z)>4,'Tree too near the curb at '+x+', '+z)
  assert.ok(buildings.every(([u,v])=>Math.hypot(x-u,z-v)>7),'Tree overlaps building at '+x+', '+z)
 }
 for(const stop of shops){
  checkTrip({x:0,z:187.18},stop)
  checkTrip(stop,home)
 }
})

test('every shop and prince has a guided route from the castle and back',()=>{
 for(const stop of Object.values(stops)){
  assert.ok(route(home,stop).length,stop.name)
  assert.ok(route(stop,home).length,stop.name)
 }
})

test('luncheon, ball and wedding use their own thresholds and preserve a distinct guest count',()=>{
 const s=fresh()
 for(const [kind,count] of [['luncheon',6],['ball',12],['wedding',18]]){
  const plan={kind,chef:0,decorator:1,met:[]}
  s.pets=animals.slice(0,count-1)
  assert.equal(canHost(s,plan),false)
  s.pets.push(animals[count-1])
  assert.equal(canHost(s,plan),true)
  for(let i=0;i<11;i++){
   const turn=i*.32
   assert.equal(nearestGuest(guestPosition(i,turn),turn),i)
   assert.equal(greet(plan,i),i===4)
   assert.equal(greet(plan,i),false)
   assert.equal(plan.met.length,i+1)
  }
  s.ball={...plan,dancing:true,met:[0,0,1,2,3,4,42]}
  restoreBall(s,{inside:true})
  assert.equal(s.ball.kind,kind)
  assert.deepEqual(s.ball.met,[0,1,2,3,4])
  assert.ok(!s.ball.dancing)
 }
 assert.equal(nearestGuest({x:0,z:6.5},0),-1)
})

test('prefer natural English female voices and tolerate missing synthesis',()=>{
 const voices=[{name:'David',lang:'en-US',default:true},{name:'Zira',lang:'en-US'},{name:'Aria Natural',lang:'en-US'}]
 assert.equal(nameVoice(voices),voices[2])
 assert.equal(nameVoice(voices.slice(0,2)),voices[1])
 const foreign={lang:'en-AU',name:'Karen Natural',default:true}
 assert.equal(nameVoice([foreign,...voices]),voices[2])
 assert.equal(nameVoice([foreign]),undefined)
 assert.equal(nameVoice([]),undefined)
})

test('a pet can visit the spa or a prince without occupying a basket or losing its lesson',()=>{
 const s=fresh()
 s.pets=[{name:'Pip',id:0},{name:'Maple',id:0}]
 s.carry=1;s.bag[0]=2
 let choices=[]
 const noop=()=>{}
 const api={p:{},card:(pic,name,fn)=>({name,fn}),closeCard:fn=>({name:'Back',fn}),
  show:(id,title,detail,list)=>{choices=list},go:noop,spaDay:noop,toast:noop,save:noop,sound:noop,nearby:noop,preview:noop,effect:noop}
 const select=label=>{
  const tile=choices.find(c=>c.name.startsWith(label))
  assert.ok(tile,label)
  tile.fn()
 }
 social(s,api).petMenu(1)
 select('Share food');select('PB')
 assert.equal(s.bag[0],1)
 social(s,api).spa()
 select('Drop off')
 assert.equal(s.carry,undefined)
 assert.deepEqual(beds(s.pets).map(b=>b.q.name),['Pip'])
 assert.equal(s.pets[1].away,'spa')
 social(s,api).spa();select('Pick up')
 assert.equal(s.carry,1)
 const visit=()=>social(s,api).court(stops.leo)
 visit();select('Give flowers')
 assert.equal(s.coins,5)
 select('Give food');select('PB')
 assert.equal(s.bag[0],0)
 select('Gift Maple');select('Back')
 assert.equal(s.carry,1)
 select('Gift Maple');select('Give Maple')
 assert.equal(s.hearts.leo,3)
 assert.deepEqual([s.bag[21],s.bag[5],s.bag[18]],[1,1,1])
 assert.equal(s.pets[1].away,'leo')
 assert.equal(s.guest,undefined)
 assert.equal(s.pets.length,2)
 select('Dance together');select('Done');select('Take Maple home')
 assert.equal(s.pets[1].away,undefined)
 assert.equal(s.carry,1)
 assert.equal(make(s,'food',21),true)
})

test('park equipment blocks bikes but each ride can be reached on foot',()=>{
 checkTrip(home,stops.play)
 checkTrip(stops.play,home)
 for(const ride of rides){
  assert.equal(clear(ride.x,ride.z),false)
  const approach={x:ride.x+4,z:ride.z}
  assert.ok(clear(approach.x,approach.z))
  assert.equal(nearbyRide(approach),ride)
 }
 assert.equal(nearbyRide(stops.play).kind,'seesaw')
 assert.equal(nearbyRide(shop),null)
 let last=slidePoint(0)
 for(let step=1;step<=100;step++){
  const next=slidePoint(step/100)
  assert.ok(next.y<last.y&&next.z>last.z)
  last=next
 }
 assert.equal(last.angle,0)
})

test('spa day covers four treatments in ten seconds and holds the last frame',()=>{
 for(let i=0;i<4;i++){
  assert.deepEqual(spaShot(i*2.5),{time:i*2.5,stage:i,u:0})
  assert.equal(spaShot((i+1)*2.5-.001).stage,i)
 }
 assert.deepEqual(spaShot(12),{time:10,stage:3,u:1})
})

/// <summary>Play a sequence of moves by algebraic square names, checking legality at every step.</summary>
function playMoves(state,sequence){
 for(const step of sequence.split(' ')){
  const move=legalMoves(state).find(m=>squareName(m.from)+squareName(m.to)===step)
  assert.ok(move,step)
  state=advanceBoard(state,move)
 }
 return state
}

test('chess allows standard openings, castling and en passant and recognizes mate',()=>{
 const start=newBoard('chess')
 const count=(state,depth)=>depth?legalMoves(state).reduce((n,m)=>n+count(advanceBoard(state,m),depth-1),0):1
 assert.equal(count(start,3),8902)
 const castle=playMoves(start,'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1g1')
 assert.deepEqual(castle.board.slice(60),['','R','K',''])
 const passant=playMoves(start,'e2e4 a7a6 e4e5 d7d5 e5d6')
 assert.equal(passant.board[27],'')
 assert.equal(passant.board[19],'P')
 const mate=playMoves(start,'f2f3 e7e5 g2g4 d8h4')
 assert.equal(boardResult(mate,legalMoves(mate)),'pet')
})

test('chess allows quiet moves when a pawn can capture',()=>{
 const position=playMoves(newBoard('chess'),'e2e4 d7d5')
 assert.equal(playMoves(position,'e4d5').board[27],'P')
 assert.equal(playMoves(position,'g1f3').board[27],'p')
})

test('checkers allows optional jumps, crowns a king and permits backward moves',()=>{
 const start=newBoard('checkers')
 start.board.fill('')
 start.board[42]=start.board[44]='M'
 start.board[35]=start.board[21]='m'
 assert.equal(playMoves(start,'c3b4').side,-1)
 assert.equal(playMoves(start,'e3f4').side,-1)
 const jump=playMoves(start,'c3e5')
 const stopped=endJumps(jump)
 assert.equal(stopped.side,-1)
 assert.equal(stopped.chain,-1)
 assert.equal(stopped.board[21],'m')
 assert.equal(jump.chain,28)
 assert.deepEqual(legalMoves(jump),[{from:28,to:14,capture:21}])
 const won=playMoves(jump,'e5g7')
 assert.equal(boardResult(won,legalMoves(won)),'player')
 const crown=playMoves({...won,side:1},'g7h8')
 assert.equal(crown.board[7],'K')
 assert.ok(legalMoves({...crown,side:1}).some(m=>m.from===7&&m.to===14))
})

test('pets choose legal moves, except a pigeon after five player moves in chess',()=>{
 const start=playMoves(newBoard('chess'),'e2e4')
 const moves=legalMoves(start)
 assert.equal(petTurn(start,1,moves,()=>0),moves[0])
 const later=playMoves(start,'e7e5 g1f3 b8c6 f1c4 g8f6 e1g1 f8c5 d2d3')
 assert.equal(petTurn(later,1,legalMoves(later)),'pigeon')
 const options=legalMoves(later)
 assert.equal(petTurn(later,0,options,()=>0),options[0])
 const checkers={...newBoard('checkers'),side:-1,ply:9}
 assert.ok(petTurn(checkers,1,legalMoves(checkers)).to>=0)
})

test('every name card has a separate recorded pronunciation',()=>{
 const clips=JSON.parse(readFileSync(new URL('./game/names.json',import.meta.url)))
 const data=readFileSync(new URL('./game/names.mp3',import.meta.url))
 for(const name of [...petNames,...guestNames,...animals.map(a=>word(a.label)),stops.leo.name,stops.amir.name,stops.kai.name]){
  assert.ok(clips[name],name)
 }
 let offset=0
 for(const [name,[start,end]] of Object.entries(clips)){
  assert.equal(start,offset,name)
  assert.equal(data[start+4],0,name)
  assert.ok((end-start)/8000>.2,name)
  // Independent 64 kbps MP3 clips, including the original 22.05 kHz story recordings.
  const rate=(data[start+2]>>2)&3
  const hz=[22050,24000][rate]
  assert.ok(hz,name)
  while(offset<end){
   assert.equal(data.readUInt16BE(offset),0xfff3,name)
   assert.equal(data[offset+2]&0xfc,0x80+4*rate,name)
   offset+=Math.floor(72000*64/hz)+((data[offset+2]>>1)&1)
  }
  assert.equal(offset,end,name)
 }
 assert.equal(offset,data.length)
})

test('moving between cards plays only the last highlighted name, using its exact recording',async t=>{
 const {enableNames,sayName}=await import('./game/names.mjs?cardTest')
 const clips=JSON.parse(readFileSync(new URL('./game/names.json',import.meta.url)))
 const data=readFileSync(new URL('./game/names.mp3',import.meta.url))
 t.mock.method(globalThis,'fetch',async()=>({json:async()=>clips,arrayBuffer:async()=>Uint8Array.from(data).buffer}))
 const played=[]
 enableNames({
  state:'running',currentTime:0,addEventListener(){},
  async decodeAudioData(data){return {duration:data.byteLength/8000,clip:Buffer.from(data)}},
  createBufferSource(){return {connect(){},stop(){},start(){played.push(this.buffer.clip)}}}
 })
 sayName('Niamh')
 sayName('Saoirse')
 await new Promise(resolve=>setTimeout(resolve,170))
 assert.deepEqual(played,[data.subarray(...clips.Saoirse)])
 sayName(null)
})

test('when recorded audio is unavailable the browser gets a spoken spelling and a US voice',async t=>{
 const {sayName}=await import('./game/names.mjs?fallbackTest')
 const heard=[]
 const female={name:'Zira',lang:'en-US'}
 globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 globalThis.speechSynthesis={
  getVoices:()=>[{name:'Karen',lang:'en-AU'},female],
  resume(){},cancel(){},speak(line){heard.push(line)}
 }
 t.after(()=>{sayName(null);delete globalThis.speechSynthesis;delete globalThis.SpeechSynthesisUtterance})
 sayName('Niamh')
 await new Promise(resolve=>setTimeout(resolve,170))
 assert.equal(heard.length,1)
 assert.equal(heard[0].text,'Neev')
 assert.equal(heard[0].lang,'en-US')
 assert.equal(heard[0].voice,female)
})

test('every selected groom survives a reload as the first wedding dance partner',()=>{
 const s=fresh()
 s.pets=Array.from({length:18},(_,id)=>({id}))
 for(const groom of ['leo','amir','kai']){
  s.ball={kind:'wedding',chef:0,decorator:1,groom}
  const p={inside:true,x:0,z:1.99}
  restoreBall(s,p)
  assert.equal(guestName(s.ball,nearestGuest(p,0)),stops[groom].name)
  assert.equal(castlePrince(s),stops[groom])
  for(const kind of ['luncheon','ball']){
   const names=Array.from({length:11},(_,i)=>guestName({kind},i,castlePrince(s)))
   assert.equal(names[10],stops[groom].name)
   assert.equal(new Set(names.map(name=>name.replace('Prince ',''))).size,11)
  }
  assert.equal(new Set(Array.from({length:11},(_,i)=>guestName(s.ball,i).replace('Prince ',''))).size,11)
 }
})

test('royal outings use free sites and return gifts are awarded once per heart per prince',()=>{
 const s=fresh(),noop=()=>{}
 let choices,invitation
 const api={p:{},card:(pic,name,fn)=>({name,fn}),show:(id,title,detail,list)=>{choices=list},
  go:noop,save:noop,sound:noop,startOuting:(prince,trip)=>{invitation=trip}}
 const select=name=>choices.find(c=>c.name.startsWith(name)).fn()
 social(s,api).court(stops.amir)
 select('Ride together')
 assert.equal(sites[invitation.site],invitation.animal)
 s.pets.push({id:invitation.animal.id,site:invitation.site})
 assert.notEqual(animalTrip(s,stops.amir).site,invitation.site)
 for(let n=0;n<4;n++)select('Give flowers')
 assert.equal(s.bag.reduce((sum,n)=>sum+n,0),3)
 social(s,api).court(stops.kai)
 select('Give flowers')
 assert.equal(s.bag[2],1)
})

test('the outing survives dismount and reload, and only the chosen mallard earns a gift',()=>{
 const a=sites[31],p={x:a.x,z:a.z+3,bike:true}
 const s={...fresh(),goal:a.id,goalSite:31,style:5,closet:[0]}
 assert.equal(outingGift(s,p,31),undefined)
 s.escort={key:'amir',site:31}
 assert.equal(escortPrince(s,p),stops.amir)
 p.bike=false
 const saved=JSON.parse(JSON.stringify(s))
 assert.equal(escortPrince(saved,p),stops.amir)
 assert.equal(escortPrince(saved,{...p,inside:true}),null)
 assert.equal(escortPrince(saved,home),null)
 assert.equal(escortPrince({...saved,goalSite:24},p),null)
 assert.equal(outingGift(saved,p,24),undefined)
 const gift=outingGift(saved,p,31)
 assert.equal(gift.person,stops.amir)
 assert.deepEqual(gift.present,{returnFood:15,returnColor:6})
 assert.equal(saved.bag[a.food],1)
 assert.deepEqual(saved.closet,[0,garment(6,5)])
 assert.equal(saved.style,5)
 assert.equal(teacher(saved,'food',a.food).id,29)
 assert.equal(ready(saved,a),true)
 assert.equal(offer(saved,a,31),true)
 assert.equal(saved.bag[a.food],0)
 assert.equal(escortPrince(saved,p),null)
})

test('a prince gives only what is missing and cannot duplicate a gift on the same outing',()=>{
 const s={...fresh(),closet:[0]}
 const {animal,site}=animalTrip(s,stops.leo)
 assert.equal(animal.id,1)
 Object.assign(s,{goal:animal.id,goalSite:site,escort:{key:'leo',site}})
 assert.deepEqual(outingGift(s,animal,site).present,{returnFood:0})
 assert.deepEqual(s.closet,[0])
 s.bag[0]=0
 assert.equal(outingGift(s,animal,site),undefined)
 assert.equal(s.bag[0],0)
 const turtle=sites[24]
 Object.assign(s,{goal:24,goalSite:24,escort:{key:'kai',site:24}})
 s.bag[turtle.food]=2
 s.closet.push(garment(6,0))
 assert.deepEqual(outingGift(s,turtle,24).present,{returnColor:6})
 assert.equal(s.bag[turtle.food],2)
 assert.equal(s.closet.length,2)
 assert.ok(ready(s,turtle))
 delete s.escort.helped
 assert.equal(outingGift(s,turtle,24),undefined)
})

test('an outing companion stays through adoption, naming, reload, manual return and the guided trip',()=>{
 const a=sites[31],p={x:a.x,z:a.z+3,bike:false,face:Math.PI}
 let s={...fresh(),goal:31,goalSite:31,escort:{key:'amir',site:31}}
 outingGift(s,p,31)
 assert.ok(offer(s,a,31))
 rideTogether(s,p)
 delete s.goalSite
 s=structuredClone(s)
 s.guest.name='Pip'
 assert.equal(escortPrince(s,p),stops.amir)
 assert.equal(outingGift(s,p,31),undefined)
 p.bike=p.moving=true
 for(let i=0;i<120;i++){p.z+=.12;rideWithPrince(s,p,.05,false)}
 for(let i=0;i<120;i++){p.z-=.12;rideWithPrince(s,p,.05,true)}
 assert.equal(s.escort.ride.solo,undefined)
 assert.equal(escortPrince(s,{...home}),stops.amir)
 assert.equal(escortPrince(s,{inside:true}),null)
})

test('a prince follows a detour briefly, says goodbye once, then rides home independently',()=>{
 let s={...fresh(),goal:1,guest:{id:1,site:1,name:'Pip'},escort:{key:'leo',site:1}}
 const p={x:16,z:73,face:Math.PI,bike:true,steps:0}
 rideTogether(s,p)
 for(let i=0;i<150;i++)rideWithPrince(s,p,.05,false)
 assert.equal(s.escort.ride.detour,0)
 p.moving=true
 const lines=[]
 for(let i=0;i<100;i++){
  p.z-=.08
  const speaker=rideWithPrince(s,p,.05,false)
  if(speaker)lines.push(speaker)
  if(i===64)assert.equal(s.escort.ride.solo,undefined)
 }
 assert.deepEqual(lines,[stops.leo])
 s=structuredClone(s)
 const solo=s.escort.ride.solo
 p.moving=false
 for(let i=0;i<2500&&s.escort;i++){
  assert.equal(rideWithPrince(s,p,.04,false),undefined)
  assert.ok(clear(solo.x,solo.z))
 }
 assert.ok(inGate(solo))
 assert.equal(s.escort,undefined)
 assert.equal(s.guest.name,'Pip')
})

test('the dismounted prince waits by the bikes and leaves the bird visible on either side',()=>{
 for(const side of [-1,1]){
  const p={x:244,z:-345},bike={x:p.x-.86*side,z:p.z+.81,face:Math.PI,side}
  const pose=escortPose(p,Math.PI,bike,0)
  const waiting=escortPose({x:p.x+1,z:p.z+1},-.25,bike,0)
  assert.ok(Math.hypot(pose.x-waiting.x,pose.z-waiting.z)<.001)
  assert.ok(clear(pose.x,pose.z))
  // Compare horizontal screen positions from the dismount camera.
  const c=Math.cos(.77),v=Math.sin(.77)*side
  const screen=({x,z})=>((x-p.x)*c-(z-p.z)*v)/(5.35-(x-p.x)*v-(z-p.z)*c)
  assert.ok(Math.abs(screen(pose)-screen(sites[31]))>.15)
 }
})

test('the expanded world preserves old saves and keeps regional encounters before later species',()=>{
 const s={...fresh(),goal:-1,stock:Array(40).fill(4),bag:Array(30).fill(2)}
 s.pets=animals.slice(0,40).map(a=>({id:a.id,name:petNames[a.id],site:a.id}))
 s.pets.push({id:0,name:'Pip',site:40},{id:32,name:'Bean',site:53})
 upgrade(s)
 assert.equal(s.goal,40)
 assert.deepEqual(s.stock,[...Array(40).fill(4),...Array(10).fill(0)])
 assert.deepEqual(s.bag,[...Array(30).fill(2),...Array(10).fill(0)])
 assert.equal(goods.length,animals.length)
 assert.equal(occupiedSites(s).size,42)
 assert.equal(sites.length,64)
 for(const a of animals.slice(40)){
  assert.equal(destination(s),a)
  if(a.id===45||a.id===47)assert.equal(a.tier,3)
  else if(a.id===46)assert.equal(a.tier,4)
  else if(a.id===48)assert.equal(a.tier,2)
  else assert.equal(southernHabitat(a.x,a.z),a.id===44||a.id===49?'jungle':'savanna')
  s.color=favorite(s,a)
  assert.ok(make(s,'food',a.food))
  assert.ok(offer(s,a))
  assert.equal(s.guest.site,homeSite(a.id))
  s.guest.name=petNames[a.id]
  assert.deepEqual(deliver(s),[foods[a.lesson]])
  assert.equal(s.stock[a.id],1)
  assert.equal(destination(s,homeSite(a.id))===a,false)
 }
 assert.equal(s.goal,-1)
 assert.ok(occupiedSites(s).has(40)&&occupiedSites(s).has(53))
})

test('an old complete collection keeps its pets and pantry and can welcome all four new species',()=>{
 const pets=animals.slice(0,46).map(({id})=>({id,name:petNames[id],site:homeSite(id)}))
 const s={...fresh(),pets,goal:-1,stock:Array(46).fill(3),bag:Array(36).fill(2)}
 upgrade(s)
 assert.equal(s.goal,46)
 assert.deepEqual(s.stock,[...Array(46).fill(3),0,0,0,0])
 assert.deepEqual(s.bag,[...Array(36).fill(2),0,0,0,0])
 assert.equal(destination(s),sites[60])
 assert.deepEqual(animals.slice(46).map(a=>word(a.label)),['Snake','Brown bear','Platypus','Chameleon'])
 for(const a of animals.slice(46)){
  const calls=[]
  reply(a.id,(...sample)=>calls.push(sample))
  assert.ok(calls.length>=2&&calls.every(([from,to,amp,duration])=>from>0&&to>0&&amp>0&&duration>0))
  assert.ok(clear(a.x,a.z,1.5))
  assert.equal(teacher(s,'food',a.lesson),a)
  assert.ok(make(s,'cloth',favorite(s,a)))
  assert.ok(offer(s,a))
  s.guest.name=petNames[a.id]
  assert.deepEqual(deliver(s),[foods[a.lesson]])
  assert.ok(make(s,'food',a.lesson))
  assert.equal(s.bag[a.lesson],1)
 }
 assert.equal(s.goal,-1)
 assert.equal(s.pets.length,50)
 assert.equal(occupiedSites(s).size,50)
})

test('animal style defaults to realistic and stays with the chosen flower across reloads',t=>{
 const first=fresh(),older=fresh()
 assert.equal(first.realisticAnimals,true)
 delete older.realisticAnimals
 upgrade(older)
 assert.equal(older.realisticAnimals,true)
 first.realisticAnimals=false
 const classic=JSON.parse(JSON.stringify(first))
 upgrade(classic)
 assert.equal(classic.realisticAnimals,false)
 t.after(()=>selectAnimalStyle(older))
 selectAnimalStyle(classic)
 const scene=new Scene()
 for(const a of animals){
  const m=pet(scene,a)
  assert.ok(m.children.length>0&&m.children.every(mesh=>mesh.isInstancedMesh),a.label)
  const {fit,height,span,feedingDistance,pose,mouth}=m.userData
  const size=fit(.76,.95,.43)
  assert.ok(size>0&&size<=.43&&size*height<=.761&&size*span<=.951,a.label)
  assert.ok(Number.isFinite(feedingDistance)&&feedingDistance>=1.75,a.label)
  const rest=mouth.clone()
  assert.equal(pose(1.76,.65,1,true,1),'',a.label)
  assert.ok(mouth.toArray().every(Number.isFinite)&&mouth.distanceTo(rest)>0,a.label)
  assert.ok(m.children.every(mesh=>mesh.instanceMatrix.array.every(Number.isFinite)),a.label)
  const path='./friends/classic/'+a.id+'.webp'
  assert.ok(icon(a.label).includes(path+'?'),a.label)
  assert.equal(readFileSync(new URL('./game/'+path,import.meta.url)).toString('ascii',8,12),'WEBP',a.label)
 }
 selectAnimalStyle(older)
 assert.ok(pet(scene,animals[0]).children[0].isSkinnedMesh)
 assert.ok(icon(animals[0].label).includes('./friends/0.webp?'))
})
test('badger paws swing forward in the air and push back on the ground in both styles',t=>{
 t.after(()=>selectAnimalStyle(fresh()))
 for(const realisticAnimals of [true,false]){
  selectAnimalStyle({realisticAnimals})
  const model=pet(new Scene(),animals[45])
  // The lowest joints in the standing pose are the toes. Track their live Y and Z translations.
  const toes=model.children.flatMap(mesh=>mesh.isSkinnedMesh?
   mesh.skeleton.bones.map(bone=>bone.matrixWorld.elements):
   Array.from({length:mesh.count},(_,i)=>mesh.instanceMatrix.array.subarray(i*16,i*16+16))
  ).filter(m=>m[13]<.09)
  assert.equal(new Set(toes.map(m=>Math.sign(m[12])+','+Math.sign(m[14]))).size,4)
  for(const stride of [1,1.54]){
   model.userData.pose(0,1,stride)
   const travel=toes.map(()=>0)
   for(let frame=1;frame<=60;frame++){
    const z=toes.map(m=>m[14])
    model.userData.pose(frame/60,1,stride)
    const mid=toes.reduce((sum,m)=>sum+m[13],0)/toes.length
    // Forward travel above the other paws and backward travel below them both count positively.
    toes.forEach((m,i)=>travel[i]+=(m[13]-mid)*(m[14]-z[i]))
   }
   assert.ok(travel.every(distance=>distance>.03),realisticAnimals?'realistic':'classic')
  }
 }
})
test('every species has a textured, grounded rig that fits in a basket and moves independently',()=>{
 const scene=new Scene()
 for(const a of animals){
  const resident=pet(scene,a),guest=pet(scene,a,true)
  const [mesh]=resident.children,[other]=guest.children
  assert.equal(resident.children.length,1,a.label)
  assert.ok(mesh.isSkinnedMesh,a.label)
  assert.equal(mesh.geometry,other.geometry,a.label)
  assert.notEqual(mesh.skeleton,other.skeleton,a.label)
  assert.equal(mesh.material.map,other.material.map,a.label)
  assert.notEqual(mesh.material,other.material,a.label)
  const {data,width}=mesh.material.map.image
  assert.ok(width<=512&&data.some(n=>n<160),a.label)
  assert.ok(mesh.geometry.index.count/3<20000,a.label)
  const {mouth,fit,pose,height}=resident.userData
  const size=fit(.76,.95,.43)
  mesh.computeBoundingBox()
  const {min,max}=mesh.boundingBox
  assert.ok(Math.abs(min.y)<.05,a.label)
  assert.ok(size>0&&size*height<=.761&&size*Math.max(max.x-min.x,max.z-min.z)<=.951,a.label)
  const rest=guest.userData.mouth.clone()
  let travel=0
  for(const args of [[.3,0,0],[1.76,.1,1.54],[2.43,.9,0,false,1],[4.2,.4,0,true]]){
   pose(...args)
   travel=Math.max(travel,mouth.distanceTo(rest))
   mesh.computeBoundingBox()
   assert.ok([...mouth.toArray(),...min.toArray(),...max.toArray()].every(Number.isFinite),a.label)
   assert.ok(min.y>-.1&&max.y>.2,a.label)
  }
  assert.ok(rest.equals(guest.userData.mouth),a.label)
  assert.ok(travel>.001,a.label)
 }
})

test('the bear stops at the plate even if the princess whistles from right beside it',()=>{
 const bear=pet(new Scene(),animals[47])
 const {wildScale,feedingDistance,pose}=bear.userData
 const p={x:0,z:180}
 for(const z of [174,179]){
  const spot=feedingSpot(p,{x:0,z},feedingDistance)
  assert.equal(spot.x,0)
  assert.ok(spot.z<180)
  for(let frame=0;frame<=8;frame++){
   pose(frame*.17,1,0,false,frame/8)
   bear.children[0].computeBoundingBox()
   const nose=spot.z+wildScale*bear.children[0].boundingBox.max.z
   assert.ok(p.z-nose>.7&&p.z-nose<1.25)
  }
 }
})

test('the newer species animate in the wild, while carried and during feeding',()=>{
 for(const a of animals.slice(40)){
  const model=pet(new Scene(),a)
  const {pose,height,mouth}=model.userData
  assert.ok(height>1&&height<3)
  const start=mouth.clone()
  pose(.42,.3,1)
  assert.ok(mouth.distanceTo(start)>.01)
  assert.equal(pose(4,0,0,true),'')
  pose(5,1,0,false,1)
  assert.ok(mouth.toArray().every(Number.isFinite))
  for(const mesh of model.children){
   assert.ok(mesh.isSkinnedMesh)
   mesh.skeleton.update()
   assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite))
  }
 }
})

test('the spouse lives in the private suite only in the married save and is reachable from every room',()=>{
 const s={...fresh(),spouse:'amir'}
 assert.equal(castlePrince(JSON.parse(JSON.stringify(s))),stops.amir)
 assert.equal(castlePrince(fresh()),null)
 assert.equal(castlePrince({spouse:'spa'}),null)
 for(const room of rooms){
  const p={x:room.x,z:room.z}
  for(const point of hallRoute(p,visitPrince))walkHall(p,point.x-p.x,point.z-p.z)
  assert.ok(Math.hypot(p.x-princeSpot.x,p.z-princeSpot.z)<1.92)
 }
 const noop=()=>{}
 let choices,visit
 const api={p:{inside:true},card:(pic,name,fn)=>({name,fn}),show:(id,title,detail,list)=>{choices=list},
  closeCard:noop,go:noop,visitStore:key=>{visit=key}}
 social(s,api).town()
 choices.find(item=>item?.name.includes('Amir')&&item.name.includes('Castle')).fn()
 assert.equal(visit,s.spouse)
 social(s,api).court(stops.amir)
 assert.ok(choices.some(item=>item.name==='Dance together'))
 social(s,api).court(stops.kai)
 assert.ok(choices.every(item=>item.name!=='Dance together'))
})

test('an early sea turtle outing leads through the missing cooks and back to Berry ice',()=>{
 let s=fresh()
 s.pets=animals.slice(0,21).map(({id})=>({id,site:id}))
 s.goal=s.goalSite=24
 prepareGoal(s)
 assert.match(lessonHint(s),/Arctic wolf teaches Berry ice/)
 // The polar bear teaches the sandwich required to adopt the Arctic wolf.
 for(const id of [21,23]){
  assert.equal(s.goal,id)
  assert.equal(s.pendingSite,24)
  const a=destination(s)
  assert.ok(make(s,'cloth',favorite(s,a)))
  assert.ok(make(s,'food',a.food))
  assert.ok(offer(s,a))
  s.guest.name='Pip'
  s=JSON.parse(JSON.stringify(s))
  prepareGoal(s)
  deliver(s)
  prepareGoal(s)
 }
 assert.equal(s.pendingSite,undefined)
 assert.equal(destination(s),animals[24])
 s.stock.fill(0)
 assert.ok(make(s,'food',12))
 assert.equal(s.bag[animals[24].food],1)
 assert.ok(make(s,'cloth',favorite(s,animals[24])))
 assert.ok(offer(s,animals[24]))
})

test('an already learned recipe stays available, including legacy unlocks',()=>{
 const s={...fresh(),goal:24,legacyFoods:[12],pets:[{id:20}]}
 prepareGoal(s)
 assert.equal(s.goal,24)
 assert.equal(lessonHint(s),'')
 assert.ok(make(s,'food',12))
})

test('every species has one Friends filter and the middle All button restores it',()=>{
 const ids=friendGroups.flatMap(([,ids])=>ids)
 assert.deepEqual(ids.sort((a,b)=>a-b),animals.map(a=>a.id))
 const filter=colorFilter(friendGroups.length)
 filter.toggle(0)
 assert.deepEqual(friendGroups.filter((_,i)=>filter.has(i)).map(([name])=>name),['Birds'])
 filter.toggle(-1)
 assert.ok(filter.has(-1))
})

test('the castle library remembers sightings, plants, prices and older residents without revealing the invasion',()=>{
 const s=fresh(),owl=46
 s.pets=[{id:12,name:'Pip'}]
 assert.equal(volumes(s).length,4)
 assert.ok(!volumes(s)[0].pages.some(p=>p.id===13))
 const a=sites[owl]
 const plants=new Map([[Math.floor(a.x/22)+'/'+Math.floor(a.z/22)+'/herbs',[{...a,type:firstHerb}]]])
 const entries=[{a,i:owl,dx:0,dz:0}]
 for(let i=0;i<2;i++)observe(s,a,entries,plants)
 visit(s,bikeShop)
 const loaded=JSON.parse(JSON.stringify(s))
 restoreJournal(loaded)
 assert.deepEqual(loaded.journal.sites,[12,owl])
 assert.ok(loaded.journal.visits.includes('bike'))
 assert.equal(volumes(loaded)[3].pages[0].plant,0)
 assert.ok(volumes(loaded)[0].pages.some(p=>p.id===13))
 assert.deepEqual(volumes(loaded)[1].pages.find(p=>p.id===3).map.pins,[12,owl])
 loaded.siege={stage:'warning'}
 assert.equal(volumes(loaded)[4].title,'Wartime preparations')
})
test('all atlas markers fall inside their regional maps and a plan follows the selected sibling',()=>{
 for(const [i,a] of sites.entries()){
  const {x,z,width,height}=mapBounds(region(i))
  assert.ok(a.x>x&&a.x<x+width&&a.z>z&&a.z<z+height)
 }
 const s=fresh()
 s.pets=animals.slice(0,14).map(({id})=>({id}))
 s.pendingSite=46
 prepareGoal(s)
 assert.equal(destination(s),sites[46])
 s.mapPin={x:12000,z:0}
 restoreJournal(s)
 assert.equal(s.mapPin,undefined)
})

import {setLandmarks} from './game/world.mjs'
import {supplies,portGate,launchPad} from './game/voyage.mjs'
import {memorial} from './game/town.mjs'

test('every part, the memorial and spaceport can be reached and left by bicycle',()=>{
 setLandmarks(true,true)
 try{
  assert.equal(clear(launchPad.x,launchPad.z),false)
  for(const point of [...supplies,portGate,memorial]){
   checkTrip({x:0,z:187.18},point)
   checkTrip(point,home)
  }
  checkTrip(supplies[0],supplies[1])
  checkTrip(supplies[2],supplies[3])
 }finally{setLandmarks(false)}
})
