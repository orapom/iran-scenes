// Clouds for the shared sky, cheap enough for every scene (~0.3-0.6 ms at 2560×1600 on an M3 Pro):
//  - a layer dome: up to three flat layers seen in perspective (a ray from the eye to a plane at the layer's height),
//    each one kind: cirrus streaks, a cirrostratus veil with its 22° halo, altocumulus "mackerel" rows, stratocumulus
//    rolls, low stratus / overcast, altostratus; lit by the sun's real direction with one step of self-shadow and a
//    silver edge toward the sun; high layers stay sunlit (pink, then red) for minutes after the ground's sunset;
//  - billboards for the clouds with a shape: fair-weather cumulus, towering cumulus and cumulonimbus with an anvil,
//    and the lens-shaped cap (lenticular) clouds over a peak; each one a heap of big domes joined softly, with small
//    heads on them (puffs.js): white sunlit tops, a flat light-grey base, an opaque middle and wispy edges.
// Both are drawn behind every solid thing (depth at the far plane), in front of the sky, the stars, the sun and moon.
import { ShaderMaterial, Mesh, SphereGeometry, BackSide, DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, RedFormat, UnsignedByteType,
  InstancedBufferGeometry, InstancedBufferAttribute, Float32BufferAttribute, Vector3, Vector4, Color,
  CustomBlending, AddEquation, OneFactor, OneMinusSrcAlphaFactor } from 'three';
import { puffTex, makeHeads } from './puffs.js';

// a tileable fbm noise texture (256², one channel), made once
let NOISE = null;
export function noiseTex() {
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
    noise: { value: noiseTex() }, puff: { value: null }, moonVis: { value: 0 }, sunDir: { value: new Vector3(0, 1, 0) }, moonDir: { value: new Vector3(0, 1, 0) }, horizon: { value: new Color() },
    // per layer: kind, height km, coverage, density | wind x, wind y, scale, darkness | lit colour, ambient colour
    A0: L(), A1: L(), A2: L(), B0: L(), B1: L(), B2: L(),
    lit0: { value: new Color() }, lit1: { value: new Color() }, lit2: { value: new Color() },
    amb0: { value: new Color() }, amb1: { value: new Color() }, amb2: { value: new Color() },
    halo: { value: 0 }, sunVis: { value: 1 }, lens: { value: 1 },
  };
  return new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); p.z = p.w; gl_Position = p; }`,
    fragmentShader: `${NOISE_GLSL}
      uniform sampler2D puff; uniform float moonVis; uniform vec3 sunDir, moonDir, horizon, lit0, lit1, lit2, amb0, amb1, amb2; uniform vec4 A0, A1, A2, B0, B1, B2; uniform float halo, sunVis, lens; varying vec3 vDir;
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
        } else if (k < 3.5) {        // altocumulus: small rounded cloudlets in rows ("mackerel sky"), in broad patches, soft at every edge
          float pm = smoothstep(0.86 - cov, 1.26 - cov, fbm(p * 0.008 * sc + 0.7));
          if (pm < 0.02) return 0.0;
          // round heads (puffs.js), bent by a smooth noise and mixed from two turned nets so that no pattern repeats; toward a patch's rim
          // the cloudlets get smaller and thinner instead of being cut
          vec2 q = p * sc, w = vec2(textureLod(noise, q * 0.013, 3.0).r, textureLod(noise, q.yx * 0.013 + 0.4, 3.0).r) - 0.5;
          vec2 u = q * vec2(0.21, 0.27) + w * 1.1;
          vec4 a = texture2D(puff, u), b = texture2D(puff, mat2(0.80, 0.60, -0.60, 0.80) * u * 0.57 + 0.37);
          float rows = sin(q.y * 2.6 + q.x * 0.5 + 14.0 * w.x);
          float body = a.r * 0.6 + b.r * 0.4 + (a.a - 0.5) * 0.18 + 0.09 * rows;
          return smoothstep(0.0, 0.4, body + (pm - 1.0) * 0.45 - 0.63);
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
        if (moonVis > 0.0) {         // before the moon a cloud is lit from behind: the disc shines through it, dimmed, in a soft glow
          float m = distance(d, moonDir) * 57.3 / lens;
          c += vec3(0.62, 0.66, 0.74) * moonVis * (0.55 * exp(-m / 1.6) + 0.12 * exp(-m / 6.0)) * (1.0 - 0.5 * de);
          a *= 1.0 - 0.6 * moonVis * (1.0 - smoothstep(0.9, 2.6, m));
        }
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
  const U = { noise: { value: noiseTex() }, puff: { value: null }, heads: { value: null }, sunDir: { value: new Vector3(0, 1, 0) }, lit: { value: new Color() }, amb: { value: new Color() }, base: { value: new Color() }, horizon: { value: new Color() }, time: { value: 0 }, vis: { value: 1 } };
  return new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: `attribute vec4 iDir; attribute vec4 iShape; uniform float time; varying vec2 vUv; varying vec4 vShape; varying vec3 vR, vU, vF; varying float vFade, vDistK, vRow;
      void main(){ vRow = float(gl_InstanceID);
        // iDir: direction from the eye (xyz), distance in km (w); iShape: width (rad), height/width, kind, seed
        vec3 f = normalize(iDir.xyz), up0 = vec3(0.0, 1.0, 0.0);
        vec3 r = normalize(cross(up0, -f)), u = cross(-f, r);
        vec2 q = position.xy;            // -1..1 quad
        float w = iShape.x, hgt = w * iShape.y;
        vec3 dir = normalize(f + r * q.x * w * 0.5 + u * (q.y * 0.5 + 0.5) * hgt);   // base on the cloud's direction
        vec4 p = projectionMatrix * viewMatrix * vec4(cameraPosition + dir * 820.0, 1.0); p.z = p.w; gl_Position = p;
        vUv = vec2(q.x, (q.y * 0.5 + 0.5) * 2.0 * iShape.y); vShape = iShape; vR = r; vU = u; vF = -f;
        vDistK = 1.0 - exp(-iDir.w / 30.0); vFade = smoothstep(-0.01, 0.03, f.y);
      }`,
    fragmentShader: `${NOISE_GLSL}
      uniform sampler2D puff; uniform highp sampler2D heads; varying float vRow; uniform vec3 sunDir, lit, amb, base, horizon; uniform float time, vis; varying vec2 vUv; varying vec4 vShape; varying vec3 vR, vU, vF; varying float vFade, vDistK;
      float h1(float x){ return fract(sin(x * 91.345) * 47453.21); }
      void main(){
        float kind = vShape.z, seed = vShape.w, H = vShape.y * 2.0, lens = step(2.5, kind);
        vec2 uv = vUv;                                   // x: -1..1 across, y: 0..H up (in half-widths)
        vec2 off = vec2(h1(seed), h1(seed + 3.0));
        // broad bends only (the smooth, coarse levels of the noise): the fine grain belongs to the edge, not to the shape
        vec2 wob = vec2(textureLod(noise, uv * 0.3 + off, 3.0).r, textureLod(noise, uv * 0.3 + off.yx + 0.5, 3.0).r) - 0.5;
        vec2 p = uv + wob * (lens > 0.5 ? 0.06 : 0.22);
        // the big heads: domes joined by a soft maximum, so light turns smoothly from one to the next
        float sum = 0.0; vec2 slope = vec2(0.0);
        for (int i = 0; i < 11; i++) {
          vec4 hd = texelFetch(heads, ivec2(i, int(vRow + 0.5)), 0); if (hd.z <= 0.0) break;
          vec2 sq = vec2(1.0, hd.w), d = (p - hd.xy) * sq / hd.z; float w = exp(6.0 * max(1.0 - dot(d, d), -3.0));
          sum += w; slope += w * d / sq;
        }
        float body = log(sum) / 6.0; slope /= sum;       // body: > 0 inside, up to ~1.2 in the thick middle
        // the small heads on them, and the wisps at the rim (both fade out by themselves when small on the screen)
        vec4 pf = texture2D(puff, (uv + wob * 0.05) * 0.36 + off); vec2 g = (pf.gb - 0.5) * 2.0;
        float wisp = texture2D(puff, uv * 1.1 + off.yx).a - 0.5, puffy = 1.0 - lens;
        if (kind > 1.5 && kind < 2.5) puffy *= 1.0 - 0.8 * smoothstep(H * 0.7, H * 0.8, p.y);   // the anvil is ice: smooth
        float edge = body + puffy * (pf.r - 0.5) * 0.9 + wisp * mix(0.34, 0.15, lens);
        float baseY = lens > 0.5 ? -1.0 : 0.1 + wob.x * 0.05;
        float a = smoothstep(0.02, 0.4, edge) * smoothstep(baseY - 0.07, baseY + 0.09, uv.y + wisp * 0.1 + (pf.r - 0.5) * 0.08 * puffy);
        a *= smoothstep(1.0, 0.9, abs(uv.x)) * smoothstep(H, H * 0.93, uv.y);   // never the straight edge of the card
        if (a < 0.004) discard;
        vec2 sl = slope * 0.85 - g * puffy * 2.3;
        vec3 nrm = normalize(vec3(sl, sqrt(max(1.0 - dot(slope, slope), 0.0)) * 0.8 + 0.25));
        // light inside a cloud is scattered many times: it wraps far round, and a cloud before the sun still glows
        vec3 L = vec3(dot(sunDir, vR), dot(sunDir, vU), dot(sunDir, vF));
        float back = max(-L.z, 0.0), diff = clamp(0.5 + 0.5 * dot(nrm, normalize(vec3(L.x * 0.6, L.y * 0.6 + 0.45, mix(L.z, 0.35, 0.75)))), 0.0, 1.0);
        diff = smoothstep(0.1, 0.85, diff);   // (the open sky above lights it too: always a little from the top)
        float thin = 1.0 - smoothstep(0.1, 0.75, edge), rim = thin * back * back * 0.7;      // the bright edge of a cloud with the sun behind
        float up = smoothstep(baseY, baseY + clamp(H * 0.55, 0.4, 0.8), uv.y);                       // the shaded flat underside
        float cre = mix(1.0, 0.66 + 0.44 * smoothstep(0.2, 0.8, pf.r), puffy);                                     // a little less light between the heads
        float sh = mix(0.3, 1.0, up) * mix(0.62, 1.0, diff) * cre * (1.0 - 0.22 * back * (1.0 - thin));
        vec3 c = amb * (0.85 + 0.35 * up) + lit * (sh + rim);
        c = mix(c, base + lit * 0.32, (1.0 - up) * 0.5);
        c = mix(c, horizon, vDistK * 0.55);
        a *= vFade * vis * (1.0 - 0.1 * vDistK);
        gl_FragColor = vec4(c / max(1.0, max(c.r, max(c.g, c.b))), 1.0);   // (keeps its hue where it is brightest)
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
  const DU = dome.material.uniforms, SU = shapes.material.uniforms, heads = makeHeads(MAXSHAPES); SU.heads.value = heads.tex;
  return {
    dome, shapes, DU, SU, MAXSHAPES,
    setLayer(i, kind, h, cov, den, wx, wy, sc, dark) { if (kind === KIND.altocumulus && !DU.puff.value) DU.puff.value = puffTex(); DU['A' + i].value.set(kind, h, cov, den); DU['B' + i].value.set(wx, wy, sc, dark); },
    setShapes(list) {   // [{ dir: Vector3, dist km, w rad, hw, kind, seed }]
      const n = Math.min(list.length, MAXSHAPES); if (n && !SU.puff.value) SU.puff.value = puffTex();
      for (let i = 0; i < n; i++) { const s = list[i]; iDir.setXYZW(i, s.dir.x, s.dir.y, s.dir.z, s.dist); iShape.setXYZW(i, s.w, s.hw, s.kind, s.seed); heads.set(i, s.kind, s.seed, s.hw); }
      iDir.needsUpdate = iShape.needsUpdate = true; g.instanceCount = n; shapes.visible = n > 0;
    },
    place(camera) { dome.position.copy(camera.position); },
  };
}
