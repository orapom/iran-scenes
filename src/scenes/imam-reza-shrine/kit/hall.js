// The covered halls round the tomb and beside the Goharshad court: walls on the shared lines of plan.js with their
// doorways, a marble dado, an arcade of shallow arched recesses in mirror work or mosaic tile, pointed arches from column
// to column, domes on pendentives or a barrel vault above, crystal chandeliers and carpets.
import { floorLight } from './floor-light.js';
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Vector2 } from 'three';
import { mats } from './mats.js';
import { bins, box, floorPlane, merge, plate, reveal } from './geo.js';
import { chandeliers } from './chandelier.js';
import { ribMaterial, starRibs } from './ribs.js';
import { edgeRib, mirrorVault, pillar } from './mirror-vault.js';
import { archPts } from '../paint.js';
import { DOMES, DOORS, hallOf } from '../plan.js';
export const meta = {
  id: 'imam-reza-shrine/hall', name: { fa: 'رواق سرپوشیده', en: 'Covered hall' }, kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 14, d: 15, h: 16 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#halls'], budget: { tris: 90000 },
};
const TAU = Math.PI * 2, lathe = (pts, seg) => new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), seg);
const eachUV = (g, f) => { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, ...f(u.getX(i), u.getY(i), p.getX(i), p.getY(i), p.getZ(i))); return g; };
const scaleUV = (g, a, b) => eachUV(g, (u, v) => [u * a, v * b]), flat = (g) => { g = g.toNonIndexed(); g.computeVertexNormals(); return g; };
const DADO = 1.7, SH = 4;                              // the marble dado's height; metres one mirror or tile sheet covers
// the surface from a rectangular room's walls (at y0) up to a circle (at y1): pendentives in the corners
function pendentive([ax, bx, az, bz], cx, cz, r, y0, y1, N = 64, L = 7) {
  const P = [], U = [], I = [], steep = y1 - y0 >= 2;
  // one quarter at a time, each with its own flat sheet of tile seen square on along its corner's diagonal
  for (let m = 0; m < 4; m++) { const mid = (m + 0.5) * TAU / 4, base = P.length / 3, n = N / 4;
    for (let i = 0; i <= n; i++) { const a = (m + i / n) * TAU / 4, c = Math.cos(a), s = Math.sin(a), R = Math.min(c > 1e-6 ? (bx - cx) / c : c < -1e-6 ? (ax - cx) / c : 1e9, s > 1e-6 ? (bz - cz) / s : s < -1e-6 ? (az - cz) / s : 1e9);
      for (let j = 0; j <= L; j++) { const t = j / L, k = r + (R - r) * Math.cos(t * Math.PI / 2), y = y0 + (y1 - y0) * Math.sin(t * Math.PI / 2); P.push(cx + c * k, y, cz + s * k);
        if (steep) U.push(k * Math.sin(a - mid) / SH, (y - k * Math.cos(a - mid)) / 1.35 / SH); else U.push((cx + c * k) / SH, (cz + s * k) / SH);
        if (i < n && j < L) { const q = base + i * (L + 1) + j; I.push(q, q + L + 1, q + 1, q + 1, q + L + 1, q + L + 2); } } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function hall(ctx, H) {
  const K = mats(ctx), G = new Group(), { x0, x1, z0, z1 } = H.rect, t = H.t || 0.9, h = H.h, walls = bins(), top = bins(), flr = bins(), rich = H.rich, e = 0.04; G.name = 'hall-' + H.id;
  const skin = rich ? K.mirror : K.mosaicIn(0), panel = rich ? K.mirror : K.mosaicIn(1), vault = rich ? K.ceilIn : K.mosaicIn(2), rib = rich ? K.lapisIn : K.mosaicIn(1);
  const W = x1 - x0 - 2 * t, Z = z1 - z0 - 2 * t, OC = H.ceil === 'dome' && DOMES.find((d) => d.id === H.id && Math.hypot(d.x - (x0 + x1) / 2, d.z - (z0 + z1) / 2) < 3.2), cx = OC ? OC.x : (x0 + x1) / 2, cz = OC ? OC.z : (z0 + z1) / 2;
  const R = H.ceil === 'dome' ? Math.min(cx - x0 - t, x1 - t - cx, cz - z0 - t, z1 - t - cz, OC ? OC.r - 0.35 : 99) - 0.06 : 0, pend = H.ceil === 'dome' ? Math.min(3, R * 0.42) : 0, T = h - 0.75 - pend;      // T: the top of the wall arcade
  // one wall inside its line: brick core with the doorways cut, then the arcade standing 0.3 m in front of the skin
  const side = (ax, at, a0, a1, sgn) => {
    const D = DOORS.filter((d) => d.ax === ax && Math.abs((ax === 'x' ? d.z : d.x) - at) < 0.3).map((d) => ({ c: ax === 'x' ? d.x : d.z, w: d.w, h: d.h })).filter((d) => d.c > a0 && d.c < a1).sort((a, b) => a.c - b.c), cut = []; let s = a0;
    for (const d of D) { cut.push([s, d.c - d.w / 2, 0], [d.c - d.w / 2, d.c + d.w / 2, d.h]); s = d.c + d.w / 2; } cut.push([s, a1, 0]);
    const B = (mat, a, b, y0, y1, n0, n1, m = SH) => { if (b - a < 0.02 || y1 - y0 < 0.02) return; const n = [at + sgn * n0, at + sgn * n1].sort((p, q) => p - q), g = ax === 'x' ? box(a, b, y0, y1, n[0], n[1]) : box(n[0], n[1], y0, y1, a, b); walls.add(mat, eachUV(g, (u, v, x, y, z) => [(ax === 'x' ? x : z) / m, y / (m === 3.2 ? DADO : m)])); };
    for (const [a, b, y] of cut) { B(K.brick, a, b, y, h, 0.01, t - e); B(K.dadoIn, a, b, y, Math.max(y, DADO), t - e, t, 3.2); B(skin, a, b, Math.max(y, DADO), h, t - e, t); if (y) { for (const q of [a, b]) { B(K.goldIn, q - 0.12, q + 0.12, 0, y + 0.12, t, t + 0.05); B(K.dadoIn, q - 0.05, q + 0.05, 0, y, 0.01, t, 3.2); } B(K.goldIn, a, b, y, y + 0.14, t, t + 0.05); B(rib, a, b, y - 0.05, y, 0.01, t); } }
    // the arcade
    const L = a1 - a0 - 2 * t, n = Math.max(1, Math.round(L / 4)), w = L / n, place = (g) => { if (ax === 'x') g.rotateY(sgn > 0 ? 0 : Math.PI); else g.rotateY(sgn > 0 ? Math.PI / 2 : -Math.PI / 2); return g; };
    for (let i = 0; i < n; i++) {
      const c = a0 + t + (i + 0.5) * w; if (D.some((d) => Math.abs(d.c - c) < d.w / 2 + w / 2 + 0.1)) continue;
      const aw = w * 0.36, yt = Math.min(T, 6.4), sp = yt - 0.45 - aw * 1.18, dp = 0.3, put = (mat, g) => walls.add(mat, place(g).translate(ax === 'x' ? c : at + sgn * t, 0, ax === 'x' ? at + sgn * t : c)), a = archPts(-aw, aw, DADO, sp, 10, 0.15);
      put(skin, eachUV(plate([[-w / 2, DADO], ...a, [w / 2, DADO], [w / 2, yt], [-w / 2, yt]], [], dp), (u, v, x, y) => [(x + c) / SH, y / SH]));
      put(rib, eachUV(reveal(a, dp, 0), (u, v, x, y, z) => [(x + y) / SH, z])); const b = archPts(-aw - 0.1, aw + 0.1, DADO, sp, 10, 0.15); put(K.goldIn, plate([...b, ...a.slice().reverse()], [], dp + 0.015));
      if (!rich || i % 2) { const q = archPts(-aw * 0.72, aw * 0.72, DADO + 0.25, sp - 0.15, 10, 0.15); put(rich ? K.lapisIn : panel, eachUV(plate(q, [], 0.012), (u, v, x, y) => [x / 2.4 + 0.5, y / 2.4])); }
      for (const s of [-1, 1]) { put(K.dadoIn, eachUV(box(s > 0 ? aw : -w / 2, s > 0 ? w / 2 : -aw, 0, DADO, 0, dp), (u, v, x, y) => [x / 3.2, y / DADO])); put(skin, box(s * w / 2 - 0.01, s * w / 2 + 0.01, DADO, yt, 0, dp)); }
      put(K.goldIn, box(-w / 2, w / 2, yt, yt + 0.1, 0, dp + 0.05));
      if (rich) { // cei1: lapis bunches in the arch's corners, a cobalt band over it, and one framed field above
        for (const s of [-1, 1]) for (const [ox, oy, q] of [[0, 0, 0.17], [0.2, -0.12, 0.11], [-0.18, -0.13, 0.1], [0.04, -0.27, 0.08]]) put(K.lapisIn, plate(Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6, r = q * (k % 2 ? 0.7 : 1); return [s * (w / 2 - 0.42 + ox * 0.8) + Math.cos(a) * r, yt - 0.42 + oy + Math.sin(a) * r]; }), [], dp + 0.012));
        const f0 = yt + 0.3, f1 = T - 0.1; if (f1 - f0 > 1) { const o = [[-w / 2 + 0.2, f0], [w / 2 - 0.2, f0], [w / 2 - 0.2, f1], [-w / 2 + 0.2, f1]], fr = (d, e) => [o.map(([x, y]) => [x - Math.sign(x) * d, y + (y === f0 ? d : -d)]), o.map(([x, y]) => [x - Math.sign(x) * e, y + (y === f0 ? e : -e)])]; for (const [m, d, e] of [[K.goldIn, 0, 0.06], [K.lapisIn, 0.06, 0.34], [K.goldIn, 0.34, 0.4]]) { const [a, b] = fr(d, e); put(m, eachUV(plate(a, [b], 0.03), (u, v, x, y) => [x / 2, y / 2])); } }
      }
    }
    B(rib, a0 + t, a1 - t, T + 0.12, T + 0.62, t, t + 0.03, 2); B(K.goldIn, a0 + t, a1 - t, T + 0.62, T + 0.7, t, t + 0.06);
  };
  side('x', z0, x0, x1, 1); side('x', z1, x0, x1, -1); side('z', x0, z0, z1, 1); side('z', x1, z0, z1, -1);
  const skirt = (y, o = 0.3) => top.add(K.brick, box(x0, x1, h - o, y, z0, z0 + 0.12), box(x0, x1, h - o, y, z1 - 0.12, z1), box(x0, x0 + 0.12, h - o, y, z0, z1), box(x1 - 0.12, x1, h - o, y, z0, z1));  // closes the roof's edge over the walls
  const lampsAt = [], cols = []; flr.add(K.marbleIn, floorPlane(x0, x1, z0, z1, 0.01, 1));
  const circleAt = (x, z, r, n) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, -(z + Math.sin(i / n * TAU) * r)]), rect = [[x0, -z0], [x0, -z1], [x1, -z1], [x1, -z0]];
  if (H.ceil === 'dome') {
    const top0 = H.id === 'rawza' ? 18.8 : OC ? OC.top - 0.6 : h + R * (OC === undefined && DOMES.some((d) => d.id === H.id) ? 0.4 : 1.05), pts = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI / 2; pts.push([Math.max(0.01, R * Math.cos(a)), h + (top0 - h) * Math.sin(a)]); }
    top.add(skin, pendentive([x0 + t, x1 - t, z0 + t, z1 - t], cx, cz, R, h - pend, h - 0.02)); top.add(rich ? K.domeIn(true) : K.domeIn(false), scaleUV(lathe(pts, 64), 16, 1).translate(cx, 0, cz));
    top.add(K.goldIn, lathe([[R - 0.1, h - 0.05], [R - 0.14, h + 0.06], [R - 0.1, h + 0.16], [R, h + 0.16]], 64).translate(cx, 0, cz)); top.add(K.roofing, plate(rect.slice().reverse(), [circleAt(cx, cz, R, 48)], 0).rotateX(-Math.PI / 2).translate(0, h + 0.12, 0));
    if (H.id !== 'rawza') top.add(ribMaterial(K, rich), starRibs({ cx, cz, r: R * 0.995, n: 16, k: 5, w: Math.min(0.42, R * 0.07), lift: 0.07, seg: 22, surf: (q) => h + (top0 - h) * Math.sqrt(Math.max(0, 1 - (q / R) ** 2)) }));
    skirt(h + 0.12, pend + 0.2);
    if (H.id !== 'rawza' && H.id !== 'maqsura') top.add(K.plaster, lathe(pts.map(([a, b]) => [a < 0.02 ? 0 : a + 0.25, b + 0.25]), 40).translate(cx, 0, cz)); // its outer shell, over the roof
    lampsAt.push([cx, H.id === 'maqsura' ? h - 5 : H.id === 'rawza' ? h - 2.4 : h - 2.6, cz, H.id === 'maqsura' ? 1.4 : R > 6 ? 2 : 1.3]);
  } else if (H.ceil === 'vault') { // a pointed barrel along the longer side, on ribs
    const L = W > Z, w = L ? Z : W, len = L ? W : Z, pts = archPts(-w / 2, w / 2, 0, 0, 12, 0.12).slice(1, -1).map(([x, y]) => [x, y * 0.62]), rise = Math.max(...pts.map((p) => p[1])), put = (m, g) => top.add(m, g.rotateY(L ? Math.PI / 2 : 0).translate(cx, h, cz));
    put(vault, eachUV(reveal(pts, len / 2, -len / 2), (u, v, x, y, z) => [Math.atan2(y, x) * w / 2 / SH, z / SH])); top.add(K.roofing, box(x0, x1, h + rise + 0.15, h + rise + 0.3, z0, z1)); skirt(h + rise + 0.2); for (const s of [-1, 1]) put(skin, eachUV(plate(pts, [], s * len / 2), (u, v, x, y) => [x / SH, y / SH]));
    const n = Math.max(1, Math.round(len / 5)), q = pts.map(([x, y]) => [x * (1 - 0.7 / w), y * (1 - 0.35 / rise)]); for (let i = 0; i <= n; i++) { const z = (i / n - 0.5) * (len - 0.6); put(skin, reveal(q, z + 0.3, z - 0.3, (x, y, d) => [Math.atan2(y, x) * w / 2 / SH, d / SH])); for (const s of [-0.3, 0.3]) put(K.goldIn, plate([...pts, ...q.slice().reverse()], [], z + s)); if (i < n) { const o = ((i + 0.5) / n - 0.5) * (len - 0.6); lampsAt.push([cx + (L ? o : 0), h - 1.7, cz + (L ? 0 : o), 0.95]); } }
  } else if (H.id === 'khomeini') { // pillars and folded mirror vaults (photo cei2)
    const nx = Math.round(W / H.bay), nz = Math.round(Z / H.bay), bx = W / nx, bz = Z / nz, ox = x0 + t, oz = z0 + t, eave = h + 4.05; G.userData.posts = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = ox + (i + 0.5) * bx, z = oz + (j + 0.5) * bz; mirrorVault(K, top, { x, z, bx, bz }); lampsAt.push([x, 9.9, z, 2]); const R = Math.min(bx, bz) / 2 / Math.cos(Math.PI / 8) - 0.12, tent = K.khomeiniTent, pit = K.khomeiniPit;   // the roof from the air (satellite): low eight-sided cream tents, a small dark hipped light between every four
      top.add(tent, flat(new CylinderGeometry(R * 0.5, R, 1.1, 8, 1)).rotateY(Math.PI / 8).translate(x, h + 4.7, z), flat(new CylinderGeometry(1.1, R * 0.5, 1.5, 8, 1)).rotateY(Math.PI / 8).translate(x, h + 6, z), flat(new CylinderGeometry(0.9, 1, 0.6, 8, 1)).translate(x, h + 7.05, z)); if (i && j) top.add(pit, flat(new CylinderGeometry(0.3, bx * 0.2, 1.1, 4, 1)).translate(ox + i * bx, h + 4.7, oz + j * bz)); }
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = ox + i * bx, z = oz + j * bz; if (i < nx) edgeRib(K, top, x, z, x + bx, z); if (j < nz) edgeRib(K, top, x, z, x, z + bz); if (i && j && i < nx && j < nz && !DOORS.some((d) => Math.abs(d.x - x) < 3 && Math.abs(d.z - z) < 3)) { pillar(K, top, x, z); cols.push([x, z]); G.userData.posts.push([x, z, 1.3]); } }
    top.add(K.roofing, box(x0, x1, eave, eave + 0.1, z0, z1)); skirt(eave + 0.7);
  } else { // columns on a grid, pointed arches between them, a shallow dome over each bay
    const b = H.bay || 6, nx = Math.max(1, Math.round(W / b)), nz = Math.max(1, Math.round(Z / b)), bx = W / nx, bz = Z / nz, r = Math.min(bx, bz) * 0.4, ox = x0 + t, oz = z0 + t, big = b > 12, lift = Math.min(1.6, r * 0.5), dh = r * 0.55, mk = lathe(Array.from({ length: 13 }, (_, k) => [Math.max(0.01, r * Math.cos(k / 12 * Math.PI / 2)), dh * Math.sin(k / 12 * Math.PI / 2)]), 32), ring = lathe([[r + 0.14, -0.08], [r - 0.08, -0.08], [r - 0.08, 0.1]], 32);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = ox + (i + 0.5) * bx, z = oz + (j + 0.5) * bz; { const n = flat(pendentive([x - bx / 2, x + bx / 2, z - bz / 2, z + bz / 2], x, z, r, h, h + lift, 16, 4)); top.add(vault, n); } top.add(K.domeIn(!!rich), scaleUV(mk.clone(), 8, 1).translate(x, h + lift, z)); top.add(K.goldIn, ring.clone().translate(x, h + lift, z)); top.add(ribMaterial(K, rich), starRibs({ cx: x, cz: z, r: r * 0.99, n: big ? 16 : 8, k: big ? 5 : 3, w: big ? 0.34 : Math.min(0.2, r * 0.09), seg: big ? 16 : 10, surf: (q) => h + lift + dh * Math.sqrt(Math.max(0, 1 - (q / r) ** 2)) })); lampsAt.push([x, h + lift - (big ? 3 : 1.7), z, big ? 2 : Math.min(1.2, h / 8)]); }
    top.add(K.roofing, box(x0, x1, h + lift + dh + 0.15, h + lift + dh + 0.35, z0, z1)); skirt(h + lift + dh + 0.2);
    const clear = (x, z) => !DOORS.some((d) => Math.abs(d.x - x) < (d.ax === 'x' ? d.w / 2 + 0.6 : 3) && Math.abs(d.z - z) < (d.ax === 'z' ? d.w / 2 + 0.6 : 3)), at = (i, j) => [ox + i * bx, oz + j * bz], has = new Set(); for (let i = 1; i < nx; i++) for (let j = 1; j < nz; j++) { const p = at(i, j); if (clear(...p)) { cols.push(p); has.add(i + ',' + j); } }
    const cr = big ? 0.9 : 0.34, rise = (s) => Math.min(s * 0.34, h * 0.4), ys = h - 0.35 - Math.max(rise(bx), rise(bz)), th = cr * 0.72, ok = (i, j) => i === 0 || j === 0 || i === nx || j === nz || has.has(i + ',' + j), M = new Matrix4();
    const arch = (s) => { const q = bins(), top1 = big ? h - 1.1 : h - 0.35, sp = Math.max(ys, top1 - (s / 2 - cr) * 1.13), raw = archPts(-s / 2 + cr, s / 2 - cr, ys, sp, big ? 18 : 10, 0.12), apex = Math.max(...raw.map((v) => v[1])), kf = apex > top1 ? (top1 - sp) / (apex - sp) : 1, flatten = (P) => P.map(([x, y]) => [x, y > sp ? sp + (y - sp) * kf : y]), a = flatten(raw), o =   /* a wide bay's arch is pressed down to stay under the ceiling */ [[-s / 2, ys], ...a, [s / 2, ys], [s / 2, h], [-s / 2, h]]; for (const f of [th, -th]) q.add(skin, eachUV(plate(o, [], f), (u, v, x, y) => [x / SH, y / SH])); q.add(rib, eachUV(reveal(a, th, -th), (u, v, x, y, z) => [(x + y) / SH, z / SH])); for (const f of [th + 0.02, -th - 0.02]) { const o2 = flatten(archPts(-s / 2 + cr - 0.12, s / 2 - cr + 0.12, ys, sp, 10, 0.12)); q.add(K.goldIn, plate([...o2, ...a.slice().reverse()], [], f)); } 
      return q.mesh('arch'); };
    for (const [s, turn, A] of [[bx, 0, (f) => { for (let i = 0; i < nx; i++) for (let j = 1; j < nz; j++) if (ok(i, j) && ok(i + 1, j)) f(ox + (i + 0.5) * bx, oz + j * bz); }], [bz, 1, (f) => { for (let i = 1; i < nx; i++) for (let j = 0; j < nz; j++) if (ok(i, j) && ok(i, j + 1)) f(ox + i * bx, oz + (j + 0.5) * bz); }]]) { const L = []; A((x, z) => L.push([x, z])); if (!L.length) continue; for (const m of arch(s).children) { if (turn) m.geometry.rotateY(Math.PI / 2); const q = new InstancedMesh(m.geometry, m.material, L.length); L.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, 0, z))); q.computeBoundingSphere(); q.userData.noCollide = true; G.add(q); } }
    if (cols.length) { const g = [new CylinderGeometry(cr * 0.94, cr, ys - 1.2, 20).translate(0, (ys - 1.2) / 2 + 0.7, 0), box(-cr * 1.4, cr * 1.4, 0, 0.6, -cr * 1.4, cr * 1.4)], cap = [lathe([[cr * 0.94, ys - 0.7], [cr * 1.05, ys - 0.62], [cr * 1.0, ys - 0.5], [cr * 1.35, ys - 0.15], [cr * 1.42, ys]], 20), lathe([[cr * 1.25, 0.58], [cr * 1.25, 0.68], [cr, 0.8]], 20)]; for (const [q, m] of [[merge(g), K.dadoIn], [merge(cap), K.goldIn]]) { const a = new InstancedMesh(q, m, cols.length); cols.forEach(([x, z], i) => a.setMatrixAt(i, M.makeTranslation(x, 0, z))); a.computeBoundingSphere(); a.userData.noCollide = true; G.add(a); } G.userData.posts = cols.map(([x, z]) => [x, z, cr * 1.45]); }
  }
  G.add(chandeliers(ctx, lampsAt.map(([x, y, z, s]) => [x, Math.max(3 + 0.8 * s, y), z, s]), H.id === 'khomeini'));
  // carpets in rows, a walk left free along the doors' axis
  if (H.id !== 'rawza' && !H.bare) for (let z = z0 + t + 0.8; z + 1.2 < z1 - t - 0.6; z += 1.4) for (const [a, b] of [[x0 + t + 0.6, cx - 1.6], [cx + 1.6, x1 - t - 0.6]]) { if (b - a < 1.5) continue; const g = floorPlane(a, b, z, z + 1.2, 0.03, 1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, [0, 1, 0, 1][i] * Math.round((b - a) / 0.8), i < 2 ? 1 : 0); flr.add(K.carpetIn, g); }
  G.add(floorLight([x0 + t, x1 - t, z0 + t, z1 - t], lampsAt, G.userData.posts || []));
  const wm = walls.mesh('walls'), tm = top.mesh('ceiling'), fm = flr.mesh('floor', { cast: false }); G.add(wm, tm, fm); G.userData.solids = [wm]; G.userData.ground = fm; G.userData.top = tm; return G;
}
export function build(ctx) { const G = hall(ctx, hallOf('towhid')); G.name = meta.id; return G; }
