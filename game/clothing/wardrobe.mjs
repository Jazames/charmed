import * as R from '../rules.mjs'
const {shades,styles,teacher}=R
/// <summary>Leave the worn color's stand empty. Earlier saves break ties by acquisition order.</summary>
export function showcase(s){
 const best=shades.map(()=>null)
 const seconds=k=>Math.max(0,Number(s.worn?.[k])||0)
 for(const key of s.closet){
  const color=R.garmentColor(key)
  if(color===s.color)continue
  if(best[color]==null||seconds(key)>seconds(best[color]))best[color]=key
 }
 return best
}
/// <summary>Crop the actual fabric color from the twelve rendered poses of this style.</summary>
export function garmentPicture(style,color){
 const x=color%4*100/3,y=Math.floor(color/4)*50
 return '<span class="look" role="img" aria-label="'+shades[color]+' '+styles[style]+'" style="background-image:url(./wardrobe/'+style+'.webp?dyes=5);background-position:'+x+'% '+y+'%"></span>'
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
 /// <summary>Keep the chosen shade and current style while browsing the entire rack.</summary>
 function fitting(i,color,starting=false){
  const exit=starting?()=>create(4):()=>sewing(color)
  const list=styles.map((_,style)=>outfitCard(style,color,starting))
  show('fit',dot(color)+' '+shades[color],'Pick an outfit to wear.',[
   ...list,card('↻','Turn',spin,'turn'),closeCard(exit)
  ],exit,null,i)
 }
 /// <summary>Prefer the worn garment if it matches the initial color filter.</summary>
 function closet(){
  const list=s.closet.map(k=>outfitCard(R.garmentStyle(k),R.garmentColor(k)))
  const worn=s.closet.indexOf(R.garment(s.color,s.style))
  show('closet','👗 Closet','Pick an outfit to wear.',[...list,closeCard(go)],go,null,Math.max(0,worn))
 }
 return {fitting,closet,sewing}
}
