// Flowers in the meadow: thousands of instanced poppies (a curved stem, four cupped petals, a dark heart), with some
// yellow buttercups and purple cornflowers among them, growing in patches and nodding in the same wind as the grass.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Object3D, Color, MathUtils, Group } from 'three';
import { rng } from '../../tex.js';
import { simplex2, fbm2 } from './noise.js';
import { swayMaterial } from './grass.js';

const DEG = Math.PI / 180;

export function poppyGeometry() {
  const pos = [], nor = [], aT = [], aR = [], idx = [];
  const H = 0.5; // stem height (m); petals sit at the top
  const add = (x, y, z, nx, ny, nz, t, part) => { pos.push(x, y, z); const l = Math.hypot(nx, ny, nz) || 1; nor.push(nx / l, ny / l, nz / l); aT.push(t); aR.push(part); return pos.length / 3 - 1; };
  // stem: two crossed ribbons, a slight curve
  const S = 5, sw = 0.0045;
  for (const [ax, az] of [[1, 0], [0, 1]]) {
    const b = pos.length / 3;
    for (let i = 0; i <= S; i++) { const t = i / S, y = H * t, cx = 0.03 * Math.sin(t * 2.2); add(cx - ax * sw, y, -az * sw, az, 0.3, ax, t, 0); add(cx + ax * sw, y, az * sw, az, 0.3, ax, t, 0); }
    for (let i = 0; i < S; i++) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const top = [0.03 * Math.sin(2.2), H];
  // petals: each a little curved sheet, cupped upward and outward
  const PL = 0.048, PW = 0.078;
  for (let p = 0; p < 4; p++) {
    const ang = p * Math.PI / 2 + (p % 2) * 0.12 + 0.3, ca = Math.cos(ang), sa = Math.sin(ang), b = pos.length / 3;
    const NU = 3, NV = 3;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const v = j / NV, u = i / NU - 0.5;
      const rad = 0.006 + PL * v, tilt = (35 + 30 * v) * DEG;            // the cup opens as it goes out
      const width = PW * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.62) / 0.66, 2))) * u;
      const out = Math.sin(tilt) * rad, up = Math.cos(tilt) * rad * 0.75 + 0.004 * Math.abs(u) * 4;
      const x0 = ca * out - sa * width, z = sa * out + ca * width, x = top[0] + x0, y = top[1] + up + x0 * 0.45 + z * 0.3;   // the cup leans
      add(x, y, z, -ca * 0.6, 0.8, -sa * 0.6, 1 + v * 0.02, 1);
    }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b + j * (NU + 1) + i, c = a + NU + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  // the dark heart: a small pyramid
  { const b = pos.length / 3, y = top[1] + 0.012, s = 0.008;
    add(top[0], y + 0.008, 0, 0, 1, 0, 1, 2);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; add(top[0] + Math.cos(a) * s, y, Math.sin(a) * s, Math.cos(a), 0.5, Math.sin(a), 1, 2); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 3, b + 4, b, b + 4, b + 1); }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setAttribute('aR', new Float32BufferAttribute(aR, 1)); // aR = part: 0 stem, 1 petal, 2 heart
  g.setIndex(idx);
  return g;
}

// a little clump of buttercups: a few thin stalks, each with one small glossy yellow flower turned to the sky
export function buttercupGeometry() {
  const r = rng(77), pos = [], nor = [], aT = [], aR = [], idx = [];
  const add = (x, y, z, t, part) => { pos.push(x, y, z); nor.push(0, 1, 0); aT.push(t); aR.push(part); return pos.length / 3 - 1; };
  for (let f = 0; f < 4; f++) {
    const a = r() * 6.283, d = 0.03 + r() * 0.13, ox = Math.cos(a) * d * 0.4, oz = Math.sin(a) * d * 0.4;
    const hy = 0.1 + r() * 0.2, hx = Math.cos(a) * d * 1.3, hz = Math.sin(a) * d * 1.3, w = 0.0035;
    const s0 = add(ox - w, 0, oz, 0, 0), s1 = add(ox + w, 0, oz, 0, 0), s2 = add(hx, hy, hz, 1, 0); idx.push(s0, s1, s2);
    // the flower: five petals in a shallow cup, some nodding to one side, one still a bud
    const bud = f === 3, rad = (bud ? 0.005 : 0.0095) + r() * 0.004, cup = bud ? 0.012 : 0.003 + r() * 0.005, tx = (r() - 0.5) * 1.5, tz = (r() - 0.5) * 1.5, c = add(hx, hy - 0.003, hz, 1.0, 1), rim = [];
    for (let k = 0; k < 5; k++) { const b = k / 5 * 6.283 + a, px = Math.cos(b) * rad, pz = Math.sin(b) * rad; rim.push(add(hx + px, hy + px * tx + pz * tz + cup, hz + pz, 1.02, 1)); }
    for (let k = 0; k < 5; k++) idx.push(c, rim[(k + 1) % 5], rim[k]);
  }
  // cut leaves in a low rosette
  for (let f = 0; f < 6; f++) {
    const a = f / 6 * 6.283 + r(), l = 0.06 + r() * 0.07, w = 0.012 + r() * 0.012, ca = Math.cos(a), sa = Math.sin(a), y = 0.03 + r() * 0.06;
    const q = add(ca * 0.01, 0.005, sa * 0.01, 0.35, 0), m1 = add(ca * l * 0.6 - sa * w, y, sa * l * 0.6 + ca * w, 0.75, 0), m2 = add(ca * l * 0.6 + sa * w, y, sa * l * 0.6 - ca * w, 0.75, 0), t = add(ca * l, y * 0.8, sa * l, 0.9, 0); idx.push(q, m1, m2, m1, t, m2);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setAttribute('aR', new Float32BufferAttribute(aR, 1));
  g.setIndex(idx);
  return g;
}

// the buttercup carpet: where L.yellow says a drift lies, clumps stand so thick that the turf turns yellow, thinning
// to stragglers at the edges; far clumps are drawn wider so the wash carries on into the ground's own colour
function buttercups(L, m, count = 20000, r0 = 1.8, r1 = 80) {
  const mesh = new InstancedMesh(buttercupGeometry(), m, count), o = new Object3D(), c = new Color(), r = rng(321), info = {};
  const yel = [new Color('#f2d21c'), new Color('#e8c818'), new Color('#f6dc3a'), new Color('#dcc024')];
  let n = 0, tries = 0;
  while (n < count && tries < count * 14) {
    tries++;
    const rr = r0 + (r1 - r0) * Math.pow(r(), 1.5), az = (-58 + 116 * r()) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, w = L.yellow(x, z);
    if (r() > 0.012 + w * w * 0.95) continue;
    const y = L.land(x, z, info, false, true);
    if (info.rd < info.rw * 0.5 + 4.6) continue;
    const far = 1 + rr / 17, s = 0.8 + r() * 0.5;
    o.position.set(x, y - 0.01, z); o.rotation.set(0, r() * 6.283, 0); o.scale.set(s * far, s * (0.75 + r() * 0.6) * Math.sqrt(far), s * far); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, c.copy(yel[Math.floor(r() * 4)]).multiplyScalar(0.55 + r() * 0.4)); n++;
  }
  mesh.count = n; mesh.frustumCulled = false;
  return mesh;
}

export function flowerMaterial() {
  const m = swayMaterial(`
    vec3 stem = vec3(0.09, 0.17, 0.035) * mix(0.5, 1.0, vT);
    vec3 c = vR < 0.5 ? stem : (vR < 1.5 ? vColor.rgb : vec3(0.015, 0.012, 0.02));
    if (vR > 0.5 && vR < 1.5) { float pv = clamp((vT - 1.0) / 0.02, 0.0, 1.0); c *= mix(0.12, 1.0, smoothstep(0.08, 0.4, pv)) * mix(1.0, 1.15, pv); }
    float lum = dot(c, vec3(0.3, 0.55, 0.15));
    c = mix(c, vec3(lum) * vec3(0.9, 0.9, 0.95), 0.62 * uNight);   // the buttercups still read yellow under the moon
    diffuseColor.rgb = c;`);
  const inner = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    inner(sh);
    // petals are thin: let light through them, so they glow
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (vR > 0.5 && vR < 1.5) totalEmissiveRadiance += diffuseColor.rgb * mix(0.32, 0.0, uNight);`);
  };
  return m;
}

export function flowerField(L, { count = 3200, r0 = 2.2, r1 = 90, a0 = -56 * DEG, a1 = 56 * DEG } = {}) {
  const m = flowerMaterial();
  const geo = poppyGeometry();
  const mesh = new InstancedMesh(geo, m, count), o = new Object3D(), c = new Color(), r = rng(123);
  const reds = ['#d8261b', '#c81f16', '#e0331f', '#b8170f'].map((h) => new Color(h));
  const yellow = new Color('#e9c42a'), purple = new Color('#8a5aa8'), white = new Color('#eeeadf');
  // each kind grows in its own drifts (as in the photos: a sweep of poppies here, a yellow wash of buttercups there,
  // purple thyme and vetch on the drier swells, white chamomile in small colonies), with stragglers between
  const nP = simplex2(501), nY = simplex2(502), nV = simplex2(503), nWh = simplex2(504);
  const drift = (n, x, z, f, bias) => MathUtils.clamp((fbm2(n, x * f, z * f, 3) + bias) * 3.0, 0, 1);
  let n = 0, tries = 0;
  while (n < count && tries < count * 40) {
    tries++;
    const rr = r0 + (r1 - r0) * Math.pow(r(), 1.6), az = a0 + (a1 - a0) * r();
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr;
    const wP = drift(nP, x, z, 0.022, 0.1) * (0.5 + 0.5 * L.flowers(x, z)), wY = drift(nY, x, z, 0.03, -0.1), wV = drift(nV, x, z, 0.035, -0.14), wW = drift(nWh, x, z, 0.07, -0.2) * 0.7;
    const top = Math.max(wP, wY, wV, wW);
    if (r() > Math.min(1, 0.02 + top * top * 1.2)) continue;
    const info = {}; const y = L.land(x, z, info, false, true);
    if (info.rd < info.rw * 0.5 + 5.0) continue;
    // mostly the kind whose drift this is; a few of the others mixed in
    const pick = r() < 0.85 ? top : [wP, wY, wV, wW][Math.floor(r() * 4)];
    let s = 0.55 + r() * 0.45; const far = 1 + rr / 45; // far flowers grow wider (to stay visible), not taller
    if (pick === wP) c.copy(reds[Math.floor(r() * reds.length)]);
    else if (pick === wY) { c.copy(yellow); s *= 0.6; }
    else if (pick === wV) { c.copy(purple); s *= 0.7; }
    else { c.copy(white); s *= 0.65; }
    o.position.set(x, y - 0.02, z); o.rotation.set((r() - 0.5) * 0.3, r() * Math.PI * 2, (r() - 0.5) * 0.3);
    const hs = 0.75 + r() * 0.5; o.scale.set(s * 1.15 * far, s * hs * Math.sqrt(far), s * 1.15 * far); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, c.multiplyScalar(0.85 + r() * 0.25)); n++;
  }
  mesh.count = n; mesh.frustumCulled = false;
  const group = new Group(); group.add(mesh, buttercups(L, m));
  return group;
}
