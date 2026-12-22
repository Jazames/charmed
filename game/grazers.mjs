import {anatomy} from './anatomy.mjs'

const {sin,cos,abs,min,max,PI}=Math
const sides=[-1,1],vertical={axis:'y',sides:12,steps:2},fine={sides:7,steps:2}
const coal='#292120',bone='#e2ceaa',white='#fff6e5',chalk='#ece0c9',sand='#cb904f'
const chestnut='#ad6034',bay='#833b22',soot='#33201e'
const profiles={
 // Each backline runs from the tail dock through the pelvis, flank, withers and brisket.
 32:{hide:chestnut,shade:'#69351f',height:2.27,
  trunk:[[-.87,.99,.02,.04],[-.76,1,.20,.23],[-.58,1.01,.25,.29],[-.34,1,.215,.233],[-.02,.957,.25,.269],[.22,.984,.256,.316],[.375,1.037,.216,.278],[.51,1.036,.118,.196],[.56,1.04,.01,.06]],
  neck:[.24,1.005,.48,.591,.212,.1],legs:[-.60,.285,.17,1.008,.053],
  face:[.174,.20,.422,.153],ears:[.27,.084,1.02]},
 5:{hide:'#603623',shade:'#34211c',height:1.69,
  trunk:[[-1,.91,.02,.14],[-.83,.91,.283,.34],[-.63,.94,.346,.385],[-.37,.98,.365,.38],[-.10,1.043,.434,.466],[.201,1.094,.45,.573],[.38,.99,.396,.545],[.57,.88,.32,.41],[.675,.89,.215,.21]],
  neck:[.327,.968,.434,.121,.424,.302],legs:[-.673,.30,.236,.926,.097],
  face:[.324,.354,.478,.181],ears:[.218,.071,1.826]},
 6:{hide:'#ebdfc8',shade:'#392e2a',height:1.46,
  trunk:[[-.799,.777,.073,.145],[-.696,.77,.307,.331],[-.46,.77,.343,.387],[-.17,.775,.349,.379],[.114,.782,.362,.396],[.31,.806,.328,.414],[.494,.832,.246,.359],[.562,.83,.04,.16]],
  neck:[.26,.827,.365,.373,.295,.149],legs:[-.511,.28,.2,.744,.071],
  face:[.165,.18,.338,.153],ears:[.23,.066,1.832]},
 7:{hide:white,shade:'#2a2626',height:1.733,
  trunk:[[-.965,.925,.043,.178],[-.838,.942,.301,.398],[-.63,.96,.347,.408],[-.37,.931,.329,.381],[-.046,.9,.393,.42],[.193,.94,.369,.41],[.347,.975,.341,.428],[.518,.966,.283,.373],[.617,.962,.138,.21]],
  neck:[.31,.974,.491,.345,.331,.197],legs:[-.655,.35,.24,.94,.082],
  face:[.254,.247,.447,.191],ears:[.238,.081,1.606]},
 16:{hide:sand,shade:'#855432',height:2.195,
  trunk:[[-.892,1,.083,.175],[-.783,1.012,.242,.283],[-.56,1.068,.291,.285],[-.393,1.13,.304,.366],[-.192,1.261,.314,.541],[-.036,1.222,.302,.502],[.15,1.08,.315,.395],[.362,1.033,.29,.333],[.507,1.025,.191,.224],[.57,1.02,.02,.11]],
  neck:[.286,1.047,.539,.826,.258,.114],legs:[-.602,.305,.176,1.029,.065],
  face:[.176,.177,.396,.088],ears:[.147,.057,.531]},
 36:{hide:bay,shade:soot,height:1.953,
  trunk:[[-.938,.946,.07,.098],[-.823,.965,.246,.299],[-.627,1.004,.316,.344],[-.421,.973,.298,.314],[-.185,.947,.312,.334],[.031,.952,.337,.38],[.252,.987,.318,.39],[.417,1.016,.271,.391],[.591,1.003,.178,.273],[.625,.981,.026,.118]],
  neck:[.255,1.022,.442,.582,.31,.161],legs:[-.627,.319,.207,.969,.071],
  face:[.19,.246,.464,.278],ears:[.212,.061,.25]}
}
/// <summary>Give the flanks a dorsal stripe, irregular saddle patches, spotting or crimped fleece.</summary>
function flank(id,hide,shade){
 if(id===32)return (u,v,x,y,z,s,h)=>{
  if(z<-.702&&h<.4||h<-.715+.095*sin(z*11))return white
  if(h>.962)return shade
  if(h<-.61)return '#d99352'
  const k=z*7.3+.118*sin(z*31),row=(h-.356+.014*sin(21*z))*3.68
  if(row> -1.2&&row<1.6&&z<.295&&z>-.72){
   const p=k+.41*Math.round(row)+.066*sin(h*29)
   if((p-Math.round(p))**2+(.66*(row-Math.round(row)))**2<.027*(1+.21*sin(k*3)))return '#ffe6b4'
  }
  return h>.72?'#924221':hide
 }
 if(id===7)return (u,v,x,y,z,s,h)=>{
  const edge=.27*sin(32*z+19*y)+.183*sin(35*y-9*x)+.14*sin(47*z-37*y)
  return cos(8.7*z-3.5*x+1.32*sin(y*6))+.65*h+edge>.243||z<-.742&&h>.17?shade:hide
 }
 if(id===5)return (u,v,x,y,z,s,h)=>{
  if(z<-.21+.145*h+.029*sin(y*34))return '#855438'
  return h>.35?'#735138':h<-.13?shade:hide
 }
 if(id===6)return (u,v,x,y,z)=>{
  const crimp=cos(60*z+2*sin(49*x))+sin(69*y+2*sin(55*z))+cos(48*x-42*y)
  return crimp< -1.61?'#cfbea0':crimp>.681?'#fff4df':hide
 }
 if(id===16)return (u,v,x,y,z,s,h)=>y>1.529?'#a46a37':h<-.5?'#e3b97e':hide
 return (u,v,x,y,z,s,h)=>h<-.58?(id===39?'#e7dee5':'#ac5b37'):hide
}
/// <summary>Run the cannon bones down from the carpus or hock to the pastern, then splay each cloven toe.</summary>
function legModel(api,rig,profile,id,side,fore,hide,shade){
 const {joint,loft}=api
 const [hindZ,foreZ,track,hip,r]=profile.legs
 const horse=id===36||id===39,camel=id===16
 const thigh=joint(rig,track*side,hip,fore?foreZ:hindZ)
 const kneeY=hip*(fore?.434:.47),kneeZ=fore?.02:-1.46*r
 const knee=joint(thigh,0,kneeY-hip,kneeZ)
 const flankWool=id===6?flank(id,hide,shade):null
 const upper=fore?1.86:2.17
 const color=id===7?(fore?shade:hide):id===5?(fore?shade:'#855438'):hide
 const sock=id===6?shade:id===36?(fore===(side===1)?white:shade):id===32?'#b67746':id===5?'#452722':hide
 /// <summary>Carry the hair color over the rolling knee before blending into the stockings.</summary>
 function upperCoat(u,v,x,y,z,s,h){
  if(id===6&&u>.37)return flankWool(u,v,x,y,z)
  if(id===32&&s*side<-.24&&u>.214)return chalk
  if(id===7&&!fore&&u>.703+.092*sin(y*8+z*14+x*9))return shade
  if(id===5&&fore&&u>.163+.061*sin(z*36+x*26))return '#42291e'
  return color
 }
 loft(thigh,upperCoat,[
  [kneeY-hip-r*.66,kneeZ,r*.31,r*.38],
  [kneeY-hip,kneeZ,r*.868,r*.952],
  [-hip*.39,fore?-.47*r:-.64*r,r*.94,r*1.21],
  [-hip*.275,fore?-r:r*.6,r*1.32,r*1.87],
  [-hip*.1,fore?0:r*.65,r*upper,r*(upper+.29)],
  [.036,0,r*upper*.969,r*(upper+.16)],
  [1.796*r,fore?-.181*r:-.17*r,1.28*r,1.54*r],
  [2.087*r,fore?-.283*r:-.17*r,.449*r,.675*r]
 ],{...vertical,texture:48})
 loft(knee,(u,v,x,y,z,s,h)=>u>.57+.04*sin(12*v)?color:sock,[
  [-kneeY+.74*r,(fore?.58:2.01)*r,.72*r,.84*r],
  [-kneeY+1.48*r,(fore?.09:1.34)*r,r*.85,.96*r],
  [-kneeY+2.17*r,(fore?-.36:.78)*r,r*.90,r*.91],
  [-kneeY*.437,fore?-.136*r:.39*r,r*.571,r*.64],
  [-.77*r,0,r*.734,r*.768],
  [.04*r,0,r*.964,r*1.096],
  [.82*r,0,r*.639,r*.677]
 ],{...vertical,texture:36})
 const hoof=joint(knee,0,-kneeY,(fore?.67:2.07)*r)
 const horn=camel?'#845332':id===39?'#ab8b6a':coal
 for(const toe of horse?[0]:sides){
  const w=horse?1.095:camel?.594:.482
  loft(hoof,horn,[
   [.002,r*.24,r*w*.97,r*(camel?1.603:1.397),toe*.52*r],
   [.315*r,r*.202,r*w,r*1.43,toe*.52*r],
   [1.18*r,-.255*r,r*w*.882,r*1.006,toe*.47*r],
   [1.34*r,-.372*r,r*w*.833,r*.899,toe*.451*r]
  ],{axis:'y',steps:1,sides:9})
 }
 return {thigh,knee,hoof,side,fore}
}

/// <summary>Give deer their swept branching rack, cattle short horns and unicorns a spiraled horn.</summary>
function horns(tube,head,id,w,h){
 if(id===39){
  tube(head,(u,v)=>cos(PI*2*(v+u*6.5))<-.26?'#bb7733':'#f0bd67',[
   [0,h*.77,.085,.064],[0,h+.155,.147,.047],[0,h+.334,.231,.027],[0,h+.548,.32,0]
  ],{sides:12,texture:128})
 }
 for(const side of sides){
  if(id===32){
   const main='#8c6036',tip='#d1ae75'
   tube(head,(u)=>u>.82?tip:main,[
    [side*.081,.112,0,.033],[side*.131,.279,-.031,.029],[side*.272,.428,-.092,.025],
    [side*.354,.504,-.063,.021],[side*.375,.546,.063,.017],[side*.306,.562,.193,0]
   ],fine)
   tube(head,main,[[side*.136,.278,-.035,.022],[side*.145,.355,.022,.017],[side*.119,.445,.079,0]],fine)
   for(let j=0;j<2;j++){
    const x=.267+.093*j,y=.425+.083*j,z=-.094+.091*j
    tube(head,(u)=>u>.69?tip:main,[[side*x,y,z,.022],[side*(x+.008),y+.105,z-.018,.016],[side*(x-.032),.662-.024*j,z+.028,0]],fine)
   }
  }else if(id===5||id===7){
   const bison=id===5
   tube(head,(u)=>u>.68?coal:bone,[
    [side*w*.689,h*.466,-.04,.07],[side*w*1.167,h*.604,.006,.055],
    [side*w*1.41,h*(bison?.941:.782),.046,.038],[side*w*1.38,h*(bison?1.459:1.228),.062,.002]
   ],{steps:3})
  }
 }
}
/// <summary>Fit the brows and eyes into a tapered face, a split lip and a hinged lower jaw.</summary>
function skull(api,head,id,profile,hide,shade){
 const {joint,loft,oval,eye,tube}=api
 const [w,h,len,drop]=profile.face
 const deer=id===32,horse=id===36||id===39,camel=id===16,bison=id===5,cow=id===7
 const base=bison||id===6?shade:hide
 const muzzle=bison||deer?coal:cow?'#d28f7e':camel?'#aa744a':id===39?'#b7999b':'#56443c'
 const lip=deer?chalk:camel?'#f3c997':cow?'#b37770':muzzle
 const nose=deer?.393:cow?.84:camel?.721:.649
 /// <summary>Paint through the face surface so stripes, the white blaze and eye rings follow the contours.</summary>
 function mask(u,v,x,y,z,s,k){
  const side=abs(x)/w,front=z/len,alt=y/h
  if(front>(deer?.903:cow?.792:.807)+.049*k)return muzzle
  if(deer){
   if(alt<-.39-side*.04-.38*front)return chalk
   if(((front-.246)*5)**2+((alt-.088)*3.62)**2<.56)return '#e9c292'
   if(abs(alt-.058)<.102&&front>.316&&front<.617)return shade
   return k>.64&&front>.198?shade:base
  }
  if(id===6&&front>.3&&alt>-.427)return '#53413a'
  if(cow&&side>.21+.12*sin(14*y+8*z)&&front<.65+.068*sin(y*23))return shade
  if(horse&&side<.158+.08*sin(17*z)&&k>.42)return white
  if(camel&&alt<-.56)return '#e3b685'
  if(bison&&k>.46&&front<.18)return '#4b3024'
  return base
 }
 loft(head,mask,[
  [-w*1.1,.01,w*.16,h*.263],[-w*.672,0,w*.828,h*.883],
  [0,0,w,h],[len*.232,-.015,w*.922,h*.843],
  [len*.429,-drop*.314,w*(horse?.796:.735),h*(horse?.743:.649)],
  [len*.656,-drop*.707,w*nose*(horse?1.061:.972),h*(horse?.562:.467)],
  [len*.827,-drop*.922,w*nose*1.071,h*.432],
  [len*.952,-drop,w*nose,h*.387],
  [len,-drop-.019,w*nose*.622,h*.19]
 ],{sides:22,steps:3,texture:160})
 const jaw=joint(head,0,-h*.545,.043)
 const end=-drop+h*.302
 loft(jaw,lip,[
  [-.033,.012,w*.537,h*.285],[len*.35,-.034,w*.61,h*.274],
  [len*.654,end+.008,w*nose*.879,h*.244],
  [len*.826,end-.021,w*nose*.86,h*.189],
  [len*.878,end-.022,w*nose*.45,h*.08]
 ],{sides:12,steps:2})
 const ears=[]
 for(const side of sides){
  const r=bison?.043:cow?.041:.035
  eye(head,side,.915*w,.056*h,.232*len,r,horse?'#875433':deer?'#9a632c':'#785033',1.11)
  const nostril=oval(head,coal,side*w*nose*.601,-drop+h*.091,len*.966,.18*w*nose,.113*h,.013)
  nostril.rotation.y=side*.392
  nostril.rotation.z=-side*.56
  tube(head,coal,[[side*w*nose*.96,-drop-.213*h,.81*len,.005],
   [side*w*nose*.78,-drop-.31*h,.933*len,.007],[0,-drop-.038,len*.998,.004]],fine)
  const [length,breadth]=profile.ears
  const e=joint(head,side*w*(bison?.912:.737),h*(bison?.092:cow?.226:horse?.676:.546),-.08)
  const edge=horse||bison||cow?shade:base
  loft(e,(u,v,x,y,z,s,k)=>k>.39&&u>.19&&u<.87?(deer||camel?chalk:bison?'#724738':'#976757'):u>.916?shade:edge,[
   [-.04,0,breadth*.479,.038],[.03,.019,breadth*.844,.042],
   [.56*length,.026,breadth,.035],[.826*length,.032,breadth*(deer||horse?.526:.921),.021],
   [length,.054,breadth*.058,.004]
  ],{...vertical,texture:48})
  ears.push({e,side})
 }
 if(bison){
  for(let i=-3;i<=3;i++){
   const x=i*.042
   tube(head,i%2?shade:'#42281c',[[x,-.19,.14,.059],[x,-.329,.206,.044],[x*1.04,-.538+.042*abs(i),.201,0]],fine)
  }
 }
 if(id===6||bison){
  const hood=id===6?flank(id,hide,shade):(u,v,x,y,z)=>sin(x*77+4*cos(y*78+z*29))+sin(x*83+3*sin(y*48+z*37))>0?'#553827':'#432a1e'
  loft(head,hood,[[-w,.076,w*.22,h*.22],[-.07,h*.695,w*.976,h*.534],[.066,h*.716,w*.952,h*.432],[.141,h*.575,w*.28,h*.124]],{steps:2})
 }
 if(horse)for(let j=-1;j<=1;j++){
  tube(head,id===39?['#e5aec5','#ad91cd','#80a7c5'][j+1]:soot,[
   [.035*j,h*.917,-.051,.044],[.039*j-.02,h+.009,.049,.039],[.033*j-.061,.166,.105,.031],[.022*j-.087,.06+.027*j,.173,0]
  ],fine)
 }
 horns(tube,head,id,w,h)
 return {jaw,ears}
}


/// <summary>Join the chest to the skull with a thick nape, a curved dromedary neck or a swept mane.</summary>
function ruff(api,neck,id,profile,hide,shade){
 const {tube}=api
 const [,,z,y,w,r]=profile.neck
 if(id===16){
  tube(neck,(u,v,x,y,z,s,h)=>h<-.48?'#e4b778':hide,[
   [0,0,0,w],[0,-.107,.232,.191],[0,.059,.404,.142,.153],
   [0,.32,.395,.133,.151],[0,.629,.358,.129,.14],[0,.774,.451,.119,.118],[0,y,z,r]
  ],{sides:16,steps:4})
  return
 }
 const horse=id===36||id===39
 /// <summary>Place the pale bib beneath the jaw and the dark guard hair along the crest.</summary>
 function neckColor(u,v,x,y,z,s,h){
  if(id===7)return h>.15||x<-.061?shade:hide
  if(id===32&&h<-.53)return chalk
  if(id===6&&u>.64||id===5)return shade
  return hide
 }
 tube(neck,neckColor,[
  [0,-.079,-.069,w*.92,w*.893],[0,.046,.058,w,w*1.13],
  [0,y*.419,z*.466,w*.79,w*.93],[0,y*.82,z*.786,r*1.074,r*1.22],
  [0,y,z,r,r]
 ],{sides:18,steps:3})
 if(horse){
  for(let j=0;j<9;j++){
   const t=j/8
   const front=.068+t*.429,up=.403+t*.335
   const color=id===39?['#88b2d2','#b198d3','#d7a4c3'][Math.floor(t*2.99)]:j%2?'#38231c':'#2a1d19'
   tube(neck,color,[
    [0,up-.124,front-.182,.072],[0,up-.041,front-.228,.074],
    [.091,up-.042,front-.236,.068],[.179+.077*(1-t),up-.219,front-.291,.046],
    [.17+.118*(1-t),up-.412-.064*sin(j*3.81),front-.311,.003]
   ],fine)
  }
 }
}
/// <summary>Place the tail at the dock and distinguish switches, white flags and cascading locks.</summary>
function switchTail(api,rig,id,hide,shade){
 const {joint,tube}=api
 const tail=joint(rig,0,id===6?.948:1.139,id===6?-.665:id===32?-.749:id===5?-.918:-.826)
 if(id===32||id===6){
  tube(tail,(u,v,x,y,z,s,h)=>h>.18?hide:white,[[0,0,0,.051],[0,-.034,-.114,.081],[0,-.115,-.185,.076],[0,-.221,-.192,.014]])
 }else if(id===36||id===39){
  for(let i=-2;i<=2;i++){
   const x=i*.052
   tube(tail,id===39?['#7fa5c3','#98bedd','#ae95d2','#ddb4d6','#daa6be'][i+2]:i%2?'#452923':soot,[
    [0,0,0,.061],[x*.5,-.014,-.164,.064],[x,-.142,-.284,.065],
    [x,-.398,-.368,.072],[x-.041,-.611,-.492+.03*i,.052],[x+.027,-.785+.069*sin(i*3.95),-.524+i*.051,0]
   ],fine)
  }
 }else{
  tube(tail,(u)=>u>.63?shade:hide,[[0,0,.073,.039],[0,-.057,-.13,.046],[0,-.32,-.167,.03],[0,-.531,-.174,.028],[0,-.646,-.176,.062],[.023,-.803,-.193,.009]])
 }
 return tail
}
/// <summary>Use a shared gait with species-specific withers, neck lengths, faces and hooves.</summary>
export function grazer(parent,a,rare=false){
 const api=anatomy(parent,a,rare)
 const {rig,joint,loft,finish}=api
 const {id}=a,profile=profiles[id===39?36:id]
 const hide=id===39?'#faf3eb':profile.hide,shade=id===39?'#ba9cc5':profile.shade
 const [,h,len,drop]=profile.face,[baseZ,baseY,z,y]=profile.neck
 const chest=loft(rig,flank(id,hide,shade),profile.trunk,{sides:24,steps:3,texture:192})
 if(id===5){
  // Guard hairs break the lower edge of the winter cape around both shoulders.
  for(const side of sides)for(let i=0;i<8;i++){
   const line=-.11+i*.091,x=side*(.368-.052*(i/8)**2)
   api.tube(rig,i%2?shade:'#42291e',[
    [x,.904,line,.064],[x*.96,.777,line+.018,.061],[x*.899,.68,line-.01,.048],
    [x*.755,.551+.056*sin(1.9*i),line-.089,0]
   ],fine)
  }
 }
 if(id===7){
  loft(rig,'#d99c87',[[-.697,.641,.089,.051],[-.536,.569,.133,.118],[-.402,.552,.159,.136],[-.263,.585,.091,.066]])
 }
 const neck=joint(rig,0,baseY,baseZ),head=joint(neck,0,y,z)
 ruff(api,neck,id,profile,hide,shade)
 const {jaw,ears}=skull(api,head,id,profile,hide,shade)
 const legs=sides.flatMap(side=>[true,false].map(fore=>legModel(api,rig,profile,id,side,fore,hide,shade)))
 const tail=switchTail(api,rig,id,hide,shade)
 // Solve the lean from the shoulder to the muzzle, keeping the nose just above the grass.
 const pitch=.927,reach=Math.hypot(z,y)
 const delta=baseY-.079-len*sin(pitch)-(drop+.033)*cos(pitch)
 const lean=Math.atan2(y,z)+Math.asin(min(.996,delta/reach))
 /// <summary>Plant each supporting hoof, fold the opposite leg and cant the head to chew.</summary>
 function pose(t,attention,stride,quiet,bite){
  const phase=api.root.userData.ridePhase??t*(id===5?6.8:8.64)
  const walk=min(1.38,stride),rest=(1-attention)*(quiet?.13:1)*max(0,1-walk)
  const nod=rest*max(0,sin(t*.728))**.82
  const feed=id===16?-.34*nod:nod*lean
  const mouth=(.5+.5*sin(13*t))*nod
  const idle=.019*sin(t*2.34)
  rig.position.y=.028*walk*abs(sin(phase))
  chest.scale.y=1+idle*.27
  neck.position.z=baseZ+(id===5?.183:.088)*nod
  neck.rotation.x=feed+idle+.036*walk*cos(phase*2)
  const tip=id===16?-.51*nod:pitch*nod
  head.rotation.set(tip-feed+.066*mouth+.202*bite-.06*attention,rest*(.159*sin(t*2)+.188*cos(t*1.663)),.024*sin(t*2.12))
  jaw.rotation.x=.188*mouth+.304*bite
  jaw.position.x=.013*nod*sin(13*t)
  for(const {e,side} of ears){
   const twitch=max(0,cos(2.55*t+side))**28
   e.rotation.z=-side*(profile.ears[2]-.09*attention+.203*twitch+.041*sin(t*2))
   e.rotation.y=.285*side
  }
  for(const {thigh,knee,hoof,side,fore} of legs){
   const shift=side*(fore?1:-1)*(id===16&&!fore?-1:1)
   const swing=walk*shift*sin(phase)
   const lift=max(0,shift*cos(phase))*walk
   thigh.rotation.x=-.366*swing+(fore?-.323:.284)*lift
   knee.rotation.x=(fore?.716:-.648)*lift
   hoof.rotation.x=-thigh.rotation.x-knee.rotation.x+.23*lift
  }
  tail.rotation.x=(id===32?.52:.17)*nod+.136*sin(phase)*walk
  tail.rotation.z=.227*sin(t*2.52)+.577*max(0,sin(t*1.231))**10
  if(mouth>.86)return 'grass'
  return abs(walk*cos(phase))>.807?'hoof':''
 }
 return finish(head,id===39?2.428:profile.height,[0,-drop-.037,len],pose,h*.942)
}
