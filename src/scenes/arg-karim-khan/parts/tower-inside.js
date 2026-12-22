// The corner towers inside: a round room of 5 m on each of three storeys and the winding stair between them, up to the lookout on
// top. The rooms' width and the short ways in are from the plans; the storeys and the winding stair from the encyclopaedia article
// (tower-layout.js). Their finish is undocumented, so walls and floors are plain, with a bare bulb as in the hashti.
// Each tower gives one floor mesh per storey (its floor and the stair that leaves it) and one wall mesh per storey: explore mode walks
// on them level by level. Ceilings and treads' undersides are apart: in the leaning tower they overhang the storey below.
import { BufferGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';
import { limePlaster } from '../materials/lime-plaster.js';
import { masonry } from '../materials/masonry.js';
import { nightGlow } from '../materials/night-glow.js';
import { merge } from './window-kit.js';
import { TOWERS, CENTRE, CLOSET, PASS, ROOM, TOP, WELL, storeys, wayAngle } from '../tower-layout.js';

export const meta = {
  id: 'arg-karim-khan/tower-inside', name: { fa: 'درون برج‌ها', en: 'Inside the towers' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 5, d: 5, h: 12 },
  sources: ['inventory #6: conservation study Figure 4 and the 1:500 plan (round room, way in)', 'encyclopaedia article on the citadel (three storeys, winding stair)'], budget: { tris: 24000 },
};
const TAU = Math.PI * 2;

export function build(ctx, all = false) {
  const root = new Group(); root.name = 'Tower interiors'; const floors = {}, solids = {}, lamps = [];
  const plain = nightGlow(Object.assign(limePlaster(), { side: 2 }), { wash: .3 }), paving = nightGlow(new MeshStandardMaterial({ ...masonry('paving'), roughness: 1 }), { wash: .24 });
  plain.color.setRGB(.74, .68, .57); paving.color.setRGB(.56, .47, .36);   // windowless: lit by the bulb alone
  for (const [k, t] of Object.entries(all ? TOWERS : { nw: TOWERS.nw })) {
    const { z, flights } = storeys(t), lean = t.lean * Math.PI / 180, cx = all ? t.x * CENTRE[0] : 0, cz = all ? -t.y * CENTRE[1] : 0, w = wayAngle(t);
    const M = new Matrix4().makeRotationZ(-lean).setPosition(cx, 0, cz), flat = new Matrix4().setPosition(cx, 0, cz);
    // points by plan angle (x north, y west), radius and height; browser z is minus the plan's y
    const P = (a, r, y) => [r * Math.cos(a), y, -r * Math.sin(a)];
    // an upright face without its own coordinates is measured along its foot and up
    const upright = (a, b, c, d) => { const at = [a, b, c, d], n = new Vector3(...b).sub(new Vector3(...a)).cross(new Vector3(...d).sub(new Vector3(...a))).normalize(); if (Math.abs(n.y) > .5) return null;
      const L = Math.hypot(n.x, n.z) || 1; return at.map(([x, y, z]) => [(x * n.z - z * n.x) / L / 4, y / 4]); };
    const bag = () => { const pos = [], uv = [], B = { quad(a, b, c, d, q = upright(a, b, c, d)) { for (const [p, i] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { pos.push(...p); uv.push(...(q ? q[i] : [p[0] / 4, p[2] / 4])); } }, geo(m) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g.applyMatrix4(m); } }; return B; };
    const up = (B, a0, a1, r0, r1, y, n) => { for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; B.quad(P(p, r0, y), P(p, r1, y), P(q, r1, y), P(q, r0, y)); } };
    // a curved wall face between two angles, `r` from the axis, turned in or out
    const face = (B, a0, a1, r, y0, y1, inward, n = 12) => { for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, c = [P(p, r, y0), P(q, r, y0), P(q, r, y1), P(p, r, y1)], uv = [[p, y0], [q, y0], [q, y1], [p, y1]].map(([a, y]) => [a * r / 4, y / 4]); if (inward) B.quad(c[1], c[0], c[3], c[2], [uv[1], uv[0], uv[3], uv[2]]); else B.quad(...c, uv); } };
    const over = bag(), W = [0, 1, 2].map(bag), gap = Math.asin(PASS.half / ROOM) + .004;
    // the round wall, open at the way in
    for (let i = 0; i < 3; i++) { const y1 = i === 2 ? TOP - .2 : z[i + 1], rows = [...(i ? [] : [t.z - .3, t.z, t.z + PASS.h / 2]), ...[0, 1, 2, 3].map((q) => (i ? z[i] : t.z + PASS.h) + q * (y1 - (i ? z[i] : t.z + PASS.h)) / 4), y1];
      for (let q = 1; q < rows.length; q++) { if (i || rows[q] > t.z + PASS.h + .01) face(W[i], w - gap, w + gap, ROOM, rows[q - 1], rows[q], true, 4); face(W[i], w + gap, w + TAU - gap, ROOM, rows[q - 1], rows[q], true, 60); } }
    const F = [0, 1, 2].map(bag), rim = bag();   // the lookout's curb is no floor: it stands over the third storey
    for (let i = 0; i < 3; i++) {
      const f = flights[i], walls = W[i], up1 = W[i + 1], before = flights[i - 1];
      // the floor: whole on the ground, with the hatch of the flight below on the others
      if (!i) up(F[0], 0, TAU, 0, ROOM + .06, z[0], 64);
      else { up(F[i], 0, TAU, 0, WELL, z[i], 48); up(F[i], before.to, before.from + TAU, WELL, ROOM + .03, z[i], 40); }
      // the vaultless ceiling over this storey: the underside of the next floor, 28 cm thick, and the hatch's edges
      const y = z[i + 1] - .28; up(over, 0, TAU, 0, WELL, y, 48); up(over, f.to, f.from + TAU, WELL, ROOM, y, 40); face(over, f.from, f.to, WELL, y, z[i + 1], true, 18);
      for (const a of [f.from, f.to]) over.quad(P(a, WELL, y), P(a, ROOM, y), P(a, ROOM, z[i + 1]), P(a, WELL, z[i + 1]));
      // the flight: solid treads winding along the wall
      for (let s = 0; s < f.n; s++) {
        const a = f.from + s * f.step, b = a + f.step, h = z[i] + (s + 1) * f.r, lo = Math.max(z[i], h - .52);
        up(F[i], a, b, WELL, ROOM, h, 2); F[i].quad(P(a, WELL, h - f.r), P(a, ROOM, h - f.r), P(a, ROOM, h), P(a, WELL, h), [[0, 0], [.27, 0], [.27, .07], [0, .07]]);
        face(walls, a, b, WELL, lo, h, true, 2); up(over, a, b, WELL, ROOM, lo, 2); if (s === f.n - 1) over.quad(P(b, WELL, lo), P(b, ROOM, lo), P(b, ROOM, h), P(b, WELL, h));
      }
      // a low wall round the hatch, open where the stair arrives; lower on the lookout, where nothing of it is seen from outside
      const top = z[i + 1] + (i === 2 ? .55 : .9), e = f.to - f.step * 1.2;
      const curb = i === 2 ? rim : up1, cap = i === 2 ? rim : F[i + 1]; face(curb, f.from - .05, e, WELL, z[i + 1], top, true, 16); face(curb, f.from - .05, e, WELL - .1, z[i + 1], top, false, 16); up(cap, f.from - .05, e, WELL - .1, WELL, top, 16);
      curb.quad(P(e, WELL - .1, z[i + 1]), P(e, WELL, z[i + 1]), P(e, WELL, top), P(e, WELL - .1, top));
      for (const a of [f.from - .05, f.from]) curb.quad(P(a, WELL, z[i + 1]), P(a, ROOM, z[i + 1]), P(a, ROOM, top), P(a, WELL, top)); up(cap, f.from - .05, f.from, WELL, ROOM, top, 1);
      // the bulb, on a cord from the middle of the ceiling
      lamps.push(new SphereGeometry(.055, 10, 8).scale(1, 1.5, 1).translate(0, y - .75, 0).applyMatrix4(M)); for (let s = 0; s < 4; s++) { const a = s * TAU / 4, b = a + TAU / 4; over.quad(P(a, .008, y - .68), P(b, .008, y - .68), P(b, .008, y), P(a, .008, y)); }
    }
    // the floor of the way in, level with the hall or court it starts from
    const way = bag(), dir = new Vector3(Math.cos(w), 0, -Math.sin(w)), nrm = new Vector3(-dir.z, 0, dir.x), at = (d, s) => [dir.x * d + nrm.x * s, t.z + .004, dir.z * d + nrm.z * s], L = Math.hypot(...t.aim) + .55, H = PASS.half + .02;
    way.quad(at(ROOM - .15, -H), at(ROOM - .15, H), at(L, H), at(L, -H));
    if (k === 'nw') { const [a0, a1] = CLOSET.a, [c0, c1] = CLOSET.c, [d0, d1] = CLOSET.door, q = (a, c) => [-t.x * a, t.z + .002, t.y * c]; way.quad(q(a0, c0), q(a1, c0), q(a1, c1), q(a0, c1)); way.quad(q(d0, c1 - .1), q(d1, c1 - .1), q(d1, 4.5), q(d0, 4.5)); }
    const add = (g, mat, name) => { const m = new Mesh(g, mat); m.name = name; m.receiveShadow = true; root.add(m); return m; };
    paving.side = 2;
    floors[k] = F.map((B, i) => add(i ? B.geo(M) : merge([B.geo(M), way.geo(flat)]), paving, `tower ${k} floor ${i + 1}`)); solids[k] = [...W.map((B, i) => add(B.geo(M), plain, `tower ${k} walls ${i + 1}`)), add(rim.geo(M), paving, `tower ${k} curb`)]; add(over.geo(M), plain, `tower ${k} ceilings`).userData.noCollide = true;
  }
  const glass = new MeshStandardMaterial({ color: 0xf2efe6, roughness: .2, emissive: 0xffd9a0, emissiveIntensity: 2 }), bulbs = new Mesh(merge(lamps.map((g) => g.toNonIndexed())), glass); bulbs.userData.noCollide = true; root.add(bulbs);
  root.userData.floors = floors; root.userData.solids = solids;
  root.userData.applyColors = (col, n) => { plain.userData.setNight(n); paving.userData.setNight(n); };
  return root;
}
// where one stands on a storey (0-2) or on top (3): clear of the stair, facing the flight up
export function stand(k, i) {
  const t = TOWERS[k], { flights } = storeys(t), a = i < 3 ? (i ? flights[i - 1].to + .31 : wayAngle(t)) : flights[2].to + .9, r = i < 3 ? 1.5 : 3.6;
  return [t.x * CENTRE[0] + r * Math.cos(a) + (t.lean ? Math.sin(t.lean * Math.PI / 180) * [1, 5, 9, 13][i] : 0), -(t.y * CENTRE[1] + r * Math.sin(a))];
}
