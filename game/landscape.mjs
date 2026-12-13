import * as T from './vendor/three.module.js'
import {sites,clear} from './world.mjs'
const clamp=x=>Math.max(0,Math.min(1,x)),{sin,cos,abs}=Math
const bridges=[-72,-32,5,34,72]
/// <summary>Distance to the winding main lane and its tributaries.</summary>
export function lane(z){return 3.6*sin((z-45)*.123)+1.55*sin((z-45)*.29)}
export function road(x,z){
 let cross=99
 for(let b of bridges)cross=Math.min(cross,abs(z-b-3.2*sin((x-34)*.12)*clamp((abs(x-34)-6)/10)))
 return Math.min(abs(x-lane(z)),abs(x+47-4*sin(z*.15)),abs(x-54-3*sin(z*.13)),cross,Math.hypot(x,z-46)*.32,Math.hypot(x-14,z-17)*.58)
}
/// <summary>Rolling terrain with level town foundations and bridge approaches.</summary>
export function height(x,z){
 let river=abs(x-34)
 let rise=clamp((Math.max(abs(x)-23,abs(z-30)-44))/15)*clamp((river-6)/14)
 let hill=1.45*sin(x*.112+z*.071)+1.04*cos(z*.127-x*.08)+.44*sin(x*.2+z*.15)
 let ridge=Math.max(0,Math.max(abs(x),abs(z))-93)
 return rise*(hill+1.6)+ridge*.31*(1+.57*sin(x*.22+z*.13))-.65*clamp((4.9-river)/1.3)
}
/// <summary>Match wheels to the wooden bridge surface.</summary>
export function surface(x,z){
 return abs(x-34)<6.4&&bridges.some(b=>abs(z-b)<3.5)?.14:height(x,z)
}
/// <summary>Load one painted atlas while retaining sRGB color.</summary>
export function texture(url){
 let map=new T.TextureLoader().load(url)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
/// <summary>Surround the player with a horizon, a continuous terrain mesh and instanced plant clusters.</summary>
export function landscape(scene){
 let seed=3456
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let skyMap=texture('sky.png')
 skyMap.wrapS=T.MirroredRepeatWrapping;skyMap.repeat.x=2
 const sky=new T.Mesh(new T.CylinderGeometry(170,170,217,96,1,true),new T.MeshBasicMaterial({side:T.BackSide,map:skyMap,fog:false,depthWrite:false}))
 sky.renderOrder=-10;sky.rotation.y=.61;scene.add(sky)
 let ground=new T.PlaneGeometry(250,250,206,206).rotateX(-Math.PI/2)
 let vertices=ground.attributes.position,attrs=[]
 for(let i=0;i<vertices.count;i++){
  let x=vertices.getX(i),z=vertices.getZ(i)
  vertices.setY(i,height(x,z))
  attrs.push(road(x,z),clamp((-z-50)/12)*clamp((36-abs(x))/9),clamp((x-44)/11)*clamp((z+37)/12))
 }
 ground.setAttribute('field',new T.Float32BufferAttribute(attrs,3));ground.computeVertexNormals()
 let paving=texture('paving.png'),atlas=texture('land.png'),ao=document.createElement('canvas')
 ao.width=ao.height=1024
 let pen=ao.getContext('2d');pen.fillStyle='white';pen.fillRect(0,0,1024,1024)
 /// <summary>Bake soft contact and directional shadows once.</summary>
 function shade(x,z,w,h,strength){
  pen.save();pen.translate(512+x*4.096,512+z*4.096);pen.scale(w*4.096,h*4.096)
  let gr=pen.createRadialGradient(0,0,0,0,0,1)
  gr.addColorStop(0,'rgba(5,20,48,'+strength+')');gr.addColorStop(.64,'rgba(10,26,49,'+strength*.66+')');gr.addColorStop(1,'rgba(12,28,55,0)')
  pen.fillStyle=gr;pen.fillRect(-1,-1,2,2);pen.restore()
 }
 let aoMap=new T.CanvasTexture(ao)
 let mat=new T.MeshLambertMaterial()
 mat.onBeforeCompile=shader=>{
  shader.uniforms.paving={value:paving};shader.uniforms.paint={value:atlas};shader.uniforms.shadeMap={value:aoMap}
  shader.vertexShader='attribute vec3 field; varying vec3 f; varying vec3 pos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nf=field;pos=position;')
  shader.fragmentShader='uniform sampler2D paint,shadeMap,paving; varying vec3 f,pos;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=pos.xz*.124;
   vec2 tileUV=.008+.482*abs(fract(uv)*2.-1.);
   vec3 green=texture2D(paint,tileUV+vec2(0.,.5)).rgb;
   vec3 sand=texture2D(paint,tileUV+.5).rgb;
   float d=f.x+.14*sin(7.*pos.x+pos.z)+.13*sin(8.*pos.z)+.72*(green.g-.22);
   vec3 grass=green*vec3(.79,1.,1.42)*(.90+.12*sin(pos.x*.6+pos.z*.32)+.1*cos(pos.z*.81));
   grass=mix(grass,vec3(.86,.91,1.)*(.8+.3*green.g),f.y);
   grass=mix(grass,sand*vec3(1.2,1.4,1.26),f.z*.89);
   float ruts=1.-.14*exp(-pow(abs(d-.97)*3.,2.));
   float verge=smoothstep(1.56,2.32,d);
   vec3 path=sand*vec3(1.,1.04,1.15)*ruts;
   float town=max(abs(pos.x)-21.,abs(pos.z-10.)-18.);
   float royal=max(abs(pos.x)-9.,abs(pos.z-42.)-14.);
   vec2 court=pos.xz-vec2(0.,46.);
   float paved=1.-smoothstep(0.,.68,min(royal,town));
   vec2 slab=.008+.482*fract(pos.xz*.22);
   vec3 stones=texture2D(paving,slab+vec2(0.,.5)).rgb;
   vec3 brick=texture2D(paving,slab+.5).rgb;
   vec3 tiles=mix(stones,brick*1.22,1.-smoothstep(.0,.15,town));
   float edge=mix(f.x,abs(pos.x-3.6*sin((pos.z-45.)*.123)-1.55*sin((pos.z-45.)*.29)),step(28.5,pos.z)*step(pos.z,42.)*step(abs(pos.x),7.));
   float pavingEdge=1.-smoothstep(2.15,2.32,edge);
   path=mix(path,tiles,paved);
   if(edge>1.91&&paved>.5) path=stones*.78;
   vec3 base=mix(path,grass,mix(verge,1.-pavingEdge,paved));
   if(length(court)<5.8)base=stones;
   if(length(court)<4.65)base=texture2D(paving,.25+court*.051).rgb;
   diffuseColor.rgb=base*texture2D(shadeMap,vec2(.5)+pos.xz*vec2(.004,-.004)).rgb;
  `)
 }
 scene.add(new T.Mesh(ground,mat))
 let trees=texture('grove.png'),clusters=new Map()
 /// <summary>Index nearby foliage in cells for frustum culling and distance fading.</summary>
 function plant(x,z,h,type){
  let key=Math.floor(x/22)+'/'+Math.floor(z/22)+'/'+(type<2)
  if(!clusters.has(key))clusters.set(key,[])
  clusters.get(key).push({x,z,h,type,y:height(x,z)-.035})
  if(type<2){shade(x+.3*h,z-.14*h,.57*h,.37*h,.48);shade(x,z,1.4,1,.49)}
  else if(h>.56)shade(x,z,.63*h,.37*h,.42)
 }
 for(let i=0;i<850;i++){
  let x=rnd()*214-107,z=rnd()*214-107
  if(abs(x-34)<6||road(x,z)<4||!clear(x,z)||sites.some(a=>Math.hypot(x-a.x,z-a.z)<4)||abs(x)<15&&z>33&&z<76||abs(x)<23&&z>-10&&z<32||x>44&&z>-36)continue
  plant(x,z,4+rnd()*6,z>47&&x<0||rnd()<.12?1:0)
 }
 for(let [x,z] of [[-10,38],[8,32],[-10,25],[13,33],[-15,8],[6,-3],[12,47],[-13,49],[21,19],[-4,55]])plant(x,z,6+rnd()*3,z>24?1:0)
 for(let i=0;i<6200;i++){
  let x=rnd()*193-96,z=rnd()*193-96,d=road(x,z)
  if(Math.hypot(x,z-46)<6||d<2.55||abs(x-34)<5||z<-57&&abs(x)<30||x>45&&z>-32||sites.some(a=>Math.hypot(x-a.x,z-a.z)<2))continue
  let field=x<-25&&z>0&&z<45
  plant(x,z,(field?.75:.24)+rnd()*(field?.84:.48),field&&rnd()<.8?2:3)
 }
 for(let j=0;j<1200;j++){
  let z=rnd()*35+12,dist=2.6+rnd()**2*7,x=lane(z)+(rnd()<.5?-1:1)*dist
  if(Math.hypot(x,z-46)<6||Math.abs(x)<4.2&&z>26||road(x,z)<2.55||sites.some(a=>Math.hypot(x-a.x,z-a.z)<2.4))continue
  let tall=dist>3.65&&rnd()>.26&&z>26
  plant(x,z,tall?.95+rnd()*.83:.22+rnd()*.43,tall?2:3)
 }
 for(let [x,z] of [[16,10],[-16,18],[-11,-4],[11,-6],[20,27],[-21,30],[0,56]])shade(x+1,z,8,6,.61)
 aoMap.needsUpdate=true
 let foliage=new T.MeshBasicMaterial({map:trees,alphaTest:.43,side:T.DoubleSide})
 foliage.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float kind; varying float fade;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   float size=instanceMatrix[1][1];
   float dist=-mvPosition.z;
   fade=smoothstep(1.1,2.65,dist);
   if(abs(mvPosition.x)<size*.5+.58 && dist<5.35)fade=0.;
   if(kind<2. && dist<4. && abs(mvPosition.x)<size*.6)fade=0.;
   if(fade==0.){gl_Position=vec4(0.,0.,-2.,1.);return;}
   vec3 origin=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
   vec3 right=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);
   mvPosition=viewMatrix*vec4(origin+right*position.x*size*instanceMatrix[0][0]+vec3(0.,position.y*size,0.),1.);
   gl_Position=projectionMatrix*mvPosition;
   vMapUv=vec2(mod(kind,2.),1.-floor(kind/2.))*.5+.006+uv*.488;
  `)
  shader.fragmentShader='varying float fade;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','if(fade<.2)discard;\n#include <alphatest_fragment>')
 }
 let groups=[]
 for(let plants of clusters.values()){
  let geo=new T.PlaneGeometry(1,1).translate(0,.5,0)
  geo.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(plants.map(v=>v.type)),1))
  let mesh=new T.InstancedMesh(geo,foliage,plants.length)
  plants.forEach(({x,y,z,h,type},i)=>{
   mesh.setMatrixAt(i,new T.Matrix4().makeScale((rnd()<.5?-1:1)*(.91+rnd()*.23),h,1).setPosition(x,y,z))
   mesh.setColorAt(i,new T.Color().setScalar(.71+rnd()*.46))
  })
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=7
  scene.add(mesh);groups.push([mesh,plants[0].type<2?108:49])
 }
 let water=new T.Mesh(new T.PlaneGeometry(9.3,220).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:{t:{value:0},haze:{value:scene.background}},
  vertexShader:'varying vec3 p; void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`uniform float t;uniform vec3 haze;varying vec3 p;
  void main(){
    float d=length(cameraPosition-p);
    float wave=sin(p.x*6.+t+sin(p.z*12.-t))+sin(p.z*23.+t*2.+sin(p.x*8.));
    float edge=smoothstep(2.,4.6,abs(p.x-34.)+wave*.16);
    vec3 c=mix(vec3(.018,.34,.39),vec3(.27,.71,.58),edge)+.052*wave;
    c+=smoothstep(1.7,2.,wave)*.52+pow(1.-abs(normalize(cameraPosition-p).y),5.)*vec3(.26,.29,.38);
    gl_FragColor=vec4(mix(c,haze,smoothstep(35.,106.,d)),1.);
    #include <colorspace_fragment>
  }`
 }))
 water.position.set(34,-.16,0);scene.add(water)
 return (camera,t,dusk)=>{
  sky.position.copy(camera.position);sky.position.y+=43
  sky.material.color.setRGB(1-dusk*.6,1-dusk*.58,1-dusk*.32)
  water.material.uniforms.t.value=t
  for(let [mesh,r] of groups)mesh.visible=camera.position.distanceToSquared(mesh.boundingSphere.center)<r*r
 }
}