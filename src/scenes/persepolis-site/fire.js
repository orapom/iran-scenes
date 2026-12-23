// The night fires of the complete state: every brazier's and torch's flame in one mesh. Each fire is one upright card that
// turns to the eye; its shader draws tongues of flame rising and tearing off: a pale core at the coals, orange round it,
// red and thin at the tips. Seen at night only (lampU.lampK), added over what is behind it.
import { Mesh, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending, DoubleSide } from 'three';
import { lampU } from './stone.js';

export const meta = {
  id: 'persepolis-site/fire', name: { fa: 'شعلهٔ آتشدان', en: 'Brazier flame' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 0.9, d: 0.9, h: 1.3 }, sources: ['places/persepolis-site/NOTES.md'], budget: { tris: 2 },
};

// at: the feet of the flames ({ x, y, z }, in the parent's own space); w, h the card's size in metres; day: how strong they burn by day too (rooms without a window)
export function fires(at, { w = 0.95, h = 1.35, day = 0 } = {}) {
  const pos = [], card = [], idx = [];
  at.forEach((p, i) => { const b = i * 4; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(p.x, p.y, p.z); card.push(x, y, i * 7.31); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('card', new Float32BufferAttribute(card, 3)); g.setIndex(idx);
  const u = { uT: { value: 0 }, uK: { value: 0 }, uS: { value: [w / 2, h] } };
  const m = new ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
    vertexShader: `attribute vec3 card; varying vec3 vC; uniform vec2 uS;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() { vC = card; vec4 c = modelViewMatrix * vec4(position, 1.0); vec3 up = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0), side = normalize(cross(up, -c.xyz));
        c.xyz += side * card.x * uS.x + up * card.y * uS.y; gl_Position = projectionMatrix * c;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `varying vec3 vC; uniform float uT, uK;
      #include <common>
      #include <logdepthbuf_pars_fragment>
      float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
      void main() {
        #include <logdepthbuf_fragment>
        float s = vC.z, t = uT * 1.7 + s, y = vC.y, x = vC.x;
        // the draught sways the whole flame, more the higher; the tongues climb and tear
        x += (n2(vec2(s, t * 0.9)) - 0.5) * 0.7 * y * y + (n2(vec2(x * 2.2 + s, y * 3.0 - t * 1.6)) - 0.5) * 0.75 * smoothstep(0.05, 0.7, y);
        float tongues = 0.62 * n2(vec2(x * 3.2 + s, y * 2.3 - t * 1.9)) + 0.38 * n2(vec2(x * 7.0 - s, y * 5.2 - t * 3.1));
        float wide = 0.62 * pow(max(1.0 - y, 0.0), 0.62) * smoothstep(-0.12, 0.16, y);
        float d = 1.0 - abs(x) / max(wide, 1e-3), f = d * 0.95 + (tongues - 0.62) * (0.5 + 1.5 * y) + 0.16 * (1.0 - y);
        f = clamp(f, 0.0, 1.0) * smoothstep(1.0, 0.8, y) * smoothstep(1.0, 0.85, abs(vC.x)); if (f < 0.004) discard;
        vec3 c = mix(vec3(0.75, 0.1, 0.012), vec3(1.0, 0.36, 0.05), smoothstep(0.05, 0.35, f)); c = mix(c, vec3(1.0, 0.72, 0.28), smoothstep(0.35, 0.8, f) * (1.0 - 0.45 * y));
        gl_FragColor = vec4(c * (0.35 + 1.25 * f), smoothstep(0.0, 0.3, f) * uK);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new Mesh(g, m); o.renderOrder = 3; o.frustumCulled = false; o.name = 'fires'; o.userData.noCollide = true;
  o.tick = () => { u.uT.value = performance.now() / 1000 % 1000; u.uK.value = Math.max(day, Math.min(1, lampU.lampK.value * 1.2)) * 0.95; };
  o.onBeforeRender = o.tick;
  return o;
}
export const build = () => { const o = fires([{ x: 0, y: 0, z: 0 }]); o.onBeforeRender = () => { o.tick(); o.material.uniforms.uK.value = 0.95; }; return o; };
