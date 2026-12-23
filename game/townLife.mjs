import * as T from './vendor/three.module.js'
import {group,box,part,tube,rod,batchParts} from './art.mjs'
import {houses,shops,princes,meadow,curfew,courting,stops} from './town.mjs'
import {route,clear} from './world.mjs'
import {surface} from './paths.mjs'
import {turnTo} from './cycle.mjs'

const coats=['#3b696c','#923c54','#8b573e','#415287','#b84950','#c17b2a','#3c7356','#7d578e']
const faces=['#ffd2ad','#c58356','#89523e','#ebae81']
const sides=[-1,1]
/// <summary>Give each resident a recognizable silhouette and independent shoulders, elbows and feet.</summary>
function citizen(parent,i,role){
 const root=group(parent),body=group(root,0,.84),head=group(body,0,.912)
 const old=role==='elder',child=role==='child'||role==='runner',woman=i%2===0
 const skin=faces[(i*3+Math.floor(i/4))%4],coat=coats[i%8],hair=old?'#ddd4c3':['#382438','#5f392e','#b05e2d','#35202c'][i%4]
 const scale=role==='child'?.55:role==='runner'?.73:old?.91:1
 root.scale.setScalar(scale)
 root.name=role
 const trousers='#34314a',shoes='#493030'
 part(root,'#65734d',0,.012,0,.39,.011,.26)
 tube(body,skin,0,.611,0,.112,.15,.112)
 part(body,coat,0,.31,0,.311,.433,.208)
 if(woman)part(body,coat,0,-.073,0,.405,.408,.31,'skirt')
 else tube(body,trousers,0,.043,0,.272,.078,.212)
 for(let j=0;j<3;j++)part(body,'#ffe19e',0,.224+.115*j,.202,.021)
 part(head,skin,0,0,0,.247,.284,.238)
 part(head,hair,0,.132,-.052,.268,.207,.25)
 if(woman)part(head,hair,0,old?.27:.019,-.223,.14,old?.154:.288,.139)
 if(child)head.scale.setScalar(1.15)
 for(const side of sides){
  part(head,skin,side*.234,-.015,0,.046,.07,.05)
  part(head,trousers,side*.093,0,.219,.024,.037,.018)
  part(head,hair,side*.098,.067,.218,.056,.013,.019)
  if(old)part(head,'#83553d',side*.094,0,.234,.075,.069,.08,'ring')
 }
 part(head,old&&!woman?hair:'#9b4a47',0,-.113,.212,old&&!woman?.119:.055,old&&!woman?.039:.012,.019)
 if(old)part(head,'#ac7a50',0,.004,.241,.032,.009,.009)
 const legs=[],arms=[]
 for(const side of sides){
  const leg=group(root,.126*side,.852,0),arm=group(body,.301*side,.539)
  tube(leg,trousers,0,-.367,0,.084,.379,.088)
  part(leg,shoes,0,-.756,.042,.102,.094,.164)
  tube(arm,coat,0,-.203,0,.083,.273,.086)
  const hand=part(arm,skin,0,-.517,.006,.078,.098,.076)
  if(side===1)hand.name='Right hand'
  arms.push(arm);legs.push(leg)
 }
 const basket=group(arms[0],0,-.69,0)
 part(basket,'#93572f',0,.048,0,.162,.142,.133,'ring')
 box(basket,'#d79b53',0,-.051,0,.161,.094,.14)
 for(let j=-1;j<=1;j++)part(basket,j?'#d84039':'#7ba742',j*.092,.041,.02,.064)
 if(old){
  rod(arms[0],shoes,.024,[0,-.49,0],[0,-1.405,.109])
  arms[0].rotation.x=-.08
 }
 batchParts(head)
 /// <summary>Coordinate the bow, touch, glance and walk with progress along the street.</summary>
 function pose(actor,p,t){
  const {x,z,face,steps,walking,touch,peek=0}=actor
  const beat=walking?Math.sin(steps):0
  root.position.set(x,surface(x,z),z-(old?.411:.36)*touch)
  root.rotation.y=peek?Math.atan2(p.x-x,p.z-z):face
  body.position.y=.84+.04*Math.abs(beat)
  body.rotation.set((old?.094:0)+touch*.14,0,peek*.29)
  head.rotation.x=touch*.29
  head.rotation.y=walking?0:Math.sin(t*1.19+i)*.18
  basket.visible=!child&&!old&&actor.returning&&!actor.memorial
  for(const [k,side] of sides.entries()){
   legs[k].rotation.x=side*beat*.51
   if(k===1||!old)arms[k].rotation.x=-side*beat*.41-(k?touch*1.44:0)
  }
 }
 return {root,pose}
}
/// <summary>Pick an accessible doorstep beside the front or back of a house.</summary>
function doorstep(index){
 const [x,z]=houses[index%houses.length]
 for(const side of [1,-1])for(const dx of [0,2,-2,4,-4]){
  const point={x:x+dx,z:z+side*6.18}
  if(clear(point.x,point.z,.3))return point
 }
 return {x:0,z:46}
}
/// <summary>Set out to a real shop, then return over the same obstacle-checked path.</summary>
function journey(a,to,speed,task){
 a.task=task;a.path=route(a,to);a.speed=speed
 a.walking=!!a.path.length
 a.wait=a.walking?0:2
}
/// <summary>Spend a walking budget across turns, independent of the frame rate.</summary>
function walk(a,dt){
 let remaining=dt*a.speed
 while(a.path.length&&remaining>0){
  const {x,z}=a.path[0],dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),step=Math.min(remaining,d)
  if(d){
   a.face=turnTo(a.face,Math.atan2(dx,dz),1-Math.exp(-dt*13))
   a.x+=dx*step/d;a.z+=dz*step/d;a.steps+=step*4.22;remaining-=step
  }
  if(step===d)a.path.shift()
 }
 if(a.path.length)return
 a.walking=false
 a.wait=a.task==='honor'?5:a.task==='home'?3:1.8
 if(a.task==='honor')a.face=Math.PI
}
/// <summary>Coordinate a family, a shop trip or a visit to the obelisk, with shorter errands under curfew.</summary>
function errands(a,s,dt){
 if(a.walking){walk(a,dt);return}
 a.wait-=dt
 a.touch=a.task==='honor'?Math.min(1,Math.max(0,5-a.wait)*1.7,Math.max(0,a.wait)*1.7):0
 if(a.wait>0)return
 const war=curfew(s),runner=a.role==='runner'
 const speed=runner?4.1:a.role==='elder'?1.48:war?3.86:2.16
 a.returning=a.task!=='home'
 if(a.returning)return journey(a,a.home,speed,'home')
 a.cycle++
 a.memorial=!runner&&s.siege?.stage==='won'&&(a.cycle+a.i)%3===0
 if(a.memorial)return journey(a,{x:meadow.x+.29,z:meadow.z+1.73},speed,'honor')
 if(runner)return journey(a,[{x:-18,z:46},{x:-4,z:58},{x:11,z:46}][a.i%3],speed,'play')
 const shop=shops[war?0:(a.i+a.cycle)%shops.length]
 journey(a,shop,speed,'buy')
}
/// <summary>Keep the actual prince objects at their walking positions so prompts and destinations agree.</summary>
export function village(scene){
 const root=group(scene),walkers=[],royals=princes.map((person,i)=>({
  home:{x:person.x,z:person.z},person,i,wait:4+i*9,task:'home',cycle:i,steps:0,face:0
 }))
 for(let i=0;i<14;i++){
  const role=i<4?'elder':i<10?'parent':'runner'
  const home=doorstep(i)
  walkers.push({...home,home,i,role,model:citizen(root,i,role),wait:i*.75,cycle:i,task:'home',face:0,steps:0,touch:0,
   child:role==='parent'?citizen(root,i+7,'child'):null})
 }
 root.visible=false
 let owner,lastStage
 /// <summary>Keep children by a doorway with a brief lean into view.</summary>
 function hideChild(model,a,t,p){
  const [x,z]=houses[a.i%houses.length]
  const side=x<p.x?1:-1,peek=Math.max(0,Math.sin(t*1.34+a.i*2.69))**6
  model.root.visible=peek>.02
  if(model.root.visible)model.pose({...a,x:x+side*(3.29+.67*peek),z:z+3.28,peek,walking:false,touch:0},p,t)
 }
 /// <summary>Walk on the visible valley clock, holding a prince still during an approach or conversation.</summary>
 return function update(s,p,dt,t,guide){
  const war=curfew(s),changed=owner!==s||lastStage!==s.siege?.stage
  root.visible=Math.hypot(p.x,p.z-39)<123
  for(const a of royals){
   const {person,i,home}=a
   if(changed)Object.assign(a,{...home,path:[],walking:false,task:'home',wait:6+i*11})
   if(!changed&&courting(s)&&person!==guide&&stops[s.shopTrip]!==person&&Math.hypot(person.x-p.x,person.z-p.z)>5){
    if(a.walking){
     walk(a,dt)
     if(!a.walking&&a.task==='home')a.wait=31+i*7
    }else if((a.wait-=dt)<=0){
     const target=[doorstep(i+2),stops.candy,stops.florist][a.cycle++%3]
     if(a.task==='home')journey(a,target,3.16,'visit')
     else {a.cycle--;journey(a,home,3.16,'home')}
    }
   }
   Object.assign(person,{x:a.x,z:a.z,moving:a.walking,steps:a.steps,face:a.face})
  }
  for(const a of walkers){
   if(changed)Object.assign(a,{...a.home,cycle:a.i,task:'home',walking:false,returning:false,touch:0,wait:a.i*.64})
   if(!root.visible)continue
   const hidden=war&&(a.role==='runner'||a.i<2||a.i===9)
   if(war&&a.role==='runner'){hideChild(a.model,a,t,p);continue}
   a.model.root.visible=!hidden
   if(a.child)a.child.root.visible=!hidden
   if(hidden)continue
   errands(a,s,dt)
   a.model.pose(a,p,t)
   if(!a.child)continue
   if(war)hideChild(a.child,a,t,p)
   else a.child.pose({...a,x:a.x-.66*Math.cos(a.face),z:a.z+.66*Math.sin(a.face),touch:0},p,t)
  }
  owner=s;lastStage=s.siege?.stage
 }
}
/// <summary>Inscribe the participants on a stepped, gold-tipped stone obelisk.</summary>
export function obelisk(parent,names){
 const g=group(parent,meadow.x,surface(meadow.x,meadow.z),meadow.z)
 g.name='Guardians of Bell Town'
 for(const [i,r] of [1.31,1.13,.99].entries())box(g,i===1?'#b59b71':'#e4d7bc',0,.105+.21*i,0,r,.105,r)
 const shaft=group(g,0,2.62)
 shaft.rotation.y=Math.PI/4
 shaft.add(new T.Mesh(new T.CylinderGeometry(.58,1.08,4,4),new T.MeshStandardMaterial({color:'#707788',flatShading:true})))
 shaft.add(new T.Mesh(new T.ConeGeometry(.6,.85,4),new T.MeshStandardMaterial({color:'#d8aa46'})))
 shaft.children[1].position.y=2.41
 for(const side of sides)for(let i=0;i<6;i++)part(g,i%2?'#a73b59':'#fcd385',side*(.64+.079*i),.72,.72-.1*i,.099)
 batchParts(g)
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=1024
 const c=canvas.getContext('2d')
 c.fillStyle='#303043';c.fillRect(0,0,768,1024)
 c.strokeStyle='#e5bf70';c.lineWidth=8;c.strokeRect(14,14,740,996)
 c.textAlign='center';c.fillStyle='#ffdfa3';c.font='bold 55px Georgia'
 c.fillText('GUARDIANS',384,93)
 c.font='italic 33px Georgia';c.fillText('of Bell Town',384,144)
 c.fillStyle='#fff3dc'
 const columns=names.length>20?3:2,rows=Math.ceil(names.length/columns),dy=Math.min(70,793/rows)
 c.font=Math.min(37,dy*.82)+'px Georgia'
 names.forEach((name,i)=>c.fillText(name,(i%columns+.5)*690/columns+39,194+Math.floor(i/columns)*dy,673/columns))
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const plaque=new T.Mesh(new T.PlaneGeometry(1.24,1.65),new T.MeshBasicMaterial({map}))
 plaque.userData.ownsMap=true
 plaque.position.set(0,1.58,.71);plaque.rotation.x=-.09;g.add(plaque)
 return g
}
