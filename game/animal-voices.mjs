// Frequencies are in hertz. Every call uses the same positional envelope as the animal's footsteps.
/// <summary>Layer pitched calls with small bursts of air, teeth or feathers for every species.</summary>
export function reply(id,fx){
 /// <summary>Combine a fundamental, a quieter overtone and breath.</summary>
 function call(a,b,length,delay=0,level=.056,grain=.17){
  fx(a,b,level,length,delay,'sine')
  fx(a*2.014,b*1.98,level*.31,length*.84,delay,'triangle')
  fx(a*3.1,b*2.7,level*grain,length*.91,delay,'noise')
 }
 /// <summary>Space the notes of a chatter, trill, bark or quack.</summary>
 function trill(notes,duration,gap,breath=.37){
  notes.forEach(([a,b],i)=>call(a,b,duration,i*gap,.052,breath))
 }
 /// <summary>Short exhalations with a downward pitch and a rough edge.</summary>
 function huff(pitch,length,delay=0){
  fx(pitch*5.4,pitch*1.8,.175,length,delay,'noise')
  fx(pitch*14,pitch*3.6,.075,length*.77,delay+.03,'noise')
  call(pitch*1.34,pitch*.74,length*.93,delay,.051,1.22)
 }
 switch(id){
  case 0:trill([[972,1510],[1210,1780],[1090,1390]],.11,.087);break
  case 1:call(444,383,.39);call(508,366,.48,.24);break
  case 2:trill([[411,289],[405,241]],.39,.34,2.38);break
  case 3:trill([[1380,1780],[1640,1220],[1410,1890],[1550,1330]],.09,.076);break
  case 4:case 38:{
   const f=id===4?691:935
   for(let j=0;j<6;j++){
    const start=j*.066
    fx(3360,1540,.099,.082,start,'noise')
    fx(f+(j%2)*110,f*.72,.035,.074,start,'triangle')
   }
   break
  }
  case 5:huff(98,.56);huff(76,.44,.31);break
  case 6:trill([[341,469],[453,417],[447,398],[433,357],[367,286]],.25,.096,.98);break
  case 7:call(133,194,.6,0,.082);call(194,107,.88,.29,.076,.67);break
  case 8:case 29:{
   const f=id===8?194:346
   for(let j=0;j<11;j++){
    const t=j*.032+(j>4?.061:0),hz=f*(j<5?1.59-.105*j:1.33-.062*(j-5))
    fx(hz,hz*.82,.068,.095,t,'triangle')
    fx(hz*3,hz*1.48,.104,.086,t,'noise')
   }
   break
  }
  case 9:trill([[547,341],[516,297]],.225,.176,1.75);break
  case 10:trill([[790,1210],[1070,755],[898,1423]],.2,.135);break
  case 11:trill([[525,403],[561,437],[499,368]],.119,.127,1.12);break
  case 12:trill([[1046,1372],[1409,888],[905,1388]],.25,.143,1.1);break
  case 13:call(392,331,.39);call(346,322,.59,.38);break
  case 14:trill([[591,959],[1177,483]],.239,.145,1.4);break
  case 15:trill([[604,860],[745,551],[632,829],[712,496]],.14,.102,.95);break
  case 16:huff(143,.41);call(110,74,.61,.19,.072,1.8);break
  case 17:trill([[843,1277],[1178,822],[964,1381]],.149,.119,.82);break
  case 18:trill([[1351,734],[1726,839],[1538,904]],.074,.147,1.36);break
  case 19:huff(324,.32);fx(2860,1603,.051,.24,.17,'noise');break
  case 20:trill([[536,772],[709,403],[557,751]],.31,.204,1.79);break
  case 21:huff(114,.56);call(92,61,.62,.25,.063,2);break
  case 22:trill([[335,493],[461,264]],.34,.28,1.62);break
  case 23:call(277,509,.62);call(512,341,.98,.34);break
  case 24:fx(583,1620,.11,.32,0,'noise');call(445,311,.36,.09,.028,.79);break
  case 25:
   for(const delay of [0,.053,.231,.289]){
    fx(2530,1320,.122,.072,delay,'noise')
    fx(1112,516,.038,.046,delay,'triangle')
   }
   break
  case 26:trill([[736,512],[756,554],[723,481]],.26,.188,1.04);break
  case 27:trill([[1217,799],[1086,1570]],.36,.247,1.75);break
  case 28:call(548,361,.54,0,.066,.91);call(507,406,.35,.34);break
  case 30:huff(77,.71);trill([[97,71],[92,64],[88,61]],.17,.126,1.48);break
  case 31:trill([[428,270],[388,228],[355,216]],.21,.187,2.07);break
  case 32:huff(238,.27);call(478,352,.43,.14,.036);break
  case 33:for(const t of [0,.131,.239])fx(923,2675,.071,.134,t,'noise');break
  case 34:call(322,511,.39);call(492,286,.47,.18,.05,.99);break
  case 35:call(493,771,.32);call(749,398,.61,.133);break
  case 36:case 39:
   call(427,779,.35)
   for(let j=0;j<5;j++)call(703-j*64,531-j*47,.196,.151+j*.086,.045,.93)
   if(id===39)for(const [i,f] of [988,1318,1568].entries())fx(f,f,.024,.59,.22+i*.1,'sine')
   break
  case 40:call(346,686,.25,0,.061,1.22);call(682,409,.61,.182,.08,1.34);break
  case 41:trill([[385,661],[560,343],[425,783],[604,337]],.185,.156,1.08);break
  case 42:huff(95,.44);huff(134,.22,.41);break
  case 43:call(79,183,.31,0,.069,2);call(168,77,.73,.22,.081,2.15);huff(98,.31,.89);break
  case 45:huff(174,.23);huff(136,.38,.24);break
  case 44:huff(173,.25);trill([[151,96],[123,81],[113,75]],.233,.18,1.84);break
  case 46:fx(3900,6400,.124,.29,0,'noise');fx(5900,2600,.138,.47,.21,'noise');break
  case 47:huff(89,.35);call(108,72,.61,.21,.074,1.83);huff(78,.21,.69);break
  case 48:trill([[253,159],[229,184],[267,156],[212,131]],.143,.126,1.58);break
  case 49:fx(2510,4470,.096,.157,0,'noise');fx(4180,1620,.087,.238,.125,'noise');call(582,295,.09,.33,.029);break
  case 37:trill([[412,647],[531,299]],.235,.184,1.73);break
 }
}
