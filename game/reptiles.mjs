import {anatomy} from './anatomy.mjs'

const {sin,cos,abs,max,min,floor}=Math
const sides=[-1,1],claw=0xe6d2a1,ink=0x261f16
const narrow={sides:7,steps:2},shellSections={axis:'y',sides:40,steps:3,texture:256}
/// <summary>Measure the distance from the center of a staggered, slightly irregular scale.</summary>
function scale(x,y){
 const v=y+.072*sin(x*3+y)
 const u=x+.5*(floor(v)&1)+.084*sin(v*3+x*.7)
 const a=abs(u-floor(u)-.5),b=abs(v-floor(v)-.5)
 return max(a,b*.79+a*.41)
}
/// <summary>Separate the vertebral, costal and outer marginal shields and grow rings inside each one.</summary>
function carapace(marine){
 return (u,v,x,y,z,s,h)=>{
  if(u<.117)return marine?0xe2c990:0x6b4d30
  if(u<.25){
   const edge=scale(v*24,u*5)
   return edge>.411?(marine?0x8d743e:0x4a3724):marine?0xd2ac62:0x997039
  }
  const r=1-(u-.25)/.75
  const side=abs(s)*r,along=h*r
  const k=along*2.79+.5,delta=abs(k-floor(k)-.5)
  const width=.341-.256*delta
  const sep=abs(side-width)
  const cross=(side<width?.5-delta:delta)*.59
  const d=min(sep,cross,.96-r)
  const line=sin(d*158+1.9*sin(along*21+side*13))
  if(d<.014)return marine?0xe1c381:0x382914
  if(d<.033)return marine?0x514427:0x543c1d
  if(marine){
   const streak=sin(Math.atan2(side-width,delta-.25)*17+3*sin(d*26)+2*cos(v*88))
   if(streak>.88&&line>.17)return 0xb7934a
   return line+streak>.02?0x817638:0x555e30
  }
  if(d>.159)return 0x50371f
  return line>.42?0x966734:d>.056?0xd4a251:0x845832
 }
}
/// <summary>Paint pale seams around the face plates and along the paddle edges.</summary>
function turtleSkin(u,v,x,y,z,s,h){
 if(h<-.47)return 0xe4d29c
 const d=scale(z*11,v*12)
 if(d>.413)return 0xdcc58a
 return d>.31?0x565032:0x615938
}
/// <summary>Use a long paddle swept past the rear edge on each shoulder and shorter steering fins at the hips.</summary>
function paddle(api,body,side,front){
 const {joint,loft}=api
 const limb=joint(body,side*(front?.418:.351),.244,front?.36:-.448)
 const sections=front?[
  [-1.029,-.146,.014,.005,.819],[-.98,-.143,.058,.018,.781],[-.751,-.143,.141,.047,.656],
  [-.451,-.121,.172,.058,.526],[-.25,-.09,.181,.077,.436],[-.056,-.048,.199,.099,.291],
  [.073,-.012,.251,.098,.16],[.178,.011,.17,.06,.118],[.21,.018,.016,.006,.113]
 ]:[
  [-.56,-.129,.018,.009,.256],[-.48,-.126,.155,.05,.24],[-.326,-.106,.192,.057,.195],
  [-.091,-.077,.149,.082,.11],[.158,.015,.096,.068,0]
 ]
 /// <summary>Lay the mosaic in the plane of the extended fin.</summary>
 function pattern(u,v,x,y,z,s,h){
  if(h<-.25||abs(s)>.975)return 0xe0ca91
  const d=scale(x*11+z*2,z*9)
  return d>.43?0xbfab72:d>.375?0x7e7741:0x47492c
 }
 loft(limb,pattern,sections.map(([z,y,w,h,x])=>[z,y,w,h,x*side]),{texture:front?128:80,sides:14})
 return limb
}
/// <summary>Lift the armored front feet and the shorter rear columns clear of the ground on alternating steps.</summary>
function tortoiseLeg(api,body,side,front){
 const {joint,loft,tube}=api
 const limb=joint(body,side*.378,.434,front?.426:-.412)
 /// <summary>Pick out enlarged ocher scales on the leading face of the leg.</summary>
 function plates(u,v,x,y,z,s,h){
  const d=scale(v*11,u*6)
  return d>.379?0x483724:h>.02?0x967342:0x6f5331
 }
 loft(limb,plates,[
  [-.433,.185,.121,.123,side*.171],[-.401,.184,.152,.139,side*.166],[-.277,.159,.136,.146,side*.154],
  [-.148,.113,.138,.157,side*.17],[-.051,.045,.172,.149,side*.105],[.057,-.019,.151,.119,side*.014],[.13,-.061,.039,.04,0]
 ],{axis:'y',texture:96})
 for(let j=-1;j<=2;j++){
  const a=(j-.5)*.49
  const x=side*.164+.114*sin(a),z=.181+.103*cos(a)
  tube(limb,0xb19561,[[x,-.366,z,.028],[x+.021*sin(a),-.392,z+.034,.022],[x+.038*sin(a),-.422,z+.055,.003]],narrow)
 }
 return limb
}
/// <summary>Distinguish the streamlined green sea turtle from a high-domed terrestrial tortoise.</summary>
function turtle(api,marine){
 const {rig,joint,loft,eye,oval,tube,finish}=api
 const neck=joint(rig,0,marine?.283:.433,.409),head=joint(neck,0,.125,.433)
 const feet=[]
 const shell=loft(rig,carapace(marine),marine?[
  [.087,-.041,.291,.446],[.146,-.059,.532,.693],[.26,-.096,.686,.887],[.313,-.092,.638,.826],
  [.409,-.066,.559,.729],[.49,-.063,.454,.596],[.551,-.044,.305,.447],[.588,-.03,.151,.251],[.604,-.034,.002,.003]
 ]:[
  [.25,0,.291,.425],[.286,-.04,.511,.713],[.414,-.045,.656,.839],[.519,-.042,.653,.801],
  [.717,-.053,.601,.759],[.862,-.061,.531,.655],[.998,-.052,.384,.471],[1.066,-.04,.212,.268],[1.089,-.038,.003,.004]
 ],shellSections)
 const chin=marine?0xe4cc91:0xb99762
 tube(neck,marine?0xb0a579:0x826137,[[0,0,-.163,.186],[0,.035,.114,.158],[0,.068,.249,.129],[0,.129,.51,.143],[0,.131,.621,.127]],{sides:16})
 tube(rig,marine?0x847847:0x60462b,[[0,.29,-.594,.087],[0,.192,-.786,.058],[0,.161,-.964,.004]])
 loft(head,marine?turtleSkin:0x85623a,[[-.215,-.026,.063,.075],[-.143,.013,.154,.149],[-.01,.042,.193,.176],[.143,.04,.174,.148],[.229,.019,.122,.092],[.275,-.013,.074,.068],[.286,-.048,.013,.022]],{texture:144,sides:20})
 const jaw=joint(head,0,-.071,.031)
 loft(jaw,chin,[[-.186,-.021,.059,.049],[-.047,-.039,.163,.08],[.104,-.029,.158,.064],[.207,-.004,.094,.046],[.241,.008,.017,.01]])
 for(const s of sides){
  eye(head,s,.166,.078,.103,.044,marine?0x684923:0x4e311c,1.08)
  oval(head,ink,.051*s,.083,.24,.013,.011,.008)
  tube(head,0x462e1c,[[s*.127,-.039,.171,.006],[s*.107,-.033,.239,.006],[s*.061,-.048,.277,.008],[0,-.071,.286,.003]],narrow)
  for(const front of [true,false]){
   const limb=marine?paddle(api,rig,s,front):tortoiseLeg(api,rig,s,front)
   feet.push({s,front,limb})
  }
 }
 /// <summary>Reach for food, then tuck the head back under the rim while the shell rocks.</summary>
 function pose(t,attention,stride,quiet,bite){
  const idle=(1-attention)*(quiet?.14:1)*max(0,1-stride)
  const reach=idle*max(0,cos(t*.87))**3,step=sin(t*(marine?5.3:6.91))
  const lift=.025*attention+.084*reach
  head.position.z=(marine?.507:.559)+lift+.022*bite
  neck.rotation.x=-.115-.146*attention-.185*reach+.028*sin(3.16*t)
  head.rotation.set(.149*bite+.025*sin(t*3),.486*idle*sin(t*1.32),.049*step)
  jaw.rotation.x=.381*bite+.143*reach
  shell.rotation.z=.058*step*stride
  rig.position.y=.026*stride*abs(step)-(marine?.049:0)
  for(const {limb,s,front} of feet){
   const swing=s*step*stride*(front?1:-1)
   if(marine){
    limb.rotation.z=s*(.519*max(0,step)*stride+.073*reach)
    limb.rotation.y=-s*.203*stride*step
    limb.rotation.x=.28*max(0,step)*stride
   }else{
    limb.rotation.x=-.422*swing
    limb.position.y=.434+.079*max(0,-swing)
   }
  }
  return abs(stride*step)>.79?'step':''
 }
 return finish(head,marine?1.01:1.09,[0,-.071,.288],pose,.213)
}
/// <summary>Grade irregular olive bands into pale flank scales and a buff underside.</summary>
function crocHide(u,v,x,y,z,s,h){
 if(h<-.61)return 0xcbbe8a
 const d=scale(u*17,v*23),stripe=sin(z*19+s*6)+.54*cos(z*25+h*6)
 if(d>.454)return 0x5b5737
 if(h<-.22)return d>.32?0x938c58:0xb0a367
 if(stripe>.71)return 0x3c4229
 return d>.308?0x777c49:0x666c40
}
/// <summary>Scatter dark leopard spots about a honey-colored back with an ivory belly.</summary>
function geckoHide(u,v,x,y,z,s,h){
 if(h<-.382)return 0xf0d79b
 const d=scale(z*6+.41*cos(14*v)+x*2,v*12)
 if(d<.23+.087*sin(28*v+8*z))return 0x3e281e
 if(d<.285)return 0xaa6924
 if(scale(v*46,z*24)>.441)return 0xd79430
 return h>.35?0xf0b63f:0xe9a335
}
/// <summary>Build splayed forearms, low elbows and jointed hind limbs with long articulated toes.</summary>
function reptileLeg(api,body,croc,side,front){
 const {joint,tube}=api
 const a=croc?.245:.173,b=croc?.371:.289
 const leg=joint(body,side*a,b,front?.354:-.454)
 const kneeZ=front?-.177:.173
 const shin=joint(leg,side*.226,-.073,kneeZ)
 const foot=joint(shin,side*.091,.127-b,-kneeZ+.059)
 const r=croc?.131:.083,color=croc?0x646441:0xd99534
 tube(leg,croc?crocHide:geckoHide,[[0,0,0,r*.924],[side*.104,-.025,kneeZ*.49,r*1.09],[side*.226,-.073,kneeZ,r*.78]],{sides:12,texture:60})
 tube(shin,color,[[0,0,0,r*.83],[side*.068,.077-b*.446,-kneeZ*.49,r*.753],[side*.091,.124-b,-kneeZ+.059,r*.422]])
 tube(foot,croc?0x78794b:0xe8ab43,[[0,0,-.035,r*.43,.047],[side*.031,-.008,.046,r*.756,.046],[side*.061,-.017,.134,r*.617,.032]])
 for(let j=0;j<(front||!croc?5:4);j++){
  const delta=j-2,angle=.449*delta+.417
  const reach=(croc?.163:.208)-.024*abs(delta)
  const x=.062+r*delta*.24,y=-.028,dx=sin(angle)*reach,dz=cos(angle)*reach
  tube(foot,color,[[side*x,y,.088,.021],[side*(x+.46*dx),y+.017,.089+.46*dz,.017],[side*(x+dx),y,.093+dz,.012]],narrow)
  tube(foot,croc?0x3d3526:claw,[[side*(x+dx),y,.093+dz,.014],[side*(x+dx*1.16),y-.021,.092+dz*1.16,.002]],{sides:6,steps:1})
 }
 return {leg,shin,foot,sign:side*(front?1:-1)}
}
/// <summary>Fit interlocking ivory teeth along both margins of a crocodile's long, tapering jaw.</summary>
function crocodileFace(api,head,jaw){
 const {loft,eye,oval,tube}=api
 loft(head,crocHide,[
  [-.337,.015,.147,.124],[-.196,.011,.242,.169],[.019,.033,.254,.172],[.146,.015,.237,.148],
  [.327,-.009,.196,.114],[.552,-.021,.144,.084],[.75,-.022,.125,.079],[.854,-.014,.134,.097],[.934,-.033,.082,.062],[.95,-.038,.004,.048]
 ],{sides:22,texture:168})
 loft(jaw,0xc8b584,[[-.053,.004,.142,.066],[.114,-.001,.206,.079],[.261,-.026,.189,.069],[.519,-.018,.141,.059],[.741,-.013,.111,.056],[.861,.011,.116,.043],[.924,.031,.038,.017]])
 loft(jaw,0xb5755e,[[0,.062,.134,.026],[.144,.058,.198,.029],[.45,.039,.142,.025],[.837,.042,.11,.023],[.909,.043,.021,.012]])
 for(const s of sides){
  tube(head,0x676941,[[s*.173,.071,-.117,.067],[s*.182,.146,.01,.092],[s*.179,.141,.107,.088],[s*.168,.069,.242,.022]])
  eye(head,s,.248,.168,.139,.052,0xc99746,.891)
  oval(head,0x61613a,s*.074,.065,.836,.051,.038,.055)
  oval(head,ink,s*.073,.093,.854,.019,.014,.028)
  for(let i=0;i<14;i++){
   const lower=i%2,z=.158+i*.056,x=.156-.096*(z-.158)+.016*cos(15*z)
   const y=lower?.006:-.056,tip=lower?.096:-.154
   tube(lower?jaw:head,claw,[[s*x,y,z,.025],[s*(x+.023),tip+(i===3?.029:0),z-.016,.002]],{steps:1,sides:7})
  }
 }
}
/// <summary>Anchor the eyes, nasal openings and mobile tongue on the gecko's wedge-shaped skull.</summary>
function geckoFace(api,head,jaw){
 const {loft,eye,oval,tube,joint}=api
 loft(head,geckoHide,[[-.296,-.017,.111,.082],[-.199,.009,.222,.158],[-.039,.05,.275,.207],[.146,.039,.254,.184],[.283,-.004,.173,.123],[.396,-.035,.093,.074],[.412,-.041,.02,.055]],{texture:144,sides:20})
 loft(jaw,0xf4d69c,[[-.191,-.017,.151,.058],[-.084,-.047,.232,.096],[.087,-.018,.219,.071],[.227,-.009,.132,.046],[.329,.012,.041,.018]])
 for(const s of sides){
  const socket=eye(head,s,.239,.094,.119,.073,0xcd9d4f,1.19)
  oval(socket,ink,0,0,.049,.012,.056,.007)
  oval(head,ink,s*.088,.021,.355,.014,.008,.017)
  tube(head,0x8f602e,[[s*.241,-.046,.051,.006],[s*.181,-.071,.241,.007],[s*.093,-.073,.364,.005],[0,-.061,.406,.005]],narrow)
 }
 const tongue=joint(jaw,0,.04,.19)
 tube(tongue,0xe28078,[[0,0,0,.038,.022],[0,-.011,.214,.036,.021],[0,.047,.399,.041,.019],[0,.083,.437,.009]],narrow)
 return tongue
}
/// <summary>Extend a muscular swimming tail or a plump fat-storing banded tail behind the pelvis.</summary>
function reptileTail(api,body,croc){
 const {joint,loft,tube}=api
 const tail=joint(body,0,croc?.352:.266,-.603)
 /// <summary>Alternate ink spots, cream bars and buff skin on the gecko's tail.</summary>
 function rings(u,v,x,y,z,s,h){
  if(h<-.62)return 0xf1dcad
  const band=cos(z*26+h*.937+sin(9*v))
  if(band>.13||scale(z*11,v*12)<.172)return 0x483125
  return band<-.62?0xecc681:0xe6a64b
 }
 const rows=croc?[
  [-1.718,-.234,.003,.004,.376],[-1.453,-.236,.031,.059,.269],[-1.136,-.249,.073,.101,.117],
  [-.78,-.201,.107,.143,.054],[-.356,-.119,.168,.184,.026],[-.027,-.011,.262,.236],[.164,.033,.229,.151]
 ]:[
  [-1.164,-.143,.005,.006,.409],[-1.044,-.176,.047,.046,.271],[-.845,-.148,.094,.095,.112],
  [-.546,-.119,.146,.139,.022],[-.266,-.112,.14,.133],[-.062,-.036,.097,.091],[.123,.02,.127,.097]
 ]
 loft(tail,croc?crocHide:rings,rows,{texture:128})
 if(croc)for(let j=0;j<14;j++){
  const u=j/14,x=.357*u*u,z=-.12*j,r=.101-.045*u
  const y=[.169,.12,.082,.025,-.019,-.062,-.091,-.122,-.154,-.169,-.183,-.197,-.199,-.218][j]
  tube(tail,0x404c32,[[x,y,z,r*.38,r],[x,y+r,z-.052,r*.194,r*.456],[x,y+r*1.47,z-.082,.002]],narrow)
 }
 return tail
}
/// <summary>Alternate diagonal legs and countersteer the tail while walking or feeding.</summary>
function lizard(api,croc){
 const {rig,joint,loft,finish,tube}=api
 const body=joint(rig),head=joint(body,0,croc?.459:.445,croc?.562:.598)
 const jaw=joint(head,0,croc?-.143:-.102,croc?0:.054)
 const torsoProfile=croc?[
  [-.865,.327,.111,.129],[-.68,.345,.277,.252],[-.407,.356,.343,.296],[-.092,.373,.372,.309],
  [.303,.402,.318,.272],[.431,.419,.271,.201],[.592,.441,.181,.118]
 ]:[
  [-.802,.203,.075,.084],[-.572,.294,.208,.159],[-.298,.313,.244,.206],[.025,.36,.251,.223],
  [.264,.396,.224,.193],[.472,.412,.149,.137],[.579,.421,.173,.131]
 ]
 const chest=loft(body,croc?crocHide:geckoHide,torsoProfile,{texture:192,sides:22})
 const legs=sides.flatMap(s=>[true,false].map(front=>reptileLeg(api,body,croc,s,front)))
 const tail=reptileTail(api,body,croc)
 let tongue
 if(croc){
  crocodileFace(api,head,jaw)
  for(let j=0;j<9;j++)for(const s of [-1,0,1]){
   const z=-.665+.122*j,x=.147*s,y=.645-.17*(z+.033)**2-.036*abs(s)
   tube(body,s?0x555b35:0x464f30,[[x,y,z-.071,.042],[x,y+.056,z-.043,.043],[x,y+.044,z+.028,.041],[x,y,z+.071,.026]],narrow)
  }
 }else tongue=geckoFace(api,head,jaw)
 /// <summary>Flick the tongue or open the jaws while basking, keeping feeding independent of idle movement.</summary>
 function pose(t,attention,stride,quiet,bite){
  const swing=t*(croc?7.39:11.67),step=sin(swing),walk=min(1.31,stride)
  const idle=(1-attention)*(quiet?0:1)*max(0,1-walk)
  const rest=idle*max(0,sin(.722*t)),flick=rest*max(0,cos(t*6))**4
  if(tongue)tongue.scale.z=.006+flick
  body.position.y=.014*abs(step)*walk
  body.rotation.y=step*walk*.098
  chest.scale.y=1+.018*sin(3*t)
  head.rotation.set(.037*bite-.11*attention-.144*rest,.321*idle*sin(1.76*t)-step*walk*.194,.029*sin(3*t))
  jaw.rotation.x=.264*bite+(croc?.226*rest:.445*flick)
  tail.rotation.y=-step*walk*.298+.201*sin(2.2*t)
  for(const {leg,shin,foot,sign} of legs){
   const roll=walk*step*sign,lift=walk*max(0,cos(swing)*sign)
   leg.rotation.y=.431*roll
   leg.position.y=(croc?.371:.289)+.087*lift
   shin.rotation.x=-.3*lift
   foot.rotation.x=.344*lift
  }
  return abs(step)*walk>.813?'step':''
 }
 return finish(head,croc?1.05:1.01,[0,-.093,croc?.922:.408],pose,croc?.203:.241)
}
/// <summary>Build the four reptiles using the same pose, mouth and height contract as other residents.</summary>
export function reptile(parent,a,rare){
 const api=anatomy(parent,a,rare)
 if(a.id===24||a.id===19)return turtle(api,a.id===24)
 return lizard(api,a.id===30)
}
