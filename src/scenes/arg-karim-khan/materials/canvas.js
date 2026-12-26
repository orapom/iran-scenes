// Canvas helpers for the procedural textures of the citadel's materials.
import { CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';

export function canvas(w,h) {
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  return c.getContext('2d');
}
// format: of a sheet of numbers only what is read (RedFormat for a bump map, RGFormat for a normal map: half or a quarter of the memory)
export function texture(g,color=true,format=null) {
  const t=new CanvasTexture(g.canvas); if(format) t.format=format;
  t.wrapS=t.wrapT=RepeatWrapping;
  if(color) t.colorSpace=SRGBColorSpace;
  return t;
}
export const distance=(x,n)=>Math.abs(x-n*Math.round(x/n));
