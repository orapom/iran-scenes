// What only a walking visitor needs, made on the first step into explore mode (nothing is added to the start-up):
// the land behind the opening view and under its camera, and a patch of fine turf and flowers that travels with the
// visitor (tufts on a square that repeats round the camera; their height and where they may grow are read from a map).
import { DataTexture, RGBAFormat, FloatType, LinearFilter, InstancedMesh, Object3D, Color, Group } from 'three';
import { rng } from '../../tex.js';
import { roamCells } from '../../lib/cells.js';
import { landMesh } from './terrain.js';
import { tuftGeometry, swayMaterial, GRASS_FRAG } from './grass.js';
import { buttercupGeometry, FLOWER_FRAG } from './flowers.js';

const DEG = Math.PI / 180;
export const AREA = { x0: -190, z0: -250, w: 380, d: 330 };

export function backLand(L, mat) {
  const g = new Group();
  g.add(landMesh(L, mat, { A0: 64 * DEG, A1: 296 * DEG, nA: 220, cut: 5 }), landMesh(L, mat, { A0: -180 * DEG, A1: 180 * DEG, nA: 48, nG: 10, nL: 0, R0: 0.01, RG: 1.5, R1: 1.5 }));
  return g;
}

function groundMap(L) {
  const W = 380, D = 330, px = new Float32Array(W * D * 4), o = {};
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) {
    const x = AREA.x0 + (i + 0.5) * AREA.w / W, z = AREA.z0 + (j + 0.5) * AREA.d / D, k = (j * W + i) * 4;
    o.rd = 99; o.rw = 3; o.cliff = 0; px[k] = L.land(x, z, o);
    const wet = o.rd - o.rw * 0.5;
    px[k + 1] = Math.max(0, Math.min(1, (wet - 0.6) / 1.2)) * (1 - 0.92 * L.worn(x, z)) * (1 - 0.8 * (o.cliff || 0)); px[k + 2] = L.yellow(x, z) * Math.min(1, Math.max(0, wet - 1.5)); px[k + 3] = 1;
  }
  const t = new DataTexture(px, W, D, RGBAFormat, FloatType); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

function patch(geo, frag, count, size, map, mask, colours, seed, s0, s1) {
  const m = swayMaterial(frag), inner = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    inner(sh); sh.uniforms.uMap = { value: map };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMap;')
      .replace('vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);', `vec4 wpos = instanceMatrix * vec4(transformed, 1.0);
        vec3 base = instanceMatrix[3].xyz; vec2 sh2 = floor((cameraPosition.xz - base.xz) / ${size.toFixed(1)} + 0.5) * ${size.toFixed(1)}, at = base.xz + sh2;
        vec4 gm = texture2D(uMap, (at - vec2(${AREA.x0.toFixed(1)}, ${AREA.z0.toFixed(1)})) / vec2(${AREA.w.toFixed(1)}, ${AREA.d.toFixed(1)}));
        float grow = smoothstep(fract(base.x * 7.31 + base.z * 3.17), 1.0, ${mask} * 1.7) * (1.0 - smoothstep(${(size * 0.36).toFixed(1)}, ${(size * 0.5).toFixed(1)}, length(at - cameraPosition.xz)));
        wpos.xyz = (wpos.xyz - base) * grow + vec3(at.x, gm.r - 0.03, at.y);`)
      .replace('vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;', 'vec3 root = vec3(at.x, gm.r, at.y);')
      .replace(/float shrink = [^;]*;/, 'float shrink = 1.0;');
  };
  m.customProgramCacheKey = () => 'roam' + seed;
  const mesh = new InstancedMesh(geo, m, count), o = new Object3D(), c = new Color(), r = rng(seed);
  for (let i = 0; i < count; i++) {
    o.position.set((r() - 0.5) * size, 0, (r() - 0.5) * size); o.rotation.set((r() - 0.5) * 0.25, r() * 6.283, (r() - 0.5) * 0.25); const s = s0 + r() * (s1 - s0); o.scale.set(s * 1.25, s * (0.6 + r() * 0.7), s * 1.25); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, c.set(colours[Math.floor(r() * colours.length)]).multiplyScalar(0.8 + r() * 0.35));
  }
  mesh.renderOrder = -1; return mesh;
}

export function roamTurf(L) {
  const map = groundMap(L), g = new Group(), squares = roamCells();
  g.add(squares.add(patch(tuftGeometry(7), GRASS_FRAG, 26000, 34, map, 'gm.g', ['#4f6c2a', '#5a7430', '#46622a', '#62783a', '#6b7a3c', '#7f8a3a', '#9a8c58'], 12, 0.6, 1.1), 34),
    squares.add(patch(buttercupGeometry(), FLOWER_FRAG, 5000, 34, map, 'gm.b', ['#f2d21c', '#e8c818', '#f6dc3a'], 13, 0.8, 1.3), 34));
  g.userData.look = squares.look; return g;
}
