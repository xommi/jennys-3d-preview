/* ==========================================================================
   J3D Studio v4 — 2026 Cinema PBR WebGL2 & Parametric CAD Engine
   - Cook-Torrance GGX PBR + Procedural HDRI Softbox Reflections + Clearcoat
   - Infinite Studio Cyclorama Floor (Dark Obsidian & Bright Architectural Light)
   - Real BSP 3D Boolean CSG (Subtract / Union / Intersect) + Plane Cut Slicer
   - Live Non-Destructive 3D Modifiers (Twist, Taper, Bend, Wave/Ripples)
   - Interactive 2D Profile Lathe/Revolve Spline Engine
   - Real High-Res Canvas Typography -> Smooth 3D Extruded Letters (5 Font Styles)
   - 14+ Real-World Parametric 3D Product Generators + 24+ CAD Shapes
   - Real Binary/ASCII .STL & .OBJ Importer + Spec Binary .STL & Multi-Color .3MF
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- 16 Official Atelier 3D Filaments (PBR + Glass PETG + Glow) ---------- */
  const FILAMENTS = {
    pearl:      { id: 'pearl',      name: 'Pearl White Silk',  short: 'Pearl Silk',  hex: '#F3EFE6', rgb: [0.95, 0.92, 0.87], finish: 'silk',   metal: 0.16, rough: 0.20, clearcoat: 0.65, alpha: 1.0, density: 1.24, temp: 215 },
    pure:       { id: 'pure',       name: 'Pure Ceramic White',short: 'Ceramic',     hex: '#F8F9FB', rgb: [0.97, 0.98, 0.99], finish: 'matte',  metal: 0.02, rough: 0.34, clearcoat: 0.25, alpha: 1.0, density: 1.24, temp: 210 },
    marble:     { id: 'marble',     name: 'Carrara Marmor',    short: 'Marmor',      hex: '#E4E2DC', rgb: [0.89, 0.88, 0.85], finish: 'matte',  metal: 0.03, rough: 0.62, clearcoat: 0.14, alpha: 1.0, density: 1.26, temp: 215 },
    gold:       { id: 'gold',       name: 'Champagne Gold',    short: 'Champagne',   hex: '#DFC178', rgb: [0.89, 0.76, 0.44], finish: 'metal',  metal: 0.84, rough: 0.22, clearcoat: 0.45, alpha: 1.0, density: 1.25, temp: 220 },
    metgold:    { id: 'metgold',    name: 'Brushed Brass',     short: 'Messing',     hex: '#C6952B', rgb: [0.83, 0.62, 0.19], finish: 'metal',  metal: 0.92, rough: 0.18, clearcoat: 0.50, alpha: 1.0, density: 1.26, temp: 220 },
    copper:     { id: 'copper',     name: 'Silk Kupfer',       short: 'Kupfer',      hex: '#B86A43', rgb: [0.74, 0.42, 0.26], finish: 'metal',  metal: 0.88, rough: 0.21, clearcoat: 0.55, alpha: 1.0, density: 1.27, temp: 220 },
    magenta:    { id: 'magenta',    name: 'Atelier Magenta',   short: 'Magenta',     hex: '#C91872', rgb: [0.80, 0.10, 0.45], finish: 'gloss',  metal: 0.12, rough: 0.16, clearcoat: 0.85, alpha: 1.0, density: 1.24, temp: 218 },
    bordeaux:   { id: 'bordeaux',   name: 'Velvet Bordeaux',   short: 'Bordeaux',    hex: '#6E1832', rgb: [0.44, 0.09, 0.20], finish: 'silk',   metal: 0.24, rough: 0.26, clearcoat: 0.62, alpha: 1.0, density: 1.24, temp: 218 },
    pink:       { id: 'pink',       name: 'Rose Quartz Silk',  short: 'Rose Silk',   hex: '#EE6FA6', rgb: [0.93, 0.43, 0.65], finish: 'silk',   metal: 0.22, rough: 0.22, clearcoat: 0.65, alpha: 1.0, density: 1.24, temp: 218 },
    terracotta: { id: 'terracotta', name: 'Terracotta Matte',  short: 'Terracotta',  hex: '#C4684B', rgb: [0.77, 0.41, 0.29], finish: 'matte',  metal: 0.04, rough: 0.56, clearcoat: 0.08, alpha: 1.0, density: 1.24, temp: 212 },
    emerald:    { id: 'emerald',    name: 'Sage Emerald Silk', short: 'Smaragd',     hex: '#1F7A61', rgb: [0.13, 0.50, 0.39], finish: 'silk',   metal: 0.32, rough: 0.24, clearcoat: 0.55, alpha: 1.0, density: 1.25, temp: 218 },
    glow:       { id: 'glow',       name: 'Glow Mint Nacht',   short: 'Glow Mint',   hex: '#7CE8C8', rgb: [0.49, 0.92, 0.78], finish: 'gloss',  metal: 0.08, rough: 0.20, clearcoat: 0.82, alpha: 0.96, density: 1.26, temp: 222 },
    navy:       { id: 'navy',       name: 'Midnight Sapphire', short: 'Sapphire',    hex: '#223B6B', rgb: [0.15, 0.26, 0.48], finish: 'silk',   metal: 0.30, rough: 0.24, clearcoat: 0.60, alpha: 1.0, density: 1.24, temp: 215 },
    silver:     { id: 'silver',     name: 'Titanium Silver',   short: 'Titanium',    hex: '#C9D3E2', rgb: [0.80, 0.84, 0.90], finish: 'metal',  metal: 0.86, rough: 0.20, clearcoat: 0.45, alpha: 1.0, density: 1.25, temp: 218 },
    carbon:     { id: 'carbon',     name: 'Obsidian PA-CF',    short: 'Carbon',      hex: '#262A34', rgb: [0.17, 0.19, 0.24], finish: 'carbon', metal: 0.12, rough: 0.52, clearcoat: 0.14, alpha: 1.0, density: 1.18, temp: 265 },
    glass:      { id: 'glass',      name: 'Crystal Ice PETG',  short: 'Glas PETG',   hex: '#B8E0F8', rgb: [0.72, 0.88, 0.98], finish: 'glass',  metal: 0.08, rough: 0.08, clearcoat: 1.0,  alpha: 0.58, density: 1.27, temp: 245 },
  };

  /* ---------- 5 Selectable Pro 3D Printer Build Volumes ---------- */
  const PRINTER_PROFILES = {
    x2d:    { id: 'x2d',    name: 'Bambu Lab X2D / X1C', short: 'X2D',     w: 256, d: 256, h: 256, speedMul: 1.0 },
    h2d:    { id: 'h2d',    name: 'Bambu Lab H2D / XL',  short: 'H2D XL',  w: 350, d: 320, h: 325, speedMul: 0.92 },
    a1mini: { id: 'a1mini', name: 'Bambu Lab A1 Mini',   short: 'A1 Mini', w: 180, d: 180, h: 180, speedMul: 1.05 },
    mk4s:   { id: 'mk4s',   name: 'Prusa MK4S',          short: 'MK4S',    w: 250, d: 210, h: 220, speedMul: 1.12 },
    voron:  { id: 'voron',  name: 'Voron 2.4 (300³)',    short: 'Voron',   w: 300, d: 300, h: 300, speedMul: 0.95 },
  };

  /* ---------- 6 Engineering Filament Polymer Profiles ---------- */
  const MATERIAL_PROFILES = {
    PLA:  { id: 'PLA',  name: 'PLA / PLA Silk', density: 1.24, eurPerKg: 26, nozzleTemp: 215, bedTemp: 55, speedMul: 1.0 },
    PETG: { id: 'PETG', name: 'PETG Transluzent', density: 1.27, eurPerKg: 29, nozzleTemp: 245, bedTemp: 75, speedMul: 1.15 },
    ABS:  { id: 'ABS',  name: 'ABS Hitzefest', density: 1.04, eurPerKg: 28, nozzleTemp: 260, bedTemp: 95, speedMul: 1.12 },
    ASA:  { id: 'ASA',  name: 'ASA Outdoor UV', density: 1.07, eurPerKg: 36, nozzleTemp: 265, bedTemp: 100, speedMul: 1.18 },
    TPU:  { id: 'TPU',  name: 'TPU 95A Flexibel', density: 1.21, eurPerKg: 42, nozzleTemp: 230, bedTemp: 45, speedMul: 1.65 },
    PACF: { id: 'PACF', name: 'PA-CF Carbon Pro', density: 1.18, eurPerKg: 78, nozzleTemp: 285, bedTemp: 100, speedMul: 1.35 },
  };

  /* ---------- 12 Trademark-Free Atelier Vector Motifs ---------- */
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
     1. 4×4 Matrix & Vector Math (Column-Major, Z-up Millimeters)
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
    ortho(left, right, bottom, top, near, far) {
      const lr = 1 / (left - right), bt = 1 / (bottom - top), nf = 1 / (near - far);
      const m = new Float32Array(16);
      m[0] = -2 * lr;
      m[5] = -2 * bt;
      m[10] = 2 * nf;
      m[12] = (left + right) * lr;
      m[13] = (top + bottom) * bt;
      m[14] = (far + near) * nf;
      m[15] = 1;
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
      m[0] = xx; m[1] = yx; m[2] = zx;
      m[4] = xy; m[5] = yy; m[6] = zy;
      m[8] = xz; m[9] = yz; m[10] = zz;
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
      m[0] = r00 * scale[0]; m[1] = r10 * scale[0]; m[2] = r20 * scale[0];
      m[4] = r01 * scale[1]; m[5] = r11 * scale[1]; m[6] = r21 * scale[1];
      m[8] = r02 * scale[2]; m[9] = r12 * scale[2]; m[10] = r22 * scale[2];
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
      inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
      inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
      inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
      inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
      inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
      inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
      inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
      inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
      inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
      inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
      inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
      inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
      inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
      inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
      inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
      inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
      let det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
      if (Math.abs(det) < 1e-10) return M4.identity();
      det = 1 / det;
      for (let i = 0; i < 16; i++) inv[i] *= det;
      return inv;
    },
  };

  /* ========================================================================
     2. Watertight MeshBuilder (Auto-Crease Smooth Normals + Signed Volume)
     ======================================================================== */
  class MeshBuilder {
    constructor() {
      this.verts = [];
    }
    addTri(a, b, c) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      if (cx * cx + cy * cy + cz * cz < 1e-12) return;
      this.verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    }
    addQuad(a, b, c, d) {
      this.addTri(a, b, c);
      this.addTri(a, c, d);
    }
    append(mesh, offset = [0, 0, 0], rotZ = 0, scale = [1, 1, 1]) {
      const src = mesh.positions;
      const cz = Math.cos(rotZ), sz = Math.sin(rotZ);
      const [ox, oy, oz] = offset;
      const [sx, sy, szs] = scale;
      for (let i = 0; i < src.length; i += 3) {
        const x = src[i] * sx, y = src[i + 1] * sy, z = src[i + 2] * szs;
        this.verts.push(x * cz - y * sz + ox, x * sz + y * cz + oy, z + oz);
      }
    }
    finalize(autoOrient = true, smoothNormals = false) {
      const positions = new Float32Array(this.verts);
      const n = positions.length;
      const normals = new Float32Array(n);
      let signedVol = 0;
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

      for (let i = 0; i < n; i += 9) {
        const ax = positions[i], ay = positions[i + 1], az = positions[i + 2];
        const bx = positions[i + 3], by = positions[i + 4], bz = positions[i + 5];
        const cx = positions[i + 6], cy = positions[i + 7], cz = positions[i + 8];
        signedVol += (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6;
      }
      if (autoOrient && signedVol < -1e-3) {
        for (let i = 0; i < n; i += 9) {
          for (let k = 0; k < 3; k++) {
            const tmp = positions[i + 3 + k];
            positions[i + 3 + k] = positions[i + 6 + k];
            positions[i + 6 + k] = tmp;
          }
        }
        signedVol = -signedVol;
      }

      const faceNorms = new Float32Array(n / 3);
      for (let i = 0; i < n; i += 9) {
        const ax = positions[i], ay = positions[i + 1], az = positions[i + 2];
        const bx = positions[i + 3], by = positions[i + 4], bz = positions[i + 5];
        const cx = positions[i + 6], cy = positions[i + 7], cz = positions[i + 8];
        minX = Math.min(minX, ax, bx, cx); maxX = Math.max(maxX, ax, bx, cx);
        minY = Math.min(minY, ay, by, cy); maxY = Math.max(maxY, ay, by, cy);
        minZ = Math.min(minZ, az, by < -9999 ? 0 : bz, cz);
        minZ = Math.min(minZ, az, bz, cz); maxZ = Math.max(maxZ, az, bz, cz);

        const ux = bx - ax, uy = by - ay, uz = bz - az;
        const vx = cx - ax, vy = cy - ay, vz = cz - az;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const fi = i / 3;
        faceNorms[fi] = nx; faceNorms[fi + 1] = ny; faceNorms[fi + 2] = nz;
        for (let k = 0; k < 9; k += 3) {
          normals[i + k] = nx; normals[i + k + 1] = ny; normals[i + k + 2] = nz;
        }
      }

      // Crease-angle smooth shading: smooth curved surfaces (> 42° stays sharp bevel!)
      if (smoothNormals && n > 0) {
        const buckets = new Map();
        const keyOf = (x, y, z) => `${Math.round(x * 16)},${Math.round(y * 16)},${Math.round(z * 16)}`;
        for (let i = 0; i < n; i += 3) {
          const k = keyOf(positions[i], positions[i + 1], positions[i + 2]);
          let arr = buckets.get(k);
          if (!arr) { arr = []; buckets.set(k, arr); }
          arr.push(i);
        }
        const cosThresh = 0.66; // ~48 deg crease threshold keeps flat lids crisp & curves buttery smooth!
        for (const idxs of buckets.values()) {
          if (idxs.length < 2) continue;
          for (const vi of idxs) {
            const nx0 = normals[vi], ny0 = normals[vi + 1], nz0 = normals[vi + 2];
            let sx = 0, sy = 0, sz = 0;
            for (const vj of idxs) {
              const nx1 = normals[vj], ny1 = normals[vj + 1], nz1 = normals[vj + 2];
              if (nx0 * nx1 + ny0 * ny1 + nz0 * nz1 >= cosThresh) {
                sx += nx1; sy += ny1; sz += nz1;
              }
            }
            const l = Math.hypot(sx, sy, sz) || 1;
            // store temporarily in faceNorms? No, compute per vertex via copy
            normals[vi] = sx / l; normals[vi + 1] = sy / l; normals[vi + 2] = sz / l;
          }
        }
      }

      if (!n) { minX = minY = minZ = maxX = maxY = maxZ = 0; }
      return {
        positions,
        normals,
        triCount: n / 9,
        volumeCm3: Math.abs(signedVol) / 1000,
        bounds: { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] },
      };
    }
  }

  /* ========================================================================
     3. Watertight CAD Primitives & 2D Contour Helpers
     ======================================================================== */
  function createBox(w, d, h, z0 = 0, segZ = 1) {
    const mb = new MeshBuilder();
    const x = w / 2, y = d / 2;
    const zSteps = Math.max(1, segZ);
    const p = (ix, iy, iz) => [ix ? x : -x, iy ? y : -y, z0 + (iz / zSteps) * h];
    mb.addQuad(p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0));
    mb.addQuad(p(0, 0, zSteps), p(1, 0, zSteps), p(1, 1, zSteps), p(0, 1, zSteps));
    for (let iz = 0; iz < zSteps; iz++) {
      mb.addQuad(p(0, 0, iz), p(1, 0, iz), p(1, 0, iz + 1), p(0, 0, iz + 1));
      mb.addQuad(p(1, 0, iz), p(1, 1, iz), p(1, 1, iz + 1), p(1, 0, iz + 1));
      mb.addQuad(p(1, 1, iz), p(0, 1, iz), p(0, 1, iz + 1), p(1, 1, iz + 1));
      mb.addQuad(p(0, 1, iz), p(0, 0, iz), p(0, 0, iz + 1), p(0, 1, iz + 1));
    }
    return mb.finalize();
  }

  function createHollowBox(w, d, h, wall = 3.2, floorH = 3.0) {
    const mb = new MeshBuilder();
    const ox = w / 2, oy = d / 2;
    const ix = Math.max(1, ox - wall), iy = Math.max(1, oy - wall);
    const fz = Math.max(0.8, Math.min(h - 1, floorH));
    const O = [[-ox, -oy], [ox, -oy], [ox, oy], [-ox, oy]];
    const I = [[-ix, -iy], [ix, -iy], [ix, iy], [-ix, iy]];
    mb.addQuad([O[0][0], O[0][1], 0], [O[3][0], O[3][1], 0], [O[2][0], O[2][1], 0], [O[1][0], O[1][1], 0]);
    mb.addQuad([I[0][0], I[0][1], fz], [I[1][0], I[1][1], fz], [I[2][0], I[2][1], fz], [I[3][0], I[3][1], fz]);
    for (let k = 0; k < 4; k++) {
      const k1 = (k + 1) % 4;
      mb.addQuad([O[k][0], O[k][1], 0], [O[k1][0], O[k1][1], 0], [O[k1][0], O[k1][1], h], [O[k][0], O[k][1], h]);
      mb.addQuad([I[k1][0], I[k1][1], fz], [I[k][0], I[k][1], fz], [I[k][0], I[k][1], h], [I[k1][0], I[k1][1], h]);
      mb.addQuad([O[k][0], O[k][1], h], [O[k1][0], O[k1][1], h], [I[k1][0], I[k1][1], h], [I[k][0], I[k][1], h]);
    }
    return mb.finalize();
  }

  function createCylinder(rBot, rTop, h, segs = 40, z0 = 0, segZ = 1) {
    const mb = new MeshBuilder();
    const z1 = z0 + h;
    const c0 = [0, 0, z0], c1 = [0, 0, z1];
    const zSteps = Math.max(1, segZ);
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const ca0 = Math.cos(a0), sa0 = Math.sin(a0);
      const ca1 = Math.cos(a1), sa1 = Math.sin(a1);
      for (let iz = 0; iz < zSteps; iz++) {
        const t0 = iz / zSteps, t1 = (iz + 1) / zSteps;
        const r0 = rBot + (rTop - rBot) * t0;
        const r1 = rBot + (rTop - rBot) * t1;
        const za = z0 + t0 * h, zb = z0 + t1 * h;
        mb.addQuad([r0 * ca0, r0 * sa0, za], [r0 * ca1, r0 * sa1, za], [r1 * ca1, r1 * sa1, zb], [r1 * ca0, r1 * sa0, zb]);
      }
      mb.addTri(c0, [rBot * ca1, rBot * sa1, z0], [rBot * ca0, rBot * sa0, z0]);
      mb.addTri(c1, [rTop * ca0, rTop * sa0, z1], [rTop * ca1, rTop * sa1, z1]);
    }
    return mb.finalize(true, segs >= 16);
  }

  function createHollowCylinder(rOut, rIn, h, segs = 44, z0 = 0, floorH = 0) {
    const mb = new MeshBuilder();
    const z1 = z0 + h;
    const fz = z0 + floorH;
    const cBot = [0, 0, z0], cFloor = [0, 0, fz];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const ca0 = Math.cos(a0), sa0 = Math.sin(a0), ca1 = Math.cos(a1), sa1 = Math.sin(a1);
      const ob0 = [rOut * ca0, rOut * sa0, z0], ob1 = [rOut * ca1, rOut * sa1, z0];
      const ot0 = [rOut * ca0, rOut * sa0, z1], ot1 = [rOut * ca1, rOut * sa1, z1];
      const ib0 = [rIn * ca0, rIn * sa0, floorH > 0 ? fz : z0];
      const ib1 = [rIn * ca1, rIn * sa1, floorH > 0 ? fz : z0];
      const it0 = [rIn * ca0, rIn * sa0, z1], it1 = [rIn * ca1, rIn * sa1, z1];
      mb.addQuad(ob0, ob1, ot1, ot0);
      mb.addQuad(it0, it1, ib1, ib0);
      mb.addQuad(ot0, ot1, it1, it0);
      if (floorH > 0) {
        mb.addTri(cBot, ob1, ob0);
        mb.addTri(cFloor, ib0, ib1);
      } else {
        mb.addQuad(ib0, ib1, ob1, ob0);
      }
    }
    return mb.finalize(true, segs >= 16);
  }

  function createTorus(majorR, minorR, uSegs = 56, vSegs = 24) {
    const mb = new MeshBuilder();
    const pt = (u, v) => {
      const r = majorR + minorR * Math.cos(v);
      return [r * Math.cos(u), r * Math.sin(u), minorR + minorR * Math.sin(v)];
    };
    for (let i = 0; i < uSegs; i++) {
      const u0 = (i / uSegs) * Math.PI * 2, u1 = ((i + 1) / uSegs) * Math.PI * 2;
      for (let j = 0; j < vSegs; j++) {
        const v0 = (j / vSegs) * Math.PI * 2, v1 = ((j + 1) / vSegs) * Math.PI * 2;
        mb.addQuad(pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1));
      }
    }
    return mb.finalize(true, true);
  }

  function createSphere(radius, uSegs = 36, vSegs = 22) {
    const mb = new MeshBuilder();
    const pt = (u, v) => [radius * Math.sin(v) * Math.cos(u), radius * Math.sin(v) * Math.sin(u), radius + radius * Math.cos(v)];
    for (let j = 0; j < vSegs; j++) {
      const v0 = (j / vSegs) * Math.PI, v1 = ((j + 1) / vSegs) * Math.PI;
      for (let i = 0; i < uSegs; i++) {
        const u0 = (i / uSegs) * Math.PI * 2, u1 = ((i + 1) / uSegs) * Math.PI * 2;
        if (j === 0) mb.addTri(pt(u0, v0), pt(u0, v1), pt(u1, v1));
        else if (j === vSegs - 1) mb.addTri(pt(u0, v0), pt(u0, v1), pt(u1, v0));
        else mb.addQuad(pt(u0, v0), pt(u0, v1), pt(u1, v1), pt(u1, v0));
      }
    }
    return mb.finalize(true, true);
  }

  function createRoundedRectPts(w, d, r, cornerSegs = 6) {
    const rr = Math.min(r, w / 2 - 0.5, d / 2 - 0.5);
    const hw = w / 2 - rr, hd = d / 2 - rr;
    const corners = [[hw, -hd, -Math.PI / 2, 0], [hw, hd, 0, Math.PI / 2], [-hw, hd, Math.PI / 2, Math.PI], [-hw, -hd, Math.PI, Math.PI * 1.5]];
    const pts = [];
    for (const [cx, cy, a0, a1] of corners) {
      for (let i = 0; i <= cornerSegs; i++) {
        const a = a0 + (i / cornerSegs) * (a1 - a0);
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }

  function createStarFanPrism(pts, z0, z1, center = [0, 0], topBevel = 0) {
    const mb = new MeshBuilder();
    const n = pts.length;
    const cBot = [center[0], center[1], z0];
    const cTop = [center[0], center[1], z1 + topBevel];
    for (let i = 0; i < n; i++) {
      const p0 = pts[i], p1 = pts[(i + 1) % n];
      const b0 = [p0[0], p0[1], z0], b1 = [p1[0], p1[1], z0];
      const t0 = [p0[0], p0[1], z1], t1 = [p1[0], p1[1], z1];
      mb.addQuad(b0, b1, t1, t0);
      mb.addTri(cBot, b1, b0);
      mb.addTri(cTop, t0, t1);
    }
    return mb.finalize(true, n >= 20);
  }

  function createStar(outerR, innerR, points = 5, h = 8, bevel = 1.6) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return createStarFanPrism(pts, 0, Math.max(1.5, h - bevel), [0, 0], bevel);
  }

  function createHeart(size = 38, h = 9) {
    const pts = [];
    const segs = 48;
    const s = size / 34;
    for (let i = 0; i < segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) * s;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s;
      pts.push([x, y]);
    }
    return createStarFanPrism(pts, 0, h - 1.2, [0, 0], 1.2);
  }

  function createPineTree(baseR = 14, h = 36) {
    const mb = new MeshBuilder();
    mb.append(createCylinder(baseR * 0.24, baseR * 0.2, h * 0.22, 16, 0));
    mb.append(createCylinder(baseR, baseR * 0.16, h * 0.42, 12, h * 0.18));
    mb.append(createCylinder(baseR * 0.78, baseR * 0.12, h * 0.36, 12, h * 0.45));
    mb.append(createCylinder(baseR * 0.52, 0.4, h * 0.30, 12, h * 0.70));
    return mb.finalize();
  }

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

  function createRoundedBoxMesh(w = 48, d = 48, h = 26, r = 9) {
    return createStarFanPrism(createRoundedRectPts(w, d, r, 7), 0, Math.max(2, h - 1.5), [0, 0], Math.min(1.5, h * 0.12));
  }

  function createPyramidMesh(size = 46, h = 48) {
    return createCylinder(size * 0.707, 0.4, h, 4, 0);
  }

  function createWedgeMesh(w = 50, d = 40, h = 30) {
    const mb = new MeshBuilder();
    const x = w / 2, y = d / 2;
    const b0 = [-x, -y, 0], b1 = [x, -y, 0], b2 = [x, y, 0], b3 = [-x, y, 0];
    const t0 = [-x, y, h], t1 = [x, y, h];
    mb.addQuad(b0, b3, b2, b1);
    mb.addQuad(b3, t0, t1, b2);
    mb.addQuad(b0, b1, t1, t0);
    mb.addTri(b0, t0, b3);
    mb.addTri(b1, b2, t1);
    return mb.finalize();
  }

  function createHemisphereMesh(radius = 28) {
    const mb = new MeshBuilder();
    const uSegs = 36, vSegs = 16;
    const pt = (u, v) => [radius * Math.sin(v) * Math.cos(u), radius * Math.sin(v) * Math.sin(u), radius * Math.cos(v)];
    const cBot = [0, 0, 0];
    for (let j = 0; j < vSegs; j++) {
      const v0 = (j / vSegs) * (Math.PI * 0.5), v1 = ((j + 1) / vSegs) * (Math.PI * 0.5);
      for (let i = 0; i < uSegs; i++) {
        const u0 = (i / uSegs) * Math.PI * 2, u1 = ((i + 1) / uSegs) * Math.PI * 2;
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

  /* ========================================================================
     4. Real High-Res Browser Typography -> Crisp Watertight 3D Letters!
        Supports 5 real fonts, German Umlauts, Straight/Curved/Standing Stand
     ======================================================================== */
  const FONT_STYLES = {
    sans:    '800 58px "Plus Jakarta Sans", "Inter", system-ui, sans-serif',
    serif:   '700 62px "Cormorant Garamond", Georgia, serif',
    display: '900 58px Impact, "Arial Black", sans-serif',
    script:  'italic 700 60px Georgia, "Brush Script MT", cursive',
    mono:    '700 54px "JetBrains Mono", ui-monospace, monospace',
  };

  function createFontText3D(rawText, opts = {}) {
    const text = (String(rawText || 'JENNY 3D').trim() || 'JENNY').slice(0, 26);
    const sizeMm = Math.max(6, Math.min(48, opts.size ?? 16));
    const depthMm = Math.max(1.2, Math.min(30, opts.depth ?? 4.5));
    const fontStyle = opts.font || 'sans';
    const arcRadius = opts.arcRadius || 0;
    const standing = !!opts.standing;

    // Render crisp glyph bitmap on offscreen canvas
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    const fontStr = FONT_STYLES[fontStyle] || FONT_STYLES.sans;
    ctx.font = fontStr;
    const metrics = ctx.measureText(text);
    const pad = 12;
    const rawW = Math.ceil(metrics.width) + pad * 2;
    const rawH = 82;

    // Crisp high-res typography grid for smooth Serif & Script curves
    const gridH = 34;
    const gridW = Math.max(18, Math.min(160, Math.round((rawW / rawH) * gridH)));
    c.width = gridW;
    c.height = gridH;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, gridW, gridH);
    const scale = (gridH * 0.72) / 58;
    ctx.save();
    ctx.translate(gridW * 0.5, gridH * 0.56);
    ctx.scale(scale, scale);
    ctx.font = fontStr;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
    ctx.restore();

    const data = ctx.getImageData(0, 0, gridW, gridH).data;
    const active = new Uint8Array(gridW * gridH);
    let minX = gridW, maxX = 0, minY = gridH, maxY = 0;
    for (let y = 0; y < gridH; y++) {
      for (let x = 0; x < gridW; x++) {
        if (data[(y * gridW + x) * 4] >= 105) {
          active[y * gridW + x] = 1;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return createBox(sizeMm * 2, sizeMm, depthMm);

    const spanY = Math.max(1, maxY - minY + 1);
    const spanX = Math.max(1, maxX - minX + 1);
    const cell = sizeMm / spanY;
    const totalW = spanX * cell;
    const totalH = spanY * cell;

    // Greedy horizontal run-length merging per row -> 4x fewer triangles & cleaner faces!
    const mb = new MeshBuilder();
    const isOn = (x, y) => x >= 0 && x < gridW && y >= 0 && y < gridH && active[y * gridW + x] === 1;
    const ox = -(minX + spanX * 0.5) * cell;
    const oy = -(minY + spanY * 0.5) * cell;

    for (let y = minY; y <= maxY; y++) {
      let x = minX;
      while (x <= maxX) {
        if (!isOn(x, y)) { x++; continue; }
        let xEnd = x;
        while (xEnd + 1 <= maxX && isOn(xEnd + 1, y)) xEnd++;
        const px0 = ox + x * cell;
        const px1 = ox + (xEnd + 1) * cell;
        const py0 = -(oy + (y + 1) * cell);
        const py1 = -(oy + y * cell);

        // Top & bottom merged strip
        mb.addQuad([px0, py0, depthMm], [px1, py0, depthMm], [px1, py1, depthMm], [px0, py1, depthMm]);
        mb.addQuad([px0, py0, 0], [px0, py1, 0], [px1, py1, 0], [px1, py0, 0]);
        // Left & right end caps of run
        mb.addQuad([px0, py1, 0], [px0, py0, 0], [px0, py0, depthMm], [px0, py1, depthMm]);
        mb.addQuad([px1, py0, 0], [px1, py1, 0], [px1, py1, depthMm], [px1, py0, depthMm]);

        // Exposed horizontal walls (top / bottom of run per cell where neighbor is empty)
        for (let cx = x; cx <= xEnd; cx++) {
          const cx0 = ox + cx * cell, cx1 = cx0 + cell;
          if (!isOn(cx, y + 1)) mb.addQuad([cx0, py0, 0], [cx1, py0, 0], [cx1, py0, depthMm], [cx0, py0, depthMm]);
          if (!isOn(cx, y - 1)) mb.addQuad([cx1, py1, 0], [cx0, py1, 0], [cx0, py1, depthMm], [cx1, py1, depthMm]);
        }
        x = xEnd + 1;
      }
    }

    let mesh = mb.finalize(true, false);

    // Optional Circular Arc Wrap (e.g., around wreaths/vases)
    if (arcRadius && Math.abs(arcRadius) >= 20) {
      const src = mesh.positions;
      const wmb = new MeshBuilder();
      const warp = (x, y, z) => {
        const ang = x / arcRadius;
        const r = arcRadius + y;
        return [Math.sin(ang) * r, Math.cos(ang) * r - arcRadius, z];
      };
      for (let i = 0; i < src.length; i += 9) {
        wmb.addTri(warp(src[i], src[i + 1], src[i + 2]), warp(src[i + 3], src[i + 4], src[i + 5]), warp(src[i + 6], src[i + 7], src[i + 8]));
      }
      mesh = wmb.finalize(true, false);
    }

    // Optional Upright Tabletop Name Sign Mode (stands vertically on Z=0!)
    if (standing) {
      const src = mesh.positions;
      const smb = new MeshBuilder();
      const minYLocal = mesh.bounds.min[1];
      const halfD = depthMm * 0.5;
      const rotUp = (x, y, z) => [x, z - halfD, y - minYLocal + 4.0];
      for (let i = 0; i < src.length; i += 9) {
        smb.addTri(rotUp(src[i], src[i + 1], src[i + 2]), rotUp(src[i + 3], src[i + 4], src[i + 5]), rotUp(src[i + 6], src[i + 7], src[i + 8]));
      }
      // Sleek chamfered tabletop stand base fused underneath
      const baseW = Math.max(totalW + 18, 48);
      const baseD = Math.max(depthMm + 16, 22);
      smb.append(createRoundedBoxMesh(baseW, baseD, 5.2, 6));
      mesh = smb.finalize(true, false);
    }

    return mesh;
  }

  /* ========================================================================
     5. Interactive 2D Profile Lathe / Revolve Spline Generator (360° Spin)
     ======================================================================== */
  function createLatheMesh(controlPts, segs = 56, wall = 0) {
    // controlPts: array of [radiusMm, heightMm] from bottom to top
    const pts = (controlPts && controlPts.length >= 2) ? controlPts : [[30, 0], [42, 35], [22, 78], [46, 125], [40, 145]];
    // Smooth Catmull-Rom interpolation
    const sampled = [];
    const subPerSeg = 6;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < subPerSeg; s++) {
        const t = s / subPerSeg, t2 = t * t, t3 = t2 * t;
        const r = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        sampled.push([Math.max(2, r), Math.max(0, z)]);
      }
    }
    sampled.push([Math.max(2, pts[pts.length - 1][0]), Math.max(1, pts[pts.length - 1][1])]);

    const mb = new MeshBuilder();
    const zMin = sampled[0][1], zMax = sampled[sampled.length - 1][1];
    const cBot = [0, 0, zMin], cTop = [0, 0, zMax];

    for (let k = 0; k < sampled.length - 1; k++) {
      const [r0, z0] = sampled[k], [r1, z1] = sampled[k + 1];
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const ca0 = Math.cos(a0), sa0 = Math.sin(a0), ca1 = Math.cos(a1), sa1 = Math.sin(a1);
        mb.addQuad([r0 * ca0, r0 * sa0, z0], [r0 * ca1, r0 * sa1, z0], [r1 * ca1, r1 * sa1, z1], [r1 * ca0, r1 * sa0, z1]);
      }
    }

    if (wall > 1.2) {
      // Hollow vessel cavity
      const floorZ = zMin + 4.0;
      const cFloor = [0, 0, floorZ];
      const inner = sampled.map(([r, z]) => [Math.max(1.5, r - wall), Math.max(floorZ, z)]);
      for (let k = 0; k < inner.length - 1; k++) {
        const [r0, z0] = inner[k], [r1, z1] = inner[k + 1];
        if (Math.abs(z1 - z0) < 0.05 && Math.abs(r1 - r0) < 0.05) continue;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          const ca0 = Math.cos(a0), sa0 = Math.sin(a0), ca1 = Math.cos(a1), sa1 = Math.sin(a1);
          mb.addQuad([r1 * ca0, r1 * sa0, z1], [r1 * ca1, r1 * sa1, z1], [r0 * ca1, r0 * sa1, z0], [r0 * ca0, r0 * sa0, z0]);
        }
      }
      const [ro0, zo0] = sampled[0], [roT, zoT] = sampled[sampled.length - 1];
      const [ri0, zi0] = inner[0], [riT, ziT] = inner[inner.length - 1];
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const ca0 = Math.cos(a0), sa0 = Math.sin(a0), ca1 = Math.cos(a1), sa1 = Math.sin(a1);
        mb.addTri(cBot, [ro0 * ca1, ro0 * sa1, zo0], [ro0 * ca0, ro0 * sa0, zo0]);
        mb.addTri(cFloor, [ri0 * ca0, ri0 * sa0, zi0], [ri0 * ca1, ri0 * sa1, zi0]);
        mb.addQuad([roT * ca0, roT * sa0, zoT], [roT * ca1, roT * sa1, zoT], [riT * ca1, riT * sa1, ziT], [riT * ca0, riT * sa0, ziT]);
      }
    } else {
      const [r0, z0] = sampled[0], [rT, zT] = sampled[sampled.length - 1];
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        mb.addTri(cBot, [r0 * Math.cos(a1), r0 * Math.sin(a1), z0], [r0 * Math.cos(a0), r0 * Math.sin(a0), z0]);
        mb.addTri(cTop, [rT * Math.cos(a0), rT * Math.sin(a0), zT], [rT * Math.cos(a1), rT * Math.sin(a1), zT]);
      }
    }
    return mb.finalize(true, true);
  }

  /* ========================================================================
     6. Real-World Parametric 3D Product Generators (14+ Diverse Categories!)
     ======================================================================== */

  /* 6A. Precision Involute Spur / Helical Gear */
  function createGearMesh(p = {}) {
    const teeth = Math.max(8, Math.min(48, Math.round(p.teeth ?? 20)));
    const mod = Math.max(1.5, Math.min(6, p.module ?? 3.0));
    const h = Math.max(3, p.h ?? 14);
    const boreR = Math.max(0, (p.bore ?? 12) * 0.5);
    const pitchR = (teeth * mod) * 0.5;
    const outerR = pitchR + mod * 0.95;
    const rootR = Math.max(boreR + 3, pitchR - mod * 1.15);

    const pts = [];
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const step = (Math.PI * 2) / teeth;
      pts.push([Math.cos(a0) * rootR, Math.sin(a0) * rootR]);
      pts.push([Math.cos(a0 + step * 0.18) * rootR, Math.sin(a0 + step * 0.18) * rootR]);
      pts.push([Math.cos(a0 + step * 0.30) * outerR, Math.sin(a0 + step * 0.30) * outerR]);
      pts.push([Math.cos(a0 + step * 0.54) * outerR, Math.sin(a0 + step * 0.54) * outerR]);
      pts.push([Math.cos(a0 + step * 0.66) * rootR, Math.sin(a0 + step * 0.66) * rootR]);
    }

    const mb = new MeshBuilder();
    const n = pts.length;
    if (boreR > 1.5) {
      const inner = pts.map(([x, y]) => {
        const a = Math.atan2(y, x);
        return [Math.cos(a) * boreR, Math.sin(a) * boreR];
      });
      for (let i = 0; i < n; i++) {
        const i1 = (i + 1) % n;
        const o0 = pts[i], o1 = pts[i1], n0 = inner[i], n1 = inner[i1];
        mb.addQuad([o0[0], o0[1], 0], [o1[0], o1[1], 0], [o1[0], o1[1], h], [o0[0], o0[1], h]);
        mb.addQuad([n1[0], n1[1], 0], [n0[0], n0[1], 0], [n0[0], n0[1], h], [n1[0], n1[1], h]);
        mb.addQuad([o0[0], o0[1], h], [o1[0], o1[1], h], [n1[0], n1[1], h], [n0[0], n0[1], h]);
        mb.addQuad([n0[0], n0[1], 0], [n1[0], n1[1], 0], [o1[0], o1[1], 0], [o0[0], o0[1], 0]);
      }
      return mb.finalize(true, false);
    }
    return createStarFanPrism(pts, 0, h, [0, 0], 0);
  }

  /* 6B. Modular Gridfinity-Style Organizer Box with Custom Compartments */
  function createOrganizerMesh(p = {}) {
    const w = Math.max(40, p.w ?? 130);
    const d = Math.max(40, p.d ?? 95);
    const h = Math.max(16, p.h ?? 42);
    const cols = Math.max(1, Math.min(5, Math.round(p.cols ?? 3)));
    const rows = Math.max(1, Math.min(4, Math.round(p.rows ?? 2)));
    const wall = Math.max(2.0, p.wall ?? 3.0);

    const mb = new MeshBuilder();
    mb.append(createHollowBox(w, d, h, wall, 3.2));
    // Internal dividers
    const divH = h - 4.5;
    for (let c = 1; c < cols; c++) {
      const x = -w / 2 + (w / cols) * c;
      mb.append(createBox(wall * 0.85, d - wall * 1.4, divH, 3.0), [x, 0, 0]);
    }
    for (let r = 1; r < rows; r++) {
      const y = -d / 2 + (d / rows) * r;
      mb.append(createBox(w - wall * 1.4, wall * 0.85, divH, 3.0), [0, y, 0]);
    }
    return mb.finalize();
  }

  /* 6C. Ergonomic Phone / Tablet Stand with Cable Pass-Through */
  function createPhoneStandMesh(p = {}) {
    const w = Math.max(54, p.w ?? 82);
    const baseD = Math.max(60, p.d ?? 92);
    const backH = Math.max(60, p.h ?? 112);
    const angleDeg = Math.max(50, Math.min(80, p.angle ?? 66));
    const thick = Math.max(5, p.thick ?? 7.5);
    const rad = (angleDeg * Math.PI) / 180;

    const mb = new MeshBuilder();
    // Solid sculpted base plate
    mb.append(createRoundedBoxMesh(w, baseD, thick, 8));
    // Front holding lip (with center cable gap!)
    const lipW = (w - 22) * 0.5;
    mb.append(createRoundedBoxMesh(lipW, 13, 18, 4), [-(w * 0.5 - lipW * 0.5), -baseD * 0.5 + 8, thick - 1]);
    mb.append(createRoundedBoxMesh(lipW, 13, 18, 4), [(w * 0.5 - lipW * 0.5), -baseD * 0.5 + 8, thick - 1]);

    // Angled ergonomic backrest split with center charging cable slot
    const cosA = Math.cos(Math.PI / 2 - rad), sinA = Math.sin(Math.PI / 2 - rad);
    const yStart = -baseD * 0.5 + 22;
    const makePanel = (xOff, pw, zStart, len) => {
      const x0 = xOff - pw / 2, x1 = xOff + pw / 2;
      const p0 = [yStart + zStart * sinA, thick + zStart * cosA];
      const p1 = [yStart + (zStart + len) * sinA, thick + (zStart + len) * cosA];
      const ny = cosA * thick, nz = -sinA * thick;
      const a0 = [x0, p0[0], p0[1]], a1 = [x1, p0[0], p0[1]], a2 = [x1, p1[0], p1[1]], a3 = [x0, p1[0], p1[1]];
      const b0 = [x0, p0[0] + ny, p0[1] + nz], b1 = [x1, p0[0] + ny, p0[1] + nz], b2 = [x1, p1[0] + ny, p1[1] + nz], b3 = [x0, p1[0] + ny, p1[1] + nz];
      mb.addQuad(a0, a1, a2, a3);
      mb.addQuad(b1, b0, b3, b2);
      mb.addQuad(a3, a2, b2, b3);
      mb.addQuad(b0, b1, a1, a0);
      mb.addQuad(b0, a0, a3, b3);
      mb.addQuad(a1, b1, b2, a2);
    };
    const sideW = (w - 20) * 0.5;
    makePanel(-(w * 0.5 - sideW * 0.5), sideW, 0, backH);
    makePanel((w * 0.5 - sideW * 0.5), sideW, 0, backH);
    makePanel(0, w, backH * 0.34, backH * 0.66); // Solid upper bridge above cable channel

    // Rear triangular support ribs
    mb.append(createWedgeMesh(thick, baseD * 0.48, backH * 0.52), [-(w * 0.34), baseD * 0.14, thick - 1], Math.PI);
    mb.append(createWedgeMesh(thick, baseD * 0.48, backH * 0.52), [(w * 0.34), baseD * 0.14, thick - 1], Math.PI);
    return mb.finalize();
  }

  /* 6D. Designer Sculptural Planter Pot (Ribbed / Diamond / Twist / Wave) */
  function createPlanterMesh(p = {}) {
    const outerR = (p.diameter ?? 128) * 0.5;
    const h = p.h ?? 116;
    const wall = Math.max(2.6, p.wall ?? 4.2);
    const pattern = p.pattern || 'twist'; // twist | ribbed | diamond | wave
    const flutes = Math.round(p.flutes ?? 24);
    const uSegs = 72, zSegs = 34;
    const floorZ = 5.0;

    const evalPt = (iu, iz, isInner) => {
      const uNorm = iu / uSegs, t = iz / zSegs;
      const u = uNorm * Math.PI * 2;
      const z = isInner ? floorZ + t * (h - floorZ) : t * h;
      const profile = 0.80 + Math.pow(t, 0.72) * 0.24 - Math.pow(t, 4) * 0.04;
      let r = outerR * profile;
      if (!isInner) {
        const env = Math.sin(Math.min(1, t * 5) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - t) * 7) * Math.PI * 0.5);
        if (pattern === 'twist') r += Math.sin(u * flutes + t * 2.8) * 2.8 * env;
        else if (pattern === 'ribbed') r += Math.sin(u * flutes) * 3.0 * env;
        else if (pattern === 'diamond') {
          const d = Math.abs(Math.sin(u * flutes * 0.5 + t * 9)) + Math.abs(Math.sin(u * flutes * 0.5 - t * 9));
          r += (d - 1.0) * 3.2 * env;
        } else if (pattern === 'wave') {
          r += Math.sin(t * Math.PI * 10 + Math.sin(u * 4)) * 2.8 * env;
        }
      } else {
        r = Math.max(8, r - wall);
      }
      return [r * Math.cos(u), r * Math.sin(u), z];
    };

    const mb = new MeshBuilder();
    const cBot = [0, 0, 0], cFloor = [0, 0, floorZ];
    for (let iz = 0; iz < zSegs; iz++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const iu1 = (iu + 1) % uSegs;
        mb.addQuad(evalPt(iu, iz, false), evalPt(iu1, iz, false), evalPt(iu1, iz + 1, false), evalPt(iu, iz + 1, false));
        mb.addQuad(evalPt(iu, iz + 1, true), evalPt(iu1, iz + 1, true), evalPt(iu1, iz, true), evalPt(iu, iz, true));
      }
    }
    for (let iu = 0; iu < uSegs; iu++) {
      const iu1 = (iu + 1) % uSegs;
      mb.addTri(cBot, evalPt(iu1, 0, false), evalPt(iu, 0, false));
      mb.addTri(cFloor, evalPt(iu, 0, true), evalPt(iu1, 0, true));
      mb.addQuad(evalPt(iu, zSegs, false), evalPt(iu1, zSegs, false), evalPt(iu1, zSegs, true), evalPt(iu, zSegs, true));
    }
    return mb.finalize(true, pattern !== 'diamond');
  }

  /* 6E. Cable Organizer Clip / Desk Dock */
  function createCableClipMesh(p = {}) {
    const slots = Math.max(2, Math.min(7, Math.round(p.slots ?? 4)));
    const cableD = Math.max(3, Math.min(10, p.cableD ?? 5.6));
    const pitch = cableD + 9.5;
    const totalW = slots * pitch + 10;
    const d = 24, h = cableD + 11;
    const mb = new MeshBuilder();
    mb.append(createRoundedBoxMesh(totalW, d, 5.0, 5));
    for (let i = 0; i <= slots; i++) {
      const x = -totalW * 0.5 + 5 + i * pitch;
      mb.append(createRoundedBoxMesh(6.2, d - 2, h, 2.5), [x, 0, 4.2]);
      // Top overhang retention lip
      if (i < slots) {
        mb.append(createBox(2.2, d - 4, 2.6, h + 1.4), [x + 3.4, 0, 0]);
        mb.append(createBox(2.2, d - 4, 2.6, h + 1.4), [x + pitch - 3.4, 0, 0]);
      }
    }
    return mb.finalize();
  }

  /* 6F. Designer Coaster with Drip Channels */
  function createCoasterMesh(p = {}) {
    const diam = Math.max(70, p.diameter ?? 98);
    const sides = p.shape === 'hex' ? 6 : p.shape === 'square' ? 4 : 48;
    const r = diam * 0.5;
    const h = p.h ?? 7.5;
    const mb = new MeshBuilder();
    mb.append(createHollowCylinder(r, r - 6.5, h, sides, 0, 3.6));
    // Concentric condensation rings
    mb.append(createHollowCylinder(r * 0.62, r * 0.54, 1.4, sides, 3.5, 0));
    mb.append(createHollowCylinder(r * 0.34, r * 0.26, 1.4, sides, 3.5, 0));
    return mb.finalize(true, sides >= 24);
  }

  /* 6G. Sculptural Jewelry / Ring Tray */
  function createJewelryTrayMesh(p = {}) {
    const r = (p.diameter ?? 126) * 0.5;
    const dishH = p.dishH ?? 20;
    const coneH = p.coneH ?? 74;
    const mb = new MeshBuilder();
    mb.append(createLatheMesh([[r * 0.68, 0], [r * 0.88, dishH * 0.35], [r, dishH * 0.88], [r * 0.96, dishH]], 56, 3.6));
    mb.append(createCylinder(13, 3.2, coneH, 36, 3.2));
    return mb.finalize(true, true);
  }

  /* 6H. Cookie Cutter / Embosser from Any Motif or Freehand Luminance Grid */
  function createCookieCutterFromGrid(grid, w, h, opts = {}) {
    const sizeMm = opts.sizeMm ?? 82;
    const bladeH = opts.depthH ?? 16;
    const threshold = opts.threshold ?? 0.35;
    const mb = new MeshBuilder();
    const cellX = sizeMm / w, cellY = sizeMm / h;
    const ox = -sizeMm / 2, oy = -sizeMm / 2;
    const on = (x, y) => x >= 0 && x < w && y >= 0 && y < h && grid[y * w + x] >= threshold;
    const isEdge = (x, y) => on(x, y) && (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1));

    // Outer thick handle flange (Z=0..3.6) + sharp cutting perimeter wall (Z=0..bladeH)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!isEdge(x, y)) continue;
        const cx = ox + (x + 0.5) * cellX;
        const cy = oy + (h - 1 - y + 0.5) * cellY;
        mb.append(createBox(cellX * 1.45, cellY * 1.45, bladeH, 0), [cx, cy, 0]);
        mb.append(createBox(cellX * 3.4, cellY * 3.4, 3.4, 0), [cx, cy, 0]);
      }
    }
    if (!mb.verts.length) return createHollowCylinder(sizeMm * 0.45, sizeMm * 0.41, bladeH, 48, 0, 0);
    return mb.finalize(true, false);
  }

  /* 6I. Curved Backlit Photo-Lithophane Arch Stand */
  function createCurvedLithoStand(p = {}, grid = null) {
    const widthMm = p.width ?? 124;
    const heightMm = p.h ?? 92;
    const curveDeg = p.curve ?? 55;
    const uSegs = 54, zSegs = 38;
    const arcRad = (curveDeg * Math.PI) / 180;
    const radius = widthMm / Math.max(0.2, arcRad);

    const sample = (u, v) => {
      if (grid && grid.data) {
        const gx = Math.min(grid.w - 1, Math.floor(u * grid.w));
        const gy = Math.min(grid.h - 1, Math.floor((1 - v) * grid.h));
        return grid.data[gy * grid.w + gx];
      }
      // Built-in artistic mountain sunset & moon scene
      const moon = Math.hypot(u - 0.68, v - 0.74) < 0.11 ? 0.96 : 0;
      const mtn1 = v < (0.28 + Math.sin(u * Math.PI * 2.5) * 0.16 + Math.cos(u * 9) * 0.04) ? 0.14 : 0.76;
      const mtn2 = v < (0.18 + Math.cos(u * Math.PI * 3.2) * 0.10) ? 0.08 : 0.76;
      return Math.min(1, Math.max(moon, Math.min(mtn1, mtn2)));
    };

    const evalPt = (iu, iz, isFront) => {
      const u = iu / uSegs, v = iz / zSegs;
      const ang = (u - 0.5) * arcRad;
      const z = v * heightMm;
      const border = u < 0.045 || u > 0.955 || v < 0.055 || v > 0.945;
      const lum = border ? 0.0 : sample(u, v);
      const thick = border ? 4.4 : (3.2 - lum * 2.3);
      const r = isFront ? radius + thick : radius;
      return [Math.sin(ang) * r, Math.cos(ang) * r - radius, z];
    };

    const mb = new MeshBuilder();
    for (let iz = 0; iz < zSegs; iz++) {
      for (let iu = 0; iu < uSegs; iu++) {
        mb.addQuad(evalPt(iu, iz, true), evalPt(iu + 1, iz, true), evalPt(iu + 1, iz + 1, true), evalPt(iu, iz + 1, true));
        mb.addQuad(evalPt(iu, iz + 1, false), evalPt(iu + 1, iz + 1, false), evalPt(iu + 1, iz, false), evalPt(iu, iz, false));
      }
    }
    for (let iu = 0; iu < uSegs; iu++) {
      mb.addQuad(evalPt(iu, zSegs, true), evalPt(iu + 1, zSegs, true), evalPt(iu + 1, zSegs, false), evalPt(iu, zSegs, false));
      mb.addQuad(evalPt(iu, 0, false), evalPt(iu + 1, 0, false), evalPt(iu + 1, 0, true), evalPt(iu, 0, true));
    }
    for (let iz = 0; iz < zSegs; iz++) {
      mb.addQuad(evalPt(0, iz, false), evalPt(0, iz, true), evalPt(0, iz + 1, true), evalPt(0, iz + 1, false));
      mb.addQuad(evalPt(uSegs, iz, true), evalPt(uSegs, iz, false), evalPt(uSegs, iz + 1, false), evalPt(uSegs, iz + 1, true));
    }
    return mb.finalize(true, true);
  }

  /* 6J. Sculptural Spiral Vase, Wreath Ring, LED Lamp, Plaque, Möbius (Retained & Enhanced!) */
  function createWreathBaseMesh(p = {}) {
    const outerD = p.diameter ?? 220;
    const outerR = outerD * 0.5;
    const ringW = p.ringWidth ?? 46;
    const innerR = Math.max(24, outerR - ringW);
    const midR = (outerR + innerR) * 0.5;
    const halfW = ringW * 0.5;
    const baseH = p.height ?? 30;
    const style = p.style || 'spiral';
    const ribs = p.ribs ?? 24;
    const twist = p.twist ?? 1.2;

    if (style === 'bar') return createRoundedBoxMesh(outerD, Math.max(54, ringW + 10), baseH, 12);

    const uSegs = 88, vSegs = 28;
    const evalPt = (iu, iv) => {
      const u = (iu / uSegs) * Math.PI * 2;
      const v = (iv / vSegs) * Math.PI * 2;
      let amp = 0;
      if (style === 'spiral') amp = Math.sin(u * ribs + v * twist * 2.0) * 2.1;
      else if (style === 'wave') amp = Math.sin(u * 8) * 3.0;
      else if (style === 'crystal') amp = Math.abs(Math.sin(u * ribs * 0.5)) * 2.6;
      const cv = Math.cos(v), sv = Math.sin(v);
      const r = midR + (halfW + amp) * cv;
      const z = Math.max(0, (baseH * 0.54) + (baseH * 0.46 + amp * 0.35) * sv);
      return [r * Math.cos(u), r * Math.sin(u), z];
    };
    const mb = new MeshBuilder();
    for (let i = 0; i < uSegs; i++) {
      const i1 = (i + 1) % uSegs;
      for (let j = 0; j < vSegs; j++) {
        const j1 = (j + 1) % vSegs;
        mb.addQuad(evalPt(i, j), evalPt(i1, j), evalPt(i1, j1), evalPt(i, j1));
      }
    }
    return mb.finalize(true, style !== 'crystal');
  }

  function createVaseMesh(p = {}) {
    const height = p.h ?? 168;
    const baseR = p.radius ?? 46;
    const wall = Math.max(2.0, p.wall ?? 3.2);
    const flutes = p.flutes ?? 20;
    const twistDeg = p.twist ?? 135;
    const shape = p.shape || 'tulip';
    const profileScale = (t) => {
      if (shape === 'amphora') return 0.72 + Math.sin(t * Math.PI) * 0.42 - Math.pow(t, 3) * 0.16;
      if (shape === 'hourglass') return 0.96 - Math.sin(t * Math.PI) * 0.34 + t * 0.08;
      if (shape === 'chalice') return 0.56 + Math.pow(t, 1.35) * 0.62;
      if (shape === 'column') return 0.88 + Math.sin(t * Math.PI * 2) * 0.06;
      return 0.78 + Math.sin(t * Math.PI * 0.92) * 0.32 + Math.sin(t * Math.PI * 2.2) * 0.04;
    };
    const zSegs = 40, uSegs = 72, twistRad = (twistDeg * Math.PI) / 180, floorZ = 3.6;
    const evalO = (iu, iz) => {
      const t = iz / zSegs, u = (iu / uSegs) * Math.PI * 2;
      const rBase = baseR * profileScale(t);
      const flute = flutes > 0 ? Math.sin(u * flutes + t * twistRad) * 2.5 * Math.sin(Math.min(1, t * 4) * Math.PI * 0.5) : 0;
      const r = Math.max(10, rBase + flute);
      return [r * Math.cos(u), r * Math.sin(u), t * height];
    };
    const evalI = (iu, iz) => {
      const t = iz / zSegs, u = (iu / uSegs) * Math.PI * 2;
      const r = Math.max(6, baseR * profileScale(t) - wall);
      return [r * Math.cos(u), r * Math.sin(u), floorZ + t * (height - floorZ)];
    };
    const mb = new MeshBuilder();
    const cBot = [0, 0, 0], cFloor = [0, 0, floorZ];
    for (let iz = 0; iz < zSegs; iz++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const iu1 = (iu + 1) % uSegs;
        mb.addQuad(evalO(iu, iz), evalO(iu1, iz), evalO(iu1, iz + 1), evalO(iu, iz + 1));
        mb.addQuad(evalI(iu, iz + 1), evalI(iu1, iz + 1), evalI(iu1, iz), evalI(iu, iz));
      }
    }
    for (let iu = 0; iu < uSegs; iu++) {
      const iu1 = (iu + 1) % uSegs;
      mb.addTri(cBot, evalO(iu1, 0), evalO(iu, 0));
      mb.addTri(cFloor, evalI(iu, 0), evalI(iu1, 0));
      mb.addQuad(evalO(iu, zSegs), evalO(iu1, zSegs), evalI(iu1, zSegs), evalI(iu, zSegs));
    }
    return mb.finalize(true, true);
  }

  function createLampShadeMesh(p = {}, lithoGrid = null) {
    const height = p.h ?? 135, radius = p.radius ?? 46, pattern = p.pattern || 'pleat', pleats = p.pleats ?? 24;
    const uSegs = 72, zSegs = 36, baseH = 7;
    const evalPt = (iu, iz, isInner) => {
      const uNorm = iu / uSegs, vNorm = iz / zSegs, u = uNorm * Math.PI * 2;
      const z = baseH + vNorm * (height - baseH), taper = 1 - vNorm * 0.08;
      let rOuter = radius * taper;
      if (pattern === 'pleat') rOuter += Math.sin(u * pleats) * 2.8;
      else if (pattern === 'diamond') {
        const d = Math.abs(Math.sin(u * pleats * 0.5 + vNorm * 8)) + Math.abs(Math.sin(u * pleats * 0.5 - vNorm * 8));
        rOuter += (d - 1) * 2.6;
      } else if (pattern === 'lithophane') {
        let lum = 0.6;
        if (lithoGrid && lithoGrid.data) {
          const gx = Math.min(lithoGrid.w - 1, Math.floor(uNorm * lithoGrid.w));
          const gy = Math.min(lithoGrid.h - 1, Math.floor((1 - vNorm) * lithoGrid.h));
          lum = lithoGrid.data[gy * lithoGrid.w + gx];
        } else {
          lum = Math.hypot(uNorm - 0.5, vNorm - 0.72) < 0.12 ? 0.95 : (vNorm < 0.3 + Math.sin(uNorm * 18) * 0.08 ? 0.12 : 0.68);
        }
        rOuter += (3.2 - lum * 2.3) - 1.8;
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
    return mb.finalize(true, pattern !== 'diamond');
  }

  function createMoebiusMesh(p = {}) {
    const size = p.size ?? 110, thick = p.thick ?? 16;
    const mb = new MeshBuilder();
    const majorR = size * 0.42, w = thick * 1.15, t = Math.max(4.5, thick * 0.42), uSegs = 80;
    const ringPts = (u) => {
      const ht = u * 1.5, cu = Math.cos(u), su = Math.sin(u), ct = Math.cos(ht), st = Math.sin(ht);
      return [[-w, -t], [w, -t], [w, t], [-w, t]].map(([lx, ly]) => {
        const rx = lx * ct - ly * st, rz = lx * st + ly * ct, r = majorR + rx;
        return [r * cu, r * su, majorR * 0.42 + rz];
      });
    };
    for (let i = 0; i < uSegs; i++) {
      const p0 = ringPts((i / uSegs) * Math.PI * 2), p1 = ringPts(((i + 1) / uSegs) * Math.PI * 2);
      for (let k = 0; k < 4; k++) mb.addQuad(p0[k], p1[k], p1[(k + 1) % 4], p0[(k + 1) % 4]);
    }
    return mb.finalize(true, true);
  }

  function createPlaqueMesh(p = {}) {
    const w = p.w ?? 128, d = p.d ?? 44, thick = p.thick ?? 4.6;
    let base;
    if (p.shape === 'oval') {
      const pts = [];
      for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push([Math.cos(a) * w * 0.5, Math.sin(a) * d * 0.5]); }
      base = createStarFanPrism(pts, 0, thick, [0, 0], 0.8);
    } else if (p.shape === 'hex') {
      const pts = [];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; pts.push([Math.cos(a) * w * 0.5, Math.sin(a) * d * 0.56]); }
      base = createStarFanPrism(pts, 0, thick, [0, 0], 0.8);
    } else if (p.shape === 'heart') {
      base = createHeart(Math.max(w * 0.65, d * 1.4), thick);
    } else if (p.shape === 'shield') {
      const hw = w * 0.5, hd = d * 0.5;
      base = createStarFanPrism([[-hw, hd * 0.85], [hw, hd * 0.85], [hw, -hd * 0.1], [0, -hd], [-hw, -hd * 0.1]], 0, thick, [0, 0], 0.8);
    } else {
      base = createStarFanPrism(createRoundedRectPts(w, d, Math.min(14, d * 0.35)), 0, thick, [0, 0], 0.8);
    }
    const mb = new MeshBuilder();
    mb.append(base);
    if (p.keyring) mb.append(createHollowCylinder(8.5, 4.0, thick, 28, 0, 0), [-(w * 0.5) - 3.5, 0, 0]);
    return mb.finalize();
  }

  /* ========================================================================
     7. 2D Image / SVG -> 3D Relief, Silhouette, Lithophane & Cookie Cutter
     ======================================================================== */
  function createMeshFromLuminance(grid, w, h, opts = {}) {
    if (opts.mode === 'cutter') return createCookieCutterFromGrid(grid, w, h, opts);
    const sizeMm = opts.sizeMm || 70;
    const baseH = opts.mode === 'silhouette' ? 0 : (opts.baseH ?? 2.2);
    const depthH = opts.depthH ?? 4.2;
    const invert = !!opts.invert;
    const threshold = opts.threshold ?? 0.35;
    const mode = opts.mode || 'relief';
    const mb = new MeshBuilder();
    const dx = sizeMm / (w - 1), dy = sizeMm / (h - 1), ox = -sizeMm / 2, oy = -sizeMm / 2;

    const zAt = (x, y) => {
      let v = grid[y * w + x];
      if (invert) v = 1 - v;
      if (mode === 'lithophane') return 0.9 + (1 - v) * depthH;
      if (mode === 'silhouette') return v >= threshold ? depthH : 0;
      return baseH + (v >= threshold * 0.6 ? v * depthH : 0);
    };

    if (mode === 'silhouette') {
      const cellX = sizeMm / w, cellY = sizeMm / h;
      const active = (x, y) => x >= 0 && x < w && y >= 0 && y < h && zAt(x, y) > 0.1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (!active(x, y)) continue;
          const x0 = ox + x * cellX, x1 = x0 + cellX;
          const y0 = oy + (h - 1 - y) * cellY, y1 = y0 + cellY;
          mb.addQuad([x0, y0, depthH], [x1, y0, depthH], [x1, y1, depthH], [x0, y1, depthH]);
          mb.addQuad([x0, y0, 0], [x0, y1, 0], [x1, y1, 0], [x1, y0, 0]);
          if (!active(x - 1, y)) mb.addQuad([x0, y1, 0], [x0, y0, 0], [x0, y0, depthH], [x0, y1, depthH]);
          if (!active(x + 1, y)) mb.addQuad([x1, y0, 0], [x1, y1, 0], [x1, y1, depthH], [x1, y0, depthH]);
          if (!active(x, y + 1)) mb.addQuad([x0, y0, 0], [x1, y0, 0], [x1, y0, depthH], [x0, y0, depthH]);
          if (!active(x, y - 1)) mb.addQuad([x1, y1, 0], [x0, y1, 0], [x0, y1, depthH], [x1, y1, depthH]);
        }
      }
      return mb.verts.length ? mb.finalize() : createBox(sizeMm * 0.5, sizeMm * 0.5, depthH);
    }

    const ptTop = (x, y) => [ox + x * dx, oy + (h - 1 - y) * dy, zAt(x, y)];
    const ptBot = (x, y) => [ox + x * dx, oy + (h - 1 - y) * dy, 0];
    for (let y = 0; y < h - 1; y++) {
      for (let x = 0; x < w - 1; x++) {
        mb.addQuad(ptTop(x, y + 1), ptTop(x + 1, y + 1), ptTop(x + 1, y), ptTop(x, y));
      }
    }
    const cBot = [0, 0, 0];
    for (let x = 0; x < w - 1; x++) {
      mb.addQuad(ptBot(x, h - 1), ptBot(x + 1, h - 1), ptTop(x + 1, h - 1), ptTop(x, h - 1));
      mb.addTri(cBot, ptBot(x + 1, h - 1), ptBot(x, h - 1));
      mb.addQuad(ptBot(x + 1, 0), ptBot(x, 0), ptTop(x, 0), ptTop(x + 1, 0));
      mb.addTri(cBot, ptBot(x, 0), ptBot(x + 1, 0));
    }
    for (let y = 0; y < h - 1; y++) {
      mb.addQuad(ptBot(0, y), ptBot(0, y + 1), ptTop(0, y + 1), ptTop(0, y));
      mb.addTri(cBot, ptBot(0, y + 1), ptBot(0, y));
      mb.addQuad(ptBot(w - 1, y + 1), ptBot(w - 1, y), ptTop(w - 1, y), ptTop(w - 1, y + 1));
      mb.addTri(cBot, ptBot(w - 1, y), ptBot(w - 1, y + 1));
    }
    return mb.finalize();
  }

  function rasterizeImageToGrid(imgEl, resolution = 56) {
    const c = document.createElement('canvas');
    c.width = resolution; c.height = resolution;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, resolution, resolution);
    const aspect = (imgEl.naturalWidth || imgEl.width || 1) / (imgEl.naturalHeight || imgEl.height || 1);
    let dw = resolution * 0.88, dh = resolution * 0.88;
    if (aspect > 1) dh = dw / aspect; else dw = dh * aspect;
    ctx.drawImage(imgEl, (resolution - dw) / 2, (resolution - dh) / 2, dw, dh);
    const data = ctx.getImageData(0, 0, resolution, resolution).data;
    const grid = new Float32Array(resolution * resolution);
    for (let i = 0; i < grid.length; i++) {
      const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3] / 255;
      grid[i] = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * a;
    }
    return { data: grid, w: resolution, h: resolution };
  }

  function loadSvgStringToGrid(svgBody, resolution = 54) {
    return new Promise((resolve, reject) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${svgBody}</svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { const res = rasterizeImageToGrid(img, resolution); URL.revokeObjectURL(url); resolve(res); };
      img.onerror = (err) => { URL.revokeObjectURL(url); reject(err); };
      img.src = url;
    });
  }

  /* ========================================================================
     8. 10-Stage Live Shape Styler, 3D Clay Sculpting Engine & 2D Vector Extruder
     ======================================================================== */
  function subdivideTriangles(positions, maxEdge = 9.0, maxTris = 6800) {
    let tris = [];
    for (let i = 0; i < positions.length; i += 9) {
      tris.push([
        [positions[i], positions[i + 1], positions[i + 2]],
        [positions[i + 3], positions[i + 4], positions[i + 5]],
        [positions[i + 6], positions[i + 7], positions[i + 8]],
      ]);
    }
    const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5];
    for (let pass = 0; pass < 4 && tris.length < maxTris * 0.82; pass++) {
      const next = [];
      let changed = false;
      for (const [a, b, c] of tris) {
        const dab = dist(a, b), dbc = dist(b, c), dca = dist(c, a);
        const mx = Math.max(dab, dbc, dca);
        if (mx > maxEdge && next.length < maxTris) {
          changed = true;
          if (dab >= dbc && dab >= dca) {
            const m = mid(a, b);
            next.push([a, m, c], [m, b, c]);
          } else if (dbc >= dca) {
            const m = mid(b, c);
            next.push([a, b, m], [a, m, c]);
          } else {
            const m = mid(c, a);
            next.push([a, b, m], [m, b, c]);
          }
        } else {
          next.push([a, b, c]);
        }
      }
      tris = next;
      if (!changed) break;
    }
    return tris;
  }

  /* Deterministic 3D Organic Displacement Noise (for Sculptural / Handcrafted Look) */
  function organicNoise3D(x, y, z) {
    return (
      Math.sin(x * 0.14 + y * 0.09) * Math.cos(z * 0.16 - x * 0.07) * 0.52 +
      Math.sin(y * 0.23 - z * 0.19 + 1.4) * Math.cos(x * 0.21 + 0.7) * 0.32 +
      Math.sin((x + y + z) * 0.31) * 0.16
    );
  }

  /* Spatial-Hash Vertex Welder (keeps adjacent faces welded cleanly during smoothing & 3D sculpting!) */
  function weldPositions(positions, eps = 0.015) {
    const inv = 1 / eps;
    const map = new Map();
    const uPts = [];
    const idx = new Uint32Array(positions.length / 3);
    for (let i = 0, vi = 0; i < positions.length; i += 3, vi++) {
      const x = positions[i], y = positions[i + 1], z = positions[i + 2];
      const key = `${Math.round(x * inv)},${Math.round(y * inv)},${Math.round(z * inv)}`;
      let id = map.get(key);
      if (id === undefined) {
        id = uPts.length;
        map.set(key, id);
        uPts.push([x, y, z]);
      }
      idx[vi] = id;
    }
    const adj = Array.from({ length: uPts.length }, () => new Set());
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2];
      adj[a].add(b); adj[a].add(c);
      adj[b].add(a); adj[b].add(c);
      adj[c].add(a); adj[c].add(b);
    }
    return { uPts, idx, adj: adj.map((s) => Array.from(s)) };
  }

  function rebuildMeshFromWelded(uPts, idx, flatShading = false) {
    const nVerts = idx.length;
    const pos = new Float32Array(nVerts * 3);
    const norm = new Float32Array(nVerts * 3);
    const accN = flatShading ? null : Array.from({ length: uPts.length }, () => [0, 0, 0]);
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    let vol6 = 0;

    for (let i = 0; i < nVerts; i += 3) {
      const ia = idx[i], ib = idx[i + 1], ic = idx[i + 2];
      const a = uPts[ia], b = uPts[ib], c = uPts[ic];
      const o = i * 3;
      pos[o] = a[0]; pos[o + 1] = a[1]; pos[o + 2] = a[2];
      pos[o + 3] = b[0]; pos[o + 4] = b[1]; pos[o + 5] = b[2];
      pos[o + 6] = c[0]; pos[o + 7] = c[1]; pos[o + 8] = c[2];

      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;

      if (flatShading) {
        const nl = Math.hypot(nx, ny, nz) || 1;
        const fx = nx / nl, fy = ny / nl, fz = nz / nl;
        norm[o] = fx; norm[o + 1] = fy; norm[o + 2] = fz;
        norm[o + 3] = fx; norm[o + 4] = fy; norm[o + 5] = fz;
        norm[o + 6] = fx; norm[o + 7] = fy; norm[o + 8] = fz;
      } else {
        accN[ia][0] += nx; accN[ia][1] += ny; accN[ia][2] += nz;
        accN[ib][0] += nx; accN[ib][1] += ny; accN[ib][2] += nz;
        accN[ic][0] += nx; accN[ic][1] += ny; accN[ic][2] += nz;
      }
      vol6 += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    }

    for (const p of uPts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      if (p[2] < minZ) minZ = p[2]; if (p[2] > maxZ) maxZ = p[2];
    }

    if (!flatShading) {
      for (const n of accN) {
        const l = Math.hypot(n[0], n[1], n[2]) || 1;
        n[0] /= l; n[1] /= l; n[2] /= l;
      }
      for (let i = 0; i < nVerts; i++) {
        const n = accN[idx[i]], o = i * 3;
        norm[o] = n[0]; norm[o + 1] = n[1]; norm[o + 2] = n[2];
      }
    }

    return {
      positions: pos,
      normals: norm,
      triCount: nVerts / 3,
      bounds: { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] },
      volumeCm3: Math.max(0.5, Math.abs(vol6) / 6000),
    };
  }

  function applyModifiersToMesh(mesh, mods) {
    if (!mesh || !mods) return mesh;
    const twist  = Number(mods.twist || 0);
    const taper  = Number(mods.taper || 0);
    const bend   = Number(mods.bend || 0);
    const bulge  = Number(mods.bulge || 0);
    const shear  = Number(mods.shear || 0);
    const flute  = Number(mods.flute || 0);
    const wave   = Number(mods.wave || 0);
    const noise   = Number(mods.noise || 0);
    const facet   = Number(mods.facet || 0);
    const smooth  = Number(mods.smooth || 0);
    const inflate = Number(mods.inflate || 0);
    const ripple  = Number(mods.ripple || 0);

    const hasDeform = Math.abs(twist) >= 0.5 || Math.abs(taper) >= 0.01 || Math.abs(bend) >= 0.5
      || Math.abs(bulge) >= 0.01 || Math.abs(shear) >= 0.5 || Math.abs(flute) >= 0.05
      || Math.abs(wave) >= 0.05 || Math.abs(noise) >= 0.05 || facet >= 0.02 || smooth >= 0.02
      || Math.abs(inflate) >= 0.05 || Math.abs(ripple) >= 0.05;
    if (!hasDeform) return mesh;

    const b = mesh.bounds;
    const h = Math.max(1, b.max[2] - b.min[2]);
    const w = Math.max(1, b.max[0] - b.min[0]);
    const cx = (b.min[0] + b.max[0]) * 0.5, cy = (b.min[1] + b.max[1]) * 0.5;
    const z0 = b.min[2];

    const needDense = Math.abs(flute) >= 0.05 || Math.abs(wave) >= 0.05 || Math.abs(noise) >= 0.05 || Math.abs(ripple) >= 0.05 || smooth >= 0.02;
    const tris = subdivideTriangles(mesh.positions, needDense ? 8.5 : 11.0, needDense ? 6600 : 5400);
    const mb = new MeshBuilder();

    const deform = (pt) => {
      let x = pt[0] - cx, y = pt[1] - cy, z = pt[2] - z0;
      const t = Math.max(0, Math.min(1, z / h));

      // 0. Radial Inflate / Deflate Offset (wall puff / silhouette offset)
      if (Math.abs(inflate) >= 0.05) {
        const r = Math.hypot(x, y);
        if (r > 1.2) {
          const f = Math.max(0.25, (r + inflate) / r);
          x *= f; y *= f;
        }
      }
      // 1. Bulge / Waist (organic belly or hourglass curve!)
      if (Math.abs(bulge) >= 0.01) {
        const s = Math.max(0.22, 1 + bulge * Math.sin(t * Math.PI));
        x *= s; y *= s;
      }
      // 2. Taper (scale XY smoothly from bottom to top)
      if (Math.abs(taper) >= 0.01) {
        const s = Math.max(0.18, 1 + taper * t);
        x *= s; y *= s;
      }
      // 3. Fluted Vertical Ribs / Plissee
      if (Math.abs(flute) >= 0.05) {
        const ang = Math.atan2(y, x), r = Math.hypot(x, y);
        if (r > 1.5) {
          const disp = Math.cos(ang * 18) * flute * Math.sin(t * Math.PI * 0.92 + 0.12);
          const f = Math.max(0.3, (r + disp) / r);
          x *= f; y *= f;
        }
      }
      // 3B. Horizontal Acoustic / Bamboo Ring Ripples
      if (Math.abs(ripple) >= 0.05) {
        const r = Math.hypot(x, y);
        if (r > 1.5) {
          const disp = Math.sin(t * Math.PI * 14) * ripple * Math.sin(t * Math.PI);
          const f = Math.max(0.3, (r + disp) / r);
          x *= f; y *= f;
        }
      }
      // 4. Sculptural 3D Wave / Diagonal Ripples
      if (Math.abs(wave) >= 0.05) {
        const ang = Math.atan2(y, x), r = Math.hypot(x, y);
        if (r > 1.5) {
          const disp = Math.sin(ang * 10 + t * 10.5) * wave * Math.sin(t * Math.PI);
          const f = Math.max(0.3, (r + disp) / r);
          x *= f; y *= f;
        }
      }
      // 5. Organic Handcrafted Surface Texture (3D Noise)
      if (Math.abs(noise) >= 0.05) {
        const ang = Math.atan2(y, x), r = Math.hypot(x, y);
        if (r > 1.5) {
          const disp = organicNoise3D(x, y, z) * noise;
          const f = Math.max(0.35, (r + disp) / r);
          x *= f; y *= f;
        }
      }
      // 6. Shear (dynamic architectural lean along X)
      if (Math.abs(shear) >= 0.5) {
        x += Math.tan((shear * Math.PI) / 180) * z * 0.65;
      }
      // 7. Twist around Z axis
      if (Math.abs(twist) >= 0.5) {
        const a = (twist * Math.PI / 180) * t;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = x * ca - y * sa, ny = x * sa + y * ca;
        x = nx; y = ny;
      }
      // 8. Bend along X axis
      if (Math.abs(bend) >= 0.5) {
        const bendRad = (bend * Math.PI) / 180;
        const R = w / bendRad;
        const theta = x / R;
        const rLocal = R - y;
        x = Math.sin(theta) * rLocal;
        y = R - Math.cos(theta) * rLocal;
      }
      // 9. Low-Poly Crystal Facet Quantization
      if (facet >= 0.02) {
        const q = 2.0 + facet * 9.5;
        x = Math.round(x / q) * q;
        y = Math.round(y / q) * q;
        z = Math.round(z / q) * q;
      }
      return [x + cx, y + cy, z + z0];
    };

    for (const [p0, p1, p2] of tris) mb.addTri(deform(p0), deform(p1), deform(p2));
    let out = mb.finalize(true, facet < 0.02);

    // 10. Laplacian Organic Rounding / Bevel Softening (welded so seams NEVER tear!)
    if (smooth >= 0.02) {
      const welded = weldPositions(out.positions);
      const iters = Math.max(1, Math.min(5, Math.round(smooth * 5)));
      const lam = 0.25 + smooth * 0.35;
      for (let it = 0; it < iters; it++) {
        const next = welded.uPts.map((p) => [...p]);
        for (let i = 0; i < welded.uPts.length; i++) {
          const nb = welded.adj[i];
          if (!nb.length) continue;
          let ax = 0, ay = 0, az = 0;
          for (const j of nb) { ax += welded.uPts[j][0]; ay += welded.uPts[j][1]; az += welded.uPts[j][2]; }
          const inv = 1 / nb.length;
          // Preserve bottom bed contact Z=0 cleanly so smoothed objects still print flat!
          const curZ = welded.uPts[i][2];
          next[i][0] += (ax * inv - welded.uPts[i][0]) * lam;
          next[i][1] += (ay * inv - welded.uPts[i][1]) * lam;
          if (curZ > z0 + 0.8) next[i][2] += (az * inv - curZ) * lam;
        }
        welded.uPts = next;
      }
      out = rebuildMeshFromWelded(welded.uPts, welded.idx, facet >= 0.02);
    }
    return out;
  }

  /* ---------- Interactive 3D Clay Sculpting Engine (Welded Vertices + Symmetry!) ---------- */
  function ensureSculptableMesh(obj, minEdgeMm = 6.5) {
    if (!obj || !obj.mesh) return null;
    if (obj.mesh._sculpt) return obj.mesh._sculpt;
    // Subdivide base geometry once to smooth clay density and build spatial-hash welded topology
    const srcPos = obj.mesh.positions;
    const tris = obj.mesh.triCount < 1400 ? subdivideTriangles(srcPos, minEdgeMm, 5800) : null;
    let rawPos = srcPos;
    if (tris) {
      const mb = new MeshBuilder();
      for (const [a, b, c] of tris) mb.addTri(a, b, c);
      rawPos = mb.finalize(false, true).positions;
    }
    const welded = weldPositions(rawPos, 0.02);
    const rebuilt = rebuildMeshFromWelded(welded.uPts, welded.idx, false);
    rebuilt._sculpt = welded;
    rebuilt._rev = (obj.mesh._rev || 0) + 1;
    obj.baseMesh = rebuilt;
    obj.mesh = rebuilt;
    obj.kind = 'mesh-static';
    obj.mods = { twist: 0, taper: 0, bend: 0, bulge: 0, shear: 0, flute: 0, wave: 0, noise: 0, facet: 0, smooth: 0 };
    return welded;
  }

  function subdivideObjectMeshHD(obj) {
    if (!obj || !obj.mesh) return false;
    const b = obj.mesh.bounds;
    const span = Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2], 20);
    const targetEdge = Math.max(3.2, span / 20);
    const tris = subdivideTriangles(obj.mesh.positions, targetEdge, 7600);
    const mb = new MeshBuilder();
    for (const [a, c, d] of tris) mb.addTri(a, c, d);
    const welded = weldPositions(mb.finalize(false, true).positions, 0.02);
    const rebuilt = rebuildMeshFromWelded(welded.uPts, welded.idx, false);
    rebuilt._sculpt = welded;
    rebuilt._rev = (obj.mesh._rev || 0) + 1;
    obj.baseMesh = rebuilt;
    obj.mesh = rebuilt;
    obj.kind = 'mesh-static';
    return true;
  }

  function applySculptStroke(obj, localCenter, localNormal, opts = {}) {
    const sc = ensureSculptableMesh(obj);
    if (!sc) return false;
    const brush = opts.brush || 'draw'; // draw | carve | smooth | pinch | flatten | grab | twirl
    const avgScale = ((Math.abs(obj.scale?.[0] || 1) + Math.abs(obj.scale?.[1] || 1) + Math.abs(obj.scale?.[2] || 1)) / 3) || 1;
    const radius = Math.max(2.5, Number(opts.radius || 18) / avgScale);
    const strength = Math.max(0.05, Number(opts.strength || 0.45));
    const symmetry = opts.symmetry || 'none'; // none | x | xy | radial6 | radial8
    const dragDelta = opts.dragDelta ? [opts.dragDelta[0] / avgScale, opts.dragDelta[1] / avgScale, opts.dragDelta[2] / avgScale] : [0, 0, 0];

    // Generate symmetry mirror centers & normals
    const strokes = [{ c: localCenter, n: localNormal, d: dragDelta }];
    if (symmetry === 'x' || symmetry === 'xy') {
      strokes.push({ c: [-localCenter[0], localCenter[1], localCenter[2]], n: [-localNormal[0], localNormal[1], localNormal[2]], d: [-dragDelta[0], dragDelta[1], dragDelta[2]] });
    }
    if (symmetry === 'xy') {
      strokes.push({ c: [localCenter[0], -localCenter[1], localCenter[2]], n: [localNormal[0], -localNormal[1], localNormal[2]], d: [dragDelta[0], -dragDelta[1], dragDelta[2]] });
      strokes.push({ c: [-localCenter[0], -localCenter[1], localCenter[2]], n: [-localNormal[0], -localNormal[1], localNormal[2]], d: [-dragDelta[0], -dragDelta[1], dragDelta[2]] });
    }
    if (symmetry === 'radial6' || symmetry === 'radial8') {
      const kMax = symmetry === 'radial6' ? 6 : 8;
      for (let k = 1; k < kMax; k++) {
        const a = (k / kMax) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const rotV = (v) => [v[0] * ca - v[1] * sa, v[0] * sa + v[1] * ca, v[2]];
        strokes.push({ c: rotV(localCenter), n: rotV(localNormal), d: rotV(dragDelta) });
      }
    }

    const r2 = radius * radius;
    const { uPts, adj } = sc;
    let touched = false;

    for (const st of strokes) {
      const cx = st.c[0], cy = st.c[1], cz = st.c[2];
      const nx = st.n[0], ny = st.n[1], nz = st.n[2];
      const snapPts = brush === 'smooth' ? uPts.map((p) => [...p]) : null;
      const planeD = cx * nx + cy * ny + cz * nz;

      for (let i = 0; i < uPts.length; i++) {
        const p = uPts[i];
        const dx = p[0] - cx, dy = p[1] - cy, dz = p[2] - cz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= r2) continue;
        const dist = Math.sqrt(d2);
        const q = 1 - dist / radius;
        const w = q * q * (3 - 2 * q); // C1 smoothstep falloff!
        touched = true;

        if (brush === 'draw' || brush === 'carve') {
          const sign = brush === 'carve' ? -1 : 1;
          const amp = sign * strength * radius * 0.045 * w;
          p[0] += nx * amp; p[1] += ny * amp; p[2] = Math.max(0, p[2] + nz * amp);
        } else if (brush === 'grab') {
          p[0] += st.d[0] * w * Math.min(1, strength * 1.4);
          p[1] += st.d[1] * w * Math.min(1, strength * 1.4);
          p[2] = Math.max(0, p[2] + st.d[2] * w * Math.min(1, strength * 1.4));
        } else if (brush === 'pinch') {
          const pull = strength * 0.14 * w;
          p[0] -= dx * pull; p[1] -= dy * pull; p[2] = Math.max(0, p[2] - dz * pull);
        } else if (brush === 'flatten') {
          const signedDist = (p[0] * nx + p[1] * ny + p[2] * nz) - planeD;
          const corr = signedDist * strength * 0.35 * w;
          p[0] -= nx * corr; p[1] -= ny * corr; p[2] = Math.max(0, p[2] - nz * corr);
        } else if (brush === 'twirl') {
          const ang = strength * 0.22 * w;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          // Rotate vector (dx,dy,dz) around brush normal using Rodrigues formula
          const dot = dx * nx + dy * ny + dz * nz;
          const crx = ny * dz - nz * dy, cry = nz * dx - nx * dz, crz = nx * dy - ny * dx;
          p[0] = cx + dx * ca + crx * sa + nx * dot * (1 - ca);
          p[1] = cy + dy * ca + cry * sa + ny * dot * (1 - ca);
          p[2] = Math.max(0, cz + dz * ca + crz * sa + nz * dot * (1 - ca));
        } else if (brush === 'smooth') {
          const nb = adj[i];
          if (!nb.length) continue;
          let ax = 0, ay = 0, az = 0;
          for (const j of nb) { ax += snapPts[j][0]; ay += snapPts[j][1]; az += snapPts[j][2]; }
          const inv = 1 / nb.length, f = strength * 0.55 * w;
          p[0] += (ax * inv - p[0]) * f;
          p[1] += (ay * inv - p[1]) * f;
          if (p[2] > 0.6) p[2] += (az * inv - p[2]) * f;
        }
      }
    }

    if (!touched) return false;
    const rebuilt = rebuildMeshFromWelded(sc.uPts, sc.idx, false);
    rebuilt._sculpt = sc;
    rebuilt._rev = (obj.mesh._rev || 0) + 1;
    obj.baseMesh = rebuilt;
    obj.mesh = rebuilt;
    return true;
  }

  /* ---------- Interactive 2D Vector Shape & Spline Extruder (Ear-Clipping + Bevels + Hollow!) ---------- */
  const VECTOR_SHAPE_PRESETS = {
    heart:   [[0, -34], [18, -22], [32, -4], [30, 16], [16, 28], [0, 16], [-16, 28], [-30, 16], [-32, -4], [-18, -22]],
    star:    Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 === 0 ? 36 : 16; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)]; }),
    crown:   [[-34, -22], [34, -22], [38, 18], [18, 2], [0, 28], [-18, 2], [-38, 18]],
    cloud:   [[-32, -16], [32, -16], [38, -4], [30, 12], [16, 16], [4, 28], [-14, 24], [-22, 14], [-36, 6]],
    shield:  [[0, -36], [26, -18], [32, 12], [28, 30], [0, 34], [-28, 30], [-32, 12], [-26, -18]],
    flower:  Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, r = i % 2 === 0 ? 36 : 20; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)]; }),
    drop:    [[0, -34], [24, -22], [28, -2], [16, 18], [0, 36], [-16, 18], [-28, -2], [-24, -22]],
    arrow:   [[-12, -34], [12, -34], [12, 4], [32, 4], [0, 36], [-32, 4], [-12, 4]],
    hexagon: Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [Math.round(Math.cos(a) * 34), Math.round(Math.sin(a) * 34)]; }),
  };

  function sampleClosedCatmullRom(pts, subPerSeg = 5) {
    const n = pts.length;
    if (n < 3) return pts;
    const out = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let s = 0; s < subPerSeg; s++) {
        const t = s / subPerSeg, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    return out;
  }

  /* Robust 2D Ear-Clipping Triangulator for Arbitrary Concave Polygons */
  function triangulatePolygon2D(poly) {
    if (poly.length < 3) return [];
    let area = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const pts = area >= 0 ? poly.map((p) => [...p]) : poly.slice().reverse().map((p) => [...p]);
    const idx = pts.map((_, i) => i);
    const tris = [];
    const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const inTri = (p, a, b, c) => {
      const c1 = cross2(a, b, p), c2 = cross2(b, c, p), c3 = cross2(c, a, p);
      return c1 >= -1e-6 && c2 >= -1e-6 && c3 >= -1e-6;
    };

    let guard = pts.length * pts.length + 10;
    while (idx.length > 3 && guard-- > 0) {
      let clipped = false;
      for (let i = 0; i < idx.length; i++) {
        const iPrev = idx[(i - 1 + idx.length) % idx.length];
        const iCur = idx[i];
        const iNext = idx[(i + 1) % idx.length];
        const a = pts[iPrev], b = pts[iCur], c = pts[iNext];
        if (cross2(a, b, c) <= 1e-5) continue;
        let hasInside = false;
        for (let k = 0; k < idx.length; k++) {
          const ik = idx[k];
          if (ik === iPrev || ik === iCur || ik === iNext) continue;
          if (inTri(pts[ik], a, b, c)) { hasInside = true; break; }
        }
        if (!hasInside) {
          tris.push([a, b, c]);
          idx.splice(i, 1);
          clipped = true;
          break;
        }
      }
      if (!clipped) break;
    }
    if (idx.length === 3) tris.push([pts[idx[0]], pts[idx[1]], pts[idx[2]]]);
    return { pts, tris };
  }

  function createVectorExtrudeMesh(rawPts, opts = {}) {
    if (!Array.isArray(rawPts) || rawPts.length < 3) return createBox(48, 48, 16);
    const height = Math.max(2, Number(opts.height ?? 16));
    const bevel = Math.max(0, Math.min(height * 0.42, Number(opts.bevel ?? 2.0)));
    const smooth = opts.smooth !== false;
    const mode = opts.mode || 'solid'; // 'solid' | 'frame' | 'cutter' | 'bowl'
    const wall = Math.max(1.4, Number(opts.wall ?? 3.0));
    const scaleMm = Number(opts.sizeMm ?? 84);

    // Center & scale polygon cleanly to target millimeter span
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of rawPts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const span = Math.max(1, maxX - minX, maxY - minY);
    const sc = scaleMm / span;
    const normPts = rawPts.map((p) => [(p[0] - cx) * sc, (p[1] - cy) * sc]);
    const sampled = smooth ? sampleClosedCatmullRom(normPts, 4) : normPts;

    // Ensure CCW winding
    let area = 0;
    for (let i = 0; i < sampled.length; i++) {
      const a = sampled[i], b = sampled[(i + 1) % sampled.length];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const ring = area >= 0 ? sampled : sampled.slice().reverse();
    const n = ring.length;
    const mb = new MeshBuilder();

    if (mode === 'frame' || mode === 'cutter' || mode === 'bowl') {
      // Offset inner contour inward along averaged vertex normals!
      const inset = (pts, dist) => pts.map((p, i) => {
        const prev = pts[(i - 1 + pts.length) % pts.length], next = pts[(i + 1) % pts.length];
        const e1x = p[0] - prev[0], e1y = p[1] - prev[1], l1 = Math.hypot(e1x, e1y) || 1;
        const e2x = next[0] - p[0], e2y = next[1] - p[1], l2 = Math.hypot(e2x, e2y) || 1;
        // Inward normal for CCW polygon is (-ey, ex)
        let ix = (-e1y / l1) + (-e2y / l2), iy = (e1x / l1) + (e2x / l2);
        const il = Math.hypot(ix, iy) || 1;
        ix /= il; iy /= il;
        return [p[0] + ix * dist, p[1] + iy * dist];
      });
      const wThick = mode === 'cutter' ? 1.8 : wall;
      const inner = inset(ring, wThick);
      const zBot = 0, zTop = height;
      // Outer & inner walls + top/bottom rims
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const o0 = ring[i], o1 = ring[j], i0 = inner[i], i1 = inner[j];
        mb.addQuad([o0[0], o0[1], zBot], [o1[0], o1[1], zBot], [o1[0], o1[1], zTop], [o0[0], o0[1], zTop]);
        mb.addQuad([i1[0], i1[1], zBot], [i0[0], i0[1], zBot], [i0[0], i0[1], zTop], [i1[0], i1[1], zTop]);
        mb.addQuad([o0[0], o0[1], zTop], [o1[0], o1[1], zTop], [i1[0], i1[1], zTop], [i0[0], i0[1], zTop]);
        mb.addQuad([i0[0], i0[1], zBot], [i1[0], i1[1], zBot], [o1[0], o1[1], zBot], [o0[0], o0[1], zBot]);
      }
      if (mode === 'cutter') {
        // Comfort top grip flange for real 3D-printable cookie cutter!
        const flange = inset(ring, -5.2);
        const fH = 3.2;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const o0 = ring[i], o1 = ring[j], f0 = flange[i], f1 = flange[j];
          mb.addQuad([f0[0], f0[1], 0], [f1[0], f1[1], 0], [f1[0], f1[1], fH], [f0[0], f0[1], fH]);
          mb.addQuad([f0[0], f0[1], fH], [f1[0], f1[1], fH], [o1[0], o1[1], fH], [o0[0], o0[1], fH]);
          mb.addQuad([o0[0], o0[1], 0], [o1[0], o1[1], 0], [f1[0], f1[1], 0], [f0[0], f0[1], 0]);
        }
      } else if (mode === 'bowl') {
        // Solid floor plate inside hollow container/bowl
        const floorH = Math.min(height * 0.35, 3.2);
        const triRes = triangulatePolygon2D(inner);
        for (const [a, b, c] of triRes.tris) {
          mb.addTri([a[0], a[1], floorH], [b[0], b[1], floorH], [c[0], c[1], floorH]);
          mb.addTri([a[0], a[1], 0], [c[0], c[1], 0], [b[0], b[1], 0]);
        }
      }
      return mb.finalize(true, smooth);
    }

    // Solid Extrude with Optional Smooth Chamfered Bevel on Top & Bottom!
    const layers = bevel > 0.25
      ? [
          { z: 0, s: Math.max(0.75, 1 - (bevel / scaleMm) * 1.4) },
          { z: bevel, s: 1.0 },
          { z: height - bevel, s: 1.0 },
          { z: height, s: Math.max(0.75, 1 - (bevel / scaleMm) * 1.4) },
        ]
      : [{ z: 0, s: 1.0 }, { z: height, s: 1.0 }];

    for (let li = 0; li < layers.length - 1; li++) {
      const l0 = layers[li], l1 = layers[li + 1];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const p0 = ring[i], p1 = ring[j];
        mb.addQuad(
          [p0[0] * l0.s, p0[1] * l0.s, l0.z],
          [p1[0] * l0.s, p1[1] * l0.s, l0.z],
          [p1[0] * l1.s, p1[1] * l1.s, l1.z],
          [p0[0] * l1.s, p0[1] * l1.s, l1.z]
        );
      }
    }
    const botS = layers[0].s, topS = layers[layers.length - 1].s;
    const triRes = triangulatePolygon2D(ring);
    for (const [a, b, c] of triRes.tris) {
      mb.addTri([a[0] * topS, a[1] * topS, height], [b[0] * topS, b[1] * topS, height], [c[0] * topS, c[1] * topS, height]);
      mb.addTri([a[0] * botS, a[1] * botS, 0], [c[0] * botS, c[1] * botS, 0], [b[0] * botS, b[1] * botS, 0]);
    }
    return mb.finalize(true, smooth);
  }

  /* ========================================================================
     9. Real 3D Boolean CSG Engine (BSP Subtract / Union / Intersect) + Plane Cut
     ======================================================================== */
  const EPS = 1e-4;
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vLerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const vNorm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  class CSGPlane {
    constructor(n, w) { this.normal = n; this.w = w; }
    clone() { return new CSGPlane([...this.normal], this.w); }
    flip() { this.normal = [-this.normal[0], -this.normal[1], -this.normal[2]]; this.w = -this.w; }
    static fromPoints(a, b, c) {
      const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
      return new CSGPlane(n, vDot(n, a));
    }
    splitPolygon(poly, coplanarFront, coplanarBack, front, back) {
      const COPLANAR = 0, FRONT = 1, BACK = 2, SPANNING = 3;
      let polyType = 0;
      const types = [];
      for (let i = 0; i < poly.verts.length; i++) {
        const t = vDot(this.normal, poly.verts[i]) - this.w;
        const type = t < -EPS ? BACK : t > EPS ? FRONT : COPLANAR;
        polyType |= type;
        types.push(type);
      }
      if (polyType === COPLANAR) {
        (vDot(this.normal, poly.plane.normal) > 0 ? coplanarFront : coplanarBack).push(poly);
      } else if (polyType === FRONT) {
        front.push(poly);
      } else if (polyType === BACK) {
        back.push(poly);
      } else {
        const f = [], b = [];
        for (let i = 0; i < poly.verts.length; i++) {
          const j = (i + 1) % poly.verts.length;
          const ti = types[i], tj = types[j];
          const vi = poly.verts[i], vj = poly.verts[j];
          if (ti !== BACK) f.push(vi);
          if (ti !== FRONT) b.push(vi);
          if ((ti | tj) === SPANNING) {
            const t = (this.w - vDot(this.normal, vi)) / vDot(this.normal, vSub(vj, vi));
            const v = vLerp(vi, vj, t);
            f.push(v); b.push(v);
          }
        }
        if (f.length >= 3) front.push(new CSGPoly(f, poly.plane.clone()));
        if (b.length >= 3) back.push(new CSGPoly(b, poly.plane.clone()));
      }
    }
  }

  class CSGPoly {
    constructor(verts, plane = null) {
      this.verts = verts;
      this.plane = plane || CSGPlane.fromPoints(verts[0], verts[1], verts[2]);
    }
    clone() { return new CSGPoly(this.verts.map((v) => [...v]), this.plane.clone()); }
    flip() { this.verts.reverse(); this.plane.flip(); }
  }

  class BSPNode {
    constructor(polys = null) {
      this.plane = null; this.front = null; this.back = null; this.polygons = [];
      if (polys && polys.length) this.build(polys);
    }
    clone() {
      const n = new BSPNode();
      n.plane = this.plane && this.plane.clone();
      n.front = this.front && this.front.clone();
      n.back = this.back && this.back.clone();
      n.polygons = this.polygons.map((p) => p.clone());
      return n;
    }
    invert() {
      for (const p of this.polygons) p.flip();
      if (this.plane) this.plane.flip();
      if (this.front) this.front.invert();
      if (this.back) this.back.invert();
      const tmp = this.front; this.front = this.back; this.back = tmp;
    }
    clipPolygons(polys) {
      if (!this.plane) return polys.slice();
      let front = [], back = [];
      for (const p of polys) this.plane.splitPolygon(p, front, back, front, back);
      if (this.front) front = this.front.clipPolygons(front);
      if (this.back) back = this.back.clipPolygons(back); else back = [];
      return front.concat(back);
    }
    clipTo(bsp) {
      this.polygons = bsp.clipPolygons(this.polygons);
      if (this.front) this.front.clipTo(bsp);
      if (this.back) this.back.clipTo(bsp);
    }
    allPolygons() {
      let out = this.polygons.slice();
      if (this.front) out = out.concat(this.front.allPolygons());
      if (this.back) out = out.concat(this.back.allPolygons());
      return out;
    }
    build(polys, depth = 0) {
      if (!polys.length) return;
      if (!this.plane) this.plane = polys[0].plane.clone();
      if (depth > 38) { this.polygons = this.polygons.concat(polys); return; }
      const front = [], back = [];
      for (const p of polys) this.plane.splitPolygon(p, this.polygons, this.polygons, front, back);
      if (front.length) { if (!this.front) this.front = new BSPNode(); this.front.build(front, depth + 1); }
      if (back.length) { if (!this.back) this.back = new BSPNode(); this.back.build(back, depth + 1); }
    }
  }

  function bakedPositionsToPolys(posArr) {
    const polys = [];
    for (let i = 0; i < posArr.length; i += 9) {
      const a = [posArr[i], posArr[i + 1], posArr[i + 2]];
      const b = [posArr[i + 3], posArr[i + 4], posArr[i + 5]];
      const c = [posArr[i + 6], posArr[i + 7], posArr[i + 8]];
      const cr = vCross(vSub(b, a), vSub(c, a));
      if (cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2] > 1e-8) polys.push(new CSGPoly([a, b, c]));
    }
    return polys;
  }

  function polysToCenteredMesh(polys) {
    if (!polys.length) return null;
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const p of polys) {
      for (const v of p.verts) {
        if (v[0] < minX) minX = v[0]; if (v[0] > maxX) maxX = v[0];
        if (v[1] < minY) minY = v[1]; if (v[1] > maxY) maxY = v[1];
        if (v[2] < minZ) minZ = v[2]; if (v[2] > maxZ) maxZ = v[2];
      }
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = minZ;
    const mb = new MeshBuilder();
    for (const p of polys) {
      for (let i = 2; i < p.verts.length; i++) {
        mb.addTri(
          [p.verts[0][0] - cx, p.verts[0][1] - cy, p.verts[0][2] - cz],
          [p.verts[i - 1][0] - cx, p.verts[i - 1][1] - cy, p.verts[i - 1][2] - cz],
          [p.verts[i][0] - cx, p.verts[i][1] - cy, p.verts[i][2] - cz]
        );
      }
    }
    return { mesh: mb.finalize(false, true), pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), Number(Math.max(0, cz).toFixed(1))] };
  }

  function runBooleanCSG(objA, objB, op = 'subtract') {
    const a = new BSPNode(bakedPositionsToPolys(bakeWorldPositions(objA)));
    const b = new BSPNode(bakedPositionsToPolys(bakeWorldPositions(objB)));
    if (op === 'subtract') {
      a.invert(); a.clipTo(b); b.clipTo(a); b.invert(); b.clipTo(a); b.invert();
      a.build(b.allPolygons()); a.invert();
    } else if (op === 'union') {
      a.clipTo(b); b.clipTo(a); b.invert(); b.clipTo(a); b.invert();
      a.build(b.allPolygons());
    } else if (op === 'intersect') {
      a.invert(); b.clipTo(a); b.invert(); a.clipTo(b); b.clipTo(a);
      a.build(b.allPolygons()); a.invert();
    }
    return polysToCenteredMesh(a.allPolygons());
  }

  /* Exact Direct Triangle-Plane Cut Slicer (splits any object cleanly into 2 tight halves along Z, X, or Y!) */
  function planeCutObject(obj, axis = 'z', ratio = 0.5) {
    const ai = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
    const b = getObjectWorldBounds(obj);
    const tCut = Math.max(0.05, Math.min(0.95, Number(ratio ?? 0.5)));
    const cutVal = b.min[ai] + (b.max[ai] - b.min[ai]) * tCut;
    const pos = bakeWorldPositions(obj);
    const negTris = [], posTris = [], cutSegs = [];

    const lerpPt = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];
    const clipTri = (a, c, d) => {
      const pts = [a, c, d];
      const ds = [a[ai] - cutVal, c[ai] - cutVal, d[ai] - cutVal];
      const neg = [], posP = [], cross = [];
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        const p0 = pts[i], p1 = pts[j], d0 = ds[i], d1 = ds[j];
        if (d0 <= EPS) neg.push(p0);
        if (d0 >= -EPS) posP.push(p0);
        if ((d0 < -EPS && d1 > EPS) || (d0 > EPS && d1 < -EPS)) {
          const t = d0 / (d0 - d1);
          const ip = lerpPt(p0, p1, t);
          ip[ai] = cutVal;
          neg.push(ip); posP.push(ip); cross.push(ip);
        }
      }
      if (neg.length >= 3) { for (let k = 2; k < neg.length; k++) negTris.push([neg[0], neg[k - 1], neg[k]]); }
      if (posP.length >= 3) { for (let k = 2; k < posP.length; k++) posTris.push([posP[0], posP[k - 1], posP[k]]); }
      if (cross.length === 2) cutSegs.push([cross[0], cross[1]]);
    };

    for (let i = 0; i < pos.length; i += 9) {
      clipTri([pos[i], pos[i + 1], pos[i + 2]], [pos[i + 3], pos[i + 4], pos[i + 5]], [pos[i + 6], pos[i + 7], pos[i + 8]]);
    }

    // Add clean cut-plane cap faces on both halves
    if (cutSegs.length) {
      let sx = 0, sy = 0, sz = 0, cnt = 0;
      for (const [p0, p1] of cutSegs) { sx += p0[0] + p1[0]; sy += p0[1] + p1[1]; sz += p0[2] + p1[2]; cnt += 2; }
      const ctr = [sx / cnt, sy / cnt, sz / cnt];
      ctr[ai] = cutVal;
      for (const [p0, p1] of cutSegs) {
        negTris.push([ctr, p0, p1]);
        posTris.push([ctr, p1, p0]);
      }
    }

    const buildHalf = (tris) => {
      if (!tris.length) return null;
      let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (const t of tris) for (const v of t) {
        if (v[0] < minX) minX = v[0]; if (v[0] > maxX) maxX = v[0];
        if (v[1] < minY) minY = v[1]; if (v[1] > maxY) maxY = v[1];
        if (v[2] < minZ) minZ = v[2]; if (v[2] > maxZ) maxZ = v[2];
      }
      const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = minZ;
      const mb = new MeshBuilder();
      for (const [a, c, d] of tris) {
        mb.addTri([a[0] - cx, a[1] - cy, a[2] - cz], [c[0] - cx, c[1] - cy, c[2] - cz], [d[0] - cx, d[1] - cy, d[2] - cz]);
      }
      return { mesh: mb.finalize(false, true), pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), Number(Math.max(0, cz).toFixed(1))] };
    };
    return [buildHalf(negTris), buildHalf(posTris)].filter(Boolean);
  }

  /* ========================================================================
     10. Real .STL (Binary + ASCII) & .OBJ 3D Importer
     ======================================================================== */
  function parseSTLBuffer(arrayBuffer) {
    const dv = new DataView(arrayBuffer);
    const mb = new MeshBuilder();
    const isBinary = arrayBuffer.byteLength >= 84 && (84 + dv.getUint32(80, true) * 50 === arrayBuffer.byteLength);

    if (isBinary) {
      const tris = dv.getUint32(80, true);
      let off = 84;
      for (let i = 0; i < tris; i++) {
        mb.addTri(
          [dv.getFloat32(off + 12, true), dv.getFloat32(off + 16, true), dv.getFloat32(off + 20, true)],
          [dv.getFloat32(off + 24, true), dv.getFloat32(off + 28, true), dv.getFloat32(off + 32, true)],
          [dv.getFloat32(off + 36, true), dv.getFloat32(off + 40, true), dv.getFloat32(off + 44, true)]
        );
        off += 50;
      }
    } else {
      const text = new TextDecoder().decode(arrayBuffer);
      const vRe = /vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)/g;
      const pts = [];
      let m;
      while ((m = vRe.exec(text)) !== null) pts.push([parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])]);
      for (let i = 0; i + 2 < pts.length; i += 3) mb.addTri(pts[i], pts[i + 1], pts[i + 2]);
    }
    return normalizeImportedMesh(mb);
  }

  function parseOBJText(text) {
    const verts = [];
    const mb = new MeshBuilder();
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (line.startsWith('v ')) {
        const p = line.split(/\s+/);
        verts.push([parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3])]);
      } else if (line.startsWith('f ')) {
        const idx = line.split(/\s+/).slice(1).map((tok) => {
          const i = parseInt(tok.split('/')[0], 10);
          return i < 0 ? verts.length + i : i - 1;
        });
        for (let k = 2; k < idx.length; k++) {
          const a = verts[idx[0]], b = verts[idx[k - 1]], c = verts[idx[k]];
          if (a && b && c) mb.addTri(a, b, c);
        }
      }
    }
    return normalizeImportedMesh(mb);
  }

  function normalizeImportedMesh(mb) {
    if (!mb.verts.length) return null;
    const raw = mb.finalize(false, false);
    const b = raw.bounds;
    const cx = (b.min[0] + b.max[0]) * 0.5, cy = (b.min[1] + b.max[1]) * 0.5, z0 = b.min[2];
    const span = Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]);
    // Auto-scale tiny (< 4mm) or giant (> 240mm) imports gently to fit X2D
    const scale = span > 240 ? (200 / span) : (span < 4 && span > 0 ? (60 / span) : 1);
    const out = new MeshBuilder();
    const p = raw.positions;
    for (let i = 0; i < p.length; i += 9) {
      out.addTri(
        [(p[i] - cx) * scale, (p[i + 1] - cy) * scale, (p[i + 2] - z0) * scale],
        [(p[i + 3] - cx) * scale, (p[i + 4] - cy) * scale, (p[i + 5] - z0) * scale],
        [(p[i + 6] - cx) * scale, (p[i + 7] - cy) * scale, (p[i + 8] - z0) * scale]
      );
    }
    return out.finalize(false, true);
  }

  /* ========================================================================
     11. Binary .STL & Multi-Color .3MF Exporters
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
    const active = objects.filter((o) => o.visible !== false && !o.isHole && o.mesh && o.mesh.triCount > 0);
    let totalTris = 0;
    const baked = active.map((o) => { const p = bakeWorldPositions(o); totalTris += p.length / 9; return p; });
    const buf = new ArrayBuffer(84 + totalTris * 50);
    const dv = new DataView(buf);
    const hdr = 'Jenny 3D Druckparadies - J3D Studio v4 Binary STL (mm, Z-up, Bambu Lab X2D)';
    for (let i = 0; i < 80; i++) dv.setUint8(i, i < hdr.length ? hdr.charCodeAt(i) : 32);
    dv.setUint32(80, totalTris, true);
    let off = 84;
    for (const p of baked) {
      for (let i = 0; i < p.length; i += 9) {
        const ax = p[i], ay = p[i + 1], az = p[i + 2], bx = p[i + 3], by = p[i + 4], bz = p[i + 5], cx = p[i + 6], cy = p[i + 7], cz = p[i + 8];
        const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        dv.setFloat32(off, nx / nl, true); dv.setFloat32(off + 4, ny / nl, true); dv.setFloat32(off + 8, nz / nl, true);
        dv.setFloat32(off + 12, ax, true); dv.setFloat32(off + 16, ay, true); dv.setFloat32(off + 20, az, true);
        dv.setFloat32(off + 24, bx, true); dv.setFloat32(off + 28, by, true); dv.setFloat32(off + 32, bz, true);
        dv.setFloat32(off + 36, cx, true); dv.setFloat32(off + 40, cy, true); dv.setFloat32(off + 44, cz, true);
        dv.setUint16(off + 48, 0, true);
        off += 50;
      }
    }
    return new Uint8Array(buf);
  }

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
    const localParts = [], centralParts = [];
    let offset = 0;
    for (const f of files) {
      const nameBytes = enc.encode(f.name);
      const dataBytes = typeof f.content === 'string' ? enc.encode(f.content) : f.content;
      const crc = crc32(dataBytes);
      const lh = new Uint8Array(30 + nameBytes.length);
      const ldv = new DataView(lh.buffer);
      ldv.setUint32(0, 0x04034b50, true); ldv.setUint16(4, 20, true);
      ldv.setUint32(14, crc, true); ldv.setUint32(18, dataBytes.length, true); ldv.setUint32(22, dataBytes.length, true);
      ldv.setUint16(26, nameBytes.length, true); lh.set(nameBytes, 30);
      localParts.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true); cdv.setUint16(4, 20, true); cdv.setUint16(6, 20, true);
      cdv.setUint32(16, crc, true); cdv.setUint32(20, dataBytes.length, true); cdv.setUint32(24, dataBytes.length, true);
      cdv.setUint16(28, nameBytes.length, true); cdv.setUint32(42, offset, true); ch.set(nameBytes, 46);
      centralParts.push(ch);
      offset += lh.length + dataBytes.length;
    }
    const centralSize = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new Uint8Array(22);
    const edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true); edv.setUint16(8, files.length, true); edv.setUint16(10, files.length, true);
    edv.setUint32(12, centralSize, true); edv.setUint32(16, offset, true);
    const out = new Uint8Array(offset + centralSize + 22);
    let p = 0;
    for (const part of localParts) { out.set(part, p); p += part.length; }
    for (const part of centralParts) { out.set(part, p); p += part.length; }
    out.set(eocd, p);
    return out;
  }

  function exportMultiColor3MF(objects, title = 'J3D-Studio-Entwurf') {
    const active = objects.filter((o) => o.visible !== false && !o.isHole && o.mesh && o.mesh.triCount > 0);
    const filKeys = Object.keys(FILAMENTS);
    const matIdxMap = {};
    let matsXml = '    <basematerials id="1">\n';
    let nextMatIdx = 0;
    filKeys.forEach((k) => {
      matIdxMap[k] = nextMatIdx++;
      const f = FILAMENTS[k];
      matsXml += `      <base name="${f.name}" displaycolor="${f.hex}FF"/>\n`;
    });
    active.forEach((obj) => {
      if (obj.customColor && /^#[0-9a-fA-F]{6}$/.test(obj.customColor)) {
        const key = 'custom:' + obj.customColor.toUpperCase();
        if (matIdxMap[key] === undefined) {
          matIdxMap[key] = nextMatIdx++;
          matsXml += `      <base name="Eigene Farbe ${obj.customColor.toUpperCase()}" displaycolor="${obj.customColor.toUpperCase()}FF"/>\n`;
        }
      }
    });
    matsXml += '    </basematerials>\n';
    let objsXml = '', buildXml = '';
    active.forEach((obj, idx) => {
      const objId = idx + 2;
      const p = bakeWorldPositions(obj);
      const customKey = (obj.customColor && /^#[0-9a-fA-F]{6}$/.test(obj.customColor)) ? ('custom:' + obj.customColor.toUpperCase()) : null;
      const pIdx = (customKey && matIdxMap[customKey] !== undefined) ? matIdxMap[customKey] : (matIdxMap[obj.filament] ?? 0);
      const vMap = new Map(), verts = [], tris = [];
      const getV = (x, y, z) => {
        const rx = Math.round(x * 1000) / 1000, ry = Math.round(y * 1000) / 1000, rz = Math.round(z * 1000) / 1000;
        const key = `${rx},${ry},${rz}`;
        let vi = vMap.get(key);
        if (vi === undefined) { vi = verts.length; vMap.set(key, vi); verts.push(`<vertex x="${rx}" y="${ry}" z="${rz}"/>`); }
        return vi;
      };
      for (let i = 0; i < p.length; i += 9) {
        const i0 = getV(p[i], p[i + 1], p[i + 2]), i1 = getV(p[i + 3], p[i + 4], p[i + 5]), i2 = getV(p[i + 6], p[i + 7], p[i + 8]);
        if (i0 !== i1 && i1 !== i2 && i0 !== i2) tris.push(`<triangle v1="${i0}" v2="${i1}" v3="${i2}" pid="1" p1="${pIdx}"/>`);
      }
      const safeName = String(obj.name || `Teil_${objId}`).replace(/[<>&"]/g, '');
      objsXml += `    <object id="${objId}" name="${safeName}" type="model" pid="1" pindex="${pIdx}">\n      <mesh>\n        <vertices>\n          ${verts.join('\n          ')}\n        </vertices>\n        <triangles>\n          ${tris.join('\n          ')}\n        </triangles>\n      </mesh>\n    </object>\n`;
      buildXml += `    <item objectid="${objId}"/>\n`;
    });
    const contentTypes = `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n</Types>`;
    const rels = `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>`;
    const modelXml = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="de-DE" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n  <metadata name="Title">${title.replace(/[<>&"]/g, '')}</metadata>\n  <metadata name="Designer">Jenny's 3D Druckparadies — J3D Studio v5</metadata>\n  <metadata name="Application">J3D Studio v5 (Bambu Lab X2D Ready)</metadata>\n  <resources>\n${matsXml}${objsXml}  </resources>\n  <build>\n${buildXml}  </build>\n</model>`;
    return buildZipStore([
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rels },
      { name: '3D/3dmodel.model', content: modelXml },
    ]);
  }

  /* Wavefront .OBJ Text Exporter (Multi-Object Groups, Millimeters) */
  function exportOBJ(objects, title = 'J3D-Studio-Entwurf') {
    const active = objects.filter((o) => o.visible !== false && !o.isHole && o.mesh && o.mesh.triCount > 0);
    const lines = [
      `# Jenny's 3D Druckparadies — J3D Studio v6 PRO (.OBJ)`,
      `# Title: ${String(title).replace(/[\r\n]/g, ' ')}`,
      `# Units: millimeters (Z-up)`,
    ];
    let vOff = 1;
    active.forEach((obj, idx) => {
      const safe = String(obj.name || `Teil_${idx + 1}`).replace(/[^\w\-äöüÄÖÜß]+/g, '_');
      lines.push(`o ${safe}`);
      const p = bakeWorldPositions(obj);
      const vMap = new Map();
      let localCount = 0;
      const getV = (x, y, z) => {
        const rx = Math.round(x * 1000) / 1000, ry = Math.round(y * 1000) / 1000, rz = Math.round(z * 1000) / 1000;
        const k = `${rx},${ry},${rz}`;
        let vi = vMap.get(k);
        if (vi === undefined) {
          vi = vOff + localCount++;
          vMap.set(k, vi);
          lines.push(`v ${rx} ${ry} ${rz}`);
        }
        return vi;
      };
      for (let i = 0; i < p.length; i += 9) {
        const i0 = getV(p[i], p[i + 1], p[i + 2]);
        const i1 = getV(p[i + 3], p[i + 4], p[i + 5]);
        const i2 = getV(p[i + 6], p[i + 7], p[i + 8]);
        if (i0 !== i1 && i1 !== i2 && i0 !== i2) lines.push(`f ${i0} ${i1} ${i2}`);
      }
      vOff += localCount;
    });
    return lines.join('\n') + '\n';
  }

  /* Mesh Repair: Weld Close Vertices, Remove Degenerate Triangles & Recalculate Smooth Normals */
  function repairMeshNormals(obj, flat = false) {
    if (!obj || !obj.mesh || !obj.mesh.positions) return { removed: 0, tris: 0 };
    const before = obj.mesh.triCount || 0;
    const w = weldPositions(obj.mesh.positions, 0.02);
    const cleanIdx = [];
    let removed = 0;
    for (let i = 0; i < w.idx.length; i += 3) {
      const a = w.idx[i], b = w.idx[i + 1], c = w.idx[i + 2];
      if (a === b || b === c || a === c) { removed++; continue; }
      cleanIdx.push(a, b, c);
    }
    const rebuilt = rebuildMeshFromWelded(w.uPts, cleanIdx, flat);
    rebuilt._rev = (obj.mesh._rev || 0) + 1;
    obj.baseMesh = rebuilt;
    obj.mesh = rebuilt;
    obj.kind = 'mesh-static';
    return { removed, tris: rebuilt.triCount, before };
  }

  /* Real-Time 3D Printability & Slicer Pre-Flight Audit */
  function auditPrintability(objects, bed = PRINTER_PROFILES.x2d) {
    const active = objects.filter((o) => o.visible !== false && !o.isHole && o.mesh && o.mesh.triCount > 0);
    if (!active.length) return { score: 100, overhangPct: 0, bedContactPct: 0, floatingCount: 0, thinWarn: false, fitsBed: true, tris: 0, issues: [] };
    let totalArea = 0, overhangArea = 0, bedArea = 0, totalTris = 0, floatingCount = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let thinWarn = false;
    for (const o of active) {
      const b = getObjectWorldBounds(o);
      if (b.min[2] > 0.8) floatingCount++;
      const ow = b.max[0] - b.min[0], od = b.max[1] - b.min[1], oh = b.max[2] - b.min[2];
      if (Math.min(ow, od, oh) < 1.2) thinWarn = true;
      minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]);
      minY = Math.min(minY, b.min[1]); maxY = Math.max(maxY, b.max[1]);
      minZ = Math.min(minZ, b.min[2]); maxZ = Math.max(maxZ, b.max[2]);
      const p = bakeWorldPositions(o);
      totalTris += p.length / 9;
      for (let i = 0; i < p.length; i += 9) {
        const ax = p[i], ay = p[i + 1], az = p[i + 2];
        const bx = p[i + 3] - ax, by = p[i + 4] - ay, bz = p[i + 5] - az;
        const cx = p[i + 6] - ax, cy = p[i + 7] - ay, cz = p[i + 8] - az;
        const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx;
        const len = Math.hypot(nx, ny, nz);
        if (len < 1e-6) continue;
        const area = len * 0.5;
        totalArea += area;
        const avgZ = (az + p[i + 5] + p[i + 8]) / 3;
        const unz = nz / len;
        if (avgZ <= 0.65 && unz < -0.5) bedArea += area;
        else if (avgZ > 1.2 && unz < -0.64) overhangArea += area;
      }
    }
    const bw = maxX - minX, bd = maxY - minY, bh = maxZ - minZ;
    const fitsBed = bw <= bed.w + 0.2 && bd <= bed.d + 0.2 && bh <= bed.h + 0.2;
    const overhangPct = totalArea > 0 ? Math.min(100, Math.round((overhangArea / totalArea) * 1000) / 10) : 0;
    const footprint = Math.max(1, bw * bd);
    const bedContactPct = Math.min(100, Math.round((bedArea / footprint) * 100));
    const issues = [];
    if (!fitsBed) issues.push(`Größer als ${bed.short} (${bed.w}×${bed.d}×${bed.h} mm)`);
    if (floatingCount > 0) issues.push(`${floatingCount} Teil(e) schweben über Z=0`);
    if (overhangPct > 14) issues.push(`Überhänge ${overhangPct}% — Stützen empfohlen`);
    if (thinWarn) issues.push('Sehr dünnes Bauteil (< 1.2 mm)');
    let score = 100;
    if (!fitsBed) score -= 35;
    if (floatingCount > 0) score -= 22;
    if (overhangPct > 25) score -= 20; else if (overhangPct > 12) score -= 10;
    if (thinWarn) score -= 12;
    if (bedContactPct < 8 && active.length) score -= 8;
    return { score: Math.max(15, score), overhangPct, bedContactPct, floatingCount, thinWarn, fitsBed, tris: Math.round(totalTris), issues };
  }

  /* ========================================================================
     12. Cinema-Grade 2026 WebGL2 PBR Renderer (Cook-Torrance GGX + HDRI Softboxes
         + Clay / X-Ray / MatCap Modes + Dynamic Printer Bed + Ortho/Persp)
     ======================================================================== */
  class J3DViewport {
    constructor(canvas, onSelect) {
      this.canvas = canvas;
      this.onSelect = onSelect;
      this.gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true, alpha: true })
        || canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true, alpha: true });

      this.cam = { yaw: 0.78, pitch: 0.44, dist: 380, target: [0, 0, 52], ortho: false, fov: 35 };
      this.opts = {
        turntable: false,
        wireframe: false,
        overhang: false,
        showCage: false,
        sliceZ: 999,
        layerHeight: 0.12,
        lightPreset: 0,    // 0=Studio Daylight, 1=Obsidian Atelier, 2=Warm Champagne, 3=Neon Velvet
        shadeMode: 0,      // 0=PBR Real, 1=ZBrush Clay, 2=X-Ray Röntgen, 3=MatCap Zebra
        exposure: 1.0,
        lightYaw: 312,     // Key light azimuth degrees
        lightPitch: 52,    // Key light elevation degrees
        shadowStrength: 1.0,
        showFloor: true,
        shadows: true,
        bedW: 256,
        bedD: 256,
        bedH: 256,
      };
      this._cleanRender = false;
      this.toolMode = 'move';
      this.snapMm = 5;
      this.onTransformStart = null;
      this.onTransformLive = null;
      this.onTransformEnd = null;
      this.onRenderHud = null;
      this.objects = [];
      this.selectedId = null;
      this.selectedIds = new Set();
      this.exceedsBed = false;
      this.gpuCache = new WeakMap();

      if (this.gl) {
        this._initShaders();
        this._initFloorAndCage();
      }
      this._bindPointer();
      this._startLoop();
    }

    _compile(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('J3D Shader error:', gl.getShaderInfoLog(sh));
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

      /* Cook-Torrance GGX PBR + Clay / X-Ray / MatCap + Dual/Rainbow Silk + Dynamic Lighting */
      const fsMesh = `
        precision highp float;
        varying vec3 vWorldPos;
        varying vec3 vWorldNorm;
        uniform vec3 uColor;
        uniform vec3 uColor2;
        uniform float uDualMix;
        uniform float uDualAngle;
        uniform float uRainbow;
        uniform vec3 uCamPos;
        uniform vec3 uLightDir;
        uniform float uExposure;
        uniform float uShadowOp;
        uniform float uShadeMode;
        uniform float uMetal;
        uniform float uRough;
        uniform float uClearcoat;
        uniform float uAlpha;
        uniform float uSelected;
        uniform float uHole;
        uniform float uOverhang;
        uniform float uSliceZ;
        uniform float uLayerH;
        uniform float uWire;
        uniform float uLightPreset;
        uniform float uShadowPass;

        const float PI = 3.14159265;

        // Procedural 2026 Studio HDRI Softbox Environment Map!
        vec3 sampleStudioEnv(vec3 R, float rough, float preset) {
          float up = clamp(R.z, -1.0, 1.0);
          vec3 skyLow, skyHigh, floorCol, box1Col, box2Col;
          if (preset < 0.5) {
            skyLow   = vec3(0.76, 0.79, 0.85);
            skyHigh  = vec3(0.96, 0.97, 0.99);
            floorCol = vec3(0.58, 0.61, 0.68);
            box1Col  = vec3(1.55, 1.52, 1.48);
            box2Col  = vec3(0.95, 1.08, 1.32);
          } else if (preset < 1.5) {
            skyLow   = vec3(0.14, 0.17, 0.25);
            skyHigh  = vec3(0.38, 0.42, 0.54);
            floorCol = vec3(0.06, 0.08, 0.12);
            box1Col  = vec3(1.45, 1.38, 1.24);
            box2Col  = vec3(0.75, 0.88, 1.25);
          } else if (preset < 2.5) {
            skyLow   = vec3(0.28, 0.22, 0.18);
            skyHigh  = vec3(0.68, 0.56, 0.42);
            floorCol = vec3(0.12, 0.10, 0.09);
            box1Col  = vec3(1.55, 1.32, 0.96);
            box2Col  = vec3(0.92, 0.72, 0.55);
          } else {
            skyLow   = vec3(0.14, 0.19, 0.24);
            skyHigh  = vec3(0.32, 0.40, 0.48);
            floorCol = vec3(0.06, 0.09, 0.12);
            box1Col  = vec3(1.38, 1.42, 1.48);
            box2Col  = vec3(0.62, 0.92, 1.25);
          }
          vec3 env = up >= 0.0 ? mix(skyLow, skyHigh, pow(up, 0.55)) : mix(skyLow * 0.75, floorCol, pow(-up, 0.6));
          float sharp = mix(22.0, 2.5, rough);
          float sb1 = pow(max(dot(R, normalize(uLightDir)), 0.0), sharp);
          float sb2 = pow(max(dot(R, normalize(vec3(-uLightDir.x, -uLightDir.y, 0.52))), 0.0), sharp * 0.7);
          float strip = smoothstep(0.45 - rough * 0.25, 0.85, abs(R.z)) * (1.0 - rough * 0.65);
          env += box1Col * sb1 * 0.92 + box2Col * sb2 * 0.55 + skyHigh * strip * 0.22;
          return env;
        }

        float ggxD(float NdotH, float a) {
          float a2 = a * a;
          float d = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
          return a2 / max(PI * d * d, 0.0005);
        }

        vec3 rainbowGradient(float t) {
          vec3 a = vec3(0.58, 0.54, 0.56);
          vec3 b = vec3(0.40, 0.36, 0.38);
          vec3 c = vec3(1.0, 1.0, 1.0);
          vec3 d = vec3(0.00, 0.33, 0.67);
          return clamp(a + b * cos(6.28318 * (c * t + d)), 0.05, 0.98);
        }

        void main() {
          if (uShadowPass > 0.5) {
            float op = (uLightPreset < 0.5 ? 0.15 : 0.28) * uShadowOp;
            gl_FragColor = vec4(0.03, 0.04, 0.08, op);
            return;
          }
          if (vWorldPos.z > uSliceZ) discard;

          vec3 N = normalize(vWorldNorm);
          if (!gl_FrontFacing) N = -N;
          vec3 V = normalize(uCamPos - vWorldPos);
          vec3 R = reflect(-V, N);
          float NdotV = max(dot(N, V), 0.001);

          // Boolean Hole-Cutter Preview (Translucent Striped Ruby CAD Glass)
          if (uHole > 0.5) {
            float stripe = step(0.5, fract((vWorldPos.x + vWorldPos.y + vWorldPos.z) * 0.085));
            float fr = pow(1.0 - NdotV, 2.2);
            vec3 hCol = mix(vec3(0.95, 0.22, 0.38), vec3(1.0, 0.52, 0.62), stripe * 0.45 + fr * 0.55);
            gl_FragColor = vec4(hCol, 0.42 + fr * 0.36);
            return;
          }

          if (uWire > 0.5) {
            vec3 wCol = uLightPreset < 0.5 ? vec3(0.18, 0.22, 0.32) : vec3(0.92, 0.80, 0.52);
            gl_FragColor = vec4(wCol, 0.68);
            return;
          }

          // PRO SHADE MODE 2: Technical X-Ray / Röntgen Inspection
          if (uShadeMode > 1.5 && uShadeMode < 2.5) {
            float fr = pow(1.0 - NdotV, 1.85);
            vec3 xr = mix(vec3(0.08, 0.48, 0.68), vec3(0.72, 0.94, 1.0), fr);
            if (uSelected > 0.5) xr = mix(xr, vec3(0.96, 0.28, 0.58), 0.35 + fr * 0.25);
            gl_FragColor = vec4(xr * uExposure, 0.18 + fr * 0.64);
            return;
          }

          // PRO SHADE MODE 3: MatCap Zebra / Curvature Analysis
          if (uShadeMode > 2.5) {
            float stripes = smoothstep(-0.18, 0.18, sin(R.z * 28.0 + R.x * 12.0));
            vec3 mc = mix(vec3(0.11, 0.14, 0.19), vec3(0.95, 0.94, 0.91), stripes);
            float rim = pow(1.0 - NdotV, 2.5);
            mc += vec3(0.86, 0.68, 0.32) * rim * 0.28;
            if (uSelected > 0.5) mc += vec3(0.84, 0.16, 0.48) * rim * 0.35;
            gl_FragColor = vec4(mc * uExposure, 1.0);
            return;
          }

          // Base Color: Dual-Color Silk (with live angle) or Rainbow Silk Z-Gradient
          vec3 baseCol = uColor;
          if (uRainbow > 0.5) {
            baseCol = rainbowGradient(vWorldPos.z * 0.0085 + uDualAngle * 0.15915);
          } else if (uDualMix > 0.01) {
            float ca = cos(uDualAngle), sa = sin(uDualAngle);
            vec2 dir2 = vec2(V.y * ca - (-V.x) * sa, V.y * sa + (-V.x) * ca);
            float dualF = smoothstep(-0.65, 0.65, dot(normalize(vec2(N.x, N.y) + vec2(0.001)), normalize(dir2 + vec2(0.001))));
            baseCol = mix(uColor, uColor2, dualF * uDualMix);
          }

          // PRO SHADE MODE 1: ZBrush Sculpting Clay (Matte Terracotta-Warm Porcelain)
          float effMetal = uMetal;
          float effRough = clamp(uRough, 0.06, 0.92);
          float effCoat = uClearcoat;
          if (uShadeMode > 0.5 && uShadeMode < 1.5) {
            baseCol = vec3(0.76, 0.63, 0.55);
            effMetal = 0.02;
            effRough = 0.64;
            effCoat = 0.08;
          }

          float a = effRough * effRough;
          vec3 F0 = mix(vec3(0.045), baseCol, effMetal);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);

          float layerRipple = sin(vWorldPos.z * (6.28318 / max(0.45, uLayerH * 4.5))) * 0.012;
          float groundAO = smoothstep(-2.0, 18.0, vWorldPos.z) * 0.22 + 0.78;
          vec3 albedo = baseCol * (1.0 + layerRipple);

          // Studio 3-Point Key/Fill/Rim Lights driven by uLightDir
          vec3 L1 = normalize(uLightDir);
          vec3 L2 = normalize(vec3(-L1.x * 0.95 - L1.y * 0.3, -L1.y * 0.95 + L1.x * 0.3, 0.54));
          vec3 L3 = normalize(vec3(-L1.y * 0.6, L1.x * 0.8, 0.32));

          vec3 keyCol  = uLightPreset < 0.5 ? vec3(1.18, 1.15, 1.12) : (uLightPreset < 2.5 ? vec3(1.15, 1.06, 0.94) : vec3(1.12, 1.16, 1.22));
          vec3 fillCol = uLightPreset < 0.5 ? vec3(0.55, 0.60, 0.68) : vec3(0.38, 0.46, 0.62);
          vec3 rimCol  = uLightPreset > 2.5 ? vec3(0.55, 0.85, 1.05) : vec3(0.96, 0.86, 0.68);

          vec3 direct = vec3(0.0);
          vec3 lights[3]; lights[0] = L1; lights[1] = L2; lights[2] = L3;
          vec3 lCols[3];  lCols[0]  = keyCol; lCols[1] = fillCol; lCols[2] = rimCol * 0.52;

          for (int i = 0; i < 3; i++) {
            vec3 L = lights[i];
            vec3 H = normalize(L + V);
            float NdotL = max(dot(N, L), 0.0);
            float NdotH = max(dot(N, H), 0.0);
            float D = ggxD(NdotH, a);
            vec3 spec = F * D * 0.28;
            vec3 kD = (vec3(1.0) - F) * (1.0 - effMetal);
            direct += (kD * albedo / PI + spec) * lCols[i] * NdotL * 2.1;
          }

          vec3 envDiff = sampleStudioEnv(N, 0.92, uLightPreset);
          vec3 envSpec = sampleStudioEnv(R, effRough, uLightPreset);
          vec3 ibl = (1.0 - effMetal) * albedo * envDiff * 0.54 + F * envSpec * mix(0.95, 0.38, effRough);

          float ccD = ggxD(max(dot(N, normalize(L1 + V)), 0.0), 0.08);
          float ccF = 0.04 + 0.96 * pow(1.0 - NdotV, 5.0);
          vec3 clearcoat = (vec3(ccD * 0.06) + sampleStudioEnv(R, 0.10, uLightPreset) * ccF * 0.42) * effCoat;

          vec3 col = (direct + ibl + clearcoat) * groundAO * uExposure;

          if (uSelected > 0.5) {
            float rimSel = pow(1.0 - NdotV, 2.8);
            vec3 selTint = uLightPreset < 0.5 ? vec3(0.84, 0.16, 0.48) : vec3(0.96, 0.82, 0.48);
            col += selTint * (0.012 + rimSel * 0.26);
          }
          if (uOverhang > 0.5 && vWorldPos.z > 0.8 && N.z < -0.52) {
            float sev = clamp((-N.z - 0.52) / 0.35, 0.0, 1.0);
            col = mix(col, vec3(0.98, 0.20, 0.32), 0.62 + sev * 0.35);
          }
          if (uSliceZ < 400.0 && (uSliceZ - vWorldPos.z) < 1.3) {
            col = mix(col, vec3(0.95, 0.24, 0.58), 0.88);
          }

          col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
          col = pow(clamp(col, 0.0, 1.0), vec3(0.92));
          gl_FragColor = vec4(col, uAlpha);
        }
      `;

      /* Procedural Infinite Studio Cyclorama Floor with Dynamic Multi-Printer Bed Grid */
      const vsFloor = `
        attribute vec3 aPos;
        uniform mat4 uMVP;
        varying vec3 vW;
        void main() {
          vW = aPos;
          gl_Position = uMVP * vec4(aPos, 1.0);
        }
      `;
      const fsFloor = `
        precision highp float;
        varying vec3 vW;
        uniform float uLightPreset;
        uniform float uOverBed;
        uniform vec2 uBedHalf;
        void main() {
          vec2 p = vW.xy;
          float hx = uBedHalf.x;
          float hy = uBedHalf.y;
          float r = length(p);
          float inBed = step(abs(p.x), hx) * step(abs(p.y), hy);
          vec2 dEdge = abs(p) - vec2(hx, hy);
          float edgeDist = max(dEdge.x, dEdge.y);
          float borderLine = smoothstep(1.3, 0.0, abs(edgeDist)) * step(edgeDist, 1.6);

          vec2 g10 = abs(fract(p / 10.0 - 0.5) - 0.5) * 10.0;
          float l10 = 1.0 - smoothstep(0.0, 0.42, min(g10.x, g10.y));
          vec2 g50 = abs(fract(p / 50.0 - 0.5) - 0.5) * 50.0;
          float l50 = 1.0 - smoothstep(0.0, 0.65, min(g50.x, g50.y));
          float axisX = (1.0 - smoothstep(0.0, 0.85, abs(p.y))) * step(-hx, p.x) * step(p.x, hx);
          float axisY = (1.0 - smoothstep(0.0, 0.85, abs(p.x))) * step(-hy, p.y) * step(p.y, hy);

          bool isLight = uLightPreset < 0.5;
          vec3 bedCol   = isLight ? vec3(0.94, 0.95, 0.97) : vec3(0.075, 0.088, 0.125);
          vec3 grid10   = isLight ? vec3(0.82, 0.85, 0.90) : vec3(0.18, 0.22, 0.30);
          vec3 grid50   = isLight ? vec3(0.70, 0.74, 0.81) : vec3(0.32, 0.37, 0.48);
          vec3 rimCol   = uOverBed > 0.5 ? vec3(0.96, 0.24, 0.38) : (isLight ? vec3(0.76, 0.56, 0.26) : vec3(0.90, 0.76, 0.48));

          vec3 col = bedCol;
          col = mix(col, grid10, l10 * 0.42 * inBed);
          col = mix(col, grid50, l50 * 0.64 * inBed);
          col = mix(col, vec3(0.90, 0.32, 0.46), axisX * 0.36);
          col = mix(col, vec3(0.22, 0.76, 0.56), axisY * 0.36);
          col = mix(col, rimCol, borderLine * 0.92);

          float maxR = max(hx, hy);
          float outerFade = smoothstep(maxR + 170.0, maxR, r) * (isLight ? 0.26 : 0.20);
          float alpha = max(inBed * (isLight ? 0.80 : 0.86), max(borderLine * 0.95, outerFade));
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `;

      const vsLine = `
        attribute vec3 aPos; attribute vec4 aCol; uniform mat4 uMVP; varying vec4 vCol;
        void main() { vCol = aCol; gl_Position = uMVP * vec4(aPos, 1.0); }
      `;
      const fsLine = `precision mediump float; varying vec4 vCol; void main() { gl_FragColor = vCol; }`;

      this.progMesh = this._link(vsMesh, fsMesh);
      this.progFloor = this._link(vsFloor, fsFloor);
      this.progLine = this._link(vsLine, fsLine);
    }

    _initFloorAndCage() {
      const gl = this.gl;
      const S = 440;
      const fv = new Float32Array([-S, -S, -0.25, S, -S, -0.25, S, S, -0.25, -S, -S, -0.25, S, S, -0.25, -S, S, -0.25]);
      this.floorPosBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.floorPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, fv, gl.STATIC_DRAW);

      this.cagePosBuf = gl.createBuffer();
      this.cageColBuf = gl.createBuffer();
      this.selPosBuf = gl.createBuffer();
      this.selColBuf = gl.createBuffer();
      this._buildCage(false);
    }

    _buildCage(isOver) {
      const gl = this.gl;
      const hx = (this.opts.bedW || 256) * 0.5;
      const hy = (this.opts.bedD || 256) * 0.5;
      const top = this.opts.bedH || 256;
      const c = isOver ? [0.96, 0.24, 0.38, 0.55] : [0.58, 0.64, 0.76, 0.20];
      const pos = [], col = [];
      const add = (a, b) => { pos.push(...a, ...b); col.push(...c, ...c); };
      add([-hx, -hy, 0], [-hx, -hy, top]); add([hx, -hy, 0], [hx, -hy, top]);
      add([hx, hy, 0], [hx, hy, top]);     add([-hx, hy, 0], [-hx, hy, top]);
      add([-hx, -hy, top], [hx, -hy, top]); add([hx, -hy, top], [hx, hy, top]);
      add([hx, hy, top], [-hx, hy, top]);   add([-hx, hy, top], [-hx, -hy, top]);
      this.cageCount = pos.length / 3;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.cagePosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.cageColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(col), gl.STATIC_DRAW);
    }

    setPrinterSize(w, d, h) {
      this.opts.bedW = w || 256;
      this.opts.bedD = d || 256;
      this.opts.bedH = h || 256;
      if (this.gl) this._buildCage(this.exceedsBed);
      this._lastSig = '';
      this.renderFrame();
    }

    setObjects(objs, selectedId, exceedsBed = false, selectedIds = null) {
      this.objects = objs;
      this.selectedId = selectedId;
      this.exceedsBed = exceedsBed;
      this.selectedIds = selectedIds instanceof Set ? selectedIds : (selectedId ? new Set([selectedId]) : new Set());
      if (this.gl) this._buildCage(exceedsBed);
    }

    setCameraPreset(name) {
      if (name === 'iso')   { this.cam.yaw = -1.06; this.cam.pitch = 0.44; this.cam.dist = 460; this.cam.target = [0, 0, 50]; }
      if (name === 'front') { this.cam.yaw = -Math.PI / 2; this.cam.pitch = 0.04; this.cam.dist = 390; this.cam.target = [0, 0, 48]; }
      if (name === 'back')  { this.cam.yaw = Math.PI / 2; this.cam.pitch = 0.04; this.cam.dist = 390; this.cam.target = [0, 0, 48]; }
      if (name === 'top')   { this.cam.yaw = -Math.PI / 2; this.cam.pitch = 1.50; this.cam.dist = 430; this.cam.target = [0, 0, 12]; }
      if (name === 'side' || name === 'right') { this.cam.yaw = 0; this.cam.pitch = 0.06; this.cam.dist = 390; this.cam.target = [0, 0, 48]; }
      if (name === 'left')  { this.cam.yaw = Math.PI; this.cam.pitch = 0.06; this.cam.dist = 390; this.cam.target = [0, 0, 48]; }
    }

    autoFrame(objs) {
      const st = computeSceneStats(objs, this.opts.layerHeight);
      if (!st.tris) { this.setCameraPreset('iso'); return; }
      const span = Math.max(st.w, st.d, st.h * 1.32, 105);
      this.cam.yaw = -1.06;
      this.cam.pitch = st.h > Math.max(st.w, st.d) * 0.72 ? 0.34 : 0.48;
      this.cam.dist = Math.max(300, Math.min(680, Math.round(span * 2.85)));
      this.cam.target = [0, 0, Math.round(st.minZ + st.h * 0.44)];
    }

    captureSnapshot() {
      this.renderFrame();
      try { return this.canvas.toDataURL('image/png'); } catch { return ''; }
    }

    captureCleanSnapshot(includeFloor = false) {
      const prevFloor = this.opts.showFloor;
      this._cleanRender = true;
      this.opts.showFloor = includeFloor;
      this.renderFrame();
      let url = '';
      try { url = this.canvas.toDataURL('image/png'); } catch { url = ''; }
      this._cleanRender = false;
      this.opts.showFloor = prevFloor;
      this._lastSig = '';
      this.renderFrame();
      return url;
    }

    _getGpuMesh(mesh) {
      let rec = this.gpuCache.get(mesh);
      const rev = mesh._rev || 0;
      if (!rec || rec.rev !== rev) {
        const gl = this.gl;
        const posBuf = rec ? rec.posBuf : gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);
        const normBuf = rec ? rec.normBuf : gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);
        rec = { posBuf, normBuf, count: mesh.positions.length / 3, rev };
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
      const unproj = (nz) => {
        const x = invVP[0] * nx + invVP[4] * ny + invVP[8] * nz + invVP[12];
        const y = invVP[1] * nx + invVP[5] * ny + invVP[9] * nz + invVP[13];
        const z = invVP[2] * nx + invVP[6] * ny + invVP[10] * nz + invVP[14];
        const w = invVP[3] * nx + invVP[7] * ny + invVP[11] * nz + invVP[15] || 1;
        return [x / w, y / w, z / w];
      };
      if (this.cam.ortho) {
        const p0 = unproj(-1), p1 = unproj(1);
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
        const dl = Math.hypot(dx, dy, dz) || 1;
        return { eye: p0, dir: [dx / dl, dy / dl, dz / dl] };
      }
      const pFar = unproj(1);
      const dx = pFar[0] - eye[0], dy = pFar[1] - eye[1], dz = pFar[2] - eye[2];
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

    /* Exact Möller-Trumbore Ray-Triangle Intersection in Object Local Space (for Sculpt, Stamp & 3D Ruler!) */
    raycastScene(clientX, clientY, onlyObjId = null) {
      const { eye, dir } = this._rayFromClient(clientX, clientY);
      const [dx, dy, dz] = dir;
      let best = null;

      for (const obj of this.objects) {
        if (obj.visible === false || !obj.mesh || !obj.mesh.triCount) continue;
        if (onlyObjId && obj.id !== onlyObjId) continue;
        // Fast World AABB pre-cull
        const b = getObjectWorldBounds(obj);
        let tmin = -Infinity, tmax = Infinity;
        const ray = [[eye[0], dx, b.min[0] - 0.5, b.max[0] + 0.5], [eye[1], dy, b.min[1] - 0.5, b.max[1] + 0.5], [eye[2], dz, b.min[2] - 0.5, b.max[2] + 0.5]];
        for (const [o, d, b0, b1] of ray) {
          if (Math.abs(d) < 1e-6) { if (o < b0 || o > b1) { tmin = Infinity; break; } }
          else {
            let t1 = (b0 - o) / d, t2 = (b1 - o) / d;
            if (t1 > t2) [t1, t2] = [t2, t1];
            tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
          }
        }
        if (tmax < Math.max(0, tmin) || (best && tmin > best.t)) continue;

        // Transform ray to object local space for exact triangle intersection!
        const model = M4.compose(obj.pos, obj.rot, obj.scale);
        const invM = M4.invert(model);
        const ro = M4.transformPoint(invM, eye);
        const rEnd = M4.transformPoint(invM, [eye[0] + dx, eye[1] + dy, eye[2] + dz]);
        const rd = [rEnd[0] - ro[0], rEnd[1] - ro[1], rEnd[2] - ro[2]];
        const pos = obj.mesh.positions;

        for (let i = 0; i < pos.length; i += 9) {
          const ax = pos[i], ay = pos[i + 1], az = pos[i + 2];
          const e1x = pos[i + 3] - ax, e1y = pos[i + 4] - ay, e1z = pos[i + 5] - az;
          const e2x = pos[i + 6] - ax, e2y = pos[i + 7] - ay, e2z = pos[i + 8] - az;
          const hx = rd[1] * e2z - rd[2] * e2y, hy = rd[2] * e2x - rd[0] * e2z, hz = rd[0] * e2y - rd[1] * e2x;
          const a = e1x * hx + e1y * hy + e1z * hz;
          if (Math.abs(a) < 1e-7) continue;
          const f = 1 / a;
          const sx = ro[0] - ax, sy = ro[1] - ay, sz = ro[2] - az;
          const u = f * (sx * hx + sy * hy + sz * hz);
          if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
          const v = f * (rd[0] * qx + rd[1] * qy + rd[2] * qz);
          if (v < 0 || u + v > 1) continue;
          const tLocal = f * (e2x * qx + e2y * qy + e2z * qz);
          if (tLocal <= 1e-4) continue;
          const lp = [ro[0] + rd[0] * tLocal, ro[1] + rd[1] * tLocal, ro[2] + rd[2] * tLocal];
          const wp = M4.transformPoint(model, lp);
          const distW = Math.hypot(wp[0] - eye[0], wp[1] - eye[1], wp[2] - eye[2]);
          if (!best || distW < best.t) {
            let lnx = e1y * e2z - e1z * e2y, lny = e1z * e2x - e1x * e2z, lnz = e1x * e2y - e1y * e2x;
            const lnl = Math.hypot(lnx, lny, lnz) || 1;
            lnx /= lnl; lny /= lnl; lnz /= lnl;
            if (lnx * rd[0] + lny * rd[1] + lnz * rd[2] > 0) { lnx = -lnx; lny = -lny; lnz = -lnz; }
            const w0 = M4.transformPoint(model, [0, 0, 0]);
            const w1 = M4.transformPoint(model, [lnx, lny, lnz]);
            let wnx = w1[0] - w0[0], wny = w1[1] - w0[1], wnz = w1[2] - w0[2];
            const wnl = Math.hypot(wnx, wny, wnz) || 1;
            best = {
              obj, t: distW, worldPos: wp, worldNormal: [wnx / wnl, wny / wnl, wnz / wnl],
              localPos: lp, localNormal: [lnx, lny, lnz], triIdx: i / 9,
            };
          }
        }
      }
      return best;
    }

    _pickObjectId(clientX, clientY) {
      const exact = this.raycastScene(clientX, clientY);
      if (exact) return exact.obj.id;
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
        if (tmax >= Math.max(0, tmin) && tmin < bestT) { bestT = tmin; bestId = obj.id; }
      }
      return bestId;
    }

    _bindPointer() {
      let mode = null, lastX = 0, lastY = 0, downX = 0, downY = 0, downBtn = 0;
      let dragObj = null, dragStartPos = null, dragStartRot = null, dragStartScale = null;
      let dragStartHit = null, dragPlaneZ = 0, transformed = false;
      const el = this.canvas;
      el.addEventListener('contextmenu', (e) => e.preventDefault());

      el.addEventListener('pointerdown', (e) => {
        el.setPointerCapture(e.pointerId);
        lastX = downX = e.clientX; lastY = downY = e.clientY; downBtn = e.button;
        transformed = false; dragObj = null;
        if (e.button === 2 || e.button === 1) { mode = e.shiftKey ? 'pan' : 'orbit'; return; }

        // Direct custom canvas tools: Sculpt, Stamp-on-Face, 3D Ruler Measure
        if (['sculpt', 'stamp', 'measure'].includes(this.toolMode)) {
          if (this.onToolPointerDown && this.onToolPointerDown(this.toolMode, e)) {
            mode = `tool:${this.toolMode}`;
            return;
          }
          mode = e.shiftKey ? 'pan' : 'orbit';
          return;
        }

        const hitId = this._pickObjectId(e.clientX, e.clientY);
        if (this.toolMode === 'orbit') { mode = e.shiftKey ? 'pan' : 'orbit'; return; }

        const targetId = hitId || ((this.toolMode === 'rotate' || this.toolMode === 'scale') ? this.selectedId : null);
        let obj = targetId ? this.objects.find((o) => o.id === targetId) : null;
        if (obj) {
          if (obj.id !== this.selectedId && !e.shiftKey && this.onSelect) this.onSelect(obj.id, false);
          if (obj.locked) { mode = 'orbit'; return; }
          if (this.toolMode === 'move' && e.altKey && this.onAltDuplicate) {
            const dup = this.onAltDuplicate(obj);
            if (dup) obj = dup;
          }
          dragObj = obj;
          dragStartPos = [...obj.pos]; dragStartRot = [...obj.rot]; dragStartScale = [...obj.scale];
          const b = getObjectWorldBounds(obj);
          dragPlaneZ = (b.min[2] + b.max[2]) * 0.5;
          dragStartHit = this._intersectPlaneZ(e.clientX, e.clientY, dragPlaneZ);
          mode = this.toolMode;
        } else {
          mode = e.shiftKey ? 'pan' : 'orbit';
        }
      });

      el.addEventListener('pointermove', (e) => {
        // Live hover surface preview for Sculpt & Stamp tools even when not dragging!
        if (!mode) {
          if (this.toolMode === 'sculpt' || this.toolMode === 'stamp') {
            this.hoverHit = this.raycastScene(e.clientX, e.clientY, this.toolMode === 'sculpt' ? this.selectedId : null);
            this.renderFrame();
          } else if (this.hoverHit) {
            this.hoverHit = null;
            this.renderFrame();
          }
          return;
        }
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        const totalDx = e.clientX - downX, totalDy = e.clientY - downY;
        lastX = e.clientX; lastY = e.clientY;

        if (mode.startsWith('tool:')) {
          if (this.onToolPointerMove) this.onToolPointerMove(this.toolMode, e, dx, dy);
          return;
        }
        if (mode === 'orbit') {
          this.cam.yaw -= dx * 0.0082;
          this.cam.pitch = Math.max(-0.15, Math.min(1.52, this.cam.pitch + dy * 0.0072));
          return;
        }
        if (mode === 'pan') {
          const ps = this.cam.dist * 0.0014, cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
          this.cam.target[0] += (-sy * dx) * ps;
          this.cam.target[1] += (cy * dx) * ps;
          this.cam.target[2] = Math.max(0, Math.min(200, this.cam.target[2] + dy * ps));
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
              let nx = Math.max(-145, Math.min(145, snapVal(dragStartPos[0] + (hit[0] - dragStartHit[0]), snap)));
              let ny = Math.max(-145, Math.min(145, snapVal(dragStartPos[1] + (hit[1] - dragStartHit[1]), snap)));
              // Smart Alignment Magnet Snap to other objects' X or Y centers!
              this.snapGuide = null;
              for (const other of this.objects) {
                if (other.id === dragObj.id || other.visible === false || !other.mesh) continue;
                if (Math.abs(nx - other.pos[0]) < 4) {
                  nx = other.pos[0];
                  this.snapGuide = [[nx, Math.min(ny, other.pos[1]) - 35, 1], [nx, Math.max(ny, other.pos[1]) + 35, 1]];
                } else if (Math.abs(ny - other.pos[1]) < 4) {
                  ny = other.pos[1];
                  this.snapGuide = [[Math.min(nx, other.pos[0]) - 35, ny, 1], [Math.max(nx, other.pos[0]) + 35, ny, 1]];
                }
              }
              dragObj.pos[0] = nx; dragObj.pos[1] = ny;
            }
          }
          if (this.onTransformLive) this.onTransformLive(dragObj);
        } else if (mode === 'rotate') {
          const deg = dragStartRot[2] + totalDx * 0.65;
          dragObj.rot[2] = snap ? Math.round(deg / 15) * 15 : Math.round(deg);
          if (this.onTransformLive) this.onTransformLive(dragObj);
        } else if (mode === 'scale') {
          const f = Math.max(0.2, Math.min(3.5, 1 + (totalDx - totalDy) * 0.005));
          dragObj.scale = dragStartScale.map((s) => Number((s * f).toFixed(3)));
          if (this.onTransformLive) this.onTransformLive(dragObj);
        }
      });

      el.addEventListener('pointerup', (e) => {
        const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
        const wasMode = mode, wasT = transformed, finObj = dragObj;
        mode = null; dragObj = null; transformed = false; this.snapGuide = null;
        if (wasMode && wasMode.startsWith('tool:')) {
          if (this.onToolPointerUp) this.onToolPointerUp(this.toolMode, e);
          return;
        }
        if (downBtn === 2 && moved < 5 && this.onContextMenu) {
          this.onContextMenu(e.clientX, e.clientY, this._pickObjectId(e.clientX, e.clientY));
          return;
        }
        if (wasT && finObj && this.onTransformEnd) this.onTransformEnd(finObj);
        else if (moved < 5 && e.button === 0 && this.onSelect) this.onSelect(this._pickObjectId(e.clientX, e.clientY), e.shiftKey);
      });
      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.cam.dist = Math.max(85, Math.min(760, this.cam.dist * (1 + Math.sign(e.deltaY) * 0.09)));
      }, { passive: false });
      el.addEventListener('dblclick', () => this.autoFrame(this.objects));
    }

    _getCameraMatrices() {
      const w = this.canvas.width || 800, h = this.canvas.height || 600;
      const aspect = w / h;
      const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
      const eye = [
        this.cam.target[0] + this.cam.dist * cp * Math.cos(this.cam.yaw),
        this.cam.target[1] + this.cam.dist * cp * Math.sin(this.cam.yaw),
        this.cam.target[2] + this.cam.dist * sp,
      ];
      const view = M4.lookAt(eye, this.cam.target, [0, 0, 1]);
      let proj;
      if (this.cam.ortho) {
        const halfH = Math.max(25, this.cam.dist * Math.tan(((this.cam.fov || 35) * Math.PI) / 360));
        proj = M4.ortho(-halfH * aspect, halfH * aspect, -halfH, halfH, -1400, 2800);
      } else {
        proj = M4.perspective(((this.cam.fov || 35) * Math.PI) / 180, aspect, 1, 3200);
      }
      return { eye, view, proj, vp: M4.multiply(proj, view) };
    }

    _drawLines(vp, posBuf, colBuf, count) {
      const gl = this.gl;
      gl.useProgram(this.progLine);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progLine, 'uMVP'), false, vp);
      const pLoc = gl.getAttribLocation(this.progLine, 'aPos');
      const cLoc = gl.getAttribLocation(this.progLine, 'aCol');
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(pLoc); gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
      gl.enableVertexAttribArray(cLoc); gl.vertexAttribPointer(cLoc, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, count);
    }

    renderFrame() {
      const gl = this.gl;
      if (!gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(2, Math.floor(this.canvas.clientWidth * dpr));
      const ch = Math.max(2, Math.floor(this.canvas.clientHeight * dpr));
      if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
      if (this.opts.turntable) this.cam.yaw += 0.0045;

      gl.viewport(0, 0, cw, ch);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const { eye, vp } = this._getCameraMatrices();
      const lYaw = ((this.opts.lightYaw ?? 312) * Math.PI) / 180;
      const lPitch = ((this.opts.lightPitch ?? 52) * Math.PI) / 180;
      const lightDir = [Math.cos(lPitch) * Math.cos(lYaw), Math.cos(lPitch) * Math.sin(lYaw), Math.sin(lPitch)];
      const shadeMode = Number(this.opts.shadeMode || 0);

      // 1. Procedural Infinite Cyclorama Studio Floor + Dynamic Multi-Printer Bed Grid
      if (this.opts.showFloor !== false) {
        gl.useProgram(this.progFloor);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.progFloor, 'uMVP'), false, vp);
        gl.uniform1f(gl.getUniformLocation(this.progFloor, 'uLightPreset'), this.opts.lightPreset);
        gl.uniform1f(gl.getUniformLocation(this.progFloor, 'uOverBed'), this.exceedsBed ? 1 : 0);
        gl.uniform2f(gl.getUniformLocation(this.progFloor, 'uBedHalf'), (this.opts.bedW || 256) * 0.5, (this.opts.bedD || 256) * 0.5);
        const fpLoc = gl.getAttribLocation(this.progFloor, 'aPos');
        gl.bindBuffer(gl.ARRAY_BUFFER, this.floorPosBuf);
        gl.enableVertexAttribArray(fpLoc); gl.vertexAttribPointer(fpLoc, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (!this._cleanRender && (this.opts.showCage || this.exceedsBed)) {
        this._drawLines(vp, this.cagePosBuf, this.cageColBuf, this.cageCount);
      }

      // 2. Soft Dual-Pass Penumbra Ground Contact Shadows (follows live light angle!)
      gl.useProgram(this.progMesh);
      const pLoc = gl.getAttribLocation(this.progMesh, 'aPos');
      const nLoc = gl.getAttribLocation(this.progMesh, 'aNorm');
      const setU = (name, fn, val) => { const loc = gl.getUniformLocation(this.progMesh, name); if (loc) gl[fn](loc, val); };

      if (this.opts.shadows && this.opts.showFloor !== false && shadeMode !== 2 && (this.opts.shadowStrength ?? 1) > 0.02) {
        gl.depthMask(false);
        setU('uShadowPass', 'uniform1f', 1);
        setU('uLightPreset', 'uniform1f', this.opts.lightPreset);
        setU('uShadowOp', 'uniform1f', this.opts.shadowStrength ?? 1.0);
        const lz = Math.max(0.45, lightDir[2]);
        const sx = -lightDir[0] / lz * 0.36, sy = -lightDir[1] / lz * 0.36;
        const shadowPasses = [
          new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, sx * 0.78, sy * 0.78, 0.002, 0, 0, 0, 0.08, 1]),
          new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, sx * 1.15, sy * 1.15, 0.002, 0, 0, 0, 0.04, 1]),
        ];
        for (const sMat of shadowPasses) {
          const sVP = M4.multiply(vp, sMat);
          for (const obj of this.objects) {
            if (obj.visible === false || obj.isHole || !obj.mesh || !obj.mesh.triCount) continue;
            const model = M4.compose(obj.pos, obj.rot, obj.scale);
            const gpu = this._getGpuMesh(obj.mesh);
            gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uMVP'), false, M4.multiply(sVP, model));
            gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uModel'), false, model);
            gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf); gl.enableVertexAttribArray(pLoc); gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normBuf); gl.enableVertexAttribArray(nLoc); gl.vertexAttribPointer(nLoc, 3, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.TRIANGLES, 0, gpu.count);
          }
        }
        gl.depthMask(true);
        setU('uShadowPass', 'uniform1f', 0);
      }

      // 3. Render Opaque Solids first, then Translucent Glass / X-Ray & Hole-Cutters last!
      gl.useProgram(this.progMesh);
      gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uCamPos'), eye);
      gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uLightDir'), lightDir);
      setU('uExposure', 'uniform1f', this.opts.exposure ?? 1.0);
      setU('uShadeMode', 'uniform1f', shadeMode);
      setU('uOverhang', 'uniform1f', this.opts.overhang ? 1 : 0);
      setU('uSliceZ', 'uniform1f', this.opts.sliceZ);
      setU('uLayerH', 'uniform1f', this.opts.layerHeight);
      setU('uLightPreset', 'uniform1f', this.opts.lightPreset);

      let selBounds = null;
      const selSet = this.selectedIds && this.selectedIds.size ? this.selectedIds : (this.selectedId ? new Set([this.selectedId]) : new Set());
      const ordered = [...this.objects].sort((a, b) => {
        const ma = resolveObjectMaterial(a), mb = resolveObjectMaterial(b);
        const ta = (a.isHole || ma.alpha < 0.99 || shadeMode === 2) ? 1 : 0;
        const tb = (b.isHole || mb.alpha < 0.99 || shadeMode === 2) ? 1 : 0;
        return ta - tb;
      });

      for (const obj of ordered) {
        if (obj.visible === false || !obj.mesh || !obj.mesh.triCount) continue;
        if (this._cleanRender && obj.isHole) continue;
        const mat = resolveObjectMaterial(obj);
        const isTransparent = obj.isHole || mat.alpha < 0.99 || shadeMode === 2;
        const model = M4.compose(obj.pos, obj.rot, obj.scale);
        const mvp = M4.multiply(vp, model);
        const gpu = this._getGpuMesh(obj.mesh);
        const isSel = !this._cleanRender && selSet.has(obj.id);
        if (isSel) {
          const b = getObjectWorldBounds(obj);
          if (!selBounds) selBounds = { min: [...b.min], max: [...b.max] };
          else for (let k = 0; k < 3; k++) { selBounds.min[k] = Math.min(selBounds.min[k], b.min[k]); selBounds.max[k] = Math.max(selBounds.max[k], b.max[k]); }
        }

        if (isTransparent) gl.depthMask(false);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uMVP'), false, mvp);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.progMesh, 'uModel'), false, model);
        gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uColor'), mat.rgb);
        gl.uniform3fv(gl.getUniformLocation(this.progMesh, 'uColor2'), mat.rgb2);
        setU('uDualMix', 'uniform1f', mat.dualMix);
        setU('uDualAngle', 'uniform1f', mat.dualAngle);
        setU('uRainbow', 'uniform1f', mat.rainbow ? 1 : 0);
        setU('uMetal', 'uniform1f', mat.metal);
        setU('uRough', 'uniform1f', mat.rough);
        setU('uClearcoat', 'uniform1f', mat.clearcoat);
        setU('uAlpha', 'uniform1f', mat.alpha);
        setU('uHole', 'uniform1f', obj.isHole ? 1 : 0);
        setU('uSelected', 'uniform1f', isSel ? 1 : 0);
        setU('uWire', 'uniform1f', 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf); gl.enableVertexAttribArray(pLoc); gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normBuf); gl.enableVertexAttribArray(nLoc); gl.vertexAttribPointer(nLoc, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, gpu.count);
        if (isTransparent) gl.depthMask(true);

        if (!this._cleanRender && this.opts.wireframe) {
          setU('uWire', 'uniform1f', 1);
          gl.drawArrays(gl.LINES, 0, gpu.count - (gpu.count % 2));
        }
      }

      // 4. Minimal Hairline Selection Box + Smart Snap Guide
      if (!this._cleanRender && (selBounds || this.snapGuide)) {
        const p = [], c = [];
        if (selBounds) {
          const [x0, y0, z0] = selBounds.min, [x1, y1, z1] = selBounds.max;
          const sc = this.opts.lightPreset < 0.5 ? [0.78, 0.14, 0.45, 0.58] : [0.95, 0.82, 0.50, 0.65];
          const seg = (a, b) => { p.push(...a, ...b); c.push(...sc, ...sc); };
          seg([x0,y0,z0],[x1,y0,z0]); seg([x1,y0,z0],[x1,y1,z0]); seg([x1,y1,z0],[x0,y1,z0]); seg([x0,y1,z0],[x0,y0,z0]);
          seg([x0,y0,z1],[x1,y0,z1]); seg([x1,y0,z1],[x1,y1,z1]); seg([x1,y1,z1],[x0,y1,z1]); seg([x0,y1,z1],[x0,y0,z1]);
          seg([x0,y0,z0],[x0,y0,z1]); seg([x1,y0,z0],[x1,y0,z1]); seg([x1,y1,z0],[x1,y1,z1]); seg([x0,y1,z0],[x0,y1,z1]);
        }
        if (this.snapGuide) {
          const [a, b] = this.snapGuide;
          p.push(...a, ...b); c.push(0.95, 0.15, 0.55, 0.95, 0.95, 0.15, 0.55, 0.95);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, this.selPosBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.selColBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(c), gl.DYNAMIC_DRAW);
        this._drawLines(vp, this.selPosBuf, this.selColBuf, p.length / 3);
      }

      // 5. Project Interactive 3D Gizmos (Move Arrows+Planes, 3D RGB Rotate Rings, Scale Cubes, Sculpt Brush Ring & 3D Ruler!)
      if (this.onRenderHud) {
        const cssW = this.canvas.clientWidth || 1, cssH = this.canvas.clientHeight || 1;
        const proj2D = (pt) => {
          const x = vp[0] * pt[0] + vp[4] * pt[1] + vp[8] * pt[2] + vp[12];
          const y = vp[1] * pt[0] + vp[5] * pt[1] + vp[9] * pt[2] + vp[13];
          const w = vp[3] * pt[0] + vp[7] * pt[1] + vp[11] * pt[2] + vp[15];
          if (w <= 0.1) return null;
          return { x: (x / w * 0.5 + 0.5) * cssW, y: (0.5 - y / w * 0.5) * cssH };
        };

        // Project 3D Sculpt / Stamp surface ring if hovering
        let sculptRing = null;
        if (this.hoverHit && (this.toolMode === 'sculpt' || this.toolMode === 'stamp')) {
          const [hx, hy, hz] = this.hoverHit.worldPos;
          const [nx, ny, nz] = this.hoverHit.worldNormal;
          const ref = Math.abs(nz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
          let ux = ny * ref[2] - nz * ref[1], uy = nz * ref[0] - nx * ref[2], uz = nx * ref[1] - ny * ref[0];
          const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
          const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
          const rMm = this.toolMode === 'sculpt' ? (this.sculptRadius || 18) : (this.stampRadius || 14);
          const pts = [];
          for (let i = 0; i <= 28; i++) {
            const a = (i / 28) * Math.PI * 2, ca = Math.cos(a) * rMm, sa = Math.sin(a) * rMm;
            const p2 = proj2D([hx + nx * 0.6 + ux * ca + vx * sa, hy + ny * 0.6 + uy * ca + vy * sa, hz + nz * 0.6 + uz * ca + vz * sa]);
            if (p2) pts.push(p2);
          }
          sculptRing = { pts, center: proj2D([hx, hy, hz]), normalTip: proj2D([hx + nx * 16, hy + ny * 16, hz + nz * 16]) };
        }

        // Project 3D Millimeter Ruler points
        let measureHud = null;
        if (this.measurePts && this.measurePts.length) {
          const a3 = this.measurePts[0], b3 = this.measurePts[1] || null;
          measureHud = {
            a: proj2D(a3),
            b: b3 ? proj2D(b3) : null,
            mid: b3 ? proj2D([(a3[0] + b3[0]) * 0.5, (a3[1] + b3[1]) * 0.5, (a3[2] + b3[2]) * 0.5]) : null,
            dist: b3 ? Math.hypot(b3[0] - a3[0], b3[1] - a3[1], b3[2] - a3[2]) : 0,
            dx: b3 ? Math.abs(b3[0] - a3[0]) : 0,
            dy: b3 ? Math.abs(b3[1] - a3[1]) : 0,
            dz: b3 ? Math.abs(b3[2] - a3[2]) : 0,
          };
        }

        if (selBounds) {
          const [x0, y0, z0] = selBounds.min, [x1, y1, z1] = selBounds.max;
          const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5, cz = (z0 + z1) * 0.5;
          const gLen = Math.max(26, Math.min(68, Math.max(x1 - x0, y1 - y0, z1 - z0) * 0.50 + 18));
          const pOff = gLen * 0.36;

          // Build 3 full 3D RGB Rotation Rings when Rotate tool is active!
          let rotRings = null;
          if (this.toolMode === 'rotate') {
            const rad = Math.max(28, Math.min(92, Math.max(x1 - x0, y1 - y0, z1 - z0) * 0.58 + 14));
            const mkRing = (axis) => {
              const pts = [];
              for (let i = 0; i <= 40; i++) {
                const a = (i / 40) * Math.PI * 2, ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
                const p3 = axis === 'x' ? [cx, cy + ca, cz + sa] : axis === 'y' ? [cx + ca, cy, cz + sa] : [cx + ca, cy + sa, cz];
                const p2 = proj2D(p3);
                if (p2) pts.push(p2);
              }
              return pts;
            };
            rotRings = { x: mkRing('x'), y: mkRing('y'), z: mkRing('z'), radius: rad };
          }

          this.onRenderHud({
            bounds: selBounds,
            dims: { w: x1 - x0, d: y1 - y0, h: z1 - z0 },
            gLen,
            center: proj2D([cx, cy, cz]),
            topHandle: proj2D([cx, y0, z1]),
            topBase: proj2D([cx, y0, z0]),
            axisX: proj2D([cx + gLen, cy, cz]),
            axisY: proj2D([cx, cy + gLen, cz]),
            axisZ: proj2D([cx, cy, cz + gLen]),
            planeXY: [proj2D([cx + pOff * 0.35, cy + pOff * 0.35, cz]), proj2D([cx + pOff, cy + pOff * 0.35, cz]), proj2D([cx + pOff, cy + pOff, cz]), proj2D([cx + pOff * 0.35, cy + pOff, cz])],
            planeXZ: [proj2D([cx + pOff * 0.35, cy, cz + pOff * 0.35]), proj2D([cx + pOff, cy, cz + pOff * 0.35]), proj2D([cx + pOff, cy, cz + pOff]), proj2D([cx + pOff * 0.35, cy, cz + pOff])],
            planeYZ: [proj2D([cx, cy + pOff * 0.35, cz + pOff * 0.35]), proj2D([cx, cy + pOff, cz + pOff * 0.35]), proj2D([cx, cy + pOff, cz + pOff]), proj2D([cx, cy + pOff * 0.35, cz + pOff])],
            rotRings,
            corners: [
              { id: 'c0', pt: proj2D([x0, y0, z0]) },
              { id: 'c1', pt: proj2D([x1, y0, z0]) },
              { id: 'c2', pt: proj2D([x1, y1, z0]) },
              { id: 'c3', pt: proj2D([x0, y1, z0]) },
            ],
            dimX: proj2D([cx, y0 - 8, z0]),
            dimY: proj2D([x1 + 8, cy, z0]),
            dimZ: proj2D([x1 + 6, y0 - 4, cz]),
            sculptRing,
            measureHud,
            cam: { yaw: this.cam.yaw, pitch: this.cam.pitch, ortho: !!this.cam.ortho, dist: this.cam.dist },
          });
        } else {
          this.onRenderHud({
            bounds: null,
            sculptRing,
            measureHud,
            cam: { yaw: this.cam.yaw, pitch: this.cam.pitch, ortho: !!this.cam.ortho, dist: this.cam.dist },
          });
        }
      }
    }

    _computeRenderSig() {
      const c = this.cam, o = this.opts;
      const selStr = this.selectedIds ? Array.from(this.selectedIds).join(',') : String(this.selectedId);
      const objSig = this.objects.map((x) => `${x.id}:${x.visible}:${x.isHole}:${x.filament}:${x.customColor||''}:${x.dualColor||''}:${x.dualAngle??''}:${x.rainbowSilk?1:0}:${x.customFinish||''}:${x.customRough??''}:${x.customMetal??''}:${x.customClearcoat??''}:${x.customAlpha??''}:${x.pos}:${x.rot}:${x.scale}:${x.mesh?.triCount}:${x.mesh?._rev||0}`).join('|');
      return `${this.canvas.clientWidth}x${this.canvas.clientHeight}|${this.toolMode}|${c.yaw.toFixed(4)},${c.pitch.toFixed(4)},${c.dist.toFixed(2)},${c.target},${c.ortho?1:0},${c.fov}|${o.wireframe},${o.overhang},${o.showCage},${o.sliceZ},${o.layerHeight},${o.lightPreset},${o.shadeMode},${o.exposure},${o.lightYaw},${o.lightPitch},${o.shadowStrength},${o.showFloor},${o.shadows},${o.bedW}x${o.bedD}x${o.bedH}|${this.selectedId}|${selStr}|${objSig}`;
    }

    _startLoop() {
      this._lastSig = '';
      const tick = () => {
        if (this.opts.turntable) { this.renderFrame(); this._lastSig = ''; }
        else {
          const sig = this._computeRenderSig();
          if (sig !== this._lastSig) { this._lastSig = sig; this.renderFrame(); }
        }
        this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }
  }

  /* ========================================================================
     13. Unified Live-Editable Object Factory (All 36+ Shapes & Generators!)
     ======================================================================== */
  function createRawMeshByKind(kind, params = {}, extraGrid = null) {
    const p = params || {};
    switch (kind) {
      case 'box': {
        const w = p.w ?? 46, d = p.d ?? 46, h = p.h ?? 28;
        return p.hollow ? createHollowBox(w, d, h, p.wall ?? 3.2, p.floorH ?? 3.0) : createBox(w, d, h, 0, 4);
      }
      case 'roundedbox': return createRoundedBoxMesh(p.w ?? 52, p.d ?? 48, p.h ?? 26, p.radius ?? 10);
      case 'cylinder': {
        const rB = (p.diameter ?? 46) * 0.5, rT = (p.topDiameter ?? p.diameter ?? 46) * 0.5, h = p.h ?? 38;
        return p.hollow ? createHollowCylinder(rB, Math.max(2, rB - (p.wall ?? 3.2)), h, p.segs ?? 40, 0, p.floorH ?? 3.2) : createCylinder(rB, rT, h, p.segs ?? 40, 0, 4);
      }
      case 'tube': {
        const rO = (p.diameter ?? 50) * 0.5;
        return createHollowCylinder(rO, Math.max(2, rO - (p.wall ?? 4.5)), p.h ?? 44, 40, 0, 0);
      }
      case 'cone':      return createCylinder((p.diameter ?? 46) * 0.5, 0.5, p.h ?? 52, 36, 0, 4);
      case 'pyramid':   return createPyramidMesh(p.diameter ?? 48, p.h ?? 50);
      case 'wedge':     return createWedgeMesh(p.w ?? 54, p.d ?? 42, p.h ?? 30);
      case 'sphere':    return createSphere((p.diameter ?? 42) * 0.5, 36, 22);
      case 'dome':      return createHemisphereMesh((p.diameter ?? 54) * 0.5);
      case 'ring':      return createTorus((p.diameter ?? 68) * 0.5, Math.max(2, (p.tube ?? 14) * 0.5), 52, 22);
      case 'hex': {
        const r = (p.diameter ?? 54) * 0.5, h = p.h ?? 22, s = p.sides ?? 6;
        return p.hollow ? createHollowCylinder(r, Math.max(2, r - (p.wall ?? 3.2)), h, s, 0, 3.0) : createCylinder(r, r, h, s, 0);
      }
      case 'star':      return createStar((p.diameter ?? 36) * 0.5, (p.diameter ?? 36) * 0.22, p.points ?? 5, p.h ?? 10, 1.5);
      case 'heart':     return createHeart(p.size ?? 46, p.h ?? 12);
      case 'tree':      return createPineTree((p.diameter ?? 34) * 0.5, p.h ?? 52);
      case 'snowflake': return createSnowflakeMesh(p.diameter ?? 74, p.arms ?? 6, p.h ?? 8);
      case 'diamond':   return createDiamondMesh(p.diameter ?? 44, p.h ?? 48);
      case 'eyelet':    return createHollowCylinder((p.diameter ?? 18) * 0.5, (p.diameter ?? 18) * 0.24, p.h ?? 5, 28, 0, 0);
      case 'cup': {
        const rIn = (p.innerD ?? 39.8) * 0.5, rOut = rIn + (p.wall ?? 4.2), h = p.h ?? 16;
        const mb = new MeshBuilder();
        mb.append(createHollowCylinder(rOut, rIn, h, 40, 0, Math.max(3, Math.min(h - 3, p.floorH ?? 5.5))));
        mb.append(createHollowCylinder(rOut + 1.5, rIn + 0.2, 2.4, 40, h - 1.8, 0));
        return mb.finalize(true, true);
      }
      case 'wreath':     return createWreathBaseMesh(p);
      case 'vase':       return createVaseMesh(p);
      case 'lamp':       return createLampShadeMesh(p, extraGrid);
      case 'moebius':    return createMoebiusMesh(p);
      case 'plaque':     return createPlaqueMesh(p);
      case 'gear':       return createGearMesh(p);
      case 'organizer':  return createOrganizerMesh(p);
      case 'phonestand': return createPhoneStandMesh(p);
      case 'planter':    return createPlanterMesh(p);
      case 'cableclip':  return createCableClipMesh(p);
      case 'coaster':    return createCoasterMesh(p);
      case 'jewelry':    return createJewelryTrayMesh(p);
      case 'lithostand': return createCurvedLithoStand(p, extraGrid);
      case 'lathe':      return createLatheMesh(p.points, 56, p.wall ?? 3.4);
      case 'text':       return createFontText3D(p.text || 'JENNY 3D', p);
      case 'drawer-unit': return createSingleDrawerMesh(p.w ?? 38, p.d ?? 46, p.h ?? 34, p.wall ?? 2.2, p.handleStyle || 'knob');
      case 'cubby-unit':  return createCubbyBoxMesh(p.w ?? 42, p.d ?? 50, p.h ?? 38, p.wall ?? 2.8);
      case 'roof-gable':  return createGableRoofMesh(p.w ?? 140, p.d ?? 64, p.h ?? 48, p.overhang ?? 8);
      case 'knob':        return createKnobMesh(p.diameter ?? 14, p.h ?? 11);
      case 'dovetail':    return createDovetailConnectorMesh(p.w ?? 26, p.d ?? 16, p.h ?? 10);
      case 'window-arch': return createArchedWindowMesh(p.w ?? 22, p.d ?? 18, p.h ?? 30);
      case 'vector':      return createVectorExtrudeMesh(p.points || VECTOR_SHAPE_PRESETS.heart, p);
      /* --- v6 PRO Technical & Sculptural Shapes (10 New = 40 Total!) --- */
      case 'bolt':        return createHelicalBoltMesh(p);
      case 'nut':         return createHexNutMesh(p);
      case 'lbracket':    return createLBracketMesh(p);
      case 'tslot':       return createTSlotRailMesh(p);
      case 'elbow':       return createPipeElbowMesh(p);
      case 'capsule':     return createCapsuleMesh(p);
      case 'octa':        return createOctahedronMesh(p);
      case 'torusknot':   return createTorusKnotMesh(p);
      case 'spring':      return createHelixSpringMesh(p);
      case 'frame':       return createPictureFrameMesh(p);
      /* --- v6 PRO Engineering & Atelier Generators (4 New = 24 Total!) --- */
      case 'threadjar':   return createThreadedJarMesh(p);
      case 'gridfinity':  return createGridfinityBinMesh(p);
      case 'displaystand':return createDisplayStandMesh(p);
      case 'heightmap':
        return (extraGrid && extraGrid.data)
          ? createMeshFromLuminance(extraGrid.data, extraGrid.w, extraGrid.h, p)
          : createStar((p.sizeMm ?? 64) * 0.5, (p.sizeMm ?? 64) * 0.22, 5, p.depthH ?? 6, 1.0);
      default:           return createBox(42, 42, 26);
    }
  }

  /* ========================================================================
     13A. v6 PRO Engineering & Sculptural Parametric Mesh Generators
     ======================================================================== */
  function createHelicalBoltMesh(p = {}) {
    const r = (p.diameter ?? 22) * 0.5;
    const h = p.h ?? 48;
    const headH = Math.max(5, p.headH ?? Math.round(r * 0.72));
    const pitch = Math.max(2.0, p.pitch ?? 4.0);
    const depth = Math.min(r * 0.26, pitch * 0.42);
    const mb = new MeshBuilder();
    // Hex bolt head at Z=0
    mb.append(createCylinder(r * 1.62, r * 1.62, headH, 6, 0));
    // Chamfered helical threaded shaft from Z=headH to Z=h
    const segs = 32, zSteps = Math.max(18, Math.round(((h - headH) / pitch) * 8));
    const evalR = (ang, z) => {
      const t = (z - headH) / Math.max(1, h - headH);
      const fade = Math.min(1, t * 8, (1 - t) * 7);
      const ph = ((z - headH) / pitch + ang / (Math.PI * 2)) % 1;
      const tri = 1 - Math.abs(ph * 2 - 1); // symmetric ISO-like 60° triangular thread
      return r - depth * (1 - tri) * fade;
    };
    const shaft = new MeshBuilder();
    for (let iz = 0; iz < zSteps; iz++) {
      const z0 = headH + (iz / zSteps) * (h - headH);
      const z1 = headH + ((iz + 1) / zSteps) * (h - headH);
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const r00 = evalR(a0, z0), r10 = evalR(a1, z0), r11 = evalR(a1, z1), r01 = evalR(a0, z1);
        shaft.addQuad(
          [Math.cos(a0) * r00, Math.sin(a0) * r00, z0],
          [Math.cos(a1) * r10, Math.sin(a1) * r10, z0],
          [Math.cos(a1) * r11, Math.sin(a1) * r11, z1],
          [Math.cos(a0) * r01, Math.sin(a0) * r01, z1],
        );
      }
    }
    // Cap top of bolt shaft
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      shaft.addTri([0, 0, h], [Math.cos(a0) * r, Math.sin(a0) * r, h], [Math.cos(a1) * r, Math.sin(a1) * r, h]);
    }
    mb.append(shaft.finalize(false, true));
    return mb.finalize(true, false);
  }

  function createHexNutMesh(p = {}) {
    const outerR = (p.diameter ?? 36) * 0.5;
    const innerR = Math.min(outerR * 0.72, (p.bore ?? 20) * 0.5);
    const h = p.h ?? 14;
    const mb = new MeshBuilder();
    mb.append(createHollowCylinder(outerR, innerR, h, 6, 0, 0));
    // Internal smooth circular chamfer collars
    mb.append(createHollowCylinder(innerR + 1.8, innerR, 2.2, 28, 0, 0));
    mb.append(createHollowCylinder(innerR + 1.8, innerR, 2.2, 28, h - 2.2, 0));
    return mb.finalize(true, false);
  }

  function createLBracketMesh(p = {}) {
    const w = p.w ?? 64, d = p.d ?? 34, h = p.h ?? 58, t = Math.max(3, p.thick ?? 6.5);
    const mb = new MeshBuilder();
    // Base horizontal arm + vertical arm
    mb.append(createBox(w, d, t, 0), [0, 0, 0]);
    mb.append(createBox(t, d, h, 0), [-w * 0.5 + t * 0.5, 0, 0]);
    // Dual triangular structural gusset ribs
    const ribW = w * 0.52, ribH = h * 0.56, ribT = Math.max(2.6, t * 0.55);
    [-d * 0.36, d * 0.36].forEach((ry) => {
      const rm = new MeshBuilder();
      const x0 = -w * 0.5 + t, x1 = x0 + ribW, z0 = t, z1 = Math.min(h - 2, t + ribH);
      const y0 = ry - ribT * 0.5, y1 = ry + ribT * 0.5;
      rm.addTri([x0, y0, z0], [x1, y0, z0], [x0, y0, z1]);
      rm.addTri([x0, y1, z0], [x0, y1, z1], [x1, y1, z0]);
      rm.addQuad([x1, y0, z0], [x1, y1, z0], [x0, y1, z1], [x0, y0, z1]);
      mb.append(rm.finalize(false, false));
    });
    return mb.finalize(true, false);
  }

  function createTSlotRailMesh(p = {}) {
    const s = p.size ?? 24, len = p.h ?? 110;
    const mb = new MeshBuilder();
    const core = s * 0.44, fl = s * 0.24;
    mb.append(createBox(core, core, len, 0));
    mb.append(createBox(s, fl, len, 0), [0, s * 0.5 - fl * 0.5, 0]);
    mb.append(createBox(s, fl, len, 0), [0, -(s * 0.5 - fl * 0.5), 0]);
    mb.append(createBox(fl, s, len, 0), [s * 0.5 - fl * 0.5, 0, 0]);
    mb.append(createBox(fl, s, len, 0), [-(s * 0.5 - fl * 0.5), 0, 0]);
    return mb.finalize(true, false);
  }

  function createPipeElbowMesh(p = {}) {
    const bendR = p.radius ?? 32;
    const tubeR = (p.diameter ?? 26) * 0.5;
    const wall = Math.min(tubeR * 0.45, p.wall ?? 3.6);
    const rIn = Math.max(2, tubeR - wall);
    const arcSegs = 22, radSegs = 24;
    const mb = new MeshBuilder();
    const pt = (u, v, rad) => {
      const a = u * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const cv = Math.cos(v), sv = Math.sin(v);
      const rr = bendR + cv * rad;
      return [rr * ca - bendR, sv * rad, rr * sa + tubeR];
    };
    for (let i = 0; i < arcSegs; i++) {
      const u0 = i / arcSegs, u1 = (i + 1) / arcSegs;
      for (let j = 0; j < radSegs; j++) {
        const v0 = (j / radSegs) * Math.PI * 2, v1 = ((j + 1) / radSegs) * Math.PI * 2;
        mb.addQuad(pt(u0, v0, tubeR), pt(u1, v0, tubeR), pt(u1, v1, tubeR), pt(u0, v1, tubeR));
        mb.addQuad(pt(u0, v1, rIn), pt(u1, v1, rIn), pt(u1, v0, rIn), pt(u0, v0, rIn));
      }
    }
    for (let j = 0; j < radSegs; j++) {
      const v0 = (j / radSegs) * Math.PI * 2, v1 = ((j + 1) / radSegs) * Math.PI * 2;
      mb.addQuad(pt(0, v1, tubeR), pt(0, v0, tubeR), pt(0, v0, rIn), pt(0, v1, rIn));
      mb.addQuad(pt(1, v0, tubeR), pt(1, v1, tubeR), pt(1, v1, rIn), pt(1, v0, rIn));
    }
    return mb.finalize(true, true);
  }

  function createCapsuleMesh(p = {}) {
    const r = (p.diameter ?? 34) * 0.5;
    const cylH = Math.max(4, (p.h ?? 76) - r * 2);
    const segs = 32, rings = 10;
    const mb = new MeshBuilder();
    mb.append(createCylinder(r, r, cylH, segs, r));
    const addHemi = (zCenter, sign) => {
      for (let ir = 0; ir < rings; ir++) {
        const p0 = (ir / rings) * Math.PI * 0.5, p1 = ((ir + 1) / rings) * Math.PI * 0.5;
        const r0 = Math.cos(p0) * r, r1 = Math.cos(p1) * r;
        const z0 = zCenter + sign * Math.sin(p0) * r, z1 = zCenter + sign * Math.sin(p1) * r;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          const q0 = [Math.cos(a0) * r0, Math.sin(a0) * r0, z0];
          const q1 = [Math.cos(a1) * r0, Math.sin(a1) * r0, z0];
          const q2 = [Math.cos(a1) * r1, Math.sin(a1) * r1, z1];
          const q3 = [Math.cos(a0) * r1, Math.sin(a0) * r1, z1];
          if (sign > 0) mb.addQuad(q0, q1, q2, q3); else mb.addQuad(q3, q2, q1, q0);
        }
      }
    };
    addHemi(r + cylH, 1);
    addHemi(r, -1);
    return mb.finalize(true, true);
  }

  function createOctahedronMesh(p = {}) {
    const r = (p.diameter ?? 52) * 0.5, h = p.h ?? 64, mid = h * 0.5;
    const mb = new MeshBuilder();
    const top = [0, 0, h], bot = [0, 0, 0];
    const sides = Math.max(4, Math.round(p.sides ?? 6));
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2, a1 = ((i + 1) / sides) * Math.PI * 2;
      const p0 = [Math.cos(a0) * r, Math.sin(a0) * r, mid];
      const p1 = [Math.cos(a1) * r, Math.sin(a1) * r, mid];
      mb.addTri(p0, p1, top);
      mb.addTri(p1, p0, bot);
    }
    return mb.finalize(true, false);
  }

  function createTorusKnotMesh(p = {}) {
    const R = (p.diameter ?? 78) * 0.32;
    const tube = Math.max(3, p.tube ?? 7.5);
    const kp = Math.round(p.p ?? 2), kq = Math.round(p.q ?? 3);
    const uSegs = 96, vSegs = 14;
    const evalC = (t) => {
      const ct = Math.cos(kq * t), st = Math.sin(kq * t);
      const r = R * (1 + 0.42 * ct);
      return [r * Math.cos(kp * t), r * Math.sin(kp * t), R * 0.52 * st];
    };
    const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    const rings = [];
    for (let i = 0; i <= uSegs; i++) {
      const t = (i / uSegs) * Math.PI * 2;
      const c = evalC(t), c2 = evalC(t + 0.01);
      const T = norm3([c2[0] - c[0], c2[1] - c[1], c2[2] - c[2]]);
      const up = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      const B = norm3(cross(T, up)), N = cross(B, T);
      const ring = [];
      for (let j = 0; j < vSegs; j++) {
        const a = (j / vSegs) * Math.PI * 2, ca = Math.cos(a) * tube, sa = Math.sin(a) * tube;
        ring.push([c[0] + N[0] * ca + B[0] * sa, c[1] + N[1] * ca + B[1] * sa, c[2] + N[2] * ca + B[2] * sa]);
      }
      rings.push(ring);
    }
    const mb = new MeshBuilder();
    for (let i = 0; i < uSegs; i++) {
      for (let j = 0; j < vSegs; j++) {
        const jn = (j + 1) % vSegs;
        mb.addQuad(rings[i][j], rings[i + 1][j], rings[i + 1][jn], rings[i][jn]);
      }
    }
    return mb.finalize(true, true);
  }

  function createHelixSpringMesh(p = {}) {
    const R = (p.diameter ?? 46) * 0.5;
    const wire = Math.max(2, (p.wire ?? 6) * 0.5);
    const turns = Math.max(2, p.turns ?? 5);
    const h = p.h ?? 68;
    const uSegs = Math.round(turns * 24), vSegs = 12;
    const rings = [];
    const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
    const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    for (let i = 0; i <= uSegs; i++) {
      const f = i / uSegs, a = f * turns * Math.PI * 2;
      const c = [Math.cos(a) * R, Math.sin(a) * R, wire + f * (h - wire * 2)];
      const T = norm3([-Math.sin(a) * R, Math.cos(a) * R, (h - wire * 2) / (turns * Math.PI * 2)]);
      const N = norm3([-Math.cos(a), -Math.sin(a), 0]);
      const B = cross(T, N);
      const ring = [];
      for (let j = 0; j < vSegs; j++) {
        const va = (j / vSegs) * Math.PI * 2, cv = Math.cos(va) * wire, sv = Math.sin(va) * wire;
        ring.push([c[0] + N[0] * cv + B[0] * sv, c[1] + N[1] * cv + B[1] * sv, c[2] + N[2] * cv + B[2] * sv]);
      }
      rings.push(ring);
    }
    const mb = new MeshBuilder();
    for (let i = 0; i < uSegs; i++) {
      for (let j = 0; j < vSegs; j++) {
        const jn = (j + 1) % vSegs;
        mb.addQuad(rings[i][j], rings[i + 1][j], rings[i + 1][jn], rings[i][jn]);
      }
    }
    return mb.finalize(true, true);
  }

  function createPictureFrameMesh(p = {}) {
    const w = p.w ?? 116, d = p.d ?? 148, border = Math.max(8, p.border ?? 16), h = p.h ?? 14;
    const mb = new MeshBuilder();
    mb.append(createBox(w, border, h, 0), [0, d * 0.5 - border * 0.5, 0]);
    mb.append(createBox(w, border, h, 0), [0, -(d * 0.5 - border * 0.5), 0]);
    mb.append(createBox(border, d - border * 2, h, 0), [-(w * 0.5 - border * 0.5), 0, 0]);
    mb.append(createBox(border, d - border * 2, h, 0), [w * 0.5 - border * 0.5, 0, 0]);
    // Stepped inner gold-style molding lip
    const iw = w - border * 1.65, id = d - border * 1.65, lip = 4;
    mb.append(createBox(iw, lip, h * 0.55, 0), [0, id * 0.5 - lip * 0.5, 0]);
    mb.append(createBox(iw, lip, h * 0.55, 0), [0, -(id * 0.5 - lip * 0.5), 0]);
    mb.append(createBox(lip, id, h * 0.55, 0), [-(iw * 0.5 - lip * 0.5), 0, 0]);
    mb.append(createBox(lip, id, h * 0.55, 0), [iw * 0.5 - lip * 0.5, 0, 0]);
    return mb.finalize(true, false);
  }

  function createThreadedJarMesh(p = {}) {
    const r = (p.diameter ?? 78) * 0.5;
    const h = p.h ?? 74;
    const wall = Math.max(2.6, p.wall ?? 3.6);
    const isLid = !!p.isLid;
    const mb = new MeshBuilder();
    if (isLid) {
      const lidH = Math.max(14, p.lidH ?? 20);
      const segs = 48;
      // Knurled grip rim around lid
      mb.append(createHollowCylinder(r + 3.2, r - 0.6, lidH, segs, 0, 4.0));
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        mb.append(createCylinder(1.6, 1.6, lidH - 2, 8, 1), [Math.cos(a) * (r + 3.2), Math.sin(a) * (r + 3.2), 0]);
      }
      return mb.finalize(true, true);
    }
    const neckH = 14, bodyH = Math.max(24, h - neckH);
    mb.append(createHollowCylinder(r, r - wall, bodyH, 48, 0, 3.6));
    mb.append(createHollowCylinder(r - 1.4, r - wall, neckH, 48, bodyH, 0));
    // Helical external screw threads on top neck
    const pitch = 3.8, segs = 40, zSteps = 16;
    const tm = new MeshBuilder();
    for (let iz = 0; iz < zSteps; iz++) {
      const z0 = bodyH + 1 + (iz / zSteps) * (neckH - 2);
      const z1 = bodyH + 1 + ((iz + 1) / zSteps) * (neckH - 2);
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const th = (a, z) => {
          const ph = ((z - bodyH) / pitch + a / (Math.PI * 2)) % 1;
          return (r - 1.4) + (1 - Math.abs(ph * 2 - 1)) * 1.9;
        };
        const r00 = th(a0, z0), r10 = th(a1, z0), r11 = th(a1, z1), r01 = th(a0, z1);
        tm.addQuad([Math.cos(a0)*r00, Math.sin(a0)*r00, z0], [Math.cos(a1)*r10, Math.sin(a1)*r10, z0], [Math.cos(a1)*r11, Math.sin(a1)*r11, z1], [Math.cos(a0)*r01, Math.sin(a0)*r01, z1]);
      }
    }
    mb.append(tm.finalize(false, true));
    return mb.finalize(true, true);
  }

  function createGridfinityBinMesh(p = {}) {
    const ux = Math.max(1, Math.min(5, Math.round(p.ux ?? 2)));
    const uy = Math.max(1, Math.min(5, Math.round(p.uy ?? 2)));
    const h = Math.max(21, p.h ?? 42);
    const cell = 42, w = ux * cell - 0.5, d = uy * cell - 0.5, baseH = 5.4, wall = p.wall ?? 2.4;
    const mb = new MeshBuilder();
    // Modular 42×42mm Gridfinity feet grid
    for (let ix = 0; ix < ux; ix++) {
      for (let iy = 0; iy < uy; iy++) {
        const fx = (ix - (ux - 1) * 0.5) * cell;
        const fy = (iy - (uy - 1) * 0.5) * cell;
        mb.append(createRoundedBoxMesh(36.5, 36.5, baseH, 3.5), [fx, fy, 0]);
      }
    }
    // Hollow body + top stacking lip
    mb.append(createHollowBox(w, d, h - baseH, wall, 3.0), [0, 0, baseH]);
    // Optional internal compartments
    const divs = Math.max(1, Math.min(4, Math.round(p.divs ?? ux)));
    for (let c = 1; c < divs; c++) {
      const dx = -w * 0.5 + (c / divs) * w;
      mb.append(createBox(1.8, d - wall * 1.8, h - baseH - 4, 0), [dx, 0, baseH + 2]);
    }
    // Front label shelf tab
    if (p.labelShelf !== false) {
      mb.append(createBox(w - wall * 2, 10, 2.2, 0), [0, -d * 0.5 + wall + 5, h - 4]);
    }
    return mb.finalize(true, false);
  }

  function createDisplayStandMesh(p = {}) {
    const tiers = Math.max(2, Math.min(5, Math.round(p.tiers ?? 3)));
    const w = p.w ?? 168, stepD = p.stepD ?? 36, stepH = p.stepH ?? 24;
    const round = p.shape === 'round';
    const mb = new MeshBuilder();
    if (round) {
      const maxR = w * 0.5;
      for (let i = 0; i < tiers; i++) {
        const r = maxR * (1 - i * (0.62 / tiers));
        mb.append(createCylinder(r, r, stepH, 48, i * stepH));
      }
      return mb.finalize(true, true);
    }
    const totalD = tiers * stepD;
    for (let i = 0; i < tiers; i++) {
      const th = (i + 1) * stepH;
      const cy = -totalD * 0.5 + (i + 0.5) * stepD;
      mb.append(createRoundedBoxMesh(w, stepD + 1.2, th, 4), [0, cy, 0]);
    }
    return mb.finalize(true, false);
  }

  /* ========================================================================
     13B. Complex Functional Assemblies: Adventskalender, Drawer Chest,
          Gift Box w/ Lid & Bow, LED Light House & Snap Building Blocks
     ======================================================================== */
  /* Crisp Low-Poly Bold 3D Digits (0-9) Oriented on Front (-Y) Plane for 24 Drawers */
  const DIGIT_SEGS = {
    '0': [[0,0,1,0],[1,0,1,2],[1,2,0,2],[0,2,0,0]],
    '1': [[0.65,0,0.65,2],[0.35,1.65,0.65,2]],
    '2': [[0,2,1,2],[1,2,1,1],[1,1,0,1],[0,1,0,0],[0,0,1,0]],
    '3': [[0,2,1,2],[1,2,1,0],[0,0,1,0],[0.2,1,1,1]],
    '4': [[0,2,0,1],[0,1,1,1],[1,2,1,0]],
    '5': [[1,2,0,2],[0,2,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],
    '6': [[1,2,0,2],[0,2,0,0],[0,0,1,0],[1,0,1,1],[1,1,0,1]],
    '7': [[0,2,1,2],[1,2,0.4,0]],
    '8': [[0,0,1,0],[1,0,1,2],[1,2,0,2],[0,2,0,0],[0,1,1,1]],
    '9': [[0,0,1,0],[1,0,1,2],[1,2,0,2],[0,2,0,1],[0,1,1,1]],
  };

  function appendFrontDigits(mb, numStr, cx, frontY, cz, hMm = 9.5, depthMm = 1.8) {
    const s = String(numStr);
    const dw = hMm * 0.52, gap = hMm * 0.20, thick = Math.max(1.15, hMm * 0.16);
    const totalW = s.length * dw + (s.length - 1) * gap;
    const startX = cx - totalW * 0.5;
    for (let ci = 0; ci < s.length; ci++) {
      const segs = DIGIT_SEGS[s[ci]];
      if (!segs) continue;
      const ox = startX + ci * (dw + gap);
      const oz = cz - hMm * 0.5;
      for (const [x0, y0, x1, y1] of segs) {
        const ax = ox + x0 * dw, az = oz + (y0 * 0.5) * hMm;
        const bx = ox + x1 * dw, bz = oz + (y1 * 0.5) * hMm;
        const dx = bx - ax, dz = bz - az;
        const len = Math.hypot(dx, dz);
        if (len < 0.1) continue;
        const nx = (-dz / len) * (thick * 0.5), nz = (dx / len) * (thick * 0.5);
        const ex = (dx / len) * (thick * 0.42), ez = (dz / len) * (thick * 0.42);
        const p0 = [ax - ex + nx, az - ez + nz], p1 = [ax - ex - nx, az - ez - nz];
        const p2 = [bx + ex - nx, bz + ez - nz], p3 = [bx + ex + nx, bz + ez + nz];
        const yB = frontY + 0.25, yF = frontY - depthMm;
        // Front face (-Y), Back face (+Y), and 4 side walls
        mb.addQuad([p0[0], yF, p0[1]], [p3[0], yF, p3[1]], [p2[0], yF, p2[1]], [p1[0], yF, p1[1]]);
        mb.addQuad([p0[0], yB, p0[1]], [p1[0], yB, p1[1]], [p2[0], yB, p2[1]], [p3[0], yB, p3[1]]);
        const loop = [p0, p1, p2, p3];
        for (let k = 0; k < 4; k++) {
          const a = loop[k], b = loop[(k + 1) % 4];
          mb.addQuad([a[0], yB, a[1]], [a[0], yF, a[1]], [b[0], yF, b[1]], [b[0], yB, b[1]]);
        }
      }
    }
  }

  function appendFrontHandle(mb, style, cx, frontY, cz, size = 7.5) {
    if (style === 'slot') {
      mb.append(createBox(size * 1.9, 2.4, 2.6, 0), [cx, frontY - 1.1, cz - 1.3]);
      return;
    }
    if (style === 'star') {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? size * 0.65 : size * 0.28;
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
        pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      }
      const yB = frontY + 0.3, yF = frontY - 5.2;
      const cB = [cx, yB, cz], cF = [cx, yF, cz];
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
        mb.addTri(cF, [p0[0], yF, p0[1]], [p1[0], yF, p1[1]]);
        mb.addTri(cB, [p1[0], yB, p1[1]], [p0[0], yB, p0[1]]);
        mb.addQuad([p0[0], yB, p0[1]], [p0[0], yF, p0[1]], [p1[0], yF, p1[1]], [p1[0], yB, p1[1]]);
      }
      return;
    }
    // Classic turned ergonomic drawer knob (stem + round cap protruding along -Y)
    const segs = 12, rStem = size * 0.26, rCap = size * 0.54;
    const rings = [
      [frontY + 0.3, rStem],
      [frontY - 2.6, rStem],
      [frontY - 4.4, rCap],
      [frontY - 6.6, rCap * 0.85],
    ];
    for (let ri = 0; ri < rings.length - 1; ri++) {
      const [y0, r0] = rings[ri], [y1, r1] = rings[ri + 1];
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        mb.addQuad(
          [cx + Math.cos(a0) * r0, y0, cz + Math.sin(a0) * r0],
          [cx + Math.cos(a0) * r1, y1, cz + Math.sin(a0) * r1],
          [cx + Math.cos(a1) * r1, y1, cz + Math.sin(a1) * r1],
          [cx + Math.cos(a1) * r0, y0, cz + Math.sin(a1) * r0]
        );
      }
    }
    const [yT, rT] = rings[rings.length - 1];
    const cFront = [cx, yT - 0.5, cz];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      mb.addTri(cFront, [cx + Math.cos(a0) * rT, yT, cz + Math.sin(a0) * rT], [cx + Math.cos(a1) * rT, yT, cz + Math.sin(a1) * rT]);
    }
  }

  /* Snap-Together Functional Building Blocks */
  function createSingleDrawerMesh(w = 38, d = 46, h = 34, wall = 2.2, handleStyle = 'knob') {
    const mb = new MeshBuilder();
    mb.append(createHollowBox(w, d, h, wall, 2.2));
    // Crisp overlapping faceplate on -Y front
    mb.append(createBox(w + 2.4, 2.6, h + 1.8, -0.4), [0, -d * 0.5 - 0.9, 0]);
    appendFrontHandle(mb, handleStyle, 0, -d * 0.5 - 2.2, h * 0.5, Math.min(8, h * 0.25));
    return mb.finalize();
  }

  function createCubbyBoxMesh(w = 42, d = 50, h = 38, wall = 2.8) {
    // Open-front cabinet cubby (back wall + floor + ceiling + left + right)
    const mb = new MeshBuilder();
    mb.append(createBox(w, d, wall, 0));
    mb.append(createBox(w, d, wall, h - wall));
    mb.append(createBox(wall, d, h, 0), [-w * 0.5 + wall * 0.5, 0, 0]);
    mb.append(createBox(wall, d, h, 0), [w * 0.5 - wall * 0.5, 0, 0]);
    mb.append(createBox(w, wall, h, 0), [0, d * 0.5 - wall * 0.5, 0]);
    return mb.finalize();
  }

  function createGableRoofMesh(w = 140, d = 64, h = 48, overhang = 8) {
    const mb = new MeshBuilder();
    const hw = w * 0.5 + overhang, hd = d * 0.5 + overhang * 0.6;
    const thick = 5.5;
    const L0 = [-hw, -hd, 0], L1 = [-hw, hd, 0], T0 = [0, -hd, h], T1 = [0, hd, h], R0 = [hw, -hd, 0], R1 = [hw, hd, 0];
    const l0 = [-hw, -hd, thick], l1 = [-hw, hd, thick], t0 = [0, -hd, h + thick], t1 = [0, hd, h + thick], r0 = [hw, -hd, thick], r1 = [hw, hd, thick];
    // Left roof slope (outer & inner)
    mb.addQuad(l0, l1, t1, t0); mb.addQuad(L1, L0, T0, T1);
    mb.addQuad(L0, l0, t0, T0); mb.addQuad(l1, L1, T1, t1); mb.addQuad(L0, L1, l1, l0);
    // Right roof slope (outer & inner)
    mb.addQuad(t0, t1, r1, r0); mb.addQuad(T1, T0, R0, R1);
    mb.addQuad(T0, t0, r0, R0); mb.addQuad(t1, T1, R1, r1); mb.addQuad(r0, r1, R1, R0);
    return mb.finalize();
  }

  function createKnobMesh(diameter = 14, h = 11) {
    return createLatheMesh([[diameter * 0.24, 0], [diameter * 0.22, h * 0.42], [diameter * 0.5, h * 0.72], [diameter * 0.44, h * 0.94], [diameter * 0.12, h]], 32, 0);
  }

  function createDovetailConnectorMesh(w = 26, d = 16, h = 10) {
    const hw = w * 0.5, hd = d * 0.5;
    const pts = [[-hw, -hd], [hw, -hd], [hw * 0.65, 0], [hw, hd], [-hw, hd], [-hw * 0.65, 0]];
    return createStarFanPrism(pts, 0, h, [0, 0], 0.4);
  }

  function createArchedWindowMesh(w = 22, d = 18, h = 30) {
    const hw = w * 0.5, archR = hw, straightH = Math.max(6, h - archR);
    const pts = [[-hw, 0], [hw, 0], [hw, straightH]];
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      pts.push([Math.cos(a) * archR, straightH + Math.sin(a) * archR]);
    }
    const mb = new MeshBuilder();
    const y0 = -d * 0.5, y1 = d * 0.5;
    const c0 = [0, y0, straightH * 0.5], c1 = [0, y1, straightH * 0.5];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
      mb.addTri(c0, [p1[0], y0, p1[1]], [p0[0], y0, p0[1]]);
      mb.addTri(c1, [p0[0], y1, p0[1]], [p1[0], y1, p1[1]]);
      mb.addQuad([p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]]);
    }
    return mb.finalize(true, false);
  }

  /* Full Parametric Adventskalender & Schubladen-Kommode Assembly Builder! */
  function buildAdventskalenderAssembly(opts = {}) {
    const style = opts.style || 'baum';       // 'baum' | 'haus' | 'kommode'
    const count = opts.count ?? 24;           // 24 | 12 | 4
    const cell = opts.cellSize ?? (count === 24 ? 29 : count === 12 ? 38 : 52);
    const depth = opts.depth ?? 46;
    const handleStyle = opts.handleStyle || 'knob'; // 'knob' | 'star' | 'slot'
    const openPct = opts.openPct ?? 22;       // 0..100% live drawer pullout preview!
    const wall = 2.4;
    const showNumbers = opts.showNumbers !== false;
    const colFrame = opts.colFrame || (style === 'baum' ? 'emerald' : style === 'haus' ? 'terracotta' : 'pearl');
    const colA = opts.colA || 'pearl';
    const colB = opts.colB || (style === 'baum' ? 'magenta' : style === 'haus' ? 'emerald' : 'terracotta');
    const colAcc = opts.colAcc || 'gold';

    // Determine exact row layout from bottom to top
    let rowCounts;
    if (style === 'baum') {
      if (count <= 4) rowCounts = [2, 1, 1];
      else if (count <= 12) rowCounts = [4, 3, 2, 2, 1];
      else rowCounts = [6, 5, 4, 4, 3, 2]; // 6+5+4+4+3+2 = 24 exact Christmas Tree silhouette!
    } else {
      if (count <= 4) rowCounts = [2, 2];
      else if (count <= 12) rowCounts = [4, 4, 4];
      else rowCounts = [4, 4, 4, 4, 4, 4]; // 4×6 = 24 exact Advent cabinet/house!
    }

    const baseZ = style === 'baum' ? 12 : 5;
    const pitch = cell + wall;
    const frameMb = new MeshBuilder();
    const drawersAMb = new MeshBuilder();
    const drawersBMb = new MeshBuilder();
    const accMb = new MeshBuilder();

    // Base plinth or tree trunk pedestal
    if (style === 'baum') {
      const trunkW = Math.max(44, cell * 1.6);
      frameMb.append(createRoundedBoxMesh(trunkW, depth + 4, baseZ, 5), [0, 0, 0]);
      frameMb.append(createRoundedBoxMesh(rowCounts[0] * pitch + 8, depth + 8, 4.5, 5), [0, 0, 0]);
    } else {
      const totW = rowCounts[0] * pitch + wall + 6;
      frameMb.append(createRoundedBoxMesh(totW, depth + 6, baseZ, 4), [0, 0, 0]);
    }

    const cells = [];
    let num = 1;
    // Assign numbers cleanly bottom-to-top (1..24)
    for (let r = 0; r < rowCounts.length; r++) {
      const nCols = rowCounts[r];
      const rowW = nCols * pitch + wall;
      const zBot = baseZ + r * pitch;
      // Cabinet floor, ceiling, outer/inner vertical walls & back panel for this row
      frameMb.append(createBox(rowW, depth, wall, zBot));
      frameMb.append(createBox(rowW, depth, wall, zBot + pitch));
      frameMb.append(createBox(rowW, wall, pitch + wall, zBot), [0, depth * 0.5 - wall * 0.5, 0]);
      for (let c = 0; c <= nCols; c++) {
        const vx = -rowW * 0.5 + wall * 0.5 + c * pitch;
        frameMb.append(createBox(wall, depth, pitch + wall, zBot), [vx, 0, 0]);
      }
      for (let c = 0; c < nCols; c++) {
        const cx = -rowW * 0.5 + wall + c * pitch + cell * 0.5;
        const cz = zBot + wall + cell * 0.5;
        cells.push({ cx, cz, r, c, num: num++ });
      }
    }

    // Build all real hollow sliding drawers + knobs + raised 3D numbers!
    const tol = 0.75; // Bambu Lab X2D smooth sliding tolerance
    const dw = cell - tol * 2, dh = cell - tol * 2, dd = depth - 4.0;
    const maxSlide = depth * 0.62;

    cells.forEach((cl, idx) => {
      // Stagger open drawer slightly when openPct > 0 so it looks alive & architectural!
      const stagger = openPct > 0 ? ((idx % 5 === 1 || idx % 7 === 0) ? 1.0 : (idx % 3 === 0 ? 0.45 : 0.12)) : 0;
      const pullY = -(maxSlide * (openPct / 100) * stagger);
      const yCenter = -1.2 + pullY;
      const frontFaceY = yCenter - dd * 0.5 - 2.0;

      const targetMb = ((cl.r + cl.c) % 2 === 0) ? drawersAMb : drawersBMb;
      // Real hollow drawer box + sleek front plate
      targetMb.append(createHollowBox(dw, dd, dh, 2.0, 2.0), [cl.cx, yCenter, cl.cz - dh * 0.5]);
      targetMb.append(createBox(cell - 0.8, 2.2, cell - 0.8, 0), [cl.cx, frontFaceY + 1.0, cl.cz - (cell - 0.8) * 0.5]);

      // Knob/handle + raised 3D number on front face
      appendFrontHandle(accMb, handleStyle, cl.cx, frontFaceY, cl.cz - cell * 0.17, Math.min(7.0, cell * 0.21));
      if (showNumbers) {
        appendFrontDigits(accMb, cl.num, cl.cx, frontFaceY, cl.cz + cell * 0.21, Math.min(10.0, cell * 0.27), 1.8);
      }
    });

    const topZ = baseZ + rowCounts.length * pitch + wall;
    const parts = [];
    const mkStatic = (name, mesh, filament, role) => ({
      id: `cal-${role}-${Date.now().toString(36).slice(-3)}`,
      name, kind: 'mesh-static', assemblyType: 'adventskalender', assemblyRole: role,
      assemblyCfg: { style, count, cellSize: cell, depth, handleStyle, openPct, showNumbers },
      params: {}, mods: { twist: 0, taper: 0, bend: 0, wave: 0 },
      filament, visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      extraGrid: null, baseMesh: mesh, mesh,
    });

    parts.push(mkStatic(style === 'baum' ? 'Tannenbaum-Korpus' : style === 'haus' ? 'Weihnachtshaus-Korpus' : 'Advents-Kommode Korpus', frameMb.finalize(true, false), colFrame, 'frame'));
    parts.push(mkStatic(`Schubladen Set A (${Math.ceil(cells.length / 2)}× hohl)`, drawersAMb.finalize(true, false), colA, 'drawersA'));
    if (drawersBMb.verts.length) parts.push(mkStatic(`Schubladen Set B (${Math.floor(cells.length / 2)}× hohl)`, drawersBMb.finalize(true, false), colB, 'drawersB'));
    parts.push(mkStatic(showNumbers ? `Griffe & 3D-Zahlen 1–${cells.length}` : 'Schubladen-Griffe', accMb.finalize(true, false), colAcc, 'accents'));

    // Architectural Topper: Golden 3D Star for Tree OR Gable Roof + Chimney for House!
    if (style === 'baum') {
      const starMb = new MeshBuilder();
      const sPts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? cell * 0.62 : cell * 0.27;
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
        sPts.push([Math.cos(a) * r, topZ + cell * 0.54 + Math.sin(a) * r]);
      }
      const cF = [0, -6, topZ + cell * 0.54], cB = [0, 6, topZ + cell * 0.54];
      for (let i = 0; i < sPts.length; i++) {
        const p0 = sPts[i], p1 = sPts[(i + 1) % sPts.length];
        starMb.addTri(cF, [p0[0], -5, p0[1]], [p1[0], -5, p1[1]]);
        starMb.addTri(cB, [p1[0], 5, p1[1]], [p0[0], 5, p0[1]]);
        starMb.addQuad([p0[0], 5, p0[1]], [p0[0], -5, p0[1]], [p1[0], -5, p1[1]], [p1[0], 5, p1[1]]);
      }
      starMb.append(createCylinder(5, 3, 12, 16, topZ - 2));
      parts.push(mkStatic('3D-Tannenstern Spitze', starMb.finalize(true, false), colAcc, 'topper'));
    } else if (style === 'haus') {
      const topW = rowCounts[rowCounts.length - 1] * pitch + wall;
      const roofH = Math.round(topW * 0.34);
      const roofMb = new MeshBuilder();
      roofMb.append(createGableRoofMesh(topW, depth, roofH, 9), [0, 0, topZ - 1]);
      // Front & back gable triangle fills + cozy chimney
      const hw = topW * 0.5;
      roofMb.addTri([-hw, -depth * 0.5, topZ], [hw, -depth * 0.5, topZ], [0, -depth * 0.5, topZ + roofH]);
      roofMb.addTri([hw, depth * 0.5, topZ], [-hw, depth * 0.5, topZ], [0, depth * 0.5, topZ + roofH]);
      roofMb.append(createBox(16, 16, roofH * 0.70, topZ + roofH * 0.30), [hw * 0.48, 4, 0]);
      parts.push(mkStatic('Weihnachtsdach & Kamin', roofMb.finalize(true, false), opts.colRoof || 'magenta', 'topper'));
    }
    return parts;
  }

  /* Gift Box with Precision-Fit Removable Lid & Sculptural 3D Ribbon Bow */
  function buildGiftBoxAssembly(opts = {}) {
    const shape = opts.shape || 'square'; // 'square' | 'round'
    const size = opts.size ?? 108;
    const h = opts.h ?? 72;
    const lidLift = opts.lidLift ?? 22;   // lifts lid above box so user sees inside!
    const colBox = opts.colBox || 'pearl';
    const colLid = opts.colLid || 'magenta';
    const colBow = opts.colBow || 'gold';
    const wall = 3.2;

    const baseMesh = shape === 'round'
      ? createHollowCylinder(size * 0.5, size * 0.5 - wall, h, 56, 0, 3.6)
      : createHollowBox(size, size, h, wall, 3.6);

    const lidH = 20;
    const lidW = size + wall * 2 + 1.4; // +0.7mm smooth fit clearance per side
    const lidMb = new MeshBuilder();
    if (shape === 'round') {
      lidMb.append(createHollowCylinder(lidW * 0.5, size * 0.5 + 0.7, lidH, 56, 0, 0));
      lidMb.append(createCylinder(lidW * 0.5, lidW * 0.5, 3.4, 56, lidH - 3.4));
    } else {
      lidMb.append(createHollowBox(lidW, lidW, lidH, wall, 0.1));
      lidMb.append(createBox(lidW, lidW, 3.4, lidH - 3.4));
    }

    // 3D Ribbon Band + Sculpted Bow Loops on top of lid
    const bowMb = new MeshBuilder();
    const ribLen = shape === 'round' ? (lidW - 6) : (lidW + 1.2);
    bowMb.append(createBox(ribLen, 14, 2.2, lidH));
    bowMb.append(createBox(14, ribLen, 2.2, lidH));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const loop = createTorus(14, 4.2, 28, 14);
      bowMb.append(loop, [Math.cos(a) * 14, Math.sin(a) * 14, lidH + 2], a);
    }
    bowMb.append(createSphere(7.5, 20, 14), [0, 0, lidH + 1]);

    const lidZ = h - 10 + lidLift;
    const mk = (name, mesh, fil, pos, role) => ({
      id: `gift-${role}-${Date.now().toString(36).slice(-3)}`,
      name, kind: 'mesh-static', assemblyType: 'giftbox', assemblyRole: role,
      assemblyCfg: { shape, size, h, lidLift },
      params: {}, mods: { twist: 0, taper: 0, bend: 0, wave: 0 },
      filament: fil, visible: true, isHole: false, pos, rot: [0, 0, 0], scale: [1, 1, 1],
      extraGrid: null, baseMesh: mesh, mesh,
    });
    return [
      mk('Geschenkbox Unterteil (hohl)', baseMesh, colBox, [0, 0, 0], 'base'),
      mk('Passgenauer Deckel (+0,7 mm Spiel)', lidMb.finalize(true, shape === 'round'), colLid, [0, 0, lidZ], 'lid'),
      mk('3D-Geschenkschleife', bowMb.finalize(true, true), colBow, [0, 0, lidZ], 'bow'),
    ];
  }

  /* LED Light House (Weihnachtsdorf) with REAL Open Cutout Windows & Doorway! */
  function buildLightHouseAssembly(opts = {}) {
    const w = opts.w ?? 86, d = opts.d ?? 76, wallH = opts.wallH ?? 92, roofH = opts.roofH ?? 52;
    const t = 4.2;
    const hw = w * 0.5, hd = d * 0.5;
    const wallsMb = new MeshBuilder();

    // Helper: wall along X with proportional real open doorway & 2 upper windows!
    const doorW = Math.round(w * 0.25), doorH = Math.round(wallH * 0.41);
    const midBandH = Math.round(wallH * 0.14);
    const winZ = doorH + midBandH;
    const winH = Math.round(wallH * 0.24);
    const topBandH = Math.max(8, wallH - (winZ + winH));
    const winW = Math.round(w * 0.20);
    const edgeW = Math.max(8, Math.round(w * 0.15));
    const centerPillarW = Math.max(8, w - edgeW * 2 - winW * 2);

    const addFrontWall = (yPos) => {
      const sideW = (w - doorW) * 0.5;
      wallsMb.append(createBox(sideW, t, doorH, 0), [-hw + sideW * 0.5, yPos, 0]);
      wallsMb.append(createBox(sideW, t, doorH, 0), [hw - sideW * 0.5, yPos, 0]);
      wallsMb.append(createBox(w, t, midBandH, doorH), [0, yPos, 0]);
      wallsMb.append(createBox(edgeW, t, winH, winZ), [-hw + edgeW * 0.5, yPos, 0]);
      wallsMb.append(createBox(centerPillarW, t, winH, winZ), [0, yPos, 0]);
      wallsMb.append(createBox(edgeW, t, winH, winZ), [hw - edgeW * 0.5, yPos, 0]);
      wallsMb.append(createBox(w, t, topBandH, winZ + winH), [0, yPos, 0]);
    };
    addFrontWall(-hd + t * 0.5);
    addFrontWall(hd - t * 0.5);

    // Side walls along Y with centered open cutout window!
    const sBotH = Math.round(wallH * 0.28), sWinH = Math.round(wallH * 0.30);
    const sPillarD = Math.max(10, Math.round((d - t * 2) * 0.26));
    const addSideWall = (xPos) => {
      wallsMb.append(createBox(t, d - t * 2, sBotH, 0), [xPos, 0, 0]);
      wallsMb.append(createBox(t, sPillarD, sWinH, sBotH), [xPos, -hd + t + sPillarD * 0.5, 0]);
      wallsMb.append(createBox(t, sPillarD, sWinH, sBotH), [xPos, hd - t - sPillarD * 0.5, 0]);
      wallsMb.append(createBox(t, d - t * 2, Math.max(8, wallH - (sBotH + sWinH)), sBotH + sWinH), [xPos, 0, 0]);
    };
    addSideWall(-hw + t * 0.5);
    addSideWall(hw - t * 0.5);

    // Front & back gable triangles
    wallsMb.addTri([-hw, -hd, wallH], [hw, -hd, wallH], [0, -hd, wallH + roofH - 2]);
    wallsMb.addTri([hw, hd, wallH], [-hw, hd, wallH], [0, hd, wallH + roofH - 2]);
    wallsMb.addTri([hw, -hd + t, wallH], [-hw, -hd + t, wallH], [0, -hd + t, wallH + roofH - 2]);
    wallsMb.addTri([-hw, hd - t, wallH], [hw, hd - t, wallH], [0, hd - t, wallH + roofH - 2]);

    const roofMb = new MeshBuilder();
    roofMb.append(createGableRoofMesh(w, d, roofH, 9), [0, 0, wallH - 1]);
    roofMb.append(createHollowBox(16, 16, roofH * 0.72, 2.6, 0.1), [hw * 0.44, 6, wallH + roofH * 0.34]);

    const baseMb = new MeshBuilder();
    baseMb.append(createRoundedBoxMesh(w + 14, d + 14, 6.5, 8));
    baseMb.append(createHollowCylinder(23.5, 20.0, 9.5, 40, 4.0, 0));

    const mk = (name, mesh, fil, role) => ({
      id: `lh-${role}-${Date.now().toString(36).slice(-3)}`,
      name, kind: 'mesh-static', assemblyType: 'lighthaus', assemblyRole: role,
      assemblyCfg: { w, d, wallH, roofH },
      params: {}, mods: { twist: 0, taper: 0, bend: 0, wave: 0 },
      filament: fil, visible: true, isHole: false, pos: [0, 0, role === 'base' ? 0 : 6.0], rot: [0, 0, 0], scale: [1, 1, 1],
      extraGrid: null, baseMesh: mesh, mesh,
    });
    return [
      mk('Lichthaus Wände (echte Fenster)', wallsMb.finalize(true, false), opts.colWall || 'pearl', 'walls'),
      mk('Giebeldach & Schornstein', roofMb.finalize(true, false), opts.colRoof || 'terracotta', 'roof'),
      mk('LED-Teelicht Bodenplatte (Ø40)', baseMb.finalize(true, false), opts.colBase || 'gold', 'base'),
    ];
  }

  function createMeshByKind(kind, params = {}, extraGrid = null, mods = null) {
    const base = createRawMeshByKind(kind, params, extraGrid);
    return mods ? applyModifiersToMesh(base, mods) : base;
  }

  /* 19+ Complete Editable Product Presets (Every Single Part Individually Editable!) */
  function buildEditablePreset(presetKey, opts = {}, lithoGrid = null) {
    if (presetKey === 'adventskalender')      return buildAdventskalenderAssembly({ style: 'baum', count: 24, ...opts });
    if (presetKey === 'adventskalender-haus') return buildAdventskalenderAssembly({ style: 'haus', count: 24, ...opts });
    if (presetKey === 'adventskalender-kommode') return buildAdventskalenderAssembly({ style: 'kommode', count: 24, ...opts });
    if (presetKey === 'drawerchest')          return buildAdventskalenderAssembly({ style: 'kommode', count: opts.count ?? 12, cellSize: opts.cellSize ?? 38, showNumbers: false, colFrame: 'carbon', colA: 'pearl', colB: 'pearl', colAcc: 'gold', ...opts });
    if (presetKey === 'giftbox')              return buildGiftBoxAssembly(opts);
    if (presetKey === 'lighthaus')            return buildLightHouseAssembly(opts);

    let seq = 1;
    const mk = (name, kind, params, filament, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], extraGrid = null, mods = null) => {
      const m = mods ? { twist: 0, taper: 0, bend: 0, wave: 0, ...mods } : { twist: 0, taper: 0, bend: 0, wave: 0 };
      const baseMesh = createRawMeshByKind(kind, params, extraGrid);
      return {
        id: `${presetKey}-${seq++}-${Date.now().toString(36).slice(-3)}`,
        name, kind, params: { ...params }, mods: m, filament,
        visible: true, isHole: false,
        pos: [...pos], rot: [...rot], scale: [...scale],
        extraGrid, baseMesh,
        mesh: applyModifiersToMesh(baseMesh, m),
      };
    };

    switch (presetKey) {
      case 'planter':
        return [
          mk('Designer-Pflanztopf', 'planter', { diameter: 132, h: 118, wall: 4.2, pattern: 'twist', flutes: 24 }, 'pearl', [0, 0, 6]),
          mk('Gold-Untersetzer', 'cylinder', { diameter: 146, topDiameter: 152, h: 14, segs: 56, hollow: true, wall: 3.6, floorH: 4.0 }, 'gold', [0, 0, 0]),
        ];
      case 'organizer':
        return [
          mk('Organizer-Box (3×2 Fächer)', 'organizer', { w: 148, d: 102, h: 44, cols: 3, rows: 2, wall: 3.2 }, 'carbon', [0, 0, 0]),
          mk('Front-Etikett „ATELIER“', 'text', { text: 'ATELIER', size: 11, depth: 2.6, font: 'sans' }, 'gold', [0, -52, 22], [90, 0, 0]),
        ];
      case 'phonestand':
        return [
          mk('Handy- & Tablet-Ständer', 'phonestand', { w: 84, d: 96, h: 116, angle: 66, thick: 7.5 }, 'carbon', [0, 0, 0]),
          mk('3D-Frontgravur', 'text', { text: 'STUDIO', size: 10, depth: 2.2, font: 'sans' }, 'gold', [0, -24, 7.2]),
        ];
      case 'gear':
        return [
          mk('Haupt-Zahnrad (24Z)', 'gear', { teeth: 24, module: 3.4, h: 16, bore: 14 }, 'silver', [-40, 0, 0]),
          mk('Antriebs-Ritzel (12Z)', 'gear', { teeth: 12, module: 3.4, h: 16, bore: 10 }, 'gold', [22, 0, 0], [0, 0, 15]),
        ];
      case 'namesign':
        return [
          mk('3D-Namens-Aufsteller', 'text', { text: opts.text || 'JENNY', size: 32, depth: 11, font: 'serif', standing: true }, opts.colAcc || 'gold', [0, 0, 0]),
          mk('Akzent-Herz', 'heart', { size: 22, h: 8 }, 'magenta', [86, 0, 4.5], [90, 0, 0]),
        ];
      case 'keychain':
        return [
          mk('Anhänger-Basis', 'plaque', { shape: 'rounded', w: 78, d: 30, thick: 4.4, keyring: true }, opts.colFrame || 'navy', [0, 0, 0]),
          mk('3D-Gravur', 'text', { text: opts.text || 'JENNY', size: 12, depth: 2.4, font: 'sans' }, opts.colAcc || 'gold', [2, 0, 4.2]),
        ];
      case 'coaster':
        return [
          mk('Designer-Untersetzer', 'coaster', { diameter: 102, shape: 'hex', h: 7.5 }, 'carbon', [0, 0, 0]),
          mk('Monogramm „J“', 'text', { text: (opts.text || 'J').slice(0, 3), size: 22, depth: 2.0, font: 'serif' }, 'gold', [0, 0, 3.6]),
        ];
      case 'cableclip':
        return [
          mk('4-fach Kabel-Organizer', 'cableclip', { slots: 4, cableD: 5.8 }, 'carbon', [0, 0, 0]),
        ];
      case 'jewelry':
        return [
          mk('Schmuck- & Ring-Schale', 'jewelry', { diameter: 132, dishH: 22, coneH: 78 }, 'pearl', [0, 0, 0]),
          mk('Gold-Ring Deko', 'ring', { diameter: 26, tube: 4.5 }, 'gold', [0, 0, 38], [12, 8, 0]),
        ];
      case 'lithophane':
        return [
          mk('3D-Foto-Lithophan Bogen', 'lithostand', { width: 132, h: 96, curve: 58 }, 'pure', [0, 0, 4.5], [0, 0, 0], [1, 1, 1], lithoGrid),
          mk('LED-Lichtsockel', 'plaque', { shape: 'rounded', w: 136, d: 44, thick: 6.5, keyring: false }, 'carbon', [0, -8, 0]),
        ];
      case 'vase':
        return [
          mk('Skulpturale Spiral-Vase', 'vase', { shape: 'tulip', h: 170, radius: 46, wall: 3.2, flutes: 20, twist: 140 }, 'pearl', [0, 0, 0]),
          mk('Gold-Akzentrand', 'cup', { innerD: 74, wall: 5.6, h: 7.5, floorH: 0.1 }, 'gold', [0, 0, 166]),
        ];
      case 'lamp':
        return [
          mk('LED-Plissee Schirm', 'lamp', { pattern: 'pleat', h: 138, radius: 46, pleats: 24 }, 'glass', [0, 0, 0], [0, 0, 0], [1, 1, 1], lithoGrid),
          mk('LED-Teelicht Sockel Ø40', 'cup', { innerD: 40, wall: 8.5, h: 9, floorH: 2.5 }, 'gold', [0, 0, 0]),
        ];
      case 'lathe':
        return [
          mk('Drehbank-Kelch (2D-Kurve)', 'lathe', { points: [[34, 0], [12, 16], [10, 56], [42, 92], [52, 138], [46, 152]], wall: 3.4 }, 'gold', [0, 0, 0]),
        ];
      case 'adventskranz': {
        const outerD = 220, outerR = 110, ringW = 46, midR = outerR - ringW * 0.5, h = 30;
        const objs = [mk('Adventskranz-Ring', 'wreath', { diameter: outerD, ringWidth: ringW, height: h, style: 'spiral', ribs: 24, twist: 1.2 }, 'pearl', [0, 0, 0])];
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
          objs.push(mk(`Kerzenhalter #${i + 1}`, 'cup', { innerD: 39.8, wall: 4.2, h: 16, floorH: 5.5 }, 'gold', [Number((Math.cos(ang) * midR).toFixed(1)), Number((Math.sin(ang) * midR).toFixed(1)), h - 1.2]));
        }
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2;
          objs.push(mk(`3D-Stern #${i + 1}`, 'star', { diameter: 28, points: 5, h: 7.5 }, 'magenta', [Number((Math.cos(ang) * midR).toFixed(1)), Number((Math.sin(ang) * midR).toFixed(1)), h - 2.0], [0, 0, Math.round(ang * 180 / Math.PI)]));
        }
        objs.push(mk('Gravur-Plakette', 'plaque', { shape: 'rounded', w: 96, d: 24, thick: 4.2, keyring: false }, 'carbon', [0, -(outerR + 18), 0]));
        objs.push(mk('3D-Schriftzug', 'text', { text: opts.text || 'ADVENT 2026', size: 10.5, depth: 2.8, font: 'serif' }, 'gold', [0, -(outerR + 18), 4.0]));
        return objs;
      }
      case 'skulptur':
        return [
          mk('Möbius-Skulptur', 'moebius', { size: 116, thick: 16 }, 'gold', [0, 0, 9]),
          mk('Atelier-Sockel', 'cylinder', { diameter: 68, topDiameter: 62, h: 10, segs: 48, hollow: false }, 'carbon', [0, 0, 0]),
        ];
      case 'threadjar':
        return [
          mk('Schraub-Dose (Gewinde)', 'threadjar', { diameter: 82, h: 78, wall: 3.6, isLid: false }, opts.colFrame || 'marble', [-48, 0, 0]),
          mk('Rändel-Deckel (passend)', 'threadjar', { diameter: 82, lidH: 22, isLid: true }, opts.colAcc || 'copper', [50, 0, 0]),
          mk('Deckel-Monogramm', 'text', { text: (opts.text || 'ATELIER').slice(0, 8), size: 9.5, depth: 1.8, font: 'serif' }, 'gold', [50, 0, 21.6]),
        ];
      case 'gridfinity':
        return [
          mk('Gridfinity 3×2 System-Box', 'gridfinity', { ux: 3, uy: 2, h: 42, divs: 3, wall: 2.4, labelShelf: true }, opts.colFrame || 'carbon', [0, 0, 0]),
          mk('Etikett-Schriftzug', 'text', { text: (opts.text || 'PRO TOOLS').slice(0, 10), size: 6.2, depth: 1.4, font: 'sans' }, opts.colAcc || 'gold', [0, -35, 39.8]),
        ];
      case 'signboard':
        return [
          mk('Wand-Schild Grundplatte', 'roundedbox', { w: 196, d: 88, h: 6.5, radius: 14 }, opts.colFrame || 'carbon', [0, 0, 0]),
          mk('Zier-Rahmen', 'frame', { w: 186, d: 78, border: 6.5, h: 2.6 }, opts.colAcc || 'gold', [0, 0, 6.2]),
          mk('3D-Schriftzug', 'text', { text: (opts.text || 'ATELIER 42').slice(0, 14), size: 17, depth: 3.6, font: 'serif' }, 'pearl', [0, 0, 6.2]),
        ];
      case 'displaystand':
        return [
          mk('Stufen-Display (3 Ebenen)', 'displaystand', { tiers: 3, w: 176, stepD: 38, stepH: 26, shape: 'rect' }, opts.colFrame || 'pearl', [0, 0, 0]),
          mk('Front-Plakette', 'text', { text: (opts.text || 'EDITION').slice(0, 10), size: 8.5, depth: 1.8, font: 'serif' }, opts.colAcc || 'gold', [0, -58, 9], [90, 0, 0]),
        ];
      default:
        return [mk('Basis-Block', 'roundedbox', { w: 72, d: 72, h: 32, radius: 12 }, 'pearl', [0, 0, 0])];
    }
  }

  /* ========================================================================
     14. Bounds, Telemetry, Print Cost Calculator, Merge & Auto-Arrange
     ======================================================================== */
  function getObjectWorldBounds(obj) {
    const m = M4.compose(obj.pos, obj.rot, obj.scale);
    const b = obj.mesh.bounds;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let ix = 0; ix < 2; ix++) for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) {
      const pt = M4.transformPoint(m, [ix ? b.max[0] : b.min[0], iy ? b.max[1] : b.min[1], iz ? b.max[2] : b.min[2]]);
      for (let k = 0; k < 3; k++) { if (pt[k] < min[k]) min[k] = pt[k]; if (pt[k] > max[k]) max[k] = pt[k]; }
    }
    return { min, max };
  }

  function computeSceneStats(objects, layerHeightOrCfg = 0.12) {
    const cfg = (typeof layerHeightOrCfg === 'object' && layerHeightOrCfg) ? layerHeightOrCfg : { layerHeight: layerHeightOrCfg };
    const layerHeight = Math.max(0.06, Number(cfg.layerHeight || 0.12));
    const infillPct = Math.max(5, Math.min(100, Number(cfg.infillPct ?? 20)));
    const wallLoops = Math.max(1, Math.min(8, Number(cfg.wallLoops ?? 3)));
    const nozzleMm = Math.max(0.2, Number(cfg.nozzleMm ?? 0.4));
    const matProf = MATERIAL_PROFILES[cfg.materialType || 'PLA'] || MATERIAL_PROFILES.PLA;
    const printer = PRINTER_PROFILES[cfg.printerId || 'x2d'] || PRINTER_PROFILES.x2d;
    const supportMul = cfg.supportMode === 'tree' ? 1.14 : (cfg.supportMode === 'grid' ? 1.22 : 1.0);
    const marginMul = Math.max(1.0, Number(cfg.marginMul ?? 1.0));

    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    let totalVolCm3 = 0, totalTris = 0;
    const colors = new Set();
    for (const o of objects) {
      if (o.visible === false || o.isHole || !o.mesh || !o.mesh.triCount) continue;
      const b = getObjectWorldBounds(o);
      minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]);
      minY = Math.min(minY, b.min[1]); maxY = Math.max(maxY, b.max[1]);
      minZ = Math.min(minZ, b.min[2]); maxZ = Math.max(maxZ, b.max[2]);
      totalVolCm3 += o.mesh.volumeCm3 * Math.abs(o.scale[0] * o.scale[1] * o.scale[2]);
      totalTris += o.mesh.triCount;
      colors.add(o.customColor || o.filament || 'pearl');
    }
    if (!totalTris) {
      return {
        w: 0, d: 0, h: 0, minZ: 0, maxZ: 0, volCm3: 0, grams: 0, minutes: 0, price: 0,
        tris: 0, colors: [], layerCount: 0, fitsX2D: true, fitsBed: true,
        filamentCost: 0, powerCost: 0, machineCost: 0, setupCost: 0, printer,
      };
    }
    const w = maxX - minX, d = maxY - minY, h = maxZ - minZ;
    const shellFraction = Math.min(0.65, 0.22 + (wallLoops - 2) * 0.06 * (nozzleMm / 0.4));
    const effFill = Math.min(1.0, shellFraction + (1 - shellFraction) * (infillPct / 100));
    const grams = Math.max(4, totalVolCm3 * effFill * matProf.density * supportMul);
    const layerFactor = 0.16 / layerHeight;
    const nozzleSpeed = 0.4 / nozzleMm;
    const colorChanges = Math.max(0, colors.size - 1);
    const minutes = Math.round((grams * 1.42 * layerFactor * Math.sqrt(nozzleSpeed) * matProf.speedMul * printer.speedMul) + colorChanges * 14 + 12);
    const hours = minutes / 60;
    const filamentCost = Number(((grams / 1000) * matProf.eurPerKg * 1.15).toFixed(2));
    const powerCost = Number((hours * 0.14 * 0.36).toFixed(2));
    const machineCost = Number((hours * 3.8).toFixed(2));
    const setupCost = Number((12 + colorChanges * 4.5).toFixed(2));
    const price = Math.max(16, Math.round((setupCost + filamentCost * 2.2 + powerCost + machineCost) * marginMul));
    const fitsBed = w <= printer.w + 0.2 && d <= printer.d + 0.2 && h <= printer.h + 0.2;
    const layerCount = Math.max(1, Math.ceil(h / layerHeight));
    return {
      w, d, h, minZ, maxZ, volCm3: totalVolCm3, grams: Math.round(grams), minutes, price,
      tris: totalTris, colors: Array.from(colors), layerCount, fitsBed, fitsX2D: fitsBed,
      filamentCost, powerCost, machineCost, setupCost, printer,
    };
  }

  function mergeObjectsToMesh(objs) {
    const mb = new MeshBuilder();
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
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
        mb.addTri([p[i] - cx, p[i + 1] - cy, p[i + 2] - cz], [p[i + 3] - cx, p[i + 4] - cy, p[i + 5] - cz], [p[i + 6] - cx, p[i + 7] - cy, p[i + 8] - cz]);
      }
    }
    return { mesh: mb.finalize(false, true), pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), Number(Math.max(0, cz).toFixed(1))] };
  }

  function autoArrangeOnBed(objs, gapMm = 10, maxRowW = 240) {
    const visible = objs.filter((o) => o.visible !== false && o.mesh);
    if (!visible.length) return;
    const items = visible.map((o) => {
      const b = getObjectWorldBounds(o);
      return { o, w: b.max[0] - b.min[0], d: b.max[1] - b.min[1], minZ: b.min[2], cx: (b.min[0] + b.max[0]) * 0.5, cy: (b.min[1] + b.max[1]) * 0.5 };
    }).sort((a, b) => Math.max(b.w, b.d) - Math.max(a.w, a.d));
    const rows = [];
    let row = { items: [], w: 0, d: 0 };
    for (const it of items) {
      if (row.items.length && row.w + gapMm + it.w > maxRowW) { rows.push(row); row = { items: [], w: 0, d: 0 }; }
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
        it.o.pos[0] = Number((it.o.pos[0] + (curX + it.w * 0.5 - it.cx)).toFixed(1));
        it.o.pos[1] = Number((it.o.pos[1] + (curY + r.d * 0.5 - it.cy)).toFixed(1));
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

  function hexToRgb01(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (clean.length !== 6) return null;
    const n = parseInt(clean, 16);
    if (!Number.isFinite(n)) return null;
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function resolveObjectMaterial(obj) {
    const fil = FILAMENTS[obj?.filament] || FILAMENTS.pearl;
    const rgb = (obj?.customColor && hexToRgb01(obj.customColor)) || fil.rgb;
    const rgb2 = (obj?.dualColor && hexToRgb01(obj.dualColor)) || rgb;
    const dualMix = obj?.dualColor ? 1.0 : 0.0;
    const dualAngle = ((Number(obj?.dualAngle ?? 0)) * Math.PI) / 180;
    const rainbow = !!obj?.rainbowSilk;
    let metal = fil.metal, rough = fil.rough, clearcoat = fil.clearcoat ?? 0.35, alpha = fil.alpha ?? 1.0;
    const fin = obj?.customFinish;
    if (fin === 'silk')       { metal = 0.28; rough = 0.24; clearcoat = 0.72; alpha = 1.0; }
    else if (fin === 'matte') { metal = 0.02; rough = 0.76; clearcoat = 0.05; alpha = 1.0; }
    else if (fin === 'metal') { metal = 0.88; rough = 0.22; clearcoat = 0.55; alpha = 1.0; }
    else if (fin === 'gloss') { metal = 0.12; rough = 0.12; clearcoat = 0.95; alpha = 1.0; }
    else if (fin === 'glass') { metal = 0.04; rough = 0.09; clearcoat = 1.0;  alpha = 0.48; }
    if (obj?.customRough !== undefined && obj?.customRough !== null) rough = Math.max(0.06, Math.min(0.95, Number(obj.customRough)));
    if (obj?.customMetal !== undefined && obj?.customMetal !== null) metal = Math.max(0, Math.min(1, Number(obj.customMetal)));
    if (obj?.customClearcoat !== undefined && obj?.customClearcoat !== null) clearcoat = Math.max(0, Math.min(1, Number(obj.customClearcoat)));
    if (obj?.customAlpha !== undefined && obj?.customAlpha !== null) alpha = Math.max(0.18, Math.min(1, Number(obj.customAlpha)));
    return { rgb, rgb2, dualMix, dualAngle, rainbow, metal, rough, clearcoat, alpha };
  }

  /* Converts a world surface normal [nx, ny, nz] to Z-up Euler degrees [rx, ry, rz] so stamped objects sit flush on ANY wall, roof, or curve! */
  function normalToEulerDeg(n) {
    const [nx, ny, nz] = n;
    if (nz > 0.96) return [0, 0, 0];
    if (nz < -0.96) return [180, 0, 0];
    const tilt = Math.acos(Math.max(-1, Math.min(1, nz)));
    const yaw = Math.atan2(nx, -ny);
    return [Math.round((tilt * 180) / Math.PI), 0, Math.round((yaw * 180) / Math.PI)];
  }

  window.J3DEngine = {
    FILAMENTS, PRINTER_PROFILES, MATERIAL_PROFILES, SAFE_MOTIFS, VECTOR_SHAPE_PRESETS, M4, MeshBuilder, J3DViewport,
    createRawMeshByKind, createMeshByKind, applyModifiersToMesh,
    createFontText3D, createLatheMesh, createVectorExtrudeMesh,
    ensureSculptableMesh, subdivideObjectMeshHD, applySculptStroke, repairMeshNormals,
    buildEditablePreset, buildAdventskalenderAssembly, buildGiftBoxAssembly, buildLightHouseAssembly,
    runBooleanCSG, planeCutObject,
    parseSTLBuffer, parseOBJText,
    createMeshFromLuminance, rasterizeImageToGrid, loadSvgStringToGrid,
    exportBinarySTL, exportMultiColor3MF, exportOBJ,
    auditPrintability, resolveObjectMaterial, normalToEulerDeg,
    getObjectWorldBounds, computeSceneStats, mergeObjectsToMesh, autoArrangeOnBed, getExactDimensions,
  };
})();
