import {anatomy} from './anatomy.mjs'

const {sin,cos,abs,max,min}=Math
const ink=0x201d1c,ivory=0xfff5dd,black=0x262327
const vertical={axis:'y',sides:12,steps:2,texture:64}
const small={sides:8,steps:2}
const sides=[-1,1]
// Shoulder height, half length, ribs, depth, head height, reach, cheek, snout, ear, ear base, paw.
const frames={
 14:[.83,.71,.238,.286,1.116,.785,.221,.396,.323,.097,.076],
 17:[.72,.603,.218,.268,1.013,.663,.226,.307,.526,.147,.073],
 21:[1.11,.878,.434,.49,1.336,.996,.298,.417,.156,.092,.135],
 23:[1.017,.812,.348,.391,1.273,.921,.305,.443,.23,.123,.118],
 34:[.892,.758,.459,.467,1.227,.754,.375,.356,.222,.139,.147],
 35:[.725,.641,.218,.267,1.065,.631,.232,.265,.249,.111,.076],
 37:[.77,.66,.276,.304,1.08,.684,.252,.346,.172,.13,.094],
 45:[.56,.757,.343,.358,.743,.748,.241,.381,.124,.084,.113],
 47:[1.03,.96,.497,.532,1.249,1.031,.355,.503,.178,.109,.151]
}
// Flank, spine, belly, sock, guard hairs, iris.
const palettes={
 14:[0xc9531c,0x923311,0xffefd6,0x352323,0x7c331b,'#bb6622'],
 17:[0xe5b578,0xc98e53,0xfff3d9,0xffe8c1,0xab6d44,'#683919'],
 21:[0xeee7d6,0xfdf9eb,0xdcd5c7,0xc1b7a1,0xb9aa94,'#513220'],
 23:[0xe5e3dc,0xaab0b4,0xfffcf1,0xcbc6b9,0x77797e,'#af792c'],
 34:[0xfffae7,0xe9e4d8,0xe5decf,black,0x36343b,'#804823'],
 35:[0xdc8c40,0xb65e29,0xffedcd,ivory,0x8d421d,'#77934d'],
 37:[0xb7642d,0x332923,0xfff8ed,0xfff4e1,0x723c28,'#854626'],
 45:[0x797775,0xbab7ad,0x323034,0x27252a,0x413c3b,'#5e3d23'],
 47:[0x71422b,0x9a6441,0x482c20,0x39251f,0xdca472,'#8d542c']
}
/// <summary>Interpolate packed sRGB pigments when baking fur patterns.</summary>
function blend(a,b,t){
 if(t<=0)return a
 if(t>=1)return b
 const p=1-t
 return ((a>>16)*p+(b>>16)*t)<<16|((a>>8&255)*p+(b>>8&255)*t)<<8|((a&255)*p+(b&255)*t)|0
}
/// <summary>Ease grooming and listening motions into and out of the resting pose.</summary>
function ramp(x){
 x=max(0,min(1,x))
 return x*x*(3-2*x)
}
/// <summary>Build digitigrade canids and cats, plantigrade bears and a low, digging badger.</summary>
export function carnivore(parent,a,rare){
 const {rig,joint,loft,tube,oval,eye,finish}=anatomy(parent,a,rare)
 const fox=a.id===14,fennec=a.id===17,polar=a.id===21,wolf=a.id===23,panda=a.id===34
 const kitten=a.id===35,puppy=a.id===37,badger=a.id===45
 const grizzly=a.id===47,bear=polar||panda||grizzly,stout=bear||badger
 const [shoulder,length,width,depth,headY,headZ,w,muzzle,earH,earW,paw]=frames[a.id]
 const [coat,back,cream,sock,shading,iris]=palettes[a.id]
 const body=joint(rig,0,shoulder,0),chest=joint(body)
 const tail=joint(body,0,.105*depth,-length*.958)
 const base=.446*length,neck=joint(body,0,0,base)
 const head=joint(neck,0,headY-shoulder,headZ-base)
 const legs=[],ears=[]
 const scale=polar?1.218:grizzly?1.157:badger?1.131:1
 rig.scale.setScalar(scale)
 /// <summary>Draw a black shoulder band, a grizzled cape, a tricolor saddle or tabby mackerel bars.</summary>
 function flanks(u,v,x,y,z,s,h){
  const along=z/length
  const ripple=.03*sin(29*along+4*h)+.021*cos(23*h-9*along)
  const rise=h+ripple
  if(panda&&along>.19+rise*.132)return black
  if(puppy&&rise>-.21+.63*along**2&&along<.48)return back
  let c=blend(coat,back,rise*.91)
  if(kitten){
   const stripe=cos(27*along+.97*sin(6*along)+1.72*h+sin(8*h+4*along)*.49)
   c=blend(c,shading,(stripe-.55+.21*rise)*5*max(0,min(1,1.64*rise+.77)))
  }
  if(badger)c=blend(c,shading,.29*sin(173*s+5*z)+.11*cos(97*s+17*z))
  if(grizzly){
   const grizzle=.12*sin(174*s+13*along+3*cos(74*h+17*along))+.09*cos(87*h+58*along)
   c=blend(c,shading,(grizzle+.22)*max(0,rise+.34)*max(0,1-abs(along-.48)))
  }
  if(wolf)c=blend(c,shading,.24*max(0,cos(16*s+6*along))*rise)
  return blend(c,cream,(-rise-(badger?.16:.58)+.24*along)*4)
 }
 const tuck=stout?.015:wolf?.093:.17
 loft(chest,flanks,[
  [-1.09,-.045,.06,.105],[-1,-.014,.61,.59],[-.78,.035,.94,.902],[-.54,.069,.903,.866],
  [-.24,tuck,.812,.84-tuck],[.17,grizzly?.074:-.012,.95,grizzly?1.126:.966],[.45,grizzly?.094:.01,1,grizzly?1.22:1.119],
  [.688,grizzly?.076:.055,.88,grizzly?1.085:.977],
  [.86,.044,.59,.666],[.951,.085,.111,.177]
 ].map(([z,y,x,r])=>[z*length,y*depth,x*width,r*depth]),{texture:192})
 /// <summary>Carry light belly fur up under the jaw to form the throat bib.</summary>
 function bib(u,v,x,y,z,s,h){
  if(panda)return u<.46?black:coat
  if(badger)return blend(black,back,2*h+.5)
  return blend(coat,cream,(-h+(puppy?.02:-.47)+.05*sin(z*26))*4)
 }
 const reach=headZ-base,rise=headY-shoulder,ruff=wolf?1.32:polar?.89:1
 loft(neck,bib,[
  [-.131,-.04,.55*width,.54*depth],[0,0,.903*width,.977*depth],
  [reach*.35,.44*rise,.84*width*ruff,.857*depth*ruff],[reach*.68,.765*rise,1.035*w,.98*w],
  [reach,.94*rise,.782*w,.792*w],[reach+.41*w,rise,.42*w,.45*w]
 ])
 /// <summary>Place eye masks and cheek markings directly on the cheekbones, from brow to snout.</summary>
 function face(u,v,x,y,z,s,h){
  const side=abs(s),q=z/w,b=y/w
  if(panda){
   const dx=abs(x)/w-.743-.351*(.126-b),dy=b-.043
   return blend(coat,ink,min((1-(dx/.286)**2-(dy/.432)**2-((q-.546)/.632)**2)*4,(q+.08)*7))
  }
  if(badger){
   const stripe=abs(h-.29+.227*q)
   return blend(ivory,black,(.476-.08*q-stripe)*14)
  }
  if(grizzly){
   const mask=blend(coat,cream,(side-.48-b*.42)*1.33)
   return blend(mask,0xc79061,(q-.57+.16*h+.075*cos(s*11))*3.37)
  }
  if(puppy&&(side<.16+max(0,q-.236)*.203||q>1.013+.28*h))return ivory
  let c=blend(coat,back,(h-.54)*.94)
  if(kitten&&q>.213){
   const bars=cos(19*s+2.4*h)
   if(h>.42&&bars>.61)return shading
   if(q<.67&&side>.8&&cos(b*22-q*4)>.47)return shading
  }
  if(fox||fennec||wolf){
   const rim=.021+.12*cos(q*4.79)
   if(q>.5&&q<1.17&&abs(b-.136+.592*(q-.5))<.076)return blend(c,shading,.78)
   c=blend(c,cream,(-b-.264+rim+.119*side)*15)
   const brow=1-((q-.485)/.236)**2-((b-.379+.185*(q-.485))/.136)**2
   c=blend(c,cream,max(0,brow)*.54)
  }
  return blend(c,cream,(-b-.39+.14*max(0,q))*8)
 }
 const noseWidth=kitten?.26:panda?.406:bear||puppy||wolf?.433:.323
 const stop=.56*w
 loft(head,face,[
  [-1.256*w,.018*w,.106*w,.213*w],[-1.039*w,.063*w,.625*w,.74*w],
  [-.575*w,.052*w,.9*w,.959*w],[-.076*w,0,w,.943*w],
  [.271*w,-.011*w,.923*w,.86*w],[stop,-.045*w,.748*w,.674*w],
  [stop+.3*(muzzle-stop),-.171*w,.56*w,.477*w],
  [stop+.74*(muzzle-stop),-.241*w,(noseWidth+.114)*w,.321*w],
  [muzzle,-.263*w,noseWidth*w,.239*w],[muzzle+.075*w,-.244*w,.147*w,.137*w]
 ],{texture:192,sides:22})
 const jaw=joint(head,0,-.496*w,.28*w)
 const chin=muzzle-.28*w
 loft(jaw,grizzly?0x9b6848:polar||puppy||kitten||panda||badger?ivory:cream,[
  [0,0,.549*w,.229*w],[chin*.53,-.048*w,.44*w,.19*w],
  [chin*.878,-.094*w,noseWidth*w,.145*w],[chin,-.074*w,.128*w,.058*w]
 ],{sides:10})
 if(puppy)loft(jaw,0xb76768,[
  [.078,.022,.034,.017],[.166,.028,.049,.016],[.244,.018,.047,.014],[.279,-.016,.023,.008]
 ],small)
 const nose=kitten?0x974c40:ink
 loft(head,nose,[
  [muzzle-.094*w,-.207*w,noseWidth*.84*w,.19*w],[muzzle+.055*w,-.182*w,noseWidth*w,.19*w],
  [muzzle+.146*w,-.211*w,noseWidth*.746*w,.13*w],[muzzle+.183*w,-.218*w,noseWidth*.41*w,.066*w]
 ],{sides:12})
 for(const side of sides){
  eye(head,side,.737*w,.114*w,stop,w*(kitten?.209:fennec?.19:polar?.124:.148),iris,kitten?.566:.902)
  oval(head,0x100f10,side*.61*noseWidth*w,-.198*w,muzzle+.129*w,noseWidth*w*.244,.066*w,.047*w)
  tube(head,0x482d24,[
   [side*.486*w,-.484*w,stop+.46*(muzzle-stop),.003],
   [side*(noseWidth+.05)*w,-.506*w,stop+.808*(muzzle-stop),.008],
   [side*.113*w,-.493*w,muzzle+.021*w,.004]
  ],small)
  if(kitten)oval(head,0xffeed3,side*w*.267,-.346*w,muzzle-.101*w,.053,.039,.049)
  if(kitten||fox||fennec||wolf)for(let k=-1;k<=1;k++){
   tube(head,0xe7d4b9,[
    [side*.425*w,(-.313+k*.067)*w,muzzle-.238*w,.0034],
    [side*.795*w,(-.325+k*.163)*w,muzzle-.218*w,.0026],
    [side*1.23*w,(-.439+k*.25)*w,muzzle-.346*w,.0006]
   ],{sides:5,steps:2})
  }
  const ear=joint(head,side*w*(puppy?.834:.617),(puppy?.47:.561)*w,-.271*w)
  ears.push({ear,side})
  if(puppy){
   loft(ear,shading,[
    [-.442,-.033,.019,.031,side*.109],[-.378,-.024,.061,.104,side*.132],[-.21,0,.046,.123,side*.084],
    [-.06,0,.071,.126,side*.039],[.052,-.015,.061,.082],[.082,-.02,.01,.01]
   ],vertical)
  }else{
   const rim=fox||badger?black:coat,lining=grizzly?cream:bear||badger?shading:0xa86d58
   /// <summary>Fold a pale rim around the shaded inner face of each ear.</summary>
   function earFur(u,v,x,y,z,s,h){
    if(panda)return h<.625?black:shading
    if(h<.5||u>.875)return badger&&u>.693?ivory:rim
    return blend(fox?0xf2c8a4:coat,lining,(h-.617)*3)
   }
   const round=bear||badger
   loft(ear,earFur,[
    [-.19,0,.78,.6],[.12,0,1,.627],[.39,-.019,.974,.48],[.69,-.034,round?.838:.605,.341],
    [.92,-.036,round?.581:.217,.186],[1,-.032,.034,.046]
   ].map(([y,z,x,d])=>[y*earH,z,earW*x,earW*d]),vertical)
  }
 }
 /// <summary>Change from shoulder fur to stockings and the shorter hairs on the paw.</summary>
 function stocking(u,v,x,y,z,s,h){
  if(grizzly)return blend(sock,coat,u*.87)
  if(panda||badger)return sock
  if(fox)return blend(ink,coat,(u-.235-.041*sin(h*8))*7)
  if(fennec||wolf||polar)return blend(coat,cream,.421*u)
  if(puppy)return blend(ivory,coat,(u-.182+.02*sin(s*15))*11)
  if(kitten&&u<.31)return blend(ivory,coat,(u-.198+.02*sin(s*14))*8)
  if(kitten&&u<.67&&cos(31*u+h)>.235)return shading
  return blend(cream,coat,u+.155+(h+.08)*.22)
 }
 /// <summary>Give forelegs a back-set elbow and hind legs a strong thigh, a high hock and a narrow pastern.</summary>
 function limb(side,front){
  const x=side*width*(stout?.6:.654)
  const z=length*(front?.55:-.613)
  const upper=joint(body,x,0,z),jointH=shoulder*(front?.465:.515)
  const knee=front?-.046*length:(stout?.068:.118)*length
  const lower=joint(upper,0,-jointH,knee)
  const legH=shoulder-jointH
  const foot=joint(lower,0,-legH+paw*.83,-knee)
  const thick=width*(stout?.541:front?.462:.55)
  const top=front?.546:.497
  loft(upper,stocking,[
   [-jointH-.476*paw,knee,paw*.471,paw*.467],[-jointH,knee,paw*.943,paw*1.07],
   [-.551*jointH,.75*knee,thick*.867,thick*(front?1.154:1.59)],
   [-.119*depth,0,thick,thick*(front?1.26:1.531)],
   [.271*depth,-knee*.35,thick*.853,thick*1.16],[top*depth,-.27*knee,.36*thick,.681*thick],
   [(top+.08)*depth,0,.09*thick,.101*thick]
  ],vertical)
  const ankle=front?0:(stout?-.045:-.091)*length
  const slim=stout?1:.789
  const boot=fox?ink:panda||badger||grizzly?sock:puppy||kitten?ivory:coat
  /// <summary>Blend small variations in coat color into the short hair above each cuff.</summary>
  function cuff(u,v,x,y,z,s,h){
   if(fox||panda||badger||puppy||kitten)return boot
   return blend(boot,cream,u*.106)
  }
  loft(lower,cuff,[
   [-legH+.39*paw,-knee,.71*paw,.818*paw],[-legH+.953*paw,-knee-.012,.799*paw,.871*paw],
   [-legH*(stout?.618:.533),-knee+ankle,.906*paw*slim,paw*slim],
   [-legH*.368,-knee*.63+ankle*.746,.839*paw,.957*paw],
   [-legH*.13,-knee*.131,paw*.896,paw*1.023],[0,0,paw*.878,paw*.965],[.448*paw,0,.682*paw,.684*paw]
  ],vertical)
  loft(foot,boot,[
   [-1.073*paw,-.156*paw,.421*paw,.393*paw],[-.28*paw,-.102*paw,paw,.736*paw],
   [.514*paw,-.191*paw,1.018*paw,.624*paw],[1.09*paw,-.31*paw,.839*paw,.437*paw],
   [1.37*paw,-.27*paw,.531*paw,.234*paw]
  ],small)
  for(let j=-1;j<=1;j++){
   const tip=(1.423-.185*abs(j))*paw
   oval(foot,boot,j*.559*paw,-.418*paw,tip,paw*.436,paw*.408,paw*.518)
   if(stout)tube(foot,grizzly?0xd4b484:badger?0xb6a18a:ink,[
    [j*.559*paw,-.39*paw,tip+.222*paw,.018],
    [j*.59*paw,-.31*paw,tip+.552*paw,.014],
    [j*.61*paw,-.556*paw,tip+((badger||grizzly)&&front?1.009:.74)*paw,.002]
   ],{sides:6,steps:2})
  }
  legs.push({upper,lower,foot,side,front})
 }
 for(const s of sides){limb(s,true);limb(s,false)}
 /// <summary>Draw a ringed tabby tail, a white fox brush or the darker tips of a desert fox and a wolf.</summary>
 function brush(u,v,x,y,z,s,h){
  if(kitten)return u>.933||cos(51*u+.231*h)>.428?shading:coat
  if(fox)return blend(coat,ivory,(u-.72+.031*sin(s*7))*17)
  if(fennec||wolf)return blend(coat,fennec?ink:shading,(u-.765)*10)
  return puppy&&u>.725?ivory:coat
 }
 if(kitten||puppy){
  tube(tail,brush,[
   [0,0,.091,.079],[0,.094,-.144,.073],[-.035,.357,-.281,.065],
   [-.082,.66,-.271,.059],[-.071,.78,-.189,.05],[.004,.807,-.073,.039],[.05,.77,-.06,.012]
  ],{texture:128,sides:12})
  if(puppy)tail.scale.setScalar(.76)
 }else if(stout){
  tube(tail,badger?0xbab9ad:cream,[
   [0,0,.064,.079],[0,-.04,-.076,.099],[0,-.126,badger?-.227:-.152,.075],[0,-.191,badger?-.315:-.171,.026]
  ])
 }else if(wolf){
  // A relaxed wolf carries its heavy brush down by the hocks.
  tube(tail,brush,[
   [0,0,.081,.102],[0,-.049,-.108,.143],[.036,-.266,-.28,.154],
   [.077,-.493,-.374,.145],[.135,-.668,-.523,.123],
   [.17,-.73,-.665,.062],[.182,-.725,-.739,.004]
  ],{sides:14,steps:3})
 }else{
  tube(tail,brush,[
   [0,0,.092,.07],[0,-.04,-.052,.104],[.021,-.217,-.262,.138,.171],
   [.124,-.358,-.52,.161,.211],[.229,-.414,-.721,.145,.171],
   [.364,-.393,-.949,.101,.127],[.396,-.338,-1.09,.048,.06],[.402,-.296,-1.141,.006]
  ],{sides:14,steps:3})
  if(fennec)tail.scale.setScalar(.79)
 }
 const bamboo=joint(head,0,-.534*w,muzzle)
 if(panda){
  tube(bamboo,0x75823c,[[-.561,.103,.01,.024],[0,0,0,.033],[.482,-.188,.026,.023]])
  for(let j=0;j<4;j++){
   const x=-.518+.07*j
   tube(bamboo,j%2?0x9da541:0x617931,[[x,.091,.01,.009],[x-.042,.196,.04,.035,.015],[x+.028,.31,.014,.001]])
  }
 }
 const height=scale*max(headY+max(w,earH+.55*w),shoulder+(grizzly?.727:kitten?.863:puppy?.673:0))
 /// <summary>Fade out the idle routine before approaching, then plant feet, sniff, groom, gnaw or dig.</summary>
 function pose(t,attention=0,stride=0,quiet=false,bite=0,dig=0){
  if(!badger)dig=0
  const clock=t%8.54
  const free=quiet?0:max(0,1-attention)*max(0,1-stride)*(1-bite)
  const work=free*ramp((clock-.43)*1.61)*ramp((4.39-clock)*1.51)
  const listen=free*ramp(clock-4.67)*ramp(8.41-clock)
  if(grizzly)stride=min(1,stride)
  const phase=t*(bear?7.4:badger?11.6:10.7)
  const step=sin(phase)*stride
  const sniff=fox||polar||badger||grizzly?work:0
  const alert=fennec||wolf?work:0
  const groom=kitten?work:0,bow=puppy?work:0
  const nibble=panda?work:0,chew=.5+.5*sin(t*14.33)
  const down=badger?.526:grizzly?.814:polar?.971:1.074
  const rock=.384*bow
  body.position.y=shoulder+(grizzly?-.087*step*step:.044*abs(step))-.082*bow
  body.rotation.set(rock,0,.037*step)
  chest.scale.y=1+.023*sin(3.19*t)
  neck.rotation.x=down*sniff+.58*groom+.171*nibble-.041*attention+.09*bite
  head.rotation.set(
   .032*sin(t*2.79)+sniff*(.177*chew-.13)+.232*groom+.127*nibble*chew-.102*attention+.203*bite-.29*bow+.131*dig,
   (.38*listen+.767*alert+.226*sniff)*sin(t*1.848)-.393*groom,
   (.04+.181*alert)*cos(t*2.241)+.136*groom
  )
  jaw.rotation.x=.41*bite+.329*nibble*chew+.268*bow+.29*groom*chew
  bamboo.scale.setScalar(max(.001,min(1,nibble*1.2)))
  bamboo.rotation.z=.093*chew
  tail.rotation.y=.243*sin(t*1.915)+.188*step
  tail.rotation.x=.081*cos(t*2.115)+.146*abs(step)
  tail.rotation.z=kitten?.359*sin(t*1.89):bow*.76*sin(t*11.3)
  for(const {ear,side} of ears){
   const twitch=max(0,cos(t*2.2+side))**31
   ear.rotation.set(.05*sin(3.7*t+side)+.163*twitch,side*(.136+.211*alert+.2*twitch),
    -side*((fennec?.534:bear?.637:puppy?-.064:.304)+.176*sniff+.11*twitch-.086*attention))
  }
  for(const {upper,lower,foot,side,front} of legs){
   const sign=side*(front?1:-1)
   const lift=max(0,cos(phase)*sign)*stride
   const groomPaw=front&&side<0?groom:0
   const excavate=front?dig+(grizzly&&side===1?.42*sniff:0):0
   const reach=excavate*(.817+.641*side*sin(16*t))
   const flex=excavate*(.131+.447*side*cos(16*t))
   // The legs point down, so negative pitch swings a lifted paw toward the nose (+Z).
   upper.rotation.x=-step*sign*.437+lift*(front?.265:-.497)-.716*groomPaw-reach-rock*(front?3.064:1)
   lower.rotation.x=lift*(front?-.85:.85)-.934*groomPaw-flex
   foot.rotation.x=-upper.rotation.x-lower.rotation.x-.422*groomPaw-.161*excavate-rock
   upper.position.y=.092*lift+.152*groomPaw+(front?.136:0)*bow+.047*excavate*side*sin(16*t)
  }
  if(abs(step)>.86)return 'step'
  if(sniff>.773&&chew>.882)return 'sniff'
  if(nibble>.829&&chew>.899)return 'gnaw'
  return ''
 }
 return finish(head,height,[0,-.507*w,muzzle],pose,.972*w)
}
