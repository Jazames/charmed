import {animals,foods,goods,word} from './rules.mjs'
import {princes,stops,castlePrince} from './town.mjs'
import {icon,petLabel} from './pictures.mjs'

export const minimumGuests=6
export const celebrations=[
 {kind:'luncheon',icon:'🥪',count:6},
 {kind:'ball',icon:'🎻',count:12},
 {kind:'wedding',icon:'💍',count:18}
]
export const guestNames=['Mira','Theo','Nora','Felix','Zara','Kai','Leila','Owen','Ana','Iris','Leo']
/// <summary>Keep the groom beside the princess at the wedding and every subsequent party.</summary>
export function guestName(ball,i,spouse=null){
 if(ball.kind==='wedding')spouse=princes.includes(stops[ball.groom])?stops[ball.groom]:princes[0]
 if(spouse){
  if(i===10)return spouse.name
  if(i===5&&spouse===stops.kai)return 'Leo'
 }
 return guestNames[i]
}
/// <summary>Use the same moving positions for the dance prompt and each rendered guest.</summary>
export function guestPosition(i,turn){
 if(i<6){
  const j=Math.floor(i/2),a=turn+j*2,side=i%2?1:-1
  return {x:(j-1)*3.36+.48*Math.sin(a)+side*.555*Math.sin(a),
   z:(j===1?-2.83:-.66)+.57*Math.cos(a)+side*.555*Math.cos(a)}
 }
 if(i===10)return {x:-.67,z:1.34}
 const side=i<8?-1:1
 return {x:side*4.72+(i%2?.758:-.758),z:2.811+.27*side*(i%2?1:-1)}
}
/// <summary>Find a guest within reach, leaving the violinist free to play.</summary>
export function nearestGuest(p,turn){
 let best=2.85,index=-1
 for(let i=0;i<guestNames.length;i++){
  const pos=guestPosition(i,turn),gap=Math.hypot(p.x-pos.x,p.z-pos.z)
  if(gap<best){best=gap;index=i}
 }
 return index
}
/// <summary>Celebrate the fifth distinct guest exactly once per party.</summary>
export function greet(ball,i){
 if(!guestNames[i]||ball.met.includes(i))return false
 ball.met.push(i)
 return ball.met.length===5
}
// The Garden and Pantry grow food. Spinners and the Dye Garden supply cloth and ornaments.
// The permanent lesson a resident taught on arrival may be unrelated to its daily harvest.
const courses=[21,2,4,3,6,5,7,8,14,9,25,11,13,26,16,15,17,28,19,20,30,32,34,36,38]
const themes=[
 ['Ribbon reels','#5e49a4','#d1a3ff','bow'],['Blossom shower','#af3761','#ffd1d6','petal'],
 ['Golden stitches','#135163','#f8c966','spool'],['Sunflower meadow','#86411f','#ffcf41','sun'],
 ['Woven sky','#266095','#b4edee','braid'],['Lavender garden','#50377c','#c6a4fd','sprig'],
 ['Peacock plume','#103f65','#46dbc6','feather'],['Citrus lanterns','#9c3227','#ff9b36','orange'],
 ['Cotton clouds','#3787a2','#fff9e9','cloud'],['Crystal palace','#623791','#d4acf7','gem'],
 ['Fleece curls','#81616b','#ffeadb','curl'],['First snow','#1c4a80','#c5f3ff','snow'],
 ['Pearl shells','#9d4666','#ffcfac','shell'],['Sapphire night','#16285e','#428ef1','gem'],
 ['Silk fans','#85203a','#ff9f90','fan'],['Leaf canopy','#135343','#9fdf68','leaf'],
 ['Velvet bows','#641d52','#c963a0','bow'],['Rose garden','#8a1937','#ff90a2','rose'],
 ['Starlight','#302559','#ffe18f','star'],['Rainbow ribbons','#6d3da0','#ffb537','rainbow'],
 ['Zebra ribbons','#292840','#fff5df','braid'],['Amber sunset','#a84026','#ffbf48','sun'],
 ['Iron stars','#384056','#d9edff','star'],['Cinnamon braids','#703c21','#f4bc73','braid'],
 ['Shimmering leaves','#135c59','#b3ea52','leaf']
]
/// <summary>Read the role and its specific contribution from the material this resident produces.</summary>
export function contribution(id){
 if(!animals[id])return null
 if(id%2===0){
  const food=courses[id/2]
  return {role:'chef',food,label:id===16?'Pear fruit salad':word(foods[food])}
 }
 const [label,dark,light,motif]=themes[(id-1)/2]
 return {role:'decorator',label,dark,light,motif}
}
/// <summary>Return household indices so two friends of the same species can lead individually.</summary>
export function candidates(s,role){
 return s.pets.flatMap((q,index)=>contribution(q.id)?.role===role?[index]:[])
}
/// <summary>Validate both appointments on invitation and on reload, without changing any inventory.</summary>
export function canHost(s,plan){
 if(s.siege?.captured&&plan?.kind==='wedding')return false
 return s.pets.length>=(celebrations.find(c=>c.kind===(plan?.kind||'luncheon'))?.count??Infinity)&&['chef','decorator'].every(role=>
  Number.isInteger(plan?.[role])&&contribution(s.pets[plan[role]]?.id)?.role===role)
}
/// <summary>Continue a saved celebration only in its own hall and with eligible hosts.</summary>
export function restoreBall(s,p){
 if(!p.inside||!canHost(s,s.ball)){delete s.ball;return}
 const {chef,decorator,elapsed,kind,met,groom}=s.ball
 const guests=Array.isArray(met)?[...new Set(met.filter(i=>Number.isInteger(i)&&guestNames[i]))]:[]
 s.ball={chef,decorator,kind:kind||(s.pets.length>=12?'ball':'luncheon'),met:guests,elapsed:Number.isFinite(elapsed)&&elapsed>=0?elapsed:0}
 if(kind==='wedding'){
  s.spouse=s.ball.groom=princes.includes(stops[groom])?groom:castlePrince(s)?s.spouse:'leo'
 }
}
/// <summary>Pick two residents, preview the menu and colors and invite the twelve Bell Town households.</summary>
export function invitations(s,{show,card,closeCard,go,begin},kind='luncheon'){
 const cooks=candidates(s,'chef'),designers=candidates(s,'decorator')
 const plan=canHost(s,s.lastBall)?{...s.lastBall}:{chef:cooks[0],decorator:designers[0]}
 const helper=s.pets[s.carry]
 if(helper&&!helper.away)plan[contribution(helper.id).role]=s.carry
 plan.kind=kind
 const title='The castle '+kind
 const bridal=kind==='wedding'
 if(!canHost(s,plan)){
  const missing=Math.max(0,minimumGuests-s.pets.length)
  const note=missing?'Bring '+missing+' more '+(missing===1?'friend':'friends')+' home.':
   !cooks.length?'Invite a friend who grows food.':'Invite a friend who makes cloth or dye.'
  return show('invitation',title,note+' We need a cook and a decorator.',[closeCard(go)],go)
 }
 /// <summary>Let the princess meet each possible groom before appointing the wedding hosts.</summary>
 function proposal(){
  const list=Object.entries(stops).filter(([,person])=>princes.includes(person)).map(([key,person])=>{
   const hearts='♥'.repeat(s.hearts?.[key]||0)
   return {...card(person.icon,person.name+'<small>'+hearts+'</small>',()=>{plan.groom=key;pick('chef')}),say:person.name,suitor:person}
  })
  show('groom','Your wedding','Who would you like to marry?',list.concat(closeCard(go)),go,null,
   Math.max(0,list.findIndex(item=>item.suitor===stops[plan.groom||s.spouse])),{bridal})
 }
 /// <summary>Browse only the animals who can do this job.</summary>
 function pick(role,page){
  const cooking=role==='chef',people=cooking?cooks:designers
  page??=Math.max(0,Math.floor(people.indexOf(plan[role])/6))
  const start=page*6
  const list=people.slice(start,start+6).map(index=>{
   const q=s.pets[index],item=contribution(q.id)
   const desc=word(goods[q.id])+' · '+item.label
   const option=card(icon(animals[q.id].label),petLabel(q.name)+'<small>'+desc+'</small>',()=>{
    plan[role]=index
    if(cooking)pick('decorator')
    else confirm()
   },'',q.name+' · '+desc)
   option.friend=q
   return option
  })
  if(page)list.push(card('‹','Previous',()=>pick(role,page-1)))
  if(start+6<people.length)list.push(card('›','Next',()=>pick(role,page+1)))
  const back=cooking?(kind==='wedding'?proposal:go):()=>pick('chef')
  show('hosts',cooking?'Choose the cook':'Choose the decorator',cooking?'Who will cook the feast?':'Whose colors will fill the hall?',list.concat(closeCard(back)),back,s.pets[people[start]],Math.max(0,people.slice(start,start+6).indexOf(plan[role])),{bridal})
 }
 /// <summary>Confirm both hosts, with a route back to either appointment.</summary>
 function confirm(){
  const cook=s.pets[plan.chef],decorator=s.pets[plan.decorator]
  const dish=contribution(cook.id),theme=contribution(decorator.id)
  const again=()=>pick('decorator')
  const meal=card(icon(foods[dish.food]),cook.name+'<small>'+dish.label+'</small>',()=>pick('chef'))
  meal.recipe=dish.food;meal.say=cook.name
  const fabric=card('<i style="background:'+theme.dark+'"></i><i style="background:'+theme.light+'"></i>',decorator.name+'<small>'+theme.label+'</small>',again)
  fabric.friend=decorator
  show('invitation',theme.label+' '+kind,kind==='wedding'?'You and '+stops[plan.groom].name+' are getting married!':'Twelve invitations for Bell Town. Ready to open the doors?',[
   card('✉','Invite the town',()=>begin(plan),'main wide'),meal,fabric,
   ...(kind==='wedding'?[{...card('💍',stops[plan.groom].name,proposal),say:stops[plan.groom].name}]:[]),closeCard(go)
  ],again,cook,0,{bridal})
 }
 if(kind==='wedding')proposal()
 else pick('chef')
}
