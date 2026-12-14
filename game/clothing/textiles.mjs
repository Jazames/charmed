import * as T from '../vendor/three.module.js'
const cream='#fff3d9',gold='#efbb52',navy='#243257',wine='#892148',teal='#086770'
const tau=2*Math.PI
const swatches=new Map()
/// <summary>Draw repeating woven motifs, embroidered borders and hem piping at garment scale.</summary>
export function swatch(pattern,base){
 let key=pattern+base
 if(swatches.has(key))return swatches.get(key)
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 let ctx=canvas.getContext('2d')
 const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const oval=(c,x,y,w,h,r=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,tau);ctx.fill()}
 const line=(c,w,...points)=>{
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  ctx.stroke()
 }
 rect(base,0,0,512,256)
 for(let i=0;i<512;i+=2)rect('#fff8ea10',i,0,1,256)
 if(pattern==='check'||pattern==='pinstripe'){
  for(let i=0;i<=512;i+=32){
   if(pattern==='check'){rect('#fff6db60',i,0,14,256);rect('#fffae95c',0,i,512,14)}
   rect('#1c183b75',i+16,0,2,256)
   if(pattern==='check')rect('#1c183b75',0,i+16,512,2)
  }
 }
 for(let row=0;row<6;row++)for(let j=-1;j<=16;j++){
  let x=j*32+(row%2?16:0),y=22+row*37
  ctx.save();ctx.translate(x,y)
  let thread=(j+row)%2?gold:cream
  switch(pattern){
   case 'dots':case 'pearls':oval(cream,0,0,pattern==='dots'?5:2,pattern==='dots'?6:3);break
   case 'spots':oval('#42232b',0,0,5+row%3,9,Math.sin(j+row));oval('#cb7a3e',0,1,3,4);break
   case 'pop':line(thread,4,-10,-11,0,2,4,-3,11,9);break
   case 'stars':case 'deco':
    if(pattern==='deco')line(gold,2,-16,-19,0,0,16,-19)
    oval(thread,0,0,1.3,10);oval(thread,0,0,6,2);break
   case 'key':case 'laurel':case 'braid':
    if(row===5||row===0){
     if(pattern==='key')line(gold,3,-16,9,-11,9,-11,-10,10,-10,10,3,0,3,0,-3,5,-3)
     else if(pattern==='braid')for(let s of [-1,1])line(thread,3,-16,0,0,s*11,16,0)
     else for(let s of [-1,1])oval(thread,0,s*5,8,3,s*.6)
    }break
   case 'wave':case 'cloud':
    for(let r of [5,10,15]){ctx.beginPath();ctx.arc(0,4,r,Math.PI,tau);ctx.strokeStyle=thread;ctx.lineWidth=1.8;ctx.stroke()}
    break
   case 'paisley':oval(gold,0,0,7,12,.49);oval(teal,1,-1,5,9,.43);oval(cream,0,3,2,3);break
   case 'field':case 'roses':case 'sakura':case 'lotus':case 'sprig':
    if(pattern==='sprig'&&row%2===0)break
    if(pattern==='lotus'||pattern==='sprig'||pattern==='roses'){
     line(gold,1.6,0,4,2,16);oval('#427754',6,11,5,2,-.63)
    }
    for(let i=0;i<5;i++){
     ctx.rotate(tau/5)
     oval(pattern==='roses'?wine:pattern==='lotus'?gold:cream,0,5,3,5)
    }
    oval(pattern==='lotus'?wine:gold,0,0,3,3);break
  }
  ctx.restore()
 }
 let edge=['lotus','key','paisley','stars','braid','sakura'].includes(pattern)?navy:cream
 rect(edge,0,218,512,27);rect(gold,0,216,512,3);rect(gold,0,243,512,5)
 for(let i=0;i<512;i+=16){line(gold,2,i,231,i+8,222,i+16,231,i+8,240,i,231);oval(base,i+8,231,3,3)}
 for(let x=0;x<512;x+=7){
  line('#80422e9c',1.3,x,212,x+4,212)
  line('#fff6d9df',1.3,x,211,x+4,211)
 }
 let satin=ctx.createLinearGradient(0,0,0,256)
 satin.addColorStop(0,'#43102451');satin.addColorStop(.48,'#fffbea19');satin.addColorStop(.93,'#810d310f');satin.addColorStop(1,'#39142d55')
 rect(satin,0,0,512,256)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 swatches.set(key,map)
 if(swatches.size>12){let oldest=swatches.keys().next().value;swatches.get(oldest).dispose();swatches.delete(oldest)}
 return map
}
