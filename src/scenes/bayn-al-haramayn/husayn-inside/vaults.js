// The mirror vaults over the riwaqs and the hall (hi11, hi13, hi14, hi22, hi24): square bays, two crossing pointed vaults with a small dome where they meet, ribs
// edged in blue, a round of coloured glass buds at the crown, small round lamps set flush in the glass. One bay, instanced.
import { BufferGeometry, CircleGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, Object3D } from 'three';
import { archAt } from '../../../lib/shrine/arch.js';
import { flower, sheet } from '../front-tiles.js';
import { archP, join, plate, sweep } from './geo.js';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { glossy } from './light.js';
import { ROOMS, Y } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/inside-vaults', name: { fa: 'طاق‌های آینه‌کاری', en: 'Mirror vaults' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 35, d: 40, h: 3.1 }, sources: ['refs hi11, hi13, hi14, hi22, hi24, hi70'], budget: { tris: 60000 } };

// height of the pointed vault at t = -0.5 .. 0.5 across a bay
export function rise(t, spring = Y.spring, crown = Y.crown, hw = 2.5) { let a = spring, b = crown; const x = Math.abs(t) * 2 * hw; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (archAt(hw, spring, crown, m, 1.9) > x) a = m; else b = m; } return a; }
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), N = 16, P = [], U = [], I = [], bays = [], lun = []; g.name = 'sanct-vaults';
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const a = i / N - 0.5, b = j / N - 0.5, d = Math.hypot(a, b) / 0.34; let h = Math.max(rise(a), rise(b)); if (d < 1) h = Math.max(h, Y.crown - 0.12 + (Y.top - Y.crown + 0.12) * Math.sqrt(1 - d * d)); P.push(a, h, b); U.push(a, b); if (i && j) { const q = i * (N + 1) + j; I.push(q, q - N - 1, q - 1, q - 1, q - N - 1, q - N - 2); } }
  const unit = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); unit.setAttribute('uv', new Float32BufferAttribute(U, 2)); unit.setIndex(I); unit.computeVertexNormals();
  const cover = (r, nu, nv) => { const w = (r.u1 - r.u0) / nu, d = (r.v1 - r.v0) / nv; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { bays.push([r.u0 + (i + 0.5) * w, r.v0 + (j + 0.5) * d, w, d]); } for (let i = 0; i < nu; i++) { const u = r.u0 + (i + 0.5) * w; lun.push([u, r.v0, 0, w], [u, r.v1, Math.PI, w]); } for (let j = 0; j < nv; j++) { const v = r.v0 + (j + 0.5) * d; lun.push([r.u0, v, Math.PI / 2, d], [r.u1, v, -Math.PI / 2, d]); } };
  cover(ROOMS.south, 7, 1); cover(ROOMS.west, 1, 7); cover(ROOMS.east, 1, 7); cover(ROOMS.north, 5, 1); cover(ROOMS.hall, 4, 3); yield;
  const put = (q, m, list, set) => { const e = new InstancedMesh(q, m, list.length); list.forEach((b, i) => { o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); set(b); o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); g.add(e); };
  put(unit, M.mirrorBlue, bays, ([u, v, w, d]) => { o.position.set(u, 0, v); o.scale.set(w, 1, d); });
  // where a riwaq meets another its end stays open: no lunette there
  const open = (u, v) => (Math.abs(v - 6.8) < 0.01 && (u < -11.1 || u > 13.3)) || (Math.abs(u + 11.1) < 0.01 && v < -23.3) || (Math.abs(u - 13.3) < 0.01 && v < -23.3); const pts = Array.from({ length: 17 }, (_, i) => [0.5 - i / 16, rise(0.5 - i / 16)]), L = lun.filter(([u, v]) => !open(u, v)); put(plate([[-0.5, Y.spring - 0.01], [0.5, Y.spring - 0.01], ...pts]), M.mirror, L, ([u, v, ry, w]) => { o.position.set(u, 0, v); o.rotation.y = ry; o.scale.set(w, 1, 1); });
  // ribs on the four edges of a bay
  const line = pts.map(([a, h]) => [a, h - 0.01]), low = pts.map(([a, h]) => [a * 0.95, h - 0.13]), rib = join([[line, low]].flatMap(([e, q]) => [plate([...e, ...[...q].reverse()], [], 0.045), sweep(q, 0.045, -0.045), plate([...e, ...[...q].reverse()], [], -0.045)])); const R = bays.flatMap(([u, v, w, d]) => [[u, v - d / 2, 0, w], [u, v + d / 2, 0, w], [u - w / 2, v, Math.PI / 2, d], [u + w / 2, v, Math.PI / 2, d]]); put(rib, M.mirrorPlain, R, ([u, v, ry, w]) => { o.position.set(u, 0, v); o.rotation.y = ry; o.scale.set(w, 1, 2.2); }); yield;
  // the round of buds at the crown, and the lamps
  const t = new CanvasTexture(sheet(512, 512, (x) => { x.clearRect(0, 0, 512, 512); x.lineWidth = 7; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, c = Math.cos(a), s = Math.sin(a); x.strokeStyle = i % 2 ? '#22369a' : '#8a94a4'; x.beginPath(); x.ellipse(256 + c * 180, 256 + s * 180, 56, 20, a, 0, 7); x.stroke(); x.fillStyle = ['#a83a2c', '#2f8a4a', '#d9a63c'][i % 3]; x.beginPath(); x.arc(256 + c * 236, 256 + s * 236, 10, 0, 7); x.fill(); } x.strokeStyle = '#22369a'; x.beginPath(); x.arc(256, 256, 118, 0, 7); x.stroke(); flower(x, 256, 256, 100, '#d8dde4', '#c9a24c', 12); })); t.colorSpace = SRGBColorSpace;
  put(new CircleGeometry(0.95, 32).rotateX(Math.PI / 2), glossy(ctx, { map: t, alphaTest: 0.5, env: 0.8, roughness: 0.2 }), bays, ([u, v]) => { o.position.set(u, Y.top - 0.17, v); });
  const lamps = bays.flatMap(([u, v, w, d], k) => [[0.3, 0.12], [-0.12, 0.3], [-0.3, -0.12], [0.12, -0.3]].map(([a, b]) => [u + a * w, v + b * d, Math.max(rise(a), rise(b)) - 0.03, k])); put(new CircleGeometry(0.11, 14).rotateX(Math.PI / 2), M.halo, lamps, ([u, v, y]) => { o.position.set(u, y, v); });
  void Mesh; void archP; g.traverse((q) => { q.userData.noCollide = true; }); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
