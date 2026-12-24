// The colossal statue of Shapur I, cut from the cave's own rock pillar (about AD 270): as it stands today, broken and set up
// again on two concrete legs in 1958, or (era 'complete') whole, with the metal globe over the crown. One body for both: its shape
// measured from 16 photos whose cameras were solved together (blender/measured.py, NOTES.md "The statue measured"), what no photo shows
// and what is lost modelled in Blender (blender/build.py). Feet on y = 0, facing +z, x = 0 between today's legs.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, TorusGeometry, Uint16BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { skin } from './statue-skin.js';
import { LIGHT, load, lod, show } from './models/load.js';

export const meta = {
  id: 'shapur-cave/statue', name: { fa: 'تندیس شاپور یکم', en: 'Colossal statue of Shapur I' }, kind: 'statue', place: 'shapur-cave',
  made: 'blender', generator: 'src/scenes/shapur-cave/blender/build.py', size: { w: 2.3, d: 1.2, h: 6.75 },
  sources: ['places/shapur-cave/NOTES.md#the-statue-measured'], budget: { tris: 52000 },
};

// where the whole statue stood: on its first feet, which are 0.27 m to his right of the concrete legs of 1958 (NOTES.md "The ground round the feet")
const STAND = -0.27;

// the lost korymbos: hair gathered in thin cloth, made in metal; a ribbed globe 1.5 m high and 1 m wide, tied at its foot
function korymbos(light) {
  const nu = light ? 96 : 224, nv = light ? 28 : 56, P = [], I = [], H = 1.5, R = 0.5;
  for (let j = 0; j <= nv; j++) {
    // a gathered neck, tied, opening into a globe a little taller than wide
    const v = j / nv, y = v * H, t = Math.min(1, Math.max(0, (y - 0.3) / (H - 0.3)));
    const globe = (R - 0.03) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), neck = 0.17 + 0.07 * Math.abs(y - 0.2) / 0.2, r = y < 0.3 ? neck : Math.max(globe, neck * Math.max(0, 1 - t * 5));
    for (let i = 0; i <= nu; i++) {
      // soft folds of the cloth, twisting slightly upward and dying out at the crown of the globe
      const a = (i / nu) * Math.PI * 2, f = a * 7 + 1.1 * t, rib = 0.030 * (Math.abs(Math.sin(f)) - 0.5) * (1 - 0.75 * t) + (0.007 * Math.sin(a * 32 + 5 * t + 1.3 * Math.sin(t * 17 + a * 3)) + 0.012 * Math.sin(a * 5 - 2.2 * t)) * Math.sin(Math.PI * t), q = Math.max(0, r + rib * Math.min(1, r * 6));
      P.push(q * Math.sin(a), y, q * Math.cos(a));
    }
  }
  const w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * w + i; I.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
  const globe = new BufferGeometry(); globe.setAttribute('position', new Float32BufferAttribute(P, 3)); globe.setIndex(new Uint16BufferAttribute(I, 1)); globe.computeVertexNormals();
  // the seam where the turn closes: one normal for both ends
  const n = globe.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * w, b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  const tie = [0.17, 0.23].map((y) => { const g = new TorusGeometry(0.185, 0.028, 8, 40); g.rotateX(Math.PI / 2); g.translate(0, y, 0); g.deleteAttribute('uv'); return g; });
  const foot = new CylinderGeometry(0.22, 0.25, 0.06, 40); foot.translate(0, 0.02, 0); foot.deleteAttribute('uv');
  const m = new Mesh(mergeGeometries([globe, foot, ...tie]), skin(new MeshStandardMaterial({ color: 0x5f5a48, metalness: 0.1, roughness: 0.5 }), 0.35));
  m.castShadow = m.receiveShadow = true; m.name = 'korymbos'; m.position.set(0, 6.3, 0.06); return m;   // on the squared flat inside the crown, over its borehole
}

export function build(ctx = {}) {
  const era = ctx.era === 'complete' ? 'complete' : 'today', group = new Group(); group.name = 'statue-' + era;
  group.userData.ready = load(era).then(async ({ meshes, material }) => {
    const model = new Group();
    model.add(lod(meshes.statue_lod0, meshes.statue_lod1, material, 16));   // full within 16 m, light beyond (same maps)
    if (era === 'complete') { model.add(korymbos(LIGHT)); model.position.x = STAND; }
    await show(ctx, group, model);
    return group;
  });
  group.userData.ready.catch((e) => console.error('statue:', e));
  return group;
}
