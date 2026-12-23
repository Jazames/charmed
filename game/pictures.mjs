import {realisticAnimals} from './animalStyle.mjs'
import {animals,foods,fillings,goods,icon as fallback,newest} from './rules.mjs'

// Existing save files and the first friendship keep the original names and badges.
const nameSymbols={
 Pip:'#3166a4',Maple:'🍁',Daisy:'🌼',Bean:'#94502f',
 Lulu:'#8850ad',Peach:'🍑',Poppy:'#bf3543',Coco:'#885033',
 Mochi:'#b73778',Sunny:'☀️',Fig:'#654291',Pickle:'#307749'
}
const badgeColors=['#305094','#8a3678','#196862','#974426','#6a489a','#8a3756','#386535','#465476']
const moreNames=[
 'Yuki','Amina','Ravi','Luz','Kofi','Mei','Niamh','Tala',
 'Sora','Mateo','Zuri','Linh','Arjun','Noor','Freya','Hana',
 'Chidi','Inés','Anika','Kai','Leila','Eira','Niko','Yara',
 'Akira','Esme','Rumi','Júlio','Imani','Sami','Priya','Minh',
 'Aiko','Diego','Amara','Dara','Nila','Milo','Aya','Luca',
 'Zola','Mina','Hugo','Omar','Maya','Rio','Róisín','Jin',
 'Asha','Koa','Nia','Leo','Fatima','Bao','Luna','Mika',
 'Zayd','Elio','Aroha','Idris','Suki','Anya','Jaya','Sol',
 'Remy','Nuru','Dalia','Téo','Hina','Paz','Bodhi','Saoirse',
 'Yuna','Amir','Kavi','Rosa','Binta','Lale','Sven','Tenzin',
 'Malik','Ari','Mira','Keiko','Zain','Davi','Joon','Alma',
 'Nala','Haru','Tariq','Quinn','Rani','Pia','Cleo','Indra',
 'Tavi','Selma','Naoki','Gael','Amani','Sana','Sofia','Lior',
 'Biscuit','Cricket','Willow','Pumpkin','Pepper','Button','Clover','Honey',
 'Hazel','Waffles','Juniper','Scout','Mabel','Gus','Sable','Archie',
 'Rosie','Chester','Olive','Teddy','Bonnie','Jasper','Millie','Alfie',
 'Violet','Penny','Henry','Oscar','Maisie','Benny','Ruby','Otis',
 'Winnie','Baxter','Stella','Angus','Murphy','Gracie','Finn','Sadie',
 'Marbles','Darcy','Belle','Charlie','Walter','Ellie','Frankie','Gemma',
 'Dexter','Pearl','Birdie','Ziggy','Tilly','Marigold','Max','Polly',
 'Toby','Domino','Oliver','Ginger','Cinnamon','Muffin','Brownie','Toffee',
 'Cookie','Peanut','Jellybean','Fluffy','Pretzel','Sprout','Buttercup','Acorn',
 'Nutmeg','Basil','Truffle','Blueberry','Sugar','Caramel','Snickers','Apricot',
 'Marshmallow','Cupcake','Sorbet','Taffy','Noodle','Pancake','Bagel','Sprinkles',
 'Banjo','Bubbles','Comet','Socks','Patches','Pebble','Cloud','Sparkle',
 'Fern','Dewdrop','Petal','Snowball','Bluebell','Sky','Puddle','Dusty',
 'Meadow','Rowan','River','Echo','Coral','Flora','Starling','Blossom',
 'Lily','Thistle','Ranger','Skipper'
]
moreNames.forEach((name,i)=>{nameSymbols[name]=badgeColors[(i*5+name.length)%badgeColors.length]})
export const petNames=Object.keys(nameSymbols)
// Mix both halves of the list without changing any saved name, badge or the first four suggestions.
const rest=petNames.slice(4),half=Math.ceil(rest.length/2)
const rotation=petNames.slice(0,4).concat(rest.map((_,i)=>rest[Math.floor(i/2)+(i%2)*half]))
/// <summary>Keep all assigned names out of the picker, including riders and wartime captives.</summary>
export function nameChoices(s){
 const taken=new Set([...s.pets,...(s.siege?.captured?.pets||[]),s.guest,s.frontGuest].map(p=>p?.name))
 const offered=new Set(Array.isArray(s.offeredNames)?s.offeredNames:[])
 const start=(s.pets.length*11+(newest(s)?.id||0)*7)%rotation.length
 const available=rotation.slice(start).concat(rotation.slice(0,start)).filter(name=>!taken.has(name))
 // Once all fresh options are shown, return to the oldest skipped suggestions first.
 const fresh=available.filter(name=>!offered.has(name))
 const returning=[...offered].filter(name=>available.includes(name))
 return fresh.concat(returning)
}
/// <summary>Remember the pages the player saw, keeping skipped options available at the back.</summary>
export function chooseName(s,choices,index){
 const name=choices[index]
 if(!name)return
 const shown=choices.slice(0,index-index%4+4)
 const previous=Array.isArray(s.offeredNames)?s.offeredNames:[]
 s.offeredNames=previous.filter(n=>petNames.includes(n)&&!shown.includes(n)).concat(shown)
 newest(s).name=name
}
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
/// <summary>Illustrate the layers of the sandwich recipes in the same colors as their serving models.</summary>
function sandwich(filling){
 let layers=filling.map((c,i)=>'<path fill="'+c+'" d="M5 0H58V'+(22/filling.length+1)+'H5Z" transform="translate(0 '+(22+i*22/filling.length)+')"/>').join('')
 return '<svg class="picture" aria-hidden="true" viewBox="0 0 64 64"><g transform="rotate(-9 32 32)"><rect x="3" y="16" width="58" height="38" rx="7" fill="#8a4722"/>'+layers+'<rect x="4" y="43" width="56" height="9" rx="4" fill="#ffc86c"/><path d="M5 24Q0 18 9 14L45 5Q52 4 56 11L60 22Q61 26 56 26H9Z" fill="#ffdda0" stroke="#bc6725" stroke-width="3"/><path d="M30 16l5 1m8-5 3 3" stroke="#de8a34" stroke-width="3"/></g></svg>'
}
foods.forEach((label,i)=>illustrations.set(label,i<21?tile('pantry',i):sandwich(fillings[i-21])))
goods.forEach((label,i)=>illustrations.set(label,i>=40?fallback(label):tile(i<20?'harvest':'treasures',i%20)))
const portraits=new Map(animals.map(a=>[a.label,a.id]))
const symbols={'📖':tile('pantry',21),'💰':tile('pantry',22),'💕':tile('pantry',23),'🥪':tile('pantry',0)}
for(let [sheet,keys] of [['harvest',['🚲','🍳','🧵','👗','🌷']],['treasures',['🏰','🛍️','🦋','🐾','🌱']]]){
 keys.forEach((key,i)=>symbols[key]=tile(sheet,20+i))
}
const pictograms=new RegExp(Object.keys(symbols).join('|'),'gu')
/// <summary>Match the picture in the book to the same food or material in every room.</summary>
export function icon(label){
 const id=portraits.get(label)
 if(id!=null)return '<img class="friend" alt="" src="./friends/'+(realisticAnimals?'':'classic/')+id+'.webp?coat=3">'
 return illustrations.get(label)??fallback(label)
}
/// <summary>Decorate the display copy only. Accessible names and save labels remain plain text.</summary>
export function illustrated(text){return text.replace(pictograms,key=>symbols[key])}
