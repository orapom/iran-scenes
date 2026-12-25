// Floors of trodden earth from the shared grounds (src/lib/ground.js, 'earth'), under this place's own light: real heights of grit with the sun's small shadows, and a map of where dust and dry grass gather
// (the walls' feet) and where feet go. The place's own soil (ground-grain.js) stays wherever nothing is told about its use, and whenever no renderer is at hand (the part viewer's list).
import { groundMaterial, field } from '../../lib/ground.js';
import { grainCtx } from './ground-grain.js';
import { taPlain } from './tachara-ground.js';
import { toSite } from './frame.js';

let R = null; export const groundCtx = (ctx) => { R = ctx.renderer || R; grainCtx(R); };
const at = ([x, z]) => { const p = toSite(x, 0, z); return [p.x, p.z]; };
// rects: the rooms [x0, x1, z0, z1], terrace metres: their sides are walls; paths: { line: [[x, z], ...], w, k }; grow: the same, where dry grass stands besides
export function useMap(rects, { paths = [], grow = [], reach = 1.0, strip = 1.1, thick = 0.95 } = {}) {
  const walls = rects.flatMap(([a, b, c, d]) => [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]].map((l) => l.map(at))), P = walls.flat(), m = 3;
  const box = [Math.min(...P.map((p) => p[0])) - m, Math.min(...P.map((p) => p[1])) - m, Math.max(...P.map((p) => p[0])) + m, Math.max(...P.map((p) => p[1])) + m], L = (q) => ({ ...q, line: q.line.map(at) });
  return field({ box, walls, paths: paths.map(L), grow: [...walls.map((line) => ({ line, w: strip, k: thick })), ...grow.map(L)], reach, seed: 11 });
}
// light: the caller's own (m) => m; old: what is laid where the shared ground cannot be made
export function usedEarth(light, map, old, { kind = 'earth', clean = 0, ...look } = {}) {
  if (!R) return old(); const m = light(taPlain(0xffffff, 1)); m.polygonOffset = false; const g = groundMaterial({ renderer: R }, kind, { material: m, field: map, tint: [1.25, 1.13, 0.96], green: 0.12, grass: [[0.5, 0.42, 0.28], [0.2, 0.215, 0.085]], ...look });
  // clean: a floor that is swept: the moss and black dirt of the shared worn lime, read off a ruin, taken back to this share
  if (clean) { const own = g.onBeforeCompile, ck = g.customProgramCacheKey; g.onBeforeCompile = (sh, r) => { own(sh, r); const a = sh.fragmentShader, put = (t, x, y) => { const n = t.replace(x, y); if (n === t) throw new Error('ground-used: the shared lime floor has changed its shape'); return n; }, k = (1 - clean).toFixed(2); let b = put(a, 'c * vec3(0.48, 0.47, 0.40), min(0.9, g *', `c * vec3(0.72, 0.69, 0.63), min(0.9, ${k} * g *`); b = put(b, 'bare * 0.72', `bare * ${k}`); b = put(b, '(s2.b - 0.5) * 0.17', '(s2.b - 0.5) * 0.07'); b = put(b, 'vec3(1.05, 0.985, 0.90)', 'vec3(1.02, 0.995, 0.965)');
    b = put(b, 'vec3 c = A.rgb * A.rgb; vec2 lean = (B.xy * 2.0 - 1.0) * GDB;', '$& { vec3 lo = textureLod(gdA, us, 7.0).rgb, me = textureLod(gdA, us, 11.0).rgb; c *= mix(vec3(1.0), me * me / max(lo * lo, 0.05), 0.8); }');   // the skin's own stains of a hand to a stride, which the eye takes for a pattern
    sh.fragmentShader = b; }; g.customProgramCacheKey = () => ck.call(g) + '-clean' + clean; }
  return g;
}
export const meta = {
  id: 'persepolis-site/ground-used', name: { fa: 'خاک پاخوردهٔ کف اتاق‌ها', en: 'Trodden earth of the rooms\' floors' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#the-grounds-colours'],
};
