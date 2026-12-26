// The climber's square: the wide asphalt before the memorial, its round island edged in white and yellow kerbstones
// with a rock garden heaped round the statue's foot, the painted kerb along the promenade, planters, two concrete
// power poles with their transformer, and the cars that stand there.
import { Group, InstancedMesh, DodecahedronGeometry, Object3D, Color } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { ISLAND, SQUARE, along } from './site.js';
import { groundY, squareY } from './relief.js';
import { car } from './props.js';
import { build as statue, ahead as statueAhead } from './statue.js';
import { rng } from '../../tex.js';
import { through } from '../../through.js';

export const meta = {
  id: 'pishkuh/square', name: { fa: 'میدان کوهنورد', en: "The climber's square" }, kind: 'building-part', place: 'pishkuh', made: 'code',
  size: { w: 118, d: 97, h: 14 }, sources: ['places/pishkuh/NOTES.md#square'], budget: { tris: 45000 },
};
export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const { M } = shared(ctx); yield; const F = new Kit(); const K = new Kit(); const g = new Group(); const [cx, cz] = ISLAND.c; const r = rng(611); yield; const y0 = groundY(cx, cz); yield;
  const kerb = (P, closed) => { for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length], ya = groundY(...a); K.box(i % 2 ? 'kerbYellow' : 'kerbWhite', (a[0] + b[0]) / 2, ya - 0.15, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02, 0.36, 0.22, -Math.atan2(b[1] - a[1], b[0] - a[0])); } }; yield;
  const sq = along([...SQUARE, SQUARE[0]], 4); yield; sq.pop(); yield; F.flat('asphalt', sq, (x) => squareY(x) + 0.07); yield;
  const ring = Array.from({ length: 50 }, (_, i) => { const a = i / 50 * 6.2832; return [cx + Math.cos(a) * ISLAND.r, cz + Math.sin(a) * ISLAND.r]; }); yield; kerb(ring, true); yield;
  kerb(along([[291.8, -150], [292.8, -134], [296.6, -125]], 1)); yield; kerb(along([[232, -121], [246, -136], [268, -160], [284, -181]], 1)); yield; kerb(along([[299, -170], [306, -185], [318, -206], [333, -235], [345, -257]], 1)); yield;
  // the rock heap: a low mound with angular grey stones, higher toward the statue
  const pos = [], idx = [], N = 26, Rn = 7, my = (rad) => 1.5 * Math.pow(Math.max(0, 1 - rad), 1.5); yield; for (let k = 0; k <= Rn; k++) { for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, q = k / Rn; pos.push(cx + Math.cos(a) * q * 7.9, y0 + 0.12 + my(q) + (k && k < Rn ? (r() - 0.5) * 0.25 : 0), cz + Math.sin(a) * q * 7.9); if (k && i) { const b = k * (N + 1) + i, c = b - N - 1; idx.push(c - 1, c, b - 1, c, b, b - 1); } } yield; } yield; K.mesh('rubble', pos, idx); yield;
  const st = new InstancedMesh(new DodecahedronGeometry(1, 0), M.stone, 120); const o = new Object3D(); const c = new Color(); yield;
  { const n = st.geometry.attributes.position.count; const w = new Float32Array(n * 3).fill(1); yield; st.geometry.setAttribute('color', st.geometry.attributes.position.clone()); yield; st.geometry.attributes.color.array.set(w); yield; } yield;
  for (let i = 0; i < 120; i++) { const a = r() * 6.2832, q = Math.pow(r(), 0.8), s = (0.22 + r() * 0.5) * (1.35 - q * 0.8); o.position.set(cx + Math.cos(a) * q * 7.2, y0 + my(q) + s * 0.15, cz + Math.sin(a) * q * 7.2); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(s * 1.3, s * 0.8, s); o.updateMatrix(); st.setMatrixAt(i, o.matrix); const k = 0.8 + r() * 0.35; st.setColorAt(i, c.setRGB(k, k * 0.98, k * 0.94));  yield; } yield; st.castShadow = st.receiveShadow = true; yield;
  yield* statueAhead(); const S = statue(ctx); yield; S.position.set(cx + 1, y0 + 2.1, cz - 0.6); yield; S.rotation.y = -0.83; yield; g.add(S); yield;
  // planters on the promenade's edge, a poster board (plain), the two poles with a transformer between
  for (const [x, z] of [[300, -171], [303.5, -177], [307, -183]]) { K.box('coping', x, groundY(x, z), z, 3.6, 0.75, 1.6, 1.05); K.box('hedge', x, groundY(x, z) + 0.7, z, 3.1, 0.35, 1.1, 1.05);  yield; } yield;
  for (const [x, z] of [[294.6, -147], [295.8, -149.4]]) { K.box('concrete', x, groundY(x, z) - 0.3, z, 0.32, 11.5, 0.24, 1.1); yield; } yield; K.box('metal', 295.2, groundY(295, -148) + 7.2, -148.2, 1.6, 1.1, 0.8, 1.1); yield; K.box('teal', 295.2, groundY(295, -148), -148.2, 0.8, 1.6, 0.5, 1.1); yield; K.bar('concrete', [294, groundY(295, -148) + 11, -146], [296.5, groundY(295, -148) + 11, -150.6], 0.06, 4); yield;
  // cars: white and grey sedans round the island and by the kerb, a blue pickup on the road in front of the walls
  for (const [x, z, a, m, p] of [[252, -118, 2.35, 'carWhite'], [259, -115.5, 2.2, 'carWhite'], [267, -113.5, 1.95, 'carWhite'], [287, -146, 3.4, 'carDark'], [289, -137.5, 1.4, 'carGrey'], [297, -108, 1.75, 'carBlue', true], [246, -131, 0.75, 'carWhite'], [377, -146, 0.6, 'carWhite'], [381, -143.5, 0.6, 'carWhite'], [116.5, 62, 0.1, 'carWhite'], [124.5, -5.5, 0.6, 'carWhite'], [111, 68, 3.2, 'carGrey']]) { car(K, x, groundY(x, z) + 0.08, z, a, m, !!p); yield; } yield;
  const a = F.group(M); yield; const b = K.group(M); yield; g.add(a, b, st); yield; g.userData = { ground: a.children, solids: [b, st] }; yield; return g;
}
