import * as T from './vendor/three.module.js'
import {part,box,tube,group,rod,batchParts} from './art.mjs'
import {interiors,plots,trees,localPoint,bedrooms,bathDoors} from './castlePlan.mjs'
import {colors} from './rules.mjs'
export const oak='#a56543',wood='#633849',gold='#e6ae58',cream='#fff0cb',jade='#246964',wine='#973657',ink='#32324a'
export const sides=[-1,1],tau=2*Math.PI
const stone=['#e8d4b7','#eedab9','#e1c39d','#f7e6cd']
/// <summary>Draw a furnished room in local coordinates, with its door at the near end.</summary>
export function frame(parent,r){
 const root=group(parent,r.cx,0,r.cz)
 root.rotation.y=r.angle
 return root
}
/// <summary>Paint alternating stone, parquet, wool or lawn panels with inlaid borders and soft edges.</summary>
export function surface(parent,x,z,width,depth,style,base,accent,y=.003){
 const canvas=document.createElement('canvas')
 canvas.width=width>18?1024:512;canvas.height=depth>20?1024:512
 const ctx=canvas.getContext('2d'),w=width/2,d=depth/2
 ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(canvas.width/width,canvas.height/depth)
 let seed=79
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const rect=(c,x,z,a,b)=>{ctx.fillStyle=c;ctx.fillRect(x,z,a,b)}
 const line=(c,inset,weight)=>{ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.strokeRect(-w+inset,-d+inset,width-2*inset,depth-2*inset)}
 rect(base,-w,-d,width,depth)
 if(style==='plank'){
  for(let j=0;j<depth*2;j++)for(let i=-1;i<width/2;i++){
   const u=-w+2*i+(j%3)*.68,v=-d+j*.5
   rect(random()>.5?'#ffca8333':'#4b171422',u,v,1.99,.49)
   rect('#441d2f7a',u,v,1.99,.024);rect('#41162177',u,v,.024,.5)
   for(let n=0;n<7;n++)rect('#47182518',u+random(),v+random()*.5,random(),.018)
  }
 }else if(style==='slate'){
  // Shared jittered nodes keep irregular flagstones interlocked across the floor.
  const tiles=['#8c9793','#a4afa8','#879391','#969d92','#a7aba1']
  const cols=Math.ceil(width),rows=Math.ceil(depth*1.32)
  let previous
  for(let j=0;j<=rows;j++){
   const row=Array.from({length:cols+1},(_,i)=>[
    -w+i*width/cols+(i&&i<cols?.42*(random()-.5):0),
    -d+j*depth/rows+(j&&j<rows?.35*(random()-.5):0)])
   if(previous)for(let i=1;i<=cols;i++){
    ctx.beginPath();ctx.moveTo(...previous[i-1]);ctx.lineTo(...previous[i])
    ctx.lineTo(...row[i]);ctx.lineTo(...row[i-1]);ctx.closePath()
    ctx.fillStyle=tiles[Math.floor(random()*tiles.length)];ctx.fill()
    ctx.strokeStyle='#596964';ctx.lineWidth=.037;ctx.stroke()
   }
   previous=row
  }
  for(let i=0;i<8000;i++)rect(random()>.5?'#ffffff24':'#3138271c',random()*width-w,random()*depth-d,.018+random()*.055,.031)
 }else if(style==='grass'||style==='rug'){
  for(let n=0;n<width*depth*86;n++)rect(random()>.5?'#fffab330':'#2241281c',random()*width-w,random()*depth-d,.036,.04+random()*.135)
 }else{
  ctx.save()
  if(style==='diamond')ctx.rotate(Math.PI/4)
  const size=style==='mosaic'?.4:1
  for(let j=-d-w;j<d+w;j+=size)for(let i=-d-w;i<d+w;i+=size){
   if(Math.round((i+j)/size)%2===0)rect(accent,i,j,size,size)
   rect('#63392936',i,j,size,.018);rect('#63392936',i,j,.018,size)
   if(style==='diamond')rect('#c29759',i-.062,j-.062,.124,.124)
  }
  ctx.restore()
 }
 if(style!=='grass'&&style!=='slate'){
  line('#65394888',.125,.19);line('#fee6a3',.19,.054);line(accent,.33,.09)
  if(style==='rug'){
   line('#ffe19d',.45,.034)
   for(let i=0;i<Math.floor(width*2)-2;i++)for(const side of sides){
    ctx.save();ctx.translate(-w+.8+.5*i,side*(d-.34));ctx.rotate(Math.PI/4);rect('#ffe3a3',-.083,-.083,.166,.166);ctx.restore()
   }
   for(let i=0;i<12;i++){
    ctx.rotate(tau/12);ctx.fillStyle=accent;ctx.beginPath()
    ctx.ellipse(0,-d*.35,w*.038,d*.22,0,0,tau);ctx.fill()
   }
  }
  const shade=ctx.createRadialGradient(0,0,Math.min(w,d)*.58,0,0,Math.hypot(w,d))
  shade.addColorStop(0,'#32163200');shade.addColorStop(1,'#32163263')
  rect(shade,-w,-d,width,depth)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const tile=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshStandardMaterial({map,roughness:style==='diamond'?.37:.85}))
 tile.rotation.x=-Math.PI/2;tile.position.set(x,y,z);parent.add(tile)
}
/// <summary>Lay down a low contrast oval under the furniture or an animal.</summary>
export function shade(g,x,z,w,d){
 part(g,'#85614e',x,.022,z,w,.013,d,'tube')
}
/// <summary>Carve a round-headed arch, optionally filled with stained glass.</summary>
function arch(g,x,y,z,r,glass=false){
 if(glass){
  box(g,'#203c55',x,y/2,z,r,y/2,.08)
  part(g,'#22415d',x,y,z,r,r,.09)
  for(let j=-2;j<=2;j++){
   const u=j*r*.35,h=y+Math.sqrt(r*r-u*u)-.21
   box(g,j%2?'#8dd8d6':'#ffe5a5',x+u,h/2,z+.09,r*.15,h/2,.03)
  }
  for(const h of [1,1.8,y])box(g,wood,x,h,z+.13,r,.046,.046)
  part(g,wine,x,y,z+.19,.32,.32,.057)
  for(let j=0;j<8;j++){
   const a=j*tau/8
   part(g,cream,x+Math.sin(a)*.245,y+Math.cos(a)*.245,z+.235,.066,.14,.035,'rock',-a)
  }
 }
 for(let j=0;j<17;j++){
  const a=Math.PI*(j+.5)/17
  box(g,j===8?gold:stone[j%4],x+r*Math.cos(a),y+r*Math.sin(a),z+.17,j===8?.25:.17,r*.095,.21).rotation.z=a
 }
 for(const side of sides){
  tube(g,cream,x+r*side,y/2,z+.16,.165,y/2,.172)
  for(const h of [.14,.42,y-.18,y])tube(g,gold,x+r*side,h,z+.16,.24,.083,.24)
 }
}
/// <summary>Make a weighted reading lamp with a flared silk shade.</summary>
export function lamp(g,x,y,z,scale=1){
 const post=group(g,x,y,z);post.scale.setScalar(scale)
 tube(post,wood,0,.05,0,.29,.05,.29)
 tube(post,gold,0,.52,0,.048,.5,.048)
 part(post,'#fffcd7',0,.92,0,.18)
 part(post,'#ffde90',0,1.18,0,.392,.32,.392,'skirt')
 for(const h of [.87,1.49])tube(post,gold,0,h,0,h<1?.4:.2,.026,h<1?.4:.2)
 part(post,gold,0,1.57,0,.079)
}
/// <summary>Plant layered leaves in a glazed pot.</summary>
export function plant(g,x,z,size=1,y=.03){
 const pot=group(g,x,y,z);pot.scale.setScalar(size)
 part(pot,'#bd6140',0,.38,0,.47,.38,.47,'skirt').rotation.z=Math.PI
 tube(pot,cream,0,.72,0,.5,.072,.5)
 for(let i=0;i<8;i++){
  const leaf=group(pot);leaf.rotation.y=tau*i/8
  part(leaf,i%2?'#377955':'#689f56',0,1.01,.31,.165,.56+i%3*.093,.13).rotation.x=.51+i%3*.21
 }
}
/// <summary>Fade a partition over half a second without tinting meshes sharing its materials.</summary>
export function fadeWall(wall,solid,dt){
 const data=wall.userData,target=Number(solid)
 const before=data.cover??target
 if(before===target){wall.visible=solid;data.cover=target;return}
 const cover=data.cover=before+Math.sign(target-before)*Math.min(Math.abs(target-before),dt*2.1)
 wall.visible=cover>0
 if(!data.layers){
  const layers=data.layers=[],copies=new Map()
  wall.traverse(node=>{
   if(!node.isMesh||Array.isArray(node.material))return
   const source=node.material
   if(!copies.has(source)){
    const tint=source.clone()
    tint.transparent=true;tint.depthWrite=false
    copies.set(source,tint)
   }
   layers.push({node,source,tint:copies.get(source)})
  })
 }
 for(const {node,source,tint} of data.layers){
  node.material=cover===1?source:tint
  tint.opacity=source.opacity*cover
 }
}
/// <summary>Make one independent cutaway wall so the camera can see the room from any side.</summary>
function wall(parent,r,side,panels,doors){
 const front=side===2,back=side===0,edge=!back&&!front
 // Each cutaway owns the inner half of a partition. Stop side panels short of the end caps.
 const inset=.13
 const base=group(parent,edge?(side===1?-1:1)*(r.width/2-inset):0,0,edge?0:back?inset-7:7-inset)
 base.rotation.y=side*Math.PI/2
 const length=edge?13.48:r.width-.012,library=r.id==='book',bath=r.id==='bath'
 const h=library?7.65:bedrooms.includes(r.id)?4.65:5.1
 const gap=front?2.15:0,mid=-r.offset
 const [sauna,toilet]=bathDoors
 const spans=back&&bath?[[-5.994,sauna.u-1.01],[sauna.u+1.01,toilet.u-1.01],[toilet.u+1.01,5.994]]:gap?[[-length/2,mid-gap],[mid+gap,length/2]]:[[-length/2,length/2]]
 const sill=group(parent,base.position.x,0,base.position.z)
 sill.rotation.y=base.rotation.y
 sill.name='Doorway plinth'
 for(const [start,end] of spans){
  const x=(start+end)/2,w=(end-start)/2
  box(sill,bath?'#677777':wood,x,.102,0,w,.102,.153)
  box(sill,bath?'#a1aeaa':gold,x,.201,0,w,.014,.158)
  box(base,r.paint,x,h/2,0,w,h/2,.124)
  if(bath){
   // Stagger the joints and vary the exposed face, thickness and tilt of each fieldstone.
   for(let j=0;j<9;j++){
    for(let u=start;u<end-.01;){
     const n=Math.sin(u*9.79+j*47.2)
     const width=Math.min(end-u,u===start&&j%2?.57:1.20+.365*n)
     const hue=['#697879','#819191','#9ea9a2','#8b897f','#768887'][Math.floor((n+1)*2.49)]
     const rock=part(base,hue,u+width/2,.281+j*.565,.119,width*.597,.384+.036*n,.166+.044*n,'rock',.064*n)
     rock.rotation.y=n*.089
     u+=width
    }
   }
   continue
  }else if(!library){
   box(base,wood,x,.5,.128,w,.495,.04)
   for(let i=start+.47;i<end;i+=.84)box(base,oak,i,.52,.19,.34,.362,.04)
  }
  // Return the mouldings into the adjacent wall without two coincident top faces.
  for(const y of [.126,.98,h-.27,h-.08])box(base,y===h-.08?wood:gold,x,y,.18,edge?w-.148:w,.069,.098)
 }
 if(front){
  const top=bedrooms.includes(r.id)?2.49:2.95
  arch(base,mid,top,0,2.14)
  if(bedrooms.includes(r.id)){
   const leaves=[]
   for(const sign of sides){
    const panel=group(parent,r.offset-sign*2.05,0,6.95)
    const door=group(panel,sign*1.025,0,0)
    box(door,wood,0,1.37,0,1.02,1.37,.1)
    for(const face of sides){
     box(door,r.paint,0,1.42,face*.111,.91,1.27,.032)
     for(const y of [.35,2.42])box(door,gold,0,y,face*.17,.92,.048,.039)
     for(const j of sides)box(door,gold,j*.8,1.4,face*.17,.035,1,.039)
     part(door,gold,0,1.55,face*.18,.32,.46,.06,'rock')
     part(door,cream,sign*.72,1.19,face*.25,.096)
    }
    batchParts(panel);leaves.push({sign,panel})
   }
   doors.push({r,leaves,open:0})
  }
 }else if(!library&&!bath){
  const windows=edge?[-3.9,3.9]:[-r.width*.29,r.width*.29]
  for(const u of windows)arch(base,u,3.28,.23,1.094,true)
 }
 // Keep door leaves out of the static batch.
 batchParts(base);batchParts(sill)
 panels.push({base,r,side})
 return base
}
/// <summary>Build textiles, doors and sight lines independently of the movable residents.</summary>
export function architecture(root){
 const panels=[],doors=[],shells=[],boundaries=[]
 const frustum=new T.Frustum(),projection=new T.Matrix4()
 for(const r of interiors){
  const g=frame(root,r)
  const lawn=r.id==='meadow',tile=['closet','ballroom','kitchen'].includes(r.id),bath=r.id==='bath'
  const floor=lawn?['grass','#80ad55','#9bc369']:tile?['diamond','#fff1db',r.id==='closet'?'#eadad5':'#e4c591']:
   bath?['slate','#838e8a','#a7aca1']:['plank',r.id==='book'?'#ad6643':'#c78a58',gold]
  surface(g,0,0,r.width,14,...floor)
  const walls=[0,1,2,3].map(side=>wall(g,r,side,panels,doors))
  const bounds=new T.Box3().setFromCenterAndSize(
   new T.Vector3(r.cx,3.85,r.cz),new T.Vector3(r.c?r.width+1:bath?27:15,8.3,r.c?15:r.width+1))
  shells.push({g,r,walls,bounds})
 }
 // Open-air cloister around the quadrangle.
 const halls=group(root)
 // Grass and the approach road continue beyond the cutaway walls.
 box(halls,'#77a565',0,-.44,-30,88,.235,91)
 box(halls,'#c3a48a',0,-.204,18,2.48,.04,10)
 for(const sign of sides){
  for(let i=0;i<9;i++)part(halls,i%2?'#46775a':'#598849',sign*3.42,.21,8.9+1.38*i,.79,.64,.962,'rock')
 }
 for(let i=0;i<32;i++)part(halls,i%2?'#568952':'#679b57',-29+i*1.88,.12,-69.23,1.28,1.01,1.19,'rock')
 for(const [x,z,w,d] of [[0,-9,38,6],[0,-51,38,6],[0,1,6,14],[-16,-30,6,36],[16,-30,6,36]]){
  surface(halls,x,z,w,d,'diamond','#f8e1bb','#f2d3a3')
  const along=w>d
  for(const [offset,c] of [[1.74,wood],[1.63,gold],[1.55,wine],[1.32,'#e59476'],[1.275,'#ac3755']]){
   box(halls,c,x,.011+(1.74-offset)*.016,z,along?w/2:offset,.007,along?offset:d/2)
  }
 }
 for(const sign of sides){
  for(const z of [-51,-9])for(const x of [0,sign*16]){
   if(x===0&&sign===1)continue
   tube(halls,gold,x,.035,z,1.69,.013,1.69)
   tube(halls,jade,x,.05,z,1.54,.012,1.54)
   for(let i=0;i<8;i++)box(halls,i%2?cream:gold,x,.068+i*.001,z,.1,.004,i%2?1.09:1.34).rotation.y=i*tau/16
  }
  for(const along of [true,false]){
   const span=along?13.28:17.72,edge=along?18:13
   const wall=group(root,along?0:sign*edge,0,-30+(along?sign*edge:0))
   if(!along)wall.rotation.y=Math.PI/2
   const base=group(halls,wall.position.x,0,wall.position.z)
   base.rotation.y=wall.rotation.y
   wall.name='Courtyard wall'
   boundaries.push({wall,along})
   // The plinth stays visible even when the camera cuts away a wall.
   for(const k of sides){
    const n=along?4:6,w=(span-2.5)/n
    box(base,stone[2],k*(span+2.5)/2,.102,0,(span-2.5)/2,.102,.231)
    for(let j=0;j<n;j++){
     const u=k*(2.5+w*(j+.5))
     box(wall,stone[(j+2)%4],u,1.908,0,w/2,1.712,.162)
     box(wall,stone[2],u,3.654,0,w/2,.106,.249)
     box(wall,wood,u,3.812,0,w/2,.094,.28)
     box(wall,stone[3],k*(2.5+j*w),1.993,0,.16,1.784,.274)
     for(const face of sides){
      box(wall,oak,u,1.975,face*.179,.734,1.176,.031)
      box(wall,'#387080',u,2.124,face*.216,.594,.885,.018)
      box(wall,gold,u,2.117,face*.241,.036,.906,.024)
      box(wall,cream,u,2.294,face*.241,.598,.035,.024)
      box(wall,stone[1],u,1.136,face*.243,.782,.087,.128)
     }
    }
    for(const y of [.45,3.5])box(wall,gold,k*(span+2.5)/2,y,0,(span-2.5)/2,.048,.211)
   }
   arch(wall,0,2.55,-.17,2.505)
   batchParts(wall)
  }
 }
 for(const side of sides){
  box(halls,wood,side*2.6,.28,7.6,.44,.28,.42)
  tube(halls,cream,side*2.6,1.34,7.6,.28,1.21,.28)
  part(halls,gold,side*2.6,2.62,7.6,.384)
  plant(halls,side*1.94,5.93,.66)
 }
 batchParts(halls)
 /// <summary>Cut away only the wall between the lens and the rider. Nearby residents also open doors.</summary>
 function frameRooms(camera,p,members,dt){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const {g,bounds} of shells)g.visible=frustum.intersectsBox(bounds)
  for(const {wall,along} of boundaries){
   const axis=along?'z':'x',at=wall.position[axis]
   fadeWall(wall,(p[axis]-at)*(camera.position[axis]-at)>0,dt)
  }
  for(const {base,r,side} of panels){
   if(!base.parent.visible)continue
   const lens=localPoint(r,camera.position),pos=localPoint(r,p)
   const extent=side%2?r.width/2:7
   const sideOf=q=>[ -q.v,-q.u,q.v,q.u ][side]-extent
   fadeWall(base,sideOf(lens)*sideOf(pos)>=0,dt)
  }
  for(const door of doors){
   const at=q=>Math.hypot(q.x-door.r.door.x,q.z-door.r.door.z)<3.55
   const near=at(p)||members.some(at)
   door.open+=((near?1:0)-door.open)*Math.min(1,dt*10)
   for(const {panel,sign} of door.leaves)panel.rotation.y=sign*door.open*1.53
  }
 }
 return {shells,frameRooms}
}
/// <summary>Build one colored mesh per flower bed so distant blossoms are culled as a group.</summary>
export function roseBorder(parent,x,z){
 const positions=[],colors=[],indices=[],tint=new T.Color()
 const greens=['#245c3d','#317247','#518d46','#75a549']
 const petals=[['#9b163e','#e12853','#ff7792'],['#b63247','#fa6658','#ffc496'],['#952452','#e5508d','#ffafbc']]
 /// <summary>Append a tinted point in bed coordinates.</summary>
 function vertex(u,y,v,c){
  positions.push(u,y,v)
  tint.set(c)
  colors.push(tint.r,tint.g,tint.b)
  return positions.length/3-1
 }
 /// <summary>Fold two halves around a central vein, tapering from stem to tip.</summary>
 function leaf(u,y,v,a,w,length,rise,c,light){
  const dx=Math.cos(a),dz=Math.sin(a)
  const tip=vertex(u+dx*length,y+rise,v+dz*length,light)
  const base=vertex(u,y,v,c)
  const left=vertex(u+dx*length*.48-dz*w,y+rise*.68+.04,v+dz*length*.48+dx*w,c)
  const right=vertex(u+dx*length*.48+dz*w,y+rise*.68,v+dz*length*.48-dx*w,light)
  indices.push(base,left,tip,base,tip,right)
 }
 /// <summary>Arrange overlapping, cupped petals around a tightly rolled center.</summary>
 function rose(u,y,v,angle,palette){
  for(let layer=0;layer<3;layer++){
   const count=6-layer,r=.189-layer*.054
   for(let i=0;i<count;i++){
    const a=angle+layer*.78+i*tau/count,dx=Math.cos(a),dz=Math.sin(a)
    const h=y+layer*.043
    const root=vertex(u,h-.062,v,palette[0])
    const left=vertex(u+r*(.62*dx-.64*dz),h+.051,v+r*(.62*dz+.64*dx),palette[1])
    const right=vertex(u+r*(.62*dx+.64*dz),h+.041,v+r*(.62*dz-.64*dx),palette[1])
    const tip=vertex(u+r*dx,h+.083,v+r*dz,palette[2])
    const curl=vertex(u+r*.54*dx,h+.078,v+r*.54*dz,palette[0])
    indices.push(root,left,curl,curl,left,tip,curl,tip,right,root,curl,right)
   }
  }
 }
 /// <summary>Spread six pale petals beneath a flared, orange-edged trumpet and upright blades.</summary>
 function daffodil(u,v,seed){
  const y=.824+.078*Math.sin(seed*3),c=seed%3?'#ffe060':'#fff6dc'
  for(let i=0;i<4;i++)leaf(u,.446,v,seed+i*1.55,.036,.163,.27+.067*Math.sin(i+seed),greens[1],greens[3])
  leaf(u,.443,v,seed,.019,.029,y-.443,greens[2],greens[1])
  const base=vertex(u,y,v,'#da6c10')
  const lip=[]
  for(let i=0;i<6;i++){
   const a=seed+tau*i/6
   leaf(u,y,v,a,.064,.16,.038,'#ffbf2b',c)
   lip.push(vertex(u+.065*Math.cos(a),y+.126,v+.065*Math.sin(a),i%2?'#ffb41c':'#ff910b'))
  }
  for(let i=0;i<6;i++)indices.push(base,lip[i],lip[(i+1)%6])
 }
 for(let shrub=-1;shrub<=1;shrub++){
  const cx=shrub*1.715,cz=.126*Math.sin(x+shrub)
  for(let i=0;i<9;i++){
   const a=i*2.4+shrub+x,r=i===0?0:.564+.14*Math.sin(i*1.15)
   const u=cx+r*Math.cos(a),v=cz+r*Math.sin(a),y=1.619-.56*r+.092*Math.cos(i*4)
   for(let j=0;j<3;j++){
    const h=.484+(y-.58)*j/3
    leaf(cx+(u-cx)*j/3,h,cz+(v-cz)*j/3,a,.047,r/3+.01,(y-.48)/3,'#415936',greens[0])
   }
   for(let j=0;j<13;j++){
    const h=y-.106-j*.047
    leaf(u,h,v,j*2.4+a,.125,.306+.069*Math.sin(j*1.3),.112,greens[j%2],greens[1+(i+j)%3])
   }
   rose(u,y,v,a,petals[(shrub+1+(z< -30?1:0))%3])
  }
 }
 for(const side of sides){
  for(let i=-6;i<=6;i++)daffodil(i*.427,side*(1.084+.113*Math.sin(i*2.4)),i+9+side)
  for(let j=-1;j<=1;j++)daffodil(side*2.62,j*.49,j+7)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 const flowers=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 flowers.position.set(x,0,z)
 flowers.name='Roses and daffodils'
 parent.add(flowers)
 return flowers
}
/// <summary>Fill the sunny court with flower beds, orchard trees, grazing hay, a pond and low play obstacles.</summary>
export function courtyard(root){
 const g=group(root)
 surface(g,0,-30,26,36,'grass','#8db951','#ced986')
 for(const [x,z,w,d] of [[0,-30,1.73,18],[0,-30,13,1.73]]){
  box(g,'#efd290',x,.022,z,w,.009,d)
 }
 tube(g,'#e9b676',0,.037,-30,3.61,.012,3.61)
 tube(g,'#fff0c2',0,.054,-30,3.33,.012,3.33)
 for(let k=0;k<12;k++){
  const a=k*tau/12
  part(g,k%2?jade:gold,Math.cos(a)*1.88,.078,-30+Math.sin(a)*1.88,1,.023,.29,'rock').rotation.y=-a
 }
 for(const [x,z,w,d] of plots){
  box(g,stone[2],x,.22,z,w-.22,.21,d-.19)
  box(g,'#75442c',x,.431,z,w-.41,.03,d-.38)
  roseBorder(g,x,z)
 }
 for(const [x,z] of trees){
  tube(g,oak,x,1.33,z,.32,1.35,.32)
  for(let i=0;i<8;i++){
   const a=tau*i/8,u=x+1.41*Math.sin(a),v=z+1.41*Math.cos(a)
   rod(g,wood,.11,[x,1.24,z],[u,2.65,v])
   part(g,i%2?'#729c36':'#80ab42',u,3.18+.35*Math.sin(i*8),v,1.13,1,1.23,'rock')
   part(g,'#e95130',u,2.32,v,.153)
  }
  part(g,'#99bf4e',x,4,z,1.84,1.49,1.84,'rock')
 }
 for(const [radius,c] of [[2.95,stone[2]],[2.72,'#428d90'],[2.54,'#59bfba']])tube(g,c,-6,.14-radius*.03,-37,radius,.065,radius*.91)
 for(let j=0;j<12;j++){
  const a=j*tau/12
  part(g,'#88947f',-6+2.73*Math.cos(a),.19,-37+2.47*Math.sin(a),.55,.27,.466,'rock')
 }
 for(let j=0;j<3;j++){
  const x=4.6+j*1.61
  box(g,'#e2b44d',x,.386,-23,.73,.367,.53)
  for(const u of [-.46,.46])box(g,'#af6733',x+u,.388,-23,.054,.38,.548)
 }
 for(const side of sides){
  for(let j=0;j<3;j++){
   const z=-36.6+j*1.28
   tube(g,j%2?jade:wine,7+side*2.05,.56,z,.106,.56,.106)
   part(g,gold,7+side*2.05,1.16,z,.185)
  }
 }
 for(let j=0;j<3;j++)part(g,colors[j],7+j*.56,.28,-40.33,.275)
 batchParts(g)
 return g
}
