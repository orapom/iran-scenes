// Plays a place that tools/carry wrote down (README.md). What the page and its workers call is in this file; a worker has a module of its own and only unpacks and paints.
mod birds; mod crowd; mod gl; mod lzma; mod orders; mod play; mod read; mod rules; mod sky; mod stuff; mod table; mod walk;
#[path = "../../src/math.rs"] #[allow(dead_code)] mod math;
#[path = "../../src/noise.rs"] mod noise;
#[path = "../../src/paint.rs"] #[allow(dead_code)] mod paint;
use std::cell::RefCell;
struct All { p: play::Play, w: walk::Walk, sheets: Option<orders::Sheets>, out: Vec<u8>, size: (i32, i32) }
thread_local! { static A: RefCell<All> = RefCell::new(All { p: Default::default(), w: walk::Walk::new(), sheets: None, out: vec![], size: (0, 0) }); static IN: RefCell<Vec<u8>> = const { RefCell::new(vec![]) }; }
fn all<T>(f: impl FnOnce(&mut All) -> T) -> T { A.with(|a| f(&mut a.borrow_mut())) }
fn given() -> Vec<u8> { IN.with(|i| std::mem::take(&mut *i.borrow_mut())) }
// room for a file handed over
#[no_mangle] pub extern "C" fn room(n: usize) -> *mut u8 { IN.with(|i| { let mut v = i.borrow_mut(); *v = vec![0; n]; v.as_mut_ptr() }) }
#[no_mangle] pub extern "C" fn table(small: i32) { std::panic::set_hook(Box::new(|i| { let s = i.to_string(); unsafe { gl::say(s.as_ptr(), s.len()) } })); let b = given(); all(|a| a.p = play::Play::new(table::Table::read(&b), small != 0)) }
// ---- a worker's errands (the page does them itself when there are no workers)
#[no_mangle] pub extern "C" fn part(p: usize) -> *const u8 { let b = given(); all(|a| { a.out = a.p.t.part(p, &b); a.out.as_ptr() }) }
#[no_mangle] pub extern "C" fn part_len() -> usize { all(|a| a.out.len()) }
#[no_mangle] pub extern "C" fn paint() -> usize { let b = given(); all(|a| { let s = orders::Sheets::paint(&lzma::unpack(&b)); let n = s.len(); a.sheets = Some(s); n }) }
#[no_mangle] pub extern "C" fn painted(pack: usize, i: usize) -> *const u8 { all(|a| { let k = a.p.t.packs[pack][i]; let f = a.p.t.texs[k].flags; let (w, h, d) = a.sheets.as_ref().unwrap().out(i, f & 2 != 0, f & 4 != 0); a.size = (w, h); a.out = d; a.out.as_ptr() }) }
// (for the proof, tools/carry/match.mjs: orders not packed, a sheet by its number in them)
#[no_mangle] pub extern "C" fn paint_bare() -> usize { let b = given(); all(|a| { let s = orders::Sheets::paint(&b); let n = s.len(); a.sheets = Some(s); n }) }
#[no_mangle] pub extern "C" fn painted_bare(i: usize) -> *const u8 { all(|a| { let (w, h, d) = a.sheets.as_ref().unwrap().out(i, false, false); a.size = (w, h); a.out = d; a.out.as_ptr() }) }
#[no_mangle] pub extern "C" fn width() -> i32 { all(|a| a.size.0) }
#[no_mangle] pub extern "C" fn height() -> i32 { all(|a| a.size.1) }
#[no_mangle] pub extern "C" fn done() { all(|a| { a.sheets = None; a.out = vec![]; }) }
// ---- the table, as the page needs it
#[no_mangle] pub extern "C" fn parts() -> usize { all(|a| a.p.t.parts.len()) }
#[no_mangle] pub extern "C" fn part_name(i: usize) -> *const u8 { all(|a| { a.out = a.p.t.parts[i].clone().into_bytes(); a.out.as_ptr() }) }
#[no_mangle] pub extern "C" fn sheet_no(pack: usize, i: usize) -> usize { all(|a| a.p.t.packs[pack][i]) }
#[no_mangle] pub extern "C" fn sheet_get(k: usize, f: i32) -> i32 { all(|a| { let t = &a.p.t.texs[k]; match f { 0 => t.w, 1 => t.h, 2 => t.ifmt as i32, 3 => t.flags as i32, i => t.par[i as usize - 4] } }) }
// ---- the pictures
#[no_mangle] pub extern "C" fn prepare(x: f64, y: f64, z: f64, dx: f64, dy: f64, dz: f64, fov: f64, aspect: f64) -> u32 { all(|a| a.p.prepare([x, y, z], math::norm([dx, dy, dz]), fov, aspect)) }
#[no_mangle] pub extern "C" fn ask() -> i32 { all(|a| if a.p.ask.is_empty() { -1 } else { let (k, i) = a.p.ask.remove(0); (i as i32) << 1 | k as i32 }) }   // the next file wanted: twice its number, and 1 for sheets; -1: none
#[no_mangle] pub extern "C" fn part_here(i: usize) { all(|a| a.p.part_here(i)) }
#[no_mangle] pub extern "C" fn send(i: usize, most: usize) -> i32 { all(|a| a.p.send(i, most) as i32) }
#[no_mangle] pub extern "C" fn sheet_here(k: usize) { all(|a| a.p.sheet_here(k)) }
#[no_mangle] pub extern "C" fn let_go(age: f64) -> i32 { all(|a| a.p.let_go(age) as i32) }
#[no_mangle] pub extern "C" fn idle() { all(|a| a.p.idle()) }
#[no_mangle] pub extern "C" fn picture(ex: f64, ey: f64, ez: f64, dx: f64, dy: f64, dz: f64, fov: f64, w: i32, h: i32, px: f64, dt: f64, ms: f64) { all(|a| a.p.picture([ex, ey, ez], math::norm([dx, dy, dz]), fov, w, h, px, dt, ms)) }
// what the page's time bar says: the day (since 1970), the minute, hours from Greenwich; which kind of sky (its name handed over), its chance, how fast the clock runs, whether the weather brought this sky; `levels`: eleven numbers in the room given
#[no_mangle] pub extern "C" fn clock(day: f64, minutes: f64, zone: f64, seed: f64, haste: f64, brought: i32) { let b = given(); all(|a| { let n = |i: usize| f64::from_le_bytes(b[i * 8..i * 8 + 8].try_into().unwrap()); let name = String::from_utf8_lossy(&b[88..]).to_string(); let kind = sky::kinds::KINDS.iter().position(|k| k.name == name).unwrap_or(0); a.p.sky.told = sky::Told { day: day as i64, minutes, zone, kind, seed: seed as u32, haste, brought: brought != 0, levels: std::array::from_fn(n) }; }) }
// (a look at the bodies: where drawn, and the light: tools/rust/pair.mjs)
#[no_mangle] pub extern "C" fn body(i: usize) -> f64 { all(|a| match i { 0..=2 => a.p.sky.draw[0][i], 3..=5 => a.p.light.dir[i - 3], 6 => a.p.light.k, 7 => a.p.sky.walk, 8 => a.p.sky.b.sun.alt, _ => a.p.sky.air.night }) }
#[no_mangle] pub extern "C" fn night() -> f64 { all(|a| a.p.sky.air.night) }
#[no_mangle] pub extern "C" fn which(id: i32) { all(|a| a.p.which = rules::Which::of(id)) }
#[no_mangle] pub extern "C" fn away(k: i32) { all(|a| a.p.away = k as u8) }
#[no_mangle] pub extern "C" fn time(t: f64) { all(|a| a.p.sky.wind_back(t)) }
#[no_mangle] pub extern "C" fn wet_ready() -> i32 { all(|a| { let e = a.w.at; a.p.wet_ready(e) as i32 }) }
#[no_mangle] pub extern "C" fn told(i: i32) -> f64 { all(|a| match i { 0 => a.p.drawn as f64, 1 => a.p.triangles as f64, 2 => a.p.waits as f64, 10 => a.p.met() as f64, 3..=5 => a.p.t.view.0[i as usize - 3], 6..=8 => a.p.t.view.1[i as usize - 6], _ => a.p.t.view.2 }) }
// ---- explore mode
#[no_mangle] pub extern "C" fn floor() { let b = given(); all(|a| { let b = lzma::unpack(&b); a.w.floors = walk::Floor::all(&b); a.w.body = a.p.which.body(); a.p.floor = walk::Floor::all(&b).into_iter().next(); }) }
#[no_mangle] pub extern "C" fn walk_from(x: f64, y: f64, z: f64, yaw: f64, pitch: f64, fly: i32) { all(|a| { a.w.body = a.p.which.body(); a.w.from([x, y, z], yaw, pitch, fly != 0) }) }
// the picture's movement: keys, stick and finger; asp: the canvas's width by its height; px, py: the pointer over the set view. Afterwards walk_get tells the eye
#[no_mangle] pub extern "C" fn step(dt: f64, ahead: f64, aside: f64, up: f64, fast: f64, turn: f64, tilt: f64, push: f64, asp: f64, px: f64, py: f64) { all(|a| { let v = a.p.t.view; let set = a.p.which.view(a.p.sky.time, asp, px, py, v); let wide = if asp < 0.8 { 74. } else if asp < 1.2 { 64. } else { 56. }; if a.w.mode == walk::Mode::Off { a.w.at = set.0; let t = walk::turned(set.1); a.w.yaw = t[0]; a.w.pitch = t[1]; a.w.fov = set.2; } else { a.w.step(dt, ahead, aside, up, fast, turn, tilt, push, wide, set); } a.p.away = (a.w.mode == walk::Mode::On) as u8; }) }
#[no_mangle] pub extern "C" fn enter() { all(|a| { let (e, d, f) = (a.w.at, a.w.dir(), a.w.fov); a.w.body = a.p.which.body(); a.w.enter(e, d, f) }) }
#[no_mangle] pub extern "C" fn leave() { all(|a| a.w.exit()) }
#[no_mangle] pub extern "C" fn set_fly(on: i32) { all(|a| { let u = a.p.which.up(); a.w.set_fly(on != 0, u) }) }
#[no_mangle] pub extern "C" fn go_to(x: f64, y: f64, z: f64, yaw: f64, pitch: f64, fly: i32, level: i32) -> i32 { all(|a| { if a.w.mode != walk::Mode::On { let (e, d, f) = (a.w.at, a.w.dir(), a.w.fov); a.w.body = a.p.which.body(); a.w.enter(e, d, f); } a.w.goto([x, y, z], yaw, pitch, fly, level) as i32 }) }
#[no_mangle] pub extern "C" fn height_at(x: f64, z: f64) -> f64 { all(|a| a.w.ground_at(x, z)) }
#[no_mangle] pub extern "C" fn walk_get(i: usize) -> f64 { all(|a| { let d = a.w.dir(); match i { 0..=2 => a.w.at[i], 3..=5 => d[i - 3], 6 => a.w.yaw, 7 => a.w.pitch, 8 => a.w.fov, 9 => a.w.fly as i32 as f64, 10 => match a.w.mode { walk::Mode::Off => 0., walk::Mode::On => 1., walk::Mode::Leaving => 2. }, 11 => a.w.cur as f64, 12 => a.w.gliding() as i32 as f64, _ => std::mem::take(&mut a.w.changed) as i32 as f64 } }) }
// the zoom of the set view: how many times, and the shown part's corner as a share of the whole picture
#[no_mangle] pub extern "C" fn zoom(z: f64, x: f64, y: f64) { all(|a| a.p.zoom = [z, x, y]) }
