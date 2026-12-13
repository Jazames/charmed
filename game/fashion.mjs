import * as T from './vendor/three.module.js'
const cream='#fff3d9',gold='#efbb52',navy='#243257',wine='#892148',teal='#086770'
const tau=2*Math.PI
// Radius, length, waist lift, pleat count, embroidery.
const cut={
 0:[.413,.57,0,12,'field'],4:[.36,.426,0,18,'check'],5:[.68,.89,0,10,'stars'],
 8:[.542,.291,0,20,'pearls'],9:[.337,.54,0,8,'stars'],10:[.325,1.08,.218,18,'sprig'],
 11:[.64,.913,0,14,'roses'],12:[.386,.76,0,14,'check'],13:[.464,.884,.018,16,'sprig'],
 14:[.279,.551,0,24,'deco'],15:[.322,.605,0,8,'pinstripe'],16:[.543,.613,0,14,'dots'],
 17:[.398,.349,0,8,'pop'],20:[.33,.52,0,9,'spots'],21:[.366,.871,0,16,'laurel'],
 22:[.335,.913,0,24,'key'],23:[.361,.82,0,10,'braid'],24:[.559,.881,0,18,'lotus'],
 25:[.494,.983,.104,24,'cloud'],26:[.264,.89,0,8,'sakura'],27:[.38,.917,0,18,'paisley'],
 28:[.247,.714,0,8,'sprig'],29:[.293,.79,0,10,'wave']
}
export const hasSkirt=f=>!!cut[f]
const swatches=new Map()
/// <summary>Draw repeating woven motifs, embroidered borders and hem piping at garment scale.</summary>
function swatch(pattern,base){
 let key=pattern+base
 if(swatches.has(key))return swatches.get(key)
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 let ctx=canvas.getContext('2d')
 const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const oval=(c,x,y,w,h,r=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,tau);ctx.fill()}
 const line=(c,w,...points)=>{
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  ctx.stroke()
 }
 rect(base,0,0,512,256)
 for(let i=0;i<512;i+=2)rect('#fff8ea10',i,0,1,256)
 if(pattern==='check'||pattern==='pinstripe'){
  for(let i=0;i<=512;i+=32){
   if(pattern==='check'){rect('#fff6db60',i,0,14,256);rect('#fffae95c',0,i,512,14)}
   rect('#1c183b75',i+16,0,2,256)
   if(pattern==='check')rect('#1c183b75',0,i+16,512,2)
  }
 }
 for(let row=0;row<6;row++)for(let j=-1;j<=16;j++){
  let x=j*32+(row%2?16:0),y=22+row*37
  ctx.save();ctx.translate(x,y)
  let thread=(j+row)%2?gold:cream
  switch(pattern){
   case 'dots':case 'pearls':oval(cream,0,0,pattern==='dots'?5:2,pattern==='dots'?6:3);break
   case 'spots':oval('#42232b',0,0,5+row%3,9,Math.sin(j+row));oval('#cb7a3e',0,1,3,4);break
   case 'pop':line(thread,4,-10,-11,0,2,4,-3,11,9);break
   case 'stars':case 'deco':
    if(pattern==='deco')line(gold,2,-16,-19,0,0,16,-19)
    oval(thread,0,0,1.3,10);oval(thread,0,0,6,2);break
   case 'key':case 'laurel':case 'braid':
    if(row===5||row===0){
     if(pattern==='key')line(gold,3,-16,9,-11,9,-11,-10,10,-10,10,3,0,3,0,-3,5,-3)
     else if(pattern==='braid')for(let s of [-1,1])line(thread,3,-16,0,0,s*11,16,0)
     else for(let s of [-1,1])oval(thread,0,s*5,8,3,s*.6)
    }break
   case 'wave':case 'cloud':
    for(let r of [5,10,15]){ctx.beginPath();ctx.arc(0,4,r,Math.PI,tau);ctx.strokeStyle=thread;ctx.lineWidth=1.8;ctx.stroke()}
    break
   case 'paisley':oval(gold,0,0,7,12,.49);oval(teal,1,-1,5,9,.43);oval(cream,0,3,2,3);break
   case 'field':case 'roses':case 'sakura':case 'lotus':case 'sprig':
    if(pattern==='sprig'&&row%2===0)break
    if(pattern==='lotus'||pattern==='sprig'||pattern==='roses'){
     line(gold,1.6,0,4,2,16);oval('#427754',6,11,5,2,-.63)
    }
    for(let i=0;i<5;i++){
     ctx.rotate(tau/5)
     oval(pattern==='roses'?wine:pattern==='lotus'?gold:cream,0,5,3,5)
    }
    oval(pattern==='lotus'?wine:gold,0,0,3,3);break
  }
  ctx.restore()
 }
 let edge=['lotus','key','paisley','stars','braid','sakura'].includes(pattern)?navy:cream
 rect(edge,0,218,512,27);rect(gold,0,216,512,3);rect(gold,0,243,512,5)
 for(let i=0;i<512;i+=16){line(gold,2,i,231,i+8,222,i+16,231,i+8,240,i,231);oval(base,i+8,231,3,3)}
 for(let x=0;x<512;x+=7){
  line('#80422e9c',1.3,x,212,x+4,212)
  line('#fff6d9df',1.3,x,211,x+4,211)
 }
 let satin=ctx.createLinearGradient(0,0,0,256)
 satin.addColorStop(0,'#43102451');satin.addColorStop(.48,'#fffbea19');satin.addColorStop(.93,'#810d310f');satin.addColorStop(1,'#39142d55')
 rect(satin,0,0,512,256)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 swatches.set(key,map)
 if(swatches.size>12){let oldest=swatches.keys().next().value;swatches.get(oldest).dispose();swatches.delete(oldest)}
 return map
}
/// <summary>Fit shaped panels, gathers and overskirts around the waist. Gather the fabric when riding.</summary>
export function skirt(g,c,f,bike){
 let [width,length,lift,pleats,pattern]=cut[f]
 const skirts=[]
 let layers=([5,11,8,17,24,25].includes(f)?3:[12,13,23,27].includes(f)?2:1)
 for(let j=0;j<layers;j++){
  let geo=new T.PlaneGeometry(1,1,80,16),v=geo.attributes.position
  const seated=bike?v.clone():null
  let short=j*(f===8?.19:f===11?.148:.108)
  let textile=j===0||j===2&&[5,17,24].includes(f)?pattern:f===11?'roses':f===8?'pearls':f===25?'cloud':'sprig'
  let material=new T.MeshStandardMaterial({side:T.DoubleSide,map:swatch(textile,j===1&&f!==25?cream:c),roughness:f===5||f===24?.39:.72})
  for(let i=0;i<v.count;i++){
   let a=tau*(v.getX(i)+.5),u=.5-v.getY(i)
   let front=Math.cos(a),swag=Math.cos(a*(f===5?6:8))
   let apron=j>0&&[12,23,27].includes(f)
   let t=u*(1-short)
   if(j&&!apron)t*=1-(.5+.5*swag)*(f===8?.04:.128)
   if(apron&&front<.52)t*=.18
   const flare=Math.pow(t,[5,11,16].includes(f)?.57:.83)
   let r=.157+(width-.157)*flare+(.013+t*.012)*Math.cos(pleats*a)+j*(.009+.014*t)
   if(f===14||f===26||f===28||f===29)r=Math.max(r,.204)
   let y=.995+lift-length*t+.009*t*Math.sin(pleats*a)
   if(f===20)y+=.064*t*Math.cos(11*a)
   const wrap=f===26||f===29
   const ease=wrap?.078*Math.sin(t*Math.PI)*Math.max(0,front):0
   v.setXYZ(i,r*Math.sin(a),y,r*front*.87+ease)
   if(seated){
    const q=r-Math.max(0,width-.405)*flare+(wrap?.093*t:0)
    const rise=wrap?.023*front:.167*front
    seated.setXYZ(i,q*Math.sin(a),y+(length-.33-lift+rise)*t,q*front*.87+.174*t)
   }
  }
  if(seated){
   geo.setAttribute('position',seated);geo.computeVertexNormals()
   geo.morphAttributes.normal=[geo.attributes.normal.clone()]
   geo.morphAttributes.position=[seated];geo.setAttribute('position',v)
  }
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material)
  g.add(mesh);skirts.push(mesh)
 }
 return amount=>{if(bike)for(const skirt of skirts)skirt.morphTargetInfluences[0]=amount}
}
/// <summary>Cut a continuous embroidered sleeve with a short wrist opening and a long hanging fold.</summary>
export function drapedSleeve(arm,c,f,sign){
 const cloth=new T.PlaneGeometry(1,1,40,18),v=cloth.attributes.position,uv=cloth.attributes.uv
 const hem=new Float32Array(v.count),depth=f===26?.39:f===25?.32:.235
 for(let i=0;i<v.count;i++){
  const u=.5-v.getY(i),a=tau*(.5+v.getX(i)),front=Math.cos(a)
  const reach=T.MathUtils.smoothstep(u,.22,1),back=(.5-.5*front)**1.35
  const fold=.009*Math.sin(6*a+.81*u)*u,r=.089+.032*u+fold
  const x=sign*(.127*Math.sin(u*1.52)+.053*back*reach)+Math.sin(a)*r
  const y=.012-.412*u+.024*Math.sin(a*4)*reach
  const z=.099*T.MathUtils.smoothstep(u,.54,1)+r*front-.158*reach*back
  v.setXYZ(i,x,y,z)
  uv.setX(i,uv.getX(i)*.5)
  hem[i]=depth*back*reach
 }
 const base=v.array.slice(),gravity=new T.Vector3(),inverse=new T.Quaternion()
 const silk=new T.MeshStandardMaterial({side:T.DoubleSide,map:swatch(cut[f][4],c),roughness:.57})
 arm.add(new T.Mesh(cloth,silk))
 /// <summary>Let the lower edge fall toward the ground as the arm rises to the handlebars or mouth.</summary>
 return function drape(t,body,pivot){
  inverse.copy(pivot.quaternion).multiply(body.quaternion).multiply(arm.quaternion).invert()
  gravity.set(.035*sign,-1,.067*Math.sin(t*3+sign)).applyQuaternion(inverse)
  for(let i=0;i<v.count;i++){
   const j=i*3,d=hem[i]
   v.setXYZ(i,base[j]+gravity.x*d,base[j+1]+gravity.y*d,base[j+2]+gravity.z*d)
  }
  v.needsUpdate=true;cloth.computeVertexNormals()
 }
}
/// <summary>Coordinate jewelry, tailored collars, period hats, draped sashes and hair flowers.</summary>
export function tailor(body,head,g,c,f,bike,{part,tube,box,rod}){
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
 }else{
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