// The two ends of the Mas'a: the round wells over Safa and Marwa, open from the ground floor up to the dome, each floor's
// edge a ring of mouldings (a plain gilt band where the building carries a Quran verse, a frieze of pink panels) with a
// white marble parapet of star panels; big round columns about them; ceilings of rings and spokes; the domes from inside
// (masa-14, 17, 19, 20, 21, 22). build(env, floor): one floor's part of both ends.
import { Group, LatheGeometry, Vector2, CylinderGeometry } from 'three';
import { SAFA, MARWA, FLOORS, RING } from './survey.js';
import { merge, box, repeat, mesh, flat, circle } from './geo.js';
import { inRock } from './rock.js';
import { pendant } from './lamps.js';

export const meta = {
  id: 'masjid-al-haram/masa-ends', name: { fa: 'چشمه‌های گرد زیر گنبد صفا و مروه', en: 'The wells under the domes of Safa and Marwa' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 429, d: 60, h: 40 }, sources: ['places/masjid-al-haram/notes/masa.md#wells'], budget: { tris: 60000 },
};
const SAFA_END = [[0, 0], ...RING.filter(([s]) => s < 0).slice(0, 4).reverse(), ...RING.filter(([s, t]) => s < 0 && t > 0).reverse(), [0, 44.9]];
const MARWA_END = [[306, -1.7], [339.4, -1.7], [339.4, -14.9], [373.7, -15], [373.7, -6], [378.7, -6], [378.7, 44.7], [374.1, 44.7], [373.8, 53.1], [341.1, 53.2], [341.1, 42.4], [306, 42.4]];
export const columnsOf = (W) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * Math.PI * 2; return [W.s + Math.cos(a) * W.cols, W.t + Math.sin(a) * W.cols]; });
const lathe = (P, n = 72) => new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), n);

// the ring's face: v is the height in metres over the ring's foot (uv.y rewritten), u the way round
const RINGFACE = (h) => `
  float y = vU.y * ${h.toFixed(3)}, u = vU.x * 50.3, gl = 0.08; c = vec3(0.86, 0.81, 0.69);
  if (y < 0.5) { float k = abs(fract(u * 1.6) - 0.5); c = vec3(0.88, 0.85, 0.77) * (0.72 + 0.28 * smoothstep(0.08, 0.3, k)); }
  else if (y > 0.75 && y < 1.75) { float f = fract(u / 6.28), e = min(f, 1.0 - f) * 6.28; c = vec3(0.78, 0.69, 0.5); if (y > 0.85 && y < 1.65) { c = vec3(0.86, 0.79, 0.62); c = mix(c, vec3(0.62, 0.42, 0.16), max(line(y - 0.95, 0.018), line(y - 1.55, 0.018))); if (e < 0.55) c = mix(c, vec3(0.6, 0.4, 0.15), line(abs(e - 0.28) + abs(y - 1.25) - 0.26, 0.03)); } }
  else if (y > 2.2 && y < 3.2) { float f = fract(u / 2.6) * 2.6; float a = abs(f - 1.3), b = abs(y - 2.7); float d1 = max(b - 0.3, a + b * 0.45 - 0.98), d2 = max(b - 0.3, abs(a - 1.3) + b * 0.45 - 0.2); float d = min(d1, d2); if (d < 0.0) c = vec3(0.72, 0.46, 0.36) * (0.9 + 0.2 * vn(vec2(u, y) * 9.0)); c *= 1.0 - 0.35 * line(d - 0.03, 0.03); }
  else if (y > 3.4 && y < 3.75) { float k = abs(fract(u * 2.4) - 0.5); c *= 0.75 + 0.25 * smoothstep(0.05, 0.25, k); }
  if (y > ${(h - 1.12).toFixed(3)}) { float yy = y - ${(h - 1.12).toFixed(3)}, f = fract(u / 2.8) * 2.8; c = marble(vec2(u, y), vec3(0.72, 0.74, 0.72)); gl = 0.4; if (f > 0.5 && f < 2.3 && yy > 0.25 && yy < 0.85) { vec2 q = vec2((fract((f - 0.5) / 0.6) - 0.5) * 0.6, yy - 0.55); float r = length(q), st = r * (1.0 + 0.16 * cos(atan(q.y, q.x) * 8.0)); c *= 0.8 + 0.2 * smoothstep(0.02, 0.05, abs(st - 0.22)); c *= 1.0 - 0.35 * line(st - 0.12, 0.02); } if (f < 0.24) c *= 1.08; }
  c = lit(c, n, gl) * (0.86 + 0.2 * smoothstep(0.0, 4.0, y));`;
const COLUMN = `float h = hs(), a = atan(n.z, n.x); if (h < 1.0) { c = dark(vec2(a * 1.1, h)); c = lit(c, n, 0.6); } else { c = marble(vec2(a * 1.1 + floor(vL.x), h), vec3(0.75, 0.76, 0.745)); c *= 1.0 - 0.1 * linef(h / 1.9, 0.003); c = lit(c, n, 0.7); }`;
const COLCAP = `float u = abs(n.x) > 0.5 ? fract(vU.x) : fract(vU.x); c = vec3(0.88, 0.84, 0.74); if (abs(n.y) < 0.5 && vU.y > 0.42 && vU.y < 0.9 && abs(u - 0.5) < 0.42) c = vec3(0.7, 0.46, 0.36); if (vU.y < 0.3) c *= 0.8 + 0.2 * step(0.35, fract(u * 12.0)); c = lit(c, n, 0.1);`;

export function build({ I }, F) {
  const G = new Group(); G.name = `masa-ends-${F.id}`;
  const k = FLOORS.indexOf(F), next = FLOORS[k + 1], y = F.ring;
  I.column ||= I.make(COLUMN); I.colcap ||= I.make(COLCAP);
  G.add(mesh(merge([flat(SAFA_END, [circle(SAFA.s, SAFA.t, 8.4)], y + 0.3, true), flat(MARWA_END, [circle(MARWA.s, MARWA.t, 8.4)], y + 0.3, true)]), I.radial, 'end-ceilings'));
  // where the halls' higher ceiling meets the ends' lower one: a face with the rosette panel
  G.add(repeat(merge([box(-0.25, 0.25, y + 0.05, F.ceil + 0.56, 0.6, 43.6)]), I.cream, [[0.4, 0, 0], [305.6, 0, 0]], 'end-fascia'));
  for (const W of [SAFA, MARWA]) {
    const top = next ? next.y + 1.12 : y + 3.8, h = top - y;
    const face = lathe([[W.r + 0.55, 0], [W.r + 0.1, 0.06], [W.r, 0.5], [W.r + 0.12, 0.62], [W.r + 0.05, 1.8], [W.r - 0.05, 2.0], [W.r, 3.3], [W.r - 0.12, 3.75], ...(next ? [[W.r - 0.02, h - 1.12], [W.r - 0.02, h]] : [])]);
    { const p = face.attributes.position, uv = face.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / h); const ix = face.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } face.computeVertexNormals(); }
    face.translate(W.s, y, W.t);
    const m = I['ringface' + F.id] ||= I.make(RINGFACE(h), { side: DOUBLE }); G.add(mesh(face, m, 'ring'));
    if (next) { const cap = lathe([[W.r + 0.22, -1.12], [W.r + 0.22, 0.02], [W.r - 0.06, 0.04], [W.r - 0.06, -0.04]]); cap.translate(W.s, top, W.t); G.add(mesh(cap, I.white, 'ring-parapet')); }
    // columns, with their square capitals
    const at = columnsOf(W).filter(([s, t]) => F.id !== 'g' || !inRock(W.rock, s, t, 0.95));
    const sh = new CylinderGeometry(1.05, 1.05, y - F.y - 1.5, 28, 1, true); sh.translate(0, F.y + (y - F.y - 1.5) / 2, 0);
    const base = new CylinderGeometry(1.13, 1.16, 1.0, 28); base.translate(0, F.y + 0.5, 0);
    const cb = merge([box(-1.25, 1.25, y - 1.5, y + 0.32, -1.25, 1.25)]);
    G.add(repeat(merge([sh, base]), I.column, at.map(([s, t]) => [s, 0, t]), 'columns'), repeat(cb, I.colcap, at.map(([s, t]) => [s, 0, t, -Math.atan2(t - W.t, s - W.s)]), 'column-capitals'));
    // lamps round the well
    const P = pendant(0.5), L = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 10 : 14.2, s = W.s + Math.cos(a) * r, t = W.t + Math.sin(a) * r; if (t > 1 && t < 43 && s > -45 && s < 376 && !(F.id === 'g' && inRock(W.rock, s, t))) L.push([s, y + 0.3, t]); }
    G.add(repeat(P.metal, I.metal, L, 'end-lamp-rods'), repeat(P.bell, I.glow, L, 'end-lamp-bells'));
    if (!next) {
      // the drum with its windows and the dome over it
      const drum = lathe([[W.r, 0], [W.r, 5.4]]); drum.translate(W.s, y + 3.75, W.t);
      const cap = lathe([[W.r, 0], [W.r * 0.93, 0.75], [W.r * 0.72, 1.6], [W.r * 0.42, 2.15], [0.02, 2.4]], 48); cap.translate(W.s, y + 9.1, W.t);
      I.drum ||= I.make(`float f = fract(vU.x * 16.0), x = abs(f - 0.5); c = vec3(0.86, 0.81, 0.7); float w = step(x, 0.3) * step(0.2, vU.y) * step(vU.y, 0.86) * step(0.05, abs(x - 0.02)); c = lit(c, n, 0.05); if (w > 0.5) { float g = max(linef(x * 14.0, 0.05), linef(vU.y * 12.0, 0.05)); c = mix(vec3(0.1, 0.11, 0.14), vec3(1.15, 1.2, 1.25), day()) * (1.0 - 0.7 * g); }`, { side: DOUBLE });
      I.dome ||= I.make(`float r = abs(fract(vU.x * 24.0) - 0.5); c = mix(vec3(0.9, 0.86, 0.75), vec3(0.62, 0.42, 0.28), smoothstep(0.44, 0.47, r)); if (vU.y < 0.16) c = mix(vec3(0.7, 0.45, 0.35), c, step(0.3, r)); if (vU.y > 0.86) c = vec3(0.75, 0.52, 0.26); c = lit(c, n, 0.05) * 1.15;`, { side: DOUBLE });
      G.add(mesh(drum, I.drum, 'drum'), mesh(cap, I.dome, 'dome'));
    }
  }
  return G;
}
const DOUBLE = 2;   // three's DoubleSide
