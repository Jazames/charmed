import {ridingPony} from './bikes.mjs'
import {river,road,bridges} from './paths.mjs'
import {bank} from './pools.mjs'
import {orchestra} from './waltz.mjs'
import {reply} from './animal-voices.mjs'

const {max,min,abs,sin,random}=Math
// Bass, two harp voices and a six-beat music box phrase.
const score=[
 [48,55,64, 76,0,0,79,0,81],[43,55,62, 83,0,79,74,0,0],
 [45,52,60, 72,0,76,79,0,76],[40,55,59, 71,0,0,0,0,0],
 [41,53,60, 69,0,72,76,0,77],[40,55,60, 76,0,72,67,0,0],
 [38,53,57, 69,0,72,74,0,76],[43,55,59, 74,0,0,0,0,0],
 [45,52,60, 76,0,79,83,0,84],[40,52,59, 83,0,79,76,0,0],
 [41,53,60, 81,0,76,72,0,74],[48,55,64, 76,0,0,0,0,0],
 [38,53,60, 77,0,0,76,0,72],[43,55,62, 74,0,71,67,0,69],
 [48,55,64, 72,0,0,0,0,0],[48,55,62, 0,0,0,0,0,0]
]
const hz=note=>440*2**((note-69)/12)
/// <summary>Record short uneven metal contacts into reusable buffers with no continuous tone.</summary>
function linkClick(ctx,coasting){
 const rate=ctx.sampleRate
 const buffer=ctx.createBuffer(1,Math.ceil(rate*.021),rate),data=buffer.getChannelData(0)
 const second=coasting?.003+random()*.001:.005+random()*.004
 let low=0,high=0,peak=.001
 const cut=1-Math.exp(-Math.PI*2*(coasting?5700:3750)/rate)
 const body=1-Math.exp(-Math.PI*2*(coasting?1800:860)/rate)
 for(let i=0;i<data.length;i++){
  const t=i/rate
  const air=random()*2-1
  high+=cut*(air-high);low+=body*(air-low)
  // A sharp pawl strike or a slightly heavier link seating, followed by a quieter return tap.
  let hit=Math.exp(-t*(coasting?1190:784))
  if(t>=second)hit+=(coasting?.26:.53)*Math.exp(-(t-second)*747)
  data[i]=(high-low)*hit
  peak=max(peak,abs(data[i]))
 }
 for(let i=0;i<data.length;i++)data[i]/=peak
 return buffer
}
// About 10 dB below the original mix. Keep cadence independent of volume.
const bikeGain=.32
/// <summary>Change the spacing of distinct chain clicks with wheel speed, keeping the sound of each click fixed.</summary>
export function drivetrain(ctx,bus){
 const links=Array.from({length:8},()=>linkClick(ctx,false))
 const pawls=Array.from({length:8},()=>linkClick(ctx,true))
 const pending=new Set()
 let next=0,stroke=0,driven=false
 return function spin(speed,pedaling){
  const now=ctx.currentTime
  if(speed<.025||driven!==!!pedaling){
   for(const source of pending)source.stop()
   pending.clear();next=0;driven=!!pedaling
  }
  if(speed<.025)return
  const clicks=1+speed*(driven?13:17)
  const level=bikeGain*(driven?.185:.128)*min(1,.43+speed*1.74)
  if(next<now)next=now
  next=min(next,now+1/clicks)
  while(next<now+.19){
   const source=ctx.createBufferSource(),volume=ctx.createGain()
   const variants=driven?links:pawls
   source.buffer=variants[Math.floor(random()*variants.length)]
   volume.gain.value=level*(stroke%4===0?1:.66+random()*.22)
   source.connect(volume).connect(bus)
   pending.add(source);source.onended=()=>pending.delete(source)
   source.start(next)
   next+=(1+(stroke%2?.032:-.032)+random()*.066-.033)/clicks
   stroke++
  }
 }
}
/// <summary>Mix music, short effects and environmental loops with independent volume and pause controls.</summary>
export function soundscape(ctx){
 const master=ctx.createGain(),music=ctx.createGain(),effects=ctx.createGain(),outside=ctx.createGain()
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-15;limiter.ratio.value=4;limiter.attack.value=.008;limiter.release.value=.26
 master.connect(limiter).connect(ctx.destination);music.connect(master);effects.connect(master);outside.connect(effects)
 // Filter the harp reflections to soften the high notes.
 for(const seconds of [.127,.213]){
  const delay=ctx.createDelay(),air=ctx.createBiquadFilter(),send=ctx.createGain()
  delay.delayTime.value=seconds;air.frequency.value=2300;send.gain.value=.13
  music.connect(delay).connect(air).connect(send).connect(master)
 }
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=2*random()-1
 let nextNote=0,beat=0,nextCall=2,nextFoot=0,lastStep=0,nextCreature=0,nextWheel=0,lastHoof=0,nextLeaves=0
 /// <summary>Share a softly filtered noise bed for the wind, river and tires.</summary>
 function bed(hz,q){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain()
  source.buffer=noise;source.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q
  volume.gain.value=0;source.connect(filter).connect(volume).connect(outside);source.start(0,random())
  return (level,freq,time)=>{
   const now=ctx.currentTime
   volume.gain.setTargetAtTime(level,now,time);filter.frequency.setTargetAtTime(freq,now,time)
  }
 }
 const breeze=bed(690,.6),tires=bed(170,.76),water=bed(1210,.57)
 const chain=drivetrain(ctx,outside)
 /// <summary>Sculpt an oscillator or noise transient with pitch, envelope and optional stereo placement.</summary>
 function voice(bus,start,end,level,duration,delay=0,kind='sine',pan=0,attack=.008){
  const now=ctx.currentTime+delay,gain=ctx.createGain()
  let source,pitch
  if(kind==='noise'){
   source=ctx.createBufferSource();source.buffer=noise
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.6
   source.connect(filter).connect(gain);pitch=filter.frequency
  }else{
   source=ctx.createOscillator();source.type=kind
   source.connect(gain);pitch=source.frequency
  }
  pitch.setValueAtTime(start,now);pitch.exponentialRampToValueAtTime(end,now+duration*.72)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(max(.0001,level),now+attack)
  gain.gain.exponentialRampToValueAtTime(.00001,now+duration)
  if(pan&&ctx.createStereoPanner){
   const position=ctx.createStereoPanner();position.pan.value=min(1,max(-1,pan))
   gain.connect(position).connect(bus)
  }else gain.connect(bus)
  if(kind==='noise')source.start(now,random())
  else source.start(now)
  source.stop(now+duration+.01)
 }
 /// <summary>Add a brief bright overtone to each plucked string.</summary>
 function pluck(bus,hz,length,delay,volume){
  voice(bus,hz,hz*.999,volume,length,delay,'sine',0,.012)
  voice(bus,hz*2.001,hz*2,volume*.29,length*.47,delay,'sine',0,.005)
  voice(bus,hz*3.004,hz*3,volume*.093,length*.24,delay)
 }
 const conduct=orchestra(ctx,music,pluck)
 /// <summary>Schedule ahead on the audio clock. Leave space for birdsong between phrases.</summary>
 function playMusic(now,menu,woods){
  if(nextNote<now)nextNote=now
  while(nextNote<now+.18){
   const index=Math.floor(beat/6),bar=score[index%score.length],slot=beat%6
   const delay=nextNote-now,quiet=!menu&&index%32>=16&&index%8<4
   if(!slot){
    const bass=hz(bar[0])
    pluck(music,bass,3.4,delay,.056)
    voice(music,bass*2,bass*1.997,.016,3.9,delay,'sine',.17,.42)
   }
   if(slot===1||slot===3||slot===4&&!quiet){
    const note=slot===1?bar[1]:slot===3?bar[2]:bar[1]+12
    pluck(music,hz(note),1.74,delay+.018,.024)
   }
   const note=bar[3+slot]
   if(note&&!quiet){
    const pitch=hz(note-(index%32>=16||woods?12:0))
    voice(music,pitch,pitch*.999,slot%3?.024:.034,1.85,delay,'sine',.18,.031)
    voice(music,pitch*2.006,pitch*2,.005,.89,delay,'sine',.23,.011)
    if(!slot&&!woods)voice(music,pitch*4.17,pitch*4.15,.0027,.32,delay,'sine',.19)
   }
   nextNote+=.292+(slot%3===0?.009:-.0045);beat++
  }
 }
 /// <summary>Play a distinct two-part sound for each interaction.</summary>
 function action(name){
  const hit=(...args)=>voice(effects,...args)
  switch(name){
   case 'focus':
    hit(526,435,.019,.092,0,'triangle')
    hit(2150,870,.025,.065,0,'noise');break
   case 'choose':
    pluck(effects,523,.34,0,.029)
    pluck(effects,784,.32,.046,.018);break
   case 'arrive':case 'ready':
    for(const [i,pitch] of (name==='ready'?[784,1175]:[523,659,784]).entries()){
     pluck(effects,pitch,.84,i*.122,.042)
    }
    break
   case 'scurry':
    for(let j=0;j<5;j++){
     hit(2800+random()*740,610,.086-j*.011,.19,.105*j,'noise')
     hit(233,87,.023,.095,.105*j,'sine')
    }
    break
   case 'leaves':
    if(ctx.currentTime<nextLeaves)return
    nextLeaves=ctx.currentTime+.24
    hit(750,4200,.054,.36,0,'noise',-.22,.065)
    hit(4100,810,.047,.31,.092,'noise',.24,.038);break
   case 'bump':
    hit(240,68,.109,.32,0,'triangle')
    hit(803,245,.19,.18,0,'noise')
    hit(1220,1140,.026,.83,.032)
    hit(470,1650,.092,.61,.064,'noise',0,.138);break
   case 'sigh':
    hit(1550,680,.054,1.04,0,'noise',0,.21)
    hit(820,530,.025,.88,.16,'noise',0,.25);break
   case 'sputter':
    for(const delay of [0,.14,.44])hit(813,143,.19,.42,delay,'noise')
    break
   case 'hop':case 'launch':{
    const count=name==='hop'?3:10
    for(let i=0;i<count;i++){
     const u=i/count
     hit(149+u*270,89,.25*(1-.76*u),.97,i*.24,'noise',0,.135)
     hit(1256+u*201,509,.096*(1-.78*u),.97,i*.24,'noise',0,.19)
    }
    break
   }
   case 'land':
    hit(170,59,.099,.4,0,'sine')
    hit(1260,248,.172,.43,0,'noise')
    hit(3220,770,.068,.42,.053,'noise');break
   case 'stand':
    hit(580,3100,.084,.49,0,'noise',0,.134)
    pluck(effects,659,.68,.28,.042)
    pluck(effects,988,.72,.4,.03);break
   case 'whistle':
    for(let [start,end,delay] of [[830,1340,0],[1210,1010,.257]]){
     hit(start,end,.066,.47,delay,'sine',0,.085)
     hit(start*2,end*2,.009,.38,delay,'sine',0,.074)
     hit(3250,5700,.029,.35,delay,'noise',0,.053)
    }
    break
   case 'bell':
    for(let delay of [0,.144])for(let [hz,level] of [[1318,.052],[2645,.013],[3327,.009]])hit(hz,hz*.997,level,.83,delay)
    break
   case 'kitchen':
    for(let j=0;j<4;j++){
     hit(340+j*93,702+j*99,.043,.194,j*.076)
     hit(3150,534,.064,.13,j*.076,'noise')
    }
    hit(1590,1590,.034,.65,.35);hit(2410,2410,.01,.37,.353);break
   case 'sew':
    for(let delay of [0,.145,.28]){
     hit(6800,970,.127,.14,delay,'noise')
     hit(1490,638,.026,.071,delay,'triangle')
    }
    pluck(effects,1047,.61,.39,.026);break
   case 'page':hit(920,4680,.065,.29,0,'noise',0,.065);break
   case 'coin':for(let delay of [0,.087,.149]){
    hit(1702,1702,.024,.37,delay);hit(2834,2834,.016,.29,delay)
   }break
   case 'nibble':
    for(let delay of [0,.091]){
     hit(2150,853,.086,.079,delay,'noise')
     hit(476,249,.034,.091,delay,'sine')
    }
    break
   case 'friend':
    for(let i=0;i<6;i++)pluck(effects,[392,523,659,784,988,1047][i],.94,i*.098,.047)
    hit(2100,8200,.049,.66,.02,'noise',0,.18);break
   case 'bike':
    hit(156,63,bikeGain*.046,.26,0,'triangle')
    hit(1650,477,bikeGain*.076,.25,.07,'noise')
    hit(1120,1070,bikeGain*.019,.24,.106);break
  }
 }
 /// <summary>Trigger nearby sounds on the corresponding motion, with distance falloff and gaps.</summary>
 function animal(cue,id,distance,pan){
  if(distance>=16||(cue!=='hello'&&ctx.currentTime<nextCreature))return
  const greeting=cue==='hello'
  const strength=max(greeting?.57:0,(1-distance/16)**1.25)
  const fx=(from,to,amp,len,delay=0,kind='noise')=>voice(greeting?effects:outside,from,to,amp*strength,len,delay,kind,pan)
  nextCreature=ctx.currentTime+.22
  if(cue==='hello'||cue==='call'){reply(id,fx);nextCreature+=.89;return}
  switch(cue){
   case 'croak':
    const pitch=id===8?213:362
    for(let i=0;i<7;i++){
     fx(pitch*1.32-i*6,pitch,.047,.088,i*.031,'triangle')
     fx(pitch*2.7,pitch*1.7,.078,.088,i*.031)
    }
    break
   case 'wing':case 'rustle':
    fx(2930,430,.153,.23);fx(630,3150,.084,.14,.112);nextCreature+=.23;break
   case 'nibble':case 'gnaw':case 'grass':
    for(let delay of [0,.067,.127]){
     fx(3800+random()*900,840,.126,.096,delay)
     fx(cue==='gnaw'?536:1090,369,.021,.067,delay,'triangle')
    }
    nextCreature+=.47;break
   case 'pebble':case 'tap':
    fx(840,561,.053,.087,0,'triangle');fx(3610,1400,.064,.093)
    if(cue==='pebble')fx(1280,864,.032,.145,.155,'sine')
    break
   case 'wash':case 'sniff':
    fx(430,2200,.082,.182);fx(840,3050,.071,.124,.179);nextCreature+=.53;break
   case 'hoof':
    fx(288,143,.055,.155,0,'triangle');fx(1960,530,.14,.11);break
   case 'hop':case 'step':
    fx(183,76,.035,.172,0,'sine');fx(1800,537,.089,.126)
    if(id===8||id===29)fx(566,904,.038,.185,.036,'sine')
    break
  }
 }
 /// <summary>Fade the entire mix during graphics recovery.</summary>
 function pause(value){
  master.gain.setTargetAtTime(value?0:1,ctx.currentTime,.018)
 }
 /// <summary>Accompany the rider with a lilting tune, regional ambience and footsteps.</summary>
 function update(s,p,menu){
  const now=ctx.currentTime
  const woods=p.x< -110&&p.z< -55&&p.z> -250
  effects.gain.setTargetAtTime(s.sound?1:0,now,.017)
  music.gain.setTargetAtTime(s.music?(menu?.94:.67):0,now,.075)
  outside.gain.setTargetAtTime(menu?0:1,now,.053)
  conduct(!!s.music&&!!s.ball,s.ball?.elapsed||0)
  if(!s.ball&&s.music&&ctx.state==='running')playMusic(now,menu,woods)
  const v=p.bike?min(1,abs(p.speed||0)/11):0
  const horse=!!ridingPony(s)
  chain(menu||!s.sound||horse?0:v,p.pedaling)
  if(menu||!s.sound)return
  const onRoad=road(p.x,p.z)<2.62
  const wood=abs(p.x-river)<11&&bridges.some(z=>abs(z-p.z)<3.5)
  const cobbles=onRoad&&p.z>94&&p.z<214&&abs(p.x)<36
  const town=onRoad&&abs(p.x)<57&&abs(p.z-52)<42
  const stream=max(0,1-abs(p.x-river)/32)
  const shore=max(0,1-max(0,bank(p.x,p.z))/14)
  breeze(p.inside?0:.006+bikeGain*v*v*.034,660+80*sin(now*.66),.22)
  water(p.inside?0:stream*.046+shore*(.018+.007*sin(now)),1050+249*sin(now*.81),.31)
  tires(horse?0:bikeGain*v*(wood?.067:cobbles?.055+.013*sin(p.steps*7):town?.032:.027),wood?121:cobbles?172:town?304:onRoad?390:810,.033)
  if(horse&&v>.04){
   const beat=Math.floor(p.steps*.69/Math.PI)
   if(beat!==lastHoof){
    lastHoof=beat
    const level=.043+v*.038,pan=beat%2?.21:-.21
    voice(outside,onRoad?323:207,92,level,.107,0,'triangle',pan)
    voice(outside,onRoad?1520:851,317,level*.75,.081,.036,'noise',-pan)
   }
  }else if(v>.09&&now>=nextWheel){
   nextWheel=now+(wood?.072:.133)/max(.22,v)
   if(wood||cobbles||town){
    voice(outside,wood?526:920,236,bikeGain*(wood?.091:.043)*v,.071,0,'noise')
   }
  }
  if(!p.bike&&p.moving&&now>=nextFoot&&abs(p.steps-lastStep)>2.28){
   voice(outside,1060,onRoad?263:584,.069,.169,0,'noise')
   voice(outside,174,78,.019,.118,0,'sine')
   nextFoot=now+.174;lastStep=p.steps
  }
  if(!p.inside&&now>=nextCall){
   let pan=random()*1.4-.7
   if(stream>.44||shore){
    for(let j=0;j<3;j++)voice(outside,510+j*98,890+j*124,.012,.17,j*.201,'sine',pan)
   }else if(p.z< -209&&abs(p.x)<138){
    voice(outside,493,123,.046,1.47,0,'noise',pan,.42)
   }else{
    let f=p.x< -116?1880:1410
    voice(outside,f,f*1.42,.012,.216,0,'sine',pan,.04)
    voice(outside,f*1.37,f*.93,.014,.258,.177,'sine',pan,.043)
    if(random()>.4)voice(outside,f*1.2,f*1.43,.011,.199,.442,'sine',pan)
   }
   nextCall=now+(woods?2.8:6)+random()*(woods?4:9)
  }
 }
 return {action,animal,pause,update,chime:(...notes)=>notes.forEach((hz,i)=>pluck(effects,hz,.42,.115*i,.038))}
}
