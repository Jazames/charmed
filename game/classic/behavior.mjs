// Stable species order from rules.mjs. Every behavior has a pause as well as an action.
export const behavior=[
 'nibble','peck','inspect','nibble',
 'hop','graze','graze','graze',
 'croak','preen','pebble','gnaw',
 'stretch','listen','scent','wash',
 'browse','listen','tongue','reach',
 'waddle','scent','flipper','listen',
 'reach','sidestep','balance','stretch',
 'preen','croak','bask','preen',
 'graze','scent','gnaw','groom',
 'graze','play','hop','graze',
 '','','','','','scent','','scent'
]
const {sin,cos,abs,max,min,PI}=Math
const ramp=v=>{v=min(1,max(0,v));return v*v*(3-2*v)}
const span=(x,a,b,s=.32)=>ramp((x-a)/s)*ramp((b-x)/s)
const beat=(t,at,width)=>ramp(1-abs(t-at)/width)
/// <summary>Evaluate a reversible local pose. Attention fades independent routines out before the animal walks.</summary>
export function animate(r,time,attention,stride,quiet){
 const {id,body,chest,neck,head,tail,hands,jaw,action,quad,hooves,flat,bird}=r
 const t=time*(.91+(id*7%11)*.019)
 const u=t%8.8,free=1-attention,rest=quiet?.37:1
 const active=free*rest,work=span(u,.16,4.64,.56)*active
 const pause=span(u,5.02,8.36,.6)*active
 const look=span(u,5.39,6.64)*.64-span(u,6.8,8.06)*.58
 const cycle=r.ridePhase??t*(hooves?8:13),step=sin(cycle),leap=abs(sin(r.ridePhase??t*7.4))
 const blink=beat(t%3.73,1.74,.117)+beat(u,7.31,.104)
 let dip=0,tilt=.055*sin(t*1.67)+.112*attention,yaw=look*active,roll=0
 let y=0,x=0,z=0,mouth=0,flap=0,raise=0,legLift=0,scuff=0,neckPitch=0
 let wag=.184*sin(t*2.7),sway=0,ear=beat(u,1.17,.167)+beat(u,1.49,.127)+beat(u,5.57,.183)
 let cue=''
 const chew=(.5+.5*sin(t*16))*work
 const pick=beat(u,.99,.35)+beat(u,1.55,.326)+beat(u,2.73,.42)+beat(u,3.33,.328)
 const hop=beat(u,1.02,.4)+beat(u,1.91,.41)+beat(u,3.87,.454)
 switch(action){
  case 'nibble':
  case 'pebble':
  case 'wash':
  case 'gnaw':
   raise=work*(action==='wash'?.053:.119)+chew*.038
   dip=work*.149+.093*chew
   mouth=.26*chew
   wag+=work*.217*sin(t*5)
   tilt+=action==='pebble'?.283*sin(t*4)*work:0
   if(chew>.86)cue=action
   break
  case 'graze': {
   let bite=span(u,.28,4.71,.91)*active
   neckPitch=(id===32||id===36||id===39?1.62:1.34)*bite
   dip=-.25*bite+chew*.09
   yaw+=bite*.26*sin(t*2)
   y-=.075*bite
   mouth=chew*.35
   wag+=beat(u,1.8,.53)*.87-beat(u,2.31,.5)*.63
   if(chew>.94&&bite>.82)cue='grass'
   break
  }
  case 'browse':
   dip=-.38*work+.18*chew;y=.084*work;mouth=.41*chew;yaw+=work*.47
   if(chew>.93)cue='grass'
   break
  case 'peck':
  case 'inspect': {
   let hit=active*(action==='peck'?pick:beat(u,2.68,.521))
   neckPitch=1.51*hit;dip=-.11*hit;y=-.067*hit
   tilt+=work*(action==='inspect'?.57:.19);yaw-=work*.26
   if(hit>.7)cue='tap'
   break
  }
  case 'preen':
   yaw+=work*1.92;tilt+=work*.42;dip+=work*.53+chew*.22
   flap=.31*work+.19*chew;mouth=.12*chew
   if(chew>.91)cue='rustle'
   break
  case 'stretch':
   flap=work*(.88+.72*sin(t*10));tilt+=work*.217;mouth=pick*.32*active
   if(flap>1.41)cue='wing'
   break
  case 'listen':
   yaw+=work*sin(t*1.74)*(id===13?1.75:.65);tilt+=work*.317
   ear+=work*.47;dip-=work*.14
   break
  case 'croak': {
   let call=(beat(u,.91,.484)+beat(u,1.83,.447))*active
   r.throat.scale.y=.177+.155*call;r.throat.scale.z=.264+.185*call
   dip-=.158*call
   if(call>.68)cue='croak'
   break
  }
  case 'flipper':flap=work*sin(t*7.31);tilt+=work*.29;mouth=work*.18;break
  case 'hop':
   if(!quiet){y+=hop*.304*free;z+=.32*free*(ramp((u-.67)/.7)-ramp((u-1.54)/.74));dip+=hop*.17*free}
   ear+=work*.42;break
  case 'scent':
   neckPitch=.83*work;dip=.19*chew;yaw+=work*.374*sin(t*3.5)
   if(chew>.93)cue='sniff'
   break
  case 'groom':
   legLift=work*.419;dip+=.464*work+.11*chew;tilt+=work*.37
   yaw-=work*.26;wag+=work*.62*sin(t*2.31)
   break
  case 'play':
   dip=.4*work;roll=.258*work;y-=.098*work;wag+=work*.83*sin(t*12)
   mouth=work*.3;break
  case 'waddle':
  case 'sidestep':
   scuff=work*sin(t*7)
   sway=.149*scuff;x=.36*work*sin(t*1.6);flap=work*.25
   if(abs(scuff)>.91)cue='step'
   break
  case 'tongue':
   mouth=pick*.66*active
   r.tongue.scale.z=.006+.31*mouth
   r.tongue.position.z=.033+r.tongue.scale.z
   break
  case 'reach':z+=work*.074;yaw+=.57*work*sin(t*1.79);dip-=.14*work;break
  case 'bask':mouth=work*.52;dip=-work*.093;break
  case 'balance':legLift=work*.663;tilt+=work*.44;yaw+=work*1.38;dip+=work*.43;break
 }
 if(r.frog&&!quiet){
  let jump=beat(u,3.49,.455)*free
  y+=.334*jump;dip+=jump*.26;z+=.229*jump
  if(jump>.1&&jump<.47&&u>3.5)cue='hop'
 }
 if(r.bunny&&hop>.15&&hop<.51&&free>.75&&u>1.03)cue='hop'
 if(quiet){x=0;y=0;z=0;cue=''}
 const sprint=max(0,stride-1)
 let lift=(r.bunny||r.frog?.31:bird?.074:.047)*leap*stride+sprint*(bird?.54:.11*leap)
 flap+=sprint*(.9+.86*sin(t*19));roll+=sprint*.32
 body.position.set(x,y+lift,z)
 body.rotation.set(roll,0,sway+.032*step*stride)
 chest.scale.y=1+.026*sin(t*2.81)
 neck.rotation.x=neckPitch
 head.position.z=r.headZ*.42+(action==='reach'?.212*work:0)
 head.position.y=r.headY-r.bodyY-.08+.016*sin(t*2.81)+(bird?.052*stride*step:0)
 head.rotation.set(dip+.055*sin(t*4)*pause-.094*attention,yaw,tilt)
 for(let eye of r.eyes)eye.scale.y=max(.055,1-blink*.982-.69*pause*(action==='bask'||action==='balance'?1:0))
 jaw.rotation.x=mouth
 tail.rotation.y=wag+step*.18*stride;tail.rotation.z=r.small?.14*sin(t*3)+stride*.151:0
 tail.rotation.x=(quad?.126:.049)*sin(t*3.8)+(action==='play'?.7*work:0)
 for(let j=0;j<r.ears.length;j++){
  let side=j*2-1
  r.ears[j].rotation.set(.062*sin(t*3+j)+.257*ear*side,0,-side*((r.bunny?.16:.38)+ear*.276-.112*attention))
 }
 for(let j=0;j<r.wings.length;j++){
  let side=j*2-1
  r.wings[j].rotation.z=side*(.034+flap*(action==='preen'&&j===0?.27:1)+stride*.169)
 }
 for(let j=0;j<r.claws.length;j++)r.claws[j].rotation.z=(j*2-1)*(.18*sin(t*3+j)+.242*work)
 // Lift diagonal pairs as they swing forward, then plant them for the return stroke.
 const swing=step*stride+scuff,raiseFoot=quad?-cos(cycle)*stride:swing
 for(let {leg,s,j} of r.feet){
  const sign=s*(j%2?-1:1)
  leg.rotation.x=sign*swing*(flat?.398:.48)
  leg.position.y=r.bodyY-.07+max(0,sign*raiseFoot)*.074+(s<0&&j===(quad?1:0)?legLift:0)
  if(legLift&&s<0&&j===(quad?1:0))leg.rotation.x-=legLift*1.14
 }
 r.prop.scale.setScalar(quiet?.001:max(.001,1-attention*1.85))
 hands.position.y=.605+raise-.062*attention
 hands.rotation.z=work*(action==='pebble'?sin(t*6)*.9:sin(t*3)*.053)
 for(let j=0;j<r.arms.length;j++)r.arms[j].position.y=(j*2-1)*(action==='wash'?.106*work*sin(t*9):.012*sin(t*4))
 if(stride>.1&&step>.78)cue=hooves?'hoof':bird?'rustle':'step'
 return cue
}
