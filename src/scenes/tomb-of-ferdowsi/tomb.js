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
// The four inscription panels carry their real verses (./texts.js), each written in nastaliq in two columns of carved
// cartouches; the winged emblem is on the pool face only, a pierced quatrefoil on the other three; the band on the
// plinth's pool face is a framed band left plain (its real text is a prose record that names people).
//
// Frame: x across (right +), y up, z toward the camera; the cube's middle is at x = z = 0.
import {
  BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, BufferGeometry, Float32BufferAttribute,
  Mesh, Group, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, Vector2, LinearMipmapLinearFilter, PlaneGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { normalCanvas, blockTone, MARBLE_M } from './tex.js';
import { PANELS } from './texts.js';
import { FONT } from './font.js';

// Re-measured round 7 on r048 and d3 (frontal, long lens) against the cube's width over its cornice: cube height 0.77-0.80
// of it (was 0.72), middle-to-corner column bay 0.55-0.57 of the middle bay (was 0.67), lower attic 0.71-0.72 wide, upper
// attic 0.42-0.44 wide and 0.098 high (was 0.076), plinth 1.27, widest tier 1.42: the cube 12.7 -> 11.8 m, the tiers
// below it narrowed with it, the upper attic 1.55 -> 1.85 m (its foot is hidden behind the lower attic's coping)
export const T = {
  terW: 38, terH: 2.6, terF: 15, terB: -15,
  ledgeW: 18.7, ledgeH: 0.55, ledgeF: 10.6,
  lowW: 17.1, lowH: 1.8,
  skirtH: 1.05, plinW: 15.3, plinH: 2.35, slab: 0.25,
  cubeW: 11.8, cubeH: 10,
  att1W: 9, att1H: 2.3, att2W: 5.5, att2H: 1.85,
  stairW: 15, steps: 13, rise: 0.2, tread: 0.34,
};
// heights
export const Y = {};
Y.ter = T.terH; Y.ledge = Y.ter + T.ledgeH; Y.low = Y.ledge + T.lowH; Y.skirt = Y.low + T.skirtH; Y.plin = Y.skirt + T.plinH; Y.cube0 = Y.plin + T.slab;
Y.cube1 = Y.cube0 + T.cubeH; Y.att1 = Y.cube1 + T.att1H; Y.att2 = Y.att1 + T.att2H;
export const STAIR_Z = T.terF + T.steps * T.tread;   // the foot of the flight

const CH = T.cubeW / 2;
const COL_IN = 2.65, COL_CORNER = CH - 0.15, COL_H = 7.0, COL_R = 0.36;
const PANEL = { x: 1.85, y0: 0.3, y1: 5.95 }, EMBLEM = { y0: 7.0, y1: 8.48 };   // d3 at 4x: the frame from the columns' bases; the winged figure level with the square panels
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
// the cube's face, 12.7 x 10 m: the pool face with the winged emblem, the other three with a pierced quatrefoil
function paintFace(front = true) {
  const W = 1536, H = Math.round(W * T.cubeH / T.cubeW), P = W / T.cubeW, r = rng(1020), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  const X = (x) => (x + CH) * P, Yp = (y) => (T.cubeH - y) * P;
  a.fillStyle = '#b8b5ad'; a.fillRect(0, 0, W, H); d.fillStyle = 'rgb(0,0,90)'; d.fillRect(0, 0, W, H);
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
        a.strokeStyle = `rgba(${r() < 0.6 ? '128,128,124' : '244,242,236'},${R(0.08, 0.22)})`; a.lineWidth = R(0.6, 1.6);
        a.beginPath(); let vx = X(x + R(0, w)), vy = Yp(y1 - R(0, y1 - y0)); a.moveTo(vx, vy);
        for (let s = 0; s < 6; s++) { vx += R(-8, 14); vy += R(-5, 5); a.lineTo(vx, vy); } a.stroke();
      }
      for (let k = 0; k < 6; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '160,150,138' : '250,248,242'},${R(0.04, 0.1)})`; a.beginPath(); a.ellipse(X(x + R(0, w)), Yp(R(y0, y1)), R(4, 30), R(2, 10), 0, 0, 6.28); a.fill(); }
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
  // the inscription panel: its moulded frame and sunk field
  const field = [0.9, 0.86, 0.78];
  sunk(-PANEL.x, PANEL.x, PANEL.y0, PANEL.y1, 0.24, field);
  // (the cartouches and verses are a sheet of their own laid in the field: paintPanel)
  // the winged emblem over the panel: spread wings of three rows of feathers, a ring in the middle, the figure rising
  // from it, a fanned tail and two streamers; raised relief
  if (!front) {
    // the sides: a small quatrefoil of pierced stone centred over the panel (s219, s225), dark openings in a raised rosette
    const cx = 0, cy = 7.55;
    for (const [g, col] of [[a, 'rgba(236,230,218,.95)'], [d, hgt(0.92)]]) { g.fillStyle = col; for (const [ox, oy] of [[0.17, 0], [-0.17, 0], [0, 0.17], [0, -0.17]]) { g.beginPath(); g.arc(X(cx + ox), Yp(cy + oy), 0.2 * P, 0, 6.28); g.fill(); } }
    a.strokeStyle = 'rgba(120,104,86,.55)'; a.lineWidth = 1.4; for (const [ox, oy] of [[0.17, 0], [-0.17, 0], [0, 0.17], [0, -0.17]]) { a.beginPath(); a.arc(X(cx + ox), Yp(cy + oy), 0.2 * P, 0, 6.28); a.stroke(); }
    for (const [g, col] of [[a, 'rgba(38,32,28,.95)'], [d, hgt(0.05)]]) { g.fillStyle = col; for (const [ox, oy] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) { g.beginPath(); g.ellipse(X(cx + ox), Yp(cy + oy), (ox ? 0.09 : 0.055) * P, (oy ? 0.09 : 0.055) * P, 0, 0, 6.28); g.fill(); } g.beginPath(); g.arc(X(cx), Yp(cy), 0.05 * P, 0, 6.28); g.fill(); }
  } else {
    // the winged figure (front.jpg at 3x, shots/r8/farav.jpg; big_s141, faces.jpg): cut in low relief straight on a smooth
    // slab spanning the bay between the middle pilasters, no frame round it. Drawn from the photo's outline, in its
    // pixels (k m each, the ring's centre at 432,200): long straight wings of three tiers of fine feathers whose tips turn
    // down, a ring, the bearded figure in profile facing left with a crenellated crown, one hand forward holding a small
    // ring, a fanned tail of three tiers under the ring, and two streamers curling out into scrolls
    const k = 0.004535, cx = 0, cy = 7.72, R0 = 432, C0 = 200;
    const px = (x) => X(cx + (x - R0) * k), py = (y) => Yp(cy + (C0 - y) * k);
    // the smooth slab behind it: one block from pilaster to pilaster, no joints
    const sl = [0.925, 0.915, 0.885];
    a.fillStyle = rgb(sl); a.fillRect(X(-2.17) + 1, Yp(EMBLEM.y1) + 1, 4.34 * P - 2, (EMBLEM.y1 - EMBLEM.y0) * P - 2);
    d.fillStyle = hgt(0.8); d.fillRect(X(-2.17) + 1, Yp(EMBLEM.y1) + 1, 4.34 * P - 2, (EMBLEM.y1 - EMBLEM.y0) * P - 2);
    for (let q = 0; q < 4; q++) { a.strokeStyle = `rgba(130,130,126,${R(0.08, 0.16)})`; a.lineWidth = R(0.6, 1.4); a.beginPath(); let vx = X(R(-2.1, 2.1)), vy = Yp(R(EMBLEM.y0, EMBLEM.y1)); a.moveTo(vx, vy); for (let t = 0; t < 8; t++) { vx += R(-6, 16); vy += R(-6, 6); a.lineTo(vx, vy); } a.stroke(); }
    const poly = (g, pts, mirror = false) => { g.beginPath(); pts.forEach(([x, y], i) => { const xx = mirror ? 2 * R0 - x : x; if (i) g.lineTo(px(xx), py(y)); else g.moveTo(px(xx), py(y)); }); g.closePath(); };
    const relief = 'rgb(240,238,232)', line = 'rgba(105,100,92,.55)', H1 = hgt(0.96), Hl = hgt(0.86);
    const both = (draw) => { for (const [g, fill] of [[a, relief], [d, H1]]) { g.save(); g.fillStyle = fill; draw(g); g.restore(); } };
    const lines = (draw, w = 1) => { for (const [g, st, lw] of [[a, line, w], [d, Hl, w * 1.5]]) { g.save(); g.strokeStyle = st; g.lineWidth = lw; draw(g); g.restore(); } };
    // wings
    const WING = [[470, 152], [826, 150], [836, 160], [831, 178], [813, 195], [790, 203], [700, 212], [600, 225], [520, 238], [478, 244]];
    for (const m of [false, true]) {
      const mx = (x) => (m ? 2 * R0 - x : x);
      both((g) => { poly(g, WING, m); g.fill(); });
      lines((g) => {
        poly(g, WING, m); g.clip();
        // the tiers: two boundaries rising toward the tip
        for (const [x0, y0, xc, yc, x1, y1] of [[478, 174, 640, 178, 770, 152], [480, 206, 680, 206, 815, 170]]) { g.beginPath(); g.moveTo(px(mx(x0)), py(y0)); g.quadraticCurveTo(px(mx(xc)), py(yc), px(mx(x1)), py(y1)); g.stroke(); }
        // the feathers: fine strokes across each tier, leaning out
        for (let x = 480; x < 836; x += 6.5) { g.beginPath(); g.moveTo(px(mx(x)), py(150)); g.lineTo(px(mx(x + 10)), py(250)); g.stroke(); }
        poly(g, WING, m); g.stroke();
      }, 0.9);
    }
    // the tail under the ring
    const TAIL = [[400, 238], [466, 238], [492, 330], [374, 330]];
    both((g) => { poly(g, TAIL); g.fill(); });
    lines((g) => { poly(g, TAIL); g.clip(); for (const y of [268, 299]) { g.beginPath(); g.moveTo(px(370), py(y)); g.lineTo(px(496), py(y)); g.stroke(); } for (let x = 376; x < 492; x += 6) { g.beginPath(); g.moveTo(px(433 + (x - 433) * 0.55), py(238)); g.lineTo(px(x), py(330)); g.stroke(); } poly(g, TAIL); g.stroke(); });
    // the streamers, each a band ending in a scroll
    for (const m of [false, true]) {
      const mx = (x) => (m ? 2 * R0 - x : x);
      for (const [g, st, lw] of [[a, relief, 9 * k * P], [d, H1, 9 * k * P]]) {
        g.save(); g.strokeStyle = st; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(mx(404)), py(232));
        g.bezierCurveTo(px(mx(375)), py(250), px(mx(345)), py(270), px(mx(330)), py(298)); g.bezierCurveTo(px(mx(322)), py(318), px(mx(300)), py(318), px(mx(306)), py(302));
        g.bezierCurveTo(px(mx(310)), py(292), px(mx(322)), py(296), px(mx(318)), py(304)); g.stroke(); g.restore();
      }
      lines((g) => { g.beginPath(); g.moveTo(px(mx(404)), py(232)); g.bezierCurveTo(px(mx(375)), py(250), px(mx(345)), py(270), px(mx(330)), py(298)); g.stroke(); }, 0.7);
    }
    // the ring
    for (const [g, st] of [[a, relief], [d, hgt(0.99)]]) { g.save(); g.strokeStyle = st; g.lineWidth = 10 * k * P; g.beginPath(); g.arc(px(432), py(198), 42 * k * P, 0, 6.283); g.stroke(); g.restore(); }
    lines((g) => { for (const rr of [37, 47]) { g.beginPath(); g.arc(px(432), py(198), rr * k * P, 0, 6.283); g.stroke(); } });
    // the figure: crown, head in profile to the left, long beard, robed body rising out of the ring
    const FIG = [[411, 62], [410, 43], [416, 50], [421, 40], [426, 49], [431, 39], [436, 49], [441, 40], [446, 49], [452, 43], [452, 62], [459, 78], [458, 98],
      [466, 112], [471, 140], [469, 172], [462, 196], [446, 214], [420, 214], [404, 196], [400, 168], [404, 140], [403, 128], [400, 104], [404, 92], [400, 86], [397, 79], [406, 70]];
    both((g) => { poly(g, FIG); g.fill(); });
    lines((g) => {
      poly(g, FIG); g.stroke();
      g.beginPath(); g.moveTo(px(411), py(62)); g.lineTo(px(452), py(62)); g.stroke();                       // the crown's band
      g.beginPath(); g.arc(px(415), py(73), 2.2 * k * P, 0, 6.283); g.stroke();                              // the eye
      for (let y = 96; y < 128; y += 5) { g.beginPath(); g.moveTo(px(404), py(y)); g.lineTo(px(422), py(y + 3)); g.stroke(); }   // the beard's rows of curls
      for (let y = 66; y < 98; y += 6) { g.beginPath(); g.moveTo(px(446), py(y)); g.lineTo(px(457), py(y + 4)); g.stroke(); }    // the hair's curls at the nape
      for (let x = 410; x < 466; x += 8) { g.beginPath(); g.moveTo(px(x + 4), py(140)); g.lineTo(px(x), py(210)); g.stroke(); }  // the robe's folds
    }, 0.8);
    // the arm reaching forward and the small ring in the hand
    for (const [g, st] of [[a, relief], [d, H1]]) { g.save(); g.strokeStyle = st; g.lineCap = 'round'; g.lineWidth = 11 * k * P; g.beginPath(); g.moveTo(px(418), py(136)); g.quadraticCurveTo(px(395), py(150), px(378), py(149)); g.stroke();
      g.lineWidth = 5 * k * P; g.beginPath(); g.arc(px(366), py(150), 11 * k * P, 0, 6.283); g.stroke(); g.restore(); }
    lines((g) => { g.beginPath(); g.moveTo(px(418), py(142)); g.quadraticCurveTo(px(395), py(156), px(378), py(155)); g.stroke(); }, 0.7);
  }
  // a square sunk panel over every capital
  for (const xc of [-COL_IN, COL_IN]) sunk(xc - 0.48, xc + 0.48, 7.2, 8.25, 0.1, [0.9, 0.86, 0.79]);
  // (no panels in the corner bays: plain ashlar there in every photo, faces.jpg, big_s141, front.jpg)
  // the frieze course above the dentils: a faint guilloche band
  for (let x = -CH; x < CH; x += 0.32) { a.strokeStyle = 'rgba(120,105,88,.35)'; a.lineWidth = 1.2; a.beginPath(); a.arc(X(x + 0.16), Yp(9.05), 0.11 * P, 0, 6.28); a.stroke(); d.strokeStyle = hgt(0.9); d.lineWidth = 2; d.beginPath(); d.arc(X(x + 0.16), Yp(9.05), 0.11 * P, 0, 6.28); d.stroke(); }
  // weathering painted in: darker grime just above the base course and under the panel sill, rain streaks
  for (let k = 0; k < 220; k++) { const x = R(-CH, CH), y = R(0.5, 9.2), l = R(0.3, 2.4); const g = a.createLinearGradient(0, Yp(y), 0, Yp(y - l)); g.addColorStop(0, `rgba(90,80,66,${R(0.05, 0.14)})`); g.addColorStop(1, 'rgba(90,80,66,0)'); a.fillStyle = g; a.fillRect(X(x), Yp(y), R(1, 4), l * P); }
  const map = new CanvasTexture(ca); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; map.minFilter = LinearMipmapLinearFilter;
  const normalMap = new CanvasTexture(normalCanvas(cd, 3.0)); normalMap.anisotropy = 8;
  return { map, normalMap };
}

// the field of an inscription panel, 3.22 x 5.17 m inside its frame (front.jpg, s219, s223, s225, cm1): marble slabs
// in two columns, twelve rows of cartouches with lobed ends, a verse's first half on the right, its second on the
// left, the letters cut into the stone in nastaliq and darkened in the cut, as on the real panels
export const FIELD = { w: 3.22, h: 5.17 };
function paintPanel(lines, seed) {
  const P = 300, W = Math.round(FIELD.w * P), H = Math.round(FIELD.h * P), r = rng(seed), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  const hgt = (h) => `rgb(0,0,${Math.round(h * 255)})`;
  a.fillStyle = '#e2dbcd'; a.fillRect(0, 0, W, H); d.fillStyle = hgt(0.7); d.fillRect(0, 0, W, H);
  // the slabs: two columns, joints every two to three rows, each slab its own tone, soft grey veins
  const mx = 0.1 * P, my = 0.12 * P, cw = (W - 2 * mx) / 2, rh = (H - 2 * my) / 12;
  for (let col = 0; col < 2; col++) {
    let j = 0;
    while (j < 12) {
      const n = Math.min(12 - j, r() < 0.5 ? 2 : 3), x0 = mx + col * cw, y0 = my + j * rh;
      const t = R(-0.04, 0.03), base = [226 + t * 255, 219 + t * 255, 205 + t * 240];
      a.fillStyle = `rgb(${base.map((v) => Math.round(Math.min(255, v))).join(',')})`; a.fillRect(x0, y0, cw, n * rh);
      for (let k = 0; k < 4; k++) {
        a.strokeStyle = `rgba(${r() < 0.7 ? '150,140,128' : '205,170,140'},${R(0.08, 0.22)})`; a.lineWidth = R(0.6, 2);
        a.beginPath(); let vx = x0 + R(0, cw), vy = y0 + R(0, n * rh); a.moveTo(vx, vy);
        for (let s = 0; s < 8; s++) { vx += R(-18, 22); vy += R(-10, 14); a.lineTo(vx, vy); } a.stroke();
      }
      for (const [g, col] of [[a, 'rgba(120,108,94,.5)'], [d, hgt(0.45)]]) { g.strokeStyle = col; g.lineWidth = 2; g.strokeRect(x0 + 1, y0 + 1, cw - 2, n * rh - 2); }
      j += n;
    }
  }
  // a cartouche: a long field with lobed, pointed ends, its edge a fine raised line
  const cart = (g, x0, x1, y0, y1) => {
    const hh = (y1 - y0) / 2, cy = (y0 + y1) / 2, e = hh * 1.1;
    g.beginPath(); g.moveTo(x0 + e, y0);
    g.lineTo(x1 - e, y0); g.quadraticCurveTo(x1 - e * 0.35, y0, x1 - e * 0.25, cy - hh * 0.45); g.quadraticCurveTo(x1, cy - hh * 0.2, x1, cy);
    g.quadraticCurveTo(x1, cy + hh * 0.2, x1 - e * 0.25, cy + hh * 0.45); g.quadraticCurveTo(x1 - e * 0.35, y1, x1 - e, y1);
    g.lineTo(x0 + e, y1); g.quadraticCurveTo(x0 + e * 0.35, y1, x0 + e * 0.25, cy + hh * 0.45); g.quadraticCurveTo(x0, cy + hh * 0.2, x0, cy);
    g.quadraticCurveTo(x0, cy - hh * 0.2, x0 + e * 0.25, cy - hh * 0.45); g.quadraticCurveTo(x0 + e * 0.35, y0, x0 + e, y0); g.closePath();
  };
  const font = FONT.ok ? FONT.nastaliq : 'serif';
  for (let j = 0; j < 12; j++) for (let col = 0; col < 2; col++) {
    const x0 = mx + col * cw + 0.05 * P, x1 = mx + (col + 1) * cw - 0.05 * P, y0 = my + j * rh + 0.045 * P, y1 = my + (j + 1) * rh - 0.045 * P;
    a.fillStyle = 'rgba(240,235,224,.35)'; cart(a, x0, x1, y0, y1); a.fill();
    a.strokeStyle = 'rgba(128,114,98,.55)'; a.lineWidth = 2; cart(a, x0, x1, y0, y1); a.stroke();
    d.strokeStyle = hgt(0.82); d.lineWidth = 3; cart(d, x0, x1, y0, y1); d.stroke();
    if (!FONT.ok) continue;
    // the half-line: right column first; written to fill the cartouche's middle, sat a little low as on the panels
    const text = lines[j][col === 1 ? 0 : 1];
    const fs = Math.round(rh * 0.5);
    for (const g of [a, d]) { g.font = `${fs}px ${font}`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; }
    const m = a.measureText(text), tw = m.width, avail = (x1 - x0) * 0.8, sx = Math.min(1.15, avail / tw);
    const asc = m.actualBoundingBoxAscent || fs * 0.6, desc = m.actualBoundingBoxDescent || fs * 0.3;
    const cx = (x0 + x1) / 2, by = (y0 + y1) / 2 + (asc - desc) / 2 + rh * 0.02;
    for (const [g, col2, dy] of [[a, 'rgba(250,246,238,.55)', 1.4], [a, 'rgba(46,38,32,.93)', 0], [d, hgt(0.12), 0]]) {
      g.save(); g.translate(cx, by + dy); g.scale(sx, 1); g.fillStyle = col2; g.fillText(text, 0, 0); g.restore();
    }
  }
  // weathering: a faint grey wash in streaks from the top, and dust in the lower lips of the cartouches
  for (let k = 0; k < 40; k++) { const x = R(0, W), l = R(0.3, 2.2) * P, g = a.createLinearGradient(0, 0, 0, l); g.addColorStop(0, `rgba(110,100,88,${R(0.04, 0.1)})`); g.addColorStop(1, 'rgba(110,100,88,0)'); a.fillStyle = g; a.fillRect(x, 0, R(2, 8), l); }
  const map = new CanvasTexture(ca); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; map.minFilter = LinearMipmapLinearFilter;
  const normalMap = new CanvasTexture(normalCanvas(cd, 2.2)); normalMap.anisotropy = 8;
  return { map, normalMap };
}

// the plinth's face: 16.4 x 2.35 m; plain ashlar; on the pool face a framed band along its upper half between borders
// of small rosettes (cm20), its field left plain
function paintPlinth(front = true) {
  const W = 2048, Hm = T.plinH, H = Math.round(W * Hm / T.plinW), P = W / T.plinW, r = rng(1021), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  const X = (x) => (x + T.plinW / 2) * P, Yp = (y) => (Hm - y) * P, hgt = (h) => `rgb(0,0,${Math.round(h * 255)})`;
  const rgb = (c, k = 1) => `rgb(${Math.round(Math.min(1, c[0] * k) * 255)},${Math.round(Math.min(1, c[1] * k) * 255)},${Math.round(Math.min(1, c[2] * k) * 255)})`;
  a.fillStyle = '#b8b5ad'; a.fillRect(0, 0, W, H); d.fillStyle = 'rgb(0,0,90)'; d.fillRect(0, 0, W, H);
  for (const [y0, y1] of [[0, 0.45], [0.45, 0.95], [0.95, 2.35]]) {
    let x = -T.plinW / 2 - R(0, 1);
    while (x < T.plinW / 2) { const w = y0 > 0.9 ? R(1.6, 2.6) : R(0.7, 1.7), c = blockTone(r); a.fillStyle = rgb(c); a.fillRect(X(x) + 1, Yp(y1) + 1, w * P - 2, (y1 - y0) * P - 2); d.fillStyle = hgt(0.8); d.fillRect(X(x) + 1, Yp(y1) + 1, w * P - 2, (y1 - y0) * P - 2); x += w; }
  }
  // the band: a framed strip 1.0 m high between two rows of small carved rosettes
  const by0 = 1.12, by1 = 2.12;
  if (front) {
    a.fillStyle = 'rgba(232,224,208,.6)'; a.fillRect(X(-T.plinW / 2 + 0.6), Yp(by1), (T.plinW - 1.2) * P, (by1 - by0) * P);
    a.strokeStyle = 'rgba(110,96,80,.6)'; a.lineWidth = 2; a.strokeRect(X(-T.plinW / 2 + 0.6), Yp(by1), (T.plinW - 1.2) * P, (by1 - by0) * P);
    d.strokeStyle = hgt(0.95); d.lineWidth = 4; d.strokeRect(X(-T.plinW / 2 + 0.6), Yp(by1), (T.plinW - 1.2) * P, (by1 - by0) * P);
    for (const yb of [by0 + 0.06, by1 - 0.06]) for (let x = -T.plinW / 2 + 0.7; x < T.plinW / 2 - 0.7; x += 0.16) for (const [g, col, lw] of [[a, 'rgba(110,96,80,.45)', 1.2], [d, hgt(0.85), 2]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(X(x + 0.08), Yp(yb), 0.045 * P, 0, 6.28); g.stroke(); }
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
function columnGeometry(extra = 0) {
  // extra: a longer shaft (the corner columns run up to the entablature, d3 at 4x); everything above the shaft rises with it
  const parts = [], up = (g) => { g.translate(0, extra, 0); return g; };
  parts.push(box(-0.5, 0.5, 0, 0.25, -0.5, 0.5));
  parts.push(new LatheGeometry([[0, 0.25], [0.5, 0.25], [0.52, 0.32], [0.5, 0.42], [0.42, 0.5], [0.4, 0.56], [0.37, 0.6], [0, 0.6]].map(([x, y]) => new Vector2(x, y)), 20).toNonIndexed());
  // shaft with 24 flutes above 1.6 m
  {
    const g = new CylinderGeometry(COL_R * 0.94, COL_R, 4.3 + extra, 48, 12 + Math.round(extra * 3), true); g.translate(0, 0.6 + (4.3 + extra) / 2, 0);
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
  parts.push(...[new LatheGeometry([[0.36, 4.9], [0.4, 4.95], [0.36, 5.0], [0.38, 5.1], [0.47, 5.25], [0.53, 5.38], [0.5, 5.45], [0.4, 5.48], [0, 5.48]].map(([x, y]) => new Vector2(x, y)), 24).toNonIndexed()].map(up));
  parts.push(...[box(-0.33, 0.33, 5.48, 6.22, -0.3, 0.3)].map(up));
  for (const s of [-1, 1]) {   // the paired vertical volutes
    const v = new CylinderGeometry(0.11, 0.11, 0.62, 10); v.translate(s * 0.3, 5.85, 0.22); parts.push(...[v.toNonIndexed()].map(up));
    const v2 = new CylinderGeometry(0.11, 0.11, 0.62, 10); v2.translate(s * 0.3, 5.85, -0.22); parts.push(...[v2.toNonIndexed()].map(up));
    for (const yy of [5.55, 6.15]) { const sc = new SphereGeometry(0.13, 10, 8); sc.scale(1, 0.7, 1.9); sc.translate(s * 0.3, yy, 0); parts.push(...[sc.toNonIndexed()].map(up)); }
  }
  // the bulls: a shared saddle block, and either side a kneeling forepart with its head turned out, horns and forelegs
  parts.push(...[box(-0.36, 0.36, 6.22, 6.82, -0.3, 0.3)].map(up));
  for (const s of [-1, 1]) {
    const body = new SphereGeometry(0.24, 14, 10); body.scale(1.1, 1.0, 1.0); body.translate(s * 0.3, 6.5, 0.04); parts.push(...[body.toNonIndexed()].map(up));
    const neck = new CylinderGeometry(0.12, 0.17, 0.2, 10); neck.rotateZ(s * -0.9); neck.translate(s * 0.48, 6.56, 0.06); parts.push(...[neck.toNonIndexed()].map(up));
    const head = new SphereGeometry(0.13, 12, 10); head.scale(1.1, 0.95, 0.9); head.translate(s * 0.56, 6.52, 0.1); parts.push(...[head.toNonIndexed()].map(up));
    const snout = new CylinderGeometry(0.06, 0.085, 0.12, 8); snout.rotateX(Math.PI / 2); snout.translate(s * 0.58, 6.46, 0.22); parts.push(...[snout.toNonIndexed()].map(up));
    for (const zz of [-1, 1]) {
      const horn = new CylinderGeometry(0.015, 0.04, 0.24, 6); horn.rotateZ(s * -0.5); horn.rotateX(zz * 0.6); horn.translate(s * 0.56, 6.68, 0.1 + zz * 0.09); parts.push(...[horn.toNonIndexed()].map(up));
      const ear = new SphereGeometry(0.05, 6, 5); ear.scale(1, 0.6, 1.6); ear.translate(s * 0.53, 6.6, 0.1 + zz * 0.13); parts.push(...[ear.toNonIndexed()].map(up));
      const leg = new CylinderGeometry(0.06, 0.07, 0.36, 8); leg.rotateX(0.3); leg.translate(s * (0.36 + zz * 0.08), 6.24, 0.2); parts.push(...[leg.toNonIndexed()].map(up));
      const hoof = new BoxGeometry(0.1, 0.08, 0.1); hoof.translate(s * (0.36 + zz * 0.08), 6.08, 0.25); parts.push(...[hoof.toNonIndexed()].map(up));
    }
  }
  parts.push(...[box(-0.5, 0.5, 6.8, 7.0, -0.34, 0.36)].map(up));   // the abacus slab the pilaster rests on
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
  // the pool face and the other three: the emblem and the plinth's band on the pool face only
  const mat = (t, key, rough = 0.6) => { const m = new MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: rough, metalness: 0, normalScale: new Vector2(1, 1) }); tombPatch(m, U, key); return m; };
  const faceMat = mat(paintFace(true), 'face'), faceSide = mat(paintFace(false), 'face-s');
  const plinMat = mat(paintPlinth(true), 'plin', 0.62), plinSide = mat(paintPlinth(false), 'plin-s', 0.62);
  const byFace = (front, side) => [side, side, side, side, front, side];   // box groups: +x, -x, +y, -y, +z (the pool), -z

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
    const m = new Mesh(g, byFace(faceMat, faceSide)); m.castShadow = m.receiveShadow = true; group.add(m);
  }
  // the four verse panels, each laid in its sunk field a few millimetres proud of it: south (the pool face, +z), east
  // (+x), north, west
  {
    const F = [['south', 0, 2001], ['east', Math.PI / 2, 2002], ['north', Math.PI, 2003], ['west', -Math.PI / 2, 2004]];
    const off = CH + 0.004;   // just proud of the face's painted field (the frame's depth is in its normal map)
    // painted one by one just after the first frames (each ~50 ms of canvas work, kept out of the start-up), the pool
    // face first, then the east face the camera also sees, then the far two
    const paint = (m, k, seed) => { const t = paintPanel(PANELS[k], seed); m.map = t.map; m.normalMap = t.normalMap; m.visible = true; m.needsUpdate = true; };
    let wait = 0;
    for (const [k, rot, seed] of F) {
      const m = new MeshStandardMaterial({ roughness: 0.55, metalness: 0, normalScale: new Vector2(1.2, 1.2), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      m.visible = false; setTimeout(() => paint(m, k, seed), 60 + 90 * wait++);
      tombPatch(m, U, 'panel');
      const g = new PlaneGeometry(FIELD.w, FIELD.h); g.rotateY(rot);
      const mesh = new Mesh(g, m); mesh.receiveShadow = true;
      mesh.position.set(Math.sin(rot) * off, c0 + (PANEL.y0 + PANEL.y1) / 2, Math.cos(rot) * off); group.add(mesh);
    }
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
    const m = new Mesh(g, byFace(plinMat, plinSide)); m.castShadow = m.receiveShadow = true; group.add(m);
  }

  // ------------------------------------------------------------------ the twelve columns
  {
    const cg = columnGeometry(), cgC = columnGeometry(1.4), list = [];
    const zF = CH + 0.12;
    for (const sgn of [-1, 1]) {
      list.push([sgn * COL_IN, zF, 0], [sgn * COL_IN, -zF, Math.PI]);   // front and back faces
      list.push([zF, sgn * COL_IN, Math.PI / 2], [-zF, sgn * COL_IN, -Math.PI / 2]);   // the sides
    }
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) list.push([sx * COL_CORNER, sz * COL_CORNER, Math.atan2(sx, sz) + Math.PI / 4 * 0, true]);
    const parts = list.map(([x, z, rot, corner]) => { const g = (corner ? cgC : cg).clone(); g.rotateY(rot); g.translate(x, c0 + 0.35 - 0.25, z); return g; });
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
    // (none over the corner columns: their capitals run up to the entablature, d3)
    const g = mergeGeometries(P.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k); return planarUV(q); }));
    const m = new Mesh(g, stoneMat); m.castShadow = m.receiveShadow = true; group.add(m);
  }
  // ------------------------------------------------------------------ the pierced crosses in the lower attic block (r048 at
  // 5x, shots/r8/attic.jpg; r091, r314): on every side seven columns 0.88 m apart over the middle 5.3 m, the 1st, 3rd, 5th and
  // 7th with a cross high and a cross low, the others one between them; each cross four small square holes set as an X
  {
    const X = [], hw = T.att1W / 2, yT = Y.att1 - 0.69, yM = Y.att1 - 1.0, yB = Y.att1 - 1.3;
    const spots = [];
    for (let i = 0; i < 7; i++) { const u = (i - 3) * 0.88; if (i % 2 === 0) spots.push([u, yT], [u, yB]); else spots.push([u, yM]); }
    for (const [u, y] of spots) for (const [dx, dy, e] of [[-1, 1, 0.036], [1, 1, 0.036], [-1, -1, 0.036], [1, -1, 0.036], [0, 0, 0.026]]) {
      const hx = u + dx * 0.085, hy = y + dy * 0.085;
      for (const [rot, ox, oz] of [[0, 0, hw], [Math.PI, 0, -hw], [Math.PI / 2, hw, 0], [-Math.PI / 2, -hw, 0]]) {
        const q = box(hx - e, hx + e, hy - e, hy + e, -0.12, 0.006); q.rotateY(rot); q.translate(ox, 0, oz); X.push(q);
      }
    }
    // and the low rectangular vents along the foot of the terrace's front wings, toward their outer ends (r033)
    for (const sg of [-1, 1]) for (let i = 0; i < 6; i++) { const x = sg * (11.2 + i * 1.15); const q = box(x - 0.24, x + 0.24, 0.42, 0.74, T.terF - 0.12, T.terF + 0.006); X.push(q); }
    const g = mergeGeometries(X.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k); return q; }));
    const m = new Mesh(g, new MeshStandardMaterial({ color: 0x2e2a26, roughness: 1, metalness: 0 })); group.add(m);
  }

  return { group, stoneMat, faceMat };
}
