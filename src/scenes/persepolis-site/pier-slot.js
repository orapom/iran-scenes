// The slots of the mud-brick walls, as real recesses. The one like an ARROW, head up: the Treasury's, off the 1953 report's drawing (fig. 69 A: M): shaft 13 cm wide, head 22 cm wide and 29.5 cm high, 1.88 m from lip to point, 53 cm deep and blind behind (the text, p. 158: 10 to 16 cm wide,
// 50 to 57 deep, "1.30 to 1.50 m high": on the drawing the upright part between head and sloping foot is 1.33 m); its foot rises 25.5 cm from the lip to the back. The plain SLIT: for loopholes whose shape nobody tells.
// A slot is narrower than one point of the sun's shadow pictures, so its light is worked out in the shader: from each point inside, the ray to the sun is followed to the wall's face; if it meets the opening there, the sun shines in. The sky's light fades with the depth.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';

export const ARROW = { w: 0.13, h: 1.88, head: 0.22, tip: 0.295, deep: 0.53, foot: 0.255 }, SLIT = { w: 0.12, h: 1.1, head: 0, tip: 0, deep: 0.6, foot: 0.12 };
export const WALL = 0, OCHRE = 1, FILL = 2;   // what the inside wears: the wall's own coat, ochre paint, ochre paint with the opening stopped by rubble
export const halfOf = (o) => Math.max(o.w, o.head) / 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rnd = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export class Slots {
  constructor() { this.p = []; this.n = []; this.s = []; this.a = []; this.k = []; this.o = []; }
  // one slot: at(s, y, d) -> a place, s along the wall from the slot's middle, y the height, d the depth into the wall; its lip at y0; wall: the SB that takes the bits of the wall's face beside an arrow's head and shaft
  cut(at, y0, { shape = ARROW, kind = WALL, stop = 0.12, wall = null, seed = 1 } = {}) {
    const { w, h, head, tip, deep, foot } = shape, a = w / 2, b = head / 2, H = halfOf(shape), t = h - tip, D = kind === FILL ? stop + 0.1 : deep, up = foot * D / deep;
    const O = sub(at(0, y0, 0), at(0, y0, 1)), l = Math.hypot(...O), out = O.map((v) => v / l), e = sub(at(1, y0, 0), at(0, y0, 0)), T = [out[2], 0, -out[0]], sg = Math.sign(dot(e, T)) || 1;
    const face = (P, n, c = kind) => { const Q = P.map(([s, y, d]) => at(s, y0 + y, d)), nw = sub(at(n[0], y0 + n[1], n[2]), at(0, y0, 0)), ln = Math.hypot(...nw), N = nw.map((v) => v / ln), flip = dot(cross(sub(Q[1], Q[0]), sub(Q[2], Q[0])), N) < 0; for (let i = 1; i < P.length - 1; i++) for (const j of flip ? [0, i + 1, i] : [0, i, i + 1]) { this.p.push(...Q[j]); this.n.push(...N); this.s.push(0.5, 0); this.a.push(P[j][0] * sg, P[j][1], P[j][2], c); this.k.push(a, b, t, h); this.o.push(...out); } };
    if (head && wall) for (const s of [-1, 1]) { const W = (P) => wall.q(...P.map(([x, y]) => at(s * x, y0 + y, 0)), out, 0.5, 0); W([[a, 0], [b, 0], [b, t], [a, t]]); W([[b, t], [b, h], [0, h], [0, h]]); }
    for (const s of [-1, 1]) { face([[s * a, 0, 0], [s * a, up, D], [s * a, t, D], [s * a, t, 0]], [-s, 0, 0]); if (head) { face([[s * a, t, 0], [s * b, t, 0], [s * b, t, D], [s * a, t, D]], [0, 1, 0]); face([[s * b, t, 0], [0, h, 0], [0, h, D], [s * b, t, D]], [-s * tip, -b, 0]); } }
    if (!head) face([[-a, h, 0], [a, h, 0], [a, h, D], [-a, h, D]], [0, -1, 0]);
    face([[-a, 0, 0], [a, 0, 0], [a, up, D], [-a, up, D]], [0, D, -up]);
    if (kind !== FILL) { face([[-a, up, D], [a, up, D], [a, t, D], [-a, t, D]], [0, 0, -1]); if (head) face([[-b, t, D], [b, t, D], [0, h, D]], [0, 0, -1]); return this; }
    // the stopping: rough stones laid up in the opening, each its own size, some way back from the face
    let y = up * 0.4, i = 0; while (y < h - 0.02) { const q = Math.min(h - y, 0.09 + 0.1 * rnd(seed * 3.1 + i)), m = rnd(seed + i * 1.7) < 0.35 ? (rnd(seed * 5 + i) - 0.5) * a * 0.7 : null; for (const [s0, s1] of m === null ? [[-a, a]] : [[-a, m], [m, a]]) { const d = stop + 0.07 * rnd(seed * 7 + i + s0 * 9), g = 0.016, v = (n) => d + 0.03 * (rnd(seed + i * 3 + n + s0) - 0.5); if (s1 - s0 < 0.045) continue;
      const c = [[s0 + g, y + g, v(1)], [s1 - g, y + g, v(2)], [s1 - g, y + q - g, v(3)], [s0 + g, y + q - g, v(4)]], r = [[s0, y, D], [s1, y, D], [s1, y + q, D], [s0, y + q, D]], N = [[0, -1, -0.4], [1, 0, -0.4], [0, 1, -0.4], [-1, 0, -0.4]]; face(c, [0, 0, -1], FILL + 0.2 + 0.7 * rnd(seed * 2 + i + s0)); for (let j = 0; j < 4; j++) face([c[j], c[(j + 1) % 4], r[(j + 1) % 4], r[j]], N[j], FILL + 0.1); } y += q; i++; }
    return this;
  }
  get tris() { return this.p.length / 9; }
  build() { const g = new BufferGeometry(); for (const [k, v, n] of [['position', this.p, 3], ['normal', this.n, 3], ['aS', this.s, 2], ['aL', this.a, 4], ['aK', this.k, 4], ['aO', this.o, 3]]) g.setAttribute(k, new Float32BufferAttribute(v, n)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
}
// the wall's own material (gate-ground.js's plaster, in whichever light) for the inside of its slots: made for this alone, it is changed here
export function slotLook(m, { ochre = [0.50, 0.245, 0.13] } = {}) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey, f = (x) => Number(x).toFixed(3);
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('pier-slot: the shared plaster has changed its shape'); return s.replace(a, b); };
    sh.vertexShader = swap(swap(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec4 aL, aK; attribute vec3 aO; varying vec4 vL9, vK9; varying vec3 vO9;'), '#include <begin_vertex>', '#include <begin_vertex>\nvL9 = aL; vK9 = aK; vO9 = mat3(modelMatrix) * aO;');
    let s = swap(sh.fragmentShader, '#include <common>', `#include <common>
      varying vec4 vL9, vK9; varying vec3 vO9;
      // the sun through the opening: 1 where the ray from this point leaves the wall inside the slot's outline; out: where it leaves
      float slotSun(vec3 L, vec3 P, out vec3 Q) { vec3 O = normalize(vO9), T = vec3(O.z, 0.0, -O.x); float ln = dot(L, O), d = max(vL9.z, 0.0); Q = P; if (ln < 0.02) return 0.0; float t = d / ln; Q = P + L * t + O * 0.15;
        vec2 q = vec2(abs(vL9.x + dot(L, T) * t), vL9.y + L.y * t); float e = 0.002 + 0.006 * t, a = vK9.x; if (q.y > vK9.z && vK9.y > 0.0) a = vK9.y * (vK9.w - q.y) / (vK9.w - vK9.z);
        return smoothstep(-e, e, a - q.x) * smoothstep(-e, e, q.y) * smoothstep(-e, e, vK9.w - q.y); }`);
    s = swap(s, 'diffuseColor.rgb *= c;', `{ float kd = floor(vL9.w + 0.001), id9 = fract(vL9.w); vec2 q9 = vL9.xy + vL9.zz * vec2(1.0, 0.3); if (kd > 0.5) c = vec3(${ochre.map(f).join(', ')}) * (0.82 + 0.36 * NZ(q9 * 0.9 + vWp.xz * 0.13).g) * (0.9 + 0.2 * NZ(q9 * 4.1).r);
        if (kd > 1.5 && id9 > 0.05) { c = mix(vec3(0.43, 0.405, 0.36), vec3(0.60, 0.555, 0.47), fract(id9 * 7.3)) * (0.75 + 0.5 * NZ(vL9.xy * 1.9 + id9 * 9.0).r); if (id9 < 0.15) c *= 0.55; } bump *= 0.4; }
      diffuseColor.rgb *= c;`);
    if (s.includes('taShadow(vWp, taN)')) s = s.replace('taShadow(vWp, taN)', 'slotMap9()').replace('#include <common>', '#include <common>\nfloat slotMap9();').replace('void main() {', '#if NUM_DIR_LIGHTS > 0\nfloat slotMap9() { vec3 Q; slotSun(taSun, vWp, Q); return taShadow(Q, normalize(vO9)); }\n#else\nfloat slotMap9() { return 1.0; }\n#endif\nvoid main() {');
    s = swap(s, 'vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;', `{ vec3 Q9; float d9 = max(vL9.z, 0.0), w9 = max(vK9.x, vK9.y * step(vK9.z, vL9.y)) * 2.0, sky9 = 0.32 + 0.68 * (1.0 - d9 / sqrt(d9 * d9 + 1.6 * w9 * w9)), sun9 = 1.0;
        #if NUM_DIR_LIGHTS > 0
          sun9 = slotSun(normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz), vWp, Q9);
        #endif
        reflectedLight.directDiffuse *= max(sun9, 0.1 * sky9); reflectedLight.indirectDiffuse *= sky9; reflectedLight.directSpecular *= sun9; reflectedLight.indirectSpecular *= sky9; }
      vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;`);
    sh.fragmentShader = s;
  };
  m.customProgramCacheKey = () => ck.call(m) + '-slot' + ochre.join('_'); return m;
}
export const meta = {
  id: 'persepolis-site/pier-slot', name: { fa: 'شیار پیکانی دیوار خشتی', en: 'The arrow-shaped slot of a mud-brick wall' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 2.86, d: 0.6, h: 3 }, sources: ['places/persepolis-site/NOTES.md#the-slots'], budget: { tris: 60 },
};
// one pier with its slot, for the part viewer
export async function build() {
  const [{ Group }, { SB }, { SOUTH }, { sheet }] = await Promise.all([import('three'), import('./tachara-geo.js'), import('./edge-light.js'), import('./pier-face.js')]), g = new Group(), w = new SB(), s = new Slots(), at = (u, y, d) => [u, y, -d], M = { foot: 0, top: 10 };
  sheet(w, at, [0, 0, 1], -1.43, 1.43, 0, 3, [{ c: 0, y: 0.5, shape: ARROW }], s); g.add(new Mesh(w.build(), SOUTH.ground('plaster', M)), new Mesh(s.build(), slotLook(SOUTH.ground('plaster', M)))); return g;
}
