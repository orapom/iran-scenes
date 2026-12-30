// The map's model: every area as a solid of its own size at its own place, gathered into a few meshes per floor.
//   buildModel(M) → { group, layers, caps, paint(theme), marks, spot(i), ... } (used by ./view3d.js)      modelOf(M) → a promise of the same: made a few ms at a time while the page goes on, and kept between two openings of the map
//   (in one go it stopped a slowed phone for 0.6 s at every opening of Bishapur's map)
// Each floor (layer) has: `out`, what stands free (and what is cut open), `inn`, what lies inside a building, `none`,
// what is not built yet. A building with rooms on the map is made twice: its walls cut open at breast height with the
// rooms let into them, and its whole massing with its roof (a `cap`), which turns to glass as the view comes near.
import { Group, Mesh, LineSegments, PlaneGeometry, InstancedMesh, ConeGeometry, CylinderGeometry, IcosahedronGeometry, Matrix4, CanvasTexture, LinearFilter, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { shape, WIDE } from './shape.js';
import { landOf } from './relief.js';
import { buffer, paint } from './mesh.js';
import { maker } from './solids.js';
import { region, grow, inPoly, ccw, band, clipLine } from './region.js';
import { uniforms, matte, edges, dashes, hatch, plateMat } from './materials.js';
import { buildLand } from './land.js';
import { enToScene } from './geo.js';
import { finely } from './route.js';

export function buildModel(M) { const it = modelSteps(M); for (;;) { const r = it.next(); if (r.done) return r.value; } }

// kept: M -> { made, promise, on (maps showing it), timer }. A closed map lets go of what is on the graphics card; the shapes and the two drawn sheets stay here for KEEP ms (1 to 19 MB and up to 20 MB)
const KEPT = new WeakMap(), KEEP = 300000, SLICE = 16, turn = () => new Promise((f) => { const t = setTimeout(f, 60); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); }, 0)); });   // (after the next picture; a page not seen has none)
export function modelOf(M) {
  let k = KEPT.get(M); if (k) { clearTimeout(k.timer); return k.promise; }
  KEPT.set(M, k = {}); k.promise = (async () => {
    const it = modelSteps(M); for (let t = performance.now(); ;) { const r = it.next(); if (r.done) { const m = r.value, free = m.dispose; m.dispose = () => { free(); m.group.removeFromParent(); clearTimeout(k.timer); k.timer = setTimeout(() => KEPT.delete(M), KEEP); }; return m; } if (performance.now() - t > SLICE) { await turn(); t = performance.now(); } }
  })(); k.promise.catch(() => KEPT.delete(M)); return k.promise;
}

// the same in steps (a generator): after every area, every mesh
export function* modelSteps(M) {
  const land = landOf(M); yield; const S = shape(M, land && land.at), { items } = S; yield;
  const [e0, n0, e1, n1] = land ? land.box : M.box, w = e1 - e0, d = n1 - n0, pad = land ? 0 : Math.max(8, 0.07 * Math.max(w, d));
  const O = [(e0 + e1) / 2, (n0 + n1) / 2], half = [w / 2 + pad, d / 2 + pad], K = maker(O), U = uniforms(), group = new Group();
  const inBox = [e0 - pad + 0.5, n0 - pad + 0.5, e1 + pad - 0.5, n1 + pad - 0.5];
  let plateY = Math.min(...items.map((it) => it.y), M.floors[0].z * S.k); if (!land) plateY -= 0.12;
  // the height of the flat ground at a point, on a floor
  const flats = items.filter((it) => it.ground && it.a.kind !== 'hill').sort((p, q) => q.top - p.top);
  const topAt = (e, n, f) => { if (land) return land.at(e, n); for (const it of flats) if (it.f === f && inPoly(it.P, e, n)) return partTop(it, e, n); for (const g of plinths) if (!f && inPoly(g.P, e, n)) return g.y; return S.zOf(f); };
  const partTop = (it, e, n) => { let t = -Infinity; for (const p of it.parts) if (inPoly(p.P, e, n)) t = Math.max(t, p.top); return t > -Infinity ? t : topOf(it); };
  // plain ground of other heights under the site (map.ground: [{ poly, base }])
  const plinths = land ? [] : (M.map.ground || []).map((g) => ({ P: ccw(g.poly.map((q) => M.at(g, q))), y: S.zOf(0) + (g.base || 0) * S.k }));
  const topOf = (it) => it.y + it.h + (it.ground ? it.up || 0 : 0);
  const dirOf = (yaw = 0) => { const N = M.map.north || 0, a = (N * Math.PI / 180) - yaw; return [Math.sin(a), Math.cos(a)]; };   // a scene yaw → [east, north]
  const ring = (it, P) => region([P, ...it.over.map((o) => o.P)], (q) => { if (!q[0]) return false; for (let j = 1; j < q.length; j++) if (q[j]) return false; return true; });   // an outline less the courts in it
  const shells = new Set(M.areas.flatMap((a, i) => (a.built === 'shell' ? [i] : []))), trees = [], contact = [], layers = [], caps = [];

  // ---------------------------------------------------------------- one floor
  for (const L of S.layers) {
    const G = new Group(), out = [buffer(), buffer(true)], inn = [buffer(), buffer(true)], none = [buffer(), buffer(true)];
    const lay = { L, G, f: L.f, floors: L.floors, trees: [] }; layers.push(lay); group.add(G);
    if (L === S.layers[0]) for (const g of plinths) { out[0].pen(-2, 'plate'); out[1].pen(-2, 'lineSoft'); K.prism(...out, g.P, plateY, g.y, { flat: true }); }
    const open = L.items.filter((it) => it.kids.length && it.a.built), loose = [];
    for (const it of L.items) {
      yield it.a.id; const { a, P, i } = it, y = it.y, h = it.h, to = it.in ? inn : out;
      if (!a.built) {   // an outline and a hatch
        if (land && it.ground) continue;
        const [b, l] = none; b.pen(i, 'none'); l.pen(i, 'none');
        const flat = it.ground || (it.in && it.in.a.built && it.in.f === it.f), t = topOf(it);
        if (flat) K.prism(b, l, P, t - 0.02, t + 0.04, { flat: true }); else K.prism(b, l, P, y, y + h);
        continue;
      }
      if (it.ground) { if (!land) ground(it, to); continue; }
      if (open.includes(it)) { cutOpen(it, to); continue; }
      const kid = it.in && it.in.f === it.f && it.in.a.built;
      if (it.room && (a.kind !== 'gate' || kid)) { roomFloor(it, to); if (!kid) loose.push(it); continue; }
      massing(it, a.kind === 'roof' && it.in && it.in.f === it.f && it.in.capBuf ? it.in.capBuf : a.kind === 'tower' || a.kind === 'roof' || !(it.in && it.in.f !== it.f) ? out : to);
    }
    if (loose.length) yield* looseRooms(loose, L);
    for (const p of M.paths) { yield `path ${p.id ?? ''}`; const fs = p.floors.map((id) => M.floors.findIndex((f) => f.id === id)); if (fs.length ? Math.min(...fs) === L.f && L === layers.find((q) => q.f === L.f)?.L : false) path(p, L.f, out); }
    lay.none = none; lay.out = out; lay.inn = inn;

    function ground(it, [b, l]) {
      if (it.parts.length && !it.piece) { for (const p of it.parts) ground({ ...it, piece: true, P: p.P, y: p.y, h: p.h, up: p.top - p.y - p.h, box: p.box, kids: [], detail: { ...it.detail, trees: 0 } }, [b, l]); if (it.detail.trees ?? (it.a.kind === 'garden')) scatter(it, 0, lay); return; }
      const { a, P, i } = it, t = topOf(it), low = it.f === 0 && it.y > plateY + 0.3 ? plateY : it.y;
      b.pen(i, a.kind, a.fill); l.pen(i, 'lineSoft');
      if (a.kind === 'hill') { for (let q = 0; q < 4; q++) { const s = 1 - q * 0.2, c = it.box.c; K.prism(b, l, P.map((p) => [c[0] + (p[0] - c[0]) * s, c[1] + (p[1] - c[1]) * s]), it.y + it.h * q / 4, it.y + it.h * (q + 1) / 4, { foot: false }); } return; }
      if (a.kind === 'water' || a.kind === 'fountain') {   // a kerb, and the water (of a fountain: its floor, dry or not) a little under it
        const Q = grow(P, 0.35), k = Math.min(0.35, it.box.W * 0.2); b.pen(i, 'kerb'); K.block(b, l, region([Q, P], (q) => q[0] && !q[1]), low, t + k * 0.8, {}); b.pen(i, a.kind, a.fill); K.prism(b, null, P, low, t, { water: a.kind === 'water', flat: true }); return;
      }
      if (low < it.y - 0.2) { b.pen(i, 'hill'); K.prism(b, l, P, low, it.y, { edge: false }); b.pen(i, a.kind, a.fill); }   // the bank it stands on
      K.prism(b, l, P, Math.max(low, it.y), t, { flat: true });
      if (it.detail.trees ?? (a.kind === 'garden')) scatter(it, t, lay);
    }
    function roomFloor(it, [b, l]) {
      const { a, P, i } = it, y = it.y;
      if (a.kind === 'stair') { b.pen(i, 'stair', a.fill); l.pen(i, 'line'); const c = it.in ? it.in.box.c : it.box.c, u = it.detail.up ? dirOf(it.detail.up) : it.box.u, s = it.detail.up ? 1 : Math.sign((it.box.c[0] - c[0]) * u[0] + (it.box.c[1] - c[1]) * u[1]) || 1; K.steps(b, l, it.box, [u[0] * s, u[1] * s], y, it.h); return; }
      b.pen(i, a.kind, a.fill); l.pen(i, 'lineSoft'); if (it.over?.length) K.block(b, l, ring(it, P), y, y + 0.12, { flat: true }); else K.prism(b, l, P, y, y + 0.12, { flat: true }); solidsOf(it, [b, l], y);
    }
    function cutOpen(it, [b, l]) {
      const { P, i } = it, cut = Math.min(it.h * 0.6, Math.max(1.1, Math.min(3.2, 0.09 * Math.sqrt(it.A)))), kids = it.kids;
      const R = region([P, ...kids.map((k) => k.P)], (q) => { if (!q[0]) return false; for (let j = 1; j < q.length; j++) if (q[j]) return false; return true; });
      b.pen(i, 'poche'); l.pen(i, 'line'); K.block(b, l, R, it.y, it.y + cut, { foot: true }); contact.push(...R.walls);
      it.capBuf = [buffer(), buffer(true)]; massing(it, it.capBuf); caps.push({ it, lay, buf: it.capBuf, c: it.box.c, r: Math.max(it.box.L, it.box.W), P });
    }
    // rooms on the map with no building round them: walls of their own, and a massing over each
    function* looseRooms(list, L) {
      const W = 0.45, clusters = [];
      for (const it of list) { const hit = clusters.filter((c) => c.some((o) => o.P.some((p) => inPoly(grow(it.P, 1.2), ...p)) || it.P.some((p) => inPoly(grow(o.P, 1.2), ...p)))); const n = [it, ...hit.flat()]; for (const c of hit) clusters.splice(clusters.indexOf(c), 1); clusters.push(n); }
      for (const c of clusters) {
        yield `rooms ${c[0].a.id}`; const inside = c[0].in, to = inside ? inn : out, n = c.length, all = L.items.filter((o) => o.ground && !c.includes(o) && o.a.kind !== 'park' && o.a.kind !== 'area');
        const polys = [...c.map((o) => grow(o.P, W)), ...c.map((o) => o.P), ...all.map((o) => o.P), ...c.flatMap((o) => (o.over || []).map((q) => q.P))];
        const R = region(polys, (q) => { let g = false; for (let j = 0; j < n; j++) g ||= q[j]; if (!g) return false; for (let j = n; j < q.length; j++) if (q[j]) return false; return true; });
        const y = Math.min(...c.map((o) => o.y)), h = Math.max(...c.map((o) => o.h)), cut = Math.min(h * 0.6, 1.5);
        to[0].pen(c[0].i, 'poche'); to[1].pen(c[0].i, 'line'); K.block(to[0], to[1], R, y, y + cut, { foot: true }); contact.push(...R.walls);
        if (inside) continue;
        const buf = [buffer(), buffer(true)];
        c.sort((p, q) => q.h - p.h).forEach((o, k) => { if (o.a.kind === 'stair') return; const before = c.slice(0, k).map((x) => grow(x.P, W)); buf[0].pen(o.i, o.a.kind === 'iwan' ? 'iwan' : 'building', o.a.fill); buf[1].pen(o.i, 'line');
          K.block(buf[0], buf[1], region([grow(o.P, W), ...before, ...(o.over || []).map((v) => v.P)], (q) => { if (!q[0]) return false; for (let j = 1; j < q.length; j++) if (q[j]) return false; return true; }), o.y, o.y + o.h, { foot: true }); topping(o, buf, o.y + o.h); });
        const P = c.flatMap((o) => o.P), x = P.map((p) => p[0]), z = P.map((p) => p[1]), a0 = Math.min(...x), a1 = Math.max(...x), b0 = Math.min(...z), b1 = Math.max(...z);
        for (const o of c) o.shell = c[0]; caps.push({ it: c[0], lay, buf, c: [(a0 + a1) / 2, (b0 + b1) / 2], r: Math.max(a1 - a0, b1 - b0) / 2, P: [[a0, b0], [a1, b0], [a1, b1], [a0, b1]] });
      }
    }
  }


  // ---------------------------------------------------------------- the things that stand up
  function massing(it, [b, l]) {
    const { a, P, i } = it, c = it.box.c, foot = land && !it.f ? Math.min(it.y, ...P.map((p) => land.at(...p))) - 0.3 : it.y, y1 = it.y + it.h;
    b.pen(i, a.kind, a.fill); l.pen(i, 'line');
    if (it.f === 0 || land) P.forEach((p, k) => { const q = P[(k + 1) % P.length]; contact.push([...p, ...q]); });
    if (it.dome) { K.dome(b, l, ...c, it.y, it.R, it.h); solidsOf(it, [b, l], it.y); return; }
    if (it.over?.length) { K.block(b, l, ring(it, P), foot, y1, { foot: true }); solidsOf(it, [b, l], y1); return; }
    if (a.kind === 'tower' && it.R) { it.R < 2.6 ? K.minaret(b, l, ...c, foot, it.R, y1 - foot) : K.tower(b, l, ...c, foot, it.R, y1 - foot); solidsOf(it, [b, l], y1); return; }
    if (it.parts.length) { for (const p of it.parts) { const f0 = p.base != null ? p.y : foot; b.pen(i, a.kind, a.fill); l.pen(i, 'line'); K.prism(b, l, p.P, f0, p.y + p.h, {}); topping({ ...it, P: p.P, box: p.box, roof: p.roof || it.roof, a: { ...a, solids: [] } }, [b, l], p.y + p.h); } solidsOf(it, [b, l], it.y, y1); return; }
    K.prism(b, l, P, foot, y1, {}); topping(it, [b, l], y1);
  }
  function topping(it, [b, l], y) {
    const { a, P } = it, rise = it.detail.rise;
    b.pen(it.i, 'roof', a.fill); l.pen(it.i, 'line');
    if (it.roof === 'dome') K.dome(b, l, ...it.box.c, y, (it.R || Math.min(it.box.L, it.box.W)) * 0.96, rise ?? (it.R || it.box.W) * 1.1);
    else if (it.roof === 'flat') { const t = Math.min(0.8, it.box.W * 0.12), Q = grow(P, -t); if (it.box.W > 1.6) { l.pen(it.i, 'lineSoft'); K.loop(l, Q, y + 0.02); } }
    else if (it.roof !== 'none') K.roof(b, l, it.roof, P, it.box, y, rise);
    solidsOf(it, [b, l], it.y, y);
  }
  // the solids a map names itself: `at` in scene metres (or lat/lon as the area), y over the area's foot
  function solidsOf(it, [b, l], y0, top = y0) {
    for (const s of it.a.solids || []) {
      const [e, n] = M.at(it.a, s.at), r = s.r * S.k, h = s.h * S.k, y = s.y != null ? it.y + s.y * S.k : s.kind === 'dome' ? top : y0;
      b.pen(it.i, { dome: 'roof', minaret: 'tower', tower: 'tower', iwan: 'iwan', column: 'kerb', tree: 'tree' }[s.kind], s.fill); l.pen(it.i, 'line');
      if (s.kind === 'tree') trees.push([e, y, n, r, h, !!s.slim, it.layer]);
      else if (s.kind === 'iwan') K.iwan(b, l, e, n, y, r, h, dirOf(s.yaw), s.d);
      else K[s.kind](b, l, e, n, y, r, h);
      if (s.kind !== 'tree' && s.kind !== 'dome' && y < it.y + 1) contact.push([e - r, n - r, e + r, n + r]);
    }
  }
  function path(p, f, [b, l]) {
    const wide = p.width || WIDE[p.kind] || WIDE.path, L = p.L, water = p.kind === 'water'; if (land) return;
    b.pen(-2, p.kind === 'wall' ? 'wall' : p.kind === 'stair' ? 'stair' : water ? 'water' : p.kind === 'street' ? 'street' : 'path'); l.pen(-2, 'lineSoft');
    for (const part of clipLine(L, inBox)) {
      if (p.kind === 'wall') { for (const q of band(finely(part, 12), wide)) if (q.length === 4) { const mx = (q[0][0] + q[2][0]) / 2, my = (q[0][1] + q[2][1]) / 2, y = Math.max(...[[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].map(([a, c]) => topAt(mx + a, my + c, f))); K.prism(b, l, q[0] && area4(q) < 0 ? q.reverse() : q, y, y + (p.h || 3), { foot: false }); contact.push([...q[0], ...q[1]]); } continue; }
      for (const q of band(finely(part, 4), wide)) { const c = [q.reduce((s, v) => s + v[0], 0) / q.length, q.reduce((s, v) => s + v[1], 0) / q.length], y = topAt(...c, f) + (p.kind === 'street' ? 0.05 : p.kind === 'stair' ? 0.12 : 0.08), h = water ? -2 : -1;
        if (!water && flats.some((o) => (o.a.kind === 'water' || o.a.kind === 'fountain') && o.f === f && inPoly(o.P, ...c))) continue;   // a way drawn over a pool
        for (let i = 1; i + 1 < q.length; i++) for (const v of [q[0], q[i], q[i + 1]]) b.v(K.X(v[0]), y, K.Z(v[1]), 0, 1, 0, h);
        if (p.kind === 'stair' && q.length === 4) l.line([K.X(q[0][0]), y + 0.02, K.Z(q[0][1])], [K.X(q[3][0]), y + 0.02, K.Z(q[3][1])]); }
    }
  }
  // schematic trees over a garden, in rows along its long side, clear of whatever smaller lies on it
  function scatter(it, y, lay) {
    const { box, P, detail } = it, cap = typeof detail.trees === 'number' ? detail.trees : Math.min(130, Math.round(it.A / 45)); if (!cap) return;
    const s = Math.max(3, Math.sqrt(4 * box.L * box.W / cap)), h = (detail.treeH || 6) * S.k, over = items.filter((o) => o !== it && o.f === it.f && o.A < it.A), v = [-box.u[1], box.u[0]];
    let k = 0; const rnd = () => { const x = Math.sin(++k * 127.1 + it.i * 311.7) * 43758.5; return x - Math.floor(x); };
    for (let a = -box.L + s / 2; a < box.L; a += s) for (let c = -box.W + s / 2; c < box.W; c += s) {
      const p = a + (rnd() - 0.5) * s * 0.3, q = c + (rnd() - 0.5) * s * 0.3, e = box.c[0] + box.u[0] * p + v[0] * q, n = box.c[1] + box.u[1] * p + v[1] * q;
      if (!inPoly(P, e, n) || over.some((o) => inPoly(o.P, e, n))) continue;
      const hh = h * (0.8 + 0.4 * rnd()); trees.push([e, land ? land.at(e, n) : it.parts.length ? partTop(it, e, n) : y, n, hh * (detail.slim ? 0.17 : 0.3), hh, !!detail.slim, it.layer]);
    }
  }

  // ---------------------------------------------------------------- meshes
  const meshes = [], all = [];
  const solid = (buf, lay, o = {}) => {   // a mesh and, for when it is see-through, one that only writes its depth
    const g = buf[0].make(), m = new Mesh(g, matte(U)), pre = new Mesh(g, m.material.clone()); pre.material.onBeforeCompile = m.material.onBeforeCompile; pre.material.customProgramCacheKey = m.material.customProgramCacheKey;
    Object.assign(pre.material, { colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); pre.visible = false; const ord = 2 + lay.f * 3 + (o.cap ? 40 : 0); pre.renderOrder = ord; m.renderOrder = ord + 1; m.receiveShadow = true; m.castShadow = true;
    const lg = buf[1].make(), l = new LineSegments(lg, edges(U)); m.material.polygonOffset = true; m.material.polygonOffsetFactor = 1; m.material.polygonOffsetUnits = 1;
    l.renderOrder = ord + 2; lay.G.add(pre, m, l); all.push(g, lg); meshes.push(m); return { m, pre, l, a: 1 };
  };
  for (const lay of layers) {
    yield 'meshes'; lay.out = lay.out[0].empty ? null : solid(lay.out, lay); yield 'meshes in'; lay.inn = lay.inn[0].empty ? null : solid(lay.inn, lay);
    if (!lay.none[0].empty) { const g = lay.none[0].make(), lg = lay.none[1].make(), m = new Mesh(g, hatch(U)), l = new LineSegments(lg, dashes(U)); l.computeLineDistances(); lay.G.add(m, l); all.push(lg); meshes.push(m); lay.none = { m, l }; } else lay.none = null;
  }
  for (const c of caps) { yield 'cap'; Object.assign(c, solid(c.buf, c.lay, { cap: true })); c.m.userData.cap = c; }
  if (trees.length) for (const lay of layers) for (const slim of [false, true]) {
    const T = trees.filter((t) => t[6] === lay.L && t[5] === slim); if (!T.length) continue;
    const g = mergeGeometries([...(slim ? [new ConeGeometry(1, 0.9, 8).translate(0, 0.55, 0)] : [new IcosahedronGeometry(1, 1).deleteAttribute('uv').scale(1, 0.37, 1).translate(0, 0.63, 0)]).map((q) => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q; }), (() => { const q = new CylinderGeometry(0.12, 0.16, 0.34, 5, 1, true).translate(0, 0.17, 0).toNonIndexed(); q.deleteAttribute('uv'); return q; })()]), n = g.attributes.position.count;
    g.setAttribute('color', new Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aPart', new Float32BufferAttribute(new Float32Array(n).fill(-3), 1)); g.setAttribute('aH', new Float32BufferAttribute(Array.from({ length: n }, (_, i) => g.attributes.position.getY(i) * 5), 1)); g.userData.runs = [{ from: 0, to: n - 30, role: 'tree', k: 1 }, { from: n - 30, to: n, role: 'trunk', k: 1 }];
    const m = new InstancedMesh(g, matte(U), T.length), q = new Matrix4(); T.forEach((t, i) => m.setMatrixAt(i, q.makeScale(t[3], t[4], t[3]).setPosition(K.X(t[0]), t[1], K.Z(t[2])))); m.castShadow = m.receiveShadow = true; lay.G.add(m); lay.trees.push(m); all.push(g);
  }
  let plate = null, ground3 = null;
  yield 'land'; if (land) { ground3 = yield* buildLand({ M, S, land, O, half, U, K }); group.add(ground3.group); }
  else { plate = new Mesh(new PlaneGeometry(half[0] * 2, half[1] * 2).rotateX(-Math.PI / 2), plateMat(U, half)); plate.position.y = plateY; plate.receiveShadow = true; plate.renderOrder = -5; group.add(plate); const big = Math.max(...half) * 2; plate.material.userData.grid.value = big > 900 ? 100 : big > 300 ? 50 : big > 120 ? 20 : 10; }
  yield 'shade'; U.uAO.value = contactShade(contact, trees, O, half); U.uAOBox.value.set(-half[0], -half[1], half[0] * 2, half[1] * 2);

  // where an area's name and marker go: [x, y, z] over the middle of it
  const crown = new Map(); for (const it of items) if (it.in && !it.ground) crown.set(it.in, Math.max(crown.get(it.in) ?? -Infinity, it.y + it.h));   // a building's name stands over its dome
  const spot = (i, alone) => { const it = items[i], c = it.a.c; return [K.X(c[0]), Math.max(it.a.built && !alone ? crown.get(it) ?? -Infinity : -Infinity, land && it.ground ? land.at(...c) : partTop(it, ...c)) + (it.ground || (it.room && it.a.built) ? 0.3 : 1), K.Z(c[1])]; };
  return {
    group, layers, caps, meshes, items, S, U, O, K, half, plate, land: ground3, landAt: land && land.at, plateY, topAt, spot, tall: Math.max(...items.map((it) => topOf(it))) - plateY,
    toXZ: ([e, n]) => [K.X(e), K.Z(n)], fromXZ: (x, z) => [x + O[0], O[1] - z], sceneXZ: (x, z) => enToScene(M.map.north || 0, (x + O[0]) / S.k, (O[1] - z) / S.k),
    paint(theme) { for (const g of all) paint(g, theme, shells); ground3?.paint(theme); },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); U.uAO.value?.dispose(); },
  };
}
const area4 = (q) => { let a = 0; for (let i = 0, j = 3; i < 4; j = i++) a += q[j][0] * q[i][1] - q[i][0] * q[j][1]; return a; };

// the soft dark where walls and trees meet the ground, drawn once from above
function contactShade(walls, trees, O, half) {
  const W = 1024, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), sx = W / (half[0] * 2), sy = W / (half[1] * 2), s = Math.sqrt(sx * sy);
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, W);
  const X = (e) => (e - O[0] + half[0]) * sx, Y = (n) => (O[1] - n + half[1]) * sy;
  for (const [m, a, lw] of [[5, 0.34, 1.6], [1.6, 0.42, 0.7]]) {   // a wide faint shade and a close darker one (only the blurred shadow is drawn: the strokes lie off the canvas)
    g.shadowColor = `rgba(60,42,22,${a})`; g.shadowBlur = Math.max(1.5, m * s * 2); g.shadowOffsetX = W * 2; g.strokeStyle = '#000'; g.lineWidth = Math.max(1, lw * s); g.beginPath();
    for (const [ax, ay, bx, by] of walls) { g.moveTo(X(ax) - W * 2, Y(ay)); g.lineTo(X(bx) - W * 2, Y(by)); } g.stroke();
  }
  g.shadowColor = 'transparent'; for (const [e, , n, r] of trees) { const x = X(e), y = Y(n), q = Math.max(1.5, r * 1.5 * s), G = g.createRadialGradient(x, y, 0, x, y, q); G.addColorStop(0, 'rgba(50,56,30,.4)'); G.addColorStop(1, 'rgba(50,56,30,0)'); g.fillStyle = G; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  const t = new CanvasTexture(c); t.flipY = false; t.minFilter = LinearFilter; t.generateMipmaps = false; return t;
}
