// The kiswa: black silk woven tone on tone with zig-zag bands, hanging in faint folds, sewn from 0.98 m widths, tied by
// cords to the rings of the shadharwan; cut open at the Black Stone and Yemeni corners and along the multazam, where the
// granite shows; the belt (four pieces a face), the panels and pendants under it, the squares round the corners and the
// five pendants down the Black Stone corner, in raised gold thread. Ornament only (notes/kaaba-inside.md, "Kiswa").
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { BODY, BELT, ROW, DOOR, SHAD, faceW } from './dims.js';
import { asM } from './context.js';
import { gridFace, sweepRect, merge, box, mat } from './geo.js';
import { weave, embroidery, ATLAS, ATLAS_W, ATLAS_H, WEAVE_M } from './textures.js';

export const meta = {
  id: 'masjid-al-haram/kiswa', name: { fa: 'کسوهٔ کعبه', en: 'The kiswa of the Kaaba' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 11, d: 12.7, h: 13.1 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#kiswa'], budget: { tris: 22000 },
};

// each face seen from outside, left to right: door (NE), hijr (NW), west (SW), south (SE), then the door again
export const FACES = {
  door: { m: mat(BODY.hx, 0, 0, Math.PI / 2) }, hijr: { m: mat(0, 0, -BODY.hz, Math.PI) },
  west: { m: mat(-BODY.hx, 0, 0, -Math.PI / 2) }, south: { m: mat(0, 0, BODY.hz, 0) },
};
const NEXT = { door: 'hijr', hijr: 'west', west: 'south', south: 'door' };
const OUT = 0.05;
export const OPEN_Y = 2.3;   // how high the openings at the corners reach
const HOLES = {
  door: [[-BODY.hz - 0.2, -1, -DOOR.z + 1.5, OPEN_Y], [-DOOR.z - 1.12, OPEN_Y - 0.1, -DOOR.z + 1.12, DOOR.y + DOOR.h + 0.2]],
  south: [[BODY.hx - 1.0, -1, BODY.hx + 0.2, OPEN_Y], [-BODY.hx - 0.2, -1, -BODY.hx + 0.85, OPEN_Y]],
  west: [[BODY.hz - 0.85, -1, BODY.hz + 0.2, OPEN_Y]], hijr: [],
};
function fold(face) {
  const hw = faceW(face) / 2;
  return (x, y) => {
    const e = Math.min(1, Math.min(x + hw + OUT, hw + OUT - x) / 0.5), up = Math.min(1, Math.max(0, (13 - y) / 3));
    const seam = Math.abs(((x + 50) / WEAVE_M) % 1 - 0.5) * 2;
    return OUT + e * up * ((1 - seam * seam) * 0.011 + Math.sin(x * 2.3 + y * 0.21) * 0.008 + Math.sin(x * 6.1 - y * 0.35) * 0.003 * Math.max(0, 1 - y / 6)) + e * Math.max(0, 1.1 - y) * 0.05;
  };
}

export function clothMaterial(M, w) {
  // black stays black: a very dark ground, the satin figure only a little lighter and glossier, hardly any sky in it
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMap: M.env.day, envMapIntensity: 0.2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tW = { value: w }; sh.uniforms.uLamp = M.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM; uniform sampler2D tW; uniform float uLamp;')
      .replace('#include <map_fragment>', `vec3 kW = texture2D(tW, vM / ${WEAVE_M}).rgb; float kS = abs(fract(vM.x / ${WEAVE_M}) - 0.5) * ${WEAVE_M};
        float kSeam = 1.0 - smoothstep(0.476, 0.488, kS) * 0.5;
        diffuseColor.rgb = mix(vec3(0.0055, 0.0053, 0.0056), vec3(0.0150, 0.0146, 0.0150), kW.r) * (0.75 + 0.5 * kW.g) * kSeam;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.97, 0.74, kW.r);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uLamp * diffuseColor.rgb * 0.35;');
  };
  m.customProgramCacheKey = () => 'mah-kiswa2'; return m;
}
export function threadMaterial(M, tex, o = {}) {
  // gold and silver thread over black silk: what is bright on the canvas is metal and stands proud
  const m = new MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 2.2, roughness: 0.42, metalness: 1, envMap: M.env.day, envMapIntensity: 1.05, alphaTest: 0.5, ...o });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = M.U.uLamp;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;')
      .replace('#include <roughnessmap_fragment>', 'float kM = smoothstep(0.04, 0.2, max(diffuseColor.r, diffuseColor.b)); float roughnessFactor = mix(0.95, roughness, kM);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = kM * 0.85;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uLamp * kM * diffuseColor.rgb * 0.34;');
  };
  m.customProgramCacheKey = () => 'mah-thread'; M.envMats.push(m); return m;
}

export function build(M) {
  M = asM(M);
  const G = new Group(); G.name = 'kiswa';
  const cloth = [], thread = [], edge = [];
  const y0 = { door: SHAD.h + 0.04, south: SHAD.h + 0.04, west: SHAD.h + 0.04, hijr: 0.1 };
  const put = (list, g, f) => { g.applyMatrix4(FACES[f].m); list.push(g); };
  // one embroidered piece: x0..x1 on the face, part u0..u1 of its picture
  const piece = (name, f, x0, x1, yc, h, u0 = 0, u1 = 1, off = 0.014) => {
    const zf = fold(f), g = gridFace([x0, x1], [yc - h / 2, yc + h / 2], 0.3, [], (x, y) => zf(x, y) + off), [ax, ay, aw, ah] = ATLAS[name], U = g.attributes.uv, i = 1.5;
    for (let k = 0; k < U.count; k++) { const u = u0 + (u1 - u0) * (U.getX(k) - x0) / (x1 - x0), v = (U.getY(k) - yc) / h + 0.5; U.setXY(k, (ax + i + u * (aw - 2 * i)) / ATLAS_W, 1 - (ay + i + (1 - v) * (ah - 2 * i)) / ATLAS_H); }
    put(thread, g, f);
  };
  const corner = (name, f, yc, w, h, off) => { const a = faceW(f) / 2 + OUT, b = faceW(NEXT[f]) / 2 + OUT; piece(name, f, a - w / 2, a + off, yc, h, 0, 0.5, off); piece(name, NEXT[f], -b - off, -b + w / 2, yc, h, 0.5, 1, off); };
  for (const f of Object.keys(FACES)) {
    const hw = faceW(f) / 2 + OUT, W = hw * 2;
    put(cloth, gridFace([-hw, hw], [y0[f], BODY.h - 0.12], 0.24, HOLES[f], fold(f)), f);
    // the rolled edges of the openings and of the hem
    for (const [a, , c, d] of HOLES[f].slice(0, 2)) { if (d > 3) continue; const x0 = Math.max(-hw, a), x1 = Math.min(hw, c); const top = f === 'door' ? [[x0, -DOOR.z - 1.14], [-DOOR.z + 1.14, x1]] : [[x0, x1]];   // not across the door
      for (const [p, q] of top) put(edge, box(q - p, 0.05, 0.05, (p + q) / 2, d, OUT + 0.02), f); for (const x of [a, c]) if (Math.abs(x) < hw) put(edge, box(0.05, d - y0[f], 0.05, x, (d + y0[f]) / 2, OUT + 0.03), f); }
    for (let k = 0; k < 4; k++) piece('belt', f, -hw + W * k / 4, -hw + W * (k + 1) / 4, BELT.y, BELT.w);
    corner('square', f, ROW.y, 0.84, 0.84, 0.012);
    if (f === 'door') {   // from the Black Stone corner: pendant, (curtain), pendant, the long panel, pendant
      for (const x of [0.72, 4.95, 11.1]) piece('pendant', f, -hw + x - 0.23, -hw + x + 0.23, ROW.y, 0.66);
      piece('long', f, -hw + 5.4, -hw + 10.2, ROW.y, ROW.h);
    } else {
      const s = W / 10.25;
      for (const x of [1.14, 5.125, 9.11]) piece('pendant', f, -hw + x * s - 0.23, -hw + x * s + 0.23, ROW.y, 0.66);
      for (const x of [3.13, 7.12]) piece('panel', f, -hw + x * s - 1.18, -hw + x * s + 1.18, ROW.y, ROW.h);
    }
  }
  for (let k = 0; k < 5; k++) corner('pendant', 'south', 6.75 - k * 1.03, 0.62, 0.82, 0.02 + k * 0.001);
  // over the parapet: the cloth's rounded top edge, drawn in to the ropes
  const lip = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; lip.push([OUT - 0.13 + Math.cos(a) * 0.13, BODY.h - 0.12 + Math.sin(a) * 0.12]); } lip.push([-0.36, BODY.h - 0.005], [-0.38, BODY.h - 0.09]);
  cloth.push(sweepRect(lip, BODY.hx, BODY.hz, { smooth: true }).toNonIndexed());
  const w = weave(), cm = clothMaterial(M, w); M.envMats.push(cm);
  const a = new Mesh(merge(cloth), cm); a.castShadow = a.receiveShadow = true; G.add(a);
  const e = new Mesh(merge(edge), cm); e.receiveShadow = true; G.add(e);
  const t = new Mesh(merge(thread), threadMaterial(M, embroidery())); t.receiveShadow = true; G.add(t);
  G.userData.weave = w; G.userData.cloth = cm; return G;
}
