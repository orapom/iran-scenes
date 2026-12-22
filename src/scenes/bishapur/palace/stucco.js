// The 64 niches' stucco frames, complete state only: a pair of slim pilasters, a round archivolt and a sill, in the
// colours whose traces are published for the palace's stucco (red, yellow and black on white), and a painted meander
// band above them (leaf scrolls and meanders are the published motifs; where the band ran is not known). By night an oil lamp in
// every second niche. What the frames carried in detail is not known: they stay plain.
import { Group, InstancedMesh, Matrix4, CanvasTexture, RepeatWrapping, SRGBColorSpace, Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry, SphereGeometry, AdditiveBlending } from 'three';
import { buffer, archY } from './masonry.js';
import { hallNiches, NICHE, SQ, ARM } from './plan.js';

export const meta = {
  id: 'bishapur/palace-stucco', name: { fa: 'قاب‌های گچ‌بری تاقچه‌ها (بازسازی)', en: 'The niches\' stucco frames (reconstruction)' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 1.24, d: 0.1, h: 2.9 },
  sources: ['places/bishapur/NOTES.md#palace (paint traces; leaf scrolls and meanders)', 'f110'],
  budget: { tris: 30000 },
};

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-stucco';
  const D = 0.72, white = [0.95 * D, 0.92 * D, 0.84 * D], red = [0.46 * D, 0.12 * D, 0.07 * D], yel = [0.75 * D, 0.5 * D, 0.13 * D], blk = [0.07, 0.06, 0.05];
  // one frame: x across, y up, +z out of the wall
  const B = buffer(), w = NICHE.w / 2, sp = NICHE.spring;
  B.box(-w - 0.2, NICHE.sill - 0.14, 0, w + 0.2, NICHE.sill, 0.09, white); B.box(-w - 0.2, NICHE.sill - 0.18, 0, w + 0.2, NICHE.sill - 0.14, 0.06, red);
  for (const s of [-1, 1]) {
    const a = s > 0 ? w + 0.02 : -w - 0.18, b = a + 0.16;
    B.box(a, NICHE.sill, 0, b, sp, 0.06, white); B.box(a + 0.055, NICHE.sill + 0.12, 0.06, b - 0.055, sp - 0.12, 0.068, yel);
    B.box(a - 0.02, sp, 0, b + 0.02, sp + 0.08, 0.085, red);
  }
  for (let k = 0; k < 16; k++) for (const [r0, r1, z, c] of [[0.02, 0.09, 0.05, white], [0.09, 0.13, 0.062, red], [0.13, 0.19, 0.055, yel], [0.19, 0.215, 0.05, blk]]) {
    const t0 = Math.PI * k / 16, t1 = Math.PI * (k + 1) / 16, p = (t, r) => [Math.cos(t) * (w + r), sp + 0.08 + Math.sin(t) * (NICHE.rise + r), z];
    B.quad(p(t0, r0), p(t1, r0), p(t1, r1), p(t0, r1), [0, 0, 1], c);
  }
  const N = hallNiches(), proto = B.mesh(ctx.paint, ''), im = new InstancedMesh(proto.geometry, ctx.paint, N.length), M = new Matrix4();
  const place = (q, u, y, out) => { const nx = q.axis === 'z' ? -q.dir : 0, nz = q.axis === 'x' ? -q.dir : 0; return M.set(nz, 0, nx, q.axis === 'z' ? q.c + nx * out : q.u + nz * u, 0, 1, 0, y, -nx, 0, nz, q.axis === 'x' ? q.c + nz * out : q.u - nx * u, 0, 0, 0, 1); };
  N.forEach((q, i) => im.setMatrixAt(i, place(q, 0, 0, 0.002))); im.receiveShadow = true; im.name = 'palace-niche-frames'; im.userData.noCollide = true; G.add(im);
  // the meander band round the cross, over the niches
  const S = 128, cv = document.createElement('canvas'); cv.width = S; cv.height = S; const g = cv.getContext('2d');
  g.fillStyle = '#e3dac5'; g.fillRect(0, 0, S, S); g.fillStyle = '#8f3423'; g.fillRect(0, 4, S, 9); g.fillRect(0, S - 13, S, 9); g.strokeStyle = '#2a2320'; g.lineWidth = 9; g.lineJoin = 'miter';
  g.beginPath(); g.moveTo(-6, 100); g.lineTo(20, 100); g.lineTo(20, 28); g.lineTo(100, 28); g.lineTo(100, 82); g.lineTo(56, 82); g.lineTo(56, 56); g.moveTo(20, 100); g.moveTo(100, 82); g.moveTo(20, 100); g.lineTo(134, 100); g.stroke();
  const tx = new CanvasTexture(cv); tx.wrapS = RepeatWrapping; tx.colorSpace = SRGBColorSpace; tx.anisotropy = 8;
  const P = [], Nn = [], U = [], y0 = 4.0, y1 = 4.42, X = SQ.x, Z = SQ.z, A = ARM;
  const pts = [[X, -A.w], [A.x, -A.w], [A.x, A.w], [X, A.w], [X, Z], [A.wz, Z], [A.wz, A.z], [-A.wz, A.z], [-A.wz, Z], [-X, Z], [-X, A.w], [-A.x, A.w], [-A.x, -A.w], [-X, -A.w], [-X, -Z], [-A.wz, -Z], [-A.wz, -A.z], [A.wz, -A.z], [A.wz, -Z], [X, -Z]];
  pts.forEach(([ax, az], i) => {
    const [bx, bz] = pts[(i + 1) % pts.length], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l, n = [nx, 0, nz], o = 0.012, end = Math.abs(ax) === A.x && Math.abs(bx) === A.x || Math.abs(az) === A.z && Math.abs(bz) === A.z;
    // (broken at the doors in the arms' ends)
    for (const [s0, s1] of end ? [[0, l / 2 - 0.95], [l / 2 + 0.95, l]] : [[0, l]]) {
      const p = (s) => [ax + (bx - ax) * s / l + nx * o, az + (bz - az) * s / l + nz * o], [px, pz] = p(s0), [qx, qz] = p(s1), k = 1 / (y1 - y0);
      P.push(px, y0, pz, qx, y0, qz, qx, y1, qz, px, y0, pz, qx, y1, qz, px, y1, pz); U.push(s0 * k, 0, s1 * k, 0, s1 * k, 1, s0 * k, 0, s1 * k, 1, s0 * k, 1); for (let j = 0; j < 6; j++) Nn.push(...n);
    }
  });
  const bg = new BufferGeometry(); bg.setAttribute('position', new Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new Float32BufferAttribute(Nn, 3)); bg.setAttribute('uv', new Float32BufferAttribute(U, 2));
  const bm = new Mesh(bg, new MeshStandardMaterial({ map: tx, roughness: 0.95, side: 2, color: 0xffffff })); bm.receiveShadow = true; bm.userData.noCollide = true; bm.name = 'palace-meander'; G.add(bm);
  // the lamps by night: a flame and its glow on the niche's back
  const fl = new MeshBasicMaterial({ color: 0x000000 }), c2 = document.createElement('canvas'); c2.width = c2.height = 64; const h = c2.getContext('2d'), rg = h.createRadialGradient(32, 40, 2, 32, 34, 32); rg.addColorStop(0, 'rgba(255,190,100,1)'); rg.addColorStop(0.35, 'rgba(230,120,40,.5)'); rg.addColorStop(1, 'rgba(120,40,10,0)'); h.fillStyle = rg; h.fillRect(0, 0, 64, 64);
  const gt = new CanvasTexture(c2); gt.colorSpace = SRGBColorSpace; const gm = new MeshBasicMaterial({ map: gt, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0, side: 2 });
  const lit = N.filter((_, i) => (i >> 2) % 2 === 0), f = new InstancedMesh(new SphereGeometry(0.035, 6, 6), fl, lit.length), gl = new InstancedMesh(new PlaneGeometry(NICHE.w * 0.98, 1.9), gm, lit.length), gw = new InstancedMesh(new PlaneGeometry(6.2, 6.4), gm, lit.length);
  lit.forEach((q, i) => { f.setMatrixAt(i, place(q, 0, NICHE.sill + 0.12, -0.2)); gl.setMatrixAt(i, place(q, 0, NICHE.sill + 0.96, -NICHE.d + 0.02)); gw.setMatrixAt(i, place(q, 0, NICHE.sill + 1.2, 0.03)); });
  // and on the floor before it
  const gf = new InstancedMesh(new PlaneGeometry(5, 5).rotateX(-Math.PI / 2), gm, lit.length); lit.forEach((q, i) => gf.setMatrixAt(i, place(q, 0, 0.03, 0.9)));
  for (const m of [f, gl, gw, gf]) { m.userData.noCollide = true; m.visible = false; G.add(m); }
  G.userData.applyColors = (col, night) => { const on = night > 0.05; for (const m of [f, gl, gw, gf]) m.visible = on; fl.color.setRGB(2.2 * night, 1.3 * night, 0.5 * night); gm.opacity = 0.5 * night; };
  void archY;
  return G;
}
