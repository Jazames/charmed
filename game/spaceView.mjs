import * as T from './vendor/three.module.js'
import {group,box,tube,part,rod,batchParts,release} from './art.mjs'
import {prince} from './outings.mjs'
import {createPlayer} from './player/player.mjs'
import {stops} from './town.mjs'
import {hasPort,launchPad,missing} from './voyage.mjs'
import {surface,clamp} from './paths.mjs'

const {sin,cos,PI}=Math
const cream='#fff2d3',gold='#efbb52',teal='#16545c',iron='#354360',rose='#d84661'
/// <summary>Ease a camera movement between two cues in seconds.</summary>
function glide(t,start,end){
 const u=clamp((t-start)/(end-start))
 return u*u*(3-2*u)
}
/// <summary>Mount a brass spyglass with a sliding barrel and removable wide objective on a tripod.</summary>
function telescope(parent,upgraded){
 const base=group(parent)
 base.name=upgraded?'Crystal telescope':'Telescope'
 for(let i=0;i<3;i++){
  const x=.62*cos(i*2*PI/3),z=.62*sin(i*2*PI/3)
  rod(base,'#915038',.057,[x,0,z],[0,1.43,0])
  rod(base,gold,.022,[x*.57,.62,z*.57],[0,.69,0])
  tube(base,iron,x,.044,z,.076,.048,.076)
 }
 tube(base,gold,0,1.39,0,.116,.14,.116)
 const lens=group(base,0,1.57)
 lens.rotation.set(-.4,.22,-1.1,'YXZ')
 for(const [y,r,h,c] of [[-.59,.074,.22,iron],[-.39,.116,.15,gold],[.13,.169,.46,teal],
  [-.28,.182,.046,gold],[.44,.18,.022,gold],[.62,.19,.07,gold],[.69,.17,.01,'#7ccbea']]){
  tube(lens,c,0,y,0,r,h,r)
 }
 if(upgraded){
  tube(lens,iron,0,.77,0,.216,.096,.216)
  tube(lens,gold,0,.91,0,.305,.07,.305)
  part(lens,'#8aeedc',0,.979,0,.28,.069,.28)
  rod(lens,gold,.028,[.19,-.15,0],[.19,.27,0])
 }
 batchParts(base)
 return base
}
/// <summary>Fit the scout rocket with three flared fins, a camera and a checkerboard belt.</summary>
function rocket(parent,probe){
 const hull=group(parent)
 hull.name=probe?'Jungle scout':'Test rocket'
 tube(hull,iron,0,.59,0,.48,.24,.48)
 part(hull,cream,0,2.52,0,.83,2.27,.83)
 tube(hull,rose,0,2.04,0,.84,.17,.84)
 part(hull,rose,0,4.38,0,.638,.91,.638,'cone')
 part(hull,gold,0,5.28,0,.052)
 for(let i=0;i<3;i++){
  const fin=group(hull)
  fin.rotation.y=i*2*PI/3+PI/6
  part(fin,rose,0,1.01,.77,.183,1.04,.496,'skirt').rotation.x=-.28
  part(fin,iron,0,.119,1.028,.16,.121,.223)
 }
 for(let i=0;i<20;i++){
  const band=group(hull)
  band.rotation.y=PI*i/10
  box(band,i%2?iron:cream,0,1.73,.779,.124,.134,.027)
 }
 for(const [r,z,c] of [[.367,.769,gold],[.297,.832,iron],[.221,.862,probe?'#52d6ca':'#6089ae']])
  part(hull,c,0,2.97,z,r,r,.083)
 part(hull,cream,-.077,3.044,.938,.056)
 if(probe){
  for(const side of [-1,1]){
   rod(hull,gold,.041,[0,2.55,0],[1.69*side,2.55,0])
   box(hull,iron,side*1.59,2.55,0,.64,.463,.056)
   for(let i=-1;i<=1;i++)for(const j of [-1,1])box(hull,'#527acf',side*1.59+i*.398,2.55+.201*j,.077,.177,.177,.022)
  }
 }
 batchParts(hull)
 return hull
}
/// <summary>Build a trestle gantry, fuel tanks, service cabin and circular pad from the delivered supplies.</summary>
function facility(parent){
 const yard=group(parent)
 yard.name='Bell Town Spaceport'
 tube(yard,iron,0,-.066,0,4.74,.118,4.74)
 tube(yard,'#767490',0,.044,0,3.15,.06,3.15)
 part(yard,cream,0,.11,0,2.27,2.27,.435,'ring').rotation.x=PI/2
 for(let i=0;i<10;i++){
  const a=i*PI/5
  part(yard,gold,4.51*cos(a),.12,4.51*sin(a),.092)
 }
 const wood='#b9683b'
 for(const x of [-3.23,-2.23]){
  for(const z of [-1.7,-.67])box(yard,wood,x,3,z,.075,3,.075)
  for(let i=0;i<5;i++)rod(yard,wood,.055,[x,i*1.14,-1.7],[x,(i+1)*1.14,-.67])
 }
 for(let i=0;i<5;i++){
  box(yard,iron,-2.73,i*1.14,-1.18,.664,.054,.664)
  for(const side of [-1,1])rod(yard,wood,.051,[-2.73+side*.5,i*1.14,-.67],[-2.73-side*.5,(i+1)*1.14,-.67])
 }
 box(yard,cream,-1.91,5.79,-1.18,1.61,.097,.68)
 box(yard,rose,-2.73,6.07,-1.18,.47,.21,.45)
 part(yard,gold,-2.73,6.34,-1.18,.156)
 for(let i=0;i<2;i++){
  const x=2.19+i*1.07
  tube(yard,cream,x,1.17,-1.39,.486,1.1,.486)
  part(yard,cream,x,2.24,-1.39,.486,.37,.486)
  tube(yard,teal,x,1.78,-1.39,.49,.174,.49)
  tube(yard,rose,x,2.62,-1.39,.16,.088,.16)
 }
 box(yard,teal,.38,.988,-3.52,1.99,.96,.594)
 box(yard,cream,.38,2,-3.52,2.13,.12,.746)
 for(let i=0;i<5;i++)box(yard,'#ffde8c',-1.03+i*.714,1.34,-2.92,.286,.283,.036)
 batchParts(yard)
 return yard
}
/// <summary>Keep completed construction visible on the same side of town as the meadow.</summary>
export function spaceport(parent,s){
 if(!s.voyage)return
 for(const item of missing(s.voyage)){
  const g=group(parent,item.x,surface(item.x,item.z),item.z)
  g.name=item.name
  box(g,'#975638',0,.265,0,.49,.257,.397)
  for(const x of [-.37,.37])box(g,gold,x,.28,0,.041,.29,.416)
  if(item.i===0){
   for(const i of [-1,0,1])part(g,i?'#7de1cb':'#c6fcff',i*.165,.796,0,.13,i?.24:.39,.153,'rock',-i*.43)
  }else if(item.i===1){
   part(g,gold,0,.889,0,.355,.355,.433,'ring')
   part(g,'#95e4ff',0,.889,0,.333,.333,.095)
  }else for(let j=0;j<3;j++){
   const wood=item.i===2
   box(g,wood?'#cf8b46':'#99a3b5',0,.637+j*.16,0,wood?.846:.442,.073,.25).rotation.y=.109*j
  }
  batchParts(g)
 }
 if(!hasPort(s))return
 const {x,z}=launchPad,g=group(parent,x,surface(x,z),z)
 facility(g)
 if(s.voyage.phase!=='complete')rocket(g,s.voyage.phase==='mission').position.y=.11
 telescope(g,true).position.set(-2.04,.07,3.21)
}
/// <summary>Wrap blue water, rainforest, a winding river and drifting cloud bands around a globe.</summary>
function planet(scene){
 const globe=group(scene)
 globe.name='The jungle planet'
 const sphere=new T.SphereGeometry(1,104,72),points=sphere.attributes.position,colors=[]
 const shades=['#147d99','#2abfb2','#bdd679','#388551','#1e594c','#71ad55','#e7efff'].map(c=>new T.Color(c))
 for(let i=0;i<points.count;i++){
  const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
  const hill=sin(6*x+4*z)+cos(y*8-z*5)+sin(9*z+4*y)+sin(19*x-15*y)*.41+cos(27*y+12*x+7*z)*.17
  const river=Math.abs(x-.15-.165*sin(y*9)-.051*sin(y*21))
  const k=Math.abs(y)>.93?6:hill<-.48?0:river<.032||hill<-.22?1:hill<-.13?2:hill<.7?5:hill<1.35?3:4
  colors.push(...shades[k].toArray())
 }
 sphere.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 globe.add(new T.Mesh(sphere,new T.MeshStandardMaterial({vertexColors:true})))
 const clouds=group(globe)
 for(let j=0;j<18;j++){
  const a=j*2.39,b=.89*sin(j*1.93)
  const puff=group(clouds)
  puff.rotation.set(b,a,sin(j*17)*.14,'YXZ')
  for(let i=-2;i<=2;i++)part(puff,'#e4f7ff',i*.067,.016*cos(i*3+j),1.014-i*i*.002,.098,.027,.018)
 }
 batchParts(clouds)
 return {globe,clouds}
}
/// <summary>Track the rocket from ignition through a failed start, a hop, a test flight or orbit.</summary>
function flight(scene,ship,mode){
 const smoke=Array.from({length:21},(_,i)=>part(scene,i%2?'#c8a9b4':'#f6e6ce',0,0,0,.1))
 const jet=group(ship,0,.36)
 for(const [r,c] of [[.334,'#ff9536'],[.23,'#fff6a4']])part(jet,c,0,r===.334?-1.04:-.79,0,r,r*3.56,r,'cone',PI)
 const glow=new T.PointLight('#ff9f41',0,9)
 jet.add(glow)
 /// <summary>Lift from rest with increasing speed. Gravity takes over after the second engine cuts.</summary>
 return function launch(t){
  const age=Math.max(0,t-1.5),hop=mode===1,climb=mode>1
  const power=climb?glide(t,1,1.6):glide(t,.91,1.35)*(1-glide(t,1.54,hop?2.08:1.77))
  const height=hop?Math.max(0,5.9*age-4.9*age*age):climb?2.1*age*age:0
  ship.position.y=.11+height
  ship.position.x=power*.029*sin(t*67)
  ship.rotation.z=hop?.16*sin(2.6*age)*(1-glide(t,2.74,3.14)):.016*power*sin(t*46)
  jet.visible=power>0
  glow.intensity=52*power
  jet.scale.y=(.81+.17*cos(t*41))*power
  smoke.forEach((puff,i)=>{
   const u=(t-1-i*.042)/2.39,a=i*2.4,r=.36+u*(2+i%4)
   puff.visible=u>0&&u<1
   if(!puff.visible)return
   puff.position.set(r*cos(a),.31+u*u*(1.21+i%3),r*sin(a))
   puff.scale.setScalar(.96*sin(u*PI))
  })
  return height
 }
}
/// <summary>Stage the royal observatory, spaceport and deep-space rendezvous on the story clock.</summary>
export function spaceView(s,mode,effect){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(41,1,.04,220)
 scene.background=new T.Color('#141632')
 const key=new T.DirectionalLight('#ffe6b3',2.57)
 key.position.set(-6,9,5)
 scene.add(key,new T.HemisphereLight('#e3e7ff','#f3b9aa',1.45))
 const stars=group(scene),ground=group(scene),{globe,clouds}=planet(scene)
 for(let i=1;i<=352;i++){
  const a=i*2.399,b=1.5*sin(i*3.61)
  part(stars,i%5?'#fff3dd':'#b0e8ff',76*cos(b)*sin(a),76*sin(b),76*cos(b)*cos(a),i%9?.087:.191)
 }
 batchParts(stars)
 const pads=['pad','credits'].includes(mode)||typeof mode==='number'
 const orbit=mode==='credits',mission=mode===3,playing=typeof mode==='number'
 const duration=mission?10:mode===2?5.4:4
 box(ground,'#395757',0,-.22,0,30,.22,24)
 for(let i=0;i<14;i++){
  const x=i*4-26
  part(ground,i%2?'#394263':'#313352',x,-1,-16,5.6,2.6+2.4*cos(2.6*i),6.9,'rock')
 }
 batchParts(ground)
 let ship,launch,mate,hero
 if(pads){
  if(!orbit)facility(ground)
  ship=rocket(scene,mission||orbit||s.voyage.tests===3)
  ship.position.y=.11
  if(playing)launch=flight(scene,ship,mode)
 }else{
  const terrace=group(ground)
  tube(terrace,'#695777',0,-.149,0,4.72,.168,4.72)
  for(let i=-8;i<=8;i++){
   const x=4.29*sin(i*.19),z=-4.29*cos(i*.19)
   box(terrace,'#a4808d',x,.482,z,.18,.47,.18)
   part(terrace,gold,x,.994,z,.163)
   if(i<8)rod(terrace,'#f6c486',.062,[x,.85,z],[4.29*sin((i+1)*.19),.85,-4.29*cos((i+1)*.19)])
  }
  batchParts(terrace)
  telescope(ground,mode==='survey'||mode==='port').position.set(.67,.02,-.66)
  mate=prince(scene,stops[s.spouse])
  hero=createPlayer(scene,s,false)
  mate.root.position.set(-.04,.02,.36);mate.root.rotation.y=-.62
  hero.root.position.set(-1.36,.02,.54);hero.root.rotation.y=1.09
 }
 let elapsed=0
 return {
  /// <summary>Advance only once the whole flight has been shown.</summary>
  get finished(){return playing&&elapsed>=duration},
  /// <summary>Keep the actors away from the text and adapt the framing to narrow windows.</summary>
  draw(renderer,aspect,dt,speaking){
   if(playing&&elapsed<1.18&&elapsed+dt>=1.18)effect?.(['sputter','hop','launch','launch'][mode])
   if(mode===1&&elapsed<2.71&&elapsed+dt>=2.71)effect?.('land')
   elapsed+=dt
   const t=elapsed,wide=Math.max(1,1.46/aspect),level=launch?launch(t):0
   camera.aspect=aspect;camera.updateProjectionMatrix()
   stars.position.y=camera.position.y
   globe.rotation.set(.12,.36+t*.047,-.34);clouds.rotation.y=.028*t
   if(orbit||mission&&t>5.39){
    ground.visible=false
    const u=orbit?1:glide(t,5.39,10)
    camera.position.set(0,0,12*wide);camera.lookAt(0,0,0)
    stars.position.y=0
    globe.position.set(orbit?3.9:1.92,-.61,-4)
    globe.scale.setScalar(1.47+3.54*u)
    ship.scale.setScalar(.56-.27*u)
    ship.position.set(orbit?-3.92:-7.4+6.42*u,orbit?-1.69+.18*cos(t):-.75+1.39*u,1)
    ship.rotation.set(-.45,-.43,orbit?-.99:-1.24+.67*u)
   }else if(pads){
    const follow=level*(1-glide(t,3.31,5.17)*.61)
    camera.position.set(3.8+sin(t*.37),5.1+follow,14.43*wide)
    camera.lookAt(0,2.94+follow,0)
    globe.position.set(6.73,8.24,-23);globe.scale.setScalar(1.91)
   }else{
    const zoom=mode==='survey'?glide(t,.9,4):0
    hero.animate(t,{steps:0},.18,0)
    mate.animate(t,{steps:0},.27+.119*sin(t*3),0,0,1,null,{talk:speaking?.51+.41*sin(t*19):0})
    globe.position.set(4.86-3.49*zoom,3.42+1.4*zoom,-13)
    globe.scale.setScalar(1.08+2.39*zoom)
    camera.position.set(.46+sin(t*.26)*.29,1.65+3.2*zoom,6.46*wide-7.04*zoom)
    camera.lookAt(.04+1.4*zoom,1.42+3.41*zoom,-.19-12.81*zoom)
   }
   renderer.clear();renderer.render(scene,camera)
  },
  /// <summary>Dispose only the geometry owned by this shot.</summary>
  dispose(){release(scene)}
 }
}
