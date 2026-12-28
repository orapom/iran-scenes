// Some areas of the 3D map marked together (the About pages: the part one is reading): a clear outline and a light tint over each, seen through whatever stands before it.
//   v.glow = glow(v); v.glow.set(indices); v.glow.colour('#a2462c')
import { Group, Mesh, MeshBasicMaterial, BufferGeometry, Float32BufferAttribute, DoubleSide, ShapeUtils, Vector2 } from 'three';
import { inPoly } from './region.js';
import { finely } from './route.js';

export function glow(v) {
  const { model } = v, g = new Group(), mat = (opacity) => new MeshBasicMaterial({ transparent: true, opacity, depthTest: false, depthWrite: false, side: DoubleSide, forceSinglePass: true }), line = mat(1), fill = mat(0.26); let on = [];
  v.scene.add(g);
  const clear = () => { for (const [m] of on) { m.geometry.dispose(); g.remove(m); } on = []; };
  function set(I, wide = 60) {   // wide: metres across the view they are seen in
    clear(); const items = I.map((i) => model.items[i]), w = Math.max(0.12, wide * 0.0045);
    // what lies inside another marked area is not outlined again
    const outer = items.filter((it) => !items.some((o) => o !== it && o.A > it.A && inPoly(o.P, ...it.box.c) && it.P.every((p) => inPoly(o.P, ...[0, 1].map((k) => p[k] + (it.box.c[k] - p[k]) * 0.05)))));
    for (const it of outer) {
      const flat = it.ground || (it.room && v.floor != null), y = it.ground ? Math.min(...it.P.map((p) => model.topAt(...p, it.f))) + 0.25 : flat ? it.y + 0.4 : it.y + it.h + 0.1, up = (p) => (it.ground && model.land ? model.topAt(...p, it.f) + 0.25 : y);   // (without land one level: a corner under a wall or a grave does not climb it)
      const at = (p) => { const [x, z] = model.toXZ(p); return [x, up(p), z]; }, ringed = model.land && it.ground ? finely([...it.P, it.P[0]], 6).slice(0, -1) : it.P, L = [], F = [];
      ringed.forEach((p, i) => { const q = ringed[(i + 1) % ringed.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < 1e-3) return; const u = [dx / l * w / 2, dy / l * w / 2], a = at(p), b = at(q), c = (s, e, t) => [s[0] + e * u[0] - t * u[1], s[1], s[2] - e * u[1] - t * u[0]]; const A = c(a, -1, -1), B = c(a, -1, 1), C = c(b, 1, 1), E = c(b, 1, -1); L.push(...A, ...B, ...C, ...A, ...C, ...E); });
      for (const f of ShapeUtils.triangulateShape(ringed.map((p) => new Vector2(...p)), [])) for (const k of f) F.push(...at(ringed[k]));
      for (const [P, m, o] of [[F, fill, 44], [L, line, 45]]) { const ge = new BufferGeometry(); ge.setAttribute('position', new Float32BufferAttribute(P, 3)); const q = new Mesh(ge, m); q.renderOrder = o; q.frustumCulled = false; g.add(q); on.push([q, it.f]); }
    }
    v.touch();
  }
  const before = v.before; v.before = () => { before?.(); for (const [m, f] of on) m.position.y = v.liftOf(f); };
  return { set, colour(c) { line.color.set(c); fill.color.set(c); v.touch(); }, dispose() { clear(); line.dispose(); fill.dispose(); } };
}
