// Strings of small flags over a street or a court: a rope that hangs in its curve, the flags sewn to it, the whole string swinging in the wind and each
// flag fluttering on it. All strings of one call are two draw calls.
import { Color, CylinderGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { Cloth } from '../cloth.js';
import { designOf } from './designs.js';
import { COLOURS } from './plain.js';

export const meta = {
  id: 'shared/bunting', name: { fa: 'ریسهٔ پرچم', en: 'Strings of small flags' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 9, d: 2.2, h: 4.4 }, budget: { tris: 60000 },
  sources: ['places/alaeddin-hossein-shrine/SOURCES.md v-kwn93s7-30 (strings over the east court); sizes of the flags are ours'],
};
const A = new Vector3(), B = new Vector3(), P = new Vector3(), O = new Vector3(), D = new Vector3(), UP = new Vector3(0, 1, 0), Q = new Quaternion(), R = new Quaternion(), M = new Matrix4(), T = new Matrix4(), ONE = new Vector3(1, 1, 1);
// strings: [[from, to], ...] points in metres; sag: how far the middle hangs below the line, as a part of the length; flag: [breadth, height];
// gap: metres of bare rope between two; shape: 'triangle' | 'rect'; colours: names of plain colours or CSS colours, in turn; design: a drawing for every flag instead
export function bunting(ctx, { strings = [[[-3, 3, 0], [3, 3, 0]]], sag = 0.05, flag = [0.2, 0.28], gap = 0.06, shape = 'triangle', colours = ['green', 'white', 'red'], design = null, rope = '#cfcabb', near = 6, still, wind, calm, look = {} } = {}) {
  const G = new Group(), items = [], rest = [], ropes = [], owner = [], ropeOwner = [], [w, h] = flag, segs = 14; G.name = 'bunting';
  const curve = (s, u, out) => out.set(...s[0]).lerp(B.set(...s[1]), u).setY(s[0][1] + (s[1][1] - s[0][1]) * u - s.sag * 4 * u * (1 - u));
  strings.forEach((q, k) => {
    const s = [q[0], q[1]], L = A.set(...s[0]).distanceTo(B.set(...s[1])); s.sag = L * sag; const n = Math.max(1, Math.floor((L - 0.3) / (w + gap))), yaw = Math.atan2(-(s[1][2] - s[0][2]), s[1][0] - s[0][0]);
    for (let i = 0; i < n; i++) { const u = (0.15 + (L - 0.3) * (i + 0.5) / n) / L; curve(s, u - 0.01, A); curve(s, u + 0.01, P); const roll = Math.atan2(P.y - A.y, Math.hypot(P.x - A.x, P.z - A.z)); curve(s, u, P); const c = design ? null : colours[i % colours.length]; items.push({ at: P.toArray(), turn: yaw, roll, color: c && (COLOURS[c] || c) }); owner.push(k); }
    for (let i = 0; i < segs; i++) { curve(s, i / segs, A); curve(s, (i + 1) / segs, P); D.copy(P).sub(A); const l = D.length(); ropes.push(new Matrix4().compose(O.copy(A).add(P).multiplyScalar(0.5), Q.setFromUnitVectors(UP, D.normalize()), new Vector3(1, l, 1))); ropeOwner.push(k); }
  });
  const d = designOf(design || 'cloth', w, h), c = new Cloth(ctx, { hang: 'bar', w, h, taper: shape === 'triangle' ? 1 : 0, grid: [6, 7], items, near, still, wind, calm, air: 0.03, mass: 0.1, nearDist: 7, thick: 0.0006, name: 'bunting', look: { hem: 0, hemEnd: 0, thru: 0.65, crease: 0.3, ...d.look, ...look } });
  const r = new InstancedMesh(new CylinderGeometry(0.0035, 0.0035, 1, 5, 1, true), new MeshStandardMaterial({ color: new Color(rope), roughness: 0.9, name: 'bunting-rope' }), ropes.length); ropes.forEach((m, i) => r.setMatrixAt(i, m)); r.computeBoundingSphere(); r.castShadow = true; r.name = 'bunting-rope'; r.userData.noCollide = true;
  G.add(r, c.object); c.at.forEach((m) => rest.push(m.clone())); const far = strings.map(() => 0), S = strings.map(([a, b]) => ({ o: new Vector3(...a), axis: new Vector3(...b).sub(new Vector3(...a)).normalize(), mid: new Vector3(...a).add(new Vector3(...b)).multiplyScalar(0.5), len: new Vector3(...a).distanceTo(new Vector3(...b)) }));
  // the whole string leans off the wind about the line between its ends, and swings
  const E = new Vector3(), turn = (k, a) => { const s = S[k]; return T.makeTranslation(s.o.x, s.o.y, s.o.z).multiply(M.makeRotationFromQuaternion(R.setFromAxisAngle(s.axis, a))).multiply(M.makeTranslation(-s.o.x, -s.o.y, -s.o.z)); }, F = new Matrix4();
  let tick = 0; const swing = (t, cam) => {
    const W = c.wind, l = c.local; if (cam) E.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(F.copy(G.matrixWorld).invert()); tick++;
    const mats = S.map((s, k) => { const away = cam ? s.mid.distanceTo(E) - s.len * 0.5 : 0; if (tick > 1 && (away > 60 || (away > 20 && (tick + k) % 3))) return null; const across = l.x * s.axis.z - l.z * s.axis.x, v = W.speed * Math.abs(across), lean = Math.min(1.1, 0.011 * v * v), slow = Math.sqrt(9.81 / Math.max(0.2, s.len * sag * 4)); return turn(k, Math.sign(across) * -lean * (1 + 0.35 * Math.sin(t * slow + k * 2.1) + 0.18 * Math.sin(t * slow * 1.7 + k)) || 0).clone(); });
    if (!mats.some(Boolean)) return; owner.forEach((k, i) => { if (mats[k]) c.move(i, F.multiplyMatrices(mats[k], rest[i])); }); ropeOwner.forEach((k, i) => { if (mats[k]) r.setMatrixAt(i, F.multiplyMatrices(mats[k], ropes[i])); }); r.instanceMatrix.needsUpdate = true;
  };
  G.userData.cloth = c; G.userData.materials = c.mats; let posed = false; G.userData.update = (t, dt, cam) => { const was = c.seen; c.update(t, dt, cam); if (c.still ? !posed : was || !posed) { posed = true; swing(c.still ? 1 : t, c.eye || cam); } }; delete c.object.userData.update; return G;
}
export function build(ctx) { return bunting(ctx, { strings: [[[-4.5, 4.2, -1], [4.5, 4.2, -1]], [[-4.5, 3.6, 1], [4.5, 4, 1]]] }); }
