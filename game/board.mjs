// White starts at the bottom. Uppercase pieces belong to the player.
const diagonals=[[-1,-1],[-1,1],[1,-1],[1,1]]
const straight=[[-1,0],[1,0],[0,-1],[0,1]]
const around=straight.concat(diagonals)
const knights=diagonals.flatMap(([x,y])=>[[2*x,y],[x,2*y]])
const color=p=>!p?0:p===p.toUpperCase()?1:-1
const at=(x,y)=>x<0||x>7||y<0||y>7?-1:x+y*8
const offset=(i,x,y)=>at(i%8+x,(i>>3)+y)
const paint=(code,side)=>side===1?code.toUpperCase():code
export const squareName=i=>'abcdefgh'[i%8]+(8-(i>>3))
/// <summary>Start an independent match. No moves ever touch the household inventory.</summary>
export function newBoard(kind){
 const board=kind==='chess'?[...'rnbqkbnrpppppppp'+' '.repeat(32)+'PPPPPPPPRNBQKBNR'].map(p=>p.trim()):
  Array.from({length:64},(_,i)=>(i+(i>>3))%2?(i<24?'m':i>=40?'M':''):'')
 return {kind,board,side:1,rights:[0,7,56,63],pass:-1,chain:-1,ply:0,quiet:0}
}
/// <summary>Offer ordinary moves alongside jumps. Only the same checker may continue a jump.</summary>
function checkers(state){
 const {board,side,chain}=state,steps=[],jumps=[]
 for(let from=0;from<64;from++){
  if(color(board[from])!==side||chain>=0&&from!==chain)continue
  for(const [x,y] of diagonals){
   if(board[from].toLowerCase()==='m'&&y!==-side)continue
   const mid=offset(from,x,y),to=offset(from,x*2,y*2)
   if(mid>=0&&!board[mid]&&chain<0)steps.push({from,to:mid})
   if(to>=0&&!board[to]&&color(board[mid])===-side)jumps.push({from,to,capture:mid})
  }
 }
 return steps.concat(jumps)
}
/// <summary>Check rays from a square, including pawn attacks on empty castling squares.</summary>
function attacked(board,square,by){
 for(const [x,y] of knights)if(board[offset(square,x,y)]===paint('n',by))return true
 for(const [x,y] of around){
  for(let step=1;step<=7;step++){
   const i=offset(square,x*step,y*step)
   if(i<0)break
   const piece=board[i]
   if(!piece)continue
   if(color(piece)!==by)break
   const code=piece.toLowerCase()
   if(code==='q'||code===(x&&y?'b':'r')||step===1&&(code==='k'||code==='p'&&x&&y===by))return true
   break
  }
 }
 return false
}
/// <summary>Detect check for the current side.</summary>
export function inCheck({kind,board,side}){
 return kind==='chess'&&attacked(board,board.indexOf(paint('k',side)),-side)
}
/// <summary>Move one piece, including a captured pawn or a castling rook, on a fresh board.</summary>
function chessPosition(board,{from,to,capture,rook,promotion}){
 const next=board.slice()
 if(capture!=null)next[capture]=''
 next[to]=promotion||next[from];next[from]=''
 if(rook!=null){next[(from+to)/2]=board[rook];next[rook]=''}
 return next
}
/// <summary>Reject moves that expose the king, including discovered checks after en passant.</summary>
export function legalMoves(state){
 if(state.kind==='checkers')return checkers(state)
 const {board,side,rights,pass}=state,moves=[]
 for(let from=0;from<64;from++){
  const piece=board[from]
  if(color(piece)!==side)continue
  const code=piece.toLowerCase()
  if(code==='p'){
   const one=from-side*8
   if(!board[one]){
    moves.push({from,to:one})
    if((from>>3)===(side===1?6:1)&&!board[one-side*8])moves.push({from,to:one-side*8})
   }
   for(const x of [-1,1]){
    const to=offset(from,x,-side)
    if(to<0)continue
    if(color(board[to])===-side)moves.push({from,to})
    else if(to===pass)moves.push({from,to,capture:to+side*8})
   }
   continue
  }
  if(code==='k'&&from===(side===1?60:4)&&!inCheck(state)){
   for(const dir of [-1,1]){
    const rook=from+(dir===1?3:-4)
    if(rights.includes(rook)&&board[rook]===paint('r',side)&&!board[from+dir]&&!board[from+2*dir]&&
     (dir===1||!board[from-3])&&!attacked(board,from+dir,-side))moves.push({from,to:from+2*dir,rook})
   }
  }
  const directions=code==='n'?knights:code==='b'?diagonals:code==='r'?straight:around
  for(const [x,y] of directions){
   for(let d=1;d<=7;d++){
    const to=offset(from,d*x,d*y)
    if(to<0||color(board[to])===side)break
    moves.push({from,to})
    if(board[to]||code==='n'||code==='k')break
   }
  }
 }
 return moves.filter(move=>{
  if(board[move.from].toLowerCase()==='p'&&(move.to<8||move.to>=56))move.promotion=paint('q',side)
  const next=chessPosition(board,move)
  return !attacked(next,next.indexOf(paint('k',side)),-side)
 })
}
/// <summary>Let either player stop after any jump without counting a second move.</summary>
export function endJumps(state){
 return state.chain<0?state:{...state,side:-state.side,chain:-1}
}
/// <summary>Apply a legal move and offer a continuation after a jump.</summary>
export function advanceBoard(state,move){
 const {board,side,rights}=state,{from,to,capture}=move
 const code=board[from].toLowerCase()
 const next={...state,board:chessPosition(board,move),side:-side,chain:-1,pass:-1,ply:state.ply+1,
  quiet:board[to]||capture!=null||code==='p'||code==='m'?0:state.quiet+1}
 if(state.kind==='chess'){
  next.rights=rights.filter(i=>i!==from&&i!==to&&!(code==='k'&&(i>>3)===(from>>3)))
  if(code==='p'&&Math.abs(to-from)===16)next.pass=(to+from)/2
 }else if(code==='m'&&(to<8||to>=56))next.board[to]=paint('k',side)
 else if(capture!=null){
  const continuation={...next,chain:to,side}
  if(checkers(continuation).length)return continuation
 }
 return next
}
/// <summary>Identify repeated positions without comparing UI state or move counters.</summary>
export function positionKey(state){
 return [state.board.map(p=>p||'.').join(''),state.side,state.rights.join(','),state.pass,state.chain].join('/')
}
/// <summary>End on mate, stalemate, a blocked side, insufficient material, repetition or quiet play.</summary>
export function boardResult(state,moves,repeats=1){
 if(!moves.length)return state.kind==='chess'&&!inCheck(state)?'draw':state.side===1?'pet':'player'
 if(repeats>=3||state.quiet>=(state.kind==='chess'?100:80))return 'draw'
 if(state.kind==='chess'){
  const pieces=state.board.join('').toLowerCase().replaceAll('k','')
  if(!pieces||pieces==='b'||pieces==='n')return 'draw'
 }
 return null
}
/// <summary>Give the pet one random legal move. A pigeon interrupts chess after the fifth white move.</summary>
export function petTurn(state,petId,moves,random=Math.random){
 if(petId===1&&state.kind==='chess'&&state.ply>=9)return 'pigeon'
 return moves[Math.floor(random()*moves.length)]
}
