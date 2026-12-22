import * as T from './vendor/three.module.js'
import {part,box,tube,group,rod,batchParts,release} from './art.mjs'
import {colors,shades,teacher,garmentStyle} from './rules.mjs'
import {station,ornament} from './finery.mjs'
import {fuse} from './player/surface.mjs'
import {createPlayer} from './player/player.mjs'
import {oak,wood,gold,cream,jade,wine,ink,sides,tau,lamp,plant,surface} from './castleArt.mjs'
import {localPoint,places} from './castlePlan.mjs'
import {berths,bowls} from './residents.mjs'
import {showcase} from './clothing/wardrobe.mjs'

/// <summary>Give the table turned legs, a brass lip and a solid top.</summary>
function table(g,x,z,w,d,y=1,c=oak){
 for(const i of sides)for(const j of sides){
  tube(g,wood,x+i*(w-.19),y/2,z+j*(d-.18),.086,y/2,.086)
  tube(g,gold,x+i*(w-.19),.15,z+j*(d-.18),.101,.053,.101)
 }
 box(g,gold,x,y-.093,z,w-.036,.07,d-.036)
 box(g,c,x,y,z,w,.082,d)
}
/// <summary>Make a cushioned wing chair facing the reading table.</summary>
function chair(g,x,z,angle,c,scale=1){
 const seat=group(g,x,0,z);seat.rotation.y=angle;seat.scale.setScalar(scale)
 box(seat,wood,0,.29,0,.5,.23,.5)
 box(seat,c,0,.58,0,.56,.125,.54)
 box(seat,c,0,1.04,-.5,.55,.64,.15).rotation.x=-.12
 part(seat,c,0,1.59,-.56,.56,.25,.175)
 for(const i of sides){
  part(seat,c,i*.54,.86,0,.14,.19,.63)
  part(seat,gold,i*.29,1.24,-.34,.043)
 }
}
/// <summary>Build the raised royal bed and embroidered covers at the center of a bedroom.</summary>
function royalBed(g,princess){
 const c=princess?'#a34067':'#254765',trim=princess?'#e991a0':'#278383',z=princess?-.5:-1
 const bed=group(g,0,0,z)
 surface(g,0,z,6,6,'rug',princess?'#742d60':'#265572',trim,.017)
 box(bed,wood,0,.41,0,1.31,.32,1.73)
 box(bed,gold,0,.67,0,1.34,.08,1.76)
 box(bed,cream,0,.85,0,1.3,.154,1.68)
 box(bed,wood,0,1.25,-1.7,1.38,1.18,.095)
 box(bed,c,0,1.64,-1.57,1.22,.674,.069)
 part(bed,c,0,2.32,-1.67,1.33,.59,.143)
 for(let k=-2;k<=2;k++)part(bed,gold,k*.24,2.55-Math.abs(k)*.045,-1.51,.084,.102,.052,'rock')
 for(const side of sides){
  const x=side*2.08
  box(bed,wood,x,.46,-1.11,.47,.448,.462)
  box(bed,gold,x,.914,-1.11,.51,.053,.51)
  for(const y of [.31,.66])part(bed,gold,x,y,-.596,.068)
  lamp(bed,x,1,-1.11,.72)
  part(bed,cream,side*.598,1.12,-1.14,.56,.187,.42)
  part(bed,trim,side*.526,1.25,-.89,.385,.268,.214,'rock',side*.18)
  for(const s of sides){
   tube(bed,wood,side*1.3,princess?1.72:.74,s*1.73,.071,princess?1.7:.72,.071)
   part(bed,gold,side*1.3,princess?3.47:1.49,s*1.73,.13)
   if(princess)for(let j=0;j<3;j++){
    part(bed,j===1?trim:c,side*(1.259-j*.106),2.56,s*1.688,.153,.892,.16,'skirt',side*.11)
    part(bed,gold,side*1.21,1.72,s*1.69,.221,.069,.182)
   }
  }
  if(princess)box(bed,gold,side*1.29,3.32,0,.071,.061,1.77)
 }
 if(princess)for(const s of sides)box(bed,gold,0,3.32,s*1.73,1.3,.058,.07)
 box(bed,c,0,1.012,.47,1.323,.096,1.25)
 for(let i=-3;i<=3;i++)for(let j=0;j<5;j++){
  box(bed,(i+j)%2?trim:c,i*.37,1.11,-.514+j*.48,.173,.028,.22)
  box(bed,gold,i*.37,1.14,-.514+j*.48,.048,.014,.048).rotation.y=.785
 }
 box(bed,cream,0,1.127,-.67,1.345,.065,.18)
 if(!princess){
  table(g,-4,-1,.73,1.56,.89)
  lamp(g,-4,.97,-2,.7)
  box(g,cream,-3.94,.988,-.85,.33,.022,.436)
  chair(g,-3,-.79,-1.57,jade,.73)
  plant(g,4.67,-4.61,1.39)
 }
}
/// <summary>Model a sleeping surface with the same height and center used by the resident's nap.</summary>
function bedding(g,r){
 for(const bed of berths.filter(b=>b.room===r.id)){
  const {type,u:x,v:z}=bed
  const side=Math.sign(x)||1
  if(type==='perch'){
   tube(g,wood,x+side*.4,1.23,z,.078,1.23,.078)
   rod(g,oak,.097,[x-.65,2.25,z],[x+.65,2.25,z])
   rod(g,oak,.049,[x+side*.4,1.5,z],[x-side*.36,2.23,z])
   part(g,'#8cb566',x+side*.41,2.49,z,.22,.302,.118,'rock',.56)
  }else if(type==='burrow'){
   const nest=group(g,x,0,z);nest.rotation.y=-side*1.57
   part(nest,'#b07d52',0,.43,-.31,.96,.841,.797)
   part(nest,'#688648',0,1.016,-.34,.772,.334,.67,'rock')
   part(nest,'#362038',0,.423,.387,.56,.584,.142)
   part(nest,'#e9ae76',0,.104,.57,.532,.108,.47)
   for(let k=0;k<11;k++)part(nest,cream,.59*Math.cos(k*.314),.37+.65*Math.sin(k*.314),.47,.107,.133,.135,'rock')
  }else if(type==='straw'){
   box(g,oak,x,.074,z,2.13,.052,1.52)
   box(g,'#dcaf63',x,.125,z,2.048,.038,1.46)
   for(let i=0;i<44;i++){
    box(g,i%2?'#e9c577':'#b88946',x+1.73*Math.sin(i*3.83),.169,z+1.31*Math.cos(i*2.28),.27,.009,.028).rotation.y=i*.73
   }
   for(const s of sides){
    box(g,wood,x+.21*side,.39,z+s*1.61,1.95,.138,.086)
    tube(g,wood,x+side*1.91,.445,z+s*1.61,.095,.45,.095)
   }
  }else{
   const reed=type==='reed',c=reed?'#4aa4a2':type==='grass'?'#538c4f':type==='sand'?'#e4b574':'#ce6688'
   const size=reed||type==='grass'?1.45:1.04
   tube(g,wood,x,.04,z,size,.025,size*.82)
   tube(g,c,x,.077,z,size-.06,.044,size*.82-.04)
   if(reed)for(let i=0;i<9;i++){
    const a=(i-4)*.3
    part(g,i%2?'#729958':'#4d8055',x+side*1.41*Math.cos(a),.29,z+1.09*Math.sin(a),.113,.35,.084,'rock',-.36*side)
   }
   if(type==='pillow')part(g,'#f8cf91',x,.132,z-.43,.65,.12,.26)
  }
 }
 if(r.id==='meadow'||r.id==='lodge')for(const s of sides){
  plant(g,s*6.8,-5.72,1.52)
  plant(g,s*6.8,5.63,1.12)
 }
}
/// <summary>Line all four walls with two levels of books and a gilded gallery rail.</summary>
function library(g,walls){
 const bindings=['#447974','#a33842','#5b4660','#ce733e','#d6a55e','#345974','#587346','#942951']
 for(const [side,wall] of walls.entries()){
  const width=side%2?14:12
  for(let n=0;n<width/2;n++){
   const u=1+2*n-width/2
   if((side===0||side===2)&&Math.abs(u)<2.1)continue
   box(wall,wood,u,3.65,.34,.995,3.52,.24)
   for(let i=0;i<9;i++){
    const y=.38+i*.787
    box(wall,oak,u,y,.655,.993,.057,.297)
    for(let j=0;j<10;j++){
     const x=u-.84+j*.187,h=.209+.123*(.5+.5*Math.sin(j*61+n*71+i*51))
     const c=bindings[(i*3+n*7+j*5+side)%bindings.length]
     box(wall,c,x,y+.069+h,.744,.084,h,.144)
     box(wall,gold,x,y+.19,.895,.079,.018,.012)
    }
   }
   box(wall,gold,u,3.566,1,.996,.064,.289)
   box(wall,gold,u,4.31,1.21,.996,.052,.047)
   for(let i=0;i<5;i++)tube(wall,wood,u-.82+i*.41,3.95,1.21,.031,.36,.031)
   box(wall,wood,u-.965,3.6,.796,.081,3.55,.177)
  }
 }
 const hearth=group(walls[0],0,0,1.01)
 box(hearth,'#733835',0,3.42,0,1.85,3.43,.66)
 box(hearth,ink,0,1.14,.671,1.28,1.13,.094)
 for(let j=0;j<5;j++)for(const side of sides)box(hearth,cream,side*1.48,.225+j*.46,.8,.22,.209,.23)
 box(hearth,gold,0,2.33,.74,1.815,.07,.43)
 box(hearth,cream,0,2.47,.804,1.934,.089,.54)
 part(hearth,gold,0,4.13,.73,1.2,1.27,.122)
 part(hearth,jade,0,4.13,.828,1.05,1.121,.078)
 for(let j=0;j<8;j++)box(hearth,gold,0,4.13,.939,.038,.876,.021).rotation.z=j*Math.PI/8
 for(const s of sides)rod(hearth,wood,.142,[s*1.14,.23,1],[-s*1.04,.51,1.2])
 const flames=group(g,0,.21,-4.96)
 for(let j=-5;j<=5;j++){
  const x=j*.194,h=.47+.22*Math.cos(j)
  part(flames,'#ff6d23',x,h,0,.22,h,.22,'cone',.19*Math.sin(j*4))
  part(flames,'#ffdf58',x,h*.64,.16,.128,h*.65,.13,'cone',.14*Math.cos(j*5))
 }
 batchParts(flames)
 const glow=new T.PointLight(0xff9a49,17,7);glow.position.set(0,1.4,-3.6);g.add(glow)
 surface(g,0,.13,8.9,7.82,'rug','#843046','#b25e48',.021)
 for(const s of sides){
  table(g,s*3,-.6,.762,.589,.938)
  lamp(g,s*3.34,1.024,-.68,.738)
  for(const k of sides){
   chair(g,s*3,-.61+k*1.19,k===1?Math.PI:0,k===1?jade:wine,.83)
   box(g,cream,s*2.8+k*.22,1.072,-.51,.205,.028,.298).rotation.z=k*.162
  }
  const ladder=group(g,s*4.609,0,3.1)
  for(const k of sides)rod(ladder,gold,.045,[0,0,k*.41],[s*.58,4.65,k*.41])
  for(let j=0;j<11;j++)rod(ladder,oak,.051,[s*.051*j,j*.414+.21,-.44],[s*.051*j,j*.414+.21,.44])
 }
 return t=>{glow.intensity=15+2*Math.sin(t*12);flames.scale.y=1+.15*Math.cos(t*11)+.063*Math.sin(t*19)}
}
/// <summary>Set out enamel ovens, burners, pantry jars, two cold cabinets and the central prep island.</summary>
function kitchen(g,walls){
 const back=walls[0]
 for(const side of sides){
  const x=side*4.63
  box(back,'#325d66',x,1.645,.815,.893,1.62,.658)
  for(const [y,h] of [[1.13,.99],[2.685,.49]]){
   box(back,'#bed6c8',x,y,1.51,.832,h,.085)
   box(back,gold,x-side*.6,y,1.63,.047,.305,.045)
  }
  for(const u of [.8,2.46]){
   box(back,jade,u*side,.685,.95,.804,.658,.78)
   box(back,ink,u*side,.69,1.735,.61,.405,.042)
   box(back,'#cd6945',u*side,.62,1.78,.53,.199,.014)
   box(back,gold,u*side,.964,1.835,.63,.045,.04)
   box(back,cream,u*side,1.34,.97,.81,.04,.79)
   for(let j=-1;j<=1;j++)part(back,cream,u*side+j*.4,1.211,1.73,.081)
   for(const k of sides)for(const n of sides){
    tube(back,ink,u*side+k*.39,1.395,.967+n*.36,.264,.024,.264)
    tube(back,'#d97545',u*side+k*.39,1.422,.967+n*.36,.178,.014,.178)
   }
  }
  const wall=walls[side===1?3:1]
  for(let j=0;j<4;j++){
   const y=.43+j*.86
   box(wall,oak,0,y,.72,3.44,.079,.56)
   for(let i=-6;i<=6;i++){
    const u=i*.514,h=.21+.072*Math.cos(i+j)
    tube(wall,['#bd5338','#749a56','#eaa449','#fff1ca','#9f7358'][(i+6+j)%5],u,y+h+.085,.85,.209,h,.212)
    tube(wall,cream,u,y+h+.117,.85,.213,.088,.215)
    tube(wall,gold,u,y+2*h+.126,.85,.219,.06,.219)
   }
  }
 }
 table(g,0,0,2.24,1.1,1.09,cream)
 box(g,jade,0,.55,0,2.1,.485,.996)
 for(const i of [-1,0,1]){
  box(g,oak,i*1.35,.584,1,.62,.38,.044)
  part(g,gold,i*1.35,.77,1.065,.07)
 }
 box(g,'#c98e58',-.38,1.212,0,.833,.046,.536)
 box(g,'#b5c3cb',-.38,1.282,.138,.429,.03,.103).rotation.y=.19
 box(g,wood,-.969,1.283,.263,.236,.042,.082).rotation.y=.19
 for(let j=0;j<5;j++)part(g,j%2?'#ff9a34':'#da4030',-.7+.212*j,1.331,-.262,.098)
 part(g,'#ba6143',1.4,1.31,0,.556,.29,.449,'skirt').rotation.z=Math.PI
 for(let j=0;j<7;j++)part(g,['#92b848','#f9b73b',wine][j%3],1.38+.312*Math.sin(j*2),1.589+.093*Math.sin(j),.23*Math.cos(j*2),.166)
 tube(g,oak,-1.69,1.501,0,.066,.432,.066).rotation.z=1.27
}
/// <summary>Set low feeding bowls beside a banquet table with fruit, cutlery and candlesticks.</summary>
function dining(g){
 surface(g,0,-1,8,6.6,'rug','#833845','#be7254',.014)
 table(g,0,-1,2.87,1.07,1.075,cream)
 box(g,wine,0,1.163,-1,2.92,.016,.3)
 for(const s of sides)for(let i=-1;i<=1;i++){
  chair(g,i*1.73,-1+s*1.568,s===1?Math.PI:0,jade,.74)
  tube(g,gold,i*1.73,1.176,-1+s*.684,.342,.022,.342)
  tube(g,cream,i*1.73,1.206,-1+s*.684,.292,.021,.292)
  for(const side of sides)box(g,ink,i*1.73+side*.421,1.193,-1+s*.66,.016,.018,.207)
 }
 for(const side of sides)lamp(g,side*2.174,1.183,-1,.632)
 for(let j=0;j<9;j++)part(g,j%2?'#bc4536':'#9aad41',.529*Math.cos(j*2),1.275+.13*Math.sin(j)**2,-1+.156*Math.sin(j*2),.149)
 for(const {u,v} of bowls){
  tube(g,jade,u,.123,v,.532,.115,.532)
  tube(g,gold,u,.245,v,.54,.036,.54)
  tube(g,wood,u,.293,v,.451,.032,.451)
  for(let i=0;i<9;i++)part(g,i%2?'#f2a752':'#bf7a43',u+.29*Math.cos(i*1.99),.343,v+.29*Math.sin(i*1.99),.117,.083,.109,'rock')
 }
}
/// <summary>Set a straight-stitch machine, a four-cone serger and a long-arm quilting frame on a worktable.</summary>
function machines(g){
 table(g,0,0,2.894,1.041,.917)
 for(const [i,x] of [-1.89,-.27,1.62].entries()){
  const tone=[cream,'#9dbac4','#f7d2ae'][i],w=i===2?.965:.589
  box(g,tone,x,1.09,0,w,.078,.39)
  box(g,tone,x+w-.18,1.511,0,.173,.453,.283)
  box(g,tone,x,1.88,0,w,.186,.257)
  box(g,tone,x-w+.126,1.703,0,.127,.198,.189)
  tube(g,ink,x-w+.108,1.332,0,.019,.192,.019)
  part(g,wood,x+w-.178,1.884,.249,.111,.111,.063)
  for(let j=0;j<(i===1?4:1);j++){
   const u=x-.386+j*.255
   tube(g,ink,u,2.14,-.141,.028,.189,.028)
   tube(g,colors[2+i+j],u,2.183,-.14,.093,.118,.093)
  }
  if(i===2){
   for(const k of sides)rod(g,gold,.077,[x-1,1.21,k*.49],[x+1,1.21,k*.49])
   for(let j=0;j<5;j++)for(let n=0;n<4;n++)box(g,(n+j)%2?jade:cream,x-.741+j*.37,1.208,-.36+n*.24,.184,.013,.12)
  }else box(g,i?wine:jade,x-.21,1.19,.376,.261,.029,.568)
 }
}
/// <summary>Arrange the wheel, treadles, working loom, thread wall and floor rugs.</summary>
function sewing(g,walls,motion){
 for(let j=-1;j<=1;j++)surface(g,0,j*4.18,9.82,3.96,'rug',[jade,wine,'#51406c'][j+1],['#57a497','#dc8181','#a788bf'][j+1],.016)
 machines(g)
 const back=walls[0]
 box(back,wood,0,2.195,.355,5.14,1.918,.19)
 for(let j=0;j<8;j++){
  box(back,oak,0,.414+j*.449,.59,5.04,.034,.174)
  for(let i=0;i<22;i++){
   const x=(i-10.5)*.444,y=.669+j*.449
   tube(back,colors[(i+3*j)%12],x,y,.746,.144,.164,.137)
   for(const sign of sides)tube(back,cream,x,y+sign*.159,.746,.172,.027,.162)
  }
 }
 const wheel=group(g,-4.43,0,-3.16)
 for(const sign of sides){
  rod(wheel,wood,.066,[0,1.116,0],[sign*.979,.06,0])
  box(wheel,oak,sign*.41,.134,.426,.274,.066,.46)
 }
 const spindle=group(motion,-4.43,1.219,-3.16)
 part(spindle,oak,0,0,0,.912,.912,.676,'ring')
 for(let j=0;j<7;j++)box(spindle,wood,0,0,0,.025,.915,.03).rotation.z=j*tau/14
 tube(wheel,gold,0,1.219,0,.125,.164,.125).rotation.x=1.57
 box(wheel,wood,0,2.288,0,.814,.092,.165)
 rod(wheel,cream,.137,[-.51,2.511,0],[.26,2.511,0])
 batchParts(spindle)
 const loom=group(g,4.39,0,-3)
 for(const i of sides){
  box(loom,oak,i*1.041,1.376,0,.103,1.39,.126)
  rod(loom,wood,.094,[-1.1,1.54+i*1.12,0],[1.1,1.54+i*1.12,0])
 }
 for(let j=0;j<6;j++)box(loom,j%2?wine:gold,0,.57+j*.162,.05,.9,.081,.05)
 for(let j=-12;j<=12;j++)box(loom,j%2?cream:gold,j*.074,1.535,0,.013,1.078,.025)
 const shuttle=group(motion,4.39,1.614,-2.87)
 part(shuttle,oak,0,0,0,.302,.082,.104)
 part(shuttle,cream,0,.048,0,.154,.08,.094)
 /// <summary>Run the nearby machine as the princess approaches its workbench.</summary>
 return (p,dt)=>{
  const {u,v}=localPoint(places.sewing,p)
  if(Math.hypot(u+4.43,v+3.16)<3.25)spindle.rotation.z-=dt*3.4
  if(Math.hypot(u-4.39,v+3)<3.25){
   shuttle.userData.phase=(shuttle.userData.phase||0)+dt*5
   shuttle.position.x=4.39+.72*Math.sin(shuttle.userData.phase)
  }
 }
}
/// <summary>Build a traditional hanging rail with a full-length mirror and gilded display plinths.</summary>
function closet(g,walls){
 const back=walls[0]
 box(back,wood,0,1.98,.71,4.92,1.967,.38)
 box(back,'#e5bd89',0,3.941,1,5.02,.114,.695)
 for(const x of [-4.86,-1.06,1.06,4.86])box(back,oak,x,1.97,1,.106,1.96,.59)
 box(back,gold,0,1.998,1.128,.953,1.82,.108)
 box(back,'#b5e4ea',0,1.998,1.275,.869,1.732,.060)
 for(const side of sides){
  rod(back,gold,.052,[side*1.176,3.478,1.31],[side*4.79,3.478,1.31])
  for(let j=0;j<5;j++){
   const x=side*(1.558+j*.706)
   part(back,gold,x,3.35,1.32,.128,.144,.087,'ring')
   part(back,colors[5+side*j],x,2.93,1.34,.29,.377,.208)
   part(back,colors[5+side*j],x,2.077,1.34,.363,.632,.298,'skirt')
   tube(back,cream,x,2.62,1.34,.226,.059,.208)
   box(back,oak,x,.588,1.32,.338,.417,.423)
   part(back,gold,x,.741,1.754,.064)
  }
  for(let j=0;j<6;j++){
   const x=side*4.716,z=(j-2.5)*1.879
   tube(g,gold,x,.152,z,.886,.154,.886)
   tube(g,cream,x,.317,z,.851,.059,.851)
   tube(g,colors[(side+1)*3+j],x,.388,z,.722,.016,.722)
   const wall=walls[side<0?1:3],u=-side*z
   box(wall,'#f2dfcb',u,1.985,.168,.888,1.907,.072)
   for(const i of sides)box(wall,gold,u+i*.828,1.974,.301,.024,1.811,.039)
   part(wall,'#fffce0',u,3.932,.894,.644,.074,.53)
  }
 }
 const light=new T.PointLight(0xfff4e1,27,11)
 light.position.set(0,4.56,.4);g.add(light)
}
/// <summary>Change displays only when the collection, known fabrics or most-worn selections change.</summary>
function collection(shells,court){
 const outfits=group(shells.find(s=>s.r.id==='closet').g),fabrics=group(shells.find(s=>s.r.id==='sewing').g)
 const garden=group(court)
 let last=''
 return s=>{
  const looks=showcase(s),known=shades.map((_,i)=>!teacher(s,'cloth',i))
  const key=JSON.stringify([looks,known,s.decor])
  if(key===last)return
  last=key;release(outfits);release(fabrics);release(garden)
  for(let color=0;color<12;color++){
   const side=color<6?-1:1,z=(color%6-2.5)*1.879
   if(looks[color]!=null){
    const model=createPlayer(outfits,{...s,style:garmentStyle(looks[color]),color,display:true},false)
    model.root.position.set(side*4.716,.41,z);model.root.rotation.y=-side*1.24
    model.animate(.4,{steps:0})
    // Freeze each display pose and batch the solid fabric, shoes and accessories together.
    model.root.updateWorldMatrix(true,true)
    const solids=[]
    model.root.traverseVisible(m=>{if(m.isMesh&&!m.material.map)solids.push(m)})
    for(const mesh of solids)model.root.attach(mesh)
    fuse(model.root)
   }
   if(!known[color])continue
   const x=side*4.986,v=(color%6)*1.04-.827
   for(let j=0;j<3;j++){
    const h=.802+.14*j
    tube(fabrics,colors[color],x+.26*side*(1-j),h,v+.216*j,.245,h,.245)
    tube(fabrics,cream,x+.26*side*(1-j),2*h,v+.216*j,.1,.039,.1)
   }
   box(fabrics,colors[color],x,1.744,v,.42,.052,.356)
  }
  s.decor.forEach((id,i)=>ornament(garden,(i%2?1:-1)*(3.2+1.43*Math.floor(i/2)),-14.21,colors[id],id))
  batchParts(fabrics);batchParts(garden)
 }
}
/// <summary>Furnish the ballroom vestibule, board room, pet workshop and treasury.</summary>
function commons(g,r,walls){
 const id=r.id
 surface(g,0,0,9.44,10,'rug',r.paint,id==='games'?'#358c78':'#dc9764',.019)
 if(id==='ballroom'){
  for(let i=0;i<3;i++)box(g,i%2?gold:wood,0,.097+i*.15,-5.67-i*.288,3.72-.33*i,.103,1.164)
  for(const sign of sides){
   for(let j=0;j<5;j++)part(walls[0],j%2?wine:'#b84351',sign*(3.24+j*.32),2.48,.518,.44,2.61,.496,'skirt',sign*.115)
   for(let j=0;j<4;j++)lamp(g,4.71*sign,0,-4+j*2.85,1.51)
   box(walls[0],wood,sign*1.42,2.09,.333,1.408,2.1,.14)
   box(walls[0],gold,sign*1.42,2.08,.507,1.21,1.835,.072)
   box(walls[0],wine,sign*1.42,2.08,.607,1.116,1.72,.065)
   part(walls[0],gold,sign*.462,1.87,.81,.152)
  }
  for(let i=0;i<16;i++){
   const a=i*tau/16
   box(g,i%2?gold:cream,1.776*Math.sin(a),.03,2.81+1.776*Math.cos(a),.087,.006,.284).rotation.y=a
  }
 }else if(id==='games'){
  table(g,0,-.72,1.38,1.293)
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=(i-3.5)*.288,z=-.72+(j-3.5)*.288
   box(g,(i+j)%2?jade:cream,x,1.113,z,.143,.023,.143)
   if(j<2||j>5){
    const c=j<2?ink:cream
    tube(g,c,x,1.22,z,.087,.107,.086)
    part(g,c,x,j===1||j===6?1.365:1.422,z,.104)
   }
  }
  for(const side of sides){
   chair(g,side*1.991,-.72,-side*1.57,wine,.9)
   tube(g,oak,4*side,.544,3,.787,.544,.787)
   for(let j=0;j<11;j++)part(g,colors[j],4*side+.438*Math.cos(j*1.92),1.141+.053*j,3+.438*Math.sin(j*1.92),.23)
  }
 }else{
  table(g,0,-1.41,1.958,.831)
  box(g,r.paint,0,.49,-1.408,1.883,.487,.77)
  if(id==='friends')for(let i=0;i<4;i++)station(group(g,i*.914-.356,1.101,-1.791),i)
  else{
   rod(g,wood,.071,[0,1.07,-1.61],[0,2.685,-1.61])
   rod(g,gold,.054,[-1,2.56,-1.61],[1,2.56,-1.61])
   for(const side of sides){
    for(const sign of sides)rod(g,gold,.022,[side,2.56,-1.61],[side+.44*sign,1.94,-1.61])
    part(g,gold,side,1.918,-1.61,.54,.067,.498)
   }
   for(let i=-5;i<=5;i++)for(let j=0;j<1+i*i%6;j++)tube(g,gold,i*.33,1.155+j*.08,-.878,.142,.043,.142)
  }
  for(let i=0;i<4;i++){
   const u=i*2.48-3.71
   box(walls[0],oak,u,.658,.644,1.052,.654,.422)
   station(group(walls[0],u+1.54,1.35,.32),i)
  }
 }
 for(const side of sides)plant(g,side*4.535,-5.652,1.22)
}
/// <summary>Prepare the stationary exhibits once, keeping animated light and inventory changes separate.</summary>
export function furnish(shells,court){
 let fire,workshop
 for(const {g,r,walls} of shells){
  if(r.id==='bath')continue
  const set=group(g)
  if(r.id==='bedroom'||r.id==='royal')royalBed(set,r.id==='bedroom')
  if(['bedroom','meadow','lodge'].includes(r.id))bedding(set,r)
  else if(r.id==='book')fire=library(set,walls)
  else if(r.id==='kitchen')kitchen(set,walls)
  else if(r.id==='dining')dining(set)
  else if(r.id==='closet')closet(set,walls)
  else if(r.id==='sewing')workshop=sewing(set,walls,g)
  else if(r.id!=='royal')commons(set,r,walls)
  batchParts(set)
  for(const w of walls)batchParts(w)
 }
 return {fire,workshop,sync:collection(shells,court)}
}
