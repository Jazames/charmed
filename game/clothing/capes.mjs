import * as T from '../vendor/three.module.js'
const tau=Math.PI*2
let embroidery
/// <summary>Weave a star medallion and double gold piping into the cape.</summary>
function silk(){
 if(embroidery)return embroidery
 let cloth=document.createElement('canvas');cloth.width=256;cloth.height=384
 let ctx=cloth.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,256,384);ctx.fillStyle='#000';ctx.strokeStyle='#000'
 for(let inset of [5,13]){ctx.lineWidth=inset===5?5:1.8;ctx.strokeRect(inset,inset,256-inset*2,384-inset*2)}
 ctx.translate(128,209)
 for(let i=0;i<8;i++){
  ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-11,19);ctx.lineTo(0,i%2?43:63);ctx.lineTo(11,19);ctx.fill()
  ctx.beginPath();ctx.arc(0,76,3.5,0,tau);ctx.fill()
 }
 ctx.beginPath();ctx.arc(0,0,68,0,tau);ctx.stroke()
 embroidery=new T.CanvasTexture(cloth)
 return embroidery
}
/// <summary>Anchor fabric at the shoulders and lift the free edge with air speed.</summary>
export function mantle(g,c,guest){
 let geo=new T.PlaneGeometry(1,1,16,20),v=geo.attributes.position
 let mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.49,map:silk()})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.fabric={value:new T.Color(c).multiplyScalar(.72)}
  shader.fragmentShader='uniform vec3 fabric;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(vec3(1.,.68,.23),fabric,diffuseColor.r);')
 }
 let m=new T.Mesh(geo,mat);m.frustumCulled=false;g.add(m)
 return (t,p,seat,prone)=>{
  let lift=Math.min(1,Math.max(0,p.speed||0)*.128)
  for(let i=0;i<v.count;i++){
   let u=i%17/8-1,k=Math.floor(i/17)/20
   let wave=Math.sin(k*7-t*5+u*1.9)*(.028+lift*.09)
   let tail=k*k
   let x=u*(.185+.247*k)+tail*(.53*seat+Math.sin(t*2.7)*.08+(p.lean||0)*.75)
   let y=1.47-k*(.98-.56*seat)+tail*(lift*.39+.05*u*u+wave)
   let z=-.112-k*(.41+seat*(.46+lift*.43))+k*.04*Math.cos(11*u)+tail*(wave-.07*(1-u*u))
   if(guest){x+=seat*(.84*k-.27*u*k);z+=seat*k*(.58+.26*lift)}
   z+=prone*k*(.343+.047*Math.cos(6*u))
   v.setXYZ(i,x,y,z)
  }
  v.needsUpdate=true;geo.computeVertexNormals()
 }
}
