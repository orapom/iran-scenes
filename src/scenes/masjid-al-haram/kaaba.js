// The Kaaba: 12.86 x 11.03 m, 13.1 m high (plan.js, NOTES.md), dressed in the kiswa: black silk with the woven
// tone-on-tone rows, the gold belt two-thirds up, the gold panels and roundels under it, the door curtain on the
// north-east face near the east corner (the door 2.13 m above the floor, its gold sill under the curtain), the Black
// Stone in its silver frame at the east corner 1.5 m up, the sloping marble plinth (shadharwan) with its brass rings
// round three sides, the pale roof with its low parapet, and the gold rain spout (mizab) over the Hijr.
// The cloth is not flat: it hangs in faint vertical folds between the seams and bellies a little at the hem.
import { Group, Mesh, PlaneGeometry, BoxGeometry, CylinderGeometry, TorusGeometry, MeshStandardMaterial, Color, SphereGeometry } from 'three';
import { KAABA } from './plan.js';
import { kiswaFace } from './tex.js';

export const meta = {
  id: 'masjid-al-haram/kaaba', name: { fa: 'کعبه', en: 'The Kaaba' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 12.86, d: 11.03, h: 13.1 }, sources: ['places/masjid-al-haram/NOTES.md#kaaba'], budget: { tris: 30000 },
};

function kiswaMaterial(face, M) {
  const m = new MeshStandardMaterial({ color: 0xffffff, map: face.map, roughness: 1, metalness: 0, envMap: M.env.day, envMapIntensity: 0.9 });
  m.userData.data = face.data;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tData = { value: face.data }; sh.uniforms.uLamp = M.U.uLamp;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tData; uniform float uLamp;')
      .replace('#include <roughnessmap_fragment>', `vec4 kD = texture2D(tData, vMapUv);
        // silk: rough where plain, glossier where the woven pattern catches the light; the gold embroidery metal
        float roughnessFactor = mix(kD.g * (1.0 - 0.35 * kD.b), 0.34, kD.r);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = kD.r;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // at night the floodlights make the gold thread glow warm; the silk takes a faint cool sheen
        totalEmissiveRadiance += uLamp * (kD.r * diffuseColor.rgb * 0.55 + (1.0 - kD.r) * vec3(0.012, 0.012, 0.014));`);
  };
  m.customProgramCacheKey = () => 'mah-kiswa';
  return m;
}

// a face of cloth: a plane with folds between the seams and the hem bellied out
function clothPlane(W, H) {
  const g = new PlaneGeometry(W, H, Math.round(W * 6), 26), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) + H / 2, u = x + W / 2;
    const seam = u % 0.98, fold = Math.sin(seam / 0.98 * Math.PI) * 0.012 + Math.sin(u * 9.1 + y * 0.3) * 0.003;
    const hem = Math.max(0, 1.4 - y) / 1.4 * 0.05;
    const edge = Math.min(u, W - u) < 0.15 ? -0.006 : 0;
    p.setZ(i, fold + hem + edge);
  }
  g.computeVertexNormals(); return g;
}

export function build(M) {
  const G = new Group(); G.name = 'kaaba';
  const { dx, dz, h } = KAABA;
  const faces = [
    { W: dz, kind: 'door', pos: [dx / 2, h / 2, 0], ry: Math.PI / 2, seed: 3 },
    { W: dz, kind: 'plain', pos: [-dx / 2, h / 2, 0], ry: -Math.PI / 2, seed: 5 },
    { W: dx, kind: 'plain', pos: [0, h / 2, dz / 2], ry: 0, seed: 7 },
    { W: dx, kind: 'hijr', pos: [0, h / 2, -dz / 2], ry: Math.PI, seed: 11 },
  ];
  for (const f of faces) {
    const tex = kiswaFace(f.W, f.kind, f.seed), mesh = new Mesh(clothPlane(f.W, h), kiswaMaterial(tex, M));
    mesh.position.set(...f.pos); mesh.rotation.y = f.ry; mesh.castShadow = true; mesh.receiveShadow = true; G.add(mesh);
  }
  // the stone core inside (closes the corners and the top), the roof and its parapet
  const core = new Mesh(new BoxGeometry(dx - 0.04, h - 0.3, dz - 0.04), new MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.7 }));
  core.position.y = (h - 0.3) / 2; G.add(core);
  const roof = new Mesh(new BoxGeometry(dx - 0.5, 0.06, dz - 0.5), new MeshStandardMaterial({ color: 0xd9d3c7, roughness: 0.8 }));
  roof.position.y = h - 0.1; roof.receiveShadow = true; G.add(roof);
  // the kiswa folds over the top of the parapet: a black lip all round
  for (const [w, d, x, z] of [[dx + 0.06, 0.14, 0, dz / 2 - 0.05], [dx + 0.06, 0.14, 0, -dz / 2 + 0.05], [0.14, dz, dx / 2 - 0.05, 0], [0.14, dz, -dx / 2 + 0.05, 0]]) {
    const lip = new Mesh(new BoxGeometry(w, 0.08, d), core.material); lip.position.set(x, h + 0.02, z); G.add(lip);
  }
  // the gold door sill and its frame foot showing under the curtain
  const sill = new Mesh(new BoxGeometry(0.16, 0.12, KAABA.sitaraW - 0.4), M.gold);
  sill.position.set(dx / 2 + 0.07, KAABA.doorY - 0.02, KAABA.doorZ); G.add(sill);
  // the wooden stair to the door is kept aside in the mosque; not shown (as on ordinary days)
  // the shadharwan: a sloping marble plinth on the NE, SE and SW sides with brass rings to tie the kiswa
  const sh = KAABA.shadH, sw = KAABA.shadW;
  const slope = (len) => { const g = new BoxGeometry(sw, sh, len); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getX(i) > 0) p.setX(i, p.getX(i) - sw * 0.75); g.computeVertexNormals(); return g; };
  const plinths = [[dx / 2 + sw / 2, 0, dz + 2 * sw, 0], [-dx / 2 - sw / 2, 0, dz + 2 * sw, Math.PI], [0, dz / 2 + sw / 2, dx, -Math.PI / 2]];
  const ringG = new TorusGeometry(0.06, 0.012, 5, 10);
  for (const [x, z, len, ry] of plinths) {
    const m = new Mesh(slope(len), M.marble); m.position.set(x, sh / 2, z); m.rotation.y = ry; m.receiveShadow = true; G.add(m);
    for (let s = -len / 2 + 0.5; s < len / 2; s += 1.0) {
      const r = new Mesh(ringG, M.brass); const c = Math.cos(ry), sn = Math.sin(ry);
      r.position.set(x + (-sw * 0.25) * c + s * sn * 0, sh + 0.02, z); r.position.x += sn * s; r.position.z += c * s;
      r.rotation.y = ry + Math.PI / 2; G.add(r);
    }
  }
  // the Black Stone at the east corner (+x +z): the dark stone in its oval silver frame, set in the corner
  const bs = new Group(); bs.position.set(dx / 2, KAABA.stoneY, dz / 2); bs.rotation.y = Math.PI / 4;
  const frame = new Mesh(new TorusGeometry(0.36, 0.09, 10, 28), M.silver); frame.scale.set(1, 1.3, 0.6); frame.position.z = 0.03;
  const stone = new Mesh(new SphereGeometry(0.3, 16, 12), new MeshStandardMaterial({ color: 0x1a1513, roughness: 0.35 })); stone.scale.set(1, 1.25, 0.35);
  bs.add(frame, stone); G.add(bs);
  // the mizab: the gold rain spout on the roof's edge over the Hijr (NW face, -z), in the middle of the face
  const miz = new Mesh(new BoxGeometry(0.26, 0.24, 2.0), M.gold); miz.position.set(0, h - 0.25, -dz / 2 - 0.85); miz.rotation.x = -0.08; miz.castShadow = true; G.add(miz);
  return G;
}
