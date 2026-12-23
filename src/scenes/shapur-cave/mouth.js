// At the mouth: the first terrace's outer retaining wall on the slope, and (today) the lattice mast with its small flag, the keeper's cabin in the
// west corner and the floodlights on the floor round the statue (pano-360, night-startrail, statue-2018).
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { build as rock } from './rock.js';
import { lit, shared } from './shared.js';
import { STATUE as S, wallZ } from './plan.js';
export const meta = {
  id: 'shapur-cave/mouth', name: { fa: 'دیوار بیرونی، دکل پرچم و اتاقک نگهبان', en: 'Outer wall, flag mast and keeper\'s cabin' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 46, d: 12, h: 9 }, sources: ['places/shapur-cave/NOTES.md#terraces'], budget: { tris: 9000 },
};
export function build(ctx) {
  const g = new Group(), era = shared(ctx).era; g.name = 'mouth'; if (era === 'complete') return g;
  // the outer wall: rubble, 2.4 m, following the mouth's line, with the stair's gap at x 12.1..14.3
  for (const [a, b] of [[-14.5, 12.1], [14.3, 31]]) {
    const n = Math.round((b - a) / 0.4), q = new PlaneGeometry(b - a, 1, n, 7), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (a + b) / 2, v = p.getY(i) + 0.5, w = Math.sin(x * 4.7) * 0.03 + Math.sin(x * 2.1 + v * 8) * 0.03; p.setXYZ(i, x, -3.6 + v * (3.64 + 0.04 * Math.sin(x * 9)), wallZ(x) + 0.05 + (1 - v) * 0.3 + w); } q.computeVertexNormals();
    const m = new Mesh(q, new MeshStandardMaterial({ color: 0xffffff })); m.material = rock(ctx, { kind: 'wall', color: 0xa2937c }); m.name = 'outer-wall'; g.add(m);
    const cap = []; for (let x = a; x < b - 0.2; x += 0.8) { const c = new BoxGeometry(Math.min(0.79, b - x), 0.1, 0.5); c.translate(x + 0.4, 0.03, wallZ(x + 0.4) - 0.12); cap.push(c); } g.add(new Mesh(mergeGeometries(cap), rock(ctx, { kind: 'stone', color: 0xb5a993, bump: 0.4 })));
  }
  // the lattice mast
  const [mx, mz] = [15.4, -0.6], iron = new MeshStandardMaterial({ color: 0x75797c, roughness: 0.7, metalness: 0.3 }), L = [], H = 6.2, w = 0.17; const bar = (x0, y0, z0, x1, y1, z1, r) => { const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0), c = new CylinderGeometry(r, r, d, 5); c.rotateZ(-Math.atan2(Math.hypot(x1 - x0, z1 - z0), y1 - y0)); c.rotateY(-Math.atan2(z1 - z0, x1 - x0)); c.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); L.push(c); };
  const C = [[-w, -w], [w, -w], [w, w], [-w, w]]; C.forEach(([x, z], i) => { bar(x, 0, z, x, H, z, 0.016); const [u, v] = C[(i + 1) % 4]; for (let y = 0; y < H - 0.1; y += 0.42) { bar(x, y, z, u, y + 0.42, v, 0.008); bar(x, y, z, u, y, v, 0.008); } }); bar(0, H - 0.3, 0, 0, H + 1.9, 0, 0.02);
  const mast = new Mesh(mergeGeometries(L), iron); mast.position.set(mx, 0, mz); g.add(mast);
  const fw = 24, fh = 12, P = new Float32Array((fw + 1) * (fh + 1) * 3), K = new Float32Array(P.length), I = []; for (let j = 0, k = 0; j <= fh; j++) for (let i = 0; i <= fw; i++, k++) { const c = j < fh / 3 ? [0.55, 0.03, 0.04] : j < fh * 2 / 3 ? [0.8, 0.8, 0.76] : [0.03, 0.33, 0.12]; K.set(c, k * 3); P.set([i / fw * 1.35, j / fh * 0.8, 0], k * 3); if (i < fw && j < fh) I.push(k, k + 1, k + fw + 1, k + 1, k + fw + 2, k + fw + 1); }
  const fg = new BufferGeometry(); fg.setAttribute('position', new BufferAttribute(P, 3)); fg.setAttribute('color', new BufferAttribute(K, 3)); fg.setIndex(I); const flag = new Mesh(fg, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.9 })); flag.position.set(mx, H + 1.05, mz); g.add(flag); flag.userData.noCollide = true;
  const wave = (t) => { for (let i = 0; i < P.length / 3; i++) { const x = (i % (fw + 1)) / fw; P[i * 3 + 2] = Math.sin(x * 7 - t * 4) * 0.13 * x; P[i * 3 + 1] = Math.floor(i / (fw + 1)) / fh * 0.8 - 0.12 * x * x; } fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); }; wave(0.7);
  // the cabin: thin painted sheet, a door and a window, a flat roof
  const h = new Group(), pl = new MeshStandardMaterial({ color: 0xb9beb9, roughness: 0.8 }), dk = new MeshStandardMaterial({ color: 0x3f474b, roughness: 0.6 }), bx = (m, a, b, c, x, y, z) => { const q = new Mesh(new BoxGeometry(a, b, c), m); q.position.set(x, y, z); h.add(q); };
  bx(pl, 2.3, 2.05, 1.7, 0, 1.03, 0); bx(dk, 2.5, 0.07, 1.95, 0, 2.1, 0.05); bx(dk, 0.75, 1.75, 0.03, -0.6, 0.9, -0.86); bx(dk, 0.75, 0.75, 0.03, 0.5, 1.3, -0.86); bx(pl, 0.03, 0.75, 0.05, 0.5, 1.3, -0.87); h.position.set(-8, 0, -1.6); h.rotation.y = -0.45; g.add(h);
  // the floodlights by the statue
  const lamp = new MeshStandardMaterial({ color: 0x26282a, roughness: 0.6 }), glow = new MeshStandardMaterial({ color: 0x777466, emissive: 0xf2ec8a, emissiveIntensity: 0 }), F = [];
  for (const [x, y, z, a] of [[0.55, 0.2, 5.0, Math.PI], [0.9, -0.1, -4.6, 0]]) { const q = new Group(), b = new Mesh(new BoxGeometry(0.24, 0.17, 0.07), lamp), f = new Mesh(new PlaneGeometry(0.2, 0.135), glow); f.position.z = 0.037; q.add(b, f); q.position.set(S[0] + x, S[1] + y, S[2] + z); q.rotation.set(-0.5, a, 0, 'YXZ'); q.userData.noCollide = true; g.add(q); F.push(q); }
  glow.userData.caveLit = 1; lit(ctx, g); g.userData.applyColors = (on) => { glow.emissiveIntensity = 7 * on; }; g.userData.update = wave; g.userData.posts = [[mx, mz, 0.3]]; g.userData.outerWall = true; return g;
}
