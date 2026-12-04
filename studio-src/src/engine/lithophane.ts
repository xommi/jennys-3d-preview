import * as THREE from 'three';
import { normalizeGeometry } from './geometry';

export type LithoShape = 'flat' | 'curved' | 'coin';
export type LithoSampleId = 'mountains' | 'snowflake' | 'botanical' | 'moon';

export interface LithoBuildOpts {
  gridW: number;
  gridH: number;
  /** Luminance array length gridW * gridH in [0..1] (0 = black, 1 = white) */
  luma: Float32Array;
  widthMm: number;
  heightMm: number;
  minThickMm: number;
  maxThickMm: number;
  shape: LithoShape;
  curveDeg: number;
  /** true = classic backlit lithophane (dark -> thick, bright -> thin); false = positive relief (bright -> high) */
  invert: boolean;
  frameMm: number;
  eyelet: boolean;
}

export const LITHO_SAMPLES: { id: LithoSampleId; label: string; desc: string }[] = [
  { id: 'mountains', label: 'Winter-Alpen', desc: 'Berge, Mond & Tannen' },
  { id: 'snowflake', label: 'Schneekristall', desc: 'Feines Stern-Relief' },
  { id: 'botanical', label: 'Eukalyptus', desc: 'Botanischer Zweig' },
  { id: 'moon', label: 'Vollmond', desc: 'Krater & Atelier-Rahmen' },
];

/** Draw one of 4 crisp procedural high-contrast sample artworks onto an offscreen canvas */
export function renderSampleLithoCanvas(id: LithoSampleId, w = 256, h = 192): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  if (id === 'mountains') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1a1e28');
    sky.addColorStop(0.55, '#6a7488');
    sky.addColorStop(1, '#dce2ec');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Glowing moon
    const mg = ctx.createRadialGradient(w * 0.72, h * 0.27, 2, w * 0.72, h * 0.27, w * 0.16);
    mg.addColorStop(0, '#ffffff');
    mg.addColorStop(0.45, '#f2f4f8');
    mg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.27, w * 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 73 + 19) % (w - 16)) + 8;
      const sy = ((i * 41 + 11) % Math.round(h * 0.42)) + 6;
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2.5 : 1.5, i % 3 === 0 ? 2.5 : 1.5);
    }

    // Back ridge
    ctx.fillStyle = '#8b95a6';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.66);
    ctx.lineTo(w * 0.22, h * 0.42);
    ctx.lineTo(w * 0.42, h * 0.56);
    ctx.lineTo(w * 0.64, h * 0.36);
    ctx.lineTo(w * 0.86, h * 0.54);
    ctx.lineTo(w, h * 0.45);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Snow highlight side
    ctx.fillStyle = '#eef2f7';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.30);
    ctx.lineTo(w * 0.49, h * 0.62);
    ctx.lineTo(w * 0.36, h * 0.55);
    ctx.closePath();
    ctx.fill();

    // Front alpine peak
    ctx.fillStyle = '#252a34';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.80);
    ctx.lineTo(w * 0.16, h * 0.52);
    ctx.lineTo(w * 0.34, h * 0.30);
    ctx.lineTo(w * 0.56, h * 0.70);
    ctx.lineTo(w * 0.78, h * 0.50);
    ctx.lineTo(w, h * 0.72);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Bright right slope accent
    ctx.fillStyle = '#c8d0dc';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.30);
    ctx.lineTo(w * 0.56, h * 0.70);
    ctx.lineTo(w * 0.41, h * 0.58);
    ctx.closePath();
    ctx.fill();

    // Foreground pine silhouettes
    ctx.fillStyle = '#111419';
    const trees = [0.09, 0.18, 0.27, 0.66, 0.75, 0.86, 0.93];
    for (let i = 0; i < trees.length; i++) {
      const tx = w * trees[i];
      const th = h * (0.20 + (i % 3) * 0.05);
      const by = h * 0.96;
      ctx.beginPath();
      ctx.moveTo(tx, by - th);
      ctx.lineTo(tx - th * 0.35, by);
      ctx.lineTo(tx + th * 0.35, by);
      ctx.closePath();
      ctx.fill();
    }
    return c;
  }

  if (id === 'snowflake') {
    const bg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.6);
    bg.addColorStop(0, '#3a4252');
    bg.addColorStop(1, '#12151c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);
    const R = Math.min(w, h) * 0.41;
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 3);
      ctx.lineWidth = R * 0.085;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -R);
      ctx.stroke();

      for (const f of [0.36, 0.62, 0.82]) {
        const y = -R * f;
        const bl = R * (1.06 - f) * 0.46;
        ctx.lineWidth = R * 0.058;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(-bl * 0.78, y - bl * 0.62);
        ctx.moveTo(0, y);
        ctx.lineTo(bl * 0.78, y - bl * 0.62);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = '#e5ebf4';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return c;
  }

  if (id === 'botanical') {
    ctx.fillStyle = '#1b1e22';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9dfe6';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.24, h * 0.90);
    ctx.quadraticCurveTo(w * 0.48, h * 0.48, w * 0.76, h * 0.12);
    ctx.stroke();

    const leaves: [number, number, number, number, number][] = [
      [0.32, 0.76, -0.9, 26, 15],
      [0.37, 0.70, 0.6, 28, 16],
      [0.42, 0.58, -0.8, 30, 17],
      [0.49, 0.52, 0.5, 29, 17],
      [0.54, 0.39, -0.7, 26, 15],
      [0.61, 0.35, 0.4, 24, 14],
      [0.66, 0.24, -0.6, 20, 12],
      [0.74, 0.15, -0.2, 16, 10],
    ];
    for (const [fx, fy, ang, rx, ry] of leaves) {
      ctx.save();
      ctx.translate(w * fx, h * fy);
      ctx.rotate(ang);
      const lg = ctx.createRadialGradient(-rx * 0.2, 0, 2, 0, 0, rx);
      lg.addColorStop(0, '#ffffff');
      lg.addColorStop(0.7, '#b8c0ca');
      lg.addColorStop(1, '#68707a');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(rx * 0.68, 0, rx * 0.75, ry * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return c;
  }

  // moon
  ctx.fillStyle = '#101318';
  ctx.fillRect(0, 0, w, h);
  const mr = Math.min(w, h) * 0.39;
  const gx = ctx.createRadialGradient(w * 0.44, h * 0.42, mr * 0.1, w * 0.5, h * 0.5, mr);
  gx.addColorStop(0, '#ffffff');
  gx.addColorStop(0.75, '#cfd5de');
  gx.addColorStop(1, '#58606d');
  ctx.fillStyle = gx;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, mr, 0, Math.PI * 2);
  ctx.fill();

  const craters: [number, number, number, string][] = [
    [-0.25, -0.18, 0.18, 'rgba(65,72,82,0.52)'],
    [0.18, -0.26, 0.13, 'rgba(55,60,70,0.45)'],
    [0.24, 0.14, 0.22, 'rgba(50,56,66,0.55)'],
    [-0.14, 0.28, 0.15, 'rgba(68,75,86,0.42)'],
    [-0.42, 0.08, 0.11, 'rgba(52,58,68,0.48)'],
    [0.02, 0.02, 0.10, 'rgba(85,92,102,0.38)'],
  ];
  for (const [cx, cy, cr, col] of craters) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(w / 2 + cx * mr, h / 2 + cy * mr, cr * mr, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

/** Sample grayscale luminance grid [0..1] from any image/canvas with optional box blur */
export function extractLumaGrid(
  source: HTMLImageElement | HTMLCanvasElement,
  gridW: number,
  gridH: number,
  blurPasses = 1,
): { luma: Float32Array; previewUrl: string; aspect: number } {
  const sw = source instanceof HTMLImageElement ? (source.naturalWidth || source.width || 256) : source.width;
  const sh = source instanceof HTMLImageElement ? (source.naturalHeight || source.height || 192) : source.height;
  const aspect = Math.max(0.4, Math.min(2.5, sw / Math.max(1, sh)));

  const c = document.createElement('canvas');
  c.width = gridW;
  c.height = gridH;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, gridW, gridH);
  ctx.drawImage(source, 0, 0, gridW, gridH);
  const data = ctx.getImageData(0, 0, gridW, gridH).data;

  let cur = new Float32Array(gridW * gridH);
  let minL = 1, maxL = 0;
  for (let i = 0; i < gridW * gridH; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const a = data[i * 4 + 3] / 255;
    const lum = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * a + (1 - a);
    cur[i] = lum;
    if (lum < minL) minL = lum;
    if (lum > maxL) maxL = lum;
  }

  // Gentle auto-contrast stretch for crisp 3D print relief depth
  const span = maxL - minL;
  if (span > 0.08 && span < 0.96) {
    for (let i = 0; i < cur.length; i++) {
      cur[i] = Math.max(0, Math.min(1, (cur[i] - minL) / span));
    }
  }

  // Separable 3×3 smoothing passes to avoid harsh single-pixel nozzle spikes
  for (let p = 0; p < Math.max(0, Math.min(4, blurPasses)); p++) {
    const next = new Float32Array(cur.length);
    for (let y = 0; y < gridH; y++) {
      for (let x = 0; x < gridW; x++) {
        let sum = 0, wsum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = Math.max(0, Math.min(gridH - 1, y + dy));
          for (let dx = -1; dx <= 1; dx++) {
            const xx = Math.max(0, Math.min(gridW - 1, x + dx));
            const wt = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
            sum += cur[yy * gridW + xx] * wt;
            wsum += wt;
          }
        }
        next[y * gridW + x] = sum / wsum;
      }
    }
    cur = next;
  }

  // Crisp grayscale preview thumbnail for modal UI
  const pc = document.createElement('canvas');
  pc.width = 340;
  pc.height = Math.max(120, Math.round(340 / aspect));
  const pctx = pc.getContext('2d')!;
  pctx.filter = 'grayscale(100%) contrast(115%)';
  pctx.drawImage(source, 0, 0, pc.width, pc.height);
  return { luma: cur, previewUrl: pc.toDataURL('image/jpeg', 0.88), aspect };
}

/** Map normalized brightness [0=dark, 1=bright] to warm porcelain backlit linear RGB */
function lithoToneRgb(bright: number, isFrame: boolean): [number, number, number] {
  if (isFrame) return [0.76, 0.71, 0.64];
  const t = Math.pow(Math.max(0, Math.min(1, bright)), 1.15);
  // Warm sepia shadow (thick PLA blocking LED) -> glowing warm ivory (thin PLA transmitting LED)
  const r = 0.14 + t * 0.84;
  const g = 0.11 + t * 0.78;
  const b = 0.08 + t * 0.63;
  return [r, g, b];
}

/** Build a guaranteed closed, watertight solid 3D heightmap mesh (standing upright on Y=0) */
export function buildWatertightLithophane(opts: LithoBuildOpts): THREE.BufferGeometry {
  const { gridW, gridH, luma, widthMm, heightMm, shape, invert, eyelet } = opts;
  const minT = Math.max(0.6, Math.min(4.0, opts.minThickMm));
  const maxT = Math.max(minT + 0.6, Math.min(10.0, opts.maxThickMm));
  const frameMm = Math.max(0, Math.min(14, opts.frameMm));
  const frameT = maxT + (frameMm > 0 ? 1.1 : 0);

  if (shape === 'coin') {
    const rad = widthMm * 0.5;
    const segR = Math.max(22, Math.min(42, Math.round(gridW * 0.48)));
    const segA = Math.max(48, Math.min(96, Math.round(gridW * 1.1)));
    const pos: number[] = [];
    const col: number[] = [];
    type Vtx = { p: [number, number, number]; c: [number, number, number] };
    const pushTri = (a: Vtx, b: Vtx, c: Vtx) => {
      pos.push(a.p[0], a.p[1], a.p[2], b.p[0], b.p[1], b.p[2], c.p[0], c.p[1], c.p[2]);
      col.push(a.c[0], a.c[1], a.c[2], b.c[0], b.c[1], b.c[2], c.c[0], c.c[1], c.c[2]);
    };
    const frameCol = lithoToneRgb(0.5, true);

    const sampleCell = (nx: number, ny: number): { z: number; c: [number, number, number] } => {
      const rr = Math.hypot(nx, ny);
      if (frameMm > 0 && rr > Math.max(0.55, 1 - frameMm / rad)) return { z: frameT, c: frameCol };
      const u = Math.max(0, Math.min(0.999, nx * 0.5 + 0.5));
      const v = Math.max(0, Math.min(0.999, 0.5 - ny * 0.5));
      const gx = Math.min(gridW - 1, Math.floor(u * gridW));
      const gy = Math.min(gridH - 1, Math.floor(v * gridH));
      const l = luma[gy * gridW + gx] ?? 0.5;
      const hFrac = invert ? 1 - l : l;
      return { z: minT + hFrac * (maxT - minT), c: lithoToneRgb(l, false) };
    };

    const topPt = (ir: number, ia: number): Vtx => {
      const f = ir / segR;
      const a = (ia / segA) * Math.PI * 2;
      const nx = Math.cos(a) * f;
      const ny = Math.sin(a) * f;
      const s = sampleCell(nx, ny);
      return { p: [nx * rad, s.z, -ny * rad], c: s.c };
    };
    const botPt = (ir: number, ia: number): Vtx => {
      const f = ir / segR;
      const a = (ia / segA) * Math.PI * 2;
      return { p: [Math.cos(a) * f * rad, 0, -Math.sin(a) * f * rad], c: frameCol };
    };

    const cTop = topPt(0, 0);
    const cBot: Vtx = { p: [0, 0, 0], c: frameCol };
    for (let ia = 0; ia < segA; ia++) {
      pushTri(cTop, topPt(1, ia), topPt(1, ia + 1));
      pushTri(cBot, botPt(1, ia + 1), botPt(1, ia));
    }
    for (let ir = 1; ir < segR; ir++) {
      for (let ia = 0; ia < segA; ia++) {
        const t00 = topPt(ir, ia), t10 = topPt(ir + 1, ia);
        const t01 = topPt(ir, ia + 1), t11 = topPt(ir + 1, ia + 1);
        pushTri(t00, t10, t11);
        pushTri(t00, t11, t01);

        const b00 = botPt(ir, ia), b10 = botPt(ir + 1, ia);
        const b01 = botPt(ir, ia + 1), b11 = botPt(ir + 1, ia + 1);
        pushTri(b00, b11, b10);
        pushTri(b00, b01, b11);
      }
    }
    for (let ia = 0; ia < segA; ia++) {
      const t0 = topPt(segR, ia), t1 = topPt(segR, ia + 1);
      const b0 = botPt(segR, ia), b1 = botPt(segR, ia + 1);
      pushTri(b0, b1, t1);
      pushTri(b0, t1, t0);
    }

    if (eyelet) {
      const loopSeg = 24;
      const eR = 5.4, eInner = 2.6;
      const cz = -(rad + 2.4);
      const lh = Math.max(2.6, minT + 1.4);
      const fv = (x: number, y: number, z: number): Vtx => ({ p: [x, y, z], c: frameCol });
      for (let i = 0; i < loopSeg; i++) {
        const a0 = (i / loopSeg) * Math.PI * 2;
        const a1 = ((i + 1) / loopSeg) * Math.PI * 2;
        const ox0 = Math.cos(a0) * eR, oz0 = cz + Math.sin(a0) * eR;
        const ox1 = Math.cos(a1) * eR, oz1 = cz + Math.sin(a1) * eR;
        const ix0 = Math.cos(a0) * eInner, iz0 = cz + Math.sin(a0) * eInner;
        const ix1 = Math.cos(a1) * eInner, iz1 = cz + Math.sin(a1) * eInner;
        pushTri(fv(ix0, lh, iz0), fv(ox1, lh, oz1), fv(ox0, lh, oz0));
        pushTri(fv(ix0, lh, iz0), fv(ix1, lh, iz1), fv(ox1, lh, oz1));
        pushTri(fv(ix0, 0, iz0), fv(ox0, 0, oz0), fv(ox1, 0, oz1));
        pushTri(fv(ix0, 0, iz0), fv(ox1, 0, oz1), fv(ix1, 0, iz1));
        pushTri(fv(ox0, 0, oz0), fv(ox0, lh, oz0), fv(ox1, lh, oz1));
        pushTri(fv(ox0, 0, oz0), fv(ox1, lh, oz1), fv(ox1, 0, oz1));
        pushTri(fv(ix0, 0, iz0), fv(ix1, lh, iz1), fv(ix0, lh, iz0));
        pushTri(fv(ix0, 0, iz0), fv(ix1, 0, iz1), fv(ix1, lh, iz1));
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return normalizeGeometry(g, true, true);
  }

  // Rectangular Flat or Curved Standing Lithophane Arch
  const cols = gridW;
  const rows = gridH;
  const isCurved = shape === 'curved' && opts.curveDeg >= 12;
  const angSpan = isCurved ? THREE.MathUtils.degToRad(Math.min(200, opts.curveDeg)) : 0;
  const arcR = isCurved ? widthMm / angSpan : 0;

  const mapPt = (ix: number, iy: number, thick: number): [number, number, number] => {
    const u = ix / (cols - 1) - 0.5;
    const v = 1 - iy / (rows - 1);
    const y = v * heightMm;
    if (isCurved) {
      const a = u * angSpan;
      const rr = arcR + thick;
      return [Math.sin(a) * rr, y, Math.cos(a) * rr - arcR];
    }
    return [u * widthMm, y, thick];
  };

  const frontZ = new Float32Array(cols * rows);
  const brightGrid = new Float32Array(cols * rows);
  const frameMask = new Uint8Array(cols * rows);
  const fxLim = frameMm / Math.max(1, widthMm);
  const fyLim = frameMm / Math.max(1, heightMm);
  for (let iy = 0; iy < rows; iy++) {
    const vy = iy / (rows - 1);
    const inFrameY = frameMm > 0 && (vy <= fyLim || vy >= 1 - fyLim);
    for (let ix = 0; ix < cols; ix++) {
      const idx = iy * cols + ix;
      const ux = ix / (cols - 1);
      const inFrame = inFrameY || (frameMm > 0 && (ux <= fxLim || ux >= 1 - fxLim));
      if (inFrame) {
        frameMask[idx] = 1;
        frontZ[idx] = frameT;
        brightGrid[idx] = 0.8;
      } else {
        const l = luma[idx] ?? 0.5;
        brightGrid[idx] = l;
        const hFrac = invert ? 1 - l : l;
        frontZ[idx] = minT + hFrac * (maxT - minT);
      }
    }
  }

  const pos: number[] = [];
  const col: number[] = [];
  const frameCol = lithoToneRgb(0.5, true);
  const pushTriC = (
    a: [number, number, number], ca: [number, number, number],
    b: [number, number, number], cb: [number, number, number],
    c: [number, number, number], cc: [number, number, number],
  ) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
  };
  const cellCol = (idx: number): [number, number, number] =>
    frameMask[idx] ? frameCol : lithoToneRgb(brightGrid[idx], false);
  const backCol = (idx: number): [number, number, number] => {
    if (frameMask[idx]) return frameCol;
    const [r, g, b] = lithoToneRgb(brightGrid[idx], false);
    return [r * 0.85 + 0.12, g * 0.85 + 0.11, b * 0.85 + 0.09];
  };

  for (let iy = 0; iy < rows - 1; iy++) {
    for (let ix = 0; ix < cols - 1; ix++) {
      const i00 = iy * cols + ix;
      const i10 = i00 + 1;
      const i01 = i00 + cols;
      const i11 = i01 + 1;

      const f00 = mapPt(ix, iy, frontZ[i00]);
      const f10 = mapPt(ix + 1, iy, frontZ[i10]);
      const f01 = mapPt(ix, iy + 1, frontZ[i01]);
      const f11 = mapPt(ix + 1, iy + 1, frontZ[i11]);
      const c00 = cellCol(i00), c10 = cellCol(i10), c01 = cellCol(i01), c11 = cellCol(i11);
      pushTriC(f00, c00, f01, c01, f11, c11);
      pushTriC(f00, c00, f11, c11, f10, c10);

      const b00 = mapPt(ix, iy, 0);
      const b10 = mapPt(ix + 1, iy, 0);
      const b01 = mapPt(ix, iy + 1, 0);
      const b11 = mapPt(ix + 1, iy + 1, 0);
      const k00 = backCol(i00), k10 = backCol(i10), k01 = backCol(i01), k11 = backCol(i11);
      pushTriC(b00, k00, b11, k11, b01, k01);
      pushTriC(b00, k00, b10, k10, b11, k11);
    }
  }

  for (let ix = 0; ix < cols - 1; ix++) {
    const ft0 = mapPt(ix, 0, frontZ[ix]);
    const ft1 = mapPt(ix + 1, 0, frontZ[ix + 1]);
    const bt0 = mapPt(ix, 0, 0);
    const bt1 = mapPt(ix + 1, 0, 0);
    pushTriC(ft0, frameCol, ft1, frameCol, bt1, frameCol);
    pushTriC(ft0, frameCol, bt1, frameCol, bt0, frameCol);

    const r = rows - 1;
    const fb0 = mapPt(ix, r, frontZ[r * cols + ix]);
    const fb1 = mapPt(ix + 1, r, frontZ[r * cols + ix + 1]);
    const bb0 = mapPt(ix, r, 0);
    const bb1 = mapPt(ix + 1, r, 0);
    pushTriC(fb0, frameCol, bb1, frameCol, fb1, frameCol);
    pushTriC(fb0, frameCol, bb0, frameCol, bb1, frameCol);
  }

  for (let iy = 0; iy < rows - 1; iy++) {
    const fl0 = mapPt(0, iy, frontZ[iy * cols]);
    const fl1 = mapPt(0, iy + 1, frontZ[(iy + 1) * cols]);
    const bl0 = mapPt(0, iy, 0);
    const bl1 = mapPt(0, iy + 1, 0);
    pushTriC(bl0, frameCol, fl1, frameCol, fl0, frameCol);
    pushTriC(bl0, frameCol, bl1, frameCol, fl1, frameCol);

    const c = cols - 1;
    const fr0 = mapPt(c, iy, frontZ[iy * cols + c]);
    const fr1 = mapPt(c, iy + 1, frontZ[(iy + 1) * cols + c]);
    const br0 = mapPt(c, iy, 0);
    const br1 = mapPt(c, iy + 1, 0);
    pushTriC(fr0, frameCol, fr1, frameCol, br1, frameCol);
    pushTriC(fr0, frameCol, br1, frameCol, br0, frameCol);
  }

  if (eyelet && !isCurved) {
    const eR = 5.6, eIn = 2.6, cy = heightMm + 2.5, thick = Math.max(3.0, frameT * 0.8);
    const seg = 20;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2;
      const a1 = ((i + 1) / seg) * Math.PI * 2;
      const ox0 = Math.cos(a0) * eR, oy0 = cy + Math.sin(a0) * eR;
      const ox1 = Math.cos(a1) * eR, oy1 = cy + Math.sin(a1) * eR;
      const ix0 = Math.cos(a0) * eIn, iy0 = cy + Math.sin(a0) * eIn;
      const ix1 = Math.cos(a1) * eIn, iy1 = cy + Math.sin(a1) * eIn;
      pushTriC([ix0, iy0, thick], frameCol, [ox0, oy0, thick], frameCol, [ox1, oy1, thick], frameCol);
      pushTriC([ix0, iy0, thick], frameCol, [ox1, oy1, thick], frameCol, [ix1, iy1, thick], frameCol);
      pushTriC([ix0, iy0, 0], frameCol, [ox1, oy1, 0], frameCol, [ox0, oy0, 0], frameCol);
      pushTriC([ix0, iy0, 0], frameCol, [ix1, iy1, 0], frameCol, [ox1, oy1, 0], frameCol);
      pushTriC([ox0, oy0, 0], frameCol, [ox1, oy1, thick], frameCol, [ox0, oy0, thick], frameCol);
      pushTriC([ox0, oy0, 0], frameCol, [ox1, oy1, 0], frameCol, [ox1, oy1, thick], frameCol);
      pushTriC([ix0, iy0, 0], frameCol, [ix0, iy0, thick], frameCol, [ix1, iy1, thick], frameCol);
      pushTriC([ix0, iy0, 0], frameCol, [ix1, iy1, thick], frameCol, [ix1, iy1, 0], frameCol);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingBox();
  if (g.boundingBox) {
    const cz = (g.boundingBox.min.z + g.boundingBox.max.z) * 0.5;
    g.translate(0, -g.boundingBox.min.y, -cz);
  }
  return normalizeGeometry(g, true, true);
}

/** Fast procedural alpine lithophane geometry used by the built-in Lithophan preset */
export function buildSampleLithophaneGeometry(
  sampleId: LithoSampleId,
  widthMm = 118,
  heightMm = 88,
  curveDeg = 68,
): THREE.BufferGeometry {
  if (typeof document === 'undefined') {
    return normalizeGeometry(new THREE.BoxGeometry(widthMm, heightMm, 3.2), true, false);
  }
  const canvas = renderSampleLithoCanvas(sampleId, 160, 120);
  const { luma } = extractLumaGrid(canvas, 60, 44, 1);
  return buildWatertightLithophane({
    gridW: 60,
    gridH: 44,
    luma,
    widthMm,
    heightMm,
    minThickMm: 0.9,
    maxThickMm: 3.4,
    shape: curveDeg >= 12 ? 'curved' : 'flat',
    curveDeg,
    invert: true,
    frameMm: 4.5,
    eyelet: false,
  });
}
