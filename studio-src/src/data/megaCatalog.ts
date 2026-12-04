import { BUILTIN_SVGS, FILAMENT_MAP, PRESET_DEFS } from './catalog';
import { PRINT_TEST_ARCHETYPES, PRINT_TEST_MAP, type PrintTestKind } from '../engine/printTests';
import type {
  ModifierStack,
  PresetCategory,
  PresetDef,
  PresetDifficulty,
  PresetGuide,
  PresetSupportLabel,
} from '../types';

export interface MegaVariantSpec {
  id: string;
  code: string;
  family:
    | 'printtest'
    | 'advent-haus'
    | 'advent-baum'
    | 'advent-kommode'
    | 'advent-kranz'
    | 'vase'
    | 'lamp'
    | 'lighthaus'
    | 'litho'
    | 'threadjar'
    | 'hingebox'
    | 'giftbox'
    | 'jewelry'
    | 'planter'
    | 'coaster'
    | 'display'
    | 'frame'
    | 'sculpture'
    | 'gridfinity'
    | 'phonestand'
    | 'cableclip'
    | 'gear'
    | 'planetary'
    | 'hardware'
    | 'knob'
    | 'keychain'
    | 'namesign'
    | 'topper'
    | 'medallion'
    | 'cutter'
    | 'stamp'
    | 'paint-crystal'
    | 'paint-trees'
    | 'paint-village'
    | 'paint-trophy'
    | 'paint-crest';
  testKind?: PrintTestKind;
  palette: string[];
  scale: number;
  p: Record<string, number | string | boolean>;
  mods?: Partial<ModifierStack>;
  paintTheme?: string;
  extraNeed?: string;
}

export function formatPrintTime(totalMinutes: number): string {
  const m = Math.max(1, Math.round(totalMinutes));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm === 0 ? `${h}h` : `${h}h ${rm}m`;
}

/* ── Curated 100% Original Atelier Color Palettes (4 AMS Slots Each) ── */
const PALETTES: { name: string; tag: string; slots: string[]; swatches: { label: string; hex: string }[] }[] = [
  { name: 'Nordic Holz', tag: 'holz natur skandi', slots: ['wood', 'pearl', 'berry', 'gold'], swatches: [{ label: 'Walnuss', hex: '#7a5233' }, { label: 'Creme', hex: '#efeae2' }, { label: 'Antik-Gold', hex: '#d3b277' }] },
  { name: 'Champagne Gold', tag: 'gold seide luxus', slots: ['gold', 'pearl', 'obsidian', 'copper'], swatches: [{ label: 'Champagner', hex: '#d3b277' }, { label: 'Porzellan', hex: '#efeae2' }, { label: 'Graphit', hex: '#282b30' }] },
  { name: 'Salbei & Creme', tag: 'eukalyptus salbei matt', slots: ['eucalyptus', 'pearl', 'gold', 'wood'], swatches: [{ label: 'Salbei', hex: '#789e90' }, { label: 'Elfenbein', hex: '#f2ede4' }, { label: 'Messing', hex: '#c7a461' }] },
  { name: 'Atelier Berry', tag: 'berry rose magenta', slots: ['berry', 'pearl', 'gold', 'magenta'], swatches: [{ label: 'Beere', hex: '#a8335e' }, { label: 'Rosé', hex: '#d97a9b' }, { label: 'Gold', hex: '#d3b277' }] },
  { name: 'Carrara Marmor', tag: 'marmor weiß stein', slots: ['marble', 'gold', 'pearl', 'obsidian'], swatches: [{ label: 'Carrara', hex: '#e5e2dc' }, { label: 'Steingrau', hex: '#8b8882' }, { label: 'Blattgold', hex: '#d4b06b' }] },
  { name: 'Nero Marmor', tag: 'marmor schwarz dunkel', slots: ['marble-dark', 'gold', 'copper', 'pearl'], swatches: [{ label: 'Nero', hex: '#2e3136' }, { label: 'Kupfer', hex: '#b86a43' }, { label: 'Ader-Weiß', hex: '#dcd9d2' }] },
  { name: 'Dual Kupfer-Smaragd', tag: 'dual silk kupfer smaragd', slots: ['dual-copper', 'emerald', 'copper', 'gold'], swatches: [{ label: 'Kupfer', hex: '#c86c3e' }, { label: 'Smaragd', hex: '#12735c' }, { label: 'Bronze', hex: '#9e6b43' }] },
  { name: 'Milchglas Frost', tag: 'milchglas glas frost weiß', slots: ['glass', 'pearl', 'gold', 'eucalyptus'], swatches: [{ label: 'Eisweiß', hex: '#dce5ec' }, { label: 'Perlmutt', hex: '#f4f6f8' }, { label: 'Silber', hex: '#b9c2cb' }] },
  { name: 'Kupfer Atelier', tag: 'kupfer metall bronze', slots: ['copper', 'obsidian', 'gold', 'pearl'], swatches: [{ label: 'Kupfer', hex: '#b86a43' }, { label: 'Anthrazit', hex: '#25282e' }, { label: 'Patina', hex: '#5f8d82' }] },
  { name: 'Galaxy Nacht', tag: 'glitzer stern nacht', slots: ['glitter', 'gold', 'pearl', 'magenta'], swatches: [{ label: 'Nachtblau', hex: '#252a38' }, { label: 'Stern-Gold', hex: '#e0c182' }, { label: 'Silberstaub', hex: '#cbd6ee' }] },
  { name: 'Carbon Technik', tag: 'carbon schwarz grau', slots: ['carbon', 'copper', 'gold', 'obsidian'], swatches: [{ label: 'Carbon', hex: '#26292e' }, { label: 'Titan', hex: '#6e7580' }, { label: 'Kupfer', hex: '#b86a43' }] },
  { name: 'Tannen-Smaragd', tag: 'smaragd grün winter', slots: ['emerald', 'gold', 'pearl', 'wood'], swatches: [{ label: 'Smaragd', hex: '#1d6f5b' }, { label: 'Moos', hex: '#4c7c66' }, { label: 'Gold', hex: '#d3b277' }] },
  { name: 'Prisma Silk', tag: 'regenbogen silk bunt', slots: ['rainbow', 'pearl', 'gold', 'glass'], swatches: [{ label: 'Koralle', hex: '#e05780' }, { label: 'Türkis', hex: '#2eb5a8' }, { label: 'Gold', hex: '#e3c07b' }] },
  { name: 'Obsidian Minimal', tag: 'schwarz matt modern', slots: ['obsidian', 'pearl', 'gold', 'copper'], swatches: [{ label: 'Tiefschwarz', hex: '#202226' }, { label: 'Warmgrau', hex: '#888680' }, { label: 'Messing', hex: '#d3b277' }] },
  { name: 'Porzellan Rohling', tag: 'weiß matt rohling bemalen', slots: ['pearl', 'marble', 'gold', 'wood'], swatches: [{ label: 'Grundweiß', hex: '#efeae2' }, { label: 'Terrakotta', hex: '#b86d52' }, { label: 'Ocker', hex: '#cfa052' }] },
];

const NOZZLE_TEMPS: Record<string, [number, number]> = {
  PLA: [212, 60],
  PETG: [245, 78],
  ABS: [260, 100],
  ASA: [265, 100],
  TPU: [228, 45],
  PACF: [285, 95],
};

/* ── Enriched Flagship Presets (TOP-01 .. TOP-28) ── */
const FLAGSHIP_META: Record<
  string,
  {
    printMin: number;
    grams: number;
    diff: PresetDifficulty;
    sup: PresetSupportLabel;
    layer: number;
    infill: number;
    mat: PresetDef['materialType'];
    dims: string;
    pal: string[];
    extraNeed?: string;
    summary?: string;
  }
> = {
  adventshaus: { printMin: 979, grams: 622, diff: 'Mittel', sup: 'Keine', layer: 0.20, infill: 15, mat: 'PLA', dims: '124×68×148 mm', pal: ['wood', 'pearl', 'berry', 'gold'], extraNeed: 'LED-Teelicht Ø36 mm (nur kalt/warm LED)' },
  adventsbaum: { printMin: 1120, grams: 690, diff: 'Mittel', sup: 'Keine', layer: 0.20, infill: 12, mat: 'PLA', dims: '198×54×212 mm', pal: ['eucalyptus', 'berry', 'gold', 'pearl'], extraNeed: 'Kleine Süßigkeiten / Zettel für 24 Fächer' },
  adventskommode: { printMin: 1240, grams: 760, diff: 'Mittel', sup: 'Keine', layer: 0.20, infill: 15, mat: 'PLA', dims: '204×54×158 mm', pal: ['wood', 'eucalyptus', 'pearl', 'gold'], extraNeed: 'Sekundenkleber für optionale Knäufe' },
  lighthaus: { printMin: 245, grams: 148, diff: 'Anfänger', sup: 'Keine', layer: 0.16, infill: 15, mat: 'PLA', dims: '84×70×118 mm', pal: ['pearl', 'wood', 'gold', 'berry'], extraNeed: 'LED-Teelicht Ø36 mm (keine offene Flamme!)' },
  giftbox: { printMin: 188, grams: 118, diff: 'Anfänger', sup: 'Keine', layer: 0.20, infill: 15, mat: 'PLA', dims: '196×96×54 mm', pal: ['pearl', 'berry', 'gold', 'eucalyptus'], extraNeed: 'Seidenpapier oder Schleifenband optional' },
  'vase-duo': { printMin: 412, grams: 267, diff: 'Mittel', sup: 'Keine', layer: 0.16, infill: 15, mat: 'PLA', dims: '188×104×172 mm', pal: ['dual-copper', 'glass', 'pearl', 'gold'], extraNeed: 'Für echtes Wasser innen Epoxid/Klarlack versiegeln' },
  vase: { printMin: 265, grams: 162, diff: 'Anfänger', sup: 'Keine', layer: 0.16, infill: 15, mat: 'PLA', dims: '98×98×168 mm', pal: ['pearl', 'gold', 'glass', 'eucalyptus'], extraNeed: 'Trockenblumen oder Glas-Einsatz' },
  jewelry: { printMin: 96, grams: 58, diff: 'Anfänger', sup: 'Keine', layer: 0.16, infill: 18, mat: 'PLA', dims: '124×124×54 mm', pal: ['marble', 'gold', 'pearl', 'berry'], extraNeed: 'Filz-Gleiter Ø8 mm für Unterseite' },
  lamp: { printMin: 340, grams: 215, diff: 'Mittel', sup: 'Keine', layer: 0.16, infill: 15, mat: 'PLA', dims: '116×116×164 mm', pal: ['pearl', 'wood', 'gold', 'glass'], extraNeed: 'LED-Puck oder E14-LED-Fassung (max. 4 W)' },
  planter: { printMin: 218, grams: 138, diff: 'Anfänger', sup: 'Keine', layer: 0.20, infill: 20, mat: 'PETG', dims: '112×112×106 mm', pal: ['eucalyptus', 'wood', 'pearl', 'gold'], extraNeed: 'Blähton-Granulat & Sukkulente' },
  adventskranz: { printMin: 468, grams: 295, diff: 'Mittel', sup: 'Keine', layer: 0.16, infill: 15, mat: 'PLA', dims: '220×220×58 mm', pal: ['gold', 'berry', 'pearl', 'emerald'], extraNeed: '4× LED-Teelichter Ø38 mm (keine Wachskerzen!)' },
  displaystand: { printMin: 280, grams: 192, diff: 'Anfänger', sup: 'Keine', layer: 0.20, infill: 15, mat: 'PLA', dims: '180×132×92 mm', pal: ['marble-dark', 'gold', 'pearl', 'obsidian'], extraNeed: 'Rutschfeste Silikon-Pads' },
  threadjar: { printMin: 195, grams: 122, diff: 'Mittel', sup: 'Keine', layer: 0.12, infill: 20, mat: 'PLA', dims: '176×84×84 mm', pal: ['dual-copper', 'gold', 'obsidian', 'pearl'], extraNeed: 'Vorher optional Gewinde-Test (A0009) drucken' },
  gridfinity: { printMin: 142, grams: 88, diff: 'Anfänger', sup: 'Keine', layer: 0.20, infill: 15, mat: 'PLA', dims: '126×84×46 mm', pal: ['carbon', 'copper', 'gold', 'obsidian'], extraNeed: 'Optional Neodym-Magnete Ø6×2 mm' },
  phonestand: { printMin: 118, grams: 74, diff: 'Anfänger', sup: 'Keine', layer: 0.20, infill: 20, mat: 'PETG', dims: '84×102×112 mm', pal: ['obsidian', 'gold', 'carbon', 'pearl'], extraNeed: 'Anti-Rutsch-Gummistreifen unten' },
  gearset: { printMin: 84, grams: 48, diff: 'Mittel', sup: 'Keine', layer: 0.16, infill: 25, mat: 'PETG', dims: '118×78×24 mm', pal: ['carbon', 'copper', 'gold', 'obsidian'], extraNeed: 'Optional PTFE-Trockenschmierstoff' },
  cableclip: { printMin: 38, grams: 21, diff: 'Anfänger', sup: 'Keine', layer: 0.20, infill: 25, mat: 'PETG', dims: '88×26×18 mm', pal: ['obsidian', 'copper', 'gold', 'pearl'], extraNeed: 'Doppelseitiges Klebeband (Montageband)' },
  coaster: { printMin: 92, grams: 56, diff: 'Anfänger', sup: 'Keine', layer: 0.16, infill: 20, mat: 'PLA', dims: '212×100×7 mm', pal: ['marble', 'gold', 'marble-dark', 'copper'], extraNeed: 'Kork-Unterlage Ø80 mm selbstklebend' },
  keychain: { printMin: 24, grams: 11, diff: 'Anfänger', sup: 'Keine', layer: 0.12, infill: 30, mat: 'PLA', dims: '82×34×8 mm', pal: ['wood', 'gold', 'berry', 'pearl'], extraNeed: 'Schlüsselring Ø25 mm + Spaltring' },
  namesign: { printMin: 112, grams: 68, diff: 'Anfänger', sup: 'Keine', layer: 0.16, infill: 18, mat: 'PLA', dims: '168×62×12 mm', pal: ['wood', 'berry', 'gold', 'pearl'], extraNeed: 'Powerstrips oder Aufsteller-Füßchen' },
  cutter: { printMin: 28, grams: 14, diff: 'Anfänger', sup: 'Keine', layer: 0.16, infill: 25, mat: 'PLA', dims: '86×86×16 mm', pal: ['wood', 'pearl', 'berry', 'gold'], extraNeed: 'Frischhaltefolie beim Ausstechen + Handwäsche kalt' },
  stamp: { printMin: 56, grams: 32, diff: 'Anfänger', sup: 'Keine', layer: 0.12, infill: 20, mat: 'PLA', dims: '116×58×56 mm', pal: ['wood', 'berry', 'gold', 'pearl'], extraNeed: 'Stempelkissen oder Ton/Fondant + Sekundenkleber' },
  topper: { printMin: 32, grams: 16, diff: 'Anfänger', sup: 'Keine', layer: 0.16, infill: 25, mat: 'PLA', dims: '112×10×92 mm', pal: ['gold', 'berry', 'pearl', 'glitter'], extraNeed: 'Stäbe vor Tortenkontakt mit Folie/Trinkhalm schützen' },
  'lithophane-arc': { printMin: 124, grams: 75, diff: 'Mittel', sup: 'Keine', layer: 0.12, infill: 100, mat: 'PLA', dims: '128×52×98 mm', pal: ['pearl', 'wood', 'gold', 'berry'], extraNeed: 'Warmweißes LED-Teelicht Ø36 mm (nur LED!)' },
  hingebox: { printMin: 176, grams: 112, diff: 'Mittel', sup: 'Keine', layer: 0.16, infill: 20, mat: 'PLA', dims: '112×122×78 mm', pal: ['eucalyptus', 'gold', 'pearl', 'berry'], extraNeed: 'Optional 1,75 mm Filamentstück als Scharnierstift' },
  planetary: { printMin: 134, grams: 82, diff: 'Profi', sup: 'Keine', layer: 0.16, infill: 25, mat: 'PETG', dims: '116×116×17 mm', pal: ['carbon', 'copper', 'gold', 'obsidian'], extraNeed: 'Vorher Toleranz-Lehre (A0004) prüfen' },
  'gold-monogram': { printMin: 46, grams: 24, diff: 'Anfänger', sup: 'Keine', layer: 0.08, infill: 20, mat: 'PLA', dims: '88×104×11 mm', pal: ['gold', 'magenta', 'pearl', 'obsidian'], extraNeed: 'Satinband oder goldene Kette Ø2 mm' },
  empty: { printMin: 1, grams: 0, diff: 'Anfänger', sup: 'Keine', layer: 0.20, infill: 15, mat: 'PLA', dims: '256×256×256 mm', pal: ['wood', 'pearl', 'berry', 'gold'], extraNeed: 'Eigene Formen, Text oder .STL/.SVG einfügen' },
};

/* ── Deterministic Builder for EXACTLY 2.000 Original Parametric Presets ── */
const GENERATED_PRESETS: PresetDef[] = [];
export const MEGA_SPECS = new Map<string, MegaVariantSpec>();

let genCounter = 0;
function pushGen(def: Omit<PresetDef, 'id' | 'code'>, spec: Omit<MegaVariantSpec, 'id' | 'code'>) {
  genCounter++;
  const code = `A${String(genCounter).padStart(4, '0')}`;
  const id = `a${String(genCounter).padStart(4, '0')}`;
  GENERATED_PRESETS.push({
    ...def,
    id,
    code,
    tags: `${code.toLowerCase()} ${def.tags}`,
  });
  MEGA_SPECS.set(id, { ...spec, id, code });
}

function buildMega2000Catalog(): void {
  if (GENERATED_PRESETS.length > 0) return;

  // ── 1. DRUCKTESTS & KALIBRIERUNG (EXACT 100 Vorlagen!) ──
  const testProfiles: {
    label: string;
    mat: NonNullable<PresetDef['materialType']>;
    nozzle: number;
    layer: number;
    scale: number;
    timeMul: number;
    palIdx: number;
    startTemp?: number;
    wallMm?: number;
    boltDia?: number;
    clr?: number;
  }[] = [
    { label: 'PLA Standard 0,20', mat: 'PLA', nozzle: 0.4, layer: 0.20, scale: 1.0, timeMul: 1.0, palIdx: 14, startTemp: 225, wallMm: 0.8, boltDia: 24, clr: 0.20 },
    { label: 'PLA Ultra-Fein 0,08', mat: 'PLA', nozzle: 0.4, layer: 0.08, scale: 1.0, timeMul: 2.1, palIdx: 1, startTemp: 218, wallMm: 0.8, boltDia: 20, clr: 0.15 },
    { label: 'Silk-PLA Glanz 0,12', mat: 'PLA', nozzle: 0.4, layer: 0.12, scale: 1.0, timeMul: 1.55, palIdx: 6, startTemp: 230, wallMm: 0.8, boltDia: 26, clr: 0.22 },
    { label: 'Holz-PLA 0,20', mat: 'PLA', nozzle: 0.4, layer: 0.20, scale: 1.1, timeMul: 1.15, palIdx: 0, startTemp: 215, wallMm: 1.2, boltDia: 28, clr: 0.25 },
    { label: 'PETG Stabil 0,20', mat: 'PETG', nozzle: 0.4, layer: 0.20, scale: 1.0, timeMul: 1.25, palIdx: 2, startTemp: 255, wallMm: 0.8, boltDia: 26, clr: 0.25 },
    { label: 'PETG Fein 0,16', mat: 'PETG', nozzle: 0.4, layer: 0.16, scale: 1.15, timeMul: 1.48, palIdx: 8, startTemp: 250, wallMm: 1.2, boltDia: 30, clr: 0.22 },
    { label: 'TPU Flex 0,20', mat: 'TPU', nozzle: 0.4, layer: 0.20, scale: 0.95, timeMul: 1.85, palIdx: 3, startTemp: 235, wallMm: 0.8, boltDia: 24, clr: 0.30 },
    { label: 'ABS / ASA 0,20', mat: 'ASA', nozzle: 0.4, layer: 0.20, scale: 1.05, timeMul: 1.22, palIdx: 13, startTemp: 270, wallMm: 0.8, boltDia: 26, clr: 0.25 },
    { label: 'PA-CF Carbon 0,20', mat: 'PACF', nozzle: 0.6, layer: 0.20, scale: 1.2, timeMul: 1.1, palIdx: 10, startTemp: 295, wallMm: 1.2, boltDia: 32, clr: 0.25 },
    { label: 'Düse 0,6 Schnell 0,28', mat: 'PLA', nozzle: 0.6, layer: 0.28, scale: 1.35, timeMul: 0.78, palIdx: 4, startTemp: 225, wallMm: 1.2, boltDia: 34, clr: 0.30 },
  ];
  for (let pi = 0; pi < testProfiles.length; pi++) {
    const prof = testProfiles[pi];
    for (let ti = 0; ti < PRINT_TEST_ARCHETYPES.length; ti++) {
      const arch = PRINT_TEST_ARCHETYPES[ti];
      const pal = PALETTES[prof.palIdx];
      const mins = Math.max(6, Math.round(arch.baseMin * prof.timeMul));
      const grams = Math.max(2, Math.round(arch.baseGrams * Math.pow(prof.scale, 2.2)));
      pushGen(
        {
          title: `${arch.title} · ${prof.label}`,
          subtitle: `${arch.short} · ${prof.nozzle} mm Düse · mit Anleitung`,
          category: 'test',
          badge: pi === 0 ? 'TEST' : `${mins} min`,
          thumbKey: `preset:${arch.id}`,
          printMin: mins,
          grams,
          difficulty: prof.mat === 'PACF' || prof.mat === 'ASA' ? 'Profi' : prof.mat === 'PLA' ? 'Anfänger' : 'Mittel',
          supports: 'Keine',
          layerMm: prof.layer,
          nozzleMm: prof.nozzle,
          infillPct: arch.id === 'test-flow' ? 0 : arch.id === 'test-thread' ? 20 : 15,
          walls: arch.id === 'test-thread' ? 3 : 2,
          adhesion: prof.mat === 'ASA' ? 'brim' : 'skirt',
          materialType: prof.mat,
          amsPalette: pal.slots,
          dimsText: arch.dimsText,
          tags: `drucktest test kalibrierung anleitung probe ${arch.short.toLowerCase()} ${prof.mat.toLowerCase()} ${prof.label.toLowerCase()}`,
        },
        {
          family: 'printtest',
          testKind: arch.id,
          palette: pal.slots,
          scale: prof.scale,
          p: {
            label: `${arch.title} (${prof.label})`,
            startTemp: prof.startTemp ?? 225,
            stepCount: arch.id === 'test-temptower' ? (pi % 2 === 0 ? 5 : 6) : 5,
            wallMm: prof.wallMm ?? 0.8,
            boltDia: prof.boltDia ?? 24,
            clearance: prof.clr ?? 0.22,
          },
          extraNeed: 'Digitaler Messschieber & Notizblock für Kalibrierwerte',
        },
      );
    }
  }
  // count = 100

  // ── 2. ADVENTSKALENDER & SAISON (EXACT 220 Vorlagen!) ──
  const advEditions = ['Winterwald', 'Skandi', 'Chalet', 'Sternennacht', 'Hygge', 'Goldrausch', 'Alpen', 'Polar', 'Frost', 'Atelier', 'Klassik', 'Schneeflocke'];
  const advHouseCfgs = [
    { lbl: '4 Groß-Fächer', count: 4, cellW: 52, depth: 68, min: 920, g: 590, dims: '124×68×148 mm' },
    { lbl: '4 Kompakt', count: 4, cellW: 42, depth: 56, min: 640, g: 410, dims: '102×56×122 mm' },
    { lbl: '12 Fächer', count: 12, cellW: 34, depth: 52, min: 1060, g: 670, dims: '158×52×164 mm' },
    { lbl: '24 Mini-Fächer', count: 24, cellW: 26, depth: 46, min: 1290, g: 810, dims: '178×46×174 mm' },
    { lbl: '24 Deluxe XL', count: 24, cellW: 30, depth: 54, min: 1580, g: 980, dims: '204×54×198 mm' },
  ];
  for (let i = 0; i < 65; i++) {
    const ed = advEditions[i % advEditions.length];
    const cfg = advHouseCfgs[Math.floor(i / 13) % advHouseCfgs.length];
    const pal = PALETTES[(i * 3) % PALETTES.length];
    const led = i % 4 !== 3;
    const openPct = [0, 12, 22, 32][i % 4];
    pushGen(
      {
        title: `Adventshaus ${ed} · ${cfg.lbl}`,
        subtitle: `${pal.name}${led ? ' · LED-Fenster' : ''}`,
        category: 'calendar',
        badge: cfg.count === 24 ? '24 Fächer' : `${cfg.count} Fächer`,
        thumbKey: 'preset:adventshaus',
        printMin: cfg.min + (i % 5) * 18,
        grams: cfg.g + (i % 5) * 12,
        difficulty: cfg.count === 24 ? 'Profi' : 'Mittel',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 12,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: cfg.dims,
        tags: `adventskalender haus weihnachten ${ed.toLowerCase()} ${pal.tag} schubladen led`,
      },
      {
        family: 'advent-haus',
        palette: pal.slots,
        scale: 1,
        p: { count: cfg.count, cellW: cfg.cellW, depth: cfg.depth, openPct, ledGlow: led },
        extraNeed: led ? 'Warmweißes LED-Teelicht Ø36 mm (nur LED!)' : 'Kleine Überraschungen für die Schubladen',
      },
    );
  }
  for (let i = 0; i < 55; i++) {
    const ed = advEditions[i % advEditions.length];
    const pal = PALETTES[(i * 5 + 2) % PALETTES.length];
    const is24 = i % 3 !== 0;
    const cnt = is24 ? 24 : 12;
    const cellW = is24 ? 25 + (i % 3) * 2 : 34 + (i % 2) * 4;
    const depth = 44 + (i % 4) * 5;
    pushGen(
      {
        title: `Adventsbaum ${ed} (${cnt}er)`,
        subtitle: `${pal.name} · Stern-Krone`,
        category: 'calendar',
        badge: `${cnt} Fächer`,
        thumbKey: 'preset:adventsbaum',
        printMin: (is24 ? 1050 : 620) + (i % 4) * 35,
        grams: (is24 ? 650 : 385) + (i % 4) * 24,
        difficulty: is24 ? 'Mittel' : 'Anfänger',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 12,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: is24 ? '196×50×214 mm' : '152×48×168 mm',
        tags: `adventskalender baum tanne stern weihnachten ${ed.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'advent-baum',
        palette: pal.slots,
        scale: 1,
        p: { count: cnt, cellW, depth, openPct: [8, 16, 26][i % 3] },
        extraNeed: 'Optional Zahlen-Stempel (Taste 7) 1–24 auf Fronten',
      },
    );
  }
  for (let i = 0; i < 50; i++) {
    const ed = advEditions[i % advEditions.length];
    const pal = PALETTES[(i * 2 + 4) % PALETTES.length];
    const cnt = i % 4 === 0 ? 12 : 24;
    const cellW = cnt === 24 ? 26 + (i % 3) * 2 : 36;
    const depth = 46 + (i % 3) * 6;
    pushGen(
      {
        title: `Advents-Kommode ${ed} ${cnt === 24 ? '4×6' : '3×4'}`,
        subtitle: `${pal.name} · Schubladen + Knäufe`,
        category: 'calendar',
        thumbKey: 'preset:adventskommode',
        printMin: (cnt === 24 ? 1160 : 680) + (i % 5) * 28,
        grams: (cnt === 24 ? 710 : 420) + (i % 5) * 20,
        difficulty: 'Mittel',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 14,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: cnt === 24 ? '198×52×154 mm' : '168×50×128 mm',
        tags: `adventskalender kommode schrank schublade ${ed.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'advent-kommode',
        palette: pal.slots,
        scale: 1,
        p: { count: cnt, cellW, depth, openPct: [10, 18, 28][i % 3] },
        extraNeed: 'Filz-Füßchen & optional Sekundenkleber für Knäufe',
      },
    );
  }
  const kranzStyles = ['Spiral-Ring', 'Plissee-Ring', 'Wellen-Kranz', 'Minimal-Ring', 'Bambus-Kranz'];
  for (let i = 0; i < 50; i++) {
    const st = kranzStyles[i % kranzStyles.length];
    const pal = PALETTES[(i * 4 + 1) % PALETTES.length];
    const dia = [170, 195, 215, 232, 244][i % 5];
    const rw = [32, 38, 44, 50][Math.floor(i / 5) % 4];
    const twist = i % 5 === 0 ? 85 : i % 5 === 2 ? 40 : 0;
    const flute = i % 5 === 1 ? 2.4 : i % 5 === 0 ? 1.6 : 0;
    const wave = i % 5 === 2 ? 2.6 : 0;
    const ripple = i % 5 === 4 ? 1.8 : 0;
    pushGen(
      {
        title: `Adventskranz ${st} Ø${dia}`,
        subtitle: `${pal.name} · 4× LED-Halter`,
        category: 'calendar',
        thumbKey: 'preset:adventskranz',
        printMin: Math.round(280 + (dia - 160) * 2.8),
        grams: Math.round(175 + (dia - 160) * 1.9),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${dia}×${dia}×56 mm`,
        tags: `adventskranz kranz weihnachten kerze led 4 ${st.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'advent-kranz',
        palette: pal.slots,
        scale: 1,
        p: { diameter: dia, ringWidth: rw, holders: 4 },
        mods: { twist, flute, wave, ripple, bevel: 0.3 },
        extraNeed: '4× LED-Teelichter Ø38 mm (keine echten Wachskerzen!)',
      },
    );
  }
  // count = 100 + 220 = 320

  // ── 3. VASEN & SKULPTUR-GEFÄSSE (EXACT 260 Vorlagen!) ──
  const vaseNames = ['Aurora', 'Solis', 'Vela', 'Luma', 'Nora', 'Sora', 'Aria', 'Tilia', 'Mila', 'Cala', 'Elba', 'Kora', 'Fiora'];
  const vaseSilhouettes: { id: string; lbl: string }[] = [
    { id: 'amphora', lbl: 'Amphora' },
    { id: 'tulip', lbl: 'Tulpe' },
    { id: 'hourglass', lbl: 'Sanduhr' },
    { id: 'column', lbl: 'Säule' },
    { id: 'chalice', lbl: 'Kelch' },
  ];
  const vaseRibs = [
    { lbl: 'Glatt', flutes: 0, twist: 0, ripple: 0, wave: 0 },
    { lbl: 'Plissee 18', flutes: 18, twist: 28, ripple: 0, wave: 0 },
    { lbl: 'Spiral 24', flutes: 24, twist: 72, ripple: 0, wave: 0 },
    { lbl: 'Bambus-Ring', flutes: 0, twist: 0, ripple: 2.0, wave: 0 },
    { lbl: 'Wellen-Relief', flutes: 12, twist: 18, ripple: 0, wave: 2.2 },
    { lbl: 'Fein-Rippe 30', flutes: 30, twist: 44, ripple: 0, wave: 0 },
    { lbl: 'Torsion 120°', flutes: 16, twist: 110, ripple: 0, wave: 0 },
    { lbl: 'Origami-Twist', flutes: 10, twist: 65, ripple: 0.8, wave: 0 },
  ];
  const vaseSizes = [
    { tag: 'Mini', h: 105, r: 34, min: 112, g: 64 },
    { tag: 'S', h: 135, r: 42, min: 174, g: 104 },
    { tag: 'M', h: 168, r: 49, min: 252, g: 152 },
    { tag: 'L', h: 202, r: 56, min: 345, g: 214 },
    { tag: 'XL', h: 236, r: 64, min: 458, g: 288 },
  ];
  for (let i = 0; i < 260; i++) {
    const nm = vaseNames[i % vaseNames.length];
    const sil = vaseSilhouettes[Math.floor(i / 13) % vaseSilhouettes.length];
    const rib = vaseRibs[Math.floor(i / 5) % vaseRibs.length];
    const sz = vaseSizes[Math.floor(i / 52) % vaseSizes.length];
    const pal = PALETTES[(i * 7 + 1) % PALETTES.length];
    const dual = i % 9 === 0;
    const dia = sz.r * 2;
    pushGen(
      {
        title: `Vase ${nm} ${sil.lbl} ${sz.tag}`,
        subtitle: `${rib.lbl} · ${pal.name}`,
        category: 'home',
        badge: sz.tag === 'Mini' ? `${sz.min} min` : dual ? 'DUO' : undefined,
        thumbKey: dual ? 'preset:vase-duo' : 'preset:vase',
        printMin: sz.min + (rib.flutes > 0 ? 18 : 0) + (dual ? 95 : 0),
        grams: sz.g + (rib.flutes > 0 ? 10 : 0) + (dual ? 62 : 0),
        difficulty: sz.tag === 'XL' ? 'Mittel' : 'Anfänger',
        supports: 'Keine',
        layerMm: rib.flutes >= 24 ? 0.12 : 0.16,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 3,
        adhesion: sz.h >= 200 ? 'brim' : 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${dia}×${dia}×${sz.h} mm`,
        tags: `vase blumen deko ${nm.toLowerCase()} ${sil.lbl.toLowerCase()} ${rib.lbl.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'vase',
        palette: pal.slots,
        scale: 1,
        p: { h: sz.h, radius: sz.r, flutes: rib.flutes, twist: rib.twist, silhouette: sil.id, withRing: i % 4 === 0, duo: dual },
        mods: { ripple: rib.ripple, wave: rib.wave, bevel: 0.35 },
        extraNeed: 'Für frische Schnittblumen Glas-Einsatz nutzen oder innen versiegeln',
      },
    );
  }
  // count = 320 + 260 = 580

  // ── 4. LED-LAMPEN, LICHTHÄUSER & LITHOPHANE (EXACT 200 Vorlagen!) ──
  const lampNames = ['Helios', 'Lumina', 'Faro', 'Opal', 'Sienna', 'Aurelia', 'Vesper', 'Klara'];
  for (let i = 0; i < 70; i++) {
    const nm = lampNames[i % lampNames.length];
    const pal = PALETTES[(i * 3 + 7) % PALETTES.length];
    const h = 110 + (i % 5) * 24;
    const r = 42 + (Math.floor(i / 5) % 4) * 8;
    const flutes = [20, 28, 36, 42][i % 4];
    const twist = [0, 18, 38, -24][Math.floor(i / 4) % 4];
    pushGen(
      {
        title: `LED-Lampe ${nm} Ø${r * 2}`,
        subtitle: `${flutes} Plissee-Rippen · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:lamp',
        printMin: Math.round(165 + h * 1.15),
        grams: Math.round(95 + h * 0.72),
        difficulty: 'Mittel',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${r * 2 + 8}×${r * 2 + 8}×${h + 18} mm`,
        tags: `lampe leuchte led plissee licht deko ${nm.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'lamp',
        palette: pal.slots,
        scale: 1,
        p: { h, radius: r, flutes, twist },
        extraNeed: 'Warmweißer LED-Puck Ø60 mm oder E14-LED max. 4 W (kühl!)',
      },
    );
  }
  const houseNames = ['Alpenhütte', 'Stadt-Villa', 'Fjord-Haus', 'Kirchturm', 'Fachwerk', 'Scheune', 'Leuchthaus', 'Giebel-Loft'];
  for (let i = 0; i < 65; i++) {
    const nm = houseNames[i % houseNames.length];
    const pal = PALETTES[(i * 5) % PALETTES.length];
    const w = 54 + (i % 4) * 14;
    const d = 48 + (Math.floor(i / 4) % 3) * 10;
    const h = 62 + (Math.floor(i / 3) % 5) * 16;
    pushGen(
      {
        title: `LED-Lichthaus ${nm} ${w} mm`,
        subtitle: `${pal.name} · Warmes Fensterlicht`,
        category: 'home',
        thumbKey: 'preset:lighthaus',
        printMin: Math.round(115 + (w * h) * 0.022),
        grams: Math.round(62 + (w * h) * 0.014),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w + 10}×${d + 8}×${h + 38} mm`,
        tags: `lichthaus haus led teelicht winter dorf deko ${nm.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'lighthaus',
        palette: pal.slots,
        scale: 1,
        p: { w, d, h, roofH: Math.round(30 + (i % 3) * 10) },
        extraNeed: 'LED-Teelicht Ø36 mm (nur kalt/warm LED — niemals echte Kerze!)',
      },
    );
  }
  const lithoSamples: { id: 'mountains' | 'snowflake' | 'botanical' | 'moon'; lbl: string }[] = [
    { id: 'mountains', lbl: 'Winter-Alpen' },
    { id: 'snowflake', lbl: 'Schneekristall' },
    { id: 'botanical', lbl: 'Eukalyptus' },
    { id: 'moon', lbl: 'Vollmond' },
  ];
  const lithoCurves = [
    { lbl: 'Flach-Rahmen', deg: 0 },
    { lbl: 'Sanfter Bogen 48°', deg: 48 },
    { lbl: 'Panorama-Bogen 76°', deg: 76 },
    { lbl: 'Halbrund-Schirm 118°', deg: 118 },
    { lbl: 'Laternen-Bogen 148°', deg: 148 },
  ];
  for (let i = 0; i < 65; i++) {
    const sm = lithoSamples[i % lithoSamples.length];
    const cv = lithoCurves[Math.floor(i / 4) % lithoCurves.length];
    const w = [86, 108, 124, 148, 172][Math.floor(i / 13) % 5];
    const h = Math.round(w * (i % 3 === 0 ? 0.75 : i % 3 === 1 ? 0.88 : 1.0));
    const pal = PALETTES[(i * 2) % 4 === 0 ? 0 : (i * 2) % PALETTES.length];
    const forcedPal = ['pearl', pal.slots[0] === 'pearl' ? 'wood' : pal.slots[0], 'gold', 'berry'];
    pushGen(
      {
        title: `Lithophan ${sm.lbl} ${w}×${h}`,
        subtitle: `${cv.lbl} · 0,12 mm Durchlicht`,
        category: 'home',
        badge: 'FOTO',
        thumbKey: 'preset:lithophane-arc',
        printMin: Math.round(78 + (w * h) * 0.0085),
        grams: Math.round(38 + (w * h) * 0.0045),
        difficulty: 'Mittel',
        supports: 'Keine',
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 100,
        walls: 4,
        adhesion: 'brim',
        materialType: 'PLA',
        amsPalette: forcedPal,
        dimsText: `${w}×${cv.deg > 0 ? Math.round(w * 0.34) : 42}×${h + 9} mm`,
        tags: `lithophan foto bild relief led lampe ${sm.lbl.toLowerCase()} ${cv.lbl.toLowerCase()}`,
      },
      {
        family: 'litho',
        palette: forcedPal,
        scale: 1,
        p: { w, h, curve: cv.deg, sample: sm.id },
        extraNeed: 'Weißes Pearl-PLA (100 % Infill!) + warmweißes LED-Teelicht Ø36 mm',
      },
    );
  }
  // count = 580 + 200 = 780

  // ── 5. DOSEN, BOXEN & SCHATULLEN (EXACT 220 Vorlagen!) ──
  const boxUses = ['Tee-Dose', 'Schmuck-Dose', 'Kaffee-Dose', 'Gewürz-Dose', 'Creme-Tiegel', 'Reise-Dose', 'Bonbon-Dose', 'Münz-Dose'];
  for (let i = 0; i < 65; i++) {
    const use = boxUses[i % boxUses.length];
    const pal = PALETTES[(i * 3 + 6) % PALETTES.length];
    const d = [46, 58, 72, 84, 98, 112][Math.floor(i / 8) % 6];
    const h = [42, 58, 76, 94, 118][i % 5];
    const flute = i % 3 === 0 ? 1.8 : 0;
    pushGen(
      {
        title: `${use} Ø${d} × ${h} mm`,
        subtitle: `3D-Gewinde + Rändel · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:threadjar',
        printMin: Math.round(68 + d * h * 0.022),
        grams: Math.round(32 + d * h * 0.013),
        difficulty: 'Mittel',
        supports: 'Keine',
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 20,
        walls: 3,
        adhesion: 'skirt',
        materialType: i % 5 === 0 ? 'PETG' : 'PLA',
        amsPalette: pal.slots,
        dimsText: `${d * 2 + 12}×${d}×${h} mm`,
        tags: `schraubdose dose gewinde deckel rändel aufbewahrung ${use.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'threadjar',
        palette: pal.slots,
        scale: 1,
        p: { diameter: d, h, wall: 3.0 },
        mods: { flute },
        extraNeed: 'Optional Silikon-Dichtring für trockene Lagerung',
      },
    );
  }
  const chestLabels = ['Schmuck', 'Uhren', 'Karten', 'Ringe', 'Sammler', 'Atelier', 'Reise', 'Erinnerung'];
  for (let i = 0; i < 55; i++) {
    const lbl = chestLabels[i % chestLabels.length];
    const pal = PALETTES[(i * 4 + 2) % PALETTES.length];
    const w = [78, 96, 112, 134, 156][i % 5];
    const d = [58, 72, 84, 98][Math.floor(i / 5) % 4];
    const h = [28, 36, 48][Math.floor(i / 18) % 3];
    const dividers = i % 3;
    pushGen(
      {
        title: `Schatulle ${lbl} ${w}×${d}`,
        subtitle: `Scharnier + ${dividers ? `${dividers + 1} Fächer` : 'offen'} · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:hingebox',
        printMin: Math.round(92 + w * d * h * 0.00038),
        grams: Math.round(52 + w * d * h * 0.00024),
        difficulty: 'Mittel',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 18,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w}×${d}×${h + 12} mm`,
        tags: `schatulle scharnier box klappbox aufbewahrung ${lbl.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'hingebox',
        palette: pal.slots,
        scale: 1,
        p: { w, d, h, dividers },
        extraNeed: '1,75 mm Filamentstück als stabiler Scharnierstift (optional Filz innen)',
      },
    );
  }
  for (let i = 0; i < 50; i++) {
    const pal = PALETTES[(i * 5 + 3) % PALETTES.length];
    const w = [56, 72, 88, 106, 126][i % 5];
    const d = i % 3 === 0 ? w : Math.round(w * 0.78);
    const h = [36, 48, 64, 82][Math.floor(i / 5) % 4];
    const occ = ['Geburtstag', 'Hochzeit', 'Weihnachten', 'Valentinstag', 'Jubiläum'][Math.floor(i / 10) % 5];
    pushGen(
      {
        title: `Geschenkbox ${occ} ${w}×${d}`,
        subtitle: `Deckel + Schleife · ${pal.name}`,
        category: 'gift',
        thumbKey: 'preset:giftbox',
        printMin: Math.round(78 + (w * d * h) * 0.00028),
        grams: Math.round(44 + (w * d * h) * 0.00018),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w * 2 + 16}×${d}×${h} mm`,
        tags: `geschenkbox box deckel schleife verpackung ${occ.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'giftbox',
        palette: pal.slots,
        scale: 1,
        p: { w, d, h, ribbon: i % 4 !== 3 },
        extraNeed: 'Seidenpapier oder Holzwolle als Einlage',
      },
    );
  }
  for (let i = 0; i < 50; i++) {
    const pal = PALETTES[(i * 2 + 4) % PALETTES.length];
    const dia = [88, 108, 126, 148, 168][i % 5];
    const coneH = [0, 38, 52, 68][Math.floor(i / 5) % 4];
    const lbl = coneH === 0 ? 'Ablage-Schale' : 'Ring-Schale';
    pushGen(
      {
        title: `Schmuck ${lbl} Ø${dia}`,
        subtitle: `${coneH ? `Kegel ${coneH} mm` : 'Ohne Kegel'} · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:jewelry',
        printMin: Math.round(48 + dia * 0.62),
        grams: Math.round(28 + dia * 0.36),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 18,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${dia}×${dia}×${Math.max(20, coneH + 10)} mm`,
        tags: `schmuck schale ring ablage marmor deko ${lbl.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'jewelry',
        palette: pal.slots,
        scale: 1,
        p: { diameter: dia, coneH },
        mods: { flute: i % 3 === 0 ? 1.8 : 0, wave: i % 5 === 0 ? 1.5 : 0 },
        extraNeed: 'Filz-Pads Ø8 mm zum Schutz von Holzmöbeln',
      },
    );
  }
  // count = 780 + 220 = 1000

  // ── 6. PFLANZTÖPFE, UNTERSETZER, DISPLAYS & DEKO (EXACT 200 Vorlagen!) ──
  const potStyles = ['Nordic Rille', 'Glatt Minimal', 'Spiral-Topf', 'Bambus-Topf', 'Wellen-Topf'];
  for (let i = 0; i < 55; i++) {
    const st = potStyles[i % potStyles.length];
    const pal = PALETTES[(i * 3 + 2) % PALETTES.length];
    const d = [68, 86, 108, 128, 152][Math.floor(i / 5) % 5];
    const h = Math.round(d * [0.85, 0.96, 1.12][i % 3]);
    pushGen(
      {
        title: `Pflanztopf ${st} Ø${d}`,
        subtitle: `Inkl. Untersetzer · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:planter',
        printMin: Math.round(84 + d * h * 0.016),
        grams: Math.round(48 + d * h * 0.010),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 20,
        walls: 3,
        adhesion: 'skirt',
        materialType: i % 2 === 0 ? 'PETG' : 'PLA',
        amsPalette: pal.slots,
        dimsText: `${d + 10}×${d + 10}×${h + 14} mm`,
        tags: `pflanztopf blumentopf topf sukkulente kaktus ${st.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'planter',
        palette: pal.slots,
        scale: 1,
        p: { diameter: d, h, flutes: i % 5 === 0 ? 22 : i % 5 === 2 ? 18 : 0 },
        mods: { twist: i % 5 === 2 ? 42 : 0, ripple: i % 5 === 3 ? 2.0 : 0, wave: i % 5 === 4 ? 2.1 : 0 },
        extraNeed: 'Blähton als Drainage; für draußen PETG oder ASA wählen',
      },
    );
  }
  const coasterMono = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V', 'W', '3D'];
  for (let i = 0; i < 45; i++) {
    const ch = coasterMono[i % coasterMono.length];
    const pal = PALETTES[(i * 4 + 4) % PALETTES.length];
    const shape = i % 2 === 0 ? 'hex' : 'round';
    const dia = [88, 96, 104, 114][Math.floor(i / 12) % 4];
    const pair = i % 3 === 0;
    pushGen(
      {
        title: `Untersetzer ${shape === 'hex' ? 'Hex' : 'Rund'} „${ch}“`,
        subtitle: `${pair ? '2er-Set' : 'Einzeln'} · Ø${dia} · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:coaster',
        printMin: (pair ? 78 : 40) + (dia - 88),
        grams: (pair ? 48 : 24) + Math.round((dia - 88) * 0.5),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 20,
        walls: 3,
        adhesion: 'skirt',
        materialType: i % 3 === 1 ? 'PETG' : 'PLA',
        amsPalette: pal.slots,
        dimsText: `${pair ? dia * 2 + 12 : dia}×${dia}×7 mm`,
        tags: `untersetzer coaster glas tasse monogramm ${ch.toLowerCase()} ${shape} ${pal.tag}`,
      },
      {
        family: 'coaster',
        palette: pal.slots,
        scale: 1,
        p: { diameter: dia, shape, mono: ch, pair },
        extraNeed: 'Für heiße Kaffeetassen (>60 °C) PETG nutzen + Kork-Pad unten',
      },
    );
  }
  for (let i = 0; i < 35; i++) {
    const pal = PALETTES[(i * 3 + 5) % PALETTES.length];
    const w = [120, 150, 180, 210, 236][i % 5];
    const d = [96, 118, 138][Math.floor(i / 5) % 3];
    const h = [64, 86, 110][Math.floor(i / 12) % 3];
    const uses = ['Parfüm', 'Figuren', 'Marktstand', 'Schmuck', 'Nagellack', 'Gewürze', 'Minis'];
    const u = uses[i % uses.length];
    pushGen(
      {
        title: `Stufen-Display ${u} ${w} mm`,
        subtitle: `3-Ebenen Etagere · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:displaystand',
        printMin: Math.round(140 + w * 0.9),
        grams: Math.round(92 + w * 0.62),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w}×${d}×${h} mm`,
        tags: `display etagere stufen treppe regal ständer ${u.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'display',
        palette: pal.slots,
        scale: 1,
        p: { w, d, h },
        extraNeed: 'Kleine Silikon-Antirutschfüße',
      },
    );
  }
  for (let i = 0; i < 35; i++) {
    const pal = PALETTES[(i * 2) % PALETTES.length];
    const fmts = [
      { lbl: 'Mini 7×10', w: 92, d: 122 },
      { lbl: 'Postkarte 10×15', w: 124, d: 172 },
      { lbl: 'Quadrat 12×12', w: 142, d: 142 },
      { lbl: 'Panorama 18×10', w: 198, d: 118 },
      { lbl: 'Polaroid 9×11', w: 108, d: 128 },
    ];
    const fm = fmts[i % fmts.length];
    const border = [9, 12, 16, 20][Math.floor(i / 5) % 4];
    pushGen(
      {
        title: `Bilderrahmen ${fm.lbl} (${border} mm)`,
        subtitle: `${i % 2 === 0 ? 'Mit Standfuß' : 'Wand-Öse'} · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:namesign',
        printMin: Math.round(62 + (fm.w + fm.d) * 0.35),
        grams: Math.round(34 + (fm.w + fm.d) * 0.22),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 18,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${fm.w}×${fm.d}×14 mm`,
        tags: `bilderrahmen rahmen foto wand deko ${fm.lbl.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'frame',
        palette: pal.slots,
        scale: 1,
        p: { w: fm.w, d: fm.d, h: 12 + (i % 3) * 2, border, wallHook: i % 2 === 1 },
        extraNeed: 'Passendes Foto + dünner Karton als Rückwand',
      },
    );
  }
  const sculpKinds = [
    { id: 'torusknot', lbl: 'Endlos-Knoten', sup: 'Baumstützen' as PresetSupportLabel },
    { id: 'diamond', lbl: 'Facetten-Kristall', sup: 'Keine' as PresetSupportLabel },
    { id: 'torus', lbl: 'Skulptur-Ring', sup: 'Keine' as PresetSupportLabel },
    { id: 'capsule', lbl: 'Monolith-Stele', sup: 'Keine' as PresetSupportLabel },
    { id: 'dome', lbl: 'Zen-Kuppel', sup: 'Keine' as PresetSupportLabel },
  ];
  for (let i = 0; i < 30; i++) {
    const sk = sculpKinds[i % sculpKinds.length];
    const pal = PALETTES[(i * 5 + 6) % PALETTES.length];
    const sc = [0.85, 1.0, 1.25, 1.5][Math.floor(i / 5) % 4];
    pushGen(
      {
        title: `Kunstobjekt ${sk.lbl} Nr.${i + 1}`,
        subtitle: `Auf Sockel · ${pal.name}`,
        category: 'home',
        thumbKey: 'preset:vase-duo',
        printMin: Math.round(98 * sc * sc),
        grams: Math.round(54 * sc * sc),
        difficulty: sk.sup === 'Keine' ? 'Anfänger' : 'Mittel',
        supports: sk.sup,
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 3,
        adhesion: 'brim',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${Math.round(78 * sc)}×${Math.round(78 * sc)}×${Math.round(92 * sc)} mm`,
        tags: `skulptur kunst deko modern sockel ${sk.lbl.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'sculpture',
        palette: pal.slots,
        scale: sc,
        p: { shape: sk.id, twist: (i % 4) * 35, flute: i % 2 === 0 ? 1.6 : 0 },
        extraNeed: 'Optional mit Matt- oder Glanz-Klarlack veredeln',
      },
    );
  }
  // count = 1000 + 200 = 1200

  // ── 7. TECHNIK, WERKSTATT & GRIDFINITY (EXACT 320 Vorlagen!) ──
  const gfLabels = ['Schrauben', 'Bits', 'SD-Karten', 'Batterien', 'Düsen', 'Stifte', 'Kabel', 'Werkzeug', 'SMD', 'Magnete'];
  for (let i = 0; i < 72; i++) {
    const gx = (i % 4) + 1;
    const gy = (Math.floor(i / 4) % 3) + 1;
    const gh = [21, 28, 35, 42, 56, 70][Math.floor(i / 12) % 6];
    const divX = gx >= 2 && i % 2 === 0 ? gx : 1;
    const lbl = gfLabels[i % gfLabels.length];
    const pal = PALETTES[(i * 3 + 10) % PALETTES.length];
    const w = gx * 42;
    const d = gy * 42;
    pushGen(
      {
        title: `Gridfinity ${gx}×${gy} · ${gh} mm (${lbl})`,
        subtitle: `42 mm System${divX > 1 ? ` · ${divX} Fächer` : ''} · ${pal.name}`,
        category: 'tech',
        badge: `${gx}×${gy}`,
        thumbKey: 'preset:gridfinity',
        printMin: Math.round(32 + gx * gy * gh * 0.42),
        grams: Math.round(18 + gx * gy * gh * 0.27),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 2,
        adhesion: 'skirt',
        materialType: i % 4 === 0 ? 'PETG' : 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w}×${d}×${gh} mm`,
        tags: `gridfinity 42mm box organizer werkstatt schublade ${lbl.toLowerCase()} ${gx}x${gy} ${pal.tag}`,
      },
      {
        family: 'gridfinity',
        palette: pal.slots,
        scale: 1,
        p: { gx, gy, h: gh, divX },
        extraNeed: `Optional ${gx * gy * 4}× Neodym-Magnete Ø6×2 mm im Boden`,
      },
    );
  }
  for (let i = 0; i < 42; i++) {
    const pal = PALETTES[(i * 2 + 10) % PALETTES.length];
    const w = [66, 78, 92, 118, 146][i % 5];
    const h = [84, 102, 122, 142][Math.floor(i / 5) % 4];
    const ang = [16, 22, 28, 34][Math.floor(i / 10) % 4];
    const dev = w >= 118 ? 'Tablet' : 'Smartphone';
    pushGen(
      {
        title: `${dev}-Ständer ${ang}° (${w} mm)`,
        subtitle: `Kabel-Schlitz · ${pal.name}`,
        category: 'tech',
        thumbKey: 'preset:phonestand',
        printMin: Math.round(58 + w * h * 0.008),
        grams: Math.round(32 + w * h * 0.005),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 20,
        walls: 3,
        adhesion: 'skirt',
        materialType: i % 2 === 0 ? 'PETG' : 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w}×98×${h} mm`,
        tags: `handy smartphone tablet ständer halter schreibtisch ${dev.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'phonestand',
        palette: pal.slots,
        scale: 1,
        p: { w, h, angle: ang },
        extraNeed: 'Optional dünner Anti-Rutsch-Gummi auf der Auflage',
      },
    );
  }
  for (let i = 0; i < 42; i++) {
    const pal = PALETTES[(i * 4 + 13) % PALETTES.length];
    const slots = [2, 3, 4, 5, 6, 7, 8][i % 7];
    const cd = [4.2, 5.2, 6.2, 7.4, 8.8, 10.2][Math.floor(i / 7) % 6];
    const cableLbl = cd <= 5.2 ? 'USB-C / Fein' : cd <= 7.4 ? 'Standard-Kabel' : 'HDMI / Strom';
    pushGen(
      {
        title: `Kabel-Clip ${slots}-fach Ø${cd.toFixed(1)} mm`,
        subtitle: `${cableLbl} · ${pal.name}`,
        category: 'tech',
        badge: `${16 + slots * 5} min`,
        thumbKey: 'preset:cableclip',
        printMin: 16 + slots * 5,
        grams: 8 + slots * 3,
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.20,
        nozzleMm: 0.4,
        infillPct: 25,
        walls: 3,
        adhesion: 'skirt',
        materialType: i % 3 === 0 ? 'TPU' : 'PETG',
        amsPalette: pal.slots,
        dimsText: `${slots * 16 + 10}×26×18 mm`,
        tags: `kabel clip organizer schreibtisch halter usb hdmi ${cableLbl.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'cableclip',
        palette: pal.slots,
        scale: 1,
        p: { slots, cableD: cd },
        extraNeed: 'Doppelseitiges Montage-Klebeband für Tischkante',
      },
    );
  }
  for (let i = 0; i < 50; i++) {
    const pal = PALETTES[(i * 3 + 8) % PALETTES.length];
    const teeth = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36][i % 10];
    const mod = [2.2, 2.8, 3.4, 4.0, 4.6][Math.floor(i / 10) % 5];
    const h = [8, 12, 16, 20][i % 4];
    const bore = [6, 8, 10, 12, 16][Math.floor(i / 4) % 5];
    const dia = Math.round((teeth + 2) * mod);
    pushGen(
      {
        title: `Zahnrad ${teeth}Z · Modul ${mod.toFixed(1)}`,
        subtitle: `Ø${dia} · Bohrung ${bore} mm · ${pal.name}`,
        category: 'tech',
        thumbKey: 'preset:gearset',
        printMin: Math.round(24 + dia * h * 0.045),
        grams: Math.round(12 + dia * h * 0.028),
        difficulty: 'Mittel',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 30,
        walls: 4,
        adhesion: 'skirt',
        materialType: i % 3 === 0 ? 'PACF' : 'PETG',
        amsPalette: pal.slots,
        dimsText: `${dia}×${dia}×${h} mm`,
        tags: `zahnrad getriebe ritzel mechanik ersatzteil ${teeth}z ${pal.tag}`,
      },
      {
        family: 'gear',
        palette: pal.slots,
        scale: 1,
        p: { teeth, module: mod, h, bore, pair: i % 3 === 0 },
        extraNeed: `Passende Achse Ø${bore} mm & optional PTFE-Trockenspray`,
      },
    );
  }
  for (let i = 0; i < 24; i++) {
    const pal = PALETTES[(i * 2 + 10) % PALETTES.length];
    const sunZ = [10, 12, 14, 16][i % 4];
    const planetZ = [8, 10, 12][Math.floor(i / 4) % 3];
    const mod = [2.4, 3.0][Math.floor(i / 12) % 2];
    const h = [12, 16, 20][i % 3];
    const ringD = Math.round((sunZ + 2 * planetZ + 8) * mod);
    pushGen(
      {
        title: `Planetengetriebe ${sunZ}/${planetZ}Z Ø${ringD}`,
        subtitle: `3 Planeten + Hohlrad · ${pal.name}`,
        category: 'tech',
        badge: 'CAD',
        thumbKey: 'preset:planetary',
        printMin: Math.round(88 + ringD * 0.65),
        grams: Math.round(48 + ringD * 0.42),
        difficulty: 'Profi',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 25,
        walls: 3,
        adhesion: 'skirt',
        materialType: i % 2 === 0 ? 'PETG' : 'PLA',
        amsPalette: pal.slots,
        dimsText: `${ringD}×${ringD}×${h} mm`,
        tags: `planetengetriebe getriebe zahnrad fidget mechanik ${pal.tag}`,
      },
      {
        family: 'planetary',
        palette: pal.slots,
        scale: 1,
        p: { sunZ, planetZ, mod, h },
        extraNeed: 'Vorab Toleranz-Lehre (A0004) testen für ruhigen Lauf',
      },
    );
  }
  const hwTypes: { id: 'lbracket' | 'tslot' | 'elbow' | 'bolt' | 'spring'; lbl: string }[] = [
    { id: 'lbracket', lbl: 'L-Winkel Schwerlast' },
    { id: 'tslot', lbl: 'T-Nut Alu-Profil' },
    { id: 'elbow', lbl: '90°-Rohrbogen' },
    { id: 'bolt', lbl: 'Bolzen + Mutter Set' },
    { id: 'spring', lbl: '3D-Spiralfeder' },
  ];
  for (let i = 0; i < 50; i++) {
    const hw = hwTypes[i % hwTypes.length];
    const pal = PALETTES[(i * 5 + 10) % PALETTES.length];
    const sz = [0.75, 0.9, 1.0, 1.2, 1.4][Math.floor(i / 5) % 5];
    const mat: PresetDef['materialType'] = hw.id === 'spring' ? 'PETG' : i % 4 === 0 ? 'PACF' : i % 2 === 0 ? 'PETG' : 'ASA';
    pushGen(
      {
        title: `${hw.lbl} ${Math.round(sz * 100)}%`,
        subtitle: `${mat} · Werkstatt-Norm · ${pal.name}`,
        category: 'tech',
        thumbKey: 'preset:gearset',
        printMin: Math.round(32 * sz * sz + 12),
        grams: Math.round(16 * sz * sz + 6),
        difficulty: hw.id === 'spring' || mat === 'PACF' ? 'Mittel' : 'Anfänger',
        supports: hw.id === 'elbow' ? 'Baumstützen' : 'Keine',
        layerMm: hw.id === 'bolt' ? 0.12 : 0.20,
        nozzleMm: 0.4,
        infillPct: hw.id === 'lbracket' ? 40 : 25,
        walls: 4,
        adhesion: mat === 'ASA' ? 'brim' : 'skirt',
        materialType: mat,
        amsPalette: pal.slots,
        dimsText: `${Math.round(64 * sz)}×${Math.round(38 * sz)}×${Math.round(64 * sz)} mm`,
        tags: `technik werkstatt ersatzteil halter ${hw.lbl.toLowerCase()} ${mat.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'hardware',
        palette: pal.slots,
        scale: sz,
        p: { hwType: hw.id },
        extraNeed: hw.id === 'lbracket' ? 'M4/M5-Schrauben & Unterlegscheiben' : 'Optional Entgrater für Kanten',
      },
    );
  }
  const knobStyles = ['Rund-Knauf', 'Plissee-Knauf', 'Hex-Knauf', 'Kristall-Knauf'];
  for (let i = 0; i < 40; i++) {
    const ks = knobStyles[i % knobStyles.length];
    const pal = PALETTES[(i * 3 + 1) % PALETTES.length];
    const dia = [18, 24, 30, 36, 42][Math.floor(i / 4) % 5];
    const set4 = i % 2 === 0;
    pushGen(
      {
        title: `Möbel-${ks} Ø${dia}${set4 ? ' (4er-Set)' : ''}`,
        subtitle: `Kommode & Schrank · ${pal.name}`,
        category: 'tech',
        badge: set4 ? '4er' : `${18 + Math.round(dia * 0.4)} min`,
        thumbKey: 'preset:stamp',
        printMin: (set4 ? 4 : 1) * (14 + Math.round(dia * 0.4)),
        grams: (set4 ? 4 : 1) * (6 + Math.round(dia * 0.22)),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 30,
        walls: 4,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${set4 ? dia * 2 + 16 : dia}×${set4 ? dia * 2 + 16 : dia}×${Math.round(dia * 0.85)} mm`,
        tags: `knauf möbel griff schublade schrank kommode ${ks.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'knob',
        palette: pal.slots,
        scale: 1,
        p: { diameter: dia, set4, styleIdx: i % 4 },
        extraNeed: `${set4 ? '4×' : '1×'} M4-Schmelzgewinde-Einsatz + M4-Möbelschraube`,
      },
    );
  }
  // count = 1200 + 320 = 1520

  // ── 8. GESCHENKE, PERSONALISIERT & KÜCHE (EXACT 320 Vorlagen!) ──
  const sampleWords = ['HOME', 'LOVE', 'GLÜCK', 'FAMILIE', 'JENNY', 'ATELIER', 'MAMA', 'PAPA', 'OMA', 'OPA', 'SONNE', 'STERN', 'HERZ', 'WINTER', 'SOMMER', 'KAFFEE', 'TEE', 'KÜCHE', 'STUDIO', 'BÜRO', 'GARTEN', 'TRAUM', 'FREUDE', 'DANKE', 'HALLO', 'WILLKOMMEN', 'BESTE', 'TEAM'];
  for (let i = 0; i < 64; i++) {
    const motif = BUILTIN_SVGS[i % BUILTIN_SVGS.length];
    const word = sampleWords[i % sampleWords.length];
    const pal = PALETTES[(i * 3) % PALETTES.length];
    const w = [66, 76, 86, 96][Math.floor(i / 16) % 4];
    pushGen(
      {
        title: `Anhänger „${word}“ + ${motif.name}`,
        subtitle: `Wunschtext änderbar · ${pal.name}`,
        category: 'gift',
        badge: `${18 + (i % 10)} min`,
        thumbKey: 'preset:keychain',
        printMin: 18 + (i % 10),
        grams: 8 + (i % 6),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 30,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w}×32×7 mm`,
        tags: `schlüsselanhänger anhänger geschenk name gravur ${word.toLowerCase()} ${motif.name.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'keychain',
        palette: pal.slots,
        scale: 1,
        p: { word, svgId: motif.id, w },
        extraNeed: 'Schlüsselring Ø25 mm + kleine Zange',
      },
    );
  }
  for (let i = 0; i < 56; i++) {
    const word = sampleWords[i % sampleWords.length];
    const pal = PALETTES[(i * 4 + 1) % PALETTES.length];
    const standing = i % 2 === 0;
    const w = [128, 152, 176, 198][Math.floor(i / 14) % 4];
    pushGen(
      {
        title: `${standing ? 'Aufsteller' : 'Türschild'} „${word}“`,
        subtitle: `3D-Schrift editierbar · ${pal.name}`,
        category: 'gift',
        thumbKey: 'preset:namesign',
        printMin: 58 + Math.round((w - 110) * 0.65),
        grams: 34 + Math.round((w - 110) * 0.4),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 18,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w}×${standing ? 34 : 58}×${standing ? 42 : 12} mm`,
        tags: `namensschild türschild aufsteller text geschenk ${word.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'namesign',
        palette: pal.slots,
        scale: 1,
        p: { word, standing, w },
        extraNeed: standing ? 'Direkt hinstellbar' : 'Doppelseitige Powerstrips für Tür/Wand',
      },
    );
  }
  const topperWords = ['HAPPY', 'FEIERN', 'LOVE', 'MR & MRS', 'HURRA', 'PROST', 'DANKE', 'HOCHZEIT', 'JUBEL', 'SWEET', 'PARTY', 'XMAS'];
  for (let i = 0; i < 40; i++) {
    const word = topperWords[i % topperWords.length];
    const pal = PALETTES[(i * 5 + 1) % PALETTES.length];
    const w = [96, 114, 134, 152][Math.floor(i / 10) % 4];
    pushGen(
      {
        title: `Torten-Topper „${word}“ ${w} mm`,
        subtitle: `Doppel-Stecker · ${pal.name}`,
        category: 'gift',
        badge: `${24 + (i % 12)} min`,
        thumbKey: 'preset:topper',
        printMin: 24 + (i % 12),
        grams: 12 + (i % 8),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 25,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${w}×8×92 mm`,
        tags: `torten topper kuchen geburtstag hochzeit deko ${word.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'topper',
        palette: pal.slots,
        scale: 1,
        p: { word, w },
        extraNeed: 'Steck-Stäbe vor Tortenkontakt mit Frischhaltefolie umwickeln',
      },
    );
  }
  for (let i = 0; i < 48; i++) {
    const ch = coasterMono[i % coasterMono.length];
    const motif = BUILTIN_SVGS[i % BUILTIN_SVGS.length];
    const useMotif = i % 2 === 1;
    const pal = PALETTES[(i * 2 + 1) % PALETTES.length];
    const dia = [48, 64, 82, 98][Math.floor(i / 12) % 4];
    pushGen(
      {
        title: `Gold-Siegel ${useMotif ? motif.name : `„${ch}“` } Ø${dia}`,
        subtitle: `Plissee-Rand 0,08 mm · ${pal.name}`,
        category: 'gift',
        badge: '0,08 mm',
        thumbKey: 'preset:gold-monogram',
        printMin: 22 + Math.round(dia * 0.42),
        grams: 10 + Math.round(dia * 0.2),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.08,
        nozzleMm: 0.4,
        infillPct: 20,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${dia}×${dia + 14}×10 mm`,
        tags: `gold siegel medaillon anhänger baumschmuck monogramm ${ch.toLowerCase()} ${motif.name.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'medallion',
        palette: pal.slots,
        scale: 1,
        p: { dia, useMotif, ch, svgId: motif.id },
        extraNeed: 'Satinband oder goldene Kordel zum Aufhängen',
      },
    );
  }
  const cutterSizes = [45, 58, 70, 82, 95, 108, 122];
  for (let i = 0; i < 56; i++) {
    const motif = BUILTIN_SVGS[i % BUILTIN_SVGS.length];
    const sz = cutterSizes[Math.floor(i / 8) % cutterSizes.length];
    const h = i % 3 === 0 ? 18 : 14;
    const pal = PALETTES[(i * 3) % PALETTES.length];
    pushGen(
      {
        title: `Ausstecher ${motif.name} Ø${sz} mm`,
        subtitle: `Keks & Ton · Griffkante · ${pal.name}`,
        category: 'gift',
        badge: `${18 + Math.round(sz * 0.22)} min`,
        thumbKey: 'preset:cutter',
        printMin: 18 + Math.round(sz * 0.22),
        grams: 8 + Math.round(sz * 0.12),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 25,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${sz}×${sz}×${h} mm`,
        tags: `keksausstecher ausstecher backen plätzchen küche ton ${motif.name.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'cutter',
        palette: pal.slots,
        scale: 1,
        p: { svgId: motif.id, sizeMm: sz, height: h },
        extraNeed: 'Dünne Frischhaltefolie über Teig legen · nur kalt per Hand spülen!',
      },
    );
  }
  for (let i = 0; i < 56; i++) {
    const motif = BUILTIN_SVGS[i % BUILTIN_SVGS.length];
    const sz = [32, 42, 52, 62, 72, 82, 92][Math.floor(i / 8) % 7];
    const pal = PALETTES[(i * 4 + 3) % PALETTES.length];
    const matLbl = i % 2 === 0 ? 'Keramik & Ton' : 'Keks & Papier';
    pushGen(
      {
        title: `Atelier-Stempel ${motif.name} Ø${sz}`,
        subtitle: `${matLbl} · Griff + Platte`,
        category: 'gift',
        thumbKey: 'preset:stamp',
        printMin: 26 + Math.round(sz * 0.55),
        grams: 14 + Math.round(sz * 0.34),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 20,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: pal.slots,
        dimsText: `${sz * 2 + 6}×${sz}×54 mm`,
        tags: `stempel griff ton keramik keks basteln ${motif.name.toLowerCase()} ${pal.tag}`,
      },
      {
        family: 'stamp',
        palette: pal.slots,
        scale: 1,
        p: { svgId: motif.id, diameter: sz },
        extraNeed: 'Sekundenkleber (Platte an Griff) + Stempelkissen oder Ton',
      },
    );
  }
  // count = 1520 + 320 = 1840

  // ── 9. ROHLINGE ZUM BEMALEN — ACRYL / AIRBRUSH / DRYBRUSH (EXACT 160 Vorlagen!) ──
  const paintThemes = [
    'Antik-Gold Drybrush',
    'Skandi Pastell',
    'Terrakotta Keramik',
    'Polar Eis-Verlauf',
    'Moos & Kupfer Patina',
    'Marmor Wischtechnik',
    'Botanik Aquarell-Look',
    'Galaxie Airbrush',
  ];
  for (let i = 0; i < 36; i++) {
    const pt = paintThemes[i % paintThemes.length];
    const sc = [0.75, 0.95, 1.15, 1.35][Math.floor(i / 9) % 4];
    const count = 3 + (i % 3);
    pushGen(
      {
        title: `Mal-Rohling Kristall-Druse (${count}er)`,
        subtitle: `Malstil: ${pt}`,
        category: 'paint',
        badge: 'BEMALEN',
        thumbKey: 'preset:paint-crystal',
        printMin: Math.round(52 * sc * sc),
        grams: Math.round(28 * sc * sc),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: ['pearl', 'marble', 'gold', 'wood'],
        dimsText: `${Math.round(74 * sc)}×${Math.round(68 * sc)}×${Math.round(66 * sc)} mm`,
        tags: `bemalen malen acryl rohling kristall druse figur diy basteln ${pt.toLowerCase()}`,
      },
      {
        family: 'paint-crystal',
        palette: ['pearl', 'marble', 'gold', 'wood'],
        scale: sc,
        p: { count, seed: i },
        paintTheme: pt,
        extraNeed: 'Haftgrund Weiß/Grau + Acrylfarben + Flachpinsel #4 & Detail #0 + Klarlack',
      },
    );
  }
  for (let i = 0; i < 34; i++) {
    const pt = paintThemes[i % paintThemes.length];
    const sc = [0.75, 1.0, 1.25][Math.floor(i / 12) % 3];
    const style = ['Trio Wald', 'Alpen-Gruppe', 'Schnee-Tannen'][i % 3];
    pushGen(
      {
        title: `Mal-Rohling ${style} Nr.${i + 1}`,
        subtitle: `Malstil: ${pt}`,
        category: 'paint',
        badge: 'BEMALEN',
        thumbKey: 'preset:paint-trees',
        printMin: Math.round(68 * sc * sc),
        grams: Math.round(38 * sc * sc),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 12,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: ['pearl', 'wood', 'gold', 'eucalyptus'],
        dimsText: `${Math.round(118 * sc)}×${Math.round(62 * sc)}×${Math.round(88 * sc)} mm`,
        tags: `bemalen malen tanne baum wald winter rohling acryl diy ${pt.toLowerCase()}`,
      },
      {
        family: 'paint-trees',
        palette: ['pearl', 'wood', 'gold', 'eucalyptus'],
        scale: sc,
        p: { twist: (i % 4) * 28, flute: (i % 3) * 1.4 },
        paintTheme: pt,
        extraNeed: 'Primer Weiß + Tannengrün/Weiß Acryl + Borstenpinsel für Schnee-Drybrush',
      },
    );
  }
  for (let i = 0; i < 32; i++) {
    const pt = paintThemes[i % paintThemes.length];
    const sc = [0.8, 1.0, 1.2][Math.floor(i / 11) % 3];
    pushGen(
      {
        title: `Mal-Rohling Mini-Dorf (3 Häuser) #${i + 1}`,
        subtitle: `Malstil: ${pt}`,
        category: 'paint',
        badge: 'BEMALEN',
        thumbKey: 'preset:paint-village',
        printMin: Math.round(96 * sc * sc),
        grams: Math.round(54 * sc * sc),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.16,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 2,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: ['pearl', 'wood', 'marble', 'gold'],
        dimsText: `${Math.round(134 * sc)}×${Math.round(48 * sc)}×${Math.round(78 * sc)} mm`,
        tags: `bemalen malen dorf häuser miniatur rohling acryl diy basteln ${pt.toLowerCase()}`,
      },
      {
        family: 'paint-village',
        palette: ['pearl', 'wood', 'marble', 'gold'],
        scale: sc,
        p: { variant: i },
        paintTheme: pt,
        extraNeed: 'Feiner Detailpinsel #00 für Fenster + dunkler Wash + Matt-Klarlack',
      },
    );
  }
  for (let i = 0; i < 28; i++) {
    const pt = paintThemes[i % paintThemes.length];
    const sc = [0.8, 1.0, 1.25][Math.floor(i / 10) % 3];
    const lbl = ['Pokal', 'Deko-Kelch', 'Trophäe', 'Kerzen-Kelch'][i % 4];
    pushGen(
      {
        title: `Mal-Rohling ${lbl} Nr.${i + 1}`,
        subtitle: `Malstil: ${pt}`,
        category: 'paint',
        badge: 'BEMALEN',
        thumbKey: 'preset:paint-trophy',
        printMin: Math.round(82 * sc * sc),
        grams: Math.round(46 * sc * sc),
        difficulty: 'Mittel',
        supports: 'Keine',
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 15,
        walls: 3,
        adhesion: 'brim',
        materialType: 'PLA',
        amsPalette: ['pearl', 'gold', 'marble', 'wood'],
        dimsText: `${Math.round(76 * sc)}×${Math.round(76 * sc)}×${Math.round(118 * sc)} mm`,
        tags: `bemalen malen pokal kelch trophäe rohling gold acryl ${pt.toLowerCase()}`,
      },
      {
        family: 'paint-trophy',
        palette: ['pearl', 'gold', 'marble', 'wood'],
        scale: sc,
        p: { flutes: [0, 12, 18, 24][i % 4], twist: (i % 3) * 24 },
        paintTheme: pt,
        extraNeed: 'Schwarzer Primer (für Metall-Effekt!) + Metallic-Acryl Gold/Bronze',
      },
    );
  }
  for (let i = 0; i < 30; i++) {
    const motif = BUILTIN_SVGS[i % BUILTIN_SVGS.length];
    const pt = paintThemes[i % paintThemes.length];
    const dia = [68, 86, 108][Math.floor(i / 10) % 3];
    pushGen(
      {
        title: `Mal-Relief Plakette ${motif.name} Ø${dia}`,
        subtitle: `Malstil: ${pt}`,
        category: 'paint',
        badge: 'BEMALEN',
        thumbKey: 'preset:paint-crest',
        printMin: 34 + Math.round(dia * 0.42),
        grams: 18 + Math.round(dia * 0.24),
        difficulty: 'Anfänger',
        supports: 'Keine',
        layerMm: 0.12,
        nozzleMm: 0.4,
        infillPct: 20,
        walls: 3,
        adhesion: 'skirt',
        materialType: 'PLA',
        amsPalette: ['pearl', 'marble', 'gold', 'wood'],
        dimsText: `${dia}×${dia}×11 mm`,
        tags: `bemalen malen relief plakette wappen medaillon ${motif.name.toLowerCase()} acryl ${pt.toLowerCase()}`,
      },
      {
        family: 'paint-crest',
        palette: ['pearl', 'marble', 'gold', 'wood'],
        scale: 1,
        p: { dia, svgId: motif.id },
        paintTheme: pt,
        extraNeed: 'Haftgrund + 2–3 Acrylfarben + Schwämmchen zum Tupfen des Reliefs',
      },
    );
  }
  // count = 1840 + 160 = EXACT 2000!
}

buildMega2000Catalog();

export const ENRICHED_FLAGSHIPS: PresetDef[] = PRESET_DEFS.map((p, idx) => {
  const m = FLAGSHIP_META[p.id];
  return {
    ...p,
    code: `TOP-${String(idx + 1).padStart(2, '0')}`,
    isFlagship: true,
    thumbKey: `preset:${p.id}`,
    printMin: m?.printMin ?? 120,
    grams: m?.grams ?? 72,
    difficulty: m?.diff ?? 'Anfänger',
    supports: m?.sup ?? 'Keine',
    layerMm: m?.layer ?? 0.16,
    nozzleMm: 0.4,
    infillPct: m?.infill ?? 15,
    walls: 3,
    adhesion: p.id === 'lithophane-arc' ? 'brim' : 'skirt',
    materialType: m?.mat ?? 'PLA',
    amsPalette: m?.pal ?? ['wood', 'pearl', 'berry', 'gold'],
    dimsText: m?.dims ?? '100×100×100 mm',
  };
});

export const MEGA_PRESET_COUNT = GENERATED_PRESETS.length; // 2000
export const ALL_PRESETS: PresetDef[] = [...ENRICHED_FLAGSHIPS, ...GENERATED_PRESETS]; // 2028
export const TOTAL_PRESET_COUNT = ALL_PRESETS.length;

export const PRESET_BY_ID = new Map<string, PresetDef>(ALL_PRESETS.map((p) => [p.id, p]));

/* ── Tailored Paint & Post-Processing Recipes per Material / Category ── */
function buildPaintTips(preset: PresetDef, spec?: MegaVariantSpec): PresetGuide['paintTips'] {
  const pal = preset.amsPalette || ['pearl', 'gold'];
  const f0 = FILAMENT_MAP[pal[0]] || FILAMENT_MAP.pearl;
  const f1 = FILAMENT_MAP[pal[1]] || FILAMENT_MAP.gold;
  const swatches = pal.slice(0, 3).map((id) => ({
    label: FILAMENT_MAP[id]?.short || id,
    hex: FILAMENT_MAP[id]?.hex || '#efeae2',
  }));

  if (preset.category === 'test') {
    return [
      {
        step: '01',
        title: 'Unbearbeitet messen & prüfen',
        detail: 'Testdrucke vor dem Messen niemals schleifen oder grundieren — sonst verfälschst du die echten Drucker-Werte.',
      },
      {
        step: '02',
        title: 'Schichtlinien mit Markier-Trick prüfen',
        detail: 'Für feine Oberflächenfehler kurz mit dünnem, stark verdünntem dunklem Acryl-Wash oder Taschenlampe im Streiflicht prüfen.',
      },
      {
        step: '03',
        title: 'Werte beschriften & archivieren',
        detail: 'Schreibe Filament-Marke, Temperatur, Datum und Messwert mit feinem Lackstift direkt auf die Unterseite des Teststücks.',
        swatches,
      },
    ];
  }

  if (spec?.family === 'litho' || preset.id === 'lithophane-arc') {
    return [
      {
        step: '01',
        title: 'Schirm NICHT deckend übermalen',
        detail: 'Ein Lithophan lebt vom Lichtdurchgang durch weißes/cremefarbenes PLA. Deckende Farbe blockiert das Motiv!',
      },
      {
        step: '02',
        title: 'Holz-Sockel & Rahmen veredeln',
        detail: 'Den LED-Sockel mit Schleifpapier K320 glätten und mit warmem Holz-Öl, Walnuss-Beize oder Antik-Gold-Wachs veredeln.',
        swatches: [{ label: 'Walnuss-Beize', hex: '#6b472b' }, { label: 'Antik-Gold', hex: '#d3b277' }, { label: 'Pearl Schirm', hex: '#efeae2' }],
      },
      {
        step: '03',
        title: 'Optionaler Farb-Lithophan-Trick',
        detail: 'Für zarte Farbstimmung kannst du das Originalfoto leicht aufgehellt auf Normalpapier drucken und hinter die Rückseite legen.',
      },
    ];
  }

  if (spec?.family === 'cutter' || preset.id === 'cutter') {
    return [
      {
        step: '01',
        title: 'Kein Lack auf Schneidkanten',
        detail: 'Normale Acrylfarben und Spraylacke sind nicht lebensmittelecht — Keksausstecher unlackiert drucken und Frischhaltefolie zwischen Teig und Form legen.',
      },
      {
        step: '02',
        title: 'Sauber entgraten & kalt abspülen',
        detail: 'Lose Fädchen mit sauberem Bastelmesser entfernen. Nach Gebrauch nur mit kaltem/lauwarmem Wasser (< 45 °C) spülen — nicht in die Spülmaschine!',
      },
    ];
  }

  if (f0.finish === 'wood') {
    return [
      {
        step: '01',
        title: 'In Maserrichtung schleifen',
        detail: 'Holz-PLA lässt sich wie echtes Weichholz bearbeiten: erst K240, dann K400 trocken schleifen und Staub mit trockenem Pinsel entfernen.',
      },
      {
        step: '02',
        title: 'Holz-Beize oder Lasur auftragen',
        detail: 'Mit fusselfreiem Tuch dünn Walnuss-, Eiche- oder Nussbaum-Beize einreiben — die Holzfasern nehmen den Ton natürlich auf!',
        swatches: [{ label: 'Eiche hell', hex: '#b3895e' }, { label: 'Walnuss', hex: '#6b472b' }, { label: 'Creme-Akzent', hex: '#efeae2' }],
      },
      {
        step: '03',
        title: 'Feine Akzente mit Acryl',
        detail: 'Fensterrahmen, Zahlen oder Knäufe mit feinem Rundpinsel (#0) in Cremeweiß, Berry oder Champagner-Gold in 2 dünnen Schichten absetzen.',
        swatches,
      },
      {
        step: '04',
        title: 'Wachs oder Matt-Klarlack',
        detail: 'Mit Bienenwachs-Balsam oder mattem Acryl-Klarlack versiegeln — erhält die warme, samtige Holz-Haptik.',
      },
    ];
  }

  if (f0.finish === 'dual' || f0.finish === 'rainbow' || f0.finish === 'glass') {
    return [
      {
        step: '01',
        title: 'Glanz-Finish pur wirken lassen',
        detail: `${f0.name} zeigt seinen Effekt direkt aus dem Drucker — vollflächiges Grundieren würde den Seiden-/Glas-Effekt überdecken.`,
      },
      {
        step: '02',
        title: 'Feine Fäden mit kurzer Heißluft glätten',
        detail: 'Eventuelles Engelshaar aus 20 cm Abstand 1 Sekunde kurz mit Heißluftföhn (max. 120 °C) lösen — nicht zu lange halten!',
      },
      {
        step: '03',
        title: 'Dezente Kanten-Highlights',
        detail: `Nur Ränder, Gewindekronen oder Prägungen mit Metallic-Acrylmarker (${f1.short}) betonen.`,
        swatches,
      },
      {
        step: '04',
        title: 'Klarlack-Schutz (nur Glanz)',
        detail: 'Falls versiegelt werden soll, ausschließlich hochglänzenden Acryl-Klarlack in 2 hauchdünnen Nebelschichten verwenden.',
      },
    ];
  }

  const theme = spec?.paintTheme || 'Boutique Atelier-Look';
  return [
    {
      step: '01',
      title: 'Vorbereitung & Schleifen',
      detail: 'Stützreste/Fädchen entfernen, sichtbare Flächen bei Bedarf nass mit K320 → K600 schleifen und mit Isopropanol oder Spüliwasser entfetten.',
    },
    {
      step: '02',
      title: 'Grundierung (Haftgrund / Füller-Primer)',
      detail: preset.category === 'paint'
        ? `Für den Stil „${theme}“ 2 dünne Sprühnebel matten Acryl-Primer (Grau für satte Töne, Weiß für Pastell, Schwarz für Metallic) aus 25 cm Abstand auftragen. 30 min trocknen lassen.`
        : 'Bei vollflächiger Bemalung zuerst eine dünne Schicht matten Haftgrund-Primer aufsprühen — so hält Acryl dauerhaft ohne Abplatzen.',
    },
    {
      step: '03',
      title: `Bemalen · ${theme}`,
      detail: 'Acrylfarbe mit 15–20 % Wasser leicht verdünnen und lieber 2–3 dünne Schichten (Flachpinsel #4–#6) statt einer dicken malen. Für Tiefe dunklen Wash in Rillen laufen lassen.',
      swatches,
    },
    {
      step: '04',
      title: 'Drybrush-Highlight auf Kanten',
      detail: 'Wenig helle Creme- oder Antik-Gold-Farbe auf einem trockenen Borstenpinsel am Küchentuch abstreifen und federleicht über Kanten, Rippen & Prägungen wischen.',
    },
    {
      step: '05',
      title: 'Schutz-Versiegelung',
      detail: 'Nach 12 h Durchtrocknen mit mattem oder seidenmattem Acryl-Klarlack versiegeln (bei Vasen/Außendeko 2 Schichten UV-Schutzlack).',
    },
  ];
}

export function getPresetGuide(presetId: string): PresetGuide {
  const preset = PRESET_BY_ID.get(presetId) || ENRICHED_FLAGSHIPS[0];
  const spec = MEGA_SPECS.get(preset.id);
  const flag = FLAGSHIP_META[preset.id];
  const mat = preset.materialType || 'PLA';
  const [nozzleTemp, bedTemp] = NOZZLE_TEMPS[mat] || [212, 60];
  const grams = preset.grams ?? 60;
  const meters = Number((grams / 2.98).toFixed(1)); // ~2.98 g per meter for 1.75 mm PLA/PETG
  const printMin = preset.printMin ?? 90;
  const pal = preset.amsPalette || ['pearl', 'gold', 'berry', 'wood'];
  const supports = preset.supports || 'Keine';
  const supportMode = supports === 'Baumstützen' ? 'tree' : supports === 'Normal' ? 'grid' : 'none';
  const maxDim = Math.max(
    ...((preset.dimsText || '100').match(/\d+/g) || ['100']).map((n) => Number(n)),
  );
  const recommendedPrinter =
    maxDim <= 176 ? 'A1 Mini / X2D / MK4S' : maxDim <= 248 ? 'X2D / X1C / Voron' : 'H2D XL / Voron 300';

  const primaryFil = FILAMENT_MAP[pal[0]]?.name || 'Pearl Silk Creme';
  const accentFil = FILAMENT_MAP[pal[1]]?.name || 'Champagne Gold Silk';
  const needs: PresetGuide['needs'] = [
    { item: `${mat} Haupt-Filament (${primaryFil})`, qty: `${Math.max(2, Math.round(grams * 0.72))} g`, note: `ca. ${Math.max(0.7, Number((meters * 0.72).toFixed(1)))} m` },
  ];
  if (pal.length >= 2 && pal[1] !== pal[0] && grams >= 6) {
    needs.push({
      item: `Akzent-Filament (${accentFil})`,
      qty: `${Math.max(1, Math.round(grams * 0.28))} g`,
      note: 'AMS Slot 2 oder manueller Farbwechsel',
      optional: preset.category === 'paint' || preset.category === 'test',
    });
  }
  needs.push({ item: 'Textured PEI Bauplatte (fettfrei)', qty: '1×', note: `Betttemp. ${bedTemp} °C` });

  const extra = spec?.extraNeed || flag?.extraNeed;
  if (extra) {
    needs.push({ item: extra, qty: '1×', optional: preset.category === 'tech' && extra.toLowerCase().includes('optional') });
  }
  if (preset.category === 'paint') {
    needs.push(
      { item: 'Schleifpapier (K320 & K600)', qty: '1 Set', note: 'Für glatte Rohling-Flächen' },
      { item: 'Pinsel-Set (Flach #4, Rund #0, Borste)', qty: '1 Set', note: 'Drybrush & Details' },
      { item: 'Acryl-Klarlack (matt / seidenmatt)', qty: '1 Spray', optional: true },
    );
  } else if (preset.category === 'test') {
    needs.push(
      { item: 'Entgrater / Pinzette', qty: '1×', optional: true },
      { item: 'Feiner Marker / Lackstift', qty: '1×', note: 'Für Temp- & Maß-Notiz auf Unterseite', optional: true },
    );
  } else {
    needs.push({ item: 'Seitenschneider & Pinzette', qty: '1×', note: 'Für saubere Nacharbeit', optional: true });
  }

  let testGuide: PresetGuide['testGuide'];
  if (spec?.testKind) {
    const tm = PRINT_TEST_MAP[spec.testKind];
    if (tm) {
      testGuide = {
        testKind: tm.id,
        goal: tm.goal,
        expectedSpec: tm.expectedSpec,
        steps: tm.steps,
        diagnostics: tm.diagnostics,
        checklist: tm.checklist,
      };
    }
  } else if (preset.id.startsWith('test-')) {
    const tm = PRINT_TEST_MAP[preset.id as PrintTestKind];
    if (tm) {
      testGuide = {
        testKind: tm.id,
        goal: tm.goal,
        expectedSpec: tm.expectedSpec,
        steps: tm.steps,
        diagnostics: tm.diagnostics,
        checklist: tm.checklist,
      };
    }
  }

  const safetyNote =
    preset.category === 'test'
      ? 'Hinweis: Druckbett vor dem Abnehmen auf unter 35 °C abkühlen lassen — warmes PLA/PETG verzieht sich und verfälscht Messwerte.'
      : spec?.family === 'cutter' || preset.id === 'cutter' || spec?.family === 'topper' || preset.id === 'topper'
        ? 'Lebensmittel-Hinweis: 3D-Drucke haben mikroskopische Schichtrillen. Bei Teig/Torte stets Frischhaltefolie nutzen und nur kalt per Hand reinigen.'
        : spec?.family === 'advent-kranz' || spec?.family === 'lighthaus' || spec?.family === 'lamp' || spec?.family === 'litho' || spec?.family === 'advent-haus' || ['adventshaus', 'lighthaus', 'lamp', 'adventskranz', 'lithophane-arc'].includes(preset.id)
          ? 'Sicherheitshinweis: Ausschließlich kühle LED-Teelichter oder LED-Leuchtmittel (max. 4 W) verwenden — niemals echte Wachskerzen (PLA erweicht ab ca. 58 °C).'
          : 'Pflegehinweis: 100 % markenfreies Atelier-Eigendesign. PLA nicht dauerhaft über 55 °C (z. B. Auto im Sommer) lagern — für Hitze/Außenbereich PETG oder ASA wählen.';

  const summary =
    preset.category === 'test' && testGuide
      ? testGuide.goal
      : preset.category === 'paint'
        ? `Eigendesignter Mal-Rohling in feiner ${preset.layerMm?.toFixed(2).replace('.', ',')} mm Auflösung — optimiert für Acrylfarben, Wash, Drybrush & Airbrush.`
        : `100 % eigendesignte, parametrische 3D-Vorlage (${preset.code || preset.id}) — direkt im Studio anpassbar, skalierbar und druckfertig als .3MF / .STL / .OBJ exportierbar.`;

  return {
    presetId: preset.id,
    code: preset.code || preset.id.toUpperCase(),
    title: preset.title,
    subtitle: preset.subtitle,
    category: preset.category,
    summary,
    printMin,
    grams,
    meters,
    difficulty: preset.difficulty || 'Anfänger',
    supports,
    supportMode,
    adhesion: preset.adhesion || 'skirt',
    layerMm: preset.layerMm ?? 0.16,
    nozzleMm: preset.nozzleMm ?? 0.4,
    infillPct: preset.infillPct ?? 15,
    walls: preset.walls ?? 3,
    materialType: mat,
    nozzleTemp,
    bedTemp,
    dimsText: preset.dimsText || '100×100×100 mm',
    recommendedPrinter,
    amsPalette: pal,
    needs,
    paintTips: buildPaintTips(preset, spec),
    safetyNote,
    testGuide,
  };
}

export const CATEGORY_LABELS: Record<'all' | 'top' | PresetCategory, string> = {
  all: 'Alle',
  top: 'Top 28',
  test: 'Drucktest',
  calendar: 'Kalender',
  home: 'Deko',
  tech: 'Technik',
  gift: 'Geschenke',
  paint: 'Bemalen',
};

export const CATEGORY_COUNTS: Record<'all' | 'top' | PresetCategory, number> = {
  all: ALL_PRESETS.length,
  top: ENRICHED_FLAGSHIPS.length,
  test: ALL_PRESETS.filter((p) => p.category === 'test').length,
  calendar: ALL_PRESETS.filter((p) => p.category === 'calendar').length,
  home: ALL_PRESETS.filter((p) => p.category === 'home').length,
  tech: ALL_PRESETS.filter((p) => p.category === 'tech').length,
  gift: ALL_PRESETS.filter((p) => p.category === 'gift').length,
  paint: ALL_PRESETS.filter((p) => p.category === 'paint').length,
};
