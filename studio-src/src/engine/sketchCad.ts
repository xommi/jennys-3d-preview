import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { normalizeGeometry } from './geometry';

export interface SketchPoint {
  x: number; // mm (center = 0 for contour; distance from revolution axis >= 0 for lathe)
  y: number; // mm (Y-up in CAD coordinates!)
}

export type SketchMode = 'extrude' | 'lathe';
export type ExtrudeStyle = 'solid' | 'frame' | 'cutter' | 'hole';

export interface SketchTemplate {
  id: string;
  label: string;
  mode: SketchMode;
  smooth: boolean;
  points: SketchPoint[];
}

export const SKETCH_TEMPLATES: SketchTemplate[] = [
  {
    id: 'shield',
    label: 'Wappen',
    mode: 'extrude',
    smooth: false,
    points: [
      { x: 0, y: 42 },
      { x: 34, y: 34 },
      { x: 30, y: -4 },
      { x: 18, y: -26 },
      { x: 0, y: -42 },
      { x: -18, y: -26 },
      { x: -30, y: -4 },
      { x: -34, y: 34 },
    ],
  },
  {
    id: 'l-plate',
    label: 'L-Winkel',
    mode: 'extrude',
    smooth: false,
    points: [
      { x: -35, y: -35 },
      { x: 35, y: -35 },
      { x: 35, y: -15 },
      { x: -15, y: -15 },
      { x: -15, y: 35 },
      { x: -35, y: 35 },
    ],
  },
  {
    id: 'star',
    label: 'Stern',
    mode: 'extrude',
    smooth: false,
    points: Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? 40 : 17;
      return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r) };
    }),
  },
  {
    id: 'cloud',
    label: 'Wolke / Label',
    mode: 'extrude',
    smooth: true,
    points: [
      { x: -38, y: -12 },
      { x: -42, y: 8 },
      { x: -24, y: 24 },
      { x: 0, y: 32 },
      { x: 24, y: 24 },
      { x: 42, y: 8 },
      { x: 38, y: -14 },
      { x: 16, y: -20 },
      { x: -16, y: -20 },
    ],
  },
  {
    id: 'vase-amphora',
    label: 'Amphora-Vase',
    mode: 'lathe',
    smooth: true,
    points: [
      { x: 26, y: 0 },
      { x: 34, y: 22 },
      { x: 46, y: 56 },
      { x: 36, y: 88 },
      { x: 22, y: 112 },
      { x: 30, y: 132 },
    ],
  },
  {
    id: 'bowl-nordic',
    label: 'Deko-Schale',
    mode: 'lathe',
    smooth: true,
    points: [
      { x: 26, y: 0 },
      { x: 48, y: 12 },
      { x: 58, y: 34 },
      { x: 54, y: 56 },
    ],
  },
  {
    id: 'candle-holder',
    label: 'Kerzenhalter',
    mode: 'lathe',
    smooth: true,
    points: [
      { x: 36, y: 0 },
      { x: 34, y: 10 },
      { x: 14, y: 24 },
      { x: 12, y: 64 },
      { x: 26, y: 78 },
      { x: 28, y: 94 },
    ],
  },
  {
    id: 'knob-boutique',
    label: 'Möbel-Knauf',
    mode: 'lathe',
    smooth: true,
    points: [
      { x: 9, y: 0 },
      { x: 8, y: 12 },
      { x: 18, y: 20 },
      { x: 20, y: 30 },
      { x: 12, y: 35 },
      { x: 0, y: 36 },
    ],
  },
];

/** Sample smooth closed or open 2D polyline using Catmull-Rom interpolation */
export function sampleSketchPoints(pts: SketchPoint[], closed: boolean, smooth: boolean): THREE.Vector2[] {
  if (pts.length < 2) return pts.map((p) => new THREE.Vector2(p.x, p.y));
  if (!smooth || pts.length < 3) {
    return pts.map((p) => new THREE.Vector2(p.x, p.y));
  }
  const vecs = pts.map((p) => new THREE.Vector3(p.x, p.y, 0));
  const curve = new THREE.CatmullRomCurve3(vecs, closed, 'centripetal', 0.45);
  const count = Math.min(180, Math.max(24, pts.length * 10));
  const sampled = closed ? curve.getPoints(count).slice(0, -1) : curve.getPoints(count);
  return sampled.map((v) => new THREE.Vector2(v.x, v.y));
}

/** Mirror open right-hand points across X=0 into a closed symmetric polygon */
export function applySymmetricContour(pts: SketchPoint[]): SketchPoint[] {
  if (pts.length < 2) return pts;
  const right = pts.map((p) => ({ x: Math.max(0, p.x), y: p.y }));
  const left = [...right]
    .reverse()
    .filter((p) => p.x > 0.5)
    .map((p) => ({ x: -p.x, y: p.y }));
  return [...right, ...left];
}

/** Signed polygon area (positive = CCW) */
function signedArea(pts: THREE.Vector2[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    a += p.x * q.y - q.x * p.y;
  }
  return a * 0.5;
}

/** Simple centroid-aware radial offset for frame/cutter wall paths */
function offsetPolygon(pts: THREE.Vector2[], offsetMm: number): THREE.Vector2[] {
  const n = pts.length;
  if (n < 3) return pts;
  const ccw = signedArea(pts) >= 0;
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const cur = pts[i];
    const next = pts[(i + 1) % n];
    const e1 = new THREE.Vector2().subVectors(cur, prev).normalize();
    const e2 = new THREE.Vector2().subVectors(next, cur).normalize();
    // Outward normal for CCW polygon is (dy, -dx)
    const s = ccw ? 1 : -1;
    const n1 = new THREE.Vector2(e1.y * s, -e1.x * s);
    const n2 = new THREE.Vector2(e2.y * s, -e2.x * s);
    const bis = new THREE.Vector2().addVectors(n1, n2);
    const bl = bis.length();
    if (bl < 1e-4) {
      out.push(cur.clone().addScaledVector(n1, offsetMm));
    } else {
      bis.divideScalar(bl);
      const miter = Math.min(2.2, 1 / Math.max(0.45, bis.dot(n1)));
      out.push(cur.clone().addScaledVector(bis, offsetMm * miter));
    }
  }
  return out;
}

/** Build a watertight extruded 3D mesh from a 2D millimeter sketch */
export function buildExtrudedSketchGeometry(opts: {
  points: SketchPoint[];
  smooth: boolean;
  symmetryX: boolean;
  style: ExtrudeStyle;
  heightMm: number;
  bevelMm: number;
  wallMm: number;
}): THREE.BufferGeometry {
  const basePts = opts.symmetryX ? applySymmetricContour(opts.points) : opts.points;
  let poly = sampleSketchPoints(basePts, true, opts.smooth);
  if (poly.length < 3) {
    return normalizeGeometry(new THREE.BoxGeometry(40, opts.heightMm, 40), true, false);
  }
  if (signedArea(poly) < 0) poly = poly.reverse();

  // Center XY around origin
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  poly = poly.map((p) => new THREE.Vector2(p.x - cx, p.y - cy));

  const depth = Math.max(1.2, Math.min(180, opts.heightMm));
  const bevel = opts.style === 'cutter' ? 0 : Math.min(depth * 0.28, Math.max(0, opts.bevelMm));
  const wall = Math.max(1.2, Math.min(24, opts.style === 'cutter' ? 1.6 : opts.wallMm));

  const parts: THREE.BufferGeometry[] = [];
  const shape = new THREE.Shape(poly);

  if (opts.style === 'frame' || opts.style === 'cutter') {
    const inner = offsetPolygon(poly, -wall);
    if (inner.length >= 3 && Math.abs(signedArea(inner)) > 16) {
      shape.holes.push(new THREE.Path(inner.reverse()));
    }
  }

  const main = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.8, depth - bevel * 2),
    bevelEnabled: bevel > 0.05,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 2,
    curveSegments: 16,
  });
  main.rotateX(-Math.PI / 2);
  parts.push(main);

  if (opts.style === 'cutter') {
    const outerGrip = offsetPolygon(poly, 4.4);
    const innerGrip = offsetPolygon(poly, -wall);
    if (outerGrip.length >= 3 && innerGrip.length >= 3) {
      const gs = new THREE.Shape(outerGrip);
      gs.holes.push(new THREE.Path(innerGrip.reverse()));
      const gg = new THREE.ExtrudeGeometry(gs, { depth: 3.4, bevelEnabled: false });
      gg.rotateX(-Math.PI / 2);
      parts.push(gg);
    }
  }

  const clean = parts.map((p) => {
    const ni = p.index ? p.toNonIndexed() : p;
    for (const k of Object.keys(ni.attributes)) if (k !== 'position') ni.deleteAttribute(k);
    return ni;
  });
  const merged = mergeGeometries(clean, false) || clean[0];
  clean.forEach((p) => { if (p !== merged) p.dispose(); });
  return normalizeGeometry(merged, true, opts.smooth);
}

/** Build a guaranteed watertight 360° Lathe (solid or hollow double-walled) from a 2D right-side profile */
export function buildLatheSketchGeometry(opts: {
  points: SketchPoint[];
  smooth: boolean;
  hollow: boolean;
  wallMm: number;
  segments: number;
}): THREE.BufferGeometry {
  if (opts.points.length < 2) {
    return normalizeGeometry(new THREE.CylinderGeometry(30, 30, 60, 48), true, true);
  }
  const sorted = opts.points.map((p) => ({
    x: Math.max(0.2, Math.min(130, p.x)),
    y: Math.max(0, Math.min(240, p.y)),
  }));
  // Normalize min Y to 0
  const minY = Math.min(...sorted.map((p) => p.y));
  const normed = sorted.map((p) => ({ x: p.x, y: p.y - minY }));
  const outer = sampleSketchPoints(normed, false, opts.smooth);
  const segs = Math.max(16, Math.min(96, Math.round(opts.segments)));

  const profile: THREE.Vector2[] = [];
  // Always close bottom center
  profile.push(new THREE.Vector2(0, outer[0].y));
  for (const p of outer) profile.push(new THREE.Vector2(Math.max(0.2, p.x), p.y));

  const topPt = outer[outer.length - 1];
  const floorH = Math.min(Math.max(2.6, opts.wallMm * 1.25), Math.max(2.0, topPt.y * 0.25));

  if (opts.hollow && topPt.x > opts.wallMm + 3 && topPt.y > floorH + 4) {
    const w = Math.max(1.6, Math.min(14, opts.wallMm));
    // Walk down inner wall from top to floorH
    for (let i = outer.length - 1; i >= 0; i--) {
      const p = outer[i];
      if (p.y < floorH) continue;
      profile.push(new THREE.Vector2(Math.max(1.5, p.x - w), p.y));
    }
    profile.push(new THREE.Vector2(0, floorH));
  } else {
    // Solid closed top
    profile.push(new THREE.Vector2(0, topPt.y));
  }

  const raw = new THREE.LatheGeometry(profile, segs);
  return normalizeGeometry(raw, true, true);
}

export function measureSketchBounds(pts: SketchPoint[], mode: SketchMode, symmetryX: boolean): { w: number; h: number } {
  if (!pts.length) return { w: 0, h: 0 };
  const list = mode === 'extrude' && symmetryX ? applySymmetricContour(pts) : pts;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of list) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    w: mode === 'lathe' ? Number((maxX * 2).toFixed(1)) : Number((maxX - minX).toFixed(1)),
    h: Number((maxY - minY).toFixed(1)),
  };
}
