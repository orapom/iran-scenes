// What is asked of the page (src/rust/place-glue.js): each a thin pass to WebGL2. Programs, buffers and vertex arrays are known by a number, sheets by their place in the table.
#[link(wasm_import_module = "g")]
extern "C" {
    pub fn program(vert: *const u8, vl: usize, frag: *const u8, fl: usize, at: *const u8, al: usize) -> u32; pub fn program_ready(p: u32) -> i32; pub fn use_program(p: u32);
    pub fn uniform(p: u32, name: *const u8, len: usize) -> i32; pub fn put(l: i32, kind: i32, v: *const f32, n: usize);   // kind as in table.rs Set
    pub fn buffer(part: i32, at: usize, len: usize, index: i32) -> u32;                     // out of a part the page holds ready
    pub fn vao() -> u32; pub fn bind_vao(v: u32); pub fn bind_index(b: u32); pub fn attr(at: u32, b: u32, size: i32, kind: i32, each: i32, stride: i32, off: i32);
    pub fn sheet(k: i32, w: i32, h: i32, d: i32, ifmt: u32, kind: u32, levels: i32, flags: i32, par: *const i32, f: u32, ty: u32, part: i32, at: usize, len: usize);   // part -1: empty, to be drawn into
    pub fn bind(unit: i32, k: i32, kind: u32, mean: *const u8);                             // a sheet not there yet: its mean colour
    pub fn shadow(k: i32, size: i32) -> i32; pub fn mirror(k: i32, w: i32, h: i32, smooth: i32);
    pub fn into(what: i32, k: i32, face: i32, level: i32); pub fn port(x: i32, y: i32, w: i32, h: i32); pub fn clear(color: i32); pub fn mips(k: i32);   // what: 0 the canvas, 1 the shadow picture, 2 the mirror's, 3 a face of a sheet, 4 the map of roofs (face: its size)
    pub fn plain(at: u32, v: *const f32);                                                   // one value of four for a whole drawing
    pub fn drop(k: i32);
    pub fn patch(b: u32, at: usize, v: *const f32, n: usize);                                // numbers of a buffer anew, from byte `at`
    pub fn patch_bytes(k: i32, w: i32, h: i32, v: *const u8);                                // a whole sheet of bytes anew, its smaller levels too
    pub fn patch_sheet(k: i32, x: i32, y: i32, w: i32, h: i32, v: *const f32);               // a part of a sheet of four floats a point
    pub fn say(p: *const u8, n: usize);                                                     // a panic, into the console
    pub fn state(s: *const i32);
    pub fn draw(mode: i32, n: i32, index: i32, many: i32); pub fn draw_multi(mode: i32, n: *const i32, off: *const i32, count: i32, index: i32);
}
