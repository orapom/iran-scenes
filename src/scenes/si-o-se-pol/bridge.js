// Bridge-local coordinates: x runs from the near landing toward the far landing; y = 0 is the visualized
// waterline, and z = 0 is the upstream face. See docs/si-o-se-pol.md for the elevation and plan references.
// The lower passages, two recessed arcades, side cells and open central deck share a procedural masonry material.
import {
  Shape, ExtrudeGeometry, BoxGeometry, CylinderGeometry, ConeGeometry, Mesh, MeshStandardMaterial, Matrix4, Vector3,
  BufferGeometry, Float32BufferAttribute, CanvasTexture, SRGBColorSpace, ShapeGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const W = 13.75;
export const LENGTH = 297.8;
// Halabian et al., fig. 1c, gives levels above the stone passage floor. The visualized river covers 0.45 m of it.
export const PASSAGE_FLOOR = -0.45;
export const PIER_LEDGE = 0.96;
export const FLOOR = PASSAGE_FLOOR + 5.0;
export const TOP = PASSAGE_FLOOR + 8.7;
export const APRON_OUT = 5.9;
const COPING = 0.16;
const BODY = FLOOR - 0.30;
const APEX = FLOOR + 3.12;
const DIV_TOP = FLOOR + 2.16;
const BACK_APEX = FLOOR + 2.98;
const PANEL_D = 0.18, ARCH_D = 0.66, CELL_D = 3.55, BACK_D = 4.3;
const RING = 0.9;

// The survey elevation shows a rise of about 2.45 m for a 5.7 m lower opening. Use a lower two-centred profile
// for the facades and reveals. arcUV uses the same curve for the courses of bricks around the openings.
const ARCH_Y = 0.64;
const ARCH_RISE = Math.sqrt(0.72 ** 2 - 0.22 ** 2) * ARCH_Y;
function archPts(xa, xb, yb, spring, seg = 14) {
  const w = xb - xa, m = (xa + xb) / 2, c = 0.22 * w, r = w / 2 + c, ta = Math.acos(-c / r), pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (ta - Math.PI) * i / seg; pts.push([m + c + r * Math.cos(t), spring + ARCH_Y * r * Math.sin(t)]); }
  const tb = Math.acos(c / r);
  for (let i = 1; i <= seg; i++) { const t = tb - tb * i / seg; pts.push([m - c + r * Math.cos(t), spring + ARCH_Y * r * Math.sin(t)]); }
  pts.push([xb, yb]);
  return pts;
}
const shapeOf = (pts, S = new Shape()) => { S.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) S.lineTo(pts[i][0], pts[i][1]); S.closePath(); return S; };
const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function wall(x0, x1, y0, y1, holes, z0, depth) { // a slab from z0 back to z0 - depth, with holes through it
  const s = shapeOf(rect(x0, x1, y0, y1));
  for (const h of holes) s.holes.push(shapeOf(h, new Shape()));
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, steps: 1, curveSegments: 1 });
  g.translate(0, 0, z0 - depth);
  return g;
}
function prism(outline, z0, depth) { const g = new ExtrudeGeometry(shapeOf(outline), { depth, bevelEnabled: false, steps: 1, curveSegments: 1 }); g.translate(0, 0, z0 - depth); return g; }
const box = (x0, x1, y0, y1, z0, z1) => { const g = new BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
// a half cylinder standing against the face, bulging toward +z (dir 1) or -z (dir -1)
function halfCyl(cx, cz, r, y0, y1, dir = 1, seg = 18) {
  const g = new CylinderGeometry(r, r, y1 - y0, seg, 1, false, dir > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI);
  g.translate(cx, (y0 + y1) / 2, cz); return g;
}
// triangles from a list of points, every one turned to face away from `inside`
function tris(list, inside) {
  const pos = [], ab = new Vector3(), ac = new Vector3(), n = new Vector3(), ctr = new Vector3();
  for (const [a, b, c] of list) {
    ab.subVectors(b, a); ac.subVectors(c, a); n.crossVectors(ab, ac); ctr.copy(a).add(b).add(c).divideScalar(3).sub(inside);
    const q = n.dot(ctr) >= 0 ? [a, b, c] : [a, c, b];
    for (const v of q) pos.push(v.x, v.y, v.z);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals();
  return g;
}
const ni = (g) => (g.index ? g.toNonIndexed() : g);
// the same part on the downstream face: mirrored in z about the middle, triangles turned back the right way
function mirror(g) {
  g = ni(g).clone(); g.applyMatrix4(new Matrix4().makeScale(1, 1, -1)); g.translate(0, 0, -W);
  for (const k of ['position', 'normal', 'uv']) {
    const a = g.attributes[k]; if (!a) continue; const s = a.itemSize, arr = a.array;
    for (let i = 0; i < a.count; i += 3) for (let j = 0; j < s; j++) { const t = arr[(i + 1) * s + j]; arr[(i + 1) * s + j] = arr[(i + 2) * s + j]; arr[(i + 2) * s + j] = t; }
  }
  return g;
}

// Fig. 4 (the comparative morphology study) locates the two compressed entrance spans. The rest use a typical bay
// dimension from the engineering survey. The total includes the solid masonry beyond the end openings.
export function layout() {
  const spans = [], piers = [];
  let x = -5.35;
  for (let i = 0; i < 33; i++) {
    const compressed = i === 2 || i === 31;
    const w = compressed ? 3.7 : 5.55;
    const apex = PASSAGE_FLOOR + (compressed ? 3.45 : 3.9);
    spans.push({ xa: x - w, xb: x, spring: apex - ARCH_RISE * w });
    x -= w;
    if (i < 32) {
      const p = i < 2 ? 3.7 : 3.4;
      piers.push({ xa: x - p, xb: x, c: x - p / 2, landing: i < 2, tower: i === 2 || i === 31 });
      x -= p;
    }
  }
  const end = -LENGTH;
  const towers = [-1.65, piers[2].c, piers[31].c, end + 1.65];
  return { spans, piers, end, towers };
}

// Two gallery bays over each water opening and a third over each pier. The entrance drums occupy
// the pier bays at the gateway thresholds. Intermediate bays follow the varying span pitches.
export function bayList(L) {
  const piers = [L.towers[0], ...L.piers.map(p => p.c), L.towers.at(-1)];
  const bays = [];
  for (let i = 0; i < piers.length - 1; i++) {
    const a = piers[i], b = piers[i + 1];
    bays.push({ c: a, blind: L.piers[i - 1]?.tower || i === 0 });
    bays.push({ c: a + (b - a) / 3, blind: false }, { c: a + 2 * (b - a) / 3, blind: false });
  }
  bays.push({ c: piers.at(-1), blind: true });
  return bays.map(({ c, blind }, i) => {
    const pitch = Math.min((bays[i - 1]?.c ?? -0.2) - c, c - (bays[i + 1]?.c ?? L.end + 0.2));
    const w = pitch - 0.51;
    return { c, w, panel: pitch - 0.24, spring: APEX - ARCH_RISE * w, blind };
  });
}

export function bridgeGeometry() {
  const L = layout(), { spans, piers, end } = L, bays = bayList(L);
  const both = [], up = [], stone = [];   // `both`: built once for the upstream face and mirrored for the downstream one

  // ---- lower storey: the outer recess of each arch (a shallow layer), then the slab through the whole width
  up.push(wall(end, 0, -1.5, BODY, spans.map((s) => archPts(s.xa - RING / 2, s.xb + RING / 2, -1.2, s.spring, 16)), 0, 0.25));
  stone.push(wall(end, 0, -1.5, BODY, spans.map((s) => archPts(s.xa, s.xb, -1.2, s.spring, 16)), -0.25, W - 0.25));
  // piers: rounded stone feet; on the regular ones a pointed brick cutwater with a sloping top (upstream), rounded
  // stepped ones downstream; on the wide north piers a big rounded stone block and a barred window
  const grilles = [];
  for (const p of piers) {
    if (p.tower) continue;
    if (!p.landing) {
      stone.push(halfCyl(p.c, 0, 1.42, -1.3, 0.28), halfCyl(p.c, 0, 1.22, 0.28, PIER_LEDGE));
      const c = p.c, y0 = PIER_LEDGE, y1 = 1.70, ap = new Vector3(c, 2.68, 0.0);
      const l = new Vector3(c - 0.98, 0, 0), rr = new Vector3(c + 0.98, 0, 0), f = new Vector3(c, 0, 1.02);
      const at = (v, y) => v.clone().setY(y);
      up.push(tris([
        [at(l, y0), at(f, y0), at(f, y1)], [at(l, y0), at(f, y1), at(l, y1)],
        [at(f, y0), at(rr, y0), at(rr, y1)], [at(f, y0), at(rr, y1), at(f, y1)],
        [at(l, y1), at(f, y1), ap], [at(f, y1), at(rr, y1), ap],
      ], new Vector3(c, 1.4, -0.5)));
      // downstream (seen through the vaults): rounded feet and a rounded brick cutwater with a conical cap
      stone.push(halfCyl(p.c, -W, 1.4, -1.3, PIER_LEDGE, -1));
      stone.push(mirror(halfCyl(p.c, 0, 1.0, PIER_LEDGE, 2.08)));
      const cone = new ConeGeometry(1.0, 0.72, 18, 1, true, -Math.PI / 2, Math.PI); cone.translate(p.c, 2.44, 0);
      stone.push(mirror(cone));
    } else {
      const s = new Shape(), x0 = p.xa - 0.25, x1 = p.xb + 0.25, z0 = -0.3, z1 = 1.25, r = 1.25;
      s.moveTo(x0, -z0); s.lineTo(x1, -z0); s.lineTo(x1, -z1 + r); s.quadraticCurveTo(x1, -z1, x1 - r, -z1); s.lineTo(x0 + r, -z1); s.quadraticCurveTo(x0, -z1, x0, -z1 + r); s.closePath();
      const g = new ExtrudeGeometry(s, { depth: PIER_LEDGE + 1.3, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, -1.3, 0);
      stone.push(g);
      stone.push(box(p.xa - 0.2, p.xb + 0.2, -1.3, PIER_LEDGE, -W - 0.9, -W));
      grilles.push({ x: p.c, y: PIER_LEDGE + 0.15, w: 0.79, h: 1.32 });
    }
  }
  // string course, slightly proud, and the plain band of the gallery floor
  up.push(box(end, 0, BODY - 0.22, BODY + 0.1, 0.16, 0));
  both.push(box(end, 0, BODY, FLOOR, -PANEL_D, -W / 2));

  // The stone apron is under the selected upstream waterline, with stepped landings exposed at both ends.
  stone.push(box(end, 0, -0.9, PASSAGE_FLOOR, APRON_OUT, -W - 7.8));
  for (let i = 0; i < 3; i++) {
    const run = 1.54, y = 0.18 + i * 0.24;
    const x = (i + 1) * run;
    stone.push(box(-4.9 + x, -4.9 + x + run, -0.8, y, 6.0, -W - 7.8));
    stone.push(box(end + 4.9 - x - run, end + 4.9 - x, -0.8, y, 6.0, -W - 7.8));
  }

  // ---- upper storey (built for the upstream side, mirrored for the downstream one)
  const open = bays.filter((b) => !b.blind);
  // the face: recessed panels round each arch, then the arch wall
  both.push(wall(end, 0, BODY, TOP, bays.map((b) => rect(b.c - b.panel / 2, b.c + b.panel / 2, FLOOR, APEX + 0.16)), 0, PANEL_D));
  both.push(wall(end, 0, BODY, TOP, bays.map((b) => archPts(b.c - b.w / 2, b.c + b.w / 2, FLOOR, b.spring, 12)), -PANEL_D, ARCH_D - PANEL_D));
  // the blind bay is walled up a little way in
  for (const b of bays.filter((q) => q.blind)) both.push(box(b.c - b.w / 2 - 0.1, b.c + b.w / 2 + 0.1, FLOOR, APEX + 0.1, -ARCH_D, -ARCH_D - 0.25));
  // the cells: their vaults (one notched slab) and the walls between them with small doors
  const cells = bays.map((b) => { const cw = b.w + 0.18, ap = APEX + 0.12; return { xa: b.c - cw / 2, xb: b.c + cw / 2, spring: ap - ARCH_RISE * cw }; }).sort((a, b) => a.xa - b.xa);
  const vault = [[end, DIV_TOP]];
  for (const c of cells) vault.push(...archPts(c.xa, c.xb, DIV_TOP, c.spring, 10));
  vault.push([0, DIV_TOP], [0, TOP], [end, TOP]);
  both.push(prism(vault, -ARCH_D, CELL_D - ARCH_D));
  const divs = [[end, cells[0].xa]];
  for (let i = 0; i < cells.length - 1; i++) divs.push([cells[i].xb, cells[i + 1].xa]);
  divs.push([cells[cells.length - 1].xb, 0]);
  for (const [xa, xb] of divs) {
    if (xb - xa > 3 || xa === end || xb === 0) { both.push(box(xa, xb, FLOOR, DIV_TOP, -ARCH_D, -CELL_D)); continue; }
    const mid = (ARCH_D + CELL_D) / 2, dw = 0.8, outline = [[ARCH_D, FLOOR], ...archPts(mid - dw / 2, mid + dw / 2, FLOOR, FLOOR + 1.94 - ARCH_RISE * dw, 6), [CELL_D, FLOOR], [CELL_D, DIV_TOP], [ARCH_D, DIV_TOP]];
    const g = new ExtrudeGeometry(shapeOf(outline), { depth: xb - xa, bevelEnabled: false, curveSegments: 1 });
    g.rotateY(Math.PI / 2); g.translate(xa, 0, 0); both.push(g);  // shape u -> -z, extrusion -> +x
  }
  // Nearer the deck, a tall recessed arch surrounds the narrower access opening seen in the survey.
  const deckRecess = open.map(b => {
    const w = b.w * 0.91;
    return archPts(b.c - w / 2, b.c + w / 2, FLOOR, BACK_APEX - ARCH_RISE * w, 10);
  });
  const deckDoors = open.map(b => {
    const w = Math.min(1.22, b.w * 0.66);
    return archPts(b.c - w / 2, b.c + w / 2, FLOOR, FLOOR + 2.08 - ARCH_RISE * w, 10);
  });
  both.push(wall(end, 0, BODY, TOP - COPING, deckDoors, -CELL_D, 0.48));
  both.push(wall(end, 0, BODY, TOP - COPING, deckRecess, -CELL_D - 0.48, BACK_D - CELL_D - 0.48));
  both.push(box(end, 0, TOP - COPING, TOP, 0.1, -BACK_D - 0.07));

  // The raised landing wings carry the deck toward the banks.
  stone.push(box(0, 20, -1.5, FLOOR, 0, -W), box(end - 13, end, -1.5, FLOOR, 0, -W));

  // Paired limestone drums at both entrance gateways. A small coping and a belt above the water mark the masonry.
  const towers = [];
  for (const x of L.towers) {
    const top = TOP + 0.18;
    const drum = new CylinderGeometry(1.35, 1.40, top + 1.15, 40);
    drum.translate(x, (top - 1.15) / 2, 0.51);
    const cap = new CylinderGeometry(1.43, 1.43, 0.17, 40);
    cap.translate(x, top + 0.085, 0.51);
    const foot = new CylinderGeometry(1.53, 1.57, 0.36, 40);
    foot.translate(x, 0.18, 0.51);
    towers.push(drum, cap, foot, mirror(drum), mirror(cap), mirror(foot));
  }

  const all = [...up, ...stone, ...both, ...both.map(mirror)].map(ni);
  for (const g of all) if (!g.attributes.uv) g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return { L, bays, brick: mergeGeometries(all), tower: mergeGeometries(towers.map(ni)), grilles };
}

// ---------------------------------------------------------------------------------------------------- the material
// GLSL: longest evenly spaced run in the middle of the bridge, with individually fitted ends.
function glslNearest(name, items) {
  let start = 0, end = 0;
  for (let i = 0; i < items.length - 1;) {
    let j = i + 1;
    const step = items[i].c - items[j].c;
    while (j < items.length && Math.abs(items[j - 1].c - items[j].c - step) < 1e-4
        && Math.abs(items[i].w - items[j].w) < 1e-4 && Math.abs(items[i].spring - items[j].spring) < 1e-4) j++;
    if (j - 1 - i > end - start) { start = i; end = j - 1; }
    i = Math.max(i + 1, j - 1);
  }
  const v = it => `vec3(${(it.c - it.w / 2).toFixed(4)}, ${(it.c + it.w / 2).toFixed(4)}, ${it.spring.toFixed(4)})`;
  const first = items[start], last = items[end];
  const step = end > start ? (first.c - last.c) / (end - start) : 1;
  let source = `vec3 ${name}(float x) {
    if (x <= ${first.c.toFixed(4)} && x >= ${last.c.toFixed(4)}) {
      float c = ${first.c.toFixed(4)} - floor((${first.c.toFixed(4)} - x) / ${step.toFixed(5)} + 0.5) * ${step.toFixed(5)};
      return vec3(c - ${(first.w / 2).toFixed(4)}, c + ${(first.w / 2).toFixed(4)}, ${first.spring.toFixed(4)});
    }
    vec3 r = ${v(first)}; float bd = abs(x - (${first.c.toFixed(4)})), d;
  `;
  for (const it of [...items.slice(0, start), ...items.slice(end)]) {
    source += `d = abs(x - (${it.c.toFixed(4)})); if (d < bd) { bd = d; r = ${v(it)}; }\n`;
  }
  return source + 'return r; }';
}

const GLSL_COMMON = /* glsl */`
  const float ARCH_RISE = ${ARCH_RISE.toFixed(5)};
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  // a two-centred arch (xa, xb, spring): the distance outside its curve and the length along it from the springing
  // (below the springing: the height), with the directions of both on the wall
  vec2 arcUV(vec2 q, vec3 s, out vec3 tRad, out vec3 tAlong) {
    float w = s.y - s.x, m = 0.5 * (s.x + s.y), c = 0.22 * w, r = 0.5 * w + c;
    float sx = q.x < m ? -1.0 : 1.0;
    if (q.y <= s.z) { tRad = vec3(sx, 0.0, 0.0); tAlong = vec3(0.0, 1.0, 0.0); return vec2(abs(q.x - m) - 0.5 * w, q.y - s.z); }
    vec2 d = (q - vec2(m - sx * c, s.z)) / vec2(1.0, ${ARCH_Y}); float R = length(d), a = atan(d.y, abs(d.x));
    tRad = normalize(vec3(sx * cos(a), sin(a) / ${ARCH_Y}, 0.0)); tAlong = vec3(-sx * tRad.y, sx * tRad.x, 0.0);
    return vec2(R - r, a * r);
  }
  // the share of a pixel footprint f (centred on x) that falls on joints of width w repeating every P: the joints stay
  // as soft lines while they are wider than a pixel and fade to their average tone when they are not (no shimmer)
  float jointCover(float x, float P, float w, float f) {
    float a = x - 0.5 * f, b = x + 0.5 * f;
    float Fa = floor(a / P) * w + min(mod(a, P), w), Fb = floor(b / P) * w + min(mod(b, P), w);
    return clamp((Fb - Fa) / f, 0.0, 1.0);
  }
  // brick in running bond: u along the bricks, v across the courses (metres). Safavid bricks ~24 x 5.5 cm, 1.2 cm joints.
  // Each brick's tone comes from tTone (one texel a brick): exact up close, mipmapped far off, so the wall stays brick.
  vec3 brick(vec2 uv, float fw, out vec2 g, out float rough) {
    const float CH = 0.067, BL = 0.24, MJ = 0.012;
    const vec2 TS = vec2(512.0, 256.0);
    float row = floor(uv.y / CH);
    float x = uv.x + mod(row, 2.0) * 0.5 * BL;
    vec2 cell = vec2(x / BL, uv.y / CH);
    vec2 gx = vec2(mDx.x / BL, mDx.y / CH) / TS, gy = vec2(mDy.x / BL, mDy.y / CH) / TS;
    vec3 tone = textureGrad(tTone, cell / TS, gx, gy).rgb;
    float fx = length(vec2(mDx.x, mDy.x)) + 1e-5, fy = length(vec2(mDx.y, mDy.y)) + 1e-5;
    // far: filtered joints, recessed so a little darker than the lime itself
    float jy = jointCover(uv.y + MJ * 0.5, CH, MJ, fy), jx = jointCover(x + MJ * 0.5, BL, MJ, fx);
    float jn = 1.0 - (1.0 - jy) * (1.0 - mix(jx, MJ / BL, smoothstep(0.5 * CH, CH, fy)));
    vec3 farC = mix(tone, vec3(0.62, 0.59, 0.53), jn);
    float nearK = 1.0 - smoothstep(0.004, 0.009, fw);
    if (uCheap > 0.5 || nearK <= 0.0) { g = vec2(0.0); rough = 0.93; return farC; }
    vec2 id = floor(cell);
    vec2 f = vec2(x - id.x * BL, uv.y - row * CH);
    float h1 = h21(id), h2 = h21(id + 7.7), h3 = h21(id + 19.1);
    float rag = (texture2D(tNoise, uv * 1.9).a - 0.5) * 0.007 + (h2 - 0.5) * 0.002;
    float dx = min(f.x, BL - f.x) - MJ * 0.5 + rag, dy = min(f.y, CH - f.y) - MJ * 0.5 + rag * 0.6;
    float d = min(dx, dy);
    float m = smoothstep(-0.5 * fw, 0.003 + 0.5 * fw, d);
    vec3 c = textureLod(tTone, (id + 0.5) / TS, 0.0).rgb;
    float gr = texture2D(tNoise, uv * 7.3 + h1 * 13.0).a, gr2 = texture2D(tNoise, uv * 23.0 + h3 * 7.0).a;
    c *= (0.9 + 0.2 * gr) * (0.94 + 0.12 * gr2);
    c *= 1.0 - 0.12 * (1.0 - smoothstep(0.0, 0.004, d - 0.002)) * m;                // chipped, darker arrises
    vec3 mo = vec3(0.80, 0.77, 0.70) * (0.8 + 0.25 * texture2D(tNoise, uv * 4.1).b);
    vec3 a = mix(mo * 0.78, c, m);
    float bev = 1.0 - smoothstep(0.0, 0.008, d);
    vec2 dir = dx < dy ? vec2(f.x < BL * 0.5 ? 1.0 : -1.0, 0.0) : vec2(0.0, f.y < CH * 0.5 ? 1.0 : -1.0);
    g = dir * bev * m * 0.8 + (vec2(gr2, gr) - 0.5) * 0.35;
    rough = mix(0.98, 0.84 + 0.1 * gr, m);
    a = mix(farC, a, nearK); g *= nearK; rough = mix(0.93, rough, nearK);
    return a;
  }
  // limestone ashlar: courses ~40 cm, blocks 55-115 cm, fine joints, tooled and pitted faces
  vec3 ashlar(vec2 uv, float fw, out vec2 g, out float rough) {
    if (uCheap > 0.5 || fw > 0.06) { g = vec2(0.0); rough = 0.9; return vec3(0.76, 0.75, 0.71); }
    const float RH = 0.40;
    float row = floor(uv.y / RH);
    float bl = 0.55 + 0.6 * h21(vec2(row, 1.3));
    float x = uv.x + h21(vec2(row, 2.9)) * 3.0;
    float col = floor(x / bl); vec2 id = vec2(col, row);
    vec2 f = vec2(x - col * bl, uv.y - row * RH);
    float h1 = h21(id), h2 = h21(id + 5.1);
    float rag = (texture2D(tNoise, uv * 0.9).a - 0.5) * 0.012;
    float dx = min(f.x, bl - f.x) - 0.005 + rag, dy = min(f.y, RH - f.y) - 0.005 + rag;
    float d = min(dx, dy);
    float m = smoothstep(-0.5 * fw, 0.004 + 0.5 * fw, d);
    vec3 c = vec3(0.83, 0.82, 0.78) * (0.88 + 0.2 * h1) * mix(vec3(1.0), vec3(1.04, 1.0, 0.92), h2);
    float gr = texture2D(tNoise, uv * 2.7 + h1 * 7.0).a, gr2 = texture2D(tNoise, uv * 0.5 + h2).b, gr3 = texture2D(tNoise, uv * 11.0 + h2 * 3.0).a;
    c *= (0.86 + 0.22 * gr) * (0.86 + 0.24 * gr2) * (0.95 + 0.1 * gr3);
    float pit = smoothstep(0.64, 0.76, texture2D(tNoise, uv * 5.3 + h2 * 9.0).a);
    c *= 1.0 - 0.3 * pit;
    vec3 a = mix(vec3(0.6, 0.58, 0.54), c, m);
    float bev = 1.0 - smoothstep(0.0, 0.03, d);
    vec2 dir = dx < dy ? vec2(f.x < bl * 0.5 ? 1.0 : -1.0, 0.0) : vec2(0.0, f.y < RH * 0.5 ? 1.0 : -1.0);
    g = dir * bev * m * 0.45 + (vec2(gr3, texture2D(tNoise, uv * 11.0 + 0.5).a) - 0.5) * 0.3 - pit * 0.2;
    rough = mix(0.95, 0.78 + 0.12 * gr, m);
    float fade = smoothstep(0.015, 0.06, fw);
    a = mix(a, vec3(0.78, 0.77, 0.73) * (0.92 + 0.12 * h1), fade * 0.7); g *= 1.0 - fade;
    return a;
  }
`;

// The masonry material: MeshStandardMaterial with colour, normal and roughness made in the shader from bridge coordinates.
export function masonryMaterial(tex, U, { tower = false, towerX = [], L = null, bays = null } = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  const spanItems = L ? L.spans.map((s) => ({ c: (s.xa + s.xb) / 2, w: s.xb - s.xa, spring: s.spring })) : null;
  const bayItems = bays ? bays.map((b) => ({ c: b.c, w: b.w, spring: b.spring })) : null;
  const towerCentres = towerX.map(c => ({ c, w: 2.7, spring: 0 }));
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { tNoise: { value: tex.noise }, tTone: { value: tex.tone } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp; varying vec3 vLn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position; vLn = objectNormal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tNoise, tTone; uniform mat3 uBridgeRot; uniform float uLamp, uNight, uCheap; uniform vec3 uLampCol;
      varying vec3 vLp; varying vec3 vLn;
      vec3 mT, mB; vec2 mG, mDx, mDy; float mRough; float mAO; float mGlow; float mBounce;
      ${GLSL_COMMON}
      ${tower ? glslNearest('towerAt', towerCentres) : glslNearest('spanAt', spanItems) + glslNearest('bayAt', bayItems)}`)
      .replace('#include <map_fragment>', `
      {
        vec3 n = normalize(vLn), an = abs(n), p = vLp;
        float fw = max(length(dFdx(p)), length(dFdy(p)));
        vec2 uv; vec3 c; bool isStone;
        mAO = 1.0; mGlow = 0.0; mBounce = 0.0;
        ${tower ? `
          vec3 tower = towerAt(p.x);
          float cx = (tower.x + tower.y) * 0.5;
          float zz = p.z > -${(W / 2).toFixed(3)} ? p.z : -${W} - p.z;
          float face = p.z > -${(W / 2).toFixed(3)} ? 1.0 : -1.0;
          vec2 d = vec2(p.x - cx, zz - 0.51); float ang = atan(d.y, d.x);
          uv = vec2(ang * 1.38, p.y); mT = vec3(-sin(ang), 0.0, face * cos(ang)); mB = vec3(0.0, 1.0, 0.0);
          if (an.y > 0.9) { uv = p.xz; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 0.0, 1.0); }
          c = ashlar(uv, fw, mG, mRough);
          float st = texture2D(tNoise, vec2(ang * 0.9 + cx * 0.077, p.y * 0.025)).b;
          c = mix(vec3(0.83, 0.82, 0.78), c, 0.62);
          c *= 0.85 + 0.15 * smoothstep(0.0, 0.8, p.y);
          c *= 1.0 - 0.27 * smoothstep(0.53, 0.78, st);
          // The broad arched limestone surround frames a narrower, dark opening high on the drum.
          float da = abs(atan(sin(ang - 1.24), cos(ang - 1.24))) * 1.38;
          float y = p.y - ${FLOOR.toFixed(3)};
          float hw = mix(0.36, 0.0, smoothstep(1.55, 1.91, y));
          float slit = (1.0 - smoothstep(hw, hw + fw, da)) * smoothstep(0.76, 0.79, y) * step(y, 1.91) * step(an.y, 0.9);
          float sur = (1.0 - smoothstep(hw + 0.17, hw + 0.17 + fw, da)) * smoothstep(0.62, 0.65, y) * step(y, 2.03) * (1.0 - slit);
          c = mix(c, c * 1.13, sur);
          c = mix(c, vec3(0.09, 0.085, 0.075), slit * 0.94);
          mG *= 1.0 - slit;
          mGlow = 0.055 + slit * 0.46;
          isStone = true;` : `
          float zl = p.z > -${(W / 2).toFixed(3)} ? p.z : -${W.toFixed(3)} - p.z;  // depth behind the nearer face
          vec3 tR, tA;
          if (an.z >= an.x && an.z >= an.y) { uv = p.xy; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 1.0, 0.0); }
          else if (an.x >= an.y) { uv = p.zy; mT = vec3(0.0, 0.0, 1.0); mB = vec3(0.0, 1.0, 0.0); }
          else { uv = p.xz; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 0.0, 1.0); }
          isStone = p.y < ${PIER_LEDGE.toFixed(2)};
          bool zFace = an.z >= an.x && an.z >= an.y;
          if (p.y < ${BODY.toFixed(2)} - 0.02 && p.y >= ${PIER_LEDGE.toFixed(2)}) {
            vec3 s = spanAt(p.x); vec2 a = arcUV(p.xy, s, tR, tA);
            if (!zFace && zl < -0.01 && a.x < 0.05 && a.x > -0.6 && an.y < 0.98) { uv = vec2(p.z, a.y); mT = vec3(0.0, 0.0, 1.0); mB = tA; }  // soffit: courses follow the vault
            else if (zFace && zl > -0.3 && p.y > s.z && a.x > -0.02 && a.x < ${(RING * 0.6 + 0.45).toFixed(2)}) { uv = vec2(a.x, a.y); mT = tR; mB = tA; } // voussoirs round the arch
            // inside the vaults: little sky reaches it; by night the floodlights fill the soffit and leave the feet dark
            float inside = step(zl, -0.27) * (zFace ? 0.0 : 1.0);
            float dIn = -zl;
            float apex = s.z + ARCH_RISE * (s.y - s.x);
            mAO = mix(1.0, mix(0.6, 0.34, smoothstep(0.5, 6.0, dIn)) * (0.75 + 0.25 * smoothstep(1.5, 4.0, p.y)), inside);
            mBounce = inside * (1.0 - smoothstep(1.0, 9.0, dIn)) * (0.5 + 0.5 * max(0.0, -n.y));   // sunlit water lights the soffit from below
            // each vault has its own lamps (r10, r12: some brighter, some warmer, a few weak), the light pools near the
            // face where the lamps stand and falls off toward the middle of the bridge, brightest high on the soffit
            float lampK = 0.7 + 0.45 * h21(vec2(floor(s.x), 3.1));
            float side = smoothstep(0.25, 0.5, abs(p.x - 0.5 * (s.x + s.y)) / (s.y - s.x));
            mGlow = inside * lampK * (0.03 + 1.5 * pow(smoothstep(s.z - 0.8, apex, p.y), 1.6) * (0.85 + 0.3 * side)) * (1.0 - 0.8 * smoothstep(0.6, 7.5, dIn));
            mGlow += (zFace && zl < -0.1 ? 1.0 : 0.0) * 0.22 * smoothstep(s.z, apex, p.y);                // the recessed arch ring catches spill
          } else if (p.y < ${PIER_LEDGE.toFixed(2)}) {
            mAO = mix(1.0, 0.5, step(zl, -0.3) * step(an.z, 0.5));
          }
          if (p.y > ${(FLOOR - 0.02).toFixed(2)} && p.y < ${(TOP - 0.01).toFixed(2)} && zl < -0.02) {
            vec3 b = bayAt(p.x);
            if (zl > -${ARCH_D.toFixed(2)} - 0.01) {          // the panel recess and the arch's reveal
              vec2 a = arcUV(p.xy, b, tR, tA);
              if (zFace && p.y > b.z && a.x > -0.02 && a.x < 0.34) { uv = a; mT = tR; mB = tA; }
              else if (!zFace && an.y < 0.98) { uv = vec2(p.z, a.y); mT = vec3(0.0, 0.0, 1.0); mB = tA; }
              mAO = 0.88; mGlow = (zFace ? 0.04 : 0.45) * smoothstep(${FLOOR.toFixed(2)}, ${APEX.toFixed(2)}, p.y);
            } else if (zl > -${CELL_D.toFixed(2)} - 0.01) {   // inside a cell: the vault follows the cell's wider arch
              float cw = b.y - b.x + 0.18, cap = b.z + ARCH_RISE * (b.y - b.x) + 0.12;
              vec3 cs = vec3(0.5 * (b.x + b.y) - 0.5 * cw, 0.5 * (b.x + b.y) + 0.5 * cw, cap - ARCH_RISE * cw);
              vec2 a = arcUV(p.xy, cs, tR, tA);
              if (!zFace && p.y > cs.z - 0.02 && a.x > -0.05 && an.y < 0.98) { uv = vec2(p.z, a.y); mT = vec3(0.0, 0.0, 1.0); mB = tA; }
              float dep = smoothstep(0.0, ${(CELL_D - ARCH_D).toFixed(2)}, -zl - ${ARCH_D.toFixed(2)});
              mAO = (0.82 - 0.22 * dep) * (0.85 + 0.15 * smoothstep(${FLOOR.toFixed(2)}, ${(FLOOR + 1.5).toFixed(2)}, p.y));
              float uplight = exp(-1.8 * max(0.0, p.y - ${FLOOR.toFixed(2)}));
              mGlow = (0.75 + 0.4 * h21(vec2(floor(b.x), 5.3))) * (0.63 + 1.50 * uplight) * (1.0 - 0.35 * dep);
            } else {                                         // the back wall and the deck side
              mAO = 0.85;
              float uplight = exp(-1.6 * max(0.0, p.y - ${FLOOR.toFixed(2)}));
              mGlow = 0.43 + 1.6 * uplight;
            }
          } else if (p.y >= ${(TOP - 0.01).toFixed(2)}) { mGlow = 0.02; }
          else if (zl >= -0.02 && p.y > ${PIER_LEDGE.toFixed(2)}) { mGlow = 0.05 * (1.0 - 0.6 * smoothstep(0.0, 11.0, p.y)); }
          mDx = dFdx(uv); mDy = dFdy(uv);
          if (isStone) c = ashlar(uv, fw, mG, mRough); else c = brick(uv, fw, mG, mRough);
          // weathering on the faces: broad mottling, newer patches, streaks under the ledges, lime and wet at the water
          float big = texture2D(tNoise, p.xy * 0.017 + p.z * 0.011).r, mid = texture2D(tNoise, p.xy * 0.07 + p.z * 0.05).g;
          c *= 0.8 + 0.4 * big;
          c = mix(c, c.ggg * vec3(1.02, 0.98, 0.9), 0.3 * smoothstep(0.5, 0.75, mid));
          vec2 pid = floor((p.xy + (texture2D(tNoise, p.xy * 0.2).rg - 0.5) * 0.8) / vec2(1.9, 1.3));
          float pch = step(0.86, h21(pid + floor(p.z))) * (zl > -0.3 ? 1.0 : 0.0);
          if (!isStone) c = mix(c, c * (h21(pid + 3.7) > 0.5 ? vec3(1.04, 0.99, 0.94) : vec3(0.9, 0.88, 0.86)), pch * 0.5);
          float streak = texture2D(tNoise, vec2(p.x * 0.045 + p.z * 0.045, p.y * 0.004)).g * 0.6 + texture2D(tNoise, vec2(p.x * 0.11, p.y * 0.01)).r * 0.4;
          float under = smoothstep(${(TOP - 4.0).toFixed(1)}, ${TOP.toFixed(1)}, p.y) + step(p.y, ${(BODY - 0.22).toFixed(2)}) * smoothstep(${(BODY - 3.2).toFixed(1)}, ${(BODY - 0.22).toFixed(2)}, p.y)
                      + step(p.y, ${PIER_LEDGE.toFixed(2)}) * step(0.52, p.y) * 0.6;
          c *= 1.0 - 0.3 * smoothstep(0.5, 0.82, streak) * clamp(under, 0.0, 1.0) * (zl > -0.3 ? 1.0 : 0.4);
          float lime = smoothstep(0.35, 0.8, p.y) * (1.0 - smoothstep(0.9, 1.5 + 0.5 * mid, p.y)) * smoothstep(0.35, 0.6, big);
          c = mix(c, vec3(0.86, 0.85, 0.8), 0.35 * lime);
          float wet = 1.0 - smoothstep(0.0, 0.45 + 0.35 * mid, p.y);
          c = mix(c, c * vec3(0.42, 0.45, 0.36), wet);`}
        diffuseColor.rgb *= pow(c, vec3(2.2));
      }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mRough * (1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.5, vLp.y))), 0.3, 1.0);')
      .replace('#include <normal_fragment_maps>', `{
        mat3 toView = mat3(viewMatrix) * uBridgeRot;
        vec3 T = normalize(toView * mT), Bv = normalize(toView * mB);
        normal = normalize(normal - (T * mG.x + Bv * mG.y) * 0.9);
      }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mAO; reflectedLight.indirectSpecular *= mAO;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (uLampCol * mGlow * uLamp + vec3(0.2, 0.19, 0.13) * mBounce * (1.0 - uNight));');
  };
  m.customProgramCacheKey = () => (tower ? 'sosp-tower-survey' : 'sosp-brick-survey');
  return m;
}

// The barred windows in the faces of the wide north piers: arched heads, a white-painted lattice over the dark room
// behind (as in the photos), in a thin stone surround.
export function grilleWindows(list, U) {
  const S = 128, c = document.createElement('canvas'); c.width = S; c.height = S * 2; const g = c.getContext('2d');
  g.fillStyle = '#17130f'; g.fillRect(0, 0, S, S * 2);
  g.strokeStyle = '#d6d0c2'; g.lineWidth = 7; g.strokeRect(4, 4, S - 8, S * 2 - 8);
  g.lineWidth = 3.5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * S / 4, 0); g.lineTo(i * S / 4, S * 2); g.stroke(); }
  for (let j = 1; j < 8; j++) { g.beginPath(); g.moveTo(0, j * S / 4); g.lineTo(S, j * S / 4); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const geos = [], frames = [];
  for (const w of list) {
    const x0 = w.x - w.w / 2, x1 = w.x + w.w / 2, spring = w.y + w.h - ARCH_RISE * w.w;
    const p = new ShapeGeometry(shapeOf(archPts(x0, x1, w.y, spring, 10)));
    const pos = p.attributes.position, uv = p.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w.w, (pos.getY(i) - w.y) / w.h);
    p.translate(0, 0, 0.012); geos.push(p);
    const fs = shapeOf(archPts(x0 - 0.16, x1 + 0.16, w.y - 0.16, spring, 10)); fs.holes.push(shapeOf(archPts(x0, x1, w.y, spring, 10), new Shape()));
    const fg = new ExtrudeGeometry(fs, { depth: 0.06, bevelEnabled: false, curveSegments: 1 }); frames.push(ni(fg));
  }
  const m = new MeshStandardMaterial({ map: t, roughness: 0.8, metalness: 0 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uLamp: U.uLamp }); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.6, 0.3) * uLamp * 0.6;'); };
  return { glass: new Mesh(mergeGeometries(geos), m), reveal: mergeGeometries(frames) };
}
