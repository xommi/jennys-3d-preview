import * as THREE from 'three';
import { Font, FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type * as OpenTypeNS from 'opentype.js';
import helvetikerBoldJson from 'three/examples/fonts/helvetiker_bold.typeface.json';

const fontLoader = new FontLoader();
const builtinFontCache = new Map<string, Font>();
const pendingFonts = new Map<string, Promise<Font>>();
const fontListeners = new Set<(fontId: string) => void>();
const customOpenTypeFonts = new Map<string, { label: string; font: OpenTypeNS.OpenTypeFont }>();

// Keep only the compact 61 KB helvetiker_bold synchronous; lazy-load the other 4 fonts (~1 MB total!)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
builtinFontCache.set('helvetiker_bold', fontLoader.parse(helvetikerBoldJson as any));

const LAZY_FONT_IMPORTERS: Record<string, () => Promise<{ default: unknown }>> = {
  helvetiker_regular: () => import('three/examples/fonts/helvetiker_regular.typeface.json'),
  optimer_bold: () => import('three/examples/fonts/optimer_bold.typeface.json'),
  gentilis_bold: () => import('three/examples/fonts/gentilis_bold.typeface.json'),
  droid_sans_mono: () => import('three/examples/fonts/droid/droid_sans_mono_regular.typeface.json'),
};

export function subscribeFontLoaded(fn: (fontId: string) => void): () => void {
  fontListeners.add(fn);
  return () => {
    fontListeners.delete(fn);
  };
}

export function ensureFontLoaded(fontId: string): Promise<Font> {
  const hit = builtinFontCache.get(fontId);
  if (hit) return Promise.resolve(hit);
  const loader = LAZY_FONT_IMPORTERS[fontId];
  if (!loader) return Promise.resolve(builtinFontCache.get('helvetiker_bold')!);
  const inflight = pendingFonts.get(fontId);
  if (inflight) return inflight;

  const p = loader()
    .then((mod) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const parsed = fontLoader.parse((mod.default || mod) as any);
      builtinFontCache.set(fontId, parsed);
      pendingFonts.delete(fontId);
      fontListeners.forEach((cb) => cb(fontId));
      return parsed;
    })
    .catch(() => {
      pendingFonts.delete(fontId);
      return builtinFontCache.get('helvetiker_bold')!;
    });
  pendingFonts.set(fontId, p);
  return p;
}

function getThreeFont(fontId: string): Font {
  const hit = builtinFontCache.get(fontId);
  if (hit) return hit;
  if (LAZY_FONT_IMPORTERS[fontId]) {
    // Trigger async chunk fetch & notify listeners once ready
    void ensureFontLoaded(fontId);
  }
  return builtinFontCache.get('helvetiker_bold')!;
}

export async function registerCustomFont(filename: string, buffer: ArrayBuffer): Promise<{ id: string; label: string }> {
  const opentype = await import('opentype.js');
  const font = opentype.parse(buffer);
  const label =
    font.names?.fullName?.de ||
    font.names?.fullName?.en ||
    font.names?.fontFamily?.en ||
    filename.replace(/\.(ttf|otf|woff)$/i, '');
  const id = `custom_${Date.now().toString(36)}`;
  customOpenTypeFonts.set(id, { label, font });
  fontListeners.forEach((cb) => cb(id));
  return { id, label };
}

export function listCustomFonts(): { id: string; label: string }[] {
  return Array.from(customOpenTypeFonts.entries()).map(([id, v]) => ({ id, label: v.label }));
}

function shapesFromOpenType(otFont: OpenTypeNS.OpenTypeFont, text: string, size: number): THREE.Shape[] {
  const otPath = otFont.getPath(text, 0, 0, size);
  const sp = new THREE.ShapePath();
  for (const cmd of otPath.commands) {
    if (cmd.type === 'M' && cmd.x !== undefined && cmd.y !== undefined) {
      sp.moveTo(cmd.x, -cmd.y);
    } else if (cmd.type === 'L' && cmd.x !== undefined && cmd.y !== undefined) {
      sp.lineTo(cmd.x, -cmd.y);
    } else if (cmd.type === 'Q' && cmd.x1 !== undefined && cmd.y1 !== undefined && cmd.x !== undefined && cmd.y !== undefined) {
      sp.quadraticCurveTo(cmd.x1, -cmd.y1, cmd.x, -cmd.y);
    } else if (
      cmd.type === 'C' &&
      cmd.x1 !== undefined && cmd.y1 !== undefined &&
      cmd.x2 !== undefined && cmd.y2 !== undefined &&
      cmd.x !== undefined && cmd.y !== undefined
    ) {
      sp.bezierCurveTo(cmd.x1, -cmd.y1, cmd.x2, -cmd.y2, cmd.x, -cmd.y);
    } else if (cmd.type === 'Z') {
      sp.currentPath?.closePath();
    }
  }
  return sp.toShapes(true);
}

export function buildText3DGeometry(opts: {
  text: string;
  fontId: string;
  size: number;
  depth: number;
  bevel: number;
  arcRadius: number;
  standing: boolean;
}): THREE.BufferGeometry {
  const cleanText = (opts.text || 'JENNY').trim().slice(0, 28) || 'JENNY';
  const size = Math.max(4, Math.min(72, opts.size || 20));
  const depth = Math.max(0.8, Math.min(32, opts.depth || 5));
  const bevel = Math.min(depth * 0.28, Math.max(0, opts.bevel ?? 0.6));

  let geo: THREE.BufferGeometry;
  const custom = customOpenTypeFonts.get(opts.fontId);
  if (custom) {
    const shapes = shapesFromOpenType(custom.font, cleanText, size);
    if (shapes.length) {
      geo = new THREE.ExtrudeGeometry(shapes, {
        depth: Math.max(0.6, depth - bevel * 2),
        bevelEnabled: bevel > 0.05,
        bevelThickness: bevel,
        bevelSize: bevel * 0.72,
        bevelSegments: 2,
        curveSegments: 10,
      });
    } else {
      geo = new TextGeometry(cleanText, { font: getThreeFont('helvetiker_bold'), size, depth, curveSegments: 8 });
    }
  } else {
    geo = new TextGeometry(cleanText, {
      font: getThreeFont(opts.fontId),
      size,
      depth: Math.max(0.6, depth - bevel * 2),
      curveSegments: 8,
      bevelEnabled: bevel > 0.05,
      bevelThickness: bevel,
      bevelSize: bevel * 0.72,
      bevelSegments: 2,
    });
  }

  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const cx = (bb.min.x + bb.max.x) * 0.5;
  const cy = (bb.min.y + bb.max.y) * 0.5;
  const w = Math.max(1, bb.max.x - bb.min.x);
  geo.translate(-cx, -cy, -bb.min.z);

  // Optional circular arc bend
  if (opts.arcRadius && Math.abs(opts.arcRadius) >= 18) {
    const R = opts.arcRadius;
    const pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const ang = x / R;
      const rr = R + y;
      pos.setXYZ(i, Math.sin(ang) * rr, Math.cos(ang) * rr - R, z);
    }
    geo.computeBoundingBox();
  }

  if (opts.standing) {
    // Upright standing nameplate with solid beveled plinth
    geo.computeBoundingBox();
    const b2 = geo.boundingBox!;
    geo.translate(0, -b2.min.y + 4.8, -(b2.min.z + b2.max.z) * 0.5);
    const plinth = new RoundedBoxGeometry(Math.max(24, w + 18), 6.2, Math.max(16, depth + 16), 2, 2.0);
    plinth.translate(0, 3.1, 0);
    const niA = geo.index ? geo.toNonIndexed() : geo;
    const niB = plinth.index ? plinth.toNonIndexed() : plinth;
    for (const k of Object.keys(niA.attributes)) if (k !== 'position') niA.deleteAttribute(k);
    for (const k of Object.keys(niB.attributes)) if (k !== 'position') niB.deleteAttribute(k);
    const merged = mergeGeometries([niA, niB], false);
    niA.dispose();
    niB.dispose();
    if (merged) return merged;
  } else {
    // Lying flat facing UP (+Y) for plaques, lids, coasters, keychains, surface stamps
    geo.rotateX(-Math.PI / 2);
  }

  geo.computeBoundingBox();
  if (geo.boundingBox) geo.translate(0, -geo.boundingBox.min.y, 0);
  return geo;
}

export function buildSvgGeometry(opts: {
  svg: string;
  sizeMm: number;
  height: number;
  bevel: number;
  mode: 'solid' | 'frame' | 'cutter';
}): THREE.BufferGeometry {
  const loader = new SVGLoader();
  const data = loader.parse(opts.svg);
  const shapes: THREE.Shape[] = [];
  for (const path of data.paths) {
    const sub = SVGLoader.createShapes(path);
    for (const s of sub) shapes.push(s);
  }
  if (!shapes.length) {
    return new THREE.CylinderGeometry(opts.sizeMm * 0.5, opts.sizeMm * 0.5, opts.height, 32);
  }

  // Normalize 2D coordinates into [-0.5..0.5] * sizeMm
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const s of shapes) {
    for (const pt of s.getPoints(24)) {
      minX = Math.min(minX, pt.x); maxX = Math.max(maxX, pt.x);
      minY = Math.min(minY, pt.y); maxY = Math.max(maxY, pt.y);
    }
  }
  const span = Math.max(1e-3, maxX - minX, maxY - minY);
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const scale = Math.max(6, opts.sizeMm) / span;

  const transformPts = (pts: THREE.Vector2[], inset = 0) =>
    pts.map((p) => {
      const x = (p.x - cx) * scale;
      const y = -(p.y - cy) * scale; // Flip SVG Y-down -> math Y-up
      if (inset <= 0) return new THREE.Vector2(x, y);
      const len = Math.hypot(x, y) || 1;
      const f = Math.max(0.15, (len - inset) / len);
      return new THREE.Vector2(x * f, y * f);
    });

  const parts: THREE.BufferGeometry[] = [];
  const depth = Math.max(0.8, opts.height);
  const bevel = Math.min(depth * 0.28, Math.max(0, opts.bevel));

  for (const s of shapes) {
    const outerPts = transformPts(s.getPoints(32), 0);
    if (outerPts.length < 3) continue;
    const ns = new THREE.Shape(outerPts);

    if (opts.mode === 'frame' || opts.mode === 'cutter') {
      const wall = opts.mode === 'cutter' ? 1.8 : Math.max(4, opts.sizeMm * 0.14);
      const holePts = transformPts(s.getPoints(32), wall).reverse();
      ns.holes.push(new THREE.Path(holePts));
    } else if (s.holes.length) {
      for (const h of s.holes) {
        ns.holes.push(new THREE.Path(transformPts(h.getPoints(20), 0)));
      }
    }

    const eg = new THREE.ExtrudeGeometry(ns, {
      depth: Math.max(0.6, depth - bevel * 2),
      bevelEnabled: opts.mode !== 'cutter' && bevel > 0.05,
      bevelThickness: bevel,
      bevelSize: bevel * 0.78,
      bevelSegments: 2,
      curveSegments: 16,
    });
    eg.rotateX(-Math.PI / 2);
    parts.push(eg);

    if (opts.mode === 'cutter') {
      // Extra bottom grip flange for ergonomic cookie cutter
      const gripOuter = new THREE.Shape(transformPts(s.getPoints(32), -4.2));
      const gripHole = new THREE.Path(transformPts(s.getPoints(32), 1.8).reverse());
      gripOuter.holes.push(gripHole);
      const gg = new THREE.ExtrudeGeometry(gripOuter, { depth: 3.6, bevelEnabled: false });
      gg.rotateX(-Math.PI / 2);
      parts.push(gg);
    }
  }

  const normalized = parts.map((p) => {
    const ni = p.index ? p.toNonIndexed() : p;
    for (const k of Object.keys(ni.attributes)) if (k !== 'position') ni.deleteAttribute(k);
    return ni;
  });
  const merged = mergeGeometries(normalized, false) || normalized[0];
  normalized.forEach((p) => { if (p !== merged) p.dispose(); });
  merged.computeBoundingBox();
  if (merged.boundingBox) merged.translate(0, -merged.boundingBox.min.y, 0);
  return merged;
}
