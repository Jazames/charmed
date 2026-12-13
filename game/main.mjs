import {lane,road,offRoad,bridges} from './paths.mjs'
import {soundscape} from './sound.mjs'
import {cycle,stop,turnTo} from './cycle.mjs'
import {controller} from './controls.mjs'
import {icon,illustrated} from './pictures.mjs'
import * as R from './rules.mjs'
import {entries,rebuild,draw,preview,pathDots,spin} from './view.mjs'
import {home,clear,route,advance} from './world.mjs'
import {shops,shop,streetMap} from './town.mjs'
const {animals,foods,colors,styles,goods,shades,word,teacher,favorite}=R
const $=id=>document.getElementById(id),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
/// <summary>Crop the actual fabric color from the twelve rendered poses of this style.</summary>
function garmentPicture(style,color){
 const x=color%4*100/3,y=Math.floor(color/4)*50
 return '<span class="look" role="img" aria-label="'+shades[color]+' '+styles[style]+'" style="background-image:url(./wardrobe/'+style+'.webp?dyes=1);background-position:'+x+'% '+y+'%"></span>'
}
const dot=i=>'<i style="background:'+colors[i]+'"></i>'
const initial=()=>({x:0,z:180,face:Math.PI,yaw:0,pitch:0,bike:true,steps:0,moving:false,steer:0,lean:0,speed:0,look:0})
let s=R.fresh(),p=initial(),slot=-1,menu='',buttons=[],focus=0,back,keys={},target=null,progress=0,auto=false,path=[]
let transfer=null,usingPad=false,leaving=false
let audio,mix,noticeTimer,lastSpeech='',axis=[0,0,0,0]
const key=i=>'charmed.v1.'+i
/// <summary>Persist the entire household and current location in a single write.</summary>
function save(){
 if(slot>=0&&s.closet.length)try{localStorage.setItem(key(slot),JSON.stringify({...s,position:p}))}catch{toast('⚠️ Save failed. Export a backup.')}
}
window.addEventListener('pagehide',save)
setInterval(save,5000)
/// <summary>Activate synthesis on the first input permitted by the browser.</summary>
function wake(){
 if(!audio&&window.AudioContext){
  try{audio=new AudioContext();mix=soundscape(audio)}
  catch{return}
 }
 if(audio?.state==='suspended')audio.resume().catch(()=>{})
}
for(let event of ['pointerdown','keydown'])window.addEventListener(event,wake)
/// <summary>Play a short melody through the effects bus.</summary>
function sound(...notes){if(s.sound)mix?.chime(...notes)}
/// <summary>Keep all effects independent of the music setting.</summary>
function effect(name){if(s.sound)mix?.action(name)}
/// <summary>Pan each animal by its position relative to the camera.</summary>
function nearby(cue,id,distance,x,z){
 if(s.sound&&(cue==='hello'||!window.speechSynthesis?.speaking))mix?.animal(cue,id,distance,(x*Math.cos(p.yaw)-z*Math.sin(p.yaw))/10)
}
/// <summary>Read the current hint or focused card using the system English voice.</summary>
function speak(text){
 lastSpeech=text
 if(!s.voice||!window.speechSynthesis||!text)return
 speechSynthesis.cancel()
 let msg=new SpeechSynthesisUtterance(text.replace(/<[^>]*>/g,' ').replace(/[^a-zA-Z0-9 ,.!?'-]/g,' '))
 msg.lang='en-US';msg.rate=.91;speechSynthesis.speak(msg)
}
/// <summary>Display and narrate a temporary hint.</summary>
function toast(text,voice=text){
 $('notice').hidden=false;$('notice').innerHTML=illustrated(text);clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>$('notice').hidden=true,3300);speak(voice)
}
/// <summary>Represent a pictured menu action with its narration and handler.</summary>
function card(pic,name,fn,cls='',voice=name){return {pic,name,fn,cls,voice}}
const closeCard=fn=>card('↩','Back',fn,'back')
/// <summary>Move the menu highlight and read the selected card.</summary>
function select(i,read=true){
 let nodes=document.querySelectorAll('.grid button')
 if(!nodes.length)return
 nodes[focus]?.classList.remove('focus');focus=(i+nodes.length)%nodes.length
 nodes[focus].classList.add('focus');nodes[focus].scrollIntoView({block:'nearest'})
 if(buttons[focus].outfit)preview({...s,...buttons[focus].outfit})
 if(buttons[focus].recipe!=null)preview(s,null,false,buttons[focus].recipe)
 const friend=buttons[focus].friend
 if(friend)preview(s,{id:friend.id,rare:friend.rare??s.rare?.includes(friend.id)})
 if(read)speak(buttons[focus].voice)
}
/// <summary>Follow the visible grid, including short rows and full-width buttons.</summary>
function moveFocus(delta){
 const nodes=[...document.querySelectorAll('.grid button')]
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
/// <summary>Use a single menu action list for pointer, controller and keyboard.</summary>
function show(id,title,desc,list,cancel=null,q=null,idx=0){
 const entering=menu!==id
 pad.releaseMotion()
 $('notice').hidden=true;stop(p);menu=id;buttons=list;back=cancel;auto=false;keys={};$('hud').hidden=true
 $('menu').innerHTML=illustrated((['slots','create'].includes(id)?'<div id="brand">Charmed<span>A BICYCLE FAIRY TALE</span></div>':'')+
 '<section id="panel"><h2>'+title+'</h2><p>'+desc+'</p><div class="grid">'+list.map(a=>'<button class="'+a.cls+'"><b>'+a.pic+'</b>'+a.name+'</button>').join('')+'</div></section>')
 $('panel').classList.toggle('kitchen',id==='kitchen')
 $('panel').classList.toggle('entering',entering)
 $('menu').dataset.screen=id
 document.querySelectorAll('.grid button').forEach((b,i)=>{
  b.onclick=()=>choose(i)
  b.onfocus=()=>{if(i!==focus)select(i)}
  b.onpointermove=()=>{if(i!==focus)select(i,false)}
 })
 if(list[idx].recipe==null&&!list[idx].friend&&!list[idx].outfit)preview(s,q,id==='arrival')
 select(idx,false);speak(desc+' '+buttons[idx].voice)
}
/// <summary>Activate one menu card.</summary>
function choose(i){if(menu==='book')effect('page');else sound(660);buttons[i]?.fn()}
/// <summary>Restore outdoor controls and refresh the rider and trail.</summary>
function go(){
 pad.releaseMotion();hudAt=0
 transfer=null;menu='';$('menu').innerHTML='';$('hud').hidden=false;target=null;progress=0;keys={}
 rebuild(s,p);navigate();save()
}
/// <summary>Choose a household without overwriting any other rider.</summary>
function slots(){
 save();returning=leaving=false;slot=-1;p=initial();s=R.fresh();rebuild(s,p)
 let list=['🌷',icon(goods[7]),icon(goods[3])].map((pic,i)=>{
  let data=localStorage.getItem(key(i))
  let d=data?JSON.parse(data):null
  return card(pic,d?'♥ '+d.pets.length:'New ride',()=>{
   slot=i
   if(!d)return create()
   s=d;R.upgrade(s)
   if(animals[s.goal]){
    const selected=chosenFriend()
    const next=R.firstFriend(s,selected)
    if(next!==selected)delete s.goalSite
    s.goal=next.id
   }
   p=d.position||initial()
   if(s.mapVersion!==2||!clear(p.x,p.z)){p=initial();s.mapVersion=2}
   stop(p)
   if(!p.bike&&!p.park)p.park=alongside()
   if(s.guest&&!s.guest.name)return naming()
   go()
  },'', ['Tulip','Sunflower','Blossom'][i]+(d?' Continue':' Start'))
 })
 list.push(card('📂','Import a backup',()=>$('importer').click(),'wide'))
 show('slots','Choose your flower','Pick a flower for your adventure.',list)
}
/// <summary>Edit the appearance and pack a starter sandwich.</summary>
function create(idx=0){
 const cycle=(prop,n,i)=>()=>{s[prop]=(s[prop]+1)%n;create(i)}
 show('create','Your little rider','Choose your look. Take a sandwich when you are ready.',[
 card('👧','Skin',cycle('skin',4,0)),card('🎨','Hair color',cycle('hair',5,1)),card('🎀','Hair style',cycle('cut',4,2)),
 card(dot(s.color),shades[s.color],cycle('color',12,3)),card(garmentPicture(s.style,s.color),styles[s.style],()=>fitting(s.style,s.color,true)),
 card('🥪','Pack & ride',()=>{
  s.start=s.color;s.closet=[R.garment(s.color,s.style)];s.bag[0]=1;s.rare=animals.filter(()=>Math.random()<.06).map(a=>a.id)
  depart();sound(523,659,784)
 },'main'),closeCard(slots)],slots,null,idx)
}
/// <summary>After choosing to leave, let the same action button start the ride past the gate.</summary>
function depart(){
 p=initial();leaving=true;go();hint()
}
let returning=false
/// <summary>Remember the actual encounter when a regional squirrel wants a different lunch.</summary>
function chosenFriend(){
 const site=Number.isInteger(s.goalSite)?entries[s.goalSite]?.a:null
 return site?.id===s.goal?site:animals[s.goal]
}
const goal=()=>returning||s.guest||s.goal===-1?home:s.goal===-2?shop:chosenFriend()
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
/// <summary>Use the courtyard as the same arrival zone for walking, pedaling and guided rides.</summary>
function atCastle(){return distance(p,home)<6}
/// <summary>Follow the castle trail without losing the selected friend.</summary>
function returnHome(){
 if(atCastle())return castle()
 returning=true;ride()
}
/// <summary>Take the rider to the room they need before pointing to a distant animal.</summary>
function track(id){
 const a=animals[id]
 delete s.goalSite
 s.goal=id;returning=!!a&&!R.ready(s,a)
 if(returning&&atCastle()){save();return castle()}
 if(atCastle())return depart()
 go();hint()
}
/// <summary>Show the new snack or pattern just once, when its teacher moves in.</summary>
function reward(item){return foods.includes(item)?icon(item)+' '+word(item):dot(shades.indexOf(item))+' '+item}
/// <summary>Give a single instruction that matches the current leg of the journey.</summary>
function hint(){
 const a=goal()
 if(target){
  const friend=R.firstFriend(s,target.a)
  if(friend!==target.a)return toast(icon(friend.label),'Meet the '+word(friend.label)+' first.')
  if(progress<1)return toast('🎵','Wait for your friend.')
  if(R.ready(s,friend))return toast(icon(foods[friend.food]),'Press '+primaryKey()+' to share.')
  return toast('🏰','Press '+primaryKey()+' to ride home.')
 }
 if(a===home)return toast('🏰',auto?'Riding home.':'Press '+primaryKey()+' to ride home.')
 if(a===shop)return toast('🛍️',s.assist?'Follow the stars to the shop.':'Find the shop in town.')
 if(!R.ready(s,a)){
  const hungry=!s.bag[a.food]
  return toast('🏰 '+(hungry?'🍳 '+icon(foods[a.food]):'🧵 '+dot(favorite(s,a))),hungry?'Pack '+word(foods[a.food])+' at home.':'Wear '+shades[favorite(s,a)]+' at home.')
 }
 toast(icon(a.label)+' '+dot(favorite(s,a))+' '+icon(foods[a.food]),s.assist?'Follow the stars to the '+word(a.label)+'.':'Find the '+word(a.label)+'.')
}
/// <summary>Keep a habitat in the book once at least one of its friends is attainable.</summary>
function book(tier=animals[s.goal]?.tier??0,exit=go){
 if(s.guest){
  const q=s.guest
  return show('book','💕 '+q.name,'Take your friend home.',[
   card('🏰','Ride home',()=>{go();returnHome()},'main'),closeCard(exit)
  ],exit,q)
 }
 const available=animals.filter(a=>R.canPrepare(s,a))
 const pages=[...new Set(available.map(a=>a.tier))]
 const page=Math.max(0,pages.indexOf(tier))
 const group=available.filter(a=>a.tier===pages[page])
 const list=group.map(a=>{
  const adopted=s.pets.some(q=>q.id===a.id),color=favorite(s,a)
  const item=card(icon(a.label)+' '+dot(color)+' '+icon(foods[a.food]),word(a.label)+(adopted?' ♥':''),()=>track(a.id),'',
   word(a.label)+' likes '+shades[color]+' and '+word(foods[a.food]))
  item.friend=a
  return item
 })
 if(pages.length>1){
  const turn=step=>()=>book(pages[(page+step+pages.length)%pages.length],exit)
  list.push(card('◀','Previous',turn(-1)),card('▶','Next',turn(1)))
 }
 if(exit!==castle)list.push(card('🏰','Home',()=>{go();returnHome()}))
 list.push(card('🛍️','Shop',()=>track(-2)),closeCard(exit))
 const title=R.zones[pages[page]]+(pages.length>1?' · '+(page+1)+'/'+pages.length:'')
 show('book','📖 '+title,'Choose a friend.',list,exit,null,Math.max(0,group.findIndex(a=>a.id===s.goal)))
}
/// <summary>Prefer the selected animal among nearby candidates.</summary>
function nearest(){
 return entries.filter(e=>distance(p,e.a)<7.8).sort((a,b)=>(b.a.id===s.goal)-(a.a.id===s.goal)||distance(p,a.a)-distance(p,b.a))[0]
}
/// <summary>Resolve the primary action from the current surroundings.</summary>
function context(){
 if(auto)return ['⏸ Stop',ride]
 if(atCastle()&&(!leaving||!p.bike))return ['🏰 Castle',castle]
 if(s.guest||returning&&nearest()?.a===chosenFriend())return ['🏰 Home',ride]
 const vendor=shops.find(v=>distance(p,v)<5.2)
 if(vendor&&(!nearest()||s.goal===-2))return [vendor.icon+' '+vendor.name,()=>market(vendor)]
 if(target){
  if(progress<1)return ['🎵 …',()=>{}]
  if(!R.ready(s,target.a))return ['🧭 Help',feed]
  return [icon(foods[target.a.food])+' Offer',feed]
 }
 if(nearest())return p.bike?['👟 Hop off',mount]:['🎵 Whistle',whistle]
 return returning?['🏰 Home',ride]:['🚲 Guide',ride]
}
/// <summary>Trigger the primary outdoor action.</summary>
function act(){if(!menu)context()[1]()}
/// <summary>Park on the side away from the animal, even when approaching it in reverse.</summary>
function alongside(a){
 const c=Math.cos(p.face),s=Math.sin(p.face)
 let side=1,along=-.81
 if(a){
  const angle=Math.atan2(a.x-p.x,a.z-p.z)-p.face
  if(Math.sin(angle)>.11)side=-1
  if(Math.cos(angle)<0)along=.81
 }else if(p.park&&(p.park.x-p.x)*c-(p.park.z-p.z)*s<0)side=-1
 return {x:p.x+.86*side*c+along*s,z:p.z-.86*side*s+along*c,face:p.face,side}
}
/// <summary>Choose the open side of the pair for the camera when a bike is parked nearby.</summary>
function meetingAngle(a,angle){
 const face=Math.atan2(a.x-p.x,a.z-p.z)
 const dx=p.park.x-p.x,dz=p.park.z-p.z
 return face-Math.PI+(dx*Math.cos(face)-dz*Math.sin(face)<0?-angle:angle)
}
/// <summary>Roll the bicycle alongside the rider. Keep parked coordinates on foot and save only the destination pose.</summary>
function mount(next=null){
 if(transfer)return
 pad.releaseMotion();keys={}
 auto=false;target=null;progress=0;stop(p)
 const a=p.bike&&!s.guest?nearest()?.a:null
 const beside=alongside(a)
 const parked=p.park||beside
 p.bike=!p.bike
 transfer={time:0,rising:p.bike,parked,beside,next,seat:p.bike?0:1}
 if(p.bike)delete p.park
 else{
  p.park=beside
  if(a)p.yaw=meetingAngle(a,.77)
 }
 effect('bike')
}
/// <summary>Finish the step before accepting movement. Keep one early whistle or guided-ride request.</summary>
function stepAcross(dt){
 const step=transfer
 step.time=Math.min(1,step.time+dt/.98)
 step.seat=step.rising?Math.max(0,(step.time-.17)/.83):1-step.time
 if(step.time===1){
  transfer=null;save()
  if(step.next)input(step.next)
  else if(!p.bike&&!s.guest&&nearest())speak('Press '+primaryKey()+' to whistle.')
 }
}
/// <summary>Face the chosen animal and begin its approach.</summary>
function whistle(){
 target=nearest();if(!target)return
 $('notice').hidden=true
 auto=false;progress=0;p.face=Math.atan2(target.a.x-p.x,target.a.z-p.z)
 p.yaw=meetingAngle(target.a,1.15);target.time=-.17;target.replied=false
 if(s.voice)window.speechSynthesis?.cancel()
 effect('whistle')
}
/// <summary>Offer a snack or explain missing requirements.</summary>
function feed(){
 const a=target.a
 if(!R.offer(s,a)){
  const first=R.firstFriend(s,a)
  if(first!==a){
   show('learn',word(a.label),'Meet the '+word(first.label)+' first.',[
    card(icon(first.label),word(first.label),()=>track(first.id),'main'),closeCard(go)
   ],go,first)
   return
  }
  s.goal=a.id;s.goalSite=target.i
  go();returnHome();return
 }
 s.goal=a.id;delete s.goalSite
 // The unnamed guest is already recoverable if the tab closes during the handoff.
 save();stop(p);keys={};target.gift=.001
 $('hud').hidden=true;$('notice').hidden=true
 if(s.voice)window.speechSynthesis?.cancel()
}
/// <summary>Use play time so losing focus suspends the handoff along with the rest of the world.</summary>
function share(dt){
 const last=target.gift
 target.gift+=dt/1.27
 if(last<.53&&target.gift>=.53)effect('nibble')
 if(last<.68&&target.gift>=.68)effect('friend')
 if(target.gift>=1){
  target.gift=0;target=null;progress=0;naming()
 }
}
const names=['Pip','Maple','Daisy','Bean','Lulu','Peach','Poppy','Coco','Mochi','Sunny','Fig','Pickle']
/// <summary>Present four spoken pet names.</summary>
function naming(){
 let a=animals[s.guest.id]
 show('name','💕 '+word(a.label),'A new friend! Pick a name.',Array.from({length:4},(_,i)=>{
  let name=names[(a.id*3+i+s.pets.length)%names.length]
  return card(['🌼','🍎','🌙','⭐'][i],name,()=>{
   s.guest.name=name;go();if(!p.bike)mount();toast('💕 '+name+' 🚲 🏰','Take '+name+' home to the castle.')
  })
 }),null,s.guest)
}
/// <summary>Welcome a named guest once, then highlight the next useful action.</summary>
function castle(){
 returning=leaving=false
 if(s.guest?.name){
  const q=s.guest,[lesson]=R.deliver(s)
  save();sound(523,659,784,1047)
  const discovery=lesson?' You learned '+(shades.includes(lesson)?lesson+' outfits':word(lesson))+'!':''
  show('arrival','💕 '+q.name,q.name+' lives in the '+R.job(q.id)+'.'+discovery,[
   card('+1 '+icon(goods[q.id])+(lesson?'　✨ '+reward(lesson):''),'🏰 Castle',castle,'wide main','One '+word(goods[q.id])+'. Continue.')
  ],castle,q)
  return
 }
 const next=chosenFriend(),snack=next?.food??0,dye=next?favorite(s,next):s.color
 const needSnack=next&&!s.bag[snack],needColor=dye!==s.color
 const tip=needSnack?'Pack '+word(foods[snack])+'.':needColor?'Wear '+shades[dye]+'.':next?'Ready for the '+word(next.label)+'!':'Choose a room.'
 const list=[
  card('🚲'+(next&&!needSnack&&!needColor?' '+icon(next.label):''),'Ride out',depart),
  card('🍳'+(needSnack?' '+icon(foods[snack]):''),'Kitchen',()=>kitchen(snack)),
  card('🧵'+(needColor?' '+dot(dye):''),'Sewing',()=>sewing(dye)),
  card('📖','Book',()=>book(undefined,castle)),
  card('👗','Closet',()=>closet())
 ]
 if(s.decor.length<shades.length)list.push(card('🌷','Decorate',()=>decor()))
 if(s.pets.length)list.push(card('🐾 '+new Set(s.pets.map(q=>q.id)).size+'/'+animals.length,'Friends',()=>friends()))
 if(s.stock.some(n=>n>0))list.push(card('💰 '+s.coins,'Sell',sell))
 const complete=new Set(s.pets.map(q=>q.id)).size===animals.length
 show('castle',complete?'👑 Friendship champion!':'🏰 Home sweet home',tip,list,go,null,needSnack?1:needColor?2:0)
}
/// <summary>Browse castle residents and replay their arrival.</summary>
function friends(n=0){
 const list=s.pets.slice(n,n+6).map(q=>{
  const voice=q.name+' works in the '+R.job(q.id)+' and makes '+word(goods[q.id])
  const item=card(icon(animals[q.id].label)+(q.rare?'✨':''),q.name+' '+icon(goods[q.id]),()=>{
   preview(s,q,true);speak(voice)
  },'',voice)
  item.friend=q
  return item
 })
 if(n)list.push(card('◀','Previous',()=>friends(n-6)))
 if(s.pets.length>n+6)list.push(card('▶','Next',()=>friends(n+6)))
 show('friends','🐾 Friends','Pick a friend to see their home.',[...list,closeCard(castle)],castle)
}
/// <summary>Page through learned recipes by ID so new and older saves with gaps stay aligned.</summary>
function kitchen(preferred){
 const known=foods.map((_,i)=>i).filter(i=>!teacher(s,'food',i))
 const selected=Math.max(0,known.indexOf(preferred)),start=selected-selected%6
 const list=known.slice(start,start+6).map(i=>{
  const f=foods[i]
  const item=card(icon(f)+(s.bag[i]?' ×'+s.bag[i]:''),word(f),()=>{
   const needed=chosenFriend()?.food===i&&!s.bag[i]
   if(!R.make(s,'food',i))return
   save();effect('kitchen')
   if(needed)return castle()
   kitchen(i);toast(icon(f)+' +1',word(f)+' packed!')
  })
  item.recipe=i
  return item
 })
 if(start)list.push(card('◀','Previous',()=>kitchen(known[start-6])))
 if(start+6<known.length)list.push(card('▶','Next',()=>kitchen(known[start+6])))
 show('kitchen','🍳 Kitchen','Pick a snack to pack.',[...list,closeCard(castle)],castle,null,selected-start)
}
/// <summary>Try on available colors without changing the outfit until a style is chosen.</summary>
function sewing(preferred=s.color){
 const known=shades.map((_,i)=>i).filter(i=>!teacher(s,'cloth',i))
 const list=known.map(color=>{
  const item=card(dot(color),shades[color],()=>fitting(s.style,color))
  item.outfit={color}
  return item
 })
 show('sew','🧵 Sewing room','Pick a color.',[...list,closeCard(castle)],castle,null,Math.max(0,known.indexOf(preferred)))
}
/// <summary>Preview a style on focus. Commit only when the player chooses the pictured outfit.</summary>
function outfitCard(style,color,starting=false){
 const owned=s.closet.includes(R.garment(color,style))
 const item=card(garmentPicture(style,color),styles[style],()=>{
  if(starting){s.style=style;create(4);return}
  if(!R.make(s,'cloth',color,style))return sewing()
  save();if(owned)sound(523,784);else effect('sew')
  castle()
 },'',shades[color]+' '+styles[style])
 item.outfit={style,color}
 return item
}
/// <summary>Keep the chosen shade as the player pages through all thirty cuts.</summary>
function fitting(i,color,starting=false){
 const start=Math.floor(i/6)*6
 const exit=starting?()=>create(4):()=>sewing(color)
 const pageAt=offset=>()=>fitting((start+styles.length+offset)%styles.length,color,starting)
 show('fit',dot(color)+' '+shades[color]+' · '+(1+start/6)+'/5','Pick an outfit to wear.',[
  ...styles.slice(start,start+6).map((_,j)=>outfitCard(start+j,color,starting)),
  card('◀','Previous',pageAt(-6)),card('↻','Turn',spin,'turn'),card('▶','Next',pageAt(6)),
  closeCard(exit)
 ],exit,null,i-start)
}
/// <summary>Show owned outfits in their saved colors, including multiple versions of one style.</summary>
function closet(n=0){
 const list=s.closet.slice(n,n+9).map(k=>outfitCard(R.garmentStyle(k),R.garmentColor(k)))
 if(n)list.push(card('◀','Previous',()=>closet(n-9)))
 if(n+9<s.closet.length)list.push(card('▶','Next',()=>closet(n+9)))
 show('closet','👗 Closet','Pick an outfit to wear.',[...list,closeCard(castle)],castle)
}
/// <summary>Only offer decorations that still have a place in the courtyard.</summary>
function decor(inTown=false){
 const exit=inTown?go:castle
 const list=shades.flatMap((c,i)=>s.decor.includes(i)?[]:[card(dot(i),c,()=>{
  if(s.coins<4)return toast('💰 4','You need four coins.')
  s.decor.push(i);s.coins-=4;save();effect('coin');rebuild(s,p);decor(inTown)
 },'',c+' decoration, four coins')])
 const title=(inTown?'🌷 Flower shop':'🌷 Royal garden')+' · 💰 '+s.coins
 show('decor',title,list.length?'Pick a decoration for 4 coins.':'Your garden is complete!',[...list,closeCard(exit)],exit)
}
/// <summary>Show learned snacks or goods actually in stock. Keep the same selection after trading.</summary>
function trade(buy,n=0,vendor=shop,selected=0){
 const baked=[1,2,4,5,9,15,16,17,18]
 const items=buy?foods.map((_,i)=>i).filter(i=>
  !teacher(s,'food',i)&&(!i||vendor===shop||(baked.includes(i)||i>=21)===(vendor===shops[1]))
 ):goods.map((_,i)=>i).filter(i=>s.stock[i]>0)
 if(!items.length)return castle()
 const start=Math.min(n,Math.floor((items.length-1)/6)*6)
 const exit=buy?go:castle,bag=buy?s.bag:s.stock
 const list=items.slice(start,start+6).map((i,j)=>{
  const label=(buy?foods:goods)[i],cost=buy&&i!==0?2:1
  const name=word(label),count=bag[i]?' ×'+bag[i]:''
  const voice=(buy?'Buy ':'Sell ')+name+' for '+cost+(cost===1?' coin':' coins')
  return card(icon(label)+count,name+'<small>💰 '+cost+'</small>',()=>{
   if(buy&&s.coins<cost)return toast('💰 '+cost,'You need more coins.')
   s.coins+=buy?-cost:cost;bag[i]+=buy?1:-1
   save();effect('coin')
   trade(buy,start,vendor,!buy&&!bag[i]?null:j)
  },'',voice)
 })
 // Leave focus on Back if selling the last unit removes the selected tile.
 const idx=selected==null?null:Math.min(selected,list.length-1)
 if(start)list.push(card('◀','Previous',()=>trade(buy,start-6,vendor)))
 if(start+6<items.length)list.push(card('▶','Next',()=>trade(buy,start+6,vendor)))
 const title=(buy?vendor.icon+' '+vendor.name:'💰 Sell')+' · 💰 '+s.coins
 show('trade',title,buy?'Pick a snack to buy.':'Pick something to sell.',[...list,closeCard(exit)],exit,null,idx??list.length)
}
/// <summary>Open the castle sell counter.</summary>
function sell(){trade(false)}
/// <summary>Open the town shop.</summary>
function market(vendor=shop){if(vendor===shops[2])decor(true);else trade(true,0,vendor)}
/// <summary>Control audio and assistance or export a save.</summary>
function settings(idx=0){
 let list=['music','sound','voice','assist'].map((k,i)=>card(['🎶','🔔','🗣️','🧭'][i]+(s[k]?' ✅':' ❌'),['Music','Sounds','Voice','Gold trail'][i],()=>{
  s[k]=!s[k];window.speechSynthesis?.cancel();settings(i)
 }))
 list.push(card('🎥 ×'+s.sensitivity,'Camera',()=>{s.sensitivity=s.sensitivity===1.5?.5:s.sensitivity+.5;settings(4)}),
 card('💾','Export',()=>{
  save();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([localStorage.getItem(key(slot))],{type:'application/json'}))
  a.download='Charmed-'+(slot+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }),card('🌷','Riders',slots),card('🏰','Home',()=>{go();returnHome()}),closeCard(go))
 list.push(card(s.lightMode?'🌿':'🌄',s.lightMode?'Light graphics':'Full graphics',()=>{s.lightMode=!s.lightMode;save();settings(9)}))
 show('settings','⚙️ Settings','Choose what to change.',list,go,null,idx)
}
$('importer').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
  let d=JSON.parse(await f.text()),i=[0,1,2].find(i=>!localStorage.getItem(key(i)))
  if(i==null)return toast('🌷 All flowers are in use.')
  let valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
  let petOk=q=>valid(q.id,40)&&names.includes(q.name)
  if(!valid(d.color,12)||!valid(d.style,styles.length)||!valid(d.start,12)||!valid(d.skin,4)||!valid(d.cut,4)||!valid(d.hair,5)||
   !d.pets.every(petOk)||d.guest&&!(petOk(d.guest)||valid(d.guest.id,40)&&!d.guest.name)||
   !d.closet.length||!d.closet.every(n=>valid(n,styles.length*colors.length))||d.stock.length!==40||![21,foods.length].includes(d.bag.length)||
   ![...d.stock,...d.bag,d.coins].every(n=>valid(n,1e9))||!d.decor.every(n=>valid(n,12))||
   ![.5,1,1.5].includes(d.sensitivity)||!valid(d.goal+2,42)||!Number.isFinite(d.time)||!Array.isArray(d.rare))throw Error()
  R.upgrade(d);d.position=initial();localStorage.setItem(key(i),JSON.stringify(d));slots()
 }catch{toast('⚠️ Invalid backup')}
}
/// <summary>Follow a selected trail until just outside the interaction point.</summary>
function ride(){
 if(auto){auto=false;stop(p);return}
 if(goal()===home){
  if(atCastle())return castle()
  returning=true
 }
 if(!p.bike){mount('ride');return}
 stop(p);navigate();auto=true
}
/// <summary>Open the habitat of the current goal.</summary>
function openBook(){book(animals[s.goal]?.tier||0)}
/// <summary>Route a button event to the menu or outdoor controls.</summary>
function input(code){
 if(target?.gift)return
 if(transfer){
  if(code==='ride'||code==='a'&&(!transfer.rising||s.guest))transfer.next=code
  return
 }
 if(menu){
  if(code==='a')choose(focus)
  else if(code==='b')back?.()
  else if(typeof code==='number')moveFocus(code)
  return
 }
 if(code==='a')act()
 if(code==='b')mount()
 if(code==='x')hint()
 if(code==='y')openBook()
 if(code==='start')settings()
 if(code==='ride')ride()
 if(code==='bell'&&p.bike)effect('bell')
 if(code==='cruise'&&p.bike){auto=false;p.cruise=!p.cruise;sound(p.cruise?880:440)}
}
for(const [id,code] of Object.entries({action:'a',mount:'b',help:'x',book:'y',pause:'start',compass:'ride'})){
 $(id).onclick=()=>input(code)
}
const bindings={Space:'a',Enter:'a',KeyB:'b',Escape:'start',KeyX:'x',KeyY:'y',KeyG:'ride',KeyC:'cruise',KeyF:'bell'}
const dirs={ArrowLeft:-1,ArrowRight:1,ArrowDown:3,ArrowUp:-3,KeyA:-1,KeyD:1,KeyS:3,KeyW:-3}
window.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.code
 if(bindings[k]||dirs[k]){
  e.preventDefault()
  if(!e.repeat)usePad(false)
 }
 keys[k]=true
 if(!e.repeat)input(menu&&k==='Escape'?'b':bindings[k]||dirs[k])
}
window.onkeyup=e=>keys[e.code]=false
/// <summary>Brake immediately without closing menus or losing a passenger.</summary>
function brake(){
 if(transfer)transfer.next=null
 axis=[0,0,0,0];keys={};stop(p);auto=false;save()
}
/// <summary>Keep key prompts and spoken directions consistent when changing devices.</summary>
function usePad(enabled){
 usingPad=enabled
 document.body.dataset.input=enabled?'pad':'keys'
}
const primaryKey=()=>usingPad?'A':'Space'
const pad=controller(()=>navigator.getGamepads?.(),code=>{
 usePad(true)
 if(typeof code==='number'&&!menu)return
 wake();input(code)
},connected=>{
 usePad(connected)
 if(!connected)brake()
 toast(connected?'🎮 ✅':'🎮 🔌 ⌨️',connected?'Controller ready.':'Controller unplugged. Plug it in and tap a button. You can also use the keyboard.')
})
let suspended=false
window.addEventListener('gamepaddisconnected',event=>pad.reset(event.gamepad.index))
/// <summary>Clear latched keys and stick positions when the browser loses focus.</summary>
function suspend(){
 suspended=true;mix?.pause(true);window.speechSynthesis?.cancel();pad.reset(null,true);brake()
}
window.addEventListener('blur',suspend)
/// <summary>Resume the mix once the page can accept player input again.</summary>
function resume(){suspended=false;mix?.pause(graphicsLost)}
window.addEventListener('focus',resume)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else resume()})
const canvas=document.querySelector('canvas')
let graphicsLost=false
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();graphicsLost=true;mix?.pause(true);brake();toast('⏳ Restoring graphics')
})
canvas.addEventListener('webglcontextrestored',()=>{
 graphicsLost=false;mix?.pause(suspended);pad.reset(null,true);toast('✅ Graphics restored')
})
const held=(...ks)=>ks.some(k=>keys[k])?1:0
/// <summary>Blend guided navigation, physical riding and camera-relative walking.</summary>
function move(dt){
 let x=axis[0]+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'),z=axis[1]+held('ArrowDown','KeyS')-held('ArrowUp','KeyW')
 let turn=axis[2]+held('KeyE')-held('KeyQ')
 p.yaw-=turn*dt*2.6*s.sensitivity
 p.pitch=Math.min(3.4,Math.max(-.75,p.pitch+axis[3]*dt*3*s.sensitivity))
 p.look=turn?1.55:Math.max(0,(p.look||0)-dt)
 if(x||z||axis[4]||axis[5]){auto=false;target=null;progress=0}
 if(auto){
  while(path.length&&distance(p,path[0])<.65)path.shift()
  if(!path.length||distance(p,goal())<4.1){
   auto=false;stop(p)
   if(goal()===home)return
   if(goal()===shop){market();return}
   p.yaw=Math.atan2(p.x-goal().x,p.z-goal().z)+.64;speak('Press '+primaryKey()+' to hop off.')
   return
  }
  let dx=path[0].x-p.x,dz=path[0].z-p.z,len=Math.hypot(dx,dz)
  let ahead=path[1]||path[0]
  p.speed=Math.min(offRoad(p.x,p.z)?8.8:11.8,(p.speed||0)+dt*6,Math.max(2,(distance(p,goal())-3)*2))
  let d=Math.min(len,dt*p.speed),last=p.face
  p.face=turnTo(last,Math.atan2(dx+ahead.x-p.x,dz+ahead.z-p.z),1-Math.exp(-dt*8))
  p.lean+=(Math.max(-.32,Math.min(.32,(last-p.face)/dt*.16))-p.lean)*(1-Math.exp(-dt*5))
  p.moving=p.pedaling=true
  if(!advance(p,dx/len*d,dz/len*d))navigate()
  if(tickTrail(path.length))pathDots(path)
  p.steps+=d/.4;p.cadence=(p.cadence||0)+d*1.36
 }else if(p.bike){
  cycle(p,dt,Math.min(1,Math.max(-1,x)),Math.min(1,Math.max(0,-z,axis[5]||0)),Math.min(1,Math.max(0,z,axis[4]||0)),offRoad(p.x,p.z),advance)
 }else{
  let dx=x*Math.cos(p.yaw)+z*Math.sin(p.yaw),dz=z*Math.cos(p.yaw)-x*Math.sin(p.yaw),len=Math.hypot(dx,dz)
  p.moving=len>.01
  if(p.moving){
   let d=dt*4.2*Math.min(1,len)
   p.face=turnTo(p.face,Math.atan2(dx,dz),1-Math.exp(-dt*15))
   advance(p,dx/len*d,dz/len*d);p.steps+=d*2.4
  }
 }
 if(p.bike&&!p.look&&p.moving)p.yaw=turnTo(p.yaw,p.face-Math.PI+(auto?.16:0),1-Math.exp(-dt*(auto?3:5)))
 if(target&&progress<1){
  let time=Math.min(1,(target.time??-.17)+dt/(target.a.id===5?3.4:2.3))
  target.time=time;progress=time>0?time*time*(3-2*time):0
  if(time===1){
   target.time=0;sound(784)
   speak(R.ready(s,target.a)?'Offer '+word(foods[target.a.food])+'.':'Choose the compass for help.')
  }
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
 const a=goal(),d=Math.round(distance(p,a)),angle=Math.atan2(a.x-p.x,p.z-a.z)+p.yaw
 $('guide').hidden=!!target
 if(!target){
  $('valleyMap').setAttribute('transform','scale(.43) rotate('+p.yaw*180/Math.PI+') translate('+(-p.x)+' '+(-p.z)+')')
  $('pointer').setAttribute('transform','rotate('+((Math.PI-p.face+p.yaw)*180/Math.PI)+')')
  $('pin').setAttribute('cx',a.x);$('pin').setAttribute('cy',a.z)
  $('course').setAttribute('d','M'+p.x+' '+p.z+path.map(v=>' L'+v.x+' '+v.z).join(''))
  const destination=a===home?'🏰':a===shop?'🛍️':icon(a.label)
  $('compass').innerHTML=illustrated((usingPad?'LB':'G')+' <span id="arrow" style="transform:rotate('+angle+'rad)">↑</span> '+destination+' '+d+' m')
 }
 $('speed').innerHTML=p.bike&&p.moving&&!auto?((p.speed<0?'↶ ':p.cruise?'✧ ':'')+Math.round(Math.abs(p.speed)*3.6)+' <small>KM/H</small>'):''
 const snack=(target?.a||a).food
 const packed=s.bag[snack]?icon(foods[snack])+' ×'+s.bag[snack]:''
 $('stats').innerHTML=illustrated(s.guest?'💕 '+s.guest.name:a===shop?'💰 '+s.coins:dot(s.color)+' '+packed)
 const [label,action]=context()
 const waiting=target&&progress<1
 $('action').innerHTML=illustrated(transfer?(p.bike?'👟 → 🚲':'🚲 → 👟'):(waiting?'':primaryKey()+'　')+label)
 $('mount').hidden=!!transfer||action===mount
 $('mount').innerHTML=illustrated('B '+(p.bike?'👟':'🚲'))
}
/// <summary>Advance local play and music with bounded frame deltas.</summary>
function frame(t){
 let dt=Math.min(.08,(t-last)/1000);last=t
 if(suspended||graphicsLost){requestAnimationFrame(frame);return}
 axis=pad.poll(t)
 if(target?.gift)share(dt)
 else if(transfer){stepAcross(dt);if(!menu)hud(t)}
 else if(!menu){
  R.tick(s,dt);move(dt)
  if(leaving&&!atCastle())leaving=false
  // Manual and guided travel use the same arrival check. Never reopen the
  // castle on an ordinary ride out, or interrupt an unnamed friend's handoff.
  if(!menu&&atCastle()&&(s.guest?.name||returning))castle()
  if(!menu){
   hud(t)
   if(!auto&&t>repath&&p.moving){refreshRoute();repath=t+850}
  }
 }
 mix?.update(s,p,menu,!!window.speechSynthesis?.speaking)
 draw(s,p,menu,target,progress,dt,nearby,transfer)
 requestAnimationFrame(frame)
}
$('book').innerHTML=illustrated('Y 📖')
usePad(false);slots();requestAnimationFrame(frame)
