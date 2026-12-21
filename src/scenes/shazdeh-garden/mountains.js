// The land round the garden from the elevation data (dem.js): the gravel plain it stands on, the foothills, and behind
// the pavilion the Jupar range, ~2100 m over the garden 12-16 km away (r01, r02, r43-r45). Bare: buff alluvial fans and
// plain, pinkish-brown and grey rock on the slopes cut by darker gullies, snow lying in the high gullies and on the
// crests (late winter and spring, r25, r47). Seen through the dry haze of the plateau: the range turns pale blue-grey
// with distance, as in the photos; the haze is done here, by distance, not by the scene fog.
import { PlaneGeometry, Mesh, MeshStandardMaterial, Color, Vector2 } from 'three';
import { DEM } from './dem.js';

export function mountains(noise) {
  const { x0, dx, nx, z0, dz, nz, b64 } = DEM;
  const bin = atob(b64), H = new Int16Array(nx * nz);
  for (let i = 0; i < nx * nz; i++) { const lo = bin.charCodeAt(i * 2), hi = bin.charCodeAt(i * 2 + 1); H[i] = (hi << 8 | lo) << 16 >> 16; }
  const g = new PlaneGeometry((nx - 1) * dx, (nz - 1) * dz, nx - 1, nz - 1);
  g.rotateX(-Math.PI / 2);
  g.translate(x0 + (nx - 1) * dx / 2, 0, z0 + (nz - 1) * dz / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const ix = Math.round((x - x0) / dx), iz = Math.round((z - z0) / dz);
    let h = H[iz * nx + ix];
    // the garden and its surroundings are modelled on their own: keep the data's ground well under them
    const inX = Math.abs(x) < 220, inZ = z < 250 && z > -560;
    if (inX && inZ) h = Math.min(h, -6);
    p.setY(i, h);
  }
  g.computeVertexNormals();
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
        vec3 plain = vec3(0.70, 0.60, 0.46) * (0.9 + 0.2 * nB.r);
        vec3 fan = vec3(0.64, 0.55, 0.44) * (0.85 + 0.3 * nC.g);
        vec3 rock = mix(vec3(0.50, 0.42, 0.37), vec3(0.44, 0.42, 0.42), nA.g) * (0.75 + 0.4 * nB.b);
        vec3 dark = vec3(0.30, 0.27, 0.26);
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
  return { mesh, U, height: (x, z) => { const ix = Math.round((x - x0) / dx), iz = Math.round((z - z0) / dz); return H[iz * nx + ix]; } };
}
void Vector2;
