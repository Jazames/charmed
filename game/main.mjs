import {expedition} from './expedition.mjs'
import {validVoyage,checkSky,cargo,portGate,hasPort} from './voyage.mjs'
import {openingCredit} from './credit.mjs'
import {sit,seatNear,relax,sittingPose,returnGuest} from './seating.mjs'
import {readLibrary} from './library.mjs'
import {observe,restoreJournal,visit} from './journal.mjs'
import {advice,greetings,foodGift,outfitGift} from './dialogue.mjs'
import {carousel,colorFilter,friendGroups} from './carousel.mjs'
import {orders} from './orders.mjs'
import {jail} from './regiment.mjs'
import {validCampaign,beginCampaign,trip,assignment} from './campaign.mjs'
import {tabletop} from './tabletop.mjs'
import {beatLength} from './waltz.mjs'
import {sayName,enableNames,retryName,princeDialogue} from './names.mjs'
import {social} from './social.mjs'
import {celebrations,guestName,nearestGuest,guestPosition,greet,minimumGuests,invitations,restoreBall,canHost,contribution} from './ball.mjs'
import {wardrobe,garmentPicture} from './clothing/wardrobe.mjs'
import {lane,road,offRoad,bridges} from './paths.mjs'
import {soundscape} from './sound.mjs'
import {launch,advanceFall,standUp} from './fall.mjs'
import {cycle,guide,stop,turnTo} from './cycle.mjs'
import {catalog,bikeFor,ponyId,ridingPony,selectRide,rideFor,basket,price,purchase,validGarage,bikeIcon} from './bikes.mjs'
import {commandHistory,controller} from './controls.mjs'
import {trailLesson,castleLesson,guidePages,showLesson} from './tutorial.mjs'
import {icon,illustrated,petNames,nameBadge,petLabel,nameChoices,chooseName} from './pictures.mjs'
import * as R from './rules.mjs'
import {entries,plantCells,rebuild,restoreWorld,liftPet,workScene,draw,preview,pathDots,spin,brush,fieldScene,playInPark,spaDay} from './view.mjs'
import {home,freePosition,route,advance,feedingSpot,escapeRun,treeImpact,destination,prepareGoal,lessonHint,escortPrince,rideTogether,rideWithPrince,outingGift,inGate,ridingPartners,lunchPartner,sites,occupiedSites} from './world.mjs'
import {rooms,walkHall,hallRoute,visitPrince,princeSpot,entrance,restoreHall,places,annexes,roomAt,worldPoint,localPoint,basin} from './castlePlan.mjs'
import {stepResidents,pickupReach} from './residents.mjs'
import {shops,shop,bikeShop,streetMap,princes,stops,nearbyRide,castlePrince,courting,memorial,sweets} from './town.mjs'
const {animals,foods,colors,styles,goods,shades,word,teacher,favorite}=R
const $=id=>document.getElementById(id),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const dot=i=>'<i style="background:'+colors[i]+'"></i>'
const initial=()=>({x:0,z:180,face:Math.PI,yaw:0,pitch:0,bike:true,steps:0,moving:false,steer:0,lean:0,speed:0,look:0})
let s=R.fresh(),p=initial(),slot=-1,menu='',buttons=[],focus=0,back,keys={},target=null,progress=0,auto=false,path=[]
let table=null,interaction=null,outing=null
let shelf=null,choices=[],repeatAt=0
// Keep short choices on the scene. Long catalogs with a rotating preview use the book layout.
const inWorld=new Set(['story','credits','uniform','combat','pet','activity','court','gift','date','snacks','spa','bedroom','sleep','games','opponents',
 'castleCatch','discover','groom','events','hosts','invitation','kitchen','trade','decor','friends','arrival','name','town','invitePet','bikes','sew','closet'])
let visitor=null,sitting=null,reading=null,transfer=null,tumble=null,usingPad=false,crossing=null,walkTo=null,residents=[],resting=null
let intro,audio,mix,noticeTimer,axis=[0,0,0,0]
const key=i=>'charmed.v1.'+i
/// <summary>Persist the entire household and current location in a single write.</summary>
function save(){
 if(slot>=0&&s.closet.length)try{localStorage.setItem(key(slot),JSON.stringify({...s,castleVersion:2,position:crossing?.saved||p}))}catch{toast('⚠️ Save failed. Export a backup.')}
}
window.addEventListener('pagehide',save)
setInterval(save,5000)
/// <summary>Activate synthesis on the first input permitted by the browser.</summary>
function wake(){
 if(!audio&&window.AudioContext){
  try{
   audio=new AudioContext();mix=soundscape(audio);enableNames(audio)
   audio.addEventListener('statechange',titleVolume)
   titleVolume()
  }
  catch{return}
 }
 if(audio?.state==='suspended')audio.resume().catch(()=>{})
}
const speaker=$('creditSound')
/// <summary>Keep the title music in step with the opening speaker without changing any rider's settings.</summary>
function titleVolume(){
 if(intro||menu!=='slots')return
 const muted=speaker.dataset.choice==='off'
 mix?.pause(muted||graphicsLost)
 speaker.showSound(!muted&&audio?.state==='running')
}
speaker.addEventListener('click',()=>{wake();titleVolume()})
for(let event of ['pointerdown','keydown'])window.addEventListener(event,e=>{
 if(speaker.contains(e.target))return
 wake();retryName()
})
$('enableNames').onclick=()=>{wake();retryName()}
/// <summary>Play a short melody through the effects bus.</summary>
function sound(...notes){if(s.sound)mix?.chime(...notes)}
/// <summary>Keep all effects independent of the music setting.</summary>
function effect(name){if(s.sound)mix?.action(name)}
/// <summary>Pan each animal by its position relative to the camera.</summary>
function nearby(cue,id,distance,x,z){
 if(s.sound)mix?.animal(cue,id,distance,(x*Math.cos(p.yaw)-z*Math.sin(p.yaw))/10)
}
/// <summary>Show a picture hint with an optional text alternative.</summary>
function toast(text,label=''){
 $('notice').hidden=false;$('notice').innerHTML=illustrated(text);clearTimeout(noticeTimer)
 $('notice').title=label
 noticeTimer=setTimeout(()=>$('notice').hidden=true,3300)
}
/// <summary>Represent a pictured menu action with its accessible name and handler.</summary>
function card(pic,name,fn,cls='',label=''){return {pic,name,fn,cls,label}}
const closeCard=fn=>card('↩','Back',fn,'back')
/// <summary>Speak only named choices and never read a card's HTML aloud.</summary>
function readChoice(item){
 if(interaction?.line&&s.sound&&!interaction.voice?.finished)return
 const name=item.say||item.friend?.name||(menu==='name'&&petNames.includes(item.name)&&item.name)
 sayName(s.sound&&s.readNames!==false&&name)
}
/// <summary>Move the highlight and preview the selected card.</summary>
function select(i,audible=true){
 const nodes=choices
 if(!nodes.length)return
 nodes[focus]?.classList.remove('focus');focus=(i+nodes.length)%nodes.length
 nodes[focus].classList.add('focus')
 if(shelf)shelf.highlight(focus)
 else nodes[focus].scrollIntoView({block:'nearest'})
 if(interaction)interaction.choice=buttons[focus]
 else if(buttons[focus].outfit)preview({...s,...buttons[focus].outfit})
 const friend=buttons[focus].friend
 if(!interaction&&friend)preview(s,{id:friend.id,rare:friend.rare??s.rare?.includes(friend.id)})
 readChoice(buttons[focus])
 if(audible)effect('focus')
}
/// <summary>Follow the visible grid, including short rows and full-width buttons.</summary>
function moveFocus(delta){
 if(shelf)return shelf.move(focus,delta)
 const nodes=choices
 if(nodes.length<2)return
 const here=nodes[focus],rows=[...new Set(nodes.map(node=>node.offsetTop))]
 const row=rows.indexOf(here.offsetTop),step=Math.sign(delta)
 const vertical=Math.abs(delta)>1&&rows.length>1
 const y=rows[vertical?(row+step+rows.length)%rows.length:row]
 const line=nodes.filter(node=>node.offsetTop===y)
 if(vertical){
  const gap=node=>Math.abs(node.offsetLeft+node.offsetWidth/2-here.offsetLeft-here.offsetWidth/2)
  select(nodes.indexOf(line.reduce((best,node)=>gap(node)<gap(best)?node:best)))
 }else if(line.length>1){
  select(nodes.indexOf(line[(line.indexOf(here)+step+line.length)%line.length]))
 }
}
/// <summary>Give every dye a keyboard, controller and pointer target on the closet shelf.</summary>
function closetFilters(list,next){
 const preferred=next?favorite(s,next):null
 const state=colorFilter(shades.length,preferred),start=list.length
 for(const color of state.order){
  const label=color<0?'All':shades[color]
  const option=card(color<0?'All':dot(color),'',()=>{
   const selected=shelf.toggle(color)
   if(interaction)interaction.choice=buttons[selected]||{}
  },color<0?'swatch allColors':'swatch',label)
  list.push(option)
 }
 return {preferred,state,start,matches:i=>state.has(list[i].outfit.color),empty:'No outfits in these colors. Try All or sew one.'}
}
/// <summary>Use the closet shelf controls to narrow Friends by animal group.</summary>
function friendFilters(list){
 const state=colorFilter(friendGroups.length),start=list.length
 for(const group of state.order){
  const label=group<0?'All':friendGroups[group][0]
  list.push(card(label,'',()=>shelf.toggle(group),'swatch allColors category',label))
 }
 return {state,start,label:'Filter by animal group',empty:'No friends here yet. Try All.',
  matches:i=>state.has(friendGroups.findIndex(([,ids])=>ids.includes(list[i].friend.id)))}
}
/// <summary>Use a single menu action list for pointer, controller and keyboard.</summary>
function show(id,title,desc,list,cancel=null,q=null,idx=0,scene={}){
 standFromSeat()
 shelf?.dispose();shelf=null
 if(interaction?.theater!==scene.theater)interaction?.theater?.dispose()
 if(interaction?.line)sayName(null)
 outing=null
 if(scene.person&&desc)scene.line=desc
 interaction=(inWorld.has(id)||id==='fit'&&p.inside)?Object.assign(scene,{id,q}):null
 walkTo=null;releaseCamera()
 $('quickPet').hidden=true
 const entering=menu!==id
 if(menu==='slots'&&id!=='slots')mix?.pause(graphicsLost)
 pad.releaseMotion()
 $('notice').hidden=true;stop(p);menu=id;buttons=list;back=cancel;auto=false;keys={};$('hud').hidden=true
 if(id==='library'){
  $('menu').dataset.screen=id
  reading=readLibrary($('menu'),s,{leave:go,store:visitStore,plan:planFriend,rideTo:mapRide,
   turn:()=>effect('page'),readName:name=>readChoice({say:name})})
  return
 }
 const wish=p.inside&&['kitchen','closet','sew','fit','castle'].includes(id)?wishLine(chosenFriend()):''
 const brand=['slots','create'].includes(id)?'<div id="brand">Charmed<span>A BICYCLE FAIRY TALE</span></div>':''
 const heading='<h2>'+title+'</h2>'
 const message='<p role="status">'+desc+'</p>'
 const top=interaction?'<section id="actions">'+wish+'<header>'+heading+message+'</header>':'<section id="panel">'+heading+wish+message
 const filters=id==='closet'?closetFilters(list,chosenFriend()):id==='friends'?friendFilters(list):null
 const petPicker=['friends','invitePet','castleCatch','opponents'].includes(id)
 const controls=list.map(a=>{
  const name=(a.outfit||petPicker&&a.friend||id==='kitchen'&&a.recipe!=null)?'<span class="tileName">'+a.name+'</span>':a.name
  return '<button class="'+a.cls+'"><b>'+a.pic+'</b>'+name+'</button>'
 }).join('')
 $('menu').innerHTML=illustrated(brand+top+'<div class="grid">'+controls+'</div></section>')
 $('panel')?.classList.toggle('entering',entering)
 $('menu').dataset.screen=id
 const grid=$('menu').querySelector('.grid')
 choices=[...grid.querySelectorAll('button')]
 const count=list.findIndex(item=>!(petPicker&&item.friend)&&!item.outfit&&item.recipe==null&&item.product==null)
 if(count>0||filters){
  shelf=carousel(grid,choices,count,idx,select,filters)
  idx=shelf.initial
 }
 choices.forEach((b,i)=>{
  if(list[i].label)b.setAttribute('aria-label',list[i].label)
  if(filters&&i>=filters.start)b.title=list[i].label
  b.onclick=()=>choose(i,true)
  b.onfocus=()=>{if(i!==focus)select(i)}
  if(!shelf)b.onpointerenter=()=>{if(i===focus)readChoice(list[i]);else select(i,false)}
  b.onpointermove=e=>{
   if(shelf&&(!shelf.hovering()||e.pointerType==='touch'||!e.movementX&&!e.movementY))return
   if(i!==focus)select(i,false)
  }
 })
 if(!interaction&&!['park','parkRide','spaDay'].includes(id)&&!list[idx].friend&&!list[idx].outfit)preview(s,q)
 select(idx,false)
 if(interaction?.line)interaction.voice=princeDialogue(interaction.line,s.sound,interaction.advance)
}
/// <summary>Activate one menu card.</summary>
function choose(i,pointer=false){
 effect(menu==='book'?'page':'choose')
 const item=buttons[i]
 if(menu==='kitchen'&&item?.recipe!=null)return item.fn(pointer)
 item?.fn()
}
/// <summary>Keep the set-down animation attached to this player while the roster is unchanged.</summary>
function refreshWorld(person){
 if(resting&&(resting.walker!==p||!p.inside&&resting.q===ridingPony(s)||s.carry!=null||resting.q.away||s.pets[resting.i]!==resting.q))resting=null
 residents=rebuild(s,p,person,resting)
}
/// <summary>Restore outdoor controls and refresh the rider and trail.</summary>
function go(){
 if(menu==='slots')mix?.pause(graphicsLost)
 reading=null;delete $('menu').dataset.screen
 shelf?.dispose();shelf=null
 interaction?.theater?.dispose()
 interaction=null
 $('quickPet').hidden=true
 sayName(null)
 pad.releaseMotion();hudAt=0
 transfer=null;menu='';$('menu').innerHTML='';$('hud').hidden=false;target=null;progress=0;keys={}
 petPrompt()
 $('hud').classList.toggle('indoor',!!p.inside)
 $('hud').classList.toggle('celebrating',!!s.ball)
 if(s.escort&&!escortPrince(s,p))rideTogether(s,p)
 const companion=escortPrince(s,p)
 if(!companion)delete s.escort
 refreshWorld(outing?.person||companion)
 if(p.inside)indoorHud()
 else{navigate();hud(performance.now())}
 save()
}
/// <summary>Choose a household without overwriting any other rider.</summary>
function slots(){
 visitor=null;save();returning=false;slot=-1;p=initial();s=R.fresh();refreshWorld()
 for(const e of entries){e.dx=e.dz=0;e.escape=null}
 let list=['🌷',icon(goods[7]),icon(goods[3])].map((pic,i)=>{
  let data=localStorage.getItem(key(i))
  let d=data?JSON.parse(data):null
  return card(pic,d?'♥ '+d.pets.length:'New ride',()=>{
   slot=i
   if(!d)return create()
   s=d;R.upgrade(s);restoreWorld(s);restoreJournal(s)
   if(s.mapPin&&!freePosition(s.mapPin))delete s.mapPin
   p=d.position||initial()
   if(!Number.isInteger(s.carry)||!s.pets[s.carry]||s.pets[s.carry].away)delete s.carry
   restoreBall(s,p)
   if(p.inside&&!s.guest){
    p.bike=false;if(!s.ball)restoreHall(s,p)
   }else if(p.inside||s.mapVersion!==2||!freePosition(p)){p=initial();s.mapVersion=2}
   stop(p)
   if(!escortPrince(s,p))prepareGoal(s)
   if(!p.bike&&!p.inside&&!p.park)p.park=alongside()
   if(s.guest&&!R.newest(s).name)return naming()
   go();if(!resumeStory()&&lessonHint(s))toast(lessonHint(s))
  },'', ['Tulip','Sunflower','Blossom'][i]+(d?' Continue':' Start'))
 })
 list.push(card('📂','Import a backup',()=>$('importer').click(),'wide'))
 list.push(card('📖','How to play',()=>howToPlay(slots),'wide'))
 show('slots','Choose your flower','Pick a flower for your adventure.',list)
 if(!$('credit'))titleVolume()
}
/// <summary>Edit the appearance and pack a starter sandwich.</summary>
function create(idx=0){
 const cycle=(prop,n,i)=>()=>{s[prop]=(s[prop]+1)%n;create(i)}
 show('create','Your little rider','Choose your look, then pack a sandwich for the squirrel.',[
 card('👧','Skin',cycle('skin',4,0)),card('🎨','Hair color',cycle('hair',5,1)),card('🎀','Hair style',cycle('cut',4,2)),
 card(dot(s.color),shades[s.color],cycle('color',12,3)),card(garmentPicture(s.style,s.color),styles[s.style],()=>outfits().fitting(s.style,s.color,true)),
 card('🥪','Pack & ride',()=>{
  s.start=s.color;s.closet=[R.garment(s.color,s.style)];s.bag[0]=1;s.rare=animals.filter(()=>Math.random()<.06).map(a=>a.id)
  s.tutorial='ride'
  depart();sound(523,659,784)
 },'main'),closeCard(slots)],slots,null,idx)
}
/// <summary>After choosing to leave, let the same action button start the ride past the gate.</summary>
function depart(){
 if(p.inside)return approachRoom('exit')
 p=initial();go();if(!s.tutorial)hint()
}
let returning=false
/// <summary>Remember the actual encounter when a regional squirrel wants a different lunch.</summary>
function chosenFriend(){
 return animals[s.goal]?destination(s):null
}
/// <summary>A shop detour preserves the friend chosen in the book. A full bike always heads home.</summary>
function goal(){
 if(returning||s.guest&&(!R.hasSeat(s)||s.goalSite==null))return home
 if(cargo(s))return cargo(s)
 if(trip(s))return trip(s)
 if(s.siege?.visitJail)return jail
 if(s.siege?.visitMemorial)return memorial
 if(s.mapPin)return {...s.mapPin,icon:'🚩',name:'Map waypoint',waypoint:true}
 if(Object.hasOwn(stops,s.shopTrip))return stops[s.shopTrip]===castlePrince(s)?home:stops[s.shopTrip]
 return s.goal===-2?shop:chosenFriend()||home
}
/// <summary>Refresh the route from the current location.</summary>
function navigate(){path=route(p,goal());pathDots(path)}
/// <summary>Reuse the remaining route after short detours instead of searching the full valley each second.</summary>
function refreshRoute(){
 let closest=-1,best=14
 for(let i=0;i<Math.min(path.length,26);i++){
  let d=distance(p,path[i])
  if(d<best){closest=i;best=d}
 }
 if(closest>=0){
  path=path.slice(closest)
  if(best>3)path=route(p,path[0]).concat(path.slice(1))
  pathDots(path)
 }else navigate()
}
/// <summary>Follow the castle trail without losing the selected friend.</summary>
function returnHome(){
 clearMissionRoute();rideTogether(s,p)
 if(p.inside)return castle()
 if(inGate(p))return beginGate(false)
 auto=false;target=null;progress=0;keys={};pad.releaseMotion()
 outing=null;delete s.shopTrip
 returning=true;ride()
}
/// <summary>Take the rider to the room they need before pointing to a distant animal.</summary>
function track(id,pendingSite){
 clearMissionRoute()
 delete s.shopTrip
 if(animals[id]&&s.pets.some(q=>q.id===id)){
  if(p.inside)return friends(s.pets.findIndex(q=>q.id===id))
  go();return returnHome()
 }
 delete s.goalSite
 if(pendingSite!=null)s.pendingSite=pendingSite
 else if(s.goal!==id)delete s.pendingSite
 s.goal=id
 const a=chosenFriend()
 returning=!!a&&!R.ready(s,a)
 if(p.inside){returning=false;go();return approachRoom(suggestedRoom())}
 go();if(!s.tutorial)hint()
}
/// <summary>Show the new snack or pattern just once, when its teacher moves in.</summary>
function reward(item){return foods.includes(item)?icon(item)+' '+word(item):dot(shades.indexOf(item))+' '+item}
/// <summary>Give a single instruction that matches the current leg of the journey.</summary>
function hint(){
 if(p.inside)return approachRoom(suggestedRoom())
 const a=goal()
 if(target){
  if(target.miss&&!target.escape)return toast('🎵','Watch your friend.')
  if(!R.hasSeat(s))return toast('🏰','Take your friends home first.')
  const friend=R.firstFriend(s,target.a)
  if(friend!==target.a)return toast(icon(friend.label),'Meet the '+word(friend.label)+' first.')
  if(progress<1&&!target.escape)return toast('🎵','Wait for your friend.')
  if(R.ready(s,friend))return toast(icon(foods[friend.food]),'Press '+primaryKey()+' to share.')
  return toast('🏰','Press '+primaryKey()+' to ride home.')
 }
 if(a===home)return toast('🏰',auto?'Riding home.':'Press '+primaryKey()+' to ride home.')
 if(a.icon)return toast(a.icon+' '+a.name)
 if(!R.ready(s,a)){
  const hungry=!s.bag[a.food]
  return toast('🏰 '+(hungry?'🍳 '+icon(foods[a.food]):'🧵 '+dot(favorite(s,a))),hungry?'Pack '+word(foods[a.food])+' at home.':'Wear '+shades[favorite(s,a)]+' at home.')
 }
 toast(icon(a.label)+' '+dot(favorite(s,a))+' '+icon(foods[a.food]),s.assist?'Follow the stars to the '+word(a.label)+'.':'Find the '+word(a.label)+'.')
}
/// <summary>Let the rider take one friend home now or use the spare basket with a packed snack.</summary>
function passengerBook(exit){
 const q=R.newest(s),partners=ridingPartners(s,p)
 const list=partners.map(({a,i,d})=>{
  const item=card(icon(a.label)+' '+icon(foods[a.food]),word(a.label)+'<small>'+d+' m</small>',()=>{
   returning=false;s.goal=a.id;s.goalSite=i
   go();ride()
  })
  item.friend=a
  return item
 })
 list.push(card('🏰','Ride home',()=>{delete s.goalSite;go();returnHome()},'main'),closeCard(exit))
 const tip=partners.length?'Pick a second friend for the front basket, or ride home.':
  R.hasSeat(s)?'No matches left. Pack two snacks for friends who like the same color next time.':'Time to ride home!'
 show('passengers',R.hasSeat(s)?bikeIcon(basket)+' One seat left':R.passengers(s).map(pet=>petLabel(pet.name)).join(' & '),tip,list,exit,q)
}
/// <summary>Keep a shop stop separate from the critter whose outfit and food are being prepared.</summary>
function visitStore(which){
 clearMissionRoute()
 if(which==='spaceport'&&hasPort(s)){s.voyage.trip=4;return departFor()}
 if(which==='memorial'&&s.siege?.stage==='won'){s.siege.visitMemorial=true;return departFor()}
 if(princes.includes(stops[which])&&!courting(s)&&which!==s.spouse)return go()
 if(p.inside&&which===s.spouse)return approachRoom('spouse')
 returning=false;s.shopTrip=which;go()
 if(p.inside)approachRoom('exit')
 else ride()
}
/// <summary>Plan for this exact encounter and visit any missing teacher first.</summary>
function planFriend(i){
 clearMissionRoute();delete s.shopTrip
 s.pendingSite=s.plannedSite=i
 prepareGoal(s)
 returning=false;go()
 approachRoom(suggestedRoom())
 if(lessonHint(s))toast(lessonHint(s))
}
/// <summary>Take a sightseeing ride without overwriting the household's current animal goal.</summary>
function mapRide({x,z}){
 const pin={x,z}
 if(!freePosition(pin)||inGate(pin)||!route({x:0,z:187.18},pin).length){
  toast('Choose open ground near this spot.')
  return false
 }
 clearMissionRoute();delete s.shopTrip
 s.mapPin=pin;returning=false;go();approachRoom('exit')
 return true
}
/// <summary>Whistle at the animal actually in reach, even on a return trip.</summary>
function nearest(){
 let near,best=7.8
 for(const e of entries){
  if(e.adopted||R.onBoard(s,e.i))continue
  const gap=Math.hypot(p.x-e.a.x-e.dx,p.z-e.a.z-e.dz)
  if(gap<best){best=gap;near=e}
 }
 return near
}
/// <summary>Resolve the primary action from the current surroundings.</summary>
function context(){
 if(auto)return ['⏸ Stop',ride,'stop']
 if(!p.bike&&resting&&distance(p,resting)<1.55)return pickUpAction(resting)
 const parcel=!s.guest&&cargo(s,p)
 if(parcel)return ['📦 Collect '+parcel.name,()=>journey().pickup(),'collect']
 if(!s.guest&&hasPort(s)&&distance(p,portGate)<5)return ['🚀 Spaceport',()=>journey().open(),'spaceport']
 const post=trip(s)
 if(post&&distance(p,post)<5)return [post.icon+' Start '+post.job,campaign().arrive,'start work']
 if(s.siege?.stage==='won'&&distance(p,memorial)<5)return ['🏛️ Meadow memorial',readMemorial,'read names']
 if(s.siege?.stage==='won'&&distance(p,jail)<5)return ['🔒 Castle prison',campaign().story,'visit']
 if(distance(p,home)<7&&(!p.bike||Math.cos(p.face)>0))return ['🏰 Castle',returnHome,'castle']
 if(target){
  if(target.escape&&s.escort?.site===target.i&&!s.escort.ride&&!s.escort.helped)return ['👑 …',()=>{}]
  if(!target.escape&&(progress<1||target.miss))return ['🎵 …',()=>{}]
  if(!R.hasSeat(s))return ['🏰 Home',ride,'home']
  if(target.escape)return ['🧭 Help',helpFriend,'help']
  return [icon(foods[target.a.food])+' Offer',feed,'offer']
 }
 if(!R.hasSeat(s))return ['🏰 Home',ride,'home']
 const rideHere=nearbyRide(p)
 if(rideHere)return ['🎠 '+rideHere.name,()=>market(stops.play),'play']
 const spouse=castlePrince(s)
 const person=courting(s)&&princes.find(v=>v!==escortPrince(s,p)&&v!==stops[s.siege?.captured?.spouse]&&v!==spouse&&distance(p,v)<4.4)
 if(person)return [person.icon+' Talk to '+person.name,()=>market(person),'talk']
 const friend=nearest()
 if(!p.bike&&friend)return ['🎵 Whistle',whistle,'whistle',friend.a]
 const vendor=shops.find(v=>distance(p,v)<5.2)
 if(vendor&&(!friend||s.goal===-2||s.shopTrip))return [vendor.icon+' '+vendor.name,()=>market(vendor),vendor===stops.spa?'spa':vendor===stops.play?'play':'shop']
 if(friend)return ['👟 Hop off',mount,'hop',friend.a]
 if(!p.bike&&s.carry!=null)return [rideIcon()+' Ride together',mount,'ride']
 return returning||s.guest&&s.goalSite==null?['🏰 Home',ride,'home']:[rideIcon()+' Guide',ride,'guide']
}
/// <summary>Trigger the primary outdoor action.</summary>
function act(){if(!menu)context()[1]()}
/// <summary>Park on the side away from the animal, even when approaching it in reverse.</summary>
function alongside(a){
 const c=Math.cos(p.face),sin=Math.sin(p.face),gap=ridingPony(s)?1.31:.86
 let side=1,along=-.81
 if(a){
  const angle=Math.atan2(a.x-p.x,a.z-p.z)-p.face
  if(Math.sin(angle)>.11)side=-1
  if(Math.cos(angle)<0)along=.81
 }else if(p.park&&(p.park.x-p.x)*c-(p.park.z-p.z)*sin<0)side=-1
 return {x:p.x+gap*side*c+along*sin,z:p.z-gap*side*sin+along*c,face:p.face,side}
}
/// <summary>Choose the open side of the pair for the camera when a bike is parked nearby.</summary>
function meetingAngle(a,angle){
 const face=Math.atan2(a.x-p.x,a.z-p.z)
 const dx=p.park.x-p.x,dz=p.park.z-p.z
 return face-Math.PI+(dx*Math.cos(face)-dz*Math.sin(face)<0?-angle:angle)
}
/// <summary>Use the pony's greeting in place of a gear click.</summary>
function mountSound(){
 if(ridingPony(s))nearby('hello',ponyId,0,0,0)
 else effect('bike')
}
/// <summary>Bring the mount alongside the rider. Keep parked coordinates on foot and save only the destination pose.</summary>
function mount(next=null){
 if(transfer)return
 pad.releaseMotion();keys={}
 auto=false;target=null;progress=0;stop(p)
 const a=p.bike?nearest()?.a:null
 const beside=alongside(a)
 const parked=p.park||beside
 p.bike=!p.bike
 transfer={time:0,rising:p.bike,parked,beside,next,seat:p.bike?0:1}
 if(p.bike)delete p.park
 else{
  p.park=beside
  if(a)p.yaw=meetingAngle(a,.77)
 }
 mountSound()
}
/// <summary>Finish the step before accepting movement. Keep one early whistle or guided-ride request.</summary>
function stepAcross(dt){
 const step=transfer
 step.time=Math.min(1,step.time+dt/.98)
 step.seat=step.rising?Math.max(0,(step.time-.17)/.83):1-step.time
 if(step.time===1){
  transfer=null;save()
  if(typeof step.next==='function')step.next()
  else if(step.next)input(step.next)
  else if(!p.bike&&nearest())effect('focus')
 }
}
/// <summary>Stop at a trunk before the front wheel can tunnel through it, even on a slow frame.</summary>
function pedalStep(rider,dx,dz,speed,dt){
 tumble=treeImpact(rider,dx,dz)
 if(!tumble)return advance(rider,dx,dz)
 launch(tumble,speed,Math.hypot(dx,dz),dt)
 rider.x=tumble.park.x;rider.z=tumble.park.z
}
/// <summary>Store a stable landing and parked bicycle immediately. No animation state goes into a save.</summary>
function dismountOnImpact(){
 stop(p);pad.releaseMotion();keys={};auto=false
 effect('bump')
 Object.assign(p,tumble.landing,{park:tumble.park,bike:false,yaw:p.face-Math.PI,pitch:0})
 $('hud').hidden=true;$('notice').hidden=true
 save()
}
/// <summary>Time the impact and recovery to the pose, then require fresh steering input.</summary>
function getUp(dt){
 const previous=tumble.time,wasWaiting=tumble.waiting
 advanceFall(tumble,dt)
 if(previous<tumble.flight&&tumble.time>=tumble.flight)effect('land')
 if(tumble.cactus&&previous<4.24&&tumble.time>=4.24)effect('sigh')
 if(tumble.waiting){
  if(!wasWaiting)pad.releaseMotion()
  panCamera(dt)
  if(axis[4]||axis[5])return input('a')
  const button=$('standUp'),label=primaryKey()+' · Stand up'
  if(button.textContent!==label)button.textContent=label
  button.hidden=false
  return
 }
 if(tumble.time<tumble.end)return
 tumble=null;pad.releaseMotion();keys={}
 navigate();hudAt=0;$('hud').hidden=false
}
/// <summary>Face the chosen animal and begin its approach.</summary>
function whistle(friend=nearest()){
 target=friend;if(!target)return
 $('notice').hidden=true
 stop(p);pad.releaseMotion();keys={};auto=false;progress=0
 const a=target.a,from={x:a.x+target.dx,z:a.z+target.dz}
 target.from=from;target.escape=null
 target.meeting=feedingSpot(p,from,target.toy?.userData.feedingDistance??1.75)
 target.miss=s.color!==favorite(s,a)?'color':!s.bag[a.food]?'food':null
 p.face=Math.atan2(from.x-p.x,from.z-p.z)
 p.yaw=meetingAngle(from,.94);target.time=-.17;target.replied=false
 effect('whistle')
}
/// <summary>Keep help optional. Only an explicit request changes the destination.</summary>
function helpFriend(){
 if(s.guest)return passengerBook(go)
 clearMissionRoute();delete s.shopTrip
 const a=target.a,first=R.firstFriend(s,a)
 if(first!==a){
  const pendingSite=target.i
  show('learn',word(a.label),lessonHint(s,a)+' Meet the '+word(first.label)+' first.',[
   card(icon(first.label),word(first.label),()=>track(first.id,pendingSite),'main'),closeCard(go)
  ],go,first)
  return
 }
 delete s.pendingSite
 s.goal=a.id;s.goalSite=target.i
 go();returnHome()
}
/// <summary>Offer a snack only after a successful approach.</summary>
function feed(){
 const a=target.a
 if(!R.offer(s,a,target.i))return
 rideTogether(s,p)
 clearMissionRoute();s.goal=a.id;delete s.goalSite;delete s.shopTrip
 // The unnamed guest is already recoverable if the tab closes during the handoff.
 save();stop(p);keys={};target.gift=.001
 $('hud').hidden=true;$('notice').hidden=true
}
/// <summary>Advance a snack handoff once, including when the page loses focus.</summary>
function share(dt){
 const last=target.gift
 target.gift+=dt/1.27
 if(last<.53&&target.gift>=.53)effect('nibble')
 if(last<.68&&target.gift>=.68)effect('friend')
 if(target.gift>=1){
  target.gift=0;target=null;progress=0;naming()
 }
}
/// <summary>Page through unused names with stable symbols, even if the game is reloaded mid-adoption.</summary>
function naming(offset=0){
 const q=R.newest(s),a=animals[q.id],choices=nameChoices(s)
 const list=choices.slice(offset,offset+4).map((name,i)=>{
  return card(nameBadge(name),name,()=>{
   chooseName(s,choices,offset+i);go()
   if(R.hasSeat(s))return passengerBook(go)
   if(!p.bike)mount()
   if(!s.tutorial)toast(R.passengers(s).map(pet=>petLabel(pet.name)).join(' & ')+' '+rideIcon()+' 🏰','Ride home to the castle.')
  })
 })
 list.push(card('↻','More names',()=>naming(offset+4<choices.length?offset+4:0),'wide'))
 show('name','💕 '+word(a.label),'A new friend! Pick a name.',list,null,q)
}
/// <summary>Cut to a fixed camera at the arch. Save only a complete pose on either side of the doorway.</summary>
function beginGate(out){
 if(crossing)return
 const saved={...p}
 const riding=out||p.bike
 releaseCamera();keys={};pad.releaseMotion();stop(p);target=null;auto=returning=false;walkTo=null
 crossing={out,saved,riding,time:0,park:{x:1.54,z:191.12,side:out?-1:1,face:out?Math.PI:0}}
 p={...initial(),z:out?194.56:191.58,x:out?0:saved.x,face:out?Math.PI:0,yaw:out?0:Math.PI,bike:!out&&riding}
 if(out){menu='';$('menu').innerHTML='';refreshWorld()}
 $('hud').hidden=true;$('notice').hidden=true
 if(!out&&riding)mountSound()
}
/// <summary>Ease the rider from pedals to flagstones, or reverse the trip to mount and roll out.</summary>
function gateStep(dt){
 const c=crossing,old=c.time
 c.time+=dt
 const t=c.time,out=c.out
 const smooth=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const walk=out?1-smooth(0,1.07):smooth(c.riding?1:.04,c.riding?2.05:1.09)
 const seat=out?smooth(1.08,2.09):c.riding?1-smooth(.02,.99):0
 const roll=out?smooth(2.07,3.09):0
 const end=out?3.09:c.riding?2.12:1.14
 if(out&&old<1.08&&t>=1.08)mountSound()
 p.x=out?0:c.saved.x*(1-smooth(0,.9))
 p.z=191.58+2.98*walk-4.4*roll
 p.bike=seat>.5;p.steps=(out?1-walk:walk)*7.3+roll*11
 p.moving=walk>0&&walk<1||roll>0;p.speed=roll*5;p.cadence=roll*6
 c.pose={seat,beside:c.park,parked:c.park,time:1,rising:false}
 $('veil').style.opacity=String(out?1-smooth(0,.27):smooth(end-.29,end))
 if(t<end)return
 crossing=null;keys={};pad.releaseMotion();$('veil').style.opacity='0'
 if(out){
  const finished=s.tutorial==='pack'&&!s.shopTrip&&suggestedRoom()==='exit'
  if(finished)delete s.tutorial
  p=initial();p.z=187.18;go()
  if(s.shopTrip||outing||cargo(s)||trip(s)||s.siege?.visitJail||s.siege?.visitMemorial||s.mapPin||s.plannedSite!=null&&chosenFriend()&&R.ready(s,chosenFriend()))return ride()
  if(finished)toast('📖 Tutorial complete! Visit the castle library to plan a ride.')
  else if(!s.tutorial)hint()
  return
 }
 p={...initial(),...entrance,inside:true,bike:false}
 clearMissionRoute()
 const visiting=!!s.shopTrip&&s.shopTrip===s.spouse
 delete s.shopTrip
 if(s.goal===-2)s.goal=animals.find(a=>!s.pets.some(q=>q.id===a.id))?.id??-1
 if(!s.guest){
  prepareGoal(s)
  go()
  if(!resumeStory()){
   if(visiting)approachRoom('spouse')
   else if(lessonHint(s))toast(lessonHint(s))
  }
  return
 }
 const friends=R.passengers(s),lessons=R.deliver(s)
 prepareGoal(s)
 if(s.tutorial)s.tutorial=s.goal===-1?undefined:'pack'
 go();sound(523,659,784,1047)
 welcome(friends,lessons)
}
/// <summary>Show each arrival after both residents and their harvests are safe in the same save.</summary>
function welcome([q,...rest],lessons){
 const index=lessons.indexOf(R.lesson(s,animals[q.id]))
 const lesson=index<0?null:lessons.splice(index,1)[0]
 const next=rest.length?()=>welcome(rest,lessons):()=>{go();resumeStory(true)}
 const discovery=lesson?' You learned '+(shades.includes(lesson)?lesson+' outfits':word(lesson))+'!':''
 show('arrival',petLabel(q.name),q.name+' lives in the '+R.job(q.id)+'.'+discovery+(q.id===ponyId?' Ride '+q.name+' from Settings or the pet menu!':''),[
  card('+1 '+icon(goods[q.id])+(lesson?' ✦ '+reward(lesson):''),rest.length?'Next friend':'🏰 Castle',next,'wide main','One '+word(goods[q.id])+'. Continue.')
 ],next,q)
}
/// <summary>Use the regular gate, collision and route logic for military errands.</summary>
function clearMissionRoute(){
 delete s.mapPin;delete s.plannedSite
 if(s.voyage)delete s.voyage.trip
 if(!s.siege)return
 delete s.siege.riding;delete s.siege.visitJail;delete s.siege.visitMemorial
}
/// <summary>Send the rider through the castle exit to a marked site.</summary>
function departFor(){
 returning=false;delete s.shopTrip
 go()
 if(p.inside)approachRoom('exit')
 else ride()
}
/// <summary>Allow both a guided visit and a walk up to the general's cell.</summary>
function visitPrison(){
 if(s.guest)return returnHome()
 if(!p.inside&&distance(p,jail)<5)return campaign().story()
 clearMissionRoute()
 s.siege.visitJail=true
 departFor()
}
/// <summary>Pick up the postwar trail even if this household has already found every regional animal.</summary>
function journey(){
 return expedition(s,p,{show,card,go,save,sound,effect,slots,visitPrison,full:occupiedSites(s).size===sites.length,
  travel:i=>{clearMissionRoute();s.voyage.trip=i;departFor()},
  home:()=>{go();returnHome()},chat:()=>visits().court(castlePrince(s))})
}
/// <summary>Bind callbacks to the active save instead of retaining the previous flower.</summary>
function campaign(){
 const next=chosenFriend()
 return orders(s,p,{show,card,go,save,sound,track,approachRoom,departFor,usingPad,workScene,fieldScene,effect,
  afterVictory:()=>{prepareGoal(s);go();resumeStory()},
  regularSewing:()=>outfits().sewing(next?favorite(s,next):s.color),
  chat:()=>visits().court(castlePrince(s)),
  home:()=>{go();returnHome()}})
}
/// <summary>Resume mandatory story beats, leaving voluntary errands and the rescue under player control.</summary>
function resumeStory(arrival=false){
 if(s.ball||s.guest)return false
 const w=p.inside?beginCampaign(s):s.siege
 if(!w)return false
 if(w.stage==='won'){
  if(!p.inside&&!s.voyage?.flying&&s.voyage?.phase!=='credits')return false
  if(!checkSky(s,occupiedSites(s).size===sites.length))return false
  journey().open()
  return true
 }
 if(w.stage==='lost'&&(!arrival||s.pets.length!==24&&s.pets.length!==25))return false
 if(w.stage==='prepare'&&!arrival&&!w.report)return false
 if(!p.inside&&['prepare','lost'].includes(w.stage))return false
 delete w.report
 campaign().story()
 return true
}
let slashPointer=null
window.addEventListener('pointerdown',e=>{
 if(menu==='combat'&&e.target.closest?.('#actions button.main')){
  slashPointer=e.pointerId
  interaction.slash()
 }
})
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{
 if(slashPointer===e.pointerId)slashPointer=null
})
/// <summary>Offer every unlocked event at the ballroom door.</summary>
function planBall(){
 if(!p.inside||s.ball)return
 walkTo=null;stop(p)
 const options=celebrations.filter(c=>c.kind!=='wedding'||!s.siege?.captured).map(({kind,count,icon})=>{
  const unlocked=s.pets.length>=count
  const title=kind[0].toUpperCase()+kind.slice(1)
  const detail=unlocked?(s.successes?.includes(kind)?'★ Success!':'Invite the town'):s.pets.length+' / '+count+' pets'
  return card(icon,title+'<small>'+detail+'</small>',()=>{
   if(!unlocked)return toast('Bring home '+(count-s.pets.length)+' more pets.')
   invitations(s,{show,card,closeCard,go:planBall,begin:beginBall},kind)
  })
 })
 show('events','The ballroom','Choose a celebration.',[...options,closeCard(go)],go,null,Math.min(options.length-1,Math.max(0,celebrations.findLastIndex(c=>c.count<=s.pets.length))))
}
/// <summary>Keep appointments separate from the guests greeted at each celebration.</summary>
function beginBall(plan){
 if(!canHost(s,plan))return go()
 const {chef,decorator,kind}=plan
 s.lastBall={chef,decorator}
 s.ball={chef,decorator,kind,elapsed:0,met:[]}
 if(kind==='wedding'){
  if(!princes.includes(stops[plan.groom]))return planBall()
  s.spouse=s.ball.groom=plan.groom
  for(const q of s.pets)if(princes.includes(stops[q.away]))delete q.away
  delete s.escort
 }
 p={...initial(),inside:true,bike:false,z:kind==='wedding'?1.99:3.64}
 save()
 go();sound(587,740,880)
 toast(kind==='wedding'?'💍 You married '+guestName(s.ball,10)+'!':kind==='luncheon'?'Serve lunch to 5 different guests!':'Dance with 5 different guests!')
}
/// <summary>Match the guest under the gold marker to the current music beat.</summary>
function partyTurn(){
 return s.ball.kind==='luncheon'?0:s.ball.elapsed/beatLength*Math.PI*2/9
}
/// <summary>Give the household a keepsake star for each successful kind of party.</summary>
function meetGuest(i){
 const event=s.ball
 if(greet(event,i)){
  s.successes=[...new Set([...(s.successes||[]),event.kind])]
  sound(523,659,784,1047,1318)
  toast('🌟 The '+event.kind+' is a success!')
 }else toast('♥ '+guestName(event,i,castlePrince(s))+' · '+event.met.length+(event.met.length===1?' guest':' guests'))
 save()
}
/// <summary>Join the nearest guest where they stand. Let the player leave on any step.</summary>
function dance(){
 const event=s.ball
 if(event.dancing){event.dancing=false;hudAt=0;return}
 const turn=partyTurn(),i=nearestGuest(p,turn)
 if(i<0)return toast('Walk closer to a guest.')
 stop(p);keys={};pad.releaseMotion();hudAt=0
 if(event.kind==='luncheon'){effect('nibble');return meetGuest(i)}
 const guest=guestPosition(i,turn)
 event.center={x:(p.x+guest.x)/2,z:(p.z+guest.z)/2}
 event.partner=i;event.dancing=true;event.started=event.elapsed
 effect('choose')
}
/// <summary>Return to the doorway when the event ends.</summary>
function ballMenu(){
 const {chef,decorator,kind,met}=s.ball
 const cook=s.pets[chef],artist=s.pets[decorator],dish=contribution(cook.id),theme=contribution(artist.id)
 const summary=cook.name+' cooked '+dish.label+'. '+artist.name+' decorated. '+(met.length>=5?'★ A success!':met.length+' of 5 guests.')
 show('ball',kind==='wedding'?'Your wedding to '+guestName(s.ball,10):theme.label+' '+kind,summary,[
  card('♪','Back to the '+kind,go,'main'),
  card(s.music?'♫ ✓':'♫','Music',()=>{s.music=!s.music;save();ballMenu()}),
  card('☾','End the '+kind,()=>{
   delete s.ball
   const spouse=kind==='wedding'&&castlePrince(s)
   const place=spouse?visitPrince:places.ballroom
   p={...initial(),inside:true,bike:false,x:place.x,z:place.z,face:place.face}
   go();sound(880,740,587)
   if(spouse&&!resumeStory())toast('💍 '+spouse.name+' now lives here with you!')
  })
 ],go,cook)
}
/// <summary>Show the guest and the number of different partners so far.</summary>
function partyHud(){
 const {chef,decorator,dancing,kind,met}=s.ball
 const theme=contribution(s.pets[decorator].id),dish=contribution(s.pets[chef].id)
 const i=nearestGuest(p,partyTurn())
 $('stats').innerHTML=illustrated(icon(foods[dish.food])+' '+theme.label+' '+kind+' · '+(met.length>=5?'★ Success!':met.length+'/5'))
 $('mount').hidden=false
 $('mount').innerHTML='B · Finish'
 const prompt=i<0?'Walk closer':(kind==='luncheon'?'Serve ':'Dance with ')+guestName(s.ball,i,castlePrince(s))+(met.includes(i)?' ✓':'')
 $('action').innerHTML=primaryKey()+' · '+(dancing?'Stop dancing':prompt)
 overhead(dancing?'stop':i<0?'':kind==='luncheon'?'serve':'dance')
}
/// <summary>Recommend one useful stop without taking control of the player's feet.</summary>
function suggestedRoom(){
 if(s.mapPin||s.shopTrip||cargo(s)||trip(s)||s.siege?.visitJail||s.siege?.visitMemorial)return 'exit'
 const next=chosenFriend()
 if(next&&!s.bag[next.food])return 'kitchen'
 if(next&&s.color!==favorite(s,next))return s.closet.some(n=>R.garmentColor(n)===favorite(s,next))?'closet':'sewing'
 return s.goal===-1?'friends':'exit'
}
/// <summary>Walk to a selected sign from anywhere on the open floor.</summary>
function approachRoom(id,uniform=false){
 standFromSeat()
 $('quickPet').hidden=true
 if(!p.inside||crossing)return
 if(menu)go()
 if(id!=='exit')outing=null
 const room=id==='spouse'?visitPrince:places[id]||annexes.find(a=>a.id===id)
 const path=room&&hallRoute(p,room)
 if(!path?.length)return
 walkTo={...room,uniform,path}
 pad.releaseMotion();keys={};hudAt=0
}
/// <summary>Share the same actions between physical stations and the accessible room list.</summary>
function useRoom(id){
 const uniform=walkTo?.uniform
 walkTo=null;stop(p)
 const next=chosenFriend()
 switch(id){
  case 'spouse':return s.siege?.stage==='prepare'?campaign().story():s.voyage&&s.voyage.phase!=='complete'?journey().open():visits().court(castlePrince(s))
  case 'ballroom':return planBall()
  case 'dining':return visits().shareMeal()
  case 'bath':case 'sauna':case 'washroom':case 'garden':case 'meadow':case 'lodge':case 'royal':return
  case 'games':return gameRoom()
  case 'catch':return visits().castleCatch()
  case 'bedroom':return visits().bedroom()
  case 'exit':return beginGate(true)
  case 'kitchen':return kitchen(next?.food??0)
  case 'sewing':return s.siege?.stage==='prepare'&&s.siege.posts.length===3&&(uniform||s.siege.uniform==null)?campaign().sew():outfits().sewing(next?favorite(s,next):s.color)
  case 'closet':return outfits().closet()
  case 'book':return openBook()
  case 'friends':return s.pets.length?friends():toast('🐾','Bring a friend home first.')
  case 'sell':return s.stock.some(n=>n>0)?sell():toast('🪙','Wait for your friends to produce something.')
  case 'decor':return decor()
 }
}
const roomHints={dining:'share food',kitchen:'cook',friends:'friends',sewing:'sew',book:'read',closet:'change',sell:'sell',
 decor:'decorate',bedroom:'rest',games:'play a game',catch:'play catch',ballroom:'plan party',exit:'ride out'}
/// <summary>Offer the same named resident at the spot where it stands, indoors or out.</summary>
function pickUpAction(friend){
 return ['Pick up '+petLabel(friend.q.name),()=>{
  nearby('hello',friend.q.id,0,friend.x-p.x,friend.z-p.z)
  takePet(friend.i,friend)
 },'pick up']
}
/// <summary>Return to the free floor position where the rider selected the seat.</summary>
function standFromSeat(){
 if(sitting?.guest&&!sitting.guest.moving)visitor=sitting.guest
 sitting=null;hudAt=0
}
/// <summary>Let a nearby resident greet the player by name and voice.</summary>
function indoorAction(){
 if(sitting)return ['Stand up',standFromSeat,'stand up']
 if(walkTo)return ['Stop',()=>{walkTo=outing=null;stop(p)},'stop']
 const spot=seatNear(p)
 if(spot)return ['Sit · '+spot.kind,()=>{
  stop(p);sitting=sit(spot);keys={};pad.releaseMotion();hudAt=0
  $('quickPet').hidden=true
 },'sit']
 if(resting&&distance(p,resting)<pickupReach(resting.q.id))return pickUpAction(resting)
 const spouse=castlePrince(s)
 if(spouse&&!visitor&&distance(p,princeSpot)<1.92)return ['💍 Talk to '+spouse.name,()=>useRoom('spouse'),'talk']
 const room=rooms.find(r=>roomHints[r.id]&&distance(p,r)<(r.id==='exit'?1.36:1.86))
 const friend=s.carry==null&&residents.filter(b=>distance(p,b)<pickupReach(b.q.id)).sort((a,b)=>distance(p,a)-distance(p,b))[0]
 if(room&&(!friend||distance(p,room)<=distance(p,friend))){
  const hint=room.id==='exit'&&s.carry!=null?'ride together':roomHints[room.id]
  return [room.icon+' '+room.name,()=>useRoom(room.id),hint]
 }
 if(friend)return pickUpAction(friend)
 const machine=localPoint(places.sewing,p)
 if(Math.abs(machine.u)>2.68&&Math.abs(machine.u)<5.8&&Math.abs(machine.v+3)<1.83)return [machine.u<0?'Spinning wheel':'Loom',()=>useRoom('sewing'),machine.u<0?'spin':'weave']
 if(s.carry==null&&!basin(p)&&distance(p,places.bath)<2.13)return ['🛁 Rain pool',()=>{
  const target=worldPoint(places.bath,-1.45,-.34)
  walkTo={...target,id:'bath',face:-Math.PI/2,path:hallRoute(p,target)}
 },'bathe']
 if(s.carry!=null)return ['🐾 Play with '+s.pets[s.carry].name,petButton]
 const next=rooms.find(r=>r.id===suggestedRoom())
 return [next.icon+' '+next.name,()=>approachRoom(next.id)]
}
/// <summary>Use the selected encounter's exact preferences, even for regional animals and swapped starting colors.</summary>
function wishLine(a){
 if(!a)return ''
 const color=favorite(s,a),snack=foods[a.food],name=word(a.label)
 const label=name+' wants '+shades[color]+' and '+word(snack)
 return '<span class="wishLine" role="img" aria-label="'+label+'" title="'+label+'">'+
  '<span class="wishFace">'+icon(a.label)+'</span><strong>'+name+'</strong>'+
  '<span class="wishItem">'+dot(color)+'<span>'+shades[color]+'</span>'+(color===s.color?'<em>✓</em>':'')+'</span>'+
  '<span class="wishItem">'+icon(snack)+'<span>'+word(snack)+'</span>'+(s.bag[a.food]?'<em>✓</em>':'')+'</span></span>'
}
/// <summary>Show the current indoor interaction and one highlighted route for early readers.</summary>
function indoorHud(){
 $('book').hidden=roomAt(p)!==places.book||!!s.ball
 if(s.ball){showLesson(null);return partyHud()}
 $('ball').textContent='♫ Ballroom'+(s.pets.length<minimumGuests?' '+s.pets.length+'/'+minimumGuests:'')
 const room=rooms.find(r=>r.id===suggestedRoom())
 const next=chosenFriend()
 const key=next?[s.realisticAnimals,next.id,next.food,favorite(s,next),s.color,!!s.bag[next.food]].join('-'):''
 if($('wish').dataset.key!==key){
  $('wish').innerHTML=wishLine(next);$('wish').dataset.key=key
 }
 showLesson(s.tutorial?castleLesson(s,next,room,walkTo,usingPad):null)
 $('signs').dataset.next=walkTo?.id||room.id
 $('here').setAttribute('transform','translate('+p.x+' '+p.z+') rotate('+(180-p.face*180/Math.PI)+')')
 const pin=walkTo||room
 $('hallPin').setAttribute('cx',pin.x);$('hallPin').setAttribute('cy',pin.z)
 $('hallPath').setAttribute('points',walkTo?[p,...walkTo.path].map(q=>q.x+','+q.z).join(' '):'')
 $('signs').classList.toggle('playmates',s.carry!=null&&!walkTo)
 $('guide').hidden=false;$('mount').hidden=false
 $('stats').innerHTML=illustrated('🏰 '+dot(s.color)+' '+s.pets.length+' 🐾')
 $('compass').innerHTML=illustrated((usingPad?'LB':'G')+' '+room.icon+' '+room.name)
 const [action,,hint]=indoorAction()
 $('action').innerHTML=illustrated(primaryKey()+' '+action)
 $('mount').textContent=sitting?'B · Stand up':s.carry!=null?'B · Set down':'B · Rooms'
 overhead(hint,!sitting&&s.carry!=null?'set down':'')
}
/// <summary>Keep the gait and clothing synchronized to actual travel when sliding along a wall or tree.</summary>
function measureStep(oldX,oldZ){
 const distance=Math.hypot(p.x-oldX,p.z-oldZ)
 p.moving=distance>.00001
 p.steps+=distance*2.4
}
/// <summary>Walk camera-relative on the marble or follow an accessible route. Steering cancels assistance.</summary>
function stroll(dt){
 visitor=castlePrince(s)&&!s.ball&&(!s.siege||s.siege.stage==='won')?returnGuest(visitor,dt):null
 if(!s.ball){
  // The player can pick a pet right back up. Once left behind it walks home from this spot.
  if(resting&&distance(resting,p)>pickupReach(resting.q.id)+1.65){
   const {i,x,z}=resting
   resting=null
   refreshWorld()
   const pet=residents.find(b=>b.i===i)
   if(pet)Object.assign(pet,{x,z,wait:0,cycle:1})
  }
  stepResidents(residents,p,dt,s.time)
 }
 let x=axis[0]+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
 let z=axis[1]+held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
 const turn=axis[2]+held('KeyE')-held('KeyQ')
 p.yaw-=dt*turn*2.6*s.sensitivity
 if(sitting){
  if(!x&&!z){if(!visitor)relax(sitting,s,dt);return}
  standFromSeat()
 }
 if(x||z){walkTo=outing=null;$('quickPet').hidden=true}
 if(s.ball){
  s.ball.elapsed+=dt
  if(s.ball.dancing){
   if(s.ball.started!=null&&s.ball.elapsed-s.ball.started>=beatLength*3){
    delete s.ball.started;meetGuest(s.ball.partner)
   }
   if(!x&&!z)return
   s.ball.dancing=false;hudAt=0
  }
 }
 faceForward(x||z,dt)
 let dx=x*Math.cos(p.yaw)+z*Math.sin(p.yaw),dz=z*Math.cos(p.yaw)-x*Math.sin(p.yaw)
 if(walkTo){
  const path=walkTo.path
  while(path.length&&distance(p,path[0])<.038)path.shift()
  const facing=places[walkTo.id]?.angle??(walkTo.id==='spouse'?0:undefined)
  if(facing!=null&&path.length<=2&&(!path.length||distance(p,path.at(-1))<6))
   p.yaw=turnTo(p.yaw,facing,path.length?1-Math.exp(-dt*6):1)
  if(!path.length){p.face=walkTo.face;return useRoom(walkTo.id)}
  dx=path[0].x-p.x;dz=path[0].z-p.z
 }
 const len=Math.hypot(dx,dz)
 p.moving=len>.01
 if(p.moving){
  const d=walkTo?Math.min(dt*7.75,len):dt*(basin(p)?2.53:5.8)*Math.min(1,len)
  p.face=turnTo(p.face,Math.atan2(dx,dz),1-Math.exp(-dt*15))
  const oldX=p.x,oldZ=p.z
  if(s.ball){
   p.x+=dx/len*d;p.z+=dz/len*d
   p.x=Math.max(-5.44,Math.min(5.44,p.x))
   p.z=Math.max(-4.02,Math.min(6.51,p.z))
  }else walkHall(p,dx/len*d,dz/len*d)
  measureStep(oldX,oldZ)
  if(!s.ball&&!walkTo&&Math.hypot(oldX-places.ballroom.x,oldZ-places.ballroom.z)>.91&&distance(p,places.ballroom)<=.91)return planBall()
  if(!s.ball&&p.z>=7.42&&Math.abs(p.x)<2.16)beginGate(true)
 }
}
/// <summary>Open an optional room list while retaining a walkable castle.</summary>
function castle(){
 if(!p.inside)return returnHome()
 const next=chosenFriend(),snack=next?.food??0,dye=next?favorite(s,next):s.color
 const needSnack=next&&!s.bag[snack],needColor=dye!==s.color
 const owned=needColor&&s.closet.some(n=>R.garmentColor(n)===dye)
 const tip=needSnack?'Pack '+word(foods[snack])+'.':needColor?'Wear '+shades[dye]+'.':next?'Ready for the '+word(next.label)+'!':'Choose a room.'
 const list=[
  card(rideIcon()+(next&&!needSnack&&!needColor?' '+icon(next.label):''),'Ride out',depart),
  card('🍳'+(needSnack?' '+icon(foods[snack]):''),'Kitchen',()=>approachRoom('kitchen')),
  card('🧵'+(needColor&&!owned?' '+dot(dye):''),'Sewing',()=>approachRoom('sewing')),
  card('📖','Library',()=>approachRoom('book')),
  card('👗'+(owned?' '+dot(dye):''),'Closet',()=>approachRoom('closet'))
 ]
 list.push(card('🎻','Ballroom',()=>approachRoom('ballroom')),card('🌙','Bedroom',()=>approachRoom('bedroom')),
  card('🏘️','Town & princes',()=>visits().town()),card('♟','Game room',()=>approachRoom('games')),
  card('🎾','Play catch',()=>approachRoom('catch')))
 const spouse=castlePrince(s)
 for(const room of [places.garden,places.dining,places.bath,places.meadow,places.lodge,places.royal]){
  list.push(card(room.icon,room.name,()=>approachRoom(room.id)))
 }
 if(spouse)list.push({...card('💍',spouse.name,()=>approachRoom('spouse')),say:spouse.name})
 if(s.decor.length<shades.length)list.push(card('🌷','Decorate',()=>approachRoom('decor')))
 if(s.pets.length)list.push(card('🐾 '+new Set(s.pets.map(q=>q.id)).size+'/'+animals.length,'Friends',()=>approachRoom('friends')))
 if(s.stock.some(n=>n>0))list.push(card('💰 '+s.coins,'Sell',()=>approachRoom('sell')))
 const complete=new Set(s.pets.map(q=>q.id)).size===animals.length
 show('castle',complete?'👑 Friendship champion!':'🏰 Home sweet home',tip,list,go,null,needSnack?1:owned?4:needColor?2:0)
}
/// <summary>Bring a carried pet to the game table or call a free resident over from the castle.</summary>
function gameRoom(){
 const q=s.pets[s.carry]
 if(!q){
  const list=s.pets.flatMap((pet,i)=>pet.away?[]:[{...card(icon(animals[pet.id].label),petLabel(pet.name),()=>{
   s.carry=i;save();gameRoom()
  }),friend:pet}])
  return show('opponents','Game room',list.length?'Choose a pet to play with.':'Bring a pet home first.',[...list,closeCard(go)],go)
 }
 show('games','Game room','Play against '+q.name+'. You move first.',[
  card('●','Checkers',()=>startTable('checkers',q)),card('♛','Chess',()=>startTable('chess',q)),
  card('🐾','Change pet',()=>{delete s.carry;save();gameRoom()}),closeCard(go)
 ],go,q)
}
/// <summary>Keep the match out of saves and release the previous board on a rematch.</summary>
function startTable(kind,q){
 table?.dispose()
 interaction=null;menu='board';$('menu').dataset.screen=menu;keys={};pad.releaseMotion()
 const exit=()=>{table.dispose();table=null;gameRoom()}
 table=tabletop(kind,q,{exit,restart:()=>startTable(kind,q),effect,nearby})
}
/// <summary>Keep all residents on one wrapping shelf, focused on the selected friend.</summary>
function friends(n=0){
 const list=s.pets.map(q=>{
  const label=q.name+' works in the '+R.job(q.id)+' and makes '+word(goods[q.id])
  const item=card(icon(animals[q.id].label)+(q.rare?'✨':'')+' → '+icon(goods[q.id]),petLabel(q.name)+(q.away?'<small>Away</small>':''),()=>{
   const i=s.pets.indexOf(q)
   if(q.away||i===s.carry)visits().petMenu(i)
   else takePet(i)
  },'',label)
  item.friend=q
  return item
 })
 show('friends','🐾 Friends','Pick a friend to bring along.',[...list,closeCard(go)],go,null,n)
}
/// <summary>Focus the requested recipe by ID even when learned recipes have gaps.</summary>
function kitchen(preferred){
 const known=foods.map((_,i)=>i).filter(i=>!teacher(s,'food',i))
 const selected=Math.max(0,known.indexOf(preferred))
 const list=known.map((i,j)=>{
  const f=foods[i]
  const item=card(icon(f)+'<span class="quantity">'+(s.bag[i]?'×'+s.bag[i]:'')+'</span>',word(f),pointer=>{
   const needed=chosenFriend()?.food===i&&!s.bag[i]
   if(!R.make(s,'food',i))return
   save();effect('kitchen')
   if(needed&&!pointer){
    go()
    if(!s.tutorial)toast(icon(f)+' +1',word(f)+' packed!')
    return
   }
   // Keep the clicked card, its position and pointer target intact for the next serving.
   choices[j].querySelector('.quantity').textContent='×'+s.bag[i]
   if(needed){
    $('actions').querySelector('header p').textContent='Pick a snack to pack.'
    $('actions').querySelector('.wishLine').outerHTML=illustrated(wishLine(chosenFriend()))
   }
   toast(icon(f)+' +1',word(f)+' packed!')
  })
  item.recipe=i
  return item
 })
 const next=chosenFriend(),partner=lunchPartner(s,next)
 if(partner){
  const pair=[next,partner]
  list.push(card(pair.map(a=>icon(a.label)).join(' '),'Pack for two<small>'+pair.map(a=>icon(foods[a.food])).join(' + ')+'</small>',()=>{
   for(const a of pair)R.make(s,'food',a.food)
   go();effect('kitchen')
   toast(pair.map(a=>icon(a.label)+' '+icon(foods[a.food])).join(' + '),'Two snacks packed!')
  },'main','Pack for two, '+pair.map(a=>word(a.label)+' and '+word(foods[a.food])).join(', ')))
 }
 const tip=next&&!s.bag[next.food]?lessonHint(s)+' Pick a snack for the '+word(next.label).toLowerCase()+'. Pack '+icon(foods[next.food])+' '+word(foods[next.food])+'.':'Pick a snack to pack.'
 show('kitchen','🍳 Kitchen',tip,[...list,closeCard(go)],go,null,selected)
}
/// <summary>Turn on the fitting room floor or in the initial character preview.</summary>
function turnOutfit(){
 if(interaction)interaction.turn=performance.now()/1000
 else spin()
}
/// <summary>Open the wardrobe for this household.</summary>
function outfits(){return wardrobe(s,{show,card,closeCard,go,create,save,sound,effect,spin:turnOutfit,dot})}
/// <summary>Only offer decorations that still have a place in the courtyard.</summary>
function decor(){
 const exit=go
 const list=shades.flatMap((c,i)=>s.decor.includes(i)?[]:[{...card(dot(i),c,()=>{
  if(s.coins<4)return toast('💰 4','You need four coins.')
  s.decor.push(i);s.coins-=4;save();effect('coin');refreshWorld();decor()
 },'',c+' decoration, four coins'),decoration:i}])
 const title='🌷 Royal garden'+' · 💰 '+s.coins
 show('decor',title,list.length?'Pick a decoration for 4 coins.':'Your garden is complete!',[...list,closeCard(exit)],exit)
}
/// <summary>Show learned snacks or goods actually in stock. Keep the same selection after trading.</summary>
function trade(buy,vendor=shop,selected=0){
 const items=vendor===stops.candy?sweets:buy?foods.map((_,i)=>i).filter(i=>!teacher(s,'food',i)):
  goods.map((_,i)=>i).filter(i=>s.stock[i]>0)
 if(!items.length)return go()
 const exit=go,bag=buy?s.bag:s.stock
 const list=items.map((i,j)=>{
  const label=(buy?foods:goods)[i],cost=buy&&i!==0?2:1
  const name=word(label),count=bag[i]?' ×'+bag[i]:''
  const description=(buy?'Buy ':'Sell ')+name+' for '+cost+(cost===1?' coin':' coins')
  return {...card(icon(label)+count,name+'<small>💰 '+cost+'</small>',()=>{
   if(buy&&s.coins<cost)return toast('💰 '+cost,'You need more coins.')
   s.coins+=buy?-cost:cost;bag[i]+=buy?1:-1
   save();effect('coin')
   trade(buy,vendor,!buy&&!bag[i]?null:j)
  },'',description),recipe:buy?i:null,product:buy?null:i}
 })
 // Leave focus on Back if selling the last unit removes the selected tile.
 const idx=selected==null?null:Math.min(selected,list.length-1)
 const title=(buy?vendor.icon+' '+vendor.name:'💰 Sell')+' · 💰 '+s.coins
 show('trade',title,buy?'Pick a snack to buy.':'Pick something to sell.',[...list,closeCard(exit)],exit,null,idx??list.length,{vendor})
}
/// <summary>Open the castle sell counter.</summary>
function sell(){trade(false)}
/// <summary>Preview the actual equipment and only charge for upgrades this flower does not own.</summary>
function bikes(selected=0,message=''){
 visit(s,bikeShop)
 const list=catalog.map((item,i)=>{
  const cost=price(s,item)
  const equipped=item===basket?s.garage?.basket:rideFor(s)===item
  const status=equipped?'Fitted':cost?'💰 '+cost:'Ride for free'
  const tile=card(bikeIcon(item),item.name+'<small>'+item.detail+'</small><span class="price">'+status+'</span>',()=>{
   if(equipped)return
   if(!purchase(s,item)){
    const short=cost-s.coins
    return bikes(i,'You need '+short+' more '+(short===1?'coin':'coins')+'. Sell goods at the castle to earn coins.')
   }
   save();effect(cost?'coin':'bike')
   bikes(i,item===basket?'Basket fitted! Pack two snacks for friends who like the same color.':item.name+' fitted. You can switch bikes here for free.')
  },equipped?'fitted':'',item.name+', '+item.detail+', '+(cost?cost+' coins':status))
  tile.bike=item
  return tile
 })
 show('bikes','🚲 Bike shop · 💰 '+s.coins,message||'The basket fits every bike. Buy both upgrades to unlock the electric mountain bike.',[...list,closeCard(go)],go,null,selected)
}
/// <summary>Use the current flower and player position when opening a social menu.</summary>
function visits(){
 return social(s,{p,card,show,go,closeCard,save,toast,sound,effect,visitStore,friends,nearby,playInPark,spaDay,approachRoom,startOuting,ridePony})
}
/// <summary>Show the current mount in travel prompts.</summary>
function rideIcon(){return ridingPony(s)?'🐴':'🚲'}
/// <summary>Use the normal gate or mounting animation when leaving with a pony.</summary>
function ridePony(q){
 selectRide(s,q)
 go()
 if(p.inside)depart()
 else if(!p.bike)mount()
}
/// <summary>Ride with the prince to the specific wild animal he found, using the normal trail and bike.</summary>
function startOuting(person,{site,animal}){
 clearMissionRoute();delete s.escort
 returning=false;delete s.shopTrip
 delete s.pendingSite
 s.goal=animal.id;s.goalSite=site
 outing={person,site}
 go()
 if(p.inside)approachRoom('exit')
 else ride()
 toast('🚲 '+person.name+' · '+word(animal.label))
}
/// <summary>Show the actual resident at the destination and leave the rider free to befriend it.</summary>
function discover(a){
 const {person,site}=outing
 s.outingCount=(s.outingCount||0)+1
 const q={id:a.id,rare:s.rare?.includes(a.id)}
 const tip=advice(s,a,true)
 const meet=()=>{
  s.escort={key:Object.keys(stops).find(k=>stops[k]===person),site}
  p.face=Math.atan2(a.x-p.x,a.z-p.z)
  go()
  if(p.bike)mount()
 }
 show('discover',person.name,tip,[card(icon(a.label),'Meet the '+word(a.label),meet,'main'),closeCard(go)],go,null,0,{person,guest:q})
 save();nearby('call',a.id,1,0,0)
}
/// <summary>Hand over the gift in the field, then call back the exact animal that ran away.</summary>
function helpOnOuting(e,{person,present}){
 const {returnFood:food,returnColor:color}=present
 const gifts=[]
 if(food!=null)gifts.push(foodGift(food))
 if(color!=null)gifts.push(outfitGift(color))
 const retry=()=>{
  go()
  if(p.bike)mount(()=>whistle(e))
  else whistle(e)
 }
 const message=[...gifts,greetings.retry].join(' ')
 save();sound(523,659,784)
 show('discover',person.name,message,[
  card(icon(e.a.label),'Call the '+word(e.a.label)+' back',retry,'main'),closeCard(go)
 ],go,null,0,{person,present})
}
/// <summary>Read the permanent roll in small groups, even if a hero has since left the castle.</summary>
function readMemorial(page=0){
 delete s.siege.visitMemorial
 const roster=s.siege.honors||s.pets.map(q=>q.name)
 const pages=Math.max(1,Math.ceil(roster.length/12)),list=[]
 if(page+1<pages)list.push(card('→','Next',()=>readMemorial(page+1)))
 if(page)list.push(card('←','Previous',()=>readMemorial(page-1)))
 const names=roster.slice(page*12,page*12+12).map(n=>petNames.includes(n)?petLabel(n):'Friend')
 show('memorial','Guardians of Bell Town · '+(page+1)+'/'+pages,'For every friend who stood beside us.<br><br>'+names.join(' · '),[...list,closeCard(go)],go)
}
/// <summary>Move a rider's own coins between the purse and the bank.</summary>
function bank(){
 s.savings??=0
 const transfer=n=>{
  if(s.coins<n||s.savings< -n)return toast('There are not enough coins.')
  s.savings+=n;s.coins-=n;save();effect('coin');bank()
 }
 show('bank','Bell Town Bank','Purse · '+s.coins+' coins　 Savings · '+s.savings+' coins',
  [1,5,-1,-5].map(n=>card(n>0?'🏦':'💰',(n>0?'Deposit ':'Withdraw ')+Math.abs(n),()=>transfer(n))).concat(closeCard(go)),go)
}
/// <summary>Sell ready-to-give bouquets or the full garden color collection.</summary>
function florist(){
 show('florist','Petal & Stem · 💰 '+s.coins,'Bouquets in your basket · '+(s.bouquets||0),[
  card('💐','Gift bouquet · 1 coin',()=>{
   if(!s.coins)return toast('A bouquet costs one coin.')
   s.coins--;s.bouquets=(s.bouquets||0)+1;save();effect('coin');florist()
  }),card('🌹','Garden decorations',decor),closeCard(go)],go)
}
/// <summary>Open the correct counter or conversation on arrival.</summary>
function market(vendor=shop){
 visit(s,vendor)
 if(s.shopTrip){delete s.shopTrip;save()}
 if(vendor===bikeShop)return bikes()
 if(vendor===shops[1])return visits().spa()
 if(vendor===stops.bank)return bank()
 if(vendor===stops.florist)return florist()
 if(vendor===stops.play)return visits().playground(nearbyRide(p))
 if(princes.includes(vendor))return visits().court(vendor)
 trade(true,vendor)
}
/// <summary>Let any rider read the guide without changing a flower or starting a ride.</summary>
function howToPlay(exit,page=0){
 const pages=guidePages(usingPad,minimumGuests)
 const [picture,title,description]=pages[page]
 const last=page===pages.length-1
 const list=[card(last?'✓':'→',last?'Done':'Next',last?exit:()=>howToPlay(exit,page+1),'main')]
 if(page)list.push(card('←','Previous',()=>howToPlay(exit,page-1)))
 if(!last)list.push(closeCard(exit))
 show('guidebook',picture+' '+title,description,list,exit)
}
/// <summary>Save the choice for just this flower, leaving the current trip intact.</summary>
function toggleTutorial(){
 if(s.tutorial)delete s.tutorial
 else s.tutorial='ride'
 showLesson(null)
 save()
 if(menu)go()
 else hudAt=0
}
$('skipTutorial').onclick=toggleTutorial
/// <summary>Control audio and assistance or export a save.</summary>
function settings(idx=0){
 let list=['music','sound','assist'].map((k,i)=>card(['🎶','🔔','🧭'][i]+(s[k]?' ✅':' ❌'),['Music','Sounds','Gold trail'][i],()=>{
  s[k]=!s[k];settings(i)
 }))
 list.push(card('🎥 ×'+s.sensitivity,'Camera',()=>{s.sensitivity=s.sensitivity===1.5?.5:s.sensitivity+.5;settings(3)}),
 card('💾','Export',()=>{
  save();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([localStorage.getItem(key(slot))],{type:'application/json'}))
  a.download='Charmed-'+(slot+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }),card('🌷','Riders',slots),card('🏰','Home',()=>{go();returnHome()}),closeCard(go))
 list.push(card(s.lightMode?'🌿':'🌄',s.lightMode?'Light graphics':'Full graphics',()=>{s.lightMode=!s.lightMode;save();settings(8)}))
 list.push(card('📖','How to play',()=>howToPlay(()=>settings(9))),card('🚲',s.tutorial?'Skip tutorial':'Start tutorial',toggleTutorial))
 const nameIndex=list.length,readNames=s.readNames!==false
 list.push(card(readNames?'🔊':'🔇','Read names<strong>'+(readNames?'On':'Off')+'</strong>',()=>{
  s.readNames=!readNames
  save();settings(nameIndex)
 },'animalStyle','Read names'))
 const sample=animals[s.pets[s.carry]?.id??s.guest?.id??s.goal]||animals[0]
 const index=list.length,on=s.realisticAnimals
 list.push(card(icon(sample.label),'More realistic animals<strong>'+(on?'On':'Off')+'</strong>',()=>{
  s.realisticAnimals=!on
  save();refreshWorld(escortPrince(s,p));settings(index)
 },'wide animalStyle','More realistic animals'))
 const current=ridingPony(s),pony=current||s.pets.find(q=>q.id===ponyId&&!q.away)
 if(pony){
  const rideIndex=list.length
  list.push(card(current?'🚲':'🐴','Ride '+(current?bikeFor(s).name:pony.name),()=>{
   selectRide(s,current?null:pony)
   if(!p.inside&&!p.bike)p.park=alongside()
   stop(p);save();refreshWorld(escortPrince(s,p));settings(rideIndex)
  }))
 }
 show('settings','⚙️ Settings','Choose what to change.',list,go,{id:sample.id,rare:s.rare?.includes(sample.id)},idx)
 choices[nameIndex].setAttribute('role','switch')
 choices[nameIndex].setAttribute('aria-checked',String(readNames))
 choices[index].setAttribute('role','switch')
 choices[index].setAttribute('aria-checked',String(on))
}
$('importer').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
  let d=JSON.parse(await f.text()),i=[0,1,2].find(i=>!localStorage.getItem(key(i)))
  if(i==null)return toast('🌷 All flowers are in use.')
  let valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
  let petOk=q=>valid(q.id,animals.length)&&petNames.includes(q.name)
  const riding=R.passengers(d)
  if(![d.bouquets??0,d.savings??0].every(n=>valid(n,1e9)))throw Error()
  if(d.escort&&(!valid(d.escort.site,sites.length)||!princes.includes(stops[d.escort.key]))||
   d.pendingSite!=null&&!valid(d.pendingSite,sites.length)||!validCampaign(d,petOk)||!validVoyage(d)||d.outingCount!=null&&!valid(d.outingCount,Number.MAX_SAFE_INTEGER)||
   d.spouse!=null&&!princes.includes(stops[d.spouse])||!validGarage(d)||d.shopTrip!=null&&!Object.hasOwn(stops,d.shopTrip)||
   d.frontGuest&&(!d.garage?.basket||!d.guest?.name)||
   riding.some(q=>!valid(q.id,animals.length)||q.name&&!petOk(q)||q.site!=null&&(!valid(q.site,sites.length)||sites[q.site].id!==q.id))||
   new Set(riding.map(q=>q.site??R.homeSite(q.id))).size!==riding.length)throw Error()
  if(!valid(d.color,12)||!valid(d.style,styles.length)||!valid(d.start,12)||!valid(d.skin,4)||!valid(d.cut,4)||!valid(d.hair,5)||
   !d.pets.every(q=>petOk(q)&&(q.away==null||['spa','leo','amir','kai'].includes(q.away)))||
   d.carry!=null&&!valid(d.carry,d.pets.length)||
   d.hearts!=null&&(typeof d.hearts!=='object'||Array.isArray(d.hearts)||Object.values(d.hearts).some(n=>!valid(n,4)))||
   d.successes!=null&&(!Array.isArray(d.successes)||d.successes.some(k=>!celebrations.some(c=>c.kind===k)))||
   !d.closet.length||!d.closet.every(n=>valid(n,styles.length*colors.length))||![40,45,46,goods.length].includes(d.stock.length)||![21,30,35,36,foods.length].includes(d.bag.length)||
   ![...d.stock,...d.bag,d.coins].every(n=>valid(n,1e9))||!d.decor.every(n=>valid(n,12))||
   ![.5,1,1.5].includes(d.sensitivity)||!valid(d.goal+2,animals.length+2)||!Number.isFinite(d.time)||!Array.isArray(d.rare))throw Error()
  R.upgrade(d);delete d.ball;delete d.escort;d.position=initial();localStorage.setItem(key(i),JSON.stringify(d));slots()
 }catch{toast('⚠️ Invalid backup')}
}
/// <summary>Follow a selected trail until just outside the interaction point.</summary>
function ride(){
 if(p.inside)return approachRoom(suggestedRoom())
 if(auto){outing=null;auto=false;stop(p);return}
 if(goal()===home){
  if(inGate(p))return beginGate(false)
  returning=true
 }
 if(!p.bike){mount('ride');return}
 releaseCamera();stop(p);navigate();auto=true
}
/// <summary>The encyclopedia is available only while physically in the library.</summary>
function openBook(){
 if(p.inside&&roomAt(p)===places.book)show('library','','',[],go)
}
/// <summary>Route a button event to the menu or outdoor controls.</summary>
function input(code){
 if(intro){
  if(code&&typeof code!=='number'){intro.skip();pad.releaseMotion()}
  return
 }
 if(tumble){
  if(code&&standUp(tumble)){
   $('standUp').hidden=true
   effect('stand');pad.releaseMotion();keys={}
  }
  return
 }
 if(target?.gift||crossing)return
 if(transfer){
  if(code==='y'||code==='ride'||code==='a'&&(!transfer.rising||s.guest))transfer.next=code
  return
 }
 if(menu==='library')return reading(code)
 if(table)return table.input(code)
 if(menu==='combat'){
  if(code==='a')interaction.slash()
  if(code==='b'||code==='start')back()
  return
 }
 if(menu){
  if(code==='a')choose(focus)
  else if(code==='b')back?.()
  else if(typeof code==='number')moveFocus(code)
  return
 }
 if(!s.ball&&s.siege&&(code==='orders'||p.inside&&code==='y')){
  if(s.siege.stage==='won')return s.voyage&&s.voyage.phase!=='complete'?journey().open():visitPrison()
  return campaign().story()
 }
 if(sitting&&(code==='b'||code==='a'))return standFromSeat()
 if(code==='b'&&!s.ball&&!p.bike&&s.carry!=null)return setDown()
 if(p.inside){
  if(s.ball){
   if(code==='a')dance()
   if(code==='b'||code==='start')ballMenu()
   return
  }
  if(code==='ball')return approachRoom('ballroom')
  if(code==='rooms')return castle()
  if(code==='a')indoorAction()[1]()
  else if(code==='b')castle()
  else if(code==='x'||code==='ride')approachRoom(suggestedRoom())
  else if(code==='book'||code==='y')openBook()
  else if(code==='pet')petButton()
  else if(code==='start')settings()
  return
 }
 if(code==='a')act()
 if(code==='b')mount()
 if(code==='x')hint()
 if(code==='y')returnHome()
 if(code==='start')settings()
 if(code==='ride')ride()
 if(code==='bell'&&p.bike)ridingPony(s)?mountSound():effect('bell')
 if(code==='cruise'&&p.bike){auto=false;p.cruise=!p.cruise;sound(p.cruise?880:440)}
}
/// <summary>Lower the pet onto a walkable spot within reach without changing the adoption baskets.</summary>
function setDown(){
 const i=s.carry,q=s.pets[i]
 if(!q)return
 const slide=p.inside?walkHall:advance
 const separation=p.inside?pickupReach(q.id)-.36:1.1
 // Prefer a spot visible on either side of the princess, clear of the bike and other pets.
 let spot={x:p.x,z:p.z},best=-Infinity
 for(const turn of [1,-1,1.6,-1.6,0,2.4,-2.4,Math.PI]){
  const candidate={x:p.x,z:p.z}
  slide(candidate,separation*Math.sin(p.face+turn),separation*Math.cos(p.face+turn))
  if(distance(p,candidate)<.68)continue
  const across=(candidate.x-p.x)*Math.cos(p.yaw)-(candidate.z-p.z)*Math.sin(p.yaw)
  const occupied=p.inside?residents.some(b=>distance(b,candidate)<b.radius+separation*.56):p.park&&distance(p.park,candidate)<1.12
  const score=Math.abs(across)+.3*Math.cos(turn)-(occupied?3:0)
  if(score>best){spot=candidate;best=score}
 }
 if(!p.inside&&q.id===ponyId&&s.mount===(q.site??ponyId))selectRide(s)
 resting={...spot,q,i,walker:p,fromX:p.x+.44*Math.sin(p.face),fromZ:p.z+.44*Math.cos(p.face),start:performance.now()/1000}
 delete s.carry
 walkTo=null;keys={};pad.releaseMotion();stop(p)
 go();effect('friend')
}
/// <summary>Pick up the actual resident and show shortcuts while leaving the walk controls active.</summary>
function takePet(i,bed){
 const q=s.pets[i]
 if(!q||q.away)return
 stop(p);keys={};pad.releaseMotion()
 if(bed)p.face=Math.atan2(bed.x-p.x,bed.z-p.z)
 else p.face=p.yaw
 s.carry=i;go();effect('friend')
 if(!bed)nearby('hello',q.id,0,0,0)
 liftPet(bed)
 if(!p.inside)return
 const bar=$('quickPet')
 bar.innerHTML=illustrated('<button>🎾 Catch</button><button>♟ Games</button><button>💧 Spa</button><button>🎠 Park</button><button>🐾 '+(usingPad?'RS':'P')+' · More</button>')
 const actions=[()=>approachRoom('catch'),()=>approachRoom('games'),()=>visitStore('spa'),()=>visitStore('play'),petButton]
 Array.from(bar.children).forEach((button,k)=>button.onclick=actions[k])
 if(q.id===ponyId){
  const button=document.createElement('button')
  button.textContent='🐴 Ride '+q.name
  button.onclick=()=>ridePony(q)
  bar.prepend(button)
 }
 bar.hidden=false;hudAt=0
 clearTimeout(quickTimer)
 quickTimer=setTimeout(()=>bar.hidden=true,8200)
}
let quickTimer
/// <summary>Reach a carried pet without going back through the Friends room.</summary>
function petButton(){
 if(!p.inside)return
 if(s.pets[s.carry])return visits().petMenu(s.carry)
 if(p.inside&&s.pets.length)return friends()
 if(!s.guest)visits().town()
}
for(const [id,code] of Object.entries({standUp:'a',hallMap:'rooms',nearAction:'a',nearBack:'b',orders:'orders',action:'a',mount:'b',ball:'ball',help:'x',book:'book',castleRide:'y',pet:'pet',pause:'start',compass:'ride'})){
 $(id).onclick=()=>input(code)
}
$('signs').onclick=event=>{
 const button=event.target.closest('[data-room]')
 if(button&&!menu)approachRoom(button.dataset.room)
}
const bindings={KeyM:'rooms',KeyH:'orders',KeyV:'ball',Space:'a',Enter:'a',KeyB:'b',Escape:'start',KeyX:'x',KeyY:'y',KeyK:'book',KeyP:'pet',KeyG:'ride',KeyC:'cruise',KeyF:'bell'}
const dirs={ArrowLeft:-1,ArrowRight:1,ArrowDown:3,ArrowUp:-3,KeyA:-1,KeyD:1,KeyS:3,KeyW:-3}
window.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.code
 if(intro){
  if(k==='Space'||k==='Enter'||k==='Escape'){
   e.preventDefault()
   if(!e.repeat){intro.skip();recordCommand(false)}
  }
  return
 }
 if(e.target===$('skipTutorial')&&(k==='Space'||k==='Enter'))return
 if(bindings[k]||dirs[k]||k==='KeyQ'||k==='KeyE'){
  e.preventDefault()
  if(!e.repeat)recordCommand(false)
 }
 if(!e.repeat){
  keys[k]=true
  if(shelf&&Math.abs(dirs[k])===1)repeatAt=performance.now()+370
  input(menu&&k==='Escape'?'b':bindings[k]||dirs[k])
 }
}
window.onkeyup=e=>keys[e.code]=false
/// <summary>Brake immediately without closing menus or losing a passenger.</summary>
function brake(){
 if(transfer)transfer.next=null
 axis=[0,0,0,0];keys={};stop(p);auto=false;save()
}
/// <summary>Show only actions in reach. Leave the buttons intact as the camera moves.</summary>
function overhead(primary='',secondary=''){
 const bar=$('overhead')
 bar.hidden=!primary&&!secondary
 for(const [id,key,hint] of [['nearAction',primaryKey(),primary],['nearBack','B',secondary]]){
  const button=$(id)
  button.hidden=!hint
  if(!hint)continue
  if(button.firstElementChild.textContent!==key)button.firstElementChild.textContent=key
  if(button.lastElementChild.textContent!==hint)button.lastElementChild.textContent=hint
 }
}
/// <summary>Keep the companion visible by name even when the camera is behind the player.</summary>
function petPrompt(){
 const w=s.siege
 $('orders').hidden=!w
 if(w){
  const job=w.stage==='lost'?'Rescue '+s.pets.length+'/24':w.stage==='won'?(s.voyage&&s.voyage.phase!=='complete'?'🚀 Expedition':'🔒 Prison'):assignment(s)?.job||'Castle quests'
  $('orders').textContent=(usingPad&&p.inside?'Y':'H')+' · '+job
 }
 const q=s.pets[s.carry]
 $('pet').textContent=(usingPad?'RS':'P')+' 🐾'+(q?' '+q.name:'')
 $('pet').hidden=!p.inside||!s.pets.length
 $('book').hidden=!p.inside||roomAt(p)!==places.book||!!s.ball
 $('pet').classList.toggle('carrying',!!q)
}
/// <summary>Keep button prompts consistent when changing devices.</summary>
const historyKeys=commandHistory()
/// <summary>Change all visible button labels at the same time as the overhead hints.</summary>
function recordCommand(fromPad){
 const enabled=historyKeys.record(fromPad)
 if(usingPad!==enabled)usePad(enabled)
}
/// <summary>Update the button style without disturbing the current selection.</summary>
function usePad(enabled){
 $('book').textContent=(enabled?'View':'K')+' 📖'
 usingPad=enabled
 hudAt=0
 const more=$('quickPet').lastElementChild
 if(more)more.textContent='🐾 '+(usingPad?'RS':'P')+' · More'
 petPrompt()
 document.body.dataset.input=enabled?'pad':'keys'
}
const primaryKey=()=>usingPad?'A':'Space'
const pad=controller(()=>navigator.getGamepads?.(),code=>{
 if(typeof code==='number'&&!menu&&!tumble?.waiting)return
 wake();input(code)
},connected=>{
 if(!connected){historyKeys.reset();usePad(false);brake()}
 toast(connected?'🎮 ✅':'🎮 🔌 ⌨️',connected?'Controller ready.':'Controller unplugged. Plug it in and tap a button. You can also use the keyboard.')
},()=>recordCommand(true))
let focused=true,drag=null,orbit=false,recenter=false,returnYaw=0
/// <summary>Stop following the pointer if a menu, device change or focus loss interrupts a drag.</summary>
function releaseCamera(){
 if(drag&&canvas.hasPointerCapture(drag.id))canvas.releasePointerCapture(drag.id)
 drag=null;orbit=false;recenter=false
}
window.addEventListener('gamepaddisconnected',event=>pad.reset(event.gamepad.index))
/// <summary>Release held controls on blur while letting the simulation and automatic trips continue.</summary>
function blurGame(){
 slashPointer=null
 sayName(null)
 focused=false;releaseCamera();keys={};axis=[0,0,0,0];pad.reset(null,true);save()
}
window.addEventListener('blur',blurGame)
window.addEventListener('focus',()=>{focused=true})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)blurGame()
 else {focused=document.hasFocus();advanceTo(performance.now(),true)}
})
const canvas=document.querySelector('canvas')
let graphicsLost=false
canvas.addEventListener('pointerdown',event=>{
 if(menu&&menu!=='combat'||transfer||crossing||tumble&&!tumble.waiting||target?.gift||event.button!==0||!event.isPrimary)return
 canvas.setPointerCapture(event.pointerId)
 drag={id:event.pointerId,x:event.clientX,y:event.clientY}
})
canvas.addEventListener('pointermove',event=>{
 if(!drag||drag.id!==event.pointerId)return
 const dx=event.clientX-drag.x,dy=event.clientY-drag.y
 if(!dx&&!dy)return
 const cameraRider=interaction?.rider||p
 cameraRider.yaw-=dx*5.7*s.sensitivity/canvas.clientWidth
 cameraRider.pitch=Math.min(3.4,Math.max(-.75,cameraRider.pitch+dy*6*s.sensitivity/canvas.clientHeight))
 if(interaction?.rider)cameraRider.look=1.55
 drag.x=event.clientX;drag.y=event.clientY
 orbit=true;recenter=false
})
canvas.addEventListener('lostpointercapture',event=>{if(drag?.id===event.pointerId)drag=null})
/// <summary>Keep a dragged view until movement resumes. Blend the pitch back to riding height.</summary>
function faceForward(moving,dt){
 if(!drag&&moving&&orbit){
  orbit=false;recenter=true;p.look=0
  returnYaw=p.face-Math.PI
 }
 if(!recenter)return
 p.pitch*=Math.exp(-dt*7)
 const heading=p.bike?p.face-Math.PI:returnYaw
 p.yaw=turnTo(p.yaw,heading,1-Math.exp(-dt*7))
 if(Math.abs(p.pitch)<.008&&Math.abs(turnTo(p.yaw,heading,1)-p.yaw)<.01)recenter=false
}
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();graphicsLost=true;mix?.pause(true);brake();toast('⏳ Restoring graphics')
})
canvas.addEventListener('webglcontextrestored',()=>{
 graphicsLost=false;mix?.pause(false);titleVolume();pad.reset(null,true);toast('✅ Graphics restored')
})
const held=(...ks)=>ks.some(k=>keys[k])?1:0
/// <summary>Orbit the rider independently of movement, including while waiting after a crash.</summary>
function panCamera(dt){
 const turn=axis[2]+held('KeyE')-held('KeyQ')
 p.yaw-=turn*dt*2.6*s.sensitivity
 p.pitch=Math.min(3.4,Math.max(-.75,p.pitch+axis[3]*dt*3*s.sensitivity))
 p.look=turn?1.55:Math.max(0,(p.look||0)-dt)
}
/// <summary>Blend guided navigation, physical riding and camera-relative walking.</summary>
function move(dt){
 const oldX=p.x,oldZ=p.z
 let x=axis[0]+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'),z=axis[1]+held('ArrowDown','KeyS')-held('ArrowUp','KeyW')
 panCamera(dt)
 faceForward(x||z||axis[4]||axis[5],dt)
 if(x||z||axis[4]||axis[5]){outing=null;auto=false;target=null;progress=0}
 if(auto){
  const end=goal(),remaining=distance(p,end)
  const arrival=end===home?.29:end===stops.play?1.15:end===memorial?2.3:4.1
  if(!path.length&&remaining>=arrival){
   auto=false;stop(p);toast('Walk a few steps and try the guide again.')
   return
  }
  if(remaining<arrival){
   auto=false;stop(p)
   if(end===home)return beginGate(false)
   if(end===trip(s))return campaign().arrive()
   if(end===jail)return campaign().story()
   if(end===memorial)return readMemorial()
   if(end===portGate){delete s.voyage.trip;return journey().open()}
   if(end===cargo(s))return journey().pickup()
   if(end.waypoint){
    delete s.mapPin;navigate();effect('arrive');save();toast('🚩 Waypoint reached')
    return
   }
   if(end.icon){market(end);return}
   p.yaw=Math.atan2(p.x-goal().x,p.z-goal().z)+.64;effect('arrive')
   if(outing&&sites[outing.site]===end)discover(end)
   return
  }
  guide(p,path,dt,offRoad(p.x,p.z),remaining,rideFor(s))
  if(tickTrail(path.length))pathDots(path)
 }else if(p.bike){
  cycle(p,dt,Math.min(1,Math.max(-1,x)),Math.min(1,Math.max(0,-z,axis[5]||0)),Math.min(1,Math.max(0,z,axis[4]||0)),offRoad(p.x,p.z),pedalStep,rideFor(s))
 }else{
  let dx=x*Math.cos(p.yaw)+z*Math.sin(p.yaw),dz=z*Math.cos(p.yaw)-x*Math.sin(p.yaw),len=Math.hypot(dx,dz)
  p.moving=len>.01
  if(p.moving){
   let d=dt*4.2*Math.min(1,len)
   p.face=turnTo(p.face,Math.atan2(dx,dz),1-Math.exp(-dt*15))
   advance(p,dx/len*d,dz/len*d);measureStep(oldX,oldZ)
  }
 }
 if(s.escort){
  const leaving=rideWithPrince(s,p,dt,auto&&goal()===home)
  if(leaving){
   toast(leaving.name+' · “'+greetings.goingHome+'”')
   if(s.sound)sayName(greetings.goingHome,{prince:true})
   save()
  }
 }
 const touched=p.moving&&brush(oldX,oldZ,p)
 if(touched&&!p.inPlants)effect('leaves')
 p.inPlants=!!touched&&p.bike
 if(tumble)return dismountOnImpact()
 if(p.bike&&!p.look&&p.moving&&!orbit&&!drag)p.yaw=turnTo(p.yaw,p.face-Math.PI+(auto?.16:0),1-Math.exp(-dt*(auto?3:5)))
}
/// <summary>Check color at a distance, then check for the treat after coming close enough to sniff.</summary>
function encounter(dt){
 for(const e of entries){
  const run=e.escape
  if(!run)continue
  run.time+=dt
  const u=Math.min(1,Math.max(0,(run.time-.16)/1.14))
  const d=run.distance*u*u*(3-2*u)
  e.dx=run.x+Math.sin(run.angle)*d;e.dz=run.z+Math.cos(run.angle)*d
  if(u===1&&e.i===s.escort?.site&&!s.escort.ride&&!s.escort.helped){
   const gift=outingGift(s,p,e.i)
   if(gift){
    e.escape=null
    return helpOnOuting(e,gift)
   }
  }
  if(run.time>2.65){
   e.escape=null
   if(e===target){target=null;progress=0}
  }
 }
 const e=target
 if(!e||e.escape||progress===1&&!e.miss)return
 const {a,from,miss}=e
 e.time+=dt/(a.id===5?3.4:2.3)
 const u=miss==='color'?0:Math.max(0,Math.min(1,e.time))
 progress=u*u*(3-2*u)
 e.dx=from.x-a.x+(e.meeting.x-from.x)*progress
 e.dz=from.z-a.z+(e.meeting.z-from.z)*progress
 if(miss==='color'?e.time>=.03:miss==='food'&&e.time>=1.16){
  e.escape=escapeRun(e,p)
  effect('scurry')
 }else if(progress===1&&!miss){
  effect('ready')
 }
}
const mapPaths=[]
for(let i=0;i<3;i++){
 let path=''
 for(let z=-384;z<=384;z+=3)path+=(path?'L':'M')+[lane(z),-188+13*Math.sin(z*.038),216+10*Math.sin(z*.033)][i]+' '+z
 mapPaths.push(path)
}
for(let b of bridges){
 let path=''
 for(let x=-384;x<=384;x+=3)path+=(path?'L':'M')+x+' '+(b+9*Math.sin((x-136)*.032)*Math.max(0,Math.min(1,(Math.abs(x-136)-12)/21)))
 mapPaths.push(path)
}
$('roads').setAttribute('d',mapPaths.join(' ')+streetMap)
let trailSize=-1
/// <summary>Refresh trail markers only when a waypoint has been reached.</summary>
function tickTrail(size){if(size===trailSize)return false;trailSize=size;return true}
let hudAt=0,last=performance.now(),repath=0
/// <summary>Keep only the current trip and the next action on screen.</summary>
function hud(t){
 if(t<hudAt)return
 hudAt=t+95
 if(p.inside)return indoorHud()
 observe(s,p,entries,plantCells)
 const a=goal(),d=Math.round(distance(p,a)),angle=Math.atan2(a.x-p.x,p.z-a.z)+p.yaw
 $('guide').hidden=!!target
 if(!target){
  $('valleyMap').setAttribute('transform','scale(.43) rotate('+p.yaw*180/Math.PI+') translate('+(-p.x)+' '+(-p.z)+')')
  $('pointer').setAttribute('transform','rotate('+((Math.PI-p.face+p.yaw)*180/Math.PI)+')')
  $('pin').setAttribute('cx',a.x);$('pin').setAttribute('cy',a.z)
  $('course').setAttribute('d','M'+p.x+' '+p.z+path.map(v=>' L'+v.x+' '+v.z).join(''))
  const destination=a===home?'🏰':a.icon||icon(a.label)
  $('compass').innerHTML=illustrated((usingPad?'LB':'G')+' <span id="arrow" style="transform:rotate('+angle+'rad)">↑</span> '+destination+' '+d+' m')
 }
 $('speed').innerHTML=p.bike&&p.moving&&!auto?((p.speed<0?'↶ ':p.cruise?'✧ ':'')+Math.round(Math.abs(p.speed)*3.6)+' <small>KM/H</small>'):''
 const snack=(target?.a||a).food
 const packed=s.bag[snack]?icon(foods[snack])+' ×'+s.bag[snack]:''
 $('stats').innerHTML=illustrated(s.frontGuest?R.passengers(s).map(q=>icon(animals[q.id].label)).join(' '):
  s.guest?.name?petLabel(s.guest.name):a.icon?'💰 '+s.coins:dot(s.color)+' '+packed)
 const [label,action,verb,near]=context()
 showLesson(s.tutorial?trailLesson(s,{pad:usingPad,auto,moving:p.moving,transfer,action:verb,near,target,distance:d,
  destination:a===home?'home':a.icon?'shop':a}):null)
 const waiting=target&&!target.escape&&(progress<1||target.miss)
 $('action').innerHTML=illustrated(transfer?(p.bike?'👟 → '+rideIcon():rideIcon()+' → 👟'):(waiting?'':primaryKey()+'　')+label)
 const carrying=!p.bike&&s.carry!=null
 $('mount').hidden=!!transfer||action===mount&&!carrying
 $('mount').innerHTML=carrying?'B · Set down':illustrated('B '+(p.bike?'👟':rideIcon()))
 const hint=verb==='hop'?'hop off':verb==='castle'?'enter':verb==='guide'||verb==='home'?'':verb
 const byBike=!p.bike&&p.park&&distance(p,p.park)<1.7
 if(transfer||target?.gift)overhead()
 else overhead(hint,carrying?'set down':byBike?'ride':'')
}
/// <summary>Run one bounded simulation step, with or without a visible canvas.</summary>
function simulate(t,dt){
 if(menu==='combat'){
  if(focused&&!document.hidden)interaction.step(dt,axis[0]+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'),
   axis[1]+held('ArrowDown','KeyS')-held('ArrowUp','KeyW'),held('Space','Enter')||pad.slashing()||slashPointer!=null,
   {pedal:axis[5],brake:axis[4],pan:(axis[2]+held('KeyE')-held('KeyQ'))*s.sensitivity,pitch:axis[3]*s.sensitivity,drag:!!drag})
  return
 }
 if(crossing)gateStep(dt)
 else if(tumble){getUp(dt);if(!tumble)hud(t)}
 else if(target?.gift)share(dt)
 else if(transfer){stepAcross(dt);if(!menu)hud(t)}
 else if(!menu){
  R.tick(s,dt)
  if(p.inside)stroll(dt)
  else move(dt)
  if(!menu&&!p.inside&&!tumble&&!crossing){
   encounter(dt)
   if(inGate(p))beginGate(false)
  }
  if(!menu&&!tumble&&!crossing){
   hud(t)
   if(!p.inside&&!auto&&t>repath&&p.moving){refreshRoute();repath=t+850}
  }
 }
}
/// <summary>Browsers may stop animation frames on hidden tabs. Share a clock with a low-frequency timer.</summary>
function advanceTo(t,background){
 if(graphicsLost||t<=last)return
 const seconds=(t-last)/1000
 last=t
 axis=focused&&!background?pad.poll(t):[0,0,0,0]
 if(intro){
  if(background)return
  if(!intro.frame(t)){intro=null;titleVolume()}
  else if($('menu').style.visibility==='hidden')return
 }
 if(shelf&&t>=repeatAt&&focused&&!background){
  const step=held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')
  if(step){moveFocus(step);repeatAt=t+205}
 }
 const catchUp=background||!focused||!!s.ball
 let remaining=catchUp?Math.min(seconds,60):Math.min(seconds,.08)
 while(remaining>.00001){
  const dt=Math.min(.08,remaining)
  simulate(t,dt);remaining-=dt
 }
 if(catchUp&&seconds>60&&!menu)R.tick(s,seconds-60)
 if(!intro)mix?.update(s,p,menu)
 if(!background&&interaction?.finish&&interaction.theater.finished)interaction.finish()
 if(!background)interaction?.voice?.update(Math.min(.25,seconds))
 if(!background)draw(s,sittingPose(p,sitting,visitor),menu,target,progress,Math.min(.08,seconds),nearby,crossing?.pose||transfer,tumble,crossing,table,interaction,(auto&&outing?.person)||escortPrince(s,p))
}
/// <summary>Draw visible frames only. Hidden progress does not require WebGL work.</summary>
function frame(t){
 if(!document.hidden)advanceTo(t,false)
 requestAnimationFrame(frame)
}
setInterval(()=>{if(document.hidden)advanceTo(performance.now(),true)},250)
usePad(false);slots()
intro=openingCredit($('credit'),$('menu'),speaker)
if(speaker.dataset.choice==='on')wake()
// Prime the actual title scene before the wipe so shader compilation cannot stall the reveal.
draw(s,p,menu,target,progress,0,nearby)
requestAnimationFrame(frame)
