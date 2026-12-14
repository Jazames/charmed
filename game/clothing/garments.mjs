import * as T from '../vendor/three.module.js'
const cream='#fff3d9',gold='#efbb52',navy='#243257',wine='#892148',teal='#086770'
const tau=2*Math.PI
import {swatch} from './textiles.mjs'
// Radius, length, waist lift, pleat count, embroidery.
const cut={
 0:[.413,.57,0,12,'field'],4:[.36,.426,0,18,'check'],5:[.68,.89,0,10,'stars'],
 8:[.542,.291,0,20,'pearls'],9:[.337,.54,0,8,'stars'],10:[.325,1.08,.218,18,'sprig'],
 11:[.64,.913,0,14,'roses'],12:[.386,.76,0,14,'check'],13:[.464,.884,.018,16,'sprig'],
 14:[.279,.551,0,24,'deco'],15:[.322,.605,0,8,'pinstripe'],16:[.543,.613,0,14,'dots'],
 17:[.398,.349,0,8,'pop'],20:[.33,.52,0,9,'spots'],21:[.366,.871,0,16,'laurel'],
 22:[.335,.913,0,24,'key'],23:[.361,.82,0,10,'braid'],24:[.559,.881,0,18,'lotus'],
 25:[.494,.983,.104,24,'cloud'],26:[.264,.89,0,8,'sakura'],27:[.38,.917,0,18,'paisley'],
 28:[.247,.714,0,8,'sprig'],29:[.293,.79,0,10,'wave']
}
export const hasSkirt=f=>!!cut[f]
/// <summary>Fit shaped panels, gathers and overskirts around the waist. Gather the fabric when riding.</summary>
export function skirt(g,c,f,bike){
 let [width,length,lift,pleats,pattern]=cut[f]
 const skirts=[]
 let layers=([5,11,8,17,24,25].includes(f)?3:[12,13,23,27].includes(f)?2:1)
 for(let j=0;j<layers;j++){
  let geo=new T.PlaneGeometry(1,1,80,16),v=geo.attributes.position
  const seated=bike?v.clone():null
  let short=j*(f===8?.19:f===11?.148:.108)
  let textile=j===0||j===2&&[5,17,24].includes(f)?pattern:f===11?'roses':f===8?'pearls':f===25?'cloud':'sprig'
  let material=new T.MeshStandardMaterial({side:T.DoubleSide,map:swatch(textile,j===1&&f!==25?cream:c),roughness:f===5||f===24?.39:.72})
  for(let i=0;i<v.count;i++){
   let a=tau*(v.getX(i)+.5),u=.5-v.getY(i)
   let front=Math.cos(a),swag=Math.cos(a*(f===5?6:8))
   let apron=j>0&&[12,23,27].includes(f)
   let t=u*(1-short)
   if(j&&!apron)t*=1-(.5+.5*swag)*(f===8?.04:.128)
   if(apron&&front<.52)t*=.18
   const flare=Math.pow(t,[5,11,16].includes(f)?.57:.83)
   let r=.157+(width-.157)*flare+(.013+t*.012)*Math.cos(pleats*a)+j*(.009+.014*t)
   if(f===14||f===26||f===28||f===29)r=Math.max(r,.204)
   let y=.995+lift-length*t+.009*t*Math.sin(pleats*a)
   if(f===20)y+=.064*t*Math.cos(11*a)
   const wrap=f===26||f===29
   const ease=wrap?.078*Math.sin(t*Math.PI)*Math.max(0,front):0
   v.setXYZ(i,r*Math.sin(a),y,r*front*.87+ease)
   if(seated){
    const q=r-Math.max(0,width-.405)*flare+(wrap?.093*t:0)
    const rise=wrap?.023*front:.167*front
    seated.setXYZ(i,q*Math.sin(a),y+(length-.33-lift+rise)*t,q*front*.87+.174*t)
   }
  }
  if(seated){
   geo.setAttribute('position',seated);geo.computeVertexNormals()
   geo.morphAttributes.normal=[geo.attributes.normal.clone()]
   geo.morphAttributes.position=[seated];geo.setAttribute('position',v)
  }
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material)
  g.add(mesh);skirts.push(mesh)
 }
 return amount=>{if(bike)for(const skirt of skirts)skirt.morphTargetInfluences[0]=amount}
}
/// <summary>Cut a continuous embroidered sleeve with a short wrist opening and a long hanging fold.</summary>
export function drapedSleeve(arm,c,f,sign){
 const cloth=new T.PlaneGeometry(1,1,40,18),v=cloth.attributes.position,uv=cloth.attributes.uv
 const hem=new Float32Array(v.count),depth=f===26?.39:f===25?.32:.235
 for(let i=0;i<v.count;i++){
  const u=.5-v.getY(i),a=tau*(.5+v.getX(i)),front=Math.cos(a)
  const reach=T.MathUtils.smoothstep(u,.22,1),back=(.5-.5*front)**1.35
  const fold=.009*Math.sin(6*a+.81*u)*u,r=.089+.032*u+fold
  const x=sign*(.127*Math.sin(u*1.52)+.053*back*reach)+Math.sin(a)*r
  const y=.012-.412*u+.024*Math.sin(a*4)*reach
  const z=.099*T.MathUtils.smoothstep(u,.54,1)+r*front-.158*reach*back
  v.setXYZ(i,x,y,z)
  uv.setX(i,uv.getX(i)*.5)
  hem[i]=depth*back*reach
 }
 const base=v.array.slice(),gravity=new T.Vector3(),inverse=new T.Quaternion()
 const silk=new T.MeshStandardMaterial({side:T.DoubleSide,map:swatch(cut[f][4],c),roughness:.57})
 arm.add(new T.Mesh(cloth,silk))
 /// <summary>Let the lower edge fall toward the ground as the arm rises to the handlebars or mouth.</summary>
 return function drape(t,body,pivot){
  inverse.copy(pivot.quaternion).multiply(body.quaternion).multiply(arm.quaternion).invert()
  gravity.set(.035*sign,-1,.067*Math.sin(t*3+sign)).applyQuaternion(inverse)
  for(let i=0;i<v.count;i++){
   const j=i*3,d=hem[i]
   v.setXYZ(i,base[j]+gravity.x*d,base[j+1]+gravity.y*d,base[j+2]+gravity.z*d)
  }
  v.needsUpdate=true;cloth.computeVertexNormals()
 }
}
