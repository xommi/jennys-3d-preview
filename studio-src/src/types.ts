export type AppMode = 'customer' | 'pro';
export type ThemeMode = 'hybrid' | 'daylight' | 'graphite';
export type WorkspaceId = 'design' | 'shapes' | 'text' | 'sculpt' | 'cad' | 'print';
export type InspectorTab = 'form' | 'material' | 'cad' | 'print';
export type ToolMode = 'move' | 'rotate' | 'scale' | 'sculpt' | 'stamp' | 'measure' | 'orbit';
export type ShadeMode = 'pbr' | 'clay' | 'xray' | 'zebra' | 'overhang';
export type SculptBrush = 'inflate' | 'carve' | 'smooth' | 'flatten' | 'pinch';
export type StampMotifKind = 'svg' | 'number' | 'text';

export interface StampConfig {
  kind: StampMotifKind;
  svgId: string;
  numVal: number;
  autoInc: boolean;
  text: string;
  sizeMm: number;
  depthMm: number;
  asHole: boolean;
  filamentId: string;
}
export type FilamentFinish = 'silk' | 'matte' | 'wood' | 'marble' | 'glitter' | 'carbon' | 'glass' | 'metal' | 'dual' | 'rainbow' | 'glow';

export interface FilamentDef {
  id: string;
  name: string;
  short: string;
  hex: string;
  hex2?: string;
  finish: FilamentFinish;
  temp: number;
  roughness: number;
  metalness: number;
  clearcoat: number;
  transmission?: number;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  pricePerKg: number;
  density: number; // g/cm3
}

export interface PrinterProfile {
  id: string;
  name: string;
  short: string;
  w: number;
  d: number;
  h: number;
  speedMul: number;
  wattAvg: number;
}

export interface MaterialTypeProfile {
  id: string;
  label: string;
  temp: number;
  densityMul: number;
  costMul: number;
  speedMul: number;
}

export interface ModifierStack {
  twist: number;    // deg -360..360
  taper: number;    // -0.7..0.9
  bulge: number;    // -0.6..0.8
  bend: number;     // deg -180..180
  flute: number;    // mm 0..6 (vertical pleats)
  ripple: number;   // mm 0..5 (horizontal bamboo rings)
  wave: number;     // mm 0..6 (organic sine wave)
  shear: number;    // deg -45..45
  inflate: number;  // mm -4..6
  noise: number;    // mm 0..4
  bevel: number;    // 0..1 smooth/soften factor
  hollow: number;   // mm wall (0 = solid)
}

export type SceneObjectKind =
  | 'box' | 'roundedbox' | 'cylinder' | 'tube' | 'cone' | 'pyramid' | 'sphere'
  | 'dome' | 'torus' | 'hex' | 'star' | 'heart' | 'diamond' | 'capsule'
  | 'torusknot' | 'spring' | 'bolt' | 'nut' | 'gear' | 'lbracket' | 'tslot'
  | 'elbow' | 'frame' | 'wedge' | 'eyelet' | 'knob' | 'tree' | 'roof'
  | 'drawer' | 'cubby' | 'vase' | 'threadjar' | 'jarlid' | 'gridfinity'
  | 'lamp' | 'planter' | 'phonestand' | 'coaster' | 'cableclip' | 'jewelry'
  | 'displaystand' | 'wreath' | 'signboard' | 'keychain' | 'cutter' | 'stamp'
  | 'giftbox' | 'lighthaus' | 'lithophane' | 'topper' | 'text3d' | 'svg3d'
  | 'mesh-baked';

export interface CadOpRecord {
  id: string;
  label: string;
  type: 'create' | 'boolean-sub' | 'boolean-union' | 'boolean-inter' | 'plane-cut' | 'modifier' | 'sculpt' | 'bake' | 'fillet' | 'import' | 'sketch' | 'litho' | 'stamp';
  detail?: string;
}

export interface SerializedMesh {
  positions: number[];
  normals?: number[];
  colors?: number[];
}

export interface SceneObject {
  id: string;
  name: string;
  kind: SceneObjectKind;
  params: Record<string, number | string | boolean>;
  mods: ModifierStack;
  filamentId: string;
  amsSlot?: number | null; // 0..3 when bound to AMS spool slot
  customHex?: string | null;
  dualHex?: string | null;
  dualAngle?: number;
  customFinish?: FilamentFinish | null;
  customRough?: number | null;
  customMetal?: number | null;
  customCoat?: number | null;
  customAlpha?: number | null;
  emissiveHex?: string | null;
  emissiveIntensity?: number;
  isHole: boolean;
  visible: boolean;
  locked: boolean;
  groupId?: string | null;
  assemblyTag?: string | null;
  assemblyCfg?: Record<string, number | string | boolean> | null;
  pos: [number, number, number];   // mm (X, Y=depth, Z=height up)
  rot: [number, number, number];   // deg (X, Y, Z)
  scale: [number, number, number]; // factor
  bakedMesh?: SerializedMesh | null;
  svgSource?: string | null;
  cadOps: CadOpRecord[];
}

export interface BuildPlate {
  id: string;
  name: string;
  objects: SceneObject[];
}

export interface SlicerConfig {
  printerId: string;
  materialType: string;
  nozzleMm: number;
  layerHeight: number;
  infillPct: number;
  infillPattern: 'gyroid' | 'grid' | 'honeycomb' | 'cubic' | 'lightning';
  wallLoops: number;
  supportMode: 'none' | 'tree' | 'grid';
  adhesion: 'skirt' | 'brim' | 'none';
  marginMul: number;
}

export interface LightingConfig {
  azimuth: number;      // 0..360 deg
  elevation: number;    // 20..82 deg
  exposure: number;     // 0.7..1.5
  envIntensity: number; // 0.3..1.8
  shadowSoftness: number; // 0..1.5
  fov: number;          // 22..60 deg
  showGrid: boolean;
  showCage: boolean;
  showDims: boolean;
  layerLines: boolean;
}

export interface AuditResult {
  score: number;          // 0..100
  overhangPct: number;
  bedContactPct: number;
  floatingCount: number;
  fitsBed: boolean;
  manifoldOk: boolean;
  totalTris: number;
  layerCount: number;
  dims: { w: number; d: number; h: number };
  issues: { level: 'ok' | 'warn' | 'err'; text: string }[];
}

export interface CostBreakdown {
  grams: number;
  minutes: number;
  colorChanges: number;
  colors: string[];
  filamentEur: number;
  machineEur: number;
  powerEur: number;
  setupEur: number;
  totalEur: number;
}

export interface HistoryEntry {
  id: string;
  label: string;
  time: string;
  platesJson: string;
  activePlateId: string;
  selectedIds: string[];
  amsSlots: string[];
}

export interface QueueJob {
  id: string;
  title: string;
  customer: string;
  email?: string;
  note?: string;
  dims: string;
  platesCount: number;
  material: string;
  priceEur: number;
  tmApproved: boolean;
  status: 'Neu' | 'Bereit für Druck' | 'Im Druck' | 'Fertig';
  createdAt: string;
  thumb?: string;
}

export type PresetCategory = 'calendar' | 'home' | 'tech' | 'gift' | 'paint' | 'test';
export type PresetDifficulty = 'Anfänger' | 'Mittel' | 'Profi';
export type PresetSupportLabel = 'Keine' | 'Baumstützen' | 'Normal';

export interface PresetDef {
  id: string;
  code?: string;
  title: string;
  subtitle: string;
  category: PresetCategory;
  badge?: string;
  tags: string;
  customerFeatured?: boolean;
  isFlagship?: boolean;
  /** Real Three.js PBR thumbnail key (e.g. 'preset:vase' or 'preset:test-cube') */
  thumbKey?: string;
  printMin?: number;
  grams?: number;
  difficulty?: PresetDifficulty;
  supports?: PresetSupportLabel;
  layerMm?: number;
  nozzleMm?: number;
  infillPct?: number;
  walls?: number;
  adhesion?: 'skirt' | 'brim' | 'none';
  materialType?: 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'PACF';
  amsPalette?: string[];
  dimsText?: string;
}

export interface PrintTestDiagnostic {
  check: string;
  perfect: string;
  fix: string;
}

export interface PrintTestGuide {
  testKind: string;
  goal: string;
  expectedSpec: string;
  steps: string[];
  diagnostics: PrintTestDiagnostic[];
  checklist: string[];
}

export interface PresetGuide {
  presetId: string;
  code: string;
  title: string;
  subtitle: string;
  category: PresetCategory;
  summary: string;
  printMin: number;
  grams: number;
  meters: number;
  difficulty: PresetDifficulty;
  supports: PresetSupportLabel;
  supportMode: 'none' | 'tree' | 'grid';
  adhesion: 'skirt' | 'brim' | 'none';
  layerMm: number;
  nozzleMm: number;
  infillPct: number;
  walls: number;
  materialType: 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'PACF';
  nozzleTemp: number;
  bedTemp: number;
  dimsText: string;
  recommendedPrinter: string;
  amsPalette: string[];
  needs: { item: string; qty: string; note?: string; optional?: boolean }[];
  paintTips: { step: string; title: string; detail: string; swatches?: { label: string; hex: string }[] }[];
  safetyNote: string;
  testGuide?: PrintTestGuide;
}

export interface ShapeDef {
  kind: SceneObjectKind;
  name: string;
  category: 'basic' | 'tech' | 'deco' | 'calendar' | 'hole';
  defaultFilament: string;
  isHole?: boolean;
  params: Record<string, number | string | boolean>;
  tags: string;
}

export function defaultMods(): ModifierStack {
  return {
    twist: 0,
    taper: 0,
    bulge: 0,
    bend: 0,
    flute: 0,
    ripple: 0,
    wave: 0,
    shear: 0,
    inflate: 0,
    noise: 0,
    bevel: 0,
    hollow: 0,
  };
}
