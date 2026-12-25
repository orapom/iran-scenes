// The shrine's mirror work since pass 22: what a pane shows is the room itself. Each room was taken once out of the scene, by day and by night, with its lamps and windows at their true strength (rooms-seen.js); every
// pane looks into that picture along its own reflected ray. Near by one sees the single panes, each with its own scrap of carpet, door, lamp or dark vault; a few steps off a hand's breadth of panes gives back the
// same room a little blurred, so that light lies on ribs, vaults and piers in broad soft streaks that follow their form and wander as one walks (int2015-2, int2015-1, dh-pierhall-1), with few hard sparks where panes
// happen to face a lamp. Nothing is noise and nothing is lit.
//   crisp(ctx, 'hall' | 'tomb' | 'pier', { map, per, uvm, tint, gain, piece, tilt, cell, paint, ... })      a Material
//     faceted geometry (attribute `aF`: facetGeometry() of crisp-mirror.js) without `piece`; else `piece`: metres, the side of the small flat pieces a smooth surface is laid with (along the uv, metres times `per`)
//     tilt: how far they lean; cell 'loz': slanting lozenges halved into two panes, else six-sided pieces; map: what the glass is cut into; paint: how much of a coloured drawing shows whatever the glass gives back;
//     vary: how far a facet's own tone goes; read: how far the cut drawing is what one reads, not the single pane; bars: the drawing's palest strips are whole slips of clear glass; inlay: its coloured threads stay calm; mute: takes colour out of the drawing; green: the tomb's green light over the ledge (silver: how little of it)
import { Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { shared } from './context.js';
import { inside } from './inside.js';
import { DZ } from './inner-plan.js';
import { SEEN, seenTexture } from './rooms-seen.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/mirror-glass', name: { fa: 'آینه‌کاری: شیشه‌ای که خود اتاق را نشان می‌دهد', en: 'Mirror work: glass that shows the room itself' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', generator: 'src/scenes/alaeddin-hossein-shrine/make-rooms-seen.mjs', size: { w: 1, d: 0.01, h: 1 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#mirror-work-pass-22', 'reference photos int2015-1, int2015-2, dh-pierhall-1, dh-pierhall-3 (SOURCES.md)'], budget: { tris: 0, textures: 3 },
};
const f = (v) => Number(v).toFixed(4);
const HASH = 'vec3 h3(vec3 p) { return fract(sin(vec3(dot(p, vec3(12.99, 78.23, 3.71)), dot(p, vec3(39.35, 11.13, 7.13)), dot(p, vec3(73.1, 27.9, 1.93)))) * 43758.55); } float lum(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }';
// hard points a pixel or two wide at every distance, few bright and many faint
const SPARKS = `vec3 spk(vec2 p, float q, float px, vec3 V, float sd) { vec2 g = p / q, id = floor(g); vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9))) + sd) * 43758.5453); float d = length(g - id - 0.25 - 0.5 * h.xy) * q, on = smoothstep(0.72, 0.98, fract(h.z * 9.0 + dot(V, vec3(5.1, 3.7, 4.3)) * (1.0 + 2.0 * h.x))), a = pow(fract(h.y * 7.7 + h.x), 5.0); vec3 tn = h.x < 0.62 ? vec3(1.0, 0.98, 0.95) : h.x < 0.76 ? vec3(0.62, 0.76, 1.25) : h.x < 0.92 ? vec3(1.2, 0.95, 0.66) : vec3(0.6, 1.15, 0.8); return tn * on * (0.2 + 3.6 * a) * (1.0 - smoothstep(px * 0.4, px * (0.85 + 0.75 * a), d)); }
  vec3 sparks(vec2 p, float px, vec3 V, float sd) { float lv = max(0.0, log2(px * 4.2 / 0.016)), l = floor(lv), k = lv - l, q = 0.016 * exp2(l); px = max(px, 0.0016); return spk(p, q, px, V, sd + l * 17.0) * (1.0 - k) + spk(p, q * 2.0, px, V, sd + (l + 1.0) * 17.0) * k; }`;
// a room's own numbers: how strongly the silver gives back, how much of the single pane is left at a distance, sparks
// deep: silver behind glass loses at every turn, and the light in a mirrored room has turned many times: what is dim in the picture is dimmer in the glass; mid: the light that stays as it is
const ROOM = { hall: { k: 0.6, far: 0.24, sparks: 1.9, turn: 0.75, deep: 0.8, mid: 0.42, white: [1, 1, 1] }, pier: { k: 0.64, far: 0.1, sparks: 1.7, turn: 0.6, deep: 0.8, mid: 0.42, white: [1.0, 1.0, 1.03] }, tomb: { k: 0.76, far: 0.34, sparks: 3.0, turn: 0.75, deep: 1.05, mid: 0.45, white: [1, 1, 1] } };
let N = 0;
export function crisp(ctx, room = 'hall', o = {}) {
  // what differs between two glasses is written as numbers, not as other lines: lean.js then gives them one program
  const C = shared(ctx), R = ROOM[room], m = new MeshBasicMaterial({ color: new Color(o.tint ?? '#f2f3f2'), side: DoubleSide }), id = ++N, faceted = !o.piece, per = o.per ?? [1, 1], uvm = `vec2(${f(o.uvm?.[0] ?? 1)}, ${f(o.uvm?.[1] ?? 1)})`, gain = f((o.gain ?? 1.4) * R.k);
  if (o.map) { m.map = o.map; m.map.repeat.set(1 / per[0], 1 / per[1]); }
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNightK = C.U.uLamp; sh.uniforms.uSeen = seenTexture(room);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp, vWn; varying vec2 vPu; ${faceted ? 'attribute vec3 aF; attribute vec3 aE; varying vec3 vF, vE;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n vec4 cw = vec4(transformed, 1.0); vec3 cn = normal;\n #ifdef USE_INSTANCING\n cw = instanceMatrix * cw; cn = mat3(instanceMatrix) * cn;\n #endif\n vWp = (modelMatrix * cw).xyz; vWn = normalize(mat3(modelMatrix) * cn); vPu = uv; ${faceted ? `vF = aF; vE = aE;\n #ifdef USE_INSTANCING\n vF.xy = fract(aF.xy + instanceMatrix[3].xz * vec2(0.37, 0.53));\n #endif` : ''}`);
    const cell = o.cell === 'loz'
      ? `vec2 q = vec2(pu.x / s + pu.y / (s * 1.9), pu.x / s - pu.y / (s * 1.9)), e2 = fract(q); vec3 j = h3(vec3(floor(q) + 0.5, step(e2.x, e2.y) * 5.0 + l * 3.0)); float he = min(min(e2.x, 1.0 - e2.x), min(e2.y, 1.0 - e2.y));`
      : `vec2 g = pu / vec2(s, s * 1.7320508), a = fract(g) - 0.5, b = fract(g + 0.5) - 0.5; bool A = dot(a * vec2(1.0, 1.732), a * vec2(1.0, 1.732)) < dot(b * vec2(1.0, 1.732), b * vec2(1.0, 1.732)); vec3 j = h3(vec3(A ? floor(g) : floor(g + 0.5) + 0.37, l * 3.0 + 9.0)); vec2 hq = A ? a : b; hq.y *= 1.7320508; hq = abs(hq); float he = 0.5 - max(hq.x, dot(hq, vec2(0.5, 0.8660254)));`;
    const smooth_ = `vec2 pu = vPu * ${uvm}; float px = max(length(dFdx(pu)), length(dFdy(pu))), lv = max(0.0, log2(px * 2.6 / ${f(o.piece)})), l0 = floor(lv), fr = lv - l0;
          // the wall as a whole: laid by hand, so it waves a little; what a hand's breadth of panes gives back together
          vec3 wq = vWp * vec3(1.9, 1.5, 1.9), wn = normalize(n + 0.11 * sin(wq.yzx * 1.7 + 1.3 * sin(wq.zxy)) + 0.035 * sin(wq.zxy * 5.3)), dw = seenTo(vWp, reflect(V, wn)), near2 = dim(seenStep(dw, 1.0, uNightK)), L = 0.5 * near2 + 0.5 * dim(seenStep(dw, 2.0, uNightK)); L *= min(1.7, pow(lum(L) / 0.5 + 0.02, ${f(R.turn)})); col = vec3(0.0);
          for (int i = 0; i < 2; i++) { float l = l0 + float(i), s = ${f(o.piece)} * exp2(l); ${cell} vec3 r = reflect(V, normalize(n + (j - 0.5) * ${f(o.tilt ?? 0.3)}));
            float se = 1.0 - smoothstep(0.02, 0.02 + 1.6 * px / s, he); vec3 c_ = dim(seenStep(seenTo(vWp, r), l < 1.5 ? 0.0 : 1.0, uNightK)) * (0.8 + 0.4 * j.z); c_ *= 1.0 - 0.45 * se * smoothstep(1.2, 0.2, l); col += c_ * (i == 0 ? 1.0 - fr : fr); }
          L += ${f(o.lift ?? 0)} * vec3(1.0, 0.97, 0.93); col += ${f(o.lift ?? 0)} * vec3(1.0, 0.97, 0.93); float one = mix(${f(o.near ?? 0.85)}, ${f(o.far ?? R.far)}, smoothstep(0.0, 3.0, lv)); { float lc = lum(col), ll = lum(L) + 0.01; col = mix(L, mix(col, L * pow(clamp(lc / ll, 0.15, 6.0), 0.45), smoothstep(0.3, 2.2, lv)), one); } ${o.map ? `float dm = dot(texture2D(map, vMapUv).rgb, vec3(0.3333)); col = mix(col, L, ${f(o.read ?? 0)}); col *= mix(1.0, ${o.read ? '0.2200 + 1.9000 * dm' : '0.3400 + 0.9500 * dm'}, ${f(o.draw ?? 0.8)});` : ''} col = mix(col, 0.05 + 0.8 * L, ${f(o.paint ?? 0)});
          spark = sparks(pu, px, V, floor(vWn.x * 3.0 + vWn.z * 5.0 + 0.5)) * ${f((o.sparks ?? 1) * R.sparks)} * (0.04 + 2.6 * near2 * min(1.6, 0.35 + lum(near2)));${o.inlay ? `
          { vec3 mq = texture2D(map, vMapUv).rgb; float sa = max(mq.r, max(mq.g, mq.b)) - min(mq.r, min(mq.g, mq.b)); col = mix(col, 0.1 + 0.75 * L + 0.2 * col, smoothstep(0.12, 0.35, sa) * 0.85); }` : ''}${o.bars ? `
          { vec3 mp = texture2D(map, vMapUv).rgb; float br = smoothstep(0.93, 0.985, min(mp.r, min(mp.g, mp.b))); col = mix(col, 1.25 * glass(vWp, reflect(V, normalize(n + 0.05 * sin(vWp.yzx * 40.0))), 0.8, uNightK) + 0.03, br * 0.8); }` : ''}`;
    const facets = `vec3 j = vec3(vF.x, vF.y, fract(vF.x * 7.3 + vF.y * 3.1)) - 0.5, fn = normalize(n + j * ${f(o.tilt ?? 0.12)}), r = reflect(V, fn); float fk = smoothstep(6.0, 26.0, dist); col = glass(vWp, r, ${f(o.soft ?? 0.35)} + 1.1 * fk, uNightK) * (${f(o.vary ? 1 - o.vary : 0.82)} + ${f((o.vary ?? 0) * 1.8)} * vF.x * vF.x + ${f(o.vary ? o.vary * 0.45 : 0.36)} * vF.y) + ${f(o.lift ? o.lift / 2 : 0.015)} + ${f(o.lift ?? 0)} * vF.x;
          float e = min(vE.x, min(vE.y, vE.z)), aw = max(fwidth(e), 1e-5), w = ${f(o.edge ?? 0.004)}, on = clamp(w / aw, 0.0, 1.0), li = (1.0 - smoothstep(max(w, aw) * 0.6, max(w, aw) * 1.3, e)) * on; col = mix(col, glass(vWp, reflect(V, n), 2.2, uNightK) * 1.3 + 0.03, li * ${f(o.line ?? 0.6)});`;
    const green = `{ // green tubes lie on the ledge and shine up the walls, the green lamp over the zarih does the rest; between them patches of the chandelier's silver and gold (pano2014, dh-tomb-up, bl12). Under the ledge clear silver.
          float up = smoothstep(3.75, 4.6, vWp.y), lu = lum(col), pa = 0.5 + 0.5 * sin(vWp.x * 1.3 + vWp.y * 0.9 + 0.7) * sin(vWp.z * 1.1 - vWp.y * 0.8), nr = exp(-pow(max(0.0, vWp.y - 4.1) / 3.2, 2.0)), hi = smoothstep(9.0, 12.5, vWp.y), gk = up * clamp(0.06 + 0.32 * nr + 0.36 * pa + 0.45 * hi, 0.0, 0.45 + 0.4 * hi) * ${f(1 - (o.silver ?? 0))}; ${faceted ? 'gk *= 0.25 + 1.1 * smoothstep(0.3, 0.75, vF.y);' : ''}
          col *= mix(1.0, pow(0.3 / (lu + 0.04), 0.6), 0.35 * up + 0.55 * hi); lu = lum(col);   // light that has gone round between glass and glass evens out up there (dh-tomb-up)
          col = mix(mix(col, lu * vec3(0.97, 1.02, 1.0), 0.5 - 0.05 * up), lu * vec3(0.6, 1.07, 0.66), gk) * (0.92 - 0.3 * up + 0.4 * nr * up + 0.75 * hi) + vec3(0.003, 0.02, 0.008) * up * (0.4 + nr); }`;
    // the great hall with its lamps lit: strips of green light lie on top of the hanging capitals and shine up the webs between the ribs; the lamps are a cool white (the prayers photographed there, dh-hall-bays)
    const strips = `{ vec2 k = vec2(abs(vWp.x) < 2.65 ? abs(vWp.x) - 2.65 : (fract((abs(vWp.x) - 2.65) / 4.31 + 0.5) - 0.5) * 4.31, (fract((vWp.z + ${f(10.9 - DZ)}) / 4.36 + 0.5) - 0.5) * 4.36); float h = vWp.y - 6.95, lu = lum(col), g = 0.72 * uNightK * smoothstep(-0.05, 0.25, h) * exp(-h * h * 0.22) * (0.35 + 0.65 * exp(-dot(k, k) * 0.35)) * (0.7 + 0.3 * sin(vWp.x * 1.7 + vWp.z * 0.9) * sin(vWp.z * 1.3)); col = mix(col, lu * vec3(0.97, 1.0, 1.02), 0.55 * uNightK); col = mix(col, lu * vec3(0.42, 1.12, 0.5), min(0.85, 1.1 * g)) * (1.0 + 0.55 * g) * (1.0 - 0.22 * uNightK * (1.0 - smoothstep(6.0, 7.2, vWp.y))) + vec3(0.012, 0.085, 0.022) * g; }`;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uNightK; varying vec3 vWp, vWn; varying vec2 vPu; ${faceted ? 'varying vec3 vF, vE;' : ''}\n${HASH}\n${SEEN(room)}\nvec3 dim(vec3 c) { float l = lum(c); return c * vec3(${R.white.map(f)}) * min(2.2, pow(l / ${f(R.mid)} + 0.02, ${f(R.deep)})); } vec3 glass(vec3 p, vec3 r, float s, float n) { return dim(seen(p, r, s, n)); }\n${SPARKS}`)
      .replace('#include <opaque_fragment>', `{ vec3 V = normalize(vWp - cameraPosition), n = normalize(vWn), col, spark = vec3(0.0); if (dot(n, V) > 0.0) n = -n; float dist = length(vWp - cameraPosition);
        ${faceted ? facets : smooth_}
        ${room === 'tomb' && o.green !== false ? green : ''}${room === 'hall' && o.green !== false ? strips : ''}
        outgoingLight = col * mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3333))), ${f(o.mute ?? 0)}) * ${gain} + spark; }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `alaeddin-glass-${id}`; m.userData.n = 'crisp'; m.userData.faceted = faceted; return m;
}
// polished stone in such a room: it shows the room dimly, more so the flatter one looks along it
export function polished(ctx, m, room, k = 0.5) {
  const C = shared(ctx), was = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { was?.call(m, sh, r); sh.uniforms.uNightK = C.U.uLamp; sh.uniforms.uSeen = seenTexture(room); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uNightK;\n${SEEN(room)}`).replace('#include <opaque_fragment>', `{ vec3 V = normalize(vTs - cameraPosition), n = normalize(vTn); if (dot(n, V) > 0.0) n = -n; float c = 1.0 + dot(n, V); outgoingLight += seen(vTs, reflect(V, n), 0.9, uNightK) * (0.05 + ${f(k)} * c * c * c * c); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => key() + '-polished-' + room; return m;
}
// Letters cut from gold mirror on a painted ground (the great hall's bands), for inscription()'s `material`: what is yellow shows the hall in pieces of 4 cm, the ground keeps its own colour under the hall's light
export function goldMirror(ctx, color = '#ffffff') {
  const C = shared(ctx), m = new MeshBasicMaterial({ color: new Color(color) });
  m.onBeforeCompile = (sh) => { sh.uniforms.uNightK = C.U.uLamp; sh.uniforms.uSeen = seenTexture('hall'); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn;').replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uNightK; varying vec3 vWp, vWn;\n${HASH}\n${SEEN('hall')}`).replace('#include <opaque_fragment>', `{ vec3 dc = diffuseColor.rgb, V = normalize(vWp - cameraPosition), n = normalize(vWn); float gk = smoothstep(0.12, 0.4, dc.r - dc.b), px = length(fwidth(vWp)), s = 0.045 * exp2(floor(max(0.0, log2(px * 2.4 / 0.045))));
      vec3 j = h3(floor(vWp / s + 0.01)), c = vec3(0.0); if (gk > 0.0) c = vec3(1.0, 0.7, 0.2) * (0.1 + 1.35 * seen(vWp, reflect(V, normalize(n + (j - 0.5) * 0.24)), 0.6, uNightK)) * (0.6 + 0.7 * j.z);
      float lb = 0.74 + 0.26 * exp(-abs(vWp.y - 5.2) * 0.8); outgoingLight = mix(dc * lb * mix(vec3(0.9, 0.96, 1.0), vec3(1.0, 0.93, 0.82), uNightK), c, gk); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'alaeddin-gold-glass'; return m;
}
// for the part viewer: a panel of it as it hangs in the halls of piers
export function build(ctx) { return new Mesh(new PlaneGeometry(1, 1), inside(ctx).M.pWall); }
