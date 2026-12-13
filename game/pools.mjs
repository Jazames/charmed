// Center, east radius, north radius and waterline for each shallow inlet.
export const pools=[
 [239,-248,18,24,5.2],[296,-198,25,21,4.4],[333,-344,34,26,6.2],[268,-349,19,15,3.8],
 [264,227,36,33,4.6],[311,204,25,26,4.6],[359,249,29,27,4.6],[282,341,32,23,4.8]
]
const {abs,sin,hypot,min,max}=Math
/// <summary>Measure the distance to a scalloped shoreline in approximate world meters.</summary>
export function shore(x,z,pool){
 const [cx,cz,rx,rz]=pool
 return (hypot((x-cx)/rx,(z-cz)/rz)-1)*min(rx,rz)+1.36*sin(x*.32+z*.19)+.81*sin(z*.51-x*.22)
}
/// <summary>Use one level for the visible water, bicycle wheels and approach animations.</summary>
export function inletHeight(x,z,ground){
 if(x<191||abs(z)<141)return ground
 let best=24,level=ground
 for(let pool of pools){
  if(abs(x-pool[0])>pool[2]+31||abs(z-pool[1])>pool[3]+31)continue
  let d=shore(x,z,pool)
  if(d<best){best=d;level=pool[4]}
 }
 let t=min(1,max(0,(best-2)/22))
 return level+(ground-level)*t*t*(3-2*t)
}
/// <summary>Store shore distance only on terrain vertices. Tall plants avoid the water.</summary>
export function bank(x,z){
 if(x<192||abs(z)<146)return 14
 let d=14
 for(let pool of pools)if(abs(x-pool[0])<pool[2]+25&&abs(z-pool[1])<pool[3]+25)d=min(d,shore(x,z,pool))
 return d
}
