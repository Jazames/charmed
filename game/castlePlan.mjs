// Each room faces its doorway along local +Z. Walking, props, signs and camera previews share this frame.
const half=Math.PI/2
export const entrance={x:0,z:4.33}
/// <summary>Convert a point on a room's floor to castle coordinates.</summary>
export function worldPoint(r,u,v){
 return {x:r.cx+u*r.c+v*r.s,z:r.cz+v*r.c-u*r.s}
}
/// <summary>Find a position relative to the center and door of one room.</summary>
export function localPoint(r,p){
 return {u:(p.x-r.cx)*r.c-(p.z-r.cz)*r.s,v:(p.z-r.cz)*r.c+(p.x-r.cx)*r.s}
}
/// <summary>Describe a cutaway room and the open spot at its main activity.</summary>
function room(id,name,icon,cx,cz,angle,u,v,paint,width=12){
 const r={id,name,icon,cx,cz,angle,width,paint,c:Math.round(Math.cos(angle)),s:Math.round(Math.sin(angle)),face:angle+Math.PI}
 // The two broad outer bedrooms open onto the ends of the back corridor.
 r.offset=id==='lodge'?4:id==='meadow'?-4:0
 return Object.assign(r,worldPoint(r,u,v),{door:worldPoint(r,r.offset,7)})
}
export const interiors=[
 room('ballroom','Ballroom','🎻',-10,0,half,0,2.8,'#7d3553'),
 room('book','Library','📖',10,0,-half,0,1,'#305865'),
 room('kitchen','Kitchen','🥪',-26,-12,half,0,2.3,'#367570'),
 room('dining','Dining room','🍽️',-26,-24,half,0,2,'#954643'),
 room('games','Game room','♟',-26,-36,half,0,1.4,'#265256'),
 room('bath','Baths','🛁',-26,-48,half,0,3.6,'#667e87'),
 room('sewing','Sewing','🧵',26,-12,-half,0,2.2,'#8d526c'),
 room('closet','Closet','👗',26,-24,-half,0,1,'#735674'),
 room('friends','Friends','🐾',26,-36,-half,0,1,'#9e603d'),
 room('sell','Market','🪙',26,-48,-half,0,1.6,'#3e576b'),
 room('lodge','Great lodge','🐘',-20,-61,0,0,1.6,'#97643e',16),
 room('bedroom','My bedroom','🌙',-6,-61,0,0,2.5,'#985273'),
 room('royal','Prince’s room','👑',6,-61,0,0,2.2,'#2a5069'),
 room('meadow','Meadow room','🌿',20,-61,0,0,1.4,'#467562',16)
]
export const courtyard={id:'garden',name:'Courtyard',icon:'🌳',x:0,z:-23,face:Math.PI}
export const rooms=[...interiors,courtyard,
 {id:'decor',name:'Garden',icon:'🌷',x:-7,z:-20,face:Math.PI},
 {id:'catch',name:'Play yard',icon:'🎾',x:7,z:-39,face:Math.PI},
 {id:'exit',name:'Ride out',icon:'🚲',x:0,z:7.55,face:0}]
export const places=Object.fromEntries(rooms.map(r=>[r.id,r]))
export const bedrooms=['bedroom','royal','meadow','lodge']
export const princeSpot=worldPoint(places.royal,1.75,1.85)
export const visitPrince={id:'spouse',...worldPoint(places.royal,.5,2.1),face:half}
export const portals=[{x:0,z:-12},{x:0,z:-48},{x:-13,z:-30},{x:13,z:-30}]
export const saunaDoor=-1.35,waterfall=-3.83
export const hotTub={u:-3.56,v:4.43,radius:1.61}
export const bathDoors=[{id:'sauna',u:saunaDoor},{id:'washroom',u:3}]
// Shared shoreline for the rain pool, including the narrower inlet below the falls.
export const poolEdge=[[-4.95,-6.12],[-2.76,-6.12],[-2.64,-4.68],[-1.49,-4.29],
 [.27,-3.96],[1.38,-3.17],[1.74,-1.78],[1.24,-.5],[.86,.73],[.67,1.85],
 [-.33,2.47],[-2.58,2.47],[-3.79,2.11],[-4.68,1.18],[-4.88,-.34],[-4.43,-2.11],[-4.87,-3.53]]
export const annexes=[
 {id:'sauna',icon:'♨️',name:'Sauna',...worldPoint(places.bath,-3,-9.5),door:worldPoint(places.bath,saunaDoor,-7),face:-half},
 {id:'washroom',icon:'🚽',name:'Toilet',...worldPoint(places.bath,3,-9.5),door:worldPoint(places.bath,3,-7),face:-half}]
/// <summary>Find the wing around an interaction, including the two annexes of the baths.</summary>
export function roomAt(p){
 return interiors.find(r=>{
  const {u,v}=localPoint(r,p)
  return Math.abs(u)<r.width/2&&v<=7&&v>=(r.id==='bath'?-13:-7)
 })
}
/// <summary>Test the basins and their walk-in steps, in the same frame as the stonework.</summary>
export function basin(p){
 const {u,v}=localPoint(places.bath,p)
 if(u< -5||u>5.1||v< -6.15||v>6.2)return
 let wet=false
 for(let i=0,j=poolEdge.length-1;i<poolEdge.length;j=i++){
  const [x,z]=poolEdge[i],[a,b]=poolEdge[j]
  if((z>v)!==(b>v)&&u<x+(v-z)*(a-x)/(b-z))wet=!wet
 }
 if(wet)return 'pool'
 if(Math.hypot(u-hotTub.u,v-hotTub.v)<hotTub.radius)return 'tub'
}
/// <summary>Change into swimwear in the sauna, as well as in both pools.</summary>
export function inSauna(p){
 const {u,v}=localPoint(places.bath,p)
 return u<0&&u>-6&&v<=-7&&v>=-13
}
/// <summary>Build a compact collision field at quarter-meter intervals with gaps for each portal.</summary>
const unit=4,stride=321,height=321
const walkable=new Uint8Array(stride*height)
const cell=(x,z)=>Math.round((z+70)*unit)*stride+Math.round((x+41)*unit)
/// <summary>Paint one rectangular patch, including the character's clearance.</summary>
function patch(x,z,w,d,open){
 const a=Math.round((x+41-w)*unit),b=Math.round((x+41+w)*unit)
 for(let j=Math.round((z+70-d)*unit);j<=Math.round((z+70+d)*unit);j++)walkable.fill(+open,j*stride+a,j*stride+b+1)
}
patch(0,0,2.5,7.6,true)
for(const z of [-9,-51])patch(0,z,18.5,2.5,true)
for(const x of [-16,16])patch(x,-30,2.5,21,true)
patch(0,-30,12.5,17.5,true)
for(const {x,z} of portals)patch(x,z,x?1:2.1,x?2.1:1,true)
// Beds, cabinets, tables and hearths. Dimensions include space for the rider to pass.
const obstacles={
 kitchen:[[0,-.2,2.58,1.47],[-4.9,0,.87,3],[4.9,0,.87,3]],
 dining:[[0,-1,3,2]],
 games:[[0,-.65,2.43,1.43],[-4,3,1,1],[4,3,1,1]],
 book:[[0,-5,1.95,1.18],[-3,-.65,1.18,1.48],[3,-.65,1.18,1.48]],
 sewing:[[0,-.3,3.1,1.48],[-4.55,-3,1.15,1.21],[4.6,-3,1.1,1.21]],
 closet:[[-4.6,0,1.14,4.8],[4.6,0,1.14,4.8]],
 friends:[[0,-1.7,2.3,1.54]],sell:[[0,-1,2.3,1.42]],
 bedroom:[[0,-.5,1.69,2.17]],royal:[[0,-1,1.69,2.17],[-4,-1,1,2]],
 bath:[[-3.9,-5.44,1.48,.56],[4.9,-2.8,.95,2.13]],
 ballroom:[[0,-5,3.24,1.15]]
}
for(const r of interiors){
 const paint=(u,v,w,d,open=false)=>{
  const {x,z}=worldPoint(r,u,v)
  patch(x,z,r.c?w:d,r.c?d:w,open)
 }
 const carpet=bedrooms.includes(r.id)
 paint(0,.6,r.width/2-(r.id==='book'?1.2:.65),5.88,true)
 paint(r.offset,7,carpet?1.68:1.9,1.05,true)
 for(const args of obstacles[r.id]||[])paint(...args)
 if(r.id==='bath')for(const u of [-3,3]){
  paint(u,-9.66,2.45,2.38,true)
  paint(u<0?saunaDoor:u,-6.36,.77,1.84,true)
  paint(u,-11.94,u<0?2.47:.74,.82,false)
 }
}
// Planted parterres, tree pits, water and agility structures leave the central cross clear.
export const plots=[[-8,-16.6,3.3,1.9],[8,-16.6,3.3,1.9],[-8,-43.4,3.3,1.9],[8,-43.4,3.3,1.9]]
export const trees=[[-10,-23],[10,-22],[-10,-36],[10,-35]]
for(const q of plots)patch(...q,false)
for(const [x,z] of trees)patch(x,z,.75,.75,false)
patch(-6,-37,2.82,2.6,false)
patch(6.2,-23,2.69,.8,false)
for(const x of [4.95,9.05])patch(x,-35.33,.39,1.74,false)
/// <summary>Determine whether a point is reachable on the marble, garden path or room floor.</summary>
export function onFloor(x,z){
 return Math.abs(x)<40&&z>=-69&&z<=7.7&&walkable[cell(x,z)]===1
}
/// <summary>Repair a legacy location and slide along the solid edges of the floor plan.</summary>
export function walkHall(p,dx,dz){
 if(!onFloor(p.x,p.z))Object.assign(p,entrance)
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12))
 for(let i=0;i<steps;i++){
  if(onFloor(p.x+dx/steps,p.z))p.x+=dx/steps
  if(onFloor(p.x,p.z+dz/steps))p.z+=dz/steps
 }
}
/// <summary>Older castles had a single corridor with different room positions.</summary>
export function restoreHall(s,p){
 if(s.castleVersion!==2||!onFloor(p.x,p.z))Object.assign(p,entrance,{face:Math.PI,yaw:0,pitch:0})
}
/// <summary>Check every traversed cell, including corners, before cutting across a room.</summary>
export function clearLine(a,b){
 const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)*9)
 for(let i=0;i<=n;i++){
  const t=i/(n||1),x=a.x+t*dx,z=a.z+t*dz
  if(!onFloor(x,z)||!onFloor(x+.14,z)||!onFloor(x-.14,z)||!onFloor(x,z+.14)||!onFloor(x,z-.14))return false
 }
 return true
}
const nodes=new Map(),steps=[1,-1,200,-200]
const index=(x,z)=>z*400+x*2
for(let z=-68;z<=7.5;z+=.5)for(let x=-39;x<=32;x+=.5){
 if(onFloor(x,z))nodes.set(index(x,z),{x,z,links:[]})
}
for(const [key,a] of nodes)for(const delta of steps){
 const b=nodes.get(key+delta)
 if(b&&clearLine(a,b))a.links.push(b)
}
// Keep anchors on the connected floor rather than in a furniture corner.
const reachable=new Set([nodes.get(index(0,0))])
for(const point of reachable)for(const link of point.links)reachable.add(link)
/// <summary>Connect positions near a wall to the nearest free aisle.</summary>
function anchor(p){
 const x=Math.round(p.x*2)/2,z=Math.round(p.z*2)/2
 let nearest,score=Infinity
 for(let j=-1;j<=1;j+=.5)for(let i=-1;i<=1;i+=.5){
  const a=nodes.get(index(x+i,z+j))
  if(!reachable.has(a))continue
  const d=(p.x-a.x)**2+(p.z-a.z)**2
  if(d>=score)continue
  let free=true
  for(let k=1;k<10;k++)if(!onFloor(p.x+(a.x-p.x)*k/10,p.z+(a.z-p.z)*k/10)){free=false;break}
  if(free){score=d;nearest=a}
 }
 return nearest
}
/// <summary>Only assign strolls to spots with a route back to the main aisle.</summary>
export function canVisit(point){return onFloor(point.x,point.z)&&!!anchor(point)}
let search=0
const queue=[]
/// <summary>Route a walker through the shortest set of connected aisles and smooth the turns.</summary>
export function hallRoute(p,to){
 // Guided visits approach both doors along the dry aisle between the pool and sinks.
 if(annexes.includes(to)){
  const {v}=localPoint(places.bath,p)
  if(roomAt(p)!==places.bath||v> -4.8&&!basin(p)){
   const aisle=[...(v>2.5||roomAt(p)!==places.bath?[[2.82,3.28]]:[]),[2.82,-4.96]]
   if(to.id==='sauna')aisle.push([saunaDoor,-5.09],[saunaDoor,-8.31])
   const route=[]
   let last=p
   for(const [x,z] of aisle){
    const step=worldPoint(places.bath,x,z),leg=floorRoute(last,step)
    if(!leg.length)return floorRoute(p,to)
    route.push(...leg);last=step
   }
   const end=floorRoute(last,to)
   if(end.length)return route.concat(end)
  }
 }
 return floorRoute(p,to)
}
/// <summary>Find the shortest clear path for one leg of the walk.</summary>
function floorRoute(p,to){
 if(clearLine(p,to))return [to]
 const start=anchor(p),end=anchor(to)
 if(!start||!end)return []
 search++
 queue.length=0;queue.push(start);start.visit=search;start.from=null
 for(let i=0;i<queue.length&&end.visit!==search;i++){
  const a=queue[i]
  for(const b of a.links)if(b.visit!==search){b.visit=search;b.from=a;queue.push(b)}
 }
 if(end.visit!==search)return []
 const path=[to]
 for(let a=end;a;a=a.from)path.push(a)
 const route=[]
 let last=p
 for(let i=path.length-1;i>=0;){
  while(i>0&&clearLine(last,path[i-1]))i--
  const next=path[i--]
  route.push(next===to?to:{x:next.x,z:next.z});last=next
 }
 return route
}
