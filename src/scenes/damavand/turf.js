// What grows and lies underfoot wherever the visitor walks: grass, flowers, cushion plants and loose stones in a patch
// that travels with the eye. Each piece has a fixed place in a tile of the ground that repeats; the graphics card moves
// it by whole tiles to stand near the eye, sets it on the land's height and decides from the ground there (height,
// slope, water, roads, snow) whether it grows. Round the opening viewpoint the hand-planted meadow stands instead.
import { InstancedMesh, Object3D, Color, Group, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { roamCells } from '../../lib/cells.js';
import { LAND_GLSL } from './heights.js';
import { U } from './shade.js';
import { tuftGeometry, grassMaterial } from './grass.js';
import { buttercupGeometry, poppyGeometry, flowerMaterial } from './flowers.js';
import { cushionGeometry, cushionMaterial } from './cushions.js';
import { boulderGeometry, rockMaterial } from './props.js';
import { FRAME } from './data/dem.js';

export const meta = {
  id: 'damavand/turf', name: { fa: 'گیاه و سنگ زیر پا', en: 'Plants and stones underfoot' }, kind: 'plant', place: 'damavand', made: 'code',
  size: { w: 110, d: 110, h: 0.5 }, sources: ['SOURCES.md refs3/fl_fl1_13.jpg', 'SOURCES.md r3.jpg'], budget: { tris: 1500000 },
};

const eye = { value: new Vector3() };
// how much of each kind the ground carries, 0..1: green (turf), stony (scree and thin ground)
const GROW = {
  grass: 'green * (1.0 - 0.75 * thin)',
  flower: 'green * (1.0 - thin) * step(0.3, patchy)',
  cushion: 'max(green * 0.35, thin * (1.0 - smoothstep(3300.0, 3900.0, alt)))',
  stone: 'max(0.05 * green, 1.0 - green)',
};

function roam(m, H, W, kind) {
  const own = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    own.call(m, sh, r); Object.assign(sh.uniforms, H.uniforms, { uEye: eye, uSnow: U.uSnow });
    const place = /* glsl */`
      mat4 rM = instanceMatrix; {
        vec2 p = rM[3].xz; p = uEye.xz + mod(p - uEye.xz + ${W / 2}.0, ${W}.0) - ${W / 2}.0; float h = landH(p), alt = h + ${FRAME.alt}.0, away = distance(p, uEye.xz);
        vec4 nn = textureLod(uNN, (p - uBN.xy) / uSN, 0.0); if (uNs > 0.5) nn = nn * 2.0 - 1.0; float ny = sqrt(max(0.05, 1.0 - dot(nn.xy, nn.xy))), sl = length(nn.xy) / ny;
        float key = fract(rM[3].x * 7.31 + rM[3].z * 3.17), patchy = 0.5 + 0.5 * sin(p.x * 0.11 + 2.0 * sin(p.y * 0.07)) * sin(p.y * 0.13 + 1.5 * sin(p.x * 0.05));
        float thin = smoothstep(2560.0, 3300.0, alt + 260.0 * (patchy - 0.5)) * 0.8 + 0.4 * smoothstep(0.25, 0.5, sl); thin = min(thin, 1.0);
        float green = (1.0 - smoothstep(0.42, 0.8, sl)) * (1.0 - smoothstep(3000.0, 3700.0, alt + 300.0 * (patchy - 0.5) - nn.w * 200.0));
        float k = step(key, ${GROW[kind]});
        ivec2 q = ivec2((p - uBN.xy) / uBN.z); vec4 wt = texelFetch(uWN, q, 0), rt = texelFetch(uRN, q, 0);
        if (wt.a > 0.0 && (wt.r * 65280.0 + wt.g * 255.0) / 65535.0 * 48.0 < wt.b * 24.0 + ${kind === 'stone' ? '0.0' : '3.0'}) k = 0.0;
        if (rt.a > 0.0 && (rt.r * 65280.0 + rt.g * 255.0) / 65535.0 * 48.0 < rt.b * 24.0 + 0.3) k = 0.0;
        if (h < ${(H.lake.y + 0.05).toFixed(2)}) k = 0.0;
        k *= 1.0 - smoothstep(-0.1, 0.35, (alt - uSnow) / 780.0 + nn.w * 0.9);                       // under the snow
        vec2 a = p; float ar = length(a); if (ar < 88.0 && -a.y > ar * 0.55) k = 0.0;                    // the planted meadow
        { vec2 q = p - vec2(4298.1, -10317.7); q = vec2(q.x * 0.7680 - q.y * 0.6404, q.x * 0.6404 + q.y * 0.7680); if (abs(q.x) < 8.3 && q.y > -11.7 && q.y < 14.8) k = 0.0; }   // the hut
        { vec2 q = p - vec2(4354.4, -10221.5); if (dot(q, q) < 34.0) k = 0.0; q = (p - vec2(2352.0, -12052.0)) / 88.0; if (length(q) < 0.9 && dot(q, vec2(0.75, -0.66)) > -0.35) k = 0.0; }   // the old shelter; the snow in the crater
        k *= 1.0 - smoothstep(${(W * 0.36).toFixed(1)}, ${(W * 0.49).toFixed(1)}, away); k *= smoothstep(0.25, 0.6, away);
        rM[0].xyz *= k; rM[1].xyz *= k * ${kind === 'grass' ? '(1.0 - 0.45 * thin)' : '1.0'}; rM[2].xyz *= k; rM[3].xyz = vec3(p.x, h + rM[3].y * k - (k < 0.01 ? 5.0 : 0.0), p.y);
        ${kind === 'grass' ? '#ifdef USE_COLOR\n vColor.rgb = mix(vColor.rgb, vColor.rgb * vec3(1.6, 1.25, 1.1), thin * 0.7);\n#elif defined(USE_INSTANCING_COLOR)\n vColor.rgb = mix(vColor.rgb, vColor.rgb * vec3(1.6, 1.25, 1.1), thin * 0.7);\n#endif' : ''}
      }`;
    let v = sh.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * rM * vec4(transformed, 1.0); gl_Position = projectionMatrix * mvPosition;')
      .replaceAll('modelMatrix * instanceMatrix', 'rM').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + place);
    v = v.replace('#include <common>', `#include <common>\nuniform vec3 uEye; uniform sampler2D uNN, uWN, uRN; uniform float uNs, uSnow; ${LAND_GLSL}`);
    sh.vertexShader = v;
  };
  m.customProgramCacheKey = () => 'damavand-turf-' + kind + W;
  return m;
}

export function makeTurf(H, tex, small) {
  const g = new Group(), o = new Object3D(), c = new Color(), f = small ? 0.45 : 1, squares = roamCells(); g.visible = false;
  function put(geo, mat, W, kind, n, seed, size, colours, sink = 0, squash = 1) {
    const r = rng(seed), N = Math.round(n * f), im = new InstancedMesh(geo, roam(mat, H, W, kind), N), cs = colours.map((h) => new Color(h));
    for (let i = 0; i < N; i++) {
      const s = size(r); o.position.set(r() * W, -s * sink, r() * W); o.rotation.set((r() - 0.5) * 0.3, r() * 6.2832, (r() - 0.5) * 0.3); o.scale.set(s, s * squash * (0.75 + r() * 0.6), s); o.updateMatrix();
      im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.copy(cs[Math.floor(r() * cs.length)]).lerp(cs[Math.floor(r() * cs.length)], r()).multiplyScalar(0.8 + r() * 0.35));
    }
    g.add(squares.add(im, W, n > 5000 ? 6 : 3));
  }
  put(tuftGeometry(7), grassMaterial(), 34, 'grass', 19000, 11, (r) => 0.7 + r() * 0.5, ['#5f7236', '#697640', '#727a42', '#7f8a3a', '#9a8c58'], 0.02);
  put(tuftGeometry(13, 7, 2), grassMaterial(), 100, 'grass', 19000, 12, (r) => 1.5 + r() * 1.3, ['#5f7236', '#697640', '#727a42', '#8d8c42', '#a89b62'], 0.02, 0.55);
  put(buttercupGeometry(), flowerMaterial(), 60, 'flower', 6500, 13, (r) => 0.8 + r() * 0.6, ['#f2d21c', '#e8c818', '#f6dc3a'], 0.01);
  put(poppyGeometry(), flowerMaterial(), 70, 'flower', 800, 14, (r) => 0.45 + r() * 0.35, ['#d8261b', '#8a5aa8', '#eeeadf', '#e0331f'], 0.02);
  put(cushionGeometry(8, 0.22), cushionMaterial(), 120, 'cushion', 420, 15, (r) => 0.16 + r() * r() * 0.42, ['#9aa57a', '#a9ad86', '#8a9668', '#b5ae82'], 0.08);
  const stone = ['#8a7a70', '#96857a', '#77685f', '#a3937f', '#6c6260'];
  put(boulderGeometry(23, 1), rockMaterial(tex), 44, 'stone', 9000, 16, (r) => 0.025 + r() ** 4 * 0.15, stone, 0.12, 0.8);
  put(boulderGeometry(37, 2), rockMaterial(tex), 170, 'stone', 700, 17, (r) => 0.14 + r() ** 5 * 1.0, stone, 0.22, 0.8);
  return { group: g, follow(p, up, cam) { eye.value.copy(p); g.visible = up < 60 && Math.hypot(p.x, p.z) > 4; if (g.visible) squares.look(cam); } };
}
