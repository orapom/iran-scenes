// Canvas helpers for the procedural textures of the citadel's materials.
import { CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';

export function canvas(w,h) {
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  return c.getContext('2d');
}
export function texture(g,color=true) {
  const t=new CanvasTexture(g.canvas);
  t.wrapS=t.wrapT=RepeatWrapping;
  if(color) t.colorSpace=SRGBColorSpace;
  return t;
}
export const distance=(x,n)=>Math.abs(x-n*Math.round(x/n));
