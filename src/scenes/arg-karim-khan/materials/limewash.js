// A mottled lime-wash canvas shared by the plaster finishes and the painted bath dome.
import { rng, noise2 } from '../../../tex.js';
import { canvas } from './canvas.js';

// `tint` is the colour of fresh plaster, `amount` how strongly it is mottled (1 = the original wash).
export function limewash(tint=[255,240,212],amount=1) {
  const g=canvas(512,512),data=g.createImageData(512,512),r=rng(454),n=noise2(454,32),wide=noise2(455,8);
  for(let y=0;y<512;y++) for(let x=0;x<512;x++){
    const p=4*(512*y+x);
    const light=.96+amount*(-.26+wide(x/64,y/64)*.22+n(x/16,y/16)*.12+n(x/4,y/4)*.06+.12*r());
    data.data[p]=tint[0]*light; data.data[p+1]=tint[1]*light; data.data[p+2]=tint[2]*light;
    data.data[p+3]=255;
  }
  g.putImageData(data,0,0);
  return g;
}

