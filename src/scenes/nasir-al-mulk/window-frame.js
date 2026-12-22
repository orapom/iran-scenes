// The timber of the orosi windows (Nasir al-Mulk): the lining that follows the pointed recess, the two rails, the mullions and the
// leaves' stiles, standing 5 to 7 cm proud of the glass on the hall's side (r03, r10, r15: the wood throws its own edge of shadow
// round every light). The glass itself is one plane (windows.js); the middle bay's two inner leaves stand open and have none here.
import { Group, Mesh, BoxGeometry, BufferGeometry, BufferAttribute, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from './light.js';
import { WIN, bayX } from './layout.js';
import { headPts } from './arch-profile.js';
import { LEAF, M_FRAME, RAILS } from './tex/window.js';

export const meta = {
  id: 'nasir-al-mulk/window-frame', name: { fa: 'چوب ارسی', en: 'Orosi timber frame' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 3.06, d: 0.07, h: 4.3 }, sources: ['SOURCES.md r03 r10 r15', 'NOTES.md#windows'], budget: { tris: 5200 },
};
// a strip of the lining between the arch and the same arch drawn in by M_FRAME: its face and its inner edge
function lining(d) {
  const O = [[-WIN.w / 2, 0], ...headPts(WIN.w, WIN.spring, WIN.crown, 18), [WIN.w / 2, 0]], w = WIN.w - 2 * M_FRAME, k = w / WIN.w, pos = [];
  const I = O.map(([u, h]) => [u * k, h <= WIN.spring ? h : WIN.spring + (h - WIN.spring) * (1 - 0.1 / (WIN.crown - WIN.spring))]);
  const q = (a, b, c, e) => pos.push(...a, ...b, ...c, ...a, ...c, ...e);
  for (let i = 0; i + 1 < O.length; i++) { const o0 = O[i], o1 = O[i + 1], a = I[i], b = I[i + 1]; q([...o0, d], [...a, d], [...b, d], [...o1, d]); q([...a, d], [...a, 0], [...b, 0], [...b, d]); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals(); return g;
}
export function build(ctx = {}) {
  const g = new Group(); g.name = 'orosi-timber';
  const parts = [], LW = (WIN.w - 2 * M_FRAME) / 4, L0 = -WIN.w / 2 + M_FRAME, iw = WIN.w - 2 * M_FRAME;
  const bar = (x, u0, u1, y0, y1, d) => { const q = new BoxGeometry(u1 - u0, y1 - y0, d).toNonIndexed(); q.deleteAttribute('uv'); parts.push(q.translate(x + (u0 + u1) / 2, (y0 + y1) / 2, d / 2)); };
  bayX.forEach((x, i) => {
    parts.push(lining(0.07).translate(x, 0, 0));
    for (const [a, b] of RAILS) bar(x, -iw / 2, iw / 2, a, b, 0.065);
    for (const s of [-1, 1]) { const u = s * LW, top = 2.6 + (WIN.crown - 2.6) * 0.62; bar(x, u - 0.03, u + 0.03, RAILS[0][1], top, 0.055); }
    for (let l = 0; l < 4; l++) {
      if (i === 3) continue;
      const a = L0 + l * LW, b = a + LW, e = LW * (1 - LEAF.share) / 2;
      bar(x, a + 0.006, a + e, 0.06, 1.975, 0.04); bar(x, b - e, b - 0.006, 0.06, 1.975, 0.04);                                         // stiles
      bar(x, a + e, b - e, LEAF.y1, 1.975, 0.04); bar(x, a + e, b - e, 0.5, LEAF.y0, 0.04); bar(x, a + e, b - e, 0.06, 0.15, 0.04);        // rails
      bar(x, a + e + 0.05, b - e - 0.05, 0.19, 0.46, 0.03);                                                                               // the raised panel
    }
  });
  const mat = glassPatch(new MeshStandardMaterial({ color: 0x7a431f, roughness: 0.55 }), ctx.U || lightUniforms(), { key: 'timber', out: false,
    // the grain runs along each piece: fine streaks, a darker knot line now and then
    map: `{ vec3 p = vWp; float along = abs(vWp.y - 2.04) < 0.05 || abs(vWp.y - 2.55) < 0.05 ? p.y : p.x, len = abs(vWp.y - 2.04) < 0.05 || abs(vWp.y - 2.55) < 0.05 ? p.x : p.y;
      float s = sin(along * 260.0 + 3.0 * sin(len * 3.1 + along * 40.0)) * 0.5 + 0.5, t = sin(along * 71.0 + 2.0 * sin(len * 1.7)) * 0.5 + 0.5; diffuseColor.rgb *= 0.68 + 0.26 * s + 0.26 * t * t; }` });
  const m = new Mesh(mergeGeometries(parts.map((q) => q.index ? q.toNonIndexed() : q)), mat); m.position.z = -WIN.y + 0.012;
  m.name = 'orosi-timber'; m.receiveShadow = true; m.userData.noCollide = true; g.add(m);
  return g;
}
