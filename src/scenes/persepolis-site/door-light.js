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
    return `      d = vec3(${at.map(f).join(', ')}) - p; r2 = dot(d, d) + 0.01; i = inversesqrt(r2); e += ${f(area)} * max(${ax === 'u' ? 'd.z' : 'd.x'} * ${f(s)} * i, 0.0) * max(dot(n, d) * i + 0.12, 0.0) / (r2 + ${f(area * 0.32 + 0.5)});`; }).join('\n')}
      return 2.3 * (1.0 - exp(-1.5 * e)) - 0.34;   // (the room's own even share, lent out again by the doors)
    #else
      return 0.0;
    #endif`;
}
export const doorsMark = (body) => `float taDoors(vec3 P, vec3 N) {\n    ${A}\n    ${body}\n    ${B}\n  }`;
export function setDoors(src, body) {
  const a = src.indexOf(A), b = src.indexOf(B); if (a < 0 || b < 0) throw new Error('door-light: the shared light has lost its marks');
  return src.slice(0, a + A.length) + '\n    ' + body + '\n    ' + src.slice(b);
}
// from a palace's frames (FRAMES, KIND as in tachara-plan.js): those whose id passes, all in one wall run
export const fromFrames = (frames, kind, ids) => frames.filter((q) => ids.test(q.id)).map((q) => { const K = kind[q.k], y = K.sillY ?? K.sill ?? 0.06; return [q.ax, q.c, Math.sign(q.t), K.w, y, y + K.h]; });
export const meta = {
  id: 'persepolis-site/door-light', name: { fa: 'روشنایی درها در تالارها', en: 'Daylight through the halls\' doors' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'],
};
