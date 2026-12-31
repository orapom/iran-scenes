// What tools/carry must be told of the shrine of Imam Reza: where its eye is kept, over which ground to ask what is drawn from where, how its floor's mirror is switched on.
import def from '../../../src/scenes/imam-reza-shrine.js';
import { VIEW, BOUNDS } from '../../../src/scenes/imam-reza-shrine/plan.js';
import { NEAR } from '../../../src/scenes/imam-reza-shrine/kit/chandelier.js';
const lamps = new Map(), xs = BOUNDS.map((p) => p[0]), zs = BOUNDS.map((p) => p[1]), net = (y, step) => { const f = (a) => Math.floor(Math.min(...a) / step) * step, c = (a) => Math.ceil(Math.max(...a) / step) * step; return { y, step, x0: f(xs), x1: c(xs), z0: f(zs), z1: c(zs) }; };
export const about = {
  id: 'imam-reza-shrine', def,
  crowd: (i) => (i === 0 ? { near: 12, far: 40, dot: 60, move: false } : { near: 15, far: 40, dot: 60 }),   // visitors.js, pilgrims.js

  // sheets of numbers the player can work out itself (rust/place/src/stuff.rs: which, and its numbers); match.mjs finds which of the scene's they are and proves them equal
  stuff: [[0, 256, 61], [0, 256, 300], [1, 1536], [2, 1024], [5, 512], [3, 16, 16, 512, 1301, 1, 1, 1], ...[[0.86, 0.85, 0.82, 0.42, 0.42, 0.43], [0.68, 0.675, 0.66, 0.34, 0.35, 0.37]].map((c) => [4, 7.2, 1.2, 0.6, 0.3, 1024, 907, ...c])],
  // the flag over the dome: its corners stay in their order, the wind moves them anew in every picture (rust/place/src/rules.rs, cloth)
  rule: (o) => (o === window.__irs.P.goldDome.userData.flag ? 11 : 0), raw: (o) => o === window.__irs.P.goldDome.userData.flag,
  of: (place, scene) => ({ root: scene.getObjectByName('imam-reza-shrine'), eye: window.__irs.eye, view: VIEW, mirror: (on) => { window.__irs.P.floor.userData.mirror = on; },
    // the chandeliers: the scene tells its mirrors of the ten nearest the eye; all it ever names are written down
    asked() { for (const v of NEAR.value) if (v.y > -900) lamps.set(v.toArray().join(), v.toArray()); }, extra: () => ({ lamps: [...lamps.values()] }),
    net: [net(1.6, 3), net(7, 4), net(12.6, 4), net(13.5, 8), net(18, 8), net(30, 8), net(44, 16), net(70, 24), net(120, 40), net(180, 40)] }),
};
