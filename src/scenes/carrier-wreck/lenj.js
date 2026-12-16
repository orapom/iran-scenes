// One ocean-going lenj far off, for scale (~2 km away, ~22 m long, a few pixels high): the Gulf's wooden trading dhow
// with its long raked stem, high square stern with the wheelhouse on it, a short mast, the hull oiled brown with a pale
// band along the sheer (as photos of lenjes at sea show). She lies still, rolling in the swell; by night a single white
// masthead light. No one is shown aboard.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, BoxGeometry, CylinderGeometry, Color, Sprite, SpriteMaterial, AdditiveBlending } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { waveH } from './water.js';
import { glowTexture } from '../../tex.js';

function hullGeo() {
  // half sections along the length (x from stern 0 to stem 22): [x, half beam at sheer, sheer height, keel depth]
  const S = [[0, 2.6, 3.4, -0.6], [2, 3.0, 3.0, -1.6], [6, 3.3, 2.5, -2.0], [11, 3.2, 2.3, -2.0], [16, 2.5, 2.5, -1.7], [20, 1.2, 3.0, -1.0], [22.5, 0.1, 3.6, 0.4]];
  const pos = [], col = [], brown = new Color(0.32, 0.18, 0.1), band = new Color(0.75, 0.72, 0.62);
  const N = 8;
  const pt = (s, k, side) => { const [x, b, h, d] = s, a = k / N; const y = d + (h - d) * a, z = side * b * Math.sin(Math.PI / 2 * Math.pow(a, 0.6)); return [x, y, z, a]; };
  for (const side of [1, -1]) for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < N; k++) {
    const a = pt(S[i], k, side), b = pt(S[i], k + 1, side), c = pt(S[i + 1], k, side), d = pt(S[i + 1], k + 1, side);
    const tri = side > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c];
    for (const p of tri) { pos.push(p[0], p[1], p[2]); const cc = p[3] > 0.82 ? band : brown; col.push(cc.r, cc.g, cc.b); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); return g;
}
const part = (g, c) => { g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; };

export function buildLenj(ctx, U, underwater) {
  const group = new Group();
  const wood = new Color(0.42, 0.28, 0.16), white = new Color(0.8, 0.78, 0.72);
  const cabin = new BoxGeometry(4.5, 2.4, 4.6); cabin.translate(2.8, 4.4, 0);
  const roof = new BoxGeometry(5.2, 0.25, 5.4); roof.translate(2.8, 5.7, 0);
  const mast = new CylinderGeometry(0.12, 0.18, 9, 6); mast.translate(13, 7, 0);
  const deckhouse = new BoxGeometry(3, 1.2, 3); deckhouse.translate(9, 3.0, 0);
  const g = mergeGeometries([hullGeo(), part(cabin, white), part(roof, wood), part(mast, wood), part(deckhouse, wood)]);
  const m = new Mesh(g, underwater(new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), U, { tag: 'lenj' }));
  group.add(m);
  const lamp = new Sprite(new SpriteMaterial({ map: glowTexture(), color: 0xfff2d0, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  lamp.position.set(13, 11.8, 0); lamp.scale.setScalar(9); group.add(lamp);
  const P = { x: -1050, z: -2250 };
  group.position.set(P.x, 0, P.z); group.rotation.y = 0.5;
  return {
    group,
    update(t) {
      group.position.y = waveH(P.x, P.z, t) - 0.3;
      group.rotation.z = Math.sin(t * 0.55) * 0.05; group.rotation.x = Math.sin(t * 0.43 + 1) * 0.06;
      lamp.material.opacity = U.uNight.value * 0.9; lamp.visible = U.uNight.value > 0.02;
    },
    applyColors() {},
  };
}
