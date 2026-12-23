import {onFloor} from './game/castlePlan.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,animals,homeSite,firstFriend,make,offer,deliver,favorite,garment,shades} from './game/rules.mjs'
import {petNames} from './game/pictures.mjs'
import {beds} from './game/hall.mjs'
import {occupiedSites,route,freePosition,sites,prepareGoal,destination} from './game/world.mjs'
import {beginCampaign,assignment,posts,trip,buildPost,muster,answer,rescue,victory,validCampaign} from './game/campaign.mjs'
import {siegeView} from './game/siegeView.mjs'
import {Matrix4,Vector3} from './game/vendor/three.module.js'
import {princeDialogue} from './game/names.mjs'
import {warning,demand,protest} from './game/campaign.mjs'
import {readFileSync} from 'node:fs'
import {voiceScript} from './prince-lines.mjs'
import {advice,sentences,voyageLines} from './game/dialogue.mjs'
import {battlefield,advanceBattle,strength} from './game/battle.mjs'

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
test('each prince sentence has a complete independently decodable MP3 range',()=>{
 const read=name=>readFileSync(new URL('./game/'+name,import.meta.url))
 const names=JSON.parse(read('names.json'))
 for(const line of [warning,demand,protest])assert.ok((names[line][1]-names[line][0])/8000>3,line)
 for(const [bank,script] of [['prince',voiceScript()],['voyage',Object.values(voyageLines)]]){
 const index=JSON.parse(read(bank+'.json')),data=read(bank+'.mp3')
 assert.deepEqual(Object.keys(index).sort(),script.sort())
 let offset=0
 for(const [line,[start,end]] of Object.entries(index)){
  assert.equal(start,offset,line)
  assert.equal(data[start+4],0,line)
  assert.ok(end-start>1400,line)
  // 56 kbps mono MPEG-2 layer III at 22,050 Hz, with optional single-byte padding.
  while(offset<end){
   assert.equal(data.readUInt16BE(offset),0xfff3,line)
   assert.equal(data[offset+2]&0xfc,0x70,line)
   offset+=Math.floor(72000*56/22050)+((data[offset+2]>>1)&1)
  }
  assert.equal(offset,end,line)
 }
 assert.equal(offset,data.length)
 }
})

test('replay ignores cancelled audio and the last sentence triggers exactly one cut',async t=>{
 const {enableNames,princeDialogue,sayName,princeVoice}=await import('./game/names.mjs?voiceTest')
 const sources=[],wait=()=>new Promise(resolve=>setTimeout(resolve,12))
 const audio={
  state:'running',currentTime:4,addEventListener(){},
  async decodeAudioData(data){return {duration:data.byteLength/7000}},
  createBufferSource(){
   const source={connect(){},disconnect(){},stop(){this.stopped=true},
    start(at,offset,duration){Object.assign(this,{at,offset,duration})}}
   sources.push(source)
   return source
  }
 }
 t.mock.method(globalThis,'fetch',async path=>{
  const data=readFileSync(new URL('./game/'+path.split('?')[0],import.meta.url))
  return {json:async()=>JSON.parse(data),arrayBuffer:async()=>Uint8Array.from(data).buffer}
 })
 enableNames(audio)
 let cuts=0
 const shot=princeDialogue(warning,true,()=>cuts++)
 await wait()
 assert.ok(sources[0].duration>4)
 shot.play()
 await wait()
 assert.ok(sources[0].stopped)
 sources[0].onended()
 shot.update(1)
 assert.equal(cuts,0)
 assert.ok(shot.speaking)
 sources[1].onended()
 shot.update(.4)
 shot.update(10)
 assert.equal(cuts,1)
 const text=advice(fresh(),animals[31],true)
 const outing=princeDialogue(text,true)
 await wait()
 const queue=sources.slice(2)
 assert.equal(queue.length,sentences(text).length)
 assert.equal(queue[1].at,queue[0].at+queue[0].duration)
 queue[0].onended()
 assert.ok(outing.speaking)
 sayName(null)
 assert.ok(queue.slice(1).every(source=>source.stopped))
 const voices=[{lang:'en-US',name:'Zira'},{lang:'en-US',name:'Microsoft David',localService:true}]
 assert.equal(princeVoice(voices),voices[1])
 assert.equal(princeVoice([{lang:'en-AU',name:'James Natural',localService:true},...voices]),voices[1])
})

test('the muted warning advances automatically once, with time to read',()=>{
 let transitions=0
 const voice=princeDialogue(warning,false,()=>transitions++)
 voice.update(4)
 assert.equal(transitions,0)
 voice.update(1)
 voice.update(5)
 assert.equal(transitions,1)
})

test('four columns approach the camera and the reverse shot follows them to the gate',()=>{
 const shot=siegeView(household(),'march')
 let z,camera
 const renderer={clear(){},render(scene,lens){
  const army=scene.getObjectByName('Marching army'),mesh=army.children.find(m=>m.count===36)
  assert.ok(army.children.length<50)
  assert.ok(scene.getObjectByName('Royal collector').position.z<army.position.z-17)
  const part=new Matrix4(),files=new Set(),rows=new Set()
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,part)
   files.add(part.elements[12])
   rows.add(part.elements[14])
  }
  assert.equal(files.size,4)
  assert.equal(rows.size,9)
  camera=lens;z=army.position.z
 }}
 shot.draw(renderer,1.6,0)
 assert.ok(camera.position.z>z)
 const first=z
 shot.draw(renderer,1.6,5)
 assert.ok(z>first&&z<camera.position.z)
 shot.draw(renderer,1.6,1)
 assert.ok(camera.position.z<z)
 const middle=z
 shot.draw(renderer,1.6,5)
 assert.ok(z>middle&&z<10)
 camera.updateMatrixWorld()
 const gate=new Vector3(0,2,10.6).project(camera)
 assert.ok(Math.abs(gate.x)<.6&&Math.abs(gate.y)<.6&&gate.z<1)
 const final=z
 shot.draw(renderer,1.6,30)
 assert.equal(z,final)
 shot.dispose()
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
 assert.ok(beds(s.pets).every(b=>onFloor(b.x,b.z)))
})
test('all three fields can be cleared with assisted slashes even after every ally collapses',()=>{
 for(const kind of ['training','battle','rescue']){
  const s=prepared()
  // Use a minimum-size household so this also exercises the lone rider's recovery.
  s.pets=[...s.pets.slice(0,22),s.pets[42],s.pets[44],s.pets[40]]
  s.siege.recruits=[22,23,24]
  const f=battlefield(s,kind)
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

test('the prince notices the actual outfit, wardrobe, lessons and food before giving advice',()=>{
 const tiger=animals[44],s=household()
 assert.match(advice(s,tiger),/The tiger likes lilac\. This would be a lovely chance to sew a new lilac dress\./)
 s.closet.push(garment(4,7))
 assert.match(advice(s,tiger),/that lilac outfit you made/)
 s.color=4;s.bag[tiger.food]=1
 const ready=advice(s,tiger,true)
 assert.match(ready,/wearing just the right color/)
 assert.match(ready,/brought a golden mango sandwich/)
 assert.doesNotMatch(ready,/sew|whistle/)
 const beginner=fresh()
 assert.doesNotMatch(advice(beginner,tiger,true),/sew/)
 beginner.start=5
 assert.match(advice(beginner,animals[0],true),/squirrel likes orange/)
})

test('every reachable introduction and wardrobe suggestion has a matching recorded sentence',()=>{
 const bank=new Set(voiceScript())
 for(const [start] of shades.entries())for(const a of sites){
  const s={...fresh(),start}
  for(const state of [s,{...s,pets:animals},{...s,color:favorite(s,a),bag:s.bag.map(()=>1)},
   {...s,closet:[garment(favorite(s,a),1)]}]){
   for(const line of sentences(advice(state,a,true)))assert.ok(bank.has(line),line)
  }
 }
})

test('the charge starts outside striking distance and an unarmed collector recovers after three seconds',()=>{
 const s=prepared(),f=battlefield(s,'battle')
 assert.equal(f.foes.length,54)
 assert.ok(Math.max(...f.foes.map(a=>a.z))+18<Math.min(...f.allies.map(a=>a.z)))
 assert.ok(f.general.z<Math.min(...f.foes.map(a=>a.z)))
 assert.deepEqual([40,42,47,44,1].map(i=>strength(i).hp),[5,5,4,3,1])
 assert.deepEqual([40,42,47,44,1].map(i=>strength(i).power),[1,3,3,3,1])
 assert.ok(strength(1).bird&&!strength(20).bird)
 advanceBattle(f,.05,0,-1,false)
 assert.ok(f.rider.speed>0&&f.rider.z< -2)
 Object.assign(f.rider,{x:f.general.x,z:f.general.z+1,speed:0})
 advanceBattle(f,.05,0,0,true)
 assert.equal(f.general.down,3)
 for(let i=0;i<59;i++)advanceBattle(f,.05,0,0,false)
 assert.ok(f.general.down>0)
 advanceBattle(f,.06,0,0,false)
 assert.equal(f.general.down,0)
 assert.ok(f.general.walk)
 s.siege.stage='battle'
 victory(s,f.allies)
 assert.deepEqual(s.siege.honors,f.allies.map(a=>a.q.name))
 assert.equal(s.siege.victoryCount,s.pets.length)
})

import {checkSky,collect,assemble,startFlight,land,supplies,validVoyage} from './game/voyage.mjs'
import {upgrade} from './game/rules.mjs'

test('five friends reveal the planet and the sixth brings the letter, with a fallback for completed collections',()=>{
 const s=prepared()
 answer(s,false);victory(s);s.siege.stage='won'
 for(let i=1;i<=6;i++){
  s.pets.push({id:0,site:39+i,name:'Friend '+i})
  assert.equal(checkSky(s,false),i>=5)
  if(i===5){
   assert.equal(s.voyage.phase,'discovery')
   s.voyage.phase='waiting'
   assert.equal(checkSky(s,false),false)
  }
 }
 assert.equal(s.voyage.phase,'letter')
 delete s.voyage;delete s.siege.victoryCount
 upgrade(s)
 assert.equal(s.siege.victoryCount,s.pets.length)
 assert.equal(checkSky(s,false),false)
 assert.equal(checkSky(s,true),true)
 s.voyage.phase='waiting'
 assert.equal(checkSky(s,true),true)
 assert.equal(s.voyage.phase,'letter')
})

test('parcels need a visit, persist through reloads, cannot be spent twice and gate each launch',()=>{
 let s=prepared()
 answer(s,false);victory(s);s.siege.stage='won'
 checkSky(s,true)
 for(const [phase,i] of [['optics',0],['port',2]]){
  s.voyage.phase=phase
  assert.equal(assemble(s.voyage),false)
  assert.equal(startFlight(s.voyage),false)
  assert.equal(collect(s,{x:0,z:180}),undefined)
  assert.equal(collect(s,{...supplies[i],inside:true}),undefined)
  for(const item of [supplies[i+1],supplies[i]]){
   s.voyage.trip=item.i
   s=JSON.parse(JSON.stringify(s))
   assert.ok(validVoyage(s))
   assert.equal(collect(s,item),item)
   assert.equal(collect(s,item),undefined)
  }
  assert.equal(assemble(s.voyage),true)
  assert.equal(assemble(s.voyage),false)
 }
 for(let i=0;i<4;i++){
  assert.equal(startFlight(s.voyage),true)
  s=JSON.parse(JSON.stringify(s))
  assert.ok(validVoyage(s))
  assert.ok(land(s.voyage))
  assert.equal(land(s.voyage),false)
 }
 assert.equal(s.voyage.phase,'credits')
 assert.ok(validVoyage(s))
 s.voyage.tests=4
 assert.equal(validVoyage(s),false)
})

test('a postwar collection with every species still gets guidance to regional friends',()=>{
 const s=household(50)
 s.siege.stage='won';s.goal=-1
 upgrade(s);prepareGoal(s)
 assert.equal(s.goalSite,40)
 assert.equal(destination(s),sites[40])
 assert.equal(s.siege.honors.length,50)
 s.pets.push({id:0,site:40,name:'Fern'})
 upgrade(s)
 assert.equal(s.siege.honors.length,50)
})
