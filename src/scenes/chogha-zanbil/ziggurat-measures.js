// The ziggurat's measures (metres; NOTES.md#ziggurat). Each side has its own frame: x runs along the side (s), z straight out
// from the centre (d). Sides: SW (the classic photograph's left face), SE (its right face), NE, NW.
import { Matrix4 } from 'three';
import { frame } from './footing.js';
export const SIDES = { SW: 0, SE: -90, NE: 180, NW: 90 };
// It is not square: on the map its corners are 91.4 and 88.6 degrees, and on the excavation's plan its north-east and south-west faces and the rows of
// rooms behind them run about 1.4 degrees off square with the other two (NOTES.md#angles). Built square, then leaned by this much.
export const LEAN = Math.tan(1.4 * Math.PI / 180);
export const sideFrame = (deg = 0) => ({ ...frame(0, 0, deg), k: LEAN });
export function lean(o, lamps, from = 0) {   // the meshes of a thing built square, and the lamps it added
  const M = new Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, -LEAN, 0, 1, 0, 0, 0, 0, 1); o.traverse((m) => { if (m.isInstancedMesh) { const a = m.instanceMatrix.array; for (let i = 0; i < a.length; i += 16) a[i + 14] -= LEAN * a[i + 12]; } else if (m.isMesh) m.geometry.applyMatrix4(M); }); for (const l of lamps?.slice(from) || []) l[2] -= LEAN * l[0]; return o;
}
export const PLINTH = { half: 52.6, top: 1.3 };          // 105.2 m a side
export const BAY = 7.6;                                   // one buttress and one recess, from the photograph (r51)
export const S1 = { half: 49.5, top: 6.1, tower: 9.0 };   // the first stage as restored today
export const DOOR = { w: 2.2 };
// the stages of the finished ziggurat: half the side, foot, top. The first is measured (about 8 m high, 99-105 m a side); the
// height of the whole (about 52 m, five stages) is the excavator's; the stages between are shared out from the plan's outlines
// of the inner towers: inferred.
export const STAGES = [
  { half: 49.7, y0: 1.3, y1: 8.0 },
  { half: 35.0, y0: 8.0, y1: 19.55 },
  { half: 25.5, y0: 19.55, y1: 31.1 },
  { half: 17.3, y0: 31.1, y1: 42.65 },
  { half: 9.8, y0: 42.65, y1: 50.6 },
];
