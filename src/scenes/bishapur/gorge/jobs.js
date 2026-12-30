// What of Tang-e Chogan is nothing but arithmetic, worked out beside the page (src/beside.js) while one is on the way there: the pictures of rock, gravel and masonry, the ground's sheets, the cliffs and the
// N mountain's face. It touches neither the page nor the graphics card. The same functions as on the page, so the same shapes. Until 30 Dec 2026 all of it was done on the page, some 10 ms in each picture: who
// jumped here on the map hovered before the gorge for 45 to 60 s on a slowed phone.
//   run(name, whole, { NX, NY }, heights)   heights: the N mountain's relief (face-map.js), an ArrayBuffer and not a Float32Array: the shared store makes a text of what it is asked, and a buffer's is `{}`
import { STATE } from '../outline.js';
import { work as rock } from './rock-tex.js';
import { work as gravel } from './gravel-tex.js';
import { stoneWork } from '../fortress/stone-tex.js';
import { steps as ground } from './ground.js';
import { steps as cliffs } from './cliff.js';
import { steps as dome } from './dome.js';
import { cragTops } from './crag.js';
import { reader } from './face-map.js';
import { pack } from './pack.js';

const all = (g) => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
export function run(name, whole, size, heights) { const was = STATE.complete; STATE.complete = whole; try { return work(name, whole, size && reader({ height: new Float32Array(heights), ...size })); } finally { STATE.complete = was; } }
function work(name, whole, relief) {
  const ctx = { era: whole ? 'complete' : 'today', relief, rock: 'rock', faceRock: 'faceRock', land: 'land' };   // (the materials by name: the page puts its own in their place)
  if (name === 'rock') return all(rock()); if (name === 'gravel') return all(gravel()); if (name === 'stone') return all(stoneWork());
  if (name === 'ground') return pack(all(ground(ctx))); if (name === 'dome') return pack(all(dome(ctx)));
  const G = all(cliffs(ctx)), { open, bare } = G.userData, few = (o) => Object.entries(o || {}).map(([id, { s, a, b, rim }]) => ({ id: +id, s, a, b, rim }));
  return { ...pack(G), open: few(open), bare: bare ? few(bare) : null, top: cragTops.get().slice() };
}
