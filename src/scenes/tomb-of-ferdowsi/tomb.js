// The mausoleum: a white-cream marble monument in the Achaemenid manner on a wide terrace. Measured from the classic
// photo along the pool (the cube 12.7 m wide sets the scale) and from the published sizes:
//   terrace  38 m across its front, 3.2 m high, with a 15 m flight of 16 steps in the middle between cheek walls
//   ledge    20 m, 0.55 m        lower tier 18.3 m, 1.8 m        skirt (chamfered) up to the plinth
//   plinth   16.4 m, 2.35 m, a carved band of verse along its top, a thin slab under the cube
//   cube     12.7 m square, 10 m high: four 3/4 columns at the corners and two half columns on each face (12 in all),
//            fluted over the upper three quarters, bell and volute capitals carrying back-to-back bull protomes, a
//            square sunk panel over each capital, the tall sunk inscription panel between the middle columns with the
//            winged emblem above it, a row of dentils, a plain frieze and a projecting cornice
//   attic    two stepped blocks: 9 m x 1.8 m, then 5.5 m x 1.25 m
// The inscriptions are an abstract carved texture (rows of cartouches with calligraphic strokes), not real text.
//
// Frame: x across (right +), y up, z toward the camera; the cube's middle is at x = z = 0.
import {
  BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, BufferGeometry, Float32BufferAttribute,
  Mesh, Group, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, Vector2, LinearMipmapLinearFilter,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { normalCanvas, blockTone, MARBLE_M } from './tex.js';

export const T = {
  terW: 38, terH: 2.6, terF: 15, terB: -15,
  ledgeW: 20, ledgeH: 0.55, ledgeF: 10.6,
  lowW: 18.3, lowH: 1.8,
  skirtH: 1.05, plinW: 16.4, plinH: 2.35, slab: 0.25,
  cubeW: 12.7, cubeH: 10,
  att1W: 9, att1H: 2.3, att2W: 5.5, att2H: 1.55,
  stairW: 15, steps: 13, rise: 0.2, tread: 0.34,
};
// heights
export const Y = {};
Y.ter = T.terH; Y.ledge = Y.ter + T.ledgeH; Y.low = Y.ledge + T.lowH; Y.skirt = Y.low + T.skirtH; Y.plin = Y.skirt + T.plinH; Y.cube0 = Y.plin + T.slab;
Y.cube1 = Y.cube0 + T.cubeH; Y.att1 = Y.cube1 + T.att1H; Y.att2 = Y.att1 + T.att2H;
export const STAIR_Z = T.terF + T.steps * T.tread;   // the foot of the flight

const CH = T.cubeW / 2;
const COL_IN = 2.65, COL_CORNER = CH - 0.15, COL_H = 7.0, COL_R = 0.36;
const PANEL = { x: 1.85, y0: 0.55, y1: 6.2 }, EMBLEM = { y0: 6.45, y1: 8.0 };
const DENT0 = 8.5;

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };

// planar UVs in metres by the face's main axis (front/back: x,y; sides: z,y; tops: x,z)
function planarUV(g, s = 1 / MARBLE_M, ox = 0, oy = 0) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay > ax && ay > az) { u = p.getX(i); v = p.getZ(i); } else if (ax > az) { u = p.getZ(i) + 0.37; v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = (u + ox) * s; uv[i * 2 + 1] = (v + oy) * s;
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}

// ---------------------------------------------------------------------------------------------- painted sheets
// the cube's face, 12.7 x 10 m (the same on all four sides)
function paintFace() {
  const W = 1536, H = Math.round(W * T.cubeH / T.cubeW), P = W / T.cubeW, r = rng(1020), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  const X = (x) => (x + CH) * P, Yp = (y) => (T.cubeH - y) * P;
  a.fillStyle = '#bdb5a6'; a.fillRect(0, 0, W, H); d.fillStyle = 'rgb(0,0,90)'; d.fillRect(0, 0, W, H);
  const rgb = (c, k = 1) => `rgb(${Math.round(Math.min(1, c[0] * k) * 255)},${Math.round(Math.min(1, c[1] * k) * 255)},${Math.round(Math.min(1, c[2] * k) * 255)})`;
  const hgt = (h) => `rgb(0,0,${Math.round(h * 255)})`;
  // ashlar courses: a 35 cm base course, then 40 cm courses up to the dentils, then the frieze course
  const courses = [[0, 0.35]];
  for (let y = 0.35; y < DENT0 - 0.01; y += 0.4) courses.push([y, Math.min(DENT0, y + 0.4)]);
  courses.push([DENT0, 8.8], [8.8, 9.3], [9.3, T.cubeH]);
  for (const [y0, y1] of courses) {
    let x = -CH - R(0, 1.2);
    while (x < CH) {
      const w = R(0.55, 1.6), c = blockTone(r);
      a.fillStyle = rgb(c); a.fillRect(X(x) + 1, Yp(y1) + 1, w * P - 2, (y1 - y0) * P - 2);
      d.fillStyle = hgt(0.8); d.fillRect(X(x) + 1, Yp(y1) + 1, w * P - 2, (y1 - y0) * P - 2);
      // veins and cloudy stains inside the block
      for (let k = 0; k < 3; k++) {
        a.strokeStyle = `rgba(${r() < 0.6 ? '150,130,110' : '240,235,225'},${R(0.08, 0.2)})`; a.lineWidth = R(0.6, 1.6);
        a.beginPath(); let vx = X(x + R(0, w)), vy = Yp(y1 - R(0, y1 - y0)); a.moveTo(vx, vy);
        for (let s = 0; s < 6; s++) { vx += R(-8, 14); vy += R(-5, 5); a.lineTo(vx, vy); } a.stroke();
      }
      for (let k = 0; k < 6; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '170,140,110' : '250,246,236'},${R(0.04, 0.1)})`; a.beginPath(); a.ellipse(X(x + R(0, w)), Yp(R(y0, y1)), R(4, 30), R(2, 10), 0, 0, 6.28); a.fill(); }
      x += w;
    }
  }
  // a sunk rectangle with a moulded frame (the frame steps in twice); the field is set back
  const sunk = (xa, xb, ya, yb, fw, field) => {
    const st = [[0, 0.95, 0.9], [fw * 0.35, 0.7, 0.86], [fw * 0.6, 0.85, 0.9], [fw, 0.5, 0.82]];
    for (const [o, h, k] of st) {
      a.fillStyle = rgb(field, k + 0.12); a.fillRect(X(xa + o), Yp(yb - o), (xb - xa - 2 * o) * P, (yb - ya - 2 * o) * P);
      d.fillStyle = hgt(h); d.fillRect(X(xa + o), Yp(yb - o), (xb - xa - 2 * o) * P, (yb - ya - 2 * o) * P);
    }
    // shadow along the top and left inner edge of the field (sunk), light on the bottom lip
    a.fillStyle = 'rgba(60,50,40,.18)'; a.fillRect(X(xa + fw), Yp(yb - fw), (xb - xa - 2 * fw) * P, 0.07 * P);
    a.fillRect(X(xa + fw), Yp(yb - fw), 0.05 * P, (yb - ya - 2 * fw) * P);
  };
  // the inscription panel: one smooth slab, two columns of sixteen cartouches
  const field = [0.9, 0.86, 0.78];
  sunk(-PANEL.x, PANEL.x, PANEL.y0, PANEL.y1, 0.24, field);
  {
    const x0 = -PANEL.x + 0.34, x1 = PANEL.x - 0.34, y0 = PANEL.y0 + 0.3, y1 = PANEL.y1 - 0.3, rows = 13, cw = (x1 - x0) / 2, rh = (y1 - y0) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < 2; i++) {
      const cx0 = x0 + i * cw + 0.06, cx1 = x0 + (i + 1) * cw - 0.06, cy0 = y1 - (j + 1) * rh + 0.04, cy1 = y1 - j * rh - 0.04;
      // cartouche: a thin raised outline with rounded ends
      a.strokeStyle = 'rgba(120,105,85,.35)'; a.lineWidth = 1.2; d.strokeStyle = hgt(0.7); d.lineWidth = 2;
      for (const g of [a, d]) { g.beginPath(); g.roundRect(X(cx0), Yp(cy1), (cx1 - cx0) * P, (cy1 - cy0) * P, (cy1 - cy0) * P * 0.45); g.stroke(); }
      // the words: a baseline with tall strokes, bowls, loops and dots, incised (dark, low)
      a.strokeStyle = 'rgba(70,58,46,.92)'; d.strokeStyle = hgt(0.2); a.lineWidth = d.lineWidth = 2.6;
      const by = cy0 + (cy1 - cy0) * 0.38;
      let x = cx1 - 0.08;
      while (x > cx0 + 0.1) {
        const wl = R(0.08, 0.26);
        for (const g of [a, d]) {
          g.beginPath(); g.moveTo(X(x), Yp(by));
          g.bezierCurveTo(X(x - wl * 0.3), Yp(by - R(0, 0.05)), X(x - wl * 0.7), Yp(by + R(-0.03, 0.04)), X(x - wl), Yp(by));
          if (r() < 0.6) { const tx = x - R(0, wl); g.moveTo(X(tx), Yp(by)); g.lineTo(X(tx + R(-0.01, 0.03)), Yp(by + R(0.11, 0.2))); }
          if (r() < 0.35) { const tx = x - R(0, wl); g.moveTo(X(tx), Yp(by)); g.quadraticCurveTo(X(tx - 0.05), Yp(by - 0.09), X(tx - 0.1), Yp(by - 0.02)); }
          g.stroke();
        }
        if (r() < 0.5) { a.fillStyle = 'rgba(85,72,58,.85)'; a.fillRect(X(x - R(0, wl)), Yp(by + (r() < 0.5 ? 0.06 : -0.05)), 2.2, 2.2); }
        x -= wl + R(0.03, 0.07);
      }
    }
  }
  // the winged emblem over the panel: spread wings of three rows of feathers, a ring in the middle, the figure rising
  // from it, a fanned tail and two streamers; raised relief
  {
    const cx = 0, cy = (EMBLEM.y0 + EMBLEM.y1) / 2 + 0.05, span = 1.75;
    sunk(-2.0, 2.0, EMBLEM.y0 - 0.12, EMBLEM.y1 + 0.12, 0.08, [0.88, 0.84, 0.76]);
    const lit = 'rgba(250,246,238,.9)', dark = 'rgba(110,95,78,.6)';
    for (const s of [-1, 1]) {
      for (let row = 0; row < 3; row++) {
        const len = span * (1 - row * 0.12), y = cy + 0.12 - row * 0.12;
        for (let f = 0; f < 11; f++) {
          const t = f / 10, x0 = cx + s * (0.35 + t * (len - 0.35)), x1 = x0 + s * 0.04;
          const top = y + 0.12 * (1 - Math.pow(t, 2)) + (row === 0 ? 0.08 * t : 0), bot = top - 0.16 - row * 0.02;
          for (const [g, col] of [[a, lit], [d, hgt(0.98 - row * 0.05)]]) { g.fillStyle = col; g.beginPath(); g.moveTo(X(x0), Yp(top)); g.lineTo(X(x1 + s * (len / 11) * 0.8), Yp(top - 0.03)); g.lineTo(X(x1 + s * (len / 11) * 0.6), Yp(bot)); g.lineTo(X(x0), Yp(bot + 0.02)); g.closePath(); g.fill(); }
          a.strokeStyle = dark; a.lineWidth = 1; a.beginPath(); a.moveTo(X(x0), Yp(top)); a.lineTo(X(x0), Yp(bot + 0.02)); a.stroke();
        }
      }
      // streamers curling down
      for (const [g, col, lw] of [[a, lit, 4], [d, hgt(0.95), 4]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(X(cx + s * 0.2), Yp(cy - 0.12)); g.bezierCurveTo(X(cx + s * 0.55), Yp(cy - 0.3), X(cx + s * 0.75), Yp(cy - 0.45), X(cx + s * 0.55), Yp(cy - 0.6)); g.stroke(); }
    }
    // tail: fanned feathers below the ring
    for (let f = -4; f <= 4; f++) for (const [g, col] of [[a, lit], [d, hgt(0.93)]]) { g.fillStyle = col; g.beginPath(); g.moveTo(X(cx + f * 0.025), Yp(cy - 0.1)); g.lineTo(X(cx + f * 0.07 - 0.03), Yp(cy - 0.55)); g.lineTo(X(cx + f * 0.07 + 0.03), Yp(cy - 0.55)); g.closePath(); g.fill(); }
    // ring and figure
    for (const [g, col, h] of [[a, lit, 1], [d, hgt(1), 1]]) {
      g.strokeStyle = col; g.lineWidth = 0.07 * P; g.beginPath(); g.arc(X(cx), Yp(cy), 0.2 * P, 0, 6.28); g.stroke();
      g.fillStyle = col; g.beginPath(); g.ellipse(X(cx), Yp(cy + 0.36), 0.11 * P, 0.24 * P, 0, 0, 6.28); g.fill();
      g.beginPath(); g.arc(X(cx), Yp(cy + 0.66), 0.08 * P, 0, 6.28); g.fill();
      g.fillRect(X(cx - 0.05), Yp(cy + 0.82), 0.1 * P, 0.1 * P);
    }
    a.strokeStyle = dark; a.lineWidth = 1.2; a.beginPath(); a.arc(X(cx), Yp(cy), 0.24 * P, 0.2, 2.9); a.stroke();
  }
  // a square sunk panel over every capital, and a smaller one either side of the emblem in the corner bays
  for (const xc of [-COL_CORNER + 0.15, -COL_IN, COL_IN, COL_CORNER - 0.15]) sunk(xc - 0.48, xc + 0.48, 7.2, 8.25, 0.1, [0.9, 0.86, 0.79]);
  for (const s of [-1, 1]) sunk(s * 4.35 - 0.9, s * 4.35 + 0.9, 6.85, 8.25, 0.12, [0.9, 0.86, 0.79]);
  // the frieze course above the dentils: a faint guilloche band
  for (let x = -CH; x < CH; x += 0.32) { a.strokeStyle = 'rgba(120,105,88,.35)'; a.lineWidth = 1.2; a.beginPath(); a.arc(X(x + 0.16), Yp(9.05), 0.11 * P, 0, 6.28); a.stroke(); d.strokeStyle = hgt(0.9); d.lineWidth = 2; d.beginPath(); d.arc(X(x + 0.16), Yp(9.05), 0.11 * P, 0, 6.28); d.stroke(); }
  // weathering painted in: darker grime just above the base course and under the panel sill, rain streaks
  for (let k = 0; k < 220; k++) { const x = R(-CH, CH), y = R(0.5, 9.2), l = R(0.3, 2.4); const g = a.createLinearGradient(0, Yp(y), 0, Yp(y - l)); g.addColorStop(0, `rgba(90,80,66,${R(0.05, 0.14)})`); g.addColorStop(1, 'rgba(90,80,66,0)'); a.fillStyle = g; a.fillRect(X(x), Yp(y), R(1, 4), l * P); }
  const map = new CanvasTexture(ca); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; map.minFilter = LinearMipmapLinearFilter;
  const normalMap = new CanvasTexture(normalCanvas(cd, 3.0)); normalMap.anisotropy = 8;
  return { map, normalMap };
}

// the plinth's face: 16.4 x 2.35 m; plain ashlar with a band of verse in long cartouches along its upper half
function paintPlinth() {
  const W = 2048, Hm = T.plinH, H = Math.round(W * Hm / T.plinW), P = W / T.plinW, r = rng(1021), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  const X = (x) => (x + T.plinW / 2) * P, Yp = (y) => (Hm - y) * P, hgt = (h) => `rgb(0,0,${Math.round(h * 255)})`;
  const rgb = (c, k = 1) => `rgb(${Math.round(Math.min(1, c[0] * k) * 255)},${Math.round(Math.min(1, c[1] * k) * 255)},${Math.round(Math.min(1, c[2] * k) * 255)})`;
  a.fillStyle = '#bdb5a6'; a.fillRect(0, 0, W, H); d.fillStyle = 'rgb(0,0,90)'; d.fillRect(0, 0, W, H);
  for (const [y0, y1] of [[0, 0.45], [0.45, 0.95], [0.95, 2.35]]) {
    let x = -T.plinW / 2 - R(0, 1);
    while (x < T.plinW / 2) { const w = y0 > 0.9 ? R(1.6, 2.6) : R(0.7, 1.7), c = blockTone(r); a.fillStyle = rgb(c); a.fillRect(X(x) + 1, Yp(y1) + 1, w * P - 2, (y1 - y0) * P - 2); d.fillStyle = hgt(0.8); d.fillRect(X(x) + 1, Yp(y1) + 1, w * P - 2, (y1 - y0) * P - 2); x += w; }
  }
  // the verse band: a framed strip 1.0 m high with a row of long cartouches
  const by0 = 1.12, by1 = 2.12;
  a.fillStyle = 'rgba(232,224,208,.6)'; a.fillRect(X(-7.6), Yp(by1), 15.2 * P, (by1 - by0) * P);
  a.strokeStyle = 'rgba(110,96,80,.6)'; a.lineWidth = 2; a.strokeRect(X(-7.6), Yp(by1), 15.2 * P, (by1 - by0) * P);
  d.strokeStyle = hgt(0.95); d.lineWidth = 4; d.strokeRect(X(-7.6), Yp(by1), 15.2 * P, (by1 - by0) * P);
  // two continuous lines of carved script across the band (r331), between bands of a running scroll border
  for (const yb of [by0 + 0.06, by1 - 0.06]) for (let x = -7.5; x < 7.5; x += 0.16) for (const [g, col, lw] of [[a, 'rgba(110,96,80,.45)', 1.2], [d, hgt(0.85), 2]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(X(x + 0.08), Yp(yb), 0.045 * P, 0, 6.28); g.stroke(); }
  for (let row = 0; row < 2; row++) {
    const base = by0 + 0.2 + (1 - row) * 0.38;
    let xx = 7.4;
    while (xx > -7.4) {
      const wl = R(0.06, 0.26);
      for (const [g, col, lw] of [[a, 'rgba(70,58,46,.9)', 2.4], [d, hgt(0.2), 2.4]]) {
        g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(X(xx), Yp(base)); g.bezierCurveTo(X(xx - wl * 0.3), Yp(base - R(0, 0.05)), X(xx - wl * 0.7), Yp(base + R(-0.03, 0.04)), X(xx - wl), Yp(base));
        if (r() < 0.55) { const tx = xx - R(0, wl); g.moveTo(X(tx), Yp(base)); g.lineTo(X(tx + R(-0.01, 0.03)), Yp(base + R(0.1, 0.19))); }
        if (r() < 0.3) { const tx = xx - R(0, wl); g.moveTo(X(tx), Yp(base)); g.quadraticCurveTo(X(tx - 0.05), Yp(base - 0.1), X(tx - 0.12), Yp(base - 0.03)); }
        g.stroke();
      }
      if (r() < 0.4) { a.fillStyle = 'rgba(70,58,46,.9)'; a.fillRect(X(xx - R(0, wl)), Yp(base + (r() < 0.5 ? 0.07 : -0.06)), 3, 3); }
      xx -= wl + (r() < 0.12 ? R(0.12, 0.25) : R(0.02, 0.06));
    }
  }
  for (let k = 0; k < 160; k++) { const x = R(-8.2, 8.2), y = R(0.3, 2.3), l = R(0.2, 1.2); const g = a.createLinearGradient(0, Yp(y), 0, Yp(y - l)); g.addColorStop(0, `rgba(90,80,66,${R(0.05, 0.12)})`); g.addColorStop(1, 'rgba(90,80,66,0)'); a.fillStyle = g; a.fillRect(X(x), Yp(y), R(1, 4), l * P); }
  const map = new CanvasTexture(ca); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; map.minFilter = LinearMipmapLinearFilter;
  const normalMap = new CanvasTexture(normalCanvas(cd, 3.0));
  return { map, normalMap };
}

// ---------------------------------------------------------------------------------------------- shader patch
// weathering (broad tone, grime toward the foot, dark streaks under every ledge), and at night the floodlights: warm
// uplights at the foot of each tier and at every column of the cube, brightest low and fading upward, as in the photos
// (the stone turns gold-amber, the cornice and attic a little dimmer)
const COLX = [COL_IN, COL_CORNER].map((v) => v.toFixed(2));
export function tombPatch(m, U, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol, tNoise: { value: U.noise } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq; varying vec3 vNq;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz; vNq = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; uniform sampler2D tNoise; varying vec3 vWq; varying vec3 vNq;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float tq = abs(vNq.z) > abs(vNq.x) ? vWq.x : vWq.z;
          vec4 nz = texture2D(tNoise, vec2(tq, vWq.y) * 0.04);
          vec4 st = texture2D(tNoise, vec2(tq * 0.9, vWq.y * 0.035));
          diffuseColor.rgb *= 0.9 + 0.16 * nz.r;
          // streaks: thin vertical runs of grime
          float streak = smoothstep(0.55, 0.8, st.b) * 0.12;
          diffuseColor.rgb *= 1.0 - streak * vec3(0.9, 1.0, 1.15);
          // dust and splash toward the ground
          diffuseColor.rgb *= mix(0.86, 1.0, smoothstep(0.0, 1.4, vWq.y));
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float yb = vWq.y < ${Y.ter.toFixed(2)} ? 0.0 : vWq.y < ${Y.cube0.toFixed(2)} ? ${Y.ter.toFixed(2)} : ${Y.cube0.toFixed(2)};
          float h = max(vWq.y - yb, 0.0);
          float tq = abs(abs(vNq.z) > abs(vNq.x) ? vWq.x : vWq.z);
          float fan = 0.0;
          if (vWq.y > ${Y.cube0.toFixed(2)}) { float d1 = tq - ${COLX[0]}, d2 = tq - ${COLX[1]}; fan = exp(-d1 * d1 * 1.2) + exp(-d2 * d2 * 1.2); fan *= exp(-h / 5.0); }
          if (vWq.y < ${Y.ter.toFixed(2)}) { float a1 = abs(vWq.x) - 11.0, a2 = abs(vWq.x) - 17.0; fan = (exp(-a1 * a1 * 0.12) + exp(-a2 * a2 * 0.12)) * exp(-h / 2.5); }
          float flood = 0.62 + 0.4 * exp(-h / 5.0) + 0.22 * fan;   // an even wash up to the roof, a little brighter low and at the columns
          float up = vNq.y > 0.6 ? 0.35 : 1.0;   // ledges' tops catch less of the uplight
          float down = vNq.y < -0.6 ? 1.3 : 1.0;  // soffits of the cornice glow
          // the lamps stand in front and below: faces turned to them (and the relief of the normal map) catch more
          vec3 Lv = normalize(mat3(viewMatrix) * vec3(0.0, -0.3, 1.0));
          float lam = 0.5 + 0.6 * max(dot(normal, Lv), 0.0);
          totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.9 * k).toFixed(3)} * flood * up * down * lam;
        }`);
  };
  m.customProgramCacheKey = () => 'tf-tomb-' + key;
}

// ---------------------------------------------------------------------------------------------- the column
// a Persepolitan column 7 m high: square plinth, torus, plain lower shaft, fluted upper shaft, bell, volute block, and
// the double bull capital (two bull foreparts back to back along the wall)
function columnGeometry() {
  const parts = [];
  parts.push(box(-0.5, 0.5, 0, 0.25, -0.5, 0.5));
  parts.push(new LatheGeometry([[0, 0.25], [0.5, 0.25], [0.52, 0.32], [0.5, 0.42], [0.42, 0.5], [0.4, 0.56], [0.37, 0.6], [0, 0.6]].map(([x, y]) => new Vector2(x, y)), 20).toNonIndexed());
  // shaft with 24 flutes above 1.6 m
  {
    const g = new CylinderGeometry(COL_R * 0.94, COL_R, 4.3, 48, 12, true); g.translate(0, 0.6 + 2.15, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
      const fl = y > 1.6 ? Math.min(1, (y - 1.6) / 0.15) : 0;
      const k = 1 - fl * 0.11 * Math.pow(Math.abs(Math.cos(a * 12)), 0.6);
      p.setX(i, x / rr * rr * k); p.setZ(i, z / rr * rr * k);
    }
    g.computeVertexNormals(); parts.push(g.toNonIndexed());
  }
  // bell (an upturned palm crown), collar and the volute block
  parts.push(new LatheGeometry([[0.36, 4.9], [0.4, 4.95], [0.36, 5.0], [0.38, 5.1], [0.47, 5.25], [0.53, 5.38], [0.5, 5.45], [0.4, 5.48], [0, 5.48]].map(([x, y]) => new Vector2(x, y)), 24).toNonIndexed());
  parts.push(box(-0.33, 0.33, 5.48, 6.22, -0.3, 0.3));
  for (const s of [-1, 1]) {   // the paired vertical volutes
    const v = new CylinderGeometry(0.11, 0.11, 0.62, 10); v.translate(s * 0.3, 5.85, 0.22); parts.push(v.toNonIndexed());
    const v2 = new CylinderGeometry(0.11, 0.11, 0.62, 10); v2.translate(s * 0.3, 5.85, -0.22); parts.push(v2.toNonIndexed());
    for (const yy of [5.55, 6.15]) { const sc = new SphereGeometry(0.13, 10, 8); sc.scale(1, 0.7, 1.9); sc.translate(s * 0.3, yy, 0); parts.push(sc.toNonIndexed()); }
  }
  // the bulls: a shared saddle block, and either side a kneeling forepart with its head turned out, horns and forelegs
  parts.push(box(-0.36, 0.36, 6.22, 6.82, -0.3, 0.3));
  for (const s of [-1, 1]) {
    const body = new SphereGeometry(0.24, 14, 10); body.scale(1.1, 1.0, 1.0); body.translate(s * 0.3, 6.5, 0.04); parts.push(body.toNonIndexed());
    const neck = new CylinderGeometry(0.12, 0.17, 0.2, 10); neck.rotateZ(s * -0.9); neck.translate(s * 0.48, 6.56, 0.06); parts.push(neck.toNonIndexed());
    const head = new SphereGeometry(0.13, 12, 10); head.scale(1.1, 0.95, 0.9); head.translate(s * 0.56, 6.52, 0.1); parts.push(head.toNonIndexed());
    const snout = new CylinderGeometry(0.06, 0.085, 0.12, 8); snout.rotateX(Math.PI / 2); snout.translate(s * 0.58, 6.46, 0.22); parts.push(snout.toNonIndexed());
    for (const zz of [-1, 1]) {
      const horn = new CylinderGeometry(0.015, 0.04, 0.24, 6); horn.rotateZ(s * -0.5); horn.rotateX(zz * 0.6); horn.translate(s * 0.56, 6.68, 0.1 + zz * 0.09); parts.push(horn.toNonIndexed());
      const ear = new SphereGeometry(0.05, 6, 5); ear.scale(1, 0.6, 1.6); ear.translate(s * 0.53, 6.6, 0.1 + zz * 0.13); parts.push(ear.toNonIndexed());
      const leg = new CylinderGeometry(0.06, 0.07, 0.36, 8); leg.rotateX(0.3); leg.translate(s * (0.36 + zz * 0.08), 6.24, 0.2); parts.push(leg.toNonIndexed());
      const hoof = new BoxGeometry(0.1, 0.08, 0.1); hoof.translate(s * (0.36 + zz * 0.08), 6.08, 0.25); parts.push(hoof.toNonIndexed());
    }
  }
  parts.push(box(-0.5, 0.5, 6.8, 7.0, -0.34, 0.36));   // the abacus slab the pilaster rests on
  const g = mergeGeometries(parts.map((p) => { const q = p.index ? p.toNonIndexed() : p; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
  return g;
}

// a stepped moulding ring round a square block: list of [inset/outset from w/2, y0, y1]
function ring(w, steps, z0 = 0) {
  return steps.map(([o, y0, y1]) => box(-(w / 2 + o), w / 2 + o, y0, y1, z0 - (w / 2 + o), z0 + (w / 2 + o)));
}

export function tomb(U, marble) {
  const group = new Group();
  const stoneMat = new MeshStandardMaterial({ map: marble.map, normalMap: marble.normalMap, roughness: 0.62, metalness: 0, normalScale: new Vector2(0.8, 0.8) });
  tombPatch(stoneMat, U, 'stone');
  const face = paintFace(), plin = paintPlinth();
  const faceMat = new MeshStandardMaterial({ map: face.map, normalMap: face.normalMap, roughness: 0.6, metalness: 0, normalScale: new Vector2(1, 1) });
  tombPatch(faceMat, U, 'face');
  const plinMat = new MeshStandardMaterial({ map: plin.map, normalMap: plin.normalMap, roughness: 0.62, metalness: 0 });
  tombPatch(plinMat, U, 'plin');

  // ------------------------------------------------------------------ terrace, stairs, ledge, tiers
  const S = [];
  const hw = T.terW / 2, sw = T.stairW / 2;
  // terrace: a front part 38 m wide, the square body behind; a coping slab along the front of the wings
  S.push(box(-hw, hw, 0, T.terH, T.terB, T.terF));
  S.push(box(-hw - 0.08, -sw - 0.7, T.terH, T.terH + 0.22, T.terF - 0.7, T.terF + 0.08), box(sw + 0.7, hw + 0.08, T.terH, T.terH + 0.22, T.terF - 0.7, T.terF + 0.08));
  // a low plinth course along the foot of the wings
  S.push(box(-hw - 0.1, -sw - 0.7, 0, 0.32, T.terF - 0.2, T.terF + 0.1), box(sw + 0.7, hw + 0.1, 0, 0.32, T.terF - 0.2, T.terF + 0.1));
  // stairs: each step a slab with a small nosing; shaded by vertex colour (risers darker toward their foot, as the
  // nosing above shades them) so the flight reads as steps from the low viewpoint
  const ST = [];
  for (let i = 0; i < T.steps; i++) {
    const y1 = (i + 1) * T.rise, z0 = T.terF + (T.steps - 1 - i) * T.tread;
    const shade = (g, lo, hi) => { const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), ya = y1 - T.rise - 0.02, yb = y1;
      for (let i = 0; i < p.count; i++) { const f = (p.getY(i) - ya) / (yb - ya); const k = n.getZ(i) > 0.5 ? lo + (hi - lo) * f : n.getY(i) < -0.5 ? 0.45 : 1.0; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
      g.setAttribute('color', new Float32BufferAttribute(c, 3)); return g; };
    ST.push(shade(box(-sw, sw, y1 - T.rise - 0.02, y1 - 0.05, z0, z0 + T.tread), 0.42, 0.8), shade(box(-sw, sw, y1 - 0.05, y1, z0, z0 + T.tread + 0.035), 1.05, 1.05));
  }
  // the cheek walls: a sloping parapet each side of the flight ending in a square post at the top and the foot
  for (const s of [-1, 1]) {
    // outline in (z, y), clockwise seen from +x
    const pts = [[STAIR_Z + 0.4, 0], [STAIR_Z + 0.4, 0.75], [T.terF, T.terH + 0.75], [T.terF - 1.2, T.terH + 0.75], [T.terF - 1.2, 0]];
    const x0 = s * sw, x1 = s * (sw + 0.7);
    const pos = [];
    const quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    const P3 = (x, [z, y]) => [x, y, z];
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    for (let i = 0; i < pts.length; i++) {
      const A = pts[i], B = pts[(i + 1) % pts.length];
      quad(P3(xa, A), P3(xb, A), P3(xb, B), P3(xa, B));
    }
    // the two side faces (fan triangulation of the convex outline)
    for (let i = 1; i < pts.length - 1; i++) { pos.push(...P3(xa, pts[0]), ...P3(xa, pts[i]), ...P3(xa, pts[i + 1])); pos.push(...P3(xb, pts[0]), ...P3(xb, pts[i + 1]), ...P3(xb, pts[i])); }
    const cg = new BufferGeometry(); cg.setAttribute('position', new Float32BufferAttribute(pos, 3)); cg.computeVertexNormals();
    S.push(cg);
    S.push(box(Math.min(x0, x1) - 0.06, Math.max(x0, x1) + 0.06, T.terH, T.terH + 1.05, T.terF - 1.0, T.terF + 0.05));   // top post
    S.push(box(Math.min(x0, x1) - 0.06, Math.max(x0, x1) + 0.06, 0, 1.0, STAIR_Z - 0.3, STAIR_Z + 0.45));             // foot post
  }
  // ledge, lower tier, skirt
  S.push(box(-T.ledgeW / 2, T.ledgeW / 2, Y.ter, Y.ledge, -T.ledgeF, T.ledgeF));
  S.push(...ring(T.lowW, [[0, Y.ledge, Y.low - 0.18], [0.12, Y.low - 0.18, Y.low]]));
  {
    // the skirt: a truncated pyramid from the lower tier's width up to the plinth
    const a = T.lowW / 2 - 0.05, b = T.plinW / 2 + 0.1, y0 = Y.low, y1 = Y.skirt, pos = [];
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = c[i], [x1, z1] = c[(i + 1) % 4];
      const A = [x0 * a, y0, z0 * a], B = [x1 * a, y0, z1 * a], C = [x1 * b, y1, z1 * b], D = [x0 * b, y1, z0 * b];
      pos.push(...A, ...C, ...B, ...A, ...D, ...C);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); S.push(g);
  }
  // plinth top slab and the cornice band of the plinth
  S.push(...ring(T.plinW, [[0.3, Y.plin - 0.26, Y.plin], [0.1, Y.plin, Y.cube0]]));
  // the cube's base course, the dentils' backing, frieze, cornice, the attic steps
  const c0 = Y.cube0;
  S.push(...ring(T.cubeW, [[0.06, c0, c0 + 0.35]]));
  S.push(...ring(T.cubeW, [[0.1, c0 + 8.8, c0 + 9.3], [0.26, c0 + 9.3, c0 + 9.45], [0.44, c0 + 9.45, c0 + 9.78], [0.34, c0 + 9.78, c0 + T.cubeH]]));
  S.push(...ring(T.att1W, [[0, Y.cube1, Y.att1 - 0.22], [0.12, Y.att1 - 0.22, Y.att1]]));
  S.push(...ring(T.att2W, [[0, Y.att1, Y.att2 - 0.16], [0.1, Y.att2 - 0.16, Y.att2]]));
  // dentils along all four sides
  for (let x = -CH + 0.15; x < CH - 0.1; x += 0.26) for (const [sx, sz, rot] of [[1, 1, 0], [1, -1, 0], [1, 1, 1], [-1, 1, 1]]) {
    const t = x, o = CH + 0.06;
    if (rot) S.push(box(sx * o - 0.06, sx * o + 0.06, c0 + 8.52, c0 + 8.78, t - 0.07, t + 0.07)); else S.push(box(t - 0.07, t + 0.07, c0 + 8.52, c0 + 8.78, sz * o - 0.06, sz * o + 0.06));
  }
  {
    const g = mergeGeometries(ST.map((q) => planarUV(q, 1 / 160)));
    const sm = stoneMat.clone(); sm.vertexColors = true; tombPatch(sm, U, 'stairs');
    const m = new Mesh(g, sm); m.castShadow = m.receiveShadow = true; group.add(m);
  }
  const sg = mergeGeometries(S.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); return planarUV(g); }));
  const stone = new Mesh(sg, stoneMat); stone.castShadow = stone.receiveShadow = true; group.add(stone);

  // ------------------------------------------------------------------ the cube's walls (the painted faces) and the plinth faces
  {
    const g = box(-CH, CH, c0 + 0.35, c0 + 8.8, -CH, CH);
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const az = Math.abs(n.getZ(i)) > 0.5, ax = Math.abs(n.getX(i)) > 0.5;
      const t = az ? p.getX(i) * Math.sign(n.getZ(i)) : ax ? -p.getZ(i) * Math.sign(n.getX(i)) : p.getX(i);
      uv[i * 2] = (t + CH) / T.cubeW; uv[i * 2 + 1] = (p.getY(i) - c0) / T.cubeH;
    }
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    const m = new Mesh(g, faceMat); m.castShadow = m.receiveShadow = true; group.add(m);
  }
  {
    const g = box(-T.plinW / 2, T.plinW / 2, Y.skirt, Y.plin - 0.22, -T.plinW / 2, T.plinW / 2);
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const az = Math.abs(n.getZ(i)) > 0.5, ax = Math.abs(n.getX(i)) > 0.5;
      const t = az ? p.getX(i) * Math.sign(n.getZ(i)) : ax ? -p.getZ(i) * Math.sign(n.getX(i)) : p.getX(i);
      uv[i * 2] = (t + T.plinW / 2) / T.plinW; uv[i * 2 + 1] = (p.getY(i) - Y.skirt) / T.plinH;
    }
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    const m = new Mesh(g, plinMat); m.castShadow = m.receiveShadow = true; group.add(m);
  }

  // ------------------------------------------------------------------ the twelve columns
  {
    const cg = columnGeometry(), list = [];
    const zF = CH + 0.12;
    for (const sgn of [-1, 1]) {
      list.push([sgn * COL_IN, zF, 0], [sgn * COL_IN, -zF, Math.PI]);   // front and back faces
      list.push([zF, sgn * COL_IN, Math.PI / 2], [-zF, sgn * COL_IN, -Math.PI / 2]);   // the sides
    }
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) list.push([sx * COL_CORNER, sz * COL_CORNER, Math.atan2(sx, sz) + Math.PI / 4 * 0]);
    const parts = list.map(([x, z, rot]) => { const g = cg.clone(); g.rotateY(rot); g.translate(x, c0 + 0.35 - 0.25, z); return g; });
    const g = mergeGeometries(parts); planarUV(g, 1 / MARBLE_M, 0.2, 0.1);
    const colMat = stoneMat.clone(); tombPatch(colMat, U, 'cols', 1.25);
    const m = new Mesh(g, colMat); m.castShadow = m.receiveShadow = true; group.add(m);
  }

  // ------------------------------------------------------------------ the pilasters over the capitals, each with a raised
  // frame round a sunk square panel (r096), running up to the dentils
  {
    const P = [], y0 = c0 + 0.1 + 7.0, y1 = c0 + 8.52, fr = 0.07;
    const pil = (x, z, rot) => {
      const g = [box(-0.48, 0.48, y0, y1, -0.02, 0.16), box(-0.4, 0.4, y0 + 0.12, y0 + 0.12 + fr, 0.16, 0.2), box(-0.4, 0.4, y1 - 0.12 - fr, y1 - 0.12, 0.16, 0.2),
        box(-0.4, -0.4 + fr, y0 + 0.12, y1 - 0.12, 0.16, 0.2), box(0.4 - fr, 0.4, y0 + 0.12, y1 - 0.12, 0.16, 0.2)];
      for (const q of g) { q.rotateY(rot); q.translate(x, 0, z); P.push(q); }
    };
    const zF = CH;
    for (const sgn of [-1, 1]) { pil(sgn * COL_IN, zF, 0); pil(sgn * COL_IN, -zF, Math.PI); pil(zF, sgn * COL_IN, Math.PI / 2); pil(-zF, sgn * COL_IN, -Math.PI / 2); }
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { pil(sx * (COL_CORNER - 0.1), sz * CH, sz > 0 ? 0 : Math.PI); pil(sx * CH, sz * (COL_CORNER - 0.1), sx > 0 ? Math.PI / 2 : -Math.PI / 2); }
    const g = mergeGeometries(P.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k); return planarUV(q); }));
    const m = new Mesh(g, stoneMat); m.castShadow = m.receiveShadow = true; group.add(m);
  }
  // ------------------------------------------------------------------ the cross-shaped openings in the lower attic block:
  // two staggered rows on every side (r091, r047, r314); dark slots with a sunlit reveal
  {
    const X = [], hw = T.att1W / 2, rows = [[Y.att1 - 0.62, 9, 0], [Y.att1 - 1.12, 8, 0.5]];
    for (const [y, n, off] of rows) for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 0.86;
      for (const [rot, ox, oz] of [[0, 0, hw], [Math.PI, 0, -hw], [Math.PI / 2, hw, 0], [-Math.PI / 2, -hw, 0]]) {
        for (const q of [box(-0.05, 0.05, y - 0.15, y + 0.15, -0.12, 0.006), box(-0.15, 0.15, y - 0.05, y + 0.05, -0.12, 0.006)]) { q.translate(u, 0, 0); q.rotateY(rot); q.translate(ox, 0, oz); X.push(q); }
      }
    }
    const g = mergeGeometries(X.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k); return q; }));
    const m = new Mesh(g, new MeshStandardMaterial({ color: 0x3c3630, roughness: 1, metalness: 0 })); group.add(m);
  }

  return { group, stoneMat, faceMat };
}
