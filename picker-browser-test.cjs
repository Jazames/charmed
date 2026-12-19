// Use PLAYWRIGHT_PATH or an installed Playwright. All game files are served in memory to an offline context.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const url=new URL('http://127.0.0.1:4173/')

/// <summary>Exercise controls on isolated saves without touching any player's flower.</summary>
async function playTest(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']})
 try{
  const page=await browser.newPage({viewport:{width:1060,height:650}})
  await page.context().setOffline(true)
  const path=require('node:path'),root=path.resolve('game')
  await page.route('**/*',route=>{
   const req=new URL(route.request().url())
   const file=path.resolve(root,decodeURIComponent(req.pathname.slice(1))||'index.html')
   if(req.origin!==url.origin||!file.startsWith(root+path.sep))return route.abort()
   return route.fulfill({path:file,contentType:file.endsWith('mjs')?'text/javascript':undefined})
  })
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push(r.status()+' '+r.url())})
  page.setDefaultTimeout(32000)
  const key='charmed.v1.0'
  const click=text=>page.locator('.grid button').filter({hasText:text}).first().click()
  const screen=id=>page.waitForSelector('#menu[data-screen='+id+'] .grid')
  const state=()=>page.evaluate(key=>{
   window.dispatchEvent(new Event('pagehide'))
   return JSON.parse(localStorage.getItem(key))
  },key)
  /// <summary>Leave the game before writing a fixture so its pagehide save cannot overwrite it.</summary>
  async function loadSlot(s){
   await page.goto(new URL('rules.mjs',url).href)
   await page.evaluate(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),[key,s])
   await page.goto(url.href)
   await page.locator('.grid button').first().click()
  }
  await page.addInitScript(()=>{
   window.pad={id:'test',index:0,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]}
   navigator.getGamepads=()=>[pad]
  })
  /// <summary>Send a fresh directional press on a standard controller.</summary>
  async function press(i){
   for(const down of [true,false])await page.evaluate(async([i,down])=>{
    pad.buttons[i].pressed=down
    await new Promise(requestAnimationFrame)
   },[i,down])
  }
  const focus=()=>page.locator('.grid .focus').innerText()
  const visible=()=>page.locator('.cell:not([inert]) button').allTextContents()
  await page.goto(new URL('rules.mjs',url).href)
  const s=await page.evaluate(async()=>{
   const {fresh}=await import('./rules.mjs')
   const {petNames}=await import('./pictures.mjs')
   return {...fresh(),rare:[],closet:[0],lightMode:true,goal:24,
    pets:Array.from({length:24},(_,id)=>({id,name:petNames[id],site:id})),
    position:{x:-8,z:3,inside:true,bike:false,steps:0,face:0,yaw:0,pitch:0}}
  })
  await loadSlot(s)
  await page.waitForSelector('#hud:not([hidden])')
  await page.keyboard.press('Space')
  await screen('kitchen')
  const original=await visible()
  assert.match(await focus(),/Berry ice/)
  await press(15)
  assert.equal((await visible()).filter(name=>!original.includes(name)).length,1)
  await press(14)
  assert.match(await focus(),/Berry ice/)
  await press(0)
  assert.equal((await state()).bag[12],1)
  await page.keyboard.press('b')
  await click('Sewing')
  await screen('sew')
  await page.keyboard.press('Enter')
  await screen('fit')
  assert.equal(await page.getByText('Next',{exact:true}).count(),0)
  await page.keyboard.press('ArrowLeft')
  assert.match(await focus(),/Summer yukata/)
  await page.keyboard.press('ArrowRight')
  assert.match(await focus(),/Dress/)
  for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight')
  assert.match(await focus(),/Ballgown/)
  await page.keyboard.press('ArrowDown')
  assert.match(await focus(),/Turn/)
  await page.keyboard.press('ArrowUp')
  assert.match(await focus(),/Ballgown/)
  await page.keyboard.press('Enter')
  assert.equal((await state()).style,5)
  console.log('Food, wardrobe and controller checks passed')
  await page.goto(new URL('rules.mjs',url).href)
  const outing=await page.evaluate(async()=>{
   const {fresh}=await import('./rules.mjs')
   return {...fresh(),rare:[],closet:[0],lightMode:true,
    position:{x:244,z:-345,bike:true,steps:0,yaw:0,face:Math.PI,pitch:0}}
  })
  const act=()=>page.keyboard.press('Space')
  const action=async text=>page.locator('#action').filter({hasText:text}).waitFor()
  await loadSlot({...outing,goal:31,goalSite:31,escort:{key:'amir',site:31}})
  await action('Hop off')
  await page.keyboard.press('b')
  await action('Whistle')
  await act()
  await screen('discover')
  const helped=await state()
  assert.equal(helped.escort.helped,true)
  assert.equal(helped.bag[15],1)
  assert.equal(helped.color,6)
  await click('Call the Mallard back')
  await action('Offer')
  await act()
  await screen('name')
  assert.equal((await state()).guest.id,31)
  console.log('Mallard retry passed')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
playTest().catch(e=>{console.error(e);process.exitCode=1})
