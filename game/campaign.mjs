import {animals,firstFriend} from './rules.mjs'
import {princes,stops} from './town.mjs'

export const warning="There's an invading army of skeletons coming towards us, we need to prepare for war."
export const demand="The general demands all our pets and all our food. If we refuse, the skeletons will attack!"
export const protest="Please, don't surrender! They'll take me too. We can protect our friends together."
export const posts=[
 {name:'Fern Forest',icon:'🪵',x:-220,z:-135,ids:[11],job:'Lumber camp',order:'Could you take a beaver to Fern Forest? Together you could gather logs for our fence.'},
 {name:'Snowcap foothills',icon:'⛏️',x:-110,z:-245,ids:[45],job:'Iron mine',order:'A badger could dig up iron for your sword. Will you take one to the Snowcap foothills?'},
 {name:'Star Hill',icon:'🔭',x:57,z:-160,ids:[1,2,9,12,13,20,26,27,28,31],job:'Lookout post',order:'A bird could see the army from Star Hill. Would you take one up there to keep watch?'}
]
export const recruits=[
 {id:42,job:'Guard the gate',order:'Who better than a rhino to guard the castle gate?'},
 {id:44,job:'Scout the flanks',order:'I bet a tiger from Jade Jungle could catch even the fastest scout!'},
 {id:40,job:'Protect the pets',order:'An elephant could shelter our smallest friends. Shall we ask one to help?'}
]
export const sewingOrder='I found some uniform patterns for you. Shall we pick one out in the sewing room?'
export const practiceOrder='I set up three straw targets on the training field. Would you like to try knocking them down on your bike?'
export const uniforms=[
 {title:'Roman legionary',icon:'🏛️',style:9,main:'#a22c34',trim:'#eecb80',metal:'#ffcb67'},
 {title:'Medieval knight',icon:'🛡️',style:6,main:'#42679e',trim:'#ebeaff',metal:'#c7dff5'},
 {title:'Napoleonic hussar',icon:'🎖️',style:6,main:'#236063',trim:'#ca3542',metal:'#ffd468'},
 {title:'1860s cavalry',icon:'🤠',style:6,main:'#22345a',trim:'#edb14c',metal:'#ebbf57'},
 {title:'1940s field service',icon:'🪖',style:6,main:'#64613e',trim:'#b1a478',metal:'#c19449'},
 {title:'Modern camouflage',icon:'🌿',style:6,main:'#657347',trim:'#384532',metal:'#ad9d71'}
]
/// <summary>Start once at the castle, even if a front basket crossed 25 or the wedding came later.</summary>
export function beginCampaign(s){
 if(!s.siege&&s.spouse&&!s.ball&&!s.guest&&s.pets.length>=25)
  s.siege={stage:'warning',posts:[],uniform:null,trained:false,recruits:[]}
 return s.siege
}
/// <summary>Resolve the current task against the live household. A pet visiting town can be called home.</summary>
export function assignment(s){
 const w=s.siege
 if(w?.stage!=='prepare')return null
 const post=posts[w.posts.length],recruit=recruits[w.recruits.length]
 if(!post&&w.uniform==null)return {job:'Sew a uniform',icon:'🧵',order:sewingOrder}
 if(!post&&!w.trained)return {job:'Sword practice',icon:'⚔️',order:practiceOrder}
 const ids=post?.ids||[recruit.id]
 const i=s.pets.findIndex(q=>ids.includes(q.id))
 return {...(post||recruit),post,i,icon:post?.icon||animals[recruit.id].label.split(' ')[0],
  teacher:i<0?firstFriend(s,animals[ids[0]]):null}
}
/// <summary>Keep a ride tied to the actual passenger, including across a reload.</summary>
export function trip(s){
 const w=s.siege,post=posts[w?.posts.length]
 if(w?.stage==='prepare'&&w.riding&&post?.ids.includes(s.pets[s.carry]?.id))return post
}
/// <summary>Finish a work site only in reach of its marker with the right pet.</summary>
export function buildPost(s,p){
 const post=trip(s)
 if(!post||p.inside||Math.hypot(p.x-post.x,p.z-post.z)>5)return false
 s.siege.posts.push(s.carry)
 delete s.siege.riding
 delete s.carry
 return true
}
/// <summary>Dispatch a returning animal to the front line, then admit the messenger.</summary>
export function muster(s){
 const a=assignment(s)
 if(!a||a.id==null||a.i<0)return false
 delete s.pets[a.i].away
 s.siege.recruits.push(a.i)
 if(s.siege.recruits.length===recruits.length)s.siege.stage='messenger'
 return true
}
/// <summary>Only the third explicit confirmation can separate a household.</summary>
export function answer(s,surrender){
 const w=s.siege
 if(!['messenger','prince','pets'].includes(w.stage))return
 if(!surrender){w.stage='battle';return}
 if(w.stage!=='pets'){w.stage=w.stage==='messenger'?'prince':'pets';return}
 w.captured={pets:s.pets.splice(1),spouse:s.spouse}
 delete s.pets[0].away
 for(const key of ['spouse','carry','shopTrip','goalSite','pendingSite','lastBall','ball','guest','frontGuest','legacyFoods','legacyColors'])delete s[key]
 // Even shelves hold food. Yarn, decorations and metal stay at home.
 for(let i=0;i<s.stock.length;i+=2)s.stock[i]=0
 s.bag.fill(0)
 s.successes=[];s.hearts={};s.goal=s.pets[0].id===0?1:0
 w.stage='taken'
}
/// <summary>Launch a counterattack only when the player chooses to ride out with a new team.</summary>
export function rescue(s){
 if(s.siege?.stage!=='lost'||s.pets.length<24||s.guest)return false
 s.siege.stage='rescue'
 return true
}
/// <summary>Free every captive once, retaining the new friends and the original order of adoption.</summary>
export function victory(s,allies){
 const w=s.siege
 if(!['rescue','battle'].includes(w.stage))return false
 w.honors=(allies?allies.map(a=>a.q):s.pets.filter(q=>!q.away)).map(q=>q.name)
 if(w.captured){
  for(const q of w.captured.pets)delete q.away
  s.pets.splice(1,0,...w.captured.pets)
  s.spouse=w.captured.spouse
  delete w.captured
  s.successes=[...new Set([...(s.successes||[]),'wedding'])]
  w.stage='reunion'
 }else w.stage='capture'
 w.victoryCount=s.pets.length
 delete s.carry
 s.goal=animals.find(a=>!s.pets.some(q=>q.id===a.id))?.id??-1
 delete s.goalSite;delete s.pendingSite
 return true
}
/// <summary>Reject incomplete story checkpoints and invalid identities in imported backups.</summary>
export function validCampaign(s,petOk){
 const w=s.siege
 if(w==null)return true
 if(!['warning','march','prepare','messenger','prince','pets','battle','capture','taken','lost','rescue','reunion','won'].includes(w.stage))return false
 const lost=['taken','lost','rescue'].includes(w.stage)
 if(lost!==!!w.captured||lost===!!s.spouse||!s.pets.length)return false
 if(lost&&(!princes.includes(stops[w.captured.spouse])||!Array.isArray(w.captured.pets)||!w.captured.pets.every(petOk)))return false
 if(w.honors&&(!Array.isArray(w.honors)||!w.honors.every(n=>typeof n==='string'&&n.length<=64)))return false
 if(!Array.isArray(w.posts)||!Array.isArray(w.recruits)||w.posts.length>3||w.recruits.length>3)return false
 if(w.uniform!=null&&(!Number.isInteger(w.uniform)||!uniforms[w.uniform]))return false
 if(typeof w.trained!=='boolean'||w.trained&&w.uniform==null||w.uniform!=null&&w.posts.length!==posts.length)return false
 if(w.recruits.length&&!w.trained)return false
 if(['warning','march'].includes(w.stage)&&w.posts.length)return false
 if(['prepare','warning','march'].includes(w.stage)!==(w.recruits.length<recruits.length))return false
 if(w.stage==='rescue'&&s.pets.length<24||w.visitJail&&w.stage!=='won')return false
 const roster=lost?[s.pets[0],...w.captured.pets]:s.pets
 return w.posts.every((n,i)=>Number.isInteger(n)&&posts[i].ids.includes(roster[n]?.id))&&
  w.recruits.every((n,i)=>Number.isInteger(n)&&recruits[i].id===roster[n]?.id)
}
