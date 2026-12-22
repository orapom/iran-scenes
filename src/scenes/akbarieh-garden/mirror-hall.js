// The Mirror Hall (shah-neshin) behind the middle of the upper gallery: white gypsum walls cut by strips of small
// mirror pyramids, mirror panels, a band of white muqarnas, a frieze of cusped niches holding old engravings between
// grey-green mirror pilasters, a cornice of white tulip pieces over mirror, and a ceiling of mirror squares under a
// wooden lattice with a gilt chandelier (persiantrips-05, tripyar-07, gardesh-04, ifilm-09).
import {
  CanvasTexture, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, BufferGeometry, Group, InstancedMesh, Matrix4,
  Mesh, MeshStandardMaterial, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3,
} from 'three';
import { arch, Masonry, rectangle, tubeBetween } from './geometry.js';
import { DOME, FLOOR, HALL, houseGroup, K } from './plan.js';
import { indoor, kit, roomLight, roomMaterials, tiled } from './kit.js';
import { strip } from './muqarnas.js';
import { fanDoor, panelDoor } from './doors.js';
import { reveal, wallE, wallN, wallS, wallW } from './stairs.js';

export const meta = {
  id: 'akbarieh-garden/mirror-hall', name: { fa: 'تالار آینه (شاه‌نشین)', en: 'Mirror Hall' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 7.6, d: 5.6, h: 5 },
  sources: ['places/akbarieh-garden/NOTES.md#the-ceremonial-building-inside', 'refs/persiantrips-05.jpg', 'refs/tripyar-07.jpg', 'refs/gardesh-04.jpg'],
  budget: { tris: 120000 },
};

// Eight small sepia prints of invented sitters and views, as faded lithographs under glass.
function engravings(rng) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const d = c.getContext('2d'), r = rng(77);
  for (let k = 0; k < 8; k++) {
    const x = (k % 4) * 256, y = Math.floor(k / 4) * 320, W = 256, H = 320;
    d.save(); d.beginPath(); d.rect(x, y, W, H); d.clip(); d.translate(x, y);
    const g = d.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#cdbf9f'); g.addColorStop(1, '#a8977a'); d.fillStyle = g; d.fillRect(0, 0, W, H);
    if (k < 5) {
      // a half-length sitter in an oval of shade
      const v = d.createRadialGradient(128, 140, 30, 128, 150, 150); v.addColorStop(0, '#d9ccb0'); v.addColorStop(1, '#7c6d55'); d.fillStyle = v; d.fillRect(14, 14, W - 28, H - 28);
      const lean = (r() - 0.5) * 18;
      d.fillStyle = '#4a3f33'; d.beginPath(); d.moveTo(30, 306); d.quadraticCurveTo(48, 208, 104, 196); d.lineTo(154, 196); d.quadraticCurveTo(212, 210, 226, 306); d.fill();
      d.fillStyle = '#d8c9ab'; d.beginPath(); d.moveTo(108, 190); d.lineTo(150, 190); d.lineTo(130, 238); d.fill();
      d.beginPath(); d.ellipse(128 + lean * 0.3, 134, 30, 40, lean * 0.01, 0, 7); d.fill();
      d.fillStyle = '#3b3128'; d.beginPath(); d.ellipse(128 + lean * 0.3, 106, 38, 26 + r() * 10, 0, Math.PI, 0); d.fill();
      if (k % 2) { d.beginPath(); d.ellipse(98, 134, 12, 34, 0.2, 0, 7); d.ellipse(160, 134, 12, 34, -0.2, 0, 7); d.fill(); }
      d.fillStyle = 'rgba(70,55,42,.7)'; for (const e of [-11, 11]) d.fillRect(124 + e + lean * 0.4, 130, 8, 3); d.fillRect(124 + lean * 0.4, 158, 12, 3); d.fillRect(127 + lean * 0.4, 138, 3, 12);
    } else {
      d.fillStyle = '#d6cab0'; d.fillRect(14, 14, W - 28, 130);
      d.fillStyle = '#8b7c62'; d.beginPath(); d.moveTo(14, 150); for (let i = 0; i <= 10; i++) d.lineTo(14 + i * 22.8, 112 + r() * 34); d.lineTo(242, 306); d.lineTo(14, 306); d.fill();
      d.fillStyle = '#5a4d3c'; for (let i = 0; i < 34; i++) { const px = 24 + r() * 206, py = 178 + r() * 92, s = 0.5 + (py - 170) / 110; d.fillRect(px, py, 7 * s, 22 * s); d.beginPath(); d.arc(px + 3.5 * s, py - 4 * s, 4 * s, 0, 7); d.fill(); }
      for (let i = 0; i < 3; i++) d.fillRect(40 + i * 66, 110, 26, 50);
    }
    d.strokeStyle = 'rgba(50,40,28,.10)'; d.lineWidth = 1; for (let i = 0; i < 160; i++) { const q = i * 3.6; d.beginPath(); d.moveTo(q, 0); d.lineTo(q - 320, 320); d.stroke(); }
    d.strokeStyle = '#6a5b45'; d.lineWidth = 5; d.strokeRect(8, 8, W - 16, H - 16);
    d.restore();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

const tulip = () => {
  const s = new Shape();
  s.moveTo(0, 0); s.bezierCurveTo(-0.03, 0.05, -0.035, 0.1, -0.03, 0.17); s.bezierCurveTo(-0.085, 0.22, -0.095, 0.34, -0.06, 0.42); s.lineTo(0, 0.5);
  s.lineTo(0.06, 0.42); s.bezierCurveTo(0.095, 0.34, 0.085, 0.22, 0.03, 0.17); s.bezierCurveTo(0.035, 0.1, 0.03, 0.05, 0, 0);
  return new ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 1, curveSegments: 4 });
};
// a cusped (three-lobed) niche head over a rectangle
function cusped(x, y, w, h) {
  const l = x - w / 2, r = x + w / 2, k = y + h - w * 0.3;
  const p = [[l, y], [r, y], [r, k]];
  for (let i = 1; i <= 5; i++) { const a = Math.PI / 2 * i / 5; p.push([r - w * 0.18 * (1 - Math.cos(a)) - 0.0, k + w * 0.12 * Math.sin(a)]); }
  for (let i = 1; i <= 6; i++) { const t = i / 6; p.push([r - w * 0.18 - (w * 0.32) * t, k + w * 0.12 + w * 0.18 * Math.pow(t, 1.8)]); }
  const n = p.length; for (let i = n - 2; i >= 3; i--) p.push([2 * x - p[i][0], p[i][1]]);
  p.push([l, k]); return p;
}

export function build(ctx) {
  const group = houseGroup(new Group()); group.name = 'Mirror Hall';
  const zc = (HALL.z0 + HALL.z1) / 2, hx = HALL.x, hz = (HALL.z0 - HALL.z1) / 2, F = FLOOR, C = F + HALL.height;
  const room = roomLight({ lamp: [0, F + 3.3, zc], win: [0, F + 1.7, HALL.z0 + 0.4], glow: 0.34, day: 1.5 });
  const R = roomMaterials(ctx, room), b = new Masonry(group, K);
  kit(ctx);
  const pics = indoor(new MeshStandardMaterial({ name: 'Old engravings', map: engravings(ctx.rng), roughness: 0.5 }), room);
  const pyramids = [], tulips = [], picPos = [], picUv = [];
  const P = 0.078;
  // a row of mirror pyramids on the present wall plane, from (x0, y0) to (x1, y1)
  const row = (T, x0, y0, x1, y1, out = 0.012) => {
    const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / P)), a = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; pyramids.push(T.clone().multiply(new Matrix4().makeRotationZ(a).setPosition(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, out)).multiply(new Matrix4().makeScale(l / n / P, 1, 1))); }
  };
  const frame = (T, x, y, w, h, out) => { row(T, x - w / 2, y, x + w / 2, y, out); row(T, x - w / 2, y + h, x + w / 2, y + h, out); row(T, x - w / 2, y, x - w / 2, y + h, out); row(T, x + w / 2, y, x + w / 2, y + h, out); };
  const along = (T, pts, out) => { let carry = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (l > P * 0.6) row(T, ...pts[i], ...pts[i + 1], out); else { carry += l; if (carry >= P) { carry = 0; row(T, ...pts[i], ...pts[i + 1], out); } } } };
  const picture = (T, k, x, y, w, h, z) => {
    const u = (k % 4) / 4, v = 1 - Math.floor(k / 4) / 2, q = (px, py, tu, tv) => { picPos.push(...new Vector3(px, py, z).applyMatrix4(T).toArray()); picUv.push(tu, tv); };
    const L = x - w / 2, Q = x + w / 2, u0 = u + 0.004, u1 = u + 0.246, v1 = v - 0.005, v0 = v - 0.495;
    q(L, y, u0, v0); q(Q, y, u1, v0); q(Q, y + h, u1, v1); q(L, y, u0, v0); q(Q, y + h, u1, v1); q(L, y + h, u0, v1);
  };
  // a mirror panel: glass in a pyramid frame, with a head of small facets
  const mirrorPanel = (T, x, y, w, h) => { b.transform = T; b.face(R.mirror, rectangle(x, y, w, h), [], 0.012); b.face(R.dim, arch(x, y + 0.12, w * 0.62, y + h * 0.55, w * 0.2, true), [], 0.02); frame(T, x, y, w, h); };

  // one wall: `len` long, its frieze bays, its openings; everything above 2.35 m is the same all round
  const wall = (T, len, bays, holes, clear, k0) => {
    b.transform = T;
    const niches = bays.map(([x, w]) => cusped(x, F + 3.1, w, 0.88));
    const free = niches.filter((_, i) => !clear || Math.abs(bays[i][0]) - bays[i][1] / 2 > clear);
    b.face(R.plaster, rectangle(0, F, len, 4.02), [...holes, ...free], 0);
    bays.forEach(([x, w], i) => {
      if (!free.includes(niches[i])) return;
      reveal(b, R.plaster, niches[i], 0.12, 0xe4ddd0, false); b.face(R.plaster, niches[i], [], -0.12, 0xefe9de);
      const pw = Math.min(0.42, w * 0.5) * (w > 1 ? 1.5 : 1), ph = w > 1 ? 0.46 : 0.54;
      picture(T, (i + k0) % 5 + (w > 1 ? 0 : 0), x, F + 3.24, pw, ph, -0.1); if (w > 1) { picPos.length -= 18; picUv.length -= 12; picture(T, 5 + (k0 % 3), x, F + 3.26, pw, ph, -0.1); }
      frame(T, x, F + 3.24 + (w > 1 ? 0.02 : 0), pw + 0.07, ph, -0.1);
      along(T, niches[i].slice(2), 0.01);
    });
    // grey-green mirror pilasters between the bays
    const edges = [-len / 2, ...bays.flatMap(([x, w]) => [x - w / 2, x + w / 2]), len / 2];
    for (let i = 0; i < edges.length; i += 2) {
      const w = edges[i + 1] - edges[i], x = (edges[i] + edges[i + 1]) / 2; if (w < 0.1 || (clear && Math.abs(x) < clear)) continue;
      b.face(R.green, rectangle(x, F + 3.06, Math.min(w - 0.08, 0.34), 0.94), [], 0.008); row(T, x - Math.min(w - 0.08, 0.34) / 2, F + 3.06, x - Math.min(w - 0.08, 0.34) / 2, F + 4); row(T, x + Math.min(w - 0.08, 0.34) / 2, F + 3.06, x + Math.min(w - 0.08, 0.34) / 2, F + 4);
    }
    // the band: green glass, two rows of white muqarnas, and the pyramid strips
    const parts = clear ? [[-len / 2, -clear], [clear, len / 2]] : [[-len / 2, len / 2]];
    for (const [p, q] of parts) {
      const w = q - p, x = (p + q) / 2, n = Math.max(3, Math.round(w / 0.155));
      b.transform = T; b.face(R.green, rectangle(x, F + 2.36, w, 0.13), [], 0.01);
      row(T, p, F + 2.35, q, F + 2.35); row(T, p, F + 3.04, q, F + 3.04, 0.13);
      b.transform = T.clone().multiply(new Matrix4().makeTranslation(x, 0, 0.005));
      b.add(strip({ w, n, y0: F + 2.5, y1: F + 2.76, out: 0.06 }), R.fine); b.transform.multiply(new Matrix4().makeTranslation(0, 0, 0.055));
      b.add(strip({ w, n, y0: F + 2.74, y1: F + 3.0, out: 0.07, shift: 0.5 }), R.fine);
      b.transform = T; b.box(R.plaster, x, F + 3.01, 0.07, w, 0.03, 0.14);
    }
    b.transform = T;
    b.face(R.green, rectangle(0, F + 4.02, len, 0.24), [], 0.0); row(T, -len / 2, F + 4.02, len / 2, F + 4.02); row(T, -len / 2, F + 4.27, len / 2, F + 4.27);
    // a white scroll drawn on the green glass
    for (let i = 0; i < Math.floor(len / 0.3); i++) { const x = -len / 2 + (i + 0.5) * len / Math.floor(len / 0.3), g = new TorusGeometry(0.058, 0.006, 4, 12, 4.4); g.rotateZ(i % 2 ? 0.4 : 3.5); b.add(g.translate(x, F + 4.145 + (i % 2 ? 0.02 : -0.02), 0.006), R.fine); }
    // the cornice: mirror leaning in to the ceiling, with the white tulips standing on it
    const inset = 0.5, lean = Math.atan2(inset, 0.58), n = Math.round((len - 0.5) / 0.205);
    b.quad(R.mirror, [-len / 2, F + 4.28, 0], [len / 2, F + 4.28, 0], [len / 2 - inset, C, inset], [-len / 2 + inset, C, inset]);
    for (let i = 0; i < n; i++) { const x = -(len - 0.55) / 2 + (i + 0.5) * (len - 0.55) / n; tulips.push(T.clone().multiply(new Matrix4().makeRotationX(lean).setPosition(x * (1 - 0.02), F + 4.31, 0.04))); }
  };

  // the garden wall: the wide middle door and two side doors, shut, daylight in their glass
  const N = wallS(HALL.z0), garden = arch(0, F, 2.5, F + 2.32, 0.62), side = [-1, 1].map((s) => arch(s * HALL.door.x, F, HALL.door.w, F + 1.95, 0.4));
  const longBays = [[-3.15, 0.72], [-2.02, 0.72], [2.02, 0.72], [3.15, 0.72]];
  wall(N, hx * 2, longBays, [garden, ...side], 1.42, 0);
  for (const h of [garden, ...side]) { b.transform = N; reveal(b, R.plaster, h, 0.42, 0xe8e2d7); along(N, h.slice(2).map(([x, y]) => [x + (x - 0) * 0, y]), 0.015); }
  row(N, -1.29, F, -1.29, F + 2.32); row(N, 1.29, F, 1.29, F + 2.32);
  b.transform = N.clone().multiply(new Matrix4().makeTranslation(0, 0, -0.34));
  fanDoor(b, R, { y: F, w: 2.5, spring: F + 2.32, rise: 0.62, leaves: false, pane: R.pane });
  for (const s of [-1, 1]) {     // glazed side lights; the middle is the way through
    b.box(R.wood, s * 0.55, F + 1.16, 0, 0.08, 2.32, 0.09); b.face(R.pane, rectangle(s * 0.88, F + 0.6, 0.6, 1.7), [], 0); b.box(R.wood, s * 0.88, F + 0.3, 0, 0.62, 0.6, 0.05);
    for (const y of [0.62, 1.18, 1.75]) b.box(R.wood, s * 0.88, F + y, 0.01, 0.62, 0.05, 0.05);
  }
  for (const s of [-1, 1]) fanDoor(b, R, { x: s * HALL.door.x, y: F, w: HALL.door.w, spring: F + 1.95, rise: 0.4, pane: R.pane });
  for (const s of [-1, 1]) { const T = N; mirrorPanel(T, s * 2.0, F + 1.05, 0.82, 1.2); }

  // the inner wall: a pointed arch lined with dark mirror, the glazed door to the domed room at its back
  const S = wallN(HALL.z1), big = arch(0, F, 2.46, F + 1.75, 1.82, true), depth = HALL.z1 - DOME.z0;
  wall(S, hx * 2, longBays, [big], 1.42, 3);
  b.transform = S;
  for (let j = 1; j < big.length; j++) {
    const [a, y] = big[j], [c, h] = big[(j + 1) % big.length], hood = Math.min(y, h) > F + 1.75;
    b.quad(hood ? R.dim : R.plaster, [a, y, 0], [c, h, 0], [c, h, -depth + 0.04], [a, y, -depth + 0.04], hood ? 0xffffff : 0xece6da);
  }
  along(S, [[1.23, F], ...big.slice(2), [-1.23, F]], 0.015);
  const pass = arch(0, F, 1.5, F + 2.36, 0.72);
  b.face(R.plaster, big, [pass], -depth + 0.04, 0xf0eadf);
  b.transform = S.clone().multiply(new Matrix4().makeTranslation(0, 0, -depth));
  fanDoor(b, R, { y: F, w: 1.5, spring: F + 2.36, rise: 0.72, open: 1 });
  for (const s of [-1, 1]) { mirrorPanel(S, s * 1.78, F + 1.05, 0.62, 1.2); mirrorPanel(S, s * 2.86, F + 1.25, 1.02, 1.0); b.transform = S; b.box(R.plaster, s * 2.86, F + 1.12, 0.1, 1.3, 0.1, 0.22); }

  // the side walls: the dark door to the vestibule between two mirrors
  const way = rectangle(0, F, 0.98, 2.34), short = [[-1.5, 0.78], [0, 1.24], [1.5, 0.78]];
  for (const [T, off, k] of [[wallW(-hx), -zc, 1], [wallE(hx), zc, 2]]) {
    const W = T.clone().multiply(new Matrix4().makeTranslation(off, 0, 0));
    wall(W, hz * 2, short, [way], 0, k);
    b.transform = W.clone().multiply(new Matrix4().makeTranslation(0, 0, -0.05)); panelDoor(b, R, { y: F, w: 0.98, h: 2.34, open: 1 });
    for (const s of [-1, 1]) { mirrorPanel(W, s * 1.42, F + 1.32, 1.0, 0.95); b.transform = W; b.face(R.fine, arch(s * 1.42, F + 1.02, 0.8, F + 1.45, 0.26), [], 0.03); row(W, s * 0.62, F + 1.02, s * 0.62, F + 2.3); }
  }

  // floor and ceiling
  b.transform = new Matrix4();
  tiled(R.floor, 0.3);
  b.box(R.floor, 0, F - 0.06, (HALL.z0 + 0.45 + DOME.z0) / 2, 8.7, 0.12, HALL.z0 + 0.45 - DOME.z0);
  const cw = hx - 0.5, cd = hz - 0.5;
  b.add(new CylinderGeometry(1, 1, 0.001, 4, 1).rotateY(Math.PI / 4).scale(cw * Math.SQRT2, 1, cd * Math.SQRT2).translate(0, C + 0.03, zc), R.dim);
  for (let i = 0; i <= 21; i++) b.box(R.lath, -cw + 2 * cw * i / 21, C, zc, 0.028, 0.035, 2 * cd);
  for (let i = 0; i <= 12; i++) b.box(R.lath, 0, C + 0.002, zc - cd + 2 * cd * i / 12, 2 * cw, 0.035, 0.028);

  // the chandelier: two tiers of gilt arms with candles
  const cy = F + 3.2;
  b.box(R.gold, 0, (cy + 0.75 + C) / 2, zc, 0.016, C - cy - 0.75, 0.016);
  for (const [y, r, h] of [[0.72, 0.1, 0.06], [0.45, 0.05, 0.4], [0.18, 0.11, 0.12], [0, 0.07, 0.2], [-0.2, 0.12, 0.1], [-0.32, 0.05, 0.12]]) b.add(new CylinderGeometry(r * 0.8, r, h, 12).translate(0, cy + y, zc), R.gold);
  for (const [n, r, y] of [[12, 0.56, 0], [6, 0.32, 0.26]]) for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + (n === 6 ? 0.26 : 0), pt = (t) => [Math.cos(a) * r * t, cy + y - 0.13 * Math.sin(t * Math.PI) * 1.3 + 0.1 * t, zc + Math.sin(a) * r * t];
    for (let k = 0; k < 4; k++) b.add(tubeBetween(new CylinderGeometry(0.011, 0.011, 1, 5), pt(k / 4), pt((k + 1) / 4)), R.gold);
    const e = pt(1); b.add(new CylinderGeometry(0.04, 0.015, 0.03, 8).translate(e[0], e[1] + 0.015, e[2]), R.gold);
    b.add(new CylinderGeometry(0.011, 0.011, 0.11, 6).translate(e[0], e[1] + 0.08, e[2]), R.fine); b.add(new SphereGeometry(0.017, 6, 5).scale(1, 1.8, 1).translate(e[0], e[1] + 0.16, e[2]), R.candle);
  }
  // a table and two chairs by the garden side
  const tx = -2.5, tz = zc - 0.9;
  b.box(R.wood, tx, F + 0.74, tz, 1.3, 0.05, 0.7); b.box(R.wood, tx, F + 0.66, tz, 1.16, 0.1, 0.58);
  for (const p of [-1, 1]) for (const q of [-1, 1]) b.box(R.wood, tx + p * 0.55, F + 0.33, tz + q * 0.27, 0.06, 0.66, 0.06);
  for (const x of [-2.9, -2.1]) { const z = tz + 0.72; b.box(R.wood, x, F + 0.45, z, 0.42, 0.045, 0.42); for (const p of [-1, 1]) { b.box(R.wood, x + p * 0.18, F + 0.22, z - 0.18, 0.04, 0.44, 0.04); b.box(R.wood, x + p * 0.18, F + 0.48, z + 0.19, 0.04, 0.96, 0.04); } for (const y of [0.62, 0.76, 0.9]) b.box(R.wood, x, F + y, z + 0.19, 0.36, 0.05, 0.02); }
  b.finish(false);

  const inst = (geo, mat, list) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((q, i) => m.setMatrixAt(i, q)); m.computeBoundingSphere(); group.add(m); };
  const pyr = new ConeGeometry(P * 0.7071 * 0.96, 0.034, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI / 2).toNonIndexed(); pyr.computeVertexNormals();
  inst(pyr, new MeshStandardMaterial({ name: 'Mirror pyramids', color: 0xd9ddd6, metalness: 1, roughness: 0.12, envMap: kit(ctx).mirrors.env.room, envMapIntensity: 1.25 }), pyramids);
  const tg = tulip(); tg.setAttribute('color', new Float32BufferAttribute(new Float32Array(tg.attributes.position.count * 3).fill(1), 3));
  inst(tg, R.fine, tulips);
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(picPos, 3)); pg.setAttribute('uv', new Float32BufferAttribute(picUv, 2)); pg.computeVertexNormals();
  group.add(new Mesh(pg, pics));
  group.userData.applyColors = (col, night) => { room.set(night); R.candle.emissiveIntensity = 1.3 + night; R.glass.opacity = 0.2; };
  return group;
}
