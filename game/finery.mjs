import * as T from './vendor/three.module.js'
import {part,group,box,tube,rod} from './art.mjs'

const gold='#ffbf52',cream='#fff0c9',wine='#992e56',ink='#302044',leaf='#4a8e54'
const sides=[-1,1]
/// <summary>Mount a miniature brass sun, with longer cardinal points, on a door or wall.</summary>
function sunburst(g,x,y,z,r){
 for(let i=0;i<4;i++)part(g,gold,x,y,z,r*(i%2?.68:1),r*.106,r*.056,'rock',i*Math.PI/4)
 part(g,'#40b9af',x,y,z,r*.298,r*.298,r*.139)
}
/// <summary>Display two enamel bikes on the workshop counters with brass hubs and handlebars.</summary>
function displayBike(g,x,z,color){
 for(const side of sides){
  part(g,ink,x+side*.515,1.17,z,.31,.31,.42,'ring')
  part(g,gold,x+side*.515,1.17,z,.06,.06,.085)
 }
 const seat=[x-.243,1.54,z],crank=[x+.04,1.17,z],post=[x+.351,1.55,z]
 for(const [a,b] of [[[x-.515,1.17,z],seat],[seat,crank],[crank,[x-.515,1.17,z]],[crank,post],[seat,post],[post,[x+.515,1.17,z]]])rod(g,color,.036,a,b)
 part(g,ink,x-.243,1.59,z,.13,.049,.09)
 rod(g,gold,.033,post,[x+.315,1.73,z])
 rod(g,ink,.031,[x+.315,1.73,z-.196],[x+.315,1.73,z+.196])
 part(g,gold,x+.04,1.17,z,.095,.095,.074)
}
/// <summary>Batch timber shutters, transoms, carved doors and market produce with the existing street.</summary>
export function frontage(g,x,z,color,market){
 const paint=market?'#066e6c':['#397676','#7b5263','#4968a3'][Math.abs(x)%3]
 for(let s of sides){
  const front=z+3.57*s
  for(let dx of [-.75,0,.75])box(g,paint,x+dx,1.35,front,.036,1.29,.024)
  for(let y of [.16,1.38,2.54])box(g,paint,x,y,front,.808,.043,.028)
  box(g,ink,x,2.012,front,.507,.362,.037)
  for(let j of [-1,0,1])box(g,gold,x+.28*j,2.012,front+s*.055,.017,.35,.022)
  box(g,cream,x,2.042,front+s*.055,.51,.021,.023)
  box(g,cream,x,.103,z+s*3.727,1.087,.101,.408)
  sunburst(g,x,6.212,front,.461)
  for(let j of sides){
   let wx=x+2.29*j
   for(let side of sides){
    let sx=wx+side*.806
    box(g,paint,sx,1.783,z+3.502*s,.204,.679,.052)
    for(let k=0;k<4;k++)box(g,color,sx,1.34+k*.296,z+3.562*s,.171,.031,.04)
   }
   for(let k=0;k<5;k++)part(g,leaf,wx-.64+k*.317,.941+.11*Math.sin(k*2),z+3.901*s,.164,.109,.071,'rock',.6*Math.sin(k))
   let side=x+s*3.776,wz=z+j*.993
   box(g,cream,side,1.721,wz,.037,.748,.034)
   box(g,cream,side,1.88,wz,.042,.036,.457)
   box(g,cream,side,.933,wz,.114,.065,.589)
   box(g,paint,side,3.927,wz,.06,.617,.438)
   box(g,cream,side+s*.061,3.927,wz,.041,.618,.026)
   box(g,cream,side+s*.061,3.982,wz,.04,.03,.431)
   if(market){
    let x0=x+2.347*j
    tube(g,'#66402d',x+3.451*j,1.311,z+5.241*s,.066,1.311,.066)
    box(g,'#aa6a39',x0,.412,z+4.627*s,.94,.424,.429)
    for(let k=0;k<3;k++)box(g,'#e9ac65',x0,.162+.25*k,z+5.072*s,1.008,.096,.034)
     if(market.icon==='🚲'){
      displayBike(g,x0,z+4.73*s,j>0?'#c7433b':'#375cbd')
      continue
     }
    for(let k=0;k<10;k++){
     let px=x0-.69+.351*(k%5),pz=z+(4.81-.34*Math.floor(k/5))*s
     if(market.name==='Spa'){
      part(g,k%2?'#afeffd':'#fffafe',px,1.05+.1*Math.sin(k),pz,.18)
     }else if(market.name==='Candy shop'){
      const h=1.27+.42*(k%3)/2
      tube(g,cream,px,1.15,pz,.021,.32,.021)
      part(g,['#fe5379','#fed464','#87bcee'][k%3],px,h,pz,.164,.172,.048)
      part(g,cream,px,h,pz+s*.04,.096,.096,.033,'ring')
     }else if(market.name==='Florist'){
      tube(g,leaf,px,1.174,pz,.023,.31,.023)
      for(let i=0;i<5;i++)part(g,k%2?'#de3770':'#ffcb57',px+.115*Math.cos(i*1.257),1.39+.109*Math.sin(i*1.257)+k%2*.11,pz,.086)
      part(g,cream,px,1.39+k%2*.11,pz+s*.06,.061)
     }else if(market.name==='Bank'){
      tube(g,gold,px,.923,pz,.137,.114+.09*(k%4),.137)
      if(k===0){
       tube(g,cream,x0,1.81,pz,.196,1.17,.196)
       for(const y of [1,2.69])tube(g,gold,x0,y,pz,.268,.092,.268)
      }
     }else{
      part(g,j>0?'#fdaf19':k%3?'#cb3344':'#a5ca32',px,.982,pz,.189)
      part(g,leaf,px+.046,1.16,pz,.095,.037,.049,'rock',.4)
     }
    }
   }
  }
  if(market)for(let i=-5;i<=5;i++)part(g,i%2?cream:market.color,x+i*.68,2.58,z+s*5.32,.344,.23,.091)
 }
 for(let j of sides){
  tube(g,'#aa6145',x+2+j*.216,8.815,z+.77,.157,.309,.156)
  tube(g,'#6a3833',x+2+j*.216,9.124,z+.77,.184,.075,.184)
 }
}
/// <summary>Light both ends of a bridge with matching gilt finials and blue-painted lanterns.</summary>
export function lamps(g,x,z){
 for(let end of sides)for(let side of sides){
  let u=x+end*9.993,v=z+side*3.5
  tube(g,'#27435d',u,1.176,v,.081,1.273,.081)
  tube(g,gold,u,2.209,v,.217,.066,.217)
  part(g,'#ffde82',u,2.51,v,.207,.32,.206)
  part(g,'#30445f',u,2.936,v,.319,.183,.319,'cone')
  part(g,gold,u,3.172,v,.079)
 }
}
/// <summary>Use a single rippling cloth instead of rigid steps on each tower flagpole.</summary>
export function pennants(scene){
 const geo=new T.PlaneGeometry(1.83,.87,14,6)
 const cloth=new T.MeshLambertMaterial({color:'#bb2457',side:T.DoubleSide})
 const time={value:0}
 cloth.onBeforeCompile=shader=>{
  shader.uniforms.clock=time
  shader.vertexShader='uniform float clock; varying vec2 seam;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   seam=uv;
   float wave=clock*3.6-uv.x*7.3+modelMatrix[3].x;
   transformed.x+=.915-.41*uv.x*uv.x*(1.-abs(uv.y*2.-1.));
   transformed.y+=uv.x*(.089*sin(wave)-.126);
   transformed.z+=uv.x*.27*cos(wave);
  `)
  shader.fragmentShader='varying vec2 seam;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   if(abs(seam.y-.5)>.432 || abs(seam.x-.33)*2.+abs(seam.y-.5)<.213) diffuseColor.rgb=vec3(1.,.63,.16);
  `)
 }
 return {
  /// <summary>Anchor cloth at the top of a spire.</summary>
  add(x,y,z){
   const flag=new T.Mesh(geo,cloth);flag.position.set(x,y,z);scene.add(flag)
  },
  /// <summary>Advance wind phase for all flags.</summary>
  tick(t){time.value=t}
 }
}
/// <summary>Build a flower standard with leaf brackets on a plinth.</summary>
export function ornament(g,x,z,c,index){
 tube(g,cream,x,.72,z,.219,.72,.219)
 for(let [y,r] of [[.12,.48],[.291,.373],[1.326,.296],[1.472,.359]])tube(g,y===.291||y===1.326?gold:cream,x,y,z,r,.086,r)
 part(g,leaf,x,1.91,z,.492,.539,.499)
 for(let k=0;k<5+index%3;k++){
  let a=k*2*Math.PI/(5+index%3)
  part(g,c,x+Math.sin(a)*.315,2.544+Math.cos(a)*.315,z,.189,.371,.185,'ball',-a)
 }
 part(g,gold,x,2.544,z,.241,.241,.261)
}
/// <summary>Set out planters, spools, bread or dye pots to match the resident's actual room.</summary>
export function station(model,id){
 const job=id%4,showcase=group(model,-1.034,.016,.511)
 const wood='#9f563a',pink='#e34963'
 box(showcase,wood,0,.166,0,.329,.164,.203)
 for(let y of [.074,.284])box(showcase,gold,0,y,0,.347,.021,.216)
 for(let j=-1;j<=1;j++){
  let x=j*.179
  if(job===0){
   part(showcase,leaf,x,.436,0,.138,.173,.116,'ball',-.42*j)
   part(showcase,pink,x,.494,.107,.097)
  }else if(job===1){
   tube(showcase,j===1?wine:j===-1?'#299d96':'#efa03a',x,.484,0,.078,.139,.074)
   for(let y of [.354,.622])tube(showcase,cream,x,y,0,.086,.024,.086)
  }else if(job===2){
   part(showcase,'#d9893e',x,.497,0,.092,.226,.118,'ball',-j*.262)
   for(let k=0;k<3;k++)part(showcase,'#ffe9b0',x,.448+k*.066,.105,.058,.017,.012,'ball',-.32)
  }else{
   part(showcase,['#6595ea',pink,'#ad60bf'][j+1],x,.435,0,.092,.124,.088)
   tube(showcase,gold,x,.569,0,.048,.049,.048)
  }
 }
}
