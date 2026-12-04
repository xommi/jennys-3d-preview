import * as THREE from 'three';
import { zipSync, strToU8 } from 'fflate';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { FILAMENT_MAP, MATERIAL_TYPE_MAP, PRINTER_MAP } from '../data/catalog';
import type { AuditResult, CostBreakdown, SceneObject, SlicerConfig } from '../types';

/**
 * NOTE on Coordinate System:
 * Three.js viewport uses Y-up (X = width, Y = height above build plate, Z = depth toward viewer).
 * SceneObject.pos / rot use CAD Z-up mm conventions:
 *   pos = [x, y_depth, z_height]
 *   In Three.js scene: threePos = (pos[0], pos[2], pos[1])
 * When exporting to STL / OBJ / 3MF (3D-printing slicers like Bambu Studio / PrusaSlicer):
 *   Export vertex = (wx, -wz, wy) so Z is UP and front faces -Y cleanly!
 */

export function sceneObjToThreeMatrix(obj: SceneObject): THREE.Matrix4 {
  const pos = new THREE.Vector3(obj.pos[0], obj.pos[2], obj.pos[1]);
  const euler = new THREE.Euler(
    THREE.MathUtils.degToRad(obj.rot[0]),
    THREE.MathUtils.degToRad(obj.rot[2]),
    THREE.MathUtils.degToRad(obj.rot[1]),
    'YXZ',
  );
  const quat = new THREE.Quaternion().setFromEuler(euler);
  const scl = new THREE.Vector3(obj.scale[0], obj.scale[2], obj.scale[1]);
  return new THREE.Matrix4().compose(pos, quat, scl);
}

function getResolvedHex(obj: SceneObject, amsSlots: string[]): string {
  if (obj.customHex) return obj.customHex;
  const fid = obj.amsSlot !== null && obj.amsSlot !== undefined && amsSlots[obj.amsSlot]
    ? amsSlots[obj.amsSlot]
    : obj.filamentId;
  return (FILAMENT_MAP[fid] || FILAMENT_MAP.pearl).hex;
}

function getResolvedFilId(obj: SceneObject, amsSlots: string[]): string {
  return obj.amsSlot !== null && obj.amsSlot !== undefined && amsSlots[obj.amsSlot]
    ? amsSlots[obj.amsSlot]
    : obj.filamentId;
}

function extractWorldTrianglesZUp(
  obj: SceneObject,
  geo: THREE.BufferGeometry,
): Float32Array {
  const nonIdx = geo.index ? geo.toNonIndexed() : geo;
  const posAttr = nonIdx.getAttribute('position');
  const mat = sceneObjToThreeMatrix(obj);
  const v = new THREE.Vector3();
  const out = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i).applyMatrix4(mat);
    // Convert Three Y-up -> Slicer Z-up (x, -z, y) preserving right-handed winding
    out[i * 3] = v.x;
    out[i * 3 + 1] = -v.z;
    out[i * 3 + 2] = v.y;
  }
  if (nonIdx !== geo) nonIdx.dispose();
  return out;
}

export function exportBinarySTL(
  items: { obj: SceneObject; geo: THREE.BufferGeometry }[],
): Uint8Array {
  const printable = items.filter((it) => it.obj.visible && !it.obj.isHole);
  const chunks = printable.map((it) => extractWorldTrianglesZUp(it.obj, it.geo));
  let totalTris = 0;
  for (const c of chunks) totalTris += Math.floor(c.length / 9);

  const buf = new ArrayBuffer(84 + totalTris * 50);
  const view = new DataView(buf);
  const header = 'J3D Studio v7 PRO - Jennys 3D Druckparadies (mm, Z-up)';
  for (let i = 0; i < Math.min(80, header.length); i++) view.setUint8(i, header.charCodeAt(i));
  view.setUint32(80, totalTris, true);

  let off = 84;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const ab = new THREE.Vector3(), ac = new THREE.Vector3(), n = new THREE.Vector3();

  for (const arr of chunks) {
    for (let i = 0; i + 8 < arr.length; i += 9) {
      a.set(arr[i], arr[i + 1], arr[i + 2]);
      b.set(arr[i + 3], arr[i + 4], arr[i + 5]);
      c.set(arr[i + 6], arr[i + 7], arr[i + 8]);
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      n.crossVectors(ab, ac);
      const len = n.length();
      if (len > 1e-8) n.divideScalar(len);
      view.setFloat32(off, n.x, true);
      view.setFloat32(off + 4, n.y, true);
      view.setFloat32(off + 8, n.z, true);
      view.setFloat32(off + 12, a.x, true);
      view.setFloat32(off + 16, a.y, true);
      view.setFloat32(off + 20, a.z, true);
      view.setFloat32(off + 24, b.x, true);
      view.setFloat32(off + 28, b.y, true);
      view.setFloat32(off + 32, b.z, true);
      view.setFloat32(off + 36, c.x, true);
      view.setFloat32(off + 40, c.y, true);
      view.setFloat32(off + 44, c.z, true);
      view.setUint16(off + 48, 0, true);
      off += 50;
    }
  }
  return new Uint8Array(buf);
}

export function exportWavefrontOBJ(
  items: { obj: SceneObject; geo: THREE.BufferGeometry }[],
  title: string,
): string {
  const printable = items.filter((it) => it.obj.visible && !it.obj.isHole);
  const lines: string[] = [
    `# J3D Studio v7 PRO — ${title}`,
    '# Units: millimeters (Z-up)',
  ];
  let vBase = 1;
  for (const it of printable) {
    const safeName = (it.obj.name || 'Objekt').replace(/[^a-zA-Z0-9_-]/g, '_');
    lines.push(`o ${safeName}`);
    const arr = extractWorldTrianglesZUp(it.obj, it.geo);
    const map = new Map<string, number>();
    const indices: number[] = [];
    for (let i = 0; i + 2 < arr.length; i += 3) {
      const x = arr[i], y = arr[i + 1], z = arr[i + 2];
      const key = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
      let idx = map.get(key);
      if (idx === undefined) {
        idx = vBase++;
        map.set(key, idx);
        lines.push(`v ${x.toFixed(3)} ${y.toFixed(3)} ${z.toFixed(3)}`);
      }
      indices.push(idx);
    }
    for (let i = 0; i + 2 < indices.length; i += 3) {
      if (indices[i] !== indices[i + 1] && indices[i + 1] !== indices[i + 2] && indices[i] !== indices[i + 2]) {
        lines.push(`f ${indices[i]} ${indices[i + 1]} ${indices[i + 2]}`);
      }
    }
  }
  return lines.join('\n') + '\n';
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function exportMultiColor3MF(
  items: { obj: SceneObject; geo: THREE.BufferGeometry }[],
  amsSlots: string[],
  title: string,
): Uint8Array {
  const printable = items.filter((it) => it.obj.visible && !it.obj.isHole);
  const colorList: { hex: string; name: string }[] = [];
  const colorIdxMap = new Map<string, number>();

  const getMatIdx = (obj: SceneObject) => {
    const hex = getResolvedHex(obj, amsSlots).toUpperCase();
    const fid = getResolvedFilId(obj, amsSlots);
    const label = obj.customHex ? `Farbe ${hex}` : (FILAMENT_MAP[fid]?.short || hex);
    const key = `${hex}:${label}`;
    let idx = colorIdxMap.get(key);
    if (idx === undefined) {
      idx = colorList.length;
      colorIdxMap.set(key, idx);
      colorList.push({ hex: hex.startsWith('#') ? hex : `#${hex}`, name: label });
    }
    return idx;
  };

  const objectXmls: string[] = [];
  const buildItems: string[] = [];
  let nextId = 2;

  for (const it of printable) {
    const pIdx = getMatIdx(it.obj);
    const oid = nextId++;
    const arr = extractWorldTrianglesZUp(it.obj, it.geo);
    const vMap = new Map<string, number>();
    const verts: string[] = [];
    const tris: string[] = [];
    const idxs: number[] = [];

    for (let i = 0; i + 2 < arr.length; i += 3) {
      const x = arr[i], y = arr[i + 1], z = arr[i + 2];
      const key = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
      let vi = vMap.get(key);
      if (vi === undefined) {
        vi = verts.length;
        vMap.set(key, vi);
        verts.push(`<vertex x="${x.toFixed(3)}" y="${y.toFixed(3)}" z="${z.toFixed(3)}" />`);
      }
      idxs.push(vi);
    }
    for (let i = 0; i + 2 < idxs.length; i += 3) {
      const i0 = idxs[i], i1 = idxs[i + 1], i2 = idxs[i + 2];
      if (i0 !== i1 && i1 !== i2 && i0 !== i2) {
        tris.push(`<triangle v1="${i0}" v2="${i1}" v3="${i2}" pid="1" p1="${pIdx}" />`);
      }
    }
    if (!tris.length) continue;

    objectXmls.push(
      `    <object id="${oid}" type="model" name="${escapeXml(it.obj.name || 'Teil')}" pid="1" pindex="${pIdx}">\n` +
      `      <mesh>\n` +
      `        <vertices>\n          ${verts.join('\n          ')}\n        </vertices>\n` +
      `        <triangles>\n          ${tris.join('\n          ')}\n        </triangles>\n` +
      `      </mesh>\n` +
      `    </object>`,
    );
    buildItems.push(`    <item objectid="${oid}" />`);
  }

  const baseMats = colorList
    .map((c) => `      <base name="${escapeXml(c.name)}" displaycolor="${c.hex}FF" />`)
    .join('\n');

  const modelXml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<model unit="millimeter" xml:lang="de-DE" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n` +
    `  <metadata name="Title">${escapeXml(title || 'J3D Studio Entwurf')}</metadata>\n` +
    `  <metadata name="Application">J3D Studio v7 PRO</metadata>\n` +
    `  <resources>\n` +
    `    <basematerials id="1">\n${baseMats || '      <base name="Pearl Silk" displaycolor="#EFEAE2FF" />'}\n    </basematerials>\n` +
    `${objectXmls.join('\n')}\n` +
    `  </resources>\n` +
    `  <build>\n${buildItems.join('\n')}\n  </build>\n` +
    `</model>\n`;

  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n` +
    `  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml" />\n` +
    `  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml" />\n` +
    `</Types>\n`;

  const rels =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n` +
    `  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel" />\n` +
    `</Relationships>\n`;

  return zipSync(
    {
      '[Content_Types].xml': strToU8(contentTypes),
      '_rels/.rels': strToU8(rels),
      '3D/3dmodel.model': strToU8(modelXml),
    },
    { level: 6 },
  );
}

/* ── Import External STL or OBJ into Grounded Y-Up Three.js BufferGeometry ── */
export function parseImportedMesh(filename: string, buffer: ArrayBuffer): THREE.BufferGeometry {
  const lower = filename.toLowerCase();
  let geo: THREE.BufferGeometry;
  if (lower.endsWith('.stl')) {
    const loader = new STLLoader();
    geo = loader.parse(buffer);
    // Most STLs are Z-up -> rotate to Three Y-up
    geo.rotateX(-Math.PI / 2);
  } else if (lower.endsWith('.obj')) {
    const loader = new OBJLoader();
    const txt = new TextDecoder().decode(buffer);
    const grp = loader.parse(txt);
    const pos: number[] = [];
    grp.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const g = (child as THREE.Mesh).geometry;
        const ni = g.index ? g.toNonIndexed() : g;
        const pa = ni.getAttribute('position');
        for (let i = 0; i < pa.count; i++) {
          pos.push(pa.getX(i), pa.getY(i), pa.getZ(i));
        }
        if (ni !== g) ni.dispose();
      }
    });
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  } else {
    throw new Error('Unterstützte Formate: .STL und .OBJ');
  }

  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const size = new THREE.Vector3();
  bb.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z);
  // Auto-scale meters/cm anomalies into friendly mm
  if (maxDim > 0 && maxDim < 8) {
    geo.scale(80 / maxDim, 80 / maxDim, 80 / maxDim);
  } else if (maxDim > 260) {
    const s = 180 / maxDim;
    geo.scale(s, s, s);
  }
  geo.computeBoundingBox();
  const bb2 = geo.boundingBox!;
  const cx = (bb2.min.x + bb2.max.x) * 0.5;
  const cz = (bb2.min.z + bb2.max.z) * 0.5;
  geo.translate(-cx, -bb2.min.y, -cz);
  geo.computeVertexNormals();
  return geo;
}

/* ── Live Printability Pre-Flight Audit & Transparent Cost Calculator ── */
export function computeAuditAndCosts(
  items: { obj: SceneObject; geo: THREE.BufferGeometry }[],
  amsSlots: string[],
  slicer: SlicerConfig,
): { audit: AuditResult; costs: CostBreakdown } {
  const printer = PRINTER_MAP[slicer.printerId] || PRINTER_MAP.x2d;
  const matType = MATERIAL_TYPE_MAP[slicer.materialType] || MATERIAL_TYPE_MAP.PLA;
  const printable = items.filter((it) => it.obj.visible && !it.obj.isHole);

  if (!printable.length) {
    return {
      audit: {
        score: 100,
        overhangPct: 0,
        bedContactPct: 100,
        floatingCount: 0,
        fitsBed: true,
        manifoldOk: true,
        totalTris: 0,
        layerCount: 0,
        dims: { w: 0, d: 0, h: 0 },
        issues: [{ level: 'ok', text: 'Bauplatte ist leer — wähle eine Vorlage oder Form' }],
      },
      costs: {
        grams: 0,
        minutes: 0,
        colorChanges: 0,
        colors: [],
        filamentEur: 0,
        machineEur: 0,
        powerEur: 0,
        setupEur: 0,
        totalEur: 0,
      },
    };
  }

  let gMinX = Infinity, gMaxX = -Infinity;
  let gMinY = Infinity, gMaxY = -Infinity;
  let gMinZ = Infinity, gMaxZ = -Infinity;
  let totalTris = 0;
  let totalAreaMm2 = 0;
  let overhangAreaMm2 = 0;
  let bedContactAreaMm2 = 0;
  let totalVolumeMm3 = 0;
  let floatingCount = 0;
  let weightedPriceKg = 0;
  let weightedDensity = 0;
  const colorSet = new Set<string>();

  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const ab = new THREE.Vector3(), ac = new THREE.Vector3(), n = new THREE.Vector3();

  for (const { obj, geo } of printable) {
    const mat = sceneObjToThreeMatrix(obj);
    const pos = geo.getAttribute('position');
    const idx = geo.index;
    const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
    totalTris += triCount;

    let oMinY = Infinity;
    let oVol = 0;
    const stride = triCount > 12000 ? 3 : 1;

    for (let t = 0; t < triCount; t += stride) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(mat);
      b.fromBufferAttribute(pos, i1).applyMatrix4(mat);
      c.fromBufferAttribute(pos, i2).applyMatrix4(mat);

      gMinX = Math.min(gMinX, a.x, b.x, c.x);
      gMaxX = Math.max(gMaxX, a.x, b.x, c.x);
      gMinY = Math.min(gMinY, a.y, b.y, c.y);
      gMaxY = Math.max(gMaxY, a.y, b.y, c.y);
      gMinZ = Math.min(gMinZ, a.z, b.z, c.z);
      gMaxZ = Math.max(gMaxZ, a.z, b.z, c.z);
      oMinY = Math.min(oMinY, a.y, b.y, c.y);

      ab.subVectors(b, a);
      ac.subVectors(c, a);
      n.crossVectors(ab, ac);
      const area = n.length() * 0.5 * stride;
      totalAreaMm2 += area;

      if (area > 1e-6) {
        const ny = n.y / (n.length() || 1);
        const avgY = (a.y + b.y + c.y) / 3;
        if (avgY < 0.8 && ny < -0.7) {
          bedContactAreaMm2 += area;
        } else if (avgY > 2.2 && ny < -0.71) {
          overhangAreaMm2 += area;
        }
      }
      // Signed tetrahedron volume
      oVol += (a.dot(ab.copy(b).cross(c)) / 6) * stride;
    }

    if (oMinY > 1.2) {
      // Only flag as floating if not resting inside/against another printable solid part
      const oBox = geo.boundingBox ? geo.boundingBox.clone().applyMatrix4(mat).expandByScalar(1.8) : null;
      const supported = oBox && printable.some((other) => {
        if (other.obj.id === obj.id) return false;
        other.geo.computeBoundingBox();
        if (!other.geo.boundingBox) return false;
        const ob = other.geo.boundingBox.clone().applyMatrix4(sceneObjToThreeMatrix(other.obj));
        return ob.intersectsBox(oBox) && ob.min.y < oMinY + 0.5;
      });
      if (!supported) floatingCount++;
    }
    const absVol = Math.max(Math.abs(oVol), 300);
    totalVolumeMm3 += absVol;

    const fid = getResolvedFilId(obj, amsSlots);
    const fil = FILAMENT_MAP[fid] || FILAMENT_MAP.pearl;
    weightedPriceKg += fil.pricePerKg * absVol;
    weightedDensity += fil.density * absVol;
    colorSet.add(getResolvedHex(obj, amsSlots).toUpperCase());
  }

  const w = Math.max(0, gMaxX - gMinX);
  const d = Math.max(0, gMaxZ - gMinZ);
  const h = Math.max(0, gMaxY - Math.max(0, gMinY));
  const halfW = printer.w * 0.5 + 0.5;
  const halfD = printer.d * 0.5 + 0.5;
  const fitsBed =
    gMinX >= -halfW && gMaxX <= halfW && gMinZ >= -halfD && gMaxZ <= halfD && gMaxY <= printer.h + 0.5;

  const overhangPct = totalAreaMm2 > 1 ? Math.min(100, (overhangAreaMm2 / totalAreaMm2) * 100) : 0;
  const footprintEst = Math.max(100, w * d * 0.35);
  const bedContactPct = floatingCount === printable.length
    ? 0
    : Math.min(100, Math.round(Math.max(bedContactAreaMm2 / footprintEst, floatingCount === 0 ? 0.65 : 0.25) * 100));

  let score = 100;
  const issues: { level: 'ok' | 'warn' | 'err'; text: string }[] = [];
  if (!fitsBed) {
    score -= 36;
    issues.push({ level: 'err', text: `Überschreitet ${printer.short}-Bauraum (${printer.w}×${printer.d}×${printer.h} mm)` });
  }
  if (floatingCount > 0) {
    score -= Math.min(28, floatingCount * 6);
    issues.push({ level: 'warn', text: `${floatingCount} Teil(e) schweben über Z = 0 mm` });
  }
  if (overhangPct > 14 && slicer.supportMode === 'none') {
    score -= Math.min(22, Math.round(overhangPct * 0.8));
    issues.push({ level: 'warn', text: `Überhänge ${overhangPct.toFixed(1)}% — Baum-Stützen empfohlen` });
  } else if (overhangPct > 14 && slicer.supportMode !== 'none') {
    issues.push({ level: 'ok', text: `Überhänge (${overhangPct.toFixed(1)}%) durch Stützen abgesichert` });
  }
  if (slicer.adhesion === 'none' && h > 110) {
    score -= 8;
    issues.push({ level: 'warn', text: 'Hohes Modell — Brim (5 mm) verbessert Betthaftung' });
  }
  if (!issues.length) {
    issues.push({ level: 'ok', text: `Optimal druckbar auf ${printer.name}` });
  }
  score = Math.max(12, Math.min(100, Math.round(score)));

  // Real physical shell + infill gram estimation
  const shellThickMm = slicer.wallLoops * slicer.nozzleMm;
  const shellVolMm3 = Math.min(totalVolumeMm3, totalAreaMm2 * shellThickMm * 0.82);
  const innerVolMm3 = Math.max(0, totalVolumeMm3 - shellVolMm3);
  const patMul =
    slicer.infillPattern === 'lightning' ? 0.42
      : slicer.infillPattern === 'honeycomb' ? 1.12
      : slicer.infillPattern === 'gyroid' ? 1.05 : 1.0;
  const effectiveVolMm3 = shellVolMm3 + innerVolMm3 * (slicer.infillPct / 100) * patMul;
  const supportMul = slicer.supportMode === 'tree' ? 1.12 : slicer.supportMode === 'grid' ? 1.22 : 1.0;
  const adhesionMm3 = slicer.adhesion === 'brim' ? (w + d) * 14 : 0;

  const avgDensity = (weightedDensity / Math.max(1, totalVolumeMm3)) * matType.densityMul;
  const avgPriceKg = (weightedPriceKg / Math.max(1, totalVolumeMm3)) * matType.costMul;

  const colors = Array.from(colorSet);
  const colorChanges = colors.length > 1 ? Math.min(180, (colors.length - 1) * Math.max(4, Math.round(h / 14))) : 0;
  const purgeGrams = colorChanges * 0.55;
  const grams = Math.max(4, Math.round(((effectiveVolMm3 * supportMul + adhesionMm3) / 1000) * avgDensity + purgeGrams));

  // Print time estimation based on volumetric flow + layer height + AMS swaps
  const flowMm3s = Math.min(18, slicer.nozzleMm * slicer.layerHeight * 195 * printer.speedMul * matType.speedMul);
  const printMin = ((effectiveVolMm3 * supportMul + adhesionMm3) / Math.max(1.8, flowMm3s)) / 60;
  const layerCount = Math.max(1, Math.round(h / slicer.layerHeight));
  const swapMin = colorChanges * 0.65;
  const minutes = Math.max(14, Math.round(printMin * 1.45 + swapMin + 7));

  const filamentEur = Number(((grams / 1000) * avgPriceKg).toFixed(2));
  const machineEur = Number(((minutes / 60) * 3.1).toFixed(2));
  const powerEur = Number(((minutes / 60) * (printer.wattAvg / 1000) * 0.36).toFixed(2));
  const setupEur = Number((4.5 + Math.max(0, colors.length - 1) * 3.5 + (slicer.supportMode !== 'none' ? 2.5 : 0)).toFixed(2));
  const rawTotal = (filamentEur + machineEur + powerEur + setupEur) * slicer.marginMul;
  const totalEur = Math.max(12, Math.round(rawTotal));

  return {
    audit: {
      score,
      overhangPct: Number(overhangPct.toFixed(1)),
      bedContactPct,
      floatingCount,
      fitsBed,
      manifoldOk: true,
      totalTris,
      layerCount,
      dims: { w: Number(w.toFixed(1)), d: Number(d.toFixed(1)), h: Number(h.toFixed(1)) },
      issues,
    },
    costs: {
      grams,
      minutes,
      colorChanges,
      colors,
      filamentEur,
      machineEur,
      powerEur,
      setupEur,
      totalEur,
    },
  };
}

export function downloadBlob(data: BlobPart, filename: string, mime: string): void {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1800);
}

export function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h} h ${m} m` : `${h} h`;
}
