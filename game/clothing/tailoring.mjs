import * as T from '../vendor/three.module.js'
const cream='#fff3d9',gold='#efbb52',navy='#243257',wine='#892148',teal='#086770'
const tau=2*Math.PI
/// <summary>Coordinate jewelry, tailored collars, period hats, draped sashes and hair flowers.</summary>
export function tailor(body,head,g,c,f,bike,{part,tube,box,rod},townGuest=false){
 let light=new T.Color(c).lerp(new T.Color(cream),.51),dark=new T.Color(c).multiplyScalar(.37)
 let eastern=[24,25,26,27,28,29].includes(f)
 const bead=(x,y,z,r=.017,color=cream)=>part(body,color,x,y,z,r)
 const bar=(col,x,y,z,w,h,a)=>part(body,col,x,y,z,w,h,.014,'box',a)
 const flower=(parent,x,y,z,size,col)=>{
  for(let i=0;i<5;i++)part(parent,col,x+size*Math.sin(i*tau/5),y+size*Math.cos(i*tau/5),z,size*.78,size*.81,size*.52)
  part(parent,gold,x,y,z+.012,size*.69)
 }
 if(f===6||f===15){
  bar(cream,0,.353,.145,.063,.121,0)
  for(let s of [-1,1]){
   bar(dark,s*.079,.316,.164,.039,.165,-s*.39)
   bar(light,s*.109,.38,.174,.045,.072,s*.69)
   bar(dark,s*.106,.088,.129,.052,.017,-s*.08)
   for(let j=0;j<3;j++)bead(s*.039,.091+j*.056,.16,.014,gold)
  }
  flower(body,.127,.344,.184,.023,f===15?wine:cream)
 }else if(f===7){
  for(let s of [-1,1]){bar('#31517a',.107*s,.392,.117,.032,.117,-s*.14);bead(.092*s,.304,.159,.02,gold)}
  bar('#517ca2',0,.178,.152,.079,.066,0);flower(body,0,.177,.17,.022,cream)
 }else if(f===1||f===2||f===3||f===17||f===18||f===19){
  let stripe=f===17?'#76ffc7':cream
  for(let s of [-1,1]){
   bar(stripe,s*.078,.305,.14,.095,.027,s*.48)
   if(f===19||f===2)rod(body,cream,.009,[s*.07,.487,.123],[s*.063,.241,.163])
  }
  if(f===18)for(let s of [-1,1])part(body,'#ffc7ff',s*.048,.302,.159,.037,.076,.01,'ball',-s*.54)
  if(f===17){
   tube(body,'#70e4da',0,.084,0,.18,.032,.135)
   bar('#452767',0,.228,.151,.108,.018,-.34)
  }
  if(f===19)part(body,dark,0,.467,-.067,.256,.126,.17)
 }else if([21,22,27].includes(f)){
  bar(f===22?cream:gold,0,.256,.152,.089,.283,.55)
  bar(f===21?wine:f===22?light:teal,0,.256,.171,.066,.279,.55)
  flower(body,-.149,.449,.172,.028,gold)
 }else if([25,26,29].includes(f)){
  for(let s of [-1,1]){
   bar(cream,s*.052,.33,.134,.032,.206,-s*.55)
   bar(dark,s*.074,.317,.153,.021,.212,-s*.55)
  }
  tube(body,f===26?wine:teal,0,.095,0,.209,.097,.151)
  tube(body,gold,0,.092,0,.215,.016,.156)
  for(let s of [-1,1])part(body,light,s*.107,.126,-.174,.134,.124,.055,'box',-s*.21)
 }else if(f===28){
  tube(body,dark,0,.504,0,.124,.05,.111)
  for(let i=0;i<5;i++){let x=.111*Math.sin(i*.47);bar(gold,x,.461-i*.075,.144,.047,.007,0);bead(x,.464-i*.075,.153,.014,gold)}
 }else if(f===23||f===20){
  for(let s of [-1,1]){
   bar('#784a34',s*.131,.359,.087,.04,.159,-s*.13)
   bead(s*.108,.321,.154,.045,gold)
  }
  for(let i=-7;i<=7;i++)bead(i*.019,.449+i*i*.001,.099,.046,i%2?'#c19a6d':'#edd0a2')
 }else{
  for(let i=-6;i<=6;i++)bead(i*.023,.337+i*i*.003,.144-i*i*.00172,.0135,eastern?gold:cream)
  if([5,11,24].includes(f))for(let s of [-1,1])for(let i=0;i<4;i++)bar(gold,s*.032,.066+i*.057,.145,.056,.006,s*.49)
  if(f===10)tube(body,light,0,.228,0,.212,.037,.15)
  if(f===13||f===12)tube(body,cream,0,.51,0,.112,.054,.104)
  flower(body,0,.311,.163,.028,f===11?wine:light)
 }
 if(f===10||f===11||f===13){
  for(let j=-7;j<=7;j++){
   let x=.022*j,y=(f===10?.407:.451)-.081*Math.cos(j*.195)
   part(body,cream,x,y,.128-.0015*j*j,.017,.028,.019,'ball',j*.09)
  }
 }
 if(f===16)for(let s of [-1,1])part(body,cream,.079*s,.414,.121,.051,.084,.026,'ball',s*.56)
 if(f===24||f===27){
  for(let i=-5;i<=5;i++)bead(i*.023,.257+i*i*.003,.153-i*i*.0015,.015,gold)
  flower(body,0,.241,.162,.026,teal)
 }
 if([5,10,11,13,16,24].includes(f)){
  for(let side of [-1,1])part(body,light,side*.068,f===10?.23:.021,.167,.08,.054,.032,'ball',side*.25)
  bead(0,f===10?.23:.021,.204,.032,gold)
 }
 if(f===14)for(let i=-9;i<=9;i++)rod(body,i%2?gold:cream,.007,[i*.016,.106,.14],[i*.017,-.12+.04*Math.cos(i*.52),.18])
 if([10,11,12,13,14,15,19].includes(f)){
  let brim=f===13?.48:f===14?.32:.364
  tube(head,f===12?cream:dark,0,.202,0,brim,.024,brim*.86)
  part(head,f===12?cream:c,0,.283,-.016,.306,.182,.285)
  tube(head,f===14?gold:light,0,.249,0,.304,.038,.288)
  flower(head,.188,.271,.244,.055,f===13?wine:cream)
 }else if(f===21||f===22){
  for(let i=-8;i<=8;i++)part(head,i%2?gold:'#8a9d39',.275*Math.sin(i*.23),.228,.235*Math.cos(i*.23),.046,.078,.034,'ball',i*.32)
 }else if(eastern||[16,17,18,20].includes(f)){
  for(let j=0;j<3;j++)flower(head,.254-j*.045,.113+j*.073,.172,.042,j%2?cream:c)
  if(f===24||f===27)for(let j=0;j<7;j++)part(head,gold,0,.299-.032*j,.146+.023*j,.016)
 }else if(!townGuest){
  const crownY=.315
  tube(head,gold,0,crownY,-.027,.233,.021,.226)
  for(let y of [-.021,.023])part(head,'#ffda7f',0,crownY+y,-.027,.23,.224,.102,'ring').rotation.x=Math.PI/2
  for(let i=0;i<12;i++){
   const a=i*tau/12,x=Math.sin(a),z=Math.cos(a),h=i%2?.096:.147
   const peak=[.229*x,crownY+h,.225*z-.027]
   for(let side of [-1,1]){
    const t=a+side*Math.PI/12
    const foot=[.232*Math.sin(t),crownY+.019,.223*Math.cos(t)-.027]
    const bend=[.243*Math.sin(a+side*.073),crownY+h*.55,.236*Math.cos(a+side*.073)-.027]
    rod(head,gold,.013,foot,bend);rod(head,gold,.011,bend,peak)
    part(head,cream,...foot,.014)
   }
   part(head,cream,...peak,i%2?.015:.022)
   part(head,gold,.228*x,crownY+.032,.224*z-.027,.037,.058,.037)
   part(head,i%2?'#24a9bd':'#dc2870',.249*x,crownY+.031,.244*z-.027,.026,.041,.026,'rock')
   part(head,cream,.267*x-.005,crownY+.049,.262*z-.027,.008)
  }
 }
}