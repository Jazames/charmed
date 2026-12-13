/// <summary>Sing a quiet species reply after the second whistle note. Each note follows a pitch envelope.</summary>
export function reply(id,fx){
 const bird=[1,2,9,12,13,20,26,27,28,31].includes(id)
 const low=[5,6,7,16,21,23,32,36,39].includes(id)
 if(id===8||id===29){
  const pitch=id===8?209:374
  for(let j=0;j<8;j++){
   fx(pitch*1.34-j*7,pitch,.043,.088,j*.035,'triangle')
   fx(pitch*2.78,pitch*1.54,.072,.08,j*.035,'noise')
  }
  return
 }
 if(id===13||id===1){
  let f=id===13?392:487
  for(let delay of [0,.236]){
   fx(f,f*.85,.051,.296,delay,'sine')
   fx(f*2,f*1.76,.012,.26,delay,'sine')
  }
  return
 }
 if(bird){
  let f=[2,9,26,28,31].includes(id)?509+id*2:1107+id*8
  for(let i=0;i<2;i++){
   let base=f*(i?1.22:1),end=base*(i?.72:1.3)
   fx(base,end,.037,.229,i*.165,'triangle')
   fx(base*1.96,end*2,.014,.176,i*.165,'sine')
  }
  return
 }
 if(low){
  let f=141+id*1.91
  for(let k=1;k<4;k++)fx(f*k,f*.731*k,.054/k,.48,.042*k,'sine')
  fx(682,346,.061,.351,0,'noise')
  return
 }
 if([14,17,35,37].includes(id)){
  let f=id===35?609:id===17?669:435
  fx(f,f*1.41,.039,.229,0,'triangle')
  fx(f*1.39,f*.828,.033,.271,.103,'sine')
  fx(1800,771,.066,.187,.02,'noise')
  return
 }
 if([18,19,24,25,30].includes(id)){
  for(let delay of [0,.139])fx(980,2130,.069,.165,delay,'noise')
  return
 }
 const pitch=787+(id*31)%419
 for(let delay of [0,.117]){
  fx(pitch,pitch*1.42,.023,.128,delay,'sine')
  fx(2160,3240,.056,.117,delay,'noise')
 }
}
