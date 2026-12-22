// A carved panel from its sculpted data (relief/*.js, made by relief/gen.py): a displaced mesh on the panel's height grid,
// so the figures stand out of the wall and throw shadows, with the fine carving in an atlas (normal x, normal y, shade)
// and the stone's own grain from the shared limestone tile. Lies in its own xy plane, foot at y = 0, facing +z.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshStandardMaterial, Texture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, DataTexture } from 'three';

const bytes = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; };

// the atlas decodes off the main thread; until then a flat 1 x 1 stand-in is used. Phones take it at half size.
function atlasTexture(url, half) {
  const u = { value: new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1) }; u.value.needsUpdate = true; u.on = { value: 0 };
  const bin = bytes(url.slice(url.indexOf(',') + 1));
  u.ready = createImageBitmap(new Blob([bin], { type: 'image/webp' }), { colorSpaceConversion: 'none' }).then(async (bm) => {
    if (half) bm = await createImageBitmap(bm, { resizeWidth: bm.width >> 1, resizeHeight: bm.height >> 1, resizeQuality: 'high' });
    const t = new Texture(bm); t.colorSpace = NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
    u.value.dispose(); u.value = t; u.on.value = 1;
  }).catch(() => {});
  return u;
}

export function reliefMaterial(ctx, data, color = 0xffffff, key = 'relief') {
  const A = atlasTexture(data.atlas, ctx.half), m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, color });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tAtlas = A; sh.uniforms.uBounce = ctx.bounce; sh.uniforms.uAtlasOn = A.on; sh.uniforms.tGrain = { value: ctx.rock.map }; sh.uniforms.tGrainN = { value: ctx.rock.normalMap };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rUv; varying vec2 vRu; varying vec2 vRm; varying vec3 vRT, vRB, vRN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRu = rUv; vRm = position.xy; vRT = normalMatrix * vec3(1.0, 0.0, 0.0); vRB = normalMatrix * vec3(0.0, 1.0, 0.0); vRN = normalMatrix * vec3(0.0, 0.0, 1.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tAtlas, tGrain, tGrainN; uniform float uAtlasOn; uniform vec3 uBounce; varying vec2 vRu, vRm; varying vec3 vRT, vRB, vRN;
      float atl(float k) { return texture2D(tAtlas, vec2(vRu.x, (k + clamp(1.0 - vRu.y, 0.003, 0.997)) / 3.0)).r; }`)
      .replace('#include <map_fragment>', `
        float shade = mix(1.0, pow(atl(2.0) / 0.8, 1.6), uAtlasOn);
        diffuseColor.rgb *= shade * (0.62 + 0.5 * texture2D(tGrain, vRm * 0.55).rgb);`)
      .replace('#include <normal_fragment_maps>', `
        vec2 an = mix(vec2(0.0), vec2(atl(0.0), atl(1.0)) * 2.0 - 1.0, uAtlasOn), gn = texture2D(tGrainN, vRm * 0.55).xy * 2.0 - 1.0;
        an += gn * 0.32; vec3 carved = normalize(vRT * an.x + vRB * an.y + vRN * sqrt(max(0.06, 1.0 - dot(an, an)))); normal = uAtlasOn > 0.5 ? carved : normalize(normal);`)
      // daylight thrown back up from the sunlit bench and walk, which is what models the figures in the shade
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 nB = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float bk = max(0.0, dot(nB, normalize(vec3(-0.62, -0.5, 0.6)))); reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * bk * bk; }`);
  };
  return ctx.patch(m, key);
}

// data → mesh. keep(x, y): is this cell there? snap(x, y): [x, y] moved onto an edge. shade(x, y): light reaching it (0..1)
export function reliefMesh(ctx, data, { keep, snap, shade, color, key, proud = 1 } = {}) {
  const { nx, ny, w, h } = data, Z = bytes(data.z), T = bytes(data.c), n = nx * ny, P = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2), I = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; let x = (i / (nx - 1) - 0.5) * w, y = (1 - j / (ny - 1)) * h; const z = (data.z0 + (data.z1 - data.z0) * Z[k] / 255) * proud;
    if (snap) { const q = snap(x, y); x = q[0]; y = q[1]; }
    P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; U[k * 2] = x / w + 0.5; U[k * 2 + 1] = y / h;
    const s = shade ? shade(x, y) : 1; for (let c = 0; c < 3; c++) C[k * 3 + c] = T[k * 3 + c] / 160 * s;
  }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    if (keep && ![a, b, c, d].every((q) => keep(P[q * 3], P[q * 3 + 1]))) continue;
    I.push(a, c, d, a, d, b);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('rUv', new Float32BufferAttribute(U, 2));
  g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals();   // the shape's own normals, until the atlas has decoded
  const m = new Mesh(g, reliefMaterial(ctx, data, color, key)); m.castShadow = m.receiveShadow = true; return m;
}
