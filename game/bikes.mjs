// A basket belongs to the rider. The two bike upgrades can be bought in either order.
export const city={id:'city',name:'City bike',color:'#126463',cost:0,detail:'Your original ride'}
export const electric={id:'electric',name:'Electric bike',color:'#4760b6',cost:8,electric:true,detail:'35% faster'}
export const mountain={id:'mountain',name:'Mountain bike',color:'#ba4834',cost:6,mountain:true,detail:'Full speed on grass'}
export const hybrid={id:'hybrid',name:'Electric mountain bike',color:'#763b95',cost:12,electric:true,mountain:true,detail:'Both upgrades'}
export const basket={id:'basket',name:'Front basket',cost:4,detail:'Carry two friends'}
export const catalog=[basket,electric,mountain,hybrid,city]

/// <summary>Older riders start on the original bike without needing to migrate their save.</summary>
export function bikeFor(s){
 return catalog.find(b=>b!==basket&&b.id===s.garage?.model)??city
}

export const ponyId=36
const horse={horse:true,name:'Pony'}

/// <summary>Keep a particular pony selected even if another resident leaves the roster.</summary>
export function ridingPony(s){
 if(s.mount==null)return
 return s.pets.find((q,i)=>q.id===ponyId&&(q.site??ponyId)===s.mount&&!q.away&&s.carry!==i)
}

/// <summary>Keep the bicycle and its upgrades available if the pony is away or being carried.</summary>
export function rideFor(s){return ridingPony(s)?horse:bikeFor(s)}

/// <summary>Saddle a resident or switch back to the last bike without losing a passenger.</summary>
export function selectRide(s,q){
 if(!q){delete s.mount;return}
 if(q.id!==ponyId||q.away||!s.pets.includes(q))return
 if(s.pets[s.carry]===q)delete s.carry
 s.mount=q.site??ponyId
}

/// <summary>Leave seats taken by new guests alone. A full bike clips a small side basket to the rack.</summary>
export function companionSeat(s){
 if(!s.guest)return {x:0,y:1.099,z:-.782}
 if(s.garage?.basket&&!s.frontGuest)return {x:0,y:1.253,z:.88}
 return {x:.57,y:.887,z:-.782}
}

/// <summary>Credit the first bike toward the pair, including when buying the other model separately.</summary>
export function price(s,item){
 const g=s.garage
 if(item===basket)return g?.basket?0:basket.cost
 if((!item.electric||g?.electric)&&(!item.mountain||g?.mountain))return 0
 if(g?.electric)return hybrid.cost-electric.cost
 if(g?.mountain)return hybrid.cost-mountain.cost
 return item.cost
}

/// <summary>Preview a purchase or a free model change without touching coins or the current bike.</summary>
export function fitting(s,item){
 const garage={...s.garage}
 if(item===basket)garage.basket=true
 else{
  garage.model=item.id
  if(item.electric)garage.electric=true
  if(item.mountain)garage.mountain=true
 }
 return garage
}

/// <summary>Charge once, then fit the selected model with all permanent accessories.</summary>
export function purchase(s,item){
 const cost=price(s,item)
 if(cost>s.coins)return false
 s.coins-=cost
 s.garage=fitting(s,item)
 if(item!==basket)selectRide(s)
 return true
}

/// <summary>Keep imported bike selections consistent with the parts actually owned.</summary>
export function validGarage(s){
 const g=s.garage
 if(g==null)return true
 if(typeof g!=='object'||Array.isArray(g))return false
 if(['electric','mountain','basket'].some(k=>g[k]!=null&&typeof g[k]!=='boolean'))return false
 const model=bikeFor(s)
 return (g.model??'city')===model.id&&price(s,model)===0
}

/// <summary>Show the same frame paint, tires and battery as the rotating shop display.</summary>
export function bikeIcon(item){
 if(item===basket)return '<svg class="bikeIcon" viewBox="0 0 80 48" aria-hidden="true" stroke="#824525" stroke-width="2.4" stroke-linejoin="round">'+
  '<path d="M25 20 Q40 -11 55 20" fill="none" stroke-width="4"/><path fill="#ffbe65" d="M15 16H65L58 43H22Z"/>'+
  '<path d="M17 24H63M20 33H60M26 16L30 43M54 16L50 43M40 16V43"/><rect x="12" y="13" width="56" height="7" rx="3.5" fill="#d97735"/></svg>'
 const tire=item.mountain?4:2.5
 return '<svg class="bikeIcon" viewBox="0 0 80 48" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
  '<g stroke="#3b2941" stroke-width="'+tire+'"><circle cx="16" cy="31" r="13"/><circle cx="64" cy="31" r="13"/></g>'+
  '<path stroke="'+item.color+'" stroke-width="3.8" d="M30 11 16 31H39L29 8M39 31 55 13 64 31 52 5M31 14H55"/>'+
  '<path stroke="#68394a" stroke-width="4" d="M23 7H34M51 5H58"/><circle cx="39" cy="31" r="4" fill="#df9848"/>'+
  (item.electric?'<path fill="#ffcf41" stroke="#99592b" d="M48 1 34 20H41L37 31 54 12H46Z"/>':'')+'</svg>'
}
