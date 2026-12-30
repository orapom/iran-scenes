// Reads the packed tables: whole numbers of any length, floats, words; and rows of numbers whose bytes lie side by side.
pub struct Rd<'a> { pub b: &'a [u8], pub at: usize }
impl<'a> Rd<'a> {
    pub fn u8(&mut self) -> u8 { let v = self.b[self.at]; self.at += 1; v }
    pub fn uv(&mut self) -> usize { let (mut v, mut s) = (0usize, 0); loop { let b = self.u8(); v |= ((b & 127) as usize) << s; if b < 128 { return v; } s += 7; } }
    pub fn sv(&mut self) -> i64 { let v = self.uv(); if v & 1 == 0 { (v >> 1) as i64 } else { -((v >> 1) as i64) - 1 } }
    pub fn take(&mut self, n: usize) -> &'a [u8] { let r = &self.b[self.at..self.at + n]; self.at += n; r }
    pub fn u32(&mut self) -> u32 { u32::from_le_bytes(self.take(4).try_into().unwrap()) } pub fn f(&mut self) -> f32 { f32::from_le_bytes(self.take(4).try_into().unwrap()) } pub fn d(&mut self) -> f64 { f64::from_le_bytes(self.take(8).try_into().unwrap()) }
    pub fn st(&mut self) -> &'a str { let n = self.uv(); std::str::from_utf8(self.take(n)).unwrap() }
    pub fn many<T>(&mut self, f: impl Fn(&mut Rd<'a>) -> T) -> Vec<T> { let n = self.uv(); (0..n).map(|_| f(self)).collect() }
    // a row of whole numbers, three planes of bytes
    pub fn row(&mut self) -> Vec<i32> { let n = self.uv(); let b = self.take(n * 3); (0..n).map(|i| zig(b[i] as u32 | (b[n + i] as u32) << 8 | (b[2 * n + i] as u32) << 16)).collect() }
}
#[inline(always)] pub fn zig(z: u32) -> i32 { (z >> 1) as i32 ^ -((z & 1) as i32) }
