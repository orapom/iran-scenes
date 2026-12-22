// The great dome: pale turquoise tile in courses with worn lighter bands, round its foot a row of 24 cusped medallions
// in buff and turquoise plaitwork outlined in cobalt, a plaited band of tile below, a barred window over each face of
// the octagon, and at the apex only a thin mast.
import { Group, Mesh, LatheGeometry, Vector2, CylinderGeometry, MeshStandardMaterial } from 'three';
import { DOME, HR, domeAt, faceM, at, box, merge } from './plan.js';
import { shared, custom } from './shared.js';

export const meta = {
  id: 'soltaniyeh/dome', name: { fa: 'گنبد فیروزه‌ای', en: 'The turquoise dome' }, kind: 'building-part', place: 'soltaniyeh', made: 'code',
  size: { w: 27.8, d: 27.8, h: 20.9 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 32000 },
};
const F = (v) => v.toFixed(2);

export function build(ctx) {
  const S = shared(ctx), { r, y0, y1 } = DOME, pts = [new Vector2(r - 0.3, y0 - 0.02), new Vector2(r, y0)];
  for (let y = y0 + 0.3; y < y1; y += 0.3) pts.push(new Vector2(r, y));
  for (let i = 0; i <= 72; i++) { const [x, y] = domeAt(i / 72); pts.push(new Vector2(x, y)); }
  const mat = custom(S, 'dome', { color: 0xffffff }, {
    pars: `
      // a pointed arch with cusps: half-width 1 at its foot, apex near 1.5
      float medal(vec2 p) { vec2 q = vec2(abs(p.x), p.y); float R = 1.5, l = 0.10 * abs(sin(clamp(q.y / 1.42, 0.0, 1.0) * 9.42)); return max(length(q - vec2(-0.5, 0.0)) - R + l * 0.9, -q.y); }
      // plaitwork: strips over and under on the diagonal; x = which strip, y = its edge
      vec2 plait(vec2 p) { vec2 q = vec2(p.x + p.y, p.x - p.y), c = floor(q), f = fract(q); float par = mod(c.x + c.y, 2.0), a = par < 0.5 ? f.x : f.y; float s = fract(a * 2.0); return vec2(step(0.5, s), smoothstep(0.0, 0.06, min(s, abs(s - 0.5)))); }`,
    colour: `
      float y = vLp.y, u = atan(vLp.x, vLp.z) / 6.2831853 + 0.5;
      float course = floor((y - ${F(y1)}) / 0.2), rr = length(vLp.xz), nT = floor(max(rr, 1.0) * 31.4), col = floor(u * nT + hsh(vec2(course, 3.0)) * 0.5), h = hsh(vec2(col, course));
      vec4 nb = texture2D(uNoise, vec2(u * 0.6, y / 5.3)), nc = texture2D(uNoise, vec2(u * 1.0, y / 1.3 + 0.4)), ns = texture2D(uNoise, vec2(u * 2.0, y / 18.0));
      vec3 c = mix(vec3(0.20, 0.60, 0.61), vec3(0.11, 0.50, 0.57), smoothstep(0.45, 0.7, nb.r));
      c = mix(c, vec3(0.42, 0.72, 0.65), smoothstep(0.45, 0.68, nc.g) * 0.42);                       // worn, paler courses that run part way round
      c = mix(c, vec3(0.33, 0.68, 0.66), smoothstep(0.42, 0.6, ns.g) * 0.4);
      float line = step(0.86, hsh(vec2(course, 9.0))) * smoothstep(0.38, 0.55, texture2D(uNoise, vec2(u * 3.0, course * 0.137)).g);
      c = mix(c, vec3(0.62, 0.70, 0.55), line * 0.42);                                                 // single courses gone buff
      c *= 0.9 + 0.18 * h;
      vec2 f = vec2(fract(u * nT), fract((y - ${F(y1)}) / 0.2)); float near = clamp(1.0 - length(vViewPosition) / 90.0, 0.0, 1.0);
      c = mix(c, vec3(0.52, 0.55, 0.48), max(smoothstep(0.08, 0.0, min(f.x, 1.0 - f.x)), smoothstep(0.1, 0.0, min(f.y, 1.0 - f.y))) * 0.4 * near);
      float loss = smoothstep(0.7, 0.74, texture2D(uNoise, vec2(u * 9.0 + 0.3, y / 2.0)).a * 0.75 + ns.r * 0.25);
      c = mix(c, vec3(0.60, 0.50, 0.36) * (0.8 + 0.4 * h), loss * 0.8); gRough = mix(0.34, 0.95, loss);
      vec3 buff = vec3(0.70, 0.58, 0.40) * (0.86 + 0.2 * h), tq = vec3(0.13, 0.50, 0.56), cob = vec3(0.05, 0.12, 0.34);
      // the medallions
      vec2 p = vec2((fract(u * 24.0) - 0.5) * 2.0 * 1.02, (y - ${F(y1)}) / 2.35 * 1.42);
      float md = medal(p), w = fwidth(md) + 0.001; vec2 pl = plait(p * vec2(2.3, 2.1));
      vec3 mc = mix(mix(mix(tq, buff, 0.42), buff, pl.x), vec3(0.45, 0.42, 0.33), (1.0 - pl.y) * 0.45);
      mc = mix(mc, mix(tq, cob, 0.3), step(0.2, abs(p.x)) * 0.0 + smoothstep(-0.2, -0.16, md) * 0.0);
      mc = mix(mc, buff, smoothstep(-0.12 - w, -0.12 + w, md)); mc = mix(mc, cob, smoothstep(-0.05 - w, -0.05 + w, md));
      if (y > ${F(y1)}) { c = mix(mc, c, smoothstep(-w, w, md)); }
      else { // the plaited band, a cobalt line and a buff course at its edges, some of it bare
        vec2 pb = plait(vec2(u * 144.0, (y - ${F(y0)}) * 1.68)); vec3 b = mix(mix(tq, cob, step(0.5, hsh(floor(vec2(u * 24.0, 1.0)))) * 0.25), buff, pb.x);
        b = mix(b, vec3(0.4, 0.42, 0.36), (1.0 - pb.y) * 0.5); b = mix(b, cob, step(${F(y1 - 0.12)}, y) + step(y, ${F(y0 + 0.2)}) * step(${F(y0 + 0.08)}, y));
        c = mix(b, buff * 0.9, smoothstep(0.52, 0.57, ns.b * 0.5 + nb.a * 0.5)); gRough = 0.55; }
      diffuseColor.rgb = c;`,
    // by night: a few cold floods standing on the roof behind the scaffold: hot patches near the foot, crossed by the
    // tubes' shadows, dying away up the curve, whole sides left dark
    light: `float a = atan(vLp.x, vLp.z), k = floor(a / 0.785398 + 0.5), da = a - k * 0.785398 - (hsh(vec2(k, 2.0)) - 0.5) * 0.4, hh = vLp.y - ${F(HR)}, pw = 0.08 + 1.1 * hsh(vec2(mod(k + 8.0, 8.0), 8.0));
      float g = exp(-da * da / (0.018 + 0.0016 * hh * hh)) * exp(-hh / 4.6) * smoothstep(0.0, 3.0, hh);
      vec2 sp = vec2(da / (0.05 + hh * 0.012), hh / (0.55 + hh * 0.18)); float bars = min(min(abs(fract(sp.x) - 0.5), abs(fract(sp.y) - 0.5)), abs(fract(sp.x * 0.5 + sp.y * 0.6) - 0.5) * 1.4);
      g *= mix(0.45, 1.0, smoothstep(0.03, 0.11, bars));
      reflectedLight.indirectDiffuse *= 1.0 - 0.62 * uNight; reflectedLight.directDiffuse *= 1.0 - 0.6 * uNight; reflectedLight.directSpecular *= 1.0 - 0.7 * uNight;
      reflectedLight.directDiffuse += mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.34))) , 0.45) * uLamp * (vec3(0.62, 0.80, 1.0) * g * pw * 1.7 + vec3(0.12, 0.2, 0.52) * 0.03);`,
  });
  const G = new Group(); G.name = meta.id;
  const dome = new Mesh(new LatheGeometry(pts, 160), mat); dome.castShadow = dome.receiveShadow = true; G.add(dome);
  // the windows at its foot: a rust-red wooden grille in a brick surround
  const wood = [], br = [], dark = [];
  for (let k = 0; k < 8; k++) {
    const M = faceM(k, r + 0.02);
    dark.push(box(1.5, 2.5, 0.06, at(M, 0, y0 + 0.75, 0.02)));
    for (const s of [-1, 1]) br.push(box(0.22, 2.75, 0.3, at(M, s * 0.86, y0 + 0.75, 0.0)));
    br.push(box(1.94, 0.2, 0.3, at(M, 0, y0 + 2.1, 0)), box(1.94, 0.16, 0.34, at(M, 0, y0 - 0.58, 0)));
    for (let i = 0; i <= 6; i++) wood.push(box(0.07, 2.5, 0.07, at(M, -0.75 + i * 0.25, y0 + 0.75, 0.1)));
    for (let j = 0; j <= 6; j++) wood.push(box(1.5, 0.07, 0.07, at(M, 0, y0 - 0.5 + j * 0.417, 0.1)));
  }
  G.add(new Mesh(merge(dark), S.mat.dark), new Mesh(merge(wood), new MeshStandardMaterial({ color: 0x8a3f22, roughness: 0.8 })), new Mesh(merge(br), S.mat.plaster));
  // the mast: a rod with a small lamp head
  const t = DOME.top - 0.05, mast = [new CylinderGeometry(0.035, 0.05, 1.7, 8).translate(0, t + 0.8, 0), new CylinderGeometry(0.1, 0.1, 0.22, 10).translate(0, t + 1.7, 0), new CylinderGeometry(0.22, 0.3, 0.12, 12).translate(0, t + 0.05, 0)];
  G.add(new Mesh(merge(mast), new MeshStandardMaterial({ color: 0x4a4640, roughness: 0.6, metalness: 0.5 })));
  return G;
}
