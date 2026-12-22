// The two tiled halls at the north and south ends of the platform before the gold iwan (p01, a07, n13, a02): low
// buildings 4.6 m high from the shrine's corners to the platform's east edge, where one leaves one's shoes; dressed in
// blue and turquoise tile panels between narrow strips over a dado of green marble, a cobalt band under the eave, and a
// roof terrace with a low railing of dark metal panels between stone posts (a08). The way up to the platform runs through them: a doorway on the courtyard,
// five steps, and a doorway on the platform.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Group, BoxGeometry, CylinderGeometry, InstancedMesh, Object3D, MeshBasicMaterial, Color, Mesh } from 'three';
import { SIDE, PLATFORM } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, meshesOf } from './arcade.js';
import { rectPts, archPts } from '../../lib/shrine/arch.js';
import { arab, band, shamsa, girih } from '../../lib/shrine/ornament.js';
import { nicheMaterial } from './clock.js';
import { scallops, corniceLines } from '../../lib/shrine/scallops.js';
import { tilePainter, tileMaterial } from '../../lib/shrine/tiles.js';

export const meta = {
  id: 'imam-ali-shrine/side-halls', name: { fa: 'کفشداری‌های دو سوی سکو', en: 'The side halls of the platform' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 12.7, d: 41.4, h: 5.6 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-side-halls', 'reference photos p01, a07, n13 (SOURCES.md)'],
  budget: { tris: 20000 },
};

// a sheet 5 m long, the hall's full height: dado, two square panels with roundels and strips between, the band
function sheet(px) {
  const w = 5, h = SIDE.h, P = tilePainter({ W: px, H: Math.round(px * h / w), w, h, seed: 91 }), { rect, field, fill } = P;
  for (let i = 0; i < 5; i++) { const v = P.R() * 24; fill(rect(i + 0.01, 0, i + 0.99, 1.25), `rgb(${160 + v},${164 + v},${136 + v})`); }
  fill(rect(0, 1.25, w, h), '#c9b98a');
  for (const [x0, x1] of [[0.5, 2.25], [3.0, 4.75]]) { const m = (x0 + x1) / 2, r = rect(x0, 1.4, x1, 3.3);   // teal squares round a many-petalled rosette (a08), a girih border
    girih(P, rect(x0, 1.36, x1, 3.36), { ground: '#1f3560', line: '#d9d0b4', star: '#2f8f98', rep: 0.22 }); arab(P, rect(x0 + 0.2, r.y0 + 0.16, x1 - 0.2, r.y1 - 0.14), { ground: '#1d5f6b', line: '#e2dcc6', line2: '#3c8a90', cols: ['#d8ac48', '#e2dcc6', '#23386f'], rep: 0.5, weight: 0.8 }); shamsa(P, m, 2.36, 0.56, 0.62, { ground: '#e2dcc6', line: '#1d5f6b', edge: '#1b2350', n: 16, rep: 0.3 }); shamsa(P, m, 2.36, 0.44, 0.49, { ground: '#1b2350', line: '#8fa0d0', edge: '#e2dcc6', n: 12, rep: 0.36, core: '#2a4a96' }); }
  for (const [x0, x1] of [[0.05, 0.4], [2.35, 2.9], [4.85, 5]]) arab(P, rect(x0, 1.36, x1, 3.36), { ground: '#22315e', line: '#e2dcc6', cols: ['#2f9aa8', '#d8ac48', '#2f9aa8'], rep: 0.3 });
  band(P, rect(0, 3.42, w, 3.95), { ground: '#1b2350', guard: 0.06, rep: 0.36, weight: 1.6 });
  // behind the cornice of real scoops (below) the wall is plain
  fill(rect(0, 3.95, w, 4.4), '#1b2350'); band(P, rect(0, 3.93, w, 4.2), { ground: '#22408c', guard: 0.03, rep: 0.2, weight: 1.3 });
  fill(rect(0, 4.38, w, h), '#cbbf9f');
  return P;
}

export function build(ctx) {
  const { M, S, U, I } = shared(ctx);
  const root = new Group(); root.name = 'side-halls';
  const P = sheet(Math.min(innerWidth, innerHeight) < 600 ? 768 : 1536), tex = P.texture(true);
  const tile = tileMaterial(S, tex, null, { rough: 0.35, env: 0.45 }); tile.emissive.set('#ffcf8a'); tile.emissiveMap = tex; tile.emissiveIntensity = 0;
  const nm = nicheMaterial(ctx);
  const { x0, x1, in: zi, out: zo, h } = SIDE, acc = { tile: [], plaster: [], roof: [], floor: [], steps: [], wood: [], rail: [], led: [], cornice: [], dado: [] };
  const uv = (x, y) => [x / 5, y / h], door = [6.2, 8.6];         // the doorways, metres from the hall's west end
  for (const s of [-1, 1]) {
    const L = x1 - x0, D = zo - zi, put = (g, ry, x, z) => g.rotateY(ry).translate(x, 0, z), hole = rectPts(door[0], door[1], 0, 2.9), holeR = rectPts(L - door[1], L - door[0], 0, 2.9), holeIn = (r) => r.map(([x, y]) => [x, y + 1]);
    // long faces: the courtyard side (outward) and the platform side
    acc.tile.push(s > 0 ? put(faceGeometry(rectPts(0, L, 0, h), [hole], 0, uv), 0, x0, zo) : put(faceGeometry(rectPts(0, L, 0, h), [holeR], 0, uv), Math.PI, x1, -zo));
    acc.tile.push(s > 0 ? put(faceGeometry(rectPts(0, L, 1, h), [holeIn(holeR)], 0, uv), Math.PI, x1, zi) : put(faceGeometry(rectPts(0, L, 1, h), [holeIn(hole)], 0, uv), 0, x0, -zi));
    acc.tile.push(put(faceGeometry(rectPts(0, D, 0, h), [], 0, uv), Math.PI / 2, x1, s > 0 ? zo : -zi));
    // the dado: slabs of veined green marble 1.25 m high with a moulded top, standing 3 cm proud of the tile
    { const dado = (g, ry, x, z) => acc.dado.push(put(g, ry, x, z)), slab = (a, b) => [boxGeometry(a, b, 0, 1.2, 0, 0.03), boxGeometry(a, b, 1.2, 1.28, 0, 0.055)]; const [d0, d1] = s > 0 ? door : [L - door[1], L - door[0]]; for (const g of [...slab(0, d0), ...slab(d1, L)]) dado(g, s > 0 ? 0 : Math.PI, s > 0 ? x0 : x1, s * zo); for (const g of slab(-0.03, D + 0.03)) dado(g, Math.PI / 2, x1, s > 0 ? zo : -zi); }
    // the cornice under the eave: three tiers of tiled scoops (a02, n05)
    { const c = (len, mitre) => scallops({ ...corniceLines(0, len, 3.95, h - 0.25, 0.33, 3, mitre), counts: [0, 1, 2].map((k) => Math.round(len / 0.32) + k % 2), seg: 4, rim: 0.012, dark: 0.45 }); acc.cornice.push(s > 0 ? put(c(L), 0, x0, zo) : put(c(L), Math.PI, x1, -zo), s > 0 ? put(c(L), Math.PI, x1, zi) : put(c(L), 0, x0, -zi), put(c(D, true), Math.PI / 2, x1, s > 0 ? zo : -zi)); }
    // inside: the same walls 0.3 m in, plastered, and the wooden shoe racks along the east part
    const a = s * (zi + 0.3), b = s * (zo - 0.3), lo = Math.min(a, b), hi = Math.max(a, b);
    for (const [z, holes] of [[a, [rectPts(x0 + door[0], x0 + door[1], 1, 3.9)]], [b, [rectPts(x0 + door[0], x0 + door[1], 0, 2.9)]]]) acc.plaster.push(faceGeometry(rectPts(x0, x1 - 0.3, 0, h - 0.3), holes, z));
    acc.plaster.push(faceGeometry(rectPts(-hi, -lo, 0, h - 0.3), [], 0).rotateY(Math.PI / 2).translate(x1 - 0.3, 0, 0));
    for (const x of [x0 + door[0], x0 + door[1]]) acc.plaster.push(boxGeometry(x - 0.02, x + 0.02, 0, 2.9, s > 0 ? zo - 0.3 : -zo, s > 0 ? zo : -zo + 0.3), boxGeometry(x - 0.02, x + 0.02, 1, 3.9, s > 0 ? zi : -zi - 0.3, s > 0 ? zi + 0.3 : -zi));
    acc.floor.push(boxGeometry(x0, x1 - 0.3, -0.02, 0.02, Math.min(s * zi, s * zo), Math.max(s * zi, s * zo)));
    for (let i = 0; i < 5; i++) { const z0 = zi, z1 = zi + 0.6 + (4 - i) * 0.45; acc.steps.push(boxGeometry(x0 + door[0] - 0.5, x0 + door[1] + 0.5, 0, (i + 1) * 0.2, s > 0 ? z0 : -z1, s > 0 ? z1 : -z0)); }
    // a plastered ceiling; racks of pigeonholes for shoes along the platform's side (their form: grade D)
    acc.plaster.push(faceGeometry(rectPts(x0, x1 - 0.3, lo, hi), [], 0).rotateX(Math.PI / 2).translate(0, h - 0.3, 0));
    { const zr = s > 0 ? [zi + 0.32, zi + 0.7] : [-zi - 0.7, -zi - 0.32]; for (const [a0, a1] of [[x0 + 0.4, x0 + door[0] - 0.7], [x0 + door[1] + 0.7, x1 - 3.7]]) { if (a1 - a0 < 0.6) continue; const n = Math.round((a1 - a0) / 0.42); for (let i = 0; i <= n; i++) { const x = a0 + (a1 - a0) * i / n; acc.wood.push(boxGeometry(x - 0.015, x + 0.015, 0.1, 2.2, zr[0], zr[1])); } for (let j = 0; j <= 6; j++) acc.wood.push(boxGeometry(a0, a1, 0.1 + j * 0.35 - 0.015, 0.1 + j * 0.35 + 0.015, zr[0], zr[1])); } }
    for (let k = 0; k < 4; k++) acc.wood.push(boxGeometry(x1 - 3.4, x1 - 0.4, 0.45 + k * 0.5, 0.49 + k * 0.5, s > 0 ? zi + 0.4 : -zi - 0.85, s > 0 ? zi + 0.85 : -zi - 0.4));
    acc.wood.push(boxGeometry(x1 - 3.45, x1 - 3.38, 0, 2.2, s > 0 ? zi + 0.35 : -zi - 0.9, s > 0 ? zi + 0.9 : -zi - 0.35));
    // the roof with its eave, the balustrade's rails, the light under the eave
    acc.roof.push(boxGeometry(x0, x1 + 0.35, h - 0.25, h, s > 0 ? zi - 0.35 : -zo - 0.35, s > 0 ? zo + 0.35 : -zi + 0.35));
    const za = s * (zi - 0.15), zb = s * (zo + 0.15), rr = (p0, p1) => { for (const [ya, yb, t] of [[h + 0.62, h + 0.7, 0.07], [h, h + 0.12, 0.1]]) acc.rail.push(boxGeometry(Math.min(p0[0], p1[0]) - t, Math.max(p0[0], p1[0]) + t, ya, yb, Math.min(p0[1], p1[1]) - t, Math.max(p0[1], p1[1]) + t)); };
    rr([x0, za], [x1 + 0.15, za]); rr([x0, zb], [x1 + 0.15, zb]); rr([x1 + 0.15, za], [x1 + 0.15, zb]);
    acc.led.push(boxGeometry(x0 + 0.2, x1 + 0.3, h - 0.32, h - 0.26, s * (zo + 0.28) - 0.03, s * (zo + 0.28) + 0.03), boxGeometry(x1 + 0.25, x1 + 0.31, h - 0.32, h - 0.26, Math.min(za, zb), Math.max(za, zb)));
  }
  const led = new MeshBasicMaterial({ color: '#cfccc0', toneMapped: false });
  const meshes = meshesOf(acc, { tile, plaster: I.plaster, roof: M.roof, floor: M.marble, steps: M.stone, wood: M.wood, rail: M.stone, led, cornice: nm, dado: M.greenStone }, { shadow: ['tile', 'roof', 'rail'], name: 'side' });
  root.add(...Object.values(meshes));
  // stone posts with small knobs, 1.55 m apart, and between them panels of thin dark bars
  const at = [], bars = [], step = 1.55, thin = 0.13;
  for (const s of [-1, 1]) { const za = s * (zi - 0.15), zb = s * (zo + 0.15); for (let x = x0 + 0.2; x < x1; x += step) at.push([x, za], [x, zb]); for (let z = Math.min(za, zb); z < Math.max(za, zb) + 0.1; z += Math.abs(zb - za) / 4) at.push([x1 + 0.15, z]); for (let x = x0 + 0.1; x < x1 + 0.1; x += thin) bars.push([x, za], [x, zb]); for (let z = Math.min(za, zb) + 0.1; z < Math.max(za, zb); z += thin) bars.push([x1 + 0.15, z]); }
  const bal = new InstancedMesh(mergeGeometries([new BoxGeometry(0.18, 0.86, 0.18).toNonIndexed(), new CylinderGeometry(0.03, 0.09, 0.16, 8).toNonIndexed().translate(0, 0.5, 0)]), M.stone, at.length), d = new Object3D();
  at.forEach(([x, z], i) => { d.position.set(x, h + 0.43, z); d.updateMatrix(); bal.setMatrixAt(i, d.matrix); }); root.add(bal);
  { const b = new InstancedMesh(new BoxGeometry(0.035, 0.5, 0.035), M.iron, bars.length); bars.forEach(([x, z], i) => { d.position.set(x, h + 0.37, z); d.updateMatrix(); b.setMatrixAt(i, d.matrix); }); root.add(b); const mid = []; for (const s of [-1, 1]) { const za = s * (zi - 0.15), zb = s * (zo + 0.15); mid.push(boxGeometry(x0, x1 + 0.15, h + 0.42, h + 0.46, za - 0.02, za + 0.02), boxGeometry(x0, x1 + 0.15, h + 0.42, h + 0.46, zb - 0.02, zb + 0.02), boxGeometry(x1 + 0.13, x1 + 0.17, h + 0.42, h + 0.46, Math.min(za, zb), Math.max(za, zb))); } root.add(new Mesh(mergeGeometries(mid), M.iron)); }
  meshes.steps.userData.noCollide = true;   // walked on, not walked into
  root.userData.floors = [meshes.floor, meshes.steps];
  const on = new Color('#eef4ff'), off = new Color('#cfccc0');
  root.userData.applyColors = () => { const k = U.uLamp.value; tile.emissiveIntensity = nm.emissiveIntensity = 0.3 * k; led.color.copy(off).lerp(on, k).multiplyScalar(1 + k); };
  void PLATFORM; void I; void Mesh;
  return root;
}
