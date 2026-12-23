import {word,foods,shades,zones,favorite,teacher,garmentColor} from './rules.mjs'

export const greetings={
 goingHome:"I'm going home.",
 homeRide:"I'm glad you're home! Shall we go for a ride, or would you like to dance?",
 homeDance:"I've been hoping for a dance with you. May I?",
 dance:'I love this song. May I have this dance?',
 again:"There you are! I'm so glad you came back.",
 hello:'Oh, hello there!',
 meet:"It's lovely to meet you.",
 date:'I saved this dance for you.',
 snack:'Did you bring something for us to share?',
 empty:"We could pack a snack together at the castle.",
 flowers:"These are beautiful! I'll put them by my window.",
 pet:"I'll take good care of our little friend.",
 anotherDance:'Could I thank you with a dance?',
 help:"Shall we try a whistle? I'll help if our friend gets shy.",
 retry:"Let's give our friend another chance to say hello.",
 victory:"We did it! I've captured the general, and all our friends are safe."
}
export const reports=[
 'Look at all those logs! Thanks to you and the beavers, we can build a fence around the castle.',
 'The badgers found iron! Now we can make you a fine sword.',
 'Our birds can see the whole mountain pass from here. They will tell us when the army gets close.'
]
/// <summary>Share complete spoken sentences across all combinations of friends, clothes and food.</summary>
export function sentences(text){return text.split(/(?<=[.!?])\s+/)}
/// <summary>Give a singular noun the right indefinite article.</summary>
function one(name){return (/^[aeiou]/.test(name)?'an ':'a ')+name}
/// <summary>Keep food names natural in mid-sentence, including servings and plurals.</summary>
function snack(i){
 const name=word(foods[i]).toLowerCase()
 if(!i)return 'a PB and J sandwich'
 return [1,2,3,5,10,12,14,16,17,20].includes(i)?'some '+name:one(name)
}
/// <summary>Invite the rider to explore a habitat together.</summary>
export function invitation(a){
 const place=a.tier===0?'near Bell Town':'in '+zones[a.tier]
 return 'I spotted '+one(word(a.label).toLowerCase())+' '+place+'. Would you like to ride there together?'
}
/// <summary>Thank the princess for sharing a snack.</summary>
export function foodThanks(i){
 return 'Thank you for the '+(i?word(foods[i]).toLowerCase():'PB and J sandwich')+'!'
}
/// <summary>Tell the princess what the prince put in her bag.</summary>
export function packed(i){return 'I saved '+snack(i)+' for you, too.'}
/// <summary>Describe the color of the actual encounter, including regional squirrels.</summary>
export function preference(a,color){
 return 'The '+word(a.label).toLowerCase()+' likes '+shades[color].toLowerCase()+'.'
}
/// <summary>Suggest sewing only if the shade is unlocked and the wardrobe needs it.</summary>
export function outfitIdea(color,kind){
 const shade=shades[color].toLowerCase()
 if(kind==='wearing')return "You're wearing just the right color!"
 if(kind==='closet')return 'Remember that '+shade+' outfit you made? It would be perfect!'
 if(kind==='locked')return "I think I can help you find something in that color."
 return 'This would be a lovely chance to sew a new '+shade+' dress.'
}
/// <summary>Recommend a treat or notice that the rider has already packed it.</summary>
export function pack(i,packed=false){
 return packed?'You even brought '+snack(i)+' to share!':'I bet our friend would love '+snack(i)+'.'
}
/// <summary>Use the same kind of advice on outings and when recruiting castle defenders.</summary>
export function advice(s,a,outing=false){
 const color=favorite(s,a),food=!!s.bag[a.food]
 const kind=s.color===color?'wearing':s.closet.some(k=>garmentColor(k)===color)?'closet':
  teacher(s,'cloth',color)?'locked':'sew'
 const lines=[preference(a,color),outfitIdea(color,kind),pack(a.food,food)]
 if(outing&&(kind!=='wearing'||!food))lines.push(greetings.help)
 return lines.join(' ')
}
/// <summary>Offer one serving after a missed whistle.</summary>
export function foodGift(i){return 'I brought '+snack(i)+' just in case.'}
/// <summary>Give a matching outfit when the rider needs a different color.</summary>
export function outfitGift(i){return 'I found '+one(shades[i].toLowerCase())+' outfit for you.'}
/// <summary>Explain why a different friend comes first in a chain of lessons.</summary>
export function findFriend(a){
 return 'The '+word(a.label).toLowerCase()+' can teach us what we need first.'
}

/// <summary>Keep each voyage speech in a single take, including the pauses between thoughts.</summary>
export const voyageLines={
 found:"Come look through my telescope! See that little green planet? I think those dark patches might be jungles.",
 clue:"The queen sent those skeletons, and now she's found strange animals. Do you think she saw our green planet too?",
 optics:"Could you bring me a crystal from the mine and the big lens from Star Hill? Then we could take a closer look.",
 survey:"Look! That's a river winding through the trees. And something just splashed! Shall we send a little rocket to take pictures?",
 port:"The beavers can cut beams for a launch tower. The badgers can make iron plates for our rocket.",
 first:"Oh! Well, at least we know the smoke works. Let's open the fuel valve a little wider.",
 second:"It hopped like a bunny! A little more fuel and I think we can reach the clouds.",
 third:"It flew! Let's put a camera on board and send it all the way to the jungle planet."
}
