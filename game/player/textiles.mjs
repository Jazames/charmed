import {uniforms} from '../campaign.mjs'
import {bridalSilk} from './bridal.mjs'
import {colors} from '../clothing/catalog.mjs'
import {print,tau} from './surface.mjs'

export const midnight='#241d42',ivory='#fff4de',gold='#ffc657',denim='#294675'
/// <summary>Choose contrasting piping for the selected dye, preserving every inventory ID.</summary>
export function palette(s){
 if(uniforms[s.uniform])return {...uniforms[s.uniform],uniform:s.uniform,trousers:['#5a3036','#354260','#263653','#536886','#70684d','#5a6742'][s.uniform]}
 if(s.ball?.kind==='wedding'||s.style==='bridal')return {style:'bridal',tied:s.cut===0||s.cut===3,main:'#ffffff',trim:'#e9e3f5',metal:'#e5b659'}
 if(s.style==='swim')return {style:'swim',main:'#09798d',trim:'#a6f3de',metal:'#ffac76'}
 const style=s.style,main=colors[s.color],night=s.color===8
 const trim=night||[2,6,10,12,13,15,21,23,25,27,29].includes(style)?ivory:midnight
 const metal=[1,4,6,14,18,19].includes(style)?'#d0ecff':gold
 return {style,main,trim,metal}
}
/// <summary>Stamp an eight-pointed evening star, repeated on the clasp, jacket and hems.</summary>
export function star(ctx,x,y,r,c){
 ctx.save();ctx.translate(x,y);ctx.fillStyle=c
 ctx.beginPath()
 for(let i=0;i<16;i++){
  const a=tau*i/16,d=i%2?.24:i%4?.54:1
  ctx.lineTo(Math.sin(a)*d*r,Math.cos(a)*d*r)
 }
 ctx.fill();ctx.restore()
}
/// <summary>Lay out a jacket, wrap, apron or fitted bodice in unrolled cylindrical coordinates.</summary>
export function jacket({style:f,main,trim,metal,uniform}){
 if(f==='bridal')return bridalSilk('bodice')
 return print(1024,512,ctx=>{
  const sport=[0,1,3,4,17,18,19].includes(f),suit=[6,15].includes(f)
  const wrap=[21,22,25,26,27,29].includes(f),bib=[7,12,23].includes(f)
  const lining=[1,3,6,10,13,15,18].includes(f)?ivory:f===19?midnight:trim
  ctx.fillStyle=main;ctx.fillRect(0,0,1024,512)
  /// <summary>Cut a shaped panel with optional edge binding.</summary>
  function panel(path,color,edge,width=7){
   const p=new Path2D(path)
   ctx.fillStyle=color;ctx.fill(p)
   if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(p)}
  }
  if(uniform>=4){
   if(uniform===5)for(let i=0;i<370;i++){
    ctx.fillStyle=['#889163','#444936','#363e2c','#a99c77'][i%4]
    const x=i*127%1024,y=i*239%512
    for(let j=0;j<4;j++)ctx.fillRect(x+j*11,y+14*Math.sin(i*j),26,17)
   }
   ctx.fillStyle=trim;ctx.fillRect(506,0,12,500)
   for(const x of [363,557]){
    ctx.strokeStyle=trim;ctx.lineWidth=6;ctx.strokeRect(x,130,103,98)
    ctx.fillRect(x-4,130,111,21)
    ctx.fillStyle=metal;ctx.fillRect(x+44,137,12,12);ctx.fillStyle=trim
   }
   return
  }
  if(bib){
   const fabric=f===7?denim:f===12?ivory:midnight
   for(let x of [0,512,1024]){
    ctx.save();ctx.translate(x,0)
    panel('M-161 0 L-110 0 L-78 168 L78 168 L110 0 L161 0 L110 261 L144 426 L-144 426 L-110 261 Z',fabric,metal)
    panel('M-63 212 L63 212 L63 276 L0 303 L-63 276Z',fabric,f===12?main:'#f0bc80',3)
    for(const sign of [-1,1])star(ctx,sign*86,185,14,gold)
    ctx.restore()
   }
  }else if(wrap){
   panel('M648 0 L719 0 L364 388 L290 388Z',lining,metal)
   panel('M255 0 L360 0 L712 411 L611 411Z',f===27?midnight:lining,metal)
   panel('M308 0 L325 0 L649 398 L631 398Z',main)
  }else if(sport||suit){
   const w=suit?30:f===19?132:80
   panel('M361 0 L663 0 L'+(512+w)+' 371 L'+(512-w)+' 371 Z',lining,trim,20)
   if(suit){
    panel('M456 85 L512 140 L568 85 L530 64 L494 64Z',midnight)
    panel('M503 129 L521 129 L540 222 L512 252 L484 222Z',midnight)
   }
   for(const s of [-1,1]){
    ctx.save();ctx.translate(512,0);ctx.scale(s,1)
    if(suit)panel('M140 23 L200 106 L149 113 L182 141 L13 347Z',midnight,metal,3)
    else{
     panel('M236 20 L250 20 L208 402 L192 402Z',lining)
     panel('M128 28 L137 28 L'+(w+3)+' 354 L'+(w-6)+' 354Z',metal)
     for(let j=0;j<26;j++)ctx.fillRect(126-(124-w)*j/26,45+j*12,12,4)
    }
    ctx.restore()
   }
   if(!suit){
    for(let x of [0,1024]){
     ctx.save();ctx.translate(x,181)
     // A swallowtail crest spans the seam at the back of the jacket.
     for(let side of [-1,1]){
      ctx.save();ctx.scale(side,1)
      panel('M4 0 Q74 -71 176 -82 Q159 -44 94 -32 L148 -36 Q126 -7 62 5 L116 3 Q89 27 48 28 L82 32 L14 94 L28 30Z',lining,midnight,4)
      panel('M56 -20 L150 -67 Q125 -40 56 -20 M45 6 L121 -25 L99 -9Z',metal)
      ctx.restore()
     }
     star(ctx,0,2,78,midnight);star(ctx,0,2,59,metal)
     ctx.restore()
    }
    star(ctx,660,174,42,midnight);star(ctx,660,174,25,metal)
    if([1,3,18,19].includes(f)){
     ctx.save();ctx.translate(512,184);ctx.rotate(-.18)
     const ink=f===19?ivory:midnight
     panel('M-78 -31 L70 -45 L31 -21 L78 -12 L-30 55 L-4 20 L-84 32 L-21 2Z',main,ink,6)
     star(ctx,2,-9,49,ink);star(ctx,2,-9,32,metal)
     ctx.restore()
    }
   }
  }else if(f===28){
   ctx.strokeStyle=gold;ctx.lineWidth=7;ctx.beginPath()
   ctx.moveTo(512,0);ctx.bezierCurveTo(512,160,691,64,681,335);ctx.stroke()
   for(const [x,y] of [[513,69],[587,118],[659,168]])star(ctx,x,y,24,gold)
  }else{
   for(let i=0;i<8;i++){
    ctx.save();ctx.translate(128*i,0)
    panel('M-67 0 L0 163 L67 0Z',lining,metal,5)
    if(f!==10&&f!==16)star(ctx,0,206,18,metal)
    ctx.restore()
   }
   if([11,13,14].includes(f))for(let i=0;i<12;i++){
    ctx.fillStyle=i%3?metal:ivory;ctx.fillRect(506,136+i*21,12,10)
   }
  }
  const grad=ctx.createLinearGradient(0,0,0,512)
  for(let [k,c] of [[0,'#fff3e743'],[.4,'#ffffff00'],[.73,'#2d0c3a3a'],[1,'#29144177']])grad.addColorStop(k,c)
  ctx.fillStyle=grad;ctx.fillRect(0,0,1024,512)
 })
}
/// <summary>Paint fabric in the flat, before pleating. Each design keeps a readable border at game scale.</summary>
export function textile({style:f,main,trim,metal},layer=0){
 if(f==='bridal')return bridalSilk(layer?'overskirt':'skirt')
 return print(1024,512,(ctx,w,h)=>{
  const trim2=layer?main:trim,cloth=layer?(f===12||f===13?ivory:trim):main
  ctx.fillStyle=cloth;ctx.fillRect(0,0,w,h)
  const light=ctx.createLinearGradient(0,0,0,h)
  light.addColorStop(0,'#1b0e326b');light.addColorStop(.54,'#ffffff11');light.addColorStop(1,'#14062940')
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h)
  if([4,12,15,23].includes(f)){
   for(let i=0;i<16;i++){
    ctx.fillStyle='#32144542';ctx.fillRect(i*64-15,0,30,h)
    if(f!==15)ctx.fillRect(0,i*82,w,26)
    ctx.fillStyle='#fffbdb91';ctx.fillRect(i*64+10,0,3,h)
   }
  }
  if([0,5,8,9,10,11,13,16,17,20,24,25,26,27,28,29].includes(f)){
   for(let j=0;j<6;j++)for(let i=0;i<16;i++){
    const x=i*64+j%2*32,y=67+j*67
    if(f===16||f===20||f===8){
     ctx.fillStyle=f===20?'#45243c99':ivory
     ctx.beginPath();ctx.ellipse(x,y,f===20?17:8,f===20?25:13,x*.03,0,tau);ctx.fill()
    }else if([10,11,13,24,25,26,27,28,29].includes(f)){
     if((i*3+j*5)%7>1)continue
     ctx.save();ctx.translate(x,y);ctx.scale(1,1.5)
     for(let k=0;k<5;k++){
      ctx.rotate(tau/5);ctx.fillStyle=k%2?ivory:'#ffabc6'
      ctx.beginPath();ctx.ellipse(0,12,7,13,0,0,tau);ctx.fill()
     }
     star(ctx,0,0,11,gold);ctx.restore()
    }else if(j>2||f===5||f===9)star(ctx,x,y,j%2?9:17,j%2?ivory:metal)
   }
  }
  if(f===14||f===17||f===22||f===24){
   ctx.strokeStyle=metal;ctx.lineWidth=6
   for(let j=0;j<3;j++){
    ctx.beginPath()
    for(let i=0;i<=32;i++)ctx.lineTo(i*32,311+j*42+(i%2)*51)
    ctx.stroke()
   }
  }
  for(const [y,d,c] of [[446,5,metal],[462,42,trim2],[478,5,metal],[506,6,metal]]){
   ctx.fillStyle=c;ctx.fillRect(0,y,w,d)
  }
  if([5,11,21,24,25,26,27,29].includes(f))for(let i=0;i<32;i++)star(ctx,i*32,482,15,metal)
 })
}
