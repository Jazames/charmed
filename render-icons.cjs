// Serve modules to an offline Playwright page from this checkout.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const fs=require('node:fs')
const path=require('node:path')
/// <summary>Render inventory portraits from the same character rigs and materials used in the valley.</summary>
async function renderIcons(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update',
  '--host-resolver-rules=MAP * ~NOTFOUND']})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  await page.context().setOffline(true)
  const root=path.resolve('game'),url='http://127.0.0.1:4173'
  await page.route('**/*',route=>{
   const req=new URL(route.request().url()),file=path.resolve(root,req.pathname.slice(1))
   if(req.origin!==url||!file.startsWith(root+path.sep))return route.abort()
   return route.fulfill({path:file,contentType:file.endsWith('mjs')?'text/javascript':undefined})
  })
  await page.goto(url+'/rules.mjs')
  const classicOnly=process.argv.includes('--classic-only')
  const pictures=await page.evaluate(async({wardrobeOnly,friendsOnly,classicOnly})=>{
   const T=await import('./vendor/three.module.js')
   const {createPlayer}=await import('./player/player.mjs')
   const {pet,release}=await import('./art.mjs'),{animals,fresh,styles,colors}=await import('./rules.mjs')
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
   const camera=new T.OrthographicCamera(-.985,.985,1.25,-1.25,.01,20)
   const scene=new T.Scene(),key=new T.DirectionalLight('#fff0da',2.45)
   key.position.set(-4,7,6);scene.add(key,new T.HemisphereLight('#fffaff','#ffdac5',1.63))
   const model=new T.Group()
   scene.add(model)
   renderer.setSize(160,204)
   camera.position.set(1.6,1.78,7);camera.lookAt(0,1.158,0)
   // Each style has a transparent 4 × 3 sheet. Skin, hair and trims keep their
   // original colors while the actual 3D fabric changes for each swatch.
   const sheet=document.createElement('canvas')
   sheet.width=640;sheet.height=612
   const ctx=sheet.getContext('2d')
   const wardrobe=friendsOnly?[]:styles.map((_,style)=>{
    ctx.clearRect(0,0,sheet.width,sheet.height)
    colors.forEach((_,color)=>{
     createPlayer(model,{...fresh(),style,color,cut:[0,1,3,2][style%4],skin:style%4,hair:style%5},false)
     renderer.render(scene,camera)
     ctx.drawImage(renderer.domElement,color%4*160,Math.floor(color/4)*204)
     release(model)
    })
    return sheet.toDataURL('image/webp',.92).split(',')[1]
   })
   if(wardrobeOnly)return {wardrobe}
   // Render at twice the icon size so fine markings and whiskers survive downsampling.
   renderer.setSize(336,336)
   sheet.width=sheet.height=168
   const guide=document.createElement('canvas'),page=guide.getContext('2d')
   const order=[
    0,3,4,33,32,14,15,45,47,34,
    1,2,13,12,27,9,31,28,26,20,
    8,29,10,11,48,22,21,23,24,25,
    18,49,46,19,30,17,16,40,41,42,
    5,6,7,36,35,37,38,39,43,44
   ]
   if(animals.length!==order.length||animals.some(a=>!order.includes(a.id)))throw Error('Update the wildlife lineup')
   const columns=10,header=118
   guide.width=columns*240;guide.height=header+Math.ceil(order.length/columns)*256
   page.fillStyle='#ddd7c7';page.fillRect(0,0,guide.width,guide.height)
   page.fillStyle='#19443e';page.fillRect(0,0,guide.width,header)
   page.textAlign='center'
   page.fillStyle='#f3c877';page.font='bold 22px Arial';page.fillText('C H A R M E D',142,68)
   page.fillStyle='#fff6de';page.font='bold 54px Georgia';page.fillText('Wildlife guide',guide.width/2,74)
   page.font='24px Georgia';page.fillText(animals.length+' species',guide.width-130,68)
   /// <summary>Place the same WebGL frame in the field guide at print resolution.</summary>
   function illustrate(a){
    const cell=order.indexOf(a.id),x=cell%columns*240,y=header+Math.floor(cell/columns)*256
    page.fillStyle='#faf6ed';page.fillRect(x,y,239,255)
    page.drawImage(renderer.domElement,x+12,y+3,216,216)
    page.fillStyle='#25423b';page.font='bold 21px Arial'
    page.fillText(a.label.slice(a.label.indexOf(' ')+1),x+120,y+239)
   }
   if(classicOnly){
    const {selectAnimalStyle}=await import('./animalStyle.mjs')
    selectAnimalStyle({realisticAnimals:false})
   }
   const friends=animals.map(a=>{
    const friend=pet(model,a)
    friend.userData.pose(.21,.65)
    const h=friend.userData.height
    const low=[8,18,19,22,24,25,29,30,46,48].includes(a.id)
    const showTail=[10,14,15,17,23,43,44].includes(a.id)
    const angle=a.id===49?-10:showTail?6.6:a.id===25?-2.5:low?-6.2:-5.1
    key.position.x=showTail?4:-4
    if(classicOnly)camera.position.set(-4.1,h*.48+2.22,7)
    else camera.position.set(angle,h*.48+(low?5.25:1.56),7)
    camera.lookAt(0,h*.48,0)
    camera.updateMatrixWorld()
    // Include curved necks, tapered ears and tails in the crop at the chosen pose.
    const box=new T.Box3(),vertex=new T.Vector3()
    for(const mesh of friend.children){
     const count=mesh.geometry.attributes.position.count
     const transform=new T.Matrix4()
     for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,transform)
      transform.premultiply(camera.matrixWorldInverse)
      for(let j=0;j<count;j++)box.expandByPoint(mesh.getVertexPosition(j,vertex).applyMatrix4(transform))
     }
    }
    const {x,y}=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
    const half=Math.max(size.x,size.y)*.55
    Object.assign(camera,{left:x-half,right:x+half,top:y+half,bottom:y-half})
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    if(!classicOnly)illustrate(a)
    ctx.clearRect(0,0,168,168)
    ctx.drawImage(renderer.domElement,0,0,168,168)
    release(model)
    return sheet.toDataURL('image/webp',.95).split(',')[1]
   })
   if(classicOnly)return {'friends/classic':friends}
   const lineup=guide.toDataURL('image/jpeg',.94).split(',')[1]
   return friendsOnly?{friends,lineup}:{wardrobe,friends,lineup}
  },{wardrobeOnly:process.argv.includes('--wardrobe-only'),classicOnly,friendsOnly:classicOnly||process.argv.includes('--friends-only')})
  if(errors.length)throw Error(errors.join('\n'))
  if(pictures.lineup){
   fs.mkdirSync('docs',{recursive:true})
   fs.writeFileSync('docs/wildlife-lineup.jpg',Buffer.from(pictures.lineup,'base64'))
   delete pictures.lineup
  }
  for(const [name,images] of Object.entries(pictures)){
   fs.mkdirSync('game/'+name,{recursive:true})
   images.forEach((data,i)=>fs.writeFileSync('game/'+name+'/'+i+'.webp',Buffer.from(data,'base64')))
   console.log(name,images.length)
  }
 }finally{await browser.close()}
}
renderIcons()
