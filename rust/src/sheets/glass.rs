// The windows' coloured glass, how it looks and the light it lets through (tex/window.js, tex/glass-leaf.js), and the glare round them.
use super::kit::*; use crate::layout::*;
const PX: f64 = 180.0;
fn glass(k: u8) -> C { match k { b'b' => 0x1a35cf, b'r' => 0xd3201c, b't' => 0x12a596, b'w' => 0xf3e8bf, b'g' => 0x1c9a40, b'y' => 0xefb52a, b'v' => 0x4a3cc4, b'o' => 0xe5701a, _ => 0x2f8fe0 } }
struct Glazier { g: Pen, r: Rng, look: bool }
impl Glazier {
    fn finish(&mut self, x: f64, y: f64, r: f64, k: u8) {
        let q = 0.66 + self.r.r() * 0.46; let warm = (self.r.r() - 0.5) * 18.0; let n = glass(k); let f = |c: u32, d: f64| (c as f64 * if k == b'w' || k == b'y' { 0.6 + 0.4 * q } else { q } + d).min(255.0).max(0.0) as i32;
        self.g.fill_ink(rgb(f(n >> 16, warm), f(n >> 8 & 255, if k == b't' { warm } else { 0.0 }), f(n & 255, -warm))); self.g.fill();
        if self.look { let a = self.r.r() * TAU; let (dx, dy) = (a.cos() * r, a.sin() * r); let q = 0.10 + self.r.r() * 0.2; let m = 0.4 + self.r.r() * 0.2; self.g.fill_ink(linear(x - dx, y - dy, x + dx, y + dy, &[(0.0, 0xfffae1, q), (m, 0xffffff, 0.0), (1.0, 0x000014, q * 1.2)])); self.g.fill(); }
        self.g.st(if self.look { 0x140b05 } else { 0 }); self.g.lw(if self.look { 1.5 } else { 1.0 }); self.g.stroke();
    }
    fn poly(&mut self, p: &[V2], k: u8) { let (mut x, mut y) = (0.0, 0.0); self.g.begin(); for q in p { self.g.ln(q[0], q[1]); x += q[0]; y += q[1]; } self.g.close(); x /= p.len() as f64; y /= p.len() as f64; self.finish(x, y, hypot(p[0][0] - x, p[0][1] - y), k); }
}
// a leaf's colours, by letters: petal mid side corner bow sideBow star bg; penta mid side corner bow sideBow endBow penta kite; fields bar dot ground ground2 ring heart loz side
struct Scheme { kind: u8, out: &'static [u8], inn: &'static [u8], m: &'static [u8], s: &'static [u8], edge: u8, hd: &'static [u8] }   // hd: c cr s sr f k far far
const SCHEME: [Scheme; 7] = [
    Scheme { kind: 0, out: b"trbbbwv", inn: b"rtbbgwv", m: b"rbw", s: b"wbr", edge: b't', hd: b"bwwtrbbw" }, Scheme { kind: 1, out: b"yggbwbyb", inn: b"gyyrbwyb", m: b"yrw", s: b"gyw", edge: b'b', hd: b"rbrvybgy" }, Scheme { kind: 0, out: b"bwrryyb", inn: b"wbrgbyr", m: b"brw", s: b"yrw", edge: b'g', hd: b"wbtrywby" },
    Scheme { kind: 2, out: b"gryyrbbr", inn: b"vrwwotby", m: b"wow", s: b"ogw", edge: b'y', hd: b"otgrbwcw" }, Scheme { kind: 0, out: b"ygbrrwb", inn: b"gyrbwwb", m: b"gry", s: b"bgy", edge: b'r', hd: b"ygbwryrg" }, Scheme { kind: 1, out: b"bwwbwbtr", inn: b"wbbybwtr", m: b"trw", s: b"rtw", edge: b'b', hd: b"btrbwrgt" }, Scheme { kind: 0, out: b"rbygtyg", inn: b"brgyrwg", m: b"rgw", s: b"bry", edge: b'b', hd: b"gyybgrbr" }];

fn leaf_net(z: &mut Glazier, kind: u8, x0: f64, y0: f64, x1: f64, y1: f64, k: &[u8]) {
    if kind == 2 { return fields(z, x0, y0, x1, y1, k); } let r0 = 1.0 / (2.0 * (PI / 10.0).sin()); let ap = 0.5 / (PI / 10.0).tan(); let d = 2.0 * ap; let (lx, ly) = (d * (PI / 5.0).sin(), d * (PI / 5.0).cos()); let (ux, uy, mx, my) = ((x1 - x0) / (2.0 * lx), (y1 - y0) / (4.0 * ly), (x0 + x1) / 2.0, (y0 + y1) / 2.0);
    let mut put = |p: &[V2], c: u8| { let q: Vec<V2> = p.iter().map(|p| [mx + p[0] * ux, my + p[1] * uy]).collect(); z.poly(&q, c); }; let at = |c: V2, r: f64, a: f64| -> V2 { [c[0] + r * a.sin(), c[1] - r * a.cos()] }; let (st, h_) = (PI / 5.0, PI / 10.0);
    let mut wheels: Vec<(V2, usize)> = vec![]; for j in -2i32..=2 { for &i in if j % 2 != 0 { &[0.0][..] } else { &[-1.0, 1.0][..] } { wheels.push(([i * lx, j as f64 * ly], if j % 2 != 0 { 0 } else if j.abs() == 2 { 2 } else { 1 })); } }
    let bows = [[0., 0.], [0., -2.0 * ly], [0., 2.0 * ly], [-lx, -ly], [lx, -ly], [-lx, ly], [lx, ly]]; let all = [[-lx, -2.0 * ly], [lx, -2.0 * ly], [lx, 2.0 * ly], [-lx, 2.0 * ly]];
    if kind == 1 {
        put(&all, k[7]); let p = r0 - 0.5; let q = 0.951; for b in bows { let v: Vec<V2> = [[0., 0.363], [-0.3455, 0.4755], [-0.691, 0.], [-0.3455, -0.4755], [0., -0.363], [0.3455, -0.4755], [0.691, 0.], [0.3455, 0.4755]].iter().map(|e: &V2| [e[0] + b[0], e[1] + b[1]]).collect(); put(&v, if b[1] == 0.0 { k[3] } else if b[0] != 0.0 { k[4] } else { k[5] }); }
        for (w, t) in wheels { for i in 0..10 { let a = h_ + i as f64 * st; if a.cos().abs() > 0.01 { let c = at(w, r0, a); let v: Vec<V2> = (0..5).map(|q| at(c, 0.5, a + PI + q as f64 / 5.0 * TAU)).collect(); put(&v, k[6]); } put(&[at(w, 0.0, 0.0), at(w, q, a - h_), at(w, p, a), at(w, q, a + h_)], k[t]); put(&[at(w, ap, a - h_), at(w, p, a - h_ - h_), at(w, q, a - h_), at(w, p, a)], k[7]); } }
    } else {
        put(&all, k[6]); for b in bows { for s in [-1.0, 1.0] { let v: Vec<V2> = [[0., 0.03 * s], [0.17, 0.26 * s], [0.2, 0.52 * s], [0., 0.9 * s], [-0.2, 0.52 * s], [-0.17, 0.26 * s]].iter().map(|e: &V2| [e[0] + b[0], e[1] + b[1]]).collect(); put(&v, if b[1] == 0.0 { k[3] } else { k[4] }); } }
        for (w, t) in wheels { for i in 0..10 { let a = i as f64 * st; put(&[at(w, 0.72, a), at(w, 0.9, a - h_ * 0.8), at(w, 1.16, a - h_ * 0.98), at(w, 1.36, a - h_ * 0.72), at(w, 1.535, a), at(w, 1.36, a + h_ * 0.72), at(w, 1.16, a + h_ * 0.98), at(w, 0.9, a + h_ * 0.8)], k[t]);
                let c = at(w, r0 + 0.02, a + h_); if (a + h_).cos().abs() > 0.01 { let v: Vec<V2> = (0..10).map(|q| at(c, if q % 2 == 1 { 0.2 } else { 0.42 }, a + h_ + PI + q as f64 / 10.0 * TAU)).collect(); put(&v, k[5]); } }
            let v: Vec<V2> = (0..20).map(|q| at(w, if q % 2 == 1 { 0.5 } else { 0.76 }, h_ + q as f64 * h_)).collect(); put(&v, k[5]); }
    }
}
fn fields(z: &mut Glazier, x0: f64, y0: f64, x1: f64, y1: f64, k: &[u8]) {
    let (w, hh) = (x1 - x0, y1 - y0); let b = w * 0.17; let mut r = |a: f64, c: f64, d: f64, e: f64, q: u8| z.poly(&[[a, c], [d, c], [d, e], [a, e]], q); r(x0, y0, x1, y1, k[0]); let cuts = [0.0, 0.27, 0.73, 1.0].map(|t| y0 + b + t * (hh - 2.0 * b));
    for y in [y0, cuts[1] - b / 2.0, cuts[2] - b / 2.0, y1 - b] { r(x0 + b, y, x1 - b, y + b, k[0]); for x in [x0, x1 - b] { r(x, y, x + b, y + b, k[1]); } } let span = |f: usize| (cuts[f] + if f > 0 { b / 2.0 } else { 0.0 }, cuts[f + 1] - if f < 2 { b / 2.0 } else { 0.0 });
    for x in [x0, x1 - b] { for f in 0..3 { let (a, e) = span(f); let m = (a + e) / 2.0; if f == 1 { r(x, a, x + b, m, k[0]); r(x, m, x + b, e, k[0]); } else { r(x, a, x + b, e, k[0]); } } }
    for f in 0..3 { let (xa, xb) = (x0 + b, x1 - b); let (ya, yb) = span(f); let (cx, cy, rw, rh) = ((xa + xb) / 2.0, (ya + yb) / 2.0, (xb - xa) / 2.0, (yb - ya) / 2.0);
        for (sx, sy) in [(-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0)] { z.poly(&[[cx, cy], [cx + sx * rw, cy], [cx + sx * rw, cy + sy * rh], [cx, cy + sy * rh]], if f == 1 { k[3] } else { k[2] }); }
        if f != 1 { let m = |p: [V2; 6]| p.map(|e| [cx + e[0] * rw, cy + e[1] * rh]); z.poly(&m([[-0.86, 0.], [-0.5, -0.62], [0.5, -0.62], [0.86, 0.], [0.5, 0.62], [-0.5, 0.62]]), k[4]); z.poly(&m([[-0.66, 0.], [-0.34, -0.42], [0.34, -0.42], [0.66, 0.], [0.34, 0.42], [-0.34, 0.42]]), k[5]); }
        else { for q in -1i32..=1 { let y = cy + q as f64 * rh * 0.6; z.poly(&[[cx, y - rh * 0.3], [cx + rw * 0.62, y], [cx, y + rh * 0.3], [cx - rw * 0.62, y]], k[6]); z.poly(&[[cx, y - rh * 0.15], [cx + rw * 0.3, y], [cx, y + rh * 0.15], [cx - rw * 0.3, y]], k[4]); for s in [-1.0, 1.0] { if q < 1 { z.poly(&[[cx + s * rw, y + rh * 0.08], [cx + s * rw * 0.34, y + rh * 0.3], [cx + s * rw, y + rh * 0.52]], k[7]); } } } }
    }
}
fn pt(x: f64, y: f64, r: f64, a: f64) -> V2 { [x + a.cos() * r, y + a.sin() * r] }

pub fn windows(look: bool) -> Pen {
    let (w, h_) = ((WIN_W * PX + 0.5).floor(), (WIN_CROWN * PX + 0.5).floor()); let z = if look { 2.0 } else { 1.0 }; let mut g = Pen::new((7.0 * w * z) as i32, (h_ * z) as i32); g.scale(z, z); let head = head_pts(WIN_W, WIN_SPRING, WIN_CROWN, 32); let mut z = Glazier { g, r: Rng::new(0), look };
    for v in 0..7usize {
        z.r = Rng::new(21 + v as i32); let q = &SCHEME[v]; let ox = v as f64 * w; let wood = if look { 0x4a2713 } else { 0 }; let came = if look { 0x140b05 } else { 0 }; let xx = |u: f64| ox + (u + WIN_W / 2.0) * PX; let yy = |h: f64| h_ - h * PX;
        let outline = |g: &mut Pen| { g.begin(); g.mv(xx(-WIN_W / 2.0), h_); for p in &head { g.ln(xx(p[0]), yy(p[1])); } g.ln(xx(WIN_W / 2.0), h_); g.close(); }; let bx = |g: &mut Pen, x0: f64, y0: f64, x1: f64, y1: f64| { g.save(); g.begin(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); };
        z.g.save(); outline(&mut z.g); z.g.clip(); z.g.f(wood); z.g.fill_rect(ox, 0.0, w, h_); z.g.join(Join::Round);
        let m = M_FRAME; let lw = (WIN_W - 2.0 * m) / 4.0; let l0 = -WIN_W / 2.0 + m;
        for l in 0..4 {
            let (a, b) = (xx(l0 + l as f64 * lw), xx(l0 + (l + 1) as f64 * lw)); let w = b - a;
            if look { let g = &mut z.g; g.f(0x6b3a1c); g.fill_rect(a + 2.0, yy(1.98), w - 4.0, yy(0.05) - yy(1.98)); for _ in 0..90 { let c = if z.r.r() < 0.5 { 0x281206 } else { 0x965c32 }; g.fa(c, 0.16); let (x, e) = (a + z.r.r() * w, 0.5 + z.r.r() * 2.0); g.fill_rect(x, yy(1.98), e, yy(0.05) - yy(1.98)); }
                g.st(0x31190a); g.lw(3.0); g.stroke_rect(a + w * 0.18, yy(0.5), w * 0.64, yy(0.14) - yy(0.5)); g.sta(0xbe8250, 0.6); g.lw(1.5); g.stroke_rect(a + w * 0.18 + 5.0, yy(0.5) + 5.0, w * 0.64 - 10.0, yy(0.14) - yy(0.5) - 10.0); }
            let gw = w * LEAF_SHARE; let x0 = a + (w - gw) / 2.0; let x1 = x0 + gw; let (y0, y1) = (yy(LEAF_Y1), yy(LEAF_Y0)); bx(&mut z.g, x0, y0, x1, y1); leaf_net(&mut z, q.kind, x0, y0, x1, y1, if l == 0 || l == 3 { q.out } else { q.inn }); let g = &mut z.g; g.restore();
            g.st(if look { 0x2c1608 } else { 0 }); g.lw(4.0); g.stroke_rect(x0, y0, gw, y1 - y0); if look && (l == 1 || l == 2) { g.f(0xb98a4a); g.fill_rect(if l == 1 { b - 9.0 } else { a + 5.0 }, yy(1.1), 4.0, 12.0); }
        }
        z.g.f(if look { 0x3a1d0c } else { 0 }); for l in 0..=4 { z.g.fill_rect(xx(l0 + l as f64 * lw) - 3.0, yy(1.98), 6.0, yy(0.0) - yy(1.98)); }
        let mu = lw;
        for (li, (u0, u1)) in [(-WIN_W / 2.0 + m, -mu - 0.03), (-mu + 0.03, mu - 0.03), (mu + 0.03, WIN_W / 2.0 - m)].into_iter().enumerate() {
            let (x0, x1, y0, y1) = (xx(u0), xx(u1), yy(2.5), yy(2.08)); let (cx, cy) = ((x0 + x1) / 2.0, (y0 + y1) / 2.0); let mid = li == 1; let e = (y1 - y0) / 6.0; let ex = if mid { (x1 - x0) / 26.0 * 1.02 } else { (x1 - x0) / 10.0 }; bx(&mut z.g, x0, y0, x1, y1);
            for i in -15i32..=15 { for j in -4i32..=4 { if (i + j) & 1 != 0 { continue; } let (x, y) = (cx + i as f64 * ex, cy + j as f64 * e); if x < x0 - ex || x > x1 + ex { continue; }
                let k = if mid { let n = (i as f64 / 6.0 + 0.5).floor() as i32; let d = (i - n * 6).abs() + j.abs(); if i.abs() > 11 { q.edge } else if d <= 2 { if n == 0 { q.m[0] } else if n.abs() == 1 { if i.abs() < 5 { q.m[0] } else { q.m[1] } } else { q.m[1] } } else { q.m[2] } } else if i == 0 && j == 0 { q.s[0] } else if i.abs() + j.abs() <= 2 { q.s[1] } else if i.abs() >= 5 { q.edge } else { q.s[2] };
                z.g.begin(); let vv = [[0.0, -1.0], [1.0, 0.0], [0.0, 1.0], [-1.0, 0.0f64]]; for q in 0..4 { let (p0, p1) = (vv[q], vv[(q + 1) % 4]); let sg = |v: f64| if v > 0.0 { 1.0 } else if v < 0.0 { -1.0 } else { 0.0 }; for n in 0..9 { let t = n as f64 / 9.0; let o = 0.055 * (t * TAU).sin() * if q % 2 == 1 { -1.0 } else { 1.0 }; let (px, py) = (p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t); z.g.ln(x + (px + sg(p0[0] + p1[0]) * o) * ex, y + (py + sg(p0[1] + p1[1]) * o) * e); } } z.g.close(); z.finish(x, y, e, k); } }
            z.g.restore();
        }
        let (hx, hy, d, h) = (xx(0.0), yy(2.6 + 0.60), 0.82 * PX, q.hd); let rw = 0.43 * d; bx(&mut z.g, ox, 0.0, ox + w, yy(2.6)); let mut lat = vec![];
        for i in -3i32..=3 { for j in -3i32..=3 { let (x, y) = (hx + (i as f64 * 3f64.sqrt() / 2.0) * d, hy + (j as f64 + if i & 1 != 0 { 0.5 } else { 0.0 }) * d); let r = hypot(x - hx, y - hy); if r < 2.3 * d { lat.push((x, y, r)); } } }
        for &(x, y, _) in &lat { for s in [0.0, 1.0] { let f = pt(x, y, d / 3f64.sqrt(), s * PI / 3.0); for q in 0..6 { let a = PI / 6.0 + q as f64 * PI / 3.0; z.poly(&[f, pt(f[0], f[1], 0.2 * d, a - PI / 6.0), pt(f[0], f[1], 0.33 * d, a), pt(f[0], f[1], 0.2 * d, a + PI / 6.0)], h[4]); } } }
        for &(x, y, _) in &lat { for q in 0..3 { let a = PI / 2.0 + q as f64 * PI / 3.0; let (nx, ny) = (-a.sin(), a.cos()); let c = pt(x, y, d / 2.0, a); for i in [-1.0, 0.0, 1.0] { for s in [-1.0, 1.0] { let at = |t: f64, o: f64| [c[0] + nx * t * 0.093 * d + a.cos() * o, c[1] + ny * t * 0.093 * d + a.sin() * o]; let ou = |t: f64| s * (0.075 + 0.016 * t * t) * d; z.poly(&[at(i - 0.5, 0.0), at(i + 0.5, 0.0), at(i + 0.5, ou(i + 0.5)), at(i - 0.5, ou(i - 0.5))], h[5]); } } } }
        for &(x, y, r) in &lat { let a0 = PI / 12.0; let (ci, co) = if r < 1.0 { (h[0], h[1]) } else if r > 1.2 * d { (h[6], h[7]) } else { (h[2], h[3]) }; let (ri, rt) = (0.56 * rw, 0.63 * rw);
            for q in 0..24 { let a = q as f64 / 24.0 * TAU + a0; let b = a + TAU / 24.0; let (ta, tb) = if q % 2 == 1 { (rt, ri) } else { (ri, rt) }; z.poly(&[pt(x, y, ta, a), pt(x, y, rw, a), pt(x, y, rw * 1.004, (a + b) / 2.0), pt(x, y, rw, b), pt(x, y, tb, b)], co); }
            for q in 0..12 { let a = q as f64 / 12.0 * TAU + a0; let b = a + TAU / 12.0; let c = (a + b) / 2.0; z.poly(&[[x, y], pt(x, y, ri, a), pt(x, y, rt * 0.99, a + (b - a) * 0.3), pt(x, y, rt, c), pt(x, y, rt * 0.99, b - (b - a) * 0.3), pt(x, y, ri, b)], ci); } disc(&mut z.g, x, y, rw * 0.07, came); }
        let g = &mut z.g; g.restore(); g.f(wood); for s in [-1.0, 1.0] { g.fill_rect(xx(s * mu) - 0.03 * PX, 0.0, 0.06 * PX, yy(2.05)); } for [a, b] in RAILS { g.fill_rect(ox, yy(b), w, yy(a) - yy(b)); } g.st(wood); g.lw(2.0 * m * PX); outline(g); g.stroke(); g.f(wood); g.fill_rect(ox, yy(0.06), w, 0.06 * PX);
        if look { for _ in 0..3500 { let c = if z.r.r() < 0.6 { 0xffffff } else { 0x0a0814 }; g.fa(c, z.r.r() * 0.12); let (x, y) = (ox + z.r.r() * w, z.r.r() * h_); g.fill_rect(x, y, 1.4, 1.4); } } g.restore();
    }
    z.g
}
pub fn halo() -> Pen {
    let px = 40.0; let (w, h_) = (184.0, 240.0); let mut g = Pen::new(184, 240); let head = head_pts(WIN_W, WIN_SPRING, WIN_CROWN, 24); let outline = |g: &mut Pen| { let (x, y) = (|u: f64| w / 2.0 + u * px, |h: f64| h_ - (h + 0.85) * px); g.begin(); g.mv(x(-WIN_W / 2.0), y(0.0)); for p in &head { g.ln(x(p[0]), y(p[1])); } g.ln(x(WIN_W / 2.0), y(0.0)); g.close(); };
    g.f(0); g.fill_rect(0.0, 0.0, w, h_); g.blur(16.0); g.f(0xffffff); outline(&mut g); g.fill(); g.blur(0.0); g.mode(Mode::In); g.fill_ink(linear(0.0, 0.0, w, 0.0, &[(0.0, 0, 0.0), (0.15, 0, 1.0), (0.85, 0, 1.0), (1.0, 0, 0.0)])); g.fill_rect(0.0, 0.0, w, h_); g.mode(Mode::Out); g.blur(6.0); g.fa(0, 0.62); outline(&mut g); g.fill(); g
}
