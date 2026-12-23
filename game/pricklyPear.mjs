import * as T from './vendor/three.module.js'
import {part,group,batchParts} from './art.mjs'
import {height} from './paths.mjs'

// Local pad centers, half lengths and tilt. Each breakaway chunk starts at its own pad.
const pads=[
 [0,.178,0,.229,.05],[-.177,.407,.018,.229,.78],[.147,.42,-.04,.243,-.57],
 [-.295,.636,.013,.191,.12],[.32,.61,.012,.17,-.84],[.096,.727,-.044,.215,.29]
]
const green=['#386948','#4d8957','#66994f','#68a85e','#7db967','#529256']
const magenta=['#eb365a','#b21c52','#ff7445']
/// <summary>Place rounded prickly pears above the top row of paddles.</summary>
function fruitOrigin(i){
 const [x,y,z,h,tilt]=pads[i+3]
 return [x-Math.sin(tilt)*h,y+Math.cos(tilt)*h,z]
}
/// <summary>Batch the stationary desert plants in tiles, remembering each cactus's range for the impact frame.</summary>
export function cactusGrove(scene,plants){
 const tiles=new Map(),matrix=new T.Matrix4(),color=new T.Color(),temp=new T.Object3D()
 const sphere=new T.SphereGeometry(1,8,6),material=new T.MeshStandardMaterial({roughness:.82})
 const fallen=new Set()
 for(const plant of plants){
  const {x,z,h}=plant
  const tile=Math.floor(x/36)*64+Math.floor(z/36)
  if(!tiles.has(tile))tiles.set(tile,{parts:[]})
  const entry=tiles.get(tile),first=entry.parts.length
  matrix.makeRotationY(plant.yaw).scale(new T.Vector3(h,h,h)).setPosition(x,plant.y,z)
  /// <summary>Compose one pad, spine tuft or fruit into world coordinates.</summary>
  function add(paint,u,v,w,a,b,c,tilt=0){
   temp.position.set(u,v,w);temp.rotation.z=tilt;temp.scale.set(a,b,c);temp.updateMatrix()
   entry.parts.push({paint,transform:new T.Matrix4().multiplyMatrices(matrix,temp.matrix)})
  }
  for(const [i,[u,v,w,r,tilt]] of pads.entries()){
   add(green[i],u,v,w,r*.58,r,r*.28,tilt)
   for(const side of [-1,1])for(const [a,b] of [[0,0],[.26,.46],[-.29,.37],[.23,-.44]]){
    add('#fde19d',u+r*(a*Math.cos(tilt)-b*Math.sin(tilt)),v+r*(a*Math.sin(tilt)+b*Math.cos(tilt)),w+side*r*.249,.009,.012,.012)
   }
  }
  for(let i=0;i<3;i++){
   const [u,v,w]=fruitOrigin(i)
   add(magenta[i],u,v+.028,w,.052,.074,.052)
   add('#ffe196',u,v+.094,w,.027,.014,.027)
  }
  const end=entry.parts.length
  /// <summary>Hide only this plant, preserving all neighboring plants in the same draw call.</summary>
  plant.breakApart=()=>{
   if(plant.broken)return
   plant.broken=true;fallen.add(plant)
   for(let j=first;j<end;j++)entry.mesh.setMatrixAt(j,matrix.makeScale(0,0,0))
   entry.mesh.instanceMatrix.needsUpdate=true
  }
  /// <summary>Restore the original plant for a new adventure.</summary>
  plant.restore=()=>{
   plant.broken=false
   for(let j=first;j<end;j++)entry.mesh.setMatrixAt(j,entry.parts[j].transform)
   entry.mesh.instanceMatrix.needsUpdate=true
  }
 }
 for(const entry of tiles.values()){
  const mesh=entry.mesh=new T.InstancedMesh(sphere,material,entry.parts.length)
  entry.parts.forEach(({transform,paint},j)=>{mesh.setMatrixAt(j,transform);mesh.setColorAt(j,color.set(paint))})
  mesh.computeBoundingSphere()
  scene.add(mesh)
 }
 let owner
 return {
  /// <summary>Keep broken plants gone until leaving this save.</summary>
  visit(s){
   if(s===owner)return
   for(const plant of fallen)plant.restore()
   fallen.clear();owner=s
  },
  /// <summary>Skip distant desert tiles on low-power devices.</summary>
  update(camera,lite){
   for(const {mesh} of tiles.values()){
    const sphere=mesh.boundingSphere
    mesh.visible=camera.position.distanceToSquared(sphere.center)<(sphere.radius+(lite?33:56))**2
   }
  }
 }
}

/// <summary>Render the pads, airborne fruit and plucked pears in world space, following the animated hands.</summary>
export function pearEffects(scene){
 const root=group(scene),point=new T.Vector3(),from=new T.Vector3()
 root.visible=false
 const chunks=pads.map(([,,,r],i)=>part(root,green[i],0,0,0,r*.58,r,r*.28))
 const fruit=green.slice(3).map(paint=>{
  const g=group(root)
  part(g,paint,0,0,0,.085,.125,.085)
  for(let j=0;j<5;j++)part(g,'#cae189',.041*Math.sin(j*1.257),.106,.041*Math.cos(j*1.257),.027,.029,.027)
  for(const side of [-1,1])for(let j=0;j<3;j++)part(g,'#fff3ae',.038*(j-1),.039*Math.sin(j*3),side*.077,.011,.011,.02)
  batchParts(g)
  return g
 })
 /// <summary>Keep the trajectory continuous from a paddle to a sleeve to the opposite hand.</summary>
 return (hero,pose)=>{
  root.visible=!!pose?.cactus
  if(!root.visible)return
  const {cactus:plant,time:t,pears}=pose
  const {x,y,z,yaw,h}=plant,c=Math.cos(yaw),s=Math.sin(yaw)
  /// <summary>Recover the initial world position of a plant part.</summary>
  const origin=([u,v,w])=>from.set(x+h*(u*c+w*s),y+h*v,z+h*(w*c-u*s))
  chunks.forEach((chunk,i)=>{
   const a=2.4*i+yaw,b=Math.min(1,t/.82),v=(.55+.17*i)*pose.scatter
   origin(pads[i])
   const u=from.x+Math.cos(a)*v*b,w=from.z+Math.sin(a)*v*b
   const ground=height(u,w)+.042
   chunk.position.set(u,Math.max(ground,from.y+(1+i*.39)*t-5.8*t*t),w)
   chunk.rotation.set(b*(i%2?1:-1)*Math.PI*.5,yaw+b*2.9,pads[i][4]*(1-b))
   const scale=h*(1-T.MathUtils.smoothstep(t,1.46,2.27)),r=pads[i][3]
   chunk.scale.set(r*.58*scale,r*scale,r*.28*scale)
   chunk.visible=scale>.01
  })
  fruit.forEach((g,i)=>{
   const {spot,hand,pull,drop}=pears[i]
   hero.body.localToWorld(point.fromArray(spot))
   if(pull>0)point.lerp(hero.palms[hand].getWorldPosition(from),pull)
   g.position.lerpVectors(origin(fruitOrigin(i)),point,T.MathUtils.smoothstep(t,0,.34))
   if(t<.34)g.position.y+=Math.sin(Math.PI*t/.34)*.41
   g.rotation.set(drop*5,t*2,hand?-.37:.37)
   if(!g.userData.released)g.userData.released=new T.Vector3()
   if(drop===0)g.userData.released.copy(g.position)
   if(drop>0){
    g.position.copy(g.userData.released)
    g.position.x+=((hand?1:-1)*.46)*drop
    g.position.y=Math.max(height(g.position.x,g.position.z)+.09,g.position.y+.44*drop-2.49*drop*drop)
   }
   g.scale.setScalar(1-T.MathUtils.smoothstep(drop,.77,1))
   g.visible=drop<1
  })
 }
}
