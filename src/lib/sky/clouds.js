// Clouds for the shared sky, cheap enough for every scene (~0.3-0.6 ms at 2560×1600 on an M3 Pro):
//  - a layer dome: up to three flat layers seen in perspective (a ray from the eye to a plane at the layer's height),
//    each one kind: cirrus streaks, a cirrostratus veil with its 22° halo, altocumulus "mackerel" rows, stratocumulus
//    rolls, low stratus / overcast, altostratus; lit by the sun's real direction with one step of self-shadow and a
//    silver edge toward the sun; high layers stay sunlit (pink, then red) for minutes after the ground's sunset;
//  - billboards for the clouds with a shape: fair-weather cumulus, towering cumulus and cumulonimbus with an anvil,
//    and the lens-shaped cap (lenticular) clouds over a peak; each one a union of noisy domes, shaded with the normal
//    of the dome on top, so the sunlit side, the grey base and the bright rim against the sun come out right.
// Both are drawn behind every solid thing (depth at the far plane), in front of the sky, the stars, the sun and moon.
import { ShaderMaterial, Mesh, SphereGeometry, BackSide, DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, RedFormat, UnsignedByteType,
  InstancedBufferGeometry, InstancedBufferAttribute, Float32BufferAttribute, Vector3, Vector4, Color,
  CustomBlending, AddEquation, OneFactor, OneMinusSrcAlphaFactor } from 'three';

// a tileable fbm noise texture (256², one channel), made once
let NOISE = null;
function noiseTex() {
  if (NOISE) return NOISE;
  const N = 256, out = new Uint8Array(N * N), acc = new Float32Array(N * N);
  let s = 1234567; const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
  let amp = 0.5, tot = 0;
  for (let cell = 8; cell <= 128; cell *= 2) {
    const g = new Float32Array(cell * cell).map(() => rnd()), step = N / cell;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x / step, fy = y / step, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = g[(iy % cell) * cell + ix % cell], b = g[(iy % cell) * cell + (ix + 1) % cell], c = g[((iy + 1) % cell) * cell + ix % cell], d = g[((iy + 1) % cell) * cell + (ix + 1) % cell];
      acc[y * N + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
    }
    tot += amp; amp *= 0.55;
  }
  let lo = 1, hi = 0; for (let i = 0; i < acc.length; i++) { acc[i] /= tot; lo = Math.min(lo, acc[i]); hi = Math.max(hi, acc[i]); }
  for (let i = 0; i < acc.length; i++) out[i] = Math.round((acc[i] - lo) / (hi - lo) * 255);
  NOISE = new DataTexture(out, N, N, RedFormat, UnsignedByteType);
  NOISE.wrapS = NOISE.wrapT = RepeatWrapping; NOISE.magFilter = LinearFilter; NOISE.minFilter = LinearMipmapLinearFilter; NOISE.generateMipmaps = true; NOISE.needsUpdate = true;
  return NOISE;
}

export const KIND = { none: 0, cirrus: 1, cirrostratus: 2, altocumulus: 3, stratocumulus: 4, stratus: 5, altostratus: 6 };

const NOISE_GLSL = `uniform sampler2D noise;
  float n1(vec2 p){ return texture2D(noise, p).r; }
  float fbm(vec2 p){ return 0.5 * n1(p) + 0.3 * n1(p * 2.13 + 0.31) + 0.2 * n1(p * 4.71 + 0.77); }`;

// ---------------------------------------------------------------- the layer dome
function layerMaterial() {
  const L = () => ({ value: new Vector4() });
  const U = {
    noise: { value: noiseTex() }, sunDir: { value: new Vector3(0, 1, 0) }, moonDir: { value: new Vector3(0, 1, 0) }, horizon: { value: new Color() },
    // per layer: kind, height km, coverage, density | wind x, wind y, scale, darkness | lit colour, ambient colour
    A0: L(), A1: L(), A2: L(), B0: L(), B1: L(), B2: L(),
    lit0: { value: new Color() }, lit1: { value: new Color() }, lit2: { value: new Color() },
    amb0: { value: new Color() }, amb1: { value: new Color() }, amb2: { value: new Color() },
    halo: { value: 0 }, sunVis: { value: 1 }, lens: { value: 1 },
  };
  return new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); p.z = p.w * 0.99993; gl_Position = p; }`,
    fragmentShader: `${NOISE_GLSL}
      uniform vec3 sunDir, moonDir, horizon, lit0, lit1, lit2, amb0, amb1, amb2; uniform vec4 A0, A1, A2, B0, B1, B2; uniform float halo, sunVis, lens; varying vec3 vDir;
      // density of one layer at point p (km in the layer's plane); k: kind
      float dens(float k, vec2 p, float cov, float sc){
        if (k < 1.5) {               // cirrus: patches of fine streaks along the wind, with hooked ends, clear sky between
          float pm = smoothstep(0.92 - cov, 1.1 - cov, fbm(p * 0.006 * sc + 0.3));
          if (pm < 0.01) return 0.0;
          vec2 q = vec2(p.x * 0.035, p.y * 0.12) * sc;
          float s = fbm(q + vec2(0.0, 0.3 * n1(q * 0.2)));
          return pm * smoothstep(0.42, 0.75, s) * (0.5 + 0.5 * n1(q * vec2(2.0, 5.0)));
        } else if (k < 2.5) {        // cirrostratus: a thin even veil, barely textured
          return cov * (0.55 + 0.45 * fbm(p * 0.02 * sc));
        } else if (k < 3.5) {        // altocumulus: small rounded cloudlets in rows ("mackerel sky"), in broad patches
          float pm = smoothstep(0.95 - cov, 1.15 - cov, fbm(p * 0.008 * sc + 0.7));
          if (pm < 0.01) return 0.0;
          vec2 q = p * 0.45 * sc;
          float rows = 0.5 + 0.5 * sin(q.y * 6.2832 * 0.42 + 3.0 * n1(q * 0.07));
          float cells = n1(q * vec2(0.5, 0.9)) * 0.7 + n1(q * 1.9) * 0.3;
          return pm * smoothstep(0.55, 0.72, cells * (0.65 + 0.45 * rows));
        } else if (k < 4.5) {        // stratocumulus: broad grey rolls with gaps
          vec2 q = p * 0.045 * sc;
          float n = fbm(q + vec2(0.0, 0.35 * sin(q.x * 2.0)));
          return smoothstep(1.0 - cov, 1.28 - cov, n + 0.15 * n1(q * 5.0));
        } else if (k < 5.5) {        // stratus / overcast: a low grey sheet, soft and almost even
          float n = fbm(p * 0.02 * sc);
          return clamp(cov * 1.05 - 0.25 + 0.35 * n, 0.0, 1.0);
        }
        // altostratus: a thick grey veil the sun shines through as through ground glass
        return clamp(cov * 0.85 + 0.25 * (fbm(p * 0.015 * sc) - 0.5), 0.0, 1.0);
      }
      vec4 layer(vec3 d, vec4 A, vec4 B, vec3 lit, vec3 amb){
        float k = A.x; if (k < 0.5) return vec4(0.0);
        float h = A.y, dist = h / max(d.y, 0.012);
        vec2 p = d.xz * dist + B.xy;
        float de = dens(k, p, A.z, B.z) * A.w;
        if (de < 0.004) return vec4(0.0);
        // one step toward the sun: thicker cloud there means this point is in its own shade
        // (only the thick low kinds; thin high ones are shaded by their own density, which halves their cost)
        float ds = de;
        if (k > 3.5) { vec2 toS = normalize(sunDir.xz + 1e-4) * 0.95; ds = dens(k, p + toS * 1.2, A.z, B.z) * A.w; }
        float shade = clamp(1.0 - (ds - de) * 1.6 - de * B.w, 0.25, 1.15);
        float fwd = pow(max(dot(d, sunDir), 0.0), 6.0), thin = 1.0 - de;
        // seen from below: sky light from around, and sunlight that gets through (less through thick or dark cloud)
        vec3 c = amb + lit * (0.65 * shade * (1.0 - 0.55 * de) * (1.0 - 0.6 * B.w)) + lit * fwd * thin * 1.0;   // silver edges toward the sun
        // far clouds fade into the horizon's haze
        float fade = 1.0 - exp(-dist / (h < 3.0 ? 28.0 : 70.0));
        c = mix(c, horizon, fade * 0.75);
        float a = clamp(de * (k > 4.5 ? 1.0 : 1.25), 0.0, 1.0) * smoothstep(0.004, 0.05, d.y) * (k < 3.5 ? smoothstep(0.015, 0.12, d.y) : 1.0) * (1.0 - 0.6 * fade);
        return vec4(c * a, a);
      }
      void main(){
        vec3 d = normalize(vDir);
        if (d.y < 0.0) discard;
        vec4 hi = layer(d, A2, B2, lit2, amb2), mi = layer(d, A1, B1, lit1, amb1), lo = layer(d, A0, B0, lit0, amb0);
        vec4 o = hi; o = mi + o * (1.0 - mi.a); o = lo + o * (1.0 - lo.a);
        // the 22° halo of an ice-crystal veil: a pale ring, a little red on the inside
        if (halo > 0.0) {
          float ang = degrees(acos(clamp(dot(d, sunDir), -1.0, 1.0)));
          float ring = exp(-pow((ang - 22.0) / 0.9, 2.0)), inner = exp(-pow((ang - 21.4) / 0.5, 2.0));
          vec3 hc = vec3(1.0) * ring * 0.16 + vec3(0.12, 0.03, 0.0) * inner;
          o.rgb += hc * halo * sunVis * smoothstep(0.0, 0.08, d.y);
        }
        gl_FragColor = vec4(o.rgb / max(o.a, 1e-4), 1.0);   // un-premultiply, to the output colour space, premultiply again
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * o.a, o.a);
      }`,
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,   // premultiplied
  });
}

// ---------------------------------------------------------------- shaped clouds (billboards)
export const SHAPE = { cumulus: 0, congestus: 1, cumulonimbus: 2, lenticular: 3 };
function shapeMaterial() {
  const U = { noise: { value: noiseTex() }, sunDir: { value: new Vector3(0, 1, 0) }, lit: { value: new Color() }, amb: { value: new Color() }, base: { value: new Color() }, horizon: { value: new Color() }, time: { value: 0 }, vis: { value: 1 } };
  return new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: `attribute vec4 iDir; attribute vec4 iShape; uniform float time; varying vec2 vUv; varying vec4 vShape; varying vec3 vR, vU, vF; varying float vFade, vDistK;
      void main(){
        // iDir: direction from the eye (xyz), distance in km (w); iShape: width (rad), height/width, kind, seed
        vec3 f = normalize(iDir.xyz), up0 = vec3(0.0, 1.0, 0.0);
        vec3 r = normalize(cross(up0, -f)), u = cross(-f, r);
        vec2 q = position.xy;            // -1..1 quad
        float w = iShape.x, hgt = w * iShape.y;
        vec3 dir = normalize(f + r * q.x * w * 0.5 + u * (q.y * 0.5 + 0.5) * hgt);   // base on the cloud's direction
        vec4 p = projectionMatrix * viewMatrix * vec4(cameraPosition + dir * 820.0, 1.0); p.z = p.w * 0.99992; gl_Position = p;
        vUv = vec2(q.x, (q.y * 0.5 + 0.5) * 2.0 * iShape.y); vShape = iShape; vR = r; vU = u; vF = -f;
        vDistK = 1.0 - exp(-iDir.w / 30.0); vFade = smoothstep(-0.01, 0.03, f.y);
      }`,
    fragmentShader: `${NOISE_GLSL}
      uniform vec3 sunDir, lit, amb, base, horizon; uniform float time, vis; varying vec2 vUv; varying vec4 vShape; varying vec3 vR, vU, vF; varying float vFade, vDistK;
      float h1(float x){ return fract(sin(x * 91.345) * 47453.21); }
      void main(){
        float kind = vShape.z, seed = vShape.w, H = vShape.y * 2.0;
        vec2 uv = vUv;                                   // x: -1..1 across, y: 0..H up (in half-widths)
        vec2 wob = vec2(n1(uv * 0.35 + seed), n1(uv * 0.35 + seed + 0.5)) - 0.5;
        float lumpy = kind > 2.5 ? 0.06 : 0.32;
        vec2 p = uv + wob * lumpy + (vec2(n1(uv * 1.3 + seed * 3.0), n1(uv * 1.3 + seed * 5.0)) - 0.5) * lumpy * 0.45;
        float best = 0.0; vec3 nrm = vec3(0.0, 0.0, 1.0);
        for (int i = 0; i < 11; i++) {
          float fi = float(i), a = h1(seed * 13.0 + fi), b = h1(seed * 29.0 + fi * 1.7), c = h1(seed * 7.0 + fi * 3.1);
          vec2 cen; float rad; vec2 sq = vec2(1.0);
          if (kind < 0.5) {            // cumulus: a flat-based heap, wider than tall
            cen = vec2((a - 0.5) * 1.0, 0.12 + b * 0.4 * H); rad = 0.24 + c * 0.26;
          } else if (kind < 1.5) {     // towering cumulus: a column of heads
            cen = vec2((a - 0.5) * 0.9 * (1.0 - fi / 14.0), fi / 10.0 * H * 0.8 + 0.1); rad = 0.3 + c * 0.25;
          } else if (kind < 2.5) {     // cumulonimbus: a broad tower and a flat anvil spreading at the top
            if (fi < 7.0) { cen = vec2((a - 0.5) * 0.7, fi / 7.0 * H * 0.72 + 0.2); rad = 0.32 + c * 0.24; }
            else { cen = vec2((a - 0.5) * 1.6 + 0.25, H * (0.86 + b * 0.06)); rad = 0.55 + c * 0.3; sq = vec2(1.0, 4.5); }
          } else {                     // lenticular: smooth lenses stacked like plates
            if (fi > 3.0) break;
            cen = vec2((a - 0.5) * 0.25, 0.25 + fi * 0.22 * H / 0.9); rad = 1.0 - fi * 0.16 - c * 0.1; sq = vec2(1.0, 7.0 + b * 3.0);
          }
          vec2 d = (p - cen) * sq / rad; float hh = 1.0 - dot(d, d);
          if (hh > best) { best = hh; nrm = normalize(vec3(d / sq, sqrt(max(hh, 0.0)) * 1.2)); }
        }
        float baseY = kind > 2.5 ? -1.0 : 0.08 + n1(uv * vec2(0.6, 0.1) + seed) * 0.05;
        float a = smoothstep(0.0, kind > 2.5 ? 0.25 : 0.12, best) * smoothstep(baseY - 0.02, baseY + 0.06, p.y);
        if (a < 0.01) discard;
        // fine cauliflower detail on the normal
        vec2 g = vec2(n1(p * 2.7 + seed) - n1(p * 2.7 + seed + vec2(0.02, 0.0)), n1(p * 2.7 + seed) - n1(p * 2.7 + seed + vec2(0.0, 0.02))) * (kind > 2.5 ? 2.0 : 9.0);
        nrm = normalize(nrm + vec3(g, 0.0));
        vec3 L = vec3(dot(sunDir, vR), dot(sunDir, vU), dot(sunDir, vF));
        float diff = clamp(0.45 + 0.55 * dot(nrm, L), 0.0, 1.0);
        float rim = pow(1.0 - nrm.z, 2.0) * max(-L.z, 0.0) * 1.6;          // the bright edge of a cloud with the sun behind
        float low = (1.0 - smoothstep(baseY, baseY + 0.5, p.y));                   // the darker, flat underside
        vec3 c = amb * (0.75 + 0.35 * nrm.y) + lit * (diff * (1.0 - 0.55 * low) + rim);
        c = mix(c, base, low * 0.45);
        c = mix(c, horizon, vDistK * 0.7);
        a *= vFade * vis * (1.0 - 0.45 * vDistK);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a);
      }`,
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  });
}

const MAXSHAPES = 28;
export function makeClouds(scene) {
  const dome = new Mesh(new SphereGeometry(860, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2 + 0.02), layerMaterial());
  dome.renderOrder = -8; dome.frustumCulled = false; scene.add(dome);
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const iDir = new InstancedBufferAttribute(new Float32Array(MAXSHAPES * 4), 4), iShape = new InstancedBufferAttribute(new Float32Array(MAXSHAPES * 4), 4);
  g.setAttribute('iDir', iDir); g.setAttribute('iShape', iShape); g.instanceCount = 0;
  const shapes = new Mesh(g, shapeMaterial()); shapes.renderOrder = -7.5; shapes.frustumCulled = false; scene.add(shapes);
  const DU = dome.material.uniforms, SU = shapes.material.uniforms;
  return {
    dome, shapes, DU, SU, MAXSHAPES,
    setLayer(i, kind, h, cov, den, wx, wy, sc, dark) { DU['A' + i].value.set(kind, h, cov, den); DU['B' + i].value.set(wx, wy, sc, dark); },
    setShapes(list) {   // [{ dir: Vector3, dist km, w rad, hw, kind, seed }]
      const n = Math.min(list.length, MAXSHAPES);
      for (let i = 0; i < n; i++) { const s = list[i]; iDir.setXYZW(i, s.dir.x, s.dir.y, s.dir.z, s.dist); iShape.setXYZW(i, s.w, s.hw, s.kind, s.seed); }
      iDir.needsUpdate = iShape.needsUpdate = true; g.instanceCount = n; shapes.visible = n > 0;
    },
    place(camera) { dome.position.copy(camera.position); },
  };
}
