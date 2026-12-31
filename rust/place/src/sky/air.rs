// The air's colours by the sun's height: src/lib/sky/atmosphere.js. Colours in light's own numbers.
use super::astro::*; use crate::math::*;
pub type C = V3;
pub fn mixc(a: C, b: C, k: f64) -> C { [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] }
pub fn by(a: C, b: C) -> C { [a[0] * b[0], a[1] * b[1], a[2] * b[2]] }
pub fn mixf(a: f64, b: f64, k: f64) -> f64 { (1. - k) * a + k * b }
pub fn smooth(a: f64, b: f64, x: f64) -> f64 { let t = ((x - a) / (b - a)).clamp(0., 1.); t * t * (3. - 2. * t) }
pub fn table(t: &[(f64, u32)], a: f64) -> C { if a <= t[0].0 { return hex(t[0].1); } for w in t.windows(2) { if a <= w[1].0 { return mixc(hex(w[0].1), hex(w[1].1), (a - w[0].0) / (w[1].0 - w[0].0)); } } hex(t[t.len() - 1].1) }
fn nums(t: &[(f64, f64)], a: f64) -> f64 { if a <= t[0].0 { return t[0].1; } for w in t.windows(2) { if a <= w[1].0 { return w[0].1 + (w[1].1 - w[0].1) * (a - w[0].0) / (w[1].0 - w[0].0); } } t[t.len() - 1].1 }
const A: [f64; 13] = [-90., -17., -13., -10., -7., -4.5, -2., 0., 2.5, 6., 12., 22., 90.];
const S1: [u32; 13] = [0x05080f, 0x05080f, 0x070c1a, 0x0b1529, 0x152645, 0x25406f, 0x3a5888, 0x48689c, 0x5a80b6, 0x6290c8, 0x6396d1, 0x5f93d3, 0x5f93d3];
const S2: [u32; 13] = [0x0b1424, 0x0b1424, 0x0f1a30, 0x152643, 0x273c69, 0x4b6093, 0x7085ab, 0x8c9cba, 0xa0b2cb, 0xa6bfd9, 0xa4c3e3, 0x9fc1e6, 0x9fc1e6];
const S3: [u32; 13] = [0x13233a, 0x13233a, 0x1a2a44, 0x26365a, 0x4a5684, 0x9a8098, 0xd49a86, 0xeab08a, 0xeec8a2, 0xe8d8c2, 0xe0e3e2, 0xdbe6ee, 0xdbe6ee];
const W: [f64; 9] = [-9., -5., -2., 0., 3., 6., 10., 15., 90.]; const W2: [u32; 9] = [0x5a5868, 0x86808a, 0xb1a9a0, 0xccc4ad, 0xd2d3ca, 0xc2cfd8, 0xb0c9e2, 0xa2c2e4, 0xa2c2e4]; const W3: [u32; 9] = [0xb08468, 0xcf9668, 0xe6a86b, 0xf2bd7c, 0xf4d2a2, 0xeeddc0, 0xe8e4d8, 0xdfe4e6, 0xdfe4e6]; const WK: [f64; 9] = [0., 0.45, 0.85, 1., 1., 0.8, 0.35, 0., 0.];
const G: [f64; 9] = [-14., -10., -6., -3., 0., 3., 8., 18., 90.]; const GC: [u32; 9] = [0x2a2440, 0x3c2c4a, 0xa85a44, 0xee7e3c, 0xffa04c, 0xffc070, 0xffd8a0, 0xfff0d8, 0xfff4e4]; const GK: [f64; 9] = [0., 0.12, 0.3, 0.5, 0.6, 0.45, 0.22, 0.08, 0.05]; const GW: [f64; 9] = [0.1, 0.12, 0.14, 0.16, 0.18, 0.2, 0.24, 0.3, 0.3];
const GRADE: [(f64, u32); 11] = [(-90., 0xffffff), (-12., 0xffffff), (-7., 0xc4cce8), (-4., 0xc6c8de), (-1.5, 0xd6c8d0), (0.5, 0xecd2bc), (3., 0xfcd8b4), (7., 0xffe4c8), (14., 0xfff4e6), (24., 0xffffff), (90., 0xffffff)];
const SUN: [(f64, u32); 8] = [(-2., 0xff5a20), (0., 0xff7a34), (2., 0xffa25a), (5., 0xffc88a), (10., 0xffe2b8), (20., 0xfff1d6), (40., 0xfff6e6), (90., 0xfff8ea)];
fn t2<const N: usize>(a: &[f64; N], c: &[u32; N]) -> [(f64, u32); N] { std::array::from_fn(|i| (a[i], c[i])) } fn n2<const N: usize>(a: &[f64; N], c: &[f64; N]) -> [(f64, f64); N] { std::array::from_fn(|i| (a[i], c[i])) }
#[derive(Clone, Copy, Default)]
pub struct Air { pub sky1: C, pub sky2: C, pub sky3: C, pub glow: C, pub grade: C, pub sun: C, pub sun2: C, pub sun3: C, pub sunk: f64, pub glowk: f64, pub gloww: f64, pub belt: f64, pub night: f64, pub moonlight: f64, pub exposure: f64 }
pub fn night_of(a: f64) -> f64 { smooth(3., -9., a) }
pub fn air(b: &Bodies, tint: C, haze: f64) -> Air {
    let a = b.sun.alt; let mut o = Air { sky1: table(&t2(&A, &S1), a), sky2: table(&t2(&A, &S2), a), sky3: table(&t2(&A, &S3), a), ..Default::default() }; let ml = if b.moon.alt < -1. { 0. } else { b.illum.powf(1.5) * smooth(-1., 25., b.moon.alt) }; let n = night_of(a);
    if n > 0. { let k = n * (0.82 + 0.42 * ml); o.sky1 = mul(o.sky1, mixf(1., k, n)); o.sky2 = mul(o.sky2, mixf(1., k, n)); o.sky3 = mul(o.sky3, mixf(1., k * 1.04, n)); }
    if haze > 0. { let h = haze * (1. - 0.6 * n); o.sky3 = mixc(o.sky3, mul(tint, mixf(1., 0.12, n)), 0.75 * h); o.sky2 = mixc(o.sky2, mul(tint, mixf(0.95, 0.1, n)), 0.55 * h); o.sky1 = mixc(o.sky1, mul(tint, mixf(0.85, 0.06, n)), 0.28 * h); }
    o.sun2 = table(&t2(&W, &W2), a); o.sun3 = table(&t2(&W, &W3), a); o.sunk = nums(&n2(&W, &WK), a); if haze > 0. { o.sun2 = mixc(o.sun2, mul(tint, 0.9), 0.3 * haze * (1. - n)); o.sun3 = mixc(o.sun3, tint, 0.2 * haze * (1. - n)); }
    o.glow = table(&t2(&G, &GC), a); o.glowk = nums(&n2(&G, &GK), a) * (1. + 0.5 * haze); o.gloww = nums(&n2(&G, &GW), a); o.grade = table(&GRADE, a); if n > 0. { o.grade = mul(o.grade, mixf(1., 0.78 + 0.22 * ml, n)); } o.sun = table(&SUN, a);
    o.belt = smooth(2.5, -1., a) * smooth(-8., -3., a); o.night = n; o.moonlight = ml; o.exposure = 1. - 0.05 * smooth(2., -4., a) * (1. - smooth(-6., -12., a)) - 0.1 * n * (1. - ml); o
}
