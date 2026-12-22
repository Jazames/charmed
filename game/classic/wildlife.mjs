import * as T from '../vendor/three.module.js'
import {safari} from './safari.mjs'
import {sculpt} from './sculpt.mjs'
import {animate,behavior} from './behavior.mjs'
import {creature,enamel,irisSurface} from './creatures.mjs'

const cream='#fff1d4',ink='#211b2a',nose='#3e2631',peach='#f39784',amber='#ffb643',snow='#fffdfa'
const sides=[-1,1]
const round=new T.SphereGeometry(1,22,16),detail=new T.SphereGeometry(1,11,8),tip=new T.CylinderGeometry(.018,1,2,10)
const coat=new T.MeshStandardMaterial({roughness:.76})
// Bake the warm tips and cool undersides into vertex light. No fur textures or extra passes.
coat.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
  #include <color_vertex>
  float side=smoothstep(-.88,.85,normal.y);
  float fringe=pow(abs(normal.x),3.)*max(0.,normal.z);
  vColor.rgb*=mix(vec3(.67,.59,.68),vec3(1.14,1.10,1.06),side)+.19*fringe;
 `)
}
const hide=coat.clone()
hide.vertexColors=true
/// <summary>Break up the flat coat with fine directional strands that soften into the base color at a distance.</summary>
hide.onBeforeCompile=shader=>{
 coat.onBeforeCompile(shader)
 shader.vertexShader='varying vec3 coatPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoatPoint=position;')
 shader.fragmentShader='varying vec3 coatPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 p=coatPoint;
  float stripe=dot(p,vec3(1.0,.14,.77))+.033*sin(p.y*9.+p.z*4.);
  float fine=sin(331.*stripe+5.*sin(p.y*17.+stripe*33.))*sin(42.*p.y+38.*p.z);
  float detail=1.-smoothstep(.004,.021,fwidth(stripe));
  diffuseColor.rgb*=1.+detail*(.076*fine+.039*sin(142.*stripe+3.*sin(p.z*34.)));
 `)
}
const gloss=new T.MeshStandardMaterial({roughness:.21})
/// <summary>Place an independently movable joint in the local skeleton.</summary>
function joint(parent,x=0,y=0,z=0){
 const node=new T.Object3D()
 parent.add(node);node.position.set(x,y,z)
 return node
}
/// <summary>Batch the articulated shapes into a few draw calls per animal.</summary>
function skeleton(parent){
 const root=joint(parent),rig=new T.Object3D(),parts=new Map()
 /// <summary>Register a colored shape on a bone without adding a separate draw call.</summary>
 function shape(parent,color,x,y,z,w,h=w,d=w,roll=0,pitch=0,geometry=Math.max(w,h,d)>.27?round:detail,material=coat){
  const node=joint(parent,x,y,z)
  node.scale.set(w,h,d);node.rotation.set(pitch,0,roll)
  const key=geometry.id+':'+material.id
  if(!parts.has(key))parts.set(key,{geometry,material,nodes:[]})
  parts.get(key).nodes.push([node,new T.Color(color)])
  return node
 }
 /// <summary>Allocate the shared geometry batches and return their pose uploader.</summary>
 function finish(head,drop,reach){
  // Blend contiguous coat patches on a single bone. Keep eyes, moving parts, claws and whiskers independent.
  const groups=new Map()
  for(const piece of parts.values()){
   if(piece.material!==coat||![round,detail].includes(piece.geometry))continue
   for(const entry of piece.nodes){
    const [node]=entry,{x,y,z}=node.scale
    if(node.userData.flex||(node.parent===head&&node.position.z>.43)||Math.min(x,y,z)<.052||Math.max(x,y,z)<.097)continue
    if(!groups.has(node.parent))groups.set(node.parent,[])
    groups.get(node.parent).push(entry)
   }
  }
  const baked=new Set()
  for(const [bone,list] of groups){
   if(list.length<2)continue
   const geo=sculpt(list)
   shape(bone,'#ffffff',0,0,0,1,1,1,0,0,geo,hide)
   for(const entry of list)baked.add(entry)
  }
  const mouth=new T.Vector3()
  root.userData.mouth=mouth
  for(const [key,part] of parts){
   part.nodes=part.nodes.filter(entry=>!baked.has(entry))
   if(!part.nodes.length){parts.delete(key);continue}
   let mesh=new T.InstancedMesh(part.geometry,part.material,part.nodes.length)
   mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.7)
   part.nodes.forEach(([,color],i)=>mesh.setColorAt(i,color))
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   root.add(mesh);part.mesh=mesh
  }
  return (bite=0)=>{
   head.rotation.x+=.22*bite
   rig.updateMatrixWorld()
   mouth.set(0,-drop,reach).applyMatrix4(head.matrixWorld)
   for(let {nodes,mesh} of parts.values()){
    for(let i=0;i<nodes.length;i++)mesh.setMatrixAt(i,nodes[i][0].matrixWorld)
    mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
 return {root,rig,shape,finish}
}
/// <summary>Build each species in a neutral stance with separate joints for expressive movement.</summary>
function build(parent,a,rare){
 if(a.id===46||a.id===48||a.id===49)return littleFriend(parent,a,rare)
 if(a.id>=40&&a.id<=44)return safari(parent,a,rare,skeleton,joint,tip,gloss)
 if([8,14,17,23,26,28,29].includes(a.id))return creature(parent,a,rare,skeleton,joint)
 const {root,rig,shape,finish}=skeleton(parent)
 const id=a.id,c=rare?'#f5a4c4':a.tint,is=(...list)=>list.includes(id)
 const light=new T.Color(c).lerp(new T.Color(cream),.31),dark=new T.Color(c).multiplyScalar(.52)
 const bird=is(1,2,9,12,13,20,26,27,28,31),duck=is(9,31),parrot=is(12,27),wader=is(26,28)
 const frog=is(8,29),shell=is(19,24),reptile=is(18,30),crab=id===25,flat=frog||shell||reptile||crab
 const hooves=is(5,6,7,16,32,36,39),pony=is(36,39),bunny=is(4,38),small=is(0,3),paws=is(0,3,10,11,15,34)
 const canine=is(14,17,23,37),bear=is(21,34,47),cat=id===35,seal=id===22
 const tall=is(16,26,28,32,36,39),quad=hooves||canine||cat||is(21,45,47)
 const bodyY=id===45?.515:flat?.39:hooves?.88:id===26?.93:quad?.66:seal?.39:.59
 const headY=id===45?.765:flat?.56:seal?.81:id===26?1.98:tall?1.67:hooves?1.23:quad?1.02:1.19
 const headZ=crab?0:flat?.54:hooves?.696:quad?.56:bird?.22:.29
 const headSize=hooves?.8:wader?.66:bird?.75:flat?.83:.926
 const body=joint(rig),chest=joint(body,0,bodyY,-.09),neck=joint(body,0,bodyY+.08,headZ*.58)
 const head=joint(neck,0,headY-bodyY-.08,headZ*.42);head.scale.setScalar(headSize)
 const tail=joint(body,0,bodyY-.01,quad?-.72:-.53)
 const eyes=[],ears=[],feet=[],wings=[],arms=[],claws=[]
 const hands=joint(body,0,.605,.546),jaw=joint(head,0,-.211,.43)
 const r={id,action:behavior[id],rig,body,chest,neck,head,tail,hands,jaw,eyes,ears,feet,wings,arms,claws,bodyY,headY,headZ,headSize,quad,bird,hooves,frog,bunny,small,flat}
 const depth=id===20?.39:hooves?.91:quad||reptile||seal?.776:small?.426:.593
 const width=crab?.68:bear||id===5?.582:small?.385:.46
 const height=id===20?.647:flat?.303:seal?.349:small?.518:.487
 shape(chest,c,0,0,0,width*.96,height,depth)
 if(!flat&&!seal){
  if(quad){
   shape(chest,c,0,.054,.36*depth,width*.89,height*1.08,depth*.63)
   shape(chest,c,0,-.02,-.56*depth,width*.91,height*.92,depth*.519)
  }else{
   shape(chest,c,0,.282,.092,width*.756,height*.86,depth*.692)
   shape(chest,c,0,-.129,-.064,width*1.035,height*.776,depth*.928)
  }
 }
 if(!flat&&!hooves)shape(chest,is(2,13)?light:cream,0,-.046,depth*.536,width*.79,height*.843,depth*.535)
 if(tall||hooves){
  shape(neck,c,0,(headY-bodyY)*.43,.061,wader?.123:.274,(headY-bodyY)*.68+.092,wader?.14:.274,0,.26)
 }
 if(!crab){
  shape(head,id===45?cream:c,0,.036,-.036,.519,flat?.389:.47,.497)
  shape(head,id===45?cream:c,0,-.081,.124,.49,flat?.316:.35,.388)
  if(hooves)shape(head,c,0,-.06,.296,.292,.252,.316)
  if(id===20)for(let s of sides)shape(head,cream,.185*s,-.044,.327,.26,.312,.157,s*.31)
  if(id===37)shape(head,'#814225',-.259,.059,.328,.246,.281,.162,-.33)
  if(is(14,17,23))for(let s of sides)shape(head,cream,.237*s,-.181,.322,.275,.112,.17,s*.211)
  if(id===38)for(let j=0;j<5;j++)shape(head,amber,Math.sin(j*1.257)*.057,.288+Math.cos(j*1.257)*.057,.421,.034,.061,.026,-j*1.257)
  if(id===35)for(let j=-1;j<=1;j++)shape(head,'#c56534',j*.115,.347,.332,.037,.112,.047,-j*.31,-.76)
  if(id===6)for(let j=-3;j<=3;j++)shape(head,'#fff8ec',.114*j,.459-j*j*.015,.151,.137,.147,.159)
  if(id===7)shape(head,'#41353e',.285,.264,.251,.235,.202,.135)
  if(id===29)for(let s of sides)shape(head,'#ffd571',s*.502,.037,.083,.041,.068,.226)
  if(!bird&&!frog&&!shell&&!reptile){
   shape(head,hooves?light:cream,0,-.163,.433,hooves?.306:.243,.172,hooves?.291:.164)
   shape(head,nose,0,-.099,hooves?.698:.592,hooves?.108:.075,.054,.055,0,0,detail,gloss)
   for(let s of sides){
    shape(head,hooves?dark:cream,s*.105,-.17,.471,.122,.091,.108)
    if(hooves)shape(head,nose,.118*s,-.158,.723,.033,.044,.016)
    if(cat||is(10,21,22,11,4,38,47))for(let k=-1;k<=1;k++)shape(head,'#b48c6f',s*.299,-.17+k*.048,.573,.157,.006,.006,s*k*.132)
   }
   shape(jaw,hooves?dark:cream,0,-.077,hooves?.136:.047,hooves?.229:.134,.078,hooves?.174:.092)
   if(is(0,3,11,4,38))for(let s of sides)shape(jaw,snow,.037*s,-.058,.129,.034,.051,.026)
   if(id===37)r.tongue=shape(jaw,peach,0,-.11,.097,.074,.101,.046)
  }
 }
 if(!flat&&!bird&&!hooves){
  for(const s of sides)shape(head,'#61353a',s*.046,-.232,.59,.052,.009,.011,s*.31)
 }
 for(let s of sides){
  if(frog||crab)shape(head,c,s*.298,.286,.298,.214,.216,.179)
  if(id===45){
   shape(head,ink,s*.245,.098,.354,.144,.339,.138,-s*.255,-.25)
   shape(head,ink,s*.313,.324,.046,.118,.144,.316,-s*.25,-.19)
  }
  if(is(13,15,34))shape(head,id===13?cream:ink,s*.238,.055,.396,.239,.244,.101,-s*.312)
  if(parrot)shape(head,cream,s*.246,.006,.387,.207,.198,.101)
  let eye=joint(head,s*(frog||crab?.318:.233),frog||crab?.302:.058,frog||crab?.44:is(13,15,34,12,27,20,37,45)?.47:.446)
  eye.rotation.y=s*.354;eyes.push(eye)
  let iris=is(35,23,38,39)?'#408497':is(2,13,14,17)?'#d9912e':'#69402e'
  shape(eye,'#ffffff',0,0,.024,.103,.119,.069,0,0,irisSurface(iris),enamel)
  shape(eye,snow,-.03,.049,.086,.021,.025,.011)
  shape(eye,cream,.033,-.033,.084,.011)
  if(!flat&&!is(34,15,13,20))shape(head,hooves?dark:light,.212*s,.226,.411,.077,.018,.019,-.22*s)
  if(!flat&&!bird&&!hooves){
   for(let j=0;j<3;j++){
    shape(head,dark,s*(.117+.035*j),-.148-(j%2)*.045,.59-.008*j,.009)
    shape(head,nose,s*(.017+j*.031),-.209+.014*Math.abs(j-1),.605-.003*j,.022,.008,.006,s*(j-1)*.38)
   }
   if(small||bunny||cat||bear||id===37)for(let j=0;j<3;j++){
    shape(head,j===2?light:c,s*(.449-.024*j),-.103-.068*j,.196,.109,.123,.105,-s*(1.13-.25*j),-.25)
   }
  }
  if(!flat&&!bird&&!hooves)shape(head,light,.364*s,-.109,.36,.09,.038,.047,s*.19)
  if(!flat&&!bird&&!seal){
   const pointed=cat||is(14,17,23,36,39,32,13)
   let ear=joint(head,s*.346,.347,-.032);ears.push(ear)
   if(id===37){
    shape(ear,'#7d462b',s*.128,-.316,-.044,.176,.416,.208,s*.11)
   }else{
   let ew=id===17?.285:hooves?.134:.163,eh=bunny?.46:id===17?.394:pointed?.25:.169
   let y=bunny?.342:pointed?.157:.08
   shape(ear,is(34,15,5,45)?ink:c,0,y,0,ew,eh,.125,0,0,pointed?tip:round)
   if(bunny)shape(ear,c,0,.185,-.011,.114,.327,.13)
   if(small)for(let j=0;j<3;j++)shape(ear,j===1?light:c,s*(.015+j*.044),.208,.01,.041,.085-j*.014,.041,-s*.23,0,tip)
   shape(ear,hooves?dark:peach,0,y-.01,.093,ew*.57,eh*.72,.054,0,0,pointed?tip:detail)
   }
  }
  if(bird){
   let w=joint(body,s*.374,bodyY+.129,-.092);wings.push(w)
   if(id===20){
    shape(w,c,s*.046,-.159,0,.108,.367,.146,s*.27)
   }else{
   let palette=id===12?['#ec4937','#ffbc29','#3ca574','#3683ce']:id===27?['#f4bf26','#44b9ae','#2467cd','#273f89']:id===1?['#798eae','#35496e','#9cadcf','#44567d']:[c,light,c,dark]
   shape(w,palette[0],s*.071,-.104,-.03,.157,.278,.421,0,-.26)
   for(let j=0;j<5;j++){
    const tint=palette[Math.min(j,3)]
    shape(w,tint,s*.145,-.041-j*.058,-.153-j*.081,.069,.091,.34,0,-.36)
    shape(w,j%2?palette[0]:palette[1],s*.202,-.034-j*.055,.015-j*.079,.044,.059,.185,0,-.44)
    shape(w,j%2?light:tint,s*.222,-.032-j*.04,.092-j*.055,.031,.047,.117,0,-.56)
   }
   }
  }
  if(crab){
   let claw=joint(body,s*.526,.391,.162);claws.push(claw)
   shape(claw,c,s*.197,.13,0,.091,.29,.087,-s*.91)
   shape(claw,c,s*.438,.265,0,.211,.176,.151)
   shape(claw,c,s*.534,.382,0,.087,.174,.088,-s*.31)
   shape(claw,light,s*.353,.375,0,.084,.145,.078,s*.33)
  }
  if(frog)shape(body,c,s*.391,.298,-.171,.186,.271,.306,s*.413)
  if(seal){
   let flipper=joint(body,s*.307,.197,.111);wings.push(flipper)
   shape(flipper,c,s*.145,-.017,.056,.163,.085,.384,0,.15).rotation.y=s*.7
  }
  if(!seal){
   let count=crab?3:bird||paws||bunny?1:2
   for(let j=0;j<count;j++){
    let z=crab?(j-1)*.245:count===1?-.052:j?depth*.59:-depth*.664
    let leg=joint(body,s*(crab?.548:width*.62),bodyY-.07,z)
    let dy=bodyY-.07
    feet.push({leg,s,j})
    if(crab){
     shape(leg,dark,s*.126,-dy*.48,0,.047,.232,.048,s*.72)
     shape(leg,c,s*.27,-dy*.78,0,.036,.093,.054)
    }else if(bird){
     shape(leg,id===26?peach:amber,0,-dy*.54,0,.041,dy*.46,.04)
     for(let k=-1;k<=1;k++)shape(leg,id===2?ink:amber,k*.056,-dy+.051,.095,.043,.045,.158).rotation.y=k*.32
    }else{
     let legColor=is(34,15,45)?ink:c
     const bend=(j?-.064:.076)*dy
     shape(leg,legColor,0,-dy*.239,bend*.47,hooves?.143:.141,dy*.418,.157)
     shape(leg,legColor,0,-dy*.589,bend,hooves?.083:.091,dy*.344,.098,0,j?-.097:.12)
     if((small||bunny)&&!j)shape(leg,c,.045*s,-.159,-.074,.201,.247,.24)
     shape(leg,hooves?nose:bunny||cat||canine?cream:legColor,0,-dy+.094,.061,.139,.104,bunny?.292:.179)
     if(!flat&&!hooves)for(let k=-1;k<=1;k++)shape(leg,small||bunny?cream:light,k*.069,-dy+.071,(bunny?.299:.205)-.02*Math.abs(k),.046,.047,.059)
     if(flat&&!shell)for(let k=-1;k<=1;k++)shape(leg,light,k*.076,-dy+.044,.214,.044,.039,.099)
    }
   }
  }
  if(paws||bunny){
   let arm=joint(hands,s*.174,0,0);arms.push(arm)
   shape(arm,id===34?ink:c,s*.14,.009,-.214,.104,.114,.211).rotation.y=-s*.5
   shape(arm,id===34?ink:c,s*.067,-.027,-.097,.072,.085,.172).rotation.y=-s*.69
   shape(arm,id===34?ink:light,0,0,.018,.093,.101,.097)
   for(let j=-1;j<=1;j++)shape(arm,id===34?dark:cream,s*.01+j*.039,.008,.094,.021,.035,.032)
  }
 }
 if(bird){
  let bill=duck||wader||id===2
  if(id===2)for(let j=0;j<3;j++)shape(head,c,j*.054,.503,-.09,.058,.055,.175,0,.36)
  if(id===26)shape(head,ink,0,-.241,.759,.094,.173,.108,0,-.24)
  if(id===20)shape(body,cream,0,.633,.156,.367,.491,.183)
  let color=id===2||parrot?ink:id===26?peach:amber
  shape(head,color,0,-.105,.511,bill?.187:.145,bill?.071:.115,bill?.263:.177,0,.12)
  shape(jaw,id===2?ink:'#d4762b',0,.009,.107,bill?.173:.127,.048,bill?.219:.127)
  if(parrot||id===26)shape(head,ink,0,-.151,bill?.718:.626,.088,.103,.085,0,.46,tip)
  for(let j=-2;j<=2;j++)shape(tail,id===12?'#2565a5':dark,j*.07,.014,-.245,.063,.077,parrot?.542:.324,0,.25).rotation.y=-j*.1
  if(id===1)for(let i=0;i<3;i++)shape(chest,['#416578','#388988','#625395'][i],0,.267+i*.048,.29,.36,.128,.293)
  if(id===1||id===2)for(let j=-5;j<=5;j++){
   const a=j*.25
   const plumage=id===1?['#429891','#3c7182','#65518c']:['#423957','#33476d','#433c6a']
   shape(chest,plumage[(j+6)%3],.317*Math.sin(a),.193+.089*(1-Math.cos(a)),.238+.291*Math.cos(a),.061,.136,.075,-a*.36,-.4)
  }
  if(parrot)for(let j=-2;j<=2;j++)shape(head,j%2?amber:c,j*.079,.45,.024,.063,.134,.212,-j*.21,.72)
  if(id===13)for(let s of sides)shape(head,c,.36*s,.397,0,.138,.228,.131,-s*.5,0,tip)
  if(duck)shape(body,snow,0,.858,.181,.359,.063,.274)
 }
 const prop=r.prop=joint(hands)
 if(small){
  for(let i=0;i<14;i++){
   let u=i/13,size=.121+.219*Math.sin(u*3.01)
   let x=.475*Math.sin(u*1.78),y=-.265+1.447*u,z=-.451*Math.sin(u*3.01)
   shape(tail,c,x,y,z,size,size*1.21,size)
   shape(tail,light,x+size*.627,y,z-.092,size*.404,size*.87,size*.807)
  }
  for(let j=0;j<12;j++){
   const u=j/12,fluff=.124+.211*Math.sin(u*3.01)
   const x=.475*Math.sin(u*1.78),y=-.265+1.447*u,z=-.451*Math.sin(u*3.01)
   shape(tail,j%3===2?light:c,x+fluff*.87,y+.08,z-.089,.074,.178,.112,-.53,0,tip)
   shape(tail,j%3===1?dark:c,x+.121,y+.06,z-fluff*.83,.112,.168,.082,-.42,-.45,tip)
   shape(prop,'#9e5827',.156*Math.cos(j*.524),.076,.061+.154*Math.sin(j*.524),.028,.033,.028)
  }
  if(id===3)for(let i=-1;i<=1;i++)shape(head,dark,i*.114,.392,.292,.04,.094,.068)
  shape(prop,'#bd7135',0,-.019,.064,.147,.174,.141)
  shape(prop,'#67341d',0,.089,.061,.173,.092,.168)
  shape(prop,'#5a3b2f',.026,.177,.061,.017,.049,.017,-.5)
  shape(prop,'#74ac43',-.056,.161,.063,.078,.031,.051,-.51)
 }else if(id===10)shape(prop,'#778495',0,.016,.077,.151,.108,.103)
 else if(id===11||id===34){
  shape(prop,id===34?'#86ad3c':'#754329',0,.042,.133,.052,.504,.049,-1.195)
  for(let i=0;i<3;i++)shape(prop,'#5c9e42',-.354+.072*i,-.07-i*.078,.128,.144,.036,.044,i*.49)
 }else if(id===15)shape(prop,'#cf374d',0,0,.034,.093,.114,.09)
 if(id===11)shape(tail,dark,0,-.247,-.352,.265,.081,.564,0,-.32)
 if(bunny||id===32)shape(tail,snow,0,.032,-.136,.194)
 if(canine||cat||id===15||pony||reptile||id===7){
  for(let i=0;i<=8;i++){
   let u=i/8,fluff=cat||id===7?.075:reptile?.201*(1-u)+.05:.108+.081*Math.sin(u*3.14)
   let color=id===15?i%3?dark:light:pony?id===39?['#ffacd0','#bb93ea','#93d3fb'][i%3]:dark:i>6&&!reptile?cream:c
   shape(tail,color,u*.267,cat?.789*u:pony||id===7?-.52*u:reptile?-.158*u:.22*u,-u*(reptile?1.15:.76),fluff,fluff*1.26,fluff*1.36)
  }
 }
 if(id===5||id===7){
  if(id===5)for(let j=-2;j<=2;j++)shape(head,dark,j*.139,-.372,.169,.126,.248,.129,-j*.128,Math.PI,tip)
  for(let s of sides)shape(head,cream,s*.48,.416,.054,.108,.278,.096,-s*.84,0,tip)
  if(id===5){
   for(let j=-3;j<=3;j++){
    const x=j*.113
    shape(head,j%2?dark:c,x,.401-j*j*.011,.276,.122,.157,.122,j*.11)
    shape(head,c,x,.324-j*j*.011,.334,.087,.143,.079,Math.PI+.37,0,tip)
   }
   shape(chest,dark,0,.26,.228,.629,.578,.578)
   for(let j=0;j<12;j++)shape(head,dark,.474*Math.cos(j*.524),.405*Math.sin(j*.524),.152,.132,.158,.14)
  }else for(let s of sides)for(let j=0;j<3;j++)shape(chest,ink,s*.417,(j-1)*.13,.166-j*.233,.08,.139,.183)
 }
 if(id===6)for(let j=0;j<22;j++){
  let a=j*2.4
  shape(chest,snow,.39*Math.cos(a),.23+.139*Math.sin(j*4),.63*Math.sin(a),.174,.196,.202)
 }
 if(id===16)shape(chest,c,0,.446,-.172,.334,.402,.369)
 if(id===32)for(let s of sides){
  shape(head,dark,s*.451,.589,.024,.05,.338,.055,-s*.38)
  shape(head,dark,s*.326,.642,.033,.043,.172,.052,s*.246)
  for(let j=0;j<4;j++)shape(chest,cream,s*.413,.188+.094*Math.sin(j),-.44+j*.198,.043,.048,.059)
 }
 if(pony){
  const mane=id===39?['#ff96bb','#b985e7','#71c5fe']:['#71372a','#492839','#94412a']
  for(let i=0;i<6;i++){
   const x=i*.077-.17
   shape(head,mane[i%3],x,.415,.22,.076,.204,.137,-.68,-.56)
   shape(neck,mane[(i+1)%3],-.263,.768-i*.106,-.012,.119,.189,.125,.26,-.45)
  }
  shape(head,cream,0,.139,.488,.061,.153,.041,0,-.168)
  for(let s of sides)shape(head,c,.313*s,.392,-.02,.124,.255,.098,-s*.33,0,tip)
  if(id===39)shape(head,amber,0,.626,.194,.107,.381,.103,0,.19,tip)
  for(let i=0;i<8;i++)shape(neck,id===39?['#f89ad6','#86bfe7','#b28cec'][i%3]:'#633428',-.107,.84-i*.111,-.094,.164,.165,.14)
 }
 if(id===33)for(let j=0;j<16;j++){
  let a=j*.393
  shape(head,dark,.459*Math.cos(a),.413*Math.sin(a),-.106,.121,.209,.117,a-1.571,-.34,tip)
 }
 if(id===33)for(let j=0;j<48;j++){
  let a=j*2.4,b=.081*j
  shape(chest,j%2?dark:c,.438*Math.cos(a),.367*Math.sin(b),-.452*Math.sin(a)-.18,.085,.216,.092,-Math.cos(a),-.76,tip)
 }
 if(frog){
  r.throat=shape(head,cream,0,-.246,.194,.353,.177,.264)
  shape(head,ink,0,-.112,.49,.159,.018,.019)
 }
 if(shell||id===18||crab){
  const face=crab?chest:head,z=crab?.578:.498
  shape(face,crab?light:cream,0,-.172,z-.102,.348,.16,.167)
  for(let s of sides){
   shape(face,peach,.32*s,-.111,z-.091,.087,.038,.045,s*.25)
   if(!crab)shape(head,dark,.051*s,-.073,.531,.012,.019,.016)
   if(id===18)for(let j=0;j<4;j++)shape(head,amber,s*(.082+j*.097),.405-.039*j,.268-.006*j,.044,.032,.05)
  }
  for(let j=-5;j<=5;j++){
   const k=j/5
   shape(face,'#622d2e',.213*k,-.165+.037*k*k,z+.066-.032*k*k,.026,.012,.011,k*.26)
  }
 }
 if(shell){
  shape(chest,'#32664c',0,.14,-.057,.611,.488,.632)
  shape(chest,'#c6b96a',0,.022,-.057,.621,.118,.658)
  for(let j=0;j<7;j++)shape(chest,j%2?'#7d9c46':'#567a3c',Math.cos(j)*.382,.424,Math.sin(j)*.372-.04,.196,.127,.202)
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   shape(chest,j%2?'#a8bd5c':'#dbb861',Math.cos(a)*.531,.108,.543*Math.sin(a)-.055,.085,.09,.085)
  }
  shape(chest,'#88a656',0,.562,-.053,.222,.096,.216)
 }
 if(reptile){
  if(id===18)r.tongue=shape(jaw,peach,0,.034,.241,.035,.021,.275)
  else{
   for(let s of sides){
    shape(head,c,s*.127,.037,.818,.076,.064,.071)
    shape(head,dark,s*.129,.075,.851,.034,.021,.029)
    for(let j=0;j<3;j++)shape(head,cream,s*(.134+j*.049),-.193,.851-j*.068,.042,.066,.046,0,Math.PI,tip)
   }
   shape(head,c,0,-.079,.484,.309,.139,.48)
   shape(jaw,cream,0,-.035,.183,.288,.074,.353)
   for(let j=0;j<7;j++)shape(chest,dark,0,.311,j*.184-.724,.102,.107,.092,0,-.415,tip)
  }
 }
 if(seal)for(let s of sides)shape(tail,c,s*.137,-.094,-.369,.125,.076,.309).rotation.y=-s*.499
 if(rare)for(let i=-1;i<=1;i++)shape(head,amber,i*.134,.584,.103,.094,.152,.094,0,0,tip)
 const upload=finish(head,crab?.08:.21,crab?.46:id===30?.93:hooves||bird?.71:.563)
 root.userData.height=headY+headSize*(bunny?1.185:id===39?1.05:small?.914:.732)
 /// <summary>Layer a jaw bite or alternating digging strokes over the base motion.</summary>
 root.userData.pose=(t,attention=0,stride=0,quiet=false,bite=0,dig=0)=>{
  r.ridePhase=root.userData.ridePhase
  let cue=animate(r,t,attention,stride,quiet)
  if(dig&&id===45)for(const {leg,s,j} of feet){
   if(!j)continue
   leg.rotation.x-=dig*(.49+.93*s*Math.sin(16*t))
   leg.position.y+=dig*(.08+.094*s*Math.cos(16*t))
  }
  jaw.rotation.x+=.29*bite
  upload(bite)
  return quiet?'':cue
 }
 root.userData.pose(0,1)
 return root
}

/// <summary>Give the three low-slung newcomers rounded silhouettes, glassy eyes and the original pink rare coat.</summary>
function littleFriend(parent,a,rare){
 const {root,rig,shape,finish}=skeleton(parent)
 const {sin,cos,max,abs,PI}=Math
 const snake=a.id===46,platypus=a.id===48
 const coat=rare?'#f5a4c4':snake?'#ff9448':platypus?'#a36745':'#8fcb41'
 const trim=rare?'#c15797':snake?'#bf492c':platypus?'#554454':'#299a83'
 const body=joint(rig,0,platypus?.43:.48,0)
 const head=joint(rig,0,snake?.89:platypus?.683:.756,snake?.483:.458)
 const eyes=[],feet=[],links=[]
 const jaw=joint(head,0,-.175,.395),tail=joint(body,0,0,-.505)
 shape(head,coat,0,0,0,.495,.425,.475)
 shape(head,cream,0,-.161,.16,.426,.266,.368)
 for(const side of sides){
  const socket=joint(head,side*(a.id===49?.319:.235),.068,.353)
  socket.rotation.y=side*.435
  if(a.id===49)shape(socket,coat,0,0,-.027,.201,.211,.172)
  const eye=joint(socket,0,0,a.id===49?.12:.043)
  shape(eye,snow,0,0,0,.123,.141,.088,0,0,irisSurface(platypus?'#5c3921':'#297470'),enamel)
  shape(eye,snow,-.034,.044,.08,.025)
  shape(eye,snow,.032,-.023,.086,.011)
  shape(head,peach,side*.329,-.098,.385,.09,.043,.034,side*.19)
  eyes.push({socket,eye,side})
 }
 if(platypus){
  shape(head,trim,0,-.105,.49,.332,.105,.322)
  shape(jaw,'#907173',0,-.011,.1,.29,.065,.273)
  for(const side of sides)shape(head,ink,.074*side,-.031,.68,.023,.015,.036)
  shape(tail,coat,0,-.138,-.386,.333,.123,.565,0,-.29)
  for(let i=-1;i<=1;i++)shape(tail,trim,i*.12,-.045,-.45,.018,.026,.31,0,-.29)
 }else{
  for(let i=-4;i<=4;i++)shape(jaw,ink,i*.054,.028+.004*i*i,.137-.003*i*i,.036,.016,.017,i*.153)
  for(const side of sides)shape(head,trim,side*.075,-.051,.486,.018,.022,.017)
 }
 const tongue=joint(jaw,0,.006,.116)
 if(snake){
  // Keep each segment on its own pivot so the entire tail can wind from side to side.
  for(let i=0;i<25;i++){
   const u=i/24,r=.216-.159*u**3,node=joint(rig)
   shape(node,i%5<2?trim:coat,0,0,0,r,r,r*1.27)
   shape(node,cream,0,-r*.446,.012,r*.84,r*.534,r*1.2)
   links.push({node,u,r})
  }
  shape(tongue,'#dd4262',0,0,.119,.03,.023,.147)
  for(const side of sides)shape(tongue,'#dd4262',side*.04,0,.297,.015,.014,.087).rotation.y=side*.493
 }else{
  shape(body,coat,0,0,-.053,.455,.417,.684)
  shape(body,cream,0,-.112,.066,.422,.334,.541)
  for(const side of sides)for(const end of sides){
   const leg=joint(body,side*.333,-.052,end*.293)
   const dy=body.position.y-.132
   shape(leg,coat,.056*side,-dy*.44,0,.145,dy*.65,.152)
   shape(leg,platypus?trim:coat,.118*side,-dy,.064,.163,.082,.192)
   for(const toe of [-1,0,1])shape(leg,platypus?trim:cream,.122*side+.091*toe,-dy-.016,.191-abs(toe)*.03,.061,.054,.104)
   feet.push({leg,side,end})
  }
  if(!platypus){
   for(let i=0;i<26;i++){
    const angle=.53+i*.34,r=.451-i*.015
    shape(tail,i%6<3?trim:coat,0,.094-r*sin(angle),-.525+r*cos(angle),.117-.0027*i)
   }
   for(const side of sides)for(let i=0;i<3;i++)shape(body,trim,side*(.418-.033*(i-1)**2),.134,i*.224-.151,.043,.168,.063,0,-.27)
   for(let i=0;i<5;i++)shape(head,trim,0,.431-.023*i*i,.047-.115*i,.09,.137,.113,0,-.36,tip)
   shape(tongue,peach,0,0,.266,.039,.031,.285)
   shape(tongue,'#eb5273',0,0,.553,.061,.052,.081)
  }
 }
 if(rare)for(const i of [-1,0,1])shape(head,amber,i*.124,.519,.123,.078,.155,.085,0,0,tip)
 const upload=finish(head,.153,platypus?.79:.532)
 const y=head.position.y
 root.userData.height=y+(a.id===49?.58:.445)
 /// <summary>Animate a winding tail, a waddling step or searching eyes while following the feeding point.</summary>
 root.userData.pose=(t,attention=0,stride=0,quiet=false,bite=0)=>{
  const step=stride*sin(9*t),idle=quiet?0:1-attention
  head.position.y=y+sin(t*2.7)*.029+.043*abs(step)-.085*bite
  head.rotation.set(-.084*attention+.122*sin(3*t)*idle,sin(t*2.2)*.25*idle,.068*cos(t*2.3))
  body.rotation.y=.093*step
  tail.rotation.y=.162*sin(t*3)+.14*step
  for(const {leg,side,end} of feet)leg.rotation.x=side*end*step*.43
  for(const {node,u,r} of links){
   const neck=max(0,1-u*3.52)
   node.position.set(sin(u*11-1.98*t)*(.28+.144*stride)*(1-neck),r+neck*(head.position.y-.312),.394-u*1.893)
  }
  for(const {eye,socket,side} of eyes){
   eye.scale.y=1-.95*max(0,cos(t*1.71))**145
   if(a.id===49)socket.rotation.y=side*.435+.354*sin(t*(2+side*.55))*idle
  }
  const flick=max(0,sin(t*(snake?4:2)))**18*idle
  tongue.scale.z=.001+flick
  jaw.rotation.x=.29*bite+.16*flick
  upload(bite)
  return quiet?'':flick>.8?'tap':abs(step)>.84?'step':''
 }
 root.userData.pose(0,1)
 return root
}

/// <summary>Measure the standing pose in local space for baskets, beds and feeding.</summary>
export function classicPet(parent,a,rare=false){
 const model=build(parent,a,rare),bounds=new T.Box3()
 for(const mesh of model.children){
  mesh.computeBoundingBox()
  bounds.union(mesh.boundingBox)
 }
 const size=bounds.getSize(new T.Vector3())
 model.userData.span=Math.max(size.x,size.z)
 model.userData.reach=bounds.max.z
 return model
}
