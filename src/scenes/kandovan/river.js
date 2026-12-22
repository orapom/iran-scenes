// The stream of Kandovan in its bed of stone walls along the foot of the village, with the road bridge, the two foot
// bridges and the railings (OpenStreetMap for the bridges, photograph c30 for the walls and railings).
import { BufferGeometry, BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3, Color } from 'three';
import { heights } from './heights.js';
import { Geo } from './geo.js';
import { wallMaterial, plainMaterial } from './walls.js';
import { bakeLamps, patch, GLSL } from './mats.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kandovan/river', name: { fa: 'رود و پل‌ها', en: 'The stream and its bridges' }, kind: 'water', place: 'kandovan', made: 'code',
  size: { w: 690, d: 170, h: 26 }, sources: ['places/kandovan/NOTES.md#the-stream'], budget: { tris: 16000 },
};
export function build(ctx, env = { lamps: [] }) {
  const T = heights(), W = T.water, g = new Group(), st = new Geo(), pl = new Geo(), r = rng(5701), no = () => [0, 0], up = new Vector3(0, 1, 0);
  const pos = [], uv = [], idx = [];
  W.forEach((w, i) => { for (const s of [-2.6, 2.6]) { pos.push(w[0] - w[4] * s, w[2], -(w[1] + w[3] * s)); uv.push(i * 3, s); } if (i) { const a = i * 2; idx.push(a - 2, a, a - 1, a - 1, a, a + 1); } });
  const wg = new BufferGeometry(); wg.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); wg.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); wg.setIndex(idx); wg.computeVertexNormals();
  if (wg.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; wg.setIndex(idx); wg.computeVertexNormals(); }
  const wm = patch(new MeshStandardMaterial({ color: 0x6d7f80, roughness: 0.16, metalness: 0.1, transparent: true, opacity: 0.86 }), {
    vHead: 'varying vec3 vWP; varying vec2 vF;', vMain: 'vWP = (modelMatrix * vec4(position, 1.0)).xyz; vF = uv;', fHead: `varying vec3 vWP; varying vec2 vF; float kH; ${GLSL}`,
    color: `{ vec3 p = vec3(vF.x * 0.55 + uTime * 0.9, vF.y * 1.5, uTime * 0.6); float a = kn3(p), b = kn3(p * 2.7 + 5.0), f = smoothstep(0.6, 0.82, a * 0.6 + b * 0.5); kH = (a + b * 0.5) * 0.05;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.84, 0.84), f * 0.75); diffuseColor.a = mix(0.8, 0.97, f); }`,
    normal: 'normal = kbump(-vViewPosition, normal, kH, 1.0);' }, 'stream');
  const water = new Mesh(wg, wm); water.userData.noCollide = true; g.add(water);
  // the walls: rubble, capped, a railing of pipe on the village side and along the walk
  const tone = new Color('#a39682'), tc = [tone.r, tone.g, tone.b], solid = [];
  for (const side of [-1, 1]) for (let i = 1; i < W.length; i++) {
    const a = W[i - 1], b = W[i]; if (a[0] < -210 || b[0] > 262) continue;
    const mx = (a[0] + b[0]) / 2, md = (a[1] + b[1]) / 2, dx = b[0] - a[0], dd = b[1] - a[1], L = Math.hypot(dx, dd), nx = -dd / L * side, nd = dx / L * side;   // out of the bed
    const ox = mx + nx * 3.5, od = md + nd * 3.5, F = new Vector3(-nx, 0, nd), X = new Vector3(F.z, 0, -F.x), top = T.height(mx + nx * 5.4, md + nd * 5.4), base = (a[2] + b[2]) / 2, y1 = Math.max(top + 0.35, base + 0.8);
    if (T.bridges.some((q) => Math.abs(q.x - ox) < q.w / 2 + 0.4 && od > q.d0 - 3 && od < q.d1 + 3)) { st.setFrame(new Vector3(ox, 0, -od), X, up, F); st.box(-L / 2 - 0.1, L / 2 + 0.1, base - 1, top - 0.1, -0.6, 0, 'f', (f, x, y) => [i * 3 + x, y], () => tc); continue; }
    st.setFrame(new Vector3(ox, 0, -od), X, up, F); st.box(-L / 2 - 0.1, L / 2 + 0.1, base - 1, y1, -1.9, 0, 'fb', (f, x, y) => [i * 3 + x, y], () => tc.map((v) => v * (0.9 + r() * 0.12)));
    pl.setFrame(new Vector3(ox, 0, -od), X, up, F); pl.box(-L / 2 - 0.1, L / 2 + 0.1, y1, y1 + 0.1, -0.55, 0.06, 'ftb', no, () => [0.42, 0.39, 0.35]); st.box(-L / 2 - 0.1, L / 2 + 0.1, y1 - 1.2, y1, -0.5, -0.45, 'b', (f, x, y) => [x, y], () => tc);
    if (mx > -115 && mx < 230) { for (const x of [-L / 2, 0]) pl.box(x, x + 0.06, y1 + 0.1, y1 + 1.0, -0.28, -0.22, 'flrb', no, () => [0.13, 0.15, 0.17]); for (const y of [0.55, 0.95]) pl.box(-L / 2, L / 2, y1 + y, y1 + y + 0.05, -0.28, -0.23, 'ftbd', no, () => [0.13, 0.15, 0.17]); }
  }
  // the bridges: a slab on beams, side walls or rails; what is walked on is kept apart (`deck`)
  const deck = new Geo();
  for (const b of T.bridges) {
    const y0 = T.height(b.x, b.d0 - 1.5), y1 = T.height(b.x, b.d1 + 1.5), n = 8, hw = b.w / 2;
    for (let k = 0; k < n; k++) {
      const da = b.d0 - 1.5 + (b.d1 - b.d0 + 3) * k / n, db = b.d0 - 1.5 + (b.d1 - b.d0 + 3) * (k + 1) / n, ya = y0 + (y1 - y0) * k / n + 0.06, yb = y0 + (y1 - y0) * (k + 1) / n + 0.06;
      deck.setFrame(new Vector3(b.x, 0, 0), new Vector3(1, 0, 0), up, new Vector3(0, 0, 1)); pl.setFrame(new Vector3(b.x, 0, 0), new Vector3(1, 0, 0), up, new Vector3(0, 0, 1));
      deck.quad([-hw, ya, -da], [hw, ya, -da], [hw, yb, -db], [-hw, yb, -db], [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], [0.33, 0.31, 0.28]);
      for (const s of [-1, 1]) {
        const x = s * hw; pl.quad([x, ya - 0.5, -da], [x, yb - 0.5, -db], [x, yb + 0.12, -db], [x, ya + 0.12, -da], [s, 0, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], [0.38, 0.36, 0.32]);
        pl.box(x - 0.04, x + 0.04, ya, ya + 1.05, -da - 0.04, -da + 0.04, 'flrb', no, () => [0.13, 0.15, 0.17]);
        for (const y of [0.5, 1.0]) for (const w of [-0.025, 0.025]) pl.quad([x + w, ya + y, -da], [x + w, yb + y, -db], [x + w, yb + y + 0.05, -db], [x + w, ya + y + 0.05, -da], [Math.sign(w), 0, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], [0.13, 0.15, 0.17]);
      }
    }
  }
  const add = (G, m) => { const q = new Mesh(bakeLamps(G.build(), env.lamps), m); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  solid.push(add(st, wallMaterial('rubble')), add(pl, plainMaterial())); const dk = add(deck, plainMaterial());
  g.userData.solids = solid; g.userData.ground = [dk];
  g.userData.applyColors = (col, night) => { wm.color.setHex(0x6d7f80).multiplyScalar(1 - 0.6 * night); };
  return g;
}
