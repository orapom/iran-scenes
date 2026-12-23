// Light in a room that has a side. Rooms lit in the shader (no lamp in the scene, no shadow map) often weigh each lamp by abs(dot(normal, to the
// lamp)): then a column is as bright behind as in front and looks like a flat strip. Here the point's own normal counts, turned to the side one
// sees, and the term is one-sided and wrapped a little round the edge, as light thrown back by the room does; what faces a lamp squarely is as
// bright as with abs(dot), what looks away keeps only `fill`.
//   roomLit(material, { box: [x0, x1, y0, y1, z0, z1], win: [[x, y, z, k], ...], lamp: [[x, y, z, k], ...], dark: S.U.uLamp })
//     works on any mesh material, mirrorMaterial too, flat, round and instanced. What the material gives back is multiplied by the room's light.
//     win: windows and doors, by day; lamp: by night, and `lampDay` (0.25) of them by day; k: strength (1: about full light at 1 m)
//     amb (0.3): light from everywhere; fill (0.22): the share of a lamp that reaches what looks away; wrap (0.35): how far round the edge it goes
//     reach (0.12): how fast light dies away, 1 / (1 + reach * metres^2); dayCol, lampCol; dark: uniform, 0 by day, 1 by night; corner (0.34): shade in the corners of `box`
//   ROOM_SIDE: the two GLSL functions alone, for a scene's own light: roomFace(normal, place) turns the normal to the eye (a room's walls are often seen from
//     behind their winding), roomSide(n, toLamp, wrap, fill) is 0-1 and takes the place of  fill + (1 - fill) * abs(dot(n, normalize(toLamp)))
import { Color, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, Vector3, Vector4 } from 'three';

export const meta = {
  id: 'shared/room-light', name: { fa: 'نور جهت‌دار اتاق', en: 'Room light with a side' }, kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 5, d: 3.4, h: 4.6 }, sources: ['src/lib/shrine/SOURCES.md'], budget: { tris: 6000 },
};
export const ROOM_SIDE = `
vec3 roomFace(vec3 n, vec3 p) { vec3 f = cross(dFdx(p), dFdy(p)); f *= sign(dot(f, cameraPosition - p)); n = dot(n, n) > 0.01 ? normalize(n) : normalize(f); return dot(n, f) < 0.0 ? -n : n; }
float roomSide(vec3 n, vec3 d, float wrap, float fill) { float c = max(0.0, (dot(n, normalize(d)) + wrap) / (1.0 + wrap)); return fill + (1.0 - fill) * c; }`;

export function roomLit(m, o = {}) {
  const win = o.win || [], lamp = o.lamp || [], [x0, x1, y0, y1, z0, z1] = o.box || [0, 0, 0, 0, 0, 0], v4 = (L) => L.map((p) => new Vector4(...p)), n = (v) => Number(v).toFixed(4), c3 = (c) => `vec3(${new Color(c).toArray().map(n).join(', ')})`;
  const U = { rlWin: { value: v4(win) }, rlLmp: { value: v4(lamp) }, rlMin: { value: new Vector3(x0, y0, z0) }, rlMax: { value: new Vector3(x1, y1, z1) }, rlDark: o.dark || { value: 0 } };
  const day = c3(o.dayCol ?? '#f5fbff'), warm = c3(o.lampCol ?? '#ffefd6'), side = `roomSide(n, d, ${n(o.wrap ?? 0.35)}, ${n(o.fill ?? 0.22)}) / (1.0 + ${n(o.reach ?? 0.12)} * dot(d, d))`;
  const sum = (name, len, col) => (len ? `for (int i = 0; i < ${len}; i++) { vec3 d = ${name}[i].xyz - vRlP; e += ${col} * ${name}[i].w * ${side}; }` : '');
  const glsl = `{ vec3 n = roomFace(vRlN, vRlP), e = ${n(o.amb ?? 0.3)} * mix(${day}, ${warm} * 0.6, rlDark);
        ${sum('rlWin', win.length, `(1.0 - rlDark) * ${day}`)} ${sum('rlLmp', lamp.length, `mix(${n(o.lampDay ?? 0.25)}, 1.0, rlDark) * ${warm}`)}
        ${o.box ? `vec3 a = smoothstep(vec3(-0.05), vec3(0.9), min(vRlP - rlMin, rlMax - vRlP)), k = mix(vec3(${n(1 - (o.corner ?? 0.34))}) + ${n(o.corner ?? 0.34)} * a, vec3(1.0), smoothstep(0.5, 0.9, abs(n))); e *= k.x * k.y * k.z;` : ''}
        outgoingLight *= e; }`;
  const was = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { was?.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRlP, vRlN;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 rp = vec4(transformed, 1.0); vec3 rn = normal;
      #ifdef USE_INSTANCING
      rp = instanceMatrix * rp; rn = mat3(instanceMatrix) * rn;
      #endif
      vRlP = (modelMatrix * rp).xyz; vRlN = mat3(modelMatrix) * rn; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRlP, vRlN; uniform vec3 rlMin, rlMax; uniform float rlDark;${win.length ? ` uniform vec4 rlWin[${win.length}];` : ''}${lamp.length ? ` uniform vec4 rlLmp[${lamp.length}];` : ''}${ROOM_SIDE}`)
      .replace('#include <opaque_fragment>', glsl + '\n#include <opaque_fragment>'); };
  const own = `-room${[win.length, lamp.length, !!o.box, o.wrap, o.fill, o.reach, o.amb, o.lampDay, o.corner, o.dayCol, o.lampCol].join('_')}`; m.customProgramCacheKey = () => key() + own; return m;
}
// alone in the part viewer: a flat wall, two round columns and a barrel vault in plaster, lit by one lamp hung between and one window at the left
export function build(ctx) {
  const G = new Group(), dark = { value: 0 }, L = { win: [[-2.4, 2.2, 1.6, 1.6]], lamp: [[0.5, 3.0, 0.9, 1.5]], amb: 0.3, dark, ...(ctx.roomLight || {}) }, mat = (col, two) => roomLit(new MeshBasicMaterial({ color: col, side: two ? DoubleSide : 0 }), L);
  const add = (g, m, x, y, z) => { const o = new Mesh(g, m); o.position.set(x, y, z); G.add(o); return o; }, plaster = mat('#e6dfd0', true), stone = mat('#d2c7b2');
  add(new PlaneGeometry(5, 3), plaster, 0, 1.5, -1.6); add(new PlaneGeometry(5, 3.4), mat('#a08c76'), 0, 0, 0).rotation.x = -Math.PI / 2;
  for (const x of [-1.2, 1.4]) { add(new CylinderGeometry(0.24, 0.27, 2.7, 40), stone, x, 1.45, 0); add(new CylinderGeometry(0.42, 0.26, 0.25, 40), stone, x, 2.88, 0); }
  add(new CylinderGeometry(1.6, 1.6, 5, 48, 1, true, 0, Math.PI), plaster, 0, 3, 0).rotation.z = Math.PI / 2;
  const bulb = add(new SphereGeometry(0.07, 16, 12), new MeshBasicMaterial({ color: '#fff0d0' }), ...L.lamp[0].slice(0, 3)); bulb.name = 'lamp';
  G.userData.applyColors = (c, night) => { dark.value = night; }; return G;
}
