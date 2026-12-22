// The great folding shade umbrellas of the courtyard (a07, a08, b07, n13): four over the south court and four over the
// north, each opening to an 18 m square; closed most of the day into eight-sided white spindles with dark chevron
// stripes, a gilded collar and a silver finial, 18.6 m to the tip, on white eight-sided masts with floodlights at the
// neck. Shown closed. The masts' places are measured from a08 and b07.
import { Group, BufferGeometry, Float32BufferAttribute, LatheGeometry, Vector2, CylinderGeometry, BoxGeometry, InstancedMesh, Object3D, MeshStandardMaterial, MeshBasicMaterial, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared } from './context.js';
import { umbrellaSpots } from './umbrella-spots.js';

export const meta = {
  id: 'imam-ali-shrine/umbrellas', name: { fa: 'چترهای سایبان صحن', en: 'Courtyard shade umbrellas' },
  kind: 'prop', place: 'imam-ali-shrine', made: 'code',
  size: { w: 57, d: 65, h: 18.6 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#umbrellas', 'reference photos a07, a08, b07, n13 (SOURCES.md)'],
  budget: { tris: 20000 },
};

export { umbrellaSpots };

// one leaf of the folded membrane: cream, chevrons of dark lines, a small blossom medallion near the middle
// (a07: thin double lines that stand steep and close above, in long pointed fields, and turn to wide chevrons below; three fine
// medallions of cobalt and gold on every other leaf)
function leafTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 2048; const g = c.getContext('2d'); g.scale(2, 2); g.fillStyle = '#f7f2e6'; g.fillRect(0, 0, 256, 1024); g.lineCap = 'round';
  const V = (y, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(10, y + d); g.lineTo(128, y); g.lineTo(246, y + d); g.stroke(); };
  g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 520); g.lineTo(128, 400); g.lineTo(0, 520); g.clip(); for (let y = -900; y < 520; y += 104) { V(y, 900, '#8b8882', 2.2); V(y + 20, 900, '#c0ac8e', 1.2); } g.restore();
  g.save(); g.beginPath(); g.moveTo(0, 528); g.lineTo(128, 408); g.lineTo(256, 528); g.lineTo(256, 1024); g.lineTo(0, 1024); g.clip(); for (let y = 408; y < 1024; y += 34) { V(y, 120, '#8b8882', 2.4); V(y + 9, 120, '#c0ac8e', 1.2); } g.restore();
  g.fillStyle = 'rgba(84,76,62,0.3)'; g.fillRect(0, 0, 7, 1024); g.fillRect(249, 0, 7, 1024); { const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, 'rgba(70,64,54,0)'); q.addColorStop(0.5, 'rgba(70,64,54,0.12)'); q.addColorStop(1, 'rgba(70,64,54,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 1024); }
  const lobed = (x, y, r, k, col, line) => { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * 6.2832, q = r * (0.84 + 0.12 * Math.cos(a * 8) + 0.16 * Math.pow(Math.abs(Math.sin(a)), 12)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * k); } g.closePath(); g.fillStyle = col; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } };
  for (const [y, r] of [[660, 46], [566, 16], [754, 16]]) { lobed(128, y, r + 5, 1.35, '#e9e3d5'); lobed(128, y, r, 1.35, '#3b3a82', '#c98f3c'); lobed(128, y, r * 0.7, 1.35, '#c98f3c', '#e9d9b0'); lobed(128, y, r * 0.42, 1.35, '#3b3a82'); g.fillStyle = '#b5483a'; g.beginPath(); g.arc(128, y, r * 0.14, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// the lamp housings at the neck (a11): tall dark cases of slats
function slats() { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#39434b'; g.fillRect(0, 0, 32, 128); for (let y = 6; y < 122; y += 8) { g.fillStyle = '#1d2327'; g.fillRect(4, y, 24, 3); g.fillStyle = '#5c6970'; g.fillRect(4, y + 3, 24, 2); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }

export function build(ctx) {
  const { M, U } = shared(ctx), g = new Group(); g.name = 'umbrellas';
  // the folded membrane: eight leaves, each a flat face between two ribs, the ribs standing out where the arms bend
  const rows = [[4.9, 0.42], [5.4, 0.75], [7.6, 1.25], [9.6, 1.42], [12.5, 1.2], [15.6, 0.78], [16.6, 0.62]], P = [], T = [], uv = [];
  for (let k = 0; k < 8; k++) for (let j = 0; j < rows.length - 1; j++) {
    const a0 = k / 8 * 6.2832, a1 = (k + 1) / 8 * 6.2832, am = (a0 + a1) / 2, q = (a, [y, r], f) => [Math.cos(a) * r * f, y, Math.sin(a) * r * f], v = (y) => (y - 4.9) / 11.7;
    const [A, B] = [rows[j], rows[j + 1]], pts = [[q(a0, A, 1), 0, v(A[0])], [q(am, A, 0.77), 0.5, v(A[0])], [q(a1, A, 1), 1, v(A[0])], [q(a0, B, 1), 0, v(B[0])], [q(am, B, 0.77), 0.5, v(B[0])], [q(a1, B, 1), 1, v(B[0])]];
    for (const i of [0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5]) { P.push(...pts[i][0]); uv.push(pts[i][1], pts[i][2]); }
  }
  const cone = new BufferGeometry(); cone.setAttribute('position', new Float32BufferAttribute(P, 3)); cone.setAttribute('uv', new Float32BufferAttribute(uv, 2)); cone.computeVertexNormals(); void T;
  const tex = leafTexture(), white = new MeshStandardMaterial({ map: tex, roughness: 0.75, emissive: '#ffe6c0', emissiveMap: tex, emissiveIntensity: 0 });
  const steel = new MeshStandardMaterial({ color: '#e4e0d6', roughness: 0.5 }), dark = new MeshStandardMaterial({ map: slats(), roughness: 0.55, metalness: 0.2 }), lamp = new MeshBasicMaterial({ color: '#c9c7bf', toneMapped: false });
  const mast = new CylinderGeometry(0.34, 0.42, 4.0, 8).translate(0, 2.9, 0), foot = new BoxGeometry(1.15, 0.95, 1.15).translate(0, 0.47, 0);
  const collar = new CylinderGeometry(0.56, 0.66, 0.5, 8).translate(0, 16.8, 0), fin = new LatheGeometry([[0.5, 17.05], [0.16, 17.25], [0.1, 17.4], [0.3, 17.65], [0.1, 17.9], [0.16, 18.0], [0.12, 18.15], [0.001, 18.6]].map(([r, y]) => new Vector2(r, y)), 14);
  const spots = umbrellaSpots(), d = new Object3D(), inst = (geo, mat, n = spots.length) => { const m = new InstancedMesh(geo, mat, n); g.add(m); return m; };
  const all = [inst(cone, white), inst(mast, steel), inst(foot, M.stone), inst(collar, M.goldTrim), inst(fin, M.silver)], box = inst(mergeGeometries([new BoxGeometry(0.56, 1.15, 0.3), new CylinderGeometry(0.28, 0.28, 0.3, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, 0.57, 0)]), dark, spots.length * 4), pane = inst(new BoxGeometry(0.4, 0.26, 0.31), lamp, spots.length * 4);
  spots.forEach(([x, z], i) => {
    d.position.set(x, 0, z); d.rotation.set(0, Math.PI / 8, 0); d.updateMatrix(); for (const m of all) m.setMatrixAt(i, d.matrix);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; d.position.set(x + Math.cos(a) * 0.68, 5.05, z + Math.sin(a) * 0.68); d.rotation.set(0, Math.PI / 2 - a, 0); d.updateMatrix(); box.setMatrixAt(i * 4 + k, d.matrix); d.position.y = 4.68; d.position.x += Math.cos(a) * 0.02; d.position.z += Math.sin(a) * 0.02; d.updateMatrix(); pane.setMatrixAt(i * 4 + k, d.matrix); }
  });
  for (const m of all) m.castShadow = true;
  const off = new Color('#c9c7bf'), on = new Color('#fff0d0');
  g.userData.applyColors = () => { const k = U.uLamp.value; white.emissiveIntensity = 0.3 * k; lamp.color.copy(off).lerp(on, k).multiplyScalar(1 + 1.2 * k); };
  g.userData.posts = spots.map(([x, z]) => [x, z, 0.75]);
  return g;
}
