// Optional smoke test. Supply a local Playwright module or install playwright.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const gameUrl=process.env.CHARMED_URL||'http://127.0.0.1:4173/'
/// <summary>Exercise a controller-only trip against the local static server.</summary>
async function smoke(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:640}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.addInitScript(()=>{
   window.pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]}
   navigator.getGamepads=()=>window.detached?[]:[null,window.pad]
  })
  await page.goto(gameUrl)
  /// <summary>Hold the button through a complete animation frame.</summary>
  async function press(i){
   for(let on of [true,false])await page.evaluate(async([id,value])=>{
    window.pad.buttons[id].pressed=value
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
   },[i,on])
  }
  const see=text=>page.getByText(text,{exact:false}).first().waitFor({state:'visible',timeout:90000})
  await page.waitForSelector('#credit',{state:'detached'})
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
  assert.equal(saved.tutorial,'ride')
  assert.equal(saved.position.moving,false)
  assert.equal(saved.position.bike,true)
  const squirrel=await page.evaluate(async()=>{
   const e=(await import('./view.mjs')).entries[0]
   return {visible:e.toy?.visible,x:e.a.x,z:e.a.z}
  })
  assert.ok(squirrel.visible&&Math.hypot(squirrel.x-saved.position.x,squirrel.z-saved.position.z)>70)
  assert.equal(await page.locator('#menu').innerText(),'')
  await press(4)
  await see('Hop off')
  assert.match(await page.locator('#lessonDetail').innerText(),/Press A to hop off/)
  await press(0);await press(0)
  await see('Offer')
  assert.match(await page.locator('#lessonTitle').innerText(),/Share your PB and J/)
  await press(0);await see('Pick a name')
  await page.locator('#actions').waitFor()
  await reconnect();await see('Pick a name')
  await press(0);await press(0)
  await see('Pip lives')
  await press(0)
  await see('Pack PB and J')
  assert.equal(await page.locator('#wish .wishLine').getAttribute('aria-label'),'Pigeon wants Rose and PB and J')
  assert.match(await page.locator('#lessonDetail').innerText(),/LB to visit Kitchen/)
  await press(0);await see('Pick a snack')
  assert.equal(await page.locator('.grid button').count(),3) // Two learned recipes and Back.
  await press(0);await page.locator('#signs').waitFor({state:'visible'})
  assert.equal(await page.locator('#signs button').count(),12)
  const indoor=await page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.0')))
  assert.ok(indoor.position.inside&&!indoor.position.bike&&indoor.position.x< -6)
  assert.equal(indoor.pets[0].site,0)
  assert.equal(indoor.tutorial,'pack')
  await page.reload();await see('Choose your flower');await press(0)
  await page.locator('#signs').waitFor({state:'visible'})
  await see('Ready to ride!')
  await press(4)
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('charmed.v1.0')).position.bike,null,{timeout:60000})
  await page.reload();await see('Choose your flower');await press(0)
  const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.0')))
  assert.equal(data.pets[0].name,'Pip')
  assert.equal(data.bag[0],1)
  assert.equal(data.goal,1)
  assert.equal(data.tutorial,undefined)
  assert.equal(await page.locator('#tutorial').isVisible(),false)
  assert.ok(!data.position.inside&&data.position.z<190)
  assert.equal(await page.evaluate(async()=>(await import('./view.mjs')).entries[0].adopted),true)
  assert.deepEqual(errors,[])
  console.log('Hot plug, controller trip, kitchen, indoor reload, departure and empty adoption site passed')
  await cameraCheck(page)
  assert.deepEqual(errors,[])
  console.log('Camera drag, steering recenter and unfocused travel passed')
  await tutorialCheck(page)
  assert.deepEqual(errors,[])
  console.log('Picture guide, tutorial restart, skip and saved friendship passed')
  await rejectionChecks(page)
  assert.deepEqual(errors,[])
  console.log('Wrong color, wrong snack, thought bubbles and audio passed')
  await crashCheck(page)
  assert.deepEqual(errors,[])
  console.log('Forward crash, passenger, get-up, remount and save passed')
  await ballCheck(page)
  assert.deepEqual(errors,[])
  console.log('Ball planning, dancing, save reload, waltz, hall restoration, board games and wardrobe passed')
  await playerCheck(page)
  assert.deepEqual(errors,[])
  console.log('All player outfits, hand contacts and mesh disposal passed')
  await drivetrainCheck(page)
  console.log('Separate chain clicks at three speeds, freewheel and silence at rest passed')
  await upgradesCheck(page)
  assert.deepEqual(errors,[])
  console.log('Bike shop, free switches, castle wish list and packing for two passed')
  await visitCheck(page)
  assert.deepEqual(errors,[])
  console.log('Direct pickup, castle activities, prince gifts and dancing passed')
  await residenceCheck(page)
  assert.deepEqual(errors,[])
  console.log('Wedding exit, resident prince and castle visit after reload passed')
 }finally{await browser.close()}
}
/// <summary>Resume a wedding and verify the prince moves home and remains approachable after a reload.</summary>
async function residenceCheck(page){
 await page.evaluate(async()=>{
  const {fresh}=await import('./rules.mjs')
  const {petNames}=await import('./pictures.mjs')
  const pets=Array.from({length:18},(_,id)=>({id,site:id,name:petNames[id]}))
  const s={...fresh(),rare:[],closet:[0],lightMode:true,pets,ball:{kind:'wedding',groom:'amir',chef:0,decorator:1},
   position:{x:0,z:1.99,face:Math.PI,yaw:0,pitch:0,steps:0,bike:false,inside:true}}
  localStorage.setItem('charmed.v1.2',JSON.stringify(s))
 })
 const open=async()=>{
  await page.reload()
  await page.getByRole('button',{name:'Blossom Continue'}).click()
  await page.locator('#hud.indoor').waitFor({state:'visible'})
 }
 await open()
 await page.keyboard.press('b')
 await page.getByText('End the wedding').click()
 await page.locator('#action').filter({hasText:'Talk to Prince Amir'}).waitFor()
 await page.keyboard.press('Space')
 await page.getByText('Dance together').click()
 await page.locator('#actions button').filter({hasText:'Done'}).click()
 await page.locator('#actions button').filter({hasText:'Leave'}).click()
 await open()
 await page.locator('#signs [data-room=spouse]').filter({hasText:'Prince Amir'}).click()
 await page.locator('#menu[data-screen=court] h2').filter({hasText:'Prince Amir'}).waitFor()
}
/// <summary>Walk up to a castle resident, then visit a prince with the same companion.</summary>
async function visitCheck(page){
 const action=text=>page.locator('#actions button').filter({hasText:text}).first().click()
 const press=key=>page.keyboard.press(key)
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.2')))
 const open=async()=>{
  await page.reload()
  await page.getByRole('button',{name:'Blossom Continue'}).click()
  await page.locator('#hud').waitFor({state:'visible'})
 }
 await page.evaluate(async()=>{
  const {fresh}=await import('./rules.mjs')
  const {beds}=await import('./residents.mjs')
  const pets=[{id:0,site:0,name:'Pip'}]
  const [{x,z}]=beds(pets)
  const s={...fresh(),rare:[],closet:[0],lightMode:true,pets,castleVersion:2,
   position:{x,z,face:Math.PI,yaw:0,pitch:0,steps:0,bike:false,inside:true}}
  s.bag[0]=3
  localStorage.setItem('charmed.v1.2',JSON.stringify(s))
 })
 await open()
 await press('Space')
 await page.locator('#quickPet').waitFor()
 assert.equal((await state()).carry,0)
 assert.equal(await page.locator('#menu').innerText(),'')
 await press('p');await action('Share food');await action('PB');await action('Done')
 assert.equal((await state()).bag[0],2)
 await action('Play catch');await action('Throw');await action('Done')
 await press('b')
 await page.evaluate(()=>{
  const s=JSON.parse(localStorage.getItem('charmed.v1.2'))
  Object.assign(s.position,{x:7,z:48,inside:false})
  localStorage.setItem('charmed.v1.1',JSON.stringify(s))
 })
 await page.reload()
 await page.getByRole('button',{name:'Sunflower Continue'}).click()
 await page.locator('#action').filter({hasText:'Talk to Prince Leo'}).click()
 assert.equal(await page.locator('#panel').count(),0)
 await action('Give flowers');await action('Give food');await action('PB')
 await action('Gift Pip');await action('Give Pip')
 await action('Dance together');await action('Done');await action('Take Pip home')
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.1')))
 assert.equal(data.hearts.leo,3)
 assert.equal(data.bag[0],1)
 assert.equal(data.carry,0)
 assert.equal(data.pets[0].away,undefined)
}
/// <summary>Check the actual shop and kitchen menus using a flower created without bike data.</summary>
async function upgradesCheck(page){
 const load=async()=>{
  await page.reload()
  await page.getByRole('button',{name:'Sunflower Continue'}).click()
  await page.locator('#hud').waitFor({state:'visible'})
 }
 const click=name=>page.getByRole('button',{name}).click()
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.1')))
 await page.reload()
 await page.getByText('Choose your flower').waitFor()
 await page.evaluate(async()=>{
  const {fresh}=await import('./rules.mjs'),{bikeShop}=await import('./town.mjs')
  const s=fresh()
  s.closet=[0];s.rare=[];s.coins=16
  s.position={x:bikeShop.x,z:bikeShop.z,face:Math.PI,yaw:0,pitch:0,steps:0,bike:true}
  localStorage.setItem('charmed.v1.1',JSON.stringify(s))
 })
 await load()
 await page.locator('#action').filter({hasText:'Bike shop'}).click()
 await click('Front basket')
 await click(/^Mountain bike/)
 await click('Electric mountain bike')
 await click(/^City bike/)
 await click('Electric mountain bike')
 await click('Back')
 assert.equal((await saved()).coins,0)
 await page.reload()
 await page.getByText('Choose your flower').waitFor()
 await page.evaluate(()=>{
  const s=JSON.parse(localStorage.getItem('charmed.v1.1'))
  s.position={x:0,z:4.33,face:Math.PI,yaw:0,pitch:0,steps:0,inside:true,bike:false}
  localStorage.setItem('charmed.v1.1',JSON.stringify(s))
 })
 await load()
 await page.locator('#compass').click()
 await click('Pack for two')
 const result=await saved()
 assert.equal(result.bag[0],2)
 assert.equal(result.garage.model,'hybrid')
 assert.ok(result.garage.basket)
 assert.equal(await page.locator('#wish .wishItem em').count(),2)
}
/// <summary>Pose every garment on the playable rig, independently of a save's unlocks.</summary>
async function playerCheck(page){
 const count=await page.evaluate(async()=>{
  const {createPlayer}=await import('./player/player.mjs')
  const {release}=await import('./art.mjs')
  const {fresh,styles}=await import('./rules.mjs')
  const {Group,Vector3}=await import('./vendor/three.module.js')
  const parent=new Group(),v=new Vector3(),swings=[]
  const looks=[...styles,'Wedding gown']
  for(const [style,name] of looks.entries()){
   const save={...fresh(),style,color:style%12,skin:style%4,cut:style%4,hair:style%5}
   const bridal=style===styles.length
   if(bridal)Object.assign(save,{style:1,cut:3,ball:{kind:'wedding'}})
   const actor=createPlayer(parent,save,true)
   const veil=actor.root.getObjectByName('Bridal veil')
   if(bridal!==!!veil||bridal&&!actor.root.getObjectByName('Overskirt'))throw Error(name+' has incorrect layers')
   const maps=new Set()
   actor.root.traverse(node=>{
    const map=node.material?.map
    if(!map||actor.frame.getObjectById(node.id))return
    maps.add(map)
    map.addEventListener('dispose',()=>maps.delete(map))
   })
   if(!maps.size)throw Error(name+' has no player textures')
   for(const [seat,offer,call,dance] of [[0,0,0,0],[.54,0,0,0],[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]]){
    actor.animate(.625,{steps:1.48,cadence:style,bike:seat===1,moving:true},offer,seat,call,1,null,{dance})
    parent.updateMatrixWorld()
    parent.traverse(node=>{
     if(!node.matrixWorld.elements.every(Number.isFinite))throw Error(name+' transform')
     if(!node.isMesh)return
     const {position,normal}=node.geometry.attributes
     if(!position.array.every(Number.isFinite)||!normal.array.every(Number.isFinite))throw Error(name+' surface')
    })
    if(seat===1||offer)actor.palms.forEach((hand,i)=>{
     const side=i?1:-1
     const target=offer?new Vector3(side*.118,1.239,.441):new Vector3(side*.304,1.294,.405)
     if(hand.getWorldPosition(v).distanceTo(target)>.01)throw Error(name+' lost hand contact')
    })
   }
   const skirt=actor.root.getObjectByName('Skirt')
   if(skirt){
    const {position,uv}=skirt.geometry.attributes
    const hem=[],belt=[]
    for(let i=0;i<uv.count;i++){
     if(uv.getX(i)===1)continue
     if(uv.getY(i)===0)hem.push(i)
     if(uv.getY(i)===1)belt.push(i)
    }
    const pins=belt.map(i=>v.fromBufferAttribute(position,i).clone())
    /// <summary>Measure in hip space to exclude the sideways movement of the entire player.</summary>
    function center(){
     if(!belt.every((i,j)=>v.fromBufferAttribute(position,i).equals(pins[j])))throw Error(name+' slipping waist')
     return hem.reduce((sum,i)=>sum+position.getX(i),0)/hem.length
    }
    const samples=[]
    for(let i=0;i<=36;i++){
     actor.animate(1+i/30,{steps:i*Math.PI/9,moving:true},0,0)
     if(i>=18)samples.push(center())
    }
    if(!(Math.min(...samples)<-.034&&Math.max(...samples)>.034))throw Error(name+' stiff hem')
    swings[style]=Math.max(...samples)
    for(let i=1;i<=30;i++)actor.animate(2.2+i/30,{steps:4*Math.PI},0,0)
    if(Math.abs(center())>.001)throw Error(name+' moving at rest')
    actor.animate(3.24,{bike:true,moving:true,cadence:1.4,steps:2},0,1)
    if(Math.abs(center())>.001)throw Error(name+' walking while seated')
   }
   release(parent)
   if(maps.size||parent.children.length)throw Error(name+' was not released')
  }
  if(swings.filter(Boolean).length!==24||swings[5]<2*swings[26])throw Error('Missing skirt or incorrect garment weight')
  return looks.length
 })
 assert.equal(count,31)
}
/// <summary>Exercise both hosts' menus with enough friends to make a second page.</summary>
async function ballCheck(page){
 await page.evaluate(async()=>{
  const {fresh}=await import('./rules.mjs')
  const {petNames}=await import('./pictures.mjs')
  const pets=Array.from({length:16},(_,id)=>({id,site:id,name:petNames[id]}))
  const data={...fresh(),rare:[],pets,closet:[0],position:{x:0,z:3,face:Math.PI,yaw:0,pitch:0,steps:0,bike:false,inside:true}}
  localStorage.setItem('charmed.v1.2',JSON.stringify(data))
 })
 const click=i=>page.locator('.grid button').nth(i).click()
 const open=async()=>{
  await page.reload()
  await page.getByText('Choose your flower').waitFor()
  await click(2)
 }
 const save=()=>page.evaluate(()=>{
  window.dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('charmed.v1.2'))
 })
 await open()
 await page.locator('#ball').click()
 await page.locator('.grid button').filter({hasText:'Ball'}).click()
 await page.getByText('Choose the cook').waitFor()
 await page.locator('.grid button').filter({hasText:'Next'}).click()
 await click(0)
 await page.getByText('Choose the decorator').waitFor()
 await click(3)
 await page.getByText('Invite the town').click()
 await page.locator('#chatter').waitFor({state:'visible'})
 let data=await save()
 assert.equal(data.ball.chef,12)
 assert.equal(data.ball.decorator,7)
 assert.equal(data.pets.length,16)
 await page.keyboard.press('Space')
 await page.getByText('Stop dancing').waitFor()
 const continued=await save()
 assert.ok(continued.ball.dancing)
 await open()
 await page.getByText('Sunflower meadow ball').first().waitFor()
 data=await save()
 assert.equal(data.ball.chef,12)
 assert.equal(data.ball.decorator,7)
 await page.keyboard.press('b')
 await page.getByText('End the ball').click()
 await page.locator('#signs').waitFor({state:'visible'})
 assert.ok(!(await save()).ball)
 await page.keyboard.press('m')
 await page.locator('.grid button').filter({hasText:'Game room'}).click()
 await page.getByText('Choose a pet to play with.').waitFor()
 await click(1)
 await page.locator('.grid button').filter({hasText:'Chess'}).click()
 await page.locator('[data-square=e2]').click()
 await page.locator('[data-square=e4].target').click()
 await page.locator('.squares button.playable').first().waitFor()
 await page.keyboard.press('b')
 await page.locator('.grid button').filter({hasText:'Checkers'}).click()
 await page.keyboard.press('Space')
 await page.locator('.squares button.target').first().click()
 await page.locator('.squares button.playable').first().waitFor()
 await page.keyboard.press('b')
 await page.keyboard.press('b')
 await page.locator('#signs').waitFor({state:'visible'})
 await page.keyboard.press('b')
 await page.locator('.grid button').filter({hasText:'Sewing'}).click()
 await page.getByText('Pick a color.').waitFor()
 await click(0)
 await page.getByText('Pick an outfit to wear.').waitFor()
 for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight')
 await page.keyboard.press('Enter')
 assert.equal((await save()).style,5)
 const volume=await page.evaluate(async()=>{
  const {soundscape}=await import('./sound.mjs')
  const ctx=new OfflineAudioContext(1,24000,24000)
  soundscape(ctx).update({music:true,sound:false,ball:{elapsed:0}},{inside:true,x:0,z:0},'')
  const samples=(await ctx.startRendering()).getChannelData(0)
  return samples.slice(5000,10000).reduce((n,v)=>Math.max(n,Math.abs(v)),0)
 })
 assert.ok(volume>.005&&volume<1)
}
/// <summary>Check that an existing rider can read, restart and skip without losing a friend.</summary>
async function tutorialCheck(page){
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.0')))
 const button=name=>page.getByRole('button',{name})
 await page.keyboard.press('Escape')
 await button('How to play').click()
 for(const title of ['Make a friend','Come home','Host a ball','Pet outings','Upgrade your bike']){
  await button('Next').click()
  await page.locator('#panel h2').filter({hasText:title}).waitFor()
 }
 await button('Done').click()
 await button('Start tutorial').click()
 await page.locator('#tutorial').waitFor({state:'visible'})
 assert.equal((await saved()).tutorial,'ride')
 await button('Skip tutorial').click()
 assert.equal((await saved()).tutorial,undefined)
 await page.reload()
 await button('Tulip Continue').click()
 await page.locator('#hud').waitFor({state:'visible'})
 assert.equal(await page.locator('#tutorial').isVisible(),false)
 assert.equal((await saved()).pets[0].name,'Pip')
}
/// <summary>Render the actual drivetrain offline. Count distinct attacks and silent gaps, independent of ambient wind.</summary>
async function drivetrainCheck(page){
 const series=await page.evaluate(async()=>{
  const {drivetrain}=await import('./sound.mjs')
  const results=[]
  for(const [speed,pedaling] of [[0,true],[.2,true],[.55,true],[1,true],[1,false]]){
   const ctx=new OfflineAudioContext(1,24000,24000)
   const spin=drivetrain(ctx,ctx.destination)
   spin(speed,pedaling)
   const ticks=[]
   for(let j=1;j<8;j++)ticks.push(ctx.suspend(j/8).then(()=>{spin(speed,pedaling);return ctx.resume()}))
   const samples=(await ctx.startRendering()).getChannelData(0)
   await Promise.all(ticks)
   let active=0,hits=0,last=-1000
   for(let i=0;i<samples.length;i++)if(Math.abs(samples[i])>.001){
    if(i-last>600)hits++
    active++;last=i
   }
   const peak=samples.reduce((level,v)=>Math.max(level,Math.abs(v)),0)
   results.push({hits,occupancy:active/samples.length,peak})
  }
  return results
 })
 assert.equal(series[0].hits,0)
 // Former full-speed peak gains were .185 for chain links and .128 for the freewheel.
 assert.ok(series[3].peak<=.185/2&&series[4].peak<=.128/2)
 for(let i=1;i<series.length;i++){
  assert.ok(series[i].hits>series[i-1].hits&&series[i].hits<=20)
  assert.ok(series[i].occupancy>0&&series[i].occupancy<.29)
 }
 console.log(series)
}
/// <summary>Orbit while stationary, resume pedaling, then follow the guide with focus elsewhere.</summary>
async function cameraCheck(page){
 const saved=()=>page.evaluate(()=>{
  window.dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('charmed.v1.0')).position
 })
 await page.mouse.move(412,310);await page.mouse.down()
 await page.mouse.move(645,386,{steps:4});await page.mouse.up()
 const turned=await saved()
 assert.ok(Math.abs(turned.yaw)>.6&&turned.pitch>.3)
 await page.keyboard.down('w')
 await page.waitForFunction(()=>{
  window.dispatchEvent(new Event('pagehide'))
  const p=JSON.parse(localStorage.getItem('charmed.v1.0')).position
  return p.moving&&Math.abs(p.yaw)<.08&&Math.abs(p.pitch)<.08
 })
 await page.keyboard.up('w')
 await page.keyboard.press('g')
 const start=await saved()
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await page.waitForFunction(z=>{
  window.dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('charmed.v1.0')).position.z<z-4
 },start.z)
 const unfocused=await saved()
 await page.evaluate(()=>{
  Object.defineProperty(document,'hidden',{value:true,configurable:true})
  document.dispatchEvent(new Event('visibilitychange'))
 })
 await page.waitForFunction(z=>{
  window.dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('charmed.v1.0')).position.z<z-4
 },unfocused.z,{polling:250})
 await page.evaluate(()=>{
  delete document.hidden
  document.dispatchEvent(new Event('visibilitychange'))
  window.dispatchEvent(new Event('focus'))
 })
}
/// <summary>Pedal into the flowering tree at the edge of town with a passenger in the basket.</summary>
async function crashCheck(page){
 const treeZ=await page.evaluate(async()=>{
  const {parkTrees}=await import('./town.mjs')
  const [x,z]=parkTrees.reduce((a,b)=>b[1]>a[1]?b:a)
  const {fresh}=await import('./rules.mjs')
  const data=fresh()
  data.rare=[];data.closet=[0];data.bag[0]=2
  data.guest={id:0,name:'Pip',site:0}
  data.position={x,z:z+7,face:Math.PI,yaw:0,pitch:0,steps:0,bike:true}
  localStorage.setItem('charmed.v1.0',JSON.stringify(data))
  return z
 })
 await page.reload()
 await page.getByText('Choose your flower').waitFor()
 await page.keyboard.press('Space')
 await page.locator('#hud').waitFor({state:'visible'})
 await page.keyboard.down('w')
 await page.locator('#hud').waitFor({state:'hidden'})
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.0')))
 assert.equal(saved.guest.name,'Pip')
 assert.equal(saved.bag[0],2)
 assert.ok(saved.position.park.z>treeZ&&saved.position.z<treeZ&&!saved.position.bike)
 await page.locator('#standUp').waitFor({state:'visible'})
 assert.ok(await page.locator('#hud').isHidden())
 await page.keyboard.press('Space')
 await page.locator('#hud').waitFor({state:'visible'})
 await page.keyboard.up('w')
 await page.keyboard.press('b')
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('charmed.v1.0')).position.bike)
 const position=await page.evaluate(()=>JSON.parse(localStorage.getItem('charmed.v1.0')).position)
 assert.equal(position.z,saved.position.z)
 assert.equal(position.moving,false)
}
/// <summary>Exercise unsuccessful whistles in isolated flower slots and verify the staged audio cues render.</summary>
async function rejectionChecks(page){
 await page.evaluate(async()=>{
  const {fresh}=await import('./rules.mjs')
  for(const i of [1,2]){
   const data=fresh()
   data.rare=[];data.color=i===1?1:0;data.closet=[0,10]
   data.position={x:-12,z:106,face:Math.PI,yaw:0,pitch:0,steps:0,bike:false}
   data.bag[i===1?0:1]=1
   localStorage.setItem('charmed.v1.'+i,JSON.stringify(data))
  }
 })
 for(const slot of [1,2]){
  await page.reload()
  await page.getByText('Choose your flower').waitFor()
  await page.evaluate(async()=>{window.squirrel=(await import('./view.mjs')).entries[0]})
  await page.locator('.grid button').nth(slot).click()
  assert.equal(await page.locator('#tutorial').isVisible(),false)
  await page.getByText('Whistle').click()
  await page.waitForFunction(()=>window.squirrel.escape?.time>.58,null,{timeout:60000})
  const result=await page.evaluate(()=>{
   const e=window.squirrel
   return {miss:e.miss,approach:e.escape.z,retreat:e.escape.z-e.dz,
    thought:e.b.querySelector('i')?'color':e.b.querySelector('.pantry')?'food':'other',visible:!e.b.hidden}
  })
  assert.equal(result.miss,slot===1?'color':'food')
  assert.equal(result.thought,result.miss)
  assert.ok(result.visible&&result.retreat>0)
  if(slot===1)assert.equal(result.approach,0)
  else assert.ok(result.approach>4)
  await page.keyboard.press('Escape')
  const saved=await page.evaluate(i=>{
   window.dispatchEvent(new Event('pagehide'))
   return JSON.parse(localStorage.getItem('charmed.v1.'+i))
  },slot)
  assert.equal(saved.bag[slot===1?0:1],1)
  assert.ok(!saved.guest)
 }
 const peaks=await page.evaluate(async()=>{
  const {soundscape}=await import('./sound.mjs')
  const results=[]
  for(const name of ['whistle','scurry','bump','land','stand','leaves']){
   const ctx=new OfflineAudioContext(2,24000,24000)
   soundscape(ctx).action(name)
   const buffer=await ctx.startRendering()
   results.push(buffer.getChannelData(0).reduce((peak,sample)=>Math.max(peak,Math.abs(sample)),0))
  }
  const {animals}=await import('./rules.mjs')
  for(const a of animals){
   const ctx=new OfflineAudioContext(1,24000,24000)
   soundscape(ctx).animal('hello',a.id,0,0)
   const b=await ctx.startRendering()
   results.push(b.getChannelData(0).reduce((peak,sample)=>Math.max(peak,Math.abs(sample)),0))
  }
  for(const pedaling of [false,true]){
   const ctx=new OfflineAudioContext(1,24000,24000)
   soundscape(ctx).update({sound:true,music:false},{bike:true,pedaling,speed:9,x:0,z:116,steps:1},'')
   const b=await ctx.startRendering()
   results.push(b.getChannelData(0).reduce((peak,sample)=>Math.max(peak,Math.abs(sample)),0))
  }
  return results
 })
 assert.ok(peaks.every(peak=>peak>.001&&peak<1))
}
smoke()
