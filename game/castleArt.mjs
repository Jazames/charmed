import * as T from './vendor/three.module.js'
import {part,box,tube,group,rod,batchParts} from './art.mjs'
import {interiors,plots,trees,localPoint,bedrooms} from './castlePlan.mjs'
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
 if(style!=='grass'){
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
/// <summary>Make one independent cutaway wall so the camera can see the room from any side.</summary>
function wall(parent,r,side,panels,doors){
 const front=side===2,back=side===0,edge=!back&&!front
 const base=group(parent,edge?(side===1?-1:1)*r.width/2:0,0,edge?0:back?-7:7)
 base.rotation.y=side*Math.PI/2
 const length=edge?14:r.width,library=r.id==='book',bath=r.id==='bath'
 const h=library?7.65:bedrooms.includes(r.id)?4.65:5.1
 const gap=front?2.15:0,mid=-r.offset
 const spans=back&&bath?[[-6,-4.28],[-1.72,1.72],[4.28,6]]:gap?[[-length/2,mid-gap],[mid+gap,length/2]]:[[-length/2,length/2]]
 for(const [start,end] of spans){
  const x=(start+end)/2,w=(end-start)/2
  box(base,r.paint,x,h/2,0,w,h/2,.124)
  if(bath){
   for(let j=0;j<8;j++){
    for(let i=start;i<end;i+=1.4){
     const bw=Math.min(1.4,end-i)/2
     box(base,['#90a5a8','#b7c7c8','#869da6','#b2bab4'][(j+Math.floor(i+7))%4],i+bw,.32+j*.64,.129,bw-.016,.305,.032)
    }
   }
  }else if(!library){
   box(base,wood,x,.5,.128,w,.495,.04)
   for(let i=start+.47;i<end;i+=.84)box(base,oak,i,.52,.19,.34,.362,.04)
  }
  for(const y of [.126,.98,h-.27,h-.08])box(base,y===h-.08?wood:gold,x,y,.18,w,.069,.098)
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
 batchParts(base)
 panels.push({base,r,side})
 return base
}
/// <summary>Build textiles, doors and sight lines independently of the movable residents.</summary>
export function architecture(root){
 const panels=[],doors=[],shells=[]
 const frustum=new T.Frustum(),projection=new T.Matrix4()
 for(const r of interiors){
  const g=frame(root,r)
  const lawn=r.id==='meadow',tile=['closet','ballroom','kitchen'].includes(r.id),bath=r.id==='bath'
  const floor=lawn?['grass','#80ad55','#9bc369']:tile?['diamond','#fff1db',r.id==='closet'?'#eadad5':'#e4c591']:
   bath?['mosaic','#969fa5','#a8b8ba']:['plank',r.id==='book'?'#ad6643':'#c78a58',gold]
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
  for(const x of [-1,1]){
   const column=group(halls,x*2.8,0,-30+sign*18)
   for(const y of [.28,.66])tube(column,gold,0,y,0,.353,.105,.353)
   tube(column,cream,0,.96,0,.258,.96,.258)
   part(column,gold,0,2,0,.34)
  }
  for(const along of [true,false]){
   const length=along?13:18,edge=along?18:13
   const rail=group(halls,along?0:sign*edge,0,-30+(along?sign*edge:0))
   if(!along)rail.rotation.y=Math.PI/2
   for(const k of sides){
    const width=length-2.5
    for(const [y,h,c] of [[.24,.23,cream],[.94,.07,gold]])box(rail,c,k*(2.5+width*.5),y,0,width*.5,h,.178)
    for(let j=0;j<=Math.floor(width/.69);j++)tube(rail,cream,k*(2.5+j*.69),.6,0,.077,.4,.077)
    for(const u of [2.52,length-.26]){
     box(rail,stone[2],k*u,.6,0,.28,.6,.28)
     part(rail,cream,k*u,1.4,0,.274)
    }
   }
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
  for(const {base,r,side} of panels){
   if(!base.parent.visible)continue
   const lens=localPoint(r,camera.position),pos=localPoint(r,p)
   const extent=side%2?r.width/2:7
   const sideOf=q=>[ -q.v,-q.u,q.v,q.u ][side]-extent
   base.visible=sideOf(lens)*sideOf(pos)>=0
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
  for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++){
   const u=x+i*.53+.064*Math.sin(j),v=z+j*.52,a=Math.sin(9*i+11*j+z)
   part(g,j%2?'#59873b':'#4c7430',u,.58,v,.345,.18,.314,'rock')
   part(g,colors[(i+5+Math.abs(j)*2)%12],u,.808+.133*a,v,.17,.168,.17,'rock')
   part(g,cream,u,.96+.133*a,v,.064,.056,.063,'rock')
  }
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
