// The gold iwan on the south side of the courtyard: a tiled frame (pishtaq) 15.6 m wide and 21.4 m
// high standing a metre proud of the arcade, its pointed opening 10.1 m wide rising to 16 m, framed by a gilded rope
// moulding. Round the opening: geometric borders, cobalt arabesque spandrels, an inscription frieze across the top
// (Surah Maryam, with Ya-Sin in Kufic along the top; see texts.js), tall arabesque panels on the piers and a white marble dado. Inside,
// all gold: a deep hall whose vault breaks into a stalactite half-dome of stepped gilded cells, and a back wall in two
// tiers of niches with a tall gilded-lattice door in the middle and a lattice window over it. By night the whole
// hollow blazes with the lamps hung in it.
// Frame: x east, y up, the pishtaq's face at z = ZP.
import {
  Shape, Path, ShapeGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial,
  CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Vector3, TubeGeometry, CatmullRomCurve3, SphereGeometry, Color,
  AdditiveBlending, Sprite, SpriteMaterial, CylinderGeometry, RepeatWrapping, PlaneGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painter, archPts, archApex, rectPts, normalCanvas, PAL, persianArch } from './paint.js';
import { facadeMaterial, box, IW } from './arcade.js';
import { goldMaterial } from './gold.js';
import { wornGoldTextures } from './tex.js';
import { FONTS } from './fonts.js';
import { MARYAM, YASIN } from './texts.js';

// ?sculta=0 shows the older hand-built iwan (flat face, stepped-box stalactites); by default the frame's mouldings, the
// vault and its muqarnas hood come from sculta (sculta/hood.sculta, a solid model: real cells cut into the masonry)
const SCULTA = typeof location === 'undefined' || !/[?&]sculta=0/.test(location.search);
// the sculta mesh (and its loader) is a separate chunk, fetched only when it is shown
const SC = SCULTA ? await import('./sculta/load.js').then(async (m) => { await m.loadSculta(); return m; }) : null;
const scultaGeometry = (...a) => SC.scultaGeometry(...a);

export const ZP = 1.0;                 // the pishtaq's face
// measured on the day photo (41 px/m at the iwan): opening 10.1 m, springing 11.3 m, apex 15.6 m, frame 15.6 x 21.4 m
const H = 21.4, OW = 5.05, SPRING = 11.3, RISE = 4.3, SHARP = 0.08, DEPTH = 8.0, ZB = ZP - DEPTH;
export const IWAN = { H, OW, SPRING, apex: SPRING + RISE, ZB };
const arch = (xa, xb, yb, seg = 16, sp = SPRING, rise = RISE) => persianArch(xa, xb, yb, sp, rise, seg);

function paintPishtaq() {
  // laid out from c2 (31 px/m at the pishtaq), from the outer edge inward on the sides and the top: a plain band of
  // small grey-blue geometric tile 0.8 m wide (proud), a white fillet, the broad border of dense navy arabesque
  // (0.7 m; its top run carries Ya-Sin in yellow Kufic), a fillet, a second grey-blue band (0.8 m), and the inner field
  // (10.9 m wide) framed by a pale moulding; in the field the single inscription panel (17.26-18.7 m: Maryam in two
  // tiers of pale thuluth on dark lapis) and under it the arabesque spandrels down to the arch, with pale-blue
  // medallion corners; the arch's gilded jamb band takes the field's whole width; a marble dado at the foot
  const p = painter(2048, 2816, 2 * IW, H, -IW, 919);
  const { fill, stroke, arabesque, strap, fillet, inscribe } = p;
  const greyBand = { s: 0.12, bg: '#6b7690', c1: '#4f5b7a', c2: '#8a95aa', c3: '#b8c0cc' };
  strap(rectPts(-IW, IW, 0, H), greyBand);
  // the broad arabesque border band (a U round the top)
  const B0 = 0.87, B1 = 1.55;
  const border = [[-IW + B0, 1.2], [-IW + B0, H - B0], [IW - B0, H - B0], [IW - B0, 1.2], [IW - B1, 1.2], [IW - B1, H - B1], [-IW + B1, H - B1], [-IW + B1, 1.2]];
  arabesque(border, { bg: '#232b5e', style: 0, S: 0.62, border: false });
  if (FONTS.ok) inscribe(-IW + B1, IW - B1, H - B1 + 0.02, H - B0 - 0.02, [YASIN], { font: FONTS.kufi, bg: '#222a60', ink: '#d6b45a', size: 0.7, maxStretch: 1.3, border: false });
  for (const pts of [border]) { stroke(pts, PAL.white, 0.05, 0.7); }
  // the second grey-blue band and the inner field's moulding
  const F = 5.45, FT = H - 2.35;
  strap(rectPts(-IW + 1.62, IW - 1.62, 1.2, H - 1.62), { ...greyBand, bg: '#66728e', s: 0.1 });
  // the inner field: spandrels of dense arabesque (navy ground, white stems, turquoise and pale-blue leaves)
  arabesque(rectPts(-F, F, SPRING - 0.5, FT), { bg: '#252e66', style: 0, S: 0.55, border: false });
  for (const s of [-1, 1]) {
    // a pale-blue quarter medallion in each upper corner of the spandrels, under the panel (c2)
    const cx = s * F, cy = 17.18;
    p.clip(rectPts(-F, F, SPRING, 17.18), () => {
      p.a.fillStyle = '#9fb7d2'; p.a.beginPath(); p.a.arc(p.X(cx), p.Y(cy), 1.25 * p.M, 0, 6.28); p.a.fill();
      p.a.fillStyle = '#3f8fa6'; p.a.beginPath(); p.a.arc(p.X(cx), p.Y(cy), 1.05 * p.M, 0, 6.28); p.a.fill();
      for (let k = 0; k < 14; k++) { const t = k / 14 * 6.28; p.leaf(p.X(cx + Math.cos(t) * 0.45), p.Y(cy + Math.sin(t) * 0.45), 0.42 * p.M, -t, k % 2 ? PAL.white : '#d9c27a'); }
      p.a.fillStyle = '#26306a'; p.a.beginPath(); p.a.arc(p.X(cx), p.Y(cy), 0.3 * p.M, 0, 6.28); p.a.fill();
    });
    stroke([[cx - s * 1.25, cy], [cx, cy - 1.25]], PAL.white, 0.0, null, true);
  }
  // a narrow strap strip over the panel
  strap(rectPts(-F, F, 18.78, FT), { s: 0.09, bg: PAL.navy, c1: PAL.white, c2: '#7f9cc0', c3: PAL.turq });
  if (FONTS.ok) {
    inscribe(-F + 0.05, F - 0.05, 17.26, 18.7, [MARYAM.slice(0, 4).join(' '), MARYAM[4]], { font: FONTS.naskh, bg: '#1d2352', ink: '#e8dfc2', shadow: 'rgba(5,6,20,0.6)', size: 0.62, drop: -0.04, border: false });
  } else fill(rectPts(-F, F, 17.26, 18.7), '#1d2352', 0, 0.28, 0.6);
  for (const y of [17.22, 18.74]) fill(rectPts(-F, F, y - 0.04, y + 0.04), '#dfe2e6', 0, 0.35, 0.75);
  stroke(rectPts(-F - 0.05, F + 0.05, 1.2, FT + 0.05), '#dfe2e6', 0.1, 0.75);
  // the dado: grey-white marble slabs across the foot
  fill(rectPts(-IW, IW, 0, 1.2), '#d6d3cb', 0, 0.3, 0.62);
  for (let x = -IW + 0.05; x < IW; x += 0.78) stroke(rectPts(x, x + 0.76, 0.05, 1.15), '#b5b1a7', 0.02, 0.5);
  // the gilded jamb band round the opening (c2: ~30 cm), a white fillet outside it
  fill(arch(-OW - 0.3, OW + 0.3, 1.2, 24, SPRING, RISE + 0.3), '#d8b24a', 0.0, 0.25, 0.7);
  fillet(arch(-OW - 0.34, OW + 0.34, 1.2, 24, SPRING, RISE + 0.34), 0.06);
  p.weather(-IW, IW, H - 0.1, 2);
  return p;
}

// the inside of the iwan: an atlas with the back wall (10.1 x 10.45 m) on the left half and a side wall (8 x 10.45 m)
// on the right, painted as tint for the gold (white = bright gold, grey = shadowed recess, near black = openings)
function paintHall() {
  const W = 2 * OW + DEPTH + 0.3;
  const p = painter(2048, 1024, W, SPRING, 0, 1313);
  const { fill, stroke, r, R } = p;
  const gold = '#e8e2d2', recess = '#8a7a58', line = '#7a6e56', dark = '#2a2418';
  fill(rectPts(0, W, 0, SPRING), gold, 0, 0.3, 0.6);
  const niche = (xa, xb, ya, sp, sharp = 0.15, deep = recess) => {
    const pts = archPts(xa, xb, ya, sp, 10, sharp);
    fill(archPts(xa - 0.12, xb + 0.12, ya - 0.12, sp, 10, sharp), '#e8e0c8', 0, 0.3, 0.75);
    fill(pts, deep, 0, 0.35, 0.35);
    // a stalactite hood in the niche head
    p.muqarnas(archPts(xa, xb, sp - (xb - xa) * 0.35, sp, 10, sharp), { rows: 3, base: sp - (xb - xa) * 0.35, cell: '#d9cfb2', line: '#6e6450', shade: '40,30,10', dots: false });
    stroke(pts, line, 0.04, 0.8);
  };
  const lat = (pts, glow) => p.lattice(pts, { hole: dark, glow, s: 0.14, bar: '#f0e6c8' });
  // back wall: x from 0 to 10.1 (the hall's x = -OW .. OW), laid out from the photo: a tall pointed door of gilded
  // lattice in the middle with two tiers of small niches each side, a tile frieze across at 6.6-7.5 m, and above it a
  // great pale-gold pointed panel holding a lattice window under a stalactite hood, with niches either side
  const bw = 2 * OW, m = bw / 2;
  fill(archPts(m - 1.75, m + 1.75, 0, 4.3, 12, 0.18), '#e8e0c8', 0, 0.3, 0.75);
  fill(archPts(m - 1.9, m + 1.9, 4.25, 4.35, 12, 0.18), '#b8a274', 0, 0.3, 0.6);
  lat(archPts(m - 1.5, m + 1.5, 0, 4.2, 12, 0.18), 0.9);
  for (const s of [-1, 1]) for (const [ya, sp] of [[0.4, 2.5], [3.3, 5.3]]) {
    const xa = s < 0 ? 0.35 : bw - 2.95, xb = xa + 2.6;
    niche(xa, xb, ya, sp, 0.18);
  }
  // the band across the back wall (c2): embossed gold work between two thin blue fillets
  fill(rectPts(0, bw, 6.6, 7.5), '#d9cba6', 0, 0.3, 0.55);
  for (let x = 0.1; x < bw; x += 0.3) { stroke([[x, 6.7], [x + 0.15, 7.4], [x + 0.3, 6.7]], '#8a7650', 0.03, 0.75, true); p.a.fillStyle = '#efe6cc'; p.a.beginPath(); p.a.arc(p.X(x + 0.15), p.Y(7.05), 0.05 * p.M, 0, 6.28); p.a.fill(); }
  for (const y of [6.62, 7.48]) fill(rectPts(0, bw, y - 0.04, y + 0.04), '#3f528e', 0, 0.3, 0.5);
  stroke([[0, 6.6], [bw, 6.6]], '#f0e6c8', 0.06, 0.7, true); stroke([[0, 7.5], [bw, 7.5]], '#f0e6c8', 0.06, 0.7, true);
  fill(archPts(m - 2.2, m + 2.2, 7.7, 9.7, 12, 0.2), '#f0e8d0', 0, 0.28, 0.7);
  p.muqarnas(archPts(m - 2.0, m + 2.0, 9.6, 9.7, 12, 0.2), { rows: 4, base: 9.6 - 0.6, cell: '#d9cfb2', line: '#6e6450', shade: '40,30,10', dots: false });
  // (the sculta iwan models this window higher, in its tympanum, with its mullions in relief; c2 shows it dark behind them)
  if (SCULTA) fill(archPts(m - 1.0, m + 1.0, 8.6, 10.2, 10, 0.18), '#1c160e', 0, 0.3, 0.2); else lat(archPts(m - 0.9, m + 0.9, 7.9, 9.5, 10, 0.18), 1.0);
  for (const s of [-1, 1]) niche(s < 0 ? 0.35 : bw - 2.6, s < 0 ? 2.6 : bw - 0.35, 7.8, 9.9, 0.18);
  // side wall: x from bw+0.3 (front of the hall, at the face) to bw+0.3+8
  const sx = bw + 0.3;
  for (let k = 0; k < 3; k++) for (const [ya, sp] of [[0.5, 3.6], [4.7, 7.6], [8.6, 10.2]]) niche(sx + 0.35 + k * 2.6, sx + 2.55 + k * 2.6, ya, sp - 0.3);
  fill(rectPts(sx, W, 4.1, 4.5), '#cdbd96', 0, 0.3, 0.55);
  fill(rectPts(sx, W, 8.1, 8.4), '#cdbd96', 0, 0.3, 0.55);
  // the gilded wall is built of small framed panels (each a few dozen cm): a grid of fine dark lines and a highlight
  p.a.strokeStyle = 'rgba(70,55,30,0.16)'; p.d.strokeStyle = p.data(0, 0.4, 0.5); p.a.lineWidth = p.d.lineWidth = 0.025 * p.M;
  p.a.beginPath(); p.d.beginPath();
  for (let x = 0; x < W; x += 0.35) { p.a.moveTo(p.X(x), p.Y(0)); p.a.lineTo(p.X(x), p.Y(SPRING)); p.d.moveTo(p.X(x), p.Y(0)); p.d.lineTo(p.X(x), p.Y(SPRING)); }
  for (let y = 0; y < SPRING; y += 0.35) { p.a.moveTo(p.X(0), p.Y(y)); p.a.lineTo(p.X(W), p.Y(y)); p.d.moveTo(p.X(0), p.Y(y)); p.d.lineTo(p.X(W), p.Y(y)); }
  p.a.stroke(); p.d.stroke();
  // a few darker smudges (the gilding is old)
  for (let k = 0; k < 120; k++) { p.a.fillStyle = `rgba(80,60,20,${R(0.03, 0.08)})`; p.a.beginPath(); p.a.arc(p.X(R(0, W)), p.Y(R(0, SPRING)), R(0.1, 0.5) * p.M, 0, 6.28); p.a.fill(); }
  return { p, W };
}

const shapeOf = (pts) => { const s = new Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
const pathOf = (pts) => { const s = new Path(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
function quad(a, b, c, d, ua, ub, uc, ud) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  g.setAttribute('uv', new Float32BufferAttribute([...ua, ...ub, ...uc, ...ua, ...uc, ...ud], 2)); g.computeVertexNormals(); return g;
}

// The vault: a pointed barrel over the front of the hall closing down into a stalactite half-dome at the back. Built
// as stepped tiers; each tier breaks into small concave cells, more and smaller toward the back, so the gold catches
// the light in hundreds of facets as the real muqarnas does.
function vault() {
  // the arch profile above the springing, left to right (the same four-centred curve as the opening)
  const prof = persianArch(-OW, OW, 0, 0, RISE, 40).slice(1, -1);
  const L = prof.length, pos = [], col = [], uv = [], idx = [];
  const T0 = 0.28, K = 9;   // the barrel's share of the depth, then K tiers of cells
  const f = (t) => t <= T0 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - T0) / (1 - T0)) ** 2));
  const rows = [];   // each row: { z, fy, cells, ao }
  rows.push({ z: ZP, fy: 1, n: 0 }); rows.push({ z: ZP - T0 * DEPTH, fy: 1, n: 0 });
  for (let k = 0; k < K; k++) {
    const tA = T0 + (1 - T0) * k / K, tB = T0 + (1 - T0) * (k + 1) / K, fk = f(tB), n = 6 + k * 3;
    rows.push({ z: ZP - tA * DEPTH, fy: f(tA), n: 0, riser: true });
    rows.push({ z: ZP - tA * DEPTH - 0.05, fy: fk, n, cell: true });
    rows.push({ z: ZP - tB * DEPTH, fy: fk, n, cell: true, back: true });
  }
  rows.push({ z: ZB, fy: 0, n: 0 });
  for (let j = 0; j < rows.length; j++) {
    const R0 = rows[j];
    for (let i = 0; i < L; i++) {
      const [x, y] = prof[i], s = i / (L - 1);
      let yy = SPRING + y * R0.fy, zz = R0.z, ao = 1;
      if (R0.cell) {
        const q = Math.abs(Math.sin(Math.PI * s * R0.n));   // 0 at the cell ribs, 1 mid-cell
        const sink = (R0.back ? 0.9 : 0.0) * q;            // each cell is hollowed back into the vault
        zz -= sink; yy += (R0.back ? 0.18 : 0) * q * R0.fy;
        ao = 0.35 + 0.65 * (1 - q * (R0.back ? 0.85 : 0.4));
      }
      if (R0.riser) ao = 0.55;
      pos.push(x, yy, zz); col.push(ao, ao, ao); uv.push(s * 4, j / rows.length * 3);
    }
  }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < L - 1; i++) {
    const a = j * L + i, b = a + 1, c2 = a + L, d = c2 + 1;
    idx.push(a, c2, b, b, c2, d);   // seen from below, inside
  }
  let g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  return g;
}

// the vault's gilded net (c2, c5): the barrel and half-dome are faced with a net of small lozenge facets (karbandi),
// each slightly hollowed so it catches the light at its own angle, outlined by fine raised ribs; RGB tint, A roughness
// and a normal map from the facets' relief
function netTexture() {
  const S = 512, px = new Uint8ClampedArray(S * S * 4), h = new Float32Array(S * S), n = 4;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S * n, v = y / S * n * 2;
    const a = u + v * 0.5, b = u - v * 0.5;   // diamond coordinates
    const fa = a - Math.floor(a), fb = b - Math.floor(b);
    const e = Math.min(fa, 1 - fa, fb, 1 - fb);   // distance to the rib
    const cell = (Math.floor(a) * 7 + Math.floor(b) * 13) & 3;
    const rib = e < 0.04 ? 1 : 0;
    const k = (y * S + x) * 4, tone = rib ? 1.0 : 0.8 + 0.06 * cell + 0.25 * Math.min(1, e * 4);
    px[k] = tone * 255; px[k + 1] = tone * 0.97 * 255; px[k + 2] = tone * 0.9 * 255; px[k + 3] = (rib ? 0.12 : 0.2 + 0.05 * cell) * 255;
    h[y * S + x] = rib ? 1 : 0.85 - Math.min(0.5, e) * 1.2;
  }
  const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').putImageData(new ImageData(px, S, S), 0, 0);
  const d = document.createElement('canvas'); d.width = d.height = S; const dd = new ImageData(S, S);
  for (let i = 0; i < S * S; i++) { dd.data[i * 4 + 2] = h[i] * 255; dd.data[i * 4 + 3] = 255; }
  d.getContext('2d').putImageData(dd, 0, 0);
  const t1 = new CanvasTexture(c); t1.colorSpace = SRGBColorSpace; t1.wrapS = t1.wrapT = RepeatWrapping; t1.anisotropy = 8;
  const t2 = new CanvasTexture(normalCanvas(d, 6, 1)); t2.wrapS = t2.wrapT = RepeatWrapping; t2.anisotropy = 8;
  return { map: t1, normalMap: t2 };
}

// (round 7) what goes on and in the modelled back wall (c2): the dark-blue tile band across it at 7.2-8.0 m (its
// text is not published: plain, between gilded rules), the navy tile panel framing the central door's head, the door's
// gilded lattice (a diagonal grille over the upper part, upright bars below) set 0.5 m back, the low side doors' dark
// leaves and the small window at the back of the tympanum's niche (lit by night)
function backWall(G, U, env) {
  const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const navyT = mk(1024, 80, (g, w, h) => {
    g.fillStyle = '#1e2752'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '60,80,140' : '10,14,40'},${0.15 + Math.random() * 0.2})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 4); }
    g.fillStyle = '#c9a85a'; g.fillRect(0, 4, w, 4); g.fillRect(0, h - 8, w, 4);
    g.fillStyle = '#e8e2cf'; g.fillRect(0, 10, w, 2); g.fillRect(0, h - 12, w, 2);
  });
  const tileM = new MeshStandardMaterial({ map: navyT, roughness: 0.3, envMap: env.day, envMapIntensity: 0.5, emissive: new Color(0x0d1226), emissiveIntensity: 0 });
  const band = box(-OW, OW, 7.2, 8.0, ZB + 0.07 - 0.01, ZB + 0.13); const bm = new Mesh(band, tileM); bm.receiveShadow = true; G.add(bm);
  { const uv = band.attributes.uv; const p = band.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + OW) / (2 * OW), (p.getY(i) - 7.2) / 0.8); }
  // the navy spandrel panel round the door's head
  const doorPts = persianArch(-1.85, 1.85, 0, 5.2, 1.3, 16);
  const ap = persianArch(-1.85, 1.85, 5.2, 5.2, 1.3, 16).slice(1, -1);
  const head = shapeOf([[-2.1, 5.2], ...ap, [2.1, 5.2], [2.1, 6.95], [-2.1, 6.95]].reverse());
  const hg = new ShapeGeometry(head); hg.translate(0, 0, ZB + 0.075);
  { const uv = hg.attributes.uv; const p = hg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 2.1) / 4.2 * 0.4, 0.5); }
  G.add(new Mesh(hg, tileM));
  // the door's lattice
  const latT = mk(256, 384, (g, w, h) => {
    g.fillStyle = '#1a140c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9c7a3c'; g.lineWidth = 2;
    const split = h * 0.55;
    g.beginPath(); for (let i = -h; i < w + h; i += 11) { g.moveTo(i, 0); g.lineTo(i + split, split); g.moveTo(i + split, 0); g.lineTo(i, split); } g.stroke();
    g.fillStyle = '#b08a44'; for (let y = 6; y < split; y += 11) for (let x = (Math.round(y / 11) % 2) * 5.5; x < w; x += 11) g.fillRect(x - 1.5, y - 1.5, 3, 3);
    g.lineWidth = 3; g.strokeStyle = '#a8843f'; g.beginPath(); for (let x = 5; x < w; x += 10) { g.moveTo(x, split); g.lineTo(x, h - 10); } g.stroke();
    g.fillStyle = '#b8924a'; g.fillRect(0, split - 4, w, 8); g.fillRect(0, h - 12, w, 12); g.fillRect(0, h * 0.78, w, 5);
  });
  const latM = new MeshStandardMaterial({ map: latT, metalness: 0.7, roughness: 0.35, envMap: env.day, envMapIntensity: 1.0, emissive: new Color(0xffc878), emissiveMap: latT, emissiveIntensity: 0 });
  const lg = new ShapeGeometry(shapeOf(doorPts)); lg.translate(0, 0, ZB - 0.5);
  { const uv = lg.attributes.uv; const p = lg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 1.85) / 3.7, p.getY(i) / 6.5); }
  G.add(new Mesh(lg, latM));
  const darkM = new MeshStandardMaterial({ color: 0x17120c, roughness: 0.7, emissive: new Color(0x8a5a26), emissiveIntensity: 0 });
  const sd = []; for (const s of [-1, 1]) { const g = new PlaneGeometry(1.5, 2.35); g.translate(s * 3.825, 1.18, ZB - 0.45); sd.push(g); }
  const win = new ShapeGeometry(shapeOf(persianArch(-0.5, 0.5, 8.25, 9.05, 0.45, 10))); win.translate(0, 0, ZB - 1.08); sd.push(win);
  G.add(new Mesh(mergeGeometries(sd.map((g) => (g.index ? g.toNonIndexed() : g))), darkM));
  // c5 (night): every niche and the window niche glow from lamps inside them, brightest in their heads
  const nicheGlow = new SpriteMaterial({ map: U.glowTex, color: 0xffd890, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
  for (const [x, y, z, k] of [[-3.83, 6.35, ZB - 0.3, 1.0], [3.83, 6.35, ZB - 0.3, 1.0], [-3.83, 3.85, ZB - 0.25, 0.9], [3.83, 3.85, ZB - 0.25, 0.9], [0, 9.9, ZB - 0.6, 1.6]]) {
    const sp = new Sprite(nicheGlow); sp.position.set(x, y, z); sp.scale.set(k, k, 1); G.add(sp);
  }
  G.userData.backWall = { tileM, latM, darkM, nicheGlow };
}

export function iwan(U, env, goldTex) {
  const G = new Group();
  const apex = SPRING + RISE;
  const opening = arch(-OW, OW, 0, 24);
  // ---- the tiled frame
  const P = paintPishtaq();
  const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  const map = tex(P.ca, true), dataT = tex(P.cd, false), nrm = tex(normalCanvas(P.cd, 2.4), false);
  const fs = shapeOf(rectPts(-IW, IW, 0, H)); fs.holes.push(pathOf(opening));
  const face = new ShapeGeometry(fs); face.translate(0, 0, ZP);
  // the block behind: sides and top (seen from the courtyard only at the top edge)
  const blk = [box(-IW, -OW - 0.001, 0, H, -0.4, ZP - 0.001), box(OW + 0.001, IW, 0, H, -0.4, ZP - 0.001), box(-IW, IW, apex + 0.3, H, -0.4, ZP - 0.001)];
  let front = face.toNonIndexed();
  if (SCULTA) { front = scultaGeometry('frame', ZP, 'plane', { x0: -IW, w: 2 * IW, h: H }).toNonIndexed(); front.deleteAttribute('color'); }
  const fg = mergeGeometries([front, ...blk]);
  { const p = fg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + IW) / (2 * IW); uv[i * 2 + 1] = p.getY(i) / H; } fg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const fmat = facadeMaterial(map, nrm, dataT, U, 'pishtaq');
  const fm = new Mesh(fg, fmat); fm.castShadow = fm.receiveShadow = true; G.add(fm);
  // a cresting of small white-and-blue merlons along the top
  // (round 7, c2, c7): a thin cresting of small pale merlons (stepped, white glaze with blue joints) on a white coping
  const cr = [box(-IW, IW, H, H + 0.08, ZP - 0.4, ZP + 0.02)]; for (let x = -IW + 0.1; x < IW - 0.1; x += 0.3) { cr.push(box(x, x + 0.18, H + 0.08, H + 0.24, ZP - 0.3, ZP - 0.06)); cr.push(box(x + 0.05, x + 0.13, H + 0.24, H + 0.3, ZP - 0.26, ZP - 0.1)); }
  const crm = new Mesh(mergeGeometries(cr), new MeshStandardMaterial({ color: 0xe4e6ea, roughness: 0.35 })); G.add(crm);

  // ---- the gold inside: walls, jambs and the vault
  const { p: HP, W } = paintHall();
  const hmap = tex(HP.ca, true), hdata = tex(HP.cd, false), hn = tex(normalCanvas(HP.cd, 3.0), false);
  const hallOpts = { key: 'gold-hall', data: hdata, rough: 0.17, flood: 1.6, floodY: new Vector3(0, 12, 0.2), env: 1.2, ao: [0.5, 7.0, 0.45], sides: 0.5, facets: 0.06, white: 0.4, upMin: 0.7 };  // the side walls mirror each other's gold, not the sky
  const hmat = goldMaterial(U, { map: hmap, normalMap: hn }, env, hallOpts);
  const u0 = (x) => (x + OW) / W, us = (z) => (2 * OW + 0.3 + (ZP - z)) / W, v = (y) => y / SPRING;
  const walls = [
    // (round 7) with the modelled back wall (sculta 'lower' and 'tymp') the painted back wall would show inside its recesses
    ...(SCULTA ? [] : [quad([-OW, 0, ZB], [OW, 0, ZB], [OW, SPRING, ZB], [-OW, SPRING, ZB], [u0(-OW), 0], [u0(OW), 0], [u0(OW), 1], [u0(-OW), 1])]),
    quad([-OW, 0, ZP], [-OW, 0, ZB], [-OW, SPRING, ZB], [-OW, SPRING, ZP], [us(ZP), 0], [us(ZB), 0], [us(ZB), 1], [us(ZP), 1]),
    quad([OW, 0, ZB], [OW, 0, ZP], [OW, SPRING, ZP], [OW, SPRING, ZB], [us(ZB), 0], [us(ZP), 0], [us(ZP), 1], [us(ZB), 1]),
  ];
  const hall = new Mesh(mergeGeometries(walls), hmat); hall.receiveShadow = true; G.add(hall);
  // (sculta) c2: the vault's gilding is a deep brown-gold that darkens up into the vault, bright only on the ribs' edges
  // and the cells' lips; by night it is lit from below (the chandelier and the floodlights), so its top falls dark
  const vg = SCULTA ? scultaGeometry('vault', ZP, 'box', { m: 3.4, aoMin: 0.06, aoPow: 2.0, k: 0.75 }) : vault();
  const vmat = SCULTA
    ? goldMaterial(U, netTexture(), env, { key: 'gold-vault-s', color: 0xcf8d40, rough: 0.16, flood: 1.6, floodY: new Vector3(SPRING - 2.5, 4.5, 0.0), upMin: 0.45, facets: 0.08, white: 0.6, hDark: [SPRING - 0.5, SPRING + 3.5, 0.45], rep: 1, env: 1.0, ao: [0.5, 6.5, 0.25] })
    : goldMaterial(U, netTexture(), env, { key: 'gold-vault', rough: 0.16, flood: 1.8, floodY: new Vector3(8, 10, 0.0), rep: 1, env: 1.2, ao: [0.5, 6.5, 0.2] });
  vmat.vertexColors = true; vmat.side = SCULTA ? 0 : 2;
  const vm = new Mesh(vg, vmat); vm.receiveShadow = vm.castShadow = SCULTA; G.add(vm);
  if (SCULTA) {
    // the back wall above the band (c2): a pale, matt gilded field rising in the middle into the pointed tympanum,
    // the lattice window pierced through it (the painted lattice shows behind)
    const tm = new Mesh(scultaGeometry('tymp', ZP, 'box', { m: 5.5, aoMin: 0.25, aoPow: 1.5 }),
      goldMaterial(U, wornGoldTextures(512), env, { key: 'gold-tymp', color: 0xdcb46c, rough: 0.22, aoE: 0.85, flood: 1.6, floodY: new Vector3(6, 7, 0.3), env: 1.0, upMin: 0.6, facets: 0.06, white: 0.4, ao: [0.5, 7.0, 0.45] }));
    tm.material.vertexColors = true; tm.receiveShadow = true; G.add(tm);
    // (round 7) the back wall under the band, modelled with its recesses (sculta 'lower', laid out from c2): the tall
    // central door, the low side doors, two tiers of shallow pointed niches; same worn gilding as the tympanum
    const lw = new Mesh(scultaGeometry('lower', ZP, 'box', { m: 5.5, aoMin: 0.08, aoPow: 2.0 }), tm.material);
    lw.receiveShadow = true; G.add(lw);
    backWall(G, U, env);
    // the muqarnas clusters hanging in the back corners: lighter gilding catching the light on every facet, the
    // cells and the gaps between the tiers dark (baked occlusion)
    const hm = new Mesh(scultaGeometry('hood', ZP, 'box', { m: 3.6, aoMin: 0.08, aoPow: 1.8 }),
      goldMaterial(U, goldTex, env, { key: 'gold-hood', color: 0xe2bd78, rough: 0.18, facets: 0.06, white: 0.4, flood: 2.0, floodY: new Vector3(9, 5, 0.3), env: 1.1, ao: [0.5, 7.0, 0.4] }));
    hm.material.vertexColors = true; hm.castShadow = hm.receiveShadow = true; G.add(hm);
  }
  // the stalactite clusters: stepped tiers of small gilded cells hanging where the vault meets the back and side
  // walls (the photo shows them as bright pendant clusters either side above the upper niches)
  if (SCULTA) {   // the gilded ribs of the vault (karbandi), running back to the hood
    const rm = goldMaterial(U, null, env, { key: 'gold-ribs', color: 0xb88446, rough: 0.2, flood: 2.2, floodY: new Vector3(SPRING - 2.5, 4.5, 0.0), upMin: 0.45, white: 0.35, hDark: [SPRING, SPRING + 4, 0.45], env: 1.15, ao: [0.5, 6.5, 0.3] });
    rm.vertexColors = true;
    const rbm = new Mesh(scultaGeometry('ribs', ZP, 'box', { aoMin: 0.1, aoPow: 2.2, k: 0.85 }), rm); rbm.castShadow = rbm.receiveShadow = true; G.add(rbm);
  } else {
    const cells = [], cols = [];
    const cell = (x, y, z, w, h, d, ao) => { const g = box(x - w / 2, x + w / 2, y - h, y, z - d / 2, z + d / 2); const n = g.attributes.position.count; g.setAttribute('color', new Float32BufferAttribute(new Array(n * 3).fill(ao), 3)); g.deleteAttribute('uv'); cells.push(g); };
    for (const s of [-1, 1]) for (const zc of [ZB + 0.6, ZB + 3.2, ZP - 2.2]) {
      const xw = s * (OW - 0.05);
      for (let t = 0; t < 4; t++) {
        const y = SPRING + 0.9 - t * 0.42, out = 0.25 + t * 0.32, n = 4 - t;
        for (let k = 0; k < n; k++) {
          const zz = zc + (k - (n - 1) / 2) * 0.48;
          cell(xw - s * out, y, zz, 0.3, 0.38 + (k % 2) * 0.1, 0.32, 0.55 + 0.35 * ((k + t) % 2));
        }
      }
    }
    for (let i = -4; i <= 4; i++) for (let t = 0; t < 3; t++) {
      if (Math.abs(i) < 2 && t > 0) continue;
      const y = SPRING + 0.8 - t * 0.42 - Math.abs(i) * 0.04;
      cell(i * 1.1 + (t % 2) * 0.4, y, ZB + 0.25 + t * 0.3, 0.42, 0.42, 0.5, 0.5 + 0.4 * ((i + t) % 2 ? 1 : 0));
    }
    void cols;
    const cg = mergeGeometries(cells); cg.computeVertexNormals();
    const cm = goldMaterial(U, null, env, { key: 'gold-cells', rough: 0.18, flood: 1.9, floodY: new Vector3(8, 10, 0.0), env: 1.2, ao: [0.5, 6.5, 0.22] });
    cm.vertexColors = true;
    G.add(new Mesh(cg, cm));
  }
  // the floor of the iwan: a step of marble up from the courtyard
  const step = new Mesh(box(-OW, OW, 0, 0.25, ZB, ZP + 0.4), new MeshStandardMaterial({ color: 0xd8d5ce, roughness: 0.3 })); step.receiveShadow = true; G.add(step);

  // ---- the gilded rope moulding round the opening
  // (with the sculta frame the rope sits in the reveal's corner, where the jamb band meets the face)
  const rg = SCULTA ? 0.28 : 0.12, ring = []; const op = arch(-OW - rg, OW + rg, 1.2, 30, SPRING, RISE + rg);
  for (const [x, y] of op) ring.push(new Vector3(x, y, SCULTA ? ZP - 0.05 : ZP + 0.1));
  const rope = new TubeGeometry(new CatmullRomCurve3(ring, false, 'catmullrom', 0.1), 220, 0.17, 8, false);
  { // twist it: bulge the radius in a spiral
    const p = rope.attributes.position, n = rope.attributes.normal, uvA = rope.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uvA.getX(i), vv = uvA.getY(i); const k = 0.05 * Math.sin((u * 220 - vv * 8) * Math.PI * 2 / 3 * 1.0); p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k); }
    rope.computeVertexNormals();
  }
  const rmat = goldMaterial(U, null, env, { key: 'gold-rope', rough: 0.2, flood: 1.4, floodY: new Vector3(0, 20, 0.5) });
  G.add(new Mesh(rope, rmat));

  // ---- the lamps hung in the iwan (by night): a ring chandelier and a row of small lamps along the springing
  const lampMat = new MeshBasicMaterial({ color: 0xfff0cc, toneMapped: false, transparent: true, opacity: 0 });
  const lamps = [];
  for (let k = 0; k < 14; k++) { const t = k / 14 * Math.PI * 2; const s = new SphereGeometry(0.09, 8, 6); s.translate(Math.cos(t) * 0.9, 7.6, -3.2 + Math.sin(t) * 0.9); lamps.push(s); }
  for (let k = 0; k < 7; k++) { const s = new SphereGeometry(0.12, 8, 6); s.translate(-4.5 + k * 1.5, SPRING - 0.4, ZB + 0.3); lamps.push(s); }
  const chainG = new CylinderGeometry(0.015, 0.015, apex - 8.0, 4); chainG.translate(0, (apex + 8.0) / 2 - 0.4, -3.2); lamps.push(chainG);
  const lampMesh = new Mesh(mergeGeometries(lamps.map((g) => g.toNonIndexed())), lampMat); G.add(lampMesh);
  const glowMat = new SpriteMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, map: U.glowTex });
  const glow = new Sprite(glowMat); glow.position.set(0, 7.6, -3.0); glow.scale.set(4.5, 4.5, 1); G.add(glow);

  return {
    group: G, glowSprites: [glow],
    setNight(k) { lampMat.opacity = k; glowMat.opacity = 0.55 * k; const bw = G.userData.backWall; if (bw) { bw.latM.emissiveIntensity = 0.35 * k; bw.darkM.emissiveIntensity = 0.5 * k; bw.tileM.emissiveIntensity = k; bw.nicheGlow.opacity = 0.4 * k; bw.tileM.emissive.setHex(0x3a2c14); } },
  };
}
