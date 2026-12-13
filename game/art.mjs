import {skirt,tailor,hasSkirt} from './fashion.mjs'
import * as T from './vendor/three.module.js'
import {colors,animals,word} from './rules.mjs'
const geo={portrait:new T.SphereGeometry(1,40,32),ball:new T.SphereGeometry(1,16,12),rock:new T.DodecahedronGeometry(1),box:new T.BoxGeometry(2,2,2),cone:new T.CylinderGeometry(.02,1,2,12),tube:new T.CylinderGeometry(1,1,2,16),skirt:new T.CylinderGeometry(.48,1,2,16),ring:new T.TorusGeometry(1,.1,6,24)}
const mats=new Map()
export const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
/// <summary>Use shared meshes and materials across all toys.</summary>
export function part(g,c,x,y,z,w,h=w,d=w,shape='ball',tilt=0){
 if(c?.isColor)c='#'+c.getHexString()
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}))
 let m=new T.Mesh(geo[shape],mats.get(c))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=tilt;g.add(m);return m
}
export const box=(...args)=>part(...args,'box')
export const tube=(...args)=>part(...args,'tube')
const white='#fff9ec',ink='#291d39',pink='#ff8c95',gold='#ffbf35'
/// <summary>Build a rounded toy animal facing positive Z, with species-specific silhouettes.</summary>
export function pet(parent,a,rare=false){
 let g=group(parent),id=a.id,c=rare?'#ffb7e6':a.tint,n=word(a.label),has=re=>re.test(n)
 let bird=has(/Pigeon|Raven|Duck|Parrot|Owl|Penguin|Flamingo|Macaw|Swan|Mallard/),frog=has(/frog/i),shell=has(/turtle|tortoise/i),long=has(/Swan|Flamingo|Camel|Pony|Unicorn/),horn=has(/Bison|Cow|Deer/),low=shell||has(/Gecko|Crocodile|Crab/),ears=has(/Rabbit|bunny/),point=has(/Fox|Fennec|wolf|Kitten|Raccoon|Pony|Unicorn/),flat=has(/Seal|Otter|Beaver/)
 let h=low?.54:long?1.55:1.05
 part(g,c,0,.59,-.1,.52,.52,.65)
 part(g,white,0,.54,.26,.39,.4,.32)
 if(long)part(g,c,0,1,.31,.23,.58,.23)
 if(shell||has(/Hedgehog|Bison|Camel/))part(g,shell?'#387754':c,0,.85,-.34,.63,.57,.63,'rock')
 let head=group(g,0,h,low?.49:.29)
 g.userData.head=head
 part(head,c,0,0,0,.64,.55,.54)
 for(let s of [-1,1]){
  if(!bird&&!frog&&!low&&!flat){
   let b=has(/Panda/)?ink:c
   part(head,b,.42*s,ears?.76:.44,0,.2,ears?.56:point?.34:.23,.17,point?'cone':'ball',-s*.24)
   part(head,pink,.42*s,ears?.76:.43,.105,.1,ears?.39:.12,.07,'ball',-s*.24)
  }
  if(horn)part(head,white,s*.53,.53,.07,.12,id===32?.4:.23,.12,'cone',-s*.55)
  if(has(/Panda|Raccoon|Owl/)||frog)part(head,frog?c:id===13?white:ink,s*.26,frog?.39:.08,.37,.25,.24,.17)
  let y=frog?.42:.06
  part(head,'#603735',s*.25,y,.484,.119,.146,.072)
  part(head,ink,s*.25,y,.51,.095,.128,.069)
  part(head,'white',s*.25-.023,y+.046,.57,.038)
  part(head,'white',s*.25+.035,y-.04,.573,.015)
  part(head,pink,s*.39,-.09,.427,.094,.047,.055)
  part(g,bird?(id===12?'#3dc0a4':c):c,s*.46,.56,0,.17,.31,bird?.47:.19,'ball',s*.29)
  for(let z of (bird?[0]:[-.39,.35]))part(g,bird?gold:c,s*.29,.2,z,.18,.2,.24)
  if(id===25)part(g,c,s*.8,.61,.25,.27,.27,.16)
  if(id===6)part(head,white,s*.23,.43,.23,.28)
  if(id===7)part(g,ink,s*.47,.66,-.24,.1,.18,.23)
 }
 if(bird)part(head,gold,0,-.1,.57,.18,.105,.2)
 else if(!frog){
  part(head,id===7?pink:white,0,-.18,.46,.28,.17,.16)
  part(head,ink,0,-.1,.61,.09,.055,.05)
 }else part(head,ink,0,-.14,.529,.12,.023,.024)
 if(id===3)for(let j=-1;j<=1;j++)part(head,'#713922',j*.115,.42,.295,.034,.11,.08)
 if(id===1)part(g,'#40a995',0,.77,.34,.39,.09,.16)
 if(id===9||id===31)part(head,'#f1b03c',0,-.11,.61,.255,.076,.225)
 if(id===22)for(let j of [-1,1])part(g,c,j*.31,.21,-.69,.22,.1,.42)
 if(id===27||id===12)for(let j of [-1,1])part(g,id===27?gold:'#3584dc',j*.55,.48,-.21,.116,.21,.42)
 if(id===39)part(head,gold,0,.62,.26,.14,.37,.14,'cone')
 if(id===0||id===3){
  let tail=group(g,.22,.24,-.48);g.userData.tail=tail
  for(let i=0;i<11;i++){
   let u=i/10,a=u*2.92,r=.105+.232*Math.sin(u*2.81)
   let x=.23*Math.sin(u*2.08),y=1.42*u,z=-.47*Math.sin(a)
   part(tail,c,x,y,z,r,r*1.12,r)
   part(tail,id===0?'#f7ae6b':'#ffe5b0',x+r*.64,y,z-.095,r*.39,r*.81,r*.79)
  }
  for(let side of [-1,1]){
   part(head,'#f7d2a1',side*.155,-.18,.456,.196,.143,.121)
   part(head,c,side*.446,.6,-.041,.123,.181,.082,'cone',-side*.31)
   part(g,c,side*.319,.624,.414,.112,.211,.118,'ball',side*.65)
   part(g,'#ffdaa8',side*.195,.494,.475,.083,.077,.076)
  }
  part(g,'#914d25',0,.526,.543,.155,.174,.136)
  part(g,'#5b331a',0,.627,.537,.182,.091,.141)
 }else if(has(/Fox|Fennec|Raccoon|Kitten|Puppy/)){
  part(g,c,.48,.79,-.63,.34,.69,.32,'ball',-.47)
  part(g,id<4?c:white,.68,1.27,-.62,.36)
 }
 if(bird)for(let side of [-1,1]){
  for(let i=0;i<4;i++){
   let plume=id===12||id===27?['#f9c142','#1b9f8f','#2688cd','#20447b'][i]:id===1?['#7a81a1','#525d7c','#838faf','#474e69'][i]:c
   part(g,plume,side*.541,.7-i*.085,-.081-i*.067,.116,.132,.414).rotation.x=.3
  }
 }
 if(id===5)for(let i=0;i<8;i++)part(head,'#543029',.48*Math.cos(i*.79),.39*Math.sin(i*.79),.198,.18,.202,.168)
 if(id===36||id===39)for(let i=0;i<7;i++)part(g,id===39?['#ffa5cc','#b6a1e9','#6fc6df'][i%3]:'#60382e',.064*Math.sin(i),1.93-i*.182,-.181,.168,.247,.179)
 if(bird)part(g,id===12?'#4086db':c,0,.64,-.75,.18,.12,.51)
 if(rare)for(let i=-1;i<=1;i++)part(head,gold,i*.18,.63,.1,.12,.17,.12,'cone')
 return g
}
const shared=new Set(Object.values(geo))
/// <summary>Release per-outfit GPU buffers while keeping the shared meshes and palette.</summary>
export function release(g){
 g.traverse(m=>{
  if(!m.isMesh||shared.has(m.geometry))return
  m.geometry.dispose();m.material.dispose()
 })
 g.clear()
}
const up=new T.Vector3(0,1,0),vec=new T.Vector3(),tau=2*Math.PI
/// <summary>Orient a bone or frame member between two joints.</summary>
function span(m,a,b){
 vec.subVectors(b,a)
 m.position.copy(a).addScaledVector(vec,.5)
 m.scale.y=vec.length()*.5
 m.quaternion.setFromUnitVectors(up,vec.normalize())
 return m
}
/// <summary>Place a round frame tube.</summary>
function rod(g,c,r,a,b){return span(tube(g,c,0,0,0,r,1,r),new T.Vector3(...a),new T.Vector3(...b))}

let embroidery
/// <summary>Weave a star medallion and double gold piping into the cape.</summary>
function silk(){
 if(embroidery)return embroidery
 let cloth=document.createElement('canvas');cloth.width=256;cloth.height=384
 let ctx=cloth.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,256,384);ctx.fillStyle='#000';ctx.strokeStyle='#000'
 for(let inset of [5,13]){ctx.lineWidth=inset===5?5:1.8;ctx.strokeRect(inset,inset,256-inset*2,384-inset*2)}
 ctx.translate(128,209)
 for(let i=0;i<8;i++){
  ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-11,19);ctx.lineTo(0,i%2?43:63);ctx.lineTo(11,19);ctx.fill()
  ctx.beginPath();ctx.arc(0,76,3.5,0,tau);ctx.fill()
 }
 ctx.beginPath();ctx.arc(0,0,68,0,tau);ctx.stroke()
 embroidery=new T.CanvasTexture(cloth)
 return embroidery
}
/// <summary>Anchor fabric at the shoulders and lift the free edge with air speed.</summary>
function mantle(g,c,bike,guest){
 let geo=new T.PlaneGeometry(1,1,16,20),v=geo.attributes.position
 let mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.49,map:silk()})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.fabric={value:new T.Color(c).multiplyScalar(.72)}
  shader.fragmentShader='uniform vec3 fabric;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(vec3(1.,.68,.23),fabric,diffuseColor.r);')
 }
 let m=new T.Mesh(geo,mat);m.frustumCulled=false;g.add(m)
 return (t,p)=>{
  let lift=Math.min(1,(p.speed||0)*.128)
  for(let i=0;i<v.count;i++){
   let u=i%17/8-1,k=Math.floor(i/17)/20
   let wave=Math.sin(k*7-t*5+u*1.9)*(.028+lift*.09)
   let tail=k*k
   let x=u*(.185+.247*k)+tail*((bike?.59:0)+Math.sin(t*2.7)*.08+(p.lean||0)*.75)
   let y=1.47-k*(bike?.42:.98)+tail*(lift*.39+.05*u*u+wave)
   let z=-.112-k*(bike?.87+lift*.43:.41)+k*.04*Math.cos(11*u)+tail*(wave-.07*(1-u*u))
   if(guest&&bike){x+=.84*k-.27*u*k;z+=k*(.58+.26*lift)}
   v.setXYZ(i,x,y,z)
  }
  v.needsUpdate=true;geo.computeVertexNormals()
 }
}
/// <summary>Fit the royal city bicycle with fenders, spokes, saddle, brass bell and wicker carrier.</summary>
function bicycle(root){
 const teal='#126463',brass='#e2a84c',leather='#804126',rim='#eee2bd'
 let front=group(root,0,0,.68),wheels=[]
 for(let s of [-1,1]){
  let mount=s>0?front:root,z=s>0?0:-.68
  let wheel=group(mount,0,.39,z);wheel.rotation.y=Math.PI/2;wheels.push(wheel)
  for(let [radius,thickness,c] of [[.36,.032,'#251c27'],[.333,.014,rim],[.312,.007,brass]]){
   let ring=new T.Mesh(new T.TorusGeometry(radius,thickness,7,40),new T.MeshStandardMaterial({color:c}))
   wheel.add(ring)
  }
  for(let j=0;j<10;j++)part(wheel,'#a7aaa6',0,0,0,.316,.003,.003,'box',j*Math.PI/10)
  part(wheel,brass,0,0,0,.045,.045,.086)
  let fender=new T.Mesh(new T.TorusGeometry(.417,.026,6,28,2.32),new T.MeshStandardMaterial({color:teal}))
  fender.rotation.set(0,Math.PI/2,.4);fender.position.set(0,.39,z);mount.add(fender)
  for(let j of [-1,1]){
   rod(mount,teal,.019,[j*.065,.39,z],[j*.036,.92,z-s*.18])
   if(s<0){
    rod(root,teal,.021,[j*.065,.39,z],[j*.065,.425,.025])
    rod(root,teal,.022,[j*.065,.39,z],[j*.052,.91,-.15])
   }
  }
 }
 rod(root,teal,.036,[0,.425,.02],[0,1.01,-.18])
 rod(root,teal,.039,[0,.425,.02],[0,.53,.29])
 rod(root,teal,.034,[0,.53,.29],[0,.96,.51])
 rod(root,brass,.017,[0,.69,-.07],[0,.71,.38])
 rod(root,brass,.026,[0,.86,.53],[0,1.27,.44])
 part(root,leather,0,1,-.17,.174,.068,.225)
 rod(root,brass,.022,[-.32,1.27,.44],[.32,1.27,.44])
 for(let s of [-1,1])rod(root,leather,.032,[s*.29,1.27,.46],[s*.33,1.265,.35])
 part(root,brass,.215,1.32,.44,.06,.065,.06)
 part(root,brass,0,1.035,.65,.092,.092,.11)
 part(root,white,0,1.035,.72,.078,.078,.054)
 box(root,leather,0,.886,-.75,.272,.023,.234)
 for(let j=0;j<9;j++)box(root,j%2?'#ad7141':'#c89155',0,.934+.029*j,-.762,.25+j*.005,.015,.22+j*.004)
 for(let j of [-1,1])box(root,leather,.178*j,1.04,-1.018,.023,.14,.012)
 part(root,'#cb183e',0,.863,-1.008,.054,.046,.03)
 return {front,wheels}
}
/// <summary>Create a jointed rider in a fitted outfit and crown.</summary>
export function rider(parent,s,bike){
 let root=group(parent),g=group(root,0,bike?.16:0,bike?-.16:0),c=colors[s.color],f=s.style
 let hair=['#54272a','#241b2c','#c77e33','#96351c','#814da0'][s.hair],skin=['#ffceaa','#db9264','#96543c','#5d382c'][s.skin]
 let dress=hasSkirt(f),denim='#31517a',legs=[]
 let body=group(g,0,1,0);body.rotation.x=bike?.29:0
 let head=group(body,0,.827,0);head.rotation.x=bike?-.26:0
 tube(body,skin,0,.54,0,.088,.124,.086)
 part(body,c,0,.268,0,.205,.264,.139)
 part(body,c,0,.063,0,.153,.185,.113)
 if(f===1)tube(body,skin,0,.026,0,.148,.052,.114)
 if(f===6)part(body,white,0,.38,.127,.078,.115,.021,'cone').rotation.x=Math.PI
 if(f===7)box(body,denim,0,.182,.107,.12,.16,.036)
 tube(body,gold,0,.005,0,.163,.025,.132)
 part(body,'#2a9daf',0,.007,.133,.048,.054,.023)
 if(dress)skirt(g,c,f,bike)
 part(head,skin,0,0,0,.272,.305,.255,'portrait')
 part(head,hair,0,.065,-.047,.299,.323,.27)
 let gleam=new T.Color(hair).lerp(new T.Color('#ffbc68'),.09)
 for(let j=-5;j<=5;j++){
  let a=j*.29
  part(head,j%3?hair:gleam,.22*Math.sin(a),.206-.09*Math.abs(a),.193*Math.cos(a),.082,.133,.073,'ball',-.39+a*.52)
  let depth=s.cut===3?.29:.12
  part(head,j%4?hair:gleam,.23*Math.sin(a),.05-depth*.32,-.213*Math.cos(a),.082,.242+depth*.38,.088,'ball',-.13*a)
 }
 for(let sign of [-1,1]){
  if(s.cut===0||s.cut===2)for(let j=0;j<6;j++){
   let a=j*tau/6
   part(head,j%2?hair:gleam,sign*(.225+.065*Math.cos(a)),(s.cut===0?-.162:.204)+.055*Math.sin(a),-.136,.088,s.cut===0?.184:.092,.106)
  }
  part(head,skin,.255*sign,-.045,0,.048,.062,.042)
  part(head,gold,.271*sign,-.126,.013,.024,.039,.022)
  let eye=group(head,.11*sign,-.018,.222);eye.rotation.y=.36*sign
  part(eye,white,0,0,0,.065,.068,.024)
  part(eye,'#49322a',0,0,.016,.049,.061,.021)
  part(eye,ink,0,.009,.028,.036,.048,.016)
  part(eye,white,-.014,.032,.043,.014)
  part(eye,hair,0,.098,-.016,.062,.011,.012,'ball',-sign*.16)
  part(eye,ink,sign*.051,.046,.013,.032,.008,.011,'ball',sign*.36)
  part(eye,'#eb907c',sign*.041,-.081,-.012,.054,.02,.014)
  let arm=group(body,sign*.196,.419,0)
  let elbow=[sign*.106,-.245,bike?.026:0],hand=[sign*.126,bike?-.25:-.443,bike?.376:.105]
  part(arm,c,0,-.04,0,.098,.118,.105)
  rod(arm,c,.058,[0,0,0],elbow);part(arm,c,...elbow,.061)
  rod(arm,white,.049,elbow,hand);part(arm,white,...hand,.064,.065,.064)
  let pants=[1,7,18].includes(f)?denim:c
  if([25,26,29].includes(f)){
   let sleeve=part(arm,c,sign*.067,-.245,.03,.131,.247,.15,'box',sign*.15)
   sleeve.rotation.x=bike?-.74:0
   for(let j=0;j<3;j++)for(let k=0;k<5;k++){
    let a=k*tau/5
    part(sleeve,j%2?gold:white,.42*Math.sin(j*2)+.156*Math.cos(a),.44-j*.461+.082*Math.sin(a),1.013,.115,.062,.022)
   }
   part(arm,gold,sign*.067,-.433,bike?.228:.03,.135,.018,.157,'box',sign*.15)
  }else if([0,5,10,11,13,16,17,24].includes(f)){
   for(let j=0;j<8;j++)part(arm,j%2?c:new T.Color(c).lerp(new T.Color(white),.14),.067*Math.cos(j*tau/8),-.056,.068*Math.sin(j*tau/8),.045,.099,.045)
   tube(arm,gold,sign*.05,-.142,.012,.08,.014,.077)
  }
  if(f===19||f===2)part(arm,c,sign*.051,-.124,.013,.083,.165,.085,'ball',sign*.36)
  let thigh=tube(root,dress?c:pants,0,0,0,f===2?.12:.084,1,.094)
  let calf=tube(root,dress||f===3?white:pants,0,0,0,f===2?.11:.064,1,.067)
  if(!dress){
   let trim=[1,7,18].includes(f)?'#cfab76':white
   let wide=f===2||f===19
   if(wide){thigh.scale.x=.108;calf.scale.x=.093}
   box(thigh,trim,0,.51,1.015,.59,.025,.045)
   box(thigh,wide?'#355068':'#243e60',sign*.56,.21,.75,.44,.36,.135)
   part(thigh,gold,sign*.62,.37,.93,.102,.055,.08)
   box(calf,trim,sign*.92,0,0,.074,.96,.118)
   tube(calf,trim,0,-.821,0,1.044,.097,1.054)
   if(f===18)part(calf,denim,0,-.417,0,1.514,.606,1.44,'skirt')
   if(f===3)tube(thigh,white,0,-.76,0,1.055,.123,1.086)
  }
  let shoe=group(root)
  part(shoe,c,0,0,.044,.078,.061,.139)
  part(shoe,gold,0,-.043,.045,.077,.021,.14)
  part(shoe,gold,0,.046,.117,.044,.022,.03)
  legs.push({sign,thigh,calf,shoe,crank:bike?tube(root,gold,0,0,0,.017,1,.017):null})
 }
 part(head,skin,0,-.079,.241,.025,.023,.025)
 for(let j=-3;j<=3;j++)part(head,'#ad4b50',j*.015,-.14+j*j*.002,.223,.011,.009,.009)
 tailor(body,head,g,c,f,bike,{part,tube,box,rod})
 let bikeParts=bike?bicycle(root):null
 let flutter=[0,5,9,11,20,21,23].includes(f)?mantle(g,c,bike,s.guest):null
 /// <summary>Resolve each knee from the crank position and animate pedal rotation independently of coasting wheels.</summary>
 function animate(t,p){
  flutter?.(t,p)
  if(bike){
   bikeParts.front.rotation.y=-(p.steer||0)*.34
   for(let wheel of bikeParts.wheels)wheel.rotation.z=p.steps
  }
  for(let {sign,thigh,calf,shoe,crank} of legs){
   let a=(bike?p.cadence||0:p.steps)+(sign===1?0:Math.PI)
   let hip=new T.Vector3(sign*(bike?.154:.095),bike?1.05:.92,bike?-.16:0)
   let foot=shoe.position
   if(bike){
    foot.set(sign*.176,.509+.175*Math.cos(a),.014+.175*Math.sin(a))
    span(crank,new T.Vector3(sign*.126,.425,.014),new T.Vector3(foot.x,foot.y-.077,foot.z))
   }else{
    foot.set(sign*.103,.082+(p.moving?.18*Math.max(0,Math.cos(a)):0),p.moving?.322*Math.sin(a):0)
   }
   let leg=hip.clone().sub(foot),bend=Math.sqrt(Math.max(.001,.435**2-leg.lengthSq()*.25))
   let knee=hip.clone().lerp(foot,.5).addScaledVector(new T.Vector3(0,-leg.z,leg.y).normalize(),bend)
   span(thigh,hip,knee);span(calf,knee,foot)
  }
 }
 animate(0,{steps:0})
 return {root,animate}
}