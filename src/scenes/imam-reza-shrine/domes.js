// Shared by what rises behind the arcade (dome.js, lantern.js, minaret.js, far-domes.js, roof-rooms.js, floodlights.js):
// their positions, the lathe with UVs in metres, the drum and band painting and the tiled band material. The things
// themselves, placed from the photos taken across the courtyard (the camera's view):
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

export const DOME = { x: -14, z: -30.5, r: 8.3, top: 34.15 };   // over the tomb (satellite); the scene file scales it to the published 31.2 m
export const MINARET = { x: 0, z: -15, top: 44.9 };              // on the iwan's axis, behind it (satellite)

// lathe with UVs in metres (u round the circumference, v along the profile), so a plate texture keeps its size
export function lathe(pts, seg = 96, metresU = GOLD_M, metresV = GOLD_M) {
  const g = new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);
  let L = 0; const acc = [0]; for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
  const rMax = Math.max(...pts.map((p) => p[0]));
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const j = Math.round(uv.getY(i) * (pts.length - 1)); uv.setXY(i, uv.getX(i) * 2 * Math.PI * rMax / metresU, acc[j] / metresV); }
  return g;
}
export const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.wrapS = RepeatWrapping; return t; };

// the drum's and the inscription band's paint (a tint for the gold: white = gold, dark blue = tile), round the drum
export function paintDrum(circ, h, kind, o = {}) {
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
    fill(rectPts(0, circ, 0, h), o.ground || '#646a72', 0.14, 0.35, 0.5);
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
    // the rest of the band: its text is not published, so it is left a plain lapis band between thin gilded rules
    // (never invented or imitation writing)
    if (!o.text) { for (const y of [h * 0.2, h * 0.78]) { fill(rectPts(0, circ, y, y + 0.035), gold, 0, 0.2, 0.7); mg.fillStyle = '#fff'; mg.fillRect(0, p.Y(y + 0.035), m.width, 0.035 * p.PY); } }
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
  // four big gilded cartouches just under the girdle (c2: ~0.6 D wide, ~3 m tall with the gabled crown): a raised
  // gilded border (bright lip, a dark shadow line under it), a recessed field of slightly darker, browner gold, a thin
  // inner fillet. Their text (the repair record) is not published, so the field carries no writing.
  const n = 4, w = circ / n;
  for (let k = 0; k < n; k++) for (const wrap of [0, -circ, circ]) {
    const cx = (((o.front ?? 0) + k * w) % circ) + wrap, cy = h - 1.75, hw = w * 0.4, hh = 0.95;
    const cart = (g, e) => { g.beginPath(); g.moveTo(p.X(cx - hw - e), p.Y(cy)); g.lineTo(p.X(cx - hw + hh * 0.9), p.Y(cy + hh + e)); g.lineTo(p.X(cx - hw * 0.2), p.Y(cy + hh + e)); g.quadraticCurveTo(p.X(cx - hw * 0.08), p.Y(cy + hh * 1.2 + e), p.X(cx), p.Y(cy + hh * 1.75 + e)); g.quadraticCurveTo(p.X(cx + hw * 0.08), p.Y(cy + hh * 1.2 + e), p.X(cx + hw * 0.2), p.Y(cy + hh + e)); g.lineTo(p.X(cx + hw - hh * 0.9), p.Y(cy + hh + e)); g.lineTo(p.X(cx + hw + e), p.Y(cy)); g.lineTo(p.X(cx + hw - hh * 0.9), p.Y(cy - hh - e)); g.lineTo(p.X(cx - hw + hh * 0.9), p.Y(cy - hh - e)); g.closePath(); };
    // the shadow the raised border casts (light from above): a soft dark rim just under/outside it
    p.a.save(); p.a.translate(0, 0.06 * p.PY); cart(p.a, 0.2); p.a.fillStyle = 'rgba(70,45,15,0.55)'; p.a.fill(); p.a.restore();
    cart(p.a, 0.2); p.a.fillStyle = '#f3d48c'; p.a.fill();
    cart(p.a, 0.02); p.a.fillStyle = '#b8873f'; p.a.fill();
    cart(p.a, -0.04); p.a.fillStyle = '#d2a456'; p.a.fill();
    p.a.save(); cart(p.a, -0.04); p.a.clip(); p.mottle({ xa: cx - hw, xb: cx + hw, ya: cy - hh, yb: cy + hh * 1.8 }, 2.5); p.a.restore();
    for (const g of [p.a]) { g.save(); g.translate(p.X(cx), p.Y(cy)); g.scale(0.9, 0.74); g.translate(-p.X(cx), -p.Y(cy)); cart(g, 0); g.restore(); g.strokeStyle = '#f0cf86'; g.lineWidth = 0.06 * p.M; g.stroke(); }
    p.a.save(); cart(p.a, 0.2); p.a.strokeStyle = 'rgba(255,240,200,0.9)'; p.a.lineWidth = 0.05 * p.M; p.a.stroke(); p.a.restore();
  }
  for (const y of [0.25, h - 0.5]) fill(rectPts(0, circ, y, y + 0.12), '#f4d488', 0, 0.3, 0.7);
  p.metal = m;
  return p;
}

// a tiled band with gilded writing: gold where the metal sheet is white, glazed lapis elsewhere
export function bandMaterial(U, bp, env, key, floodY, flood = 1.1) {
  const m = goldMaterial(U, { map: tex(bp.ca, true), normalMap: null }, env, { key, data: tex(bp.cd, false), rough: 0.24, flood, floodY, color: 0xffffff, upMin: 0.8 });
  m.normalMap = null; m.metalnessMap = tex(bp.metal, false);
  return m;
}
