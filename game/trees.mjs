import * as T from './vendor/three.module.js'

export const acacia=2
const {sin,cos,PI,pow}=Math,tau=2*PI
/// <summary>Give every tree a stable shape independent of draw order or the chosen detail level.</summary>
function randomStream(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
/// <summary>Paint small overlapping leaf marks and striated bark for the surfaces of solid branches and crowns.</summary>
function paint(){
 const c=document.createElement('canvas'),rnd=randomStream(1249)
 c.width=512;c.height=1024
 const ctx=c.getContext('2d')
 ctx.fillStyle='#acacac';ctx.fillRect(0,0,512,1024)
 for(let j=0;j<5000;j++){
  const x=rnd()*512,y=rnd()*512,r=4+rnd()*13,b=36+Math.round(rnd()*219)
  ctx.fillStyle='rgb('+b+','+b+','+b+')'
  ctx.beginPath();ctx.ellipse(x,y,r,.54*r,rnd()*PI,0,tau);ctx.fill()
 }
 for(let j=0;j<930;j++){
  const x=rnd()*512,y=512+rnd()*512,h=28+rnd()*184
  ctx.strokeStyle=rnd()<.57?'#281c193d':'#ffebcf41';ctx.lineWidth=1+6*rnd()
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.bezierCurveTo(x+14,y+.2*h,x-9,y+.7*h,x+1,y+h);ctx.stroke()
 }
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
/// <summary>Bake a branched tree into a single indexed mesh in units of tree height.</summary>
export function tree(type,detailed){
 const pos=[],color=[],uv=[],index=[],rnd=randomStream(727+type),detail=randomStream(443+type)
 const wood=new T.Color(type===1?'#5c3935':type===5?'#ab7444':'#705137')
 const point=(x,y,z,c,k,u,v,bark=false)=>{
  pos.push(x,y,z);color.push(c.r*k,c.g*k,c.b*k);uv.push(u,(bark?.013:.513)+v*.474)
 }
 /// <summary>Join adjacent rings with shared vertices for rounded lighting.</summary>
 function join(i,stride){
  const j=i-stride
  index.push(j,j+1,i,j+1,i+1,i)
 }
 /// <summary>Taper and twist a branch along its centerline with a flared base.</summary>
 function bough(path,n){
  const axis=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3()
  const first=new T.Vector3(...path[0]),last=new T.Vector3(...path.at(-1))
  axis.subVectors(last,first).normalize()
  side.set(0,0,1)
  if(Math.abs(axis.z)>.93)side.set(1,0,0)
  up.crossVectors(axis,side).normalize();side.crossVectors(up,axis)
  path.forEach(([x,y,z,r],j)=>{
   for(let i=0;i<=n;i++){
    const a=tau*i/n+.1*j,f=r*(1+.11*sin(5*a+j*.43)),s=f*sin(a),c=f*cos(a)
    const v=pos.length/3
    point(x+s*up.x+c*side.x,y+s*up.y+c*side.y,z+s*up.z+c*side.z,wood,.85+.14*cos(3*a+j*.3),i/n,j/(path.length-1),true)
    if(j&&i<n)join(v,n+1)
   }
  })
 }
 /// <summary>Shape an uneven crown, with warmer top surfaces and shaded undersides.</summary>
 function tuft(x,y,z,w,h,d,c,phase,small=false){
  const n=small?7:detailed?15:8,m=small?4:detailed?9:5
  for(let j=0;j<=m;j++){
   const b=PI*(j/m-.5)
   for(let i=0;i<=n;i++){
    const v=pos.length/3,a=i*tau/n
    const lump=sin(a*4+phase+2*b)*.128+.108*cos(a*3-5*b)+.097*sin(7*a+3*b)
    const r=pow(Math.max(0,cos(b)),.77)*(1+lump)
    point(x+w*r*sin(a),y+h*(sin(b)+.55*lump*r),z+d*r*cos(a),c,.77+.32*sin(b)+lump*.66,i/n,j/m)
    if(j&&i<n)join(v,n+1)
   }
  }
 }
 /// <summary>Fold a leaf around its midrib so each spray catches light from several angles.</summary>
 function leaf(x,y,z,a,l,w,rise,c){
  const i=pos.length/3,s=sin(a),k=cos(a)
  point(x,y,z,c,.65,.1,0)
  point(x+s*l*.41+k*w,y+rise*.6,z+k*l*.41-s*w,c,.95,.4,.3)
  point(x+s*l,y+rise,z+k*l,c,1.22,.8,.6)
  point(x+s*l*.41-k*w,y+rise*.6+.16*w,z+k*l*.41+s*w,c,.84,.6,.4)
  point(x+s*l*.48,y+rise*.6+w*.51,z+k*l*.48,c,1.13,.7,.3)
  index.push(i,i+4,i+1,i+1,i+4,i+2,i+2,i+4,i+3,i+3,i+4,i)
 }
 /// <summary>Fork the trunk into heavy limbs, low sprays, and a sunlit crown.</summary>
 function orchard(){
  const bloom=type===1
  const shades=(bloom?['#d26b87','#fa90a9','#ffa9b5','#ffc2cb']:['#488043','#6d962f','#8da836','#a8bd46']).map(v=>new T.Color(v))
  const light=new T.Color(bloom?'#fff1eb':'#b4c84c')
  bough([[0,-.065,0,.09],[0,.047,0,.058],[-.014,.191,.008,.045],[.018,.322,.014,.04],[-.021,.489,0,.024],[.01,.79,0,.006]],detailed?13:7)
  for(let j=0;j<8;j++){
   const a=j*tau/8
   if(detailed)bough([[0,.13,0,.034],[.06*sin(a),.021,.06*cos(a),.027],[.139*sin(a),-.018,.139*cos(a),.004]],6)
  }
  for(let j=0;j<11;j++){
   const a=j*2.4+.4,s=sin(a),k=cos(a),tier=Math.floor(j/5)
   const r=tier===2?.035:.283-.096*tier+rnd()*.061
   const x=r*s,z=r*k,y=.545+tier*.148+.089*rnd()
   const w=.188+rnd()*.059,h=.124+rnd()*.059
   const shade=shades[Math.min(3,tier+Number(rnd()>.48))]
   const arm=[s*.145,y-.186,k*.145,.019]
   bough([[0,.235+tier*.113,.006,.03],arm,[x*.86,y-.122,z*.84,.013],[x,y,z,.006]],detailed?7:4)
   tuft(x,y,z,w,h,w*.89,shade,a)
   if(!detailed)continue
   for(let q=0;q<7;q++){
    const b=q*2.399+a,lx=x+w*sin(b)*.78,lz=z+w*cos(b)*.71,ly=y+h*(detail()-.53)*1.44
    const tint=shades[Math.min(3,tier+Number(ly>y)+Number(detail()>.61))]
    tuft(lx,ly,lz,w*.54,h*.61,w*.49,tint,b,true)
    if(q%2===0)bough([arm,[x*.84,ly-.101,z*.84,.008],[lx,ly,lz,.003]],4)
    for(let f=0;f<10;f++){
     const angle=detail()*tau,px=lx+sin(angle)*w*.514,pz=lz+cos(angle)*w*.46
     const py=ly+h*(detail()-.5)*1.09
     leaf(px,py,pz,angle,.026+detail()*.03,.012+detail()*.01,(detail()-.5)*.072,tint)
     leaf(px,py,pz,angle+1.13,.024,.011,.022,f%3?shade:light)
     if(bloom&&f%3===0)leaf(px,py,pz,angle-.72,.022,.014,-.016,light)
    }
   }
  }
 }
 /// <summary>Layer drooping sprays around a snowy fir, retaining the jagged lower edges.</summary>
 function fir(){
  const green=new T.Color('#266554'),snow=new T.Color('#e2f5ff')
  bough([[0,-.05,0,.06],[0,.23,0,.033],[0,.99,0,.006]],8)
  for(let j=0;j<7;j++){
   const h=.143+j*.117,r=.279-j*.032,n=detailed?32:12
   for(let q=0;q<4;q++)for(let i=0;i<=n;i++){
    const a=i*tau/n+j*1.18,v=pos.length/3
    const f=r*[.58,1,.84,.028][q]*(1+.082*sin(9*a)+.055*cos(a*5))
    const y=h+[.057,0,.048,.272-j*.011][q]+(q<3?.019*cos(a*9)+.027*sin(3*a+2*j):0)
    point(f*sin(a),y,f*cos(a),q<2?green:snow,.75+q*.089,i/n,q/3)
    if(q&&i<n)join(v,n+1)
   }
   if(detailed)for(let i=0;i<26;i++){
    const a=i*tau/26+j
    leaf(sin(a)*r*.59,h+.057,cos(a)*r*.59,a,r*.54,r*.143,-.084,green)
   }
  }
 }
 /// <summary>Arch the palm over the beach and split the fronds into paired tapering leaflets.</summary>
 function palm(){
  const path=[],n=detailed?28:8
  for(let j=0;j<=n;j++){
   let p=j/n
   path.push([.153*p*p,-.035+.819*p,.037*sin(p*PI),(.042-.022*p)*(1+.086*(j%2))])
  }
  bough(path,detailed?9:6)
  for(let j=0;j<13;j++){
   const a=j*2.4,s=sin(a),k=cos(a),length=.385-rnd()*.08
   const c=new T.Color(['#619527','#97af31','#37773c'][j%3]),steps=detailed?14:6
   for(let i=0;i<=steps;i++){
    const p=i/steps,w=(detailed?.022:.069)*sin(PI*p)**.64
    const x=.153+length*p*s,z=length*p*k,y=.784+.155*sin(PI*p)+p*(.117-j*.022)
    const v=pos.length/3
    for(let side=-1;side<=1;side++)point(x+side*k*w,y-Math.abs(side)*w*.34,z-side*s*w,c,.68+p*.55,(side+1)*.5,p)
    if(i)index.push(v-3,v,v-2,v-2,v,v+1,v-2,v+1,v-1,v-1,v+1,v+2)
    if(i&&i<steps&&detailed)for(let side of [-1,1])leaf(x,y,z,a+side*1.02,w*4,.019,-w*(2+detail()),c)
   }
  }
  if(detailed)for(let j=0;j<5;j++)tuft(.15+.044*sin(j*1.26),.739,.038*cos(j*1.26),.028,.038,.028,new T.Color('#ae7735'),j,true)
 }
 /// <summary>Fork a slim trunk into wide, nearly level crowns on the open savanna.</summary>
 function umbrella(){
  const bark=detailed?10:6
  bough([[0,-.07,0,.072],[-.028,.18,.01,.042],[.026,.39,0,.03],[.054,.54,0,.022]],bark)
  const leaves=['#648438','#849736','#91a747','#b1b545'].map(v=>new T.Color(v))
  for(let j=0;j<9;j++){
   const a=tau*j/9,r=.36+rnd()*.145,x=r*sin(a),z=r*cos(a),y=.73+rnd()*.12
   bough([[.02,.39,0,.027],[x*.51,.53,z*.58,.02],[x*.86,y-.16,z*.85,.013],[x,y,z,.006]],bark)
   tuft(x,y,z,.312,.093,.284,leaves[j%3],a)
   if(detailed)for(let i=0;i<4;i++){
    tuft(x+.19*sin(i*1.57),y+.044,z+.18*cos(i*1.57),.144,.059,.165,leaves[1+(i+j)%3],a,true)
   }
  }
  bough([[.04,.46,0,.024],[0,.86,0,.007]],bark)
  tuft(0,.861,0,.389,.113,.381,leaves[2],.31)
 }
 if(type===acacia)umbrella()
 else if(type===5)palm()
 else if(type===4)fir()
 else orchard()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 return geo
}

/// <summary>Let individual folded petals tumble downwind from the nearest flowering branches.</summary>
function blossoms(scene,places){
 const trees=places.filter(p=>p.type===1),nearby=[]
 const petal=new T.BufferGeometry()
 petal.setAttribute('position',new T.Float32BufferAttribute([
  0,-.8,0, -.48,.05,.23, -.36,.63,.16, 0,.54,.13, .36,.63,.16, .48,.05,.23, 0,.06,0
 ],3))
 petal.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);petal.computeVertexNormals()
 const bloom=new T.InstancedMesh(petal,new T.MeshLambertMaterial({side:T.DoubleSide,emissive:'#61192f'}),240)
 const temp=new T.Object3D(),rnd=randomStream(893)
 for(let i=0;i<240;i++)bloom.setColorAt(i,new T.Color(['#ffe5ed','#ffb3bd','#fff4d6','#f989ae'][i%4]))
 const seeds=Array.from({length:12},()=>[rnd()*tau,rnd(),.072+rnd()*.036])
 bloom.frustumCulled=false;bloom.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(bloom)
 let lastX=Infinity,lastZ=Infinity
 return (camera,t,lite)=>{
  const {x,z}=camera.position
  if((x-lastX)**2+(z-lastZ)**2>9){
   lastX=x;lastZ=z;nearby.length=0
   for(let p of trees)if((x-p.x)**2+(z-p.z)**2<34**2)nearby.push(p)
   nearby.sort((a,b)=>(x-a.x)**2+(z-a.z)**2-(x-b.x)**2-(z-b.z)**2)
  }
  bloom.count=0
  for(const p of nearby){
   if(p.cleared)continue
   if(bloom.count>=240)break
   const drift=p.x*.37+p.z*.51
   for(let j=0;j<(lite?4:12);j++){
    const [phase,delay,size]=seeds[j],a=phase+drift
    const life=(1000+delay+drift+t*(.104+.028*cos(a)))%1
    const k=sin(t*2.1+a),wind=life*(2.2+.8*sin(a))+k*.37
    temp.position.set(p.x+.3*p.h*sin(a)+wind,p.y+p.h*.65*(1-life)+.05+.09*k,p.z+.31*p.h*cos(a)+.77*cos(t+a))
    const d=temp.position.distanceTo(camera.position)
    if(d<1.8||d>26)continue
    temp.rotation.set(2*k+a,t*2.1+phase,2*cos(t+a))
    temp.scale.setScalar(size*Math.min(1,life*12,(1-life)*9,(26-d)*.2,(d-1.8)*.65))
    temp.updateMatrix();bloom.setMatrixAt(bloom.count++,temp.matrix)
   }
  }
  bloom.visible=bloom.count>0
  if(bloom.visible)bloom.instanceMatrix.needsUpdate=true
 }
}
/// <summary>Share eight meshes across the valley and refresh their instance lists only as the camera travels.</summary>
export function forest(scene,places,breeze){
 const rnd=randomStream(438),material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:paint()})
 const range={value:112},focusDistance={value:0},scatter=blossoms(scene,places)
 material.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze;shader.uniforms.range=range;shader.uniforms.focusDistance=focusDistance
  shader.vertexShader='uniform float breeze,range,focusDistance; varying float cover;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 foot=instanceMatrix[3].xyz;
   vec3 trunk=(viewMatrix*vec4(foot,1.)).xyz;
   float height=length(instanceMatrix[1].xyz);
   float wind=sin(breeze*1.24+foot.x*.43+foot.z*.18)+.3*sin(breeze*2.3+position.x*17.);
   transformed.x+=.008*wind*position.y*position.y;
   float sight=max(abs(trunk.x)-height*.18,-trunk.z-4.3);
   // Keep the foreground canopy out of the shot as the construction camera pulls back.
   if(focusDistance>0.){
    float depth=-(viewMatrix*vec4(foot+vec3(0.,height*.54,0.),1.)).z;
    sight=min(sight,max(abs(trunk.x)-height*.4-2.,depth-focusDistance+1.));
   }
   cover=smoothstep(-.52,.62,sight)*(1.-smoothstep(range-17.,range,length(cameraPosition-foot)));
  `)
  shader.fragmentShader='varying float cover;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   if(cover<.997&&cover<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
   float mark=texture2D(map,vMapUv).r;
   diffuseColor.rgb*=.32+1.08*mark;
  `)
 }
 const sets=[],tiles=new Map(),temp=new T.Object3D()
 for(const type of [0,1,acacia,4,5]){
  const count=places.filter(p=>p.type===type).length
  for(const near of [false,true]){
   const mesh=new T.InstancedMesh(tree(type,near),material,count)
   mesh.frustumCulled=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   sets[type*2+Number(near)]=mesh
   scene.add(mesh)
  }
 }
 for(const p of places){
  const cell=Math.floor(p.x/36)*100+Math.floor(p.z/36)
  if(!tiles.has(cell))tiles.set(cell,[])
  temp.position.set(p.x,p.y,p.z);temp.rotation.y=rnd()*tau
  temp.scale.set(p.h*(.83+rnd()*.26),p.h,p.h*(.83+rnd()*.26));temp.updateMatrix()
  const tint=new T.Color().setRGB(.79+rnd()*.31,.81+rnd()*.26,.8+rnd()*.28)
  tiles.get(cell).push({place:p,matrix:temp.matrix.clone(),tint})
 }
 // Cull before instancing. A single forest-wide bounding box would submit every
 // trunk behind the rider to the GPU, especially expensive on integrated graphics.
 const frustum=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere()
 const lastRotation=new T.Quaternion()
 let lastX=Infinity,lastZ=Infinity,lastLens=0,lastRevision=-1
 return (camera,lite,revision=0)=>{
  focusDistance.value=camera.userData.focusDistance||0
  scatter(camera,breeze.value,lite)
  const {x,z}=camera.position,r=lite?83:110
  const lens=camera.projectionMatrix.elements[0]
  if(lastRevision===revision&&range.value===r&&lastLens===lens&&(x-lastX)**2+(z-lastZ)**2<.64&&lastRotation.angleTo(camera.quaternion)<.042)return
  lastRevision=revision
  lastX=x;lastZ=z;lastRotation.copy(camera.quaternion);lastLens=lens;range.value=r
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  sets.forEach(mesh=>mesh.count=0)
  const outer=r+3
  for(let a=Math.floor((x-outer)/36);a<=Math.floor((x+outer)/36);a++){
   for(let b=Math.floor((z-outer)/36);b<=Math.floor((z+outer)/36);b++){
    const cell=tiles.get(a*100+b)
    if(!cell)continue
    for(const {place:p,matrix,tint} of cell){
     if(p.cleared)continue
     const d=(x-p.x)**2+(z-p.z)**2
     if(d>outer*outer)continue
     bounds.center.set(p.x,p.y+p.h*.52,p.z)
     bounds.radius=p.h*.89+1.6+.055*Math.sqrt(d)
     if(!frustum.intersectsSphere(bounds))continue
     const mesh=sets[p.type*2+Number(d<(lite?484:1024))]
     mesh.setMatrixAt(mesh.count,matrix);mesh.setColorAt(mesh.count++,tint)
    }
   }
  }
  sets.forEach(mesh=>{
   mesh.visible=mesh.count>0
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  })
 }
}
