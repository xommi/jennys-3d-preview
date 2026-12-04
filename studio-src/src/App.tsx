import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRINTER_MAP } from './data/catalog';
import { useStudioStore } from './store/useStudioStore';
import { J3DStudioViewport, type HudState } from './engine/viewport';
import { getObjectGeometry, invalidateTextCache } from './engine/geometry';
import { warmOrbCache } from './engine/materials';
import { requestShapeThumbnails, subscribeThumbnails } from './engine/thumbnails';
import { subscribeFontLoaded } from './engine/textAndSvg';
import { computeAuditAndCosts } from './engine/exporters';
import { Topbar } from './components/Topbar';
import { LeftRailAndDrawer } from './components/LeftRailAndDrawer';
import { Inspector } from './components/Inspector';
import { ViewportOverlays } from './components/BottomDock';
import { ModalsAndContext, type ActiveModal } from './components/Modals';
import { SketchPadModal } from './components/SketchPadModal';
import { LithophaneModal } from './components/LithophaneModal';
import { OwnerPortalModal } from './components/OwnerPortalModal';

/**
 * J3D Wunsch-Studio (Öffentlicher Kunden-Build v8.2):
 * Enthält KEINE fertigen Atelier-Vorlagen (2.028 Designs), KEINE Drucktests,
 * KEINE Slicer-/Mal-Guides, KEIN manifold-3d WASM, KEINE Passcode-Hashes und
 * KEINE .3MF/.STL/.OBJ-Exporter. Das volle Inhaber-Studio läuft vollständig
 * getrennt im privaten Repository (xommi/jennys-3d-studio-admin).
 */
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
    slicer,
    lighting,
    toolMode,
    shadeMode,
    wireframe,
    turntable,
    ortho,
    snapMm,
    slicePct,
    slicerOpen,
    sculpt,
    stamp,
    frameTrigger,
    busyLabel,
    toast,
    projectTitle,
  } = store;

  const hostRef = useRef<HTMLDivElement>(null);
  const vpRef = useRef<J3DStudioViewport | null>(null);
  const [orbs, setOrbs] = useState<Record<string, string>>({});
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [fontRev, setFontRev] = useState(0);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [ownerPortal, setOwnerPortal] = useState<{ open: boolean; reason: string | null }>({
    open: false,
    reason: null,
  });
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

  const openOwnerPortal = useCallback((reason?: string | null) => {
    setActiveModal(null);
    setOwnerPortal({ open: true, reason: reason || null });
  }, []);

  const noopAdmin = useCallback(() => {
    openOwnerPortal(
      'Diese Profi-Funktion (Vorlagen-Katalog, Drucktests & .3MF/.STL/.OBJ-Export) ist aus Urheberrechtsgründen nur im getrennten, privaten Inhaber-Studio enthalten.',
    );
  }, [openOwnerPortal]);

  const activePlate = useMemo(
    () => plates.find((p) => p.id === activePlateId) || plates[0],
    [plates, activePlateId],
  );
  const printer = PRINTER_MAP[slicer.printerId] || PRINTER_MAP.x2d;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    setToastOpen(true);
    const t = setTimeout(() => setToastOpen(false), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Customer-safe URL deep links & font/shape-thumbnail subscribers
  useEffect(() => {
    const stBoot = useStudioStore.getState();
    if (window.location.hash && window.location.hash.startsWith('#p=')) {
      openOwnerPortal(
        'Geteilte 3D-Projektdateien können nur im getrennten, privaten Inhaber-Studio geöffnet werden.',
      );
    } else if (window.location.search) {
      const qs = new URLSearchParams(window.location.search);
      const rawTheme = (qs.get('theme') || '').toLowerCase();
      if (rawTheme === 'daylight' || rawTheme === 'graphite' || rawTheme === 'hybrid') {
        stBoot.setTheme(rawTheme);
      }

      const rawMode = (qs.get('mode') || '').toLowerCase();
      const rawAdmin = (qs.get('admin') || qs.get('login') || '').toLowerCase();
      const rawPreset = (qs.get('preset') || '').toLowerCase().trim();
      const rawTool = (qs.get('tool') || '').toLowerCase().trim();

      const SAFE_ALIASES: Record<string, string> = {
        frei: 'empty',
        leer: 'empty',
        empty: 'empty',
        plakette: 'customer-plaque',
        schild: 'customer-plaque',
        'customer-plaque': 'customer-plaque',
        anhaenger: 'customer-tag',
        'customer-tag': 'customer-tag',
      };

      const isAdminLink =
        rawAdmin === '1' ||
        rawAdmin === 'true' ||
        rawMode === 'pro' ||
        rawTool === 'tests' ||
        rawTool === 'drucktest' ||
        rawTool === 'catalog' ||
        rawTool === 'katalog' ||
        rawTool === 'guide' ||
        rawTool === 'anleitung' ||
        rawPreset === 'drucktest' ||
        rawPreset === 'test' ||
        rawPreset === 'wuerfel';

      if (!isAdminLink && (rawPreset === 'leuchte' || rawPreset === 'lithophan' || rawPreset === 'lithophane' || rawTool === 'litho' || rawTool === 'foto')) {
        setActiveModal('litho');
      } else if (!isAdminLink && (rawTool === 'sketch' || rawTool === 'lathe')) {
        setActiveModal('sketch');
      } else if (!isAdminLink && rawTool === 'measure') {
        stBoot.setToolMode('measure');
      } else if (!isAdminLink && rawPreset && rawPreset in SAFE_ALIASES) {
        const safeId = SAFE_ALIASES[rawPreset];
        if (safeId !== stBoot.activePresetId) stBoot.loadPreset(safeId);
      } else if (isAdminLink || rawPreset) {
        openOwnerPortal(
          isAdminLink
            ? 'Das vollständige Profi-CAD-Studio, alle fertigen Vorlagen und die Drucktests befinden sich vollständig getrennt im privaten Inhaber-Studio.'
            : 'Fertige Atelier-Designs sind urheberrechtlich geschützt und im öffentlichen Kunden-Build nicht enthalten. Schließe dieses Fenster, um stattdessen deine eigene Wunsch-Idee frei zu gestalten.',
        );
      }
    }

    const unsubFonts = subscribeFontLoaded(() => {
      invalidateTextCache();
      setFontRev((n) => n + 1);
    });
    const unsub = subscribeThumbnails((snap) => setThumbs(snap));
    return () => {
      unsub();
      unsubFonts();
    };
  }, [openOwnerPortal]);

  // Lazily render basic solid shape thumbnails when opening the Formen tab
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
      onSculptCommit: () => {},
      onSurfaceStamp: () => {},
      onContextMenu: (x, y, hitId) => {
        const st = useStudioStore.getState();
        if (hitId && !st.selectedIds.includes(hitId)) st.selectObject(hitId, false);
        setCtxMenu({ x, y });
      },
      onHudUpdate: (nextHud) => setHud(nextHud),
    });
    vpRef.current = vp;
    const tOrb = setTimeout(() => setOrbs(warmOrbCache()), 80);
    return () => {
      clearTimeout(tOrb);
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

  useEffect(() => {
    const id = requestAnimationFrame(() => vpRef.current?.autoFrame(activePlate.objects));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frameTrigger, activePlateId]);

  useEffect(() => {
    if (!ctxMenu) return;
    const close = () => setCtxMenu(null);
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [ctxMenu]);

  const { audit, costs } = useMemo(() => {
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    return computeAuditAndCosts(items, amsSlots, slicer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlate.objects, amsSlots, slicer, fontRev]);

  const fileSlug = useCallback((customTitle?: string) => {
    return ((customTitle ?? projectTitle) || 'j3d-wunsch')
      .toLowerCase()
      .replace(/[^a-z0-9äöüß]+/gi, '-')
      .replace(/^-|-$/g, '') || 'j3d-wunsch';
  }, [projectTitle]);

  const handleExportPNG = useCallback(
    (transparent: boolean) => {
      const vp = vpRef.current;
      if (!vp) return;
      const bg = transparent ? null : theme === 'graphite' ? '#6d6a65' : theme === 'daylight' ? '#f3efe8' : '#eef1f5';
      const url = vp.captureCleanSnapshot(!transparent, bg);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileSlug()}-vorschau.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      store.notify('Vorschaubild (.PNG) gespeichert');
    },
    [fileSlug, store, theme],
  );

  const handleOpenInquiry = useCallback(() => {
    const bg = theme === 'graphite' ? '#6d6a65' : '#eef1f5';
    setInquirySnap(vpRef.current?.captureCleanSnapshot(true, bg) || '');
    setActiveModal('inquiry');
  }, [theme]);

  // Global keyboard shortcuts (customer-safe subset)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement as HTMLElement)?.tagName || '');
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && k === 'a') {
        e.preventDefault();
        openOwnerPortal();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && k === 'k') {
        e.preventDefault();
        setOwnerPortal({ open: false, reason: null });
        setActiveModal('spotlight');
        return;
      }
      if ((e.ctrlKey || e.metaKey) && k === 's') {
        e.preventDefault();
        useStudioStore.getState().notify('Sende deine Idee über „Unikat anfragen“ oder speichere ein .PNG-Vorschaubild.');
        return;
      }
      if (e.key === 'Escape') {
        setCtxMenu(null);
        setActiveModal(null);
        setOwnerPortal({ open: false, reason: null });
        if (useStudioStore.getState().zenMode) useStudioStore.getState().toggleZen(false);
        return;
      }
      if (inField || activeModal || ownerPortal.open) return;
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
      else if (k === '5' || k === 'm') st.setToolMode('measure');
      else if (k === '6') st.setToolMode('orbit');
      else if (k === 'o') st.toggleOrtho();
      else if (k === 'b') st.alignSelected('bedZ');
      else if (k === 'c') st.alignSelected('centerXY');
      else if (k === 'x') st.mirrorSelected(0);
      else if (k === 'l') st.toggleLockSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, ownerPortal.open, openOwnerPortal]);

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
      <main className="viewport-host" ref={hostRef} id="viewport-host" aria-label="3D-Arbeitsfläche" />

      <Topbar
        costs={costs}
        onExportSTL={noopAdmin}
        onExport3MF={noopAdmin}
        onExportOBJ={noopAdmin}
        onExportPNG={handleExportPNG}
        onSaveProject={noopAdmin}
        onShareLink={noopAdmin}
        onImportFile={() => noopAdmin()}
        onOpenInquiry={handleOpenInquiry}
        onOpenQueue={noopAdmin}
        onOpenHistory={noopAdmin}
        onOpenShortcuts={() => setActiveModal('shortcuts')}
        onOpenSpotlight={() => setActiveModal('spotlight')}
        onOpenSketch={() => setActiveModal('sketch')}
        onOpenLitho={() => setActiveModal('litho')}
        onOpenCatalog={() => noopAdmin()}
        onOpenGuide={() => noopAdmin()}
        onOpenAdminAuth={() => openOwnerPortal()}
      />

      <LeftRailAndDrawer
        thumbs={thumbs}
        onExportPNG={handleExportPNG}
        onExport3MF={noopAdmin}
        onExportSTL={noopAdmin}
        onExportOBJ={noopAdmin}
        onOpenShortcuts={() => setActiveModal('shortcuts')}
        onOpenInquiry={handleOpenInquiry}
        onOpenSketch={() => setActiveModal('sketch')}
        onOpenLitho={() => setActiveModal('litho')}
        onOpenCatalog={() => noopAdmin()}
        onOpenGuide={() => noopAdmin()}
        onOpenAdminAuth={() => openOwnerPortal()}
      />

      <ViewportOverlays
        audit={audit}
        costs={costs}
        hud={hud}
        onSnapCam={(p) => vpRef.current?.setCameraPreset(p)}
        onAutoFrame={() => vpRef.current?.autoFrame(activePlate.objects)}
        onClearMeasure={() => vpRef.current?.clearMeasure()}
      />

      <Inspector
        orbs={orbs}
        audit={audit}
        costs={costs}
        onOpenInquiry={handleOpenInquiry}
        onExport3MF={noopAdmin}
        onOpenLitho={() => setActiveModal('litho')}
        onOpenGuide={() => noopAdmin()}
      />

      <ModalsAndContext
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        audit={audit}
        costs={costs}
        inquirySnap={inquirySnap}
        ctxMenu={ctxMenu}
        onCloseCtx={() => setCtxMenu(null)}
        onExportPNG={handleExportPNG}
        onOpenSketch={() => setActiveModal('sketch')}
        onOpenLitho={() => setActiveModal('litho')}
        onOpenAdminAuth={() => openOwnerPortal()}
      />

      <SketchPadModal open={activeModal === 'sketch'} onClose={() => setActiveModal(null)} />
      <LithophaneModal open={activeModal === 'litho'} onClose={() => setActiveModal(null)} />

      <OwnerPortalModal
        open={ownerPortal.open}
        reason={ownerPortal.reason}
        onClose={() => setOwnerPortal({ open: false, reason: null })}
      />

      <div className={`toast ${busyLabel || toastOpen ? 'is-open' : ''}`} id="toast" role="status" aria-live="polite">
        {busyLabel || toast?.text || ''}
      </div>
    </div>
  );
};
