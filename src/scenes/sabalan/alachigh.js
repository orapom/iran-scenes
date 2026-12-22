// The alachigh, the Shahsevan's round felt tent: a wide, low dome (a little under half as high as it is wide) of
// bent willow poles, covered with buff felt in long gores sewn edge to edge, the felt's lower edge hanging uneven over a
// skirt of upright reeds; a separate cap of felt laid over the crown, tied down with ropes that cross the dome; the door
// a slit in the felt with a lacing beside it and a rolled reed mat for a door leaf. The open one can be entered: the
// poles rising to the wooden crown ring, kilims on the floor, the bedding sacks along the back, the stove and its pipe,
// a tea tray and a lantern.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, MeshBasicMaterial, Group, CatmullRomCurve3, Vector3, TubeGeometry, CylinderGeometry, SphereGeometry, BoxGeometry, TorusGeometry, CircleGeometry, Color, CanvasTexture, SRGBColorSpace, DoubleSide } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { addUniforms, hazeFrag, U } from './shade.js';
import { detailTextures } from './textures.js';

export const meta = {
  id: 'sabalan/alachigh', name: { fa: 'آلاچیق شاهسون', en: 'Shahsevan felt tent (alachigh)' }, kind: 'building', place: 'sabalan', made: 'code',
  size: { w: 7.2, d: 7.2, h: 2.9 }, sources: ['refs flickr_068 (outline, gores, reed skirt, ropes, door)', 'refs itto_146 (cap and door roll)', 'refs aftabnews_038 (camp)'],
  budget: { tris: 30000 },
};

const DEG = Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t;
// the outline measured on the photo: radius and height over the floor radius
const PROFILE = [[1, 0], [0.985, 0.07], [0.94, 0.17], [0.86, 0.3], [0.76, 0.42], [0.64, 0.52], [0.52, 0.595], [0.4, 0.645], [0.28, 0.675], [0.17, 0.695], [0.03, 0.71]];
const outline = (v) => { const f = v * (PROFILE.length - 1), i = Math.min(PROFILE.length - 2, Math.floor(f)), t = f - i; return [lerp(PROFILE[i][0], PROFILE[i + 1][0], t), lerp(PROFILE[i][1], PROFILE[i + 1][1], t)]; };
const heightAt = (r) => { for (let i = 1; i < PROFILE.length; i++) if (r >= PROFILE[i][0]) { const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i]; return lerp(y0, y1, (r0 - r) / (r0 - r1)); } return 0.71; };

// a strip over the angle a and v: f(a, v) gives [x, y, z]; skip(a, v) leaves cells out (the door)
function sheet(na, nv, f, skip) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= na; i++) { const a = -Math.PI + i / na * Math.PI * 2, p = f(a, j / nv); pos.push(...p); uv.push(a, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < na; i++) {
    if (skip && skip(-Math.PI + (i + 0.5) / na * Math.PI * 2, (j + 0.5) / nv)) continue;
    const k = j * (na + 1) + i; idx.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const NIGHTFALL = '{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.8, 0.9, 1.15), 0.4 * uNight * (1.0 - uIn)); }';
// one material for everything of the tent: `inside` things get no sun, a little daylight from the crown and door, and
// by night the lantern's light falling off with distance
function tentMaterial(tex, { inside = false, color = 0xffffff, map = null, frag = '', rough = 0.95, vertexColors = false } = {}) {
  const m = new MeshStandardMaterial({ color, map, roughness: rough, metalness: 0, side: DoubleSide, vertexColors });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); sh.uniforms.uDetail = { value: tex.detail };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aL; varying vec3 vL; varying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = aL; vS = uv;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <common>', '#include <common>\nuniform sampler2D uDetail; varying vec3 vL; varying vec2 vS; float uIn; float leak;')
      .replace('#include <color_fragment>', `#include <color_fragment>\nuIn = ${inside ? '1.0' : 'gl_FrontFacing ? 0.0 : 1.0'}; leak = 0.0;\n${frag}\n${NIGHTFALL}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float k = mix(1.0, 0.04, uIn); reflectedLight.directDiffuse *= k; reflectedLight.directSpecular *= k; reflectedLight.indirectDiffuse *= mix(1.0, mix(1.5, 0.15, uNight), uIn); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 q = vL - vec3(0.0, 1.55, 0.0); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.56, 0.22) * uIn * uNight * 1.9 / (1.0 + dot(q, q) * 0.45);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.9, 0.74) * uIn * (1.0 - uNight) * (0.16 + 0.5 / (1.0 + dot(q, q) * 0.5));   // day coming in by the door and through the felt
          totalEmissiveRadiance += vec3(1.0, 0.5, 0.16) * leak * uNight; }`);
  };
  m.customProgramCacheKey = () => 'alachigh' + inside + frag.length + !!map + vertexColors;
  return m;
}

const FELT = /* glsl */`
  float ang = vS.x, hh = vL.y;
  vec4 t1 = texture2D(uDetail, vec2(ang * 0.5, hh * 0.35)), t2 = texture2D(uDetail, vL.xz * 0.9 + vL.y * 0.7), t3 = texture2D(uDetail, vec2(ang * 6.0, hh * 4.0));
  float gore = ang / 6.2832 * 26.0 + (t1.a - 0.5) * 0.1, gf = abs(fract(gore) - 0.5), gi = floor(gore);
  float gr = fract(sin(gi * 91.7) * 437.5);
  // coarse buff felt: every gore a slightly different piece, blotched, paler where the sun has bleached the top
  vec3 c = mix(vec3(0.42, 0.315, 0.2), vec3(0.56, 0.45, 0.31), 0.25 + 0.5 * gr) * (0.72 + 0.34 * t1.a + 0.3 * (t2.r - 0.5) + 0.25 * (t3.r - 0.5));
  c = mix(c, c * vec3(1.18, 1.17, 1.15), smoothstep(0.6, 1.8, hh) * 0.6);
  c *= 1.0 - 0.45 * smoothstep(0.462, 0.492, gf);                       // the sewn seams
  c *= 1.0 - 0.3 * smoothstep(0.62, 0.8, t2.a) * (1.0 - smoothstep(0.3, 1.1, hh)); // damp and mud low down
  c *= mix(1.0, 0.5, uIn);
  leak = (0.03 * smoothstep(0.47, 0.5, gf) + 0.03 * (0.5 + t1.a) * (1.0 - smoothstep(0.3, 2.3, hh))) * (1.0 - uIn);   // the lamp inside, faint through the felt
  diffuseColor.rgb = c;`;
const REED = /* glsl */`
  float n = vS.x * 95.0, fine = clamp(1.6 - 2.4 * fwidth(vS.x * 95.0), 0.0, 1.0); vec4 t = texture2D(uDetail, vec2(mix(0.4, floor(n) * 0.137, fine), vL.y * 0.4));
  vec3 c = mix(vec3(0.5, 0.36, 0.15), vec3(0.72, 0.58, 0.32), t.r) * (0.7 + 0.45 * mix(0.65, smoothstep(0.0, 0.35, abs(fract(n) - 0.5) * -1.0 + 0.5), fine));
  float cd = min(abs(vL.y - 0.1), abs(vL.y - 0.24)); c *= 1.0 - 0.6 * (1.0 - smoothstep(0.006, 0.014, cd)); // the binding cords
  c *= mix(0.6, 1.0, smoothstep(0.0, 0.1, vL.y)) * mix(1.0, 0.6, uIn); leak = 0.02 + 0.11 * mix(0.08, smoothstep(0.42, 0.5, abs(fract(n) - 0.5)), fine); leak *= 1.0 - uIn;
  diffuseColor.rgb = c;`;

// a flat-woven kilim: stripes with small stepped figures (a drawn pattern, no writing)
function kilim(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d'), r = rng(seed);
  const cols = ['#6e2e28', '#2e374c', '#96583c', '#cbbb98', '#3e5146', '#7a3a30', '#ac8850'];
  let y = 0; while (y < 384) {
    const h = [6, 10, 26, 34][Math.floor(r() * 4)], a = cols[Math.floor(r() * 7)], b = cols[Math.floor(r() * 7)];
    g.fillStyle = a; g.fillRect(0, y, 256, h);
    if (h > 20) for (let x = 0; x < 256; x += 32) for (let k = 0; k < 4; k++) { g.fillStyle = b; g.fillRect(x + 4 + k * 3, y + h / 2 - 12 + k * 3, 24 - k * 6, 24 - k * 6); if (k === 2) { g.fillStyle = cols[3]; g.fillRect(x + 13, y + h / 2 - 3, 6, 6); } }
    y += h;
  }
  g.globalAlpha = 0.12; for (let i = 0; i < 384; i += 2) { g.fillStyle = i % 4 ? '#000' : '#fff'; g.fillRect(0, i, 256, 1); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

const tube = (pts, r, seg = 10, rad = 5) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), seg, r, rad);
const tint = (g, hex) => { const c = new Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; };

export function alachigh(tex, mats, { R = 3.1, seed = 1, open = false } = {}) {
  const g = new Group(), r = rng(seed * 77 + 5), ph = r() * 9;
  const doorHalf = open ? 0.5 / R : 0.2 / R, doorTop = open ? 1.95 : 1.25;
  const sag = (a, v) => 1 - 0.018 * Math.pow(Math.abs(Math.sin(a * 13)), 2) * Math.sin(v * Math.PI) + 0.012 * Math.sin(a * 3 + ph) * Math.sin(v * 3.1); // the felt sinks a little between the poles
  const at = (a, v, k = 1) => { const [pr, py] = outline(v), s = sag(a, v) * k; return [Math.sin(a) * pr * R * s, py * R * s, Math.cos(a) * pr * R * s]; };
  // the felt: from its uneven hem up to the crown, left open at the door
  const v0 = 0.12, hem = (a) => v0 + 0.022 * Math.sin(a * 5 + ph) + 0.014 * Math.sin(a * 17 + ph * 2) + 0.012 * Math.sin(a * 26);
  const felt = new Mesh(sheet(open ? 208 : 156, 22, (a, v) => at(a, lerp(hem(a), 1, v)), (a, v) => { const y = outline(lerp(v0, 1, v))[1] * R; return Math.abs(a) < doorHalf * (open ? 1 + y * 0.12 : 1.25 - y * 0.75) && y < doorTop; }), mats.felt); g.add(felt);
  g.add(new Mesh(sheet(open ? 160 : 96, 2, (a, v) => at(a, v * 0.2, 0.985), (a) => Math.abs(a) < doorHalf), mats.reed));
  // the cap: a loose round felt over the crown with an uneven edge, rising to the tied tip
  const capR = 0.5; const cap = sheet(72, 8, (a, v) => { const rr = lerp(capR + 0.035 * Math.sin(a * 4 + ph) + 0.03 * Math.abs(Math.sin(a * 2.5)), 0.012, v), y = heightAt(rr) + 0.02 + 0.1 * Math.pow(Math.max(0, 1 - rr / 0.2), 1.6) + (v < 0.01 ? -0.012 : 0); return [Math.sin(a) * rr * R, y * R, Math.cos(a) * rr * R]; });
  g.add(new Mesh(cap, mats.felt));
  const bits = [], tip = heightAt(0.01) * R + 0.12 * R;
  bits.push(tint(new SphereGeometry(0.075, 8, 6).translate(0, tip + 0.03, 0), '#6e1218'));
  // ropes over the dome, knotted to pegs
  for (let k = 0; k < 5; k++) {
    const a0 = 0.7 + k * 1.22 + (r() - 0.5) * 0.4, da = (r() - 0.5) * 0.9, pts = [];
    for (let i = 0; i <= 8; i++) { const v = lerp(0.82, 0.1, i / 8); pts.push(at(a0 + da * i / 8, v, 1.008)); }
    pts.push([Math.sin(a0 + da) * R * 1.1, 0.02, Math.cos(a0 + da) * R * 1.1]);
    bits.push(tint(tube(pts, 0.013, 20, 4), ['#d8d2c4', '#4a1c1a', '#2f4a86', '#3a2c22'][k % 4]));
    bits.push(tint(new CylinderGeometry(0.02, 0.025, 0.3, 5).translate(Math.sin(a0 + da) * R * 1.1, 0.08, Math.cos(a0 + da) * R * 1.1), '#4a3a2a'));
  }
  // the lacing beside the door and the door's own flap: tied back on the open tent, hanging on the others
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 14; i++) pts.push(at(s * (doorHalf + 0.05 + (i % 2) * 0.05), lerp(0.16, 0.5, i / 14), 1.012)); bits.push(tint(tube(pts, 0.007, 44, 3), '#2a2018')); }
  const roll = (x, h, rad) => new CylinderGeometry(rad, rad * 1.06, h, 12).translate(x, h / 2 + 0.02, R * 0.985);
  if (open) {
    bits.push(tint(roll(-0.68, 1.15, 0.1), '#b89a5e'));                 // the reed door, rolled and stood aside
    bits.push(tint(tube([[-0.5, 1.9, R * 0.66], [-0.66, 1.55, R * 0.83], [-0.62, 1.1, R * 0.95], [-0.66, 0.5, R * 1.0]], 0.09, 10, 8), '#8f744c')); // the flap, gathered and tied
  } else {
    const flap = sheet(8, 10, (a, v) => { const w = a / Math.PI * (0.34 + 0.16 * v), y = v * 1.3; const [pr] = outline(0); void pr; const rr = R * (1.02 - Math.pow(y / R, 2) * 1.05); return [w, y + 0.01, rr + 0.03 + 0.03 * Math.sin(a * 2 + ph)]; });
    const reed = r() < 0.5, u = flap.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * (reed ? 0.15 : 0.035));   // the weave at the size of the leaf, not of the whole dome
    g.add(new Mesh(flap, reed ? mats.reed : mats.felt));
  }
  if (open) interior(g, R, at, bits, mats, r);
  const b = mergeGeometries(bits.map((x) => { x = x.index ? x.toNonIndexed() : x; if (!x.attributes.uv) x.setAttribute('uv', new Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2)); return x; }));
  g.add(new Mesh(b, mats.paint));
  g.traverse((o) => { o.userData.noCollide = true; if (o.isMesh) o.geometry.setAttribute('aL', o.geometry.attributes.position); });                 // the scene gives the walls as posts, so the doorway stays open
  return g;
}

function interior(g, R, at, out, mats, r) {
  const B = [];
  // sacks and quilts are stuffed: swell a box between its edges
  const soft = (w, h, d, k) => { const b = new BoxGeometry(w, h, d, 8, 4, 6), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, y = p.getY(i) / h * 2, z = p.getZ(i) / d * 2, f = 1 - k * (x * x * y * y + y * y * z * z + x * x * z * z) / 2.2; p.setXYZ(i, p.getX(i) * f, p.getY(i) * (f + k * 0.35 * (1 - x * x) * (1 - z * z)), p.getZ(i) * f); } b.computeVertexNormals(); return b; };
  // the bent poles: from the ground up to the crown ring
  const N = 26;
  for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * R < 0.62) continue; const p = []; for (let i = 0; i <= 7; i++) p.push(at(a, lerp(0, 0.9, i / 7), 0.965)); B.push(tint(tube(p, 0.024, 12, 5), k % 3 ? '#6b4a30' : '#5a3c26')); }
  const top = heightAt(0.17) * R * 0.955;
  B.push(tint(new TorusGeometry(0.17 * R, 0.05, 6, 28).rotateX(Math.PI / 2).translate(0, top, 0), '#4a2f1e'));
  for (let k = 0; k < 4; k++) B.push(tint(new CylinderGeometry(0.018, 0.018, 0.34 * R, 5).rotateZ(Math.PI / 2).rotateY(k * Math.PI / 4).translate(0, top + 0.04, 0), '#4a2f1e'));
  // a woven band runs round the poles
  B.push(tint(new TorusGeometry(R * 0.835, 0.035, 4, 60, Math.PI * 1.86).scale(1, 1, 1.6).rotateX(Math.PI / 2).rotateY(-1.79).translate(0, 0.27 * R, 0), '#6a332b'));
  // bedding in woven sacks (mafrash) along the back, quilts folded on them
  const cols = ['#6a3a32', '#3c465a', '#8a5f45', '#50604c', '#6e4650'];
  for (let k = 0; k < 5; k++) { const a = Math.PI + (k - 2) * 0.32, rr = R * 0.76, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
    B.push(tint(soft(0.92, 0.5, 0.5, 0.3).rotateY(a).translate(x, 0.25, z), cols[k]));
    for (let q = 0; q < 3; q++) B.push(tint(soft(0.82 - q * 0.05, 0.14, 0.46, 0.34).rotateY(a + (r() - 0.5) * 0.08).translate(x, 0.54 + q * 0.115, z), ['#c4b7a2', '#a06068', '#6f8296', '#c0ad7c', '#8a7484'][(k + q * 2) % 5])); }
  // the iron stove by the pole ring with its pipe going out through the crown, kettle on top
  B.push(tint(new CylinderGeometry(0.2, 0.22, 0.42, 14).translate(0.75, 0.28, -0.2), '#2a2624'), tint(new CylinderGeometry(0.045, 0.045, top - 0.4, 8).translate(0.75, 0.42 + (top - 0.4) / 2, -0.28), '#4c4744'),
    tint(new SphereGeometry(0.11, 12, 8).scale(1, 0.85, 1).translate(0.72, 0.58, -0.14), '#8a8f94'), tint(new CylinderGeometry(0.012, 0.022, 0.14, 6).rotateZ(-0.9).translate(0.86, 0.6, -0.1), '#8a8f94'));
  // a tea tray with small glasses, a churn skin on its stand, cushions along the wall
  B.push(tint(new CylinderGeometry(0.26, 0.24, 0.025, 24).translate(-0.35, 0.05, 0.15), '#b8b2a4'));
  for (let k = 0; k < 4; k++) B.push(tint(new CylinderGeometry(0.028, 0.022, 0.075, 8).translate(-0.35 + Math.cos(k * 1.57) * 0.13, 0.1, 0.15 + Math.sin(k * 1.57) * 0.13), '#a8501c'));
  B.push(tint(new SphereGeometry(0.085, 12, 8).translate(-0.35, 0.14, 0.15), '#e8e4da'));
  for (let k = 0; k < 6; k++) { const a = (k < 3 ? 1.15 + k * 0.42 : -1.15 - (k - 3) * 0.42), rr = R * 0.76; B.push(tint(new SphereGeometry(1, 10, 6).scale(0.34, 0.2, 0.13).rotateX(-0.25).rotateY(a).translate(Math.sin(a) * rr, 0.24, Math.cos(a) * rr), cols[k % 5])); }
  g.add(new Mesh(mergeGeometries(B.map((x) => x.index ? x.toNonIndexed() : x)), mats.inPaint));
  // the floor: felt over the ground, two kilims
  const fl = new Mesh(new CircleGeometry(R * 0.955, 48).rotateX(-Math.PI / 2).translate(0, 0.015, 0), mats.floor); g.add(fl);
  const flat = (w, d, x, z, t, m, y) => { const q = new BoxGeometry(w, 0.012, d).rotateY(t).translate(x, y, z); g.add(new Mesh(q, m)); };
  flat(1.7, 2.7, -0.95, -0.35, 0.06, mats.kilimA, 0.026); flat(1.5, 2.5, 1.0, -0.45, -0.05, mats.kilimB, 0.03);
  // the lantern under the crown
  const lamp = new Mesh(new SphereGeometry(0.07, 12, 8).scale(1, 1.3, 1).translate(0, 1.75, 0), mats.lamp); g.add(lamp);
  out.push(tint(new CylinderGeometry(0.004, 0.004, top - 1.8, 4).translate(0, (top + 1.84) / 2, 0), '#222222'), tint(new CylinderGeometry(0.05, 0.075, 0.05, 10).translate(0, 1.86, 0), '#3a3a3a'), tint(new CylinderGeometry(0.07, 0.07, 0.05, 10).translate(0, 1.65, 0), '#3a3a3a'));
}

export function tentMaterials(tex) {
  const mats = {
    felt: tentMaterial(tex, { frag: FELT }), reed: tentMaterial(tex, { frag: REED }), paint: tentMaterial(tex, { vertexColors: true, frag: 'uIn = 0.0;' }),
    inPaint: tentMaterial(tex, { inside: true, vertexColors: true, frag: 'diffuseColor.rgb *= 0.75 + 0.5 * texture2D(uDetail, vL.xz * 1.3 + vL.y).r;' }),
    floor: tentMaterial(tex, { inside: true, color: 0x6d5a44, frag: 'diffuseColor.rgb *= 0.6 + 0.7 * texture2D(uDetail, vL.xz * 0.6).r;' }),
    kilimA: tentMaterial(tex, { inside: true, map: kilim(3) }), kilimB: tentMaterial(tex, { inside: true, map: kilim(9) }),
    lamp: new MeshBasicMaterial({ color: 0x000000, toneMapped: false }),
  };
  mats.colors = (night) => mats.lamp.color.setRGB(0.75, 0.72, 0.65).lerp(new Color(1.6, 1.05, 0.5), night);
  return mats;
}

export function build(ctx) {
  const tex = detailTextures(), mats = tentMaterials(tex), g = alachigh(tex, mats, { R: 3.6, seed: 1, open: true });
  g.userData.applyColors = (col, night) => { U.uNight.value = night; U.uHazeK.value = 0; mats.colors(night); };
  return g;
}
