import {river,road,bridges} from './paths.mjs'
import {bank} from './pools.mjs'
import {reply} from './animal-voices.mjs'

const {max,min,abs,sin,random}=Math
const melody=[
 [262,659,784,0,988,880,784],[220,659,0,523,0,494,0],
 [175,440,523,659,0,784,659],[196,587,0,494,0,0,0],
 [220,523,659,880,988,0,784],[165,659,0,587,523,494,0],
 [175,440,523,698,0,659,587],[196,494,0,587,0,0,0],
 [262,784,988,1047,0,988,880],[247,784,0,659,587,0,494],
 [220,523,659,880,0,784,0],[196,659,0,587,0,0,0],
 [175,523,659,698,0,784,880],[196,784,0,587,0,494,0],
 [262,523,0,392,0,330,0],[196,392,0,0,0,0,0]
]
/// <summary>Mix music, short effects and environmental loops with independent volume and pause controls.</summary>
export function soundscape(ctx){
 const master=ctx.createGain(),music=ctx.createGain(),effects=ctx.createGain(),outside=ctx.createGain()
 master.connect(ctx.destination);music.connect(master);effects.connect(master);outside.connect(effects)
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=2*random()-1
 let nextNote=0,beat=0,nextCall=2,nextFoot=0,lastStep=0,nextCreature=0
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
 const breeze=bed(690,.6),tires=bed(170,1.3),water=bed(1210,.57)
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
 /// <summary>Play a distinct two-part sound for each interaction.</summary>
 function action(name){
  const hit=(...args)=>voice(effects,...args)
  switch(name){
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
    hit(156,63,.046,.26,0,'triangle')
    hit(1650,477,.076,.25,.07,'noise')
    hit(1120,1070,.019,.24,.106);break
  }
 }
 /// <summary>Trigger nearby sounds on the corresponding motion, with distance falloff and gaps.</summary>
 function animal(cue,id,distance,pan){
  if(distance>=12||(cue!=='hello'&&ctx.currentTime<nextCreature))return
  const greeting=cue==='hello'
  const strength=max(greeting?.57:0,(1-distance/12)**1.25)
  const fx=(from,to,amp,len,delay=0,kind='noise')=>voice(greeting?effects:outside,from,to,amp*strength,len,delay,kind,pan)
  nextCreature=ctx.currentTime+.22
  if(cue==='hello'){reply(id,fx);nextCreature+=.41;return}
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
 /// <summary>Pause all buses together, including the continuous loops when the tab loses focus.</summary>
 function pause(value){
  master.gain.setTargetAtTime(value?0:1,ctx.currentTime,.018)
 }
 /// <summary>Accompany the rider with a lilting tune, regional ambience and footsteps.</summary>
 function update(s,p,menu,speaking){
  const now=ctx.currentTime
  effects.gain.setTargetAtTime(s.sound?1:0,now,.017)
  music.gain.setTargetAtTime(s.music?speaking?.26:1:0,now,.075)
  outside.gain.setTargetAtTime(menu?0:speaking?.19:1,now,.053)
  if(s.music&&now>=nextNote){
   let bar=melody[Math.floor(beat/6)%melody.length],slot=beat%6
   if(!slot)pluck(music,bar[0]/2,2.45,0,.027)
   if(slot===3)pluck(music,bar[0]*1.5,1.53,0,.013)
   if(bar[slot+1])pluck(music,bar[slot+1],1.23,0,slot?.016:.022)
   beat++;nextNote=now+.367
  }
  if(menu||!s.sound)return
  const v=p.bike?min(1,abs(p.speed||0)/11):0
  const onRoad=road(p.x,p.z)<2.62
  const wood=abs(p.x-river)<11&&bridges.some(z=>abs(z-p.z)<3.5)
  const cobbles=onRoad&&p.z>112&&p.z<214&&abs(p.x)<36
  const town=onRoad&&abs(p.x)<84&&abs(p.z-40)<72
  const stream=max(0,1-abs(p.x-river)/32)
  const shore=max(0,1-max(0,bank(p.x,p.z))/14)
  breeze(.006+v*v*.072,660+80*sin(now*.66),.22)
  water(stream*.046+shore*(.018+.007*sin(now)),1050+249*sin(now*.81),.31)
  tires(v*(wood?.136:cobbles?.113+.036*sin(p.steps*7):town?.078:.069),(wood?121:cobbles?172:town?304:onRoad?390:810)+v*140,.033)
  if(!p.bike&&p.moving&&now>=nextFoot&&abs(p.steps-lastStep)>2.28){
   voice(outside,1060,onRoad?263:584,.069,.169,0,'noise')
   voice(outside,174,78,.019,.118,0,'sine')
   nextFoot=now+.174;lastStep=p.steps
  }
  if(!speaking&&now>=nextCall){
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
   nextCall=now+6+random()*9
  }
 }
 return {action,animal,pause,update,chime:(...notes)=>notes.forEach((hz,i)=>pluck(effects,hz,.42,.115*i,.038))}
}
