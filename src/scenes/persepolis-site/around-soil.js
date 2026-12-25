// The plain round the terrace today, over ground.js's soil: the gravel roads and yards in the south and along the western front, the ring road and the five avenues of the tent city of 1971 on its straw-coloured
// earth, the roads west of it, needles and shade under the woods (woods-map.js), the hotel's garden. Where
// each runs: the satellite (±2 m), OpenStreetMap. Given to the near land only; the soil's last word on its colour, like terrace-soil.js.
import { MAP, coverTex } from './woods-map.js';
// ways: [half width, kind (0 gravel, 1 old asphalt, 2 trodden), points...] in terrace metres
export const ROADS = [
  [4.6, 0, [-83, 368], [-50, 375], [-7, 385], [42, 401.5], [92, 415.5], [128, 416], [174, 417.7], [214, 421], [237, 427]], [7.5, 0, [104, 419], [139, 437], [187, 457], [208, 460]], [20, 0, [-92, 255], [-88, 330], [-80, 372]], [17, 0, [196, 353], [228, 362]], [15, 0, [222, 362], [226, 424]],
  [3.4, 1, [-364, 110], [-334, 97], [-302, 92], [-265, 100], [-230, 114.6], [-202, 130], [-177, 161], [-162, 190], [-151, 231], [-155, 266], [-169, 301], [-190, 330], [-214, 354], [-246, 376], [-284, 384], [-322, 374]], [9.2, 1, [-276, 224], [-200, 167]], [9.2, 1, [-272, 262], [-196, 312]], [9.2, 1, [-309, 270], [-327, 336]], [9.2, 1, [-318, 239], [-446, 240.5]], [9.2, 1, [-312, 226], [-332, 124]], [3.0, 1, [-254, 92], [-250, -8]],
  [5.0, 1, [-471, 26], [-471, 222]], [5.0, 1, [-468, 264], [-466, 560]], [4.0, 1, [-462, 400], [-352, 397], [-322, 374]], [4.0, 1, [-482, 276], [-622, 276]], [2.2, 2, [-337, 402], [-298, 412], [-276, 452]], [1.6, 2, [-205, 372], [-165, 395], [-118, 412]], [1.4, 2, [-189, 400], [-196, 468], [-190, 510]],
  // the southern quarter's track, straight along the terrace's own axis between B, G and A (the satellite, moved 3 m south as the houses are; newsletter 19, the picture from the south), and the yard's wheel tracks
  [2.4, 2, [-20, 382], [-17, 462], [-14.5, 505], [-12.5, 555], [-10, 593], [-8.5, 623], [-5.5, 650], [-4.5, 690], [-3, 732]], [1.3, 2, [150, 506], [205, 511], [235, 525], [262, 535], [285, 525]], [1.3, 2, [158, 513], [160, 573], [175, 618], [165, 653], [150, 683], [130, 713]], [1.4, 2, [117, 503], [118, 455], [135, 443]],
  [0.8, 2, [-20, 352], [20, 372], [60, 396]], [0.8, 2, [30, 372], [80, 402]],
];
export const TC = [-297.3, 245.4];   // the middle of the tent city
// The forecourt has nothing of it, so the shader skips it there. slope: for the mountain's foot (tomb-land.js), which carries only the roads of the yard and the southern quarter
export function aroundSoil(m, slope = false) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey, f = (x) => Number(x).toFixed(1), G = (slope ? ROADS.filter((q) => q.slice(2).some((p) => p[1] > 340 && p[0] > -45 && p[0] < 300)) : ROADS).map(([w, k, ...p]) => { const X = p.map((q) => q[0]), Z = p.map((q) => q[1]), b = w + 6; return `if (tp.x > ${f(Math.min(...X) - b)} && tp.x < ${f(Math.max(...X) + b)} && tp.y > ${f(Math.min(...Z) - b)} && tp.y < ${f(Math.max(...Z) + b)}) { float e = 99.0; ${p.slice(1).map((q, i) => `e = min(e, segA(tp, vec4(${[...p[i], ...q].map(f).join(', ')})));`).join(' ')} e = (e - ${f(w)}); if (e < rd) { rd = e; rk = ${f(k)}; } }`; });
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); sh.uniforms.coverT = { value: coverTex() }; const a = sh.fragmentShader.replace('void main() {', `uniform sampler2D coverT; float segA(vec2 p, vec4 s) { vec2 d = s.zw - s.xy, q = p - s.xy; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
      void main() {`).replace('diffuseColor.rgb = col;', `
      if (dist < 1500.0${slope ? ' && tp.y > 340.0 && tp.x < 300.0 && tp.x > -60.0' : ' && (tp.x < -108.0 || tp.y > 248.0)'}) { float rd = 99.0, rk = 0.0, nk = 1.0 - smoothstep(0.004, 0.03, fw), mk = 1.0 - smoothstep(0.05, 0.4, fw); ${G.join('\n        ')}
        vec2 rp = tp * mat2(0.8, 0.6, -0.6, 0.8); vec4 n1 = texture2D(nTex, rp * 0.031 + 0.2), n3 = texture2D(nTex, rp * 0.31 + 0.7), n4 = texture2D(nTex, tp * 1.9 + 0.4), n5 = texture2D(nTex, rp * 7.0);
        float tc = length(tp - vec2(${f(TC[0])}, ${f(TC[1])})), inC = 1.0 - smoothstep(158.0, 166.0, tc + (n3.g - 0.5) * 6.0); vec2 b9; float g9; vec3 red = ggEarth(tp, fw, 0.5, 1.0, 0.3, b9, g9) * vec3(1.03, 0.99, 0.9); col = mix(col, red, max(inC, smoothstep(-126.0, -150.0, tp.x + (n3.g - 0.5) * 9.0) * smoothstep(-660.0, -640.0, tp.x) * smoothstep(12.0, 30.0, tp.y + step(tp.x, -480.0) * 230.0) * smoothstep(600.0, 565.0, tp.y)) * 0.88);
        float wood = texture2D(coverT, (tp - vec2(${f(MAP.x0)}, ${f(MAP.z0)}) + (n4.rg - 0.5) * 3.0) / vec2(${f(MAP.nx * MAP.cell)}, ${f(MAP.nz * MAP.cell)})).r; wood *= step(tp.x, ${f(MAP.x0 + MAP.nx * MAP.cell)}) * step(${f(MAP.x0)}, tp.x) * step(${f(MAP.z0)}, tp.y) * step(tp.y, ${f(MAP.z0 + MAP.nz * MAP.cell)});
        col = mix(col, vec3(0.165, 0.115, 0.075) * (0.75 + 0.5 * n4.r) * mix(1.0, g9, 0.6), smoothstep(0.15, 0.85, wood) * 0.86);
        float t2 = length(tp - vec2(-466.0, 243.0)), circ = max(smoothstep(23.4, 23.8, tc) * (1.0 - smoothstep(33.5, 35.5, tc)), smoothstep(12.6, 13.0, t2) * (1.0 - smoothstep(22.0, 24.0, t2))); vec2 b8; float g8; vec3 gv8 = ggGravel(tp, fw, b8, g8); if (circ > 0.5) { rd = min(rd, -3.0); rk = 1.0; }
        float yd = smoothstep(-248.0, -243.0, tp.x) * smoothstep(-163.0, -168.0, tp.x) * smoothstep(-184.0, -180.0, tp.y) * smoothstep(-10.0, -14.0, tp.y); col = mix(col, mix(vec3(0.4, 0.36, 0.25), vec3(0.32, 0.36, 0.2), smoothstep(0.45, 0.6, n1.g * 0.6 + n3.b * 0.4)) * (1.0 + (n4.r - 0.5) * 0.3 * mk), yd * 0.8);
        float on = 1.0 - smoothstep(-0.5, 0.9, rd + (n3.g - 0.5) * (rk == 1.0 ? 0.6 : 2.6));
        vec3 rc = rk == 1.0 ? mix(vec3(0.44, 0.43, 0.41), vec3(0.5, 0.47, 0.42), n1.b) * (1.0 + (n4.g - 0.5) * 0.25 * mk) : rk == 2.0 ? vec3(0.53, 0.435, 0.335) : gv8; if (rk > 0.5) rc *= mix(1.0, g8, rk == 1.0 ? 0.35 : 0.6) * (1.0 + (n4.r - 0.5) * 0.12 * mk); else gBump = mix(gBump, b8, on);
        col = mix(col, rc, on * (rk == 2.0 ? 0.8 : 0.93)); }
      diffuseColor.rgb = col;`); if (!a.includes('segA(tp')) throw new Error('around-soil: the ground shader has changed its shape'); sh.fragmentShader = a; };
  m.customProgramCacheKey = () => ck.call(m) + '-around' + slope; return m;
}
export const meta = {
  id: 'persepolis-site/around-soil', name: { fa: 'جاده‌ها و خاک پیرامون صفه', en: 'The roads and earth round the terrace' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export async function build() { const { groundMaterial } = await import('./ground.js'); return aroundSoil(groundMaterial('soil')); }
