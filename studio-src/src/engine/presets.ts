import { defaultMods, type SceneObject } from '../types';

/**
 * Öffentlicher Kunden-Build: Enthält AUSSCHLIESSLICH neutrale, leere Start-Rohlinge
 * für individuelle Wunsch-Anfragen. Sämtliche fertigen Atelier-Designs (2.028 Vorlagen)
 * und 100 Drucktests leben physisch getrennt im privaten Inhaber-Repository.
 */

export const CUSTOMER_ALLOWED_PRESETS = new Set<string>([
  'empty',
  'customer-plaque',
  'customer-tag',
]);

export function isCustomerAllowedPreset(presetId: string): boolean {
  return CUSTOMER_ALLOWED_PRESETS.has(presetId);
}

let seq = 1;
export function uid(prefix = 'obj'): string {
  return `${prefix}_${Date.now().toString(36).slice(-4)}_${(seq++).toString(36)}`;
}

function makeObj(partial: Partial<SceneObject> & { name: string; kind: SceneObject['kind'] }): SceneObject {
  return {
    id: partial.id || uid(partial.kind.slice(0, 4)),
    name: partial.name,
    kind: partial.kind,
    params: partial.params || {},
    mods: { ...defaultMods(), ...(partial.mods || {}) },
    filamentId: partial.filamentId || 'pearl',
    amsSlot: partial.amsSlot ?? null,
    customHex: partial.customHex ?? null,
    dualHex: partial.dualHex ?? null,
    dualAngle: partial.dualAngle ?? 25,
    customFinish: partial.customFinish ?? null,
    customRough: partial.customRough ?? null,
    customMetal: partial.customMetal ?? null,
    customCoat: partial.customCoat ?? null,
    customAlpha: partial.customAlpha ?? null,
    emissiveHex: partial.emissiveHex ?? null,
    emissiveIntensity: partial.emissiveIntensity ?? 0,
    isHole: false,
    visible: partial.visible !== false,
    locked: !!partial.locked,
    groupId: partial.groupId ?? null,
    assemblyTag: null,
    assemblyCfg: null,
    pos: partial.pos || [0, 0, 0],
    rot: partial.rot || [0, 0, 0],
    scale: partial.scale || [1, 1, 1],
    bakedMesh: partial.bakedMesh ?? null,
    svgSource: partial.svgSource ?? null,
    cadOps: partial.cadOps || [{ id: uid('op'), label: `Erstellt: ${partial.name}`, type: 'create' }],
  };
}

export function buildPreset(presetId: string): { title: string; amsSlots?: string[]; objects: SceneObject[] } {
  if (presetId === 'customer-plaque') {
    return {
      title: 'Meine Wunschtext-Plakette',
      amsSlots: ['pearl', 'gold', 'berry', 'obsidian'],
      objects: [
        makeObj({
          name: 'Grundplatte',
          kind: 'roundedbox',
          params: { w: 120, d: 44, h: 5, radius: 7 },
          filamentId: 'pearl',
          amsSlot: 0,
          pos: [0, 0, 0],
        }),
        makeObj({
          name: 'Wunschtext',
          kind: 'text3d',
          params: { text: 'DEIN NAME', font: 'helvetiker_bold', size: 12, depth: 2.6, bevel: 0.25, arcRadius: 0, standing: false },
          filamentId: 'gold',
          amsSlot: 1,
          pos: [0, 0, 4.8],
        }),
      ],
    };
  }
  if (presetId === 'customer-tag') {
    return {
      title: 'Mein Schlüsselanhänger',
      amsSlots: ['pearl', 'berry', 'gold', 'obsidian'],
      objects: [
        makeObj({
          name: 'Anhänger-Rohling',
          kind: 'keychain',
          params: { w: 78, d: 30, h: 4.6 },
          filamentId: 'pearl',
          amsSlot: 0,
          pos: [0, 0, 0],
        }),
        makeObj({
          name: 'Wunschtext',
          kind: 'text3d',
          params: { text: 'DEIN TEXT', font: 'helvetiker_bold', size: 7.8, depth: 2.2, bevel: 0.2, arcRadius: 0, standing: false },
          filamentId: 'berry',
          amsSlot: 1,
          pos: [6, 0, 4.4],
        }),
      ],
    };
  }
  return {
    title: 'Mein Wunsch-Design',
    amsSlots: ['pearl', 'gold', 'berry', 'obsidian'],
    objects: [],
  };
}

export function rebuildAdventAssembly(_cfg: Record<string, number | string | boolean>): SceneObject[] {
  return [];
}

export function autoArrangePlate(objects: SceneObject[], margin = 12): SceneObject[] {
  const placed: { w: number; d: number; obj: SceneObject }[] = objects.map((o) => {
    const p = o.params || {};
    const estW = Math.max(24, Number(p.w ?? p.diameter ?? p.size ?? p.sizeMm ?? (Number(p.radius || 28) * 2)) * o.scale[0]);
    const estD = Math.max(24, Number(p.d ?? p.diameter ?? p.size ?? p.sizeMm ?? (Number(p.radius || 28) * 2)) * o.scale[1]);
    return { w: estW, d: estD, obj: o };
  });
  placed.sort((a, b) => b.w * b.d - a.w * a.d);
  const maxRowW = 228;
  let cx = 0, cy = 0, rowD = 0;
  const coords: { x: number; y: number; w: number; d: number }[] = [];
  for (const item of placed) {
    if (cx > 0 && cx + item.w > maxRowW) {
      cx = 0;
      cy += rowD + margin;
      rowD = 0;
    }
    coords.push({ x: cx + item.w * 0.5, y: cy + item.d * 0.5, w: item.w, d: item.d });
    cx += item.w + margin;
    rowD = Math.max(rowD, item.d);
  }
  const totalW = Math.max(...coords.map((c) => c.x + c.w * 0.5), 1);
  const totalD = Math.max(...coords.map((c) => c.y + c.d * 0.5), 1);
  const next = new Map<string, [number, number, number]>();
  placed.forEach((it, i) => {
    next.set(it.obj.id, [
      Number((coords[i].x - totalW * 0.5).toFixed(1)),
      Number((coords[i].y - totalD * 0.5).toFixed(1)),
      0,
    ]);
  });
  return objects.map((o) => (o.visible ? { ...o, pos: next.get(o.id) || o.pos } : o));
}

export { makeObj };
