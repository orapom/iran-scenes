// What makes the great flat roofs read as roofs from the air (photo air5): a raised edge with a pale coping round each
// building, long sheds of ribbed sheet metal, brick stair heads with their doors, and runs of duct between the plant.
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { mats } from './mats.js';
import { box } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/roof-works', name: { fa: 'سوله‌ها و اتاقک‌های بام', en: 'Sheds, stair heads and edges of the roofs' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 14, d: 7, h: 2.8 }, sources: ['places/imam-reza-shrine/SOURCES.md'], budget: { tris: 12000 },
};
const UP = new Vector3(0, 1, 0);
// a unit shed: walls to 0.55, a gable along x with the eaves standing proud
function shed() {
  const P = [], quad = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), e = 0.53, y = 0.55, w = 0.5;
  for (const s of [-1, 1]) {
    const f = s > 0 ? quad : (a, b, c, d) => quad(d, c, b, a);
    f([-w, 0, s * w], [w, 0, s * w], [w, y, s * w], [-w, y, s * w]); f([-e, y - 0.04, s * e], [e, y - 0.04, s * e], [e, 1, 0], [-e, 1, 0]);
    f([s * w, 0, w], [s * w, 0, -w], [s * w, y, -w], [s * w, y, w]); const t = [[s * w, y, w], [s * w, y, -w], [s * w, 1, 0]]; P.push(...(s > 0 ? t : t.reverse()).flat());
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
const inst = (geo, mat, L) => { const m = new InstancedMesh(geo, mat, L.length); L.forEach((q, i) => m.setMatrixAt(i, q)); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; return m; };
// rings: [points, y] of the roofs' edges; onRoof(x, z) gives the roof's height or 0; r the random stream.
// Returns the group and hit(x, z): whether a shed or stair head already stands there.
// fixed: sheds at known places, [x, y, z, length, height, depth, turned].
export function roofWorks(K, rings, onRoof, area, r, fixed = []) {
  const G = new Group(), rims = [], sheds = [], heads = [], doors = [], ducts = [], held = [], M = () => new Matrix4(), Q = new Quaternion();
  for (const [p, y] of rings) p.forEach(([ax, az], i) => { const [bx, bz] = p[(i + 1) % p.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.5) return; Q.setFromAxisAngle(UP, Math.atan2(-(bz - az), bx - ax)); rims.push(M().compose(new Vector3((ax + bx) / 2, y, (az + bz) / 2), Q, new Vector3(L + 0.4, 0.85, 0.42))); });
  const fits = (x, z, w, d) => { const y = onRoof(x, z); return y && [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]].every(([i, j]) => onRoof(x + i * w / 2, z + j * d / 2) === y) ? y : 0; };
  for (let x = area[0]; x < area[1]; x += 19) for (let z = area[2]; z < area[3]; z += 15) {
    const t = r(), cx = x + r() * 4, cz = z + r() * 4, turn = r() < 0.5, long = 9 + r() * 6, deep = 5 + r() * 2.5; if (t > 0.72) continue;
    if (t < 0.4) { const w = turn ? deep : long, d = turn ? long : deep, y = fits(cx, cz, w, d); if (!y) continue; Q.setFromAxisAngle(UP, turn ? Math.PI / 2 : 0); sheds.push(M().compose(new Vector3(cx, y, cz), Q, new Vector3(long, 2 + r() * 0.8, deep))); held.push([cx, cz, w / 2 + 1.6, d / 2 + 1.6]); }
    else if (t < 0.58) { const y = fits(cx, cz, 6, 5); if (!y) continue; heads.push(M().makeScale(5, 2.7, 3.8).setPosition(cx, y, cz)); doors.push(M().makeScale(1, 2, 0.1).setPosition(cx, y, cz + 1.92)); held.push([cx, cz, 4, 3.4]); }
    else { const y = fits(cx, cz, turn ? 1 : 14, turn ? 14 : 1); if (!y) continue; for (const o of [0, 1.1]) ducts.push(M().makeScale(turn ? 0.55 : 14, 0.5, turn ? 14 : 0.55).setPosition(cx + (turn ? o : 0), y + 0.25, cz + (turn ? 0 : o))); held.push([cx, cz, turn ? 2 : 8, turn ? 8 : 2]); }
  }
  for (const [x, y, z, l, h, d, turn] of fixed) { Q.setFromAxisAngle(UP, turn ? Math.PI / 2 : 0); sheds.push(M().compose(new Vector3(x, y, z), Q, new Vector3(l, h, d))); }
  const u = box(-0.5, 0.5, 0, 1, -0.5, 0.5); for (const [g, m, L] of [[u, K.plaster, rims], [shed(), K.sheet, sheds], [u, K.brick, heads], [u, K.grey, [...doors, ...ducts]]]) if (L.length) G.add(inst(g, m, L));
  return { group: G, hit: (x, z) => held.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d) };
}
export function build(ctx) { const { group } = roofWorks(mats(ctx), [[[[-20, -15], [20, -15], [20, 15], [-20, 15]], 0.01]], (x, z) => (Math.abs(x) < 19 && Math.abs(z) < 14 ? 0.01 : 0), [-20, 20, -15, 15], (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })()); group.name = meta.id; return group; }
