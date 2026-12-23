// Run offline with Playwright and a clean browser context, using only the game's own assets.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const path=require('node:path')

/// <summary>Exercise the real boot sequence and check that a skip cannot start a ride.</summary>
async function checkCredit(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-networking']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}})
  const root=path.resolve('game'),url=new URL('http://127.0.0.1:4173/')
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(!r.ok())errors.push(r.url())})
  await page.context().setOffline(true)
  let releaseBoot
  const boot=new Promise(resolve=>{releaseBoot=resolve})
  await page.route('**/*',async route=>{
   const req=new URL(route.request().url())
   if(req.pathname==='/main.mjs')await boot
   const file=path.resolve(root,decodeURIComponent(req.pathname.slice(1))||'index.html')
   if(req.origin!==url.origin||!file.startsWith(root+path.sep))return route.abort()
   return route.fulfill({path:file,contentType:file.endsWith('mjs')?'text/javascript':undefined})
  })
  await page.addInitScript(()=>{
   window.pad={id:'test',index:0,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]}
   navigator.getGamepads=()=>[pad]
  })
  const intro=page.locator('#credit'),menu=page.locator('#menu')
  const speaker=page.locator('#creditSound'),track=intro.locator('audio')
  /// <summary>Wait for the first painted credit, before testing an input.</summary>
  async function open(first=false){
   await page.goto(url.href,{waitUntil:'commit'})
   if(first){
    await speaker.waitFor()
    assert.equal(await intro.locator('canvas').getAttribute('width'),null)
    assert.equal(await speaker.getAttribute('aria-label'),'Unmute')
    await speaker.click()
    assert.equal(await speaker.getAttribute('aria-label'),'Mute')
    releaseBoot()
   }
   await page.waitForSelector('#credit canvas[width]')
   assert.match(await intro.getAttribute('aria-label'),/A girl dad with a slop cannon and three opinionated daughters presents/)
   assert.ok(await menu.evaluate(m=>m.inert))
  }
  /// <summary>Read the actual pixels to distinguish paper, paint and a partly cleared menu.</summary>
  async function stage(wanted){
   await page.waitForFunction(wanted=>{
    const canvas=document.querySelector('#credit canvas')
    if(!canvas)return false
    const c=canvas.getContext('2d')
    const sample=(x,y)=>c.getImageData(canvas.width*x,canvas.height*y,1,1).data
    if(wanted==='paint'){
     // The tumbling flowers can cover any one spot.
     let pink=0,green=0
     for(let i=1;i<=9;i++){
      const [r,g,b]=sample(i/10,.49)
      if(r>200&&g<120&&b>90)pink++
      if(r<180&&g>180&&b<120)green++
     }
     return pink>=2&&green>=2
    }
    if(wanted==='wipe')return sample(.5,.02)[3]===0&&sample(.5,.96)[3]>240
   },wanted,{timeout:10000})
  }
  /// <summary>Confirm that the underlying flower screen is ready with its default selection.</summary>
  async function flowers(pointer=false){
   await intro.waitFor({state:'detached',timeout:12000})
   assert.ok(await speaker.isVisible())
   assert.equal(await menu.getAttribute('data-screen'),'slots')
   assert.equal(await menu.evaluate(m=>m.inert),false)
   const selected=await page.locator('.grid .focus').getAttribute('aria-label')
   if(pointer)assert.match(selected,/^(Tulip|Sunflower|Blossom) Start$/)
   else assert.equal(selected,'Tulip Start')
   assert.equal(await page.evaluate(()=>localStorage.getItem('charmed.v1.0')),null)
  }
  await open(true)
  const start=await page.evaluate(()=>performance.now())
  await page.waitForFunction(()=>document.querySelector('#credit audio')?.readyState>=2)
  await page.waitForFunction(()=>document.querySelector('#credit audio')?.currentTime>.12,null,{timeout:2000})
  assert.ok(await track.evaluate(a=>!a.paused&&a.currentTime<.69),'First pencil stroke should be playing')
  assert.equal(await speaker.getAttribute('aria-label'),'Mute')
  await speaker.click()
  assert.ok(await track.evaluate(a=>a.paused))
  assert.equal(await speaker.getAttribute('aria-label'),'Unmute')
  const paused=await track.evaluate(a=>a.currentTime)
  await page.waitForFunction(t=>performance.now()-t>400,await page.evaluate(()=>performance.now()))
  await speaker.focus()
  await page.keyboard.press('Space')
  await page.waitForFunction(t=>{
   const a=document.querySelector('#credit audio')
   return a&&!a.paused&&a.currentTime>t+.3
  },paused)
  assert.ok(await menu.evaluate(m=>m.inert))
  await page.keyboard.press('m')
  assert.ok(await track.evaluate(a=>a.paused))
  await page.keyboard.press('m')
  await stage('paint')
  assert.ok(await track.evaluate(a=>!a.paused&&a.currentTime>=7.2&&a.currentTime<9.4))
  assert.ok(await page.evaluate(t=>performance.now()-t>7000,start))
  await stage('wipe')
  await flowers()
  assert.equal(await speaker.getAttribute('aria-label'),'Mute')
  await speaker.click()
  assert.equal(await speaker.getAttribute('aria-label'),'Unmute')
  await page.keyboard.press('m')
  assert.equal(await speaker.getAttribute('aria-label'),'Mute')
  await speaker.blur()
  await page.keyboard.press('Space')
  await page.waitForSelector('#menu[data-screen=create]')
  assert.ok(await speaker.isHidden())
  await page.keyboard.press('Escape')
  await flowers()
  await open()
  await page.waitForFunction(()=>document.querySelector('#credit audio')?.readyState>=2)
  if(await track.evaluate(a=>a.paused))await speaker.click()
  const audio=await track.elementHandle()
  await speaker.blur()
  await page.keyboard.press('Enter')
  await flowers()
  assert.ok(await audio.evaluate(a=>a.paused))
  await open()
  await page.evaluate(()=>pad.buttons[0].pressed=true)
  await flowers()
  await page.evaluate(()=>pad.buttons[0].pressed=false)
  await page.setViewportSize({width:390,height:750})
  await open()
  await intro.click()
  await flowers(true)
  await page.mouse.move(0,0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await open()
  assert.equal(await track.count(),0)
  assert.ok(await speaker.isVisible())
  const unchanged=await page.evaluate(async()=>{
   await document.fonts.ready
   const canvas=document.querySelector('#credit canvas')
   const frame=()=>new Promise(requestAnimationFrame)
   await frame()
   const still=canvas.toDataURL()
   for(let i=0;i<5;i++)await frame()
   return matchMedia('(prefers-reduced-motion: reduce)').matches&&canvas.toDataURL()===still
  })
  assert.ok(unchanged,'Reduced motion should keep the credit still')
  await flowers()
  assert.deepEqual(errors,[])
  console.log('Opening sound, mute, paint wipe, flower menu, controller, keyboard, pointer and reduced motion passed')
 }finally{await browser.close()}
}
checkCredit().catch(e=>{console.error(e);process.exitCode=1})
