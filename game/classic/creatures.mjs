import * as T from '../vendor/three.module.js'

const {sin,cos,abs,max,min,PI}=Math
const ivory='#fff3da',peach='#f79b83',ink='#261d30',white='#fffaff',amber='#ffac3c'
const tip=new T.CylinderGeometry(.015,1,2,14)
const sides=[-1,1]
const irises=new Map()
export const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.26})
/// <summary>Bake the pupil, translucent iris and dark outer rim into one continuous eye surface.</summary>
export function irisSurface(tone){
 if(irises.has(tone))return irises.get(tone)
 const geo=new T.SphereGeometry(1,36,30),pos=geo.attributes.position
 const colors=[],iris=new T.Color(tone),edge=new T.Color('#200f24'),pupil=new T.Color('#150f20')
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),r=Math.hypot(x,y-.087)
  let col=iris.clone().multiplyScalar(.47-.45*y)
  col.lerp(pupil,1-ease((r-.571)/.14))
  col.lerp(edge,ease((Math.hypot(x,y)-.807)/.116))
  colors.push(col.r,col.g,col.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));irises.set(tone,geo)
 return geo
}
/// <summary>Bend a tapered mesh along a cubic curve from the breast to the head.</summary>
function longNeck(parent,c,base,shape){
 const geo=new T.CylinderGeometry(1,1,2,16,20,true)
 const pos=geo.attributes.position,normal=geo.attributes.normal
 pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 const center=new T.Vector3(),x=new T.Vector3(),z=new T.Vector3(),axis=new T.Vector3(1,0,0)
 const tangent=new T.Vector3(),d1=new T.Vector3(),d2=new T.Vector3(),d3=new T.Vector3()
 shape(parent,c,0,base+.55,.31,.66,.66,.66,0,0,geo)
 geo.userData.dynamicNeck=true
 return (a,b,d,e)=>{
  d1.subVectors(b,a);d2.subVectors(d,b);d3.subVectors(e,d)
  for(let i=0;i<=20;i++){
   const p=i/20,q=1-p,r=.109+.089*p**5
   center.copy(a).multiplyScalar(p*p*p).addScaledVector(b,3*p*p*q).addScaledVector(d,3*p*q*q).addScaledVector(e,q*q*q)
   tangent.copy(d1).multiplyScalar(p*p).addScaledVector(d2,2*p*q).addScaledVector(d3,q*q).normalize()
   z.crossVectors(axis,tangent).normalize();x.crossVectors(tangent,z)
   for(let j=0;j<=16;j++){
    let angle=j*PI/8,u=sin(angle),v=cos(angle),n=i*17+j
    let nx=x.x*u+z.x*v,ny=x.y*u+z.y*v,nz=x.z*u+z.z*v
    pos.setXYZ(n,(center.x+nx*r)/.66,(center.y+ny*r-base-.55)/.66,(center.z+nz*r-.31)/.66)
    normal.setXYZ(n,nx,ny,nz)
   }
  }
  pos.needsUpdate=normal.needsUpdate=true
 }
}
const ease=v=>{v=min(1,max(0,v));return v*v*(3-2*v)}
const pulse=(t,start,width)=>ease(1-abs(t-start)/width)
const hold=(t,start,end)=>ease((t-start)*2)*ease((end-t)*2)
/// <summary>Rig the species with long necks, webbed toes or highly mobile ears on the existing instance batches.</summary>
export function creature(parent,a,rare,skeleton,joint){
 const {id}=a
 const {root,rig,shape,finish}=skeleton(parent)
 const c=rare?'#ffa1c2':a.tint
 const light=new T.Color(c).lerp(new T.Color(ivory),.34)
 const dark=new T.Color(c).multiplyScalar(.525)
 const body=joint(rig),head=joint(body),eyes=[]
 /// <summary>Keep both highlights attached to the eyelid during a blink.</summary>
 function eye(s,x,y,z,r,iris){
  let e=joint(head,s*x,y,z)
  e.rotation.y=s*.41;e.scale.setScalar(r);eyes.push([e,r])
  shape(e,'#ffffff',0,0,0,1,1.11,.759,0,0,irisSurface(iris),enamel)
  shape(e,white,-.251,.426,.695,.201,.225,.115)
  shape(e,ivory,.421,-.319,.654,.093,.107,.069)
 }
 /// <summary>Give a jumping frog muscular folded haunches, a vocal sac and wide toe pads.</summary>
 function frog(){
  const tree=id===29,belly=joint(body,0,.328,-.07)
  shape(belly,c,0,.026,0,.462,.321,.508)
  shape(belly,ivory,0,-.061,.063,.42,.251,.481)
  shape(head,c,0,0,0,.61,.337,.424)
  shape(head,light,0,-.086,.118,.555,.226,.354)
  const throat=shape(head,ivory,0,-.222,.123,.423,.147,.31)
  throat.userData.flex=true
  const knees=[]
  for(let s of sides){
   shape(head,c,s*.318,.216,.092,.236,.235,.243)
   eye(s,.332,.247,.274,.14,tree?'#ee6e23':'#95652e')
   shape(head,tree?'#f7cd55':'#ffaf77',s*.387,-.028,.327,.103,.045,.031,s*.22)
   shape(head,dark,s*.077,.057,.44,.019,.025,.015)
   for(let k=0;k<3;k++){
    const x=.129+.114*k
    shape(head,tree?amber:light,s*x,.314-.064*k,.108+.057*k,.032,.021,.04)
    shape(head,ivory,s*(.333+.046*k),-.018-.017*(k%2),.369-.008*k,.012)
   }
   let knee=joint(body,s*.391,.276,-.193);knees.push(knee)
   shape(knee,c,0,.014,-.052,.212,.255,.345,s*.37,.38)
   shape(knee,dark,s*.073,-.106,.034,.144,.11,.302)
   for(let front of [false,true]){
    let x=s*(front?.285:.473),z=front?.416:.074
    if(front)shape(body,c,x,.252,.239,.109,.262,.112,s*.14,-.47)
    shape(body,light,x,.077,z,.124,.068,.144)
    for(let k=-1;k<=1;k++){
     let color=tree?amber:light
     shape(body,color,x+.082*k,.04,z+.126,.039,.032,.126).rotation.y=k*.44
     shape(body,color,x+.139*k,.039,z+.226-.039*abs(k),.049,.037,.052)
    }
   }
   for(let j=0;j<4;j++)shape(knee,light,s*.192,.02+.068*sin(j*1.94),.106-j*.089,.029,.041,.052)
  }
  for(let i=-6;i<=6;i++){
   let q=i/6
   shape(head,'#61332a',q*.295,-.075+q*q*.04,.467-q*q*.041,.031,.011,.012,q*.21)
  }
  for(let i=0;i<8;i++)shape(belly,light,.184*sin(i*2.39),.31,-.116-.146*cos(i*2.39),.052,.032,.044)
  return [1.22,(t,u,free,attention,stride)=>{
   let call=free*(pulse(u,1.18,.48)+pulse(u,2.05,.47))
   let jump=free*pulse(u,4.69,.453)+stride*abs(sin(t*6.8))
   let crouch=free*(pulse(u,4.12,.22)+pulse(u,5.19,.18))
   let breath=.017*sin(t*3.28)
   body.position.set(0,.351*jump-.029*crouch,.161*jump)
   for(let q of knees)q.rotation.x=-jump*.67
   head.position.set(0,.548+breath+.078*call-.056*crouch,.206)
   head.rotation.set(.143*jump-.17*call-.126*attention,free*.49*sin(t*1.76)*hold(u,5.75,7.43),.073*sin(t*2.07))
   throat.scale.set(.423+.052*call,.147+.162*call+breath,.31+.174*call)
   belly.scale.y=1+breath*1.8
   if(call>.65)return 'croak'
   return jump>.074&&jump<.42&&(stride>0||u>4.7)?'hop':''
  }]
 }
 /// <summary>Curve an S-shaped neck between the breast and head, then fold it onto a lifted wing.</summary>
 function wader(){
  const pink=id===26,base=pink?1.078:.633,top=pink?2.213:1.783
  const wingTint=pink?'#f8668f':'#e0dfe3'
  const beak=pink?'#ffb5a3':'#ff8732',legTint=pink?'#ee7771':'#9a5640'
  const neck=longNeck(body,c,base,shape),wings=[],legs=[]
  shape(body,c,0,base,-.112,.455,.395,.742,0,-.062)
  shape(body,light,0,base-.09,-.058,.436,.328,.637)
  shape(head,c,0,0,0,.303,.283,.361)
  shape(head,beak,0,-.039,.358,.119,.084,.212,0,.181)
  const jaw=joint(head,0,-.091,.296)
  shape(jaw,pink?ink:'#be4c2d',0,-.025,.147,.106,.044,.188,0,.119)
  if(pink)shape(head,ink,0,-.144,.555,.096,.147,.094,0,-.34)
  else shape(head,ink,0,.061,.307,.1,.114,.076)
  for(let s of sides){
   if(!pink)shape(head,ink,s*.126,.028,.282,.09,.076,.036,-s*.28)
   eye(s,.147,.034,pink?.265:.292,.071,pink?'#d6ae51':'#655471')
   shape(head,peach,s*.201,-.063,.237,.053,.021,.023)
   let w=joint(body,s*.297,base+.115,-.03);wings.push(w)
   shape(w,wingTint,s*.054,-.046,-.223,.147,.265,.594,0,.247)
   for(let k=0;k<7;k++){
    let q=k/6
    shape(w,pink&&k>4?'#6d3563':k%2?c:light,s*(.125+.018*sin(k)),-.038+.141*q,-.016-.476*q,.082,.174,.316,0,.51-q*.31)
    shape(w,c,s*.178,.006+.097*q,-.045-.35*q,.071,.093,.167,0,.4)
   }
   let leg=joint(body,.153*s,base-.162,-.074)
   let mid=joint(leg,0,-(base-.219)*.51,0)
   legs.push({leg,mid,s})
   for(let bone of [leg,mid])shape(bone,legTint,0,-(base-.219)*.25,0,.039,(base-.219)*.269,.038)
   shape(mid,legTint,0,0,0,.056)
   for(let k=-1;k<=1;k++)shape(mid,legTint,k*.054,-(base-.219)*.49,.098,.045,.047,.151).rotation.y=k*.343
  }
  for(let i=-2;i<=2;i++)shape(body,light,i*.048,base+.114,-.781,.083,.081,.338,0,.297).rotation.y=-i*.137
  const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),e=new T.Vector3()
  return [top+.375,(t,u,free,attention,stride)=>{
   let tuck=hold(u,.53,4.69)*free,glance=hold(u,5.34,7.98)*free,step=sin(t*9)*stride
   let groom=tuck*(.5+.5*sin(t*8)),wave=sin(t*2.1)*.028
   body.position.y=abs(step)*.049
   head.position.set(.361*tuck+.084*glance,top+wave-.668*tuck+.059*step,.399-.553*tuck)
   head.rotation.set(.854*tuck+.151*groom-.128*attention,2.74*tuck+.561*glance*sin(t*1.8),.18*tuck+.062*sin(t*1.32),'YXZ')
   jaw.rotation.x=.263*groom
   a.set(0,base+.049,.351);b.set(-.14*tuck,base+.47,.705)
   d.set(head.position.x,top-.38*tuck,-.04-.13*tuck);e.copy(head.position);e.y-=.059
   neck(a,b,d,e)
   const flap=Math.max(0,stride-1)*(.87+.82*sin(t*15))
   wings[0].rotation.z=-.254*glance-flap
   wings[1].rotation.z=.43*tuck+.132*groom+.254*glance+flap
   for(let {leg,mid,s} of legs){
    let lift=pink&&s===-1?tuck:0
    leg.rotation.x=step*.32*s+1.32*lift
    mid.rotation.x=-2.49*lift
   }
   if(groom>.91)return 'rustle'
   return abs(step)>.86?'step':''
  }]
 }
 /// <summary>Give canids a long soft tail, alert ears and a nose that follows a scent.</summary>
 function fox(){
  const desert=id===17,wolf=id===23
  const feet=[],ears=[],tail=joint(body,0,.554,-.498)
  const sock=wolf?'#867391':desert?'#d68b56':'#703a32'
  shape(body,c,0,.636,-.045,.347,.385,.632)
  shape(body,c,0,.744,.244,.309,.409,.294)
  shape(body,c,0,.595,-.356,.323,.352,.333)
  shape(body,ivory,0,.567,.319,.312,.371,.27)
  for(let i=0;i<11;i++){
   let q=i/10,r=.094+.113*sin(q*PI)-.073*q**9
   shape(tail,i>=8?ivory:c,.491*q,.719*q*q,-.89*q,r,r*1.17,r,0,.67)
  }
  shape(head,c,0,.048,-.042,.487,.443,.455)
  shape(head,c,0,-.063,.093,.49,.336,.413)
  shape(head,c,0,-.04,.297,.235,.224,.288)
  shape(head,ivory,0,-.152,.392,.221,.159,.241)
  shape(head,ink,0,-.087,.62,.084,.059,.064)
  for(const s of sides){
   shape(head,'#643639',s*.053,-.203,.627,.062,.011,.011,s*.29)
   for(let k=0;k<3;k++)shape(head,'#714834',s*(.104+.029*k),-.16+.019*(k%2),.605-.017*k,.009)
  }
  for(let s of sides){
   for(let i=0;i<3;i++){
    const tuft=shape(head,ivory,s*(.23+i*.05),-.174+i*.046,.35-.045*i,.243,.116,.128,s*(.118+i*.13))
    tuft.rotation.y=s*.31
   }
   let ear=joint(head,s*.304,.292,-.066);ears.push(ear)
   let r=desert?.286:.201,h=desert?.424:.276
   shape(ear,c,0,h*.57,0,r,h,.172,0,0,tip)
   shape(ear,desert?'#ef9f86':sock,0,h*.59,.083,r*.72,h*.752,.102,0,0,tip)
   shape(ear,ivory,0,h*.29,.137,.076,.115,.047,s*.27)
   eye(s,.212,.028,.415,.112,wolf?'#5bb7c9':'#cf7f32')
   shape(head,ivory,s*.219,.187,.387,.073,.021,.033,s*.19)
   for(let j=0;j<2;j++){
    let foot=joint(body,s*.189,.579,j?.321:-.412);feet.push({s,j,foot})
    shape(foot,c,0,-.126,0,.134,.251,.145)
    shape(foot,sock,0,-.369,0,.093,.177,.099)
    shape(foot,ivory,0,-.501,.043,.112,.083,.158)
   }
  }
  return [desert?2.218:1.995,(t,u,free,attention,stride)=>{
   let sniff=free*hold(u,.61,3.49),watch=free*hold(u,4.07,7.68)
   let step=sin(t*11.42)*stride,twitch=pulse(u,4.75,.168)+pulse(u,5.16,.14)
   head.position.set(.073*sniff*sin(t*4),1.078-.433*sniff+.019*sin(t*2.67),.394+.274*sniff)
   head.rotation.set(.745*sniff+.061*sniff*sin(t*14)-.087*attention,sniff*.29*sin(t*3)+watch*.71*sin(t*1.59),.046*sin(t*1.21)-.181*watch+.115*attention)
   body.position.y=.047*abs(step)
   tail.rotation.set(.104*sin(t*1.7),-.42+.44*sin(t*1.84)+.19*step,0)
   for(let i=0;i<2;i++){
    let s=i*2-1
    ears[i].rotation.set(s*twitch*.36,.093*sin(t*2+i),-s*(.327-.169*attention+.261*sniff+.252*twitch))
   }
   for(let {s,j,foot} of feet)foot.rotation.x=step*(j?1:-1)*s*.49
   if(sniff>.8&&sin(t*14)>.78)return 'sniff'
   return abs(step)>.85?'step':''
  }]
 }
 const [height,pose]=id===8||id===29?frog():id===28||id===26?wader():fox()
 if(rare)for(let i=-1;i<=1;i++)shape(head,amber,i*.083,id===8||id===29?.375:id===26||id===28?.324:.499,.038,.068,.113,.069,0,0,tip)
 const frogFace=id===8||id===29
 const upload=finish(head,frogFace?.075:.16,frogFace?.47:.59)
 for(let mesh of root.children)if(mesh.geometry.userData.dynamicNeck)mesh.addEventListener('dispose',()=>mesh.geometry.dispose())
 root.userData.height=height
 root.userData.pose=(t,attention=0,stride=0,quiet=false,bite=0)=>{
  const u=t%8.423
  const blink=pulse(t%3.719,1.82,.124)+pulse(u,5.271,.101)
  for(let [e,r] of eyes)e.scale.y=r*max(.052,1-blink)
  const cue=pose(t,u,(1-attention)*(quiet?.19:1),attention,stride)
  upload(bite)
  return quiet?'':cue
 }
 root.userData.pose(0,1)
 return root
}
