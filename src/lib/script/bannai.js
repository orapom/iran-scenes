// Square Kufic (banna'i): writing that is the brick grid itself, glazed bricks among plain ones, one brick to a stroke. The cells are read off
// the photo with bake/cells.py. Here the name of God, turquoise in buff brick.
import { D, paintedBand } from './example.js';
export const meta = {
  id: 'shared/script-bannai', name: { fa: 'خط بنایی (کوفی معقلی)', en: "Square Kufic (banna'i) in glazed brick" },
  kind: 'inscription', place: 'shared', made: 'code',
  size: { w: 1.24, d: 0.07, h: 1.04 },
  sources: ['src/lib/script/README.md'],
  budget: { tris: 2000 },
};
export function build(ctx) { return paintedBand(ctx, D, 'bannai-allah', { ground: '#c39a68', ink: '#1f8f9c', edge: null, pad: 0.1, frame: [[0.05, '#26336e']], joint: ['#d9cdb4', 0.006], px: 700 }, 1.1); }
