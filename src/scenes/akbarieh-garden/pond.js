// Still garden water that mirrors what stands round it: a three.js Reflector over any outline, its mirror drawn only while
// a visitor is near (the middle basin, the horseshoe pool of the rear court).
import { Shape, ShapeGeometry } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export const meta = {
  id: 'akbarieh-garden/pond', name: { fa: 'آب آینه‌ای حوض‌ها', en: 'Mirroring pool water' },
  kind: 'water', place: 'akbarieh-garden', made: 'code', size: { w: 5.2, d: 5.6, h: 0.01 },
  sources: ['refs/persiantrips-02.jpg', 'refs/img-02.jpg'], budget: { tris: 20 },
};

const water = {
  name: 'AkbariehMiddleBasin',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uNight: { value: 0 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 vM; varying vec3 vW; void main() { vM = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime, uNight; varying vec4 vM; varying vec3 vW;
    void main() {
      vec3 v = normalize(cameraPosition - vW);
      vec2 p = vW.xz, w = vec2(sin(p.x * 5.1 + p.y * 2.3 + uTime * 0.9) + 0.6 * sin(p.y * 11.0 - uTime * 1.3), cos(p.y * 4.3 - p.x * 3.1 + uTime * 0.8) + 0.6 * sin(p.x * 9.0 + uTime));
      vec4 q = vM; q.xy += w * 0.0016 * q.w;
      vec3 mirror = texture2DProj(tDiffuse, q).rgb;
      float f = 0.08 + 0.92 * pow(1.0 - max(v.y, 0.0), 3.0);
      vec3 deep = mix(vec3(0.045, 0.075, 0.035), vec3(0.004, 0.008, 0.007), uNight);
      gl_FragColor = vec4(mix(deep, mirror * vec3(0.86, 0.93, 0.84), clamp(f + 0.18, 0.0, 0.95)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// edge: the water's outline as [x, z]; y: its level
export function pondWater(name, edge, y) {
  const z0 = edge[0][1], pond = new Reflector(new ShapeGeometry(new Shape(edge.map(([x, z]) => ({ x, y: z0 - z })))), { shader: water, textureWidth: 640, textureHeight: 480, multisample: 0, clipBias: 0.002 });
  pond.name = name; pond.rotation.x = -Math.PI / 2; pond.position.set(0, y, z0);
  // the mirror sees the trees too (they are on layer 1)
  const draw = pond.onBeforeRender;
  pond.onBeforeRender = function (renderer, world, camera) { this.getReflectionCamera(camera).layers.enable(1); draw.call(this, renderer, world, camera); };
  return pond;
}

export function build() { return pondWater('Pool water', [[-2.6, 2.8], [2.6, 2.8], [2.6, -2.8], [-2.6, -2.8]], 0.02); }
