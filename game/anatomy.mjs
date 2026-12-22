import * as T from './vendor/three.module.js'

const {sin,cos,PI,min,max,abs,round}=Math
const cache=new Map(),tau=2*PI
const white=0xffffff
const palette=new Map()
/// <summary>Parse a pigment once, even across many thousands of texels.</summary>
function pigment(color){
 if(typeof color==='number')return color
 if(!palette.has(color)){
  let hex=color.replace('#','')
  if(hex.length===3)hex=hex.replace(/./g,c=>c+c)
  palette.set(color,parseInt(hex,16))
 }
 return palette.get(color)
}
/// <summary>Interpolate section centers and radii without overshooting the terminal widths.</summary>
function section(rows,u,out){
 const k=u*(rows.length-1),i=min(Math.floor(k),rows.length-2),v=k-i
 const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)]
 for(let j=0;j<5;j++){
  const av=a[j]||0,bv=b[j]||0,cv=c[j]||0,dv=d[j]||0
  out[j]=bv+.5*v*(cv-av+v*(2*av-5*bv+4*cv-dv+v*(3*(bv-cv)+dv-av)))
 }
 return out
}
/// <summary>Carry a perpendicular frame around bends without twisting a tail, bill or antler.</summary>
function frames(rows,axis){
 const center=new T.Vector3(),tangent=new T.Vector3(),width=new T.Vector3(1,0,0),rise=new T.Vector3()
 const p=[],q=[]
 return u=>{
  section(rows,u,p)
  if(axis==='tube'){
   center.fromArray(p)
   tangent.fromArray(section(rows,min(1,u+.001),q))
   tangent.sub(rise.fromArray(section(rows,max(0,u-.001),q))).normalize()
   if(tangent.lengthSq()<.01)tangent.set(0,0,1)
   if(abs(width.dot(tangent))>.999)width.set(0,1,0)
   width.addScaledVector(tangent,-width.dot(tangent)).normalize()
   rise.crossVectors(tangent,width)
  }else if(axis==='y'){
   center.set(p[4],p[0],p[1]);rise.set(0,0,1)
  }else{
   center.set(p[4],p[1],p[0]);rise.set(0,1,0)
  }
  const radius=axis==='tube'?3:2
  return {center,width:width.clone().multiplyScalar(max(.0001,p[radius])),rise:rise.clone().multiplyScalar(max(.0001,p[radius+1]))}
 }
}
/// <summary>Paint in the same coordinates used to build the surface. The grain follows the length of the coat.</summary>
function paintTile(tile,pixels,size,id){
 const {paint,rows,axis,x,y,n}=tile
 const next=frames(rows,axis)
 const smooth=[8,18,19,24,25,29,30,40,42,46,49].includes(id)
 const feather=[1,2,9,12,13,20,26,27,28,31].includes(id)
 let seed=98764+id
 for(let i=0;i<n;i++){
  const u=i/(n-1),{center,width,rise}=next(u)
  for(let j=0;j<n;j++){
   const v=j/(n-1),s=sin(tau*v),h=cos(tau*v)
   const px=center.x+s*width.x+h*rise.x,py=center.y+s*width.y+h*rise.y,pz=center.z+s*width.z+h*rise.z
   const c=pigment(paint(u,v,px,py,pz,s,h))
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const grain=seed/4294967296-.5
   const fiber=sin(tau*v*round(n*.34)+2.8*sin(19*u+tau*v*5)+1.8*sin(tau*v*31+u*9))
   const texture=smooth?.074*grain:feather?.035*fiber+.064*grain:.036*fiber+.12*grain
   const tone=1+texture-.09*max(0,-h)*(axis==='z')
   const offset=((y+j)*size+x+i)*4
   pixels[offset]=min(255,round((c>>16)*tone))
   pixels[offset+1]=min(255,round((c>>8&255)*tone))
   pixels[offset+2]=min(255,round((c&255)*tone))
   pixels[offset+3]=255
  }
 }
 // A gutter around each patch keeps markings separate under bilinear filtering.
 for(let j=-3;j<n+3;j++)for(let i=-3;i<n+3;i++){
  if(j>=0&&i>=0&&j<n&&i<n)continue
  const at=((y+j)*size+x+i)*4
  const src=((y+min(n-1,max(0,j)))*size+x+min(n-1,max(0,i)))*4
  pixels.copyWithin(at,src,src+4)
 }
}
/// <summary>Pack a species' painted patches into one mipmapped atlas shared by every copy of that species.</summary>
function atlas(surfaces,id){
 const blank={x:0,y:0,n:16}
 const tiles=[blank,...surfaces.filter(s=>typeof s.paint==='function')].sort((a,b)=>b.n-a.n)
 let size=128
 for(;;size+=32){
  let x=0,y=0,row=0
  for(const tile of tiles){
   const w=tile.n+6
   if(x+w>size){x=0;y+=row;row=0}
   tile.x=x+3;tile.y=y+3;x+=w;row=max(row,w)
  }
  if(y+row<=size)break
 }
 const pixels=new Uint8Array(size*size*4).fill(255)
 for(const tile of tiles)if(tile!==blank)paintTile(tile,pixels,size,id)
 const map=new T.DataTexture(pixels,size,size)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return {map,blank,size}
}
/// <summary>Build indexed rings along the spine and limbs, duplicating only the UV seam and end caps.</summary>
function bake(surfaces,id){
 const {map,blank,size}=atlas(surfaces,id)
 const rings=[]
 const points=[],triangles=[],colors=[],uv=[],joints=[],weights=[],seams=[]
 const color=new T.Color(),pos=new T.Vector3()
 for(const surface of surfaces){
  const {rows,paint,axis,sides,steps,bone,count}=surface
  const painted=typeof paint==='function',tile=painted?surface:blank
  const start=points.length/3,next=frames(rows,axis),segments=(rows.length-1)*steps
  rings.push({start,sides,segments,steps,axis})
  color.setHex(painted?white:pigment(paint))
  /// <summary>Attach the resting vertex to the joint that owns the surface.</summary>
  function vertex(u,v){
   points.push(pos.x,pos.y,pos.z)
   colors.push(color.r,color.g,color.b)
   uv.push((tile.x+.5+(painted?u:.5)*(tile.n-1))/size,(tile.y+.5+(painted?v:.5)*(tile.n-1))/size)
   // A flexible surface blends adjacent vertebrae along its length.
   const index=u*(count-1),lower=Math.floor(index),mix=index-lower
   joints.push(bone+lower,mix?bone+lower+1:0,0,0);weights.push(1-mix,mix,0,0)
  }
  /// <summary>Keep outward winding when the section axes are swapped.</summary>
  function face(a,b,c){if(axis==='y')triangles.push(a,c,b);else triangles.push(a,b,c)}
  for(let i=0;i<=segments;i++){
   const u=i/segments,{center,width,rise}=next(u)
   const first=points.length/3
   for(let j=0;j<=sides;j++){
    const v=j/sides
    pos.copy(center).addScaledVector(width,sin(tau*v)).addScaledVector(rise,cos(tau*v))
    vertex(u,v)
    if(i&&j){
     const k=first+j,a=k-sides-2
     face(a,k-1,k);face(a,k,a+1)
    }
   }
   seams.push([first,first+sides])
  }
  for(const end of [0,1]){
   const ring=start+end*segments*(sides+1),cap=points.length/3
   pos.copy(next(end).center);vertex(end,0)
   for(let j=0;j<sides;j++)face(cap,ring+j+end,ring+j+1-end)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(triangles)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.computeVertexNormals()
 const normals=geo.attributes.normal,other=new T.Vector3()
 for(const [a,b] of seams){
  pos.fromBufferAttribute(normals,a).add(other.fromBufferAttribute(normals,b)).normalize()
  normals.setXYZ(a,pos.x,pos.y,pos.z);normals.setXYZ(b,pos.x,pos.y,pos.z)
 }
 const coat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.83})
 const rareCoat=coat.clone()
 rareCoat.color.set('#ffdeb4')
 return {geo,coat,rareCoat,rings}
}
/// <summary>Reuse the original coat, normals and bones with fewer rings for distant castle residents.</summary>
function distantGeometry(asset){
 if(asset.distant)return asset.distant
 const coarse=new T.BufferGeometry(),indices=[]
 for(const [key,attr] of Object.entries(asset.geo.attributes))coarse.setAttribute(key,attr)
 for(const {start,sides,segments,steps,axis} of asset.rings){
  const row=sides+1,around=Math.max(5,Math.ceil(sides/2))
  const face=(a,b,c)=>{if(axis==='y')indices.push(a,c,b);else indices.push(a,b,c)}
  for(let j=0;j<around;j++){
   const a=Math.round(j*sides/around),b=Math.round((j+1)*sides/around)
   for(let i=0;i<segments;i+=steps){
    const lo=start+i*row,hi=lo+steps*row
    face(lo+a,hi+a,hi+b);face(lo+a,hi+b,lo+b)
   }
   const last=start+segments*row,cap=last+row
   face(cap,start+a,start+b);face(cap+1,last+b,last+a)
  }
 }
 coarse.setIndex(indices)
 asset.distant=coarse
 return coarse
}
/// <summary>Construct one articulated animal. Only its pose and skeleton are private to each resident.</summary>
export function anatomy(parent,a,rare=false){
 const root=new T.Group(),rig=new T.Bone(),bones=[],surfaces=[],eyes=[]
 const cached=cache.get(a.id)
 parent.add(root)
 /// <summary>Place a pivot in its parent's local coordinates.</summary>
 function joint(parent,x=0,y=0,z=0){
  const node=new T.Bone()
  parent.add(node);node.position.set(x,y,z)
  return node
 }
 /// <summary>Follow a sequence of transverse slices, either noseward or upward.</summary>
 function loft(parent,paint,rows,{axis='z',sides=16,steps=3,texture=96,spine=null}={}){
  const bone=bones.length
  if(spine)bones.push(...spine)
  else bones.push(joint(parent))
  if(!cached)surfaces.push({paint,rows,axis,sides,steps,n:texture,bone,count:bones.length-bone})
  return bones[bone]
 }
 /// <summary>Sweep a taper along a three-dimensional path.</summary>
 function tube(parent,paint,points,options={}){
  const rows=cached?null:points.map(([x,y,z,r,d=r])=>[x,y,z,r,d])
  return loft(parent,paint,rows,{sides:9,steps:2,texture:48,...options,axis:'tube'})
 }
 /// <summary>Small anatomical details use the same surface system as the larger contours.</summary>
 function oval(parent,paint,x,y,z,rx,ry=rx,rz=rx){
  const rows=cached?null:Array.from({length:9},(_,i)=>{
   const angle=PI*(i/8-.5)
   return [rz*sin(angle),0,rx*cos(angle),ry*cos(angle)]
  })
  const node=loft(parent,paint,rows,{sides:12,steps:1,texture:40})
  node.position.set(x,y,z)
  return node
 }
 /// <summary>Place an eyelid, iris, pupil and tiny corneal highlight on a single blink pivot.</summary>
 function eye(head,side,x,y,z,r,iris='#844c26',yaw=.85,horizontal=false){
  const socket=joint(head,x*side,y,z)
  socket.rotation.y=side*yaw
  const lid=joint(socket)
  eyes.push(lid)
  oval(lid,0x211913,0,0,0,r*1.19,r*.89,r*.47)
  oval(lid,iris,0,0,r*.22,r*.91,r*.71,r*.38)
  oval(lid,0x100e0d,0,0,r*.41,r*(horizontal?.89:.57),r*(horizontal?.22:.62),r*.23)
  oval(lid,0xfffcf6,-.22*r,.28*r,.61*r,r*.15,r*.14,r*.076)
  return socket
 }
 /// <summary>Share geometry, keep mouth tracking in animal space, and upload one skeleton per draw.</summary>
 function finish(head,height,offset,pose,crownY=.3){
  const crown=joint(head,0,crownY,0)
  crown.scale.setScalar(rare?1:.00001)
  for(const i of [-1,0,1])tube(crown,0xffc553,[[i*.064,0,0,.052],[i*.093,i?.106:.146,0,0]],{sides:7,steps:1})
  const asset=cached||bake(surfaces,a.id)
  if(!cached)cache.set(a.id,asset)
  const mesh=new T.SkinnedMesh(asset.geo,rare?asset.rareCoat:asset.coat)
  mesh.bindMode=T.DetachedBindMode
  mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,height*.5,0),3.4)
  mesh.name=a.label
  root.add(mesh)
  const mouth=new T.Vector3()
  /// <summary>Switch only the triangle index buffer when a resident approaches the camera.</summary>
  root.userData.setDistant=far=>{mesh.geometry=far?distantGeometry(asset):asset.geo}
  root.userData.height=height
  root.userData.mouth=mouth
  /// <summary>Drive the same rig in the valley, a bicycle basket or a close-up interaction.</summary>
  root.userData.pose=(t,attention=0,stride=0,quiet=false,bite=0,dig=0)=>{
   const cue=pose(t,attention,stride,quiet,bite,dig)
   const blink=max(0,1-abs(t%3.73-1.76)/.108)
   for(const lid of eyes)lid.scale.y=1-.97*blink
   rig.updateMatrixWorld(true)
   mouth.fromArray(offset).applyMatrix4(head.matrixWorld)
   return quiet?'':cue||''
  }
  root.userData.pose(0,1)
  if(!cached){
   mesh.computeBoundingBox()
   const size=mesh.boundingBox.getSize(new T.Vector3())
   asset.span=max(size.x,size.z)
   asset.reach=mesh.boundingBox.max.z
  }
  root.userData.reach=asset.reach
  root.userData.span=asset.span
  return root
 }
 return {root,rig,joint,loft,tube,oval,eye,finish}
}
