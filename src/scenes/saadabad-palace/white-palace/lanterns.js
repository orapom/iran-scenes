// The palace's wrought-iron lanterns: four-sided, tapering glass boxes under a small roof with scrolls below. On crook
// brackets on the porch's two middle piers and beside the garden loggia, on long rods in the porch and both loggia
// floors, and small ones on the back walls (white-palace-117, 166, 168, 206, 245). Lit from dusk.
import { InstancedMesh, Matrix4, Sprite, SpriteMaterial, AdditiveBlending, DataTexture, LinearFilter } from 'three';
import { Soup } from './geo.js';
import { materials, U } from './stone.js';
import { placed, XC, ZC, PIERS, PORCH_BACK, PORCH_DOORS, LOG, LOG_AXIS, GZ, UPPER } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-lanterns', name: { fa: 'فانوس‌های آهنی کاخ سفید', en: 'White Palace: wrought-iron lanterns' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 26, d: 32, h: 13 },
  sources: ['places/saadabad-palace/refs/white-palace (117, 166, 168, 206, 207, 245)'], budget: { tris: 16000 },
};
// a lamp's halo: bright at the glass, falling off fast and to nothing at the edge (tex.js's is a flat disc)
let GLOW = null;
export function softGlow() {
  if (GLOW) return GLOW; const S = 128, d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2), e = Math.max(0, 1 - r), v = 255 * Math.min(1, (0.05 / (0.05 + r * r)) * e * e), i = (y * S + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  GLOW = new DataTexture(d, S, S); GLOW.magFilter = GLOW.minFilter = LinearFilter; GLOW.needsUpdate = true; return GLOW;
}
// a lantern whose glass is centred at the origin, 0.95 m high in all; iron and glass apart
function lanternSoups() {
  const I = new Soup(), G = new Soup(), b = 0.11, t = 0.18, h = 0.2, ring = (r, y, w = 0.022) => { I.box(-r - w / 2, y - w / 2, -r - w / 2, r + w / 2, y + w / 2, -r + w / 2); I.box(-r - w / 2, y - w / 2, r - w / 2, r + w / 2, y + w / 2, r + w / 2); I.box(-r - w / 2, y - w / 2, -r, -r + w / 2, y + w / 2, r); I.box(r - w / 2, y - w / 2, -r, r + w / 2, y + w / 2, r); };
  ring(b, -h, 0.03); ring(t, h, 0.03); G.lathe(0, 0, [[b * 1.32, -h], [t * 1.32, h]], 4, Math.PI / 4, Math.PI * 2.25);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const w = 0.011, q = [[x * b, -h, z * b], [x * t, h, z * t]]; for (const [dx, dz] of [[w, 0], [0, w]]) { I.quad([q[0][0] - dx, q[0][1], q[0][2] - dz], [q[0][0] + dx, q[0][1], q[0][2] + dz], [q[1][0] + dx, q[1][1], q[1][2] + dz], [q[1][0] - dx, q[1][1], q[1][2] - dz]); I.quad([q[0][0] + dx, q[0][1], q[0][2] + dz], [q[0][0] - dx, q[0][1], q[0][2] - dz], [q[1][0] - dx, q[1][1], q[1][2] - dz], [q[1][0] + dx, q[1][1], q[1][2] + dz]); }
    const arm = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI * 1.3; return [0.05 + 0.045 * Math.cos(a), -h - 0.08 - 0.05 * Math.sin(a)]; }); I.wire((u, v, d) => [x * u * 0.8 + d, v, z * u * 0.8 - d], arm, 0.012, -0.006, 0.006); }
  I.lathe(0, 0, [[t * 1.5, h], [t * 1.45, h + 0.03], [t * 0.7, h + 0.13], [0.03, h + 0.16], [0.05, h + 0.2], [0.02, h + 0.24], [0, h + 0.25]], 8); I.lathe(0, 0, [[0, -h - 0.2], [0.025, -h - 0.17], [0.012, -h - 0.1], [0.05, -h - 0.04], [0.02, -h]], 8);
  return { I, G };
}
export function build() {
  const M = materials(), g = placed('white-palace-lanterns'), at = [], R = new Soup(), rod = (x, z, y0, y1) => R.box(x - 0.012, y0, z - 0.012, x + 0.012, y1, z + 0.012, 'yY');
  // crook brackets: [wall point, outward normal]
  const crook = (x, y, z, nx, nz, s = 1) => { const f = (u, v, d) => [x + nx * u + nz * d, y + v, z + nz * u - nx * d], out = 0.42 * s, arc = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12); return [out / 2 + (out / 2) * Math.cos(a), 0.55 * s + 0.24 * s * Math.sin(a)]; });
    R.wire(f, [[0.02, -0.25 * s], [0.02, 0.55 * s], ...arc, [out, 0.27 * s]], 0.026, -0.013, 0.013); R.wire(f, Array.from({ length: 12 }, (_, i) => { const a = (i / 11) * Math.PI * 1.9, r = 0.09 * s * (1 - (i / 11) * 0.7); return [0.13 * s + r * Math.cos(a), 0.52 * s + r * Math.sin(a)]; }), 0.016, -0.008, 0.008); at.push([x + nx * out, y, z + nz * out, s]); };
  for (const i of [1, 2]) crook(XC + 0.03, 3.75, ZC + (PIERS[i][0] + PIERS[i][1]) / 2, 1, 0, 1.25);
  for (const x of [LOG_AXIS - 9.0, LOG_AXIS + 9.0]) crook(x, 3.1, GZ, 0, 1, 1.2);
  // hanging: porch bays 1-3, loggia floors 1, 3, 5
  for (const z of [ZC + 4.86, ZC, ZC - 4.86]) { rod(XC - 3.2, z, 2.95, 6.15); at.push([XC - 3.2, 2.65, z, 1.2]); }
  for (const [y0, top] of [[0, LOG.open1 + 0.12], [UPPER, LOG.open2 + 0.12]]) for (const i of [0, 2, 4]) { const x = LOG.cols[i] + 1.522; rod(x, GZ - 1.9, y0 + 2.75, top); at.push([x, y0 + 2.5, GZ - 1.9, 1]); }
  // small wall lanterns between the doors
  for (const k of [-1, 1]) crook(PORCH_BACK + 0.03, 2.35, ZC + k * (PORCH_DOORS.centre.w / 2 + 0.95), 1, 0, 0.62);
  for (const y of [0, UPPER]) for (const i of [1, 2, 3, 4]) crook(LOG.cols[i], y + 2.55, LOG.back + 0.03, 0, 1, 0.62);
  const L = lanternSoups(), m = new Matrix4(); R.ao = 1;
  for (const [s, mat, n] of [[L.I, M.iron, 'iron'], [L.G, M.lamp, 'glass']]) { const I = new InstancedMesh(s.geometry(), mat, at.length); at.forEach(([x, y, z, q], i) => { m.makeScale(q, q, q); m.setPosition(x, y, z); I.setMatrixAt(i, m); }); I.name = `wp-lantern-${n}`; I.userData.noCollide = true; I.computeBoundingSphere(); g.add(I); }
  const rods = R.mesh(M.iron, 'wp-lantern-brackets'); rods.userData.noCollide = true; g.add(rods);
  const mat = new SpriteMaterial({ map: softGlow(), color: 0xffc884, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }), glows = at.map(([x, y, z, q]) => { const s = new Sprite(mat); s.position.set(x, y, z); s.scale.setScalar(1.8 * q); s.visible = false; g.add(s); return s; });
  g.userData.applyColors = () => { const n = U.uNight.value; mat.opacity = 0.55 * n; for (const s of glows) s.visible = n > 0.02; };
  return g;
}
