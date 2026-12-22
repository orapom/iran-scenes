// The state dining hall's own stuffs (white-palace-114, 124, 162, 177): peach drapery with soft folds, deeply cut white plaster, bright burnished gilding, cut glass that
// takes the light of a hundred candles, coloured glass, the canvas of the landscapes, and mirrors that show this room.
import { mk, roomEnv } from '../light.js';
import { stuffs, stuffPaints } from './stuffs.js';
import { rug } from '../props/carpets.js';
import { landscapes, landscapesSteps } from './dining-paintings.js';
import { MIRROR_GLSL } from './dining-shell.js';

export const meta = {
  id: 'saadabad-palace/white-palace-dining-surfaces', name: { fa: 'پرده، گچ و زرکاری سفره‌خانهٔ رسمی', en: 'White Palace: drapery, plaster and gilding of the state dining hall' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/white-palace (114, 124, 162, 177)'],
};
export function* diningPaints() { yield* stuffPaints('dining'); yield* landscapesSteps(); }
export function diningStuffs(env) {
  const M = stuffs(env, { carpet: rug('dining'), canvases: landscapes() });
  return Object.assign(M, {
    hallmirror: mk(env, MIRROR_GLSL),
    curtain: mk(env, 'float w0 = texture2D(uN, vec2(p.x * 0.21, p.y * 0.012)).g, ph = p.x * 39.0 + 7.0 * w0, f = 0.5 + 0.5 * sin(ph); f = mix(f, 0.5 + 0.5 * sin(ph * 2.3 + 1.0), 0.3); c *= 0.62 + 0.42 * f; glow = c * uSky * uDay * 0.10 * f; wrap = 0.45;'),
    whiteplaster: mk(env, 'float h = texture2D(uR, p).r; if (h < 0.10) discard; bumpH = h * 0.11; c *= 0.54 + 0.64 * smoothstep(0.08, 0.85, h); wrap = 0.3;', { bump: true }),
    gilt: mk(env, 'c *= 0.85 + 0.3 * n3; metal = 0.35; ks = 0.8; gl = 20.0;', { spec: true }),
    crystal: mk(env, 'float t = pow(1.0 - abs(dot(N, normalize(uEye - vP))), 1.5), s = h11(floor(gl_FragCoord.xy * 0.33) + floor(vP.xz * 90.0)), hi = smoothstep(2.4, 3.0, vP.y); c = mix(vec3(0.42, 0.42, 0.42), vec3(1.0), t); ks = 1.3; gl = 24.0; mir = 1.0; glow = uLamp * (0.10 + 0.5 * step(0.84, s) + 0.18 * t + hi * (0.16 + 0.75 * step(0.68, s)));', { spec: true }),
    clear: mk(env, 'float t = pow(1.0 - abs(dot(N, normalize(uEye - vP))), 1.6), s = h11(floor(vP.xz * 110.0) + floor(vP.y * 70.0)); a = 0.13 + 0.62 * t + 0.22 * step(0.9, s); c = vec3(0.62, 0.64, 0.64); glow = uLamp * 0.12 * step(0.9, s); ks = 1.6; gl = 60.0;', { spec: true, mat: { transparent: true, depthWrite: false } }),
    tinted: mk(env, 'float t = pow(1.0 - abs(dot(N, normalize(uEye - vP))), 1.5), s = h11(floor(vP.xz * 90.0) + floor(vP.y * 60.0)); c *= 0.55 + 0.7 * t; glow = c * uLamp * (0.10 + 0.35 * step(0.8, s)); ks = 1.2; gl = 40.0; mir = 0.8;', { spec: true }),
    canvas: mk(env, 'c *= pow(texture2D(uT, p).rgb, vec3(1.12, 1.08, 1.0)) * vec3(0.80, 0.84, 0.88); ks = 0.08; gl = 22.0; wrap = 0.4;', { tex: landscapes(), spec: true }),
  });
}
export function build() { return diningStuffs(roomEnv({ box: [-3, 0, -3, 3, 5, 3], lamps: [[0, 3, 2, 6]] })).curtain; }
