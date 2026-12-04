import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  Brush,
  Combine,
  Copy,
  Cpu,
  Eye,
  EyeOff,
  FlaskConical,
  FlipHorizontal,
  FlipVertical,
  HelpCircle,
  Image as ImageIcon,
  LayoutGrid,
  Layers,
  Lock,
  PenTool,
  Plus,
  Scissors,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Stamp,
  Sun,
  Trash2,
  Type,
  Unlock,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import {
  BUILTIN_FONTS,
  BUILTIN_SVGS,
  FILAMENT_MAP,
  SHAPE_DEFS,
  STYLE_PRESETS,
} from '../data/catalog';
import {
  ALL_PRESETS,
  CATEGORY_COUNTS,
  TOTAL_PRESET_COUNT,
  formatPrintTime,
} from '../data/megaCatalog';
import { requestPaintThumbnails, requestTestThumbnails } from '../engine/thumbnails';
import { useStudioStore } from '../store/useStudioStore';
import { ensureFontLoaded, listCustomFonts, registerCustomFont } from '../engine/textAndSvg';
import { findBlockedBrand } from '../engine/trademark';
import type { ModifierStack, PresetCategory, WorkspaceId } from '../types';

interface LeftProps {
  thumbs: Record<string, string>;
  onExportPNG: (transparent: boolean) => void;
  onExport3MF: () => void;
  onExportSTL: () => void;
  onExportOBJ: () => void;
  onOpenShortcuts: () => void;
  onOpenInquiry: () => void;
  onOpenSketch: () => void;
  onOpenLitho: () => void;
  onOpenCatalog: (cat?: 'all' | 'top' | PresetCategory) => void;
  onOpenGuide: (presetId: string) => void;
  onOpenAdminAuth: () => void;
}

const RAIL_ITEMS: { id: WorkspaceId; label: string; icon: React.ReactNode; title: string; sub: string }[] = [
  { id: 'design', label: 'Vorlagen', icon: <LayoutGrid size={18} strokeWidth={1.7} />, title: 'Produkt-Galerie', sub: `${TOTAL_PRESET_COUNT.toLocaleString('de-DE')} eigendesignte 3D-Vorlagen` },
  { id: 'shapes', label: 'Formen', icon: <Box size={18} strokeWidth={1.7} />, title: 'Formen & CAD', sub: `${SHAPE_DEFS.length} Grund-, Technik- & Loch-Teile` },
  { id: 'text', label: 'Text/SVG', icon: <Type size={18} strokeWidth={1.7} />, title: 'Text, Foto & 2D', sub: 'Schriften, SVG, Foto-Relief & Skizze' },
  { id: 'sculpt', label: 'Stylen', icon: <Brush size={18} strokeWidth={1.7} />, title: 'Stylen & Sculpt', sub: '10 Stile, 11 Deformer, Pinsel & Stempel' },
  { id: 'cad', label: 'CAD', icon: <Combine size={18} strokeWidth={1.7} />, title: 'Profi-CAD (WASM)', sub: 'Booleans, 2D-Skizzierer & Arrays' },
  { id: 'print', label: 'Platten', icon: <Layers size={18} strokeWidth={1.7} />, title: 'Platten & Licht', sub: 'Multi-Bett, HDRI & Studio-Render' },
];

export const LeftRailAndDrawer: React.FC<LeftProps> = ({
  thumbs,
  onExportPNG,
  onExport3MF,
  onExportSTL,
  onExportOBJ,
  onOpenShortcuts,
  onOpenInquiry,
  onOpenSketch,
  onOpenLitho,
  onOpenCatalog,
  onOpenGuide,
  onOpenAdminAuth,
}) => {
  const store = useStudioStore();
  const {
    isAdmin,
    appMode,
    workspace,
    leftOpen,
    activePresetId,
    plates,
    activePlateId,
    selectedIds,
    amsSlots,
    cutRatio,
    hollowWall,
    wasmStatus,
    busyLabel,
    lighting,
    setWorkspace,
    setLeftOpen,
    loadPreset,
    addShape,
    addText3D,
    addSvg3D,
    selectObject,
    selectAll,
    clearActivePlate,
    toggleVisible,
    toggleLockSelected,
    toggleGroupSelected,
    applyStylePreset,
    updateMod,
    resetMods,
    addFunctionalExtra,
    setToolMode,
    bakeSelected,
    subdivideSelectedHD,
    repairSelectedNormals,
    setCutRatio,
    setHollowWall,
    runBoolean,
    runPlaneCut,
    runHollow,
    runHull,
    mirrorSelected,
    matchSelectedSize,
    createLinearArray,
    createRadialArray,
    createHelixArray,
    arrangeActivePlate,
    selectPlate,
    addPlate,
    duplicatePlate,
    deletePlate,
    splitActivePlateByColor,
    setLighting,
    notify,
  } = store;

  const activePlate = plates.find((p) => p.id === activePlateId) || plates[0];
  const primaryObj = activePlate.objects.find((o) => o.id === selectedIds[0]) || null;
  const railMeta = RAIL_ITEMS.find((r) => r.id === workspace) || RAIL_ITEMS[0];

  // Local panel filter & input states
  const [presetQuery, setPresetQuery] = useState('');
  const [presetCat, setPresetCat] = useState<'all' | 'top' | PresetCategory>('all');
  const [presetQuick, setPresetQuick] = useState<'all' | 'fast' | 'easy' | 'nosup'>('all');
  const [presetLimit, setPresetLimit] = useState(48);
  const [shapeQuery, setShapeQuery] = useState('');
  const [shapeCat, setShapeCat] = useState<string>('all');
  const [treeQuery, setTreeQuery] = useState('');

  // Text & SVG state
  const [txtVal, setTxtVal] = useState('JENNY');
  const [txtFont, setTxtFont] = useState('optimer_bold');
  const [txtSize, setTxtSize] = useState(22);
  const [txtDepth, setTxtDepth] = useState(5.5);
  const [txtBevel, setTxtBevel] = useState(0.7);
  const [txtArc, setTxtArc] = useState(0);
  const [txtStanding, setTxtStanding] = useState(true);
  const [tmError, setTmError] = useState<string | null>(null);
  const [customFonts, setCustomFonts] = useState<{ id: string; label: string }[]>(() => listCustomFonts());
  const [svgMode, setSvgMode] = useState<'solid' | 'frame' | 'cutter'>('solid');
  const [svgSize, setSvgSize] = useState(68);
  const [svgH, setSvgH] = useState(12);
  const svgInRef = useRef<HTMLInputElement>(null);
  const fontInRef = useRef<HTMLInputElement>(null);

  // Helix array params
  const [hlxCnt, setHlxCnt] = useState(6);
  const [hlxRad, setHlxRad] = useState(52);
  const [hlxDz, setHlxDz] = useState(12);

  const filteredPresets = useMemo(() => {
    const terms = presetQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return ALL_PRESETS.filter((p) => {
      if (presetCat === 'top' && !p.isFlagship) return false;
      if (presetCat !== 'all' && presetCat !== 'top' && p.category !== presetCat) return false;
      if (presetQuick === 'fast' && (p.printMin ?? 999) > 60) return false;
      if (presetQuick === 'easy' && p.difficulty !== 'Anfänger') return false;
      if (presetQuick === 'nosup' && (p.supports || 'Keine') !== 'Keine') return false;
      if (!terms.length) return true;
      const hay = `${p.code || ''} ${p.title} ${p.subtitle} ${p.tags} ${p.materialType || ''}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [presetQuery, presetCat, presetQuick]);

  const filteredShapes = useMemo(() => {
    const q = shapeQuery.trim().toLowerCase();
    return SHAPE_DEFS.filter((s) => {
      if (!isAdmin && s.isHole) return false;
      if (shapeCat !== 'all' && s.category !== shapeCat) return false;
      if (!q) return true;
      return `${s.name} ${s.kind} ${s.tags}`.toLowerCase().includes(q);
    });
  }, [shapeQuery, shapeCat, isAdmin]);

  const filteredTree = useMemo(() => {
    const q = treeQuery.trim().toLowerCase();
    if (!q) return activePlate.objects;
    return activePlate.objects.filter((o) => o.name.toLowerCase().includes(q));
  }, [activePlate.objects, treeQuery]);

  const modSliders: { key: keyof ModifierStack; label: string; min: number; max: number; step: number; unit: string; mul?: number }[] = [
    { key: 'twist', label: 'Verdrehen (Twist)', min: -360, max: 360, step: 5, unit: '°' },
    { key: 'taper', label: 'Verjüngen (Taper)', min: -65, max: 85, step: 5, unit: '%', mul: 0.01 },
    { key: 'bulge', label: 'Bauchig / Taille', min: -55, max: 75, step: 5, unit: '%', mul: 0.01 },
    { key: 'bend', label: 'Biegen (Bend)', min: -160, max: 160, step: 5, unit: '°' },
    { key: 'flute', label: 'Plissee-Rippen', min: 0, max: 5, step: 0.2, unit: ' mm' },
    { key: 'ripple', label: 'Bambus-Ringe', min: 0, max: 4, step: 0.2, unit: ' mm' },
    { key: 'wave', label: 'Wellen-Struktur', min: 0, max: 5, step: 0.2, unit: ' mm' },
    { key: 'shear', label: 'Schrägstellen', min: -40, max: 40, step: 2, unit: '°' },
    { key: 'inflate', label: 'Aufpolstern / Offset', min: -3, max: 5, step: 0.2, unit: ' mm' },
    { key: 'noise', label: 'Organische Textur', min: 0, max: 3.5, step: 0.2, unit: ' mm' },
    { key: 'bevel', label: 'Weiche Normalen', min: 0, max: 100, step: 5, unit: '%', mul: 0.01 },
  ];

  const handleRailClick = (id: WorkspaceId) => {
    if (workspace === id && leftOpen) setLeftOpen(false);
    else setWorkspace(id);
  };

  return (
    <>
      {/* Signature Sleek Vertical Icon Rail (Entwurf 3!) */}
      <aside className="left-rail" aria-label="Werkzeug-Kategorien">
        {RAIL_ITEMS.map((item) => {
          if (!isAdmin && (item.id === 'cad' || item.id === 'sculpt' || item.id === 'print')) return null;
          if (isAdmin && appMode === 'customer' && (item.id === 'cad' || item.id === 'sculpt')) return null;
          const lbl = !isAdmin && item.id === 'design' ? 'Idee' : item.label;
          const tip = !isAdmin && item.id === 'design' ? 'Eigenes Wunsch-Unikat starten' : item.title;
          return (
            <button
              key={item.id}
              type="button"
              data-rail={item.id}
              className={`rail-btn ${leftOpen && workspace === item.id ? 'is-active' : ''}`}
              title={tip}
              onClick={() => handleRailClick(item.id)}
            >
              {item.icon}
              <span>{lbl}</span>
            </button>
          );
        })}
        <div className="rail-spacer" />
        {isAdmin && appMode === 'customer' && (
          <button
            type="button"
            className="rail-btn"
            title="Alle Profi-Werkzeuge (Jenny PRO)"
            onClick={() => store.setAppMode('pro')}
          >
            <Sliders size={17} strokeWidth={1.7} />
            <span>PRO</span>
          </button>
        )}
        {!isAdmin && (
          <button
            type="button"
            className="rail-btn"
            title="Inhaber- & Admin-Login"
            onClick={onOpenAdminAuth}
          >
            <Lock size={16} strokeWidth={1.7} />
            <span>Admin</span>
          </button>
        )}
        <button type="button" className="rail-btn" title="Tastenkürzel (?)" onClick={onOpenShortcuts}>
          <HelpCircle size={17} strokeWidth={1.7} />
          <span>Hilfe</span>
        </button>
      </aside>

      {/* Floating Left Drawer */}
      <section id="left-panel" className={`left-panel ${leftOpen ? '' : 'is-collapsed'}`} aria-label={railMeta.title}>
        <div className="panel-head">
          <div>
            <h2>{!isAdmin && workspace === 'design' ? 'Eigenes Wunsch-Unikat' : railMeta.title}</h2>
            <small>
              {!isAdmin && workspace === 'design'
                ? 'Freie Idee gestalten & unverbindlich anfragen'
                : !isAdmin && workspace === 'shapes'
                  ? '3D-Grundformen für deine Idee'
                  : railMeta.sub}
            </small>
          </div>
          <button type="button" id="btn-close-left" className="btn btn--sm btn--icon btn--ghost" aria-label="Schließen" onClick={() => setLeftOpen(false)}>
            <X size={14} />
          </button>
        </div>

        <div className="panel-scroll">
          {/* ── PANE: CUSTOMER SAFE DESIGN STARTERS (Zero finished shop designs exposed!) ── */}
          {workspace === 'design' && !isAdmin && (
            <div id="customer-wish-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="card-soft" style={{ gap: 6, borderColor: 'var(--accent-ring)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: 'var(--fg)' }}>
                  <ShieldCheck size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  <span>Design- &amp; Urheberrechtsschutz</span>
                </div>
                <span style={{ fontSize: 10.5, lineHeight: 1.45, color: 'var(--muted)' }}>
                  Unsere fertigen Atelier-Produkte sind im 3D-Studio geschützt und nur für Inhaber / Admins einsehbar. Hier gestaltest du deine eigene Wunsch-Idee und sendest sie direkt als Anfrage.
                </span>
              </div>

              <span className="sec-lbl">So kannst du starten</span>

              <button
                type="button"
                id="btn-cust-empty"
                className={`cust-starter-card ${activePresetId === 'empty' ? 'is-active' : ''}`}
                onClick={() => loadPreset('empty')}
              >
                <LayoutGrid size={16} />
                <div>
                  <strong>Leere Bauplatte (Frei)</strong>
                  <small>Komplett eigene Form mit Grundkörpern bauen</small>
                </div>
              </button>

              <button
                type="button"
                id="btn-cust-plaque"
                className={`cust-starter-card ${activePresetId === 'customer-plaque' ? 'is-active' : ''}`}
                onClick={() => loadPreset('customer-plaque')}
              >
                <Type size={16} />
                <div>
                  <strong>Wunschtext-Plakette</strong>
                  <small>Schlichter Rohling mit deinem eigenen Namen</small>
                </div>
              </button>

              <button
                type="button"
                id="btn-cust-tag"
                className={`cust-starter-card ${activePresetId === 'customer-tag' ? 'is-active' : ''}`}
                onClick={() => loadPreset('customer-tag')}
              >
                <Sparkles size={16} />
                <div>
                  <strong>Schlüsselanhänger-Rohling</strong>
                  <small>Neutraler Anhänger mit Öse &amp; Wunschtext</small>
                </div>
              </button>

              <button
                type="button"
                id="btn-cust-litho"
                className="cust-starter-card"
                onClick={onOpenLitho}
              >
                <ImageIcon size={16} />
                <div>
                  <strong>Eigenes Foto-Lithophan</strong>
                  <small>Dein Foto als leuchtendes 3D-Relief hochladen</small>
                </div>
              </button>

              <button
                type="button"
                id="btn-cust-sketch"
                className="cust-starter-card"
                onClick={onOpenSketch}
              >
                <PenTool size={16} />
                <div>
                  <strong>Eigene 2D-Skizze → 3D</strong>
                  <small>Kontur zeichnen oder Drehkörper entwerfen</small>
                </div>
              </button>

              <div className="field-grid-2" style={{ marginTop: 2 }}>
                <button type="button" className="btn btn--sm" onClick={() => setWorkspace('shapes')}>
                  <Box size={12} /> Grundformen
                </button>
                <button type="button" className="btn btn--sm" onClick={() => setWorkspace('text')}>
                  <Type size={12} /> Text &amp; SVG
                </button>
              </div>

              <div className="card-soft" style={{ gap: 6, marginTop: 4 }}>
                <span style={{ fontSize: 10.5, color: 'var(--muted)', lineHeight: 1.4 }}>
                  Suchst du unsere fertigen Vasen, Adventskalender oder Lichtobjekte?
                </span>
                <a
                  href="../index.html#bestseller"
                  className="btn btn--sm btn--full"
                  style={{ textDecoration: 'none', textAlign: 'center' }}
                >
                  Fertige Kollektion im Shop ansehen
                </a>
              </div>

              <button
                type="button"
                className="btn btn--sm btn--ghost btn--full"
                style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}
                onClick={onOpenAdminAuth}
              >
                <Lock size={11} /> Inhaber / Admin? Vollzugriff entsperren
              </button>
            </div>
          )}

          {/* ── PANE: DESIGN (ADMIN ONLY — 2.028 Original Parametric 3D Presets + Print Tests + Paint Guides!) ── */}
          {workspace === 'design' && isAdmin && (
            <>
              <div className="field-grid-2" style={{ gap: 5 }}>
                <button type="button" id="btn-open-mega-catalog" className="btn btn--gold btn--sm" onClick={() => onOpenCatalog('all')}>
                  <BookOpen size={11} /> {TOTAL_PRESET_COUNT.toLocaleString('de-DE')} Katalog
                </button>
                <button
                  type="button"
                  id="btn-open-print-tests"
                  className="btn btn--sm"
                  onClick={() => {
                    requestTestThumbnails();
                    onOpenCatalog('test');
                  }}
                >
                  <FlaskConical size={11} /> 100 Drucktests
                </button>
              </div>
              <div className="search-wrap">
                <Search size={13} />
                <input
                  id="studio-search"
                  type="search"
                  className="search-in"
                  placeholder={`${TOTAL_PRESET_COUNT.toLocaleString('de-DE')} Vorlagen / Test / A0001…`}
                  value={presetQuery}
                  onChange={(e) => { setPresetQuery(e.target.value); setPresetLimit(48); }}
                />
              </div>
              <div className="pill-row" id="studio-cat-pills">
                {([
                  ['all', `Alle (${CATEGORY_COUNTS.all.toLocaleString('de-DE')})`],
                  ['top', `Top (${CATEGORY_COUNTS.top})`],
                  ['test', `Tests (${CATEGORY_COUNTS.test})`],
                  ['calendar', 'Kalender'],
                  ['home', 'Deko'],
                  ['tech', 'Technik'],
                  ['gift', 'Geschenke'],
                  ['paint', 'Bemalen'],
                ] as ['all' | 'top' | PresetCategory, string][]).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    data-scat={k}
                    className={`fpill ${presetCat === k ? 'is-active' : ''}`}
                    onClick={() => {
                      setPresetCat(k);
                      setPresetLimit(48);
                      if (k === 'test') requestTestThumbnails();
                      else if (k === 'paint') requestPaintThumbnails();
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="pill-row" style={{ gap: 3 }}>
                {([
                  ['all', 'Alle Zeiten'],
                  ['fast', '< 1 h'],
                  ['easy', 'Anfänger'],
                  ['nosup', '0 Stützen'],
                ] as const).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className={`fpill fpill--tiny ${presetQuick === k ? 'is-active' : ''}`}
                    onClick={() => { setPresetQuick(k); setPresetLimit(48); }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 9.6, color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', padding: '0 2px' }}>
                <span>{filteredPresets.length.toLocaleString('de-DE')} Treffer · markenfrei</span>
                <span>{Math.min(presetLimit, filteredPresets.length)} sichtbar</span>
              </div>
              <div className="thumb-grid">
                {filteredPresets.slice(0, presetLimit).map((p) => {
                  const img = thumbs[p.thumbKey || `preset:${p.id}`];
                  const pal = p.amsPalette || ['pearl', 'gold'];
                  return (
                    <div
                      key={p.id}
                      data-preset={p.id}
                      role="button"
                      tabIndex={0}
                      className={`thumb-card ${activePresetId === p.id ? 'is-active' : ''}`}
                      onClick={() => loadPreset(p.id)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadPreset(p.id); } }}
                    >
                      <div className="thumb-img-box">
                        {img ? (
                          <img src={img} alt={p.title} />
                        ) : (
                          <Box size={22} style={{ opacity: 0.25 }} />
                        )}
                        {p.badge ? (
                          <span className="thumb-badge">{p.badge}</span>
                        ) : p.code && !p.isFlagship ? (
                          <span className="thumb-badge">{p.code}</span>
                        ) : null}
                        <button
                          type="button"
                          className="thumb-guide-btn"
                          title={p.category === 'test' ? 'Drucktest-Anleitung & Soll-Maße' : 'Druckzeit, Bedarf & Maltipps'}
                          aria-label={`Guide für ${p.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenGuide(p.id);
                          }}
                        >
                          <BookOpen size={10} />
                        </button>
                      </div>
                      <div className="thumb-meta">
                        <strong>{p.title}</strong>
                        <span>{p.subtitle}</span>
                        <div className="thumb-foot">
                          <span className="thumb-time">{formatPrintTime(p.printMin ?? 60)} · {p.grams ?? 0}g</span>
                          <span className="ams-mini-dots">
                            {pal.slice(0, 3).map((fid, i) => (
                              <i key={i} style={{ background: FILAMENT_MAP[fid]?.hex || '#efeae2' }} />
                            ))}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {presetLimit < filteredPresets.length && (
                <button
                  type="button"
                  id="btn-drawer-more-presets"
                  className="btn btn--sm btn--full"
                  onClick={() => setPresetLimit((n) => n + 48)}
                >
                  +48 weitere laden (noch {(filteredPresets.length - presetLimit).toLocaleString('de-DE')})
                </button>
              )}
            </>
          )}

          {/* ── PANE: SHAPES (32 Real 3D Thumbnail CAD Shapes!) ── */}
          {workspace === 'shapes' && (
            <>
              <div className="search-wrap">
                <Search size={13} />
                <input
                  id="shape-search"
                  type="search"
                  className="search-in"
                  placeholder="32 Formen & Gewinde suchen…"
                  value={shapeQuery}
                  onChange={(e) => setShapeQuery(e.target.value)}
                />
              </div>
              <div className="pill-row">
                {[
                  ['all', 'Alle'],
                  ['basic', 'Basis'],
                  ['tech', 'Technik'],
                  ['deco', 'Deko'],
                  ['calendar', 'Möbel'],
                  ['hole', 'Löcher'],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className={`fpill ${shapeCat === k ? 'is-active' : ''}`}
                    onClick={() => setShapeCat(k)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="thumb-grid thumb-grid--3">
                {filteredShapes.map((s) => {
                  const key = `shape:${s.kind}:${s.isHole ? 'h' : 's'}`;
                  const img = thumbs[key];
                  return (
                    <button
                      key={`${s.kind}-${s.name}`}
                      type="button"
                      data-add-shape={s.kind}
                      data-is-hole={s.isHole ? '1' : '0'}
                      className={`thumb-card ${s.isHole ? 'thumb-card--hole' : ''}`}
                      onClick={() => addShape(s.kind, !!s.isHole)}
                    >
                      <div className="thumb-img-box">
                        {img ? <img src={img} alt={s.name} /> : <Box size={16} style={{ opacity: 0.25 }} />}
                        {s.isHole && <span className="thumb-badge" style={{ color: 'var(--accent)' }}>Loch</span>}
                      </div>
                      <div className="thumb-meta">
                        <strong>{s.name}</strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ── PANE: TRUE 3D TEXT (FONTS + TTF UPLOAD), PHOTO-LITHOPHANE, 2D SKETCH & SVG ── */}
          {workspace === 'text' && (
            <>
              <div className="card-soft">
                <span className="sec-lbl">Spezial-Werkzeuge (Phase 4)</span>
                <div className="field-grid-2">
                  <button type="button" id="btn-open-sketch" className="btn btn--gold btn--sm" onClick={onOpenSketch}>
                    <PenTool size={12} /> 2D-Skizze / Lathe
                  </button>
                  <button type="button" id="btn-open-litho" className="btn btn--gold btn--sm" onClick={onOpenLitho}>
                    <ImageIcon size={12} /> Foto-Lithophan
                  </button>
                </div>
                {isAdmin && (
                  <button type="button" id="btn-open-stamp" className="btn btn--sm btn--full" onClick={() => setToolMode('stamp')}>
                    <Stamp size={12} /> Auf-Fläche-Stempeln (Zahlen 1–24 &amp; Motive)
                  </button>
                )}
              </div>

              <div className="card-soft">
                <span className="sec-lbl">Echte 3D-Typografie (Bézier)</span>
                <input
                  id="text-val"
                  type="text"
                  className="txt-in"
                  maxLength={28}
                  placeholder="Name oder Wort…"
                  value={txtVal}
                  onChange={(e) => {
                    setTxtVal(e.target.value);
                    setTmError(findBlockedBrand(e.target.value));
                  }}
                />
                {tmError && (
                  <div className="alert-tm" id="text-tm-alert">
                    Markenschutz: „{tmError}“ ist geschützt und wird nicht gedruckt.
                  </div>
                )}
                <div className="field-grid-2">
                  <select
                    className="sel-in"
                    id="text-font"
                    value={txtFont}
                    onChange={(e) => {
                      const next = e.target.value;
                      setTxtFont(next);
                      void ensureFontLoaded(next);
                    }}
                    aria-label="Schriftart"
                  >
                    {BUILTIN_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                    {customFonts.map((f) => <option key={f.id} value={f.id}>Eigene: {f.label}</option>)}
                  </select>
                  <button type="button" className="btn btn--sm" onClick={() => fontInRef.current?.click()}>
                    <Upload size={12} /> .TTF / .OTF
                  </button>
                  <input
                    ref={fontInRef}
                    type="file"
                    accept=".ttf,.otf,.woff"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const reg = await registerCustomFont(f.name, await f.arrayBuffer());
                        setCustomFonts(listCustomFonts());
                        setTxtFont(reg.id);
                        notify(`Schriftart „${reg.label}“ geladen`);
                      } catch {
                        notify('Schriftdatei konnte nicht gelesen werden');
                      }
                      e.target.value = '';
                    }}
                  />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>Schriftgröße</span><span className="slider-val">{txtSize} mm</span></div>
                  <input type="range" className="studio-range" min={8} max={48} step={1} value={txtSize} onChange={(e) => setTxtSize(Number(e.target.value))} />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>3D-Tiefe</span><span className="slider-val">{txtDepth.toFixed(1)} mm</span></div>
                  <input type="range" className="studio-range" min={1.5} max={22} step={0.5} value={txtDepth} onChange={(e) => setTxtDepth(Number(e.target.value))} />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>Kanten-Fase (Bevel)</span><span className="slider-val">{txtBevel.toFixed(1)} mm</span></div>
                  <input type="range" className="studio-range" min={0} max={2.5} step={0.1} value={txtBevel} onChange={(e) => setTxtBevel(Number(e.target.value))} />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>Bogen-Radius</span><span className="slider-val">{txtArc < 20 ? 'Gerade' : `R ${txtArc} mm`}</span></div>
                  <input type="range" className="studio-range" min={0} max={140} step={5} value={txtArc} onChange={(e) => setTxtArc(Number(e.target.value))} />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, cursor: 'pointer' }}>
                  <input type="checkbox" checked={txtStanding} onChange={(e) => setTxtStanding(e.target.checked)} />
                  <span>Stehender Aufsteller mit Sockel</span>
                </label>
                <button
                  type="button"
                  id="btn-add-text"
                  className="btn btn--primary btn--full"
                  onClick={() => {
                    const blocked = addText3D({
                      text: txtVal,
                      font: txtFont,
                      size: txtSize,
                      depth: txtDepth,
                      bevel: txtBevel,
                      arcRadius: txtArc,
                      standing: txtStanding,
                      filamentId: 'gold',
                    });
                    setTmError(blocked);
                  }}
                >
                  <Type size={13} /> 3D-Schriftzug einfügen
                </button>
              </div>

              <div className="card-soft">
                <span className="sec-lbl">SVG-Vektor &amp; Logo zu 3D</span>
                <div className="chip-bar">
                  {([['solid', 'Massiv'], ['frame', 'Rahmen'], ['cutter', 'Ausstecher']] as const).map(([m, l]) => (
                    <button key={m} type="button" className={`chip ${svgMode === m ? 'is-active' : ''}`} onClick={() => setSvgMode(m)}>
                      {l}
                    </button>
                  ))}
                </div>
                <div className="field-grid-2">
                  <div className="num-box">
                    <label>Größe (mm)</label>
                    <input type="number" className="num-in" value={svgSize} min={16} max={220} onChange={(e) => setSvgSize(Number(e.target.value) || 68)} />
                  </div>
                  <div className="num-box">
                    <label>Höhe (mm)</label>
                    <input type="number" className="num-in" value={svgH} min={1.6} max={60} step={0.5} onChange={(e) => setSvgH(Number(e.target.value) || 12)} />
                  </div>
                </div>
                <div className="svg-motif-grid">
                  {BUILTIN_SVGS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="svg-motif-btn"
                      onClick={() => addSvg3D({ name: m.name, svg: m.svg, sizeMm: svgSize, height: svgH, bevel: 0.8, mode: svgMode, filamentId: svgMode === 'cutter' ? 'wood' : 'gold' })}
                    >
                      <span dangerouslySetInnerHTML={{ __html: m.svg }} />
                      <span>{m.name}</span>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn--full" onClick={() => svgInRef.current?.click()}>
                  <Upload size={13} /> Eigene .SVG-Grafik hochladen
                </button>
                <input
                  ref={svgInRef}
                  type="file"
                  accept=".svg"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const blocked = findBlockedBrand(f.name);
                    if (blocked) { notify(`Markenschutz: Dateiname enthält „${blocked}“`); e.target.value = ''; return; }
                    const txt = await f.text();
                    addSvg3D({ name: f.name.replace(/\.svg$/i, ''), svg: txt, sizeMm: svgSize, height: svgH, bevel: 0.7, mode: svgMode });
                    e.target.value = '';
                  }}
                />
                <small style={{ fontSize: 9.6, color: 'var(--muted)', lineHeight: 1.35 }}>
                  Hinweis: Bitte nur eigene Grafiken oder lizenzfreie Motive ohne Markenrechte hochladen.
                </small>
              </div>
            </>
          )}

          {/* ── PANE: SCULPT & LIVE DEFORMERS ── */}
          {workspace === 'sculpt' && isAdmin && (
            <>
              <div className="card-soft">
                <span className="sec-lbl">Direktes 3D-Modellieren</span>
                <button type="button" id="btn-launch-sculpt" className="btn btn--primary btn--full" onClick={() => setToolMode('sculpt')}>
                  <Brush size={13} /> 3D-Pinsel starten (Taste 4)
                </button>
                <div className="field-grid-3">
                  <button type="button" className="btn btn--sm" onClick={subdivideSelectedHD}>Netz HD</button>
                  <button type="button" className="btn btn--sm" onClick={bakeSelected}>Einbacken</button>
                  <button type="button" className="btn btn--sm" onClick={resetMods}>Reset</button>
                </div>
              </div>

              <span className="sec-lbl">10 Designer Form-Stile (1 Klick)</span>
              <div className="style-grid">
                {STYLE_PRESETS.map((sp) => (
                  <button key={sp.id} type="button" data-style-preset={sp.id} className="style-card" onClick={() => applyStylePreset(sp.id)}>
                    <strong>{sp.title}</strong>
                    <span>{sp.subtitle}</span>
                  </button>
                ))}
              </div>

              <div className="card-soft">
                <span className="sec-lbl">11 Live-Verformungs-Regler</span>
                {modSliders.map((ms) => {
                  const raw = primaryObj ? (primaryObj.mods[ms.key] ?? 0) : 0;
                  const displayVal = ms.mul ? Math.round(raw / ms.mul) : Number(raw.toFixed(1));
                  return (
                    <div key={ms.key} className="slider-row">
                      <div className="slider-head">
                        <span>{ms.label}</span>
                        <span className="slider-val">{displayVal}{ms.unit}</span>
                      </div>
                      <input
                        type="range"
                        className="studio-range"
                        disabled={!primaryObj}
                        min={ms.min}
                        max={ms.max}
                        step={ms.step}
                        value={displayVal}
                        onChange={(e) => updateMod(ms.key, Number(e.target.value) * (ms.mul || 1), false)}
                        onPointerUp={(e) => updateMod(ms.key, Number((e.target as HTMLInputElement).value) * (ms.mul || 1), true)}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="card-soft">
                <span className="sec-lbl">6 Funktions-Extras (1 Klick)</span>
                <div className="field-grid-2">
                  <button type="button" className="btn btn--sm" onClick={() => addFunctionalExtra('plinth')}>Atelier-Sockel</button>
                  <button type="button" className="btn btn--sm" onClick={() => addFunctionalExtra('eyelet')}>Aufhänge-Öse</button>
                  <button type="button" className="btn btn--sm" onClick={() => addFunctionalExtra('magnet')}>Loch Magnet Ø8</button>
                  <button type="button" className="btn btn--sm" onClick={() => addFunctionalExtra('screw')}>Loch M4</button>
                  <button type="button" className="btn btn--sm" onClick={() => addFunctionalExtra('drain')}>Ablauf Ø10</button>
                  <button type="button" className="btn btn--sm" onClick={() => addFunctionalExtra('pin')}>Passstift Ø6</button>
                </div>
              </div>
            </>
          )}

          {/* ── PANE: REAL MANIFOLD-3D WASM CAD ── */}
          {workspace === 'cad' && isAdmin && (
            <>
              <div className="field-grid-2">
                <button type="button" className="btn btn--gold btn--sm" onClick={onOpenSketch}>
                  <PenTool size={12} /> 2D-Skizzierer
                </button>
                <button type="button" className="btn btn--sm" onClick={onOpenLitho}>
                  <ImageIcon size={12} /> Foto-Relief
                </button>
              </div>

              <div className="card-soft">
                <div className="sec-lbl">
                  <span>Boolean CSG (Manifold)</span>
                  <span className="wasm-badge" id="wasm-status-badge">
                    <Cpu size={10} /> {wasmStatus === 'ready' ? 'WASM Aktiv' : 'Lädt…'}
                  </span>
                </div>
                <button type="button" id="btn-csg-sub" className="btn btn--primary btn--full" disabled={!!busyLabel} onClick={() => void runBoolean('subtract')}>
                  <Scissors size={13} /> Ausschneiden (Subtract)
                </button>
                <div className="field-grid-2">
                  <button type="button" id="btn-csg-union" className="btn btn--sm" disabled={!!busyLabel} onClick={() => void runBoolean('union')}>Vereinen (Union)</button>
                  <button type="button" id="btn-csg-inter" className="btn btn--sm" disabled={!!busyLabel} onClick={() => void runBoolean('intersect')}>Schnittmenge</button>
                </div>
                <button type="button" id="btn-csg-hull" className="btn btn--sm btn--full" disabled={!!busyLabel} onClick={() => void runHull()}>
                  Konvexe Hülle bilden (Hull)
                </button>
              </div>

              <div className="card-soft">
                <span className="sec-lbl">Wasserdicht Aushöhlen (Shell)</span>
                <div className="slider-row">
                  <div className="slider-head"><span>Wandstärke</span><span className="slider-val">{hollowWall.toFixed(1)} mm</span></div>
                  <input type="range" className="studio-range" min={1.6} max={12} step={0.4} value={hollowWall} onChange={(e) => setHollowWall(Number(e.target.value))} />
                </div>
                <button type="button" id="btn-cad-hollow" className="btn btn--gold btn--sm btn--full" disabled={!!busyLabel} onClick={() => void runHollow()}>
                  Gefäß / Box aushöhlen
                </button>
              </div>

              <div className="card-soft">
                <span className="sec-lbl">Ebenen-Schnitt (Plane Cut)</span>
                <div className="slider-row">
                  <div className="slider-head"><span>Schnitt-Position</span><span className="slider-val" id="cut-offset-v">{Math.round(cutRatio * 100)}%</span></div>
                  <input id="cut-offset" type="range" className="studio-range" min={15} max={85} step={5} value={Math.round(cutRatio * 100)} onChange={(e) => setCutRatio(Number(e.target.value) / 100)} />
                </div>
                <div className="field-grid-3">
                  <button type="button" data-cut-axis="x" className="btn btn--sm" disabled={!!busyLabel} onClick={() => void runPlaneCut('x')}>Teilen X</button>
                  <button type="button" data-cut-axis="y" className="btn btn--sm" disabled={!!busyLabel} onClick={() => void runPlaneCut('y')}>Teilen Y</button>
                  <button type="button" data-cut-axis="z" className="btn btn--sm" disabled={!!busyLabel} onClick={() => void runPlaneCut('z')}>Teilen Z</button>
                </div>
              </div>

              <div className="card-soft">
                <span className="sec-lbl">Muster &amp; 3D-Helix-Arrays</span>
                <div className="field-grid-2">
                  <button type="button" className="btn btn--sm" onClick={() => createLinearArray(3)}>Reihe 3×</button>
                  <button type="button" className="btn btn--sm" onClick={() => createLinearArray(5)}>Reihe 5×</button>
                  <button type="button" className="btn btn--sm" onClick={() => createRadialArray(4)}>Kreis 4×</button>
                  <button type="button" className="btn btn--sm" onClick={() => createRadialArray(8)}>Kreis 8×</button>
                </div>
                <div className="field-grid-3">
                  <div className="num-box"><label>Stück</label><input type="number" id="hlx-cnt" className="num-in" value={hlxCnt} min={3} max={24} onChange={(e) => setHlxCnt(Number(e.target.value) || 6)} /></div>
                  <div className="num-box"><label>Rad</label><input type="number" id="hlx-rad" className="num-in" value={hlxRad} min={12} max={120} onChange={(e) => setHlxRad(Number(e.target.value) || 52)} /></div>
                  <div className="num-box"><label>ΔZ</label><input type="number" id="hlx-dz" className="num-in" value={hlxDz} min={0} max={50} onChange={(e) => setHlxDz(Number(e.target.value) || 12)} /></div>
                </div>
                <button type="button" id="btn-helix-build" className="btn btn--sm btn--full" onClick={() => createHelixArray(hlxCnt, hlxRad, hlxDz)}>
                  <Sparkles size={12} /> 3D-Helix-Spirale bauen
                </button>
              </div>

              <div className="card-soft">
                <span className="sec-lbl">Spiegeln, Netz &amp; Ausrichten</span>
                <div className="field-grid-2">
                  <button type="button" className="btn btn--sm" onClick={() => mirrorSelected(0)}><FlipHorizontal size={12} /> Spiegeln X</button>
                  <button type="button" className="btn btn--sm" onClick={() => mirrorSelected(1)}><FlipVertical size={12} /> Spiegeln Y</button>
                  <button type="button" className="btn btn--sm" onClick={bakeSelected}>Einbacken</button>
                  <button type="button" className="btn btn--sm" onClick={repairSelectedNormals}><Wrench size={12} /> Reparieren</button>
                  <button type="button" className="btn btn--sm" onClick={matchSelectedSize}>Größe gleich</button>
                  <button type="button" className="btn btn--sm" onClick={arrangeActivePlate}>Auto-Layout</button>
                </div>
              </div>
            </>
          )}

          {/* ── PANE: MULTI-BUILD-PLATES, STUDIO LIGHTING & RENDER ── */}
          {workspace === 'print' && isAdmin && (
            <>
              <div className="card-soft">
                <div className="sec-lbl">
                  <span>Multi-Bauplatten ({plates.length})</span>
                  <button type="button" className="btn btn--sm" style={{ height: 21 }} onClick={() => addPlate()}>
                    <Plus size={11} /> Neu
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {plates.map((pl) => (
                    <div
                      key={pl.id}
                      className={`tree-row ${pl.id === activePlateId ? 'is-selected' : ''}`}
                      onClick={() => selectPlate(pl.id)}
                    >
                      <Layers size={12} />
                      <span className="tree-name">{pl.name}</span>
                      <span className="tree-tag">{pl.objects.length} T</span>
                      <button type="button" className="tree-icon-btn" title="Platte duplizieren" onClick={(e) => { e.stopPropagation(); duplicatePlate(pl.id); }}>
                        <Copy size={11} />
                      </button>
                      {plates.length > 1 && (
                        <button type="button" className="tree-icon-btn" title="Platte löschen" onClick={(e) => { e.stopPropagation(); deletePlate(pl.id); }}>
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" id="btn-split-colors" className="btn btn--gold btn--sm btn--full" onClick={splitActivePlateByColor}>
                  <Layers size={12} /> Nach AMS-Farben auf Platten trennen
                </button>
                <button type="button" className="btn btn--sm btn--full" onClick={arrangeActivePlate}>
                  Teile flach auf Platte sortieren
                </button>
              </div>

              <div className="card-soft">
                <span className="sec-lbl"><Sun size={11} /> HDRI Studio-Licht &amp; Kamera</span>
                <div className="slider-row">
                  <div className="slider-head"><span>Licht-Winkel (Azimut)</span><span className="slider-val">{lighting.azimuth}°</span></div>
                  <input type="range" className="studio-range" min={0} max={360} step={4} value={lighting.azimuth} onChange={(e) => setLighting({ azimuth: Number(e.target.value) })} />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>Licht-Höhe (Elevation)</span><span className="slider-val">{lighting.elevation}°</span></div>
                  <input type="range" className="studio-range" min={20} max={82} step={2} value={lighting.elevation} onChange={(e) => setLighting({ elevation: Number(e.target.value) })} />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>Belichtung (Exposure)</span><span className="slider-val">{Math.round(lighting.exposure * 100)}%</span></div>
                  <input type="range" className="studio-range" min={70} max={148} step={2} value={Math.round(lighting.exposure * 100)} onChange={(e) => setLighting({ exposure: Number(e.target.value) / 100 })} />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>HDRI-Spiegelung</span><span className="slider-val">{Math.round(lighting.envIntensity * 100)}%</span></div>
                  <input type="range" className="studio-range" min={30} max={170} step={5} value={Math.round(lighting.envIntensity * 100)} onChange={(e) => setLighting({ envIntensity: Number(e.target.value) / 100 })} />
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>Kamera-Brennweite (FOV)</span><span className="slider-val">{lighting.fov}°</span></div>
                  <input type="range" className="studio-range" min={20} max={58} step={1} value={lighting.fov} onChange={(e) => setLighting({ fov: Number(e.target.value) })} />
                </div>
                <div className="field-grid-2" style={{ fontSize: 10.6 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input type="checkbox" checked={lighting.layerLines} onChange={(e) => setLighting({ layerLines: e.target.checked })} />
                    <span>Schichtlinien</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input type="checkbox" checked={lighting.showCage} onChange={(e) => setLighting({ showCage: e.target.checked })} />
                    <span>Bauraum-Käfig</span>
                  </label>
                </div>
              </div>

              <div className="card-soft">
                <span className="sec-lbl">Studio-Render &amp; Export</span>
                <div className="field-grid-2">
                  <button type="button" className="btn btn--sm" onClick={() => onExportPNG(false)}>Foto .PNG</button>
                  <button type="button" className="btn btn--sm" onClick={() => onExportPNG(true)}>Transparent</button>
                </div>
                <button type="button" className="btn btn--gold btn--sm btn--full" onClick={onExport3MF}>Mehrfarb-.3MF (Bambu Studio)</button>
                <div className="field-grid-2">
                  <button type="button" className="btn btn--sm" onClick={onExportSTL}>Binär-.STL</button>
                  <button type="button" className="btn btn--sm" onClick={onExportOBJ}>Wavefront .OBJ</button>
                </div>
                <button type="button" className="btn btn--primary btn--full" onClick={onOpenInquiry}>Druckauftrag an Jenny senden</button>
              </div>
            </>
          )}
        </div>

        {/* ── Docked Non-Destructive CAD Construction Tree in Jenny PRO Mode (Entwurf 2 Signature!) ── */}
        {appMode === 'pro' && (
          <div className="cad-tree-box" id="cad-tree-box">
            <div className="cad-tree-head">
              <span>CAD-Konstruktion ({activePlate.objects.length})</span>
              <div style={{ display: 'flex', gap: 2 }}>
                <button type="button" className="tree-icon-btn" title="Alle auswählen" onClick={selectAll}><LayoutGrid size={11} /></button>
                <button type="button" className="tree-icon-btn" title="Gruppieren / Auflösen" onClick={toggleGroupSelected}><Combine size={11} /></button>
                <button type="button" className="tree-icon-btn" title="Platte leeren" onClick={clearActivePlate}><Trash2 size={11} /></button>
              </div>
            </div>
            {activePlate.objects.length > 6 && (
              <div style={{ padding: '4px 7px 2px' }}>
                <input
                  type="search"
                  className="txt-in"
                  style={{ height: 24, fontSize: 10.2 }}
                  placeholder="Teile filtern…"
                  value={treeQuery}
                  onChange={(e) => setTreeQuery(e.target.value)}
                />
              </div>
            )}
            <div className="cad-tree-list" id="scene-tree">
              {filteredTree.length === 0 ? (
                <div style={{ padding: 14, textAlign: 'center', fontSize: 10.4, color: 'var(--dim)' }}>
                  Bauplatte ist leer
                </div>
              ) : (
                filteredTree.map((o) => {
                  const isSel = selectedIds.includes(o.id);
                  const fid = o.amsSlot !== null && o.amsSlot !== undefined && amsSlots[o.amsSlot] ? amsSlots[o.amsSlot] : o.filamentId;
                  const hex = o.isHole ? '#c91872' : (o.customHex || FILAMENT_MAP[fid]?.hex || '#efeae2');
                  return (
                    <React.Fragment key={o.id}>
                      <div
                        className={`tree-row ${isSel ? 'is-selected' : ''}`}
                        onClick={(e) => selectObject(o.id, e.shiftKey)}
                      >
                        <span className="tree-dot" style={{ background: hex, opacity: o.isHole ? 0.5 : 1 }} />
                        <span className="tree-name" style={{ opacity: o.visible ? 1 : 0.4 }}>{o.name}</span>
                        {o.isHole && <span className="tree-tag" style={{ color: 'var(--accent)' }}>LOCH</span>}
                        {o.groupId && <span className="tree-tag">GRP</span>}
                        <button type="button" className="tree-icon-btn" aria-label="Sichtbarkeit" onClick={(e) => { e.stopPropagation(); toggleVisible(o.id); }}>
                          {o.visible ? <Eye size={11} /> : <EyeOff size={11} />}
                        </button>
                        <button type="button" className="tree-icon-btn" aria-label="Sperren" onClick={(e) => { e.stopPropagation(); toggleLockSelected(o.id); }}>
                          {o.locked ? <Lock size={11} /> : <Unlock size={11} />}
                        </button>
                      </div>
                      {isSel && selectedIds.length === 1 && o.cadOps.length > 0 && (
                        <div className="tree-ops">
                          {o.cadOps.slice(-4).map((op) => (
                            <div key={op.id} className="tree-op-item">
                              <span>{op.label}</span>
                              {op.detail && <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 9, opacity: 0.7 }}>{op.detail}</span>}
                            </div>
                          ))}
                        </div>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
};
