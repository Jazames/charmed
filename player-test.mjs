import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Group} from './game/vendor/three.module.js'
import {palette} from './game/player/textiles.mjs'
import {reach,swing,walkCycle} from './game/player/motion.mjs'

/// <summary>Allow only floating point rounding in bone lengths and reachable target positions.</summary>
function checkLinks(a,b,c,upper,lower){
 assert.ok(Math.abs(a.distanceTo(b)-upper)<1e-7)
 assert.ok(Math.abs(b.distanceTo(c)-lower)<1e-7)
}

test('both feet reach their pedals with forward bending knees through a revolution',()=>{
 const forward=new Vector3(0,0,1)
 for(const side of [-1,1])for(let i=0;i<=96;i++){
  const phase=Math.PI*i/48
  const hip=new Vector3(side*.131,1.156+.009*Math.cos(2*phase),-.174)
  const foot=new Vector3(side*.176,.533+.175*Math.cos(phase),-.03+.175*Math.sin(phase))
  const [a,b,c]=reach(hip,foot,forward,.466,.462)
  checkLinks(a,b,c,.466,.462)
  assert.ok(c.distanceTo(foot)<1e-7)
  assert.ok(b.z>(a.z+c.z)/2)
 }
})

test('out of reach and folded targets preserve length even with a parallel bend axis',()=>{
 const a=new Vector3(),up=new Vector3(0,1,0)
 for(const target of [up,new Vector3(),new Vector3(0,.2,0),new Vector3(.15,-.48,.31)]){
  const chain=reach(a,target,up,.323,.324)
  checkLinks(...chain,.323,.324)
  const limit=Math.max(.001,Math.min(.647,target.length()))
  assert.ok(Math.abs(chain[2].length()-limit)<.000002)
 }
})

test('secondary motion follows a turn, keeps the tip pinned to its radius and settles after a pause',()=>{
 const node=new Group(),advance=swing(node),down=new Vector3(0,-1,0)
 advance(0,0,0)
 for(let i=1;i<=120;i++){
  advance(i/60,.6,.3)
  const tip=down.clone().applyQuaternion(node.quaternion)
  assert.ok(Math.abs(tip.length()-1)<1e-7)
  if(i===1)assert.ok(tip.x>0&&tip.x<.1)
 }
 const rest=new Vector3(.6,-1,-.3).normalize()
 assert.ok(down.clone().applyQuaternion(node.quaternion).distanceTo(rest)<.001)
 advance(8,0,0)
 assert.ok(down.clone().applyQuaternion(node.quaternion).equals(down))
})

test('the hem trails each step, follows through at a stop and settles across frame rates',()=>{
 for(const hz of [15,30,60,120]){
  const walk=walkCycle()
  for(let i=0;i<=hz;i++){
   const pose=walk(i/hz,3*Math.PI*i/hz,true,0)
   if(i*3===hz*2)assert.ok(pose.swish<-.6)
   if(i===hz){
    assert.ok(Math.abs(pose.stride)<1e-6)
    assert.ok(pose.swish>.6&&pose.swish<.74)
   }
  }
  assert.ok(walk(1+1/hz,3*Math.PI,false,0).swish>.1)
  for(let i=2;i<=hz;i++)walk(1+i/hz,3*Math.PI,false,0)
  const rest=walk(2,3*Math.PI,false,0)
  for(const value of Object.values(rest))assert.ok(Math.abs(value)<.001)
 }
})

test('turns cross the angle seam smoothly and cycling clears the walk immediately',()=>{
 const walk=walkCycle()
 walk(0,0,true,Math.PI-.001)
 assert.ok(Math.abs(walk(.02,0,true,-Math.PI+.001).swish)<.001)
 walk(.08,1,true,-2)
 const seated=walk(.09,1.2,false,-2,true)
 for(const value of Object.values(seated))assert.ok(value===0)
 assert.equal(walk(3,2,false,.5).swish,0)
})

test('the bridal gown is temporary and survives a wedding reload without changing the closet',()=>{
 const save={style:1,color:8,cut:3,closet:[1,8]}
 const original=structuredClone(save)
 const outfit=palette(save)
 for(const kind of ['ball','luncheon'])assert.deepEqual(palette({...save,ball:{kind}}),outfit)
 save.ball={kind:'wedding'}
 const bride=palette(save)
 assert.equal(bride.main,'#ffffff')
 assert.equal(bride.style,'bridal')
 assert.deepEqual(bride,palette({...original,style:'bridal'}))
 assert.deepEqual(bride,palette(JSON.parse(JSON.stringify(save))))
 delete save.ball
 assert.deepEqual(save,original)
 assert.deepEqual(palette(save),outfit)
})
