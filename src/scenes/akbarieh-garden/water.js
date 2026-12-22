import { CanvasTexture, Color, ShapeGeometry, Vector3 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { basinOutline, BASIN_Z, WATER_LEVEL } from './court.js';

const shader = {
  name: 'AkbariehBasin',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    uTime: { value: 0 }, uNight: { value: 0 }, uBasin: { value: new Color() }, uMirrorReady: { value: 0 },
    tDepth: { value: null },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vMirror;
    varying vec2 vBasin;
    varying vec3 vWorld;
    void main() {
      vMirror = textureMatrix * vec4(position, 1.0);
      vBasin = position.xy;
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
    }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tDepth;
    uniform float uTime, uNight, uMirrorReady;
    uniform vec3 uBasin;
    varying vec4 vMirror;
    varying vec2 vBasin;
    varying vec3 vWorld;

    void main() {
      vec2 p = vBasin;
      vec3 view = normalize(cameraPosition - vWorld);
      float r = length(p);
      float ring = sin(r * 13.0 - uTime * 6.8) * exp(-r * 0.87);
      float a = sin(dot(p, vec2(2.5, 6.8)) + uTime * 1.8 + sin(p.y * 1.4));
      float b = cos(dot(p, vec2(-8.5, 2.6)) - uTime * 1.25 + sin(p.x * 0.9));
      float c = sin(dot(p, vec2(13.7, 9.8)) + uTime * 2.31 + sin(p.x * 2.5 - p.y * 2.3));
      vec2 ripple = vec2(a * 0.43 + b * 0.32, a * 0.21 - c * 0.31);
      ripple += ring * (p / max(r, 0.06)) * 1.05;
      vec3 normal = normalize(vec3(ripple.x * 0.055, 1.0, ripple.y * 0.055));
      float incidence = clamp(dot(view, normal), 0.0, 1.0);
      float fresnel = 0.025 + 0.975 * pow(1.0 - incidence, 4.4);
      vec4 uv = vMirror;
      float distortion = mix(1.0, 0.59, uNight);
      uv.xy += ripple * vec2(0.0011, 0.0016) * uv.w * distortion;
      vec3 reflected = texture2DProj(tDiffuse, uv).rgb;
      vec2 refracted = p + vec2(-view.x, view.z) * 0.16 + ripple * 0.044;
      float depth = texture2D(tDepth, refracted / vec2(12.6, 8.0) + 0.5).r;
      float wear = 0.93 + 0.06 * cos(refracted.x * 1.87 + sin(refracted.y * 1.7)) +
        0.06 * sin(refracted.y * 2.48 + cos(refracted.x * 2.1));
      float caustic = pow(clamp(0.53 + 0.20 * a + 0.23 * b + 0.20 * c + 0.18 * ring, 0.0, 1.0), 6.0);
      vec3 paint = uBasin * wear * mix(vec3(0.7, 0.95, 1.05), vec3(0.42, 0.55, 0.72), depth);
      paint *= 0.78 + incidence * 0.55 + caustic * mix(0.32, 0.02, uNight);
      float reflection = clamp(mix(0.15, 0.86, uNight) + fresnel * mix(0.7, 0.9, uNight), 0.0, 0.97);
      vec3 shade = mix(paint, reflected * mix(vec3(0.62, 0.78, 0.95), vec3(0.95, 0.92, 0.86), uNight),
        uMirrorReady * reflection);
      gl_FragColor = vec4(shade, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

function liningDepth() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const outline = basinOutline(0.145).getPoints(16);
  ctx.setTransform(256 / 12.6, 0, 0, -160 / 8, 128, 80);
  ctx.beginPath();
  ctx.moveTo(outline[0].x, outline[0].y);
  for (const p of outline.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.105)';
  ctx.lineJoin = 'round';
  for (let i = 1; i <= 12; i++) {
    ctx.lineWidth = i * 0.10;
    ctx.stroke();
  }
  // The large circle set into the basin floor (gardesh-03).
  ctx.strokeStyle = 'rgba(0,0,0,0.42)';
  ctx.lineWidth = 0.09;
  ctx.beginPath();
  ctx.ellipse(0, 0, 2.35, 2.05, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 0.05;
  ctx.beginPath();
  ctx.ellipse(0, 0, 2.15, 1.87, 0, 0, Math.PI * 2);
  ctx.stroke();
  return new CanvasTexture(canvas);
}

export function basin() {
  const mesh = new Reflector(new ShapeGeometry(basinOutline(0.145), 16), {
    shader, textureWidth: 640, textureHeight: 400, multisample: 0, clipBias: 0.0015,
  });
  mesh.name = 'Reflecting basin with a painted blue lining';
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, WATER_LEVEL, BASIN_Z);
  const reflect = mesh.onBeforeRender;
  const start = new Vector3(Infinity, 0, 0);
  let lastNight = -2;
  let lastTime = -2;
  let lastAspect = 0;
  let frames = 0;
  const u = mesh.material.uniforms;
  u.tDepth.value = liningDepth();
  const day = new Color(0x2fb2df), night = new Color(0x0b1a22);
  mesh.onBeforeRender = function (renderer, world, camera) {
    // Skip only the very first frames (materials still compiling), counted in
    // frames, not seconds: a paused or hand-driven clock must still get a mirror.
    if (++frames < 3) return;
    if (lastAspect === camera.aspect && Math.abs(lastNight - u.uNight.value) < 0.045 &&
        u.uTime.value - lastTime < 2.4 && start.distanceToSquared(camera.position) < 0.006) return;
    start.copy(camera.position);
    lastTime = u.uTime.value;
    lastNight = u.uNight.value;
    lastAspect = camera.aspect;
    this.getReflectionCamera(camera).layers.set(0);
    reflect.call(this, renderer, world, camera);
    u.uMirrorReady.value = 1;
  };
  return {
    mesh,
    update(t) { u.uTime.value = t; },
    colors(k) { u.uNight.value = k; u.uBasin.value.copy(day).lerp(night, k); },
  };
}
