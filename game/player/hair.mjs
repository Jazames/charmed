import {joint,bead,cord,fuse,loft,blend,tau} from './surface.mjs'
import {swing} from './motion.mjs'

const pigment=['#532138','#17152d','#df8938','#a32c25','#7936ae']
const glint=['#ed8966','#967aca','#ffeda2','#ffc273','#ff9aff']
/// <summary>Layer a swept fringe, gathered roots and free locks. Accents follow the comb direction.</summary>
export function hairstyle(head,hair,cut,dye){
 const base=pigment[hair],warm=glint[hair],dark=blend(base,'#150e28',.49)
 const scalp=joint(head),gold='#ffd068'
 /// <summary>Blend the exposed outer side of a lock toward the highlights.</summary>
 function lock(g,points,r,tone=0,edge=1,tip=.035){
  cord(g,blend(base,warm,tone),points,r,tip,.44)
  if(!edge)return
  const line=points.map(([x,y,z],i)=>{
   const u=i/(points.length-1),w=r*(1-(1-tip)*u**3-.56*(1-u)**3)
   return [x-w*.16,y+w*.22,z+edge*w*.94]
  })
  cord(g,blend(base,warm,.13+tone),line,r*.085,.03,.03)
 }
 loft(scalp,dark,[[-.168,.036,.002,-.083],[-.12,.149,.078,-.076],[-.048,.199,.131,-.076],
  [.042,.21,.164,-.052],[.115,.204,.185,-.019],[.18,.166,.162,-.01],[.23,.106,.107,-.01],[.254,.001,.002,-.022]])
 // The locks fan out from a common part and wrap all the way behind the ears.
 for(const s of [-1,1]){
  for(let k=0;k<5;k++){
   const y=.153-k*.022
   lock(scalp,[[s*.016,.216,-.085],[s*.123,.193,-.085-k*.009],
    [s*.169,y,-.104],[s*.139,y-.071,-.147],[s*.041,.014-k*.02,-.167]],.049,k%2*.032,-1)
  }
  lock(scalp,[[.11*s,.19,.033],[.185*s,.1,.013],[.176*s,.028,-.077],[.105*s,.023,-.174]],.052,.014,0)
  if(cut!==2)for(let i=0;i<4;i++){
   const high=s===1?.021:0
   lock(scalp,[[-.05,.199,.111-i*.024],[s*.063-.036,.194+i*.013+high,.151-i*.02],
    [s*.149,.128+i*.031,.139-i*.022],[s*.197,.052+i*.032,.058-i*.02],
    [s*.133,.012+i*.025,-.12]],.046,.013*(i%3),i===0?1:0)
  }
  lock(scalp,[[s*.139,.137,.113],[s*.173,.061,.099],[s*.173,-.036,.096],
    [s*.169,-.104,.105],[s*.189,-.155,.085]],.021,.026)
 }
 if(cut===2){
  for(let i=-5;i<=5;i++){
   const x=i*.031
   lock(scalp,[[x*.36,.222,.064],[x*.83,.165,.164-2*x*x],[x,.108,.183-2.1*x*x],
    [x+.013,.064-.01*Math.sin(i*3),.189-2.2*x*x]],.032,.012*(i%2+1),1,.11)
  }
 }else{
  lock(scalp,[[-.052,.178,.137],[-.011,.158,.167],[.106,.098,.168],[.167,.026,.132],[.152,-.054,.125]],.025,.032)
  lock(scalp,[[-.049,.189,.139],[-.106,.123,.157],[-.156,.071,.136],[-.173,-.018,.099]],.021,.025)
 }
 const tied=cut===0||cut===3
 if(tied){
  for(let i=-5;i<=5;i++){
   const a=i*.28,x=Math.sin(a),z=Math.cos(a)
   lock(scalp,[[.145*x,-.087+.07*x*x,-.117*z],[.195*x,-.016,-.191*z],
    [.168*x,.093,-.186*z],[.082*x,.179,-.175]],.043,i%3===0?.029:0,-1)
  }
 }else if(cut===2){
  for(const s of [-1,1]){
   bead(scalp,gold,s*.179,.082,-.11,.06)
   bead(scalp,base,s*.225,.091,-.134,.092,.1,.101)
   for(let i=0;i<5;i++){
    const a=i*tau/5,x=.08*Math.sin(a),y=.077*Math.cos(a)
    lock(scalp,[[s*.175,.07,-.075],[s*(.228+x),.09+y,-.102],
     [s*(.225+x*.86+y*.42),.096+y*.83-x*.42,-.173],[s*.215,.085,-.23]],.039,.018*i,-1)
   }
   bead(scalp,dye,s*.237,.073,-.23,.025)
  }
 }else{
  for(let i=-8;i<=8;i++){
   const a=i*.208,x=Math.sin(a),z=Math.cos(a)
   lock(scalp,[[.072*x,.224,-.092*z],[.149*x,.147,-.165*z],[.189*x,.031,-.18*z],
    [.195*x,-.117,-.17*z],[.188*x,-.194,-.157*z],[.155*x,-.242+.017*Math.sin(i*9),-.111*z+.039]],
    .051,i%3===1?.043:.007,-1,.095)
  }
 }
 if(!tied){fuse(scalp);return null}
 const tail=joint(head,0,.175,-.198)
 bead(scalp,gold,0,.173,-.168,.112,.104,.073)
 bead(scalp,dye,0,.175,-.179,.114,.092,.075)
 if(cut===0){
  for(let i=-4;i<=4;i++){
   const x=i/4
   lock(tail,[[.047*x,.018,.025],[.083*x,.017,-.079+.034*x*x],[.113*x,-.109,-.133+.075*x*x],
    [.099*x+.02,-.318,-.118+.068*x*x],[.124*x+.053,-.511,-.085+.064*x*x],
    [.118*x-.025,-.697+.096*x*x,-.117],[.104*x-.098,-.728+.111*x*x,-.147]],
    .057,i%3===0?.038:.004,-1)
  }
 }else{
  for(let i=0;i<8;i++){
   const s=i%2?1:-1,w=1-i*.059,y=-.094*i,z=-.07-Math.min(.078,i*.028)
   lock(tail,[[s*.026*w,y+.038,z+.059],[s*.062*w,y-.005,z],[s*.02*w,y-.08,z-.024],
    [-s*.045*w,y-.117,z],[-s*.039*w,y-.15,z+.049]],.073*w,i%2?.035:.012,-1,.16)
  }
  bead(tail,gold,0,-.81,-.151,.057,.038,.057)
  for(let i=-1;i<=1;i++)lock(tail,[[0,-.821,-.147],[.018*i,-.87,-.14],[.026*i+.05,-.99,-.183]],.031,.028,-1)
 }
 fuse(scalp);fuse(tail)
 return swing(tail,cut===3?39:62)
}
