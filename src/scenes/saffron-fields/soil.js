// The field's soil: dusty tan to red-brown earth in low broken ridges along the rows: dust, grit, crumbs and clods.
// A fine grid goes with the visitor; its height is the same function (soilHeight) everything stands on.
import { DataTexture, RGBAFormat, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, Mesh, IcosahedronGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, hash, vnoise, smooth } from './shade.js';
import { across, bank, onTrack } from './plan.js';

export const meta = {
  id: 'saffron-fields/soil', name: { fa: 'خاک مزرعه', en: 'Field soil' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 60, d: 60, h: 0.1 }, sources: ['NOTES.md'], budget: { tris: 90000, textures: 2 },
};
export const ROW = 0.25;

// height of the worked soil over the land, metres; ridges under the rows (x = whole multiples of ROW)
export function soilHeight(x, z) {
  const t = onTrack(x, z), k = 1 - t; if (t >= 1) return 0.012 * (vnoise(x * 2, z * 2, 5) - 0.5);
  return bank(x, z) + k * 0.014 * Math.cos(across(x, z) / ROW * Math.PI * 2) * (0.1 + 1.6 * vnoise(x * 2.1, z * 2.6, 3)) + 0.03 * (vnoise(x * 0.8, z * 0.8, 4) - 0.5) + 0.016 * (vnoise(x * 6.4 + z * 4.8, z * 6.4 - x * 4.8, 5) - 0.5) + 0.005 * (vnoise(x * 13 - z * 19, z * 13 + x * 19, 6) - 0.5);
}

// one tile of worked earth, from stamped round-angular clods, crumbs and grit: r, g = slope, b = height, a = fine cracks of a dry crust.
// Slopes, not a bump map: further off they average out to flat, so nothing streaks.
function earth(size = 768) {
  const H = new Float32Array(size * size), K = new Uint8Array(size * size), w = (i) => ((i % size) + size) % size;
  const stamp = (count, rMin, rMax, pow, salt) => {   // clods: each the lowest of a few tilted planes
    for (let i = 0; i < count; i++) {
      const R = (rMin + (rMax - rMin) * hash(i, 1, salt) ** pow) * size, cx = hash(i, 2, salt) * size, cy = hash(i, 3, salt) * size, top = R * (0.55 + 0.4 * hash(i, 4, salt)), F = [], sink = R * 0.35 * hash(i, 5, salt);
      for (let k = 0; k < 6; k++) { const a = (k + hash(i, 10 + k, salt)) * 1.0472, q = 0.7 + 1.3 * hash(i, 20 + k, salt); F.push(Math.cos(a) * q, Math.sin(a) * q, R * q * (0.6 + 0.4 * hash(i, 30 + k, salt))); }
      const ta = (hash(i, 6, salt) - 0.5) * 0.5, tb = (hash(i, 7, salt) - 0.5) * 0.5, c = Math.ceil(R);
      for (let y = -c; y <= c; y++) for (let x = -c; x <= c; x++) {
        let h = top + x * ta + y * tb; for (let k = 0; k < 18; k += 3) h = Math.min(h, F[k + 2] - x * F[k] - y * F[k + 1]);
        h = Math.min(h, R * 0.6 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * R)))) - sink; if (h > 0) { const o = w(Math.round(cy + y)) * size + w(Math.round(cx + x)); if (h > H[o]) H[o] = h; }
      }
    }
  };
  stamp(60, 0.01, 0.034, 2.2, 301); stamp(1500, 0.004, 0.013, 2, 302); stamp(9000, 0.0018, 0.006, 1.5, 303);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = y * size + x; H[o] += 0.5 * hash(x, y, 9) + 0.9 * hash(x >> 1, y >> 1, 10);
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
    const o = y * size + x, i = o * 4; d[i] = q((H[y * size + w(x + 1)] - H[y * size + w(x - 1)]) / 2); d[i + 1] = q((H[w(y + 1) * size + x] - H[w(y - 1) * size + x]) / 2); d[i + 2] = Math.min(255, 60 + H[o] * 9); d[i + 3] = K[o];
  }
  const t = new DataTexture(d, size, size, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}

const made = {}; let tex;   // the soil's and the banks' (`far`: these sink away where the fine soil round the eye has its own)
export function soilMaterial(far = false) {
  if (made[far]) return made[far];
  tex ??= { value: earth() }; const m = made[far] = new MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: true }); m.name = far ? 'bank-soil' : 'field-soil'; m.customProgramCacheKey = () => 'saffron-soil-' + far;
  m.onBeforeCompile = (s) => {
    s.uniforms.uEarth = tex; s.uniforms.uNight = U.uNight; s.uniforms.uSoil = U.uSoil; s.uniforms.uContact = U.uContact; s.uniforms.uContactAt = U.uContactAt;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; uniform vec3 uSoil;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (far ? 'if (uSoil.z > 0.0) transformed.y -= 0.32 * (1.0 - smoothstep(7.0, 11.0, distance(position.xz, uSoil.xy)));\n' : '') + 'vG = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vG; uniform sampler2D uEarth, uContact; uniform vec3 uContactAt; uniform float uNight; vec2 slope;
      float gh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // the same earth at two sizes and two angles, mixed by noise laid over the whole field: no tile shows
        vec2 g = vG.xz; float big = smoothstep(0.35, 0.65, gn(g * 2.7)), dry = smoothstep(0.52, 0.72, gn(g * 0.9 + 31.0));
        vec4 e1 = texture2D(uEarth, g / 0.83), e2 = texture2D(uEarth, mat2(0.8, 0.6, -0.6, 0.8) * g / 1.71 + 0.37);
        vec2 s1 = e1.rg - 0.5, s2 = mat2(0.8, -0.6, 0.6, 0.8) * (e2.rg - 0.5);
        slope = (s1 * mix(0.9, 0.45, big) + s2 * mix(0.35, 1.15, big)) * (1.0 - 0.5 * dry);
        float near = 1.0 - smoothstep(3.0, 9.0, distance(vG, cameraPosition)), crust = smoothstep(0.60, 0.70, gn(g * 1.15 + 47.0));
        vec4 e3 = texture2D(uEarth, mat2(0.6, -0.8, 0.8, 0.6) * g / 0.37 + 0.71);   // the same once more, small: grains and crumbs
        slope += (mat2(0.6, 0.8, -0.8, 0.6) * (e3.rg - 0.5)) * 0.8 * near * (1.0 - 0.7 * crust);
        float hgt = mix(e1.b, e2.b, 0.25 + 0.6 * big), tone = gn(g * 0.6 + 11.0);
        vec3 soil = mix(vec3(0.60, 0.375, 0.25), vec3(0.68, 0.475, 0.325), smoothstep(0.3, 0.85, tone * 0.8 + 0.2 * dry));
        soil *= (0.08 + 1.75 * min(hgt, 0.56 + 0.12 * hgt)) * (0.8 + 0.4 * mix(gn(g * 420.0), 0.5, clamp(fwidth(g.x + g.y) * 300.0, 0.0, 1.0)));
        soil = mix(soil, vec3(0.50, 0.35, 0.225), 0.75 * smoothstep(9.0, 28.0, distance(vG, cameraPosition)));   // into the land's own tone
        soil *= mix(1.0, 0.36 + 1.75 * min(e3.b, 0.66), near * (1.0 - 0.6 * crust));
        soil *= (1.0 + 0.10 * crust) * (1.0 - 0.6 * e2.a * crust * near);
        vec2 cu = (g - uContactAt.xy) / uContactAt.z; float foot = texture2D(uContact, cu * 0.5 + 0.5).r * smoothstep(1.0, 0.8, max(abs(cu.x), abs(cu.y)));
        soil *= 1.0 - foot * mix(0.52, 0.45, uNight);
        diffuseColor.rgb = soil * vColor.rgb * mix(vec3(1.80, 1.62, 1.46), vec3(1.0), smoothstep(5.0, 20.0, distance(vG, cameraPosition)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.95, 1.1) * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)), 0.6 * uNight);`)
      .replace('#include <normal_fragment_maps>', `vec3 upV = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
        // seen flat along the ground, small slopes would draw out into ripples: there they fade; and porous earth shades softly
        float graze = smoothstep(0.08, 0.55, dot(normalize(vViewPosition), upV));
        normal = normalize(mix(normal, upV, 0.3) - (viewMatrix * vec4(slope.x, 0.0, slope.y, 0.0)).xyz * mix(0.25, 1.0, graze));`);
  }; return m;
}
export function clodMaterial() {   // the same earth on loose clods, rough with crumbs and grit
  const m = new MeshStandardMaterial({ roughness: 1 }); m.name = 'clod';
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position * length(instanceMatrix[0].xyz) * 210.0 + fract(instanceMatrix[3].xyz * 7.0) * 60.0;\nvUp = (mat3(instanceMatrix) * position).y / length(instanceMatrix[0].xyz);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO; varying float vUp; uniform float uNight; float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); vec2 e = vec2(0.0, 1.0);
        return mix(mix(mix(h3(i), h3(i+e.yxx), f.x), mix(h3(i+e.xyx), h3(i+e.yyx), f.x), f.y), mix(mix(h3(i+e.xxy), h3(i+e.yxy), f.x), mix(h3(i+e.xyy), h3(i+e.yyy), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat na = n3(vO), nb = n3(vO * 3.7 + 5.0); diffuseColor.rgb = vec3(0.66, 0.41, 0.265) * (0.66 + 0.3 * na + 0.32 * nb) * mix(0.55, 1.05, smoothstep(-0.25, 0.45, vUp)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.35, 1.15, 1.0) * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)), 0.8 * uNight);')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(0.0, 0.35, 0.0, 0.0)).xyz + (vec3(na, nb, n3(vO * 2.0 + 9.0)) - 0.5) * 0.95);');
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
export function build({ land = () => 0, tint = () => [1, 1, 1], n = 125, reach = 30, material = soilMaterial() } = {}) {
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
