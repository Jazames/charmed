import {anatomy} from './anatomy.mjs'

const {sin,cos,abs,max,min,PI}=Math
const sides=[-1,1],thin={sides:6,steps:1},vertical={axis:'y'},pelage={axis:'y',texture:192}
const umber='#32231e',charcoal='#262222',ivory='#f4e6ce'
// Back, mid-coat, flanks, underside, ear lining, toes, iris.
const coats={
 0:['#763621','#ac4d22','#cd6b2d','#f6e6c8','#74341e','#733117','#482413'],
 3:['#703e29','#a86638','#ce8649','#f6e2bd','#82432a','#a96536','#3c2319'],
 4:['#72604a','#967958','#b69a70','#f4ead4','#cc9077','#a18662','#4e301b'],
 10:['#352721','#543929','#704d36','#d8bc93','#392a22','#443026','#392117'],
 11:['#4c3023','#75452a','#955d36','#bf9167','#44291e','#493129','#392518'],
 15:['#4c4a45','#807971','#a29a88','#e8decd','#48403b','#352f2d','#54301c'],
 33:['#493224','#836343','#af9166','#d4bd96','#846453','#78543d','#38231b'],
 38:['#9f9dac','#c5c8d4','#e1e1ea','#fff8ef','#d59b9c','#c0b9bf','#605684']
}
/// <summary>Vary the nap along the boundary between two coat markings.</summary>
function edge(x,z){return .017*sin(39*x+15*z)+.009*sin(x*67-z*38)}
/// <summary>Paint the back, the five chipmunk stripes, and the pale throat and belly on a rearing torso.</summary>
function uprightCoat(id,colors){
 const [dark,main,light,bib]=colors
 return (u,v,x,y,z,s,h)=>{
  const line=h+edge(x,y),across=abs(s)
  if(id===3&&line<0&&y>.25&&y<1.14){
   const d=across+.027*sin(y*6)
   if(d<.094||abs(d-.46)<.086||abs(d-.82)<.059)return umber
   if(d<.34||d>.56&&d<.737)return '#fbe5b9'
  }
  if(id===15&&line<.34&&sin(194*x+23*y+5*sin(109*z))>.923)return dark
  if(line>(id===10?.57:id===11?.68:.45)+.12*sin(y*7))return bib
  if(line>.18)return light
  return line<-.976+.058*sin(64*x+14*z+2*sin(112*y))?dark:main
 }
}
/// <summary>Shape a tapered nape above a wide pelvis. A river otter stands straighter than a beaver.</summary>
function uprightBody(model,id,body,colors){
 const {loft}=model
 const squirrel=id===0||id===3,otter=id===10,beaver=id===11
 const wide=beaver?.459:id===15?.369:otter?.329:.293
 const neck=beaver?.3:otter?.229:.202
 const depth=beaver?.561:id===15?.452:otter?.354:.342
 const top=beaver?1.05:otter?1.32:squirrel?1.17:1.1
 loft(body,uprightCoat(id,colors),[
  [.058,-.18,.124,.13],[.128,-.173,wide*.82,depth*.78],[.336,-.146,wide,depth],
  [.529,-.076,wide*.94,depth*.967],[top*.67,.021,wide*.841,depth*.825],
  [top*.836,.096,neck*1.12,depth*.704],[top,.196,neck,depth*.53],[top+.089,.25,.087,.134]
 ],pelage)
}
/// <summary>Trace an arched rabbit back or a low hedgehog mantle, falling away towards the nose.</summary>
function lowBody(model,id,body,colors){
 const {loft,tube}=model
 const [dark,main,light,bib]=colors
 if(id===33){
  const arch=[[-.836,.374,.024,.062],[-.726,.421,.288,.279],[-.51,.469,.459,.398],
   [-.172,.49,.509,.454],[.118,.472,.45,.404],[.35,.464,.33,.302],[.54,.446,.192,.184],[.623,.423,.07,.077]]
  loft(body,(u,v,x,y,z,s,h)=>{
   if(h<-.48)return bib
   if(h<-.28)return light
   return sin(137*x+32*z+6*sin(99*y+16*x))>.46?main:dark
  },arch,{texture:192})
  // Stagger the quills along the dorsal ridge. Only the tips project out of the undercoat.
  for(let i=0;i<11;i++){
   const p=1+4.43*i/10,k=Math.floor(p),f=p-k
   const [z,y,w,h]=arch[k].map((v,j)=>v*(1-f)+arch[k+1][j]*f)
   for(let j=-7;j<=7;j++){
    const a=(j+(i%2)*.43)*.235,s=sin(a),c=cos(a)
    const x0=s*w*.82,y0=y+c*h*.82
    const length=.074+.041*sin(i*7.8+j*6.81)**2
    const reach=w+length*.8,rise=h+length
    tube(body,(i+j)%3===0?'#d2b48a':(j*3+i)%4===0?'#55382a':'#966d44',
     [[x0,y0,z,.047],[s*w,y+c*h,z-.047,.034],[s*reach,y+c*rise,z-.127,.002]],{sides:4,steps:1})
   }
  }
  return
 }
 loft(body,(u,v,x,y,z,s,h)=>{
  const line=h+edge(x,z)
  if(line<-.49||line<-.04&&z>.347)return bib
  if(line<.02)return light
  return line>.75?dark:main
 },[[-.77,.528,.07,.11],[-.672,.527,.304,.357],[-.394,.56,.385,.457],[-.11,.588,.352,.414],
  [.143,.602,.302,.363],[.336,.691,.257,.312],[.457,.862,.212,.26],[.517,.98,.144,.119]],{texture:144})
}
/// <summary>Make each tail from its own continuous centreline, from the squirrel's plume to a scaled beaver paddle.</summary>
function tailFor(model,id,body,colors){
 const {joint,tube,loft}=model,[dark,main,light,bib]=colors
 const tail=joint(body,0,id===33?.316:id===4||id===38?.544:.28,id===4||id===38?-.629:id===11?-.46:-.364)
 if(id===0){
  tube(tail,(u,v,x,y,z,s,h)=>{
   const grain=sin(94*v*PI+6*sin(u*11+sin(v*83))+3*sin(19*u+31*v))
   if(u>.958+.013*grain||h<-.92&&grain>.63)return '#dea872'
   if(h+.157*grain<-.58)return '#c87338'
   return grain>.714?'#c55c24':h+.153*grain>.72?'#893a1e':main
  },[[0,.023,0,.074],[0,-.095,-.27,.113,.136],[.02,-.011,-.514,.12,.18],
   [.08,.316,-.686,.142,.228],[.198,.803,-.674,.214,.285],[.337,1.204,-.473,.215,.282],
   [.438,1.39,-.212,.177,.227],[.466,1.376,.024,.123,.141],[.419,1.28,.169,.016,.022]],{texture:144,sides:18,steps:3})
  // Tufts sweep in the direction of hair growth, breaking the silhouette of the brush.
  for(const side of sides)for(let j=0;j<8;j++){
   const u=j/9
   const x=.08+u*.318,y=.313+u*1.055,z=-.683+.475*u**2
   tube(tail,j%2?main:'#bd5922',[[x+side*.087,y-.15,z,.047],[x+side*.176,y,z,.057],[x+side*.205,y+.182-.12*u*u,z+.192*u,.004]],thin)
  }
 }else if(id===3){
  tube(tail,(u,v,x,y,z,s,h)=>u>.927?bib:abs(h)>.66?dark:light,
   [[0,.059,0,.058],[.035,-.13,-.346,.078],[.197,-.104,-.548,.091],[.408,.078,-.566,.127],
    [.537,.345,-.475,.151],[.582,.624,-.312,.12],[.527,.783,-.127,.071],[.461,.798,-.033,.012]])
 }else if(id===11){
  loft(tail,(u,v,x,y,z)=>{
   const row=Math.floor(z*24),gx=x*19+.5*(row&1),gy=z*24
   if(abs(gx-Math.round(gx))>.436||abs(gy-Math.round(gy))>.403)return '#211b18'
   return sin(row*17+Math.round(gx)*133)>.36?'#4a3630':'#3a2c28'
  },[[-.971,-.21,.019,.01],[-.895,-.203,.135,.037],[-.688,-.195,.244,.062],[-.465,-.177,.226,.071],
   [-.236,-.13,.159,.078],[.07,.04,.127,.096]],{texture:192})
 }else if(id===15){
  tube(tail,(u,v)=>u>.847||cos(10*PI*u+.093*sin(v*PI*8))>-.14?'#302c28':'#b7ad9d',
   [[0,.024,0,.071],[.062,-.061,-.342,.137],[.285,-.089,-.593,.174],[.653,-.097,-.681,.158],
    [.94,-.121,-.534,.138],[1.07,-.13,-.285,.094],[1.041,-.085,-.134,.017]],{sides:16,texture:112})
 }else if(id===10){
  tube(tail,main,[[0,.085,0,.209],[.015,-.071,-.308,.164],[.148,-.165,-.609,.1],
   [.487,-.192,-.88,.069],[.847,-.192,-.868,.046],[1.094,-.203,-.761,.008]],{sides:13})
 }else if(id!==33){
  loft(tail,(u,v,x,y,z,s,h)=>h>.52&&u>.56?light:bib,
   [[-.334,.216,.018,.029],[-.262,.108,.13,.14],[-.116,.017,.17,.173],[.051,0,.058,.084]])
 }
 return tail
}
/// <summary>Map the cheek, eye line, and dorsal blaze onto the curved skull rather than layering patches on it.</summary>
function faceCoat(id,colors){
 const [dark,main,light,bib]=colors
 return (u,v,x,y,z,s,h)=>{
  const d=abs(x),line=y+edge(x,z)*.53
  if(id===15){
   const band=line+.15*(z-.118)
   if(z>-.172&&band>-.057&&band<.111&&d>.07-.23*z&&z<.253)return '#211e1d'
   if(band>.107&&band<.166&&z>-.13&&d>.07||line<.027&&z>.197)return '#f8f3de'
   if(d<.066&&z>.12)return '#49433c'
  }
  if(id===3&&z<.276){
   if(line>.091&&line<.146||line<-.016&&line>-.059)return bib
   if(abs(line-.032)<.054||abs(line+.084)<.026)return '#472b22'
  }
  if(id===38&&z>0&&d<.08&&line>.049){
   const radius=x*x+(line-.135)**2
   if(radius<.0036&&(x-.026)**2+(line-.149)**2>.0025)return '#ebba56'
  }
  if(id===33&&z<.23&&line<.071&&line>-.065)return '#513c32'
  if(id===4&&d>.145&&line>.086&&line<.13&&z>-.085)return '#d3b88c'
  if(id===0&&d>.13&&((line-.041)/.056)**2+((z-.146)/.068)**2<1)return '#d48a4d'
  if(line<(id===10?-.013:id===11?-.089:-.082)&&z>.003||z>.233&&line<-.024)return bib
  if(h<-.44||line<-.046)return light
  return h>.903+.029*sin(93*x+22*z)?dark:main
 }
}
/// <summary>Give each animal a distinct skull width, nasal bridge and mandible, with the eyes set into its sides.</summary>
function face(model,id,body,colors){
 const {loft,joint,eye,oval,tube}=model
 const [dark,main,light,bib,lining,,iris]=colors
 const rabbit=id===4||id===38,short=id===10||id===11,hedgehog=id===33
 const width=id===11?.321:id===15?.302:short?.276:hedgehog?.23:rabbit?.268:.236
 const dome=rabbit?.27:id===0||id===3?.224:id===11?.232:id===15?.239:.197
 const reach=hedgehog?.467:id===15?.43:short?.363:rabbit?.39:.358
 const snout=id===11?.168:short?.154:hedgehog?.061:rabbit?.137:.097
 const head=joint(body)
 loft(head,faceCoat(id,colors),[[-.254,.013,.063,.081],[-.17,.016,width*.834,dome*.881],
  [-.041,.018,width,dome],[.115,.003,width*.896,dome*.89],[.19,-.025,width*.713,dome*.659],
  [reach*.724,-.051,snout*1.11,hedgehog?.097:.113],[reach*.934,-.079,snout*.891,.079],
  [reach,-.074,snout*.413,.047]],{texture:192,sides:22})
 const jaw=joint(head,0,-.125,.155)
 const lip=reach-.158
 loft(jaw,(u,v,x,y,z,s,h)=>h>.859&&u>.416?umber:bib,
  [[-.054,.016,width*.47,.039],[lip*.24,-.027,snout,.049],[lip*.82,-.033,snout*.708,.043],[lip,-.018,snout*.222,.018]],
  {sides:10,steps:2,texture:48})
 const noseWidth=id===11?.093:id===10?.09:hedgehog?.054:.055
 const noseHeight=hedgehog?-.081:-.053
 loft(head,rabbit?'#906457':charcoal,[[-.045,.018,noseWidth*.155,.006],[-.014,.013,noseWidth*.848,.029],
  [.018,0,noseWidth,.035],[.036,-.014,noseWidth*.29,.02]],{axis:'y',steps:2,sides:10}).position.set(0,noseHeight,reach)
 const ears=[]
 for(const side of sides){
  const radius=hedgehog?.04:id===11?.041:id===15?.047:id===10?.042:.054
  eye(head,side,width*.79,.041,.146,radius,iris,id===15?.824:rabbit?1.15:1.0)
  const ear=joint(head,side*width*(short?.86:.64),short?.081:dome*.685,-.093)
  ears.push(ear)
  const tall=short?.117:rabbit?.684:id===0?.264:id===15?.214:.167
  const span=short?.064:rabbit?.103:id===15?.104:.074
  loft(ear,(u,v,x,y,z,s,h)=>{
   if(id===4&&u>.826||id===38&&u>.91||short&&u>.78)return dark
   if(h>.32&&u>.111&&u<.875)return h>.692?lining:light
   if(id===15&&u>.71)return ivory
   return id===15?charcoal:main
  },[[0,0,span*.541,.041],[tall*.233,-.009,span*.898,.052],
   [tall*.593,-.026,span,.043],[tall*.872,-.043,span*(id===0?.44:.696),.028],
   [tall,-.056,.008,.008]],{axis:'y',texture:64,sides:12,steps:2})
  if(id===0)for(let i=-1;i<=1;i++){
   tube(ear,dark,[[i*.019,.194,-.032,.013],[i*.031,.303-.019*abs(i),-.081,.001]],thin)
  }
  // Thin whiskers fan toward the cheek and away from the muzzle.
  const count=short?6:4
  for(let i=0;i<count;i++){
   const k=i/(count-1)
   const z=reach*(.889-.12*k),y=-.073-.051*k
   const end=short?.382:rabbit?.362:.292
   tube(head,i%2||id===10?'#e4ceac':'#66584c',[[side*snout*.72,y,z,.005],
    [side*snout*1.4,y+.054-.09*k,z+.054*k,.0036],[side*end,y+.118-.211*k,z-.063+.092*k,.0009]],thin)
  }
  if(id===11){
   loft(head,'#d88a38',[[-.212,.328,.028,.012,side*.032],[-.148,.316,.031,.019,side*.032],
    [-.114,.306,.031,.022,side*.032]],{axis:'y',sides:7,steps:1})
  }
  oval(head,'#201c19',side*noseWidth*.55,noseHeight+.006,reach+.025,.009,.007,.005)
 }
 return {head,ears,jaw,dome,reach}
}
/// <summary>Fold the hind legs under the haunch and fan the toes over the ground.</summary>
function legs(model,id,body,colors){
 const {joint,loft,tube}=model
 const [dark,main,light,bib,,toe]=colors
 const rabbit=id===4||id===38,hedgehog=id===33,big=id===11||id===15
 const feet=[]
 for(const side of sides){
  const hipX=hedgehog?.28:big?.287:rabbit?.246:.206
  const foot=joint(body,side*hipX,0,rabbit||hedgehog?-.404:-.183)
  feet.push(foot)
  const width=hedgehog?.081:big?.193:rabbit?.176:.142
  const tall=rabbit?.77:hedgehog?.298:big?.619:.552
  loft(foot,(u,v,x,y,z,s,h)=>h<-.61?dark:h>.683?light:main,[
   [.054,-.064,width*.36,.099],[.141,.018,width*.66,rabbit?.24:.151],
   [tall*.463,.049,width*.943,rabbit?.294:.217],[tall*.673,.023,width,rabbit?.31:.219],
   [tall*.87,-.022,width*.82,.193],[tall,-.037,width*.22,.114]],{axis:'y',texture:64,sides:13})
  const tip=rabbit?.437:hedgehog?.228:.389
  loft(foot,toe,[[-.198,.081,.057,.038],[-.09,.092,.097,.084],
   [tip*.468,.059,.086,.053],[tip*.858,.051,.118,.047],[tip,.044,.076,.027]],{sides:10,steps:2})
  for(let j=-1;j<=1;j++){
   tube(foot,rabbit?bib:toe,[[j*.046,.048,tip*.89,.032],[j*.067,.037,tip+.056-.026*abs(j),.027],
    [j*.072,.028,tip+.084-.03*abs(j),.008]],thin)
  }
  if(hedgehog||rabbit){
   const leg=joint(body,side*(rabbit?.169:.176),0,.304)
   feet.push(leg)
   const fur=hedgehog?toe:light
   tube(leg,fur,[[-side*.094,rabbit?.72:.429,-.099,.066],[0,rabbit?.48:.215,-.029,rabbit?.104:.073],
    [0,.21,.036,.062],[0,.073,.081,.056],[0,.051,.145,.064,.042]],{sides:10})
   for(let j=-1;j<=1;j++){
    tube(leg,rabbit?bib:toe,[[j*.034,.057,.12,.03],[j*.049,.034,.189,.032],[j*.05,.028,.241-.024*abs(j),.011]],thin)
   }
  }
 }
 return feet
}
/// <summary>Curve the forearms towards a shared grip. Both hands follow the same acorn, pebble, twig or berry.</summary>
function handsFor(model,id,body,colors,headHeight,noseZ){
 const {joint,tube,loft,oval}=model
 const [dark,main,,,,toe]=colors
 const stocky=id===11||id===15
 const shoulderY=headHeight-.358,elbowX=stocky?.307:.23,baseZ=id===11?.262:stocky?.187:.162
 const arms=[],grip=joint(body,0,shoulderY,noseZ-.017),prop=joint(grip)
 const span=noseZ-.017-baseZ
 for(const side of sides){
  const arm=joint(body,side*elbowX,shoulderY,baseZ)
  arms.push(arm)
  const sign=side*(elbowX-.091)
  tube(arm,main,[[-side*.137,.078,-.105,stocky?.14:.105],
   [-side*.008,.007,-.024,stocky?.115:.092],[0,-.125,.048,stocky?.107:.082],[-sign*.217,-.062,span*.464,stocky?.083:.069],
   [-sign*.731,-.029,span*.76,.055],[-sign,0,span,.051]],{sides:11,steps:2})
  for(let j=-1;j<=1;j++){
   tube(arm,toe,[[-sign*.83,-.012+j*.024,span-.046,.022],
    [-sign,.012+j*.023,span+.027,.018],[-sign-side*.032,.016+j*.023,span+.065,.008]],thin)
  }
 }
 if(id===0||id===3){
  loft(prop,'#b06a31',[[-.136,0,.012,.012],[-.086,0,.074,.074],[.017,0,.095,.095],[.065,0,.078,.078]],vertical)
  loft(prop,(u,v)=>cos(v*PI*24)>.5?'#75421e':'#57311d',
   [[.034,0,.097,.097],[.064,0,.101,.101],[.099,0,.067,.067],[.117,0,.019,.019]],{axis:'y',texture:48})
  tube(prop,dark,[[0,.111,0,.017],[.037,.168,0,.012]],thin)
 }else if(id===11){
  tube(prop,'#795034',[[-.434,-.051,.009,.043],[.14,.013,0,.047],[.492,.026,-.04,.029]])
  tube(prop,'#976837',[[-.242,-.03,0,.023],[-.372,.115,.03,.011]],thin)
  tube(prop,'#658238',[[-.347,.079,.023,.011],[-.433,.113,.049,.046,.021],[-.52,.117,.062,0]],thin)
  tube(prop,'#abb454',[[-.361,.097,.026,.011],[-.343,.168,.051,.032,.019],[-.309,.206,.063,0]],thin)
 }else if(id===10){
  loft(prop,'#677179',[[-.087,0,.052,.021],[-.013,.017,.124,.079],[.056,0,.078,.069],[.087,.026,.013,.015]])
 }else{
  oval(prop,'#a03631',0,0,0,.076,.082,.083)
  tube(prop,'#708b43',[[0,.067,0,.009],[.04,.115,.014,.026,.013],[.08,.127,.024,0]],thin)
 }
 /// <summary>Lift the snack to the moving jaw, then open the paws into a stride as the animal runs.</summary>
 return (t,lift,chew,rub,hide,run,step)=>{
  const angle=-(lift*(id===11?.11:.082)+chew*.025)
  for(let j=0;j<arms.length;j++){
   const dir=j*2-1
   const reach=id===11?.036:.33
   const walk=run*(.62+dir*step*.414)
   arms[j].rotation.set(angle+dir*rub*.093+reach*hide*(1-run)+walk,dir*((id===11?-.094:-.161)*hide+.442*run),0)
   arms[j].scale.z=1-(id===11?.066:.36)*hide*(1-run)-(id===11?.116:stocky?.201:.074)*run
  }
  grip.position.set(0,shoulderY-sin(angle)*span,baseZ+cos(angle)*span+.043)
  prop.scale.setScalar(max(.0001,1-hide))
  prop.rotation.z=id===10?t*2.6:.131*sin(t*3)+rub*.48
 }
}
/// <summary>Keep the forage and rest cycles reversible while attention turns a pet towards a visitor.</summary>
function ease(value){
 const u=max(0,min(1,value))
 return u*u*(3-2*u)
}
/// <summary>Build the small woodland and river mammals with active forepaws, haunches, ears and tails.</summary>
export function smallMammal(parent,a,rare=false){
 const model=anatomy(parent,a,rare),{joint,rig,finish}=model
 const {id}=a,colors=coats[id]
 const rabbit=id===4||id===38,hedgehog=id===33,low=rabbit||hedgehog
 const body=joint(rig),back=joint(body),torso=joint(back)
 if(low)lowBody(model,id,torso,colors)
 else uprightBody(model,id,torso,colors)
 const tail=tailFor(model,id,body,colors)
 const {head,ears,jaw,dome,reach}=face(model,id,back,colors)
 const headHeight=hedgehog?.458:rabbit?1.021:id===10?1.294:id===11?1.048:id===15?1.126:1.178
 const headZ=hedgehog?.504:rabbit?.491:id===11?.377:id===15?.337:.298
 const height=hedgehog?1.127:rabbit?1.903:id===0?1.949:id===3?1.532:headHeight+(id===15?.404:.254)
 const feet=legs(model,id,body,colors)
 const hands=low?null:handsFor(model,id,back,colors,headHeight,headZ+reach)
 const cue=id===10?'pebble':id===11?'gnaw':id===15?'wash':'nibble'
 /// <summary>Match lifted paws to the presented food and leave locomotion independent of the idle cycle.</summary>
 function pose(time,attention,stride,quiet,bite){
  const t=time*(.93+.012*(id%11)),u=t%8.67
  const free=(1-attention)*(quiet?.12:1)*(1-min(1,stride))
  const work=ease((u-.21)*1.84)*ease((4.79-u)*1.5)*free
  const look=ease((u-5.21)*2)*ease((8.54-u)*1.13)*free
  const chew=work*(.5+.5*sin(t*17.3)),sniff=work*sin(t*11)
  const step=sin(t*11.2),bound=abs(sin(t*6.08))*stride
  const twitch=ease(1-abs(u-4.71)*5)+ease(1-abs(u-5.12)*8)
  const hop=rabbit?free*(ease(1-abs(u-1.37)*2.68)+ease(1-abs(u-2.23)*2.56)):0
  const sniffing=hedgehog?.352*work+sniff*.082:0
  const dip=rabbit?.126*hop:low?sniffing:.136*work+.119*chew
  const activity=quiet&&stride===0?.236:1
  // Tip the upper body from the hips during a run and counter-rotate the head.
  const run=low?0:ease(stride),lean=run*((id===11?.497:id===15?.579:.639)+.032*bound)
  back.rotation.x=lean
  back.position.set(0,.25*(1-cos(lean))-.12*sin(lean)+(id===11?.092:.014)*run,-.12*(1-cos(lean))-.25*sin(lean))
  body.position.set(0,hop*.303+bound*(rabbit?.254:.076)+stride*(id===15?.031:id===10||hedgehog?.014:0),hop*.14)
  body.rotation.set(0,0,stride*step*.042)
  torso.scale.y=1+.017*sin(3.37*t)
  head.position.set(0,headHeight+.013*sin(3.37*t)-.033*work,headZ+.055*bite+.029*work)
  head.rotation.set(dip-.934*lean-.086*attention+.114*bite,.51*look*sin(t*2.89)+sniffing*.71*sin(t*2.11),
   .051*sin(2.65*t)+(id===10?.186*work*sin(t*3.73):.015*look))
  jaw.rotation.x=.396*bite+(hands?.32*chew:0)
  for(let i=0;i<2;i++){
   const s=i*2-1
   ears[i].rotation.set((rabbit?-.224:.016)+s*(.16*twitch+.058*sin(t*2.89)),s*(rabbit?.448:.319),
    -s*((rabbit?.156:.393)-.119*attention+.11*twitch))
  }
  tail.rotation.set((id===0?.097:.008)*sin(2.17*t)*activity,(id===11?.085:.19)*sin(t*2.64)*activity,
   (id===0||id===3?.121:.012)*sin(t*2.79)*activity)
  for(const [i,foot] of feet.entries()){
   const shift=low?i%2?1:-1:i===0?1:-1
   const phase=rabbit?shift*stride*sin(t*6.08):step*stride*(low&&i>=2?-shift:shift)
   foot.position.y=.078*max(0,phase)
   foot.position.z=(low?i%2?.304:-.404:-.183)+.133*phase
   foot.rotation.x=-.121*max(0,phase)
  }
  hands?.(t,work,chew,id===15?work*sin(t*16):0,quiet?1:ease(attention*1.41+stride),run,step)
  if(quiet)return ''
  if(hop>.17&&hop<.46)return 'hop'
  if(step*stride>.83)return rabbit?'hop':'step'
  if(chew>.841&&!rabbit)return hedgehog?'sniff':cue
  return ''
 }
 return finish(head,height,[0,-.134,reach],pose,dome+.023)
}
