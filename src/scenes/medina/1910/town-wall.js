// The wall of the inner town: lava stone and lime under a worn coat, about 11 m high (35 to 40 feet, 1815), pointed crenels, half-round and
// square towers with corbelled heads as old-town-print-1926 shows at the Syrian gate. Line near the cemetery +/-20 m, the rest a guess.
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Object3D } from 'three';
import { TOWN, TOWN_GATE as T, height } from './plan.js';
import { KIND, shared } from './materials.js';
import { Shape, panel, slab, turned, stand, tag, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-town-wall', name: { fa: 'باروی مدینه', en: 'The town wall of Medina' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 630, d: 526, h: 14.5 },
  sources: ['src/scenes/medina/PLAN-1910.md#2-the-town-between-the-mosque-and-al-baqi', 'places/baqi/NOTES.md#about-1910'], budget: { tris: 45000 },
};
const PROF = [[1.5, -2], [1.35, 2], [1.15, 9.6], [1.3, 9.75], [1.3, 10], [1.05, 10.1], [0.85, 11], [0.5, 11], [0.5, 9.8], [-1.1, 9.8], [-1.3, -2]];
export function build(ctx) {
  const G = new Group(), teeth = [], o = new Object3D(), n = TOWN.length;
  TOWN.forEach((a, i) => { const b = TOWN[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], out = [-u[1], u[0]].map((v) => -v), L = [], near = i < 2 || i > n - 3, step = near ? 2.2 : 12, k = Math.ceil(l / step), V = [], I = [], m = PROF.length;   // (the outline runs clockwise from the east: outward is to the left)
    const cut = (t) => near && Math.hypot(a[0] + u[0] * t * l - T.x, a[1] + u[1] * t * l - T.z) < 6;
    for (let s = 0; s <= k; s++) { const x = a[0] + u[0] * l * s / k, z = a[1] + u[1] * l * s / k, w = 0.10 * Math.sin(x * 0.31 + z * 0.27) + 0.06 * Math.sin(x * 0.9 - z); PROF.forEach(([d, y]) => V.push(x + out[0] * (d + w), Math.max(height(x, z), -0.2) + y + (y > 5 ? w * 1.4 : 0), z + out[1] * (d + w))); }
    for (let s = 0; s < k; s++) if (!cut((s + 0.5) / k)) for (let j = 0; j < m - 1; j++) { const p = s * m + j; I.push(p, p + 1, p + m, p + m, p + 1, p + m + 1); }
    if (out[0] * -u[1] + out[1] * u[0] > 0) for (let j = 0; j < I.length; j += 3) [I[j], I[j + 1]] = [I[j + 1], I[j]];
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setIndex(I); const f = g.toNonIndexed(); f.computeVertexNormals(); L.push(tag(f, KIND.earthen, 0.2 + 0.1 * (i % 3)));
    for (let t = 0.8; t < l; t += near ? 1.15 : 2.4) if (!cut(t / l)) teeth.push([a[0] + u[0] * t + out[0] * 0.68, 11, a[1] + u[1] * t + out[1] * 0.68, Math.atan2(out[0], out[1]), near ? 1 : 2]);
    const nt = Math.max(1, Math.round(l / 62)); for (let q = 0; q < nt; q++) { const t = (q + (near ? 0.62 : 0.05)) / nt * l, x = a[0] + u[0] * t, z = a[1] + u[1] * t; if (Math.hypot(x - T.x, z - T.z) < 16) continue; const sq = (i + q) % 3 === 0;
      const R = 3.4, H = 13.2, ry = Math.atan2(out[0], out[1]), P = sq ? [slab(6.4, H + 1.5, 6.4, KIND.earthen, 0.6, 3).translate(0, H / 2 - 0.75, 0.6), slab(7.3, 1.9, 7.3, KIND.earthen, 0.4, 3).translate(0, H + 0.35, 0.6)] : [turned([[R + 0.5, -1.5], [R + 0.2, 2], [R, 7], [R - 0.1, H - 1.2], [R + 0.35, H - 0.6], [R + 0.4, H + 0.9], [R - 0.05, H + 0.9], [R - 0.05, H - 0.1], [0, H - 0.1]], near ? 18 : 10, KIND.earthen, 0.5)];
      const nc = sq ? 16 : 13; for (let c = 0; c < nc; c++) { let cx, cz, ca; if (sq) { const e = Math.floor(c / 4), v = (c % 4 - 1.5) * 1.7; [cx, cz, ca] = [[v, 3.5, 0], [3.5, -v, Math.PI / 2], [-v, -3.5, Math.PI], [-3.5, v, -Math.PI / 2]][e]; cz += 0.6; } else { ca = (c / (nc - 1) - 0.5) * 4; cx = Math.sin(ca) * (R + 0.2); cz = Math.cos(ca) * (R + 0.2); } const w = [Math.cos(ry), Math.sin(ry)]; teeth.push([x + cx * w[0] + cz * w[1], sq ? H + 1.3 : H + 0.9, z - cx * w[1] + cz * w[0], ry + ca, sq ? 1.2 : 1]); P.push(slab(0.35, 0.7, 0.5, KIND.earthen, 0.8).rotateY(ca).translate(cx * 0.98, H - 0.95, sq ? cz : cz * 0.98)); }
      for (const p of P) L.push(p.rotateY(ry).translate(x, 0, z)); }
    const w = finish(ctx, L, { amp: 0.09, seed: i }); w.name = 'town-wall-' + i; G.add(w); });
  const s = new Shape(); [[-0.42, -0.1], [0.42, -0.1], [0.42, 0.5], [0.22, 0.78], [0, 1.02], [-0.22, 0.78], [-0.42, 0.5]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); const t = new InstancedMesh(stand(panel(s, 0.4, { bevel: 0, len: 0, kind: KIND.earthen, a: 0.3 }), -9), shared(ctx).build, teeth.length); teeth.forEach(([x, y, z, r, k], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.set(k, 0.9 + 0.2 * Math.sin(i * 7.1), 1); o.updateMatrix(); t.setMatrixAt(i, o.matrix); }); t.castShadow = true; t.computeBoundingSphere(); t.userData.noCollide = true; G.add(t); return G;
}
