// Bake the sixteen ground-cover paintings once. The game only loads the resulting WebP.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const fs=require('node:fs')
/// <summary>Paint a repeatable, transparent sprite sheet in a four by four grid.</summary>
function paint(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=canvas.height=1280
 let seed=8943
 const {cos,sin,PI}=Math
 /// <summary>Return a seeded sample between two bounds.</summary>
 const random=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 /// <summary>Lay one brush stroke from shadow through midtone to sunlight.</summary>
 function wash(x,y,u,v,colors){
  const g=ctx.createLinearGradient(x,y,u,v)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
 }
 /// <summary>Paint a rounded dab for pollen, berries or flecks of sun.</summary>
 function dab(x,y,r,color,aspect=1,angle=0){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,r,r*aspect,angle,0,PI*2);ctx.fill()
 }
 /// <summary>Draw a tapered two-tone leaf, blade or petal with a curved midrib.</summary>
 function leaf(x,y,u,v,w,colors,bow=0){
  const a=Math.atan2(v-y,u-x),nx=-sin(a),ny=cos(a)
  const mx=(x+u)/2+nx*bow,my=(y+v)/2+ny*bow
  ctx.fillStyle=wash(x,y,u,v,colors)
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.quadraticCurveTo(mx+nx*w,my+ny*w,u,v)
  ctx.quadraticCurveTo(mx-nx*w,my-ny*w,x,y);ctx.fill()
  ctx.fillStyle='rgba(255,248,184,.23)';ctx.beginPath();ctx.moveTo(x,y)
  ctx.quadraticCurveTo(mx+nx*w,my+ny*w,u,v);ctx.quadraticCurveTo(mx,my,x,y);ctx.fill()
 }
 /// <summary>Curve a branch from the root to a flower head.</summary>
 function stem(x,y,u,v,w,color,bow=0){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round'
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2+bow,(y+v)/2,u,v);ctx.stroke()
 }
 const ivory=['#ffbe65','#fff4c9','#fffefa'],coral=['#ab164a','#ff5373','#ffbb89']
 const violet=['#53368c','#a58cf4','#ffe0f5'],blue=['#2e4193','#6495ed','#bff9ff']
 const orange=['#ad331c','#ff882b','#ffed70'],pink=['#bc3374','#ff8bcc','#fff2d9']
 const green=['#123d32','#397732','#b0d943'],jade=['#103e42','#3b9580','#d9e96e']
 /// <summary>Fan petals around a warm center with a few bright stamens.</summary>
 function flower(x,y,r,colors,n=5){
  const a=random(0,6),s=random(.64,1)
  for(let i=0;i<n;i++){
   let t=a+i*2*PI/n,d=r*random(.86,1.16)
   leaf(x,y,x+d*cos(t),y+s*d*sin(t),r*3.9/n,colors,r*.22)
  }
  dab(x,y,r*.29,'#933c24',s);dab(x,y-r*.09,r*.21,'#ffd239',s)
  dab(x-r*.08,y-r*.15,r*.093,'#fffab1')
 }
 /// <summary>Build up overlapping sprays of leaves from dark recesses to illuminated tips.</summary>
 function shrub(kind){
  const dry=kind===4,winter=kind===8||kind===9
  const colors=dry?['#513831','#7e7945','#c7b468','#eece83']:winter?
   ['#143346','#285457','#4c8480','#90beb0']:kind===12||kind===15?
   ['#0f3937','#246245','#56a64e','#b8e34c']:['#1b3825','#39662a','#699d31','#c6d846']
  const crown=Array.from({length:8},()=>random(-18,34))
  for(let i=0;i<38;i++){
   const x=random(43,277),y=random(95,230)+.003*(x-160)**2
   stem(random(123,197),310,x,y,random(2,6),dry?'#825332':'#4b4925',random(-52,52))
  }
  for(let j=0;j<48;j++){
   const row=Math.floor(j/8),cx=53+random(-9,9)+(j%8)*30
   const cy=69+row*40+random(-13,14)+(crown[j%8]+.006*(cx-160)**2)*(1-row*.24)
   const r=random(26,39)*(dry?.78:1)
   if(!dry)dab(cx,cy+9,r,wash(cx,cy+42,cx,cy-r,[colors[0],colors[1],colors[2]]),.92)
   for(let i=0;i<62;i++){
    const a=random(0,6.28),d=r*Math.sqrt(random()),dx=d*cos(a),dy=d*sin(a)
    const x=cx+dx,y=cy+dy,l=random(11,24),t=a+random(-.8,.8)
    const light=random(-.7,.8)-(dy+dx*.35)/r+(2-row)*.18
    const k=light>.9?2:light>-.32?1:0
    leaf(x-l*.37*cos(t),y+7,x+l*.54*cos(t),y+l*.54*sin(t)-3,dry?random(3,6):random(6,13),[colors[k],colors[k+1]],random(-7,7))
   }
   if(row<5&&(kind===8||kind===9&&random()<.52)){
    for(let i=0;i<9;i++){
     const x=cx+random(-r*.86,r*.86),y=cy-r*.82+random(-5,5)+.012*(x-cx)**2
     dab(x,y,random(11,20),wash(x,y+9,x,y-7,['#83a6d2','#daebff','#fff']),random(.38,.69))
    }
   }
   if(kind===9||kind===0&&random()<.43){
    for(let i=0;i<6;i++){
     let x=cx+random(-11,11),y=cy+random(-9,10)
     dab(x,y,5,kind===9?'#9d1b39':'#26294a');dab(x,y-2,4,kind===9?'#ff4e3e':'#6873af');dab(x-1,y-3,1.5,'#ffefce')
    }
   }
   if(kind===15&&random()<.57){
    dab(cx,cy,23,'#5d58a7')
    for(let i=0;i<24;i++)flower(cx+random(-20,20),cy+random(-19,17),random(6,11),i%3?blue:violet,4)
   }
   if(kind===3&&random()<.68){
    for(let i=0;i<4;i++)flower(cx+random(-18,18),cy+random(-18,18),random(9,16),i%2?pink:coral)
   }
   if(kind===12&&random()<.68){
    flower(cx,cy,26,coral)
    stem(cx,cy,cx-14,cy-17,2,'#ffd547');dab(cx-14,cy-17,3,'#ffe892')
   }
   if(dry&&random()<.6)for(let i=0;i<7;i++)dab(cx+random(-17,17),cy+random(-25,8),random(2,5),'#ffc65c')
  }
 }
 /// <summary>Grow paired leaflets along bowed fronds with a central spine.</summary>
 function fern(){
  for(let j=0;j<19;j++){
   const dx=(j%2?1:-1)*random(42,136),h=(j<8?284:228)-Math.abs(dx)*.57-random(0,49)
   const drop=random(16,100),x0=random(136,184)
   const colors=j<7?['#073d32','#258141','#8cc538']:j%2?green:['#1e552d','#5fa93e','#d8ef60']
   let x=x0,y=309
   for(let i=1;i<=27;i++){
    const t=i/27,u=x0+dx*t**1.35,v=309-h*(2*t-t*t)+drop*t**4
    stem(x,y,u,v,4-2*t,t<.26?colors[0]:colors[1])
    if(i>2){
     const a=Math.atan2(v-y,u-x),d=(8+25*sin(PI*t))*(i>23?(28-i)/5:1)
     for(let s of [-1,1]){
      const angle=a+s*(1.13-.43*t)
      leaf(x,y,x+cos(angle)*d,y+sin(angle)*d,7.8-3*t,colors,-s*7)
     }
    }
    x=u;y=v
   }
  }
  for(let j=0;j<32;j++){
   const x=random(80,240)
   leaf(random(139,181),309,x,random(226,295),random(6,15),green,(x-160)*.6)
  }
 }
 /// <summary>Layer broad succulent leaves, straw-colored seed heads or arching dune grass.</summary>
 function tuft(kind){
  const agave=kind===5,straw=kind===6
  for(let j=0;j<(agave?46:138);j++){
   const x=random(30,290),u=random(132,188),y=random(32,206)+Math.abs(x-160)*.59
   const colors=agave?['#183d3b','#417775','#7cb798','#e9ec9f']:straw?
    ['#704332','#c59b48','#ffe593']:j%2?jade:green
   if(!agave&&j%9===0){
    stem(u,308,x,y,2,colors[1])
    for(let i=0;i<28;i++){
     let t=i/28
     dab(x+(u-x)*t*.19+random(-6,6),y+t*43-13,random(2,5),straw?'#ffdd91':'#f3be81',1.9,(x-u)*.005)
    }
   }else leaf(u,309,x,y,agave?random(21,47):random(3,8),colors,random(-29,29))
  }
  if(agave)for(let i=0;i<15;i++){
   const x=random(24,296)
   leaf(160,308,x,random(182,290),27,['#143955','#397772','#96cfab'],(x-160)*.43)
  }
 }
 /// <summary>Mix airy flowers, taller spires and fine blades with a dense leafy foot.</summary>
 function spray(kind){
  const tall=kind===10||kind===11
  for(let i=0;i<78;i++)leaf(random(121,199),309,random(25,295),random(123,286),random(5,21),i%3?green:jade,random(-50,50))
  for(let i=0;i<(tall?13:kind===14?12:31);i++){
   const x=random(34,286),y=random(42,177)+Math.abs(x-160)*.52,u=random(121,199),bow=random(-39,39)
   stem(u,308,x,y,3,'#4d7c30',bow)
   for(let j=0;j<10;j++){
    let t=random(.06,tall?.6:.88),a=u+(x-u)*t+2*t*(1-t)*bow,b=308+(y-308)*t
    leaf(a,b,a+random(-47,47),b-random(12,44),random(7,19),j%2?green:jade,14)
   }
   if(tall){
    const colors=kind===10?(i%3?blue:violet):(i%3?pink:violet)
    for(let j=15;j>=0;j--){
     let t=j/15
     flower(x+sin(j*2.35)*t*10+(u-x+2*bow)*t*.27,y+t*64,6+t*7,colors,4)
    }
   }else if(kind===14)flower(x,y,random(19,30),ivory,6)
   else if(kind===7){
    flower(x,y,random(11,25),i%3?orange:coral,5);dab(x,y,4,'#532521')
   }else flower(x,y,random(8,16),[ivory,ivory,violet,pink,orange][i%5],8)
  }
 }
 for(let k=0;k<16;k++){
  ctx.save();ctx.translate(k%4*320,Math.floor(k/4)*320)
  ctx.beginPath();ctx.rect(5,5,310,305);ctx.clip()
  if(k===1)fern()
  else if([5,6,13].includes(k))tuft(k)
  else if([2,7,10,11,14].includes(k))spray(k)
  else shrub(k)
  // Keep the base of each plant in shade, even on a sunny hillside.
  ctx.globalCompositeOperation='source-atop'
  ctx.fillStyle=wash(0,116,0,310,['#10202900','#12271d1f','#061b16b5'])
  ctx.fillRect(0,116,320,194)
  ctx.restore()
 }
 return canvas.toDataURL('image/webp',.93).split(',')[1]
}
/// <summary>Use Chromium's canvas encoder so no art tooling is needed at runtime.</summary>
async function renderPlants(){
 const browser=await chromium.launch()
 try{
  const page=await browser.newPage()
  const sheet=await page.evaluate(paint)
  fs.writeFileSync('game/understory.webp',Buffer.from(sheet,'base64'))
 }finally{await browser.close()}
}
renderPlants().catch(error=>{console.error(error);process.exitCode=1})
