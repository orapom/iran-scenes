// All surfaces of the scene, a few for everything. What differs between two walls is a number (the colour of a copy, a uniform) or a sheet, never the shader's text: each text costs a phone 56 to 93 ms.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshLambertMaterial, MeshStandardMaterial, RedFormat, RepeatWrapping } from 'three';
import { beside } from '../../beside.js';
import { swap } from '../../lib/shader.js';
import { draw } from './plaster.js';

export function surfaces(ctx) {
  const N = 512, B = beside(ctx, () => import('./plaster.job.js'), draw), lamp = { value: 0 };
  const sheet = new DataTexture(new Uint8Array(N * N).fill(128), N, N, RedFormat); sheet.wrapS = sheet.wrapT = RepeatWrapping; sheet.magFilter = LinearFilter; sheet.minFilter = LinearMipmapLinearFilter; sheet.generateMipmaps = true; sheet.anisotropy = 4;
  B.get([N, 7], (r) => { sheet.image.data.set(r.map); sheet.needsUpdate = true; });
  // the sheet laid on by the place in the world, so no shape needs its own uv; one text (one key) for near and for far surfaces each
  const worn = (m, key) => { m.onBeforeCompile = (sh) => { sh.uniforms.uSheet = { value: sheet }; sh.uniforms.uLampOn = lamp;
    swap(sh, 'vertex', '#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vUp;');
    swap(sh, 'vertex', '#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 q = vec4(position, 1.0); vec3 n = normal;\n#ifdef USE_INSTANCING\nmat3 I = mat3(instanceMatrix); q = instanceMatrix * q; n = I * (n / vec3(dot(I[0], I[0]), dot(I[1], I[1]), dot(I[2], I[2])));\n#endif\nvAt = (modelMatrix * q).xyz; vUp = abs(normalize(mat3(modelMatrix) * n)); }');
    swap(sh, 'fragment', '#include <common>', '#include <common>\nuniform sampler2D uSheet; uniform float uLampOn; varying vec3 vAt; varying vec3 vUp;');
    swap(sh, 'fragment', '#include <map_fragment>', 'vec2 at = vUp.y > 0.6 ? vAt.xz : vUp.x > 0.6 ? vAt.zy : vAt.xy; float w = texture2D(uSheet, at * 0.31).r, w2 = texture2D(uSheet, at * 0.043).r; diffuseColor.rgb *= 0.72 + 0.3 * w + 0.22 * w2;'); };
    m.customProgramCacheKey = () => key; m.name = key; return m; };
  return { lamp, near: worn(new MeshStandardMaterial({ roughness: 0.93 }), 'PLACE_ID worn'), far: worn(new MeshLambertMaterial(), 'PLACE_ID worn far'), earth: worn(new MeshLambertMaterial({ color: 0xb39b76 }), 'PLACE_ID worn far'),   // (another colour, the same key: one shader)
    ready: () => B.all() };
}
