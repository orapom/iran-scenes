// The courtyards' paving (air03, p2-aer02, umbd01, night04): polished grey-white marble laid as a carpet of great framed
// panels between plain strips. South of the hall, from the wall outward: a row of medallion panels (a double dark
// border; a chain of terracotta squares drawing a large diamond with a small one at either end, a ring of dark squares
// in its middle), a row of plain bordered panels, a second medallion row, a row of great panels of hexagons with rose
// centres, and again. Placed from the aerial photos (NOTES.md#floor). The marble mirrors what stands on it: a planar
// reflection, drawn out toward the viewer as polish does, faint by day, strong at night, with pools of lamplight.
import { MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, Vector2, Vector3, DataTexture, RedFormat, LinearFilter } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { YARD, LAMPS, UMBRELLAS, OTT } from './plan.js';

export const meta = {
  id: 'prophets-mosque/floor', name: { fa: 'سنگ‌فرش مرمر صحن', en: 'The marble paving' }, kind: 'material', place: 'prophets-mosque', made: 'code',
  size: { w: 700, d: 650, h: 0 }, sources: ['places/prophets-mosque/NOTES.md#floor'], budget: { tris: 2 },
};

// the pools of light under the umbrellas' lanterns at night, summed once into a small picture of the whole yard (2.7 m a point)
function pools() {
  const w = 256, h = 240, a = new Float32Array(w * h), sx = (YARD.x1 - YARD.x0) / w, sz = (YARD.z1 - YARD.z0) / h, r = 11;
  for (const [x, z] of UMBRELLAS) { const i0 = Math.round((x - YARD.x0) / sx - 0.5), j0 = Math.round((z - YARD.z0) / sz - 0.5); for (let j = Math.max(0, j0 - r); j <= Math.min(h - 1, j0 + r); j++) for (let i = Math.max(0, i0 - r); i <= Math.min(w - 1, i0 + r); i++) { const u = YARD.x0 + (i + 0.5) * sx - x, v = YARD.z0 + (j + 0.5) * sz - z; a[j * w + i] += Math.exp(-(u * u + v * v) / 130); } }
  const t = new DataTexture(Uint8Array.from(a, (v) => Math.min(255, v * 170)), w, h, RedFormat); t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

export function floor(renderer, U, skip = () => [], outline = null) {   // outline: [x, z] of the paving's edge, else the whole yard
  const size = renderer.getDrawingBufferSize(new Vector2()), res = 0.3;
  const w = YARD.x1 - YARD.x0, l = YARD.z1 - YARD.z0;
  const refl = new Reflector(outline ? new ShapeGeometry(new Shape(outline.map(([x, z]) => new Vector2(x - (YARD.x0 + YARD.x1) / 2, (YARD.z0 + YARD.z1) / 2 - z)))) : new PlaneGeometry(w, l), { textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: 0 });
  const tm = refl.material.uniforms.textureMatrix.value, rt = refl.getRenderTarget();
  refl.material.dispose();
  const uMir = { value: 1 }, lamps = LAMPS.map(([x, z]) => new Vector3(x, z, 0));
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tRefl: { value: rt.texture }, uTM: { value: tm }, uNight: U.uNight, uLamp: U.uLamp, tNoise: { value: U.noise }, uLamps: { value: lamps }, uMir, tPool: { value: pools() } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTM; varying vec4 vRUv; varying vec3 vWq;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvRUv = uTM * vec4(position, 1.0); vWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tRefl, tNoise, tPool; uniform float uNight, uLamp, uMir; uniform vec3 uLamps[${lamps.length}];
      varying vec4 vRUv; varying vec3 vWq; float gR;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ln(float d, float w){ float a = fwidth(d) * 0.8; return (1.0 - smoothstep(w - a * 0.5, w + a, abs(d))) * min(1.0, (w * 2.5) / (w * 1.5 + a)); }
      float sqb(vec2 q, float h, float w, float per){ // a square outline of half side h drawn in separate squares
        vec2 a = abs(q); float m = max(a.x, a.y), t = a.x > a.y ? q.y : q.x; float f = abs(fract(t / per + 0.5) - 0.5) * per;
        float e = fwidth(m) + 0.01; return (1.0 - smoothstep(w, w + e, abs(m - h))) * (1.0 - smoothstep(per * 0.36, per * 0.36 + e, f)); }
      vec3 hexc(vec2 p, float s){ // distance to the hexagon's edge, and to its middle
        const vec2 r = vec2(1.0, 1.7320508); p /= s; vec2 a = mod(p, r) - r * 0.5, b = mod(p - r * 0.5, r) - r * 0.5; vec2 g = dot(a, a) < dot(b, b) ? a : b;
        vec2 q = abs(g); return vec3((0.5 - max(dot(q, vec2(0.5, 0.8660254)), q.x)) * s, length(g) * s, h21(floor((p - g) * 2.0 + 0.5))); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec2 p = vWq.xz;
        float n1 = texture2D(tNoise, p * 0.06).r, n2 = texture2D(tNoise, p * 0.31 + 0.2).g, n3 = texture2D(tNoise, p * 0.013).b;
        float px = fwidth(p.x) + fwidth(p.y);
        // slabs 1.2 m, each its own shade, with fine joints
        vec2 s = p / 1.2; vec2 sf = abs(fract(s) - 0.5); float joint = ln(0.5 - max(sf.x, sf.y), 0.006);
        float vein = smoothstep(0.035, 0.0, abs(sin((p.x * 0.8 + p.y * 0.35) + n1 * 9.0 + n2 * 3.0)) * 0.3) * 0.05;
        vec3 c = vec3(0.35, 0.355, 0.35) * (0.88 + 0.18 * h21(floor(s)) + 0.13 * n2 + 0.10 * n3) - vein;
        // which panel: rows in z, columns in x (90 m repeat: small, wide, wide)
        float z = p.y, zc = 0.0, hz = 0.0; int kind = 0;
        float zm = z < 21.25 ? z : 21.25 + mod(z - 21.25, 82.0);
        if (zm > -11.0 && zm < 7.75) { zc = -1.0; hz = 8.5; kind = 1; }
        else if (zm < 21.25 && zm > 11.4) { zc = 16.2; hz = 4.0; kind = 2; }
        else if (zm > 21.25 && zm < 41.5) { zc = 31.4; hz = 8.6; kind = 1; }
        else if (zm > 41.5 && zm < 73.0) { zc = 57.3; hz = 14.2; kind = 3; }
        else if (zm > 73.0 && zm < 93.0) { zc = 83.2; hz = 8.6; kind = 1; }
        else if (zm > 93.0) { zc = 98.6; hz = 3.6; kind = 2; }
        if (z < -11.0) { float q = mod(-z - 11.0, 21.0); zm = -q; zc = -10.5; hz = 8.6; kind = 1; }
        float xm = mod(p.x + 32.0, 90.0), xc, hx;            // 0..33 wide, 33..66 wide, 66..90 small
        if (xm < 33.0) { xc = 16.5; hx = 14.6; } else if (xm < 66.0) { xc = 49.5; hx = 14.6; } else { xc = 78.0; hx = 10.2; }
        vec2 q = vec2(xm - xc, zm - zc); vec2 e = vec2(hx, hz) - abs(q); float d = min(e.x, e.y);
        float inn = step(0.0, d) * step(0.5, float(kind)) * (1.0 - step(OTTX0, p.x) * step(p.x, OTTX1) * step(p.y, OTTZS + 3.6));
        float dark = (ln(d - 0.18, 0.20) + ln(d - 0.92, 0.13)) * inn; vec3 red = vec3(0.235, 0.050, 0.038), ink = vec3(0.105, 0.11, 0.118);
        float rd = 0.0;
        if (kind == 1 && inn > 0.5) {
          bool wide = hx > 12.0; vec2 u = vec2(q.x + q.y, q.x - q.y) * 0.70711; float o = wide ? 8.05 : 6.0, H = wide ? 4.0 : 3.1, h2 = 1.70;
          rd = sqb(u, H, 0.33, H * 2.0 / (wide ? 7.0 : 6.0));
          // wide panels: a small square at either end of the diamond; small ones: the diamond's own sides run on past its corners
          if (wide) { vec2 v = vec2(abs(q.x) - o, q.y); rd = max(rd, sqb(vec2(v.x + v.y, v.x - v.y) * 0.70711, h2, 0.30, 0.85)); }
          else { vec2 a = abs(u); float e2 = fwidth(u.x) + 0.01; for (int i = 0; i < 2; i++) { vec2 b = i == 0 ? a : a.yx; rd = max(rd, (1.0 - smoothstep(0.33, 0.33 + e2, abs(b.x - H))) * step(b.y, H + 2.6) * (1.0 - smoothstep(0.37, 0.37 + e2, abs(fract(b.y / 1.033 + 0.5) - 0.5) * 1.033))); } }
          dark = max(dark, sqb(u, 1.95, 0.42, 1.30));   // turned with the diamond, half its size (air03, p2-aer02)
          // the ground of the panel is cut on the diagonal, stone by stone
          vec2 us = u / 1.28; joint = max(joint * 0.3, ln(0.5 - max(abs(fract(us.x) - 0.5), abs(fract(us.y) - 0.5)), 0.006));
          c *= 0.95 + 0.10 * h21(floor(us) + 7.0);
        }
        if (kind == 3 && inn > 0.5 && d > 1.4) {
          vec3 hx3 = hexc(q, 2.5); float eg = ln(hx3.x, 0.05); joint = max(joint * 0.2, eg * 1.3);
          // pale round stones with a beige heart, darker stones filling between (p2-aer02); no red here
          float rs = 1.0 - smoothstep(1.08, 1.13 + px, hx3.y); c *= mix(0.78, 1.04, rs); joint = max(joint, ln(hx3.y - 1.10, 0.04)); c = mix(c, vec3(0.42, 0.355, 0.275), (1.0 - smoothstep(0.42, 0.47 + px, hx3.y)) * 0.85); c *= 0.95 + 0.10 * hx3.z;
        }
        if (kind == 2) dark = max(dark, ln(q.y, 0.07) * inn * step(1.2, d));   // one thin line down the middle of the plain panels
        if (d < 0.0 || kind == 0) { vec2 g = abs(fract(p / 0.6) - 0.5); joint = max(joint, ln(0.5 - max(g.x, g.y), 0.010)); c *= vec3(0.98, 0.955, 0.90); }   // the ways between: small beige stones
        c *= 1.0 - joint * 0.30;
        c = mix(c, ink * (0.85 + 0.4 * n2), clamp(dark, 0.0, 1.0) * 0.92); c = mix(c, red * (0.8 + 0.45 * n2), clamp(rd, 0.0, 1.0) * 0.92);
        // foot traffic: broad dull and polished patches
        c *= 0.93 + 0.14 * n1;
        diffuseColor.rgb = c;
        gR = 0.20 + 0.05 * h21(floor(s) + 3.0) + 0.14 * n2 + 0.10 * n1 + joint * 0.3;
      }`.replaceAll('OTTX0', OTT.x0.toFixed(1)).replaceAll('OTTX1', OTT.x1.toFixed(1)).replaceAll('OTTZS', OTT.zS.toFixed(1)))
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
        if (uLamp > 0.01) for (int i = 0; i < ${lamps.length}; i++) { vec2 d = vWq.xz - uLamps[i].xy; pool += exp(-dot(d, d) / 130.0); }
        pool += 0.75 * texture2D(tPool, (vWq.xz - vec2(${YARD.x0.toFixed(1)}, ${YARD.z0.toFixed(1)})) / vec2(${(YARD.x1 - YARD.x0).toFixed(1)}, ${(YARD.z1 - YARD.z0).toFixed(1)})).r;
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
