import {animals,foods,word,goods,job} from './rules.mjs'
import {icon,petLabel} from './pictures.mjs'
import {stops,princes} from './town.mjs'

/// <summary>Store pet visits on individual residents, independent of the adoption baskets.</summary>
export function social(s,{p,card,show,go,closeCard,save,toast,sound,effect,visitStore,friends,preview,nearby}){
 const carried=s.pets[s.carry]
 /// <summary>Lead the rider directly to a shop or a named prince.</summary>
 function town(companion=carried){
  const list=Object.entries(stops).map(([key,stop])=>{
   const tile=card(stop.icon,stop.name,()=>visitStore(key))
   if(princes.includes(stop))tile.say=stop.name
   return tile
  })
  show('town','Bell Town',companion?'Where shall we take '+companion.name+'?':'Pick up a pet in the castle to bring them along.',[...list,closeCard(go)],go,companion)
 }
 /// <summary>Keep the player in the activity until they choose to leave.</summary>
 function activity(kind,q,heading,detail,exit,food){
  const visit={kind,food,thrown:performance.now()/1000}
  const list=[card('♥','Done',exit,'main')]
  if(kind==='catch')list.unshift(card('🎾','Throw',()=>{
   const now=performance.now()/1000
   if(now-visit.thrown<1.72)return
   visit.thrown=now;effect('choose')
  },'main'))
  show('activity',heading,detail,list,exit,q)
  preview(s,q,false,null,null,visit)
  if(q)nearby('hello',q.id,0,0,0)
  sound(659,784,988)
 }
 /// <summary>Share exactly one item from the bag, with the same food picture as the kitchen.</summary>
 function snacks(exit,give){
  const list=s.bag.flatMap((n,i)=>n?[card(icon(foods[i]),word(foods[i])+' ×'+n,()=>{
   if(s.bag[i]<1)return
   s.bag[i]--;give(i)
  })]:[])
  show('snacks','Pick a snack',list.length?'Choose one to share.':'Pack food in the castle kitchen first.',[...list,closeCard(exit)],exit)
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
  list.push(card('🐾',holding?'Send home':'Pick up',()=>{
   if(holding)delete s.carry
   else{
    s.carry=i
    if(!p.bike)p.face=p.yaw
   }
   go();toast(holding?q.name+' is home.':'♥ '+q.name+' · '+(document.body.dataset.input==='pad'?'RS':'P')+' to play')
  },'main'),
   card('🎾','Play catch',()=>activity('catch',q,'Catch, '+q.name+'!','Throw the ball and watch it bounce back.',back)),
   card('🥪','Share food',()=>snacks(back,food=>{
    save();effect('nibble')
    activity('snack',q,'Snack time!',q.name+' loves '+word(foods[food])+'.',back,food)
   })))
  if(!s.guest){
   for(const key of ['spa','play']){
    const place=stops[key]
    list.push(card(place.icon,'Take to '+place.name,()=>{s.carry=i;visitStore(key)}))
   }
   list.push(card('👑','Visit a prince',()=>{s.carry=i;save();town(q)}))
  }
  show('pet',petLabel(q.name),job(q.id)+' · '+word(goods[q.id]),[...list,closeCard(go)],go,q)
 }
 /// <summary>Return a checked-in pet, leaving any previous companion safe at home.</summary>
 function pickup(q){
  delete q.away;s.carry=s.pets.indexOf(q)
  go();toast('♥ '+q.name+' is coming along!')
 }
 /// <summary>Offer separate check-ins for the player, the companion or both together.</summary>
 function spa(){
  const list=[card('💧','Just me',()=>activity('spa',null,'A little quiet time','Relax in the warm bubbles.',spa))]
  const guest=s.pets.find(q=>q.away==='spa')
  if(carried){
   list.push(card('💕','Spa together',()=>activity('spa',carried,'Spa day for two','A bubble bath with '+carried.name+'!',spa)))
   if(!guest)list.push(card('🐾','Drop off '+carried.name,()=>{
    carried.away='spa';delete s.carry;save()
    activity('drop',carried,'Pet spa',carried.name+' will stay here until you pick them up.',go)
   }))
  }
  if(guest)list.push({...card(icon(animals[guest.id].label),'Pick up '+guest.name,()=>pickup(guest),'main'),friend:guest})
  show('spa','Willow Spa',guest?guest.name+' is ready to go home.':carried?'Who is checking in?':'Come alone or bring a pet from Friends.',[...list,closeCard(go)],go,guest||carried)
 }
 /// <summary>Play on the swings or throw a ball beside the town shops.</summary>
 function playground(){
  const list=[card('🎠','Swings',()=>activity('swing',carried,'Up we go!',carried?'Swing with '+carried.name+'!':'Enjoy the breeze!',playground))]
  if(carried)list.push(card('🎾','Play catch',()=>activity('catch',carried,'Catch, '+carried.name+'!','One more toss!',playground)))
  show('playground','Bell Playground',carried?'Time to play!':'Bring a pet to play catch, too.',[...list,closeCard(go)],go,carried)
 }
 /// <summary>Keep each prince’s gifts and courtship separate in this flower slot.</summary>
 function court(person){
  const key=Object.keys(stops).find(k=>stops[k]===person)
  const hearts=s.hearts??={}
  const score=hearts[key]||0
  const back=()=>court(person)
  const guest=s.pets.find(q=>q.away===key)
  /// <summary>Respond to a gift immediately and unlock a date at three hearts.</summary>
  function thanks(gift){
   hearts[key]=Math.min(3,score+1);save();sound(523,659,784)
   show('thanks',person.name,'Thank you for '+gift+'! '+(hearts[key]===3?'Will you dance with me?':'Come visit again soon!'),[
    card('♥','Continue',back,'main')
   ],back)
   preview(s,null,false,null,null,{kind:'prince',person})
  }
  const list=[
   card('🌷','Give flowers<small>1 coin</small>',()=>{
    if(s.coins<1)return toast('Sell a good for a coin at the castle.')
    s.coins--;thanks('the flowers')
   }),
   card('🥪','Give food',()=>snacks(back,i=>thanks('the '+word(foods[i]))))
  ]
  if(guest)list.push({...card(icon(animals[guest.id].label),'Take '+guest.name+' home',()=>pickup(guest)),friend:guest})
  else if(carried)list.push(card(icon(animals[carried.id].label),'Gift '+carried.name,()=>{
   show('gift',person.name,'Let '+carried.name+' live with me? You can take your friend home any time.',[
    closeCard(back),card('♥','Give '+carried.name,()=>{
     carried.away=key;delete s.carry;thanks('my new friend '+carried.name)
    })
   ],back,carried)
  }))
  if(score===3)list.unshift(card('🎻','Dance together',()=>{
   show('date','A royal dance',person.name+' saved this dance for you.',[card('♥','Done',back)],back)
   preview(s,null,false,null,null,{kind:'date',person})
   sound(587,740,880,1175)
  },'main'))
  show('court',person.name,'♥'.repeat(score)+'♡'.repeat(3-score)+' · Three hearts unlock a dance.',[...list,closeCard(go)],go)
  preview(s,null,false,null,null,{kind:'prince',person})
 }
 /// <summary>Rest until morning or find a favorite pet in the bedroom.</summary>
 function bedroom(){
  const list=[card('🌙','Sleep until morning',()=>{
   s.time=Math.ceil((s.time+1)/1080)*1080
   go();sound(523,659,784);toast('☀ Good morning!')
  })]
  if(s.pets.length)list.push(card('🐾','My pets',()=>friends()))
  show('bedroom','My bedroom','A cozy place to rest.',[...list,closeCard(go)],go,carried)
 }
 return {town,petMenu,spa,playground,court,bedroom}
}
