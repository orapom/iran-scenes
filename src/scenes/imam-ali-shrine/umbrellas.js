// The great folding shade umbrellas of the courtyard (a07, a08, b07, n13): four over the south court and four over the
// north, each opening to an 18 m square; closed most of the day into eight-sided white spindles with dark chevron
// stripes, a gilded collar and a silver finial, 18.6 m to the tip, on white eight-sided masts with floodlights at the
// neck. Shown closed. The masts' places are measured from a08 and b07.
import { Group, BufferGeometry, Float32BufferAttribute, LatheGeometry, Vector2, CylinderGeometry, BoxGeometry, InstancedMesh, Object3D, MeshStandardMaterial, MeshBasicMaterial, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/umbrellas', name: { fa: 'چترهای سایبان صحن', en: 'Courtyard shade umbrellas' },
  kind: 'prop', place: 'imam-ali-shrine', made: 'code',
  size: { w: 57, d: 65, h: 18.6 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#umbrellas', 'reference photos a07, a08, b07, n13 (SOURCES.md)'],
  budget: { tris: 20000 },
};

export const umbrellaSpots = () => [-31, 31].flatMap((z) => [-13, 5, 23, 41].map((x) => [x, z]));

// one leaf of the folded membrane: cream, chevrons of dark lines, a small blossom medallion near the middle
function leafTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#f1ebdc'; g.fillRect(0, 0, 256, 1024); g.strokeStyle = '#8f8a7e'; g.lineWidth = 4;
  for (let y = -120; y < 1024; y += 46) { g.beginPath(); g.moveTo(14, y + 110); g.lineTo(122, y); g.moveTo(242, y + 110); g.lineTo(134, y); g.stroke(); }
  g.fillStyle = 'rgba(90,84,70,0.25)'; g.fillRect(0, 0, 8, 1024); g.fillRect(248, 0, 8, 1024);
  for (const [y, r] of [[560, 40], [470, 16], [650, 16]]) { g.fillStyle = '#e9e2d2'; g.beginPath(); g.ellipse(128, y, r * 1.2, r * 1.35, 0, 0, 7); g.fill(); g.fillStyle = '#4b5796'; g.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.283, k = r * (0.8 + 0.2 * Math.cos(a * 4)); g.lineTo(128 + Math.cos(a) * k, y + Math.sin(a) * k * 1.15); } g.fill(); g.fillStyle = '#c98a4a'; g.beginPath(); g.arc(128, y, r * 0.45, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function build(ctx) {
  const { M, U } = shared(ctx), g = new Group(); g.name = 'umbrellas';
  // the folded membrane: eight leaves, each a flat face between two ribs, the ribs standing out where the arms bend
  const rows = [[4.9, 0.42], [5.4, 0.75], [7.6, 1.25], [9.6, 1.42], [12.5, 1.2], [15.6, 0.78], [16.6, 0.62]], P = [], T = [], uv = [];
  for (let k = 0; k < 8; k++) for (let j = 0; j < rows.length - 1; j++) {
    const a0 = k / 8 * 6.2832, a1 = (k + 1) / 8 * 6.2832, am = (a0 + a1) / 2, q = (a, [y, r], f) => [Math.cos(a) * r * f, y, Math.sin(a) * r * f], v = (y) => (y - 4.9) / 11.7;
    const [A, B] = [rows[j], rows[j + 1]], pts = [[q(a0, A, 1), 0, v(A[0])], [q(am, A, 0.84), 0.5, v(A[0])], [q(a1, A, 1), 1, v(A[0])], [q(a0, B, 1), 0, v(B[0])], [q(am, B, 0.84), 0.5, v(B[0])], [q(a1, B, 1), 1, v(B[0])]];
    for (const i of [0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5]) { P.push(...pts[i][0]); uv.push(pts[i][1], pts[i][2]); }
  }
  const cone = new BufferGeometry(); cone.setAttribute('position', new Float32BufferAttribute(P, 3)); cone.setAttribute('uv', new Float32BufferAttribute(uv, 2)); cone.computeVertexNormals(); void T;
  const tex = leafTexture(), white = new MeshStandardMaterial({ map: tex, roughness: 0.75, emissive: '#ffe6c0', emissiveMap: tex, emissiveIntensity: 0 });
  const steel = new MeshStandardMaterial({ color: '#e4e0d6', roughness: 0.5 }), dark = new MeshStandardMaterial({ color: '#3b3b3a', roughness: 0.6 }), lamp = new MeshBasicMaterial({ color: '#c9c7bf', toneMapped: false });
  const mast = new CylinderGeometry(0.34, 0.42, 4.0, 8).translate(0, 2.9, 0), foot = new BoxGeometry(1.15, 0.95, 1.15).translate(0, 0.47, 0);
  const collar = new CylinderGeometry(0.56, 0.66, 0.5, 8).translate(0, 16.8, 0), fin = new LatheGeometry([[0.5, 17.05], [0.16, 17.25], [0.1, 17.4], [0.3, 17.65], [0.1, 17.9], [0.16, 18.0], [0.12, 18.15], [0.001, 18.6]].map(([r, y]) => new Vector2(r, y)), 14);
  const spots = umbrellaSpots(), d = new Object3D(), inst = (geo, mat, n = spots.length) => { const m = new InstancedMesh(geo, mat, n); g.add(m); return m; };
  const all = [inst(cone, white), inst(mast, steel), inst(foot, M.stone), inst(collar, M.goldTrim), inst(fin, M.silver)], box = inst(new BoxGeometry(0.5, 0.9, 0.16), dark, spots.length * 4), pane = inst(new BoxGeometry(0.42, 0.34, 0.18), lamp, spots.length * 4);
  spots.forEach(([x, z], i) => {
    d.position.set(x, 0, z); d.rotation.set(0, Math.PI / 8, 0); d.updateMatrix(); for (const m of all) m.setMatrixAt(i, d.matrix);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; d.position.set(x + Math.cos(a) * 0.68, 5.05, z + Math.sin(a) * 0.68); d.rotation.set(0, Math.PI / 2 - a, 0); d.updateMatrix(); box.setMatrixAt(i * 4 + k, d.matrix); d.position.y = 4.85; d.position.x += Math.cos(a) * 0.02; d.position.z += Math.sin(a) * 0.02; d.updateMatrix(); pane.setMatrixAt(i * 4 + k, d.matrix); }
  });
  for (const m of all) m.castShadow = true;
  const off = new Color('#c9c7bf'), on = new Color('#fff0d0');
  g.userData.applyColors = () => { const k = U.uLamp.value; white.emissiveIntensity = 0.3 * k; lamp.color.copy(off).lerp(on, k).multiplyScalar(1 + 1.2 * k); };
  g.userData.posts = spots.map(([x, z]) => [x, z, 0.75]);
  return g;
}
