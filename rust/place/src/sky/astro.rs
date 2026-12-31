// Where the sun, the moon and the planets stand: src/lib/sky/astro.js, step for step. Angles in degrees.
pub const RAD: f64 = std::f64::consts::PI / 180.0; pub const DEG: f64 = 180.0 / std::f64::consts::PI;
pub fn n360(x: f64) -> f64 { x.rem_euclid(360.0) }
#[derive(Clone, Copy, Default)] pub struct Body { pub alt: f64, pub az: f64 }
#[derive(Clone, Copy, Default)] pub struct Bodies { pub sun: Body, pub moon: Body, pub illum: f64, pub lst: f64, pub d: f64 }
// days since 1 January 1970 of a date in the common calendar, and back
pub fn days(y: i64, m: i64, d: i64) -> i64 { let y = if m <= 2 { y - 1 } else { y }; let e = y.div_euclid(400); let n = y - e * 400; let q = (153 * (m + if m > 2 { -3 } else { 9 }) + 2) / 5 + d - 1; e * 146097 + n * 365 + n / 4 - n / 100 + q - 719468 }
pub fn ymd(z: i64) -> (i64, i64, i64) { let z = z + 719468; let e = z.div_euclid(146097); let o = z - e * 146097; let n = (o - o / 1460 + o / 36524 - o / 146096) / 365; let q = o - (365 * n + n / 4 - n / 100); let p = (5 * q + 2) / 153; let m = if p < 10 { p + 3 } else { p - 9 }; (n + e * 400 + (m <= 2) as i64, m, q - (153 * p + 2) / 5 + 1) }
fn ob(d: f64) -> f64 { 23.439291 - 3.563e-7 * d }
fn ecl(lon: f64, lat: f64, d: f64) -> (f64, f64) { let (e, l, b) = (ob(d) * RAD, lon * RAD, lat * RAD); let (x, y, z) = (b.cos() * l.cos(), b.cos() * l.sin() * e.cos() - b.sin() * e.sin(), b.cos() * l.sin() * e.sin() + b.sin() * e.cos()); (n360(y.atan2(x) * DEG), z.asin() * DEG) }
fn sun(d: f64) -> (f64, f64) { let g = n360(357.529 + 0.98560028 * d) * RAD; let q = 280.459 + 0.98564736 * d; (n360(q + 1.915 * g.sin() + 0.020 * (2.0 * g).sin()), 1.00014 - 0.01671 * g.cos() - 0.00014 * (2.0 * g).cos()) }
fn moon(d: f64) -> (f64, f64, f64) {
    let lp = 218.316 + 13.176396 * d; let p = (134.963 + 13.064993 * d) * RAD; let f = (93.272 + 13.229350 * d) * RAD; let e = (297.850 + 12.190749 * d) * RAD; let m = (357.529 + 0.98560028 * d) * RAD; let s = f64::sin; let c = f64::cos;
    let lon = lp + 6.289 * s(p) + 1.274 * s(2. * e - p) + 0.658 * s(2. * e) + 0.214 * s(2. * p) - 0.186 * s(m) - 0.114 * s(2. * f) + 0.059 * s(2. * e - 2. * p) + 0.057 * s(2. * e - m - p) + 0.053 * s(2. * e + p) + 0.046 * s(2. * e - m) - 0.041 * s(m - p) - 0.035 * s(e) - 0.030 * s(m + p);
    let lat = 5.128 * s(f) + 0.281 * s(p + f) + 0.278 * s(p - f) + 0.173 * s(2. * e - f) + 0.055 * s(2. * e - p + f) + 0.046 * s(2. * e - p - f);
    (n360(lon), lat, 385001. - 20905. * c(p) - 3699. * c(2. * e - p) - 2956. * c(2. * e) - 570. * c(2. * p))
}
fn horizontal((ra, dec): (f64, f64), lat: f64, lst: f64) -> Body { let (h, d, p) = ((lst - ra) * RAD, dec * RAD, lat * RAD); let up = p.sin() * d.sin() + p.cos() * d.cos() * h.cos(); let (e, n) = (-d.cos() * h.sin(), p.cos() * d.sin() - p.sin() * d.cos() * h.cos()); Body { alt: up.clamp(-1., 1.).asin() * DEG, az: n360(e.atan2(n) * DEG) } }
fn refraction(a: f64) -> f64 { if a < -1.5 { 0.0 } else { 1.02 / ((a + 10.3 / (a + 5.11)) * RAD).tan() / 60.0 } }
// day: days since 1970; minutes after midnight; zone: hours from Greenwich
pub fn bodies(day: i64, minutes: f64, zone: f64, lat: f64, lon: f64) -> Bodies {
    let d = day as f64 + (minutes / 60.0 - zone) / 24.0 + 2440587.5 - 2451545.0; let lst = n360(280.46061837 + 360.98564736629 * d + lon); let (sl, sd) = sun(d); let (ml, mb, md) = moon(d);
    let mut s = horizontal(ecl(sl, 0.0, d), lat, lst); let mut m = horizontal(ecl(ml, mb, d), lat, lst); m.alt -= (6378.14 / md).asin() * DEG * (m.alt * RAD).cos(); s.alt += refraction(s.alt); m.alt += refraction(m.alt);
    let el = ((mb * RAD).cos() * ((ml - sl) * RAD).cos()).acos(); let i = (sd * 149597870. * el.sin()).atan2(md - sd * 149597870. * el.cos()); Bodies { sun: s, moon: m, illum: (1.0 + i.cos()) / 2.0, lst, d }
}
// (sma, per century, e, i, L, perihelion, node, brightness, B-V)
const PL: [[f64; 13]; 6] = [[0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081, -0.42], [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418, -4.40],
    [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0., 0., 0.], [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343, -1.52],
    [5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106, -9.40], [9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794, -8.88]];
fn helio(p: &[f64; 13], t: f64) -> [f64; 3] {
    let v = |i: usize| p[i] + p[i + 1] * t; let (a, e, i, l, w, o) = (v(0), v(2), v(4) * RAD, v(6), v(8), v(10)); let m = n360(l - w) * RAD; let (om, or) = ((w - o) * RAD, o * RAD); let mut k = m + e * m.sin(); for _ in 0..6 { k -= (k - e * k.sin() - m) / (1. - e * k.cos()); }
    let (x, y) = (a * (k.cos() - e), a * (1. - e * e).sqrt() * k.sin()); let (co, so, c, s, ci, si) = (om.cos(), om.sin(), or.cos(), or.sin(), i.cos(), i.sin()); [(co * c - so * s * ci) * x + (-so * c - co * s * ci) * y, (co * s + so * c * ci) * x + (-so * s + co * c * ci) * y, so * si * x + co * si * y]
}
// Mercury, Venus, Mars, Jupiter, Saturn: (right ascension, height over the equator, brightness)
pub fn planets(d: f64) -> [(f64, f64, f64); 5] {
    let t = d / 36525.; let e = helio(&PL[2], t); [0usize, 1, 3, 4, 5].map(|k| { let h = helio(&PL[k], t); let q = [h[0] - e[0], h[1] - e[1], h[2] - e[2]]; let n = |v: [f64; 3]| (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt(); let (r, dd) = (n(h), n(q)); let mut mag = PL[k][12] + 5. * (r * dd).log10();
        if k == 1 { let i = ((r * r + dd * dd - 1.) / (2. * r * dd)).clamp(-1., 1.).acos() * DEG; mag += 0.0009 * i + 2.39e-4 * i * i - 6.5e-7 * i * i * i; } let q = ecl(q[1].atan2(q[0]) * DEG, (q[2] / dd).asin() * DEG, d); (q.0, q.1, mag) })
}
