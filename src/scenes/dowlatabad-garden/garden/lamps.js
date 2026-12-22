// The garden's lights: square iron posts with an arm and a hanging lantern (c36, w01), low spots at the foot of the
// pavilion and along the walks; by night their glow and the pools of light under them (w47, w07).
import { InstancedMesh, Group, MeshStandardMaterial, MeshBasicMaterial, Object3D, CylinderGeometry, PlaneGeometry, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, CanvasTexture, SRGBColorSpace, AdditiveBlending } from 'three';
import { WALK, ZF, FW, TURN, SARDAR, POOL } from '../layout.js';
import { box, merge } from '../geom.js';
import { litPatch } from '../kahgel.js';
import { shared } from '../context.js';

export const meta = {
  id: 'dowlatabad-garden/lamps', name: { fa: 'چراغ‌های باغ', en: 'Garden lamps' }, kind: 'prop', place: 'dowlatabad-garden', made: 'code',
  size: { w: 34, d: 220, h: 3.3 }, sources: ['refs c36, w01 (posts), w47, w07 (night)'], budget: { tris: 9000 },
};
const near = [-30, -21, -12, -3].flatMap((z) => [-1, 1].map((s) => [s * (WALK.d + 1.1), z, s])), far = []; for (let z = TURN + 8; z < SARDAR.z - 8; z += 11) for (const s of [-1, 1]) far.push([s * 7.5, z, s]);
export const LAMPS = [...near, ...[-1, 1].flatMap((s) => [[s * 16.4, ZF + 5, s], [s * 16.4, ZF - 9, s]]), ...far];
const radial = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [t, k] of stops) r.addColorStop(t, k); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };
export function build(ctx) {
  const { U } = shared(ctx), G = new Group(), o = new Object3D(), H = 3.0, A = -0.72;
  const post = merge([box(-0.035, 0.035, 0, H, -0.035, 0.035), box(A - 0.03, 0.035, H - 0.06, H, -0.025, 0.025), box(A - 0.006, A + 0.006, H - 0.3, H - 0.05, -0.006, 0.006), box(A - 0.13, A + 0.13, H - 0.36, H - 0.3, -0.13, 0.13), box(A - 0.1, A + 0.1, H - 0.72, H - 0.68, -0.1, 0.1)]);
  const im = new MeshStandardMaterial({ color: 0x1f1c1a, roughness: 0.6, metalness: 0.4 }); litPatch(im, U, 'iron', 0.2);
  const gm = new MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.2, emissive: 0xffd092, emissiveIntensity: 0, transparent: true, opacity: 0.8 });
  const posts = new InstancedMesh(post, im, LAMPS.length), glass = new InstancedMesh(new CylinderGeometry(0.1, 0.08, 0.32, 8).translate(A, H - 0.52, 0), gm, LAMPS.length), glow = [], spots = [];
  LAMPS.forEach(([x, z, s], i) => { o.position.set(x, 0, z); o.rotation.set(0, s > 0 ? 0 : Math.PI, 0); o.scale.set(1, 1, 1); o.updateMatrix(); posts.setMatrixAt(i, o.matrix); glass.setMatrixAt(i, o.matrix); glow.push(x + A * s, H - 0.52, z); spots.push([x + A * s, z, 6]); });
  posts.castShadow = true; G.add(posts, glass);
  const low = []; for (const s of [-1, 1]) { for (const x of [2.9, FW / 2 + 0.1]) low.push([s * x, ZF + 1.0]); low.push([s * 9.6, ZF - 2.2], [s * 12.9, ZF - 5.4]); for (let z = -34; z < TURN; z += 6.4) low.push([s * (WALK.b - 0.25), z]); }
  const bm = new InstancedMesh(new CylinderGeometry(0.08, 0.09, 0.1, 8).translate(0, 0.05, 0), im, low.length); low.forEach(([x, z], i) => { o.position.set(x, 0, z); o.rotation.set(0, 0, 0); o.updateMatrix(); bm.setMatrixAt(i, o.matrix); glow.push(x, 0.14, z); spots.push([x, z, 2]); }); G.add(bm);
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(glow, 3));
  const gl = new PointsMaterial({ map: radial([[0, 'rgba(255,250,235,1)'], [0.1, 'rgba(255,236,195,.8)'], [0.3, 'rgba(255,205,130,.28)'], [0.6, 'rgba(255,180,100,.08)'], [1, 'rgba(255,160,80,0)']]), size: 2.6, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 }), pts = new Points(pg, gl); pts.frustumCulled = false; pts.renderOrder = 5; G.add(pts);
  const lm = new MeshBasicMaterial({ map: radial([[0, 'rgba(255,205,140,.8)'], [0.5, 'rgba(255,175,95,.25)'], [1, 'rgba(255,150,70,0)']]), transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 });
  const lp = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), lm, spots.length); spots.forEach(([x, z, k], i) => { o.position.set(x, 0.016, z); o.scale.set(k, 1, k); o.updateMatrix(); lp.setMatrixAt(i, o.matrix); }); lp.userData.noCollide = true; G.add(lp);
  G.userData.noMirror = [lp];
  G.userData.applyColors = () => { const l = U.uLamp.value; gm.emissiveIntensity = 3 * l; gl.opacity = 0.85 * l; lm.opacity = 0.4 * l; pts.visible = lp.visible = l > 0.02; };
  return G;
}
