// The sunbeam: faint dust in the air, lit where the sun really shines through the doors, windows and cone openings. Its bodies come
// from beam-shape.js, made anew when the sun has moved; nothing is drawn when the geometry lets no light in. The lit patches on
// floor and walls are not made here: they come from the sun's own light and shadow. The little light the lit bricks throw back
// into the dark chamber is set from the same areas (glow, mat/shared.js).
import { ShaderMaterial, Mesh, BufferGeometry, BufferAttribute, AdditiveBlending, BackSide, Vector3, Vector4, Color, Group } from 'three';
import { DOOR_AZ } from '../frame.js';
import { litAir } from './beam-shape.js';
import { glow, dayIn } from './mat/shared.js';

export const meta = {
  id: 'radkan-tower/sunbeam', name: { fa: 'پرتو خورشید', en: 'Sunbeam' }, kind: 'prop', place: 'radkan-tower', made: 'code',
  size: { w: 20.7, d: 12.6, h: 16.6 }, sources: ['places/radkan-tower/NOTES.md#the-winter-sunrise-checked', 'photos c12, paper-fig16'], budget: { tris: 400 },
};
const MAX = 24;
const mat = () => new ShaderMaterial({
  transparent: true, depthWrite: false, side: BackSide, blending: AdditiveBlending, uniforms: { pl: { value: Array.from({ length: MAX }, () => new Vector4()) }, n: { value: 0 }, S: { value: new Vector3(0, 1, 0) }, col: { value: new Color() }, k: { value: 0 }, from: { value: new Vector3() }, far: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec4 pl[${MAX}]; uniform int n; uniform vec3 S, col, from; uniform float k, far, t; varying vec3 vP;
    float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float ns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
      return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y), mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + e.yyy), f.x), f.y), f.z); }
    void main(){
      vec3 d = normalize(vP - cameraPosition); float a = 0.0, b = distance(vP, cameraPosition);
      for (int i = 0; i < ${MAX}; i++) { if (i >= n) break; float dn = dot(pl[i].xyz, d), e = pl[i].w - dot(pl[i].xyz, cameraPosition); if (abs(dn) < 1e-5) { if (e < 0.0) discard; continue; } float x = e / dn; if (dn > 0.0) b = min(b, x); else a = max(a, x); }
      float len = b - a; if (len <= 0.0) discard;
      float w = 0.0; for (int i = 0; i < 4; i++) { vec3 p = cameraPosition + d * (a + len * (float(i) + 0.5) * 0.25); vec3 q = p * 1.7 + vec3(t * 0.03, -t * 0.02, t * 0.017); float m = 0.62 + 0.5 * ns(q) + 0.26 * ns(q * 3.1); w += m * mix(1.0, exp(-distance(p, from) * 0.34), far); }
      w *= 0.25;
      float c = dot(d, S), g = 0.62, ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) * 0.3 + 0.16;   // dust throws most light onward
      gl_FragColor = vec4(col * (1.0 - exp(-k * len * w)) * min(ph, 2.2), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
// The sun's colour and strength by its height in degrees (0 when it is below the horizon)
export function sunTint(alt, c) { const u = Math.min(1, Math.max(0, alt / 14)), q = Math.sqrt(u); c.setRGB(1, 0.5 + 0.42 * q, 0.2 + 0.62 * q); return Math.min(1, Math.max(0, (alt + 0.45) / 0.9)) * (0.6 + 0.4 * u); }

export function build(ctx) {
  const g = new Group(); g.name = 'sunbeam'; const pool = [], S = new Vector3(), last = new Vector3(9, 9, 9), c = new Color(); let list = [];
  const slot = (i) => { if (!pool[i]) { const m = new Mesh(new BufferGeometry(), mat()); m.name = 'lit air'; m.frustumCulled = false; m.renderOrder = 3; m.userData.noCollide = true; m.castShadow = false; m.visible = false; g.add(m); pool[i] = m; } return pool[i]; };
  for (let i = 0; i < 4; i++) { const m = slot(i); m.geometry.setAttribute('position', new BufferAttribute(new Float32Array(9), 3)); }
  function shape() {
    list = litAir([S.x, S.y, S.z]);
    list.forEach((b, i) => { const m = slot(i), P = []; for (const f of b.faces) for (let k = 1; k < f.P.length - 1; k++) { const [p, q, r] = [f.P[0], f.P[k], f.P[k + 1]], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; const s = (u[1] * v[2] - u[2] * v[1]) * f.n[0] + (u[2] * v[0] - u[0] * v[2]) * f.n[1] + (u[0] * v[1] - u[1] * v[0]) * f.n[2]; P.push(...p, ...(s > 0 ? q : r), ...(s > 0 ? r : q)); }
      m.geometry.dispose(); m.geometry = new BufferGeometry(); m.geometry.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
      const U = m.material.uniforms; U.n.value = Math.min(MAX, b.faces.length); for (let k = 0; k < U.n.value; k++) U.pl.value[k].set(...b.faces[k].n, b.faces[k].d); U.from.value.set(...b.from); U.far.value = b.kind === 'beyond' ? 1 : 0; });
  }
  g.userData.beams = () => list;
  g.userData.update = (t) => { for (const m of pool) m.material.uniforms.t.value = t % 4000; };
  // without a sky (the part viewer) the sun stands where it does at the opening view: 22 December, 06:49
  const a0 = DOOR_AZ * Math.PI / 180, e0 = 0.65 * Math.PI / 180, S0 = new Vector3(Math.sin(a0) * Math.cos(e0), Math.sin(e0), -Math.cos(a0) * Math.cos(e0));
  g.userData.applyColors = (col, night, sky) => {
    if (sky?.realSunDir) S.copy(sky.realSunDir).normalize(); else if (ctx.standalone && night < 0.5) S.copy(S0); else S.set(0, -1, 0);
    const alt = sky?.sunAlt ?? Math.asin(S.y) * 180 / Math.PI, hazy = /overcast|rain|snow|storm|fog|dust/.test(sky?.weather || '') ? 0.08 : 1, I = sunTint(alt, c) * hazy;
    if (I > 0 && S.distanceToSquared(last) > 1e-8) { last.copy(S); shape(); }
    let fall = 0; pool.forEach((m, i) => { const b = I > 0 ? list[i] : null; m.visible = !!b; if (!b) return; const U = m.material.uniforms; U.S.value.copy(S); U.col.value.copy(c).multiplyScalar(I); U.k.value = b.kind === 'beyond' ? 0.035 : 0.048; if (b.kind !== 'passage') fall += b.area * b.lands; });
    { const d = Math.min(1, Math.max(0, (alt - 3) / 15)); dayIn.value = d * d * (3 - 2 * d) * (hazy < 1 ? 0.7 : 1); }
    // light thrown back: what lands on brick (a third comes back) spread over some 420 m2 of inner surface
    glow.value.set(c.r * 1.0, c.g * 0.72, c.b * 0.5).multiplyScalar(I * fall * 3 * 0.35 / (420 * 0.65));
  };
  g.userData.applyColors(null, 0, null);
  return g;
}
