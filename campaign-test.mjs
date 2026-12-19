import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,animals,homeSite,firstFriend,make,offer,deliver,favorite} from './game/rules.mjs'
import {petNames} from './game/pictures.mjs'
import {beds} from './game/hall.mjs'
import {occupiedSites,route,freePosition} from './game/world.mjs'
import {beginCampaign,assignment,posts,trip,buildPost,muster,answer,rescue,victory,validCampaign} from './game/campaign.mjs'
import {battlefield,advanceBattle} from './game/battle.mjs'

/// <summary>Give each pet an identity and simulate a reload at any checkpoint.</summary>
function household(count=46){
 const s={...fresh(),spouse:'amir',pets:animals.slice(0,count).map(({id})=>({id,name:petNames[id],site:homeSite(id),rare:id===8}))}
 beginCampaign(s)
 return s
}
/// <summary>Exercise the same gates as the prince's quest cards.</summary>
function prepared(){
 const s=household(),w=s.siege
 w.stage='prepare'
 for(const post of posts){
  assert.equal(assignment(s).post,post)
  w.riding=true;s.carry=0
  assert.equal(buildPost(s,post),false)
  s.carry=assignment(s).i
  assert.equal(trip(structuredClone(s)),post)
  assert.equal(buildPost(s,{x:0,z:190}),false)
  assert.ok(buildPost(s,post))
 }
 assert.equal(assignment(s).icon,'🧵')
 w.uniform=2
 assert.equal(assignment(s).icon,'⚔️')
 w.trained=true
 for(const id of [42,44,40]){
  assert.equal(assignment(s).id,id)
  assert.ok(muster(s))
 }
 assert.equal(w.stage,'messenger')
 return s
}
test('the prince warns once at 25, including a two-basket arrival and a late wedding',()=>{
 const s=household(24)
 assert.equal(s.siege,undefined)
 delete s.spouse;s.pets.push(...household().pets.slice(24,26))
 assert.equal(beginCampaign(s),undefined)
 s.spouse='leo'
 assert.equal(beginCampaign(s).stage,'warning')
 s.siege.stage='march'
 assert.equal(beginCampaign(s).stage,'march')
})
test('all work sites have a usable trail and badger prerequisites can be followed',()=>{
 const s=household(25)
 s.siege.stage='prepare';s.siege.posts=[11]
 assert.equal(assignment(s).teacher.id,45)
 for(const post of posts){
  assert.ok(freePosition(post))
  assert.ok(route({x:0,z:187},post).length>0)
 }
})
test('each separate objection can be heeded without losing anything',()=>{
 for(let i=0;i<3;i++){
  const s=prepared(),expected=structuredClone(s.pets)
  for(let j=0;j<i;j++)answer(s,true)
  assert.equal(s.siege.stage,['messenger','prince','pets'][i])
  answer(s,false)
  assert.equal(s.siege.stage,'battle')
  assert.deepEqual(s.pets,expected)
  assert.ok(victory(s));assert.equal(s.siege.stage,'capture')
 }
})
test('surrender empties the larder, keeps the first pet, and restores every captive only once',()=>{
 let s=prepared()
 s.stock[2]=4;s.stock[3]=2;s.bag[3]=5;s.pets[0].away='spa';s.pets[6].away='leo';s.carry=8
 for(let i=0;i<3;i++)answer(s,true)
 s=JSON.parse(JSON.stringify(s))
 assert.ok(validCampaign(s,q=>!!q.name))
 assert.deepEqual(s.pets,household(1).pets)
 assert.equal(s.spouse,undefined)
 assert.equal(occupiedSites(s).size,1)
 assert.equal(s.bag.reduce((a,b)=>a+b),0)
 assert.equal(s.stock[2],0);assert.equal(s.stock[3],2)
 s.siege.stage='lost'
 const newTeam=household().pets.slice(1,24)
 s.pets.push(...newTeam.slice(0,-1))
 assert.equal(rescue(s),false)
 s.pets.push(newTeam.at(-1));assert.ok(rescue(s))
 assert.ok(victory(s));assert.equal(victory(s),false)
 assert.equal(s.spouse,'amir')
 assert.deepEqual(s.pets,[...household().pets,...newTeam])
 assert.equal(s.siege.stage,'reunion')
 assert.ok(validCampaign(s,q=>!!q.name))
 assert.ok(beds(s.pets).every(b=>Math.abs(b.x)<=8.64))
})
test('all three fields can be cleared with assisted slashes even after every ally collapses',()=>{
 for(const kind of ['training','battle','rescue']){
  const s=prepared(),f=battlefield(s,kind)
  if(kind!=='training'){
   for(let i=0;i<450;i++)advanceBattle(f,.04,0,0,false)
   assert.ok(f.allies.some(a=>a.down>0))
   assert.ok(f.foes.some(a=>a.down>0))
   assert.ok(f.left>0)
  }
  for(let i=0;i<1800&&f.left;i++)advanceBattle(f,.04,0,0,true)
  assert.equal(f.left,0)
  assert.equal(f.rider.hp,undefined)
  assert.ok(s.pets.every(q=>q.hp===undefined))
 }
})

test('a surrendered household can rebuild to 24 with normal food and clothing progression',()=>{
 const s=prepared()
 for(let i=0;i<3;i++)answer(s,true)
 s.siege.stage='lost'
 while(s.pets.length<24){
  const a=firstFriend(s,animals[s.goal])
  assert.ok(make(s,'cloth',favorite(s,a)))
  assert.ok(make(s,'food',a.food))
  assert.ok(!occupiedSites(s).has(homeSite(a.id)))
  assert.ok(offer(s,a))
  s.guest.name=petNames[s.pets.length+46]
  deliver(s)
 }
 assert.ok(rescue(s))
 const restored=JSON.parse(JSON.stringify(s))
 assert.ok(validCampaign(restored,q=>!!q.name))
 assert.ok(victory(restored))
 assert.equal(restored.pets.length,69)
})

test('reject incomplete campaigns and malformed prisoner records before importing',()=>{
 const s=prepared()
 assert.ok(validCampaign(s,q=>!!q.name))
 const broken=structuredClone(s)
 broken.siege.recruits.pop()
 assert.equal(validCampaign(broken,q=>!!q.name),false)
 for(let i=0;i<3;i++)answer(s,true)
 s.siege.captured.pets[0].name=''
 assert.equal(validCampaign(s,q=>!!q.name),false)
})
