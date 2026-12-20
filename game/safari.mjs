import {anatomy} from './anatomy.mjs'

const sides=[-1,1]
const {sin,cos,abs,max,PI}=Math
const black='#211b19',ivory='#f3e5ce',orange='#cf702b',tawny='#c68c4d'
const skin='#827e79',hide='#8c8174',horn='#dcc9a6',mane='#693c25'
const vertical={axis:'y',sides:13,steps:2,texture:64},fine={sides:7,steps:1},detail={axis:'y',steps:2,sides:10,texture:56}
/// <summary>Vary each stripe's width and bend, forking the longer marks before they taper out.</summary>
function tigerFur(u,v,x,y,z,s,h){
 const flank=1-h
 if(h<-.776+.073*sin(9*z))return ivory
 const line=z*6.5+.19*sin(14*z+3*flank)+flank*(z*.8+.24)+.1*sin(9*flank+z*11)
 const n=Math.round(line),gap=line-n,tip=1.45+.34*sin(7.5*n)
 if(flank<tip&&(abs(gap)<.21*(1-(flank/tip)**3)||n%2===0&&abs(gap+.31*flank)<.06))return black
 if(h<-.49)return '#edac66'
 return h>.69?'#b1561d':orange
}
/// <summary>Split the dark facial bars around the eye, cheek ruff, whisker pads and nose bridge.</summary>
function tigerMask(u,v,x,y,z,s,h){
 const w=abs(x)
 if(z<-.095)return tigerFur(u,v,x,y,z,s,h)
 if(y>.105){
  const line=z+.91*w
  if(w<.019&&z<.146||abs(line-.09)<.022||abs(line-.189)<.018||abs(line-.26)<.02)return black
  if(z>.153&&w>.07)return ivory
 }
 if(y<-.155)return ivory
 if(w>.18&&z<.171){
  if(sin(48*y-12*z+sin(13*z))>.43)return black
  if(y<-.032)return ivory
 }
 if(z>.134&&w>.064&&y<.108){
  if(y<.038&&abs(w-.097+.37*y)<.019)return black
  return ivory
 }
 return orange
}
/// <summary>Pick out the ochre bridge, pale lids and tear lines of a lion.</summary>
function lionFace(u,v,x,y,z,s,h){
 if(h<-.61)return '#e3b67e'
 const w=abs(x)
 if(z>.157&&w>.069&&w<.188&&y<.084){
  if(y<.035&&abs(w-.088+.246*y)<.014)return '#50311e'
  if(y>-.023)return '#e8ba81'
 }
 return z>.204&&w<.064?'#b27537':tawny
}
/// <summary>Continue the short hair of a lion's ruff into irregular locks of longer, darker hair.</summary>
function lionMane({loft,tube},head){
 loft(head,(u,v,x,y,z,s,h)=>h<-.38?'#512e21':sin(v*107+5*z)>.52?'#985830':mane,[
  [-.59,-.12,.15,.2],[-.4,-.072,.39,.43],[-.18,-.034,.456,.485],[.009,-.058,.368,.369],[.087,-.082,.276,.317]
 ],{sides:24})
 for(let i=0;i<27;i++){
  const a=2*PI*i/27,x=sin(a),y=cos(a),spread=.402+.043*sin(i*2.3)
  tube(head,y<-.4?'#532e1c':['#774025','#995630','#874621'][i%3],[
   [.246*x,.24*y,.053,.071],[.349*x,.34*y-.051,-.029,.084],
   [spread*x,spread*y-.102,-.185,.06],[x*(spread+.061),y*(spread+.063)-.16,-.26-.098*sin(i),.002]
  ],{sides:6,steps:2})
 }
}
/// <summary>Build the large cats around a narrow waist, deep shoulder blades and a forward-set binocular gaze.</summary>
function cats(model,tiger){
 const {rig,joint,loft,tube,oval,eye}=model
 const coat=tiger?orange:tawny
 const body=joint(rig,0,.855,-.075)
 loft(body,tiger?tigerFur:(u,v,x,y,z,s,h)=>h<-.59?'#eaca99':tawny,[
  [-.856,.043,.061,.093],[-.76,.04,.245,.264],[-.59,.041,.317,.324],[-.32,.071,.256,.276],
  [-.082,.023,.272,.311],[.238,-.009,.302,.356],[.492,.024,.315,.402],[.657,.065,.25,.355],[.746,.125,.124,.21]
 ],{sides:20,texture:160})
 const neck=joint(rig,0,.962,.38)
 loft(neck,tiger?tigerFur:mane,[[-.203,.007,.224,.259],[.02,.038,.307,.32],[.25,.126,.277,.303],[.46,.192,.185,.193]])
 const head=joint(neck,0,.224,.406)
 if(!tiger)lionMane(model,head)
 loft(head,tiger?tigerMask:lionFace,[
  [-.272,-.004,.082,.104],[-.181,.009,.221,.218],[-.045,.012,.277,.274],
  [.074,.009,.263,.245],[.168,.007,.207,.18],[.237,-.014,.143,.122],[.318,-.06,.094,.074],[.348,-.079,.054,.036]
 ],{texture:160,sides:20})
 const jaw=joint(head,0,-.147,.119)
 loft(jaw,ivory,[[-.106,-.012,.097,.031],[.009,-.041,.143,.077],[.149,-.039,.11,.07],[.21,-.033,.072,.03]])
 const ears=[]
 for(const side of sides){
  const ear=joint(head,side*(tiger?.203:.269),tiger?.156:.248,tiger?-.052:.035)
  ears.push(ear)
  loft(ear,(u,v,x,y,z,s,h)=>h>.32&&abs(s)<.74&&y>.046&&y<.151?'#96695a':tiger&&h<-.64&&y>.059&&y<.115?ivory:tiger?black:'#8b502f',[
   [-.02,0,.076,.056],[.08,-.007,.098,.052,.029*side],[.135,-.021,.074,.038,.035*side],[.175,-.047,.016,.008,.037*side]
  ],vertical)
  eye(head,side,.128,.038,.235,.041,tiger?'#b57a2b':'#aa792d',.565)
  tube(head,black,[[.083*side,.062,.254,.003],[.122*side,.074,.222,.008],[.176*side,.061,.177,.003]],fine)
  loft(head,tiger?ivory:'#edd4a6',[
   [.16,-.116,.06,.041,.061*side],[.259,-.113,.099,.089,.081*side],[.341,-.127,.081,.065,.074*side],[.383,-.128,.023,.025,.057*side]
  ],{sides:12,steps:2})
  for(let i=0;i<3;i++){
   const k=.103+.013*i,y=-.109-.016*i
   oval(head,'#64452f',side*k,y,.358-.009*i,.006)
   tube(head,'#eee5cb',[[side*k,y,.339,.0034],[side*.215,y-.005*i,.343-.013*i,.0028],[side*(.33-.02*i),y-.027*i,.31-.048*i,.001]],fine)
  }
 }
 loft(head,tiger?'#543332':'#302222',[[-.124,.363,.022,.014],[-.08,.354,.08,.036],[-.047,.336,.073,.028]],detail)
 const tail=joint(rig,0,1.023,-.811)
 tube(tail,tiger?u=>u>.94||cos(49*u)>.31?black:u>.69?ivory:orange:tawny,[
  [0,0,0,.083],[.032,-.196,-.215,.067],[.114,-.449,-.355,.057],[.235,-.698,-.526,.054],
  [.412,-.781,-.714,.051],[.576,-.757,-.811,.044],[.653,-.671,-.799,.041],[.676,-.615,-.768,.004]
 ],{sides:11,steps:3,texture:96})
 if(!tiger)tube(tail,mane,[[.566,-.766,-.808,.043],[.635,-.693,-.803,.068],[.663,-.616,-.78,.063],[.678,-.511,-.733,.003]])
 return {body,neck,head,jaw,ears,tail,height:tiger?1.54:1.69,mouth:[0,-.168,.36],crown:tiger?.279:.423}
}
/// <summary>Sweep the stripes across the shoulder and turn them backwards over the croup.</summary>
function zebraPelt(u,v,x,y,z,s,h){
 if(h<-.57+.074*sin(z*14))return ivory
 const bend=max(0,-z-.16)*1.86
 const line=7.4*z+(.23-bend)*(1-h)*1.91+.13*sin(7*z+3*h)+.093*cos(18*z-3*h)
 return cos(2*PI*line)>.02-.26*h||h>.994?black:ivory
}
/// <summary>Contrast the striped face and arched nape of a plains zebra with a solid muzzle and upright mane.</summary>
function zebra(model){
 const {rig,joint,loft,tube,oval,eye}=model
 const body=joint(rig,0,1.08,-.094)
 loft(body,zebraPelt,[
  [-.801,.011,.041,.121],[-.744,-.001,.229,.311],[-.59,.003,.314,.404],[-.313,-.033,.328,.37],
  [-.042,-.053,.348,.393],[.255,-.051,.341,.396],[.504,.004,.303,.401],[.653,.039,.214,.28],[.731,.073,.072,.177]
 ],{texture:160,sides:22})
 const neck=joint(rig,0,1.201,.31)
 loft(neck,(u,v,x,y,z,s,h)=>cos(58*y+4*z-3*h)>-.14?black:ivory,[
  [-.284,.116,.149,.146],[-.096,.074,.267,.334],[.117,.061,.234,.341],[.32,.17,.191,.273],[.525,.272,.158,.207],[.665,.377,.102,.153]
 ],{axis:'y',texture:132})
 loft(neck,(u,v,x,y,z,s,h)=>cos(51*y+8*z)>-.51?black:'#e0d7c5',[
  [-.064,-.251,.033,.082],[.197,-.249,.043,.153],[.427,-.125,.052,.172],[.647,.079,.046,.209],[.752,.188,.036,.153],[.794,.284,.02,.083]
 ],vertical)
 const head=joint(neck,0,.563,.414)
 loft(head,(u,v,x,y,z,s,h)=>{
  if(z>.315)return '#403b38'
  if(h<-.72)return ivory
  return sin(81*abs(x)+34*z+8*y)>.04?black:ivory
 },[
  [-.173,0,.082,.122],[-.043,.001,.192,.221],[.092,-.043,.207,.215],[.183,-.084,.156,.179],
  [.283,-.191,.13,.127],[.377,-.254,.137,.117],[.469,-.292,.115,.088],[.504,-.294,.065,.049]
 ],{texture:128})
 const jaw=joint(head,0,-.183,.071)
 loft(jaw,(u,v,x,y,z)=>z>.229?'#33302e':ivory,[[0,.02,.108,.087],[.149,-.091,.108,.079],[.315,-.189,.097,.053],[.395,-.185,.065,.026]])
 loft(jaw,'#5c3732',[[.02,.028,.073,.033],[.157,-.034,.096,.046],[.306,-.144,.081,.031],[.382,-.161,.037,.019]],{steps:2,sides:10})
 const ears=[]
 for(const side of sides){
  const ear=joint(head,side*.116,.132,-.073)
  ears.push(ear)
  loft(ear,(u,v,x,y,z,s,h)=>h>.55&&u<.71?'#806d61':u>.72||abs(s)>.89?black:ivory,[
   [0,0,.042,.054],[.136,-.027,.089,.045],[.238,-.031,.064,.041],[.301,-.023,.01,.008]
  ],vertical)
  eye(head,side,.167,.005,.159,.039,'#78462b',.978)
  oval(head,black,.105*side,-.232,.435,.023,.032,.042).rotation.y=.57*side
 }
 const tail=joint(rig,0,1.243,-.829)
 tube(tail,u=>u>.47||cos(32*u)>.1?black:ivory,[[0,0,0,.056],[0,-.245,-.096,.047],[.02,-.555,-.104,.041],[.075,-.774,-.122,.08],[.094,-.94,-.16,.041],[.107,-1.037,-.138,.003]])
 return {body,head,neck,jaw,tail,ears,height:2.22,mouth:[0,-.352,.463],crown:.228}
}
/// <summary>Build light and dark creases into thick skin along the chest, neck and hips.</summary>
function hideFolds(u,v,x,y,z,s,h){
 if(h<-.77)return '#675f55'
 const band=z+.052*sin(h*3+z*6)
 return abs(band+.464)<.016||abs(band-.333)<.019||abs(band-.568)<.014?'#665d52':h>.63?'#998e80':hide
}
/// <summary>Shape a white rhino's shoulder hump, twin horns, ears and broad grazing lip.</summary>
function rhino(model){
 const {rig,joint,loft,eye,oval}=model
 const body=joint(rig,0,.917,-.138)
 loft(body,hideFolds,[
  [-.961,.016,.137,.172],[-.847,.03,.375,.39],[-.683,.017,.433,.481],[-.379,-.013,.475,.486],
  [-.081,-.021,.489,.484],[.221,.052,.434,.534],[.449,.106,.408,.589],[.619,.057,.362,.496],[.827,.003,.271,.316]
 ],{texture:160,sides:22})
 const neck=joint(rig,0,.974,.452)
 loft(neck,hideFolds,[[-.228,.069,.352,.412],[.005,.037,.391,.43],[.224,-.005,.332,.369],[.446,-.036,.218,.259]])
 const head=joint(neck,0,.014,.342)
 loft(head,(u,v,x,y,z,s,h)=>z>.493?'#736659':h>.74?'#a49785':hide,[
  [-.213,.036,.161,.173],[-.069,.048,.293,.316],[.105,.018,.298,.283],[.276,-.051,.231,.214],
  [.422,-.119,.229,.215],[.551,-.149,.236,.194],[.635,-.205,.201,.108],[.661,-.243,.149,.057]
 ])
 const jaw=joint(head,0,-.194,.058)
 loft(jaw,'#716558',[[-.126,.046,.146,.074],[.064,.009,.212,.099],[.283,-.073,.161,.096],[.461,-.13,.189,.064],[.553,-.129,.149,.034]])
 for(const [y,z,r] of [[.136,.217,.077],[-.037,.462,.146]]){
  loft(head,(u,v,x,y,z,s,h)=>u<.22?'#8c7b64':u<.52?'#b29e81':horn,[
   [y,z,r*1.13,r*1.17],[y+r*.86,z+.031,r*.74,r*.76],[y+r*1.99,z+.084,r*.468,r*.48],
   [y+r*3.05,z+.086,r*.183,r*.213],[y+r*3.77,z+.034,.003,.003]
  ],vertical)
 }
 loft(jaw,'#5c3732',[[.028,.033,.093,.039],[.263,-.008,.102,.064],[.471,-.081,.139,.042],[.535,-.094,.113,.01]],{steps:2,sides:10})
 const ears=[]
 for(const side of sides){
  const ear=joint(head,.194*side,.221,-.103)
  ears.push(ear)
  loft(ear,(u,v,x,y,z,s,h)=>h>.43&&u>.23?'#493f39':hide,[[0,0,.059,.062],[.13,-.024,.094,.073],[.209,-.061,.081,.05],[.28,-.101,.011,.017]],vertical)
  eye(head,side,.276,.041,.157,.035,'#63391f',1.09)
  oval(head,'#493d34',side*.211,-.119,.555,.031,.043,.061).rotation.y=.69*side
 }
 const tail=thinTail(model,.996,-1.063,hide)
 return {body,neck,head,jaw,tail,ears,height:1.622,mouth:[0,-.289,.626],crown:.373}
}
/// <summary>Hang a slender tail just behind the haunches, with a coarse switch at its tip.</summary>
function thinTail({joint,rig,tube},y,z,coat){
 const tail=joint(rig,0,y,z)
 tube(tail,u=>u>.68?black:coat,[[0,0,0,.064],[0,-.18,-.074,.032],[0,-.47,-.076,.025],[.035,-.621,-.092,.047],[.058,-.791,-.117,.005]])
 return tail
}
/// <summary>Make the broad, thin fan of an African elephant ear. Creases radiate out from the hinge.</summary>
function earFan(u,v,x,y,z,s,h){
 const width=abs(x)
 if(u<.098||u>.92||abs(s)>.947)return '#706b69'
 if(h>.07){
  const vein=sin(31*Math.atan2(y,width)+2.1*sin(9*x+y*7))
  if(vein>.931&&width>.074)return '#776b67'
  if(vein<-.96)return '#998c84'
  if(width<.34&&abs(y)<.388)return '#8d7772'
 }
 return skin
}
/// <summary>Give the elephant a concave back, fan ears, ivory tusks and a trunk that can reach and curl.</summary>
function elephant(model){
 const {rig,joint,loft,tube,eye,oval}=model
 const body=joint(rig,0,1.163,-.134)
 loft(body,(u,v,x,y,z,s,h)=>h<-.7?'#736d69':h>.704?'#968e83':skin,[
  [-.956,.037,.075,.146],[-.86,.061,.352,.47],[-.675,.038,.464,.596],[-.421,-.06,.514,.622],
  [-.104,-.093,.552,.619],[.223,-.059,.508,.639],[.511,.026,.49,.653],[.724,.036,.389,.526],[.886,.101,.222,.275]
 ],{sides:22})
 const neck=joint(rig,0,1.436,.394)
 loft(neck,skin,[[-.208,-.021,.32,.34],[.069,-.016,.398,.413],[.411,.083,.291,.24]])
 const head=joint(neck,0,.025,.326)
 loft(head,(u,v,x,y,z,s,h)=>h<-.67?'#736962':h>.68?'#968e84':skin,[
  [-.316,.041,.145,.146],[-.219,.056,.342,.374],[-.061,.065,.421,.452],[.121,.066,.384,.434],
  [.248,.071,.293,.39],[.348,.038,.183,.271],[.418,-.057,.13,.14],[.459,-.089,.09,.046]
 ],{sides:22})
 const ears=[]
 for(const side of sides){
  const ear=joint(head,.287*side,.042,-.148)
  ears.push(ear)
  loft(ear,earFan,[
   [-.627,-.174,.029,.014,.161*side],[-.528,-.144,.126,.044,.195*side],[-.413,-.103,.215,.05,.238*side],
   [-.229,-.046,.325,.053,.311*side],[-.117,-.021,.364,.054,.319*side],[.126,-.068,.401,.049,.314*side],
   [.268,-.071,.37,.046,.279*side],[.392,-.094,.284,.041,.25*side],[.438,-.104,.106,.019,.248*side]
  ],{axis:'y',sides:16,steps:2,texture:128})
  eye(head,side,.292,.005,.244,.044,'#734122',.918)
  tube(head,'#635e5b',[[.237*side,.036,.303,.012],[.276*side,.062,.264,.023],[.345*side,.044,.191,.009]])
  tube(head,ivory,[[.186*side,-.157,.201,.092],[.217*side,-.302,.325,.075],[.251*side,-.466,.53,.041],[.269*side,-.474,.682,.022],[.279*side,-.399,.801,.003]],{sides:12,steps:4})
 }
 const trunk=[]
 let link=head
 const radii=[.157,.137,.121,.107,.093,.081,.068,.055]
 for(let k=0;k<7;k++){
  link=joint(link,0,k?-.157:-.062,k?0:.328)
  trunk.push(link)
  const base=radii[k],tip=radii[k+1]
  loft(link,(u,v,x,y,z,s,h)=>cos(y*125+1.53*h)>.597?'#68615c':skin,[
   [-.197,0,tip*.721,tip*.721],[-.164,0,tip,tip],[-.076,0,(tip+base)*.5,(tip+base)*.5],
   [-.009,0,base,base],[.037,-.01,base*.76,base*.83]
  ],{axis:'y',sides:11,steps:2,texture:48})
 }
 for(const side of sides)oval(link,'#423e3c',side*.023,-.197,0,.013,.008,.019)
 const jaw=joint(head,0,-.238,.064)
 loft(jaw,'#786e68',[[-.164,.038,.198,.085],[.084,-.071,.142,.094],[.245,-.127,.051,.021]])
 return {body,neck,head,jaw,ears,trunk,tail:thinTail(model,1.374,-1.034,skin),height:2.03,mouth:[0,-.323,.339],crown:.516}
}
/// <summary>Carry the pattern from the shoulder down past the hock, keeping feet distinct.</summary>
function legPaint(id,upper){
 if(id===40||id===42)return id===40?skin:hide
 if(id===43)return upper?tawny:'#c9965a'
 if(id===41)return (u,v,x,y,z,s,h)=>sin(56*y+8*z+1.4*h+.37*cos(15*y))>.04?black:ivory
 return (u,v,x,y,z,s,h)=>{
  if(upper&&h<-.78&&y<-.26)return '#e6bc8e'
  if(!upper&&y<-.224)return '#e9b674'
  return cos(43*y+11*z+1.07*sin(y*22+2*h))>.48?black:orange
 }
}
/// <summary>Shape the scapula, elbow, thigh and hock around separate joints. Keep rear limbs bent forward at the knee.</summary>
function walkingLegs({rig,joint,loft,oval},id){
 const cat=id>=43,equine=id===41,heavy=!cat&&!equine
 const [height,width,front,rear,r]={
  40:[1.253,.302,.456,-.731,.185],41:[1.133,.218,.406,-.597,.113],
  42:[.937,.304,.372,-.724,.174],43:[.912,.2,.419,-.664,.13],44:[.912,.2,.419,-.664,.13]
 }[id]
 const legs=[]
 for(const side of sides)for(const end of sides){
  const shoulder=end>0
  const upper=joint(rig,side*width,height,shoulder?front:rear)
  const kneeZ=(shoulder?-.063:.092)*(heavy?.65:1)
  const kneeY=height*(equine?.549:heavy?.513:.543)
  const upperY=kneeY-height
  const thigh=shoulder?.93:1.11,ankleRadius=r*(equine?.488:heavy?.876:.664)
  loft(upper,legPaint(id,true),[
   [upperY-r*.78,kneeZ,r*.481,r*.511],[upperY,kneeZ,r*.806,r*.855],
   [upperY*.52,kneeZ*.67,r*thigh,r*thigh*1.29],[-.061,0,r*thigh*1.121,r*thigh*1.596],
   [.112,-.025,r*thigh*.942,r*thigh*1.348],[.224,-.044,r*.4,r*.526]
  ],vertical)
  const lower=joint(upper,0,upperY,kneeZ)
  const ankleZ=shoulder?.068:heavy?-.074:-.106
  const ankleY=r*.947
  const length=kneeY-ankleY
  const hockZ=shoulder?.014:heavy?-.089:-.154
  loft(lower,legPaint(id,false),[
   [-length-.04,ankleZ,ankleRadius*.68,ankleRadius*.66],[-length,ankleZ,ankleRadius,ankleRadius*1.08],
   [-length*.64,hockZ,ankleRadius*.941,ankleRadius*1.07],[-length*.471,hockZ*.858,ankleRadius*1.01,ankleRadius*1.123],
   [-length*.17,hockZ*.306,r*.754,r*.825],[0,0,r*.788,r*.808],[r*.623,0,r*.368,r*.451]
  ],detail)
  const foot=joint(lower,0,-length,ankleZ)
  const sole=equine?'#393330':heavy?id===40?skin:hide:id===44?'#eebb78':'#cb995e'
  const fw=equine?.794:heavy?.968:1.013
  loft(foot,sole,[
   [-ankleY,r*.283,r*fw*.859,r*fw*1.082],[-ankleY*.797,r*.314,r*fw,r*fw*1.291],
   [-ankleY*.371,r*.234,r*fw*.958,r*fw*1.222],[.011,0,r*fw*.86,r*fw*.9],[.046,0,r*.449,r*.45]
  ],detail)
  if(!equine)for(let k=-1;k<=1;k++){
   const color=heavy?id===40?'#aea194':'#61584e':id===44?'#e7bd81':'#cc9e62'
   oval(foot,color,r*k*.546,-ankleY*.657,r*((cat?1.401:1.251)-.214*k*k),r*.306,r*.324,r*.383)
  }
  legs.push({upper,lower,foot,side,end,height})
 }
 return legs
}
/// <summary>Drive diagonal footfalls, folding the raised limb and keeping the sole horizontal through the planted phase.</summary>
function strideLegs(legs,phase,stride,heavy){
 for(const {upper,lower,foot,side,end,height} of legs){
  const swing=side*end*sin(phase)*stride
  const lift=max(0,-side*end*cos(phase))*stride
  upper.rotation.x=swing*(heavy?.272:.382)-end*lift*.162
  lower.rotation.x=end*lift*(heavy?.43:.716)
  upper.position.y=height+lift*(heavy?.066:.047)+.014*abs(swing)
  foot.rotation.x=-upper.rotation.x-lower.rotation.x+lift*.208
 }
}
const trunkCurve=[-.143,.072,.061,-.048,-.231,-.397,-.529]
/// <summary>Share the gait cycle across the five southern mammals and layer species-specific feeding and resting motion above it.</summary>
export function safari(parent,a,rare){
 const model=anatomy(parent,a,rare)
 const {id}=a,cat=id>=43,heavy=id===40||id===42
 const animal=cat?cats(model,id===44):id===41?zebra(model):id===42?rhino(model):elephant(model)
 const {body,neck,head,jaw,tail,ears,trunk,height,mouth,crown}=animal
 const legs=walkingLegs(model,id),base=head.position.y
 /// <summary>Lower the neck to graze, perk the ears when called and lift the trunk for a bite.</summary>
 function pose(t,attention,stride,quiet,bite){
  const phase=t*(heavy?6.34:cat?9.2:8.4),step=sin(phase)*stride
  const idle=quiet?0:(1-attention)*max(0,1-stride)
  const bow=max(0,cos(t*.92))**4*idle
  const breath=.013*sin(3.7*t)
  body.scale.y=1+breath
  body.rotation.z=.037*step
  strideLegs(legs,phase,stride,heavy)
  neck.rotation.x=(id===41?1.655:id===40?.13:.778)*bow
  if(id===41)neck.scale.y=1+.134*bow
  head.position.y=base+breath+.031*abs(step)
  head.rotation.set((id===41?-.34:.176)*bow-.08*attention+.188*bite,.31*idle*sin(t*1.39),.039*sin(t*1.51))
  jaw.rotation.x=(cat?.382:.156)*bite+.041*bow*(1+sin(t*14))
  ears.forEach((ear,i)=>{
   const side=sides[i]
   ear.rotation.y=side*(id===40?.25+.31*sin(t*3.36):.37-.24*attention+.204*sin(t*2.59))
   ear.rotation.z=-side*(id===40?.035:.295+max(0,sin(t*3.77+i))**11*.258)
  })
  tail.rotation.z=(cat?.136:.344)*sin(t*2.56)
  tail.rotation.y=.247*sin(t*1.78)
  tail.rotation.x=.115*sin(t*2.11)
  trunk?.forEach((link,i)=>{
   link.rotation.z=.071*sin(t*2.43-.43*i)
   link.rotation.x=trunkCurve[i]-.067*sin(t*2.83-i*.471)-bite*(i<3?.251:.631)
  })
  return abs(step)>.78?(cat?'step':'hoof'):bow>.87?(cat?'sniff':'grass'):''
 }
 return model.finish(head,height,mouth,pose,crown)
}
