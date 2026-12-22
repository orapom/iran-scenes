// The clipped evergreen hedges along the pine avenue (itto-14, tripyar-09, img-02): flat sides and a softly rounded top,
// close small leaves, a dark inside. A dark core with leaf sprays set on its surface, in lengths that are culled apart.
import { BoxGeometry, CanvasTexture, Color, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { leafTexture, windMaterial } from './planting.js';

export const meta = {
  id: 'akbarieh-garden/hedge', name: { fa: 'پرچین‌های هرس‌شده', en: 'Clipped avenue hedges' },
  kind: 'plant', place: 'akbarieh-garden', made: 'code', size: { w: 12, d: 0.95, h: 1.3 },
  sources: ['places/akbarieh-garden/NOTES.md#the-garden-beyond-the-court', 'refs/itto-14.jpg', 'refs/tripyar-09.jpg'],
  budget: { tris: 60000 },
};
const TONES = [0xb4d25c, 0xa4c552, 0x92b548, 0xc4dc6c, 0x7f9f40, 0xd2e67e];

// the shaded leaves deep inside: small overlapping leaf shapes, dark to mid green
function thicket(r) {
  const k = document.createElement('canvas'), ctx = k.getContext('2d'); k.width = k.height = 256;
  ctx.fillStyle = 'rgb(34,46,20)'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = 30 + (i / 1500) * 62 + r() * 26, x = r() * 256, y = r() * 256, a = r() * 6.28;
    ctx.fillStyle = `rgb(${v * 0.78 | 0},${v | 0},${v * 0.36 | 0})`;
    for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) if (Math.abs(x + dx - 128) < 140 && Math.abs(y + dy - 128) < 140) { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 6, 2.8, a, 0, 6.3); ctx.fill(); }
  }
  const t = new CanvasTexture(k); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; return t;
}

// runs: [{ x, z0, z1, w, h }] along z, or [{ z, x0, x1, w, h }] along x; ground(x, z): the height underfoot
export function hedges(runs, { rng, clock, ground = () => 0, density = 26 }) {
  const group = new Group(), r = rng(7117);
  group.name = 'Clipped hedges';
  const leaf = windMaterial(leafTexture(r), clock, 0xeef2e0, 0.05, true);
  leaf.alphaTest = 0.3;
  const core = new MeshStandardMaterial({ name: 'Hedge inside', map: thicket(r), color: 0xffffff, roughness: 1 });
  const card = new PlaneGeometry(1, 1), o = new Object3D(), c = new Color(), LEN = 10;
  for (const run of runs) {
    const alongX = run.x0 !== undefined, a0 = alongX ? run.x0 : run.z0, a1 = alongX ? run.x1 : run.z1;
    const n = Math.max(1, Math.round((a1 - a0) / LEN)), L = (a1 - a0) / n, w = run.w ?? 0.95, h = run.h ?? 1.3;
    for (let k = 0; k < n; k++) {
      const mid = a0 + (k + 0.5) * L, y = alongX ? ground(mid, run.z) : ground(run.x, mid);
      const slope = alongX ? 0 : (ground(run.x, mid + L / 2) - ground(run.x, mid - L / 2)) / L;
      const part = new Group();
      part.position.set(alongX ? mid : run.x, y, alongX ? run.z : mid);
      part.rotation.set(-Math.atan(slope), 0, 0);
      const inner = new Mesh(new BoxGeometry(alongX ? L : w - 0.34, h - 0.2, alongX ? w - 0.34 : L), core);
      { const q = inner.geometry.attributes, U = q.uv, P = q.position, N = q.normal;
        for (let i = 0; i < U.count; i++) { const X = Math.abs(N.getX(i)) > 0.5, Y = Math.abs(N.getY(i)) > 0.5; U.setXY(i, (X ? P.getZ(i) : P.getX(i)) / 0.9, (Y ? P.getZ(i) : P.getY(i)) / 0.9); } }
      inner.position.y = (h - 0.2) / 2;
      const e0 = k === 0 ? 0.18 : 0, e1 = k === n - 1 ? 0.18 : 0; inner.scale[alongX ? 'x' : 'z'] = (L - e0 - e1) / L; inner.position[alongX ? 'x' : 'z'] = (e0 - e1) / 2; inner.castShadow = inner.receiveShadow = true;
      part.add(inner);
      const count = Math.round(L * (2 * h + w) * density), mesh = new InstancedMesh(card, leaf, count);
      for (let i = 0; i < count; i++) {
        const u = (r() - 0.5) * (L + 0.1), pick = r() * (2 * h + w);
        // the surface: up one side, over the rounded shoulder, down the other
        const swell = 0.045 * Math.sin((mid + u) * 1.7 + run.w) + 0.035 * Math.sin((mid + u) * 4.3);
        let v, yy, nx, ny;
        if (pick < 2 * h) { const s = pick < h ? -1 : 1; yy = Math.max(0.06, r() * h); const round = Math.max(0, yy - h + 0.22); v = s * (w / 2 + swell - round * round * 2.4); nx = s; ny = round * 3 + 0.1; }
        else { v = (r() - 0.5) * (w - 0.1); yy = h + swell - Math.max(0, Math.abs(v) - w / 2 + 0.2) ** 2 * 2.4; nx = v * 0.6; ny = 1; }
        const size = 0.24 + r() * 0.16;
        o.position.set(alongX ? u : v, yy, alongX ? v : u);
        o.lookAt(o.position.x + (alongX ? (r() - 0.5) * 0.9 : nx), o.position.y + ny + (r() - 0.5) * 0.8, o.position.z + (alongX ? nx : (r() - 0.5) * 0.9));
        o.rotateZ(r() * 6.28);
        o.scale.setScalar(size); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
        const lit = 0.62 + 0.38 * Math.min(1, yy / h) + (r() - 0.5) * 0.16;
        mesh.setColorAt(i, c.set(TONES[Math.floor(r() * TONES.length)]).multiplyScalar(lit * 1.5));
      }
      // the clipped ends of a run
      for (const end of [k === 0 ? -1 : 0, k === n - 1 ? 1 : 0]) if (end) {
        const cap = new InstancedMesh(card, leaf, Math.round(w * h * density * 1.6));
        for (let i = 0; i < cap.count; i++) {
          const v = (r() - 0.5) * w, yy = 0.05 + r() * (h - 0.05), e = end * (L / 2 + 0.02 - 0.3 * Math.max(0, yy - h + 0.2));
          o.position.set(alongX ? e : v, yy, alongX ? v : e);
          o.lookAt(o.position.x + (alongX ? end : (r() - 0.5) * 0.9), yy + (r() - 0.3) * 0.8, o.position.z + (alongX ? (r() - 0.5) * 0.9 : end)); o.rotateZ(r() * 6.28);
          o.scale.setScalar(0.24 + r() * 0.16); o.updateMatrix(); cap.setMatrixAt(i, o.matrix);
          cap.setColorAt(i, c.set(TONES[Math.floor(r() * TONES.length)]).multiplyScalar(1.5 * (0.62 + 0.38 * yy / h)));
        }
        cap.receiveShadow = true; cap.computeBoundingSphere(); part.add(cap);
      }
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      part.add(mesh); group.add(part);
    }
  }
  group.traverse((q) => q.layers.set(1));
  return group;
}

export function build(ctx) {
  const clock = { value: 0 }, g = hedges([{ x: 0, z0: -6, z1: 6, w: 0.95, h: 1.3 }], { rng: ctx.rng, clock });
  g.traverse((q) => q.layers.enable(0));
  g.userData.update = (t) => { clock.value = t; };
  return g;
}
