// A whole text in its field: the cut signs and, today, what the weather has made of the stone round them. For every panel of the site, each with its own palace's stone.
//   at = { O, T, N } (wedges.js); stone(): a new material of the wall's own stone; cracks, flakes: ribbons [[x, y, half breadth], ...] in the text's units; lost: signs 'line,number' (from 0) not to be seen;
//   skin(): the bare material under the stains, in the palace's light;   grey, ochre, dark: how strong the worn grey skin, the water's ochre and the crust in the cuts are on this stone, 0..1; from: metres from which the text is cut
// Nothing is made before somebody comes within `from` metres and AHEAD more; it shows when its shaders are ready and one is within `from`; farther off a page of signs is less than a shimmer, and the wall stands plain.
import { LOD, Group, Mesh, Vector3 } from 'three';
import { cutSteps, cutLines, crust, fieldSkin, ribbon } from './wedges.js';
import { cutStone, skinStone, weatherStone, skinBase } from './cut.js';
import { taLight } from '../tachara-stone.js';
import { whenReady } from '../ahead.js';

const eye = new Vector3(), at0 = new Vector3(), AHEAD = 35;   // metres: a second or so of the fastest flight
export function textPanel(name, text, at, { complete, stone, skin = () => taLight(skinBase()), cracks = [], flakes = [], lost = text.lost ? text.lost.split(' ') : null, grey = 0.7, ochre = 0.4, dark = 0.78, from = 45, out = 0 }) {
  const lod = new LOD(), g = new Group(), { O, T, N } = at; lod.name = name; g.name = name + '-text';
  const c = [O[0] + T[0] * text.w / 2, O[1] - text.h / 2, O[2] + T[2] * text.w / 2]; lod.position.set(...c); g.position.set(-c[0], -c[1], -c[2]); lod.addLevel(g, 0); lod.addLevel(new Group(), from);
  const P = { ...at, O: [O[0] + N[0] * out, O[1], O[2] + N[2] * out] }; let made = false;
  // made a few milliseconds a frame: a page of signs is 40 to 120 ms of work
  function* making() { const L = lost && new Set(lost); let order = 1;
    const add = (part, geo, mat) => { const m = new Mesh(geo, mat); m.name = name + '-' + part; m.userData.noCollide = true; m.renderOrder = order++; m.visible = false; g.add(m); };
    if (!complete) {
      if (grey) add('weather', fieldSkin(text, P), weatherStone(skin(), { grey, ochre })); yield;
      if (dark && text.lines) add('crust', crust(text, { ...P, share: 1 }), skinStone(skin(), { tint: [0.105, 0.095, 0.085], tint2: [0.24, 0.22, 0.195], size: 0.017, share: 0.62, edge: 0.34, alpha: dark, soft: 0.42 })); yield;
      flakes.forEach((p, i) => add('flake', ribbon(text, p, { ...P, out: 0.0009, seed: i + 11 }), skinStone(skin(), { tint: [0.52, 0.43, 0.32], tint2: [0.38, 0.31, 0.235], size: 0.016, share: 0.68, edge: 0.4, alpha: 0.95, soft: 0.12, bump: 0.004 }))); yield;
    }
    const signs = text.words ? cutLines(text, P) : yield* cutSteps(text, { ...P, skip: !complete && L ? (l, i) => L.has(l + ',' + i) : null }); yield;
    add('signs', signs, cutStone(stone(), complete ? { dust: [0.05, 0.055, 0.06], pale: 0.05 } : text.words ? { dust: [0.2, 0.17, 0.13], dark: 0.85, pale: -0.25, lean: 1.6 } : {}));
    if (!complete) cracks.forEach((p, i) => { add('crack-lip', ribbon(text, p.map(([x, y, w]) => [x + 1.5, y, w * 1.18 + 2.5]), { ...P, out: 0.002, seed: i + 1 }), skinStone(skin(), { tint: [0.13, 0.105, 0.08], tint2: [0.26, 0.21, 0.155], size: 0.013, share: 0.64, edge: 0.35, alpha: 0.88, soft: 0.2, bump: 0.003 }));
      if (!p.open) add('crack', ribbon(text, p, { ...P, out: 0.0026, seed: i + 1 }), skinStone(skin(), { tint: [0.92, 0.89, 0.82], tint2: [0.7, 0.62, 0.5], size: 0.015, share: 0.66, edge: 0.45, alpha: 1, soft: 0.1, bump: 0.005 })); });
    whenReady(g, () => { for (const m of g.children) m.visible = true; });
  }
  let it = null; const make = (ms = Infinity) => { it ??= making(); const t = performance.now(); do { if (it.next().done) { made = true; return; } } while (performance.now() - t < ms); };
  lod.update = function (camera) { LOD.prototype.update.call(this, camera); if (!made && (it || eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(at0.setFromMatrixPosition(this.matrixWorld)) < from + AHEAD)) make(4); };
  lod.userData.make = () => made || make(); return lod;
}
export const open = (p) => Object.assign(p, { open: true });   // a crack without mortar: dark only
