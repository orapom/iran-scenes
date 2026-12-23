// Naskh, for long texts in small letters: verses on doors, tombs and framed panels. Here cut in stone. Letters: bake/penline.py.
import { MeshStandardMaterial } from 'three';
import { D, raisedBand } from './example.js';
export const meta = {
  id: 'shared/script-naskh', name: { fa: 'خط نسخ، برجسته در سنگ', en: 'Naskh, raised in stone' },
  kind: 'inscription', place: 'shared', made: 'code',
  size: { w: 2.88, d: 0.07, h: 0.54 },
  sources: ['src/lib/script/README.md'],
  budget: { tris: 30000 },
};
export function build() { const st = (c) => new MeshStandardMaterial({ color: c, roughness: 0.62 }); return raisedBand(D, 'naskh-line', st('#e4dccb'), st('#cfc4ae'), { depth: 0.009 }); }
