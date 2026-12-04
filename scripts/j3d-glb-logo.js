/* ==========================================================================
   Jenny's 3D Druckparadies — Zero-Dependency WebGL2 PBR GLB Logo Renderer
   Loads official ./assets/branding/j3d-monogram.glb (8 beveled PBR meshes)
   Anisotropic Brushed Metallic Gold · Clearcoat Glossy Magenta · Studio IBL
   Staggered 8-Part Z-Axis Assembly Animation · Interactive 3D Mouse Tilt
   ========================================================================== */

(() => {
  'use strict';

  const VS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNorm;
  uniform mat4 uMVP;
  uniform mat4 uModel;
  uniform vec3 uOffset;
  out vec3 vWorldPos;
  out vec3 vNormal;
  out vec3 vLocalPos;
  void main() {
    vec3 p = aPos + uOffset;
    vec4 wp = uModel * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    vNormal = mat3(uModel) * aNorm;
    vLocalPos = aPos;
    gl_Position = uMVP * wp;
  }`;

  const FS = `#version 300 es
  precision highp float;
  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec3 vLocalPos;
  uniform vec3 uCamPos;
  uniform vec3 uBaseColor;
  uniform float uMetallic;
  uniform float uRoughness;
  uniform float uAlpha;
  uniform float uTime;
  out vec4 fragColor;

  /* Procedural luxury studio softbox environment reflection */
  vec3 sampleStudioEnv(vec3 R, vec3 lp) {
    float y = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
    /* Deep espresso-amber dark bands create true 18k metallic gold contrast on flat faces */
    float diag = sin((lp.x * 2.1 + lp.y * 1.3) + sin(uTime * 0.65) * 1.4);
    float band = smoothstep(-0.6, 0.85, diag);
    vec3 darkBand = vec3(0.22, 0.14, 0.04);
    vec3 warmMid  = vec3(0.92, 0.74, 0.34);
    vec3 hiSpec   = vec3(1.38, 1.24, 0.88);
    vec3 env = mix(darkBand, warmMid, mix(y, band, 0.58));
    float sheen = pow(max(0.0, cos((lp.x * 1.9 - lp.y * 1.1) - uTime * 1.15)), 10.0);
    float topBox = pow(max(0.0, dot(R, normalize(vec3(-0.32, 0.78, 0.54)))), 12.0);
    float rimR = pow(max(0.0, dot(R, normalize(vec3(0.86, 0.22, 0.44)))), 6.0);
    env += hiSpec * (sheen * 0.68 + topBox * 0.85);
    env += vec3(0.96, 0.78, 0.38) * rimR * 0.45;
    return env;
  }

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);

    /* Fine brushed radial-linear metal grain */
    float grain = sin(vLocalPos.x * 28.0 + vLocalPos.y * 9.0) * 0.032 * uMetallic;
    float rough = clamp(uRoughness + grain, 0.08, 0.55);
    vec3 albedo = uBaseColor;
    /* Deepen gold & magenta slightly prior to linear lighting so specular bands pop */
    vec3 linBase = pow(max(albedo, vec3(0.001)), vec3(1.55));

    vec3 F0 = mix(vec3(0.05), linBase * 1.25, uMetallic);
    float NdotV = max(dot(N, V), 0.001);
    vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - NdotV, 4.0);

    vec3 R = reflect(-V, N);
    vec3 envSpec = sampleStudioEnv(R, vLocalPos);

    /* 3-point key / rim / magenta-bounce analytic lights */
    vec3 L1 = normalize(vec3(-0.55, 0.68, 0.76));
    vec3 L2 = normalize(vec3(0.82, -0.35, 0.52));
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float shininess = mix(120.0, 22.0, rough);
    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);
    float spec1 = pow(max(dot(N, H1), 0.0), shininess) * 1.45;
    float spec2 = pow(max(dot(N, H2), 0.0), shininess * 0.55) * 0.52;

    /* Sculpted bevel side darkening gives deep physical extrusion contrast */
    float sideFactor = mix(0.62, 1.0, abs(N.z));
    float magShade = mix(0.65, 1.18, smoothstep(-0.7, 0.85, vLocalPos.y * 0.9 + vLocalPos.x * 0.35));

    vec3 metalCol = linBase * envSpec * 1.35 + vec3(1.0, 0.93, 0.72) * (spec1 * 0.85 + spec2 * 0.32);
    vec3 paintCol = linBase * magShade * (0.28 + diff1 * 1.05 + diff2 * 0.36) +
                    vec3(1.0, 0.82, 0.93) * pow(max(dot(N, H1), 0.0), 64.0) * 0.85 +
                    vec3(0.95, 0.24, 0.62) * pow(1.0 - NdotV, 3.0) * 0.38;

    vec3 color = mix(paintCol, metalCol, uMetallic) * sideFactor;
    color *= (1.0 + grain * 1.6);

    /* Crisp Fresnel edge catch-light on beveled rims */
    float rim = pow(1.0 - NdotV, 2.8);
    color += mix(vec3(1.0, 0.38, 0.72), vec3(1.0, 0.90, 0.62), uMetallic) * rim * 0.28;

    /* Filmic ACES tone map */
    color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
    color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));

    fragColor = vec4(color * uAlpha, uAlpha);
  }`;

  /* Minimal column-major 4x4 matrix helpers */
  const M4 = {
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          o[c * 4 + r] =
            a[r] * b[c * 4] +
            a[4 + r] * b[c * 4 + 1] +
            a[8 + r] * b[c * 4 + 2] +
            a[12 + r] * b[c * 4 + 3];
        }
      }
      return o;
    },
    persp(fov, aspect, near, far) {
      const f = 1 / Math.tan(fov * 0.5);
      const nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ]);
    },
    lookAt(ex, ey, ez) {
      const len = Math.hypot(ex, ey, ez) || 1;
      const zx = ex / len, zy = ey / len, zz = ez / len;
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
    rotYX(yaw, pitch, scale) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cx = Math.cos(pitch), sx = Math.sin(pitch);
      const ry = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
      const rx = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]);
      const sc = new Float32Array([scale, 0, 0, 0, 0, scale, 0, 0, 0, 0, scale, 0, 0, 0, 0, 1]);
      return M4.mul(M4.mul(ry, rx), sc);
    }
  };

  /* Build order for authentic bottom-to-top 3D printing assembly */
  const BUILD_DELAY = {
    Wave3_Base_Magenta: 0.0,
    Wave2_Layer_Magenta: 0.08,
    Wave1_Layer_Magenta: 0.16,
    Wave0_Master_Gold: 0.25,
    J_Sculpted_Gold: 0.36,
    Num3_Glossy_Magenta: 0.48,
    D_Outer_Magenta: 0.58,
    D_Inner_ChampagneGold: 0.67
  };

  let cachedModelPromise = null;

  function parseGLB(buf) {
    const dv = new DataView(buf);
    const magic = dv.getUint32(0, true);
    if (magic !== 0x46546c67) throw new Error('Invalid GLB magic');
    const jsonLen = dv.getUint32(12, true);
    const jsonText = new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen));
    const gltf = JSON.parse(jsonText);
    const binStart = 20 + jsonLen + 8;

    const materials = (gltf.materials || []).map((m) => {
      const p = m.pbrMetallicRoughness || {};
      const c = p.baseColorFactor || [0.83, 0.69, 0.22, 1];
      return {
        color: [c[0], c[1], c[2]],
        metallic: p.metallicFactor ?? 0.5,
        roughness: p.roughnessFactor ?? 0.25
      };
    });

    /* Compute global center to normalize geometry around origin */
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    const rawMeshes = (gltf.meshes || []).map((mesh) => {
      const prim = mesh.primitives[0];
      const ia = gltf.accessors[prim.indices];
      const iv = gltf.bufferViews[ia.bufferView];
      const iOff = binStart + (iv.byteOffset || 0) + (ia.byteOffset || 0);
      const indices = ia.componentType === 5123
        ? new Uint16Array(buf, iOff, ia.count)
        : new Uint32Array(buf, iOff, ia.count);

      const pa = gltf.accessors[prim.attributes.POSITION];
      const pv = gltf.bufferViews[pa.bufferView];
      const pOff = binStart + (pv.byteOffset || 0) + (pa.byteOffset || 0);
      const pos = new Float32Array(buf, pOff, pa.count * 3);

      for (let i = 0; i < pos.length; i += 3) {
        if (pos[i] < minX) minX = pos[i];
        if (pos[i] > maxX) maxX = pos[i];
        if (pos[i + 1] < minY) minY = pos[i + 1];
        if (pos[i + 1] > maxY) maxY = pos[i + 1];
        if (pos[i + 2] < minZ) minZ = pos[i + 2];
        if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
      }
      return {
        name: mesh.name || '',
        mat: materials[prim.material] || materials[0],
        indices,
        pos,
        delay: BUILD_DELAY[mesh.name] ?? 0.3
      };
    });

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const scale = 2.0 / Math.max(maxX - minX, 1);

    /* Expand triangles with crisp face normals (keeps front/back flat faces razor sharp) */
    return rawMeshes.map((rm) => {
      const triCount = Math.floor(rm.indices.length / 3);
      const outPos = new Float32Array(triCount * 9);
      const outNorm = new Float32Array(triCount * 9);
      for (let t = 0; t < triCount; t++) {
        const i0 = rm.indices[t * 3] * 3;
        const i1 = rm.indices[t * 3 + 1] * 3;
        const i2 = rm.indices[t * 3 + 2] * 3;
        const ax = (rm.pos[i0] - cx) * scale, ay = (rm.pos[i0 + 1] - cy) * scale, az = (rm.pos[i0 + 2] - cz) * scale;
        const bx = (rm.pos[i1] - cx) * scale, by = (rm.pos[i1 + 1] - cy) * scale, bz = (rm.pos[i1 + 2] - cz) * scale;
        const cxp = (rm.pos[i2] - cx) * scale, cyp = (rm.pos[i2 + 1] - cy) * scale, czp = (rm.pos[i2 + 2] - cz) * scale;
        const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
        const e2x = cxp - ax, e2y = cyp - ay, e2z = czp - az;
        let nx = e1y * e2z - e1z * e2y;
        let ny = e1z * e2x - e1x * e2z;
        let nz = e1x * e2y - e1y * e2x;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const o = t * 9;
        outPos[o] = ax; outPos[o + 1] = ay; outPos[o + 2] = az;
        outPos[o + 3] = bx; outPos[o + 4] = by; outPos[o + 5] = bz;
        outPos[o + 6] = cxp; outPos[o + 7] = cyp; outPos[o + 8] = czp;
        outNorm[o] = nx; outNorm[o + 1] = ny; outNorm[o + 2] = nz;
        outNorm[o + 3] = nx; outNorm[o + 4] = ny; outNorm[o + 5] = nz;
        outNorm[o + 6] = nx; outNorm[o + 7] = ny; outNorm[o + 8] = nz;
      }
      return {
        name: rm.name,
        mat: rm.mat,
        delay: rm.delay,
        pos: outPos,
        norm: outNorm,
        vertCount: triCount * 3
      };
    });
  }

  function loadModel(url) {
    if (!cachedModelPromise) {
      cachedModelPromise = fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.arrayBuffer();
        })
        .then(parseGLB);
    }
    return cachedModelPromise;
  }

  class J3DGlbLogo {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.url = opts.url || './assets/branding/j3d-monogram.glb';
      this.reduced = !!opts.reduced;
      this.gl = null;
      this.prog = null;
      this.vaos = [];
      this.ok = false;
      this.disposed = false;
      this.startT = performance.now();
      this.animT = this.reduced ? 5.0 : 0.0;
      this.targetYaw = -0.18;
      this.targetPitch = 0.08;
      this.yaw = this.targetYaw;
      this.pitch = this.targetPitch;
      this.pointerActive = false;
      this.onFallback = opts.onFallback || null;
      this.init();
    }

    init() {
      const gl = this.canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        powerPreference: 'high-performance'
      });
      if (!gl) {
        if (this.onFallback) this.onFallback();
        return;
      }
      this.gl = gl;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.error('J3DGlbLogo shader error:', gl.getShaderInfoLog(s));
          return null;
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VS);
      const fs = compile(gl.FRAGMENT_SHADER, FS);
      if (!vs || !fs) {
        if (this.onFallback) this.onFallback();
        return;
      }
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('J3DGlbLogo link error:', gl.getProgramInfoLog(prog));
        if (this.onFallback) this.onFallback();
        return;
      }
      this.prog = prog;
      this.u = {
        uMVP: gl.getUniformLocation(prog, 'uMVP'),
        uModel: gl.getUniformLocation(prog, 'uModel'),
        uOffset: gl.getUniformLocation(prog, 'uOffset'),
        uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
        uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
        uMetallic: gl.getUniformLocation(prog, 'uMetallic'),
        uRoughness: gl.getUniformLocation(prog, 'uRoughness'),
        uAlpha: gl.getUniformLocation(prog, 'uAlpha'),
        uTime: gl.getUniformLocation(prog, 'uTime')
      };

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      loadModel(this.url)
        .then((parts) => {
          if (this.disposed || !this.gl) return;
          this.vaos = parts.map((p) => {
            const vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            const pb = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, pb);
            gl.bufferData(gl.ARRAY_BUFFER, p.pos, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

            const nb = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, nb);
            gl.bufferData(gl.ARRAY_BUFFER, p.norm, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
            gl.bindVertexArray(null);
            return { vao, pb, nb, count: p.vertCount, mat: p.mat, delay: p.delay };
          });
          this.ok = true;
          this.startT = performance.now();
          this.render();
        })
        .catch(() => {
          if (!this.disposed && this.onFallback) this.onFallback();
        });
    }

    replay() {
      if (this.reduced) return;
      this.startT = performance.now();
      this.animT = 0;
    }

    setPointer(nx, ny, active) {
      this.pointerActive = active;
      if (active) {
        this.targetYaw = nx * 0.42;
        this.targetPitch = ny * 0.24;
      }
    }

    render() {
      if (!this.ok || !this.gl || !this.canvas) return;
      const gl = this.gl;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = this.canvas.clientWidth || 96;
      const ch = this.canvas.clientHeight || 62;
      const pw = Math.max(64, Math.round(cw * dpr));
      const ph = Math.max(40, Math.round(ch * dpr));
      if (this.canvas.width !== pw || this.canvas.height !== ph) {
        this.canvas.width = pw;
        this.canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.prog);

      const elapsed = this.reduced ? 4.0 : (performance.now() - this.startT) * 0.001;
      if (!this.pointerActive) {
        this.targetYaw = this.reduced ? -0.2 : Math.sin(elapsed * 0.95) * 0.26 - 0.06;
        this.targetPitch = this.reduced ? 0.08 : Math.cos(elapsed * 0.65) * 0.07 + 0.06;
      }
      this.yaw += (this.targetYaw - this.yaw) * 0.1;
      this.pitch += (this.targetPitch - this.pitch) * 0.1;

      const camZ = 3.1;
      const vp = M4.mul(M4.persp(0.5, cw / Math.max(1, ch), 0.1, 20), M4.lookAt(0, 0.04, camZ));
      const model = M4.rotYX(this.yaw, this.pitch, 1.06);

      gl.uniformMatrix4fv(this.u.uMVP, false, vp);
      gl.uniformMatrix4fv(this.u.uModel, false, model);
      gl.uniform3f(this.u.uCamPos, 0, 0.04, camZ);
      gl.uniform1f(this.u.uTime, elapsed);

      for (let i = 0; i < this.vaos.length; i++) {
        const part = this.vaos[i];
        const t = Math.max(0, Math.min(1, (elapsed - part.delay) / 0.52));
        if (t <= 0.001) continue;
        /* Quintic ease-out magnetic snap along Z & subtle Y lift */
        const ease = 1 - Math.pow(1 - t, 4);
        const zOff = (1 - ease) * 0.85;
        const yOff = (1 - ease) * -0.18;
        gl.uniform3f(this.u.uOffset, 0, yOff, zOff);
        gl.uniform3f(this.u.uBaseColor, part.mat.color[0], part.mat.color[1], part.mat.color[2]);
        gl.uniform1f(this.u.uMetallic, part.mat.metallic);
        gl.uniform1f(this.u.uRoughness, part.mat.roughness);
        gl.uniform1f(this.u.uAlpha, Math.min(1, t * 2.2));
        gl.bindVertexArray(part.vao);
        gl.drawArrays(gl.TRIANGLES, 0, part.count);
      }
      gl.bindVertexArray(null);
    }

    destroy() {
      this.disposed = true;
      this.ok = false;
      if (this.gl) {
        try {
          if (!this.gl.isContextLost()) {
            this.gl.getExtension('WEBGL_lose_context')?.loseContext();
          }
        } catch (_) {}
        this.gl = null;
      }
      this.vaos = [];
      this.canvas = null;
    }
  }

  window.J3DGlbLogo = J3DGlbLogo;
})();
