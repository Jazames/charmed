import {posts} from './campaign.mjs'

export const launchPad={x:-37,z:-19}
export const portGate={x:launchPad.x,z:launchPad.z+6,icon:'🚀',name:'Bell Town Spaceport'}
export const supplies=[
 {name:'Quartz crystal',icon:'💎',post:1,phase:'optics'},
 {name:'Wide lens',icon:'🔍',post:2,phase:'optics'},
 {name:'Tower beams',icon:'🪵',post:0,phase:'port'},
 {name:'Iron plates',icon:'⚙️',post:1,phase:'port'}
].map((part,i)=>{
 const site=posts[part.post]
 return {...part,i,site:site.name,x:site.x-4.34,z:site.z+1.93}
})
const phases=['discovery','waiting','letter','clue','optics','survey','port','trials','mission','credits','complete']
/// <summary>Use the first postwar roster as the baseline for households from before Act 3.</summary>
export function checkSky(s,full){
 const w=s.siege
 if(w?.stage!=='won'||s.guest||s.ball)return false
 w.victoryCount??=s.pets.length
 const count=s.pets.length-w.victoryCount
 if(!s.voyage&&(count>=5||full))s.voyage={phase:'discovery',parts:[],tests:0}
 const v=s.voyage
 if(!v)return false
 if(v.phase==='waiting'&&(count>=6||full))v.phase='letter'
 return !!(v.report||v.flying||['discovery','letter','clue','survey','credits'].includes(v.phase))
}
/// <summary>Keep the telescope and construction orders distinct when a mine supplies both.</summary>
export function missing(v){
 return supplies.filter(item=>item.phase===v.phase&&!v.parts.includes(item.i))
}
/// <summary>Return the chosen route or a nearby package when collecting by hand.</summary>
export function cargo(s,p){
 const v=s.voyage
 if(!v)return
 if(!p)return v.trip===4?portGate:supplies[v.trip]
 if(p.inside||!['optics','port'].includes(v.phase))return
 return missing(v).find(item=>Math.hypot(p.x-item.x,p.z-item.z)<4.8)
}
/// <summary>Collect only an outstanding parcel in physical reach, once per order.</summary>
export function collect(s,p){
 const item=cargo(s,p)
 if(!item)return
 const v=s.voyage
 v.parts.push(item.i)
 if(!missing(v).length)v.report=true
 delete v.trip
 return item
}
/// <summary>Install the full set in the castle workshop before opening the next stage.</summary>
export function assemble(v){
 if(!['optics','port'].includes(v.phase)||missing(v).length)return false
 v.phase=v.phase==='optics'?'survey':'trials'
 delete v.report
 return true
}
/// <summary>Remember the flight before takeoff. A reload replays only the unfinished launch.</summary>
export function startFlight(v){
 if(!['trials','mission'].includes(v.phase)||v.flying)return false
 v.flying=true
 return true
}
/// <summary>Count three test flights and one camera mission, even if Skip and the final frame coincide.</summary>
export function land(v){
 if(!v.flying)return false
 delete v.flying
 if(v.phase==='mission')v.phase='credits'
 else if(++v.tests===3)v.phase='mission'
 return true
}
/// <summary>Keep the rocket facility in the valley after the exploration flight.</summary>
export function hasPort(s){
 return ['trials','mission','credits','complete'].includes(s.voyage?.phase)
}
/// <summary>Reject invalid cargo, flight numbers or story stages in imported households.</summary>
export function validVoyage(s){
 const v=s.voyage,n=s.siege?.victoryCount
 if(n!=null&&(!Number.isInteger(n)||n<0||n>s.pets.length))return false
 if(v==null)return true
 const at=phases.indexOf(v.phase)
 if(s.siege?.stage!=='won'||at<0||!Array.isArray(v.parts)||new Set(v.parts).size!==v.parts.length)return false
 const trials=phases.indexOf('trials')
 if(!Number.isInteger(v.tests)||v.tests<0)return false
 if(at<trials?v.tests!==0:at===trials?v.tests>2:v.tests!==3)return false
 if(v.flying&&(!['trials','mission'].includes(v.phase)||v.flying!==true))return false
 if(v.report&&(!['optics','port'].includes(v.phase)||missing(v).length))return false
 if(v.parts.some(i=>!Number.isInteger(i)||!supplies[i]||phases.indexOf(supplies[i].phase)>at))return false
 if(supplies.some(item=>phases.indexOf(item.phase)<at&&!v.parts.includes(item.i)))return false
 if(v.trip!=null&&!(v.trip===4&&hasPort(s)||missing(v).some(item=>item.i===v.trip)))return false
 return true
}
