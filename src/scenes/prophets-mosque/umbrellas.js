// The great umbrellas of the courtyards (250 of them since 2010): each a square mast clad in granite to the lanterns,
// a ring of four brass lanterns, and above them the folding steel arms and membrane, 25.5 m square when open (the
// canopy's edge 14.4 m up, rising from the mast like a shallow flower with a scalloped rim, off-white with grey-blue
// diamonds, umbd01-umbd05), closed a slender fabric spindle 21.7 m tall with gilded bands (umbd04, night08). They open
// after sunrise and close in the evening, as the photos show (open by day: umbd01-05; closed at dusk and at night:
// night01, night06, umb01). The canopy is one instanced mesh whose shape eases between the two in the vertex shader.
import { BoxGeometry, CylinderGeometry, PlaneGeometry, InstancedMesh, Object3D, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag, surface } from './surface.js';
import { UMBRELLAS } from './plan.js';

export const meta = {
  id: 'prophets-mosque/umbrellas', name: { fa: 'چترهای بزرگ صحن', en: 'The courtyard umbrellas' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 25.5, d: 25.5, h: 21.7 }, sources: ['places/prophets-mosque/NOTES.md#umbrellas'], budget: { tris: 120000 },
};

function mast() {
  const G = [], b = (w, h, y, k, seg = 4) => { const g = new CylinderGeometry(w * 0.7071, w * 0.7071 * 1.02, h, seg, 1); g.rotateY(Math.PI / 4); g.translate(0, y + h / 2, 0); G.push(tag(g, k)); };
  b(1.5, 0.5, 0, K.GRANITE); b(1.05, 5.2, 0.5, K.GRANITE); b(1.3, 0.35, 5.7, K.GRANITE);
  // four lanterns round the mast head
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, g = new CylinderGeometry(0.34, 0.3, 1.15, 6, 1); g.translate(Math.sin(a) * 0.75, 6.65, Math.cos(a) * 0.75); G.push(tag(g, K.LANTERN));
    const c = new CylinderGeometry(0.06, 0.4, 0.3, 6, 1); c.translate(Math.sin(a) * 0.75, 7.38, Math.cos(a) * 0.75); G.push(tag(c, K.GOLD));
  }
  b(0.95, 1.6, 6.05, K.GRANITE); b(1.2, 0.3, 7.65, K.GOLD, 8);
  return mergeGeometries(G);
}

// the canopy sheet: u round (0..1), v out from the mast (0..1); 8 arms, 4 to the corners
function canopy() {
  const g = new PlaneGeometry(1, 1, 48, 10);
  const geo = tag(g, K.FABRIC);
  return geo;
}

export function umbrellas(U) {
  const n = UMBRELLAS.length, o = new Object3D(), out = [];
  const mm = new InstancedMesh(mast(), U.mat, n);
  const cm = surface(U, { key: 'canopy' });
  const prev = cm.onBeforeCompile;
  cm.onBeforeCompile = (sh) => {
    prev(sh);
    sh.uniforms.uOpen = U.uOpen;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      uniform float uOpen;
      vec3 umb(vec2 uv, float o){
        float a = uv.x * 6.28318, s = max(uv.y, 0.04);
        // open: a square with a scalloped rim (8 arms), the sheet rising from the mast head to 14.4 m at the rim
        float sq = 12.75 / max(abs(cos(a)), abs(sin(a)));
        float sc = 1.0 - 0.07 * pow(abs(sin(a * 4.0)), 0.6);
        float rO = s * sq * sc, yO = 8.0 + 6.4 * pow(s, 1.25) - 0.9 * s * (1.0 - s) * 4.0 * pow(abs(sin(a * 4.0)), 2.0);
        // closed: the arms folded up round the mast into a spindle (pleats between the 8 arms)
        float pleat = 0.55 + 0.45 * abs(cos(a * 4.0));
        float rC = (0.35 + 1.15 * sin(3.14159 * min(s * 1.05, 1.0)) * (1.0 - 0.55 * s)) * pleat, yC = 8.0 + 13.7 * s;
        float r = mix(rC, rO, o), y = mix(yC, yO, o);
        return vec3(cos(a) * r, y, sin(a) * r);
      }`)
      .replace('#include <beginnormal_vertex>', `
        vec3 P0 = umb(uv, uOpen), Pu = umb(uv + vec2(0.004, 0.0), uOpen), Pv = umb(uv + vec2(0.0, 0.01), uOpen);
        vec3 objectNormal = normalize(cross(Pv - P0, Pu - P0));
        if (objectNormal.y < 0.0 && uOpen > 0.5) objectNormal = -objectNormal;`)
      .replace('vK = aK; vUv0 = uv; vObj = position;', 'vK = aK; vUv0 = uv; vObj = P0;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = P0;')
      .replace('vec4 wq = modelMatrix * instanceMatrix * vec4(position, 1.0);', 'vec4 wq = modelMatrix * instanceMatrix * vec4(P0, 1.0);');
  };
  cm.side = 2;
  const can = new InstancedMesh(canopy(), cm, n);
  UMBRELLAS.forEach(([x, z], i) => { o.position.set(x, 0, z); o.rotation.y = 0; o.updateMatrix(); mm.setMatrixAt(i, o.matrix); can.setMatrixAt(i, o.matrix); });
  mm.castShadow = true; mm.receiveShadow = true; can.castShadow = true; can.receiveShadow = true;
  can.frustumCulled = false; can.userData.noReflect = true;
  out.push(mm, can);
  return out;
}

// alone: one umbrella, opening and folding every 12 s
import { Group } from 'three';
import { partU, partRoot } from './surface.js';
export function build() {
  const U = partU(), g = new Group(), all = umbrellas(U);
  for (const m of all) { m.count = 1; const o = new Object3D(); o.updateMatrix(); m.setMatrixAt(0, o.matrix); g.add(m); }
  g.userData.update = (t) => { U.uOpen.value = 0.5 + 0.5 * Math.sin(t * 0.52); };
  return partRoot(U, g);
}
