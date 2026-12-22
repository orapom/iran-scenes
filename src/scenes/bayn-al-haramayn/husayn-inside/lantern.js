// One raised lantern of the court's ceiling (ho02, ho71, ho98, ho148): a square well with a blue band and a turquoise cornice, a clerestory of small
// arched windows on all four sides, and over it a round tiled dome. All fourteen are instances; their domes are the white domes one sees on the roof.
import { Color, Group, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry } from 'three';
import { archP, fit, join, plate, rectP } from './geo.js';
import { day } from './light.js';
import { make } from './mats.js';
import { H, LANTERNS } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-lantern', name: { fa: 'نورگیر گنبدی سقف', en: 'Domed lantern of the ceiling' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 9.4, d: 9.4, h: 4 }, sources: ['refs ho02, ho71, ho98, ho148', 'plan.js'], budget: { tris: 30000 } };

const N = 7, TOP = 13.75;
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), y = H.ceil; g.name = 'inside-lanterns';
  const four = (f) => join([0, 1, 2, 3].map((k) => f().translate(0, 0, -1).rotateY(k * Math.PI / 2))), put = (geo, mat, name) => { const m = new InstancedMesh(geo, mat, LANTERNS.length); LANTERNS.forEach(([u, v, s], i) => { o.position.set(u, 0, v); o.scale.set(s, 1, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.userData.noCollide = true; g.add(m); return m; };
  const wide = (q, a, b, w, h) => fit(q, a, b, w, h);      // the well is drawn 2 units wide and scaled: about 8 m
  const win = (i) => archP(-1 + (i + 0.5) * 2 / N, 0.17, 12.62, 13.15, 13.4, 5);
  put(four(() => wide(plate(rectP(-1, 1, y, y + 0.62)), -1, y, 2 / 2.4, 0.62)), M.vineBlueRaw ||= Object.assign(M.vineBlue.clone(), { onBeforeCompile: M.vineBlue.onBeforeCompile, customProgramCacheKey: M.vineBlue.customProgramCacheKey, map: raw(M.vineBlue.map) }), 'band');
  put(four(() => wide(plate(rectP(-1, 1, y + 0.62, y + 0.92)), -1, y, 2 / 6, 0.5)), M.corniceRaw ||= Object.assign(M.cornice.clone(), { onBeforeCompile: M.cornice.onBeforeCompile, customProgramCacheKey: M.cornice.customProgramCacheKey, map: raw(M.cornice.map) }), 'cornice');
  put(four(() => wide(plate(rectP(-1, 1, y + 0.92, TOP), Array.from({ length: N }, (_, i) => win(i))), -1, 0, 0.4, 1.6)), M.floralRaw ||= Object.assign(M.floral.clone(), { onBeforeCompile: M.floral.onBeforeCompile, customProgramCacheKey: M.floral.customProgramCacheKey, map: raw(M.floral.map) }), 'clerestory');
  const pane = new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), D = new Color('#f4f8ff'), K = new Color('#ffd9a0').multiplyScalar(0.75); put(four(() => plate(rectP(-0.97, 0.97, 12.5, 13.5), [], -0.03)), pane, 'panes');
  const ring = Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * 6.2832) * 0.93, Math.sin(i / 40 * 6.2832) * 0.93]); put(fit(plate(rectP(-1, 1, -1, 1), [ring]).rotateX(Math.PI / 2).translate(0, TOP, 0), 0, 0, 0.4, 0.4), M.floralRaw, 'corners');
  const cap = new SphereGeometry(0.93, 32, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.7 / 0.93, 1).translate(0, TOP, 0), p = cap.attributes.position, uv = cap.attributes.uv; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)) || 1e-6, t = 1 - (i / 33 | 0) / 8, k = (1 - t) / r * 0.49; uv.setXY(i, 0.5 + p.getX(i) * k, 0.5 + p.getZ(i) * k); } put(cap, M.sun, 'domes');
  g.userData.update = () => { pane.color.copy(K).lerp(D, day.value); }; return g;
}
function raw(t) { const c = t.clone(); c.repeat.set(1, 1); c.needsUpdate = true; return c; }
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
