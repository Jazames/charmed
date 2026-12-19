import {group,part,tube,rod,box,batchParts} from './art.mjs'

const {sin,cos,PI,max,min}=Math
const sides=[-1,1],wood='#814328',bark='#673923',pine='#c48545',cut='#ffd693',iron='#3e465d',gold='#efb753'
/// <summary>Local coordinates of the standing tree, the bite mark and the eventual stump.</summary>
export const timberBase={x:1.91,z:-3.41}
/// <summary>Final poses shared by the construction camera and repeat visits.</summary>
export const workerSpots=[[.25,0,1.24],[-1.45,0,1.61],[0,2.9,.4]]
/// <summary>Ease one part of construction over its own interval.</summary>
export function phase(t,a,b){
 const u=min(1,max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
/// <summary>Cut a log to length and expose the lighter heartwood, rings and central knot.</summary>
function trunk(g,x,y,z,length,r,color){
 tube(g,color,x,y,z,r,length/2,r).rotation.x=PI/2
 for(const side of sides){
  const end=z+side*length/2
  tube(g,cut,x,y,end,r*.89,.009,r*.89).rotation.x=PI/2
  part(g,pine,x,y,end+side*.012,r*.56,r*.56,r*.25,'ring')
  part(g,wood,x+.08*r,y,end+side*.013,r*.15,r*.12,.009)
 }
}
/// <summary>Give every pile a different silhouette, from tangled treetops to stacked timber to brushwood.</summary>
function sawmill(build,machine){
 const felled=build('Untrimmed trees',5.75,1.7)
 for(let i=0;i<5;i++){
  const log=group(felled,-3.7+(i%3)*.54+(i>=3?.21:0),i<3?.26:.68,-1.72+sin(i*4)*.32)
  log.rotation.y=-.31+.23*sin(i*7)
  trunk(log,0,0,0,3.36+.2*cos(i),.24,i%2?wood:bark)
  for(let j=0;j<6;j++){
   const side=j%2?1:-1,h=.23+.46*sin(2.8+j*2+i)**2
   const end=[side*(.48+.19*cos(j+i)),h,-.1-.37*j]
   rod(log,wood,.068,[0,0,.5-.35*j],end)
   rod(log,bark,.036,end,[end[0]+.12,h+.19,end[2]-.52])
   if(j>1)part(log,['#5a883d','#788e35','#386848'][j%3],...end,.56,.29,.6,'rock')
  }
 }
 const straight=build('Trimmed trunks',8.15,1.22)
 for(let row=0;row<3;row++)for(let j=0;j<4-row;j++){
  trunk(straight,2.62+row*.31+j*.62,.315+row*.535,.39,3.47,.303,row%2?wood:bark)
 }
 const brush=build('Kindling',8.95,1.18)
 for(let i=0;i<26;i++){
  const stick=group(brush,-1.66+.29*sin(i*5),.11+(i%6)*.097,3.3+.45*cos(i*5))
  stick.rotation.y=sin(i*3.8)*.32
  const a=.65+.57*cos(i)**2
  rod(stick,i%3?wood:pine,.061,[-a,0,.18],[a,.04,.02])
  rod(stick,bark,.039,[.18,0,.1],[a*.92,.19,-.22])
 }
 for(const side of sides){
  for(const z of [-.65,1.35])tube(straight,wood,3.55+side*1.34,.49,z,.084,.54,.084)
  tube(brush,bark,-1.66+side*.66,.35,3.91,.065,.39,.065)
 }
 const mill=build('Saw table',6.99,1.12)
 for(const side of sides)for(const z of [-1.42,-.28]){
  box(mill,bark,side*1.36,.42,z,.1,.47,.1)
  box(mill,iron,side*1.36,.55,z,.12,.08,.12)
 }
 for(let j=0;j<6;j++)box(mill,pine,0,.87,-1.6+.29*j,1.76,.087,.13)
 for(const side of sides){
  box(mill,wood,side*1.47,1.46,-1.51,.113,1.49,.122)
  box(mill,'#973a32',0,3.14,-.96+side*.58,1.89,.103,.71).rotation.x=.43*side
  rod(mill,pine,.084,[side*1.48,1.9,-1.51],[side*.65,2.8,-1.51])
 }
 box(mill,pine,0,2.71,-1.53,1.59,.133,.12)
 const blade=group(machine,0,1.46,-.57)
 tube(blade,'#91a4b8',0,0,0,.56,.055,.56).rotation.x=PI/2
 for(let j=0;j<18;j++){
  const a=2*PI*j/18
  part(blade,'#dce6ed',.55*cos(a),.55*sin(a),0,.097,.078,.046,'rock',a)
 }
 part(blade,iron,0,0,.068,.19,.19,.04)
 part(blade,gold,0,0,.114,.09)
 const feed=group(machine,0,1.16,-.41)
 trunk(feed,0,0,0,2.84,.22,wood)
 feed.rotation.y=PI/2
 batchParts(blade);batchParts(feed)
 return t=>{blade.rotation.z=-t*3.6;feed.position.x=.59*sin(t*1.76)}
}
/// <summary>Expose the seam, brace the tunnel and roll a load of ore across the new gravel apron.</summary>
function ironMine(build,machine){
 const hill=build('Outcrop',-2,1)
 for(let i=-3;i<=3;i++){
  const h=2.8+.43*cos(i*6.8)-.43*Math.abs(i)
  part(hill,i%2?'#706981':'#827c92',i*.91,.73,-2.42+.15*cos(i),1.7,h,1.96,'rock')
  part(hill,'#f3f3ff',i*.91,.6+h,-2.45,1.06,.38,1.29,'rock')
 }
 const tunnel=build('Excavation',2.56,2.6)
 box(tunnel,'#29213b',0,1.23,-.43,1.21,1.24,.115)
 for(const side of sides){
  for(let j=0;j<7;j++)part(tunnel,j%2?'#eb975b':'#884327',side*(1.68+.3*j),1.47+.43*sin(j*1.6),-.62,.39,.25,.28,'rock')
 }
 const frame=build('Pit props',5.15,1.35)
 for(const side of sides){
  box(frame,wood,side*1.26,1.21,-.26,.17,1.31,.18)
  rod(frame,pine,.113,[side*1.24,1.65,-.04],[side*.55,2.4,-.04])
  box(frame,iron,side*1.26,.24,-.26,.21,.21,.2)
  tube(frame,iron,side*1.34,1.62,.061,.197,.31,.193)
  tube(frame,'#ffd368',side*1.34,1.62,.068,.202,.208,.197)
 }
 box(frame,pine,0,2.48,-.21,1.61,.19,.21)
 const tracks=build('Cart track',6.18,1.56)
 for(let j=0;j<9;j++)box(tracks,wood,0,.045,-.21+j*.52,.86,.064,.108)
 for(const side of sides)box(tracks,'#a1acbd',side*.49,.14,1.91,.054,.055,2.26)
 const spoils=build('Tailings and iron',7.6,1.78)
 for(const side of sides)for(let j=0;j<21;j++){
  const radius=.3+1.22*(j%7)/7
  const c=side<0?['#827686','#685f76','#aaa2aa']:['#843926','#a55531','#e58a45']
  part(spoils,c[j%3],side*2.85+radius*cos(j*4),1.34-radius*.96,1.61+radius*sin(j*4),.51,.36,.53,'rock')
 }
 box(machine,iron,0,.68,0,.61,.31,.46)
 for(const side of sides){
  box(machine,'#8893a5',0,.97,side*.449,.65,.065,.068)
  for(const z of [-.297,.297]){
   tube(machine,'#302438',side*.49,.36,z,.174,.081,.174).rotation.z=PI/2
   part(machine,gold,side*.585,.36,z,.065)
  }
  part(machine,'#c46c3a',side*.23,.986,0,.37,.313,.35,'rock')
 }
 batchParts(machine)
 return t=>{machine.position.z=1.94-1.5*cos(t*1.25)}
}
/// <summary>Raise a braced wooden tower, add the bird's nest and sweep the pass with a brass spyglass.</summary>
function lookout(build,machine){
 const stone=build('Stone terrace',2.1,2.3)
 for(let i=0;i<24;i++){
  const a=i*.247
  if(cos(a)>.91||sin(a)<-.76&&cos(a)>.12)continue
  part(stone,i%2?'#97817b':'#b29777',4.72*sin(a),.09,4.72*cos(a),.76,.31,.64,'rock')
 }
 const frame=build('Tower legs',2.82,2.28)
 for(const s of sides)for(const z of [-1,1]){
  tube(frame,wood,s*1.14,1.63,z,.136,1.69,.136)
  rod(frame,pine,.095,[s*1.14,.28,z],[-s*1.14,2.57,z])
  tube(frame,iron,s*1.14,.36,z,.17,.12,.17)
 }
 const deck=build('Platform',4.86,1.15)
 for(let j=-4;j<=4;j++)box(deck,pine,j*.365,2.75,0,.172,.142,1.51)
 for(const s of sides)for(const z of [-1.19,1.19])tube(deck,wood,s*1.33,3.84,z,.095,1.1,.095)
 for(let i=0;i<9;i++)box(deck,cut,-1.04,.26+.315*i,1.96-.079*i,.359,.055,.094)
 for(const s of sides)rod(deck,wood,.074,[-1.04+s*.35,0,2.04],[-1.04+s*.35,2.95,1.26])
 const roof=build('Shelter',6.08,1.29)
 part(roof,'#be4740',0,5.62,0,2.28,.94,2.28,'cone')
 tube(roof,cut,0,4.73,0,2.16,.084,2.16)
 part(roof,gold,0,6.58,0,.17)
 for(const side of sides)box(roof,wood,1.41*side,3.41,0,.083,.087,1.34)
 const nest=build('Nest',7.2,1.21)
 for(let i=0;i<17;i++){
  const a=i*2*PI/17
  rod(nest,i%2?pine:cut,.061,[.48*sin(a),2.95,.4+.48*cos(a)],[.55*sin(a+1.44),3.05+.084*sin(3*a),.4+.55*cos(a+1.44)])
 }
 tube(nest,wood,.89,3.36,1.12,.074,.485,.074)
 machine.position.set(.89,3.84,1.12)
 tube(machine,gold,0,0,0,.142,.56,.142).rotation.x=1.49
 tube(machine,iron,0,.048,.53,.185,.087,.185).rotation.x=1.49
 part(machine,'#89d3e3',0,.054,.62,.154,.154,.043)
 return t=>{machine.rotation.y=.97*sin(t*1.05)}
}
/// <summary>Use the same structures for the build sequence and permanent valley landmarks.</summary>
export function workSite(parent,index){
 const root=group(parent),steps=[],machine=group(root)
 /// <summary>Register a group of pieces to rise together during the build.</summary>
 function build(name,start,duration){
  const node=group(root)
  node.name=name
  steps.push({node,start,duration})
  return node
 }
 const animate=[sawmill,ironMine,lookout][index](build,machine)
 if(!index){
  const stump=build('Stump',-2,1)
  stump.position.set(timberBase.x,0,timberBase.z)
  tube(stump,bark,0,.26,0,.62,.28,.62)
  tube(stump,cut,0,.545,0,.54,.014,.54)
  part(stump,pine,0,.57,0,.31,.31,.21,'ring').rotation.x=PI/2
 }
 for(const {node} of steps)batchParts(node)
 /// <summary>Raise successive structures, then keep the equipment running between visits.</summary>
 root.userData.run=(t,elapsed=12)=>{
  for(const {node,start,duration} of steps){
   const f=phase(elapsed,start,start+duration)
   node.visible=f>0
   node.scale.y=max(.001,f)
  }
  const start=[7.93,7.69,8][index]
  machine.visible=elapsed>=start
  machine.scale.setScalar(max(.001,phase(elapsed,start,start+.52)))
  animate(t)
 }
 root.userData.run(0)
 return root
}
