// The ground of Kandovan: the true slope from the stream to the hill behind and the orchards on this side (heights.js),
// one mesh, fine in the village and coarser away from it, coloured by what covers it: trodden earth and rubble in the
// village, asphalt, pale bare ash behind and beside the rock, the steppe hill with its sheep tracks along the contours.
import { BufferGeometry, BufferAttribute, Color, Group, Mesh, MeshStandardMaterial } from 'three';
import { heights, inRock, along, ss } from './heights.js';
import { ROCK } from './plan.js';
import { patch, lampLit, bakeLamps, GLSL, dataTile } from './mats.js';
import { noise2, fbm, rng } from '../../tex.js';
import { through } from '../../through.js';

export const meta = {
  id: 'kandovan/land', name: { fa: 'زمین و دامنهٔ سهند', en: 'The ground and the slope of Sahand' }, kind: 'terrain', place: 'kandovan', made: 'code',
  size: { w: 4000, d: 3800, h: 775 }, sources: ['places/kandovan/NOTES.md#the-ground'], budget: { tris: 330000 },
};

export function groundTile() {
  const n1 = noise2(5201, 16), n2 = noise2(5202, 128), r = rng(5203);
  return dataTile(512, (u, v) => { const b = fbm(n1, u * 16, v * 16, 4), g = n2(u * 128, v * 128); return [0.5 + (b - 0.5) * 0.4 + (g - 0.5) * 0.3, 0.4 + (b - 0.5) * 0.4 + (g - 0.5) * 0.15, 0]; }, (h, S) => {
    for (let k = 0; k < 2600; k++) {   // pebbles and stones trodden into the earth
      const s = 1 + Math.pow(r(), 4) * 8, v = (r() - 0.35) * 0.34, cx = r() * S | 0, cy = r() * S | 0, m = Math.ceil(s);
      for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const q = Math.hypot(x, y * 1.3) / s; if (q >= 1) continue; const i = (((cy + y + S) % S) * S + (cx + x + S) % S) * 3; h[i] += v * Math.min(1, (1 - q) * 3); h[i + 1] += 0.16 * Math.sqrt(1 - q * q) * Math.min(1, s / 4); h[i + 2] = 1; }
    }
  });
}

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx, env = { lamps: [] }) {
  const T = heights(); yield; const n1 = noise2(5301, 128); yield; const n2 = noise2(5302, 128); yield; const n3 = noise2(5303, 128); yield;
  // grid lines: every 1.25 m in the village, wider outside
  const lines = (a, b, c0, c1, f) => { const o = []; for (let v = a; v <= b;) { o.push(v); const e = Math.max(c0 - v, v - c1, 0); v += e === 0 ? f : Math.min(60, Math.max(f, f + e * 0.055)); } if (o[o.length - 1] < b) o.push(b); return o; }; yield;
  const xs = lines(-2000, 2000, -205, 275, 1.3); yield; const ds = lines(-600, 3200, -8, 172, 1.3); yield; const NX = xs.length; const ND = ds.length; yield;
  const pos = new Float32Array(NX * ND * 3); const col = new Float32Array(NX * ND * 3); const kind = new Uint8Array(NX * ND * 4); const c = new Color(); yield;
  for (let j = 0; j < ND; j++) { for (let i = 0; i < NX; i++) { const k = (j * NX + i) * 3; pos[k] = xs[i]; pos[k + 1] = T.height(xs[i], ds[j]); pos[k + 2] = -ds[j]; } yield; } yield;
  const idx = new Uint32Array((NX - 1) * (ND - 1) * 6); yield; let q = 0; yield;
  for (let j = 0; j < ND - 1; j++) { for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, d = a + NX, e = d + 1; idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = b; idx[q++] = e; idx[q++] = d; } yield; } yield;
  const g = new BufferGeometry(); yield; g.setAttribute('position', new BufferAttribute(pos, 3)); yield; g.setIndex(new BufferAttribute(idx, 1)); yield; g.computeVertexNormals(); yield;
  // how far from a street or lane (a coarse look-up is enough: their own cells are 1.3 m)
  const near = new Map(); const mark = (x, d, w, v) => { for (let a = -Math.ceil(w); a <= w; a++) for (let b = -Math.ceil(w); b <= w; b++) { const k = (Math.round(x) + a) * 8192 + Math.round(d) + b, r = Math.hypot(a, b) / w; const o = near.get(k); if (r <= 1 && (!o || o[0] > r)) near.set(k, [r, v]); } }; yield;
  for (const r of T.roads) { for (const p of r.pts) mark(p[0], p[1], r.w + 0.8, r.id === 'orchard-road' ? 2 : 1); yield; } yield;
  for (const r of T.lanes) { for (const p of r.pts) mark(p[0], p[1], 1.9, 3); yield; } yield;
  const C = { ash: new Color('#cdbca6'), ash2: new Color('#b7a58d'), earth: new Color('#9a8468'), rubble: new Color('#8a7862'), grass: new Color('#6f7340'), dry: new Color('#bfa275'), steppe: new Color('#ae946a'), scrub: new Color('#8d7f58'), rock: new Color('#7f7364'), asphalt: new Color('#77736d'), lane: new Color('#a8957b'), field: new Color('#5d7135'), bed: new Color('#7d776a') }; yield;
  const N = g.attributes.normal; yield;
  for (let j = 0; j < ND; j++) { for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = xs[i], d = ds[j], y = pos[k * 3 + 1], a = fbm(n1, x * 0.03, d * 0.03, 3), b = fbm(n2, x * 0.008, d * 0.008, 3), e = n3(x * 0.16, d * 0.16), slope = 1 - N.getY(k);
    let shrub = 0, tracks = 0, stone = 0.5;
    const top = along(ROCK.top, x), bot = along(ROCK.bot, x), w = Math.abs(d) < 200 ? T.waterAt(x) : null;
    if (w && d < w[1] - 3 || d < -60) {   // this side of the stream: orchards, grass and fields
      c.copy(C.field).lerp(C.grass, a).lerp(C.dry, ss(0.52, 0.7, e * 0.5 + b * 0.5) * 0.7); if (slope > 0.12) c.lerp(C.steppe, 0.5); shrub = 0.35;
    } else {
      // the village's earth, the ash shelf along the top of the rock and down its left side, then the hill
      const hill = ss(top + 14, top + 46, d + (a - 0.5) * 40), west = ss(-150, -215, x) * ss(5, 40, d);
      c.copy(C.earth).lerp(C.rubble, e).lerp(C.lane, a * 0.6);
      if (x < -120) c.lerp(C.dry, ss(-120, -190, x) * 0.6).lerp(C.grass, ss(0.5, 0.65, a) * 0.35 * ss(-120, -190, x));
      const ash = Math.max(ss(top - 9, top + 4, d) * (1 - hill), west * ss(0.42, 0.6, a) * (1 - ss(150, 230, d)), ss(0.62, 0.72, b + (a - 0.5) * 0.3) * ss(420, 200, d) * hill * 0.8);
      const h = new Color().copy(C.steppe).lerp(C.dry, ss(0.35, 0.65, b)).lerp(C.scrub, ss(0.45, 0.7, a) * 0.55);
      c.lerp(h, Math.max(hill, west * 0.4)); c.lerp(C.ash, ash * 0.92).lerp(C.ash2, ash * ss(0.4, 0.7, e) * 0.4);
      shrub = hill * (1 - ash) * (0.35 + 0.55 * ss(0.3, 0.7, a)); tracks = hill * (1 - ash) * ss(0.02, 0.1, slope); stone = 0.45 + 0.4 * hill * ss(0.5, 0.7, e);
      if (d > 14 && d < 110) shrub = Math.max(shrub, 0.12 + 0.3 * ss(0.5, 0.7, a));
      if (d < 178 && inRock(x, d) > -2) { c.lerp(C.ash2, 0.35); }
      if (d < 112 && ss(0.6, 0.72, n1(x * 0.09 + 5, d * 0.09)) > 0) c.lerp(C.grass, 0.5 * ss(0.6, 0.72, n1(x * 0.09 + 5, d * 0.09)));   // weeds and little plots between the houses
    }
    if (slope > 0.22) { c.lerp(C.rock, ss(0.22, 0.42, slope) * (d > 170 ? 0.7 : 0.5)); shrub *= 0.4; }
    const n = near.get(Math.round(x) * 8192 + Math.round(d)); let road = 0;
    if (n) { const f = 1 - ss(0.72, 1, n[0]); if (n[1] === 1) { c.lerp(C.asphalt, f); road = f; } else c.lerp(n[1] === 2 ? C.dry : C.lane, f * 0.8); shrub *= 1 - f; }
    if (x > -4 && x < 172 && w && d > w[1] + 3.6 && d < 24) { c.copy(C.asphalt); road = 1; shrub = 0; }
    if (w && Math.abs(d - w[1]) < 3.8) { c.copy(C.bed); shrub = 0; stone = 1; }
    const v = 0.93 + 0.14 * e; col[k * 3] = c.r * v; col[k * 3 + 1] = c.g * v; col[k * 3 + 2] = c.b * v;
    kind[k * 4] = shrub * 255; kind[k * 4 + 1] = tracks * 255; kind[k * 4 + 2] = stone * 255; kind[k * 4 + 3] = road * 255; void bot; void y;
  } yield; } yield;
  g.setAttribute('color', new BufferAttribute(col, 3)); yield; g.setAttribute('aKind', new BufferAttribute(kind, 4, true)); yield; bakeLamps(g, env.lamps); yield;
  const mat = lampLit(patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.98, metalness: 0 }), {
    uniforms: { uGround: { value: groundTile() } },
    vHead: 'attribute vec4 aKind; varying vec4 vKind; varying vec3 vWP;', vMain: 'vKind = aKind; vWP = (modelMatrix * vec4(position, 1.0)).xyz;',
    fHead: `varying vec4 vKind; varying vec3 vWP; uniform sampler2D uGround; float kH; ${GLSL}
      vec2 kh2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      vec2 tufts(vec2 p, float dens) { vec2 c = floor(p), f = fract(p); vec2 m = vec2(0.0);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)), h = kh2(c + o); if (h.x > dens) continue;
          float rad = 0.16 + 0.24 * h.y, d = length((o + 0.2 + 0.6 * h - f) * vec2(1.0, 1.25)), w = fwidth(d) * 1.2, s = 1.0 - smoothstep(rad - w, rad + w, d); if (s > m.x) m = vec2(s, h.y); } return m; }`,
    color: `{ float dist = length(vViewPosition), far = smoothstep(15.0, 120.0, dist);
      vec3 a = texture2D(uGround, vWP.xz / 2.7).rgb, b = texture2D(uGround, vWP.xz / 23.0 + 0.3).rgb;
      float rough = 1.0 - 0.75 * vKind.a; diffuseColor.rgb *= mix(1.0, 0.5 + a.r, (0.35 + 0.6 * vKind.b) * rough * (1.0 - 0.5 * far)) * (0.8 + 0.4 * b.r);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.33, 0.29), a.b * vKind.b * 0.35 * rough);
      // sheep tracks and terracettes along the contours
      float y = vWP.y + texture2D(uGround, vWP.xz / 210.0, 4.0).r * 12.0, tr = abs(fract(y / 3.4) - 0.5) * 2.0, wd = fwidth(y / 3.4) * 2.0;
      tr = (1.0 - smoothstep(0.16, 0.34 + wd, tr)) / (1.0 + wd * 3.0); diffuseColor.rgb *= 1.0 + vKind.g * tr * 0.34 - vKind.g * 0.06;
      if (vKind.r > 0.02 && dist < 700.0) { vec2 t = tufts(vWP.xz / 1.9, vKind.r * 0.8), u = dist < 120.0 ? tufts(vWP.xz / 0.7 + 17.0, vKind.r * 0.6) : vec2(0.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.52, 0.4), t.x * (0.5 + 0.5 * t.y) * smoothstep(18.0, 60.0, dist)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.7, 0.72, 0.55), u.x * (1.0 - far) * smoothstep(9.0, 26.0, dist)); }
      kH = (a.g * 0.05 * rough + b.g * 0.25 * rough * (1.0 - vKind.a)) ; }`,
    normal: 'normal = kbump(-vViewPosition, normal, kH, 1.0);',
  }, 'land'), 1.3); yield;
  const m = new Mesh(g, mat); yield; m.receiveShadow = true; yield; const G = new Group(); yield; G.add(m); yield; G.userData.mesh = m; yield;
  G.userData.applyColors = (col2, night) => mat.color.setScalar(1 - 0.5 * night); yield;
  return G;
}
