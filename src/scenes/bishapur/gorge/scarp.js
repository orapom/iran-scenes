// The upright wall of the S mountain over Tang-e Chogan (f138, f156, b087, b101): dark, grey-brown, never in the morning sun, fluted from
// top to foot, a few level beds along its upper edge; the scree below and the dip slope behind are the land's (plan.js SCARP, scarpY).
// Always there: it is the prow seen in the opening view too, 1.1-1.9 km away.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { groundY } from '../site.js';
import { cliffMat, build as rockMat } from './cliff-material.js';
import { n3, f3, chunk } from './rock-form.js';
import { SCARP, scarpWeight, sm, mix, sat } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-south-scarp', name: { fa: 'دیوارهٔ کوه جنوبی تنگ چوگان', en: 'Scarp of the S mountain' },
  kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 890, d: 300, h: 245 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'f138', 'f156', 'b087', 'b101', 'satellite picture z17'], budget: { tris: 40000 },
};
const ridge = (v) => 1 - Math.abs(v * 2 - 1);
export function build(ctx = {}) {
  const L = [], S = [0]; for (let i = 1; i < SCARP.length; i++) S.push(S[i - 1] + Math.hypot(SCARP[i][0] - SCARP[i - 1][0], SCARP[i][1] - SCARP[i - 1][1]));
  const at = (s) => { let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++; const k = sat((s - S[i]) / (S[i + 1] - S[i])); return SCARP[i].map((v, q) => mix(v, SCARP[i + 1][q], k)); };
  for (let s = 0; s < S[S.length - 1]; s += s < 640 ? 2.6 : 4) { const p = at(s); if (p[0] > 1048 && p[0] < 1950) L.push(s); }
  const NW = 46, NC = 10, NR = NW + NC + 1, n = L.length * NR, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), aS = new Float32Array(n), aB = new Float32Array(n), aO = new Float32Array(n), I = [];
  L.forEach((s, i) => {
    const a = at(s - 14), b = at(s + 14), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, [px, pz, top0, base] = at(s), w = scarpWeight(px);
    const top = top0 + (Math.floor(n3(s / 17, 3, 1) * 4) / 4 - 0.45) * 7 * w, H = top - base, big = (n3(s / 46, 1.7, 2) - 0.5) * 20 + ridge(n3(s / 21, 8.1, 3)) * 7 - 4;
    for (let j = 0; j < NR; j++) {
      const o = i * NR + j; let x, y, z, ao = 1;
      if (j <= NW) {
        const t = j / NW, up = 1 - t; y = mix(base - 9, top, t); const hd = top - y;   // hd: metres below the edge
        const flute = ridge(n3(s / 8.5 + (n3(s / 30, y / 40, 4) - 0.5) * 1.5, y / 90, 6)), deep = Math.pow(ridge(n3(s / 27, 5.5, y / 160)), 6), q = hd / 8.5 + n3(s / 60, 2, 9) * 0.8, fq = q - Math.floor(q), lay = sm(46, 30, hd);
        const o0 = up * 5 + big * (0.35 + 0.65 * up) + (flute - 0.5) * 6.5 * sm(0, 14, hd) * sm(0.32, 0.6, n3(s / 38, y / 46, 21)) - deep * 8 * sm(2, 20, hd) + (sm(0, 0.14, fq) * sm(1, 0.72, fq) - 0.6) * 3 * (lay * 0.65 + 0.35 * sm(0.45, 0.62, n3(s / 55, q * 0.5, 13)) + 0.35 * lay) + chunk(px + nx * 3, y, pz + nz * 3, 11) * 2.4 + chunk(px, y + 7, pz, 4.6) * 0.9 + (f3(px * 0.11, y * 0.11, pz * 0.11, 3) - 0.5) * 5 - 2.6 * Math.floor(sat(1 - hd / 34) * 3) / 3;
        x = px + nx * (o0 * w); z = pz + nz * (o0 * w); ao = sat(0.86 + (flute - 0.5) * 0.35 - deep * 0.5 + (fq < 0.16 ? -0.25 : 0) * lay); aB[o] = hd / 8.5 * 3.1;
      } else { const d = (j - NW) * 3.4, e = (j - NW) / NC; x = px - nx * d; z = pz - nz * d; const g = groundY(x, z); y = mix(top, Math.max(g, mix(top, g, e)), sm(0, 0.8, e)) - 5 * sm(0.7, 1, e) - (1 - w) * 6; aB[o] = 1.4; }
      if (w < 1) y = mix(Math.min(y, groundY(x, z) - 2.5), y, sm(0.3, 1, w));   // at its two ends the wall runs out into the slope
      pos.set([x, y, z], o * 3); const dark = j <= NW ? mix(0.5, 0.36, sm(0.35, 0.65, n3(s / 40, y / 60, 11))) : 0.62; col.set([dark * 0.84, dark * 0.95, dark * 1.12], o * 3); aS[o] = s; aO[o] = ao;
      if (i && j) { const p = o - NR; I.push(p - 1, p, o - 1, o - 1, p, o); }
    }
  });
  const g = new BufferGeometry(); for (const [k, v, m] of [['position', pos, 3], ['color', col, 3], ['aS', aS, 1], ['aB', aB, 1], ['aK', new Float32Array(n), 1], ['aO', aO, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, m)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals();
  const G = new Group(), mat = ctx.detail ? cliffMat(ctx.detail, ctx.noise) : rockMat(), m = new Mesh(g, mat); m.name = G.name = 'gorge-south-scarp'; m.receiveShadow = false; m.userData.noCollide = true; G.add(m);
  G.userData.bounce = mat.userData.bounce; return G;
}
