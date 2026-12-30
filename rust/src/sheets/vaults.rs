// The middle aisle's cross arches, the side aisles' arches with single glazed bricks, the brick domes (tex/vaults.js; the cartouche of tex/strips.js).
use super::kit::{ink::*, *};
const DUST: [[C; 3]; 3] = [[0xa84f68, 0xd08d9c, 0x6a2338], [0xb9647b, 0xe0aab4, 0x7b2f48], [0xc07a52, 0xe3b98a, 0x7c4326]];
const PLUM: Pal = Pal { ground: 0x3c3a63, stem: &[0xb98f8f, 0xd9c08a], leaf: &[0x6f8fb0, 0xb98aa0, 0x7aa6a0, 0xd8cdb4], flower: &[DUST[0], DUST[1], [SKY, CREAM, COBALT]], small: &[0xd08d9c, 0xe8dcc0, 0xc9a24e, 0x8fb0c8], eye: GOLD };
const WHITES: Pal = Pal { ground: 0xe9dfcb, stem: &[0x5d6f9c, 0x7d5b7e], leaf: &[0x4f7f86, 0x5d6f9c, 0x7a8f5e, 0xa84f68], flower: &[DUST[0], DUST[1], [BLUE, SKY, COBALT]], small: &[0xa84f68, 0x5d6f9c, 0xc9a24e, 0x4f7f86], eye: GOLD };
const ARCH: Pal = Pal { ground: 0xa56b5e, stem: &[0xd9b860, 0x3f4f86, 0xe8dcc0], leaf: &[0x4a6f86, 0x5a6a9c, 0x5f7f52, 0xa84f68], flower: &[DUST[0], [BLUE, SKY, COBALT], DUST[1]], small: &[0xe8c0b4, 0x3f4f86, 0xefe4cc, 0xd0a045], eye: 0xf0dca0 };
fn cartouche(g: &mut Pen, x: f64, y: f64, a: f64, b: f64, fill: C, line: C, edge: C, lobes: f64, inner: impl FnOnce(&mut Pen)) {
    let path = |g: &mut Pen, k: f64| { g.begin(); for i in 0..=80 { let t = i as f64 / 80.0 * TAU; let (s, c) = t.sin_cos(); let q = 0.88 + 0.12 * (lobes * t).cos().abs(); let e = 0.12 * s.abs().powi(12); g.ln(x + a * k * c * q, y + b * k * s * (q + e)); } g.close(); };
    path(g, 1.09); g.f(edge); g.fill(); path(g, 1.03); g.f(line); g.fill(); path(g, 0.96); g.f(fill); g.fill(); g.save(); path(g, 0.95); g.clip(); inner(g); g.restore();
}
pub fn arch_floral() -> Pen {
    let (w, h_, px) = (0.74, 2.45, 560.0); let mut g = Pen::new((w * px + 0.5f64).floor() as i32, (h_ * px + 0.5f64).floor() as i32); let g = &mut g; let mut r = Rng::new(19); let x = w / 2.0; let base = [g.w as f64 / w, 0.0, 0.0, g.h as f64 / h_, 0.0, 0.0]; g.set(base); g.f(0xa56b5e); g.fill_rect(0.0, 0.0, w, h_);
    let half = |g: &mut Pen, f: &dyn Fn(&mut Pen)| for s in [1.0, -1.0] { g.save(); if s < 0.0 { g.translate(w, 0.0); g.scale(-1.0, 1.0); } g.begin(); g.rect(0.0, 0.0, x + 0.001, h_); g.clip(); f(g); g.restore(); };
    half(g, &|g| scrolls(g, 0.05, 0.0, x + 0.03, h_, 0.034, &ARCH, 2));
    half(g, &|g| for i in 0..15usize { let y = 0.1 + i as f64 * 0.165; let odd = i % 2 == 1; let xx = if odd { 0.155 } else { 0.245 }; let s = if odd { 1.0 } else { -1.0 };
        for (lw, c) in [(0.022, 0x3a2a3c), (0.014, 0xd8ab48)] { g.st(c); g.lw(lw); g.cap(Cap::Round); g.begin(); for k in 0..=26 { let t = k as f64 / 26.0; let q = 0.07 * (1.0 - 0.7 * t); let a = i as f64 + s * t * 1.3 * TAU; g.ln(xx + a.cos() * q, y + a.sin() * q); } g.stroke(); }
        rose(g, xx, y, 0.026, DUST[if i % 3 == 2 { 1 } else { 0 }], i as f64); leaf(g, xx, y + 0.05, 0.07, if odd { 0.6 } else { 2.4 }, 0x4a6f86); });
    for (y, a, b, f) in [(0.0, 0.2, 0.26, 0x3f6f96), (0.42, 0.085, 0.12, 0xefe0c8), (0.72, 0.07, 0.09, 0x3a4a80), (1.0, 0.085, 0.12, 0x6a3550), (1.3, 0.07, 0.09, 0xefe0c8), (1.58, 0.085, 0.12, 0x3a4a80), (1.88, 0.07, 0.09, 0x6a3550), (2.16, 0.085, 0.12, 0xefe0c8)] {
        cartouche(g, x, y, a, b, f, 0xe0bc62, 0x2a2440, 3.0, |g| { let p = if f == 0xefe0c8 { WHITES } else { Pal { ground: f, ..PLUM } }; scrolls(g, x - a, y - b, x + a, y + b, 0.026, &p, 1); for k in 0..6 { let t = k as f64 / 6.0 * TAU; rose(g, x + t.cos() * a * 0.55, y + t.sin() * b * 0.55, a * 0.17, DUST[k % 2], k as f64); } rose(g, x, y, a * 0.27, DUST[0], 0.0); }); }
    for e in [0.03, w - 0.03] { chain(g, &[[e, -0.02], [e, h_ + 0.02]], 0.056, 0x2f3f78, 0xd08d9c, 0xd0a045, 0x4f9298); } glaze(g, w, h_, &mut r, 0.15); std::mem::replace(g, Pen::new(0, 0))
}
pub fn dots() -> Pen {
    let s = 512.0; let mut g = Pen::new(512, 512); let mut r = Rng::new(5); let n = 16i32; let b = s / n as f64; g.f(0xa8916c); g.fill_rect(0.0, 0.0, s, s);
    for j in 0..n { for i in -1..n { let o = if j % 2 == 1 { 0.5 } else { 0.0 }; let (d, e) = ((i * 2 + j).rem_euclid(8), (i * 2 - j).rem_euclid(8)); let k = if d == 0 && e == 0 { Some(BLK) } else if d == 4 && e == 4 { Some(TUR) } else if (d == 0 || e == 0) && j % 4 == 2 { Some(BLK) } else { None }; let c = brick(&mut r, k); g.fill_ink(c); g.fill_rect((i as f64 + o) * b + 1.5, j as f64 * b + 1.5, b - 3.0, b - 3.0); } }
    for x in [0.0, s - 14.0] { g.f(BLK); g.fill_rect(x, 0.0, 14.0, s); let mut y = 0.0; while y < s { g.f(0xd9c48e); g.fill_rect(x + 3.0, y + 3.0, 8.0, 9.0); y += 16.0; } } g
}
pub fn dome_brick() -> Pen {
    let s = 1024.0; let mut g = Pen::new(1024, 1024); let mut r = Rng::new(9); let m = s / 2.0; let h_ = m / 26.0; g.f(0x9c865f); g.fill_rect(0.0, 0.0, s, s);
    for j in 0..37usize { let q_ = (j as f64 + 0.5) * h_; let per = if j < 4 { 2 } else if j < 9 { 4 } else if j < 17 { 8 } else { 12 }; let n = 16 * per / if j < 4 { 2 } else { 1 }; let off = (j % 2) as f64 * 0.5;
        for k in 0..n { let a = (k as f64 + off) / n as f64 * TAU; let q = (((k as f64 + off) / n as f64 * 16.0) % 1.0 + 1.0) % 1.0; let u = (q - 0.5).abs() * 12.0; let v = (j % 12) as f64 - 6.0; let d = u + v.abs();
            let c = if j < 2 { Some(BLK) } else if d > 1.2 && d < 2.4 { Some(BLK) } else if d > 4.0 && d < 5.1 { Some(if j % 24 < 12 { TUR } else { BLK }) } else if d > 7.0 && d < 8.0 { Some(BLK) } else if d < 0.8 || d > 10.2 { Some(TUR) } else { None };
            g.save(); g.translate(m + a.cos() * q_, m + a.sin() * q_); g.rotate(a); let w = TAU * q_ / n as f64; let c = brick(&mut r, c); g.fill_ink(c); g.fill_rect(-h_ / 2.0 + 1.3, -w / 2.0 + 1.3, h_ - 2.6, w - 2.6); g.restore(); } } g
}
