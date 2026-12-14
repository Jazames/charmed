// Run with the local static server listening on 4173. Playwright is only used offline.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const fs=require('node:fs')
/// <summary>Render inventory portraits from the same character rigs and materials used in the valley.</summary>
async function renderIcons(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage()
  await page.goto('http://127.0.0.1:4173/rules.mjs')
  const pictures=await page.evaluate(async wardrobeOnly=>{
   const T=await import('./vendor/three.module.js')
   const {createPlayer}=await import('./player/player.mjs')
   const {pet,release}=await import('./art.mjs'),{animals,fresh,styles,colors}=await import('./rules.mjs')
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
   const camera=new T.OrthographicCamera(-.985,.985,1.25,-1.25,.01,20)
   const scene=new T.Scene(),key=new T.DirectionalLight('#fff0da',2.45)
   key.position.set(-4,7,6);scene.add(key,new T.HemisphereLight('#fffaff','#ffdac5',1.63))
   const model=new T.Group()
   scene.add(model)
   /// <summary>Render one pose to a transparent thumbnail, then dispose its private buffers.</summary>
   function render(){
    renderer.render(scene,camera)
    const icon=renderer.domElement.toDataURL('image/webp',.93).split(',')[1]
    release(model)
    return icon
   }
   renderer.setSize(160,204)
   camera.position.set(1.6,1.78,7);camera.lookAt(0,1.158,0)
   // Each style has a transparent 4 × 3 sheet. Skin, hair and trims keep their
   // original colors while the actual 3D fabric changes for each swatch.
   const sheet=document.createElement('canvas')
   sheet.width=640;sheet.height=612
   const ctx=sheet.getContext('2d')
   const wardrobe=styles.map((_,style)=>{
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
   renderer.setSize(168,168)
   const friends=animals.map(a=>{
    const friend=pet(model,a)
    friend.userData.pose(.21,.65)
    const h=friend.userData.height
    camera.position.set(-3.72,h*.48+2.22,7)
    camera.lookAt(0,h*.48,0)
    camera.updateMatrixWorld()
    // Include curved necks, tapered ears and tails in the crop at the chosen pose.
    const box=new T.Box3(),transform=new T.Matrix4(),vertex=new T.Vector3()
    for(let mesh of friend.children){
     const positions=mesh.geometry.attributes.position
     for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,transform)
      transform.premultiply(camera.matrixWorldInverse)
      for(let k=0;k<positions.count;k++)box.expandByPoint(vertex.fromBufferAttribute(positions,k).applyMatrix4(transform))
     }
    }
    const {x,y}=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
    const half=Math.max(size.x,size.y)*.55
    Object.assign(camera,{left:x-half,right:x+half,top:y+half,bottom:y-half})
    camera.updateProjectionMatrix()
    return render()
   })
   return {wardrobe,friends}
  },process.argv.includes('--wardrobe-only'))
  for(let [name,images] of Object.entries(pictures)){
   fs.mkdirSync('game/'+name,{recursive:true})
   images.forEach((data,i)=>fs.writeFileSync('game/'+name+'/'+i+'.webp',Buffer.from(data,'base64')))
   console.log(name,images.length)
  }
 }finally{await browser.close()}
}
renderIcons()
