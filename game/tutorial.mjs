import {animals,foods,word,shades,favorite,ready} from './rules.mjs'
import {icon,illustrated} from './pictures.mjs'

/// <summary>Use the same control names and pictures as the live action buttons.</summary>
function prompt(pad,label,verb){
 return pad?'Press A to '+verb+'.':'Tap '+label+' or press Space.'
}

/// <summary>Describe a single step without advancing the game or saving temporary poses.</summary>
function step(number,picture,title,detail,focus=''){
 return {number,picture,title,detail,focus}
}

/// <summary>Follow the actual encounter, including detours and interrupted rides.</summary>
export function trailLesson(s,{pad,auto,moving,transfer,action,near,target,destination,distance}){
 const home=destination==='home',shop=destination==='shop'
 const picture=home?'🏰':shop?'🏪':icon(destination.label)
 const number=s.guest?4:1
 const compass=pad?'Press LB to start a guided ride.':'Tap the compass or press G.'
 if(transfer)return null
 if(auto){
  if(home)return step(number,picture,'Through the castle gate','Your bike will park by itself.')
  if(!shop&&distance<40)return step(1,icon(foods[destination.food]),'The '+word(destination.label).toLowerCase()+' likes…',
   shades[favorite(s,destination)]+' outfits and '+word(foods[destination.food])+'.')
  return step(1,picture,'Enjoy the ride',pad?'Steer with the left stick. RT pedals and LT brakes.':'W pedals, S brakes. Steer with A and D.')
 }
 if(action==='castle')return step(number,'🏰','Visit the castle',prompt(pad,'Castle','go inside'),'action')
 if(home&&(!target||action==='home')){
  const title=s.frontGuest?'Take both friends home':s.guest?'Take '+s.guest.name+' home':'Back to the castle'
  if(action==='home')return step(number,'🏰',title,prompt(pad,'Home','ride home'),'action')
  return step(number,'🏰',title,compass,'compass')
 }
 if(target){
  const a=target.a
  if(target.miss){
   const color=target.miss==='color'
   const title=color?'Wear '+shades[favorite(s,a)]:'Pack '+word(foods[a.food])
   return step(2,color?icon(a.label):icon(foods[a.food]),title,
    target.escape?prompt(pad,'Help','get help'):'Watch the picture above your friend.',target.escape?'action':'')
  }
  if(action==='offer')return step(3,icon(foods[a.food]),'Share your '+word(foods[a.food]),prompt(pad,'Offer','offer your snack'),'action')
  return step(2,icon(a.label),'Wait a moment','Stand still and let your friend come close.')
 }
 if(near){
  const name=word(near.label).toLowerCase()
  if(action==='hop')return step(2,icon(near.label),'Meet the '+name,prompt(pad,'Hop off','hop off'),'action')
  return step(2,icon(near.label),'Call the '+name,prompt(pad,'Whistle','whistle'),'action')
 }
 if(!shop&&!ready(s,destination))return step(1,'📖','Get ready at home',
  'Open the book ('+ (pad?'View':'K') +') and pick the '+word(destination.label).toLowerCase()+'.','book')
 if(shop&&distance<=5)return step(1,'📖','Choose a friend','Open the book ('+ (pad?'View':'K') +') to pick your next stop.','book')
 if(moving)return step(1,picture,s.assist?'Follow the gold stars':'Follow the map',
  pad?'Press LB for a guided ride.':'Tap the compass for a guided ride.','compass')
 const title=shop?'Visit the shop':'Find the '+word(destination.label).toLowerCase()
 return action==='guide'?step(1,picture,title,prompt(pad,'Guide','start a guided ride'),'action'):
  step(1,picture,title,compass,'compass')
}

/// <summary>Teach the next preparation at the castle without forcing a particular room.</summary>
export function castleLesson(s,next,room,walkTo,pad){
 const number=s.tutorial==='pack'?5:1
 if(walkTo)return step(number,walkTo.icon,walkTo.id==='exit'?'Off to the gate':'Walking to '+walkTo.name,
  pad?'Walk with the left stick.':'Walk with the arrow keys.')
 const detail=pad?'Press LB to '+(room.id==='exit'?'ride out':'visit '+room.name)+'.':'Tap '+room.name+' or press G.'
 if(room.id==='kitchen')return step(number,icon(foods[next.food]),'Pack '+word(foods[next.food]),detail,'compass')
 if(room.id==='sewing')return step(number,icon(next.label),'Wear '+shades[favorite(s,next)],detail,'compass')
 if(room.id==='friends')return step(number,'📖','Meet your castle friends',detail,'compass')
 return step(number,next?icon(next.label):room.icon,number===5?'Ready to ride!':'Time to ride',detail,'compass')
}

/// <summary>Teach the book symbols and controls even when the player has already finished the first ride.</summary>
export function guidePages(pad,minimumGuests){
 return [
  ['🚲','Ride and explore',pad?'Use RT to pedal, LT to brake and the left stick to steer. Look around with the right stick. Press LB for a guided ride.':
   'W pedals, S brakes and A or D turns. Drag to look around. Tap the compass or press G for a guided ride.'],
  [icon(animals[0].label),'Make a friend','Open the book ('+ (pad?'View':'K') +'). Each friend has a favorite outfit color and snack. Match both, then ride over. '+(pad?'Use A':'Tap the pink button or press Space')+' to hop off, whistle and offer food. Use X for a hint.'],
  ['🏰','Come home','Press Y to ride home through the castle gate. Friends teach you recipes and colors. Pack snacks in the Kitchen and make outfits in Sewing. '+(pad?'Press B for Rooms.':'Tap a sign or press B for Rooms.')],
  ['🎻','Host a ball','Walk to the ballroom for lunch at '+minimumGuests+' pets, a ball at 12 and a wedding at 18. Serve or dance with five different guests to earn a star.'],
  ['🐾','Pet outings','Walk up to a pet and '+(pad?'press A':'press Space')+' to pick them up. Try catch or visit the Game room. '+(pad?'Click the right stick':'Press P')+' for the spa, playground and princes. Give a prince three gifts to unlock a dance.'],
  ['🚲','Upgrade your bike','Sell goods at the castle for coins. Open your book ('+ (pad?'View':'K') +') and choose Bike shop. With a front basket, pack two snacks and pick friends who like the same outfit color.']
 ]
}

let previous=null
/// <summary>Only announce changed guidance. Keep the Skip button mounted and focusable.</summary>
export function showLesson(lesson){
 const panel=document.getElementById('tutorial')
 if(!lesson){
  if(previous){panel.hidden=true;delete panel.dataset.focus;previous=null}
  return
 }
 const {number,picture,title,detail,focus}=lesson
 if(previous&&previous.title===title&&previous.detail===detail&&previous.number===number&&previous.picture===picture&&previous.focus===focus)return
 previous=lesson
 panel.dataset.focus=focus
 panel.hidden=false
 document.getElementById('lessonPicture').innerHTML=illustrated(picture)
 const progress=document.getElementById('lessonProgress')
 progress.style.setProperty('--progress',number*20+'%')
 progress.setAttribute('aria-valuenow',number)
 document.getElementById('lessonTitle').textContent=title
 document.getElementById('lessonDetail').textContent=detail
}
