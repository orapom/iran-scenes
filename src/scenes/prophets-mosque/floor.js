// The courtyards' paving (air03, p2-aer02, umbd01, night04): polished grey-white marble laid as a carpet of great framed
// panels between plain strips, placed and sized by the satellite picture of 26 Sept 2025 (NOTES.md#floor). In the south court, from the
// wall outward: medallion panels (a double dark border; a chain of terracotta squares drawing a large diamond with a small one at either
// end, a ring of dark squares in its middle), plain bordered panels, medallions again, great panels of hexagons, medallions; in the other
// courts square panels in grey frames only; a rectangle of plain white marble round the mosque. The marble mirrors what stands on it: a planar
// reflection, drawn out toward the viewer as polish does, faint by day, strong at night, with pools of lamplight.
import { MeshStandardMaterial, PlaneGeometry, Shape, Path, ShapeGeometry, Vector2, DataTexture, RedFormat, LinearFilter } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { YARD, LAMPS, UMBRELLAS, OTT } from './plan.js';

export const meta = {
  id: 'prophets-mosque/floor', name: { fa: 'سنگ‌فرش مرمر صحن', en: 'The marble paving' }, kind: 'material', place: 'prophets-mosque', made: 'code',
  size: { w: 700, d: 650, h: 0 }, sources: ['places/prophets-mosque/NOTES.md#floor'], budget: { tris: 2 },
};

// the pools of light under the lamps and the umbrellas' lanterns at night, summed once into a small picture of the whole yard (2.7 m a point)
function pools() {
  const w = 256, h = 240, a = new Float32Array(w * h), sx = (YARD.x1 - YARD.x0) / w, sz = (YARD.z1 - YARD.z0) / h, r = 11;
  for (const [x, z, k] of [...UMBRELLAS.map(([x, z]) => [x, z, 0.75]), ...LAMPS.map(([x, z]) => [x, z, 1])]) { const i0 = Math.round((x - YARD.x0) / sx - 0.5), j0 = Math.round((z - YARD.z0) / sz - 0.5); for (let j = Math.max(0, j0 - r); j <= Math.min(h - 1, j0 + r); j++) for (let i = Math.max(0, i0 - r); i <= Math.min(w - 1, i0 + r); i++) { const u = YARD.x0 + (i + 0.5) * sx - x, v = YARD.z0 + (j + 0.5) * sz - z; a[j * w + i] += k * Math.exp(-(u * u + v * v) / 130); } }
  const t = new DataTexture(Uint8Array.from(a, (v) => Math.min(255, v * 127.5)), w, h, RedFormat); t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

export function floor(renderer, U, skip = () => [], outline = null, holes = []) {   // outline: [x, z] of the paving's edge, else the whole yard; holes: [x0, x1, z0, z1] of the stair wells
  const at2 = ([x, z]) => new Vector2(x - (YARD.x0 + YARD.x1) / 2, (YARD.z0 + YARD.z1) / 2 - z), cut = (o, H) => { const s = new Shape(o.map(at2)); for (const [a, b, c, d] of H) s.holes.push(new Path([[a, c], [b, c], [b, d], [a, d]].map(at2))); return s; };
  const size = renderer.getDrawingBufferSize(new Vector2()), res = 0.3;
  const w = YARD.x1 - YARD.x0, l = YARD.z1 - YARD.z0;
  const refl = new Reflector(outline ? new ShapeGeometry(cut(outline, holes)) : new PlaneGeometry(w, l), { textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: 0 });
  const tm = refl.material.uniforms.textureMatrix.value, rt = refl.getRenderTarget();
  refl.material.dispose();
  const uMir = { value: 1 };
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tRefl: { value: rt.texture }, uTM: { value: tm }, uNight: U.uNight, uLamp: U.uLamp, tNoise: { value: U.noise }, uMir, tPool: { value: pools() } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTM; varying vec4 vRUv; varying vec3 vWq;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvRUv = uTM * vec4(position, 1.0); vWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tRefl, tNoise, tPool; uniform float uNight, uLamp, uMir;
      varying vec4 vRUv; varying vec3 vWq; float gR;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ln(float d, float w){ float a = fwidth(d) * 0.8; return (1.0 - smoothstep(w - a * 0.5, w + a, abs(d))) * min(1.0, (w * 2.5) / (w * 1.5 + a)); }
      float sqb(vec2 q, float h, float w, float per){ // a square outline of half side h drawn in separate squares
        vec2 a = abs(q); float m = max(a.x, a.y), t = a.x > a.y ? q.y : q.x; float f = abs(fract(t / per + 0.5) - 0.5) * per;
        float e = fwidth(m) + 0.01; return (1.0 - smoothstep(w, w + e, abs(m - h))) * (1.0 - smoothstep(per * 0.36, per * 0.36 + e, f)); }
      vec4 hexc(vec2 p, float s, out vec2 g){ // distance to the hexagon's edge, to its middle, a number of its own, distance to the nearest corner; g: from its middle, m
        const vec2 r = vec2(1.0, 1.7320508); p /= s; vec2 a = mod(p, r) - r * 0.5, b = mod(p - r * 0.5, r) - r * 0.5; g = dot(a, a) < dot(b, b) ? a : b;
        vec2 q = abs(g); float id = h21(floor((p - g) * 2.0 + 0.5)); g *= s; return vec4((0.5 - max(dot(q, vec2(0.5, 0.8660254)), q.x)) * s, length(g), id, min(length(q - vec2(0.0, 0.57735)), length(q - vec2(0.5, 0.288675))) * s); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec2 p = vWq.xz;
        float n1 = texture2D(tNoise, p * 0.06).r, n2 = texture2D(tNoise, p * 0.31 + 0.2).g, n3 = texture2D(tNoise, p * 0.013).b;
        float px = fwidth(p.x) + fwidth(p.y);
        // slabs 1.2 m, each its own shade, with fine joints
        vec2 s = p / 1.2; vec2 sf = abs(fract(s) - 0.5); float joint = ln(0.5 - max(sf.x, sf.y), 0.006);
        // each slab's veins run one way: soft drawn-out clouds, broken off along their length, never a closed line
        float va = h21(floor(s) + 11.0) * 6.2832; vec2 vq = vec2(dot(p, vec2(cos(va), sin(va))), dot(p, vec2(-sin(va), cos(va)))) + 7.0 * h21(floor(s) + 5.0);
        vec3 v1 = texture2D(tNoise, vq * vec2(0.06, 0.85)).rgb; float vein = smoothstep(0.50, 0.78, v1.g * 0.6 + v1.r * 0.4) * smoothstep(0.38, 0.62, n1) * 0.05;
        vec3 c = vec3(0.35, 0.355, 0.35) * (0.88 + 0.18 * h21(floor(s)) + 0.13 * n2 + 0.10 * n3) - vein;
        // which panel, by the satellite picture: in the south court rows in z and columns in x (100.3 m repeat: wide, wide, small)
        float z = p.y, zm = z, zc = 0.0, hz = 0.0, xm, xc, hx; int kind = 0; bool white = p.x > -233.0 && p.x < 234.5 && z > -316.0 && z < -11.0, two = false;
        if (z > -11.0) {
          if (z < 10.0) { zc = 0.3; hz = 9.4; kind = 1; } else if (z > 13.8 && z < 27.0) { zc = 20.4; hz = 6.4; kind = 2; } else if (z > 31.0 && z < 51.0) { zc = 41.0; hz = 9.8; kind = 1; }
          else if (z > 55.0 && z < 95.4) { zc = 75.2; hz = 20.1; kind = 3; } else if (z > 99.0 && z < 119.6) { zc = 109.3; hz = 10.0; kind = 1; }
          xm = mod(p.x + 34.2, 100.3); if (xm < 35.1) { xc = 16.2; hx = 16.2; } else if (xm < 72.8) { xc = 54.0; hx = 16.2; } else { xc = 85.2; hx = 9.8; if (kind == 3) { kind = 1; two = true; } }
        } else {   // the other courts: square panels in double grey frames, 24 m apart, no red (seen where the ground is open); round the mosque white marble without a pattern
          xm = mod(p.x - (p.x > 200.0 ? 239.6 : p.x < -200.0 ? -259.0 : 42.2), 24.0); zm = mod(z + 137.0, 24.0); xc = zc = 12.0; hx = hz = 10.3; kind = 4;
        }
        if (white) kind = 0;
        vec2 q = vec2(xm - xc, zm - zc); vec2 e = vec2(hx, hz) - abs(q); float d = min(e.x, e.y);
        float inn = step(0.0, d) * step(0.5, float(kind));
        float dark = (ln(d - 0.18, 0.20) + ln(d - 0.92, 0.13)) * inn; vec3 red = vec3(0.235, 0.050, 0.038), ink = vec3(0.105, 0.11, 0.118);
        float rd = 0.0;
        if (kind == 1 && inn > 0.5) {
          if (two) q.y -= q.y > 0.0 ? 7.4 : -7.4;
          bool wide = hx > 12.0; vec2 u = vec2(q.x + q.y, q.x - q.y) * 0.70711; float o = wide ? 9.6 : 7.4, H = wide ? 4.9 : 3.7, h2 = 1.95;
          rd = sqb(u, H, 0.33, H * 2.0 / (wide ? 7.0 : 6.0));
          // wide panels: a small square at either end of the diamond; small ones: the diamond's own sides run on past its corners
          if (wide) { vec2 v = vec2(abs(q.x) - o, q.y); rd = max(rd, sqb(vec2(v.x + v.y, v.x - v.y) * 0.70711, h2, 0.30, 0.85)); }
          else { vec2 a = abs(u); float e2 = fwidth(u.x) + 0.01; for (int i = 0; i < 2; i++) { vec2 b = i == 0 ? a : a.yx; rd = max(rd, (1.0 - smoothstep(0.33, 0.33 + e2, abs(b.x - H))) * step(b.y, H + 2.6) * (1.0 - smoothstep(0.37, 0.37 + e2, abs(fract(b.y / 1.033 + 0.5) - 0.5) * 1.033))); } }
          dark = max(dark, sqb(u, 2.35, 0.46, 1.57));   // turned with the diamond, half its size (air03, p2-aer02)
          // the ground of the panel is cut on the diagonal, stone by stone
          vec2 us = u / 1.28; joint = max(joint * 0.3, ln(0.5 - max(abs(fract(us.x) - 0.5), abs(fract(us.y) - 0.5)), 0.006));
          c *= 0.95 + 0.10 * h21(floor(us) + 7.0);
        }
        if (kind == 3 && inn > 0.5 && d > 1.4) {
          // round stones packed like a honeycomb, each of its own grey or white, a few with a breath of peach, small pale stones where three meet, all
          // softly parted (p2-aer02). Seen flat, from a standing eye, the polish swallows nearly all of it (day02, night09)
          float up = normalize(cameraPosition - vWq).y, see = smoothstep(0.06, 0.60, up), high = smoothstep(9.0, 26.0, cameraPosition.y);
          if (see < 0.004) { c *= 0.97; joint *= 0.8; } else { vec2 g; vec4 hx = hexc(q, 2.5, g); float i2 = fract(hx.z * 57.3), i3 = fract(hx.z * 13.7);
          float disc = 1.0 - smoothstep(1.07, 1.13 + px, hx.y + 0.04 * (n2 - 0.5)), gem = (1.0 - smoothstep(0.15, 0.24 + px, hx.w)) * (1.0 - disc);
          vec3 tone = c * mix(mix(0.86, 0.70, high), 0.95 + mix(0.12, 0.22, high) * i2, disc) * (1.0 + mix(0.18, 0.34, high) * gem);
          tone *= mix(vec3(1.0), mix(vec3(0.975, 1.0, 1.02), vec3(1.10, 1.0, 0.87), step(0.62, hx.z)), disc * (0.35 + 0.5 * i3) * (1.0 + 0.5 * high) * (1.0 - smoothstep(0.2, 1.05, hx.y)));
          float a1 = i2 * 3.14159, cut = max(ln(dot(g, vec2(cos(a1), sin(a1))) - (i3 - 0.5) * 0.7, 0.006), step(0.45, i3) * ln(dot(g, vec2(-sin(a1), cos(a1))) - (i2 - 0.5) * 0.8, 0.006)) * disc;   // the slabs a round stone is laid of
          tone *= 1.0 - 0.10 * disc * smoothstep(0.03, 0.0, abs(sin(dot(g, vec2(sin(a1 + 0.7), cos(a1 + 0.7))) * 1.7 + n1 * 7.0 + hx.z * 20.0)) * 0.3);   // and its vein
          float part = mix(0.40, 0.75, high) * (1.0 - smoothstep(0.012, 0.045 + px, abs(hx.y - 1.12)));
          c = mix(c * 0.97, tone, see); joint = mix(joint * 0.8, max(max(joint * 0.25, cut * 0.8), part), see); }
        }
        if (kind == 2) dark = max(dark, ln(q.y, 0.07) * inn * step(1.2, d));   // one thin line down the middle of the plain panels
        if (white) { vec2 g = abs(fract(p / vec2(1.2, 0.6)) - 0.5); c = vec3(0.50, 0.505, 0.50) * (0.92 + 0.10 * h21(floor(p / vec2(1.2, 0.6))) + 0.08 * n3); joint = ln(0.5 - max(g.x, g.y), 0.008) * 0.8; }
        else if (d < 0.0 || kind == 0) { vec2 g = abs(fract(p / 0.6) - 0.5); joint = max(joint, ln(0.5 - max(g.x, g.y), 0.010)); c *= vec3(0.98, 0.955, 0.90); }   // the ways between: small beige stones
        c *= 1.0 - joint * 0.30;
        c = mix(c, ink * (0.85 + 0.4 * n2), clamp(dark, 0.0, 1.0) * 0.92); c = mix(c, red * (0.8 + 0.45 * n2), clamp(rd, 0.0, 1.0) * 0.92);
        // foot traffic: broad dull and polished patches
        c *= 0.93 + 0.14 * n1;
        diffuseColor.rgb = c;
        gR = 0.20 + 0.05 * h21(floor(s) + 3.0) + 0.14 * n2 + 0.10 * n1 + joint * 0.3;
      }`)
      .replace('#include <opaque_fragment>', `      { // by day a shadow also takes part of the sky's fill and the reflections: how much of the sun arrives, against all of it
        float full = 0.0;
        #if NUM_DIR_LIGHTS > 0
          for (int i = 0; i < NUM_DIR_LIGHTS; i++) full += directionalLights[i].color.g * max(dot(normal, directionalLights[i].direction), 0.0);
        #endif
        full *= 0.31831 * diffuseColor.g; float lit = clamp(reflectedLight.directDiffuse.g / max(full, 1e-4), 0.0, 1.0);
        outgoingLight *= mix(1.0, mix(0.42, 1.0, lit), smoothstep(0.004, 0.03, full) * (1.0 - uNight)); }
      #include <opaque_fragment>`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        vec3 V = normalize(cameraPosition - vWq);
        float fres = 0.04 + 0.96 * pow(1.0 - clamp(V.y, 0.0, 1.0), 9.0);
        // the polish draws reflections out along the line of sight into long soft streaks on solid stone (night09, marb02): five taps
        vec4 ruv = vRUv; float sp = (0.012 + gR * 0.085) * ruv.w; vec3 rc = vec3(0.0); float ws = 0.0;
        float dz = (h21(gl_FragCoord.xy) - 0.5) * 0.8;
        for (int i = -2; i <= 2; i++) { float f = (float(i) + dz) / 2.0, w = exp(-f * f * 2.0); rc += w * min(texture2DProj(tRefl, ruv + vec4(0.07 * sp * f * float(1 - 2 * (i & 1)), f * sp, 0.0, 0.0)).rgb, vec3(3.0)); ws += w; }
        rc /= ws;
        float k = mix(0.6, 0.78, uNight) * (1.0 - smoothstep(0.30, 0.62, gR) * 0.6);
        float amt = uMir * clamp(k * (0.05 + fres * 0.95), 0.0, 0.8);
        diffuseColor.rgb *= 1.0 - amt;
        totalEmissiveRadiance += rc * amt * mix(0.85, 1.0, uNight);
        // night: pools of warm light under the lamp columns and the floodlit front's spill
        float pool = 0.0;
        pool += 2.0 * texture2D(tPool, (vWq.xz - vec2(${YARD.x0.toFixed(1)}, ${YARD.z0.toFixed(1)})) / vec2(${(YARD.x1 - YARD.x0).toFixed(1)}, ${(YARD.z1 - YARD.z0).toFixed(1)})).r;
        pool += 0.7 * exp(-max(vWq.z - ${OTT.zS.toFixed(1)}, 0.0) / 14.0) * step(${(OTT.x0 - 6).toFixed(1)}, vWq.x) * step(vWq.x, ${(OTT.x1 + 6).toFixed(1)});
        pool = 0.16 + pool * 0.8;
        totalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(0.60, 0.62, 0.62) * pool * (1.0 - amt * 0.4);
      }`);
  };
  mat.customProgramCacheKey = () => 'pm-floor';
  refl.material = mat;
  refl.rotation.x = -Math.PI / 2; refl.position.set((YARD.x0 + YARD.x1) / 2, 0, (YARD.z0 + YARD.z1) / 2);
  refl.receiveShadow = true;
  const before = refl.onBeforeRender;
  refl.onBeforeRender = function (r, scene, camera) {
    if (!uMir.value) return;   // switched off by the scene (nobody near the marble)
    const hidden = skip(scene).filter((o) => o.visible); for (const o of hidden) o.visible = false;
    before.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true;
  };
  return {
    mesh: refl, mirror(on) { uMir.value = on ? 1 : 0; },
    update() {
      renderer.getDrawingBufferSize(size);
      const W = Math.max(256, Math.round(size.x * res)), H = Math.max(256, Math.round(size.y * res));
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    },
  };
}

// alone: a 120 m square of the paving with its reflection
import { partU, partRoot } from './surface.js';
export function build(ctx) { const U = partU(); return partRoot(U, floor(ctx.renderer, U).mesh); }
