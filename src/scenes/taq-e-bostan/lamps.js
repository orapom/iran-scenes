// The park's lamp posts along the walk and up the slope: a slim dark pole, an arm ring and a frosted globe that glows at night.
import { Group, CylinderGeometry, SphereGeometry, Mesh, MeshStandardMaterial, MeshBasicMaterial, Sprite, SpriteMaterial, AdditiveBlending, Color, MathUtils } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glowTexture } from '../../tex.js';
import { LAMPS, POLE } from './context.js';
import { groundY } from './ground.js';
export const meta = {
  id: 'taq-e-bostan/lamps', name: { fa: 'چراغ‌های گذر', en: 'Lamp posts' }, kind: 'prop', place: 'taq-e-bostan', made: 'code',
  size: { w: 140, d: 25, h: 4.6 }, sources: ['refs itto-taqe-bostan-rock-reliefs-2021, wm-10'], budget: { tris: 3000 },
};
export function build() {
  const g = new Group(), gt = glowTexture(), globes = [], dark = new MeshStandardMaterial({ color: 0x2b2e2c, roughness: 0.55, metalness: 0.5 });
  const cyl = (a, b, h, y) => { const c = new CylinderGeometry(a, b, h, 10); c.translate(0, y + h / 2, 0); return c; }, pole = mergeGeometries([cyl(0.1, 0.15, 0.6, 0), cyl(0.045, 0.07, POLE - 0.7, 0.6), cyl(0.12, 0.06, 0.12, POLE - 0.25)]);
  for (const m of LAMPS) {
    const y = groundY(m.x, m.z), p = new Mesh(pole, dark); p.position.set(m.x, y - 0.05, m.z); p.castShadow = true;
    const gm = new MeshBasicMaterial(), s = new Mesh(new SphereGeometry(0.21, 16, 12), gm), c = new Color(...m.col); s.position.set(m.x, y + POLE, m.z);
    const sp = new Sprite(new SpriteMaterial({ map: gt, color: c, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false })); sp.scale.setScalar(3); sp.position.copy(s.position); g.add(p, s, sp); globes.push({ gm, c, sp });
  }
  const off = new Color(0.62, 0.62, 0.59);
  g.userData.applyColors = (col, night) => { const n = MathUtils.smoothstep(night, 0.3, 1); for (const q of globes) { q.gm.color.copy(q.c).multiplyScalar(0.3 + n * 2.2).lerp(off, 1 - n); q.sp.visible = n > 0.04; q.sp.material.opacity = n * 0.75; } };
  g.userData.posts = LAMPS.map((m) => [m.x, m.z, 0.2]); return g;
}
