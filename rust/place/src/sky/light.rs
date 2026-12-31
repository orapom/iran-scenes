// The light that throws the shadows: src/lib/sun-light.js. It stands where the real sun stands, by night where the moon stands; its place changes in steps of half a degree, and only while nothing would shimmer.
use super::air::smooth; use super::*;
#[derive(Clone, Copy, PartialEq, Default, Debug)] pub enum Whose { #[default] Sun, Moon, Dark }
#[derive(Default)] pub struct Light { pub dir: V3, set: V3, north: f64, pub whose: Whose, pub k: f64, pub open: f64, pub turns: u32, last: f64 }
impl Light {
    pub fn begin(&mut self, north: f64, set: V3) { self.north = north; self.set = norm(set); self.dir = self.set; self.last = -1e9; }
    pub fn follow(&mut self, b: &Bodies, now: f64) {
        let was = self.whose; let (sa, ma) = (b.sun.alt, b.moon.alt); let dusk; let late = smooth(3., 8., -sa); if sa > -3. { self.whose = Whose::Sun; self.k = smooth(-0.5, 5., sa); dusk = 1. - smooth(-2., 2., sa); } else { let up = b.illum > 0.06 && ma > 0.; self.whose = if up { Whose::Moon } else { Whose::Dark }; self.k = if up { late * (0.4 + 0.6 * b.illum) * smooth(0., 8., ma) } else { late * 0.45 * if b.illum > 0.06 { smooth(0., 6., -ma) } else { 1. } }; dusk = 1. - late; } self.open = 1. + 1.2 * dusk;
        let at = if self.whose == Whose::Dark { self.set } else { let q = if self.whose == Whose::Moon { b.moon } else { b.sun }; let (a, h) = ((q.az - self.north) * RAD, q.alt.clamp(2., 88.) * RAD); [a.sin() * h.cos(), h.sin(), -a.cos() * h.cos()] };
        if self.turns == 0 || (self.k > 0. && dot(self.dir, at) < (0.5 * RAD).cos() && (self.whose != was || now - self.last > 70.)) { self.dir = at; self.turns += 1; self.last = now; }
    }
}
