// Optional smoke test. Supply a local Playwright module or install playwright.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
/// <summary>Exercise a controller-only trip against the local static server.</summary>
async function smoke(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:640}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   window.pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]}
   navigator.getGamepads=()=>window.detached?[]:[null,window.pad]
  })
  await page.goto('http://127.0.0.1:4173/')
  /// <summary>Hold the button through a complete animation frame.</summary>
  async function press(i){
   for(let on of [true,false])await page.evaluate(async([id,value])=>{
    window.pad.buttons[id].pressed=value
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
   },[i,on])
  }
  const see=text=>page.getByText(text,{exact:false}).first().waitFor({state:'visible',timeout:90000})
  await see('Choose your flower')
  for(let i of [0,13,15,15,0,0])await press(i)
  /// <summary>Reconnect on a different index with a stuck stick and A held.</summary>
  async function reconnect(){
   await page.evaluate(()=>window.detached=true)
   await see('🔌')
   let saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.0')))
   await page.evaluate(()=>{
    window.pad.index=(window.pad.index??1)+1
    window.pad.buttons[0].pressed=true
    window.pad.axes[1]=-1
    window.detached=false
   })
   await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('✅'))
   await page.waitForTimeout(400)
   await page.evaluate(async()=>{
    window.pad.axes[1]=0;window.pad.buttons[0].pressed=false
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
   })
   return saved
  }
  await page.waitForTimeout(400)
  let saved=await reconnect()
  assert.equal(saved.position.moving,false)
  assert.equal(saved.position.bike,true)
  assert.equal(await page.locator('#menu').innerText(),'')
  await press(4)
  await see('Hop off')
  await press(0);await press(0)
  await see('Offer')
  await press(0);await see('Pick a name')
  await reconnect();await see('Pick a name')
  await press(0);await press(0)
  await see('Pip lives')
  await press(0);await press(0);await see('Pick a snack')
  assert.equal(await page.locator('.grid button').count(),3) // Two learned recipes and Back.
  await press(0);await see('Ride out');await press(0)
  await page.reload();await see('Choose your flower');await press(0)
  const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.0')))
  assert.equal(data.pets[0].name,'Pip')
  assert.equal(data.bag[0],1)
  assert.equal(data.goal,1)
  assert.deepEqual(errors,[])
  console.log('Hot plug, controller trip, kitchen and save reload passed')
 }finally{await browser.close()}
}
smoke()