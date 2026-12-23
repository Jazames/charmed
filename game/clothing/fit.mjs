import * as T from '../vendor/three.module.js'
import {hasSkirt} from './garments.mjs'

const sides=20,ivory='#fff6e6',gold='#f3be66',denim='#31517a'
const circle=Array.from({length:sides},(_,i)=>[Math.sin(i*Math.PI*2/sides),Math.cos(i*Math.PI*2/sides)])
/// <summary>Join horizontal cross sections into a smooth continuous surface, sharing the seam normals.</summary>
function loft(parent,rows,shade){
 const geo=new T.BufferGeometry(),indices=[]
 const v=new T.Float32BufferAttribute(new Float32Array(rows*sides*3),3)
 const colors=v.clone(),col=new T.Color()
 for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){
  const k=i*sides+j,l=i*sides+(j+1)%sides
  col.set(shade(i,j))
  colors.setXYZ(k,col.r,col.g,col.b)
  if(i)indices.push(k-sides,k,l-sides,l-sides,k,l)
 }
 geo.setIndex(indices);geo.setAttribute('position',v);geo.setAttribute('color',colors)
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.69,side:T.DoubleSide}))
 parent.add(mesh)
 /// <summary>Orient each contour about its local tangent, preserving the front seam.</summary>
 function ring(i,x,y,z,width,depth,angle=0,pleat=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let j=0;j<sides;j++){
   const [u,w]=circle[j],r=1+pleat*Math.cos(j*Math.PI*.5)
   v.setXYZ(i*sides+j,x+u*width*r,y+w*s*depth*r,z+w*c*depth*r)
  }
 }
 /// <summary>Refresh the lighting after folding the fabric around a joint.</summary>
 function finish(){
  v.needsUpdate=true;geo.computeVertexNormals()
 }
 return {mesh,ring,finish}
}
/// <summary>Shape the shoulder line and waist in one piece, tucking the fabric into the belt.</summary>
export function bodice(body,c,f,skin,prince=false){
 const profile=[
  [.522,.075,.072],[.493,.137,.104],[.463,.197,.121],[.405,.219,.127],
  [.324,.208,.14],[.27,.201,.143],[.171,.17,.12],[.105,.155,.115],
  [.087,.154,.114],[.08,.152,.113],[.015,.15,.114],[-.025,.167,.126],[-.051,.165,.119]
 ]
 const top=loft(body,profile.length,i=>f===1&&i>=9?skin:c)
 profile.forEach(([y,w,d],i)=>top.ring(i,0,y,0,prince?w*(1+.22*Math.min(1,Math.max(0,(y-.06)/.32))):w,d))
 top.finish()
}
/// <summary>Shape sleeves and forearms along the shoulder, elbow, wrist and glove line.</summary>
export function armMesh(arm,c,f,sign,forearm=ivory){
 const puff=[0,5,10,11,13,16,17,24].includes(f),bag=f===2||f===19
 const r=puff?.112:bag?.103:.084
 const profile=[
  [.046,.002,0,.008],[.036,.006,0,.053],[.01,.013,0,r*.85],[-.035,.025,0,r],
  [-.081,.039,0,r*.96],[-.12,.054,0,r*.81],[-.14,.061,0,.065],[-.15,.065,0,.065],
  [-.157,.067,0,.061],[-.205,.089,0,.054],[-.24,.102,.003,.049],[-.252,.106,.008,.049],
  [-.262,.109,.014,.051],[-.284,.111,.024,.054],[-.325,.115,.044,.05],
  [-.375,.12,.076,.038],[-.406,.124,.091,.034],[-.437,.126,.105,.041]
 ]
 const seam=puff?6:10
 const sleeve=loft(arm,profile.length,i=>i<seam?c:i<=seam+1?gold:forearm)
 profile.forEach(([y,x,z,w],i)=>sleeve.ring(i,x*sign,y,z,w,w*1.05,i>10?.38:0,puff&&i<6?.091:0))
 sleeve.finish()
}
/// <summary>Wrap one stocking or trouser leg around a bent knee without a visible joint or separate kneecap.</summary>
export function legMesh(parent,c,f,calf=ivory){
 const skirt=hasSkirt(f),jeans=[1,7,18].includes(f),shorts=f===3,wide=f===2||f===19
 const dye=jeans?denim:c,stitch=jeans?'#e0b885':'#fff1cc'
 const flare=f===18?.11:wide?.098:jeans?.072:.043
 // Position along the two bones, radius, and relative depth at each section.
 const profile=[
  [-.14,.025,1],[-.09,.073,1],[0,.097,1.11],[.21,.101,1.08],[.45,.092,1.09],
  [.62,.085,1.08],[.685,.084,1.08],[.71,.081,1.08],[.82,.073,1.06],
  [.928,.069,1.01],[1,.068,1.05],[1.085,.065,1],[1.21,.07,1.04],[1.37,.069,1.07],
  [1.56,.058,1.08],[1.78,.046,1.05],[1.893,.042,1],[1.915,.041,1],[1.95,.041,1],[2.02,.044,1],[2.05,.017,1]
 ]
 const leg=loft(parent,profile.length,(i,j)=>{
  if(skirt||shorts&&i>6)return calf
  if(shorts&&i===6||!shorts&&i===17)return stitch
  if(!shorts&&j===5&&jeans)return '#537098'
  return dye
 })
 leg.mesh.frustumCulled=false
 leg.mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
 const a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3()
 /// <summary>Round the knee with tangent interpolation and extend the hem over each ankle.</summary>
 return function fit(hip,knee,foot){
  a.subVectors(knee,hip);b.subVectors(foot,knee)
  const thigh=Math.atan2(a.z,-a.y),calf=Math.atan2(b.z,-b.y)
  for(let i=0;i<profile.length;i++){
   const [t,w,d]=profile[i]
   p.copy(knee).addScaledVector(t<1?a:b,t-1)
   const mix=T.MathUtils.smoothstep(t,.74,1.26)
   let radius=w
   if(wide&&i>0)radius=Math.max(w+.019,.097)
   else if(jeans&&i>0)radius=Math.max(w,.074)+(f===18?.009:0)
   if(t>1.37&&!skirt&&!shorts)radius=T.MathUtils.lerp(radius,flare,T.MathUtils.smoothstep(t,1.37,1.97))
   leg.ring(i,p.x,p.y,p.z,radius,radius*d,thigh+(calf-thigh)*mix,wide?.037:0)
  }
  leg.finish()
 }
}
