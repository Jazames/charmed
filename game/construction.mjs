import * as T from './vendor/three.module.js'
import {part,group,rod,release,batchParts,pet} from './art.mjs'
import {animals} from './rules.mjs'
import {createPlayer} from './player/player.mjs'
import {tree} from './trees.mjs'
import {surface} from './paths.mjs'
import {turnTo} from './cycle.mjs'
import {posts} from './campaign.mjs'
import {phase,workSite,workerSpots,timberBase} from './worksites.mjs'

const {sin,cos,PI,min,max}=Math
/// <summary>Blend two coordinates over a normalized fraction.</summary>
const mix=(a,b,u)=>a+(b-a)*u
const duration=11.6
/// <summary>Stage a hop from the sling, the animal's own job, and a final pose on the completed site.</summary>
export function workerPose(index,t){
 const hop=phase(t,.36,1.43),walk=phase(t,1.38,3.05)
 const task=phase(t,2.9,3.3)*(1-phase(t,4.85,5.21))
 const bite=task*(.5-.5*cos((t-3)*PI*6))
 const back=phase(t,index===1?5.4:5.16,7.43)
 const [ax,ay,az]=workerSpots[index]
 const [bx,bz]=[[timberBase.x-1.14,timberBase.z+.22],[0,1.2],[-2.02,.06]][index]
 const startX=mix(-4.57,-3.14,hop),startZ=mix(2.04,1.76,hop)
 let x=mix(mix(startX,bx,walk),ax,back),z=mix(mix(startZ,bz,walk),az,back)
 let y=1.36*(1-hop)+1.06*sin(PI*hop)
 let facing=mix(1.13,Math.atan2(bx+3.14,bz-1.76),hop)
 let stride=walk>0&&walk<1||back>0&&back<1?1:0
 facing=mix(facing,index===1?PI:1.76,phase(t,2.55,3.09))
 if(index===2){
  const fly=phase(t,2.66,8.75)
  const angle=fly*PI*2
  x=mix(x,-2.02*cos(angle),phase(t,2.66,3.1))*(1-phase(t,7.3,8.75))
  z=mix(z,.06-1.77*sin(angle),phase(t,2.66,3.1))+.34*phase(t,7.3,8.75)
  y+=ay*fly+1.74*sin(PI*fly)
  const flight=phase(t,2.66,3.17)*(1-phase(t,8.15,8.75))
  stride=mix(stride,1.74,flight)
  facing=mix(facing,PI,phase(t,2.62,3.12))-angle
  facing=mix(facing,.37-PI*2,phase(t,7.13,8.75))
 }else{
  // Turn away from the mine face before taking the first step back to the station.
  const heading=index===1?Math.atan2(ax-bx,az-bz):-.14
  facing=turnTo(facing,heading,phase(t,5.06,5.6))
  facing=turnTo(facing,.37,phase(t,7.13,7.72))
  x+=index===0?.097*bite:0
  z-=index===1?.14*bite:0
 }
 return {x,y,z,facing,stride,bite:index===2?0:bite,dig:index===1?task:0,size:mix(.62,1.14,hop)}
}
/// <summary>Replace the selected standing tree with a hinged copy, leaving its stump rooted in the yard.</summary>
function getTimber(root,timber,post){
 const hinge=group(root,timber.x-post.x,.54,timber.z-post.z)
 const trunk=group(hinge)
 const geometry=tree(timber.type,true)
 const wood=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 const pos=geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)
  if(y<.09)pos.setXYZ(i,pos.getX(i)*.56,max(.042,y),pos.getZ(i)*.56)
 }
 wood.scale.set(timber.h*.89,timber.h,timber.h*.89)
 wood.position.y=-.54
 trunk.add(wood)
 hinge.rotation.y=.33
 const notch=part(trunk,'#ffe4a4',-.4,.13,.04,.22,.16,.34,'rock')
 return (t,bite)=>{
  const fall=phase(t,4.96,6.35),impact=phase(t,6.35,6.77)
  trunk.rotation.z=-1.245*fall+.08*sin(impact*PI)+.016*bite
  notch.scale.set(.23,.19,.33).multiplyScalar(phase(t,3.06,4.96))
  hinge.visible=t<7.35
  hinge.scale.setScalar(max(.001,1-phase(t,6.42,7.35)))
 }
}
/// <summary>Fling little wood chips or stones in short arcs away from the paws.</summary>
function debris(root,index){
 const colors=index?['#756674','#c47d4b','#b09b85']:['#ffda99','#cd7c3b','#ffc174']
 const bits=Array.from({length:18},(_,j)=>part(root,colors[j%3],0,0,0,.081,.044,.05,'rock'))
 return t=>bits.forEach((bit,j)=>{
  const age=(t-2.96-j*.041)
  bit.visible=age>0&&age<2.42
  if(!bit.visible)return
  const u=(age%.55)/.55,angle=j*2.4
  bit.position.set((index?0:timberBase.x-.47)+u*cos(angle)*1.29,(index?.22:.64)*(1-u)+3.5*u*(1-u),(index?-.04:timberBase.z+.31)+u*(.53+sin(angle)))
  bit.rotation.set(j,u*6,j+u*5)
 })
}
/// <summary>Let the bird carry a forked stick on its circuit and drop it into the nest.</summary>
function branch(root,helper){
 const nest=new T.Vector3(0,3,.42)
 const twig=group(root)
 rod(twig,'#754326',.042,[-.53,0,0],[.5,.02,0])
 rod(twig,'#905330',.034,[.19,.02,0],[.49,.16,.075])
 batchParts(twig)
 return (t,pose)=>{
  const drop=phase(t,7.45,8.22)
  twig.visible=t>=1.41&&drop<1
  helper.updateMatrix()
  twig.position.copy(helper.userData.mouth).applyMatrix4(helper.matrix).lerp(nest,drop)
  twig.rotation.y=pose.facing
 }
}
/// <summary>Widen from the rider to the job, pull away from the falling tree and finish above the site.</summary>
export function workCamera(lens,index,t,origin){
 const follow=phase(t,1,3.04),wide=phase(t,index===0?4.33:4.84,7.67)
 const tall=index===2
 const look=new T.Vector3(-4.22,1.32,1.82)
 const eye=new T.Vector3(-1.62,2.57,6.17)
 look.lerp(new T.Vector3(...[[1.39,.89,-3.29],[0,.87,-.04],[-1,1.73,0]][index]),follow)
 eye.lerp(new T.Vector3(...[[.02,2.25,1.03],[4.41,1.86,2.41],[3.4,3.72,7.8]][index]),follow)
 look.lerp(new T.Vector3(0,tall?2.76:1.01,0),wide)
 eye.lerp(new T.Vector3(3.8-2*phase(t,7.52,11.5),tall?5.83:8.1,tall?13.8:11.75),wide)
 if(index===0){
  // Hold the crown in frame as it sweeps down, then return to the three timber stacks.
  const reveal=phase(t,4.1,5.53)*(1-phase(t,6.28,7.84))
  const fall=phase(t,4.96,6.35)
  look.lerp(new T.Vector3(2.11+3.21*fall,5.64-3.72*fall,-3.61),reveal)
  eye.lerp(new T.Vector3(4.17,6.48,13.24),reveal)
 }
 eye.sub(look).multiplyScalar(max(1,1.51/lens.aspect)).add(look)
 lens.userData.focusDistance=eye.distanceTo(look)
 lens.position.copy(eye).add(origin)
 lens.lookAt(look.add(origin))
 lens.updateProjectionMatrix()
}
/// <summary>Perform the job on the actual valley floor. The saved post is authoritative on skip and reload.</summary>
export function construction(parent,s,index,environment,drawBackdrop,effect){
 const post=posts[index],q=s.pets[s.siege.posts[index]]
 const root=group(parent),lens=new T.PerspectiveCamera(44,1,.06,382)
 const rider=createPlayer(root,s,true),helper=pet(root,animals[q.id],q.rare)
 const station=workSite(root,index)
 const fell=index===0?getTimber(root,environment.timber,post):null
 const scatter=index===2?null:debris(root,index)
 const carry=index===2?branch(root,helper):null
 const shadow=part(root,'#6d543b',0,0,0,.43,.014,.29)
 let time=0,clock=0
 /// <summary>Match the riding and walking models to the moving ground throughout excavation.</summary>
 function floor(x,z){return surface(post.x+x,post.z+z)-root.position.y}
 return {
  /// <summary>Leave the last pose on screen while the player decides where to go.</summary>
  get finished(){return time>=duration},
  /// <summary>Replay or finish without issuing the quest twice.</summary>
  seek(end){time=end?duration:0},
  /// <summary>Play the entrance, animal action, construction and idle machinery on the visible frame clock.</summary>
  draw(renderer,aspect,dt){
   const before=time
   time=min(duration,time+dt);clock+=dt
   if(before<1.36&&time>=1.36)effect('land')
   if(index!==2&&time>3&&time<5.1&&Math.floor(before*3)!==Math.floor(time*3))effect(index?'bump':'nibble')
   if(!index&&before<6.31&&time>=6.31)effect('land')
   if(before<8.7&&time>=8.7)effect('choose')
   environment.setWorks(index+phase(time,index===0?4.46:1.68,index===0?7.23:5.6),index===0)
   root.position.set(post.x,surface(post.x,post.z),post.z)
   station.userData.run(clock,time)
   rider.root.position.set(-4.34,floor(-4.34,1.93),1.93)
   rider.root.rotation.y=2.07
   rider.animate(clock,{steps:0,steer:0},0,1)
   const pose=workerPose(index,time)
   const y=floor(pose.x,pose.z)
   helper.scale.setScalar(pose.size/helper.userData.height)
   helper.position.set(pose.x,y+pose.y,pose.z)
   helper.rotation.set(index===1?.24*pose.bite:0,pose.facing,0,'YXZ')
   helper.userData.pose(clock,.77,pose.stride,true,pose.bite,pose.dig)
   shadow.position.set(pose.x,y+.032,pose.z)
   shadow.visible=pose.y<.65
   fell?.(time,pose.bite)
   scatter?.(time)
   carry?.(time,pose)
   lens.aspect=aspect
   workCamera(lens,index,time,root.position)
   drawBackdrop(lens,performance.now()/1000,s,post)
  },
  /// <summary>Return to the completed site, including when the player exits early.</summary>
  dispose(){
   environment.setWorks(s.siege.posts.length)
   release(root);root.removeFromParent()
  }
 }
}
