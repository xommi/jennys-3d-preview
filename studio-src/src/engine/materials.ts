import * as THREE from 'three';
import { FILAMENTS, FILAMENT_MAP } from '../data/catalog';
import type { FilamentDef, FilamentFinish, SceneObject, ShadeMode } from '../types';

/* ── Deterministic fast PRNG for reproducible textures ── */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fbm2(x: number, y: number, seed = 11): number {
  const hash = (ix: number, iy: number) => {
    const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const noise = (px: number, py: number) => {
    const ix = Math.floor(px), iy = Math.floor(py);
    const fx = px - ix, fy = py - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  let v = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * noise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return v;
}

const textureCache = new Map<string, THREE.CanvasTexture>();
const orbDataUrlCache = new Map<string, string>();

function configureTex(tex: THREE.CanvasTexture, repeatX = 1.5, repeatY = 1.5, srgb = true): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function getWoodTextures(hex1: string, hex2: string): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const key = `wood:${hex1}:${hex2}`;
  if (textureCache.has(`${key}:map`)) {
    return { map: textureCache.get(`${key}:map`)!, bump: textureCache.get(`${key}:bump`)! };
  }
  const size = 256;
  const cMap = document.createElement('canvas'); cMap.width = cMap.height = size;
  const cBump = document.createElement('canvas'); cBump.width = cBump.height = size;
  const ctxM = cMap.getContext('2d')!;
  const ctxB = cBump.getContext('2d')!;
  const imgM = ctxM.createImageData(size, size);
  const imgB = ctxB.createImageData(size, size);
  const col1 = new THREE.Color(hex1);
  const col2 = new THREE.Color(hex2);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const warp = fbm2(u * 4.5, v * 1.4, 17) * 0.42;
      const rings = Math.sin((u * 18 + warp * 9) * Math.PI * 2) * 0.5 + 0.5;
      const streak = fbm2(u * 42, v * 5, 31);
      const t = Math.min(1, Math.max(0, rings * 0.62 + streak * 0.38));
      const idx = (y * size + x) * 4;
      imgM.data[idx] = Math.round((col1.r * (1 - t) + col2.r * t) * 255);
      imgM.data[idx + 1] = Math.round((col1.g * (1 - t) + col2.g * t) * 255);
      imgM.data[idx + 2] = Math.round((col1.b * (1 - t) + col2.b * t) * 255);
      imgM.data[idx + 3] = 255;
      const bv = Math.round((t * 0.75 + streak * 0.25) * 255);
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;
    }
  }
  ctxM.putImageData(imgM, 0, 0);
  ctxB.putImageData(imgB, 0, 0);
  const map = configureTex(new THREE.CanvasTexture(cMap), 0.025, 0.025, true);
  const bump = configureTex(new THREE.CanvasTexture(cBump), 0.025, 0.025, false);
  textureCache.set(`${key}:map`, map);
  textureCache.set(`${key}:bump`, bump);
  return { map, bump };
}

function getMarbleTexture(hex1: string, hex2: string): THREE.CanvasTexture {
  const key = `marble:${hex1}:${hex2}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const size = 256;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const c1 = new THREE.Color(hex1);
  const c2 = new THREE.Color(hex2);
  const rnd = mulberry32(901);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const n = fbm2(u * 5.2, v * 5.2, 42);
      const vein = Math.pow(1 - Math.abs(Math.sin((u * 3.1 + v * 2.2 + n * 2.4) * Math.PI)), 6.0);
      const speck = rnd() > 0.992 ? 0.55 : 0;
      const t = Math.min(1, vein * 0.65 + n * 0.16 + speck);
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((c1.r * (1 - t) + c2.r * t) * 255);
      img.data[idx + 1] = Math.round((c1.g * (1 - t) + c2.g * t) * 255);
      img.data[idx + 2] = Math.round((c1.b * (1 - t) + c2.b * t) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = configureTex(new THREE.CanvasTexture(c), 0.02, 0.02, true);
  textureCache.set(key, tex);
  return tex;
}

function getCarbonTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const key = 'carbon:twill';
  if (textureCache.has(`${key}:map`)) {
    return { map: textureCache.get(`${key}:map`)!, bump: textureCache.get(`${key}:bump`)! };
  }
  const size = 64;
  const cM = document.createElement('canvas'); cM.width = cM.height = size;
  const cB = document.createElement('canvas'); cB.width = cB.height = size;
  const xm = cM.getContext('2d')!;
  const xb = cB.getContext('2d')!;
  const cell = 8;
  for (let gy = 0; gy < size / cell; gy++) {
    for (let gx = 0; gx < size / cell; gx++) {
      const phase = (gx + gy) % 4;
      const isWarp = phase < 2;
      const grad = isWarp
        ? xm.createLinearGradient(gx * cell, gy * cell, (gx + 1) * cell, gy * cell)
        : xm.createLinearGradient(gx * cell, gy * cell, gx * cell, (gy + 1) * cell);
      grad.addColorStop(0, isWarp ? '#181a1e' : '#25282f');
      grad.addColorStop(0.5, isWarp ? '#343841' : '#3e424c');
      grad.addColorStop(1, isWarp ? '#15171a' : '#1e2026');
      xm.fillStyle = grad;
      xm.fillRect(gx * cell, gy * cell, cell, cell);
      xb.fillStyle = isWarp ? '#c0c0c0' : '#727272';
      xb.fillRect(gx * cell, gy * cell, cell, cell);
    }
  }
  const map = configureTex(new THREE.CanvasTexture(cM), 0.16, 0.16, true);
  const bump = configureTex(new THREE.CanvasTexture(cB), 0.16, 0.16, false);
  textureCache.set(`${key}:map`, map);
  textureCache.set(`${key}:bump`, bump);
  return { map, bump };
}

function getGlitterTextures(baseHex: string): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const key = `glitter:${baseHex}`;
  if (textureCache.has(`${key}:map`)) {
    return { map: textureCache.get(`${key}:map`)!, bump: textureCache.get(`${key}:bump`)! };
  }
  const size = 256;
  const cM = document.createElement('canvas'); cM.width = cM.height = size;
  const cB = document.createElement('canvas'); cB.width = cB.height = size;
  const xm = cM.getContext('2d')!;
  const xb = cB.getContext('2d')!;
  xm.fillStyle = baseHex;
  xm.fillRect(0, 0, size, size);
  xb.fillStyle = '#808080';
  xb.fillRect(0, 0, size, size);
  const rnd = mulberry32(7731);
  const flecks = ['#ffffff', '#dce6ff', '#f3e5c8', '#b8c9f0', '#e8d0f2'];
  for (let i = 0; i < 1600; i++) {
    const x = rnd() * size, y = rnd() * size;
    const r = 0.6 + rnd() * 1.4;
    const bright = rnd();
    xm.fillStyle = bright > 0.72 ? flecks[Math.floor(rnd() * flecks.length)] : 'rgba(255,255,255,0.22)';
    xm.fillRect(x, y, r, r);
    const bv = Math.round(128 + (bright - 0.3) * 127);
    xb.fillStyle = `rgb(${bv},${bv},${bv})`;
    xb.fillRect(x, y, r, r);
  }
  const map = configureTex(new THREE.CanvasTexture(cM), 0.055, 0.055, true);
  const bump = configureTex(new THREE.CanvasTexture(cB), 0.055, 0.055, false);
  textureCache.set(`${key}:map`, map);
  textureCache.set(`${key}:bump`, bump);
  return { map, bump };
}

export function getLayerLinesBump(): THREE.CanvasTexture {
  const key = 'bump:layerlines';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const w = 16, h = 128;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < h; y++) {
    const s = Math.sin((y / 4) * Math.PI * 2) * 0.5 + 0.5;
    const v = Math.round(100 + s * 110);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, w, 1);
  }
  const tex = configureTex(new THREE.CanvasTexture(c), 0.05, 0.14, false);
  textureCache.set(key, tex);
  return tex;
}

/* ── Build Plate Procedural Texture (Dark Carbon Textured PEI or Warm Porcelain Grid) ── */
export function getBuildPlateTexture(wMm: number, dMm: number, dark: boolean): THREE.CanvasTexture {
  const key = `plate:${wMm}x${dMm}:${dark ? 'd' : 'l'}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const cw = 1024;
  const ch = Math.max(512, Math.round((cw * dMm) / wMm));
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d')!;

  if (dark) {
    ctx.fillStyle = '#181a1e';
    ctx.fillRect(0, 0, cw, ch);
    // Fine textured PEI speckles
    const rnd = mulberry32(4242);
    for (let i = 0; i < 16000; i++) {
      const v = rnd() > 0.5 ? 36 : 16;
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.34)`;
      ctx.fillRect(rnd() * cw, rnd() * ch, 1.8, 1.8);
    }
  } else {
    ctx.fillStyle = '#f8f7f4';
    ctx.fillRect(0, 0, cw, ch);
    const rnd = mulberry32(4242);
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.015)';
      ctx.fillRect(rnd() * cw, rnd() * ch, 2, 2);
    }
  }

  const pxPerMmX = cw / wMm;
  const pxPerMmY = ch / dMm;

  // 10mm minor grid & 50mm major grid
  for (let x = 0; x <= wMm; x += 10) {
    const px = x * pxPerMmX;
    const isMajor = Math.abs(x - wMm / 2) < 0.1 || x % 50 === 0;
    ctx.strokeStyle = dark
      ? (isMajor ? 'rgba(212,175,106,0.22)' : 'rgba(255,255,255,0.055)')
      : (isMajor ? 'rgba(30,34,42,0.13)' : 'rgba(30,34,42,0.048)');
    ctx.lineWidth = isMajor ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, ch); ctx.stroke();
  }
  for (let y = 0; y <= dMm; y += 10) {
    const py = y * pxPerMmY;
    const isMajor = Math.abs(y - dMm / 2) < 0.1 || y % 50 === 0;
    ctx.strokeStyle = dark
      ? (isMajor ? 'rgba(212,175,106,0.22)' : 'rgba(255,255,255,0.055)')
      : (isMajor ? 'rgba(30,34,42,0.13)' : 'rgba(30,34,42,0.048)');
    ctx.lineWidth = isMajor ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(cw, py); ctx.stroke();
  }

  // Outer precision border
  ctx.strokeStyle = dark ? 'rgba(212,175,106,0.58)' : 'rgba(184,147,82,0.48)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, cw - 20, ch - 20);

  // Clean subtle corner dimension text
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillStyle = dark ? 'rgba(212,175,106,0.62)' : 'rgba(60,65,75,0.38)';
  ctx.textAlign = 'right';
  ctx.fillText(`${wMm} × ${dMm} mm`, cw - 28, ch - 26);
  ctx.textAlign = 'left';
  ctx.fillText('J3D STUDIO · TEXTURED PEI', 28, ch - 26);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/* ── Special Diagnostic & Silk Shader Materials ── */
export function buildMaterialForObject(
  obj: SceneObject,
  amsSlots: string[],
  shadeMode: ShadeMode,
  clipPlane: THREE.Plane | null,
  showLayerLines: boolean,
  wireframe: boolean,
): THREE.Material {
  const planes = clipPlane ? [clipPlane] : [];

  // Hole / CSG cutting body preview
  if (obj.isHole) {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c91872'),
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      wireframe,
      clippingPlanes: planes,
      side: THREE.DoubleSide,
    });
  }

  if (shadeMode === 'clay') {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c8b6a6'),
      roughness: 0.78,
      metalness: 0.02,
      wireframe,
      clippingPlanes: planes,
      side: THREE.DoubleSide,
    });
  }

  if (shadeMode === 'xray') {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      clippingPlanes: planes,
      clipping: planes.length > 0,
      uniforms: {
        uColor: { value: new THREE.Color('#6ecbff') },
        uRim: { value: new THREE.Color('#e06ca8') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vView;
        #include <clipping_planes_pars_vertex>
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
          #include <clipping_planes_vertex>
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uRim;
        varying vec3 vNormal;
        varying vec3 vView;
        #include <clipping_planes_pars_fragment>
        void main() {
          #include <clipping_planes_fragment>
          float f = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
          float edge = pow(clamp(f, 0.0, 1.0), 1.75);
          vec3 col = mix(uColor, uRim, edge * 0.72);
          gl_FragColor = vec4(col, 0.14 + edge * 0.68);
        }
      `,
    });
  }

  if (shadeMode === 'zebra') {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      clippingPlanes: planes,
      clipping: planes.length > 0,
      vertexShader: `
        varying vec3 vWorldN;
        varying vec3 vWorldP;
        #include <clipping_planes_pars_vertex>
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldP = wp.xyz;
          vWorldN = normalize(mat3(modelMatrix) * normal);
          vec4 mvPosition = viewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;
          #include <clipping_planes_vertex>
        }
      `,
      fragmentShader: `
        varying vec3 vWorldN;
        varying vec3 vWorldP;
        #include <clipping_planes_pars_fragment>
        void main() {
          #include <clipping_planes_fragment>
          vec3 V = normalize(cameraPosition - vWorldP);
          vec3 R = reflect(-V, normalize(vWorldN));
          float band = smoothstep(-0.08, 0.08, sin(R.y * 30.0 + R.x * 9.0));
          vec3 col = mix(vec3(0.08, 0.09, 0.12), vec3(0.96, 0.95, 0.92), band);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  if (shadeMode === 'overhang') {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      clippingPlanes: planes,
      clipping: planes.length > 0,
      vertexShader: `
        varying vec3 vWorldN;
        #include <clipping_planes_pars_vertex>
        void main() {
          vWorldN = normalize(mat3(modelMatrix) * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <clipping_planes_vertex>
        }
      `,
      fragmentShader: `
        varying vec3 vWorldN;
        #include <clipping_planes_pars_fragment>
        void main() {
          #include <clipping_planes_fragment>
          vec3 n = normalize(vWorldN);
          float l = 0.48 + 0.52 * max(0.0, dot(n, normalize(vec3(0.4, 0.85, 0.45))));
          vec3 okCol = vec3(0.78, 0.83, 0.86) * l;
          vec3 warnCol = vec3(0.94, 0.56, 0.12) * l;
          vec3 badCol = vec3(0.89, 0.17, 0.34) * l;
          vec3 col = n.y < -0.71 ? badCol : (n.y < -0.50 ? warnCol : okCol);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  // Real Photorealistic PBR Material
  const resolvedFilId =
    obj.amsSlot !== null && obj.amsSlot !== undefined && amsSlots[obj.amsSlot]
      ? amsSlots[obj.amsSlot]
      : obj.filamentId;
  const fil: FilamentDef = FILAMENT_MAP[resolvedFilId] || FILAMENT_MAP.pearl;
  const finish: FilamentFinish = obj.customFinish || fil.finish;
  const primaryHex = obj.customHex || fil.hex;
  const secondaryHex = obj.dualHex || fil.hex2 || '#12735c';
  const roughness = obj.customRough ?? fil.roughness;
  const metalness = obj.customMetal ?? fil.metalness;
  const clearcoat = obj.customCoat ?? fil.clearcoat;
  const alpha = obj.customAlpha ?? fil.opacity ?? 1;

  // Dual-Silk or Rainbow Silk world-space enhanced PBR shader
  if (finish === 'dual' || finish === 'rainbow' || obj.dualHex) {
    const isRainbow = finish === 'rainbow';
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(primaryHex),
      roughness,
      metalness: Math.max(metalness, 0.52),
      clearcoat: Math.max(clearcoat, 0.8),
      clearcoatRoughness: 0.12,
      transparent: alpha < 0.99,
      opacity: alpha,
      wireframe,
      clippingPlanes: planes,
      side: THREE.DoubleSide,
    });
    const cA = new THREE.Color(primaryHex);
    const cB = new THREE.Color(secondaryHex);
    const angRad = ((obj.dualAngle ?? 25) * Math.PI) / 180;
    mat.customProgramCacheKey = () => (isRainbow ? 'j3d-rainbow-v1' : 'j3d-dual-v1');
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uDualA = { value: cA };
      shader.uniforms.uDualB = { value: cB };
      shader.uniforms.uDualDir = { value: new THREE.Vector2(Math.cos(angRad), Math.sin(angRad)) };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vJ3dWorldPos;\nvarying vec3 vJ3dWorldNorm;')
        .replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nvJ3dWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvJ3dWorldNorm = normalize(mat3(modelMatrix) * objectNormal);',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform vec3 uDualA;
          uniform vec3 uDualB;
          uniform vec2 uDualDir;
          varying vec3 vJ3dWorldPos;
          varying vec3 vJ3dWorldNorm;
          vec3 j3dHsv(float h, float s, float v) {
            vec3 p = abs(fract(vec3(h) + vec3(0.0, 2.0/3.0, 1.0/3.0)) * 6.0 - 3.0);
            return v * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), s);
          }`,
        )
        .replace(
          '#include <color_fragment>',
          isRainbow
            ? `#include <color_fragment>
               float rHue = fract(vJ3dWorldPos.y * 0.0085 + 0.05 * dot(normalize(vJ3dWorldNorm.xz + 0.0001), uDualDir));
               diffuseColor.rgb = j3dHsv(rHue, 0.68, 0.92);`
            : `#include <color_fragment>
               float dMix = smoothstep(-0.55, 0.55, dot(normalize(vJ3dWorldNorm.xz + vec2(0.0001)), uDualDir));
               diffuseColor.rgb = mix(uDualA, uDualB, dMix);`,
        );
    };
    if (showLayerLines) {
      mat.bumpMap = getLayerLinesBump();
      mat.bumpScale = 0.08;
    }
    return mat;
  }

  const params: THREE.MeshPhysicalMaterialParameters = {
    color: new THREE.Color(primaryHex),
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness: finish === 'matte' || finish === 'wood' ? 0.65 : 0.14,
    wireframe,
    clippingPlanes: planes,
    side: THREE.DoubleSide,
    envMapIntensity: finish === 'silk' || finish === 'metal' ? 1.35 : 0.95,
  };

  if (obj.kind === 'lithophane' || (obj.bakedMesh?.colors && obj.bakedMesh.colors.length === obj.bakedMesh.positions.length)) {
    params.vertexColors = true;
    params.color = new THREE.Color('#ffffff');
    params.roughness = obj.customRough ?? 0.52;
    params.metalness = 0.0;
    params.clearcoat = 0.14;
  }

  if (obj.emissiveHex) {
    params.emissive = new THREE.Color(obj.emissiveHex);
    params.emissiveIntensity = obj.emissiveIntensity ?? 1.8;
  }

  if (finish === 'wood') {
    const wt = getWoodTextures(primaryHex, fil.hex2 || '#6b472b');
    params.color = new THREE.Color('#ffffff');
    params.map = wt.map;
    params.bumpMap = wt.bump;
    params.bumpScale = 0.28;
    params.roughness = obj.customRough ?? 0.74;
    params.metalness = 0.0;
    params.clearcoat = 0.05;
  } else if (finish === 'marble') {
    params.color = new THREE.Color('#ffffff');
    params.map = getMarbleTexture(primaryHex, fil.hex2 || '#7d7b76');
    if (showLayerLines) {
      params.bumpMap = getLayerLinesBump();
      params.bumpScale = 0.06;
    }
  } else if (finish === 'carbon') {
    const ct = getCarbonTextures();
    params.color = new THREE.Color('#ffffff');
    params.map = ct.map;
    params.bumpMap = ct.bump;
    params.bumpScale = 0.34;
    params.roughness = obj.customRough ?? 0.42;
    params.metalness = obj.customMetal ?? 0.28;
  } else if (finish === 'glitter') {
    const gt = getGlitterTextures(primaryHex);
    params.color = new THREE.Color('#ffffff');
    params.map = gt.map;
    params.bumpMap = gt.bump;
    params.bumpScale = 0.25;
    params.roughness = obj.customRough ?? 0.32;
    params.metalness = obj.customMetal ?? 0.58;
    params.clearcoat = 0.78;
  } else if (finish === 'glass') {
    params.color = new THREE.Color(obj.customHex || '#d7e1e8');
    params.transparent = true;
    params.opacity = Math.min(alpha, 0.80);
    params.roughness = obj.customRough ?? 0.26;
    params.metalness = 0.04;
    params.clearcoat = 0.96;
    params.clearcoatRoughness = 0.09;
    params.sheen = 0.38;
    params.sheenRoughness = 0.42;
    params.sheenColor = new THREE.Color('#ffffff');
    params.reflectivity = 0.92;
    params.ior = 1.49;
    params.envMapIntensity = 1.28;
    params.side = THREE.FrontSide;
  } else if (showLayerLines) {
    params.bumpMap = getLayerLinesBump();
    params.bumpScale = 0.07;
  }

  if (alpha < 0.99 && finish !== 'glass') {
    params.transparent = true;
    params.opacity = alpha;
  }

  return new THREE.MeshPhysicalMaterial(params);
}

/* ── Generate Glossy 2D Canvas PBR Sphere Swatches for the Material Inspector Orbs ── */
export function getFilamentOrbImage(filId: string): string {
  if (orbDataUrlCache.has(filId)) return orbDataUrlCache.get(filId)!;
  const fil = FILAMENT_MAP[filId] || FILAMENT_MAP.pearl;
  const s = 96;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d')!;
  const r = s / 2 - 2;
  const cx = s / 2, cy = s / 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  if (fil.finish === 'dual') {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, fil.hex);
    g.addColorStop(0.48, fil.hex);
    g.addColorStop(0.55, fil.hex2 || '#12735c');
    g.addColorStop(1, fil.hex2 || '#12735c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  } else if (fil.finish === 'rainbow') {
    const g = ctx.createLinearGradient(0, s, 0, 0);
    g.addColorStop(0, '#c91872');
    g.addColorStop(0.28, '#e8963e');
    g.addColorStop(0.54, '#2eb586');
    g.addColorStop(0.8, '#3b82d6');
    g.addColorStop(1, '#9d4edd');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  } else if (fil.finish === 'wood') {
    const wt = getWoodTextures(fil.hex, fil.hex2 || '#6b472b');
    ctx.drawImage(wt.map.image as HTMLCanvasElement, 0, 0, s, s);
  } else if (fil.finish === 'marble') {
    const mt = getMarbleTexture(fil.hex, fil.hex2 || '#7d7b76');
    ctx.drawImage(mt.image as HTMLCanvasElement, 0, 0, s, s);
  } else if (fil.finish === 'carbon') {
    const ct = getCarbonTextures();
    const pat = ctx.createPattern(ct.map.image as HTMLCanvasElement, 'repeat');
    ctx.fillStyle = pat || fil.hex;
    ctx.fillRect(0, 0, s, s);
  } else if (fil.finish === 'glitter') {
    const gt = getGlitterTextures(fil.hex);
    ctx.drawImage(gt.map.image as HTMLCanvasElement, 0, 0, s, s);
  } else if (fil.finish === 'glass') {
    const g = ctx.createRadialGradient(cx - 12, cy - 14, 4, cx, cy, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#d6e1ea');
    g.addColorStop(0.8, '#9aa8b8');
    g.addColorStop(1, '#edf3f7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  } else {
    ctx.fillStyle = fil.hex;
    ctx.fillRect(0, 0, s, s);
  }

  // Spherical ambient shading
  const shade = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.36, r * 0.08, cx + r * 0.06, cy + r * 0.08, r * 1.06);
  const specAlpha = fil.finish === 'matte' || fil.finish === 'wood' ? 0.24 : fil.finish === 'glass' ? 0.85 : 0.68;
  shade.addColorStop(0, `rgba(255,255,255,${specAlpha})`);
  shade.addColorStop(0.32, 'rgba(255,255,255,0.08)');
  shade.addColorStop(0.72, 'rgba(0,0,0,0.20)');
  shade.addColorStop(1, 'rgba(0,0,0,0.58)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, s, s);

  // Crisp studio softbox highlight
  if (fil.finish !== 'matte' && fil.finish !== 'wood') {
    const hi = ctx.createRadialGradient(cx - r * 0.36, cy - r * 0.38, 0.5, cx - r * 0.36, cy - r * 0.38, r * 0.34);
    hi.addColorStop(0, 'rgba(255,255,255,0.92)');
    hi.addColorStop(0.45, 'rgba(255,255,255,0.28)');
    hi.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hi;
    ctx.fillRect(0, 0, s, s);
  }

  // Subtle bottom rim bounce
  const rim = ctx.createRadialGradient(cx + r * 0.3, cy + r * 0.52, 1, cx + r * 0.3, cy + r * 0.52, r * 0.55);
  rim.addColorStop(0, 'rgba(255,255,255,0.28)');
  rim.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, s, s);

  ctx.restore();
  const url = c.toDataURL('image/png');
  orbDataUrlCache.set(filId, url);
  return url;
}

export function warmOrbCache(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of FILAMENTS) out[f.id] = getFilamentOrbImage(f.id);
  return out;
}
