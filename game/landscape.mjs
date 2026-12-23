import * as T from './vendor/three.module.js'
import {cactusGrove} from './pricklyPear.mjs'
import {bank} from './pools.mjs'
import {wetlands} from './wetlands.mjs'
import {acacia,forest} from './trees.mjs'
import {launchPad} from './voyage.mjs'
import {meadow,streetShader,buildings,parkTrees,park,rides} from './town.mjs'
import {sites,clear,indexScenery} from './world.mjs'
import {southernHabitat,sandstones,buildSandstones,firstHerb,undergrowth} from './habitats.mjs'
import {posts} from './campaign.mjs'
import {timberBase} from './worksites.mjs'
import {lane,road,height,clamp,gradeSites} from './paths.mjs'
const {abs}=Math
// Low swells bend finer cross-ripples. Suppress distant highlights before they alias.
const waves=`
 float ripple(vec2 p,float t){
  float a=sin(p.y*1.14+p.x*.68-t*1.28);
  float b=sin(p.x*1.67-p.y*.22+t*.82+.71*a);
  float c=sin(p.y*4.85+p.x*.4+b*2.76-t*1.47);
  float d=sin(p.x*7.1-p.y*2.07+t*1.68+c*1.38+b);
  return (a*.28+b*.31+c*.54+d*.33)*.51;
 }
`
/// <summary>Load one painted atlas while retaining sRGB color.</summary>
export function texture(url){
 let map=new T.TextureLoader().load(url)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
/// <summary>Bend stems in the path of a walker or rider, including reeds near water.</summary>
export function brushFlowers(clusters,x,z,p,t){
 const dx=p.x-x,dz=p.z-z,length=Math.hypot(dx,dz)
 if(length<.0001)return false
 const u=dx/length,v=dz/length
 let hit=false
 for(let i=Math.floor((x-2.5)/22);i<=Math.floor((x+2.5)/22);i++){
  for(let j=Math.floor((z-2.5)/22);j<=Math.floor((z+2.5)/22);j++)for(const layer of ['flowers','herbs','shore']){
   const plants=clusters.get(i+'/'+j+'/'+layer)
   if(!plants)continue
   const bend=plants.bend
   for(let k=0;k<plants.length;k++){
    const plant=plants[k],a=plant.x-x,b=plant.z-z
    const side=a*v-b*u,along=a*u+b*v
    const width=.38+.24*plant.h
    if(plant.cleared||Math.abs(side)>width||along<-.69||along>length+.69)continue
    const across=side/width,push=(1-.58*across**2)/Math.hypot(1,across)
    bend.setXYZ(k,(u+v*across)*push,(v-u*across)*push,t)
    bend.needsUpdate=true;hit=true
   }
  }
 }
 return hit
}
/// <summary>Place the same seeded plants and collision geometry for rendering and headless ride checks.</summary>
export function plantValley(scene,shade){
 let seed=3456
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const clusters=new Map(),trees=[],cacti=[]
 const sinSeed=(x,z)=>Math.abs(Math.sin(x*17+z*3.47))
 /// <summary>Index nearby foliage in cells for frustum culling and distance fading.</summary>
 function plant(x,z,h,type){
  if(abs(x-launchPad.x)<7&&abs(z-launchPad.z)<9)return
  if(type<2&&Math.hypot(x-park.x,z-park.z)<11&&z>park.z)return
  if(Math.abs(x-park.x)<14&&Math.abs(z-park.z)<12&&rides.some(r=>Math.hypot(x-r.x,z-r.z)<4.2))return
  if(type<4){
   if(x>191&&Math.abs(z)>142&&bank(x,z)<1.6)return
   if(type<2&&z<-217&&abs(x)<139)type=4
  }
  if(type<firstHerb&&type%4<2){
   const south=southernHabitat(x,z)
   if(south==='savanna'){
    if(sinSeed(x,z)<.67)return
    type=acacia;h*=.84
   }else if(south==='jungle'){
    type=sinSeed(x,z)<.62?5:0
    h*=1.23
   }
   if(abs(x-meadow.x)<29&&z>meadow.z-33&&z<meadow.z+29)return
   trees.push({x,z,h,type,y:height(x,z)-.025})
   shade(x+.3*h,z-.14*h,.57*h,.37*h,.48);shade(x,z,1.4,1,.49)
   return
  }
  if(type===7){
   cacti.push({x,z,h,y:height(x,z)-.035,yaw:(sinSeed(x,z)-.5)*2.25,r:.2*h})
   return
  }
  const layer=type>=firstHerb?'herbs':type>3?'shore':'flowers'
  const key=Math.floor(x/22)+'/'+Math.floor(z/22)+'/'+layer
  if(!clusters.has(key))clusters.set(key,[])
  clusters.get(key).push({x,z,h,type,y:height(x,z)-.035})
  if(type>=firstHerb){
   if(h>.61)shade(x,z,1.25*h,.84*h,.36)
  }else if(h>.56)shade(x,z,.63*h,.37*h,.42)
 }
 for(let i=0;i<5200;i++){
  let x=rnd()*766-383,z=rnd()*766-383
  if(abs(x-136)<12||road(x,z)<4||!clear(x,z)||sites.some(a=>Math.hypot(x-a.x,z-a.z)<4)||abs(x)<18&&z>171&&z<215||abs(x)<57&&z>7&&z<96||x>172&&z>-144)continue
  plant(x,z,6+rnd()*9,z>186&&x<0||rnd()<.085?1:0)
 }
 for(let z=-32;z<184;z+=14){
  for(let side of [-1,1]){
   let x=lane(z)+side*(7+rnd()*3)
   // Give deliberately planted town trees priority over random roadside saplings.
   if(parkTrees.some(([u,v])=>(x-u)**2+(z-v)**2<4**2))continue
   if(clear(x,z)&&road(x,z)>3.6&&!sites.some(a=>Math.hypot(x-a.x,z-a.z)<5))plant(x,z,6+rnd()*4,z>86||rnd()<.42?1:0)
  }
 }
 for(let i=0;i<14500;i++){
  let x=rnd()*768-384,z=rnd()*768-384,d=road(x,z)
  if(d<2.7||abs(x-136)<10||z<-228&&abs(x)<120||x>180&&z>-128||sites.some(a=>Math.hypot(x-a.x,z-a.z)<2))continue
  let field=x<-100&&z>0&&z<180
  plant(x,z,(field?.75:.24)+rnd()*(field?.84:.48),field&&rnd()<.8?2:3)
 }
 for(let j=0;j<5200;j++){
  let z=rnd()*224-42,dist=2.69+rnd()**2*8,x=lane(z)+(rnd()<.5?-1:1)*dist
  if(road(x,z)<2.61||sites.some(a=>Math.hypot(x-a.x,z-a.z)<3.2))continue
  let tall=dist>4&&rnd()>.33&&z>106&&z<172
  plant(x,z,tall?.87+rnd()*.84:.22+rnd()*.45,tall?2:3)
 }
 for(let [x,z] of parkTrees)plant(x,z,6.8+rnd()*2.3,rnd()<.54?1:0)
 for(let [x,z] of [...buildings,[0,194]])shade(x+1,z,8,6,.61)
 shade(park.x,park.z,4.5,4,.68)
 const boulders=[]
 const ripple=wetlands(scene,sites,plant,rnd,boulders)
 // Sample extra palms after the original valley pass so existing paths do not shift.
 for(let i=0;i<152;i++){
  const x=36+rnd()*88,z=206+rnd()*178
  if(southernHabitat(x,z)==='jungle'&&road(x,z)>4&&clear(x,z)&&sites.every(a=>Math.hypot(x-a.x,z-a.z)>5))plant(x,z,6+rnd()*5,5)
 }
 // Keep the original seeded trunk, even if a future change to planting shifts the forest.
 const treeX=posts[0].x+timberBase.x,treeZ=posts[0].z+timberBase.z
 let timber=trees.find(a=>Math.hypot(a.x-treeX,a.z-treeZ)<.1)
 if(!timber){
  plant(treeX,treeZ,12.53,0)
  timber=trees.at(-1)
 }
 const rocks=sandstones()
 buildSandstones(scene,rocks,shade)
 const solids=rocks.concat(boulders)
 indexScenery(trees,solids,cacti)
 undergrowth(plant,rocks)
 return {trees,rocks,solids,cacti,clusters,ripple,rnd,timber}
}
/// <summary>Surround the player with a horizon, a continuous terrain mesh and instanced plant clusters.</summary>
export function landscape(scene){
 gradeSites(0)
 let skyMap=texture('sky.png')
 skyMap.wrapS=T.MirroredRepeatWrapping;skyMap.repeat.x=2
 const sky=new T.Mesh(new T.CylinderGeometry(245,245,314,96,1,true),new T.MeshBasicMaterial({side:T.BackSide,map:skyMap,fog:false,depthWrite:false}))
 sky.renderOrder=-10;sky.rotation.y=.61;scene.add(sky)
 let ground=new T.PlaneGeometry(1000,1000,400,400).rotateX(-Math.PI/2)
 let vertices=ground.attributes.position,attrs=[]
 for(let i=0;i<vertices.count;i++){
  let x=vertices.getX(i),z=vertices.getZ(i)
  vertices.setY(i,height(x,z))
  attrs.push(bank(x,z),clamp((-z-200)/48)*clamp((144-abs(x))/36),clamp((x-176)/44)*clamp((z+148)/48))
 }
 ground.setAttribute('field',new T.Float32BufferAttribute(attrs,3));ground.computeVertexNormals()
 let paving=texture('paving.png'),atlas=texture('land.png'),ao=document.createElement('canvas')
 ao.width=ao.height=1024
 let pen=ao.getContext('2d');pen.fillStyle='white';pen.fillRect(0,0,1024,1024)
 // Reuse the falloff for the whole valley, including thousands of small contact shadows.
 const shadow=document.createElement('canvas')
 shadow.width=shadow.height=64
 const ink=shadow.getContext('2d'),gr=ink.createRadialGradient(32,32,0,32,32,32)
 gr.addColorStop(0,'#051430');gr.addColorStop(.64,'rgba(10,26,49,.66)');gr.addColorStop(1,'rgba(12,28,55,0)')
 ink.fillStyle=gr;ink.fillRect(0,0,64,64)
 /// <summary>Bake soft contact and directional shadows once.</summary>
 function shade(x,z,w,h,strength){
  pen.globalAlpha=strength
  pen.drawImage(shadow,512+(x-w)*1.024,512+(z-h)*1.024,w*2.048,h*2.048)
 }
 let aoMap=new T.CanvasTexture(ao)
 const breeze={value:0},works={value:0}
 let mat=new T.MeshLambertMaterial()
 mat.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze;shader.uniforms.works=works
  shader.uniforms.paving={value:paving};shader.uniforms.paint={value:atlas};shader.uniforms.shadeMap={value:aoMap}
  shader.vertexShader='attribute vec3 field; varying vec3 f; varying vec3 pos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nf=field;pos=position;')
  shader.fragmentShader=waves+'uniform float breeze,works;uniform sampler2D paint,shadeMap,paving; varying vec3 f,pos;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=pos.xz*.124+.064*vec2(sin(pos.z*.74+pos.x*.36),cos(pos.x*.51+pos.z*.43));
   vec2 tileUV=.008+.482*abs(fract(uv)*2.-1.);
   vec3 green=texture2D(paint,tileUV+vec2(0.,.5)).rgb;
   vec3 sand=texture2D(paint,tileUV+.5).rgb;
   float x=pos.x,z=pos.z;
   float r=z-9.*sin((x-136.)*.032)*clamp((abs(x-136.)-12.)/21.,0.,1.);
   float avenue=abs(x-7.*sin((z-180.)*.027)-3.*sin((z-180.)*.071));
   float dist=min(avenue,min(abs(x+188.-13.*sin(z*.038)),abs(x-216.-10.*sin(z*.033))));
   dist=min(dist,min(min(abs(r+288.),abs(r+128.)),min(abs(r-20.),min(abs(r-136.),abs(r-288.)))));
   ${streetShader}
   dist=min(dist,max(abs(x)-4.,abs(z-191.)-7.));
   float d=dist+.14*sin(7.*pos.x+pos.z)+.13*sin(8.*pos.z)+.72*(green.g-.22);
   vec3 grass=green*vec3(.79,1.,1.42)*(.90+.12*sin(pos.x*.6+pos.z*.32)+.1*cos(pos.z*.81));
   float woods=smoothstep(82.,145.,-x)*smoothstep(0.,60.,-z);
   grass*=mix(vec3(1.),vec3(.61,.88,1.42),woods);
   grass=mix(grass,vec3(.86,.91,1.)*(.8+.3*green.g),f.y);
   float savanna=1.-smoothstep(.79,1.14,length((pos.xz-vec2(-80.,300.))/vec2(98.,85.)));
   float jungle=1.-smoothstep(.76,1.14,length((pos.xz-vec2(80.,295.))/vec2(45.,91.)));
   grass=mix(grass,vec3(.84,.53,.145)*(.46+green.g)*(.89+.13*sin(x*.22+z*.081)),savanna);
   grass*=mix(vec3(1.),vec3(.48,.81,1.34),jungle);
   float dunes=smoothstep(174.,226.,x)*(1.-smoothstep(112.,163.,z));
   grass=mix(grass,sand*mix(vec3(1.2,1.4,1.26),vec3(1.42,1.19,.93),dunes),f.z*.89);
   float ruts=1.-.14*exp(-pow(abs(d-.97)*3.,2.));
   float verge=smoothstep(1.56,2.32,d);
   vec3 path=sand*vec3(1.,1.04,1.15)*ruts;
   float town=max(abs(pos.x)-57.,abs(pos.z-52.)-42.);
   float royal=max(abs(pos.x)-36.,abs(pos.z-154.)-60.);
   vec2 court=pos.xz-vec2(0.,184.);
   float paved=1.-smoothstep(0.,.68,min(royal,town));
   vec2 slab=.009+.481*abs(fract(pos.xz*.11)*2.-1.);
   vec3 stones=texture2D(paving,slab+vec2(0.,.5)).rgb;
   vec3 brick=texture2D(paving,slab+.5).rgb;
   vec3 tiles=mix(stones,brick*1.22,1.-smoothstep(.0,.15,town));
   float edge=dist;
   float pavingEdge=1.-smoothstep(2.3,2.43,edge);
   path=mix(path,tiles,paved);
   if(edge>2.12&&paved>.5) path=stones*.78;
   vec3 base=mix(path,grass,mix(verge,1.-pavingEdge,paved));
   if(f.x<5. && dist>2.39){
    float swell=ripple(pos.xz,breeze);
    float shore=f.x+.27*swell+.13*sin(z*2.4+x*.8+breeze);
    vec3 deep=z<0.?vec3(.021,.21,.24):vec3(.018,.33,.48);
    vec3 aqua=mix(deep,vec3(.25,.66,.54),smoothstep(-6.,-.2,shore));
    aqua+=swell*.106+smoothstep(.54,.71,swell)*.48;
    aqua+=vec3(.11,.13,.16)*pow(1.-abs(normalize(cameraPosition-pos).y),4.);
    aqua+=.25*(1.-smoothstep(.04,.24,abs(shore+.51)));
    vec3 wet=base*vec3(.61,.73,.84);
    base=mix(mix(aqua,wet,smoothstep(-.22,.04,shore)),base,smoothstep(.06,3.,shore));
   }
   if(length(court)<7.4)base=stones;
   if(length(court)<6.35)base=texture2D(paving,.25+court*.0375).rgb;
   base*=texture2D(shadeMap,vec2(.5)+pos.xz*vec2(.001,-.001)).rgb;
   ${posts.map(({x,z},i)=>`
   if(works>${i}.0){
    vec2 site=pos.xz-vec2(${x}.0,${z}.0);
    float rad=length(site)+.24*sin(2.8*site.y)+.22*sin(site.x*3.1)+.28*(green.g-.24);
    float border=7.5*smoothstep(0.,1.,works-${i}.0);
    vec3 soil=${['sand*vec3(.82,.58,.40)','mix(stones,vec3(.28,.22,.21),.42)','sand*vec3(1.02,.89,.63)'][i]};
    float tracks=1.-.105*exp(-pow(abs(abs(site.x)-.64)*7.,2.))*smoothstep(-1.,2.,site.y);
    base=mix(base,soil*tracks,1.-smoothstep(border-1.,border,rad));
   }`).join('')}
   diffuseColor.rgb=base;
  `)
 }
 // Keep the dense grid only around the rider. All tiles share the vertex and normal buffers.
 const terrain=[]
 const segments=ground.parameters.widthSegments,chunk=40
 for(let j=0;j<segments;j+=chunk)for(let i=0;i<segments;i+=chunk){
  const patch=new T.BufferGeometry(),indices=[]
  for(let [key,attr] of Object.entries(ground.attributes))patch.setAttribute(key,attr)
  for(let v=j;v<j+chunk;v++)for(let u=i;u<i+chunk;u++){
   const a=v*(segments+1)+u,b=a+segments+1
   indices.push(a,b,a+1,b,b+1,a+1)
  }
  patch.setIndex(indices)
  const center=new T.Vector3().fromBufferAttribute(vertices,(j+chunk/2)*(segments+1)+i+chunk/2)
  patch.boundingSphere=new T.Sphere(center,92)
  const mesh=new T.Mesh(patch,mat);mesh.receiveShadow=true
  scene.add(mesh);terrain.push(mesh)
 }
 const flowerMap=texture('grove.png')
 const {trees,solids,cacti,clusters,ripple,rnd,timber}=plantValley(scene,shade)
 const grove=cactusGrove(scene,cacti)
 const updateForest=forest(scene,trees,breeze)
 aoMap.needsUpdate=true
 const range={value:44}
 let foliage=new T.MeshBasicMaterial({map:flowerMap,alphaTest:.43,side:T.DoubleSide})
 foliage.defines={COLUMNS:'2.0'}
 foliage.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze
  shader.uniforms.range=range
  shader.vertexShader='uniform float breeze,range;attribute float kind;attribute vec3 brush; varying float fade;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   float size=instanceMatrix[1][1];
   float dist=-mvPosition.z;
   fade=smoothstep(1.25,3.2,dist)*(1.-smoothstep(range-12.,range,length(mvPosition.xyz)));
   if(abs(mvPosition.x)<size*.5+.58 && dist<3.5)fade=0.;
   if(fade==0.){gl_Position=vec4(0.,0.,-2.,1.);return;}
   vec3 origin=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
   vec3 right=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);
   float gust=sin(breeze*1.62+origin.x*.41+origin.z*.58)+.34*sin(breeze*3.09+origin.z*.73);
   float bend=gust*position.y*.039;
   // Pin roots to the soil. A curved stem stays down briefly and springs back after the wheel passes.
   float recovery=smoothstep(.55,2.34,breeze-brush.z);
   vec2 push=brush.xy*(1.-recovery+.11*sin(8.*recovery)*sin(3.14159*recovery));
   float h=position.y;
   vec2 lean=push*h*(.56+.44*h);
   vec3 stem=vec3(lean.x,h*(1.-.84*dot(push,push)*(.52+.48*h)),lean.y);
   mvPosition=viewMatrix*vec4(origin+(right*(position.x*instanceMatrix[0][0]+bend)+stem)*size,1.);
   gl_Position=projectionMatrix*mvPosition;
   vec2 cell=vec2(mod(kind,COLUMNS),COLUMNS-1.-floor(kind/COLUMNS));
   vMapUv=(cell+.012+uv*.976)/COLUMNS;
  `)
  shader.fragmentShader='varying float fade;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
   if(fade<.998&&fade<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
   #include <alphatest_fragment>
  `)
 }
 const regional=foliage.clone()
 regional.map=texture('shorelife.webp')
 regional.defines=foliage.defines
 regional.onBeforeCompile=foliage.onBeforeCompile
 const herbs=foliage.clone()
 herbs.map=texture('understory.webp')
 herbs.defines={COLUMNS:'4.0'}
 herbs.onBeforeCompile=foliage.onBeforeCompile
 const groups=[],matrix=new T.Matrix4(),tint=new T.Color()
 for(let plants of clusters.values()){
  const material=plants[0].type>=firstHerb?herbs:plants[0].type<4?foliage:regional
  let geo=new T.PlaneGeometry(1,1,1,4).translate(0,.5,0)
  plants.bend=new T.InstancedBufferAttribute(new Float32Array(plants.length*3),3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('brush',plants.bend)
  geo.setAttribute('kind',new T.InstancedBufferAttribute(Float32Array.from(plants,v=>material===herbs?v.type-firstHerb:v.type%4),1))
  let mesh=new T.InstancedMesh(geo,material,plants.length)
  plants.forEach(({x,y,z,h},i)=>{
   const sign=rnd()<.5?-1:1,width=material===herbs?1.03+rnd()*.49:.91+rnd()*.23
   mesh.setMatrixAt(i,matrix.makeScale(sign*width,h,1).setPosition(x,y,z))
   mesh.setColorAt(i,tint.setScalar(material===herbs?.55+rnd()*.51:.71+rnd()*.46))
  })
  plants.mesh=mesh
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=7
  scene.add(mesh);groups.push(mesh)
 }
 // Only retain the small set of plant and ground vertices touched by the three work sites.
 const patches=posts.map(post=>{
  /// <summary>Find the local footprint of the clearing.</summary>
  const distance=a=>Math.hypot(a.x-post.x,a.z-post.z)
  const soil=[],cover=[]
  for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),z=vertices.getZ(i)
   if(Math.hypot(x-post.x,z-post.z)<11)soil.push({i,x,z})
  }
  for(const plants of clusters.values())plants.forEach((plant,i)=>{
   const d=distance(plant)
   if(d<10)cover.push({plant,d,mesh:plants.mesh,i})
  })
  return {soil,cover,trees:trees.filter(p=>distance(p)<10).map(plant=>({plant,d:distance(plant)}))}
 })
 let revision=0,cutting=false
 /// <summary>Update just the disturbed ground, remove foliage and invalidate collision paths on completion or slot change.</summary>
 function setWorks(value,cut=false){
  const old=works.value
  if(old===value&&cutting===cut)return
  gradeSites(value)
  const normals=ground.attributes.normal
  for(const [index,patch] of patches.entries()){
   const u=clamp(value-index)
   if(u===clamp(old-index)&&!(index===0&&cutting!==cut))continue
   const radius=7.5*u*u*(3-2*u)
   for(const {i,x,z} of patch.soil){
    vertices.setY(i,height(x,z))
    const normal=new T.Vector3(height(x-.5,z)-height(x+.5,z),1,height(x,z-.5)-height(x,z+.5)).normalize()
    normals.setXYZ(i,normal.x,normal.y,normal.z)
    vertices.addUpdateRange(3*i,3);normals.addUpdateRange(3*i,3)
   }
   for(const {plant,d} of patch.trees){
    const hidden=(cut&&plant===timber)||d<radius*1.18
    if(!!plant.cleared!==hidden){plant.cleared=hidden;revision++}
   }
   for(const {plant,d,mesh,i} of patch.cover){
    plant.cleared=d<radius
    mesh.getMatrixAt(i,matrix)
    matrix.elements[13]=plant.cleared?-50:height(plant.x,plant.z)-.035
    mesh.setMatrixAt(i,matrix);mesh.instanceMatrix.needsUpdate=true
   }
  }
  vertices.needsUpdate=normals.needsUpdate=true
  if(Math.floor(old)!==Math.floor(value))indexScenery(trees,solids,cacti)
  works.value=value;cutting=cut
 }
 let water=new T.Mesh(new T.PlaneGeometry(18.6,880).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:{t:{value:0},haze:{value:scene.background}},
  vertexShader:'varying vec3 p; void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:waves+`uniform float t;uniform vec3 haze;varying vec3 p;
  void main(){
    float d=length(cameraPosition-p);
    float wave=ripple(p.xz,t);
    float edge=smoothstep(5.,9.3,abs(p.x-136.)+wave*.16);
    vec3 c=mix(vec3(.018,.34,.39),vec3(.27,.71,.58),edge)+.108*wave;
    c+=smoothstep(.51,.69,wave)*.48+pow(1.-abs(normalize(cameraPosition-p).y),5.)*vec3(.15,.19,.24);
    gl_FragColor=vec4(mix(c,haze,smoothstep(35.,106.,d)),1.);
    #include <colorspace_fragment>
  }`
 }))
 water.position.set(136,-.16,0);scene.add(water)
 /// <summary>Update the active part of the valley without scanning distant plant instances.</summary>
 function update(camera,t,dusk,lite){
  sky.position.copy(camera.position);sky.position.y+=62
  sky.material.color.setRGB(1-dusk*.6,1-dusk*.58,1-dusk*.32)
  foliage.color.setRGB(1-dusk*.58,1-dusk*.55,1-dusk*.35)
  regional.color.copy(foliage.color);herbs.color.copy(foliage.color)
  for(let m of terrain)m.visible=camera.position.distanceToSquared(m.geometry.boundingSphere.center)<(lite?66564:110224)
  grove.update(camera,lite)
  breeze.value=t;updateForest(camera,lite,revision);ripple(camera,t,dusk,lite)
  water.material.uniforms.t.value=t
  range.value=lite?31:46
  for(const mesh of groups)mesh.visible=camera.position.distanceToSquared(mesh.boundingSphere.center)<(range.value+mesh.boundingSphere.radius-6)**2
 }
 return {update,setWorks,clusters,visit:grove.visit,timber,brush:(x,z,p)=>brushFlowers(clusters,x,z,p,performance.now()/1000)}
}
