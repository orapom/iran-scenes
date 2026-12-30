// People, as src/lib/people/crowd.js shows them: from afar a whole crowd is one drawing (each at the level his distance asks for), near by each is a figure of his own, the few nearest in full.
// This is the library's part that every place shares: levels by distance. They stand still (no walking, no breathing) in this trial.
use crate::math::*; use crate::read::*; use crate::table::Look;
pub struct Man { pub m: M4, pub at: V3, pub d: [f32; 16], pub tier: [(i32, i32); 3], pub near: [usize; 2], pub close: [usize; 2], pub lod: u8 }   // lod: 0 close, 1 near, 2 far, 3 tiny, 4 dot
pub struct Crowd { pub thing: usize, pub lod: [f64; 3], pub looks: [[Look; 2]; 2], pub loc: [u32; 5], pub mat: usize, pub men: Vec<Man>, pub seen: V3 }
const CLOSE: f64 = 4.5;
impl Crowd {
    pub fn read(r: &mut Rd, look: &impl Fn(&mut Rd) -> Look) -> Crowd {
        let thing = r.uv(); let lod = [r.f() as f64, r.f() as f64, r.f() as f64]; let looks = [0, 1].map(|_| [0, 1].map(|_| look(r))); let loc = std::array::from_fn(|_| r.uv() as u32);
        let men = r.many(|r| { let m = M4(std::array::from_fn(|_| r.f() as f64)); Man { at: [m.0[12], m.0[13], m.0[14]], m, d: std::array::from_fn(|_| r.f()), tier: std::array::from_fn(|_| (r.uv() as i32, r.uv() as i32)), near: [r.uv(), r.uv()], close: [r.uv(), r.uv()], lod: 4 } }); Crowd { thing, lod, looks, loc, mat: 0, men, seen: [1e9; 3] }
    }
    // who is at which level, when the eye has gone half a metre; most: how many may be seen in full
    pub fn levels(&mut self, eye: V3, most: usize) -> bool {
        let d = sub(eye, self.seen); if dot(d, d) <= 0.25 { return false; } self.seen = eye; let [near, far, tiny] = self.lod; let mut close = vec![];
        for (i, p) in self.men.iter_mut().enumerate() { let d = len([p.at[0] - eye[0], p.at[1] + 1.0 - eye[1], p.at[2] - eye[2]]); let was = p.lod; if d < CLOSE + if was == 0 { 0.5 } else { 0.0 } { close.push((d, i)); } p.lod = if d < near + if was < 2 { 1.0 } else { -1.0 } { 1 } else if d < far + if was == 3 { -2.0 } else { 2.0 } { 2 } else if d < tiny + if was == 4 { -2.0 } else { 2.0 } { 3 } else { 4 }; }
        close.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap()); for (_, i) in close.iter().take(most) { self.men[*i].lod = 0; } true
    }
}
