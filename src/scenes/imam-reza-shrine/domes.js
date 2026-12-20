// What rises behind the arcade, placed from the photos taken across the courtyard (the camera's view):
// - the gold dome over the tomb chamber: a tall gold drum with blue cartouches, an inscription band at the dome's
//   foot, the onion-shaped dome itself (about 17.6 m across, its top 34 m up) clad in gilded plates, a finial and the
//   flagpole with its flag;
// - the gold minaret standing on the iwan block: a gilded shaft with a blue inscription ring, a stalactite corbel under
//   the balcony with its dark lattice, an upper shaft and a pointed cap, and strings of lamps hung from the balcony;
// - the low brownish dome to the far left, the small white dome in front of the gold drum, a glimpse of the big
//   turquoise dome further off, the white rooms with their railings on the roofs, and the floodlight poles.
import {
  LatheGeometry, Vector2, Vector3, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace,
  LinearMipmapLinearFilter, CylinderGeometry, SphereGeometry, PlaneGeometry, DoubleSide, InstancedMesh, Object3D,
  BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, Color, Sprite, SpriteMaterial, AdditiveBlending, RepeatWrapping,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { goldMaterial } from './gold.js';
import { GOLD_M } from './tex.js';
import { box } from './arcade.js';
import { painter, rectPts, archPts, PAL } from './paint.js';
import { FONTS } from './fonts.js';
import { DOME_OPENING } from './texts.js';

export const DOME = { x: -24.5, z: -33, r: 8.3, top: 34.15 };
export const MINARET = { x: -2.95, z: -6.5, top: 44.9 };

// lathe with UVs in metres (u round the circumference, v along the profile), so a plate texture keeps its size
function lathe(pts, seg = 96, metresU = GOLD_M, metresV = GOLD_M) {
  const g = new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);
  let L = 0; const acc = [0]; for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
  const rMax = Math.max(...pts.map((p) => p[0]));
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const j = Math.round(uv.getY(i) * (pts.length - 1)); uv.setXY(i, uv.getX(i) * 2 * Math.PI * rMax / metresU, acc[j] / metresV); }
  return g;
}
const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.wrapS = RepeatWrapping; return t; };

// the drum's and the inscription band's paint (a tint for the gold: white = gold, dark blue = tile), round the drum
function paintDrum(circ, h, kind, o = {}) {
  const p = painter(4096, kind === 'band' ? 256 : 512, circ, h, 0, kind === 'band' ? 33 : 34);
  const { fill, stroke, R } = p;
  // gilded plates: fine seams a shade darker (the tint multiplies the gold)
  const seams = (pw, ph) => { p.a.strokeStyle = 'rgba(120,100,70,0.35)'; p.a.lineWidth = Math.max(1, 0.015 * p.M); p.a.beginPath(); for (let y = 0; y < h; y += ph) { p.a.moveTo(0, p.Y(y)); p.a.lineTo(p.X(circ), p.Y(y)); } for (let y = 0, j = 0; y < h; y += ph, j++) for (let x = (j % 2) * pw / 2; x < circ; x += pw) { p.a.moveTo(p.X(x), p.Y(y)); p.a.lineTo(p.X(x), p.Y(y + ph)); } p.a.stroke(); };
  // writing-like strokes in tile blue on the gold, too small and loose to read (not text)
  // writing-like gold strokes where the text is not known: groups of uprights of different heights leaning a
  // little, long swept baselines under them, bowls and small marks above; it reads as a band of thuluth from the
  // courtyard but is not letters and cannot be read
  const script = (x0, x1, y0, y1, col) => {
    const hh = y1 - y0, g = p.a; g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let x = x0 + hh * 0.2; x < x1 - hh * 0.3;) {
      const gw = hh * R(0.9, 2.2);
      // the swept base of a word group, thick in the middle
      g.lineWidth = Math.max(1, hh * R(0.05, 0.075) * p.M);
      g.beginPath(); g.moveTo(p.X(x), p.Y(y0 + hh * R(0.3, 0.42))); g.bezierCurveTo(p.X(x + gw * 0.3), p.Y(y0 + hh * R(0.08, 0.2)), p.X(x + gw * 0.7), p.Y(y0 + hh * R(0.15, 0.3)), p.X(x + gw), p.Y(y0 + hh * R(0.2, 0.45))); g.stroke();
      // uprights rising from it
      for (let u = x + hh * R(0.05, 0.2); u < x + gw; u += hh * R(0.18, 0.42)) {
        g.lineWidth = Math.max(1, hh * R(0.035, 0.055) * p.M); const top = y0 + hh * R(0.55, 0.95), lean = hh * R(-0.02, 0.07);
        g.beginPath(); g.moveTo(p.X(u), p.Y(y0 + hh * 0.3)); g.lineTo(p.X(u + lean), p.Y(top)); g.stroke();
        if (p.r() < 0.25) { g.beginPath(); g.moveTo(p.X(u + lean), p.Y(top)); g.lineTo(p.X(u + lean - hh * 0.08), p.Y(top - hh * 0.06)); g.stroke(); }
      }
      // a bowl or two, and small marks floating over the group
      if (p.r() < 0.6) { g.lineWidth = Math.max(1, hh * 0.05 * p.M); g.beginPath(); g.arc(p.X(x + gw * R(0.2, 0.8)), p.Y(y0 + hh * 0.32), hh * R(0.1, 0.16) * p.M, 0.1, 3.0); g.stroke(); }
      for (let k = 0; k < 2 + Math.floor(p.r() * 3); k++) { const mx = x + gw * p.r(), my = y0 + hh * R(0.6, 0.85); g.lineWidth = Math.max(1, hh * 0.035 * p.M); g.beginPath(); g.moveTo(p.X(mx), p.Y(my)); g.lineTo(p.X(mx + hh * 0.1), p.Y(my + hh * 0.05)); g.stroke(); }
      x += gw + hh * R(0.05, 0.2);
    }
  };
  if (kind === 'band') {
    // the girdle band at the dome's foot (c2, itto day): a faded lapis ground between gilded fillets, the writing in
    // gold. Real text where it is known (texts.js: the basmala and the opening words) on the side facing the
    // courtyard, then unreadable gold strokes round the rest. `metal` marks what is gilded (white) and what is tile.
    const m = document.createElement('canvas'); m.width = p.ca.width; m.height = p.ca.height; const mg = m.getContext('2d');
    mg.fillStyle = '#000'; mg.fillRect(0, 0, m.width, m.height);
    fill(rectPts(0, circ, 0, h), o.ground || '#394459', 0, 0.35, 0.5);
    p.mottle({ xa: 0, xb: circ, ya: 0, yb: h }, 1.2);
    const front = o.front ?? circ / 2, tw = o.textW ?? 0;
    const gold = '#ebc47c';
    if (FONTS.ok && o.text) {
      const lines = [o.text];
      p.inscribe(front - tw / 2, front + tw / 2, h * 0.12, h * 0.88, lines, { font: FONTS.naskh, ink: gold, size: 0.78, border: false, maxStretch: 1.6 });
      mg.save(); const ps = { a: mg }; void ps;
      mg.font = `${(h * 0.76 / 1) * 0.78 * p.PY}px ${FONTS.naskh}`; mg.direction = 'rtl'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
      const want = (tw - 0.2) * p.P, tm = mg.measureText(o.text).width, sx = Math.min(1.6, want / tm);
      mg.translate(p.X(front), p.Y(h * 0.5 - h * 0.76 * 0.08)); mg.scale(sx, want / tm < 0.7 ? (want / tm) / 0.7 : 1); mg.fillStyle = '#fff'; mg.fillText(o.text, 0, 0); mg.restore();
    }
    // the rest of the band: writing-like gold strokes (not text), on both canvases
    const pa = p.a; const keep = [front - tw / 2 - 0.3, front + tw / 2 + 0.3];
    for (const g of [pa, mg]) {
      const sv = p.r; void sv;
      g.save(); g.beginPath(); g.rect(0, 0, p.X(keep[0]), m.height); g.rect(p.X(keep[1]), 0, m.width - p.X(keep[1]), m.height); g.clip();
      const old = p.a; p.a = g; script(0, circ, h * 0.16, h * 0.84, g === mg ? '#fff' : gold); p.a = old;
      g.restore();
    }
    for (const y of [0.0, h - 0.14]) { fill(rectPts(0, circ, y, y + 0.14), gold, 0, 0.2, 0.7); mg.fillStyle = '#fff'; mg.fillRect(0, p.Y(y + 0.14), m.width, 0.14 * p.PY); }
    p.metal = m;
    return p;
  }
  // the drum: gilded plates, and four shaped cartouches (the four medallions of the 1084 AH repair record, c2, itto
  // day): a long panel with pointed ends and a gabled crown, faded lapis with gold writing (unreadable strokes: the
  // text is not published), one facing the courtyard above the little lantern
  const m = document.createElement('canvas'); m.width = p.ca.width; m.height = p.ca.height; const mg = m.getContext('2d');
  mg.fillStyle = '#fff'; mg.fillRect(0, 0, m.width, m.height);
  fill(rectPts(0, circ, 0, h), '#ebc47c', 0, 0.3, 0.6);
  seams(0.27, 0.2);
  const n = 4, w = circ / n, gold = '#ebc47c';
  for (let k = 0; k < n; k++) for (const wrap of [0, -circ]) {
    const cx = (((o.front ?? 0) + k * w) % circ) + wrap, cy = h * 0.6, hw = w * 0.3, hh = h * 0.085;
    const cart = (g, e) => { g.beginPath(); g.moveTo(p.X(cx - hw - e), p.Y(cy)); g.lineTo(p.X(cx - hw + hh * 0.9), p.Y(cy + hh + e)); g.lineTo(p.X(cx - hw * 0.22), p.Y(cy + hh + e)); g.lineTo(p.X(cx), p.Y(cy + hh * 1.75 + e)); g.lineTo(p.X(cx + hw * 0.22), p.Y(cy + hh + e)); g.lineTo(p.X(cx + hw - hh * 0.9), p.Y(cy + hh + e)); g.lineTo(p.X(cx + hw + e), p.Y(cy)); g.lineTo(p.X(cx + hw - hh * 0.9), p.Y(cy - hh - e)); g.lineTo(p.X(cx - hw + hh * 0.9), p.Y(cy - hh - e)); g.closePath(); };
    cart(p.a, 0.14); p.a.fillStyle = gold; p.a.fill();
    cart(p.a, 0); p.a.fillStyle = '#3d485c'; p.a.fill();
    cart(mg, 0); mg.fillStyle = '#000'; mg.fill();
    for (const g of [p.a, mg]) { g.save(); cart(g, 0); g.clip(); const old = p.a; p.a = g; script(cx - hw + hh, cx + hw - hh, cy - hh * 0.85, cy + hh * 1.2, g === mg ? '#fff' : gold); p.a = old; g.restore(); }
    p.a.save(); cart(p.a, 0); p.a.strokeStyle = '#d9b25a'; p.a.lineWidth = 0.08 * p.M; p.a.stroke(); p.a.restore();
  }
  for (const y of [0.25, h - 0.5]) fill(rectPts(0, circ, y, y + 0.12), '#f4d488', 0, 0.3, 0.7);
  p.metal = m;
  return p;
}

// a tiled band with gilded writing: gold where the metal sheet is white, glazed lapis elsewhere
function bandMaterial(U, bp, env, key, floodY) {
  const m = goldMaterial(U, { map: tex(bp.ca, true), normalMap: null }, env, { key, data: tex(bp.cd, false), rough: 0.24, flood: 1.1, floodY, color: 0xffffff });
  m.normalMap = null; m.metalnessMap = tex(bp.metal, false);
  return m;
}

export function domes(U, env, goldTex) {
  const G = new Group();
  const plates = goldMaterial(U, goldTex, env, { key: 'gold-dome', rough: 0.17, flood: 1.0, floodY: new Vector3(14, 22, 0.7), env: 1.35 });
  plates.normalScale.set(0.35, 0.35);   // the plates sit almost flush: broad calm highlights from the courtyard (c2)

  // ---------------------------------------------------------------- the gold dome
  {
    const { x, z, r } = DOME;
    const drumH = 23.0 - 12.0;
    const camAng = Math.atan2(-2.8 - x, 57 - z);
    const dp = paintDrum(2 * Math.PI * r, drumH, 'drum', { front: (1 - camAng / (2 * Math.PI)) * 2 * Math.PI * r });
    const dmat = bandMaterial(U, dp, env, 'gold-drum', new Vector3(12, 14, 0.7));
    dmat.roughness = 0.16;
    const drum = new CylinderGeometry(r, r, drumH, 96, 1, true); drum.translate(0, 12 + drumH / 2, 0);
    { const uv = drum.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
    const dm = new Mesh(drum, dmat); dm.position.set(x, 0, z); dm.castShadow = true; G.add(dm);
    // the dome: onion-shaped, widest a little above its foot, a soft point at the top
    const prof = [[r, 23.0], [r + 0.42, 23.9], [r + 0.62, 25.2], [r + 0.58, 26.7], [r + 0.2, 28.4], [r - 0.6, 30.1], [r - 1.85, 31.8], [r - 3.5, 33.3], [r - 5.3, 34.5], [r - 6.8, 35.2], [r - 7.7, 35.6], [0.25, 35.85], [0, 35.9]];
    const dome = new Mesh(lathe(prof, 128), plates); dome.position.set(x, 0, z); dome.castShadow = true; G.add(dome);
    // the inscription band round its foot
    const circB = 2 * Math.PI * (r + 0.6);
    // the band's seam is turned to the back (rotation below), so the side facing the courtyard is mid-sheet
    const uFront = (((camAng - Math.PI) / (2 * Math.PI)) % 1 + 1) % 1;
    const bp = paintDrum(circB, 2.4, 'band', { text: DOME_OPENING, front: uFront * circB, textW: 15 });
    const bmat = bandMaterial(U, bp, env, 'gold-band', new Vector3(14, 22, 0.7));
    const bandProf = [[r + 0.02, 23.1], [r + 0.45, 24.0], [r + 0.65, 25.2], [r + 0.64, 25.5]];
    const bg = new LatheGeometry(bandProf.map(([a, b]) => new Vector2(a + 0.03, b)), 128);
    // (the lathe's u already runs so the writing reads right to left from outside)
    const band = new Mesh(bg, bmat); band.position.set(x, 0, z); band.rotation.y = Math.PI; G.add(band);
    // a ring moulding at the dome's foot and the finial
    const fin = [];
    const tor = new CylinderGeometry(r + 0.15, r + 0.15, 0.3, 96, 1, true); tor.translate(0, 23.0, 0); fin.push(tor.toNonIndexed());
    const fl = lathe([[0.5, 35.75], [0.55, 36.0], [0.3, 36.3], [0.18, 36.5], [0.42, 36.85], [0.42, 37.1], [0.15, 37.45], [0.3, 37.7], [0.3, 37.95], [0.08, 38.2], [0.05, 38.7], [0, 38.9]], 24);
    fin.push(fl.toNonIndexed());
    const fm = new Mesh(mergeGeometries(fin), goldMaterial(U, null, env, { key: 'gold-fin', rough: 0.18, flood: 1.0, floodY: new Vector3(20, 18, 0.5) })); fm.position.set(x, 0, z); G.add(fm);
    // the flagpole and its flag (dark, plain), stirring a little in the wind
    const pole = new Mesh(new CylinderGeometry(0.06, 0.08, 6.5, 6), new MeshStandardMaterial({ color: 0x6d6a62, roughness: 0.5, metalness: 0.6 }));
    pole.position.set(x + 0.15, 38.6 + 3.2, z); G.add(pole);
    const flagG = new PlaneGeometry(2.6, 1.6, 14, 6); flagG.translate(1.3, 0, 0);
    const flag = new Mesh(flagG, new MeshStandardMaterial({ color: 0x18181a, roughness: 0.9, side: DoubleSide }));
    flag.position.set(x + 0.2, 44.0, z); flag.rotation.y = -0.5; G.add(flag);
    G.userData.flag = flag; G.userData.flagBase = Float32Array.from(flagG.attributes.position.array);
    // the drum's base: a plain mass on the roofs
    const base = new Mesh(box(x - r - 1, x + r + 1, 10.5, 12.0, z - r - 1, z + r + 1), new MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.85 })); G.add(base);
    // the small white dome at the drum's foot with the lantern on it (c2, c5, itto night): a low plastered dome, and on
    // it a small octagonal kiosk of white posts with round-headed lattice windows over dark glass, under a thin
    // overhanging roof slab with a low cap; lit warm from inside by night
    const wm = new MeshStandardMaterial({ color: 0xd8d4ca, roughness: 0.7, emissive: new Color(0x1a1d22) });
    const wp = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; wp.push([Math.cos(t) * 4.4 + 0.001, 12.0 + Math.pow(Math.sin(t), 0.7) * 4.0]); }
    const wd = new Mesh(lathe(wp, 64), wm); wd.position.set(x + 0.8, 0, z + 12.2); wd.receiveShadow = true; G.add(wd);
    const att = new Group();
    const KR = 1.75, K0 = 15.7, K1 = 17.8;
    const kParts = [];
    for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8 * Math.PI * 2; const c = new CylinderGeometry(0.13, 0.13, K1 - K0, 6); c.translate(Math.sin(t) * KR, (K0 + K1) / 2, Math.cos(t) * KR); kParts.push(c.toNonIndexed()); }
    const sill = new CylinderGeometry(KR + 0.1, KR + 0.2, 0.3, 8); sill.rotateY(Math.PI / 8); sill.translate(0, K0 - 0.15, 0); kParts.push(sill.toNonIndexed());
    const slab = new CylinderGeometry(KR + 0.75, KR + 0.6, 0.22, 8); slab.rotateY(Math.PI / 8); slab.translate(0, K1 + 0.11, 0); kParts.push(slab.toNonIndexed());
    const cap = new CylinderGeometry(0.5, KR * 0.85, 0.45, 8); cap.rotateY(Math.PI / 8); cap.translate(0, K1 + 0.44, 0); kParts.push(cap.toNonIndexed());
    att.add(new Mesh(mergeGeometries(kParts), wm));
    const lp2 = painter(256, 320, 1.3, 1.95, 0, 88);
    lp2.fill(rectPts(0, 1.3, 0, 1.95), '#1d2330', 1, 0.2, 0.3);
    lp2.fill(rectPts(0, 1.3, 1.45, 1.95), '#e9e6df', 0, 0.6, 0.6);
    lp2.fill(archPts(0.04, 1.26, 0.04, 1.3, 10, 0.0), '#1d2330', 1, 0.2, 0.3);
    lp2.stroke([[0.65, 0.04], [0.65, 1.9]], '#efece4', 0.05, 0.6, true); lp2.stroke([[0.04, 0.75], [1.26, 0.75]], '#efece4', 0.05, 0.6, true);
    lp2.stroke(archPts(0.04, 1.26, 0.04, 1.3, 10, 0.0), '#efece4', 0.05, 0.6);
    const lt = tex(lp2.ca, true);
    const wmat = new MeshStandardMaterial({ map: lt, roughness: 0.3, emissive: new Color(0xffd9a0), emissiveIntensity: 0, envMap: env.day, envMapIntensity: 0.5 });
    const ws = []; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; const g = new PlaneGeometry(1.3, K1 - K0); g.rotateY(t); g.translate(Math.sin(t) * KR * 0.92, (K0 + K1) / 2, Math.cos(t) * KR * 0.92); ws.push(g); }
    att.add(new Mesh(mergeGeometries(ws), wmat));
    att.position.set(x + 0.8, 0, z + 12.2); G.add(att);
    G.userData.atticWin = wmat; G.userData.lanternBox = wm;
  }

  // ---------------------------------------------------------------- the gold minaret
  // Proportions from the day photo and the close night photo (molon_21), in shaft diameters (D = 3.9 m): a gilded shaft
  // with a blue-grey inscription ring under a stalactite corbel 0.7 D high flaring to 1.6 D; a dark solid balustrade;
  // an open gallery of slender gilded posts; a projecting rim; a slim upper shaft (0.63 D, 1.3 D tall) with a rounded
  // cap; and a finial of stacked balls. Lamp strings run from the finial down to the rim and from the rim down the shaft.
  {
    const { x, z } = MINARET;
    const r0 = 1.95, yb = 29.0, rc = 3.1, yB = yb + 2.6, yG = yB + 1.0, yR = yG + 1.7, yS = yR + 0.7, ru = 1.23, yC = yS + 4.9;
    const shaft = lathe([[r0 + 0.05, 14.0], [r0, 27.2], [r0, 28.6], [r0, yb]], 48);
    // the corbel: tiers of stalactite cells, each tier a ring of concave facets standing out from the one below
    const cor = [];
    const tiers = 5, th = (yB - yb) / tiers;
    for (let k = 0; k < tiers; k++) {
      const y0 = yb + k * th, rA = r0 + (rc - r0) * k / tiers, rB = r0 + (rc - r0) * (k + 1) / tiers, n = 16 + k * 4;
      const ring = new CylinderGeometry(rB, rA, th, n * 2, 1, true); ring.translate(0, y0 + th / 2, 0);
      const p = ring.attributes.position;
      for (let i = 0; i < p.count; i++) { const ax = Math.atan2(p.getZ(i), p.getX(i)); const q = 1 - 0.1 * Math.abs(Math.sin(ax * n / 2)); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); }
      ring.computeVertexNormals(); cor.push(ring.toNonIndexed());
      const lid = new CylinderGeometry(rB, rB, 0.04, n); lid.translate(0, y0 + th, 0); cor.push(lid.toNonIndexed());
    }
    // the gallery's twelve-sided deck, rim and roof, the posts, the upper shaft, its rounded cap and the finial
    const parts = [];
    const deck = new CylinderGeometry(rc, rc, 0.08, 12); deck.translate(0, yB, 0); parts.push(deck.toNonIndexed());
    const rim = new CylinderGeometry(rc + 0.25, rc + 0.12, yS - yR, 12, 1, false); rim.translate(0, (yR + yS) / 2, 0); parts.push(rim.toNonIndexed());
    const roof = new CylinderGeometry(ru + 0.1, rc + 0.25, 0.35, 12, 1, false); roof.translate(0, yS + 0.17, 0); parts.push(roof.toNonIndexed());
    for (let k = 0; k < 12; k++) { const t = (k + 0.5) / 12 * Math.PI * 2; const c = new CylinderGeometry(0.07, 0.07, yR - yG, 6); c.translate(Math.cos(t) * (rc - 0.08), (yG + yR) / 2, Math.sin(t) * (rc - 0.08)); parts.push(c.toNonIndexed()); }
    const rail = new CylinderGeometry(rc, rc, 0.08, 12, 1, true); rail.translate(0, yG + 0.02, 0); parts.push(rail.toNonIndexed());
    parts.push(lathe([[ru, yS], [ru, yC], [ru + 0.08, yC + 0.05], [ru + 0.05, yC + 0.15], [ru - 0.05, yC + 0.4], [ru * 0.8, yC + 0.75], [ru * 0.5, yC + 1.02], [ru * 0.2, yC + 1.15], [0, yC + 1.18]], 48).toNonIndexed());
    const fy = yC + 1.1;
    parts.push(lathe([[0.12, fy], [0.2, fy + 0.15], [0.2, fy + 0.35], [0.08, fy + 0.5], [0.24, fy + 0.68], [0.24, fy + 0.9], [0.07, fy + 1.05], [0.2, fy + 1.22], [0.2, fy + 1.4], [0.06, fy + 1.55], [0.16, fy + 1.7], [0.16, fy + 1.85], [0.05, fy + 2.0], [0.12, fy + 2.12], [0.12, fy + 2.25], [0.04, fy + 2.35], [0.03, fy + 3.0], [0, fy + 3.1]], 20).toNonIndexed());
    const gm = new Mesh(mergeGeometries([shaft.toNonIndexed(), ...cor, ...parts]), goldMaterial(U, goldTex, env, { key: 'gold-min', rough: 0.14, flood: 1.3, floodY: new Vector3(22, 24, 0.5), env: 1.3 }));
    gm.position.set(x, 0, z); gm.castShadow = true; G.add(gm);
    const ring2 = new CylinderGeometry(r0 + 0.03, r0 + 0.03, 1.4, 48, 1, true); ring2.translate(0, yb - 0.75, 0);
    const bandP = paintDrum(2 * Math.PI * (r0 + 0.03), 1.4, 'band', { ground: '#3a4660' });
    const bm = bandMaterial(U, bandP, env, 'gold-minband', new Vector3(22, 24, 0.5));
    const ib = new Mesh(ring2, bm); ib.position.set(x, 0, z); G.add(ib);
    // the dark balustrade (a solid band of dark glass and black stone) and, inside the posts, the gallery's back wall:
    // a pale lit room by night
    const bal = new CylinderGeometry(rc + 0.02, rc + 0.02, yG - yB, 12, 1, true); bal.translate(0, (yB + yG) / 2, 0);
    const balM = new MeshStandardMaterial({ color: 0x1c1f26, roughness: 0.2, metalness: 0.3, envMap: env.day, envMapIntensity: 0.9 });
    const balMesh = new Mesh(bal, balM); balMesh.position.set(x, 0, z); G.add(balMesh);
    const inner = new CylinderGeometry(rc - 0.7, rc - 0.7, yR - yG, 12, 1, true); inner.translate(0, (yG + yR) / 2, 0);
    const inM = new MeshStandardMaterial({ color: 0x4a4436, roughness: 0.6, emissive: new Color(0xfff2d0), emissiveIntensity: 0 });
    const inMesh = new Mesh(inner, inM); inMesh.position.set(x, 0, z); G.add(inMesh);
    G.userData.balcony = inM;
    // lamp strings: from the finial down to the rim's edge, and from the rim down the shaft to the iwan roof
    const pts = [], bulbs = [];
    const line = (a, b, sag, n, every) => { let prev = null; for (let k = 0; k <= n; k++) { const t = k / n, p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * sag; if (prev) pts.push(prev.x, prev.y, prev.z, p.x, p.y, p.z); if (k % every === 1) bulbs.push(p.clone()); prev = p; } };
    for (let k = 0; k < 16; k++) {
      const t = (k + 0.25) / 16 * Math.PI * 2, cx = Math.cos(t), cz = Math.sin(t);
      line(new Vector3(x, fy + 2.4, z), new Vector3(x + cx * (rc + 0.3), yS, z + cz * (rc + 0.3)), 0.1, 26, 2);
      line(new Vector3(x + cx * (rc + 0.3), yR, z + cz * (rc + 0.3)), new Vector3(x + cx * (r0 + 0.7), 21.6, z + cz * (r0 + 0.7)), 0.05, 34, 2);
    }
    const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(pts, 3));
    const lineM = new LineBasicMaterial({ color: 0x3a3a3a, transparent: true, opacity: 0.35 });
    G.add(new LineSegments(lg, lineM));
    const bulbM = new MeshBasicMaterial({ color: 0xfff1c8, toneMapped: false, transparent: true, opacity: 0 });
    const bi = new InstancedMesh(new SphereGeometry(0.075, 6, 4), bulbM, bulbs.length);
    const d = new Object3D(); bulbs.forEach((p, i) => { d.position.copy(p); d.updateMatrix(); bi.setMatrixAt(i, d.matrix); }); G.add(bi);
    G.userData.bulbs = bulbM; G.userData.lines = lineM;
    // the lamp at the very top: a bright star by night
    const star = new Sprite(new SpriteMaterial({ map: U.glowTex, color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    star.position.set(x, fy + 3.1, z); star.scale.set(2.6, 2.6, 1); G.add(star); G.userData.star = star;
  }

  // ---------------------------------------------------------------- the other domes
  {
    // far left: the low brownish dome, glazed, with a small lantern box on top
    const bro = new MeshStandardMaterial({ color: 0x9c8e80, roughness: 0.6, metalness: 0.0, envMap: env.day, envMapIntensity: 0.4 });
    const bp = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; bp.push([Math.cos(t) * 8.2 + 0.001, 13.6 + Math.sin(t) * 8.5]); }
    const bd = new Mesh(lathe([[8.2, 11.6], ...bp], 96), bro); bd.position.set(-52, 0, -62); bd.castShadow = true; G.add(bd);
    const lan = new Mesh(box(-0.9, 0.9, 21.8, 23.0, -0.9, 0.9), new MeshStandardMaterial({ color: 0xc9c4ba, roughness: 0.8 })); lan.position.set(-52, 0, -62); G.add(lan);
    // the small white dome in front of the gold drum

    // the turquoise dome far behind (the great mosque's), mostly hidden by the gold one
    const tp = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; tp.push([Math.cos(t) * 11 + 0.001, 27 + Math.sin(t) * 13 * (1 - 0.1 * t)]); }
    const tq = new Mesh(lathe([[11, 20], ...tp], 64), new MeshStandardMaterial({ color: 0x3fa7b3, roughness: 0.35, envMap: env.day, envMapIntensity: 0.6 })); tq.position.set(-23, 0, -110); G.add(tq);
  }

  // ---------------------------------------------------------------- what shows over the right-hand arcade
  // (itto day and night photos): low cream-white roof rooms set back behind the parapet with thin railings, a couple of
  // floodlight posts, and far off to the south-west a slim minaret of the other courtyards with a lit gallery.
  const white = new MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.85, emissive: new Color(0x4a5058), emissiveIntensity: 1 });
  const rb = [box(22, 33, 12.0, 13.0, -12, -5), box(36, 52, 12.0, 12.9, -20, -8), box(11, 19, 12.0, 12.6, -10, -4.5), box(26, 44, 12.0, 14.6, -46, -30)];
  const rbm = new Mesh(mergeGeometries(rb), white); rbm.castShadow = rbm.receiveShadow = true; G.add(rbm);
  const rails = [];
  for (const [xa, xb, y, zz] of [[22, 33, 13.0, -5], [36, 52, 12.9, -8]]) {
    rails.push(box(xa, xb, y + 0.95, y + 1.0, zz - 0.02, zz + 0.02));
    for (let xx = xa; xx <= xb; xx += 1.6) rails.push(box(xx - 0.015, xx + 0.015, y, y + 1.0, zz - 0.015, zz + 0.015));
  }
  // (the thin roof railings read as scaffolding at this distance and are left out)
  void rails;
  // the far minaret: a pale shaft, a gallery, a short gold cap
  const fm2 = [];
  fm2.push(lathe([[1.3, 10], [1.2, 40], [1.7, 41.5], [1.75, 44.5], [1.0, 45.0], [0.9, 48.5], [1.0, 49.2], [0.7, 50.2], [0.25, 50.8], [0, 51.0]], 16).toNonIndexed());
  const farMin = new Mesh(mergeGeometries(fm2), new MeshStandardMaterial({ color: 0x8796ad, roughness: 0.45, emissive: new Color(0xffe2b0), emissiveIntensity: 0 }));
  farMin.position.set(78, 0, -120); G.add(farMin);
  // floodlight posts: dark posts on the roof with a head of lamps; by night they are bright points
  const poles = [], heads = [];
  const polePos = [[-33, -2.5, 14.6], [-10.5, -3, 15.2], [20, -4, 14.8]];
  for (const [px, pz, top] of polePos) { poles.push(box(px - 0.05, px + 0.05, 12.0, top, pz - 0.05, pz + 0.05)); heads.push(box(px - 0.3, px + 0.3, top, top + 0.25, pz - 0.15, pz + 0.15)); }
  G.add(new Mesh(mergeGeometries([...poles, ...heads]), new MeshStandardMaterial({ color: 0x4a4a4c, roughness: 0.5, metalness: 0.5 })));
  const sprites = [];
  for (const [px, pz, top] of [...polePos, [78, -120 + 1.8, 43]]) {
    const s = new Sprite(new SpriteMaterial({ map: U.glowTex, color: 0xfff4e0, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    s.position.set(px, top + 0.15, pz + 0.3); s.scale.set(1.3, 1.3, 1); G.add(s); sprites.push(s);
  }
  G.userData.poleGlow = sprites; G.userData.farMin = farMin.material;

  return {
    group: G, sprites,
    update(t) {
      const f = G.userData.flag, b = G.userData.flagBase, p = f.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const x0 = b[i * 3], y0 = b[i * 3 + 1], k = x0 / 2.6; p.setZ(i, Math.sin(x0 * 2.2 - t * 3.1) * 0.22 * k + Math.sin(y0 * 3 + t * 2.3) * 0.05 * k); p.setY(i, y0 - k * k * 0.25); }
      p.needsUpdate = true; f.geometry.computeVertexNormals();
    },
    setNight(k) {
      white.emissiveIntensity = 1 - k;
      G.userData.bulbs.opacity = k; G.userData.lines.opacity = 0.35 * (1 - k) + 0.15 * k;
      G.userData.balcony.emissiveIntensity = 1.6 * k; G.userData.star.material.opacity = k; G.userData.atticWin.emissiveIntensity = 0.35 * k; G.userData.lanternBox.emissiveIntensity = 1 + 1.6 * k; G.userData.lanternBox.emissive.setRGB(0.06 + 0.45 * k, 0.07 + 0.35 * k, 0.08 + 0.2 * k);
      for (const s of G.userData.poleGlow) s.material.opacity = 0.9 * k;
      G.userData.farMin.emissiveIntensity = 0.35 * k;
    },
  };
}
