import * as T from './vendor/three.module.js'
import {group,part,box,tube,rod,batchParts} from './art.mjs'
import {cream,gold,wood,oak,tau,sides,surface,plant} from './castleArt.mjs'
import {localPoint,places} from './castlePlan.mjs'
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
   box(g,cream,x,.908,-12.209,.56,.863,.26)
   tube(g,cream,x,.367,-11.427,.393,.351,.486)
   part(g,cream,x,.677,-11.428,.597,.249,.742)
   part(g,deep,x,.886,-11.403,.369,.05,.495)
   part(g,cream,x,.922,-11.418,.512,.633,.501,'ring').rotation.x=1.57
   part(g,gold,x+.315,1.487,-11.916,.074)
   rod(g,gold,.05,[4.33,1.114,-12.083],[4.33,1.114,-11.161])
   tube(g,cream,4.33,1.11,-11.54,.184,.22,.19).rotation.x=1.57
   plant(g,1.128,-11.728,.85)
  }
 }
 box(divider,stone,0,1.79,-10,.135,1.82,3)
 batchParts(back);batchParts(divider)
 return (p,camera)=>{
  back.visible=camera.v>-12.98
  divider.visible=p.u*camera.u>0
 }
}
/// <summary>Circulate the overhead rain, waterfall, whirlpool bubbles and steam without per-frame allocations.</summary>
export function bathhouse(shell){
 const room=shell.g,g=group(room)
 const annexView=annex(room)
 vanities(g)
 const x=-1.45,z=-.65
 for(const s of sides){
  for(let j=0;j<9;j++){
   const shift=(j-4)*.69
   box(g,j%2?stone:edge,x+s*3.08,.239,z+shift,.176,.223,.33)
   if(s===1&&Math.abs(j-4)<2)continue
   box(g,j%2?stone:edge,x+shift,.239,z+s*3.11,.33,.223,.19)
  }
 }
 for(let j=0;j<3;j++)box(g,edge,x,.112+.1*j,3.348-.344*j,1.029,.112,.178)
 box(g,deep,x,.081,z,2.992,.075,3.04)
 box(g,blue,x,.178,z,2.992,.064,3.04)
 for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
  const y=.3+j*.6
  box(g,(i+j)%2?stone:'#758994',x+i*.604,y,-4.656,.29,.284,.566)
 }
 box(g,edge,x,3.081,-4.33,2.165,.102,.795)
 box(g,blue,x,2.156,-3.54,1.7,.908,.059)
 for(const s of sides)plant(g,x+s*1.611,-4.51,.81,3.181)
 for(const [y,c,rad] of [[.43,stone,1.789],[.867,edge,1.815],[.982,deep,1.633],[1.002,'#5baead',1.553]]){
  tube(g,c,3.35,y,1.46,rad,y<.5?.418:.071,rad)
 }
 for(let j=0;j<13;j++){
  const a=j*tau/13
  tube(g,edge,3.35+1.682*Math.cos(a),.434,1.46+1.682*Math.sin(a),.111,.464,.109)
 }
 for(let j=0;j<3;j++)box(g,stone,3.35,.138+j*.138,4.172-j*.36,.716,.134+j*.143,.253)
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
 const falling=new T.InstancedMesh(water[0].geometry,water[0].material,water.length)
 room.add(falling);rain.clear();falling.frustumCulled=false
 const shimmer=group(room),foam=[]
 for(let j=0;j<20;j++){
  const u=x+(j-9.5)*.168
  box(g,j%2?'#8ed1d8':'#61c3cc',u,1.637,-3.48,.085,1.488,.049)
  const strand=box(shimmer,'#ceffff',u,1.17,-3.419,.033,.275,.035)
  const splash=part(shimmer,'#c4f6fb',u,.299,-3.121,.251,.132,.296)
  const a=j*tau/20
  const bubble=part(shimmer,'#e1ffff',3.35+1.154*Math.cos(a),1.121,1.46+1.138*Math.sin(a),.052)
  foam.push({strand,splash,bubble})
 }
 const vapors=group(room)
 const steam=[]
 for(let j=0;j<12;j++){
  const a=j*2.4
  steam.push(part(vapors,'#ffead6',-5.17+.225*Math.cos(a),1.35,-8.63+.212*Math.sin(a),.04))
 }
 batchParts(g)
 return (t,camera,p)=>{
  const pos=localPoint(places.bath,p),eye=localPoint(places.bath,camera.position)
  if(!room.visible)return
  annexView(pos,eye)
  for(let i=0;i<water.length;i++){
   const drop=water[i]
   drop.position.y=4.186-(i*.418+t*5.39)%3.884
   drop.updateMatrix();falling.setMatrixAt(i,drop.matrix)
  }
  falling.instanceMatrix.needsUpdate=true
  foam.forEach(({strand,splash,bubble},i)=>{
   strand.position.y=2.892-(i*.887+t*3.41)%2.38
   splash.scale.y=.134+.093*Math.sin(t*7+i*7)
   bubble.scale.setScalar(.082+.065*Math.sin(t*4+i))
   bubble.position.y=1.134+.078*Math.cos(t*3.45+i)
  })
  steam.forEach((p,i)=>{p.position.y=1.18+(t+i*.151)%1.75;p.scale.setScalar(.073+.051*Math.cos(t*4+i))})
 }
}
