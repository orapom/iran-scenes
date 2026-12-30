// A drawing sheet like the browser's 2D canvas, as far as the mosque's pictures need one: paths of lines, curves and ellipses, filled (nonzero) or stroked, smoothed by the exact area each
// point is covered by; clipping; gradients; whole sheets drawn onto others; blur. The points are kept as the canvas keeps them: 8 bits, colours multiplied by their opacity.
use crate::math::*;
use std::arch::wasm32::*;
use std::rc::Rc;

#[derive(Clone)]
pub struct Grad { pub from: V2, pub to: V2, pub r: f64, pub r0: f64, pub two: bool, pub stops: Vec<(f32, [f32; 4])> }   // two: between two circles, from (r0) to (r), each with its own middle
// a sheet laid side by side for ever; m: where it lies on the sheet painted on
pub struct Tile { pub w: i32, pub h: i32, pub px: Vec<u8> }
#[derive(Clone)]
pub enum Ink { Flat([f32; 4]), Grad(Rc<Grad>), Tile(Rc<Tile>) }
// 0xrrggbb, opaque; and with an opacity
pub fn h(c: u32) -> Ink { ha(c, 1.0) }
pub fn ha(c: u32, a: f64) -> Ink { Ink::Flat([(c >> 16 & 255) as f32 / 255.0, (c >> 8 & 255) as f32 / 255.0, (c & 255) as f32 / 255.0, a as f32]) }
pub fn rgb(r: i32, g: i32, b: i32) -> Ink { let q = |v: i32| v.clamp(0, 255) as f32 / 255.0; Ink::Flat([q(r), q(g), q(b), 1.0]) }
pub fn rgba(r: f64, g: f64, b: f64, a: f64) -> Ink { let q = |v: f64| ((v + 0.5).floor().clamp(0.0, 255.0) / 255.0) as f32; Ink::Flat([q(r), q(g), q(b), a as f32]) }
fn four(c: u32, a: f64) -> [f32; 4] { match ha(c, a) { Ink::Flat(v) => v, _ => unreachable!() } }
pub fn linear(x0: f64, y0: f64, x1: f64, y1: f64, stops: &[(f64, u32, f64)]) -> Ink { Ink::Grad(Rc::new(Grad { from: [x0, y0], to: [x1, y1], r: 0.0, r0: 0.0, two: false, stops: stops.iter().map(|s| (s.0 as f32, four(s.1, s.2))).collect() })) }
pub fn radial(x: f64, y: f64, r: f64, stops: &[(f64, u32, f64)]) -> Ink { Ink::Grad(Rc::new(Grad { from: [x, y], to: [x, y], r, r0: 0.0, two: false, stops: stops.iter().map(|s| (s.0 as f32, four(s.1, s.2))).collect() })) }

#[derive(Clone, Copy, PartialEq)]
pub enum Cap { Butt, Round, Square }
#[derive(Clone, Copy, PartialEq)]
pub enum Join { Miter, Round }
#[derive(Clone, Copy, PartialEq)]
pub enum Mode { Over, In, Out, Lighter, Lighten }
#[derive(Clone)]
struct Clip { x0: i32, y0: i32, x1: i32, y1: i32, mask: Option<Rc<(Vec<u8>, Vec<(i32, i32)>)>> }   // the mask covers just this box; with it, for each row, its longest stretch that is wholly open
#[derive(Clone)]
struct State { m: [f64; 6], clip: Clip, fill: Ink, stroke: Ink, lw: f64, cap: Cap, join: Join, mode: Mode, blur: f64, alpha: f32 }
#[derive(Default, Clone)]
struct Sub { p: Vec<V2>, closed: bool }
type Ring<'a> = &'a [V2];

pub struct Pen { pub w: i32, pub h: i32, pub px: Vec<u8>, s: State, stack: Vec<State>, path: Vec<Sub>, spare: Vec<Vec<V2>>, cov: Vec<u8>, line: Vec<u8>, acc: Vec<f32>, rows: Vec<(i32, i32)>, ink_m: Option<[f64; 6]> }
fn d255(v: u32) -> u32 { let v = v + 128; (v + (v >> 8)) >> 8 }

impl Pen {
    pub fn new(w: i32, h_: i32) -> Pen { Pen { w, h: h_, px: vec![0; (w * h_ * 4) as usize], s: State { m: [1., 0., 0., 1., 0., 0.], clip: Clip { x0: 0, y0: 0, x1: w, y1: h_, mask: None }, fill: h(0), stroke: h(0), lw: 1.0, cap: Cap::Butt, join: Join::Miter, mode: Mode::Over, blur: 0.0, alpha: 1.0 }, stack: vec![], path: vec![], spare: vec![], cov: vec![], line: vec![], acc: vec![], rows: vec![], ink_m: None } }
    pub fn save(&mut self) { self.stack.push(self.s.clone()); }
    pub fn restore(&mut self) { if let Some(s) = self.stack.pop() { self.s = s; } }
    pub fn fill_ink(&mut self, i: Ink) { self.s.fill = i; } pub fn stroke_ink(&mut self, i: Ink) { self.s.stroke = i; }
    pub fn f(&mut self, c: u32) { self.s.fill = h(c); } pub fn fa(&mut self, c: u32, a: f64) { self.s.fill = ha(c, a); }
    pub fn st(&mut self, c: u32) { self.s.stroke = h(c); } pub fn sta(&mut self, c: u32, a: f64) { self.s.stroke = ha(c, a); }
    pub fn lw(&mut self, w: f64) { if w > 0.0 { self.s.lw = w; } } pub fn cap(&mut self, c: Cap) { self.s.cap = c; } pub fn join(&mut self, j: Join) { self.s.join = j; } pub fn mode(&mut self, m: Mode) { self.s.mode = m; } pub fn blur(&mut self, s: f64) { self.s.blur = s; }
    pub fn set(&mut self, m: [f64; 6]) { self.s.m = m; }
    pub fn alpha(&mut self, a: f64) { self.s.alpha = a as f32; }
    fn shade(&self, i: &Ink) -> Shade {
        let a = self.s.alpha; let m = self.ink_m.as_ref().unwrap_or(&self.s.m); if a >= 1.0 { return Shade::new(i, m); }
        match i { Ink::Flat(c) => Shade::new(&Ink::Flat([c[0], c[1], c[2], c[3] * a]), m), Ink::Grad(g) => { let mut g = (**g).clone(); for q in &mut g.stops { q.1[3] *= a; } Shade::new(&Ink::Grad(Rc::new(g)), m) } Ink::Tile(_) => { let mut s = Shade::new(i, m); s.alpha = (a * 255.0 + 0.5) as u32; s } }
    }
    // the clip as it stands here, for one point
    fn open_at(&self, x: i32, y: i32) -> u32 { let k = &self.s.clip; if x < k.x0 || x >= k.x1 || y < k.y0 || y >= k.y1 { return 0; } match &k.mask { Some(m) => m.0[((y - k.y0) * (k.x1 - k.x0) + x - k.x0) as usize] as u32, None => 255 } }
    // what a drawing of its own covers (words laid out beforehand): w points in a row, laid down at (x, y) in the ink of now
    pub fn stencil(&mut self, a: &[u8], w: i32, x: i32, y: i32) {
        let ink = self.s.fill.clone(); let mut line = self.shade(&ink); let k = self.s.clip.clone(); let mut cov = vec![];
        for (j, r) in a.chunks_exact(w as usize).enumerate() { let yy = y + j as i32; let (x0, x1) = (x.max(k.x0), (x + w).min(k.x1)); if yy < k.y0 || yy >= k.y1 || x0 >= x1 { continue; } cov.clear(); cov.extend_from_slice(&r[(x0 - x) as usize..(x1 - x) as usize]); self.row(x0, yy, &mut cov, &mut line); }
    }
    // a piece (sx, sy, sw, sh) of another sheet laid on, m: from its points to this sheet's; between points it is mixed, as the browser does
    pub fn image(&mut self, o: &Pen, s: [f64; 4], m: [f64; 6]) {
        let d = m[0] * m[3] - m[1] * m[2]; if d == 0.0 { return; } let inv = [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d]; let mut b = [f64::MAX, f64::MAX, f64::MIN, f64::MIN]; for (u, v) in [(0.0, 0.0), (s[2], 0.0), (s[2], s[3]), (0.0, s[3])] { let (x, y) = (m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]); b = [b[0].min(x), b[1].min(y), b[2].max(x), b[3].max(y)]; }
        let k = &self.s.clip; let (x0, y0, x1, y1) = ((b[0].floor() as i32).max(k.x0), (b[1].floor() as i32).max(k.y0), (b[2].ceil() as i32).min(k.x1), (b[3].ceil() as i32).min(k.y1)); let ga = (self.s.alpha * 255.0 + 0.5) as u32; let mode = self.s.mode; let small = inv[0].abs().max(inv[1].abs()).max(inv[2].abs()).max(inv[3].abs()); let n = small.round().max(1.0) as i32;
        let at = |u: f64, v: f64, f: &mut [f64; 4], g: f64| { let (u, v) = (u.clamp(0.5, s[2] - 0.5) + s[0] - 0.5, v.clamp(0.5, s[3] - 0.5) + s[1] - 0.5); let (i, j) = (u.floor(), v.floor()); let (a, b) = (u - i, v - j); for (dx, dy, w) in [(0, 0, (1.0 - a) * (1.0 - b)), (1, 0, a * (1.0 - b)), (0, 1, (1.0 - a) * b), (1, 1, a * b)] { if w <= 1e-9 { continue; } let (x, y) = ((i as i32 + dx).clamp(0, o.w - 1), (j as i32 + dy).clamp(0, o.h - 1)); let q = ((y * o.w + x) * 4) as usize; for c in 0..4 { f[c] += o.px[q + c] as f64 * w * g; } } };
        for y in y0..y1 { for x in x0..x1 {
            let mut f = [0.0; 4]; let mut into = 0.0; let g = 1.0 / (n * n) as f64;
            for j in 0..n { for i in 0..n { let (px, py) = (x as f64 + (i as f64 + 0.5) / n as f64 - m[4], y as f64 + (j as f64 + 0.5) / n as f64 - m[5]); let (u, v) = (inv[0] * px + inv[2] * py, inv[1] * px + inv[3] * py); if u < 0.0 || v < 0.0 || u >= s[2] || v >= s[3] { continue; } into += g; at(u, v, &mut f, g); } } if into <= 0.0 { continue; }
            let c = d255(self.open_at(x, y) * ga); if c == 0 { continue; } let q = f.map(|v| (v + 0.5) as u32); let o = ((y * self.w + x) * 4) as usize; lay(&mut self.px[o..o + 4], q, c, mode);
        } }
    }
    // points put down as they are (RGBA, not multiplied), whatever was there
    pub fn points(&mut self, a: &[u8], w: i32, h: i32, x: i32, y: i32) { for j in 0..h { for i in 0..w { let (xx, yy) = (x + i, y + j); if xx < 0 || yy < 0 || xx >= self.w || yy >= self.h { continue; } let s = ((j * w + i) * 4) as usize; let d = ((yy * self.w + xx) * 4) as usize; let k = a[s + 3] as u32; for c in 0..3 { self.px[d + c] = d255(a[s + c] as u32 * k) as u8; } self.px[d + 3] = k as u8; } } }
    pub fn clear(&mut self, x: f64, y: f64, w: f64, h: f64) { let k = self.s.clip.clone(); for yy in (y.round() as i32).max(k.y0)..((y + h).round() as i32).min(k.y1) { for xx in (x.round() as i32).max(k.x0)..((x + w).round() as i32).min(k.x1) { let o = ((yy * self.w + xx) * 4) as usize; self.px[o..o + 4].fill(0); } } }
    pub fn evenodd(&mut self) { let (w, h) = (self.w as f64, self.h as f64); self.save(); let m = self.ink_m.or(Some(self.s.m)); self.clip_by(true); self.s.m = [1., 0., 0., 1., 0., 0.]; let was = self.ink_m.take(); self.ink_m = m; self.fill_rect(0.0, 0.0, w, h); self.ink_m = was; self.restore(); }
    fn times(&mut self, b: [f64; 6]) { let a = self.s.m; self.s.m = [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
    pub fn translate(&mut self, x: f64, y: f64) { self.times([1., 0., 0., 1., x, y]); } pub fn scale(&mut self, x: f64, y: f64) { self.times([x, 0., 0., y, 0., 0.]); } pub fn rotate(&mut self, a: f64) { let (s, c) = (a.sin(), a.cos()); self.times([c, s, -s, c, 0., 0.]); }
    fn at(&self, x: f64, y: f64) -> V2 { let m = &self.s.m; [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]] }
    fn unit(&self) -> f64 { let m = &self.s.m; (m[0] * m[3] - m[1] * m[2]).abs().sqrt() }

    // ---- the path
    pub fn begin(&mut self) { for s in self.path.drain(..) { if self.spare.len() < 64 { self.spare.push(s.p); } } }
    fn fresh(&mut self) -> Vec<V2> { let mut v = self.spare.pop().unwrap_or_default(); v.clear(); v }
    pub fn mv(&mut self, x: f64, y: f64) { let p = self.at(x, y); let mut v = self.fresh(); v.push(p); self.path.push(Sub { p: v, closed: false }); }
    fn go(&mut self, p: V2) { match self.path.last_mut() { Some(s) if !s.closed => s.p.push(p), Some(s) => { let q = s.p[0]; self.path.push(Sub { p: vec![q, p], closed: false }); } None => { let mut v = self.fresh(); v.push(p); self.path.push(Sub { p: v, closed: false }) } } }
    pub fn ln(&mut self, x: f64, y: f64) { let p = self.at(x, y); self.go(p); }
    pub fn to(&mut self, p: V2) { self.ln(p[0], p[1]); }
    pub fn close(&mut self) { if let Some(s) = self.path.last_mut() { s.closed = true; } }
    fn last(&self) -> V2 { self.path.last().map_or([0.0; 2], |s| if s.closed { s.p[0] } else { s.p[s.p.len() - 1] }) }
    pub fn quad(&mut self, cx: f64, cy: f64, x: f64, y: f64) {
        let (a, b, c) = (self.last(), self.at(cx, cy), self.at(x, y)); let dev = hypot(a[0] - 2.0 * b[0] + c[0], a[1] - 2.0 * b[1] + c[1]); let n = (dev / 0.25).sqrt().ceil().max(1.0) as usize;
        for i in 1..=n { let t = i as f64 / n as f64; let u = 1.0 - t; self.go([u * u * a[0] + 2.0 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2.0 * u * t * b[1] + t * t * c[1]]); }
    }
    pub fn curve(&mut self, x1: f64, y1: f64, x2: f64, y2: f64, x: f64, y: f64) {
        let (a, b, c, d) = (self.last(), self.at(x1, y1), self.at(x2, y2), self.at(x, y)); let dev = hypot(a[0] - 2.0 * b[0] + c[0], a[1] - 2.0 * b[1] + c[1]).max(hypot(b[0] - 2.0 * c[0] + d[0], b[1] - 2.0 * c[1] + d[1])); let n = (dev * 3.0 / 0.25).sqrt().ceil().max(1.0) as usize;
        for i in 1..=n { let t = i as f64 / n as f64; let u = 1.0 - t; let (q0, q1, q2, q3) = (u * u * u, 3.0 * u * u * t, 3.0 * u * t * t, t * t * t); self.go([q0 * a[0] + q1 * b[0] + q2 * c[0] + q3 * d[0], q0 * a[1] + q1 * b[1] + q2 * c[1] + q3 * d[1]]); }
    }
    pub fn ellipse(&mut self, x: f64, y: f64, rx: f64, ry: f64, rot: f64, a0: f64, a1: f64) {
        let sweep = (a1 - a0).min(TAU); if sweep <= 0.0 { return; } let r = rx.max(ry) * self.unit(); let n = ((sweep / (2.0 * (1.0 - 0.06 / r.max(0.12)).clamp(-1.0, 1.0).acos())).ceil().max(3.0) as usize).min(720);
        let (c, s) = (rot.cos(), rot.sin()); let full = sweep >= TAU - 1e-9; let (ds, dc) = (sweep / n as f64).sin_cos(); let (mut sa, mut ca) = a0.sin_cos(); let m = self.s.m;
        for i in 0..=n { if i == n && full { let p = &self.path.last().unwrap().p; let q = p[p.len() - n]; self.go(q); break; } let (u, v) = (rx * ca, ry * sa); let (px, py) = (x + u * c - v * s, y + u * s + v * c); self.go([m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]); let q = sa * dc + ca * ds; ca = ca * dc - sa * ds; sa = q; }
    }
    // the same the other way round, from a0 down to a1
    pub fn ellipse_back(&mut self, x: f64, y: f64, rx: f64, ry: f64, rot: f64, a0: f64, a1: f64) { let n = (((a0 - a1) / (2.0 * (1.0 - 0.06 / rx.max(ry).max(0.12)).clamp(-1.0, 1.0).acos())).ceil().max(3.0) as usize).min(720); let (c, s) = (rot.cos(), rot.sin()); for i in 0..=n { let (q, p) = (a0 + (a1 - a0) * i as f64 / n as f64).sin_cos(); let (u, v) = (rx * p, ry * q); self.ln(x + u * c - v * s, y + u * s + v * c); } }
    // a stroke whose path and width are in the sheet's points, its ink in m
    pub fn stroke_in(&mut self, m: [f64; 6]) { self.ink_m = Some(m); self.stroke(); self.ink_m = None; }
    pub fn rect_in(&mut self, v: [f64; 4], m: [f64; 6]) { self.ink_m = Some(m); self.fill_rect(v[0], v[1], v[2], v[3]); self.ink_m = None; }
    pub fn arc(&mut self, x: f64, y: f64, r: f64, a0: f64, a1: f64) { self.ellipse(x, y, r, r, 0.0, a0, a1); }
    pub fn rect(&mut self, x: f64, y: f64, w: f64, h: f64) { self.mv(x, y); self.ln(x + w, y); self.ln(x + w, y + h); self.ln(x, y + h); self.close(); }
    pub fn poly(&mut self, p: &[V2]) { self.begin(); for q in p { self.ln(q[0], q[1]); } self.close(); }

    // ---- covering: signed areas gathered row by row
    fn cover(&mut self, bx: (i32, i32, i32, i32)) { let n = ((bx.2 - bx.0 + 2) * (bx.3 - bx.1)) as usize; if self.acc.len() < n { self.acc.resize(n, 0.0); } self.rows.clear(); self.rows.resize((bx.3 - bx.1) as usize, (i32::MAX, -1)); }
    fn edge(acc: &mut [f32], rows: &mut [(i32, i32)], bx: (i32, i32, i32, i32), a: V2, b: V2) {
        let (w, hh) = ((bx.2 - bx.0) as f32, (bx.3 - bx.1) as f32); let (mut x0, mut y0, mut x1, mut y1) = ((a[0] - bx.0 as f64) as f32, (a[1] - bx.1 as f64) as f32, (b[0] - bx.0 as f64) as f32, (b[1] - bx.1 as f64) as f32); if y0 == y1 { return; }
        let dir = if y0 < y1 { 1.0 } else { std::mem::swap(&mut x0, &mut x1); std::mem::swap(&mut y0, &mut y1); -1.0f32 }; if y1 <= 0.0 || y0 >= hh { return; } let k = (x1 - x0) / (y1 - y0); if y0 < 0.0 { x0 -= y0 * k; y0 = 0.0; } if y1 > hh { x1 = x0 + (hh - y0) * k; y1 = hh; }
        let mut put = |x0: f32, y0: f32, x1: f32, y1: f32| {   // wholly inside, 0 <= x <= w
            let st = (w as usize) + 2; let k = (x1 - x0) / (y1 - y0); let mut x = x0; let last = (y1.ceil() as usize).min(hh as usize);
            for y in y0 as usize..last {
                let l = y * st; let dy = (y as f32 + 1.0).min(y1) - (y as f32).max(y0); if dy <= 0.0 { continue; } let xn = (x + k * dy).clamp(0.0, w); let d = dy * dir; let (xa, xb) = if x < xn { (x, xn) } else { (xn, x) }; let xf = xa.floor(); let xi = xf as i32; let xc = xb.ceil(); let xe = xc as i32;
                let r = &mut rows[y]; r.0 = r.0.min(xi); r.1 = r.1.max(xe.max(xi + 1)); let q = l + xi as usize;
                if xe <= xi + 1 { let m = 0.5 * (x + xn) - xf; acc[q] += d - d * m; acc[q + 1] += d * m; }
                else { let s = 1.0 / (xb - xa); let f0 = xa - xf; let a0 = 0.5 * s * (1.0 - f0) * (1.0 - f0); let f1 = xb - xc + 1.0; let am = 0.5 * s * f1 * f1; acc[q] += d * a0;
                    if xe == xi + 2 { acc[q + 1] += d * (1.0 - a0 - am); } else { let a1 = s * (1.5 - f0); acc[q + 1] += d * (a1 - a0); for i in xi + 2..xe - 1 { acc[l + i as usize] += d * s; } let a2 = a1 + (xe - xi - 3) as f32 * s; acc[l + (xe - 1) as usize] += d * (1.0 - a2 - am); } acc[l + xe as usize] += d * am; }
                x = xn;
            }
        };
        // what lies left of the box counts at its left edge, what lies right of it not at all
        if x0 >= 0.0 && x1 >= 0.0 && x0 <= w && x1 <= w { put(x0, y0, x1, y1); return; } if x0 >= w && x1 >= w { return; } if x0 <= 0.0 && x1 <= 0.0 { put(0.0, y0, 0.0, y1); return; }
        let mut cut = vec![(y0, x0)]; for e in [0.0, w] { if (x0 < e) != (x1 < e) { let y = y0 + (e - x0) / k; if y > y0 && y < y1 { cut.push((y, e)); } } } cut.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap()); cut.push((y1, x1));
        for q in cut.windows(2) { let ((ya, xa), (yb, xb)) = (q[0], q[1]); if yb <= ya { continue; } let m = (xa + xb) * 0.5; if m >= w { continue; } if m <= 0.0 { put(0.0, ya, 0.0, yb); } else { put(xa.clamp(0.0, w), ya, xb.clamp(0.0, w), yb); } }
    }
    fn bounds(&self, polys: &[Ring], pad: i32) -> Option<(i32, i32, i32, i32)> { let (mut a, mut b, mut c, mut d) = (f64::INFINITY, f64::INFINITY, f64::NEG_INFINITY, f64::NEG_INFINITY); for p in polys { for q in p.iter() { a = a.min(q[0]); b = b.min(q[1]); c = c.max(q[0]); d = d.max(q[1]); } } let k = &self.s.clip; let r = ((a.floor().max(-1e6) as i32 - pad).max(k.x0), (b.floor().max(-1e6) as i32 - pad).max(k.y0), (c.ceil().min(1e6) as i32 + pad).min(k.x1), (d.ceil().min(1e6) as i32 + pad).min(k.y1)); if r.0 < r.2 && r.1 < r.3 { Some(r) } else { None } }
    fn gather(&mut self, polys: &[Ring], bx: (i32, i32, i32, i32)) { self.cover(bx); let (acc, rows) = (&mut self.acc, &mut self.rows); for p in polys { for i in 0..p.len() { Pen::edge(acc, rows, bx, p[i], p[(i + 1) % p.len()]); } } }
    fn put(&mut self, polys: &[Ring], ink: &Ink) {
        if self.s.mode == Mode::In { return self.put_in(polys, ink); } if self.s.blur > 0.0 { return self.put_soft(polys, ink); } let Some(bx) = self.bounds(polys, 0) else { return; }; self.gather(polys, bx); let st = (bx.2 - bx.0 + 2) as usize; let mut line = self.shade(ink); let mut cov = std::mem::take(&mut self.cov); cov.clear(); cov.resize((bx.2 - bx.0) as usize, 0);
        let plain = line.grad.is_none() && self.s.mode == Mode::Over; let w = cov.len(); let mut acc = std::mem::take(&mut self.acc);
        for y in 0..(bx.3 - bx.1) {
            let r = self.rows[y as usize]; if r.1 < 0 { continue; } let acc = &mut acc[y as usize * st..(y as usize + 1) * st]; let (a, b) = (r.0 as usize, (r.1 as usize + 1).min(st)); let e = b.min(w); let mut s = 0.0f32; let mut from = a; let mut x = a; let of = |s: f32| (s.abs().min(1.0) * 255.0 + 0.5) as u8;
            // point by point where an edge runs, in one go where nothing changes for sixteen points or more
            while x < e {
                if plain && x + 16 <= e && still(&acc[x..x + 16]) { let mut z = x + 16; while z + 16 <= e && still(&acc[z..z + 16]) { z += 16; } if from < x { self.row(bx.0 + from as i32, bx.1 + y, &mut cov[from..x], &mut line); } let c = of(s); if c > 0 { self.span(bx.0 + x as i32, bx.1 + y, z - x, c, &mut cov, &mut line); } x = z; from = z; continue; }
                if !plain && x + 8 <= e && still(&acc[x..x + 8]) { let c = of(s); cov[x..x + 8].fill(c); x += 8; continue; }
                if x + 4 <= e { s = four_covers(&acc[x..x + 4], s, &mut cov[x..x + 4]); x += 4; continue; }
                s += acc[x]; cov[x] = of(s); x += 1;
            }
            if from < e { self.row(bx.0 + from as i32, bx.1 + y, &mut cov[from..e], &mut line); } acc[a..b].fill(0.0); if s.abs() > 0.002 && e < w { let c = of(s); self.span(bx.0 + e as i32, bx.1 + y, w - e, c, &mut cov, &mut line); }
        }
        self.acc = acc;
        self.cov = cov;
    }
    // a stretch of points all covered alike
    fn span(&mut self, x: i32, y: i32, n: usize, c: u8, cov: &mut [u8], ink: &mut Shade) {
        if let (Ink3::Flat, true) = (ink.kind(), self.s.mode == Mode::Over) {
            let (a, b) = match &self.s.clip.mask { None => (x, x + n as i32), Some(m) => { let f = m.1[(y - self.s.clip.y0) as usize]; let a = f.0.clamp(x, x + n as i32); (a, f.1.clamp(a, x + n as i32)) } };
            for (p, q) in [(x, a), (b, x + n as i32)] { if p < q { let v = &mut cov[..(q - p) as usize]; v.fill(c); self.row(p, y, v, ink); } } if a >= b { return; }
            let o = ((y * self.w + a) * 4) as usize; let px = &mut self.px[o..o + (b - a) as usize * 4]; let s = ink.flat; let k = if c == 255 { s } else { s.map(|v| d255(v * c as u32)) }; let k8 = k.map(|v| v as u8); if k[3] == 255 { for d in px.chunks_exact_mut(4) { d.copy_from_slice(&k8); } return; }
            let q = u32x4_splat(u32::from_le_bytes(k8)); let i = u8x16_splat(255 - k8[3]); let mut it = px.chunks_exact_mut(16); for d in &mut it { unsafe { let p = d.as_mut_ptr() as *mut v128; v128_store(p, u8x16_add_sat(q, times8(v128_load(p), i))); } }
            for d in it.into_remainder().chunks_exact_mut(4) { blend(d, k, 255); } return;
        }
        let v = &mut cov[..n]; v.fill(c); self.row(x, y, v, ink);
    }
    // one row of points from (x, y), each covered by so much
    fn row(&mut self, x: i32, y: i32, cov: &mut [u8], ink: &mut Shade) {
        let k = &self.s.clip; if let Some(m) = &k.mask { let f = m.1[(y - k.y0) as usize]; if x < f.0 || x + cov.len() as i32 > f.1 { let o = ((y - k.y0) * (k.x1 - k.x0) + x - k.x0) as usize; for (c, m) in cov.iter_mut().zip(&m.0[o..]) { *c = d255(*c as u32 * *m as u32) as u8; } } }
        let o = ((y * self.w + x) * 4) as usize; let px = &mut self.px[o..o + cov.len() * 4]; if self.s.mode == Mode::Out { let a = ink.flat[3]; for (d, &c) in px.chunks_exact_mut(4).zip(cov.iter()) { let k = 255 - d255(a * c as u32); for v in d { *v = d255(*v as u32 * k) as u8; } } return; }
        if self.s.mode == Mode::Lighter || self.s.mode == Mode::Lighten { let m = self.s.mode; let n = ink.tile.as_ref().map(|_| ink.tiles(x, y, cov.len())); for (i, d) in px.chunks_exact_mut(4).enumerate() { if cov[i] == 0 { continue; } let q = match (&n, &ink.grad) { (Some(l), _) => { let c = &l[i * 4..i * 4 + 4]; [c[0] as u32, c[1] as u32, c[2] as u32, c[3] as u32] } (_, Some(g)) => g.at(x + i as i32, y), _ => ink.flat }; lay(d, q, cov[i] as u32, m); } return; }
        if ink.tile.is_some() { let l = ink.tiles(x, y, cov.len()); over(px, &l, cov); return; }
        if let Some(g) = &ink.grad {
            let g = g.clone(); if self.line.len() < cov.len() * 4 { self.line.resize(cov.len() * 4, 0); } let n = cov.len(); let line = &mut self.line[..n * 4];
            if g.g.r <= 0.0 && !g.g.two { let (mut t, dt) = g.along(x, y); for c in line.chunks_exact_mut(4) { c.copy_from_slice(&g.table8[t.clamp(0.0, 255.0) as usize]); t += dt; } } else { for (i, c) in line.chunks_exact_mut(4).enumerate() { c.copy_from_slice(&g.at(x + i as i32, y).map(|v| v as u8)); } }
            over(px, line, cov); return;
        }
        let s = ink.flat.map(|v| v as u8); let q = u32x4_splat(u32::from_le_bytes(s)); let mut i = 0; let n = cov.len(); while i + 4 <= n { over4(&mut px[i * 4..i * 4 + 16], q, &cov[i..i + 4]); i += 4; } while i < n { if cov[i] > 0 { blend(&mut px[i * 4..i * 4 + 4], ink.flat, cov[i] as u32); } i += 1; }
    }
    pub fn fill(&mut self) { let path = std::mem::take(&mut self.path); let i = self.s.fill.clone(); if path.len() == 1 { if path[0].p.len() > 2 { self.put(&[&path[0].p], &i); } } else { let p: Vec<Ring> = path.iter().filter(|s| s.p.len() > 2).map(|s| &s.p[..]).collect(); self.put(&p, &i); } self.path = path; }
    pub fn fill_rect(&mut self, x: f64, y: f64, w: f64, h: f64) {
        let m = self.s.m; let i = self.s.fill.clone(); let (a, b) = (self.at(x, y), self.at(x + w, y + h)); if m[1] != 0.0 || m[2] != 0.0 || self.s.mode == Mode::In || self.s.blur > 0.0 { let (c, d) = (self.at(x + w, y), self.at(x, y + h)); return self.put(&[&[a, c, b, d]], &i); }
        let k = &self.s.clip; let (x0, x1, y0, y1) = (a[0].min(b[0]).max(k.x0 as f64), a[0].max(b[0]).min(k.x1 as f64), a[1].min(b[1]).max(k.y0 as f64), a[1].max(b[1]).min(k.y1 as f64)); if x0 >= x1 || y0 >= y1 { return; }
        let (xi, xe) = (x0.floor() as i32, x1.ceil() as i32); let cx: Vec<f32> = (xi..xe).map(|x| ((x as f64 + 1.0).min(x1) - (x as f64).max(x0)) as f32 * 255.0).collect(); let mut cov = vec![0u8; cx.len()]; let mut line = self.shade(&i);
        for y in y0.floor() as i32..y1.ceil() as i32 { let cy = ((y as f64 + 1.0).min(y1) - (y as f64).max(y0)) as f32; for (c, v) in cov.iter_mut().zip(&cx) { *c = (v * cy + 0.5) as u8; } let n = cov.len(); if n > 24 && line.grad.is_none() { let c = cov[1]; let mut spare = std::mem::take(&mut self.cov); if spare.len() < n { spare.resize(n, 0); } self.span(xi + 1, y, n - 2, c, &mut spare, &mut line); self.cov = spare; self.row(xi, y, &mut cov[..1], &mut line); self.row(xe - 1, y, &mut cov[n - 1..], &mut line); } else { self.row(xi, y, &mut cov, &mut line); } }
    }
    pub fn clip(&mut self) { self.clip_by(false); }
    // odd: what lies inside an even number of rings is out (a ring round a hole)
    pub fn clip_by(&mut self, odd: bool) { let inside = |s: f32| if odd { let v = s.abs() % 2.0; if v > 1.0 { 2.0 - v } else { v } } else { s.abs().min(1.0) };
        let path = std::mem::take(&mut self.path); let polys: Vec<Ring> = path.iter().filter(|s| s.p.len() > 2).map(|s| &s.p[..]).collect(); let old = self.s.clip.clone(); let Some(bx) = self.bounds(&polys, 0) else { self.s.clip = Clip { x0: 0, y0: 0, x1: 0, y1: 0, mask: None }; self.path = path; return; };
        self.gather(&polys, bx); let st = (bx.2 - bx.0 + 2) as usize; let w = st - 2; let mut mask = vec![0u8; w * (bx.3 - bx.1) as usize]; let mut all = true;
        for y in 0..(bx.3 - bx.1) as usize { let r = self.rows[y]; if r.1 >= 0 { let acc = &mut self.acc[y * st..(y + 1) * st]; let mut s = 0.0; for x in r.0 as usize..(r.1 as usize + 1).min(w) { s += acc[x]; mask[y * w + x] = (inside(s) * 255.0 + 0.5) as u8; } if s.abs() > 0.002 { mask[y * w + (r.1 as usize + 1).min(w)..(y + 1) * w].fill((inside(s) * 255.0 + 0.5) as u8); } for v in &mut acc[r.0 as usize..(r.1 as usize + 1).min(st)] { *v = 0.0; } }
            if let Some(m) = &old.mask { let m = &m.0; let o = (bx.1 + y as i32 - old.y0) as usize * (old.x1 - old.x0) as usize + (bx.0 - old.x0) as usize; for x in 0..w { mask[y * w + x] = d255(mask[y * w + x] as u32 * m[o + x] as u32) as u8; } } if all { all = mask[y * w..(y + 1) * w].iter().all(|&v| v == 255); } }
        self.s.clip = Clip { x0: bx.0, y0: bx.1, x1: bx.2, y1: bx.3, mask: if all { None } else {
            let open = (0..(bx.3 - bx.1) as usize).map(|y| { let r = &mask[y * w..(y + 1) * w]; let (mut best, mut x) = ((0, 0), 0); while x < w { if r[x] != 255 { x += 1; continue; } let a = x; while x < w && r[x] == 255 { x += 1; } if x - a > best.1 - best.0 { best = (a, x); } } (bx.0 + best.0 as i32, bx.0 + best.1 as i32) }).collect(); Some(Rc::new((mask, open))) } }; self.path = path;
    }

    // ---- a line's outline: both its sides as one closed ring, so that every point is covered once
    pub fn stroke(&mut self) {
        let hw = self.s.lw * self.unit() / 2.0; let mut out: Vec<Vec<V2>> = vec![]; let (cap, join) = (self.s.cap, self.s.join); let arc = (1.0 - 0.06 / hw.max(0.12)).clamp(-1.0, 1.0).acos() * 2.0;
        for s in &self.path {
            let mut p: Vec<V2> = Vec::with_capacity(s.p.len() + 1); for q in &s.p { if p.last().map_or(true, |l| hypot(l[0] - q[0], l[1] - q[1]) > 1e-6) { p.push(*q); } } let mut closed = s.closed; if closed && p.len() > 1 { let (a, b) = (p[0], p[p.len() - 1]); if hypot(a[0] - b[0], a[1] - b[1]) < 1e-6 { p.pop(); } } if p.len() < 3 { closed = false; }
            if p.len() < 2 { if cap == Cap::Round && !p.is_empty() && s.p.len() > 1 { out.push((0..16).map(|i| { let a = i as f64 / 16.0 * TAU; [p[0][0] + a.cos() * hw, p[0][1] + a.sin() * hw] }).collect()); } continue; }
            if cap == Cap::Square && !closed { let n = p.len(); for (i, j) in [(0, 1), (n - 1, n - 2)] { let (a, b) = (p[i], p[j]); let l = hypot(a[0] - b[0], a[1] - b[1]); p[i] = [a[0] + (a[0] - b[0]) / l * hw, a[1] + (a[1] - b[1]) / l * hw]; } }
            let n = p.len(); let dir = |i: usize| -> V2 { let (a, b) = (p[i % n], p[(i + 1) % n]); let l = hypot(b[0] - a[0], b[1] - a[1]); [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
            // round about q from the direction a0, by `turn`
            let fan = |o: &mut Vec<V2>, q: V2, a0: f64, turn: f64| { let k = (turn.abs() / arc).ceil().max(1.0) as usize; for i in 1..k { let a = a0 + turn * i as f64 / k as f64; o.push([q[0] + a.cos() * hw, q[1] + a.sin() * hw]); } };
            let side = |o: &mut Vec<V2>, q: V2, d0: V2, d1: V2| {   // the left side's corner at q
                let (n0, n1) = ([d0[1], -d0[0]], [d1[1], -d1[0]]); let c = d0[0] * d1[0] + d0[1] * d1[1]; let x = d0[0] * d1[1] - d0[1] * d1[0];
                if c > 0.97 { let k = hw / (1.0 + c); o.push([q[0] + (n0[0] + n1[0]) * k, q[1] + (n0[1] + n1[1]) * k]); return; }
                o.push([q[0] + n0[0] * hw, q[1] + n0[1] * hw]); if x < 0.0 { o.push(q); }   // (the inner side goes through the corner itself)
                else if join == Join::Round { fan(o, q, n0[1].atan2(n0[0]), x.atan2(c)); } else if ((1.0 - c) / 2.0).sqrt() < 1.0 && 1.0 / ((1.0 + c) / 2.0).max(1e-9).sqrt() <= 10.0 { let k = hw / (1.0 + c); o.push([q[0] + (n0[0] + n1[0]) * k, q[1] + (n0[1] + n1[1]) * k]); }
                o.push([q[0] + n1[0] * hw, q[1] + n1[1] * hw]);
            };
            if closed { let mut a = Vec::with_capacity(n * 2); for i in 0..n { side(&mut a, p[i], dir((i + n - 1) % n), dir(i)); } out.push(a); let mut b = Vec::with_capacity(n * 2); for i in (0..n).rev() { let (d0, d1) = (dir(i), dir((i + n - 1) % n)); side(&mut b, p[i], [-d0[0], -d0[1]], [-d1[0], -d1[1]]); } out.push(b); }
            else {
                let mut a = Vec::with_capacity(n * 2 + 16); let (d, e) = (dir(0), dir(n - 2)); a.push([p[0][0] + d[1] * hw, p[0][1] - d[0] * hw]); for i in 1..n - 1 { side(&mut a, p[i], dir(i - 1), dir(i)); } let q = p[n - 1]; a.push([q[0] + e[1] * hw, q[1] - e[0] * hw]); if cap == Cap::Round { fan(&mut a, q, (-e[0]).atan2(e[1]), PI); } a.push([q[0] - e[1] * hw, q[1] + e[0] * hw]);
                for i in (1..n - 1).rev() { let (d0, d1) = (dir(i), dir(i - 1)); side(&mut a, p[i], [-d0[0], -d0[1]], [-d1[0], -d1[1]]); } a.push([p[0][0] - d[1] * hw, p[0][1] + d[0] * hw]); if cap == Cap::Round { fan(&mut a, p[0], d[0].atan2(-d[1]), PI); } out.push(a);
            }
        }
        let i = self.s.stroke.clone(); let o: Vec<Ring> = out.iter().map(|v| &v[..]).collect(); self.put(&o, &i);
    }
    pub fn stroke_rect(&mut self, x: f64, y: f64, w: f64, h: f64) { let was = std::mem::take(&mut self.path); self.rect(x, y, w, h); self.stroke(); self.path = was; }

    // ---- seldom used: only the glare round the windows
    fn soft(&mut self, polys: &[Ring]) -> Vec<f32> {   // the covering of the whole sheet, blurred
        let bx = (0, 0, self.w, self.h); self.gather(polys, bx); let (w, hh, st) = (self.w as usize, self.h as usize, self.w as usize + 2); let mut a = vec![0f32; w * hh]; for y in 0..hh { let mut s = 0.0; for x in 0..w { s += self.acc[y * st + x]; a[y * w + x] = s.abs().min(1.0); } for v in &mut self.acc[y * st..(y + 1) * st] { *v = 0.0; } }
        let sg = self.s.blur; if sg <= 0.0 { return a; } let r = (sg * 3.0).ceil() as i32; let k: Vec<f32> = (-r..=r).map(|i| (-(i * i) as f64 / (2.0 * sg * sg)).exp() as f32).collect(); let sum: f32 = k.iter().sum(); let mut b = vec![0f32; w * hh];
        for y in 0..hh { for x in 0..w { let mut s = 0.0; for (i, q) in k.iter().enumerate() { let xx = x as i32 + i as i32 - r; if xx >= 0 && xx < w as i32 { s += a[y * w + xx as usize] * q; } } b[y * w + x] = s / sum; } } for y in 0..hh { for x in 0..w { let mut s = 0.0; for (i, q) in k.iter().enumerate() { let yy = y as i32 + i as i32 - r; if yy >= 0 && yy < hh as i32 { s += b[yy as usize * w + x] * q; } } a[y * w + x] = s / sum; } } a
    }
    fn put_soft(&mut self, polys: &[Ring], ink: &Ink) { let a = self.soft(polys); let mut line = self.shade(ink); let w = self.w as usize; for y in 0..self.h { let mut c: Vec<u8> = a[y as usize * w..(y as usize + 1) * w].iter().map(|v| (v * 255.0 + 0.5) as u8).collect(); self.row(0, y, &mut c, &mut line); } }
    fn put_in(&mut self, polys: &[Ring], ink: &Ink) { let a = self.soft(polys); let line = self.shade(ink); for y in 0..self.h { for x in 0..self.w { let i = (y * self.w + x) as usize; let s = match &line.grad { Some(g) => g.at(x, y)[3], None => line.flat[3] }; let k = (a[i] * s as f32 + 0.5) as u32; for v in &mut self.px[i * 4..i * 4 + 4] { *v = d255(*v as u32 * k) as u8; } } } }

    // another sheet laid on, w x h of this one's measure, its corner at the origin (only where a point falls on a point: turned over, not stretched)
    pub fn sheet(&mut self, o: &Pen, w: f64, h: f64) {
        let m = self.s.m; let (kx, ky) = (o.w as f64 / w, o.h as f64 / h); let k = self.s.clip.clone(); let (a, b) = (self.at(0.0, 0.0), self.at(w, h)); let (x0, x1, y0, y1) = ((a[0].min(b[0]).round() as i32).max(k.x0), (a[0].max(b[0]).round() as i32).min(k.x1), (a[1].min(b[1]).round() as i32).max(k.y0), (a[1].max(b[1]).round() as i32).min(k.y1));
        for y in y0..y1 { let v = (((y as f64 + 0.5 - m[5]) / m[3] * ky).floor() as i32).clamp(0, o.h - 1); for x in x0..x1 { let u = (((x as f64 + 0.5 - m[4]) / m[0] * kx).floor() as i32).clamp(0, o.w - 1); let s = ((v * o.w + u) * 4) as usize; let s = [o.px[s] as u32, o.px[s + 1] as u32, o.px[s + 2] as u32, o.px[s + 3] as u32]; if s[3] == 0 { continue; }
            let c = match &k.mask { Some(m) => m.0[((y - k.y0) * (k.x1 - k.x0) + x - k.x0) as usize] as u32, None => 255 }; let d = ((y * self.w + x) * 4) as usize; blend(&mut self.px[d..d + 4], s, c); } }
    }
    // the sheet as the graphics card gets it: colours no longer multiplied by their opacity
    // flip: the last row first, as WebGL counts them
    pub fn done(mut self, flip: bool) -> Vec<u8> { if flip { let n = self.w as usize * 4; let h = self.h as usize; for y in 0..h / 2 { let (a, b) = self.px.split_at_mut((h - 1 - y) * n); a[y * n..(y + 1) * n].swap_with_slice(&mut b[..n]); } } for p in self.px.chunks_exact_mut(4) { let a = p[3] as u32; if a != 255 && a != 0 { for v in &mut p[..3] { *v = ((*v as u32 * 255 + a / 2) / a).min(255) as u8; } } } self.px }
}
// two rows of bytes multiplied as parts of 255, rounded as d255() does
#[inline(always)]
fn times8(a: v128, b: v128) -> v128 { let h = u16x8_splat(128); let f = |v: v128| { let v = i16x8_add(v, h); u16x8_shr(i16x8_add(v, u16x8_shr(v, 8)), 8) }; u8x16_narrow_i16x8(f(u16x8_extmul_low_u8x16(a, b)), f(u16x8_extmul_high_u8x16(a, b))) }
// four points of colour q laid over four points, each covered by its own share
#[inline(always)]
fn over4(d: &mut [u8], q: v128, cov: &[u8]) {
    let c = u32::from_le_bytes([cov[0], cov[1], cov[2], cov[3]]); if c == 0 { return; } let k = if c == u32::MAX { q } else { let c = u32x4_splat(c); times8(q, i8x16_shuffle::<0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3>(c, c)) };
    let a = i8x16_shuffle::<3, 3, 3, 3, 7, 7, 7, 7, 11, 11, 11, 11, 15, 15, 15, 15>(k, k); unsafe { let p = d.as_mut_ptr() as *mut v128; v128_store(p, u8x16_add_sat(k, times8(v128_load(p), v128_not(a)))); }
}
fn over(px: &mut [u8], line: &[u8], cov: &[u8]) { let n = cov.len(); let mut i = 0; while i + 4 <= n { over4(&mut px[i * 4..i * 4 + 16], unsafe { v128_load(line[i * 4..i * 4 + 16].as_ptr() as *const v128) }, &cov[i..i + 4]); i += 4; } while i < n { let s = [line[i * 4] as u32, line[i * 4 + 1] as u32, line[i * 4 + 2] as u32, line[i * 4 + 3] as u32]; if cov[i] > 0 { blend(&mut px[i * 4..i * 4 + 4], s, cov[i] as u32); } i += 1; } }
// the sums of four areas on top of s, as four coverings; the last sum handed on
#[inline(always)]
fn four_covers(a: &[f32], s: f32, c: &mut [u8]) -> f32 {
    let z = f32x4_splat(0.0); let v = unsafe { v128_load(a.as_ptr() as *const v128) }; let v = f32x4_add(v, i32x4_shuffle::<0, 4, 5, 6>(z, v)); let v = f32x4_add(v, i32x4_shuffle::<0, 1, 4, 5>(z, v)); let v = f32x4_add(v, f32x4_splat(s));
    let i = u32x4_trunc_sat_f32x4(f32x4_add(f32x4_mul(f32x4_pmin(f32x4_abs(v), f32x4_splat(1.0)), f32x4_splat(255.0)), f32x4_splat(0.5))); let n = u16x8_narrow_i32x4(i, i); c.copy_from_slice(&u32x4_extract_lane::<0>(u8x16_narrow_i16x8(n, n)).to_le_bytes()); f32x4_extract_lane::<3>(v)
}
#[inline(always)]
fn blend(d: &mut [u8], s: [u32; 4], c: u32) { let k = if c == 255 { s } else { s.map(|v| d255(v * c)) }; let i = 255 - k[3]; for q in 0..4 { d[q] = (k[q] + d255(d[q] as u32 * i)).min(255) as u8; } }

// an ink ready to lay on: its colour multiplied by its opacity, or a gradient in the sheet's own points
struct Shade { flat: [u32; 4], grad: Option<Rc<Ramp>>, tile: Option<(Rc<Tile>, [f64; 6])>, alpha: u32 }
enum Ink3 { Flat, Grad }
impl Shade {
    fn kind(&self) -> Ink3 { if self.grad.is_some() || self.tile.is_some() { Ink3::Grad } else { Ink3::Flat } }
    fn tiles(&self, x: i32, y: i32, n: usize) -> Vec<u8> {
        let (t, m) = self.tile.as_ref().unwrap(); let mut out = vec![0u8; n * 4]; let whole = m[0] == 1.0 && m[3] == 1.0 && m[1] == 0.0 && m[2] == 0.0 && m[4].fract().abs() < 1e-3 && m[5].fract().abs() < 1e-3;
        for (i, c) in out.chunks_exact_mut(4).enumerate() {
            let (px, py) = (x as f64 + i as f64 + 0.5, y as f64 + 0.5); let (u, v) = (m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]); let pick = |a: i32, b: i32| { let o = ((b.rem_euclid(t.h) * t.w + a.rem_euclid(t.w)) * 4) as usize; &t.px[o..o + 4] };
            if whole { c.copy_from_slice(pick((u + 1e-3).floor() as i32, (v + 1e-3).floor() as i32)); } else { let (u, v) = (u - 0.5, v - 0.5); let (a, b) = (u.floor(), v.floor()); let (f, g) = (u - a, v - b); let (a, b) = (a as i32, b as i32); let q = [pick(a, b), pick(a + 1, b), pick(a, b + 1), pick(a + 1, b + 1)]; for k in 0..4 { c[k] = (q[0][k] as f64 * (1.0 - f) * (1.0 - g) + q[1][k] as f64 * f * (1.0 - g) + q[2][k] as f64 * (1.0 - f) * g + q[3][k] as f64 * f * g + 0.5) as u8; } }
            if self.alpha < 255 { for v in c { *v = d255(*v as u32 * self.alpha) as u8; } }
        } out
    }
}
// one point laid on in the ways that are not simply `over`
fn lay(d: &mut [u8], s: [u32; 4], c: u32, m: Mode) {
    match m { Mode::Lighter => { for q in 0..4 { d[q] = (d[q] as u32 + d255(s[q] * c)).min(255) as u8; } }
        Mode::Lighten => { let k = s.map(|v| d255(v * c)); let b = d[3] as u32; for q in 0..3 { let v = d[q] as u32; d[q] = (k[q] + v).saturating_sub(d255(k[q] * b).min(d255(v * k[3]))).min(255) as u8; } d[3] = (k[3] + b - d255(k[3] * b)).min(255) as u8; }
        _ => blend(d, s, c) }
}
fn still(a: &[f32]) -> bool { a.iter().fold(0u32, |s, v| s | (v.to_bits() << 1)) == 0 }
struct Ramp { inv: [f64; 6], g: Rc<Grad>, table: Vec<[u32; 4]>, table8: Vec<[u8; 4]> }
impl Shade {
    fn new(i: &Ink, m: &[f64; 6]) -> Shade {
        let pre = |c: &[f32; 4]| [(c[0] * c[3] * 255.0 + 0.5) as u32, (c[1] * c[3] * 255.0 + 0.5) as u32, (c[2] * c[3] * 255.0 + 0.5) as u32, (c[3] * 255.0 + 0.5) as u32];
        match i { Ink::Flat(c) => Shade { flat: pre(c), grad: None, tile: None, alpha: 255 }, Ink::Grad(g) => { let d = 1.0 / (m[0] * m[3] - m[1] * m[2]); let inv = [m[3] * d, -m[1] * d, -m[2] * d, m[0] * d, (m[2] * m[5] - m[3] * m[4]) * d, (m[1] * m[4] - m[0] * m[5]) * d];
            let table: Vec<[u32; 4]> = (0..256).map(|i| { let t = i as f32 / 255.0; let s = &g.stops; let n = s.len(); let c = if t <= s[0].0 { s[0].1 } else if t >= s[n - 1].0 { s[n - 1].1 } else { let k = (1..n).find(|&k| t <= s[k].0).unwrap(); let (a, b) = (&s[k - 1], &s[k]); let q = (t - a.0) / (b.0 - a.0).max(1e-9); std::array::from_fn(|j| a.1[j] + (b.1[j] - a.1[j]) * q) }; pre(&c) }).collect(); let table8 = table.iter().map(|c| c.map(|v| v as u8)).collect(); Shade { flat: [0; 4], grad: Some(Rc::new(Ramp { inv, g: g.clone(), table, table8 })), tile: None, alpha: 255 } }
            Ink::Tile(t) => { let d = 1.0 / (m[0] * m[3] - m[1] * m[2]); Shade { flat: [0; 4], grad: None, tile: Some((t.clone(), [m[3] * d, -m[1] * d, -m[2] * d, m[0] * d, (m[2] * m[5] - m[3] * m[4]) * d, (m[1] * m[4] - m[0] * m[5]) * d])), alpha: 255 } } }
    }
}
impl Grad {
    // between two circles: the last of the circles through p that has a radius
    fn cone(&self, p: V2) -> Option<f64> {
        let (cx, cy, dr) = (self.to[0] - self.from[0], self.to[1] - self.from[1], self.r - self.r0); let (px, py) = (p[0] - self.from[0], p[1] - self.from[1]); let a = cx * cx + cy * cy - dr * dr; let b = px * cx + py * cy + self.r0 * dr; let c = px * px + py * py - self.r0 * self.r0; let ok = |t: f64| self.r0 + t * dr >= 0.0;
        if a.abs() < 1e-9 { if b == 0.0 { return None; } let t = c / (2.0 * b); return ok(t).then_some(t); } let d = b * b - a * c; if d < 0.0 { return None; } let q = d.sqrt(); let (t, u) = ((b + q) / a, (b - q) / a); let (hi, lo) = if t > u { (t, u) } else { (u, t) }; if ok(hi) { Some(hi) } else if ok(lo) { Some(lo) } else { None }
    }
}
impl Ramp {
    // a straight gradient along a row: where in the table the first point lies, and the step from point to point
    fn along(&self, x: i32, y: i32) -> (f32, f32) { let m = &self.inv; let g = &self.g; let d = [g.to[0] - g.from[0], g.to[1] - g.from[1]]; let l = (d[0] * d[0] + d[1] * d[1]).max(1e-12); let (x, y) = (x as f64 + 0.5, y as f64 + 0.5); let p = [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; ((((p[0] - g.from[0]) * d[0] + (p[1] - g.from[1]) * d[1]) / l * 255.0 + 0.5) as f32, ((m[0] * d[0] + m[1] * d[1]) / l * 255.0) as f32) }
    #[inline] fn at(&self, x: i32, y: i32) -> [u32; 4] { let (x, y) = (x as f64 + 0.5, y as f64 + 0.5); let m = &self.inv; let p = [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; let g = &self.g; if g.two { return match g.cone(p) { Some(t) => self.table[(t.clamp(0.0, 1.0) * 255.0 + 0.5) as usize], None => [0; 4] }; } let t = if g.r > 0.0 { hypot(p[0] - g.from[0], p[1] - g.from[1]) / g.r } else { let d = [g.to[0] - g.from[0], g.to[1] - g.from[1]]; let l = d[0] * d[0] + d[1] * d[1]; if l == 0.0 { return [0; 4]; } ((p[0] - g.from[0]) * d[0] + (p[1] - g.from[1]) * d[1]) / l }; self.table[(t.clamp(0.0, 1.0) * 255.0 + 0.5) as usize] } }
