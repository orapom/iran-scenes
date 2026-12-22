// The people of the Mas'a. They walk the sa'i as one long loop: from Safa along the east hall to Marwa, round before the
// rock, back along the west hall (keep right, masa-29); a few in the central lanes; others sit along the walls and piers
// or stand before the rocks facing the Kaaba. Near the visitor they are the shared library's people (palette 'haramHalls'),
// farther on cheap robed figures moved in the shader; men quicken their step in the green stretch.
import { Group, InstancedMesh, InstancedBufferAttribute, BufferAttribute, LatheGeometry, SphereGeometry, Vector2, Vector3, Color, ShaderMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makePeople } from '../../../lib/people.js';
import { rng } from '../../../tex.js';
import { FLOORS, GREEN, SAFA, MARWA, BAY, BAYS, ROWS, ORIGIN, toST } from './survey.js';
import { columnsOf } from './ends.js';
import { inRock } from './rock.js';

export const meta = {
  id: 'masjid-al-haram/masa-people', name: { fa: 'سعی‌کنندگان', en: "Pilgrims in the Mas'a" }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 429, d: 44, h: 1.75 }, sources: ['places/masjid-al-haram/notes/masa.md#people'], budget: { tris: 700000 },
};
export const S0 = -2, S1 = 334, MID = 22, RADIUS = 32;
const L = S1 - S0, POSTS = [...columnsOf(SAFA), ...columnsOf(MARWA)];
export const loop = (r) => 2 * L + 2 * Math.PI * r;
const out = { s: 0, t: 0, rot: 0 };
// a point `d` metres along the loop of radius r about the middle: position and heading (rotation about y)
export function path(d, r, o = out, up = false) {
  const P = loop(r); d = ((d % P) + P) % P; const h = Math.PI * r;
  if (d < L) { o.s = S0 + d; o.t = MID + r; o.rot = Math.PI / 2; }
  else if (d < L + h) { const a = (d - L) / r; o.s = S1 + Math.sin(a) * r; o.t = MID + Math.cos(a) * r; o.rot = Math.PI / 2 + a; }
  else if (d < 2 * L + h) { o.s = S1 - (d - L - h); o.t = MID - r; o.rot = -Math.PI / 2; }
  else { const a = (d - 2 * L - h) / r; o.s = S0 - Math.sin(a) * r; o.t = MID - Math.cos(a) * r; o.rot = -Math.PI / 2 + a; }
  if (up) for (const w of [SAFA, MARWA]) { const x = o.s - w.s, z = o.t - w.t, l = Math.hypot(x, z), k = 9.2 + r * 0.02; if (l < k) { o.s += x / (l || 1) * (k - l); o.t += z / (l || 1) * (k - l); } }   // upstairs: round the well
  if (o.s < S0 || o.s > S1) for (const [s, t] of POSTS) { const x = o.s - s, z = o.t - t, l = Math.hypot(x, z); if (l < 1.7) { o.s += x / (l || 1) * (1.7 - l); o.t += z / (l || 1) * (1.7 - l); } }
  return o;
}
const laneR = (r) => (r() < 0.93 ? 5.8 + r() * 14 : 1.2 + r() * 1.6);   // mostly the halls, a few in the lanes
export const fits = (r) => r > 5.7 || r < 2.9;

function farCrowd(U, seed, count, up) {
  const tag = (g, k) => { g.setAttribute('part', new BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); g.deleteAttribute('uv'); return g; };
  const robe = (P, n) => new LatheGeometry(P.map(([a, b]) => new Vector2(a, b)), n).scale(1.1, 1, 0.75);
  const g = mergeGeometries([tag(robe([[0.2, 0.02], [0.24, 0.1], [0.21, 0.95], [0.25, 1.32], [0.1, 1.46]], 7), 0), tag(new SphereGeometry(0.105, 6, 5).scale(0.9, 1.15, 1).translate(0, 1.57, 0.01), 1)]);
  const r = rng(seed), A = new Float32Array(count * 4), B = new Float32Array(count * 4), C = new Float32Array(count * 3), c = new Color();
  for (let i = 0; i < count; i++) {
    let q = laneR(r); if (!fits(q)) q = 9; const x = r(), black = x > 0.62 && x < 0.86, head = black ? '#17161a' : r() < 0.45 ? '#ece9e2' : ['#4a382c', '#2a2320', '#6b5040'][i % 3];
    A.set([r() * loop(q), q, 0.95 + r() * 0.4, r() * 6.28], i * 4); c.set(black ? '#17161a' : x > 0.95 ? '#8a7f70' : '#e9e6de'); B.set([c.r, c.g, c.b, 0.93 + r() * 0.12], i * 4); c.set(head); C.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('aP', new InstancedBufferAttribute(A, 4)); g.setAttribute('aC', new InstancedBufferAttribute(B, 4)); g.setAttribute('aH', new InstancedBufferAttribute(C, 3));
  const f = (v) => v.toFixed(3);
  const m = new ShaderMaterial({ uniforms: { uTime: U.uTime, uEye: U.uEye, uLamp: U.uLamp, uHide: { value: 0 } },
    vertexShader: `attribute float part; attribute vec4 aP, aC; attribute vec3 aH; uniform float uTime, uHide; uniform vec3 uEye; varying vec3 vC; varying float vD;
      const vec2 POSTS[${POSTS.length}] = vec2[](${POSTS.map(([s, t]) => `vec2(${f(s)}, ${f(t)})`).join(', ')});
      void main(){ float r = aP.y, L = ${f(L)}, h = 3.14159265 * r, d = mod(aP.x + aP.z * uTime, 2.0 * L + 2.0 * h), a; vec2 p; float w;
        if (d < L) { p = vec2(${f(S0)} + d, ${f(MID)} + r); w = 1.5708; } else if (d < L + h) { a = (d - L) / r; p = vec2(${f(S1)} + sin(a) * r, ${f(MID)} + cos(a) * r); w = 1.5708 + a; }
        else if (d < 2.0 * L + h) { p = vec2(${f(S1)} - (d - L - h), ${f(MID)} - r); w = -1.5708; } else { a = (d - 2.0 * L - h) / r; p = vec2(${f(S0)} - sin(a) * r, ${f(MID)} - cos(a) * r); w = -1.5708 + a; }
        ${up ? [SAFA, MARWA].map((w) => `{ vec2 q = p - vec2(${f(w.s)}, ${f(w.t)}); float l = length(q), k = 9.2 + r * 0.02; if (l < k) p += q / max(l, 0.01) * (k - l); }`).join(' ') : ''}
        if (p.x < ${f(S0)} || p.x > ${f(S1)}) for (int i = 0; i < ${POSTS.length}; i++) { vec2 q = p - POSTS[i]; float l = length(q); if (l < 1.7) p += q / max(l, 0.01) * (1.7 - l); }
        vec3 q = position * vec3(1.0, aC.w, 1.0), n = normal; float st = sin(uTime * 5.0 * aP.z + aP.w); q.x += st * 0.02 * q.y; q.z += (1.0 - q.y / 1.4) * st * 0.07; q.y += abs(st) * 0.02;
        float c = cos(w), s = sin(w); q.xz = vec2(c * q.x + s * q.z, -s * q.x + c * q.z); n.xz = vec2(c * n.x + s * n.z, -s * n.x + c * n.z);
        if (abs(p.x - uEye.x) < uHide) q *= 0.0; q.xz += p; vec4 v = modelViewMatrix * vec4(q, 1.0); vD = -v.z;
        vC = (part < 0.5 ? aC.rgb : aH) * (0.66 + 0.26 * n.y + 0.1 * n.z) * (0.72 + 0.28 * smoothstep(0.0, 1.0, position.y)); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec3 vC; varying float vD; void main(){ gl_FragColor = vec4(mix(vC, vec3(0.8, 0.78, 0.7), 0.6 * (1.0 - exp(-vD * 0.0035))), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const im = new InstancedMesh(g, m, count); im.frustumCulled = false; im.name = 'far-crowd'; const id = im.instanceMatrix.array; for (let i = 0; i < count; i++) id[i * 16] = id[i * 16 + 5] = id[i * 16 + 10] = id[i * 16 + 15] = 1;
  return im;
}

export function build({ I }, { near = 130, far = 760, seed = 5 } = {}) {
  const G = new Group(); G.name = 'masa-people'; const r = rng(seed);
  const fars = FLOORS.map((F, k) => { const m = farCrowd(I.U, seed + k, k ? Math.round(far * 0.6) : far, k > 0); m.position.y = F.y; G.add(m); return m; });
  // those who walk near the visitor
  const W = Array.from({ length: near }, (_, i) => ({ r: i % 15 === 7 ? 1.2 + r() * 1.6 : 5.8 + ((i * 0.618034) % 1) * 14, d: 0 }));   // each a lane of their own
  const walk = makePeople({ points: W.map((w, i) => { const o = path(r() * 60, w.r); return { x: o.s + (i % 7) * 0.1, y: 0, z: o.t, pose: 'walk', rot: o.rot }; }), palette: 'haramHalls', poses: { walk: 1 }, seed, groups: {}, variants: 1, lod: { near: 5, far: 14 }, area: undefined });
  // those who sit along the piers and the east wall, and stand before the rocks facing the Kaaba
  const K = toST(0, 0), pts = []; void ORIGIN;
  const qib = (s, t) => Math.atan2(K[0] - s, K[1] - t);
  for (let i = 0; i < BAYS; i++) { const n = Math.floor(r() * 4); for (let k = 0; k < n; k++) { const e = r(), s = i * BAY + 1.6 + r() * 5.8, t = e < 0.45 ? 41.9 - r() * 0.5 : e < 0.75 ? ROWS[1] + 1.5 + r() * 0.5 : ROWS[0] - 1.5 - r() * 0.5; if (s > 47 && s < 80 && t > 40) continue; pts.push({ x: s, y: 0, z: t, pose: 'sitCross', rot: qib(s, t) + (r() - 0.5) * 1.4 }); } }
  for (const E of [SAFA, MARWA]) for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = 9.6 + r() * 10, s = E.s + Math.cos(a) * d, t = E.t + Math.sin(a) * d; if (inRock(E.rock, s, t, 1.2) || t < 2 || t > 42 || s < -44 || s > 376 || columnsOf(E).some(([x, z]) => Math.hypot(x - s, z - t) < 1.7)) continue; pts.push({ x: s, y: 0, z: t, pose: r() < 0.8 ? 'stand' : 'sitCross', rot: qib(s, t) + (r() - 0.5) * 0.5 }); }
  const still = makePeople({ points: pts, palette: 'haramHalls', seed: seed + 9, groups: {}, variants: 1, move: false, lod: { near: 5, far: 14 } });
  // the walkers move far from where the batch was first measured: never cull it as a whole
  for (const c of [walk, still]) c.group.traverse((m) => { m.frustumCulled = false; });
  G.add(walk.group, still.group);
  const cam = { position: new Vector3() }; let floor = null, last = 1e9;
  // put a walker back inside the visitor's stretch: at its far end when `edge`, else anywhere in it
  const enter = (w, s, edge) => {
    let best = 0, bd = -1;
    for (let i = 0; i < 40; i++) {
      // a random place on the part of the loop near the visitor
      const x = s + (r() * 2 - 1) * RADIUS, h = Math.PI * w.r, d = r() < 0.5 ? x - S0 : L + h + S1 - x, q = Math.abs(path(d, w.r).s - s); if (q > RADIUS) continue;
      if (!edge) { w.d = d; return; } if (q > bd) { bd = q; best = d; } if (q > RADIUS - 2) break;
    }
    w.d = best;
  };
  G.userData = {
    walk, still,
    update(t, dt, eye, F, shown) {
      fars.forEach((m, k) => { m.visible = shown(FLOORS[k]); });
      const on = Math.abs(eye.z - 22) < 34 && eye.y < F.y + 7; walk.group.visible = still.group.visible = on;
      fars.forEach((m, k) => { m.material.uniforms.uHide.value = on && FLOORS[k] === F ? RADIUS : 0; });
      if (!on) { last = 1e9; return; }
      if (floor !== F) { floor = F; walk.group.position.y = still.group.position.y = F.y + (F.y ? 0 : 0.03); }
      cam.position.set(eye.x, eye.y - F.y, eye.z);
      if (Math.abs(eye.x - last) > RADIUS) for (const w of W) enter(w, eye.x, false);
      last = eye.x; const step = Math.min(dt, 0.1);
      for (let i = 0; i < W.length; i++) {
        const w = W[i], p = walk.people[i], man = p.outfit !== 'chador' && p.outfit !== 'chadorWhite';
        const up = F.y > 0; let o = path(w.d, w.r, out, up); if (Math.abs(o.s - eye.x) > RADIUS) { enter(w, eye.x, true); o = path(w.d, w.r, out, up); }
        p.x = o.s; p.z = o.t; { const x = p.x - eye.x, z = p.z - eye.z, l = Math.hypot(x, z); if (l < 1.1) { p.x += x / (l || 1) * (1.1 - l); p.z += z / (l || 1) * (1.1 - l); } }   // no one walks through the visitor
        p.rot = o.rot + (w.k ??= (r() - 0.5) * 0.1); w.d += p.speed * step * (man && o.s > GREEN[0] && o.s < GREEN[1] ? 1.75 : 1);
      }
      walk.update(t, dt, cam); still.update(t, dt, cam);
    },
    applyColors(col, night, lamp) { for (const c of [walk, still]) { c.applyColors(col, night); const k = 0.04 + 0.68 * lamp; c.setFill(k, k * 0.97, k * 0.92); } },
  };
  return G;
}
