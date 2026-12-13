import * as T from './vendor/three.module.js'
import {part,box,tube} from './art.mjs'
import {animals} from './rules.mjs'
export const home={x:0,z:46},shop={x:14,z:17}
export const sites=[...animals,...[[-49,3],[-32,-23],[48,69],[67,-72],[-72,73]].map(([x,z])=>({...animals[0],x,z}))]
const blocks=[],bridges=[-72,-32,5,34,72]
/// <summary>Keep travelers on land and out of solid scenery.</summary>
export function clear(x,z){
 return Math.abs(x)<96&&Math.abs(z)<96&&(Math.abs(x-34)>4.6||bridges.some(b=>Math.abs(z-b)<3))&&!blocks.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r)
}
/// <summary>Slide along a shoreline or building when one axis is blocked.</summary>
export function advance(p,dx,dz){
 let oldX=p.x,oldZ=p.z
 if(clear(p.x+dx,p.z))p.x+=dx
 if(clear(p.x,p.z+dz))p.z+=dz
 return oldX!==p.x||oldZ!==p.z
}
/// <summary>Find a walkable route in two-meter cells for the fairy compass.</summary>
export function route(from,to){
 const key=(x,z)=>(x+100)*201+z+100
 let queue=[{x:Math.round(from.x/2)*2,z:Math.round(from.z/2)*2}],seen=new Set()
 for(let i=0;i<queue.length;i++){
  let p=queue[i]
  if(Math.hypot(p.x-to.x,p.z-to.z)<2.5){
   let path=[to]
   while(p.prev){path.push(p);p=p.prev}
   return path.reverse()
  }
  for(let dx of [-2,0,2])for(let dz of [-2,0,2]){
   let x=p.x+dx,z=p.z+dz,k=key(x,z)
   if(!seen.has(k)&&clear(x,z)&&clear(x-dx/2,z-dz/2)){seen.add(k);queue.push({x,z,prev:p})}
  }
 }
 return []
}
/// <summary>Batch static scenery by geometry, sharing a vertex-colored instance material.</summary>
export function batch(scene,source){
 source.updateMatrixWorld()
 let map=new Map()
 source.traverse(m=>{
  if(!m.isMesh)return
  let k=m.geometry.id+':'+Math.floor(m.position.x/36)+':'+Math.floor(m.position.z/36)
  if(!map.has(k))map.set(k,[])
  map.get(k).push(m)
 })
 let mat=new T.MeshLambertMaterial()
 // Cut away only the scenery between the lens and the player.
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(vViewPosition.z < 8.0 && length(vViewPosition.xy) < 1.7 && vViewPosition.y < 1.25) discard;
  `)
 }
 for(let list of map.values()){
  let geo=list[0].geometry
  let mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach((m,i)=>{mesh.setMatrixAt(i,m.matrixWorld);mesh.setColorAt(i,m.material.color)})
  scene.add(mesh)
 }
}
/// <summary>Plant the valley with a deterministic layout so saves always have the same paths.</summary>
export function valley(scene){
 let seed=122
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let g=new T.Group(),cream='#fff1cd',roof='#8753bd',wood='#985737',gold='#ffbb30',grass='#9cda65'
 const blob=(c,x,y,z,w,h,d)=>part(g,c,x,y,z,w,h,d,'rock')
 const patch=(c,x,z,w,d,y=.01)=>tube(g,c,x,y-.05,z,w,.05,d)
 box(g,grass,0,-.41,0,120,.4,120)
 patch('#faf6dd',0,-89,49,35);patch('#efcd77',77,-3,42,40);patch('#ffe5a7',78,70,45,39)
 patch('#76bf90',72,-72,39,38);patch('#acd959',-55,20,41,27);patch('#71bc68',-58,-44,41,41)
 patch('#badb70',-62,74,42,31);patch('#aecf86',0,-39,29,24)
 for(let i=0;i<54;i++){
  let a=i*.79
  blob(i%2?'#61bbad':'#76bdb3',Math.sin(a)*145,0,Math.cos(a)*145,28,14+rand()*27,29)
  blob('#fffaf1',rand()*190-95,20+rand()*18,rand()*190-95,5+rand()*9,2.4,4)
 }
 for(let z of [-72,-32,5,34,72])box(g,'#edd094',0,.012,z,97,.015,2.55)
 for(let x of [-47,0,54])box(g,'#f5db9f',x,.017,0,2.85,.015,97)
 patch('#efd7aa',0,16,22,15,.04);patch('#efd7aa',0,46,15,9,.04)
 box(g,'#43c4da',34,0,0,4.55,.05,117)
 for(let i=0;i<130;i++)box(g,'#a4ecf3',30+rand()*8,.066,rand()*200-100,.15+rand()*.7,.01,.055)
 for(let z of bridges){
  for(let i=-6;i<=6;i++)box(g,'#c7844d',34+i,.074,z,.48,.06,3.5)
  for(let s of [-1,1]){
   box(g,wood,34,.79,z+s*3.5,6,.1,.1)
   for(let x=28;x<=40;x+=3)tube(g,wood,x,.5,z+s*3.5,.17,.57,.17)
  }
 }
 const tower=(x,z,h,r)=>{
  tube(g,cream,x,h/2,z,r,h/2,r)
  tube(g,'#edbd99',x,h-.25,z,r+.17,.27,r+.17)
  part(g,roof,x,h+r,z,r*1.32,r*1.4,r*1.32,'cone')
  part(g,gold,x,h+2.42*r,z,.33)
  box(g,'#ed507c',x+.79,h+2.42*r-.45,z,.77,.42,.07)
  for(let s of [-1,1])part(g,'#5e4d82',x,h-1.6,z+r*s,.42,.8,.1)
 }
 box(g,cream,0,4,61,10,4,6);box(g,'#ffcfa7',0,8,61,10,.32,6)
 for(let x of [-10,10])for(let z of [55,66])tower(x,z,z===55?10:13,2.6)
 tower(0,62,16,3.8)
 part(g,roof,0,5,55,3.6,3.55,.3)
 box(g,wood,0,2.1,54.7,2.85,2.1,.16);part(g,wood,0,4,54.7,2.85,2.8,.17)
 part(g,gold,0,4.2,54.49,.9,.9,.08,'ring')
 for(let i=-4;i<=4;i++)box(g,cream,i*2,8.6,55,.6,.72,.49)
 blocks.push([0,62,10],[-9,60,8],[9,60,8])
 const house=(x,z,c,market=false)=>{
  blocks.push([x,z,5.2])
  patch('#c2aa79',x+.5,z+.5,5.8,4.82,.047)
  box(g,cream,x,2.55,z,4,2.55,3.5)
  part(g,c,x,6.25,z,6.3,2.1,5.7,'skirt').rotation.y=Math.PI/4
  box(g,'#d48667',x+2,7,z+.6,.54,1,.52)
  for(let s of [-1,1]){
   box(g,wood,x,1.5,z+3.5*s,.94,1.5,.12)
   for(let i of [-1,1]){
    box(g,c,x+i*2.52,2.4,z+3.51*s,.93,1.11,.09)
    box(g,'#8ad6ec',x+i*2.52,2.4,z+3.62*s,.79,.94,.06)
    box(g,cream,x+i*2.52,2.4,z+3.72*s,.07,.97,.04)
    box(g,cream,x+i*2.52,2.4,z+3.72*s,.79,.07,.04)
   }
   for(let i=-4;i<=4;i++)box(g,i%2?cream:c,x+i*.9,4,z+3.99*s,.45,.18,market?1.6:.75)
  }
 }
 house(16,10,'#ee5276',true);house(-16,18,'#499eae');house(-11,-4,'#ec8353');house(11,-6,'#9670cf');house(20,27,'#4aaa92');house(-21,30,'#ec684f')
 for(let i=0;i<360;i++){
  let x=rand()*196-98,z=rand()*196-98
  if(Math.hypot(x,z-47)<14||Math.abs(x)<6||Math.abs(x-34)<8||Math.abs(x+47)<5||Math.abs(x-54)<5||bridges.some(b=>Math.abs(b-z)<4)||!clear(x,z)||sites.some(a=>Math.hypot(a.x-x,a.z-z)<5)||Math.hypot(x-14,z-17)<6)continue
  let r=1.4+rand()*1.7,snow=z<-56&&Math.abs(x)<33,desert=x>40&&z>-35&&z<34
  patch(z<-56&&Math.abs(x)<33?'#e1ddc9':desert?'#d4ae61':'#75b75f',x+.43,z+.27,r*.94,r*.72,.045)
  if(desert){blob('#69ba63',x,1,z,.56,r,.56);blob('#69ba63',x+.53,1,z,.48,.52,.39);continue}
  tube(g,wood,x,1.65,z,.37,1.7,.37)
  if(snow||z<-21&&x<-25){
   for(let j=0;j<3;j++)part(g,snow&&j?'#fbf9ff':'#269876',x,3+j*1.6,z,r*(1-j*.18),2,r*(1-j*.18),'cone')
  }else{
   let c=z>48&&x<0?'#ff91b4':['#50b467','#77c752','#46b887'][i%3]
   blob(c,x,3.7,z,r,r,r);blob(c,x+r*.62,3.5,z,r*.7,r*.68,r*.73)
   blob(c,x-r*.48,4.4,z,r*.79,r*.81,r*.72)
  }
 }
 for(let i=0;i<920;i++){
  let x=rand()*190-95,z=rand()*190-95
  if(Math.abs(x-34)<5||Math.abs(x)<3||bridges.some(b=>Math.abs(b-z)<3))continue
  blob('#65b948',x,.12,z,.22,.31,.15)
  blob([cream,gold,'#fa739d','#b598ff'][i%4],x,.41,z,.22,.17,.21)
 }
 batch(scene,g)
}