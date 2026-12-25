// Bodies: proportions of real people (metres), from anthropometric averages: an adult man ~1.75 m, an adult woman
// ~1.62 m, older people a little shorter and stooped, a child of about eight ~1.28 m with a larger head for its size.
// Torso cross-sections `sec` are [t, half-width, front, back, squareness] at fractions t of the length T from the
// pelvis centre (t = 0, hip level) to the base of the neck (t = 1); below 0 is the seat and crotch.

const man = {
  key: 'man', sex: 'm', age: 'adult', H: 1.75,
  ankleH: 0.075, shin: 0.43, thigh: 0.45, hipHalf: 0.088, pelvisUp: 0.035, T: 0.5,
  sec: [[-0.15, 0.10, 0.06, 0.07, 2], [-0.07, 0.152, 0.085, 0.10, 2.2], [0, 0.165, 0.095, 0.112, 2.3], [0.12, 0.155, 0.10, 0.094, 2.2],
    [0.26, 0.146, 0.102, 0.086, 2.2], [0.45, 0.151, 0.112, 0.094, 2.25], [0.64, 0.161, 0.119, 0.102, 2.3], [0.8, 0.165, 0.1, 0.095, 2.35],
    [0.87, 0.153, 0.078, 0.08, 2.5], [0.93, 0.122, 0.066, 0.071, 2.2], [0.97, 0.085, 0.06, 0.066, 2.1], [1.0, 0.064, 0.056, 0.061, 2]],
  bust: 0, belly: 0,
  shoulder: 0.183, neck: 0.075, neckR: [0.057, 0.054, 0.06],
  head: { hw: 0.077, hh: 0.118, hd: 0.1 },
  upper: 0.31, fore: 0.255, hand: { len: 0.19, w: 0.086, th: 0.028 },
  foot: { len: 0.265, w: 0.098 },
  armR: 1, legR: 1, thighR: 1, stoop: 0, neckFwd: 0,
};
const woman = {
  ...man, key: 'woman', sex: 'f', H: 1.62,
  ankleH: 0.068, shin: 0.4, thigh: 0.42, hipHalf: 0.085, pelvisUp: 0.035, T: 0.465,
  sec: [[-0.15, 0.11, 0.064, 0.076, 2], [-0.07, 0.168, 0.086, 0.112, 2.2], [0, 0.178, 0.092, 0.122, 2.3], [0.12, 0.158, 0.096, 0.098, 2.2],
    [0.27, 0.13, 0.09, 0.08, 2.2], [0.45, 0.138, 0.102, 0.084, 2.3], [0.6, 0.142, 0.11, 0.09, 2.3], [0.78, 0.149, 0.088, 0.087, 2.35],
    [0.87, 0.139, 0.07, 0.074, 2.5], [0.93, 0.11, 0.06, 0.064, 2.2], [0.97, 0.076, 0.054, 0.058, 2.1], [1.0, 0.056, 0.05, 0.054, 2]],
  bust: 0.034, belly: 0,
  shoulder: 0.165, neck: 0.078, neckR: [0.049, 0.046, 0.052],
  head: { hw: 0.073, hh: 0.112, hd: 0.095 },
  upper: 0.285, fore: 0.235, hand: { len: 0.175, w: 0.077, th: 0.025 },
  foot: { len: 0.24, w: 0.088 },
  armR: 0.86, legR: 0.95, thighR: 1.08,
};
const oldman = { ...man, key: 'oldman', age: 'older', H: 1.71, T: 0.49, stoop: 0.22, neckFwd: 0.18, belly: 0.025, armR: 0.95, legR: 0.94 };
const oldwoman = { ...woman, key: 'oldwoman', age: 'older', H: 1.57, T: 0.45, stoop: 0.26, neckFwd: 0.2, belly: 0.03, thighR: 1.12 };
const kid = (k) => ({
  ...man, key: k, sex: k === 'girl' ? 'f' : 'm', age: 'child', H: 1.28,
  ankleH: 0.05, shin: 0.3, thigh: 0.32, hipHalf: 0.064, pelvisUp: 0.026, T: 0.37,
  sec: man.sec.map(([t, w, f, b, n]) => [t, w * 0.72, f * 0.74, b * 0.72, n]),
  shoulder: 0.132, neck: 0.055, neckR: [0.04, 0.038, 0.043],
  head: { hw: 0.07, hh: 0.105, hd: 0.09 },
  upper: 0.215, fore: 0.178, hand: { len: 0.135, w: 0.062, th: 0.022 },
  foot: { len: 0.19, w: 0.074 },
  armR: 0.7, legR: 0.7, thighR: 1,
});
export const BODIES = { man, woman, oldman, oldwoman, boy: kid('boy'), girl: kid('girl') };

// the torso cross-section at t, as a function of the angle (0 = front); the bust adds two soft lobes in front
export function torsoSec(b, t) {
  const S = b.sec; let i = 0;
  while (i < S.length - 2 && t > S[i + 1][0]) i++;
  const A = S[i], B = S[i + 1], f = Math.min(1, Math.max(0, (t - A[0]) / (B[0] - A[0])));
  // smooth through the rows (monotone cubic: no ledge at a row, no overshoot)
  const P = S[i - 1], N = S[i + 2], h = B[0] - A[0], at = (q) => {
    const m = (B[q] - A[q]) / h, m0 = P ? (A[q] - P[q]) / (A[0] - P[0]) : m, m2 = N ? (N[q] - B[q]) / (N[0] - B[0]) : m, a = m0 * m > 0 ? 2 * m0 * m / (m0 + m) : 0, c = m * m2 > 0 ? 2 * m * m2 / (m + m2) : 0, g = f * f, k = g * f;
    return (2 * k - 3 * g + 1) * A[q] + (k - 2 * g + f) * h * a + (3 * g - 2 * k) * B[q] + (k - g) * h * c;
  };
  const w = at(1), fr = at(2), bk = at(3), n = at(4);
  const bust = b.bust * Math.exp(-(((t - 0.52) / 0.11) ** 2)), belly = b.belly * Math.exp(-(((t - 0.18) / 0.14) ** 2));
  return (th) => {
    const s = Math.abs(Math.sin(th)), c = Math.cos(th), d = c > 0 ? fr + belly * c : bk;
    let r = 1 / Math.pow(Math.pow(s / w, n) + Math.pow(Math.abs(c) / d, n), 1 / n);
    if (bust && c > 0) r += bust * Math.exp(-(((Math.abs(th > Math.PI ? th - 2 * Math.PI : th) - 0.5) / 0.32) ** 2)) * c;
    return r;
  };
}

// limb thickness (radius by arc length s along the limb and angle), for the body and, with `ease`, for clothes over it
export function legProf(b, s, th, ease = 0) {
  const l1 = b.thigh, R = b.legR;
  let w, fr, bk;
  if (s < l1) {
    const f = s / l1, k = b.thighR;
    w = (0.085 - 0.033 * f ** 0.9) * k; fr = (0.08 - 0.026 * f) * k; bk = (0.088 - 0.038 * f) * k;
  } else {
    const g = Math.min(1.2, (s - l1) / b.shin), calf = Math.exp(-(((g - 0.28) / 0.2) ** 2));
    w = 0.05 - 0.019 * g + 0.008 * calf; fr = 0.05 - 0.017 * g; bk = 0.046 - 0.012 * g + 0.022 * calf;
  }
  fr += 0.006 * Math.exp(-(((s - l1) / 0.035) ** 2));   // the kneecap
  const c = Math.cos(th), sn = Math.abs(Math.sin(th)), d = c > 0 ? fr : bk;
  return (1 / Math.sqrt((sn / w) ** 2 + (c / d) ** 2)) * R + ease;
}
export function armProf(b, s, th, ease = 0) {
  const l1 = b.upper, R = b.armR;
  let w, fr, bk;
  if (s < l1) {
    const f = Math.max(0, s / l1), del = Math.exp(-(((f - 0.1) / 0.22) ** 2));
    w = 0.044 - 0.009 * f + 0.008 * del; fr = 0.043 - 0.008 * f + 0.006 * del + 0.005 * Math.exp(-(((f - 0.55) / 0.2) ** 2)); bk = 0.046 - 0.01 * f + 0.004 * del;
  } else {
    const g = Math.min(1.1, (s - l1) / b.fore);
    w = 0.036 - 0.007 * g ** 1.2 + 0.006 * Math.exp(-(((g - 0.22) / 0.2) ** 2)); fr = 0.034 - 0.011 * g; bk = 0.036 - 0.012 * g;
  }
  const c = Math.cos(th), sn = Math.abs(Math.sin(th)), d = c > 0 ? fr : bk;
  return (1 / Math.sqrt((sn / w) ** 2 + (c / d) ** 2)) * R + ease;
}
// the same arm in a sleeve: cloth does not follow the muscles, it hangs from the shoulder to the elbow and on to the cuff in one line
export function sleeveProf(b, s, th, ease = 0) {
  const l1 = b.upper, hang = (s < l1 ? 0.0475 - 0.0065 * Math.max(0, s / l1) : 0.041 - 0.011 * Math.min(1.1, (s - l1) / b.fore)) * b.armR;
  return Math.max(armProf(b, s, th), hang * Math.min(1, Math.max(0, s / (0.2 * l1)))) + ease;
}
