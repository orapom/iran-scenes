// The museum's polished red floor: what it mirrors is worked out per pixel from the hall's and the portico's own plan (the columns, the white walls, the red ceiling, the bright court before the open front),
// blurred with distance; nothing is drawn twice.
import { H_COLS, yT } from './treasury-plan.js';
import { painted } from './treasury-stone.js';

const f = (x) => Number(x).toFixed(3), X = H_COLS.hall.slice(0, 4).map((c) => c[0]);
export function polishedFloor() {
  const m = painted([0.25, 0.052, 0.036], 'today', 0.3), prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); const a = sh.fragmentShader, b = a.replace('void main() {', `
      vec3 polishSees(vec3 p, vec3 d) {
        bool hall = p.z > 257.0; vec4 R = hall ? vec4(143.93, 159.72, 257.89, 273.48) : vec4(143.75, 159.65, 246.9, 256.33); float top = 6.0;
        float tx = ((d.x > 0.0 ? R.y : R.x) - p.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), tz = ((d.z > 0.0 ? R.w : R.z) - p.z) / (abs(d.z) < 1e-4 ? 1e-4 : d.z), ty = top / max(d.y, 1e-4), t = min(min(tx, tz), ty); float y = d.y * t;
        vec3 c = vec3(0.42, 0.41, 0.385) * (0.75 + 0.25 * smoothstep(0.0, 2.0, y));
        if (ty <= t) c = vec3(0.075, 0.018, 0.018); else if (!hall && tz <= t && d.z < 0.0) c = mix(vec3(0.62, 0.59, 0.54), vec3(0.62, 0.74, 0.92), smoothstep(1.0, 3.5, y));
        float l = max(length(d.xz), 1e-4), best = 1e6; vec2 u = d.xz / l; float slope = d.y / l;
        for (int j = 0; j < 3; j++) { if (!hall && j > 1) break; float cz = hall ? 261.65 + 4.0 * float(j) : 248.7 + 3.7 * float(j);
          for (int i = 0; i < 4; i++) { float cx = i == 0 ? ${f(X[0])} : i == 1 ? ${f(X[1])} : i == 2 ? ${f(X[2])} : ${f(X[3])}; vec2 o = vec2(cx, cz) - p.xz; float s = dot(o, u); if (s < 0.05 || s > best) continue; float h = s * slope, q = length(o - u * s), rr = h < 0.53 ? 0.35 - 0.12 * h : 0.235, k = 1.0 - smoothstep(rr - 0.03 - 0.012 * s, rr + 0.03 + 0.012 * s, q); if (h > 5.6 || k < 0.01) continue; best = s; c = mix(c, h < 0.53 ? vec3(0.24, 0.23, 0.21) : vec3(0.13, 0.022, 0.024), k); } }
        return c;
      }
      void main() {`).replace('#include <aomap_fragment>', `#include <aomap_fragment>
      { vec3 V = normalize(vWp - cameraPosition), a0 = taLoc(vWp), a1 = taLoc(vWp + reflect(V, normalize(vec3(0.004 * sin(vWp.x * 9.0 + vWp.z * 4.0), 1.0, 0.004 * sin(vWp.z * 8.0 - vWp.x * 5.0))))) - a0; float c1 = clamp(-V.y, 0.0, 1.0), F = 0.05 + 0.62 * pow(1.0 - c1, 4.0), wear = 0.75 + 0.35 * texture2D(nTex, vWp.xz * 0.23).r;
        a0.y = 0.0; reflectedLight.indirectSpecular = polishSees(a0, a1) * F * wear * mix(1.0, 0.05, clamp(taNight, 0.0, 1.0)); }`);
    if (!b.includes('polishSees(a0')) throw new Error('museum-floor: the shared light has changed its shape'); sh.fragmentShader = b;
  };
  m.customProgramCacheKey = () => ck.call(m) + '-polish'; return m;
}
export const meta = {
  id: 'persepolis-site/museum-floor', name: { fa: 'کف صیقلی موزه', en: 'The museum\'s polished floor' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'],
};
export function build() { return polishedFloor(); }
