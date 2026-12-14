import {Vector3,MathUtils} from '../vendor/three.module.js'

/// <summary>Blend footfalls into a standing pose and let loose fabric follow the hips with a short delay.</summary>
export function walkCycle(){
 const pose={stride:0,lift:0,swish:0,twist:0}
 let last,heading=0,weight=0,velocity=0,previous=0
 /// <summary>Use the distance-driven foot phase for the beat. Substep the damped hem response across slow frames.</summary>
 return function advance(t,phase,walking,yaw,reset=false){
  const dt=t-last,change=yaw-heading
  last=t;heading=yaw
  const moving=Number(walking&&!reset)
  const restart=reset||!(dt>=0&&dt<.35)
  if(restart)weight=moving
  else weight+=(moving-weight)*(1-Math.exp(-dt*(moving?21:17)))
  pose.stride=Math.sin(phase)*weight
  pose.lift=Math.cos(phase)*weight
  const turn=dt>0&&!restart?MathUtils.clamp(Math.atan2(Math.sin(change),Math.cos(change))/dt,-6,6):0
  const drive=pose.stride-.074*turn*weight
  if(restart){
   pose.swish=drive;velocity=0
  }else if(dt>0){
   const steps=Math.ceil(dt*120),h=dt/steps
   for(let i=1;i<=steps;i++){
    const target=MathUtils.lerp(previous,drive,i/steps)
    velocity+=h*(256*(target-pose.swish)-19*velocity)
    pose.swish+=h*velocity
   }
  }
  previous=drive
  pose.twist=MathUtils.clamp(velocity/11,-1,1)
  return pose
 }
}

/// <summary>Two-link inverse kinematics using the elbow circle from Tolani et al., equation 6. See CHARACTER.md for the paper and adaptations.</summary>
export function reach(base,target,pole,upper,lower){
 const axis=target.clone().sub(base),distance=axis.length()
 if(distance<1e-7)axis.set(0,-1,0)
 else axis.divideScalar(distance)
 const length=MathUtils.clamp(distance,Math.abs(upper-lower)+1e-6,upper+lower)
 const end=base.clone().addScaledVector(axis,length)
 if(length>=upper+lower)return [base,base.clone().addScaledVector(axis,upper),end]
 // Project the preferred direction onto the elbow circle to choose a stable bend.
 const side=pole.clone().addScaledVector(axis,-axis.dot(pole))
 if(side.lengthSq()<1e-8)side.set(1,0,0).projectOnPlane(axis)
 if(side.lengthSq()<1e-8)side.set(0,0,1).projectOnPlane(axis)
 const along=(upper*upper-lower*lower+length*length)/(2*length)
 const mid=base.clone().addScaledVector(axis,along).addScaledVector(side.normalize(),
  Math.sqrt(Math.max(0,upper*upper-along*along)))
 return [base,mid,end]
}
/// <summary>Damped position-based pendulum with a pinned root and a unit-length tip in local space.</summary>
export function swing(node,stiffness=49){
 const down=new Vector3(0,-1,0),tip=down.clone(),velocity=new Vector3(),start=new Vector3(),rest=new Vector3()
 let last
 /// <summary>Predict, project to the length constraint, then recover velocity from the corrected position.</summary>
 return function advance(t,lateral,trail){
  rest.set(lateral,-1,-trail).normalize()
  const dt=t-last
  last=t
  if(!(dt>=0&&dt<.25)){tip.copy(rest);velocity.setScalar(0)}
  else if(dt>0){
   const steps=Math.ceil(dt*90),h=dt/steps
   for(let i=0;i<steps;i++){
    start.copy(tip)
    velocity.addScaledVector(rest,stiffness*h).multiplyScalar(Math.exp(-8*h))
    tip.addScaledVector(velocity,h).normalize()
    velocity.subVectors(tip,start).divideScalar(h)
   }
  }
  node.quaternion.setFromUnitVectors(down,tip)
 }
}
