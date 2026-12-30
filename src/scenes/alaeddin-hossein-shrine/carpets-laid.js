// The woven carpets of the mirrored hall, the tomb chamber and the north hall: all of one kind, 2.5 x 3.5 m, camel and rose with a slate-brown net oval, bound in dark tape (the shrine's own pictures
// os0482, os0733, carpet-row-tomb; drawn knot by knot in src/lib/carpets, design 'fish-hall'), laid edge to edge with the long side at right angles to the glazed wall. Lit in the shader by the room's windows and lamps.
import { Group } from 'three';
import { carpets } from '../../lib/carpets/carpets.js';
import { roomLit } from '../../lib/shrine/room-light.js';
import { DZ, FLOOR, NAVE, PIERS, ROOMS, SOUTH, TOMB } from './inner-plan.js';
import { inside } from './inside.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/carpets-laid', name: { fa: 'فرش‌های شبستان و روضه', en: 'The carpets of the hall and the tomb chamber' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 48.6, d: 24, h: 0.011 },
  sources: ['src/lib/carpets/SOURCES.md', 'places/alaeddin-hossein-shrine/NOTES.md#surfaces'], budget: { tris: 60000, textures: 1 },
};
const Y = FLOOR - 0.011;   // their pile ends level with the floor one walks on
// deep: how far the salmon and rust of the chart, read under warm lamps, go to the madder they are by daylight (pano2014: madder borders round an aubergine oval)
// tint: a share of the light, laid on at the end, for the carpets' own shader takes no notice of the material's colour
const dyes = (m, k, tint = 1, blue = 1) => { const f = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (sh, r) => { f?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 q = outgoingLight; float l = dot(q, vec3(0.3, 0.59, 0.11)), rd = smoothstep(1.28, 1.62, q.r / max(q.g, 1e-4)); q = mix(mix(vec3(l), q, 0.8) * vec3(0.98, 0.95, 1.04), q * vec3(1.02, 0.47, 0.56), rd * ${k.toFixed(2)}); outgoingLight = q * mix(0.6, 1.1, smoothstep(0.05, 0.36, l)) * vec3(${tint.toFixed(3)}, ${tint.toFixed(3)}, ${(tint * blue).toFixed(3)}); }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => key() + '-dyes' + k + '-' + tint + '-' + blue; return m; };
// the library's pile waves by a millimetre and a half, in steps of 20 cm: on a floor of a hundred carpets steps of 60 cm look the same and weigh a third; the bound edge stays whole
const thin = (g) => { const u = g.attributes.uv, N = u.count; let n = 1; while (n < N && u.getY(n) === u.getY(0)) n++; const m = N / n, keep = (k) => Array.from({ length: k }, (_, i) => i).filter((i) => i < 4 || i > k - 5 || (i - 3) % 3 === 0), A = keep(n), B = keep(m), I = []; for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < A.length - 1; i++) { const a = B[j] * n + A[i], b = B[j] * n + A[i + 1], c = B[j + 1] * n + A[i], d = B[j + 1] * n + A[i + 1]; I.push(a, c, b, b, c, d); } g.setIndex(I); };
const lay = (ctx, light, rows, tint, deep, blue) => { const G = new Group(); for (const r of rows) G.add(carpets(ctx, { design: 'fish-hall', rows: { y: Y, ...r }, unlit: true, dress: (m) => { return roomLit(deep ? dyes(m, deep, tint, blue) : m, light); } })); G.traverse((o) => { o.userData.noCollide = true; if (o.name === 'carpet') thin(o.geometry); }); return G; };
// light through the seven bays of the glazed north wall and the ends' doors by day, a bulb under every second capital by night
export function hallCarpets(ctx) {
  const { S } = inside(ctx), { x: X, z0, z1 } = SOUTH, win = [], lamp = [];
  for (const x of [-18, -10.8, -3.6, 3.6, 10.8, 18]) win.push([x, 2.2, z1 + 0.4, 1.05]); for (const s of [-1, 1]) win.push([s * (X - 0.4), 2.2, (z0 + z1) / 2, 0.9]);
  for (const x of [-16, 0, 16]) for (const z of [z0 - 6, z1 + 6]) lamp.push([x, 5, z, 1.7]);
  return lay(ctx, { box: [-X, X, 0, 9.6, z1, z0], amb: 0.2, win: win.map(([a, b, c, k]) => [a, b, c, k * 0.74]), lamp, reach: 0.05, dark: S.U.uLamp, lampDay: 0.12, lampCol: '#f3efe8' }, [{ x0: -X + 0.05, x1: X - 0.05, z0: z1 + 0.05, z1: z0 - 0.05 }, { x0: X - 2.6, x1: X - 0.1, z0: -23.6 + DZ, z1: -20.0 + DZ, y: 0.42 }], 0.8, 0.6);   // rosier and darker than drawn (int2015-2, dh-hall-end-whole); and one on the platform at the east end
}
// before the zarih and in the arms; the marble round it stays bare
export function tombCarpets(ctx) {
  const { S } = inside(ctx), x = ROOMS.x1, light = { box: [-x, x, 0, 12, -8.4, TOMB.s], amb: 0.12, win: [[4.4, 5.8, 0, 0.5], [-4.4, 5.8, 0, 0.5]], lamp: [[0, 4.4, 0, 0.92], [0, 4.4, -4.4, 0.3], [5.6, 3, -5.5, 0.5], [-5.6, 3, -5.5, 0.5]], lampDay: 0.75, reach: 0.07, dark: S.U.uLamp };
  return lay(ctx, light, [{ x0: -x, x1: x, z0: -3.8, z1: TOMB.s }, { x0: -x, x1: -1.98, z0: -8.4, z1: -3.81 }, { x0: 1.98, x1: x, z0: -8.4, z1: -3.81 }], 0.62, 0.95, 1.16);   // more madder than in the hall, the ground rose and the oval aubergine, not brown (pano2014; bl17: field 125, 96, 89, oval 74, 58, 54)
}
// the two halls of square piers, and the rooms between them up to the great hall's door (dh-pierhall-1, -7: the same kind; the long side across the nave, dh-hall-two)
export function pierCarpets(ctx) {
  const { S } = inside(ctx), Q = PIERS, G = new Group(); for (const s of [-1, 1]) { const X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], [x0, x1] = X(Q.x0, Q.x1), light = { box: [x0, x1, 0, 7, Q.zn, Q.zs], amb: 0.4, win: [[s * 21.4, 2.6, Q.zs, 0.5], [s * 11.2, 1.8, Q.zs, 0.6]], lamp: [[s * 11.9, 5.2, Q.ax, 1.0], [s * 17.1, 5.2, Q.ax, 1.0], [s * 17, 3.6, -11.6, 0.6], [s * 17, 3.6, -27.4, 0.8]], lampDay: 0.9, reach: 0.06, dark: S.U.uLamp }; G.add(lay(ctx, light, [{ x0: x0 + 0.02, x1: x1 - 0.02, z0: Q.zn + 0.03, z1: Q.zs - 0.03 }, { x0: Math.min(s * Q.in0, s * Q.x0), x1: Math.max(s * Q.in0, s * Q.x0), z0: Q.zn + 0.03, z1: Q.rows[2] - Q.hp }], 0.86, 0.3)); }
  const n = NAVE, light = { box: [-n.out, n.out, 0, 9, n.z1, n.z0], amb: 0.3, win: [], lamp: [[0, 4.6, Q.ax, 1.2], [5.6, 3.2, -11.5, 0.5], [-5.6, 3.2, -11.5, 0.5], [0, 4, -28, 0.7]], lampDay: 0.9, reach: 0.07, dark: S.U.uLamp }; G.add(lay(ctx, light, [{ x0: -n.out, x1: n.out, z0: n.s[1], z1: n.s[0] }, { x0: -9.28, x1: 9.28, z0: Q.ax - 2.3, z1: Q.ax + 2.3 }, { x0: -n.h, x1: n.h, z0: Q.ax + 2.31, z1: n.s[1] - 0.01 }, { x0: -n.h, x1: n.h, z0: n.n[0], z1: Q.ax - 2.31 }, { x0: -n.nx, x1: n.nx, z0: n.z1, z1: n.n[0] - 0.01 }], 0.8, 0.45)); return G;
}
// the north hall (no picture shows its floor: the same kind is assumed); light: its own even one
export function northCarpets(ctx, Q) {
  const { S } = inside(ctx), light = { box: [Q.x0, Q.x1, 0, Q.top, Q.z1, Q.z0], amb: 0.62, lamp: [], dark: S.U.uLamp };
  return lay(ctx, light, [{ x0: Q.x0 + 0.4, x1: 16.4, z0: Q.z1 + 0.5, z1: Q.z0 - 1.6, y: 0.036 }, { x0: 16.41, x1: Q.x1 - 0.4, z0: Q.ze + 0.2, z1: Q.z0 - 1.6, y: 0.036 }]);
}
// the front porch from end to end, one behind another with the long side along the passage, and before the gold doors (dh-porch-tile, dh-porch-carpets, dh-gold-door); daylight through the five arches
export function porchCarpets(ctx) {
  const { S } = inside(ctx), light = { box: [-12.6, 12.6, 0, 5.5, 5.8, 11.3], amb: 0.42, win: [[0, 3.2, 12.4, 0.8], ...[4.78, 8.72].flatMap((x) => [-x, x].map((q) => [q, 2.4, 11.9, 0.55]))], lamp: [[0, 4.4, 11, 0.8], ...[4.35, 9.6].flatMap((x) => [-x, x].map((q) => [q, 3.6, 9.55, 0.8]))], reach: 0.07, dark: S.U.uLamp }, y = 0.024;
  return lay(ctx, light, [{ x0: 2.45, x1: 9.36, z0: 8.44, z1: 10.66, turn: 90, nx: 2, nz: 1, y }, { x0: -9.36, x1: -2.45, z0: 8.44, z1: 10.66, turn: 90, nx: 2, nz: 1, y }, { x0: -2.1, x1: 2.1, z0: 6.35, z1: 11.2, turn: 90, nx: 1, nz: 2, y }], 0.85, 0.4);
}
export function build(ctx) { return hallCarpets(ctx); }
