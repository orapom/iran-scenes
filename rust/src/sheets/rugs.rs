// The seven rugs and the runner (tex/rugs.js).
use super::kit::*;
const NAVY: C = 0x1b2140; const CREAM: C = 0xe2d3b0;
struct Style { field: C, corner: C, med: C, inn: C, core: C, border: C, guard: C, shape: Option<[f64; 4]>, bay: f64 }
const fn st(field: C, corner: C, med: C, inn: C, core: C, border: C, guard: C, shape: Option<[f64; 4]>, bay: f64) -> Style { Style { field, corner, med, inn, core, border, guard, shape, bay } }
const STYLES: [Style; 7] = [
    st(0x84161f, 0xbba888, NAVY, 0xd8c9a8, 0x7d1722, 0x1f1f3a, 0xb3937a, Some([0.50, 0.30, 12., 1.25]), 5.), st(0x741722, 0x2a2440, 0x33243a, 0x8f1c2a, 0xc9a98c, 0x5e1622, 0x9c7f58, Some([0.46, 0.36, 16., 2.]), 4.),
    st(0x86141f, 0xc2b192, 0x3a2a4c, 0xd6c7a6, 0x7f1a25, 0x6a1620, 0xc0a684, Some([0.45, 0.33, 16., 1.8]), 6.), st(0x8f7a4c, 0x76202a, 0x4a2438, 0xb8a06c, 0x76202a, 0x561722, NAVY, Some([0.44, 0.30, 12., 1.5]), 4.),
    st(0x65141d, 0x23233f, 0, 0, CREAM, NAVY, 0xb3937a, None, 5.), st(0x7c1a25, 0xa98468, 0x2c3d5e, 0xc2ae88, 0x701a26, 0x701a26, 0xa98468, Some([0.52, 0.40, 8., 1.7]), 5.), st(0x23253f, 0x801c28, 0x801c28, 0xc2ae88, NAVY, 0x701a24, 0xb3937a, Some([0.48, 0.32, 12., 1.4]), 4.)];
fn stem(q: &mut Pen, x: f64, y: f64, a: f64, l: f64, curl: f64, r: f64, ink: C, b: [C; 3], lw: f64) {
    let mut p = [[0.0; 3]; 27]; let (mut px, mut py, mut d) = (x, y, a); for (i, e) in p.iter_mut().enumerate() { *e = [px, py, d]; d += curl * (0.35 + 1.5 * i as f64 / 26.0) / 26.0; px += d.cos() * l / 26.0; py += d.sin() * l / 26.0; }
    q.st(ink); q.lw(lw); q.begin(); for e in &p { q.ln(e[0], e[1]); } q.stroke();
    let mut i = 4; while i < 25 { let [x, y, d] = p[i]; for s in [-1.0, 1.0] { q.f(if i % 2 == 1 { 0x3f5a44 } else { ink }); q.begin(); q.ellipse(x + (d + s).cos() * r * 0.6, y + (d + s).sin() * r * 0.6, r * 0.55, r * 0.2, d + s * 0.8, 0.0, TAU); q.fill(); } i += 5; }
    let [ex, ey, _] = p[26]; flower(q, ex, ey, r * 1.25, 8, b[1], b[0], a); flower(q, ex, ey, r * 0.8, 6, b[0], b[2], a + 0.3); let [bx, by, _] = p[12]; flower(q, bx, by, r * 0.62, 5, b[2], b[1], a);
}
pub fn rug(n: usize) -> Pen {
    let s = &STYLES[n]; let (ww, hh, z) = (640.0, 960.0, 1.9); let (w, h_) = (ww / 2.0, hh / 2.0); let mut g = Pen::new(1216, 1824); let mut q = Pen::new(608, 912); let mut r = Rng::new(101 + n as i32 * 7); g.scale(z, z); q.scale(z, z); let q_ = &mut q; let q = q_;
    let light = [0xd8c6a0, 0xc0808a, 0xb8924e, 0x7d8ea6, 0xcfae98]; let dark = [0x4a0a14, NAVY, 0x3f5a44, 0x6d1a22]; let b = 92.0; q.cap(Cap::Round); q.join(Join::Round);
    let inks = if s.field == 0x8f7a4c { [0x5a2a24, 0x2c3d5e] } else { [0xc2a26a, 0x8a9a86] };
    let ring = |q: &mut Pen, rx: f64, ry: f64, m: f64, lob: f64, amp: f64, k: f64| { q.begin(); for i in 0..=260 { let a = i as f64 / 260.0 * TAU; let (c, s) = (a.cos().abs(), a.sin().abs()); let f = k * (1.0 - amp + amp * (lob / 2.0 * a).sin().abs().sqrt()) / (c.powf(m) + s.powf(m)).powf(1.0 / m); q.ln(w + a.cos() * rx * f, h_ + a.sin() * ry * f); } q.close(); };
    let edge = |q: &mut Pen, o: C, i: C| { q.st(o); q.lw(5.0); q.stroke(); q.st(i); q.lw(1.8); q.stroke(); };
    let (fw, fh) = (w - b, h_ - b); q.f(s.corner); q.fill_rect(0.0, 0.0, w, h_); let pale = s.corner >> 16 > 140; let cink = if pale { [0x7d2a34, 0x4a5a4c] } else { [0xb8965a, 0x8a5a5c] };
    for i in 0..260usize { let (x, y) = (b + r.r() * fw * 0.9, b + r.r() * fh * 0.75); let a = r.r() * TAU; let l = 13.0 + r.r() * 9.0; stem(q, x, y, a, l, if i % 2 == 1 { 1.0 } else { -1.0 } * 3.4, 2.0, cink[i % 2], if pale { [0xa02a38, 0xd3b48e, 0x2c3d5e] } else { [0xd8c6a0, 0xa8455c, 0xb8924e] }, 1.2); }
    if s.shape.is_some() { ring(q, fw, fh * 0.93, 2.7, s.bay * 4.0, 0.17, 1.0); q.f(s.field); q.fill(); edge(q, s.med, CREAM); q.save(); q.clip(); } else { q.f(s.field); q.fill_rect(b, b, w, h_); q.save(); }
    if let Some(sh) = s.shape { let (rx, ry) = (sh[0] * fw, sh[1] * fh);
        for i in 0..16usize { let a = PI + (i as f64 + 0.5) / 16.0 * PI / 2.0; let (x, y) = (w + a.cos() * rx * 1.12, h_ + a.sin() * ry * 1.16); let odd = i % 2 == 1; stem(q, x, y, a + if odd { 0.5 } else { -0.5 }, 50.0 + r.r() * 40.0, if odd { -1.0 } else { 1.0 } * 3.0, 4.2, inks[i % 2], [light[i % 5], dark[1], light[(i + 2) % 5]], 1.5); }
        let mut i = 0usize; let mut j = 0usize; while j as f64 * 15.0 < fh { let mut k = 0usize; while k as f64 * 16.0 < fw { let x = b + (k as f64 + (j % 2) as f64 / 2.0 + (r.r() - 0.5) * 0.5) * 16.0; let y = b + (j as f64 + (r.r() - 0.5) * 0.5) * 15.0; let a = r.r() * TAU; let l = 11.0 + r.r() * 8.0; stem(q, x, y, a, l, if i % 2 == 1 { 1.0 } else { -1.0 } * 3.0, 1.9, inks[i % 2], [light[(i + 1 + j) % 5], dark[(i + j) % 2], light[(i * 3) % 5]], 0.85); k += 1; i += 1; } j += 1; }
    } else { for i in 0..12usize { for j in 0..18usize { stem(q, b + 8.0 + i as f64 * 21.0 + (j % 2) as f64 * 10.0, b + 8.0 + j as f64 * 23.0, (i + j) as f64 * 1.3, 24.0, if (i + j) % 2 == 1 { 1.0 } else { -1.0 } * 3.8, 3.3, inks[(i + j) % 2], [light[(i * 2 + j) % 5], dark[(i + j) % 2], light[(i + j + 2) % 5]], 1.3); } } }
    q.restore();
    if let Some([ax, ay, lob, m]) = s.shape {
        for (x, y, a) in [(w, b + 34.0, 0.0), (b + 30.0, h_, -PI / 2.0), (b + fw * 0.33, b + fh * 0.42, -0.75)] { q.save(); q.translate(x, y); q.rotate(a); for k in 0..9usize { let t = k as f64 / 9.0 * TAU; flower(q, t.cos() * 15.0, t.sin() * 13.0 + 1.0, 4.0, 5, light[k % 5], 0xa3303a, k as f64); } for (k, c) in [(0.6, s.med), (0.5, 0xb8736a), (0.36, s.med), (0.2, CREAM)] { q.f(c); q.begin(); q.mv(0.0, 34.0 * k); q.curve(30.0 * k, 14.0 * k, 26.0 * k, -20.0 * k, 0.0, -24.0 * k); q.curve(-26.0 * k, -20.0 * k, -30.0 * k, 14.0 * k, 0.0, 34.0 * k); q.fill(); } q.restore(); }
        let (rx, ry) = (ax * fw, ay * fh);
        q.save(); q.translate(w, h_ - ry * 1.17); for (k, c) in [(0.7, s.med), (0.56, s.inn), (0.36, s.med), (0.18, s.core)] { q.f(c); q.begin(); q.mv(0.0, -26.0 * k); q.curve(12.0 * k, -12.0 * k, 26.0 * k, -10.0 * k, 22.0 * k, 6.0 * k); q.curve(16.0 * k, 16.0 * k, 8.0 * k, 14.0 * k, 0.0, 24.0 * k); q.curve(-8.0 * k, 14.0 * k, -16.0 * k, 16.0 * k, -22.0 * k, 6.0 * k); q.curve(-26.0 * k, -10.0 * k, -12.0 * k, -12.0 * k, 0.0, -26.0 * k); q.fill(); } q.restore();
        ring(q, rx, ry, m, lob, 0.13, 1.0); q.f(s.med); q.fill(); edge(q, dark[0], CREAM);
        for (n2, k2, r2) in [(24usize, 0.9, 3.6), (20, 0.78, 5.0), (18, 0.69, 3.2)] { for i in 0..=n2 { let a = PI + i as f64 / n2 as f64 * PI / 2.0; let f = k2 / (a.cos().abs().powf(m) + a.sin().abs().powf(m)).powf(1.0 / m); let odd = i % 2 == 1; flower(q, w + a.cos() * rx * f, h_ + a.sin() * ry * f, if odd { r2 * 0.7 } else { r2 }, if odd { 5 } else { 8 }, light[i % 5], if odd { 0xc79a4c } else { 0xa8303c }, i as f64); } }
        ring(q, rx, ry, m, lob, 0.13, 0.64); q.f(s.inn); q.fill(); edge(q, s.core, CREAM); q.save(); q.clip(); for i in 0..60 { let a = PI + r.r() * PI / 2.0; let t = 0.28 + r.r() * 0.36; stem(q, w + a.cos() * rx * t, h_ + a.sin() * ry * t, r.r() * TAU, 13.0, if i % 2 == 1 { 3.0 } else { -3.0 }, 2.2, 0x7d2a34, [0xa02a38, 0x2c3d5e, 0xb8924e], 1.0); } q.restore();
        ring(q, rx, ry, m, lob, 0.13, 0.32); q.f(s.core); q.fill(); edge(q, s.med, CREAM); for i in 0..12 { let t = i as f64 / 12.0 * TAU; flower(q, w + t.cos() * rx * 0.2, h_ + t.sin() * ry * 0.2, 3.4, 5, if i % 2 == 1 { CREAM } else { 0xb8924e }, s.med, i as f64); } flower(q, w, h_, 9.0, 10, CREAM, s.med, 0.13);
    }
    let palm = |q: &mut Pen, x: f64, y: f64, vert: bool, i: usize| {
        q.save(); q.translate(x, y); q.rotate(if vert { PI / 2.0 } else { 0.0 } + if i % 2 == 1 { PI } else { 0.0 }); q.scale(0.66, 0.66); let (a, b) = (light[(i + n) % 5], dark[(i + n + 1) % 4]);
        q.f(b); q.begin(); q.mv(0.0, -18.0); q.curve(14.0, -8.0, 15.0, 8.0, 0.0, 15.0); q.curve(-15.0, 8.0, -14.0, -8.0, 0.0, -18.0); q.fill(); q.st(a); q.lw(1.6); q.stroke();
        for k in -3i32..=3 { let e = k as f64; q.f(if k % 2 != 0 { a } else { 0xa3303a }); q.begin(); q.ellipse(e * 2.6, -2.0 - 3.0 * (e * 0.5).cos(), 1.5, 7.0, e * 0.2, 0.0, TAU); q.fill(); }
        q.st(a); for s in [-1.0, 1.0] { q.begin(); q.arc(s * 17.0, 6.0, 7.0, 0.0, 4.2); q.stroke(); disc(q, s * 17.0, 6.0, 2.4, 0xc79a4c); } q.restore();
    };
    for (o, wd, c) in [(0.0, 9.0, dark[0]), (9.0, 14.0, s.guard), (23.0, 46.0, s.border), (69.0, 14.0, s.guard), (83.0, 5.0, dark[1]), (88.0, 4.0, CREAM)] { q.f(c); q.fill_rect(o, o, w, wd); q.fill_rect(o, o, wd, h_); }
    for vert in [false, true] {
        let l = if vert { h_ } else { w }; let at = |t: f64, o: f64| if vert { [o, t] } else { [t, o] };
        for o in [16.0, 76.0] { let mut t = 14.0; while t < l { let [x, y] = at(t, o); flower(q, x, y, 2.9, 5, if (t / 9.0) as i32 % 2 == 1 { 0xa3303a } else { 0x5a5a72 }, CREAM, t); t += 9.0; } }
        q.st(if s.border == CREAM { dark[2] } else { 0xc79a4c }); q.lw(1.8); for ph in [0.0, PI] { q.begin(); let mut t = 23.0; while t <= l { q.to(at(t, 46.0 + (t / 34.0 * PI + ph).sin() * 15.0)); t += 3.0; } q.stroke(); }
        let (mut t, mut i) = (46.0, 0i32); while t <= l + 20.0 { let [x, y] = at(t, 46.0); palm(q, x, y, vert, i as usize); for e in [-1i32, 1] { let ef = e as f64; let [x, y] = at(t + 17.0, 46.0 + ef * 14.0); flower(q, x, y, 3.8, 6, light[((i + 2 + e) % 5) as usize], 0x6d1a22, 0.0); let [x, y] = at(t + 9.0 * ef, 46.0 + 17.0 * ef); flower(q, x, y, 2.4, 5, light[((i + e + 5) % 5) as usize], dark[1], 0.0); } let [x, y] = at(t + 17.0, 46.0); flower(q, x, y, 3.2, 5, 0xc79a4c, CREAM, 0.0); t += 34.0; i += 1; }
    }
    for (sx, sy, dx, dy) in [(1.0, 1.0, 0.0, 0.0), (-1.0, 1.0, ww, 0.0), (1.0, -1.0, 0.0, hh), (-1.0, -1.0, ww, hh)] { g.save(); g.translate(dx, dy); g.scale(sx, sy); g.sheet(q, w, h_); g.restore(); }
    for _ in 0..9 { let c = if r.r() < 0.5 { 0xffdcbe } else { 0x1e000a }; g.fa(c, 0.03 + r.r() * 0.05); let (y, k) = (r.r() * hh, 20.0 + r.r() * 90.0); g.fill_rect(0.0, y, ww, k); }
    for _ in 0..6000 { let c = if r.r() < 0.5 { 0 } else { 0xffebdc }; g.fa(c, r.r() * 0.06); let (x, y) = (r.r() * ww, r.r() * hh); g.fill_rect(x, y, 2.0, 2.0); }
    let mut y = 0.0; while y < hh { let c = if r.r() < 0.5 { 0x140408 } else { 0xebcdbe }; g.fa(c, r.r() * 0.09); g.fill_rect(0.0, y, ww, 0.8); y += 1.5; }
    for k in 0..26 { let (x, y) = (r.r() * ww, r.r() * hh); let e = 40.0 + r.r() * 110.0; let t = if k % 3 != 0 { 0xcdaa9b } else { 0x1e060c }; g.fill_ink(radial(x, y, e, &[(0.0, t, 0.10), (1.0, t, 0.0)])); g.fill_rect(x - e, y - e, 2.0 * e, 2.0 * e); }
    g.f(0xd8cbb0); g.fill_rect(0.0, 0.0, ww, 9.0); g.fill_rect(0.0, hh - 9.0, ww, 9.0); g.fa(0x5a4632, 0.5); let mut x = 0.0; while x < ww { g.fill_rect(x + r.r() * 2.0, 0.0, 1.5, 9.0); g.fill_rect(x + r.r() * 2.0, hh - 9.0, 1.5, 9.0); x += 5.0; } g
}
pub fn runner() -> Pen {
    let (w, h_, f) = (420.0, 1334.0, 22.0); let mut g = Pen::new(420, 1334); let g = &mut g; let mut r = Rng::new(77); g.f(0x8e1a28); g.fill_rect(0.0, 0.0, w, h_);
    let n = 12i32; let s = w / n as f64; let mut j = -1i32; while (j as f64) < h_ / s * 2.0 + 1.0 { for i in 0..=n { let x = (i as f64 + (j & 1) as f64 / 2.0) * s; let y = j as f64 * s / 2.0; g.f(if (i + (j >> 1)) % 2 != 0 { 0xa8263a } else { 0x7d1322 }); let k = s * 0.46; g.begin(); g.mv(x, y - k); g.ln(x + k, y); g.ln(x, y + k); g.ln(x - k, y); g.fill(); g.st(0xd39a92); g.lw(1.6); g.stroke(); flower(g, x, y, 6.5, 4, 0xe2c4b0, 0x33243a, 0.0); for q in [-1.0, 1.0] { g.f(0x33243a); g.fill_rect(x - 1.5, y + q * 9.0 - 1.5, 3.0, 3.0); } } j += 1; }
    let mut o = 0.0; let frame = |g: &mut Pen, o: &mut f64, k: f64, c: C| { g.f(c); g.fill_rect(*o, f + *o, k, h_ - 2.0 * f - 2.0 * *o); g.fill_rect(w - *o - k, f + *o, k, h_ - 2.0 * f - 2.0 * *o); g.fill_rect(*o, f + *o, w - 2.0 * *o, k); g.fill_rect(*o, h_ - f - *o - k, w - 2.0 * *o, k); *o += k; };
    let chain = |g: &mut Pen, o: f64, k: f64, step: f64, q: &dyn Fn(&mut Pen, f64, f64, f64)| { let m = o - k / 2.0; let mut y = f + o; while y < h_ - f - o + 1.0 { q(g, m, y, 0.0); q(g, w - m, y, 0.0); y += step; } let mut x = m; while x < w - m + 1.0 { q(g, x, f + m, 1.0); q(g, x, h_ - f - m, 1.0); x += step; } };
    frame(g, &mut o, 7.0, 0x2a1020); frame(g, &mut o, 20.0, CREAM); chain(g, o, 20.0, 17.0, &|g, x, y, _| flower(g, x, y, 7.5, 4, 0x8e1a28, 0x2c3d5e, 0.78)); frame(g, &mut o, 4.0, 0x2a1020);
    frame(g, &mut o, 30.0, NAVY); chain(g, o, 30.0, 24.0, &|g, x, y, t| { g.f(0xb8323e); g.begin(); g.mv(x - 11.0, y); g.ln(x, y - 11.0); g.ln(x + 11.0, y); g.ln(x, y + 11.0); g.fill(); flower(g, x, y, 7.0, 6, CREAM, 0xc79a4c, t); });
    frame(g, &mut o, 4.0, 0x2a1020); frame(g, &mut o, 16.0, 0xc8b08c); chain(g, o, 16.0, 14.0, &|g, x, y, _| { g.f(0x701622); g.fill_rect(x - 3.0, y - 3.0, 6.0, 6.0); }); frame(g, &mut o, 5.0, 0x2a1020);
    for _ in 0..9000 { let c = if r.r() < 0.5 { 0 } else { 0xffe8d6 }; g.fa(c, r.r() * 0.1); let (x, y) = (r.r() * w, f + r.r() * (h_ - 2.0 * f)); g.fill_rect(x, y, 2.0, 2.0); }
    for y in [0.0, h_ - f] { g.f(0xd8cbb0); g.fill_rect(0.0, y, w, f); g.fa(0x463224, 0.6); let mut x = 0.0; while x < w { g.fill_rect(x + r.r() * 2.0, y, 2.0, f); x += 6.0; } } std::mem::replace(g, Pen::new(0, 0))
}
