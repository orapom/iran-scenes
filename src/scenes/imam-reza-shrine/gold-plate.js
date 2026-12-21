// The gilded plates of the dome and the minaret as a material on its own: gold that mirrors the day or night
// environment (gold.js), with the plate texture (tone, polish and seams per plate, tex.js) and the warm floodlight wash
// by night. The parts make their own variants of it (goldMaterial with their own options); this is the dome's.
import { Vector3 } from 'three';
import { goldMaterial } from './gold.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/gold-plate', name: { fa: 'ورقهٔ طلا', en: 'Gilded copper plates' },
  kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['places/imam-reza-shrine/NOTES.md#colours-sampled-from-photos', 'reference photos c2, c5 (SOURCES.md)'],
};

export function build(ctx) {
  const S = shared(ctx);
  const m = goldMaterial(S.U, S.goldTex, S.env, { key: 'gold-dome', color: 0xe4c286, rough: 0.17, white: 0.6, flood: 1.45, floodY: new Vector3(22, 14, 0.85), env: 1.35, upMin: 0.3 });
  m.normalScale.set(0.35, 0.35);
  m.userData.applyColors = (col, night) => { S.night(night); m.envMap = night > 0.5 ? S.env.night : S.env.day; };
  return m;
}
