const pronunciations={Niamh:'Neev',Saoirse:'Seer sha',Róisín:'Ro sheen',Júlio:'Zhoo lee oh',Inés:'Ee ness',Mei:'May',Aiko:'Eye ko',Koa:'Koh ah',Luz:'Loos',Téo:'Teh oh'}
let timer,context,clips,playing,line,pending,sequence=0
/// <summary>Prefer natural English female voices, then familiar installed voices on Windows, Android and macOS.</summary>
export function nameVoice(voices){
 const english=voices.filter(v=>/^en(-|_|$)/i.test(v.lang))
 const female=english.filter(v=>/female|aria|jenny|sonia|samantha|zira|hazel|susan|karen|serena|moira|ava\b|victoria|google us english/i.test(v.name))
 return female.find(v=>/natural|neural|premium|enhanced/i.test(v.name))||female[0]||english.find(v=>v.default)||english[0]
}
/// <summary>Prefer a local English male voice for dialogue outside the recorded story clips.</summary>
export function princeVoice(voices){
 const english=voices.filter(v=>/^en(-|_|$)/i.test(v.lang))
 const male=english.filter(v=>/\b(male|david|mark|ryan|guy|eric|brian|christopher|george|ravi|james|daniel|alex|tom|aaron|arthur|oliver|reed|fred|nathan|lee)\b/i.test(v.name))
 return male.find(v=>v.localService&&/natural|neural|premium|enhanced/i.test(v.name))||male.find(v=>v.localService)||male[0]||english.find(v=>v.default)||english[0]
}
/// <summary>Load one indexed recording so changing focus never needs a separate network request.</summary>
export function enableNames(audio){
 if(!audio||context)return
 context=audio
 clips=Promise.all([
  fetch('./names.json').then(r=>r.json()),
  fetch('./names.mp3').then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data))
 ]).catch(()=>null)
 context.addEventListener('statechange',()=>{
  if(context.state==='running')retryName()
 })
}
/// <summary>Keep the last choice visible when a browser requires a click before playing gamepad audio.</summary>
function waitForGesture(name,options){
 pending=name?{name,options}:null
 const button=globalThis.document?.getElementById('enableNames')
 if(button)button.hidden=!name
}
/// <summary>Prefer recorded speech and ignore completions from lines that were cancelled or replayed.</summary>
export function sayName(name,options={}){
 const request=++sequence
 clearTimeout(timer)
 waitForGesture(null)
 if(playing){playing.stop();playing=null}
 const synth=globalThis.speechSynthesis
 if(line){synth.cancel();line=null}
 if(!name)return
 timer=setTimeout(async()=>{
  const recording=await clips
  if(request!==sequence)return
  const range=recording?.[0][name]
  if(range){
   if(context.state!=='running')return waitForGesture(name,options)
   const source=context.createBufferSource()
   source.buffer=recording[1]
   source.connect(context.destination)
   source.onended=()=>{
    source.disconnect()
    if(playing===source)playing=null
    if(request===sequence)options.ended?.()
   }
   playing=source
   source.start(0,...range)
   options.started?.(range[1])
   return
  }
  if(!synth||!globalThis.SpeechSynthesisUtterance)return
  line=new SpeechSynthesisUtterance(pronunciations[name]||name)
  const voice=(options.prince?princeVoice:nameVoice)(synth.getVoices())
  if(voice)line.voice=voice
  line.lang=voice?.lang||'en-US'
  line.rate=options.prince?.97:.87
  line.onstart=()=>{if(request===sequence)options.started?.()}
  line.onend=()=>{if(request===sequence){line=null;options.ended?.()}}
  line.onerror=e=>{if(request===sequence&&e.error==='not-allowed')waitForGesture(name,options)}
  synth.resume()
  synth.speak(line)
 },125)
}
/// <summary>Keep automatic cuts tied to the current scene. Allow reading time if speech is muted or blocked.</summary>
export function princeDialogue(text,sound,advance){
 let remaining,speaking=false
 /// <summary>Restart this line and its timeout together, including the Repeat action.</summary>
 function play(){
  remaining=sound?6:4.5
  speaking=false
  if(sound)sayName(text,{
   prince:true,
   started(duration){
    speaking=true
    remaining=duration?duration+.75:Math.max(9,text.length/8)
   },
   ended(){speaking=false;remaining=.3}
  })
 }
 play()
 return {
  play,
  get speaking(){return speaking},
  /// <summary>Advance once on a visible frame. Leaving the scene discards its timer.</summary>
  update(dt){
   remaining-=dt
   if(remaining<=0){
    speaking=false
    const done=advance
    advance=null
    done?.()
   }
  }
 }
}
/// <summary>Retry a blocked name from an explicit tap or keystroke.</summary>
export function retryName(){
 if(pending)sayName(pending.name,pending.options)
}
globalThis.speechSynthesis?.getVoices()
