// What a part hands over: meshes with their shapes, surfaces and places. (The drawing itself: draw.rs.)
use crate::geo::Geo;
use crate::math::*;

// the drawn sheets, by number: sheets/mod.rs paints them
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
#[repr(u8)]
pub enum Sheet { Light, Look, Halo, Brick, Qibla, PanelNorth, PanelMihrab, PanelWest, Ground, DomeFloral, Stone, Floor, Rug0, Rug1, Rug2, Rug3, Rug4, Rug5, Rug6, Runner, Band, ArchFloral, Dots, DomeBrick, Net, Wood, None }
pub const SHEETS: usize = Sheet::None as usize;
impl Sheet { pub fn of(i: usize) -> Sheet { assert!(i < SHEETS); unsafe { std::mem::transmute(i as u8) } } }

// one for each shader text (rust/shaders/)
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
#[repr(u8)]
pub enum Prog { Shade, ShadeMany, Stone, Floor, Plain, Wall, Facet, Rug, GlassIn, GlassOut, Timber, Copper, Glow, Wood, Cloth, Vault, RugShadeBack, RugShade, Halo, Beam }
pub const PROGS: usize = Prog::Beam as usize + 1;

#[derive(Clone, Copy, PartialEq)]
pub enum Blend { No, Over, Add }
#[derive(Clone)]
pub struct Mat { pub prog: Prog, pub color: V3, pub emissive: V3, pub rough: f64, pub metal: f64, pub opacity: f64, pub map: Sheet, pub uv: [f64; 2], pub tint: V3, pub wear: f64, pub two: bool, pub blend: Blend }
impl Mat {
    pub fn new(prog: Prog) -> Mat { Mat { prog, color: [1.0; 3], emissive: [0.0; 3], rough: 1.0, metal: 0.0, opacity: 1.0, map: Sheet::None, uv: [1.0; 2], tint: [1.0; 3], wear: 0.0, two: false, blend: Blend::No } }
    pub fn color(mut self, c: V3) -> Mat { self.color = c; self } pub fn rough(mut self, r: f64) -> Mat { self.rough = r; self } pub fn map(mut self, m: Sheet) -> Mat { self.map = m; self } pub fn two(mut self) -> Mat { self.two = true; self }
}
pub struct Mesh { pub name: &'static str, pub geo: Geo, pub mat: usize, pub place: M4, pub many: Vec<M4>, pub shown: bool, pub order: i32, pub cast: bool, pub cull: bool, pub count: usize }
#[derive(Default)]
pub struct Scene { pub mats: Vec<Mat>, pub meshes: Vec<Mesh>, pub columns: crate::parts::columns::Lod }
impl Scene {
    pub fn mat(&mut self, m: Mat) -> usize { self.mats.push(m); self.mats.len() - 1 }
    pub fn add(&mut self, name: &'static str, geo: Geo, mat: usize) -> &mut Mesh { let count = if geo.idx.is_empty() { geo.count() } else { geo.idx.len() }; self.meshes.push(Mesh { name, geo, mat, place: M4::ID, many: vec![], shown: true, order: 0, cast: false, cull: true, count }); self.meshes.last_mut().unwrap() }
}
