// Run from the repository root with the same local Playwright module as picker-browser-test.cjs.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const path=require('node:path')
/// <summary>Measure navigation separately from the cost of posing and drawing the same castle.</summary>
async function profileCastle(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-networking']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:600}})
  page.on('pageerror',e=>console.error(e))
  const root=path.resolve('game')
  await page.route('**/*',route=>{
   const req=new URL(route.request().url())
   if(req.host!=='127.0.0.1')return route.abort()
   if(req.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'})
   const file=path.resolve(root,'.'+req.pathname)
   if(!file.startsWith(root+path.sep))return route.abort()
   return route.fulfill({path:file,contentType:'text/javascript'})
  })
  await page.goto('http://127.0.0.1/')
  const results=await page.evaluate(async()=>{
   const {createHall}=await import('./hall.mjs')
   const {createPlayer}=await import('./player/player.mjs')
   const {fresh,animals,garment}=await import('./rules.mjs')
   const {stepResidents}=await import('./residents.mjs')
   const {WebGLRenderer}=await import('./vendor/three.module.js')
   const renderer=new WebGLRenderer({antialias:false})
   renderer.setSize(720,450)
   const hall=createHall(),s=fresh(),hero=createPlayer(hall.scene,{...s,castleCamera:true},true)
   const gl=renderer.getContext(),pixel=new Uint8Array(4),results=[]
   const samples=[['entry',0,4],['hall',-16,-23],['court',0,-30],['baths',-23,-48],['closet',25,-24]]
   for(const count of [0,animals.length]){
    s.closet=Array.from({length:12},(_,i)=>garment(i,i))
    s.pets=animals.slice(0,count).map(a=>({id:a.id,name:'Pip'}))
    const members=hall.sync(s)
    for(const [area,x,z] of samples){
     const p={x,z,face:Math.PI,yaw:0,pitch:0,steps:0,inside:true}
     const start=performance.now()
     for(let j=0;j<600;j++)stepResidents(members,p,1/60,j/60)
     const movement=(performance.now()-start)/600
     const times=[]
     for(let j=0;j<11;j++){
      const t=performance.now()
      hall.draw(renderer,hero,p,j/30,1/30,false,1.6,()=>{},()=>{})
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(j>=3)times.push(performance.now()-t)
     }
     const {calls,triangles}=renderer.info.render
     const median=times.sort((a,b)=>a-b)[4]
     results.push({area,count,movementMs:+movement.toFixed(3),renderMs:+median.toFixed(1),calls,triangles})
    }
   }
   return results
  })
  console.table(results)
 }finally{await browser.close()}
}
profileCastle().catch(e=>{console.error(e);process.exitCode=1})
