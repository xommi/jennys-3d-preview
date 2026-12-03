/* ==========================================================================
   Jenny's 3D Druckparadies — J3D Studio Core 3D CAD & WebGL2 Engine
   Zero-dependency WebGL2 PBR Renderer · Parametric Watertight 3D Generators
   3D Extruded Vector Font · PNG/SVG → 3D Relief & Lithophane · STL & 3MF Export
   Coordinate System: Right-handed Z-up in exact millimeters (Bambu Lab X2D 256³)
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- Official Atelier Filament Palette ---------- */
  const FILAMENTS = {
    pure:     { id: 'pure',     name: 'Pure White',      short: 'Pure White',  hex: '#F8F9FB', rgb: [0.96, 0.97, 0.98], finish: 'matte',  metal: 0.04, rough: 0.40, density: 1.24, slot: 1, temp: 210 },
    pearl:    { id: 'pearl',    name: 'Pearl White Silk', short: 'Pearl Silk', hex: '#F3EFE6', rgb: [0.94, 0.91, 0.86], finish: 'silk',   metal: 0.24, rough: 0.24, density: 1.24, slot: 1, temp: 215 },
    gold:     { id: 'gold',     name: 'Champagne Gold',  short: 'Champagne',   hex: '#DFC178', rgb: [0.87, 0.74, 0.42], finish: 'metal',  metal: 0.74, rough: 0.20, density: 1.25, slot: 2, temp: 220 },
    metgold:  { id: 'metgold',  name: 'Metallic Gold',   short: 'Gold Silk',   hex: '#C8982A', rgb: [0.82, 0.60, 0.16], finish: 'metal',  metal: 0.86, rough: 0.16, density: 1.26, slot: 2, temp: 220 },
    magenta:  { id: 'magenta',  name: 'Premium Magenta', short: 'Magenta',     hex: '#C50078', rgb: [0.78, 0.08, 0.44], finish: 'gloss',  metal: 0.22, rough: 0.16, density: 1.24, slot: 3, temp: 218 },
    pink:     { id: 'pink',     name: 'Electric Pink',   short: 'Electric Pink', hex: '#F23A94', rgb: [0.94, 0.22, 0.58], finish: 'gloss', metal: 0.18, rough: 0.18, density: 1.24, slot: 3, temp: 218 },
    silver:   { id: 'silver',   name: 'Brushed Silver',  short: 'Silber Silk', hex: '#C8D3E4', rgb: [0.78, 0.83, 0.90], finish: 'metal',  metal: 0.74, rough: 0.22, density: 1.25, slot: 2, temp: 218 },
    carbon:   { id: 'carbon',   name: 'Carbon PA-CF',    short: 'Carbon',      hex: '#222630', rgb: [0.16, 0.18, 0.23], finish: 'carbon', metal: 0.14, rough: 0.58, density: 1.18, slot: 4, temp: 265 },
    navy:     { id: 'navy',     name: 'Midnight Navy',   short: 'Midnight',    hex: '#1E335A', rgb: [0.14, 0.24, 0.46], finish: 'silk',   metal: 0.34, rough: 0.26, density: 1.24, slot: 4, temp: 215 },
    emerald:  { id: 'emerald',  name: 'Emerald Silk',    short: 'Smaragd',     hex: '#18755C', rgb: [0.11, 0.52, 0.40], finish: 'silk',   metal: 0.42, rough: 0.22, density: 1.25, slot: 4, temp: 218 },
  };

  /* ---------- 12 100 % Markenfreie Atelier-Motive (Eigene Vektor-SVGs) ---------- */
  const SAFE_MOTIFS = [
    { id: 'star',      label: 'Stern',        svg: '<polygon points="50,6 63,36 95,38 70,58 78,91 50,73 22,91 30,58 5,38 37,36" fill="#fff"/>' },
    { id: 'snowflake', label: 'Schneeflocke', svg: '<g stroke="#fff" stroke-width="6" stroke-linecap="round"><line x1="50" y1="8" x2="50" y2="92"/><line x1="14" y1="29" x2="86" y2="71"/><line x1="86" y1="29" x2="14" y2="71"/><polyline points="38,20 50,30 62,20" fill="none"/><polyline points="38,80 50,70 62,80" fill="none"/><polyline points="20,44 33,39 29,25" fill="none"/><polyline points="80,56 67,61 71,75" fill="none"/><polyline points="71,25 67,39 80,44" fill="none"/><polyline points="29,75 33,61 20,56" fill="none"/></g><circle cx="50" cy="50" r="10" fill="#fff"/>' },
    { id: 'tree',      label: 'Tanne',        svg: '<polygon points="50,6 24,38 36,38 18,62 32,62 12,84 88,84 68,62 82,62 64,38 76,38" fill="#fff"/><rect x="43" y="82" width="14" height="13" rx="2" fill="#fff"/>' },
    { id: 'heart',     label: 'Herz',         svg: '<path d="M50 88 C20 68 8 48 8 31 C8 17 19 8 32 8 C41 8 47 13 50 20 C53 13 59 8 68 8 C81 8 92 17 92 31 C92 48 80 68 50 88 Z" fill="#fff"/>' },
    { id: 'crown',     label: 'Krone',        svg: '<path d="M12 78 L10 30 L32 48 L50 18 L68 48 L90 30 L88 78 Z" fill="#fff"/><rect x="12" y="80" width="76" height="10" rx="4" fill="#fff"/>' },
    { id: 'diamond',   label: 'Diamant',      svg: '<polygon points="50,8 88,42 50,92 12,42" fill="#fff"/>' },
    { id: 'moon',      label: 'Mond & Stern', svg: '<path d="M62 14 A36 36 0 1 0 84 74 A28 28 0 1 1 62 14 Z" fill="#fff"/><polygon points="76,22 80,32 90,33 82,40 84,50 76,44 68,50 70,40 62,33 72,32" fill="#fff"/>' },
    { id: 'flower',    label: 'Blüte',        svg: '<g fill="#fff"><circle cx="50" cy="24" r="15"/><circle cx="75" cy="42" r="15"/><circle cx="65" cy="72" r="15"/><circle cx="35" cy="72" r="15"/><circle cx="25" cy="42" r="15"/></g><circle cx="50" cy="50" r="12" fill="#000"/><circle cx="50" cy="50" r="7" fill="#fff"/>' },
    { id: 'wave',      label: 'Atelier-Welle', svg: '<path d="M8 62 Q28 24 50 50 T92 38 L92 58 Q72 86 50 68 T8 80 Z" fill="#fff"/><path d="M8 34 Q28 10 50 28 T92 18 L92 28 Q72 46 50 38 T8 44 Z" fill="#fff"/>' },
    { id: 'house',     label: 'Zuhause',      svg: '<polygon points="50,10 10,46 22,46 22,88 78,88 78,46 90,46" fill="#fff"/><rect x="42" y="58" width="16" height="30" rx="2" fill="#000"/>' },
    { id: 'paw',       label: 'Pfote',        svg: '<g fill="#fff"><ellipse cx="24" cy="40" rx="10" ry="13" transform="rotate(-18 24 40)"/><ellipse cx="42" cy="24" rx="10" ry="13"/><ellipse cx="60" cy="24" rx="10" ry="13"/><ellipse cx="76" cy="40" rx="10" ry="13" transform="rotate(18 76 40)"/><path d="M50 42 C32 42 22 58 26 74 C29 84 40 84 50 80 C60 84 71 84 74 74 C78 58 68 42 50 42 Z"/></g>' },
    { id: 'crystal',   label: 'Kristall',     svg: '<polygon points="50,6 72,30 68,90 32,90 28,30" fill="#fff"/><polygon points="24,42 12,56 26,90 30,90" fill="#fff"/><polygon points="76,42 88,56 74,90 70,90" fill="#fff"/>' },
  ];

  /* ========================================================================
     1. Compact 3D Vector & Matrix Math (Column-Major 4×4 for WebGL2)
     ======================================================================== */
  const M4 = {
    identity() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    multiply(a, b) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          out[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return out;
    },
    perspective(fovRad, aspect, near, far) {
      const f = 1 / Math.tan(fovRad / 2);
      const nf = 1 / (near - far);
      const m = new Float32Array(16);
      m[0] = f / aspect;
      m[5] = f;
      m[10] = (far + near) * nf;
      m[11] = -1;
      m[14] = 2 * far * near * nf;
      return m;
    },
    lookAt(eye, target, up) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;
      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;
      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;
      const m = new Float32Array(16);
      m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
      m[4] = xy; m[5] = yy; m[6] = zy; m[7] = 0;
      m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
      m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      m[15] = 1;
      return m;
    },
    compose(pos, rotDeg, scale) {
      const rx = (rotDeg[0] * Math.PI) / 180;
      const ry = (rotDeg[1] * Math.PI) / 180;
      const rz = (rotDeg[2] * Math.PI) / 180;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cz = Math.cos(rz), sz = Math.sin(rz);

      // Z * Y * X Euler rotation * scale + translate
      const r00 = cz * cy;
      const r01 = cz * sy * sx - sz * cx;
      const r02 = cz * sy * cx + sz * sx;
      const r10 = sz * cy;
      const r11 = sz * sy * sx + cz * cx;
      const r12 = sz * sy * cx - cz * sx;
      const r20 = -sy;
      const r21 = cy * sx;
      const r22 = cy * cx;

      const m = new Float32Array(16);
      m[0] = r00 * scale[0]; m[1] = r10 * scale[0]; m[2] = r20 * scale[0]; m[3] = 0;
      m[4] = r01 * scale[1]; m[5] = r11 * scale[1]; m[6] = r21 * scale[1]; m[7] = 0;
      m[8] = r02 * scale[2]; m[9] = r12 * scale[2]; m[10] = r22 * scale[2]; m[11] = 0;
      m[12] = pos[0];        m[13] = pos[1];        m[14] = pos[2];        m[15] = 1;
      return m;
    },
    transformPoint(m, p) {
      return [
        m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
        m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
        m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
      ];
    },
    invert(m) {
      const inv = new Float32Array(16);
      inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
      inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
      inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
      inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
      inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
      inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
      inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
      inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
      inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
      inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
      inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
      inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
      inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
      inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
      inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
      inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
      let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
      if (!det) return M4.identity();
      det = 1 / det;
      for (let i = 0; i < 16; i++) inv[i] *= det;
      return inv;
    },
  };

  /* ========================================================================
     2. Watertight Mesh Builder (Outward-Normal & Signed-Volume Guaranteed)
     ======================================================================== */
  class MeshBuilder {
    constructor() {
      this.verts = [];
    }
    addTri(a, b, c) {
      // Skip degenerate zero-area triangles
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      if (nx * nx + ny * ny + nz * nz < 1e-12) return;
      this.verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    }
    addQuad(a, b, c, d) {
      this.addTri(a, b, c);
      this.addTri(a, c, d);
    }
    append(other, offset = null, rotZ = 0) {
      const arr = other.verts || other.positions;
      const cos = rotZ ? Math.cos(rotZ) : 1;
      const sin = rotZ ? Math.sin(rotZ) : 0;
      const ox = offset ? offset[0] : 0;
      const oy = offset ? offset[1] : 0;
      const oz = offset ? offset[2] : 0;
      for (let i = 0; i < arr.length; i += 3) {
        const x = arr[i], y = arr[i + 1], z = arr[i + 2];
        const rx = rotZ ? x * cos - y * sin : x;
        const ry = rotZ ? x * sin + y * cos : y;
        this.verts.push(rx + ox, ry + oy, z + oz);
      }
    }
    ensureOutward() {
      let vol6 = 0;
      const v = this.verts;
      for (let i = 0; i < v.length; i += 9) {
        const ax = v[i], ay = v[i + 1], az = v[i + 2];
        const bx = v[i + 3], by = v[i + 4], bz = v[i + 5];
        const cx = v[i + 6], cy = v[i + 7], cz = v[i + 8];
        vol6 += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
      }
      if (vol6 < 0) {
        for (let i = 0; i < v.length; i += 9) {
          for (let k = 0; k < 3; k++) {
            const t = v[i + 3 + k];
            v[i + 3 + k] = v[i + 6 + k];
            v[i + 6 + k] = t;
          }
        }
      }
      return this;
    }
    finalize(ensureWinding = true, smooth = false) {
      if (ensureWinding) this.ensureOutward();
      const positions = new Float32Array(this.verts);
      const normals = new Float32Array(positions.length);
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      let vol6 = 0;
      const smoothMap = smooth ? new Map() : null;

      for (let i = 0; i < positions.length; i += 9) {
        const ax = positions[i], ay = positions[i + 1], az = positions[i + 2];
        const bx = positions[i + 3], by = positions[i + 4], bz = positions[i + 5];
        const cx = positions[i + 6], cy = positions[i + 7], cz = positions[i + 8];

        const ux = bx - ax, uy = by - ay, uz = bz - az;
        const vx = cx - ax, vy = cy - ay, vz = cz - az;
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        normals[i] = normals[i + 3] = normals[i + 6] = nx;
        normals[i + 1] = normals[i + 4] = normals[i + 7] = ny;
        normals[i + 2] = normals[i + 5] = normals[i + 8] = nz;

        vol6 += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);

        for (let k = 0; k < 9; k += 3) {
          const px = positions[i + k], py = positions[i + k + 1], pz = positions[i + k + 2];
          if (px < minX) minX = px; if (px > maxX) maxX = px;
          if (py < minY) minY = py; if (py > maxY) maxY = py;
          if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
          if (smoothMap) {
            const key = `${Math.round(px * 20)},${Math.round(py * 20)},${Math.round(pz * 20)}`;
            let acc = smoothMap.get(key);
            if (!acc) { acc = [0, 0, 0]; smoothMap.set(key, acc); }
            acc[0] += nx; acc[1] += ny; acc[2] += nz;
          }
        }
      }

      if (smoothMap) {
        for (let i = 0; i < positions.length; i += 3) {
          const key = `${Math.round(positions[i] * 20)},${Math.round(positions[i + 1] * 20)},${Math.round(positions[i + 2] * 20)}`;
          const acc = smoothMap.get(key);
          if (acc) {
            const dot = normals[i] * acc[0] + normals[i + 1] * acc[1] + normals[i + 2] * acc[2];
            const al = Math.hypot(acc[0], acc[1], acc[2]) || 1;
            // Only smooth across gentle curves (< 55°), preserving crisp flat bed & rim creases
            if (dot / al > 0.56) {
              normals[i] = acc[0] / al;
              normals[i + 1] = acc[1] / al;
              normals[i + 2] = acc[2] / al;
            }
          }
        }
      }

      if (!positions.length) {
        minX = minY = minZ = maxX = maxY = maxZ = 0;
      }
      return {
        positions,
        normals,
        triCount: positions.length / 9,
        volumeCm3: Math.abs(vol6) / 6000, // mm³ → cm³
        bounds: { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] },
      };
    }
  }

  /* ========================================================================
     3. Watertight 3D Primitives & 2D Polygon Extrusion
     ======================================================================== */
  function createBox(w, d, h, z0 = 0) {
    const mb = new MeshBuilder();
    const x = w / 2, y = d / 2, z1 = z0 + h;
    const p000 = [-x, -y, z0], p100 = [x, -y, z0], p110 = [x, y, z0], p010 = [-x, y, z0];
    const p001 = [-x, -y, z1], p101 = [x, -y, z1], p111 = [x, y, z1], p011 = [-x, y, z1];
    mb.addQuad(p000, p010, p110, p100); // bottom
    mb.addQuad(p001, p101, p111, p011); // top
    mb.addQuad(p000, p100, p101, p001); // front (-Y)
    mb.addQuad(p100, p110, p111, p101); // right (+X)
    mb.addQuad(p110, p010, p011, p111); // back (+Y)
    mb.addQuad(p010, p000, p001, p011); // left (-X)
    return mb.finalize();
  }

  function createHollowBox(w, d, h, wall = 3.2, floorH = 3.0) {
    const mb = new MeshBuilder();
    const wt = Math.max(1.2, Math.min(wall, Math.min(w, d) * 0.35));
    const fh = Math.max(1.4, Math.min(floorH, h * 0.6));
    // Solid floor slab
    mb.append(createBox(w, d, fh, 0));
    const wallH = Math.max(1, h - fh);
    // 4 clean watertight perimeter walls
    mb.append(createBox(w, wt, wallH, fh), [0, (d - wt) / 2, 0]);
    mb.append(createBox(w, wt, wallH, fh), [0, -(d - wt) / 2, 0]);
    mb.append(createBox(wt, Math.max(1, d - wt * 2), wallH, fh), [(w - wt) / 2, 0, 0]);
    mb.append(createBox(wt, Math.max(1, d - wt * 2), wallH, fh), [-(w - wt) / 2, 0, 0]);
    return mb.finalize();
  }

  function createCylinder(rBot, rTop, h, segs = 36, z0 = 0) {
    const mb = new MeshBuilder();
    const z1 = z0 + h;
    const cBot = [0, 0, z0], cTop = [0, 0, z1];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const b0 = [Math.cos(a0) * rBot, Math.sin(a0) * rBot, z0];
      const b1 = [Math.cos(a1) * rBot, Math.sin(a1) * rBot, z0];
      const t0 = [Math.cos(a0) * rTop, Math.sin(a0) * rTop, z1];
      const t1 = [Math.cos(a1) * rTop, Math.sin(a1) * rTop, z1];
      if (rBot > 0.001) mb.addTri(cBot, b1, b0);
      if (rTop > 0.001) mb.addTri(cTop, t0, t1);
      mb.addQuad(b0, b1, t1, t0);
    }
    return mb.finalize();
  }

  function createHollowCylinder(rOuter, rInner, h, segs = 40, z0 = 0, floorH = 0) {
    const mb = new MeshBuilder();
    const z1 = z0 + h;
    const rIn = Math.max(0.5, Math.min(rInner, rOuter - 0.8));
    const hasFloor = floorH > 0.05 && floorH < h - 0.2;
    const zFloor = z0 + floorH;
    const cBot = [0, 0, z0], cFlr = [0, 0, zFloor];

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const co0 = Math.cos(a0), so0 = Math.sin(a0);
      const co1 = Math.cos(a1), so1 = Math.sin(a1);

      const ob0 = [co0 * rOuter, so0 * rOuter, z0];
      const ob1 = [co1 * rOuter, so1 * rOuter, z0];
      const ot0 = [co0 * rOuter, so0 * rOuter, z1];
      const ot1 = [co1 * rOuter, so1 * rOuter, z1];

      const it0 = [co0 * rIn, so0 * rIn, z1];
      const it1 = [co1 * rIn, so1 * rIn, z1];

      // Outer wall
      mb.addQuad(ob0, ob1, ot1, ot0);
      // Top rim
      mb.addQuad(ot0, ot1, it1, it0);

      if (hasFloor) {
        const if0 = [co0 * rIn, so0 * rIn, zFloor];
        const if1 = [co1 * rIn, so1 * rIn, zFloor];
        // Solid flat bottom
        mb.addTri(cBot, ob1, ob0);
        // Inner wall down to floor
        mb.addQuad(it0, it1, if1, if0);
        // Inner floor
        mb.addTri(cFlr, if0, if1);
      } else {
        const ib0 = [co0 * rIn, so0 * rIn, z0];
        const ib1 = [co1 * rIn, so1 * rIn, z0];
        // Bottom rim
        mb.addQuad(ib0, ib1, ob1, ob0);
        // Inner wall (facing inward)
        mb.addQuad(it0, it1, ib1, ib0);
      }
    }
    return mb.finalize();
  }

  function createTorus(majorR, minorR, uSegs = 48, vSegs = 20) {
    const mb = new MeshBuilder();
    const ring = (u, v) => {
      const cu = Math.cos(u), su = Math.sin(u);
      const cv = Math.cos(v), sv = Math.sin(v);
      const r = majorR + minorR * cv;
      return [r * cu, r * su, minorR + minorR * sv];
    };
    for (let i = 0; i < uSegs; i++) {
      const u0 = (i / uSegs) * Math.PI * 2;
      const u1 = ((i + 1) / uSegs) * Math.PI * 2;
      for (let j = 0; j < vSegs; j++) {
        const v0 = (j / vSegs) * Math.PI * 2;
        const v1 = ((j + 1) / vSegs) * Math.PI * 2;
        mb.addQuad(ring(u0, v0), ring(u1, v0), ring(u1, v1), ring(u0, v1));
      }
    }
    return mb.finalize();
  }

  function createSphere(radius, uSegs = 28, vSegs = 18) {
    const mb = new MeshBuilder();
    const pt = (u, v) => {
      const sv = Math.sin(v), cv = Math.cos(v);
      return [radius * sv * Math.cos(u), radius * sv * Math.sin(u), radius + radius * cv];
    };
    for (let j = 0; j < vSegs; j++) {
      const v0 = (j / vSegs) * Math.PI;
      const v1 = ((j + 1) / vSegs) * Math.PI;
      for (let i = 0; i < uSegs; i++) {
        const u0 = (i / uSegs) * Math.PI * 2;
        const u1 = ((i + 1) / uSegs) * Math.PI * 2;
        if (j === 0) mb.addTri(pt(u0, v0), pt(u0, v1), pt(u1, v1));
        else if (j === vSegs - 1) mb.addTri(pt(u0, v0), pt(u0, v1), pt(u1, v0));
        else mb.addQuad(pt(u0, v0), pt(u0, v1), pt(u1, v1), pt(u1, v0));
      }
    }
    return mb.finalize();
  }

  /* Star-shaped / convex-fan 2D polygon extrusion (closed watertight prism) */
  function createStarFanPrism(pts2D, z0, z1, center = [0, 0], bevel = 0) {
    const mb = new MeshBuilder();
    const n = pts2D.length;
    const cBot = [center[0], center[1], z0];
    const cTop = [center[0], center[1], z1];
    const zMid = bevel > 0 && z1 - z0 > bevel * 2 ? z1 - bevel : z1;
    const shrink = bevel > 0 ? 0.92 : 1;

    for (let i = 0; i < n; i++) {
      const p0 = pts2D[i];
      const p1 = pts2D[(i + 1) % n];
      const b0 = [p0[0], p0[1], z0];
      const b1 = [p1[0], p1[1], z0];
      const m0 = [p0[0], p0[1], zMid];
      const m1 = [p1[0], p1[1], zMid];
      const t0 = [center[0] + (p0[0] - center[0]) * shrink, center[1] + (p0[1] - center[1]) * shrink, z1];
      const t1 = [center[0] + (p1[0] - center[0]) * shrink, center[1] + (p1[1] - center[1]) * shrink, z1];

      mb.addTri(cBot, b1, b0);
      mb.addQuad(b0, b1, m1, m0);
      if (zMid < z1) mb.addQuad(m0, m1, t1, t0);
      mb.addTri(cTop, t0, t1);
    }
    return mb.finalize();
  }

  function createStar(outerR, innerR, points = 5, h = 10, bevel = 1.4) {
    const pts = [];
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return createStarFanPrism(pts, 0, h, [0, 0], bevel);
  }

  function createHeart(size = 36, h = 10) {
    const pts = [];
    const segs = 48;
    const s = size / 34;
    for (let i = 0; i < segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) * s;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s;
      pts.push([x, y]);
    }
    return createStarFanPrism(pts, 0, h, [0, 0], Math.min(1.5, h * 0.18));
  }

  function createPineTree(radius = 16, height = 38) {
    const mb = new MeshBuilder();
    // Trunk
    mb.append(createCylinder(radius * 0.24, radius * 0.2, height * 0.22, 16, 0));
    // 3 overlapping sculptural tiers
    mb.append(createCylinder(radius, radius * 0.14, height * 0.36, 12, height * 0.16));
    mb.append(createCylinder(radius * 0.78, radius * 0.12, height * 0.34, 12, height * 0.40));
    mb.append(createCylinder(radius * 0.56, 0.4, height * 0.36, 12, height * 0.64));
    return mb.finalize();
  }

  function createRoundedRectPts(w, d, r, cornerSegs = 6) {
    const cr = Math.min(r, w / 2 - 0.5, d / 2 - 0.5);
    const hw = w / 2 - cr, hd = d / 2 - cr;
    const corners = [
      [hw, hd, 0],
      [-hw, hd, Math.PI / 2],
      [-hw, -hd, Math.PI],
      [hw, -hd, Math.PI * 1.5],
    ];
    const pts = [];
    for (const [cx, cy, startA] of corners) {
      for (let i = 0; i <= cornerSegs; i++) {
        const a = startA + (i / cornerSegs) * (Math.PI / 2);
        pts.push([cx + Math.cos(a) * cr, cy + Math.sin(a) * cr]);
      }
    }
    return pts;
  }

  /* ========================================================================
     4. Real 3D Extruded Vector Font (Watertight Printable Letter Geometry!)
     ======================================================================== */
  const GLYPHS = {
    A: [[[0,0],[0.5,1],[1,0]], [[0.22,0.36],[0.78,0.36]]],
    B: [[[0,0],[0,1],[0.68,1],[0.9,0.84],[0.9,0.66],[0.68,0.52],[0,0.52]], [[0.68,0.52],[0.95,0.36],[0.95,0.16],[0.7,0],[0,0]]],
    C: [[[0.95,0.82],[0.65,1],[0.25,0.92],[0,0.65],[0,0.35],[0.25,0.08],[0.65,0],[0.95,0.18]]],
    D: [[[0,0],[0,1],[0.58,1],[0.92,0.72],[0.92,0.28],[0.58,0],[0,0]]],
    E: [[[0.9,1],[0,1],[0,0],[0.92,0]], [[0,0.52],[0.72,0.52]]],
    F: [[[0.9,1],[0,1],[0,0]], [[0,0.52],[0.72,0.52]]],
    G: [[[0.92,0.82],[0.62,1],[0.22,0.92],[0,0.62],[0,0.34],[0.24,0.06],[0.68,0],[0.95,0.22],[0.95,0.48],[0.55,0.48]]],
    H: [[[0,0],[0,1]], [[0.92,0],[0.92,1]], [[0,0.52],[0.92,0.52]]],
    I: [[[0.2,1],[0.8,1]], [[0.5,1],[0.5,0]], [[0.2,0],[0.8,0]]],
    J: [[[0.25,1],[0.9,1]], [[0.75,1],[0.75,0.25],[0.52,0],[0.2,0.08],[0.06,0.28]]],
    K: [[[0,0],[0,1]], [[0.9,1],[0.06,0.48],[0.94,0]]],
    L: [[[0,1],[0,0],[0.88,0]]],
    M: [[[0,0],[0,1],[0.5,0.38],[1,1],[1,0]]],
    N: [[[0,0],[0,1],[0.92,0],[0.92,1]]],
    O: [[[0.5,1],[0.15,0.88],[0,0.5],[0.15,0.12],[0.5,0],[0.85,0.12],[1,0.5],[0.85,0.88],[0.5,1]]],
    P: [[[0,0],[0,1],[0.68,1],[0.92,0.82],[0.92,0.58],[0.68,0.44],[0,0.44]]],
    Q: [[[0.5,1],[0.15,0.88],[0,0.5],[0.15,0.12],[0.5,0],[0.85,0.12],[1,0.5],[0.85,0.88],[0.5,1]], [[0.62,0.28],[1,0]]],
    R: [[[0,0],[0,1],[0.68,1],[0.92,0.82],[0.92,0.58],[0.68,0.44],[0,0.44]], [[0.55,0.44],[0.95,0]]],
    S: [[[0.9,0.84],[0.65,1],[0.22,0.96],[0.04,0.78],[0.14,0.58],[0.78,0.42],[0.94,0.24],[0.74,0.04],[0.3,0],[0.04,0.18]]],
    T: [[[0,1],[1,1]], [[0.5,1],[0.5,0]]],
    U: [[[0,1],[0,0.28],[0.22,0.04],[0.7,0.04],[0.92,0.28],[0.92,1]]],
    V: [[[0,1],[0.5,0],[1,1]]],
    W: [[[0,1],[0.22,0],[0.5,0.62],[0.78,0],[1,1]]],
    X: [[[0,1],[0.92,0]], [[0.92,1],[0,0]]],
    Y: [[[0,1],[0.5,0.48],[1,1]], [[0.5,0.48],[0.5,0]]],
    Z: [[[0,1],[0.94,1],[0,0],[0.94,0]]],
    Ä: [[[0,0],[0.5,0.86],[1,0]], [[0.22,0.32],[0.78,0.32]], [[0.28,1.04],[0.28,1.12]], [[0.72,1.04],[0.72,1.12]]],
    Ö: [[[0.5,0.88],[0.15,0.78],[0,0.44],[0.15,0.1],[0.5,0],[0.85,0.1],[1,0.44],[0.85,0.78],[0.5,0.88]], [[0.28,1.04],[0.28,1.12]], [[0.72,1.04],[0.72,1.12]]],
    Ü: [[[0,0.88],[0,0.25],[0.22,0.02],[0.72,0.02],[0.94,0.25],[0.94,0.88]], [[0.26,1.04],[0.26,1.12]], [[0.68,1.04],[0.68,1.12]]],
    '0': [[[0.5,1],[0.16,0.86],[0.04,0.5],[0.16,0.14],[0.5,0],[0.84,0.14],[0.96,0.5],[0.84,0.86],[0.5,1]]],
    '1': [[[0.22,0.78],[0.56,1],[0.56,0]], [[0.24,0],[0.86,0]]],
    '2': [[[0.1,0.78],[0.34,1],[0.72,1],[0.92,0.8],[0.86,0.55],[0.08,0],[0.94,0]]],
    '3': [[[0.12,0.84],[0.38,1],[0.76,0.96],[0.92,0.76],[0.72,0.54],[0.42,0.52]], [[0.72,0.54],[0.94,0.3],[0.74,0.04],[0.36,0],[0.1,0.16]]],
    '4': [[[0.74,0],[0.74,1],[0.04,0.34],[0.96,0.34]]],
    '5': [[[0.88,1],[0.16,1],[0.12,0.56],[0.62,0.6],[0.92,0.42],[0.9,0.16],[0.62,0],[0.24,0],[0.08,0.14]]],
    '6': [[[0.84,0.88],[0.54,1],[0.18,0.82],[0.06,0.46],[0.16,0.12],[0.52,0],[0.86,0.16],[0.9,0.44],[0.6,0.58],[0.12,0.46]]],
    '7': [[[0.08,1],[0.94,1],[0.38,0]]],
    '8': [[[0.5,0.54],[0.18,0.68],[0.18,0.9],[0.5,1],[0.82,0.9],[0.82,0.68],[0.5,0.54],[0.12,0.38],[0.12,0.14],[0.5,0],[0.88,0.14],[0.88,0.38],[0.5,0.54]]],
    '9': [[[0.16,0.12],[0.48,0],[0.84,0.18],[0.92,0.56],[0.82,0.88],[0.48,1],[0.14,0.84],[0.12,0.58],[0.44,0.46],[0.9,0.56]]],
    '&': [[[0.92,0.04],[0.18,0.7],[0.22,0.94],[0.52,1],[0.74,0.86],[0.66,0.64],[0.08,0.34],[0.12,0.1],[0.48,0],[0.92,0.42]]],
    '-': [[[0.18,0.5],[0.82,0.5]]],
    '.': [[[0.45,0.06],[0.55,0.06]]],
    '·': [[[0.46,0.5],[0.54,0.5]]],
    '!': [[[0.5,1],[0.5,0.32]], [[0.5,0.06],[0.5,0.12]]],
    '+': [[[0.5,0.22],[0.5,0.78]], [[0.2,0.5],[0.8,0.5]]],
    '♥': [[[0.5,0.06],[0.06,0.52],[0.12,0.84],[0.34,0.94],[0.5,0.76],[0.66,0.94],[0.88,0.84],[0.94,0.52],[0.5,0.06]]],
    '★': [[[0.5,1],[0.64,0.62],[1,0.62],[0.72,0.38],[0.82,0],[0.5,0.24],[0.18,0],[0.28,0.38],[0,0.62],[0.36,0.62],[0.5,1]]],
  };

  function addStrokeCapsule(mb, p0, p1, halfW, z0, z1) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy);
    const ux = len > 1e-4 ? dx / len : 1;
    const uy = len > 1e-4 ? dy / len : 0;
    const nx = -uy, ny = ux;
    const pts = [];
    const capSegs = 5;
    for (let i = 0; i <= capSegs; i++) {
      const a = -Math.PI / 2 + (i / capSegs) * Math.PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      pts.push([p1[0] + (ux * ca + nx * sa) * halfW, p1[1] + (uy * ca + ny * sa) * halfW]);
    }
    for (let i = 0; i <= capSegs; i++) {
      const a = Math.PI / 2 + (i / capSegs) * Math.PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      pts.push([p0[0] + (ux * ca + nx * sa) * halfW, p0[1] + (uy * ca + ny * sa) * halfW]);
    }
    const cx = (p0[0] + p1[0]) * 0.5, cy = (p0[1] + p1[1]) * 0.5;
    mb.append(createStarFanPrism(pts, z0, z1, [cx, cy], 0));
  }

  function createText3D(rawText, sizeMm = 14, depthMm = 3.2) {
    const mb = new MeshBuilder();
    const text = (rawText || 'J3D').toUpperCase().replace(/ß/g, 'SS').slice(0, 28);
    const charW = sizeMm * 0.72;
    const gap = sizeMm * 0.24;
    const halfW = Math.max(0.75, sizeMm * 0.088);
    const totalW = text.length * charW + Math.max(0, text.length - 1) * gap;
    let cursorX = -totalW / 2;

    for (let idx = 0; idx < text.length; idx++) {
      const ch = text[idx];
      const strokes = GLYPHS[ch];
      if (strokes) {
        for (const poly of strokes) {
          if (poly.length === 1) continue;
          for (let s = 0; s < poly.length - 1; s++) {
            const p0 = [cursorX + poly[s][0] * charW, (poly[s][1] - 0.5) * sizeMm];
            const p1 = [cursorX + poly[s + 1][0] * charW, (poly[s + 1][1] - 0.5) * sizeMm];
            addStrokeCapsule(mb, p0, p1, halfW, 0, depthMm);
          }
        }
      }
      cursorX += charW + gap;
    }
    if (!mb.verts.length) return createBox(sizeMm, sizeMm * 0.4, depthMm);
    return mb.finalize();
  }

  /* ========================================================================
     5. Parametric Signature 3D-Print Generators
     ======================================================================== */

  /* 5A. Adventskranz Generator (Ring, Spiral, Wave, Facet, 4er-Balken + Auto-4-Segment-Split!) */
  function buildAdventskranzScene(cfg) {
    const outerD = cfg.diameter || 220;
    const outerR = outerD / 2;
    const ringW = Math.min(cfg.ringWidth || 46, outerR * 0.65);
    const innerR = Math.max(18, outerR - ringW);
    const midR = (outerR + innerR) / 2;
    const baseH = cfg.height || 30;
    const style = cfg.style || 'spiral'; // spiral | wave | facet | smooth | bar
    const ribs = cfg.ribs ?? 24;
    const twist = cfg.twist ?? 1.2;
    const candleType = cfg.candleType || 'tealight'; // tealight (39.5) | pillar (52) | stick (22)
    const candleLayout = cfg.candleLayout || 'even'; // even | stairs
    const showNumbers = cfg.showNumbers !== false;
    const showDeco = cfg.showDeco !== false;
    const decoType = cfg.decoType || 'stars'; // stars | trees
    const split4 = !!cfg.split4 && style !== 'bar';
    const engraving = (cfg.engraving || '').trim();

    const mainColor = cfg.mainColor || 'pearl';
    const accentColor = cfg.accentColor || 'gold';
    const decoColor = cfg.decoColor || 'magenta';

    const candleInnerR = candleType === 'pillar' ? 26.2 : candleType === 'stick' ? 11.2 : 19.9;
    const candleOuterR = candleInnerR + 4.4;
    const candleCupH = candleType === 'stick' ? 20 : 12;

    const parts = [];

    /* --- Part 1: Adventskranz Base (1 piece OR 4 interlocking plug-segments) --- */
    if (style === 'bar') {
      const barLen = Math.min(250, Math.max(180, outerD));
      const barW = Math.max(52, candleOuterR * 2 + 12);
      const mb = new MeshBuilder();
      const segX = 48;
      const segP = 20;
      const profile = (ix, ip) => {
        const u = ix / segX;
        const x = (u - 0.5) * barLen;
        const v = (ip / segP) * Math.PI * 2;
        const waveZ = Math.sin(u * Math.PI * 4) * 3.5;
        const radW = barW * 0.5;
        const radH = baseH * 0.5;
        const cy = Math.cos(v) * radW;
        let cz = Math.sin(v) * radH + radH;
        if (cz < 3.2) cz = 0; // flat printable bottom!
        else cz += waveZ * (cz / baseH);
        const rib = ribs > 0 ? Math.sin(u * ribs * Math.PI * 2) * 1.4 * Math.sin(v * 0.5 + 0.7) : 0;
        return [x, cy + rib * Math.sign(cy || 1), Math.max(0, cz)];
      };
      for (let ix = 0; ix < segX; ix++) {
        for (let ip = 0; ip < segP; ip++) {
          const a = profile(ix, ip), b = profile(ix + 1, ip);
          const c = profile(ix + 1, (ip + 1) % segP), d = profile(ix, (ip + 1) % segP);
          mb.addQuad(a, b, c, d);
        }
      }
      // End caps
      const capL = [-(barLen / 2), 0, baseH * 0.45];
      const capR = [barLen / 2, 0, baseH * 0.45];
      for (let ip = 0; ip < segP; ip++) {
        const ip1 = (ip + 1) % segP;
        mb.addTri(capL, profile(0, ip1), profile(0, ip));
        mb.addTri(capR, profile(segX, ip), profile(segX, ip1));
      }
      parts.push({
        id: 'kranz-basis',
        name: 'Advents-Balken (Basis)',
        filament: mainColor,
        mesh: mb.finalize(),
        pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      });
    } else {
      const segCount = split4 ? 4 : 1;
      const uPerSeg = split4 ? 26 : 96;
      const vSegs = style === 'facet' ? 10 : 22;
      const radW = ringW * 0.5;
      const radH = baseH * 0.5;

      const evalRingPt = (uAngle, vIdx) => {
        const v = (vIdx / vSegs) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        let rOff = cv * radW;
        let zVal = (sv + 1) * radH;

        // Flat printable base on Z=0 for reliable bed adhesion!
        if (sv < -0.68) {
          zVal = 0;
          rOff = cv * radW * 0.92;
        }
        // Style modulation
        if (style === 'spiral' && ribs > 0) {
          const flute = Math.sin(uAngle * ribs + v * twist * 2.0) * 1.9 * Math.max(0, sv + 0.55);
          rOff += cv * flute;
          zVal += Math.max(0, sv) * flute * 0.55;
        } else if (style === 'wave') {
          const waveH = Math.sin(uAngle * 4) * (baseH * 0.16);
          if (zVal > 1) zVal += waveH * (zVal / baseH);
          rOff += Math.sin(uAngle * 8) * 1.8 * Math.abs(cv);
        } else if (style === 'facet') {
          const facetBump = Math.cos(uAngle * Math.max(8, Math.round(ribs * 0.5))) * 2.1;
          rOff += cv * facetBump;
        }

        const r = Math.max(8, midR + rOff);
        return [r * Math.cos(uAngle), r * Math.sin(uAngle), Math.max(0, zVal)];
      };

      for (let seg = 0; seg < segCount; seg++) {
        const mb = new MeshBuilder();
        const aStart = (seg / segCount) * Math.PI * 2;
        const aSpan = (Math.PI * 2) / segCount;
        const gapAngle = split4 ? 0.018 : 0;
        const a0Total = aStart + gapAngle;
        const a1Total = aStart + aSpan - gapAngle;

        for (let iu = 0; iu < uPerSeg; iu++) {
          const u0 = a0Total + (iu / uPerSeg) * (a1Total - a0Total);
          const u1 = a0Total + ((iu + 1) / uPerSeg) * (a1Total - a0Total);
          for (let iv = 0; iv < vSegs; iv++) {
            const iv1 = (iv + 1) % vSegs;
            mb.addQuad(evalRingPt(u0, iv), evalRingPt(u1, iv), evalRingPt(u1, iv1), evalRingPt(u0, iv1));
          }
        }

        if (split4) {
          // Close start & end cross-sections + add interlocking Steck-Zapfen pin on one end!
          const cStart = [midR * Math.cos(a0Total), midR * Math.sin(a0Total), radH];
          const cEnd = [midR * Math.cos(a1Total), midR * Math.sin(a1Total), radH];
          for (let iv = 0; iv < vSegs; iv++) {
            const iv1 = (iv + 1) % vSegs;
            mb.addTri(cStart, evalRingPt(a0Total, iv1), evalRingPt(a0Total, iv));
            mb.addTri(cEnd, evalRingPt(a1Total, iv), evalRingPt(a1Total, iv1));
          }
          // Interlocking cylindrical connector pin sticking out at a1Total
          const pinDir = [-Math.sin(a1Total), Math.cos(a1Total)];
          const pinBase = createBox(5.5, 9, 6.5, radH - 3.2);
          const pinX = midR * Math.cos(a1Total) + pinDir[0] * 3.5;
          const pinY = midR * Math.sin(a1Total) + pinDir[1] * 3.5;
          mb.append(pinBase, [pinX, pinY, 0], a1Total);
        }

        const explodeDist = split4 ? 4.5 : 0;
        const midAng = aStart + aSpan * 0.5;
        parts.push({
          id: split4 ? `kranz-seg-${seg + 1}` : 'kranz-basis',
          name: split4 ? `Kranz-Segment ${seg + 1}/4 (Steck)` : 'Adventskranz Basis',
          filament: mainColor,
          mesh: mb.finalize(true, style !== 'facet'),
          pos: [Math.cos(midAng) * explodeDist, Math.sin(midAng) * explodeDist, 0],
          rot: [0, 0, 0],
          scale: [1, 1, 1],
        });
      }
    }

    /* --- Part 2: 4 Kerzenhalter-Fassungen (Dual-Nozzle / Gold Accent!) --- */
    const candlePositions = [];
    for (let i = 0; i < 4; i++) {
      const stairBoost = candleLayout === 'stairs' ? i * 9 : 0;
      if (style === 'bar') {
        const barLen = Math.min(250, Math.max(180, outerD));
        const x = ((i - 1.5) / 3) * (barLen - candleOuterR * 2.4);
        candlePositions.push({ x, y: 0, z: baseH - 1.0, angle: -Math.PI / 2, h: Math.max(16, candleCupH + 3 + stairBoost) });
      } else {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const explodeDist = split4 ? 4.5 : 0;
        const r = midR + explodeDist;
        candlePositions.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r, z: baseH - 1.2, angle: ang, h: Math.max(16, candleCupH + 3 + stairBoost) });
      }
    }

    const cupsMb = new MeshBuilder();
    for (const cp of candlePositions) {
      // Sculpted hollow cup with raised solid floor cleanly above spiral ring peak
      const floorThick = Math.max(5.5, cp.h - 9.5);
      const cup = createHollowCylinder(candleOuterR, candleInnerR, cp.h, 40, cp.z, floorThick);
      cupsMb.append(cup, [cp.x, cp.y, 0]);
      // Elegant stepped lip ring at top
      const rim = createHollowCylinder(candleOuterR + 1.8, candleInnerR + 0.2, 2.8, 40, cp.z + cp.h - 2.2, 0);
      cupsMb.append(rim, [cp.x, cp.y, 0]);
    }
    parts.push({
      id: 'kranz-kerzenhalter',
      name: `4× Kerzenhalter (${candleType === 'tealight' ? 'LED Ø39,5' : candleType === 'pillar' ? 'Stumpe Ø52' : 'Stab + Tülle'})`,
      filament: accentColor,
      mesh: cupsMb.finalize(true, true),
      pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
    });

    /* --- Part 3: 3D-Zahlen 1–4 --- */
    if (showNumbers) {
      const numsMb = new MeshBuilder();
      for (let i = 0; i < 4; i++) {
        const cp = candlePositions[i];
        const numMesh = createText3D(String(i + 1), 12.5, 3.2);
        const pedestalH = Math.max(12, baseH * 0.72);
        const badge = createCylinder(10.5, 9.8, pedestalH, 28, 0);
        const combo = new MeshBuilder();
        combo.append(badge);
        combo.append(numMesh, [0, 0, pedestalH - 0.3]);
        const cFinal = combo.finalize();
        if (style === 'bar') {
          numsMb.append(cFinal, [cp.x, -(Math.max(52, candleOuterR * 2 + 12) * 0.5) - 5, 0], 0);
        } else {
          const nr = outerR + (split4 ? 4.5 : 0) + 5.5;
          const nx = Math.cos(cp.angle) * nr;
          const ny = Math.sin(cp.angle) * nr;
          numsMb.append(cFinal, [nx, ny, 0], cp.angle - Math.PI / 2);
        }
      }
      parts.push({
        id: 'kranz-zahlen',
        name: '3D-Adventszahlen 1–4',
        filament: accentColor,
        mesh: numsMb.finalize(),
        pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      });
    }

    /* --- Part 4: Deko-Elemente (Sterne oder Mini-Tannen) --- */
    if (showDeco) {
      const decoMb = new MeshBuilder();
      for (let i = 0; i < 4; i++) {
        if (style === 'bar') {
          if (i === 3) continue;
          const x = (candlePositions[i].x + candlePositions[i + 1].x) * 0.5;
          const item = decoType === 'trees' ? createPineTree(11, 28) : createStar(13, 5.5, 5, 7, 1.4);
          decoMb.append(item, [x, 0, baseH - 2]);
        } else {
          const ang = (i / 4) * Math.PI * 2;
          const r = midR + (split4 ? 4.5 : 0);
          const item = decoType === 'trees' ? createPineTree(12, 30) : createStar(14, 6, 5, 7.5, 1.5);
          decoMb.append(item, [Math.cos(ang) * r, Math.sin(ang) * r, baseH - 2.5], ang);
        }
      }
      parts.push({
        id: 'kranz-deko',
        name: decoType === 'trees' ? 'Mini-Tannen Deko-Set' : '3D-Sterne Deko-Set',
        filament: decoColor,
        mesh: decoMb.finalize(),
        pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      });
    }

    /* --- Part 5: Optional 3D-Gravur-Plakette am Kranz --- */
    if (engraving) {
      const textW = Math.max(46, Math.min(130, engraving.length * 8.2 + 16));
      const plateBase = createStarFanPrism(createRoundedRectPts(textW, 20, 6), 0, 4.2, [0, 0], 0.8);
      const txt = createText3D(engraving, 9.2, 2.8);
      const yPos = style === 'bar' ? -(Math.max(52, candleOuterR * 2 + 12) * 0.5) - 12 : -(outerR + (split4 ? 4.5 : 0)) - 6;
      parts.push({
        id: 'kranz-plakette',
        name: `Gravur-Plakette „${engraving.slice(0, 14)}“`,
        filament: mainColor,
        mesh: plateBase,
        pos: [0, yPos, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      });
      parts.push({
        id: 'kranz-gravur-text',
        name: '3D-Schriftzug (Erhaben)',
        filament: accentColor,
        mesh: txt,
        pos: [0, yPos, 4.0], rot: [0, 0, 0], scale: [1, 1, 1],
      });
    }

    return parts;
  }

  /* 5B. Sculptural Spiral Vase Generator (True Watertight Double-Walled Vessel) */
  function buildVaseScene(cfg) {
    const height = cfg.height || 175;
    const baseR = cfg.radius || 48;
    const wall = Math.max(2.0, cfg.wall || 3.2);
    const flutes = cfg.flutes ?? 18;
    const twistDeg = cfg.twist ?? 135;
    const shape = cfg.shape || 'tulip'; // tulip | amphora | hourglass | chalice | column
    const goldRim = cfg.goldRim !== false;
    const mainColor = cfg.mainColor || 'pearl';
    const accentColor = cfg.accentColor || 'gold';

    const profileScale = (t) => {
      if (shape === 'amphora') return 0.72 + Math.sin(t * Math.PI) * 0.42 - Math.pow(t, 3) * 0.16;
      if (shape === 'hourglass') return 0.96 - Math.sin(t * Math.PI) * 0.34 + t * 0.08;
      if (shape === 'chalice') return 0.56 + Math.pow(t, 1.35) * 0.62;
      if (shape === 'column') return 0.88 + Math.sin(t * Math.PI * 2) * 0.06;
      // tulip
      return 0.78 + Math.sin(t * Math.PI * 0.92) * 0.32 + Math.sin(t * Math.PI * 2.2) * 0.04;
    };

    const zSegs = 44;
    const uSegs = 72;
    const twistRad = (twistDeg * Math.PI) / 180;
    const floorZ = 3.6;

    const evalOuter = (iu, iz) => {
      const t = iz / zSegs;
      const z = t * height;
      const u = (iu / uSegs) * Math.PI * 2;
      const rBase = baseR * profileScale(t);
      const fluteAmp = flutes > 0 ? Math.sin(u * flutes + t * twistRad) * 2.6 * Math.sin(Math.min(1, t * 4) * Math.PI * 0.5) : 0;
      const r = Math.max(10, rBase + fluteAmp);
      return [r * Math.cos(u), r * Math.sin(u), z];
    };

    const evalInner = (iu, iz) => {
      const t = iz / zSegs;
      const z = floorZ + t * (height - floorZ);
      const u = (iu / uSegs) * Math.PI * 2;
      const r = Math.max(6, baseR * profileScale(t) - wall);
      return [r * Math.cos(u), r * Math.sin(u), z];
    };

    const mb = new MeshBuilder();
    const cBot = [0, 0, 0], cFloor = [0, 0, floorZ];

    for (let iz = 0; iz < zSegs; iz++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const iu1 = (iu + 1) % uSegs;
        // Outer shell
        mb.addQuad(evalOuter(iu, iz), evalOuter(iu1, iz), evalOuter(iu1, iz + 1), evalOuter(iu, iz + 1));
        // Inner cavity (inward winding)
        mb.addQuad(evalInner(iu, iz + 1), evalInner(iu1, iz + 1), evalInner(iu1, iz), evalInner(iu, iz));
      }
    }
    for (let iu = 0; iu < uSegs; iu++) {
      const iu1 = (iu + 1) % uSegs;
      mb.addTri(cBot, evalOuter(iu1, 0), evalOuter(iu, 0));
      mb.addTri(cFloor, evalInner(iu, 0), evalInner(iu1, 0));
      mb.addQuad(evalOuter(iu, zSegs), evalOuter(iu1, zSegs), evalInner(iu1, zSegs), evalInner(iu, zSegs));
    }

    const parts = [{
      id: 'vase-body',
      name: 'Skulpturale Spiral-Vase',
      filament: mainColor,
      mesh: mb.finalize(true, true),
      pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
    }];

    if (goldRim) {
      const topR = baseR * profileScale(1);
      const rim = createHollowCylinder(topR + 2.2, Math.max(6, topR - wall - 0.3), 7.5, 64, height - 3.5, 0);
      parts.push({
        id: 'vase-rim',
        name: 'Gold-Akzentrand (Oben)',
        filament: accentColor,
        mesh: rim,
        pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      });
    }
    return parts;
  }

  /* 5C. Personalized 3D Plaque / Keychain / Nameplate Generator */
  function buildPlaqueScene(cfg) {
    const width = cfg.width || 130;
    const depth = cfg.depth || 48;
    const thick = cfg.thick || 4.8;
    const shape = cfg.shape || 'rounded'; // rounded | oval | hex | heart
    const line1 = cfg.line1 || 'JENNY 3D';
    const line2 = cfg.line2 || 'ATELIER 2026';
    const keyring = !!cfg.keyring;
    const withBorder = cfg.withBorder !== false;
    const mainColor = cfg.mainColor || 'carbon';
    const accentColor = cfg.accentColor || 'gold';
    const decoColor = cfg.decoColor || 'magenta';

    let baseMesh;
    if (shape === 'oval') {
      const pts = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        pts.push([Math.cos(a) * width * 0.5, Math.sin(a) * depth * 0.5]);
      }
      baseMesh = createStarFanPrism(pts, 0, thick, [0, 0], 0.9);
    } else if (shape === 'hex') {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pts.push([Math.cos(a) * width * 0.5, Math.sin(a) * depth * 0.58]);
      }
      baseMesh = createStarFanPrism(pts, 0, thick, [0, 0], 1.0);
    } else if (shape === 'heart') {
      baseMesh = createHeart(Math.max(width * 0.65, depth * 1.45), thick);
    } else {
      baseMesh = createStarFanPrism(createRoundedRectPts(width, depth, Math.min(12, depth * 0.28)), 0, thick, [0, 0], 0.9);
    }

    const mbBase = new MeshBuilder();
    mbBase.append(baseMesh);
    if (keyring) {
      const eyelet = createHollowCylinder(9.5, 4.5, thick, 28, 0, 0);
      mbBase.append(eyelet, [-(width * 0.5) - 4, 0, 0]);
    }

    const parts = [{
      id: 'plaque-base',
      name: keyring ? 'Schlüsselanhänger Basis' : '3D-Plakette Basis',
      filament: mainColor,
      mesh: mbBase.finalize(),
      pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
    }];

    if (withBorder && shape === 'rounded') {
      const bMb = new MeshBuilder();
      const rimH = 2.0, bw = 3.0;
      bMb.append(createBox(width - 8, bw, rimH, thick), [0, depth / 2 - 5, 0]);
      bMb.append(createBox(width - 8, bw, rimH, thick), [0, -(depth / 2 - 5), 0]);
      bMb.append(createBox(bw, depth - 8, rimH, thick), [width / 2 - 5, 0, 0]);
      bMb.append(createBox(bw, depth - 8, rimH, thick), [-(width / 2 - 5), 0, 0]);
      parts.push({
        id: 'plaque-frame',
        name: 'Erhabener Rahmen',
        filament: decoColor,
        mesh: bMb.finalize(),
        pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      });
    }

    const textMb = new MeshBuilder();
    const s1 = Math.max(7, Math.min(16, (width - 24) / Math.max(4, line1.length * 0.95)));
    if (line1.trim()) {
      textMb.append(createText3D(line1, s1, 3.0), [0, line2.trim() ? depth * 0.14 : 0, thick - 0.2]);
    }
    if (line2.trim()) {
      const s2 = Math.max(5.5, Math.min(10.5, (width - 28) / Math.max(5, line2.length * 0.95)));
      textMb.append(createText3D(line2, s2, 2.4), [0, -depth * 0.19, thick - 0.2]);
    }
    parts.push({
      id: 'plaque-text',
      name: `3D-Schrift „${line1.slice(0, 14)}“`,
      filament: accentColor,
      mesh: textMb.finalize(),
      pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
    });
    return parts;
  }

  /* 5D. LED Lamp & Real Photo-Lithophane Cylinder Generator */
  function buildLampScene(cfg, lithoGrid = null) {
    const height = cfg.height || 135;
    const radius = cfg.radius || 46;
    const pattern = cfg.pattern || 'pleat'; // pleat | diamond | lithophane
    const pleats = cfg.pleats || 24;
    const mainColor = cfg.mainColor || 'pure';
    const accentColor = cfg.accentColor || 'gold';

    const uSegs = pattern === 'lithophane' ? 84 : 72;
    const zSegs = pattern === 'lithophane' ? 48 : 32;
    const baseH = 7;

    const sampleLitho = (uNorm, vNorm) => {
      if (lithoGrid && lithoGrid.data) {
        const gx = Math.min(lithoGrid.w - 1, Math.floor(uNorm * lithoGrid.w));
        const gy = Math.min(lithoGrid.h - 1, Math.floor((1 - vNorm) * lithoGrid.h));
        return lithoGrid.data[gy * lithoGrid.w + gx]; // 0 (dark) .. 1 (bright)
      }
      // Built-in artistic winter forest & starry sky lithophane demo pattern!
      const star1 = Math.hypot(uNorm - 0.25, vNorm - 0.78) < 0.06 ? 1 : 0;
      const star2 = Math.hypot(uNorm - 0.72, vNorm - 0.80) < 0.05 ? 1 : 0;
      const moon = Math.hypot(uNorm - 0.5, vNorm - 0.74) < 0.11 ? 0.95 : 0;
      const hills = vNorm < (0.28 + Math.sin(uNorm * Math.PI * 6) * 0.10 + Math.cos(uNorm * Math.PI * 14) * 0.05) ? 0.12 : 0.68;
      return Math.min(1, Math.max(hills, star1, star2, moon));
    };

    const evalPt = (iu, iz, isInner) => {
      const uNorm = iu / uSegs;
      const vNorm = iz / zSegs;
      const u = uNorm * Math.PI * 2;
      const z = baseH + vNorm * (height - baseH);
      const taper = 1 - vNorm * 0.08;
      let rOuter = radius * taper;
      let wall = 2.0;

      if (pattern === 'pleat') {
        rOuter += Math.sin(u * pleats) * 2.8;
      } else if (pattern === 'diamond') {
        const d = Math.abs(Math.sin(u * pleats * 0.5 + vNorm * 8)) + Math.abs(Math.sin(u * pleats * 0.5 - vNorm * 8));
        rOuter += (d - 1) * 2.6;
      } else if (pattern === 'lithophane') {
        const lum = sampleLitho(uNorm, vNorm);
        // Bright pixel = thin wall (0.9 mm); Dark pixel = thick wall (3.2 mm)
        wall = 3.2 - lum * 2.3;
        rOuter = radius * taper + (wall - 1.8);
      }

      const r = isInner ? Math.max(12, radius * taper - 2.2) : rOuter;
      return [r * Math.cos(u), r * Math.sin(u), z];
    };

    const mb = new MeshBuilder();
    for (let iz = 0; iz < zSegs; iz++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const iu1 = (iu + 1) % uSegs;
        mb.addQuad(evalPt(iu, iz, false), evalPt(iu1, iz, false), evalPt(iu1, iz + 1, false), evalPt(iu, iz + 1, false));
        mb.addQuad(evalPt(iu, iz + 1, true), evalPt(iu1, iz + 1, true), evalPt(iu1, iz, true), evalPt(iu, iz, true));
      }
    }
    for (let iu = 0; iu < uSegs; iu++) {
      const iu1 = (iu + 1) % uSegs;
      mb.addQuad(evalPt(iu, zSegs, false), evalPt(iu1, zSegs, false), evalPt(iu1, zSegs, true), evalPt(iu, zSegs, true));
      mb.addQuad(evalPt(iu, 0, true), evalPt(iu1, 0, true), evalPt(iu1, 0, false), evalPt(iu, 0, false));
    }

    // Bottom LED tea-light base socket (Ø 40 mm opening)
    const baseSocket = createHollowCylinder(radius + 2.5, 20.0, baseH + 1.5, 56, 0, 2.2);

    return [
      {
        id: 'lamp-shade',
        name: pattern === 'lithophane' ? '3D-Lithophan Leuchtschirm' : 'LED-Facetten Schirm',
        filament: mainColor,
        mesh: mb.finalize(true, pattern !== 'diamond'),
        pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      },
      {
        id: 'lamp-base',
        name: 'LED-Teelicht Sockel (Ø40 mm)',
        filament: accentColor,
        mesh: baseSocket,
        pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      },
    ];
  }

  /* 5E. Sculptural Star / Snowflake / Möbius Ornament Generator */
  function buildSculptureScene(cfg) {
    const size = cfg.size || 110;
    const style = cfg.style || 'star'; // star | moebius | snowflake
    const arms = cfg.arms || 6;
    const thick = cfg.thick || 16;
    const withLoop = cfg.withLoop !== false;
    const mainColor = cfg.mainColor || 'gold';
    const accentColor = cfg.accentColor || 'magenta';

    const parts = [];
    if (style === 'moebius') {
      const mb = new MeshBuilder();
      const majorR = size * 0.42;
      const w = thick * 1.15;
      const t = Math.max(4.5, thick * 0.42);
      const uSegs = 80;
      const ringPts = (u) => {
        const halfTwist = u * 1.5; // 3 half-twists → sculptural tri-ribbon!
        const cu = Math.cos(u), su = Math.sin(u);
        const ct = Math.cos(halfTwist), st = Math.sin(halfTwist);
        const corners = [[-w, -t], [w, -t], [w, t], [-w, t]];
        return corners.map(([lx, ly]) => {
          const rx = lx * ct - ly * st;
          const rz = lx * st + ly * ct;
          const r = majorR + rx;
          return [r * cu, r * su, majorR * 0.42 + rz];
        });
      };
      for (let i = 0; i < uSegs; i++) {
        const p0 = ringPts((i / uSegs) * Math.PI * 2);
        const p1 = ringPts(((i + 1) / uSegs) * Math.PI * 2);
        for (let k = 0; k < 4; k++) {
          const k1 = (k + 1) % 4;
          mb.addQuad(p0[k], p1[k], p1[k1], p0[k1]);
        }
      }
      // Flat plinth base for 100% printable bed contact
      const plinth = createCylinder(majorR * 0.62, majorR * 0.56, 8, 40, 0);
      parts.push({ id: 'sculp-main', name: 'Möbius-Skulptur', filament: mainColor, mesh: mb.finalize(), pos: [0, 0, 6], rot: [0, 0, 0], scale: [1, 1, 1] });
      parts.push({ id: 'sculp-base', name: 'Atelier-Sockel', filament: accentColor, mesh: plinth, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1] });
      return parts;
    }

    const mb = new MeshBuilder();
    if (style === 'snowflake') {
      const r = size * 0.5;
      for (let i = 0; i < arms; i++) {
        const a = (i / arms) * Math.PI * 2;
        const bar = createBox(r, 6.5, thick * 0.65, 0);
        mb.append(bar, [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0], a);
        const tip = createBox(r * 0.36, 4.5, thick * 0.55, 0);
        mb.append(tip, [Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, 0], a + 0.72);
        mb.append(tip, [Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, 0], a - 0.72);
      }
      mb.append(createCylinder(r * 0.22, r * 0.16, thick * 0.85, arms, 0));
    } else {
      mb.append(createStar(size * 0.5, size * 0.22, arms, thick, thick * 0.32));
    }

    if (withLoop) {
      mb.append(createHollowCylinder(8, 4.2, Math.min(8, thick * 0.6), 24, 0, 0), [0, size * 0.5 + 3.5, 0]);
    }
    parts.push({ id: 'sculp-main', name: style === 'snowflake' ? 'Kristall-Schneeflocke' : '3D-Facettenstern', filament: mainColor, mesh: mb.finalize(), pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1] });
    // Center inlay star
    parts.push({ id: 'sculp-inlay', name: 'Akzent-Kern', filament: accentColor, mesh: createStar(size * 0.21, size * 0.10, arms, thick + 2.4, 1.0), pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1] });
    return parts;
  }

  /* ========================================================================
     6. Real 2D Image / SVG → 3D Printable Heightfield / Relief / Silhouette
     ======================================================================== */
  function createMeshFromLuminance(grid, w, h, opts = {}) {
    const sizeMm = opts.sizeMm || 70;
    const baseH = opts.mode === 'silhouette' ? 0 : (opts.baseH ?? 2.2);
    const depthH = opts.depthH ?? 3.6;
    const invert = !!opts.invert;
    const threshold = opts.threshold ?? 0.38;
    const mode = opts.mode || 'relief'; // relief | silhouette | lithophane

    const mb = new MeshBuilder();
    const dx = sizeMm / (w - 1);
    const dy = sizeMm / (h - 1);
    const ox = -sizeMm / 2;
    const oy = -sizeMm / 2;

    const zAt = (x, y) => {
      let v = grid[y * w + x]; // 0..1
      if (invert) v = 1 - v;
      if (mode === 'lithophane') return 0.9 + (1 - v) * depthH;
      if (mode === 'silhouette') return v >= threshold ? depthH : 0;
      return baseH + (v >= threshold * 0.6 ? v * depthH : 0);
    };

    if (mode === 'silhouette') {
      // Watertight solid column extrusion for thresholded pixels (clean 3D cutout!)
      const cellX = sizeMm / w, cellY = sizeMm / h;
      const active = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && zAt(x, y) > 0.1);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (!active(x, y)) continue;
          const x0 = ox + x * cellX, x1 = x0 + cellX;
          const y0 = oy + (h - 1 - y) * cellY, y1 = y0 + cellY;
          const z0 = 0, z1 = depthH;
          mb.addQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); // top
          mb.addQuad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]); // bottom
          if (!active(x - 1, y)) mb.addQuad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]);
          if (!active(x + 1, y)) mb.addQuad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
          if (!active(x, y + 1)) mb.addQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
          if (!active(x, y - 1)) mb.addQuad([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]);
        }
      }
      if (!mb.verts.length) return createBox(sizeMm * 0.5, sizeMm * 0.5, depthH);
      return mb.finalize();
    }

    // Watertight closed heightfield slab (flat Z=0 bottom + 4 skirts + sculpted top)
    const ptTop = (x, y) => [ox + x * dx, oy + (h - 1 - y) * dy, zAt(x, y)];
    const ptBot = (x, y) => [ox + x * dx, oy + (h - 1 - y) * dy, 0];

    for (let y = 0; y < h - 1; y++) {
      for (let x = 0; x < w - 1; x++) {
        // Note: y increases downwards in image → (h-1-y) decreases in world Y
        const t00 = ptTop(x, y + 1), t10 = ptTop(x + 1, y + 1), t11 = ptTop(x + 1, y), t01 = ptTop(x, y);
        mb.addQuad(t00, t10, t11, t01);
      }
    }
    // Single flat bottom quad (or strip matching perimeter vertices for watertightness)
    const cBot = [0, 0, 0];
    for (let x = 0; x < w - 1; x++) {
      // Bottom edge (y = h - 1)
      mb.addQuad(ptBot(x, h - 1), ptBot(x + 1, h - 1), ptTop(x + 1, h - 1), ptTop(x, h - 1));
      mb.addTri(cBot, ptBot(x + 1, h - 1), ptBot(x, h - 1));
      // Top edge (y = 0)
      mb.addQuad(ptBot(x + 1, 0), ptBot(x, 0), ptTop(x, 0), ptTop(x + 1, 0));
      mb.addTri(cBot, ptBot(x, 0), ptBot(x + 1, 0));
    }
    for (let y = 0; y < h - 1; y++) {
      // Left edge (x = 0)
      mb.addQuad(ptBot(0, y), ptBot(0, y + 1), ptTop(0, y + 1), ptTop(0, y));
      mb.addTri(cBot, ptBot(0, y + 1), ptBot(0, y));
      // Right edge (x = w - 1)
      mb.addQuad(ptBot(w - 1, y + 1), ptBot(w - 1, y), ptTop(w - 1, y), ptTop(w - 1, y + 1));
      mb.addTri(cBot, ptBot(w - 1, y), ptBot(w - 1, y + 1));
    }
    return mb.finalize();
  }

  function rasterizeImageToGrid(imgEl, resolution = 58) {
    const c = document.createElement('canvas');
    c.width = resolution;
    c.height = resolution;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, resolution, resolution);
    const aspect = (imgEl.naturalWidth || imgEl.width || 1) / (imgEl.naturalHeight || imgEl.height || 1);
    let dw = resolution * 0.88, dh = resolution * 0.88;
    if (aspect > 1) dh = dw / aspect;
    else dw = dh * aspect;
    ctx.drawImage(imgEl, (resolution - dw) / 2, (resolution - dh) / 2, dw, dh);
    const data = ctx.getImageData(0, 0, resolution, resolution).data;
    const grid = new Float32Array(resolution * resolution);
    for (let i = 0; i < grid.length; i++) {
      const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3] / 255;
      grid[i] = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * a;
    }
    return { data: grid, w: resolution, h: resolution };
  }

  function loadSvgStringToGrid(svgBody, resolution = 56) {
    return new Promise((resolve, reject) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${svgBody}</svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const res = rasterizeImageToGrid(img, resolution);
        URL.revokeObjectURL(url);
        resolve(res);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  /* ========================================================================
     7. Spec-Compliant Exporters: Binary .STL & Multi-Color ZIP .3MF (X2D)
     ======================================================================== */
  function bakeWorldPositions(obj) {
    const m = M4.compose(obj.pos, obj.rot, obj.scale);
    const src = obj.mesh.positions;
    const out = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 3) {
      const x = src[i], y = src[i + 1], z = src[i + 2];
      out[i]     = m[0] * x + m[4] * y + m[8] * z + m[12];
      out[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      out[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    }
    return out;
  }

  function exportBinarySTL(objects) {
    const active = objects.filter((o) => o.visible !== false && o.mesh && o.mesh.triCount > 0);
    let totalTris = 0;
    const baked = active.map((o) => {
      const p = bakeWorldPositions(o);
      totalTris += p.length / 9;
      return p;
    });

    const buf = new ArrayBuffer(84 + totalTris * 50);
    const dv = new DataView(buf);
    const hdr = 'Jenny 3D Druckparadies - J3D Studio Binary STL (mm, Z-up, Bambu Lab X2D)';
    for (let i = 0; i < 80; i++) dv.setUint8(i, i < hdr.length ? hdr.charCodeAt(i) : 32);
    dv.setUint32(80, totalTris, true);

    let off = 84;
    for (const p of baked) {
      for (let i = 0; i < p.length; i += 9) {
        const ax = p[i], ay = p[i + 1], az = p[i + 2];
        const bx = p[i + 3], by = p[i + 4], bz = p[i + 5];
        const cx = p[i + 6], cy = p[i + 7], cz = p[i + 8];
        const ux = bx - ax, uy = by - ay, uz = bz - az;
        const vx = cx - ax, vy = cy - ay, vz = cz - az;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        dv.setFloat32(off, nx, true); dv.setFloat32(off + 4, ny, true); dv.setFloat32(off + 8, nz, true);
        dv.setFloat32(off + 12, ax, true); dv.setFloat32(off + 16, ay, true); dv.setFloat32(off + 20, az, true);
        dv.setFloat32(off + 24, bx, true); dv.setFloat32(off + 28, by, true); dv.setFloat32(off + 32, bz, true);
        dv.setFloat32(off + 36, cx, true); dv.setFloat32(off + 40, cy, true); dv.setFloat32(off + 44, cz, true);
        dv.setUint16(off + 48, 0, true);
        off += 50;
      }
    }
    return new Uint8Array(buf);
  }

  /* Minimal spec-compliant uncompressed ZIP builder (CRC32 + Store method 0) for .3MF */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZipStore(files) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const f of files) {
      const nameBytes = enc.encode(f.name);
      const dataBytes = typeof f.content === 'string' ? enc.encode(f.content) : f.content;
      const crc = crc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const ldv = new DataView(lh.buffer);
      ldv.setUint32(0, 0x04034b50, true);
      ldv.setUint16(4, 20, true);
      ldv.setUint16(8, 0, true); // STORE
      ldv.setUint32(14, crc, true);
      ldv.setUint32(18, dataBytes.length, true);
      ldv.setUint32(22, dataBytes.length, true);
      ldv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);
      localParts.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, dataBytes.length, true);
      cdv.setUint32(24, dataBytes.length, true);
      cdv.setUint16(28, nameBytes.length, true);
      cdv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new Uint8Array(22);
    const edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(8, files.length, true);
    edv.setUint16(10, files.length, true);
    edv.setUint32(12, centralSize, true);
    edv.setUint32(16, offset, true);

    const totalLen = offset + centralSize + 22;
    const out = new Uint8Array(totalLen);
    let p = 0;
    for (const part of localParts) { out.set(part, p); p += part.length; }
    for (const part of centralParts) { out.set(part, p); p += part.length; }
    out.set(eocd, p);
    return out;
  }

  function exportMultiColor3MF(objects, title = 'J3D-Studio-Entwurf') {
    const active = objects.filter((o) => o.visible !== false && o.mesh && o.mesh.triCount > 0);
    const filKeys = Object.keys(FILAMENTS);
    const matIdxMap = {};
    let matsXml = '    <basematerials id="1">\n';
    filKeys.forEach((k, idx) => {
      matIdxMap[k] = idx;
      const f = FILAMENTS[k];
      matsXml += `      <base name="${f.name}" displaycolor="${f.hex}FF"/>\n`;
    });
    matsXml += '    </basematerials>\n';

    let objsXml = '';
    let buildXml = '';

    active.forEach((obj, idx) => {
      const objId = idx + 2;
      const p = bakeWorldPositions(obj);
      const pIdx = matIdxMap[obj.filament] ?? 0;
      const vMap = new Map();
      const verts = [];
      const tris = [];

      const getV = (x, y, z) => {
        const rx = Math.round(x * 1000) / 1000;
        const ry = Math.round(y * 1000) / 1000;
        const rz = Math.round(z * 1000) / 1000;
        const key = `${rx},${ry},${rz}`;
        let vi = vMap.get(key);
        if (vi === undefined) {
          vi = verts.length;
          vMap.set(key, vi);
          verts.push(`<vertex x="${rx}" y="${ry}" z="${rz}"/>`);
        }
        return vi;
      };

      for (let i = 0; i < p.length; i += 9) {
        const i0 = getV(p[i], p[i + 1], p[i + 2]);
        const i1 = getV(p[i + 3], p[i + 4], p[i + 5]);
        const i2 = getV(p[i + 6], p[i + 7], p[i + 8]);
        if (i0 !== i1 && i1 !== i2 && i0 !== i2) {
          tris.push(`<triangle v1="${i0}" v2="${i1}" v3="${i2}" pid="1" p1="${pIdx}"/>`);
        }
      }

      const safeName = String(obj.name || `Teil_${objId}`).replace(/[<>&"]/g, '');
      objsXml += `    <object id="${objId}" name="${safeName}" type="model" pid="1" pindex="${pIdx}">\n`;
      objsXml += `      <mesh>\n        <vertices>\n          ${verts.join('\n          ')}\n        </vertices>\n`;
      objsXml += `        <triangles>\n          ${tris.join('\n          ')}\n        </triangles>\n      </mesh>\n    </object>\n`;
      buildXml += `    <item objectid="${objId}"/>\n`;
    });

    const contentTypes = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>
</Types>`;

    const rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>
</Relationships>`;

    const modelXml = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="de-DE" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
  <metadata name="Title">${title.replace(/[<>&"]/g, '')}</metadata>
  <metadata name="Designer">Jenny's 3D Druckparadies — J3D Studio</metadata>
  <metadata name="Application">J3D Studio (Bambu Lab X2D Ready)</metadata>
  <resources>
${matsXml}${objsXml}  </resources>
  <build>
${buildXml}  </build>
</model>`;

    return buildZipStore([
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rels },
      { name: '3D/3dmodel.model', content: modelXml },
    ]);
  }

  /* ========================================================================
     8. Hardware-Accelerated WebGL2 Studio PBR Viewport (Bambu Lab X2D Bed)
     ======================================================================== */
  class J3DViewport {
    constructor(canvas, onSelect) {
      this.canvas = canvas;
      this.onSelect = onSelect;
      this.gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true, alpha: true })
        || canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true, alpha: true });

      this.cam = { yaw: 0.76, pitch: 0.58, dist: 455, target: [0, -6, 16] };
      this.opts = {
        turntable: false,
        wireframe: false,
        overhang: false,
        showCage: true,
        sliceZ: 999,
        layerHeight: 0.12,
        lightPreset: 0, // 0=Atelier, 1=Gallery, 2=Warm Gold, 3=Neon Rim
        shadows: true,
      };
      this.toolMode = 'move'; // 'move' | 'orbit' | 'rotate' | 'scale'
      this.snapMm = 5;
      this.onTransformStart = null;
      this.onTransformLive = null;
      this.onTransformEnd = null;
      this.onRenderHud = null;
      this.objects = [];
      this.selectedId = null;
      this.selectedIds = new Set();
      this.gpuCache = new WeakMap();

      if (this.gl) {
        this._initShaders();
        this._initBuildPlate();
      }
      this._bindPointer();
      this._startLoop();
    }

    _compile(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('J3D Shader error:', gl.getShaderInfoLog(sh));
      }
      return sh;
    }

    _link(vsSrc, fsSrc) {
      const gl = this.gl;
      const p = gl.createProgram();
      gl.attachShader(p, this._compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(p, this._compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(p);
      return p;
    }

    _initShaders() {
      const vsMesh = `
        attribute vec3 aPos;
        attribute vec3 aNorm;
        uniform mat4 uMVP;
        uniform mat4 uModel;
        varying vec3 vWorldPos;
        varying vec3 vWorldNorm;
        void main() {
          vec4 wp = uModel * vec4(aPos, 1.0);
          vWorldPos = wp.xyz;
          vWorldNorm = normalize(mat3(uModel) * aNorm);
          gl_Position = uMVP * vec4(aPos, 1.0);
        }
      `;

      const fsMesh = `
        precision highp float;
        varying vec3 vWorldPos;
        varying vec3 vWorldNorm;
        uniform vec3 uColor;
        uniform vec3 uCamPos;
        uniform float uMetal;
        uniform float uRough;
        uniform float uSelected;
        uniform float uOverhang;
        uniform float uSliceZ;
        uniform float uLayerH;
        uniform float uWire;
        uniform float uLightPreset;
        uniform float uShadowPass;
        void main() {
          if (uShadowPass > 0.5) {
            gl_FragColor = vec4(0.01, 0.015, 0.03, 0.34);
            return;
          }
          if (vWorldPos.z > uSliceZ) discard;

          vec3 N = normalize(vWorldNorm);
          if (!gl_FrontFacing) N = -N;
          vec3 V = normalize(uCamPos - vWorldPos);

          vec3 L1 = normalize(vec3(0.52, -0.64, 0.90));
          vec3 L2 = normalize(vec3(-0.78, 0.42, 0.58));
          vec3 L3 = normalize(vec3(0.18, 0.88, 0.28));

          float d1 = max(dot(N, L1), 0.0);
          float d2 = max(dot(N, L2), 0.0);
          float d3 = max(dot(N, L3), 0.0);

          vec3 H1 = normalize(L1 + V);
          vec3 H2 = normalize(L2 + V);
          float shininess = mix(108.0, 14.0, uRough);
          float s1 = pow(max(dot(N, H1), 0.0), shininess);
          float s2 = pow(max(dot(N, H2), 0.0), shininess * 0.55);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

          float layerWave = sin(vWorldPos.z * (6.28318 / max(0.35, uLayerH * 3.8))) * 0.022;

          // 4 selectable 2026 Studio Lighting Moods
          vec3 keyCol = vec3(0.98, 0.94, 0.88);
          vec3 fillCol = vec3(0.36, 0.42, 0.54);
          vec3 rimCol = mix(vec3(0.92, 0.83, 0.64), vec3(0.92, 0.24, 0.56), 0.34);
          vec3 ambLow = vec3(0.14, 0.16, 0.22);
          vec3 ambHigh = vec3(0.36, 0.38, 0.46);

          if (uLightPreset > 0.5 && uLightPreset < 1.5) {
            // Gallery Bright Studio
            keyCol = vec3(1.12, 1.10, 1.08);
            fillCol = vec3(0.58, 0.62, 0.68);
            ambLow = vec3(0.28, 0.30, 0.34);
            ambHigh = vec3(0.55, 0.57, 0.62);
          } else if (uLightPreset >= 1.5 && uLightPreset < 2.5) {
            // Warm Champagne Gold
            keyCol = vec3(1.10, 0.94, 0.72);
            fillCol = vec3(0.42, 0.34, 0.28);
            rimCol = vec3(1.0, 0.82, 0.46);
          } else if (uLightPreset >= 2.5) {
            // Dramatic Neon Rim
            keyCol = vec3(0.86, 0.90, 1.04);
            fillCol = vec3(0.44, 0.16, 0.38);
            rimCol = vec3(0.98, 0.22, 0.62);
            ambLow = vec3(0.08, 0.09, 0.14);
          }

          vec3 hemi = mix(ambLow, ambHigh, N.z * 0.5 + 0.5);
          vec3 baseCol = uColor * (1.0 + layerWave);
          vec3 diffuse = baseCol * (hemi + d1 * keyCol + d2 * fillCol + d3 * vec3(0.24, 0.15, 0.22));
          vec3 specTint = mix(vec3(1.0, 0.98, 0.95), baseCol * 1.4, uMetal);
          vec3 spec = specTint * (s1 * (0.46 + uMetal * 0.68) + s2 * 0.25);
          vec3 rim = rimCol * fresnel * (0.30 + uMetal * 0.36);

          vec3 col = diffuse + spec + rim;

          if (uSelected > 0.5) {
            col += vec3(0.96, 0.82, 0.46) * (0.10 + fresnel * 0.46);
          }

          if (uOverhang > 0.5 && vWorldPos.z > 0.7 && N.z < -0.52) {
            float sev = clamp((-N.z - 0.52) / 0.36, 0.0, 1.0);
            col = mix(col, vec3(1.0, 0.24, 0.34), 0.55 + sev * 0.42);
          }

          if (uSliceZ < 400.0 && (uSliceZ - vWorldPos.z) < 1.3) {
            col = mix(col, vec3(0.96, 0.28, 0.62), 0.85);
          }

          if (uWire > 0.5) {
            col = vec3(0.90, 0.78, 0.50);
          }

          col = col / (col + vec3(0.84)) * 1.48;
          gl_FragColor = vec4(col, 1.0);
        }
      `;

      const vsLine = `
        attribute vec3 aPos;
        attribute vec4 aCol;
        uniform mat4 uMVP;
        varying vec4 vCol;
        void main() {
          vCol = aCol;
          gl_Position = uMVP * vec4(aPos, 1.0);
        }
      `;
      const fsLine = `
        precision mediump float;
        varying vec4 vCol;
        void main() { gl_FragColor = vCol; }
      `;

      this.progMesh = this._link(vsMesh, fsMesh);
      this.progLine = this._link(vsLine, fsLine);
    }

    _initBuildPlate() {
      const gl = this.gl;
      const half = 128; // 256 × 256 mm Bambu Lab X2D build plate!
      const pos = [], col = [];
      const pushLine = (a, b, c) => {
        pos.push(...a, ...b);
        col.push(...c, ...c);
      };

      // 10 mm minor grid & 50 mm major grid
      for (let v = -120; v <= 120; v += 10) {
        const major = v === 0 || Math.abs(v) % 50 === 0;
        const c = v === 0 ? [0.85, 0.72, 0.46, 0.42] : major ? [0.76, 0.82, 0.92, 0.24] : [0.65, 0.72, 0.84, 0.10];
        pushLine([v, -half, 0.05], [v, half, 0.05], c);
        pushLine([-half, v, 0.05], [half, v, 0.05], c);
      }
      // Outer 256 × 256 mm build plate border (Brushed Gold/Silver)
      const borderCol = [0.88, 0.74, 0.46, 0.65];
      pushLine([-half, -half, 0.1], [half, -half, 0.1], borderCol);
      pushLine([half, -half, 0.1], [half, half, 0.1], borderCol);
      pushLine([half, half, 0.1], [-half, half, 0.1], borderCol);
      pushLine([-half, half, 0.1], [-half, -half, 0.1], borderCol);

      // Origin RGB axes (X=red, Y=green, Z=blue) at front-left (-128, -128)
      pushLine([-half, -half, 0.2], [-half + 32, -half, 0.2], [0.96, 0.34, 0.46, 0.95]);
      pushLine([-half, -half, 0.2], [-half, -half + 32, 0.2], [0.34, 0.88, 0.62, 0.95]);
      pushLine([-half, -half, 0.2], [-half, -half, 32.2], [0.42, 0.72, 0.98, 0.95]);

      this.gridCount = pos.length / 3;
      this.gridPosBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.gridPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
      this.gridColBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.gridColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(col), gl.STATIC_DRAW);

      // Build plate solid PEI dark matte surface quad
      const plateVerts = new Float32Array([
        -half, -half, -0.3,  half, -half, -0.3,  half, half, -0.3,
        -half, -half, -0.3,  half, half, -0.3,  -half, half, -0.3,
      ]);
      const plateNorms = new Float32Array([0,0,1, 0,0,1, 0,0,1, 0,0,1, 0,0,1, 0,0,1]);
      this.platePosBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.platePosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, plateVerts, gl.STATIC_DRAW);
      this.plateNormBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.plateNormBuf);
      gl.bufferData(gl.ARRAY_BUFFER, plateNorms, gl.STATIC_DRAW);

      // 256³ mm Bounding Cage
      this.cagePosBuf = gl.createBuffer();
      this.cageColBuf = gl.createBuffer();
      this._buildCage(false);

      // Dynamic selection box buffer
      this.selPosBuf = gl.createBuffer();
      this.selColBuf = gl.createBuffer();
    }

    _buildCage(isOver) {
      const gl = this.gl;
      const h = 128, top = 256;
      const c = isOver ? [1.0, 0.28, 0.42, 0.55] : [0.76, 0.82, 0.92, 0.14];
      const pos = [], col = [];
      const add = (a, b) => { pos.push(...a, ...b); col.push(...c, ...c); };
      add([-h, -h, 0], [-h, -h, top]); add([h, -h, 0], [h, -h, top]);
      add([h, h, 0], [h, h, top]);     add([-h, h, 0], [-h, h, top]);
      add([-h, -h, top], [h, -h, top]); add([h, -h, top], [h, h, top]);
      add([h, h, top], [-h, h, top]);   add([-h, h, top], [-h, -h, top]);
      this.cageCount = pos.length / 3;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.cagePosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.cageColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(col), gl.STATIC_DRAW);
    }

    setObjects(objs, selectedId, exceedsBed = false, selectedIds = null) {
      this.objects = objs;
      this.selectedId = selectedId;
      this.selectedIds = selectedIds instanceof Set ? selectedIds : (selectedId ? new Set([selectedId]) : new Set());
      if (this.gl) this._buildCage(exceedsBed);
    }

    setCameraPreset(name) {
      if (name === 'iso')   { this.cam.yaw = 0.76; this.cam.pitch = 0.58; this.cam.dist = 455; this.cam.target = [0, -6, 16]; }
      if (name === 'front') { this.cam.yaw = -Math.PI / 2; this.cam.pitch = 0.12; this.cam.dist = 330; this.cam.target = [0, 0, 32]; }
      if (name === 'top')   { this.cam.yaw = -Math.PI / 2; this.cam.pitch = 1.48; this.cam.dist = 370; this.cam.target = [0, 0, 10]; }
      if (name === 'side')  { this.cam.yaw = 0; this.cam.pitch = 0.16; this.cam.dist = 330; this.cam.target = [0, 0, 32]; }
    }

    captureSnapshot() {
      this.renderFrame();
      try { return this.canvas.toDataURL('image/png'); } catch { return ''; }
    }

    _getGpuMesh(mesh) {
      let rec = this.gpuCache.get(mesh);
      if (!rec) {
        const gl = this.gl;
        const posBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);
        const normBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);
        rec = { posBuf, normBuf, count: mesh.positions.length / 3 };
        this.gpuCache.set(mesh, rec);
      }
      return rec;
    }

    _rayFromClient(clientX, clientY) {
      const r = this.canvas.getBoundingClientRect();
      const nx = ((clientX - r.left) / r.width) * 2 - 1;
      const ny = 1 - ((clientY - r.top) / r.height) * 2;
      const { eye, vp } = this._getCameraMatrices();
      const invVP = M4.invert(vp);
      const unproj = (z) => {
        const x = invVP[0] * nx + invVP[4] * ny + invVP[8] * z + invVP[12];
        const y = invVP[1] * nx + invVP[5] * ny + invVP[9] * z + invVP[13];
        const zz = invVP[2] * nx + invVP[6] * ny + invVP[10] * z + invVP[14];
        const w = invVP[3] * nx + invVP[7] * ny + invVP[11] * z + invVP[15] || 1;
        return [x / w, y / w, zz / w];
      };
      const farPt = unproj(1);
      let dx = farPt[0] - eye[0], dy = farPt[1] - eye[1], dz = farPt[2] - eye[2];
      const dl = Math.hypot(dx, dy, dz) || 1;
      return { eye, dir: [dx / dl, dy / dl, dz / dl] };
    }

    _intersectPlaneZ(clientX, clientY, planeZ) {
      const { eye, dir } = this._rayFromClient(clientX, clientY);
      if (Math.abs(dir[2]) < 1e-5) return null;
      const t = (planeZ - eye[2]) / dir[2];
      if (t < 0) return null;
      return [eye[0] + dir[0] * t, eye[1] + dir[1] * t, planeZ];
    }

    _pickObjectId(clientX, clientY) {
      const { eye, dir } = this._rayFromClient(clientX, clientY);
      const [dx, dy, dz] = dir;
      let bestId = null, bestT = Infinity;
      for (const obj of this.objects) {
        if (obj.visible === false || !obj.mesh) continue;
        const b = getObjectWorldBounds(obj);
        let tmin = -Infinity, tmax = Infinity;
        const ray = [[eye[0], dx, b.min[0], b.max[0]], [eye[1], dy, b.min[1], b.max[1]], [eye[2], dz, b.min[2], b.max[2]]];
        for (const [o, d, b0, b1] of ray) {
          if (Math.abs(d) < 1e-6) { if (o < b0 || o > b1) { tmin = Infinity; break; } }
          else {
            let t1 = (b0 - o) / d, t2 = (b1 - o) / d;
            if (t1 > t2) [t1, t2] = [t2, t1];
            tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
          }
        }
        if (tmax >= Math.max(0, tmin) && tmin < bestT) {
          bestT = tmin;
          bestId = obj.id;
        }
      }
      return bestId;
    }

    _bindPointer() {
      let mode = null, lastX = 0, lastY = 0, downX = 0, downY = 0;
      let dragObj = null, dragStartPos = null, dragStartRot = null, dragStartScale = null;
      let dragStartHit = null, dragPlaneZ = 0, transformed = false;
      const el = this.canvas;
      el.addEventListener('contextmenu', (e) => e.preventDefault());

      el.addEventListener('pointerdown', (e) => {
        el.setPointerCapture(e.pointerId);
        lastX = downX = e.clientX;
        lastY = downY = e.clientY;
        transformed = false;
        dragObj = null;

        if (e.button === 2 || e.button === 1) {
          mode = e.shiftKey ? 'pan' : 'orbit';
          return;
        }

        const hitId = this._pickObjectId(e.clientX, e.clientY);
        if (this.toolMode === 'orbit') {
          mode = e.shiftKey ? 'pan' : 'orbit';
          return;
        }

        const targetId = hitId || ((this.toolMode === 'rotate' || this.toolMode === 'scale') ? this.selectedId : null);
        const obj = targetId ? this.objects.find((o) => o.id === targetId) : null;

        if (obj) {
          if (obj.id !== this.selectedId && !e.shiftKey && this.onSelect) this.onSelect(obj.id, false);
          dragObj = obj;
          dragStartPos = [...obj.pos];
          dragStartRot = [...obj.rot];
          dragStartScale = [...obj.scale];
          const b = getObjectWorldBounds(obj);
          dragPlaneZ = (b.min[2] + b.max[2]) * 0.5;
          dragStartHit = this._intersectPlaneZ(e.clientX, e.clientY, dragPlaneZ);
          mode = this.toolMode;
        } else {
          mode = e.shiftKey ? 'pan' : 'orbit';
        }
      });

      el.addEventListener('pointermove', (e) => {
        if (!mode) return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        const totalDx = e.clientX - downX, totalDy = e.clientY - downY;
        lastX = e.clientX; lastY = e.clientY;

        if (mode === 'orbit') {
          this.cam.yaw -= dx * 0.0085;
          this.cam.pitch = Math.max(-0.2, Math.min(1.52, this.cam.pitch + dy * 0.0075));
          return;
        }
        if (mode === 'pan') {
          const panScale = this.cam.dist * 0.0014;
          const cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
          this.cam.target[0] += (-sy * dx) * panScale;
          this.cam.target[1] += (cy * dx) * panScale;
          this.cam.target[2] = Math.max(0, Math.min(200, this.cam.target[2] + dy * panScale));
          return;
        }

        if (!dragObj) return;
        if (!transformed && Math.hypot(totalDx, totalDy) > 3) {
          transformed = true;
          if (this.onTransformStart) this.onTransformStart(dragObj);
        }
        if (!transformed) return;

        const snap = (!e.altKey && this.snapMm > 0) ? this.snapMm : 0;
        const snapVal = (v, step) => step > 0 ? Math.round(v / step) * step : Math.round(v * 10) / 10;

        if (mode === 'move') {
          if (e.shiftKey) {
            const dz = -totalDy * (this.cam.dist * 0.0016);
            dragObj.pos[2] = Math.max(0, snapVal(dragStartPos[2] + dz, snap ? Math.min(snap, 2) : 0));
          } else {
            const hit = this._intersectPlaneZ(e.clientX, e.clientY, dragPlaneZ);
            if (hit && dragStartHit) {
              const mx = dragStartPos[0] + (hit[0] - dragStartHit[0]);
              const my = dragStartPos[1] + (hit[1] - dragStartHit[1]);
              dragObj.pos[0] = Math.max(-145, Math.min(145, snapVal(mx, snap)));
              dragObj.pos[1] = Math.max(-145, Math.min(145, snapVal(my, snap)));
            }
          }
          if (this.onTransformLive) this.onTransformLive(dragObj);
        } else if (mode === 'rotate') {
          const deg = dragStartRot[2] + totalDx * 0.65;
          dragObj.rot[2] = snap ? Math.round(deg / 15) * 15 : Math.round(deg);
          if (this.onTransformLive) this.onTransformLive(dragObj);
        } else if (mode === 'scale') {
          const factor = Math.max(0.2, Math.min(3.5, 1 + (totalDx - totalDy) * 0.005));
          dragObj.scale[0] = Number((dragStartScale[0] * factor).toFixed(2));
          dragObj.scale[1] = Number((dragStartScale[1] * factor).toFixed(2));
          dragObj.scale[2] = Number((dragStartScale[2] * factor).toFixed(2));
          if (this.onTransformLive) this.onTransformLive(dragObj);
        }
      });

      el.addEventListener('pointerup', (e) => {
        const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
        const wasTransformed = transformed;
        const finishedObj = dragObj;
        mode = null;
        dragObj = null;
        transformed = false;
        if (wasTransformed && finishedObj && this.onTransformEnd) {
          this.onTransformEnd(finishedObj);
        } else if (moved < 5 && e.button === 0 && this.onSelect) {
          const hitId = this._pickObjectId(e.clientX, e.clientY);
          this.onSelect(hitId, e.shiftKey);
        }
      });

      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.cam.dist = Math.max(95, Math.min(720, this.cam.dist * (1 + Math.sign(e.deltaY) * 0.09)));
      }, { passive: false });
      el.addEventListener('dblclick', () => this.setCameraPreset('iso'));
    }

    _getCameraMatrices() {
      const w = this.canvas.width || 800, h = this.canvas.height || 600;
      const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
      const eye = [
        this.cam.target[0] + this.cam.dist * cp * Math.cos(this.cam.yaw),
        this.cam.target[1] + this.cam.dist * cp * Math.sin(this.cam.yaw),
        this.cam.target[2] + this.cam.dist * sp,
      ];
      const view = M4.lookAt(eye, this.cam.target, [0, 0, 1]);
      const proj = M4.perspective((38 * Math.PI) / 180, w / h, 1, 2500);
      return { eye, view, proj, vp: M4.multiply(proj, view) };
    }

    _drawLines(vp, posBuf, colBuf, count) {
      const gl = this.gl;
      gl.useProgram(this.progLine);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progLine, 'uMVP'), false, vp);
      const pLoc = gl.getAttribLocation(this.progLine, 'aPos');
      const cLoc = gl.getAttribLocation(this.progLine, 'aCol');
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(pLoc);
      gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
      gl.enableVertexAttribArray(cLoc);
      gl.vertexAttribPointer(cLoc, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, count);
    }

    renderFrame() {
      const gl = this.gl;
      if (!gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(2, Math.floor(this.canvas.clientWidth * dpr));
      const ch = Math.max(2, Math.floor(this.canvas.clientHeight * dpr));
      if (this.canvas.width !== cw || this.canvas.height !== ch) {
        this.canvas.width = cw;
        this.canvas.height = ch;
      }

      if (this.opts.turntable) this.cam.yaw += 0.0045;

      gl.viewport(0, 0, cw, ch);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const { eye, vp } = this._getCameraMatrices();

      // 1. Matte dark PEI build plate surface
      gl.useProgram(this.progMesh);
      const pLoc = gl.getAttribLocation(this.progMesh, 'aPos');
      const nLoc = gl.getAttribLocation(this.progMesh, 'aNorm');
      const setU = (name, fn, val) => { const loc = gl.getUniformLocation(this.progMesh, name); if (loc) gl[fn](loc, val); };

      gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uMVP'), false, vp);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uModel'), false, M4.identity());
      gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uCamPos'), eye);
      gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uColor'), this.opts.lightPreset === 1 ? [0.11, 0.12, 0.16] : [0.055, 0.065, 0.095]);
      setU('uMetal', 'uniform1f', 0.15);
      setU('uRough', 'uniform1f', 0.72);
      setU('uSelected', 'uniform1f', 0);
      setU('uOverhang', 'uniform1f', 0);
      setU('uSliceZ', 'uniform1f', 999);
      setU('uLayerH', 'uniform1f', 2.0);
      setU('uWire', 'uniform1f', 0);
      setU('uLightPreset', 'uniform1f', this.opts.lightPreset || 0);
      setU('uShadowPass', 'uniform1f', 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.platePosBuf);
      gl.enableVertexAttribArray(pLoc);
      gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.plateNormBuf);
      gl.enableVertexAttribArray(nLoc);
      gl.vertexAttribPointer(nLoc, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // 2. Build plate millimeter grid & optional 256³ cage
      this._drawLines(vp, this.gridPosBuf, this.gridColBuf, this.gridCount);
      if (this.opts.showCage) this._drawLines(vp, this.cagePosBuf, this.cageColBuf, this.cageCount);

      // 2b. Soft Projected Ground Contact Shadows on PEI Bed
      if (this.opts.shadows) {
        gl.useProgram(this.progMesh);
        gl.depthMask(false);
        setU('uShadowPass', 'uniform1f', 1);
        const shadowProj = new Float32Array([
          1, 0, 0, 0,
          0, 1, 0, 0,
          -0.26, 0.30, 0.002, 0,
          0, 0, 0.12, 1,
        ]);
        const shadowVP = M4.multiply(vp, shadowProj);
        for (const obj of this.objects) {
          if (obj.visible === false || !obj.mesh || !obj.mesh.triCount) continue;
          const model = M4.compose(obj.pos, obj.rot, obj.scale);
          const gpu = this._getGpuMesh(obj.mesh);
          gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uMVP'), false, M4.multiply(shadowVP, model));
          gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uModel'), false, model);
          gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf);
          gl.enableVertexAttribArray(pLoc);
          gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normBuf);
          gl.enableVertexAttribArray(nLoc);
          gl.vertexAttribPointer(nLoc, 3, gl.FLOAT, false, 0, 0);
          gl.drawArrays(gl.TRIANGLES, 0, gpu.count);
        }
        gl.depthMask(true);
        setU('uShadowPass', 'uniform1f', 0);
      }

      // 3. Render every visible 3D scene object
      gl.useProgram(this.progMesh);
      gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uCamPos'), eye);
      setU('uOverhang', 'uniform1f', this.opts.overhang ? 1 : 0);
      setU('uSliceZ', 'uniform1f', this.opts.sliceZ);
      setU('uLayerH', 'uniform1f', this.opts.layerHeight);
      setU('uLightPreset', 'uniform1f', this.opts.lightPreset || 0);

      let selBounds = null;
      const selSet = this.selectedIds && this.selectedIds.size ? this.selectedIds : (this.selectedId ? new Set([this.selectedId]) : new Set());

      for (const obj of this.objects) {
        if (obj.visible === false || !obj.mesh || !obj.mesh.triCount) continue;
        const fil = FILAMENTS[obj.filament] || FILAMENTS.pearl;
        const model = M4.compose(obj.pos, obj.rot, obj.scale);
        const mvp = M4.multiply(vp, model);
        const gpu = this._getGpuMesh(obj.mesh);
        const isSel = selSet.has(obj.id);
        if (isSel) {
          const b = getObjectWorldBounds(obj);
          if (!selBounds) selBounds = { min: [...b.min], max: [...b.max] };
          else {
            for (let k = 0; k < 3; k++) {
              selBounds.min[k] = Math.min(selBounds.min[k], b.min[k]);
              selBounds.max[k] = Math.max(selBounds.max[k], b.max[k]);
            }
          }
        }

        gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uMVP'), false, mvp);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uModel'), false, model);
        gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uColor'), fil.rgb);
        setU('uMetal', 'uniform1f', fil.metal);
        setU('uRough', 'uniform1f', fil.rough);
        setU('uSelected', 'uniform1f', isSel ? 1 : 0);
        setU('uWire', 'uniform1f', 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf);
        gl.enableVertexAttribArray(pLoc);
        gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normBuf);
        gl.enableVertexAttribArray(nLoc);
        gl.vertexAttribPointer(nLoc, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, gpu.count);

        if (this.opts.wireframe) {
          setU('uWire', 'uniform1f', 1);
          gl.drawArrays(gl.LINES, 0, gpu.count - (gpu.count % 2));
        }
      }

      // 4. Crisp Champagne-Gold wireframe selection bounding box
      if (selBounds) {
        const [x0, y0, z0] = selBounds.min;
        const [x1, y1, z1] = selBounds.max;
        const p = [], c = [], sc = [0.95, 0.82, 0.50, 0.72];
        const seg = (a, b, col = sc) => { p.push(...a, ...b); c.push(...col, ...col); };
        seg([x0,y0,z0],[x1,y0,z0]); seg([x1,y0,z0],[x1,y1,z0]); seg([x1,y1,z0],[x0,y1,z0]); seg([x0,y1,z0],[x0,y0,z0]);
        seg([x0,y0,z1],[x1,y0,z1]); seg([x1,y0,z1],[x1,y1,z1]); seg([x1,y1,z1],[x0,y1,z1]); seg([x0,y1,z1],[x0,y0,z1]);
        seg([x0,y0,z0],[x0,y0,z1]); seg([x1,y0,z0],[x1,y0,z1]); seg([x1,y1,z0],[x1,y1,z1]); seg([x0,y1,z0],[x0,y1,z1]);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.selPosBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.selColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(c), gl.DYNAMIC_DRAW);
        this._drawLines(vp, this.selPosBuf, this.selColBuf, p.length / 3);
      }

      // 5. Project 3D Interactive Handles & Live Dimension Callouts for 2026 SVG HUD Overlay
      if (this.onRenderHud) {
        const cssW = this.canvas.clientWidth || 1;
        const cssH = this.canvas.clientHeight || 1;
        const proj2D = (pt) => {
          const x = vp[0] * pt[0] + vp[4] * pt[1] + vp[8] * pt[2] + vp[12];
          const y = vp[1] * pt[0] + vp[5] * pt[1] + vp[9] * pt[2] + vp[13];
          const w = vp[3] * pt[0] + vp[7] * pt[1] + vp[11] * pt[2] + vp[15];
          if (w <= 0.1) return null;
          return { x: (x / w * 0.5 + 0.5) * cssW, y: (0.5 - y / w * 0.5) * cssH };
        };
        if (selBounds) {
          const [x0, y0, z0] = selBounds.min;
          const [x1, y1, z1] = selBounds.max;
          const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5, cz = (z0 + z1) * 0.5;
          const gLen = Math.max(26, Math.min(64, Math.max(x1 - x0, y1 - y0, z1 - z0) * 0.52 + 18));
          this.onRenderHud({
            bounds: selBounds,
            dims: { w: x1 - x0, d: y1 - y0, h: z1 - z0 },
            center: proj2D([cx, cy, cz]),
            topHandle: proj2D([cx, y0, z1]),
            topBase: proj2D([cx, y0, z0]),
            axisX: proj2D([cx + gLen, cy, cz]),
            axisY: proj2D([cx, cy + gLen, cz]),
            axisZ: proj2D([cx, cy, cz + gLen]),
            corners: [
              { id: 'c0', pt: proj2D([x0, y0, z0]) },
              { id: 'c1', pt: proj2D([x1, y0, z0]) },
              { id: 'c2', pt: proj2D([x1, y1, z0]) },
              { id: 'c3', pt: proj2D([x0, y1, z0]) },
            ],
            dimX: proj2D([cx, y0 - 8, z0]),
            dimY: proj2D([x1 + 8, cy, z0]),
            dimZ: proj2D([x1 + 6, y0 - 4, cz]),
          });
        } else {
          this.onRenderHud(null);
        }
      }
    }

    _computeRenderSig() {
      const c = this.cam, o = this.opts;
      const selStr = this.selectedIds ? Array.from(this.selectedIds).join(',') : String(this.selectedId);
      const objSig = this.objects.map((x) => `${x.id}:${x.visible}:${x.filament}:${x.pos}:${x.rot}:${x.scale}:${x.mesh?.triCount}`).join('|');
      return `${this.canvas.clientWidth}x${this.canvas.clientHeight}|${c.yaw.toFixed(4)},${c.pitch.toFixed(4)},${c.dist.toFixed(2)},${c.target}|${o.wireframe},${o.overhang},${o.showCage},${o.sliceZ},${o.layerHeight},${o.lightPreset},${o.shadows}|${this.selectedId}|${selStr}|${objSig}`;
    }

    _startLoop() {
      this._lastSig = '';
      const tick = () => {
        if (this.opts.turntable) {
          this.renderFrame();
          this._lastSig = '';
        } else {
          const sig = this._computeRenderSig();
          if (sig !== this._lastSig) {
            this._lastSig = sig;
            this.renderFrame();
          }
        }
        this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }
  }

  /* ========================================================================
     9. Unified Live-Editable Object Factory & Decomposed Editable Presets
     ======================================================================== */
  function createSnowflakeMesh(diameter = 70, arms = 6, h = 10) {
    const mb = new MeshBuilder();
    const r = diameter * 0.5;
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * Math.PI * 2;
      mb.append(createBox(r, 5.5, h * 0.72, 0), [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0], a);
      mb.append(createBox(r * 0.36, 4.0, h * 0.62, 0), [Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, 0], a + 0.72);
      mb.append(createBox(r * 0.36, 4.0, h * 0.62, 0), [Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, 0], a - 0.72);
    }
    mb.append(createCylinder(r * 0.22, r * 0.16, h, arms, 0));
    return mb.finalize();
  }

  function createWreathBaseMesh(p) {
    const res = buildAdventskranzScene({
      diameter: p.diameter ?? 220,
      ringWidth: p.ringWidth ?? 46,
      height: p.height ?? 30,
      style: p.style || 'spiral',
      ribs: p.ribs ?? 24,
      twist: p.twist ?? 1.2,
      showNumbers: false,
      showDeco: false,
      split4: false,
      engraving: '',
    });
    return res[0].mesh;
  }

  function createRoundedBoxMesh(w = 48, d = 48, h = 26, r = 8) {
    return createStarFanPrism(createRoundedRectPts(w, d, r, 7), 0, h, [0, 0], Math.min(2.0, h * 0.14));
  }

  function createPyramidMesh(size = 46, h = 48) {
    return createCylinder(size * 0.707, 0.5, h, 4, 0);
  }

  function createWedgeMesh(w = 50, d = 40, h = 30) {
    const mb = new MeshBuilder();
    const x = w / 2, y = d / 2;
    const b0 = [-x, -y, 0], b1 = [x, -y, 0], b2 = [x, y, 0], b3 = [-x, y, 0];
    const t0 = [-x, y, h], t1 = [x, y, h];
    mb.addQuad(b0, b3, b2, b1); // bottom
    mb.addQuad(b3, t0, t1, b2); // vertical back
    mb.addQuad(b0, b1, t1, t0); // ramp slope
    mb.addTri(b0, t0, b3);      // left triangle
    mb.addTri(b1, b2, t1);      // right triangle
    return mb.finalize();
  }

  function createHemisphereMesh(radius = 28) {
    const mb = new MeshBuilder();
    const uSegs = 32, vSegs = 14;
    const pt = (u, v) => [radius * Math.sin(v) * Math.cos(u), radius * Math.sin(v) * Math.sin(u), radius * Math.cos(v)];
    const cBot = [0, 0, 0];
    for (let j = 0; j < vSegs; j++) {
      const v0 = (j / vSegs) * (Math.PI * 0.5);
      const v1 = ((j + 1) / vSegs) * (Math.PI * 0.5);
      for (let i = 0; i < uSegs; i++) {
        const u0 = (i / uSegs) * Math.PI * 2;
        const u1 = ((i + 1) / uSegs) * Math.PI * 2;
        if (j === 0) mb.addTri(pt(u0, v0), pt(u0, v1), pt(u1, v1));
        else mb.addQuad(pt(u0, v0), pt(u0, v1), pt(u1, v1), pt(u1, v0));
        if (j === vSegs - 1) mb.addTri(cBot, pt(u1, v1), pt(u0, v1));
      }
    }
    return mb.finalize(true, true);
  }

  function createDiamondMesh(size = 44, h = 48) {
    const mb = new MeshBuilder();
    const r = size * 0.5;
    mb.append(createCylinder(r * 0.55, r, h * 0.58, 8, 0));
    mb.append(createCylinder(r, r * 0.42, h * 0.42, 8, h * 0.58));
    return mb.finalize();
  }

  function createCurvedText3D(rawText, sizeMm = 14, depthMm = 3.4, arcRadius = 0) {
    const flat = createText3D(rawText, sizeMm, depthMm);
    if (!arcRadius || Math.abs(arcRadius) < 18) return flat;
    // Wrap flat X coordinate cleanly along circular arc of radius arcRadius!
    const src = flat.positions;
    const mb = new MeshBuilder();
    const warp = (x, y, z) => {
      const ang = x / arcRadius;
      const r = arcRadius + y;
      return [Math.sin(ang) * r, Math.cos(ang) * r - arcRadius, z];
    };
    for (let i = 0; i < src.length; i += 9) {
      mb.addTri(
        warp(src[i], src[i + 1], src[i + 2]),
        warp(src[i + 3], src[i + 4], src[i + 5]),
        warp(src[i + 6], src[i + 7], src[i + 8])
      );
    }
    return mb.finalize();
  }

  function createMeshByKind(kind, params = {}, extraGrid = null) {
    const p = params || {};
    switch (kind) {
      case 'box': {
        const w = p.w ?? 42, d = p.d ?? 42, h = p.h ?? 26;
        return p.hollow ? createHollowBox(w, d, h, p.wall ?? 3.2, p.floorH ?? 3.0) : createBox(w, d, h);
      }
      case 'roundedbox':
        return createRoundedBoxMesh(p.w ?? 48, p.d ?? 48, p.h ?? 26, p.radius ?? 9);
      case 'pyramid':
        return createPyramidMesh(p.diameter ?? 46, p.h ?? 48);
      case 'wedge':
        return createWedgeMesh(p.w ?? 52, p.d ?? 40, p.h ?? 30);
      case 'dome':
        return createHemisphereMesh((p.diameter ?? 52) * 0.5);
      case 'diamond':
        return createDiamondMesh(p.diameter ?? 44, p.h ?? 46);
      case 'tube': {
        const rOut = (p.diameter ?? 48) * 0.5;
        return createHollowCylinder(rOut, Math.max(2, rOut - (p.wall ?? 4.5)), p.h ?? 44, 40, 0, 0);
      }
      case 'cylinder': {
        const rBot = (p.diameter ?? 44) * 0.5;
        const rTop = (p.topDiameter ?? p.diameter ?? 44) * 0.5;
        const h = p.h ?? 36;
        const segs = p.segs ?? 40;
        if (p.hollow) {
          const wall = p.wall ?? 3.2;
          return createHollowCylinder(rBot, Math.max(2, rBot - wall), h, segs, 0, p.floorH ?? 3.0);
        }
        return createCylinder(rBot, rTop, h, segs, 0);
      }
      case 'ring': {
        const majorR = (p.diameter ?? 64) * 0.5;
        const minorR = Math.max(2, (p.tube ?? 14) * 0.5);
        return createTorus(majorR, minorR, 48, 22);
      }
      case 'sphere':
        return createSphere((p.diameter ?? 40) * 0.5, 30, 20);
      case 'cone':
        return createCylinder((p.diameter ?? 42) * 0.5, 0.6, p.h ?? 46, 36, 0);
      case 'hex': {
        const r = (p.diameter ?? 48) * 0.5;
        const h = p.h ?? 22;
        return p.hollow ? createHollowCylinder(r, Math.max(2, r - (p.wall ?? 3.2)), h, p.sides ?? 6, 0, 3.0) : createCylinder(r, r, h, p.sides ?? 6, 0);
      }
      case 'star': {
        const outerR = (p.diameter ?? 32) * 0.5;
        return createStar(outerR, outerR * 0.44, p.points ?? 5, p.h ?? 9, Math.min(2.2, (p.h ?? 9) * 0.22));
      }
      case 'heart':
        return createHeart(p.size ?? 40, p.h ?? 10);
      case 'tree':
        return createPineTree((p.diameter ?? 30) * 0.5, p.h ?? 42);
      case 'snowflake':
        return createSnowflakeMesh(p.diameter ?? 74, p.arms ?? 6, p.h ?? 10);
      case 'eyelet':
        return createHollowCylinder((p.diameter ?? 18) * 0.5, (p.diameter ?? 18) * 0.24, p.h ?? 5, 28, 0, 0);
      case 'cup': {
        const innerR = (p.innerD ?? 39.8) * 0.5;
        const outerR = innerR + (p.wall ?? 4.2);
        const h = p.h ?? 16;
        const floorH = Math.max(3.5, Math.min(h - 4, p.floorH ?? 5.5));
        const mb = new MeshBuilder();
        mb.append(createHollowCylinder(outerR, innerR, h, 40, 0, floorH));
        mb.append(createHollowCylinder(outerR + 1.6, innerR + 0.2, 2.6, 40, h - 2.0, 0));
        return mb.finalize(true, true);
      }
      case 'wreath':
        return createWreathBaseMesh(p);
      case 'vase': {
        const parts = buildVaseScene({
          shape: p.shape || 'tulip',
          height: p.h ?? 175,
          radius: p.radius ?? 48,
          wall: p.wall ?? 3.2,
          flutes: p.flutes ?? 18,
          twist: p.twist ?? 135,
          goldRim: false,
        });
        return parts[0].mesh;
      }
      case 'plaque': {
        const w = p.w ?? 128, d = p.d ?? 44, thick = p.thick ?? 4.6;
        let base;
        if (p.shape === 'oval') {
          const pts = [];
          for (let i = 0; i < 48; i++) {
            const a = (i / 48) * Math.PI * 2;
            pts.push([Math.cos(a) * w * 0.5, Math.sin(a) * d * 0.5]);
          }
          base = createStarFanPrism(pts, 0, thick, [0, 0], 0.8);
        } else if (p.shape === 'hex') {
          const pts = [];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            pts.push([Math.cos(a) * w * 0.5, Math.sin(a) * d * 0.56]);
          }
          base = createStarFanPrism(pts, 0, thick, [0, 0], 0.8);
        } else if (p.shape === 'heart') {
          base = createHeart(Math.max(w * 0.65, d * 1.4), thick);
        } else {
          base = createStarFanPrism(createRoundedRectPts(w, d, Math.min(11, d * 0.28)), 0, thick, [0, 0], 0.8);
        }
        const mb = new MeshBuilder();
        mb.append(base);
        if (p.keyring) mb.append(createHollowCylinder(9.5, 4.5, thick, 28, 0, 0), [-(w * 0.5) - 4, 0, 0]);
        return mb.finalize();
      }
      case 'lamp': {
        const parts = buildLampScene({
          pattern: p.pattern || 'pleat',
          height: p.h ?? 135,
          radius: p.radius ?? 46,
          pleats: p.pleats ?? 24,
        }, extraGrid);
        return parts[0].mesh;
      }
      case 'moebius': {
        const parts = buildSculptureScene({ style: 'moebius', size: p.size ?? 110, thick: p.thick ?? 16 });
        return parts[0].mesh;
      }
      case 'text':
        return createCurvedText3D(p.text || 'JENNY 3D', p.size ?? 14, p.depth ?? 3.6, p.arcRadius || 0);
      case 'heightmap': {
        if (extraGrid && extraGrid.data) {
          return createMeshFromLuminance(extraGrid.data, extraGrid.w, extraGrid.h, p);
        }
        return createStar((p.sizeMm ?? 60) * 0.5, (p.sizeMm ?? 60) * 0.22, 5, p.depthH ?? 5, 1.0);
      }
      default:
        return createBox(36, 36, 24);
    }
  }

  /* Builds presets as INDIVIDUAL selectable, movable, live-editable 3D objects! */
  function buildEditablePreset(presetKey, opts = {}, lithoGrid = null) {
    let seq = 1;
    const mk = (name, kind, params, filament, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], extraGrid = null) => ({
      id: `${presetKey}-${seq++}-${Date.now().toString(36).slice(-3)}`,
      name,
      kind,
      params: { ...params },
      filament,
      visible: true,
      pos: [...pos],
      rot: [...rot],
      scale: [...scale],
      extraGrid,
      mesh: createMeshByKind(kind, params, extraGrid),
    });

    if (presetKey === 'adventskranz') {
      const outerD = opts.diameter ?? 220;
      const outerR = outerD * 0.5;
      const ringW = opts.ringWidth ?? 46;
      const midR = outerR - ringW * 0.5;
      const h = opts.height ?? 30;
      const style = opts.style || 'spiral';
      const split4 = !!opts.split4;
      const objs = [];

      if (split4) {
        const segParts = buildAdventskranzScene({
          diameter: outerD, ringWidth: ringW, height: h, style, ribs: 24,
          showNumbers: false, showDeco: false, split4: true, engraving: '',
        }).slice(0, 4);
        segParts.forEach((sp, i) => {
          objs.push({
            id: `kranz-seg-${i + 1}-${Date.now().toString(36).slice(-3)}`,
            name: sp.name,
            kind: 'mesh-static',
            params: {},
            filament: 'pearl',
            visible: true,
            pos: [...sp.pos], rot: [0, 0, 0], scale: [1, 1, 1],
            mesh: sp.mesh,
          });
        });
      } else {
        objs.push(mk('Adventskranz-Ring', 'wreath', { diameter: outerD, ringWidth: ringW, height: h, style, ribs: 24, twist: 1.2 }, 'pearl', [0, 0, 0]));
      }

      // 4 individual movable/editable LED candle holders!
      const explode = split4 ? 4.5 : 0;
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const r = midR + explode;
        objs.push(mk(`Kerzenhalter #${i + 1}`, 'cup', { innerD: 39.8, wall: 4.2, h: 16, floorH: 5.5 }, 'gold', [
          Number((Math.cos(ang) * r).toFixed(1)),
          Number((Math.sin(ang) * r).toFixed(1)),
          h - 1.2,
        ]));
      }
      // 4 individual movable 3D Stars!
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const r = midR + explode;
        objs.push(mk(`3D-Stern #${i + 1}`, 'star', { diameter: 28, points: 5, h: 7.5 }, 'magenta', [
          Number((Math.cos(ang) * r).toFixed(1)),
          Number((Math.sin(ang) * r).toFixed(1)),
          h - 2.2,
        ], [0, 0, Math.round((ang * 180) / Math.PI)]));
      }
      // 4 individual editable 3D Numbers 1-4!
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const nr = outerR + explode + 12;
        objs.push(mk(`Adventszahl ${i + 1}`, 'text', { text: String(i + 1), size: 15, depth: 8 }, 'gold', [
          Number((Math.cos(ang) * nr).toFixed(1)),
          Number((Math.sin(ang) * nr).toFixed(1)),
          0,
        ], [0, 0, Math.round(((ang - Math.PI / 2) * 180) / Math.PI)]));
      }
      // Front editable 3D Engraving Plaque & Text!
      objs.push(mk('Gravur-Plakette', 'plaque', { shape: 'rounded', w: 96, d: 22, thick: 4.2, keyring: false }, 'carbon', [0, -(outerR + 18), 0]));
      objs.push(mk('3D-Schriftzug', 'text', { text: 'ADVENT 2026', size: 9.5, depth: 3.0 }, 'gold', [0, -(outerR + 18), 4.0]));
      return objs;
    }

    if (presetKey === 'vase') {
      const h = 175, radius = 48, wall = 3.2;
      return [
        mk('Skulpturale Spiral-Vase', 'vase', { shape: 'tulip', h, radius, wall, flutes: 18, twist: 135 }, 'pearl', [0, 0, 0]),
        mk('Gold-Akzentrand', 'cup', { innerD: (radius * 0.87 - wall) * 2, wall: wall + 2.4, h: 8, floorH: 0.1 }, 'gold', [0, 0, h - 4]),
      ];
    }

    if (presetKey === 'plakette') {
      return [
        mk('Plakette Basis', 'plaque', { shape: 'rounded', w: 136, d: 50, thick: 4.8, keyring: false }, 'carbon', [0, 0, 0]),
        mk('Haupttext', 'text', { text: 'JENNY 3D', size: 14, depth: 3.2 }, 'gold', [0, 7, 4.6]),
        mk('Untertitel', 'text', { text: 'ATELIER 2026', size: 8.5, depth: 2.6 }, 'magenta', [0, -10, 4.6]),
      ];
    }

    if (presetKey === 'leuchte') {
      return [
        mk('LED-Leuchtschirm', 'lamp', { pattern: opts.pattern || 'pleat', h: 135, radius: 46, pleats: 24 }, 'pure', [0, 0, 0], [0, 0, 0], [1, 1, 1], lithoGrid),
        mk('LED-Teelicht Sockel', 'cup', { innerD: 40, wall: 8.5, h: 8.5, floorH: 2.4 }, 'gold', [0, 0, 0]),
      ];
    }

    if (presetKey === 'skulptur') {
      return [
        mk('Möbius-Skulptur', 'moebius', { size: 112, thick: 16 }, 'gold', [0, 0, 8]),
        mk('Atelier-Sockel', 'cylinder', { diameter: 66, topDiameter: 60, h: 10, segs: 44, hollow: false }, 'carbon', [0, 0, 0]),
      ];
    }

    // 'frei' — clean starter build plate with 1 plinth so user can immediately drag & add!
    return [
      mk('Atelier-Sockel', 'cylinder', { diameter: 90, topDiameter: 86, h: 12, segs: 48, hollow: false }, 'pearl', [0, 0, 0]),
    ];
  }

  /* ---------- Bounds & Telemetry Helpers ---------- */
  function getObjectWorldBounds(obj) {
    const m = M4.compose(obj.pos, obj.rot, obj.scale);
    const b = obj.mesh.bounds;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let ix = 0; ix < 2; ix++) {
      for (let iy = 0; iy < 2; iy++) {
        for (let iz = 0; iz < 2; iz++) {
          const pt = M4.transformPoint(m, [
            ix ? b.max[0] : b.min[0],
            iy ? b.max[1] : b.min[1],
            iz ? b.max[2] : b.min[2],
          ]);
          for (let k = 0; k < 3; k++) {
            if (pt[k] < min[k]) min[k] = pt[k];
            if (pt[k] > max[k]) max[k] = pt[k];
          }
        }
      }
    }
    return { min, max };
  }

  function computeSceneStats(objects, layerHeight = 0.12) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    let totalVolCm3 = 0, totalTris = 0;
    const colors = new Set();

    for (const o of objects) {
      if (o.visible === false || !o.mesh || !o.mesh.triCount) continue;
      const b = getObjectWorldBounds(o);
      if (b.min[0] < minX) minX = b.min[0]; if (b.max[0] > maxX) maxX = b.max[0];
      if (b.min[1] < minY) minY = b.min[1]; if (b.max[1] > maxY) maxY = b.max[1];
      if (b.min[2] < minZ) minZ = b.min[2]; if (b.max[2] > maxZ) maxZ = b.max[2];
      const scaleVol = Math.abs(o.scale[0] * o.scale[1] * o.scale[2]);
      totalVolCm3 += o.mesh.volumeCm3 * scaleVol;
      totalTris += o.mesh.triCount;
      colors.add(o.filament || 'pearl');
    }

    if (!totalTris) {
      return { w: 0, d: 0, h: 0, minZ: 0, maxZ: 0, volCm3: 0, grams: 0, minutes: 0, price: 0, tris: 0, colors: [], fitsX2D: true };
    }
    const w = maxX - minX, d = maxY - minY, h = maxZ - minZ;
    const effectiveCm3 = totalVolCm3 * 0.44;
    const grams = Math.max(4, effectiveCm3 * 1.24);
    const layerFactor = 0.16 / Math.max(0.08, layerHeight);
    const colorChanges = Math.max(0, colors.size - 1);
    const minutes = Math.round((grams * 1.45 * layerFactor) + colorChanges * 14 + 12);
    const price = Math.max(24, Math.round(19 + grams * 0.24 + (minutes / 60) * 4.5 + colorChanges * 6));
    const fitsX2D = w <= 256 && d <= 256 && h <= 256;
    return {
      w, d, h,
      minZ, maxZ,
      volCm3: totalVolCm3,
      grams: Math.round(grams),
      minutes,
      price,
      tris: totalTris,
      colors: Array.from(colors),
      fitsX2D,
    };
  }

  /* ---------- Advanced Pro CAD Helpers: Merge, Auto-Arrange, Exact Millimeter Sizing ---------- */
  function mergeObjectsToMesh(objs) {
    const mb = new MeshBuilder();
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    const bakedList = [];
    for (const o of objs) {
      if (!o || !o.mesh || o.visible === false) continue;
      const p = bakeWorldPositions(o);
      bakedList.push(p);
      for (let i = 0; i < p.length; i += 3) {
        if (p[i] < minX) minX = p[i]; if (p[i] > maxX) maxX = p[i];
        if (p[i + 1] < minY) minY = p[i + 1]; if (p[i + 1] > maxY) maxY = p[i + 1];
        if (p[i + 2] < minZ) minZ = p[i + 2]; if (p[i + 2] > maxZ) maxZ = p[i + 2];
      }
    }
    if (!bakedList.length) return null;
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = minZ;
    for (const p of bakedList) {
      for (let i = 0; i < p.length; i += 9) {
        mb.addTri(
          [p[i] - cx, p[i + 1] - cy, p[i + 2] - cz],
          [p[i + 3] - cx, p[i + 4] - cy, p[i + 5] - cz],
          [p[i + 6] - cx, p[i + 7] - cy, p[i + 8] - cz]
        );
      }
    }
    return { mesh: mb.finalize(false), pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), Number(Math.max(0, cz).toFixed(1))] };
  }

  function autoArrangeOnBed(objs, gapMm = 8) {
    const visible = objs.filter((o) => o.visible !== false && o.mesh);
    if (!visible.length) return;
    const items = visible.map((o) => {
      const b = getObjectWorldBounds(o);
      return { o, w: b.max[0] - b.min[0], d: b.max[1] - b.min[1], minZ: b.min[2], cx: (b.min[0] + b.max[0]) * 0.5, cy: (b.min[1] + b.max[1]) * 0.5 };
    }).sort((a, b) => Math.max(b.w, b.d) - Math.max(a.w, a.d));

    const maxRowW = 240;
    const rows = [];
    let row = { items: [], w: 0, d: 0 };
    for (const it of items) {
      if (row.items.length && row.w + gapMm + it.w > maxRowW) {
        rows.push(row);
        row = { items: [], w: 0, d: 0 };
      }
      row.items.push(it);
      row.w += (row.items.length > 1 ? gapMm : 0) + it.w;
      row.d = Math.max(row.d, it.d);
    }
    if (row.items.length) rows.push(row);

    const totalD = rows.reduce((s, r) => s + r.d, 0) + Math.max(0, rows.length - 1) * gapMm;
    let curY = -totalD * 0.5;
    for (const r of rows) {
      let curX = -r.w * 0.5;
      for (const it of r.items) {
        const targetCx = curX + it.w * 0.5;
        const targetCy = curY + r.d * 0.5;
        it.o.pos[0] = Number((it.o.pos[0] + (targetCx - it.cx)).toFixed(1));
        it.o.pos[1] = Number((it.o.pos[1] + (targetCy - it.cy)).toFixed(1));
        it.o.pos[2] = Number((it.o.pos[2] - it.minZ).toFixed(1));
        curX += it.w + gapMm;
      }
      curY += r.d + gapMm;
    }
  }

  function getExactDimensions(obj) {
    if (!obj || !obj.mesh) return { w: 0, d: 0, h: 0 };
    const b = getObjectWorldBounds(obj);
    return {
      w: Number((b.max[0] - b.min[0]).toFixed(1)),
      d: Number((b.max[1] - b.min[1]).toFixed(1)),
      h: Number((b.max[2] - b.min[2]).toFixed(1)),
    };
  }

  function setObjectDimension(obj, axisIdx, targetMm, lockRatio = true) {
    if (!obj || !obj.mesh || targetMm < 2) return;
    const b = getObjectWorldBounds(obj);
    const cur = b.max[axisIdx] - b.min[axisIdx];
    if (cur < 0.05) return;
    const factor = targetMm / cur;
    if (lockRatio) {
      obj.scale[0] = Number((obj.scale[0] * factor).toFixed(4));
      obj.scale[1] = Number((obj.scale[1] * factor).toFixed(4));
      obj.scale[2] = Number((obj.scale[2] * factor).toFixed(4));
    } else {
      obj.scale[axisIdx] = Number((obj.scale[axisIdx] * factor).toFixed(4));
    }
  }

  /* Expose clean global API */
  window.J3DEngine = {
    FILAMENTS,
    SAFE_MOTIFS,
    M4,
    MeshBuilder,
    J3DViewport,
    createBox,
    createHollowBox,
    createCylinder,
    createHollowCylinder,
    createTorus,
    createSphere,
    createStar,
    createHeart,
    createPineTree,
    createSnowflakeMesh,
    createText3D,
    createCurvedText3D,
    createMeshByKind,
    buildEditablePreset,
    buildAdventskranzScene,
    buildVaseScene,
    buildPlaqueScene,
    buildLampScene,
    buildSculptureScene,
    createMeshFromLuminance,
    rasterizeImageToGrid,
    loadSvgStringToGrid,
    exportBinarySTL,
    exportMultiColor3MF,
    getObjectWorldBounds,
    computeSceneStats,
    mergeObjectsToMesh,
    autoArrangeOnBed,
    getExactDimensions,
    setObjectDimension,
  };
})();
