// The Green Palace's materials, computed: the Khamseh stone of the walls (blocks of pink, buff and grey-green, each with its own drift of dark green veins:
// green-palace-023, 126, 141), the green marble of the dado, the warm carved marble of columns and surrounds, white marble for reliefs and lions, the black
// boarded eave, the pale green sheet roof, cream ironwork, stone pavers. On the White Palace's shader (white-palace/stone.js).
import { DoubleSide } from 'three';
import { stoneMk as mk, materials as white } from '../white-palace/stone.js';
import { POSTS, TURN, ORIGIN, FLOOR_Y } from './plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-stone', name: { fa: 'سنگ سبز خمسه و دیگر مواد کاخ سبز', en: 'Khamseh stone and the Green Palace\'s other materials' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/NOTES.md#green-palace', 'places/saadabad-palace/refs/green-palace (004, 005, 023, 097, 126, 141, 142)'],
};
// one block's stone: tone from its number, veins drawn by a noise laid at the block's own slant
const STONE = `vec3 rock(vec2 p, vec2 id, float k) { float a = h11(id + 3.0), b = h11(id + 9.0), t = (h11(id + 17.0) - 0.5) * 2.2 + 0.5, cs = cos(t), sn = sin(t); vec2 q = mat2(cs, -sn, sn, cs) * p + id * vec2(0.37, 0.71);
  float w = texture2D(uN, q * vec2(0.11, 0.30)).g, v = texture2D(uN, q * vec2(0.17, 0.50) + w * 0.22).r, v2 = texture2D(uN, q * vec2(0.33, 1.05) + w * 0.30).g, g = texture2D(uN, q * 1.7).b;
  vec3 pink = vec3(0.80, 0.60, 0.48), buff = vec3(0.80, 0.72, 0.52), grn = vec3(0.60, 0.63, 0.48), c = a < 0.40 ? mix(buff, pink, b) : a < 0.74 ? mix(buff, grn, b) : mix(pink, grn, b * 0.8);
  c = mix(c, mix(buff, grn, 0.5) * 1.12, smoothstep(0.45, 0.65, w) * 0.55); float ln = 1.0 - smoothstep(0.0, 0.045, abs(v - 0.47)), l2 = 1.0 - smoothstep(0.0, 0.05, abs(v2 - 0.52)), m = smoothstep(0.35, 0.62, h11(id + 23.0) * 0.55 + w * 0.6);
  c = mix(c, vec3(0.16, 0.21, 0.17), ln * (0.22 + 0.42 * m) * k); c = mix(c, vec3(0.20, 0.25, 0.21), l2 * m * 0.60 * k); c = mix(c, vec3(0.55, 0.33, 0.24), smoothstep(0.62, 0.80, v2) * 0.35 * (1.0 - m)); return c * (0.80 + 0.20 * g) * (0.74 + 0.36 * h11(id + 31.0)); }
vec2 bid(vec2 p, vec2 s, float j) { vec2 q = p / s; float r = floor(q.y); q.x += h11(vec2(r, 7.0)); float c = floor(q.x), f = q.x - c; if (f < (h11(vec2(c, r)) - 0.5) * j) c -= 1.0; else if (f > 1.0 + (h11(vec2(c + 1.0, r)) - 0.5) * j) c += 1.0; return vec2(c, r); }`;
const AGE = 'float st = texture2D(uN, vec2(p.x * 0.45, p.y * 0.035)).b; ';
// After dark: the four posts' lanterns (terrace.js) and the loggias' lamps, each falling off with distance and with the stone's own slope (so joints, carving and
// corners read), the lamp over the door, and a faint cool light of moon and sky from above. No night photo of this palace was found (NOTES.md): the lanterns' warmth is night-001's.
const POST_L = POSTS.map(([x, z]) => [x, 3.2, z, 22]), LOG_L = [[11.6, 7.4, -8.3, 7], [-11.6, 7.4, -8.3, 7]], f1 = (v) => v.toFixed(4);
const own = (v) => `vec3(${v}.x * ${f1(Math.cos(TURN))} - ${v}.z * ${f1(Math.sin(TURN))}, ${v}.y, ${v}.x * ${f1(Math.sin(TURN))} + ${v}.z * ${f1(Math.cos(TURN))})`;   // site -> the building's frame (the lions and reliefs are meshes of their own, so not vLp)
const LAMP = `if (uNight > 0.001) { vec3 wn = inverseTransformDirection(normal, viewMatrix), wp = (vec4(-vViewPosition, 0.0) * viewMatrix).xyz + cameraPosition - vec3(${f1(ORIGIN[0])}, ${f1(FLOOR_Y)}, ${f1(ORIGIN[1])}), ln = ${own('wn')}, lp = ${own('wp')}, q; float k = 0.0, d2;
  ${[...POST_L, ...LOG_L].map(([x, y, z, s]) => `q = vec3(${f1(x)}, ${f1(y)}, ${f1(z)}) - lp; d2 = dot(q, q); k += ${f1(s)} * max(0.0, dot(ln, q) * inversesqrt(d2) * 0.92 + 0.08) / (3.0 + d2);`).join('\n  ')}
  k *= 1.0 - step(9.25, lp.y) * smoothstep(-0.1, 0.1, ln.y); q = lp - vec3(0.0, 4.6, 12.0); k += 0.9 / (1.0 + dot(q, q));   // the eave keeps the lanterns off the roof
  totalEmissiveRadiance += diffuseColor.rgb * uNight * vLit.x * (vec3(1.0, 0.82, 0.60) * (k / (1.0 + 0.45 * k)) + vec3(0.90, 0.94, 1.0) * (0.075 + 0.05 * max(0.0, dot(ln, vec3(0.62, 0.55, -0.56))))); }`;
let M = null;
export function materials() {
  if (M) return M; const W = white(), o = { local: false, emis: LAMP };
  M = {
    wall: mk({ color: 0xffffff, roughness: 0.52 }, `vec2 s = vec2(0.66, 0.292), b = blocks(p, s, 0.005, 0.7), id = bid(p, s, 0.7); c = rock(p, id, 1.0); ${AGE}c = mix(c, c * vec3(0.66, 0.64, 0.58), smoothstep(0.52, 0.78, st) * 0.30); c = mix(c, c * 0.62, b.y * 0.32); bumpH = b.x * 0.001 - b.y * 0.002 + n3 * 0.001; washK = 0.0;`, { ...o, head: STONE }),
    // the same stone in long carved pieces: frieze, mouldings, arches
    trim: mk({ color: 0xffffff, roughness: 0.55 }, `c = rock(p * 0.8, floor(vec2(p.x / 1.15, p.y / 0.6)) + 41.0, 0.55); c = mix(c, vec3(0.72, 0.60, 0.43), 0.40); ${AGE}c = mix(c, c * vec3(0.60, 0.57, 0.50), smoothstep(0.50, 0.76, st) * 0.4); bumpH = n3 * 0.0015; washK = 0.0;`, { ...o, head: STONE }),
    warm: mk({ color: 0xcfae86, roughness: 0.45 }, `float v = texture2D(uN, vec2(p.x * 0.42 + n2 * 0.4, p.y * 0.26 + n1 * 0.2)).g, w = texture2D(uN, vec2(p.x * 1.1 + v * 0.5, p.y * 0.8)).b; c *= 0.80 + 0.42 * v; c = mix(c, vec3(0.70, 0.62, 0.47), smoothstep(0.45, 0.70, w) * 0.6); c = mix(c, vec3(0.24, 0.19, 0.13), smoothstep(0.66, 0.84, v * 0.5 + w * 0.5) * 0.45); washK = 0.0;`, o),
    dado: mk({ color: 0xb3bfae, roughness: 0.48 }, `vec2 b = blocks(p, vec2(0.72, 0.302), 0.006, 0.6); float v = texture2D(uN, vec2(p.x * 0.3 + n2 * 0.2, p.y * 0.12)).g; c *= 0.74 + 0.34 * b.x * 0.6 + 0.30 * v + 0.12 * (n3 - 0.5); c = mix(c, vec3(0.44, 0.40, 0.30), smoothstep(0.60, 0.80, texture2D(uN, vec2(p.x * 0.8, p.y * 0.06)).b) * 0.30); c = mix(c, vec3(0.36, 0.40, 0.36), smoothstep(0.35, 0.0, vLp.y) * 0.25); c = mix(c, c * 0.5, b.y * 0.7); bumpH = -b.y * 0.004; washK = 0.0;`, o),
    marble: mk({ color: 0xded9cd, roughness: 0.42 }, 'c *= 0.90 + 0.16 * (n2 - 0.5) + 0.10 * (n3 - 0.5); c = mix(c, c * vec3(0.72, 0.69, 0.62), (1.0 - vLit.x) * 0.9); washK = 0.0;', o),
    eave: mk({ color: 0x2c2725, roughness: 0.62 }, 'float w = max(fwidth(p.y) + fwidth(p.x), 1e-4), d = abs(fract(p.y / 0.21) - 0.5) * 0.21; c *= 0.82 + 0.36 * n2; c *= 1.0 - 0.6 * (1.0 - smoothstep(0.004, 0.004 + w, 0.105 - d)) * min(1.0, 0.012 / w); washK = 0.0;', o),
    roof: mk({ color: 0xb9c6aa, roughness: 0.6, metalness: 0.1 }, `float w = max(fwidth(p.x), 1e-4), d = (0.5 - abs(fract(p.x / 0.60) - 0.5)) * 0.60; float s = (1.0 - smoothstep(0.016, 0.016 + w, d)) * min(1.0, 0.032 / w); c *= 0.84 + 0.34 * (n1 - 0.5) + 0.24 * (n2 - 0.5) + 0.14 * h11(vec2(floor(p.x / 0.60 + 0.5), 3.0)); ${AGE}c = mix(c, vec3(0.50, 0.50, 0.40), smoothstep(0.5, 0.8, st) * 0.35); c = mix(c, c * 0.62, s); bumpH = s * 0.02; washK = 0.0;`, o),
    tile: mk({ color: 0x7d9580, roughness: 0.6 }, 'c *= 0.75 + 0.5 * n2; washK = 0.0;', o),
    bars: mk({ color: 0xcfc3a8, roughness: 0.5, side: DoubleSide }, 'c *= 0.92 + 0.16 * (n2 - 0.5); washK = 0.0;', o),
    coffer: mk({ color: 0x1c1a1a, roughness: 0.5 }, `vec2 q = p / 0.36; q.y *= 1.1547; q.x += 0.5 * mod(floor(q.y / 1.0), 2.0) * 0.0; vec2 r = vec2(1.0, 1.7320508), h = r * 0.5, a = mod(q, r) - h, e = mod(q - h, r) - h, g = dot(a, a) < dot(e, e) ? a : e; float hx = 0.5 - max(abs(g.x), dot(abs(g), vec2(0.5, 0.8660254))); float w = max(fwidth(q.x) + fwidth(q.y), 1e-4); bumpH = 0.012 * smoothstep(0.03, 0.09, hx) - 0.008 * smoothstep(0.16, 0.20, hx); c *= 0.8 + 0.9 * (1.0 - smoothstep(0.03, 0.05 + w, hx)); washK = 0.0;`, o),
    paver: mk({ color: 0xa59b8a, roughness: 0.86 }, 'vec2 b = blocks(p, vec2(0.92, 0.36), 0.009, 0.7); c *= 0.80 + 0.28 * b.x + 0.22 * (n1 - 0.5) + 0.20 * (n2 - 0.5) + 0.12 * (n3 - 0.5); c = mix(c, c * 0.52, b.y * 0.8); bumpH = n3 * 0.003 - b.y * 0.004; washK = 0.0;', o),
    pool: mk({ color: 0x2f9e9c, roughness: 0.5 }, 'c *= 0.85 + 0.3 * n2; washK = 0.0;', o),
    clear: mk({ color: 0x9fb0ae, roughness: 0.08, transparent: true, opacity: 0.22, depthWrite: false, side: DoubleSide }, 'washK = 0.0;', o),
    lawn: W.lawn, glass: mk({ color: 0xe6e2d4, roughness: 0.3 }, 'float w = fwidth(p.x) * 7.0, f = 0.5 + 0.5 * sin(p.x * 31.0 + 6.0 * texture2D(uN, vec2(p.x * 0.35, p.y * 0.006)).g); f = mix(f, 0.5, clamp(w, 0.0, 1.0)); c *= (0.52 + 0.24 * f) * (0.86 + 0.22 * n2); washK = 0.0;', { local: false, emis: 'totalEmissiveRadiance += vec3(0.9, 0.95, 1.0) * uSkyC.g * (0.02 + 0.22 * pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.0));' }), dark: W.dark, iron: W.iron, lamp: W.lamp, gilt: W.gilt,
  };
  return M;
}
export function build() { return materials().wall; }
