import {loft,print,bead,cord,joint,fuse,blend} from './surface.mjs'

export const tones=['#ffceaf','#dc976d','#a65d43','#673d35']
const ink='#24142c',gold='#ffca60'
/// <summary>Paint the features in frontal projection. Keeping them on the skin avoids floating eyes on turns.</summary>
function expression(ctx,skin,hair,blink,smile,purse,hurt=0,breath=0){
 const shade=tones[skin],iris=['#905333','#543e62','#468186','#549075','#8554ad'][hair]
 ctx.fillStyle=shade;ctx.fillRect(0,0,880,880)
 ctx.save();ctx.translate(440,440)
 /// <summary>Draw a tapered shape from its hand-lettered contour.</summary>
 function fill(color,path){
  ctx.fillStyle=color;ctx.fill(new Path2D(path))
 }
 /// <summary>Lay down a soft patch of reflected light or blush.</summary>
 function glow(x,y,w,h,color){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 /// <summary>Draw circular iris details.</summary>
 function spot(color,x,y,r){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
 }
 glow(0,100,310,364,'#ffdeb921')
 glow(0,157,64,50,'#ef696d6b')
 glow(0,160,27,15,'#ffedcfac')
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1)
  glow(251,148,154,91,'#ee506e4c')
  glow(182,18,165,87,'#9c284d58')
  glow(207,107,93,17,'#ffddc557')
  fill('#70204a54','M68 40 Q144 -78 292 -10 Q185 -58 68 40')
  ctx.save();ctx.translate(0,blink*18);ctx.scale(1,1-blink*.97)
  const eye='M66 65 C106 -2 195 -37 288 15 C263 91 131 108 66 65'
  fill('#fff9f7',eye)
  ctx.save();ctx.clip(new Path2D(eye))
  const x=161-side*5
  spot(ink,x,36,62);spot(iris,x,36,56)
  glow(x,74,54,34,'#ffc65eb5')
  spot('#22172e',x,27,37)
  const shadow=ctx.createLinearGradient(0,12,0,53)
  shadow.addColorStop(0,'#200d359d');shadow.addColorStop(1,'#34214400')
  ctx.fillStyle=shadow;ctx.fillRect(40,-60,270,125)
  spot('#fffefc',x-21*side,11,14);spot('#fff9dd',x+24*side,57,6)
  ctx.restore()
  fill('#7d3549','M67 66 Q199 122 281 26 Q207 132 67 66')
  ctx.restore()
  ctx.save();ctx.translate(0,blink*76);ctx.scale(1,1-blink*1.27)
  fill(ink,'M60 69 Q137 -42 254 -7 Q288 2 318 -29 L298 -1 L332 -17 Q310 18 270 45 Q293 26 261 15 Q161 -27 60 69')
  ctx.restore()
  if(blink>.52)fill(ink,'M65 66 Q167 111 286 49 L310 36 Q241 132 65 66')
  if(hurt){
   glow(217,129,123,62,'#dd393455')
   ctx.translate(164,-76);ctx.rotate(.34*hurt);ctx.translate(-164,76)
  }
  ctx.translate(0,14*blink-16*smile+side*7)
  fill(hair===2?'#844627':'#371d32','M66 -78 C116 -85 207 -121 278 -60 Q223 -82 188 -79 C123 -68 79 -47 66 -78')
  ctx.restore()
 }
 fill('#8a374486','M-29 168 Q-14 165 -8 175 L-27 172 M29 168 Q14 165 8 175 L27 172')
 if(hurt||breath){
  ctx.translate(0,239)
  if(hurt){
   ctx.scale(.62+.52*hurt,.52+.53*hurt)
   fill('#813047','M-108 27Q-37 -79 93 -13 Q122 6 76 23 Q-4 6 -94 45 Z')
   fill('#fff6df','M-89 24Q-16 -57 91 -5 L77 10 Q11 -6 -89 29')
   fill('#ae6c62','M-85 21Q-9 -30 87 1 Q-13 -22 -85 24')
  }else{
   ctx.scale(1,.4+.67*breath)
   spot('#b43c51',0,0,42);spot('#63273d',0,0,32)
  }
  ctx.restore();return
 }
 ctx.translate(0,255);ctx.scale(1+.22*smile-.72*purse,1+smile*.65+purse*.4)
 fill('#b43c51','M-96 -19 Q-43 -19 -17 -23 Q-6 -23 0 -17 Q9 -25 25 -22 L96 -25 Q8 51 -96 -19')
 fill('#f0707b','M-74 -9 Q-5 4 76 -14 Q8 55 -74 -9')
 fill('#721e3c','M-99 -22 Q-19 -4 101 -28 Q10 '+(23+smile*42+purse*44)+' -98 -22')
 if(smile>.24)fill('#fffdf1','M-76 -16 Q-7 -4 77 -22 Q2 13 -76 -16')
 fill('#ffc2a6','M-29 13 Q-15 15 12 11 Q3 20 -29 13')
 ctx.restore()
}
/// <summary>Model the cheekbones, jaw, lips, eye sockets and nose as one continuous surface.</summary>
export function portrait(head,skin,hair,accent){
 const map=print(880,880,ctx=>expression(ctx,skin,hair,0,0,0))
 const face=loft(head,'white',[
  [-.217,.002,.003,.084],[-.209,.049,.048,.077],[-.181,.095,.092,.051],
  [-.135,.142,.132,.022],[-.075,.177,.16,.005],[-.017,.19,.174,-.004],
  [.061,.193,.182,-.006],[.127,.178,.174,-.012],[.184,.135,.14,-.016],
  [.217,.084,.087,-.016],[.229,.001,.001,-.016]
 ],{sides:head.userData.castle?40:100,sub:head.userData.castle?3:9,map,shape(p,a,u,uv,index){
  const x=Math.abs(p.x),y=p.y
  if(Math.abs(a)>Math.PI/2){uv.setXY(index,0,0);return}
  const dome=(cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2+((y-cy)/h)**2))
  p.z+=.026*dome(0,-.076,.025,.022)+.012*dome(0,-.046,.017,.06)
    +.009*dome(.021,-.084,.013,.012)+.006*dome(.087,-.063,.056,.032)
    +.008*dome(.024,-.124,.042,.019)-.009*dome(.088,-.013,.054,.033)
  uv.setXY(index,p.x/.44+.5,y/.44+.5)
 }})
 face.name='Portrait'
 const jewelry=joint(head)
 for(const s of [-1,1]){
  bead(jewelry,tones[skin],s*.184,-.05,.002,.029,.047,.023,-s*.24)
  bead(jewelry,blend(tones[skin],'#8e2844',.39),s*.196,-.053,.019,.014,.026,.006,-s*.24)
  bead(jewelry,gold,s*.195,-.087,.022,.013)
  cord(jewelry,gold,[[s*.195,-.093,.023],[s*.202,-.124,.03],[s*.211,-.138,.033]],.0033)
  bead(jewelry,accent,s*.21,-.14,.033,.012,.023,.011,-s*.22)
 }
 fuse(jewelry)
 let previous=0
 /// <summary>Repaint only on the few frames where the expression actually changes.</summary>
 return function emote(blink,smile,purse,grimace=0,exhale=0){
  const hurt=Math.round(grimace*4),breath=Math.round(exhale*5)
  blink=Math.max(blink,grimace*.74,exhale)
  const b=Math.round(5*blink),s=Math.round(4*smile),p=Math.round(4*purse),key=b*100+s*10+p+hurt*1000+breath*10000
  if(key===previous)return
  previous=key
  expression(map.image.getContext('2d'),skin,hair,b/5,s/4,p/4,hurt/4,breath/5)
  map.needsUpdate=true
 }
}
