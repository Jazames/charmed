import {places,worldPoint,canVisit,basin,hallRoute,walkHall,clearLine} from './castlePlan.mjs'

// Heights in castle units, relative to the two-unit rider. A standing rabbit no longer rivals a bison.
const heights=[.54,.43,.59,.39,.55,2.44,1.13,1.98,.24,.68,.67,.69,.56,.55,1.02,.78,2.68,.68,.21,.52,
 1.05,2.14,.64,1.33,.55,.23,1.78,.79,1.31,.23,.89,.62,2.27,.34,1.36,.53,1.61,.74,.63,2.54,
 3.45,2.32,2.02,1.62,1.49,.62,.34,2.16,.42,.34]
/// <summary>Preserve proportions across the two model sets, including long tails and large horns.</summary>
export function residentScale(id,model){
 return model.userData.fit(heights[id]??1,4.66)
}
/// <summary>Keep the princess within reach of large companions without standing under their heads.</summary>
export function pickupReach(id){
 return Math.max(1.55,Math.min(3.12,.9+heights[id]*.75))
}
const profiles=[
 ['perch','book',[1,2,13]],['perch','garden',[12,27,29,49]],
 ['burrow','garden',[0,3,33]],['burrow','friends',[4,15,17,38,45]],
 ['pillow','bedroom',[35,37]],['pillow','games',[14]],['pillow','sewing',[34]],
 ['reed','water',[8,9,10,11,22,24,25,28,31,48]],['reed','meadow',[20,26,30]],
 ['sand','meadow',[18,19,46]],['grass','garden',[6,32,36,39]],['grass','meadow',[23]],
 ['straw','garden',[5,7,16,40,41,42]],['straw','lodge',[21,43,44,47]]
]
const species=new Map()
for(const [rest,area,ids] of profiles)for(const id of ids)species.set(id,{rest,area})
/// <summary>Resolve a resident's favorite wing and sleeping surface by species, never by adoption order.</summary>
export const profile=id=>species.get(id)
export const berths=[]
/// <summary>Place the actual sleeping spots used by the room models and by the pet navigation.</summary>
function berth(room,type,u,v,y=.07){
 berths.push({room,type,u,v,y,...worldPoint(places[room],u,v)})
}
for(const side of [-1,1]){
 for(const v of [-3.8,-1.8,.2])berth('bedroom','perch',side*4.76,v,2.34)
 for(const v of [2.2,4.3])berth('bedroom','burrow',side*4.4,v)
 for(const u of [1.3,3.5])berth('bedroom','pillow',side*u,-4.7)
 for(const v of [-3.6,.3,4.3])berth('lodge','straw',side>0&&v>3?0:side*4.56,v,.13)
 for(const v of [-3.7,-.25,3.5])berth('meadow','reed',side<0&&v>3?-6.2:side*5.47,v)
 for(const v of [-3.95,0])berth('meadow','grass',side*2.16,v)
 berth('meadow','sand',side<0?-1.45:2.7,4)
}
export const bowls=[-1,1].flatMap(side=>[-3.7,.1,3.9].map(v=>({
 ...worldPoint(places.dining,side*3.92,v),u:side*4.94,v,face:places.dining.angle+side*Math.PI/2
})))
const flyers=new Set([1,2,9,12,13,26,27,28,31])
/// <summary>Allow winged species to walk short hops. Penguins always stay on foot.</summary>
export function takesFlight(id,length){return length>2.45&&flyers.has(id)}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
/// <summary>Find clear idle spots inside a preferred room without blocking any of the entrances.</summary>
function roam(area,seed,peers,large){
 const room=places[area]
 for(let k=0;k<48;k++){
  const f=seed+k*37.49
  const u=Math.sin(f*3.88),v=Math.cos(f*5.49)
  const point=area==='garden'?{x:u*10.65,z:-30+v*12.7}:
   area==='water'?{x:-6+Math.cos(f)*3.52,z:-37+Math.sin(f)*3.6}:
   worldPoint(room,u*(room.width/2-1.68),v*4.49)
  if(!canVisit(point)||basin(point))continue
  if(peers.some(b=>{
   const clearance=large&&b.large?3.24:large||b.large?1.98:1.05
   return distance(b,point)<clearance||b.target&&distance(b.target,point)<clearance
  }))continue
  return point
 }
 return {x:room?.x??-6,z:room?.z??-33.8}
}
/// <summary>Start new residents in their favorite wing. Reuse live routes across menus, wardrobe changes and pickups.</summary>
export function beds(pets,previous=[],carry,resting){
 const byPet=new Map(previous.map(b=>[b.q,b]))
 const residents=[]
 pets.forEach((q,i)=>{
  if(q.away||i===carry||i===resting?.i)return
  const existing=byPet.get(q)
  if(existing){existing.i=i;residents.push(existing);return}
  const {area,rest}=profile(q.id)
  const large=rest==='straw'
  const spot=roam(area,3.8*i+q.id+3.29,residents,large)
  residents.push({i,q,...spot,area,rest,large,radius:Math.max(.31,heights[q.id]*.46),task:'roam',path:[],face:i*2.39,
   flight:0,flying:false,wait:1+(i*2.23)%14,cycle:(i*3)%9,y:0,speed:0,sleep:0,next:0})
 })
 return residents
}
/// <summary>Reserve one available feeding place or bed until its occupant moves on.</summary>
function available(list,b,peers){
 const choices=list.filter(place=>!peers.some(other=>other!==b&&other.target===place))
 return choices[(b.i+b.cycle)%choices.length]
}
const hayRack=[{x:4.74,z:-25.2,face:0},{x:7.75,z:-25.2,face:0}]
const runStart={x:7,z:-32.8},runEnd={x:7,z:-38.1,face:Math.PI}
/// <summary>Stagger errands between local strolls. Nights favor longer naps and days favor work or lunch.</summary>
function chooseTrip(b,peers,night){
 const cycle=b.cycle++,step=cycle%9
 let task='roam',target
 b.running=false
 if(step===2||step===7&&night){
  task='sleep'
  target=available(berths.filter(bed=>bed.type===b.rest),b,peers)
 }else if(step===0){
  task='eat';target=available(bowls,b,peers)
 }else if(step===6&&b.large){
  if([5,7,16,40,41,42].includes(b.q.id)&&(cycle+b.i)%2===0){
   task='eat';target=available(hayRack,b,peers)
  }else if(!peers.some(other=>other.target===runEnd)){
   // Lead a single large animal between the two rows of exercise poles.
   b.task='roam';b.target=runEnd;b.running=true;b.wait=3
   b.path=[...hallRoute(b,runStart),runEnd]
   return
  }
 }else if(step===4){
  task='work'
  const job=b.q.id%4
  target=job===1?worldPoint(places.sewing,-3.56,-.4):job===2?worldPoint(places.kitchen,3.3,-1):
   {x:(job===3?1:-1)*(5.9+b.i%5),z:-19.33}
 }
 if(!target){
  task='roam'
  target=roam(b.area,b.i*5.14+cycle*8.17,peers,b.large)
 }
 b.task=task;b.target=target;b.path=hallRoute(b,target)
 // Decide once for the whole route, including short segments between turns and doorways.
 let length=0,from=b
 for(const point of b.path){length+=distance(from,point);from=point}
 b.flying=takesFlight(b.q.id,length)
 b.wait=task==='sleep'?(night?65:22):task==='eat'?10:task==='work'?8:10+(b.i*5+cycle*7)%15
}
/// <summary>Pass on the right in shared aisles. Keep the next waypoint in sight to avoid slipping behind a wall.</summary>
function strideAround(b,peers,p,next,stride){
 const dx=next.x-b.x,dz=next.z-b.z,length=Math.hypot(dx,dz)
 const ux=dx/length,uz=dz/length
 let turn=0
 if(length>1){
  for(let j=-1;j<peers.length;j++){
   const other=j===-1?p:peers[j]
   if(b===other||other.y>1)continue
   const x=other.x-b.x,z=other.z-b.z
   const gap=b.radius+(other.radius??.46),ahead=x*ux+z*uz
   if(ahead<0||ahead>gap+1.3)continue
   const across=z*ux-x*uz
   if(Math.abs(across)>=gap)continue
   const weight=(gap-Math.abs(across))/(.45+ahead)
   turn+=(across>.08?-1:1)*weight*2.35
  }
 }
 if(Math.abs(turn)>.04){
  const angle=Math.max(-1.03,Math.min(1.03,turn))
  const forward=stride*Math.cos(angle),side=stride*Math.sin(angle)
  const spot={x:b.x+ux*forward-uz*side,z:b.z+uz*forward+ux*side}
  if(clearLine(spot,next)){
   b.x=spot.x;b.z=spot.z
   return Math.atan2(ux,uz)-angle
  }
 }
 walkHall(b,ux*stride,uz*stride)
 return Math.atan2(ux,uz)
}
/// <summary>Advance every route, even across wings outside the camera. Stop briefly for a nearby player.</summary>
export function stepResidents(members,p,dt,time){
 const delta=Math.min(.12,dt)
 const hour=time%1080
 for(const b of members){
  const d=distance(b,p),pause=d<pickupReach(b.q.id)-.15&&!p.moving
  let next=b.path[0]
  while(next&&distance(b,next)<.08){b.path.shift();next=b.path[0]}
  const resting=!next&&b.task==='sleep'
  b.sleep+=((resting?1:0)-b.sleep)*Math.min(1,delta*2)
  const air=next&&b.flying&&!pause
  const approach=air&&b.path.length===1?Math.min(1,distance(b,next)/1.72):1
  const perch=resting||air&&b.task==='sleep'?b.target.y:0
  const height=air?(b.rest==='perch'?1.58:1.04)*approach+perch*(1-approach):perch
  b.flight+=((air?Math.min(1,approach*2):0)-b.flight)*Math.min(1,delta*9)
  b.y+=Math.min(1,delta*(b.flying?7:4))*(height-b.y)
  let speed=0
  if(next&&!pause&&(air||b.y<.22)){
   speed=air?3.68:b.running&&next===runEnd?4.25:b.large?2.04:1.72+.12*(b.i%4)
   const stride=Math.min(distance(b,next),speed*delta)
   let heading
   if(air){
    // Follow the same open gates and rooms, passing above the walkers.
    heading=Math.atan2(next.x-b.x,next.z-b.z)
    walkHall(b,Math.sin(heading)*stride,Math.cos(heading)*stride)
   }else heading=strideAround(b,members,p,next,stride)
   b.face+=Math.atan2(Math.sin(heading-b.face),Math.cos(heading-b.face))*Math.min(1,delta*7)
  }else if(!next){
   const face=b.target?.face??(d<3.4?Math.atan2(p.x-b.x,p.z-b.z):b.face)
   b.face+=Math.atan2(Math.sin(face-b.face),Math.cos(face-b.face))*Math.min(1,delta*5)
   if(!pause&&(b.wait-=delta)<=0)chooseTrip(b,members,hour>390&&hour<760)
  }
  b.speed+=(speed-b.speed)*Math.min(1,delta*9)
 }
}
