// The burial chapel on the south (torbat-khaneh), behind the hall and joined to it by a passage: outside a plain brick
// block with three tall glazed windows high on each side; inside a hall of 17.6 x 7.8 m, 16 m high, its pale plaster
// half fallen, arched niches in two tiers on the short sides, a closed doorway under the middle of the south wall and
// three tall windows over it, a shallow vault on four arches. It is used as a lecture room: chairs, a long table.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, DoubleSide, MeshStandardMaterial, InstancedMesh, Object3D } from 'three';
import { CH, A, HG, ABACK, archPts, rect, wall, box, plate, at, deck, merge, worldUV, fromPos } from './plan.js';
import { Matrix4 } from 'three';
import { shared, custom } from './shared.js';
import { BRICK_M } from './tex.js';

export const meta = {
  id: 'soltaniyeh/chapel', name: { fa: 'تربت‌خانه', en: 'The burial chapel' }, kind: 'building', place: 'soltaniyeh', made: 'code',
  size: { w: 23.8, d: 16.4, h: 17.4 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 14000 },
};
const F = (v) => v.toFixed(2), ZM = (CH.z0 + CH.z1) / 2, PW = 1.7, PH = 5.2;
const south = (z) => new Matrix4().makeRotationY(Math.PI).premultiply(new Matrix4().makeTranslation(0, 0, z));   // faces -z
const north = (z) => new Matrix4().makeTranslation(0, 0, z);                                                    // faces +z
const side = (x, s) => new Matrix4().makeRotationY(s * Math.PI / 2).premultiply(new Matrix4().makeTranslation(x, 0, ZM));   // faces s * x

export function build(ctx) {
  const S = shared(ctx), out = [], inn = [], glass = [], frame = [], WIN = [-2.6, 0, 2.6], wy = [11.6, 14.9];
  // ---- outside: three walls, the windows cut through, a flat roof with a low kerb
  const depthS = CH.z1 - CH.oz, W = (w) => rect(w - 0.55, wy[0], w + 0.55, wy[1]);
  const zN = -A + 0.6, zc = (zN + CH.oz) / 2, hz = (zN - CH.oz) / 2;
  out.push(wall(-CH.ox, CH.ox, 0, CH.h, 0.5, WIN.map(W)).applyMatrix4(south(CH.oz)));
  for (const s of [-1, 1]) {
    const M = new Matrix4().makeRotationY(s * Math.PI / 2).premultiply(new Matrix4().makeTranslation(s * CH.ox, 0, zc));
    out.push(wall(-hz, hz, 0, CH.h, 0.5, WIN.map((w) => rect(w - 0.55, 9.6, w + 0.55, 12.9))).applyMatrix4(M));
    for (const w of WIN) { glass.push(box(1.1, 3.3, 0.03, at(M, w, 11.25, -0.4))); for (let j = 0; j <= 4; j++) frame.push(box(1.1, 0.06, 0.07, at(M, w, 9.6 + j * 0.825, -0.38))); for (const i of [-0.52, 0, 0.52]) frame.push(box(0.06, 3.3, 0.07, at(M, w + i, 11.25, -0.38))); }
    // two blind arches at the foot, their facing half gone
    for (const w of [-2.7, 2.7]) out.push(box(3.4, 0.18, 0.1, at(M, w, 6.7, 0.02)));
  }
  out.push(deck([[-CH.ox, zN], [CH.ox, zN], [CH.ox, CH.oz], [-CH.ox, CH.oz]], CH.h - 0.05));
  for (const [w, d, x, z] of [[2 * CH.ox + 0.1, 0.4, 0, CH.oz + 0.2], [0.4, 2 * hz, CH.ox - 0.2, zc], [0.4, 2 * hz, -CH.ox + 0.2, zc]]) out.push(box(w, 0.5, d, at(new Matrix4(), x, CH.h + 0.15, z)));
  // ---- inside. The north wall with the passage's arch; the south wall with its doorway and windows; the short sides
  const y0 = 0.04, sp = CH.spring;
  inn.push(wall(-CH.hx, CH.hx, y0, 17, 0.3, [archPts(0, PH - 2.2, PW, 0.3, 10, y0 + 0.001)]).applyMatrix4(south(CH.z0)));
  inn.push(wall(-CH.hx, CH.hx, y0, 17, 0.5, [archPts(0, 4.3, 1.35, 0.12, 8, y0 + 0.001), ...WIN.map(W)]).applyMatrix4(north(CH.z1)));
  inn.push(plate(archPts(0, 4.3, 1.35, 0.12, 8, y0), null, 0.03).applyMatrix4(at(north(CH.z1), 0, 0, -0.45)));
  for (const w of WIN) {   // window tunnels, glass near the outside
    const zz = (CH.z1 + CH.oz) / 2, L = depthS;
    for (const s of [-1, 1]) inn.push(box(0.06, wy[1] - wy[0], L, at(new Matrix4(), w + s * 0.58, (wy[0] + wy[1]) / 2, zz)));
    for (const y of wy) inn.push(box(1.2, 0.06, L, at(new Matrix4(), w, y, zz)));
    glass.push(box(1.1, wy[1] - wy[0], 0.03, at(new Matrix4(), w, (wy[0] + wy[1]) / 2, CH.oz + 0.3)));
    for (let j = 0; j <= 4; j++) frame.push(box(1.1, 0.06, 0.08, at(new Matrix4(), w, wy[0] + j * 0.825, CH.oz + 0.34)));
    for (const i of [-0.52, 0, 0.52]) frame.push(box(0.06, 3.3, 0.08, at(new Matrix4(), w + i, 13.25, CH.oz + 0.34)));
  }
  for (const s of [-1, 1]) {
    const M = side(s * CH.hx, -s), hd = (CH.z0 - CH.z1) / 2;
    const niches = [archPts(0, 4.4, 1.5, 0.3, 10, y0 + 0.001), archPts(0, 9.6, 1.25, 0.3, 10, 7.0)];
    inn.push(wall(-hd, hd, y0, 17, 0.4, niches).applyMatrix4(M), wall(-1.7, 1.7, y0, 12, 0.1).applyMatrix4(at(M, 0, 0, -1.6)));
    for (const q of [-1, 1]) inn.push(box(0.08, 12, 1.3, at(M, q * 1.6, 6, -1.0)));
    inn.push(box(3.2, 0.1, 1.3, at(M, 0, 6.6, -1.0)), box(3.2, 0.1, 1.3, at(M, 0, 11.6, -1.0)), box(3.2, 0.1, 1.3, at(M, 0, 6.95, -1.0)));
    for (const q of [-2.7, 2.7]) inn.push(box(0.16, 8.4, 0.12, at(M, q, 4.4, 0.03)));
  }
  // string courses, and the piers that carry the vault's cross arches
  for (const y of [6.7, 11.2]) { inn.push(box(2 * CH.hx, 0.22, 0.2, at(new Matrix4(), 0, y, CH.z1 + 0.08)), box(2 * CH.hx, 0.22, 0.2, at(new Matrix4(), 0, y, CH.z0 - 0.08))); for (const s of [-1, 1]) inn.push(box(0.2, 0.22, CH.z0 - CH.z1, at(new Matrix4(), s * (CH.hx - 0.08), y, ZM))); }
  const hd = (CH.z0 - CH.z1) / 2, k = (CH.top - sp) / (hd * 1.24), prof = archPts(0, 0, hd, 0.28, 14).map((p) => [p.x, sp + p.y * k]);
  for (const x of [-4.6, 4.6]) {
    for (const z of [CH.z0 - 0.25, CH.z1 + 0.25]) inn.push(box(0.9, sp, 0.5, at(new Matrix4(), x, sp / 2, z)));
    const pos = []; for (let i = 0; i < prof.length - 1; i++) { const [a, b] = prof[i], [c, d] = prof[i + 1], q = 0.92, L = x - 0.45, R = x + 0.45; const A0 = [a * q, sp + (b - sp) * q], C0 = [c * q, sp + (d - sp) * q]; pos.push(L, A0[1], ZM + A0[0], R, A0[1], ZM + A0[0], R, C0[1], ZM + C0[0], L, A0[1], ZM + A0[0], R, C0[1], ZM + C0[0], L, C0[1], ZM + C0[0]); for (const X of [L, R]) pos.push(X, A0[1], ZM + A0[0], X, C0[1], ZM + C0[0], X, d, ZM + c, X, A0[1], ZM + A0[0], X, d, ZM + c, X, b, ZM + a); }
    inn.push(fromPos(pos));
  }
  // the vault: a pointed barrel over the ends, swelling into a shallow dome over the middle square
  { const pos = [], n = 28, P = (i, j) => { const x = -CH.hx + 2 * CH.hx * i / n, [z, y] = prof[j], m = Math.max(0, 1 - (x / 4.15) ** 2); return [x, y + 0.9 * m * Math.cos(Math.min(1, Math.abs(z / hd)) * Math.PI / 2), ZM + z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < prof.length - 1; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
    inn.push(fromPos(pos)); }
  // the passage from the hall
  { const L = CH.z0 + ABACK, zz = (CH.z0 - ABACK) / 2; for (const s of [-1, 1]) inn.push(box(0.1, PH, -L, at(new Matrix4(), s * (PW + 0.05), PH / 2, zz)));
    const pr = archPts(0, PH - 2.2, PW, 0.3, 8), pos = []; for (let i = 0; i < pr.length - 1; i++) { const a = pr[i], b = pr[i + 1]; pos.push(a.x, a.y, -ABACK, b.x, b.y, -ABACK, b.x, b.y, CH.z0, a.x, a.y, -ABACK, b.x, b.y, CH.z0, a.x, a.y, CH.z0); } inn.push(fromPos(pos)); }

  const plaster = custom(S, 'chapel', { color: 0xffffff, side: DoubleSide }, {
    colour: `vec2 mu = vec2(abs(vLn.x) > 0.5 ? vLp.z : vLp.x, abs(vLn.y) > 0.6 ? vLp.z : vLp.y); vec4 a = texture2D(uNoise, mu / 9.0 + 0.21), b = texture2D(uNoise, mu / 2.3), d = texture2D(uNoise, mu / 0.5);
      vec3 c = vec3(0.80, 0.68, 0.57) * (0.86 + 0.24 * b.g) * (0.93 + 0.12 * d.a);
      float lost = smoothstep(0.52, 0.55, a.g * 0.6 + b.r * 0.4) * step(6.9, vLp.y) * (1.0 - step(12.6, vLp.y));   // the finish coat gone: rough grey-brown keying
      c = mix(c, vec3(0.50, 0.40, 0.31) * (0.62 + 0.75 * d.g), lost); c = mix(c, vec3(0.88, 0.84, 0.78), smoothstep(0.62, 0.66, a.b * 0.5 + b.a * 0.5) * 0.3);
      c *= 1.0 - 0.07 * smoothstep(0.5, 0.75, texture2D(uNoise, vec2(mu.x / 1.3, mu.y / 40.0)).g); diffuseColor.rgb = c;`,
    light: `vec3 N0 = normalize(vLn), L0 = vec3(0.0); float day = 1.0 - uNight;
      for (int i = -1; i <= 1; i++) { vec3 d = vec3(float(i) * 2.6, 13.2, ${F(CH.z1 + 0.3)}) - vLp; float r2 = dot(d, d); L0 += vec3(0.92, 0.97, 1.05) * day * (0.25 + 0.75 * abs(dot(N0, d) / sqrt(r2))) * 3.2 / (2.0 + r2 * 0.12); }
      for (int i = -1; i <= 1; i += 2) { vec3 d = vec3(float(i) * 5.5, 6.5, ${F(ZM)}) - vLp; float r2 = dot(d, d); L0 += vec3(1.0, 0.93, 0.8) * (0.3 + 0.7 * abs(dot(N0, d) / sqrt(r2))) * 1.5 / (1.0 + r2 * 0.06); }
      L0 += vec3(0.10) + 0.10 * day; reflectedLight.indirectDiffuse *= 0.15; reflectedLight.directDiffuse = diffuseColor.rgb * L0 * uIn; reflectedLight.directSpecular *= 0.0;`,
  });
  const G = new Group(); G.name = meta.id;
  const O = merge(out); worldUV(O, 1 / BRICK_M); const o = new Mesh(O, S.mat.brick); o.castShadow = o.receiveShadow = true;
  const I = new Group(); I.name = 'inside'; const im = new Mesh(merge(inn), plaster); I.add(im);
  const gl = new MeshStandardMaterial({ color: 0x31414a, roughness: 0.15, metalness: 0.2, emissive: 0x9fb4c4, emissiveIntensity: 0 });
  G.add(o, new Mesh(merge(glass), gl), new Mesh(merge(frame), new MeshStandardMaterial({ color: 0x4b4239, roughness: 0.7 })));
  // the lecture room's furniture: chairs in rows, the long table before them, a desk, blank display boards
  { const seat = merge([box(0.46, 0.06, 0.44, at(new Matrix4(), 0, 0.45, 0)), box(0.46, 0.5, 0.05, at(new Matrix4(), 0, 0.78, -0.22)), ...[-0.2, 0.2].flatMap((x) => [-0.18, 0.18].map((z) => box(0.035, 0.45, 0.035, at(new Matrix4(), x, 0.22, z)))), ...[-0.25, 0.25].map((x) => box(0.04, 0.04, 0.4, at(new Matrix4(), x, 0.66, 0.0)))]);
    const n = 24, m = new InstancedMesh(seat, S.mat.chair || (S.mat.chair = custom(S, 'chair', { color: 0x59636d, roughness: 0.6 }, { light: 'reflectedLight.indirectDiffuse *= 0.3; reflectedLight.directDiffuse = diffuseColor.rgb * uIn * (0.5 + 0.5 * abs(normalize(vLn).y)); reflectedLight.directSpecular *= 0.1;' })), n), q = new Object3D();
    for (let i = 0; i < n; i++) { q.position.set(-3.6 + (i % 8) * 0.62 + (i % 8 > 3 ? 2.6 : 0), 0.05, ZM - 1.6 + Math.floor(i / 8) * 0.95); q.rotation.y = Math.PI * 0 + Math.sin(i * 7.7) * 0.06; q.updateMatrix(); m.setMatrixAt(i, q.matrix); } I.add(m);
    const w = [box(3.6, 0.07, 0.75, at(new Matrix4(), 4.6, 0.78, CH.z1 + 1.0)), box(3.5, 0.7, 0.05, at(new Matrix4(), 4.6, 0.4, CH.z1 + 1.35)), box(1.8, 0.07, 0.7, at(new Matrix4(), -5.6, 0.78, CH.z1 + 1.0)), box(1.7, 0.7, 0.05, at(new Matrix4(), -5.6, 0.4, CH.z1 + 1.35))];
    for (const x of [-7.4, 7.4]) w.push(box(0.8, 1.15, 0.6, at(new Matrix4(), x, 0.6, ZM + 0.9)));
    I.add(new Mesh(merge(w), S.mat.hallWood)); }
  G.add(I);
  // the floor
  const fl = [deck([[-CH.hx, CH.z0], [CH.hx, CH.z0], [CH.hx, CH.z1], [-CH.hx, CH.z1]], 0.05), deck([[-PW, -ABACK + 0.02], [PW, -ABACK + 0.02], [PW, CH.z0 - 0.02], [-PW, CH.z0 - 0.02]], 0.05)];
  const f = new Mesh(worldUV(merge(fl), 1 / S.PAVE_M), S.mat.hallFloor); I.add(f);
  G.userData.floor = f; G.userData.inside = I;
  G.userData.applyColors = (col, night) => { gl.emissiveIntensity = 0; gl.emissive.setHex(night > 0.5 ? 0xffc070 : 0x9fb4c4); gl.emissiveIntensity = G.userData.near ? 0.9 * (1 - night) : 0.25 * night; };
  void HG; void BufferGeometry; void Float32BufferAttribute;
  return G;
}
export const CHAPEL_DOOR = PW;
