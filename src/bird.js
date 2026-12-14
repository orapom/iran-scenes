// One bird, used for the flock in the sky. The body is a few merged
// shapes; each wing is a strip with an inner and an outer segment. Instances carry their own wing angle (aFlap),
// and the vertex shader bends each wing at the shoulder and again at the wrist, so the tips lag and curl like a
// real wingbeat. Local axes: +z is forward, +y is up, the wings span x.
import { BufferGeometry, Float32BufferAttribute, SphereGeometry, ConeGeometry, InstancedBufferAttribute, InstancedMesh, MeshStandardMaterial, DoubleSide } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const SHOULDER = 0.07, WRIST = 0.42, TIP = 0.86;

function wing(side) {
  // Planform: chord at the shoulder, a little narrower at the wrist, then swept back to a pointed tip.
  const span = [0, 0.12, 0.24, 0.35, 0.42, 0.52, 0.62, 0.72, 0.80, 0.86];
  const lead = (x) => (x < WRIST ? 0.06 - x * 0.05 : 0.04 - (x - WRIST) * 0.42);
  const trail = (x) => (x < WRIST ? -0.16 + x * 0.06 : -0.135 - (x - WRIST) * 0.05);
  const chordN = 4, pos = [], uv = [], idx = [];
  for (let i = 0; i < span.length; i++) {
    const s = span[i], x = SHOULDER + s * (TIP - SHOULDER) / 0.86;
    for (let j = 0; j <= chordN; j++) {
      const t = j / chordN, z = lead(x) + (trail(x) - lead(x)) * t;
      const camber = Math.sin(t * Math.PI) * 0.018 * (1 - x / TIP); // the airfoil's gentle arch
      pos.push(side * x, camber, z); uv.push(x / TIP, t);
    }
  }
  const row = chordN + 1;
  for (let i = 0; i < span.length - 1; i++) for (let j = 0; j < chordN; j++) {
    const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
    if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}

export function birdGeometry() {
  const body = new SphereGeometry(1, 14, 10); body.scale(0.055, 0.05, 0.2); body.translate(0, 0, -0.02);
  const head = new SphereGeometry(0.042, 10, 8); head.translate(0, 0.022, 0.19);
  const beak = new ConeGeometry(0.014, 0.06, 6); beak.rotateX(Math.PI / 2); beak.translate(0, 0.018, 0.25);
  const tail = new BufferGeometry(); // a fanned tail, two triangles
  tail.setAttribute('position', new Float32BufferAttribute([0, 0, -0.18, -0.07, 0, -0.33, 0.07, 0, -0.33, 0, 0, -0.18, 0.07, 0, -0.33, -0.07, 0, -0.33], 3));
  tail.setAttribute('uv', new Float32BufferAttribute([0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  tail.computeVertexNormals();
  const parts = [body, head, beak].map((g) => { g.deleteAttribute('normal'); g.computeVertexNormals(); return g.toNonIndexed(); });
  const g = mergeGeometries([...parts, tail, wing(1), wing(-1)]);
  g.computeBoundingSphere(); g.boundingSphere.radius = 1.2;
  return g;
}

// A standard material whose vertices fold the wings by the instance's aFlap angle (radians, positive = up).
export function birdMaterial(color) {
  const m = new MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute float aFlap;
vec2 rot2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
vec3 foldWing(vec3 p, float a, bool isNormal) {
  float ax = abs(p.x), sg = sign(p.x);
  if (ax <= ${SHOULDER.toFixed(3)} && !isNormal) return p;
  float a2 = a * 0.7 + 0.12;                     // the hand lags and curls a little further
  vec2 q;
  if (isNormal) {
    float k = ax > ${WRIST.toFixed(3)} ? a + a2 : a;
    q = rot2(vec2(ax, p.y), ax > ${SHOULDER.toFixed(3)} ? k : 0.0);
    return vec3(sg * q.x, q.y, p.z);
  }
  if (ax <= ${WRIST.toFixed(3)}) q = rot2(vec2(ax - ${SHOULDER.toFixed(3)}, p.y), a);
  else q = rot2(vec2(${(WRIST - SHOULDER).toFixed(3)}, 0.0), a) + rot2(vec2(ax - ${WRIST.toFixed(3)}, p.y), a + a2);
  return vec3(sg * (${SHOULDER.toFixed(3)} + q.x), q.y, p.z);
}`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = foldWing(objectNormal, aFlap, true);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = foldWing(transformed, aFlap, false);');
  };
  return m;
}

export function birdMesh(count, color) {
  const geo = birdGeometry();
  geo.setAttribute('aFlap', new InstancedBufferAttribute(new Float32Array(count), 1));
  const mesh = new InstancedMesh(geo, birdMaterial(color), count);
  mesh.frustumCulled = false;
  return mesh;
}
