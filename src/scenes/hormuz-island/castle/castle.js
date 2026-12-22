// The Portuguese castle (1507-15), a ruin of red and grey rubble at the island's northern tip: the long curtain wall with its
// arched rooms, the north range with the broken gate, the southern platform with the great tower, stumps and bastions, the
// church under the court and the cistern inside the platform, a few old iron cannon. The plan is in site.js.
import { Group, Mesh, MeshStandardMaterial, CylinderGeometry, LatheGeometry, Vector2, BoxGeometry, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BLOCKS, YC, RAMP, CHURCH, CISTERN, groundAt } from './site.js';
import { stoneMaterial, ruin, arch } from './masonry.js';
import { build as church, lay, tint } from './church.js';
import { build as cistern } from './cistern.js';
import { detailTextures } from '../textures.js';

export const meta = {
  id: 'hormuz-island/castle', name: { fa: 'قلعهٔ پرتغالی‌ها', en: 'The Portuguese castle' }, kind: 'building', place: 'hormuz-island', made: 'code',
  size: { w: 238, d: 160, h: 16 }, sources: ['places/hormuz-island/NOTES.md#castle', 'src/scenes/hormuz-island/castle/site.js'], budget: { tris: 420000 },
};
const hash = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
// a row of openings along a face: every `pitch` metres one of w x h, its foot v0 up, sunk d; some lost, some fallen wider
const row = (u, v, L, { pitch, w, h, v0, d, seed = 0, lose = 0.12, from = 3 }) => { if (u < from || u > L - from) return 0; const i = Math.floor(u / pitch), r = hash(i + seed); if (r < lose) return 0; const k = r > 0.8 ? 1.45 : 0.9 + 0.2 * r; return arch(u - (i + 0.5) * pitch, v - v0, w * k, h * (r > 0.8 ? 1.12 : 1), d); };
const LOOK = {
  curtain: { step: 0.32, rim: 1.3, recess: (k, u, v, L, a, b) => (L > 90 && (a[0] + b[0]) / 2 < -1055 ? Math.max(row(u, v, L, { pitch: 3.5, w: 0.95, h: 1.05, v0: 0, d: 1.3, seed: 9 }), row(u, v, L, { pitch: 7, w: 2.3, h: 3.3, v0: 1.9, d: 3.2, seed: 31 })) : 0) },
  gateW: { step: 0.34, rim: 1.2, recess: (k, u, v, L, a, b) => (L > 18 && (a[1] + b[1]) / 2 < 7465 ? row(u, v, L, { pitch: 5.2, w: 1.5, h: 2.1, v0: 1.0, d: 1.6, seed: 4, lose: 0, from: 1.5 }) : 0) },
  gateE: { step: 0.4, rim: 1.4 }, bastionNE: { step: 0.5, rim: 1.4 },
  terrace: { step: 0.42, rim: 0.7, topStep: 0.7, recess: (k, u, v, L, a, b) => ((a[1] + b[1]) / 2 > 7330 && a[0] < -1048 && b[0] > -1125 && L > 12 ? row(u, v, L, { pitch: 9.5, w: 2.6, h: 3.6, v0: 0, d: 3.4, seed: 17, lose: 0.3, from: 1 }) : 0),
    open: [(e, n) => { const [u, w] = CISTERN.to(e, n); return u < 0.2 && u > -CISTERN.stair + 0.3 && w > CISTERN.door[0] - 0.2 && w < CISTERN.door[1] + 0.2; }], low: (e, n) => { const [u, w] = RAMP.to(e, n); return u > RAMP.L - 5 && u < RAMP.L + 1 && w > 1 && w < 5; } },
  tower: { step: 0.45, rim: 2.6, batter: 0.03 }, stump: { step: 0.45, rim: 2.2 }, round: { step: 0.45, rim: 1.0 }, bastionSE: { step: 0.5, rim: 1.5 }, seaWall: { step: 0.6, rim: 0.25 },
};
// steps for a scene that builds a little each frame: each returns what it adds
export function parts(U) {
  const stone = stoneMaterial(U), out = [];
  for (const k in BLOCKS) out.push(() => ruin(BLOCKS[k], YC, stone, LOOK[k]));
  out.push(() => ruin({ p: [[-1081.6, 7464], [-1083.2, 7475.4], [-1087, 7474.6], [-1085.4, 7463]], h: 5.4, base: 4.1 }, YC, stone, { step: 0.4, rim: 0.9 }));   // what is left of the vault over the gate
  out.push(() => {   // the stair up to the platform, and the kerbs of stones along the path through the court (d11, d17)
    const g = [], H = BLOCKS.terrace.h, n = Math.round(H / 0.18), run = (RAMP.L - 1) / n; for (let i = 0; i < n; i++) g.push(new BoxGeometry(run + 0.02, 0.18 * (i + 1) + 0.3, RAMP.W).translate(run * (i + 0.5), YC + (0.18 * (i + 1) - 0.3) / 2 - 0.09 + 0.09, RAMP.W / 2)); g.push(new BoxGeometry(1.2, H + 0.3, RAMP.W).translate(RAMP.L - 0.5, YC + (H - 0.3) / 2, RAMP.W / 2));
    const m = lay(new Group(), RAMP), s = new Mesh(tint(mergeGeometries(g), 1), stone); s.castShadow = s.receiveShadow = true; m.add(s); return m;
  });
  out.push(() => {
    const geo = new CylinderGeometry(0.16, 0.22, 0.24, 6), o = new Object3D(), N = 210, m = new InstancedMesh(geo, new MeshStandardMaterial({ color: '#8f5a4e', roughness: 1 }), N);
    for (let i = 0; i < N; i++) { const t = (i >> 1) / (N / 2), s = i & 1 ? 1 : -1, e = -1084 - 12 * t + s * 1.5 + 0.3 * hash(i), n = 7462 - 112 * t; o.position.set(-n, YC + 0.02, -e); o.rotation.set(hash(i + 5), i, hash(i + 9)); o.scale.setScalar(0.35 + 0.45 * hash(i + 2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.receiveShadow = true; return m;
  });
  out.push(() => {   // the cannon (d18): iron barrels 2.6 m long, on the ground and on the platform
    const barrel = new LatheGeometry([[0, 0], [0.1, 0.02], [0.13, 0.1], [0.27, 0.16], [0.28, 0.3], [0.24, 0.34], [0.235, 1.0], [0.26, 1.04], [0.26, 1.1], [0.21, 1.14], [0.17, 2.3], [0.24, 2.42], [0.24, 2.6], [0.1, 2.6], [0.09, 2.2], [0, 2.2]].map(([a, b]) => new Vector2(a, b)), 18);
    const m = new InstancedMesh(barrel, new MeshStandardMaterial({ color: '#5a3a30', roughness: 0.75, metalness: 0.35 }), 7), o = new Object3D();
    [[-1079, 7455, 0.4], [-1090, 7456, 2.2], [-1068, 7420, 1.3], [-1110, 7340, 0.2], [-1120, 7318, 4.4], [-1096, 7300, 3.6], [-1060, 7318, 3.1]].forEach(([e, n, a], i) => { o.position.set(-n, (groundAt(e, n) ?? YC) + 0.3, -e); o.rotation.set(Math.PI / 2 - 0.08, a, 0, 'YXZ'); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = m.receiveShadow = true; return m;
  });
  return out;
}
export const rooms = (U) => ({ church: church({ stone: stoneMaterial(U, { bright: 0.75 }) }), cistern: cistern() });
export function build() {
  const g = new Group(), U = { uDetail: { value: detailTextures().detail }, uNight: { value: 0 } }; for (const f of parts(U)) g.add(f());
  const r = rooms(U); g.add(r.church, r.cistern); g.position.set((BLOCKS.curtain.p[0][1] + CHURCH.n) / 2, -YC, -1085); return g;
}
