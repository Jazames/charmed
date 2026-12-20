import {anatomy} from './anatomy.mjs'

const {sin,cos,min,max,abs,PI}=Math
const sides=[-1,1],fine={sides:6,steps:2}
/// <summary>Break up continuous tones with a stable scattering of pigment cells.</summary>
function patch(a,b){
 const i=Math.floor(a),j=Math.floor(b)
 const x=a-i-.5+.21*sin(i*5+j*53),y=b-j-.5+.18*sin(j*13-i*61)
 return x*x+y*y+.055*cos(i*17-j*23)
}
/// <summary>Give the spotted pond frog a broad jaw and the arboreal frog a black lateral stripe and toe pads.</summary>
export function frog(parent,a,rare){
 const {rig,joint,loft,eye,tube,oval,finish}=anatomy(parent,a,rare)
 const tree=a.id===29
 const back=tree?0x589732:0x777134,side=tree?0x85af45:0x999558,belly=tree?0xeee7b5:0xe2d9b2
 const shadow=tree?0x382c21:0x3f4325
 const head=joint(rig,0,.456,.33),hips=[]
 /// <summary>Stripe through the eye and along the flank, with dorsolateral lines on the spotted frog.</summary>
 function skin(u,v,x,y,z,s,h){
  if(h<-.41)return belly
  if(tree){
   if(h<.1&&h>-.22)return shadow
   if(h<.17&&h>=.1)return 0xdbd779
  }else{
   if(h>.62&&h<.73)return 0xcebd68
   const spot=patch(z*4.5,v*16)
   if(spot<.102)return shadow
   if(spot<.143)return 0xd0b963
  }
  return h>.5?back:side
 }
 const trunk=loft(rig,skin,[
  [-.791,.364,.034,.052],[-.66,.351,.214,.14],[-.391,.369,.344,.243],
  [-.122,.366,.413,.302],[.162,.39,.367,.267],[.354,.423,.302,.161],[.45,.417,.084,.066]
 ],{texture:192,sides:22})
 const cheek=loft(head,skin,[
  [-.29,-.034,.204,.122],[-.134,.021,.391,.21],[.022,.018,.437,.231],
  [.213,.003,.375,.178],[.396,-.011,.236,.116],[.45,-.023,.016,.049]
 ],{texture:128,sides:22})
 const throat=joint(head,0,-.107,.042)
 loft(throat,belly,[[-.246,0,.11,.04],[-.106,-.054,.334,.09],[.104,-.041,.366,.12],[.318,.016,.203,.067],[.404,.056,.026,.023]])
 const jaw=joint(head,0,-.049,0)
 for(const s of sides){
  // The bony ridge carries the eye above the water line.
  tube(head,back,[[s*.304,.08,-.156,.094],[s*.273,.158,-.031,.148],[s*.255,.19,.1,.143],[s*.247,.115,.247,.076],[s*.201,.06,.318,.007]])
  eye(head,s,.32,.218,.177,.098,tree?0xc88d29:0xc2a44e,1.04,true)
  oval(head,shadow,s*.087,.062,.402,.023,.012,.017)
  tube(jaw,0x59442a,[[0,-.011,.453,.007],[s*.161,-.011,.43,.009],[s*.294,-.011,.331,.008],[s*.372,-.008,.217,.009],[s*.426,.005,.081,.002]],fine)
  const thigh=joint(rig,s*.251,.334,-.474)
  hips.push({thigh,s})
  // Fold the tibia back against the thigh, then spread the long toes beyond the ankle.
  tube(thigh,tree?back:skin,[[0,.016,-.091,.087],[s*.121,.091,.107,.214],[s*.206,.052,.363,.186],[s*.231,-.074,.489,.11],[s*.227,-.091,.54,.059],[s*.222,-.094,.561,.003]])
  tube(thigh,back,[[s*.216,-.084,.506,.084],[s*.272,-.113,.383,.117],[s*.268,-.168,.132,.117],[s*.207,-.177,-.158,.059],[s*.207,-.177,-.19,.002]])
  tube(thigh,side,[[s*.207,-.177,-.158,.066],[s*.322,-.272,-.021,.063],[s*.39,-.287,.184,.051]])
  const arm=joint(rig,s*.232,.382,.186)
  tube(arm,side,[[0,.018,.021,.116],[s*.124,-.111,-.117,.082],[s*.155,-.18,-.136,.084],[s*.185,-.221,-.024,.089],[s*.2,-.329,.214,.067],[s*.204,-.333,.27,.017]])
  for(let i=0;i<2;i++)for(let j=-1;j<=2;j++){
   const base=i?thigh:arm,x=s*(i?.39:.2),y=i?-.29:-.33,z=i?.184:.214
   const aim=(j-.5)*.52+(i?.47:-.09),length=(i?.31:.219)-.048*abs(j-.5)
   const dx=s*length*sin(aim),dz=length*cos(aim)
   const pad=tree?0xd69b4f:side
   tube(base,pad,[[x,y,z,.037],[x+dx*.6,y-.012,z+dz*.57,.021],[x+dx,y-.023,z+dz,.011]],fine)
   if(tree)oval(base,pad,x+dx,y-.023,z+dz,.043,.019,.04)
  }
 }
 /// <summary>Compress the hind limbs on landing and inflate the throat in time with the call.</summary>
 function pose(t,attention,stride,quiet,bite){
  const free=quiet?0:(1-attention)*max(0,1-stride),u=t%8.42
  const call=free*max(0,1-min(abs(u-1.22),abs(u-2.08))/.46)**2
  const leap=free*max(0,1-abs(u-4.68)/.55)
  const jump=min(1,leap+stride*abs(sin(6.8*t)))
  const breath=.018*sin(t*3.2)
  rig.position.set(0,jump*.43,leap*.14)
  trunk.scale.y=1+breath
  head.position.y=.456+breath+.065*call
  head.rotation.set(.12*jump-.19*call-.071*attention+.19*bite,.42*free*sin(t*1.65),.032*sin(2*t))
  cheek.scale.x=1+.045*call
  jaw.rotation.x=.22*bite
  throat.scale.set(1+.14*call,1+1.31*call+breath,1+.45*call)
  for(const {thigh} of hips)thigh.rotation.x=jump*1.56
  return call>.48?'croak':jump>.14&&jump<.36?'hop':''
 }
 return finish(head,1.04,[0,-.071,.452],pose,.26)
}

/// <summary>Shape the harbor seal from a narrowing torso, paired hind flippers and a short whiskered face.</summary>
export function seal(parent,a,rare){
 const {rig,joint,loft,tube,oval,eye,finish}=anatomy(parent,a,rare)
 const flippers=[],rear=joint(rig,0,.161,-.912),head=joint(rig,0,.737,.68)
 /// <summary>Scatter dark freckles over the slate back and pale rings on the cheeks.</summary>
 function hide(u,v,x,y,z,s,h){
  const d=patch(7*z,v*25)
  if(h<-.48)return d<.057?0xaaa398:0xd9d1be
  if(d<.041)return 0x504e4c
  if(d<.068)return 0xb6b3a8
  return h>.13?0x807f7b:0x9d9c95
 }
 const body=loft(rig,hide,[
  [-1.084,.144,.115,.075],[-.858,.192,.213,.149],[-.581,.287,.323,.254],[-.259,.357,.417,.333],
  [.067,.37,.435,.37],[.372,.395,.376,.379],[.581,.47,.299,.337],[.724,.585,.23,.26],[.77,.68,.179,.126]
 ],{texture:192,sides:22})
 loft(head,hide,[[-.276,-.021,.111,.13],[-.141,.004,.246,.24],[.074,.021,.263,.254],[.205,-.001,.208,.195],[.298,-.033,.141,.124],[.361,-.061,.082,.067]],{texture:128})
 const jaw=joint(head,0,-.137,.134)
 loft(jaw,0xd9cdb8,[[-.123,0,.099,.05],[.07,-.017,.174,.073],[.171,-.018,.094,.048],[.204,-.003,.027,.013]])
 oval(head,0x292523,0,.008,.344,.073,.04,.039)
 for(const s of sides){
  eye(head,s,.187,.063,.189,.048,0x493524,.81)
  oval(head,0xd7cbb8,s*.072,-.069,.274,.099,.073,.092)
  oval(head,0x100e0f,s*.035,.012,.376,.015,.022,.009).rotation.z=-s*.31
  for(let j=0;j<6;j++){
   const y=-.094+j*.011
   tube(head,0xe6dfd5,[[s*.087,y,.346,.005],[s*.207,y+.024,.39,.004],[s*(.312+.018*cos(j)),y+.028*j-.115,.37+j*.014,.001]],fine)
  }
  const fin=joint(rig,s*.315,.319,.24)
  flippers.push({fin,s})
  tube(fin,hide,[[-s*.087,.043,.017,.056,.037],[0,0,0,.124,.153],[.13*s,-.134,-.093,.122,.083],[.216*s,-.221,-.258,.139,.06],[.271*s,-.249,-.418,.122,.039],[.302*s,-.25,-.491,.006,.014]])
  for(let j=-2;j<=2;j++){
   const x=s*(.091+.028*j),z=-.519+.048*abs(j)
   tube(rear,j%2?0x706c67:0x797571,[[s*.06,0,0,.093,.082],[x,-.041,-.19,.074,.058],[x*1.74,-.067,z,.045,.029],[x*1.83,-.065,z-.046,.001]],fine)
  }
 }
 /// <summary>Bob from the chest and flex each flipper in sequence.</summary>
 function pose(t,attention,stride,quiet,bite){
  const roll=(1-attention)*(quiet?0:1)*max(0,sin(t*.85)),step=sin(t*7)
  body.scale.y=1+.023*sin(t*3)
  rig.position.y=.062*abs(stride*step)
  rig.rotation.z=.044*step*stride
  head.rotation.set(.134*bite-.14*attention+.13*step*stride,.46*roll*sin(t*1.43),.13*roll)
  jaw.rotation.x=.37*bite+.12*roll
  rear.rotation.x=.14*step+.18*stride
  for(const {fin,s} of flippers)fin.rotation.x=.19*stride+.39*roll*(.5+.5*s*step)
  return step>.91&&roll>.5?'step':''
 }
 return finish(head,1.06,[0,-.129,.342],pose,.253)
}

/// <summary>Build a rock crab with a serrated carapace, hinged pincers and four walking legs on each side.</summary>
export function crab(parent,a,rare){
 const {rig,joint,loft,tube,oval,eye,finish}=anatomy(parent,a,rare)
 const shell=joint(rig,0,.426,0),claws=[],legs=[]
 const red=0xa83b22,orange=0xc35029,light=0xe79151,dark=0x612215,ivory=0xf5dba6
 /// <summary>Distinguish the dappled dorsal shield from the pale underside.</summary>
 function armor(u,v,x,y,z,s,h){
  if(h<-.46)return ivory
  if(h<-.22)return light
  const d=patch(x*13,z*15)
  if(d<.023)return 0xf4b674
  if(d<.102)return 0x8a2f1e
  return cos(16*x+3*cos(z*6))>.34?red:orange
 }
 loft(shell,armor,[[-.553,0,.238,.063],[-.473,.01,.46,.148],[-.222,.013,.634,.19],[.052,.014,.712,.205],[.211,.016,.683,.181],[.389,.005,.449,.149],[.465,.01,.273,.081],[.487,.019,.147,.042]],{sides:28,texture:192})
 for(const s of sides){
  for(let j=0;j<6;j++){
   const x=s*(.618-.032*j+.08*sin(j*.75)),z=-.104+j*.087
   tube(shell,red,[[x,.037,z,.077],[x+.136*s,.067,z+.056,.001]],fine)
  }
  const stalk=joint(shell,s*.267,.047,.334)
  tube(stalk,light,[[0,0,0,.047],[s*.062,.126,.079,.037]])
  eye(stalk,s,.078,.139,.078,.063,0x362015,.58)
  tube(shell,dark,[[.069*s,0,.462,.015],[.106*s,.139,.564,.01],[.191*s,.194,.583,.002]],fine)
  for(let j=0;j<4;j++){
   const z=-.354+.163*j,reach=.936+sin(.3+j)*.259
   const hip=joint(shell,.47*s,-.051,z)
   const knee=joint(hip,(reach-.47)*s,.133,z*.685)
   tube(hip,j%2?red:orange,[[0,0,0,.071],[.18*s,.051,z*.32,.098],[knee.position.x,.133,knee.position.z,.056]])
   tube(knee,light,[[0,.027,0,.05],[.107*s,-.095,z*.25,.061],[.184*s,-.282,z*.366,.036]])
   tube(knee,red,[[.174*s,-.261,z*.357,.041],[.235*s,-.429,z*.454,.032],[.22*s,-.504,z*.549,.002]])
   legs.push({hip,knee,j,s})
  }
  const shoulder=joint(shell,s*.416,-.055,.266)
  tube(shoulder,red,[[0,0,0,.098],[s*.22,-.071,.049,.14],[s*.433,-.034,.137,.117],[s*.471,.034,.309,.109],[s*.434,.076,.427,.109]])
  const palm=joint(shoulder,s*.434,.076,.427)
  palm.rotation.y=-s*.807
  const finger=joint(palm,0,.111,.199)
  loft(palm,armor,[[-.138,0,.081,.074],[-.06,.026,.137,.151],[.08,.053,.173,.204],[.22,.037,.151,.164],[.308,-.046,.097,.079],[.483,-.069,.061,.042],[.546,-.019,.001,.001]],{texture:96})
  tube(finger,u=>u>.77?dark:orange,[[0,0,0,.104],[0,.046,.119,.086],[0,.024,.244,.063],[0,-.061,.332,.018],[0,-.088,.332,.003]])
  for(let k=0;k<3;k++)tube(palm,ivory,[[0,-.046,.328+.064*k,.026],[0,.052-.013*k,.346+.064*k,.001]],fine)
  claws.push({shoulder,finger,stalk,s})
 }
 /// <summary>Ripple opposing legs, snap the larger claw and retract the eyes briefly.</summary>
 function pose(t,attention,stride,quiet,bite){
  const free=(quiet?0:1)*(1-attention)
  const step=sin(t*7),walk=stride+.43*free*max(0,sin(t*1.25))
  shell.position.x=free*.146*step
  shell.position.y=.426+.02*walk*abs(step)
  shell.rotation.y=walk*.56
  for(const {hip,knee,j,s} of legs){
   hip.rotation.z=s*.205*walk*max(0,cos(t*7+j*PI+s*.87))
   knee.rotation.z=.32*walk*sin(t*7+j*PI+s*.87)
  }
  for(const {shoulder,finger,stalk,s} of claws){
   shoulder.rotation.x=-.16*attention-.33*free*max(0,s*sin(t*2.45))-.14*bite
   finger.rotation.x=-.33+.28*sin(t*5.34+s)+.27*bite
   stalk.rotation.x=.73*max(0,cos(t*1.6))**28
  }
  return abs(step)*walk>.8?'step':''
 }
 return finish(shell,1.01,[0,0,.484],pose,.192)
}

/// <summary>Sculpt a platypus with a flattened leathery bill, broad tail and webbed forefeet.</summary>
export function platypus(parent,a,rare){
 const {rig,joint,loft,tube,oval,eye,finish}=anatomy(parent,a,rare)
 const body=joint(rig,0,.362,0),head=joint(body,0,.115,.605)
 const dark=0x40271e,coffee=0x603923,belly=0xd6ab77,web=0x564237
 /// <summary>Blend the pale underside into a rough line of dark guard hairs.</summary>
 function pelt(u,v,x,y,z,s,h){
  if(h<-.47+.044*sin(z*58)+.037*sin(z*95))return belly
  if(h>.51+.08*sin(7*z+8*h))return 0x71482d
  return h<-.215?dark:coffee
 }
 loft(body,pelt,[[-.783,-.065,.167,.124],[-.603,-.012,.313,.226],[-.342,.009,.365,.287],
  [.05,.035,.354,.308],[.332,.044,.302,.259],[.538,.078,.234,.214],[.693,.092,.134,.133]],{texture:192})
 const tail=joint(body,0,-.08,-.639)
 loft(tail,(u,v,x,y,z,s,h)=>h<-.43?web:u<.17?dark:coffee,[
  [-.939,-.151,.052,.019],[-.898,-.149,.181,.046],[-.755,-.143,.248,.075],
  [-.5,-.124,.265,.102],[-.218,-.064,.212,.126],[.076,.032,.18,.126]
 ],{texture:112})
 /// <summary>Paint a small cream patch just behind each eye.</summary>
 function cheeks(u,v,x,y,z,s,h){
  if(((z-.038)/.098)**2+((y-.026)/.066)**2<1)return 0xf1d39a
  if(h<-.48)return belly
  return h>.5?coffee:dark
 }
 loft(head,cheeks,[[-.292,-.018,.178,.169],[-.102,.012,.252,.231],[.064,.012,.262,.227],
  [.167,.003,.235,.193],[.247,-.043,.161,.091],[.273,-.052,.106,.031]],{texture:144})
 const bill=joint(head,0,-.033,.219),jaw=joint(bill,0,-.034,0)
 /// <summary>The blue-gray shield flares upwards at the base and widens again at the tip.</summary>
 function leather(u,v,x,y,z,s,h){
  if(u<.24)return 0x41403d
  if(h<-.16)return 0x302d2c
  if(abs(s)>.94)return 0x716c62
  return u>.81?0x4c4e51:0x5c6064
 }
 loft(bill,leather,[[-.043,.009,.102,.046],[.014,.037,.218,.126],[.072,.022,.198,.091],
  [.144,.002,.167,.049],[.307,-.017,.201,.046],[.438,-.021,.211,.045],
  [.526,-.028,.166,.042],[.57,-.03,.057,.028]],{sides:20,texture:112})
 loft(jaw,0x87715b,[[0,-.016,.122,.034],[.176,-.013,.148,.032],[.394,-.031,.193,.039],
  [.518,-.036,.145,.029],[.559,-.028,.057,.017]])
 const legs=[]
 for(const side of sides){
  eye(head,side,.216,.063,.16,.045,0x593621,1.085)
  oval(head,0xf1d39a,side*.247,.022,.046,.02,.031,.063)
  oval(bill,0x232129,side*.108,.012,.462,.021,.011,.029)
  for(const front of [true,false]){
   const dir=front?1:-1
   const arm=joint(body,side*.244,-.043,dir*.382)
   tube(arm,(u,v,x,y,z,s,h)=>h>.19?coffee:dark,[[0,0,0,.116],[side*.141,-.063,-dir*.109,.103],[side*.192,-.145,-dir*.094,.082],
    [side*.201,-.27,dir*.024,.052]],{texture:64})
   const foot=joint(arm,.204*side,-.271,.018*dir)
   foot.rotation.y=side*(front?.62:2.08)
   if(!front)foot.scale.set(.86,1,.78)
   loft(foot,web,[[-.061,0,.043,.039],[.039,-.002,.067,.038],[.158,-.016,.144,.018],
    [.233,-.019,.162,.016],[.289,-.022,.127,.011],[.307,-.022,.042,.009]],{sides:12})
   for(let j=-2;j<=2;j++){
    const tip=.331-.019*j*j
    tube(foot,0x85624c,[[.018*j,.006,.026,.016],[.046*j,.001,.128,.016],
     [.082*j,-.017,tip-.032,.012],[.089*j,-.034,tip,.004]],fine)
   }
   legs.push({arm,foot,phase:side*dir})
  }
 }
 /// <summary>Paddle on alternating diagonals, swish the tail and sweep the bill for food.</summary>
 function pose(t,attention,stride,quiet,bite){
  const step=sin(t*9.6),walk=min(1,stride),forage=quiet?0:(1-attention)*(1-walk)*(1-bite)*max(0,sin(t*1.45))
  body.position.y=.362+.034*walk*abs(step)+.008*(1+sin(t*3.63))
  body.rotation.y=.107*step*walk
  head.rotation.set(.437*forage-.12*attention+.27*bite,.19*sin(t*1.88)+.38*forage*sin(6.77*t),.055*sin(t*2))
  jaw.rotation.x=.157*bite+.056*forage*abs(sin(12*t))
  tail.rotation.y=.173*sin(t*2.91)+.249*step*walk
  tail.rotation.x=.046*cos(3*t)+.086*walk
  for(const {arm,foot,phase} of legs){
   const lift=max(0,cos(t*9.6)*phase)*walk
   arm.rotation.x=.45*phase*step*walk
   arm.position.y=-.043+.079*lift
   foot.rotation.x=-arm.rotation.x+.16*lift
  }
  return forage>.88?'wash':abs(step)*walk>.87?'step':''
 }
 return finish(head,1.01,[0,-.096,.765],pose,.225)
}
