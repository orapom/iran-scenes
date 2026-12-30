// Brick, column stone, floor tiles, old wood (tex/stone.js).
use super::kit::*;
pub fn brick() -> Pen {
    let s = 1024.0; let mut g = Pen::new(1024, 1024); let mut r = Rng::new(3); let (bw, bh) = (s / 10.0, s / 40.0); g.f(0xd5c6aa); g.fill_rect(0.0, 0.0, s, s); let q = |v: f64| (v + 0.5).floor() as i32;
    for j in 0..40 { for i in -1..10 { let x = i as f64 * bw + (j % 2) as f64 * bw / 2.0; let y = j as f64 * bh; let v = 0.94 + r.r() * 0.08 - if r.r() < 0.05 { 0.12 } else { 0.0 }; let p = r.r() * 7.0; g.fill_ink(rgb(q(236.0 * v), q((216.0 - p) * v), q((178.0 - p * 1.3) * v))); g.fill_rect(x + 2.0, y + 2.0, bw - 4.0, bh - 3.0); } } g
}
pub fn stone() -> Pen {
    let s = 1024.0; let mut g = Pen::new(1024, 1024); let mut r = Rng::new(5); g.f(0xd0c8bb); g.fill_rect(0.0, 0.0, s, s);
    for k in 0..80 { let (x, y) = (r.r() * s, r.r() * s); let q = 40.0 + r.r() * 150.0; let t = [0xb2a89a, 0xe8e0d2, 0xcebcae][k % 3]; wrap(s, x, y, |x, y| { g.fill_ink(radial(x, y, q, &[(0.0, t, 0.2), (1.0, t, 0.0)])); g.fill_rect(x - q, y - q, 2.0 * q, 2.0 * q); }); }
    for _ in 0..60000 { let p = r.r(); if p < 0.5 { g.fa(0xf6f0e4, 0.08 + r.r() * 0.2) } else if p < 0.85 { g.fa(0x8c7e6e, 0.07 + r.r() * 0.18) } else { g.fa(0x5c524a, 0.08 + r.r() * 0.18) } let (x, y, w, h_) = (r.r() * s, r.r() * s, 1.0 + r.r() * 2.2, 1.0 + r.r() * 2.2); g.fill_rect(x, y, w, h_); }
    g.lw(1.2); for _ in 0..2600 { let (x, y) = (r.r() * s, r.r() * s); let l = 8.0 + r.r() * 22.0; let c = if r.r() < 0.5 { 0xfaf0de } else { 0x6e5c4a }; g.sta(c, 0.06 + r.r() * 0.12); g.begin(); g.mv(x, y); g.ln(x + l * 0.6, y + l); g.stroke(); }
    for _ in 0..150 { let (x, y) = (r.r() * s, r.r() * s); let q = 1.2 + r.r() * 3.0; g.fa(0x60544a, 0.35); g.begin(); g.ellipse(x, y, q, q * 0.7, r.r() * 3.0, 0.0, 6.3); g.fill(); g.fa(0xfaf4e8, 0.28); g.begin(); g.ellipse(x + q * 0.5, y + q * 0.7, q * 0.8, q * 0.35, 0.4, 0.0, 6.3); g.fill(); }
    for k in 0..12 { g.sta(if k % 3 != 0 { 0x8c7a68 } else { 0xaa7e60 }, 0.08 + r.r() * 0.12); g.lw(1.0 + r.r() * 2.4); g.begin(); let (mut x, mut y) = (r.r() * s, r.r() * s); let mut a = 0.7 + r.r() * 0.8; g.mv(x, y); for _ in 0..24 { a += (r.r() - 0.5) * 0.45; x += a.cos() * 20.0; y += a.sin() * 20.0; g.ln(x, y); } g.stroke(); } g
}
pub fn floor() -> Pen {
    let s_ = 512.0; let mut g = Pen::new(512, 512); let mut r = Rng::new(9); let s = s_ / 4.0; g.f(0xb9c2bc); g.fill_rect(0.0, 0.0, s_, s_); let q = |v: f64| (v + 0.5).floor() as i32;
    for i in 0..4 { for j in 0..4 { let (x, y) = (i as f64 * s, j as f64 * s); let v = 0.85 + r.r() * 0.25; let h_ = r.r() * 14.0; g.fill_ink(rgb(q((48.0 + h_) * v), q(118.0 * v), q((134.0 - h_) * v))); g.fill_rect(x + 3.0, y + 3.0, s - 6.0, s - 6.0); g.fill_ink(linear(x, y, x + s, y + s, &[(0.0, 0xffffff, 0.08), (1.0, 0, 0.08)])); g.fill_rect(x + 3.0, y + 3.0, s - 6.0, s - 6.0); } }
    for _ in 0..3000 { g.fa(0xffffff, r.r() * 0.06); let (x, y) = (r.r() * s_, r.r() * s_); g.fill_rect(x, y, 2.0, 2.0); } g
}
pub fn wood() -> Pen {
    let s = 512.0; let mut g = Pen::new(512, 512); let mut r = Rng::new(23); g.f(0x5a3a24); g.fill_rect(0.0, 0.0, s, s); let mut x = 0.0; while x < s { let c = if r.r() < 0.5 { 0x1e120a } else { 0x785032 }; g.fa(c, 0.1 + r.r() * 0.15); g.fill_rect(x, 0.0, 2.0, s); x += 4.0; }
    for (x, y, w, h_) in [(40., 40., 432., 120.), (40., 200., 200., 260.), (272., 200., 200., 260.)] { g.sta(0x190e08, 0.8); g.lw(6.0); g.stroke_rect(x, y, w, h_); g.sta(0xa06e46, 0.35); g.lw(3.0); g.stroke_rect(x + 8.0, y + 8.0, w - 16.0, h_ - 16.0); }
    g.f(0x2a2420); for k in 0..40 { g.begin(); g.arc(30.0 + (k % 8) as f64 * 64.0, 25.0 + (k / 8) as f64 * 120.0, 5.0, 0.0, 6.3); g.fill(); } g
}
