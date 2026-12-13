import assert from 'node:assert/strict'
import {cycle,stop} from './game/cycle.mjs'
const advance=(p,x,z)=>{p.x+=x;p.z+=z}
for(let hz of [15,30,60,120]){
 let p={face:Math.PI,x:0,z:0,steps:0}
 stop(p)
 const run=(seconds,...args)=>{for(let i=0;i<seconds*hz;i++)cycle(p,1/hz,...args,false,advance)}
 run(2,0,1,0)
 assert(p.speed>8&&p.speed<9&&p.z<0)
 run(1,0,0,0)
 assert(p.speed>5&&p.speed<7)
 run(.5,1,1,0)
 assert(p.x>0&&p.lean>.1&&p.face<Math.PI)
 run(1,0,0,1)
 assert.equal(p.speed,0)
 run(1,0,0,0)
 assert(Math.abs(p.lean)<.01)
}
console.log('Pedal, coast, turn, lean and braking passed')