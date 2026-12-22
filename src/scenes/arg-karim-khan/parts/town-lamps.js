// The town's street lamps as seen from the citadel by night: dim warm points along the mapped streets, one draw call and no real lights.
// Nothing is drawn by day. Their places (every 24 m, both sides in turn) and height are judged, not mapped.
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three';
import { LINES, MAPPED, inSquare, inside, roadGap } from '../town-layout.js';

export const meta = {
  id: 'arg-karim-khan/town-lamps', name: { fa: 'چراغ‌های خیابان‌های پیرامون', en: 'Street lamps of the town' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 1000, d: 1000, h: 7 },
  sources: ['OpenStreetMap street lines (sitemap-around.js)', 'height and spacing judged'], budget: { tris: 0 },
};
export function places() {
  const out = [];
  for (const l of LINES) for (let i = 1, d = 12, s = 1; i < l.pts.length; i++) {
    const [x, z] = l.pts[i], [a, b] = l.pts[i - 1], L = Math.hypot(x - a, z - b) || 1; d += L;
    if (d < 24 || !l.draw(l.pts[i]) || Math.hypot(x, z) > 420) continue;
    const o = s * (l.half + .7), X = x - (z - b) / L * o, Z = z + (x - a) / L * o;
    if (roadGap(X, Z) < .4 || inSquare(X, Z) || MAPPED.some((m) => inside(m.poly, X, Z))) { s = -s; continue; }
    out.push([X, 7, Z]); d = 0; s = -s;
  }
  return out;
}
export function build(ctx, all = true) {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute((all ? places() : [[0, 7, 0]]).flat(), 3));
  const night = { value: 0 }, m = new Points(g, new ShaderMaterial({
    uniforms: { night }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `varying float far; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); far=exp(-length(p.xyz)/260.);
      gl_Position=projectionMatrix*p; float s=3.2*projectionMatrix[1][1]*VIEWH/-p.z; gl_PointSize=clamp(s,2.5,64.); }`.replace('VIEWH', '600.'),
    fragmentShader: `uniform float night; varying float far; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-r);
      gl_FragColor=vec4(vec3(1.,.66,.34)*(a*a*.35+smoothstep(.3,.12,r)*.6)*far*night,1.); }`,
  }));
  m.name = 'Town lamps'; m.visible = false; m.frustumCulled = false;
  m.userData.noCollide = true; m.userData.applyColors = (col, n) => { night.value = n; m.visible = n > .02; };
  return m;
}
