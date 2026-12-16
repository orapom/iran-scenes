// The hull of a ship of the newest and heaviest class of American carrier (not any one ship: no name, number or
// marking anywhere), built from public plans and photos: 337 m overall on a 317 m waterline, 41 m beam at the waterline
// flaring out above it, ~12 m draft, the flight deck 78 m wide and ~20 m above the load waterline (31.5 m above the
// keel), the angled deck 9 degrees to port with its big overhang, the small island far aft on the starboard side,
// three deck-edge lifts (two to starboard forward of the island, one to port), sponsons and catwalks round the edges,
// a bulbous bow, four propellers and two rudders under a stern whose bottom rises to a flat transom.
//
// Ship coordinates (metres): x from the transom (0) to the bow (337), y up from the keel, z to starboard.
// Here also is the steel: haze grey paint in plates of slightly different age, welds and streaks of rust, the black
// boot-top and the red anti-fouling below the old waterline, soot round the fires, and the torn hole in her port side.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, Shape, ExtrudeGeometry, BoxGeometry,
  CylinderGeometry, SphereGeometry, InstancedMesh, Matrix4, Vector3, Quaternion, Euler, Color, DoubleSide, BackSide,
  MeshBasicMaterial, Vector2, LatheGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const L = 337, DECK = 31.5, DECK_UNDER = 29.6, HANGAR_DECK = 21.5, WL = 12;
// the hole: on the port side, forward of the port lift, at and just above where the water now stands
export const HOLE = { x: 95, y: 17.0, rx: 8.5, ry: 6.0 };
export const PORT_LIFT = { x0: 112, x1: 138 };
export const STBD_LIFTS = [{ x0: 88, x1: 114 }, { x0: 145, x1: 171 }];
export const ISLAND = { x0: 61, x1: 87, z0: 19.5, z1: 29.5 };

// ------------------------------------------------------------------ the shape
const stem = (y) => 311 + 21 * Math.pow(Math.min(1, y / DECK_UNDER), 1.15);   // the raked stem, from forefoot to deck
const keelY = (x) => x < 78 ? 9.5 * Math.pow(1 - x / 78, 1.7) : 0;               // the run: the bottom rising to the transom
function sectionHB(y) {   // half breadth amidships at height y
  if (y < 4) return 16.6 + Math.sqrt(Math.max(0, 16 - (4 - y) * (4 - y)));
  if (y < 12) return 20.5;
  return 20.5 + (y - 12) * 0.165 + Math.pow(Math.max(0, y - 20) / 10, 2) * 1.4;
}
export function hb(x, y) {
  let h = sectionHB(y);
  const s = stem(y);
  if (x > 175) {   // entrance: fine below, full and flared above
    const u = Math.min(1, (x - 175) / (s - 175));
    const k = 1.8 + 1.4 * Math.min(1, y / DECK_UNDER);
    h *= Math.pow(Math.max(0, 1 - Math.pow(u, k)), 0.55 + 0.25 * (1 - y / DECK_UNDER));
  }
  if (x < 72) { const u = (72 - x) / 69; h *= 1 - 0.1 * u * u - 0.08 * u * u * Math.max(0, 1 - y / 14); }
  return h;
}

// the flight deck seen from above, port side first (z < 0), from the stern round by the bow to the starboard quarter
export const OUTLINE = [
  [1, -28], [30, -31.5], [100, -37.5], [150, -42], [186, -46.5], [195, -46], [201, -38], [206, -30], [214, -24.5],
  [260, -22.5], [300, -20], [322, -16.5], [333, -12], [337, -6], [337, 9], [334, 13.5], [318, 18.5], [292, 24],
  [262, 28.5], [225, 31.5], [176, 31.5], [20, 31.5], [4, 29.5], [1, 25],
];
export function outlineZ(x, side) {   // the deck edge at x, on one side (-1 port, +1 starboard)
  const pts = side < 0 ? OUTLINE.slice(0, 15) : OUTLINE.slice(14).reverse();
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
    if ((x >= x0 && x <= x1) || (x >= x1 && x <= x0)) { const t = (x - x0) / ((x1 - x0) || 1); return z0 + (z1 - z0) * t; }
  }
  return side * 20;
}

function hullGeometry() {
  // stations along the length, closer together at the ends; rows round the section from keel to the gallery deck
  const NU = 150, NV = 44, VB = 8;
  const pos = [], uvs = [];
  const us = []; for (let i = 0; i <= NU; i++) { const t = i / NU; us.push(t < 0.5 ? 0.5 * Math.pow(t * 2, 1.35) : 1 - 0.5 * Math.pow((1 - t) * 2, 1.6)); }
  const grid = [];
  for (let i = 0; i <= NU; i++) {
    const row = [];
    for (let j = 0; j <= NV; j++) {
      let x, y, z;
      const xm = 3 + us[i] * (stem(15) - 3), yk = keelY(xm);
      if (j <= VB) {   // the flat bottom, from the keel out to the bilge
        y = yk + (i === NU ? 0 : 0); x = 3 + us[i] * (stem(y) - 3);
        const yb = keelY(x);
        y = yb; z = (j / VB) * Math.max(0, hb(x, yb + 0.01) - (yb > 0.5 ? 0 : 4.0)) ;
      } else {
        const v = (j - VB) / (NV - VB);
        const yb = keelY(xm);
        y = yb + Math.pow(v, 1.0) * (DECK_UNDER - yb);
        x = 3 + us[i] * (stem(y) - 3);
        z = hb(x, y);
      }
      row.push([x, y, z]);
    }
    grid.push(row);
  }
  // both sides; faces cut away where the port lift's opening and the hangar door are
  const idx = [];
  const put = (p, side) => { pos.push(p[0], p[1], p[2] * side); uvs.push(p[0], p[1]); return pos.length / 3 - 1; };
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) put(grid[i][j], side);
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = base + i * (NV + 1) + j, b = a + 1, c = a + NV + 1, d = c + 1;
      const cx = (grid[i][j][0] + grid[i + 1][j][0]) / 2, cy = (grid[i][j][1] + grid[i][j + 1][1]) / 2;
      if (side < 0 && cx > PORT_LIFT.x0 && cx < PORT_LIFT.x1 && cy > HANGAR_DECK + 0.3) continue;   // the port lift's door into the hangar
      if (side > 0 && STBD_LIFTS.some((l) => cx > l.x0 && cx < l.x1) && cy > HANGAR_DECK + 0.3) continue;
      if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  }
  // the transom: a flat face across the stern
  const tb = pos.length / 3;
  for (let j = 0; j <= NV; j++) { const p = grid[0][j]; pos.push(p[0], p[1], p[2], p[0], p[1], -p[2]); uvs.push(p[0], p[1], p[0], p[1]); }
  for (let j = 0; j < NV; j++) { const a = tb + j * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function bulbGeometry() {
  const g = new SphereGeometry(1, 40, 20); g.scale(10.5, 3.9, 3.3); g.translate(318.5, 5.2, 0);
  return g;
}

// the flight deck: a slab cut to the outline, with the deck lifts' edges and its thickness showing the catwalks
function deckGeometry() {
  const sh = new Shape(); OUTLINE.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const g = new ExtrudeGeometry(sh, { depth: DECK - DECK_UNDER, bevelEnabled: false, curveSegments: 1 });
  // shape (x, -z) -> ship xz; extrude depth -> up (a proper rotation, so the faces keep their winding)
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = -p.getY(i), e = p.getZ(i);
    p.setXYZ(i, x, DECK_UNDER + e, z);
    uv.setXY(i, x / L, (z + 46.5) / 78);
  }
  g.computeVertexNormals();
  return g;
}

// the walls of the gallery deck under the overhangs: from the hull's top edge out to the deck edge it is open
// framing in shadow; here a dark underside and a plated band hanging under the deck edge (the catwalks)
function undersideGeometry() {
  const sh = new Shape(); OUTLINE.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const g = new ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 1 });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getY(i), e = p.getZ(i); p.setXYZ(i, x, DECK_UNDER - 2.4 + e, z); }
  // pull the hanging band in so it sits just inside the deck edge
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    if (y < DECK_UNDER - 1) { const s = z > 0 ? 1 : -1; p.setZ(i, z - s * 1.4); }
  }
  g.computeVertexNormals();
  return g;
}

// sponsons: the boxes that carry the overhangs and the gun and missile mounts (shown unmanned and still)
function sponsons() {
  const parts = [];
  const box = (x0, x1, z0, z1, y0, y1) => { const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); parts.push(g); };
  // port: under the angled deck's overhang, aft and forward
  box(8, 34, -30, -21, 21, DECK_UNDER - 2.2);
  box(150, 192, -44, -22, 23.5, DECK_UNDER - 2.2);
  box(60, 96, -36, -22.5, 24.5, DECK_UNDER - 2.2);
  box(240, 270, -23, -18, 22, DECK_UNDER - 2.2);
  // starboard
  box(6, 30, 21, 29, 22, DECK_UNDER - 2.2);
  box(200, 232, 22, 30.5, 23, DECK_UNDER - 2.2);
  box(270, 296, 17, 23, 24, DECK_UNDER - 2.2);
  // the struts and knees under the overhangs
  for (let x = 102; x < 186; x += 12) { const zs = outlineZ(x, -1); const g = new BoxGeometry(0.8, 5.5, Math.abs(zs) - 22); g.rotateX(0.55); g.translate(x, 25.8, (zs - 22) / 2 + 0.3); parts.push(g); }
  return mergeGeometries(parts);
}

// four propellers (five blades, ~7 m across) on their shafts and struts, and two rudders
function running() {
  const parts = [];
  const xs = [[20, -13.5], [20, 13.5], [30, -6.5], [30, 6.5]];
  for (const [x, z] of xs) {
    const y = keelY(x) - 1.2;
    const hub = new CylinderGeometry(0.9, 1.1, 2.4, 12); hub.rotateZ(Math.PI / 2); hub.translate(x, y, z); parts.push(hub);
    const shaft = new CylinderGeometry(0.45, 0.45, 60, 8); shaft.rotateZ(Math.PI / 2 + 0.06); shaft.translate(x + 30, y + 1.8, z * 0.92); parts.push(shaft);
    for (let b = 0; b < 5; b++) {
      const bl = new BoxGeometry(0.35, 3.4, 1.6); bl.translate(0, 2.2, 0); bl.rotateY(0.5); bl.rotateX(b * Math.PI * 2 / 5);
      bl.translate(x - 0.3, y, z); parts.push(bl);
    }
    const strut = new BoxGeometry(1.2, 4.5, 0.6); strut.translate(x + 4, y + 2.2, z); parts.push(strut);
  }
  for (const z of [-9.5, 9.5]) { const r = new BoxGeometry(9, 8.5, 0.9); r.translate(12, keelY(12) - 3.6, z); parts.push(r); }
  return mergeGeometries(parts);
}

// ------------------------------------------------------------------ the steel
// The paint is drawn in the shader from the position on the ship, with the noise texture for its variation.
const STEEL_GLSL = /* glsl */`
  varying vec3 vSL; varying vec3 vSN;
  #ifndef UW_DECL
  uniform sampler2D uNoise; uniform float uTime;
  #endif
  uniform float uHot;
  uniform vec4 uSoot[4];
  float hn(vec2 p) { return texture2D(uNoise, p).r; }
  vec3 steelCol(vec3 p, vec3 n, out float rough, out float hot) {
    vec2 q = abs(n.z) > 0.6 ? p.xy : (abs(n.y) > 0.6 ? p.xz : p.zy);
    // haze grey, plate by plate a little different (patches of new paint, weathered old paint)
    vec2 plate = floor(vec2(q.x / 8.0, q.y / 2.6));
    float pv = fract(sin(dot(plate, vec2(12.9898, 78.233))) * 43758.5453);
    float big = hn(q * 0.004 + 0.1), mid = hn(q * 0.03), fine = texture2D(uNoise, q * 0.4).g;
    vec3 c = vec3(0.47, 0.5, 0.53) * (0.9 + 0.12 * pv + 0.16 * (big - 0.5) + 0.08 * (fine - 0.5));
    float patchy = smoothstep(0.6, 0.66, hn(floor(q / vec2(6.0, 3.0)) * 0.11 + 0.37));
    c = mix(c, c * vec3(0.84, 0.87, 0.9), patchy * 0.8);
    // welds between the plates
    vec2 fq = fract(vec2(q.x / 8.0, q.y / 2.6));
    float weld = (1.0 - smoothstep(0.0, 0.012, min(fq.x, 1.0 - fq.x))) + (1.0 - smoothstep(0.0, 0.03, min(fq.y, 1.0 - fq.y)));
    c *= 1.0 - 0.1 * clamp(weld, 0.0, 1.0);
    // streaks of rust and grime running down from the scuppers and the gallery deck
    float col = hn(vec2(q.x * 0.11, 0.3)) * hn(vec2(q.x * 0.023, 0.71));
    float run = smoothstep(0.42, 0.75, col) * smoothstep(0.0, 1.0, (p.y - 13.0) / 14.0) * (0.6 + 0.4 * hn(vec2(q.x * 0.5, q.y * 0.02)));
    c = mix(c, vec3(0.3, 0.2, 0.14), run * 0.42);
    c *= 1.0 - 0.18 * smoothstep(0.55, 0.8, mid) * (1.0 - smoothstep(10.0, 30.0, p.y));
    rough = 0.62 + 0.18 * mid;
    // the gallery deck under the flight deck's edge: dark openings, bays and doors between the plated panels
    if (abs(n.z) > 0.55 && p.y > 22.5 && p.y < 28.8 && p.x > 8.0 && p.x < 300.0) {
      float cell = floor(p.x / 11.0); float hv = fract(sin(cell * 91.7 + (n.z > 0.0 ? 3.0 : 0.0)) * 43758.5);
      float fx = fract(p.x / 11.0), top = 23.2 + hv * 1.6;
      if (hv > 0.4 && fx > 0.1 && fx < 0.92 - hv * 0.35 && p.y > top) { c = vec3(0.03, 0.032, 0.035) * (0.5 + 0.9 * (p.y - top) / 5.0); rough = 0.95; }
      else if (hv > 0.4 && fx > 0.08 && fx < 0.94 - hv * 0.35 && p.y > top - 0.25) c *= 0.6;
    }
    // the knuckle where the hull meets the gallery, and a rubbing strake
    c *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.2, abs(p.y - 22.4))) - 0.15 * (1.0 - smoothstep(0.0, 0.12, abs(p.y - 16.8)));
    // hawse pipes in the bow, with rust weeping from them
    if (p.x > 300.0 && abs(n.z) > 0.3) { vec2 d = vec2((p.x - 311.0) / 1.7, (p.y - 24.5) / 1.3); float dd = dot(d, d); if (dd < 1.0) c = vec3(0.03); else if (d.y < 0.0 && abs(d.x) < 0.8) c = mix(c, vec3(0.32, 0.18, 0.1), 0.6 * exp(d.y * 0.25)); }
    // the stern: open bays across the transom (the fantail)
    if (n.x < -0.7 && p.y > 18.5 && p.y < 28.6) { float fz = fract((p.z + 40.0) / 8.5); if (fz > 0.14 && fz < 0.86 && p.y > 20.5) { c = vec3(0.035); rough = 0.95; } }
    // the old waterline: black boot-top, red anti-fouling below, with the salt stain above
    float bt0 = 10.6 + (hn(vec2(q.x * 0.05, 0.5)) - 0.5) * 0.15, bt1 = 13.4;
    if (p.y < bt1 && abs(n.y) < 0.95) {
      c = p.y > bt0 ? vec3(0.06, 0.065, 0.07) * (0.9 + 0.2 * mid) : vec3(0.34, 0.11, 0.085) * (0.8 + 0.3 * big + 0.15 * fine);
      rough = 0.7;
    }
    if (n.y < -0.6 && p.y < 3.0) c = vec3(0.3, 0.1, 0.08) * (0.8 + 0.3 * big);
    c = mix(c, c * 1.15 + 0.04, smoothstep(13.4, 13.8, p.y) * (1.0 - smoothstep(13.8, 17.0, p.y)) * 0.6);
    // soot above and round the fires
    float s = 0.0;
    for (int i = 0; i < 4; i++) {
      vec4 S = uSoot[i]; if (S.w <= 0.0) continue;
      vec3 d = p - S.xyz; d.y = d.y > 0.0 ? d.y * 0.35 : d.y * 2.0;
      s = max(s, exp(-dot(d, d) / (S.w * S.w)) * (0.75 + 0.25 * hn(p.xy * 0.08 + p.z * 0.05)));
    }
    c = mix(c, vec3(0.025, 0.022, 0.02), clamp(s * 1.25, 0.0, 1.0));
    rough = mix(rough, 0.95, s);
    // the torn hole: blackened and blistered plates, a glowing ragged rim
    hot = 0.0;
    if (p.z < -5.0) {
      vec2 hq = (p.xy - vec2(${HOLE.x.toFixed(1)}, ${HOLE.y.toFixed(1)})) / vec2(${HOLE.rx.toFixed(1)}, ${HOLE.ry.toFixed(1)});
      float ang = atan(hq.y, hq.x);
      float rim = length(hq) - (0.82 + 0.28 * hn(vec2(ang * 0.35, 0.2)) + 0.18 * hn(vec2(ang * 1.6, 0.6)));
      float burnt = 1.0 - smoothstep(0.0, 1.8, rim);
      c = mix(c, vec3(0.04, 0.035, 0.03), burnt);
      c = mix(c, vec3(0.32, 0.18, 0.1), burnt * smoothstep(0.55, 0.85, hn(p.xy * 0.6)) * 0.5);
      hot = (1.0 - smoothstep(0.0, 0.35, rim)) * (0.6 + 0.4 * hn(vec2(ang * 3.0, uTime * 0.3)));
      rough = mix(rough, 0.9, burnt);
    }
    return c;
  }`;

export function steelMaterial(U, opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0.1, side: opts.side ?? 0 });
  m.userData.soot = U.uSoot;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNoise = U.uNoise; sh.uniforms.uSoot = U.uSoot; sh.uniforms.uHot = U.uHot; sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSL; varying vec3 vSN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSL = position; vSN = normal;
        #ifdef USE_INSTANCING
          vSL = (instanceMatrix * vec4(position, 1.0)).xyz; vSN = mat3(instanceMatrix) * normal;
        #endif
        ${opts.offset ? `vSL += vec3(${opts.offset.map((v) => v.toFixed(2)).join(',')});` : ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + STEEL_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float sRough, sHot; vec3 sc = steelCol(vSL, normalize(vSN), sRough, sHot);
        ${opts.hole ? `if (vSL.z < -5.0) { vec2 hq = (vSL.xy - vec2(${HOLE.x.toFixed(1)}, ${HOLE.y.toFixed(1)})) / vec2(${HOLE.rx.toFixed(1)}, ${HOLE.ry.toFixed(1)});
          float ang = atan(hq.y, hq.x); if (length(hq) < 0.82 + 0.28 * hn(vec2(ang * 0.35, 0.2)) + 0.18 * hn(vec2(ang * 1.6, 0.6)) - 0.05) discard; }` : ''}
        diffuseColor.rgb *= sc ${opts.tint ? `* vec3(${opts.tint.map((v) => v.toFixed(3)).join(',')})` : ''};`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = sRough;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.36, 0.08) * sHot * uHot * 3.0;`);
  };
  m.customProgramCacheKey = () => 'steel' + (opts.hole ? 'h' : '') + (opts.tint ? 't' : '') + (opts.offset ? 'o' : '') + (opts.side ?? 0);
  return m;
}

// ------------------------------------------------------------------ the ship's hull, as a group in ship coordinates
export function buildHull(U, deckTex, underwater) {
  const group = new Group();
  const steel = underwater(steelMaterial(U, { hole: true, side: DoubleSide }), U, { tag: 'hull' });
  const hull = new Mesh(hullGeometry(), steel); group.add(hull);
  const bulb = new Mesh(bulbGeometry(), steel); group.add(bulb);
  const runGear = new Mesh(running(), underwater(steelMaterial(U, { tint: [0.75, 0.55, 0.42] }), U, { tag: 'run' })); group.add(runGear);
  const spon = new Mesh(sponsons(), underwater(steelMaterial(U, {}), U, { tag: 'spon' })); group.add(spon);
  const under = new Mesh(undersideGeometry(), underwater(steelMaterial(U, { tint: [0.55, 0.56, 0.58] }), U, { tag: 'und' })); group.add(under);

  // the flight deck itself, with its painted markings and non-skid (deck.js) and soot near the fires
  const deckMat = new MeshStandardMaterial({ map: deckTex.map, roughnessMap: deckTex.rough, roughness: 1, metalness: 0.05, color: 0xffffff });
  deckMat.onBeforeCompile = (sh) => {
    sh.uniforms.uSoot = U.uSoot; sh.uniforms.uNoise = U.uNoise; sh.uniforms.uWet = U.uWet;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDL = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vDL; uniform vec4 uSoot[4]; uniform vec4 uWet;
        #ifndef UW_DECL
        uniform sampler2D uNoise;
        #endif`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        if (vDL.y < ${(DECK - 0.05).toFixed(2)}) diffuseColor.rgb = vec3(0.16, 0.165, 0.17) * (0.8 + 0.4 * texture2D(uNoise, vDL.xy * vec2(0.05, 0.6)).r);
        float s = 0.0;
        for (int i = 0; i < 4; i++) { vec4 S = uSoot[i]; if (S.w <= 0.0) continue; vec3 d = vDL - S.xyz; s = max(s, exp(-dot(d.xz, d.xz) / (S.w * S.w * 2.2))); }
        s *= 0.7 + 0.5 * texture2D(uNoise, vDL.xz * 0.05).g;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02), clamp(s, 0.0, 1.0));
        // wet: the low (port) side and the forward deck, washed by the sea and the sprinklers
        float wet = clamp(smoothstep(uWet.x, uWet.y, vDL.x) + smoothstep(uWet.z, uWet.w, -vDL.z) * 0.7, 0.0, 1.0) * smoothstep(0.3, 0.6, texture2D(uNoise, vDL.xz * 0.02).b + 0.2);
        diffuseColor.rgb *= 1.0 - 0.45 * wet;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.12, wet * 0.9);`);
  };
  const deck = new Mesh(deckGeometry(), underwater(deckMat, U, { tag: 'deck' })); group.add(deck);

  // the hangar inside: dark, lit by a few lamps and by the fire inside the hole
  const hangarMat = underwater(new MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.9, side: BackSide, emissive: 0x000000 }), U, { tag: 'hang' });
  const hg = new BoxGeometry(190, 8.0, 38); hg.translate(165, HANGAR_DECK + 4.0, 0);
  const hangar = new Mesh(hg, hangarMat); group.add(hangar);
  // the cavity behind the torn hole, glowing with the fire inside
  const cav = new BoxGeometry(26, 15, 14); cav.translate(HOLE.x, HOLE.y, -12);
  const cavMat = new MeshBasicMaterial({ color: 0xffffff, side: BackSide });
  cavMat.onBeforeCompile = (sh) => {
    sh.uniforms.uNoise = U.uNoise; sh.uniforms.uTime = U.uTime; sh.uniforms.uHot = U.uHot;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCL = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCL; uniform sampler2D uNoise; uniform float uTime, uHot;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float n = texture2D(uNoise, vCL.xy * 0.06 + vec2(0.0, -uTime * 0.25)).r * 0.6 + texture2D(uNoise, vCL.zy * 0.11 + vec2(uTime * 0.05, -uTime * 0.4)).g * 0.6;
        float lo = 1.0 - smoothstep(${(HOLE.y - 8).toFixed(1)}, ${(HOLE.y + 6).toFixed(1)}, vCL.y);
        diffuseColor.rgb = mix(vec3(0.05, 0.02, 0.01), vec3(3.2, 1.1, 0.25), clamp(n * 1.3 - 0.35 + lo * 0.5, 0.0, 1.0)) * uHot;`);
  };
  const cavity = new Mesh(cav, cavMat); group.add(cavity);

  // white life-raft canisters in their racks along the catwalks under the deck edge (Ford's sides carry rows of them)
  const canG = new CylinderGeometry(0.42, 0.42, 1.5, 10); canG.rotateX(Math.PI / 2);
  const cans = [];
  const rack = (x0, x1, side, y) => { for (let x = x0; x < x1; x += 1.25) { const z = outlineZ(x, side) - side * 1.1; cans.push([x, y, z]); } };
  rack(36, 92, -1, DECK_UNDER - 1.4); rack(214, 252, -1, DECK_UNDER - 1.4); rack(262, 300, -1, DECK_UNDER - 1.4);
  rack(176, 222, 1, DECK_UNDER - 1.4); rack(30, 58, 1, DECK_UNDER - 1.4); rack(120, 140, 1, DECK_UNDER - 1.4);
  const canMat = underwater(new MeshStandardMaterial({ color: 0xd9d6cc, roughness: 0.5 }), U, { tag: 'can' });
  const canIM = new InstancedMesh(canG, canMat, cans.length);
  const m4 = new Matrix4();
  cans.forEach((c, i) => { canIM.setMatrixAt(i, m4.makeTranslation(c[0], c[1] + (i % 2) * 0.9, c[2])); });
  group.add(canIM);

  return { group, hull, deck, cans: canIM, canList: cans };
}
