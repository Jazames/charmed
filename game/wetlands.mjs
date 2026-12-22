import * as T from './vendor/three.module.js'
import {bridges,river,road,height} from './paths.mjs'
import {pools,bank} from './pools.mjs'

const {cos,sin,abs,hypot,PI}=Math
/// <summary>Place small regional details in spatial batches so distant ponds cost no draw calls.</summary>
export function wetlands(scene,sites,plant,rnd,boulders=[]){
 const clear=(x,z,r)=>!sites.some(a=>hypot(x-a.x,z-a.z)<r)
 const stone=new T.DodecahedronGeometry(1,0)
 const pod=new T.SphereGeometry(1,9,6)
 const pad=new T.CylinderGeometry(1,1,2,20,1,false,.22,5.85)
 const celery=new T.MeshLambertMaterial({side:T.DoubleSide})
 const tiles=new Map(),temp=new T.Object3D()
 /// <summary>Group small physical props by shared shape within one stretch of shoreline.</summary>
 function prop(geometry,color,x,y,z,w,h,d,yaw=0,roll=0,pitch=0){
  let key=geometry.id+'/'+Math.floor(x/56)+'/'+Math.floor(z/56)
  if(!tiles.has(key))tiles.set(key,{geometry,items:[]})
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  temp.rotation.set(pitch,yaw,roll,'YXZ');temp.updateMatrix()
  tiles.get(key).items.push([temp.matrix.clone(),new T.Color(color)])
 }
 /// <summary>Layer two rings of pink and cream petals around a pollen center.</summary>
 function lotus(x,z,y,bloom){
  let a=rnd()*6.28,r=.26+rnd()*.18
  prop(pad,rnd()<.5?'#549655':'#428364',x,y,z,r,.011,r*.86,a)
  if(!bloom)return
  x+=.083*cos(a);z+=.083*sin(a)
  for(let i=0;i<11;i++){
   let inner=i>6,angle=(inner?i/4:i/7)*PI*2,q=inner?.042:.096
   prop(pod,inner?'#fff2ec':i%2?'#ff9fc7':'#f676ae',x+sin(angle)*q,y+(inner?.104:.068),z+cos(angle)*q,.053,.041,inner?.094:.122,angle,0,inner?-.95:-.46)
  }
  prop(pod,'#ffbe36',x,y+.141,z,.061,.052,.061)
 }
 /// <summary>Scatter a low cluster of sunlit rocks into the sand or grass.</summary>
 function rocks(x,z,s,sand){
  for(let j=0;j<4;j++){
   let a=rnd()*6.28,d=j?.27+rnd()*.74:0,r=s*(j?.15+rnd()*.31:.72)
   let u=x+d*cos(a)*s,v=z+d*sin(a)*s
   boulders.push({x:u,z:v,r:r*.98})
   prop(stone,sand?['#bd7651','#d18851','#efbd83','#a16847'][j]:['#85766f','#a49282','#c2b5a4','#797a76'][j],u,height(u,v)+r*.136,v,r*1.13,r*.74,r,a,.34*sin(a))
  }
 }
 for(let i=0;i<1150;i++){
  let x=189+rnd()*192,z=rnd()*504-130
  if(road(x,z)<3.6||!clear(x,z,4)||bank(x,z)<2)continue
  if(z>143){
   if(rnd()<.57)plant(x,z,6.4+rnd()*5.5,5)
   else rocks(x,z,.29+rnd()*.61,false)
  }else if(i%3)plant(x,z,.92+rnd()*1.48,7)
  else rocks(x,z,.46+rnd()*2.35,true)
 }
 for(let [cx,cz,side] of [[124,60,1],[148,116,-1],[124,-88,1],[148,-180,-1],[148,-32,-1]]){
  for(let i=0;i<14;i++){
   let x=cx+side*(4.24+rnd()*2.94),z=cz+rnd()*9-4.5
   lotus(x,z,-.137,i%3===0)
  }
 }
 for(let side of [-1,1]){
  for(let i=0;i<640;i++){
   let z=rnd()*768-384
   if(bridges.some(b=>abs(b-z)<4.9))continue
   let x=river+side*(9.46+rnd()*1.44)
   if(!clear(x,z,2.34))continue
   if(i%5===0)rocks(x,z,.38+rnd()*.54,false)
   else if(i%3===0)lotus(river+side*(6.18+rnd()*1.86),z,-.137,i%9===0)
   else plant(x,z,.76+rnd()*1.08,6)
  }
 }
 for(let [cx,cz,rx,rz,h] of pools){
  for(let i=0;i<235;i++){
   let a=rnd()*2*PI,s=.63+rnd()*.68,x=cx+sin(a)*rx*s,z=cz+cos(a)*rz*s
   if(road(x,z)<3.5||!clear(x,z,2.7))continue
   let d=bank(x,z)
   if(d>0&&d<2.6){
    if(cz<0)plant(x,z,.93+rnd()*.91,6)
    else if(i%2===0)rocks(x,z,.26+rnd()*.51,false)
   }else if(d< -1.26&&cz<0&&i%2)lotus(x,z,h+.027,i%6===1)
  }
 }
 const scenery=[]
 for(let {geometry,items} of tiles.values()){
  let mesh=new T.InstancedMesh(geometry,celery,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.computeBoundingSphere()
  scene.add(mesh);scenery.push(mesh)
 }
 const bugs=dragonflies(scene)
 const motes=weather(scene,rnd)
 return (camera,t,dusk,lite)=>{
  for(let mesh of scenery){
   let s=mesh.boundingSphere,r=(lite?20:35)+s.radius
   mesh.visible=camera.position.distanceToSquared(s.center)<r*r
  }
  bugs(camera.position,t,dusk,lite)
  motes(camera.position,t,dusk,lite)
 }
}
/// <summary>Hover over the water and bank gently through turns with two pairs of flapping wings.</summary>
function dragonflies(scene){
 const geometry=new T.SphereGeometry(1,9,5),gloss=new T.MeshStandardMaterial({roughness:.23})
 const wings=new T.MeshBasicMaterial({transparent:true,opacity:.66,color:'#dcfeff',depthWrite:false})
 const insects=[]
 for(let j=0;j<3;j++){
  const root=new T.Group(),wingPairs=[]
  scene.add(root)
  const parts=new T.InstancedMesh(geometry,gloss,10)
  let temp=new T.Object3D()
  for(let i=0;i<10;i++){
   let eye=i>=8,k=eye?0:i
   temp.position.set(eye?(i===8?1:-1)*.048:0,eye?.04:0,.113-k*.053)
   let r=eye?.033:.054-k*.004
   temp.scale.set(r,r,eye?r:.069);temp.updateMatrix()
   parts.setMatrixAt(i,temp.matrix);parts.setColorAt(i,new T.Color(eye?'#201b4c':k%2?'#03768b':'#28ceb5'))
  }
  root.add(parts)
  for(let s of [-1,1])for(let i of [0,1]){
   let wing=new T.Mesh(geometry,wings)
   wing.scale.set(.184,.012,.056);wing.rotation.y=s*(i?.33:-.18)
   root.add(wing);wingPairs.push([wing,s,i])
  }
  insects.push({root,wingPairs})
 }
 return (p,t,dusk,lite)=>{
  let near=abs(p.x-river)<19&&abs(p.z)<365
  let pool=p.x>185&&p.z< -156&&bank(p.x,p.z)<11
  let z0=Math.round(p.z/22)*22,x0=river
  if(pool){
   let nearest=pools.reduce((a,b)=>hypot(a[0]-p.x,a[1]-p.z)<hypot(b[0]-p.x,b[1]-p.z)?a:b)
   let theta=Math.atan2((p.x-nearest[0])/nearest[2],(p.z-nearest[1])/nearest[3])
   x0=nearest[0]+sin(theta)*(nearest[2]-5);z0=nearest[1]+cos(theta)*(nearest[3]-5)
  }
  for(let j=0;j<insects.length;j++){
   let {root,wingPairs}=insects[j]
   root.visible=(near||pool)&&dusk<.83&&(!lite||j===0)&&(!near||!bridges.some(b=>abs(b-z0)<5))
   if(!root.visible)continue
   let a=t*(.68+j*.082)+j*2.37,b=a+.31*sin(a*3)
   let x=x0+(near?(j===1?5.3:-5.3):0)+1.57*sin(b),z=z0+3.12*cos(b)+j*1.72
   let y=(near?-.16:height(x,z))+.88+.23*sin(t*2.74+j)
   root.position.set(x,y,z);root.rotation.set(.11*cos(a*2),Math.atan2(1.57*cos(b),-3.12*sin(b)),.21*sin(b))
   for(let [wing,s,i] of wingPairs){
    let angle=.32+.52*sin(t*36+i*.65+j)
    wing.position.set(s*.193*cos(angle),.048+.193*sin(angle),.07-i*.12)
    wing.rotation.z=s*angle
   }
  }
 }
}
/// <summary>Use one particle batch for drifting snow, peach petals and meadow fireflies.</summary>
function weather(scene,rnd){
 const count=192,coords=new Float32Array(count*3),data=new T.BufferAttribute(coords,3)
 const geo=new T.BufferGeometry();geo.setAttribute('position',data)
 const seeds=Array.from({length:count},()=>[rnd()*28,rnd()*28,rnd()*12])
 const material=new T.PointsMaterial({size:.088,transparent:true,opacity:.76,depthWrite:false})
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float r=length(gl_PointCoord-.5);
   diffuseColor.a*=1.-smoothstep(.24,.5,r);
   #include <opaque_fragment>
  `)
 }
 const sparks=new T.Points(geo,material);sparks.frustumCulled=false;scene.add(sparks)
 const wrap=(x,w)=>x-w*Math.floor(x/w)
 return (p,t,dusk,lite)=>{
  let snow=p.z< -215&&abs(p.x)<140,petals=p.x< -114&&p.z>188
  let glow=dusk>.56&&p.x<100&&p.z< -55&&!snow
  sparks.visible=snow||petals||glow
  if(!sparks.visible)return
  const n=lite?34:count
  geo.setDrawRange(0,n);material.color.set(snow?'#f8ffff':glow?'#fff08c':'#ffb2c4')
  material.size=glow?.072:snow?.069:.128
  for(let i=0;i<n;i++){
   let [x,z,y]=seeds[i]
   let u=p.x-14+wrap(x-p.x+14+sin(i+t*.77)+(glow?0:t*.43),28)
   let v=p.z-14+wrap(z-p.z+14+cos(i+t*.48),28)
   let h=glow?height(u,v)+1.32+.6*sin(t*1.96+i):p.y-5+wrap(y-t*(snow?.82:1.23),12)
   data.setXYZ(i,u,h,v)
  }
  data.needsUpdate=true
 }
}
