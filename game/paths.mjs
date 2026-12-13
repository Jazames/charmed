export const clamp=x=>Math.max(0,Math.min(1,x)),{sin,cos,abs}=Math
const bridges=[-72,-32,5,34,72]
/// <summary>Distance to the winding main lane and its tributaries.</summary>
export function lane(z){return 3.6*sin((z-45)*.123)+1.55*sin((z-45)*.29)}
export function road(x,z){
 let cross=99
 for(let b of bridges)cross=Math.min(cross,abs(z-b-3.2*sin((x-34)*.12)*clamp((abs(x-34)-6)/10)))
 return Math.min(abs(x-lane(z)),abs(x+47-4*sin(z*.15)),abs(x-54-3*sin(z*.13)),cross,Math.hypot(x,z-46)*.32,Math.hypot(x-14,z-17)*.58)
}
/// <summary>Rolling terrain with level town foundations and bridge approaches.</summary>
export function height(x,z){
 let river=abs(x-34)
 let rise=clamp((Math.max(abs(x)-23,abs(z-30)-44))/15)*clamp((river-6)/14)
 let hill=1.45*sin(x*.112+z*.071)+1.04*cos(z*.127-x*.08)+.44*sin(x*.2+z*.15)
 let ridge=Math.max(0,Math.max(abs(x),abs(z))-93)
 return rise*(hill+1.6)+ridge*.31*(1+.57*sin(x*.22+z*.13))-.65*clamp((4.9-river)/1.3)
}
/// <summary>Match wheels to the wooden bridge surface.</summary>
export function surface(x,z){
 return abs(x-34)<6.4&&bridges.some(b=>abs(z-b)<3.5)?.14:height(x,z)
}
