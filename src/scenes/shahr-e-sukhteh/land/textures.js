// The tiling surfaces of the ground as textures (what they show: sheets.js). While the scene is built in steps a worker draws them and they are filled when they come.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from 'three';
import { M } from '../made.js';
const of = (name, an = 4) => (S) => {
  const t = new DataTexture(new Uint8Array(4), 1, 1, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = an;
  M.get([name, S], (r) => { t.image = { data: r.data, width: r.S, height: r.S }; t.needsUpdate = true; }); return t;
};
export const plaster = of('plaster'), strokes = of('strokes'), soil = of('soil'), gravel = of('gravel'), cracks = of('cracks'), clouds = of('clouds', 2);
