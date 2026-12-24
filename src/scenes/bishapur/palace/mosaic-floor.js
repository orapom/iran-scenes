// The floor of the mosaic iwan in 270 (report II, plan IV, pp. 37-60, 144-145; report I p. 16): along its two sides and its front a band of mosaic that follows every pilaster and niche. In each niche a figure between two small
// panels of ornament, before each pilaster a row of heads; towards the middle white stones, then slabs of polished black stone, which also covered the hall. The panels stand in the excavator's order and carry his numbers:
// SW side I-XI, NE side XII-XVIII; what he found empty or cut away is filled in after its neighbours (`lost`, and 'lady'). All of it is drawn anew here (mosaic/*.js), nothing is traced; the originals are in museums in Tehran
// and Paris. The slabs' pattern is not known: large squares, as the few pieces found are all black.
import { Group, Mesh, CanvasTexture, SRGBColorSpace, MeshStandardMaterial, PlaneGeometry, BufferGeometry, Float32BufferAttribute } from 'three';
import { HALL270 as H, mulberry } from './plan.js';
import { board, lay, texture, panel, C } from './mosaic/stones.js';
import { chevron, zigzag, lozenge, cubes, braid } from './mosaic/patterns.js';
import { headRow } from './mosaic/heads.js';
import { FIG, birds } from './mosaic/figures.js';

export const meta = {
  id: 'bishapur/palace-mosaic-floor', name: { fa: 'کف موزاییک ایوان در ۲۷۰ م', en: 'The iwan\'s mosaic floor in AD 270' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 15, d: 19.4, h: 0.02 },
  sources: ['g2-plan4', 'g2-plA-heads', 'g2-plB-harpist', 'g2-pl05-panels', 'g2-pl06-panels', 'g2-pl07-panels', 'places/bishapur/NOTES.md#the-mosaics-panel-by-panel'],
  budget: { tris: 40 },
};

const BAND = 0.42, KERB = 0.35, IN2 = 2 * H.step, ST = 0.23, WHITE = 0.05;   // the band before the pilasters, the black kerb inside it, the depth of a niche, the small panels' width, the white rows before the kerb
const F3 = [[C.black, 3], [C.brown, 1], [C.gold, 1]], HF = { III: [[C.white, 2], [C.grey, 2], [C.black, 2]], VI: [[C.white, 1], [C.brown, 1], [C.black, 2]] }, GREEN = [[C.green, 3], [C.black, 1]];
// each side by H.niches' order (NW to SE): [the figure, the ornament on its left and right as seen from the hall]; and the heads before the pilaster SE of it
const SIDES = [
  { fig: [['lady', chevron, braid, 0], ['X', chevron, zigzag], ['VIII', cubes, braid], ['VII', zigzag, chevron], ['V', braid, cubes], ['IV', chevron, chevron], ['II', chevron, lozenge]], first: 'lost4', heads: ['XI', 'IX', 'lost4', 'VI', 'lost3', 'III'] },
  { fig: [['lady', chevron, zigzag, 1], ['lady', braid, chevron, 2], ['lady', chevron, cubes, 0], ['XIII', chevron, chevron], ['XV', chevron, chevron], ['XVI', chevron, zigzag], ['XVIII', chevron, chevron]], first: 'lost4', heads: ['lost4', 'lost3', 'XII', 'XIV', 'lost4', 'XVII'] },
];

// polished stone: it mirrors the hall, reckoned from the hall's own shape (pale walls, the painted frieze at 4.1-5.3 m, the vault, the bright front opening), each slab lying a hair out of level
const DAY = { value: 1 };
function polished(m, a, b) {
  m.onBeforeCompile = (sh) => { sh.uniforms.uDay = DAY; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHP, vHC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHP = position; vHC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHP, vHC; uniform float uDay;').replace('#include <opaque_fragment>', `{ vec2 cell = floor(vHP.xz / vec2(${a.toFixed(3)}, ${b.toFixed(3)})), hs = fract(sin(vec2(dot(cell, vec2(12.9, 78.2)), dot(cell, vec2(39.3, 11.1)))) * 43758.5) - 0.5; vec3 V = normalize(vHP - vHC), Nn = normalize(vec3(hs.x * 0.02, 1.0, hs.y * 0.02)), R = reflect(V, Nn); float fr = 0.035 + 0.42 * pow(1.0 - clamp(-dot(V, Nn), 0.0, 1.0), 4.6);
      float tx = (R.x > 0.0 ? ${H.x1.toFixed(2)} - vHP.x : ${H.x0.toFixed(2)} - vHP.x) / (abs(R.x) < 1e-4 ? 1e-4 : R.x), tz = (R.z > 0.0 ? ${H.z1.toFixed(2)} - vHP.z : ${H.z0.toFixed(2)} - vHP.z) / (abs(R.z) < 1e-4 ? 1e-4 : R.z), tt = min(tx, tz); vec3 Q = vHP + R * tt; vec3 col = vec3(0.60, 0.53, 0.43); col = mix(col, vec3(0.53, 0.46, 0.36), smoothstep(4.0, 4.2, Q.y) * (1.0 - smoothstep(5.1, 5.4, Q.y))); col *= 1.0 - 0.3 * smoothstep(5.0, 11.0, Q.y);
      if (tz < tx && R.z > 0.0 && abs(Q.x - ${((H.open[0] + H.open[1]) / 2).toFixed(2)}) < ${((H.open[1] - H.open[0]) / 2).toFixed(2)} && Q.y < 10.0) col = mix(vec3(0.62, 0.55, 0.42), vec3(0.62, 0.74, 0.9), smoothstep(0.5, 4.0, Q.y)); outgoingLight += col * fr * uDay; }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'bishapur-polished'; return m;
}

// the pictures are drawn when a visitor first comes near (palace.js asks for one job a frame, with ctx.defer); alone, at once
export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-mosaic-floor'; const len = H.z1 - H.z0, W = BAND + IN2, N = 3, jobs = [];
  const mat = (tex, rough, k) => new MeshStandardMaterial({ map: tex, roughness: rough, color: k ? 0xffffff : 0xf6ead8, emissive: 0xffeedb, emissiveMap: tex, emissiveIntensity: 0, userData: { k: k ?? 1 } });
  const put = (m, name) => { m.name = name; m.receiveShadow = true; m.userData.noCollide = true; G.add(m); };
  SIDES.forEach((S, side) => {   // canvas x: from the left end as seen from the hall; y: away from the niches' backs
    const U = (z) => (side ? z - H.z0 : H.z1 - z), draw = (g) => {
      const heads = (a, b, key) => { const [u0, u1] = [U(a), U(b)].sort((p, q) => p - q); panel(g, u0 + 0.02, IN2 + 0.012, u1 - u0 - 0.04, BAND - 0.012 - WHITE, HF[key] || GREEN, (q, w, h) => headRow(q, w, h, key)); };
      H.niches.forEach(([a, b], i) => {
        const [id, L, R, seed] = S.fig[i], [u0, u1] = [U(a), U(b)].sort((p, q) => p - q), w = u1 - u0, h = W - WHITE;
        for (const [u, f] of [[u0 - ST, L], [u1 + 0.02, R]]) panel(g, u + 0.006, H.step + 0.012, ST - 0.03, h - H.step - 0.012, [[C.black, 1]], (q, pw, ph) => f(q, pw, ph));
        panel(g, u0 - 0.02, 0.008, w + 0.04, h - 0.008, F3, (q, pw, ph) => { q.scale(pw, ph); if (id === 'lady') FIG.lady(q, seed); else FIG[id](q, pw / ph); });
        const z0 = b + ST; if (i < H.niches.length - 1) heads(z0, H.niches[i + 1][0] - ST, S.heads[i]);
      });
      heads(H.z0, H.niches[0][0] - ST, S.first);
      const c0 = U(H.z1 - BAND - 0.03), c1 = U(H.niches[6][1] + ST); panel(g, Math.min(c0, c1), IN2 + 0.012, Math.abs(c1 - c0) - 0.02, BAND - WHITE - 0.012, [[C.black, 1]], (q, w, h) => cubes(q, w, h, 5, 3));   // Ib: the small panel of cubes at the corner
    };
    for (let k = 0; k < N; k++) jobs.push(() => {
      const l = len / N, [c, g] = board(l, W); g.save(); g.translate(-k * l, 0); draw(g); g.restore(); lay(c, 300 + side * 10 + k);
      const P = (u, y) => [side ? H.x1 + IN2 - y : H.x0 - IN2 + y, 0, side ? H.z0 + u : H.z1 - u], A = P(k * l, 0), B = P((k + 1) * l, 0), Q = P((k + 1) * l, W), D = P(k * l, W), geo = new BufferGeometry();
      geo.setAttribute('position', new Float32BufferAttribute([A, D, Q, A, Q, B].flat(), 3)); geo.setAttribute('normal', new Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3)); geo.setAttribute('uv', new Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1], 2));
      const m = new Mesh(geo, mat(texture(c), 0.55)); m.position.y = 0.012; put(m, 'mosaic');
    });
  });
  for (let k = 0; k < 3; k++) jobs.push(() => {   // panel I along the front: birds on branches, seen from inside with the front ahead
    const w = (H.x1 - H.x0) / 3, [c, g] = board(w, BAND); panel(g, k ? -0.03 : 0.0, 0.01, w + (k === 1 ? 0.06 : 0.03), BAND - 0.03, [[C.black, 2]], (q, a, h) => birds(q, a, h, 5), '#d6bb78'); lay(c, 340 + k);
    const geo = new PlaneGeometry(w, BAND).rotateX(-Math.PI / 2).rotateY(Math.PI), m = new Mesh(geo, mat(texture(c), 0.55)); m.position.set(H.x1 - (k + 0.5) * w, 0.014, H.z1 - BAND / 2); put(m, 'mosaic');
  });
  jobs.unshift(() => {   // the slabs of polished black stone: the kerb in one row (plates VI, X, XV: 0.35 m wide, 0.8 to 1.6 long), the field in squares
    const x0 = H.x0 + BAND, x1 = H.x1 - BAND, z1 = H.z1 - BAND, w = x1 - x0, d = z1 - H.z0, P = 120, c = document.createElement('canvas'), g = c.getContext('2d'), r = mulberry(91); c.width = Math.round(w * P); c.height = Math.round(d * P); g.fillStyle = '#8d8272'; g.fillRect(0, 0, c.width, c.height);
    const slab = (x, y, a, b) => { const j = 0.5, v = 48 + r() * 24, X = x * P + j, Y = y * P + j, A = a * P - 2 * j, B = b * P - 2 * j; g.save(); g.beginPath(); g.rect(X, Y, A, B); g.clip(); g.fillStyle = `rgb(${v + 2},${v},${v})`; g.fillRect(X, Y, A, B);
      for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,118,116,.05)' : 'rgba(0,0,0,.09)'; g.beginPath(); g.ellipse(X + r() * A, Y + r() * B, 6 + r() * 40, 4 + r() * 16, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 3; i++) if (r() < 0.6) { g.strokeStyle = `rgba(215,208,196,${0.12 + r() * 0.3})`; g.lineWidth = 0.5 + r() * 1.1; let u = X + r() * A, q = Y + r() * B, t = r() * 6.3; g.beginPath(); g.moveTo(u, q); for (let k = 0; k < 16; k++) { t += (r() - 0.5) * 0.7; u += Math.cos(t) * 9; q += Math.sin(t) * 9; g.lineTo(u, q); } g.stroke(); } g.restore(); };
    for (const x of [0, w - KERB]) for (let y = 0; y < d - 0.05;) { const l = Math.min(d - y, 0.8 + r() * 0.8); slab(x, y, KERB, l); y += l; } for (let x = KERB; x < w - KERB - 0.05;) { const l = Math.min(w - KERB - x, 0.8 + r() * 0.8); slab(x, d - KERB, l, KERB); x += l; }
    const nx = Math.round((w - 2 * KERB) / 0.82), nz = Math.round((d - KERB) / 0.82), a = (w - 2 * KERB) / nx, b = (d - KERB) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) slab(KERB + i * a, j * b, a, b);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const m = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0.01, (H.z0 + z1) / 2), polished(mat(t, 0.42, 0.7), a, b)); put(m, 'mosaic-slabs');
  });
  // the light thrown back by the pale walls and vault, which the lamps of the scene do not give
  let last = null; G.userData.applyColors = (col, night) => { last = [col, night]; DAY.value = 1 - 0.93 * night; for (const m of G.children) m.material.emissiveIntensity = 0.3 * m.material.userData.k * (1 - night); };
  G.userData.jobs = jobs.map((f) => () => { f(); if (last) G.userData.applyColors(...last); }); if (!ctx.defer) while (G.userData.jobs.length) G.userData.jobs.shift()();
  return G;
}
