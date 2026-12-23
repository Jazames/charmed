import * as T from './vendor/three.module.js'
import {group,part,box,tube,rod,batchParts} from './art.mjs'
import {cream,gold,wood,oak,tau,sides,surface,plant,fadeWall} from './castleArt.mjs'
import {localPoint,places,waterfall,poolEdge,hotTub,bathDoors} from './castlePlan.mjs'
const stone='#a2afae',edge='#e0e1d3',blue='#48b7bf',deep='#226f84'
/// <summary>Set a bank of washstands under a shared beveled mirror.</summary>
function vanities(g){
 box(g,'#646679',4.982,.56,-2.83,.603,.53,2.1)
 box(g,edge,4.937,1.102,-2.83,.711,.091,2.172)
 box(g,gold,5.71,2.56,-2.83,.083,1.064,2.239)
 box(g,'#9bc8d3',5.604,2.56,-2.83,.054,.972,2.142)
 for(const z of [-4.19,-2.83,-1.47]){
  part(g,cream,4.87,1.21,z,.476,.184,.578)
  part(g,'#81bdc6',4.87,1.352,z,.324,.038,.389)
  tube(g,gold,5.31,1.381,z,.039,.239,.039)
  rod(g,gold,.039,[5.31,1.6,z],[4.974,1.6,z])
  box(g,'#dbf8f8',5.542,2.56,z,.026,.842,.056).rotation.x=-.31
  part(g,'#fffde4',5.449,3.791,z,.139,.139,.139)
 }
}
/// <summary>Keep the adjoining washroom and cedar sauna walkable beyond their individual stone doorways.</summary>
function annex(g){
 const back=group(g),divider=group(g)
 for(const sign of sides){
  const x=sign*3
  surface(g,x,-10,6,6,sign<0?'plank':'mosaic',sign<0?oak:edge,stone)
  box(back,sign<0?wood:stone,x,1.939,-12.95,3,1.972,.113)
  box(back,sign<0?oak:stone,sign*5.95,1.914,-10,.097,1.91,3)
  if(sign<0){
   for(let j=0;j<15;j++)box(back,j%2?'#b67948':'#c48b52',-3,.132+.26*j,-12.81,2.91,.118,.064)
   for(let j=0;j<2;j++){
    box(g,wood,x,.256+.32*j,-11.478-j*.773,2.465,.263+j*.32,.399)
    for(let k=0;k<5;k++)box(g,'#d79758',x,.56+j*.644,-11.15-j*.773-.164*k,2.481,.046,.076)
   }
   tube(g,'#504954',-5.097,.527,-8.623,.449,.533,.461)
   for(let j=0;j<7;j++)part(g,j%2?'#cf6043':'#6c6367',-5.12+.259*Math.cos(j),1.11,-8.63+.246*Math.sin(j),.206,.157,.186,'rock')
   for(const u of [-4.85,-1.3])box(back,'#ffce72',u,2.58,-12.557,.19,.439,.136)
  }else{
   const fixture=group(g,x,0,-11.37)
   fixture.scale.setScalar(.60)
   const ceramic=group(fixture,-x,0,11.37)
   box(ceramic,cream,x,.908,-12.209,.56,.863,.26)
   tube(ceramic,cream,x,.367,-11.427,.393,.351,.486)
   part(ceramic,cream,x,.677,-11.428,.597,.249,.742)
   part(ceramic,deep,x,.886,-11.403,.369,.05,.495)
   part(ceramic,cream,x,.922,-11.418,.512,.633,.501,'ring').rotation.x=1.57
   part(ceramic,gold,x+.315,1.487,-11.916,.074)
   rod(ceramic,gold,.05,[4.33,1.114,-12.083],[4.33,1.114,-11.161])
   tube(ceramic,cream,4.33,1.11,-11.54,.184,.22,.19).rotation.x=1.57
   plant(g,1.128,-11.728,.85)
  }
 }
 box(divider,stone,0,1.79,-10,.135,1.82,3)
 // Sliding doors leave a clear aisle on both sides and close once inside.
 const leaves=bathDoors.map(({u,id})=>{
  const frame=group(g,u,0,-6.84),panel=group(frame)
  panel.name=id+' door'
  for(const side of sides)box(frame,wood,side*1.04,1.5,0,.089,1.5,.184)
  box(frame,oak,0,2.994,0,1.153,.124,.175)
  box(frame,stone,0,4.08,0,1.042,.992,.12)
  for(let row=0;row<4;row++)for(const side of sides){
   const split=.139*Math.sin(row*3.36+1)
   part(frame,(row+side+1)%2?'#82938b':'#697879',side*.52+split,3.32+row*.47,.11,
    .67-side*split,.322,.192,'rock',side*.074)
  }
  box(panel,wood,0,1.469,0,.982,1.46,.068)
  for(let j=-3;j<=3;j++)box(panel,j%2?oak:'#b97b54',j*.268,1.469,0,.128,1.376,.073)
  for(const side of sides){
   for(const y of [.33,2.624])box(panel,wood,0,y,side*.089,.97,.068,.029)
   part(panel,gold,.713,1.242,side*.135,.093)
   if(id==='sauna')box(panel,'#f8d794',0,2.024,side*.09,.473,.259,.019)
  }
  batchParts(panel)
  return {u,panel,frame}
 })
 box(g,stone,0,.102,-10,.16,.102,3)
 box(g,stone,0,.102,-12.95,6,.102,.132)
 for(const side of sides)box(g,stone,side*5.95,.102,-10,.122,.102,3)
 batchParts(back);batchParts(divider)
 return (p,camera,guest,dt)=>{
  for(const {u,panel,frame} of leaves){
   const gap=q=>Math.hypot(q.u-u,q.v+6.86)
   const near=Math.min(gap(p),guest?gap(guest):Infinity)
   panel.position.x=-2.04*(1-T.MathUtils.smoothstep(near,.86,2.28))
   fadeWall(frame,(p.v+7)*(camera.v+7)>=0,dt)
  }
  fadeWall(back,camera.v>-12.98,dt)
  fadeWall(divider,p.u*camera.u>0,dt)
 }
}
/// <summary>Animate many splashes of one color in a single draw using room-local transforms.</summary>
function spray(room,drops){
 const first=drops[0]
 const geometry=first.geometry.type==='SphereGeometry'?new T.SphereGeometry(1,8,5):first.geometry
 const batch=new T.InstancedMesh(geometry,first.material,drops.length)
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 room.add(batch)
 for(const drop of drops)drop.removeFromParent()
 /// <summary>Refresh the transforms after advancing the water and steam.</summary>
 return ()=>{
  for(let i=0;i<drops.length;i++){
   drops[i].updateMatrix()
   batch.setMatrixAt(i,drops[i].matrix)
  }
  batch.instanceMatrix.needsUpdate=true
  batch.boundingSphere=null
 }
}
/// <summary>Circulate the overhead rain, waterfall, whirlpool bubbles and steam without per-frame allocations.</summary>
export function bathhouse(shell){
 const room=shell.g,g=group(room)
 const annexView=annex(room)
 vanities(g)
 const x=-1.45
 const rim=['#677571','#82938b','#a1aca0','#a4a694','#869895']
 // Preserve the uneven shoreline all the way to the narrow inlet below the falls.
 const shape=new T.Shape(poolEdge.map(([u,v])=>new T.Vector2(u,-v)))
 const waterSurface=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:blue,roughness:.23}))
 waterSurface.rotation.x=-Math.PI/2;waterSurface.position.y=.241;room.add(waterSurface)
 for(let i=1;i<poolEdge.length;i++){
  const [a,b]=poolEdge[i],[c,d]=poolEdge[(i+1)%poolEdge.length]
  if(b===2.47&&d===b)continue
  const length=Math.hypot(c-a,d-b),count=Math.ceil(length/.729)
  for(let j=0;j<count;j++){
   const u=(j+.5)/count,angle=Math.atan2(b-d,c-a)
   const h=.213+.058*Math.sin(i*7+j*2)
   const rock=part(g,rim[(i+j)%5],a+(c-a)*u,h,b+(d-b)*u,length/count*.689,h+.067,.238,'rock')
   rock.rotation.set(.13*Math.cos(i),angle,.079*Math.sin(j+i),'YXZ')
  }
 }
 for(let j=0;j<3;j++)box(g,edge,x,.112+.1*j,3.348-.344*j,1.029,.112,.178)
 // Keep the waterfall in the corner, clear of the cedar door.
 const cliff=group(room)
 for(const sign of sides){
  for(let j=0;j<6;j++){
   const f=Math.cos(j*4.3+sign)
   const rock=part(cliff,rim[(j+sign+5)%5],waterfall+sign*(1.39+.056*f),.314+j*.535,-6.137+.096*f,
    .579+.089*f,.418,.873,'rock')
   rock.rotation.set(.16*f,.235*Math.sin(j),-.169*f)
  }
  plant(cliff,waterfall+sign*1.32,-6.41,.56,3.42)
 }
 for(let j=-4;j<=4;j++){
  const r=part(cliff,rim[(j+5)%5],waterfall+j*.48,3.136+.098*Math.cos(j),-6.42,.452,.394,.668,'rock')
  r.rotation.x=.24*Math.cos(j*2.41)
 }
 batchParts(cliff)
 // Separate translucent ribbons leave the arch visible through the water.
 const falls=group(room),curtain=new T.MeshStandardMaterial({
  color:'#64cee3',transparent:true,opacity:.57,roughness:.18,depthWrite:false,side:T.DoubleSide
 })
 const sheet=new T.PlaneGeometry(1,1)
 falls.name='Waterfall'
 for(const side of sides){
  const half=group(falls,waterfall,0,-6.17)
  for(let i=0;i<6;i++){
   const ribbon=new T.Mesh(sheet,curtain)
   ribbon.position.set(side*(i+.5)*.192,1.742,-.027*Math.cos(i*2.13))
   ribbon.rotation.x=-.124
   ribbon.scale.set(.202,3.08+.132*Math.sin(i),1)
   half.add(ribbon)
  }
 }
 for(const [y,c,rad] of [[.43,stone,1.789],[.867,edge,1.815],[.982,deep,1.633],[1.002,'#5baead',1.553]]){
  tube(g,c,hotTub.u,y,hotTub.v,rad,y<.5?.418:.071,rad)
 }
 for(let j=0;j<13;j++){
  const a=j*tau/13
  tube(g,edge,hotTub.u+1.682*Math.cos(a),.434,hotTub.v+1.682*Math.sin(a),.111,.464,.109)
 }
 for(let j=0;j<3;j++)box(g,stone,hotTub.u+2.71-j*.36,.138+j*.138,hotTub.v,.253,.134+j*.143,.716)
 for(const u of [-4.98,2.03]){
  tube(g,gold,u,2.23,-2.12,.064,2.23,.064)
  rod(g,gold,.06,[u,4.42,-2.12],[x,4.42,-.24])
 }
 // Open brass rails let the overhead camera see through the rain.
 for(const radius of [.42,.82,1.19]){
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10,b=a+Math.PI/10
   rod(g,gold,.032,[x+radius*Math.cos(a),4.36,-.24+radius*Math.sin(a)],[x+radius*Math.cos(b),4.36,-.24+radius*Math.sin(b)])
  }
 }
 for(const dir of [-1,1])rod(g,gold,.038,[x,4.36,-.24],[x+dir*1.19,4.36,-.24])
 const rain=group(room),water=[]
 for(let i=0;i<87;i++){
  const a=i*2.4,r=Math.sqrt(i/87)*1.13,u=x+r*Math.cos(a),v=-.24+r*Math.sin(a)
  const drop=tube(rain,'#d3fbff',u,3,v,.012,.109,.012)
  water.push(drop)
 }
 // Rain and bubbles use one instanced draw per shape, regardless of how many droplets fall.
 const falling=spray(room,water)
 const shimmer=group(room),foam=[]
 for(let j=0;j<20;j++){
  const u=waterfall+(j-9.5)*.115
  const strand=box(shimmer,'#ceffff',u,1.17,-6.026,.017,.171+.131*Math.sin(j)**2,.021)
  const splash=part(shimmer,'#c4f6fb',u,.299,-5.825+.117*Math.sin(j*7),.149,.132,.247)
  const a=j*tau/20
  const bubble=part(shimmer,'#e1ffff',hotTub.u+1.154*Math.cos(a),1.121,hotTub.v+1.138*Math.sin(a),.052)
  foam.push({strand,splash,bubble})
 }
 const vapors=group(room)
 const steam=[]
 for(let j=0;j<12;j++){
  const a=j*2.4
  steam.push(part(vapors,'#ffead6',-5.17+.225*Math.cos(a),1.35,-8.63+.212*Math.sin(a),.04))
 }
 const ripples=['strand','splash','bubble'].map(key=>spray(room,foam.map(row=>row[key])))
 const mist=spray(room,steam)
 batchParts(g)
 return (t,camera,p,guest,dt=.04)=>{
  const pos=localPoint(places.bath,p),eye=localPoint(places.bath,camera.position)
  if(!room.visible)return
  annexView(pos,eye,guest&&localPoint(places.bath,guest),dt)
  fadeWall(cliff,(pos.v+6.2)*(eye.v+6.2)>0,dt)
  curtain.opacity=cliff.visible?.57:.23
  for(let i=0;i<water.length;i++){
   const drop=water[i]
   drop.position.y=4.186-(i*.418+t*5.39)%3.884
  }
  falling()
  foam.forEach(({strand,splash,bubble},i)=>{
   const drop=(i*.887+t*3.41)%2.487
   strand.position.y=2.972-drop
   strand.position.z=-6.241+drop*.124
   splash.position.x=strand.position.x
   splash.scale.y=.134+.093*Math.sin(t*7+i*7)
   bubble.scale.setScalar(.082+.065*Math.sin(t*4+i))
   bubble.position.y=1.134+.078*Math.cos(t*3.45+i)
  })
  for(const update of ripples)update()
  steam.forEach((p,i)=>{p.position.y=1.18+(t+i*.151)%1.75;p.scale.setScalar(.073+.051*Math.cos(t*4+i))})
  mist()
 }
}
