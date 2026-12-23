import {cannon} from './cannon.mjs'

const plum='#542441',gold='#c68a38',tau=Math.PI*2
const clamp=n=>Math.max(0,Math.min(1,n))
/// <summary>Ease between two instants in the title sequence.</summary>
function ease(t,a,b){
 const x=clamp((t-a)/(b-a))
 return x*x*(3-2*x)
}
/// <summary>Draw one embellished stroke in the book's border.</summary>
function line(c,path,stroke=gold,width=2,fill){
 const p=new Path2D(path)
 if(fill){c.fillStyle=fill;c.fill(p)}
 c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)
}
/// <summary>Place a disc or a highlight around a chosen axis.</summary>
function dot(c,x,y,r,color,ry=r,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,angle,0,tau);c.fill()
}
/// <summary>Place a four pointed gold glint.</summary>
function star(c,x,y,s,color=gold){
 c.save();c.translate(x,y);c.scale(s,s)
 line(c,'M0 -1Q.09 -.09 .73 0Q.09 .09 0 1Q-.09 .09 -.73 0Q-.09 -.09 0 -1',color,.02,color)
 c.restore()
}
/// <summary>Set a little heart in a gold bezel.</summary>
function heart(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s)
 line(c,'M0 1C-.2 .69 -1 .16 -1 -.35C-1 -.96 -.42 -1.18 0 -.59C.42 -1.18 1 -.96 1 -.35C1 .16 .2 .69 0 1Z','#af692d',.12,color)
 dot(c,-.52,-.46,.19,'#fff9df',.11,-.8)
 c.restore()
}
/// <summary>Draw paired leafy sprays, each with a tiny rose and a curled tendril.</summary>
function corner(c){
 line(c,'M0 101V32Q31 32 32 0H102M8 93V45Q43 43 45 8H93',gold,1.7)
 line(c,'M0 165Q39 100 22 78C10 64 9 101 33 82M165 0Q100 39 78 22C64 10 101 9 82 33','#d7a045',1.65)
 for(let i=0;i<2;i++){
  for(const [x,y,a] of [[36,94,.38],[15,123,-.15],[54,65,.8],[38,62,.1]]){
   c.save();c.translate(x,y);c.rotate(a)
   line(c,'M0 0Q-14 -9 0 -27Q12 -10 0 0','#568657',.9,'#85af63')
   line(c,'M0 0L-1 -17','#f5d573',1.5)
   c.restore()
  }
  star(c,35,120,6);dot(c,55,88,2.6,'#d57572')
  c.transform(0,1,1,0,0,0)
 }
 c.translate(30,30)
 for(let i=0;i<8;i++){
  c.rotate(tau/8)
  dot(c,0,-12,9,'#c94868',12);dot(c,0,-13,8,'#ec7890',10)
 }
 dot(c,0,0,13,'#af3556');dot(c,1,0,10,'#f48390')
 line(c,'M-8 -4Q8 -14 8 -2T-4 4Q-9 -1 2 -2','#b23658',2.4)
 dot(c,-4,-6,3,'#ffc796',1.3,-.55)
}
/// <summary>Prepare the stationary paper and gold tooling once per viewport.</summary>
function book(width,height,scale){
 const paper=document.createElement('canvas')
 paper.width=width;paper.height=height
 const c=paper.getContext('2d'),w=width/scale,h=height/scale
 c.scale(scale,scale)
 const wash=c.createRadialGradient(w/2,h*.46,0,w/2,h*.46,Math.hypot(w,h)*.53)
 wash.addColorStop(0,'#fffdf1');wash.addColorStop(.63,'#fff4db');wash.addColorStop(1,'#efc397')
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 c.lineCap=c.lineJoin='round'
 const m=26
 c.strokeStyle='#c68a38'
 for(const inset of [m,m+8]){
  c.lineWidth=inset===m?2:1
  c.beginPath()
  for(const x of [inset,w-inset]){
   c.moveTo(x,m+92);c.lineTo(x,h-m-92)
  }
  for(const y of [inset,h-inset]){
   c.moveTo(m+92,y);c.lineTo(w-m-92,y)
  }
  c.stroke()
 }
 for(const x of [1,-1])for(const y of [1,-1]){
  c.save();c.translate(x>0?m:w-m,y>0?m:h-m);c.scale(x,y)
  corner(c);c.restore()
 }
 for(const x of [m+4,w-m-4]){
  dot(c,x,h/2,12,'#ffedce',42)
  star(c,x,h/2,16)
  for(const side of [-1,1])dot(c,x,h/2+side*27,3,gold)
 }
 return paper
}
/// <summary>Set centered display lettering with a raised, painted edge on the punchline.</summary>
function words(c,value,x,y,size,limit,accent=false){
 c.save();c.translate(x,y)
 c.font=size+'px Berkshire, Georgia, serif'
 c.textAlign='center';c.textBaseline='alphabetic'
 const ratio=Math.min(1,limit/c.measureText(value).width)
 c.scale(ratio,ratio)
 if(accent){
  c.rotate(-.048)
  c.strokeStyle='#fff9db';c.lineWidth=13
  c.strokeText(value,0,0)
  c.fillStyle='#ffaf78';c.fillText(value,0,7)
  c.fillStyle='#812244';c.fillText(value,0,4)
  const rose=c.createLinearGradient(0,-size*.76,0,0)
  rose.addColorStop(0,'#ff678b');rose.addColorStop(.75,'#c32b61');rose.addColorStop(1,'#a72054')
  c.fillStyle=rose
  c.strokeStyle='#9e2655';c.lineWidth=2;c.strokeText(value,0,0)
 }else c.fillStyle=plum
 c.fillText(value,0,0)
 c.restore()
}
/// <summary>Draw the two small credits between tapered rules.</summary>
function rule(c,label,y,size,gap,span){
 c.save();c.translate(0,y)
 for(const s of [1,-1]){
  c.scale(s,1)
  star(c,gap,0,8)
  line(c,'M'+(gap+14)+' 0l'+span+' 0',gold,1.6)
  dot(c,gap+span+14,0,2.8,gold)
  c.scale(s,1)
 }
 c.textAlign='center';c.font='bold '+size+'px Georgia, serif'
 c.letterSpacing=(size*.19)+'px'
 c.fillStyle='#813956';c.fillText(label.toUpperCase(),size*.09,size*.36)
 c.restore()
}
/// <summary>Clip the ink to quick diagonal strokes, with a moving gold nib at the leading edge.</summary>
function writeLine(c,t,start,duration,y,span,height,paint){
 const progress=clamp((t-start)/duration)
 if(!progress)return
 c.save();c.translate(0,y)
 if(progress===1){paint();c.restore();return}
 const width=span*2,steps=Math.ceil(width/(height*.58)),stride=width/steps
 const step=progress*steps,whole=Math.floor(step),part=step-whole
 const x=-span+whole*stride,top=-height*.82,bottom=height*.34
 // Alternate which end of the stroke leads, keeping both edges of the ink moving forward.
 const down=whole%2===0,lead=part*(1-part)*(down?1:-1)
 const upper=x+stride*(part+lead)+height*.18,lower=x+stride*(part-lead)
 const tip=.5-.33*Math.cos(step*Math.PI)
 const tipX=upper+(lower-upper)*tip,tipY=top+(bottom-top)*tip
 const clip=new Path2D()
 clip.moveTo(-span,top);clip.lineTo(upper,top)
 clip.lineTo(lower,bottom);clip.lineTo(-span,bottom);clip.closePath()
 c.save();c.clip(clip);paint();c.restore()
 // The nib follows the leading edge of the ink.
 c.translate(tipX,tipY);c.rotate(.68+.1*Math.sin(step))
 const s=Math.min(y<-200?.77:1.06,height/65)*ease(progress,0,.075)*ease(1-progress,0,.075)
 c.scale(s,s)
 line(c,'M0 0L-8 -18L-4 -31H4L8 -18Z','#8c5132',1.5,'#ffca56')
 line(c,'M0 0V-14','#653435',1.4)
 dot(c,0,-15,2.5,'#733643')
 line(c,'M-5 -30Q-15 -67 0 -105Q23 -76 10 -61L5 -62L9 -57Q6 -39 -5 -30Z','#74294b',1.8,'#d84c7c')
 line(c,'M-3 -31Q6 -65 0 -99M2 -75L-5 -84M2 -57L9 -69','#ffbbac',1.9)
 line(c,'M-5 -31H5V-24H-5Z','#8c5132',1.3,'#ffcd63')
 c.restore()
}
/// <summary>Bounce each of the three hearts onto the card.</summary>
function show(c,t,start,y,paint){
 if(t<=start)return
 const k=ease(t,start,start+.38)
 c.save();c.globalAlpha*=ease(t,start,start+.19)
 c.translate(0,y+(1-k)*15);c.scale(1,1-.18*(1-k)+.055*Math.sin(k*Math.PI))
 paint();c.restore()
}
const pink=['#f54891','#b6205e','#ffadd2','#ffe7f2'],green=['#8edc43','#419242','#caff7d','#f6ffd1']
/// <summary>Draw a fluid splat from a wavy closed contour with rounded lobes.</summary>
function splat(c,x,y,r,a,colors,phase){
 const [paint,shadow,light,shine]=colors
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
 const p=new Path2D(),lobes=11
 const lengths=[]
 // Bend rays into rounded fingertips separated by short, deep valleys.
 const point=(angle,radius)=>[Math.cos(angle)*radius,Math.sin(angle)*radius]
 p.moveTo(.72,0)
 for(let i=0;i<lobes;i++){
  const a=tau*i/lobes,b=a+tau/lobes
  const length=1.08+.2*Math.sin(phase+i*4)+.12*Math.cos(i*12+phase)
  lengths.push(length)
  const mid=(a+b)/2+.04*Math.cos(i+phase)
  p.bezierCurveTo(...point(a+.21,.72),...point(mid-.23,length),...point(mid,length))
  p.bezierCurveTo(...point(mid+.23,length),...point(b-.21,.72),...point(b,.72))
 }
 c.translate(0,.026);c.fillStyle=shadow;c.fill(p)
 c.translate(0,-.026);c.fillStyle=paint;c.fill(p)
 c.save();c.clip(p)
 c.rotate(Math.PI/lobes)
 for(const length of lengths){
  dot(c,length-.075,-.035,.086,light,.032,.89)
  dot(c,length-.096,-.067,.041,shine,.018,.89)
  if(length>1.1)dot(c,length-.226,-.103,.024,shine)
  c.rotate(tau/lobes)
 }
 c.restore()
 c.restore()
}
/// <summary>Accelerate alternating paint globs out of the bore and into the camera.</summary>
function burst(c,t,reach){
 const travel=clamp(t/.67)
 if(!travel)return
 c.save()
 const r=travel**2
 for(let i=0;i<52;i++){
  const a=2.4*i,b=1.6+.5*Math.sin(i*9),colors=i%2?green:pink
  const d=(37+r*reach*b)
  const x=Math.cos(a)*d,y=Math.sin(a)*d+travel*travel*65
  const size=(3+Math.sin(i*16)*1.9)*(1+r*38)*ease(t,0,.09)
  dot(c,x,y,size,colors[1],size*.54,a)
  dot(c,x,y-size*.11,size*.95,colors[0],size*.49,a)
  dot(c,x-size*.12,y-size*.22,size*.49,colors[3],size*.11,a)
 }
 const radius=(24+r*reach)*ease(t,0,.1)
 splat(c,0,0,radius*1.85,travel*.42,green,1)
 splat(c,-radius*.53,-radius*.08,radius*1.29,-travel*.67,pink,2)
 splat(c,radius*.65,radius*.4,radius*.87,travel*.53,green,3.5)
 dot(c,radius*.72,-radius*.15,radius*.15,pink[1])
 dot(c,radius*.72,-radius*.16,radius*.15,pink[0])
 dot(c,radius*.69,-radius*.26,radius*.056,pink[3],radius*.023,-.45)
 dot(c,-radius*.32,-radius*.54,radius*.135,green[1])
 dot(c,-radius*.32,-radius*.55,radius*.135,green[0])
 dot(c,-radius*.35,-radius*.64,radius*.052,green[3],radius*.02,-.45)
 c.restore()
}
/// <summary>Pull the paint down in rounded fingers, uncovering the moving title scene.</summary>
function drain(c,t,w,h){
 const fall=ease(t,0,1.06)
 if(!fall)return
 const p=new Path2D(),count=Math.max(10,Math.ceil(w/84)),step=w/count
 p.moveTo(-2,-2)
 const top=h*(fall*1.55-.34)
 p.lineTo(-2,top)
 for(let i=0;i<count;i++){
  const x=i*step,y=top+h*(.05+.27*(.5+.5*Math.sin(i*17.15)))
  p.bezierCurveTo(x+step*.34,top,x+.05*step,y,x+.5*step,y)
  p.bezierCurveTo(x+.95*step,y,x+.66*step,top,x+step,top)
 }
 p.lineTo(w+2,-2);p.closePath()
 c.save()
 c.strokeStyle='#69224338';c.lineWidth=12;c.stroke(p)
 c.strokeStyle='#fff9c95e';c.lineWidth=5;c.stroke(p)
 c.globalCompositeOperation='destination-out';c.fill(p)
 c.restore()
 for(let i=1;i<count;i+=3){
  const x=step*(i+.5),y=top-(h*.13+step*(i%4))*(1-ease(t,.54,1)),colors=i%2?pink:green
  dot(c,x,y,step*.16,colors[1],step*.24)
  dot(c,x,y-3,step*.16,colors[0],step*.24)
  dot(c,x-step*.05,y-step*.1,step*.045,colors[3],step*.08,.45)
 }
}
/// <summary>Reuse the transparent menu art, including the bike and flowers on the five-column sheets.</summary>
function sprayArt(){
 const load=path=>{
  const image=new Image()
  image.src='./'+path+'.webp'
  return image
 }
 const harvest=load('harvest'),treasures=load('treasures')
 return {
  squirrel:[load('friends/0')],bike:[harvest,20],
  flowers:[[harvest,24],[harvest,7],[treasures,15],[harvest,9],[harvest,11],[harvest,3]]
 }
}
/// <summary>Launch an illustration without letting a late image delay the opening.</summary>
function illustration(c,[image,tile],x,y,size,angle){
 if(!size||!image.complete||!image.naturalWidth)return
 const side=image.naturalWidth/(tile==null?1:5),cell=tile??0
 c.save();c.translate(x,y);c.rotate(angle)
 c.drawImage(image,cell%5*side,Math.floor(cell/5)*side,side,side,-size/2,-size/2,size,size)
 c.restore()
}
const ribbons=['#ffcc37','#7a43cc','#fff8cb','#1699bd','#e9394c','#ffed83']
/// <summary>Scatter tumbling paper and blossoms from the muzzle, followed by the two large souvenirs.</summary>
function spray(c,art,t,w,h,originX,originY){
 const size=Math.min(w,h),vertical=w<h
 const scatter=ease(t,0,.7)
 if(!scatter)return
 c.save()
 for(let i=0;i<116;i++){
  const f=clamp((t-.013*(i%11))/.89)
  if(!f)continue
  const a=i*2.4,r=(.23+.82*((i*31)%113)/113)*f*(2-f)
  const x=originX*(1-f)+Math.cos(a)*w*r+Math.sin(12*t+i)*17*f
  const y=originY*(1-f)+Math.sin(a)*h*r+h*(.93*t*t-.77*t)
  const flip=Math.cos(15*t+i*71),length=size*(.012+.024*(i%7)/7)*ease(f,0,.25)
  c.save()
  c.translate(x,y);c.rotate(a+t*(i%2?6:-7))
  c.fillStyle=ribbons[i%ribbons.length]
  c.scale(length,length*(.18+.82*Math.abs(flip)))
  c.fillRect(-.5,-.24,1,.48)
  c.fillStyle=flip<0?'#43235140':'#ffffff88';c.fillRect(-.5,-.24,.52,.48)
  c.restore()
 }
 // Offset each ring to leave the center open for the squirrel and the bike.
 for(let i=0;i<22;i++){
  const u=clamp((t-.02*(i%9))/.81),a=tau*(i%11)/11+.31*Math.floor(i/11)
  const travel=u*(2-u),r=(i<11?.59:.39)*travel
  const x=originX*(1-travel)+w*Math.cos(a)*r
  const y=originY*(1-travel)+h*(Math.sin(a)*r-.68*u*(1-u)+1.82*Math.max(0,t-.76)**2)
  const width=size*(.083+.064*(i%4)/3)*travel
  illustration(c,art.flowers[i%art.flowers.length],x,y,width,a+t*(i%2?3:-4))
 }
 for(const bike of [true,false]){
  const u=clamp((t-(bike?.09:.025))/.76),travel=u*(2-u)
  const x=originX*(1-travel)+w*(vertical?.108:.166)*(bike?1:-1)*travel
  const y=originY*(1-travel)+h*((bike?.12:-.11)*(vertical?1.42:1)*travel-.29*Math.sin(u*Math.PI)+2.7*Math.max(0,t-.72)**2)
  const width=size*(bike?.395:.348)*u*(1.65-.65*u)
  const angle=(bike?1:-1)*(.14+1.9*(1-u)**2+1.2*Math.max(0,t-.84))
  illustration(c,bike?art.bike:art.squirrel,x,y,width,angle)
 }
 c.restore()
}

/// <summary>Fit a portrait stack or landscape spread to the current canvas.</summary>
function pageScale(w,h,portrait){
 return portrait?Math.min(w/645,h/970):Math.min(w/1070,h/710)
}
/// <summary>Render the inscription, pivot and wipe at an absolute time so slow devices keep the same timing.</summary>
function paintCredit(c,paper,t,portrait,art){
 const w=paper.width,h=paper.height
 const scale=pageScale(w,h,portrait)
 const reach=Math.hypot(w,h)*.5/scale
 const turn=ease(t,3.66,4.49),shot=t-4.92
 c.resetTransform();c.clearRect(0,0,w,h)
 if(shot<.67)c.drawImage(paper,0,0)
 c.save();c.scale(scale,scale)
 const width=w/scale,height=h/scale
 const axleX=portrait?0:325,axleY=portrait?57:-16
 const zoom=portrait?1.12:1.02
 const muzzleY=axleY-14*zoom
 c.translate(width/2,height/2)
 c.lineJoin=c.lineCap='round'
 if(shot<.65){
  c.save()
  const top=portrait?-348:-228
  writeLine(c,t,0,.46,top+38,266,100,()=>{
   c.translate(0,-38)
   words(c,'A girl dad',0,38,97,475)
   for(const side of [-1,1]){
    star(c,side*211,-5,13);star(c,side*230,-20,6);dot(c,side*215,13,3,'#c98137')
   }
  })
  writeLine(c,t,.48,.34,top+92,190,48,()=>rule(c,'with a',0,22,75,75))
  c.save();c.translate(portrait?0:-174,0)
  writeLine(c,t,.84,.66,portrait?-132:19,portrait?280:319,150,()=>{
   words(c,'slop cannon',0,0,portrait?100:113,portrait?505:573,true)
  })
  c.restore()
  if(portrait){
   writeLine(c,t,1.61,.49,250,279,64,()=>words(c,'and three opinionated',0,0,46,526))
   writeLine(c,t,2.1,.27,314,172,85,()=>words(c,'daughters',0,0,61,490))
  }else writeLine(c,t,1.61,.76,181,482,80,()=>words(c,'and three opinionated daughters',0,0,54,917))
  const row=portrait?367:234
  for(let i=0;i<3;i++)show(c,t,2.28+i*.08,row,()=>{
   heart(c,(i-1)*29,i===1?-3:0,i===1?12:9,['#ee7894','#d76099','#81b770'][i])
  })
  writeLine(c,t,2.52,.48,row+46,246,54,()=>rule(c,'presents',0,26,110,104))
  c.restore()
  if(t>.84){
   const entry=ease(t,.84,1.42),wind=ease(t,4.45,4.9),recoil=shot<=0?0:Math.sin(Math.PI*clamp(shot/.35))
   c.save()
   c.translate(axleX+(1-entry)**2*width*.67,axleY-Math.sin(entry*Math.PI)*34)
   c.scale(zoom,zoom)
   c.rotate((1-entry)*.2)
   cannon(c,t,turn,wind*(1-ease(shot,0,.09)),recoil)
   c.restore()
  }
 }
 if(shot>0){
  const close=1-ease(shot,0,.63)
  c.translate(axleX*close,muzzleY*close+reach*.23*ease(shot,.65,1.74))
  burst(c,shot,reach)
 }
 c.restore()
 if(shot>=.64){
  c.save();c.scale(scale,scale);drain(c,shot-.68,width,height);c.restore()
 }
 if(shot>0){
  c.save();c.translate(w/2,h/2);c.scale(scale,scale)
  spray(c,art,shot,width,height,axleX,muzzleY)
  c.restore()
 }
}

/// <summary>Keep the pencil, fuse and shot on the animation clock, even after a late unmute.</summary>
function creditSound(button,control){
 const track=new Audio()
 button.append(track)
 let enabled=control.dataset.choice!=='off',elapsed=0,closed=false,url
 // Local HTTP servers may ignore range requests. A buffered clip can always seek.
 control.clip?.then(clip=>{
  if(closed)return
  if(!clip){setEnabled(false);return}
  url=URL.createObjectURL(clip)
  track.src=url
 })
 delete control.clip
 /// <summary>Reflect autoplay permission and manual changes on the speaker button.</summary>
 function setEnabled(on){
  enabled=on
  control.showSound(on)
  if(!on)track.pause()
 }
 /// <summary>Seek before playing so an unmute never replays earlier sounds.</summary>
 function play(){
  setEnabled(true)
  if(!url)return
  track.currentTime=elapsed
  track.play().catch(error=>{
   if(!closed&&error.name!=='AbortError')setEnabled(false)
  })
 }
 /// <summary>Start on the first visible frame and correct drift if decoding fell behind.</summary>
 function sync(seconds){
  elapsed=seconds
  if(!url||!enabled)return
  if(track.paused&&!track.ended)play()
  else if(track.readyState>=2&&!track.seeking&&Math.abs(track.currentTime-elapsed)>.16)track.currentTime=elapsed
 }
 /// <summary>Pause while the tab is hidden. The next visible frame sets the resume point.</summary>
 function pause(){if(document.hidden)track.pause()}
 /// <summary>Toggle just the title effects without touching a household's sound settings.</summary>
 function toggle(){
  if(control.dataset.choice==='on')play()
  else setEnabled(false)
 }
 /// <summary>Stop immediately when skipping, including a pending autoplay request.</summary>
 function stop(){
  closed=true
  document.removeEventListener('visibilitychange',pause)
  track.pause()
  if(url)URL.revokeObjectURL(url)
  control.removeEventListener('click',toggle)
 }
 document.addEventListener('visibilitychange',pause)
 control.addEventListener('click',toggle)
 return {sync,stop}
}

/// <summary>Play once on boot, never when returning to the save picker from a ride.</summary>
export function openingCredit(button,menu,soundButton){
 const surface=button.querySelector('canvas'),c=surface.getContext('2d')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const hint=button.querySelector('span')
 const art=still?null:sprayArt()
 const sound=still?null:creditSound(button,soundButton)
 let paper,began,finished=false,painted=false
 /// <summary>Remove the whole overlay before enabling any save buttons.</summary>
 function skip(){
  if(finished)return
  sound?.stop()
  finished=true;button.remove();menu.inert=false;menu.style.visibility=''
  surface.width=surface.height=0;paper=null
 }
 button.onclick=skip
 menu.inert=true;menu.style.visibility='hidden'
 /// <summary>Size the drawing buffer independently of the main WebGL scene.</summary>
 function frame(now){
  if(finished)return false
  began??=now
  const elapsed=Math.max(0,(now-began)/1000),t=elapsed/1.5
  if(t>=(still?2.95:6.66)){skip();return false}
  sound?.sync(elapsed)
  const ratio=Math.min(devicePixelRatio||1,2000/innerWidth,1600/innerHeight)
  const w=Math.max(1,Math.round(innerWidth*ratio)),h=Math.max(1,Math.round(innerHeight*ratio))
  const portrait=w/h<1.04
  if(!paper||w!==surface.width||h!==surface.height){
   surface.width=w;surface.height=h
   paper=book(w,h,pageScale(w,h,portrait))
   painted=false
  }
  if(still)button.style.opacity=1-ease(t,2.52,2.95)
  if(t>(still?2.52:5.55))menu.style.visibility=''
  if(t>4.9)hint.hidden=true
  if(!still||!painted){
   paintCredit(c,paper,still?3.32:t,portrait,art)
   painted=still&&document.fonts.check('32px Berkshire')
  }
  return true
 }
 return {skip,frame}
}
