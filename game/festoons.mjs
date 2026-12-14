import * as T from './vendor/three.module.js'
import {part,group,box,tube,rod,batchParts} from './art.mjs'
import {displayDish} from './snacks.mjs'

const gold='#efbf67',ivory='#fff7db',tau=2*Math.PI
/// <summary>Draw the selected dye or textile as a crest shared by the dance floor and silk banners.</summary>
function crest(ctx,theme,x,y,r){
 const {motif,dark,light}=theme
 ctx.save();ctx.translate(x,y);ctx.scale(r,r)
 /// <summary>Paint a curved petal or loop around the center point.</summary>
 function oval(x,y,w,h,c,angle=0){
  ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,tau);ctx.fill()
 }
 oval(0,0,1,1,gold);oval(0,0,.955,.955,dark)
 const rays={sun:18,petal:8,sprig:12,feather:14,braid:12,star:8,snow:6,rose:9,shell:10,leaf:7,cloud:5,fan:13,rainbow:7}
 const n=rays[motif]||8
 for(let j=0;j<n;j++){
  const tint=j%2?light:ivory
  if(motif==='rainbow')ctx.fillStyle=['#ed566c','#f39741','#edd955','#80d690','#599ed1','#925ecb','#db70a4'][j]
  else ctx.fillStyle=tint
  if(['star','snow','gem','rainbow'].includes(motif)){
   const h=motif==='star'&&j%2?.66:.879
   ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(.137,-.34);ctx.lineTo(0,0);ctx.lineTo(-.137,-.34);ctx.fill()
   if(motif==='snow')for(const s of [-1,1])oval(s*.099,-.593,.041,.188,tint,s*.63)
  }else if(motif==='bow'||motif==='spool'||motif==='braid'||motif==='curl'){
   oval(0,-.486,.17,.379,tint,.23);oval(0,-.5,.085,.266,dark,.23)
  }else{
   const twist=['leaf','rose','feather','sprig'].includes(motif)?.41:0
   oval(0,-.486,Math.min(.298,1.47/n),.371,tint,twist)
   oval(0,-.45,.017,.263,gold,twist)
  }
  ctx.rotate(tau/n)
 }
 oval(0,0,motif==='sun'?.42:.26,motif==='sun'?.42:.26,gold)
 oval(0,0,.147,.147,dark);oval(-.02,-.036,.072,.072,ivory)
 ctx.restore()
}
/// <summary>Make a fabric or parquet texture once per event and keep it for cleanup.</summary>
function paint(size,draw,maps){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 draw(canvas.getContext('2d'))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 maps.push(map)
 return map
}
/// <summary>Lay a parquet dance floor and hang the lead decorator's colors and crest in the hall.</summary>
export function banquet(parent,theme,dish){
 const maps=[],{light,dark}=theme
 const floor=paint(1536,ctx=>{
  ctx.fillStyle='#663a32';ctx.fillRect(0,0,1536,1536)
  ctx.save();ctx.translate(768,768);ctx.rotate(Math.PI/4)
  for(let i=-18;i<=18;i++)for(let j=-23;j<=23;j++){
   ctx.fillStyle=['#b97a4b','#ce915f','#d79862','#c5854b','#c88253'][(i*31+j*47+2000)%5]
   ctx.fillRect(i*144+(j%2)*72,j*48,143,47)
  }
  ctx.restore()
  for(const k of [20,34,48]){
   ctx.strokeStyle=k===34?dark:gold;ctx.lineWidth=k===34?20:7;ctx.strokeRect(k,k,1536-2*k,1536-2*k)
  }
  ctx.save();ctx.translate(768,728)
  for(const r of [504,484,466,420,342]){
   ctx.strokeStyle=r===484?dark:gold;ctx.lineWidth=r===484?29:6
   ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()
  }
  for(let j=0;j<32;j++){
   ctx.rotate(tau/32);ctx.fillStyle=ivory;ctx.fillRect(-5,-491,10,15)
   ctx.fillStyle=j%2?dark:gold;ctx.beginPath();ctx.moveTo(0,-408);ctx.lineTo(31,-274);ctx.lineTo(-31,-274);ctx.fill()
  }
  crest(ctx,theme,0,0,284);ctx.restore()
  for(const x of [171,1365])for(const y of [171,1365])crest(ctx,theme,x,y,93)
 },maps)
 const herringbone=new T.Mesh(new T.PlaneGeometry(21.62,17.6),new T.MeshStandardMaterial({map:floor,roughness:.43}))
 herringbone.position.y=.014;herringbone.rotation.x=-Math.PI/2;parent.add(herringbone)
 const silk=paint(512,ctx=>{
  ctx.fillStyle=dark;ctx.fillRect(0,0,512,512)
  for(let i=0;i<512;i+=8){
   ctx.fillStyle='rgba(255,245,190,'+(.09+.086*Math.sin(.057*i))+')';ctx.fillRect(i,0,8,512)
  }
  ctx.strokeStyle=gold;ctx.lineWidth=10;ctx.strokeRect(13,11,486,492)
  crest(ctx,theme,256,264,176)
 },maps)
 const fabric=new T.MeshStandardMaterial({map:silk,side:T.DoubleSide})
 const fixed=group(parent)
 for(const x of [-9.23,-3.38,3.38,9.23]){
  const panel=new T.PlaneGeometry(1.62,3.26,24,5),v=panel.attributes.position
  for(let i=0;i<v.count;i++){
   const u=v.getX(i)
   v.setZ(i,.093*Math.cos(u*17))
   if(v.getY(i)<-1.5)v.setY(i,-1.75+.69*Math.abs(u))
  }
  panel.computeVertexNormals()
  const flag=new T.Mesh(panel,fabric);flag.position.set(x,3.93,-7.94);parent.add(flag)
  rod(fixed,gold,.06,[x-1,5.56,-7.95],[x+1,5.56,-7.95])
  for(const side of [-1,1])part(fixed,gold,x+side,5.56,-7.95,.109)
  part(fixed,gold,x,2.06,-7.94,.09,.24,.09,'cone')
 }
 // Two scalloped garlands and suspended lanterns at the back of the stage.
 for(const side of [-1,1]){
  let last
  for(let i=0;i<=30;i++){
   const u=i/30,x=side*u*10.52,y=6.64-1.59*Math.sin(Math.PI*u)
   const at=[x,y,-6.36]
   if(last)rod(fixed,gold,.034,last,at)
   last=at
   part(fixed,i%2?light:ivory,x,y-.112,-6.36,.079)
   if(i%6===3){
    tube(fixed,gold,x,y-.319,-6.36,.019,.32,.019)
    part(fixed,light,x,y-.759,-6.36,.267,.382,.266)
    for(const dy of [.493,.742,1.04])tube(fixed,gold,x,y-dy,-6.36,dy===.742?.279:.214,.036,dy===.742?.279:.214)
    part(fixed,ivory,x,y-.8,-6.119,.084,.142,.082)
   }
  }
 }
 const glow=new T.MeshBasicMaterial({color:'#fff8bc'})
 const bulb=new T.SphereGeometry(1,10,8)
 for(const side of [-1,1]){
  const x=side*7.74
  box(fixed,dark,x,.527,-1.86,1.058,.514,3.13)
  for(const y of [.142,.936])box(fixed,gold,x,y,-1.86,1.07,.052,3.16)
  box(fixed,ivory,x,1.068,-1.86,1.126,.082,3.21)
  box(fixed,light,x,1.157,-1.86,.54,.018,3.21)
  for(let i=0;i<3;i++){
   const z=-3.91+i*2.01
   const stand=group(fixed,x,1.176,z);stand.scale.setScalar(i===1?.487:.366)
   displayDish(stand,dish.food)
   if(dish.label==='Pear fruit salad'){
    part(stand,'#cad756',0,1.34,0,.35,.359,.35)
    part(stand,'#b9ce48',0,1.6,0,.232,.37,.232)
    rod(stand,'#6e482b',.047,[0,1.9,0],[.08,2.16,0])
   }
  }
  for(const z of [-2.88,-.881]){
   for(let j=-1;j<=1;j++){
    const u=x+j*.52
    tube(fixed,gold,u,1.2,z,.119,.024,.119)
    rod(fixed,gold,.026,[u,1.21,z],[u,1.43,z])
    part(fixed,theme.dark,u,1.49,z,.124,.153,.123)
    tube(fixed,gold,u,1.582,z,.105,.016,.106)
   }
  }
  for(const z of [-6.91,3.11]){
   const x=side*8.47
   tube(fixed,gold,x,.099,z,.42,.08,.42);tube(fixed,gold,x,1.07,z,.081,1,.081)
   for(let j=-1;j<=1;j++){
    const yy=2.52-.35*Math.abs(j),dx=x+j*.406
    rod(fixed,gold,.046,[x,1.54,z],[dx,yy-.29,z])
    tube(fixed,gold,dx,yy-.24,z,.134,.056,.134)
    tube(fixed,ivory,dx,yy,z,.089,.212,.089)
    const flame=new T.Mesh(bulb,glow)
    flame.position.set(dx,yy+.33,z);flame.scale.set(.063,.145,.063);parent.add(flame)
   }
  }
  // Matching pedestals for the two animal hosts.
  tube(fixed,gold,side*3.43,.132,-5.61,.955,.131,.955)
  tube(fixed,dark,side*3.43,.349,-5.61,.903,.164,.903)
  tube(fixed,light,side*3.43,.547,-5.61,.934,.055,.934)
 }
 tube(fixed,dark,0,.196,-5.94,1.67,.19,1.25)
 tube(fixed,gold,0,.408,-5.94,1.74,.038,1.27)
 tube(fixed,light,0,.469,-5.94,1.69,.034,1.2)
 batchParts(fixed)
 return ()=>maps.forEach(map=>map.dispose())
}
