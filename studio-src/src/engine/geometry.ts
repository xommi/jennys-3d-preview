import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ModifierStack, SceneObject } from '../types';
import { buildSvgGeometry, buildText3DGeometry } from './textAndSvg';
import { buildSampleLithophaneGeometry, type LithoSampleId } from './lithophane';

/* ── Guarantee Clean Non-Indexed Normals + World-Scale Triplanar Box UVs ── */
export function normalizeGeometry(raw: THREE.BufferGeometry, groundY = true, smoothNormals = false): THREE.BufferGeometry {
  const g = raw.index ? raw.toNonIndexed() : raw.clone();
  // Strip any incompatible attributes before merging/using
  for (const key of Object.keys(g.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv' && key !== 'color') {
      g.deleteAttribute(key);
    }
  }
  g.computeBoundingBox();
  const bb = g.boundingBox;
  if (bb && groundY) {
    g.translate(0, -bb.min.y, 0);
  }
  if (smoothNormals) {
    computeWeldedSmoothNormals(g);
  } else {
    g.computeVertexNormals();
  }
  applyTriplanarBoxUVs(g);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  if (raw !== g) raw.dispose();
  return g;
}

export function applyTriplanarBoxUVs(geo: THREE.BufferGeometry): void {
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  if (!pos || !norm) return;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));
    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = z;
    } else if (nx >= nz) {
      uvs[i * 2] = z;
      uvs[i * 2 + 1] = y;
    } else {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = y;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

export function computeWeldedSmoothNormals(geo: THREE.BufferGeometry, creaseDeg = 54): void {
  const pos = geo.getAttribute('position');
  if (!pos) return;
  const count = pos.count;
  if (count > 85000) {
    geo.computeVertexNormals();
    return;
  }
  const faceNormals = new Float32Array(count * 3);
  const arr = pos.array as Float32Array;
  // Packed 53-bit integer key: 3 × 17-bit signed coords quantized at 0.01 mm (safe ±650 mm range)
  const BIAS = 65536;
  const S1 = 131072;
  const S2 = 17179869184;
  const acc = new Map<number, number>();
  const sumBuf = new Float32Array(count * 3);
  let uniqueN = 0;
  const vGroup = new Int32Array(count);

  for (let i = 0; i + 2 < count; i += 3) {
    const i0 = i * 3, i1 = i0 + 3, i2 = i0 + 6;
    const ax = arr[i0], ay = arr[i0 + 1], az = arr[i0 + 2];
    const abx = arr[i1] - ax, aby = arr[i1 + 1] - ay, abz = arr[i1 + 2] - az;
    const acx = arr[i2] - ax, acy = arr[i2 + 1] - ay, acz = arr[i2 + 2] - az;
    let fx = aby * acz - abz * acy;
    let fy = abz * acx - abx * acz;
    let fz = abx * acy - aby * acx;
    const len = Math.hypot(fx, fy, fz);
    if (len > 1e-8) { fx /= len; fy /= len; fz /= len; }
    for (let k = 0; k < 3; k++) {
      const vi = i + k;
      const o = vi * 3;
      faceNormals[o] = fx;
      faceNormals[o + 1] = fy;
      faceNormals[o + 2] = fz;
      const qx = Math.round(arr[o] * 100) + BIAS;
      const qy = Math.round(arr[o + 1] * 100) + BIAS;
      const qz = Math.round(arr[o + 2] * 100) + BIAS;
      const key = qx + qy * S1 + qz * S2;
      let gi = acc.get(key);
      if (gi === undefined) {
        gi = uniqueN++;
        acc.set(key, gi);
      }
      vGroup[vi] = gi;
      const go = gi * 3;
      sumBuf[go] += fx;
      sumBuf[go + 1] += fy;
      sumBuf[go + 2] += fz;
    }
  }

  const minDot = Math.cos(THREE.MathUtils.degToRad(creaseDeg));
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    const fx = faceNormals[o], fy = faceNormals[o + 1], fz = faceNormals[o + 2];
    const go = vGroup[i] * 3;
    const sx0 = sumBuf[go], sy0 = sumBuf[go + 1], sz0 = sumBuf[go + 2];
    const sl = Math.hypot(sx0, sy0, sz0) || 1;
    const sx = sx0 / sl, sy = sy0 / sl, sz = sz0 / sl;
    if (fx * sx + fy * sy + fz * sz >= minDot) {
      out[o] = sx; out[o + 1] = sy; out[o + 2] = sz;
    } else {
      out[o] = fx; out[o + 1] = fy; out[o + 2] = fz;
    }
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(out, 3));
}

export function safeMerge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const prepared = parts
    .filter((p) => p && p.getAttribute('position') && p.getAttribute('position').count >= 3)
    .map((p) => {
      const ni = p.index ? p.toNonIndexed() : p.clone();
      for (const key of Object.keys(ni.attributes)) {
        if (key !== 'position') ni.deleteAttribute(key);
      }
      if (p !== ni) p.dispose();
      return ni;
    });
  if (!prepared.length) return normalizeGeometry(new THREE.BoxGeometry(20, 20, 20));
  const merged = mergeGeometries(prepared, false);
  prepared.forEach((p) => p.dispose());
  if (!merged) return normalizeGeometry(new THREE.BoxGeometry(20, 20, 20));
  return normalizeGeometry(merged, true, false);
}

export function subdivideGeometryOnce(geo: THREE.BufferGeometry, maxTris = 28000): THREE.BufferGeometry {
  const ni = geo.index ? geo.toNonIndexed() : geo;
  const pos = ni.getAttribute('position');
  const triCount = Math.floor(pos.count / 3);
  if (triCount * 4 > maxTris) return geo;

  const out = new Float32Array(triCount * 4 * 9);
  let o = 0;
  for (let i = 0; i + 2 < pos.count; i += 3) {
    const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
    const bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1);
    const cx = pos.getX(i + 2), cy = pos.getY(i + 2), cz = pos.getZ(i + 2);
    const abx = (ax + bx) * 0.5, aby = (ay + by) * 0.5, abz = (az + bz) * 0.5;
    const bcx = (bx + cx) * 0.5, bcy = (by + cy) * 0.5, bcz = (bz + cz) * 0.5;
    const cax = (cx + ax) * 0.5, cay = (cy + ay) * 0.5, caz = (cz + az) * 0.5;
    // 4 sub-triangles
    out.set([ax, ay, az, abx, aby, abz, cax, cay, caz], o); o += 9;
    out.set([abx, aby, abz, bx, by, bz, bcx, bcy, bcz], o); o += 9;
    out.set([cax, cay, caz, bcx, bcy, bcz, cx, cy, cz], o); o += 9;
    out.set([abx, aby, abz, bcx, bcy, bcz, cax, cay, caz], o); o += 9;
  }
  const next = new THREE.BufferGeometry();
  next.setAttribute('position', new THREE.BufferAttribute(out, 3));
  if (ni !== geo) ni.dispose();
  return normalizeGeometry(next, false, true);
}

/* ── Helper Shapes ── */
function makeHollowExtrude(outer: THREE.Shape, holePath: THREE.Path | null, depth: number, bevel = 0.8): THREE.BufferGeometry {
  if (holePath) outer.holes.push(holePath);
  const g = new THREE.ExtrudeGeometry(outer, {
    depth: Math.max(1, depth - bevel * 2),
    bevelEnabled: bevel > 0.05,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 2,
    curveSegments: 32,
  });
  g.rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  if (g.boundingBox) g.translate(0, -g.boundingBox.min.y, 0);
  return g;
}

function makeRoundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const hw = w * 0.5, hd = d * 0.5;
  const cr = Math.min(r, hw * 0.48, hd * 0.48);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hd);
  s.lineTo(hw - cr, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  s.lineTo(hw, hd - cr);
  s.quadraticCurveTo(hw, hd, hw - cr, hd);
  s.lineTo(-hw + cr, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  s.lineTo(-hw, -hd + cr);
  s.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
  return s;
}

function makeStarShape(outerR: number, innerR: number, points: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function makeHeartShape(size: number): THREE.Shape {
  const s = new THREE.Shape();
  const k = size / 34;
  s.moveTo(0, -13 * k);
  s.bezierCurveTo(18 * k, -1 * k, 18 * k, 14 * k, 8 * k, 15 * k);
  s.bezierCurveTo(3 * k, 15.5 * k, 0, 11 * k, 0, 8 * k);
  s.bezierCurveTo(0, 11 * k, -3 * k, 15.5 * k, -8 * k, 15 * k);
  s.bezierCurveTo(-18 * k, 14 * k, -18 * k, -1 * k, 0, -13 * k);
  return s;
}

function makeFlowerShape(outerR: number, petals = 5): THREE.Shape {
  const s = new THREE.Shape();
  const steps = petals * 24;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = outerR * (0.72 + 0.28 * Math.pow(Math.cos(petals * t * 0.5), 2));
    const x = Math.cos(t) * r, y = Math.sin(t) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function makeGearShape(teeth: number, mod: number, boreD: number): THREE.Shape {
  const pitchR = (teeth * mod) / 2;
  const outerR = pitchR + mod * 0.85;
  const rootR = Math.max(boreD * 0.65, pitchR - mod * 1.1);
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.54;
    const a4 = a0 + step * 0.66;
    const pts: [number, number][] = [
      [Math.cos(a0) * rootR, Math.sin(a0) * rootR],
      [Math.cos(a1) * rootR, Math.sin(a1) * rootR],
      [Math.cos(a2) * outerR, Math.sin(a2) * outerR],
      [Math.cos(a3) * outerR, Math.sin(a3) * outerR],
      [Math.cos(a4) * rootR, Math.sin(a4) * rootR],
    ];
    if (i === 0) s.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) s.lineTo(p[0], p[1]);
  }
  s.closePath();
  if (boreD > 2) {
    const h = new THREE.Path();
    h.absarc(0, 0, boreD * 0.5, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return s;
}

/* ── Parametric Helical Thread Cylinder (Watertight Smooth Mesh) ── */
function makeThreadedCylinder(outerR: number, innerR: number, height: number, pitch: number, segs = 56): THREE.BufferGeometry {
  const turns = Math.max(1.2, height / Math.max(1.5, pitch));
  const rings = Math.max(18, Math.round(turns * 10));
  const geo = new THREE.CylinderGeometry(outerR, outerR, height, segs, rings, false);
  const pos = geo.getAttribute('position');
  const halfH = height * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < outerR * 0.5) continue; // cap centers
    const ang = Math.atan2(z, x);
    const yNorm = (y + halfH) / height;
    // Fade thread depth smoothly at very bottom and very top
    const fade = Math.min(1, Math.min(yNorm * 8, (1 - yNorm) * 8));
    const phase = ((y + halfH) / pitch + ang / (Math.PI * 2)) % 1;
    const p = phase < 0 ? phase + 1 : phase;
    const ridge = Math.pow(1 - Math.abs(p * 2 - 1), 0.72);
    const targetR = innerR + (outerR - innerR) * (0.2 + 0.8 * ridge * fade);
    const s = targetR / r;
    pos.setX(i, x * s);
    pos.setZ(i, z * s);
  }
  geo.translate(0, halfH, 0);
  return geo;
}

/* ── High-Resolution Double-Walled Spiral Fluted Vase (Entwurf 2 Quality!) ── */
function makeFlutedVase(
  h: number,
  radius: number,
  flutes: number,
  twistDeg: number,
  silhouette: string,
  wall = 3.4,
): THREE.BufferGeometry {
  const segR = Math.max(56, Math.min(96, flutes > 0 ? flutes * 4 : 64));
  const segY = 38;
  const profileR = (t: number): number => {
    if (silhouette === 'tulip') return radius * (0.58 + 0.44 * Math.sin(t * Math.PI * 0.85) + 0.14 * Math.pow(t, 2.2));
    if (silhouette === 'hourglass') return radius * (0.78 - 0.30 * Math.sin(t * Math.PI) + 0.14 * t);
    if (silhouette === 'column') return radius * (0.86 + 0.12 * Math.sin(t * Math.PI));
    if (silhouette === 'chalice') return radius * (0.48 + 0.55 * Math.pow(t, 0.75) - 0.10 * Math.sin(t * Math.PI * 2));
    // Default amphora (Entwurf 2 iconic sleek teardrop vase with tapered neck!)
    const belly = Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.56;
    const neckPinch = Math.exp(-Math.pow((t - 0.78) / 0.16, 2)) * 0.28;
    const rimFlare = Math.pow(Math.max(0, (t - 0.78) / 0.22), 1.6) * 0.16;
    return radius * Math.max(0.36, 0.56 + belly - neckPinch + rimFlare);
  };

  const pos: number[] = [];
  const pushTri = (a: [number, number, number], b: [number, number, number], c: [number, number, number]) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  const twistRad = THREE.MathUtils.degToRad(twistDeg);
  const fluteAmp = flutes > 0 ? Math.min(4.2, radius * 0.085) : 0;

  const outerPt = (iy: number, ir: number): [number, number, number] => {
    const t = iy / segY;
    const a = (ir / segR) * Math.PI * 2;
    const base = profileR(t);
    const fade = Math.min(1, t * 14 + 0.15, (1 - t) * 18 + 0.4);
    const rib = flutes > 0 ? Math.sin((a + t * twistRad) * flutes) * fluteAmp * fade : 0;
    const r = Math.max(6, base + rib);
    return [Math.cos(a) * r, t * h, Math.sin(a) * r];
  };

  const floorH = Math.min(6, h * 0.06);
  const innerPt = (iy: number, ir: number): [number, number, number] => {
    const t = iy / segY;
    const a = (ir / segR) * Math.PI * 2;
    const r = Math.max(4, profileR(t) - wall - fluteAmp * 0.45);
    return [Math.cos(a) * r, floorH + t * (h - floorH), Math.sin(a) * r];
  };

  for (let iy = 0; iy < segY; iy++) {
    for (let ir = 0; ir < segR; ir++) {
      // Outer shell (outward CCW)
      const o00 = outerPt(iy, ir), o10 = outerPt(iy, ir + 1);
      const o01 = outerPt(iy + 1, ir), o11 = outerPt(iy + 1, ir + 1);
      pushTri(o00, o01, o11);
      pushTri(o00, o11, o10);
      // Inner shell (inward CCW)
      const i00 = innerPt(iy, ir), i10 = innerPt(iy, ir + 1);
      const i01 = innerPt(iy + 1, ir), i11 = innerPt(iy + 1, ir + 1);
      pushTri(i00, i11, i01);
      pushTri(i00, i10, i11);
    }
  }
  // Top rim & bottom caps
  for (let ir = 0; ir < segR; ir++) {
    const ot0 = outerPt(segY, ir), ot1 = outerPt(segY, ir + 1);
    const it0 = innerPt(segY, ir), it1 = innerPt(segY, ir + 1);
    pushTri(ot0, it1, ot1);
    pushTri(ot0, it0, it1);

    const ob0 = outerPt(0, ir), ob1 = outerPt(0, ir + 1);
    pushTri([0, 0, 0], ob0, ob1);
    const ib0 = innerPt(0, ir), ib1 = innerPt(0, ir + 1);
    pushTri([0, floorH, 0], ib1, ib0);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return normalizeGeometry(g, true, true);
}

/* ── Threaded Screw Jar + Knurled Lid (Entwurf 2 Signature!) ── */
function makeThreadJar(diameter: number, h: number, wall = 3.2): THREE.BufferGeometry {
  const outerR = diameter * 0.5;
  const neckH = Math.min(18, h * 0.28);
  const bodyH = Math.max(18, h - neckH);
  const neckOuterR = outerR - 1.6;
  const innerR = Math.max(10, neckOuterR - wall - 1.8);

  const parts: THREE.BufferGeometry[] = [];
  // Smooth beveled hollow body via Lathe
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(outerR - 3.2, 0),
    new THREE.Vector2(outerR - 0.6, 1.2),
    new THREE.Vector2(outerR, 3.8),
    new THREE.Vector2(outerR, bodyH - 2.0),
    new THREE.Vector2(outerR - 1.4, bodyH),
    new THREE.Vector2(neckOuterR - 1.3, bodyH + 0.5),
    new THREE.Vector2(neckOuterR - 1.3, h - 1.2),
    new THREE.Vector2(innerR + 0.8, h),
    new THREE.Vector2(innerR, h - 0.8),
    new THREE.Vector2(innerR, 4.2),
    new THREE.Vector2(0, 4.2),
  ];
  parts.push(new THREE.LatheGeometry(pts, 48));

  // Helical external thread ridges around neck
  const turns = 2.6;
  const steps = 110;
  const curvePts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    const y = bodyH + 2.4 + t * (neckH - 4.8);
    const fade = Math.sin(Math.min(1, t * 8, (1 - t) * 8) * Math.PI * 0.5);
    const r = neckOuterR - 1.35 + fade * 1.45;
    curvePts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(curvePts);
  parts.push(new THREE.TubeGeometry(curve, steps, 1.05, 6, false));

  const merged = safeMerge(parts);
  computeWeldedSmoothNormals(merged, 55);
  return merged;
}

function makeKnurledLid(diameter: number, h: number, knurls = 44): THREE.BufferGeometry {
  const outerR = diameter * 0.5 + 1.2;
  const innerR = outerR - 3.2;
  const segR = knurls * 2;
  const segY = 10;
  const pos: number[] = [];
  const pushTri = (a: [number, number, number], b: [number, number, number], c: [number, number, number]) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  const outerPt = (iy: number, ir: number): [number, number, number] => {
    const t = iy / segY;
    const a = (ir / segR) * Math.PI * 2;
    const chamfer = t < 0.14 ? (0.14 - t) * 5.0 : (t > 0.86 ? (t - 0.86) * 5.0 : 0);
    const knurlFade = t > 0.16 && t < 0.84 ? 1 : 0;
    const k = ((ir + (iy % 2)) % 2 === 0 ? 0.65 : -0.45) * knurlFade;
    const r = outerR - chamfer + k;
    return [Math.cos(a) * r, t * h, Math.sin(a) * r];
  };
  const topThick = Math.min(3.8, h * 0.25);
  for (let iy = 0; iy < segY; iy++) {
    for (let ir = 0; ir < segR; ir++) {
      const o00 = outerPt(iy, ir), o10 = outerPt(iy, ir + 1);
      const o01 = outerPt(iy + 1, ir), o11 = outerPt(iy + 1, ir + 1);
      pushTri(o00, o01, o11);
      pushTri(o00, o11, o10);
    }
  }
  for (let ir = 0; ir < segR; ir++) {
    const a0 = (ir / segR) * Math.PI * 2, a1 = ((ir + 1) / segR) * Math.PI * 2;
    const ot0 = outerPt(segY, ir), ot1 = outerPt(segY, ir + 1);
    pushTri([0, h, 0], ot1, ot0);
    const ob0 = outerPt(0, ir), ob1 = outerPt(0, ir + 1);
    const ib0: [number, number, number] = [Math.cos(a0) * innerR, 0, Math.sin(a0) * innerR];
    const ib1: [number, number, number] = [Math.cos(a1) * innerR, 0, Math.sin(a1) * innerR];
    const it0: [number, number, number] = [Math.cos(a0) * innerR, h - topThick, Math.sin(a0) * innerR];
    const it1: [number, number, number] = [Math.cos(a1) * innerR, h - topThick, Math.sin(a1) * innerR];
    pushTri(ob0, ob1, ib1);
    pushTri(ob0, ib1, ib0);
    pushTri(ib0, it1, it0);
    pushTri(ib0, ib1, it1);
    pushTri([0, h - topThick, 0], it0, it1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return normalizeGeometry(g, true, false);
}

/* ── Gridfinity 42mm Pro-Box with Real Stacking Feet & Dividers ── */
function makeGridfinityBox(gx: number, gy: number, h: number, cols: number, rows: number, wall = 2.4): THREE.BufferGeometry {
  const unit = 42;
  const w = gx * unit - 0.5;
  const d = gy * unit - 0.5;
  const footH = 5.4;
  const bodyH = Math.max(14, h - footH);
  const parts: THREE.BufferGeometry[] = [];

  // Individual 42mm tapered base feet
  for (let ix = 0; ix < gx; ix++) {
    for (let iy = 0; iy < gy; iy++) {
      const fx = (ix - (gx - 1) * 0.5) * unit;
      const fz = (iy - (gy - 1) * 0.5) * unit;
      const foot = new RoundedBoxGeometry(unit - 4.4, footH + 0.6, unit - 4.4, 2, 2.2);
      foot.translate(fx, footH * 0.5, fz);
      parts.push(foot);
    }
  }
  // Solid floor plate
  const floor = new RoundedBoxGeometry(w, 3.4, d, 2, 3.6);
  floor.translate(0, footH + 1.5, 0);
  parts.push(floor);

  // Outer perimeter walls (extruded with rounded hole)
  const outer = makeRoundedRectShape(w, d, 3.8);
  const inner = makeRoundedRectShape(w - wall * 2, d - wall * 2, 2.2);
  const holePath = new THREE.Path(inner.getPoints(20).reverse());
  const rim = makeHollowExtrude(outer, holePath, bodyH, 0.45);
  rim.translate(0, footH + 1.8, 0);
  parts.push(rim);

  // Internal dividers
  for (let c = 1; c < cols; c++) {
    const x = -w * 0.5 + (w * c) / cols;
    const div = new THREE.BoxGeometry(wall * 0.8, bodyH - 2.5, d - wall * 1.5);
    div.translate(x, footH + 2 + (bodyH - 2.5) * 0.5, 0);
    parts.push(div);
  }
  for (let r = 1; r < rows; r++) {
    const z = -d * 0.5 + (d * r) / rows;
    const div = new THREE.BoxGeometry(w - wall * 1.5, bodyH - 2.5, wall * 0.8);
    div.translate(0, footH + 2 + (bodyH - 2.5) * 0.5, z);
    parts.push(div);
  }

  // Front label lip shelf
  const lip = new THREE.BoxGeometry(w - wall * 2, 2.2, 10);
  lip.translate(0, footH + bodyH - 2.2, -d * 0.5 + wall + 4.8);
  parts.push(lip);

  return safeMerge(parts);
}

/* ── Open-Front Drawer & Cubby ── */
function makeHollowBox(w: number, d: number, h: number, wall: number, openFront = false): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  if (openFront) {
    const btm = new THREE.BoxGeometry(w, wall, d); btm.translate(0, wall * 0.5, 0); parts.push(btm);
    const top = new THREE.BoxGeometry(w, wall, d); top.translate(0, h - wall * 0.5, 0); parts.push(top);
    const left = new THREE.BoxGeometry(wall, h, d); left.translate(-w * 0.5 + wall * 0.5, h * 0.5, 0); parts.push(left);
    const right = new THREE.BoxGeometry(wall, h, d); right.translate(w * 0.5 - wall * 0.5, h * 0.5, 0); parts.push(right);
    const back = new THREE.BoxGeometry(w, h, wall); back.translate(0, h * 0.5, -d * 0.5 + wall * 0.5); parts.push(back);
  } else {
    const btm = new THREE.BoxGeometry(w, wall, d); btm.translate(0, wall * 0.5, 0); parts.push(btm);
    const left = new THREE.BoxGeometry(wall, h, d); left.translate(-w * 0.5 + wall * 0.5, h * 0.5, 0); parts.push(left);
    const right = new THREE.BoxGeometry(wall, h, d); right.translate(w * 0.5 - wall * 0.5, h * 0.5, 0); parts.push(right);
    const back = new THREE.BoxGeometry(w, h, wall); back.translate(0, h * 0.5, -d * 0.5 + wall * 0.5); parts.push(back);
    // Slightly beveled neat drawer front face
    const front = new RoundedBoxGeometry(w, h, wall * 1.45, 2, Math.min(2.2, h * 0.12));
    front.translate(0, h * 0.5, d * 0.5 - wall * 0.35);
    parts.push(front);
  }
  return safeMerge(parts);
}

/* ── Gable Roof with Realistic Overhang & Thick Slopes ── */
function makeGableRoof(w: number, d: number, h: number, overhang = 8, thick = 6.5): THREE.BufferGeometry {
  const hw = w * 0.5 + overhang;
  const slopeLen = Math.hypot(hw, h) + thick * 0.55;
  const angle = Math.atan2(h, hw);
  const fullD = d + overhang * 1.3;
  const parts: THREE.BufferGeometry[] = [];

  const leftSlope = new RoundedBoxGeometry(slopeLen, thick, fullD, 2, 1.2);
  leftSlope.rotateZ(angle);
  leftSlope.translate(-hw * 0.5, h * 0.5 + thick * 0.32, 0);
  parts.push(leftSlope);

  const rightSlope = new RoundedBoxGeometry(slopeLen, thick, fullD, 2, 1.2);
  rightSlope.rotateZ(-angle);
  rightSlope.translate(hw * 0.5, h * 0.5 + thick * 0.32, 0);
  parts.push(rightSlope);

  // Ridge cap beam joining cleanly at apex
  const ridge = new RoundedBoxGeometry(thick * 1.45, thick * 1.15, fullD, 2, 1.2);
  ridge.translate(0, h + thick * 0.16, 0);
  parts.push(ridge);

  return safeMerge(parts);
}

/* ── Main Parametric Raw Geometry Factory ── */
export function buildRawGeometry(obj: SceneObject): THREE.BufferGeometry {
  const p = obj.params || {};
  const num = (k: string, def: number) => (typeof p[k] === 'number' ? p[k] : Number(p[k] ?? def));
  const str = (k: string, def: string) => (typeof p[k] === 'string' ? p[k] : def);
  const bool = (k: string, def: boolean) => (typeof p[k] === 'boolean' ? p[k] : def);

  if (obj.kind === 'mesh-baked' && obj.bakedMesh?.positions?.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(obj.bakedMesh.positions, 3));
    if (obj.bakedMesh.colors?.length === obj.bakedMesh.positions.length) {
      g.setAttribute('color', new THREE.Float32BufferAttribute(obj.bakedMesh.colors, 3));
    }
    if (obj.bakedMesh.normals?.length === obj.bakedMesh.positions.length) {
      g.setAttribute('normal', new THREE.Float32BufferAttribute(obj.bakedMesh.normals, 3));
      applyTriplanarBoxUVs(g);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      return g;
    }
    return normalizeGeometry(g, false, false);
  }

  switch (obj.kind) {
    case 'box': {
      const w = num('w', 60), d = num('d', 60), h = num('h', 40);
      return normalizeGeometry(new THREE.BoxGeometry(w, h, d, 4, 4, 4));
    }
    case 'roundedbox': {
      const w = num('w', 60), d = num('d', 60), h = num('h', 40);
      const r = Math.min(num('radius', 6), w * 0.45, d * 0.45, h * 0.45);
      return normalizeGeometry(new RoundedBoxGeometry(w, h, d, 4, Math.max(0.4, r)), true, true);
    }
    case 'cylinder': {
      const rB = num('diameter', 56) * 0.5;
      const rT = num('topDiameter', num('diameter', 56)) * 0.5;
      const h = num('h', 52);
      const segs = Math.max(12, Math.round(num('segs', 48)));
      return normalizeGeometry(new THREE.CylinderGeometry(rT, rB, h, segs, 8), true, true);
    }
    case 'tube': {
      const rO = num('diameter', 64) * 0.5;
      const wall = Math.min(rO - 2, num('wall', 6));
      const h = num('h', 48);
      const s = new THREE.Shape();
      s.absarc(0, 0, rO, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, Math.max(1.5, rO - wall), 0, Math.PI * 2, true);
      return normalizeGeometry(makeHollowExtrude(s, hole, h, 0.7), true, true);
    }
    case 'cone': {
      const r = num('diameter', 56) * 0.5, h = num('h', 68);
      return normalizeGeometry(new THREE.ConeGeometry(r, h, Math.round(num('segs', 48)), 8), true, true);
    }
    case 'pyramid': {
      const r = num('diameter', 60) * 0.5, h = num('h', 56), sides = Math.max(3, Math.round(num('sides', 4)));
      const g = new THREE.ConeGeometry(r, h, sides, 4);
      g.rotateY(Math.PI / sides);
      return normalizeGeometry(g);
    }
    case 'sphere': {
      const r = num('diameter', 54) * 0.5;
      return normalizeGeometry(new THREE.SphereGeometry(r, 40, 28), true, true);
    }
    case 'dome': {
      const r = num('diameter', 64) * 0.5, h = num('h', 32);
      const g = new THREE.SphereGeometry(r, 44, 22, 0, Math.PI * 2, 0, Math.PI * 0.5);
      g.scale(1, h / Math.max(1, r), 1);
      const cap = new THREE.CircleGeometry(r, 44);
      cap.rotateX(Math.PI / 2);
      return safeMerge([g, cap]);
    }
    case 'torus': {
      const r = num('radius', 28), tube = num('tube', 9);
      const g = new THREE.TorusGeometry(r, tube, 26, 64);
      g.rotateX(Math.PI / 2);
      return normalizeGeometry(g, true, true);
    }
    case 'hex': {
      const r = num('diameter', 62) * 0.5, h = num('h', 34), sides = Math.max(3, Math.round(num('sides', 6)));
      const s = new THREE.Shape();
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();
      return normalizeGeometry(makeHollowExtrude(s, null, h, 1.1));
    }
    case 'capsule': {
      const r = num('diameter', 38) * 0.5;
      const len = Math.max(4, num('h', 72) - r * 2);
      return normalizeGeometry(new THREE.CapsuleGeometry(r, len, 14, 36), true, true);
    }
    case 'wedge': {
      const w = num('w', 64), d = num('d', 48), h = num('h', 34);
      const s = new THREE.Shape();
      s.moveTo(-w * 0.5, 0);
      s.lineTo(w * 0.5, 0);
      s.lineTo(w * 0.5, h);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 2 });
      g.translate(0, 0, -d * 0.5);
      return normalizeGeometry(g);
    }
    case 'star': {
      const r = num('diameter', 58) * 0.5, pts = Math.max(4, Math.round(num('points', 5))), h = num('h', 14);
      return normalizeGeometry(makeHollowExtrude(makeStarShape(r, r * 0.44, pts), null, h, 1.4));
    }
    case 'heart': {
      const sz = num('size', 58), h = num('h', 16);
      return normalizeGeometry(makeHollowExtrude(makeHeartShape(sz), null, h, 1.8), true, true);
    }
    case 'diamond': {
      const r = num('diameter', 52) * 0.5, h = num('h', 58);
      const top = new THREE.CylinderGeometry(r * 0.62, r, h * 0.30, 8);
      top.translate(0, h * 0.85, 0);
      const bot = new THREE.ConeGeometry(r, h * 0.70, 8);
      bot.rotateX(Math.PI);
      bot.translate(0, h * 0.35, 0);
      return safeMerge([top, bot]);
    }
    case 'torusknot': {
      const r = num('radius', 24), t = num('tube', 6.5);
      const g = new THREE.TorusKnotGeometry(r, t, 140, 22, 2, 3);
      g.rotateX(Math.PI / 2);
      return normalizeGeometry(g, true, true);
    }
    case 'spring': {
      const r = num('radius', 22), wire = num('wire', 3.4), turns = num('turns', 5), h = num('h', 64);
      const steps = Math.max(60, Math.round(turns * 28));
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = t * turns * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, t * (h - wire * 2) + wire, Math.sin(a) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return normalizeGeometry(new THREE.TubeGeometry(curve, steps, wire, 12, false), true, true);
    }
    case 'bolt': {
      const d = num('diameter', 26), h = num('h', 58), pitch = num('pitch', 4.0), headH = num('headH', 11);
      const head = new THREE.CylinderGeometry(d * 0.82, d * 0.82, headH, 6);
      head.translate(0, headH * 0.5, 0);
      const shaft = makeThreadedCylinder(d * 0.5, d * 0.39, Math.max(10, h - headH), pitch, 48);
      shaft.translate(0, headH - 0.5, 0);
      return safeMerge([head, shaft]);
    }
    case 'nut': {
      const r = num('diameter', 38) * 0.5, bore = num('bore', 21) * 0.5, h = num('h', 14);
      const s = new THREE.Shape();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();
      const hole = new THREE.Path();
      hole.absarc(0, 0, Math.min(r * 0.82, bore), 0, Math.PI * 2, true);
      return normalizeGeometry(makeHollowExtrude(s, hole, h, 1.0));
    }
    case 'gear': {
      const teeth = Math.max(6, Math.round(num('teeth', 16)));
      const mod = num('module', 3.4);
      const h = num('h', 12);
      const bore = num('bore', 12);
      return normalizeGeometry(makeHollowExtrude(makeGearShape(teeth, mod, bore), null, h, 0.7));
    }
    case 'lbracket': {
      const w = num('w', 66), d = num('d', 34), h = num('h', 60), thick = num('thick', 6);
      const base = new RoundedBoxGeometry(w, thick, d, 2, 1.0); base.translate(0, thick * 0.5, 0);
      const upright = new RoundedBoxGeometry(thick, h, d, 2, 1.0); upright.translate(-w * 0.5 + thick * 0.5, h * 0.5, 0);
      // Structural gusset rib
      const gs = new THREE.Shape();
      gs.moveTo(-w * 0.5 + thick, thick);
      gs.lineTo(-w * 0.5 + thick + Math.min(w, h) * 0.45, thick);
      gs.lineTo(-w * 0.5 + thick, thick + Math.min(w, h) * 0.45);
      gs.closePath();
      const gus = new THREE.ExtrudeGeometry(gs, { depth: thick * 0.75, bevelEnabled: false });
      gus.translate(0, 0, -thick * 0.375);
      return safeMerge([base, upright, gus]);
    }
    case 'tslot': {
      const sz = num('size', 28), h = num('h', 90), hs = sz * 0.5;
      const core = new THREE.BoxGeometry(sz * 0.46, h, sz * 0.46); core.translate(0, h * 0.5, 0);
      const parts: THREE.BufferGeometry[] = [core];
      const pad = sz * 0.32, arm = sz * 0.16;
      for (const sx of [-1, 1]) {
        for (const szn of [-1, 1]) {
          const corner = new THREE.BoxGeometry(pad, h, pad);
          corner.translate(sx * (hs - pad * 0.5), h * 0.5, szn * (hs - pad * 0.5));
          parts.push(corner);
        }
      }
      const webX = new THREE.BoxGeometry(sz * 0.82, h, arm); webX.translate(0, h * 0.5, 0);
      const webZ = new THREE.BoxGeometry(arm, h, sz * 0.82); webZ.translate(0, h * 0.5, 0);
      parts.push(webX, webZ);
      return safeMerge(parts);
    }
    case 'elbow': {
      const rad = num('radius', 34), d = num('diameter', 28);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 0.5;
        pts.push(new THREE.Vector3(Math.cos(a) * rad - rad * 0.5, Math.sin(a) * rad, 0));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return normalizeGeometry(new THREE.TubeGeometry(curve, 32, d * 0.5, 28, false), true, true);
    }
    case 'frame': {
      const w = num('w', 110), d = num('d', 86), h = num('h', 12), border = num('border', 12);
      const outer = makeRoundedRectShape(w, d, 6);
      const inner = makeRoundedRectShape(Math.max(12, w - border * 2), Math.max(12, d - border * 2), 2.5);
      const hole = new THREE.Path(inner.getPoints(16).reverse());
      return normalizeGeometry(makeHollowExtrude(outer, hole, h, 1.4));
    }
    case 'eyelet': {
      const r = num('diameter', 20) * 0.5, h = num('h', 6);
      const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false);
      const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.48, 0, Math.PI * 2, true);
      return normalizeGeometry(makeHollowExtrude(s, hole, h, 0.9), true, true);
    }
    case 'knob': {
      const r = num('diameter', 14) * 0.5, h = num('h', 12);
      const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(r * 0.52, 0),
        new THREE.Vector2(r * 0.44, h * 0.42),
        new THREE.Vector2(r, h * 0.64),
        new THREE.Vector2(r * 0.96, h * 0.86),
        new THREE.Vector2(r * 0.52, h),
        new THREE.Vector2(0, h),
      ];
      return normalizeGeometry(new THREE.LatheGeometry(pts, 28), true, true);
    }
    case 'tree': {
      const r = num('diameter', 56) * 0.5, h = num('h', 84);
      const trunk = new THREE.CylinderGeometry(r * 0.16, r * 0.22, h * 0.22, 16); trunk.translate(0, h * 0.11, 0);
      const t1 = new THREE.ConeGeometry(r, h * 0.42, 24); t1.translate(0, h * 0.36, 0);
      const t2 = new THREE.ConeGeometry(r * 0.78, h * 0.38, 24); t2.translate(0, h * 0.58, 0);
      const t3 = new THREE.ConeGeometry(r * 0.54, h * 0.34, 24); t3.translate(0, h * 0.80, 0);
      return safeMerge([trunk, t1, t2, t3]);
    }
    case 'roof': {
      if (bool('solidGable', false)) {
        const rw = num('w', 120), rd = num('d', 74), rh = num('h', 52);
        const s = new THREE.Shape();
        s.moveTo(-rw * 0.5, 0);
        s.lineTo(rw * 0.5, 0);
        s.lineTo(0, rh);
        s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: rd, bevelEnabled: false });
        g.translate(0, 0, -rd * 0.5);
        return normalizeGeometry(g, true, false);
      }
      return makeGableRoof(num('w', 120), num('d', 74), num('h', 52), num('overhang', 8), num('thick', 6.5));
    }
    case 'drawer': {
      return makeHollowBox(num('w', 42), num('d', 46), num('h', 32), num('wall', 2.4), false);
    }
    case 'cubby': {
      return makeHollowBox(num('w', 48), num('d', 50), num('h', 38), num('wall', 3.0), true);
    }
    case 'vase': {
      return makeFlutedVase(
        num('h', 155),
        num('radius', 42),
        Math.round(num('flutes', 24)),
        num('twist', 135),
        str('silhouette', 'amphora'),
        num('wall', 3.2),
      );
    }
    case 'threadjar': {
      return makeThreadJar(num('diameter', 82), num('h', 76), num('wall', 3.4));
    }
    case 'jarlid': {
      return makeKnurledLid(num('diameter', 82), num('h', 17), Math.round(num('knurls', 46)));
    }
    case 'gridfinity': {
      return makeGridfinityBox(
        Math.max(1, Math.round(num('gx', 3))),
        Math.max(1, Math.round(num('gy', 2))),
        num('h', 42),
        Math.max(1, Math.round(num('cols', 3))),
        Math.max(1, Math.round(num('rows', 2))),
        num('wall', 2.4),
      );
    }
    case 'lamp': {
      return makeFlutedVase(num('h', 148), num('radius', 54), Math.round(num('flutes', 32)), num('twist', 18), 'column', 2.2);
    }
    case 'planter': {
      const d = num('diameter', 108), h = num('h', 88);
      return makeFlutedVase(h, d * 0.5, Math.round(num('flutes', 0)), 0, 'tulip', 4.5);
    }
    case 'jewelry': {
      const r = num('diameter', 132) * 0.5, coneH = num('coneH', 74);
      const dishPts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(r * 0.72, 0),
        new THREE.Vector2(r, 14),
        new THREE.Vector2(r, 20),
        new THREE.Vector2(r - 4.2, 20),
        new THREE.Vector2(r * 0.68, 5.5),
        new THREE.Vector2(0, 5.5),
      ];
      const dish = new THREE.LatheGeometry(dishPts, 64);
      if (coneH > 10) {
        const cone = new THREE.CylinderGeometry(4.2, 16, coneH, 36);
        cone.translate(0, 5 + coneH * 0.5, 0);
        return safeMerge([dish, cone]);
      }
      return normalizeGeometry(dish, true, true);
    }
    case 'phonestand': {
      const w = num('w', 76), h = num('h', 102), angle = num('angle', 24);
      const base = new RoundedBoxGeometry(w, 7, 88, 2, 2.6); base.translate(0, 3.5, 0);
      const back = new RoundedBoxGeometry(w, h, 7, 2, 2.4);
      back.rotateX(-THREE.MathUtils.degToRad(angle));
      back.translate(0, h * 0.48 + 4, -10);
      const lip = new RoundedBoxGeometry(w, 16, 7, 2, 2.2);
      lip.translate(0, 11, 36);
      const foot = new RoundedBoxGeometry(w * 0.44, 42, 10, 2, 2.0);
      foot.rotateX(THREE.MathUtils.degToRad(26));
      foot.translate(0, 22, -26);
      return safeMerge([base, back, lip, foot]);
    }
    case 'coaster': {
      const r = num('diameter', 98) * 0.5, sides = str('shape', 'hex') === 'round' ? 48 : 6;
      const base = new THREE.CylinderGeometry(r, r, 4.5, sides); base.translate(0, 2.25, 0);
      const s = new THREE.Shape();
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();
      const hole = new THREE.Path();
      for (let i = sides - 1; i >= 0; i--) {
        const a = (i / sides) * Math.PI * 2;
        const ri = r - 5.2;
        if (i === sides - 1) hole.moveTo(Math.cos(a) * ri, Math.sin(a) * ri); else hole.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
      }
      hole.closePath();
      const rim = makeHollowExtrude(s, hole, 3.6, 0.5);
      rim.rotateY(Math.PI / sides);
      rim.translate(0, 4.0, 0);
      return safeMerge([base, rim]);
    }
    case 'cableclip': {
      const slots = Math.max(2, Math.round(num('slots', 5)));
      const cableD = num('cableD', 6.4);
      const step = cableD + 9.5;
      const w = slots * step + 10;
      const base = new RoundedBoxGeometry(w, 6, 26, 2, 2.0); base.translate(0, 3, 0);
      const parts: THREE.BufferGeometry[] = [base];
      for (let i = 0; i <= slots; i++) {
        const x = -w * 0.5 + 5 + i * step;
        const post = new RoundedBoxGeometry(7.2, 16, 24, 2, 2.4);
        post.translate(x, 12, 0);
        parts.push(post);
      }
      return safeMerge(parts);
    }
    case 'displaystand': {
      const w = num('w', 168), tiers = Math.max(2, Math.round(num('tiers', 3))), stepD = num('stepD', 38), stepH = num('stepH', 26);
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < tiers; i++) {
        const th = (i + 1) * stepH;
        const block = new RoundedBoxGeometry(w, th, stepD + 1.5, 2, 2.5);
        block.translate(0, th * 0.5, (tiers - 1 - i) * stepD - ((tiers - 1) * stepD) * 0.5);
        parts.push(block);
      }
      return safeMerge(parts);
    }
    case 'wreath': {
      const outerR = num('diameter', 208) * 0.5, tubeR = num('ringWidth', 38) * 0.5;
      const majorR = outerR - tubeR;
      const g = new THREE.TorusGeometry(majorR, tubeR * 0.62, 32, 96);
      const pos = g.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const theta = Math.atan2(y, x);
        const cx = Math.cos(theta) * majorR, cy = Math.sin(theta) * majorR;
        const dx = x - cx, dy = y - cy;
        const phi = Math.atan2(z, Math.hypot(dx, dy));
        const wave = 1 + 0.14 * Math.sin(theta * 14 + phi * 4);
        pos.setXYZ(i, cx + dx * wave, cy + dy * wave, z * wave * 0.72);
      }
      g.rotateX(Math.PI / 2);
      return normalizeGeometry(g, true, true);
    }
    case 'signboard': {
      const w = num('w', 156), d = num('d', 52), h = num('h', 8);
      return normalizeGeometry(new RoundedBoxGeometry(w, h, d, 3, 6), true, true);
    }
    case 'keychain': {
      const w = num('w', 76), d = num('d', 30), h = num('h', 5.2);
      const s = makeRoundedRectShape(w, d, d * 0.45);
      const hole = new THREE.Path();
      hole.absarc(-w * 0.5 + d * 0.34, 0, 3.6, 0, Math.PI * 2, true);
      return normalizeGeometry(makeHollowExtrude(s, hole, h, 0.8), true, true);
    }
    case 'cutter': {
      const r = num('diameter', 74) * 0.5, h = num('h', 16), shape = str('shape', 'flower');
      const outer = shape === 'heart' ? makeHeartShape(r * 2) : shape === 'star' ? makeStarShape(r, r * 0.46, 5) : makeFlowerShape(r, 5);
      const inner = shape === 'heart' ? makeHeartShape(r * 2 - 4.4) : shape === 'star' ? makeStarShape(r - 2.4, (r - 2.4) * 0.46, 5) : makeFlowerShape(r - 2.2, 5);
      const hole = new THREE.Path(inner.getPoints(48).reverse());
      const blade = makeHollowExtrude(outer, hole, h, 0.12);
      // Grip rim on bottom
      const gripOuter = shape === 'heart' ? makeHeartShape(r * 2 + 8) : shape === 'star' ? makeStarShape(r + 4.5, (r + 4.5) * 0.46, 5) : makeFlowerShape(r + 4.5, 5);
      const gripHole = new THREE.Path(inner.getPoints(48).reverse());
      const grip = makeHollowExtrude(gripOuter, gripHole, 3.8, 0.4);
      return safeMerge([blade, grip]);
    }
    case 'stamp': {
      const d = num('diameter', 56);
      const pad = new THREE.CylinderGeometry(d * 0.5, d * 0.5, 8, 44); pad.translate(0, 4, 0);
      const neck = new THREE.CylinderGeometry(10, 18, 22, 32); neck.translate(0, 19, 0);
      const handle = new THREE.SphereGeometry(16, 32, 24); handle.scale(1, 1.15, 1); handle.translate(0, 42, 0);
      return safeMerge([pad, neck, handle]);
    }
    case 'giftbox': {
      const w = num('w', 96), d = num('d', 96), h = num('h', 58);
      return makeHollowBox(w, d, h, 3.2, false);
    }
    case 'lighthaus': {
      const w = num('w', 76), d = num('d', 64), h = num('h', 84), wall = 4.2;
      const body = makeHollowBox(w, d, h, wall, false);
      return body;
    }
    case 'lithophane': {
      const w = num('w', 122), h = num('h', 90), curveDeg = num('curve', 68);
      const sample = str('sample', 'mountains') as LithoSampleId;
      return buildSampleLithophaneGeometry(sample, w, h, curveDeg);
    }
    case 'topper': {
      const w = num('w', 110);
      const bar = new RoundedBoxGeometry(w, 6, 4.5, 2, 1.4); bar.translate(0, 62, 0);
      const p1 = new THREE.BoxGeometry(4.2, 64, 3.8); p1.translate(-w * 0.28, 32, 0);
      const p2 = new THREE.BoxGeometry(4.2, 64, 3.8); p2.translate(w * 0.28, 32, 0);
      return safeMerge([bar, p1, p2]);
    }
    case 'text3d': {
      const raw = buildText3DGeometry({
        text: str('text', 'JENNY'),
        fontId: str('font', 'helvetiker_bold'),
        size: num('size', 22),
        depth: num('depth', 6),
        bevel: num('bevel', 0.8),
        arcRadius: num('arcRadius', 0),
        standing: bool('standing', false),
      });
      return normalizeGeometry(raw, true, false);
    }
    case 'svg3d': {
      const raw = buildSvgGeometry({
        svg: obj.svgSource || '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/></svg>',
        sizeMm: num('sizeMm', 74),
        height: num('height', 12),
        bevel: num('bevel', 1.0),
        mode: str('mode', 'solid') as 'solid' | 'frame' | 'cutter',
      });
      return normalizeGeometry(raw, true, false);
    }
    default:
      return normalizeGeometry(new RoundedBoxGeometry(50, 50, 50, 3, 4), true, true);
  }
}

/* ── 12-Stage Non-Destructive Live Deformer Stack ── */
export function hasActiveMods(m: ModifierStack | undefined): boolean {
  if (!m) return false;
  return (
    Math.abs(m.twist) > 0.1 ||
    Math.abs(m.taper) > 0.005 ||
    Math.abs(m.bulge) > 0.005 ||
    Math.abs(m.bend) > 0.1 ||
    m.flute > 0.05 ||
    m.ripple > 0.05 ||
    m.wave > 0.05 ||
    Math.abs(m.shear) > 0.1 ||
    Math.abs(m.inflate) > 0.05 ||
    m.noise > 0.05 ||
    m.bevel > 0.02
  );
}

export function applyModifiers(rawGeo: THREE.BufferGeometry, mods: ModifierStack): THREE.BufferGeometry {
  if (!hasActiveMods(mods)) return rawGeo;

  let geo = rawGeo.clone();
  // Ensure enough vertex density for silky smooth bending/fluting/twisting
  const posInit = geo.getAttribute('position');
  if (posInit.count / 3 < 1600) {
    const sub = subdivideGeometryOnce(geo, 16000);
    if (sub !== geo) { geo.dispose(); geo = sub; }
  }
  if (geo.getAttribute('position').count / 3 < 2400 && (mods.flute > 0.2 || mods.ripple > 0.2 || mods.noise > 0.2)) {
    const sub = subdivideGeometryOnce(geo, 18000);
    if (sub !== geo) { geo.dispose(); geo = sub; }
  }

  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const minY = bb.min.y, maxY = bb.max.y;
  const h = Math.max(0.001, maxY - minY);
  const cx = (bb.min.x + bb.max.x) * 0.5;
  const cz = (bb.min.z + bb.max.z) * 0.5;

  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const twistRad = THREE.MathUtils.degToRad(mods.twist || 0);
  const bendRad = THREE.MathUtils.degToRad(mods.bend || 0);
  const shearK = Math.tan(THREE.MathUtils.degToRad(Math.max(-45, Math.min(45, mods.shear || 0))));

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) - cx;
    let y = pos.getY(i) - minY;
    let z = pos.getZ(i) - cz;
    const t = Math.max(0, Math.min(1, y / h));

    // Inflate along vertex normal
    if (Math.abs(mods.inflate) > 0.05 && norm) {
      x += norm.getX(i) * mods.inflate;
      y += norm.getY(i) * mods.inflate;
      z += norm.getZ(i) * mods.inflate;
    }

    // Radial flute (vertical pleats), ripple (bamboo rings), wave & organic noise
    const r = Math.hypot(x, z);
    if (r > 0.1) {
      const ang = Math.atan2(z, x);
      let dr = 0;
      if (mods.flute > 0.05) dr += Math.sin(ang * 16) * mods.flute * Math.sin(Math.min(1, t * 8, (1 - t) * 8) * Math.PI * 0.5);
      if (mods.ripple > 0.05) dr += Math.sin(t * Math.PI * 14) * mods.ripple;
      if (mods.wave > 0.05) dr += Math.sin(ang * 5 + t * Math.PI * 5) * mods.wave;
      if (mods.noise > 0.05) {
        const n = Math.sin(x * 0.17 + y * 0.23) * Math.cos(z * 0.19 - y * 0.13);
        dr += n * mods.noise;
      }
      if (dr !== 0) {
        const s = Math.max(0.15, (r + dr) / r);
        x *= s;
        z *= s;
      }
    }

    // Taper & Bulge
    let rs = 1;
    if (Math.abs(mods.taper) > 0.005) rs *= Math.max(0.18, 1 + mods.taper * (t - 0.5) * 1.4);
    if (Math.abs(mods.bulge) > 0.005) rs *= Math.max(0.2, 1 + mods.bulge * Math.sin(t * Math.PI));
    x *= rs;
    z *= rs;

    // Twist around Y (height)
    if (Math.abs(twistRad) > 0.001) {
      const a = t * twistRad;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = x * ca - z * sa;
      const nz = x * sa + z * ca;
      x = nx;
      z = nz;
    }

    // Shear along X
    if (Math.abs(shearK) > 0.001) {
      x += (t - 0.5) * h * shearK * 0.55;
    }

    // Smooth circular Bend along X/Y
    if (Math.abs(bendRad) > 0.005) {
      const radius = h / bendRad;
      const theta = t * bendRad;
      const ox = radius - x;
      x = radius - Math.cos(theta) * ox;
      y = Math.sin(theta) * ox;
    }

    pos.setXYZ(i, x + cx, y + minY, z + cz);
  }

  return normalizeGeometry(geo, true, mods.bevel > 0.1 || Math.abs(mods.twist) > 2 || mods.flute > 0.1 || mods.ripple > 0.1 || mods.wave > 0.1);
}

/* ── Geometry Cache keyed by stable content signature ── */
const geoCache = new Map<string, THREE.BufferGeometry>();

export function getObjectGeometry(obj: SceneObject): THREE.BufferGeometry {
  const sig = obj.kind === 'mesh-baked'
    ? `baked:${obj.id}:${obj.bakedMesh?.positions?.length || 0}:${JSON.stringify(obj.mods)}`
    : `${obj.kind}:${JSON.stringify(obj.params)}:${obj.svgSource?.length || 0}:${JSON.stringify(obj.mods)}`;
  const hit = geoCache.get(sig);
  if (hit) return hit;

  const raw = buildRawGeometry(obj);
  const finalGeo = applyModifiers(raw, obj.mods);
  if (finalGeo !== raw) raw.dispose();

  // Keep cache bounded cleanly
  if (geoCache.size > 160) {
    const firstKey = geoCache.keys().next().value;
    if (firstKey) {
      geoCache.get(firstKey)?.dispose();
      geoCache.delete(firstKey);
    }
  }
  geoCache.set(sig, finalGeo);
  return finalGeo;
}

export function invalidateBakedCache(id: string): void {
  for (const k of Array.from(geoCache.keys())) {
    if (k.startsWith(`baked:${id}:`)) {
      geoCache.get(k)?.dispose();
      geoCache.delete(k);
    }
  }
}

export function invalidateTextCache(): void {
  for (const k of Array.from(geoCache.keys())) {
    if (k.startsWith('text3d:')) {
      geoCache.get(k)?.dispose();
      geoCache.delete(k);
    }
  }
}

export function getObjectWorldDims(obj: SceneObject): { w: number; d: number; h: number; minY: number; maxY: number } {
  const geo = getObjectGeometry(obj);
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const mat = new THREE.Matrix4().compose(
    new THREE.Vector3(obj.pos[0], obj.pos[2], obj.pos[1]),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(
      THREE.MathUtils.degToRad(obj.rot[0]),
      THREE.MathUtils.degToRad(obj.rot[2]),
      THREE.MathUtils.degToRad(obj.rot[1]),
      'YXZ',
    )),
    new THREE.Vector3(obj.scale[0], obj.scale[2], obj.scale[1]),
  );
  const wbb = bb.clone().applyMatrix4(mat);
  return {
    w: Number((wbb.max.x - wbb.min.x).toFixed(1)),
    d: Number((wbb.max.z - wbb.min.z).toFixed(1)),
    h: Number((wbb.max.y - wbb.min.y).toFixed(1)),
    minY: wbb.min.y,
    maxY: wbb.max.y,
  };
}
