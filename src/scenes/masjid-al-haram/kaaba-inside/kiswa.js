// The kiswa: black silk woven tone on tone with the chevrons of its phrases (weave-tex.js), hanging in faint folds, sewn
// from 0.98 m widths, tied by cords to the rings of the shadharwan; cut open at the Black Stone and Yemeni corners and
// along the multazam, where the granite shows; the belt (four pieces a face), the panels and pendants under it, the
// squares round the corners and the five pendants down the Black Stone corner, in raised gold and silver thread
// (belt-tex.js). What is written on each piece, and how it is known: places/masjid-al-haram/notes/kiswa.md.
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { BODY, BELT, ROW, DOOR, SHAD, faceW } from './dims.js';
import { asM } from './context.js';
import { gridFace, sweepRect, merge, box, mat } from './geo.js';
import { WEAVE_M } from './textures.js';
import { weave, REPEAT } from './weave-tex.js';
import { embroidery, uvOf, SIZE } from './belt-tex.js';
import { BELT as WIDTHS } from './writing/sizes.js';
import { thread } from './thread.js';

export const meta = {
  id: 'masjid-al-haram/kiswa', name: { fa: 'کسوهٔ کعبه', en: 'The kiswa of the Kaaba' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 11, d: 12.7, h: 13.1 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#kiswa', 'places/masjid-al-haram/notes/kiswa.md'], budget: { tris: 22000 },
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
    return OUT + e * up * ((1 - seam * seam) * 0.004 + Math.sin(x * 2.3 + y * 0.21) * 0.008 + Math.sin(x * 6.1 - y * 0.35) * 0.003 * Math.max(0, 1 - y / 6)) + e * Math.max(0, 1.1 - y) * 0.05;
  };
}

export function clothMaterial(M, w) {
  // black silk in full daylight is a very dark grey on the photos (kiswa-04, -06): the satin figure a little lighter and glossier
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMap: M.env.day, envMapIntensity: 0.6 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tW = { value: w }; sh.uniforms.uLamp = M.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM; uniform sampler2D tW; uniform float uLamp;')
      .replace('#include <map_fragment>', `vec3 kW = texture2D(tW, vM / vec2(${REPEAT[0]}, ${REPEAT[1]})).rgb; float kS = abs(fract(vM.x / ${WEAVE_M}) - 0.5) * ${WEAVE_M};
        // from across the court the cloth is one even black (kiswa-04, f07-162692): figure and seams fade as they get too small to see
        float kPx = fwidth(vM.x) + fwidth(vM.y), kNear = 1.0 - smoothstep(0.012, 0.045, kPx); kW = mix(vec3(0.3, 0.5, 0.0), kW, kNear);
        float kSeam = 1.0 - smoothstep(0.476, 0.488, kS) * 0.3 * kNear, kPull = 1.0 + 0.07 * sin(vM.x * 1.7 + 0.6 * sin(vM.x * 0.9 + vM.y * 0.13)) + 0.04 * sin(vM.x * 4.3 - vM.y * 0.11);
        diffuseColor.rgb = mix(vec3(0.0240, 0.0238, 0.0262), vec3(0.0540, 0.0536, 0.0580), kW.r) * (0.75 + 0.5 * kW.g) * kSeam * kPull;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.97, 0.74, kW.r);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uLamp * diffuseColor.rgb * 0.12;');
  };
  m.customProgramCacheKey = () => 'mah-kiswa4'; return m;
}
const SMALL = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;   // phones: lighter sheets

export function build(M) {
  M = asM(M);
  const G = new Group(); G.name = 'kiswa';
  const cloth = [], gilt = [], edge = [];
  const y0 = { door: SHAD.h + 0.04, south: SHAD.h + 0.04, west: SHAD.h + 0.04, hijr: 0.1 };
  const put = (list, g, f) => { g.applyMatrix4(FACES[f].m); list.push(g); };
  // one embroidered piece: x0..x1 on the face, part u0..u1 of its picture
  const piece = (name, f, x0, x1, yc, h, u0 = 0, u1 = 1, off = 0.014) => {
    const zf = fold(f), g = gridFace([x0, x1], [yc - h / 2, yc + h / 2], 0.3, [], (x, y) => zf(x, y) + off), U = g.attributes.uv;
    for (let k = 0; k < U.count; k++) U.setXY(k, ...uvOf(name, u0 + (u1 - u0) * (U.getX(k) - x0) / (x1 - x0), 0.5 - (U.getY(k) - yc) / h));
    put(gilt, g, f);
  };
  const corner = (name, f, yc, w, h, off) => { const a = faceW(f) / 2 + OUT, b = faceW(NEXT[f]) / 2 + OUT; piece(name, f, a - w / 2, a + off, yc, h, 0, 0.5, off); piece(name, NEXT[f], -b - off, -b + w / 2, yc, h, 0.5, 1, off); };
  for (const f of Object.keys(FACES)) {
    const hw = faceW(f) / 2 + OUT, W = hw * 2;
    put(cloth, gridFace([-hw, hw], [y0[f], BODY.h - 0.12], 0.24, HOLES[f], fold(f)), f);
    // the rolled edges of the openings and of the hem
    for (const [a, , c, d] of HOLES[f].slice(0, 2)) { if (d > 3) continue; const x0 = Math.max(-hw, a), x1 = Math.min(hw, c); const top = f === 'door' ? [[x0, -DOOR.z - 1.14], [-DOOR.z + 1.14, x1]] : [[x0, x1]];   // not across the door
      for (const [p, q] of top) put(edge, box(q - p, 0.05, 0.05, (p + q) / 2, d, OUT + 0.02), f); for (const x of [a, c]) if (Math.abs(x) < hw) put(edge, box(0.05, d - y0[f], 0.05, x, (d + y0[f]) / 2, OUT + 0.03), f); }
    let xr = hw; WIDTHS[f].forEach((l, i) => { const x0 = i === 3 ? -hw : xr - l * W / WIDTHS[f].reduce((p, q) => p + q); piece(`belt-${f}-${i + 1}`, f, x0, xr, BELT.y, BELT.w); xr = x0; });   // from the right
    corner('square', f, ROW.y, ...SIZE.square, 0.012);
    const lamp = (n, x) => { const [w, h] = SIZE[n] || SIZE.pendant; piece(`pendant-${n}`, f, -hw + x - w / 2, -hw + x + w / 2, ROW.y, h); };
    if (f === 'door') {   // from the Black Stone corner: pendant, (curtain), pendant, the long panel, pendant
      lamp('hayy', 0.75); lamp('hamd', 5.0); lamp('rahman', 11.07);
      piece('long', f, -hw + 5.62, -hw + 5.62 + SIZE.long[0], ROW.y, SIZE.long[1]);
    } else {
      const s = W / 10.25; lamp('hayy', 1.14 * s); lamp('hamd', 5.125 * s); lamp('rahman', 9.11 * s);
      for (const [i, x] of [[2, 3.13], [1, 7.12]]) piece(`panel-${f}-${i}`, f, -hw + x * s - SIZE.panel[0] / 2, -hw + x * s + SIZE.panel[0] / 2, ROW.y, SIZE.panel[1]);
    }
  }
  for (let k = 0; k < 5; k++) corner('pendant-akbar', 'south', 6.75 - k * 1.03, ...SIZE.akbar, 0.02 + k * 0.001);
  // over the parapet: the cloth's rounded top edge, drawn in to the ropes
  const lip = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; lip.push([OUT - 0.13 + Math.cos(a) * 0.13, BODY.h - 0.12 + Math.sin(a) * 0.12]); } lip.push([-0.36, BODY.h - 0.005], [-0.38, BODY.h - 0.09]);
  cloth.push(sweepRect(lip, BODY.hx, BODY.hz, { smooth: true }).toNonIndexed());
  const w = weave(SMALL ? 512 : 1024), cm = clothMaterial(M, w); M.envMats.push(cm);
  const a = new Mesh(merge(cloth), cm); a.castShadow = a.receiveShadow = true; G.add(a);
  const e = new Mesh(merge(edge), cm); e.receiveShadow = true; G.add(e);
  const t = new Mesh(merge(gilt), thread(M, embroidery(SMALL ? 0.6 : 1))); t.receiveShadow = true; G.add(t);
  G.userData.cloth = cm; return G;
}
