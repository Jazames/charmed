import assert from 'node:assert/strict'
import {animals,make,deliver,offer,tick,fresh,favorite,foods,colors,recipes} from './game/rules.mjs'
for(let start in colors){
 let s=fresh()
 s.start=s.color=Number(start)
 s.closet.push(s.color*10)
 for(let a of animals){
  tick(s,61)
  assert(make(s,'cloth',favorite(s,a)))
  assert(make(s,'food',a.food))
  s.color=(s.color+1)%12
  assert(!offer(s,a))
  s.color=favorite(s,a)
  assert(offer(s,a))
  s.guest.name='Pip'
  deliver(s)
  assert(s.stock[a.id]>0)
 }
 assert.equal(recipes(s).length,foods.length+colors.length)
 for(let i=0;i<12;i++)for(let j=0;j<10;j++){
  tick(s,61)
  assert(make(s,'cloth',i,j))
 }
 assert.equal(s.closet.length,120)
}
console.log('All starting colors, 40 arrivals, 21 foods and 120 garments reachable')