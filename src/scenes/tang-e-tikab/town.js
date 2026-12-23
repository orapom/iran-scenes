// The town below the gorge, seen over the grove: flat-roofed low houses along the mapped streets, a telecom mast, street trees; no
// detail, it is never nearer than about 200 m.
import { Group, InstancedMesh, BoxGeometry, IcosahedronGeometry, MeshLambertMaterial, Matrix4, Quaternion, Vector3, Color, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { HOUSES as ALL, STREETS } from './town-data.js';
import { dem, baseHeight } from './field.js';
import { inZone, acrossN } from './north-field.js';
import { WORKS } from './works.js';
import { ZONE as SALMAN } from './salman-plan.js';
import { near2 } from './field.js';
import { FAR } from './far-dem.js';
import { patch, shared } from './light.js';
import { pieces, flocks, bearing } from './sectors.js';
import { Kit, plain } from './kit.js';
export const meta = {
  id: 'tang-e-tikab/town', name: { fa: 'شهر کازرون از دهانهٔ تنگ', en: 'Kazerun from the mouth of the gorge' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 4500, d: 4400, h: 60 }, sources: ['places/tang-e-tikab/SOURCES.md (OpenStreetMap)'], budget: { tris: 60000 },
};
let F = null; const farY = (x, z) => { F ||= atob(FAR.b64); const r = Math.hypot(x, z), b = ((Math.atan2(x, -z) / Math.PI / 2 + 1) % 1) * FAR.nb, i = Math.min(FAR.nr - 2, Math.max(0, Math.log(r / FAR.r0) / Math.log(FAR.r1 / FAR.r0) * (FAR.nr - 1))), at = (B, I) => { const k = ((B % FAR.nb) * FAR.nr + I) * 2, v = F.charCodeAt(k) | (F.charCodeAt(k + 1) << 8); return (v > 32767 ? v - 65536 : v) / 10; }, B = Math.floor(b), I = Math.floor(i), u = b - B, v = i - I; return (at(B, I) * (1 - u) + at(B + 1, I) * u) * (1 - v) + (at(B, I + 1) * (1 - u) + at(B + 1, I + 1) * u) * v - r * r / 14.6e6; };
export const townY = (x, z) => (x > -600 && x < 800 && z > -660 && z < 500 ? dem(x, z) : farY(x, z));
// where car park, boulevard and square are built for themselves (car-park.js): no invented house and no second road

const own = (x, z) => inZone(x, z) || inZone(x + 9, z - 7) || x > -262 && x < -40 && z > -60 && z < 231 || z > 200 && near2(SALMAN, x, z, 4);
// beside the street before Salman Park (abshar-street.js): no mapped strip over it, no invented house in it
import { STREET } from './abshar-street.js';
const street = (x, z, m = 0) => x < -150 && z > 205 && z < 335 && near2(STREET, x, z, m);
export function build(ctx) {
  const HOUSES = ALL.filter((h) => !own(h[0], h[1]) && !(h[0] > -200 && h[0] < -120 && h[1] > 200 && h[1] < 260) && !street(h[0], h[1], 9) && !(h[0] > -292 && h[0] < -196 && h[1] > 158 && h[1] < 240));
  // the quarters south-west of the promenade: low houses close on both sides of the mapped streets, as the satellite picture shows them thick there; which house is which is inference
  { const q = ctx.rng(88), at = HOUSES.map((h) => [h[0], h[1], Math.max(h[2], h[3]) * 0.6]), free = (x, z, m) => !at.some((h) => Math.hypot(h[0] - x, h[1] - z) < h[2] + m); for (const h of WORKS) for (const e of [-0.35, 0, 0.35]) at.push([h[0] + Math.sin(-0.72) * h[3] * e, h[1] + Math.cos(-0.72) * h[3] * e, h[2] * 0.6]);
    for (const s of STREETS) for (let i = 3; i < s.length - 1; i += 2) { const dx = s[i] - s[i - 2], dz = s[i + 1] - s[i - 1], l = Math.hypot(dx, dz) || 1; for (let c = 6; c < l - 4; c += 12) for (const e of [-1, 1]) { const o = s[0] / 2 + 8.5, x = s[i - 2] + dx / l * c - dz / l * o * e, z = s[i - 1] + dz / l * c + dx / l * o * e; if (x < -760 || x > -262 || z < -260 || z > 330 || own(x, z) || acrossN(x, z) > -44 || !free(x, z, 5.5)) continue; const w = 9 + q() * 3; HOUSES.push([x, z, w, 9 + q() * 4, -Math.atan2(dz, dx) * 180 / Math.PI, q() < 0.6 ? 1 : 2]); at.push([x, z, 6]); } } }
  shared(ctx); const g = new Group(), r = ctx.rng(4), M = new Matrix4(), Q = new Quaternion(), Y = new Vector3(0, 1, 0), P = new Vector3(), S = new Vector3(), C = new Color(), tone = ['#e3dac8', '#ece5d8', '#d9ccb4', '#e6ddcd', '#f1ede4', '#d2c2a6', '#dfd5c2'];
  const mat = patch(new MeshLambertMaterial({ color: 0xffffff }), { key: 'town', vHead: 'varying vec3 vL; varying vec3 vN; varying float vId; varying vec3 vSz;', vert: 'vL = position; vN = normal; vId = fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.093); vSz = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));', head: 'varying vec3 vL; varying vec3 vN; varying float vId; varying vec3 vSz; float gW, gL;',
    color: '{ gW = 0.0; if (abs(vN.y) < 0.5) { vec2 q = vec2((abs(vN.x) > 0.5 ? vL.z * vSz.z : vL.x * vSz.x), (vL.y + 0.5) * vSz.y); vec2 c = floor(q / vec2(2.9, 3.1)), f = fract(q / vec2(2.9, 3.1)); float id = fract(sin(dot(c, vec2(12.98, 78.23)) + vId * 91.7) * 43758.5); gW = step(0.25, f.x) * step(f.x, 0.72) * step(0.3, f.y) * step(f.y, 0.78) * step(0.3, id); gL = step(0.72, id); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.08, 0.09), gW * 0.85); } else diffuseColor.rgb *= 0.86; }',
    light: 'totalEmissiveRadiance += vec3(1.0, 0.74, 0.42) * gW * gL * uLampOn * 0.75;' });
  const box = new BoxGeometry(1, 1, 1), h = new InstancedMesh(box, mat, HOUSES.length); HOUSES.forEach(([x, z, w, d, t, n], i) => { const H = n * 3.1 + 0.9, y = own(x, z) ? baseHeight(x, z) : townY(x, z); M.compose(P.set(x, y + H / 2 - 1.2, z), Q.setFromAxisAngle(Y, t * Math.PI / 180), S.set(w, H + 1, d)); h.setMatrixAt(i, M); h.setColorAt(i, C.set(tone[Math.floor(r() * tone.length)]).multiplyScalar(0.85 + r() * 0.3)); }); h.renderOrder = 0.8; g.add(...flocks(h, bearing(16)));
  // street trees and courtyard trees
  const n = 900, tr = new InstancedMesh(new IcosahedronGeometry(1, 1), patch(new MeshLambertMaterial({ color: 0xffffff }), { key: 'plain' }), n); for (let i = 0; i < n; i++) { const q = HOUSES[Math.floor(r() * HOUSES.length)], x = q[0] + (r() - 0.5) * 26, z = q[1] + (r() - 0.5) * 26, s = own(x, z) ? 0.001 : 1.6 + r() * 2.4; M.compose(P.set(x, townY(x, z) + s * 0.8, z), Q.setFromAxisAngle(Y, r() * 6), S.set(s, s * (0.9 + r() * 0.6), s)); tr.setMatrixAt(i, M); tr.setColorAt(i, C.setRGB(0.09 + r() * 0.06, 0.13 + r() * 0.08, 0.045)); } tr.renderOrder = 0.8; { const low = new IcosahedronGeometry(1, 0); low.setAttribute('normal', low.attributes.position.clone()); for (const f of flocks(tr, (x, z) => bearing(16)(x, z) + (Math.hypot(x, z) > 520 ? 'far' : ''))) { if (Math.hypot(...['x', 'z'].map((k) => f.boundingSphere.center[k])) > 520) f.geometry = low; g.add(f); } }   // half a kilometre off a crown is a few pixels
  // asphalt
  const p = [], I = []; for (const s of STREETS) { const w = s[0] / 2; for (let i = 3; i < s.length - 1; i += 2) { const a = [s[i - 2], s[i - 1]], b = [s[i], s[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = Math.ceil(l / 15), nx = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w; for (let k = 0; k < m; k++) { { const X = a[0] + (b[0] - a[0]) * (k + 0.5) / m, Z = a[1] + (b[1] - a[1]) * (k + 0.5) / m; if (own(X, Z) || street(X, Z)) continue; } const f = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A = f(k / m), B = f((k + 1) / m), o = p.length / 3; for (const q of [A, B]) { const y = townY(q[0], q[1]) + 0.35; p.push(q[0] - nx, y, q[1] - nz, q[0] + nx, y, q[1] + nz); } I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } } }
  const sg = new BufferGeometry(); sg.setAttribute('position', new Float32BufferAttribute(p, 3)); sg.setAttribute('normal', new Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); sg.setIndex(I); const sm = new Mesh(sg, patch(new MeshLambertMaterial({ color: 0x5b5a57, side: 2 }), { key: 'plain' })); g.add(...pieces(sm, bearing(8))); for (const o of g.children) o.renderOrder = 0.8;
  // the telecom mast that stands to the left of the light mast in the photos
  { const k = new Kit(), x = -560, z = 470, y = townY(x, z); k.at(x, y, z).color('#b8b4ae'); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.tube([[a * 1.6, 0, b * 1.6, 0.16], [a * 0.5, 44, b * 0.5, 0.12]], 4); for (let i = 0; i < 22; i++) { const t = i / 22, q = 1.6 - 1.1 * t, y0 = t * 44, y1 = y0 + 2; k.tube([[-q, y0, -q, 0.07], [q, y1, -q, 0.07]], 3); k.tube([[q, y0, q, 0.07], [-q, y1, q, 0.07]], 3); k.tube([[-q, y0, q, 0.07], [-q, y1, -q, 0.07]], 3); } for (let i = 0; i < 6; i++) k.box(Math.cos(i) * 1.3, 40 - (i % 2) * 3, Math.sin(i) * 1.3, 0.5, 2.2, 0.5); const m = k.mesh(plain(ctx), 'telecom'); m.castShadow = false; g.add(m); }
  return g;
}
