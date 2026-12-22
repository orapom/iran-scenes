// A crystal chandelier: three gilt rings on a stem with candle lamps, curtains of cut-glass strands swagged between the
// rings and a drop below. Three geometries (metal, lamps, crystal), instanced by the halls; about 2.4 m wide at scale 1.
import { AdditiveBlending, BufferGeometry, CanvasTexture, CatmullRomCurve3, ConeGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, LinearMipmapLinearFilter, Matrix4, MeshStandardMaterial, Points, PointsMaterial, RepeatWrapping, SRGBColorSpace, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mats } from './mats.js';
import { merge } from './geo.js';
import { crystal } from './crystal-chandelier.js';
export const meta = {
  id: 'imam-reza-shrine/chandelier', name: { fa: 'چلچراغ بلور', en: 'Crystal chandelier' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 2.5, d: 2.5, h: 3.4 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#materials'], budget: { tris: 7000 },
};
let GEO = null, MAT = null, HALO = null;
// where the chandeliers hang, for the mirror work: the six nearest the eye light it (aine.js)
const HUNG = []; export const NEAR = { value: Array.from({ length: 10 }, () => new Vector3(0, -999, 0)) };
export function nearLamps(eye) { const q = HUNG.map((p) => [p.distanceToSquared(eye), p]).sort((a, b) => a[0] - b[0]); NEAR.value.forEach((v, i) => (q[i] ? v.copy(q[i][1]) : v.set(0, -999, 0))); }
function halo() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 63); q.addColorStop(0, 'rgba(255,240,205,0.9)'); q.addColorStop(0.18, 'rgba(255,232,190,0.42)'); q.addColorStop(0.5, 'rgba(255,220,170,0.1)'); q.addColorStop(1, 'rgba(255,215,160,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c); }
function strands() { // hanging strings of faceted beads, open between them
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const x = 16 + i * 32, y = 16 + j * 32, s = j === 7 ? 15 : 12; for (const [dx, col] of [[-1, '#ffffff'], [1, '#9fb0c0']]) { g.fillStyle = (i + j) % 3 ? col : dx < 0 ? '#e9dcc0' : '#ffffff'; g.beginPath(); g.moveTo(x, y - s - 3); g.lineTo(x + dx * s * 0.8, y); g.lineTo(x, y + s + 3); g.fill(); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
function geometry() {
  if (GEO) return GEO; const m = [new CylinderGeometry(0.03, 0.03, 2.2, 6).translate(0, 1.3, 0), new SphereGeometry(0.13, 10, 8).translate(0, 1.5, 0), new SphereGeometry(0.1, 10, 8).translate(0, 0.62, 0)], l = [], k = [];
  const net = (pts, n) => { const g = new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), 28), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * n); k.push(g); };
  for (const [r, y, n] of [[1.2, 0, 16], [0.82, 0.55, 12], [0.44, 1.05, 8]]) {
    m.push(new TorusGeometry(r, 0.028, 5, 32).rotateX(Math.PI / 2).translate(0, y, 0));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * (r + 0.07), z = Math.sin(a) * (r + 0.07); m.push(new CylinderGeometry(0.05, 0.02, 0.05, 6).translate(x, y + 0.03, z)); l.push(new CylinderGeometry(0.004, 0.026, 0.17, 5).translate(x, y + 0.14, z)); }
    net([[r * 0.55, y - 0.34], [r * 0.82, y - 0.25], [r * 0.97, y - 0.03]], n * 2); net([[r * 0.98, y], [r * 0.7, y + 0.22], [r * 0.42, y + 0.5]], n);
  }
  for (let i = 0; i < 12; i++) { // glass arms that curve out and up to a cup, a candle and a drop (cei1, cei2)
    const a = i * Math.PI / 6 + 0.13, c = Math.cos(a), s = Math.sin(a), P = [[0.7, 0.12], [1.05, -0.12], [1.42, -0.06], [1.62, 0.26]].map(([r, y]) => new Vector3(c * r, y, s * r)), t = new TubeGeometry(new CatmullRomCurve3(P), 8, 0.014, 5), [x, , z] = [c * 1.62, 0, s * 1.62], cup = new CylinderGeometry(0.075, 0.02, 0.07, 8).translate(x, 0.3, z), drop = new ConeGeometry(0.03, 0.2, 5).rotateX(Math.PI).translate(x, 0.1, z);
    for (const g of [t, cup, drop]) { const u = g.attributes.uv; for (let q = 0; q < u.count; q++) u.setXY(q, 0.115, 0.94); k.push(g); } l.push(new CylinderGeometry(0.004, 0.03, 0.2, 6).translate(x, 0.43, z)); }
  net([[0.05, -0.72], [0.4, -0.55], [0.64, -0.36]], 10); m.push(new SphereGeometry(0.07, 8, 6).translate(0, -0.78, 0));
  return (GEO = [merge(m), merge(l), merge(k)]);
}
export function chandeliers(ctx, at, great) { // at: [x, y, z, scale]; great: the all-glass ones of the Imam Khomeini hall
  const K = mats(ctx), G = new Group(), M = new Matrix4(); G.name = 'chandeliers';
  MAT ||= new MeshStandardMaterial({ map: strands(), alphaTest: 0.35, side: DoubleSide, roughness: 0.15, metalness: 0.1, emissive: '#fff0d2', emissiveIntensity: 1.35 }); MAT.emissiveMap = MAT.map;
  (great ? crystal(K) : geometry().map((g, j) => [g, [K.goldIn, K.lampIn, MAT][j]])).forEach(([g, m]) => { const q = new InstancedMesh(g, m, at.length); at.forEach(([x, y, z, s], i) => q.setMatrixAt(i, M.makeScale(s, s, s).setPosition(x, y, z))); q.computeBoundingSphere(); G.add(q); });
  const P = []; for (const [x, y, z, s] of at) { HUNG.push(new Vector3(x, y + 0.4 * s, z)); P.push(x, y + 0.35 * s, z); }   // the soft light round each one
  HALO ||= new PointsMaterial({ map: halo(), size: 5.2, transparent: true, opacity: 0.62, depthWrite: false, blending: AdditiveBlending, fog: false }); const p = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)), HALO); p.userData.noCollide = true; G.add(p); return G;
}
export function build(ctx) { const G = chandeliers(ctx, [[0, 1, 0, 1]]); G.name = meta.id; return G; }
