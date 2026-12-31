// People, as src/lib/people/crowd.js shows and moves them: from afar a whole crowd is one drawing (each at the level the distance asks for), near by each is a figure alone, the few nearest in full.
// Those who walk keep to their ground, turn before its edge, go round what stands in the way (src/lib/people/avoid.js, over explore mode's own floor), and families and pairs stay together. A library for every place.
use crate::math::*; use crate::read::*; use crate::table::Looks; use crate::walk::Floor;
#[derive(Clone, Default)] pub struct Go { pub p: V3, pub rot: f64, speed: f64, scale: f64, wide: f64, lean: V2, phase: f64, follow: Option<usize>, d: V2, turn: f64, dir: f64, goal: Option<f64>, look: f64, hand: f64, shut: f64, jam: u32, side: V2 }
pub struct Man { pub m: M4, pub at: V3, pub d: [f32; 16], pub tier: [(i32, i32); 3], pub near: [usize; 2], pub close: [usize; 2], pub lod: u8, pub go: Option<Go>, low: u8 }   // lod: 0 close, 1 near, 2 far, 3 tiny, 4 dot
pub struct Crowd { pub thing: usize, pub lod: [f64; 3], pub looks: [Looks; 2], pub loc: [u32; 5], pub mat: usize, pub men: Vec<Man>, pub seen: V3, pub area: Option<[f64; 4]>, pub shadow: Option<usize>, pub moves: bool, pub told: bool, pub since: f64, rnd: Rng, settled: bool }
const CLOSE: f64 = 4.5; const LOOK: [f64; 3] = [0.45, 0.95, 1.5]; const TURNS: [f64; 11] = [0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.0, -2.0, 2.6, -2.6, PI];
fn about(rot: f64, lean: V2) -> M4 { M4::rot_y(rot).times(&M4::rot_x(lean[0])).times(&M4([lean[1].cos(), lean[1].sin(), 0., 0., -lean[1].sin(), lean[1].cos(), 0., 0., 0., 0., 1., 0., 0., 0., 0., 1.])) }
impl Man {
    fn place(&mut self) { let Some(g) = &self.go else { return }; let w = if g.wide > 0. { (g.wide, 0.5 + 0.5 * g.wide) } else { (1., 1.) }; self.m = about(g.rot, g.lean).times(&M4::scale(g.scale * w.0, g.scale, g.scale * w.1)).at(g.p[0], g.p[1], g.p[2]); self.at = g.p; }
    // the soft shade under the feet
    pub fn shade(&self) -> M4 { let e = &self.m.0; let (s, rot) = match &self.go { Some(g) => (g.scale, g.rot), None => (len([e[4], e[5], e[6]]), e[8].atan2(e[10])) }; let (w, d) = if self.low & 1 == 1 { (0.95, 1.05) } else { (0.62, 0.5) }; M4::rot_y(rot).times(&M4::scale(w * s, 1., d * s)).at(self.at[0], self.at[1] + if self.low & 2 == 2 { -9. } else { 0.012 }, self.at[2]) }
}
fn ok(f: &Floor, x: f64, z: f64, y: f64) -> bool { match f.what(x, z) { None => true, Some((h, solid)) => !solid && (h - y).abs() < 0.45 } }
impl Crowd {
    pub fn read(r: &mut Rd, knots: usize) -> Crowd {
        let thing = r.uv(); let lod = [r.f() as f64, r.f() as f64, r.f() as f64]; let looks = [Looks::read(r, knots), Looks::read(r, knots)]; let ar = [r.d(), r.d(), r.d(), r.d()]; let area = (r.u8() == 1).then_some(ar); let shadow = r.uv().checked_sub(1); let loc = std::array::from_fn(|_| r.uv() as u32);
        let mut men = r.many(|r| { let low = r.u8(); let go = (r.u8() == 1).then(|| { let v: [f64; 14] = std::array::from_fn(|_| r.d()); Go { p: [v[0], v[1], v[2]], rot: v[3], speed: v[4], scale: v[5], wide: v[6], lean: [v[7], v[8]], phase: v[9], follow: if v[10] >= 0. { Some(v[10] as usize) } else { None }, d: [v[11], v[12]], turn: v[13], look: v[9] * 0.02, hand: 1., ..Default::default() } }); let m = M4(std::array::from_fn(|_| r.f() as f64)); Man { at: [m.0[12], m.0[13], m.0[14]], m, d: std::array::from_fn(|_| r.f()), tier: std::array::from_fn(|_| (r.uv() as i32, r.uv() as i32)), near: [r.uv(), r.uv()], close: [r.uv(), r.uv()], lod: 4, go, low } });
        for i in 0..men.len() { let Some((k, dx)) = men[i].go.as_ref().and_then(|g| g.follow.map(|k| (k, g.d[0]))) else { continue }; if let Some(p) = &mut men[k].go { p.side = [p.side[0].min(dx), p.side[1].max(dx)]; } }
        let moves = men.iter().any(|m| m.go.is_some()); Crowd { thing, lod, looks, loc, mat: 0, men, seen: [1e9; 3], area, shadow, moves, told: false, since: 0., rnd: Rng::new(thing as i32 * 7919 + 13), settled: false }
    }
    // who is at which level, when the eye has gone half a metre; most: how many may be seen in full
    pub fn levels(&mut self, eye: V3, most: usize) -> bool {
        let d = sub(eye, self.seen); if dot(d, d) <= 0.25 { return false; } self.seen = eye; let [near, far, tiny] = self.lod; let mut close = vec![];
        for (i, p) in self.men.iter_mut().enumerate() { let d = len([p.at[0] - eye[0], p.at[1] + 1.0 - eye[1], p.at[2] - eye[2]]); let was = p.lod; if d < CLOSE + if was == 0 { 0.5 } else { 0.0 } { close.push((d, i)); } p.lod = if d < near + if was < 2 { 1.0 } else { -1.0 } { 1 } else if d < far + if was == 3 { -2.0 } else { 2.0 } { 2 } else if d < tiny + if was == 4 { -2.0 } else { 2.0 } { 3 } else { 4 }; }
        close.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap()); for (_, i) in close.iter().take(most) { self.men[*i].lod = 0; } true
    }
    fn inside(&self, x: f64, z: f64) -> bool { self.area.map_or(true, |a| x >= a[0] && x <= a[1] && z >= a[2] && z <= a[3]) }
    fn free(&self, f: &Floor, g: &Go, a: f64) -> bool { let (s, c) = a.sin_cos(); LOOK.iter().all(|d| self.inside(g.p[0] + s * d, g.p[2] + c * d) && [g.side[0] - 0.28, 0., g.side[1] + 0.28].iter().all(|k| ok(f, g.p[0] + s * d + c * k, g.p[2] + c * d - s * k, g.p[1]))) }
    // to the nearest free place
    fn out(&self, f: &Floor, g: &mut Go) -> bool { let w = 0.35 + g.side[1].max(-g.side[0]); let mut d = 0.2; while d < 14. { let n = (d * 8f64).ceil() as i32; for k in 0..n { let a = k as f64 / n as f64 * 6.2832 + g.phase; let (x, z) = (g.p[0] + a.sin() * d, g.p[2] + a.cos() * d); if self.inside(x, z) && [[0., 0.], [w, 0.], [-w, 0.], [0., w], [0., -w]].iter().all(|q| ok(f, x + q[0], z + q[1], g.p[1])) { g.p[0] = x; g.p[2] = z; g.goal = None; return true; } } d += if d < 1. { 0.2 } else { 0.4 }; } false }
    // one picture's walking; false: nobody moved
    pub fn walk(&mut self, dt: f64, floor: Option<&Floor>) -> bool {
        if let (Some(f), false) = (floor, self.settled) { self.settled = true; for i in 0..self.men.len() { let Some(mut g) = self.men[i].go.clone() else { continue }; if g.follow.is_none() && f.what(g.p[0], g.p[2]).map_or(false, |q| q.1) { self.out(f, &mut g); self.men[i].go = Some(g); } } }
        let mut any = false;
        for i in 0..self.men.len() { let Some(g) = &self.men[i].go else { continue }; if g.follow.is_some() { continue; } let mut g = g.clone(); any = true; let mut led = false;
            if let Some(f) = floor { g.look -= dt; if g.look <= 0. { g.look = 0.14; if ok(f, g.p[0], g.p[2], g.p[1]) { g.shut = 0.; } else { g.shut += 0.14; if g.shut > 2. { g.shut = 0.; self.out(f, &mut g); } }
                    if !self.free(f, &g, g.goal.unwrap_or(g.rot)) { g.goal = None; for a in TURNS { if self.free(f, &g, g.rot + a * g.hand) { g.goal = Some(g.rot + a * g.hand); g.hand = (a * g.hand).signum(); break; } } if g.goal.is_some() { g.jam = 0; } else { g.goal = Some(g.rot + 2.2 * g.hand); g.jam += 1; if g.jam > 24 { g.jam = 0; self.out(f, &mut g); } } } }
                if let Some(to) = g.goal { let d = (to - g.rot).sin().atan2((to - g.rot).cos()); let m = 2.6 * dt; if d.abs() <= m { g.rot = to; g.goal = None; } else { g.rot += d.signum() * m; } led = true; } }
            if !led && self.area.is_some() { let at = |k: f64| self.inside(g.p[0] + g.rot.sin() * k, g.p[2] + g.rot.cos() * k); if !at(2.2) { if g.dir == 0. { g.dir = if self.rnd.r() < 0.5 { -1. } else { 1. }; } g.rot += g.dir * 1.1 * dt; } else if g.dir != 0. && at(4.) { g.dir = 0.; } }
            let (x, z) = (g.p[0] + g.rot.sin() * g.speed * dt, g.p[2] + g.rot.cos() * g.speed * dt); if floor.map_or(true, |f| ok(f, x, z, g.p[1]) || !ok(f, g.p[0], g.p[2], g.p[1])) { g.p[0] = x; g.p[2] = z; } self.men[i].go = Some(g);
        }
        for i in 0..self.men.len() { let Some((k, d, t)) = self.men[i].go.as_ref().and_then(|g| g.follow.map(|k| (k, g.d, g.turn))) else { continue }; let Some(p) = self.men[k].go.clone() else { continue }; let (s, c) = p.rot.sin_cos(); if let Some(g) = &mut self.men[i].go { g.p = [p.p[0] + d[0] * c + d[1] * s, p.p[1], p.p[2] - d[0] * s + d[1] * c]; g.rot = p.rot + t; } }
        if any { for m in &mut self.men { m.place(); } } any
    }
}
