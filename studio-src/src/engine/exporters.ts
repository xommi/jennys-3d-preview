import * as THREE from 'three';
import { FILAMENT_MAP, MATERIAL_TYPE_MAP, PRINTER_MAP } from '../data/catalog';
import type { AuditResult, CostBreakdown, SceneObject, SlicerConfig } from '../types';

/**
 * Öffentlicher Kunden-Build: Enthält ausschließlich 3D-Matrix-Konvertierung,
 * Preis-/Größen-Schätzung und Bild-Download. Keine .STL/.OBJ/.3MF-Exporter.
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
