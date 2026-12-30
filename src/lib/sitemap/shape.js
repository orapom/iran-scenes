// The third dimension of a site map: for every area its base, height, roof and place in the building it belongs to,
// from the optional fields in sitemap.js (h, base, roof, solids, detail; ./README.md) or from sensible defaults by its
// kind and its floor. Pure data, no three.js. East/north metres, heights in true metres.
import { areaOf, inPoly, ccw, obb } from './region.js';

export const GROUND = new Set(['court', 'garden', 'terrace', 'street', 'path', 'water', 'fountain', 'park', 'area', 'hill']);
export const ROOM = new Set(['room', 'hall', 'iwan', 'stair', 'gate']);   // what a building is cut open for
const LIFT = { court: 0.1, garden: 0.3, terrace: 0.35, path: 0.16, street: 0.08, water: 0.12, fountain: 0.12, area: 0.1, park: 0.08 };
const TALL = { building: 5, room: 3.4, hall: 4.6, iwan: 4.6, stair: 3.4, gate: 7, tower: 14, wall: 4, roof: 0.4 };
export const WIDE = { street: 6, path: 1.8, water: 1.8, wall: 0.8, stair: 2 };

// is a polygon round (a drum, a dome's foot)? → its radius, else 0
export function roundness(P) {
  if (P.length < 10) return 0;
  const c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], r = P.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]));
  const m = r.reduce((s, v) => s + v, 0) / r.length; return Math.max(...r) - Math.min(...r) < 0.08 * m ? m : 0;
}

// M (from prepare) → { items, layers, landAt(e, n), k }: one item per area, in the same order as M.areas
export function shape(M, land = null) {
  const map = M.map, k = 1 / (map.scale || 1), F = M.floors, zOf = (i) => F[i].z * k;
  const storey = (i) => { const d = i + 1 < F.length ? zOf(i + 1) - zOf(i) : 0; return d >= 2.2 && d <= 9 ? d : 0; };
  const items = M.areas.map((a, i) => {
    const P = ccw(a.P), fs = a.floors.map((id) => F.findIndex((f) => f.id === id)).filter((q) => q >= 0).sort((p, q) => p - q);
    return { i, a, P, A: Math.abs(areaOf(P)), R: roundness(P), box: obb(P), floors: fs.length ? fs : [0], f: fs[0] ?? 0, ground: GROUND.has(a.kind), room: ROOM.has(a.kind), kids: [], in: null, detail: a.detail || {} };
  });
  // an area may be made of pieces of other heights (detail.parts): a garden that climbs, a block with lower wings
  for (const it of items) it.parts = (it.detail.parts || []).map((p) => ({ ...p, P: ccw(p.poly.map((q) => M.at(it.a, q))) }));
  const mid = (it) => (inPoly(it.P, ...it.a.c) ? it.a.c : it.box.c);
  // the building each thing stands in: the smallest one round it, on its own floor or a lower one
  const blds = items.filter((it) => it.a.kind === 'building' || it.a.kind === 'gate').sort((p, q) => p.A - q.A);
  for (const it of items) { const c = mid(it); it.in = blds.find((b) => b !== it && b.A > it.A && b.f <= it.f && inPoly(b.P, ...c)) || null; }
  for (const it of items) if (it.in && it.in.f === it.f && (it.room || it.ground)) it.in.kids.push(it);
  for (const it of items) {
    const { a } = it, c = mid(it), g = land ? land(...c) : 0;
    // a base given is over the floor; else the floor's height, or the land's where the map has a relief
    it.y = a.base != null ? zOf(it.f) + a.base * k : land ? (it.f ? Math.max(zOf(it.f), g) : g) : zOf(it.f);
    if (a.base == null && !land && it.in && it.in.f === it.f && it.in.a.base != null) it.y = it.in.y;   // the rooms of a building stand on its floor
    if (it.ground) { it.h = a.h != null ? a.h * k : a.kind === 'hill' ? (land ? 0.1 : Math.min(14, 0.1 * Math.sqrt(it.A))) : LIFT[a.kind]; it.roof = 'none'; continue; }
    let h = a.h != null ? a.h * k : 0;
    if (!h) {
      const st = it.floors.reduce((s, f) => s + storey(f), 0);
      h = a.kind === 'tower' && it.R && it.R < 2.6 ? Math.max(12, it.R * 14) : a.kind === 'tower' || a.kind === 'wall' || a.kind === 'roof' ? TALL[a.kind] : st || TALL[a.kind] || 4;
    }
    it.dome = it.R > 0 && (a.kind === 'roof' ? (a.roof || 'dome') === 'dome' : a.kind === 'tower' && (a.roof === 'dome' || (!a.roof && /dome/i.test(a.name?.en || ''))));   // a round roof is a dome, and so is a "tower" called one
    it.h = h; it.roof = a.roof || (it.dome ? 'dome' : 'flat');
    if (it.dome && a.h == null) it.h = (it.R || Math.min(it.box.L, it.box.W)) * 1.05;
  }
  // a building with no height of its own rises over whatever upper floors the map draws inside it
  for (const b of blds) if (b.a.h == null) for (const it of items) if (it.in === b && !it.ground && it.a.kind !== 'roof' && it.a.kind !== 'tower' && it.a.base == null) b.h = Math.max(b.h, it.y + it.h - b.y + 0.4);
  // a roof drawn inside a building on the same floor lies on top of it
  for (const it of items) if (it.a.kind === 'roof' && it.in && it.in.f === it.f && it.a.base == null) it.y = it.in.y + it.in.h;
  // a wide roof is open over the courts and gardens below it; what it does cover is known, so its name can wait
  for (const it of items) if (it.a.kind === 'roof' && !it.dome) { it.over = items.filter((o) => (o.a.kind === 'court' || o.a.kind === 'garden') && o.f < it.f && o.A < 0.9 * it.A && inPoly(it.P, ...mid(o))); for (const o of items) if (o !== it && o.f < it.f && !it.over.includes(o) && inPoly(it.P, ...mid(o)) && !it.over.some((c) => inPoly(c.P, ...mid(o)))) o.under = true; }
  // so is a hall drawn as one outline round a court
  for (const it of items) if (it.room && it.a.built && it.a.kind !== 'stair') it.over = items.filter((o) => (o.a.kind === 'court' || o.a.kind === 'garden') && o.f <= it.f && o.A < 0.9 * it.A && inPoly(it.P, ...mid(o)) && o.P.filter((p) => inPoly(it.P, ...p)).length > 0.6 * o.P.length);
  // flat things that overlap are stacked, the smaller on the larger, so none hides or fights another
  const wet = (it) => (it.a.kind === 'water' || it.a.kind === 'fountain' ? 1 : 0), G = items.filter((it) => it.ground).sort((p, q) => wet(p) - wet(q) || q.A - p.A);   // water over all
  G.forEach((it, i) => { const c = mid(it); let top = -Infinity, over = -Infinity; for (let j = 0; j < i; j++) { const o = G[j]; if (o.f !== it.f || o.a.kind === 'hill' || !(inPoly(o.P, ...c) || it.P.some((p) => inPoly(o.P, ...p)))) continue; over = Math.max(over, o.top); if (it.a.base == null && o.a.base != null) top = Math.max(top, o.y); }
    if (top > -Infinity) it.y = top; it.top = Math.max(it.y + it.h, (it.a.base == null || it.a.kind === 'water' ? over : -Infinity) + 0.06); it.up = it.top - it.y - it.h; });
  for (const it of items) for (const p of it.parts) { p.y = p.base != null ? zOf(it.f) + p.base * k : it.y; p.h = p.h != null ? p.h * k : it.h; p.top = p.y + p.h + (it.ground ? Math.max(it.up, 0.06) : 0); p.box = obb(p.P); }
  // layers: the things that share a set of floors move and fade together
  const layers = [], by = new Map();
  for (const it of items) { const key = it.floors.join(); if (!by.has(key)) { by.set(key, { key, floors: it.floors, f: it.f, items: [] }); layers.push(by.get(key)); } const L = by.get(key); L.items.push(it); it.layer = L; }
  layers.sort((p, q) => p.f - q.f);
  return { items, layers, k, zOf };
}

// what the 3D map had to guess, as a list of strings (not errors: the defaults stand in)
export function guesses(map) {
  const W = [];
  const no = (map.areas || []).filter((a) => !GROUND.has(a.kind) && a.h == null).map((a) => a.id);
  if (no.length) W.push(`3D: no height (h) for ${no.length} of ${map.areas.length} areas, a default is used: ${no.slice(0, 8).join(', ')}${no.length > 8 ? ', ...' : ''}`);
  for (const a of map.areas || []) if (a.kind === 'building' && !a.roof && !a.solids && a.built) W.push(`3D: ${a.id}: no roof given, drawn flat`);
  if ((map.areas || []).some((a) => a.kind === 'hill') && !map.relief) W.push('3D: a hill but no relief: drawn as steps');
  return W;
}
