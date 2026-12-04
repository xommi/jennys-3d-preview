import { create } from 'zustand';
import {
  BUILTIN_SVGS,
  DEFAULT_AMS_SLOTS,
  FILAMENT_MAP,
  PRINTER_MAP,
  SHAPE_DEFS,
  STYLE_PRESETS,
} from '../data/catalog';
import {
  defaultMods,
  type AppMode,
  type BuildPlate,
  type CadOpRecord,
  type FilamentFinish,
  type HistoryEntry,
  type InspectorTab,
  type LightingConfig,
  type ModifierStack,
  type QueueJob,
  type SceneObject,
  type SculptBrush,
  type SerializedMesh,
  type ShadeMode,
  type SlicerConfig,
  type StampConfig,
  type ThemeMode,
  type ToolMode,
  type WorkspaceId,
} from '../types';
import {
  autoArrangePlate,
  buildPreset,
  makeObj,
  rebuildAdventAssembly,
  uid,
} from '../engine/presets';
import { getObjectGeometry, getObjectWorldDims, invalidateBakedCache, normalizeGeometry, subdivideGeometryOnce } from '../engine/geometry';
import {
  runManifoldBoolean,
  runManifoldHollow,
  runManifoldHull,
  runManifoldPlaneCut,
  serializeObjectMesh,
} from '../engine/manifoldCad';
import { findBlockedBrand } from '../engine/trademark';
import {
  isAdminSessionActive,
  isCustomerAllowedPreset,
  lockAdminSession,
} from '../engine/adminAuth';

export const AUTOSAVE_KEY = 'j3d_studio_v7_autosave_admin';
export const AUTOSAVE_CUSTOMER_KEY = 'j3d_studio_v7_autosave_customer';
const QUEUE_KEY = 'j3d_studio_v7_queue';

function loadInitialQueue(): QueueJob[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [
    {
      id: 'J3D-01',
      title: 'Nordic Adventshaus 2026',
      customer: 'Atelier Muster',
      dims: '124×68×148 mm',
      platesCount: 1,
      material: 'PLA',
      priceEur: 89,
      tmApproved: true,
      status: 'Bereit für Druck',
      createdAt: 'Heute',
    },
  ];
}

function nowTime(): string {
  return new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

let autoSaveTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleAutoSave(state: {
  isAdmin?: boolean;
  projectTitle: string;
  plates: BuildPlate[];
  activePlateId: string;
  amsSlots: string[];
  slicer: SlicerConfig;
}) {
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    try {
      const compactPlates = state.plates.map((pl) => ({
        ...pl,
        objects: pl.objects.map((o) =>
          o.kind === 'mesh-baked' && (o.bakedMesh?.positions?.length || 0) > 45000
            ? { ...o, bakedMesh: null }
            : o,
        ),
      }));
      const targetKey = state.isAdmin ? AUTOSAVE_KEY : AUTOSAVE_CUSTOMER_KEY;
      localStorage.setItem(
        targetKey,
        JSON.stringify({
          version: 8,
          savedAt: nowTime(),
          projectTitle: state.projectTitle,
          plates: compactPlates,
          activePlateId: state.activePlateId,
          amsSlots: state.amsSlots,
          slicer: state.slicer,
        }),
      );
    } catch { /* ignore quota */ }
  }, 550);
}

const initialIsAdmin = isAdminSessionActive();
const initialPresetId = initialIsAdmin ? 'adventshaus' : 'empty';
const initialBuilt = initialIsAdmin
  ? buildPreset('adventshaus')
  : { title: 'Mein Wunsch-Design', amsSlots: ['pearl', 'gold', 'berry', 'obsidian'], objects: [] as SceneObject[] };
const firstPlateId = 'plate_1';
const initialPlates: BuildPlate[] = [
  { id: firstPlateId, name: 'Platte 1', objects: initialBuilt.objects },
];

export interface StudioState {
  // Admin / Inhaber IP-Protection Gate
  isAdmin: boolean;
  setAdminUnlocked: (unlocked: boolean) => void;

  // Core Mode & Theme (Kombi 3+2 + Entwurf 1 Hell!)
  appMode: AppMode;
  theme: ThemeMode;
  workspace: WorkspaceId;
  inspectorTab: InspectorTab;
  activePresetId: string;
  projectTitle: string;
  leftOpen: boolean;
  rightOpen: boolean;
  zenMode: boolean;

  // Multi-Build-Plates & AMS 4-Spool System
  plates: BuildPlate[];
  activePlateId: string;
  selectedIds: string[];
  amsSlots: string[]; // 4 filament IDs
  recentColors: string[];
  lockRatio: boolean;

  // Viewport & Direct Tools
  toolMode: ToolMode;
  shadeMode: ShadeMode;
  wireframe: boolean;
  turntable: boolean;
  ortho: boolean;
  snapMm: number;
  slicePct: number;
  slicerOpen: boolean;
  cutRatio: number;
  hollowWall: number;
  wasmStatus: 'loading' | 'ready' | 'error';
  busyLabel: string | null;
  frameTrigger: number;

  // Sculpt & 3D Surface Stamp
  sculpt: { brush: SculptBrush; radius: number; strength: number; symmetry: 'none' | 'x' };
  stamp: StampConfig;

  // Slicer & Lighting
  slicer: SlicerConfig;
  lighting: LightingConfig;

  // History, Toast & Queue
  history: HistoryEntry[];
  histIdx: number;
  toast: { id: number; text: string } | null;
  queue: QueueJob[];

  // Helpers
  getActivePlate: () => BuildPlate;
  getSelectedObjects: () => SceneObject[];

  // UI & Mode actions
  setAppMode: (mode: AppMode) => void;
  setTheme: (theme: ThemeMode) => void;
  setWorkspace: (ws: WorkspaceId) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setProjectTitle: (t: string) => void;
  setLeftOpen: (v: boolean) => void;
  setRightOpen: (v: boolean) => void;
  toggleZen: (force?: boolean) => void;
  setToolMode: (tool: ToolMode) => void;
  setShadeMode: (m: ShadeMode) => void;
  toggleWireframe: () => void;
  toggleTurntable: () => void;
  toggleOrtho: () => void;
  setSnapMm: (mm: number) => void;
  setSlicePct: (pct: number) => void;
  toggleSlicerOpen: () => void;
  setCutRatio: (r: number) => void;
  setHollowWall: (mm: number) => void;
  setLockRatio: (v: boolean) => void;
  setWasmStatus: (s: 'loading' | 'ready' | 'error') => void;
  setSculpt: (patch: Partial<StudioState['sculpt']>) => void;
  setStamp: (patch: Partial<StampConfig>) => void;
  setSlicer: (patch: Partial<SlicerConfig>) => void;
  setLighting: (patch: Partial<LightingConfig>) => void;
  triggerAutoFrame: () => void;
  notify: (text: string) => void;

  // History & Autosave
  pushHistory: (label: string) => void;
  undo: () => void;
  redo: () => void;
  restoreHistory: (idx: number) => void;
  restoreAutoSave: () => boolean;

  // Multi-Plate Actions
  selectPlate: (id: string) => void;
  addPlate: (name?: string) => void;
  duplicatePlate: (id: string) => void;
  deletePlate: (id: string) => void;
  splitActivePlateByColor: () => void;

  // AMS Slots
  setAmsSlotFilament: (slotIdx: number, filId: string) => void;
  assignAmsSlotToSelected: (slotIdx: number) => void;

  // Selection
  selectObject: (id: string | null, additive?: boolean) => void;
  selectAll: () => void;

  // Presets & Add Objects
  loadPreset: (presetId: string) => void;
  rebuildAdvent: (patch: Record<string, number | string | boolean>) => void;
  addShape: (kind: SceneObject['kind'], isHole?: boolean) => void;
  addText3D: (opts: { text: string; font: string; size: number; depth: number; bevel: number; arcRadius: number; standing: boolean; filamentId?: string }) => string | null;
  addSvg3D: (opts: { name: string; svg: string; sizeMm: number; height: number; bevel: number; mode: 'solid' | 'frame' | 'cutter'; filamentId?: string }) => void;
  addImportedMesh: (name: string, mesh: SerializedMesh) => void;
  addGeneratedMesh: (opts: {
    name: string;
    mesh: SerializedMesh;
    filamentId?: string;
    isHole?: boolean;
    emissiveHex?: string | null;
    emissiveIntensity?: number;
    opType: CadOpRecord['type'];
    opLabel: string;
    opDetail?: string;
  }) => void;
  stampOnSurface: (worldPt: [number, number, number], worldNormal: [number, number, number], hitObjId: string) => void;
  loadSharedProject: (data: { projectTitle: string; plates: BuildPlate[]; activePlateId: string; amsSlots: string[]; slicer?: SlicerConfig }) => void;
  clearActivePlate: () => void;

  // Object Editing
  commitTransform: (id: string, pos: [number, number, number], rot: [number, number, number], scale: [number, number, number]) => void;
  commitSculpt: (id: string, positions: number[], normals: number[]) => void;
  updateSelected: (patch: Partial<SceneObject>, historyLabel?: string) => void;
  setFilamentForSelected: (filId: string) => void;
  setCustomHexForSelected: (hex: string, commit?: boolean) => void;
  setFinishForSelected: (fin: FilamentFinish) => void;
  resetPbrForSelected: () => void;
  updateParam: (key: string, val: number | string | boolean, record?: boolean) => void;
  updateMod: (key: keyof ModifierStack, val: number, record?: boolean) => void;
  applyStylePreset: (presetId: string) => void;
  resetMods: () => void;
  applyExactDim: (axis: 0 | 1 | 2, targetMm: number) => void;
  scaleSelectedMul: (factor: number) => void;
  fitSelectedToBed: () => void;
  rotateQuick: (spec: string) => void;
  alignSelected: (mode: 'bedZ' | 'centerXY' | 'minX' | 'maxX' | 'minY' | 'maxY' | 'distX' | 'stackTop') => void;
  groundAllToBed: () => void;
  arrangeActivePlate: () => void;
  duplicateSelected: () => void;
  deleteSelected: () => void;
  mirrorSelected: (axis: 0 | 1) => void;
  toggleVisible: (id: string) => void;
  toggleLockSelected: (id?: string) => void;
  toggleHoleSelected: () => void;
  toggleGroupSelected: () => void;
  addFunctionalExtra: (extra: 'plinth' | 'eyelet' | 'magnet' | 'screw' | 'drain' | 'pin') => void;
  createLinearArray: (count: number, gapMm?: number) => void;
  createRadialArray: (count: number, radiusMm?: number) => void;
  createHelixArray: (count: number, radiusMm: number, dzMm: number) => void;
  matchSelectedSize: () => void;
  bakeSelected: () => void;
  subdivideSelectedHD: () => void;
  repairSelectedNormals: () => void;

  // Real manifold-3d WASM CAD operations
  runBoolean: (op: 'subtract' | 'union' | 'intersect') => Promise<void>;
  runPlaneCut: (axis: 'x' | 'y' | 'z') => Promise<void>;
  runHollow: () => Promise<void>;
  runHull: () => Promise<void>;

  // Project JSON & Queue
  exportProjectJson: () => string;
  importProjectJson: (jsonStr: string) => void;
  addQueueJob: (job: Omit<QueueJob, 'id' | 'createdAt'>) => void;
  toggleQueueTm: (id: string) => void;
  advanceQueueStatus: (id: string) => void;
  removeQueueJob: (id: string) => void;
}

function makeInitialHistory(): HistoryEntry {
  return {
    id: uid('h'),
    label: initialIsAdmin ? 'Start: Nordic Adventshaus' : 'Start: Freie Bauplatte',
    time: nowTime(),
    platesJson: JSON.stringify(initialPlates),
    activePlateId: firstPlateId,
    selectedIds: initialBuilt.objects[0] ? [initialBuilt.objects[0].id] : [],
    amsSlots: initialBuilt.amsSlots ? [...initialBuilt.amsSlots] : [...DEFAULT_AMS_SLOTS],
  };
}

let toastSeq = 1;

export const useStudioStore = create<StudioState>((set, get) => {
  const mutateActiveObjects = (fn: (objs: SceneObject[]) => SceneObject[]) => {
    const st = get();
    const plates = st.plates.map((p) => (p.id === st.activePlateId ? { ...p, objects: fn(p.objects) } : p));
    set({ plates });
    scheduleAutoSave({
      isAdmin: st.isAdmin,
      projectTitle: get().projectTitle,
      plates,
      activePlateId: st.activePlateId,
      amsSlots: st.amsSlots,
      slicer: st.slicer,
    });
  };

  return {
    isAdmin: initialIsAdmin,
    setAdminUnlocked: (unlocked) => {
      if (unlocked) {
        set({ isAdmin: true });
        get().notify('Inhaber-Bereich freigeschaltet (2.028 Vorlagen & PRO-CAD aktiv)');
      } else {
        lockAdminSession();
        const st = get();
        const mustClear = !isCustomerAllowedPreset(st.activePresetId);
        const nextPlates: BuildPlate[] = mustClear
          ? [{ id: firstPlateId, name: 'Platte 1', objects: [] }]
          : [st.plates.find((p) => p.id === st.activePlateId) || st.plates[0]];
        document.documentElement.dataset.theme = 'hybrid';
        set({
          isAdmin: false,
          appMode: 'customer',
          theme: 'hybrid',
          workspace: st.workspace === 'cad' || st.workspace === 'sculpt' || st.workspace === 'print' ? 'design' : st.workspace,
          inspectorTab: st.inspectorTab === 'cad' || st.inspectorTab === 'print' ? 'form' : st.inspectorTab,
          toolMode: st.toolMode === 'sculpt' || st.toolMode === 'stamp' ? 'move' : st.toolMode,
          shadeMode: st.shadeMode === 'xray' || st.shadeMode === 'zebra' || st.shadeMode === 'overhang' ? 'pbr' : st.shadeMode,
          slicerOpen: false,
          slicePct: 100,
          activePresetId: mustClear ? 'empty' : st.activePresetId,
          projectTitle: mustClear ? 'Mein Wunsch-Design' : st.projectTitle,
          plates: nextPlates,
          activePlateId: nextPlates[0].id,
          selectedIds: [],
        });
        if (mustClear) get().triggerAutoFrame();
        get().notify('Inhaber-Bereich gesperrt — Kunden-Ansicht aktiv');
      }
    },

    appMode: 'customer',
    theme: 'hybrid',
    workspace: 'design',
    inspectorTab: 'form',
    activePresetId: initialPresetId,
    projectTitle: initialBuilt.title,
    leftOpen: true,
    rightOpen: true,
    zenMode: false,

    plates: initialPlates,
    activePlateId: firstPlateId,
    selectedIds: initialBuilt.objects[0] ? [initialBuilt.objects[0].id] : [],
    amsSlots: initialBuilt.amsSlots ? [...initialBuilt.amsSlots] : [...DEFAULT_AMS_SLOTS],
    recentColors: ['#9c714c', '#efeae2', '#a8335e', '#d3b277', '#789e90', '#1d6f5b', '#c91872'],
    lockRatio: true,

    toolMode: 'move',
    shadeMode: 'pbr',
    wireframe: false,
    turntable: false,
    ortho: false,
    snapMm: 5,
    slicePct: 100,
    slicerOpen: false,
    cutRatio: 0.5,
    hollowWall: 3.2,
    wasmStatus: 'loading',
    busyLabel: null,
    frameTrigger: 1,

    sculpt: { brush: 'inflate', radius: 14, strength: 0.5, symmetry: 'none' },
    stamp: {
      kind: 'svg',
      svgId: 'star',
      numVal: 1,
      autoInc: true,
      text: 'J',
      sizeMm: 18,
      depthMm: 3.2,
      asHole: false,
      filamentId: 'gold',
    },

    slicer: {
      printerId: 'x2d',
      materialType: 'PLA',
      nozzleMm: 0.4,
      layerHeight: 0.16,
      infillPct: 20,
      infillPattern: 'gyroid',
      wallLoops: 3,
      supportMode: 'none',
      adhesion: 'skirt',
      marginMul: 1.0,
    },

    lighting: {
      azimuth: 42,
      elevation: 54,
      exposure: 1.06,
      envIntensity: 0.96,
      shadowSoftness: 0.9,
      fov: 34,
      showGrid: true,
      showCage: false,
      showDims: true,
      layerLines: false,
    },

    history: [makeInitialHistory()],
    histIdx: 0,
    toast: null,
    queue: loadInitialQueue(),

    getActivePlate: () => {
      const st = get();
      return st.plates.find((p) => p.id === st.activePlateId) || st.plates[0];
    },

    getSelectedObjects: () => {
      const st = get();
      const pl = st.getActivePlate();
      const setIds = new Set(st.selectedIds);
      return pl.objects.filter((o) => setIds.has(o.id));
    },

    setAppMode: (mode) => {
      if (mode === 'pro' && !get().isAdmin) {
        get().notify('Jenny PRO ist nur für Admins / Inhaber freigeschaltet');
        return;
      }
      // Kombi 3+2 signature: Kunden-Modus = Maker Hybrid (Entwurf 3), Jenny PRO = Graphit PRO (Entwurf 2)!
      const nextTheme: ThemeMode = mode === 'pro' ? 'graphite' : 'hybrid';
      document.documentElement.dataset.theme = nextTheme;
      set({
        appMode: mode,
        theme: nextTheme,
        leftOpen: true,
        rightOpen: true,
        zenMode: false,
        workspace: mode === 'customer' ? 'design' : get().workspace,
      });
      get().notify(mode === 'pro' ? 'Jenny PRO Workstation aktiviert (Graphit PRO)' : 'Kunden-Modus aktiviert (einfach & geführt)');
    },

    setTheme: (theme) => {
      document.documentElement.dataset.theme = theme;
      set({ theme });
    },

    setWorkspace: (ws) => {
      if (!get().isAdmin && (ws === 'cad' || ws === 'sculpt' || ws === 'print')) {
        get().notify('Dieser Bereich ist nur für Admins / Inhaber verfügbar');
        return;
      }
      const patch: Partial<StudioState> = { workspace: ws, leftOpen: true, zenMode: false };
      if (ws === 'sculpt') { patch.toolMode = 'sculpt'; patch.inspectorTab = 'cad'; }
      else if (ws === 'print') { patch.inspectorTab = 'print'; patch.toolMode = 'orbit'; }
      else if (ws === 'cad') { patch.inspectorTab = 'cad'; if (get().toolMode === 'sculpt') patch.toolMode = 'move'; }
      else if (ws === 'text') { patch.inspectorTab = 'form'; if (get().toolMode === 'sculpt') patch.toolMode = 'move'; }
      else { if (get().toolMode === 'sculpt') patch.toolMode = 'move'; }
      set(patch);
    },

    setInspectorTab: (tab) => {
      if (!get().isAdmin && (tab === 'cad' || tab === 'print')) return;
      set({ inspectorTab: tab, rightOpen: true });
    },
    setProjectTitle: (projectTitle) => {
      set({ projectTitle });
      scheduleAutoSave({ ...get(), projectTitle });
    },
    setLeftOpen: (leftOpen) => set({ leftOpen }),
    setRightOpen: (rightOpen) => set({ rightOpen }),
    toggleZen: (force) => {
      const next = typeof force === 'boolean' ? force : !get().zenMode;
      set({ zenMode: next });
      if (next) get().notify('Zen-Fokusmodus aktiv — Tab oder Esc beendet ihn');
    },

    setToolMode: (toolMode) => {
      if (!get().isAdmin && (toolMode === 'sculpt' || toolMode === 'stamp')) {
        get().notify('Dieses Werkzeug ist nur für Admins / Inhaber verfügbar');
        return;
      }
      set({ toolMode });
      if (toolMode === 'sculpt') get().notify('3D-Pinsel aktiv — direkt über das Modell ziehen');
      else if (toolMode === 'measure') get().notify('3D-Lineal aktiv — 2 Punkte am Modell anklicken');
    },
    setShadeMode: (shadeMode) => {
      if (!get().isAdmin && (shadeMode === 'xray' || shadeMode === 'zebra' || shadeMode === 'overhang')) return;
      set({ shadeMode });
    },
    toggleWireframe: () => set((s) => ({ wireframe: !s.wireframe })),
    toggleTurntable: () => set((s) => ({ turntable: !s.turntable })),
    toggleOrtho: () => {
      const next = !get().ortho;
      set({ ortho: next });
      get().notify(next ? 'Orthografische CAD-Kamera (maßhaltig)' : 'Perspektivische Studio-Kamera');
    },
    setSnapMm: (snapMm) => {
      set({ snapMm });
      get().notify(snapMm > 0 ? `Raster-Fang: ${snapMm} mm` : 'Freies Verschieben (ohne Raster)');
    },
    setSlicePct: (slicePct) => set({ slicePct }),
    toggleSlicerOpen: () => set((s) => ({ slicerOpen: !s.slicerOpen, slicePct: !s.slicerOpen ? 68 : 100 })),
    setCutRatio: (cutRatio) => set({ cutRatio }),
    setHollowWall: (hollowWall) => set({ hollowWall }),
    setLockRatio: (lockRatio) => set({ lockRatio }),
    setWasmStatus: (wasmStatus) => set({ wasmStatus }),
    setSculpt: (patch) => set((s) => ({ sculpt: { ...s.sculpt, ...patch } })),
    setStamp: (patch) => set((s) => ({ stamp: { ...s.stamp, ...patch } })),
    setSlicer: (patch) => {
      const next = { ...get().slicer, ...patch };
      set({ slicer: next });
      if (patch.printerId) {
        const p = PRINTER_MAP[patch.printerId];
        if (p) get().notify(`Drucker gewechselt: ${p.name} (${p.w}×${p.d}×${p.h} mm)`);
      }
      scheduleAutoSave({ ...get(), slicer: next });
    },
    setLighting: (patch) => set((s) => ({ lighting: { ...s.lighting, ...patch } })),
    triggerAutoFrame: () => set((s) => ({ frameTrigger: s.frameTrigger + 1 })),
    notify: (text) => set({ toast: { id: toastSeq++, text } }),

    pushHistory: (label) => {
      const st = get();
      const entry: HistoryEntry = {
        id: uid('h'),
        label,
        time: nowTime(),
        platesJson: JSON.stringify(st.plates),
        activePlateId: st.activePlateId,
        selectedIds: [...st.selectedIds],
        amsSlots: [...st.amsSlots],
      };
      const sliced = st.history.slice(0, st.histIdx + 1);
      sliced.push(entry);
      if (sliced.length > 40) sliced.shift();
      set({ history: sliced, histIdx: sliced.length - 1 });
    },

    undo: () => {
      const st = get();
      if (st.histIdx > 0) st.restoreHistory(st.histIdx - 1);
    },
    redo: () => {
      const st = get();
      if (st.histIdx < st.history.length - 1) st.restoreHistory(st.histIdx + 1);
    },
    restoreHistory: (idx) => {
      const st = get();
      const h = st.history[idx];
      if (!h) return;
      try {
        const plates: BuildPlate[] = JSON.parse(h.platesJson);
        set({
          plates,
          activePlateId: h.activePlateId,
          selectedIds: [...h.selectedIds],
          amsSlots: [...h.amsSlots],
          histIdx: idx,
        });
      } catch { /* ignore */ }
    },

    restoreAutoSave: () => {
      try {
        const key = get().isAdmin ? AUTOSAVE_KEY : AUTOSAVE_CUSTOMER_KEY;
        const raw = localStorage.getItem(key);
        if (!raw) { get().notify('Kein lokaler Auto-Save gefunden'); return false; }
        const d = JSON.parse(raw);
        if (!Array.isArray(d.plates) || !d.plates.length) return false;
        set({
          projectTitle: d.projectTitle || 'Wiederhergestellt',
          plates: d.plates,
          activePlateId: d.activePlateId || d.plates[0].id,
          amsSlots: Array.isArray(d.amsSlots) ? d.amsSlots : [...DEFAULT_AMS_SLOTS],
          slicer: d.slicer ? { ...get().slicer, ...d.slicer } : get().slicer,
          selectedIds: d.plates[0]?.objects?.[0] ? [d.plates[0].objects[0].id] : [],
        });
        get().pushHistory('Auto-Save geladen');
        get().triggerAutoFrame();
        get().notify(`Auto-Save (${d.savedAt || 'lokal'}) wiederhergestellt`);
        return true;
      } catch {
        get().notify('Auto-Save konnte nicht geladen werden');
        return false;
      }
    },

    // Multi-Build-Plates
    selectPlate: (id) => {
      const pl = get().plates.find((p) => p.id === id);
      if (!pl) return;
      set({ activePlateId: id, selectedIds: pl.objects[0] ? [pl.objects[0].id] : [] });
      get().triggerAutoFrame();
    },
    addPlate: (name) => {
      const st = get();
      const id = uid('plate');
      const label = name || `Platte ${st.plates.length + 1}`;
      set({ plates: [...st.plates, { id, name: label, objects: [] }], activePlateId: id, selectedIds: [] });
      get().pushHistory(`+ ${label}`);
      get().notify(`${label} angelegt`);
    },
    duplicatePlate: (id) => {
      const st = get();
      const src = st.plates.find((p) => p.id === id);
      if (!src) return;
      const copyObjs: SceneObject[] = JSON.parse(JSON.stringify(src.objects)).map((o: SceneObject) => ({ ...o, id: uid('dup') }));
      const newId = uid('plate');
      const label = `Platte ${st.plates.length + 1}`;
      set({ plates: [...st.plates, { id: newId, name: label, objects: copyObjs }], activePlateId: newId, selectedIds: copyObjs[0] ? [copyObjs[0].id] : [] });
      get().pushHistory(`${src.name} dupliziert`);
      get().notify(`${label} als Kopie erstellt`);
    },
    deletePlate: (id) => {
      const st = get();
      if (st.plates.length <= 1) { get().notify('Mindestens eine Bauplatte muss bleiben'); return; }
      const next = st.plates.filter((p) => p.id !== id);
      const nextActive = st.activePlateId === id ? next[0].id : st.activePlateId;
      set({ plates: next, activePlateId: nextActive, selectedIds: [] });
      get().pushHistory('Platte gelöscht');
      get().notify('Bauplatte entfernt');
    },
    splitActivePlateByColor: () => {
      const st = get();
      const cur = st.getActivePlate();
      const printable = cur.objects.filter((o) => o.visible && !o.isHole);
      if (!printable.length) { get().notify('Keine druckbaren Teile auf der Platte'); return; }
      const groups = new Map<string, SceneObject[]>();
      for (const o of printable) {
        const fid = o.amsSlot !== null && o.amsSlot !== undefined && st.amsSlots[o.amsSlot] ? st.amsSlots[o.amsSlot] : o.filamentId;
        const key = o.customHex || fid;
        const list = groups.get(key) || [];
        list.push(JSON.parse(JSON.stringify(o)));
        groups.set(key, list);
      }
      if (groups.size <= 1) { get().notify('Alle Teile nutzen bereits dieselbe Farbe'); return; }
      const newPlates: BuildPlate[] = [];
      let idx = 1;
      for (const [key, objs] of groups.entries()) {
        const filName = FILAMENT_MAP[key]?.short || key.toUpperCase();
        newPlates.push({
          id: uid('plate'),
          name: `P${idx++} · ${filName}`,
          objects: autoArrangePlate(objs, 10),
        });
      }
      set({
        plates: newPlates,
        activePlateId: newPlates[0].id,
        selectedIds: newPlates[0].objects[0] ? [newPlates[0].objects[0].id] : [],
      });
      get().pushHistory(`Auf ${newPlates.length} Farb-Platten getrennt`);
      get().triggerAutoFrame();
      get().notify(`Automatisch auf ${newPlates.length} Farb-Platten verteilt (0 AMS-Wechsel!)`);
    },

    // AMS Slots
    setAmsSlotFilament: (slotIdx, filId) => {
      const slots = [...get().amsSlots];
      slots[slotIdx] = filId;
      set({ amsSlots: slots });
      get().pushHistory(`AMS Slot ${slotIdx + 1}: ${FILAMENT_MAP[filId]?.short || filId}`);
      scheduleAutoSave({ ...get(), amsSlots: slots });
    },
    assignAmsSlotToSelected: (slotIdx) => {
      const st = get();
      const sel = new Set(st.selectedIds);
      if (!sel.size) { get().notify('Zuerst ein 3D-Objekt auswählen'); return; }
      const filId = st.amsSlots[slotIdx] || 'pearl';
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          sel.has(o.id)
            ? { ...o, amsSlot: slotIdx, filamentId: filId, customHex: null, dualHex: null, customFinish: null }
            : o,
        ),
      );
      get().pushHistory(`AMS Slot ${slotIdx + 1} zugewiesen`);
      get().notify(`AMS Slot ${slotIdx + 1} (${FILAMENT_MAP[filId]?.short || filId}) zugewiesen`);
    },

    // Selection
    selectObject: (id, additive = false) => {
      if (!id) { set({ selectedIds: [] }); return; }
      const cur = get().getActivePlate().objects;
      const target = cur.find((o) => o.id === id);
      const groupIds = target?.groupId
        ? cur.filter((o) => o.groupId === target.groupId).map((o) => o.id)
        : [id];
      if (additive) {
        const s = new Set(get().selectedIds);
        if (s.has(id)) groupIds.forEach((g) => s.delete(g));
        else groupIds.forEach((g) => s.add(g));
        set({ selectedIds: Array.from(s) });
      } else {
        set({ selectedIds: groupIds });
      }
    },
    selectAll: () => {
      const ids = get().getActivePlate().objects.filter((o) => o.visible).map((o) => o.id);
      set({ selectedIds: ids });
    },

    // Presets & Add Objects
    loadPreset: (presetId) => {
      const st = get();
      if (!st.isAdmin && !isCustomerAllowedPreset(presetId)) {
        st.notify('Fertige Atelier-Designs sind nur für Admins / Inhaber im 3D-Studio verfügbar');
        return;
      }
      const built = buildPreset(presetId);
      const plates = st.plates.map((p) => (p.id === st.activePlateId ? { ...p, objects: built.objects } : p));
      set({
        activePresetId: presetId,
        projectTitle: built.title,
        plates,
        amsSlots: built.amsSlots ? [...built.amsSlots] : st.amsSlots,
        selectedIds: built.objects[0] ? [built.objects[0].id] : [],
        slicerOpen: false,
        slicePct: 100,
      });
      get().pushHistory(`Vorlage: ${built.title}`);
      get().triggerAutoFrame();
      get().notify(
        built.objects.length
          ? `${built.title} geladen (${built.objects.length} Teile)`
          : `${built.title} — starte mit Grundformen, Text, Foto oder Skizze`,
      );
    },

    rebuildAdvent: (patch) => {
      const objs = get().getActivePlate().objects;
      const base = objs.find((o) => o.assemblyTag === 'adventskalender');
      const curCfg = (base?.assemblyCfg || { style: 'haus', count: 4, openPct: 12, cellW: 52, depth: 68, ledGlow: true }) as Record<string, number | string | boolean>;
      const nextCfg = { ...curCfg, ...patch };
      if (patch.style && patch.style !== curCfg.style) {
        nextCfg.count = patch.style === 'haus' ? 4 : 24;
        nextCfg.cellW = patch.style === 'haus' ? 52 : 26;
        nextCfg.depth = patch.style === 'haus' ? 68 : 48;
      }
      if (patch.count !== undefined && nextCfg.style === 'haus') {
        nextCfg.cellW = Number(patch.count) === 24 ? 27 : Number(patch.count) === 12 ? 34 : 52;
        nextCfg.depth = Number(patch.count) === 24 ? 46 : 68;
      }
      const rebuilt = rebuildAdventAssembly(nextCfg);
      const others = objs.filter((o) => o.assemblyTag !== 'adventskalender');
      mutateActiveObjects(() => [...rebuilt, ...others]);
      set({ selectedIds: rebuilt[0] ? [rebuilt[0].id] : [] });
      get().pushHistory(`Adventskalender (${nextCfg.style}, ${nextCfg.count} Fächer)`);
    },

    addShape: (kind, isHole = false) => {
      const def = SHAPE_DEFS.find((s) => s.kind === kind && !!s.isHole === !!isHole) || SHAPE_DEFS.find((s) => s.kind === kind);
      const existing = get().getActivePlate().objects.length;
      const offset = existing > 0 ? ((existing % 4) - 1.5) * 24 : 0;
      const obj = makeObj({
        name: isHole ? `Loch: ${def?.name.replace(/^Loch-/, '') || kind}` : (def?.name || kind),
        kind,
        params: { ...(def?.params || { w: 50, d: 50, h: 40 }) },
        filamentId: isHole ? 'magenta' : (def?.defaultFilament || 'pearl'),
        isHole,
        pos: [existing > 0 ? offset : 0, existing > 0 ? (Math.floor(existing / 4) % 3) * 20 : 0, 0],
      });
      mutateActiveObjects((objs) => [...objs, obj]);
      set({ selectedIds: [obj.id], rightOpen: true });
      get().pushHistory(`+ ${obj.name}`);
      get().notify(isHole ? `${obj.name} eingefügt — zum Ausschneiden „Boolean Schnitt“ wählen` : `${obj.name} hinzugefügt`);
    },

    addText3D: (opts) => {
      const blocked = findBlockedBrand(opts.text);
      if (blocked) return blocked;
      const clean = (opts.text || 'JENNY').trim().slice(0, 28) || 'JENNY';
      const obj = makeObj({
        name: `3D-Text „${clean.slice(0, 14)}“`,
        kind: 'text3d',
        params: {
          text: clean,
          font: opts.font,
          size: opts.size,
          depth: opts.depth,
          bevel: opts.bevel,
          arcRadius: opts.arcRadius,
          standing: opts.standing,
        },
        filamentId: opts.filamentId || 'gold',
        pos: [0, 32, 0],
      });
      mutateActiveObjects((objs) => [...objs, obj]);
      set({ selectedIds: [obj.id], rightOpen: true });
      get().pushHistory(`+ Text „${clean}“`);
      get().notify(`3D-Schriftzug „${clean}“ erstellt`);
      return null;
    },

    addSvg3D: (opts) => {
      const obj = makeObj({
        name: `SVG: ${opts.name}`,
        kind: 'svg3d',
        svgSource: opts.svg,
        params: { sizeMm: opts.sizeMm, height: opts.height, bevel: opts.bevel, mode: opts.mode },
        filamentId: opts.filamentId || 'gold',
        pos: [0, 0, 0],
      });
      mutateActiveObjects((objs) => [...objs, obj]);
      set({ selectedIds: [obj.id], rightOpen: true });
      get().pushHistory(`+ SVG ${opts.name}`);
      get().notify(`Vektor-3D „${opts.name}“ erstellt`);
    },

    addImportedMesh: (name, mesh) => {
      const obj = makeObj({
        name,
        kind: 'mesh-baked',
        bakedMesh: mesh,
        filamentId: 'pearl',
        pos: [0, 0, 0],
        cadOps: [{ id: uid('op'), label: `Import: ${name}`, type: 'import' }],
      });
      mutateActiveObjects((objs) => [...objs, obj]);
      set({ selectedIds: [obj.id], rightOpen: true });
      get().pushHistory(`Import: ${name}`);
      get().triggerAutoFrame();
      get().notify(`${name} importiert (${Math.floor(mesh.positions.length / 9).toLocaleString('de-DE')} Dreiecke)`);
    },

    addGeneratedMesh: (opts) => {
      const obj = makeObj({
        name: opts.name,
        kind: 'mesh-baked',
        bakedMesh: opts.mesh,
        filamentId: opts.filamentId || 'pearl',
        isHole: !!opts.isHole,
        emissiveHex: opts.emissiveHex ?? null,
        emissiveIntensity: opts.emissiveIntensity ?? 0,
        pos: [0, 0, 0],
        cadOps: [{ id: uid('op'), label: opts.opLabel, type: opts.opType, detail: opts.opDetail }],
      });
      mutateActiveObjects((objs) => [...objs, obj]);
      set({ selectedIds: [obj.id], rightOpen: true });
      get().pushHistory(`+ ${opts.name}`);
      get().triggerAutoFrame();
      get().notify(`${opts.name} erstellt (${Math.floor(opts.mesh.positions.length / 9).toLocaleString('de-DE')} Tris)`);
    },

    stampOnSurface: (worldPt, worldNormal, hitObjId) => {
      const st = get();
      const cfg = st.stamp;
      if (cfg.kind === 'text') {
        const blocked = findBlockedBrand(cfg.text);
        if (blocked) {
          st.notify(`Markenschutz: „${blocked}“ blockiert`);
          return;
        }
      }

      // Compute right-handed upright orientation matrix aligning local +Y to worldNormal
      const n = new THREE.Vector3(worldNormal[0], worldNormal[1], worldNormal[2]).normalize();
      const refUp = Math.abs(n.y) > 0.92 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(refUp, n).normalize();
      const up = new THREE.Vector3().crossVectors(n, right).normalize();
      const basis = new THREE.Matrix4().makeBasis(right, n, up.clone().negate());
      const euler = new THREE.Euler().setFromRotationMatrix(basis, 'YXZ');
      const rot: [number, number, number] = [
        Number(THREE.MathUtils.radToDeg(euler.x).toFixed(1)),
        Number(THREE.MathUtils.radToDeg(euler.z).toFixed(1)),
        Number(THREE.MathUtils.radToDeg(euler.y).toFixed(1)),
      ];

      const embed = cfg.asHole ? -Math.max(1.6, cfg.depthMm * 0.72) : -0.6;
      const p = new THREE.Vector3(worldPt[0], worldPt[1], worldPt[2]).addScaledVector(n, embed);
      // Convert Three.js Y-up (x, y, z) -> CAD Z-up [x, y_depth, z_height]
      const pos: [number, number, number] = [
        Number(p.x.toFixed(1)),
        Number(p.z.toFixed(1)),
        Number(p.y.toFixed(1)),
      ];

      const hostName = st.getActivePlate().objects.find((o) => o.id === hitObjId)?.name || 'Fläche';
      let stamped: SceneObject;
      if (cfg.kind === 'svg') {
        const motif = BUILTIN_SVGS.find((m) => m.id === cfg.svgId) || BUILTIN_SVGS[1];
        stamped = makeObj({
          name: `Stempel: ${motif.name}`,
          kind: 'svg3d',
          svgSource: motif.svg,
          params: { sizeMm: cfg.sizeMm, height: cfg.depthMm, bevel: cfg.asHole ? 0 : 0.35, mode: 'solid' },
          filamentId: cfg.asHole ? 'magenta' : cfg.filamentId,
          isHole: cfg.asHole,
          pos,
          rot,
          cadOps: [{ id: uid('op'), label: `Stempel auf ${hostName.slice(0, 14)}`, type: 'stamp', detail: `Ø${cfg.sizeMm}` }],
        });
      } else {
        const labelText = cfg.kind === 'number' ? String(cfg.numVal) : (cfg.text.trim() || 'J');
        stamped = makeObj({
          name: cfg.kind === 'number' ? `Zahl „${labelText}“` : `Stempel „${labelText}“`,
          kind: 'text3d',
          params: {
            text: labelText,
            font: 'helvetiker_bold',
            size: Math.max(5, Math.round(cfg.sizeMm * 0.68)),
            depth: cfg.depthMm,
            bevel: cfg.asHole ? 0 : 0.3,
            arcRadius: 0,
            standing: false,
          },
          filamentId: cfg.asHole ? 'magenta' : cfg.filamentId,
          isHole: cfg.asHole,
          pos,
          rot,
          cadOps: [{ id: uid('op'), label: `Stempel „${labelText}“`, type: 'stamp', detail: cfg.asHole ? 'Loch' : 'Relief' }],
        });
      }

      mutateActiveObjects((objs) => [...objs, stamped]);
      if (cfg.kind === 'number' && cfg.autoInc) {
        set((s) => ({
          selectedIds: [stamped.id],
          stamp: { ...s.stamp, numVal: s.stamp.numVal >= 99 ? 1 : s.stamp.numVal + 1 },
        }));
      } else {
        set({ selectedIds: [stamped.id] });
      }
      get().pushHistory(`Stempel: ${stamped.name}`);
      get().notify(`${stamped.name} auf Fläche gestempelt${cfg.asHole ? ' (als Loch)' : ''}`);
    },

    loadSharedProject: (data) => {
      if (!get().isAdmin) return;
      if (!Array.isArray(data.plates) || !data.plates.length) return;
      const validActive = data.plates.find((p) => p.id === data.activePlateId)?.id || data.plates[0].id;
      const firstObj = data.plates.find((p) => p.id === validActive)?.objects?.[0]?.id;
      set({
        projectTitle: data.projectTitle || 'Geteiltes Projekt',
        plates: data.plates,
        activePlateId: validActive,
        amsSlots: data.amsSlots.length >= 4 ? data.amsSlots.slice(0, 4) : get().amsSlots,
        slicer: data.slicer ? { ...get().slicer, ...data.slicer } : get().slicer,
        selectedIds: firstObj ? [firstObj] : [],
      });
      get().pushHistory('Geteilten Link geladen');
      get().triggerAutoFrame();
      get().notify(`Geteiltes Projekt „${data.projectTitle}“ geladen`);
    },

    clearActivePlate: () => {
      mutateActiveObjects(() => []);
      set({ selectedIds: [], activePresetId: 'empty' });
      get().pushHistory('Platte geleert');
      get().notify('Aktive Bauplatte geleert');
    },

    commitTransform: (id, pos, rot, scale) => {
      mutateActiveObjects((objs) => objs.map((o) => (o.id === id ? { ...o, pos, rot, scale } : o)));
      get().pushHistory('Transform');
    },

    commitSculpt: (id, positions, normals) => {
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          o.id === id
            ? {
                ...o,
                kind: 'mesh-baked',
                mods: defaultMods(),
                bakedMesh: { positions, normals },
                cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: `3D-Pinsel (${get().sculpt.brush})`, type: 'sculpt' }],
              }
            : o,
        ),
      );
      get().pushHistory('3D-Pinsel Sculpt');
    },

    updateSelected: (patch, historyLabel) => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) => objs.map((o) => (sel.has(o.id) ? { ...o, ...patch } : o)));
      if (historyLabel) get().pushHistory(historyLabel);
    },

    setFilamentForSelected: (filId) => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          sel.has(o.id)
            ? {
                ...o,
                filamentId: filId,
                amsSlot: null,
                customHex: null,
                dualHex: null,
                customFinish: null,
                customRough: null,
                customMetal: null,
                customCoat: null,
                customAlpha: null,
              }
            : o,
        ),
      );
      get().pushHistory(`Filament: ${FILAMENT_MAP[filId]?.short || filId}`);
    },

    setCustomHexForSelected: (hex, commit = false) => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) => (sel.has(o.id) ? { ...o, customHex: hex, amsSlot: null } : o)),
      );
      if (commit) {
        const norm = hex.toLowerCase();
        set((s) => ({ recentColors: [norm, ...s.recentColors.filter((c) => c.toLowerCase() !== norm)].slice(0, 8) }));
        get().pushHistory(`Farbe ${hex.toUpperCase()}`);
      }
    },

    setFinishForSelected: (fin) => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          sel.has(o.id)
            ? { ...o, customFinish: fin, customRough: null, customMetal: null, customCoat: null, customAlpha: null }
            : o,
        ),
      );
      get().pushHistory(`Finish: ${fin}`);
    },

    resetPbrForSelected: () => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          sel.has(o.id)
            ? { ...o, customRough: null, customMetal: null, customCoat: null, customAlpha: null, dualHex: null, customFinish: null, dualAngle: 25 }
            : o,
        ),
      );
      get().pushHistory('Shader Reset');
      get().notify('PBR-Shader auf Filament-Standard zurückgesetzt');
    },

    updateParam: (key, val, record = false) => {
      const pid = get().selectedIds[0];
      if (!pid) return;
      if (key === 'text' && typeof val === 'string') {
        const blocked = findBlockedBrand(val);
        if (blocked) { get().notify(`Markenschutz: „${blocked}“ blockiert`); return; }
      }
      mutateActiveObjects((objs) =>
        objs.map((o) => (o.id === pid ? { ...o, params: { ...o.params, [key]: val } } : o)),
      );
      if (record) get().pushHistory(`Parameter: ${key}`);
    },

    updateMod: (key, val, record = false) => {
      const pid = get().selectedIds[0];
      if (!pid) return;
      mutateActiveObjects((objs) =>
        objs.map((o) => (o.id === pid ? { ...o, mods: { ...o.mods, [key]: val } } : o)),
      );
      if (record) get().pushHistory(`Deformer: ${key}`);
    },

    applyStylePreset: (presetId) => {
      const pre = STYLE_PRESETS.find((s) => s.id === presetId);
      const sel = new Set(get().selectedIds);
      if (!pre || !sel.size) { get().notify('Zuerst ein 3D-Objekt auswählen'); return; }
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          sel.has(o.id)
            ? {
                ...o,
                mods: { ...defaultMods(), ...pre.mods },
                cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: `Stil: ${pre.title}`, type: 'modifier' }],
              }
            : o,
        ),
      );
      get().pushHistory(`Stil: ${pre.title}`);
      get().notify(`Form-Stil „${pre.title}“ angewendet`);
    },

    resetMods: () => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) => objs.map((o) => (sel.has(o.id) ? { ...o, mods: defaultMods() } : o)));
      get().pushHistory('Verformungen Reset');
      get().notify('Alle Live-Verformungen zurückgesetzt');
    },

    applyExactDim: (axis, targetMm) => {
      if (!Number.isFinite(targetMm) || targetMm < 1) return;
      const targets = get().getSelectedObjects();
      if (!targets.length) return;
      const curD = getObjectWorldDims(targets[0]);
      const cur = axis === 0 ? curD.w : axis === 1 ? curD.d : curD.h;
      if (cur < 0.1 || Math.abs(targetMm - cur) < 0.05) return;
      const f = targetMm / cur;
      const lock = get().lockRatio;
      const sel = new Set(get().selectedIds);
      mutateActiveObjects((objs) =>
        objs.map((o) => {
          if (!sel.has(o.id)) return o;
          const nextScale: [number, number, number] = lock
            ? [Number((o.scale[0] * f).toFixed(4)), Number((o.scale[1] * f).toFixed(4)), Number((o.scale[2] * f).toFixed(4))]
            : [
                axis === 0 ? Number((o.scale[0] * f).toFixed(4)) : o.scale[0],
                axis === 1 ? Number((o.scale[1] * f).toFixed(4)) : o.scale[1],
                axis === 2 ? Number((o.scale[2] * f).toFixed(4)) : o.scale[2],
              ];
          return { ...o, scale: nextScale };
        }),
      );
      get().pushHistory(`Maß ${targetMm} mm`);
    },

    scaleSelectedMul: (factor) => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          sel.has(o.id)
            ? { ...o, scale: [Number((o.scale[0] * factor).toFixed(4)), Number((o.scale[1] * factor).toFixed(4)), Number((o.scale[2] * factor).toFixed(4))] }
            : o,
        ),
      );
      get().pushHistory(`Skaliert ×${factor}`);
    },

    fitSelectedToBed: () => {
      const targets = get().getSelectedObjects();
      if (!targets.length) return;
      const pr = PRINTER_MAP[get().slicer.printerId] || PRINTER_MAP.x2d;
      const maxSpan = Math.min(pr.w, pr.d) - 18;
      let maxCur = 1;
      for (const o of targets) {
        const d = getObjectWorldDims(o);
        maxCur = Math.max(maxCur, d.w, d.d, d.h);
      }
      const f = maxSpan / maxCur;
      const sel = new Set(get().selectedIds);
      mutateActiveObjects((objs) =>
        objs.map((o) =>
          sel.has(o.id)
            ? {
                ...o,
                scale: [Number((o.scale[0] * f).toFixed(4)), Number((o.scale[1] * f).toFixed(4)), Number((o.scale[2] * f).toFixed(4))],
                pos: [Number((o.pos[0] * f).toFixed(1)), Number((o.pos[1] * f).toFixed(1)), 0],
              }
            : o,
        ),
      );
      get().pushHistory(`Fit ${maxSpan} mm`);
      get().notify(`Auf ${maxSpan} mm (${pr.short}) eingepasst`);
    },

    rotateQuick: (spec) => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) => {
          if (!sel.has(o.id)) return o;
          if (spec === 'reset') return { ...o, rot: [0, 0, 0] };
          const [ax, degStr] = spec.split(':');
          const deg = Number(degStr) || 0;
          const r: [number, number, number] = [...o.rot];
          const idx = ax === 'x' ? 0 : ax === 'y' ? 1 : 2;
          r[idx] = ((r[idx] + deg) % 360 + 360) % 360;
          return { ...o, rot: r };
        }),
      );
      get().pushHistory('Drehen');
    },

    alignSelected: (mode) => {
      const targets = get().getSelectedObjects();
      if (!targets.length) return;
      const sel = new Set(get().selectedIds);
      if (mode === 'bedZ') {
        mutateActiveObjects((objs) =>
          objs.map((o) => {
            if (!sel.has(o.id)) return o;
            const d = getObjectWorldDims(o);
            return { ...o, pos: [o.pos[0], o.pos[1], Number(Math.max(0, o.pos[2] - d.minY).toFixed(1))] };
          }),
        );
        get().pushHistory('Auf Boden (Z=0)');
        get().notify('Sauber auf Druckbett Z = 0 abgesetzt');
      } else if (mode === 'centerXY') {
        mutateActiveObjects((objs) => objs.map((o) => (sel.has(o.id) ? { ...o, pos: [0, 0, o.pos[2]] } : o)));
        get().pushHistory('Zentriert');
      } else if (mode === 'stackTop') {
        const primary = targets[0];
        const others = get().getActivePlate().objects.filter((o) => o.id !== primary.id && o.visible && !o.isHole);
        if (!others.length) return;
        const maxY = Math.max(...others.map((o) => getObjectWorldDims(o).maxY));
        const pd = getObjectWorldDims(primary);
        mutateActiveObjects((objs) =>
          objs.map((o) => (o.id === primary.id ? { ...o, pos: [o.pos[0], o.pos[1], Number((o.pos[2] + (maxY - pd.minY - 0.2)).toFixed(1))] } : o)),
        );
        get().pushHistory('Oben gestapelt');
      } else if (mode === 'distX') {
        if (targets.length < 3) { get().notify('Mindestens 3 Teile zum Verteilen wählen'); return; }
        const sorted = [...targets].sort((a, b) => a.pos[0] - b.pos[0]);
        const x0 = sorted[0].pos[0], x1 = sorted[sorted.length - 1].pos[0];
        const map = new Map(sorted.map((o, i) => [o.id, Number((x0 + ((x1 - x0) * i) / (sorted.length - 1)).toFixed(1))]));
        mutateActiveObjects((objs) => objs.map((o) => (map.has(o.id) ? { ...o, pos: [map.get(o.id)!, o.pos[1], o.pos[2]] } : o)));
        get().pushHistory('Gleichmäßig verteilt');
      } else {
        const xs = targets.map((o) => o.pos[0]);
        const ys = targets.map((o) => o.pos[1]);
        mutateActiveObjects((objs) =>
          objs.map((o) => {
            if (!sel.has(o.id)) return o;
            if (mode === 'minX') return { ...o, pos: [Math.min(...xs), o.pos[1], o.pos[2]] };
            if (mode === 'maxX') return { ...o, pos: [Math.max(...xs), o.pos[1], o.pos[2]] };
            if (mode === 'minY') return { ...o, pos: [o.pos[0], Math.min(...ys), o.pos[2]] };
            return { ...o, pos: [o.pos[0], Math.max(...ys), o.pos[2]] };
          }),
        );
        get().pushHistory('Ausgerichtet');
      }
    },

    groundAllToBed: () => {
      mutateActiveObjects((objs) =>
        objs.map((o) => {
          if (!o.visible || o.isHole) return o;
          const d = getObjectWorldDims(o);
          return { ...o, pos: [o.pos[0], o.pos[1], Number(Math.max(0, o.pos[2] - d.minY).toFixed(1))] };
        }),
      );
      get().pushHistory('Alle Teile auf Z=0');
      get().notify('Alle Teile sauber auf Z = 0 abgesetzt');
    },

    arrangeActivePlate: () => {
      mutateActiveObjects((objs) => autoArrangePlate(objs, 12));
      get().pushHistory('Auto-Layout');
      get().triggerAutoFrame();
      get().notify('Alle Teile flach & sauber auf dem Druckbett angeordnet');
    },

    duplicateSelected: () => {
      const targets = get().getSelectedObjects();
      if (!targets.length) return;
      const copies: SceneObject[] = targets.map((o) => {
        const c: SceneObject = JSON.parse(JSON.stringify(o));
        c.id = uid('dup');
        c.name = `${o.name} (Kopie)`;
        c.pos = [Number((o.pos[0] + 18).toFixed(1)), Number((o.pos[1] + 14).toFixed(1)), o.pos[2]];
        c.assemblyTag = null;
        return c;
      });
      mutateActiveObjects((objs) => [...objs, ...copies]);
      set({ selectedIds: copies.map((c) => c.id) });
      get().pushHistory('Dupliziert');
      get().notify(`${copies.length} ${copies.length === 1 ? 'Teil' : 'Teile'} dupliziert`);
    },

    deleteSelected: () => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) => objs.filter((o) => !sel.has(o.id)));
      set({ selectedIds: [] });
      get().pushHistory('Gelöscht');
    },

    mirrorSelected: (axis) => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) => {
          if (!sel.has(o.id)) return o;
          const geo = getObjectGeometry(o).clone();
          const pos = geo.getAttribute('position');
          const arr = new Float32Array(pos.count * 3);
          for (let i = 0; i + 2 < pos.count; i += 3) {
            // Flip coordinate & swap winding so normals remain outward!
            const verts = [i, i + 2, i + 1];
            verts.forEach((vi, k) => {
              arr[(i + k) * 3] = axis === 0 ? -pos.getX(vi) : pos.getX(vi);
              arr[(i + k) * 3 + 1] = pos.getY(vi);
              arr[(i + k) * 3 + 2] = axis === 1 ? -pos.getZ(vi) : pos.getZ(vi);
            });
          }
          geo.dispose();
          const mg = new THREE.BufferGeometry();
          mg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
          const clean = normalizeGeometry(mg, false, false);
          invalidateBakedCache(o.id);
          const baked: SerializedMesh = {
            positions: Array.from(clean.getAttribute('position').array as Float32Array),
            normals: Array.from(clean.getAttribute('normal').array as Float32Array),
          };
          clean.dispose();
          return {
            ...o,
            kind: 'mesh-baked',
            mods: defaultMods(),
            bakedMesh: baked,
            cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: `Gespiegelt (${axis === 0 ? 'X' : 'Y'})`, type: 'modifier' }],
          };
        }),
      );
      get().pushHistory(`Gespiegelt (${axis === 0 ? 'X' : 'Y'})`);
      get().notify(`An ${axis === 0 ? 'X' : 'Y'}-Achse gespiegelt`);
    },

    toggleVisible: (id) => {
      mutateActiveObjects((objs) => objs.map((o) => (o.id === id ? { ...o, visible: !o.visible } : o)));
    },

    toggleLockSelected: (id) => {
      const ids = id ? new Set([id]) : new Set(get().selectedIds);
      if (!ids.size) return;
      const first = get().getActivePlate().objects.find((o) => ids.has(o.id));
      const next = !first?.locked;
      mutateActiveObjects((objs) => objs.map((o) => (ids.has(o.id) ? { ...o, locked: next } : o)));
      get().notify(next ? 'Objekt gesperrt' : 'Objekt entsperrt');
    },

    toggleHoleSelected: () => {
      const targets = get().getSelectedObjects();
      if (!targets.length) return;
      const nxt = !targets[0].isHole;
      const sel = new Set(get().selectedIds);
      mutateActiveObjects((objs) => objs.map((o) => (sel.has(o.id) ? { ...o, isHole: nxt } : o)));
      get().pushHistory(nxt ? 'Als Loch markiert' : 'Als Vollkörper');
      get().notify(nxt ? 'Als Schnitt-Körper (Loch) markiert — jetzt „Boolean Schnitt“ klicken' : 'Wieder als Vollkörper markiert');
    },

    toggleGroupSelected: () => {
      const targets = get().getSelectedObjects();
      if (!targets.length) return;
      const allGrouped = targets.every((o) => o.groupId && o.groupId === targets[0].groupId);
      const sel = new Set(get().selectedIds);
      if (allGrouped) {
        mutateActiveObjects((objs) => objs.map((o) => (sel.has(o.id) ? { ...o, groupId: null } : o)));
        get().pushHistory('Gruppe aufgelöst');
        get().notify('Gruppierung aufgelöst');
      } else if (targets.length >= 2) {
        const gid = uid('grp');
        mutateActiveObjects((objs) => objs.map((o) => (sel.has(o.id) ? { ...o, groupId: gid } : o)));
        get().pushHistory(`Gruppe (${targets.length} Teile)`);
        get().notify(`${targets.length} Teile gruppiert`);
      } else {
        get().notify('Shift+Klick für Mehrfachauswahl zum Gruppieren');
      }
    },

    addFunctionalExtra: (extra) => {
      const o = get().getSelectedObjects()[0];
      if (!o) { get().notify('Zuerst ein 3D-Objekt auswählen'); return; }
      const d = getObjectWorldDims(o);
      let ex: SceneObject;
      if (extra === 'plinth') {
        const pw = Math.round(d.w + 16), pd = Math.round(d.d + 16);
        mutateActiveObjects((objs) => objs.map((x) => (x.id === o.id ? { ...x, pos: [x.pos[0], x.pos[1], x.pos[2] + 7.5] } : x)));
        ex = makeObj({ name: 'Atelier-Sockel', kind: 'roundedbox', params: { w: pw, d: pd, h: 8, radius: 5 }, filamentId: 'obsidian', pos: [o.pos[0], o.pos[1], 0] });
      } else if (extra === 'eyelet') {
        ex = makeObj({ name: 'Aufhänge-Öse', kind: 'eyelet', params: { diameter: 18, h: 5 }, filamentId: 'gold', pos: [o.pos[0], o.pos[1], Number((d.maxY - 2).toFixed(1))], rot: [90, 0, 0] });
      } else if (extra === 'magnet') {
        ex = makeObj({ name: 'Loch: Magnet Ø8×3', kind: 'cylinder', params: { diameter: 8.4, topDiameter: 8.4, h: 4.0, segs: 32 }, filamentId: 'magenta', isHole: true, pos: [o.pos[0], o.pos[1], 0] });
      } else if (extra === 'screw') {
        ex = makeObj({ name: 'Loch: Schraube M4', kind: 'cylinder', params: { diameter: 4.6, topDiameter: 4.6, h: Math.max(24, Math.round(d.h + 10)), segs: 28 }, filamentId: 'magenta', isHole: true, pos: [o.pos[0], o.pos[1], 0] });
      } else if (extra === 'drain') {
        ex = makeObj({ name: 'Loch: Ablauf Ø10', kind: 'cylinder', params: { diameter: 10.4, topDiameter: 10.4, h: 18, segs: 32 }, filamentId: 'magenta', isHole: true, pos: [o.pos[0], o.pos[1], 0] });
      } else {
        ex = makeObj({ name: 'Passstift Ø6×14', kind: 'cylinder', params: { diameter: 5.8, topDiameter: 5.4, h: 14, segs: 28 }, filamentId: 'pearl', pos: [o.pos[0], o.pos[1], Number((d.maxY - 2).toFixed(1))] });
      }
      mutateActiveObjects((objs) => [...objs, ex]);
      set({ selectedIds: [ex.id] });
      get().pushHistory(`+ ${ex.name}`);
      get().notify(ex.isHole ? `${ex.name} platziert — „Boolean Schnitt“ zum Ausstanzen klicken` : `${ex.name} angefügt`);
    },

    createLinearArray: (count, gapMm = 12) => {
      const o = get().getSelectedObjects()[0];
      if (!o) { get().notify('Zuerst ein Basis-Objekt auswählen'); return; }
      const d = getObjectWorldDims(o);
      const step = d.w + gapMm;
      const copies: SceneObject[] = [];
      for (let i = 1; i < count; i++) {
        const c: SceneObject = JSON.parse(JSON.stringify(o));
        c.id = uid('arr');
        c.name = `${o.name} #${i + 1}`;
        c.pos = [Number((o.pos[0] + i * step).toFixed(1)), o.pos[1], o.pos[2]];
        copies.push(c);
      }
      mutateActiveObjects((objs) => [...objs, ...copies]);
      set({ selectedIds: [o.id, ...copies.map((c) => c.id)] });
      get().pushHistory(`Reihe (${count}×)`);
      get().notify(`Lineare Reihe mit ${count} Objekten erstellt`);
    },

    createRadialArray: (count, radiusMm = 54) => {
      const o = get().getSelectedObjects()[0];
      if (!o) { get().notify('Zuerst ein Basis-Objekt auswählen'); return; }
      const copies: SceneObject[] = [];
      const cx = o.pos[0], cy = o.pos[1];
      mutateActiveObjects((objs) =>
        objs.map((x) => (x.id === o.id ? { ...x, pos: [Number((cx + radiusMm).toFixed(1)), cy, x.pos[2]] } : x)),
      );
      for (let i = 1; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const c: SceneObject = JSON.parse(JSON.stringify(o));
        c.id = uid('rad');
        c.name = `${o.name} #${i + 1}`;
        c.pos = [Number((cx + Math.cos(ang) * radiusMm).toFixed(1)), Number((cy + Math.sin(ang) * radiusMm).toFixed(1)), o.pos[2]];
        c.rot = [o.rot[0], o.rot[1], Number(((o.rot[2] + (i * 360) / count) % 360).toFixed(1))];
        copies.push(c);
      }
      mutateActiveObjects((objs) => [...objs, ...copies]);
      set({ selectedIds: [o.id, ...copies.map((c) => c.id)] });
      get().pushHistory(`Kreis-Array (${count}×)`);
      get().notify(`Kreis-Array mit ${count} Objekten erstellt`);
    },

    createHelixArray: (count, radiusMm, dzMm) => {
      const o = get().getSelectedObjects()[0];
      if (!o) { get().notify('Zuerst ein Basis-Objekt auswählen'); return; }
      const copies: SceneObject[] = [];
      const cx = o.pos[0], cy = o.pos[1];
      mutateActiveObjects((objs) =>
        objs.map((x) => (x.id === o.id ? { ...x, pos: [Number((cx + radiusMm).toFixed(1)), cy, x.pos[2]] } : x)),
      );
      for (let i = 1; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const c: SceneObject = JSON.parse(JSON.stringify(o));
        c.id = uid('hlx');
        c.name = `${o.name} #${i + 1}`;
        c.pos = [
          Number((cx + Math.cos(ang) * radiusMm).toFixed(1)),
          Number((cy + Math.sin(ang) * radiusMm).toFixed(1)),
          Number((o.pos[2] + i * dzMm).toFixed(1)),
        ];
        c.rot = [o.rot[0], o.rot[1], Number(((o.rot[2] + (i * 360) / count) % 360).toFixed(1))];
        copies.push(c);
      }
      mutateActiveObjects((objs) => [...objs, ...copies]);
      set({ selectedIds: [o.id, ...copies.map((c) => c.id)] });
      get().pushHistory(`Helix-Spirale (${count}×)`);
      get().notify(`3D-Helix-Spirale (${count}×) erstellt`);
    },

    matchSelectedSize: () => {
      const targets = get().getSelectedObjects();
      if (targets.length < 2) { get().notify('Mindestens 2 Teile wählen (Shift+Klick)'); return; }
      const ref = targets[0];
      const rd = getObjectWorldDims(ref);
      const refSpan = Math.max(rd.w, rd.d, rd.h);
      const sel = new Set(get().selectedIds);
      mutateActiveObjects((objs) =>
        objs.map((o) => {
          if (!sel.has(o.id) || o.id === ref.id) return o;
          const d = getObjectWorldDims(o);
          const f = refSpan / Math.max(0.5, d.w, d.d, d.h);
          return { ...o, scale: [Number((o.scale[0] * f).toFixed(4)), Number((o.scale[1] * f).toFixed(4)), Number((o.scale[2] * f).toFixed(4))] };
        }),
      );
      get().pushHistory('Größe angeglichen');
      get().notify(`An „${ref.name}“ (${Math.round(refSpan)} mm) angeglichen`);
    },

    bakeSelected: () => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) => {
          if (!sel.has(o.id)) return o;
          const baked = serializeObjectMesh(o);
          invalidateBakedCache(o.id);
          return {
            ...o,
            kind: 'mesh-baked',
            mods: defaultMods(),
            bakedMesh: baked,
            cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: 'Eingebacken (Bake)', type: 'bake' }],
          };
        }),
      );
      get().pushHistory('Verformungen eingebacken');
      get().notify('Geometrie dauerhaft eingebacken');
    },

    subdivideSelectedHD: () => {
      const o = get().getSelectedObjects()[0];
      if (!o) { get().notify('Zuerst ein 3D-Objekt auswählen'); return; }
      const geo = getObjectGeometry(o);
      const sub = subdivideGeometryOnce(geo, 32000);
      const tris = Math.floor(sub.getAttribute('position').count / 3);
      const baked: SerializedMesh = {
        positions: Array.from(sub.getAttribute('position').array as Float32Array),
        normals: Array.from(sub.getAttribute('normal').array as Float32Array),
      };
      if (sub !== geo) sub.dispose();
      invalidateBakedCache(o.id);
      mutateActiveObjects((objs) =>
        objs.map((x) =>
          x.id === o.id
            ? { ...x, kind: 'mesh-baked', mods: defaultMods(), bakedMesh: baked, cadOps: [...x.cadOps.slice(-6), { id: uid('op'), label: `HD-Netz (${tris} Tris)`, type: 'fillet' }] }
            : x,
        ),
      );
      get().pushHistory('HD-Netz verfeinert');
      get().notify(`Netz auf ${tris.toLocaleString('de-DE')} Dreiecke verfeinert`);
    },

    repairSelectedNormals: () => {
      const sel = new Set(get().selectedIds);
      if (!sel.size) return;
      mutateActiveObjects((objs) =>
        objs.map((o) => {
          if (!sel.has(o.id)) return o;
          const clean = normalizeGeometry(getObjectGeometry(o).clone(), true, true);
          invalidateBakedCache(o.id);
          const baked: SerializedMesh = {
            positions: Array.from(clean.getAttribute('position').array as Float32Array),
            normals: Array.from(clean.getAttribute('normal').array as Float32Array),
          };
          clean.dispose();
          return {
            ...o,
            kind: 'mesh-baked',
            mods: defaultMods(),
            bakedMesh: baked,
            cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: 'Normalen geglättet', type: 'fillet' }],
          };
        }),
      );
      get().pushHistory('Netz repariert');
      get().notify('Normalen & Bodenlage sauber repariert');
    },

    // Real manifold-3d WASM CAD Operations!
    runBoolean: async (op) => {
      const st = get();
      const plateObjs = st.getActivePlate().objects.filter((o) => o.visible);
      const selected = st.getSelectedObjects();
      let target: SceneObject | undefined;
      let tools: SceneObject[] = [];

      if (op === 'subtract') {
        const holes = plateObjs.filter((o) => o.isHole);
        if (holes.length && selected.length <= 1) {
          target = selected.find((o) => !o.isHole) || plateObjs.find((o) => !o.isHole);
          tools = holes;
        } else if (selected.length >= 2) {
          const selHoles = selected.filter((o) => o.isHole);
          if (selHoles.length) {
            target = selected.find((o) => !o.isHole);
            tools = selHoles;
          } else {
            target = selected[0];
            tools = selected.slice(1);
          }
        }
      } else {
        if (selected.length >= 2) {
          target = selected[0];
          tools = selected.slice(1);
        }
      }

      if (!target || !tools.length) {
        get().notify(
          op === 'subtract'
            ? 'Platziere ein Loch-Objekt oder wähle 2 Teile (Shift+Klick)'
            : 'Wähle mindestens 2 Teile (Shift+Klick)',
        );
        return;
      }

      set({ busyLabel: 'manifold-3d WASM rechnet…' });
      try {
        const res = await runManifoldBoolean(target, tools, op);
        const removeIds = new Set(tools.map((t) => t.id));
        const opLbl = op === 'subtract' ? 'Boolean Schnitt (WASM)' : op === 'union' ? 'Boolean Vereinigung (WASM)' : 'Boolean Schnittmenge (WASM)';
        invalidateBakedCache(target.id);
        mutateActiveObjects((objs) =>
          objs
            .filter((o) => !removeIds.has(o.id))
            .map((o) =>
              o.id === target!.id
                ? {
                    ...o,
                    kind: 'mesh-baked',
                    pos: res.pos,
                    rot: [0, 0, 0],
                    scale: [1, 1, 1],
                    mods: defaultMods(),
                    isHole: false,
                    bakedMesh: res.bakedMesh,
                    cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: opLbl, type: op === 'subtract' ? 'boolean-sub' : op === 'union' ? 'boolean-union' : 'boolean-inter', detail: `${res.triCount} Tris` }],
                  }
                : o,
            ),
        );
        set({ selectedIds: [target.id], busyLabel: null, wasmStatus: 'ready' });
        get().pushHistory(opLbl);
        get().notify(`Wasserdichtes ${opLbl} fertig (${res.triCount.toLocaleString('de-DE')} Dreiecke)`);
      } catch (err) {
        set({ busyLabel: null });
        get().notify(`CAD-Hinweis: ${(err as Error).message}`);
      }
    },

    runPlaneCut: async (axis) => {
      const target = get().getSelectedObjects()[0];
      if (!target) { get().notify('Zuerst ein 3D-Objekt zum Teilen wählen'); return; }
      set({ busyLabel: `Teile an ${axis.toUpperCase()}-Ebene…` });
      try {
        const { partA, partB } = await runManifoldPlaneCut(target, axis, get().cutRatio);
        const idB = uid('cut');
        invalidateBakedCache(target.id);
        const copyB: SceneObject = {
          ...JSON.parse(JSON.stringify(target)),
          id: idB,
          name: `${target.name} (Teil 2)`,
          kind: 'mesh-baked',
          pos: partB.pos,
          rot: [0, 0, 0],
          scale: [1, 1, 1],
          mods: defaultMods(),
          bakedMesh: partB.bakedMesh,
          cadOps: [...target.cadOps.slice(-5), { id: uid('op'), label: `Plane Cut ${axis.toUpperCase()} (${Math.round(get().cutRatio * 100)}%)`, type: 'plane-cut' }],
        };
        mutateActiveObjects((objs) => [
          ...objs.map((o) =>
            o.id === target.id
              ? {
                  ...o,
                  name: `${target.name} (Teil 1)`,
                  kind: 'mesh-baked' as const,
                  pos: partA.pos,
                  rot: [0, 0, 0] as [number, number, number],
                  scale: [1, 1, 1] as [number, number, number],
                  mods: defaultMods(),
                  bakedMesh: partA.bakedMesh,
                  cadOps: [...o.cadOps.slice(-5), { id: uid('op'), label: `Plane Cut ${axis.toUpperCase()} (${Math.round(get().cutRatio * 100)}%)`, type: 'plane-cut' as const }],
                }
              : o,
          ),
          copyB,
        ]);
        set({ selectedIds: [target.id, idB], busyLabel: null, wasmStatus: 'ready' });
        get().pushHistory(`Plane Cut ${axis.toUpperCase()}`);
        get().notify(`Sauber & geschlossen in 2 druckbare Hälften geteilt`);
      } catch (err) {
        set({ busyLabel: null });
        get().notify(`Schnitt-Hinweis: ${(err as Error).message}`);
      }
    },

    runHollow: async () => {
      const target = get().getSelectedObjects()[0];
      if (!target) { get().notify('Zuerst ein 3D-Objekt zum Aushöhlen wählen'); return; }
      const wall = get().hollowWall;
      set({ busyLabel: 'Höhle Körper aus (WASM)…' });
      try {
        const res = await runManifoldHollow(target, wall);
        invalidateBakedCache(target.id);
        mutateActiveObjects((objs) =>
          objs.map((o) =>
            o.id === target.id
              ? {
                  ...o,
                  kind: 'mesh-baked',
                  pos: res.pos,
                  rot: [0, 0, 0],
                  scale: [1, 1, 1],
                  mods: defaultMods(),
                  bakedMesh: res.bakedMesh,
                  cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: `Ausgehöhlt (${wall.toFixed(1)} mm)`, type: 'boolean-sub' }],
                }
              : o,
          ),
        );
        set({ busyLabel: null, wasmStatus: 'ready' });
        get().pushHistory(`Ausgehöhlt (${wall.toFixed(1)} mm)`);
        get().notify(`Wasserdicht ausgehöhlt (Wandstärke ${wall.toFixed(1)} mm)`);
      } catch (err) {
        set({ busyLabel: null });
        get().notify(`Aushöhlen-Hinweis: ${(err as Error).message}`);
      }
    },

    runHull: async () => {
      const targets = get().getSelectedObjects();
      if (!targets.length) { get().notify('Objekte für konvexe Hülle wählen'); return; }
      set({ busyLabel: 'Berechne Hülle (WASM)…' });
      try {
        const res = await runManifoldHull(targets);
        const primary = targets[0];
        const remove = new Set(targets.slice(1).map((t) => t.id));
        invalidateBakedCache(primary.id);
        mutateActiveObjects((objs) =>
          objs
            .filter((o) => !remove.has(o.id))
            .map((o) =>
              o.id === primary.id
                ? {
                    ...o,
                    name: `${primary.name} (Hülle)`,
                    kind: 'mesh-baked',
                    pos: res.pos,
                    rot: [0, 0, 0],
                    scale: [1, 1, 1],
                    mods: defaultMods(),
                    bakedMesh: res.bakedMesh,
                    cadOps: [...o.cadOps.slice(-6), { id: uid('op'), label: 'Konvexe Hülle (WASM)', type: 'boolean-union' }],
                  }
                : o,
            ),
        );
        set({ selectedIds: [primary.id], busyLabel: null, wasmStatus: 'ready' });
        get().pushHistory('Konvexe Hülle');
        get().notify('Konvexe 3D-Hülle erstellt');
      } catch (err) {
        set({ busyLabel: null });
        get().notify(`Hülle-Hinweis: ${(err as Error).message}`);
      }
    },

    // Project JSON & Queue
    exportProjectJson: () => {
      const st = get();
      return JSON.stringify(
        {
          version: 7,
          application: 'J3D Studio PRO',
          projectTitle: st.projectTitle,
          amsSlots: st.amsSlots,
          slicer: st.slicer,
          plates: st.plates,
          activePlateId: st.activePlateId,
        },
        null,
        2,
      );
    },

    importProjectJson: (jsonStr) => {
      if (!get().isAdmin) return;
      try {
        const d = JSON.parse(jsonStr);
        if (Array.isArray(d.plates) && d.plates.length) {
          set({
            projectTitle: d.projectTitle || d.title || 'Importiertes Projekt',
            plates: d.plates,
            activePlateId: d.activePlateId || d.plates[0].id,
            amsSlots: Array.isArray(d.amsSlots) ? d.amsSlots : get().amsSlots,
            slicer: d.slicer ? { ...get().slicer, ...d.slicer } : get().slicer,
            selectedIds: d.plates[0]?.objects?.[0] ? [d.plates[0].objects[0].id] : [],
          });
          get().pushHistory('Projekt geladen');
          get().triggerAutoFrame();
          get().notify('Projektdatei (.j3d.json) geladen');
        } else {
          throw new Error('Format ungültig');
        }
      } catch {
        get().notify('Projektdatei konnte nicht gelesen werden');
      }
    },

    addQueueJob: (job) => {
      const entry: QueueJob = {
        ...job,
        id: `J3D-${Date.now().toString(36).slice(-4).toUpperCase()}`,
        createdAt: nowTime(),
      };
      const next = [entry, ...get().queue];
      set({ queue: next });
      try { localStorage.setItem(QUEUE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    },
    toggleQueueTm: (id) => {
      const next = get().queue.map((j) => (j.id === id ? { ...j, tmApproved: !j.tmApproved } : j));
      set({ queue: next });
      try { localStorage.setItem(QUEUE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    },
    advanceQueueStatus: (id) => {
      const order: QueueJob['status'][] = ['Neu', 'Bereit für Druck', 'Im Druck', 'Fertig'];
      const next = get().queue.map((j) => (j.id === id ? { ...j, status: order[(order.indexOf(j.status) + 1) % order.length] } : j));
      set({ queue: next });
      try { localStorage.setItem(QUEUE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    },
    removeQueueJob: (id) => {
      const next = get().queue.filter((j) => j.id !== id);
      set({ queue: next });
      try { localStorage.setItem(QUEUE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    },
  };
});

// Helper import needed for mirrorSelected
import * as THREE from 'three';
