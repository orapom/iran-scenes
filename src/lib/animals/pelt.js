// The one material of the sheep and goats (coat.js puts their points together, skin.js says what each point carries): the vertex shader
// stands, walks, grazes and lays them down and thins the wool with distance; the fragment shader colours them by place on the body, never by point,
// so that coats have no straight edges and stay the same on every level.
//   aGait = (step, walk 0..1, life: a number of its own, 1 while it grazes), aPose = (which coat, the neck's bend, the head's turn back up, the look aside)
import { MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, DoubleSide, ShaderChunk, Data3DTexture, RedFormat, LinearFilter, RepeatWrapping, Vector2, Vector3, Vector4 } from 'three';
import { swap } from '../shader.js';
import { uLife } from './hide.js';

export const uEyeAt = { value: new Vector3() };   // where the camera stands, for the depth pass too
export const PAL = ['body', 'tip', 'head', 'legs', 'patch', 'skin', 'horn', 'hoof', 'iris', 'num', 'num2'];

const VERT = `
attribute vec4 aGait, aPose, aLock, aSkin; attribute vec3 aRoot, aSide; uniform float uLife; uniform vec3 uEyeAt;
uniform vec4 uTop, uKnee, uFet, uWalk, uTail; uniform vec2 uC, uT, uH, uHn; uniform vec4 uNk, uNk2; uniform vec4 uLod; uniform float uShade; uniform vec2 uBow;
varying vec4 vLk, vSk, vOwn; varying vec3 vRt; float gThin; vec3 gEyeIn;
float gBell(float x, float w) { return exp(-x * x / (w * w)); }
void turnX(inout vec3 p, inout vec3 n, vec2 c, float a) { float k = cos(a), s = sin(a); vec2 d = p.yz - c; p.yz = c + vec2(k * d.x - s * d.y, s * d.x + k * d.y); n.yz = vec2(k * n.y - s * n.z, s * n.y + k * n.z); }
void turnY(inout vec3 p, inout vec3 n, float z, float a) { float k = cos(a), s = sin(a), d = p.z - z; p = vec3(k * p.x + s * d, p.y, z - s * p.x + k * d); n = vec3(k * n.x + s * n.z, n.y, -s * n.x + k * n.z); }
// one leg: r its place on the body, w how far it goes with the leg; the foot stands still on the ground while it bears (uWalk.y of the step)
void leg(inout vec3 p, inout vec3 n, vec3 r, float w, vec2 top, vec2 knee, vec2 fet, float ph, float hind, float go) {
  float L = top.x, A = uWalk.x, D = uWalk.y, b = step(D, ph), s = b > 0.5 ? (ph - D) / (1.0 - D) : ph / D, x = b > 0.5 ? mix(-A, A, s * s * (3.0 - 2.0 * s)) : mix(A, -A, s), th = asin(clamp(x / L, -0.8, 0.8)) * go;
  float up = b * sin(3.14159 * pow(s, 0.8)) * go, off = (1.0 - b) * smoothstep(0.78, 1.0, s) * go + b * (1.0 - smoothstep(0.0, 0.4, s)) * go;
  float kf = smoothstep(fet.x + 0.02, fet.x - 0.02, r.y), kk = smoothstep(knee.x + uWalk.w, knee.x - uWalk.w, r.y);
  turnX(p, n, fet, kf * (0.55 * up + 0.42 * off));                                     // the pastern folds back as the foot leaves the ground
  turnX(p, n, knee, kk * (hind > 0.5 ? 0.44 * up + 0.16 * off : 0.85 * up));
  turnX(p, n, top, w * (-th - (hind > 0.5 ? 0.24 : 0.36) * up));
  p.y -= (1.0 - up) * L * (1.0 - cos(th)) * w * smoothstep(top.x, knee.x, r.y);
}
void neck(inout vec3 p, inout vec3 n, vec2 q, float a, float up, float yaw) {
  float L = uNk.x, F = uBow.x, w = smoothstep(-uNk.y, uNk.y, dot(q - uH, uHn)); vec2 T = uT, S = vec2(-T.y, T.x), o = q - uC; float u = dot(o, T) / L, lo = max(0.0, dot(o, S)), hi = max(0.0, -dot(o, S)); // S: under the neck
  u -= (uNk.z * lo + uNk.w * hi) / L * clamp(1.0 - u, 0.0, 1.0); u = mix(u, max(u, 1.0), w); if (u <= 0.0) return;
  turnX(p, n, uH, -up * w); if (abs(a) < 0.001) a = 0.001;
  float th = a * min(u / F, 1.0), k = cos(th), s = sin(th); vec2 d = p.yz - uC - T * L * u; L *= 1.0 + uBow.y * smoothstep(0.5, 1.4, a);   // (the neck reaches out as it goes down)
  { float q = min(0.0, dot(d, S)); d -= S * q * 0.34 * smoothstep(0.5, 1.4, a) * smoothstep(0.0, 0.3, u) * (1.0 - smoothstep(0.45, 1.0, u)); }   // the crest flattens where the neck goes down, else it swells into a hump
  p.yz = uC + L * F / a * (s * T + (1.0 - k) * S) + L * max(u - F, 0.0) * (k * T + s * S) + vec2(k * d.x - s * d.y, s * d.x + k * d.y); n.yz = vec2(k * n.y - s * n.z, s * n.y + k * n.z);
  turnY(p, n, uC.y, yaw * min(u, 1.0) * (1.0 - 0.7 * smoothstep(0.9, 1.7, a)));
}
float kind0() { return step(aLock.w, 0.5); }
void animalPose(inout vec3 p, inout vec3 n, vec3 seat) {
  float t = uLife + aGait.z * 37.0, go = aGait.y, rest = 1.0 - go, d = distance(seat, uEyeAt), k = clamp((d - uLod.x) / (uLod.y - uLod.x), 0.0, 1.0), k2 = clamp((d - uLod.y) / (uLod.w - uLod.y), 0.0, 1.0); vec3 r = aRoot;
  gThin = max(k, kind0() * aLock.x); float eat0 = aGait.w * rest, kind = aLock.w, sd = r.x > 0.0 ? 1.0 : -1.0;
  if (kind > 0.5 && kind < 1.5) { float share = mix(1.15, uLod.z, pow(k, 0.55)), z = smoothstep(share, share * 0.86, aLock.z); if (kind < 1.5 && kind > 0.5 && eat0 > 0.5 && r.z > uC.y) p -= n * max(0.0, dot(p - r, n)) * 0.55; if (kind > 1.1) z *= smoothstep(0.62, 0.3, abs(dot(n, normalize(gEyeIn - r)))); p = r + (p - r) * z * (1.0 - 0.25 * k2) + aSide * z * mix(1.0, uNk2.w, k); }
  if (kind > 4.5 && kind < 5.5) { float e = aSkin.w > 0.5 ? 1.0 : 0.0; turnX(p, n, r.yz, rest * 0.5 * (gBell(fract(t * 0.13 + e * 0.37) - 0.5, 0.03) - 0.6 * gBell(fract(t * 0.071 + e * 0.2) - 0.5, 0.05)) + 0.06 * go * sin(aGait.x * 2.0 + e)); }
  float st = aGait.x / 6.28318;
  if (go > 0.001 && aSkin.y > 0.002) {   // left hind, left fore, right hind, right fore (x > 0 is its left)
    if (r.z > uTail.w) leg(p, n, r, aSkin.y, uTop.xy, uKnee.xy, uFet.xy, fract(st + (sd > 0.0 ? 0.75 : 0.25)), 0.0, go); else leg(p, n, r, aSkin.y, uTop.zw, uKnee.zw, uFet.zw, fract(st + (sd > 0.0 ? 0.0 : 0.5)), 1.0, go);
  }
  float eat = aGait.w * rest, bend = aPose.y + uNk2.x * go + uNk2.y * go * sin(aGait.x * 2.0 + 0.6) - rest * (1.0 - aGait.w) * 0.02 * sin(t * 0.6) - eat * uNk2.z * (0.5 + 0.5 * sin(t * 2.3)) * smoothstep(-0.2, 0.6, sin(t * 0.31));
  neck(p, n, r.yz, bend, aPose.z, aPose.w * rest + rest * 0.12 * (sin(t * 0.23 + 0.7) + 0.5 * sin(t * 0.41)) * (1.0 - 0.6 * eat));
  if (r.z < uTail.x && r.y < uTail.y) { float h = uTail.y - r.y, sw = 0.08 * go * sin(aGait.x) + uTail.z * rest * sin(t * 3.1) * smoothstep(0.1, 0.8, sin(t * 0.47)); p.x += h * sw; p.y += h * sw * sw * 0.5; }
  float trunk = 1.0 - aSkin.y; p.y += go * (uWalk.z * (cos(aGait.x * 2.0 + 0.8) - 1.0)) * trunk; p.x += go * uWalk.z * 0.8 * sin(aGait.x) * trunk;
  p.x += p.x * 0.012 * rest * sin(t * 1.4) * trunk;   // breath
}`;

// smooth noise 0..1 on a unit lattice, read from one small block of numbers made here (32 to a side, repeating): eight of them by hand cost most of the picture
const NOISE = `
uniform highp sampler3D uNoise;
float gN3(vec3 x) { vec3 i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return textureLod(uNoise, (i + f + 0.5) / 32.0, 0.0).r; }`;
let block = null; const noiseBlock = () => { if (block) return block; const n = 32 ** 3, d = new Uint8Array(n); let a = 9176; for (let i = 0; i < n; i++) { a = (a * 48271) % 2147483647; d[i] = a >> 11 & 255; } block = new Data3DTexture(d, 32, 32, 32); block.format = RedFormat; block.minFilter = block.magFilter = LinearFilter; block.wrapS = block.wrapT = block.wrapR = RepeatWrapping; block.unpackAlignment = 1; block.needsUpdate = true; return block; };

// colours by place: s along the face from the poll (m), v out of the brow, y as if it stood; l how far down the leg
const FRAG = (paint) => `
varying vec4 vLk, vSk, vOwn; varying vec3 vRt; uniform vec4 uHead; uniform vec4 uMuz, uNk; uniform vec2 uC, uT; uniform vec3 uPal[PALN];
${NOISE}
float gGloss, gHorn, gSpark, gWet, gBump, gLock, gHairs, gFace; vec3 gRun;
#define PAL(i) uPal[int(vOwn.x + 0.5) * ${PAL.length} + i]
float woolTall(float px, float hS, out float fib) {   // how tall the fleece stands at a place, 0..1: hanging lumps with partings between, crimped fibres in them
  float k = 1.0 - smoothstep(0.0012, 0.004, px); vec3 a = vRt * vec3(76.0, 21.0, 70.0) + 2.4 * vec3(gN3(vRt * 19.0), 0.0, gN3(vRt * 19.0 + 4.0)); float lump = gN3(a), curl = gN3(vRt * vec3(165.0, 110.0, 165.0) + vec3(0.0, 1.3 * hS, 0.0) + 1.6 * lump);
      vec3 b = vRt * vec3(760.0, 90.0, 760.0) + 3.2 * vec3(sin(vRt.y * 520.0 + hS * 7.0 + lump * 16.0), 0.0, cos(vRt.y * 470.0 + hS * 7.0 + curl * 12.0)); fib = mix(0.5, gN3(b), k);
      return 0.12 + 0.66 * smoothstep(0.18, 0.72, 0.62 * lump + 0.38 * curl) + 0.3 * (fib - 0.32) + 0.36 * k * (gN3(vRt * vec3(240.0, 34.0, 240.0) + 1.4 * vec3(sin(vRt.y * 260.0 + lump * 9.0), 0.0, cos(vRt.y * 230.0 + curl * 7.0))) - 0.42); }
void pelt(out vec3 c) {
  vec3 r = vRt; float seed = vOwn.y, kind = vLk.w, l = vSk.z, px = length(fwidth(r)) + 1e-5, side = r.x > 0.0 ? 1.0 : -1.0; vec2 o = r.yz - uHead.xy; float s = -uHead.z * o.x + uHead.w * o.y, v = uHead.w * o.x + uHead.z * o.y, ax = abs(r.x), hz = uMuz.x / 0.246, nk = max(dot(r.yz - uC, uT) - uNk.x, 3.0 * min(s - 0.045 * hz, v + 0.085 * hz)); r.y += uMuz.w;   // nk: metres from the poll down the neck, below 0 on neck and body
 
  float nose = 0.0; vec3 num = PAL(9), num2 = PAL(10), q = r + seed * vec3(31.7, 17.3, 23.9); gGloss = gHorn = gSpark = gWet = gBump = 0.0; gHairs = 1.0; float strand = 0.5;
  float face0 = step(-0.05, nk); gFace = face0; 
  float hS = vLk.x, tall = 0.5, wool = step(0.5, vLk.y);
  if (kind > 5.5) {   // a layer of the coat: is there a strand here that is this tall? (px: from afar strands melt into a closed coat)
    if (vSk.w < 0.02 || !gl_FrontFacing) discard;
    if (wool > 0.5) {
      tall = woolTall(px, hS, strand);
    } else {
      vec3 hp = face0 > 0.5 ? vec3(vRt.x, s, v) : l > 0.12 ? vRt : vec3(vRt.x, 0.92 * vRt.z + 0.39 * vRt.y, 0.92 * vRt.y - 0.39 * vRt.z); float k = 1.0 - smoothstep(0.0007, 0.0028, px), tuft = gN3(hp * vec3(190.0, 48.0, 190.0));
      strand = mix(0.5, 0.65 * gN3(hp * vec3(1050.0, 150.0, 1050.0)) + 0.35 * gN3(hp * vec3(2100.0, 260.0, 2100.0)), k); tall = mix(0.2, 0.3, face0) + 0.95 * strand + 0.22 * (tuft - 0.4);
    }
    float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))); if (hS > tall * mix(smoothstep(0.0, 0.9, vSk.w), 1.0, wool) - 0.4 * wool * smoothstep(0.6, 1.0, rim)) discard; }   // (at the outline the layers would show as lines)
  float n1 = gN3(q * uMuz.z), n2 = gN3(q * uMuz.z * 3.1 + 5.0), n3 = gN3(q * uMuz.z * 11.0 + 9.0), wob = (n2 - 0.5) + 0.5 * (n3 - 0.5), lock = step(0.5, kind) * step(kind, 1.5); gLock = lock; float bare = (1.0 - lock) * (1.0 - vSk.w * step(kind, 0.5));
  if (kind > 1.5 && kind < 2.5) {   // the eye
    float e = length(vLk.xy); vec2 pu = vLk.xy; float pupil = uMuz.y > 0.5 ? pow(pow(abs(pu.x) / 0.56, 3.0) + pow(abs(pu.y + 0.04) / 0.21, 3.0), 0.333) : length(pu * vec2(0.85, 1.15)) / 0.62;
    vec3 iris = PAL(8) * (0.7 + 0.6 * gN3(vec3(atan(pu.y, pu.x) * 9.0, e * 2.0, seed * 9.0))) * (1.0 - 0.55 * smoothstep(0.55, 0.85, e));
    c = mix(vec3(0.004), iris, smoothstep(0.86, 1.3, pupil)); c = mix(c, vec3(0.01, 0.008, 0.006), smoothstep(0.66, 0.86, e)); c *= 1.0 - 0.6 * smoothstep(0.15, 0.6, pu.y); gGloss = 1.0; gSpark = 0.3 + (1.0 - smoothstep(0.1, 0.22, length(vLk.xy - vec2(0.24, 0.26)))) * 4.5; return; }
  if (kind > 2.5 && kind < 3.5) { float g = gN3(vec3(vLk.x * 90.0, vLk.y * 3.0, seed * 7.0)), f = gN3(vec3(vLk.x * 14.0, vLk.y * 22.0, 3.0)); c = PAL(6) * (0.62 + 0.5 * vLk.x + 0.35 * (g - 0.5) + 0.35 * (f - 0.5)) * vSk.x; c = mix(c, PAL(6) * vec3(0.3, 0.27, 0.25), smoothstep(0.8, 1.0, vLk.x) * num2.z); gHorn = 1.0; return; }
  float nearL2 = 1.0 - smoothstep(0.8, 3.2, fwidth(vLk.y) * uFray.x);
  if (lock > 0.5) {   // a lock is a bundle of strands of unlike length: it frays at the tip and along the sides
    float id = vSk.w * 91.0, su = vLk.y * uFray.x + uFray.z * (0.25 + 1.2 * fract(id * 1.7)) * sin(vLk.x * uFray.w * (0.55 + 0.7 * fract(id * 2.3)) + id + 1.5 * gN3(vec3(vLk.y * 1.5, vLk.x * 4.0, id))); strand = gN3(vec3(su, vLk.x * 1.3 + id, id)); float cut = gN3(vec3(su * 1.6, id * 3.0, vLk.x * 0.7)), side = uFray.x > 8.0 ? 0.35 : 0.0;
    if (uSplit > 0.0 && vLk.x > 0.25 && nearL2 > 0.0 && abs(vLk.y) > 0.001 && gN3(vec3(vLk.y * 4.6 + 0.5 * sin(vLk.x * 5.0 + id), vLk.x * 0.8 + id, id * 5.0)) < uSplit * nearL2 * smoothstep(0.2, 0.9, vLk.x)) discard;   // long hair: the lock opens into thin strands
    if (nearL2 > 0.0 && abs(vLk.y) > 0.001 && (vLk.x > 1.0 - uFray.y * cut * nearL2 || abs(vLk.y) > 1.0 - side * cut * nearL2 * vLk.x || (side > 0.0 && vLk.x < 0.3 * cut))) discard; }
  vec3 body = PAL(0), tip = PAL(1); float T = kind > 5.5 ? mix(0.75 + 0.25 * hS, hS, wool) : lock > 0.5 ? vLk.x : mix(mix(0.55, 0.8, vLk.y * step(kind, 0.5)), 0.9, vOwn.w * vSk.w);   // vOwn.w: from afar the ground itself has to look like the wool
  c = mix(body, tip, clamp(0.25 + 0.75 * T * (0.5 + 0.8 * n1), 0.0, 1.0));
${paint}
  if (lock > 0.5 && l > 0.99) c = mix(c * 1.5, vec3(0.3, 0.23, 0.16), 0.4);   // the long pale hair in the ear
  if (kind > 3.5 && kind < 4.5) { if (vSk.w < 0.7) c = mix(PAL(5), c * 0.8, vSk.w * 2.0); if (vSk.w > 0.7) { c = mix(PAL(5) * 0.3, c * 0.95, smoothstep(0.06, 0.4, vLk.y)); gWet = 0.4 * smoothstep(0.2, 0.0, vLk.y); } else c *= 0.86 + 0.28 * gN3(vRt * 130.0); }   // bags; lids
  if (kind > 4.5 && kind < 5.5) { vec3 inner = mix(PAL(5), c, 0.45); if (vLk.y > 0.5) c = mix(inner, PAL(4) * 0.55 + inner * 0.4, 0.55 * gN3(vec3(vLk.z * 40.0 + vLk.x * 9.0, vLk.x * 7.0, 4.0)) * smoothstep(0.95, 0.3, vLk.x)) * (0.8 + 0.35 * gN3(vec3(vLk.x * 40.0, vLk.z * 5.0, 2.0))) * (0.75 + 0.5 * abs(vLk.z - 0.5)); else c *= 0.82 + 0.5 * abs(vLk.z - 0.5) * abs(vLk.z - 0.5) * 2.0 + 0.1 * vLk.x; }
  // short hair: streaks lying down the limb or back along the body; under wool the skin is only dark ground between the locks
  float near = 1.0 - smoothstep(0.0012, 0.006, px);
  if (kind > 5.5) {   // deep between the strands it is dark, the tips stand in the light
    float deep = mix(mix(uShell.x, 1.0, 0.82 * (1.0 - wool)), 1.0, smoothstep(0.0, 0.85, mix(hS, clamp((tall - 0.1) * 1.25, 0.0, 1.0), wool * vOwn.w * 0.85))); c *= mix(mix(uShell.x, 1.0, 0.72), deep, mix(1.0 - 0.6 * smoothstep(0.006, 0.02, px), 1.0 - smoothstep(0.0015, 0.005, px), 1.0 - wool)) * (1.0 + uShell.y * mix(1.0, 0.7, face0) * (strand - 0.5)); gHairs = mix(0.7 + 0.7 * strand, (0.3 + 1.5 * strand) * smoothstep(0.1, 0.8, hS), wool); gBump = 0.003 * wool * vOwn.w * vOwn.w * tall * (1.0 - smoothstep(0.006, 0.02, px)); }
  else if (kind < 0.5 || kind > 3.5) {
    // the way the hair lies: down the face, down the leg, along the ear, else back along the body
    vec3 hp = kind > 4.5 ? vec3(vLk.z * 0.07, vLk.x * 0.17, seed) : face0 > 0.5 ? vec3(vRt.x, s, v) : vRt.xzy; if (l > 0.12) hp = vRt; else if (kind < 0.5 && face0 < 0.5) hp = vec3(vRt.x, 0.92 * vRt.z + 0.39 * vRt.y, 0.92 * vRt.y - 0.39 * vRt.z);   // back and a little down
    float h = near > 0.0 ? 0.5 * gN3(hp * vec3(700.0, 46.0, 700.0) + 2.0 * gN3(hp * 45.0)) + 0.5 * gN3(hp * vec3(1500.0, 95.0, 1500.0) + 1.5 * gN3(hp * 80.0)) : 0.5, cl = gN3(hp * vec3(75.0, 24.0, 65.0)); h = mix(h, smoothstep(0.18, 0.82, h), near);
    c *= 1.0 + bare * (0.34 * (h - 0.5) * near + 0.13 * (cl - 0.5) * (1.0 - smoothstep(0.003, 0.012, px)) + 0.16 * (n3 - 0.5)); gHairs = (0.65 + 0.7 * h) * (0.7 + 0.6 * smoothstep(0.25, 0.75, n2)); gBump = bare * (0.0022 * cl * (1.0 - smoothstep(0.004, 0.02, px)));
    if (kind < 0.5) {
      float hoof = smoothstep(uHoof.x - 0.012, uHoof.x + 0.012, l + 0.02 * (n3 - 0.5)); c = mix(c, PAL(7) * (0.75 + 0.5 * gN3(vRt * vec3(60.0, 420.0, 60.0))) * (0.8 + 0.4 * n2), hoof); gHorn = hoof * 0.7;
      c *= mix(1.0, uShell.x, (uWool > 0.5 ? 1.0 - face0 : 0.0) * vLk.y * (1.0 - hoof)); gHairs *= 1.0 - 0.85 * vSk.w;
      if (vSk.w > 0.01) { vec3 g = vRt * uGround.xyx * vec3(1.0, 1.0, 0.65) + uGround.z * 3.0 * vec3(gN3(vRt * 60.0), 0.0, gN3(vRt * 60.0 + 7.0)); float k = 1.0 - smoothstep(0.003, 0.012, px), w = gN3(g); c *= mix(1.0, mix(uRoot.x, 0.84, vOwn.w) + mix(0.5, 0.3, vOwn.w) * (w - 0.4) * k, vSk.w); if (uWool < 0.5) { float fl = gN3(vRt * vec3(70.0, 24.0, 58.0) + 2.0 * gN3(vRt * 21.0)); c *= 1.0 + 0.75 * (fl - 0.5) * vOwn.w * vSk.w * (1.0 - smoothstep(0.008, 0.03, px)); } else if (vLk.x > 0.5) { float fb, tl = woolTall(px, 1.0, fb); c *= mix(1.0, mix(uShell.x, 1.0, smoothstep(0.0, 0.6, tl)) * 1.12, uWool * vSk.w * (1.0 - 0.6 * smoothstep(0.006, 0.02, px))); gBump += 0.002 * uWool * tl * vSk.w * (1.0 - smoothstep(0.006, 0.02, px)); } } }
  } else { gHairs = (0.35 + 2.2 * strand * strand) * (1.0 + uSoft.y * 2.0 * (vSk.w - 0.5)) * smoothstep(-0.1, 0.4, vLk.x); c *= (1.0 + uSoft.x * mix(1.0, 0.5, face0) * (strand - 0.5) * nearL2) * mix(uRoot.x, 1.0, smoothstep(0.0, 0.75, vLk.x)) * (1.0 + uSoft.y * mix(1.0, 0.4, face0) * (vSk.w - 0.5)); }
  if (face0 > 0.5 && (kind < 0.5 || kind > 5.5)) {   // mouth, nostrils, the bare nose: over skin and hair alike
      vec2 mo = vec2(s - uMuz.x + uLip.x, v + uLip.y + uLip.z * (uMuz.x - s)); c *= 1.0 - 0.9 * face0 * smoothstep(0.0085 * hz, 0.003 * hz, abs(mo.y)) * smoothstep(-0.012 * hz, 0.004 * hz, mo.x); c *= 1.0 + 0.35 * face0 * smoothstep(0.0, -0.008 * hz, mo.y) * smoothstep(0.0, 0.02 * hz, mo.x);   // the line of the mouth
      vec2 no = vec2(ax - uNos.x - 0.35 * (s - uNos.y), s - uNos.y) / uNos.w; float hole = face0 * smoothstep(1.0, 0.45, length(vec3(no.x * 1.5, no.y, (v - uNos.z) / uNos.w * 0.8)));
      nose = face0 * smoothstep(uMuz.x - uHoof.y, uMuz.x + 0.15 * uHoof.y, s + 0.012 * wob - uHoof.z * max(0.0, v + 0.004)) ; c = mix(c, PAL(5) * (0.84 + 0.32 * smoothstep(0.2, 0.7, gN3(vRt * 420.0))) * mix(1.0, 0.4, step(0.28, PAL(5).x) * 0.6 * smoothstep(0.55, 0.75, gN3(q * 60.0))), nose * uHoof.w); gWet = max(gWet, nose * uHoof.w * 0.8); c *= 1.0 - 0.9 * hole; gWet *= 1.0 - hole;
  }
  if ((kind > 5.5 && wool < 0.5) || (kind < 0.5 && uWool < 0.5 && vLk.y > 0.02) || (kind < 0.5 && face0 > 0.5 && vLk.y > 0.02)) {   // short hair lies in tufts, darker where they part; the same on skin and on every layer
    vec3 hp = face0 > 0.5 ? vec3(vRt.x, s, v) * 1.5 : l > 0.12 ? vRt : vec3(vRt.x, 0.92 * vRt.z + 0.39 * vRt.y, 0.92 * vRt.y - 0.39 * vRt.z); hp *= face0 > 0.5 ? vec3(1.35, 1.0, 1.35) : vec3(1.5, 1.3, 1.5); hp += 0.012 * vec3(n2, 0.0, n1); float far = 1.0 - smoothstep(0.003, 0.012, px), w0 = (1.0 - nose) * step(l, 0.92) * mix(1.0, 0.45, smoothstep(0.2, 0.5, c.g));
    float t1 = mix(0.5, gN3(hp * vec3(95.0, 24.0, 95.0)), 0.75), t2 = gN3(hp * vec3(260.0, 42.0, 260.0) + 7.0), t3 = gN3(hp * vec3(620.0, 70.0, 620.0) + 3.0);
    c *= 1.0 + w0 * uSoft.x * mix(1.0, 1.5, face0) * (0.75 * (t1 - 0.45) * far + 0.7 * (t2 - 0.45) * (1.0 - smoothstep(0.0015, 0.006, px)) + 0.55 * (t3 - 0.45) * (1.0 - smoothstep(0.0007, 0.003, px))); gHairs *= mix(1.0, 0.45 + 1.1 * t2, far); }
  c *= vOwn.z * (0.8 + 0.4 * n1) * mix(vec3(1.0), vec3(1.12, 0.97, 0.86), (n2 - 0.4) * 0.45);
  c *= mix(uRoot.y, 1.0, vSk.x);
}`;

const noFlip = () => ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '');
function patch(m, U, S, nPal, depth) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uLife, uEyeAt }, depth ? {} : { uNoise: { value: noiseBlock() } });
    swap(sh, 'vertex', '#include <common>', `#include <common>\n${VERT}\nvec3 gP, gN; vec3 gSeat() { mat4 M = modelMatrix;\n#ifdef USE_INSTANCING\nM = M * instanceMatrix;\n#endif\ngEyeIn = (uEyeAt - M[3].xyz) * mat3(M) / dot(M[1].xyz, M[1].xyz); return M[3].xyz; }`);
    const pose = 'gP = position; gN = normal; animalPose(gP, gN, gSeat());';
    if (depth) { swap(sh, 'vertex', '#include <begin_vertex>', `${pose} vec3 transformed = aLock.w > 5.5 || (aLock.w > 0.5 && aLock.w < 1.5 && aLock.z > uShade) ? vec3(0.0, -1.0, 0.0) : gP;   // few locks throw shadow: on each other it would only be a row of beads`); return; }
    swap(sh, 'vertex', '#include <beginnormal_vertex>', `${pose} vLk = aLock; vSk = aSkin; vRt = aRoot; vOwn = vec4(aPose.x, aGait.z, 1.0, gThin); vec3 objectNormal = gN;`);
    swap(sh, 'vertex', '#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvOwn.z = instanceColor.r;\n#endif'); swap(sh, 'vertex', '#include <begin_vertex>', 'vec3 transformed = gP;');
    swap(sh, 'fragment', '#include <normal_pars_fragment>', `#include <normal_pars_fragment>\n#define PALN ${nPal}\nuniform vec4 uHoof, uFray; uniform vec3 uLip; uniform vec4 uNos, uGround; uniform float uSheen, uGloss; uniform vec2 uSoft, uShell; uniform float uWool, uSplit; uniform vec2 uRoot;${FRAG(S.glsl)}`);
    swap(sh, 'fragment', '#include <color_fragment>', 'vec3 cPelt; pelt(cPelt); diffuseColor.rgb = cPelt;');
    swap(sh, 'fragment', '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(mix(mix(uGround.w, roughnessFactor, gLock), 0.46, gHorn), 0.3, gWet), 0.06, gGloss);');
    swap(sh, 'fragment', '#include <normal_fragment_begin>', `${noFlip()}
{ vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(gBump) * r1 + dFdy(gBump) * r2)); }
{ // the way the hair runs, in the eye's space: found from how place (or the lock's own length) changes across the picture; the light glances off along it
  bool lk = gLock > 0.5; vec3 X = lk ? vec3(dFdx(vLk.xy), 0.0) : dFdx(vRt), Y = lk ? vec3(dFdy(vLk.xy), 0.0) : dFdy(vRt), t = lk ? vec3(1.0, 0.0, 0.0) : vSk.z > 0.12 ? vec3(0.0, -1.0, 0.0) : gFace > 0.5 ? vec3(0.0, -uHead.z, uHead.w) : vec3(0.0, -0.42, -0.9);
  float a = dot(X, X), b = dot(X, Y), d = dot(Y, Y), p = dot(t, X), q = dot(t, Y), D = a * d - b * b; vec3 T = (p * d - q * b) * dFdx(-vViewPosition) + (q * a - p * b) * dFdy(-vViewPosition); gRun = D > 1e-20 && dot(T, T) > 0.0 ? normalize(T) : vec3(0.0); if (dot(gRun, gRun) > 0.5) gRun = normalize(gRun - nonPerturbedNormal * dot(gRun, nonPerturbedNormal)); }`);
    swap(sh, 'fragment', '#include <opaque_fragment>', `{ vec3 sky = reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(0.004)); float rim = 1.0 - max(0.0, dot(normal, normalize(vViewPosition))); outgoingLight += sky * vec3(0.85, 1.0, 1.25) * uSheen * gHairs * (0.4 + 0.6 * smoothstep(-0.6, 0.9, normal.y)) * (0.35 + 1.6 * rim * rim * rim) * (1.0 - gGloss); outgoingLight += (gSpark * 0.28 + gWet * 0.05 * (0.3 + smoothstep(-0.2, 0.8, normal.y))) * min(sky, vec3(0.6)); outgoingLight -= max(reflectedLight.indirectSpecular - 0.03, vec3(0.0)) * gGloss;   // a bright room (the treasury's) must not turn the eye to silver
#if NUM_DIR_LIGHTS > 0
if (dot(gRun, gRun) > 0.5) { vec3 V = normalize(vViewPosition), H = normalize(directionalLights[0].direction + V), N1 = normalize(gRun + normal * (0.35 * (gHairs - 0.8) - 0.05)); float th = dot(N1, H), st = sqrt(max(0.0, 1.0 - th * th)); vec3 sun = reflectedLight.directDiffuse / max(diffuseColor.rgb, vec3(0.004));
  outgoingLight += min(sun, vec3(4.0)) * (mix(vec3(0.8, 0.9, 1.0), normalize(diffuseColor.rgb + 0.004) * 1.7, 0.6) * pow(st, 40.0) + normalize(diffuseColor.rgb + 0.004) * 0.45 * pow(st, 14.0)) * uGloss * (0.45 + 0.7 * gHairs) * (1.0 - max(gGloss, max(gHorn, gWet))); }
#endif
}   // the sky in the eye
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `pelt-${S.id}-${nPal}-${depth ? 'depth' : 'lit'}`; return m;
}
// R: the rig of one form in one pose, S: the species, coats: those worn, lod: { d0, d1, share, near, fixed }
export function peltMaterials(R, S, coats, lod) {
  const N = R.neck, T = [N.poll[0] - N.c[0], N.poll[1] - N.c[1]], L = Math.hypot(...T), v2 = (a) => new Vector2(a[0], a[1]), v4 = (...a) => new Vector4(...a), F = R.head, f = R.fore, h = R.hind, M = S.look, pal = coats.flatMap((c) => PAL.map((k) => new Vector3(...(c[k] || [0, 0, 0]))));
  const u = { uTop: v4(...f.top, ...h.top), uKnee: v4(...f.knee, ...h.knee), uFet: v4(...f.fet, ...h.fet), uWalk: v4(R.walk.reach, R.walk.duty, R.walk.bob, R.walk.soft), uTail: v4(R.tail.z, R.tail.y, R.tail.sway, (f.top[1] + h.top[1]) / 2),
    uC: v2(N.c), uT: v2(T.map((v) => v / L)), uH: v2(N.head.p), uHn: v2(N.head.n), uNk: v4(L, N.head.w, N.under, N.over), uNk2: v4(N.low, N.nod, N.nibble ?? 0.03, lod.wide), uShade: M.shade ?? 0.0, uBow: new Vector2(N.bow ?? 0.4, N.reach ?? 0.16), uLod: lod.fixed ? v4(1e8, 2e8, lod.share, 3e8) : v4(lod.d0, lod.d1, lod.share, lod.near),
    uHead: v4(...F.p, Math.sin(F.a), Math.cos(F.a)), uMuz: v4(R.muzzle, M.slit ? 1 : 0, M.grain, R.drop || 0), uHoof: v4(0.93, M.nose[0], M.nose[1], M.nose[2]), uRoot: v2(M.root), uFray: v4(...M.fray), uGround: v4(...M.ground), uLip: new Vector3(...R.lip), uNos: v4(...R.nostril), uSoft: v2(M.soft), uShell: v2(M.shell), uSplit: M.split || 0, uWool: S.wool.shells[1] ? 1 : 0, uSheen: M.sheen, uGloss: M.gloss, uPal: pal };
  const U = Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }]));
  return { lit: patch(new MeshStandardMaterial({ roughness: M.rough ?? 0.85, side: DoubleSide }), U, S, pal.length, false), depth: patch(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }), U, S, pal.length, true) };
}
