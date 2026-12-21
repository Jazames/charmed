// World models and menu portraits share the active flower's setting.
export let realisticAnimals=true

/// <summary>Apply a rider's choice before building their world or a menu preview.</summary>
export function selectAnimalStyle(s){
 realisticAnimals=s.realisticAnimals!==false
}
