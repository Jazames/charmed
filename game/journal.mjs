import {animals,canPrepare,homeSite,zones,word} from './rules.mjs'
import {sites,occupiedSites} from './world.mjs'
import {stops,princes} from './town.mjs'
import {firstHerb} from './habitats.mjs'

/// <summary>Match the plant atlas in habitats.mjs, in texture order.</summary>
export const herbs=[
 ['Berry bush','🍓','Look for low clusters of red berries among the leaves.'],
 ['Fern','🌿','Long green fronds grow in the shade.'],
 ['Daisy','🌼','Find the ring of white petals around a golden center.'],
 ['Rose','🌹','A garden flower with layers of curled petals.'],
 ['Scrub','🌾','Low bushes can grow on dry, sandy ground.'],
 ['Agave','🪴','Thick pointed leaves hold water for dry days.'],
 ['Wild grass','🌾','Listen for the rustle of tall seed heads.'],
 ['Poppy','🌺','Bright petals stand out against the grass.'],
 ['Snow flower','❄️','A small pale bloom among the snowy hills.'],
 ['Holly','🍃','Look for bright berries and spiky green leaves.'],
 ['Bluebell','🪻','Tiny flowers hang like bells.'],
 ['Fireweed','🌸','Pink blossoms climb a tall stalk.'],
 ['Hibiscus','🌺','Big open flowers brighten the warm parts of the valley.'],
 ['Rush','🌾','Slender stems grow in damp ground.'],
 ['Water lily','🪷','Wide, flat leaves spread across the water.'],
 ['Hydrangea','💐','Many little flowers make one big cluster.']
]
/// <summary>Regional siblings belong on the page for their actual location.</summary>
export function region(i){
 if(i>=40&&i<=44)return [1,3,6,7,8][i-40]
 if(i===53)return 3
 return sites[i].tier
}
/// <summary>Initialize older households and retain only valid page references from backups.</summary>
export function restoreJournal(s){
 const old=s.journal
 const journal=s.journal={sites:[],visits:[],plants:{}}
 if(Array.isArray(old?.sites))for(const i of old.sites)
  if(Number.isInteger(i)&&sites[i]&&!journal.sites.includes(i))journal.sites.push(i)
 for(const key of Object.keys(stops))
  if(Array.isArray(old?.visits)&&old.visits.includes(key)||s.spouse===key||s.hearts?.[key]||key==='bike'&&s.garage)journal.visits.push(key)
 for(let id=0;id<herbs.length;id++){
  const loc=old?.plants?.[id]
  if(validPin(loc))journal.plants[id]={x:loc.x,z:loc.z}
 }
 if(!validPin(s.mapPin))delete s.mapPin
 if(!Number.isInteger(s.plannedSite)||!sites[s.plannedSite])delete s.plannedSite
 return journal
}
/// <summary>Keep pins within the rideable valley, even when importing a save.</summary>
export function validPin(p){
 return Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&Math.abs(p.x)<384&&Math.abs(p.z)<384
}
/// <summary>Record visits once, including free services and conversations without gifts.</summary>
export function visit(s,vendor){
 const book=s.journal||restoreJournal(s)
 const key=Object.keys(stops).find(k=>stops[k]===vendor)
 if(key&&!book.visits.includes(key))book.visits.push(key)
}
/// <summary>Sample the same nearby creatures as the thought bubbles and only the adjacent herb cells.</summary>
export function observe(s,p,entries,clusters){
 const book=s.journal||restoreJournal(s)
 for(const e of entries){
  if(e.adopted||book.sites.includes(e.i))continue
  if(Math.hypot(p.x-e.a.x-e.dx,p.z-e.a.z-e.dz)<23)book.sites.push(e.i)
 }
 if(!s.spouse&&!s.siege?.captured)for(const person of princes)if(Math.hypot(person.x-p.x,person.z-p.z)<12&&stops[s.spouse]!==person)visit(s,person)
 for(let x=Math.floor((p.x-6)/22);x<=Math.floor((p.x+6)/22);x++)
  for(let z=Math.floor((p.z-6)/22);z<=Math.floor((p.z+6)/22);z++){
   const plants=clusters.get(x+'/'+z+'/herbs')
   if(!plants)continue
   for(const plant of plants){
    const id=plant.type-firstHerb
    if(!book.plants[id]&&!plant.cleared&&(plant.x-p.x)**2+(plant.z-p.z)**2<36)
     book.plants[id]={x:plant.x,z:plant.z}
   }
  }
}
/// <summary>Index individual sightings separately from tips for attainable species.</summary>
export function volumes(s){
 const journal=s.journal||restoreJournal(s)
 const taken=occupiedSites(s)
 for(const i of taken)if(!journal.sites.includes(i))journal.sites.push(i)
 const pages=animals.filter(a=>canPrepare(s,a)||journal.sites.some(i=>sites[i].id===a.id)||s.goal===a.id)
 const areas=zones.map((name,id)=>({id,name,pins:journal.sites.filter(i=>region(i)===id)}))
 const maps=areas.filter(r=>!r.id||r.pins.length||pages.some(a=>region(homeSite(a.id))===r.id))
 const people=Object.keys(stops).filter(k=>princes.includes(stops[k]))
 const stores=Object.keys(stops).filter(k=>!people.includes(k))
 const plants=Object.keys(journal.plants).map(Number)
 const books=[
  ['Animals','🐾','#833251',pages.map(a=>({id:a.id,title:word(a.label),animal:a}))],
  ['Places','🧭','#1b675e',[...maps.map(r=>({id:r.id,title:r.name,map:r})),...stores.map(k=>({id:k,title:stops[k].name,store:k}))]],
  ['People','👑','#4c4380',people.map(k=>({id:k,title:stops[k].name,person:k}))],
  ['Plants','🌿','#47692f',plants.length?plants.map(i=>({id:i,title:herbs[i][0],plant:i})):[{title:'Field notes'}]]
 ]
 if(s.siege)books.push(['Wartime preparations','⚔','#853720',['Castle defense','Supply posts','Uniform & training','Animal recruits'].map((title,id)=>({title,id,war:id}))])
 return books.map(([title,seal,color,pages])=>({title,seal,color,pages}))
}
