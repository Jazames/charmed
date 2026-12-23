import * as T from './vendor/three.module.js'
import {group,part,box,tube,batchParts,pet,release} from './art.mjs'
import {createPlayer} from './player/player.mjs'
import {prince} from './outings.mjs'
import {animals} from './rules.mjs'
import {stops} from './town.mjs'
import {uniforms} from './campaign.mjs'
import {surface} from './paths.mjs'
import {soldier,collector,sword,remains,prison} from './regiment.mjs'

const {sin,cos,PI,min,max}=Math
const clamp=x=>min(1,max(0,x))
/// <summary>Ease entrances, camera moves and doors without relying on a particular frame rate.</summary>
function ease(t,a,b){
 const u=clamp((t-a)/(b-a))
 return u*u*(3-2*u)
}
/// <summary>Place a small contact shadow under a character, independent of shadow-map quality.</summary>
function ground(parent,r=.51){
 return part(parent,'#6b784d',0,.018,0,r,.016,r*.72)
}
/// <summary>Frame the procession and playfield with rolling hills and a crenellated gate.</summary>
function valley(scene,mode){
 const march=mode==='march',dusk=march||mode==='rescue'||mode==='taken'
 scene.background=new T.Color(dusk?'#ffc8a0':'#bce4ff')
 scene.fog=new T.Fog(scene.background,13,60)
 const sun=new T.DirectionalLight('#fff0c8',2.04)
 sun.position.set(-5,9,6);scene.add(sun,new T.HemisphereLight('#fff9ff','#ffdaa6',1.94))
 const g=group(scene),stone=dusk?'#89728c':'#c3a5a0',roof=dusk?'#523757':'#896596'
 box(g,'#94bb68',0,-.21,0,60,.2,80)
 box(g,'#e3b77d',0,-.069,0,march?4.1:2.35,.07,64)
 const walls=group(g)
 if(march){
  // The army travels toward +Z. Turn the gate to face the soldiers on the same road.
  walls.rotation.y=PI
  walls.position.z=-3.1
  walls.scale.x=1.32
 }
 for(let j=-8;j<=8;j++){
  const x=j*5,z=-38+sin(j*72)*6
  part(g,j%2?'#568b86':'#789b99',x,-2,z,10,7+5*Math.abs(cos(j*3.6)),12)
 }
 for(const side of [-1,1]){
  for(let j=0;j<34;j++){
   const z=(march?1.4:12)-j*1.4,x=side*((march?6.23:13)+sin(j*43)*1.12+(j%4)*1.72)
   const h=2.4+1.1*cos(j*423)
   tube(g,'#81513c',x,.67,z,.155,.71,.155)
   for(let k=0;k<3;k++)part(g,['#377761','#43855e','#5fa168'][k],x,1.46+h*(.34*k),z,1.63-.34*k,h*.58,1.63-.34*k,'cone')
  }
  for(let j=0;j<124;j++){
   const x=side*((march?4.3:2.7)+9.3*Math.abs(sin(j*361))),z=cos(j*387)*14
   part(g,j%5?'#739b51':'#ffdf86',x,.018,z,.11,.099,.09,'rock')
  }
  const x=side*5.22,z=-13.7
  box(walls,stone,side*11.2,1.71,z,8.6,1.71,.69)
  for(let i=0;i<15;i++)box(walls,stone,side*(3.5+i*1.18),3.72,z,.405,.51,.61)
  tube(walls,stone,x,2.75,z,1.84,2.75,1.84)
  tube(walls,'#ffdfa7',x,5.48,z,2,.196,2)
  part(walls,roof,x,7.72,z,2.12,2.38,2.12,'cone')
  box(walls,'#534263',x,4.24,z+1.8,.199,.485,.06)
  box(walls,'#743d36',side*1.343,2.14,z,1.32,2.14,.61)
  for(let h of [1,3.2])box(walls,'#b57839',side*1.37,h,z+.64,1.24,.106,.092)
  if(march){
   box(walls,stone,side*3.05,2.25,z+.69,.32,2.25,.31)
   box(walls,'#ffdf95',side*3.05,4.57,z+.69,.36,.12,.35)
   for(const h of [1,3.2])for(let i=0;i<4;i++)part(walls,'#f6cb7b',side*(.42+.59*i),h,z+.75,.067)
   part(walls,'#e7be60',side*.35,2.1,z+.72,.15,.19,.06,'ring')
   for(const h of [1.72,3.91])box(walls,'#432949',x,h,z+1.83,.17,.46,.045)
   for(let j=0;j<4;j++)box(walls,stone,side*(3.94+j*.87),5.82,z+.72,.26,.43,.4)
   continue
  }
  for(let j=0;j<9;j++){
   const bx=side*11.76,bz=j*2.1-10
   tube(g,'#ae6d41',bx,.671,bz,.33,.69,.33)
   part(g,'#ffc989',bx,1.596,bz,.33,.268,.33,'cone')
  }
  box(g,'#945e42',side*11.78,.763,-1.37,.17,.16,8.66)
 }
 batchParts(g)
}
/// <summary>Put a pet on its own pivot so the walking rig can roll onto its side.</summary>
function animal(scene,q,h=1.21,uniform){
 const root=group(scene),model=pet(root,animals[q.id],q.rare)
 model.scale.setScalar(model.userData.fit(h,1.83*h))
 if(uniform){
  // Fit a service coat to the torso rather than the animal's full height or tail length.
  const size=new T.Box3().setFromObject(model).getSize(new T.Vector3())
  const coat=group(model),scale=model.scale.x
  coat.name='Field coat'
  const wide=Math.min(h*.46,size.x*.5)/scale,deep=Math.min(h*.38,size.z*.34)/scale
  const high=Math.min(size.y*.54,h*.52)/scale
  coat.position.set(0,high,0)
  part(coat,uniform.main,0,0,0,wide*1.11,high*.63,deep)
  for(const end of [-1,1]){
   part(coat,uniform.trim,0,0,end*deep*.47,wide,high*.58,deep*.082,'ring')
   box(coat,uniform.main,end*wide*.96,.01,0,wide*.13,high*.29,deep*.54)
   box(coat,uniform.metal,end*wide*1.1,.01,0,wide*.04,high*.088,deep*.25)
  }
  batchParts(coat)
 }
 const shade=ground(root,h*.48)
 /// <summary>Blend a pounce or stagger into a resting pose on the grass.</summary>
 function pose(t,walk=0,down=0,hit=0){
  const fall=ease(down,0,.51)
  model.rotation.z=fall*1.52+.25*hit
  model.position.y=fall*h*.31+Math.abs(sin(hit*PI))*.23
  shade.position.x=-fall*.39
  model.userData.pose(t,.36,walk*(1-fall),!!down)
 }
 return {root,pose}
}
/// <summary>Build the targets once and keep runtime meshes separate from encounter data.</summary>
function combat(scene,s,field){
 const hero=createPlayer(scene,{...s,uniform:s.siege.uniform},true)
 const blade=sword(hero.root),shade=ground(hero.root,.62)
 shade.scale.z=1.34
 const boss=field.general&&collector(scene)
 const allies=field.allies.map(a=>animal(scene,a.q,a.bird?.72:a.hp>=4?1.69:1.04,uniforms[s.siege.uniform]))
 const foes=field.foes.map(a=>{
  const root=group(scene,a.x,0,a.z)
  ground(root,.6)
  if(field.kind!=='training')return {root,guard:soldier(root),pile:remains(root)}
  const dummy=group(root)
  tube(dummy,'#834f35',0,.87,0,.084,.89,.084)
  box(dummy,'#bb7543',0,1.16,0,.751,.054,.066)
  part(dummy,'#ffcd67',0,1.14,0,.445,.567,.301)
  part(dummy,'#f6cd71',0,1.82,0,.334)
  tube(dummy,'#99503e',0,2.037,0,.429,.055,.429)
  for(let i=0;i<5;i++)tube(dummy,i%2?'#fff5d6':'#be3848',0,1.238,.24+i*.045,.398-i*.077,.039,.398-i*.077).rotation.x=PI/2
  batchParts(dummy)
  return {root,dummy}
 })
 const trail=new T.Mesh(new T.RingGeometry(1.58,1.81,26,1,.08,2.48),new T.MeshBasicMaterial({color:0xffeb9d,side:T.DoubleSide,transparent:true}))
 hero.root.add(trail);trail.rotation.x=-PI/2
 /// <summary>Follow the bike at a high angle with a wide view of approaching opponents.</summary>
 return (t,lens)=>{
  const r=field.rider,u=clamp(1-r.cool/.52)
  const arc=r.cool?1.27-2.62*ease(u,.03,.64)+2.62*ease(u,.68,1):1.27
  const level=surface(r.x,r.z)
  hero.root.position.set(r.x,level,r.z)
  hero.root.rotation.set(0,r.face,r.lean,'YXZ')
  if(boss){
   const g=field.general,fall=ease(3-g.down,0,.25)*ease(g.down,0,.32)
   boss.root.position.set(g.x,surface(g.x,g.z)+fall*.31,g.z)
   boss.root.rotation.x=-fall*1.53
   boss.pose(t,Number(g.walk))
  }
  hero.animate(t,r,0,1,0,1,null,{sword:arc})
  hero.palms[1].getWorldPosition(blade.position);hero.root.worldToLocal(blade.position)
  blade.rotation.set(1.08,arc,0,'YXZ')
  blade.scale.setScalar(1.24)
  trail.position.set(.39,1.15,.004);trail.visible=u<.74
  trail.material.opacity=.77*sin(u/.74*PI)
  field.allies.forEach((a,i)=>{
   const model=allies[i],jump=a.cool>.84?.24*sin((1.17-a.cool)*9.51):0
   model.root.position.set(a.x,surface(a.x,a.z)+jump+(a.bird?(1-ease(a.down,0,.54))*(1.27+.22*sin(t*5+i)):0),a.z);model.root.rotation.y=a.face
   model.pose(t,a.walk?1:0,a.down,a.hit*4)
  })
  field.foes.forEach((a,i)=>{
   const {guard,pile,dummy,root}=foes[i]
   root.position.set(a.x,surface(a.x,a.z),a.z)
   if(dummy){dummy.rotation.x=-1.52*ease(a.down,0,.44);return}
   pile.visible=a.hp<=0;guard.root.visible=!pile.visible
   if(pile.visible){
    pile.position.y=1.32*(1-ease(a.down,0,.37))+.25*sin(PI*ease(a.down,.37,.62))
    pile.rotation.y=2.92*ease(a.down,0,.41)+i
   }else{
    guard.root.rotation.set(a.hit*1.7,a.face,0,'YXZ')
    guard.pose(t+i,a.walk?1:0,a.cool>.83?sin((1.32-a.cool)*6.41):0)
   }
  })
  const d=6.8*max(1,1.17/lens.aspect),x=sin(r.yaw),z=cos(r.yaw)
  lens.position.set(r.x+d*x+z,level+4.22+r.pitch,r.z+d*z-x)
  lens.lookAt(r.x-x*2,level+1.26,r.z-z*2)
 }
}

/// <summary>Repeat each moving part of one synchronized soldier across the ranks in a single draw call.</summary>
function marchingRanks(formation){
 const guard=soldier(new T.Group())
 ground(guard.root,.51)
 const columns=4,rows=9
 const parts=[],local=new T.Matrix4(),world=new T.Matrix4()
 guard.root.traverse(mesh=>{
  if(!mesh.isMesh)return
  const count=mesh.isInstancedMesh?mesh.count:1
  const copies=new T.InstancedMesh(mesh.geometry,mesh.material,count*columns*rows)
  copies.instanceMatrix.setUsage(T.DynamicDrawUsage)
  copies.frustumCulled=false
  if(mesh.instanceColor){
   const color=new T.Color()
   for(let i=0;i<copies.count;i++){
    mesh.getColorAt(i%count,color)
    copies.setColorAt(i,color)
   }
  }
  formation.add(copies)
  parts.push({mesh,copies,count})
 })
 return (t,walk)=>{
  guard.pose(t,walk)
  guard.root.updateMatrixWorld(true)
  for(const {mesh,copies,count} of parts){
   for(let i=0;i<count;i++){
    if(mesh.isInstancedMesh){
     mesh.getMatrixAt(i,local)
     world.multiplyMatrices(mesh.matrixWorld,local)
    }else world.copy(mesh.matrixWorld)
    const dx=world.elements[12],dz=world.elements[14]
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
     world.elements[12]=dx+(col-(columns-1)/2)*1.76
     world.elements[14]=dz-row*2.14
     copies.setMatrixAt((row*columns+col)*count+i,world)
    }
   }
   copies.instanceMatrix.needsUpdate=true
  }
 }
}
/// <summary>Meet the four columns head on, then cut behind them to reveal the castle they are approaching.</summary>
function procession(scene){
 const formation=group(scene),march=marchingRanks(formation),general=collector(scene)
 formation.name='Marching army'
 return (t,lens)=>{
  const stop=ease(t,10,11),wide=max(1,1.54/lens.aspect)
  const lead=-14+1.78*(min(t,10)+.5*stop)
  general.root.position.z=lead-19.4;general.pose(t,1-stop)
  formation.position.z=lead
  march(t*.94,1-stop)
  if(t<5.6){
   const u=ease(t,0,5.6)
   lens.position.set(1.25*(1-u),4.3-1.68*u,6.35+(wide-1)*6)
   lens.lookAt(0,1.03,lead-2.4)
  }else{
   const u=ease(t,5.6,11)
   lens.fov=48;lens.updateProjectionMatrix()
   lens.position.set(3.5-2*u,9.6-1.3*u,lead-24*wide)
   lens.lookAt(0,3.16-.15*u,lead+3)
  }
 }
}
/// <summary>Show the royal family and the messenger together, then follow either choice.</summary>
function dialogue(scene,s,mode){
 const w=s.siege,jailed=mode==='jail',capture=['capture','reunion','jail'].includes(mode)
 const taking=mode==='taken',note=['messenger','prince','pets'].includes(mode)
 const king=stops[s.spouse||w.captured?.spouse]
 const hero=createPlayer(scene,{...s,uniform:w.uniform},false)
 const mate=mode==='lost'||jailed?null:prince(scene,king)
 ground(hero.root)
 if(mate)ground(mate.root)
 const visitor=note||taking||capture?soldier(scene,capture?'general':taking?'guard':'herald',capture):null
 if(visitor)ground(visitor.root)
 const cell=capture?prison(scene):null
 if(cell)cell.root.position.set(1.5,0,-.58)
 const roster=taking?w.captured.pets:mode==='pets'||mode==='reunion'?s.pets:mode==='lost'?[s.pets[0]]:[]
 const friends=roster.slice(0,6).map(q=>animal(scene,q,.81))
 const first=taking?animal(scene,s.pets[0],.86):null
 return (t,lens,speaking)=>{
  const move=ease(t,0,1.85),turn=ease(t,1.8,2.45),away=ease(t,.7,5.4)
  const ready=capture||note||taking
  hero.root.position.set(ready?-2:mode==='lost'?0:-.91,0,.44)
  hero.root.rotation.y=ready?1.22:.77
  hero.animate(t,{steps:0},taking?.66:.12,0)
  if(mate){
   const walking=capture||taking
   mate.root.position.set(capture?-.86+.43*move:taking?.59:note?-.65:.91,0,
    taking?-away*10:capture?3.5-2.78*move:-.24)
   mate.root.rotation.y=capture?2.58-turn*1.71:taking?PI:note?1.02:-.81
   const talk=speaking ? .53+.39*sin(t*19) : 0
   mate.animate(t,{moving:walking&&(taking||move<1),steps:t*8},.31+.154*sin(t*4),0,0,1,null,{talk})
  }
  if(visitor){
   if(capture){
    const enter=jailed?1:move
    visitor.root.position.set(1.5,0,3.24-3.82*enter)
    visitor.root.rotation.y=PI*(1-(jailed?1:turn))
    visitor.pose(t,1-enter,.05)
    cell.door.position.x=jailed?0:3*(1-ease(t,2.1,3.32))
   }else{
    visitor.root.position.set(1.875,0,taking?-away*10:-6.24+6*move)
    visitor.root.rotation.y=taking?PI:-1.02*move
    visitor.pose(t,taking?1:1-move)
   }
  }
  friends.forEach((a,i)=>{
   a.root.position.set(taking?-.72+(i%3)*.86:(i-(friends.length-1)/2)*.87,0,
    taking?1.06+Math.floor(i/3)-10*away:1.585)
   a.root.rotation.y=taking?PI:.48-.15*i
   a.pose(t+i,taking?1:0)
   if(mode==='pets')a.root.position.y=.196*max(0,sin(t*6+i))
  })
  if(first){first.root.position.set(-1.02,0,1);first.pose(t)}
  const width=ready||friends.length>2?8.51:5.63
  const d=max(width,width*1.61/lens.aspect)
  lens.position.set(.4+sin(t*.31)*.34,2.32+d*.094,d)
  lens.lookAt(0,1.17,.22)
 }
}
/// <summary>Isolate story cameras and free all transient meshes on every screen change.</summary>
export function siegeView(s,mode,field,world){
 const scene=world?group(world.scene):new T.Scene(),lens=new T.PerspectiveCamera(world?58:40,1,.06,world?382:100)
 if(!world)valley(scene,mode)
 const animate=field?combat(scene,s,field):mode==='march'?procession(scene):dialogue(scene,s,mode)
 let elapsed=0
 return {
  /// <summary>Drive animation from the visible frame clock so slow hardware still shows the scene.</summary>
  draw(renderer,aspect,dt,speaking=false){
   elapsed+=dt
   lens.aspect=aspect;lens.updateProjectionMatrix()
   animate(field?.time??elapsed,lens,speaking)
   if(world)return world.draw(lens,elapsed)
   renderer.clear();renderer.render(scene,lens)
  },
  /// <summary>Free transient models without touching the castle and valley.</summary>
  dispose(){scene.removeFromParent();release(scene)}
 }
}
