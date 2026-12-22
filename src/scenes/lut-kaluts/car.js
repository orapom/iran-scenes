// The visitors' cars, parked on the sand (w5): a plain saloon, a tall four-wheel-drive and a pick-up, lofted from cross
// sections: body, dark glass between pillars, wheels in their arches, lamps, bumpers, dust on the lower half. No marks or badges.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, MeshLambertMaterial, Group, CylinderGeometry, BoxGeometry, TorusGeometry, PlaneGeometry, MeshBasicMaterial, Color } from 'three';

export const meta = {
  id: 'lut-kaluts/car', name: { fa: 'خودروی بازدیدکنندگان', en: "Visitors' car" }, kind: 'prop', place: 'lut-kaluts', made: 'code',
  size: { w: 1.8, d: 4.6, h: 1.8 }, sources: ['refs/web/w5.jpg'], budget: { tris: 5200 },
};
const lerp = (T, x) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++; const [a, b] = [T[i], T[i + 1]], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0] || 1))), s = t * t * (3 - 2 * t); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * (0.5 * s + 0.5 * t)); };
// x along the car (front at -x): [x, belt height, half width]; cabin: [x, roof height]
const KIND = {
  saloon: { L: 4.45, W: 0.86, wheel: 0.31, base: [-1.38, 1.28], sill: 0.22, body: [[-2.22, 0.55, 0.62], [-2.12, 0.70, 0.76], [-1.7, 0.80, 0.84], [-0.95, 0.90, 0.86], [0, 0.93, 0.86], [1.2, 0.95, 0.86], [1.75, 0.97, 0.83], [2.12, 0.93, 0.76], [2.22, 0.62, 0.66]], cab: [-1.05, -0.25, 0.85, 1.62], roof: 1.42 },
  suv: { L: 4.65, W: 0.92, wheel: 0.39, base: [-1.42, 1.35], sill: 0.40, body: [[-2.32, 0.72, 0.72], [-2.24, 0.96, 0.84], [-1.6, 1.06, 0.91], [-0.9, 1.10, 0.92], [1.8, 1.14, 0.92], [2.22, 1.14, 0.88], [2.32, 0.80, 0.80]], cab: [-0.98, -0.42, 1.95, 2.24], roof: 1.84 },
  pickup: { L: 5.1, W: 0.90, wheel: 0.38, base: [-1.6, 1.5], sill: 0.40, body: [[-2.55, 0.70, 0.70], [-2.46, 0.92, 0.82], [-1.8, 1.02, 0.89], [-1.1, 1.06, 0.90], [2.4, 1.06, 0.90], [2.55, 1.0, 0.88]], cab: [-1.12, -0.5, 0.62, 0.92], roof: 1.74 },
};
const DUST = new Color('#a98a70');
export function car(kind = 'saloon', paint = '#e9e8e4') {
  const K = KIND[kind], g = new Group(), pos = [], col = [], idx = [], P = new Color(paint), c = new Color(), NX = 56, NS = 16, x0 = -K.L / 2, x1 = K.L / 2;
  // the body: from the sill up and over; the arches are pushed up over the wheels
  for (let i = 0; i <= NX; i++) { const x = x0 + (x1 - x0) * i / NX, [h, w] = lerp(K.body, x); let sill = K.sill + 0.10 * Math.max(0, (Math.abs(x) - K.L * 0.42) / (K.L * 0.08)); for (const b of K.base) { const d = Math.abs(x - b), R = K.wheel + 0.07; if (d < R) sill = Math.max(sill, K.wheel + Math.sqrt(R * R - d * d)); }
    for (let k = 0; k <= NS; k++) { const t = k / NS; let y, z; if (t < 0.375) { const u = t / 0.375; y = sill + (h - 0.09 - sill) * u; z = -w * (0.955 + 0.045 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62)); } else if (t > 0.625) { const u = (1 - t) / 0.375; y = sill + (h - 0.09 - sill) * u; z = w * (0.955 + 0.045 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62)); } else { const u = (t - 0.375) / 0.25, a = (u - 0.5) * 2; z = w * Math.sign(a) * Math.pow(Math.abs(a), 0.55) * 0.985; y = h - 0.09 * Math.pow(Math.abs(a), 5) + 0.012 * (1 - a * a); }
      pos.push(x, y, z); c.copy(P).lerp(DUST, Math.min(0.75, Math.max(0.10, 0.85 - y * 0.95))); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < NX; i++) for (let k = 0; k < NS; k++) { const a = i * (NS + 1) + k, b = a + 1, d = a + NS + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
  for (const i of [0, NX]) { const o = i * (NS + 1), m = pos.length / 3; pos.push(i ? x1 : x0, 0.5, 0); c.copy(P).lerp(DUST, 0.4); col.push(c.r, c.g, c.b); for (let k = 0; k < NS; k++) idx.push(...(i ? [o + k, m, o + k + 1] : [o + k + 1, m, o + k])); }
  const mk = (p, q, ix, mat) => { const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); if (q) b.setAttribute('color', new Float32BufferAttribute(q, 3)); b.setIndex(ix); b.computeVertexNormals(); const m = new Mesh(b, mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const paintM = new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.1, side: 2 }), dark = new MeshLambertMaterial({ color: '#17181a' }), glass = new MeshStandardMaterial({ color: '#1b2226', roughness: 0.12, metalness: 0.3, side: 2 }), rim = new MeshStandardMaterial({ color: '#9b9a96', roughness: 0.5, metalness: 0.5 });
  mk(pos, col, idx, paintM);
  // the cabin: glass all round, then roof and pillars in the car's colour
  const [a0, a1, a2, a3] = K.cab, hb = (x) => lerp(K.body, x)[0] - 0.03, zb = K.W * 0.95, zt = K.W * 0.76, rf = K.roof, lo = [[a0, -zb], [a3, -zb], [a3, zb], [a0, zb]], hi = [[a1, -zt], [a2, -zt], [a2, zt], [a1, zt]], gp = [], gi = [];
  for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, o = gp.length / 3; gp.push(lo[k][0], hb(lo[k][0]), lo[k][1], lo[j][0], hb(lo[j][0]), lo[j][1], hi[j][0], rf - 0.05, hi[j][1], hi[k][0], rf - 0.05, hi[k][1]); gi.push(o, o + 2, o + 1, o, o + 3, o + 2); }
  mk(gp, null, gi, glass);
  const rp = [], rc = [], ri = [], RX = 10, RZ = 8; for (let i = 0; i <= RX; i++) for (let k = 0; k <= RZ; k++) { const u = i / RX * 2 - 1, v = k / RZ * 2 - 1; rp.push((a1 + a2) / 2 + u * ((a2 - a1) / 2 + 0.05), rf - 0.055 + 0.055 * (1 - Math.pow(Math.abs(u), 4)) + 0.03 * (1 - v * v) - 0.03 * Math.pow(Math.abs(v), 6), v * (zt + 0.025)); c.copy(P).lerp(DUST, 0.22); rc.push(c.r, c.g, c.b); }
  for (let i = 0; i < RX; i++) for (let k = 0; k < RZ; k++) { const a = i * (RZ + 1) + k; ri.push(a, a + 1, a + RZ + 1, a + 1, a + RZ + 2, a + RZ + 1); } mk(rp, rc, ri, paintM);
  const body = new MeshStandardMaterial({ color: new Color(paint).lerp(DUST, 0.15), roughness: 0.45, metalness: 0.1 }), bar = (p, q, w, m = body) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), b = new Mesh(new BoxGeometry(w, l, 0.045), m); b.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); b.rotation.set(Math.atan2(d[2], Math.hypot(d[0], d[1])), 0, -Math.atan2(d[0], d[1]), 'ZXY'); g.add(b); };
  const mids = kind === 'saloon' ? [0.36] : kind === 'suv' ? [0.32, 0.68] : [0.95]; for (const s of [-1, 1]) { bar([a0, hb(a0), s * zb], [a1, rf - 0.04, s * zt], 0.07); bar([a3, hb(a3), s * zb], [a2, rf - 0.04, s * zt], kind === 'saloon' ? 0.16 : 0.12); for (const m of mids) bar([a0 + (a3 - a0) * (m * 0.86 + 0.12), hb(0), s * (zb + 0.004)], [a1 + (a2 - a1) * m, rf - 0.04, s * (zt + 0.004)], 0.08, dark);
    const mr = new Mesh(new BoxGeometry(0.1, 0.13, 0.2), body); mr.position.set(a0 + 0.32, hb(a0) + 0.1, s * (K.W + 0.08)); g.add(mr);
    for (const x of [a0 + 0.42, (a0 + a3) / 2 + 0.1, a3 - 0.3]) if (x < K.L * 0.3) { const d = new Mesh(new BoxGeometry(0.012, 0.52, 0.008), dark); d.position.set(x, hb(0) - 0.34, s * (K.W + 0.001)); g.add(d); }
    for (const [x, m, w] of [[x0 + 0.06, new MeshStandardMaterial({ color: '#dfe3e4', roughness: 0.15, metalness: 0.2 }), 0.34], [x1 - 0.045, new MeshStandardMaterial({ color: '#7c1712', roughness: 0.3 }), 0.2]]) { const l = new Mesh(new BoxGeometry(0.12, 0.15, w), m); l.position.set(x, lerp(K.body, x)[0] - 0.08, s * (lerp(K.body, x)[1] - w / 2 - 0.01)); g.add(l); } }
  for (const [x, w] of [[x0 + 0.02, 1.35], [x1 - 0.02, 1.35]]) { const b = new Mesh(new BoxGeometry(0.16, 0.17, w), dark); b.position.set(x, K.sill + 0.2, 0); b.castShadow = true; g.add(b); }
  if (kind === 'pickup') { const b = new Mesh(new BoxGeometry(1.5, 0.05, 1.5), dark); b.position.set(1.7, 1.085, 0); g.add(b); }
  const under = new Mesh(new BoxGeometry(K.L * 0.86, 0.2, K.W * 1.7), dark); under.position.y = K.sill + 0.02; g.add(under);
  // the dark under it, where neither sun nor sky reaches
  const sh = new Mesh(new PlaneGeometry(K.L * 1.12, K.W * 2.5), new MeshBasicMaterial({ color: '#0d0a08', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
  sh.material.onBeforeCompile = (s) => { s.vertexShader = 'varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = uv * 2.0 - 1.0;'); s.fragmentShader = 'varying vec2 vQ;\n' + s.fragmentShader.replace('#include <color_fragment>', 'vec2 e = 1.0 - smoothstep(vec2(0.55), vec2(1.0), abs(vQ)); diffuseColor.a = 0.72 * e.x * e.y;'); };
  sh.material.defines = { USE_UV: '' }; sh.rotation.x = -Math.PI / 2; sh.position.y = 0.05; g.add(sh);
  const ty = new TorusGeometry(K.wheel - 0.075, 0.085, 10, 26), rg = new CylinderGeometry(K.wheel * 0.62, K.wheel * 0.62, 0.15, 18), sp = new BoxGeometry(0.05, K.wheel * 1.15, 0.02);
  for (const b of K.base) for (const s of [-1, 1]) { const z = s * (K.W - 0.1), t = new Mesh(ty, dark); t.scale.z = 1.25; t.position.set(b, K.wheel, z); t.castShadow = true; const r = new Mesh(rg, rim); r.rotation.x = Math.PI / 2; r.position.set(b, K.wheel, z - s * 0.01); g.add(t, r); for (let k = 0; k < 3; k++) { const q = new Mesh(sp, dark); q.rotation.z = k * Math.PI / 3; q.position.set(b, K.wheel, z + s * 0.07); g.add(q); } }
  g.name = 'car-' + kind; return g;
}
// where they stand: [kind, colour, x, z, heading]
export const PARKED = [['suv', '#eceae5', 15.5, -148, 0.5], ['saloon', '#e6e6e4', 10.8, -153, 0.42], ['pickup', '#8d9092', 20.5, -146, 0.62], ['suv', '#3b4045', -4, 128, 1.9], ['saloon', '#dcdbd6', 2.5, 131, 1.75], ['suv', '#e8e6e0', -1331, 2084, 0.35]];
export function cars(ground) {
  const g = new Group(); g.name = 'cars';
  for (const [k, p, x, z, r] of PARKED) { const c = car(k, p), f = (d, s) => ground(x + Math.cos(r) * d + Math.sin(r) * s, z - Math.sin(r) * d + Math.cos(r) * s), a = f(-1.4, 0), b = f(1.4, 0), l = f(0, -0.8), q = f(0, 0.8); c.position.set(x, (a + b + l + q) / 4 - 0.03, z); c.rotation.set(-Math.atan2(q - l, 1.6), r, Math.atan2(b - a, 2.8), 'YXZ'); g.add(c); }
  return g;
}
export const carAt = (x, z) => PARKED.some(([, , a, b, r]) => { const dx = x - a, dz = z - b, u = dx * Math.cos(r) - dz * Math.sin(r), v = dx * Math.sin(r) + dz * Math.cos(r); return Math.abs(u) < 2.45 && Math.abs(v) < 1; });
export function build() { const g = new Group(); ['saloon', 'suv', 'pickup'].forEach((k, i) => { const c = car(k, ['#e6e6e4', '#3b4045', '#8d9092'][i]); c.position.z = (i - 1) * 3; g.add(c); }); return g; }
