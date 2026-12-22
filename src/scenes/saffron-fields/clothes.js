// Work clothes for the pickers who are near: the people library's figures get looser, creased cloth, checks, stripes,
// small flowers or quilting (photos 01, 09, 11, 12), and earth on knees, cuffs and seat (10, 12). Each garment is given its own
// coordinates, round the limb and along it, so a pattern goes with the bent body. Works on the library's instanced mesh, on
// that mesh's own copy of the geometry and with a material of its own; nothing shared is changed.
import { Group, Vector3, Float32BufferAttribute } from 'three';
import { BODIES, makePeople } from '../../lib/people.js';
import { SLOT, SW } from '../../lib/people/mesh.js';
import { peopleMaterial } from '../../lib/people/material.js';
import { skeleton } from '../../lib/people/pose.js';
import { smooth, vnoise } from './shade.js';
import { tail } from './tunic-tail.js';
import { build as headscarf } from './headscarf.js';
import './pick-poses.js';

export const meta = {
  id: 'saffron-fields/clothes', name: { fa: 'لباس کار گل‌چین‌ها', en: 'Work clothes' }, kind: 'material', place: 'saffron-fields',
  made: 'code', size: { w: 4.2, d: 1, h: 1 }, sources: ['NOTES.md'], budget: { tris: 100000 },
};
export const PLAIN = 0, CHECKS = 1, STRIPES = 2, FLOWERS = 3, QUILT = 4;

// the pieces of a figure that hang together: one number per vertex
function pieces(ix, n) {
  const p = new Int32Array(n).map((_, i) => i), root = (i) => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; };
  for (let i = 0; i < ix.length; i += 3) { const a = root(ix[i]), b = root(ix[i + 1]), c = root(ix[i + 2]); p[b] = a; p[root(c)] = a; }
  return p.map((_, i) => root(i));
}
// a limb as a bent line: where a point lies along it and round it
function limb(pts, front) {
  const seg = []; let at = 0;
  for (let i = 1; i < pts.length; i++) { const t = pts[i].clone().sub(pts[i - 1]), l = t.length(); t.divideScalar(l); const v = front.clone().addScaledVector(t, -front.dot(t)).normalize(); seg.push({ o: pts[i - 1], t, l, at, v, u: new Vector3().crossVectors(t, v) }); at += l; }
  const d = new Vector3(), q = new Vector3();
  return (p) => {
    let best = 1e9, out = null;
    seg.forEach((s, i) => { d.copy(p).sub(s.o); let k = d.dot(s.t); k = Math.max(i ? 0 : -0.2, Math.min(i === seg.length - 1 ? s.l + 0.1 : s.l, k)); q.copy(d).addScaledVector(s.t, -k); const r = q.lengthSq(); if (r < best) { best = r; out = { far: Math.sqrt(r), s: s.at + k, x: q.dot(s.u), z: q.dot(s.v), dir: q.clone().normalize() }; } }); return out;
  };
}
export function dress(mesh, { body, pose, top = PLAIN, bottom = PLAIN, ink = ['#c06a3a', '#d8d4cc'], dust = 0.7, loose = 1, back = false, seed = 1 }, uniforms) {
  const g = mesh.geometry, b = BODIES[body], sk = skeleton(b, pose), n0 = g.attributes.position.count, C = {}; for (const [k, w] of [['position', 3], ['aSlot', 2], ['aFeat', 3], ['aSwing', 4]]) C[k] = [...g.attributes[k].array.slice(0, n0 * w)];
  const ix = [...g.index.array]; if (back) { const t = tail({ body, pose, seed }), o = C.position.length / 3; C.position.push(...t.P); for (let i = 0; i < t.P.length / 3; i++) { C.aSlot.push(SLOT.TOP, 1); C.aFeat.push(0, 0, 0); C.aSwing.push(0, 0, 0, 0); } for (const i of t.ix) ix.push(i + o); }
  const n = C.position.length / 3, id = pieces(ix, n), T = b.T, table = []; for (let i = 0; i <= 24; i++) table.push(sk.spine(-0.2 + i * 0.05).c.clone());
  const fwd = new Vector3(0, 0, 1).applyQuaternion(sk.spine(0.5).q), trunk = limb(table, fwd), arms = [1, -1].map((s) => limb([sk.sh[s], sk.elbow[s], sk.wrist[s]], fwd)), legs = [1, -1].map((s) => limb([sk.hip[s], sk.knee[s], sk.ankle[s]], sk.knee[s].clone().sub(sk.hip[s].clone().lerp(sk.ankle[s], 0.5)).normalize()));
  const p = new Vector3(), sum = new Map(), cloth = (q) => q === SLOT.TOP || q === SLOT.BOTTOM || q === SLOT.ACC;
  for (let i = 0; i < n; i++) if (cloth(C.aSlot[i * 2])) {   // which limb a piece belongs to: the one it lies closest round
    p.fromArray(C.position, i * 3); const e = sum.get(id[i]) || sum.set(id[i], [0, 0, 0, C.aSwing[i * 4 + 1], C.aSwing[i * 4]]).get(id[i]); e[0] += trunk(p).far - 0.09; e[1] += arms[0](p).far; e[2] += arms[1](p).far;
  }
  for (let i = 0; i < n; i++) {
    const slot = C.aSlot[i * 2]; if (!cloth(slot)) continue; p.fromArray(C.position, i * 3); const e = sum.get(id[i]), leg = e[3] === SW.THIGH || e[3] === SW.SHIN, arm = !leg && Math.min(e[1], e[2]) < e[0];
    const m = (leg ? legs[e[4] > 0 ? 0 : 1] : arm ? arms[e[1] < e[2] ? 0 : 1] : trunk)(p), s = leg || arm ? m.s : m.s - 0.2 * T, a = Math.atan2(m.x, m.z), w = (k, l, q) => vnoise(Math.cos(a) * k + 9 + q, Math.sin(a) * k + s * l + seed * 3, 91) - 0.5;
    let out;   // how far the cloth stands off: bagging, and creases bunched where a limb bends
    if (arm) { const el = Math.exp(-(((s - b.upper) / 0.07) ** 2)); out = 0.007 + 0.006 * smooth(b.upper, b.upper + b.fore, s) + 0.006 * el * Math.sin(s * 75 + a * 1.5) + 0.016 * w(1.5, 16, 3); out *= smooth(0, 0.09, s); }
    else if (leg) { const kn = Math.exp(-(((s - b.thigh) / 0.1) ** 2)); out = 0.009 + 0.005 * smooth(b.thigh, b.thigh + b.shin, s) - 0.011 * kn + 0.02 * w(1.6, 11, 5) * (1 - 0.6 * kn); if (slot !== SLOT.BOTTOM) out += 0.008; out *= smooth(-0.02, 0.08, s); }
    else { const t = s / T; out = (0.011 + 0.03 * w(1.8, 7, 7) + 0.012 * smooth(0.5, 0.1, t)) * (1 - smooth(0.7, 0.9, t)) * (slot === SLOT.BOTTOM ? 0.3 : 1); }
    p.addScaledVector(m.dir, out * loose); if (p.y < 0.012) p.y = 0.012; p.toArray(C.position, i * 3); C.aFeat[i * 3] = m.x; C.aFeat[i * 3 + 1] = s; C.aFeat[i * 3 + 2] = m.z;
    if (arm) C.aSlot[i * 2 + 1] *= 1; if (leg) C.aFeat[i * 3 + 1] += 2; else if (arm) C.aFeat[i * 3 + 1] += 5;   // legs count from 2 m, arms from 5: the shader tells them apart
  }
  for (const [k, w] of [['position', 3], ['aSlot', 2], ['aFeat', 3], ['aSwing', 4]]) g.setAttribute(k, new Float32BufferAttribute(C[k], w));
  g.setIndex(ix); g.computeVertexNormals();

  const m = peopleMaterial(false, uniforms, { folds: true }), lib = m.onBeforeCompile, hex = (h) => { const v = parseInt(h.slice(1), 16); return new Vector3(((v >> 16) / 255) ** 2.2, ((v >> 8 & 255) / 255) ** 2.2, ((v & 255) / 255) ** 2.2); };
  const U = { uKind: { value: new Vector3(top, bottom, dust) }, uInk: { value: hex(ink[0]) }, uInk2: { value: hex(ink[1]) }, uInk3: { value: hex(ink[2] || ink[1]) }, uLimb: { value: new Vector3(b.thigh, b.thigh + b.shin, b.upper + b.fore) } };
  m.name = 'work-clothes'; m.sheen = 0;   // cotton, not velvet: the sheen drew bright specks along every outline
  m.customProgramCacheKey = () => 'saffron-clothes';
  m.onBeforeCompile = (s) => {
    lib(s); Object.assign(s.uniforms, U);
    const end = 'diffuseColor.rgb = alb * mix(1.0, vMisc.y, 0.9);'; if (!s.fragmentShader.includes(end)) return;   // the library changed: plain clothes
    // the library's fine folds run round the upright axis of someone standing: here round each limb and the bent trunk
    s.fragmentShader = s.fragmentShader.replaceAll('foldH(vObj', 'foldH(vCl').replaceAll('dFdx(vObj)', 'dFdx(vCl)').replaceAll('dFdy(vObj)', 'dFdy(vCl)').replace('smoothstep(1.3, 1.45, vObj.y)', '0.35')
      // no folds where a surface turns away or its own coordinates jump (at an elbow): there they made specks
      .replace('normal = normalize(abs(det) * normal + clamp(g, -abs(det), abs(det)));', 'float jump = length(fwidth(vCl)) / (length(fwidth(vViewPosition)) + 1e-6), keep = smoothstep(0.12, 0.45, abs(dot(normal, normalize(vViewPosition)))) * (1.0 - smoothstep(1.6, 2.4, jump)); normal = normalize(abs(det) * normal + keep * clamp(g, -0.7 * abs(det), 0.7 * abs(det)));').replace('vec3 alb = vCol;', 'vec3 alb = vCol; vCl = vec3(vFeat.x, 0.86 + 0.75 * (vFeat.y > 4.0 ? vFeat.y - 5.0 : vFeat.y > 1.0 ? vFeat.y - 2.0 : vFeat.y), vFeat.z);')
      .replace('vec3 printColor(', `vec3 vCl; uniform vec3 uKind, uInk, uInk2, uInk3, uLimb;
      float cn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hsh(i), hsh(i+vec2(1,0)), f.x), mix(hsh(i+vec2(0,1)), hsh(i+vec2(1,1)), f.x), f.y); }
      float band(float x, float at, float w){ float e = fwidth(x) + 1e-4, d = abs(fract(x - at + 0.5) - 0.5); return (1.0 - smoothstep(w - e, w + e, d)) * min(1.0, w / e); }
      vec3 workCloth(vec3 c, float slot, vec3 f) {
        bool leg = f.y > 1.0 && f.y < 4.0, arm = f.y > 4.0; float s = leg ? f.y - 2.0 : arm ? f.y - 5.0 : f.y, a = atan(f.x, f.z) / 6.28318, kind = slot > 2.5 && slot < 3.5 ? uKind.y : uKind.x;
        float round = arm ? 5.0 : leg ? 7.0 : 14.0, lenU = arm ? 0.062 : leg ? 0.068 : 0.07; vec2 q = vec2(a * round, s / lenU);
        if (kind > 0.5 && kind < 1.5) {   // checks: broad dark bands and thin light lines, both ways, one woven into the other
          float d = 0.5 * (band(q.x, 0.25, 0.22) + band(q.y, 0.25, 0.22)); c = mix(c, uInk3, 0.85 * d);
          c = mix(c, uInk, 0.62 * max(band(q.x, 0.72, 0.055), band(q.y, 0.72, 0.055))); c = mix(c, uInk2, 0.5 * max(band(q.x, 0.86, 0.022), band(q.y, 0.86, 0.022)));
        } else if (kind > 1.5 && kind < 2.5) {   // a jumper: two broad bands over the chest, one above the cuffs
          float y = arm ? s - uLimb.z + 0.09 : s - 0.27; c = mix(c, uInk, 1.0 - smoothstep(0.026, 0.03, abs(y - (arm ? 0.0 : 0.075)))); c = mix(c, uInk2, 1.0 - smoothstep(0.026, 0.03, abs(y - (arm ? -0.07 : 0.0)))); c = mix(c, uInk, arm ? 0.0 : 1.0 - smoothstep(0.026, 0.03, abs(y + 0.075)));
          c *= 0.86 + 0.14 * sin(a * round * 60.0) * (1.0 - smoothstep(0.2, 1.0, fwidth(a) * round * 60.0));   // knitted ribs
        } else if (kind > 2.5 && kind < 3.5) {   // small flowers strewn over it
          vec2 r = vec2(a * floor(round * 4.0), s / lenU * 4.0), i = floor(r), h = vec2(hsh(i), hsh(i + 7.3)), l = fract(r) - 0.5 - (h - 0.5) * 0.4; float e = length(l), n = atan(l.y, l.x), w = fwidth(r.y) + 0.02, m = 1.0 - smoothstep(-w, w, e - 0.20 - 0.05 * cos(5.0 * n + h.x * 6.0));
          c = mix(c, mix(c, h.x > 0.45 ? uInk2 : uInk, 0.55), m * step(0.3, h.y)); c = mix(c, uInk3, 0.4 * (1.0 - smoothstep(0.05, 0.05 + w, e)) * m);
        } else if (kind > 3.5) {   // quilted: slanting seams both ways, sunk
          vec2 r = vec2(q.x * 0.5 + q.y * 0.5, q.x * 0.5 - q.y * 0.5); vec2 e = abs(fract(r) - 0.5); c *= 0.94 + 0.12 * smoothstep(0.5, 0.2, max(e.x, e.y)); c *= 1.0 - 0.3 * max(band(r.x, 0.0, 0.022), band(r.y, 0.0, 0.022));
        }
        // earth: on the knees and shins, the cuffs, the seat; in blotches
        float blot = 0.45 + 0.75 * cn(vec2(f.x * 30.0 + s * 9.0, s * 26.0 + f.z * 21.0)), earth = 0.10;
        if (leg) earth += 0.9 * exp(-pow((s - uLimb.x - 0.03) / 0.10, 2.0)) * smoothstep(-0.02, 0.05, f.z) + 0.65 * smoothstep(uLimb.y - 0.2, uLimb.y, s); else if (arm) earth += 0.5 * smoothstep(uLimb.z - 0.12, uLimb.z, s); else earth += 0.35 * smoothstep(0.12, -0.05, s);
        return mix(c, vec3(0.40, 0.275, 0.185) * (0.9 + 0.2 * cn(vec2(s * 60.0, f.x * 60.0))), clamp(earth * blot * uKind.z, 0.0, 0.8));
      }
      vec3 printColor(`).replace(end, 'if ((slot > 1.5 && slot < 3.5) || (slot > 4.5 && slot < 5.5)) alb = workCloth(alb, slot, vFeat);\nelse if (slot > 3.5 && slot < 4.5) alb = mix(alb, vec3(0.36, 0.25, 0.17), 0.45);   // dusty shoes\n' + end)
      .replace('mix(vMisc.z, 0.18, gEye)', 'mix(vMisc.x > 3.5 && vMisc.x < 4.5 ? 0.85 : vMisc.z, 0.18, gEye)');
  };
  mesh.material = m; return mesh;
}

// one figure in each kind of cloth
export function build() {
  const g = new Group(), names = [CHECKS, STRIPES, FLOWERS, QUILT];
  names.forEach((top, i) => {
    const man = top === STRIPES, spec = { body: man ? 'man' : 'woman', pose: top === QUILT ? 'saffronKneel' : 'saffronSquat' }, c = makePeople({ palette: 'village', seed: i + 2, move: false, still: true, lod: { fixed: 'near' }, points: [{ x: (i - 1.5) * 1.1, y: 0, z: 0, rot: 0.5, scale: 1, variant: 0, ...spec, outfit: man ? 'saffronTurban' : top === QUILT ? 'saffronCoat' : 'saffronTunic', colors: { top: ['#2a3350', '#3a2a22', '#4b3350', '#b79ac0'][i], bottom: ['#1f2024', '#6d5a4c', '#2b2b33', '#5b4a78'][i] } }] });
    c.group.children.filter((o) => o.isInstancedMesh && o.name.includes('|')).forEach((o) => dress(o, { ...spec, top, bottom: top === CHECKS ? FLOWERS : PLAIN, back: !man }, c.material.userData.uniforms)); g.add(c.group);
    if (!man) { const h = headscarf({ ...spec, seed: i + 1 }); h.position.x = (i - 1.5) * 1.1; h.rotation.y = 0.5; g.add(h); }
  });
  return g;
}
