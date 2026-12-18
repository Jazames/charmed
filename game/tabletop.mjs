import * as T from './vendor/three.module.js'
import {group,box,tube,part,pet,batchParts,release} from './art.mjs'
import {animals} from './rules.mjs'
import {newBoard,advanceBoard,endJumps,legalMoves,squareName,inCheck,positionKey,boardResult,petTurn} from './board.mjs'

const ink='#2c2145',wine='#882554',gold='#ffbe43',ivory='#fff3ce',teal='#156f74'
const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king',m:'checker'}
const file=i=>i%8-3.5,rank=i=>(i>>3)-3.5
const stamp=()=>performance.now()/1000
/// <summary>Carve a checker or chess piece with a weighted base and distinctive top.</summary>
function piece(parent,code,chess){
 const model=group(parent),kind=code.toLowerCase(),white=code===code.toUpperCase()
 const color=white?ivory:ink,accent=white?'#ba6630':'#c875ac'
 tube(model,accent,0,.069,0,.362,.066,.362)
 tube(model,color,0,.142,0,.352,.064,.352)
 if(!chess){
  tube(model,accent,0,.213,0,.285,.023,.285)
  tube(model,color,0,.24,0,.227,.026,.227)
  if(kind==='k')for(let i=0;i<8;i++)part(model,gold,.17*Math.sin(i*.785),.3,.17*Math.cos(i*.785),.083,.109,.083,'rock')
 }else{
  const h=kind==='p'?.45:kind==='k'||kind==='q'?.74:.606
  part(model,color,0,h/2+.071,0,.254,(h-.071)/2,.254,'skirt')
  tube(model,accent,0,h-.068,0,.21,.045,.21)
  if(kind==='p')part(model,color,0,h+.11,0,.195)
  if(kind==='k'){
   part(model,color,0,h+.022,0,.259,.139,.259)
   box(model,accent,0,h+.29,0,.068,.245,.073)
   box(model,accent,0,h+.306,0,.209,.064,.073)
  }
  if(kind==='q'){
   for(let i=0;i<7;i++)part(model,color,.205*Math.sin(i*.898),h+.091,.205*Math.cos(i*.898),.092,.181,.092,'rock')
   part(model,gold,0,h+.232,0,.147)
  }
  if(kind==='r'){
   tube(model,color,0,h,0,.29,.086,.29)
   for(const x of [-.17,.17])for(const z of [-.17,.17])box(model,color,x,h+.143,z,.105,.103,.105)
  }
  if(kind==='b'){
   part(model,color,0,h+.13,0,.186,.294,.177,'rock')
   part(model,accent,0,h+.411,0,.074)
   box(model,accent,0,h+.19,0,.204,.027,.161).rotation.z=.7
  }
  if(kind==='n'){
   part(model,color,-.073,h+.011,0,.197,.347,.175,'ball',-.35)
   part(model,color,.094,h+.209,0,.266,.152,.144,'ball',-.48)
   for(const side of [-1,1]){
    part(model,color,-.066,h+.374,.089*side,.074,.13,.052,'cone')
    part(model,accent,.082,h+.256,.148*side,.042)
   }
  }
 }
 batchParts(model)
 return model
}
/// <summary>Lay an orthographic board over a walnut table, with an exact hit target for each square.</summary>
export function tabletop(kind,q,{exit,restart,effect,nearby}){
 const chess=kind==='chess',scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,4,-4,.1,70)
 const root=group(scene),wood=group(root),men=group(root)
 scene.background=new T.Color('#57394b')
 const sun=new T.DirectionalLight('#fff3ce',1.86)
 sun.position.set(-4,9,5)
 scene.add(sun,new T.HemisphereLight('#fffaf0','#e5bfe7',1.63))
 for(let j=-14;j<=14;j++){
  box(wood,j%2?'#89513e':'#955940',j,-.6,0,.498,.081,16)
  for(let i=0;i<4;i++)box(wood,'#814633',j+.216*i-.31,-.513,0,.006,.006,16)
 }
 box(wood,ink,0,-.29,0,4.39,.24,4.39)
 box(wood,gold,0,-.146,0,4.34,.102,4.34)
 box(wood,'#543247',0,-.079,0,4.26,.073,4.26)
 for(const x of [-4.145,4.145])for(const z of [-4.145,4.145])part(wood,gold,x,.022,z,.096,.055,.096,'rock')
 for(let i=0;i<64;i++)box(wood,(i+(i>>3))%2?teal:'#edc794',file(i),-.028,rank(i),.499,.031,.499)
 for(const [y,r,c] of [[-.433,1.64,ink],[-.346,1.59,gold],[-.262,1.53,wine]])tube(wood,c,6.35,y,.94,r,.056,r)
 batchParts(wood)
 const friend=pet(root,animals[q.id],q.rare)
 friend.scale.setScalar(Math.min(1.25,2.29/friend.userData.height))
 const menu=document.getElementById('menu')
 menu.innerHTML='<section class="tableInfo"><h2>'+(chess?'Chess':'Checkers')+'</h2><strong></strong><p role="status"></p><small></small></section><div class="squares"></div><div class="tableButtons"><button id="endJumps">B · End turn</button><button id="rematch">Play again</button><button id="leaveTable">B · Leave</button></div>'
 menu.querySelector('strong').textContent='You vs. '+q.name
 const grid=menu.querySelector('.squares'),status=menu.querySelector('p'),tip=menu.querySelector('small')
 const rematch=menu.querySelector('#rematch')
 const finish=menu.querySelector('#endJumps')
 finish.onclick=()=>input('b')
 rematch.onclick=restart
 menu.querySelector('#leaveTable').onclick=exit
 let state=newBoard(kind),moves=legalMoves(state),selected=-1,cursor=chess?52:42,last=null
 let motion=null,due=0,result=null,chaos=0,placed=[],size=''
 const history=new Map([[positionKey(state),1]])
 const cells=state.board.map((_,i)=>{
  const cell=document.createElement('button')
  cell.dataset.square=squareName(i)
  cell.onclick=()=>{cursor=i;choose()}
  cell.onpointermove=()=>{if(!result&&state.side===1&&cursor!==i){cursor=i;highlight()}}
  grid.append(cell)
  return cell
 })
 /// <summary>Keep the keyboard cursor, selected piece and destination dots distinct.</summary>
 function highlight(){
  const turn=!motion&&!result&&state.side===1
  for(const [i,cell] of cells.entries()){
   cell.classList.toggle('cursor',turn&&cursor===i)
   cell.classList.toggle('selected',turn&&selected===i)
   cell.classList.toggle('previous',last?.from===i||last?.to===i)
   cell.classList.toggle('target',turn&&moves.some(m=>m.from===selected&&m.to===i))
   cell.classList.toggle('playable',turn&&selected<0&&moves.some(m=>m.from===i))
  }
 }
 /// <summary>Explain whose turn it is and announce optional jumps or check.</summary>
 function describe(){
  const outcome={draw:'A draw!',player:'You win!',pet:q.name+' wins!',pigeon:q.name+' knocked over the pieces!'}
  status.textContent=result?outcome[result]:state.side===-1?q.name+' is thinking…':state.chain>=0?'Jump again or end your turn.':
   inCheck(state)?'Check! Protect your king.':selected>=0?'Pick a gold dot.':!chess&&moves.some(m=>m.capture!=null)?'Move or jump.':'Your turn'
  tip.textContent=result?'A to play again · B to leave':state.side===-1?'':state.chain>=0?'Pick a gold dot.':selected>=0?'B to cancel':'Choose a cream piece.'
  finish.hidden=!!result||state.side!==1||state.chain<0
  rematch.hidden=!result
  grid.style.pointerEvents=result||state.side!==1||motion?'none':'auto'
  highlight()
 }
 /// <summary>Replace captured figures and promoted pieces, and give each tile an accessible label.</summary>
 function arrange(){
  release(men);placed=[]
  for(const [i,code] of state.board.entries()){
   const label=code?(code===code.toUpperCase()?'Your ':q.name+'’s ')+names[code.toLowerCase()]:'Empty'
   cells[i].setAttribute('aria-label',squareName(i)+' · '+label)
   if(!code)continue
   const figure=piece(men,code,chess)
   figure.position.set(file(i),.014,rank(i))
   placed.push({figure,i})
  }
 }
 /// <summary>Start a move without replacing any figures until the landing.</summary>
 function move(action){
  const {from,to}=action
  const span=Math.hypot(file(to)-file(from),rank(to)-rank(from))
  motion={action,start:stamp(),duration:.32+.064*span}
  finish.hidden=true
  status.textContent=state.side===1?'Your move':q.name+' moves'
  tip.textContent=''
  grid.style.pointerEvents='none'
  highlight()
 }
 /// <summary>Glide along the board, lifting knights and jumping checkers over other pieces.</summary>
 function travel(t,reduced){
  const {action,start,duration}=motion,{from,to,rook,capture}=action
  const u=T.MathUtils.smoothstep(t-start,0,reduced?.16:duration)
  const hop=!chess&&capture!=null||state.board[from].toLowerCase()==='n'
  for(const {figure,i} of placed){
   if(i===from||i===rook){
    const dest=i===from?to:(from+to)/2
    const height=reduced?0:i===rook?1.2:hop?.96:.12
    figure.position.set(T.MathUtils.lerp(file(i),file(dest),u),.014+4*u*(1-u)*height,T.MathUtils.lerp(rank(i),rank(dest),u))
   }else if(i===(capture??to))figure.scale.setScalar(1-T.MathUtils.smoothstep(u,.42,.94))
  }
  if(u===1){
   motion=null;last=action
   settle(advanceBoard(state,action))
  }
 }
 /// <summary>Resolve results and enable the next input only when the move is complete.</summary>
 function settle(next){
  state=next
  moves=legalMoves(state)
  const key=positionKey(state),count=(history.get(key)||0)+1
  history.set(key,count)
  result=boardResult(state,moves,count)
  selected=state.side===1?state.chain:-1
  if(state.side===1&&selected>=0)cursor=selected
  due=stamp()+.86
  effect(result?'friend':'choose')
  arrange();describe()
 }
 /// <summary>Offer only moves legal for the selected player piece.</summary>
 function choose(){
  if(motion)return
  if(result){if(result!=='pigeon'||stamp()-chaos>1.9)restart();return}
  if(state.side!==1)return
  const action=moves.find(m=>m.from===selected&&m.to===cursor)
  if(action)return move(action)
  if(moves.some(m=>m.from===cursor))selected=cursor
  else selected=state.chain
  describe()
 }
 /// <summary>Move one square per controller press and cancel a pending selection before leaving.</summary>
 function input(code){
  if(motion)return
  if(code==='b'||code==='start'){
   if(code==='b'&&state.side===1&&state.chain>=0)return settle(endJumps(state))
   if(code==='b'&&selected>=0&&state.chain<0){selected=-1;describe();return}
   return exit()
  }
  if(code==='a')return choose()
  if(typeof code!=='number'||result||state.side!==1)return
  cursor=Math.abs(code)===1?cursor-(cursor%8)+(cursor%8+code+8)%8:(cursor+Math.sign(code)*8+64)%64
  highlight()
 }
 /// <summary>Use the same projected dimensions for pointer targets and board geometry.</summary>
 function layout(){
  const key=innerWidth+'x'+innerHeight
  if(size===key)return
  size=key
  const wide=innerWidth/innerHeight>1.09
  menu.classList.toggle('narrow',!wide)
  const unit=Math.min(innerWidth/(wide?13.05:9.24),innerHeight/(wide?8.84:12.9))
  const w=innerWidth/unit,h=innerHeight/unit
  const left=wide?(w-12.54)/2+4.38:w/2,top=wide?h/2:h/2-.21
  const sine=.875,angle=Math.asin(sine)
  camera.position.set(0,Math.sin(angle)*20,Math.cos(angle)*20)
  camera.lookAt(0,0,0)
  Object.assign(camera,{left:-left,right:w-left,top,bottom:top-h})
  camera.updateProjectionMatrix()
  Object.assign(grid.style,{left:(left-4)*unit+'px',top:(top-4*sine)*unit+'px',width:unit*8+'px',height:unit*8*sine+'px'})
  menu.style.setProperty('--side',((left+6.35)*unit)+'px')
  menu.style.setProperty('--unit',unit+'px')
  wood.visible=true
 }
 /// <summary>Have the pigeon hop through the position, tipping each figure as the wave reaches its file.</summary>
 function scatter(t,reduced){
  const progress=T.MathUtils.clamp((t-chaos)/1.92,0,1)
  const start=menu.classList.contains('narrow')?0:6.35
  friend.position.set(start*(1-progress)-2.18*progress,.08+Math.abs(Math.sin(progress*4*Math.PI))*(reduced?.17:1.02),.94-.92*progress)
  friend.rotation.y=-1.42*(1-progress)
  for(const {figure,i} of placed){
   const u=T.MathUtils.smoothstep(progress,.12+(.5-file(i)/8)*.58,.39+(.5-file(i)/8)*.58)
   const side=Math.sign(rank(i))
   figure.rotation.z=u*(1.39+.22*Math.sin(i))
   figure.rotation.y=.49*side*u
   figure.position.set(file(i)-u*(.32+.52*Math.sin(i*6.8)),.014+.28*u+Math.sin(Math.PI*u)*.48,rank(i)+side*u*(.12+.59*Math.abs(Math.cos(i*4))))
  }
 }
 /// <summary>Advance just one pet reply per frame, with no timers surviving a closed match.</summary>
 function draw(renderer,t,reduced){
  layout()
  if(motion)travel(t,reduced)
  else if(!result&&state.side===-1&&t>=due){
   const reply=petTurn(state,q.id,moves)
   if(reply==='pigeon'){
    result='pigeon';chaos=t;nearby('hello',q.id,0,0,0);effect('bump');describe()
   }else move(reply)
  }
  const narrow=menu.classList.contains('narrow')
  friend.visible=!narrow||!!chaos
  if(chaos)scatter(t,reduced)
  else{
   friend.position.set(6.35,-.19,.94)
   friend.rotation.y=-.57+.13*Math.sin(t*2)
  }
  friend.userData.pose(t,.66,chaos&&t-chaos<2?1:0)
  renderer.clear();renderer.render(scene,camera)
 }
 arrange();describe();layout()
 return {input,draw,dispose:()=>release(root)}
}
