import {animals,foods,fillings,goods,icon as fallback} from './rules.mjs'

// The order sets the four choices offered after each new friendship.
const nameSymbols={
 Pip:'#3166a4',Maple:'🍁',Daisy:'🌼',Bean:'#94502f',
 Lulu:'#8850ad',Peach:'🍑',Poppy:'#bf3543',Coco:'#885033',
 Mochi:'#b73778',Sunny:'☀️',Fig:'#654291',Pickle:'#307749'
}
export const petNames=Object.keys(nameSymbols)
/// <summary>Keep a pet's picture tied to its name, independent of its position on the menu.</summary>
export function nameBadge(name){
 const symbol=nameSymbols[name]
 return symbol.startsWith('#')
  ?'<span class="initial" aria-hidden="true" style="background-color:'+symbol+'">'+name[0]+'</span>'
  :'<span class="nameEmoji" aria-hidden="true">'+symbol+'</span>'
}
/// <summary>Pair a name with the same picture on the ride home and in the castle.</summary>
export function petLabel(name){return nameBadge(name)+' '+name}

/// <summary>Address equal tiles on one transparent illustration sheet.</summary>
function tile(sheet,index){
 return '<span aria-hidden="true" class="picture '+sheet+'" style="background-position:'+index%5*25+'% '+Math.floor(index/5)*25+'%"></span>'
}

const illustrations=new Map()
/// <summary>Illustrate the layers of the nine sandwich recipes in the same colors as their serving models.</summary>
function sandwich(filling){
 let layers=filling.map((c,i)=>'<path fill="'+c+'" d="M5 0H58V'+(22/filling.length+1)+'H5Z" transform="translate(0 '+(22+i*22/filling.length)+')"/>').join('')
 return '<svg class="picture" aria-hidden="true" viewBox="0 0 64 64"><g transform="rotate(-9 32 32)"><rect x="3" y="16" width="58" height="38" rx="7" fill="#8a4722"/>'+layers+'<rect x="4" y="43" width="56" height="9" rx="4" fill="#ffc86c"/><path d="M5 24Q0 18 9 14L45 5Q52 4 56 11L60 22Q61 26 56 26H9Z" fill="#ffdda0" stroke="#bc6725" stroke-width="3"/><path d="M30 16l5 1m8-5 3 3" stroke="#de8a34" stroke-width="3"/></g></svg>'
}
foods.forEach((label,i)=>illustrations.set(label,i<21?tile('pantry',i):sandwich(fillings[i-21])))
goods.forEach((label,i)=>illustrations.set(label,tile(i<20?'harvest':'treasures',i%20)))
animals.forEach(a=>illustrations.set(a.label,'<img class="friend" alt="" src="./friends/'+a.id+'.webp">'))
const symbols={'📖':tile('pantry',21),'💰':tile('pantry',22),'💕':tile('pantry',23),'🥪':tile('pantry',0)}
for(let [sheet,keys] of [['harvest',['🚲','🍳','🧵','👗','🌷']],['treasures',['🏰','🛍️','🦋','🐾','🌱']]]){
 keys.forEach((key,i)=>symbols[key]=tile(sheet,20+i))
}
const pictograms=new RegExp(Object.keys(symbols).join('|'),'gu')
/// <summary>Match the picture in the book to the same food or material in every room.</summary>
export function icon(label){return illustrations.get(label)??fallback(label)}
/// <summary>Decorate the display copy only. Accessible names and save labels remain plain text.</summary>
export function illustrated(text){return text.replace(pictograms,key=>symbols[key])}
