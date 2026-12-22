// The court's floor (ho15, ho98, ho101): cream marble slabs with amber veins, polished to a mirror, thin dark strips running lengthwise in pairs and
// singly. What it mirrors is worked out in the shader from the plan: the ceiling's panels, the rows of chandeliers as long warm streaks, the blue walls.
import { CanvasTexture, Group, Mesh, SRGBColorSpace } from 'three';
import { panels } from './ceiling.js';
import { sheet } from '../front-tiles.js';
import { level, join } from './geo.js';
import { glossy } from './light.js';
import { AISLE, BLK, FLOOR, LAMPS, LANTERNS, OUT, toWorld, TURN, UC } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-floor', name: { fa: 'کف مرمر صحن', en: 'Marble floor of the court' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 90.3, d: 98.8, h: 0.02 }, sources: ['refs ho15, ho98, ho101'], budget: { tris: 60, textures: 1 } };

const f = (v) => Number(v).toFixed(3), [X0, Z0] = toWorld(0, 0), W = OUT.u1 - OUT.u0, L = OUT.v1 - OUT.v0;
// the ceiling in small, for the mirror
const above = () => sheet(512, 512, (x, w, h) => { const X = (u) => (u - OUT.u0) / W * w, Y = (v) => (v - OUT.v0) / L * h, { out } = panels(); x.fillStyle = '#c4c8ce'; x.fillRect(0, 0, w, h); out.forEach((p, i) => { x.fillStyle = ['#66749c', '#a3a5a6', '#5f7f8c'][i % 3]; x.fillRect(X(p.u0), Y(p.v0), X(p.u1) - X(p.u0), Y(p.v1) - Y(p.v0)); }); for (const [u, v, s] of LANTERNS) { x.fillStyle = '#f2f5fa'; x.fillRect(X(u - s), Y(v - s), X(u + s) - X(u - s), Y(v + s) - Y(v - s)); x.fillStyle = '#4f86a8'; x.beginPath(); x.arc(X(u), Y(v), (X(s) - X(0)) * 0.75, 0, 7); x.fill(); } });
const near = (k) => { const { at: [a, d, n], off } = LAMPS[k], long = k === 's' || k === 'n'; return `lampNear(${long ? 'q.x' : 'q.y'}, ${long ? 'q.y' : 'q.x'}, ${f(a)}, ${f(d)}, ${f(n - 1)}, ${f(AISLE[k])}, ${f(off)})`; };
// noise, and the way back to the world for the direction of the eye; room-floor.js uses them too
export const HASH = `
float h2i(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float vni(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3.0 - 2.0 * q); return mix(mix(h2i(i), h2i(i + vec2(1, 0)), q.x), mix(h2i(i + vec2(0, 1)), h2i(i + vec2(1, 1)), q.x), q.y); }
vec3 inBack(vec3 p) { return vec3(p.x * ${Math.cos(TURN).toFixed(6)} - p.z * ${Math.sin(TURN).toFixed(6)} + ${f(X0)}, p.y + ${f(FLOOR)}, p.x * ${Math.sin(TURN).toFixed(6)} + p.z * ${Math.cos(TURN).toFixed(6)} + ${f(Z0)}); }`;
const HEAD = `
uniform sampler2D uAbove;
${HASH}
vec2 lampNear(float a, float b, float a0, float d, float n, float mid, float off) { return vec2(a - (a0 + d * clamp(floor((a - a0) / d + 0.5), 0.0, n)), b - (mid + (b > mid ? off : -off))); }
float strip(float x, float c, float w, float px) { return 1.0 - smoothstep(w * 0.5, w * 0.5 + px, abs(x - c)); }
vec3 mirrorIn(vec3 p, vec3 R) {
  float t = (11.6 - p.y) / max(R.y, 0.02); vec2 q = p.xz + R.xz * t; vec3 c;
  vec2 lo = vec2(${f(OUT.u0)}, ${f(OUT.v0)}), hi = vec2(${f(OUT.u1)}, ${f(OUT.v1)});
  bool block = q.x > ${f(BLK.u0)} && q.x < ${f(BLK.u1)} && q.y > ${f(BLK.v0)} && q.y < ${f(BLK.v1)};
  vec2 e = max(lo - q, q - hi); float o = max(e.x, e.y);
  vec3 wall = vec3(0.21, 0.28, 0.46);
  if (p.z > ${f(BLK.v1)} && R.z < 0.0) { float s = (${f(BLK.v1)} - p.z) / R.z, x = p.x + R.x * s - ${f(UC)}, y = R.y * s; if (abs(x) < 20.0) { wall = mix(vec3(0.30, 0.27, 0.22), vec3(1.0, 0.66, 0.20), exp(-pow(x / 3.4, 4.0)) * smoothstep(9.5, 6.0, y)); wall += uDay * vec3(0.7, 0.8, 0.95) * smoothstep(8.0, 9.0, y) * smoothstep(12.0, 11.0, y) * 0.6; } }
  if (o > 0.0 || block) c = wall; else c = texture2D(uAbove, vec2((q.x - lo.x) / ${f(W)}, 1.0 - (q.y - lo.y) / ${f(L)}), 2.4 + 0.06 * t).rgb * 0.95;
  // the chandeliers, 5.5 to 8.5 m up, drawn out towards the eye
  float tl = 7.0 / max(R.y, 0.02); q = p.xz + R.xz * tl; vec2 dir = normalize(R.xz + 1e-4), d = q.y > ${f(BLK.v1)} ? ${near('s')} : (q.y < ${f(BLK.v0)} ? ${near('n')}.xy : (q.x < 0.0 ? ${near('w')}.yx : ${near('e')}.yx));
  float al = dot(d, dir), ac = dot(d, vec2(-dir.y, dir.x)), sl = min(1.1 + 0.12 * tl, 2.0), sc = 0.95 + 0.012 * tl; c += vec3(1.75, 1.45, 1.05) * exp(-al * al / (sl * sl) - ac * ac / (sc * sc));
  return c;
}`;
const COLOR = `{
  vec2 q = vIn.xz; vec2 w2 = max(fwidth(q), vec2(1e-4)); float px = max(w2.x, w2.y), nearK = clamp(0.2 / px, 0.0, 1.0); vec2 sz = vec2(1.2, 0.6); vec2 k = floor(q / sz); k.x = floor(q.x / sz.x + 0.5 * mod(k.y, 2.0)); vec2 fr = vec2(q.x / sz.x + 0.5 * mod(k.y, 2.0) - k.x, q.y / sz.y - k.y), dd = min(fr, 1.0 - fr) * sz;
  float t = h2i(k + 300.0), a = t * 6.28, n = vni(mat2(cos(a), sin(a), -sin(a), cos(a)) * q * vec2(1.1, 3.4) + k * 3.1) + 0.5 * vni(q * 5.0 + k);
  float vein = (1.0 - smoothstep(0.0, 0.045, abs(n - 0.75))) * smoothstep(0.08, 0.03, px);
  vec3 s = mix(vec3(0.80, 0.77, 0.70), vec3(0.88, 0.87, 0.83), mix(0.5, t, nearK)); s = mix(s, vec3(0.62, 0.47, 0.30), vein * 0.34 * step(0.3, t)); s *= 0.94 + 0.10 * vni(q * 0.7);
  s *= 1.0 - 0.30 * max(1.0 - smoothstep(0.002, 0.002 + w2.x, dd.x), 1.0 - smoothstep(0.002, 0.002 + w2.y, dd.y)) * clamp(0.008 / px, 0.0, 1.0);
  bool ew = q.y > ${f(BLK.v1)} || q.y < ${f(BLK.v0)}; float x = ew ? q.y : q.x, mid = q.y > ${f(BLK.v1)} ? ${f(AISLE.s)} : (q.y < ${f(BLK.v0)} ? ${f(AISLE.n)} : (q.x < 0.0 ? ${f(AISLE.w)} : ${f(AISLE.e)})), half_ = q.y > ${f(BLK.v1)} ? 9.9 : (q.y < ${f(BLK.v0)} ? 8.0 : (q.x < 0.0 ? 8.9 : 11.4)), y = abs(x - mid), pw = ew ? w2.y : w2.x;
  float dark = max(max(strip(y, 2.9, 0.16, pw), strip(y, 3.9, 0.16, pw)), strip(y, half_, 0.34, pw)); s = mix(s, vec3(0.17, 0.18, 0.21), dark * 0.88);
  diffuseColor.rgb = s;
}`;
const END = `{ vec3 V = inDir(normalize(inBack(vIn) - cameraPosition)); float c0 = clamp(-V.y, 0.0, 1.0), fr = 0.05 + 0.80 * pow(1.0 - c0, 4.0); vec2 j = (vec2(vni(vIn.xz * 2.3), vni(vIn.xz * 2.3 + 40.0)) - 0.5) * 0.006; vec3 R = normalize(vec3(V.x + j.x, max(-V.y, 0.015), V.z + j.y));
  reflectedLight.indirectSpecular = vec3(0.0); reflectedLight.indirectDiffuse *= 1.0 - fr * 0.7; totalEmissiveRadiance += mirrorIn(vIn, R) * fr; }`;
export function* steps(ctx) {
  const t = new CanvasTexture(above()); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true;
  const m = glossy(ctx, { roughness: 0.4, env: 0 }, { key: 'floor', uniforms: { uAbove: { value: t } }, head: HEAD, color: COLOR, end: END });
  const g = new Group(), { u0, u1, v0, v1 } = OUT, B = BLK; g.name = 'inside-floor'; g.add(new Mesh(join([level(u0, u1, v0, B.v0, 0), level(u0, u1, B.back, v1, 0), level(u0, B.u0, B.v0, B.back, 0), level(B.u1, u1, B.v0, B.back, 0), level(UC - 3.4, UC + 3.4, B.back - 4.7, B.back, 0), level(UC - 10.1, UC - 7.3, B.back - 0.6, B.back, 0), level(UC + 7.3, UC + 10.1, B.back - 0.6, B.back, 0)]), m)); g.userData.floors = [...g.children]; yield; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
