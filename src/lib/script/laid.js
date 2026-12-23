// Thuluth set piece by piece where the original has it (a layout table read off the photo, bake/table.py): the right panel over the
// great iwan of the shrine of Sayyid Ala al-Din Husayn, Shiraz: the basmala and 89:27-30, two rows laced through each other, the last yeh
// turned back into the long line between them. Words, places, breadths and colours after the photo; the strokes are ours. Signs that found no
// clear place beside their own letter are left out. This one is the library's example and test.
import { D, paintedBand, vine } from './example.js';
export const meta = {
  id: 'shared/script-laid', name: { fa: 'خط ثلث درهم‌بافته، از روی کتیبهٔ اصلی', en: 'Interlaced thuluth, laid out after the original' },
  kind: 'inscription', place: 'shared', made: 'code',
  size: { w: 5.35, d: 0.07, h: 0.86 },
  sources: ['src/lib/script/README.md', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 2000 },
};
// the navy field with its pointed ends on the turquoise of the frame, in shares of the written field
const FIELD = [[0.078, 0.5], [0.15, 0], [0.86, 0], [0.925, 0.5], [0.86, 1], [0.15, 1]];
export const LOOK = { ground: '#356a78', ink: '#dcd9d0', signs: '#a3a8bd', edge: ['#20264f', 0.003], frame: [[0.05, '#8a8272'], [0.012, '#5a4a44']], pad: 0, px: 1100,
  scrolls(g, x, y, w, h, px) { vine({ ground: '#356a78', stem: '#6f98a0', leaf: '#8fb0b0' }, { pitch: 0.16 })(g, x, y, w, h, px); g.fillStyle = '#353a63'; g.strokeStyle = '#8d9aa8'; g.lineWidth = 0.008 * px; g.beginPath(); FIELD.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](x + u * w, y + v * h)); g.closePath(); g.fill(); g.stroke(); } };
export function build(ctx) { return paintedBand(ctx, D, 'laid-fajr', LOOK, 1.1); }
