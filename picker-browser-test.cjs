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
  const {places}=await import('./game/castlePlan.mjs')
  /// <summary>Spawn the test rider at a station on the same floor plan as the game.</summary>
  const position=({x,z,face,angle})=>({x,z,inside:true,bike:false,steps:0,face,yaw:angle,pitch:0})
  const s=await page.evaluate(async()=>{
   const {fresh}=await import('./rules.mjs')
   const {petNames}=await import('./pictures.mjs')
   return {...fresh(),rare:[],closet:[0],lightMode:true,goal:24,
    pets:Array.from({length:24},(_,id)=>({id,name:petNames[id],site:id})),
    castleVersion:2}
  })
  s.position=position(places.kitchen)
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
  /// <summary>Report the row before transforms so focus and swipe animation cannot mask a layout jump.</summary>
  const layout=()=>page.locator('.cell:not([inert])').evaluateAll(cells=>cells.map(cell=>[cell.offsetTop,cell.offsetHeight]))
  await loadSlot(s)
  await page.keyboard.press('Space')
  await screen('kitchen')
  const row=await layout()
  const side=page.locator('.cell:not([inert]) button').first()
  const recipe=await side.locator('.tileName').innerText()
  await side.hover()
  const before=await side.boundingBox()
  await side.click()
  await side.click()
  assert.equal(await side.locator('.quantity').innerText(),'×2')
  assert.equal(await side.locator('.tileName').innerText(),recipe)
  assert.ok(Math.abs((await side.boundingBox()).x-before.x)<5)
  await page.locator('.cell .tileName').filter({hasText:'Berry ice'}).click()
  await screen('kitchen')
  assert.equal((await state()).bag[12],1)
  for(let i=0;i<10;i++){
   await page.keyboard.press('ArrowRight')
   assert.deepEqual(await layout(),row)
  }
  const closet=await page.evaluate(async()=>{
   const {garment,styles,shades}=await import('./rules.mjs')
   return shades.flatMap((_,color)=>styles.map((_,style)=>garment(color,style)))
  })
  await loadSlot({...s,closet,position:position(places.closet)})
  await page.keyboard.press('Space')
  await screen('closet')
  const activeColors=()=>page.locator('.swatch[aria-pressed=true]').evaluateAll(nodes=>nodes.map(b=>b.title))
  assert.deepEqual(await activeColors(),['Turquoise'])
  const outfits=await layout()
  for(let i=0;i<6;i++){
   await page.keyboard.press('ArrowRight')
   assert.deepEqual(await layout(),outfits)
  }
  assert.equal((await page.locator('.swatch').evaluateAll(nodes=>nodes.map(b=>b.title)))[6],'All')
  await page.locator('.swatch[title=All]').click()
  for(let i=0;i<6;i++)await press(14)
  await press(0)
  assert.deepEqual(await activeColors(),['Rose'])
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  assert.deepEqual(await activeColors(),['Rose','Sky blue'])
  await loadSlot({...s,carry:0,position:position(places.games)})
  await page.locator('#nearAction').filter({hasText:'play a game'}).waitFor()
  assert.match(await page.locator('#nearBack').innerText(),/set down/)
  await page.keyboard.press('b')
  await page.locator('#nearAction').filter({hasText:'pick up'}).waitFor()
  await page.keyboard.press('Space')
  assert.equal((await state()).carry,0)
  await loadSlot(s)
  await page.keyboard.press('p')
  await screen('friends')
  assert.match(await focus(),/Pip/)
  assert.equal(await page.locator('.cell').count(),24)
  await press(14)
  assert.match(await focus(),new RegExp(s.pets.at(-1).name))
  await page.keyboard.press('ArrowRight')
  assert.match(await focus(),/Pip/)
  await press(0)
  assert.equal((await state()).carry,0)
  console.log('Food, wardrobe, pet and controller checks passed')
  const pony={...s,pets:[{id:36,site:36,name:'Pip'},{id:4,site:4,name:'Bean'}],goal:0,
   position:{x:0,z:176,face:Math.PI,yaw:0,pitch:0,bike:true,steps:0},garage:{basket:true,model:'city'}}
  await loadSlot({...pony,carry:1})
  await page.keyboard.press('Escape')
  await click('Ride Pip')
  assert.equal((await state()).mount,36)
  await click('Ride City bike')
  assert.equal((await state()).mount,undefined)
  await loadSlot({...pony,mount:36,guest:{id:0,site:0,name:'Maple'},frontGuest:{id:3,site:3,name:'Daisy'}})
  await page.keyboard.press('y')
  await screen('arrival')
  assert.equal((await state()).pets.length,4)
  await click('Next friend')
  assert.match(await page.locator('#actions header').innerText(),/Daisy/)
  console.log('Pony selection and delivery checks passed')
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
