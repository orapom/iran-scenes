// What fish do to the surface and the floor, drawn cheaply: rings spreading where something touches the surface, foam
// and spray where it breaks it (a mullet's leap, a dolphin's blow and re-entry), and soft shadows on the floor of clear
// water. Rings and spray live in fixed pools and move in their shaders: spawning writes one slot, nothing per frame but
// a time uniform. Shadows are one instanced quad per fish.
import { InstancedMesh, InstancedBufferAttribute, PlaneGeometry, ShaderMaterial, BufferGeometry, BufferAttribute, Points, Color, Vector3, Matrix4,
  DynamicDrawUsage, NormalBlending, AdditiveBlending } from 'three';

// ---- rings and foam on the surface
const ringVS = `
attribute vec4 aR; attribute vec4 aS;   // aR (x, z, t0, kind), aS (size, life, strength, seed)
uniform float uTime; uniform float uY;
varying vec2 vP; varying float vAge; varying vec4 vR; varying vec4 vS;
void main() {
  vAge = (uTime - aR.z) / aS.y; vR = aR; vS = aS;
  float R = aS.x;
  vP = position.xy * 2.0 * R;                // metres from the centre
  vec3 w = vec3(aR.x + vP.x, uY + 0.004, aR.y + vP.y);
  if (vAge < 0.0 || vAge > 1.0) w = vec3(0.0, -1e5, 0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const ringFS = `
uniform vec3 uHi; uniform vec3 uLo; uniform vec3 uSpark; uniform float uOn;
varying vec2 vP; varying float vAge; varying vec4 vR; varying vec4 vS;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main() {
  if (vAge < 0.0 || vAge > 1.0) discard;
  float d = length(vP), R = vS.x, a = vAge, st = vS.z;
  vec3 col; float al;
  if (vR.w < 0.5) {                          // rings: a packet of crests and troughs running outward, fading and widening
    float r = R * (0.08 + 0.92 * sqrt(a)), w = R * (0.05 + 0.12 * a);
    float x = (d - r) / w;
    float h = sin(x * 2.6) * exp(-x * x * 0.5) + 0.5 * sin((d - r * 0.62) / w * 2.6) * exp(-pow((d - r * 0.62) / w, 2.0) * 0.5) * (1.0 - a);
    float f = pow(1.0 - a, 1.4) * st * 1.6;
    col = h > 0.0 ? uHi : uLo; al = clamp(abs(h) * f, 0.0, 1.0);
    col += uSpark * f * smoothstep(0.3, 1.0, abs(h));
  } else {                                    // foam: a patchy white disc that thins out
    float n = vnoise(vP / R * 5.0 + vS.w * 13.0) * 0.6 + vnoise(vP / R * 13.0 - vS.w * 7.0) * 0.4;
    float edge = 1.0 - smoothstep(0.35, 1.0, d / (R * (0.6 + 0.4 * a)));
    al = edge * smoothstep(0.35 + a * 0.5, 0.8 + a * 0.3, n) * pow(1.0 - a, 1.2) * st;
    col = mix(uHi, vec3(1.0), 0.6) * 1.05 + uSpark * 1.5;
  }
  if (al < 0.004) discard;
  gl_FragColor = vec4(col, al * uOn);
}`;

// ---- spray: droplets thrown up that fall back; mist (a blow) hangs and drifts
const sprayVS = `
attribute vec3 aO; attribute vec3 aV; attribute vec4 aT;   // origin, velocity, (t0, life, size m, kind 0 drop | 1 mist)
uniform float uTime; uniform float uY; uniform float uScale;
varying float vA; varying float vK;
void main() {
  float t = uTime - aT.x, life = aT.y; vK = aT.w;
  float g = vK > 0.5 ? 1.2 : 9.81, drag = vK > 0.5 ? 1.5 : 0.3;
  float e = (1.0 - exp(-drag * t)) / drag;
  vec3 p = aO + aV * e - vec3(0.0, 0.5 * g * t * t, 0.0);
  vA = (t < 0.0 || t > life || p.y < uY - 0.02) ? 0.0 : (vK > 0.5 ? (1.0 - t / life) * min(1.0, t * 6.0) : 1.0 - pow(t / life, 3.0));
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float sz = aT.z * (vK > 0.5 ? 1.0 + t * 1.5 : 1.0);
  gl_PointSize = vA > 0.0 ? max(1.0, sz * uScale / -mv.z) : 0.0;
}`;
const sprayFS = `
uniform vec3 uHi; uniform vec3 uSpark;
varying float vA; varying float vK;
void main() {
  if (vA <= 0.0) discard;
  vec2 c = gl_PointCoord - 0.5; float r = length(c);
  float a = vK > 0.5 ? (1.0 - smoothstep(0.0, 0.5, r)) * 0.28 : (1.0 - smoothstep(0.3, 0.5, r));
  gl_FragColor = vec4(mix(uHi, vec3(1.0), 0.5) + uSpark, a * vA);
}`;

// ---- floor shadows: a soft fish-shaped blur, sharper and darker the nearer the fish is to the floor
const shadowVS = `
attribute vec2 aSh;   // (opacity, blur)
varying vec2 vUv; varying vec2 vSh;
void main() { vUv = uv - 0.5; vSh = aSh; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;
const shadowFS = `
varying vec2 vUv; varying vec2 vSh;
uniform float uOn;
void main() {
  float y = vUv.y * 2.0;                       // -1 tail .. 1 snout
  float wd = 0.5 * pow(max(0.0, 1.0 - pow(abs(y - 0.15) / 1.15, 2.0)), 0.7) * (y < -0.55 ? 0.6 + 0.4 * smoothstep(-1.0, -0.55, y) : 1.0) + 0.03;
  float d = abs(vUv.x) / wd;
  float b = vSh.y;
  float a = (1.0 - smoothstep(1.0 - b, 1.0 + b, d)) * (1.0 - smoothstep(0.85, 1.0, abs(y)));
  a *= vSh.x * uOn;
  if (a < 0.003) discard;
  gl_FragColor = vec4(0.0, 0.02, 0.03, a);
}`;

export function makeSurface({ y = 0, rings = 96, drops = 768, shadows = 0, floor = null } = {}) {
  const group = [];
  const U = { uTime: { value: 0 }, uY: { value: y }, uHi: { value: new Color('#dfe9ee') }, uLo: { value: new Color('#0b1d24') }, uSpark: { value: new Color(0, 0, 0) }, uOn: { value: 1 }, uScale: { value: 800 } };

  let ringMesh = null, spray = null, aR, aS, aO, aV, aT;
  if (rings > 0) {
  const rg = new PlaneGeometry(1, 1);
  aR = new InstancedBufferAttribute(new Float32Array(rings * 4).fill(-1e4), 4); aS = new InstancedBufferAttribute(new Float32Array(rings * 4).fill(1), 4);
  aR.setUsage(DynamicDrawUsage); aS.setUsage(DynamicDrawUsage);
  rg.setAttribute('aR', aR); rg.setAttribute('aS', aS);
  ringMesh = new InstancedMesh(rg, new ShaderMaterial({ vertexShader: ringVS, fragmentShader: ringFS, uniforms: U, transparent: true, depthWrite: false, blending: NormalBlending }), rings);
  ringMesh.frustumCulled = false; ringMesh.renderOrder = 10;   // after the scene's water surface (keep that below 10) ringMesh.name = 'fish:rings'; group.push(ringMesh);
  }
  let ri = 0;

  if (drops > 0) {
  const sg = new BufferGeometry();
  aO = new BufferAttribute(new Float32Array(drops * 3), 3); aV = new BufferAttribute(new Float32Array(drops * 3), 3); aT = new BufferAttribute(new Float32Array(drops * 4).fill(-1e4), 4);
  for (const a of [aO, aV, aT]) a.setUsage(DynamicDrawUsage);
  sg.setAttribute('position', aO); sg.setAttribute('aO', aO); sg.setAttribute('aV', aV); sg.setAttribute('aT', aT);
  spray = new Points(sg, new ShaderMaterial({ vertexShader: sprayVS, fragmentShader: sprayFS, uniforms: U, transparent: true, depthWrite: false }));
  spray.frustumCulled = false; spray.renderOrder = 11; spray.name = 'fish:spray'; group.push(spray);
  }
  let di = 0;

  let shadowMesh = null, aSh = null;
  if (shadows > 0) {
    const g = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    // uv.y runs from the tail (0) to the snout (1) after the rotation: the plane's +y became -z, so flip
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    aSh = new InstancedBufferAttribute(new Float32Array(shadows * 2), 2); aSh.setUsage(DynamicDrawUsage); g.setAttribute('aSh', aSh);
    shadowMesh = new InstancedMesh(g, new ShaderMaterial({ vertexShader: shadowVS, fragmentShader: shadowFS, uniforms: { uOn: { value: 1 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), shadows);
    shadowMesh.frustumCulled = false; shadowMesh.renderOrder = 1; shadowMesh.instanceMatrix.setUsage(DynamicDrawUsage); shadowMesh.count = 0; shadowMesh.name = 'fish:shadows'; group.push(shadowMesh);
  }

  const S = {
    group, U, shadowMesh,
    ring(x, z, size = 0.6, life = 3, strength = 0.6, kind = 0) {
      if (!ringMesh) return;
      const i = ri++ % rings, t = U.uTime.value;
      aR.setXYZW(i, x, z, t, kind); aS.setXYZW(i, size, life, strength, Math.random());
      aR.needsUpdate = true; aS.needsUpdate = true;
    },
    foam(x, z, size = 0.5, life = 2.5, strength = 0.8) { S.ring(x, z, size, life, strength, 1); },
    // n droplets from (x, y, z), thrown up at up to `speed` m/s, spread `spread`, along `dir` (a Vector3 or null)
    splash(x, z, { n = 24, speed = 2.5, spread = 0.6, size = 0.02, life = 1.2, dir = null, mist = false, yy = y } = {}) {
      if (!spray) return;
      const t = U.uTime.value;
      for (let k = 0; k < n; k++) {
        const i = di++ % drops, a = Math.random() * Math.PI * 2, s = speed * (0.35 + 0.65 * Math.random());
        const up = mist ? 0.8 + Math.random() * 0.4 : 0.55 + Math.random() * 0.45, hz = Math.sqrt(1 - up * up) * (mist ? 0.5 : 1);
        let vx = Math.cos(a) * hz * spread * s, vz = Math.sin(a) * hz * spread * s, vy = up * s;
        if (dir) { vx += dir.x * s * 0.4; vz += dir.z * s * 0.4; }
        aO.setXYZ(i, x + (Math.random() - 0.5) * 0.1, yy + 0.02, z + (Math.random() - 0.5) * 0.1); aV.setXYZ(i, vx, vy, vz);
        aT.setXYZW(i, t + Math.random() * (mist ? 0.25 : 0.06), life * (0.6 + 0.4 * Math.random()), size * (0.6 + 0.8 * Math.random()), mist ? 1 : 0);
      }
      aO.needsUpdate = aV.needsUpdate = aT.needsUpdate = true;
    },
    time(t) { U.uTime.value = t; },
    // shadows: call begin, then put(i, x, y, z, yaw, length, width, opacity, blur), then end(n)
    m4: new Matrix4(),
    // shadows from several groups share one mesh: every group calls beginShadows(itself) before drawing; the first
    // group to have done so starts the list again (a new frame)
    shN: 0, shOwner: null,
    beginShadows(owner) { if (S.shOwner == null || S.shOwner === owner) { S.shOwner = owner; S.shN = 0; } },
    addShadow(x, y, z, yaw, len, wid, op, blur) {
      if (!shadowMesh || S.shN >= shadows) return;
      S.putShadow(S.shN++, x, y, z, yaw, len, wid, op, blur);
    },
    putShadow(i, x, y, z, yaw, len, wid, op, blur) {
      const c = Math.cos(yaw), s = Math.sin(yaw), M = shadowMesh.instanceMatrix.array, o = i * 16;
      // x axis: across (scaled by width), z axis: along the heading (scaled by length); uv.y = 1 at the snout (+z)
      M[o] = c * wid; M[o + 1] = 0; M[o + 2] = -s * wid; M[o + 3] = 0;
      M[o + 4] = 0; M[o + 5] = 1; M[o + 6] = 0; M[o + 7] = 0;
      M[o + 8] = s * len; M[o + 9] = 0; M[o + 10] = c * len; M[o + 11] = 0;
      M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1;
      aSh.array[i * 2] = op; aSh.array[i * 2 + 1] = blur;
    },
    endShadows(n = S.shN) { if (!shadowMesh) return; shadowMesh.count = n; shadowMesh.visible = n > 0; shadowMesh.instanceMatrix.needsUpdate = true; aSh.needsUpdate = true; },
    setScale(px) { U.uScale.value = px; },
    dispose() { for (const m of group) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); } },
  };
  return S;
}
export { AdditiveBlending, Vector3 };
