import { defaultMods, type SceneObject } from '../types';
import { BUILTIN_SVGS } from '../data/catalog';
import { MEGA_SPECS, PRESET_BY_ID, type MegaVariantSpec } from '../data/megaCatalog';
import { PRINT_TEST_MAP, buildPrintTestModel, type PrintTestKind } from './printTests';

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
    isHole: !!partial.isHole,
    visible: partial.visible !== false,
    locked: !!partial.locked,
    groupId: partial.groupId ?? null,
    assemblyTag: partial.assemblyTag ?? null,
    assemblyCfg: partial.assemblyCfg ?? null,
    pos: partial.pos || [0, 0, 0],
    rot: partial.rot || [0, 0, 0],
    scale: partial.scale || [1, 1, 1],
    bakedMesh: partial.bakedMesh ?? null,
    svgSource: partial.svgSource ?? null,
    cadOps: partial.cadOps || [{ id: uid('op'), label: `Erstellt: ${partial.name}`, type: 'create' }],
  };
}

/* ── Hero 1: Nordic Adventshaus (Entwurf 3 Signature! Wood PLA + Cream + Berry + Glowing LED Window) ── */
export function buildNordicAdventHouse(cfg?: {
  count?: number;
  openPct?: number;
  cellW?: number;
  depth?: number;
  ledGlow?: boolean;
}): SceneObject[] {
  const count = cfg?.count ?? 4;
  const openPct = cfg?.openPct ?? 12;
  const cols = count === 24 ? 6 : count === 12 ? 4 : 2;
  const rows = count === 24 ? 4 : count === 12 ? 3 : 2;
  const cellW = cfg?.cellW ?? (count === 24 ? 27 : count === 12 ? 34 : 52);
  const cellH = count === 24 ? 24 : count === 12 ? 28 : 34;
  const depth = cfg?.depth ?? (count === 24 ? 46 : 68);
  const wall = 3.2;
  const ledGlow = cfg?.ledGlow !== false;

  const innerW = cols * cellW + (cols + 1) * wall;
  const innerH = rows * cellH + (rows + 1) * wall;
  const houseW = innerW + 10;
  const baseH = innerH + 10;
  const gableH = Math.max(46, Math.round(houseW * 0.48));
  const fullCfg = { style: 'haus', count, openPct, cellW, depth, ledGlow };

  const objs: SceneObject[] = [];

  // Outer warm wood-PLA cabinet shell
  objs.push(makeObj({
    name: 'Haus-Korpus (Holz-PLA)',
    kind: 'cubby',
    params: { w: houseW, d: depth, h: baseH, wall: 5.0 },
    filamentId: 'wood',
    amsSlot: 0,
    pos: [0, 0, 0],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
    cadOps: [
      { id: uid('op'), label: 'Holz-Rahmen (Extrude)', type: 'create' },
      { id: uid('op'), label: 'Innenfach ausgehöhlt', type: 'fillet', detail: '5 mm Wand' },
    ],
  }));

  // Cream porcelain recessed front insert frame
  objs.push(makeObj({
    name: 'Front-Blende (Porzellan)',
    kind: 'roundedbox',
    params: { w: innerW, d: depth - 8, h: innerH, radius: 3.0 },
    filamentId: 'pearl',
    amsSlot: 1,
    pos: [0, -1.5, 4.5],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));

  // Flush triangular gable attic wall (exact match to roof angle!)
  objs.push(makeObj({
    name: 'Giebel-Wand (Porzellan)',
    kind: 'roof',
    params: { w: houseW - 4, d: depth - 6, h: gableH, solidGable: true },
    filamentId: 'pearl',
    amsSlot: 1,
    pos: [0, 0, baseH - 1.5],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));

  // Sloped overhanging Wood-PLA gable roof
  objs.push(makeObj({
    name: 'Giebeldach (Holz-PLA)',
    kind: 'roof',
    params: { w: houseW, d: depth, h: gableH + 4, overhang: 9, thick: 6.5 },
    filamentId: 'wood',
    amsSlot: 0,
    pos: [0, 0, baseH - 4],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
    cadOps: [
      { id: uid('op'), label: 'Giebeldach (2 Schenkel)', type: 'create' },
      { id: uid('op'), label: 'Überstand 9 mm + Fase', type: 'fillet' },
    ],
  }));

  // Glowing warm LED arched attic window flush on front gable face (Entwurf 3 focal charm!)
  const winW = Math.min(26, houseW * 0.22);
  const winH = Math.min(28, gableH * 0.44);
  const winZ = baseH + gableH * 0.14;
  const winY = (depth - 6) * 0.5 - 0.2;
  objs.push(makeObj({
    name: 'Fenster-Rahmen (Holz)',
    kind: 'roundedbox',
    params: { w: winW + 4.5, d: 6, h: winH + 4, radius: 4.5 },
    filamentId: 'wood',
    amsSlot: 0,
    pos: [0, winY, winZ - 2],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));
  objs.push(makeObj({
    name: 'LED-Fenster (Warmweiß)',
    kind: 'roundedbox',
    params: { w: winW, d: 4.5, h: winH, radius: 3.5 },
    filamentId: 'gold',
    customHex: ledGlow ? '#ffd985' : '#e4dcc8',
    emissiveHex: ledGlow ? '#ffae38' : null,
    emissiveIntensity: ledGlow ? 2.1 : 0,
    pos: [0, winY + 1.4, winZ],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));
  // Subtle wood window cross mullions
  objs.push(makeObj({
    name: 'Fenster-Sprosse V',
    kind: 'box',
    params: { w: 2.0, d: 2.4, h: winH },
    filamentId: 'wood',
    amsSlot: 0,
    pos: [0, winY + 3.2, winZ],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));
  objs.push(makeObj({
    name: 'Fenster-Sprosse H',
    kind: 'box',
    params: { w: winW, d: 2.4, h: 2.0 },
    filamentId: 'wood',
    amsSlot: 0,
    pos: [0, winY + 3.2, winZ + winH * 0.46],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));

  // Drawers & Brass Gold Knobs
  let idx = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = -innerW * 0.5 + wall + cellW * 0.5 + c * (cellW + wall);
      const dz = 5 + wall + r * (cellH + wall);
      const stagger = ((idx * 37) % 10) / 10;
      const pull = (openPct / 100) * depth * 0.45 * (count === 4 ? (idx === 2 ? 0.85 : 0.15) : (0.1 + 0.8 * stagger));
      const dw = cellW - 2.4;
      const dh = cellH - 2.4;
      const dd = depth - 10;
      const isAlt = count > 4 && (r + c) % 2 === 1;

      objs.push(makeObj({
        name: `Schublade #${idx}`,
        kind: 'roundedbox',
        params: { w: dw, d: dd, h: dh, radius: 2.6 },
        filamentId: isAlt ? 'pearl' : 'berry',
        amsSlot: isAlt ? 1 : 2,
        pos: [Number(dx.toFixed(1)), Number((5 + pull).toFixed(1)), Number((dz + 1.2).toFixed(1))],
        assemblyTag: 'adventskalender',
        assemblyCfg: fullCfg,
      }));

      objs.push(makeObj({
        name: `Knauf #${idx}`,
        kind: 'knob',
        params: { diameter: count === 4 ? 9.5 : 6.4, h: count === 4 ? 7.5 : 5.5 },
        filamentId: 'gold',
        amsSlot: 3,
        pos: [Number(dx.toFixed(1)), Number((5 + dd * 0.5 + pull - 0.5).toFixed(1)), Number((dz + 1.2 + dh * 0.5).toFixed(1))],
        rot: [90, 0, 0],
        assemblyTag: 'adventskalender',
        assemblyCfg: fullCfg,
      }));
      idx++;
    }
  }

  return objs;
}

/* ── Hero 2: 24-Drawer Christmas Tree Advent Calendar (Entwurf 1 Signature!) ── */
export function buildAdventTree(cfg?: { count?: number; openPct?: number; cellW?: number; depth?: number }): SceneObject[] {
  const count = cfg?.count ?? 24;
  const openPct = cfg?.openPct ?? 18;
  const cellW = cfg?.cellW ?? 27;
  const cellH = 26;
  const depth = cfg?.depth ?? 48;
  const wall = 3.2;
  const rowCounts = count === 24 ? [6, 5, 4, 4, 3, 2] : count === 12 ? [4, 3, 3, 2] : [2, 2];
  const fullCfg = { style: 'baum', count, openPct, cellW, depth, ledGlow: false };

  const objs: SceneObject[] = [];
  // Plinth trunk base
  const baseW = rowCounts[0] * (cellW + wall) + wall + 12;
  objs.push(makeObj({
    name: 'Baum-Sockel (Eukalyptus)',
    kind: 'roundedbox',
    params: { w: baseW, d: depth + 8, h: 10, radius: 3.5 },
    filamentId: 'eucalyptus',
    pos: [0, 0, 0],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));

  let num = 1;
  rowCounts.forEach((cols, rIdx) => {
    const tierW = cols * (cellW + wall) + wall;
    const zBase = 10 + rIdx * (cellH + wall);
    objs.push(makeObj({
      name: `Baum-Ebene ${rIdx + 1} (${cols} Fächer)`,
      kind: 'roundedbox',
      params: { w: tierW, d: depth, h: cellH + wall, radius: 2.8 },
      filamentId: 'eucalyptus',
      pos: [0, 0, zBase],
      assemblyTag: 'adventskalender',
      assemblyCfg: fullCfg,
    }));

    for (let c = 0; c < cols; c++) {
      const dx = (c - (cols - 1) * 0.5) * (cellW + wall);
      const pull = (openPct / 100) * depth * 0.42 * (((num * 29) % 10) / 10);
      const fil = num % 3 === 0 ? 'berry' : num % 2 === 0 ? 'pearl' : 'eucalyptus';
      objs.push(makeObj({
        name: `Fach #${num}`,
        kind: 'roundedbox',
        params: { w: cellW - 2.6, d: depth - 4, h: cellH - 2.4, radius: 2.2 },
        filamentId: fil === 'eucalyptus' ? 'berry' : fil,
        pos: [Number(dx.toFixed(1)), Number((3.5 + pull).toFixed(1)), Number((zBase + wall * 0.5 + 1.2).toFixed(1))],
        assemblyTag: 'adventskalender',
        assemblyCfg: fullCfg,
      }));
      objs.push(makeObj({
        name: `Knauf #${num}`,
        kind: 'knob',
        params: { diameter: 6.2, h: 5.2 },
        filamentId: 'gold',
        pos: [Number(dx.toFixed(1)), Number((depth * 0.5 + 1.5 + pull).toFixed(1)), Number((zBase + cellH * 0.5 + 1.5).toFixed(1))],
        rot: [90, 0, 0],
        assemblyTag: 'adventskalender',
        assemblyCfg: fullCfg,
      }));
      num++;
    }
  });

  // Golden 3D Star topper
  const topZ = 10 + rowCounts.length * (cellH + wall);
  objs.push(makeObj({
    name: '3D-Spitzenstern (Gold Silk)',
    kind: 'star',
    params: { diameter: 42, points: 5, h: 12 },
    filamentId: 'gold',
    pos: [0, 0, topZ + 18],
    rot: [90, 0, 0],
    assemblyTag: 'adventskalender',
    assemblyCfg: fullCfg,
  }));

  return objs;
}

/* ── Hero 3: 4×6 Advent Kommode ── */
export function buildAdventKommode(cfg?: { count?: number; openPct?: number; cellW?: number; depth?: number }): SceneObject[] {
  const count = cfg?.count ?? 24;
  const openPct = cfg?.openPct ?? 16;
  const cols = count === 24 ? 6 : count === 12 ? 4 : 2;
  const rows = count === 24 ? 4 : count === 12 ? 3 : 2;
  const cellW = cfg?.cellW ?? 28;
  const cellH = 26;
  const depth = cfg?.depth ?? 52;
  const wall = 3.2;
  const fullW = cols * (cellW + wall) + wall + 10;
  const fullH = rows * (cellH + wall) + wall + 12;
  const fullCfg = { style: 'kommode', count, openPct, cellW, depth, ledGlow: false };

  const objs: SceneObject[] = [
    makeObj({
      name: 'Kommoden-Korpus (Marmor)',
      kind: 'roundedbox',
      params: { w: fullW, d: depth, h: fullH, radius: 4.5 },
      filamentId: 'marble',
      pos: [0, 0, 0],
      assemblyTag: 'adventskalender',
      assemblyCfg: fullCfg,
    }),
    makeObj({
      name: 'Deckplatte (Holz-PLA)',
      kind: 'roundedbox',
      params: { w: fullW + 8, d: depth + 8, h: 7, radius: 3.0 },
      filamentId: 'wood',
      pos: [0, 0, fullH - 1],
      assemblyTag: 'adventskalender',
      assemblyCfg: fullCfg,
    }),
  ];

  let idx = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = (c - (cols - 1) * 0.5) * (cellW + wall);
      const dz = 6 + wall + r * (cellH + wall);
      const pull = (openPct / 100) * depth * 0.35 * (((idx * 17) % 9) / 9);
      const fil = (r + c) % 2 === 0 ? 'eucalyptus' : 'pearl';
      objs.push(makeObj({
        name: `Schublade #${idx}`,
        kind: 'roundedbox',
        params: { w: cellW - 2.2, d: depth - 4, h: cellH - 2.2, radius: 2.2 },
        filamentId: fil,
        pos: [Number(dx.toFixed(1)), Number((3.5 + pull).toFixed(1)), Number(dz.toFixed(1))],
        assemblyTag: 'adventskalender',
        assemblyCfg: fullCfg,
      }));
      objs.push(makeObj({
        name: `Knauf #${idx}`,
        kind: 'knob',
        params: { diameter: 6.4, h: 5.0 },
        filamentId: 'gold',
        pos: [Number(dx.toFixed(1)), Number((depth * 0.5 + 1.5 + pull).toFixed(1)), Number((dz + cellH * 0.45).toFixed(1))],
        rot: [90, 0, 0],
        assemblyTag: 'adventskalender',
        assemblyCfg: fullCfg,
      }));
      idx++;
    }
  }
  return objs;
}

function buildMegaSpec(spec: MegaVariantSpec, title: string): { title: string; amsSlots: string[]; objects: SceneObject[] } {
  const pal = spec.palette.length >= 4 ? spec.palette : ['pearl', 'gold', 'berry', 'wood'];
  const [f0, f1, f2, f3] = pal;
  const p = spec.p;
  const n = (k: string, d: number) => (typeof p[k] === 'number' ? p[k] : Number(p[k] ?? d));
  const s = (k: string, d: string) => (typeof p[k] === 'string' ? p[k] : d);
  const b = (k: string, d: boolean) => (typeof p[k] === 'boolean' ? p[k] : d);
  const sc = spec.scale || 1;
  const svgById = (id: string) => BUILTIN_SVGS.find((m) => m.id === id)?.svg || BUILTIN_SVGS[0].svg;
  const mods = spec.mods ? { ...defaultMods(), ...spec.mods } : undefined;

  switch (spec.family) {
    case 'printtest':
      return buildPrintTestModel(spec.testKind || 'test-atelier-mini', {
        scale: sc,
        palette: pal,
        label: s('label', title),
        startTemp: n('startTemp', 225),
        stepCount: n('stepCount', 5),
        wallMm: n('wallMm', 0.8),
        boltDia: n('boltDia', 24),
        clearance: n('clearance', 0.22),
      });

    case 'advent-haus': {
      const objs = buildNordicAdventHouse({
        count: n('count', 4),
        cellW: n('cellW', 52),
        depth: n('depth', 68),
        openPct: n('openPct', 12),
        ledGlow: b('ledGlow', true),
      });
      return { title, amsSlots: pal, objects: objs };
    }
    case 'advent-baum':
      return {
        title,
        amsSlots: pal,
        objects: buildAdventTree({
          count: n('count', 24),
          cellW: n('cellW', 26),
          depth: n('depth', 48),
          openPct: n('openPct', 16),
        }),
      };
    case 'advent-kommode':
      return {
        title,
        amsSlots: pal,
        objects: buildAdventKommode({
          count: n('count', 24),
          cellW: n('cellW', 27),
          depth: n('depth', 48),
          openPct: n('openPct', 16),
        }),
      };
    case 'advent-kranz': {
      const dia = n('diameter', 215);
      const rw = n('ringWidth', 40);
      const rMid = dia * 0.5 - rw * 0.5;
      const holders = [0, 90, 180, 270].map((deg, idx) => {
        const a = (deg * Math.PI) / 180;
        return makeObj({
          name: `LED-Kerzenhalter ${idx + 1}`,
          kind: 'tube',
          params: { diameter: 42, wall: 3.2, h: 16, segs: 40 },
          filamentId: f1,
          amsSlot: 1,
          pos: [Number((Math.cos(a) * rMid).toFixed(1)), Number((Math.sin(a) * rMid).toFixed(1)), 28],
        });
      });
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Kranz-Ring Ø${dia}`, kind: 'wreath', params: { diameter: dia, ringWidth: rw }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0], mods }),
          ...holders,
        ],
      };
    }

    case 'vase': {
      const h = n('h', 168);
      const r = n('radius', 48);
      const flutes = n('flutes', 20);
      const twist = n('twist', 36);
      const sil = s('silhouette', 'amphora');
      const objs: SceneObject[] = [
        makeObj({
          name: `${title}`,
          kind: 'vase',
          params: { h, radius: r, flutes, twist, silhouette: sil },
          filamentId: f0,
          amsSlot: 0,
          pos: b('duo', false) ? [r + 8, 0, 0] : [0, 0, 0],
          mods,
        }),
      ];
      if (b('withRing', false)) {
        objs.push(
          makeObj({ name: 'Atelier-Sockelring', kind: 'cylinder', params: { diameter: r * 1.42, topDiameter: r * 1.32, h: 7, segs: 56 }, filamentId: f1, amsSlot: 1, pos: [b('duo', false) ? r + 8 : 0, 0, 0] }),
        );
      }
      if (b('duo', false)) {
        const h2 = Math.round(h * 0.64);
        const r2 = Math.round(r * 0.78);
        objs.push(
          makeObj({ name: 'Partner-Vase S', kind: 'vase', params: { h: h2, radius: r2, flutes: Math.max(0, flutes - 4), twist: -twist, silhouette: 'tulip' }, filamentId: f1, amsSlot: 1, pos: [-(r2 + 8), 0, 0], mods }),
        );
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'lamp': {
      const h = n('h', 148);
      const r = n('radius', 54);
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Plissee-Lampenschirm', kind: 'lamp', params: { h, radius: r, flutes: n('flutes', 32), twist: n('twist', 18) }, filamentId: f0, amsSlot: 0, pos: [0, 0, 14] }),
          makeObj({ name: 'LED-Sockel', kind: 'cylinder', params: { diameter: r * 2.08, topDiameter: r * 1.98, h: 16, segs: 56 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: 'LED-Kern (Vorschau)', kind: 'cylinder', params: { diameter: 42, topDiameter: 42, h: 20, segs: 32 }, filamentId: f2, amsSlot: 2, pos: [0, 0, 14], emissiveHex: '#ffd891', emissiveIntensity: 1.9 }),
        ],
      };
    }

    case 'lighthaus': {
      const w = n('w', 76), d = n('d', 64), h = n('h', 84), roofH = n('roofH', 38);
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Lichthaus-Korpus', kind: 'lighthaus', params: { w, d, h }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Giebeldach', kind: 'roof', params: { w: w + 12, d: d + 10, h: roofH, overhang: 6 }, filamentId: f1, amsSlot: 1, pos: [0, 0, h - 1] }),
          makeObj({ name: 'LED-Fenster (warm)', kind: 'box', params: { w: Math.round(w * 0.34), d: 2.2, h: Math.round(h * 0.30) }, filamentId: f2, amsSlot: 2, pos: [0, d * 0.5 - 0.6, h * 0.46], emissiveHex: '#ffd98e', emissiveIntensity: 1.85 }),
          makeObj({ name: 'Eingangstür', kind: 'roundedbox', params: { w: Math.round(w * 0.22), d: 2.4, h: Math.round(h * 0.30), radius: 1.5 }, filamentId: f1, amsSlot: 1, pos: [0, d * 0.5 - 0.5, 0] }),
        ],
      };
    }

    case 'litho': {
      const w = n('w', 122), h = n('h', 90), curve = n('curve', 68);
      const sample = s('sample', 'mountains');
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Lithophan (${sample})`, kind: 'lithophane', params: { w, h, curve, sample }, filamentId: 'pearl', amsSlot: 0, pos: [0, 2, 7.6], emissiveHex: '#ffe3b3', emissiveIntensity: 0.08 }),
          makeObj({ name: 'LED-Standfuß', kind: 'roundedbox', params: { w: w + 8, d: curve > 0 ? Math.max(44, Math.round(w * 0.38)) : 38, h: 9, radius: 3.2 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: 'Warm-LED Teelicht', kind: 'cylinder', params: { diameter: 36, topDiameter: 36, h: 11, segs: 32 }, filamentId: f2, amsSlot: 2, pos: [0, -13, 8.6], emissiveHex: '#ffd180', emissiveIntensity: 1.9 }),
        ],
      };
    }

    case 'threadjar': {
      const d = n('diameter', 80), h = n('h', 78);
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Schraub-Dose Ø${d}`, kind: 'threadjar', params: { diameter: d, h, wall: n('wall', 3.0) }, filamentId: f0, amsSlot: 0, pos: [-(d * 0.56), 0, 0], mods }),
          makeObj({ name: `Rändel-Deckel Ø${d}`, kind: 'jarlid', params: { diameter: d + 3, h: 16 }, filamentId: f1, amsSlot: 1, pos: [d * 0.56, 0, 0] }),
        ],
      };
    }

    case 'hingebox': {
      const w = n('w', 112), d = n('d', 78), h = n('h', 36), divs = n('dividers', 1);
      const objs: SceneObject[] = [
        makeObj({ name: 'Schatulle Unterteil', kind: 'giftbox', params: { w, d, h }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
        makeObj({ name: 'Klapp-Deckel', kind: 'roundedbox', params: { w, d, h: 11, radius: 3.2 }, filamentId: f2, amsSlot: 2, pos: [0, -(d * 0.56), h + 24], rot: [-60, 0, 0] }),
        makeObj({ name: 'Scharnier Links', kind: 'cylinder', params: { diameter: 9, topDiameter: 9, h: 20, segs: 24 }, filamentId: f1, amsSlot: 1, pos: [-w * 0.28, -d * 0.51, h - 2], rot: [0, 90, 0] }),
        makeObj({ name: 'Scharnier Rechts', kind: 'cylinder', params: { diameter: 9, topDiameter: 9, h: 20, segs: 24 }, filamentId: f1, amsSlot: 1, pos: [w * 0.28, -d * 0.51, h - 2], rot: [0, 90, 0] }),
        makeObj({ name: 'Verschluss-Spange', kind: 'roundedbox', params: { w: 26, d: 6.5, h: 10, radius: 2 }, filamentId: f1, amsSlot: 1, pos: [0, d * 0.51, h * 0.62] }),
      ];
      for (let i = 1; i <= divs; i++) {
        const dx = -w * 0.5 + (w / (divs + 1)) * i;
        objs.push(makeObj({ name: `Fachtrenner ${i}`, kind: 'box', params: { w: 2.6, d: d - 8, h: Math.max(12, h - 10) }, filamentId: f3, amsSlot: 3, pos: [Number(dx.toFixed(1)), 0, 3.2] }));
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'giftbox': {
      const w = n('w', 88), d = n('d', 88), h = n('h', 52);
      const objs: SceneObject[] = [
        makeObj({ name: 'Box-Unterteil', kind: 'giftbox', params: { w, d, h }, filamentId: f1, amsSlot: 1, pos: [-(w * 0.58), 0, 0] }),
        makeObj({ name: 'Passender Deckel', kind: 'roundedbox', params: { w: w + 6, d: d + 6, h: 16, radius: 3.6 }, filamentId: f0, amsSlot: 0, pos: [w * 0.58, 0, 0] }),
      ];
      if (b('ribbon', true)) {
        objs.push(
          makeObj({ name: 'Schleifen-Band X', kind: 'box', params: { w: w + 8, d: 13, h: 17.4 }, filamentId: f2, amsSlot: 2, pos: [w * 0.58, 0, 0] }),
          makeObj({ name: 'Schleifen-Band Y', kind: 'box', params: { w: 13, d: d + 8, h: 17.4 }, filamentId: f2, amsSlot: 2, pos: [w * 0.58, 0, 0] }),
        );
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'jewelry': {
      const dia = n('diameter', 124), coneH = n('coneH', 48);
      const objs: SceneObject[] = [
        makeObj({ name: `Schmuck-Schale Ø${dia}`, kind: 'jewelry', params: { diameter: dia }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0], mods }),
      ];
      if (coneH > 0) {
        objs.push(makeObj({ name: 'Ring-Kegel', kind: 'cone', params: { diameter: Math.round(dia * 0.21), h: coneH, segs: 40 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 5] }));
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'planter': {
      const d = n('diameter', 108), h = n('h', 98);
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Pflanztopf Ø${d}`, kind: 'planter', params: { diameter: d, h, flutes: n('flutes', 0) }, filamentId: f0, amsSlot: 0, pos: [0, 0, 11], mods }),
          makeObj({ name: 'Ablauf-Untersetzer', kind: 'cylinder', params: { diameter: d + 12, topDiameter: d + 16, h: 12, segs: 56 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
        ],
      };
    }

    case 'coaster': {
      const dia = n('diameter', 100), shape = s('shape', 'hex'), mono = s('mono', 'J'), pair = b('pair', false);
      const objs: SceneObject[] = [
        makeObj({ name: `Untersetzer Ø${dia}`, kind: 'coaster', params: { diameter: dia, shape }, filamentId: f0, amsSlot: 0, pos: [pair ? -(dia * 0.56) : 0, 0, 0] }),
        makeObj({ name: `Monogramm „${mono}“`, kind: 'text3d', params: { text: mono, font: 'helvetiker_bold', size: Math.round(dia * 0.28), depth: 1.8, bevel: 0.35, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [pair ? -(dia * 0.56) : 0, 0, 4.2] }),
      ];
      if (pair) {
        objs.push(
          makeObj({ name: `Untersetzer 2 Ø${dia}`, kind: 'coaster', params: { diameter: dia, shape }, filamentId: f2, amsSlot: 2, pos: [dia * 0.56, 0, 0] }),
          makeObj({ name: `Monogramm 2 „${mono}“`, kind: 'text3d', params: { text: mono, font: 'helvetiker_bold', size: Math.round(dia * 0.28), depth: 1.8, bevel: 0.35, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [dia * 0.56, 0, 4.2] }),
        );
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'display':
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: title, kind: 'displaystand', params: { w: n('w', 180), d: n('d', 120), h: n('h', 86) }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
        ],
      };

    case 'frame': {
      const w = n('w', 124), d = n('d', 172), h = n('h', 12), border = n('border', 12);
      const objs: SceneObject[] = [
        makeObj({ name: `Bilderrahmen ${w}×${d}`, kind: 'frame', params: { w, d, h, border }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
        makeObj({ name: 'Rückwand-Einlage', kind: 'box', params: { w: w - border * 1.4, d: d - border * 1.4, h: 2.2 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
      ];
      if (b('wallHook', false)) {
        objs.push(makeObj({ name: 'Aufhänge-Öse', kind: 'eyelet', params: { diameter: 16, h: 5 }, filamentId: f2, amsSlot: 2, pos: [0, -(d * 0.5 + 4), 0] }));
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'sculpture': {
      const sh = s('shape', 'diamond') as SceneObject['kind'];
      const skParams: Record<string, number> =
        sh === 'torusknot' ? { radius: 24 * sc, tube: 6.2 * sc }
        : sh === 'torus' ? { radius: 28 * sc, tube: 9.5 * sc }
        : sh === 'capsule' ? { diameter: 36 * sc, h: 76 * sc }
        : sh === 'dome' ? { diameter: 66 * sc, h: 38 * sc }
        : { diameter: 54 * sc, h: 66 * sc };
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Atelier-Sockel', kind: 'cylinder', params: { diameter: 68 * sc, topDiameter: 62 * sc, h: 14, segs: 56 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: title, kind: sh, params: skParams, filamentId: f0, amsSlot: 0, pos: [0, 0, 13], mods: { ...defaultMods(), twist: n('twist', 0), flute: n('flute', 0), bevel: 0.35 } }),
        ],
      };
    }

    case 'gridfinity':
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: title, kind: 'gridfinity', params: { gx: n('gx', 2), gy: n('gy', 2), h: n('h', 42), divX: n('divX', 1) }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
        ],
      };

    case 'phonestand':
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: title, kind: 'phonestand', params: { w: n('w', 84), h: n('h', 108), angle: n('angle', 24) }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
        ],
      };

    case 'cableclip':
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: title, kind: 'cableclip', params: { slots: n('slots', 5), cableD: n('cableD', 6.4) }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
        ],
      };

    case 'gear': {
      const teeth = n('teeth', 16), mod = n('module', 3.4), h = n('h', 12), bore = n('bore', 10);
      const objs: SceneObject[] = [
        makeObj({ name: `Zahnrad ${teeth}Z`, kind: 'gear', params: { teeth, module: mod, h, bore }, filamentId: f0, amsSlot: 0, pos: [b('pair', false) ? -(teeth * mod * 0.48) : 0, 0, 0] }),
      ];
      if (b('pair', false)) {
        const z2 = Math.max(10, Math.round(teeth * 0.65));
        const dist = (teeth + z2) * mod * 0.5 + 0.6;
        objs.push(makeObj({ name: `Gegen-Ritzel ${z2}Z`, kind: 'gear', params: { teeth: z2, module: mod, h, bore: Math.max(6, bore - 2) }, filamentId: f1, amsSlot: 1, pos: [Number((-(teeth * mod * 0.48) + dist).toFixed(1)), 0, 0], rot: [0, 0, 14] }));
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'planetary': {
      const sunZ = n('sunZ', 12), planetZ = n('planetZ', 10), mod = n('mod', 3.0), h = n('h', 15);
      const orbitR = ((sunZ + planetZ) * mod) * 0.5 + 0.8;
      const ringD = Math.round((sunZ + 2 * planetZ + 7) * mod);
      const planets = [0, 120, 240].map((deg, idx) => {
        const a = (deg * Math.PI) / 180;
        return makeObj({ name: `Planetenrad ${idx + 1} (${planetZ}Z)`, kind: 'gear', params: { teeth: planetZ, module: mod, h, bore: 8 }, filamentId: f1, amsSlot: 1, pos: [Number((Math.cos(a) * orbitR).toFixed(1)), Number((Math.sin(a) * orbitR).toFixed(1)), 0], rot: [0, 0, deg + 18] });
      });
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Hohlrad Ø${ringD}`, kind: 'tube', params: { diameter: ringD, wall: 8, h: h + 1, segs: 60 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: `Sonnenrad (${sunZ}Z)`, kind: 'gear', params: { teeth: sunZ, module: mod, h: h + 2, bore: 10 }, filamentId: f2, amsSlot: 2, pos: [0, 0, 0] }),
          ...planets,
        ],
      };
    }

    case 'hardware': {
      const hw = s('hwType', 'lbracket');
      if (hw === 'bolt') {
        const d = Math.round(24 * sc);
        return {
          title,
          amsSlots: pal,
          objects: [
            makeObj({ name: `Bolzen M${d}`, kind: 'bolt', params: { diameter: d, h: Math.round(54 * sc), pitch: 3.8, headH: 10 }, filamentId: f0, amsSlot: 0, pos: [-d * 0.9, 0, 0] }),
            makeObj({ name: `Mutter M${d}`, kind: 'nut', params: { diameter: Math.round(d * 1.48), bore: Number((d - 4.3).toFixed(1)), h: 13 }, filamentId: f1, amsSlot: 1, pos: [d * 0.9, 0, 0] }),
          ],
        };
      }
      const hwParams: Record<string, number> =
        hw === 'tslot' ? { size: Math.round(28 * sc), h: Math.round(88 * sc) }
        : hw === 'elbow' ? { radius: Math.round(32 * sc), diameter: Math.round(26 * sc), wall: 3.8 }
        : hw === 'spring' ? { radius: Math.round(20 * sc), wire: 3.2, turns: 5, h: Math.round(62 * sc) }
        : { w: Math.round(64 * sc), d: Math.round(32 * sc), h: Math.round(58 * sc), thick: Math.max(4, Math.round(6 * sc)) };
      return {
        title,
        amsSlots: pal,
        objects: [makeObj({ name: title, kind: hw as SceneObject['kind'], params: hwParams, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] })],
      };
    }

    case 'knob': {
      const dia = n('diameter', 28), set4 = b('set4', false), si = n('styleIdx', 0);
      const kind: SceneObject['kind'] = si === 2 ? 'hex' : si === 3 ? 'diamond' : 'knob';
      const kp: Record<string, number> = si === 2 ? { diameter: dia, h: Math.round(dia * 0.72), sides: 6 } : si === 3 ? { diameter: dia, h: Math.round(dia * 0.9) } : { diameter: dia, h: Math.round(dia * 0.78) };
      const km = si === 1 ? { ...defaultMods(), flute: 1.6, bevel: 0.3 } : undefined;
      const coords: [number, number][] = set4 ? [[-dia * 0.72, -dia * 0.72], [dia * 0.72, -dia * 0.72], [-dia * 0.72, dia * 0.72], [dia * 0.72, dia * 0.72]] : [[0, 0]];
      return {
        title,
        amsSlots: pal,
        objects: coords.map(([x, y], i) => makeObj({ name: `Möbel-Knauf ${i + 1}`, kind, params: kp, filamentId: i % 2 === 0 ? f0 : f1, amsSlot: i % 2 === 0 ? 0 : 1, pos: [Number(x.toFixed(1)), Number(y.toFixed(1)), 0], mods: km })),
      };
    }

    case 'keychain': {
      const w = n('w', 82), word = s('word', 'JENNY'), svgId = s('svgId', 'star');
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Anhänger-Plakette', kind: 'keychain', params: { w, d: 33, h: 5.2 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Motiv 3D', kind: 'svg3d', svgSource: svgById(svgId), params: { sizeMm: 19, height: 2.3, bevel: 0.3, mode: 'solid' }, filamentId: f1, amsSlot: 1, pos: [-w * 0.16, 0, 4.9] }),
          makeObj({ name: `Text „${word}“`, kind: 'text3d', params: { text: word, font: 'helvetiker_bold', size: word.length > 7 ? 6.8 : 8.6, depth: 2.3, bevel: 0.25, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [w * 0.16, 0, 4.9] }),
        ],
      };
    }

    case 'namesign': {
      const word = s('word', 'ATELIER'), w = n('w', 164), standing = b('standing', false);
      if (standing) {
        return {
          title,
          amsSlots: pal,
          objects: [
            makeObj({ name: `Aufsteller „${word}“`, kind: 'text3d', params: { text: word, font: 'helvetiker_bold', size: word.length > 7 ? 17 : 22, depth: 8, bevel: 0.6, arcRadius: 0, standing: true }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          ],
        };
      }
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Schild-Rahmen', kind: 'frame', params: { w, d: 58, h: 11, border: 8 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Schild-Platte', kind: 'signboard', params: { w: w - 10, d: 48, h: 7.5 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: `3D-Text „${word}“`, kind: 'text3d', params: { text: word, font: 'helvetiker_bold', size: word.length > 7 ? 15 : 20, depth: 4.0, bevel: 0.45, arcRadius: 0, standing: false }, filamentId: f2, amsSlot: 2, pos: [0, 0, 7.2] }),
        ],
      };
    }

    case 'topper': {
      const word = s('word', 'HAPPY'), w = n('w', 114);
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Topper-Stecker', kind: 'topper', params: { w }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: `Schrift „${word}“`, kind: 'text3d', params: { text: word, font: 'helvetiker_bold', size: word.length > 6 ? 16 : 21, depth: 4.6, bevel: 0.45, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [0, 0, 66], rot: [90, 0, 0] }),
        ],
      };
    }

    case 'medallion': {
      const dia = n('dia', 82), useMotif = b('useMotif', false), ch = s('ch', 'J'), svgId = s('svgId', 'crown');
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Siegel-Platte Ø${dia}`, kind: 'cylinder', params: { diameter: dia, topDiameter: dia - 4, h: 7, segs: 60 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Plissee-Zierring', kind: 'tube', params: { diameter: dia + 2, wall: 4.6, h: 9.6, segs: 60 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0], mods: { ...defaultMods(), flute: 1.5, bevel: 0.35 } }),
          makeObj({ name: 'Siegel-Inlay', kind: 'cylinder', params: { diameter: dia - 12, topDiameter: dia - 12, h: 7.7, segs: 60 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
          useMotif
            ? makeObj({ name: 'Relief-Motiv', kind: 'svg3d', svgSource: svgById(svgId), params: { sizeMm: Math.round(dia * 0.48), height: 3.0, bevel: 0.4, mode: 'solid' }, filamentId: f2, amsSlot: 2, pos: [0, 0, 7.5] })
            : makeObj({ name: `Monogramm „${ch}“`, kind: 'text3d', params: { text: ch, font: 'helvetiker_bold', size: Math.round(dia * 0.38), depth: 3.0, bevel: 0.45, arcRadius: 0, standing: false }, filamentId: f2, amsSlot: 2, pos: [0, 0, 7.5] }),
          makeObj({ name: 'Aufhänge-Öse', kind: 'eyelet', params: { diameter: 16, h: 6 }, filamentId: f0, amsSlot: 0, pos: [0, -(dia * 0.5 + 5), 0] }),
        ],
      };
    }

    case 'cutter':
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: title, kind: 'svg3d', svgSource: svgById(s('svgId', 'star')), params: { sizeMm: n('sizeMm', 76), height: n('height', 15), bevel: 0, mode: 'cutter' }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
        ],
      };

    case 'stamp': {
      const dia = n('diameter', 56);
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Stempel-Griff Ø${dia}`, kind: 'stamp', params: { diameter: dia }, filamentId: f0, amsSlot: 0, pos: [-(dia * 0.54), 0, 0] }),
          makeObj({ name: 'Stempel-Motivplatte', kind: 'svg3d', svgSource: svgById(s('svgId', 'heart')), params: { sizeMm: Math.round(dia * 0.62), height: 3.2, bevel: 0.25, mode: 'solid' }, filamentId: f1, amsSlot: 1, pos: [dia * 0.54, 0, 0] }),
        ],
      };
    }

    case 'paint-crystal': {
      const cnt = Math.max(3, Math.min(5, n('count', 4)));
      const seed = n('seed', 0);
      const objs: SceneObject[] = [
        makeObj({ name: 'Druse-Sockel (Rohling)', kind: 'hex', params: { diameter: 66 * sc, h: 10 * sc, sides: 7 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 0] }),
        makeObj({ name: 'Haupt-Kristall', kind: 'diamond', params: { diameter: 26 * sc, h: 58 * sc }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 8 * sc], rot: [4, -4, seed * 15] }),
      ];
      for (let i = 0; i < cnt - 1; i++) {
        const a = ((i / (cnt - 1)) * Math.PI * 2) + seed * 0.4;
        const rr = 17 * sc;
        const h = (32 + (i % 3) * 10) * sc;
        objs.push(
          makeObj({
            name: `Neben-Kristall ${i + 1}`,
            kind: 'diamond',
            params: { diameter: (16 + (i % 2) * 4) * sc, h },
            filamentId: 'pearl',
            amsSlot: 0,
            pos: [Number((Math.cos(a) * rr).toFixed(1)), Number((Math.sin(a) * rr).toFixed(1)), 7 * sc],
            rot: [Number((Math.sin(a) * 18).toFixed(1)), Number((-Math.cos(a) * 18).toFixed(1)), i * 32],
          }),
        );
      }
      return { title, amsSlots: pal, objects: objs };
    }

    case 'paint-trees': {
      const tm = { ...defaultMods(), twist: n('twist', 0), flute: n('flute', 0) };
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Wald-Platte (Rohling)', kind: 'roundedbox', params: { w: 112 * sc, d: 52 * sc, h: 7 * sc, radius: 3 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Tanne Groß', kind: 'tree', params: { diameter: 42 * sc, h: 80 * sc }, filamentId: 'pearl', amsSlot: 0, pos: [0, -3 * sc, 6.5 * sc], mods: tm }),
          makeObj({ name: 'Tanne Mittel', kind: 'tree', params: { diameter: 32 * sc, h: 60 * sc }, filamentId: 'pearl', amsSlot: 0, pos: [-34 * sc, 4 * sc, 6.5 * sc], mods: tm }),
          makeObj({ name: 'Tanne Klein', kind: 'tree', params: { diameter: 26 * sc, h: 48 * sc }, filamentId: 'pearl', amsSlot: 0, pos: [33 * sc, 5 * sc, 6.5 * sc], mods: tm }),
        ],
      };
    }

    case 'paint-village': {
      const hs = [
        { x: -40, w: 32, d: 28, h: 42, rh: 22 },
        { x: 0, w: 38, d: 34, h: 56, rh: 28 },
        { x: 40, w: 30, d: 28, h: 36, rh: 20 },
      ];
      const objs: SceneObject[] = [
        makeObj({ name: 'Dorf-Sockel (Rohling)', kind: 'roundedbox', params: { w: 132 * sc, d: 46 * sc, h: 7 * sc, radius: 2.8 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 0] }),
      ];
      hs.forEach((it, i) => {
        objs.push(
          makeObj({ name: `Häuschen ${i + 1}`, kind: 'roundedbox', params: { w: it.w * sc, d: it.d * sc, h: it.h * sc, radius: 1.4 }, filamentId: 'pearl', amsSlot: 0, pos: [it.x * sc, 0, 6.5 * sc] }),
          makeObj({ name: `Dach ${i + 1}`, kind: 'roof', params: { w: (it.w + 6) * sc, d: (it.d + 6) * sc, h: it.rh * sc, overhang: 3 }, filamentId: 'marble', amsSlot: 1, pos: [it.x * sc, 0, (6.2 + it.h) * sc] }),
        );
      });
      return { title, amsSlots: pal, objects: objs };
    }

    case 'paint-trophy':
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: 'Pokal-Fuß', kind: 'hex', params: { diameter: 58 * sc, h: 16 * sc, sides: 8 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Pokal-Schaft', kind: 'cylinder', params: { diameter: 20 * sc, topDiameter: 16 * sc, h: 28 * sc, segs: 36 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 15 * sc] }),
          makeObj({ name: 'Kelch-Körper (Rohling)', kind: 'vase', params: { h: 72 * sc, radius: 34 * sc, flutes: n('flutes', 16), twist: n('twist', 20), silhouette: 'chalice' }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 41 * sc] }),
        ],
      };

    case 'paint-crest': {
      const dia = n('dia', 86);
      return {
        title,
        amsSlots: pal,
        objects: [
          makeObj({ name: `Mal-Plakette Ø${dia}`, kind: 'cylinder', params: { diameter: dia, topDiameter: dia - 4, h: 7.5, segs: 56 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Zier-Rahmen', kind: 'tube', params: { diameter: dia, wall: 5.5, h: 10.2, segs: 56 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Erhabenes Mal-Relief', kind: 'svg3d', svgSource: svgById(s('svgId', 'flower')), params: { sizeMm: Math.round(dia * 0.56), height: 3.4, bevel: 0.45, mode: 'solid' }, filamentId: 'marble', amsSlot: 1, pos: [0, 0, 7.2] }),
        ],
      };
    }

    default:
      return { title, amsSlots: pal, objects: [] };
  }
}

/* ── Master Preset Builder (All 2.028 Presets + 10 Standalone Print Tests!) ── */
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
  if (presetId in PRINT_TEST_MAP) {
    return buildPrintTestModel(presetId as PrintTestKind);
  }
  const mega = MEGA_SPECS.get(presetId);
  if (mega) {
    const def = PRESET_BY_ID.get(presetId);
    return buildMegaSpec(mega, def ? `${def.code} · ${def.title}` : presetId);
  }

  switch (presetId) {
    case 'adventshaus':
      return {
        title: 'Nordic Adventshaus 2026',
        amsSlots: ['wood', 'pearl', 'berry', 'gold'],
        objects: buildNordicAdventHouse({ count: 4, openPct: 12, cellW: 52, depth: 68, ledGlow: true }),
      };
    case 'adventsbaum':
      return {
        title: 'Adventskalender Baum (24)',
        amsSlots: ['eucalyptus', 'pearl', 'berry', 'gold'],
        objects: buildAdventTree({ count: 24, openPct: 20, cellW: 26, depth: 48 }),
      };
    case 'adventskommode':
      return {
        title: 'Advents-Kommode 4×6',
        amsSlots: ['marble', 'wood', 'eucalyptus', 'gold'],
        objects: buildAdventKommode({ count: 24, openPct: 16, cellW: 28, depth: 52 }),
      };
    case 'vase-duo':
      // Entwurf 2 Hero Showcase: Dual-Silk Kupfer/Smaragd Screw Jar + Knurled Lid + Frosted Spiral Glass Vase!
      return {
        title: 'Atelier Duo: Dose & Vase',
        amsSlots: ['dual-copper', 'carbon', 'glass', 'gold'],
        objects: [
          makeObj({
            name: 'Schraub-Dose (Dual-Silk)',
            kind: 'threadjar',
            params: { diameter: 80, h: 76, wall: 3.4 },
            filamentId: 'dual-copper',
            amsSlot: 0,
            dualAngle: 28,
            pos: [-52, 6, 0],
            cadOps: [
              { id: uid('op'), label: 'Körper (Lathe Ø80 mm)', type: 'create' },
              { id: uid('op'), label: 'Gewinde M78 (Helix)', type: 'fillet', detail: '3.8 mm Pitch' },
              { id: uid('op'), label: 'Innenraum ausgehöhlt', type: 'modifier', detail: '3.4 mm Wand' },
            ],
          }),
          makeObj({
            name: 'Rändel-Deckel (Metall)',
            kind: 'jarlid',
            params: { diameter: 80, h: 17, knurls: 48 },
            filamentId: 'gold',
            customHex: '#b4afa6',
            customMetal: 0.84,
            customRough: 0.24,
            pos: [-64, 4, 79],
            rot: [0, -34, 0],
            cadOps: [
              { id: uid('op'), label: 'Deckel Ø82 mm', type: 'create' },
              { id: uid('op'), label: '48× Diamant-Rändel', type: 'modifier' },
            ],
          }),
          makeObj({
            name: 'Spiral-Vase (Milchglas)',
            kind: 'vase',
            params: { h: 162, radius: 44, flutes: 20, twist: 36, silhouette: 'amphora', wall: 3.0 },
            filamentId: 'glass',
            amsSlot: 2,
            pos: [52, -4, 0],
            cadOps: [
              { id: uid('op'), label: 'Amphore (Doppelwand)', type: 'create' },
              { id: uid('op'), label: '26× Spiral-Plissee (145°)', type: 'modifier' },
            ],
          }),
        ],
      };
    case 'threadjar':
      return {
        title: 'Schraub-Dose + Deckel',
        amsSlots: ['dual-copper', 'copper', 'gold', 'pearl'],
        objects: [
          makeObj({
            name: 'Schraub-Dose (Gewinde)',
            kind: 'threadjar',
            params: { diameter: 84, h: 78, wall: 3.4 },
            filamentId: 'dual-copper',
            amsSlot: 0,
            pos: [-48, 0, 0],
            cadOps: [
              { id: uid('op'), label: 'Dosen-Körper Ø84', type: 'create' },
              { id: uid('op'), label: 'Helix-Gewinde M82', type: 'fillet', detail: '3.8 mm Pitch' },
            ],
          }),
          makeObj({
            name: 'Rändel-Deckel',
            kind: 'jarlid',
            params: { diameter: 84, h: 18, knurls: 48 },
            filamentId: 'copper',
            amsSlot: 1,
            pos: [50, 0, 0],
          }),
          makeObj({
            name: 'Deckel-Gravur „ATELIER“',
            kind: 'text3d',
            params: { text: 'ATELIER', font: 'helvetiker_bold', size: 10.5, depth: 2.2, bevel: 0.3, arcRadius: 0, standing: false },
            filamentId: 'gold',
            amsSlot: 2,
            pos: [50, 0, 17.5],
          }),
        ],
      };
    case 'vase':
      return {
        title: 'Skulpturale Spiral-Vase',
        amsSlots: ['pearl', 'gold', 'eucalyptus', 'marble'],
        objects: [
          makeObj({
            name: 'Spiral-Vase (Plissee)',
            kind: 'vase',
            params: { h: 172, radius: 48, flutes: 28, twist: 155, silhouette: 'amphora', wall: 3.2 },
            filamentId: 'pearl',
            amsSlot: 0,
            pos: [0, 0, 0],
          }),
          makeObj({
            name: 'Gold-Akzentring',
            kind: 'tube',
            params: { diameter: 67, wall: 4.5, h: 5.5 },
            filamentId: 'gold',
            amsSlot: 1,
            pos: [0, 0, 168],
          }),
        ],
      };
    case 'gridfinity':
      return {
        title: 'Gridfinity 3×2 Pro-Box',
        amsSlots: ['berry', 'carbon', 'gold', 'pearl'],
        objects: [
          makeObj({
            name: 'Gridfinity 3×2 Bin',
            kind: 'gridfinity',
            params: { gx: 3, gy: 2, h: 42, cols: 3, rows: 2, wall: 2.4 },
            filamentId: 'berry',
            amsSlot: 0,
            pos: [0, 0, 0],
            cadOps: [
              { id: uid('op'), label: '6× 42 mm System-Füße', type: 'create' },
              { id: uid('op'), label: '3×2 Trennwände + Lippe', type: 'modifier' },
            ],
          }),
          makeObj({
            name: 'Etikett „TOOLS“',
            kind: 'text3d',
            params: { text: 'TOOLS', font: 'helvetiker_bold', size: 7.2, depth: 1.6, bevel: 0.25, arcRadius: 0, standing: false },
            filamentId: 'gold',
            amsSlot: 2,
            pos: [0, -34.2, 41.2],
          }),
        ],
      };
    case 'lighthaus':
      return {
        title: 'LED-Lichthaus Atelier',
        amsSlots: ['pearl', 'wood', 'gold', 'berry'],
        objects: [
          makeObj({ name: 'Lichthaus-Korpus', kind: 'roundedbox', params: { w: 74, d: 62, h: 86, radius: 3.2 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Giebel-Wand', kind: 'roof', params: { w: 70, d: 58, h: 44, solidGable: true }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 84] }),
          makeObj({ name: 'Haus-Dach (Holz)', kind: 'roof', params: { w: 74, d: 62, h: 48, overhang: 7, thick: 5.5 }, filamentId: 'wood', amsSlot: 1, pos: [0, 0, 82] }),
          makeObj({ name: 'Kamin', kind: 'box', params: { w: 12, d: 12, h: 22 }, filamentId: 'wood', amsSlot: 1, pos: [18, -8, 108] }),
          ...[[-16, 22], [16, 22], [-16, 52], [16, 52], [0, 52]].map(([x, z], i) =>
            makeObj({
              name: `LED-Fenster ${i + 1}`,
              kind: 'roundedbox',
              params: { w: 12, d: 3, h: 17, radius: 2.2 },
              filamentId: 'gold',
              customHex: '#ffde8a',
              emissiveHex: '#ffad33',
              emissiveIntensity: 2.3,
              pos: [x, 30.6, z],
            }),
          ),
          makeObj({
            name: 'Eingangs-Tür (Warmlicht)',
            kind: 'roundedbox',
            params: { w: 14, d: 3.2, h: 24, radius: 4 },
            filamentId: 'gold',
            customHex: '#ffd978',
            emissiveHex: '#ffa828',
            emissiveIntensity: 2.2,
            pos: [0, 30.6, 6],
          }),
        ],
      };
    case 'jewelry':
      return {
        title: 'Schmuck-Schale Marmor',
        amsSlots: ['marble', 'gold', 'berry', 'pearl'],
        objects: [
          makeObj({ name: 'Schmuck-Schale', kind: 'jewelry', params: { diameter: 144, coneH: 0 }, filamentId: 'marble', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Ring-Kegel (Gold Silk)', kind: 'cone', params: { diameter: 30, h: 78, segs: 48 }, filamentId: 'gold', amsSlot: 1, pos: [0, 0, 5] }),
          makeObj({ name: 'Schmuck-Ring Deko', kind: 'torus', params: { radius: 13, tube: 2.2 }, filamentId: 'copper', pos: [0, 0, 34], rot: [8, 0, 0] }),
        ],
      };
    case 'lamp':
      return {
        title: 'Plissee LED-Tischlampe',
        amsSlots: ['pearl', 'wood', 'gold', 'obsidian'],
        objects: [
          makeObj({ name: 'Lampen-Sockel (Holz)', kind: 'cylinder', params: { diameter: 94, topDiameter: 86, h: 24, segs: 56 }, filamentId: 'wood', amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: 'LED-Kern (Warmweiß)', kind: 'cylinder', params: { diameter: 36, topDiameter: 36, h: 74, segs: 32 }, filamentId: 'gold', customHex: '#ffe39c', emissiveHex: '#ffb33b', emissiveIntensity: 2.4, pos: [0, 0, 22] }),
          makeObj({ name: 'Plissee-Schirm (Transluzent)', kind: 'lamp', params: { h: 146, radius: 58, flutes: 34, twist: 22 }, filamentId: 'pearl', customAlpha: 0.86, amsSlot: 0, pos: [0, 0, 22] }),
        ],
      };
    case 'planter':
      return {
        title: 'Pflanztopf Nordic',
        amsSlots: ['pearl', 'wood', 'eucalyptus', 'gold'],
        objects: [
          makeObj({ name: 'Holz-Untersetzer / Fuß', kind: 'cylinder', params: { diameter: 94, topDiameter: 94, h: 28, segs: 56 }, filamentId: 'wood', amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: 'Pflanztopf (Porzellan)', kind: 'planter', params: { diameter: 118, h: 86, flutes: 0 }, filamentId: 'pearl', amsSlot: 0, pos: [0, 0, 24] }),
        ],
      };
    case 'adventskranz':
      return {
        title: 'Skulptur-Adventskranz',
        amsSlots: ['marble', 'gold', 'berry', 'eucalyptus'],
        objects: [
          makeObj({ name: 'Spiral-Kranzring', kind: 'wreath', params: { diameter: 214, ringWidth: 44 }, filamentId: 'marble', amsSlot: 0, pos: [0, 0, 0] }),
          ...[0, 90, 180, 270].map((deg, i) => {
            const rad = (deg * Math.PI) / 180;
            const r = 84;
            return makeObj({
              name: `LED-Kerzenhalter ${i + 1}`,
              kind: 'tube',
              params: { diameter: 44, wall: 3.6, h: 24 },
              filamentId: 'gold',
              amsSlot: 1,
              pos: [Number((Math.cos(rad) * r).toFixed(1)), Number((Math.sin(rad) * r).toFixed(1)), 18],
            });
          }),
        ],
      };
    case 'displaystand':
      return {
        title: 'Stufen-Display 3 Ebenen',
        amsSlots: ['marble-dark', 'gold', 'pearl', 'wood'],
        objects: [
          makeObj({ name: 'Display-Treppe', kind: 'displaystand', params: { w: 172, tiers: 3, stepD: 38, stepH: 25 }, filamentId: 'marble-dark', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Marken-Schrift „ATELIER“', kind: 'text3d', params: { text: 'ATELIER', font: 'optimer_bold', size: 11, depth: 3.0, bevel: 0.35, arcRadius: 0, standing: false }, filamentId: 'gold', amsSlot: 1, pos: [0, 58, 7], rot: [90, 0, 0] }),
        ],
      };
    case 'phonestand':
      return {
        title: 'Handy- & Tablet-Ständer',
        amsSlots: ['carbon', 'gold', 'obsidian', 'pearl'],
        objects: [
          makeObj({ name: 'Ständer-Korpus (Carbon CF)', kind: 'phonestand', params: { w: 78, h: 106, angle: 22 }, filamentId: 'carbon', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Akzent-Leiste (Gold)', kind: 'roundedbox', params: { w: 76, d: 6, h: 4, radius: 1.4 }, filamentId: 'gold', amsSlot: 1, pos: [0, 38, 17] }),
        ],
      };
    case 'gearset':
      return {
        title: 'Zahnrad-Getriebe',
        amsSlots: ['carbon', 'copper', 'gold', 'obsidian'],
        objects: [
          makeObj({ name: 'Haupt-Zahnrad (20 Z)', kind: 'gear', params: { teeth: 20, module: 3.6, h: 14, bore: 14 }, filamentId: 'carbon', amsSlot: 0, pos: [-34, 0, 0] }),
          makeObj({ name: 'Ritzel (12 Z)', kind: 'gear', params: { teeth: 12, module: 3.6, h: 14, bore: 10 }, filamentId: 'copper', amsSlot: 1, pos: [25, 0, 0], rot: [0, 0, 15] }),
          makeObj({ name: 'Antriebs-Achse', kind: 'cylinder', params: { diameter: 13.4, topDiameter: 13.4, h: 24, segs: 36 }, filamentId: 'gold', amsSlot: 2, pos: [-34, 0, 0] }),
        ],
      };
    case 'cableclip':
      return {
        title: 'Schreibtisch Kabel-Clip',
        amsSlots: ['obsidian', 'copper', 'gold', 'pearl'],
        objects: [
          makeObj({ name: '5-Slot Kabel-Organizer', kind: 'cableclip', params: { slots: 5, cableD: 6.4 }, filamentId: 'obsidian', amsSlot: 0, pos: [0, 0, 0] }),
        ],
      };
    case 'coaster':
      return {
        title: 'Hex-Untersetzer Set',
        amsSlots: ['marble', 'gold', 'marble-dark', 'copper'],
        objects: [
          makeObj({ name: 'Untersetzer Weiß Marmor', kind: 'coaster', params: { diameter: 100, shape: 'hex' }, filamentId: 'marble', amsSlot: 0, pos: [-56, 0, 0] }),
          makeObj({ name: 'Untersetzer Nero Marmor', kind: 'coaster', params: { diameter: 100, shape: 'hex' }, filamentId: 'marble-dark', amsSlot: 2, pos: [56, 0, 0] }),
          makeObj({ name: 'Monogramm „J“', kind: 'text3d', params: { text: 'J', font: 'optimer_bold', size: 28, depth: 2.0, bevel: 0.4, arcRadius: 0, standing: false }, filamentId: 'gold', amsSlot: 1, pos: [-56, 0, 4.2] }),
          makeObj({ name: 'Monogramm „3D“', kind: 'text3d', params: { text: '3D', font: 'optimer_bold', size: 22, depth: 2.0, bevel: 0.4, arcRadius: 0, standing: false }, filamentId: 'copper', amsSlot: 3, pos: [56, 0, 4.2] }),
        ],
      };
    case 'keychain':
      return {
        title: 'Schlüsselanhänger Holz',
        amsSlots: ['wood', 'gold', 'berry', 'pearl'],
        objects: [
          makeObj({ name: 'Anhänger-Plakette (Holz)', kind: 'keychain', params: { w: 82, d: 34, h: 5.4 }, filamentId: 'wood', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Tannen-Motiv (3D)', kind: 'svg3d', svgSource: BUILTIN_SVGS.find((s) => s.id === 'tree')?.svg, params: { sizeMm: 22, height: 2.4, bevel: 0.35, mode: 'solid' }, filamentId: 'gold', amsSlot: 1, pos: [-10, 0, 5.0] }),
          makeObj({ name: 'Name „JENNY“', kind: 'text3d', params: { text: 'JENNY', font: 'helvetiker_bold', size: 9.2, depth: 2.4, bevel: 0.3, arcRadius: 0, standing: false }, filamentId: 'gold', amsSlot: 1, pos: [17, 0, 5.0] }),
        ],
      };
    case 'namesign':
      return {
        title: 'Namensschild Atelier',
        amsSlots: ['wood', 'berry', 'gold', 'pearl'],
        objects: [
          makeObj({ name: 'Schild-Rahmen (Holz)', kind: 'frame', params: { w: 168, d: 62, h: 12, border: 8 }, filamentId: 'wood', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Schild-Platte (Berry)', kind: 'signboard', params: { w: 158, d: 52, h: 8 }, filamentId: 'berry', amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: '3D-Schrift „JENNY“', kind: 'text3d', params: { text: 'JENNY', font: 'optimer_bold', size: 22, depth: 4.5, bevel: 0.55, arcRadius: 0, standing: false }, filamentId: 'gold', amsSlot: 2, pos: [0, 0, 7.6] }),
        ],
      };
    case 'cutter':
      return {
        title: 'Keksausstecher Blüte',
        amsSlots: ['wood', 'pearl', 'berry', 'gold'],
        objects: [
          makeObj({ name: 'Ausstecher Blüte Ø82', kind: 'cutter', params: { diameter: 82, h: 16, shape: 'flower' }, filamentId: 'wood', amsSlot: 0, pos: [0, 0, 0] }),
        ],
      };
    case 'stamp':
      return {
        title: 'Atelier-Stempel',
        amsSlots: ['wood', 'berry', 'gold', 'pearl'],
        objects: [
          makeObj({ name: 'Stempel-Griff (Holz)', kind: 'stamp', params: { diameter: 58 }, filamentId: 'wood', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Herz-Stempelplatte', kind: 'svg3d', svgSource: BUILTIN_SVGS[0].svg, params: { sizeMm: 34, height: 3.5, bevel: 0.3, mode: 'solid' }, filamentId: 'berry', amsSlot: 1, pos: [58, 0, 0] }),
        ],
      };
    case 'giftbox':
      return {
        title: 'Geschenkbox + Deckel',
        amsSlots: ['berry', 'pearl', 'gold', 'eucalyptus'],
        objects: [
          makeObj({ name: 'Box-Unterteil', kind: 'giftbox', params: { w: 88, d: 88, h: 52 }, filamentId: 'pearl', amsSlot: 1, pos: [-52, 0, 0] }),
          makeObj({ name: 'Passender Deckel', kind: 'roundedbox', params: { w: 94, d: 94, h: 16, radius: 4 }, filamentId: 'berry', amsSlot: 0, pos: [52, 0, 0] }),
          makeObj({ name: 'Schleifen-Band X', kind: 'box', params: { w: 96, d: 14, h: 17.5 }, filamentId: 'gold', amsSlot: 2, pos: [52, 0, 0] }),
          makeObj({ name: 'Schleifen-Band Y', kind: 'box', params: { w: 14, d: 96, h: 17.5 }, filamentId: 'gold', amsSlot: 2, pos: [52, 0, 0] }),
        ],
      };
    case 'topper':
      return {
        title: 'Torten-Topper 3D',
        amsSlots: ['gold', 'berry', 'pearl', 'glitter'],
        objects: [
          makeObj({ name: 'Topper-Stecker', kind: 'topper', params: { w: 112 }, filamentId: 'gold', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Schrift „HAPPY“', kind: 'text3d', params: { text: 'HAPPY', font: 'optimer_bold', size: 22, depth: 4.8, bevel: 0.5, arcRadius: 0, standing: false }, filamentId: 'gold', amsSlot: 0, pos: [0, 0, 67], rot: [90, 0, 0] }),
        ],
      };
    case 'lithophane-arc':
      return {
        title: 'Foto-Lithophan Bogen',
        amsSlots: ['pearl', 'wood', 'gold', 'berry'],
        objects: [
          makeObj({
            name: 'Lithophan-Bogen (Alpen)',
            kind: 'lithophane',
            params: { w: 122, h: 90, curve: 68, sample: 'mountains' },
            filamentId: 'pearl',
            amsSlot: 0,
            pos: [0, 2, 7.6],
            emissiveHex: '#ffe3b3',
            emissiveIntensity: 0.08,
            cadOps: [
              { id: uid('op'), label: 'Foto-Höhenfeld 60×44', type: 'litho', detail: '0.9–3.4 mm' },
              { id: uid('op'), label: 'Bogen-Krümmung', type: 'modifier', detail: '68°' },
            ],
          }),
          makeObj({
            name: 'LED-Holzsockel',
            kind: 'roundedbox',
            params: { w: 128, d: 52, h: 9, radius: 3.5 },
            filamentId: 'wood',
            amsSlot: 1,
            pos: [0, 0, 0],
          }),
          makeObj({
            name: 'Warm-LED Teelicht',
            kind: 'cylinder',
            params: { diameter: 36, topDiameter: 36, h: 12, segs: 36 },
            filamentId: 'gold',
            amsSlot: 2,
            pos: [0, -14, 8.8],
            emissiveHex: '#ffd180',
            emissiveIntensity: 2.0,
          }),
        ],
      };
    case 'hingebox':
      return {
        title: 'Scharnier-Schatulle',
        amsSlots: ['eucalyptus', 'gold', 'pearl', 'berry'],
        objects: [
          makeObj({
            name: 'Schatulle Unterteil',
            kind: 'giftbox',
            params: { w: 112, d: 78, h: 36 },
            filamentId: 'eucalyptus',
            amsSlot: 0,
            pos: [0, 0, 0],
            cadOps: [{ id: uid('op'), label: 'Ausgehöhlt 3.2 mm', type: 'create', detail: '112×78' }],
          }),
          makeObj({
            name: 'Klapp-Deckel (geöffnet)',
            kind: 'roundedbox',
            params: { w: 112, d: 78, h: 12, radius: 3.5 },
            filamentId: 'pearl',
            amsSlot: 2,
            pos: [0, -44, 62],
            rot: [-62, 0, 0],
          }),
          makeObj({
            name: 'Scharnier-Hülse Links',
            kind: 'cylinder',
            params: { diameter: 9.5, topDiameter: 9.5, h: 22, segs: 28 },
            filamentId: 'gold',
            amsSlot: 1,
            pos: [-32, -40, 34],
            rot: [0, 90, 0],
          }),
          makeObj({
            name: 'Scharnier-Hülse Rechts',
            kind: 'cylinder',
            params: { diameter: 9.5, topDiameter: 9.5, h: 22, segs: 28 },
            filamentId: 'gold',
            amsSlot: 1,
            pos: [32, -40, 34],
            rot: [0, 90, 0],
          }),
          makeObj({
            name: 'Front-Verschluss Gold',
            kind: 'roundedbox',
            params: { w: 28, d: 7, h: 11, radius: 2.2 },
            filamentId: 'gold',
            amsSlot: 1,
            pos: [0, 40, 22],
          }),
          makeObj({
            name: 'Schmuck-Teiler',
            kind: 'box',
            params: { w: 2.8, d: 70, h: 24 },
            filamentId: 'berry',
            amsSlot: 3,
            pos: [0, 0, 3.2],
          }),
        ],
      };
    case 'planetary': {
      const sunZ = 12;
      const planetZ = 10;
      const mod = 3.0;
      const orbitR = ((sunZ + planetZ) * mod) * 0.5 + 0.8;
      const planets = [0, 120, 240].map((deg, idx) => {
        const a = (deg * Math.PI) / 180;
        return makeObj({
          name: `Planetenrad ${idx + 1} (${planetZ} Z)`,
          kind: 'gear',
          params: { teeth: planetZ, module: mod, h: 15, bore: 9 },
          filamentId: 'copper',
          amsSlot: 1,
          pos: [Number((Math.cos(a) * orbitR).toFixed(1)), Number((Math.sin(a) * orbitR).toFixed(1)), 0],
          rot: [0, 0, deg + 18],
        });
      });
      return {
        title: 'Planetengetriebe 3D',
        amsSlots: ['carbon', 'copper', 'gold', 'obsidian'],
        objects: [
          makeObj({ name: 'Hohlrad-Gehäuse Ø116', kind: 'tube', params: { diameter: 116, wall: 9, h: 16, segs: 64 }, filamentId: 'carbon', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: `Sonnenrad (${sunZ} Z)`, kind: 'gear', params: { teeth: sunZ, module: mod, h: 17, bore: 12 }, filamentId: 'gold', amsSlot: 2, pos: [0, 0, 0] }),
          ...planets,
        ],
      };
    }
    case 'gold-monogram':
      return {
        title: 'Atelier Gold-Siegel',
        amsSlots: ['gold', 'magenta', 'pearl', 'obsidian'],
        objects: [
          makeObj({ name: 'Siegel-Platte (Gold Silk)', kind: 'cylinder', params: { diameter: 86, topDiameter: 82, h: 7.5, segs: 64 }, filamentId: 'gold', amsSlot: 0, pos: [0, 0, 0] }),
          makeObj({ name: 'Plissee-Zierring', kind: 'tube', params: { diameter: 88, wall: 5.2, h: 10.2, segs: 64 }, filamentId: 'gold', amsSlot: 0, pos: [0, 0, 0], mods: { twist: 0, taper: 0, bulge: 0, bend: 0, flute: 1.6, ripple: 0, wave: 0, shear: 0, inflate: 0, noise: 0, bevel: 0.4, hollow: 0 } }),
          makeObj({ name: 'Atelier-Inlay (Berry)', kind: 'cylinder', params: { diameter: 74, topDiameter: 74, h: 8.2, segs: 64 }, filamentId: 'magenta', amsSlot: 1, pos: [0, 0, 0] }),
          makeObj({ name: 'Monogramm „J“', kind: 'text3d', params: { text: 'J', font: 'optimer_bold', size: 34, depth: 3.4, bevel: 0.55, arcRadius: 0, standing: false }, filamentId: 'pearl', amsSlot: 2, pos: [0, 0, 8.0] }),
          makeObj({ name: 'Aufhänge-Öse', kind: 'eyelet', params: { diameter: 18, h: 6.5 }, filamentId: 'gold', amsSlot: 0, pos: [0, -47, 0] }),
        ],
      };
    case 'empty':
    default:
      return { title: 'Neuer Entwurf', objects: [] };
  }
}

export function rebuildAdventAssembly(cfg: Record<string, number | string | boolean>): SceneObject[] {
  const style = String(cfg.style || 'haus');
  const count = Number(cfg.count || 24);
  const openPct = Number(cfg.openPct ?? 16);
  const cellW = Number(cfg.cellW || (style === 'haus' && count === 4 ? 52 : 27));
  const depth = Number(cfg.depth || (style === 'haus' && count === 4 ? 68 : 48));
  const ledGlow = cfg.ledGlow !== false;
  if (style === 'baum') return buildAdventTree({ count, openPct, cellW, depth });
  if (style === 'kommode') return buildAdventKommode({ count, openPct, cellW, depth });
  return buildNordicAdventHouse({ count, openPct, cellW, depth, ledGlow });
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
