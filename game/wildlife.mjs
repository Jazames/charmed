import {classicPet} from './classic/wildlife.mjs'
import {realisticAnimals} from './animalStyle.mjs'
import {smallMammal} from './smallMammals.mjs'
import {bird} from './birds.mjs'
import {grazer} from './grazers.mjs'
import {frog,seal,crab,platypus} from './creatures.mjs'
import {waterbird} from './waterbirds.mjs'
import {carnivore} from './carnivores.mjs'
import {reptile} from './reptiles.mjs'
import {safari} from './safari.mjs'

// Species IDs are persistent in save files, including animals with several wild locations.
const builders=new Map()
for(const [build,ids] of [
 [smallMammal,[0,3,4,10,11,15,33,38]],
 [bird,[1,2,12,13,27]],
 [grazer,[5,6,7,16,32,36,39]],
 [frog,[8,29]],[seal,[22]],[crab,[25]],
 [waterbird,[9,20,26,28,31]],
 [carnivore,[14,17,21,23,34,35,37,45,47]],
 [reptile,[18,19,24,30,46,49]],[platypus,[48]],
 [safari,[40,41,42,43,44]]
])for(const id of ids)builders.set(id,build)

/// <summary>Use the selected style for every encounter, portrait, passenger and castle resident.</summary>
export function pet(parent,a,rare=false){
 const model=realisticAnimals?builders.get(a.id)(parent,a,rare):classicPet(parent,a,rare)
 const {height,span}=model.userData
 model.userData.realisticAnimals=realisticAnimals
 /// <summary>Fit the standing height and horizontal span without stretching either style.</summary>
 model.userData.fit=(maxHeight,maxSpan,limit=Infinity)=>Math.min(maxHeight/height,maxSpan/span,limit)
 const size=[5,7,16,20,21,30,32,36,39,40,41,42,43,44,47].includes(a.id)?1.09:.79
 model.userData.wildScale=size
 model.userData.feedingDistance=Math.max(1.75,.86+size*model.userData.reach)
 return model
}
