import {animals,foods,goods,icon as fallback} from './rules.mjs'

/// <summary>Address equal tiles on one transparent illustration sheet.</summary>
function tile(sheet,index){
 return '<span aria-hidden="true" class="picture '+sheet+'" style="background-position:'+index%5*25+'% '+Math.floor(index/5)*25+'%"></span>'
}

const illustrations=new Map()
foods.forEach((label,i)=>illustrations.set(label,tile('pantry',i)))
goods.forEach((label,i)=>illustrations.set(label,tile(i<20?'harvest':'treasures',i%20)))
const portraits=new Set([8,14,17,23,26,28,29])
animals.forEach(a=>illustrations.set(a.label,'<img class="friend" alt="" src="./friends/'+a.id+(portraits.has(a.id)?'b':'')+'.webp">'))
const symbols={'📖':tile('pantry',21),'💰':tile('pantry',22),'💕':tile('pantry',23),'🥪':tile('pantry',0)}
for(let [sheet,keys] of [['harvest',['🚲','🍳','🧵','👗','🌷']],['treasures',['🏰','🛍️','🦋','🐾','🌱']]]){
 keys.forEach((key,i)=>symbols[key]=tile(sheet,20+i))
}
const pictograms=new RegExp(Object.keys(symbols).join('|'),'gu')
/// <summary>Match the picture in the book to the same food or material in every room.</summary>
export function icon(label){return illustrations.get(label)??fallback(label)}
/// <summary>Decorate the display copy only. Speech and save labels remain plain text.</summary>
export function illustrated(text){return text.replace(pictograms,key=>symbols[key])}
