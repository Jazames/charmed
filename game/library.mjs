import {animals,foods,goods,colors,shades,lesson,word,zones,homeSite,teacher,firstFriend,favorite,job} from './rules.mjs'
import {sites,occupiedSites} from './world.mjs'
import {catalog,price} from './bikes.mjs'
import {assignment,posts,recruits,uniforms} from './campaign.mjs'
import {stops} from './town.mjs'
import {herbs,volumes,region} from './journal.mjs'
import {icon,illustrated} from './pictures.mjs'

/// <summary>Return a padded map window based on actual sites, including undiscovered neighbors.</summary>
export function mapBounds(area){
 const points=sites.filter((_,i)=>region(i)===area)
 const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
 const width=Math.max(112,right-left+48,(bottom-top+48)*1.45)
 return {x:(left+right-width)/2,z:(top+bottom-width/1.45)/2,width,height:width/1.45}
}
/// <summary>Bind each index entry and map marker to the same navigation history.</summary>
export function readLibrary(root,s,{leave,store,plan,rideTo,turn,readName}){
 const books=volumes(s),taken=occupiedSites(s),history=[]
 let volume=-1,page=0,selected=0,buttons=[],cursor=null,section=0
 const journal=s.journal
 /// <summary>Create a page element with the same small illustrations as the game.</summary>
 function add(parent,tag,cls,html=''){
  const el=document.createElement(tag)
  el.className=cls
  if(html)el.innerHTML=illustrated(html)
  parent.append(el)
  return el
 }
 /// <summary>Use one focus order for a mouse, controller or keyboard.</summary>
 function highlight(i,scroll=true){
  buttons[selected]?.classList.remove('lit')
  selected=(i+buttons.length)%buttons.length
  const b=buttons[selected]
  b.classList.add('lit')
  if(scroll)b.scrollIntoView({block:'nearest',inline:'nearest'})
  readName(b.dataset.say)
 }
 /// <summary>Keep native button activation and controller activation on the same action.</summary>
 function button(parent,cls,title,fn,say){
  const node=add(parent,'button',cls,title),i=buttons.push(node)-1
  if(say)node.dataset.say=say
  node.onfocus=()=>highlight(i)
  node.onpointermove=e=>{if((e.movementX||e.movementY)&&i!==selected)highlight(i,false)}
  node.onclick=fn
  return node
 }
 /// <summary>Follow a cross-reference without losing the previous volume and page.</summary>
 function jump(v,id,site){
  const i=books[v].pages.findIndex(p=>p.id===id)
  if(i<0)return
  history.push({volume,page,selected,section})
  volume=v;page=i;section=site
  render()
 }
 /// <summary>Walk back through links to the shelf, then return to the room.</summary>
 function back(){
  if(cursor){cursor.cancel();return}
  if(volume<0)return leave()
  const prev=history.pop()
  volume=prev?.volume??-1;page=prev?.page??0;section=prev?.section
  render(prev?.selected)
 }
 /// <summary>Turn one page, wrapping at the front and back covers.</summary>
 function flip(direction){
  const n=books[volume].pages.length
  page=(page+n+direction)%n;section=null
  render()
 }
 /// <summary>Give every book its own leather binding and gold title.</summary>
 function stack(){
  const shelf=add(root,'section','bindings')
  add(shelf,'h1','','Castle Library')
  books.forEach(({title,seal,color},v)=>{
   const spine=button(shelf,'spine','<span>'+seal+'</span>'+title,()=>jump(v,books[v].pages[0].id))
   spine.style.setProperty('--leather',color)
  })
  button(shelf,'shut','Leave library',leave)
 }
 /// <summary>Use the animal's actual local tastes, including the player's starting color swap.</summary>
 function tastes(a){
  const c=favorite(s,a)
  return '<i style="background:'+colors[c]+'"></i> '+shades[c]+' &nbsp; '+icon(foods[a.food])+' '+word(foods[a.food])
 }
 /// <summary>Offer planning for wild encounters and a return trip to any previous sighting.</summary>
 function sighting(body,i,fromMap){
  const a=sites[i],area=region(i),row=add(body,'div','entry')
  if(fromMap)button(row,'xref',icon(a.label)+' '+word(a.label)+' ↗',()=>jump(0,a.id,i))
  else button(row,'xref','🧭 '+zones[area]+' ↗',()=>jump(1,area,i))
  add(row,'small','','('+a.x+', '+a.z+')')
  if(a.shade!==animals[a.id].shade||a.food!==animals[a.id].food)add(row,'div','',tastes(a))
  if(!taken.has(i))button(row,'plan','Plan for this friend',()=>plan(i))
  button(row,'route','Ride here',()=>rideTo(a))
  if(i===section)row.classList.add('marked')
 }
 /// <summary>Show lessons learned, castle residents and individual wild siblings.</summary>
 function animalPage(body,a){
  const owned=s.pets.filter(p=>p.id===a.id)
  const info=add(body,'div','portrait',icon(a.label))
  add(info,'div','','<small>Favorite color & snack</small>'+tastes(a))
  if(owned.length){
   add(body,'p','','Works in the '+job(a.id)+' · Makes '+icon(goods[a.id])+' '+word(goods[a.id])+'<br>Teaches '+lesson(s,a))
   const row=add(body,'div','entry','<strong>My friends</strong>')
   for(const pet of owned){
    const name=button(row,'petName','',()=>readName(pet.name),pet.name)
    name.textContent=pet.name
   }
  }else add(body,'p','','Bring this friend home to learn what they make and teach.')
  const first=firstFriend(s,a)
  if(!owned.length&&first!==a)button(body,'xref','Meet the '+word(first.label)+' first ↗',()=>jump(0,first.id))
  const pins=journal.sites.filter(i=>sites[i].id===a.id)
  if(!pins.includes(homeSite(a.id)))pins.push(homeSite(a.id))
  pins.sort((i,j)=>Number(j===section)-Number(i===section))
  for(const i of pins){
   add(body,'h4','',journal.sites.includes(i)?'Sighting':'Where to look')
   sighting(body,i,false)
  }
 }
 /// <summary>Draw roads and terrain from the compass in the coordinates used by the ride planner.</summary>
 function atlas(body,area){
  const bounds=mapBounds(area.id)
  const {x,z,width,height}=bounds
  const frame=add(body,'div','atlas')
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox',[x,z,width,height].join(' '))
  svg.append(document.querySelector('#valleyMap g').cloneNode(true))
  const roads=document.getElementById('roads').cloneNode(true)
  roads.removeAttribute('id');svg.append(roads);frame.append(svg)
  /// <summary>Align each button with its site even when the book is resized.</summary>
  function position(node,point){
   node.style.left=100*(point.x-x)/width+'%'
   node.style.top=100*(point.z-z)/height+'%'
  }
  for(const i of area.pins){
   const animal=sites[i],label=word(animal.label)+' ('+animal.x+', '+animal.z+')'
   const pin=button(frame,'mapDot'+(i===section?' current':''),icon(animal.label),()=>jump(0,animal.id,i))
   pin.title=label;pin.setAttribute('aria-label',label)
   position(pin,animal)
  }
  const flag=add(frame,'span','flag','⚑')
  const point={x:x+width/2,z:z+height/2}
  const instruction=add(body,'small','mapHint','Select a sighting or place a flag on the map.')
  const set=button(body,'plan','Set waypoint',()=>cursor?confirm():mark())
  /// <summary>Leave the map cursor and restore normal page navigation.</summary>
  function cancel(){
   cursor=null;flag.hidden=true;set.textContent='Set waypoint'
   instruction.textContent='Select a sighting or place a flag on the map.'
  }
  /// <summary>Confirm a clear destination, keeping the flag editable if the target is blocked.</summary>
  function confirm(){
   if(!rideTo(point))instruction.textContent='That spot is blocked. Move the flag to open ground.'
  }
  /// <summary>Position the controller cursor with the same coordinates as a pointer click.</summary>
  function mark(dx=0,dz=0){
   point.x=Math.round(Math.max(x,Math.min(x+width,point.x+dx)))
   point.z=Math.round(Math.max(z,Math.min(z+height,point.z+dz)))
   flag.hidden=false;position(flag,point)
   instruction.textContent='Move with arrows or stick. A / Space to ride. B to cancel.'
   set.textContent='Ride to flag'
   cursor={cancel,confirm,mark}
   highlight(buttons.indexOf(set),false)
  }
  cancel()
  svg.onclick=e=>{
   const rect=svg.getBoundingClientRect()
   point.x=x+(e.clientX-rect.left)*width/rect.width
   point.z=z+(e.clientY-rect.top)*height/rect.height
   mark()
  }
  if(area.id===0)for(const key of Object.keys(stops)){
   const stop=stops[key],v=books[2].pages.some(p=>p.id===key)?2:1
   button(body,'xref',stop.icon+' '+stop.name+' ↗',()=>jump(v,key))
  }
  add(body,'h4','',area.pins.length?'Sightings':'No sightings yet. Ride through this area to add them.')
  for(const i of area.pins)sighting(body,i,true)
 }
 /// <summary>Reveal shop prices and relationship details as the rider visits town.</summary>
 function townPage(body,key){
  const stop=stops[key],known=journal.visits.includes(key),home=s.spouse===key
  const person=books[2].pages.some(p=>p.id===key)
  if(s.siege?.captured?.spouse===key){add(body,'p','','Held by the enemy.');return}
  if(person&&!home&&(s.spouse||s.siege?.captured))return add(body,'p','','Away from town.')
  add(body,'p','',stop.icon+' '+(home?'Royal bedroom':'Bell Town'))
  button(body,'plan',home?'Walk to '+stop.name:'Visit '+stop.name,()=>store(key),person?stop.name:null)
  if(!known)return add(body,'p','',person?'Meet him to add more notes.':'Visit to learn about services and prices.')
  if(person){
   const hearts=s.hearts?.[key]||0
   add(body,'p','',home?'💍 Married · Lives at the castle':'♥'.repeat(hearts)+'♡'.repeat(3-hearts)+' · Give flowers, food or a pet.')
   if(hearts===3)add(body,'p','','You can go dancing together.')
   for(const q of s.pets.filter(p=>p.away===key)){
    const node=add(body,'p','')
    node.textContent=q.name+' is visiting.'
   }
  }else if(key==='bike'){
   for(const item of catalog)add(body,'p','price',item.name+' · '+(price(s,item)?price(s,item)+' coins':'Owned')+'<small>'+item.detail+'</small>')
  }else if(key==='bank')add(body,'p','','Deposits and withdrawals are free. Savings · '+(s.savings||0)+' coins')
  else if(key==='florist')add(body,'p','','A gift bouquet costs 1 coin. Garden decorations cost 4 coins.')
  else if(key==='candy')add(body,'p','','Sweets and ice cream · 2 coins each')
  else if(key==='market'){
   foods.forEach((f,i)=>{if(!teacher(s,'food',i))add(body,'p','price',icon(f)+' '+word(f)+(i?' · 2 coins':' · 1 coin'))})
  }else add(body,'p','',key==='spa'?'Free · Come alone or bring a pet for a spa day. Pets can stay here while you explore.':'Free · Take a friend on the slide, swings and seesaw.')
 }
 /// <summary>Record completed preparations and reveal the prince's current request.</summary>
 function warPage(body,id){
  const w=s.siege,next=assignment(s)
  const note=message=>add(body,'p','',message)
  if(id===0){
   note(w.stage==='won'?'The castle is safe. The general is in prison.':w.captured?'Bring home 24 friends to mount a rescue.':'The jealous queen sent her collector and an army of skeletons to steal the pets.')
   if(next)note(next.icon+' '+next.order)
  }
  if(id===1)for(const [i,post] of posts.entries())if(i<w.posts.length||next?.post===post)
   note(post.icon+' '+post.job+' · '+(i<w.posts.length?'Complete':post.order))
  if(id===2&&w.posts.length===3){
   note(w.uniform==null?'Choose a uniform in the sewing room.':uniforms[w.uniform].title)
   if(w.uniform!=null)note(w.trained?'✓ Trained':'Practice on three straw targets.')
  }
  if(id===3)for(const [i,recruit] of recruits.entries())if(i<w.recruits.length||recruit.id===next?.id){
   note(i<w.recruits.length?'✓ '+recruit.job:recruit.order)
   if(books[0].pages.some(p=>p.id===recruit.id))button(body,'xref',word(animals[recruit.id].label)+' ↗',()=>jump(0,recruit.id))
  }
  if(body.children.length===1)note('The prince will explain this step when it is time.')
 }
 /// <summary>Paint a table of contents opposite one scrollable illustrated page.</summary>
 function render(focus){
  turn();buttons=[];root.replaceChildren();cursor=null
  if(volume<0){stack();highlight(focus??0);return}
  const {title,pages,color,seal}=books[volume],entry=pages[page]
  const cover=add(root,'section','folio')
  cover.style.setProperty('--leather',color)
  const left=add(cover,'div','leaf contents')
  add(left,'h3','',seal+' '+title)
  const index=add(left,'nav','chapters')
  pages.forEach((p,i)=>{
   const item=button(index,'chapter',(p.animal?icon(p.animal.label):'<span>'+(i+1)+'</span>')+p.title,()=>{
    if(page===i)return highlight(pages.length)
    page=i;section=null;render(i)
   },p.person?p.title:null)
   if(page===i)item.setAttribute('aria-current','page')
  })
  const right=add(cover,'div','leaf detail')
  const body=add(right,'article','paper')
  add(body,'h3','',entry.title)
  if(entry.animal)animalPage(body,entry.animal)
  else if(entry.map)atlas(body,entry.map)
  else if(entry.store||entry.person)townPage(body,entry.store||entry.person)
  else if(entry.war!=null)warPage(body,entry.war)
  else if(entry.plant!=null){
   const [,picture,detail]=herbs[entry.plant],loc=journal.plants[entry.plant]
   add(body,'div','herb',picture)
   add(body,'p','',detail)
   add(body,'p','','First seen at '+Math.round(loc.x)+', '+Math.round(loc.z)+'.')
   button(body,'plan','Ride to this plant',()=>rideTo(loc))
  }else add(body,'p','','Ride near wildflowers and leafy plants to add them to this book.')
  const foot=add(right,'footer','pageTools')
  button(foot,'','‹',()=>flip(-1)).setAttribute('aria-label','Previous page')
  add(foot,'span','',(page+1)+' / '+pages.length)
  button(foot,'','›',()=>flip(1)).setAttribute('aria-label','Next page')
  button(foot,'','↩ Back',back)
  button(left,'shut','All books',()=>{history.length=0;const i=volume;volume=-1;render(i)})
  buttons[page].scrollIntoView({block:'nearest'})
  highlight(focus??page)
 }
 render()
 /// <summary>Turn pages horizontally and browse choices vertically, with a separate map cursor mode.</summary>
 return function input(code){
  if(code==='b'||code==='start'||code==='book')return back()
  if(cursor){
   if(code==='a')return cursor.confirm()
   if(typeof code==='number')cursor.mark(Math.abs(code)===1?code*5:0,Math.abs(code)===3?code*5/3:0)
   return
  }
  if(code==='a')return buttons[selected]?.click()
  if(volume>=0){
   if(code==='ride'||code===-1)return flip(-1)
   if(code==='cruise'||code===1)return flip(1)
   if(code==='x')return highlight(page)
   if(typeof code==='number'){
    const article=root.querySelector('article'),dir=Math.sign(code)
    const next=buttons[selected+dir]
    if(selected>=books[volume].pages.length&&dir>0&&article.scrollHeight-article.scrollTop>article.clientHeight+2&&
     (!article.contains(next)||next.getBoundingClientRect().top>article.getBoundingClientRect().bottom)){
     article.scrollTop+=article.clientHeight*.68;return
    }
   }
  }
  if(typeof code==='number')highlight(selected+Math.sign(code))
 }
}
