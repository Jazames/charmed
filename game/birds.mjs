import {anatomy} from './anatomy.mjs'

const {abs,min,max,sin,cos,floor,hypot,atan2}=Math
const sides=[-1,1],pin={sides:6,steps:1},vane={sides:8,steps:2}
const dark=0x1a191a,ivory=0xf6e7c6

/// <summary>Crossfade two plumage colors directly in the texture's byte channels.</summary>
function tint(a,b,t){
 t=min(1,max(0,t))
 const q=1-t
 return ((q*(a>>16)+t*(b>>16))<<16)|((q*(a>>8&255)+t*(b>>8&255))<<8)|(q*(a&255)+t*(b&255))
}
/// <summary>Model overlapping rows of contour feathers with staggered, scalloped ends.</summary>
function scallop(row,column){
 const edge=column+.5*(floor(row)&1)
 return row-floor(row)+.7*(edge-floor(edge)-.5)**2
}
/// <summary>Dark bars wrap the great horned owl's breast and break into flecks on the back.</summary>
function barred(u,v,x,y,z,s,h){
 const row=y*15+.31*sin(x*16)+.13*sin(v*135)+.42*sin(9*y+v*11)
 const edge=scallop(row,v*29)
 if(h>.34){
  if(y>.253+.084*abs(x)+.014*cos(132*x)&&abs(x)<.21-.034*edge)return 0xfff3d9
  if(edge<.22+.1*cos(x*86)||edge>1)return 0x61412f
  return tint(0xf3dfb2,0xb58151,abs(x)*2.1+y+.19*sin(x*48-y*16))
 }
 return edge<.29?0x37271d:edge>.94?0xd2ae7b:tint(0x624431,0xb78a5c,.46+.44*cos(x*39-z*25))
}
/// <summary>Paint a pair of facial discs with radiating feathers, black outlines, pale brows and a mottled crown.</summary>
function owlFace(u,v,x,y,z,s,h){
 const a=abs(x),d=a-.142
 const radius=hypot(d*6.3,(y+.016)*5.63)
 const fleck=sin(22*atan2(y+.016,d)+.35*sin(93*x))
 if(h>.26){
  if(abs(y-.085-a*.29)<.024+.008*fleck&&a<.282)return 0xf4e2bb
  if(abs(y-.043-a*.31)<.024&&a<.246)return 0x3e2c21
  if(a<.047-.18*y&&y<.087)return 0xefe0c4
  if(radius<.56)return 0x3b291c
  if(radius<1.02)return tint(0xbd7641,0xf3dcac,.53+.23*fleck-y*2.9)
  if(radius<1.22)return 0x392b24
  if(y<-.13)return 0xf4edd6
 }
 const stroke=scallop(y*18+.33*cos(x*38)+.4*sin(v*68),v*31)
 return stroke<.36?0x473528:stroke>.91?0xd7b47d:0x886344
}
/// <summary>Lay out the blue bar pigeon's gorget, corvid hackles and parrot bibs.</summary>
function plumage(id){
 if(id===13)return barred
 if(id===1)return (u,v,x,y,z,s,h)=>{
  const edge=scallop(y*21+.24*sin(x*21),v*28)
  const level=y+.07*abs(x)+.04*h+.017*edge
  const grey=tint(0xb1b8c0,0x516176,u*.94)
  const green=tint(0x203d49,0x489884,.37+.44*cos(7*v+24*y)+.25*edge)
  const neck=tint(0x704473,green,(level-.274)*13)
  return tint(tint(grey,neck,(level-.168)*12),0x435569,(level-.45)*10)
 }
 if(id===2)return (u,v,x,y,z,s,h)=>{
  const edge=scallop(y*14+.41*sin(46*x),v*23)
  return tint(0x0e111c,0x374762,.16+.27*edge+.28*cos(v*10+y*7))
 }
 return (u,v,x,y,z,s,h)=>{
  if(id===27&&y>.243&&h>.24)return 0x14181c
  const edge=scallop(y*18+.18*sin(24*x),v*36)
  if(h<-.21)return id===27?0x076995:0xc1231a
  return id===27?tint(0xe79012,0xffcb28,.44+.24*edge+y):tint(0xb31816,0xf53c23,.41+.29*edge+y)
 }
}
/// <summary>Use curved patches of bare facial skin punctuated by the macaw's fine black feather lines.</summary>
function parrotFace(blue){
 return (u,v,x,y,z,s,h)=>{
  const q=z-.096
  if(hypot(q*5.7,(y+.08*q)*7.4)<1&&abs(x)>.081){
   const band=(y+.054-.23*q+q*q*1.48)*22
   if(blue&&y<.055&&band-floor(band)<.18&&abs(q)<.146)return 0x252226
   return 0xf4ebd8
  }
  if(!blue)return tint(0xc31816,0xfc422b,u)
  if(y<-.082&&h>.22)return 0x181b21
  return tint(0x087ba8,0x39a35d,(z+.08+y*.73)*4)
 }
}
/// <summary>Taper the breast into the neck, keeping the owl upright and the raven low and forward.</summary>
function breast(chest,{loft,tube},id){
 const owl=id===13,raven=id===2
 const profile=owl?[
  [-.43,-.084,.08,.11],[-.355,-.05,.247,.257],[-.185,-.012,.316,.344],
  [.02,.006,.362,.379],[.19,.021,.346,.358],[.32,.067,.311,.291],[.49,.104,.213,.191],[.55,.124,.04,.056]
 ]:raven?[
  [-.35,-.126,.051,.08],[-.296,-.181,.191,.37],[-.162,-.168,.264,.543],
  [.043,-.054,.284,.586],[.172,.035,.249,.47],[.255,.205,.209,.293],[.389,.339,.173,.221],[.466,.428,.104,.108]
 ]:id===1?[
  [-.351,-.063,.054,.079],[-.302,-.11,.186,.301],[-.199,-.128,.247,.468],
  [-.024,-.065,.292,.539],[.121,.028,.293,.481],[.247,.106,.242,.395],
  [.331,.24,.192,.224],[.46,.283,.152,.176],[.545,.307,.103,.108]
 ]:[
  [-.414,-.169,.049,.088],[-.316,-.129,.153,.285],[-.173,-.069,.239,.375],
  [.015,.004,.302,.414],[.203,.064,.281,.356],[.324,.114,.232,.273],[.464,.164,.18,.201],[.55,.169,.041,.065]
 ]
 loft(chest,plumage(id),profile,{axis:'y',sides:24,texture:192})
 if(raven)for(let j=-3;j<=3;j++){
  const x=j*.046,z=.56-1.72*x*x
  tube(chest,j&1?0x181d29:0x22293b,[[x,.34,z-.06,.032],[x,.245,z-.01,.042],[x*.88,.125+abs(x)*.26,z+.021,.003]],pin)
 }
}
/// <summary>Shape the forehead, cere, maxilla and hinged lower bill for each feeding strategy.</summary>
function face(api,chest,id){
 const {joint,loft,eye,oval,tube}=api
 const owl=id===13,raven=id===2,pigeon=id===1,blue=id===27,hook=blue||id===12
 const head=joint(chest,0,owl?.552:raven?.412:pigeon?.528:.54,owl?.122:raven?.432:pigeon?.307:.171)
 const paint=owl?owlFace:hook?parrotFace(blue):(u,v,x,y,z,s,h)=>{
  const q=.18*scallop(y*35+.14*cos(v*46),v*46)+.64*u
  return raven?tint(0x0f121e,0x2b3443,q):tint(0x39475d,0x64768b,q)
 }
 const skull=owl?[
  [-.274,-.021,.073,.062],[-.21,-.014,.245,.194],[-.106,-.003,.328,.246],
  [.015,0,.349,.264],[.139,-.004,.334,.246],[.228,-.024,.252,.182],[.27,-.034,.127,.095],[.279,-.034,.012,.012]
 ]:hook?[
  [-.251,-.022,.067,.097],[-.179,-.021,.169,.183],[-.081,-.003,.218,.232],
  [.035,.01,.237,.257],[.137,-.003,.206,.232],[.222,-.022,.144,.153],[.257,-.014,.024,.026]
 ]:raven?[
  [-.208,-.061,.063,.077],[-.122,-.031,.163,.232],[-.044,-.001,.202,.289],
  [.052,.002,.201,.268],[.139,-.027,.151,.211],[.19,-.056,.065,.099],[.197,-.06,.016,.018]
 ]:[
  [-.192,-.02,.069,.071],[-.115,-.014,.151,.161],[-.033,-.002,.179,.219],
  [.053,.011,.171,.217],[.123,-.003,.142,.166],[.178,-.033,.079,.105],[.191,-.044,.015,.026]
 ]
 loft(head,paint,skull,{axis:'y',texture:192,sides:24})
 for(const side of sides){
  if(owl){
   eye(head,side,.141,.004,.239,.077,0xf1ac20,.32)
   for(let j=0;j<3;j++){
    const x=side*(.204+.037*j)
    tube(head,[0xc39960,0x563826,0x34271e][j],[[x,.146,.043,.057,.063],[x*1.1,.26,.011,.041,.042],
     [x*1.25,.331+j*.027,-.054,.016,.022],[x*1.28,.355+j*.023,-.082,.001]],vane)
   }
  }else if(hook)eye(head,side,.219,.028,.098,.037,0xf6cf77,1.17)
  else if(pigeon)eye(head,side,.165,.028,.077,.038,0xe78130,1.22)
  else eye(head,side,.174,.029,.13,.038,0x59412d,1.03)
 }
 const upper=hook?[
  [-.188,.347,.003,.006],[-.129,.365,.043,.033],[-.075,.344,.074,.073],
  [-.032,.282,.105,.121],[.045,.27,.122,.117],[.11,.235,.088,.092],[.135,.225,.027,.017]
 ]:owl?[
  [-.183,.308,.003,.004],[-.128,.31,.03,.029],[-.087,.284,.048,.05],
  [-.036,.244,.059,.069],[.02,.232,.026,.029]
 ]:raven?[
  [.166,.009,.116,.083],[.279,.009,.099,.067],[.407,-.009,.079,.05],
  [.543,-.041,.043,.026],[.583,-.084,.004,.009]
 ]:[
  [.153,-.009,.068,.051],[.224,-.008,.055,.052],[.299,-.043,.037,.029],[.371,-.087,.004,.006]
 ]
 const bill=id===12?u=>u<.3?0x33303a:ivory:owl?0x3b3330:0x252732
 loft(head,bill,upper,{axis:hook||owl?'y':'z',sides:12})
 const jaw=joint(head,0,owl?-.1:hook?-.093:-.064,owl?.184:hook?.18:raven?.19:.15)
 const length=owl?.117:hook?.155:raven?.36:.205
 const width=owl?.045:hook?.11:raven?.095:.053
 loft(jaw,dark,[[0,0,width,width*.71],[length*.54,-.019,width*.79,width*.56],[length,-.014,.005,.004]],vane)
 if(pigeon)oval(head,0xe4ded1,0,.011,.221,.065,.044,.057)
 for(const side of sides){
  if(hook)oval(head,blue?0x101017:0x665047,side*.085,.091,.296,.011,.009,.014)
  else if(pigeon)oval(head,0x514748,side*.042,.018,.257,.011,.009,.018)
  else if(raven)oval(head,dark,side*.074,.026,.33,.014,.012,.033)
 }
 return {head,jaw,mouth:[0,hook?-.107:owl?-.131:-.077,hook?.349:owl?.308:raven?.567:.36],crown:owl?.277:hook?.257:.19}
}
/// <summary>Separate the lesser and greater coverts from the primary flight feathers.</summary>
function coverts(id){
 return (u,v,x,y,z,s,h)=>{
  const edge=scallop(z*12-y*7,v*21)
  const band=z-.55*y+.028*edge
  if(id===1){
   if(abs(band+.321)<.046||abs(band+.507)<.05)return 0x282a36
   return tint(0x7c889b,0xb6c2cf,.07+u*.55+edge*.34)
  }
  if(id===2)return tint(0x10141f,0x3b4962,(edge<.15?.12:.55)+.27*sin(z*11+y*31))
  if(id===13){
   if(edge<.23+.1*sin(y*51-z*34))return 0x533928
   if(edge>.93)return 0xefd09c
   return tint(0x775238,0xbc9262,.34+.33*cos(y*42-z*16))
  }
  if(id===27)return tint(0x0b498c,0x18a3bd,.63+band*.99+.25*edge)
  if(band<-.334)return 0x1677a2
  if(band<-.268)return 0x459256
  if(band<-.064)return tint(0xe9a61b,0xffe041,edge)
  return tint(0xbf231c,0xef3420,edge)
 }
}
/// <summary>Fold each wing against the ribs or rotate its long axis out from the shoulder for flight.</summary>
function wingsAndTail(api,chest,id){
 const {joint,loft}=api
 const owl=id===13,raven=id===2,pigeon=id===1,macaw=id===27,parrot=macaw||id===12
 const wings=[],tail=joint(chest,0,owl?-.264:parrot?-.163:-.104,owl?-.18:parrot?-.25:-.478)
 const tip=owl?0x594433:pigeon?0x333645:raven?0x111522:0x123f7d
 const primary=owl?0xa37b54:pigeon?0x535d70:raven?0x202b42:0x156aaf
 for(let i=-3;i<=3;i++){
  const a=abs(i)/3
  const l=owl?.50-.05*a:raven?.823-.21*a:pigeon?.689-.049*a:1.23-.48*a
  const base=macaw?0x057eac:parrot?i===0?0xbc2723:0x165ea3:primary
  const feather=loft(tail,u=>u<.27?tip:base,[
   [-l,0,.018,.003],[-l*.94,0,.049,.013],[-l*.56,.012,.069,.028],[0,0,.044,.045]
  ],{...pin,texture:32})
  feather.position.set(.032*i,-.012*abs(i),0)
  feather.rotation.y=-i*(pigeon?.084:.052)
 }
 for(const side of sides){
  const shoulder=joint(chest,side*(owl?.277:raven?.208:.214),owl?.21:parrot?.201:raven?.118:.163,owl?.027:parrot?.172:.143)
  const wing=joint(shoulder)
  const span=owl?.87:parrot?.895:raven?.937:.91
  const slope=owl?.86:parrot?.444:raven?.017:.091
  loft(wing,coverts(id),[
   [-.86,-.13,.012,.018,side*.007],[-.721,-.159,.057,.113,side*.026],
   [-.511,-.155,.101,.187,side*.051],[-.233,-.14,.125,.231,side*.052],
   [.009,-.107,.095,.21,side*.044],[.167,-.116,.044,.114,side*.022],[.198,-.14,.013,.021,0]
  ],{texture:128})
  const primaries=[]
  for(let j=0;j<7;j++){
   const q=j/6
   const extension=(owl?1.055:raven?1.346:1.262)-.31*q*q
   const rachis=joint(wing,side*(.039+.009*j),-.023-.047*j,-.35+.075*q)
   const length=extension+rachis.position.z
   /// <summary>Place pale shafts and fine oblique barbs along each tapered primary.</summary>
   function paint(u,v,x,y,z,s,h){
    if(owl)return cos(u*23+h*.4)>.27?tip:primary
    const tone=.33+.24*(j%2)+.13*cos(17*h)+.11*sin(66*u-5*abs(h))
    return tint(tip,primary,abs(h)<.097?.87:tone)
   }
   const feather=loft(rachis,paint,[
    [-length,.039,.002,.013],[-length*.88,.018,.016,.041],[-length*.44,0,.023,.055],
    [-length*.19,0,.023,.057],[0,0,.012,.023]
   ],{...vane,steps:1,texture:32})
   feather.rotation.x=-.055
   primaries.push(rachis)
  }
  wings.push({side,wing,shoulder,primaries,span,slope})
 }
 return {tail,wings}
}
/// <summary>Feathered thighs narrow into scaled shanks, splayed toes and hooked claws.</summary>
function feet(api,rig,id){
 const {tube,joint}=api,legs=[]
 const owl=id===13,pigeon=id===1,parrot=id===12||id===27
 const thigh=owl?0xc6a373:pigeon?0x838fa3:id===2?0x202532:id===12?0xd72e1c:0xf3ad1f
 const shank=owl?0xd5aa60:pigeon?0xa64c58:id===2?0x302e34:0x656371
 for(const side of sides){
  const leg=joint(rig,side*(owl?.157:.135),.472,0)
  const radius=owl?.135:.08
  const pants=owl?(u,v)=>scallop(u*6+.16*sin(27*v),v*12)<.23?0x866041:0xdbc598:thigh
  tube(leg,pants,[[0,.043,0,radius],[0,-.064,-.04,radius],[0,-.148,-.065,.88*radius],[0,owl?-.303:-.221,-.057,radius*.51],[0,owl?-.351:-.251,-.05,radius*.36]],{...vane,texture:48})
  tube(leg,shank,[[0,-.202,-.068,.033],[0,-.309,-.053,.026],[0,-.424,.029,.034]],vane)
  for(const j of [-2,-1,0,1]){
   const behind=j===-2||parrot&&j===1
   const x=j===-2?(parrot?.073:.021)*side:(j+.067)*.089*side
   const z=behind?-.119:j===0?.223:.186
   const toe=owl?.026:.019
   tube(leg,shank,[[0,-.418,.019,toe*1.49],[x*.52,-.438,z*.46+.014,toe],[x,-.441,z,toe*.72]],pin)
   tube(leg,dark,[[x,-.44,z,toe*.76],[x*1.17,-.444,z*1.14,toe*.63],[x*1.22,-.468,z*1.19,.001]],pin)
  }
  legs.push({leg,side})
 }
 return legs
}
/// <summary>Provide soft starts and stops for pecking, stretching, taking off and landing.</summary>
function ease(x){
 const u=max(0,min(1,x))
 return u*u*(3-2*u)
}
/// <summary>Generate an isolated peck or head tilt rather than a continuous loop.</summary>
function pulse(t,at,width){return ease(1-abs(t-at)/width)}

/// <summary>Rig a great horned owl, rock pigeon, raven, scarlet parrot or blue-and-gold macaw.</summary>
export function bird(parent,a,rare){
 const {id}=a,owl=id===13,pigeon=id===1,raven=id===2,parrot=id===12||id===27
 const api=anatomy(parent,a,rare)
 const {rig,joint,finish}=api
 const hip=owl?.679:parrot?.711:.645
 const chest=joint(rig,0,hip,0)
 breast(chest,api,id)
 const {head,jaw,mouth,crown}=face(api,chest,id)
 const {tail,wings}=wingsAndTail(api,chest,id)
 const legs=feet(api,rig,id)
 const headY=head.position.y,height=hip+headY+(owl?.408:crown)
 /// <summary>Keep the bill level in flight and bank the primary feathers on each upstroke.</summary>
 function pose(t,attention=0,stride=0,quiet=false,bite=0){
  const u=t%8.8,flapping=ease((stride-1)/.48)
  const walk=min(1,stride)*(1-flapping)
  const idle=(1-attention)*(1-min(1,stride))*(quiet?.07:1)
  const step=sin(t*12),beat=sin(t*(owl?11:17))
  const inspect=idle*(pigeon?pulse(u,.99,.35)+pulse(u,1.55,.326)+pulse(u,2.73,.42):raven?pulse(u,2.68,.54):0)
  const listen=idle*ease((u-.32)*2)*ease((4.62-u)*2)
  const stretch=parrot?listen*(.67+.29*sin(t*10)):0
  const spread=max(flapping,stretch)
  const bow=inspect*(pigeon?1.289:.945)+.166*bite
  rig.position.y=.051*walk*abs(step)+flapping*((raven?.466:.374)-.061*beat)
  chest.position.y=hip-inspect*.085
  chest.rotation.x=bow+flapping*(raven?.219:pigeon?.404:.62)
  chest.rotation.z=.049*walk*step
  chest.scale.y=1+.011*sin(t*3)
  head.position.y=headY+.042*walk*step+.022*idle*sin(t*3.3)
  head.rotation.set(.22*inspect+.27*bite-.088*attention-(raven?.188:.49)*flapping,
   idle*.23*sin(2.07*t)+(owl?1.68*sin(1.74*t):raven?-.53:.17)*listen,
   (owl?.326:raven?.52:.157)*listen*cos(3.41*t),'YXZ')
  jaw.rotation.x=.477*bite+.19*inspect+.21*stretch
  tail.rotation.x=(owl?-.634:parrot?-.41:-.216)+.049*sin(t*3.16)+flapping*(.04*beat-.142)
  tail.rotation.y=.112*idle*sin(t*2.5)
  for(const {wing,shoulder,primaries,side,span,slope} of wings){
   shoulder.rotation.z=side*((raven?.779:.92)*beat*flapping+.95*stretch)
   wing.rotation.set(-slope*(1-spread),side*((1-spread)*(owl?.233:parrot?.177:.139)-spread*1.42),side*spread*1.45,'YXZ')
   wing.scale.z=span+(1.33-span)*spread
   for(let i=0;i<primaries.length;i++){
    const tucked=owl?-.056:parrot?-.124:.27*(i/6-.843)
    primaries[i].rotation.x=(1-spread)*tucked+spread*(.16-i*.092)
    primaries[i].rotation.y=side*.083*spread*cos(t*15)
   }
  }
  for(const {leg,side} of legs){
   leg.rotation.x=side*step*walk*.53+1.16*flapping
   leg.scale.setScalar(1-.29*flapping)
   leg.position.y=.472+.059*walk*max(0,side*step)+.112*flapping
  }
  if(inspect>.72)return 'tap'
  if(spread>.86&&beat>.66)return 'wing'
  return walk>.2&&step>.79?'rustle':''
 }
 return finish(head,height,mouth,pose,crown)
}
