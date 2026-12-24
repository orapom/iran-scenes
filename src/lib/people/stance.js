// How each person stands, by person and not by geometry: the weight on one leg (hips shifted over it, the other knee loose, that foot a little out and forward), shoulders
// that turn and tilt against the hips, a head that looks at somebody or somewhere and glances about, arms that hang a little differently. All of it is a bend of space in
// the vertex shader (every layer of cloth goes along alike, so nothing comes through), packed into the one number a standing person's stride does not use (iP0.z < 0).
// Walkers turn their shoulders against their legs and look about (iP0.z = stride + 1). Scenes that hang things of their own on people (load, fixed, onMove) get none of it.
import { BODIES } from './body.js';
import { skeleton } from './pose.js';

// who may stand so, and how far the head may turn: phones are looked at, a chador goes along only a little
const LOOK = { stand: 1, talk: 0.8, armsFolded: 1, holdBag: 1, handsBack: 1, handsFront: 1, pocket: 1, onHip: 1, phone: 0, phoneUp: 0 };
export const stands = (pose) => pose in LOOK;
export const strolls = (pose) => pose === 'walk' || pose === 'walkHoldBag';

// what the arms of somebody who just stands do: [pose, share for men, for women]; only in clothes with sleeves, and pockets on the outside, for it
const ARMS = [['stand', 0.40, 0.42], ['handsFront', 0.14, 0.34], ['handsBack', 0.18, 0.05], ['pocket', 0.16, 0.1], ['armsFolded', 0.09, 0.15], ['onHip', 0.04, 0.03]];
const MODERN = /^(shirt|tshirt|jacket|coat|manteau|coatW|coatHat|coatHood|shorts)$/, OLD = /^(sas(Man|Servant|Woman|Noblewoman)|kameez|thobe)$/, POCKETS = /^(jacket|coat|coatHat|coatHood|coatW)$/;
export function armsOf(outfit, body, u) {   // u: 0..1, the person's own
  if (BODIES[body].age === 'child' || !(MODERN.test(outfit) || OLD.test(outfit))) return 'stand';
  const L = ARMS.filter(([p]) => p !== 'pocket' || POCKETS.test(outfit)), k = BODIES[body].sex === 'f' ? 2 : 1; let t = u * L.reduce((a, e) => a + e[k], 0);
  return (L.find((e) => (t -= e[k]) <= 0) || L[0])[0];
}

// one person's stance: which leg bears the weight, how much, where the head looks (radians, to their left; down), how far the shoulders go along
const q = (x, a, b, n) => Math.max(0, Math.min(n - 1, Math.round((x - a) / (b - a) * (n - 1)))), YAW = 1.1, PIT = [-0.2, 0.3], TW = 0.3;
export const packStance = ({ side, amt, yaw, pitch, twist }) => -(1 + (side > 0 ? 1 : 0) + 2 * q(amt, 0, 1, 8) + 16 * q(yaw, -YAW, YAW, 64) + 1024 * q(pitch, ...PIT, 16) + 16384 * q(twist, -TW, TW, 16));
export function stanceOf(rec, h, target) {   // h(k): the person's own numbers 0..1; target: { yaw, pitch } toward whom they are with, or null
  const free = LOOK[rec.pose] ?? 1, veil = /chador/i.test(rec.outfit), old = BODIES[rec.body].age === 'older', most = veil ? 0.4 : 0.85;
  const wander = (h(1) - 0.5) * 2, yaw0 = target ? target.yaw : wander * Math.abs(wander) * 0.9, yaw = free * Math.max(-most, Math.min(most, yaw0));
  return { side: h(2) < 0.5 ? 1 : -1, amt: (veil ? 0.6 : old ? 0.5 : 1) * (0.35 + 0.65 * h(3)), yaw, pitch: free * (target ? target.pitch : (h(4) - 0.35) * 0.22), twist: Math.max(-TW, Math.min(TW, yaw * 0.28 + (h(5) - 0.5) * 0.2)) };
}

// the bodies in the order of the shader's flags (female 1, older 2, child 4): base of the neck (y, z), its top, height of the shoulders
const ROW = ['man', 'woman', 'oldman', 'oldwoman', 'boy', 'girl'].map((k) => { const s = skeleton(BODIES[k], 'stand'); return `vec4(${[s.neckBase.y, s.neckBase.z, s.neckTop.y, s.sh[1].y].map((v) => v.toFixed(4)).join(', ')})`; });
export const STANCE_GLSL = /* glsl */`
const vec4 P_NECK[6] = vec4[6](${ROW.join(', ')});
float pA = 0.0, pLive = 0.0, pSide = 1.0, pAmt = 0.0, pYaw = 0.0, pPit = 0.0, pTw = 0.0, pRoll = 0.0;   // the stride; 0 stiff, 1 stands, 2 walks; the stance; then the turn of this point
vec4 pNeck;
float pH1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float pGlance(float ph, float t) { float k = t / (5.0 + 5.0 * pH1(ph)) + 17.0 * pH1(ph + 3.0), i = floor(k), a = pH1(i + ph) * 2.0 - 1.0, b = pH1(i + 1.0 + ph) * 2.0 - 1.0; return mix(a * abs(a), b * abs(b), smoothstep(0.0, 0.11, fract(k))); }   // looks somewhere, stays, looks elsewhere
void pStance(vec4 a, vec4 b, float y, float t) {
  pA = a.z; if (a.z >= 0.0 && a.z < 0.9) return;
  pNeck = P_NECK[int(clamp(b.z + 0.5, 0.0, 5.0))]; float g = t > 0.0 ? pGlance(a.x, t) : 0.0, yaw, pit = 0.0, tw;
  if (a.z < 0.0) {
    float c = -a.z - 1.0; pSide = mod(c, 2.0) * 2.0 - 1.0; c = floor(c / 2.0); pAmt = mod(c, 8.0) / 7.0; c = floor(c / 8.0); yaw = (mod(c, 64.0) / 63.0 * 2.0 - 1.0) * ${YAW.toFixed(2)}; c = floor(c / 64.0);
    pit = mix(${PIT[0].toFixed(2)}, ${PIT[1].toFixed(2)}, mod(c, 16.0) / 15.0); tw = (floor(c / 16.0) / 15.0 * 2.0 - 1.0) * ${TW.toFixed(2)}; pLive = 1.0; pA = 0.0;
    if (abs(yaw) + abs(pit) > 0.04) yaw += 0.30 * g; pAmt *= 1.0 + 0.12 * sin(t * 0.45 + a.x); pRoll = -pSide * 0.05 * pAmt;
  } else { pA = a.z - 1.0; pLive = 2.0; tw = 0.28 * pA * cos(a.x + t * a.y - 0.25); yaw = 0.35 * g; }
  float up = smoothstep(a.w * 0.98, pNeck.w, y), hd = smoothstep(pNeck.x + 0.008, pNeck.z + 0.03, y);
  pTw = tw * up * (1.0 - hd) + yaw * hd; pPit = pit * hd; pRoll *= hd;
}
vec3 pTurn(vec3 v) { float c = cos(pPit), s = sin(pPit); v = vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); c = cos(pRoll); s = sin(pRoll); v = vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z); c = cos(pTw); s = sin(pTw); return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }
// the arms of one who stands hang each a little differently
void pArms(vec4 sw, float ph) { if (pLive < 0.5 || pLive > 1.5 || sw.y < 2.5 || sw.y > 4.5) return; float r = pH1(ph + sign(sw.x) * 2.7); pA1 = (0.10 * r - 0.09) * abs(sw.x); if (sw.y > 3.5) pA2 = 0.02 + 0.26 * pH1(ph * 1.7 + sign(sw.x)); }
vec3 pStand(vec3 p, float H) {
  if (pLive < 0.5) return p;
  float zc = mix(0.0, pNeck.y, smoothstep(H, pNeck.x, p.y)), yc = pNeck.x + 0.035, k = step(pNeck.x - 0.02, p.y); vec3 o = vec3(0.0, yc * k, zc); float y0 = p.y;
  if (pTw != 0.0 || pPit != 0.0 || pRoll != 0.0) p = pTurn(p - o) + o;
  if (pLive > 1.5) return p;
  float h = clamp(y0 / H, 0.0, 1.3), f = 1.0 - min(h, 1.0), w = smoothstep(-0.04, 0.04, -pSide * p.x), q = H / 0.95, low = smoothstep(1.06, 0.9, h);
  float hip = smoothstep(0.45, 1.0, h) * (1.0 - smoothstep(H * 1.02, H * 1.32, y0)), sh = smoothstep(H * 1.12, pNeck.w, y0) * (1.0 - smoothstep(pNeck.x, pNeck.z, y0));
  // the hips over the leg that bears, the chest back over the middle
  p.x += pSide * pAmt * q * (0.052 * min(h, 1.0) - 0.024 * smoothstep(H, pNeck.w, y0));
  p.y += pAmt * (hip * 0.10 * min(0.0, pSide * p.x - 0.09 * q) - sh * 0.055 * pSide * p.x);
  // the other leg: loose at the knee, its foot forward and out, the toes turned out
  float kn = sin(3.14159 * clamp(h, 0.0, 1.0)); p.z += q * (0.034 * smoothstep(0.95 * H, pNeck.w, y0) - 0.044 * kn * low);   // (the figures are made with knees a little bent and the chest held back: straight legs, the chest over them)
  w *= low * pAmt * q;
  p.z += w * (0.046 * kn * sqrt(kn) + 0.050 * f); p.x -= pSide * w * (0.030 * f + 0.22 * p.z * smoothstep(0.17, 0.05, y0));
  return p;
}
`;
