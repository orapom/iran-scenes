// The land round the garden from the elevation data (dem.js): the gravel plain it stands on, the foothills, and behind
// the pavilion the Jupar range, ~2100 m over the garden 12-16 km away (r01, r02, r43-r45). Bare: buff alluvial fans and
// plain, pinkish-brown and grey rock on the slopes cut by darker gullies, snow lying in the high gullies and on the
// crests (late winter and spring, r25, r47). Seen through the dry haze of the plateau: the range turns pale blue-grey
// with distance, as in the photos; the haze is done here, by distance, not by the scene fog.
import { PlaneGeometry, Mesh, MeshStandardMaterial, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DEM, FINE } from './dem.js';

const decode = (D) => { const bin = atob(D.b64), H = new Int16Array(D.nx * D.nz); for (let i = 0; i < H.length; i++) H[i] = (bin.charCodeAt(i * 2 + 1) << 8 | bin.charCodeAt(i * 2)) << 16 >> 16; return H; };
function sheet(D, set) {
  const { x0, dx, nx, z0, dz, nz } = D, H = decode(D), g = new PlaneGeometry((nx - 1) * dx, (nz - 1) * dz, nx - 1, nz - 1);
  g.rotateX(-Math.PI / 2); g.translate(x0 + (nx - 1) * dx / 2, 0, z0 + (nz - 1) * dz / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, H[Math.round((p.getZ(i) - z0) / dz) * nx + Math.round((p.getX(i) - x0) / dx)]);
  g.computeVertexNormals(); for (let i = 0; i < p.count; i++) p.setY(i, set(p.getX(i), p.getZ(i), p.getY(i))); return g;
}
export function mountains(noise) {
  const F = FINE, fx1 = F.x0 + (F.nx - 1) * F.dx, fz1 = F.z0 + (F.nz - 1) * F.dz;
  // under the garden and its surroundings (modelled on their own) the coarse sheet lies low, under the fine one a little
  const coarse = sheet(DEM, (x, z, h) => (Math.abs(x) < 220 && z < 250 && z > -560 ? Math.min(h, -6) : x > F.x0 + 150 && x < fx1 - 150 && z > F.z0 + 150 && z < fz1 - 150 ? h - 90 : h));
  const g = mergeGeometries([coarse, sheet(F, (x, z, h) => h)]);
  const U = { uHaze: { value: new Color() }, uHazeK: { value: 0.00009 }, uSnow: { value: new Color('#f2f2f0') }, uNight: { value: 0 }, tNoise: { value: noise } };
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, fog: false });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWm; varying vec3 vNm;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWm = (modelMatrix * vec4(transformed, 1.0)).xyz; vNm = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWm; varying vec3 vNm; uniform vec3 uHaze, uSnow; uniform float uHazeK, uNight; uniform sampler2D tNoise;`)
      .replace('#include <map_fragment>', `
        float h = vWm.y, slope = 1.0 - clamp(vNm.y, 0.0, 1.0);
        vec4 nA = texture2D(tNoise, vWm.xz * 0.00045), nB = texture2D(tNoise, vWm.xz * 0.0031), nC = texture2D(tNoise, vWm.xz * 0.013);
        vec3 plain = vec3(0.50, 0.345, 0.215) * (0.9 + 0.2 * nB.r);
        vec3 fan = vec3(0.46, 0.33, 0.22) * (0.85 + 0.3 * nC.g);
        vec3 rock = mix(vec3(0.40, 0.30, 0.24), vec3(0.34, 0.30, 0.28), nA.g) * (0.75 + 0.4 * nB.b);
        vec3 dark = vec3(0.17, 0.145, 0.135);
        vec3 c = mix(plain, fan, smoothstep(30.0, 250.0, h));
        c = mix(c, rock, smoothstep(0.18, 0.42, slope + nB.a * 0.15) * smoothstep(80.0, 400.0, h));
        // gullies: where the slope turns, darker streaks down the fall line
        c = mix(c, dark, smoothstep(0.55, 0.8, nC.r * 0.6 + nB.g * 0.6) * smoothstep(0.3, 0.6, slope) * 0.6);
        // snow: on the crests and lying in the gullies, more where it is less steep
        float snowLine = 1700.0 + 260.0 * (nA.r - 0.5);
        float snow = smoothstep(snowLine, snowLine + 180.0, h + 220.0 * (nB.r - 0.5)) * smoothstep(0.85, 0.45, slope + 0.3 * (nC.b - 0.5));
        c = mix(c, uSnow, clamp(snow, 0.0, 0.92));
        diffuseColor.rgb = c;`)
      // relief finer than the data's 150 m cells: ridges and gullies in the normal, from the noise
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec4 q = texture2D(tNoise, vWm.xz * 0.004), q2 = texture2D(tNoise, vWm.xz * 0.017);
          vec3 pn = vec3((q.r - 0.5) * 1.1 + (q2.g - 0.5) * 0.6, 0.0, (q.b - 0.5) * 1.1 + (q2.a - 0.5) * 0.6) * smoothstep(100.0, 600.0, vWm.y);
          normal = normalize(normal + mat3(viewMatrix) * pn); }`)
      .replace('#include <fog_fragment>', `
        float d = length(vWm - cameraPosition);
        float hz = 1.0 - exp(-d * uHazeK);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(hz, 0.0, 0.88));`);
  };
  mat.customProgramCacheKey = () => 'shz-dem';
  const mesh = new Mesh(g, mat);
  mesh.receiveShadow = false; mesh.castShadow = false;
  return { mesh, U };
}
