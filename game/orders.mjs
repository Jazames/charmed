import {greetings,reports,advice,findFriend} from './dialogue.mjs'
import {animals,word} from './rules.mjs'
import {stops} from './town.mjs'
import {icon} from './pictures.mjs'
import {warning,demand,protest,uniforms,assignment,buildPost,trip,muster,answer,rescue,victory} from './campaign.mjs'
import {battlefield,advanceBattle} from './battle.mjs'
import {siegeView} from './siegeView.mjs'

/// <summary>Bind the current flower and its controls to one resumable story sequence.</summary>
export function orders(s,p,{show,card,go,save,sound,track,approachRoom,departFor,home,regularSewing,chat,usingPad,workScene,fieldScene,effect,afterVictory}){
 const w=s.siege
 const back=card('↩','Later',go,'back')
 /// <summary>Save decisions before presenting the next shot. Voice lines do not depend on name narration.</summary>
 function shot(mode,title,message,list,exit=null,line=null,advance=null){
  save()
  const scene={theater:siegeView(s,mode),line,advance}
  if(line&&s.sound)list.push(card('🔊','Repeat',()=>scene.voice.play()))
  show('story',title,message,list,exit,null,0,scene)
 }
 /// <summary>Open the next scene and keep the safe option highlighted.</summary>
 function next(stage){
  w.stage=stage
  story()
 }
 /// <summary>Use the actual sewing room and its turntable. Previewing never changes everyday clothes.</summary>
 function sew(){
  const list=uniforms.map(({title,icon},i)=>({...card(icon,title,()=>{
   w.uniform=i
   sound(523,659,784)
   story()
  }),outfit:{uniform:i}}))
  show('uniform','Field uniforms','Pick one to sew for training and battle.',[...list,card('🧵','Everyday outfits',regularSewing),back],go,null,w.uniform??0)
 }
 /// <summary>Auto-guide the same physical trip as a manual bike ride and remember its passenger.</summary>
 function takeAlong(a){
  delete s.pets[a.i].away
  s.carry=a.i;w.riding=true
  departFor()
 }
 /// <summary>Return from an operation only after its pet and work site are saved.</summary>
 function arrive(){
  const post=trip(s)
  if(!buildPost(s,p))return
  sound(440,554,659,880)
  const index=w.posts.length-1,q=s.pets[w.posts[index]]
  const title=post.job+' · '+q.name,line=reports[index]
  w.report=true
  // Keep the bike outside the new buildings even if the player started on the exact marker.
  Object.assign(p,{x:post.x-4.34,z:post.z+1.93,face:2.07,yaw:0,pitch:0})
  if(!p.bike)p.park={x:p.x-1,z:p.z,face:p.face,side:1}
  save()
  const theater=workScene(s,index,effect)
  /// <summary>Keep the worker in view while the operation is being set up.</summary>
  function play(){
   theater.seek(false)
   show('story',title,'',[card('⏭','Skip',finish)],finish,null,0,{theater,finish})
  }
  /// <summary>Report only once the site is finished. Replaying leaves the worker assignment alone.</summary>
  function finish(){
   theater.seek(true)
   const scene={theater,line}
   const actions=[card('🏰','Report to the prince',home,'main'),card('🚲','Stay here',go),card('↻','Watch again',play)]
   if(s.sound)actions.push(card('🔊','Repeat',()=>scene.voice.play()))
   show('story',title,line,actions,go,null,0,scene)
  }
  play()
 }
 /// <summary>Offer a single attainable objective, including missing lessons and pet pickups.</summary>
 function prepare(){
  const a=assignment(s)
  const number=w.posts.length+(w.uniform!=null?1:0)+(w.trained?1:0)+w.recruits.length+1
  const list=[]
  let text=a.order
  if(a.teacher){
   const b=a.teacher
   const first=b.id!==a.id&&!a.post?.ids.includes(b.id)
   text=[text,first&&findFriend(b),advice(s,b)].filter(Boolean).join(' ')
   list.push(card(icon(b.label),'Find '+word(b.label),()=>track(b.id),'main'))
  }else if(a.post){
   list.push(card(icon(animals[s.pets[a.i].id].label),'Take '+s.pets[a.i].name+' to '+a.post.name,()=>takeAlong(a),'main'))
  }else if(a.id!=null){
   list.push(card(icon(animals[a.id].label),'Enlist '+s.pets[a.i].name,()=>{
    if(muster(s)){sound(523,659,784);story()}
   },'main'))
  }else if(w.uniform==null){
   list.push(card('🧵','Go to sewing',()=>approachRoom('sewing',true),'main'))
  }else{
   list.push(card('⚔️','Start training',()=>fight('training'),'main'))
  }
  if(w.uniform!=null)list.push(card('🧵','Change uniform',()=>approachRoom('sewing',true)))
  list.push(card('💍','Spend time together',chat),back)
  shot('prepare',stops[s.spouse].name+'  ·  '+a.job+'  '+number+'/8',text,list,go,text)
 }
 /// <summary>Keep every objection distinct. Back and defend both decline the offer.</summary>
 function parley(){
  const first=w.stage==='messenger',last=w.stage==='pets'
  const title=first?'The jealous queen’s collector':last?'The pets object!':stops[s.spouse].name+' objects!'
  const text=first?demand:last?'“Please don’t give us away!” Only '+s.pets[0].name+' will stay. You need 24 pets to rescue everyone else.':protest
  const respond=accept=>{answer(s,accept);story()}
  const defend=()=>respond(false)
  shot(w.stage,title,(first?'<strong>“By order of the jealous queen, surrender all pets and all food.”</strong><br>':'')+text,[
   card('🛡️',first?'Defend the castle':'Back out and defend',defend,'main'),
   card('📜',first?'Surrender':last?'Yes, surrender now':'Still surrender',()=>respond(true))
  ],defend,last?null:text)
 }
 /// <summary>Start a new field or resume a paused one. Only the field resets on reload.</summary>
 function fight(kind,field=battlefield(s,kind)){
  save()
  const practice=kind==='training'
  const title=practice?'Sword practice':kind==='rescue'?'Free the captives':'Defend the castle'
  const hint=(usingPad?'RT pedal · LT brake · Stick steer · A':'↑↓ pedal and brake · ←→ steer · Space')+' to slash · Hold to chase'
  let swing=0,allowHold=false
  const pause=()=>{
   const list=[card('⚔️','Resume',()=>fight(kind,field),'main'),card('↻','Restart',()=>fight(kind))]
   if(practice)list.push(back)
   shot('prepare','Paused',hint,list,()=>fight(kind,field))
  }
  const slash=()=>{swing=.21;allowHold=true}
  /// <summary>Handle continuous steering separately from discrete menu focus.</summary>
  function step(dt,x,z,held,controls){
   if(!held)allowHold=true
   const before=field.left,ready=!field.rider.cool
   advanceBattle(field,dt,x,z,swing>0||allowHold&&held,controls)
   swing=Math.max(0,swing-dt)
   if(ready&&field.rider.cool)sound(347,219)
   if(before!==field.left){
    const count=document.getElementById('remaining')
    if(count)count.textContent=field.left
    sound(659,988)
   }
   if(field.finish<1.2)return
   sound(523,659,784,1047)
   if(practice)w.trained=true
   else victory(s,field.allies)
   story()
  }
  show('combat',title+' · <span id="remaining">'+field.left+'</span>',hint,[
   card('⚔️','Slash',slash,'main'),card('Ⅱ','Pause',pause)
  ],pause,null,0,{theater:fieldScene(s,field),step,slash,rider:field.rider})
 }
 /// <summary>Reopen saved story beats without reapplying inventory changes.</summary>
 function story(){
  const spouse=stops[s.spouse||w.captured?.spouse].name
  if(!p.inside&&['prepare','lost'].includes(w.stage)){
   const post=trip(s)
   if(post&&Math.hypot(post.x-p.x,post.z-p.z)<=5)return arrive()
   if(post)return departFor()
   return home()
  }
  switch(w.stage){
   case 'warning':return shot('warning',spouse+' · The jealous queen’s army',warning,[card('🔭','Watch now',()=>next('march'),'main')],null,warning,()=>next('march'))
   case 'march':return shot('march','Four columns march toward the castle','',[
    card('🏰','Prepare for war',()=>next('prepare'),'main'),card('↻','Replay warning',()=>next('warning'))
   ])
   case 'prepare':return prepare()
   case 'messenger':case 'prince':case 'pets':return parley()
   case 'battle':case 'rescue':return fight(w.stage)
   case 'taken':return shot('taken','The army takes the captives',s.pets[0].name+' hid behind you. Find 23 more pets to rescue '+spouse+' and your friends.',[
    card('🐾','Start rebuilding',()=>{w.stage='lost';go()},'main')])
   case 'lost':{
    const ready=s.pets.length>=24
    return shot('lost','Rescue '+spouse+' · '+s.pets.length+'/24',ready?'Your new team is ready. Ride to the enemy camp to free everyone.':'Bring home '+(24-s.pets.length)+' more pets to lead a rescue.',[
     ready?card('⚔️','Launch rescue',()=>{if(rescue(s))story()},'main'):card('🐾','Find a friend',()=>track(s.goal)),back],go)
   }
   case 'capture':case 'reunion':return shot(w.stage,w.stage==='capture'?'The castle is safe!':'Everyone is home!',greetings.victory,[
    card('🏰','Return to the castle',()=>{w.stage='won';afterVictory()},'main')],null,greetings.victory)
   case 'won':delete w.visitJail;return shot('jail','Castle prison','The general is locked up behind the castle.',[card('🏰','Done',go)],go)
  }
 }
 return {story,sew,arrive}
}
