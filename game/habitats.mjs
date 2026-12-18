import * as T from './vendor/three.module.js'
import {height,lane,road,river} from './paths.mjs'
import {bank} from './pools.mjs'
import {sites,clear} from './world.mjs'

const {sin,cos,abs,PI}=Math
/// <summary>Keep planting independent of the saved world's tree and encounter positions.</summary>
function randomStream(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
/// <summary>Reserve a clear approach on all sides of each animal, including its roaming space.</summary>
function nearAnimal(x,z,r){
 for(const a of sites)if((x-a.x)**2+(z-a.z)**2<r*r)return true
 return false
}
/// <summary>Group eroded towers and broken ledges, leaving generous gaps between formations.</summary>
export function sandstones(){
 const rnd=randomStream(6328),rocks=[]
 for(let i=0;i<70;i++){
  const x=194+rnd()*180,z=rnd()*256-122,r=2.1+rnd()*2.9,h=r*(.86+rnd()*1.59)
  if(road(x,z)<r+6||nearAnimal(x,z,r+10)||rocks.some(a=>(x-a.x)**2+(z-a.z)**2<(r+a.r+13)**2))continue
  rocks.push({x,z,r,h})
  const angle=rnd()*PI*2,n=2+Math.floor(rnd()*4)
  for(let j=0;j<n;j++){
   const a=angle+j*2.4,d=r*(.81+rnd()*.51),w=r*(.25+rnd()*.44)
   const u=x+cos(a)*d,v=z+sin(a)*d
   if(road(u,v)>w+4&&!nearAnimal(u,v,w+7))rocks.push({x:u,z:v,r:w,h:w*(.45+rnd()*1.26)})
  }
 }
 return rocks
}
/// <summary>Loft uneven rings of sandstone from a buried skirt to wind-cut shelves and a pale cap.</summary>
export function buildSandstones(scene,rocks,shade){
 const rnd=randomStream(6801),material=new T.MeshLambertMaterial({vertexColors:true})
 // Keep the camera clear when the rider rounds a pillar. The layered grain follows world height.
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 stone;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstone=position;')
  shader.fragmentShader='varying vec3 stone;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 cameraSpace=(viewMatrix*vec4(stone,1.)).xyz;
   float cover=smoothstep(3.4,5.6,-cameraSpace.z+abs(cameraSpace.x)*2.);
   if(cover<.998&&cover<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
   float y=stone.y+.08*sin(.93*stone.x+.48*stone.z)+.05*cos(stone.z*1.36);
   diffuseColor.rgb*=1.+.076*sin(y*13.)+.038*sin(y*36.)+.1*cos(stone.z*3.+stone.x*2.3);
  `)
 }
 const tiles=new Map()
 for(const {x,z,r,h} of rocks){
  const cell=Math.floor(x/56)*16+Math.floor(z/56)
  if(!tiles.has(cell))tiles.set(cell,{vertices:[],colors:[]})
  const {vertices,colors}=tiles.get(cell)
  const y=height(x,z),n=9+Math.floor(rnd()*5),offset=rnd()*6,tint=.78+rnd()*.42
  const lean=rnd()*.36-.18,slope=rnd()*.24-.12
  const spokes=Array.from({length:n},(_,i)=>{
   const a=offset+(i+.43*rnd())*2*PI/n,s=.77+rnd()*.29
   return {dx:cos(a)*s,dz:sin(a)*s,dy:rnd()*.09+cos(a)*slope}
  })
  const ledge=.3+rnd()*.32,waist=.38+rnd()*.35,cap=waist+.13
  // Some softer strata erode into narrow necks. Others form steep buttresses or taper to a point.
  const layers=h<3?[
   [-.61,1.08],[.3,1,'#bc663f'],[.81,.8,'#e6844b'],[1,.49,'#f4a767'],[1.04,0,'#ffd68b']
  ]:rnd()<.44?[
   [-.56,1.08],[.12,1,'#bc6646'],[ledge-.05,.83,'#d98750'],[ledge,waist+.09,'#ffb875'],
   [.71,waist,'#b4523c'],[.77,waist*.88,'#d97847'],[.81,cap,'#8d4337'],
   [.94,cap*.95,'#d47048'],[1,cap*.7,'#f4a062'],[1.02,0,'#ffbf79']
  ]:[
   [-.56,1.08],[.18,1,'#c2603c'],[.24,.87,'#e08044'],[ledge,.84,'#a04934'],
   [ledge+.06,.86,'#c06343'],[ledge+.13,cap,'#f49c56'],[.92,waist,'#c86b45'],
   [.98,waist*.76,'#ed8d53'],[1.02,0,'#ffbb74']
  ]
  let last
  for(const [level,width,color] of layers){
   const ring=spokes.map(({dx,dz,dy})=>{
    const radius=r*width*(.94+rnd()*.12)
    return [x+dx*radius+lean*r*level,y+(level<0?level*r:level*h)+dy*width*h,z+dz*radius]
   })
   if(last)for(let i=0;i<n;i++){
    const j=(i+1)%n,c=new T.Color(color).multiplyScalar(tint*(.9+.19*rnd()))
    vertices.push(...last[i],...ring[i],...last[j],...ring[i],...ring[j],...last[j])
    for(let k=0;k<6;k++)colors.push(c.r,c.g,c.b)
   }
   last=ring
  }
  shade(x+h*.36,z-h*.2,r*1.5+h*.48,r*1.38,.57)
 }
 for(const {vertices,colors} of tiles.values()){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  scene.add(new T.Mesh(geo,material))
 }
}

// Rows in understory.webp follow the eight older tiles in grove.png and shorelife.webp.
export const firstHerb=8
const [berry,fern,daisy,rose,scrub,agave,straw,poppy,snow,holly,bluebell,fireweed,hibiscus,rush,lily,hydrangea]=
 Array.from({length:16},(_,i)=>firstHerb+i)
// Each patch has a taller heart and lower companion plants. Repetitions weight the local mix.
const woodland=[[fern,fern,berry,berry,bluebell],[fern,fern,bluebell,daisy,fireweed]]
const fields=[[berry,rose,daisy,straw],[daisy,daisy,poppy,straw,bluebell]]
const orchard=[[rose,rose,berry,hydrangea],[fireweed,daisy,fern,daisy]]
const alpine=[[snow,snow,holly],[holly,snow,straw]]
const desert=[[scrub,scrub,agave,straw],[straw,straw,agave,poppy,scrub]]
const coast=[[hibiscus,agave,rush,rush],[rush,rush,lily,straw,poppy]]
const marsh=[[hydrangea,fern,rush],[lily,rush,fern,fireweed]]
const meadow=[[hydrangea,berry,bluebell],[bluebell,fireweed,bluebell,daisy]]
const savanna=[[straw,straw,scrub,agave],[straw,straw,poppy,scrub]]
const jungle=[[fern,fern,hibiscus,hydrangea],[fern,lily,fern,hibiscus]]
/// <summary>Share the southern tree and ground-cover boundaries with the terrain shader.</summary>
export function southernHabitat(x,z){
 if(z<197)return
 if(((x+80)/98)**2+((z-300)/85)**2<1)return 'savanna'
 if(((x-80)/45)**2+((z-295)/91)**2<1)return 'jungle'
}
const garden=[[rose,berry,hydrangea],[daisy,bluebell,fireweed]]
/// <summary>Blend neighboring habitats along winding edges while following the terrain's snow and sand.</summary>
function habitat(x,z){
 const south=southernHabitat(x,z)
 if(south==='savanna')return savanna
 if(south==='jungle')return jungle
 const edge=7*sin(x*.07)+4*cos(z*.12)
 if(z< -220+edge&&abs(x)<132+edge)return alpine
 if(x>190+edge)return z< -133+edge?marsh:z>143+edge?coast:desert
 if(abs(x-river)<25+edge)return marsh
 if(x< -110+edge)return z< -23+edge?woodland:z>187+edge?orchard:fields
 if(z< -48+edge)return meadow
 return garden
}
/// <summary>Scatter loose drifts across open ground, then thicken road shoulders and the feet of outcrops.</summary>
export function undergrowth(plant,rocks){
 const rnd=randomStream(94205)
 /// <summary>Choose a locally weighted species.</summary>
 const sample=list=>list[Math.floor(rnd()*list.length)]
 /// <summary>Plant a low skirt around a larger specimen, keeping paths, foundations and water clear.</summary>
 function patch(x,z){
  if(abs(x-river)<10||abs(x)<25&&z>177&&z<217||z> -42&&z<182&&abs(x-lane(z))<10)return
  const [centers,edges]=habitat(x,z),anchor=sample(centers),edge=sample(edges)
  const direction=rnd()*PI,dx=cos(direction),dz=sin(direction)
  const spread=1.1+rnd()*1.85,n=4+Math.floor(rnd()*5)
  const scale=.75+rnd()*.48
  for(let i=0;i<n;i++){
   const a=i?spread*(2*rnd()-1):0,b=i?2.1*rnd()-1.05:0
   const u=x+a*dx+b*dz,v=z+a*dz-b*dx,d=road(u,v)
   if(d<2.8||abs(u-river)<10.8||bank(u,v)<.94||!clear(u,v,.15)||nearAnimal(u,v,3.8))continue
   const type=i===0?anchor:rnd()<.69?edge:sample(edges)
   const h=scale*(i===0?.92+rnd()*.48:.37+rnd()*.47)
   plant(u,v,Math.min(h,.54+(d-2.8)*.45),type)
  }
 }
 for(let i=0;i<20800;i++)patch(rnd()*768-384,rnd()*768-384)
 for(let i=0;i<82000;i++){
  const x=rnd()*768-384,z=rnd()*768-384,d=road(x,z)
  if(d>2.5&&d<5.1+rnd()*6)patch(x,z)
 }
 for(const {x,z,r} of rocks){
  for(let i=0;i<4;i++){
   const a=rnd()*PI*2
   patch(x+cos(a)*(r+1),z+sin(a)*(r+1))
  }
 }
}
