import * as T from '../vendor/three.module.js'
import {bicycle,rod,box} from '../art.mjs'
import {saddle} from '../saddle.mjs'
import {joint} from './surface.mjs'
import {reach,walkCycle} from './motion.mjs'
import {portrait,tones} from './face.mjs'
import {hairstyle} from './hair.mjs'
import {outfit} from './outfit.mjs'
import {limb,hand,shoe} from './limbs.mjs'
import {palette} from './textiles.mjs'

const ease=T.MathUtils.smoothstep
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0)
/// <summary>Rotate the pedal spindle around the crank. The shoe rests on its flat top.</summary>
function pedal(frame,side){
 const axis=new T.Vector3(side*.126,.425,.014)
 const crank=rod(frame,'#d69c48',.016,axis.toArray(),[side*.176,.6,.014])
 const tread=box(frame,'#43314a',0,0,0,.062,.012,.046)
 const direction=new T.Vector3()
 /// <summary>Return the ankle target for this side of the bike.</summary>
 return function spin(phase){
  const p=tread.position.set(side*.176,.425+.175*Math.cos(phase),.014+.175*Math.sin(phase))
  direction.subVectors(p,axis)
  crank.position.lerpVectors(axis,p,.5)
  crank.scale.y=direction.length()/2
  crank.quaternion.setFromUnitVectors(up,direction.normalize())
  return p.clone().add(new T.Vector3(0,.108,-.044))
 }
}
/// <summary>Construct the playable character. Only the vehicle is shared with the town scene.</summary>
export function createPlayer(parent,s,bike,pony=null){
 const root=joint(parent),frame=bike?joint(root):null,vehicle=bike&&!pony?bicycle(frame,s):null
 root.userData.castle=!!(s.display||s.castleCamera)
 const horse=bike&&pony?saddle(frame,pony):null
 const pivot=joint(root),hips=joint(pivot),spine=joint(hips,0,.139),body=joint(spine,0,-.139)
 const head=joint(body,0,.938),skin=tones[s.skin],fabric=palette(s)
 const emote=s.display?null:portrait(head,s.skin,s.hair,fabric.main)
 const tail=s.display?null:hairstyle(head,s.hair,s.cut,fabric.main)
 const clothes=outfit(hips,body,head,skin,fabric)
 if(s.display)head.visible=false
 const limbs=[-1,1].map(side=>({
  side,leg:limb(pivot,false,skin,fabric,side),arm:limb(pivot,true,skin,fabric,side),
  ...hand(pivot,skin,side),boot:shoe(pivot,fabric),turn:vehicle?pedal(frame,side):null
 }))
 const palms=limbs.map(l=>l.palm)
 const legs=[],gait=walkCycle()
 const forward=new T.Vector3(0,0,1),foot=new T.Vector3(),grasp=new T.Vector3(),pole=new T.Vector3()
 const shoulder=new T.Vector3(),hip=new T.Vector3(),line=new T.Vector3()
 /// <summary>Move a contact on the torso into hip-pivot space, independent of the world camera.</summary>
 function toPivot(point){
  return point.add(body.position).applyQuaternion(spine.quaternion).add(spine.position).add(hips.position)
 }
 /// <summary>Blend the walk, two-handed offering, mounting, ride, tumble, recovery and waltz around fixed contacts.</summary>
 function animate(t,p,attention=0,boarding=bike?1:0,whistle=0,sideStep=1,fall=null,pose=null){
  const phase=p.steps||0,crank=p.cadence||0,turn=p.steer||0
  const seat=ease(boarding,.03,.94),lift=Math.sin(Math.PI*seat)
  const bounce=horse?.animate(t,p,seat)||0
  const walk=gait(t,phase,!!p.moving&&!p.bike,root.rotation.y,!!fall||seat===1)
  const {stride}=walk
  const tuck=fall?.tuck||0,crouch=fall?.crouch||0,prone=fall?.prone||0
  const angle=fall?.angle||0,dance=pose?.dance||0
  const idle=bike?0:.032
  const sway=.018*stride+.018*dance*Math.sin(phase*.5)+idle
  pivot.rotation.x=angle
  pivot.position.set(0,1-Math.cos(angle)+(fall?.height||0),-Math.sin(angle))
  hips.position.set(sway-sideStep*lift*.081,
   1.013+(horse?.76+bounce:.143+.009*Math.cos(2*crank))*seat+(horse?.288:.096)*lift-.033*stride**2-.485*crouch,
   -.174*seat-.18*crouch)
  spine.rotation.set((horse?.12:.384)*seat+.157*lift+.72*tuck+.753*crouch+.036*attention,
   -.202*sideStep*lift-.095*stride-idle*2.6+.029*Math.sin(t*1.2),
   -idle*1.27+sideStep*.1*lift+.052*stride+.071*dance*Math.sin(phase))
  spine.position.y=.139+.005*Math.sin(t*2.63)+.013*dance*Math.cos(phase*2)
  head.rotation.set((horse?-.09:-.339)*seat+.023*Math.sin(1.93*t)+.246*attention-.078*whistle+.362*tuck-.32*crouch,
   -.221*turn+.25*prone+.094*Math.sin(1.17*t)*(1-attention)+.19*dance*Math.sin(phase*.5),
   -.42*(p.lean||0)+.034*Math.sin(t*.98))
  const pain=fall?.wince||0,pluck=fall?.pears?.find(pear=>pear.grab>0)
  if(fall?.cactus){
   const twist=pluck?(pluck.hand?1:-1)*pluck.grab:0
   spine.rotation.x+=pain*.54+Math.abs(twist)*.16
   spine.rotation.y+=pain*.72-twist*.38
   spine.rotation.z-=pain*.41+twist*.114
   head.rotation.x+=Math.abs(twist)*.48-.36*pain
   head.rotation.z+=pain*.51
   spine.position.y+=.046*fall.breath
   spine.rotation.x-=.14*fall.breath
   head.rotation.x-=.17*fall.breath
   head.rotation.y-=.27*twist
  }
  const blink=Math.max(pain,1-Math.abs(t%4.29-2.36)*9,1-Math.abs(t%7.351-1.14)*10,prone)
  emote?.(pose?.sleep?1:blink,Math.max(attention,dance,bike?0:.5),whistle,fall?.grimace,fall?.breath)
  const speed=Math.min(1,Math.abs(p.speed||0)*.17)
  const breeze=.084*Math.sin(t*2.1)+stride*.265+turn*.47+lift*sideStep*.37
  tail?.(t,breeze,.046+.34*speed-prone*.14+lift*.13)
  clothes.train?.(t,breeze*.5+.18*walk.swish,.146+.56*speed+prone*.89)
  legs.length=0
  if(vehicle){
   vehicle.front.rotation.y=-turn*.34
   for(const wheel of vehicle.wheels)wheel.rotation.z=phase
  }
  for(const {side,leg,arm,palm,fingers,boot,turn:spin} of limbs){
   const lead=side===sideStep,step=side*stride,call=side===1?whistle:0
   const swing=Math.max(0,side*walk.lift)
   hip.set(side*(.101+(horse?.082:.03)*seat),0,0).add(hips.position)
   foot.set(side*(.112+.055*dance+idle*.54),.097+.132*swing,.269*step-idle*side*2.24)
   const mount=ease(boarding,lead?.1:.39,lead?.78:.985)
   const arc=Math.sin(Math.PI*mount)
   if(spin){
    foot.lerp(spin(crank+(side<0?Math.PI:0)),mount)
    foot.x+=arc*sideStep*(lead?.33:-.09)
    foot.y+=arc*(lead?.5:.134)
    foot.z+=arc*(lead?.21:-.053)
   }
   if(horse){
    foot.lerp(line.set(side*horse.width*1.14,.977+bounce,.007),mount)
    foot.x+=sideStep*arc*(lead?.43:-.12)
    foot.y+=arc*(lead?.92:.21)
    forward.x=side*.68*seat
   }
   if(pose?.seated){
    foot.lerp(shoulder.set(side*(pose.straddle?.29:.14),pose.slide?.796:.455,pose.slide?.894:.486),pose.rest??1)
   }
   foot.x+=side*(.07*tuck+.105*crouch+.105*prone)
   foot.y+=.56*tuck
   foot.z+=.32*tuck+side*.158*crouch+.055*prone
   const chain=reach(hip,foot,forward,.466,.462)
   leg(chain)
   if(clothes.drape)legs.push({knee:chain[1].sub(hips.position),ankle:chain[2].clone().sub(hips.position)})
   boot.position.copy(chain[2])
   boot.rotation.set(.21*arc+.36*tuck-.85*prone+.21*swing-.075*step,side*.069*(1-seat),0)
   toPivot(shoulder.set(side*.211,.583,0))
   const grip=ease(boarding,lead?.035:.195,lead?.62:.79)
   const space=clothes.clearance
   grasp.set(side*(.321+space+.043*Math.abs(stride))+sway,.987+.044*Math.abs(step)+space*.46,.077-.222*step+space*.47+idle*side)
   grasp.lerp(horse?line.set(side*.224,2.003+bounce,.235):line.set(side*.304,1.294,.405),grip)
   grasp.lerp(line.set(side*.118,1.239,.441),attention)
   if(call){
    line.set(.056,-.189,.224).applyQuaternion(head.quaternion).add(head.position)
    grasp.lerp(toPivot(line),call)
   }
   if(pose?.rest&&!attention)grasp.lerp(line.set(side*.21,1.106,.337),pose.rest)
   if(pose?.swing)grasp.set(side*.54,1.55,0)
   if(pose?.straddle)grasp.set(side*.193,1.45,.42)
   if(pose?.slide)grasp.set(side*.31,1.19,.25)
   if(pose?.nails)grasp.set(side*.207,1.21,.429)
   if(pose?.massage)grasp.set(side*.31,1.96,.14)
   grasp.lerp(line.set(side*.276,1.477+.134*side,.513),dance)
   grasp.lerp(line.set(side*.32,1.033,.52),tuck)
   grasp.lerp(line.set(side*.39,1.952,.204),prone)
   grasp.lerp(line.set(side*.379,.41,.316),crouch)
   if(fall?.cactus){
    grasp.lerp(line.set(side*.59,1.93,.256),pain)
    if(pluck&&side===(pluck.hand?1:-1)){
     const handTarget=toPivot(line.fromArray(pluck.spot))
     handTarget.z+=.043+.39*pluck.release
     handTarget.x+=side*.38*pluck.release
     handTarget.y+=.18*pluck.release
     grasp.lerp(handTarget,pluck.grab)
    }
   }
   pole.set(side*(.246+.53*call),-.86,-1+call*1.71).lerp(line.set(side,.1,-.29),prone)
   if(side===1&&pose?.sword!=null){
    const arc=pose.sword
    grasp.set(.52+.22*Math.cos(arc),1.38+.18*Math.sin(arc),.4-.28*Math.sin(arc))
   }
   const links=reach(shoulder,grasp,pole,.323,.324)
   arm(links,walk.swish)
   palm.position.copy(links[2])
   palm.quaternion.setFromUnitVectors(down,line.subVectors(links[2],links[1]).normalize())
   const closed=grip*(1-attention)*(1-call)
   palm.rotateX(.683*closed)
   fingers.rotation.z=-side*(.974*closed+.238*call)
  }
  horse?.hold(palms,seat)
  clothes.drape?.(Math.max(ease(boarding,0,.71),tuck,crouch,pose?.seated?1:0),legs,dance,walk)
 }
 animate(0,{steps:0})
 return {root,frame,head,palms,body,animate,horse}
}
