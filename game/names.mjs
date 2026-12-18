const pronunciations={Niamh:'Neev',Saoirse:'Seer sha',Róisín:'Ro sheen',Júlio:'Zhoo lee oh',Inés:'Ee ness',Mei:'May',Aiko:'Eye ko',Koa:'Koh ah',Luz:'Loos',Téo:'Teh oh'}
let timer
/// <summary>Prefer natural English female voices, then familiar installed voices on Windows, Android and macOS.</summary>
export function nameVoice(voices){
 const english=voices.filter(v=>/^en(-|_|$)/i.test(v.lang))
 const female=english.filter(v=>/female|aria|jenny|sonia|samantha|zira|hazel|susan|karen|serena|moira|ava\b|victoria|google us english/i.test(v.name))
 return female.find(v=>/natural|neural|premium|enhanced/i.test(v.name))||female[0]||english.find(v=>v.default)||english[0]
}
/// <summary>Cancel stale speech as the cursor crosses the grid. Voice lists may load after page startup.</summary>
export function sayName(name){
 clearTimeout(timer)
 const synth=globalThis.speechSynthesis
 if(!synth||!globalThis.SpeechSynthesisUtterance)return
 synth.cancel()
 if(!name)return
 timer=setTimeout(()=>{
  const line=new SpeechSynthesisUtterance(pronunciations[name]||name)
  const voice=nameVoice(synth.getVoices())
  if(voice)line.voice=voice
  line.lang=voice?.lang||'en-US'
  line.rate=.87
  synth.speak(line)
 },165)
}
globalThis.speechSynthesis?.getVoices()
