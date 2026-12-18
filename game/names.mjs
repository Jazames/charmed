const pronunciations={Niamh:'Neev',Saoirse:'Seer sha',Róisín:'Ro sheen',Júlio:'Zhoo lee oh',Inés:'Ee ness',Mei:'May',Aiko:'Eye ko',Koa:'Koh ah',Luz:'Loos',Téo:'Teh oh'}
let timer,context,clips,playing,line,pending,sequence=0
/// <summary>Prefer natural English female voices, then familiar installed voices on Windows, Android and macOS.</summary>
export function nameVoice(voices){
 const english=voices.filter(v=>/^en(-|_|$)/i.test(v.lang))
 const female=english.filter(v=>/female|aria|jenny|sonia|samantha|zira|hazel|susan|karen|serena|moira|ava\b|victoria|google us english/i.test(v.name))
 return female.find(v=>/natural|neural|premium|enhanced/i.test(v.name))||female[0]||english.find(v=>v.default)||english[0]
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
  if(context.state==='running'&&pending)sayName(pending)
 })
}
/// <summary>Keep the last choice visible when a browser requires a click before playing gamepad audio.</summary>
function waitForGesture(name){
 pending=name
 const button=globalThis.document?.getElementById('enableNames')
 if(button)button.hidden=!name
}
/// <summary>Prefer the recorded female voice even in browsers with no installed speech service.</summary>
export function sayName(name){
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
   if(context.state!=='running')return waitForGesture(name)
   const source=context.createBufferSource()
   source.buffer=recording[1]
   source.connect(context.destination)
   source.onended=()=>{source.disconnect();if(playing===source)playing=null}
   playing=source
   source.start(0,...range)
   return
  }
  if(!synth||!globalThis.SpeechSynthesisUtterance)return
  line=new SpeechSynthesisUtterance(pronunciations[name]||name)
  const voice=nameVoice(synth.getVoices())
  if(voice)line.voice=voice
  line.lang=voice?.lang||'en-US'
  line.rate=.87
  line.onerror=e=>{if(request===sequence&&e.error==='not-allowed')waitForGesture(name)}
  synth.resume()
  synth.speak(line)
 },125)
}
/// <summary>Retry a blocked name from an explicit tap or keystroke.</summary>
export function retryName(){
 if(pending)sayName(pending)
}
globalThis.speechSynthesis?.getVoices()
