import {skirt,hasSkirt,drapedSleeve} from './clothing/garments.mjs'
import {tailor} from './clothing/tailoring.mjs'
import {mantle} from './clothing/capes.mjs'
import {bodice,armMesh,legMesh} from './clothing/fit.mjs'
import * as T from './vendor/three.module.js'
import {colors} from './rules.mjs'
import {bikeFor} from './bikes.mjs'
const geo={portrait:new T.SphereGeometry(1,40,32),ball:new T.SphereGeometry(1,16,12),rock:new T.DodecahedronGeometry(1),box:new T.BoxGeometry(2,2,2),cone:new T.CylinderGeometry(.02,1,2,12),tube:new T.CylinderGeometry(1,1,2,16),skirt:new T.CylinderGeometry(.48,1,2,16),ring:new T.TorusGeometry(1,.1,6,24)}
/// <summary>Round the crust on a diagonal half sandwich. The same profile forms each thin filling.</summary>
function sandwichSlice(){
 const triangle=new T.Shape()
 triangle.moveTo(-.88,-.63);triangle.lineTo(.88,-.63)
 triangle.quadraticCurveTo(1.04,-.63,.93,-.49)
 triangle.lineTo(.084,.84);triangle.quadraticCurveTo(0,.94,-.084,.84)
 triangle.lineTo(-.93,-.49);triangle.quadraticCurveTo(-1.04,-.63,-.88,-.63)
 const slice=new T.ExtrudeGeometry(triangle,{depth:1.8,bevelSegments:2,bevelThickness:.1,bevelSize:.034,curveSegments:5})
 return slice.translate(0,0,-.9).rotateX(-Math.PI/2)
}
geo.slice=sandwichSlice()
const mats=new Map()
export const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
/// <summary>Use shared meshes and materials across all toys.</summary>
export function part(g,c,x,y,z,w,h=w,d=w,shape='ball',tilt=0){
 if(c?.isColor)c='#'+c.getHexString()
 if(!mats.has(c)){
  const gilded=[gold,'#efbb52','#e2a84c','#f2bd64'].includes(c)
  const polished=[ink,'#126463','#2a9daf','#49322a','#cb183e'].includes(c)
  mats.set(c,new T.MeshStandardMaterial({color:c,roughness:gilded?.32:polished?.24:.68,metalness:gilded?.33:.016}))
 }
 let m=new T.Mesh(geo[shape],mats.get(c))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=tilt;g.add(m);return m
}
export const box=(...args)=>part(...args,'box')
export const tube=(...args)=>part(...args,'tube')
const white='#fff9ec',ink='#291d39',pink='#ff8c95',gold='#ffbf35'
export {pet} from './wildlife.mjs'
const shared=new Set(Object.values(geo))
const finishes=new Map()
/// <summary>Draw rigid, solid-color decorations together while preserving their local transforms and finishes.</summary>
export function batchParts(parent){
 parent.updateWorldMatrix(true,true)
 const inverse=parent.matrixWorld.clone().invert(),groups=new Map()
 parent.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||!shared.has(m.geometry))return
  const finish=m.material.roughness+':'+m.material.metalness,key=m.geometry.id+':'+finish
  if(!finishes.has(finish)){
   const material=m.material.clone()
   material.color.set(0xffffff);finishes.set(finish,material)
  }
  if(!groups.has(key))groups.set(key,{material:finishes.get(finish),list:[]})
  groups.get(key).list.push(m)
 })
 const local=new T.Matrix4()
 for(const {material,list} of groups.values()){
  if(list.length<2)continue
  const batch=new T.InstancedMesh(list[0].geometry,material,list.length)
  list.forEach((m,i)=>{
   batch.setMatrixAt(i,local.multiplyMatrices(inverse,m.matrixWorld))
   batch.setColorAt(i,m.material.color)
   m.removeFromParent()
  })
  parent.add(batch)
 }
}
/// <summary>Release per-outfit GPU buffers while keeping the shared meshes and palette.</summary>
export function release(g){
 g.traverse(m=>{
  if(m.isInstancedMesh){m.dispose();return}
  // Keep shared geometry and textures alive when releasing a rig or its individual tint.
  if(m.isSkinnedMesh){
   m.skeleton.dispose()
   if(m.userData.privateCoat)m.material.dispose()
   return
  }
  if(!m.isMesh||shared.has(m.geometry))return
  if(m.userData.ownsMap)m.material.map?.dispose()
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
export function rod(g,c,r,a,b){return span(tube(g,c,0,0,0,r,1,r),new T.Vector3(...a),new T.Vector3(...b))}

let willow
/// <summary>Paint alternating strands over the ribs of the oval bicycle basket.</summary>
function wicker(){
 if(willow)return willow
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#643418';ctx.fillRect(0,0,512,128)
 for(let i=0;i<32;i++){
  ctx.fillStyle='#b56834';ctx.fillRect(i*16+4,0,8,128)
 }
 for(let j=0;j<8;j++)for(let i=-1;i<17;i++){
  let x=32*i+j%2*16,y=j*16
  let grad=ctx.createLinearGradient(x,y,x,y+15)
  for(let [k,c] of [[0,'#ab552b'],[.23,'#ffc777'],[.56,'#dc9346'],[1,'#794223']])grad.addColorStop(k,c)
  ctx.fillStyle=grad
  ctx.beginPath();ctx.roundRect(x-4,y,30,15,6);ctx.fill()
 }
 willow=new T.CanvasTexture(canvas);willow.colorSpace=T.SRGBColorSpace
 return willow
}
/// <summary>Turn the buckles outwards on both ends of the bike, with a raised rack at the front.</summary>
export function carrier(root,front,side=0){
 const rack=group(root,side,side?-.212:front?.154:0,front?.098:0)
 if(side)for(const z of [-.9,-.64])rod(root,'#804126',.025,[.1,.9,z],[side,.68,z])
 if(front)rack.rotation.y=Math.PI
 const basket=new T.Mesh(new T.CylinderGeometry(.342,.268,.293,32,1,true),new T.MeshStandardMaterial({map:wicker(),side:T.DoubleSide}))
 basket.name=side?'Side basket':front?'Front basket':'Rear basket'
 basket.scale.z=.823;basket.position.set(0,1.036,-.782);rack.add(basket)
 tube(rack,'#804126',0,.889,-.782,.269,.024,.222)
 for(let [y,r] of [[.905,.269],[1.181,.339]]){
  const rim=part(rack,'#e3a45e',0,y,-.782,r,r*.821,.184,'ring')
  rim.rotation.x=Math.PI/2
 }
 for(let j of [-1,1]){
  const strap=box(rack,'#804126',.145*j,1.036,-1.006,.025,.146,.017)
  strap.rotation.set(-.195,-.424*j,0)
  part(rack,'#e2a84c',.15*j,1.079,-1.03,.018)
  if(!side)rod(root,'#e2a84c',.013,[.07*j,.396,front?.68:-.68],[.198*j,front?1.018:.864,front?.915:-.817])
 }
}
/// <summary>Fit the selected frame with fenders, spokes, saddle, brass bell and wicker carriers.</summary>
export function bicycle(root,s={}){
 const bike=bikeFor(s),extra=!!s.garage?.basket
 const teal=bike.color,brass='#e2a84c',leather='#804126',rim='#eee2bd'
 let front=group(root,0,0,.68),wheels=[]
 for(let s of [-1,1]){
  let mount=s>0?front:root,z=s>0?0:-.68
  let wheel=group(mount,0,.39,z);wheel.rotation.y=Math.PI/2;wheels.push(wheel)
  for(let [radius,thickness,c] of [[bike.mountain?.347:.36,bike.mountain?.045:.032,'#251c27'],[.323,.014,rim],[.306,.007,brass]]){
   let ring=new T.Mesh(new T.TorusGeometry(radius,thickness,7,40),new T.MeshStandardMaterial({color:c}))
   wheel.add(ring)
  }
  for(let j=0;j<10;j++)part(wheel,'#a7aaa6',0,0,0,.316,.003,.003,'box',j*Math.PI/10)
  part(wheel,brass,0,0,0,.045,.045,.086)
  if(bike.mountain){
   const tread=group(wheel)
   for(let j=0;j<32;j++){
    const angle=j*Math.PI/16
    const lug=box(tread,'#403341',.388*Math.cos(angle),.388*Math.sin(angle),0,.008,.019,.043)
    lug.rotation.z=angle;lug.rotation.y=j%2?.08:-.08
   }
   batchParts(tread)
  }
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
 if(bike.mountain){
  rod(root,teal,.026,[0,.89,-.14],[0,.934,.49])
  for(const j of [-1,1])rod(root,brass,.029,[j*.057,.54,.63],[j*.044,.79,.544])
 }
 if(bike.electric){
  const battery=group(root,0,.709,.365)
  battery.name='Battery';battery.rotation.x=.46
  box(battery,'#243048',0,0,0,.073,.208,.062)
  for(const y of [-.18,.18])box(battery,brass,0,y,0,.075,.014,.064)
  for(const j of [-1,1])for(const y of [-.064,0,.064])box(battery,'#79efcf',j*.074,y,0,.004,.017,.034)
  part(root,teal,0,.39,-.68,.082,.092,.092)
 }
 rod(root,brass,.026,[0,.86,.53],[0,1.27,.44])
 part(root,leather,0,1,-.17,.174,.068,.225)
 rod(root,brass,.022,[-.32,1.27,.44],[.32,1.27,.44])
 for(let s of [-1,1])rod(root,leather,.032,[s*.29,1.27,.46],[s*.33,1.265,.35])
 part(root,brass,.215,1.32,.44,.06,.065,.06)
 const lamp=extra?1.064:.65
 part(root,brass,0,1.035,lamp,.092,.092,.11)
 part(root,white,0,1.035,lamp+.07,.078,.078,.054)
 carrier(root,false)
 if(extra)carrier(root,true)
 for(let j of [-1,1])rod(root,'#583f37',.01,[-.098,.425+.094*j,.005],[-.098,.39+.048*j,-.68])
 for(let [z,y,r] of [[.005,.425,.098],[-.68,.39,.051]])part(root,brass,-.098,y,z,r,r,r,'ring').rotation.y=Math.PI/2
 part(root,'#cb183e',0,.863,-1.008,.054,.046,.03)
 return {front,wheels}
}
/// <summary>Comb tapered, shaded locks around the head and join them into a single surface for rendering.</summary>
function coiffure(head,hair,cut,c){
 const comb=group(head),positions=[],tones=[],indices=[],steps=22,sides=9
 const base=new T.Color(hair),shine=base.clone().lerp(new T.Color('#ffcd94'),.12)
 part(comb,hair,0,.076,-.057,.297,.312,.272,'portrait')
 /// <summary>Follow a hand-shaped guide with a narrowing elliptical curl and a ribbon of reflected light.</summary>
 function lock(guide,radius,tint=0){
  const curve=new T.CatmullRomCurve3(guide.map(point=>new T.Vector3(...point)))
  const frames=curve.computeFrenetFrames(steps,false)
  const center=new T.Vector3(),point=new T.Vector3(),tone=new T.Color()
  const offset=positions.length/3
  for(let i=0;i<=steps;i++){
   const u=i/steps,k=Math.sin(Math.PI*u),width=radius*(.035+.965*Math.pow(Math.max(k,0),.52))*(1.18-.33*u)
   curve.getPointAt(u,center)
   for(let j=0;j<sides;j++){
    const a=j*tau/sides
    point.copy(center).addScaledVector(frames.normals[i],width*Math.cos(a)).addScaledVector(frames.binormals[i],width*.81*Math.sin(a))
    positions.push(point.x,point.y,point.z)
    const ribbon=.5+.5*Math.sin(3*a+u*3)
    const gloss=Math.exp(-((point.y-.206)**2)*88)
    tone.copy(base).lerp(shine,tint+.18*ribbon+.35*gloss*ribbon).multiplyScalar(.72+.35*k)
    tones.push(tone.r,tone.g,tone.b)
    if(i){
     const p=offset+i*sides+j,q=offset+i*sides+(j+1)%sides
     indices.push(p-sides,q-sides,p,q-sides,q,p)
    }
   }
  }
 }
 // Side part, swept fringe and the two wisps in front of the ears.
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)lock([
   [-.075,.324,.074-j*.028],[-.064+s*.108,.256+j*.023,.171-j*.033],
   [s*(.16+j*.025),.167+j*.035,.165-j*.026],[s*(.266+j*.001),.097+j*.015,.083-j*.055],
   [s*.238,.018,-.155]
  ],.066,j===2?.11:0)
  lock([[.21*s,.18,.086],[.267*s,.046,.091],[.268*s,-.078,.068],[.246*s,-.118,.115]],.038)
 }
 for(let j=-5;j<=5;j++){
  if(cut===4)break
  const a=j*.297,x=Math.sin(a),z=Math.cos(a),length=cut===3?.526:cut===1?.26:.206
  lock([[x*.068,.341,-.093*z],[x*.196,.261,-.212*z-.043],[x*.242,.109,-.256*z-.033],
   [x*.257-.025,-.069,-.24*z-.053],[x*.235+.04,-length*.76,-.171*z-.125],
   [x*.218-.028,-length+.052*Math.abs(x),-.176*z-.09]],.079+.01*Math.cos(j*3),.06*(j%2))
 }
 for(let s of [-1,1]){
  if(cut===0||cut===3)for(let j=0;j<3;j++){
   const x=s*(.19+j*.053),y=cut===0?-.328:-.48
   lock([[x,.143,-.118],[x+.059*s,.022,-.154],[x+.017*s,y*.41,-.24],[x+.065*s,y*.73,-.18],[x,y,-.116],[x-.035*s,y+.012,-.169]],.076,j===0?.19:0)
  }
  if(cut===2)for(let j=0;j<7;j++){
   const a=tau*j/7
   lock([[s*.211,.128,-.139],[s*(.262+.062*Math.cos(a)),.176+.076*Math.sin(a),-.187],
    [s*(.268+.063*Math.cos(a+.77)),.202+.069*Math.sin(a+.77),-.25],[s*.246,.202,-.307]],.058)
  }
 }
 const strands=new T.BufferGeometry()
 strands.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 strands.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 strands.setIndex(indices);strands.computeVertexNormals()
 head.add(new T.Mesh(strands,new T.MeshStandardMaterial({vertexColors:true,roughness:.46})))
 const ribbon=new T.Color(c).lerp(new T.Color(white),.21)
 if(cut===4){batchParts(comb);return}
 const bow=group(comb,0,cut===2?.032:-.045,-.333)
 for(let s of [-1,1]){
  part(bow,c,s*.077,.02,0,.09,.065,.032,'ball',s*.42)
  part(bow,ribbon,s*.081,.015,-.013,.066,.041,.024,'ball',s*.42)
  part(bow,c,s*.049,-.068,.003,.036,.091,.02,'ball',s*.44)
  for(let j=1;j<=5;j++){
   const a=j*.223
   part(comb,white,s*.306*Math.sin(a),-.035+.105*a,-.044-.287*Math.cos(a),.012)
  }
 }
 part(bow,gold,0,0,-.031,.039,.042,.022)
 part(bow,'#29adbf',0,0,-.048,.026,.029,.016)
 batchParts(comb)
}
/// <summary>Soften the chin and paint blush into the cheeks instead of placing dots over the skin.</summary>
function complexion(head,skin,prince){
 const face=new T.SphereGeometry(1,56,42),p=face.attributes.position,tones=[]
 const base=new T.Color(skin),rose=new T.Color('#f15369'),tone=new T.Color()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const blush=Math.exp(-(((Math.abs(x)-.584)/.243)**2+((y+.308)/.151)**2))
  tone.copy(base).lerp(rose,z>0?(prince?.09:.38)*blush:0)
  tones.push(tone.r,tone.g,tone.b)
  const jaw=Math.min(0,y)
  // A flatter chin and a distinct angle below the ear on the princes.
  const angle=prince?Math.max(0,-jaw-.49):0
  p.setX(i,x*(prince?1+.12*Math.min(-jaw,.49)-.28*angle:1-.29*jaw*jaw))
  if(prince)p.setY(i,y+.42*angle*angle)
  if(z>0){
   const bridge=.067*Math.exp(-((x/.091)**2+((y+.231)/.18)**2))
   const nose=.053*Math.exp(-((x/.106)**2+((y+.297)/.056)**2))
   p.setZ(i,z+bridge+nose+.084*jaw*jaw)
  }
 }
 face.setAttribute('color',new T.Float32BufferAttribute(tones,3));face.computeVertexNormals()
 const model=new T.Mesh(face,new T.MeshStandardMaterial({vertexColors:true,roughness:.76}))
 model.scale.set(.272,.305,.255);head.add(model)
}
let eyesMap
/// <summary>Paint a single soft iris with a dark lash line, reflected light and a tapered outer corner.</summary>
function eyeTexture(){
 if(eyesMap)return eyesMap
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=224
 const ctx=canvas.getContext('2d')
 ctx.beginPath();ctx.moveTo(16,130);ctx.bezierCurveTo(30,33,120,8,220,58)
 ctx.bezierCurveTo(214,179,165,204,93,185);ctx.quadraticCurveTo(32,173,16,130)
 ctx.fillStyle='#fff9f6';ctx.fill()
 ctx.save();ctx.clip()
 const iris=ctx.createLinearGradient(0,36,0,184)
 iris.addColorStop(0,'#1b1028');iris.addColorStop(.55,'#583031');iris.addColorStop(.89,'#c27c42');iris.addColorStop(1,'#f7ce80')
 ctx.beginPath();ctx.ellipse(110,106,73,89,0,0,tau);ctx.fillStyle=iris;ctx.fill()
 ctx.strokeStyle='#29172b';ctx.lineWidth=8;ctx.stroke()
 for(const [x,y,r,h,tint] of [[109,93,44,66,'#1e1226'],[77,70,23,20,'#ffffff'],[147,146,10,8,'#ffedcf'],[61,106,7,6,'#ffffff']]){
  ctx.fillStyle=tint;ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,tau);ctx.fill()
 }
 ctx.restore()
 ctx.fillStyle='#2b1526';ctx.beginPath();ctx.moveTo(12,129);ctx.bezierCurveTo(24,21,115,4,204,39)
 ctx.quadraticCurveTo(222,48,242,18);ctx.quadraticCurveTo(241,42,222,56)
 ctx.lineTo(250,47);ctx.quadraticCurveTo(229,74,207,77);ctx.bezierCurveTo(116,25,42,49,12,129);ctx.fill()
 ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(112,189);ctx.quadraticCurveTo(174,199,201,145);ctx.stroke()
 eyesMap=new T.CanvasTexture(canvas);eyesMap.colorSpace=T.SRGBColorSpace;eyesMap.anisotropy=4
 return eyesMap
}
/// <summary>Wrap the painted eyes around the cheeks so the lids blink against the face.</summary>
function eyelid(socket,sign){
 const geo=new T.PlaneGeometry(.158,.137,16,10),v=geo.attributes.position
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i)
  v.setXYZ(i,x*sign,y,.01-1.86*x*x-1.45*y*y+.064*y)
 }
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:eyeTexture(),transparent:true,side:T.DoubleSide,depthWrite:false}))
 socket.add(mesh)
 return mesh
}
/// <summary>Create a jointed rider in a fitted outfit and crown.</summary>
export function rider(parent,s,bike,townGuest=false){
 const root=group(parent),riderPivot=group(root),g=group(riderPivot),c=colors[s.color],f=s.style
 const frame=bike?group(root):null
 let hair=['#54272a','#241b2c','#c77e33','#96351c','#814da0'][s.hair],skin=['#ffceaa','#db9264','#96543c','#5d382c'][s.skin]
 let dress=hasSkirt(f),denim='#31517a',legs=[],eyes=[],arms=[],palms=[],sleeves=[]
 let body=group(g,0,1,0);body.rotation.x=bike?.29:0
 let head=group(body,0,.805,0);head.rotation.x=bike?-.26:0
 head.scale.set(.886,.918,.893)
 tube(body,skin,0,.54,0,.088,.124,.086)
 bodice(body,c,f,skin,s.prince)
 if(f===6)part(body,white,0,.38,.127,.078,.115,.021,'cone').rotation.x=Math.PI
 if(f===7)box(body,denim,0,.182,.107,.12,.16,.036)
 if(s.swim){
  // Sport rash guard, contrast trim and matching knee-length swim shorts.
  tube(body,'#f4fbff',0,.019,0,.168,.029,.139)
  tube(body,'#183a57',0,-.031,0,.179,.027,.146)
  tube(body,'#fff3ce',0,.495,0,.123,.018,.112)
 }else{
  tube(body,gold,0,.005,0,.163,.025,.132)
  part(body,'#2a9daf',0,.007,.133,.048,.054,.023)
 }
 if(!dress){
  const fabric=[1,7,18].includes(f)?denim:c
  part(g,fabric,0,.911,0,.195,.131,.136)
 }
 if(f===18){
  // The waistband overlaps the moving hips even at the top of the pedal stroke.
  tube(g,denim,0,.958,0,.178,.049,.132)
  for(const y of [.931,.984])tube(g,'#d6aa70',0,y,0,.18,.004,.134)
  for(const sign of [-1,1])box(g,'#3e6190',.099*sign,.911,-.102,.055,.048,.02).rotation.y=-sign*.34
 }
 const gather=dress?skirt(g,c,f,bike):null
 complexion(head,skin,s.prince)
 coiffure(head,hair,s.cut,c)
 for(let sign of [-1,1]){
  part(head,skin,.255*sign,-.045,0,.048,.062,.042)
  if(!s.prince)part(head,gold,.271*sign,-.126,.013,.024,.039,.022)
  const socket=group(head,.11*sign,-.018,.233);socket.rotation.y=.395*sign
  if(s.prince)socket.scale.set(.94,.84,1)
  eyes.push(eyelid(socket,sign))
  part(socket,hair,.005*sign,.081,-.009,.06,s.prince?.015:.008,.011,'ball',sign*(s.prince?.08:-.135))
  for(let k=0;k<3;k++){
   const x=.127+k*.022,y=-.09+(k%2)*.012,z=.255*Math.sqrt(1-(x/.27)**2-(y/.305)**2)
   part(head,new T.Color(skin).multiplyScalar(.58),sign*x,y,z,.004)
  }
  let arm=group(body,sign*(s.prince?.247:.196),.419,0);arms.push(arm)
  if(s.prince&&!s.swim){
   part(arm,c,0,.013,0,.098,.069,.099)
   tube(arm,gold,0,.055,0,.092,.014,.088)
  }
  const hand=[sign*.126,-.443,.105]
  const handColor=s.swim?skin:white
  armMesh(arm,c,f,sign,s.swim?skin:undefined)
  part(arm,handColor,...hand,.048,.056,.042)
  for(let i=0;i<4;i++)part(arm,handColor,hand[0]+sign*.006,hand[1]-.034,hand[2]-.028+i*.019,.029,.04-.006*Math.abs(i-1),.014)
  // Preserve the grip joint after batching removes the individual glove meshes.
  palms.push(group(arm,...hand))
  part(arm,handColor,hand[0]-sign*.046,hand[1]+.01,hand[2]+.026,.026,.04,.028)
  if([25,26,29].includes(f))sleeves.push(drapedSleeve(arm,c,f,sign))
  batchParts(arm)
  const fit=legMesh(riderPivot,s.swim?'#183a57':c,f,s.swim?skin:undefined)
  let shoe=group(riderPivot)
  part(shoe,s.swim?skin:c,0,0,.044,.078,.061,.139)
  if(!s.swim)part(shoe,gold,0,-.043,.045,.077,.021,.14)
  if(!s.swim)part(shoe,gold,0,.046,.117,.044,.022,.03)
  legs.push({sign,fit,shoe,crank:bike?tube(frame,gold,0,0,0,.017,1,.017):null})
 }
 const lips=group(head,0,-.144,.23)
 part(lips,'#983c49',0,0,0,.046,.006,.007)
 part(lips,'#fbb7a4',0,-.009,.001,.027,.004,.005)
 const jewelry=group(body),headdress=group(head)
 for(let j=-5;j<=5;j++)part(headdress,'#9b3346',j*.012,-.145+j*j*.00069,.23,.009,.007,.008)
 if(!s.swim)tailor(jewelry,headdress,g,c,f,bike,{part,tube,box,rod},townGuest)
 batchParts(jewelry);batchParts(headdress)
 let bikeParts=bike?bicycle(frame):null
 let flutter=[0,5,9,11,20,21,23].includes(f)?mantle(g,c,s.guest):null
 /// <summary>Resolve each knee from the crank position and animate pedal rotation independently of coasting wheels.</summary>
 function animate(t,p,attention=0,boarding=bike?1:0,whistle=0,sideStep=1,fall=null,pose=null){
  const step=T.MathUtils.smoothstep(boarding,.09,.89)
  const settle=T.MathUtils.smoothstep(boarding,.37,1)
  const lift=Math.sin(Math.PI*step)
  const bob=.011*step*Math.cos((p.cadence||0)*2)
  const tuck=fall?.tuck||0,crouch=fall?.crouch||0,prone=fall?.prone||0
  // Rotate around the hips, keeping the bicycle, its basket and both shadows grounded.
  const angle=fall?.angle||0
  riderPivot.rotation.x=angle
  riderPivot.position.set(0,(fall?.height||0)+1-Math.cos(angle),-Math.sin(angle))
  g.position.set(-sideStep*lift*.112,.16*settle+.119*lift+bob,-.16*step+.084*lift)
  g.position.y-=crouch*.49
  g.position.z-=crouch*.19
  body.rotation.set(.29*step+.206*lift,-sideStep*.19*lift,sideStep*.099*lift)
  body.rotation.x+=tuck*.67+crouch*.8
  gather?.(Math.max(tuck,crouch,T.MathUtils.smoothstep(boarding,.01,.59)))
  flutter?.(t,p,Math.max(step,tuck,crouch),prone)
  let blink=Math.max(0,1-Math.abs(t%4.29-2.36)*9,1-Math.abs(t%7.351-1.14)*10)
  for(let eye of eyes)eye.scale.y=1-.937*Math.max(blink,prone)
  const dance=pose?.dance||0,talk=pose?.talk||0
  lips.scale.y=1+talk*3
  let stride=!p.bike&&p.moving?Math.sin(p.steps):0
  head.rotation.y=(p.steer||0)*-.23+prone*.22+.078*Math.sin(t*1.17)*(1-attention)
  head.rotation.x=-.26*step+.026*Math.sin(t*1.93)+attention*.301+.128*lift-.09*whistle+tuck*.47-crouch*.24
  head.rotation.z=(p.lean||0)*-.44+.027*Math.sin(t*.98)
  body.position.y=1+.006*Math.sin(t*2.63)+.027*Math.abs(stride)+dance*(.024+.028*Math.cos(p.steps*2))
  body.rotation.z+=dance*.082*Math.sin(p.steps)
  head.rotation.x+=talk*.084
  head.rotation.y+=dance*.179*Math.sin(p.steps*.5)
  for(let j=0;j<2;j++){
   const side=j?1:-1,lead=side===sideStep,grip=T.MathUtils.smoothstep(boarding,lead?.02:.21,lead?.59:.75)
   const call=j?whistle:0
   arms[j].rotation.set(-side*stride*.44-attention*1.04-grip*.955-call*2.34-tuck*.98-crouch*.96-prone*2.63,
    -side*.49*attention-.72*call+.28*lift,side*(lift*.14+tuck*.39+crouch*.23+prone*.53),'YXZ')
   arms[j].rotation.x-=dance*(1.4+side*.26)+talk*(j?.25:.69)
   arms[j].rotation.y+=side*dance*.29
   arms[j].rotation.z+=side*(dance*.42+talk*.2)
   if(pose?.rest)arms[j].rotation.x-=pose.rest*.73
   if(pose?.violin){
    const stroke=Math.sin(pose.bow)
    arms[j].rotation.set(j?-1.54-.33*stroke:-1.397,j?-.574:.29,j?-.142:.366,'YXZ')
    head.rotation.z=.184
   }
   sleeves[j]?.(t,body,riderPivot)
  }
  if(bike){
   bikeParts.front.rotation.y=-(p.steer||0)*.34
   for(let wheel of bikeParts.wheels)wheel.rotation.z=p.steps
  }
  for(let {sign,fit,shoe,crank} of legs){
   const a=(p.cadence||0)+(sign===1?0:Math.PI)
   const hip=new T.Vector3(sign*(.095+.059*step),.92-.03*step,0).add(g.position)
   const foot=shoe.position
   foot.set(sign*.103,.082+(p.moving&&!p.bike?.18*Math.max(0,sign*Math.cos(p.steps)):0),sign*.322*stride)
   if(pose?.rest)foot.lerp(new T.Vector3(sign*.149,.46,.452),pose.rest)
   foot.x+=sign*dance*(.05+.052*Math.sin(p.steps))
   if(bike){
    const pedal=new T.Vector3(sign*.176,.509+.175*Math.cos(a),.014+.175*Math.sin(a))
    span(crank,new T.Vector3(sign*.126,.425,.014),new T.Vector3(pedal.x,pedal.y-.077,pedal.z))
    const u=sign===sideStep?T.MathUtils.smoothstep(boarding,.12,.78):T.MathUtils.smoothstep(boarding,.44,.99)
    const arc=Math.sin(u*Math.PI)
    foot.lerp(pedal,u)
    foot.x+=arc*sideStep*(sign===sideStep?.38:-.09)
    foot.y+=arc*(sign===sideStep?.51:.125)
    foot.z+=arc*(sign===sideStep?.19:-.071)
    shoe.rotation.x=.19*arc
   }
   if(fall){
    foot.x+=sign*(.06*tuck+.099*crouch+.125*prone)
    foot.y+=.57*tuck
    foot.z+=.31*tuck+sign*.175*crouch
    shoe.rotation.x+=tuck*.56-prone*.99
    foot.z+=.075*prone
   }
   const length=f===26||f===29?.421+.014*step:.435
   let leg=hip.clone().sub(foot),bend=Math.sqrt(Math.max(.001,length**2-leg.lengthSq()*.25))
   let knee=hip.clone().lerp(foot,.5).addScaledVector(new T.Vector3(0,-leg.z,leg.y).normalize(),bend)
   fit(hip,knee,foot)
  }
 }
 animate(0,{steps:0})
 return {root,animate,palms,frame}
}
