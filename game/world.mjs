import * as T from './vendor/three.module.js'
import {part,box,tube} from './art.mjs'
import {frontage,lamps,pennants} from './finery.mjs'
import {guide} from './cycle.mjs'
import {inWater,road,offRoad,bridges,river,height,lane} from './paths.mjs'
import {animals,homeSite,passengers,ready,hasSeat,canPrepare,favorite,firstFriend,teacher,word,foods,shades,garment} from './rules.mjs'
import {launchPad} from './voyage.mjs'
import {meadow,park,houses,shops,rides,castlePrince,princes,stops} from './town.mjs'
export const home={x:0,z:192}
/// <summary>Trigger entry only in the opening between the two gate towers.</summary>
export function inGate(p){return !p.inside&&Math.abs(p.x)<2.43&&p.z>=191.7&&p.z<195}
// Squirrels beyond the starting village share local tastes, while the book leads to the starter.
export const sites=[...animals.slice(0,40),...[[-49,3,1,1],[-32,-23,2,23],[48,69,6,12],[67,-72,7,13],[-72,73,9,27]].map(([x,z,shade,food])=>({...animals[0],shade,food,x:x*4,z:z*4}))]
// Append forest encounters so saved regional site numbers still point to the same animal.
for(const [id,x,z] of [
 [12,-188,-98],[13,-210,-136],[14,-178,-166],[15,-142,-112],
 [12,-254,-121],[13,-164,-200],[14,-223,-94],[15,-275,-140],[32,-229,-174]
])sites.push({...animals[id],x,z})
sites.push(...animals.slice(40))
/// <summary>Old saves without a site came from the original species location. Separate siblings keep their own sites.</summary>
export function occupiedSites(s){
 const taken=new Set()
 for(const pet of [...s.pets,...passengers(s)]){
  const index=Number.isInteger(pet.site)&&sites[pet.site]?.id===pet.id?pet.site:homeSite(pet.id)
  taken.add(index)
 }
 return taken
}
/// <summary>Resolve the selected animal against the remaining population and repair older saved goals.</summary>
export function destination(s,index=s.goalSite){
 const taken=occupiedSites(s)
 if(Number.isInteger(index)&&sites[index]?.id===s.goal&&!taken.has(index))return sites[index]
 return sites.find((a,i)=>a.id===s.goal&&!taken.has(i))
}
/// <summary>Guide the rider through missing lessons and resume the exact original encounter when ready.</summary>
export function prepareGoal(s){
 if(s.guest)return
 const pending=s.pendingSite
 delete s.pendingSite
 if(Number.isInteger(pending)&&sites[pending]&&!occupiedSites(s).has(pending)){
  s.goal=sites[pending].id
  s.goalSite=pending
 }
 // A complete species book can still have unanswered regional sightings after victory.
 if(s.goal===-1&&s.siege?.stage==='won'&&(!s.voyage||s.voyage.phase==='waiting')){
  const taken=occupiedSites(s),index=sites.findIndex((_,i)=>!taken.has(i))
  if(index>=0){s.goal=sites[index].id;s.goalSite=index}
 }
 if(!animals[s.goal])return
 let wanted=destination(s)
 if(!wanted){
  delete s.goalSite
  wanted=animals.find(a=>!s.pets.some(q=>q.id===a.id))
  s.goal=wanted?.id??-1
 }
 if(!wanted||ready(s,wanted))return
 const next=firstFriend(s,wanted)
 if(next!==wanted){
  s.pendingSite=sites.indexOf(wanted)
  s.goal=next.id
  delete s.goalSite
 }
}
/// <summary>Explain a recipe or dye detour without offering a locked item in the kitchen.</summary>
export function lessonHint(s,wanted=sites[s.pendingSite]){
 if(!wanted)return ''
 const cook=teacher(s,'food',wanted.food),color=favorite(s,wanted)
 const friend=cook||teacher(s,'cloth',color)
 if(!friend)return ''
 const reward=cook?word(foods[wanted.food]):shades[color]+' outfits'
 return 'The '+word(friend.label)+' teaches '+reward+' for the '+word(wanted.label)+'.'
}
/// <summary>Invite the princess to meet a wild neighbor, favoring new friends who like her outfit.</summary>
export function animalTrip(s,person){
 const taken=occupiedSites(s)
 const seen=new Set(s.pets.map(q=>q.id))
 const start=person===castlePrince(s)?home:person
 const stops=sites.flatMap((animal,site)=>{
  if(taken.has(site))return []
  const score=(favorite(s,animal)===s.color?4:0)+(canPrepare(s,animal)?2:0)+(seen.has(animal.id)?0:3)
  const distance=Math.hypot(animal.x-start.x,animal.z-start.z)
  return [{animal,site,score,distance}]
 }).sort((a,b)=>b.score-a.score||a.distance-b.distance)
 if(!stops.length)return
 const best=stops.filter(o=>o.score===stops[0].score)
 return best[(person.hair+(s.outingCount||0))%best.length]
}
/// <summary>Keep the visiting prince with this particular wild animal, including across dismounts and reloads.</summary>
export function escortPrince(s,p){
 const visit=s.escort
 if(!visit||p.inside)return null
 const a=sites[visit.site],person=stops[visit.key]
 if(!a||!princes.includes(person)||visit.key===s.siege?.captured?.spouse)return null
 if(visit.ride)return person
 if(s.guest||s.shopTrip||visit.site!==s.goalSite||a.id!==s.goal)return null
 return Math.hypot(p.x-a.x,p.z-a.z)<16?person:null
}
/// <summary>Ride alongside, then wait across from the parked bicycle with a clear view of the animal.</summary>
export function escortPose(p,heading,parked,mounted){
 const c=Math.cos(heading),v=Math.sin(heading)
 const side=parked?.side===1?-1:1
 const offset=[1.36*side,-1.36*side,0].find(d=>clear(p.x+d*c+.84*v,p.z-d*v+.84*c,.31))??0
 const lead=offset ? .84 : 2.16
 let x=p.x+offset*c+lead*v,z=p.z-offset*v+lead*c,face=heading
 if(parked&&mounted<1){
  const a=parked.face,cos=Math.cos(a),sin=Math.sin(a)
  // Anchor both feet to the parked bike, even when the princess turns or walks around.
  for(const across of [2.94,2.47,1.96]){
   const footX=parked.x+across*side*cos+2.26*sin,footZ=parked.z-across*side*sin+2.26*cos
   if(!clear(footX,footZ,.31))continue
   x+=(footX-x)*(1-mounted);z+=(footZ-z)*(1-mounted)
   const turn=a-side*.62-heading
   face+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-mounted)
   break
  }
 }
 return {x,z,face,side}
}
const soloRoutes=new WeakMap()
/// <summary>Keep the same companion through naming, remounting and the trip back to the gate.</summary>
export function rideTogether(s,p){
 if(!s.escort||s.escort.ride||p.inside)return
 s.escort.ride={closest:Math.hypot(p.x-home.x,p.z-home.z),detour:0}
}
/// <summary>Allow a short detour. When the prince says goodbye his own bike follows a collision-checked path.</summary>
export function rideWithPrince(s,p,dt,guidingHome){
 const visit=s.escort
 if(!visit||p.inside)return
 if(!visit.ride&&!escortPrince(s,p))rideTogether(s,p)
 const ride=visit.ride
 if(!ride)return
 const rider=ride.solo
 if(rider){
  const remaining=Math.hypot(rider.x-home.x,rider.z-home.z)
  if(remaining<.3||inGate(rider)){delete s.escort;return}
  let path=soloRoutes.get(rider)
  if(!path){
   path=route(rider,home)
   if(!path.length){delete s.escort;return}
   soloRoutes.set(rider,path)
  }
  guide(rider,path,dt,offRoad(rider.x,rider.z),remaining)
  return
 }
 const d=Math.hypot(p.x-home.x,p.z-home.z)
 if(guidingHome||d<9){
  ride.closest=d;ride.detour=0
  return
 }
 if(!p.moving)return
 if(!s.shopTrip&&s.goalSite==null&&d<ride.closest-.75){
  ride.closest=d;ride.detour=0
  return
 }
 ride.detour+=dt
 if(ride.detour<4)return
 const spot=escortPose(p,p.face,p.park,p.bike?1:0)
 if(!freePosition(spot))Object.assign(spot,{x:p.x,z:p.z})
 ride.solo={x:spot.x,z:spot.z,face:spot.face,steps:p.steps||0,speed:Math.max(0,p.speed||0),bike:true}
 return stops[visit.key]
}
/// <summary>After a failed whistle give only the missing supplies, once per outing. The snack is a single serving.</summary>
export function outingGift(s,p,site){
 const person=escortPrince(s,p)
 if(!person||s.escort.ride||s.escort.site!==site||s.escort.helped)return
 const a=sites[site],color=favorite(s,a)
 if(ready(s,a))return
 const present={}
 if(s.bag[a.food]===0){
  s.bag[a.food]++
  present.returnFood=a.food
 }
 if(s.color!==color){
  const outfit=garment(color,s.style)
  if(!s.closet.includes(outfit))s.closet.push(outfit)
  s.color=present.returnColor=color
 }
 s.escort.helped=true
 return {person,present}
}
/// <summary>Offer only reachable second passengers whose food and color already match this trip.</summary>
export function ridingPartners(s,p){
 if(!s.guest||!hasSeat(s))return []
 const taken=occupiedSites(s)
 return sites.flatMap((a,i)=>taken.has(i)||!ready(s,a)?[]:[{a,i,d:Math.round(Math.hypot(a.x-p.x,a.z-p.z))}])
  .sort((a,b)=>a.d-b.d)
}
/// <summary>Find a second stop for the kitchen using only recipes learned and sites still occupied.</summary>
export function lunchPartner(s,next){
 if(!s.garage?.basket||!next||!canPrepare(s,next))return null
 const taken=occupiedSites(s)
 const distance=a=>Math.hypot(a.x-next.x,a.z-next.z)
 return sites.filter((a,i)=>a!==next&&!taken.has(i)&&favorite(s,a)===favorite(s,next)&&canPrepare(s,a))
  .sort((a,b)=>distance(a)-distance(b))[0]??null
}
const blocks=[]
let monument=false,rocketBase=false
/// <summary>Update collision and guidance around the obelisk and launch pad on each save change.</summary>
export function setLandmarks(built,port=false){
 if(monument===built&&rocketBase===port)return
 monument=built;rocketBase=port
 passable.fill(0)
}
// Include obstacles just outside a cell so one lookup covers a full frame of travel.
const obstacles=new Map()
/// <summary>Map an eight-meter square to a unique key across the valley.</summary>
const obstacleCell=(x,z)=>Math.floor(x/8)*128+Math.floor(z/8)
/// <summary>Index solid scenery once so manual riding and guidance share the same footprint.</summary>
export function indexScenery(trees,rocks,cacti=[]){
 obstacles.clear();passable.fill(0)
 /// <summary>Include clearance for the front tire, steering and route smoothing at cell edges.</summary>
 function add(item){
  const {x,z,r}=item,reach=r+2.8
  for(let a=Math.floor((x-reach)/8);a<=Math.floor((x+reach)/8);a++){
   for(let b=Math.floor((z-reach)/8);b<=Math.floor((z+reach)/8);b++){
    const cell=a*128+b
    if(!obstacles.has(cell))obstacles.set(cell,[])
    obstacles.get(cell).push(item)
   }
  }
 }
 for(const {x,z,h,type,cleared} of trees)if(!cleared)add({x,z,r:h*(type===5?.039:type===4?.047:.056)})
 for(const {x,z,r} of rocks)add({x,z,r,stone:true})
 for(const cactus of cacti)add({x:cactus.x,z:cactus.z,r:cactus.r,cactus})
}
const weights=new Float32Array(801*801),passable=new Uint8Array(801*801)
const key=(x,z)=>(x+400)*801+z+400
/// <summary>Remember clearance checks for static scenery on the one-meter grid.</summary>
function openCell(x,z){
 let k=key(x,z)
 if(!passable[k])passable[k]=clear(x,z,.37)?1:2
 return passable[k]===1
}
/// <summary>Keep travelers on land and outside buildings, including during a jump.</summary>
function openGround(x,z,margin=0){
 if(rocketBase&&(x-launchPad.x)**2+(z-launchPad.z)**2<(4.76+margin)**2)return false
 if(monument&&(x-meadow.x)**2+(z-meadow.z)**2<(1.33+margin)**2)return false
 if(z>191.3-margin&&z<198+margin&&Math.abs(x)<11+margin&&Math.abs(x)>=2.43-margin)return false
 if(Math.abs(x)>=384||Math.abs(z)>=384||Math.abs(x-river)<=9.4+margin&&!bridges.some(b=>Math.abs(z-b)<3-margin))return false
 for(const block of blocks){
  if((x-block[0])**2+(z-block[1])**2<(block[2]+margin)**2)return false
 }
 return true
}
/// <summary>Check the rider's clearance from scenery and rooted trees.</summary>
export function clear(x,z,margin=0){
 const nearby=obstacles.get(obstacleCell(x,z))
 if(nearby)for(const t of nearby)if(!t.cactus?.broken&&(x-t.x)**2+(z-t.z)**2<(t.r+.32+margin)**2)return false
 return openGround(x,z,margin)
}
/// <summary>Free a rider saved inside a new trunk or outcrop without sending them across the map.</summary>
export function freePosition(p){
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z))return false
 if(clear(p.x,p.z))return true
 if(!openGround(p.x,p.z))return false
 for(let r=.5;r<=12;r+=.5)for(let i=0;i<16;i++){
  const x=p.x+r*Math.sin(i*Math.PI/8),z=p.z+r*Math.cos(i*Math.PI/8)
  if(clear(x,z,.18)){p.x=x;p.z=z;return true}
 }
 return false
}
/// <summary>Trace the front tire through a whole forward stroke and stop at the first rock or trunk.</summary>
export function treeImpact(p,dx,dz){
 const nearby=obstacles.get(obstacleCell(p.x,p.z))
 if(!nearby)return null
 const sin=Math.sin(p.face),cos=Math.cos(p.face),travel=dx*sin+dz*cos
 if(travel<=0)return null
 let hit=null
 for(const tree of nearby){
  if(tree.cactus?.broken)continue
  const x=tree.x-p.x,z=tree.z-p.z
  const ahead=x*sin+z*cos,side=x*cos-z*sin,r=tree.r+.32
  if(ahead<=0||Math.abs(side)>=r)continue
  const contact=Math.max(0,ahead-.89-Math.sqrt(r*r-side*side))
  if(contact>travel||hit&&contact>=hit.contact)continue
  hit={tree,contact,ahead,side}
 }
 if(!hit)return null
 const {tree,contact,ahead,side}=hit
 const park={x:p.x+sin*contact,z:p.z+cos*contact,face:p.face,side:side>0?-1:1}
 if(!clear(park.x,park.z))return null
 if(tree.cactus){
  for(const forward of [1.03,.32,-.36])for(const width of [1.52,1.08,.68])for(const sign of [park.side,-park.side]){
   const landing={x:park.x+sin*forward+cos*width*sign,z:park.z+cos*forward-sin*width*sign}
   if(openStretch(park,landing,.06))return {park,landing,cactus:tree.cactus,sign,contact,time:0}
  }
  return {park,landing:{x:park.x,z:park.z},cactus:tree.cactus,sign:park.side,contact,time:0}
 }
 // Curve past the nearer shoulder of the trunk. Try the opposite side or a
 // shorter roll in tight groves. Never throw the rider through a wall or bank.
 const options=tree.stone&&tree.r>1?[]:[[tree.r+1.48,tree.r+.72],[tree.r+.92,tree.r+.34],[tree.r+.42,0],[.25,tree.r+.7]]
 for(const [reach,width] of options)for(const sign of [park.side,-park.side]){
  const forward=ahead-contact+reach,lateral=side+sign*width
  const landing={x:park.x+sin*forward+cos*lateral,z:park.z+cos*forward-sin*lateral}
  if(!clear(landing.x,landing.z,.22))continue
  const bend=sign*(tree.r+.83)-lateral*.5+side
  const fall={park,landing,bend,sign,contact,time:0,stone:!!tree.stone}
  let safe=true
  for(let i=1;i<32;i++){
   const point=flightPoint(fall,i/32)
   if(!clear(point.x,point.z,.025)){safe=false;break}
  }
  if(safe)return fall
 }
 // A cliff or a tight grove leaves no safe far side. Roll away along its near shoulder.
 for(const forward of [.51,0,-.63])for(const width of [2.34,1.53,.75])for(const sign of [park.side,-park.side]){
  const landing={x:park.x+sin*forward+cos*width*sign,z:park.z+cos*forward-sin*width*sign}
  if(openStretch(park,landing,.02))return {park,landing,bend:0,sign,contact,time:0,stone:!!tree.stone}
 }
 return {park,landing:{x:park.x,z:park.z},bend:0,sign:park.side,contact,time:0,stone:!!tree.stone}
}
/// <summary>Keep the airborne rider and camera on the same arc around the trunk.</summary>
export function flightPoint({park,landing,bend},u){
 const shift=bend*4*u*(1-u)
 return {x:park.x+(landing.x-park.x)*u+Math.cos(park.face)*shift,
         z:park.z+(landing.z-park.z)*u-Math.sin(park.face)*shift}
}
/// <summary>Slide along a shoreline or building when one axis is blocked.</summary>
export function advance(p,dx,dz){
 let oldX=p.x,oldZ=p.z
 if(clear(oldX+dx,oldZ+dz)){p.x+=dx;p.z+=dz;return true}
 if(clear(p.x+dx,p.z))p.x+=dx
 if(clear(p.x,p.z+dz))p.z+=dz
 return oldX!==p.x||oldZ!==p.z
}
/// <summary>Check the interior of shortcuts as well as their endpoints before rounding a bend.</summary>
export function openStretch(a,b,margin=0){
 const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.34)
 // The bank is a sharp corner. Check both exact crossings, even for a sliver
 // shorter than one sampling interval.
 if(dx&&Math.abs(a.x-river)<=9.4+margin+Math.abs(dx)){
  for(const edge of [river-9.4-margin,river+9.4+margin]){
   const u=(edge-a.x)/dx
   if(u>=0&&u<=1&&!bridges.some(z=>Math.abs(a.z+dz*u-z)<3-margin))return false
  }
 }
 for(let j=1;j<=n;j++)if(!clear(a.x+dx*j/n,a.z+dz*j/n,margin))return false
 return true
}
/// <summary>Fair the grid path, then round the corners with quadratic splines through adjacent midpoints.</summary>
function smoothRoute(from,path){
 const start={x:from.x,z:from.z}
 if(path.length<2)return path
 if(openStretch(start,path[1]))path.shift()
 path.unshift(start)
 for(let pass=0;pass<5;pass++){
  for(let i=1;i<path.length-1;i++){
   const a=path[i-1],b=path[i],c=path[i+1]
   const next={x:(a.x+2*b.x+c.x)/4,z:(a.z+2*b.z+c.z)/4}
   if(Math.abs(b.x-next.x)+Math.abs(b.z-next.z)<.001)continue
   if(openStretch(a,next,.17)&&openStretch(next,c,.17))path[i]=next
  }
 }
 const points=[]
 for(let i=1;i<path.length-1;i++){
  const a=path[i-1],b=path[i],c=path[i+1]
  const left={x:(a.x+b.x)/2,z:(a.z+b.z)/2}
  const right={x:(b.x+c.x)/2,z:(b.z+c.z)/2}
  const mid={x:(left.x+2*b.x+right.x)/4,z:(left.z+2*b.z+right.z)/4}
  points.push(left,openStretch(left,mid,.05)&&openStretch(mid,right,.05)?mid:b)
  if(i===path.length-2)points.push(right)
 }
 points.push(path.at(-1))
 return points
}
/// <summary>Leave room for an outstretched plate and the approaching animal's snout or tusks.</summary>
export function feedingSpot(p,from,gap){
 const dx=from.x-p.x,dz=from.z-p.z,distance=Math.hypot(dx,dz)
 const x=p.x+(distance?gap*dx/distance:0),z=p.z+(distance?gap*dz/distance:gap)
 // A player can whistle while standing beside a pet. Only back up on clear ground.
 if(distance<gap&&!openStretch(from,{x,z}))return from
 return {x,z}
}
/// <summary>Pick a clear stretch of ground away from the rider, veering along a bank or around scenery.</summary>
export function escapeRun(e,p){
 const x=e.a.x+e.dx,z=e.a.z+e.dz
 const away=Math.hypot(x-p.x,z-p.z)<.1?p.face:Math.atan2(x-p.x,z-p.z)
 let best={distance:0,angle:away}
 for(const turn of [0,.42,-.42,.89,-.89,1.41,-1.41]){
  const angle=away+turn
  let distance=0
  for(let d=.35;d<6;d+=.35){
   if(!clear(x+d*Math.sin(angle),z+d*Math.cos(angle)))break
   distance=d
  }
  if(distance>best.distance)best={distance,angle}
  if(distance>=4.9)break
 }
 return {...best,x:e.dx,z:e.dz,time:0}
}
/// <summary>Find a walkable route in two-meter cells for the compass.</summary>
export function route(from,to){
 if(!clear(to.x,to.z))return []
 let heap=[],best=new Map()
 const push=node=>{
  let i=heap.length
  while(i>0){
   let parent=(i-1)>>1
   if(heap[parent].score<=node.score)break
   heap[i]=heap[parent];i=parent
  }
  heap[i]=node
 }
 const pop=()=>{
  let first=heap[0],last=heap.pop()
  if(heap.length){
   let i=0
   while(i*2+1<heap.length){
    let j=i*2+1
    if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++
    if(last.score<=heap[j].score)break
    heap[i]=heap[j];i=j
   }
   heap[i]=last
  }
  return first
 }
 // Start on a visible grid point, even when the rider is parked against a trunk.
 const x0=Math.round(from.x/2)*2,z0=Math.round(from.z/2)*2
 for(let x=x0-2;x<=x0+2;x+=2)for(let z=z0-2;z<=z0+2;z+=2){
  if(!openCell(x,z)||!openStretch(from,{x,z}))continue
  const cost=Math.hypot(from.x-x,from.z-z)
  best.set(key(x,z),cost)
  push({x,z,cost,score:cost+1.43*Math.hypot(to.x-x,to.z-z)})
 }
 while(heap.length){
  let p=pop()
  if(p.cost>best.get(key(p.x,p.z)))continue
  if(Math.hypot(p.x-to.x,p.z-to.z)<2.5&&openStretch(p,to)){
   let path=[to]
   while(p){path.push({x:p.x,z:p.z});p=p.prev}
   return smoothRoute(from,path.reverse())
  }
  for(let dx of [-2,0,2])for(let dz of [-2,0,2]){
   if(!dx&&!dz)continue
   let x=p.x+dx,z=p.z+dz,k=key(x,z)
   if(!openCell(x,z)||!openCell(x-dx/2,z-dz/2))continue
   // With a .37 m margin the midpoint covers even the thinnest palm on a
   // diagonal. The river also needs both shoulders clear at its sharp corners.
   if(dx&&dz&&Math.abs(x-river)<12&&(!openCell(x-dx,z)||!openCell(x,z-dz)))continue
   if(!weights[k]){
    let laneDistance=road(x,z)
    weights[k]=inWater(x,z)?6:1+Math.min(1.05,.07*laneDistance+.36*Math.max(0,laneDistance-1.92))
   }
   let surfaceCost=weights[k]
   let cost=p.cost+(dx&&dz?2.828427:2)*surfaceCost+(p.prev&&(p.dx!==dx||p.dz!==dz)?.44:0)
   if(cost>=(best.get(k)??Infinity))continue
   best.set(k,cost)
   push({x,z,dx,dz,prev:p,cost,score:cost+1.43*Math.hypot(x-to.x,z-to.z)})
  }
 }
 return []
}
/// <summary>Batch static scenery by geometry, sharing a vertex-colored instance material.</summary>
export function batch(scene,source){
 source.updateMatrixWorld()
 let map=new Map()
 source.traverse(m=>{
  if(!m.isMesh)return
  let k=m.geometry.id+':'+Math.floor(m.position.x/36)+':'+Math.floor(m.position.z/36)
  if(!map.has(k))map.set(k,[])
  map.get(k).push(m)
 })
 let mat=new T.MeshLambertMaterial()
 if(typeof document!=='undefined'){
  let boards=new T.TextureLoader().load('paving.png');boards.colorSpace=T.SRGBColorSpace
  let walls=new T.TextureLoader().load('land.png')
  walls.colorSpace=T.SRGBColorSpace
  mat.onBeforeCompile=shader=>{
   shader.uniforms.boards={value:boards};shader.uniforms.panels={value:walls}
   shader.vertexShader='attribute vec3 post;attribute float tile; varying float kind; varying vec3 point;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkind=tile;point=(instanceMatrix*vec4(position,1.)).xyz;vec4 center=viewMatrix*vec4(post.x,1.6,post.y,1.);if(post.z>0.&&abs(center.x)<post.z&&-center.z<5.6){gl_Position=vec4(0.,0.,-2.,1.);return;}')
   shader.fragmentShader='uniform sampler2D panels,boards; varying float kind; varying vec3 point;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    if(vViewPosition.z<4.8 && length(vViewPosition.xy)<1.58 && kind>.5)discard;
    vec3 n=abs(normalize(cross(dFdx(point),dFdy(point))));
    vec2 coord=n.y>.82?point.xz:vec2(n.x>n.z?point.z:point.x,point.y);
    vec2 tileUv=.008+.482*abs(fract(coord*.12)*2.-1.);
    if(kind>2.5)diffuseColor.rgb=texture2D(boards,tileUv+vec2(.5,0.)).rgb;else if(kind>.5)diffuseColor.rgb*=texture2D(panels,tileUv+vec2(kind>1.5?.5:0.,0.)).rgb*(kind>1.5?1.6:1.18);
   `)
  }
 }
 for(let list of map.values()){
  let geo=list[0].geometry.clone()
  geo.setAttribute('post',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(m=>m.userData.post?[...m.userData.post,m.userData.clearance||1.75]:[0,0,0])),3))
  geo.setAttribute('tile',new T.InstancedBufferAttribute(Float32Array.from(list,m=>m.userData.tile||0),1))
  let mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach((m,i)=>{mesh.setMatrixAt(i,m.matrixWorld);mesh.setColorAt(i,m.material.color)})
  scene.add(mesh)
 }
}
/// <summary>Frame a circular garden path with benches, flower beds and an animated two-tier fountain.</summary>
function promenade(scene,g){
 const {x,z}=park,ivory='#fbebcd',brass='#efbb52',blue='#62cee1',ink='#29385a'
 blocks.push([x,z,3.4])
 for(const ride of rides){
  blocks.push([ride.x,ride.z,ride.r])
  if(ride.kind==='slide')for(const offset of [-2.1,2.2])blocks.push([ride.x,ride.z+offset,2.07])
 }
 for(const [y,r,h,c] of [[.12,3.27,.12,ivory],[.34,3.03,.12,'#bc997c'],[.53,3.11,.093,ivory],[.633,2.92,.036,blue],[1.19,.49,.52,ivory],[1.22,.54,.079,brass],[1.83,1.32,.148,ivory],[2.014,1.29,.049,blue],[2.42,.18,.38,brass]]){
  tube(g,c,x,y,z,r,h,r)
 }
 part(g,brass,x,2.81,z,.26)
 // Faceted coping and gilded panels wrap the pool. Water catches the sunlight
 // in eight thin, continuous jets, with traveling droplets and expanding rings.
 for(let j=0;j<32;j++){
  const a=j*Math.PI/16,s=Math.sin(a),c=Math.cos(a)
  box(g,j%2?ivory:'#efd7b6',x+s*3.05,.54,z+c*3.05,.299,.092,.154).rotation.y=a
  if(!(j%2)){
   const medallion=box(g,brass,x+s*3.038,.328,z+c*3.038,.093,.093,.041)
   medallion.rotation.set(0,a,.785)
   part(g,'#42abb8',x+s*3.09,.328,z+c*3.09,.061)
  }
 }
 const arc=new T.QuadraticBezierCurve3(new T.Vector3(.1,2.946,0),new T.Vector3(1.345,4.851,0),new T.Vector3(2.59,.616,0))
 const water=new T.MeshPhongMaterial({color:'#68deee',emissive:'#154b67',shininess:87,specular:'#fffef1',transparent:true,opacity:.76})
 const jets=new T.InstancedMesh(new T.TubeGeometry(arc,21,.031,5),water,8)
 const rings=new T.InstancedMesh(new T.TorusGeometry(1,.041,4,24),new T.MeshBasicMaterial({color:'#d1ffff'}),8)
 for(let pool of [jets,rings]){
  pool.position.set(x,0,z)
  pool.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),4)
  scene.add(pool)
 }
 for(let j=0;j<8;j++)jets.setMatrixAt(j,new T.Matrix4().makeRotationY(j*Math.PI/4))
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:'#b4f9ff'}),96)
 const temp=new T.Object3D()
 const blooms=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshLambertMaterial(),80*11)
 blooms.position.set(x,0,z);scene.add(blooms)
 let count=0
 /// <summary>Assemble a low-cost, cupped garden rose with a golden center and two leaves.</summary>
 function rose(i,j,px,pz){
  const top=.611+.135*Math.sin(i*11+j*4),angle=i*7+j*.82
  for(let k=0;k<11;k++){
   const leaf=k>8,bud=k===8,outer=k<5
   const b=angle+(outer?k*1.257:k*2.094)
   const r=leaf?.174:bud?0:outer?.134:.071
   temp.position.set(px-x+r*Math.sin(b),top+(leaf?-.102:outer?.012:.084),pz-z+r*Math.cos(b))
   temp.rotation.set(leaf?-.53:outer?-.49:-.77,b,0,'YXZ')
   temp.scale.set(leaf?.09:bud?.066:outer?.109:.087,leaf?.031:bud?.079:.056,leaf?.16:bud?.065:outer?.119:.089)
   temp.updateMatrix()
   const c=leaf?'#6fa044':bud?'#ffbd43':i%3?(outer?'#dc4679':'#ff95ac'):(outer?'#ff9937':'#ffe695')
   blooms.setColorAt(count,new T.Color(c));blooms.setMatrixAt(count++,temp.matrix)
  }
 }
 drops.position.set(x,0,z);drops.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),4);scene.add(drops)
 for(let i=0;i<8;i++){
  let a=i*Math.PI/4+.24,u=Math.sin(a),v=Math.cos(a)
  if(i<=2||i>=6)continue
  // Set the bench slightly farther inside the ring so the rider clears its back.
  const radius=i===4?9.75:10.33
  let bx=x+u*radius,bz=z+v*radius
  if(i%2===0){
   blocks.push([bx,bz,1.39])
   for(let j=-1;j<=1;j++)box(g,'#ac633c',bx+u*j*.25,.537,bz+v*j*.25,1.37,.062,.108).rotation.y=a
   for(let j of [-1,1]){
    box(g,ink,bx+v*j,.34,bz-u*j,.053,.31,.34).rotation.y=a
    box(g,ink,bx+v*j-u*.33,.765,bz-u*j-v*.33,.055,.48,.062).rotation.y=a
   }
   for(let y of [.877,1.149])box(g,'#ac633c',bx-u*.33,y,bz-v*.33,1.37,.114,.069).rotation.y=a
  }else{
   tube(g,ink,bx,1.65,bz,.082,1.65,.082)
   tube(g,brass,bx,3.1,bz,.227,.076,.227)
   part(g,'#ffecaf',bx,3.5,bz,.299,.414,.299)
   part(g,ink,bx,3.988,bz,.399,.203,.399,'cone')
  }
  if(i<3||i>4)continue
  for(let j=0;j<10;j++){
   let b=a+j*.054,r=6.6+.48*Math.sin(j*2.6),px=x+r*Math.sin(b),pz=z+r*Math.cos(b)
   part(g,'#387344',px,.27,pz,.469,.399,.478)
   rose(i,j,px,pz)
  }
 }
 blooms.count=count
 return (t,camera)=>{
  const near=!camera||Math.hypot(camera.position.x-x,camera.position.z-z)<52
  blooms.visible=near;drops.visible=near;rings.visible=near
  if(!near)return
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,r=.059+.299*((t*1.42+i*.439)%1)
   temp.position.set(Math.sin(a)*2.59,.675,Math.cos(a)*2.59)
   temp.scale.setScalar(r);temp.rotation.set(Math.PI/2,0,0)
   temp.updateMatrix();rings.setMatrixAt(i,temp.matrix)
  }
  rings.instanceMatrix.needsUpdate=true
  for(let i=0;i<96;i++){
   let p=(t*.74+(i%12)/12)%1,a=Math.floor(i/12)*Math.PI/4,r=.1+p*2.49
   temp.position.set(Math.sin(a)*r,2.946+3.81*p-6.14*p*p,Math.cos(a)*r)
   temp.rotation.set(-Math.atan2(2.49,3.81-12.28*p),a,0,'YXZ')
   temp.scale.set(.044,.079,.044);temp.updateMatrix();drops.setMatrixAt(i,temp.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
}
/// <summary>Build chateaux, a half-timbered village, riverside bridges and a mill.</summary>
export function valley(scene){
 blocks.length=0;obstacles.clear();passable.fill(0);weights.fill(0)
 const g=new T.Group(),ivory='#ffefde',gold='#f2bd64',ink='#253654',wood='#674132',trim='#ddc3a2'
 const stone=(...args)=>{let m=box(g,ivory,...args);m.userData.tile=1;return m}
 const slate=(x,y,z,w,h,d,shape='cone')=>{let m=part(g,'#fff8ff',x,y,z,w,h,d,shape);m.userData.tile=2;return m}
 const flags=pennants(scene)
 for(let z of bridges){
  lamps(g,river,z)
  for(let i=-20;i<=20;i++)box(g,i%3?'#b58359':'#a77850',river+i*.52,.05,z,.254,.09,3.5).userData.tile=3
  for(let s of [-1,1]){
   box(g,wood,river,.84,z+s*3.5,10,.072,.07)
   box(g,wood,river,.39,z+s*3.5,10,.054,.05)
   for(let x=126;x<=146;x+=2){tube(g,wood,x,.48,z+s*3.5,.108,.57,.108);part(g,gold,x,1.07,z+s*3.5,.12)}
  }
 }
 /// <summary>Frame a lancet window with mullions and a stone sill.</summary>
 function pane(x,y,z,w,side){
  box(g,trim,x,y,z,w*1.21,w*1.86,.09)
  box(g,ink,x,y,z+.11*side,w,w*1.66,.05)
  part(g,ink,x,y+w*1.58,z+.11*side,w,w,.053)
  box(g,gold,x,y,z+.17*side,.028,w*1.8,.026)
  box(g,trim,x,y+w*.49,z+.17*side,w,.047,.03)
  box(g,ivory,x,y-w*1.81,z+.13*side,w*1.35,.09,.18)
 }
 /// <summary>Build a round turret with battlements, gilded finial and pennant.</summary>
 function tower(x,z,h,r){
  let wall=tube(g,ivory,x,h/2,z,r,h/2,r);wall.userData.tile=1
  for(let y of [.45,h*.55,h-.57,h])tube(g,trim,x,y,z,r*1.075,.14,r*1.075)
  for(let i=0;i<12;i++){
   let a=i*Math.PI/6
   box(g,ivory,x+r*Math.sin(a),h-.39,z+r*Math.cos(a),.15,.51,.15)
  }
  slate(x,h+1.57*r,z,r*1.22,1.66*r,r*1.22)
  slate(x,h+.23*r,z,r*1.36,.34*r,r*1.36,'skirt')
  for(let side of [-1,1])for(let level of [.36,.79])pane(x,h*level,z+side*r,r*.185,side)
  let top=h+3.24*r
  part(g,gold,x,top,z,.17*r)
  tube(g,gold,x,top+.73,z,.042,.86,.042)
  flags.add(x,top+1.24,z)
 }
 function palace(z){
  for(let [x,d,h,r] of [[0,8,21,2.9],[-6,6,16,2.16],[6,6,16,2.16],[-10,0,11,2.35],[10,0,11,2.35],[-4,0,12,1.24],[4,0,12,1.24]])tower(x,z+d,h,r)
  if(z===194){
   for(const side of [-1,1])stone(side*6.45,4.5,z+3,3.55,4.5,3.3)
   stone(0,7.79,z+3,2.91,1.21,3.3)
   stone(0,10.25,z+5,6,3.75,2.4)
  }else{
   stone(0,4.5,z+3,10,4.5,3.3)
   stone(0,7,z+5,6,7,2.4)
  }
  slate(0,15.4,z+5,8.6,2.3,5.1,'skirt')
  for(let y of [.32,5.88,8.86]){
   if(z===194&&y<6)for(const side of [-1,1])box(g,trim,side*6.66,y,z+3,3.59,.19,3.62)
   else box(g,trim,0,y,z+3,10.24,.19,3.62)
  }
  for(let side of [-1,1]){
   for(let x of [-8,-6,-2,0,2,6,8])pane(x,7.21,z+3+side*3.34,.39,side)
   for(let x of [-7,-5,5,7])pane(x,3.1,z+3+side*3.34,.5,side)
   for(let x of [-4,-2,0,2,4])pane(x,11.48,z+5+side*2.44,.55,side)
  }
  for(let x=-9;x<=9;x++)box(g,ivory,x,9.42,z-.32,.32,.51,.38)
  if(z===194){
   // An actual passage with a tiled threshold, arched stonework and two open oak leaves.
   box(g,'#234765',0,3.34,z+4.72,2.95,3.36,.09)
   for(const h of [.36,.59,5.37,5.59])box(g,gold,0,h,z+4.59,2.94,.038,.045)
   for(const h of [1.07,3.52,4.39])box(g,trim,0,h,z+4.39,2.71,.033,.039)
   part(g,'#ab294e',0,3.52,z+4.33,.694,.694,.066)
   for(let i=0;i<4;i++)part(g,gold,0,3.52,z+4.24,.568,.081,.054,'rock',i*Math.PI/4)
   part(g,ivory,0,3.52,z+4.19,.116)
   box(g,'#a62352',0,.018,z+.3,2.19,.018,4.39)
   for(let i=0;i<22;i++){
    const a=(i+.5)*Math.PI/22
    box(g,i%2?ivory:trim,3*Math.cos(a),3.38+3*Math.sin(a),z-.54,.46,.225,.39).rotation.z=a
   }
   for(const side of [-1,1]){
    box(g,gold,side*1.99,.039,z+.3,.048,.022,4.37)
    for(let i=0;i<8;i++)box(g,i%2?wood:'#925538',side*2.71,2.02,z-.12+i*.35,.096,2.02,.173)
    for(let y of [.22,1.51,3.68])box(g,gold,side*2.71,y,z+1.12,.157,.081,1.44)
    for(let j=0;j<6;j++)stone(side*3.08,.29+j*.57,z-.5,.432,.278,.37)
    part(g,gold,side*2.54,1.84,z+2.21,.15)
    for(const x of [1.06,2.06]){
     const glass=x<2?'#ffdf91':'#8ad9dc'
     box(g,glass,x*side,2.65,z+4.5,.32,1.86,.052)
     part(g,glass,x*side,4.49,z+4.5,.32,.5,.05)
     box(g,gold,x*side,2.79,z+4.4,.024,1.99,.034)
     part(g,'#ad3259',x*side,2.56,z+4.38,.15,.26,.035,'rock')
    }
   }
   return
  }
  for(let k=0;k<3;k++){
   let c=[trim,ink,wood][k],w=3.1-k*.32
   box(g,c,0,1.6,z-.46-k*.09,w,1.63,.09)
   part(g,c,0,3.17,z-.46-k*.09,w,w,.1)
  }
  for(let i=-5;i<=5;i++)box(g,'#9b5934',i*.42,2.18,z-.79,.175,2.18,.051)
  part(g,gold,0,3.4,z-.88,.94,.94,.08,'ring')
  for(let s of [-1,1])part(g,gold,s*.35,2.55,z-.98,.15)
 }
 palace(194);palace(-375)
 blocks.push([0,201,6.5],[-9,199,8],[9,199,8],[0,-372,9],[-9,-375,4],[9,-375,4])
 function house(x,z,c,market=false){
  const first=g.children.length
  // Both curbs are 5.57 m from the center of the shop row. Keep the 5.42 m awnings inside them.
  blocks.push([x,z,market?5.5:5.6])
  frontage(g,x,z,c,market)
  stone(x,2.51,z,3.65,2.51,3.34)
  for(let y of [.34,2.91,4.98])box(g,wood,x,y,z,3.76,.11,3.48)
  for(let s of [-1,1]){
   let roof=box(g,c,x+1.98*s,6.34,z,2.54,.16,3.94)
   roof.userData.tile=2;roof.rotation.z=-s*.637
   for(let j=0;j<13;j++)box(g,ivory,x,5+j*.21,z+3.28*s,3.64-j*.284,.12,.1)
   box(g,wood,x,6.3,z+3.42*s,.108,1.44,.13)
   for(let j of [-1,1]){
    box(g,wood,x+1.93*j,6.3,z+3.51*s,2.44,.09,.1).rotation.z=-j*.637
    for(let dx of [1.15,3.53])box(g,wood,x+dx*j,2.65,z+3.37*s,.091,2.54,.09)
    pane(x+j*2.29,1.61,z+3.37*s,.48,s)
    box(g,c,x+j*2.29,.81,z+3.68*s,.91,.18,.21)
    for(let k=-3;k<=3;k++)part(g,k%2?'#b13b5c':'#ffa2a0',x+j*2.29+k*.23,1.04,z+3.78*s,.18)
    pane(x+j*2.29,3.8,z+3.39*s,.37,s)
    for(let dz of [-1.74,1.74]){
     box(g,wood,x+3.65*s,2.65,z+dz,.1,2.52,.1)
     box(g,ink,x+3.68*s,1.69,z+dz*.57,.075,.72,.42)
    }
   }
   box(g,c,x,1.41,z+3.39*s,.91,1.4,.14)
   part(g,gold,x+.64,1.26,z+3.59*s,.083)
   if(market)for(let i=-5;i<=5;i++)box(g,i%2?ivory:market.color,x+i*.68,2.96,z+4.25*s,.34,.11,1.14).rotation.x=.28*s
  }
  stone(x+2,6.98,z+.77,.36,1.42,.36)
  box(g,wood,x+2,8.48,z+.77,.48,.14,.5)
  for(const m of g.children.slice(first)){m.userData.post=[x,z];m.userData.clearance=5.64}
 }
 const roofs=['#9b5968','#587a93','#7374a8','#35887d','#c2744b','#645f86']
 houses.forEach(([x,z],i)=>house(x,z,roofs[i%roofs.length]))
 for(const vendor of shops)house(vendor.x,vendor.z-8,vendor.color,vendor)
 const splash=promenade(scene,g)
 for(let z of [108,122,139,154,169,181,189])for(let side of [-1,1]){
  let first=g.children.length
  let x=z>177?side*8.1:lane(z)+side*4.32
  tube(g,ink,x,1.67,z,.071,1.67,.071);tube(g,ink,x,.28,z,.19,.28,.19)
  for(let y of [.56,2.72,3.16])tube(g,gold,x,y,z,.127,.061,.127)
  part(g,'#ffdf94',x,3.51,z,.224,.351,.224)
  part(g,ink,x,3.93,z,.32,.217,.32,'cone')
  part(g,gold,x,4.18,z,.078)
  box(g,gold,x+side*.45,2.94,z,.6,.035,.04)
  box(g,'#bc3259',x+side*.61,2.15,z,.39,.76,.037)
  for(let s of [-1,1]){
   box(g,gold,x+side*.61+s*.35,2.15,z,.018,.76,.048)
   box(g,gold,x+side*.61,2.17,z+s*.055,.13,.13,.018).rotation.z=Math.PI/4
  }
  for(let m of g.children.slice(first))m.userData.post=[x,z]
 }
 let sails=[]
 for(let [x,z] of [[-120,48],[92,-140],[-300,152],[-32,127]]){
  let baseY=height(x,z),base=part(g,ivory,x,4.2+baseY,z,3.24,6.6,3.24,'skirt');base.userData.tile=1
  slate(x,12+baseY,z,2.48,1.8,2.48)
  let rotor=new T.Group();scene.add(rotor);rotor.position.set(x,9+baseY,z+2.8);sails.push(rotor)
  for(let i=0;i<4;i++){
   let arm=new T.Group();rotor.add(arm);arm.rotation.z=i*Math.PI/2
   box(arm,wood,0,3.61,0,.11,3.74,.09)
   box(arm,ivory,.72,4.9,0,.62,2.3,.036)
   for(let j=0;j<6;j++)box(arm,wood,.73,2.65+j*.91,.05,.76,.047,.05)
  }
  part(rotor,gold,0,0,0,.45)
  blocks.push([x,z,3.45])
 }
 batch(scene,g)
 return (t,camera)=>{splash(t,camera);flags.tick(t);for(let rotor of sails)rotor.rotation.z=t*.31}
}
