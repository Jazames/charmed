import * as R from '../rules.mjs'
const {shades,styles,teacher}=R
/// <summary>Crop the actual fabric color from the twelve rendered poses of this style.</summary>
export function garmentPicture(style,color){
 const x=color%4*100/3,y=Math.floor(color/4)*50
 return '<span class="look" role="img" aria-label="'+shades[color]+' '+styles[style]+'" style="background-image:url(./wardrobe/'+style+'.webp?dyes=4);background-position:'+x+'% '+y+'%"></span>'
}
/// <summary>Keep fitting, dye and closet menus on the currently selected flower slot.</summary>
export function wardrobe(s,{show,card,closeCard,go,create,save,sound,effect,spin,dot}){
 /// <summary>Try on available colors without changing the outfit until a style is chosen.</summary>
 function sewing(preferred=s.color){
  const known=shades.map((_,i)=>i).filter(i=>!teacher(s,'cloth',i))
  const list=known.map(color=>{
   const item=card(dot(color),shades[color],()=>fitting(s.style,color))
   item.outfit={color}
   return item
  })
  show('sew','🧵 Sewing room','Pick a color.',[...list,closeCard(go)],go,null,Math.max(0,known.indexOf(preferred)))
 }
 /// <summary>Preview a style on focus. Commit only when the player chooses the pictured outfit.</summary>
 function outfitCard(style,color,starting=false){
  const owned=s.closet.includes(R.garment(color,style))
  const item=card(garmentPicture(style,color),styles[style],()=>{
   if(starting){s.style=style;create(4);return}
   if(!R.make(s,'cloth',color,style))return sewing()
   save();if(owned)sound(523,784);else effect('sew')
   go()
  },'',shades[color]+' '+styles[style])
  item.outfit={style,color}
  return item
 }
 /// <summary>Keep the chosen shade as the player pages through all thirty cuts.</summary>
 function fitting(i,color,starting=false){
  const start=Math.floor(i/6)*6
  const exit=starting?()=>create(4):()=>sewing(color)
  const pageAt=offset=>()=>fitting((start+styles.length+offset)%styles.length,color,starting)
  show('fit',dot(color)+' '+shades[color]+' · '+(1+start/6)+'/5','Pick an outfit to wear.',[
   ...styles.slice(start,start+6).map((_,j)=>outfitCard(start+j,color,starting)),
   card('◀','Previous',pageAt(-6)),card('↻','Turn',spin,'turn'),card('▶','Next',pageAt(6)),
   closeCard(exit)
  ],exit,null,i-start)
 }
 /// <summary>Show owned outfits in their saved colors, including multiple versions of one style.</summary>
 function closet(n=0){
  const list=s.closet.slice(n,n+9).map(k=>outfitCard(R.garmentStyle(k),R.garmentColor(k)))
  if(n)list.push(card('◀','Previous',()=>closet(n-9)))
  if(n+9<s.closet.length)list.push(card('▶','Next',()=>closet(n+9)))
  show('closet','👗 Closet','Pick an outfit to wear.',[...list,closeCard(go)],go)
 }
 return {fitting,closet,sewing}
}
