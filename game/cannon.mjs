// The carriage and the barrel turn about a vertical pivot. Draw cross sections of
// the barrel as projected circles so its engraving turns away as the bore opens.
const ink='#351f39',tau=2*Math.PI
/// <summary>Fill an outlined shape with the current pen.</summary>
function shape(c,path,fill,stroke=ink,width=3){
 if(fill){c.fillStyle=fill;c.fill(path)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
}
/// <summary>Draw an elliptical cross section or a rivet.</summary>
function oval(c,x,y,rx,ry,fill,stroke=null,width=2){
 const p=new Path2D()
 p.ellipse(x,y,rx,ry,0,0,tau)
 shape(c,p,fill,stroke,width)
}
/// <summary>Shade curved metal or wood between two edges.</summary>
function finish(c,top,bottom,stops){
 const color=c.createLinearGradient(0,top,0,bottom)
 stops.forEach((s,i)=>color.addColorStop(i/(stops.length-1),s))
 return color
}
const brass=['#fff6b9','#ffc95b','#ffc451','#bc5a26','#ffad41','#aa4428']
const steel=['#9582a1','#686280','#524967','#382a4e','#261737','#554366']
// The many-eyed creature and smile mask are traced from the supplied drawing.
const creature=new Path2D('M10 44Q4 33 18 32L22 33Q18 24 26 24Q41 24 23 6C32 6 34 12 43 14C51 17 38 24 40 31C53 19 76 36 54 3C68 6 92 33 62 32Q49 33 54 41Q60 36 68 44Q72 48 84 47Q77 60 67 52Q57 47 53 50L58 56L69 57Q61 62 53 59L52 64L46 69L46 60L38 61L30 53L28 61L30 67L22 59Q16 63 16 68Q12 57 18 52L13 52L11 55Q7 53 8 50L7 54Q0 50 10 44Z')
const grooves=new Path2D('M22 33Q27 40 17 47M20 48Q20 56 28 61M23 47L26 54L30 53M30 50L31 54M33 49Q36 56 42 57L47 62L51 56M35 52Q40 48 46 54L53 59M43 43Q47 41 53 50M40 31L38 37M62 60L72 67L57 61')
/// <summary>Cut the tentacles and eyes into the barrel with a dark groove and a fine lower glint.</summary>
function engraving(c){
 c.save()
 c.scale(1.16,1.08);c.translate(-44,-36)
 for(const raised of [true,false]){
  const line=raised?'#ffeab46e':'#1c132bc9'
  c.translate(0,raised?1.25:-1.25)
  shape(c,creature,raised?null:'#241c3236',line,1.45)
  shape(c,grooves,null,line,1.45)
  for(const [x,y,r] of [[31,11,1],[36,14,1],[34,18,1.2],[39,18,1.1],[33,24,1.1],[39,24,1.2],[26,26,1],[31,30,2.8],[47,36,2.7],[37,43,4],[64,12,1.4],[71,15,1.4],[69,28,1.6],[61,42,1.2],[68,49,1],[76,50,1],[58,59,1]]){
   oval(c,x,y,r,r*.74,null,line,1.4)
   if(r>2)oval(c,x,y,r*.32,r*.65,line)
  }
  oval(c,12,47,5.9,5.6,raised?null:'#bda277',line,1.6)
 }
 oval(c,10,45.7,.9,.9,ink);oval(c,14,46,.9,.9,ink)
 shape(c,new Path2D('M9.7 48Q12 50.2 14.2 48.4'),null,ink,1.25)
 c.restore()
}
/// <summary>Project each spoked wheel, exposing its wooden tread as it turns edge-on.</summary>
function wheel(c,x,y,side,sin,cos,roll){
 const radius=55,face=Math.max(.03,sin),breadth=cos*26
 c.save();c.translate(x,y)
 const tire=finish(c,-radius,radius,['#bb6752','#913b43','#5e263e','#481b34'])
 const tread=new Path2D()
 tread.roundRect(-breadth/2-2,-radius,breadth+4,radius*2,3)
 shape(c,tread,tire,ink,4)
 for(let i=-2;i<=2;i++){
  const y=Math.sin(i*.64)*radius
  shape(c,new Path2D('M'+(-breadth/2)+' '+y+'h'+breadth),null,'#331b364d',3)
 }
 for(const edge of [-1,1])oval(c,edge*breadth/2,0,face*radius,radius,'#59283b',ink,3)
 c.translate(side*breadth/2,0)
 oval(c,0,0,face*radius,radius,tire,ink,2)
 if(sin>.055){
  c.scale(face,1);c.rotate(roll*side)
  oval(c,0,0,49,49,'#b8553b','#f7ab58',2.5)
  oval(c,0,0,41,41,'#662132',ink,3)
  for(let i=0;i<8;i++){
   c.rotate(tau/8)
   shape(c,new Path2D('M-6 -10L-4 -41Q0 -44 5 -41L6 -10Z'),'#c96043','#471833',1.8)
   shape(c,new Path2D('M-3 -18L-2 -39'),null,'#ffae63',1.8)
   oval(c,0,-48,2.3,2.3,'#ffce7c')
  }
  oval(c,0,0,20,20,finish(c,-20,20,brass),ink,3)
  oval(c,0,0,13,13,'#c1335e','#923049',2)
  shape(c,new Path2D('M0 9Q-13 0 -8 -6Q-4 -10 0 -5Q4 -10 8 -6Q13 0 0 9Z'),'#fff5b0',null)
 }
 c.restore()
}
/// <summary>Draw the curling fuse and a dancing spark at its tip.</summary>
function fuse(c,t,heat){
 const wick=new Path2D('M54 -9Q112 -11 108 -50C102 -75 80 -56 93 -47Q112 -34 129 -68')
 shape(c,wick,null,ink,9);shape(c,wick,null,'#b27850',4)
 c.setLineDash([3,5]);shape(c,wick,null,'#ffdc96',3);c.setLineDash([])
 c.translate(129,-68);c.rotate(t*2)
 c.scale(1+heat,1+heat)
 for(let i=0;i<8;i++){
  c.rotate(tau/8)
  const size=12+6*Math.cos(i*7+t*31)
  shape(c,new Path2D('M-2 -5L0 -'+size+'L2 -5Z'),i%2?'#ed405a':'#ffa22d',null)
 }
 oval(c,0,0,6,6,'#fff8ad','#ff9426',2)
}
/// <summary>Paint a flared telescoping barrel, with each successive rim closer to the camera.</summary>
function barrel(c,t,sin,cos,heat){
 c.save();c.scale(sin,1);if(sin>.05)fuse(c,t,heat);c.restore()
 oval(c,84*sin,0,17,17,finish(c,-17,17,brass),ink,3)
 const tube=new Path2D()
 tube.moveTo(-146*sin,-45)
 tube.bezierCurveTo(-90*sin,-40,-30*sin,-57,26*sin,-57)
 tube.bezierCurveTo(100*sin,-57,100*sin,57,26*sin,57)
 tube.bezierCurveTo(-30*sin,57,-90*sin,40,-146*sin,45)
 tube.closePath()
 shape(c,tube,finish(c,-57,57,steel),ink,4)
 c.save();c.scale(sin,1)
 shape(c,new Path2D('M-113 -37Q-46 -41 16 -48Q24 -49 30 -44Q-52 -38 -113 -33Z'),'#fff7fb50',null)
 shape(c,new Path2D('M-98 -30L-73 -32M-60 -34L-56 -34'),null,'#ffeaca6b',2)
 c.translate(-40,1)
 if(sin>.35)engraving(c)
 c.restore()
 /// <summary>Wrap a brass collar around the current projected tube section.</summary>
 function collar(at,r,w){
  const x=at*sin,d=w*sin,a=r*cos
  const p=new Path2D()
  p.ellipse(x+d/2,0,a,r,0,-Math.PI/2,Math.PI/2)
  p.ellipse(x-d/2,0,a,r,0,Math.PI/2,-Math.PI/2,true)
  p.closePath()
  shape(c,p,finish(c,-r,r,brass),ink,3)
  if(at===-142)oval(c,x-d/2,0,a,r,finish(c,-r,r,brass),ink,2)
 }
 collar(32,60,13);collar(18,58,4)
 collar(-105,48,7);collar(-124,52,14)
 const x=-152*sin,r=62+heat*4,a=Math.max(.014,cos)
 collar(-142,r,20)
 oval(c,x,0,a*r,r,finish(c,-r,r,brass),ink,4)
 oval(c,x,0,a*(r-6),r-6,null,'#fff2ab',2.5)
 oval(c,x,0,a*(r-13),r-13,'#a9592b','#642640',2.5)
 oval(c,x,0,a*(r-17),r-17,finish(c,-r,r,['#180f21','#231529','#412342','#814754']),ink,2)
 c.save();c.translate(x,0);c.scale(a,1)
 if(cos>.12){
  for(let i=0;i<12;i++){
   c.rotate(tau/12);oval(c,0,54,2.1,2.1,'#834320')
  }
  // Two globs squeeze up the bore just before the shot.
  const rise=Math.min(1,cos**3+heat)
  c.clip(new Path2D('M-44 0a44 44 0 1 0 88 0a44 44 0 1 0 -88 0'))
  oval(c,-23,67-41*rise-21*heat,32,29,'#ff77ae')
  oval(c,24,78-48*rise-24*heat,34,34,'#92d84c')
  oval(c,-24,47-41*rise-21*heat,8,3,'#ffdeea')
  oval(c,20,54-48*rise-24*heat,7,3,'#efffc0')
 }
 c.restore()
 // A spill on the lip follows its near edge around to the right.
 c.save();c.translate(x+cos*43,24);c.scale(.75+.25*sin,1)
 shape(c,new Path2D('M-8 0Q-17 7 -12 25Q-8 33 -7 42C-6 56 5 53 4 42Q3 22 11 21C17 16 13 9 9 8Q7 1 -8 0Z'),'#fb69a1','#aa345a',2)
 oval(c,-7,12,2,6,'#ffe7ed');oval(c,-2,43,1.5,3,'#ffe7ed')
 c.restore()
}
/// <summary>Turn the entire toy toward the viewer, then rock it back on its axle.</summary>
export function cannon(c,t,turn,heat,kick){
 const angle=(1-turn)*1.38,sin=Math.sin(angle),cos=Math.cos(angle)
 const roll=t<1.52?Math.max(0,1.52-t)*8:turn*1.47
 c.save()
 c.lineJoin=c.lineCap='round'
 c.translate(0,7*kick)
 oval(c,0,115,128-20*turn,10,'#66283d18')
 oval(c,0,114,89,6,'#6f2d4230')
 wheel(c,-73*cos,58-5*sin,-1,sin,cos,roll)
 const wood=finish(c,22,94,['#ffd078','#b85938','#72273d'])
 const width=78*sin+70*cos
 const box=new Path2D()
 box.roundRect(-width,22,width*2,69,18)
 shape(c,box,wood,ink,4)
 shape(c,new Path2D('M-'+width+' 56H'+width),null,'#612138',3)
 for(const side of [-1,1])oval(c,side*width*.64,72,5,5,'#ffca65','#6a2738')
 if(turn>.56)wheel(c,73*cos,58+5*sin,1,sin,cos,roll)
 c.save()
 c.translate(0,-6-heat*8-kick*17)
 c.scale((1+.44*turn)*(1-.16*kick), (1+.44*turn)*(1-.16*kick))
 c.rotate(.145*sin-.055*heat+.14*sin*kick)
 barrel(c,t,sin,cos,heat)
 c.restore()
 if(turn<=.56)wheel(c,73*cos,58+5*sin,1,sin,cos,roll)
 c.restore()
}
