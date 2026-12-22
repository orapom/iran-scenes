import {
  BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Matrix4, Mesh, Quaternion,
  Shape, ShapeGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Collect static masonry and dressings by material. UVs run in metres so courses
// stay the same size on each pier, return, and wall.
export class Masonry {
  constructor(group, unit = 1) {
    this.group = group;
    this.unit = unit;   // metres per unit: keeps courses at their true size in a scaled building
    this.parts = new Map();
    this.transform = new Matrix4();
    this.vertexColor = new Color();
  }

  add(geometry, material, uv = true, tint = 0xffffff) {
    if (geometry.index) geometry = geometry.toNonIndexed();
    const position = geometry.attributes.position;
    const normal = geometry.attributes.normal;
    const colors = [];
    const coords = [];
    const shade = this.vertexColor.set(tint);
    const hasColors = geometry.hasAttribute('color');
    for (let i = 0; i < position.count; i++) {
      if (uv) {
        const nx = Math.abs(normal.getX(i));
        const ny = Math.abs(normal.getY(i));
        const nz = Math.abs(normal.getZ(i));
        if (ny > 0.71) coords.push(position.getX(i), -position.getZ(i));
        else coords.push(nz >= nx ? position.getX(i) : position.getZ(i), position.getY(i));
      }
      if (!hasColors) colors.push(shade.r, shade.g, shade.b);
    }
    if (uv) geometry.setAttribute('uv', new Float32BufferAttribute(coords, 2));
    if (this.unit !== 1 && !material.userData.ownUV && geometry.attributes.uv) for (let i = 0, a = geometry.attributes.uv.array; i < a.length; i++) a[i] *= this.unit;
    if (!hasColors) geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.applyMatrix4(this.transform);
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material).push(geometry);
  }

  box(mat, x, y, z, w, h, d, tint) {
    this.add(new BoxGeometry(w, h, d).translate(x, y, z), mat, true, tint);
  }

  face(mat, outline, holes, z, tint) {
    const boundary = new Shape(outline.map(([x, y]) => ({ x, y })));
    boundary.holes.push(...holes.map(points => new Shape(points.map(([x, y]) => ({ x, y })))));
    this.add(new ShapeGeometry(boundary, 1).translate(0, 0, z), mat, false, tint);
  }

  quad(mat, a, b, c, d, tint) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    geometry.computeVertexNormals();
    this.add(geometry, mat, true, tint);
  }

  finish(castShadow = true) {
    for (const [mat, parts] of this.parts) {
      const geometry = mergeGeometries(parts);
      const mesh = new Mesh(geometry, mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      for (const part of parts) part.dispose();
    }
  }
}

export function rectangle(x, y, w, h) {
  return [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
}

export function arch(x, y, w, spring, rise, pointed = false, steps = 18) {
  const out = [[x - w / 2, y], [x + w / 2, y]];
  const h = w / 2;
  if (pointed && rise > h * 1.02) {
    // A true two-centred pointed arch: each half is a circle centred on the
    // springing line beyond the axis, meeting the other at the apex.
    const c = (rise * rise - h * h) / (2 * h), R = h + c;
    for (let i = 0; i <= steps; i++) {
      const u = h * Math.cos(Math.PI * i / steps);
      const d = u >= 0 ? u + c : -u + c;
      out.push([x + u, spring + Math.sqrt(Math.max(0, R * R - d * d))]);
    }
    return out;
  }
  for (let i = 0; i <= steps; i++) {
    const angle = Math.PI * i / steps;
    const top = pointed ? Math.pow(Math.sin(angle), 1.55) : Math.sin(angle);
    out.push([x + w / 2 * Math.cos(angle), spring + rise * top]);
  }
  return out;
}

export function tubeBetween(geometry, a, b, baseRadius = 1) {
  const start = new Vector3(...a);
  const end = new Vector3(...b);
  const axis = end.clone().sub(start);
  geometry.scale(baseRadius, axis.length(), baseRadius);
  const up = new Vector3(0, 1, 0);
  geometry.applyQuaternion(new Quaternion().setFromUnitVectors(up, axis.normalize()));
  return geometry.translate(...start.add(end).multiplyScalar(0.5).toArray());
}
