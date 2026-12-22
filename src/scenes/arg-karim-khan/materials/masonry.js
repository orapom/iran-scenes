// Brick, ashlar, paving, rubble and flagstone textures (colour + normal), drawn course by course.
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture, distance } from './canvas.js';

// One sixth of a drum flattened onto a 60 x 174 lattice of half-bricks.
// Each successive band has its own bond. The deepest pockets have a dark
// back and a sunlit sill, with a joint shared by the neighbouring bricks.
function pocket(x,y) {
  if(y<52) return 0;
  const d=distance;
  if(y===52||y===68||y===93||y===124) return x%2===0;
  if(y<68){
    const i=d(x,12), j=y-60;
    return (j>=-3 && j<=4 && (Math.abs(i+j-3)===0|| Math.abs(i-j-3)===0)) ||
      (Math.abs(j)===5&&i%6===0) || (i%6===0&&j===0);
  }
  if(y<93){
    const i=d(x,30),j=Math.abs(y-80);
    const a=i+j,b=15-i+j;
    return a===10||b===5||(a<=5&&a%2===1)||b<=1||Math.abs(i-10)+Math.abs(j-6)===1;
  }
  if(y<124){
    const i=d(x,15),j=d(y-116,16);
    const a=i+j,b=Math.abs(7-i)+8-j;
    return a===8||b===7||a===4||(a<=2&&a%2===0)||b===3||b===1;
  }
  if(y<129) return (y===126&&x%3!==1)||(y===127&&x%3===1);
  if(y<172){
    const i=d(x,12), j=y-130;
    if(j>=39) return d(x,6)+Math.abs(j-40)===1;
    const a=j+i;
    return a>=6&&a<=36&&a%6===0 ||
      (a>=6&&a<=36&&i===0&&a%6===1) ||
      i+Math.abs(j-2)===1||Math.abs(i-6)+Math.abs(j-35)===1;
  }
  return 0;
}

export function masonry(kind) {
  const tower=kind==='tower', stone=kind==='ashlar', ground=kind==='paving';
  const rubble=kind==='rubble', flagstone=kind==='flagstone';
  const w=tower?768:512,h=tower?1740:512;
  const cols=tower?60:stone?9:ground?8:rubble?22:flagstone?5:18;
  const rows=tower?174:stone?16:ground?10:rubble?33:flagstone?6:54;
  const r=rng(319+rows), n=noise2(rows,32);
  const a=canvas(w,h), b=canvas(w,h), im=a.createImageData(w,h), nm=b.createImageData(w,h);
  const rgb=im.data, norm=nm.data, height=new Float32Array(w*h);
  const base=tower?[189,149,107]:stone?[203,182,155]:ground?[211,196,177]:
    rubble?[150,125,103]:flagstone?[191,185,173]:[191,151,102];
  const grid=[];
  for(let j=0;j<rows;j++){
    const col=[], course=(r()-.5)*(ground?.025:.084);
    let shade=0,red=0;
    for(let i=0;i<cols;i++){
      if(!tower||i%2===j%2) { shade=(r()-.5)*(ground?.14:.22); red=r()-.5; }
      col.push([shade+course,red,tower&&pocket(i,j),tower&&(pocket(i-1,j)||pocket(i+1,j)||pocket(i,j+1))]);
    }
    grid.push(col);
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const ix=y*w+x, p=ix*4, u=x/w,v=1-(y+.5)/h;
    const grain=(r()-.5), wave=n(u*32,v*32), damp=n(u*5,v*8);
    const breakLine=rubble?.26*(n(u*38,v*52)-.5):flagstone?.11*(wave-.5):0;
    const row=v*rows+.036*(wave-.5)+.044*grain+breakLine, j=Math.max(0,Math.min(rows-1,Math.floor(row)));
    const col=u*cols+((j%2&&!tower)?.5:0)+.026*grain+.031*wave+(rubble?.18*(n(u*48,v*37)-.5):0);
    const i=(Math.floor(col)+cols)%cols,[shade,red,voided,edge]=grid[j][i],dy=row-j;
    const fy=Math.min(dy,1-dy),dx=col-Math.floor(col),fx=tower?
      (voided||grid[j][(i+1)%cols][2]||grid[j][(i+cols-1)%cols][2]?Math.min(dx,1-dx):(i%2===j%2?dx:1-dx)):Math.min(dx,1-dx);
    const joint=Math.min(fy*(stone?21:ground?50:flagstone?67:7.3),fx*(tower?10:ground?55:flagstone?67:27));
    const rounding=rubble?.28*Math.max(0,1-7*Math.hypot(fx,fy)):0;
    const rim=Math.min(1,Math.max(0,joint-rounding));
    const k=1+shade+.14*grain+.13*(wave-.5)+.18*(damp-.5);
    const grout=flagstone?.86:.67;
    let l=k*(grout+(1-grout)*rim);
    if(edge) l*=.86;
    if(voided) l=k*(.30+.15*(1-dy)+(dy<.19?.3:0));
    const dark=(tower&&j<34? .89:1);
    rgb[p]=base[0]*l*dark+red*9;
    rgb[p+1]=base[1]*l*dark+(1-rim)*4;
    rgb[p+2]=base[2]*l*dark+(1-rim)*13-red*7;
    rgb[p+3]=255;
    height[ix]=voided?-1.65+.14*rim:(flagstone?.10:.28)*rim+shade*.4+.08*grain+.05*wave;
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x,p=i*4;
    const dx=(height[y*w+(x+w-1)%w]-height[y*w+(x+1)%w])*1.55;
    const dy=(height[((y+1)%h)*w+x]-height[((y+h-1)%h)*w+x])*1.55;
    const l=127/Math.sqrt(1+dx*dx+dy*dy);
    norm[p]=128+dx*l; norm[p+1]=128+dy*l; norm[p+2]=128+l; norm[p+3]=255;
  }
  a.putImageData(im,0,0); b.putImageData(nm,0,0);
  return {map:texture(a),normalMap:texture(b)};
}

