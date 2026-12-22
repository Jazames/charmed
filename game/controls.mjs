/// <summary>Use the majority of the last five commands. Keep the previous hints on an early tie.</summary>
export function commandHistory(){
 const recent=[]
 let pad=false
 return {
  /// <summary>Record one deliberate press or movement, independent of frame rate.</summary>
  record(fromPad){
   recent.push(fromPad)
   if(recent.length>5)recent.shift()
   const votes=recent.filter(Boolean).length
   if(votes*2!==recent.length)pad=votes*2>recent.length
   return pad
  },
  /// <summary>Fall back to keyboard hints when the controller disconnects.</summary>
  reset(){recent.length=0;pad=false}
 }
}
/// <summary>Filter noise and reject malformed hardware readings.</summary>
function dead(n){
 return Number.isFinite(n)&&Math.abs(n)>.25?Math.max(-1,Math.min(1,n)):0
}
const mapping=[[0,'a'],[1,'b'],[2,'x'],[3,'y'],[4,'ride'],[5,'cruise'],[8,'book'],[11,'pet'],[10,'bell'],[9,'start']]
/// <summary>Maintain controller identity and separate release gates for each input.</summary>
export function controller(read,dispatch,status,command=()=>{}){
 let active=null,previous=[],blocked=new Set(),hold=[],repeat=0,seen=false
 /// <summary>Forget stale input on disconnection, tab switching or browser sleep.</summary>
 function reset(index,quiet=false){
  if(!active||index!=null&&index!==active.index)return
  active=null;previous=[];blocked.clear();hold=[];repeat=0
  if(!quiet)status(false)
 }
 /// <summary>Keep a held pedal or steering input from selecting a card or riding away after a menu change.</summary>
 function releaseMotion(){
  if(!active)return
  for(let i of [12,13,14,15])if(active.buttons[i])blocked.add(i)
  active.axes.forEach((value,i)=>{if(value)hold[i]=true})
  active.axes.fill(0)
  repeat=0
 }
 /// <summary>Reacquire a standard pad even if its slot or name changes.</summary>
 function poll(t){
  let pads
  try{
   pads=Array.from(read()||[],(pad,i)=>{
    if(!pad||pad.connected===false||!pad.buttons?.length)return null
    let buttons=Array.from(pad.buttons,b=>!!b?.pressed||b?.value>.65)
    let axes=[0,1,2,3].map(k=>dead(pad.axes?.[k]))
    for(let i of [6,7]){
     let pressure=pad.buttons[i]?.value??Number(!!buttons[i])
     axes[i-2]=Number.isFinite(pressure)&&pressure>.08?Math.min(1,pressure):0
    }
    return {index:pad.index??i,id:pad.id,buttons,axes}
   }).filter(Boolean)
  }catch{pads=[]}
  let current=pads.find(p=>p.index===active?.index&&p.id===active?.id)
  if(!current){
   reset()
   current=pads.find(p=>p.buttons.some(Boolean))||pads[0]
   if(!current)return [0,0,0,0]
   active=current
   // A button held through a reconnect must never spend coins or accept a name.
   previous=current.buttons
   hold=current.axes.map(Boolean)
   current.buttons.forEach((b,i)=>{if(b)blocked.add(i)})
   if(seen)status(true)
   seen=true
  }
  const lastAxes=active.axes
  active=current
  let b=current.buttons,axis=current.axes
  for(let i of blocked){
   if(!b[i])blocked.delete(i)
   b[i]=false
  }
  axis.forEach((value,i)=>{
   if(!value)hold[i]=false
   if(hold[i])axis[i]=0
  })
  axis[0]||=Number(!!b[15])-Number(!!b[14])
  axis[1]||=Number(!!b[13])-Number(!!b[12])
  let pressed=mapping.find(([i])=>b[i]&&!previous[i])
  // A held stick may repeat menu moves, but it gets just one vote until released.
  const moved=axis.some((v,i)=>v&&Math.sign(v)!==Math.sign(lastAxes[i]))
  if(pressed||moved)command()
  previous=b
  if(pressed){
   dispatch(pressed[1]);repeat=t+300
  }else if(axis[0]||axis[1]){
   if(t>=repeat){
    dispatch(Math.abs(axis[0])>Math.abs(axis[1])?Math.sign(axis[0]):3*Math.sign(axis[1]))
    repeat=t+285
   }
  }else repeat=0
  return axis
 }
 return {poll,reset,releaseMotion,slashing:()=>!!previous[0]}
}
