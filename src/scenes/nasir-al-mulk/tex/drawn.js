// The mosque's pictures as the parts ask for them: each call gives a texture at once. While the scene is built in steps its sheet stays empty until a worker has drawn
// it (src/beside.js; the scene waits for all of them before its first picture); in a view made in one go it is drawn here and now. The same picture either way.
// (A helper, not a part: no meta, no build.)
import { beside } from '../../../beside.js';
import { asTexture } from './canvas.js';
import { LIST } from './list.js';
import { RUGS } from './rugs.js';

let B = null;
const TILED = new Set(['diamondTex', 'southStrip', 'groundTex', 'wallPanel', 'stripTex', 'brickTexture', 'stoneTexture', 'floorTexture', 'pavingTexture', 'roofTexture', 'woodTexture', 'alleyTexture', 'knotTex', 'dotsTexture', 'friezeTexture']);   // these repeat (as their last line says: tex(c)); a part may set the wrapping of its texture itself, at once
export const beginDrawing = (ctx) => { B = ctx.soon ? beside(ctx, () => import('./drawn.job.js'), (name, ...args) => LIST[name](...args)) : null; };
export function* allDrawn() { const b = B; B = null; if (b) yield* b.all(); }
const ONCE = new Map();   // pictures asked for by several materials, all laid on alike: one texture for all of them
const drawn = (name, once = false) => (...args) => {
  const key = once && name + JSON.stringify(args); if (once && ONCE.has(key)) return ONCE.get(key);
  let t; if (!B) t = LIST[name](...args); else {
    const c = document.createElement('canvas'); c.width = c.height = 1; t = asTexture(c, true, TILED.has(name));
    B.get([name, ...args], (r) => {
      if (r.isTexture) t.image = r.image; else { if (r.rep !== TILED.has(name) || !r.srgb) console.warn(name, 'is not in TILED as it is drawn'); c.width = r.c.width; c.height = r.c.height; c.getContext('2d').drawImage(r.c, 0, 0); r.c.close(); }
      t.needsUpdate = true;
    });
  }
  if (once) ONCE.set(key, t); return t;
};
export const iwanPanel = drawn('iwanPanel'),
  upperPanel = drawn('upperPanel'),
  wreathSquare = drawn('wreathSquare'),
  goldSpandrel = drawn('goldSpandrel'),
  blueSpandrel = drawn('blueSpandrel'),
  diamondTex = drawn('diamondTex'),
  smallPanel = drawn('smallPanel'),
  paleSpandrel = drawn('paleSpandrel'),
  blueSquare = drawn('blueSquare'),
  friezeRow = drawn('friezeRow'),
  archPanel = drawn('archPanel'),
  southStrip = drawn('southStrip'),
  spandrelHalf = drawn('spandrelHalf'),
  squarePanel = drawn('squarePanel'),
  groundTex = drawn('groundTex', true),
  wallPanel = drawn('wallPanel'),
  stripTex = drawn('stripTex', true),
  qiblaWallTexture = drawn('qiblaWallTexture'),
  brickTexture = drawn('brickTexture', true),
  stoneTexture = drawn('stoneTexture', true),
  floorTexture = drawn('floorTexture'),
  pavingTexture = drawn('pavingTexture'),
  roofTexture = drawn('roofTexture'),
  woodTexture = drawn('woodTexture', true),
  alleyTexture = drawn('alleyTexture'),
  runnerTexture = drawn('runnerTexture'),
  knotTex = drawn('knotTex'),
  archFloralTexture = drawn('archFloralTexture'),
  dotsTexture = drawn('dotsTexture'),
  domeBrickTexture = drawn('domeBrickTexture', true),
  bandTexture = drawn('bandTexture'),
  domeFloralTexture = drawn('domeFloralTexture', true),
  netTexture = drawn('netTexture', true),
  friezeTexture = drawn('friezeTexture'),
  bandText = drawn('bandText');
const rug = drawn('rugTexture'); export const rugTextures = () => Array.from({ length: RUGS }, (_, n) => rug(n));
export { STRIP } from './strips.js'; export { DESIGNS } from './wall-panels.js'; export { KNOT } from './knot-mosaic.js'; export { Q } from './qibla-wall.js';
