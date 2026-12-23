import * as T from '../vendor/three.module.js'
import {joint,loft,fuse,weave,smooth,bead,cord,blend,tau} from './surface.mjs'
import {denim,midnight,ivory} from './textiles.mjs'

// Rows run down the limb. 0 = socket, 1 = hinge, 2 = palm or ankle.
const armShape=[[-.19,.006],[-.156,.041],[-.08,.063],[0,.072],[.11,.075],[.28,.067],
 [.46,.056],[.69,.052],[.88,.046],[1,.046],[1.12,.045],[1.29,.051],[1.41,.048],
 [1.65,.037],[1.8,.031],[1.966,.032]]
const legShape=[[-.17,.025],[-.104,.089],[0,.108],[.19,.11],[.34,.101],[.51,.088],
 [.77,.067],[.92,.063],[1,.064],[1.09,.061],[1.31,.069],[1.46,.065],
 [1.66,.051],[1.86,.04],[2,.041]]
/// <summary>Lay cuffs and piping into the profile so every band bends with the underlying joint.</summary>
function cutRows(arm,skin,{style:f,main,trim,metal,uniform,trousers}){
 const long=['bridal',0,1,2,6,9,11,12,13,15,17,18,19,23,25,26,29].includes(f)
 const wide=[2,17,19,25,26,29].includes(f),puff=['bridal',0,5,8,10,11,13,16].includes(f)
 const bare=[4,8,14,20,21,22,24,27].includes(f)
 if(!arm&&uniform!=null){
  const boot='#362b32'
  return [[-.18,.034],[-.11,.089],[0,.106],[.2,.109],[.52,.103],[.83,.091],[.93,.096],[1,.091],
   [1.08,.085],[1.19,.09],[1.28,.074],[1.31,.074],[1.32,.086],[1.37,.086],[1.39,.079],[1.66,.073],[1.89,.057],[2,.056]]
   .map(([t,r])=>[t,r,t<1.32?trousers:t<1.37?trim:boot])
 }
 const pants=[1,2,3,6,7,18,19,'swim'].includes(f)
 const cuff=f==='swim'?(arm?.29:.6):arm?(bare?-.19:long?1.789:puff?.418:.659):pants?(f===3?.438:f===18?1.972:1.913):.266
 const fabric=arm?(f===12||f===23?trim:main):[1,7,18].includes(f)?denim:f===3||!pants?midnight:main
 const profile=arm?armShape:legShape,sections=[]
 const boot=[0,3,4,9,17,20,23].includes(f)
 /// <summary>Interpolate the tapered bare limb at a garment seam.</summary>
 function radius(t){
  const k=profile.findIndex(([v])=>v>=t)
  if(k<=0)return profile[0][1]
  const [a,r]=profile[k-1],[b,s]=profile[k]
  return r+(s-r)*(t-a)/(b-a)
 }
 for(let [t,r] of profile){
  if(t<cuff-.103){
   if(!arm&&!pants)r-=.011
   else if(arm){
    r+=.011+(wide?.024:0)+(puff?.038*Math.exp(-((t-.15)**2)/.047):0)
    if(t<-.1)r*=.72
   }else if(wide||f===7)r=Math.max(.094,r+.016)
   else if(f===18)r+=.01+Math.max(0,t-1.25)*.102
   else r+=.011
   sections.push([t,r,fabric])
  }else if(t>cuff+.013||cuff<0){
   if(!arm&&boot&&t>1.29)continue
   sections.push([t,r,skin])
  }
 }
 if(cuff>0){
  const r=radius(cuff)+(!arm&&!pants?-.006:wide?.034:f===18&&!arm?.074:!arm&&f===7?.043:arm&&puff?.023:.016)
  sections.push([cuff-.101,r+.006,fabric],[cuff-.094,r+.007,!arm&&!pants?fabric:trim],
   [cuff-.049,r,trim],[cuff-.042,r+.001,metal],[cuff-.019,r+.001,metal],
   [cuff-.011,r,trim],[cuff,r-.004,trim],[cuff+.001,radius(cuff),skin])
 }
 if(!arm&&boot)sections.push([1.337,.069,skin],[1.34,.081,metal],[1.38,.081,metal],
  [1.39,.079,midnight],[1.49,.074,midnight],[1.78,.053,midnight],[2,.054,midnight])
 return sections.sort((a,b)=>a[0]-b[0])
}
/// <summary>Run a narrow cavalry stripe down each outside trouser seam.</summary>
function trouserStripe(uniform,t,i){return (uniform===2||uniform===3)&&t<1.32&&(i===5||i===15)}
/// <summary>Skin continuous elliptical rings to the upper and lower links, blending tangent frames at the hinge.</summary>
export function limb(parent,arm,skin,palette,side){
 const rows=cutRows(arm,skin,palette),n=20
 const m=weave(parent,'white',n,rows.length-1),v=m.geometry.attributes.position,tones=[]
 const sleeve=arm&&[25,26,29].includes(palette.style)
 const samples=rows.map(([t,r,color])=>{
  const c=new T.Color(color)
  for(let i=0;i<=n;i++){
   const cut=palette.uniform===5&&t<1.31?1+.32*Math.sin(Math.floor(i/3)*4+Math.floor(t*11)*3.41):1
   const value=!arm&&trouserStripe(palette.uniform,t,i)?new T.Color(palette.trim):c
   tones.push(value.r*cut,value.g*cut,value.b*cut)
  }
  return {t,r,weight:T.MathUtils.smoothstep(t,.74,1.26)}
 })
 m.geometry.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 m.material.vertexColors=true
 const center=new T.Vector3(),dir=new T.Vector3(),right=new T.Vector3(),front=new T.Vector3(),p=new T.Vector3()
 const start=new T.Vector3(),end=new T.Vector3()
 m.name=arm?'Sleeve':'Leg'
 /// <summary>Keep the underarm fabric hanging below the wrist, including while holding the bars.</summary>
 return function deform([a,b,c],swish=0){
  start.subVectors(b,a).normalize();end.subVectors(c,b).normalize()
  let k=0
  for(const {t,r,weight} of samples){
   if(t<1)center.lerpVectors(a,b,t)
   else center.lerpVectors(b,c,t-1)
   dir.lerpVectors(start,end,weight).normalize()
   right.set(1,0,0).projectOnPlane(dir).normalize()
   front.crossVectors(dir,right).normalize()
   for(let j=0;j<=n;j++){
    const angle=tau*j/n,s=Math.sin(angle),z=Math.cos(angle)
    p.copy(center).addScaledVector(right,r*s).addScaledVector(front,r*z*(arm?.986:1.07))
    if(sleeve&&t<1.79){
     const hang=T.MathUtils.smoothstep(t,.13,1.7)*((1-z)*.5)**1.6
     p.y-=hang*(palette.style===26?.441:.303)
     p.x+=side*hang*(.093+.024*Math.cos(5*angle))
     p.z-=hang*(.195+side*swish*.069)
    }
    v.setXYZ(k++,p.x,p.y,p.z)
   }
  }
  smooth(m,n)
 }
}
/// <summary>Round the palm into four tapered fingers and an opposing thumb, pivoted at the grip.</summary>
export function hand(parent,skin,side){
 const g=joint(parent),fingers=joint(g,0,-.043,0)
 bead(g,skin,0,.003,0,.029,.061,.046)
 for(let i=0;i<4;i++){
  const z=i*.021-.031,length=.11-.01*Math.abs(2-i)
  cord(fingers,skin,[[0,.016,z],[.004*side,-.013,z],[-.008*side,.055-length,z],[-.013*side,.043-length,z]],.0124,.42)
 }
 cord(g,skin,[[0,.023,.022],[-.019*side,.002,.043],[-.025*side,-.041,.056]],.017,.52)
 fuse(g);fuse(fingers)
 return {palm:g,fingers}
}
/// <summary>Model a contoured outsole, vamp and tongue around the pedal contact point.</summary>
export function shoe(parent,{style:f,main,trim,metal}){
 const g=joint(parent),trainer=[1,2,4,7,12,17,18,19].includes(f)
 const leather=[0,3,6,9,15,20,23].includes(f)?midnight:main
 loft(g,trainer?ivory:trim,[[-.096,.065,.133,.057],[-.09,.071,.146,.057],[-.068,.073,.147,.058]])
 loft(g,leather,[[-.069,.073,.145,.057],[-.039,.074,.137,.055],[-.018,.069,.117,.036],
  [.012,.061,.074,.003],[.059,.055,.062]])
 loft(g,metal,[[.041,.059,.067],[.058,.058,.064]])
 for(let i=0;i<(trainer?3:1);i++)cord(g,trainer?ivory:metal,[[-.058,-.029+i*.009,.116-i*.024],
  [0,-.012+i*.01,.131-i*.024],[.058,-.029+i*.009,.116-i*.024]],.006)
 bead(g,blend(main,ivory,.28),0,-.005,.133,.02,.012,.021)
 fuse(g)
 return g
}
