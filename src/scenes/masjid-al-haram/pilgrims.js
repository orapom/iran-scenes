// The pilgrims: thousands of tiny figures walking slowly anticlockwise round the Kaaba (seen from above: the Kaaba on
// their left), thickest near the Kaaba and thinning toward the arcades, the slower ones on the inside (f01-497149,
// f02-801570, f04-418111, f07-362522: in the photos the crowd is white with ihram cloth, flecked with black abayas and
// some colour). Kept small and modest: simple robed shapes with no faces. Their circling is done in the vertex
// shader (no per-frame work in JavaScript); each walker has its lane, start angle, pace and step.
// A second set stands or sits still under the arcades and along the expansion's floors and roof, as in the photos.
// The library's people (src/lib/people.js) walk straight across an area; they cannot yet circle, so the tawaf is
// drawn here (noted in the place README as a library gap).
import { InstancedMesh, LatheGeometry, Vector2, SphereGeometry, CylinderGeometry, MeshStandardMaterial, InstancedBufferAttribute, BufferAttribute, Color, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { MAQAM, COURT } from './plan.js';

export const meta = {
  id: 'masjid-al-haram/pilgrims', name: { fa: 'طواف‌کنندگان', en: 'Pilgrims in tawaf' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.5, d: 0.35, h: 1.68 }, sources: ['places/masjid-al-haram/NOTES.md#pilgrims'], budget: { tris: 700000 },
};

// the hull the walkers keep outside of: a rounded box round the Kaaba and the Hijr (centre z -4.8)
export const HULL = { cz: -4.8, ax: 7.4, az: 12.0, p: 4 };

// one figure, 1 unit = 1 m: a robe from hem to shoulders, a head, and the bare shoulder of the ihram as a skin patch.
// 'part' attribute: 0 = lower cloth, 1 = upper cloth, 2 = head/hair, 3 = skin
function figure() {
  const tag = (g, k) => { const n = g.attributes.position.count; g.setAttribute('part', new BufferAttribute(new Float32Array(n).fill(k), 1)); g.deleteAttribute('uv'); return g; };
  const lower = new LatheGeometry([[0, 0], [0.22, 0], [0.23, 0.05], [0.22, 0.5], [0.21, 0.95], [0, 0.95]].map(([a, b]) => new Vector2(a, b)), 6).scale(1.08, 1, 0.75);
  const upper = new LatheGeometry([[0.21, 0.95], [0.23, 1.15], [0.24, 1.33], [0.16, 1.43], [0, 1.44]].map(([a, b]) => new Vector2(a, b)), 6).scale(1.08, 1, 0.72);
  const neck = new CylinderGeometry(0.05, 0.06, 0.08, 5).translate(0, 1.46, 0);
  const head = new SphereGeometry(0.1, 6, 4).scale(0.9, 1.1, 1).translate(0, 1.57, 0.01);
  const shoulder = new SphereGeometry(0.075, 4, 3).scale(1, 0.8, 1).translate(-0.15, 1.36, 0);   // the right shoulder (the figure faces +z)
  return mergeGeometries([tag(lower, 0), tag(upper, 1), tag(neck, 3), tag(head, 2), tag(shoulder, 3)]);
}

// who: [lower, upper, head, weight]
const LOOKS = [
  ['#f2f0ea', '#f4f2ec', '#5a4636', 0.52],   // men in ihram, the right shoulder bare
  ['#ecebe5', '#efede6', '#e8e6e0', 0.08],   // ihram with a white cap
  ['#141313', '#141313', '#141313', 0.14],   // women in black abaya and scarf
  ['#f0efea', '#f0efea', '#f0efea', 0.12],   // women in white
  ['#d8d4cb', '#e0ddd5', '#e6e3dc', 0.08],   // men in light thobes
  ['#5d6b7e', '#5d6b7e', '#2a2522', 0.015], ['#8c3b3b', '#8c3b3b', '#2a2522', 0.01], ['#3e6a52', '#c8c3b8', '#2a2522', 0.01], ['#a5895a', '#b9a888', '#efede6', 0.015],
];
const SKIN = ['#c69a78', '#a87652', '#7d5338', '#5a3a28', '#d8b090'];

// the same figure for the far crowd (beyond uLodD from the eye): four-sided cloth, a small head; about a quarter of
// the triangles, the same parts and colours
function figureFar() {
  const tag = (g, k) => { const n = g.attributes.position.count; g.setAttribute('part', new BufferAttribute(new Float32Array(n).fill(k), 1)); g.deleteAttribute('uv'); return g; };
  const lower = new LatheGeometry([[0, 0], [0.22, 0], [0.21, 0.95]].map(([a, b]) => new Vector2(a, b)), 4, Math.PI / 4).scale(1.08, 1, 0.75);
  const upper = new LatheGeometry([[0.21, 0.95], [0.24, 1.33], [0, 1.44]].map(([a, b]) => new Vector2(a, b)), 4, Math.PI / 4).scale(1.08, 1, 0.72);
  const head = new SphereGeometry(0.1, 4, 3).scale(0.9, 1.1, 1).translate(0, 1.56, 0.01);
  return mergeGeometries([tag(lower, 0), tag(upper, 1), tag(head, 2)]);
}

function material(U, moving, far) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uLamp = U.uLamp; sh.uniforms.uHide = U.uHide; sh.uniforms.uCam = U.uCam; sh.uniforms.uLodD = U.uLodD;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute float part; attribute vec4 aP; attribute vec4 aC0; attribute vec4 aC1;
        uniform float uTime, uHide, uLodD; uniform vec2 uCam; varying vec3 vPC;
        vec3 unpack(float f){ return vec3(floor(f / 65536.0), mod(floor(f / 256.0), 256.0), mod(f, 256.0)) / 255.0; }`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
        float cpart = part;
        vPC = cpart < 0.5 ? unpack(aC0.x) : (cpart < 1.5 ? unpack(aC0.y) : (cpart < 2.5 ? unpack(aC0.z) : unpack(aC0.w)));
        ${moving ? `
        // aP = (lane offset m, start angle, speed m/s, step phase); aC1 = (height scale, width scale, -, -)
        float R = aP.x, th0 = aP.y, v = aP.z;
        float ang = th0 + v * uTime / (R + 9.0);
        vec2 dir = vec2(cos(ang), -sin(ang));
        // the hull: a rounded box round the Kaaba and Hijr, then the lane outside it
        float c4 = pow(abs(dir.x) / ${HULL.ax.toFixed(2)}, ${HULL.p.toFixed(1)}) + pow(abs(dir.y) / ${HULL.az.toFixed(2)}, ${HULL.p.toFixed(1)});
        float hull = pow(c4, -1.0 / ${HULL.p.toFixed(1)});
        vec2 pos = vec2(0.0, ${HULL.cz.toFixed(2)}) + dir * (hull + R);
        // step round the Maqam Ibrahim case
        vec2 dm = pos - vec2(${MAQAM.x.toFixed(2)}, ${MAQAM.z.toFixed(2)}); float lm = length(dm);
        if (lm < 1.3) pos += dm / max(lm, 0.01) * (1.3 - lm);
        float step = sin(uTime * 3.6 * (0.8 + 0.4 * fract(aP.w * 7.0)) + aP.w * 6.283);
        // face the way of walking (tangent), a little body sway
        vec2 tg = vec2(-sin(ang), -cos(ang));
        float yaw = atan(tg.x, tg.y);
        ` : `
        vec2 pos = aP.xy; float yaw = aP.z; float step = 0.0;
        `}
        transformed.x *= aC1.y; transformed.z *= aC1.y; transformed.y *= aC1.x;
        transformed.x += step * 0.015 * transformed.y;
        float cy = cos(yaw), sy = sin(yaw);
        transformed = vec3(cy * transformed.x + sy * transformed.z, transformed.y + abs(step) * 0.02, -sy * transformed.x + cy * transformed.z);
        if (${far ? 'length(pos - uCam) <= uLodD' : 'length(pos - uCam) > uLodD'}) transformed = vec3(0.0);   // near or far figure
        ${moving ? 'if (length(pos - uCam) < uHide) transformed = vec3(0.0);   // the near bubble (tawaf-near.js) takes over round the visitor' : ''}
        transformed.xz += pos;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC; uniform float uLamp;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vPC;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uLamp * vPC * vec3(0.30, 0.29, 0.27);');
  };
  m.customProgramCacheKey = () => 'mah-pilgrim-' + (moving ? 'm' : 's') + (far ? 'f' : 'n');
  return m;
}

const pack = (hex) => { const c = new Color(hex); return Math.round(c.r * 255) * 65536 + Math.round(c.g * 255) * 256 + Math.round(c.b * 255); };
function pick(r) { let x = r(); for (const L of LOOKS) { x -= L[3]; if (x <= 0) return L; } return LOOKS[0]; }

export function build(M, { count = 12000, still = [] } = {}) {
  const G = new Group(); G.name = 'pilgrims';
  const U = { uTime: { value: 0 }, uLamp: M.U.uLamp, uHide: { value: 0 }, uCam: { value: new Vector2() }, uLodD: { value: 40 } };
  const geo = figure(), geoFar = figureFar(), r = rng(1404);
  const gathers = []; let last = -1e9; const at0 = new Vector2(1e9, 0);
  const mk = (n, moving, gen) => {
    const g = geo.clone(), aP = new Float32Array(n * 4), aC0 = new Float32Array(n * 4), aC1 = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const L = pick(r), skin = SKIN[Math.floor(r() * SKIN.length)];
      const head = L[2] === '#5a4636' ? (r() < 0.5 ? '#2a211c' : skin) : L[2];
      const bare = L[0] === '#f2f0ea' ? skin : L[1];
      aC0.set([pack(L[0]), pack(L[1]), pack(head), pack(bare)], i * 4);
      const woman = L[0] === '#141313' || L[0] === '#f0efea';
      aC1.set([(woman ? 0.95 : 1.02) * (0.94 + r() * 0.12), (woman ? 1.08 : 1) * (0.94 + r() * 0.12), 0, 0], i * 4);
      aP.set(gen(i), i * 4);
    }
    const gf = geoFar.clone(), all = [aP, aC0, aC1], names = ['aP', 'aC0', 'aC1'];
    // the far figures: everyone, always; the near ones: only those round the eye, gathered again now and then (gather)
    names.forEach((k, j) => { gf.setAttribute(k, new InstancedBufferAttribute(all[j], 4)); g.setAttribute(k, new InstancedBufferAttribute(new Float32Array(n * 4), 4)); });
    const im = new InstancedMesh(g, material(U, moving, false), n), imf = new InstancedMesh(gf, material(U, moving, true), n);
    for (const m of [im, imf]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; G.add(m); }
    im.count = 0;
    gathers.push((t) => {
      const cx = U.uCam.value.x, cz = U.uCam.value.y, D2 = (U.uLodD.value + 3) ** 2; let c = 0;
      for (let i = 0; i < n; i++) {
        let x = aP[i * 4], z = aP[i * 4 + 1];
        if (moving) {   // where the shader puts a walker (its lane's angle and hull)
          const R = x, ang = z + aP[i * 4 + 2] * t / (R + 9), dx = Math.cos(ang), dz = -Math.sin(ang), u = (dx / HULL.ax) ** 2, w = (dz / HULL.az) ** 2;
          const r1 = 1 / Math.sqrt(Math.sqrt(u * u + w * w)) + R; x = dx * r1; z = HULL.cz + dz * r1;
        }
        if ((x - cx) ** 2 + (z - cz) ** 2 > D2) continue;
        for (let j = 0; j < 3; j++) { const to = g.attributes[names[j]].array, from = all[j]; for (let k = 0; k < 4; k++) to[c * 4 + k] = from[i * 4 + k]; }
        c++;
      }
      im.count = c;
      for (const k of names) { const at = g.attributes[k]; at.clearUpdateRanges(); at.addUpdateRange(0, c * 4); at.needsUpdate = true; }
    });
    return im;
  };
  // the tawaf: lanes from the Kaaba's plinth out toward the arcades, packed closest in; inner lanes slower
  const maxR = COURT.hx - HULL.ax - 4;
  mk(count, true, () => {
    const R = 0.2 + Math.pow(r(), 1.8) * maxR;
    const v = 0.45 + 0.5 * Math.min(1, R / 18) + (r() - 0.5) * 0.25;
    return [R, r() * Math.PI * 2, v, r()];
  });
  if (still.length) mk(still.length, false, (i) => still[i]);
  return { group: G, U, update(t) {
    U.uTime.value = t;
    if (Math.abs(t - last) > 1 || at0.distanceToSquared(U.uCam.value) > 4) { last = t; at0.copy(U.uCam.value); for (const f of gathers) f(t); }
  } };
}
