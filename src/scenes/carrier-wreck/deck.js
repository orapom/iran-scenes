// The flight deck's paint, drawn at start-up on a canvas (337 x 78 m on 4096 x 1024 px, ~12 px a metre): the dark grey
// non-skid laid in panels of slightly different wear, rubber and soot along the landing area, oil and fuel stains,
// the white lines of the angled landing area and its red-and-white foul line, the arresting wires, the four catapult
// tracks with their blast deflectors, the yellow taxi and parking lines, the outlines of the three lifts. No numbers,
// names or emblems: the real ship's deck number is left off.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, ClampToEdgeWrapping } from 'three';
import { rng } from '../../tex.js';
import { L, OUTLINE, PORT_LIFT, STBD_LIFTS, outlineZ } from './hull.js';

export const ANGLE = 9 * Math.PI / 180;
export const AXIS = { x: 0, z: -7 };   // where the angled deck's centre line meets the stern
export function onAxis(s, off) {      // a point s metres up the angled deck, off metres to its starboard
  const c = Math.cos(ANGLE), sn = Math.sin(ANGLE);
  return [AXIS.x + s * c + off * sn, AXIS.z - s * sn + off * c];
}
export const CATS = [
  { a: [334, 8.0], b: [244, 6.0] }, { a: [334, -8.0], b: [240, -6.5] },   // the bow catapults, ending at the square front edge
  { a: onAxis(196, 3.5), b: onAxis(108, 3.5) }, { a: onAxis(190, -9.0), b: onAxis(100, -9.0) },   // the waist catapults
];
export const WIRES = [56, 68, 80];

export function deckTexture(W = 4096, H = 1024) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const X = (x) => x / L * W, Z = (z) => (1 - (z + 46.5) / 78) * H, M = W / L;   // metres -> px
  const r = rng(4242);
  g.fillStyle = '#5f6265'; g.fillRect(0, 0, W, H);
  // panels of non-skid, each laid at a different time: a patchwork of greys (as photos from above show)
  for (let x = 0; x < L; x += 6 + r() * 4) for (let z = -47; z < 32; z += 3 + r() * 3) {
    const v = 86 + Math.round((r() - 0.5) * 18), w = (6 + r() * 6) * M, h = (3 + r() * 4) * M;
    g.fillStyle = `rgba(${v},${v + 2},${v + 5},${0.25 + r() * 0.3})`; g.fillRect(X(x), Z(z), w, h);
  }
  // fine grain of the non-skid
  const gr = document.createElement('canvas'); gr.width = gr.height = 256; const gg = gr.getContext('2d');
  const id = gg.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 60 + r() * 70; id.data.set([v, v, v + 3, 40], i * 4); }
  gg.putImageData(id, 0, 0); g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(0, 0, W, H);
  // stains: oil and hydraulic fluid, fuel, where aircraft stand; and broad soft wear
  const blob = (x, z, rad, col) => { const gd = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), rad * M); gd.addColorStop(0, col); gd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gd; g.fillRect(X(x) - rad * M, Z(z) - rad * M, rad * 2 * M, rad * 2 * M); };
  for (let i = 0; i < 260; i++) blob(r() * L, -44 + r() * 75, 1 + r() * 4, `rgba(20,20,22,${0.15 + r() * 0.3})`);
  for (let i = 0; i < 50; i++) blob(r() * L, -44 + r() * 75, 6 + r() * 14, `rgba(120,122,126,${0.05 + r() * 0.06})`);
  // the landing area: a long dark smear of tyre rubber and exhaust down its middle
  const metres = () => g.setTransform(M, 0, 0, -H / 78, 0, Z(0));   // draw in deck metres (x, z)
  g.save(); metres(); g.translate(AXIS.x, AXIS.z); g.rotate(-ANGLE);
  for (let i = 0; i < 900; i++) {
    const s = 20 + Math.pow(r(), 0.7) * 150, off = (r() - 0.5) * 9;
    g.fillStyle = `rgba(12,12,13,${0.04 + r() * 0.07})`; g.fillRect(s, off, 4 + r() * 18, 0.3 + r() * 0.8);
  }
  // the long rubber streaks of a thousand landings: tyre tracks laid down where the wheels touch, running on for tens of
  // metres, darkest just past the wires and fading towards the bow
  for (let i = 0; i < 140; i++) {
    const s = 30 + Math.pow(r(), 1.4) * 60, len = 30 + r() * 110, off = (r() < 0.5 ? -1 : 1) * (1.6 + r() * 2.8) + (r() - 0.5) * 1.2;
    const gd = g.createLinearGradient(s, 0, s + len, 0); const a = 0.05 + r() * 0.12;
    gd.addColorStop(0, 'rgba(10,10,11,0)'); gd.addColorStop(0.1, `rgba(10,10,11,${a})`); gd.addColorStop(1, 'rgba(10,10,11,0)');
    g.fillStyle = gd; g.fillRect(s, off, len, 0.25 + r() * 0.45);
  }
  g.restore();
  // lines -----------------------------------------------------------
  const line = (pts, w, col, dash) => {
    g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.strokeStyle = col; g.lineWidth = w * (H / 78); g.setLineDash(dash ? dash.map((d) => d * M) : []); g.stroke(); g.setLineDash([]);
  };
  const ax = (s, off) => onAxis(s, off);
  // landing area: centre line dashed, edges solid; the starboard edge is the foul line, red and white
  // (as photos from above show them: the landing area's edges read as two long bright lines from far off)
  // (thin and worn, as photos from above show them: the landing area's edges as two long pale lines, a broken centre line)
  line([ax(2, 0), ax(205, 0)], 0.45, 'rgba(214,211,200,0.8)', [6, 8]);
  line([ax(0, -12.5), ax(200, -12.5)], 0.6, 'rgba(218,216,206,0.88)');
  line([ax(0, 12.5), ax(185, 12.5)], 0.6, 'rgba(218,216,206,0.88)');
  // the landing area's broad white bars across its edges, every 30 m (the 'ladder' that reads from far off)
  for (let s2 = 20; s2 < 190; s2 += 30) for (const o of [-12.5, 12.5]) line([ax(s2, o - Math.sign(o) * 0.1), ax(s2 + 6, o - Math.sign(o) * 0.1)], 1.4, 'rgba(215,213,204,0.6)');
  for (let s2 = 10; s2 < 185; s2 += 14) line([ax(s2, 12.5), ax(s2 + 1.2, 12.5)], 0.5, 'rgba(178,60,48,0.7)');   // the foul line's few red marks
  line([ax(0, 1.4), ax(170, 1.4)], 0.18, 'rgba(200,175,70,0.6)', [3, 6]);
  line([ax(0, -1.4), ax(170, -1.4)], 0.18, 'rgba(200,175,70,0.6)', [3, 6]);
  // the drop line down the stern and the bow's long yellow lines between the catapults
  line([[1.5, -7], [1.5, -7]], 0.1, '#ffffff');
  line([[334, -0.5], [210, 1.5]], 0.3, 'rgba(205,178,72,0.8)');
  line([[334, 13], [250, 14], [215, 19]], 0.22, 'rgba(205,178,72,0.7)', [5, 3]);
  // the arresting wires across the landing area, with the sheaves' yellow marks at their ends
  for (const s of [...[56, 68, 80]]) {
    line([ax(s, -15), ax(s, 15)], 0.12, '#1a1a1a');
    for (const o of [-15, 15]) { const [x, z] = ax(s, o); g.fillStyle = '#c9b13a'; g.fillRect(X(x) - 0.8 * M, Z(z) - 0.8 * M, 1.6 * M, 1.6 * M); }
  }
  // the catapult tracks: a dark slot between thin white lines, a shuttle at the after end, the blast deflector behind
  for (const c of CATS) {
    line([c.a, c.b], 3.0, 'rgba(48,50,52,0.6)');
    line([c.a, c.b], 0.22, '#0c0c0c');
    const nx = c.b[1] - c.a[1], nz = -(c.b[0] - c.a[0]), nl = Math.hypot(nx, nz), ox = nx / nl * 1.2, oz = nz / nl * 1.2;
    line([[c.a[0] + ox, c.a[1] + oz], [c.b[0] + ox, c.b[1] + oz]], 0.28, 'rgba(205,205,198,0.85)');
    line([[c.a[0] - ox, c.a[1] - oz], [c.b[0] - ox, c.b[1] - oz]], 0.28, 'rgba(205,205,198,0.85)');
    for (let u = 0.04; u < 1; u += 0.035) { const x = c.a[0] + (c.b[0] - c.a[0]) * u, z = c.a[1] + (c.b[1] - c.a[1]) * u; line([[x + ox, z + oz], [x - ox, z - oz]], 0.12, 'rgba(160,160,155,0.5)'); }   // the slot's covers
    // the blast deflector panel lying flat behind the start of the track
    const dx = c.b[0] - c.a[0], dz = c.b[1] - c.a[1], dl = Math.hypot(dx, dz), ux = dx / dl, uz = dz / dl;
    const bx = c.b[0] + ux * 7, bz = c.b[1] + uz * 7;
    g.save(); metres(); g.translate(bx, bz); g.rotate(Math.atan2(uz, ux));
    g.fillStyle = '#3d3f42'; g.fillRect(-2.2, -6, 4.4, 12);
    g.strokeStyle = '#b9a34a'; g.lineWidth = 0.2; g.strokeRect(-2.2, -6, 4.4, 12);
    g.restore();
  }
  // taxi lines: yellow, from the bow catapults round to the parking along the starboard side and the island
  line([[330, 0], [250, 0], [200, 4], [150, 10], [100, 14], [40, 14]], 0.3, '#c9ad3a');
  line([[300, 22], [200, 27], [20, 27]], 0.25, '#c9ad3a', [4, 3]);
  line([[290, -14], [216, -19]], 0.25, '#c9ad3a', [4, 3]);
  // the lifts: outlined in yellow and black
  const lift = (x0, x1, z0, z1) => {
    line([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], 0.45, '#c9ad3a');
    line([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], 0.45, '#161616', [1.5, 1.5]);
    line([[x0 + 0.6, z0 + 0.6], [x1 - 0.6, z0 + 0.6], [x1 - 0.6, z1 - 0.6], [x0 + 0.6, z1 - 0.6], [x0 + 0.6, z0 + 0.6]], 0.08, '#101010');
  };
  for (const l of STBD_LIFTS) lift(l.x0, l.x1, 15.5, 31.2);
  { const zc = outlineZ((PORT_LIFT.x0 + PORT_LIFT.x1) / 2, -1); lift(PORT_LIFT.x0, PORT_LIFT.x1, zc + 0.4, zc + 16); }
  // the deck edge: a thin white line just inside it, and the scuppers' rust
  g.beginPath(); OUTLINE.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath();
  g.strokeStyle = '#bdbdb6'; g.lineWidth = 0.9 * (H / 78); g.stroke();
  g.strokeStyle = 'rgba(40,36,30,0.7)'; g.lineWidth = 0.35 * (H / 78); g.stroke();
  // the stern round-down: black and white checks
  for (let z = -27; z < 25; z += 2) { g.fillStyle = (Math.round(z / 2) % 2) ? '#cfcfc8' : '#202020'; g.fillRect(X(1.2), Z(z + 2), 1.4 * M, 2 * (H / 78)); }

  // tyre marks: dark arcs where aircraft are turned and towed, thickest round the bow catapults and the parking rows;
  // then grime over everything, so the paint reads worn, not new
  g.save(); metres();
  for (let i = 0; i < 260; i++) {
    const near = r(), x = near < 0.4 ? 230 + r() * 100 : 60 + r() * 260, z = near < 0.4 ? (r() - 0.5) * 30 : -20 + r() * 50;
    const rad = 6 + r() * 25, a0 = r() * Math.PI * 2, da = (0.2 + r() * 0.6) * (r() < 0.5 ? 1 : -1);
    g.strokeStyle = `rgba(14,14,15,${0.12 + r() * 0.2})`; g.lineWidth = 0.3 + r() * 0.25;
    for (const o of [0, 0.9 + r() * 2]) { g.beginPath(); g.arc(x, z, rad + o, a0, a0 + da, da < 0); g.stroke(); }
  }
  g.restore();
  for (let i = 0; i < 900; i++) blob(r() * L, -46 + r() * 78, 0.6 + r() * 2.5, `rgba(30,30,32,${0.1 + r() * 0.2})`);
  for (let i = 0; i < 120; i++) blob(r() * L, -46 + r() * 78, 2 + r() * 6, `rgba(95,97,100,${0.06 + r() * 0.08})`);

  // what the fires and the fight against them have left: scorched and blistered paint round the burning spots and
  // along the burnt aircraft rows, fans of soot blown downwind (to port and aft), the white film of fire-fighting foam
  // in drifts and runs towards the low side, scattered debris (panels, hoses, chocks and chains), black rubber skid marks
  // where things slid to port. Drawn over the markings, so these show through where the paint is only dirty.
  const scorch = (x, z, rad, k) => {
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad, rr = rad * (0.25 + r() * 0.5);
      blob(x + Math.cos(a) * d, z + Math.sin(a) * d * 0.7, rr, `rgba(8,7,6,${(0.25 + r() * 0.35) * k})`);
    }
    for (let i = 0; i < 14; i++) {   // soot fans streaming downwind, to port and aft
      const sx = x + (r() - 0.5) * rad, sz = z + (r() - 0.5) * rad, len = rad * (1.2 + r() * 1.8);
      g.save(); metres(); g.translate(sx, sz); g.rotate(Math.PI - 0.75 + (r() - 0.5) * 0.4);   // downwind: aft and to starboard
      const gd = g.createLinearGradient(0, 0, len, 0); gd.addColorStop(0, `rgba(10,9,8,${0.35 * k})`); gd.addColorStop(1, 'rgba(10,9,8,0)');
      g.fillStyle = gd; g.beginPath(); g.moveTo(0, -1); g.lineTo(len, -len * 0.18); g.lineTo(len, len * 0.18); g.lineTo(0, 1); g.fill(); g.restore();
    }
    blob(x, z, rad * 0.35, `rgba(70,40,22,${0.3 * k})`);   // blistered paint, rust-brown at the hottest
  };
  scorch(128, 6, 15, 1); scorch(166, 18, 12, 1); scorch(222, -20, 9, 0.8); scorch(100, 14, 9, 0.6); scorch(150, -24, 7, 0.5); scorch(268, 12, 5, 0.4);
  // foam: patchy white film, thicker in drifts, runs down the slope towards the port edge
  for (let i = 0; i < 70; i++) {
    const x = 60 + r() * 200, z = -38 + r() * 50, rad = 1 + r() * 4;
    blob(x, z, rad, `rgba(210,212,208,${0.12 + r() * 0.25})`);
    if (r() < 0.6) { g.save(); metres(); g.translate(x, z); g.rotate(Math.PI + 0.67 + (r() - 0.5) * 0.5); g.fillStyle = `rgba(225,228,224,${0.15 + r() * 0.2})`; g.fillRect(0, -0.3, 3 + r() * 9, 0.6 + r() * 0.8); g.restore(); }
  }
  // skid marks where things slid to port
  g.save(); metres();
  for (let i = 0; i < 40; i++) { const x = 110 + r() * 120, z = -20 + r() * 40, len = 6 + r() * 25; g.strokeStyle = `rgba(12,12,12,${0.25 + r() * 0.3})`; g.lineWidth = 0.25 + r() * 0.4; g.beginPath(); g.moveTo(x, z); g.lineTo(x - len * 0.78, z - len * 0.62 + (r() - 0.5) * 3); g.stroke(); }   // downhill: aft and to port
  // debris: torn panels, chocks, chains, hoses
  for (let i = 0; i < 320; i++) {
    const x = 10 + r() * 250, z = -40 + r() * 68, w = 0.3 + r() * r() * 2.5, h = 0.2 + r() * 0.9;
    const v = r() < 0.7 ? 20 + r() * 40 : 120 + r() * 60;
    g.save(); g.translate(x, z); g.rotate(r() * Math.PI); g.fillStyle = `rgba(${v},${v * 0.98},${v * 0.95},0.9)`; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
  }
  for (let i = 0; i < 25; i++) { const x = 20 + r() * 220, z = -35 + r() * 60; g.strokeStyle = r() < 0.5 ? 'rgba(25,25,25,0.85)' : 'rgba(160,140,60,0.8)'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(x, z); for (let k = 0; k < 6; k++) g.lineTo(x + (r() - 0.3) * 6, z + (r() - 0.5) * 6); g.stroke(); }
  g.restore();

  const map = new CanvasTexture(cv); map.colorSpace = SRGBColorSpace; map.anisotropy = 16;
  map.minFilter = LinearMipmapLinearFilter; map.wrapS = map.wrapT = ClampToEdgeWrapping;
  return { map, rough: null };
}
