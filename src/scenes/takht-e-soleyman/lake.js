// The spring lake: ~60 m deep, warm and mineral, dark cobalt-blue in the middle and turquoise to teal over the pale
// travertine ledges at its edge. Mostly still, a light ruffle from the breeze, so the ruins, the scaffold and the hills
// stand on their reflections (a real planar mirror, after the Golestan pool); by night the moon, the stars and the
// warm lamps of the ruins glow in it. Plus the outflow channel: a thin fast run of clear water between green banks.
import { Color, Vector2, Vector3, Shape, ShapeGeometry, Mesh, BufferGeometry, Float32BufferAttribute, ShaderMaterial } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { lakeOutline, lakeD, groundY, CHANNEL, CHANNEL_N } from './geo.js';
import { shared } from './context.js';

export const meta = { id: 'takht-e-soleyman/lake', name: { fa: 'دریاچهٔ چشمه', en: 'Spring lake' }, kind: 'water', place: 'takht-e-soleyman', made: 'code',
  size: { w: 92, d: 109, h: 0 }, sources: ['places/takht-e-soleyman/NOTES.md#lake'], budget: { tris: 1000 } };

const shader = {
  name: 'TakhtLake',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 },
    uHaze: { value: new Color() }, uHazeK: { value: 0.0001 }, uSunDir: { value: new Vector3(0, 1, 0) }, uSunCol: { value: new Color() },
    uShelf: { value: new Color() }, uDeep: { value: new Color() }, uSky: { value: new Color() },
    uMoonDir: { value: new Vector3(0, 1, 0) }, uMoonCol: { value: new Color() },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; varying vec2 vL;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vL = position.xy; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tNoise; uniform float uTime, uNight, uHazeK; uniform vec3 uHaze, uSunDir, uSunCol, uShelf, uDeep, uSky, uMoonDir, uMoonCol;
    varying vec4 vUv; varying vec3 vW; varying vec2 vL;
    uniform sampler2D tEdge;
    float hash12s(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
      vec2 p = vW.xz;
      // breeze: two ruffle layers drifting, cat's-paws of rougher water in patches
      vec4 a = texture2D(tNoise, p * vec2(0.05, 0.035) + vec2(uTime * 0.006, uTime * 0.009));
      vec4 b = texture2D(tNoise, p * 0.23 - vec2(uTime * 0.02, -uTime * 0.013));
      vec4 c = texture2D(tNoise, p * 0.9 + vec2(uTime * 0.05, uTime * 0.03));
      float paw = smoothstep(0.45, 0.75, texture2D(tNoise, p * 0.012 + vec2(uTime * 0.003, 0.0)).a);
      vec2 slope = (a.ba - 0.5) * 0.5 + (b.gb - 0.5) * (0.35 + 0.5 * paw) + (c.rg - 0.5) * 0.25 * (1.0 - smoothstep(10.0, 40.0, dist));
      slope *= mix(1.0, 0.5, smoothstep(20.0, 130.0, dist));
      vec3 n = normalize(vec3(slope.x * 0.3, 1.0, slope.y * 0.3));
      vec4 uv = vUv; uv.xy += slope * vec2(0.022, 0.055) * uv.w * mix(1.0, 0.6, smoothstep(20.0, 100.0, dist));
      vec4 uw = vec4(0.0, (0.004 + 0.02 * abs(slope.y)) * uv.w, 0.0, 0.0);      // small ripples draw a reflection out up and down
      vec3 refl = texture2DProj(tDiffuse, uv).rgb * 0.4 + (texture2DProj(tDiffuse, uv + uw).rgb + texture2DProj(tDiffuse, uv - uw).rgb) * 0.3;
      float cosv = max(0.02, dot(n, v));
      float fres = 0.025 + 0.975 * pow(1.0 - cosv, 4.0);
      // the water's own colour: teal over the shelf at the edge, deep cobalt over the shaft
      float edge = 1.0 - smoothstep(0.0, 0.35, texture2D(tEdge, vL).r);
      float edge2 = 1.0 - smoothstep(0.0, 0.08, texture2D(tEdge, vL).r);
      vec3 body = mix(uDeep, uShelf, edge * 0.85);
      body = mix(body, uShelf * 1.25 + vec3(0.02, 0.03, 0.02), edge2 * 0.6);
      body *= 0.9 + 0.2 * a.r;
      refl *= vec3(0.64, 0.78, 0.82);
      vec3 col = mix(body, refl, clamp(fres * 0.72 + 0.03, 0.0, 0.66));
      vec3 r = reflect(-v, n);
      float sg = pow(max(0.0, dot(r, uSunDir)), 600.0) * 2.0 + pow(max(0.0, dot(r, uSunDir)), 60.0) * 0.12;
      col += min(sg, 1.6) * uSunCol;
      // by night: the moon's glitter path, broken by the ripples into sparks, over a faint sheen
      if (uNight > 0.01) {
        vec2 sl2 = (b.gb - 0.5) * 1.4 + (c.rg - 0.5) * 0.9 + (a.ba - 0.5) * 0.6;
        vec3 n2 = normalize(vec3(sl2.x * 0.35, 1.0, sl2.y * 0.35));
        vec3 r2 = reflect(-v, n2);
        float mg = max(0.0, dot(r2, uMoonDir));
        float spark = pow(mg, 700.0) * 5.0 + pow(mg, 110.0) * 0.4;
        float sheen = pow(max(0.0, dot(r, uMoonDir)), 40.0) * 0.06;
        col += (spark + sheen) * uMoonCol * uNight;
        // the stars: a few tiny soft points, each one trembling and broken up with the ripples
        vec2 q = p * 0.55 + slope * 1.6;
        vec2 cell = floor(q), f = fract(q) - 0.5;
        float h = hash12s(cell);
        vec2 off = vec2(hash12s(cell + 7.1), hash12s(cell + 3.7)) - 0.5;
        float rr = length(f - off * 0.6);
        float sz = 0.025 + 0.0006 * dist;
        float st = smoothstep(sz, 0.0, rr) * step(0.982, h) * (0.4 + 0.6 * hash12s(cell + 1.3));
        st *= 0.5 + 0.5 * sin(uTime * (2.0 + 3.0 * h) + h * 40.0 + slope.x * 30.0);
        st *= 1.0 - smoothstep(0.08, 0.25, dot(refl, vec3(0.33)));      // not over the lamplit walls' reflections
        col += vec3(0.75, 0.8, 0.9) * st * 0.35 * uNight * fres;
      }
      float hz = 1.0 - exp(-uHazeK * dist);
      col = mix(col, uHaze, clamp(hz, 0.0, 0.85));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// a small texture of the distance from the edge (0 at the shore, 1 far in), in the shape's own xy
import { DataTexture, RedFormat, UnsignedByteType, LinearFilter, ClampToEdgeWrapping, NoColorSpace } from 'three';
const BOX = 64;
function edgeTexture(S = 128) {
  const px = new Uint8Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = -BOX + (2 * BOX) * (i + 0.5) / S, y = -BOX + (2 * BOX) * (j + 0.5) / S;
    // the shape lies in xy with y = -site z (it is turned flat with rotation.x = -PI/2)
    const d = -lakeD(x, -y);
    px[j * S + i] = Math.round(Math.min(1, Math.max(0, d / 30)) * 255);
  }
  const t = new DataTexture(px, S, S, RedFormat, UnsignedByteType);
  t.magFilter = t.minFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}

export function lake(renderer, noiseTex, skip = () => []) {
  const pts = lakeOutline(240, 0.7);
  const sh = new Shape(pts.map(([x, z]) => new Vector2(x, -z)));
  const geo = new ShapeGeometry(sh, 1);
  const size = renderer.getDrawingBufferSize(new Vector2()), res = 0.4;
  const sdr = { ...shader, uniforms: { ...shader.uniforms, tEdge: { value: edgeTexture() } } };
  sdr.vertexShader = sdr.vertexShader.replace('vL = position.xy;', 'vL = position.xy / ' + (2 * BOX).toFixed(1) + ' + 0.5;');
  const mesh = new Reflector(geo, { shader: sdr, textureWidth: Math.max(256, Math.round(size.x * res)), textureHeight: Math.max(256, Math.round(size.y * res)), clipBias: 0.003, multisample: 0 });
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0;
  const reflect = mesh.onBeforeRender;
  mesh.onBeforeRender = function (r, scene, camera) {
    if (!this.userData.stars) this.userData.stars = scene.children.filter((o) => o.isPoints);
    const hidden = [...skip(), ...this.userData.stars].filter((o) => o.visible); for (const o of hidden) o.visible = false;
    reflect.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true;
  };
  const u = mesh.material.uniforms;
  u.tNoise.value = noiseTex;
  const rt = mesh.getRenderTarget();
  const C = { shelfDay: new Color('#3f9f9a'), shelfNight: new Color('#02090b'), deepDay: new Color('#17636f'), deepNight: new Color('#010409') };
  return {
    mesh,
    update(t) {
      u.uTime.value = t;
      renderer.getDrawingBufferSize(size);
      const W = Math.max(256, Math.round(size.x * res)), H = Math.max(256, Math.round(size.y * res));
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    },
    moon(dir, col) { u.uMoonDir.value.copy(dir); u.uMoonCol.value.copy(col); },
    colors(night, haze, hazeK, sunDir, sunCol) {
      u.uNight.value = night; u.uHaze.value.copy(haze); u.uHazeK.value = hazeK; u.uSunCol.value.copy(sunCol); u.uSunDir.value.copy(sunDir);
      u.uShelf.value.copy(C.shelfDay).lerp(C.shelfNight, night); u.uDeep.value.copy(C.deepDay).lerp(C.deepNight, night);
    },
  };
}

// an outflow channel's water: a narrow run brim-full between low banks of its own lime, quick ripples, a green tint
export function channel(noiseTex, line = CHANNEL) {
  const pos = [], uvs = [], pts = [];
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.2);
    for (let k = 0; k < n; k++) { const f = k / n, w = Math.sin(i * 7.1 + k * 0.55) * 0.35; pts.push([ax + (bx - ax) * f + w * 0.6, az + (bz - az) * f + w * 0.4]); }
  }
  pts.push(line[line.length - 1]);
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i], [nx, nz] = pts[Math.min(pts.length - 1, i + 1)], [px, pz] = pts[Math.max(0, i - 1)];
    const dx = nx - px, dz = nz - pz, l = Math.hypot(dx, dz) || 1, w = 0.42 + 0.1 * Math.sin(i * 0.37), ox = -dz / l * w, oz = dx / l * w;
    if (i > 0) s += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
    const y = Math.max(groundY(x + ox, z + oz), groundY(x - ox, z - oz), groundY(x, z)) + 0.05;
    pos.push(x + ox, y, z + oz, x - ox, y, z - oz); uvs.push(0, s, 1, s);
  }
  const idx = [];
  for (let i = 0; i < pts.length - 1; i++) { if (lakeD(...pts[i]) < 2.4) continue; const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
  const m = new ShaderMaterial({
    uniforms: { tNoise: { value: noiseTex }, uTime: { value: 0 }, uSky: { value: new Color() }, uBed: { value: new Color() }, uHaze: { value: new Color() } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: `uniform sampler2D tNoise; uniform float uTime; uniform vec3 uSky, uBed, uHaze; varying vec2 vUv; varying vec3 vW;
      void main(){
        vec4 a = texture2D(tNoise, vec2(vUv.x * 0.3, vUv.y * 0.25 - uTime * 0.35));
        vec4 b = texture2D(tNoise, vec2(vUv.x * 0.7 + 0.3, vUv.y * 0.6 - uTime * 0.6));
        float e = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
        vec3 v = normalize(cameraPosition - vW);
        float fres = 0.05 + 0.95 * pow(1.0 - max(v.y, 0.0), 4.0);
        vec3 c = mix(uBed * (0.8 + 0.4 * a.r), uSky, clamp(fres + (b.g - 0.5) * 0.35, 0.0, 1.0));
        c += vec3(0.08) * smoothstep(0.7, 0.9, b.r) * e;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return { mesh: new Mesh(g, m), mat: m };
}

// the lake alone (the scene calls lake() itself, to keep the grass out of the mirror)
export function build(ctx) {
  const w = lake(ctx.renderer, shared(ctx).tex.detail);
  w.colors(0, new Color('#bfcfdf'), 0.0001, new Vector3(0, 1, 0), new Color(0));
  w.mesh.userData.update = (t) => w.update(t);
  return w.mesh;
}
export { CHANNEL_N };
