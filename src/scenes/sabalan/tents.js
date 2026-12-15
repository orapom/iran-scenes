// The nomad camp: Shahsevan alachigh, round domed tents (~5 m across, ~2.8 m high) of grey-beige felt over a frame of
// bent poles, the felt in big panels with darker seams, tied down with woven bands that run round the wall and over the
// dome, a reed mat (chiq) wrapped round the foot, a rolled felt flap over the smoke hole, a low door with a wooden
// frame turned to the morning side; beside them a canvas ridge tent as the camps have now, blue water drums, a fire's
// ash. At night the doors and the smoke holes glow faintly with the lamps inside, and a soft light spills on the grass.
import { LatheGeometry, Vector2, Mesh, MeshStandardMaterial, MeshBasicMaterial, BoxGeometry, CylinderGeometry, Group, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, AdditiveBlending, Color, BufferGeometry, Float32BufferAttribute } from 'three';
import { addUniforms, hazeFrag, U } from './shade.js';

const DEG = Math.PI / 180;

// the profile: a near-vertical wall up to ~1.1 m, then a dome that flattens toward the crown ring
function domeGeometry(R, H) {
  const pts = [];
  const N = 22;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    let r, y;
    if (t < 0.3) { const u = t / 0.3; r = R * (1.02 - 0.04 * u); y = H * 0.38 * u; }
    else { const u = (t - 0.3) / 0.7, a = u * Math.PI / 2; r = R * 0.98 * Math.cos(a) * (1 - 0.06 * Math.sin(a * 2)); y = H * 0.38 + H * 0.62 * Math.pow(Math.sin(a), 0.85); }
    pts.push(new Vector2(Math.max(r, R * 0.07), y));
  }
  pts.push(new Vector2(0.001, H * 1.0));
  return new LatheGeometry(pts, 48);
}

function feltMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.97, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uGlowK: { value: 0 } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <common>', '#include <common>\nuniform sampler2D uDetail; uniform float uGlowK; varying vec3 vL;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ang = atan(vL.x, vL.z), h = vL.y / 2.8, rad = length(vL.xz);
        vec4 t1 = texture2D(uDetail, vec2(ang * 0.6, h * 0.8)), t2 = texture2D(uDetail, vec2(ang * 3.0, h * 4.0) + 0.3);
        // felt: grey-beige, blotchy, weathered darker and browner low down and round the crown (soot)
        vec3 felt = vec3(0.5, 0.465, 0.4) * (0.8 + 0.35 * t1.a + 0.2 * (t2.r - 0.5));
        felt = mix(felt, felt * vec3(0.72, 0.68, 0.62), smoothstep(0.75, 0.95, h) * 0.8);
        // panels: big felts overlapping, their edges a darker line
        float pa = fract(ang / 6.2832 * 7.0 + (t1.r - 0.5) * 0.05), pb = fract(h * 2.6 + 0.3 + (t1.g - 0.5) * 0.08);
        felt *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.025, pa)) - 0.22 * (1.0 - smoothstep(0.0, 0.035, pb)) * step(0.4, h);
        vec3 c = felt;
        // the reed mat round the foot: fine upright reeds, bound with dark cord in two rows
        float mat = 1.0 - smoothstep(0.27, 0.3, h + (t1.r - 0.5) * 0.02);
        vec3 reed = vec3(0.52, 0.44, 0.3) * (0.75 + 0.35 * step(0.5, fract(ang * 95.0))) * (0.85 + 0.3 * t2.r);
        reed *= 1.0 - 0.6 * (1.0 - smoothstep(0.0, 0.03, abs(h - 0.09))) - 0.6 * (1.0 - smoothstep(0.0, 0.03, abs(h - 0.2)));
        c = mix(c, reed, mat);
        // woven bands round the wall top and over the dome (dark red-brown with a pale pattern)
        float band = 1.0 - smoothstep(0.018, 0.026, abs(h - 0.37));
        float over = (1.0 - smoothstep(0.012, 0.02, abs(fract(ang / 6.2832 * 4.0 + 0.125) - 0.5) * (rad + 0.2) * 0.9)) * step(0.36, h);
        float bp = step(0.5, fract((ang * 40.0) + h * 30.0));
        vec3 bc = mix(vec3(0.3, 0.09, 0.06), vec3(0.62, 0.55, 0.42), bp * 0.5);
        c = mix(c, bc, max(band, over * 0.85));
        // ropes from the band down to the pegs
        float rope = (1.0 - smoothstep(0.0, 0.012, abs(fract(ang / 6.2832 * 12.0) - 0.5) - 0.0)) * step(h, 0.37);
        c = mix(c, vec3(0.18, 0.15, 0.12), rope * 0.4);
        c *= 0.9 + 0.2 * smoothstep(0.0, 0.2, h);
        float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(c, vec3(l) * vec3(0.8, 0.9, 1.15), 0.4 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // lamp light leaking through the gaps between the felts and round the crown
        totalEmissiveRadiance += vec3(1.0, 0.55, 0.2) * uGlowK * (0.005 * (1.0 - smoothstep(0.0, 0.03, pa)) * step(0.3, h) + 0.02 * smoothstep(0.9, 0.99, h));`);
  };
  m.userData.glow = uni.uGlowK;
  return m;
}

function hazed(m) {
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <color_fragment>', `#include <color_fragment>
      { float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.8, 0.9, 1.15), 0.4 * uNight); }`);
  };
  return m;
}

function glowTexture() {
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, 'rgba(255,200,130,1)'); grd.addColorStop(0.25, 'rgba(255,170,90,0.45)'); grd.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

// a canvas ridge tent: khaki, sagging between its poles, guy lines
function ridgeTent() {
  const pos = [], L = 4.2, W = 3.2, H = 2.1, wall = 0.9;
  const P = (x, y, z) => pos.push(x, y, z);
  const quad = (a, b, c, d) => { P(...a); P(...b); P(...c); P(...a); P(...c); P(...d); };
  const sag = (z) => -0.12 * Math.sin(Math.PI * (z / L + 0.5));
  for (let i = 0; i < 6; i++) {
    const z0 = -L / 2 + L * i / 6, z1 = z0 + L / 6;
    for (const s of [-1, 1]) {
      quad([s * W / 2, 0, z0], [s * W / 2, 0, z1], [s * W / 2, wall, z1], [s * W / 2, wall, z0]);
      quad([s * W / 2, wall, z0], [s * W / 2, wall, z1], [0, H + sag(z1), z1], [0, H + sag(z0), z0]);
    }
  }
  for (const e of [-1, 1]) { const z = e * L / 2; quad([-W / 2, 0, z], [W / 2, 0, z], [W / 2, wall, z], [-W / 2, wall, z]); P(-W / 2, wall, z); P(W / 2, wall, z); P(0, H, z); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = hazed(new MeshStandardMaterial({ color: 0xb8ad8e, roughness: 0.9, side: 2 }));
  return new Mesh(g, m);
}

export function camp(L, tex) {
  const group = new Group(), felt = feltMaterial(tex);
  const dark = new MeshBasicMaterial({ color: 0x0b0806 });
  const doorGlow = new MeshBasicMaterial({ color: 0x000000, toneMapped: false });
  const wood = hazed(new MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 }));
  const flapM = hazed(new MeshStandardMaterial({ color: 0x6e6252, roughness: 1 }));
  const drumM = hazed(new MeshStandardMaterial({ color: 0x2e5fa8, roughness: 0.6 }));
  const glowMat = new SpriteMaterial({ map: glowTexture(), color: 0x000000, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
  const glows = [];
  // the tents: [x, z, radius, height, door bearing°] — a small camp a hundred metres out, left of the stream
  const T = [[-30, -76, 2.9, 3.0, 12], [-47, -88, 2.7, 2.85, 25], [-13, -90, 3.0, 3.1, -5], [-62, -74, 2.5, 2.7, 30]];
  for (const [x, z, R, H, door] of T) {
    const y = Math.min(L.land(x, z), L.land(x + R, z), L.land(x - R, z), L.land(x, z + R), L.land(x, z - R)) - 0.05;
    const t = new Group(); t.position.set(x, y, z); t.rotation.y = door * DEG;
    const dome = new Mesh(domeGeometry(R, H), felt); t.add(dome);
    // the door: a dark low opening in a wooden frame, on the side facing us (+z)
    const dw = 0.9, dh = 1.35;
    const opening = new Mesh(new BoxGeometry(dw, dh, 0.1), doorGlow); opening.position.set(0, dh / 2, R * 1.01); t.add(opening);
    for (const sx of [-1, 1]) { const post = new Mesh(new BoxGeometry(0.1, dh + 0.1, 0.16), wood); post.position.set(sx * (dw / 2 + 0.05), dh / 2, R * 1.02); t.add(post); }
    const lintel = new Mesh(new BoxGeometry(dw + 0.3, 0.12, 0.18), wood); lintel.position.set(0, dh + 0.06, R * 1.02); t.add(lintel);
    // the rolled felt over the smoke hole, and a strap holding it
    const flap = new Mesh(new CylinderGeometry(0.2, 0.2, 1.4, 10), flapM); flap.rotation.z = Math.PI / 2; flap.position.set(0, H + 0.12, -0.15); t.add(flap);
    const hole = new Mesh(new CylinderGeometry(0.22, 0.22, 0.05, 12), doorGlow); hole.position.set(0, H - 0.02, 0.35); t.add(hole);
    group.add(t);
    const sp = new Sprite(glowMat); sp.position.set(x + Math.sin(door * DEG) * (R + 1.2), y + 0.5, z + Math.cos(door * DEG) * (R + 1.2)); sp.scale.setScalar(6); group.add(sp); glows.push(sp);
  }
  // a canvas tent beside them, and the water drums
  const rt = ridgeTent(); rt.position.set(4, L.land(4, -80) - 0.05, -80); rt.rotation.y = 70 * DEG; group.add(rt);
  for (const [x, z] of [[-24, -71], [-25.2, -71.6], [-40, -82]]) { const d = new Mesh(new CylinderGeometry(0.3, 0.3, 0.9, 12), drumM); d.position.set(x, L.land(x, z) + 0.43, z); group.add(d); }
  const tmp = new Color();
  return {
    group,
    colors(night) {
      // lamps are lit when it gets dark: a faint warm glow, flickering a little
      felt.userData.glow.value = night;
      doorGlow.color.setRGB(0.05, 0.035, 0.025).lerp(tmp.setRGB(0.5, 0.25, 0.08), night);
      glowMat.color.setRGB(0.5, 0.28, 0.12).multiplyScalar(night * 0.3);
    },
    update(t) { const f = 0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 3.1); for (const g of glows) g.material.opacity = f; },
  };
}
