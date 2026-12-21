import * as T from '../vendor/three.module.js'

const surfaces=new Map()
const edges=[]
for(let i=0;i<8;i++)for(let axis=0;axis<3;axis++)if(!(i&(1<<axis)))edges.push([i,i|(1<<axis)])
/// <summary>Bake a smooth union once per distinct set of contours. The skeleton still animates each bone independently.</summary>
export function sculpt(nodes){
 const key=nodes.map(([n,c])=>[...n.position,...n.scale,...n.quaternion,c.getHex()].join(',')).join('/')
 if(surfaces.has(key))return surfaces.get(key)
 const bounds=new T.Box3()
 const unit=new T.Box3(new T.Vector3(-1,-1,-1),new T.Vector3(1,1,1))
 const volumes=nodes.map(([node,color])=>{
  node.updateMatrix()
  const box=unit.clone().applyMatrix4(node.matrix)
  bounds.union(box)
  const {x,y,z}=node.scale
  return {box,color,inv:node.matrix.clone().invert().elements,radius:Math.min(x,y,z)}
 })
 const size=bounds.getSize(new T.Vector3())
 const step=Math.max(.013,Math.max(size.x,size.y,size.z)/32)
 const soft=Math.min(.071,step*2.37),origin=bounds.min.addScalar(-soft-2*step)
 const [nx,ny,nz]=size.toArray().map(d=>Math.ceil((d+2*soft)/step)+6)
 const length=nx*ny*nz,delta=[1,nx,nx*ny]
 const field=new Float32Array(length).fill(100),tones=new Float32Array(length*3)
 // Limit each brush to its own padded box rather than sampling every shape at every voxel.
 for(const {box,color,inv:m,radius} of volumes){
  const pad=Math.min(soft,radius*.95)
  const [x0,y0,z0]=box.min.sub(origin).addScalar(-soft-step).divideScalar(step).floor().toArray()
  const [x1,y1,z1]=box.max.sub(origin).addScalar(soft+step).divideScalar(step).ceil().toArray()
  for(let k=z0;k<=z1;k++)for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const x=origin.x+i*step,y=origin.y+j*step,z=origin.z+k*step
   const u=x*m[0]+y*m[4]+z*m[8]+m[12],v=x*m[1]+y*m[5]+z*m[9]+m[13],w=x*m[2]+y*m[6]+z*m[10]+m[14]
   const d=(Math.sqrt(u*u+v*v+w*w)-1)*radius,n=i+j*nx+k*nx*ny
   const mix=Math.max(0,Math.min(1,.5+.5*(field[n]-d)/pad))
   if(!mix)continue
   field[n]+=(d-field[n])*mix-pad*mix*(1-mix)
   const q=n*3
   tones[q]+=(color.r-tones[q])*mix
   tones[q+1]+=(color.g-tones[q+1])*mix
   tones[q+2]+=(color.b-tones[q+2])*mix
  }
 }
 // Surface nets place one vertex at the average of the zero crossings of each boundary cell.
 const points=[],colors=[],triangles=[],grid=new Uint32Array(length)
 const corners=Array.from({length:8},(_,i)=>(i&1)+(i>>1&1)*nx+(i>>2)*nx*ny)
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const n=i+j*nx+k*nx*ny
  let mask=0
  for(let h=0;h<8;h++)if(field[n+corners[h]]<0)mask|=1<<h
  if(!mask||mask===255)continue
  let x=0,y=0,z=0,r=0,g=0,b=0,count=0
  for(const [a,h] of edges){
   if(((mask>>a)^(mask>>h))%2===0)continue
   const n0=n+corners[a],n1=n+corners[h],t=field[n0]/(field[n0]-field[n1])
   x+=(a&1)*(1-t)+(h&1)*t
   y+=(a>>1&1)*(1-t)+(h>>1&1)*t
   z+=(a>>2)*(1-t)+(h>>2)*t
   r+=tones[3*n0]*(1-t)+tones[3*n1]*t
   g+=tones[3*n0+1]*(1-t)+tones[3*n1+1]*t
   b+=tones[3*n0+2]*(1-t)+tones[3*n1+2]*t
   count++
  }
  const index=points.length/3
  grid[n]=index
  points.push(origin.x+(i+x/count)*step,origin.y+(j+y/count)*step,origin.z+(k+z/count)*step)
  colors.push(r/count,g/count,b/count)
  for(let axis=0;axis<3;axis++){
   if((field[n]<0)===(field[n+delta[axis]]<0))continue
   const u=delta[(axis+1)%3],v=delta[(axis+2)%3],a=grid[n-u],b=grid[n-u-v],c=grid[n-v]
   if(field[n]<0)triangles.push(index,a,b,index,b,c)
   else triangles.push(index,c,b,index,b,a)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(triangles)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 surfaces.set(key,geo)
 return geo
}
