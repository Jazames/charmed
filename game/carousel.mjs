/// <summary>Wrap a selection without leaving the list on either side.</summary>
export function wrap(index,count){
 return (index%count+count)%count
}
/// <summary>Keep one outgoing tile just outside the visible strip, including for even-length collections.</summary>
export function column(index,center,count,direction){
 const offset=wrap(index-center,count)
 return offset>count/2||offset===count/2&&direction>0?offset-count:offset
}
/// <summary>Group the Friends shelf by species, keeping every pet in exactly one section.</summary>
export const friendGroups=[
 ['Birds',[1,2,9,12,13,20,26,27,28,31]],
 ['Grazers',[5,6,7,16,32,36,39,40,41,42]],
 ['Predators',[14,17,21,23,35,37,43,44]],
 ['Reptiles',[18,19,24,30,46,49]],
 ['Frogs',[8,29]],
 ['Swimmers',[10,11,22,25,48]],
 ['Small paws',[0,3,4,33,38]],
 ['Omnivores',[15,34,45,47]]
]
/// <summary>Start with the quest shade, or the entire rack when there is no color goal.</summary>
export function colorFilter(count,preferred){
 const all=Array.from({length:count},(_,i)=>i)
 const enabled=new Set(all.includes(preferred)?[preferred]:all)
 const order=all.slice()
 order.splice(Math.floor(count/2),0,-1)
 return {
  /// <summary>Keep the visual, focus and controller order identical, with All in the middle.</summary>
  order,
  /// <summary>Report the active state of a shade or the All button.</summary>
  has(color){return color===-1?enabled.size===count:enabled.has(color)},
  /// <summary>Isolate a color from All, otherwise flip just that color.</summary>
  toggle(color){
   if(color===-1){for(const i of all)enabled.add(i);return}
   if(enabled.size===count)enabled.clear()
   if(enabled.has(color))enabled.delete(color)
   else enabled.add(color)
  }
 }
}
/// <summary>Keep card identities stable as the visible columns and optional color filter change.</summary>
export function carousel(grid,nodes,count,initial,select,filters){
 const shelf=document.createElement('div'),viewport=document.createElement('div'),track=document.createElement('div')
 const commands=document.createElement('div'),position=document.createElement('span')
 shelf.className='shelf';viewport.className='viewport';track.className='track'
 commands.className='commands';position.className='position'
 position.setAttribute('aria-live','polite')
 grid.classList.add('catalog')
 grid.append(shelf,commands);shelf.append(viewport);viewport.append(track)
 const tiles=nodes.slice(0,count).map(button=>{
  const cell=document.createElement('div')
  cell.className='cell'
  cell.append(button);track.append(cell)
  return cell
 })
 const filterStart=filters?.start??nodes.length
 commands.append(...nodes.slice(count,filterStart))
 let swatch=filterStart,empty
 if(filters){
  const row=document.createElement('div')
  row.className='swatches'
  row.setAttribute('role','group');row.setAttribute('aria-label',filters.label||'Filter by color')
  row.append(...nodes.slice(filterStart))
  grid.prepend(row)
  swatch+=filters.state.order.indexOf(filters.preferred??-1)
  empty=document.createElement('span')
  empty.className='noMatches'
  empty.setAttribute('role','status')
  empty.textContent=filters.empty
  shelf.append(empty)
 }
 let items=[],selected=Math.min(initial,count-1),center=0,visible=0,animation,drag,wheelAt=0,command=count
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 /// <summary>Arrange the selected subset by column while leaving other cards outside the layout.</summary>
 function arrange(direction=0){
  animation?.cancel()
  const scroll=items.length>visible
  items.forEach((index,i)=>{
   const slot=scroll?column(i,center,items.length,direction):i-(items.length-1)/2
   const tile=tiles[index]
   tile.hidden=Math.abs(slot)>(visible-1)/2+(direction&&slot*direction<0?1:0)
   tile.inert=Math.abs(slot)>(visible-1)/2
   if(!tile.hidden)tile.style.setProperty('--slot',slot)
  })
  if(direction&&scroll&&!reduced.matches){
   const distance=direction*viewport.clientWidth/visible
   animation=track.animate([{transform:'translateX('+distance+'px)'},{transform:'translateX(0)'}],
    {duration:195,easing:'cubic-bezier(.18,.72,.24,1)'})
  }
 }
 /// <summary>Arrow, wheel, swipe, keyboard and gamepad all advance exactly one item.</summary>
 function slide(step){
  if(items.length<2)return
  const next=items[wrap(items.indexOf(selected)+step,items.length)]
  center=wrap(center+step,items.length)
  arrange(step)
  select(next)
 }
 /// <summary>Navigate the colors, items and commands as separate rows, skipping an empty shelf.</summary>
 function move(focus,delta){
  const step=Math.sign(delta)
  if(Math.abs(delta)>1){
   const rows=[...(filters?[swatch]:[]),...(items.length?[selected]:[]),command]
   if(rows.length>1)select(rows[wrap(rows.indexOf(focus)+step,rows.length)])
  }else if(focus<count)slide(step)
  else if(focus>=filterStart)select(filterStart+wrap(focus-filterStart+step,nodes.length-filterStart))
  else if(filterStart-count>1)select(count+wrap(focus-count+step,filterStart-count))
 }
 /// <summary>Remember pointer previews without moving the button out from under the pointer.</summary>
 function highlight(i){
  if(i>=filterStart){swatch=i;return}
  if(i>=count){command=i;return}
  selected=i
  const offset=items.indexOf(i)
  if(tiles[i].inert){center=offset;arrange()}
  position.textContent=(offset+1)+' / '+items.length
 }
 /// <summary>Resize only when the number of columns changes. Text height never resets the scroll.</summary>
 function resize(){
  const em=parseFloat(getComputedStyle(grid).fontSize)
  const room=Math.max(3,Math.floor((shelf.clientWidth/em-5.6)/8.4))
  const slots=items.length<=room?items.length:Math.min(9,room%2?room:room-1)
  if(visible===slots)return
  visible=slots
  shelf.classList.toggle('scrolling',items.length>visible)
  viewport.style.setProperty('--visible',Math.max(1,visible))
  center=Math.max(0,items.indexOf(selected))
  arrange()
 }
 /// <summary>Recalculate visible indices without replacing the swatch or the outfit under focus.</summary>
 function filter(){
  items=[]
  tiles.forEach((tile,i)=>{
   tile.hidden=tile.inert=true
   if(!filters||filters.matches(i))items.push(i)
  })
  if(filters){
   for(let i=filterStart;i<nodes.length;i++){
    nodes[i].setAttribute('aria-pressed',String(filters.state.has(filters.state.order[i-filterStart])))
   }
   empty.hidden=!!items.length
   viewport.hidden=!items.length
  }
  selected=items.includes(selected)?selected:items[0]
  position.hidden=items.length<2
  visible=-1
  resize()
  if(items.length)highlight(selected)
 }
 if(count>3){
  for(const step of [-1,1]){
   const arrow=document.createElement('button')
   arrow.className='browse '+(step<0?'left':'right')
   arrow.setAttribute('aria-label',step<0?'Scroll left':'Scroll right')
   arrow.textContent=step<0?'‹':'›'
   arrow.onclick=()=>slide(step)
   shelf.append(arrow)
  }
  commands.prepend(position)
 }
 shelf.onwheel=e=>{
  e.preventDefault()
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  if(!delta||e.timeStamp<wheelAt)return
  wheelAt=e.timeStamp+160
  slide(Math.sign(delta))
 }
 viewport.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  drag={x:e.clientX,id:e.pointerId}
 }
 viewport.onpointermove=e=>{
  if(e.pointerId!==drag?.id||Math.abs(e.clientX-drag.x)<32)return
  viewport.setPointerCapture(e.pointerId)
  slide(Math.sign(drag.x-e.clientX))
  drag.x=e.clientX
 }
 viewport.onpointerup=viewport.onpointercancel=()=>{drag=null}
 const observer=new ResizeObserver(resize)
 observer.observe(shelf)
 filter()
 return {move,highlight,initial:initial>=count?initial:selected??swatch,
  /// <summary>Update the filter and preview the first matching item without moving focus off the color.</summary>
  toggle(color){
   filters.state.toggle(color)
   filter()
   return selected
  },
  /// <summary>Ignore hover events generated by moving tiles under an idle mouse.</summary>
  hovering:()=>!drag&&animation?.playState!=='running',
  /// <summary>Stop observing the old menu before changing rooms.</summary>
  dispose(){observer.disconnect();animation?.cancel()}
 }
}
