export const colors=['#f54f87','#4497ff','#ffbe24','#54c78b','#bc78ed','#f56741','#26cdd4','#fcf4e5','#384881','#a1d541','#af6e48','#e74645']
export const shades=['Rose','Sky blue','Gold','Mint','Lilac','Orange','Turquoise','Cream','Midnight','Lime','Cocoa','Cherry']
export const styles=['Dress','Jeans & crop top','Baggy pants','Shorts','Skirt','Ballgown','Business suit','Overalls','Tutu','Cape']
styles.push('Regency promenade','Victorian rose','Mill worker','Edwardian tea','1920s jazz','1940s tailored','1950s swing','1980s pop','Y2K denim','2020s streetwear','Stone Age scout','Roman stola','Greek chiton','Norse apron dress','Indian lehenga','Chinese hanfu','Japanese kimono','Indian sari','Chinese qipao','Summer yukata')
export const styleIcons=['🌼','👖','👟','🩳','🎀','👑','💼','🧑‍🌾','🩰','🦸','🪭','🌹','🧵','☕','🎷','👜','🍒','🎧','🦋','🛹','🐾','🏛️','🌿','⛵','🪷','🏮','🌸','🦚','🧧','🎐']
/// <summary>Keep all original save keys valid when adding newer collections.</summary>
export const garment=(color,style)=>style<10?color*10+style:120+(style-10)*12+color
export const garmentColor=k=>k<120?Math.floor(k/10):k%12
export const garmentStyle=k=>k<120?k%10:Math.floor(k/12)
