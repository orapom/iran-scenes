// One gate block of a shrine's outer wall: the block with its cornice and band, an arch in a tiled frame, piers of one of several kinds, and
// behind the arch a real stalactite half-vault over a window, or an open lit hall. Used for every gate of both shrines. Bands are ornament.
import { BoxGeometry, CylinderGeometry, Group, Mesh, Path, PlaneGeometry, Shape } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { muqarnasHood } from '../../lib/shrine/muqarnas.js';
import { TEXT, gateSign } from './gate-sign.js';
import { frontMaterials } from './front-tiles.js';
import { TOP, awning, nicheHole, pier, shuhada, through } from './shuhada.js';
import { arch, box, curve, fitPlane, hole, join, lowArch, plane, rect, sheet, slab } from './front-geo.js';

export const meta = {
  id: 'bayn-al-haramayn/gate', name: { fa: 'دروازهٔ حرم', en: 'A shrine gate' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 11.8, d: 10, h: 13.9 }, sources: ['plans/husayn-gates.md', 'NOTES.md#front', 'refs ab79, ab86'], budget: { tris: 30000 },
};

const chandelier = (x, y, z, k = 1) => [[0.3, 0.26, 0.07, 0.42], [0.2, 0.16, 0.07, 0.55], [0.1, 0.03, 0.1, 0.67], [0.02, 0.02, 0.4, 0.2]].map(([a, b, h, d]) => new CylinderGeometry(a * k, b * k, h * k, 12).translate(x, y - d * k, z));

// g: the gate as in plan.js; w: its width; O: how far it stands before the wall; M: the shrine's materials
export function gate(g, w, O, M) {
  const P = new Group(), shutParts = new Map(), openParts = new Map(); let parts = new Map(); const always = parts, h = g.h, iw = g.arch[0], top = g.arch[1], side = (w - iw) / 2, dh = g.open === true ? top : g.lintel ?? 3.9, deep = !g.simple, hz = O - (deep ? 7.4 : 1.7);
  const add = (geo, mat) => { if (!parts.has(mat)) parts.set(mat, []); for (const q of Array.isArray(geo) ? geo : [geo]) { if (!mat.vertexColors) q.deleteAttribute('color'); parts.get(mat).push(q.index ? q.toNonIndexed() : q); } };
  const upright = (x, wide, y0, y1, mat, z = O + 0.05) => add(plane(wide, y1 - y0, x, (y0 + y1) / 2, z), mat);
  // the block
  const face = g.face === 'shuhada', q = face && pier(iw, w); add(slab(rect(new Shape(), -w / 2, w / 2, -0.1, h - 0.6), face ? [rect(new Path(), -iw / 2, iw / 2, 0.001, TOP), nicheHole(q.at), nicheHole(-q.at)] : [hole(new Path(), iw, 0, top, g.flat)], O + 0.5, -0.5), M.field); add(slab(rect(new Shape(), -w / 2 + 0.45, w / 2 - 0.45, -0.1, h - 0.6), [hole(new Path(), iw, 0, top, g.flat)], 2.1, -2.6), M.field);      // narrower behind the wall: the rooms beside it stay clear
  add(box(w - 0.2, 0.2, O + 2.8, 0, h - 0.7, O / 2 - 1.3), M.trim);
  for (const s of [-1, 1]) add(box(side, 0.8, 0.1, s * (iw + side) / 2, 0.4, O + 0.04), M.marble);
  add(box(w + 0.05, 0.75, 0.12, 0, h - 1.15, O + 0.02), M.band); for (const s of [-1, 1]) add(box(O + 1, 0.75, 0.12, 0, 0, 0).rotateY(Math.PI / 2).translate(s * (w / 2 + 0.01), h - 1.15, O / 2 - 0.5), M.band);
  for (let k = 0; k < 3; k++) add(box(w + 0.15 + k * 0.22, 0.22, O + 1.3 + k * 0.12, 0, h - 0.58 + k * 0.215, O / 2 - 0.5 + k * 0.05), M.cornice); add(box(w + 0.75, 0.08, O + 1.8, 0, h + 0.06, O / 2 - 0.5), M.trim);
  // the frame round the opening
  const wide = g.open === true ? 1.15 : 0, border = iw / 2 + 0.3 + wide, ft = Math.min(h - 1.65, top + 0.35 + wide);
  if (face) shuhada(add, { iw, top, dh, w, O });
  else if (g.flat) add(slab(rect(new Shape(), -iw / 2 - 0.2, iw / 2 + 0.2, -0.1, top + 0.2), [rect(new Path(), -iw / 2, iw / 2, 0.001, top)], 0.1, O), M.chevron);
  else {
    add(slab(rect(new Shape(), -border - 0.14, border + 0.14, -0.1, ft + 0.14), [rect(new Path(), -border, border, 0.001, ft)], 0.1, O), M.chevron);
    if (wide) { add(slab(arch(new Shape(), iw + 2 * wide, 0, top + wide * 0.8), [arch(new Path(), iw, 0.001, top)], 0.12, O), M.chevron); add(slab(arch(new Shape(), iw + 2 * wide + 0.3, 0, top + wide * 0.8 + 0.17), [arch(new Path(), iw + 2 * wide, 0.001, top + wide * 0.8)], 0.2, O), M.cable); add(slab(arch(new Shape(), iw + wide, 0, top + wide * 0.4), [arch(new Path(), iw + wide * 0.4, 0.001, top + wide * 0.16)], 0.03, O + 0.12), M.strip2); }
    else add(slab(arch(new Shape(), iw + 0.3, 0, top + 0.17), [arch(new Path(), iw, 0.001, top)], 0.1, O), M.cable);
    if (ft - top > 0.3 || wide) for (const s of [-1, 1]) for (const [r, m, z] of [[0.52, M.gold, 0.1], [0.36, M.field, 0.13], [0.16, M.gold, 0.16]]) add(new CylinderGeometry(r, r, 0.04, 12).rotateX(Math.PI / 2).translate(s * (iw / 2 + wide - 0.35), ft - 0.95, O + z - 0.05), m);      // the two rosettes
  }
  // piers
  const px = (w / 2 + border + 0.14) / 2, pw = w / 2 - border - 0.14, y0 = 0.8, y1 = h - 1.6, both = (f) => { f(-1); f(1); };
  if (face) ; else if (g.piers === 'squares') both((s) => { upright(s * px, pw, y0, y1, M.strip2); const n = 8, c = (y1 - y0) / n; for (let i = 0; i < n; i++) { const r = Math.min(pw * 0.36, c * 0.4), y = y0 + (i + 0.5) * c; add(box(r * 2.1, r * 2.1, 0.06, s * px, y, O + 0.06), M.trim); add(plane(r * 1.85, r * 1.85, s * px, y, O + 0.1), i % 2 ? M.turq : M.floral); } });
  else if (g.piers === 'lattice') both((s) => { upright(s * (px - pw / 2 + 0.24), 0.44, y0, y1, M.strip); upright(s * (px + pw / 2 - 0.24), 0.44, y0, y1, M.strip); const n = 4, c = (y1 - y0) / n, nw = Math.min(1.05, pw - 1.2); for (let i = 0; i < n; i++) { const a = y0 + i * c + 0.35, b = a + c * 0.62; add(slab(arch(new Shape(), nw + 0.24, a - 0.12, b + 0.12), [arch(new Path(), nw, a, b)], 0.12, O), M.gold); add(sheet(arch(new Shape(), nw, a, b), [], O + 0.03), M.lattice); add(plane(nw + 0.2, c * 0.2, s * 0, 0, 0).translate(0, b + 0.1 + c * 0.14, O + 0.03), M.floral); for (const q of [M.gold, M.lattice, M.floral]) { const l = parts.get(q); l[l.length - 1].translate(s * px, 0, 0); } } });
  else if (pw > 1.9 && !g.columns) both((s) => { upright(s * (px - pw / 2 + 0.28), 0.5, y0, y1, M.strip); upright(s * (px + pw / 2 - 0.28), 0.5, y0, y1, M.strip); const nw = Math.min(1.05, pw - 1.35); if (nw > 0.5) { const t = Math.min(8.75, y1 - 0.4); add(slab(arch(new Shape(), nw + 0.2, 2.5, t + 0.1), [arch(new Path(), nw, 2.6, t)], 0.14, O).translate(s * px, 0, 0), M.trim); add(sheet(arch(new Shape(), nw, 2.6, t), [], O + 0.02).translate(s * px, 0, 0), M.niche); } });
  else both((s) => upright(s * (w / 2 - 0.32), 0.52, y0, y1, M.strip));
  if (g.columns) both((s) => { add(new CylinderGeometry(0.2, 0.2, 5, 20).translate(s * (iw / 2 - 0.05), 3.3, O + 0.05), M.turq); add(new CylinderGeometry(0.34, 0.2, 0.7, 8).translate(s * (iw / 2 - 0.05), 6.1, O + 0.05), M.floral); });

  if (g.flat) { add(box(iw, 1, 0.3, 0, 4.4, O - 2.4), M.band); add(plane(iw, top - 4.8, 0, (top + 4.8) / 2, O - 2.4), M.floral); }
  else if (g.open !== true && !face) {      // the half-vault, the window under it, an ochre band, a band where the name stands (left plain)
    const D = deep ? 1.35 : 0.9, bz = O - D, zs = curve(iw, top).s, start = Math.max(zs + 0.3, top - iw * 0.37), gt = start + 0.35, gy = dh + 1.62, gw = iw * 0.6;
    add(muqarnasHood({ W: iw + 0.05, D: D - 0.04, zs, zt: top + 0.02, start, tiers: 5, cell: iw / 9, phi: 6, psi: 3 }).translate(0, 0, O - 0.05), M.muq);
    add(sheet(arch(new Shape(), iw, dh, top), [], bz), M.floral);
    if (g.piers === 'lattice') for (const x of [-1, 0, 1]) { const c = iw * 0.24, t = gt - (x ? 0.5 : 0.05); add(slab(arch(new Shape(), c + 0.26, gy - 0.1, t + 0.12), [arch(new Path(), c, gy, t)], 0.14, bz).translate(x * iw * 0.3, 0, 0), M.gold); add(sheet(arch(new Shape(), c, gy, t), [], bz + 0.04).translate(x * iw * 0.3, 0, 0), M.lattice); }
    else { add(slab(lowArch(new Shape(), gw + 0.3, gy - 0.12, gt + 0.15), [lowArch(new Path(), gw, gy, gt)], 0.14, bz), M.trim); add(sheet(lowArch(new Shape(), gw, gy, gt), [], bz + 0.04), M.glass); for (const s of [-1, 1]) add(slab(lowArch(new Shape(), gw * 0.52, gy, gt - 0.12), [lowArch(new Path(), gw * 0.47, gy + 0.001, gt - 0.2)], 0.05, bz + 0.06).translate(s * gw * 0.2, 0, 0), M.trim); /* two pale bars that cross */ }
    add(box(iw, 0.6, 0.1, 0, dh + 1.3, bz + 0.05), M.ochre); add(box(iw, 0.9, 0.2, 0, dh + 0.55, bz + 0.05), M.band); add(box(iw, 0.14, 0.4, 0, dh + 0.05, bz), M.turq);
  }
  const solid = [];      // what a visitor cannot walk through, in the gate's own frame
  if (deep) {      // the open hall: marble foot, tiled panels, lamps on the walls, a mirror ceiling, carved doors at the back
    const L = O - hz, hh = g.open === true ? Math.min(h - 1.2, top + 0.7) : dh, hw = g.open === true ? w - 1.6 : iw, z0 = g.open === true ? -2.6 : O, l = z0 - hz, lamps = [];
    if (g.open === true) { add(slab(rect(new Shape(), -hw / 2, hw / 2, 0, hh), [arch(new Path(), iw, 0.001, top)], 0.05, -2.65), M.inner); both((s) => add(box(0.1, 4.6, O + 2.6, s * (iw / 2 - 0.03), 2.3, O / 2 - 1.3), M.inner)); }
    both((s) => {
      add(box(0.12, hh, l, s * hw / 2, hh / 2, (z0 + hz) / 2), M.marble); const n = 3, c = l / n;
      for (let k = 0; k < n; k++) for (let r = 0; r < Math.max(1, Math.floor((hh - 1) / 2.9)); r++) add(plane(c * 0.8, Math.min(2.6, hh - 1.3), 0, 0, 0).rotateY(-s * Math.PI / 2).translate(s * (hw / 2 - 0.08), 1.1 + Math.min(2.6, hh - 1.3) / 2 + r * 2.9, hz + (k + 0.5) * c), r % 2 ? M.turq : M.inner);
      for (let k = 0; k < 4; k++) lamps.push(new CylinderGeometry(0.09, 0.05, 0.24, 8).translate(s * (hw / 2 - 0.22), Math.min(3.1, hh - 0.7), hz + (k + 0.5) * l / 4));
      solid.push(new BoxGeometry(0.3, 2.6, l).translate(s * (hw / 2 + 0.1), 1.3, (z0 + hz) / 2), new BoxGeometry(side, 2.6, O + 2.6).translate(s * (iw + side) / 2, 1.3, O / 2 - 1.3));
    });
    if (g.through) both((s) => solid.push(new BoxGeometry(hw / 2 - 1.8, 2.6, 0.3).translate(s * (hw / 4 + 0.9), 1.3, hz))); else solid.push(new BoxGeometry(hw, 2.6, 0.3).translate(0, 1.3, hz)); if (g.open === true) both((s) => solid.push(new BoxGeometry((hw - iw) / 2, 2.6, 0.2).translate(s * (hw + iw) / 4, 1.3, -2.65)));
    add(box(hw, 0.1, l, 0, hh + 0.02, (z0 + hz) / 2), M.mirror); add(box(hw, 0.05, O - hz + 0.4, 0, 0.03, (O + hz) / 2), M.marble); if (g.through) parts = shutParts; if (!face) add(plane(hw, hh, 0, hh / 2, hz), M.inner);
    const nd = Math.max(3, Math.round(hw / 3.2)), dc = hw / nd, dt = Math.min(3.4, hh * 0.82); for (let i = 0; i < (face ? 0 : nd); i++) { const x = (i - (nd - 1) / 2) * dc; add(slab(arch(new Shape(), dc * 0.82, 0, dt), [arch(new Path(), dc * 0.68, 0.001, dt - 0.25)], 0.14, hz).translate(x, 0, 0), M.trim); add(fitPlane(dc * 0.68, dt * 0.72, x, dt * 0.36, hz + 0.03), M.door); lamps.push(new CylinderGeometry(0.1, 0.05, 0.26, 8).translate(x + dc / 2, Math.min(3, hh - 0.8), hz + 0.25)); }
    if (hh > 6) { add(box(hw, 0.8, 0.14, 0, 4.3, hz + 0.06), M.band); add(box(hw, 0.6, 0.12, 0, 5.05, hz + 0.05), M.ochre); for (let i = 0; i < nd; i++) add(sheet(arch(new Shape(), dc * 0.6, 5.6, Math.min(8, hh - 0.6)), [], hz + 0.05).translate((i - (nd - 1) / 2) * dc, 0, 0), M.lattice); }
    if (g.through) {      // a gate one can walk through: while the inside is hidden the doors above stand closed; else a tiled arch opens into the passage (husayn-inside/ways.js)
      const ow = 3.6, ot = 3.5; if (face) for (const [a, m] of through(hz, ow, ot)) add(a, m); parts = face ? always : openParts; add(slab(rect(new Shape(), -hw / 2, hw / 2, 0, hh), [arch(new Path(), ow, 0.031, ot)], 0.12, hz - 0.12), M.inner); add(slab(arch(new Shape(), ow + 0.36, 0, ot + 0.2), [arch(new Path(), ow, 0.031, ot)], 0.1, hz), M.gold);
      const nx = (hw + ow) / 4 + 0.1, nw = (hw - ow) / 2 - 0.5; if (nw > 0.4) both((s) => { add(slab(arch(new Shape(), nw + 0.16, 0.9, 3.4), [arch(new Path(), nw, 0.98, 3.3)], 0.06, hz).translate(s * nx, 0, 0), M.trim); add(sheet(arch(new Shape(), nw, 0.98, 3.3), [], hz + 0.03).translate(s * nx, 0, 0), M.turq); }); if (hh > 6) { add(box(hw, 0.8, 0.14, 0, 4.3, hz + 0.06), M.band); add(box(hw, 0.6, 0.12, 0, 5.05, hz + 0.05), M.ochre); }
      parts = always;
    }
    for (let a = 0; a < 3; a++) for (let b = 0; b < (face ? 4 : 2); b++) lamps.push(...chandelier((a - 1) * hw * 0.3, hh, hz + l * (face ? 0.14 + b * 0.24 : 0.25 + b * 0.5), hh > 6 ? 1.5 : face ? 1.35 : 1)); add(lamps, M.lamp);
  } else {      // the other sides: carved doors under a tiled lintel (assumed)
    add(fitPlane(iw * 0.62, dh, 0, dh / 2, O - 0.86), M.door); both((s) => add(box(iw * 0.19, dh, 0.16, s * iw * 0.405, dh / 2, O - 0.84), M.marble)); solid.push(new BoxGeometry(w, 2.6, O + 1).translate(0, 1.3, O / 2 - 0.9));
  }
  if (face) { const a = awning(O); for (const [geo, m] of a.parts) add(geo, m); for (const [x, z] of a.legs) solid.push(new BoxGeometry(0.2, 2.6, 0.2).translate(x, 1.3, z)); }      // the light canopy before it
  if (g.sign && TEXT[g.id]) { const s = gateSign(g.id, w * 0.86, 1.6); s.position.set(0, h + 1.25, O - 0.4); P.add(s); }
  if (g.sign) { const sw = w * 0.88, y = h + 0.35, H = 1.8, z = O - 0.5; add([box(sw, 0.12, 0.12, 0, y, z), box(sw, 0.12, 0.12, 0, y + H, z), box(0.12, H, 0.12, -sw / 2, y + H / 2, z), box(0.12, H, 0.12, sw / 2, y + H / 2, z), ...Array.from({ length: 11 }, (_, k) => box(0.035, H, 0.035, -sw / 2 + sw * (k + 1) / 12, y + H / 2, z - 0.05))], M.trim); }      // the sign's frame; letters: gate-sign.js
  const lay = (map, G) => { for (const [mat, list] of map) { const m = new Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; G.add(m); } return G; }; lay(always, P);
  if (g.through) { const a = lay(shutParts, new Group()), b = lay(openParts, new Group()); b.visible = false; P.add(a, b); P.userData.open = (on) => { a.visible = !on; b.visible = on; }; }
  P.name = `gate-${g.id}`; P.userData.solid = mergeGeometries(solid); return P;
}

export function build() { return gate({ id: 'sample', h: 11.5, arch: [5.95, 9.15], lintel: 4.15, sign: true }, 11.8, 2.2, frontMaterials().M); }
