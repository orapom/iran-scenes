// Astronomy for the shared sky: where the sun, the moon and the bright planets stand for a place and a moment, the
// moon's phase, and the sidereal time that turns the stars. Low-precision formulas (the sun to ~0.01°, the moon to
// ~0.3°, the planets to a few arcminutes over 1800-2050): far finer than a screen pixel at these distances.
//
//   import { bodies, localToUtc, utcOffset } from './astro.js';
//   const b = bodies(Date.UTC(2026, 2, 20, 9, 0), 35.68, 51.42);
//   b.sun.alt, b.sun.az (degrees; az from north through east), b.moon.illum (0..1), b.moon.age (days), b.lst (degrees)
const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const n360 = (x) => ((x % 360) + 360) % 360;

// ---------------------------------------------------------------- local time
// Standard offsets from UTC (hours) by country (places.js: `country`, Iran when absent). Iran has kept +3:30 all year
// since 2022. Three countries still move their clocks in summer: an approximate rule (late March or April to late October).
const TZ = { IR: 3.5, AF: 4.5, AE: 4, AM: 4, AZ: 4, GE: 4, IN: 5.5, PK: 5, TJ: 5, TM: 5, UZ: 5, KZ: 5, IQ: 3, SA: 3, SY: 3, YE: 3, TR: 3, RU: 3, CN: 8, EG: 2, LB: 2, PS: 2 };
const DST = { EG: [4, 5], LB: [3, 0], PS: [3, 6] };   // month the summer time starts (its last <weekday>), weekday
const lastDow = (y, m, dow) => { const d = new Date(Date.UTC(y, m, 0)); return d.getUTCDate() - ((d.getUTCDay() - dow + 7) % 7); };
export function utcOffset(country = 'IR', utcMs = Date.now()) {
  const base = TZ[country] ?? 3.5, r = DST[country];
  if (!r) return base;
  const y = new Date(utcMs).getUTCFullYear();
  const a = Date.UTC(y, r[0] - 1, lastDow(y, r[0], r[1])), b = Date.UTC(y, 9, lastDow(y, 10, r[1]));
  return utcMs >= a && utcMs < b ? base + 1 : base;
}
// 'YYYY-MM-DD' and minutes after local midnight → UTC ms (and back)
export function localToUtc(date, minutes, country) {
  const [y, m, d] = date.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d, 0, 0) + minutes * 60000;
  return guess - utcOffset(country, guess - utcOffset(country, guess) * 3600000) * 3600000;
}
export function utcToLocal(ms, country) {
  const t = new Date(ms + utcOffset(country, ms) * 3600000);
  const p = (n) => String(n).padStart(2, '0');
  return { date: `${t.getUTCFullYear()}-${p(t.getUTCMonth() + 1)}-${p(t.getUTCDate())}`, minutes: t.getUTCHours() * 60 + t.getUTCMinutes() + t.getUTCSeconds() / 60 };
}

// ---------------------------------------------------------------- the sky's clockwork
export const daysJ2000 = (ms) => ms / 86400000 + 2440587.5 - 2451545.0;
const obliquity = (d) => 23.439291 - 3.563e-7 * d;
export const gmst = (d) => n360(280.46061837 + 360.98564736629 * d);   // degrees

function eclToEq(lon, lat, d) {
  const e = obliquity(d) * RAD, l = lon * RAD, b = lat * RAD;
  const x = Math.cos(b) * Math.cos(l), y = Math.cos(b) * Math.sin(l) * Math.cos(e) - Math.sin(b) * Math.sin(e), z = Math.cos(b) * Math.sin(l) * Math.sin(e) + Math.sin(b) * Math.cos(e);
  return { ra: n360(Math.atan2(y, x) * DEG), dec: Math.asin(z) * DEG };
}
export function sunEcl(d) {
  const g = n360(357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  return { lon: n360(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)), lat: 0, dist: 1.00014 - 0.01671 * Math.cos(g) - 0.00014 * Math.cos(2 * g) };
}
export function moonEcl(d) {
  const Lp = 218.316 + 13.176396 * d, Mp = (134.963 + 13.064993 * d) * RAD, F = (93.272 + 13.229350 * d) * RAD;
  const D = (297.850 + 12.190749 * d) * RAD, M = (357.529 + 0.98560028 * d) * RAD;
  const lon = Lp + 6.289 * Math.sin(Mp) + 1.274 * Math.sin(2 * D - Mp) + 0.658 * Math.sin(2 * D) + 0.214 * Math.sin(2 * Mp)
    - 0.186 * Math.sin(M) - 0.114 * Math.sin(2 * F) + 0.059 * Math.sin(2 * D - 2 * Mp) + 0.057 * Math.sin(2 * D - M - Mp)
    + 0.053 * Math.sin(2 * D + Mp) + 0.046 * Math.sin(2 * D - M) - 0.041 * Math.sin(M - Mp) - 0.035 * Math.sin(D) - 0.030 * Math.sin(M + Mp);
  const lat = 5.128 * Math.sin(F) + 0.281 * Math.sin(Mp + F) + 0.278 * Math.sin(Mp - F) + 0.173 * Math.sin(2 * D - F) + 0.055 * Math.sin(2 * D - Mp + F) + 0.046 * Math.sin(2 * D - Mp - F);
  const dist = 385001 - 20905 * Math.cos(Mp) - 3699 * Math.cos(2 * D - Mp) - 2956 * Math.cos(2 * D) - 570 * Math.cos(2 * Mp);
  return { lon: n360(lon), lat, dist };
}

// planets: Keplerian elements at J2000 and their change per century (a AU, e, I, L, long. of perihelion, node; degrees)
const PL = {
  mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081, -0.42],
  venus: [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418, -4.40],
  earth: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0, 0],
  mars: [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343, -1.52],
  jupiter: [5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106, -9.40],
  saturn: [9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794, -8.88],
};
function helio(k, T) {
  const p = PL[k], a = p[0] + p[1] * T, e = p[2] + p[3] * T, I = (p[4] + p[5] * T) * RAD, L = p[6] + p[7] * T, w = p[8] + p[9] * T, O = p[10] + p[11] * T;
  const M = n360(L - w) * RAD, om = (w - O) * RAD, Or = O * RAD;
  let E = M + e * Math.sin(M); for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const co = Math.cos(om), so = Math.sin(om), cO = Math.cos(Or), sO = Math.sin(Or), cI = Math.cos(I), sI = Math.sin(I);
  return [(co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp, (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp, so * sI * xp + co * sI * yp];
}
export function planets(d) {
  const T = d / 36525, E = helio('earth', T), out = [];
  for (const k of ['mercury', 'venus', 'mars', 'jupiter', 'saturn']) {
    const h = helio(k, T), x = h[0] - E[0], y = h[1] - E[1], z = h[2] - E[2];
    const r = Math.hypot(...h), D = Math.hypot(x, y, z);
    const lon = Math.atan2(y, x) * DEG, lat = Math.asin(z / D) * DEG;
    let mag = PL[k][12] + 5 * Math.log10(r * D);
    if (k === 'venus') { const cosi = (r * r + D * D - 1) / (2 * r * D), i = Math.acos(Math.max(-1, Math.min(1, cosi))) * DEG; mag += 0.0009 * i + 2.39e-4 * i * i - 6.5e-7 * i * i * i; }
    out.push({ name: k, mag, ...eclToEq(lon, lat, d) });
  }
  return out;
}

// ---------------------------------------------------------------- to the observer's sky
export function horizontal(ra, dec, lat, lst) {
  const H = (lst - ra) * RAD, d = dec * RAD, p = lat * RAD;
  const up = Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H);
  const east = -Math.cos(d) * Math.sin(H), north = Math.cos(p) * Math.sin(d) - Math.sin(p) * Math.cos(d) * Math.cos(H);
  return { alt: Math.asin(Math.max(-1, Math.min(1, up))) * DEG, az: n360(Math.atan2(east, north) * DEG) };
}
// how much the air lifts a body near the horizon (degrees; Saemundsson), so the sun sets ~2 minutes later
export const refraction = (alt) => alt < -1.5 ? 0 : 1.02 / Math.tan((alt + 10.3 / (alt + 5.11)) * RAD) / 60;

// Everything for one moment and place. ms: UTC milliseconds; lat, lon: degrees (east positive).
export function bodies(ms, lat, lon) {
  const d = daysJ2000(ms), lst = n360(gmst(d) + lon);
  const se = sunEcl(d), me = moonEcl(d);
  const sq = eclToEq(se.lon, 0, d), mq = eclToEq(me.lon, me.lat, d);
  const sun = horizontal(sq.ra, sq.dec, lat, lst), moon = horizontal(mq.ra, mq.dec, lat, lst);
  // the moon is close: seen from the ground (not the earth's centre) it stands lower by up to a degree
  const par = Math.asin(6378.14 / me.dist) * DEG;
  moon.alt -= par * Math.cos(moon.alt * RAD);
  sun.alt += refraction(sun.alt); moon.alt += refraction(moon.alt);
  // phase: elongation from the sun; age in days through the 29.53-day month; lit fraction
  const elong = Math.acos(Math.cos(me.lat * RAD) * Math.cos((me.lon - se.lon) * RAD)) * DEG;
  const i = Math.atan2(se.dist * 149597870 * Math.sin(elong * RAD), me.dist - se.dist * 149597870 * Math.cos(elong * RAD)) * DEG;
  const cyc = n360(me.lon - se.lon) / 360;
  Object.assign(sun, { ...sq, dist: se.dist });
  Object.assign(moon, { ...mq, dist: me.dist, elong, illum: (1 + Math.cos(i * RAD)) / 2, phase: cyc, age: cyc * 29.530589, waxing: cyc < 0.5 });
  return { sun, moon, lst, d };
}

// the moon's phase as words, for the date control
export function phaseName(cyc) {
  const k = Math.round(n360(cyc * 360) / 45) % 8;
  return [
    { fa: 'ماه نو', en: 'New moon' }, { fa: 'هلال رو به افزایش', en: 'Waxing crescent' }, { fa: 'تربیع اول', en: 'First quarter' }, { fa: 'ماه رو به بدر', en: 'Waxing gibbous' },
    { fa: 'ماه کامل', en: 'Full moon' }, { fa: 'ماه رو به کاهش', en: 'Waning gibbous' }, { fa: 'تربیع دوم', en: 'Last quarter' }, { fa: 'هلال رو به کاهش', en: 'Waning crescent' },
  ][k];
}

// the sun's height through a local day (for the timeline's colours): [minute, alt] every `step` minutes
export function sunDay(date, lat, lon, country, step = 10) {
  const out = [];
  for (let m = 0; m <= 1440; m += step) out.push([m, bodies(localToUtc(date, m, country), lat, lon).sun.alt]);
  return out;
}
