import {animals,foods,shades} from './game/rules.mjs'
import {sites} from './game/world.mjs'
import {posts,recruits,sewingOrder,practiceOrder} from './game/campaign.mjs'
import {greetings,reports,sentences,invitation,foodThanks,packed,discovery,wear,foodGift,outfitGift,findFriend,pack} from './game/dialogue.mjs'

/// <summary>Collect every possible sentence once, including regional squirrels and swapped starting colors.</summary>
export function voiceScript(){
 const core=new Set([
  ...Object.values(greetings),...reports,...posts.map(p=>p.order),...recruits.map(r=>r.order),sewingOrder,practiceOrder,
  ...animals.flatMap(a=>[invitation(a),findFriend(a,true),findFriend(a,false)]),...sites.map(discovery),
  ...shades.flatMap((_,i)=>[wear(i),outfitGift(i)]),
  ...foods.flatMap((_,i)=>[foodThanks(i),packed(i),foodGift(i),pack(i)])
 ].flatMap(sentences))
 return [...core]
}
