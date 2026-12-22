// The town's street lamps as seen from the citadel by night: dim warm points along the mapped streets, one draw call and no real lights;
// by day only their posts stand there. Their places (every 24 m, both sides in turn) and height are judged, not mapped.
import { AdditiveBlending, BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, MeshLambertMaterial, Points, ShaderMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LINES, MAPPED, inSquare, inside, roadGap } from '../town-layout.js';

export const meta = {
  id: 'arg-karim-khan/town-lamps', name: { fa: 'چراغ‌های خیابان‌های پیرامون', en: 'Street lamps of the town' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 1000, d: 1000, h: 7 },
  sources: ['OpenStreetMap street lines (sitemap-around.js)', 'height and spacing judged'], budget: { tris: 20000 },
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
  for (let z = -72; z < 66; z += 26) out.push([71.6, 7, z]);                    // the north street's far pavement (a lamp post stands there in photo 020)
  for (let x = -66; x < 40; x += 26) out.push([x, 7, -85.6]);                   // the west street
  return out;
}
// The posts under the points: a slim steel mast with a short arm and one lamp head (refs/commons-061.jpg, refs/commons-fountain-1.jpg)
function post() {
  const g = mergeGeometries([new CylinderGeometry(.045, .085, 6.9, 6, 1).translate(0, 3.45, 0), new CylinderGeometry(.11, .13, .9, 6, 1).translate(0, .45, 0), new CylinderGeometry(.03, .03, .9, 5, 1).rotateZ(Math.PI / 2 - .2).translate(.42, 6.95, 0), new BoxGeometry(.5, .11, .2).translate(.95, 7.05, 0)]);
  return g;
}
// the nearest point of a street, for the arm to reach over
const nearest = (x, z) => { let d = 1e9, p = [x + 1, z]; for (const l of LINES) for (const q of l.pts) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; p = q; } } return p; };
export function build(ctx, all = true) {
  const spots = all ? places() : [[0, 7, 0]], g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(spots.flat(), 3));
  const night = { value: 0 }, m = new Points(g, new ShaderMaterial({
    uniforms: { night }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `varying float far; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); far=exp(-length(p.xyz)/260.);
      gl_Position=projectionMatrix*p; float s=3.2*projectionMatrix[1][1]*VIEWH/-p.z; gl_PointSize=clamp(s,2.5,64.); }`.replace('VIEWH', '600.'),
    fragmentShader: `uniform float night; varying float far; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-r);
      gl_FragColor=vec4(vec3(1.,.66,.34)*(a*a*.35+smoothstep(.3,.12,r)*.6)*far*night,1.); }`,
  }));
  m.name = 'Lamp glow'; m.visible = false; m.frustumCulled = false;
  const near = spots.filter(([x, , z]) => Math.hypot(x, z) < 230), root = new Group(), posts = new InstancedMesh(post(), new MeshLambertMaterial({ color: 0x4b4f50 }), near.length); root.name = 'Town lamps'; posts.name = 'Lamp posts';
  near.forEach(([x, , z], i) => { const l = nearest(x, z); posts.setMatrixAt(i, new Matrix4().makeRotationY(Math.atan2(-(l[1] - z), l[0] - x)).setPosition(x, 0, z)); });
  root.add(m, posts); root.userData.posts = near.map(([x, , z]) => [x, z, .1]);
  m.userData.noCollide = true; m.userData.applyColors = (col, n) => { night.value = n; m.visible = n > .02; };
  return root;
}
