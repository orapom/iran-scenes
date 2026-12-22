// The Ilkhanid council hall, 60 m west of the lake: its rubble walls, roofed over in modern times with a wide, slightly
// tilted roof on a space frame to shelter the site's museum; a brick-red screen with the door in its lake front, a
// paved terrace with a flight of steps before it.
import { BoxGeometry, CylinderGeometry, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, Vector3 } from 'three';
import { masonryPart } from './context.js';
import { wall, slab } from './wall.js';
import { hazeFrag, U } from './shade.js';
import { uv, toUV, groundY } from './geo.js';

export const meta = { id: 'takht-e-soleyman/council-hall', name: { fa: 'تالار شورا (موزهٔ محوطه)', en: 'Council hall (site museum)' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 37, d: 38, h: 9 }, sources: ['places/takht-e-soleyman/NOTES.md#council-hall'], budget: { tris: 30000 } };

const [U0, V0] = toUV(-115, 23), H = 9.6;
export function build(ctx) {
  const y = groundY(-104, 21) + 0.25, y1 = y + 0.75;
  const m = masonryPart(ctx, 'council-hall', (B) => {
    const W = (a, b, c, d, t, h, o = {}) => wall(B, uv(U0 + a, V0 + b), uv(U0 + c, V0 + d), { y: y1, t, h, kind: 0, rag: 0.03, loss: 0.03, end: 0.04, sag: 0.02, sink: 2.5, ...o });
    slab(B, [uv(U0 - 12, V0 - 12), uv(U0 + 14, V0 - 12), uv(U0 + 14, V0 + 12), uv(U0 - 12, V0 + 12)], y1, 5, 2.6);
    W(-H, -H, H, -H, 1.3, 5.4, { seed: 951 }); W(-H, H, H, H, 1.3, 5.4, { seed: 952 }); W(-H, -H, -H, H, 1.3, 5.4, { seed: 953 });
    W(H, -H, H, -2.4, 1.3, 5.3, { seed: 954 }); W(H, 2.4, H, H, 1.3, 5.3, { seed: 955 });
    W(H - 0.1, -2.5, H - 0.1, 2.5, 0.3, 5.9, { kind: 3, seed: 956, open: [{ at: 2.5, w: 1.1, spring: 2.2, rise: 0 }] });
    for (let i = 0; i < 6; i++) slab(B, [uv(U0 + 14 + i * 0.34, V0 + 4), uv(U0 + 14.34 + i * 0.34, V0 + 4), uv(U0 + 14.34 + i * 0.34, V0 + 8), uv(U0 + 14 + i * 0.34, V0 + 8)], y1 - 0.15 * (i + 1), 4, 1);
    // the hall's four piers inside, and the roof with its fascia
    for (const i of [-1, 1]) for (const j of [-1, 1]) W(i * 4 - 0.8, j * 4, i * 4 + 0.8, j * 4, 1.6, 4.2, { seed: 960 + i * 2 + j });
  });
  // roof: a thin deck over a frame of steel tubes, higher on the lake side
  const steel = new MeshStandardMaterial({ color: 0x6d5a50, roughness: 0.7, metalness: 0.3 }), deck = new MeshStandardMaterial({ color: 0x6b625a, roughness: 0.85 });
  for (const k of [steel, deck]) k.onBeforeCompile = (sh) => { sh.uniforms.uHazeK = U.uHazeK; sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const S = 14.2, yr = (u) => y1 + 6.75 + (u + S) * 0.035, [cx, cz] = uv(U0, V0), rot = 14.7 * Math.PI / 180;
  const roof = new Mesh(new BoxGeometry(S * 2, 0.16, S * 2), deck); roof.position.set(cx, yr(0) + 0.55, cz); roof.rotation.set(0, rot, 0.035, 'YXZ'); roof.castShadow = true; m.add(roof);
  const tubes = [], N = 12, st = S * 2 / N;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const u = -S + i * st, v = -S + j * st; if (i > 1 && i < N - 1 && j > 1 && j < N - 1) continue;
    if (i < N) tubes.push([u, yr(u) + 0.45, v, u + st, yr(u + st) + 0.45, v]); if (j < N) tubes.push([u, yr(u) + 0.45, v, u, yr(u) + 0.45, v + st]);
    if (i < N && j < N) { const a = [u + st / 2, yr(u) - 0.45, v + st / 2]; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) tubes.push([...a, u + p * st, yr(u) + 0.45, v + q * st]); if (i < N - 1) tubes.push([...a, a[0] + st, a[1], a[2]]); if (j < N - 1) tubes.push([...a, a[0], a[1], a[2] + st]); }
  }
  const im = new InstancedMesh(new CylinderGeometry(0.045, 0.045, 1, 5, 1, true), steel, tubes.length), o = new Object3D(), A = new Vector3(), C = new Vector3(), up = new Vector3(0, 1, 0);
  tubes.forEach(([a, b, c, d, e, f], i) => { const p = uv(U0 + a, V0 + c), q = uv(U0 + d, V0 + f); A.set(p[0], b, p[1]); C.set(q[0], e, q[1]); o.position.copy(A).add(C).multiplyScalar(0.5); C.sub(A); const L = C.length(); o.quaternion.setFromUnitVectors(up, C.normalize()); o.scale.set(1, L, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.userData.noCollide = true; m.add(im);
  return m;
}
