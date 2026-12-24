// The three lobed panels over the lower bays of the east face: «بسمه تعالى» and 37:182, 181, 180 from the minaret to the halls, each one dense net of two storeys from rim to rim, drawn stroke by stroke after c2017-4
// (letters/east-hamd.draw, east-salam.draw, east-izza.draw), on navy inside the panel's own stepped rim, which the photo shows a little different at every end.
import { Color, Group, Mesh, MeshStandardMaterial, ShapeGeometry } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { SIDE } from './plan.js';
import { shaped, shapeOf } from './shaped.js';
import HAMD from './letters/east-hamd.far.js';
import SALAM from './letters/east-salam.far.js';
import IZZA from './letters/east-izza.far.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/side-panels', name: { fa: 'سه کتیبهٔ کوچک ضلع شرقی', en: 'The three small panels of the east face' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.28, d: 0, h: 0.31 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photo c2017-4 (SOURCES.md)'], budget: { tris: 200 },
};
const H = 0.31, Y = 5.88;
// the rims in thousandths of the height, clockwise from the left tip
const PANELS = [
  { id: 'east-hamd', z: SIDE.panel.z, u: 3631, far: HAMD, from: () => import('./letters/east-hamd.js'), rim: '10,520 20,430 60,350 130,325 115,245 250,165 300,95 390,0 3260,0 3330,95 3420,190 3475,300 3560,325 3612,420 3628,520 3595,625 3500,680 3500,775 3400,860 3345,940 3270,1000 430,1000 350,950 290,870 200,785 120,700 45,620' },
  { id: 'east-salam', z: SIDE.bays[0], u: 4137, far: SALAM, from: () => import('./letters/east-salam.js'), rim: '8,500 20,410 60,325 140,310 145,190 250,135 330,30 400,0 3700,0 3800,60 3865,150 3895,280 3985,290 4090,350 4130,480 4110,620 4060,690 4000,730 3900,880 3830,970 3760,1000 420,1000 320,930 290,840 210,805 145,720 60,640' },
  { id: 'east-izza', z: SIDE.bays[1], u: 4050, far: IZZA, from: () => import('./letters/east-izza.js'), rim: '0,520 10,340 90,300 110,190 260,130 300,20 400,0 3690,0 3760,130 3850,190 3890,300 3990,350 4045,450 4030,590 3990,670 3900,710 3890,800 3800,860 3750,960 3690,1000 370,1000 290,950 220,880 190,790 120,730 60,680' }];
export function build(ctx) {
  const G = new Group(), edge = new MeshStandardMaterial({ color: new Color('#a58ba0'), roughness: 0.4 }); G.name = 'side-panels';
  for (const p of PANELS) {
    const W = p.u / 1000 * H, L = p.rim.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return [(x / p.u - 0.5) * W, (0.5 - y / 1000) * H]; }), rim = shapeOf(L.map(([x, y]) => [x + Math.sign(x) * 0.007, y + Math.sign(y) * 0.007]));
    const m = inscription(ctx, { from: p.from, far: p.far, id: p.id, look: 'tile', ink: '#eceef4', under: { pale: '#45427a' }, ground: '#1f2050', edge: ['#17183e', 0.0012], width: W, height: H, frame: [], near: 40, calm: 0.16, rough: 0.32, env: 0.4 });
    shaped(m, L, W, H);
    const T = new Group(), r = new Mesh(new ShapeGeometry(rim), edge); r.position.z = -0.002; T.add(r, m); T.rotation.y = Math.PI / 2; T.position.set(SIDE.x + 0.018, Y, p.z); G.add(T);
  }
  return G;
}
