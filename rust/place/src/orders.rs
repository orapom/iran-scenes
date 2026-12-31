// Paints drawing sheets from the orders a scene gave its canvases (tools/carry/orders.js wrote them down, pack.py packed them). A pack holds one or a few sheets and those they are made of.
use crate::paint::*; use crate::read::*; use std::rc::Rc;
const Q: f64 = 1.0 / 32.0; const ONE: [f64; 6] = [1., 0., 0., 1., 0., 0.];
enum Color { Ink(Ink, [f64; 6]) }
struct Done { pen: Pen, tile: Option<Rc<Tile>> }
pub struct Sheets { made: Vec<Done>, outs: Vec<usize>, own: Vec<(i32, Vec<u8>)> }   // own: sheets of numbers (stuff.rs), a pack that holds no orders but only which one and its numbers
impl Sheets {
    pub fn paint(b: &[u8]) -> Sheets { let mut r = Rd { b, at: 0 }; let n = r.uv(); let mut s = Sheets { made: Vec::with_capacity(n), outs: vec![], own: vec![] }; if n == 0 { s.own = crate::stuff::make(&mut r); return s; } for _ in 0..n { let p = s.one(&mut r); s.made.push(Done { pen: p, tile: None }); } s.outs = r.many(|r| r.uv()); s }
    pub fn len(&self) -> usize { self.outs.len().max(self.own.len()) }
    // the k-th sheet as the card takes it: RGBA, not multiplied unless prem; flip: the last row first
    pub fn out(&self, k: usize, flip: bool, prem: bool) -> (i32, i32, Vec<u8>) { if let Some(o) = self.own.get(k) { return (o.0, o.0, o.1.clone()); } let p = &self.made[self.outs[k]].pen; let mut q = Pen::new(p.w, p.h); q.px.copy_from_slice(&p.px); if prem { let n = p.w as usize * 4; if !flip { return (p.w, p.h, q.px); } return (p.w, p.h, q.px.chunks_exact(n).rev().flatten().copied().collect()); } (p.w, p.h, q.done(flip)) }
    fn tile(&mut self, k: usize) -> Rc<Tile> { let d = &mut self.made[k]; d.tile.get_or_insert_with(|| Rc::new(Tile { w: d.pen.w, h: d.pen.h, px: d.pen.px.clone() })).clone() }
    fn one(&mut self, r: &mut Rd) -> Pen {
        let (w, h) = (r.uv() as i32, r.uv() as i32); let mut p = Pen::new(w, h); let four = |r: &mut Rd| { let c = r.take(3); let (a, b, c) = (c[0], c[1], c[2]); [a as f32 / 255.0, b as f32 / 255.0, c as f32 / 255.0, r.f()] }; let mat = |r: &mut Rd| -> [f64; 6] { std::array::from_fn(|_| r.d()) };
        let mut inks: Vec<Color> = vec![]; for _ in 0..r.uv() { inks.push(match r.u8() {
            0 => Color::Ink(Ink::Flat(four(r)), ONE), 3 => { let k = r.uv(); let m = mat(r); Color::Ink(Ink::Tile(self.tile(k)), m) }
            k => { let a: Vec<f64> = (0..if k == 1 { 4 } else { 6 }).map(|_| r.d()).collect(); let m = mat(r); let stops = r.many(|r| (r.f(), four(r))); let g = if k == 1 { Grad { from: [a[0], a[1]], to: [a[2], a[3]], r: 0.0, r0: 0.0, two: false, stops } } else { Grad { from: [a[0], a[1]], to: [a[3], a[4]], r: a[5], r0: a[2], two: a[2] != 0.0 || a[0] != a[3] || a[1] != a[4], stops } }; if g.stops.is_empty() { Color::Ink(Ink::Flat([0.0; 4]), ONE) } else { Color::Ink(Ink::Grad(Rc::new(g)), m) } }
        }); }
        let images = r.many(|r| r.uv()); let masks: Vec<(i32, &[u8])> = (0..r.uv()).map(|_| { let (w, h) = (r.uv(), r.uv()); (w as i32, r.take(w * h)) }).collect(); let mut pix = vec![]; for _ in 0..r.uv() { let (w, h) = (r.uv(), r.uv()); pix.push((w as i32, h as i32, match r.u8() { 0 => Points::Own(r.take(w * h * 4)), 1 => { let k = r.uv(); Points::Slopes(k, r.d()) } _ => Points::Red })); }
        let n = r.uv(); let ops = r.take(n); let (co, an, ik) = (r.row(), r.row(), r.row()); let nf = r.uv(); let fl: Vec<f64> = (0..nf).map(|_| r.f() as f64).collect();
        let (mut c, mut a, mut k, mut f) = (0usize, 0usize, 0usize, 0usize); let (mut x, mut y, mut sx, mut sy) = (0i32, 0i32, 0i32, 0i32); let mut cur = 0i32; let (mut fm, mut pm) = (ONE, ONE); let mut kept: Vec<([f64; 6], [f64; 6])> = vec![];
        for &o in ops { match o {
            0 => p.begin(),
            1 => { sx += co[c]; sy += co[c + 1]; c += 2; x = sx; y = sy; p.mv(x as f64 * Q, y as f64 * Q); }
            2 => { x += co[c]; y += co[c + 1]; c += 2; p.ln(x as f64 * Q, y as f64 * Q); }
            3 | 4 => { let mut v = [0.0; 6]; let n = if o == 3 { 2 } else { 3 }; for i in 0..n { x += co[c]; y += co[c + 1]; c += 2; v[i * 2] = x as f64 * Q; v[i * 2 + 1] = y as f64 * Q; } if o == 3 { p.quad(v[0], v[1], v[2], v[3]); } else { p.curve(v[0], v[1], v[2], v[3], v[4], v[5]); } }
            5 | 6 => {
                x += co[c]; y += co[c + 1]; let rx = co[c + 2] as f64 * Q / 4.0; c += 3; let mut ry = rx; let mut rot = 0.0; if o == 6 { ry = co[c] as f64 * Q / 4.0; c += 1; rot = an[a] as f64 / 1024.0; a += 1; } let (mut a0, mut a1, back) = (an[a] as f64 / 1024.0, an[a + 1] as f64 / 1024.0, an[a + 2] != 0); a += 3; let (px, py) = (x as f64 * Q, y as f64 * Q); let t = std::f64::consts::TAU;
                let turn = if back { a0 - a1 } else { a1 - a0 }; let turn = if turn >= t - 2e-3 { t } else { turn.rem_euclid(t) }; if back { a1 = a0 - turn; p.ellipse_back(px, py, rx, ry, rot, a0, a1); } else { a0 = a0.rem_euclid(t); p.ellipse(px, py, rx, ry, rot, a0, a0 + turn); }
            }
            7 => p.close(), 8 => { p.set(fm); p.fill(); p.set(ONE); } 9 => { p.set(fm); p.evenodd(); p.set(ONE); } 10 => { p.set(ONE); p.stroke_in(pm); }
            11 => { let v: [f64; 4] = std::array::from_fn(|i| co[c + i] as f64 * Q / 8.0); c += 4; p.rect_in(v, fm); }
            12 => { p.clear(fl[f], fl[f + 1], fl[f + 2], fl[f + 3]); f += 4; } 13 => p.clip(), 28 => p.clip_by(true), 14 => { p.save(); kept.push((fm, pm)); } 15 => { p.restore(); if let Some(q) = kept.pop() { (fm, pm) = q; } }
            16 | 17 => { cur += ik[k]; k += 1; let Color::Ink(i, m) = &inks[cur as usize]; if o == 16 { p.fill_ink(i.clone()); fm = *m; } else { p.stroke_ink(i.clone()); pm = *m; } }
            18 => { p.lw(fl[f]); f += 1; } 19 => { p.cap([Cap::Butt, Cap::Round, Cap::Square][fl[f] as usize]); f += 1; } 20 => { p.join([Join::Miter, Join::Round, Join::Miter][fl[f] as usize]); f += 1; } 21 => { p.alpha(fl[f]); f += 1; } 22 => { p.mode(match fl[f] as i32 { 1 => Mode::Lighter, 2 => Mode::Lighten, 5 => Mode::Out, 7 => Mode::In, _ => Mode::Over }); f += 1; } 27 => f += 1,
            23 => { let v = &fl[f..f + 11]; f += 11; let q = &self.made[images[v[0] as usize]].pen; p.image(q, [v[1], v[2], v[3], v[4]], std::array::from_fn(|i| v[5 + i])); }
            24 => { let v = &fl[f..f + 3]; f += 3; let (w, a) = masks[v[0] as usize]; p.set(fm); p.stencil(a, w, v[1] as i32, v[2] as i32); p.set(ONE); }
            25 => { let v = &fl[f..f + 3]; f += 3; let (w, h, q) = &pix[v[0] as usize]; let (px, py) = (v[1] as i32, v[2] as i32); match q { Points::Own(b) => p.points(b, *w, *h, px, py), Points::Slopes(k, st) => { let b = slopes(&self.made[*k].pen, *st); p.points(&b, *w, *h, px, py); } Points::Red => { for d in p.px.chunks_exact_mut(4) { d[1] = d[0]; d[2] = d[0]; } } } }
            _ => {}
        } } p
    }
}
enum Points<'a> { Own(&'a [u8]), Slopes(usize, f64), Red }
// a relief's slopes out of a sheet's blue: normalCanvas() of src/scenes/imam-reza-shrine/paint.js
fn slopes(s: &Pen, k: f64) -> Vec<u8> {
    let (w, h) = (s.w as usize, s.h as usize); let at = |x: usize, y: usize| s.px[(y * w + x) * 4 + 2] as f64 / 255.0; let mut o = vec![255u8; w * h * 4];
    for y in 0..h { let (ym, yp) = (y.saturating_sub(1), (y + 1).min(h - 1)); for x in 0..w { let dx = (at((x + 1).min(w - 1), y) - at(x.saturating_sub(1), y)) * k; let dy = (at(x, yp) - at(x, ym)) * k; let l = (dx * dx + dy * dy + 1.0).sqrt(); let i = (y * w + x) * 4; for (c, v) in [-dx, dy, 1.0].into_iter().enumerate() { o[i + c] = ((v / l * 0.5 + 0.5) * 255.0 + 0.5) as u8; } } } o
}
