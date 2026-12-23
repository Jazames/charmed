import {hasPort,portGate} from './voyage.mjs'
import {animalTrip} from './world.mjs'
import {greetings,invitation,foodThanks,packed} from './dialogue.mjs'
import {animals,foods,word,goods,job} from './rules.mjs'
import {icon,petLabel} from './pictures.mjs'
import {ponyId} from './bikes.mjs'
import {stops,princes,rides,castlePrince,courting,memorial} from './town.mjs'

/// <summary>Store pet visits on individual residents, independent of the adoption baskets.</summary>
export function social(s,{p,card,show,go,closeCard,save,toast,sound,effect,visitStore,friends,nearby,playInPark,spaDay,approachRoom,startOuting,ridePony}){
 let carried=s.pets[s.carry]
 /// <summary>Lead the rider directly to a shop or a named prince.</summary>
 function town(companion=carried){
  const list=Object.entries(stops).filter(([key,stop])=>!princes.includes(stop)||courting(s)||s.spouse===key).map(([key,stop])=>{
   const home=stop===castlePrince(s)
   const tile=card(home?'🏰':stop.icon,stop.name+(home?'<small>Castle</small>':''),()=>visitStore(key))
   if(princes.includes(stop))tile.say=stop.name
   return tile
  })
  if(s.siege?.stage==='won')list.push(card(memorial.icon,memorial.name,()=>visitStore('memorial')))
  if(hasPort(s))list.push(card(portGate.icon,portGate.name,()=>visitStore('spaceport')))
  show('town','Bell Town',companion?'Where shall we take '+companion.name+'?':'Pick up a pet in the castle to bring them along.',[...list,closeCard(go)],go,companion)
 }
 /// <summary>Keep the player in the activity until they choose to leave.</summary>
 function activity(kind,q,heading,detail,exit,food){
  const visit={kind,food,park:exit===playground,thrown:performance.now()/1000}
  const list=[card('♥','Done',exit,'main')]
  if(kind==='catch')list.unshift(card('🎾','Throw',()=>{
   const now=performance.now()/1000
   if(now-visit.thrown<1.72)return
   visit.thrown=now;effect('choose')
  },'main'))
  show('activity',heading,detail,list,exit,q,0,visit)
  if(q)nearby('hello',q.id,0,0,0)
  sound(659,784,988)
 }
 /// <summary>Share exactly one item from the bag, with the same food picture as the kitchen.</summary>
 function snacks(exit,give,person){
  const list=s.bag.flatMap((n,i)=>n?[{...card(icon(foods[i]),word(foods[i])+' ×'+n,()=>{
   if(s.bag[i]<1)return
   s.bag[i]--;give(i)
  }),recipe:i}]:[])
  const prompt=person?(list.length?greetings.snack:greetings.empty):(list.length?'Choose one to share.':'Pack food in the castle kitchen first.')
  show('snacks','Pick a snack',prompt,[...list,closeCard(exit)],exit,carried,0,{person})
 }
 /// <summary>Serve a packed treat to the pet at the dining table.</summary>
 function shareMeal(q=carried,exit=go){
  if(q)return snacks(exit,food=>{
   save();effect('nibble')
   activity('snack',q,'Snack time!',q.name+' loves '+word(foods[food])+'.',exit,food)
  })
  const list=s.pets.flatMap(pet=>pet.away?[]:[{...card(icon(animals[pet.id].label),petLabel(pet.name),()=>shareMeal(pet)),friend:pet}])
  show('invitePet','Dining room',list.length?'Who wants a snack?':'Bring a pet home first.',[...list,closeCard(go)],go)
 }
 /// <summary>Show play choices for one particular pet, even when two friends share a species.</summary>
 function petMenu(i){
  const q=s.pets[i],back=()=>petMenu(i),list=[]
  const host=Object.hasOwn(stops,q.away)?stops[q.away]:null
  if(host){
   list.push(card(host.icon,'Visit '+host.name,()=>visitStore(q.away)),card('🏰','Call home',()=>{
    delete q.away;go();toast(q.name+' is back home!')
   }))
   return show('pet',petLabel(q.name),q.name+' is visiting '+host.name+'.',[...list,closeCard(go)],go,q)
  }
  const holding=s.carry===i
  if(q.id===ponyId)list.push(card('🐴','Ride '+q.name,()=>ridePony(q),'main'))
  list.push(card('🐾',holding?'Send home':'Pick up',()=>{
   if(holding)delete s.carry
   else{
    s.carry=i
    if(!p.bike)p.face=p.yaw
   }
   go();toast(holding?q.name+' is home.':'♥ '+q.name+' · '+(document.body.dataset.input==='pad'?'RS':'P')+' to play')
  },'main'),
   card('🎾','Play catch',()=>activity('catch',q,'Catch, '+q.name+'!','Throw the ball and watch it bounce back.',back)),
   card('🥪','Share food',()=>shareMeal(q,back)))
  if(!s.guest){
   for(const key of ['spa','play']){
    const place=stops[key]
    list.push(card(place.icon,'Take to '+place.name,()=>{s.carry=i;visitStore(key)}))
   }
   if(p.inside)list.push(card('♟','Game room',()=>approachRoom('games')))
   list.push(card('👑','Visit a prince',()=>{s.carry=i;save();town(q)}))
  }
  show('pet',petLabel(q.name),job(q.id)+' · '+word(goods[q.id]),[...list,closeCard(go)],go,q,holding&&q.id!==ponyId?1:0)
 }
 /// <summary>Return a checked-in pet, leaving any previous companion safe at home.</summary>
 function pickup(q){
  delete q.away;s.carry=s.pets.indexOf(q)
  go();toast('♥ '+q.name+' is coming along!')
 }
 /// <summary>Play four treatments once. Replaying a montage never checks the pet in twice.</summary>
 function treatment(q,petOnly,exit){
  const title=petOnly?q.name+' at the spa':q?'Spa day with '+q.name:'Willow Spa'
  const replay=()=>{spaDay(s,q,petOnly);sound(659,784,988)}
  show('spaDay',title,'Bubble bath',[
   card('↻','Replay',replay),card('♥','Done',exit,'main')
  ],exit,null,1)
  replay()
 }
 /// <summary>Offer separate check-ins for the player, the companion or both together.</summary>
 function spa(){
  const list=[card('💧','Just me',()=>treatment(null,false,spa))]
  const guest=s.pets.find(q=>q.away==='spa')
  if(carried){
   list.push(card('💕','Spa together',()=>treatment(carried,false,spa)))
   if(!guest)list.push(card('🐾','Drop off '+carried.name,()=>{
    carried.away='spa';delete s.carry;save()
    treatment(carried,true,go)
   }))
  }
  if(guest)list.push({...card(icon(animals[guest.id].label),'Pick up '+guest.name,()=>pickup(guest),'main'),friend:guest})
  show('spa','Willow Spa',guest?guest.name+' is ready to go home.':carried?'Who is checking in? A pet dropped off stays here until pickup.':'Come alone or bring a pet from Friends.',[...list,closeCard(go)],go,guest||carried)
 }
 /// <summary>Invite an available castle pet without disturbing the adoption baskets or other visits.</summary>
 function invite(ride){
  const list=s.pets.flatMap((q,i)=>q.away?[]:[{...card(icon(animals[q.id].label),petLabel(q.name),()=>{
   s.carry=i;save();carried=q
   if(ride)play(ride)
   else playground()
  }),friend:q}])
  show('invitePet','Play with a pet',list.length?'Who should join you?':'Bring a friend home or pick one up from their visit first.',[...list,closeCard(playground)],playground)
 }
 /// <summary>Switch between a shared ride and watching a pet from the side.</summary>
 function play(ride,petOnly=false){
  if(ride.kind==='seesaw'&&!carried)return invite(ride)
  const restart=()=>{
   playInPark(s,ride.kind,petOnly)
   if(carried)nearby('hello',carried.id,0,0,0)
  }
  const back=()=>playground(ride),slide=ride.kind==='slide'
  const list=[]
  if(slide)list.push(card('↻','Again',restart,'main'))
  if(carried&&ride.kind!=='seesaw')list.push(card('🐾',petOnly?'Ride together':carried.name+' only',()=>play(ride,!petOnly)))
  list.push(card('🎠','Other rides',back),card('♥','Done',go))
  const title=petOnly?carried.name+' on the '+ride.name.toLowerCase():ride.name+(carried?' with '+carried.name:'')
  show('parkRide',title,'',list,back)
  restart()
 }
 /// <summary>Use the same park for guided trips and walking up to individual rides.</summary>
 function playground(near){
  const list=rides.map((ride,i)=>card(['✦','♫','↔'][i],ride.name,()=>play(ride)))
  if(carried)list.push(card('🎾','Catch',()=>activity('catch',carried,'Catch, '+carried.name+'!','One more toss!',playground)))
  else list.push(card('🐾','Call a pet',()=>invite()))
  list.push(card('↩','Leave',go))
  show('park','Bell Town Park','',list,go,null,Math.max(0,rides.indexOf(near)))
  playInPark(s)
 }
 /// <summary>Keep each prince’s gifts and courtship separate in this flower slot.</summary>
 function court(person,reply='',present=null){
  const key=Object.keys(stops).find(k=>stops[k]===person)
  if(!courting(s)&&s.spouse!==key)return show('court',person.name,'Away from town.',[card('↩','Leave',go)],go)
  const hearts=s.hearts??={}
  const score=hearts[key]||0,married=person===castlePrince(s)
  const back=()=>court(person)
  const guest=s.pets.find(q=>q.away===key)
  /// <summary>Respond to a gift immediately and unlock a date at three hearts.</summary>
  function thanks(gift,present){
   hearts[key]=Math.min(3,score+1)
   const treat={leo:[21,5,18],amir:[7,14,26],kai:[2,12,29]}[key][score]
   if(treat!=null){
    s.bag[treat]++
    present.returnFood=treat
   }
   save();sound(523,659,784)
   court(person,gift+' '+(treat!=null?packed(treat):greetings.anotherDance),present)
  }
  const list=[
   card('🌷','Give flowers<small>'+(s.bouquets?'💐 ×'+s.bouquets:'1 coin')+'</small>',()=>{
    if(s.bouquets)s.bouquets--
    else if(s.coins>0)s.coins--
    else return toast('Sell a good for a coin at the castle.')
    thanks(greetings.flowers,{flowers:true})
   }),
   card('🥪','Give food',()=>snacks(back,i=>thanks(foodThanks(i),{food:i}),person))
  ]
  if(guest)list.push({...card(icon(animals[guest.id].label),'Take '+guest.name+' home',()=>pickup(guest)),friend:guest})
  else if(carried)list.push(card(icon(animals[carried.id].label),'Gift '+carried.name,()=>{
   const question='Let '+carried.name+' stay with '+person.name+'?'
   show('gift',question,greetings.hello,[
    closeCard(back),card('♥','Give '+carried.name+'<small>Take your friend home any time.</small>',()=>{
     const q=carried;q.away=key;delete s.carry;carried=null;thanks(greetings.pet,{pet:q})
    })
   ],back,carried,0,{person})
  }))
  else list.push(card('🐾','Gift a pet',()=>toast('Pick up a pet in the castle first.')))
  const trip=!s.guest&&animalTrip(s,person)
  if(trip){
   const a=trip.animal
   list.push(card(icon(a.label),'Ride together<small>'+word(a.label)+'</small>',()=>startOuting(person,trip)))
  }
  if(married||score===3)list.unshift(card('🎻','Dance together',()=>{
   show('date','A royal dance',greetings.date,[card('♥','Done',back)],back,null,0,{person})
   sound(587,740,880,1175)
  },'main'))
  const welcome=trip?greetings.homeRide:greetings.homeDance
  const hello=trip?invitation(trip.animal):score===3?greetings.dance:score?greetings.again:greetings.hello+' '+greetings.meet
  const title=present?.pet?person.name+' & '+present.pet.name:married?'💍 '+person.name:person.name+'  '+'♥'.repeat(score)+'♡'.repeat(3-score)
  show('court',title,reply||(married?welcome:hello),
   [...list,card('↩','Leave',go,'back')],go,carried,present&&score<3?list.length:0,{person,present,guest})
 }
 /// <summary>Rest until morning or find a favorite pet in the bedroom.</summary>
 function bedroom(){
  const list=[card('🌙','Sleep until morning',()=>{
   s.time=Math.ceil((s.time+1)/1080)*1080
   save();sound(523,659,784)
   show('sleep','Sweet dreams','',[card('☀','Wake up',go)],go,carried)
  })]
  if(s.pets.length)list.push(card('🐾','My pets',()=>friends()))
  show('bedroom','My bedroom','A cozy place to rest.',[...list,closeCard(go)],go,carried)
 }
 /// <summary>Play catch in the castle with the current companion or another available resident.</summary>
 function castleCatch(){
  const playWith=q=>activity('catch',q,'Catch, '+q.name+'!','Throw the ball and watch it bounce back.',go)
  if(carried)return playWith(carried)
  const list=s.pets.flatMap(q=>q.away?[]:[{...card(icon(animals[q.id].label),petLabel(q.name),()=>playWith(q)),friend:q}])
  show('castleCatch','Play catch',list.length?'Choose a playmate.':'Bring a pet home first.',[...list,closeCard(go)],go)
 }
 return {town,petMenu,spa,playground,court,bedroom,castleCatch,shareMeal}
}
