// The palace's niches are half-round in plan with a quarter dome over them (g2-plan2, g2-plan3, u-map-50), in the cruciform hall and in the SW wing's hall alike. In 270 each gets its curved back here, set into the straight
// opening the walls leave (plan.js, west-plan.js). Today the ruin's own backs, with what is left of their coat, are masonry.js's. By night
// an oil lamp burns in every second niche of the SW hall, as in the great one (assumed).
import { Group, Mesh, InstancedMesh, Matrix4, Matrix3, Vector3, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, MeshBasicMaterial, SphereGeometry, PlaneGeometry, CanvasTexture, SRGBColorSpace, AdditiveBlending } from 'three';
import { hallNiches, NICHE } from './plan.js';
import { westNiches, westToday, WNICHE } from './west-plan.js';

export const meta = {
  id: 'bishapur/palace-niche-shells', name: { fa: 'پشت گرد تاقچه‌ها در ۲۷۰ م', en: 'The niches\' round backs in AD 270' },
  kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 0.82, d: 0.42, h: 2.4 },
  sources: ['g2-plan3-iwan', 'u-map-50', 'places/bishapur/NOTES.md#the-main-dig-reports-against-the-scene'], budget: { tris: 20000 },
};
// the forms set where they stand as one mesh (the plaster's grain is laid by place, which instancing would smear)
function spread(g, list) { const q = g.toNonIndexed(), P = [], N = [], C = [], U = [], v = new Vector3(), nm = new Matrix3(); for (const [m, k] of list) { nm.getNormalMatrix(m); for (let i = 0; i < q.attributes.position.count; i++) { v.fromBufferAttribute(q.attributes.position, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q.attributes.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); const c = q.attributes.color; C.push(c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); U.push(0, 0); } } const o = new BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) o.setAttribute(n, new Float32BufferAttribute(a, s)); return o; }
// one shell: x across, y up from the sill, z out of the wall (0 at its face)
function shell(w, d, y0, sp, rise) {
  const P = [], N = [], C = [], n = 14, m = 6, a = w / 2 - 0.008, at = (i, j) => { const t = Math.PI * i / n, u = Math.cos(t), v = Math.sin(t); if (j <= 1) return [[u * a, j ? sp : y0, -v * d], [-u, 0, v]]; const f = Math.PI / 2 * (j - 1) / m, k = Math.cos(f), s = Math.sin(f); return [[u * a * k, sp + s * (rise - 0.01), -v * d * k], [-u * k, -s, v * k]]; };
  for (let j = 0; j < m + 1; j++) for (let i = 0; i < n; i++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; for (const k of [0, 2, 1, 0, 3, 2]) { P.push(...q[k][0]); N.push(...q[k][1]); const g = 0.42 + 0.22 * Math.max(0, q[k][1][2]) * (j ? 0.8 : 1); C.push(g, g * 0.95, g * 0.86); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('uv', new Float32BufferAttribute(P.flatMap((v, i) => (i % 3 === 2 ? [] : [v])), 2)); return g;
}
// today: the SW hall's niches keep the lower part of their round backs, as high as the wall still stands
function ruined(mat) {
  const L = westNiches().map((q) => { const nx = q.axis === 'z' ? -q.dir : 0, nz = q.axis === 'x' ? -q.dir : 0, x = nx ? q.c : q.u, z = nz ? q.c : q.u, h = Math.min(WNICHE.sp, westToday(x - nx * 0.2, z - nz * 0.2) - 0.12) - WNICHE.sill; return h < 0.12 ? null : [new Matrix4().set(nz, 0, nx, x, 0, h, 0, WNICHE.sill, -nx, 0, nz, z, 0, 0, 0, 1), 0.8 + ((x * 7.3 + z * 3.1) % 1 + 1) % 1 * 0.3]; }).filter(Boolean), g = shell(WNICHE.w, 0.3, 0, 1, 0.001), c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.92, c.getX(i) * 0.8, c.getX(i) * 0.66);
  const m = new Mesh(spread(g, L), mat); m.receiveShadow = true; m.name = 'west-niche-backs'; m.userData.noCollide = true; return m;
}
export function build(ctx = {}) {
  const G = new Group(), M = new Matrix4(), mat = ctx.plaster || new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }); G.name = 'palace-niche-shells'; if (ctx.era !== 'complete') { G.add(ruined(mat)); return G; }
  for (const [list, g] of [[hallNiches(), shell(NICHE.w, NICHE.d - 0.015, NICHE.sill, NICHE.spring, NICHE.rise)], [westNiches(), shell(WNICHE.w, WNICHE.d - 0.015, WNICHE.sill, WNICHE.sp, WNICHE.rise)]]) {
    const im = new Mesh(spread(g, list.map((q) => { const nx = q.axis === 'z' ? -q.dir : 0, nz = q.axis === 'x' ? -q.dir : 0; return [new Matrix4().set(nz, 0, nx, nx ? q.c : q.u, 0, 1, 0, 0, -nx, 0, nz, nz ? q.c : q.u, 0, 0, 0, 1), 1]; })), mat); im.receiveShadow = true; im.name = 'palace-niche-shell'; im.userData.noCollide = true; G.add(im);
  }
  const lit = westNiches().slice(0, 21).filter((q, i) => i % 2 === 0), fl = new MeshBasicMaterial({ color: 0 }), c = document.createElement('canvas'); c.width = c.height = 64; const h = c.getContext('2d'), rg = h.createRadialGradient(32, 36, 1, 32, 32, 32); rg.addColorStop(0, 'rgba(255,190,100,1)'); rg.addColorStop(0.35, 'rgba(230,120,40,.45)'); rg.addColorStop(1, 'rgba(120,40,10,0)'); h.fillStyle = rg; h.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; const gm = new MeshBasicMaterial({ map: t, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0, side: 2 }), all = [], add = (g, m, y, out) => { const im = new InstancedMesh(g, m, lit.length); lit.forEach((q, i) => { const nx = q.axis === 'z' ? -q.dir : 0, nz = q.axis === 'x' ? -q.dir : 0; im.setMatrixAt(i, M.set(nz, 0, nx, (nx ? q.c : q.u) + nx * out, 0, 1, 0, y, -nx, 0, nz, (nz ? q.c : q.u) + nz * out, 0, 0, 0, 1)); }); im.visible = false; im.userData.noCollide = true; im.name = 'west-hall-lamps'; G.add(im); all.push(im); };
  add(new SphereGeometry(0.035, 6, 6), fl, WNICHE.sill + 0.1, -0.15); add(new PlaneGeometry(5, 5.4), gm, WNICHE.sill + 1.2, 0.03); add(new PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), gm, 0.03, 0.9);
  G.userData.applyColors = (col, night) => { for (const m of all) m.visible = night > 0.05; fl.color.setRGB(2.2 * night, 1.3 * night, 0.5 * night); gm.opacity = 0.45 * night; };
  return G;
}
