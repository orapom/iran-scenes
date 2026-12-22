// The zarih: the enclosure of silver and gold round the tomb, set up in 1942 (TM p.95: 6.35 x 5.10 m, 4 m high,
// seventeen grilled windows and a door; p01: its long sides run east-west), as it stands in the photos d08, d09, d13, e23,
// e24 with its gold crown uncovered (in d11 and d12 a cloth hides the crown): a foot of dark green onyx; five windows on each
// long side and four on each short one under many-lobed arches, filled with a grille of turned silver, green light behind;
// between them stout fluted silver half-columns with gilded capitals and bases; at each corner a round gold column
// wound with vines between two silver ones; chased silver spandrels with small gold ovals, a strip of pale enamel; then the
// gold crown (e23): a flat band, a hollow vine frieze, a second band with a row of sunflowers, great swelling gadroons, a row
// of leaves, a last band, a pierced edge and lidded knops. Its two lower bands are dark, with the lettering of d11 on the south
// side; the last one carries scrolls. The door, with its four small panes, is the end bay of the west side.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, InstancedMesh, LOD, OctahedronGeometry, Object3D, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, CylinderGeometry, CanvasTexture, SRGBColorSpace, Color, LatheGeometry, Vector2, Vector3, BoxGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ZARIH } from './plan.js';
import { shared, polish } from './context.js';
import { faceGeometry, boxGeometry, meshesOf, ribbon } from './arcade.js';
import { rectPts, archPts } from '../../lib/shrine/arch.js';
import { islimi } from '../../lib/shrine/ornament.js';
import { basis } from './riwaq.js';
import { relief } from './gold-relief.js';
import { script } from '../../lib/shrine/naskh.js';

export const meta = {
  id: 'imam-ali-shrine/zarih', name: { fa: 'ضریح', en: 'The zarih' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 7.36, d: 6.15, h: 4.1 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-zarih', 'reference photos d08, d09, d11, d13, e23, e24 (SOURCES.md)'],
  budget: { tris: 170000 },
};

// chased metal: vine scrolls, leaves and bosses beaten up from the sheet: a height field as normal map, dark in the hollows
const greys = (px, o) => { const c = islimi(px, { ground: '#161616', line: '#cfcfcf', line2: '#6a6a6a', cols: ['#ffffff', '#b8b8b8', '#ffffff'], heart: '#3a3a3a', weight: 1.7, ...o }), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return (u, v) => d[(Math.min(c.height - 1, Math.floor((1 - v) * c.height)) * c.width + Math.min(c.width - 1, Math.floor(u * c.width))) * 4] / 255; };
const metal = (S, tex, color, o = {}) => { const m = new MeshStandardMaterial({ color, map: tex.map, normalMap: tex.normalMap, metalness: 1, roughness: o.rough ?? 0.24, envMap: S.env.room, envMapIntensity: o.env ?? 1.8, emissive: color, emissiveMap: tex.map, emissiveIntensity: o.glow ?? 0.1 }); m.normalScale.set(o.deep ?? 1.3, o.deep ?? 1.3); return polish(m, { silver: !!o.silver, deep: o.silver ? 1.15 : 1.3, gain: o.gain ?? 1.15 }); };
const painted = (S, w, h, draw, rx = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 8; t.repeat.set(rx, 1); return new MeshStandardMaterial({ map: t, roughness: 0.25, envMap: S.env.room, envMapIntensity: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.4 }); };

// a many-lobed pointed arch (nine lobes, d08, e24), from the springing up to its point: outline of an opening `w` wide
function cusped(w, y0, spring, apex) {
  const hw = w / 2, P = [[-hw, y0], [-hw, spring]], L = 9, n = L * 6, base = archPts(-hw + 0.012, hw - 0.012, y0, spring, apex, 40).slice(1, -1), len = [0]; for (let i = 1; i < base.length; i++) len.push(len[i - 1] + Math.hypot(base[i][0] - base[i - 1][0], base[i][1] - base[i - 1][1]));
  const T = len[len.length - 1], at = (d) => { let i = 1; while (i < len.length - 1 && len[i] < d) i++; const f = (d - len[i - 1]) / (len[i] - len[i - 1] || 1), a = base[i - 1], b = base[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  for (let i = 1; i < n; i++) { const t = i / n, [x, y, nx, ny] = at(t * T), lob = 0.042 * Math.sqrt(Math.abs(Math.sin(t * Math.PI * L))) - 0.03, up = Math.max(0, 1 - Math.abs(t - 0.5) * 30) * 0.035; P.push([Math.max(-hw, Math.min(hw, x + nx * lob)), Math.max(spring, y + ny * lob + up)]); }
  P.push([hw, spring], [hw, y0]); return P;
}
// a moulding of profile [[out, y], ...] run round the box, mitred at the corners; uv along / up the profile
function run(prof, hx, hz, len = 1) {
  const P = [], U = []; let v = 0;
  for (let i = 0; i < prof.length - 1; i++) {
    const [o0, y0] = prof[i], [o1, y1] = prof[i + 1], dv = Math.hypot(o1 - o0, y1 - y0);
    for (const [a, b] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) {
      const p = ([sx, sz], o, y) => [sx * (hx + o), y, sz * (hz + o)], L = a[0] === b[0] ? hz * 2 : hx * 2, q = [[p(a, o0, y0), 0, v], [p(b, o0, y0), L, v], [p(b, o1, y1), L, v + dv], [p(a, o1, y1), 0, v + dv]];
      for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k][0]); U.push(q[k][1] / len, q[k][2] / len); }
    }
    v += dv;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}

// the grapevine of the hollow moulding (e23): a waving stem, a bunch of grapes in each bend, broad five-pointed leaves between
function grapes(S) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  const ball = (x, y, r) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.7, '#a8a8a8'); q.addColorStop(1, '#404040'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const leaf = (x, y, r, t) => { g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = '#b4b4b4'; g.strokeStyle = '#4a4a4a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832, q = r * (0.62 + 0.38 * Math.pow(Math.abs(Math.cos(a * 2.5)), 1.4)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * 1.2566) * r * 0.85, Math.sin(i * 1.2566) * r * 0.85); g.stroke(); } g.restore(); };
  for (const [w, col] of [[15, '#606060'], [8, '#f0f0f0']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let x = -10; x <= W + 10; x += 6) g.lineTo(x, H / 2 + Math.sin(x / W * 4 * Math.PI) * 62); g.stroke(); }
  for (let i = -1; i < 5; i++) { const x = (i + 0.5) * W / 4, up = i % 2 ? 1 : -1, y = H / 2 - up * 26; for (let r = 0; r < 5; r++) for (let k = 0; k < 5 - r; k++) ball(x + (k - (4 - r) / 2) * 17, y + up * (r * 15 - 6) + 20 * -up, 10.5); leaf(x + W / 8, H / 2 + (i % 2 ? -1 : 1) * 4 + 62 * up * 0.9, 40, i); leaf(x - 44, H / 2 - up * 88, 26, i * 2); }
  const d = g.getImageData(0, 0, W, H).data; return relief(S, W, H, (u, v) => d[(Math.min(H - 1, Math.floor((1 - v) * H)) * W + Math.min(W - 1, Math.floor(u * W))) * 4] / 255, 2.6, 0.5);
}
const LINES = ['إنما يريد الله ليذهب عنكم الرجس أهل البيت ويطهركم تطهيرا', 'إني جاعلك للناس إماما قال ومن ذريتي قال لا ينال عهدي الظالمين'];
function lettering(S) {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#17150f'; g.fillRect(0, 0, 4096, 192); g.wordSpacing = '10px';
  LINES.forEach((t, i) => { const y = i ? 0 : 96, w = i ? 2900 : 3000; g.strokeStyle = '#e2b95a'; g.lineWidth = 3; g.beginPath(); for (const [x, q] of [[90, 48], [130, 8], [3966, 8], [4006, 48], [3966, 88], [130, 88]]) g.lineTo(x, y + q); g.closePath(); g.stroke(); script(g, t, 2048 - w / 2, y + 14, w, 68, { fill: '#f0c96a', stretch: 2.6 }); });
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 16; return new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.4, envMap: S.env.room, envMapIntensity: 0.4 });
}

export function build(ctx) {
  const { M, S, I } = shared(ctx), root = new Group(); root.name = 'zarih';
  const hx = ZARIH.x / 2 - 0.12, hz = ZARIH.z / 2 - 0.12, Y0 = 0.28, FOOT = 0.46, TOP = 2.42;
  const vines = relief(S, 256, 256, greys(256), 3.0, 0.5), band = relief(S, 256, 128, greys(256, { weight: 1.2 }), 2.4, 0.5), rope = relief(S, 128, 128, (u, v) => { const a = ((u + v) % 1 + 1) % 1, d = Math.hypot(((u * 2) % 1) - 0.5, ((v * 2) % 1) - 0.5); return Math.max(Math.pow(Math.sin(a * Math.PI), 0.7) * 0.6, 1 - d * 2.6); }, 3, 0.5);
  const chasedS = metal(S, vines, '#eceef2', { env: 2.6, glow: 0.05, silver: true, gain: 1.1 }), chasedG = metal(S, vines, '#f2cb62', { env: 1.8 }), bandG = metal(S, band, '#f3ce68', { env: 1.8, rough: 0.2 }), vineG = metal(S, rope, '#f2cb62', { env: 1.8 });
  // pale enamel: white ground, roundels and long cartouches edged in cobalt, blue scrolls in them (d08), 0.9 m a repeat
  const enamel = painted(S, 512, 96, (g) => { g.fillStyle = '#e8ebef'; g.fillRect(0, 0, 512, 96); const sc = g.createPattern(islimi(40, { ground: '#e9ebf1', line: '#24409c', line2: '#9fb0da', cols: ['#24409c', '#5f78c4', '#24409c'], heart: '#e9ebf1', weight: 0.9 }), 'repeat'); g.strokeStyle = '#33479a'; g.lineWidth = 4; for (const [x, rx] of [[48, 34], [256, 150], [464, 34]]) { g.beginPath(); if (rx < 40) g.arc(x, 48, 34, 0, 7); else { g.moveTo(x - rx, 48); g.lineTo(x - rx + 26, 14); g.lineTo(x + rx - 26, 14); g.lineTo(x + rx, 48); g.lineTo(x + rx - 26, 82); g.lineTo(x - rx + 26, 82); g.closePath(); } g.fillStyle = sc; g.fill(); g.stroke(); } });
  const acc = { foot: [], panel: [], back: [], trim: [], gold: [], enamel: [], bar: [], script: [], dark: [], grape: [], fillet: [], cavetto: [], plate2: [], plate: [], hbar: [] };
  // the onyx foot, one low rounded moulding (d08, d11); on p02 it measures 7.36 x 6.15 m, a hand's breadth more than here
  acc.foot.push(run([[0.32, 0], [0.345, 0.045], [0.35, 0.1], [0.325, 0.155], [0.27, 0.195], [0.2, 0.215], [0.165, 0.235], [0.14, 0.262], [0.1, Y0], [-0.4, Y0]], hx, hz, 1));
  acc.panel.push(run([[0.12, Y0], [0.12, Y0 + 0.1], [0.05, FOOT - 0.02], [0, FOOT]], hx, hz, 0.2));
  const knobs = [], knobEnds = [], cols = [], caps = [], bosses = [], palms = [], gads = [], leaves = [], o = new Object3D();
  const side = (n, hw, t, nn, at) => {
    const m = basis(t, nn, at), bw = hw - 0.07, w = bw * 2 / n;   // the bays stand clear of the corner's three columns
    for (let i = 0; i < n; i++) {
      const cx = -bw + (i + 0.5) * w, ow = w - 0.21, eL = i ? 0 : 0.07, eR = i < n - 1 ? 0 : 0.07, A = cusped(ow, FOOT + 0.06, 1.6, 2.2).map(([x, y]) => [x + cx, y]);
      const isDoor = nn[0] === -1 && i === n - 1;
      acc.panel.push(faceGeometry(rectPts(cx - w / 2 - eL, cx + w / 2 + eR, FOOT, TOP), [A], 0, (x, y) => [x / 0.23, y / 0.23]).applyMatrix4(m));
      // the arch's three mouldings, one behind the other (d13)
      for (const [k, r, z] of [[1, 0.013, 0.012], [1.065, 0.014, 0.03], [1.135, 0.012, 0.022]]) acc.trim.push(new TubeGeometry(new CatmullRomCurve3(A.filter(([, y]) => y > 1.55).map(([x, y]) => new Vector3(cx + (x - cx) * k, y > 1.6 ? 1.6 + (y - 1.6) * (1 + (k - 1) * 0.75) : y, z)), false, 'catmullrom', 0.01), 54, r, 3, false).toNonIndexed().applyMatrix4(m));
      // the green light behind, brighter above
      for (const [b0, b1] of [[FOOT, 0.95], [0.95, 1.25], [1.25, 1.55], [1.55, TOP]]) acc.back.push(faceGeometry(rectPts(cx - w / 2, cx + w / 2, b0, b1), [], -0.2).applyMatrix4(m));
      // the grille: turned knobs on a lattice of bars
      const step = 0.0655, inside = (x, y) => { let hit = false; for (let a = 0, b = A.length - 1; a < A.length; b = a++) { const [xa, ya] = A[a], [xb, yb] = A[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) hit = !hit; } return hit; };
      const nx = Math.floor(ow / step);
      for (let a = 0; a <= nx; a++) { const x = cx - ow / 2 + (ow - nx * step) / 2 + a * step; let y1 = FOOT; for (let b = 0; b < 29; b++) { const y = FOOT + 0.08 + b * step * 0.94; if (inside(x, y)) { o.position.set(x, y, -0.03); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); knobs.push(o.matrix.clone().premultiply(m)); y1 = y; } } acc.bar.push(boxGeometry(x - 0.0035, x + 0.0035, FOOT, y1 + 0.02, -0.036, -0.024).applyMatrix4(m)); }
      for (let b = 0; b < 29; b++) { const y = FOOT + 0.08 + b * step * 0.94; let l = 0; while (l < ow / 2 && inside(cx + l, y)) l += 0.02; if (l > 0.03) acc.hbar.push(boxGeometry(cx - l, cx + l, y - 0.0085, y + 0.0085, -0.036, -0.012).applyMatrix4(m)); }
      if (isDoor) { acc.trim.push(boxGeometry(cx - 0.03, cx + 0.03, FOOT, 1.65, -0.02, 0.03).applyMatrix4(m), boxGeometry(cx - ow / 2, cx + ow / 2, 1.6, 1.67, -0.02, 0.03).applyMatrix4(m), boxGeometry(cx - ow / 2, cx + ow / 2, 1.0, 1.06, -0.02, 0.03).applyMatrix4(m)); }
      for (const s of [-1, 1]) { o.position.set(cx + s * (w / 2 - 0.2), 2.24, 0.012); o.updateMatrix(); bosses.push(o.matrix.clone().premultiply(m)); }
    }
    // the recess closed at its two ends and its sill
    acc.back.push(boxGeometry(-bw - 0.01, -bw + 0.01, FOOT, TOP, -0.2, -0.004).applyMatrix4(m), boxGeometry(bw - 0.01, bw + 0.01, FOOT, TOP, -0.2, -0.004).applyMatrix4(m), boxGeometry(-bw, bw, FOOT - 0.02, FOOT + 0.01, -0.2, -0.004).applyMatrix4(m));
    knobEnds.push([knobs.length, nn, nn[0] ? hx : hz]);
    // the half-columns between the bays, one to each; over each capital a flat upright panel (d08)
    for (let i = 1; i < n; i++) { o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.position.set(-bw + i * w, 0, 0.03); o.updateMatrix(); cols.push(o.matrix.clone().premultiply(m)); acc.plate.push(boxGeometry(-bw + i * w - 0.08, -bw + i * w + 0.08, 1.66, TOP, 0, 0.055).applyMatrix4(m)); }
    // the columns either side of the corner; the gold one stands on the corner itself (below)
    for (const e of [-1, 1]) { o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.position.set(e * (hw - 0.1), 0, 0.03); o.updateMatrix(); cols.push(o.matrix.clone().premultiply(m)); acc.plate.push(boxGeometry(e * (hw - 0.1) - 0.075, e * (hw - 0.1) + 0.075, 1.66, TOP, 0, 0.055).applyMatrix4(m)); }
    // the crown's rows (e23), each spaced to end evenly at the corners: sunflowers, gadroons, leaves, pierced loops, knops
    const row = (half, gap, f) => { const c = Math.max(2, Math.round(half * 2 / gap)), q = half * 2 / c; for (let i = 0; i < c; i++) f(-half + (i + 0.5) * q, q); };
    row(hw + 0.16, 0.215, (x) => { o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.position.set(x, 3.13, 0.185); o.updateMatrix(); caps.push(o.matrix.clone().premultiply(m)); });
    row(hw + 0.07, 0.36, (x, q) => { o.position.set(x, 3.375, -0.01); o.rotation.set(-0.35, 0, 0); o.scale.set(q / 0.36, 1, 1); o.updateMatrix(); gads.push(o.matrix.clone().premultiply(m)); });
    row(hw - 0.08, 0.15, (x, q) => { o.position.set(x, 3.585, -0.12); o.rotation.set(0.3, 0, 0.22); o.scale.set(q / 0.15, 1, 1); o.updateMatrix(); leaves.push(o.matrix.clone().premultiply(m)); });
    row(hw - 0.14, 0.075, (x, q) => acc.fillet.push(ribbon([[x - q / 2, 3.795], [x - q * 0.45, 3.83], [x, 3.87], [x + q * 0.45, 3.83], [x + q / 2, 3.795]], 0.012, -0.135).applyMatrix4(m)));
    row(hw - 0.15, 0.3, (x) => { o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.position.set(x, 3.8, -0.17); o.updateMatrix(); palms.push(o.matrix.clone().premultiply(m)); });
  };
  side(5, hx, [1, 0], [0, 1], [0, hz]); side(5, hx, [-1, 0], [0, -1], [0, -hz]); side(4, hz, [0, -1], [1, 0], [hx, 0]); side(4, hz, [0, 1], [-1, 0], [-hx, 0]);
  acc.enamel.push(run([[0.02, TOP], [0.03, TOP + 0.02], [0.03, TOP + 0.15], [0.02, TOP + 0.17]], hx, hz, 1)); { const uv = acc.enamel[0].attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.86, (uv.getY(i) - 0.02) / 0.14); }
  // the crown (d08, d13, e23), nearly upright: it leans out 0.2 m at the sunflowers and draws in again above them
  const prof = (key, pts, len) => acc[key].push(run(pts, hx, hz, len)), fil = (o, y, t = 0.022) => acc.fillet.push(run([[o - 0.03, y], [o + t, y + 0.004], [o + t, y + 0.022], [o - 0.03, y + 0.028]], hx, hz, 1));
  prof('plate2', [[-0.06, TOP - 0.004], [0.03, TOP - 0.004]], 0.3); prof('plate2', [[-0.06, 2.588], [0.06, 2.588]], 0.3);   // soffits: no slit between the silver, the enamel and the crown
  prof('dark', [[0.05, 2.62], [0.055, 2.76]], 0.3); fil(0.06, 2.595); fil(0.06, 2.76);
  prof('grape', [[0.06, 2.785], [0.07, 2.83], [0.1, 2.88], [0.145, 2.92], [0.18, 2.94]], 1); fil(0.18, 2.935, 0.026);
  prof('dark', [[0.03, 2.585], [0.03, 3.1]], 0.3);   // behind the mouldings, so no slit shows the room
  prof('dark', [[0.205, 2.968], [0.2, 3.05]], 0.3);
  // the two dark bands with their lettering (d11, the south side; there they are sewn on the cover that hides the crown): below 2:124,
  // above it 33:33. The other sides' are on no photo and stay plain (NOTES.md#inscriptions)
  for (const [y0, y1, o, r] of [[2.625, 2.755, 0.058, 1], [2.972, 3.046, 0.208, 0]]) acc.script.push(faceGeometry(rectPts(-hx, hx, y0, y1), [], hz + o, (x, y) => [x / hx / 2 + 0.5, (r + (y - y0) / (y1 - y0)) / 2])); fil(0.185, 3.045, 0.03); prof('cavetto', [[0.17, 3.07], [0.12, 3.2], [0.1, 3.24]], 0.2);
  prof('cavetto', [[0.08, 3.24], [0.06, 3.38], [-0.05, 3.5], [-0.07, 3.51]], 0.2); fil(-0.06, 3.51, 0.03); prof('cavetto', [[-0.09, 3.53], [-0.13, 3.63]], 0.2); fil(-0.13, 3.64, 0.03);
  prof('plate2', [[-0.12, 3.665], [-0.12, 3.77]], 0.3); fil(-0.12, 3.775, 0.028); prof('plate2', [[-0.1, 3.8], [-0.95, 3.82]], 0.3);
  acc.gold.push(boxGeometry(-hx + 0.8, hx - 0.8, 3.8, 3.84, -hz + 0.8, hz - 0.8));
  for (const g of acc.grape) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.42, uv.getY(i) / 0.205); }
  const green = new MeshBasicMaterial({ color: '#17a35c', toneMapped: false });
  const barM = new MeshStandardMaterial({ color: '#77797a', metalness: 1, roughness: 0.3, envMap: S.env.room, envMapIntensity: 0.9 });   // the lattice behind the knobs, in their shade
  const railM = new MeshStandardMaterial({ color: '#ecebe6', metalness: 1, roughness: 0.22, envMap: S.env.room, envMapIntensity: 1.6 });   // the level rails, silver like the knobs they join (d13)
  const knobM = new MeshStandardMaterial({ color: '#dcdedf', metalness: 1, roughness: 0.18, envMap: S.env.room, envMapIntensity: 1.6, vertexColors: true }); polish(knobM, { silver: true, deep: 1.5 }); polish(railM, { silver: true, deep: 1.4 });
  for (const g of acc.plate) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.14, uv.getY(i) / 0.23); }
  const out = meshesOf(acc, { foot: I.onyxL, panel: chasedS, plate: chasedS, back: green, trim: M.silverIn, gold: bandG, plate2: bandG, dark: new MeshStandardMaterial({ color: '#1f1c14', metalness: 0.6, roughness: 0.35, envMap: S.env.room, envMapIntensity: 0.7 }), script: lettering(S), grape: metal(S, grapes(S), '#f2cb62', { env: 1.8 }), cavetto: chasedG, fillet: M.goldIn, enamel, bar: barM, hbar: railM }, { shadow: [], noCollide: [], name: 'zarih' });
  root.add(...Object.values(out));
  { // the light behind the grille: bright green in the upper half, dark below (d11, e24)
    const p = out.back.geometry.attributes.position, c = new Float32Array(p.count * 3), a = new Color('#020b06'), b = new Color('#06c454'), q = new Color();
    for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, Math.min(1, Math.max(0, (p.getY(i) - 0.9) / 0.65))); c.set([q.r, q.g, q.b], i * 3); } out.back.geometry.setAttribute('color', new Float32BufferAttribute(c, 3)); green.vertexColors = true; green.color.set('#ffffff');
  }
  const inst = (geo, mat, list) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); m.userData.noCollide = true; m.frustumCulled = false; root.add(m); return m; };
  // the knobs side by side, only the sides that face the eye (the light behind hides the others): round ones near, eight-faced from 3 m
  { // near: the half of a turned spindle that faces the eye, from one crossbar to the next, a round knob between two collars (d13)
    const near = new LatheGeometry([[0.008, -0.031], [0.013, -0.024], [0.01, -0.019], [0.0185, -0.01], [0.0185, 0.01], [0.01, 0.019], [0.013, 0.024], [0.008, 0.031]].map(([r, y]) => new Vector2(r, y)), 4, -Math.PI / 2, Math.PI), far = new OctahedronGeometry(0.0225).scale(1.0, 1.15, 1.1); far.setAttribute('normal', far.attributes.position.clone()); far.normalizeNormals();
    // each turns dark where it curves away into the grille
    for (const g of [near, far]) { const n = g.attributes.normal, c = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) c.fill(0.22 + 0.78 * Math.max(0, Math.min(1, n.getZ(i) * 0.85 + n.getY(i) * 0.35)), i * 3, i * 3 + 3); g.setAttribute('color', new Float32BufferAttribute(c, 3)); }
    const l = new LOD(), eye = new Vector3(), S4 = []; let i0 = 0;
    for (const [i1, ax, at] of knobEnds) { const list = knobs.slice(i0, i1), two = [near, far].map((g) => { const m = inst(g, knobM, list); l.add(m); return m; }); S4.push([two, ax, at]); i0 = i1; }
    l.update = (cam) => { l.worldToLocal(eye.setFromMatrixPosition(cam.matrixWorld)); const dx = Math.max(0, Math.abs(eye.x) - hx), dz = Math.max(0, Math.abs(eye.z) - hz), n = Math.hypot(dx, dz) < 3; for (const [[a, b], [nx, nz], at] of S4) { const on = eye.x * nx + eye.z * nz > at - 0.1; a.visible = on && n; b.visible = on && !n; } };
    root.add(l); }
  const post = polish(new MeshStandardMaterial({ color: '#dddcd7', metalness: 1, roughness: 0.16, envMap: S.env.room, envMapIntensity: 1.7 }), { silver: true, deep: 2.0, gain: 0.85 });   // silver a shade deeper than the grille (d08, d11)
  const L = (p, seg) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), seg), flute = (g, n, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), f = 1 - k * Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * n / 2)), 4); p.setX(i, x * f); p.setZ(i, z * f); } g.computeVertexNormals(); return g; };
  inst(flute(L([[0.074, 0.62], [0.071, 1.1], [0.067, 1.46]], 48), 12, 0.22), post, cols);
  inst(L([[0.095, 0.46], [0.095, 0.5], [0.082, 0.515], [0.09, 0.54], [0.074, 0.57], [0.086, 0.6], [0.074, 0.62]], 16), M.goldIn, cols);
  inst(flute(L([[0.07, 1.45], [0.084, 1.458], [0.084, 1.47], [0.068, 1.48], [0.071, 1.51], [0.092, 1.555], [0.074, 1.562], [0.08, 1.59], [0.106, 1.64], [0.088, 1.648], [0.1, 1.652], [0.1, 1.665]], 40), 8, 0.2), M.goldIn, cols);
  { const at = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { o.position.set(sx * (hx + 0.01), 0, sz * (hz + 0.01)); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); at.push(o.matrix.clone()); }   // the gold corner columns, wound with vines
    const g = L([[0.05, 0.5], [0.05, TOP - 0.05]], 20), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.5, uv.getY(i) * 9); inst(g, chasedG, at); inst(L([[0.09, FOOT], [0.09, 0.5], [0.055, 0.54], [0.07, 0.56], [0.05, 0.58], [0.05, TOP - 0.1], [0.075, TOP - 0.06], [0.075, TOP]], 16).scale(0.98, 1, 0.98), M.goldIn, at); }
  inst(new SphereGeometry(0.03, 10, 6).scale(0.8, 1.15, 0.45), M.goldIn, bosses);
  { const g = new SphereGeometry(0.17, 12, 8, 0, Math.PI, 0.25, Math.PI - 0.5).scale(1, 0.72, 0.72), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.2, uv.getY(i)); inst(g, chasedG, gads); inst(new TorusGeometry(0.128, 0.024, 6, 12, Math.PI).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2).translate(0.18, 0, 0), M.goldIn, gads); { const l = new SphereGeometry(0.075, 8, 8, 0, Math.PI).scale(1, 1, 0.5), p = l.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.075; p.setX(i, p.getX(i) * (y > 0 ? 1 : 1 - 0.75 * y * y)); p.setZ(i, p.getZ(i) * (1 - 0.35 * Math.exp(-((p.getX(i) / 0.02) ** 2)))); } l.computeVertexNormals(); inst(l, M.goldIn, leaves); }   /* broad leaves with a hollow midrib */ }
  { // flat flowers 0.17 m across: two rings of petals, each petal a ridge, round a low seeded heart
    const petal = (n, r0, r1, z, w) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, q = (b, r, h) => [Math.cos(a + b) * r, Math.sin(a + b) * r, h], A = q(0, r0, z + 0.012), B = q(-w, (r0 + r1) * 0.55, z), C = q(0, r1, z + 0.004), D = q(w, (r0 + r1) * 0.55, z), M2 = q(0, (r0 + r1) * 0.55, z + 0.016); for (const t of [[A, B, M2], [B, C, M2], [C, D, M2], [D, A, M2]]) for (const p of t) P.push(...p); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
    const heart = new SphereGeometry(0.036, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed().rotateX(Math.PI / 2).scale(1, 1, 0.45).translate(0, 0, 0.03), disc = new CylinderGeometry(0.088, 0.092, 0.012, 16).toNonIndexed().rotateX(Math.PI / 2).translate(0, 0, 0.004);
    inst(mergeGeometries([disc, petal(12, 0.034, 0.093, 0.01, 0.23), petal(8, 0.024, 0.062, 0.022, 0.3), heart]), M.goldIn, caps); }   // sunflower rosettes (e23)
  // the knops: fluted urns with a lid and a small ball (e23), and between them on the edge a fan of five leaves
  { const u = L([[0.036, 0], [0.036, 0.015], [0.022, 0.03], [0.026, 0.05], [0.05, 0.13], [0.056, 0.145]], 14); flute(u, 7, 0.22); inst(mergeGeometries([u.toNonIndexed(), L([[0.06, 0.143], [0.062, 0.158], [0.05, 0.17], [0.03, 0.19], [0.018, 0.2], [0.026, 0.216], [0.012, 0.24], [0.001, 0.256]], 7).toNonIndexed()]), M.goldIn, palms);
    const F = []; for (let i = -2; i <= 2; i++) { const a = i * 0.52, l = 0.085 - Math.abs(i) * 0.012, q = [[0, 0], [-0.017, l * 0.55], [0, l], [0.017, l * 0.55]].map(([x, y]) => [x * Math.cos(a) + y * Math.sin(a) + 0.1, y * Math.cos(a) - x * Math.sin(a)]); F.push(faceGeometry(q.reverse(), [], 0.03)); } inst(mergeGeometries(F), M.goldIn, palms); }
  const corners = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { o.position.set(sx * (hx + 0.13), 3.2, sz * (hz + 0.13)); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); corners.push(o.matrix.clone()); }
  inst(new LatheGeometry([[0.08, 0], [0.04, 0.08], [0.11, 0.18], [0.12, 0.24], [0.05, 0.34], [0.03, 0.45], [0.001, 0.52]].map(([r, y]) => new Vector2(r, y)), 12), M.goldIn, corners);
  // the box within, under its cover, hardly seen through the grille
  const box = new Mesh(new BoxGeometry(3.6, 1.5, 2.4).translate(0, 1.0, 0), new MeshStandardMaterial({ color: '#0f2f20', roughness: 0.9 })); root.add(box);
  void Mesh;
  return root;
}
