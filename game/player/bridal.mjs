import * as T from '../vendor/three.module.js'
import {print,bead,cord,weave,tau} from './surface.mjs'

const pearl='#fffdf6',thread='#d7ae64',crystal='#6bc9db'
const {sin,cos,abs}=Math

/// <summary>Embroider a six-petal blossom with a raised pearl center.</summary>
function blossom(ctx,x,y,r){
 ctx.save();ctx.translate(x,y)
 ctx.fillStyle=pearl;ctx.strokeStyle='#b9acc4';ctx.lineWidth=1.6
 for(let i=0;i<6;i++){
  ctx.rotate(tau/6);ctx.beginPath()
  ctx.ellipse(0,r*.51,r*.275,r*.51,0,0,tau);ctx.fill();ctx.stroke()
 }
 ctx.fillStyle=thread;ctx.beginPath();ctx.arc(0,0,r*.27,0,tau);ctx.fill()
 ctx.restore()
}
/// <summary>Repeat paired curling leaves and pearl loops around a continuous hem.</summary>
function lace(ctx,width,y,count,scale){
 const span=width/count
 for(let i=0;i<=count;i++){
  ctx.save();ctx.translate(span*i,y);ctx.scale(span/128,scale)
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side,1)
   ctx.strokeStyle=thread;ctx.lineWidth=3
   ctx.beginPath();ctx.moveTo(0,-9);ctx.quadraticCurveTo(39,25,64,22);ctx.stroke()
   ctx.beginPath();ctx.moveTo(0,-3);ctx.bezierCurveTo(62,-36,21,-80,55,-84);ctx.stroke()
   for(const [x,v,tilt] of [[20,-26,.6],[36,-43,-.93],[30,-61,.64],[46,-72,-.87]]){
    ctx.fillStyle='#d9bb81';ctx.beginPath();ctx.ellipse(x,v,4,12,tilt,0,tau);ctx.fill()
   }
   for(let j=1;j<=6;j++){
    ctx.fillStyle='#afa3c6';ctx.beginPath();ctx.arc(10*j,9+22*sin(j*.252),2.1,0,tau);ctx.fill()
   }
   ctx.restore()
  }
  blossom(ctx,0,-14,17);blossom(ctx,0,-63,11);blossom(ctx,64,-85,9)
  ctx.restore()
 }
}
/// <summary>Paint white satin, silver shadows and champagne embroidery before the dress is pleated.</summary>
export function bridalSilk(piece){
 return print(1536,512,(ctx,w,h)=>{
  const bodice=piece==='bodice',outer=piece==='overskirt'
  const wash=ctx.createLinearGradient(0,0,0,h)
  const shades=bodice?['#fffcf3','#ffffff','#e6e0f2']:outer?
   ['#e3dff0','#ffffff','#fffaf3']:['#c5bfd8','#f1effb','#fffefa']
  shades.forEach((color,i)=>wash.addColorStop(i*.5,color))
  ctx.fillStyle=wash;ctx.fillRect(0,0,w,h)
  if(bodice){
   for(const side of [-1,1]){
    ctx.save();ctx.translate(w/2,0);ctx.scale(side,1)
    for(const [start,end] of [[117,49],[188,115],[295,200]]){
     ctx.strokeStyle='#d4c7da';ctx.lineWidth=7
     ctx.beginPath();ctx.moveTo(start,47);ctx.quadraticCurveTo(start-10,244,end,460);ctx.stroke()
     ctx.strokeStyle=pearl;ctx.lineWidth=3;ctx.stroke()
    }
    for(let j=0;j<5;j++)blossom(ctx,99+j*33,180-j*16,20-j*1.5)
    ctx.restore()
   }
   for(let y=197;y<421;y+=46)blossom(ctx,w/2,y,14)
   return
  }
  for(let i=0;i<32;i++){
   const x=i*w/32
   for(let j=0;j<4;j++){
    const y=70+j*82+(i%2)*36
    ctx.fillStyle='#cfc5df';ctx.beginPath();ctx.arc(x,y,2.8,0,tau);ctx.fill()
    if((i+2*j)%5===0)blossom(ctx,x,y,8)
   }
  }
  lace(ctx,w,outer?456:449,outer?16:12,outer?.85:1.1)
  for(const [y,d,color] of [[488,4,thread],[492,15,pearl],[507,5,thread]]){
   ctx.fillStyle=color;ctx.fillRect(0,y,w,d)
  }
 })
}
/// <summary>Set a pale blue teardrop and a pinpoint of light into an oval gold bezel.</summary>
function jewel(group,gold,x,y,z,r){
 bead(group,gold,x,y,z,r*.81,r*1.22,r*.45)
 bead(group,crystal,x,y,z+r*.38,r*.56,r*.96,r*.39)
 bead(group,pearl,x-r*.17,y+r*.36,z+r*.72,r*.16)
}
/// <summary>Frame the face with a graduated tiara and echo its center stone in the necklace and sash.</summary>
export function bridalJewels(waist,neck,crown,gold){
 const band=[]
 for(let j=-4;j<=4;j++){
  const a=j*.331,x=.219*sin(a),y=.17-.052*(1-cos(a)),z=.214*cos(a)
  band.push([x,y,z])
  const h=.104-.016*abs(j)
  for(const sign of [-1,1]){
   cord(crown,gold,[[x,y,z],[x+sign*.025*cos(a),y+h*.47,z-sign*.024*sin(a)],[x,y+h,z-.017]],.0054)
  }
  bead(crown,pearl,x,y+h,z-.016,j===0?.014:.009)
  if(j===0)jewel(crown,gold,x,y+.048,z,.034)
  else bead(crown,pearl,x,y+h*.43,z,.011)
 }
 cord(crown,gold,band,.009)
 for(let i=-6;i<=6;i++){
  const a=i/6
  bead(neck,pearl,.129*a,.555+.072*a*a,.153-.083*a*a,.0116)
 }
 jewel(neck,gold,0,.517,.174,.033)
 jewel(waist,gold,0,.153,.174,.038)
 for(const side of [-1,1]){
  bead(waist,pearl,side*.106,.154,-.178,.116,.076,.053,.24*side)
  bead(waist,'#e0d7ec',side*.124,.163,-.218,.074,.036,.017,.24*side)
 }
 bead(waist,gold,0,.154,-.217,.047,.046,.025)
}
/// <summary>Pin translucent tulle to the comb and let the lower folds trail the hips through each turn.</summary>
export function bridalVeil(hips,head,tied){
 const sides=36,rows=20
 const laceMap=print(512,768,(ctx,w,h)=>{
  ctx.fillStyle='#fffaff70';ctx.fillRect(0,0,w,h)
  for(let i=0;i<14;i++)for(let j=0;j<8;j++){
   ctx.fillStyle='#ffffffbf';ctx.beginPath()
   ctx.arc(32+i*34,52+j*80+28*(i%2),2.7,0,tau);ctx.fill()
  }
  for(const x of [5,w-5]){
   ctx.fillStyle=pearl;ctx.fillRect(x-4,0,8,h)
   for(let j=0;j<12;j++)blossom(ctx,x,32+j*64,11)
  }
  lace(ctx,w,h-49,6,.86)
  ctx.fillStyle=pearl;ctx.fillRect(0,h-10,w,10)
 })
 const veil=weave(hips,'white',sides,rows,laceMap)
 veil.name='Bridal veil'
 veil.material.transparent=true;veil.material.depthWrite=false
 veil.material.forceSinglePass=true
 const position=veil.geometry.attributes.position
 const local=new T.Matrix4(),pin=new T.Vector3()
 // Lift the first few folds over the hair tie before the fabric starts to fall.
 const drape=Array.from({length:rows+1},(_,j)=>{
  const v=1-j/rows
  const lift=tied?.093*(1-Math.exp(-v*39))*(1-v)**7:0
  const arc=tied?.21*(1-Math.exp(-v*22))*(1-v)**2:0
  return {v,flow:v*v,lift,depth:.88*v+.17*sin(v*Math.PI)+arc}
 })
 /// <summary>Let the wearer turn her head without rotating the entire veil into the skirt.</summary>
 return function flutter(t,breeze,trail){
  head.updateWorldMatrix(true,false)
  local.copy(hips.matrixWorld).invert().multiply(head.matrixWorld)
  for(let i=0;i<=sides;i++){
   const u=2*i/sides-1
   pin.set(.118*u,(tied?.263:.212)-.042*u*u,(tied?-.204:-.163)+.035*u*u).applyMatrix4(local)
   const fall=1.45-.23*u*u+.033*cos(4*Math.PI*u)
   for(let j=0;j<=rows;j++){
    const {v,flow,lift,depth}=drape[j],fold=cos(5*Math.PI*u+.36*sin(t*2-v*3))
    const x=pin.x*(1-v)+.496*u*v+flow*breeze*.32
    const y=pin.y*(1-v)+lift+v*(1.15-fall)+flow*(.022*fold+.022*sin(t*3+u*3))
    const z=pin.z*(1-v)-depth-flow*trail+.098*u*u*v+.032*v*fold
    position.setXYZ(j*(sides+1)+i,x,y,z)
   }
  }
  position.needsUpdate=true
  veil.geometry.computeVertexNormals();veil.geometry.boundingSphere=null
 }
}
