import * as T from '../vendor/three.module.js'

const ink='#282332',ivory='#fff1d8',rose='#f09b8c',cocoa='#71382c'
const {sin,cos,PI}=Math
const sides=[-1,1]
/// <summary>Fit tapered stripes to the curve of the back and flanks without extra texture downloads.</summary>
function stripes(count){
 const points=[],faces=[]
 for(let i=0;i<count;i++){
  const z=(i-(count-1)/2)*1.51/count
  for(const side of sides){
   const start=points.length/3
   for(let j=0;j<=16;j++){
    const f=j/16,angle=f*(i%2?1.69:2.26)
    for(const edge of sides){
     const v=z+edge*(1-f*f)*.4/count+.054*sin(angle*3+i)*f
     const r=Math.sqrt(1-v*v)*1.018
     points.push(side*r*sin(angle),r*cos(angle),v)
    }
    const k=start+2*j
    if(j)faces.push(k-2,k-1,k,k,k-1,k+1)
   }
  }
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
 mesh.setIndex(faces);mesh.computeVertexNormals()
 return mesh
}
const bands=[stripes(9),stripes(6)]
const velvet=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.89})
/// <summary>Build the southern mammals on the same batched skeleton used for carrying, outings and meals.</summary>
export function safari(parent,a,rare,skeleton,joint,tip,gloss){
 const {root,rig,shape,finish}=skeleton(parent)
 const elephant=a.id===40,zebra=a.id===41,rhino=a.id===42,lion=a.id===43,tiger=a.id===44
 const cat=lion||tiger,heavy=rhino||elephant
 const coat=rare?'#f7adc8':a.tint
 const light=new T.Color(coat).lerp(new T.Color(ivory),.49)
 const dark=new T.Color(coat).multiplyScalar(.61)
 const y=heavy?.87:zebra?.94:.72,faceY=zebra?1.59:elephant?1.35:rhino?1.1:1.18
 const torso=joint(rig,0,y,-.12),head=joint(rig,0,faceY,.63)
 const width=heavy?.59:cat?.43:.39,depth=heavy?.89:.78,rise=heavy?.61:.45
 shape(torso,coat,0,0,0,width,rise,depth)
 if(tiger||zebra)shape(torso,ink,0,0,0,width,rise,depth,0,0,bands[+tiger],velvet)
 if(zebra){
  const neck=joint(torso,0,.27,.49)
  neck.rotation.x=.41
  shape(neck,coat,0,0,0,.274,.585,.32)
  for(let i=0;i<8;i++)shape(neck,ink,0,.06+i*.087,-.297,.089,.11,.156,0,-.16)
  for(let i=0;i<3;i++)shape(neck,ink,0,.02+i*.145,0,.281,.033,.329,0,.14)
 }
 const legs=[],eyes=[],ears=[],trunk=[]
 const tail=joint(torso,0,.117,-depth*.86)
 shape(tail,coat,0,-.235,-.147,.049,.312,.053,0,.52)
 shape(tail,lion?cocoa:zebra?ink:dark,0,-.477,-.28,.094,.16,.087,0,.42)
 if(tiger)for(let i=1;i<5;i++)shape(tail,ink,0,-.095*i,-.058*i,.054,.043,.059,0,.52)
 const w=zebra?.408:heavy?.576:.514,h=zebra?.432:heavy?.526:.49
 shape(head,coat,0,0,0,w,h,.472)
 if(lion){
  for(let i=0;i<16;i++){
   const angle=i*PI/8
   shape(head,i%3?'#ac4c26':'#c55f2c',.493*sin(angle),.476*cos(angle),-.108,.21,.26,.244,-angle)
  }
  for(let i=-1;i<=1;i++)shape(head,'#bc5822',i*.118,.424,.224,.107,.172,.111,i*.42)
 }
 for(const side of sides){
  for(const end of sides){
   const upper=joint(torso,side*width*.6,-.044,end*depth*.57)
   const r=heavy?.191:cat?.127:.104
   shape(upper,coat,0,-y*.367,0,r,y*.446,r*1.09)
   shape(upper,zebra?ink:cat?ivory:dark,0,-y+.164,.036,r*1.09,.146,r*1.32)
   if(heavy||cat)for(let i=-1;i<=1;i++)shape(upper,light,i*r*.55,-y+.141,r*1.23,.047,.058,.067)
   if(tiger||zebra)for(let i=0;i<2;i++)shape(upper,ink,0,-y*(.37+.18*i),0,r*1.024,.041,r*1.12,side*.16)
   legs.push({upper,phase:end*side})
  }
  const ear=joint(head,side*w*(elephant?.89:.69),h*(elephant?.16:.74),-.067)
  const ew=elephant?.422:cat?.164:.107,eh=elephant?.481:cat?.173:.236
  shape(ear,zebra||tiger?ink:coat,side*ew*.45,eh*.44,0,ew,eh,.117,-side*.35)
  shape(ear,elephant?'#d592a2':rose,side*ew*.45,eh*.44,.083,ew*.71,eh*.727,.059,-side*.35)
  ears.push({ear,side})
  const eye=joint(head,side*w*.50,.034,.406)
  shape(eye,ink,0,0,0,.089,.11,.066,0,0,undefined,gloss)
  shape(eye,'#945638',0,-.041,.043,.057,.048,.023,0,0,undefined,gloss)
  shape(eye,'#fffefa',-.027,.037,.061,.029)
  shape(eye,'#fff7e8',.025,-.027,.069,.014)
  eyes.push(eye)
  shape(head,cat?ivory:dark,side*w*.514,.18,.367,.088,.022,.035,side*.22)
  if(cat){
   shape(head,ivory,side*.117,-.146,.43,.177,.134,.132)
   for(let i=0;i<3;i++)shape(head,cocoa,side*(.12+.044*i),-.136-.023*(i%2),.56-.012*i,.012)
  }
  if(tiger||zebra){
   for(let i=0;i<3;i++)shape(head,ink,side*(.10*i+.02),h-.093-i*.021,.216,.039,.040,.176,0,.68)
   for(let i=0;i<2;i++)shape(head,ink,side*w*.837,-.064-i*.104,.215,.073,.035,.163,side*.32).rotation.y=-side*.73
  }
 }
 const jaw=joint(head,0,-.234,.381)
 if(cat){
  shape(jaw,ivory,0,-.015,.031,.148,.081,.151)
  shape(head,'#4b2730',0,-.083,.55,.092,.066,.051)
 }else if(elephant){
  let link=head
  for(let i=0;i<6;i++){
   link=joint(link,0,i?-.129:-.031,i?0:.481)
   trunk.push(link)
   const radius=.137-i*.011
   shape(link,coat,0,-.075,0,radius,.141,radius)
  }
  for(const side of sides){
   shape(link,dark,side*.04,-.184,0,.026,.034,.033)
   shape(head,ivory,side*.207,-.296,.44,.067,.176,.074,0,2.54,tip)
  }
 }else{
  const muzzle=joint(head,0,-.16,.376)
  shape(muzzle,zebra?'#575166':light,0,0,.055,zebra?.281:.391,.218,.257)
  shape(jaw,zebra?ink:dark,0,-.052,.024,.24,.13,.182)
  for(const side of sides)shape(muzzle,ink,side*.127,.017,.285,.038,.047,.028)
  if(rhino){
   shape(head,ivory,0,.141,.593,.103,.245,.111,0,.22,tip)
   shape(head,'#e2c7a7',0,.24,.413,.063,.123,.064,0,.19,tip)
  }
 }
 if(rare)for(let i=-1;i<=1;i++)shape(head,'#ffc84c',i*.13,h+.076,0,.09,.157,.09,0,0,tip)
 root.userData.height=faceY+(elephant?.78:zebra?.72:lion?.75:.65)
 const upload=finish(head,elephant?.36:.205,cat?.562:.69)
 /// <summary>Alternate diagonal steps and let ears, tail and trunk follow each head turn.</summary>
 root.userData.pose=(t,attention=0,stride=0,quiet=false,bite=0)=>{
  const phase=t*(heavy?7:10),step=sin(phase)*stride
  const idle=quiet?0:(1-attention)*(1-stride)
  const bow=Math.max(0,cos(t*.92))**6*idle
  rig.position.y=.018*sin(t*3)+.074*Math.abs(step)
  torso.rotation.z=.046*step
  head.rotation.set(.41*bow+.042*sin(t*3)-attention*.09,.26*idle*sin(t*1.64),.072*sin(t*1.31))
  head.position.y=faceY-bow*.29
  jaw.rotation.x=.36*bite+.094*bow*sin(t*13)
  for(const {upper,phase} of legs)upper.rotation.x=phase*step*.59
  for(const {ear,side} of ears)ear.rotation.y=side*(.2+.22*sin(t*4.21)+.15*attention)
  for(const eye of eyes)eye.scale.y=1-.94*Math.max(0,cos(1.47*t))**165
  tail.rotation.z=.57*sin(t*3.34)
  trunk.forEach((link,i)=>{
   link.rotation.z=.134*sin(t*2.21-i*.45)
   link.rotation.x=i<3?-.072:-.37-.21*attention-.11*sin(t*3)-bite*.23
  })
  upload(bite)
  return quiet?'':step>.76?(cat?'step':'hoof'):bow>.87?(cat?'sniff':'grass'):''
 }
 root.userData.pose(0,1)
 return root
}
