import * as T from '../vendor/three.module.js'

export const tau=Math.PI*2
/// <summary>Interpolate two dyes in linear light.</summary>
export const blend=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k)
/// <summary>Create a transform for a moving part of the character.</summary>
export function joint(parent,x=0,y=0,z=0){
 const node=new T.Group()
 node.userData.castle=parent.userData.castle
 node.position.set(x,y,z)
 parent.add(node)
 return node
}
/// <summary>Give the silhouette soft reflected skylight even in the shade of the forest.</summary>
function finish(parent,geometry,color,map=null){
 const material=new T.MeshStandardMaterial({color,map,vertexColors:!!geometry.attributes.color,
  side:T.DoubleSide,roughness:.62})
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
   outgoingLight += edge * edge * edge * (vec3(.052,.033,.09) + diffuseColor.rgb * .32);
   #include <opaque_fragment>`)
 }
 if(map)material.addEventListener('dispose',()=>map.dispose())
 const mesh=new T.Mesh(geometry,material)
 parent.add(mesh)
 return mesh
}
/// <summary>Paint an original pattern at the requested resolution. Each map belongs to one mesh.</summary>
export function print(width,height,paint){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 paint(canvas.getContext('2d'),width,height)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
/// <summary>Build a ring grid. The seam goes at the back so the center of a print faces forward.</summary>
export function weave(parent,color,sides,rows,map=null){
 const geo=new T.BufferGeometry(),indices=[],uv=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++){
  const a=j*(sides+1)+i,b=a+sides+1
  if(i<sides&&j<rows)indices.push(a,a+1,b,b,a+1,b+1)
  uv.push(i/sides,j/rows)
 }
 geo.setIndex(indices)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(uv.length/2*3),3))
 return finish(parent,geo,color,map)
}
/// <summary>Refresh normals across both copies of the UV seam after posing a garment.</summary>
export function smooth(mesh,sides){
 const geo=mesh.geometry
 geo.attributes.position.needsUpdate=true
 geo.computeVertexNormals()
 const n=geo.attributes.normal,v=new T.Vector3(),w=new T.Vector3()
 for(let a=0;a<n.count;a+=sides+1){
  v.fromBufferAttribute(n,a).add(w.fromBufferAttribute(n,a+sides)).normalize()
  n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(a+sides,v.x,v.y,v.z)
 }
 geo.boundingSphere=null
}
/// <summary>Sculpt an oval cross section from samples of height, width, depth and sagittal offset.</summary>
export function loft(parent,color,profile,options={}){
 const {sides=parent.userData.castle?16:32,sub=parent.userData.castle?2:3,shape,map}=options
 const rows=(profile.length-1)*sub,mesh=weave(parent,color,sides,rows,map)
 const attr=mesh.geometry.attributes.position,p=new T.Vector3()
 for(let j=0;j<=rows;j++){
  const k=Math.floor(j/sub),u=j/sub-k
  const [y,w,d,z]=[0,1,2,3].map(i=>{
   const at=q=>profile[T.MathUtils.clamp(k+q,0,profile.length-1)][i]||0
   const a=at(-1),b=at(0),c=at(1),e=at(2)
   return b+.5*u*(c-a+u*(2*a-5*b+4*c-e+u*(3*(b-c)+e-a)))
  })
  for(let i=0;i<=sides;i++){
   const angle=tau*(i/sides-.5),index=j*(sides+1)+i
   p.set(Math.sin(angle)*w,y,z+Math.cos(angle)*d)
   shape?.(p,angle,j/rows,mesh.geometry.attributes.uv,index)
   attr.setXYZ(index,p.x,p.y,p.z)
  }
 }
 smooth(mesh,sides)
 return mesh
}
/// <summary>Round a small highlight or fastener.</summary>
export function bead(parent,color,x,y,z,w,h=w,d=w,tilt=0){
 const m=finish(parent,parent.userData.castle?new T.SphereGeometry(1,9,6):new T.SphereGeometry(1,16,12),color)
 m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.z=tilt
 return m
}
/// <summary>Sweep a variable-width cord through control points, with optional taper at both ends.</summary>
export function cord(parent,color,points,radius,tip=1,root=1){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const compact=parent.userData.castle
 const n=points.length*(compact?2:4),sides=compact?6:9,frames=curve.computeFrenetFrames(n,false)
 const mesh=weave(parent,color,sides,n),v=new T.Vector3()
 const attr=mesh.geometry.attributes.position
 for(let j=0;j<=n;j++){
  const u=j/n,c=curve.getPointAt(u)
  const r=radius*(1-(1-tip)*u**3-(1-root)*(1-u)**3)
  for(let i=0;i<=sides;i++){
   const a=tau*i/sides
   v.copy(c).addScaledVector(frames.normals[j],Math.cos(a)*r).addScaledVector(frames.binormals[j],Math.sin(a)*r)
   attr.setXYZ(j*(sides+1)+i,v.x,v.y,v.z)
  }
 }
 smooth(mesh,sides)
 return mesh
}
/// <summary>Combine a rigid cluster of small colored details into one indexed draw.</summary>
export function fuse(parent){
 const positions=[],normals=[],colors=[],indices=[],v=new T.Vector3(),n=new T.Matrix3()
 for(const m of [...parent.children]){
  if(!m.isMesh||m.material.map)continue
  m.updateMatrix();n.getNormalMatrix(m.matrix)
  const {position,normal,color}=m.geometry.attributes,c=m.material.color,offset=positions.length/3
  for(let i of m.geometry.index.array)indices.push(i+offset)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(m.matrix);positions.push(v.x,v.y,v.z)
   v.fromBufferAttribute(normal,i).applyNormalMatrix(n);normals.push(v.x,v.y,v.z)
   if(color)colors.push(c.r*color.getX(i),c.g*color.getY(i),c.b*color.getZ(i))
   else colors.push(c.r,c.g,c.b)
  }
  m.removeFromParent();m.geometry.dispose();m.material.dispose()
 }
 if(!indices.length)return
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])
  geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
 return finish(parent,geo,0xffffff)
}
