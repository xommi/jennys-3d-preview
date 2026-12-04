import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRINTER_MAP } from './data/catalog';
import { PRESET_BY_ID } from './data/megaCatalog';
import { PRINT_TEST_MAP } from './engine/printTests';
import { useStudioStore } from './store/useStudioStore';
import { J3DStudioViewport, type HudState } from './engine/viewport';
import { getObjectGeometry, invalidateTextCache } from './engine/geometry';
import { warmOrbCache } from './engine/materials';
import { requestPaintThumbnails, requestPresetThumbnails, requestShapeThumbnails, requestTestThumbnails, subscribeThumbnails } from './engine/thumbnails';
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
import { isCustomerAllowedPreset } from './engine/adminAuth';
import { Topbar } from './components/Topbar';
import { LeftRailAndDrawer } from './components/LeftRailAndDrawer';
import { Inspector } from './components/Inspector';
import { ViewportOverlays } from './components/BottomDock';
import { ModalsAndContext, type ActiveModal } from './components/Modals';
import { SketchPadModal } from './components/SketchPadModal';
import { LithophaneModal } from './components/LithophaneModal';
import { PresetGuideModal, type GuideModalView } from './components/PresetGuideModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import type { PresetCategory } from './types';

export const App: React.FC = () => {
  const store = useStudioStore();
  const {
    isAdmin,
    theme,
    workspace,
    leftOpen,
    rightOpen,
    zenMode,
    activePresetId,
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
  const [catalogModal, setCatalogModal] = useState<{
    open: boolean;
    view: GuideModalView;
    presetId: string;
    category: 'all' | 'top' | PresetCategory;
  }>({ open: false, view: 'browser', presetId: 'adventshaus', category: 'all' });
  const [adminAuth, setAdminAuth] = useState<{ open: boolean; reason: string | null }>({
    open: false,
    reason: null,
  });
  const pendingAdminActionRef = useRef<(() => void) | null>(null);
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

  const openAdminAuth = useCallback((reason?: string | null, afterUnlock?: () => void) => {
    setActiveModal(null);
    setCatalogModal((m) => ({ ...m, open: false }));
    pendingAdminActionRef.current = afterUnlock || null;
    setAdminAuth({ open: true, reason: reason || null });
  }, []);

  const handleAdminUnlocked = useCallback(() => {
    setAdminAuth({ open: false, reason: null });
    requestPresetThumbnails();
    const pending = pendingAdminActionRef.current;
    pendingAdminActionRef.current = null;
    if (pending) {
      pending();
    } else {
      const st = useStudioStore.getState();
      if (st.activePresetId === 'empty' && (st.plates.find((p) => p.id === st.activePlateId)?.objects.length ?? 0) === 0) {
        st.loadPreset('adventshaus');
      }
    }
  }, []);

  const openCatalog = useCallback((cat: 'all' | 'top' | PresetCategory = 'all') => {
    if (!useStudioStore.getState().isAdmin) {
      openAdminAuth(
        'Der komplette Katalog mit 2.028 fertigen Atelier-Vorlagen und 100 Drucktests ist nur für Admins / Inhaber freigeschaltet.',
        () => {
          if (cat === 'test') requestTestThumbnails();
          else if (cat === 'paint') requestPaintThumbnails();
          setCatalogModal({
            open: true,
            view: 'browser',
            presetId: useStudioStore.getState().activePresetId || 'adventshaus',
            category: cat,
          });
        },
      );
      return;
    }
    setActiveModal(null);
    if (cat === 'test') requestTestThumbnails();
    else if (cat === 'paint') requestPaintThumbnails();
    setCatalogModal({
      open: true,
      view: 'browser',
      presetId: useStudioStore.getState().activePresetId || 'adventshaus',
      category: cat,
    });
  }, [openAdminAuth]);

  const openGuide = useCallback((presetId?: string) => {
    if (!useStudioStore.getState().isAdmin) {
      openAdminAuth(
        'Interne Druck-, Material-, Slicer- und Test-Anleitungen sind nur für Admins / Inhaber zugänglich.',
      );
      return;
    }
    setActiveModal(null);
    const id = presetId || useStudioStore.getState().activePresetId || 'adventshaus';
    const def = PRESET_BY_ID.get(id);
    if (def?.category === 'test' || id.startsWith('test-')) requestTestThumbnails();
    else if (def?.category === 'paint') requestPaintThumbnails();
    setCatalogModal((prev) => ({
      open: true,
      view: 'guide',
      presetId: id,
      category: prev.category,
    }));
  }, [openAdminAuth]);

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

  // Boot manifold-3d WASM CAD kernel, lazy font listener, guarded URL deep links & admin 3D PBR thumbnail studio
  useEffect(() => {
    initManifold()
      .then(() => useStudioStore.getState().setWasmStatus('ready'))
      .catch(() => useStudioStore.getState().setWasmStatus('error'));

    const stBoot = useStudioStore.getState();
    const authed = stBoot.isAdmin;

    const shared = parseShareProjectHash(window.location.hash);
    if (shared) {
      if (authed) {
        stBoot.loadSharedProject({
          projectTitle: shared.t || 'Geteiltes Projekt',
          plates: shared.pl,
          activePlateId: shared.ap || shared.pl[0].id,
          amsSlots: Array.isArray(shared.ams) ? shared.ams : stBoot.amsSlots,
          slicer: shared.sl,
        });
      } else {
        openAdminAuth(
          'Geteilte 3D-Projektdateien sind nur für Admins / Inhaber zugänglich. Bitte melde dich an, um das Projekt zu öffnen.',
          () => {
            useStudioStore.getState().loadSharedProject({
              projectTitle: shared.t || 'Geteiltes Projekt',
              plates: shared.pl,
              activePlateId: shared.ap || shared.pl[0].id,
              amsSlots: Array.isArray(shared.ams) ? shared.ams : useStudioStore.getState().amsSlots,
              slicer: shared.sl,
            });
          },
        );
      }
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

      const ADMIN_PRESET_ALIASES: Record<string, string> = {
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
        drucktest: 'a0001',
        test: 'a0001',
        wuerfel: 'a0002',
      };
      const CUSTOMER_PRESET_ALIASES: Record<string, string> = {
        frei: 'empty',
        leer: 'empty',
        empty: 'empty',
        plakette: 'customer-plaque',
        schild: 'customer-plaque',
        'customer-plaque': 'customer-plaque',
        anhaenger: 'customer-tag',
        'customer-tag': 'customer-tag',
      };

      if (authed) {
        if (rawMode === 'pro') stBoot.setAppMode('pro');
        else if (rawMode === 'customer' || rawMode === 'kunde') stBoot.setAppMode('customer');

        const mapped = ADMIN_PRESET_ALIASES[rawPreset] || rawPreset;
        if (mapped && mapped !== stBoot.activePresetId && (PRESET_BY_ID.has(mapped) || mapped in PRINT_TEST_MAP || isCustomerAllowedPreset(mapped))) {
          stBoot.loadPreset(mapped);
        }

        if (rawTool === 'litho' || rawTool === 'foto') setActiveModal('litho');
        else if (rawTool === 'sketch' || rawTool === 'lathe') setActiveModal('sketch');
        else if (rawTool === 'tests' || rawTool === 'drucktest') {
          requestTestThumbnails();
          setCatalogModal({ open: true, view: 'browser', presetId: 'a0001', category: 'test' });
        } else if (rawTool === 'catalog' || rawTool === 'katalog') {
          requestTestThumbnails();
          setCatalogModal({ open: true, view: 'browser', presetId: useStudioStore.getState().activePresetId, category: 'all' });
        } else if (rawTool === 'guide' || rawTool === 'anleitung') {
          setCatalogModal({ open: true, view: 'guide', presetId: useStudioStore.getState().activePresetId, category: 'all' });
        } else if (rawTool === 'stamp' || rawTool === 'measure' || (rawTool === 'sculpt' && useStudioStore.getState().appMode === 'pro')) {
          stBoot.setToolMode(rawTool);
        }
        if (rawAdmin === '1' || rawAdmin === 'true') {
          setAdminAuth({ open: true, reason: null });
        }
      } else {
        // Customer-safe deep-link handling: NEVER expose finished shop presets or PRO tools!
        const isExplicitAdminLink =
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
        if (!isExplicitAdminLink && (rawPreset === 'leuchte' || rawPreset === 'lithophan' || rawPreset === 'lithophane' || rawTool === 'litho' || rawTool === 'foto')) {
          setActiveModal('litho');
        } else if (!isExplicitAdminLink && (rawTool === 'sketch' || rawTool === 'lathe')) {
          setActiveModal('sketch');
        } else if (!isExplicitAdminLink && rawTool === 'measure') {
          stBoot.setToolMode('measure');
        } else if (!isExplicitAdminLink && rawPreset && rawPreset in CUSTOMER_PRESET_ALIASES) {
          const safeId = CUSTOMER_PRESET_ALIASES[rawPreset];
          if (safeId !== stBoot.activePresetId) stBoot.loadPreset(safeId);
        } else if (isExplicitAdminLink || rawPreset) {
          const adminTargetPreset = ADMIN_PRESET_ALIASES[rawPreset] || rawPreset;
          const reason = isExplicitAdminLink
            ? 'Bitte mit dem Inhaber-Passcode anmelden, um das Profi-Studio, alle 2.028 Vorlagen oder die 100 Drucktests zu öffnen.'
            : 'Fertige Atelier-Designs sind urheberrechtlich geschützt und nur für Inhaber / Admins im 3D-Studio bearbeitbar. Schließe dieses Fenster, um stattdessen dein eigenes Wunsch-Unikat frei zu entwerfen.';
          openAdminAuth(reason, () => {
            const st = useStudioStore.getState();
            if (rawMode === 'pro') st.setAppMode('pro');
            if (adminTargetPreset && (PRESET_BY_ID.has(adminTargetPreset) || adminTargetPreset in PRINT_TEST_MAP)) {
              st.loadPreset(adminTargetPreset);
            }
            if (rawTool === 'tests' || rawTool === 'drucktest') {
              requestTestThumbnails();
              setCatalogModal({ open: true, view: 'browser', presetId: 'a0001', category: 'test' });
            } else if (rawTool === 'catalog' || rawTool === 'katalog') {
              requestTestThumbnails();
              setCatalogModal({ open: true, view: 'browser', presetId: useStudioStore.getState().activePresetId, category: 'all' });
            } else if (rawTool === 'guide' || rawTool === 'anleitung') {
              setCatalogModal({ open: true, view: 'guide', presetId: useStudioStore.getState().activePresetId, category: 'all' });
            }
          });
        }
      }
    }

    const unsubFonts = subscribeFontLoaded(() => {
      invalidateTextCache();
      setFontRev((n) => n + 1);
    });
    const unsub = subscribeThumbnails((snap) => setThumbs(snap));
    // Only pre-render finished Atelier preset thumbnails when logged in as Admin / Inhaber!
    if (authed) {
      requestPresetThumbnails();
    }
    return () => {
      unsub();
      unsubFonts();
    };
  }, [openAdminAuth]);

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

  const fileSlug = useCallback((customTitle?: string) => {
    return ((customTitle ?? projectTitle) || 'j3d-entwurf')
      .toLowerCase()
      .replace(/[^a-z0-9äöüß]+/gi, '-')
      .replace(/^-|-$/g, '') || 'j3d-entwurf';
  }, [projectTitle]);

  const handleExportSTL = useCallback(() => {
    if (!useStudioStore.getState().isAdmin) {
      openAdminAuth('Der .STL-Druckdatei-Export ist ausschließlich für Admins / Inhaber freigeschaltet.');
      return;
    }
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    const bytes = exportBinarySTL(items);
    downloadBlob(bytes as unknown as BlobPart, `${fileSlug()}.stl`, 'application/octet-stream');
    store.notify(`Binär-.STL gespeichert (${(bytes.length / 1024).toFixed(0)} KB)`);
  }, [activePlate.objects, fileSlug, store, openAdminAuth]);

  const handleExport3MF = useCallback(() => {
    if (!useStudioStore.getState().isAdmin) {
      openAdminAuth('Der .3MF-Druckdatei-Export ist ausschließlich für Admins / Inhaber freigeschaltet.');
      return;
    }
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    const bytes = exportMultiColor3MF(items, amsSlots, projectTitle);
    downloadBlob(bytes as unknown as BlobPart, `${fileSlug()}-ams.3mf`, 'model/3mf');
    store.notify('Mehrfarb-.3MF für Slicer gespeichert');
  }, [activePlate.objects, amsSlots, projectTitle, fileSlug, store, openAdminAuth]);

  const handleLoadAndExport3MF = useCallback((presetId: string) => {
    const st = useStudioStore.getState();
    if (!st.isAdmin) {
      openAdminAuth('Der .3MF-Druckdatei-Export ist ausschließlich für Admins / Inhaber freigeschaltet.');
      return;
    }
    st.loadPreset(presetId);
    const next = useStudioStore.getState();
    const pl = next.plates.find((p) => p.id === next.activePlateId) || next.plates[0];
    const items = pl.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    const bytes = exportMultiColor3MF(items, next.amsSlots, next.projectTitle);
    downloadBlob(bytes as unknown as BlobPart, `${fileSlug(next.projectTitle)}-ams.3mf`, 'model/3mf');
    next.notify(`${next.projectTitle} geladen & als .3MF gespeichert`);
  }, [fileSlug, openAdminAuth]);

  const handleExportOBJ = useCallback(() => {
    if (!useStudioStore.getState().isAdmin) {
      openAdminAuth('Der .OBJ-3D-Export ist ausschließlich für Admins / Inhaber freigeschaltet.');
      return;
    }
    const items = activePlate.objects.map((obj) => ({ obj, geo: getObjectGeometry(obj) }));
    const txt = exportWavefrontOBJ(items, projectTitle);
    downloadBlob(txt, `${fileSlug()}.obj`, 'text/plain;charset=utf-8');
    store.notify(`Wavefront .OBJ gespeichert (${(txt.length / 1024).toFixed(0)} KB)`);
  }, [activePlate.objects, projectTitle, fileSlug, store, openAdminAuth]);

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
    if (!useStudioStore.getState().isAdmin) {
      store.notify('Sende deine Idee über „Unikat anfragen“ oder speichere ein .PNG-Vorschaubild.');
      return;
    }
    downloadBlob(store.exportProjectJson(), `${fileSlug()}.j3d.json`, 'application/json');
    store.notify('Projektdatei (.j3d.json v8) gespeichert');
  }, [fileSlug, store]);

  const handleShareLink = useCallback(() => {
    const st = useStudioStore.getState();
    if (!st.isAdmin) {
      openAdminAuth('Das Teilen von 3D-Projektdateien ist nur für Admins / Inhaber freigeschaltet.');
      return;
    }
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
  }, [openAdminAuth]);

  const handleImportFile = useCallback(
    async (file: File) => {
      if (!useStudioStore.getState().isAdmin) {
        openAdminAuth('Der direkte 3D-Datei-Import (.STL/.OBJ/.JSON) ist nur für Admins / Inhaber freigeschaltet.');
        return;
      }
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
    [store, openAdminAuth],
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
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && k === 'a') {
        e.preventDefault();
        openAdminAuth();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); setCatalogModal((m) => ({ ...m, open: false })); setActiveModal('spotlight'); return; }
      if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); handleSaveProject(); return; }
      if (e.key === 'Escape') {
        setCtxMenu(null);
        setActiveModal(null);
        setCatalogModal((m) => ({ ...m, open: false }));
        setAdminAuth({ open: false, reason: null });
        if (useStudioStore.getState().zenMode) useStudioStore.getState().toggleZen(false);
        return;
      }
      if (inField || activeModal || catalogModal.open || adminAuth.open) return;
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
      else if (k === '4' && st.isAdmin && st.appMode === 'pro') st.setToolMode('sculpt');
      else if (k === '5' || k === 'm') st.setToolMode('measure');
      else if (k === '6') st.setToolMode('orbit');
      else if (k === '7' && st.isAdmin) st.setToolMode('stamp');
      else if (k === 'o') st.toggleOrtho();
      else if (k === 'b') st.alignSelected('bedZ');
      else if (k === 'c') st.alignSelected('centerXY');
      else if (k === 'x') st.mirrorSelected(0);
      else if (k === 'h' && st.isAdmin) st.toggleHoleSelected();
      else if (k === 'l') st.toggleLockSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, catalogModal.open, adminAuth.open, handleSaveProject, openAdminAuth]);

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
        onOpenQueue={() => isAdmin && setActiveModal('queue')}
        onOpenHistory={() => isAdmin && setActiveModal('history')}
        onOpenShortcuts={() => setActiveModal('shortcuts')}
        onOpenSpotlight={() => setActiveModal('spotlight')}
        onOpenSketch={() => setActiveModal('sketch')}
        onOpenLitho={() => setActiveModal('litho')}
        onOpenCatalog={(cat) => openCatalog(cat || 'all')}
        onOpenGuide={(id) => openGuide(id || activePresetId)}
        onOpenAdminAuth={() => openAdminAuth()}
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
        onOpenCatalog={openCatalog}
        onOpenGuide={(id) => openGuide(id)}
        onOpenAdminAuth={() => openAdminAuth()}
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

      {/* Right Floating Inspector */}
      <Inspector
        orbs={orbs}
        audit={audit}
        costs={costs}
        onOpenInquiry={handleOpenInquiry}
        onExport3MF={handleExport3MF}
        onOpenLitho={() => setActiveModal('litho')}
        onOpenGuide={(id) => openGuide(id)}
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
        onOpenCatalog={(cat) => openCatalog(cat || 'all')}
        onOpenGuide={(id) => openGuide(id)}
        onOpenAdminAuth={() => openAdminAuth()}
      />

      {/* Interactive 2D-CAD Sketcher / Lathe & Photo-Lithophane Studios */}
      <SketchPadModal open={activeModal === 'sketch'} onClose={() => setActiveModal(null)} />
      <LithophaneModal open={activeModal === 'litho'} onClose={() => setActiveModal(null)} />

      {/* Full 2.028+ Preset Browser & Print / Paint / Print-Test Guide Modal (ADMIN / INHABER ONLY) */}
      {isAdmin && (
        <PresetGuideModal
          open={catalogModal.open}
          initialView={catalogModal.view}
          initialPresetId={catalogModal.presetId}
          initialCategory={catalogModal.category}
          thumbs={thumbs}
          onClose={() => setCatalogModal((m) => ({ ...m, open: false }))}
          onLoadAndExport3MF={handleLoadAndExport3MF}
        />
      )}

      {/* Admin / Inhaber Passcode Gate Modal */}
      <AdminAuthModal
        open={adminAuth.open}
        reason={adminAuth.reason}
        onClose={() => {
          pendingAdminActionRef.current = null;
          setAdminAuth({ open: false, reason: null });
        }}
        onUnlocked={handleAdminUnlocked}
        onOpenCatalog={(cat) => openCatalog(cat)}
      />

      {/* Subtle Floating Toast / WASM Busy Banner */}
      <div className={`toast ${busyLabel || toastOpen ? 'is-open' : ''}`} id="toast" role="status" aria-live="polite">
        {busyLabel || toast?.text || ''}
      </div>
    </div>
  );
};
