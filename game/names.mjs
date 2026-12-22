import {sentences} from './dialogue.mjs'
const revision=new URL(import.meta.url).search
const pronunciations={Niamh:'Neev',Saoirse:'Seer sha',Róisín:'Ro sheen',Júlio:'Zhoo lee oh',Inés:'Ee ness',Mei:'May',Aiko:'Eye ko',Koa:'Koh ah',Luz:'Loos',Téo:'Teh oh'}
let timer,context,clips,dialogueBank,line,pending,sequence=0
const playing=new Set()
/// <summary>Let the browser resolve en-US itself if no US voice is installed.</summary>
const american=v=>/^en[-_]us(?:[-_]|$)/i.test(v.lang)
/// <summary>Prefer natural American female voices for spoken names.</summary>
export function nameVoice(voices){
 const english=voices.filter(american)
 const female=english.filter(v=>/female|aria|jenny|sonia|samantha|zira|hazel|susan|karen|serena|moira|ava\b|victoria|google us english/i.test(v.name))
 return female.find(v=>/natural|neural|premium|enhanced/i.test(v.name))||female[0]||english.find(v=>v.default)||english[0]
}
/// <summary>Prefer a local English male voice for dialogue outside the recorded story clips.</summary>
export function princeVoice(voices){
 const english=voices.filter(american)
 const male=english.filter(v=>/\b(male|david|mark|ryan|guy|eric|brian|christopher|george|ravi|james|daniel|alex|tom|aaron|arthur|oliver|reed|fred|nathan|lee)\b/i.test(v.name))
 return male.find(v=>v.localService&&/natural|neural|premium|enhanced/i.test(v.name))||male.find(v=>v.localService)||male[0]||english.find(v=>v.default)||english[0]
}
/// <summary>Load one indexed recording so changing focus never needs a separate network request.</summary>
export function enableNames(audio){
 if(!audio||context)return
 context=audio
 clips=Promise.all([
  fetch('./names.json'+revision).then(r=>r.json()),
  fetch('./names.mp3'+revision).then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data))
 ]).catch(()=>null)
 context.addEventListener('statechange',()=>{
  if(context.state==='running')retryName()
 })
}
/// <summary>Keep the last choice visible when a browser requires a click before playing gamepad audio.</summary>
function waitForGesture(name,options){
 pending=name?{name,options}:null
 const button=globalThis.document?.getElementById('enableNames')
 if(button){
  button.hidden=!name
  if(name)button.textContent=options?.prince?'🔊 Tap to hear the prince':'🔊 Tap to hear names'
 }
}
/// <summary>Keep the long dialogue bank compressed. Decode just the independent MP3 segments for this line.</summary>
async function recordings(name,prince){
 const original=await clips
 const range=original?.[0][name]
 if(range)return [{buffer:original[1],offset:range[0],duration:range[1]}]
 if(!prince||!context)return
 dialogueBank??=Promise.all([
  fetch('./prince.json'+revision).then(r=>r.json()),
  fetch('./prince.mp3'+revision).then(r=>r.arrayBuffer())
 ])
 const [index,data]=await dialogueBank
 const ranges=sentences(name).map(text=>index[text])
 if(ranges.some(r=>!r))return
 return Promise.all(ranges.map(async([start,end])=>{
  const buffer=await context.decodeAudioData(data.slice(start,end))
  return {buffer,offset:0,duration:buffer.duration}
 }))
}
/// <summary>Queue complete sentences on the audio clock without gaps between browser events.</summary>
function playClips(parts,request,options){
 let duration=0
 const start=context.currentTime
 for(const part of parts){
  const source=context.createBufferSource()
  source.buffer=part.buffer
  source.connect(context.destination)
  source.onended=()=>{
   source.disconnect()
   playing.delete(source)
   if(request===sequence&&!playing.size)options.ended?.()
  }
  playing.add(source)
  source.start(start+duration,part.offset,part.duration)
  duration+=part.duration
 }
 options.started?.(duration)
}
/// <summary>Prefer recorded speech and ignore completions from lines that were cancelled or replayed.</summary>
export function sayName(name,options={}){
 const request=++sequence
 clearTimeout(timer)
 waitForGesture(null)
 for(const source of playing)source.stop()
 playing.clear()
 const synth=globalThis.speechSynthesis
 if(line){synth.cancel();line=null}
 if(!name)return
 timer=setTimeout(async()=>{
  const parts=await recordings(name,options.prince).catch(()=>{dialogueBank=null})
  if(request!==sequence)return
  if(parts){
   if(context.state!=='running')return waitForGesture(name,options)
   return playClips(parts,request,options)
  }
  if(!synth||!globalThis.SpeechSynthesisUtterance){
   if(!context)waitForGesture(name,options)
   return
  }
  line=new SpeechSynthesisUtterance(pronunciations[name]||name)
  const voice=(options.prince?princeVoice:nameVoice)(synth.getVoices())
  if(voice)line.voice=voice
  line.lang='en-US'
  line.rate=options.prince ? .97 : .87
  line.onstart=()=>{if(request===sequence)options.started?.()}
  line.onend=()=>{if(request===sequence){line=null;options.ended?.()}}
  line.onerror=e=>{if(request===sequence&&e.error==='not-allowed')waitForGesture(name,options)}
  synth.resume()
  synth.speak(line)
 },options.prince?0:125)
}
/// <summary>Keep automatic cuts tied to the current scene. Allow reading time if speech is muted or blocked.</summary>
export function princeDialogue(text,sound,advance){
 let remaining,speaking=false,finished=false
 /// <summary>Restart this line and its timeout together, including the Repeat action.</summary>
 function play(){
  remaining=sound?6:4.5
  speaking=false;finished=!sound
  if(sound)sayName(text,{
   prince:true,
   started(duration){
    speaking=true;finished=false
    remaining=duration?duration+.75:Math.max(9,text.length/8)
   },
   ended(){speaking=false;finished=true;remaining=.3}
  })
 }
 play()
 return {
  play,
  /// <summary>Animate speech only during actual playback.</summary>
  get speaking(){return speaking},
  /// <summary>Allow name previews again after the prince finishes.</summary>
  get finished(){return finished},
  /// <summary>Advance once on a visible frame. Leaving the scene discards its timer.</summary>
  update(dt){
   remaining-=dt
   if(remaining<=0){
    speaking=false;finished=true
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
