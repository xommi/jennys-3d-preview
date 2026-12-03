/* ==========================================================================
   Jenny's 3D Druckparadies — 2026 Studio PBR WebGL2 3D Printer Engine
   Zero-dependency transparent-alpha WebGL2 CoreXY Printer (Bambu Lab X2D)
   Procedural Studio Softbox IBL · Schlick Fresnel · Textured PEI Grid
   Curved PTFE Filament Tube · Moving CoreXY Rails · Localized Molten Glow
   ========================================================================== */

(() => {
  'use strict';

  const M4 = {
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          o[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return o;
    },
    persp(fovRad, aspect, near, far) {
      const f = 1 / Math.tan(fovRad * 0.5);
      const nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ]);
    },
    lookAt(ex, ey, ez, tx, ty, tz) {
      let zx = ex - tx, zy = ey - ty, zz = ez - tz;
      const zl = Math.hypot(zx, zy, zz) || 1;
      zx /= zl; zy /= zl; zz /= zl;
      let xx = zz, xy = 0, xz = -zx;
      const xl = Math.hypot(xx, xy, xz) || 1;
      xx /= xl; xy /= xl; xz /= xl;
      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;
      return new Float32Array([
        xx, yx, zx, 0,
        xy, yy, zy, 0,
        xz, yz, zz, 0,
        -(xx * ex + xy * ey + xz * ez),
        -(yx * ex + yy * ey + yz * ez),
        -(zx * ex + zy * ey + zz * ez),
        1
      ]);
    },
    trs(tx, ty, tz, sx, sy, sz, rotX = 0, rotY = 0, rotZ = 0) {
      const t = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, tx,ty,tz,1]);
      const sc = new Float32Array([sx,0,0,0, 0,sy,0,0, 0,0,sz,0, 0,0,0,1]);
      let r = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
      if (rotY) {
        const c = Math.cos(rotY), s = Math.sin(rotY);
        r = M4.mul(r, new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]));
      }
      if (rotX) {
        const c = Math.cos(rotX), s = Math.sin(rotX);
        r = M4.mul(r, new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]));
      }
      if (rotZ) {
        const c = Math.cos(rotZ), s = Math.sin(rotZ);
        r = M4.mul(r, new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]));
      }
      return M4.mul(t, M4.mul(r, sc));
    },
    segment(p0, p1, radius) {
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
      const len = Math.hypot(dx, dy, dz) || 0.001;
      const mx = (p0[0] + p1[0]) * 0.5;
      const my = (p0[1] + p1[1]) * 0.5;
      const mz = (p0[2] + p1[2]) * 0.5;
      const ux = dx / len, uy = dy / len, uz = dz / len;
      let ax = 0, ay = 0, az = 1;
      if (Math.abs(uz) > 0.92) { ax = 1; az = 0; }
      let rx = ay * uz - az * uy;
      let ry = az * ux - ax * uz;
      let rz = ax * uy - ay * ux;
      const rl = Math.hypot(rx, ry, rz) || 1;
      rx /= rl; ry /= rl; rz /= rl;
      const fx = uy * rz - uz * ry;
      const fy = uz * rx - ux * rz;
      const fz = ux * ry - uy * rx;
      return new Float32Array([
        rx * radius * 2, ry * radius * 2, rz * radius * 2, 0,
        ux * len,        uy * len,        uz * len,        0,
        fx * radius * 2, fy * radius * 2, fz * radius * 2, 0,
        mx,              my,              mz,              1
      ]);
    }
  };

  /* ---------- Geometry Builders ---------- */
  function makeBox() {
    const p = [], n = [];
    const faces = [
      [[0,0,1],  [-.5,-.5,.5], [.5,-.5,.5], [.5,.5,.5], [-.5,.5,.5]],
      [[0,0,-1], [.5,-.5,-.5], [-.5,-.5,-.5], [-.5,.5,-.5], [.5,.5,-.5]],
      [[0,1,0],  [-.5,.5,.5], [.5,.5,.5], [.5,.5,-.5], [-.5,.5,-.5]],
      [[0,-1,0], [-.5,-.5,-.5], [.5,-.5,-.5], [.5,-.5,.5], [-.5,-.5,.5]],
      [[1,0,0],  [.5,-.5,.5], [.5,-.5,-.5], [.5,.5,-.5], [.5,.5,.5]],
      [[-1,0,0], [-.5,-.5,-.5], [-.5,-.5,.5], [-.5,.5,.5], [-.5,.5,-.5]]
    ];
    faces.forEach(([nm, a, b, c, d]) => {
      [a, b, c, a, c, d].forEach((v) => { p.push(...v); n.push(...nm); });
    });
    return { pos: new Float32Array(p), nor: new Float32Array(n) };
  }

  function makeCylinder(segs = 22, topR = 0.5, botR = 0.5) {
    const p = [], n = [];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const slope = botR - topR;
      const nl = Math.hypot(1, slope) || 1;
      const ny = slope / nl;
      const b0 = [c0 * botR, -0.5, s0 * botR], b1 = [c1 * botR, -0.5, s1 * botR];
      const t0 = [c0 * topR,  0.5, s0 * topR], t1 = [c1 * topR,  0.5, s1 * topR];
      const n0 = [c0 / nl, ny, s0 / nl], n1 = [c1 / nl, ny, s1 / nl];
      p.push(...b0, ...b1, ...t1, ...b0, ...t1, ...t0);
      n.push(...n0, ...n1, ...n1, ...n0, ...n1, ...n0);
      if (topR > 0.001) {
        p.push(0, 0.5, 0, ...t0, ...t1);
        n.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
      }
      if (botR > 0.001) {
        p.push(0, -0.5, 0, ...b1, ...b0);
        n.push(0, -1, 0, 0, -1, 0, 0, -1, 0);
      }
    }
    return { pos: new Float32Array(p), nor: new Float32Array(n) };
  }

  /* High-Res Solid Parametric 3D Sculptures (Vase / Crystal Star / Nordic Wreath) */
  function evalSculptureRadius(shape, theta, t) {
    if (shape === 'star') {
      const taper = (1 - t * 0.76) * 0.46 + 0.05;
      const star = 0.66 + 0.38 * Math.cos(theta * 6 + t * 2.3);
      return Math.max(0.035, taper * star);
    }
    if (shape === 'wreath') {
      const arch = 0.37 + Math.sin(t * Math.PI) * 0.14;
      const flutes = Math.cos(theta * 16 - t * 5.2) * 0.036;
      return Math.max(0.14, arch + flutes);
    }
    /* Signature Jenny's Fluted Spiral Vase */
    const curve = 0.28 + Math.sin(t * Math.PI * 1.12 + 0.16) * 0.17 - Math.pow(t - 0.54, 2) * 0.14;
    const ribs = Math.sin(theta * 14 + t * 7.2) * 0.032;
    return Math.max(0.11, curve + ribs);
  }

  function makeSculpture(shape) {
    const uSegs = 56, vSegs = 38;
    const height = 0.96;
    const pts = [];
    for (let iv = 0; iv <= vSegs; iv++) {
      const t = iv / vSegs;
      const y = t * height;
      const row = [];
      for (let iu = 0; iu <= uSegs; iu++) {
        const th = (iu / uSegs) * Math.PI * 2;
        const r = evalSculptureRadius(shape, th, t);
        row.push([Math.cos(th) * r, y, Math.sin(th) * r]);
      }
      pts.push(row);
    }
    const p = [], n = [];
    const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
    const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    const norm = (v) => { const l = Math.hypot(...v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };

    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = pts[iv][iu], b = pts[iv][iu + 1];
        const c = pts[iv + 1][iu + 1], d = pts[iv + 1][iu];
        const n1 = norm(cross(sub(c, a), sub(b, a)));
        const n2 = norm(cross(sub(d, a), sub(c, a)));
        p.push(...a, ...b, ...c, ...a, ...c, ...d);
        n.push(...n1, ...n1, ...n1, ...n2, ...n2, ...n2);
      }
    }
    return { pos: new Float32Array(p), nor: new Float32Array(n) };
  }

  /* ---------- 2026 Studio PBR + Procedural Softbox IBL Shaders ---------- */
  const VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNor;
  uniform mat4 uModel;
  uniform mat4 uViewProj;
  out vec3 vWorldPos;
  out vec3 vWorldNor;
  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vWorldPos = wp.xyz;
    vWorldNor = normalize(mat3(uModel) * aNor);
    gl_Position = uViewProj * wp;
  }`;

  const FS = `#version 300 es
  precision highp float;
  in vec3 vWorldPos;
  in vec3 vWorldNor;
  uniform vec3 uCamPos;
  uniform vec3 uColor;
  uniform float uMetal;
  uniform float uRough;
  uniform float uEmissive;
  uniform float uPartType; /* 0 = hardware, 1 = 3D print, 2 = textured PEI bed */
  uniform float uClipY;
  uniform vec3 uNozzlePos;
  uniform vec3 uNozzleCol;
  out vec4 outColor;

  /* Procedural Apple/Bambu Studio Softbox Environment Reflection */
  vec3 sampleStudioEnv(vec3 R, float rough) {
    float topBox   = smoothstep(0.32 - rough * 0.25, 0.86, R.y);
    float leftSoft = smoothstep(0.45 - rough * 0.28, 0.92, dot(R, normalize(vec3(-0.78, 0.42, 0.46))));
    float rightRim = smoothstep(0.48 - rough * 0.28, 0.92, dot(R, normalize(vec3( 0.84, 0.28, 0.46))));
    float frontHi  = smoothstep(0.55 - rough * 0.25, 0.95, dot(R, normalize(vec3( 0.08, 0.45, 0.88))));

    vec3 baseEnv = mix(vec3(0.09, 0.11, 0.15), vec3(0.24, 0.27, 0.34), clamp(R.y * 0.5 + 0.5, 0.0, 1.0));
    baseEnv += vec3(0.95, 0.97, 1.00) * topBox   * (0.95 - rough * 0.55);
    baseEnv += vec3(0.84, 0.90, 1.00) * leftSoft * (0.78 - rough * 0.45);
    baseEnv += vec3(1.00, 0.88, 0.66) * rightRim * (0.68 - rough * 0.40);
    baseEnv += vec3(1.00, 0.98, 0.94) * frontHi  * (0.55 - rough * 0.30);
    return baseEnv;
  }

  void main() {
    if (uPartType > 0.5 && uPartType < 1.5 && vWorldPos.y > uClipY) discard;

    vec3 N = normalize(vWorldNor);
    if (!gl_FrontFacing) N = -N;

    vec3 baseCol = uColor;
    float metal = uMetal;
    float rough = clamp(uRough, 0.06, 0.95);

    /* 0.08mm silk print layer micro-strata */
    if (uPartType > 0.5 && uPartType < 1.5) {
      float strata = sin(vWorldPos.y * 260.0) * 0.08;
      N = normalize(N + vec3(0.0, strata, 0.0));
      /* Subtle silk anisotropy sheen along layers */
      baseCol *= 0.96 + 0.06 * sin(vWorldPos.y * 260.0);
    }

    /* Textured PEI Build Plate with Crisp Laser Grid + Sculpture Contact Shadow */
    if (uPartType > 1.5 && N.y > 0.6) {
      vec2 g = abs(fract(vWorldPos.xz * 7.5 + 0.5) - 0.5) / 0.045;
      float line = 1.0 - min(min(g.x, g.y), 1.0);
      vec2 mg = abs(fract(vWorldPos.xz * 1.5 + 0.5) - 0.5) / 0.024;
      float major = 1.0 - min(min(mg.x, mg.y), 1.0);
      baseCol = mix(baseCol, vec3(0.32, 0.35, 0.42), line * 0.24);
      baseCol = mix(baseCol, vec3(0.88, 0.74, 0.44), major * 0.34);
      /* Soft contact shadow under the printed sculpture */
      float ao = smoothstep(0.16, 0.54, length(vWorldPos.xz));
      baseCol *= mix(0.42, 1.0, ao);
    }

    vec3 V = normalize(uCamPos - vWorldPos);
    float NoV = max(dot(N, V), 0.0);
    vec3 R = reflect(-V, N);

    /* Schlick Fresnel */
    vec3 F0 = mix(vec3(0.045), baseCol, metal);
    vec3 F = F0 + (1.0 - F0) * pow(1.0 - NoV, 4.0);

    /* Clean Neutral-Warm 3-Point Studio Key Lighting */
    vec3 L1 = normalize(vec3(-2.2, 3.8, 3.0));
    vec3 L2 = normalize(vec3( 2.9, 2.4,-1.4));
    vec3 L3 = normalize(vec3( 0.0, 1.2, 3.4));

    float shin = mix(140.0, 16.0, rough);
    float d1 = max(dot(N, L1), 0.0);
    float s1 = pow(max(dot(N, normalize(L1 + V)), 0.0), shin);

    float d2 = max(dot(N, L2), 0.0);
    float s2 = pow(max(dot(N, normalize(L2 + V)), 0.0), shin * 0.72);

    float d3 = max(dot(N, L3), 0.0);
    float s3 = pow(max(dot(N, normalize(L3 + V)), 0.0), shin * 0.85);

    /* Strictly Localized Warm Nozzle Point Light (zero purple fog on walls!) */
    vec3 nVec = uNozzlePos - vWorldPos;
    float nDist = length(nVec);
    vec3 nDir = nVec / max(nDist, 0.001);
    float nAtten = 1.0 / (1.0 + 28.0 * nDist * nDist);
    float nd = max(dot(N, nDir), 0.0) * nAtten * 1.65;
    float ns = pow(max(dot(N, normalize(nDir + V)), 0.0), 42.0) * nAtten * 1.1;

    /* Diffuse + Direct Specular + Procedural Softbox Reflection */
    vec3 diff = baseCol * (1.0 - metal * 0.72) * (
      0.28 +
      d1 * 0.96 * vec3(1.00, 0.99, 0.98) +
      d2 * 0.54 * vec3(1.00, 0.92, 0.78) +
      d3 * 0.34 * vec3(0.90, 0.94, 1.00)
    );
    vec3 directSpec = mix(vec3(1.0), baseCol, metal) * (s1 * 0.95 + s2 * 0.56 + s3 * 0.32) * mix(0.45, 1.45, 1.0 - rough);
    vec3 envRefl = sampleStudioEnv(R, rough) * F * mix(0.65, 1.45, metal);
    vec3 hotLight = uNozzleCol * (nd * 0.95 + ns * 0.85);

    vec3 col = diff + directSpec + envRefl + hotLight;

    /* Crisp Incandescent Top Extrusion Ring right at active print layer */
    if (uPartType > 0.5 && uPartType < 1.5) {
      float band = smoothstep(0.042, 0.0, uClipY - vWorldPos.y);
      float trail = smoothstep(0.42, 0.0, length(vWorldPos.xz - uNozzlePos.xz));
      vec3 glowCol = mix(vec3(1.0, 0.82, 0.48), vec3(1.0, 0.42, 0.68), 0.32);
      col += glowCol * band * (0.55 + trail * 1.35);
    }

    if (uEmissive > 0.01) {
      col = mix(col, baseCol * 1.42, uEmissive);
    }

    /* ACES-like Studio Filmic Tone Mapping */
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(0.92));
    outColor = vec4(col, 1.0);
  }`;

  const FILAMENTS = [
    { name: 'Champagne Gold',   rgb: [0.95, 0.80, 0.48], metal: 0.82, rough: 0.18 },
    { name: 'Premium Magenta',  rgb: [0.94, 0.16, 0.52], metal: 0.34, rough: 0.14 },
    { name: 'Pearl White Silk', rgb: [0.96, 0.94, 0.90], metal: 0.24, rough: 0.20 },
    { name: 'Liquid Silver',    rgb: [0.86, 0.90, 0.98], metal: 0.88, rough: 0.14 },
    { name: 'Carbon PA-CF',     rgb: [0.24, 0.27, 0.34], metal: 0.32, rough: 0.42 }
  ];

  class WebGLPrinter3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.interactive = !!opts.interactive;
      this.viewMode = opts.viewMode || 'printer';
      this.yaw = opts.yaw ?? -0.46;
      this.pitch = opts.pitch ?? 0.27;
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.dist = opts.dist ?? 3.18;
      this.progress = this.viewMode === 'sculpture' ? 0.78 : 0.54;
      this.theta = 0.4;
      this.spoolAngle = 0;
      this.shape = 'vase';
      this.filIdx = 0;
      this.dragging = false;
      this.lx = 0;
      this.ly = 0;
      this.gl = null;
      this.ok = false;
      this.initGL();
      if (this.interactive) this.bindDrag();
    }

    initGL() {
      const gl = this.canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        powerPreference: 'high-performance'
      });
      if (!gl) return;
      this.gl = gl;

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.error('WebGLPrinter3D shader error:', gl.getShaderInfoLog(sh));
        }
        return sh;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('WebGLPrinter3D link error:', gl.getProgramInfoLog(prog));
        return;
      }

      this.prog = prog;
      this.u = {};
      ['uModel','uViewProj','uCamPos','uColor','uMetal','uRough','uEmissive','uPartType','uClipY','uNozzlePos','uNozzleCol'].forEach((k) => {
        this.u[k] = gl.getUniformLocation(prog, k);
      });

      this.meshes = {
        box: this.upload(makeBox()),
        cyl: this.upload(makeCylinder(24, 0.5, 0.5)),
        cone: this.upload(makeCylinder(20, 0.5, 0.04)),
        vase: this.upload(makeSculpture('vase')),
        star: this.upload(makeSculpture('star')),
        wreath: this.upload(makeSculpture('wreath'))
      };

      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      this.ok = true;
    }

    upload(geo) {
      const gl = this.gl;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const b1 = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b1);
      gl.bufferData(gl.ARRAY_BUFFER, geo.pos, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      const b2 = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b2);
      gl.bufferData(gl.ARRAY_BUFFER, geo.nor, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      return { vao, count: geo.pos.length / 3 };
    }

    bindDrag() {
      const el = this.canvas;
      el.addEventListener('pointerdown', (e) => {
        this.dragging = true; this.lx = e.clientX; this.ly = e.clientY;
        el.setPointerCapture?.(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        if (!this.dragging) return;
        this.targetYaw += (e.clientX - this.lx) * 0.011;
        this.targetPitch = Math.max(0.06, Math.min(0.84, this.targetPitch + (e.clientY - this.ly) * 0.008));
        this.lx = e.clientX; this.ly = e.clientY;
      });
      const up = () => { this.dragging = false; };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    }

    setParallax(nx, ny) {
      if (this.interactive || this.dragging) return;
      this.targetYaw = -0.46 + nx * 0.36;
      this.targetPitch = 0.26 + ny * 0.14;
    }

    drawMesh(mesh, model, col, metal, rough, emissive = 0, partType = 0) {
      const gl = this.gl;
      gl.uniformMatrix4fv(this.u.uModel, false, model);
      gl.uniform3fv(this.u.uColor, col);
      gl.uniform1f(this.u.uMetal, metal);
      gl.uniform1f(this.u.uRough, rough);
      gl.uniform1f(this.u.uEmissive, emissive);
      gl.uniform1f(this.u.uPartType, partType);
      gl.bindVertexArray(mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    render(paused = false) {
      if (!this.ok || !this.canvas || this.canvas.offsetParent === null) return;
      const gl = this.gl;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.canvas.clientWidth || 140;
      const h = this.canvas.clientHeight || 88;
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (this.canvas.width !== pw || this.canvas.height !== ph) {
        this.canvas.width = pw;
        this.canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.prog);

      if ((this.interactive || this.viewMode === 'sculpture') && !this.dragging && !paused) {
        this.targetYaw += this.viewMode === 'sculpture' ? 0.011 : 0.0045;
      }
      this.yaw += (this.targetYaw - this.yaw) * 0.09;
      this.pitch += (this.targetPitch - this.pitch) * 0.09;

      const isSculpt = this.viewMode === 'sculpture';
      const camX = Math.sin(this.yaw) * Math.cos(this.pitch) * this.dist;
      const camY = Math.sin(this.pitch) * this.dist + (isSculpt ? 0.04 : 0.14);
      const camZ = Math.cos(this.yaw) * Math.cos(this.pitch) * this.dist;
      const vp = M4.mul(
        M4.persp(0.55, w / Math.max(1, h), 0.1, 20),
        M4.lookAt(camX, camY, camZ, isSculpt ? 0 : 0.07, isSculpt ? 0.0 : 0.09, 0)
      );

      gl.uniformMatrix4fv(this.u.uViewProj, false, vp);
      gl.uniform3f(this.u.uCamPos, camX, camY, camZ);

      /* Live Print Physics */
      const bedY = isSculpt ? -0.46 : -0.52;
      const objMaxH = 0.96;
      const curH = Math.min(1, this.progress) * objMaxH;
      const clipY = bedY + 0.04 + curH;
      const topT = Math.min(0.98, curH / objMaxH);
      const activeR = evalSculptureRadius(this.shape, this.theta, topT);
      const nozX = Math.cos(this.theta) * activeR;
      const nozZ = Math.sin(this.theta) * activeR;
      const fil = FILAMENTS[this.filIdx] || FILAMENTS[0];

      gl.uniform1f(this.u.uClipY, clipY);
      gl.uniform3f(this.u.uNozzlePos, nozX, clipY + 0.018, nozZ);
      gl.uniform3f(this.u.uNozzleCol, 1.0, 0.72, 0.36);

      /* Studio Hardware Materials */
      const cTitan   = [0.24, 0.27, 0.34];
      const cDark    = [0.11, 0.13, 0.18];
      const cSilver  = [0.84, 0.88, 0.95];
      const cGold    = [0.94, 0.79, 0.47];
      const cPlate   = [0.13, 0.15, 0.20];
      const cLed     = [1.00, 0.96, 0.86];
      const cAmber   = [1.00, 0.62, 0.26];
      const cScreen  = [0.96, 0.82, 0.52];

      if (isSculpt) {
        /* PURE HAUTE-COUTURE ZERO-GRAVITY 3D SCULPTURE + FLOATING GOLD LASER RING */
        this.drawMesh(this.meshes.cyl, M4.trs(0, bedY + 0.01, 0, 0.86, 0.022, 0.86), cGold, 0.92, 0.14);
        this.drawMesh(this.meshes.cyl, M4.trs(0, bedY + 0.024, 0, 0.78, 0.012, 0.78), cDark, 0.4, 0.3);
        /* Orbiting miniature glowing print spark */
        this.drawMesh(this.meshes.cyl, M4.trs(nozX, clipY + 0.012, nozZ, 0.055, 0.032, 0.055), cAmber, 0.1, 0.1, 1.0);
        const printMesh = this.meshes[this.shape] || this.meshes.vase;
        this.drawMesh(printMesh, M4.trs(0, bedY + 0.032, 0, 1.08, 1.04, 1.08), fil.rgb, fil.metal, fil.rough, 0, 1);
      } else {
        /* FULL STUDIO-PBR BAMBU LAB X2D COREXY 3D PRINTER */
        this.drawMesh(this.meshes.box, M4.trs(0, -0.66, 0, 1.48, 0.16, 1.32), cTitan, 0.76, 0.26);
        this.drawMesh(this.meshes.box, M4.trs(0, -0.585, 0.662, 1.46, 0.014, 0.016), cSilver, 0.92, 0.14);
        this.drawMesh(this.meshes.box, M4.trs(0, -0.66, 0.666, 0.44, 0.026, 0.018), cGold, 0.90, 0.16);

        this.drawMesh(this.meshes.box, M4.trs(0, bedY, 0, 1.14, 0.056, 1.08), cPlate, 0.35, 0.44, 0, 2);
        this.drawMesh(this.meshes.box, M4.trs(0, bedY + 0.028, 0.538, 1.14, 0.012, 0.018), cGold, 0.88, 0.16);

        const px = 0.68, pz = 0.60, colH = 1.46, colY = 0.07;
        [[-px,-pz], [px,-pz], [px,pz], [-px,pz]].forEach(([x, z]) => {
          this.drawMesh(this.meshes.box, M4.trs(x, colY, z, 0.095, colH, 0.095), cTitan, 0.78, 0.24);
        });
        this.drawMesh(this.meshes.box, M4.trs(-px, colY, pz + 0.05, 0.016, colH - 0.04, 0.01), cSilver, 0.92, 0.14);
        this.drawMesh(this.meshes.box, M4.trs( px, colY, pz + 0.05, 0.016, colH - 0.04, 0.01), cSilver, 0.92, 0.14);

        this.drawMesh(this.meshes.box, M4.trs(0, 0.80, -pz, 1.46, 0.09, 0.10), cTitan, 0.78, 0.24);
        this.drawMesh(this.meshes.box, M4.trs(0, 0.80,  pz, 1.46, 0.09, 0.10), cTitan, 0.78, 0.24);
        this.drawMesh(this.meshes.box, M4.trs(-px, 0.80, 0, 0.10, 0.09, 1.30), cTitan, 0.78, 0.24);
        this.drawMesh(this.meshes.box, M4.trs( px, 0.80, 0, 0.10, 0.09, 1.30), cTitan, 0.78, 0.24);
        this.drawMesh(this.meshes.box, M4.trs(0, 0.848, pz + 0.02, 1.44, 0.014, 0.016), cSilver, 0.94, 0.12);
        this.drawMesh(this.meshes.box, M4.trs(0.42, 0.80, pz + 0.054, 0.28, 0.058, 0.014), cDark, 0.2, 0.2);
        this.drawMesh(this.meshes.box, M4.trs(0.42, 0.80, pz + 0.062, 0.22, 0.032, 0.008), cScreen, 0.1, 0.1, 0.82);

        this.drawMesh(this.meshes.box, M4.trs(0, 0.06, -pz - 0.012, 1.28, 1.28, 0.024), cDark, 0.42, 0.42);
        this.drawMesh(this.meshes.cyl, M4.trs(-0.46, 0.08, -0.52, 0.034, 1.24, 0.034), cSilver, 0.94, 0.14);
        this.drawMesh(this.meshes.cyl, M4.trs( 0.46, 0.08, -0.52, 0.034, 1.24, 0.034), cSilver, 0.94, 0.14);

        this.drawMesh(this.meshes.box, M4.trs(0, 0.742, pz - 0.055, 1.16, 0.018, 0.024), cLed, 0.1, 0.15, 0.96);
        this.drawMesh(this.meshes.box, M4.trs(-px + 0.055, 0.742, 0, 0.024, 0.018, 0.96), cLed, 0.1, 0.15, 0.88);

        const spX = px + 0.14, spY = 0.28, spZ = -0.10;
        this.drawMesh(this.meshes.box, M4.trs(px + 0.075, spY, spZ, 0.17, 0.055, 0.055), cSilver, 0.88, 0.18);
        const spAxis = new Float32Array([0,1,0,0, -1,0,0,0, 0,0,1,0, 0,0,0,1]);
        const spRot = M4.mul(M4.trs(spX, spY, spZ, 1, 1, 1), M4.mul(spAxis, M4.trs(0, 0, 0, 0.44, 0.115, 0.44, 0, this.spoolAngle)));
        this.drawMesh(this.meshes.cyl, spRot, fil.rgb, fil.metal, fil.rough);
        const fl1 = M4.mul(M4.trs(spX - 0.064, spY, spZ, 1, 1, 1), M4.mul(spAxis, M4.trs(0, 0, 0, 0.52, 0.018, 0.52)));
        const fl2 = M4.mul(M4.trs(spX + 0.064, spY, spZ, 1, 1, 1), M4.mul(spAxis, M4.trs(0, 0, 0, 0.52, 0.018, 0.52)));
        this.drawMesh(this.meshes.cyl, fl1, cTitan, 0.72, 0.26);
        this.drawMesh(this.meshes.cyl, fl2, cTitan, 0.72, 0.26);

        const gantryY = Math.min(0.62, clipY + 0.27);
        this.drawMesh(this.meshes.cyl, M4.trs(-0.56, gantryY, 0, 0.036, 1.16, 0.036, Math.PI * 0.5), cSilver, 0.96, 0.10);
        this.drawMesh(this.meshes.cyl, M4.trs( 0.56, gantryY, 0, 0.036, 1.16, 0.036, Math.PI * 0.5), cSilver, 0.96, 0.10);
        this.drawMesh(this.meshes.box, M4.trs(0, gantryY, nozZ, 1.18, 0.044, 0.056), cTitan, 0.78, 0.22);

        const headH = Math.max(0.18, gantryY - clipY - 0.06);
        const headMidY = clipY + 0.078 + headH * 0.5;
        this.drawMesh(this.meshes.box, M4.trs(nozX, headMidY, nozZ, 0.20, headH, 0.19), cDark, 0.62, 0.26);
        this.drawMesh(this.meshes.box, M4.trs(nozX, headMidY + 0.01, nozZ + 0.098, 0.12, 0.024, 0.012), cGold, 0.2, 0.15, 0.9);
        this.drawMesh(this.meshes.box, M4.trs(nozX, clipY + 0.082, nozZ, 0.095, 0.054, 0.095), cSilver, 0.94, 0.12);
        this.drawMesh(this.meshes.cone, M4.trs(nozX, clipY + 0.036, nozZ, 0.064, 0.072, 0.064), cGold, 0.94, 0.12);
        this.drawMesh(this.meshes.cyl, M4.trs(nozX, clipY + 0.005, nozZ, 0.040, 0.024, 0.040), cAmber, 0.1, 0.1, 1.0);

        const tubePts = [
          [spX, spY + 0.21, spZ],
          [px + 0.06, 0.76, -0.06],
          [nozX * 0.5 + 0.24, 0.92, nozZ * 0.45 - 0.04],
          [nozX, headMidY + headH * 0.5 + 0.18, nozZ],
          [nozX, headMidY + headH * 0.5 + 0.01, nozZ]
        ];
        for (let i = 0; i < tubePts.length - 1; i++) {
          this.drawMesh(this.meshes.cyl, M4.segment(tubePts[i], tubePts[i + 1], 0.017), fil.rgb, fil.metal * 0.6, 0.25, 0.18);
        }

        const printMesh = this.meshes[this.shape] || this.meshes.vase;
        this.drawMesh(printMesh, M4.trs(0, bedY + 0.034, 0, 1, 1, 1), fil.rgb, fil.metal, fil.rough, 0, 1);
      }

      /* Advance Physics */
      if (!paused) {
        this.theta += 0.115;
        this.spoolAngle += 0.028;
        this.progress += isSculpt ? 0.0009 : 0.0014;
        if (this.progress > 1.08) this.progress = isSculpt ? 0.22 : 0.08;
      }
    }

    destroy() {
      this.ok = false;
      if (this.gl) {
        try {
          if (!this.gl.isContextLost()) {
            this.gl.getExtension('WEBGL_lose_context')?.loseContext();
          }
        } catch (_) { /* ignore */ }
        this.gl = null;
      }
      this.canvas = null;
    }
  }

  window.J3DHeaderPrinter = { WebGLPrinter3D, FILAMENTS };
})();
