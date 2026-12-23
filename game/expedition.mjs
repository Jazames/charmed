import {voyageLines as lines} from './dialogue.mjs'
import {spaceView} from './spaceView.mjs'
import {stops} from './town.mjs'
import {portGate,missing,collect,assemble,startFlight,land,checkSky} from './voyage.mjs'

const letter='“Keep your boring pets, Princess! I have found a place with far more splendid creatures. Its forests sparkle like emeralds, and its rivers twist like silver ribbons. My collector may stay in your prison.”<br><em>Signed, the jealous queen</em>'
const flights=['First test · Ignition','Second test · A little hop','Third test · Above the clouds','Jungle scout · Exploration flight']
/// <summary>Bind one household to its own cargo, launch record and credits.</summary>
export function expedition(s,p,{show,card,go,save,sound,effect,travel,home,visitPrison,chat,slots,full}){
 const v=s.voyage
 const later=card('↩','Later',go,'back')
 const spouse=stops[s.spouse].name
 const nearby=!p.inside&&Math.hypot(p.x-portGate.x,p.z-portGate.z)<5
 /// <summary>Give the prince a voice for each new line and preserve the usual conversation and prison choices.</summary>
 function shot(mode,title,line,actions,desc=line,optional=false){
  save()
  const scene={theater:spaceView(s,mode),line}
  if(line&&s.sound)actions.push(card('🔊','Repeat',()=>scene.voice.play()))
  if(optional){
   if(p.inside)actions.push(card('💍','Spend time together',chat))
   actions.push(card('🔒','Prison',visitPrison),later)
  }
  show('story',title,desc,actions,optional?go:null,null,0,scene)
 }
 /// <summary>Advance a conversation without consuming a new pet twice.</summary>
 function next(phase){
  v.phase=phase
  if(phase==='waiting'&&!checkSky(s,full))return go()
  open()
 }
 /// <summary>Let the rider take either route first and pick both parcels up in one trip.</summary>
 function materials(){
  const optics=v.phase==='optics',parts=missing(v)
  const line=lines[v.phase]
  const title=optics?'Upgrade the telescope':'Build the spaceport'
  const options=parts.map(item=>card(item.icon,item.name+'<small>'+item.site+'</small>',()=>travel(item.i)))
  if(!parts.length)options.push(p.inside?card(optics?'🔭':'🏗️',title,()=>{
   if(!assemble(v))return
   sound(523,659,784,1047)
   open()
  },'main'):card('🏰','Bring parts home',home,'main'))
  shot(v.phase,title+' · '+(2-parts.length)+'/2',parts.length?line:null,options,
   parts.length?line:optics?'The crystal and the wide lens are ready to fit.':'Our tower beams and iron plates are here. Let’s build west of the battlefield!',true)
 }
 /// <summary>Show each package at the actual work site and offer the next leg.</summary>
 function pickup(){
  const item=collect(s,p)
  if(!item)return
  sound(659,784,988)
  save()
  const actions=missing(v).map(part=>card(part.icon,'Get '+part.name,()=>travel(part.i),'main'))
  actions.push(card('🏰','Return home',home,actions.length?'':'main'),card('🚲','Stay here',go))
  show('story',item.icon+' '+item.name,item.site+' · '+(2-missing(v).length)+' of 2 parts collected',actions,go)
 }
 /// <summary>Play one timed test or the final orbital camera flight, including on resume.</summary>
 function launch(){
  if(!v.flying&&!startFlight(v))return
  save()
  const theater=spaceView(s,v.tests,effect)
  sound(220,330,440,659)
  /// <summary>Advance the checkpoint once, even if the last frame coincides with a button press.</summary>
  function finish(){
   if(!land(v))return
   if(v.tests===3)sound(523,659,784,988,1047)
   open()
  }
  show('story',flights[v.tests],'',[card('⏭','Skip',finish)],finish,null,0,{theater,finish})
 }
 /// <summary>Display the real roster and clock. Both exits retire the ending without erasing the household.</summary>
 function credits(){
  save()
  const pets=s.pets.length,kinds=new Set(s.pets.map(q=>q.id)).size,minutes=Math.floor(s.time/60)
  const roster=s.siege.honors?.length??s.siege.victoryCount
  const desc='<i>The first pictures are on their way home.</i><br><strong>A girl dad &amp; three opinionated daughters</strong><br>'+
   'With you, '+spouse+' and the animals of Bell Town<br><br>'+
   pets+' pets · '+kinds+' species · '+s.closet.length+' outfits<br>'+
   roster+' defenders · '+v.tests+' test flights · '+Math.floor(minutes/60)+'h '+minutes%60+'m played'
  /// <summary>Save completion before returning to play or switching flowers.</summary>
  function leave(exit){v.phase='complete';delete v.trip;save();exit()}
  show('credits','Charmed',desc,[
   card('💗','Keep playing',()=>leave(go),'main'),card('🌷','Main menu',()=>leave(slots))
  ],()=>leave(go),null,0,{theater:spaceView(s,'credits')})
 }
 /// <summary>Resume exactly where the rider stopped, including a delivery crossing both pet milestones.</summary>
 function open(){
  if(s.guest)return home()
  if(v.flying)return launch()
  if(v.phase==='credits')return credits()
  if(v.phase==='complete')return shot('credits','Jungle scout','',[card('✨','See credits',credits)],'Our camera is circling the jungle planet.',true)
  if(v.phase==='discovery'||v.phase==='waiting'){
   const found=v.phase==='discovery'
   return shot('sky',spouse+' · A light in the sky',lines.found,[
    card('✨',found?'Look closer':'Keep exploring',found?()=>next('waiting'):go,'main')
   ],lines.found+(found?'':'<br>Bring one more friend home.'),!found)
  }
  if(v.phase==='letter')return shot('sky','✉ A letter from the jealous queen',null,[card('👑','Show '+spouse,()=>next('clue'),'main')],letter)
  if(v.phase==='clue')return shot('sky',spouse+' · The emerald forests',lines.clue,[card('🔭','Make a plan',()=>next('optics'),'main')])
  if(['optics','port'].includes(v.phase))return materials()
  if(v.phase==='survey')return shot('survey','The river in the trees',lines.survey,[card('🚀','Plan a mission',()=>next('port'),'main')])
  const message=[null,lines.first,lines.second,lines.third][v.tests]
  const action=nearby?card('🚀',v.tests===3?'Launch the scout':'Run test '+(v.tests+1),launch,'main'):
   card('🚲','Ride to the spaceport',()=>travel(4),'main')
  shot('pad','Bell Town Spaceport',message,[action],message||'The tower is up! Let’s test our rocket before we send it into space.',true)
 }
 return {open,pickup}
}
