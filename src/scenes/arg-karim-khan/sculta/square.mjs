// Only the north and west streets are shown in the overhead reference.
// Offsets, crossings and the kerb returns are approximate. Each street ends where the mapped town streets take over
// (town-layout.js): the roundabout at x -82, the bend of the street at z -84.7, the crossing at z 109 (z is -y here).
export function square({block}){
  block('asphalt',64.6,-13.15,.002,12.6,195.7,.028);
  block('asphalt',-11.85,78.5,.002,140.3,12.4,.028);
  // Low stone kerbs stop at the crosswalks.
  for(const x of [58.28,70.92]){
    for(const [a,b] of [[x<60?-109.7:-108.1,-72],[-68,21],[25,72.3]])
      block('stone',x,(a+b)/2,.002,.25,b-a,.148);
  }
  for(const y of [72.28,84.72]){
    for(const [a,b] of [[y<80?-76.3:-80.6,-50],[-46,y<80?58.3:8]])
      block('stone',(a+b)/2,y,.002,b-a,.25,.148);
  }
  for(let k=-6;k<=6;k++){
    for(const y of [-70,23]) block('chalk',64.6+k*.89,y,.03,.42,3.51,.009);
    block('chalk',-48,78.5+k*.89,.03,3.52,.42,.009);
  }
  for(let j=-16;j<=16;j++){
    const p=j*6;
    if(p<84 && Math.abs(p+70)>4 && Math.abs(p-23)>4 && Math.abs(p-78.5)>8)
      block('chalk',64.6,p,.03,.115,2.34,.009);
    if(p>-76 && p<71 && Math.abs(p+48)>4 && Math.abs(p-64.6)>8)
      block('chalk',p,78.5,.03,2.34,.115,.009);
  }
}
