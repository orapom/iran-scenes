// The drawing kits: sheet.js (wrap, flower), vault-kit.js (glazed bricks, painted roses) and arabesque.js (scrollwork, medallions, vases, chains).
pub use crate::math::{Rng, PI, TAU, V2, hypot}; pub use crate::paint::*;
pub type C = u32;
pub fn wrap(s: f64, x: f64, y: f64, mut f: impl FnMut(f64, f64)) { for dx in [-s, 0.0, s] { for dy in [-s, 0.0, s] { if x + dx > -s * 0.3 && x + dx < s * 1.3 && y + dy > -s * 0.3 && y + dy < s * 1.3 { f(x + dx, y + dy); } } } }
pub fn flower(g: &mut Pen, x: f64, y: f64, r: f64, n: usize, c1: C, c2: C, rot: f64) {
    g.f(c1); for k in 0..n { let a = rot + k as f64 / n as f64 * PI * 2.0; g.begin(); g.ellipse(x + a.cos() * r * 0.55, y + a.sin() * r * 0.55, r * 0.48, r * 0.26, a, 0.0, TAU); g.fill(); } g.f(c2); g.begin(); g.arc(x, y, r * 0.3, 0.0, TAU); g.fill();
}
pub fn disc(g: &mut Pen, x: f64, y: f64, r: f64, c: C) { g.f(c); g.begin(); g.arc(x, y, r, 0.0, TAU); g.fill(); }

// ---- vault-kit.js
pub const BLK: C = 0x17171d; pub const TUR: C = 0x2b8ea6;
pub fn ton(r: &mut Rng, k: C) -> Ink { let f = 0.78 + r.r() * 0.45; let h_ = (r.r() - 0.5) * 26.0; let q = |v: u32, d: f64| (v as f64 * f + d).min(255.0).max(0.0) as i32; let b = k == BLK; rgb(q(k >> 16, if b { h_ * 0.4 } else { 0.0 }), q(k >> 8 & 255, if b { 0.0 } else { h_ * 0.6 }), q(k & 255, h_)) }
pub fn buff(r: &mut Rng) -> Ink { let v = 0.92 + r.r() * 0.12; rgb((224.0 * v) as i32, (204.0 * v) as i32, (170.0 * v) as i32) }
pub fn brick(r: &mut Rng, k: Option<C>) -> Ink { match k { Some(k) => ton(r, k), None => buff(r) } }
pub fn speckle(g: &mut Pen, w: f64, h_: f64, r: &mut Rng) { let n = w * h_ / 260.0; let mut k = 0.0; while k < n { let c = if r.r() < 0.5 { 0xffffff } else { 0x321e14 }; let a = 0.03 + r.r() * 0.06; g.fa(c, a); let (x, y) = (r.r() * w, r.r() * h_); g.fill_rect(x, y, 2.0, 2.0); k += 1.0; } }
pub fn vrose(g: &mut Pen, x: f64, y: f64, r: f64, rn: &mut Rng, tone: usize) {
    let [a, b, c] = [[0xd9778f, 0xb4405f, 0xf3d3cf], [0xe39aa6, 0xc25872, 0xf8e4da], [0xc65f7c, 0x8f2f4c, 0xeebfc0]][tone % 3];
    g.f(a); g.begin(); for k in 0..=30 { let t = k as f64 / 30.0 * TAU; let q = r * (0.93 + 0.1 * (5.0 * t + x).cos()); g.ln(x + t.cos() * q, y + t.sin() * q); } g.fill();
    g.st(b); g.lw((r * 0.11).max(0.7)); for (q, s) in [(0.72, 0.0), (0.5, 2.0), (0.28, 4.0)] { let o = s + rn.r() * 2.0; g.begin(); g.arc(x, y, r * q, o, o + 4.4); g.stroke(); } disc(g, x - r * 0.12, y - r * 0.12, r * 0.2, c);
}

// ---- arabesque.js
pub mod ink { pub const COBALT: u32 = 0x2c4688; pub const BLUE: u32 = 0x5570ad; pub const SKY: u32 = 0x8fa9cf; pub const CREAM: u32 = 0xece0c4; pub const WHITE: u32 = 0xf4eede; pub const ROSE: u32 = 0xc25a7c; pub const PINK: u32 = 0xe09bab; pub const DEEP: u32 = 0x7d2f4f; pub const GOLD: u32 = 0xd8a83c; pub const OCHRE: u32 = 0xb98a3c; pub const TURQ: u32 = 0x2f98a0; pub const AQUA: u32 = 0x7cc0bd; pub const GREEN: u32 = 0x4f7d52; }
use ink::*;
pub const ROSES: [C; 3] = [ROSE, PINK, DEEP]; pub const PALE: [C; 3] = [PINK, WHITE, ROSE]; pub const GOLDS: [C; 3] = [GOLD, CREAM, OCHRE];
#[derive(Clone, Copy, PartialEq)]
pub struct Pal { pub ground: C, pub stem: &'static [C], pub leaf: &'static [C], pub flower: &'static [[C; 3]], pub small: &'static [C], pub eye: C }
pub const LAV: Pal = Pal { ground: 0xa7a9c4, stem: &[COBALT, WHITE], leaf: &[TURQ, COBALT, WHITE, GREEN], flower: &[ROSES, [WHITE, PINK, ROSE], GOLDS], small: &[WHITE, PINK, COBALT, GOLD], eye: GOLD };
pub const GOLDEN: Pal = Pal { ground: 0xd9c48e, stem: &[COBALT, TURQ], leaf: &[TURQ, BLUE, GREEN, ROSE], flower: &[ROSES, [BLUE, SKY, COBALT], [WHITE, PINK, ROSE]], small: &[ROSE, COBALT, WHITE, TURQ], eye: GOLD };
pub const COBALTS: Pal = Pal { ground: 0x34508f, stem: &[CREAM, GOLD], leaf: &[AQUA, CREAM, SKY, TURQ], flower: &[ROSES, [CREAM, PINK, ROSE], [GOLD, CREAM, ROSE]], small: &[CREAM, PINK, GOLD, AQUA], eye: GOLD };
pub const ROSY: Pal = Pal { ground: 0xb9687c, stem: &[CREAM, COBALT], leaf: &[TURQ, CREAM, COBALT, AQUA], flower: &[[CREAM, PINK, DEEP], [BLUE, SKY, COBALT], [GOLD, CREAM, DEEP]], small: &[CREAM, GOLD, COBALT, PINK], eye: GOLD };
pub const CREAMY: Pal = Pal { ground: 0xe6d9bb, stem: &[COBALT, GREEN], leaf: &[TURQ, GREEN, BLUE, ROSE], flower: &[ROSES, [BLUE, SKY, COBALT], [GOLD, CREAM, ROSE]], small: &[ROSE, COBALT, GOLD, TURQ], eye: GOLD };
pub fn pal(n: &str) -> Pal { match n { "lav" => LAV, "gold" => GOLDEN, "cobalt" => COBALTS, "rose" => ROSY, _ => CREAMY } }

pub fn rose(g: &mut Pen, x: f64, y: f64, r: f64, c: [C; 3], rot: f64) {
    if r < 0.012 { disc(g, x, y, r, c[1]); disc(g, x, y, r * 0.62, c[0]); disc(g, x, y, r * 0.25, c[2]); return; }
    for (n, q, s) in [(7, 0.60, 0.46), (6, 0.40, 0.38), (5, 0.22, 0.28), (3, 0.09, 0.18)] { for i in 0..n { let a = rot + (i as f64 + n as f64 * 0.37) / n as f64 * TAU; let (xx, yy) = (x + a.cos() * r * q, y + a.sin() * r * q); for (k, f, d) in [(1.0, 2, 0.0), (0.9, 1, 0.0), (0.74, 0, 0.14)] { g.f(c[f]); g.begin(); g.ellipse(xx - a.cos() * r * s * d, yy - a.sin() * r * s * d, r * s * 0.78 * k, r * s * k, a, 0.0, TAU); g.fill(); } } }
    disc(g, x, y, r * 0.08, c[2]);
}
pub fn blossom(g: &mut Pen, x: f64, y: f64, r: f64, c1: C, c2: C, n: usize, rot: f64) { g.f(c1); for i in 0..n { let a = rot + i as f64 / n as f64 * TAU; g.begin(); g.arc(x + a.cos() * r * 0.58, y + a.sin() * r * 0.58, r * 0.42, 0.0, TAU); g.fill(); } disc(g, x, y, r * 0.32, c2); }
pub fn leaf(g: &mut Pen, x: f64, y: f64, l: f64, a: f64, c: C) { let (xx, yy, nx, ny) = (x + a.cos() * l, y + a.sin() * l, -a.sin() * l * 0.32, a.cos() * l * 0.32); g.f(c); g.begin(); g.mv(x, y); g.quad((x + xx) / 2.0 + nx, (y + yy) / 2.0 + ny, xx, yy); g.quad((x + xx) / 2.0 - nx, (y + yy) / 2.0 - ny, x, y); g.fill(); }
pub fn scroll(g: &mut Pen, x: f64, y: f64, r: f64, a0: f64, dir: f64, p: &Pal, k: usize) {
    g.st(p.stem[k % p.stem.len()]); g.lw((r * 0.07).max(0.0035)); g.cap(Cap::Round); g.begin(); let at = |t: f64| { let q = r * (1.0 - 0.68 * t); let a = a0 + dir * t * 1.45 * TAU; (x + a.cos() * q, y + a.sin() * q, a) };
    for i in 0..=30 { let q = at(i as f64 / 30.0); if i > 0 { g.ln(q.0, q.1) } else { g.mv(q.0, q.1) } } g.stroke();
    for i in 1..12usize { let q = at(i as f64 / 13.0); leaf(g, q.0, q.1, r * (0.46 - 0.016 * i as f64), q.2 + dir * (PI / 2.0 + if i % 2 == 1 { -0.75 } else { 0.95 }), p.leaf[(i + k) % p.leaf.len()]); }
    for t in [0.22, 0.52, 0.8] { let q = at(t); blossom(g, q.0 + q.2.cos() * r * 0.16, q.1 + q.2.sin() * r * 0.16, r * 0.13, p.small[(k + (t * 10.0) as usize) % p.small.len()], p.eye, 5, q.2); } rose(g, x, y, r * 0.36, p.flower[k % p.flower.len()], a0);
}
pub fn scrolls(g: &mut Pen, x0: f64, y0: f64, x1: f64, y1: f64, r: f64, p: &Pal, seed: usize) {
    let nx = ((x1 - x0) / (2.0 * r)).ceil() as i64 + 1; let ny = ((y1 - y0) / (1.74 * r)).ceil() as i64 + 1; let odd = |j: i64| (j % 2) as f64;
    for j in 0..ny { for i in 0..nx { scroll(g, x0 + (i as f64 + odd(j) / 2.0) * 2.0 * r, y0 + j as f64 * 1.74 * r, r * 0.97, if j % 2 == 1 { 0.5 } else { 0.0 } + (i % 3) as f64 * 2.1, if (i + j) % 2 == 1 { 1.0 } else { -1.0 }, p, i as usize * 3 + j as usize * 5 + seed); } }
    for j in 0..ny { for i in 0..nx { blossom(g, x0 + (i as f64 + 0.5 + odd(j) / 2.0) * 2.0 * r, y0 + (j as f64 + 0.36) * 1.74 * r, r * 0.2, p.small[(i + j) as usize % p.small.len()], p.eye, 6, i as f64); } }
}
pub fn medallion(g: &mut Pen, x: f64, y: f64, w: f64, h_: f64, fill: C, line: C, inner: impl FnOnce(&mut Pen)) {
    let path = |g: &mut Pen| { g.begin(); for i in 0..=96 { let a = i as f64 / 96.0 * TAU; let (s, c) = a.sin_cos(); let cusp = 0.86 + 0.09 * (4.0 * a).cos().abs(); let tip = 0.16 * s.abs().powi(14); g.ln(x + w * c * cusp, y + h_ * s * (cusp + tip)); } g.close(); };
    path(g); g.f(fill); g.fill(); g.save(); g.clip(); inner(g); g.restore(); path(g); g.st(line); g.lw((w.min(h_) * 0.065).min(0.022)); g.stroke();
}
pub fn vase(g: &mut Pen, x: f64, y: f64, h_: f64, body: C) {
    let s = h_; g.cap(Cap::Round); let at = |i: usize| { let a = -PI / 2.0 + (i as f64 / 16.0 - 0.5) * 2.3; let l = s * (0.34 + 0.3 * ((i * 7) % 5) as f64 / 4.0); (a, x + a.cos() * l * 0.8, y - s * 0.33 + a.sin() * l) };
    for i in 0..17 { let (a, xx, yy) = at(i); g.st(GREEN); g.lw(s * 0.012); g.begin(); g.mv(x, y - s * 0.3); g.quad(x + (xx - x) * 0.25, yy + s * 0.08, xx, yy); g.stroke(); leaf(g, x + (xx - x) * 0.6, y - s * 0.33 + (yy - y + s * 0.33) * 0.6, s * 0.09, a + if i % 2 == 1 { 0.9 } else { -0.9 }, if i % 3 != 0 { GREEN } else { TURQ }); }
    for i in 0..17 { let (_, xx, yy) = at(i); if i % 3 == 1 { blossom(g, xx, yy, s * 0.045, BLUE, GOLD, 5, i as f64) } else { rose(g, xx, yy, s * if i % 3 != 0 { 0.05 } else { 0.066 }, if i % 4 == 2 { GOLDS } else { ROSES }, i as f64) } }
    g.f(body); g.begin(); g.mv(x - s * 0.05, y - s * 0.32); g.curve(x - s * 0.07, y - s * 0.26, x - s * 0.16, y - s * 0.22, x - s * 0.13, y - s * 0.12); g.quad(x - s * 0.09, y - s * 0.05, x - s * 0.03, y - s * 0.04); g.ln(x - s * 0.07, y); g.ln(x + s * 0.07, y); g.ln(x + s * 0.03, y - s * 0.04); g.quad(x + s * 0.09, y - s * 0.05, x + s * 0.13, y - s * 0.12); g.curve(x + s * 0.16, y - s * 0.22, x + s * 0.07, y - s * 0.26, x + s * 0.05, y - s * 0.32); g.close(); g.fill(); g.st(GOLD); g.lw(s * 0.014); g.stroke(); blossom(g, x, y - s * 0.16, s * 0.05, CREAM, ROSE, 6, 0.0);
}
pub fn chain(g: &mut Pen, pts: &[V2], w: f64, ground: C, c1: C, c2: C, line: C) {
    g.join(Join::Miter); g.cap(Cap::Butt); for (c, q) in [(line, w), (ground, w * 0.76)] { g.begin(); for (i, p) in pts.iter().enumerate() { if i > 0 { g.to(*p) } else { g.mv(p[0], p[1]) } } g.st(c); g.lw(q); g.stroke(); }
    let mut d = w * 0.6; let mut n = 0; for i in 1..pts.len() { let ([x0, y0], [x1, y1]) = (pts[i - 1], pts[i]); let l = hypot(x1 - x0, y1 - y0); while d < l { blossom(g, x0 + (x1 - x0) * d / l, y0 + (y1 - y0) * d / l, w * 0.27, if n % 2 == 1 { c1 } else { c2 }, GOLD, 5, 0.0); n += 1; d += w * 0.95; } d -= l; }
}
pub fn glaze(g: &mut Pen, w: f64, h_: f64, r: &mut Rng, t: f64) {
    g.sta(0x2e282c, 0.34); g.lw(0.0035); let mut x = t; while x < w { g.begin(); g.mv(x, 0.0); g.ln(x, h_); g.stroke(); x += t; } let mut y = t; while y < h_ { g.begin(); g.mv(0.0, y); g.ln(w, y); g.stroke(); y += t; }
    let mut y = 0.0; while y < h_ { let mut x = 0.0; while x < w { let k = r.r(); if k < 0.5 { g.fa(0x1e1828, 0.07 * (0.5 - k) * 2.0) } else { g.fa(0xfffaeb, 0.08 * (k - 0.5) * 2.0) } g.fill_rect(x, y, t, t); x += t; } y += t; }
}
