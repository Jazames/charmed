import assert from 'node:assert/strict'
import {controller} from './game/controls.mjs'
let pad={index:0,id:'A',axes:[.14,0],buttons:[{pressed:false}]},pads=[pad],events=[],fail=false
const input=controller(()=>{if(fail)throw Error();return pads},e=>events.push(e),e=>events.push(e))
const rest=[0,0,0,0]
assert.deepEqual(input.poll(0),rest)
pad.axes[1]=-1
assert.equal(input.poll(5)[1],-1)
events=[]
pads=[]
assert.deepEqual(input.poll(10),rest)
assert.deepEqual(input.poll(11),rest)
pad.index=3;pad.id='B';pad.buttons[0].pressed=true;pads=[null,null,null,pad]
assert.deepEqual(input.poll(20),rest)
assert.deepEqual(input.poll(900),rest)
assert.deepEqual(events,[false,true])
pad.axes[1]=0;pad.buttons[0].pressed=false
input.poll(910)
pad.buttons[0].pressed=true
input.poll(920);input.poll(930)
assert.deepEqual(events,[false,true,'a'])
input.reset(2)
assert.equal(events.length,3)
fail=true
assert.deepEqual(input.poll(940),rest)
fail=false
input.poll(950)
assert.deepEqual(events,[false,true,'a',false,true])
pad.axes=[NaN,Infinity,.09,undefined]
assert.deepEqual(input.poll(960),rest)
input.reset(3)
input.poll(970)
assert.deepEqual(events.slice(-2),[false,true])
console.log('Unplug, slot change, held controls, drift and API fault recovery passed')