// Floriated Kufic: the old angular hand without dots or signs, its uprights drawn up and ending in half palmettes, small blooms in the
// room between them. For Seljuk and Ilkhanid bands in stucco, brick and cut tile. Letters: bake/kufic.py. Here cut in stucco.
import { MeshStandardMaterial } from 'three';
import { D, raisedBand } from './example.js';
export const meta = {
  id: 'shared/script-kufic', name: { fa: 'خط کوفی گلدار، گچ‌بری', en: 'Floriated Kufic, cut in stucco' },
  kind: 'inscription', place: 'shared', made: 'code',
  size: { w: 3.28, d: 0.09, h: 0.8 },
  sources: ['src/lib/script/README.md'],
  budget: { tris: 30000 },
};
export function build() { const st = (c) => new MeshStandardMaterial({ color: c, roughness: 0.88 }); return raisedBand(D, 'kufic-line', st('#e6d9bf'), st('#b59a74'), { depth: 0.02 }); }
