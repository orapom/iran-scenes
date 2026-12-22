// The field's soil: dusty tan to red-brown earth in low broken ridges along the rows: dust, grit, crumbs and clods.
// A fine grid goes with the visitor; its height is the same function (soilHeight) everything stands on.
import { DataTexture, RGBAFormat, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, MeshLambertMaterial, BufferGeometry, Float32BufferAttribute, Mesh, IcosahedronGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, hash, vnoise, smooth } from './shade.js';
import { SKEW, across, bank, onTrack, trackAt, rut } from './plan.js';

export const meta = {
  id: 'saffron-fields/soil', name: { fa: 'خاک مزرعه', en: 'Field soil' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 60, d: 60, h: 0.1 }, sources: ['NOTES.md'], budget: { tris: 90000, textures: 2 },
};
export const ROW = 0.25;

// height of the worked soil over the land, metres; ridges under the rows (x = whole multiples of ROW)
export function soilHeight(x, z) {
  const t = onTrack(x, z), k = 1 - t; if (t >= 1) { const d = trackAt(x, z); return 0.012 * (vnoise(x * 2, z * 2, 5) - 0.5) - 0.05 * rut(d) + 0.025 * Math.exp(-((d / 0.3) ** 2)) + 0.03 * smooth(1.4, 1.6, d); }
  return bank(x, z) + k * 0.013 * Math.cos(across(x, z) / ROW * Math.PI * 2) * (0.5 + 0.8 * vnoise(x * 2.1, z * 2.6, 3)) + 0.012 * (vnoise(x * 0.8, z * 0.8, 4) - 0.5) + 0.008 * (vnoise(x * 13 - z * 19, z * 13 + x * 19, 6) - 0.5);
}

// one tile of broken tilth, TILE metres wide: angular clods 2 to 10 cm across, packed edge to edge in drifts, half sunk, crumbs and grit
// between: r, g = slope, b = height (1 = RELIEF metres), a = fine cracks of a dry crust.
// Slopes, not a bump map: further off they average out to flat, so nothing streaks.
const TILE = 1.4, RELIEF = 0.036;
function earth(size = 768) {
  const H = new Float32Array(size * size), K = new Uint8Array(size * size), w = (i) => ((i % size) + size) % size;
  const drift = (x, y) => { const q = 6.28318; return 0.5 + 0.25 * Math.sin(x * q * 2 + 2 * Math.sin(y * q)) + 0.25 * Math.sin(y * q * 3 + 2 * Math.sin(x * q * 2) + 1); };   // where the clods lie thick, tileable
  const stamp = (count, rMin, rMax, pow, salt, all = 0) => {   // clods: each the lowest of a few tilted planes
    for (let i = 0; i < count; i++) {
      const R = (rMin + (rMax - rMin) * hash(i, 1, salt) ** pow) * size, cx = hash(i, 2, salt) * size, cy = hash(i, 3, salt) * size, top = R * (0.7 + 0.5 * hash(i, 4, salt)), F = [], sink = R * (0.15 + 0.4 * hash(i, 5, salt)); if (!all && hash(i, 7, salt) > 0.25 + 0.9 * drift(cx / size, cy / size)) continue;
      for (let k = 0; k < 6; k++) { const a = (k + hash(i, 10 + k, salt)) * 1.0472, q = 0.7 + 1.3 * hash(i, 20 + k, salt); F.push(Math.cos(a) * q, Math.sin(a) * q, R * q * (0.6 + 0.4 * hash(i, 30 + k, salt))); }
      const ta = (hash(i, 6, salt) - 0.5) * 0.9, tb = (hash(i, 8, salt) - 0.5) * 0.9, c = Math.ceil(R);
      for (let y = -c; y <= c; y++) for (let x = -c; x <= c; x++) {
        let h = top + x * ta + y * tb; for (let k = 0; k < 18; k += 3) h = Math.min(h, F[k + 2] - x * F[k] - y * F[k + 1]);
        h = Math.min(h, R * 0.95 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * R)))) - sink; if (h > 0) { h += R * 0.16 * (vnoise(x * 5 / R + i, y * 5 / R, 304) - 0.5); const o = w(Math.round(cy + y)) * size + w(Math.round(cx + x)); if (h > H[o]) H[o] = h; }
      }
    }
  };
  stamp(720, 0.009, 0.038, 1.7, 301); stamp(2600, 0.0035, 0.011, 1.6, 302); stamp(9000, 0.0015, 0.0045, 1.4, 303, 1);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = y * size + x; H[o] += 0.35 * hash(x, y, 9) + 0.6 * hash(x >> 1, y >> 1, 10);
  }
  // crust cracks: borders of crooked cells, tileable, each stretch of its own width, some closed
  const n = 11, px = [], py = [], T = 6.28318 / size; for (let i = 0; i < n * n; i++) { px.push(hash(i, 0, 61)); py.push(hash(i, 0, 62)); }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const gx = x / size * n + 0.1 * Math.sin(y * T * 9 + 2 * Math.sin(x * T * 5)) + 0.045 * Math.sin(y * T * 31 + 3 * Math.sin(x * T * 13)), gy = y / size * n + 0.1 * Math.sin(x * T * 8 + 2 * Math.sin(y * T * 6)) + 0.045 * Math.sin(x * T * 29 + 3 * Math.sin(y * T * 14)), ci = Math.floor(gx), cj = Math.floor(gy); let a = 9, b = 9, qa = 0, qb = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = ((cj + j + n) % n) * n + (ci + i + n) % n, u = ci + i + px[q] - gx, v = cj + j + py[q] - gy, r = u * u + v * v; if (r < a) { b = a; qb = qa; a = r; qa = q; } else if (r < b) { b = r; qb = q; } }
    const wide = 0.075 * hash(Math.min(qa, qb), Math.max(qa, qb), 63) - 0.012; K[y * size + x] = wide > 0 ? 255 * (1 - smooth(wide * 0.3, wide, Math.sqrt(b) - Math.sqrt(a))) : 0;
  }
  const d = new Uint8Array(size * size * 4), q = (v) => Math.max(0, Math.min(255, 127.5 + v * 42));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = y * size + x, i = o * 4; d[i] = q((H[y * size + w(x + 1)] - H[y * size + w(x - 1)]) / 2); d[i + 1] = q((H[w(y + 1) * size + x] - H[w(y - 1) * size + x]) / 2); d[i + 2] = Math.min(255, H[o] * TILE / size / RELIEF * 255); d[i + 3] = K[o];
  }
  const t = new DataTexture(d, size, size, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}

// the tile laid twice, at two sizes and two angles, mixed by noise over the whole field: no tile shows. Clods lie low on crusted patches and under the plants.
const MIX = `float gh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }
  const mat2 TURN = mat2(0.8, 0.6, -0.6, 0.8);
  float bigAt(vec2 g){ return smoothstep(0.4, 0.6, gn(g * 1.9)); }
  float crustAt(vec2 g){ return smoothstep(0.80, 0.88, gn(g * 1.6 + 47.0)); }
  float rowAt(vec2 g){ return 0.5 + 0.5 * cos((g.x + ${SKEW.k} * (${SKEW.z0}.0 - g.y)) * ${(6.28318 / ROW).toFixed(4)}); }
  float reliefAt(vec2 g, float lod){ return mix(textureLod(uEarth, g / ${TILE.toFixed(2)}, lod).b, textureLod(uEarth, TURN * g / ${(TILE * 1.3).toFixed(2)} + 0.37, lod).b * 1.2, bigAt(g)) * (1.0 - 0.8 * crustAt(g)) * (1.0 - 0.45 * rowAt(g)); }\n`;
const made = {}; let tex;   // the soil's and the banks' (`far`: these sink away where the fine soil round the eye has its own)
export function soilMaterial(far = false) {
  if (made[far]) return made[far];
  tex ??= { value: earth() }; const m = made[far] = new MeshLambertMaterial({ vertexColors: true }); m.name = far ? 'bank-soil' : 'field-soil'; m.customProgramCacheKey = () => 'saffron-soil-' + far;
  m.onBeforeCompile = (s) => {
    s.uniforms.uEarth = tex; s.uniforms.uNight = U.uNight; s.uniforms.uSoil = U.uSoil; s.uniforms.uContact = U.uContact; s.uniforms.uContactAt = U.uContactAt;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; varying vec4 vMix; uniform vec3 uSoil; uniform sampler2D uEarth;\n' + MIX).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (far ? 'if (uSoil.z > 0.0) transformed.y -= 0.32 * (1.0 - smoothstep(7.0, 11.0, distance(position.xz, uSoil.xy)));\n' : '') + 'vG = (modelMatrix * vec4(position, 1.0)).xyz; vMix = vec4(bigAt(vG.xz), crustAt(vG.xz), gn(vG.xz * 0.6 + 11.0), gn(vG.xz * 17.0 + 5.0));   // slow noises, worked out per vertex\n{ float far = distance(vG.xz, cameraPosition.xz), lod = clamp(log2(max(1.0, far * 1.6)) + 1.5, 1.5, 6.0); transformed.y += ' + (RELIEF * 0.45).toFixed(3) + ' * (reliefAt(vG.xz, lod) - 0.55) * (1.0 - smoothstep(5.0, 9.0, far)); }   // the clods stand up out of the ground, as far as the grid can show them');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vG; varying vec4 vMix; uniform sampler2D uEarth, uContact; uniform vec3 uContactAt; uniform float uNight; vec2 slope;
      ${MIX}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 g = vG.xz; float big = vMix.x, crust = vMix.y, far = distance(vG, cameraPosition), near = 1.0 - smoothstep(3.0, 9.0, far), low = (1.0 - 0.8 * crust) * (1.0 - 0.45 * rowAt(g)) * (1.0 - 0.75 * smoothstep(1.02, 1.06, vColor.r));   // a track is trodden flat
        vec4 e1 = texture2D(uEarth, g / ${TILE.toFixed(2)}), e2 = texture2D(uEarth, TURN * g / (${TILE.toFixed(2)} * 1.3) + 0.37), e3 = texture2D(uEarth, mat2(0.6, -0.8, 0.8, 0.6) * g / 0.29 + 0.71);   // the last small: crumbs and grains
        slope = mix(e1.rg - 0.5, mat2(0.8, -0.6, 0.6, 0.8) * (e2.rg - 0.5), big) * 1.7 * low;
        slope += (mat2(0.6, 0.8, -0.8, 0.6) * (e3.rg - 0.5)) * 3.4 * near * (1.0 - 0.7 * crust);
        float hgt = mix(e1.b, e2.b, big) * low, tone = vMix.z, lump = vMix.w;
        vec3 soil = mix(vec3(0.56, 0.375, 0.265), vec3(0.65, 0.475, 0.345), smoothstep(0.25, 0.8, tone * 0.6 + 0.4 * lump));   // each lump a little its own
        soil *= mix(0.68, 1.0, smoothstep(0.02, 0.34, hgt + 0.18 * crust)) * (0.88 + 0.24 * mix(gn(g * 420.0), 0.5, clamp(fwidth(g.x + g.y) * 300.0, 0.0, 1.0)));   // dark in the gaps
        soil = mix(soil, vec3(0.47, 0.335, 0.215), 0.75 * smoothstep(9.0, 28.0, far));   // into the land's own tone
        soil *= mix(1.0, 0.62 + 0.95 * min(e3.b, 0.5), near * (1.0 - 0.6 * crust));
        soil *= (1.0 + 0.10 * crust) * (1.0 - 0.6 * e2.a * crust * near);
        vec2 cu = (g - uContactAt.xy) / uContactAt.z; float foot = texture2D(uContact, cu * 0.5 + 0.5).r * smoothstep(1.0, 0.8, max(abs(cu.x), abs(cu.y)));
        soil *= 1.0 - foot * mix(0.36, 0.40, uNight);
        diffuseColor.rgb = soil * vColor.rgb * mix(vec3(2.62, 2.40, 2.16) * (1.0 - 0.24 * uNight), vec3(1.0), smoothstep(5.0, 20.0, far));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.95, 1.1) * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)), 0.6 * uNight);`)
      .replace('#include <normal_fragment_maps>', `vec3 upV = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
        normal = normalize(mix(normal, upV, 0.35) - (viewMatrix * vec4(slope.x, 0.0, slope.y, 0.0)).xyz * mix(0.18, 0.55, smoothstep(4.5, 1.5, far)));`);
  }; return m;
}
// the same earth on loose clods, rough with crumbs and grit. patch: many clods in one mesh, metres, with their own numbers in `color` (tilth.js)
export function clodMaterial(patch = false) {
  const m = new MeshLambertMaterial(); m.name = 'clod'; m.customProgramCacheKey = () => 'saffron-clod-' + patch;
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying float vUp;' + (patch ? '\nattribute vec3 color; varying float vTone;' : '')).replace('#include <begin_vertex>', patch ? '#include <begin_vertex>\nvO = position * 210.0 + color.yzx * 60.0 + fract(instanceMatrix[3].xyz * 7.0) * 40.0; vUp = color.x; vTone = fract(color.y * 5.0 + instanceMatrix[3].x * 3.1);' : '#include <begin_vertex>\nvO = position * length(instanceMatrix[0].xyz) * 210.0 + fract(instanceMatrix[3].xyz * 7.0) * 60.0;\nvUp = (mat3(instanceMatrix) * position).y / length(instanceMatrix[0].xyz);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO; varying float vUp; ${patch ? 'varying float vTone;' : 'const float vTone = 0.5;'} uniform float uNight; float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); vec2 e = vec2(0.0, 1.0);
        return mix(mix(mix(h3(i), h3(i+e.yxx), f.x), mix(h3(i+e.xyx), h3(i+e.yyx), f.x), f.y), mix(mix(h3(i+e.xxy), h3(i+e.yxy), f.x), mix(h3(i+e.xyy), h3(i+e.yyy), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat na = n3(vO' + (patch ? ' * 0.6' : '') + '), nb = n3(vO * ' + (patch ? '1.9' : '3.7') + ' + 5.0); diffuseColor.rgb = ' + (patch ? 'vec3(0.90, 0.60, 0.40)' : 'vec3(0.545, 0.375, 0.262)') + ' * ' + (patch ? '(0.80 + 0.22 * na + 0.13 * nb)' : '(0.66 + 0.3 * na + 0.32 * nb)') + ' * mix(vec3(0.94, 0.88, 0.84), vec3(1.07, 1.10, 1.12), vTone) * ' + (patch ? '(mix(0.50, 1.0, smoothstep(0.0, 0.7, vUp)) + 0.16 * smoothstep(0.7, 1.0, vUp))' : 'mix(0.55, 1.05, smoothstep(-0.25, 0.45, vUp))') + '; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.30, 1.28, 1.28) * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)), 0.8 * uNight);')
      .replace('#include <normal_fragment_maps>', (patch ? 'vec3 facet = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); normal = mix(normal, facet * sign(dot(facet, normal) + 1e-4), 0.22);\n' : '') + 'normal = normalize(normal + (viewMatrix * vec4(0.0, 0.35, 0.0, 0.0)).xyz + (vec3(na, nb, fract(na * 3.0 + nb)) - 0.5) * ' + (patch ? '0.75 * (1.0 - smoothstep(0.25, 0.9, fwidth(vO.x) + fwidth(vO.y)))' : '0.95') + ');');
  }; return m;
}
export function clodGeometry(detail = 1, seed = 0) {
  const g = mergeVertices(new IcosahedronGeometry(1, detail).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position;
  // a ball cut by a few planes, its edges worn round, its face lumpy
  const cuts = []; for (let i = 0; i < 11; i++) { const y = 1 - 2 * (i + 0.5) / 11, a = i * 2.4 + hash(i, 1, 79 + seed), q = Math.sqrt(1 - y * y); cuts.push([Math.cos(a) * q, y, Math.sin(a) * q, 0.52 + 0.48 * hash(i, 2, 79 + seed)]); }
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let w = 1; for (const [a, b, c, d] of cuts) { const f = (x * a + y * b + z * c) / d; if (f > 0) w += f ** 60; }
    const k = 1.12 * w ** (-1 / 60) * (0.8 + 0.4 * vnoise(x * 2.6 + y * 1.7 + 9, z * 2.6 - y * 2.1 + 5, 77)) + (detail > 1 ? 0.3 * (vnoise(x * 6 + y * 5, z * 6 - y * 4, 78) - 0.5) : 0); p.setXYZ(i, x * k, y * k, z * k);
  }
  const t = new Float32Array(p.count * 2), c = new Float32Array(p.count * 3).fill(1); for (let i = 0; i < p.count; i++) { t[i * 2] = p.getX(i) * 0.05 + p.getY(i) * 0.02; t[i * 2 + 1] = p.getZ(i) * 0.05 + p.getY(i) * 0.03; }
  g.setAttribute('uv', new Float32BufferAttribute(t, 2)); g.setAttribute('color', new Float32BufferAttribute(c, 3));
  g.computeVertexNormals(); return g;
}

// the grid: 1.3 cm cells near the eye, growing outwards; land(x, z) is the ground under the worked soil
export function build({ land = () => 0, tint = () => [1, 1, 1], n = 98, reach = 30, material = soilMaterial() } = {}) {
  const side = 2 * n + 1, off = []; for (let i = -n; i <= n; i++) { const t = i / n; off.push(Math.sign(t) * (Math.abs(t) * 2 + (reach - 2) * Math.abs(t) ** 3.4)); }
  const g = new BufferGeometry(), P = new Float32Array(side * side * 3), T = new Float32Array(side * side * 2), C = new Float32Array(side * side * 3), ix = [];
  for (let j = 0; j < side - 1; j++) for (let i = 0; i < side - 1; i++) { const a = j * side + i; ix.push(a, a + side, a + 1, a + 1, a + side, a + side + 1); }
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(T, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(ix);
  const mesh = new Mesh(g, material); mesh.frustumCulled = false; mesh.name = 'soil'; mesh.receiveShadow = true;
  mesh.userData.moveTo = (cx, cz) => {
    const p = g.attributes.position.array, t = g.attributes.uv.array, c = g.attributes.color.array; let k = 0;
    for (let j = 0; j < side; j++) for (let i = 0; i < side; i++, k++) {
      const x = cx + off[i], z = cz + off[j], e = Math.max(Math.abs(off[i]), Math.abs(off[j])) / reach, f = 1 - smooth(0.25, 0.7, e), q = tint(x, z);
      p[k * 3] = x; p[k * 3 + 1] = land(x, z) + soilHeight(x, z) * f + 0.02 - 0.05 * smooth(0.8, 1, e); p[k * 3 + 2] = z; t[k * 2] = x / 1.15; t[k * 2 + 1] = z / 1.15; c[k * 3] = q[0]; c[k * 3 + 1] = q[1]; c[k * 3 + 2] = q[2];
    }
    for (const a of ['position', 'uv', 'color']) g.attributes[a].needsUpdate = true; g.computeVertexNormals();
  };
  mesh.userData.moveTo(0, 0); return mesh;
}
