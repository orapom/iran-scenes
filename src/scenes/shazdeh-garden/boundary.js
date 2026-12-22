// The garden's outer wall (r43-r45, r48, plan r46): plastered with mud and straw, ~4 m high, thick, its top rounded,
// running straight up either side in steps with the slope, round the back of the court in a wide curve; small square
// bastions on it; and the bare desert ground outside: gravel with dry runnels, tracks, no green.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, CylinderGeometry, Vector3, BufferGeometry, Float32BufferAttribute, CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { worldUV } from './geo.js';
import { shared, nightGlow } from './context.js';
import { sideY, COURT, WALL_H, NB } from './layout.js';

export const meta = {
  id: 'shazdeh-garden/boundary', name: { fa: 'دیوار دور باغ', en: 'Garden wall and the ground outside' }, kind: 'building-part', place: 'shazdeh-garden', made: 'code',
  size: { w: 440, d: 700, h: 22 }, sources: ['places/shazdeh-garden/NOTES.md#plan'], budget: { tris: 30000 },
};
// kahgel: mud plaster with chopped straw, washed by rain
export function mudTexture(S = 512, seed = 401) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#c6a184'; g.fillRect(0, 0, S, S);
  const wrap = (x, y, w, h, f) => { for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) if (x + ox > -w && x + ox < S + w && y + oy > -h && y + oy < S + h) f(x + ox, y + oy); };
  for (let k = 0; k < 520; k++) { const w = 10 + r() * 60, h = 8 + r() * 40, x = r() * S, y = r() * S, a = r() * 3; g.fillStyle = `rgba(${r() < 0.5 ? '168,130,102' : '216,184,154'},${0.05 + r() * 0.1})`; wrap(x, y, w, w, (X, Y) => { g.beginPath(); g.ellipse(X, Y, w, h, a, 0, 6.28); g.fill(); }); }
  for (let k = 0; k < 3600; k++) { const x = r() * S, y = r() * S, a = r() * 3.14, l = 2 + r() * 6; g.strokeStyle = r() < 0.6 ? 'rgba(226,192,140,.5)' : 'rgba(92,64,44,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
}
export function mudMaterial(S) { return S.mud ||= nightGlow(new MeshStandardMaterial({ map: mudTexture(), color: 0xffffff, roughness: 0.96, metalness: 0 }), S.U, 'mud', 0.15, 'leaf'); }

// a thick wall along a line of [x, z], its foot and top following yAt, the top rounded over
export function wallAlong(line, w, h, yAt) {
  const P = [], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), prof = [[-w / 2, -1.2], [-w / 2, h - 0.25], [-w * 0.3, h], [w * 0.3, h], [w / 2, h - 0.25], [w / 2, -1.2]];
  const ring = line.map(([x, z], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, y = yAt(x, z); return prof.map(([o, v]) => [x + nx * o, y + v, z + nz * o]); });
  for (let i = 0; i + 1 < ring.length; i++) for (let j = 0; j + 1 < prof.length; j++) q(ring[i][j], ring[i + 1][j], ring[i + 1][j + 1], ring[i][j + 1]);
  for (const [R, f] of [[ring[0], 0], [ring[ring.length - 1], 1]]) for (let j = 1; j + 1 < prof.length; j++) f ? P.push(...R[0], ...R[j + 1], ...R[j]) : P.push(...R[0], ...R[j], ...R[j + 1]);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g;
}
// the natural slope outside: as the terraces, without their steps
export const slope = (z) => (z > 0 ? -0.012 * z * 3 : Math.min(-z, 700) * (NB * WALL_H + 0.7) / 315) - 0.35;

export function build(ctx) {
  const S = shared(ctx), group = new Group(), mat = mudMaterial(S), W = [];
  for (const s of [1, -1]) {
    const L = []; for (let z = 7; z >= COURT.z - 24; z -= 4) L.push([s * 61.2, z]);
    if (s < 0) L.reverse(); W.push(wallAlong(L, 0.9, 3.9, (x, z) => (z > 0 ? 0 : sideY(z))));
    for (const z of [-116, -224]) { const g = new CylinderGeometry(3.0, 3.3, 5.4, 4, 1); g.rotateY(Math.PI / 4); g.translate(s * 63.4, sideY(z) + 1.6, z); W.push(g.toNonIndexed()); }   // the square bastions
  }
  { const L = []; for (let a = -0.92; a <= 0.921; a += 0.092) L.push([Math.sin(a) * 77, -339 + 46.6 - Math.cos(a) * 77 + 0]); W.push(wallAlong(L.reverse(), 0.8, 3.4, () => COURT.y)); }
  const m = new Mesh(mergeGeometries(W.map((g) => worldUV(g, 3.2))), mat); m.castShadow = false; m.receiveShadow = false; group.add(m);

  // the ground outside, out to where the elevation data takes over (mountains.js), sinking to meet it
  const gx = 60, gz = 90, x0 = -230, x1 = 230, z0 = 260, z1 = -570, p = new PlaneGeometry(1, 1, gx, gz), a = p.attributes.position, C = [], nA = ctx.noise2 ? ctx.noise2(5, 64) : () => 0.5;
  for (let i = 0; i < a.count; i++) {
    let x = x0 + (a.getX(i) + 0.5) * (x1 - x0), z = z0 + (0.5 - a.getY(i)) * (z1 - z0);
    const out = Math.max(0, Math.abs(x) - 66) , in0 = (Math.abs(x) < 62 && z < 16 && z > -372) || (Math.abs(x) < 15 && z < 66), n = nA(x * 0.05 + 40, z * 0.05 + 40);
    a.setXYZ(i, x, in0 ? slope(z) - 3 : slope(z) - 0.25 + (n - 0.5) * Math.min(1.6, out * 0.06), z);
  }
  p.computeVertexNormals(); { const n = p.attributes.normal; if (n.getY(0) < 0) { const ix = p.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } p.computeVertexNormals(); } }
  const uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, a.getX(i) / 14, a.getZ(i) / 14);
  const gm = new MeshStandardMaterial({ map: groundTexture(), color: 0xffffff, roughness: 1, metalness: 0, fog: false });
  const gr = new Mesh(p, gm); gr.name = 'desert'; gr.userData.noCollide = true; group.add(gr); void C; void Vector3; return group;
}
function groundTexture(S = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(88);
  g.fillStyle = '#b99a78'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 900; k++) { const x = r() * S, y = r() * S, w = 10 + r() * 90; g.fillStyle = `rgba(${r() < 0.5 ? '160,126,94' : '204,178,146'},${0.05 + r() * 0.08})`; for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) { g.beginPath(); g.ellipse(x + ox, y + oy, w, w * 0.5, 1.4, 0, 6.28); g.fill(); } }
  for (let k = 0; k < 14000; k++) { const L = 90 + r() * 120, q = 1 + r() * 2.4; g.fillStyle = `rgba(${L + 14},${L},${L - 18},.6)`; g.fillRect(r() * S, r() * S, q, q); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
