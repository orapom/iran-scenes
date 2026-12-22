// What the rooms of the pavilion share: the inner plaster, the pale edge lines, brick floors, marble, lattice windows and
// doors, and the way a room is made: a plan polygon with openings in its walls, passages through the wall between two.
import { MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping, DoubleSide, PlaneGeometry, Mesh, Group, BufferGeometry, Float32BufferAttribute } from 'three';
import { rng } from '../../../tex.js';
import { shared } from '../context.js';
import { CZ } from '../layout.js';
import { panel, edging, finish, edgeFrame, flat, WORLD, merge, rect, tube } from '../geom.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, rx, ry) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };

function herringbone() {   // buff bricks 0.22 x 0.055 laid in herringbone (w05, c11); the canvas is 1.32 m
  const S = 768, c = canvas(S, S), g = c.getContext('2d'), r = rng(12), n = 24, q = S / n; g.fillStyle = '#6d5a44'; g.fillRect(0, 0, S, S);
  for (let i = -4; i < n + 4; i++) for (let j = -4; j < n + 4; j++) {
    const k = ((i - j) % 8 + 8) % 8, put = (w, h) => { const L = 138 + r() * 44, t = r() * 14; g.fillStyle = `rgb(${L + 22 + t},${L + 2},${L - 24 - t})`; g.fillRect(i * q + 1.5, j * q + 1.5, w * q - 3, h * q - 3); g.fillStyle = `rgba(70,50,30,${r() * 0.18})`; g.fillRect(i * q + 2, j * q + 2, w * q * r(), h * q - 4); };
    if (k === 0) put(4, 1); else if (k === 7) put(1, 4);
  }
  return tex(c, 3 / 1.32, 3 / 1.32);
}
function gach() {   // smooth buff plaster, hand-floated: soft mottling, a few hairlines
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(19); g.fillStyle = '#c7aa8a'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 700; k++) { const x = r() * 512, y = r() * 512, a = 10 + r() * 60, b = 6 + r() * 26; g.fillStyle = `rgba(${r() < 0.5 ? '226,200,170' : '150,120,90'},${0.02 + r() * 0.05})`; for (const dx of [0, -512]) for (const dy of [0, -512]) { g.beginPath(); g.ellipse(x + dx + (x < 256 ? 512 : 0) * 0, y + dy, a, b, 0.4, 0, 6.29); g.fill(); } }
  for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(110,84,60,.35)'; g.lineWidth = 0.8; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let i = 0; i < 12; i++) g.lineTo(x += r() * 20 - 10, y += r() * 16); g.stroke(); }
  return tex(c, 1, 1);
}
function marble() {
  const c = canvas(512, 256), g = c.getContext('2d'), r = rng(77); g.fillStyle = '#b3a68a'; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 50; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? '222,214,190' : '128,116,86'},${0.03 + r() * 0.07})`; g.lineWidth = 1 + r() * 9; g.beginPath(); const y = r() * 256; g.moveTo(-10, y); g.bezierCurveTo(150, y + r() * 60 - 30, 340, y + r() * 60 - 30, 522, y + r() * 40 - 20); g.stroke(); }
  return tex(c, 1.5, 3);
}
export function windowCanvas(kind) {   // a wooden lattice; 'glass': coloured panes in it, in the head or all over
  const c = canvas(256, 512), g = c.getContext('2d'), r = rng(kind === 'door' ? 31 : 32), n = 10, q = 256 / n; g.clearRect(0, 0, 256, 512);
  const pinks = ['#d83a78', '#8a2ac0', '#c01c3a', '#3a30d0', '#e878b0'], head = ['#e02424', '#f0a030', '#2038d8', '#e8e8d8', '#c81c50'];
  for (let j = 0; j < 20; j++) for (let i = 0; i < n; i++) { if (kind === 'lattice' || (kind === 'head' && j > 8)) continue; g.fillStyle = (kind === 'door' ? pinks : head)[Math.floor(r() * 5)]; g.fillRect(i * q, j * q * 1.02, q + 1, q * 1.05); }
  g.strokeStyle = '#3a2616'; g.lineWidth = 6; for (let k = -20; k < 30; k++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(k * q, 0); g.lineTo(k * q + s * 512, 512); g.stroke(); }
  g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * q, 0); g.lineTo(i * q, 512); g.stroke(); }
  g.lineWidth = 26; g.strokeRect(0, 0, 256, 512); g.lineWidth = 14; g.beginPath(); g.moveTo(0, 230); g.lineTo(256, 230); g.stroke();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

const made = new WeakMap();
export function kit(ctx) {
  const S = shared(ctx); if (made.has(S)) return made.get(S);
  const { U } = S, uIn = { value: 0.4 };   // the eye: rooms seen from the garden are dark, from inside they brighten
  // light indoors: the sky's light only as far as the baked shade lets it, by night the room's own warm lamps
  const inner = (o, key, k = 0.55) => {
    const m = new MeshStandardMaterial({ roughness: 0.93, metalness: 0, vertexColors: true, ...o });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uLamp: U.uLamp, uIn }); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp, uIn; float gA;')
        .replace('#include <color_fragment>', 'gA = vColor.r;')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gA * uIn * mix(vec3(1.0), vec3(1.12, 1.0, 0.84), smoothstep(0.4, 1.2, uIn)); reflectedLight.indirectSpecular *= gA * gA; reflectedLight.directDiffuse *= min(1.0, gA * 1.6) * mix(0.3, 1.0, smoothstep(0.4, 1.2, uIn));')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.72, 0.42) * gA * uLamp * mix(0.16, 1.0, smoothstep(0.4, 1.2, uIn)) * ${k.toFixed(2)};`);
    };
    m.customProgramCacheKey = () => 'dg-in-' + key; return m;
  };
  const mats = {
    plaster: inner({ map: gach(), side: DoubleSide }, 'plaster'),
    white: inner({ color: 0xe6d6c2 }, 'white'), line: inner({ color: 0xf6efe4, side: DoubleSide }, 'line', 0.7),
    brick: inner({ map: herringbone(), roughness: 0.85 }, 'brick', 0.4), marble: inner({ map: marble(), roughness: 0.35 }, 'marble'),
    wood: inner({ color: 0x6d4a2c }, 'wood', 0.4), dark: inner({ color: 0x5a4632, side: DoubleSide }, 'dark', 0.1),
    water: new MeshStandardMaterial({ color: 0x27352c, roughness: 0.08, metalness: 0.2 }),
  };
  mats.ceil = inner({ map: mats.plaster.map, side: DoubleSide, color: 0xd6dcf0 }, 'ceil');
  mats.rib = mats.plaster;
  const win = (kind) => new MeshBasicMaterial({ map: windowCanvas(kind), alphaTest: kind === 'door' ? 0 : 0.4, side: DoubleSide, color: 0xffffff });
  mats.lattice = win('lattice'); mats.head = win('head'); mats.door = win('door');
  const K = { S, U, mats, uIn, colours(night) { for (const [k, d, n] of [['lattice', 0.55, 0.22], ['head', 0.95, 0.4], ['door', 0.8, 0.5]]) mats[k].color.setScalar(d + (n - d) * night); } };
  made.set(S, K); return K;
}

// a bag of geometries by material, made into meshes at the end
export function bag(K) {
  const L = {};
  return {
    add(m, ...g) { (L[m] ||= []).push(...g); },
    mesh(names = Object.keys(L)) { const G = new Group(); for (const m of names) if (L[m]) { const x = new Mesh(merge(L[m]), K.mats[m]); x.receiveShadow = m !== 'line'; x.castShadow = m === 'plaster' || m === 'white' || m === 'ceil' || m === 'rib'; x.name = m; if (m === 'line' || m === 'ceil' || m === 'rib') x.userData.noCollide = true; G.add(x); } return G; },
  };
}
// plan points: a (x), b (toward the front) from the hall's centre, mirrored by s, to the world
export const plan = (s, pts) => pts.map(([a, b]) => [s * a, CZ + b]);
// shade in a room: darker toward its corners and ceiling
export const shade = (L, y0, y1, k = 0.5) => (u, y) => k * (0.72 + 0.28 * Math.min(1, (L / 2 - Math.abs(u)) / 0.7)) * (1 - 0.3 * Math.max(0, (y - y0) / (y1 - y0) - 0.4) / 0.6) * (0.85 + 0.15 * Math.min(1, (y - y0) / 0.5));

// a room: walls over the polygon's edges (openings[i]: outlines in edge i's frame, u from the edge's middle; false: no
// wall), its floor and ceiling. Returns the edges' frames.
export function room(B, poly, y0, y1, { holes = {}, k = 0.5, floor = 'brick', ceil = 'ceil', wall = 'plaster', line = true } = {}) {
  const mid = [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
  let area = 0; poly.forEach(([x, z], i) => { const [x2, z2] = poly[(i + 1) % poly.length]; area += x * z2 - x2 * z; });
  const fr = poly.map((p, i) => { const q = poly[(i + 1) % poly.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = [-(q[1] - p[1]) * Math.sign(area), (q[0] - p[0]) * Math.sign(area)]; return edgeFrame(p, q, [m[0] + n[0], m[1] + n[1]]); });
  fr.forEach((f, i) => {
    if (holes[i] === false) return; const hs = holes[i] || [];
    B.add(wall, finish(panel(rect(-f.L / 2, f.L / 2, y0, y1), hs), f, shade(f.L, y0, y1, k))); if (line) for (const h of hs) B.add('line', finish(edging(h, 0.03, 0.012), f, k * 1.2));
  });
  if (floor) B.add(floor, finish(flat(poly, y0), WORLD, k)); if (ceil) B.add(ceil, finish(flat(poly, y1, false), WORLD, k * 0.62));
  return { fr, mid };
}
// a wall with a door from its foot, in three pieces, so that the walker's grid sees nothing but the jambs beside the door
export function doorWall(B, f, y0, y1, u0, u1, yd, k = 0.5) {
  for (const [a, b, c, d] of [[-f.L / 2, u0, y0, y1], [u1, f.L / 2, y0, y1], [u0, u1, yd, y1]]) if (b - a > 0.005) B.add('plaster', finish(panel(rect(a, b, c, d)), f, shade(f.L, y0, y1, k)));
  B.add('line', finish(edging(rect(u0, u1, y0, yd), 0.03, 0.012), f, k * 1.2));
}
// the u of a plan point on an edge's frame
export const uOn = (f, [x, z]) => (x - f.cx) * f.nz - (z - f.cz) * f.nx;
// a passage between two walls: jambs a0-b0 and a1-b1 in plan, from y0 up to y1, with a floor and a lintel
export function passage(B, a0, a1, b1, b0, y0, y1, k = 0.4) {
  const P = [], q = (p, r, s, t) => P.push(...p, ...r, ...s, ...p, ...s, ...t), v = ([x, z], y) => [x, y, z];
  q(v(a0, y0), v(b0, y0), v(b0, y1), v(a0, y1)); q(v(b1, y0), v(a1, y0), v(a1, y1), v(b1, y1)); q(v(a0, y1), v(b0, y1), v(b1, y1), v(a1, y1));
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); B.add('plaster', finish(g, WORLD, k));
  B.add('brick', finish(flat([a0, a1, b1, b0], y0), WORLD, k));
}
// an arch across a passage (w13): both faces and the soffit, edged with pale lines; f: its frame, W the width, t thick
export function rib(B, f, W, pts, y1, t, k = 0.45) {
  const g = [panel(rect(-W / 2, W / 2, pts[0][1], y1), [pts], t / 2), tube(pts, t / 2, -t / 2, { foot: false })], b = panel(rect(-W / 2, W / 2, pts[0][1], y1), [pts], 0); b.rotateY(Math.PI); b.translate(0, 0, -t / 2);
  B.add('rib', finish(merge([...g, b]), f, k)); const e = edging(pts, 0.03, t / 2 + 0.012), e2 = edging(pts, 0.03, 0); e2.rotateY(Math.PI); e2.translate(0, 0, -t / 2 - 0.012); B.add('line', finish(merge([e, e2]), f, k * 1.2));
}
// a flat window or door leaf w x h at (u, y0), at depth d of a frame, turned by a
export function leaf(K, m, f, u, y0, w, h, d = 0, a = 0, hinge = 0) {
  const g = new PlaneGeometry(w, h); g.translate(hinge * w / 2, y0 + h / 2, 0); if (a) g.rotateY(a); g.translate(u - hinge * w / 2, 0, d);
  const x = new Mesh(g, K.mats[m]); x.position.set(f.cx, 0, f.cz); x.rotation.y = Math.atan2(f.nx, f.nz); x.userData.noCollide = true; return x;
}
