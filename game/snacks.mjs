import {part,group,tube,box} from './art.mjs'

const cream='#fff6da',jam='#b51850',toast='#dc853d',honey='#ffbd2e',teal='#279b98'
const berry='#534180',mint='#5ba933',pink='#ff91a6',red='#e42f41'

/// <summary>Build just the selected recipe at hand scale, using the shared toy meshes.</summary>
export function serve(parent,id){
 const plate=group(parent),food=group(plate,0,.025)
 tube(plate,'#f2bd64',0,0,0,.207,.013,.207)
 tube(plate,cream,0,.012,0,.195,.009,.195)
 /// <summary>Top a dessert with a pair of berries and a mint leaf.</summary>
 function garnish(y){
  part(food,red,-.023,y,.013,.038,.044,.038)
  part(food,berry,.044,y-.007,.009,.034)
  part(food,mint,-.053,y+.042,.018,.051,.013,.025,'ball',-.46)
 }
 /// <summary>Set the rim of a small porcelain bowl around its filling.</summary>
 function bowl(color){
  part(plate,teal,0,.092,0,.162,.075,.162)
  tube(plate,cream,0,.147,0,.165,.021,.165)
  tube(food,color,0,.149,0,.151,.012,.151)
 }
 switch(id){
  case 0: // PB and J
  case 2: // Berry bread
   food.rotation.y=.37
   for(let i=0;i<2;i++){
    const y=.035+i*.104
    box(food,toast,0,y,0,.136,.035,.121)
    box(food,'#ffe5a7',0,y+.006,0,.138,.025,.123)
   }
   box(food,id===0?'#bc6028':berry,0,.079,0,.139,.012,.125)
   box(food,jam,0,.097,0,.143,.012,.129)
   for(let j=-1;j<=1;j++)part(food,jam,.067*j,.097,.122,.026,.017+(j+1)*.006,.017)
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
   for(let i=0;i<5;i++)part(food,i%2?mint:cream,Math.sin(i*5)*.091,.16,Math.cos(i*5)*.081,.038,.018,.023)
   tube(plate,'#98512e',0,.234,-.082,.012,.119,.012).rotation.z=-.64
   break
  case 4:
  case 5:
  case 17:
   tube(food,id===4?pink:toast,0,.066,0,.129,.066,.129)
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
  case 11:
  case 12:
   part(plate,id===11?toast:teal,0,.144,0,.123,.119,.123,'skirt').rotation.x=Math.PI
   part(food,id===11?'#ff578b':'#97ddee',0,.251,0,.14,.116,.14)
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
