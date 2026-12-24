// What the mirror work looks into: each mirrored room taken once out of this scene itself, from its middle, by day and by night (make-rooms-seen.mjs), with its lamps and windows at their true strength.
// One small picture a room (rooms-seen/<room>.js): all directions laid flat as an octahedron, four times, sharper to softer: as one pane shows the room, as a hand's breadth of panes does, as a wall does.
//   rooms.tex(room)   a uniform holding the picture; until it has come, a plain grey one (it is fetched when a material of that room is first drawn)
//   SEEN(room)        GLSL: vec3 seen(vec3 p, vec3 r, float soft, float night): the light that meets a point p of the room from direction r; soft 0 .. 3
import { DataTexture, LinearFilter, Texture } from 'three';
import { DZ, PIERS, SOUTH } from './inner-plan.js';

export const TOP = 8, SIZES = [192, 64, 32, 32], PLACE = [[1, 1], [195, 1], [195, 67], [229, 67]], W = 262, H = 388, HALF_H = 194, SOFT = [0.0, 0.11, 0.27, 0.55];
// box: the room's true size (rays meet its walls where they stand); at: where the picture was taken from. The western hall of piers is the eastern one's mirror image and looks into the same picture
export const ROOMS = {
  hall: { box: [[-SOUTH.x, 0, SOUTH.z1], [SOUTH.x, 9.6, SOUTH.z0]], at: [0, 3.2, -21 + DZ] },
  pier: { box: [[PIERS.x0, 0, PIERS.zn], [PIERS.x1, PIERS.top, PIERS.zs]], at: [17.1, 3.4, PIERS.ax], fold: true },
  tomb: { box: [[-4.6, 0, -7], [4.6, 12.5, 5.2]], at: [0, 2.7, 1.9] },
};
const LOAD = { hall: () => import('./rooms-seen/hall.js'), pier: () => import('./rooms-seen/pier.js'), tomb: () => import('./rooms-seen/tomb.js') }, CACHE = new Map();
export function seenTexture(room) {
  if (CACHE.has(room)) return CACHE.get(room); const g = new DataTexture(new Uint8Array([62, 62, 60, 255]), 1, 1); g.needsUpdate = true; const u = { value: g }; CACHE.set(room, u);
  LOAD[room]().then(async (m) => { const im = new Image(); im.src = m.default; await im.decode(); const t = new Texture(im); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; u.value = t; }); return u;
}
const f = (v) => Number(v).toFixed(4), v3 = (a) => `vec3(${a.map(f).join(', ')})`;
export const SEEN = (room) => { const { box: [a, b], at, fold } = ROOMS[room]; return `uniform sampler2D uSeen;
  vec3 seenAt(vec2 o, float i, float h) { vec4 k = i < 0.5 ? vec4(${PLACE[0].map(f)}, ${f(SIZES[0])}, 0.0) : i < 1.5 ? vec4(${PLACE[1].map(f)}, ${f(SIZES[1])}, 0.0) : i < 2.5 ? vec4(${PLACE[2].map(f)}, ${f(SIZES[2])}, 0.0) : vec4(${PLACE[3].map(f)}, ${f(SIZES[3])}, 0.0); vec3 c = texture2D(uSeen, (k.xy + o * k.z + vec2(0.0, h)) / vec2(${f(W)}, ${f(H)})).rgb; return c * c * ${f(TOP)}; }
  vec3 seenDir(vec3 d, float soft, float n) { d /= abs(d.x) + abs(d.y) + abs(d.z); vec2 o = d.y >= 0.0 ? d.xz : (1.0 - abs(d.zx)) * vec2(d.x >= 0.0 ? 1.0 : -1.0, d.z >= 0.0 ? 1.0 : -1.0); o = o * 0.5 + 0.5; soft = clamp(soft, 0.0, 2.999); float i = floor(soft), k = soft - i, h = n > 0.5 ? ${f(HALF_H)} : 0.0; vec3 c = mix(seenAt(o, i, h), seenAt(o, i + 1.0, h), k);
    if (n > 0.02 && n < 0.98) { vec3 e = mix(seenAt(o, i, ${f(HALF_H)} - h), seenAt(o, i + 1.0, ${f(HALF_H)} - h), k); c = mix(c, e, n > 0.5 ? 1.0 - n : n); } return c; }
  // one step of softness only (i: 0, 1, 2 or 3): half the price
  vec3 seenStep(vec3 d, float i, float n) { d /= abs(d.x) + abs(d.y) + abs(d.z); vec2 o = d.y >= 0.0 ? d.xz : (1.0 - abs(d.zx)) * vec2(d.x >= 0.0 ? 1.0 : -1.0, d.z >= 0.0 ? 1.0 : -1.0); o = o * 0.5 + 0.5; vec3 c = seenAt(o, i, n > 0.5 ? ${f(HALF_H)} : 0.0); if (n > 0.02 && n < 0.98) c = mix(c, seenAt(o, i, n > 0.5 ? 0.0 : ${f(HALF_H)}), n > 0.5 ? 1.0 - n : n); return c; }
  vec3 seenTo(vec3 p, vec3 r) { ${fold ? 'float sx = p.x < 0.0 ? -1.0 : 1.0; p.x *= sx; r.x *= sx;' : ''} vec3 a = ${v3(a)}, b = ${v3(b)}, q = clamp(p, a + 0.02, b - 0.02), t = abs((mix(a, b, step(0.0, r)) - q) / (abs(r) + 1e-4)); return q + r * min(t.x, min(t.y, t.z)) - ${v3(at)}; }
  vec3 seen(vec3 p, vec3 r, float soft, float n) { return seenDir(seenTo(p, r), soft, n); }`; };
