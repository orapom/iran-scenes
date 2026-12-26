import Foundation; import ImageIO; import CoreGraphics
// astc: sheets into ASTC 4x4 with every smaller level, by the encoder that is part of macOS (nothing to install). Built and called by tools/cook.mjs.
// One job a line on stdin: <raw file: rgba, 8 bit, not premultiplied, every level, large to small, as the graphics card made them> <width> <height> <srgb|linear> <out file>, which gets the levels as blocks
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
// how near the blocks come to the picture, in decibels (read back by the same library)
func apart(_ d: Data, _ q: [UInt8], _ w: Int, _ h: Int, _ opaque: Bool) -> String {
  guard let src = CGImageSourceCreateWithData(d as CFData, nil), let im = CGImageSourceCreateImageAtIndex(src, 0, nil), im.width == w, im.height == h else { return "-" }
  func plain(_ i: CGImage) -> [UInt8] { var b = [UInt8](repeating: 0, count: w * h * 4); b.withUnsafeMutableBytes { let c = CGContext(data: $0.baseAddress, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!; c.setBlendMode(.copy); c.interpolationQuality = .none; c.draw(i, in: CGRect(x: 0, y: 0, width: w, height: h)) }; return b }
  let was = CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: w * 4, space: cs, bitmapInfo: CGBitmapInfo(rawValue: opaque ? CGImageAlphaInfo.noneSkipLast.rawValue : CGImageAlphaInfo.last.rawValue), provider: CGDataProvider(data: Data(q) as CFData)!, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
  let a = plain(was), b = plain(im); var s = 0.0; for y in 0..<h { for x in 0..<w * 4 { let k = Double(a[y * w * 4 + x]) - Double(b[(h - 1 - y) * w * 4 + x]); s += k * k } }   // (it reads the picture as it lies in the file, last row first)
  return String(format: "%.1f", min(99, 10 * log10(65025 / max(1e-9, s / Double(a.count) * 4 / (opaque ? 3 : 4)))))
}
func cook(_ a: [String]) {
  var w = Int(a[1])!, h = Int(a[2])!, o = 0; let px = [UInt8](try! Data(contentsOf: URL(fileURLWithPath: a[0])))
  var out = Data(), loss: [String] = [], opaque = true; for i in 0..<w * h where px[i * 4 + 3] < 255 { opaque = false; break }
  while true {
    precondition(px.count >= o + w * h * 4); var q = [UInt8](); q.reserveCapacity(w * h * 4); for y in 0..<h { let r = o + (h - 1 - y) * w * 4; q.append(contentsOf: px[r..<r + w * 4]) }; o += w * h * 4   // (the encoder writes the last row first)
    let im = CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: w * 4, space: cs, bitmapInfo: CGBitmapInfo(rawValue: opaque ? CGImageAlphaInfo.noneSkipLast.rawValue : CGImageAlphaInfo.last.rawValue), provider: CGDataProvider(data: Data(q) as CFData)!, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
    let d = NSMutableData(), dst = CGImageDestinationCreateWithData(d, "org.khronos.astc" as CFString, 1, nil)!
    CGImageDestinationAddImage(dst, im, [kCGImagePropertyASTCBlockSize: 0x44, kCGImageDestinationLossyCompressionQuality: 1.0, "kCGImagePropertyASTCEncoder" as CFString: 0] as CFDictionary); precondition(CGImageDestinationFinalize(dst))
    let D = d as Data, want = ((w + 3) / 4) * ((h + 3) / 4) * 16; precondition(D[4] == 4 && D.count == want + 16); out.append(D.subdata(in: 16..<D.count)); loss.append(apart(D, q, w, h, opaque)); if w == 1 && h == 1 { break }
    w = max(1, w / 2); h = max(1, h / 2)
  }
  precondition(o == px.count); try! out.write(to: URL(fileURLWithPath: a[4])); print(a[4], loss.joined(separator: " "), separator: "\t")
}
while let l = readLine() { autoreleasepool { cook(l.split(separator: "\t").map(String.init)) } }
