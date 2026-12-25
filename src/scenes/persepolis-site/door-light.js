// Daylight falling into the halls as built, through their doorways and windows (the complete state): beside the even dimness each palace's
// own light gives its rooms (taSky in tachara-stone.js and what moves it), every opening to the open air throws a pool on the floor
// before it, brightens the reveal's neighbours and the columns' sides turned to it, and fades into the depth. Worked out per pixel from the opening's
// size, its distance and both angles; the openings are the plans' own frames, nothing added. The Apadana's hall has its own (apadana-light.js).
// The shared shader carries the marks below; a palace puts its own openings between them, or none.
const A = '//DOORS{', B = '//DOORS}', f = (x) => Number(x).toFixed(3);
export const NO_DOORS = 'return 0.0;';
// hall: { u, v half inside, h ceiling }; list: [ax 'u' | 'v', c along the wall, side -1 | 1, width, sill, top] in the hall's frame
export function doorsGLSL(hall, list) {
  return `
    #ifdef TA_ROOF
      vec3 p = taLoc(P); if (abs(p.x) > ${f(hall.u + 0.1)} || abs(p.z) > ${f(hall.v + 0.1)} || p.y > ${f(hall.h)}) return 0.0;
      vec3 o = taLoc(vec3(0.0)), n = taLoc(N) - o, d; float e = 0.0, r2, i;
${list.map(([ax, c, s, w, y0, y1]) => { const area = w * (y1 - y0), at = ax === 'u' ? [c, (y0 + y1) / 2, s * hall.v] : [s * hall.u, (y0 + y1) / 2, c];
    return `      d = vec3(${at.map(f).join(', ')}) - p; r2 = dot(d, d) + 0.01; i = inversesqrt(r2); e += sideW.${ax === 'u' ? (s > 0 ? 'z' : 'w') : s > 0 ? 'x' : 'y'} * ${f(area)} * max(${ax === 'u' ? 'd.z' : 'd.x'} * ${f(s)} * i, 0.0) * max(dot(n, d) * i + 0.12, 0.0) / (r2 + ${f(area * 0.32 + 0.5)});`; }).join('\n')}
      return 2.3 * (1.0 - exp(-1.5 * e)) * mix(sunB, 1.0, clamp(taNight, 0.0, 1.0)) - 0.34;   // (the room's own even share, lent out again by the doors)
    #else
      return 0.0;
    #endif`;
}
// the same from a hall's light cube (hall-cube.js), its columns in the way: step: the columns' spacing (an even number of them on both axes), r: a base's radius; gain, share: how strong, and how much of the room's even dimness it replaces.
// By night the doors give what they gave: the even share alone
const f3 = f;
export const cubeGLSL = ({ u, v, h, step, r, gain = 2.0, share = 0.34 }) => `
    #ifdef TA_ROOF
      vec3 p = taLoc(P); if (abs(p.x) > ${f3(u + 0.1)} || abs(p.z) > ${f3(v + 0.1)} || p.y > ${f3(h)}) return 0.0;
      vec3 n = taLoc(N) - taLoc(vec3(0.0)), q = p + n * 0.4, t = vec3(q.x / ${f3(2 * u)} + 0.5, q.z / ${f3(2 * v)} + 0.5, q.y / ${f3(h)}); vec4 a = texture(dlA, t) * sideW, b = texture(dlB, t); vec3 n2 = n * n;
      float e = n2.x * (n.x > 0.0 ? a.x : a.y) + n2.z * (n.z > 0.0 ? a.z : a.w) + n2.y * (n.y > 0.0 ? b.x : b.y);
      // where floor meets column and wall less of the room is seen
      vec2 c = abs(fract(p.xz / ${f3(step)}) - 0.5) * ${f3(step)}; float o = 1.0; if (p.y < 1.6) { float w = 1.0 - smoothstep(0.1, 1.5, p.y); if (n.y > 0.6) o = 1.0 - 0.5 * (1.0 - smoothstep(${f3(r * 0.95)}, ${f3(r * 2.3)}, length(c))) * w; else o = 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.5, p.y)); o *= 0.72 + 0.28 * smoothstep(0.0, 1.4, min(${f3(u)} - abs(p.x), ${f3(v)} - abs(p.z)) + (n.y > 0.6 ? 0.0 : 1.4)); }
      // the bottom of a flute sees less of the room than its edges; from afar only the mean is left
      vec2 cv = (fract(p.xz / ${f3(step)}) - 0.5) * ${f3(step)}; float cr = length(cv); if (cr < ${f3(r * 1.15)} && abs(n.y) < 0.5) o *= mix(0.93, 1.12 - 0.42 * smoothstep(0.55, 1.0, dot(n.xz, cv) / max(cr * length(n.xz), 1e-3)), 1.0 - smoothstep(14.0, 34.0, distance(P, cameraPosition)));
      return (taSky(P) + ${f3(gain)} * (1.0 - exp(-e * 1.6)) * sunB * (1.0 - 0.75 * clamp(taNight, 0.0, 1.0)) - ${f3(share)}) * o - taSky(P);
    #else
      return 0.0;
    #endif`;
export const doorsMark = (body) => `float taDoors(vec3 P, vec3 N) {\n    ${A}\n    ${body}\n    ${B}\n  }`;
export function setDoors(src, body) {
  if (body.includes('dlA') && !src.includes('sampler3D dlA')) src = src.replace('float taDoors(', 'uniform highp sampler3D dlA; uniform highp sampler3D dlB;\n  float taDoors(');
  const a = src.indexOf(A), b = src.indexOf(B); if (a < 0 || b < 0) throw new Error('door-light: the shared light has lost its marks');
  return src.slice(0, a + A.length) + '\n    ' + body + '\n    ' + src.slice(b);
}
// plain rooms: the outer doorways [x, z, the way in as (x, z), width] in the light's own frame; what they send in falls off with distance, and the even share is lent out again by them. By night only the lowered share
// gain, reach (square metres), high (the middle of the opening over the floor): for doorways larger than a man's; moon: how much of it comes in by night, in a hall where no fire burns (its even share then stays whole)
export const roomDoors = (list, share = 0.3, floor = 0, { gain = 3.2, reach = 200, high = 1.25, moon = 0 } = {}) => `
    #ifdef TA_ROOF
      vec3 p = taLoc(P), n = taLoc(P + N) - p; float e = 0.0; const vec4 DW[${list.length}] = vec4[${list.length}](${list.map(([x, z, dx, dz]) => `vec4(${[x, z, dx, dz].map(f).join(', ')})`).join(', ')});
      for (int i = 0; i < ${list.length}; i++) { vec4 W = DW[i]; vec3 d = vec3(W.x, ${f(floor + high)}, W.y) - p; float r2 = dot(d, d); if (r2 > ${f(reach)}) continue; float k = inversesqrt(r2 + 0.05), c = -dot(d.xz, W.zw) * k; if (c <= 0.0) continue; vec4 w = max(vec4(-W.z, W.z, -W.w, W.w), 0.0); e += ${f(gain)} * dot(w * w, sideW) * c * max(dot(n, d) * k + 0.14, 0.0) / (r2 + 1.6); }
      return 2.2 * (1.0 - exp(-1.5 * e)) * mix(sunB, ${f(moon)}, clamp(taNight, 0.0, 1.0)) - ${f(share)}${moon ? ' * (1.0 - clamp(taNight, 0.0, 1.0))' : ''};
    #else
      return 0.0;
    #endif`;
// from a palace's frames (FRAMES, KIND as in tachara-plan.js): those whose id passes, all in one wall run
export const fromFrames = (frames, kind, ids) => frames.filter((q) => ids.test(q.id)).map((q) => { const K = kind[q.k], y = K.sillY ?? K.sill ?? 0.06; return [q.ax, q.c, Math.sign(q.t), K.w, y, y + K.h]; });
export const meta = {
  id: 'persepolis-site/door-light', name: { fa: 'روشنایی درها در تالارها', en: 'Daylight through the halls\' doors' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'],
};
