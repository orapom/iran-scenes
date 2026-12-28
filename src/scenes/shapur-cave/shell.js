// The front hall: one skin of rock from the mouth over the statue to the passage behind it. Where photos see it, its shape is measured: twenty
// of them, their cameras solved, compared through the surface (gen/survey/); elsewhere it follows the measured rock's pattern. Colours by rule
// after traced zones and runs (gen/skin.py); its light is baked.
import { DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import data from './data/front.js';
import { build as rock } from './rock.js';
import { shared, sheet } from './shared.js';
export const meta = {
  id: 'shapur-cave/shell', name: { fa: 'دهانه و تالار پیشین غار', en: 'Mouth and front hall of the cave' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/skin.py',
  size: { w: 44, d: 58, h: 26 }, sources: ['places/shapur-cave/NOTES.md#survey', 'places/shapur-cave/NOTES.md#cave'], budget: { tris: 155000 },
};
export function build(ctx) {
  const g = new Group(), s = shared(ctx); g.name = 'shell';
  const m = new Mesh(sheet(data, s.phone ? 2 : 1), rock(ctx, { kind: 'skin' })); m.name = 'rock'; m.userData.noCollide = true; g.add(m);
  // what stops the walker: the same skin, coarse and unseen
  const c = new Mesh(sheet(data, 4), new MeshBasicMaterial({ visible: false, side: DoubleSide })); c.name = 'shell-solid'; g.add(c); g.userData.solid = c;
  // the measured skin at a point of the west wall (for what is carved there)
  const p = m.geometry.attributes.position; g.userData.wallX = (y, z, a = 0.35, b = 0.35) => { const t = []; for (let i = 0; i < p.count; i++) if (p.getX(i) < -8 && Math.abs(p.getY(i) - y) < a && Math.abs(p.getZ(i) - z) < b) t.push(p.getX(i)); return t.length ? t.sort((u, v) => u - v)[Math.floor(t.length * 0.6)] : -13.7; };
  g.userData.skin = m.geometry; return g;
}
