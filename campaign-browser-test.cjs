// Use PLAYWRIGHT_PATH or an installed Playwright. All game files are served in memory to an offline context.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const url=new URL('http://127.0.0.1:4173/')

/// <summary>Exercise story checkpoints on an isolated flower, skipping long rides by reloading near their destinations.</summary>
async function campaignTest(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']})
 try{
  const page=await browser.newPage({viewport:{width:810,height:490}})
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
  page.setDefaultTimeout(100000)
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
   await page.keyboard.press('Space')
   await page.locator('.grid button').first().click()
  }
  /// <summary>Check pause and remount, then finish the actual field using continuous input.</summary>
  async function clearField(){
   await screen('combat')
   await page.keyboard.press('Escape')
   await click('Resume')
   await screen('combat')
   await page.waitForTimeout(500)
   await page.keyboard.down('Space')
   await screen('story')
   await page.keyboard.up('Space')
  }
  await page.goto(new URL('rules.mjs',url).href)
  const {s,posts,roster}=await page.evaluate(async()=>{
   const {fresh,animals,homeSite}=await import('./rules.mjs')
   const {petNames}=await import('./pictures.mjs')
   const {posts}=await import('./campaign.mjs')
   const roster=animals.map(({id})=>({id,name:petNames[id],site:homeSite(id)}))
   const s={...fresh(),rare:[],spouse:'amir',closet:[0],lightMode:true,readNames:false,
    pets:roster.slice(0,24),guest:roster[24],position:{x:0,z:192,face:0,yaw:0,pitch:0,bike:true,steps:0}}
   return {s,posts,roster}
  })
  await page.addInitScript(()=>{
   window.spoken=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    if(args[1]>130)window.spoken.push(args[2])
    return start.apply(this,args)
   }
  })
  await loadSlot(s)
  await screen('arrival')
  await click('Castle')
  await page.getByText("There's an invading army",{exact:false}).waitFor()
  await page.waitForFunction(()=>window.spoken.some(d=>d>4))
  await page.getByText('Four columns march toward the castle').waitFor()
  assert.equal((await state()).siege.stage,'march')
  await click('Prepare for war')
  await click('Take ')
  await page.waitForFunction(key=>!JSON.parse(localStorage.getItem(key)).position.inside,key)
  const riding=await state()
  assert.equal(riding.carry,11)
  console.log('25th arrival, recorded warning and lumber mission passed')
  for(let i=0;i<3;i++){
   const {x,z}=posts[i]
   const save=await state()
   save.position={...riding.position,x,z:z+1}
   save.pets=roster
   save.siege.riding=true
   save.carry=[11,45,1][i]
   await loadSlot(save)
   await page.waitForSelector('#hud:not([hidden])')
   await page.keyboard.press('Space')
   await click('Skip')
   await click('Watch again')
   if(i!==0)await click('Skip')
   await click('Stay here')
   assert.equal((await state()).siege.posts.length,i+1)
   console.log(posts[i].job+' passed')
  }
  const prepared=await state()
  prepared.position={x:0,z:1,face:0,yaw:0,pitch:0,steps:0,bike:false,inside:true}
  await loadSlot(prepared)
  await click('Go to sewing')
  await screen('uniform')
  for(const text of ['Roman','Medieval','hussar','cavalry'])await page.locator('.grid button').filter({hasText:text}).hover()
  await click('hussar')
  await click('Start training')
  await clearField()
  for(let i=0;i<3;i++)await click('Enlist')
  const messenger=await state()
  assert.equal(messenger.siege.stage,'messenger')
  assert.equal(messenger.siege.uniform,2)
  console.log('Work sites, uniform, practice and enlistment passed')
  await click('Surrender')
  await click('Still surrender')
  await click('Back out')
  await clearField()
  assert.equal((await state()).siege.stage,'capture')
  await click('Return to the castle')
  await page.keyboard.press('h')
  await page.getByText('The general is locked up',{exact:false}).waitFor()
  await click('Done')
  const visitor=await state()
  assert.ok(!visitor.position.inside&&Math.hypot(visitor.position.x,visitor.position.z-212)<5)
  console.log('Defense, capture and prison visit passed')
  await loadSlot(messenger)
  await click('Surrender')
  await click('Still surrender')
  await click('Yes, surrender now')
  await click('Start rebuilding')
  const lost=await state()
  assert.equal(lost.spouse,undefined)
  assert.deepEqual(lost.pets,roster.slice(0,1))
  lost.pets.push(...roster.slice(1,24))
  await loadSlot(lost)
  await page.waitForSelector('#hud.indoor:not([hidden])')
  await page.keyboard.press('h')
  await click('Launch rescue')
  await clearField()
  await click('Return to the castle')
  const won=await state()
  assert.equal(won.spouse,'amir')
  assert.deepEqual(won.pets,[...roster,...roster.slice(1,24)])
  assert.equal(won.siege.stage,'won')
  assert.deepEqual(errors,[])
  console.log('Surrender, offensive and reunion passed')
 }finally{await browser.close()}
}
campaignTest().catch(e=>{console.error(e);process.exitCode=1})
