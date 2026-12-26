// The drawing sheet on the page (no photos: everything is drawn): sheet.js, whose finished sheets become three.js textures.
import { CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter } from "three";
import { texBy } from "./sheet.js";
export { canvas, tex, wrap, flower } from "./sheet.js";
export const asTexture = (c, srgb = true, rep = true) => {
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
};
texBy(asTexture);
