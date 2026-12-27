// Which places of a scene a full run goes to, and how long its parts take: up to ten that differ (outside wide, court, inside, mirrors or water, the farthest, the
// fullest; the rest spread over the map, new kinds and floors first). The same places every time for the same scene, but for the fullest, which is counted in what stands.
import { prepare } from '../lib/sitemap/data.js';
import { frame, now } from './moves.js';
const OUT = ['garden', 'park', 'area', 'street', 'path', 'terrace', 'hill', 'court'], IN = ['hall', 'room'], WET = /mirror|pool|basin|fountain|qanat|آینه|آیینه|حوض|استخر|آب‌نما|فواره/i;
const d2 = (a, b) => Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]), size = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return Math.abs(a / 2); };

export function pick(map, era, eye, weight = () => 0, most = 10) {
  const M = prepare(map), all = []; let left = 0;
  for (const a of M.areas) {
    if (a.era && a.era !== era || !a.built || !a.go?.pos || a.go.fly || !Number.isFinite(a.go.pos[0]) || !Number.isFinite(a.go.pos[2])) { if (!a.era || a.era === era) left++; continue; }
    const go = { pos: a.go.pos, yaw: a.go.yaw ?? 0, pitch: a.go.pitch ?? 0, level: a.go.level ?? a.floors[0] };
    all.push({ id: a.id, fa: a.name.fa, en: a.name.en, kind: a.kind, floor: a.floors[0], shell: a.built === 'shell', pos: go.pos, go, A: size(a.P) });
  }
  const got = [], free = () => all.filter((a) => !got.some((g) => g.id === a.id || d2(g, a) < 6 && g.floor === a.floor));
  const take = (why, L, by) => { if (got.length >= most) return; const l = L.sort((a, b) => a.shell - b.shell || by(b) - by(a)); if (l[0]) got.push({ ...l[0], why }); };
  const E = { pos: eye };
  take('outside, wide', free().filter((a) => OUT.includes(a.kind) && a.kind !== 'court'), (a) => a.A); take('court', free().filter((a) => a.kind === 'court'), (a) => a.A);
  take('inside', free().filter((a) => IN.includes(a.kind)), (a) => a.A); take('mirrors or water', free().filter((a) => a.kind === 'water' || WET.test(`${a.fa} ${a.en}`)), (a) => a.A);
  take('the farthest', free(), (a) => d2(a, E)); take('the fullest', free().filter((a) => weight(a.pos) > 0), (a) => weight(a.pos));
  while (got.length < most && free().length) take('', free(), (a) => Math.min(...got.map((g) => d2(g, a))) * (got.some((g) => g.kind === a.kind) ? 1 : 1.6) * (got.some((g) => g.floor === a.floor) ? 1 : 1.6));
  return { places: got.map(({ shell, A, pos, ...g }) => g), of: all.length, left };
}

// triangles that stand within 25 m of a place, from what has been drawn at least once (three.js knows its bounds then); read in slices
export async function weigher(scene) {
  const L = [], todo = [scene]; let t = now();
  while (todo.length) { const o = todo.pop(); if (!o.visible) continue; todo.push(...o.children); const g = o.geometry, s = o.isInstancedMesh ? o.boundingSphere : g?.boundingSphere;
    if (o.isMesh && s && s.radius < 60) { const c = s.center.clone().applyMatrix4(o.matrixWorld), n = (g.index?.count ?? g.attributes.position?.count ?? 0) / 3 * (o.isInstancedMesh ? o.count : 1); if (Number.isFinite(c.x)) L.push([c.x, c.z, n]); } if (now() - t > 6) { await frame(); t = now(); } }
  return (p) => L.reduce((s, [x, z, n]) => s + (Math.hypot(x - p[0], z - p[2]) < 25 ? n : 0), 0);
}

// seconds each part takes (a jump: as those before it did); said beforehand and counted down
export const TAKES = { opening: 22, in: 8, place: 32, fly: 18, high: 62, night: 20, weather: 24, map: 14, again: 16, back: 16, state: 35 };
export const stepsOf = (places, has, only) => (only ? ['opening', 'in', only] : ['opening', 'in', ...places.map((_, i) => `place ${i}`), 'fly', 'high', has.clock && 'night', has.clock && 'weather', has.map && 'map', 'again', 'back', has.eras && 'state']).filter(Boolean);
export const lasts = (steps, slower = 1) => steps.reduce((s, k) => s + TAKES[k.split(' ')[0]] * slower, 0);
export const MINUTES = Math.round(lasts(stepsOf(Array(10).fill(0), { clock: 1, map: 1, eras: 1 })) / 60);   // the longest there is, for /phone/
