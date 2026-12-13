export const colors=['#f54f87','#4497ff','#ffbe24','#54c78b','#bc78ed','#f56741','#26cdd4','#fcf4e5','#384881','#a1d541','#af6e48','#e74645']
export const shades=['Rose','Sky blue','Gold','Mint','Lilac','Orange','Turquoise','Cream','Midnight','Lime','Cocoa','Cherry']
export const styles=['Dress','Jeans & crop top','Baggy pants','Shorts','Skirt','Ballgown','Business suit','Overalls','Tutu','Cape']
styles.push('Regency promenade','Victorian rose','Mill worker','Edwardian tea','1920s jazz','1940s tailored','1950s swing','1980s pop','Y2K denim','2020s streetwear','Stone Age scout','Roman stola','Greek chiton','Norse apron dress','Indian lehenga','Chinese hanfu','Japanese kimono','Indian sari','Chinese qipao','Summer yukata')
export const styleIcons=['🌼','👖','👟','🩳','🎀','👑','💼','🧑‍🌾','🩰','🦸','🪭','🌹','🧵','☕','🎷','👜','🍒','🎧','🦋','🛹','🐾','🏛️','🌿','⛵','🪷','🏮','🌸','🦚','🧧','🎐']
/// <summary>Keep all original save keys valid when adding newer collections.</summary>
export const garment=(color,style)=>style<10?color*10+style:120+(style-10)*12+color
export const garmentColor=k=>k<120?Math.floor(k/10):k%12
export const garmentStyle=k=>k<120?k%10:Math.floor(k/12)
export const zones=['Bell Town','Clover Fields','Ripple River','Fern Forest','Sunny Sands','Snowcap','Shell Beach','Lotus Marsh','Peach Grove','Star Meadow']
export const goods=[
'🍓 Berry','🧶 Yarn','🌾 Wheat','🌸 Petals',
'🥛 Milk','🧵 Thread','🥕 Carrot','🌻 Sunflower',
'🍯 Honey','🌿 Flax','🍏 Apple','💐 Lavender',
'🥭 Mango','🪶 Feather','🍌 Banana','🍊 Tangerine',
'🌵 Pear','🧣 Cotton','🌽 Corn','💎 Crystal',
'🫐 Blueberry','☁️ Fleece','🧊 Ice','❄️ Snowflake',
'🥥 Coconut','🐚 Shell','🍍 Pineapple','🔷 Sapphire',
'🍄 Mushroom','🪷 Silk','🍚 Rice','🍃 Leaf',
'🍑 Peach','🧸 Velvet','🍫 Chocolate','🌹 Rose',
'🍒 Cherry','🌟 Starlight','🍋 Lemon','🌈 Rainbow']
export const foods=['🥪 PB and J','🥞 Berry pancakes','🍞 Berry bread','🥣 Carrot soup','🧁 Milk muffin','🥧 Apple pie','🍯 Honey apple','🍹 Mango shake','🍌 Banana split','🌮 Corn taco','🍿 Popcorn','🍧 Snow cone','🧊 Berry ice','🍨 Coconut sundae','🍍 Fruit salad','🍙 Rice ball','🍲 Mushroom stew','🍰 Peach cake','🍪 Cookie','🍭 Cherry pop','🍋 Lemonade']
const rows=[
['🐿️ Squirrel',-3,25,'bb582b'],['🐦 Pigeon',4,19,'8394c2'],['🐦 Raven',-9,10,'343052'],['🐿️ Chipmunk',11,5,'df883e'],
['🐇 Rabbit',-37,18,'f9eedb'],['🦬 Bison',-55,7,'854528'],['🐑 Sheep',-66,26,'fff6e4'],['🐄 Cow',-44,35,'fffbef'],
['🐸 Frog',31,15,'73ca41'],['🦆 Duck',37,29,'309870'],['🦦 Otter',31,-22,'a96236'],['🦫 Beaver',37,-45,'8f5235'],
['🦜 Parrot',-40,-34,'ec404b'],['🦉 Owl',-61,-22,'a16d50'],['🦊 Fox',-72,-46,'f97532'],['🦝 Raccoon',-46,-55,'8892a2'],
['🐪 Camel',61,0,'e3a960'],['🦊 Fennec',75,16,'f6ca88'],['🦎 Gecko',84,-10,'99d23a'],['🐢 Tortoise',57,-23,'8fb255'],
['🐧 Penguin',-11,-78,'28385d'],['🐻 Polar bear',12,-84,'fffffa'],['🦭 Seal',22,-65,'99b2c9'],['🐺 Arctic wolf',-25,-68,'cdd7ee'],
['🐢 Sea turtle',56,56,'4dafa0'],['🦀 Crab',77,43,'ef5437'],['🦩 Flamingo',87,70,'ff87ab'],['🦜 Macaw',61,82,'267ece'],
['🦢 Swan',54,-61,'fffbee'],['🐸 Tree frog',72,-43,'8ae649'],['🐊 Crocodile',85,-78,'49ad78'],['🦆 Mallard',61,-87,'367957'],
['🦌 Deer',-48,61,'cc8450'],['🦔 Hedgehog',-72,53,'985530'],['🐼 Panda',-85,79,'fff5de'],['🐈 Kitten',-56,86,'f39a47'],
['🐴 Pony',-13,-29,'b97552'],['🐕 Puppy',10,-37,'cd7540'],['🐇 Moon bunny',-6,-49,'d4b7fb'],['🦄 Unicorn',20,-52,'fff6fc']]
/// <summary>Every four friends supply the next two recipes and dye. Starter preferences match the first outfit.</summary>
export const animals=rows.map(([label,x,z,tint],id)=>({id,label,x:x*4,z:z*4,tint:'#'+tint,tier:Math.floor(id/4),food:id<4?0:Math.floor(id/4)*2-1+id%2}))
/// <summary>Create an independent household.</summary>
export function fresh(){
 return {mapVersion:2,color:0,start:0,style:0,hair:0,cut:0,skin:0,closet:[],pets:[],stock:goods.map(()=>0),bag:foods.map(()=>0),coins:6,decor:[],music:true,sound:true,voice:true,assist:true,sensitivity:1,time:0,goal:0}
}
/// <summary>Return the favorite shade for this household.</summary>
export function favorite(s,a){return a.tier?a.tier:s.start}
// Pantry staples such as sugar and salt are always available.
const meals=[[],[0,2],[0,2],[4,6],[4,2],[10,2],[8,10],[12,4],[14,4],[16,18],[18],[20,22],[20,22],[24,22],[26,14],[30],[28,30],[32,2,4],[34,2],[36,8],[38,8]]
/// <summary>Resolve material identifiers for a food or color.</summary>
export function needs(type,i){
 if(!i)return []
 if(type==='food')return meals[i]
 let k=(i-1)*4
 return i===11?[37,39,35]:[k+1,k+3]
}
export const known=(s,list)=>list.every(i=>s.pets.some(p=>p.id===i))
export const ready=(s,list)=>list.every(i=>s.stock[i]>0)
/// <summary>Craft a meal or equip a permanent outfit. Reusing a garment is free.</summary>
export function make(s,type,i,style=0){
 let key=garment(i,style),owned=type==='cloth'&&s.closet.includes(key)
 let list=owned?[]:needs(type,i)
 if(!ready(s,list))return false
 for(let id of list)s.stock[id]--
 if(type==='food')s.bag[i]++
 else {if(!owned)s.closet.push(key);s.color=i;s.style=style}
 return true
}
/// <summary>Consume one matching meal only on successful friendship.</summary>
export function offer(s,a){
 if(s.color!==favorite(s,a)||!s.bag[a.food]||s.guest)return false
 s.bag[a.food]--
 s.guest={id:a.id,rare:!!s.rare?.includes(a.id)}
 return true
}
/// <summary>Deliver a passenger, award the first harvest and identify new patterns.</summary>
export function deliver(s){
 let p=s.guest
 if(!p?.name)return []
 let before=recipes(s)
 s.pets.push(p);s.stock[p.id]++;s.guest=null
 s.rare=s.rare?.filter(i=>i!==p.id)
 s.goal=animals.find(a=>!s.pets.some(q=>q.id===a.id))?.id??-1
 return recipes(s).filter(i=>!before.includes(i))
}
/// <summary>List discovered recipes and garment colors.</summary>
export function recipes(s){
 return [...foods.map((f,i)=>known(s,needs('food',i))?f:null),...shades.map((f,i)=>known(s,needs('cloth',i))?f:null)].filter(Boolean)
}
/// <summary>Produce each minute of play, with a separate shelf for every material.</summary>
export function tick(s,dt){
 let old=Math.floor(s.time/60);s.time+=dt
 if(Math.floor(s.time/60)>old)for(let p of s.pets)if(s.stock[p.id]<99)s.stock[p.id]++
}
export const job=id=>['Garden','Spinning room','Pantry','Dye garden'][id%4]
export const icon=label=>label.split(' ')[0]
export const word=label=>label.slice(label.indexOf(' ')+1)