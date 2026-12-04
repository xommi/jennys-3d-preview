import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRESET_DEFS, PRINTER_MAP } from './data/catalog';
import { useStudioStore } from './store/useStudioStore';
import { J3DStudioViewport, type HudState } from './engine/viewport';
import { getObjectGeometry, invalidateTextCache } from './engine/geometry';
import { warmOrbCache } from './engine/materials';
import { requestPresetThumbnails, requestShapeThumbnails, subscribeThumbnails } from './engine/thumbnails';
import { initManifold } from './engine/manifoldCad';
import { subscribeFontLoaded } from './engine/textAndSvg';
import { buildShareProjectUrl, parseShareProjectHash } from './engine/projectShare';
import {
  computeAuditAndCosts,
  downloadBlob,
  exportBinarySTL,
  exportMultiColor3MF,
  exportWavefrontOBJ,
  parseImportedMesh,
} from './engine/exporters';
import { findBlockedBrand } from './engine/trademark';
import { Topbar } from './components/Topbar';
import { LeftRailAndDrawer } from './components/LeftRailAndDrawer';
import { Inspector } from './components/Inspector';
import { ViewportOverlays } from './components/BottomDock';
import { ModalsAndContext, type ActiveModal } from './components/Modals';
import { SketchPadModal } from './components/SketchPadModal';
import { LithophaneModal } from './components/LithophaneModal';

export const App: React.FC = () => {
  const store = useStudioStore();
  const {
    theme,
    workspace,
    leftOpen,
    rightOpen,
    zenMode,
    plates,
    activePlateId,
    selectedIds,
    amsSlots,
    shadeMode,
    wireframe,
    turntable,
    ortho,
    snapMm,
    slicePct,
    slicerOpen,
    toolMode,
    sculpt,
    stamp,
    slicer,
    lighting,
    frameTrigger,
    toast,
    busyLabel,
    projectTitle,
  } = store;

  const hostRef = useRef<HTMLDivElement>(null);
  const vpRef = useRef<J3DStudioViewport | null>(null);

  const [orbs] = useState<Record<string, string>>(() => warmOrbCache());
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [fontRev, setFontRev] = useState(0);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [inquirySnap, setInquirySnap] = useState('');
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const [toastOpen, setToastOpen] = useState(false);
  const [hud, setHud] = useState<HudState>({
    camMatrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    ortho: false,
    dims: [],
    measureDistMm: null,
    measureDelta: null,
  });

  const activePlate = useMemo(
    () => plates.find((p) => p.id === activePlateId) || plates[0],
    [plates, activePlateId],
  );
  const printer = PRINTER_MAP[slicer.printerId] || PRINTER_MAP.x2d;

  // Apply theme attribute on mount
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;
    setToastOpen(true);
    const t = setTimeout(() => setToastOpen(false), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Boot manifold-3d WASM CAD kernel, lazy font listener, shared URL hash & yielding 3D PBR thumbnail studio
  useEffect(() => {
    initManifold()
      .then(() => useStudioStore.getState().setWasmStatus('ready'))
      .catch(() => useStudioStore.getState().setWasmStatus('error'));

    const shared = parseShareProjectHash(window.location.hash);
    if (shared) {
      useStudioStore.getState().loadSharedProject({
        projectTitle: shared.t || 'Geteiltes Projekt',
        plates: shared.pl,
        activePlateId: shared.ap || shared.pl[0].id,
        amsSlots: Array.isArray(shared.ams) ? shared.ams : useStudioStore.getState().amsSlots,
        slicer: shared.sl,
      });
    } else if (window.location.search) {
      const qs = new URLSearchParams(window.location.search);
      const st = useStudioStore.getState();
      const rawMode = (qs.get('mode') || '').toLowerCase();
      if (rawMode === 'pro') st.setAppMode('pro');
      else if (rawMode === 'customer' || rawMode === 'kunde') st.setAppMode('customer');

      const rawTheme = (qs.get('theme') || '').toLowerCase();
      if (rawTheme === 'daylight' || rawTheme === 'graphite' || rawTheme === 'hybrid') {
        st.setTheme(rawTheme);
      }

      const rawPreset = (qs.get('preset') || '').toLowerCase().trim();
      const PRESET_ALIASES: Record<string, string> = {
        plakette: 'namesign',
        schild: 'namesign',
        leuchte: 'lithophane-arc',
        lithophan: 'lithophane-arc',
        lithophane: 'lithophane-arc',
        frei: 'empty',
        leer: 'empty',
        adventskalender: 'adventshaus',
        kalender: 'adventshaus',
        baum: 'adventsbaum',
        kommode: 'adventskommode',
        dose: 'threadjar',
        duo: 'vase-duo',
        schatulle: 'hingebox',
        siegel: 'gold-monogram',
      };
      const mapped = PRESET_ALIASES[rawPreset] || rawPreset;
      if (mapped && mapped !== st.activePresetId && PRESET_DEFS.some((p) => p.id === mapped)) {
        st.loadPreset(mapped);
      }

      const rawTool = (qs.get('tool') || '').toLowerCase();
      if (rawTool === 'litho' || rawTool === 'foto') setActiveModal('litho');
      else if (rawTool === 'sketch' || rawTool === 'lathe') setActiveModal('sketch');
      else if (rawTool === 'stamp' || rawTool === 'measure' || (rawTool === 'sculpt' && useStudioStore.getState().appMode === 'pro')) {
        st.setToolMode(rawTool);
      }
    }

    const unsubFonts = subscribeFontLoaded(() => {
      invalidateTextCache();
      setFontRev((n) => n + 1);
    });
    const unsub = subscribeThumbnails((snap) => setThumbs(snap));
    requestPresetThumbnails();
    return () => {
      unsub();
      unsubFonts();
    };
  }, []);

  // Lazily render 32 shape thumbnails only when opening the Formen workspace
  useEffect(() => {
    if (workspace === 'shapes') requestShapeThumbnails();
  }, [workspace]);

  // Mount Three.js WebGL2 Viewport once
  useEffect(() => {
    if (!hostRef.current) return;
    const vp = new J3DStudioViewport(hostRef.current, {
      onSelect: (id, additive) => {
        setCtxMenu(null);
        useStudioStore.getState().selectObject(id, additive);
      },
      onTransformStart: () => {
        setCtxMenu(null);
      },
      onTransformCommit: (id, pos, rot, scale) => {
        useStudioStore.getState().commitTransform(id, pos, rot, scale);
      },
      onSculptCommit: (id, positions, normals) => {
        useStudioStore.getState().commitSculpt(id, positions, normals);
      },
      onSurfaceStamp: (worldPt, worldNormal, hitObjId) => {
        useStudioStore.getState().stampOnSurface(worldPt, worldNormal, hitObjId);
      },
      onContextMenu: (x, y, hitId) => {
        const st = useStudioStore.getState();
        if (hitId && !st.selectedIds.includes(hitId)) st.selectObject(hitId, false);
        setCtxMenu({ x, y });
      },
      onHudUpdate: (nextHud) => setHud(nextHud),
    });
    vpRef.current = vp;
    return () => {
      vp.dispose();
      vpRef.current = null;
    };
  }, []);

  // Sync Build Plate whenever printer/theme/grid/cage change
  useEffect(() => {
    vpRef.current?.setBuildPlate(printer, theme, lighting.showGrid, lighting.showCage);
    vpRef.current?.requestRender();
  }, [printer, theme, lighting.showGrid, lighting.showCage]);

  // Sync HDRI & Studio Lighting
  useEffect(() => {
    vpRef.current?.syncLighting(lighting, theme);
    vpRef.current?.requestRender();
  }, [lighting, theme]);

  // Sync 3D Scene Objects & Gizmos
  useEffect(() => {
    vpRef.current?.syncScene({
      objects: activePlate.objects,
      selectedIds,
      amsSlots,
      shadeMode,
      wireframe,
      showLayerLines: lighting.layerLines,
      slicePct,
      slicerOpen,
      printerH: printer.h,
      toolMode,
      snapMm,
      ortho,
      turntable,
      sculpt,
      stampSizeMm: stamp.sizeMm,
      theme,
    });
    vpRef.current?.requestRender();
  }, [
    activePlate.objects,
    selectedIds,
    amsSlots,
    shadeMode,
    wireframe,
    lighting.layerLines,
    slicePct,
    slicerOpen,
    printer.h,
    toolMode,
    snapMm,
    ortho,
    turntable,
    sculpt,
    stamp.sizeMm,
    theme,
    fontRev,
  ]);

  // Auto-frame camera when preset or plate switches
  useEffect(() => {
    const id = requestAnimationFrame(() => vpRef.current?.autoFrame(activePlate.objects));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frameTrigger]);

  // Close context menu on outside click
  useEffect(() => {
    if (!ctxMenu) return;
    const close = () => setCtxMenu(null);
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [ctxMenu]);

  // Live Printability Audit & Transparent Cost Breakdown
  const { audit, costs } = useMemo(() => {
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    return computeAuditAndCosts(items, amsSlots, slicer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlate.objects, amsSlots, slicer, fontRev]);

  const fileSlug = useCallback(() => {
    return (projectTitle || 'j3d-entwurf')
      .toLowerCase()
      .replace(/[^a-z0-9äöüß]+/gi, '-')
      .replace(/^-|-$/g, '') || 'j3d-entwurf';
  }, [projectTitle]);

  const handleExportSTL = useCallback(() => {
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    const bytes = exportBinarySTL(items);
    downloadBlob(bytes as unknown as BlobPart, `${fileSlug()}.stl`, 'application/octet-stream');
    store.notify(`Binär-.STL gespeichert (${(bytes.length / 1024).toFixed(0)} KB)`);
  }, [activePlate.objects, fileSlug, store]);

  const handleExport3MF = useCallback(() => {
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    const bytes = exportMultiColor3MF(items, amsSlots, projectTitle);
    downloadBlob(bytes as unknown as BlobPart, `${fileSlug()}-ams.3mf`, 'model/3mf');
    store.notify('Mehrfarb-.3MF für Bambu Studio / Prusa gespeichert');
  }, [activePlate.objects, amsSlots, projectTitle, fileSlug, store]);

  const handleExportOBJ = useCallback(() => {
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    const txt = exportWavefrontOBJ(items, projectTitle);
    downloadBlob(txt, `${fileSlug()}.obj`, 'text/plain;charset=utf-8');
    store.notify(`Wavefront .OBJ gespeichert (${(txt.length / 1024).toFixed(0)} KB)`);
  }, [activePlate.objects, projectTitle, fileSlug, store]);

  const handleExportPNG = useCallback(
    (transparent: boolean) => {
      const vp = vpRef.current;
      if (!vp) return;
      const bg = transparent ? null : theme === 'graphite' ? '#6d6a65' : theme === 'daylight' ? '#f3efe8' : '#eef1f5';
      const url = vp.captureCleanSnapshot(!transparent, bg);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileSlug()}${transparent ? '-freigestellt' : '-studio'}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      store.notify(transparent ? 'Freigestelltes transparentes .PNG gespeichert' : 'Studio-Render (.PNG) gespeichert');
    },
    [fileSlug, store, theme],
  );

  const handleSaveProject = useCallback(() => {
    downloadBlob(store.exportProjectJson(), `${fileSlug()}.j3d.json`, 'application/json');
    store.notify('Projektdatei (.j3d.json v7) gespeichert');
  }, [fileSlug, store]);

  const handleShareLink = useCallback(() => {
    const st = useStudioStore.getState();
    const res = buildShareProjectUrl({
      projectTitle: st.projectTitle,
      plates: st.plates,
      activePlateId: st.activePlateId,
      amsSlots: st.amsSlots,
      slicer: st.slicer,
    });
    if (!res.ok) {
      st.notify(res.reason);
      return;
    }
    try {
      window.history.replaceState(null, '', res.url);
    } catch { /* ignore */ }
    const suffix = res.skippedBaked > 0 ? ` (${res.skippedBaked} HD-Mesh übersprungen)` : '';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(res.url)
        .then(() => st.notify(`Projekt-Link kopiert${suffix}`))
        .catch(() => st.notify(`Projekt-Link in Adresszeile bereit${suffix}`));
    } else {
      st.notify(`Projekt-Link in Adresszeile bereit${suffix}`);
    }
  }, []);

  const handleImportFile = useCallback(
    async (file: File) => {
      const lower = file.name.toLowerCase();
      const blocked = findBlockedBrand(file.name);
      if (blocked) { store.notify(`Markenschutz: „${blocked}“ blockiert`); return; }
      try {
        if (lower.endsWith('.json')) {
          store.importProjectJson(await file.text());
        } else if (lower.endsWith('.svg')) {
          store.addSvg3D({ name: file.name.replace(/\.svg$/i, ''), svg: await file.text(), sizeMm: 76, height: 10, bevel: 0.7, mode: 'solid' });
        } else if (lower.endsWith('.stl') || lower.endsWith('.obj')) {
          const geo = parseImportedMesh(file.name, await file.arrayBuffer());
          const pos = Array.from(geo.getAttribute('position').array as Float32Array);
          const norm = Array.from(geo.getAttribute('normal').array as Float32Array);
          geo.dispose();
          store.addImportedMesh(file.name.replace(/\.(stl|obj)$/i, ''), { positions: pos, normals: norm });
        } else {
          store.notify('Unterstützt: .STL, .OBJ, .SVG, .j3d.json');
        }
      } catch (err) {
        store.notify(`Import-Fehler: ${(err as Error).message}`);
      }
    },
    [store],
  );

  const handleOpenInquiry = useCallback(() => {
    const bg = theme === 'graphite' ? '#6d6a65' : '#eef1f5';
    setInquirySnap(vpRef.current?.captureCleanSnapshot(true, bg) || '');
    setActiveModal('inquiry');
  }, [theme]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement as HTMLElement)?.tagName || '');
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); setActiveModal('spotlight'); return; }
      if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); handleSaveProject(); return; }
      if (e.key === 'Escape') {
        setCtxMenu(null);
        setActiveModal(null);
        if (useStudioStore.getState().zenMode) useStudioStore.getState().toggleZen(false);
        return;
      }
      if (inField || activeModal) return;
      const st = useStudioStore.getState();
      if (e.key === 'Tab') { e.preventDefault(); st.toggleZen(); return; }
      if (e.key === '?') { e.preventDefault(); setActiveModal('shortcuts'); return; }
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) st.redo(); else st.undo(); }
      else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); st.redo(); }
      else if ((e.ctrlKey || e.metaKey) && k === 'd') { e.preventDefault(); st.duplicateSelected(); }
      else if ((e.ctrlKey || e.metaKey) && k === 'g') { e.preventDefault(); st.toggleGroupSelected(); }
      else if ((e.ctrlKey || e.metaKey) && k === 'a') { e.preventDefault(); st.selectAll(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') st.deleteSelected();
      else if (k === '1' || k === 'w') st.setToolMode('move');
      else if (k === '2' || k === 'e') st.setToolMode('rotate');
      else if (k === '3' || k === 'r') st.setToolMode('scale');
      else if (k === '4' && st.appMode === 'pro') st.setToolMode('sculpt');
      else if (k === '5' || k === 'm') st.setToolMode('measure');
      else if (k === '6') st.setToolMode('orbit');
      else if (k === '7') st.setToolMode('stamp');
      else if (k === 'o') st.toggleOrtho();
      else if (k === 'b') st.alignSelected('bedZ');
      else if (k === 'c') st.alignSelected('centerXY');
      else if (k === 'x') st.mirrorSelected(0);
      else if (k === 'h') st.toggleHoleSelected();
      else if (k === 'l') st.toggleLockSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, handleSaveProject]);

  const shellCls = [
    'studio-shell',
    !leftOpen ? 'is-left-closed' : '',
    !rightOpen ? 'is-right-closed' : '',
    zenMode ? 'is-zen' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={shellCls} id="studio-shell">
      {/* Live Photorealistic Three.js WebGL2 Stage */}
      <main className="viewport-host" ref={hostRef} id="viewport-host" aria-label="3D-Arbeitsfläche" />

      {/* Slim Unified Topbar */}
      <Topbar
        costs={costs}
        onExportSTL={handleExportSTL}
        onExport3MF={handleExport3MF}
        onExportOBJ={handleExportOBJ}
        onExportPNG={handleExportPNG}
        onSaveProject={handleSaveProject}
        onShareLink={handleShareLink}
        onImportFile={(f) => void handleImportFile(f)}
        onOpenInquiry={handleOpenInquiry}
        onOpenQueue={() => setActiveModal('queue')}
        onOpenHistory={() => setActiveModal('history')}
        onOpenShortcuts={() => setActiveModal('shortcuts')}
        onOpenSpotlight={() => setActiveModal('spotlight')}
        onOpenSketch={() => setActiveModal('sketch')}
        onOpenLitho={() => setActiveModal('litho')}
      />

      {/* Signature Left Vertical Icon Rail + Floating Multi-Pane Drawer + CAD Tree */}
      <LeftRailAndDrawer
        thumbs={thumbs}
        onExportPNG={handleExportPNG}
        onExport3MF={handleExport3MF}
        onExportSTL={handleExportSTL}
        onExportOBJ={handleExportOBJ}
        onOpenShortcuts={() => setActiveModal('shortcuts')}
        onOpenInquiry={handleOpenInquiry}
        onOpenSketch={() => setActiveModal('sketch')}
        onOpenLitho={() => setActiveModal('litho')}
      />

      {/* Floating Viewport Chrome: View Pill, Printer Chip, 3D ViewCube, Multi-Plates & Tool Capsule */}
      <ViewportOverlays
        audit={audit}
        costs={costs}
        hud={hud}
        onSnapCam={(p) => vpRef.current?.setCameraPreset(p)}
        onAutoFrame={() => vpRef.current?.autoFrame(activePlate.objects)}
        onClearMeasure={() => vpRef.current?.clearMeasure()}
      />

      {/* Right Floating 4-Tab PRO Inspector */}
      <Inspector
        orbs={orbs}
        audit={audit}
        costs={costs}
        onOpenInquiry={handleOpenInquiry}
        onExport3MF={handleExport3MF}
        onOpenLitho={() => setActiveModal('litho')}
      />

      {/* Modals & Right-Click Context Menu */}
      <ModalsAndContext
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        audit={audit}
        costs={costs}
        inquirySnap={inquirySnap}
        ctxMenu={ctxMenu}
        onCloseCtx={() => setCtxMenu(null)}
        onExport3MF={handleExport3MF}
        onExportSTL={handleExportSTL}
        onExportOBJ={handleExportOBJ}
        onExportPNG={handleExportPNG}
        onOpenSketch={() => setActiveModal('sketch')}
        onOpenLitho={() => setActiveModal('litho')}
        onShareLink={handleShareLink}
      />

      {/* Phase 4 Interactive 2D-CAD Sketcher / Lathe & Photo-Lithophane Studios */}
      <SketchPadModal open={activeModal === 'sketch'} onClose={() => setActiveModal(null)} />
      <LithophaneModal open={activeModal === 'litho'} onClose={() => setActiveModal(null)} />

      {/* Subtle Floating Toast / WASM Busy Banner */}
      <div className={`toast ${busyLabel || toastOpen ? 'is-open' : ''}`} id="toast" role="status" aria-live="polite">
        {busyLabel || toast?.text || ''}
      </div>
    </div>
  );
};
