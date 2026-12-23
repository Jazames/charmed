import * as T from '../vendor/three.module.js'
import {loft,cord,bead,fuse,weave,smooth,joint,tau,blend} from './surface.mjs'
import {jacket,textile,midnight,gold,ivory,denim} from './textiles.mjs'
import {bridalJewels,bridalVeil} from './bridal.mjs'
import {swing} from './motion.mjs'

// Flat pattern measurements: hem radius, drop from the belt, folds, optional second layer.
const skirts={
 bridal:[.758,1.123,14,'bridal'],
 0:[.41,.535,12],4:[.354,.437,18],5:[.663,1.089,10,'petals'],8:[.513,.355,19,'tulle'],
 9:[.362,.531,10],10:[.352,1.05,16],11:[.56,1.053,12,'bustle'],12:[.413,.832,14,'apron'],
 13:[.462,1.012,15,'petals'],14:[.306,.649,23],15:[.294,.636,10],16:[.528,.649,14],
 17:[.369,.433,17,'tulle'],20:[.338,.528,9],21:[.369,1.031,14],22:[.401,.968,14],
 23:[.362,.886,12,'apron'],24:[.569,1.033,17,'petals'],25:[.45,1.051,20,'wrap'],
 26:[.282,1.012,9],27:[.377,1.019,15,'wrap'],28:[.276,.814,8],29:[.302,.906,10]
}
/// <summary>Fit one layered skirt around the hips. Raise the front over the thighs before pedaling.</summary>
function skirt(hips,palette){
 const f=palette.style,[width,drop,folds,overlay]=skirts[f],sides=72,rows=18
 const fullness=T.MathUtils.smoothstep(width,.26,.57)
 const travel=.047+.079*fullness
 const cloth=weave(hips,'white',sides,rows,textile(palette))
 cloth.name='Skirt'
 const {position}=cloth.geometry.attributes,rest=[],seated=[]
 const outer=overlay&&weave(hips,'white',sides,rows,textile(palette,1))
 const binding=[]
 if(outer)outer.name='Overskirt'
 for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++){
  const a=tau*(i/sides-.5),x=Math.sin(a),z=Math.cos(a),t=1-j/rows
  if(outer){
   let fraction=1
   if(overlay==='bridal')fraction=.354+.281*(1-z)+.037*Math.cos(8*a)
   if(overlay==='petals')fraction=.63+.116*Math.cos(6*a)
   if(overlay==='bustle')fraction=.25+.63*(1-z)*.5+.082*Math.cos(8*a)
   if(overlay==='tulle')fraction=.75+.05*Math.sin(8*a)
   if(overlay==='apron')fraction=.09+.76*T.MathUtils.smoothstep(z,.42,.52)
   if(overlay==='wrap')fraction=.55+.346*Math.sin(a)
   // Bind this point to the two base rings at the same height. Both layers
   // then share the same knee displacement, even during a sharp bend.
   const length=t*fraction,row=(1-length)*rows,start=Math.min(rows-1,Math.floor(row))
   const gap=.006+.032*length
   binding.push({index:start*(sides+1)+i,mix:row-start,dx:x*gap,dz:z*gap})
  }
  const fold=Math.cos(a*folds+.33*t),flounce=f==='bridal'||[5,11,16,8].includes(f)
  const flare=Math.pow(t,flounce?.6:.89)
  const extra=(.002+.022*t)*fold
  const w=Math.max(.166+(width-.166)*flare,.174+.077*Math.sin(Math.min(1,t*4.5)*1.57))+extra
  const hem=f===20?.056*Math.cos(9*a):f===14?.048*Math.cos(22*a):.009*fold
  const y=.14-t*(drop-.038-hem)
  // Keep both the base and the overskirt tucked inside the belt until its bottom edge.
  const tuck=T.MathUtils.smoothstep(t,0,.126)
  const flareRadius=.173+(w-.173)*tuck
  rest.push({side:x,front:z,y,radius:flareRadius,flow:t*t,fold:Math.sin(3*a+t*2.4)})
  const r=.166+(.155+Math.min(.079,(width-.28)*.46))*Math.sin(t*1.84)+extra
  const front=Math.max(0,z)
  const seatedRadius=.173+(r-.173)*tuck
  seated.push([seatedRadius*x,.14-t*(.426-.16*front)+.044*front*Math.sin(Math.PI*t),seatedRadius*z*(.858-.008*tuck)+.24*t*tuck])
 }
 /// <summary>Anchor the belt and carry motion down the layers in proportion to their actual hanging length.</summary>
 return function poseSkirt(sit,legs,dance,{stride,swish,twist}){
  const sway=T.MathUtils.clamp(swish,-1.12,1.12)
  const roll=sway*(.026+.022*fullness)
  const turn=(.13+.09*fullness)*(sway-.49*twist)
  const rise=.019*sway*sway+.012*twist*twist
  for(let i=0;i<rest.length;i++){
   const {side,front,y,radius,flow,fold}=rest[i],[a,b,c]=seated[i]
   // The upper folds follow the step first. At the hem, inertia carries the
   // pleats past the centerline while the next foot is already advancing.
   const angle=turn*flow,cos=Math.cos(angle),sin=Math.sin(angle)
   const across=side*cos+front*sin,along=front*cos-side*sin
   const wave=fold*twist
   const width=radius+flow*(.012*wave+radius*dance*.15)
   const offset=flow*travel*(sway+(stride-sway)*(1-flow))
   const x=width*across+offset
   const height=y+flow*(rise-roll*across+.012*wave+.075*dance)
   // Sample both leg segments at this height. Widen the oval only on the
   // side of the body where cloth would otherwise intersect a moving knee.
   let depth=width*.858
   if(height<0&&sit<1)for(const {knee,ankle} of legs){
    const above=height>=knee.y
    const reach=above?knee.z*height/knee.y:
     T.MathUtils.lerp(knee.z,ankle.z,T.MathUtils.clamp((height-knee.y)/Math.min(-.001,ankle.y-knee.y),0,1))
    depth=Math.max(depth,.174+1.31*(along<0?-reach:reach)+Math.abs(offset)*.65)
   }
   // The wedding train fans out behind the dancer without moving the front toward her partner.
   if(f==='bridal'&&along<0)depth+=.37*flow*along*along
   const z=depth*along
   position.setXYZ(i,x+(a-x)*sit,height+(b-height)*sit,z+(c-z)*sit)
  }
  smooth(cloth,sides)
  if(!outer)return
  const surface=outer.geometry.attributes.position
  for(let i=0;i<binding.length;i++){
   const {index,mix,dx,dz}=binding[i],next=index+sides+1
   surface.setXYZ(i,
    T.MathUtils.lerp(position.getX(index),position.getX(next),mix)+dx,
    T.MathUtils.lerp(position.getY(index),position.getY(next),mix),
    T.MathUtils.lerp(position.getZ(index),position.getZ(next),mix)+dz)
  }
  smooth(outer,sides)
 }
}
/// <summary>Curve a short traveling cape from the neck to the hem, printed on both faces.</summary>
function cape(body,palette){
 const knot=joint(body,0,.583,-.096),fall=swing(knot,38)
 const m=weave(knot,'white',32,18,textile(palette)),p=m.geometry.attributes.position
 for(let j=0;j<=18;j++)for(let i=0;i<=32;i++){
  const t=1-j/18,x=i/16-1
  p.setXYZ(j*33+i,x*(.181+.24*t),-t*(.904+.046*Math.cos(9*x)),
   -.05-.121*t+.107*x*x+.034*Math.sin(12*x))
 }
 m.geometry.computeVertexNormals()
 return fall
}
/// <summary>Make a star clasp of polished metal with an inset stone.</summary>
function brooch(parent,metal,dye,x,y,z,r){
 for(let i=0;i<4;i++)bead(parent,metal,x,y,z,r*.195,i%2?r*.72:r,r*.14,i*Math.PI/4)
 bead(parent,dye,x,y,z+r*.17,r*.325,r*.421,r*.22)
}
/// <summary>Fit a short-sleeved swimming romper with mint piping, a wave stripe and a coral hibiscus.</summary>
function swimsuit(hips,body,skin,{main,trim,metal}){
 const top=joint(body),bottom=joint(hips)
 loft(top,skin,[[.586,.101,.081],[.696,.07,.064],[.799,.071,.067],[.834,.095,.084]])
 loft(top,main,[[.047,.182,.143],[.202,.161,.128],[.374,.174,.14],[.486,.208,.157,.01],
  [.562,.224,.127],[.604,.22,.108],[.642,.139,.087],[.652,.089,.078]])
 loft(top,trim,[[.628,.174,.099],[.648,.139,.09],[.66,.089,.081]])
 loft(bottom,main,[[-.107,.108,.084],[-.053,.207,.13],[.039,.217,.155],[.101,.193,.148],[.178,.169,.134]])
 for(const [y,color] of [[.235,trim],[.291,ivory]]){
  loft(top,color,[[y,.174,.14],[y+.027,.174,.14]],{shape(p,a){p.y+=.025*Math.sin(3*a)}})
 }
 for(let j=0;j<5;j++){
  const a=j*tau/5
  bead(top,'#ff695c',-.079+.037*Math.sin(a),.507+.037*Math.cos(a),.156,.022,.036,.009,-a)
 }
 bead(top,metal,-.079,.507,.166,.021,.021,.012)
 fuse(top);fuse(bottom)
 return {clearance:0}
}
/// <summary>Dress the player in separate fitted layers above and below the waist.</summary>
export function outfit(hips,body,head,skin,palette){
 if(palette.style==='swim')return swimsuit(hips,body,skin,palette)
 const {style:f,main,trim,metal}=palette,bridal=f==='bridal'
 const short=[1,3,17,18,24].includes(f),wide=f===2||f===19,wrap=[25,26,27,29].includes(f)
 const waist=joint(hips),neck=joint(body),accessories=joint(head)
 loft(neck,skin,[[.537,.122,.083],[.615,.093,.079],[.683,.068,.063],[.795,.069,.067],[.834,.097,.083]])
 if(short)loft(neck,skin,[[.131,.126,.092],[.193,.136,.099],[.312,.139,.109],[.439,.168,.121]])
 // A curved shoulder seam and modest forward shift over the rib cage anchor the sleeves.
 const edge=short?.294:.088
 loft(body,'white',[[edge,.153,.12,.006],[edge+.017,.158,.124,.007],
  [Math.max(.221,edge+.029),.15,.119,.006],[.364,.165,.13,.008],[.446,.193,.152,.016],
  [.513,.202,.148,.013],[.581,.228,.116],[.616,.219,.094],[.646,.15,.081],
  [.664,.085,.075]],{sides:48,map:jacket(palette),shape(p,a,u,uv,i){
   uv.setXY(i,a/tau+.5,(p.y-.07)/.624)
   if(wide){p.x*=1+.14*u;p.z*=1+.14*u}
  }})
 const contrast=[0,3,4,5,14,15,17,19,28].includes(f)?midnight:trim
 loft(neck,contrast,[[.643,.111,.086],[.661,.1,.086],[.684,.088,.076]])
 loft(neck,metal,[[.676,.089,.078],[.684,.089,.078]])
 if(short)loft(neck,contrast,[[edge-.004,.161,.129,.007],[edge+.029,.161,.128,.006]])
 if([0,5,8,9,11,13,16,24].includes(f)){
  cord(neck,metal,[[-.117,.632,.064],[-.085,.591,.112],[0,.53,.168],[.085,.591,.112],[.117,.632,.064]],.005)
  brooch(neck,metal,main,0,.522,.171,.043)
 }
 if([2,17,19].includes(f)){
  cord(neck,main,[[-.133,.604,.082],[-.147,.644,-.029],[-.112,.59,-.14],
   [0,.526,-.168],[.112,.59,-.14],[.147,.644,-.029],[.133,.604,.082]],.059,.42,.42)
  cord(neck,trim,[[-.121,.639,-.104],[0,.559,-.184],[.121,.639,-.104]],.014)
 }
 if([2,17,19].includes(f))for(let s of [-1,1]){
  cord(neck,ivory,[[s*.067,.654,.078],[s*.051,.578,.135],[s*.043,.434,.197]],.006)
  bead(neck,metal,s*.043,.433,.197,.009,.017,.009)
 }
 if(!skirts[f]){
  const pants=palette.trousers||([1,7,18].includes(f)?denim:f===3?midnight:main)
  loft(waist,pants,[[-.099,.11,.068],[-.064,.19,.118],[.039,.214,.152],[.123,.188,.14],[.19,.16,.119]])
  for(let s of [-1,1]){
   cord(waist,metal,[[s*.069,.127,.134],[s*.124,.079,.126],[s*.196,.059,.062]],.004)
   if([1,3,7,18].includes(f)){
    const stitching=blend(pants,metal,.32)
    cord(waist,stitching,[[s*.045,.086,-.148],[s*.051,.014,-.15],[s*.111,-.007,-.132],
     [s*.159,.018,-.102],[s*.16,.083,-.098]],.0029)
    cord(waist,stitching,[[s*.045,.086,-.148],[s*.103,.084,-.132],[s*.16,.083,-.098]],.005)
    bead(waist,metal,s*.051,.076,-.15,.005)
   }
  }
 }
 if(skirts[f])loft(waist,bridal?main:midnight,[[-.088,.133,.078],[-.036,.193,.119],[.064,.183,.136],[.116,.161,.124]])
 const sash=wrap||[10,21,24].includes(f)
 const belt=sash?trim:contrast
 loft(waist,belt,[[.103,.212,.174],[.126,.2,.161],[.19,.18,.15],[sash?.26:.205,.177,.146]])
 for(let [y,w,d] of [[.103,.214,.176],[sash?.245:.189,.182,.153]])loft(waist,metal,[[y,w,d],[y+.009,w,d]])
 if(bridal)bridalJewels(waist,neck,accessories,metal)
 else brooch(waist,metal,main,0,.149,.169,.046)
 if([0,1,3,4,14,17,18,19].includes(f)){
  const chain=[[.033,.151,.157],[.093,.103,.163],[.158,.084,.132],[.209,.094,.058],[.183,.151,-.011]]
  cord(waist,metal,chain,.005)
  for(const point of chain.slice(1,-1))bead(waist,metal,...point,.009)
 }
 if([0,1,3,17,18,19].includes(f)){
  // Individual shoulder bands frame the printed front like a short stage jacket.
  for(let s of [-1,1]){
   cord(neck,contrast,[[.111*s,.555,.114],[.144*s,.621,.074],[.165*s,.643,.009],
    [.168*s,.614,-.061],[.152*s,.573,-.084]],.016,.4,.43)
   for(let i=0;i<3;i++)bead(neck,metal,s*(.144+.008*i),.63+i*.009,.084-i*.027,.008)
  }
 }
 if([0,5,8,11,13,24].includes(f)){
  cord(accessories,metal,[[-.18,.104,.111],[-.129,.133,.176],[0,.138,.21],[.129,.133,.176],[.18,.104,.111]],.009)
  for(let j=-2;j<=2;j++){
   const x=j*.046
   brooch(accessories,metal,main,x,.157-.015*Math.abs(j),.212-x*x*1.7,.052-.011*Math.abs(j))
  }
 }else if([23,25,26,27,28,29].includes(f)){
  for(let j=0;j<6;j++){
   const a=j*tau/6
   bead(accessories,j%2?ivory:main,-.18+.034*Math.sin(a),.082+.034*Math.cos(a),.124,.021,.028,.017,-a)
  }
  bead(accessories,gold,-.18,.082,.14,.02)
 }else if([1,3,4,17,18,19].includes(f)){
  for(let j=0;j<2;j++)cord(accessories,j?main:metal,[[.14,.108-j*.027,.178],[.18,.126-j*.027,.131],[.196,.133-j*.027,.08]],.007)
 }
 if(wrap||f===16||f===8){
  for(let s of [-1,1])bead(waist,main,s*.094,.176,-.172,.1,.084,.048,s*.47)
  bead(waist,metal,0,.174,-.197,.044)
 }
 if(palette.uniform!=null)uniformTrim(neck,accessories,palette)
 fuse(waist);fuse(neck);fuse(accessories)
 return {clearance:({bridal:.144,5:.137,8:.201,11:.102,16:.069,24:.041,17:.035,0:.034,4:.024})[f]||0,
  drape:skirts[f]?skirt(hips,palette):null,train:bridal?bridalVeil(hips,head,palette.tied):f===9?cape(body,palette):null}
}

/// <summary>Fit historical and modern silhouettes over the articulated jacket and riding clothes.</summary>
function uniformTrim(body,hat,{uniform,metal,main,trim}){
 const dark='#262137'
 if(uniform>=4){
  if(uniform===4){
   loft(hat,main,[[.084,.287,.283],[.156,.33,.319],[.22,.259,.254],[.286,.024,.024]])
   bead(hat,dark,0,.08,.208,.231,.019,.176)
  }else{
   loft(hat,main,[[.062,.301,.303],[.132,.285,.291],[.239,.242,.242],[.313,.141,.136],[.33,.012,.012]])
   loft(hat,trim,[[.061,.307,.307],[.104,.299,.304]])
   for(let i=0;i<14;i++){
    const a=i*2.4
    bead(hat,i%3?trim:metal,.253*Math.cos(a),.161+.049*Math.sin(i),.249*Math.sin(a),.05,.031,.043,a)
   }
  }
  bead(hat,metal,0,.139,.303,.033,.041,.014)
  for(const side of [-1,1])bead(body,trim,side*.204,.603,0,.094,.039,.124,side*-.24)
  return
 }
 for(const side of [-1,1]){
  bead(body,metal,side*.224,.593,.008,.103,.066,.143,side*-.26)
  if(uniform>=2)for(let k=-2;k<=2;k++)
   cord(body,metal,[[side*.254,.593,k*.034],[side*.308,.569,k*.034],[side*.315,.509,k*.034]],.009)
 }
 if(uniform<2){
  const steel=uniform?'#9bb2cf':'#c78945'
  loft(hat,steel,[[.079,.267,.275],[.12,.274,.283],[.237,.252,.264],[.304,.184,.186],[.333,.012,.013]])
  loft(hat,metal,[[.079,.277,.289],[.107,.279,.289]])
  for(let j=0;j<5;j++){
   const y=.204+j*.071,w=.17+.016*j
   loft(body,steel,[[y,w,.157+j*.008,.012],[y+.066,w-.012,.151+j*.008,.012]])
   loft(body,metal,[[y,w+.002,.16+j*.008,.012],[y+.008,w+.002,.16+j*.008,.012]])
  }
  if(!uniform){
   for(let j=-6;j<=6;j++)bead(hat,main,0,.414-j*j*.004,j*.044,.042,.118,.043)
   for(const side of [-1,1])bead(hat,metal,.217*side,-.036,.112,.04,.14,.077)
  }else{
   bead(hat,main,.048,.396,-.106,.061,.153,.09,-.45)
   bead(hat,metal,0,.118,.287,.031,.054,.018)
   cord(body,main,[[0,.226,.188],[0,.386,.215],[0,.534,.213]],.026)
  }
 }else if(uniform===2){
  loft(hat,dark,[[.088,.272,.284],[.403,.32,.31],[.422,.008,.009]])
  for(const y of [.123,.374])loft(hat,metal,[[y,.265+y*.16,.288+y*.075],[y+.021,.269+y*.16,.288+y*.075]])
  bead(hat,dark,0,.085,.205,.251,.022,.158)
  bead(hat,trim,-.196,.493,.162,.068,.171,.07,.34)
  bead(hat,metal,0,.241,.307,.066,.09,.016)
  for(let i=0;i<5;i++){
   const y=.263+.068*i,z=.161+.009*Math.sin(i*.6)
   cord(body,metal,[[-.15,y,.106],[0,y-.019,z+.018],[.15,y,.106]],.009)
   for(const side of [-1,1])bead(body,metal,side*.143,y,.114,.016)
  }
 }else{
  bead(hat,main,0,.109,0,.433,.027,.405)
  loft(hat,main,[[.109,.286,.289],[.306,.24,.252],[.326,.022,.026]])
  loft(hat,metal,[[.115,.289,.291],[.15,.284,.287]])
  cord(body,trim,[[-.18,.589,.108],[0,.547,.186],[.18,.589,.108]],.032)
  cord(body,'#935535',[[.17,.582,.129],[.05,.409,.188],[-.135,.166,.144]],.031)
 }
}
