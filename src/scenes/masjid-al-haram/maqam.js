// Maqam Ibrahim: the gilded case in front of the Kaaba's door face (plan.js). From the close photos (r18, arcades-17, -18,
// -19, -25): an eight-sided plinth of white marble; on it the case of polished brass, its broad corner posts leaning a little
// inward, on every side a sunk panel with a pointed arch filled by a net of interlocked rings and leaf scrolls in the
// corners above, dark glass behind; a plain cornice, a sloping roof, a low eight-sided collar, a tall round dome and a
// knobbed crescent. About 3.1 m tall in all. What it holds is not shown (behind the net the glass reads dark).
import { Group, Mesh, TorusGeometry, CanvasTexture, SRGBColorSpace, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute } from 'three';
import { MAQAM } from './plan.js';
import { merge, turned } from './arcade-geo.js';

export const meta = {
  id: 'masjid-al-haram/maqam', name: { fa: 'مقام ابراهیم', en: 'Maqam Ibrahim' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 1.7, d: 1.7, h: 3.1 }, sources: ['places/masjid-al-haram/NOTES.md#maqam', 'places/masjid-al-haram/notes/arcades.md#maqam'], budget: { tris: 1500 },
};

// one side: white where there is metal
function netTexture() {
  const W = 256, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), arch = (o) => { g.beginPath(); g.moveTo(22 + o, H); g.lineTo(22 + o, 200); g.quadraticCurveTo(24 + o, 104 + o, W / 2, 62 + o * 1.3); g.quadraticCurveTo(W - 24 - o, 104 + o, W - 22 - o, 200); g.lineTo(W - 22 - o, H); g.closePath(); };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
  g.save(); arch(6); g.clip(); g.lineWidth = 5; for (let y = 0, k = 0; y < H + 60; y += 31, k++) for (let x = (k % 2) * 20 - 20; x < W + 40; x += 40) { g.beginPath(); g.ellipse(x, y, 17, 29, 0, 0, 7); g.stroke(); } g.restore();
  g.lineWidth = 11; arch(4); g.stroke();
  for (const s of [1, -1]) { g.save(); g.translate(W / 2, 0); g.scale(s, 1); g.lineWidth = 8; g.beginPath(); g.moveTo(4, 44); g.bezierCurveTo(40, 8, 60, 62, 84, 50); g.bezierCurveTo(116, 34, 96, 6, 76, 22); g.moveTo(84, 50); g.bezierCurveTo(110, 66, 92, 104, 108, 140); g.stroke(); for (const [x, y, a] of [[30, 30, 0.6], [58, 26, -0.7], [106, 78, 1.2], [92, 96, 0.4], [110, 24, -0.3]]) { g.beginPath(); g.ellipse(x, y, 12, 6, a, 0, 7); g.fill(); } g.restore(); }
  g.lineWidth = 12; g.strokeRect(5, 5, W - 10, H - 10);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function build(M) {
  const G = new Group(); G.name = 'maqam'; G.position.set(MAQAM.x, 0, MAQAM.z);
  const oct = Math.PI / 8, y0 = 0.86, y1 = 2.2, r0 = 0.72, r1 = 0.67, lathe = (p, n = 8) => { const g = turned(p, n); if (n === 8) g.rotateY(oct); const q = g.toNonIndexed(); if (n === 8) q.computeVertexNormals(); return q; };
  const ped = new Mesh(lathe([[0.9, 0], [0.9, 0.1], [0.86, 0.12], [0.86, y0 - 0.12], [0.84, y0 - 0.1], [0.84, y0], [0, y0]]), M.marble); ped.castShadow = ped.receiveShadow = true; G.add(ped);
  // the sides: the net between two corner posts, 4 cm in front of the dark glass
  const side = (R0, R1, half, u) => { const pos = [], uv = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), P = (R, x, y) => [c * R * Math.cos(oct) - s * x, y, s * R * Math.cos(oct) + c * x], h0 = R0 * Math.sin(oct) * half, h1 = R1 * Math.sin(oct) * half, A = P(R0, -h0, y0 + 0.06), B = P(R0, h0, y0 + 0.06), C = P(R1, h1, y1 - 0.04), D = P(R1, -h1, y1 - 0.04); pos.push(...A, ...C, ...B, ...A, ...D, ...C); uv.push(0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1); } void u; const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
  const caseMat = new MeshStandardMaterial({ color: 0x2c2413, metalness: 0.3, roughness: 0.12, envMap: M.env.day, envMapIntensity: 0.8, emissive: 0xffd48a, emissiveIntensity: 0 });
  caseMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= 0.6;'); };
  const net = new MeshStandardMaterial({ color: 0xd9ae5e, metalness: 1, roughness: 0.32, envMap: M.env.day, envMapIntensity: 1.1, alphaMap: netTexture(), alphaTest: 0.45 }); M.envMats.push(caseMat, net);
  const glass = new Mesh(side(r0 - 0.03, r1 - 0.03, 1, 0), caseMat), grille = new Mesh(side(r0 + 0.004, r1 + 0.004, 0.8, 1), net); G.add(glass, grille);
  // the corner posts, the foot, the cornice and roof, the collar, the dome and the crescent
  const posts = []; for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, q = turned([[0.075, y0], [0.07, y1]], 6), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const f = (p.getY(i) - y0) / (y1 - y0), R = r0 + (r1 - r0) * f - 0.05; p.setXYZ(i, p.getX(i) + Math.cos(a) * R, p.getY(i), p.getZ(i) + Math.sin(a) * R); } q.computeVertexNormals(); posts.push(q); }
  const metal = new Mesh(merge([...posts, lathe([[0.77, y0], [0.77, y0 + 0.05], [0.71, y0 + 0.07]]), lathe([[0.67, y1 - 0.06], [0.7, y1 - 0.04], [0.7, y1 + 0.04], [0.67, y1 + 0.07]]), lathe([[0.67, y1 + 0.07], [0.5, y1 + 0.16], [0.36, y1 + 0.27], [0.33, y1 + 0.28]]), lathe([[0.35, y1 + 0.26], [0.35, y1 + 0.35], [0.3, y1 + 0.36]]),
    turned([[0.29, y1 + 0.35], [0.31, y1 + 0.38], [0.31, y1 + 0.53], [0.29, y1 + 0.61], [0.23, y1 + 0.69], [0.13, y1 + 0.745], [0.03, y1 + 0.76]], 24), turned([[0.03, y1 + 0.75], [0.045, y1 + 0.78], [0.015, y1 + 0.8], [0.035, y1 + 0.83], [0.012, y1 + 0.85], [0.024, y1 + 0.875], [0.01, y1 + 0.9], [0, y1 + 0.93]], 8),
    new TorusGeometry(0.05, 0.012, 5, 14, Math.PI * 1.55).rotateZ(Math.PI * 0.725).translate(0, y1 + 0.97, 0)]), M.gold); metal.castShadow = true; G.add(metal);
  G.userData.caseMat = caseMat;
  return G;
}
