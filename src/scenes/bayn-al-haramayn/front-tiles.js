// Materials of the Husayn shrine's plaza front, all drawn in code: buff stone, floral tile, medallion strips, the scroll band (ornament
// only: the real lettering is left out), stalactite cornice, lattice windows, chevron borders, doors and lit rooms. Colours by eye from p02, ho135.
import { onNight } from './night.js';
import { uplit } from './floor-shader.js';
import { CanvasTexture, Color, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';

export const meta = {
  id: 'bayn-al-haramayn/front-tiles', name: { fa: 'کاشی و سنگ نمای حرم امام حسین', en: 'Tile and stone of the Husayn front' },
  kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['NOTES.md#front'], budget: { tris: 0, textures: 12 },
};

export const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
export const sheet = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
export const flower = (x, px, py, r, col, core, n = 8) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n; x.beginPath(); x.ellipse(px + Math.cos(t) * r * 0.58, py + Math.sin(t) * r * 0.58, r * 0.42, r * 0.22, t, 0, 7); x.fill(); } x.fillStyle = core; x.beginPath(); x.arc(px, py, r * 0.27, 0, 7); x.fill(); };
// a spiral tendril with leaves, ending in a flower
// a waving stem with a flower in every bend and paired leaves: plainly a plant from afar, so nobody takes it for writing (the real bands carry
// Qur'an texts that are not read yet)
export function vine(x, w, h, n, line, bloom, core) {
  const L = w / n, y = (t) => h / 2 + Math.sin(t / L * Math.PI) * h * 0.2; x.strokeStyle = line; x.lineWidth = h * 0.028; x.beginPath(); x.moveTo(0, y(0)); for (let t = 0; t <= w; t += 6) x.lineTo(t, y(t)); x.stroke();
  for (let i = 0; i < n; i++) { const up = i % 2 ? 1 : -1, cx = (i + 0.5) * L; flower(x, cx, h / 2 + up * h * 0.13, h * 0.16, bloom, core);
    for (const d of [-1, 1]) for (const k of [0.24, 0.42]) { x.fillStyle = line; x.beginPath(); x.ellipse(cx + d * L * k, h / 2 + up * h * (0.2 - k * 0.35), h * 0.075, h * 0.03, d * up * -0.7, 0, 7); x.fill(); } }
}
export function scroll(x, px, py, R, a0, dir, line, leaf, bloom, core) {
  x.strokeStyle = line; x.lineWidth = Math.max(1.6, R * 0.12); x.beginPath(); const P = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, r = R * (1 - 0.78 * t), a = a0 + dir * t * 8.2, q = [px + Math.cos(a) * r, py + Math.sin(a) * r, a]; P.push(q); x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } x.stroke();
  x.fillStyle = leaf; for (let i = 3; i < 36; i += 4) { const [u, v, a] = P[i], s = i % 8 < 4 ? 1 : -1; x.beginPath(); x.ellipse(u + Math.cos(a) * s * R * 0.12, v + Math.sin(a) * s * R * 0.12, R * 0.17, R * 0.075, a + 0.7 * dir, 0, 7); x.fill(); }
  flower(x, px, py, R * 0.24, bloom, core);
}
// age: each 20 cm glazed tile a little lighter or darker, thin joints
export const aged = (x, w, h, step, k = 0.1) => { for (let i = 0; i < w; i += step) for (let j = 0; j < h; j += step) { const t = rnd() - 0.5; x.fillStyle = t > 0 ? `rgba(255,246,220,${t * k * 2})` : `rgba(20,16,20,${-t * k * 2})`; x.fillRect(i, j, step, step); } x.strokeStyle = 'rgba(40,36,36,0.22)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= w; i += step) { x.moveTo(i, 0); x.lineTo(i, h); } for (let j = 0; j <= h; j += step) { x.moveTo(0, j); x.lineTo(w, j); } x.stroke(); };
export const four = (x, w, h, f) => { for (const a of [1, -1]) for (const b of [1, -1]) { x.save(); x.translate(w / 2, h / 2); x.scale(a, b); f(w / 2, h / 2); x.restore(); } };
export const floral = (base, line, leaf, f1, f2) => sheet(512, 512, (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { x.fillStyle = i % 3 ? leaf : f2; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 7, 3, rnd() * 3, 0, 7); x.fill(); }      // small leaves between
  four(x, w, h, () => { x.strokeStyle = leaf; x.lineWidth = 6; for (const k of [0, 1]) { x.beginPath(); if (k) { x.moveTo(128, 0); x.bezierCurveTo(60, 70, 190, 150, 128, 256); } else { x.moveTo(0, 128); x.bezierCurveTo(70, 60, 150, 190, 256, 128); } x.stroke(); } scroll(x, 66, 66, 56, 2.4, 1, line, leaf, f1, f2); scroll(x, 190, 190, 60, -0.8, 1, line, leaf, f2, f1); scroll(x, 190, 62, 50, 0.6, -1, line, leaf, f1, f2); scroll(x, 62, 190, 50, 1.1, -1, line, leaf, f1, f2); flower(x, 128, 128, 14, f2, line); flower(x, 0, 128, 12, f1, f2); flower(x, 128, 0, 12, f1, f2); });
  flower(x, w / 2, h / 2, 20, f2, f1, 12); aged(x, w, h, 64);
});

// makes materials whose glow follows the lamps
export function workshop() {
  const all = [], mk = (c, sx, sy, o = {}, glow = 0.4, tint = '#fff1dc') => {
    const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace; map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = 8; map.repeat.set(1 / sx, 1 / sy);
    const m = new MeshStandardMaterial({ map, emissiveMap: map, emissive: new Color(tint), emissiveIntensity: 0, roughness: 0.5, ...o }); all.push([m, glow, o.dayGlow ?? 0]); return m;
  };
  const clean = (o) => { const { dayGlow, ...r } = o; return r; };
  const make = (c, sx, sy, o = {}, glow, tint) => { const m = mk(c, sx, sy, clean(o), glow, tint); all[all.length - 1][2] = o.dayGlow ?? 0; m.emissiveIntensity = o.dayGlow ?? 0; return m; };
  return { make, setNight: (k) => { for (const [m, g, d] of all) m.emissiveIntensity = d + (g - d) * k; } };
}

// white lamps pale a tile's colour by the share k (appended to an uplit expression)
const PALE = (k) => `; totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.98, 1.0, 1.06) * dot(totalEmissiveRadiance, vec3(0.4, 0.5, 0.35)), ${k.toFixed(2)})`;
let DONE;
export function frontMaterials() {
  if (DONE) return DONE; const { make, setNight } = workshop();
  const M = {
    stone: make(sheet(1024, 1024, (x, w, h) => {      // slabs 1.0 x 0.5 m, 4 m a repeat
      for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const t = rnd(), X = i * 256 + (j % 2) * 128, Y = j * 128; x.fillStyle = `rgb(${216 + t * 14},${200 + t * 14},${170 + t * 16})`; x.fillRect(X, Y, 256, 128);
        x.save(); x.beginPath(); x.rect(X, Y, 256, 128); x.clip(); for (let k = 0; k < 5; k++) { x.strokeStyle = `rgba(${k % 2 ? '176,140,92' : '250,240,218'},0.3)`; x.lineWidth = 1 + rnd() * 5; const y = Y + rnd() * 128; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + 80, y + rnd() * 50 - 25, X + 170, y + rnd() * 50 - 25, X + 256, y + rnd() * 40 - 20); x.stroke(); } x.restore();
        x.strokeStyle = 'rgba(120,98,66,0.45)'; x.lineWidth = 1.5; x.strokeRect(X, Y, 256, 128); } }), 4, 4, { roughness: 0.62 }, 0.3),
    trim: make(sheet(64, 64, (x) => { x.fillStyle = '#ecdcb8'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(150,120,80,${rnd() * 0.1})`; x.fillRect(rnd() * 64, rnd() * 64, 14, 2); } }), 1, 1, { roughness: 0.55 }, 0.34),
    floral: make(floral('#2b3759', '#a8945c', '#3f7a7e', '#efebe2', '#9a5a3c'), 1, 1, {}, 1.0, '#eef4ff'),
    turq: make(floral('#426a6d', '#b3a06a', '#4c6a58', '#efebe2', '#b8923f'), 1.9, 1.9, {}, 0.5),
    strip: make(sheet(128, 512, (x, w, h) => {      // cross medallions, 0.4 m wide, 1.6 m a repeat
      x.fillStyle = '#242a55'; x.fillRect(0, 0, w, h); x.fillStyle = '#b8923f'; x.fillRect(0, 0, 9, h); x.fillRect(w - 9, 0, 9, h);
      for (let j = 0; j < 4; j++) { const y = 64 + j * 128, c = j % 2 ? '#d8b25c' : '#e8dfca'; x.fillStyle = c; for (const [a, b] of [[44, 15], [15, 54]]) { x.beginPath(); x.ellipse(64, y, a, b, 0, 0, 7); x.fill(); } flower(x, 64, y, 27, j % 2 ? '#5a2e22' : '#2f5f8a', '#f0e6cc'); for (const s of [24, 104]) flower(x, s, y + 64, 12, '#5a9a98', '#e8dfca'); } aged(x, w, h, 64); }), 0.4, 1.6, {}, 0.32),
    band: make(sheet(1024, 256, (x, w, h) => {      // white scrollwork on cobalt; ornament, no letters
      x.fillStyle = '#414a92'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9c998'; x.fillRect(0, 0, w, 10); x.fillRect(0, h - 10, w, 10); x.fillStyle = '#4f9aa0'; x.fillRect(0, 14, w, 8); x.fillRect(0, h - 22, w, 8);
      vine(x, w, h, 8, '#e9e8ee', '#f4f0e6', '#c79a55'); aged(x, w, h, 64, 0.06); }), 3, 0.76, {}, 1.7, '#e4ebff'),
    cornice: make(sheet(512, 192, (x, w, h) => {      // three rows of small stalactite cells
      x.fillStyle = '#6d6455'; x.fillRect(0, 0, w, h); for (let j = 0; j < 3; j++) for (let i = -1; i < 8; i++) { const X = i * 64 + (j % 2) * 32, Y = j * 64; x.fillStyle = j === 1 ? '#8d8f86' : '#a8997a'; x.beginPath(); x.moveTo(X + 3, Y + 64); x.lineTo(X + 3, Y + 30); x.quadraticCurveTo(X + 8, Y + 12, X + 32, Y + 3); x.quadraticCurveTo(X + 56, Y + 12, X + 61, Y + 30); x.lineTo(X + 61, Y + 64); x.fill(); x.fillStyle = '#38404c'; x.beginPath(); x.moveTo(X + 15, Y + 64); x.lineTo(X + 15, Y + 40); x.lineTo(X + 32, Y + 20); x.lineTo(X + 49, Y + 40); x.lineTo(X + 49, Y + 64); x.fill(); } }), 1.7, 0.65, {}, 0.7, '#e8edff'),
    lattice: make(sheet(256, 512, (x, w, h) => {
      x.fillStyle = '#4a2f3c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9d0c4'; x.lineWidth = 6; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const X = i * 64 + 32, Y = j * 64 + 32; for (const r of [0, Math.PI / 4]) { x.save(); x.translate(X, Y); x.rotate(r); x.strokeRect(-20, -20, 40, 40); x.restore(); } x.fillStyle = '#54668e'; x.beginPath(); x.arc(X, Y, 9, 0, 7); x.fill(); } }), 0.9, 1.8, { roughness: 0.3 }, 2.6, '#58ffb4'),
    chevron: make(sheet(128, 128, (x, w, h) => { x.fillStyle = '#23262e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c99f45'; x.lineWidth = 15; for (let j = -1; j < 4; j++) { x.beginPath(); x.moveTo(0, j * 43 + 30); x.lineTo(64, j * 43); x.lineTo(128, j * 43 + 30); x.stroke(); } }), 0.3, 0.3, {}, 0.32),
    marble: make(sheet(256, 256, (x, w, h) => { x.fillStyle = '#d9d8d4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(110,114,122,${0.1 + rnd() * 0.2})`; x.lineWidth = 1 + rnd() * 3; const y = rnd() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(90, y + rnd() * 90 - 45, 170, y + rnd() * 90 - 45, w, y); x.stroke(); } x.strokeStyle = '#a5a29b'; x.strokeRect(0, 0, w, h); }), 1.2, 1.2, { dayGlow: 0.05 }, 0.5),
    ochre: make(sheet(256, 256, (x, w, h) => { x.fillStyle = '#c4ae7c'; x.fillRect(0, 0, w, h); for (const X of [64, 192]) { x.fillStyle = X < 99 ? '#2b4a86' : '#2f7f86'; x.beginPath(); x.moveTo(X - 52, 128); x.lineTo(X, 40); x.lineTo(X + 52, 128); x.lineTo(X, 216); x.fill(); flower(x, X, 128, 30, '#efebe2', '#b8923f'); } }), 1.2, 0.6, {}, 0.6),
    mirror: make(sheet(256, 256, (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) for (const k of [0, 1]) { const v = 50 + rnd() * 120; x.fillStyle = `rgb(${v},${v * 0.95},${v * 0.82})`; x.beginPath(); x.moveTo(i * 16, j * 16); x.lineTo(i * 16 + 16, j * 16 + 16); x.lineTo(i * 16 + (k ? 16 : 0), j * 16 + (k ? 0 : 16)); x.fill(); } }), 1.6, 1.6, { roughness: 0.15, metalness: 0.5, dayGlow: 0.2 }, 0.9),
    lamp: make(sheet(8, 8, (x) => { x.fillStyle = '#ffe3b0'; x.fillRect(0, 0, 8, 8); }), 1, 1, { dayGlow: 0.35 }, 2.4),
    minaretBand: make(sheet(1024, 256, (x, w, h) => { x.fillStyle = '#20233a'; x.fillRect(0, 0, w, h); vine(x, w, h, 8, '#d9ae52', '#e6c070', '#20233a'); x.fillStyle = '#d9ae52'; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12); }), 1, 1, { roughness: 0.4 }, 1.1),
    glass: make(sheet(256, 256, (x, w, h) => { x.fillStyle = '#2b2128'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6d5a5c'; x.lineWidth = 3; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(i * 32 + 16, j * 32 + 16, 15, 0, 7); x.stroke(); } }), 1, 1, { roughness: 0.12, dayGlow: 0.05 }, 5, '#3dff9e'),
    door: make(sheet(512, 512, (x, w, h) => {      // two carved leaves
      x.fillStyle = '#472a15'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? '30,14,6' : '150,98,52'},0.16)`; x.fillRect(rnd() * w, 0, 1 + rnd() * 4, h); }
      for (const X of [16, 272]) for (const [Y, H] of [[16, 90], [122, 250], [388, 108]]) { x.fillStyle = '#5f3a1e'; x.fillRect(X, Y, 224, H); x.strokeStyle = '#2f1809'; x.lineWidth = 6; x.strokeRect(X, Y, 224, H); x.strokeStyle = '#94683a'; x.lineWidth = 3; x.strokeRect(X + 12, Y + 12, 200, H - 24); flower(x, X + 112, Y + H / 2, Math.min(80, H / 2 - 16), '#83582f', '#ab8048', 12); }
      x.fillStyle = '#140a05'; x.fillRect(253, 0, 6, h); }), 1, 1, { roughness: 0.5, side: DoubleSide, dayGlow: 0.12 }, 0.5),
    screen: make(sheet(256, 256, (x, w, h) => { x.fillStyle = '#20180f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b98f4c'; x.lineWidth = 7; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 64 + 32, j * 64 + 32, 27, 0, 7); x.stroke(); flower(x, i * 64 + 32, j * 64 + 32, 17, '#c99e58', '#7a5524', 6); } x.fillStyle = '#d1a65c'; x.fillRect(0, 0, 9, h); x.fillRect(w - 9, 0, 9, h); }), 1.4, 1.4, { roughness: 0.4, metalness: 0.3, dayGlow: 0.08 }, 0.6),
    room: make(sheet(512, 512, (x, w, h) => {      // back wall of a ground-floor room: counters, shelves, lamps
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8e2d2'); g.addColorStop(1, '#8d7f6a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#6a4c30'; x.fillRect(0, 370, w, 142);
      for (let j = 0; j < 4; j++) { x.fillStyle = '#5c4a38'; x.fillRect(30, 150 + j * 56, 452, 6); for (let i = 0; i < 26; i++) { x.fillStyle = ['#7a3b34', '#3f5a72', '#c9b68c', '#4f6b52', '#d8d2c4'][Math.floor(rnd() * 5)]; const a = 16 + rnd() * 24; x.fillRect(34 + i * 17, 150 + j * 56 - a, 13, a); } }
      x.fillStyle = '#fffdf2'; for (const X of [90, 256, 422]) x.fillRect(X - 46, 40, 92, 14); }), 1, 1, { roughness: 0.8, dayGlow: 0.16 }, 0.95),
  };
  // night light by height (ho135): the recesses are lit white from their sills, the stone warm from the ground
  uplit(M.floral, 'front-tile', 'mix(vec3(1.0), mix(vec3(3.8, 3.8, 3.9), vec3(1.7, 1.8, 2.0), smoothstep(4.8, 8.3, y)), step(4.6, y))' + PALE(0.3));
  uplit(M.stone, 'front-stone', '0.8 * (mix(vec3(2.9, 2.85, 2.75), vec3(1.65, 1.68, 1.7), smoothstep(0.0, 4.5, y)) + vec3(1.25, 1.3, 1.4) * smoothstep(7.4, 8.9, y))'); uplit(M.trim, 'front-trim', '(mix(vec3(2.7, 2.65, 2.5), vec3(1.8, 1.85, 1.9), smoothstep(0.0, 4.5, y)) + vec3(0.9, 0.95, 1.05) * smoothstep(7.2, 8.8, y))');
  uplit(M.turq, 'front-turq', 'mix(vec3(2.5, 2.4, 2.4), vec3(1.6, 1.55, 1.75), smoothstep(0.0, 10.0, y))');
  M.field = M.turq; M.cable = M.trim; M.strip2 = M.strip;
  M.muq = make(M.floral.map.image, 1, 1, { vertexColors: true, side: DoubleSide }, 1.0, '#eef4ff'); uplit(M.muq, 'front-muq', 'mix(vec3(2.6, 2.8, 3.0), vec3(1.1, 1.25, 1.4), smoothstep(6.0, 9.0, y))');
  uplit(M.band, 'front-band', '(vec3(1.35) + vec3(1.5, 1.5, 1.6) * (1.0 - smoothstep(8.9, 9.25, y)) * step(8.8, y))' + PALE(0.45)); uplit(M.cornice, 'front-cornice', 'vec3(2.0, 2.05, 2.2)'); uplit(M.strip, 'front-strip', 'mix(vec3(2.6), vec3(1.5), smoothstep(0.0, 8.0, y))');      // the light line under the cornice washes the band (p04, ho135)
  M.gold = make(sheet(8, 8, (x) => { x.fillStyle = '#c9952f'; x.fillRect(0, 0, 8, 8); }), 1, 1, { roughness: 0.35, metalness: 0.45 }, 0.6);
  M.roomWall = make(sheet(64, 64, (x) => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#8a7a62'); g.addColorStop(1, '#4e4438'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), 4, 4, { roughness: 0.9 }, 0.8);
  M.hood = make(floral('#46536f', '#c8bb92', '#6f9a9c', '#efebe2', '#9a5a3c').getContext('2d').canvas, 0.8, 0.8, {}, 2.6, '#eaf2ff'); uplit(M.hood, 'front-hood', 'mix(vec3(3.4), vec3(2.1), smoothstep(7.2, 8.5, y))' + PALE(0.55));
  M.hall = make(sheet(512, 512, (x, w, h) => {      // back of an open room: blue tile over a pale dado, a bright arch, a row of ceiling lamps
    x.fillStyle = '#dcd6c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#33487e'; x.fillRect(0, 90, w, 250); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { scroll(x, 28 + i * 57, 122 + j * 60, 25, 1 + i, i % 2 ? 1 : -1, '#dfe2ea', '#7fa8b8', '#efebe2', '#b8923f'); }
    x.fillStyle = '#e9e4d6'; x.fillRect(170, 150, 172, 362); x.fillStyle = '#5a7a8c'; x.beginPath(); x.moveTo(186, 512); x.lineTo(186, 230); x.quadraticCurveTo(190, 180, 256, 162); x.quadraticCurveTo(322, 180, 326, 230); x.lineTo(326, 512); x.fill(); x.fillStyle = '#c9c0ae'; x.fillRect(0, 340, 170, 172); x.fillRect(342, 340, 170, 172); x.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) x.fillRect(24 + i * 82, 40, 54, 12); }), 1, 1, { roughness: 0.7, dayGlow: 0.14 }, 1.0);
  M.inner = make(M.floral.map.image, 1.4, 1.4, { dayGlow: 0.1 }, 2.3, '#fff2dc');      // tile of the lit halls
  M.niche = make(M.floral.map.image, 1, 1, {}, 1.5, '#4dffae');      // the tall niches beside the gate stand in green light at night (p04)
  M.strip.map.repeat.set(1 / 0.45, 1 / 1.6);
  onNight('husayn-tiles', setNight); return (DONE = { M, setNight });
}
