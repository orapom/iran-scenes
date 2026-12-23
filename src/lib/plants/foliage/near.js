// The real twigs beside the eye: within some 3.5 m the pictures of twigs give way to the models they were drawn from, leaf by leaf, in the same place and
// the same light. One mesh per variant, filled afresh as the eye moves, from the nearest trees' lists of twigs.
import { DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Sphere, Vector3, Vector4 } from 'three';
import { twig } from './twigs.js';
import { WIND, fragment, vertex } from './shade.js';

const MAX = 620, m = new Matrix4(), p = new Vector3(), a = new Vector3(), z = new Vector3(), x = new Vector3(), im = new Matrix4(), s = new Sphere(), one = new Vector3();
function material(S, looks) {
  const { gloss = 0.05, through = 0.5, sway = 0.05, tint = [1, 1, 1], thru = [1.42, 1.62, 0.74], close = 0 } = looks, mat = new MeshLambertMaterial({ side: DoubleSide, vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, S.U, { uSway: { value: sway }, uGloss: { value: gloss }, uThrough: { value: through }, uClose: { value: close }, uTint: { value: new Vector3(...tint) }, uThruCol: { value: new Vector3(...thru) } });
    sh.vertexShader = vertex(sh.vertexShader, `attribute vec2 aShade; attribute vec4 iTone; uniform float uTime, uWind, uSway; varying vec3 vWp, vN; varying vec4 vLeaf;\n${WIND}`, `vec3 c0 = instanceMatrix[3].xyz; mat3 q3 = mat3(instanceMatrix); wP = (instanceMatrix * vec4(position, 1.0)).xyz + windAt(c0) + (stir(c0, iTone.w) + swing(c0, iTone.w, normalize(q3[1])) * position.y * 1.2) * position.y * length(q3[1]); wN = normalize(q3 * normal); vN = (viewMatrix * vec4(wN, 0.0)).xyz; vWp = wP; vLeaf = vec4(uv, aShade.x * iTone.w, aShade.y); { vec3 dd = cameraPosition - wP; if (dot(dd, dd) < 0.16) gone = true; }`).replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= iTone.rgb;');
    sh.fragmentShader = fragment(sh.fragmentShader, 'varying vec3 vN; varying vec4 vLeaf;', `{ float leaf = step(vLeaf.x, 1.5), ax = abs(vLeaf.x), fw = smoothstep(0.35, 0.05, fwidth(vLeaf.x)); vec3 c = diffuseColor.rgb * vColor.rgb; normalV = normalize(vN); float back = gl_FrontFacing ? 0.0 : 1.0; if (dot(normalV, normalize(vViewPosition)) < 0.0) { normalV = -normalV; back = 1.0; } else back = 0.0;
      float rib = leaf * smoothstep(0.1, 0.03, ax) * fw, sv = leaf * fw * smoothstep(0.72, 1.0, sin((vLeaf.y - ax * 0.35) * 44.0)) * (1.0 - ax); c *= 1.0 + 0.45 * rib + 0.14 * sv - 0.3 * leaf * ax * ax; c = mix(c, vec3(dot(c, vec3(0.4))) * vec3(1.05, 1.22, 0.72) * 1.25, back * 0.45 * step(0.9, vLeaf.w));
      diffuseColor.rgb = c * uTint; gOpen = vLeaf.z; gThin = vLeaf.w * (1.0 - 0.5 * rib); }`);
  };
  mat.customProgramCacheKey = () => 'plants-near-leaf'; return mat;
}
export class Near {
  constructor(S, group, R) { this.S = S; this.group = group; this.R = R; this.at = new Vector3(1e9, 0, 0); this.pools = new Map(); this.mats = new Map(); S.U.uNear.value = new Vector4(0, 0, 0, R); }
  pool(looks, v) {
    const key = looks.name + v; if (this.pools.has(key)) return this.pools.get(key); if (!this.mats.has(looks.name)) this.mats.set(looks.name, material(this.S, looks)); const g = twig(v).geometry.clone(), im = new InstancedMesh(g, this.mats.get(looks.name), MAX); im.tone = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4); im.tone.setUsage(DynamicDrawUsage); g.setAttribute('iTone', im.tone); im.instanceMatrix.setUsage(DynamicDrawUsage); im.frustumCulled = false; im.receiveShadow = true; im.count = 0; im.renderOrder = -9; im.userData.noCollide = true; im.userData.k = 'near'; this.group.add(im); this.pools.set(key, im); return im;
  }
  // trees: [{ t (its place: m, x, y, z, r), list (its twigs), looks }] near the eye
  update(eye, trees, F) {
    this.at.copy(eye); this.S.U.uNear.value.set(eye.x, eye.y, eye.z, this.R); for (const im of this.pools.values()) im.count = 0;
    for (const { t, list, looks } of trees) {
      const sc = one.setFromMatrixColumn(t.m, 1).length(); im.copy(t.m).invert(); const e = new Vector3().copy(eye).applyMatrix4(im), far = (this.R + 0.6) / Math.min(sc, one.setFromMatrixColumn(t.m, 0).length());
      for (const w of list) {
        const q = w.p; if (Math.abs(q.x - e.x) > far || Math.abs(q.y - e.y) > far || Math.abs(q.z - e.z) > far) continue; p.copy(q).applyMatrix4(t.m); const k = Math.trunc(w.k * 127) / 127; if (p.distanceTo(eye) >= this.R + k * 0.6) continue; s.center.copy(p); s.radius = 0.5; if (!F.intersectsSphere(s)) continue;
        const o = this.pool(looks, w.v); if (o.count >= MAX) continue; a.copy(w.a).transformDirection(t.m); z.set(0, 1, 0).addScaledVector(a, -a.y); if (z.lengthSq() < 0.02) z.set(1, 0, 0).addScaledVector(a, -a.x); z.normalize(); x.crossVectors(a, z); const l = w.s * sc; m.makeBasis(x.multiplyScalar(l), a.clone().multiplyScalar(l), z.multiplyScalar(l)).setPosition(p); m.toArray(o.instanceMatrix.array, o.count * 16); o.tone.setXYZW(o.count, w.tint[0] * t.c[0], w.tint[1] * t.c[1], w.tint[2] * t.c[2], w.open); o.count++;
      }
    }
    for (const o of this.pools.values()) if (o.count) for (const b of [o.instanceMatrix, o.tone]) { b.clearUpdateRanges(); b.addUpdateRange(0, o.count * b.itemSize); b.needsUpdate = true; }
  }
}
