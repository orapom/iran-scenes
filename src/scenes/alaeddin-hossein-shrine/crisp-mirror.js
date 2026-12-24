// Mirror work that shows the room: every facet looks along its own reflected ray and gives back what stands there, at its true place: carpet, marble dado, tall
// doors full of daylight, the silver vault, the lamps as hard sparks. Nothing is lit, nothing is noise: what flashes changes as one walks, facet by facet, and
// broad smooth stretches of small mosaic go bright and dark as a whole (the picture of the south hall straight up, dh-hall-up; int2015-2; dh-tomb-up for the tomb).
//   crisp(ctx, 'hall' | 'tomb' | 'pier', { map, tint, gain, piece, tilt, edge, paint })      a Material
//     faceted geometry (attribute `aF`: two random numbers and the distance to the facet's edges in metres): facetGeometry(); else `piece`: metres, the side of the small
//     flat pieces a smooth surface is laid with (drawn along the uv, which must be metres times `per`), `tilt`: how far they lean; `cell`: 'loz' for slanting lozenges halved into two panes, else six-sided pieces; `map` multiplies (what the glass is cut into)
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MeshBasicMaterial } from 'three';
import { shared } from './context.js';
import { DZ, PIERS, SOUTH, TOMB, ZARIH } from './inner-plan.js';

const f = (v) => Number(v).toFixed(4), v3 = (c) => `vec3(${new Color(c).toArray().map(f).join(', ')})`;
const HASH = `float h1(vec3 p) { return fract(sin(dot(p, vec3(12.989, 78.233, 37.719))) * 43758.5453); } vec3 h3(vec3 p) { return fract(sin(vec3(dot(p, vec3(12.99, 78.23, 3.71)), dot(p, vec3(39.35, 11.13, 7.13)), dot(p, vec3(73.1, 27.9, 1.93)))) * 43758.55); }`;
// what a ray from p along r meets in the south hall (its true size; SOUTH), day d = 1, night 0. `k`: how blurred (0 sharp .. 1 the whole room run together)
const HALL = `
  vec3 roomAt(vec3 p, vec3 r, float d, float k) {
    vec3 a = vec3(${f(-SOUTH.x)}, 0.0, ${f(SOUTH.z1)}), b = vec3(${f(SOUTH.x)}, 9.6, ${f(SOUTH.z0)}), q = clamp(p, a + 0.02, b - 0.02), t3 = (mix(a, b, step(0.0, r)) - q) / (abs(r) + 1e-4) * sign(r + 1e-5); t3 = abs(t3); float t = min(t3.x, min(t3.y, t3.z)); vec3 h = q + r * t, c;
    vec3 n = h3(floor(h * 2.2)); float day = d * 1.0;
    if (h.y < 0.06) { vec2 u = fract(h.xz / vec2(2.61, 3.61)) - 0.5; float o = length(u * vec2(1.15, 1.0)); c = mix(vec3(0.17, 0.15, 0.13), vec3(0.5, 0.41, 0.29), smoothstep(0.24, 0.27, o)); c = mix(c, vec3(0.47, 0.33, 0.25), smoothstep(0.38, 0.41, max(abs(u.x), abs(u.y)))); c *= 0.62 + 0.5 * n.x; c += day * vec3(0.55, 0.6, 0.66) * (exp(-(h.z - ${f(SOUTH.z1)}) * 0.45) + exp(-(24.2 - abs(h.x)) * 0.5)); }
    else if (h.y > 9.55) c = vec3(0.17, 0.175, 0.19) * (0.4 + 1.5 * n.y * n.x + 0.5 * n.z);
    else { bool side = abs(h.x) > ${f(SOUTH.x - 0.05)}, south = !side && h.z > ${f(SOUTH.z0 - 0.1)}; float s = side ? h.z + ${f(20.9 - DZ)} : h.x, w = side ? 4.6 : (abs(s) < 2.65 ? 5.3 : 4.31), e = side ? fract(s / w + 0.5) - 0.5 : (abs(s) < 2.65 ? s / 5.3 : fract((abs(s) - 2.65) / 4.31) - 0.5); e *= w;
      c = h.y < 1.9 ? vec3(0.44, 0.46, 0.41) * (0.8 + 0.3 * n.x) : mix(vec3(0.24, 0.25, 0.27), vec3(0.5, 0.5, 0.52), n.y * n.y);
      if (south) { c = h.y < 1.9 ? c : (h.y < 5.2 ? mix(vec3(0.2, 0.27, 0.42), vec3(0.5, 0.45, 0.3), step(1.55, abs(e))) : vec3(0.46, 0.42, 0.3)); if (abs(h.x) < 2.3) c = vec3(0.95, 0.56, 0.1) * (0.35 + 1.0 * n.x); }
      else { float door = step(abs(e), 1.25) * step(0.75, h.y) * step(h.y, 3.9 - 1.1 * abs(e)); float bar = step(0.07, abs(fract(e * 1.55) - 0.5)); c = mix(c, mix(vec3(0.012, 0.018, 0.035), vec3(1.7, 1.95, 2.25), day) * mix(0.35, 1.0, bar), door); } }
    // the lamps: a bulb under every capital, seen as a hard point; blurred ones only lift the tone
    float y = 5.0 - p.y; if (y * r.y > 0.0) { vec3 g = p + r * (y / r.y); if (abs(g.x) < 24.0 && g.z < ${f(-10 + DZ)} && g.z > ${f(-32.5 + DZ)}) { vec2 u = vec2(abs(g.x) < 2.65 ? abs(abs(g.x) - 2.65) : fract((abs(g.x) - 2.65) / 4.31 + 0.5) * 4.31 - 2.155, (fract((g.z + ${f(10.9 - DZ)}) / 4.36 + 0.5) - 0.5) * 4.36); float dl = length(u - vec2(0.3)) / (0.18 + 0.05 * length(g - p) * (1.0 + 6.0 * k)); c += vec3(1.0, 0.88, 0.68) * mix(5.5, 0.9, k) * exp(-dl * dl); } }
    return c; }`;
// the tomb chamber: green lamp over the zarih, the great chandelier under the dome, honey-green dado, brown and rose carpets
const TOMB_ = `
  vec3 roomAt(vec3 p, vec3 r, float d, float k) {
    vec3 c, h; float t = 60.0; vec3 a = vec3(-4.6, 0.0, -7.0), b = vec3(4.6, 12.5, 5.2), q = clamp(p, a + 0.02, b - 0.02), t3 = abs((mix(a, b, step(0.0, r)) - q) / (abs(r) + 1e-4)); t = min(t3.x, min(t3.y, t3.z)); h = q + r * t; vec3 n = h3(floor(h * 2.6));
    if (h.y < 0.06) { vec2 u = fract(h.xz / vec2(2.61, 3.61) + vec2(0.5, 0.0)) - 0.5; float o = length(u * vec2(1.15, 1.0)); c = mix(vec3(0.14, 0.12, 0.1), vec3(0.48, 0.37, 0.25), smoothstep(0.24, 0.28, o)) * (0.7 + 0.5 * n.x); }
    else if (h.y < 1.2) c = vec3(0.5, 0.53, 0.42) * (0.8 + 0.3 * n.x);
    else c = mix(vec3(0.2, 0.2, 0.17), vec3(0.74, 0.7, 0.55), n.x * n.y) * (0.75 + 0.5 * n.z);
    if (abs(h.x) < 1.9 && h.z < -6.6 && h.y > 0.4 && h.y < 3.3) c = vec3(0.72, 0.5, 0.2) * (0.5 + 0.9 * n.z);     // the zarih
    if (h.x > 4.5 && abs(h.z) < 0.7 && h.y > 4.6 && h.y < 7.0) c += d * vec3(0.7, 0.85, 1.1); if (h.x < -4.5 && abs(h.z) < 0.7 && h.y > 4.6 && h.y < 7.0) c += d * vec3(0.7, 0.85, 1.1);
    // the green lamp lights what is near it: seen in the glass as a green room there
    float g = length((h - vec3(0.0, 5.0, -5.2)) * vec3(0.8, 0.7, 1.0)); c = mix(c, c * vec3(0.55, 1.22, 0.74) + vec3(0.0, 0.06, 0.025), exp(-g * g * 0.13));
    for (int i = 0; i < 2; i++) { vec3 o = i == 0 ? vec3(0.0, 5.0, 0.0) : vec3(0.0, 4.5, -4.4); vec3 m = o - p; float l = length(m), cs = dot(m / l, r), ra = (i == 0 ? 1.05 : 0.4) / l; float an = sqrt(max(0.0, 2.0 - 2.0 * cs)) / ra; float br = exp(-an * an * mix(1.1, 0.35, k)); vec3 w = floor(r * 26.0 + p * 2.0); c += (i == 0 ? vec3(1.0, 0.86, 0.62) : vec3(0.3, 1.0, 0.55)) * br * mix(0.35 + 7.0 * pow(h1(w), 5.0), 0.9, k); }
    return c; }`;
// the two halls of square piers (PIERS; the western one is the eastern one's mirror image): bright by day and night, for lamps and daylight fall on clear glass from everywhere (dh-pierhall-3, os1972)
const PIER = `
  vec3 roomAt(vec3 p, vec3 r, float d, float k) {
    float sx = p.x < 0.0 ? -1.0 : 1.0; p.x *= sx; r.x *= sx; vec3 a = vec3(${f(PIERS.x0)}, 0.0, ${f(PIERS.zn)}), b = vec3(${f(PIERS.x1)}, p.z > ${f(PIERS.rows[0])} || p.z < ${f(PIERS.rows[1])} ? ${f(PIERS.low)} : ${f(PIERS.top)}, ${f(PIERS.zs)}), q = clamp(p, a + 0.02, b - 0.02), t3 = abs((mix(a, b, step(0.0, r)) - q) / (abs(r) + 1e-4)); float t = min(t3.x, min(t3.y, t3.z)); vec3 h = q + r * t, c, n = h3(floor(h * 2.4));
    if (h.y < 0.06) { vec2 u = fract(h.xz / vec2(2.61, 3.61)) - 0.5; float o = length(u * vec2(1.15, 1.0)); c = mix(vec3(0.2, 0.17, 0.15), vec3(0.55, 0.43, 0.32), smoothstep(0.24, 0.27, o)); c = mix(c, vec3(0.5, 0.33, 0.27), smoothstep(0.38, 0.41, max(abs(u.x), abs(u.y)))); }
    else if (h.y < 1.55) c = vec3(0.66, 0.6, 0.47) * (0.8 + 0.3 * n.x);
    else { c = mix(vec3(0.3, 0.33, 0.34), vec3(0.86, 0.9, 0.9), n.x * 0.55 + n.y * 0.45); bool lng = abs(h.z - b.z) < 0.05 || abs(h.z - a.z) < 0.05; float s = fract((h.x - 9.3) / 5.1) - 0.5; if (lng && abs(s) < 0.15 && h.y < 3.4) c = mix(vec3(0.2, 0.12, 0.05), vec3(0.95, 0.66, 0.16), d) * (0.5 + 0.6 * n.z); }
    for (int i = 0; i < 4; i++) { vec3 o = i == 0 ? vec3(${f(PIERS.px[0] - 2.4)}, 5.9, ${f(PIERS.ax)}) : i == 1 ? vec3(17.1, 5.9, ${f(PIERS.ax)}) : i == 2 ? vec3(17.1, 3.8, -11.6) : vec3(17.1, 3.8, -25.4), m = o - p; float l = length(m), cs = dot(m / l, r), ra = (i < 2 ? 0.62 : 0.34) / l, an = sqrt(max(0.0, 2.0 - 2.0 * cs)) / ra; c += vec3(1.0, 0.95, 0.86) * exp(-an * an * 0.8) * (i < 2 ? 4.0 : 2.4) * mix(1.0, 0.25, k); }
    return c; }`;
let N = 0;
export function crisp(ctx, room = 'hall', o = {}) {
  const C = shared(ctx), S = C.S, m = new MeshBasicMaterial({ color: new Color(o.tint ?? '#f2f3f2'), side: DoubleSide }), id = ++N, faceted = !o.piece, per = o.per ?? [1, 1]; if (o.map) { m.map = o.map; m.map.repeat.set(1 / per[0], 1 / per[1]); }
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNightK = C.U.uLamp; void S;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp, vWn; varying vec2 vPu; ${faceted ? 'attribute vec3 aF; attribute vec3 aE; varying vec3 vF, vE;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n vec4 cw = vec4(transformed, 1.0); vec3 cn = normal;\n #ifdef USE_INSTANCING\n cw = instanceMatrix * cw; cn = mat3(instanceMatrix) * cn;\n #endif\n vWp = (modelMatrix * cw).xyz; vWn = normalize(mat3(modelMatrix) * cn); vPu = uv; ${faceted ? `vF = aF; vE = aE;\n #ifdef USE_INSTANCING\n vF.xy = fract(aF.xy + instanceMatrix[3].xz * vec2(0.37, 0.53));\n #endif` : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uNightK; varying vec3 vWp, vWn; varying vec2 vPu; ${faceted ? 'varying vec3 vF, vE;' : ''}\n${HASH}\n${room === 'tomb' ? TOMB_ : room === 'pier' ? PIER : HALL}`)
      .replace('#include <opaque_fragment>', `{ vec3 V = normalize(vWp - cameraPosition), n = normalize(vWn); if (dot(n, V) > 0.0) n = -n; float day = 1.0 - uNightK, dist = length(vWp - cameraPosition); vec3 col;
        ${faceted ? `vec3 j = vec3(vF.x, vF.y, fract(vF.x * 7.3 + vF.y * 3.1)) - 0.5; vec3 fn = normalize(n + j * ${f(o.tilt ?? 0.12)}); vec3 r = reflect(V, fn); float gz = dot(-V, fn);
          float fk = smoothstep(8.0, 28.0, dist); col = roomAt(vWp, r, day, 0.75 * fk) * mix(0.72 + 0.5 * vF.y, 0.94, 0.55 * fk);${o.green ? ' float upG = smoothstep(3.75, 4.6, vWp.y) * (0.72 + 0.28 * smoothstep(11.0, 4.6, vWp.y)); { float tl = dot(col, vec3(0.3333)); float q = 0.55 * vF.x + 0.45 * fract(vF.y * 5.1 + dot(V, vec3(1.7, 1.1, 1.9))); col *= mix(0.1, 1.15, smoothstep(0.12, 0.95, tl)) * (0.28 + 0.6 * q + 2.6 * pow(q, 7.0)); }' : ''} col += 0.05 * vec3(0.9, 0.96, 1.05);${room === 'pier' ? ' col *= 0.3 + 0.5 * vF.x + 1.5 * pow(fract(vF.y * 5.1 + dot(V, vec3(1.7, 1.1, 1.9))), 3.0);' : ''}${room === 'hall' && o.deep !== 0 ? ' { float tl = dot(col, vec3(0.3333)); col *= mix(mix(0.36, 0.7, uNightK), mix(0.6, 1.1, uNightK), smoothstep(0.25, 1.3, tl)); col = col / (1.0 + 0.3 * max(0.0, tl - 0.4)); }' : ''}
          float e = min(vE.x, min(vE.y, vE.z)), aw = max(fwidth(e), 1e-5), w = ${f(o.edge ?? 0.004)}, on = clamp(w / aw, 0.0, 1.0); float li = (1.0 - smoothstep(max(w, aw) * 0.6, max(w, aw) * 1.3, e)) * on; col = mix(col, vec3(0.62, 0.65, 0.68) * (0.55 + 0.45 * day), li * ${f(o.line ?? 0.6)});`
        : `float px = max(length(dFdx(vPu * vec2(${f(o.uvm?.[0] ?? 1)}, ${f(o.uvm?.[1] ?? 1)}))), length(dFdy(vPu * vec2(${f(o.uvm?.[0] ?? 1)}, ${f(o.uvm?.[1] ?? 1)})))); vec2 pu = vPu * vec2(${f(o.uvm?.[0] ?? 1)}, ${f(o.uvm?.[1] ?? 1)}); float lv = max(0.0, log2(px * 2.6 / ${f(o.piece)})), l0 = floor(lv), fr_ = lv - l0; col = vec3(0.0);
          for (int i = 0; i < 2; i++) { float l = l0 + float(i), s = ${f(o.piece)} * exp2(l); ${o.cell === 'loz' ? `vec2 q2 = vec2(pu.x / s + pu.y / (s * 1.9), pu.x / s - pu.y / (s * 1.9)); vec2 id2 = floor(q2), f2 = fract(q2); float hf = step(f2.x, f2.y); vec3 j = h3(vec3(id2 + 0.5, hf * 5.0 + l * 3.0)); vec3 lean = vec3(j.xy, fract(j.x + j.y * 3.0)) - 0.5; vec3 r = reflect(V, normalize(n + lean * ${f(o.tilt ?? 0.3)} * (l > 0.5 ? ${f(o.calm ?? 0.62)} : 1.0)));
            float he = min(min(f2.x, 1.0 - f2.x), min(f2.y, 1.0 - f2.y)), se = 1.0 - smoothstep(0.03, 0.03 + 1.6 * px / s, he); vec3 c_ = roomAt(vWp, r, day, min(0.35, l * 0.08)); c_ *= mix(0.5 + 1.15 * j.z * j.z, 0.9, min(0.8, l * 0.28)); c_ *= 1.0 - 0.38 * se * smoothstep(1.2, 0.2, l); col += c_ * (i == 0 ? 1.0 - fr_ : fr_); }` : `vec2 g = pu / vec2(s, s * 1.7320508) ; vec2 g2 = g + 0.5, a = fract(g) - 0.5, b = fract(g2) - 0.5; bool A = dot(a * vec2(1.0, 1.732), a * vec2(1.0, 1.732)) < dot(b * vec2(1.0, 1.732), b * vec2(1.0, 1.732)); vec2 hid = A ? floor(g) : floor(g2) + 0.37; vec3 j = h3(vec3(hid, l * 3.0 + floor(vWn.x * 1.5 + 9.0))) ;
            vec3 r = reflect(V, normalize(n + (j - 0.5) * ${f(o.tilt ?? 0.3)} * (l > 0.5 ? ${f(o.calm ?? 0.62)} : 1.0))); vec2 hq = A ? a : b; hq.y *= 1.7320508; hq = abs(hq); float he = 0.5 - max(hq.x, dot(hq, vec2(0.5, 0.8660254))), se = 1.0 - smoothstep(0.02, 0.02 + 1.6 * px / s, he); vec3 c_ = roomAt(vWp, r, day, min(0.35, l * 0.08)) * (0.75 + 0.5 * j.z); c_ *= 1.0 - 0.55 * se * smoothstep(1.2, 0.2, l); col += c_ * (i == 0 ? 1.0 - fr_ : fr_); }`}
          ${room === 'tomb' ? `float upG = smoothstep(3.75, 4.6, vWp.y) * (0.72 + 0.28 * smoothstep(11.0, 4.6, vWp.y));` : ''} col = mix(col, vec3(dot(col, vec3(0.3333))), ${room === 'tomb' ? '0.3' : '0.15'});${room === 'pier' ? ` { float tl = dot(col, vec3(0.3333)); col *= mix(0.55, 1.12, smoothstep(0.3, 1.0, tl)); vec2 sg = pu / (0.024 * exp2(l0)); vec3 sh3 = h3(vec3(floor(sg), 5.0 + l0)); float sd = length(fract(sg) - 0.3 - 0.4 * sh3.xy), son = smoothstep(0.8, 1.0, fract(sh3.z * 9.0 + dot(V, vec3(5.1, 3.7, 4.3)) * (1.0 + 2.0 * sh3.x))); col += vec3(1.0, 0.99, 0.95) * son * (1.0 - smoothstep(0.1, 0.28, sd)) * (0.3 + 1.6 * sh3.x * sh3.x); }` : ''}${o.paint ? ` { /* the drawing itself, lit evenly: cut sheets on paint show their colour from every side */ col = mix(col, vec3(${f(0.5)} + 0.12 * day), ${f(o.paint)}); }` : ''}${room === 'tomb' ? `
          { float tl = dot(col, vec3(0.3333)); col *= mix(mix(0.52, 0.42, upG), 1.18, smoothstep(0.12, 0.95, tl));     // calm dark glass with few bright points (int2015-1, sl1), not an even speckle
            vec2 sg = pu / (${f(0.021)} * exp2(l0)); vec3 sh3 = h3(vec3(floor(sg), 7.0 + l0)); float sd = length(fract(sg) - 0.3 - 0.4 * sh3.xy), son = smoothstep(0.86, 1.0, fract(sh3.z * 9.0 + dot(V, vec3(5.1, 3.7, 4.3)) * (1.0 + 2.0 * sh3.x))); col += mix(vec3(1.0, 0.9, 0.74), vec3(0.8, 0.95, 1.0), sh3.y) * son * (1.0 - smoothstep(0.08, 0.24, sd)) * (0.2 + 1.5 * sh3.x * sh3.x * sh3.x); }` : ''}${room === 'hall' && o.inlay ? `
          { vec3 mq = texture2D(map, vMapUv).rgb; float sa = max(mq.r, max(mq.g, mq.b)) - min(mq.r, min(mq.g, mq.b)); col = mix(col, vec3(0.2 + 0.3 * day + 0.3 * uNightK) + 0.3 * col, smoothstep(0.12, 0.35, sa) * 0.85); }   // threads and stars of coloured glass: calm, seen as a drawing from afar` : ''}${room === 'hall' && o.deep !== 0 ? `
          { // by day no lamp burns: dark glass that gives back dark glass, broad quiet stretches, few hard glints where a pane catches a door (int2015-2); by lamplight brighter (dh-hall-end-whole)
            float tl = dot(col, vec3(0.3333)); col *= mix(mix(0.24, 0.56, uNightK), mix(0.74, 1.08, uNightK), smoothstep(0.25, 1.4, tl)); col = col / (1.0 + 0.35 * max(0.0, dot(col, vec3(0.333)) - 0.35)); col = mix(col, vec3(tl) * vec3(1.0, 0.97, 0.93), 0.18) * mix(0.9, 1.0, uNightK);
            vec2 sg = pu / (0.03 * exp2(l0)); vec3 sh3 = h3(vec3(floor(sg), 9.0 + l0)); float sd = length(fract(sg) - 0.3 - 0.4 * sh3.xy), son = smoothstep(0.88, 1.0, fract(sh3.z * 9.0 + dot(V, vec3(5.1, 3.7, 4.3)) * (1.0 + 2.0 * sh3.x))); col += vec3(0.95, 0.97, 1.0) * son * (1.0 - smoothstep(0.1, 0.26, sd)) * (0.3 + 1.3 * sh3.x * sh3.x); }` : ''}${o.bars ? `
          { vec3 mp = texture2D(map, vMapUv).rgb; float br = smoothstep(0.93, 0.985, min(mp.r, min(mp.g, mp.b))); vec3 rb = reflect(V, normalize(n + 0.05 * sin(vWp.yzx * 40.0))); col = mix(col, roomAt(vWp, rb, day, 0.4) * 0.9 + vec3(0.2, 0.21, 0.2), br * 0.85); }   // the drawn bars: whole strips of clear glass, not small pieces` : ''}`}
        ${room === 'tomb' && (!faceted || o.green) ? `{ // green tubes lie on the ledge and shine up the walls, the green lamp over the zarih does the rest; between them patches of the chandelier's silver and gold (pano2014, dh-tomb-up, bl12). Under the ledge clear silver.
          float lu = dot(col, vec3(0.3, 0.5, 0.2)), pa = 0.5 + 0.5 * sin(vWp.x * 1.3 + vWp.y * 0.9 + 0.7) * sin(vWp.z * 1.1 - vWp.y * 0.8); float near = exp(-pow(max(0.0, vWp.y - 4.1) / 3.2, 2.0)); float gk = upG * clamp(0.1 + 0.36 * near + 0.42 * pa + 0.45 * smoothstep(11.8, 13.0, vWp.y), 0.0, 0.62) * ${f(1 - (o.silver ?? 0))}; ${faceted ? 'gk *= 0.25 + 1.1 * smoothstep(0.3, 0.75, vF.y);' : ''}
          col = mix(mix(col, lu * vec3(0.98, 1.02, 1.05), 0.5 * (1.0 - upG)), lu * vec3(0.46, 1.08, 0.68), gk) * (0.92 + 0.06 * upG + 0.5 * near * upG) + vec3(0.004, 0.03, 0.012) * upG * (0.4 + near); }` : ''}
        outgoingLight = col * diffuseColor.rgb * ${f(o.gain ?? 1.4)}; }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `alaeddin-crisp-${id}`; m.userData.n = 'crisp'; m.userData.faceted = faceted; return m;
}
// triangles [[a, b, c], ...] each a plane mirror; toward: a function of the middle giving the side that is seen
export function facetGeometry(T, toward, seed = 7) {
  const P = [], N0 = [], U = [], F = [], E = []; let s = seed; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const [a, b0, c0, same] of T) { let b = b0, c = c0; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) continue; const w = toward(a, b, c); if (n[0] * w[0] + n[1] * w[1] + n[2] * w[2] < 0) { [b, c] = [c, b]; n = n.map((x) => -x); } n = n.map((x) => x / l);
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), r = same ?? [R(), R()], H = [l / d(b, c), l / d(a, c), l / d(a, b)]; [a, b, c].forEach((p, i) => { P.push(...p); N0.push(...n); U.push(r[0], r[1]); F.push(r[0], r[1], 0); E.push(i === 0 ? H[0] : 0, i === 1 ? H[1] : 0, i === 2 ? H[2] : 0); }); }
  const g = new BufferGeometry(); for (const [k, A, n] of [['position', P, 3], ['normal', N0, 3], ['uv', U, 2], ['aF', F, 3], ['aE', E, 3]]) g.setAttribute(k, new Float32BufferAttribute(A, n)); return g;
}
// a pointed vault of depth d (its face at z = 0, running back) in cut glass: square fields about `s` wide, each an eight-pointed star raised to a point in its middle, its rays folded along their
// length, glass laid a little deeper in the corners (bl12: hand-sized pieces that go bright and dark one by one). pts: the arch's line
export function starFacets(pts, d, s = 0.5, seed = 5) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = L[L.length - 1], nu = Math.max(2, Math.round(len / s)), nv = Math.max(1, Math.round(d / s)), T = [], cy = Math.min(...pts.map((p) => p[1]));
  const at = (u, v, h) => { const q = Math.min(len - 1e-6, Math.max(0, u / nu * len)); let i = 1; while (i < L.length - 1 && L[i] < q) i++; const k = (q - L[i - 1]) / (L[i] - L[i - 1]), a = pts[i - 1], b = pts[i], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; let n = [-(b[1] - a[1]), b[0] - a[0]]; const l = Math.hypot(...n); if (n[0] * -x + n[1] * (cy - y) < 0) n = [-n[0], -n[1]]; return [x + n[0] / l * h, y + n[1] / l * h, -v / nv * d]; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const big = (i + j) % 2, c = [i + 0.5, j + 0.5], r = big ? 0.27 : 0.2, m = at(c[0], c[1], big ? 0.15 : 0.05), tip = (k) => { const a = k * Math.PI / 4, q = k % 2 ? 0.7071 : 0.5; return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]; }, notch = (k) => { const a = (k + 0.5) * Math.PI / 4; return [c[0] + Math.cos(a) * r * 1.25, c[1] + Math.sin(a) * r * 1.25]; };
    for (let k = 0; k < 8; k++) { const t0 = at(...tip(k), 0.0), t1 = at(...tip(k + 1), 0.0), n0 = at(...notch(k), big ? 0.0 : 0.09); T.push([m, t0, n0], [m, n0, t1], [t0, t1, n0]); } }
  const mid = pts.reduce((a, p) => a + p[0], 0) / pts.length; return facetGeometry(T, (a) => [mid - a[0], cy - a[1] - 0.2, 0], seed);
}
// ribs over such a vault, as the shrine's vaults are divided (bl12, dh-tomb-up): flat bands of fine mosaic that climb aslant from both springings and cross each other, in every field between them a star of
// eight raised points. Returns { bands, rims, stars }: geometry with uv in metres. w: a band's width; h: how far it stands off the glass behind
export function ribs(pts, d, { w = 0.2, h = 0.14, cell = 1.85 } = {}) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = L[L.length - 1], cy = Math.min(...pts.map((p) => p[1])), cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const at = (s, v, o) => { const q = Math.min(len - 1e-6, Math.max(1e-6, s)); let i = 1; while (i < L.length - 1 && L[i] < q) i++; const k = (q - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; let n = [cx - x, cy - y + 1.2]; const l = Math.hypot(...n); n = [n[0] / l, n[1] / l]; return { p: [x + n[0] * o, y + n[1] * o, -Math.min(d, Math.max(0, v))], n: [n[0], n[1], 0] }; };
  const out = { bands: [], rims: [], stars: [] }, quad = (K, P, N, U) => { for (const k of [0, 1, 2, 0, 2, 3]) K.push([P[k], N, U[k]]); };
  const cols = 4, rows = Math.max(1, Math.round(d / cell)), a = len / cols, b = d / rows, strip = (K, s0, v0, s1, v1, wd, o) => { const n = 9, l = Math.hypot(s1 - s0, v1 - v0), u = [-(v1 - v0) / l * wd / 2, (s1 - s0) / l * wd / 2]; for (let i = 0; i < n; i++) { const e = (q) => [s0 + (s1 - s0) * q, v0 + (v1 - v0) * q], [A, B] = [e(i / n), e((i + 1) / n)], P = [[A[0] - u[0], A[1] - u[1]], [B[0] - u[0], B[1] - u[1]], [B[0] + u[0], B[1] + u[1]], [A[0] + u[0], A[1] + u[1]]].map(([s, v]) => at(s, v, o)); quad(K, P.map((q) => q.p), P[0].n, [[0, l * i / n], [0, l * (i + 1) / n], [wd, l * (i + 1) / n], [wd, l * i / n]]); } };
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) for (const [p, q, r, t] of [[i, j, i + 1, j + 1], [i + 1, j, i, j + 1]]) { strip(out.rims, p * a, q * b, r * a, t * b, w + 0.07, h - 0.015); strip(out.bands, p * a, q * b, r * a, t * b, w, h); }
  // the stars, in the middle of every lozenge between the bands
  for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows * 2; j++) { if ((i % 1) || ((j & 1) === 0 ? false : true) === (false)) continue; if (i === 0 || i === cols) continue; const s = i * a, v = j * b / 2, R = 0.3 * Math.min(a, b), T = Array.from({ length: 16 }, (_, k) => { const g = k * Math.PI / 8, r = k % 2 ? R * 0.66 : R; return at(s + Math.cos(g) * r, v + Math.sin(g) * r, h * 0.55); }), m = at(s, v, h * 1.35); for (let k = 0; k < 16; k++) { const A = T[k], B = T[(k + 1) % 16]; for (const [q, uvw] of [[A, [0, 0]], [B, [0.1, 0]], [m, [0.05, R]]]) out.stars.push([q.p, m.n, uvw]); } }
  const make = (K) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(K.flatMap((k) => k[0]), 3)); g.setAttribute('normal', new Float32BufferAttribute(K.flatMap((k) => k[1]), 3)); g.setAttribute('uv', new Float32BufferAttribute(K.flatMap((k) => k[2]), 2)); return g; }; return { bands: make(out.bands), rims: make(out.rims), stars: make(out.stars) };
}
// the same surface with f running evenly in metres (the mean over a), so that rows stand equally far apart
export function even(at, nor, n = 60) {
  const L = [0], A = [0.05, 0.21, 0.37, 0.55, 0.71, 0.9]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + A.reduce((q, a) => q + Math.hypot(...at(a, i / n).map((v, j) => v - at(a, (i - 1) / n)[j])), 0) / A.length);
  const g = (f) => { const t = Math.max(0, Math.min(1, f)) * L[n]; let i = 1; while (i < n && L[i] < t) i++; return (i - 1 + (t - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1])) / n; }; return { at: (a, f) => at(a, g(f)), nor: (a, f) => nor(a, g(f)), len: L[n] };
}
// a surface at(a, f) (a round it or along it, f up it; both 0..1) laid with fans of folded glass, row upon row as scales: each fan is six or more pleats that spread from a
// low point to a round rim that stands proud of the next row's feet (dh-hall-up). rows: [[f0, f1, how many in the row], ...]
export function fans(at, nor, rows, o = {}) {
  const T = [], n = o.pleats ?? 7, deep = o.deep ?? 0.075, fold = o.fold ?? 0.035, off = (p, q, d) => p.map((v, i) => v + q[i] * d);
  rows.forEach(([f0, f1, m, sh = 0], k) => { for (let i = 0; i < m; i++) { const ac = (i + 0.5 + (k % 2) / 2 + sh) / m, hw = 0.56 / m, foot = off(at(ac, f0), nor(ac, f0), -deep), rim = [];
    for (let j = 0; j <= n; j++) { const q = -1 + 2 * j / n, a = ac + hw * Math.sin(q * Math.PI / 2 * 0.96) , ff = Math.min(1, f0 + (f1 - f0) * (0.42 + 0.78 * Math.cos(q * Math.PI / 2 * 0.96))); rim.push(off(at(a, ff), nor(a, ff), (j % 2 ? -fold : 0.012) - (1 - Math.cos(q * 1.3)) * 0.02)); }
    for (let j = 0; j < n; j++) T.push([foot, rim[j], rim[j + 1]]);
    // under the rim a narrow dark lip, so that each scale stands off the next
    for (let j = 0; j < n; j++) { const a = ac + hw * Math.sin((-1 + 2 * (j + 0.5) / n) * 1.5), p = off(at(a, Math.min(1, f1)), nor(a, Math.min(1, f1)), -deep); T.push([rim[j], rim[j + 1], p]); } } });
  return T;
}

// Letters cut from gold mirror on a painted ground (the great hall's bands), for inscription()'s `material`: what is yellow shows the room in pieces of 4 cm, the ground keeps its own colour under the hall's light
export function goldMirror(ctx, color = '#ffffff') {
  const C = shared(ctx), m = new MeshBasicMaterial({ color: new Color(color) });
  m.onBeforeCompile = (sh) => { sh.uniforms.uNightK = C.U.uLamp; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn;').replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uNightK; varying vec3 vWp, vWn;\n${HASH}\n${HALL}`).replace('#include <opaque_fragment>', `{ vec3 dc = diffuseColor.rgb, V = normalize(vWp - cameraPosition), n = normalize(vWn); float day = 1.0 - uNightK, gk = smoothstep(0.12, 0.4, dc.r - dc.b), px = length(fwidth(vWp)), s = 0.045 * exp2(floor(max(0.0, log2(px * 2.4 / 0.045))));
      vec3 j = h3(floor(vWp / s + 0.01)), c = vec3(0.0); if (gk > 0.0) { vec3 r = roomAt(vWp, reflect(V, normalize(n + (j - 0.5) * 0.24)), day, 0.05); c = vec3(1.0, 0.7, 0.2) * (0.1 + 1.35 * r) * (0.6 + 0.7 * j.z); }
      float lb = 0.74 + 0.26 * exp(-abs(vWp.y - 5.2) * 0.8); outgoingLight = mix(dc * lb * mix(vec3(0.9, 0.96, 1.0), vec3(1.0, 0.93, 0.82), uNightK), c, gk); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'alaeddin-gold-mirror'; return m;
}
