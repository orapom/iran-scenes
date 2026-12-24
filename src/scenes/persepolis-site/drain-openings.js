// What of the drains is seen from above: the openings over them, a rough slab with a square hole beside a second with two holes for lifting (newsletter 6, p. 11), today under a grate of flat bars; and the open channel by the Gate of All Nations,
// 85 m long with two short branches, 30 to 100 cm deep, its sides stone and rock (the survey of 2020, p. 42). As built the slabs lie whole, most with their holes open; the channel is lined, and bridged where the way from the gate crosses it.
import { BoxGeometry, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup, topH } from './frame.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { taPlain } from './tachara-ground.js';
import { WEST } from './edge-light.js';
import { put } from './mudworks.js';
import { VENTS, CHANNEL } from './drain-plan.js';

export const CW = 0.36;   // half the channel's breadth
export const channelQuads = () => CHANNEL.flatMap((L) => L.slice(1).map((q, i) => { const [a, b] = L[i], [c, d] = q, l = Math.hypot(c - a, d - b), tx = (c - a) / l, tz = (d - b) / l, k = CW + 0.06, e = 0.05; return [[a - tx * e - tz * -k, b - tz * e + tx * -k], [c + tx * e - tz * -k, d + tz * e + tx * -k], [c + tx * e - tz * k, d + tz * e + tx * k], [a - tx * e - tz * k, b - tz * e + tx * k]]; }));
export function drainOpenings(era = 'today') {
  const C = era === 'complete', site = terraceGroup('court-drain-openings'), st = new SB(), ch = new SB(), dark = [], bars = [], r = rnd(33.3);
  for (const [x, z, t, c] of VENTS) { const y = C ? c : t; if (y == null) continue; const h = 0.23, a = 0.62 + 0.12 * r(), b = 0.55 + 0.1 * r(), s = r() < 0.5 ? 1 : -1, top = y + (C ? 0.025 : 0.05), R = (x0, x1, z0, z1, k) => (C ? st.box(x0, x1, y - 0.12, top, z0, z1, { id: k, skip: '-y' }) : st.rock(x0, x1, y - 0.12, top + 0.02, z0, z1, { id: k, fin: 0.9, amp: 0.04, wear: 0.05, step: 0.3, seed: x + z, skip: '-y' })), k = r();
    R(x - a, x + a, z - b, z - h, k); R(x - a, x + a, z + h, z + b, k); R(x - a, x - h, z - h, z + h, k); R(x + h, x + a, z - h, z + h, k);
    for (const q of [-1, 1]) { st.q([x - h, y - 0.12, z + q * h], [x + h, y - 0.12, z + q * h], [x + h, top, z + q * h], [x - h, top, z + q * h], [0, 0, -q], k, 0.8); st.q([x + q * h, y - 0.12, z - h], [x + q * h, y - 0.12, z + h], [x + q * h, top, z + h], [x + q * h, top, z - h], [-q, 0, 0], k, 0.8); }
    dark.push(new BoxGeometry(2 * h, 0.01, 2 * h).translate(x, y + 0.012, z)); { const zz = z + s * (b + 0.42); R(x - a * 0.9, x + a * 0.9, zz - 0.38, zz + 0.38, r()); for (const q of [-0.22, 0.22]) dark.push(new BoxGeometry(0.09, 0.012, 0.13).translate(x + q, top + (C ? 0.004 : 0.024), zz)); }
    if (!C) { for (let i = -3; i <= 3; i++) bars.push(new BoxGeometry(0.014, 0.04, 2 * h + 0.16).translate(x + i * 0.068, top + 0.03, z)); for (const q of [-1, 1]) bars.push(new BoxGeometry(2 * h + 0.16, 0.045, 0.02).translate(x, top + 0.03, z + q * (h + 0.07))); } }
  // the channel: bed, sides, kerb stones; the bridge of slabs as built where the gate's way goes over (tx 33.6 to 41.4)
  const Y = (x, z) => Math.max(0.0, topH(x, z)), depth = (s) => 0.32 + 0.45 * vn(s * 0.07, 3, 1);
  CHANNEL.forEach((L, q) => { let run = 0; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], l = Math.hypot(c - a, d - b), tx = (c - a) / l, tz = (d - b) / l, M = (s, y, e) => [a + tx * s - tz * e, y, b + tz * s + tx * e], y = (s) => Y(a + tx * s, b + tz * s), D = (s) => (q ? 0.4 : depth(run + s)), n = Math.ceil(l / 0.7), wob = (s, e) => (C ? 0 : 0.05 * (vn((run + s) * 1.7, e * 9, 4) - 0.5)); ch.at(M);
      ch.grid((u, t) => { const s = l * u, e = (t - 0.5) * 2 * CW; return [s, y(s) - D(s) + (C ? 0 : 0.05 * (vn((run + s) * 1.1, e * 5, 6) - 0.4)), e]; }, n, 3, [0, 1, 0], 0.4, C ? 0.3 : 1); for (const k of [-1, 1]) ch.grid((u, t) => { const s = l * u; return [s, y(s) - D(s) - 0.03 + (D(s) + 0.06) * t, k * (CW + 0.02 * t + wob(s, k + t))]; }, n, 3, [0, 0, -k], 0.55, C ? 0.2 : 0.9);
      for (let s = 0; s < l - 0.1;) { const w = Math.min(l - s, 0.6 + 0.9 * r()); for (const k of [-1, 1]) if (C || r() < 0.72) { const e0 = Math.min(k * (CW - 0.01), k * (CW + 0.34)), e1 = Math.max(k * (CW - 0.01), k * (CW + 0.34)), m = y(s + w / 2); C ? ch.box(s + 0.004, s + w - 0.004, m - 0.25, m + 0.05, e0, e1, { id: r(), skip: '-y' }) : ch.rock(s + 0.02, s + w - 0.02, m - 0.25, m + 0.02 + 0.07 * r(), e0, e1, { id: r(), fin: 0.9, amp: 0.04, wear: 0.05, step: 0.3, seed: s + i * 7 + k, skip: '-y' }); }
        if (C && q === 0) { const x = a + tx * (s + w / 2); if (x > 33 && x < 42) ch.box(s, s + w - 0.006, y(s) + 0.01, y(s) + 0.075, -CW - 0.3, CW + 0.3, { id: r() }); } s += w; }
      run += l; } });
  put(site, WEST, ch, WEST.stone({ fresh: C, seed: 8.8, tint: [1.0, 0.95, 0.88] }), 'court-drain-channel', { noCollide: true }); put(site, WEST, st, WEST.stone({ fresh: C, seed: 2.7, tint: [1.05, 1.0, 0.92] }), 'court-drain-slabs', { noCollide: true });
  const flat = (L) => mergeGeometries(L.map((g) => g.toNonIndexed())); { const m = new Mesh(flat(dark), new MeshBasicMaterial({ color: 0x0b0907 })); m.name = 'court-drain-holes'; m.userData.noCollide = true; site.add(m); }
  if (!C) { const m = new Mesh(flat(bars), WEST.lit(taPlain(0x4a4843, 0.6))); m.name = 'court-drain-grates'; m.userData.noCollide = true; WEST.hook(m); site.add(m); }
  // for the walk alone: one steps over the channel
  { const b = new SB(); for (const Q of channelQuads()) b.q(...Q.map(([x, z]) => [x, Y(x, z) + 0.03, z]), [0, 1, 0]); const o = new Mesh(b.build(), new MeshBasicMaterial()); o.layers.disableAll(); o.name = 'court-drain-over'; o.userData.noCollide = true; site.add(o); }
  return site;
}
export const meta = {
  id: 'persepolis-site/drain-openings', name: { fa: 'دهانه‌ها و جوی باز آبراهه‌ها', en: 'The drains\' openings and open channel' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 250, d: 300, h: 1 }, sources: ['places/persepolis-site/NOTES.md#the-drains'], budget: { tris: 70000 },
};
export function build(ctx = {}) { return drainOpenings(ctx.era); }
