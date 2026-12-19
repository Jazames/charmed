import {word,foods,shades,zones} from './rules.mjs'

export const greetings={
 goingHome:"I'm going home.",
 homeRide:'Welcome home! Shall we dance or go for a ride?',
 homeDance:'Welcome home! May I have this dance?',
 dance:'May I have this dance?',
 again:'So good to see you again!',
 hello:'Hello!',
 meet:'It’s lovely to meet you.',
 date:'I saved this dance for you.',
 snack:'What did you bring me?',
 empty:'Let’s pack a snack at the castle first.',
 flowers:'Thank you for the flowers!',
 anotherDance:'Shall we dance?',
 help:'Whistle and I’ll help if it runs away!',
 retry:'Let’s try again!',
 victory:'I’ve captured the general. All our pets are safe and well!'
}
export const reports=[
 'The beavers are cutting logs for the castle fence.',
 'The badgers found iron for your blade.',
 'The birds are watching the mountain pass.'
]
/// <summary>Separate complete sentences so new combinations of friends, colors and food share the same recordings.</summary>
export function sentences(text){return text.split(/(?<=[.!?])\s+/)}
/// <summary>Introduce a local animal before the outing begins.</summary>
export function invitation(a){
 const name=word(a.label).toLowerCase()
 const article=/^[aeiou]/.test(name)?'an':'a'
 return 'Come with me! I spotted '+article+' '+name+' in '+zones[a.tier]+'.'
}
/// <summary>Thank the princess for the snack she shared.</summary>
export function foodThanks(i){return 'Thank you for the '+word(foods[i])+'!'}
/// <summary>Tell the player which snack just went into the bag.</summary>
export function packed(i){return 'I packed you a gift! Enjoy the '+word(foods[i])+'!'}
/// <summary>Name a specific friend's favorite food, including regional differences.</summary>
export function discovery(a){return 'Look! The '+word(a.label).toLowerCase()+' loves '+word(foods[a.food])+'.'}
/// <summary>Explain the required color with the current household's palette.</summary>
export function wear(color){return 'Wear '+shades[color]+'.'}
/// <summary>Announce one serving when the prince helps after a whistle.</summary>
export function foodGift(i){return 'I brought you '+word(foods[i])+'!'}
/// <summary>Announce an outfit when the prince helps after a whistle.</summary>
export function outfitGift(i){return 'Try this '+shades[i]+' outfit!'}
/// <summary>Lead the princess to the next available friend during preparations.</summary>
export function findFriend(a,first){return (first?'First find the ':'Find the ')+word(a.label)+'.'}
/// <summary>Tell the rider what to pack before leaving the castle.</summary>
export function pack(i){return 'Pack '+word(foods[i])+'.'}
