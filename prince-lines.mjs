import {foods,shades,favorite} from './game/rules.mjs'
import {sites} from './game/world.mjs'
import {posts,recruits,sewingOrder,practiceOrder} from './game/campaign.mjs'
import {greetings,reports,sentences,invitation,foodThanks,packed,preference,outfitIdea,foodGift,outfitGift,findFriend,pack} from './game/dialogue.mjs'

/// <summary>Collect every possible sentence once, including regional squirrels and swapped starting colors.</summary>
export function voiceScript(){
 const core=new Set([
  ...Object.values(greetings),...reports,...posts.map(p=>p.order),...recruits.map(r=>r.order),sewingOrder,practiceOrder,
  ...sites.flatMap(a=>[invitation(a),findFriend(a),...shades.map((_,start)=>preference(a,favorite({start},a)))]),
  ...shades.flatMap((_,i)=>[outfitGift(i),...['wearing','closet','locked','sew'].map(kind=>outfitIdea(i,kind))]),
  ...foods.flatMap((_,i)=>[foodThanks(i),packed(i),foodGift(i),pack(i),pack(i,true)])
 ].flatMap(sentences))
 return [...core]
}
