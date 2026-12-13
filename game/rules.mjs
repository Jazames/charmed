export const colors=['#f54f87','#4497ff','#ffbe24','#54c78b','#bc78ed','#f56741','#26cdd4','#fcf4e5','#384881','#a1d541','#af6e48','#e74645']
export const shades=['Rose','Sky blue','Gold','Mint','Lilac','Orange','Turquoise','Cream','Midnight','Lime','Cocoa','Cherry']
export const styles=['Dress','Jeans & crop top','Baggy pants','Shorts','Skirt','Ballgown','Business suit','Overalls','Tutu','Cape']
styles.push('Regency promenade','Victorian rose','Mill worker','Edwardian tea','1920s jazz','1940s tailored','1950s swing','1980s pop','Y2K denim','2020s streetwear','Stone Age scout','Roman stola','Greek chiton','Norse apron dress','Indian lehenga','Chinese hanfu','Japanese kimono','Indian sari','Chinese qipao','Summer yukata')
export const styleIcons=['🌼','👖','👟','🩳','🎀','👑','💼','🧑‍🌾','🩰','🦸','🪭','🌹','🧵','☕','🎷','👜','🍒','🎧','🦋','🛹','🐾','🏛️','🌿','⛵','🪷','🏮','🌸','🦚','🧧','🎐']
/// <summary>Keep all original save keys valid when adding newer collections.</summary>
export const garment=(color,style)=>style<10?color*10+style:120+(style-10)*12+color
export const garmentColor=k=>k<120?Math.floor(k/10):k%12
export const garmentStyle=k=>k<120?k%10:Math.floor(k/12)
export const zones=['Bell Town & trail','Clover Fields','Ripple River','Fern Forest','Sunny Sands','Snowcap','Shell Beach','Lotus Marsh','Peach Grove','Star Meadow']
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
foods.push('🥪 Strawberry sandwich','🥪 Egg salad sandwich','🥪 Apple cheddar sandwich','🥪 Cucumber tea sandwich','🥪 Blueberry cream sandwich','🥪 Pineapple sandwich','🥪 Mushroom melt','🥪 Chocolate banana sandwich','🥪 Rainbow sandwich')
// Each filling carries the same colors in the book and on the 3D plate.
export const fillings=[
 ['#e63454','#fff6d6'],['#ffc437','#fff7ca','#5a9e40'],['#accc41','#ff952e'],
 ['#499444','#dfffaa','#fff4df'],['#6153b8','#fffdfa','#9668b6'],['#ffcc24','#e76247'],
 ['#93513a','#ffb930','#925238'],['#723521','#ffe06a','#723521'],
 ['#e83464','#ffb528','#5cbf63','#4d95ed','#a575cb']
]
const rows=[
['🐿️ Squirrel',-3,25,'bb582b'],['🐦 Pigeon',4,19,'8394c2'],['🐦 Raven',-9,10,'343052'],['🐿️ Chipmunk',-38,-19,'df883e'],
['🐇 Rabbit',-37,18,'f9eedb'],['🦬 Bison',-55,7,'854528'],['🐑 Sheep',-66,26,'fff6e4'],['🐄 Cow',-44,35,'fffbef'],
['🐸 Frog',31,15,'73ca41'],['🦆 Duck',37,29,'309870'],['🦦 Otter',31,-22,'a96236'],['🦫 Beaver',37,-45,'8f5235'],
['🦜 Parrot',-40,-34,'ec404b'],['🦉 Owl',-61,-22,'a16d50'],['🦊 Fox',-72,-46,'f97532'],['🦝 Raccoon',-46,-55,'8892a2'],
['🐪 Camel',61,0,'e3a960'],['🦊 Fennec',75,16,'f6ca88'],['🦎 Gecko',84,-10,'99d23a'],['🐢 Tortoise',57,-23,'8fb255'],
['🐧 Penguin',-11,-78,'28385d'],['🐻 Polar bear',12,-84,'fffffa'],['🦭 Seal',22,-65,'99b2c9'],['🐺 Arctic wolf',-25,-68,'cdd7ee'],
['🐢 Sea turtle',56,56,'4dafa0'],['🦀 Crab',77,43,'ef5437'],['🦩 Flamingo',87,70,'ff87ab'],['🦜 Macaw',61,82,'267ece'],
['🦢 Swan',54,-61,'fffbee'],['🐸 Tree frog',72,-43,'8ae649'],['🐊 Crocodile',85,-78,'49ad78'],['🦆 Mallard',61,-87,'367957'],
['🦌 Deer',-48,61,'cc8450'],['🦔 Hedgehog',-72,53,'985530'],['🐼 Panda',-85,79,'fff5de'],['🐈 Kitten',-56,86,'f39a47'],
['🐴 Pony',-13,-29,'b97552'],['🐕 Puppy',10,-37,'cd7540'],['🐇 Moon bunny',-6,-49,'d4b7fb'],['🦄 Unicorn',20,-52,'fff6fc']]
// Each row pairs a color and a food with one lesson. Negative lessons teach colors.
// All teachers come before their pupils. The book groups four neighbors per spread.
const lessons=[
 [0,0,21],[0,0,-1],[1,0,-8],[8,21,1],
 [1,1,-3],[8,21,22],[3,1,2],[1,22,4],
 [3,4,3],[8,2,-2],[2,22,23],[3,3,5],
 [2,23,-5],[8,5,6],[5,4,7],[1,6,24],
 [5,7,-4],[4,24,8],[3,7,9],[2,6,10],
 [4,9,-6],[6,8,25],[1,10,11],[8,25,12],
 [6,12,-7],[5,9,26],[7,11,13],[2,26,14],
 [7,13,-9],[9,14,15],[3,26,16],[6,15,27],
 [9,27,-10],[10,16,17],[7,15,18],[4,17,28],
 [10,28,-11],[11,18,19],[4,19,20],[11,20,29]
]
export const animals=rows.map(([label,x,z,tint],id)=>{
 const [shade,food,lesson]=lessons[id]
 return {id,label,x:x*4,z:z*4,tint:'#'+tint,tier:Math.floor(id/4),shade,food,lesson}
})
/// <summary>Swap the starting shade with rose so the first two friends always match and every dye still matters.</summary>
function palette(s,i){return i===0?s.start:i===s.start?0:i}
export function favorite(s,a){return palette(s,a.shade)}
/// <summary>Create an independent household.</summary>
export function fresh(){
 return {mapVersion:2,bookVersion:2,color:0,start:0,style:0,hair:0,cut:0,skin:0,closet:[],pets:[],stock:goods.map(()=>0),bag:foods.map(()=>0),coins:6,decor:[],music:true,sound:true,assist:true,sensitivity:1,time:0,goal:0}
}
/// <summary>Look up the permanent pattern or recipe taught by a friend.</summary>
export function lesson(s,a){
 return a.lesson<0?shades[palette(s,-a.lesson)]:foods[a.lesson]
}
/// <summary>Keep every outfit, packed meal and formerly discovered recipe when opening an older save.</summary>
export function upgrade(s){
 if(s.bookVersion===2)return
 const meals=[[],[0,2],[0,2],[4,6],[4,2],[10,2],[8,10],[12,4],[14,4],[16,18],[18],[20,22],[20,22],[24,22],[26,14],[30],[28,30],[32,2,4],[34,2],[36,8],[38,8]]
 const known=ids=>ids.every(id=>s.pets.some(q=>q.id===id))
 s.legacyFoods=meals.flatMap((ids,i)=>s.bag[i]||known(ids)?[i]:[])
 s.legacyColors=colors.flatMap((_,i)=>i===0||known(i===11?[37,39,35]:[4*i-3,4*i-1])?[i]:[])
 s.bag=foods.map((_,i)=>s.bag[i]??0)
 s.bookVersion=2
}
/// <summary>Return the missing teacher, or null when the castle can make the item.</summary>
export function teacher(s,type,i){
 const food=type==='food'
 if(food?i===0||s.legacyFoods?.includes(i):i===s.start||s.legacyColors?.includes(i)||s.closet.some(k=>garmentColor(k)===i))return null
 const key=food?i:-palette(s,i)
 const a=animals.find(a=>a.lesson===key)
 return s.pets.some(q=>q.id===a.id)?null:a
}
/// <summary>Show only friends the rider can prepare for with the lessons already learned.</summary>
export function canPrepare(s,a){
 return !teacher(s,'cloth',favorite(s,a))&&!teacher(s,'food',a.food)
}
/// <summary>Walk back through missing lessons until there is an attainable friend.</summary>
export function firstFriend(s,a){
 let next
 while((next=teacher(s,'cloth',favorite(s,a))||teacher(s,'food',a.food)))a=next
 return a
}
/// <summary>Check both preferences before prompting the player to share a snack.</summary>
export function ready(s,a){
 return s.color===favorite(s,a)&&s.bag[a.food]>0
}
/// <summary>The castle provides the supplies. Learning the recipe or pattern once is enough.</summary>
export function make(s,type,i,style=0){
 if(teacher(s,type,i))return false
 if(type==='food')s.bag[i]++
 else{
  const key=garment(i,style)
  if(!s.closet.includes(key))s.closet.push(key)
  s.color=i;s.style=style
 }
 return true
}
/// <summary>Consume one matching meal only on successful friendship.</summary>
export function offer(s,a){
 if(s.guest||!ready(s,a))return false
 s.bag[a.food]--
 s.guest={id:a.id,rare:!!s.rare?.includes(a.id)}
 return true
}
/// <summary>Deliver a passenger, award the first harvest and identify new patterns.</summary>
export function deliver(s){
 let p=s.guest
 if(!p?.name)return []
 const first=!s.pets.some(q=>q.id===p.id)
 s.pets.push(p);s.stock[p.id]++;s.guest=null;delete s.goalSite
 s.rare=s.rare?.filter(i=>i!==p.id)
 s.goal=animals.find(a=>!s.pets.some(q=>q.id===a.id))?.id??-1
 return first?[lesson(s,animals[p.id])]:[]
}
/// <summary>Produce each minute of play, with a separate shelf for every material.</summary>
export function tick(s,dt){
 let old=Math.floor(s.time/60);s.time+=dt
 const harvests=Math.floor(s.time/60)-old
 if(harvests>0)for(let p of s.pets)if(s.stock[p.id]<99)s.stock[p.id]=Math.min(99,s.stock[p.id]+harvests)
}
export const job=id=>['Garden','Spinning room','Pantry','Dye garden'][id%4]
export const icon=label=>label.split(' ')[0]
export const word=label=>label.slice(label.indexOf(' ')+1)
