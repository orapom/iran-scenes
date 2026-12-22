// The gold iwan: the deep hall behind the pishtaq, all gold. Gilded side walls, the vault (a pointed barrel breaking
// into a stalactite half-dome, its ribs and the muqarnas clusters in the back corners, from sculta), the back wall in
// two tiers of niches with the tall gilded-lattice door and the lattice window over it, the gilded band, and
// the marble step up from the courtyard. By night the niches glow from the lamps inside them.
// Frame: x east, y up, the pishtaq's face at z = ZP.
import {
  Shape, Path, ShapeGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial,
  CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Vector3, TubeGeometry, CatmullRomCurve3, SphereGeometry, Color,
  AdditiveBlending, Sprite, SpriteMaterial, CylinderGeometry, RepeatWrapping, PlaneGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rectPts, normalCanvas } from './paint.js';
import { facadeMaterial, box, IW } from './arcade.js';
import { goldMaterial } from './gold.js';
import { wornGoldTextures } from './tex.js';
import {
  SCULTA, scultaGeometry, ZP, H, OW, SPRING, RISE, ZB, arch, paintPishtaq, paintHall, shapeOf, pathOf, quad, vault, netTexture, backWall, tex,
} from './iwan-kit.js';
import { shared, nightHook } from './context.js';

export { ZP };
export const IWAN = { H, OW, SPRING, apex: SPRING + RISE, ZB };

export const meta = {
  id: 'imam-reza-shrine/iwan', name: { fa: 'ایوان طلا', en: 'Gold iwan (hall and vault)' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'sculta', generator: 'src/scenes/imam-reza-shrine/sculta/gen-hood.mjs',
  size: { w: 11.2, d: 9.6, h: 16.6 },
  sources: ['places/imam-reza-shrine/NOTES.md#pishtaq-and-gold-iwan', 'reference photos c2, c5 (SOURCES.md)'],
  budget: { tris: 200000 },
};

export function build(ctx) {
  const { U, env, goldTex } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  // ---- the gold inside: walls, jambs and the vault
  const { p: HP, W } = paintHall();
  const hmap = tex(HP.ca, true), hdata = tex(HP.cd, false), hn = tex(normalCanvas(HP.cd, 3.0), false);
  const hallOpts = { key: 'gold-hall', data: hdata, rough: 0.17, flood: 1.6, floodY: new Vector3(0, 12, 0.2), env: 1.2, ao: [0.5, 7.0, 0.45], sides: 0.5, facets: 0.06, white: 0.4, upMin: 0.7 };  // the side walls mirror each other's gold, not the sky
  const hmat = goldMaterial(U, { map: hmap, normalMap: hn }, env, hallOpts);
  const u0 = (x) => (x + OW) / W, us = (z) => (2 * OW + 0.3 + (ZP - z)) / W, v = (y) => y / SPRING;
  const walls = [
    // (round 7) with the modelled back wall (sculta 'lower' and 'tymp') the painted back wall would show inside its recesses
    ...(SCULTA ? [] : [quad([-OW, 0, ZB], [OW, 0, ZB], [OW, SPRING, ZB], [-OW, SPRING, ZB], [u0(-OW), 0], [u0(OW), 0], [u0(OW), 1], [u0(-OW), 1])]),
    quad([-OW, 0, ZP], [-OW, 0, ZB], [-OW, SPRING, ZB], [-OW, SPRING, ZP], [us(ZP), 0], [us(ZB), 0], [us(ZB), 1], [us(ZP), 1]),
    quad([OW, 0, ZB], [OW, 0, ZP], [OW, SPRING, ZP], [OW, SPRING, ZB], [us(ZB), 0], [us(ZP), 0], [us(ZP), 1], [us(ZB), 1]),
  ];
  const hall = new Mesh(mergeGeometries(walls), hmat); hall.receiveShadow = true; G.add(hall);
  // (sculta) c2: the vault's gilding is a deep brown-gold that darkens up into the vault, bright only on the ribs' edges
  // and the cells' lips; by night it is lit from below (the chandelier and the floodlights), so its top falls dark
  const vg = SCULTA ? scultaGeometry('vault', ZP, 'box', { m: 3.4, aoMin: 0.06, aoPow: 2.0, k: 0.75 }) : vault();
  const vmat = SCULTA
    ? goldMaterial(U, netTexture(), env, { key: 'gold-vault-s', color: 0xcf8d40, rough: 0.16, flood: 1.6, floodY: new Vector3(SPRING - 2.5, 4.5, 0.0), upMin: 0.45, facets: 0.08, white: 0.6, hDark: [SPRING - 0.5, SPRING + 3.5, 0.45], rep: 1, env: 1.0, ao: [0.5, 6.5, 0.25] })
    : goldMaterial(U, netTexture(), env, { key: 'gold-vault', rough: 0.16, flood: 1.8, floodY: new Vector3(8, 10, 0.0), rep: 1, env: 1.2, ao: [0.5, 6.5, 0.2] });
  vmat.vertexColors = true; vmat.side = SCULTA ? 0 : 2;
  const vm = new Mesh(vg, vmat); vm.receiveShadow = vm.castShadow = SCULTA; G.add(vm);
  if (SCULTA) {
    // the back wall above the band (c2): a pale, matt gilded field rising in the middle into the pointed tympanum,
    // the lattice window pierced through it (the painted lattice shows behind)
    const tm = new Mesh(scultaGeometry('tymp', ZP, 'box', { m: 5.5, aoMin: 0.25, aoPow: 1.5 }),
      goldMaterial(U, wornGoldTextures(512), env, { key: 'gold-tymp', color: 0xdcb46c, rough: 0.22, aoE: 0.85, flood: 1.6, floodY: new Vector3(6, 7, 0.3), env: 1.0, upMin: 0.6, facets: 0.06, white: 0.4, ao: [0.5, 7.0, 0.45] }));
    tm.material.vertexColors = true; tm.receiveShadow = true; G.add(tm);
    // (round 7) the back wall under the band, modelled with its recesses (sculta 'lower', laid out from c2): the tall
    // central door, the low side doors, two tiers of shallow pointed niches; same worn gilding as the tympanum
    const lw = new Mesh(scultaGeometry('lower', ZP, 'box', { m: 5.5, aoMin: 0.08, aoPow: 2.0 }), tm.material);
    lw.receiveShadow = true; G.add(lw);
    backWall(G, U, env);
    // the muqarnas clusters hanging in the back corners: lighter gilding catching the light on every facet, the
    // cells and the gaps between the tiers dark (baked occlusion)
    const hm = new Mesh(scultaGeometry('hood', ZP, 'box', { m: 3.6, aoMin: 0.08, aoPow: 1.8 }),
      goldMaterial(U, goldTex, env, { key: 'gold-hood', color: 0xe2bd78, rough: 0.18, facets: 0.06, white: 0.4, flood: 2.0, floodY: new Vector3(9, 5, 0.3), env: 1.1, ao: [0.5, 7.0, 0.4] }));
    hm.material.vertexColors = true; hm.castShadow = hm.receiveShadow = true; G.add(hm);
  }
  // the stalactite clusters: stepped tiers of small gilded cells hanging where the vault meets the back and side
  // walls (the photo shows them as bright pendant clusters either side above the upper niches)
  if (SCULTA) {   // the gilded ribs of the vault (karbandi), running back to the hood
    const rm = goldMaterial(U, null, env, { key: 'gold-ribs', color: 0xb88446, rough: 0.2, flood: 2.2, floodY: new Vector3(SPRING - 2.5, 4.5, 0.0), upMin: 0.45, white: 0.35, hDark: [SPRING, SPRING + 4, 0.45], env: 1.15, ao: [0.5, 6.5, 0.3] });
    rm.vertexColors = true;
    const rbm = new Mesh(scultaGeometry('ribs', ZP, 'box', { aoMin: 0.1, aoPow: 2.2, k: 0.85 }), rm); rbm.castShadow = rbm.receiveShadow = true; G.add(rbm);
  } else {
    const cells = [], cols = [];
    const cell = (x, y, z, w, h, d, ao) => { const g = box(x - w / 2, x + w / 2, y - h, y, z - d / 2, z + d / 2); const n = g.attributes.position.count; g.setAttribute('color', new Float32BufferAttribute(new Array(n * 3).fill(ao), 3)); g.deleteAttribute('uv'); cells.push(g); };
    for (const s of [-1, 1]) for (const zc of [ZB + 0.6, ZB + 3.2, ZP - 2.2]) {
      const xw = s * (OW - 0.05);
      for (let t = 0; t < 4; t++) {
        const y = SPRING + 0.9 - t * 0.42, out = 0.25 + t * 0.32, n = 4 - t;
        for (let k = 0; k < n; k++) {
          const zz = zc + (k - (n - 1) / 2) * 0.48;
          cell(xw - s * out, y, zz, 0.3, 0.38 + (k % 2) * 0.1, 0.32, 0.55 + 0.35 * ((k + t) % 2));
        }
      }
    }
    for (let i = -4; i <= 4; i++) for (let t = 0; t < 3; t++) {
      if (Math.abs(i) < 2 && t > 0) continue;
      const y = SPRING + 0.8 - t * 0.42 - Math.abs(i) * 0.04;
      cell(i * 1.1 + (t % 2) * 0.4, y, ZB + 0.25 + t * 0.3, 0.42, 0.42, 0.5, 0.5 + 0.4 * ((i + t) % 2 ? 1 : 0));
    }
    void cols;
    const cg = mergeGeometries(cells); cg.computeVertexNormals();
    const cm = goldMaterial(U, null, env, { key: 'gold-cells', rough: 0.18, flood: 1.9, floodY: new Vector3(8, 10, 0.0), env: 1.2, ao: [0.5, 6.5, 0.22] });
    cm.vertexColors = true;
    G.add(new Mesh(cg, cm));
  }
  // the floor of the iwan: a step of marble up from the courtyard
  const step = new Mesh(box(-OW, OW, 0, 0.25, ZB, ZP + 0.4), new MeshStandardMaterial({ color: 0xd8d5ce, roughness: 0.3 })); step.receiveShadow = true; G.add(step);
  G.userData.applyColors = nightHook(ctx, G, (k) => {
    const bw = G.userData.backWall;
    if (bw) { bw.latM.emissiveIntensity = 0.35 * k; bw.darkM.emissiveIntensity = 0.5 * k; bw.tileM.emissiveIntensity = k; bw.bandM.emissiveIntensity = 0.55 * k; bw.nicheGlow.opacity = 0.4 * k; bw.tileM.emissive.setHex(0x3a2c14); }
  });
  return G;
}
