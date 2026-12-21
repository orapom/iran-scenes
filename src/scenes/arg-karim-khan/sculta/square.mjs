// Only the north and west streets are shown in the overhead reference.
// Offsets, crossings and the kerb returns are approximate.
export function square({block}){
  block('asphalt',64.6,0,.002,12.6,232,.028);
  block('asphalt',-20.85,78.5,.002,158.3,12.4,.028);
  block('asphalt',85.45,78.5,.002,29.1,12.4,.028);
  // Low stone kerbs stop at the crosswalks.
  for(const x of [58.28,70.92]){
    for(const [a,b] of [[-116,-72],[-68,21],[25,72.3],[84.7,116]])
      block('stone',x,(a+b)/2,.002,.25,b-a,.148);
  }
  for(const y of [72.28,84.72]){
    for(const [a,b] of [[-100,-50],[-46,58.3],[70.9,100]])
      block('stone',(a+b)/2,y,.002,b-a,.25,.148);
  }
  for(let k=-6;k<=6;k++){
    for(const y of [-70,23]) block('chalk',64.6+k*.89,y,.03,.42,3.51,.009);
    block('chalk',-48,78.5+k*.89,.03,3.52,.42,.009);
  }
  for(let j=-16;j<=16;j++){
    const p=j*6;
    if(Math.abs(p+70)>4 && Math.abs(p-23)>4 && Math.abs(p-78.5)>8)
      block('chalk',64.6,p,.03,.115,2.34,.009);
    if(Math.abs(p+48)>4 && Math.abs(p-64.6)>8)
      block('chalk',p,78.5,.03,2.34,.115,.009);
  }
}
