import {fillings} from './rules.mjs'
import {part,group,tube,box,rod} from './art.mjs'

const cream='#fff6da',jam='#b51850',toast='#dc853d',honey='#ffbd2e',teal='#279b98'
const berry='#534180',mint='#5ba933',pink='#ff91a6',red='#e42f41'

/// <summary>Raise the kitchen sample on a gilded cake stand with a scalloped porcelain rim.</summary>
export function displayDish(parent,id){
 const {plate,food}=serve(parent,id)
 plate.position.y=.49
 plate.scale.setScalar(6.38)
 part(parent,teal,0,.051,0,.873,.085,.873)
 tube(parent,'#f2bd64',0,.13,0,.587,.045,.587)
 part(parent,teal,0,.263,0,.398,.25,.398)
 tube(parent,cream,0,.349,0,.96,.077,.96)
 for(let i=0;i<24;i++){
  const a=Math.PI*i/12
  part(parent,cream,1.205*Math.sin(a),.419,1.205*Math.cos(a),.164,.085,.164)
  part(parent,'#f2bd64',1.191*Math.sin(a),.631,1.191*Math.cos(a),.026)
 }
 if(id===11){
  for(let i=0;i<9;i++)for(let sign of [-1,1]){
   let last
   for(let j=0;j<=3;j++){
    const a=i*Math.PI*2/9+sign*j*.33,r=.062+j*.0187
    const point=[Math.sin(a)*r,.03+j*.069,Math.cos(a)*r]
    if(last)rod(plate,'#ffbd6a',.004,last,point)
    last=point
   }
  }
 }
 if(id===7||id===20){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   part(food,id===7?'#ffcb64':'#fff096',.034*Math.sin(a),.259+.034*Math.cos(a),.11,.009,.023,.005,'ball',-a)
  }
  for(let i=0;i<5;i++)part(plate,cream,.015+i*.012,.334+i*.028,0,.015,.006,.015,'tube',-.4)
  part(plate,mint,-.06,.315,.019,.045,.016,.022,'ball',-.54)
 }
 return plate
}

/// <summary>Build just the selected recipe at hand scale, using the shared toy meshes.</summary>
export function serve(parent,id){
 const plate=group(parent),food=group(plate,0,.025)
 tube(plate,'#f2bd64',0,0,0,.207,.013,.207)
 tube(plate,cream,0,.012,0,.195,.009,.195)
 /// <summary>Top a dessert with a pair of berries and a mint leaf.</summary>
 function garnish(y){
  part(food,'#cb183e',-.023,y,.013,.038,.044,.038)
  part(food,berry,.044,y-.007,.009,.034)
  part(food,mint,-.053,y+.042,.018,.051,.013,.025,'ball',-.46)
  part(food,'#83be39',-.001,y+.042,-.012,.029,.009,.018,'ball',.6)
  part(food,cream,-.037,y+.016,.045,.008,.011,.005)
 }
 /// <summary>Set the rim of a small porcelain bowl around its filling.</summary>
 function bowl(color){
  part(plate,teal,0,.092,0,.162,.075,.162)
  tube(plate,cream,0,.147,0,.165,.021,.165)
  tube(food,color,0,.149,0,.151,.012,.151)
 }
 switch(id>=21?0:id){
  case 0: // PB and J
  case 2: // Berry bread
   food.rotation.y=.38
   for(let i=0;i<2;i++){
    const y=.035+i*.105
    part(food,toast,0,y,-.018,.178,.034,.147,'slice')
    part(food,'#ffe5ac',0,y+.005,-.017,.176,.023,.149,'slice')
    part(food,'#ffdf96',0,y+.032,-.018,.165,.005,.134,'slice')
   }
   const layers=fillings[id-21]||[id===0?'#bc6028':berry,jam],thickness=.052/layers.length
   layers.forEach((tint,i)=>{
    part(food,tint,0,.062+(i+.5)*thickness,-.014,.182,.54*thickness,.15,'slice')
    if(i===layers.length-1)for(let j=-1;j<=1;j++)part(food,tint,.083*j,.101,.077,.024,.014+(j+1)*.006,.009)
   })
   for(let i=0;i<11;i++)part(food,i%2?cream:'#eeb761',.079*Math.sin(i*4),.177,.016+.036*Math.cos(i*1.7),.011,.004,.006,'ball',i*.28)
   if(id===2)garnish(.201)
   break
  case 1:
  case 18:
   for(let j=0;j<3;j++){
    tube(food,toast,0,.026+j*.048,0,.157,.022,.157)
    tube(food,'#f9c46e',0,.038+j*.048,0,.152,.014,.152)
    if(id===18)for(let i=0;i<6;i++)part(food,'#673234',Math.sin(i*5)*.134,.045+j*.048,Math.cos(i*5)*.134,.018)
   }
   if(id===1){part(food,jam,0,.151,0,.105,.021,.116);garnish(.187)}
   break
  case 3:
  case 16:
   bowl(id===3?'#ff8a19':'#c78744')
   for(let s of [-1,1])part(plate,teal,.155*s,.112,0,.049,.041,.264,'ring')
   for(let i=0;i<6;i++){
    const a=2.4*i
    part(food,i%2?mint:cream,Math.sin(a)*.091,.16,Math.cos(a)*.081,.034,.011,.016).rotation.y=a
   }
   for(let i=0;i<15;i++)part(food,cream,.003*i*Math.sin(i*.54),.16,.003*i*Math.cos(i*.54),.014,.005,.012)
   tube(plate,'#98512e',0,.234,-.082,.012,.119,.012).rotation.z=-.64
   break
  case 4:
  case 5:
  case 17:
   tube(food,id===4?pink:toast,0,.066,0,.129,.066,.129)
   if(id===4)for(let j=0;j<18;j++)part(food,'#ffabc0',.129*Math.sin(j*.349),.066,.129*Math.cos(j*.349),.014,.065,.014,'tube')
   if(id===5){
    part(food,toast,0,.131,0,.151,.063,.151)
    for(let j=-1;j<=1;j++)part(food,'#f9c471',j*.049,.175,0,.014,.014,.079)
   }else{
    if(id===17)tube(food,jam,0,.064,0,.131,.013,.131)
    part(food,cream,0,.144,0,.15,.076,.15)
    garnish(.222)
   }
   break
  case 6:
   part(food,red,0,.127,0,.133,.13,.13)
   part(food,honey,0,.178,0,.131,.083,.131)
   tube(food,'#71342b',0,.274,0,.012,.056,.012).rotation.z=-.22
   part(food,mint,.052,.284,0,.064,.022,.037,'ball',.42)
   break
  case 7:
  case 20:
   tube(plate,id===7?'#ff9f30':'#ffe346',0,.151,0,.1,.126,.1)
   for(let y of [.048,.265])tube(plate,cream,0,y,0,.107,.014,.107)
   part(food,cream,0,.252,0,.099,.035,.099)
   tube(plate,pink,.015,.334,0,.014,.113,.014).rotation.z=-.4
   part(food,honey,0,.259,.096,.063,.062,.014)
   break
  case 8:
  case 13:
  case 14:
   bowl(cream)
   for(let i=0;i<3;i++)part(food,[honey,pink,id===14?mint:cream][i],Math.sin(i*2.1)*.081,.19,Math.cos(i*2.1)*.081,.093)
   if(id===8)part(food,honey,0,.212,.118,.182,.044,.043)
   garnish(.298)
   break
  case 9:
   for(let s of [-1,1])part(food,'#ffbd44',s*.059,.103,0,.034,.106,.171,'ball',-s*.25)
   for(let j=-2;j<=2;j++)part(food,j%2?red:mint,0,.166,j*.054,.07,.052,.044)
   break
  case 10:
   tube(plate,red,0,.125,0,.121,.1,.121)
   for(let j=0;j<6;j++)box(plate,cream,.11*Math.sin(j*1.047),.125,.11*Math.cos(j*1.047),.025,.1,.016).rotation.y=j*1.047
   for(let j=0;j<12;j++)part(food,j%3?cream:'#ffd26a',.101*Math.sin(j*2.4),.215+j%3*.012,.101*Math.cos(j*2.4),.048,.052,.05,'rock')
   part(food,cream,0,.252,0,.083)
   break
  case 12:{
   // Match the purple, two-groove ice pop in the kitchen and the turtle's thought bubble.
   const ice=group(food)
   ice.rotation.z=-.17
   box(ice,'#e4ae72',0,.068,0,.018,.074,.013)
   box(ice,'#803b91',0,.206,0,.087,.105,.045)
   part(ice,'#803b91',0,.306,0,.087,.058,.045)
   for(const side of [-1,1]){
    part(ice,'#ae6ac0',side*.049,.227,.041,.034,.116,.011)
    part(ice,berry,side*.049,.227,.048,.019,.096,.008)
    part(ice,'#d3a1ee',side*.043,.297,.055,.006,.018,.005)
   }
   break
  }
  case 11:
   part(plate,toast,0,.144,0,.123,.119,.123,'skirt').rotation.x=Math.PI
   part(food,'#ff578b',0,.251,0,.14,.116,.14)
   for(let j=0;j<16;j++){
    const y=.016*(j%5),r=.139*Math.sqrt(1-(y/.116)**2)
    part(food,[cream,honey,mint,pink][j%4],r*Math.sin(j*2.4),.251+y,r*Math.cos(j*2.4),.006,.013,.006,'tube',Math.sin(j)*1.12)
   }
   tube(plate,cream,0,.252,0,.131,.014,.131)
   garnish(.364)
   break
  case 15:
   part(food,cream,0,.122,0,.142,.136,.139)
   box(food,'#28514b',0,.054,0,.063,.054,.138)
   break
  case 19:
   tube(food,cream,0,.106,0,.013,.106,.013)
   part(food,red,0,.253,0,.123)
   part(food,pink,.044,.307,.074,.031,.034,.037)
   break
 }
 return {plate,food}
}
