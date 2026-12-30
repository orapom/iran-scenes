// Surfaces made of many small flat tiles, each corner carrying its distances to the tile's edges and its place on it (facets.js).
use crate::geo::*; use crate::math::*;
#[derive(Clone, Copy, PartialEq)]
pub struct Pt { pub p: V3, pub s: f64, pub ao: f64 }
#[derive(Clone, Copy, PartialEq)]
pub enum Kind { Wall = 0, Kite = 1, Star = 2, Cap = 4, Plain = 7 }
pub struct Facet { pub kind: Kind, pub seed: f64, pub p: Vec<Pt>, pub tris: Vec<[Pt; 3]>, pub ed: Vec<[V3; 2]>, pub r: f64 }
fn unit(a: V3) -> V3 { let l = len(a); let l = if l == 0.0 { 1.0 } else { l }; [a[0] / l, a[1] / l, a[2] / l] }

// toward: the side a facet is seen from; apex: the middle of the cap
pub fn geo(facets: &[Facet], toward: impl Fn(&Facet) -> V3, apex: V3) -> Geo {
    let mut g = Geo::default();
    for f in facets {
        let p: Vec<V3> = f.p.iter().map(|q| q.p).collect(); let n = p.len(); let mut m = [0.0; 3]; for q in &p { m = add(m, *q); } m = m.map(|v| v / n as f64);
        let mut nn = [0.0; 3]; for i in 0..n { nn = add(nn, cross(sub(p[i], m), sub(p[(i + 1) % n], m))); } nn = unit(nn);
        let y = if f.kind == Kind::Wall { [0., 1., 0.] } else { sub(p[if n > 3 { 2 } else { 1 }], p[0]) }; let y = unit(sub(y, mul(nn, dot(y, nn)))); let x = cross(y, nn); let c = if f.kind == Kind::Cap { apex } else { m };
        let ring: Vec<[V3; 2]> = if f.ed.is_empty() { (0..n).map(|i| [p[i], p[(i + 1) % n]]).collect() } else { f.ed.clone() };
        let e: Vec<(V3, V3)> = ring.iter().filter_map(|&[a, b]| { let d = unit(sub(b, a)); let mut q = unit(cross(nn, d)); if dot(sub(m, a), q) < 0.0 { q = mul(q, -1.0); } if len(sub(b, a)) < 1e-4 { None } else { Some((a, q)) } }).collect();
        let rho = e.iter().map(|(a, q)| dot(sub(m, *a), *q)).fold(f64::INFINITY, f64::min); let eye = toward(f); let big = f.kind == Kind::Cap;
        let s = (f.seed * 12.9898 + p[0][0] * 3.1).sin() * 43758.5453; let s = s - s.floor(); let fan: Vec<[Pt; 3]>; let tris = if f.tris.is_empty() { fan = (0..n - 2).map(|i| [f.p[0], f.p[i + 1], f.p[i + 2]]).collect(); &fan } else { &f.tris };
        for t in tris { let flip = dot(cross(sub(t[1].p, t[0].p), sub(t[2].p, t[0].p)), sub(eye, t[0].p)) < 0.0; for q in if flip { [t[0], t[2], t[1]] } else { *t } {
            g.pos.extend(q.p.map(|v| v as f32)); g.col.extend([q.ao as f32; 3]); for k in 0..4 { g.edge.push(if big || k >= e.len() { 9.0 } else { dot(sub(q.p, e[k].0), e[k].1) as f32 }); }
            let r = sub(q.p, c); g.tile.extend([dot(r, x) as f32, dot(r, y) as f32, f.kind as i32 as f32, s as f32]); g.rho.push(if big { f.r } else { rho } as f32);
        } }
    }
    g.face_normals()
}
