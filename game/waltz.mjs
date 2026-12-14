// An original 16-bar waltz in D major. The animation counts the same three beats per bar.
export const beatLength=.54
const score=[
 [50,57,66,69,0,74,76,78,0],[45,57,64,76,0,73,0,69,71],
 [47,59,66,74,0,71,74,78,0],[42,57,61,76,0,73,0,0,69],
 [43,59,62,71,0,74,0,79,78],[50,57,66,78,0,76,74,69,0],
 [40,55,64,67,71,76,0,74,0],[45,57,61,73,0,0,0,69,0],
 [50,57,66,74,0,78,0,81,0],[47,59,66,83,0,81,78,74,0],
 [43,59,62,79,0,78,76,74,0],[50,57,66,78,0,74,0,69,0],
 [43,59,62,71,0,74,78,79,0],[45,57,64,76,0,81,0,79,76],
 [50,57,66,78,0,76,74,73,69],[50,57,62,74,0,0,0,0,0]
]
const frequency=note=>440*2**((note-69)/12)
/// <summary>Schedule a bowed violin, pizzicato bass and offbeat string chords on a dedicated music bus.</summary>
export function orchestra(ctx,bus,pluck){
 const ensemble=ctx.createGain()
 ensemble.gain.value=0;ensemble.connect(bus)
 const harmonics=Float32Array.from([0,1,.63,.46,.21,.28,.17,.22,.095,.086,.13,.063,.034,.028,.017])
 const violin=ctx.createPeriodicWave(new Float32Array(harmonics.length),harmonics)
 let next=0,step=0,playing=false
 /// <summary>Shape the bow attack and release, slight pitch glide and delayed vibrato of one sustained note.</summary>
 function bow(note,start,duration){
  const string=ctx.createOscillator(),gain=ctx.createGain(),vibrato=ctx.createOscillator(),depth=ctx.createGain()
  const hz=frequency(note),end=start+duration+.053
  string.setPeriodicWave(violin)
  string.frequency.setValueAtTime(hz*.993,start)
  string.frequency.linearRampToValueAtTime(hz,start+.038)
  vibrato.frequency.value=5.45+note%5*.093
  depth.gain.setValueAtTime(0,start)
  depth.gain.linearRampToValueAtTime(6.3,start+Math.min(.22,duration*.53))
  vibrato.connect(depth).connect(string.detune)
  const envelope=gain.gain
  envelope.setValueAtTime(0,start)
  envelope.linearRampToValueAtTime(.116,start+.057)
  envelope.linearRampToValueAtTime(.093,end-.108)
  envelope.linearRampToValueAtTime(0,end)
  string.connect(gain).connect(ensemble)
  for(const source of [string,vibrato]){source.start(start);source.stop(end)}
 }
 /// <summary>Schedule against the audio clock, skipping expired beats after a throttled tab resumes.</summary>
 return function conduct(enabled,elapsed){
  const now=ctx.currentTime
  if(playing!==enabled){
   ensemble.gain.setTargetAtTime(enabled?1:0,now,.043)
   playing=enabled;next=0
  }
  if(!enabled)return
  const pulse=beatLength/2
  if(!next||next<now-.06){
   step=Math.floor(elapsed/pulse)
   next=now+.012
  }
  while(next<now+.29){
   const bar=score[Math.floor(step/6)%score.length],slot=step%6
   const delay=Math.max(0,next-now)
   if(slot===0)pluck(ensemble,frequency(bar[0]),1.18,delay,.075)
   if(slot===2||slot===4)for(let i=1;i<=2;i++)pluck(ensemble,frequency(bar[i]),.65,delay,.042)
   if(bar[slot+3]){
    let length=1
    while(slot+length<6&&!bar[slot+length+3])length++
    bow(bar[slot+3],now+delay,length*pulse)
   }
   next+=pulse;step++
  }
 }
}
