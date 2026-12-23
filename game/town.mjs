// Coordinates are shared by buildings, shading, trade, the road shader, the map and navigation.
export const meadow={x:34,z:-18}
export const memorial={x:meadow.x,z:meadow.z+2,icon:'🏛️',name:'Meadow memorial'}
/// <summary>Keep the village under curfew until the army has actually been defeated.</summary>
export function curfew(s){return !!s.siege&&!['won','capture','reunion'].includes(s.siege.stage)}
/// <summary>Keep the spouse and visiting princes separate after marriage or capture.</summary>
export function courting(s){return !s.spouse&&!s.siege?.captured}
export const park={x:-17,z:58,r:14}
// Leave the narrow wedges beside the promenade open. The west row follows the outer street.
export const houses=[
 [-25,37],[-44,36],[21,35],[31,34],[42,34],[-44,50],[-44,64],
 [-25,78.6],[-44,78],[5,78],[29,78],[41,78]
]
export const shops=[
 {x:10,z:62,name:'Grocery store',icon:'🛍️',color:'#b73356'},
 {x:21,z:62,name:'Spa',icon:'💧',color:'#268985'},
 {x:32,z:62,name:'Candy shop',icon:'🍭',color:'#ed6590'},
 {x:43,z:62,name:'Bike shop',icon:'🚲',color:'#32659a'},
 {x:-9,z:27,name:'Florist',icon:'💐',color:'#8a4b9e'},
 {x:22,z:23,name:'Bank',icon:'🏦',color:'#407462'}
]
export const shop=shops[0]
export const bikeShop=shops[3]
export const princes=[
 {x:7,z:46,name:'Prince Leo',icon:'👑',color:8,skin:1,hair:0},
 {x:26,z:46,name:'Prince Amir',icon:'👑',color:3,skin:2,hair:1},
 {x:44,z:46,name:'Prince Kai',icon:'👑',color:11,skin:0,hair:2}
]
export const sweets=[4,8,11,12,13,17,18,19,28]
export const playground={x:park.x,z:park.z+11,name:'Playground',icon:'🎠'}
export const rides=[
 {kind:'slide',name:'Slide',x:park.x-7.5,z:park.z,r:2.2},
 {kind:'swing',name:'Swings',x:park.x+7.5,z:park.z,r:2.65},
 {kind:'seesaw',name:'Seesaw',x:park.x,z:park.z+7,r:2.75}
]
/// <summary>Allow entry from both ends of the slide, either side of a ride or the south gate.</summary>
export function nearbyRide(p){
 const nearest=rides.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b)
 return Math.hypot(nearest.x-p.x,nearest.z-p.z)<5.6?nearest:null
}
export const stops={market:shop,spa:shops[1],play:playground,bike:bikeShop,candy:shops[2],florist:shops[4],bank:shops[5],leo:princes[0],amir:princes[1],kai:princes[2]}
/// <summary>Resolve the married prince in this household without changing shared town coordinates.</summary>
export function castlePrince(s){
 const person=stops[s.spouse]
 return princes.includes(person)?person:null
}
export const buildings=[...houses,...shops.map(s=>[s.x,s.z-8])]
export const parkTrees=[
 [-22,51],[-14,78],[-11,52],[-13,36],[-16,49],[-44,87],[35,26],[12,93],[34,68],[-39,43]
]
const streets=[[-34,28,-34,87],[-34,87,51,87],[51,16,51,87],[-10,46,51,46],[-4,62,51,62]]
const blocks=streets.map(([x,z,u,v])=>[(x+u)/2,(z+v)/2,(u-x)/2,(v-z)/2])
/// <summary>Measure the nearest brick lane or circular promenade.</summary>
export function townRoad(x,z){
 if(x< -54||x>65||z<0||z>103)return Infinity
 let dist=Math.abs(Math.hypot(x-park.x,z-park.z)-park.r)
 for(let [cx,cz,w,h] of blocks)dist=Math.min(dist,Math.max(Math.abs(x-cx)-w,Math.abs(z-cz)-h))
 return dist
}
const f=v=>v.toFixed(1)
export const streetShader=blocks.map(([cx,cz,w,h])=>
 'dist=min(dist,max(abs(x-('+f(cx)+'))-'+f(w)+',abs(z-('+f(cz)+'))-'+f(h)+'));'
).join('\n')+'dist=min(dist,abs(length(pos.xz-vec2('+f(park.x)+','+f(park.z)+'))-'+f(park.r)+'));'
export const streetMap=streets.map(([x,z,u,v])=>' M'+x+' '+z+'L'+u+' '+v).join('')+
 ' M'+(park.x-park.r)+' '+park.z+'a14 14 0 1 0 28 0a14 14 0 1 0 -28 0'
