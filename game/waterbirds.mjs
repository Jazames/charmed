import {anatomy} from './anatomy.mjs'

const {sin,cos,abs,min,max}=Math
const ivory=0xf7f5e9,pearl=0xe4e4de,ink=0x171d24
const sides=[-1,1],fine={sides:8,steps:2},vertical={axis:'y'}

/// <summary>Interpolate the local plumage colors in sRGB before baking a patch.</summary>
function tint(a,b,f){
 f=max(0,min(1,f))
 const q=1-f
 return ((a>>16)*q+(b>>16)*f)<<16|(((a>>8)&255)*q+((b>>8)&255)*f)<<8|((a&255)*q+(b&255)*f)
}
/// <summary>Ease the transition between watching, preening and moving.</summary>
function ease(x){
 x=max(0,min(1,x))
 return x*x*(3-2*x)
}
/// <summary>Overlap rows of scalloped covert feathers with light fringes and dark centers.</summary>
function coverts(u,v,base,fringe){
 const row=Math.floor(v),f=v-row-.5
 const edge=u+(row%2)*.5+1.6*f*f
 const rim=abs(edge-Math.round(edge))
 return tint(base,fringe,.17+.08*sin(14*edge+row)+.68*max(0,1-rim*8))
}
/// <summary>Make a broad-chested drake, white domestic duck, mute swan, flamingo or king penguin.</summary>
export function waterbird(parent,a,rare){
 const {rig,joint,loft,tube,oval,eye,finish}=anatomy(parent,a,rare)
 const drake=a.id===31,penguin=a.id===20,flamingo=a.id===26,swan=a.id===28
 const wader=flamingo||swan
 const legs=[],wings=[]
 const base=penguin?.73:flamingo?1.219:swan?.61:.647
 const width=flamingo?.292:swan?.406:.362
 const body=joint(rig,0,base,0)
 const scale=penguin?1.02:flamingo?.736:swan?.826:1
 const billColor=drake?0xd9ac29:swan?0xe56223:0xe88b21
 const feather=flamingo?0xffac9e:ivory
 const legColor=flamingo?0xea6c64:swan||penguin?0x292b31:0xd9781b
 const mantle=0x544d45
 const tail=joint(body,0,.073,-.645)
 /// <summary>Place the breast, mantle, rump, flanks and undertail on one tapered keel.</summary>
 function plumage(u,v,x,y,z,s,h){
  if(drake){
   const border=.254+.194*h+.016*sin(22*y+8*z)
   if(z>border)return tint(0x643329,0x97422d,.41+h*.36+sin(73*x+20*y)*.11)
   if(z<-.546+.137*h)return h<-.42&&z>-.68?ivory:0x1b2222
   if(h>.57)return coverts(u*12,v*17,mantle,0x84766b)
   return tint(0xadafae,0xe2e2d9,.42-.38*h+.16*sin(y*182+sin(33*z)*1.72))
  }
  if(flamingo)return tint(0xffdbca,0xff9584,.45+.4*h+.13*z)
  return tint(0xd9d9d7,0xfffdf0,.7+h*.19+.12*sin(28*y+5*z))
 }
 /// <summary>Wrap the dark back around a white belly and warm golden bib.</summary>
 function tuxedo(u,v,x,y,z,s,h){
  const front=h-.017*sin(33*y)
  if(front>.12+max(0,y-.18)*.44){
   const gold=ease((y-.19)*3+abs(x)*1.68)
   return tint(ivory,0xf2a333,gold)
  }
  if(front>.04)return ink
  return tint(0x202735,0x65737d,.44-.24*h+.06*sin(81*y+72*x))
 }
 if(penguin){
  loft(body,tuxedo,[[-.657,-.227,.11,.14],[-.607,-.093,.246,.293],[-.475,-.018,.333,.391],[-.199,.023,.378,.421],[.136,.046,.348,.376],[.343,.066,.304,.318],[.541,.082,.233,.228],[.681,.085,.181,.177],[.758,.088,.112,.12]],{axis:'y',texture:160})
  tube(body,ink,[[0,-.48,-.245,.175,.14],[0,-.57,-.39,.155,.083],[0,-.65,-.605,.007,.01]])
 }else{
  const torso=loft(body,plumage,[[-.987,.143,.022,.016],[-.814,.096,.169,.109],[-.605,.047,.294,.213],[-.329,.012,.355,.311],[.046,-.022,.362,.365],[.314,-.018,.303,.351],[.501,.056,.221,.244],[.603,.112,.134,.144],[.639,.114,.012,.015]],{sides:20,texture:drake?192:96})
  torso.scale.set(width/.362,flamingo?.746:swan?1.08:1,swan?1.075:1)
  for(let i=-3;i<=3;i++){
   const offset=.044*i,d=.506-abs(i)*.042
   loft(tail,drake?(abs(i)>1?ivory:ink):feather,[[-d,.14,.006,.005,offset],[-d+.067,.11,.044,.016,offset],[-.19,.066,.061,.023,offset*.85],[0,0,.047,.02,offset*.63]],fine)
  }
  if(drake)for(const side of sides){
   tube(tail,ink,[[side*.043,.069,-.04,.029],[side*.044,.124,-.268,.023],[side*.039,.204,-.374,.018],[side*.039,.251,-.296,.015],[side*.037,.215,-.25,.002]],fine)
  }
 }
 /// <summary>Color the folded wing, including white bars around the mallard's blue-violet speculum.</summary>
 function wingPaint(u,v,x,y,z,s,h){
  if(drake){
   const band=z-.48*y+.062*h+.03*sin(7*z)
   if(band<-.791)return tint(ink,0x786f63,.41+.45*h)
   if(band<-.75||band>-.488&&band<-.437)return ivory
   if(band<-.718||band>-.537&&band<-.488)return ink
   if(band<-.537)return tint(0x222b62,0x4d71b4,.52+.4*cos(11*z-3*y))
   return coverts(u*9,v*16,0x665e54,0xbdb3a2)
  }
  if(flamingo)return z<-.759?ink:coverts(u*9,v*16,tint(0xce433e,0xff8d7b,.46+.42*h),0xffc2b1)
  return coverts(u*9,v*16,tint(pearl,ivory,.66+.33*h),0xfffef4)
 }
 /// <summary>Attach hand feathers under the coverts so a folded wing can fan out in flight.</summary>
 function wing(side){
  const shoulder=joint(body,side*width*.793,penguin?.306:.116,penguin?.018:.235)
  const node=joint(shoulder)
  wings.push({node,side,shoulder})
  if(penguin){
   const paddle=loft(node,(u,v,x,y,z)=>x*side<-.007?pearl:ink,[[-.943,-.183,.009,.008,.247*side],[-.815,-.165,.033,.087,.25*side],[-.551,-.079,.045,.128,.194*side],[-.261,0,.062,.157,.109*side],[-.048,.02,.069,.135,.035*side],[.06,.018,.037,.084,0]],vertical)
   paddle.rotation.x=.137
   return
  }
  node.scale.set(flamingo?.79:1,flamingo?.734:swan?1.12:1,swan?1.084:1)
  loft(node,wingPaint,[[-1.112,-.076,.006,.008,-side*.168],[-.928,-.096,.063,.103,-side*.101],[-.656,-.099,.107,.171,-side*.023],[-.375,-.094,.122,.236,side*.015],[-.124,-.066,.106,.195,0],[.023,-.042,.068,.108,-side*.04],[.094,-.018,.012,.012,-side*.086]],{texture:drake?160:96})
  const vanes=[]
  for(let j=0;j<8;j++){
   const d=j/7,z=-1.377+.321*d,y=.044-.29*d+(swan?.194:0),x=side*((swan?-.122:-.211)+.144*d)
   const primary=drake?(j%2?0x353637:0x4d493f):flamingo?(j%2?ink:0x383440):j%2?pearl:ivory
   const vane=loft(node,primary,[[z,y,.006,.008,x],[z+.113,y,.023,.04,x+.036*side],[-.809,y*.732,.041,.052,x*.53],[-.349,-.032,.024,.037,.009*side]],fine)
   vanes.push(vane)
  }
  wings.at(-1).vanes=vanes
 }
 /// <summary>Bend the hock behind the leg and splay three toes across a flat web.</summary>
 function foot(side){
  const span=base-(penguin?.27:.115)
  const leg=joint(body,side*(flamingo?.098:.141),span-base,penguin?.008:-.098)
  const ankle=joint(leg,0,-span*.431,-.061)
  const web=joint(ankle,0,-span*.569+.034,.064)
  legs.push({leg,ankle,web,side})
  const r=flamingo?.025:swan?.052:.042
  tube(leg,legColor,[[0,.018,0,r*1.61],[0,-span*.31,-.037,r*.96],[0,-span*.432,-.061,r*1.22],[0,-span*.446,-.06,r*.94]])
  tube(ankle,legColor,[[0,.024,0,r*1.13],[0,-span*.317,.041,r*.784],[0,-span*.569+.052,.059,r],[0,-span*.569+.031,.065,r*.881]])
  loft(web,legColor,[[-.061,0,.022,.022],[.028,0,.064,.028],[.137,-.009,.116,.012],[.21,-.012,.128,.006]],fine)
  for(let k=-1;k<=1;k++){
   tube(web,legColor,[[0,0,-.014,.027],[k*.086,-.003,.116,.021],[k*.138,-.01,.21-.027*abs(k),.015],[k*.159,-.012,.268-.048*abs(k),.006]],fine)
  }
  web.scale.setScalar(flamingo?.906:swan?1.08:1)
 }
 for(const side of sides){wing(side);foot(side)}
 /// <summary>Follow a shallow S curve through two overlapping neck sections and flex them independently.</summary>
 function hackles(u,v,x,y,z,s,h){
  if(drake){
   const line=y-.009*sin(x*59)-.042*h
   if(line<.174)return 0x7c3728
   if(line<.221)return ivory
   return tint(0x0b302a,0x116352,.43+.38*s*s+.09*cos(49*x))
  }
  return flamingo?tint(0xf59082,0xffcbba,.53+.33*h):feather
 }
 const neck=joint(body,0,penguin?.528:.051,penguin?.085:flamingo?.302:.368)
 const bend=joint(neck,0,wader?.527:.264,wader?.189:.078)
 const head=joint(bend)
 const height=penguin?1.742:flamingo?2.563:swan?1.962:1.465
 const y=height-base-neck.position.y-bend.position.y-.223*scale
 const z=penguin?-.019:wader?.025:.074
 if(wader){
  const r=flamingo?.077:.106
  loft(neck,hackles,[[-.088,-.05,.184,.205],[.052,.033,.167,.205],[.231,.152,r*1.51,r*1.48],[.421,.202,r*1.06,r*1.12],[.528,.189,r,r],[.581,.176,r*.79,r*.79],[.616,.147,r*.14,r*.16]],vertical)
  loft(bend,hackles,[[-.073,.024,r*.62,r*.68],[0,0,r,r],[.244,-.122,r*.91,r*.97],[y-.221,-.166,r,r*1.07],[y-.073,-.098,r*1.22,r*1.31],[y,.006,r*1.31,r*1.37],[y+.063,.039,r*.832,r*.901]],vertical)
 }else if(!penguin){
  loft(neck,hackles,[[-.118,-.091,.234,.271],[.068,.008,.203,.195],[.196,.046,.16,.157],[.278,.085,.137,.149],[.414,.107,.169,.169],[.497,.132,.082,.104]],{axis:'y',texture:96})
 }
 head.scale.setScalar(scale)
 /// <summary>Place the drake's iridescent cap, the swan's black mask and the penguin's golden ear patch.</summary>
 function crown(u,v,x,y,z,s,h){
  if(drake)return tint(0x08242b,0x14775a,.44+.15*h+.305*sin(z*10+x*x*45)+.054*sin(95*y))
  if(penguin){
   const mark=((z+.12+.22*y)/.084)**2+((y+.056)/.114)**2
   if(mark<1||y<-.088&&abs(z+.122)<.041)return tint(0xef8423,0xffcf56,.612-y*4)
   return 0x131b25
  }
  if(swan&&z>.066+1.31*abs(y-.028))return ink
  return flamingo?tint(0xffab9c,0xffdecb,.46+.35*h):tint(ivory,0xd9c59f,(swan?.292:.11)*max(0,h))
 }
 loft(head,crown,[[-.272,-.024,.014,.016],[-.223,.001,.123,.142],[-.136,.012,.179,.196],[0,.004,.203,.219],[.104,-.019,.185,.181],[.181,-.038,.138,.118],[.245,-.074,.092,.066],[.254,-.076,.062,.021]],{sides:20,texture:128})
 const jaw=joint(head,0,-.098,.167)
 /// <summary>Separate the upper bill and its nail from the hinged lower mandible.</summary>
 function beak(){
  if(flamingo){
   loft(head,(u,v,x,y,z)=>z>.367+.347*(y+.119)?ink:0xffd2be,[[.139,-.028,.125,.091],[.25,-.039,.122,.107],[.343,-.087,.109,.084],[.421,-.196,.075,.072],[.465,-.277,.033,.033],[.473,-.301,.004,.006]])
   loft(jaw,(u)=>u>.57?ink:0xea9982,[[-.034,-.032,.101,.035],[.114,-.06,.115,.051],[.192,-.129,.08,.062],[.274,-.196,.027,.016]])
  }else if(penguin){
   loft(head,ink,[[.124,-.021,.112,.09],[.261,-.026,.083,.061],[.409,-.045,.051,.032],[.558,-.071,.021,.021],[.573,-.098,.003,.004]])
   loft(jaw,0xe77431,[[-.023,-.009,.089,.046],[.093,-.012,.077,.027],[.234,.007,.039,.021],[.392,.009,.008,.008]])
  }else{
   loft(head,(u,v,x,y,z)=>z>.469&&abs(x)<.043?0x493028:billColor,[[.141,-.033,.123,.078],[.224,-.035,.12,.077],[.313,-.063,.099,.048],[.414,-.083,.116,.034],[.483,-.088,.091,.03],[.513,-.095,.031,.019],[.518,-.103,.006,.008]])
   loft(jaw,(u,v,x,y,z,s,h)=>h>.258||swan?ink:0xba651d,[[0,-.023,.114,.035],[.097,-.037,.104,.032],[.226,-.042,.104,.026],[.295,-.035,.094,.023],[.336,-.03,.036,.012]])
   if(swan)loft(head,ink,[[.116,.046,.102,.071],[.195,.035,.095,.093],[.237,.036,.074,.056],[.258,.018,.032,.009]])
   for(const side of sides)oval(head,0x483429,side*.071,-.018,.276,.012,.01,.028).rotation.z=-side*.52
  }
 }
 beak()
 for(const side of sides){
  eye(head,side,.184,.033,.089,flamingo?.056:.044,flamingo?0xf7d045:0x784626,1.078)
 }
 const mouth=flamingo?[0,-.278,.446]:penguin?[0,-.086,.539]:[0,-.118,.481]
 /// <summary>Preen a wing, rest on one leg, waddle on land and extend the primaries when taking flight.</summary>
 function pose(time,attention,stride,quiet,bite){
  const t=time*(flamingo?.813:swan?.869:1),u=t%8.84
  const idle=quiet?0:(1-attention)*max(0,1-stride)
  const preen=ease((u-.57)/.91)*ease((4.34-u)/.98)*idle
  const look=ease(u-4.91)*ease(8.69-u)*idle
  const fly=ease((stride-1)*1.67)
  const walk=min(1,stride)*(1-fly)
  const gait=walk+(penguin?preen*.68:0)
  const sweep=sin(t*(wader?8.1:11.32))
  const flap=sin(t*(wader?11:17))*fly
  const breath=.011*sin(2.87*t),comb=preen*(.49+.51*sin(9.15*t))
  const tuck=penguin?0:preen
  body.position.y=base+breath+abs(gait*sweep)*.065+fly*(quiet?0:.32)
  body.position.x=penguin?.134*sweep*gait:0
  body.rotation.z=(penguin?.16:.055)*gait*sweep
  tail.rotation.y=.094*sin(5*t)+walk*sweep*.13
  tail.rotation.x=.069*cos(3*t)
  neck.rotation.x=tuck*(flamingo?-.121:swan?-.566:-.47)+bite*.182+(wader?.88:.39)*fly
  bend.rotation.x=tuck*(flamingo?-.304:swan?-.911:0)+fly*(wader?.32:0)
  head.position.set(tuck*.075,y+breath+.031*sweep*walk,z)
  head.rotation.set(.042*sin(t*3)+.171*bite+(flamingo?.244:.612)*tuck+.16*comb-.094*attention-(wader?1.2:.39)*fly,(flamingo?.814:2.54)*tuck+look*.95*sin(t*1.68),.102*look+.21*tuck,'YXZ')
  jaw.rotation.x=.278*bite+.179*comb
  for(const {node,side,shoulder,vanes} of wings){
   if(penguin)node.rotation.z=side*(.14+.09*sweep*gait+.42*fly+.341*flap)
   else{
    shoulder.rotation.set(0,-side*fly*1.23,side*(fly*.19+.711*flap+tuck*.119+comb*.078),'ZYX')
    node.rotation.z=side*fly*1.37
    for(let i=0;i<vanes.length;i++)vanes[i].rotation.y=side*(i-3)*.088*fly
   }
  }
  for(const {leg,ankle,web,side} of legs){
   const bend=flamingo&&side<0?tuck:0
   const step=sweep*gait*side
   leg.rotation.x=.44*step+1.37*bend+1.27*fly
   ankle.rotation.x=-2.47*bend-.56*max(0,step)+.12*fly
   web.rotation.x=-.34*step+.17*bend-.99*fly
  }
  return flap>.84?'wing':comb>.91?'rustle':abs(gait*sweep)>.85?'step':''
 }
 return finish(head,height,mouth,pose,.217)
}
