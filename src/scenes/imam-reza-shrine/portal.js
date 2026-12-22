// The pishtaq of the gold iwan: the tiled frame 15.6 m wide and 21.4 m high standing a metre proud of the arcade
// (geometric borders, cobalt arabesque spandrels, the inscription frieze with Maryam and Ya-Sin from texts.js, tall
// arabesque panels on the piers, a white marble dado), its mouldings from sculta, the white-and-blue cresting along
// its top and the gilded rope moulding round the pointed opening (10.1 m wide, its apex 15.6 m up).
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

export const meta = {
  id: 'imam-reza-shrine/portal', name: { fa: 'پیشطاق ایوان طلا', en: 'Gold iwan portal (pishtaq)' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'sculta', generator: 'src/scenes/imam-reza-shrine/sculta/gen-hood.mjs',
  size: { w: 15.6, d: 1.6, h: 21.7 },
  sources: ['places/imam-reza-shrine/NOTES.md#pishtaq-and-gold-iwan', 'reference photo c2 (SOURCES.md)'],
  budget: { tris: 120000 },
};

export function build(ctx) {
  const { U, env } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  const apex = SPRING + RISE;
  const opening = arch(-OW, OW, 0, 24);
  // ---- the tiled frame
  const P = paintPishtaq();
  const map = tex(P.ca, true), dataT = tex(P.cd, false), nrm = tex(normalCanvas(P.cd, 2.4), false);
  const fs = shapeOf(rectPts(-IW, IW, 0, H)); fs.holes.push(pathOf(opening));
  const face = new ShapeGeometry(fs); face.translate(0, 0, ZP);
  // the block behind: sides and top (seen from the courtyard only at the top edge)
  const blk = [box(-IW, -OW - 0.001, 0, H, -0.4, ZP - 0.001), box(OW + 0.001, IW, 0, H, -0.4, ZP - 0.001), box(-IW, IW, apex + 0.3, H, -0.4, ZP - 0.001)];
  let front = face.toNonIndexed();
  if (SCULTA) { front = scultaGeometry('frame', ZP, 'plane', { x0: -IW, w: 2 * IW, h: H }); if (front.index) front = front.toNonIndexed(); front.deleteAttribute('color'); }
  const fg = mergeGeometries([front, ...blk]);
  { const p = fg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + IW) / (2 * IW); uv[i * 2 + 1] = p.getY(i) / H; } fg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const fmat = facadeMaterial(map, nrm, dataT, U, 'pishtaq');
  const fm = new Mesh(fg, fmat); fm.castShadow = fm.receiveShadow = true; G.add(fm);
  // a cresting of small white-and-blue merlons along the top
  // (round 7, c2, c7): a thin cresting of small pale merlons (stepped, white glaze with blue joints) on a white coping
  const cr = [box(-IW, IW, H, H + 0.08, ZP - 0.4, ZP + 0.02)]; for (let x = -IW + 0.1; x < IW - 0.1; x += 0.3) { cr.push(box(x, x + 0.18, H + 0.08, H + 0.24, ZP - 0.3, ZP - 0.06)); cr.push(box(x + 0.05, x + 0.13, H + 0.24, H + 0.3, ZP - 0.26, ZP - 0.1)); }
  const crm = new Mesh(mergeGeometries(cr), new MeshStandardMaterial({ color: 0xe4e6ea, roughness: 0.35 })); G.add(crm);

  // ---- the gilded rope moulding round the opening
  // (with the sculta frame the rope sits in the reveal's corner, where the jamb band meets the face)
  const rg = SCULTA ? 0.28 : 0.12, ring = []; const op = arch(-OW - rg, OW + rg, 1.2, 30, SPRING, RISE + rg);
  for (const [x, y] of op) ring.push(new Vector3(x, y, SCULTA ? ZP - 0.05 : ZP + 0.1));
  const rope = new TubeGeometry(new CatmullRomCurve3(ring, false, 'catmullrom', 0.1), 220, 0.17, 8, false);
  { // twist it: bulge the radius in a spiral
    const p = rope.attributes.position, n = rope.attributes.normal, uvA = rope.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uvA.getX(i), vv = uvA.getY(i); const k = 0.05 * Math.sin((u * 220 - vv * 8) * Math.PI * 2 / 3 * 1.0); p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k); }
    rope.computeVertexNormals();
  }
  const rmat = goldMaterial(U, null, env, { key: 'gold-rope', rough: 0.2, flood: 1.4, floodY: new Vector3(0, 20, 0.5) });
  G.add(new Mesh(rope, rmat));
  G.userData.applyColors = nightHook(ctx, G);
  return G;
}
