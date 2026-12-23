// Light by night. Today: the floodlights' housings at the foot of the walls (the light itself is in the masonry's material).
// The old city: bowls of fire on brick stands before the gates and altars, and torches along the ways: flames as sprites
// that lick and flicker, with a glow on the ground.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, InstancedBufferGeometry, InstancedBufferAttribute, Mesh, ShaderMaterial, AdditiveBlending, BoxGeometry, MeshStandardMaterial, Object3D, Color } from 'three';
import { Mason, M } from './mason.js';
import { U } from './shade.js';
import { ALTARS } from './courts.js';
import { hearthOf } from './altar.js';
import { SIDES, sideFrame } from './ziggurat-measures.js';
import { place } from './footing.js';
import { STAGES } from './ziggurat-measures.js';
import { CLIMB } from './ziggurat-complete.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/fires', name: { fa: 'آتشدان‌ها و چراغ‌ها', en: 'Fire bowls and lamps' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 0.9, d: 0.9, h: 2 }, sources: ['NOTES.md#night'], budget: { tris: 12000 },
};
const quad = (w, h, y) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-w / 2, y, 0, w / 2, y, 0, w / 2, y + h, 0, -w / 2, y + h, 0], 3)); g.setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
function sprites(list, flat) {   // list: [x, y, z, size]
  const b = quad(1, 1, flat ? -0.5 : 0), g = new InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.setAttribute('at', new InstancedBufferAttribute(new Float32Array(list.flat()), 4)); g.instanceCount = list.length;
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: U.uTime, uNight: U.uNight },
    vertexShader: `attribute vec4 at; varying vec2 v; varying float s; varying float d; void main() { v = uv; s = fract(at.x * 0.37 + at.z * 0.71) * 6.28; vec3 p;
      ${flat ? 'p = vec3(at.x + position.x * at.w, at.y, at.z - position.y * at.w);' : 'vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); p = at.xyz + r * position.x * at.w * 0.8 + vec3(0.0, position.y * at.w * 1.3, 0.0);'}
      vec4 mv = viewMatrix * vec4(p, 1.0); d = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: flat ? 'uniform float uTime, uNight; varying vec2 v; varying float s; varying float d; void main() { float r = length(v - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), 2.2) * (0.85 + 0.15 * sin(uTime * 8.0 + s)); gl_FragColor = vec4(vec3(1.0, 0.45, 0.14) * a * 0.55 * uNight * exp(-d * 0.0012), 1.0); }'
      : `uniform float uTime, uNight; varying vec2 v; varying float s; varying float d; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() { float x = (v.x - 0.5) * 2.0, y = v.y, t = uTime * 1.6 + s; float w = n(vec2(x * 2.0 + s, y * 3.0 - t * 1.7)) - 0.5; x += w * 0.7 * y; float b = (1.0 - y) * (0.35 + 0.65 * smoothstep(0.0, 0.18, y)) * 0.72; float f = smoothstep(b, b * 0.25, abs(x)) * smoothstep(1.0, 0.45, y + (n(vec2(x * 3.0, y * 4.0 - t * 2.4)) - 0.3) * 0.8);
          vec3 c = mix(vec3(1.0, 0.28, 0.05), vec3(1.0, 0.82, 0.42), f * (1.1 - y)); gl_FragColor = vec4(c * f * (0.55 + 1.2 * uNight), 1.0); }` });
  const o = new Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; return o;
}
export function makeFires(c) {
  const { L, era, feet, brick } = c, G = new Group(); G.name = 'fires';
  if (era === 'today') {
    const at = []; for (const [k, deg] of Object.entries(SIDES)) { const f = sideFrame(deg); for (let s = -45.6; s < 47; s += 3.8 * 2) if (Math.abs(s) > 11) at.push([...place(f, s, 51.6), 1.36, deg]); }
    const m = new InstancedMesh(new BoxGeometry(0.34, 0.22, 0.2), new MeshStandardMaterial({ color: 0x57524a, roughness: 0.6, emissive: 0x000000 }), at.length), o = new Object3D(); at.forEach(([x, z, y, d], i) => { o.position.set(x, y + 0.08, z); o.rotation.set(0.0, -d * Math.PI / 180, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); G.add(m);
    const e = new Color(0xffc27a); G.userData.applyColors = (col, n) => m.material.emissive.copy(e).multiplyScalar(n * 0.9); return G;
  }
  const F = [], W = [], m = new Mason(feet, 3), y = (x, z) => feet.g.height(x, z);
  const bowl = (x, z, k = 1, y0 = y(x, z)) => { m.dy = y0; m.turned(x, z, [[0.36 * k, 0], [0.36 * k, 0.15], [0.2 * k, 0.2], [0.17 * k, 0.75 * k], [0.4 * k, 0.95 * k], [0.45 * k, 1.05 * k], [0.36 * k, 1.05 * k], [0, 0.95 * k]], { seg: 14, mat: M.brick }); m.dy = 0; F.push([x, y0 + 0.98 * k, z, 0.8 * k]); W.push([x, y0 + 0.03, z, 9 * k]); };
  const shine = (...l) => (c.lamps ||= []).push(l);   // these fires light the steps, guardians and walls about them
  for (const deg of Object.values(SIDES)) { const f = sideFrame(deg); for (const s of [-5.4, 5.4]) { const [x, z] = place(f, s, 57.4); bowl(x, z, 1.1); shine(x, y(x, z) + 1.6, z, 15); } }
  for (const A of ALTARS) { const [x, y, z] = hearthOf(A); shine(x, y + 0.7, z, 16); F.push([x, y, z, 1.3]); W.push([x, 0.03, z, 17]); }
  for (const [x, z] of [[92, 15], [92, 32], [33.5, -213], [18, -213], [0.5, 197.5], [18.5, 197.5]]) bowl(x, z, 1.2);
  for (const l of [[[101, 8], [150, -66]], [[156, -72], [214, -112]]]) for (let i = 0; i < 6; i++) for (const g of [-5, 5]) { const x = l[0][0] + (l[1][0] - l[0][0]) * i / 5 + g, z = l[0][1] + (l[1][1] - l[0][1]) * i / 5 + g * 0.6; bowl(x, z, 0.8); }
  // on the terraces, at the doors of the stairs and before the temple
  for (const [k, i, s] of [['SW', 1, 0], ['SE', 2, -3], ['NE', 3, -6], ['NW', 4, 0]]) { const f = sideFrame(SIDES[k]), S = STAGES[i]; for (const g of [-2.6, 2.6]) { const [x, z] = place(f, s + g, S.half + 1.75); bowl(x, z, 0.8, S.y0); } }
  // and a row of small ones along the foot of every stage, whose light is what washes its walls (inferred)
  for (const [k, deg] of Object.entries(SIDES)) { const f = sideFrame(deg); STAGES.slice(1).forEach((S, i) => { for (let s = -Math.floor((S.half - 1.5) / 7.6) * 7.6; s < S.half; s += 7.6) { if (CLIMB.some((c) => c.side === k && c.i === i + 1 && s > c.s - 3 && s < c.s + 3) || Math.abs(s) < 3.4) continue; const [x, z] = place(f, s, S.half + 1.6); bowl(x, z, 0.62, S.y0); W.pop(); } }); }
  for (const [x, y, z] of c.hearths || []) { F.push([x, y + 0.08, z, 0.42]); W.push([x, y + 0.03, z, 13]); (c.lamps ||= []).push([x, y + 0.75, z, 9]); }   // the camp's hearths
  for (const [x, y, z, r] of c.lamps || []) if (r < 9) F.push([x, y - 0.01, z, 0.26]);   // the lamps in the rooms (lamps.js)
  G.add(m.mesh(brick, 'fire-bowls'), sprites(W, true), sprites(F, false)); return G;
}
export function build() { return makeFires(solo('complete')); }
