import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Box,
  Check,
  CheckSquare,
  Clock,
  Download,
  FlaskConical,
  LayoutGrid,
  Package,
  Paintbrush,
  Printer,
  Search,
  SlidersHorizontal,
  Square,
  Weight,
  Wrench,
  X,
} from 'lucide-react';
import { FILAMENT_MAP } from '../data/catalog';
import {
  ALL_PRESETS,
  CATEGORY_COUNTS,
  CATEGORY_LABELS,
  PRESET_BY_ID,
  formatPrintTime,
  getPresetGuide,
} from '../data/megaCatalog';
import { downloadBlob } from '../engine/exporters';
import { requestPaintThumbnails, requestTestThumbnails } from '../engine/thumbnails';
import { useStudioStore } from '../store/useStudioStore';
import type { PresetCategory, PresetDef } from '../types';

export type GuideModalView = 'guide' | 'browser';

interface PresetGuideModalProps {
  open: boolean;
  initialView: GuideModalView;
  initialPresetId: string;
  initialCategory?: 'all' | 'top' | PresetCategory;
  thumbs: Record<string, string>;
  onClose: () => void;
  onLoadAndExport3MF: (presetId: string) => void;
}

const CHECK_STORAGE_KEY = 'j3d_studio_test_checks_v1';

function loadChecks(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(CHECK_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const PresetGuideModal: React.FC<PresetGuideModalProps> = ({
  open,
  initialView,
  initialPresetId,
  initialCategory = 'all',
  thumbs,
  onClose,
  onLoadAndExport3MF,
}) => {
  const loadPreset = useStudioStore((s) => s.loadPreset);
  const setSlicer = useStudioStore((s) => s.setSlicer);
  const notify = useStudioStore((s) => s.notify);
  const activePresetId = useStudioStore((s) => s.activePresetId);

  const [view, setView] = useState<GuideModalView>(initialView);
  const [guideId, setGuideId] = useState<string>(initialPresetId || 'adventshaus');
  const [checks, setChecks] = useState<Record<string, boolean>>(() => loadChecks());

  // Large browser filter state
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | 'top' | PresetCategory>(initialCategory);
  const [matFilter, setMatFilter] = useState<string>('ALL');
  const [quickFilter, setQuickFilter] = useState<'all' | 'fast' | 'easy' | 'nosup'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'time-asc' | 'grams-asc' | 'name'>('featured');
  const [visibleLimit, setVisibleLimit] = useState(60);

  useEffect(() => {
    if (!open) return;
    setView(initialView);
    setGuideId(initialPresetId || activePresetId || 'adventshaus');
    if (initialCategory) setCat(initialCategory);
    if (initialCategory === 'test' || initialView === 'browser') {
      requestTestThumbnails();
    }
    if (initialCategory === 'paint') {
      requestPaintThumbnails();
    }
  }, [open, initialView, initialPresetId, initialCategory, activePresetId]);

  useEffect(() => {
    if (!open) return;
    if (cat === 'test') requestTestThumbnails();
    else if (cat === 'paint') requestPaintThumbnails();
  }, [open, cat]);

  const guide = useMemo(() => getPresetGuide(guideId), [guideId]);
  const guideDef: PresetDef | undefined = PRESET_BY_ID.get(guide.presetId);
  const guideThumb = thumbs[guideDef?.thumbKey || `preset:${guide.presetId}`];

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = ALL_PRESETS.filter((p) => {
      if (cat === 'top' && !p.isFlagship) return false;
      if (cat !== 'all' && cat !== 'top' && p.category !== cat) return false;
      if (matFilter !== 'ALL' && (p.materialType || 'PLA') !== matFilter) return false;
      if (quickFilter === 'fast' && (p.printMin ?? 999) > 60) return false;
      if (quickFilter === 'easy' && p.difficulty !== 'Anfänger') return false;
      if (quickFilter === 'nosup' && (p.supports || 'Keine') !== 'Keine') return false;
      if (!terms.length) return true;
      const hay = `${p.code || ''} ${p.title} ${p.subtitle} ${p.tags} ${p.materialType || ''} ${p.difficulty || ''}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    if (sortBy === 'time-asc') return [...list].sort((a, b) => (a.printMin ?? 999) - (b.printMin ?? 999));
    if (sortBy === 'grams-asc') return [...list].sort((a, b) => (a.grams ?? 999) - (b.grams ?? 999));
    if (sortBy === 'name') return [...list].sort((a, b) => a.title.localeCompare(b.title, 'de'));
    return list;
  }, [query, cat, matFilter, quickFilter, sortBy]);

  if (!open) return null;

  const toggleCheck = (key: string) => {
    setChecks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next));
      } catch { /* ignore */ }
      return next;
    });
  };

  const handleApplySlicer = () => {
    setSlicer({
      materialType: guide.materialType,
      nozzleMm: guide.nozzleMm,
      layerHeight: guide.layerMm,
      infillPct: guide.infillPct,
      wallLoops: guide.walls,
      supportMode: guide.supportMode,
      adhesion: guide.adhesion,
    });
    notify(`Slicer-Werte übernommen (${guide.materialType} · ${guide.layerMm} mm · ${guide.infillPct}% Infill)`);
  };

  const handleLoadIntoStudio = (id: string, applyRecommended = false) => {
    loadPreset(id);
    if (applyRecommended) {
      const g = getPresetGuide(id);
      setSlicer({
        materialType: g.materialType,
        nozzleMm: g.nozzleMm,
        layerHeight: g.layerMm,
        infillPct: g.infillPct,
        wallLoops: g.walls,
        supportMode: g.supportMode,
        adhesion: g.adhesion,
      });
    }
    onClose();
  };

  const handleDownloadTxt = () => {
    const lines: string[] = [
      `J3D STUDIO PRO — DRUCK-, MAL- & TEST-ANLEITUNG`,
      `==================================================`,
      `Vorlage:       ${guide.title} (${guide.code})`,
      `Untertitel:    ${guide.subtitle}`,
      `Maße:          ${guide.dimsText}`,
      `Druckzeit ca.: ${formatPrintTime(guide.printMin)}`,
      `Filament ca.:  ${guide.grams} g (ca. ${guide.meters} m)`,
      `Schwierigkeit: ${guide.difficulty}`,
      `Drucker:       ${guide.recommendedPrinter}`,
      ``,
      `EMPFOHLENE SLICER-WERTE`,
      `- Material:    ${guide.materialType} (Düse ${guide.nozzleTemp} °C / Bett ${guide.bedTemp} °C)`,
      `- Düse:        ${guide.nozzleMm.toFixed(1)} mm`,
      `- Schichthöhe: ${guide.layerMm.toFixed(2)} mm`,
      `- Infill:      ${guide.infillPct} % (Gyroid)`,
      `- Wandlinien:  ${guide.walls}`,
      `- Stützen:     ${guide.supports}`,
      `- Haftung:     ${guide.adhesion.toUpperCase()}`,
      ``,
      `WAS MAN BRAUCHT (STÜCKLISTE)`,
      ...guide.needs.map((n) => `[ ] ${n.qty} ${n.item}${n.note ? ` — ${n.note}` : ''}${n.optional ? ' (optional)' : ''}`),
      ``,
    ];
    if (guide.testGuide) {
      lines.push(
        `DRUCKTEST-ANLEITUNG`,
        `Ziel: ${guide.testGuide.goal}`,
        `Soll-Wert: ${guide.testGuide.expectedSpec}`,
        ``,
        `Schritte:`,
        ...guide.testGuide.steps.map((s, i) => `${i + 1}. ${s.replace(/\*\*/g, '')}`),
        ``,
        `Diagnose & Lösungen:`,
        ...guide.testGuide.diagnostics.map((d) => `- ${d.check} | Perfekt: ${d.perfect} | Lösung: ${d.fix}`),
        ``,
        `Prüf-Checkliste:`,
        ...guide.testGuide.checklist.map((c) => `[ ] ${c}`),
        ``,
      );
    }
    lines.push(
      `MALTIPPS & NACHBEARBEITUNG`,
      ...guide.paintTips.map((t) => `${t.step}. ${t.title}: ${t.detail}`),
      ``,
      guide.safetyNote,
      ``,
      `Erstellt mit J3D Studio PRO — Jennys 3D Druckparadies (100 % markenfreies Eigendesign).`,
    );
    const slug = guide.code.toLowerCase();
    downloadBlob(lines.join('\n'), `j3d-anleitung-${slug}.txt`, 'text/plain;charset=utf-8');
    notify(`Anleitung „j3d-anleitung-${slug}.txt“ gespeichert`);
  };

  const catKeys: ('all' | 'top' | PresetCategory)[] = ['all', 'top', 'test', 'calendar', 'home', 'tech', 'gift', 'paint'];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-card--catalog" id="modal-catalog-guide" onClick={(e) => e.stopPropagation()}>
        {/* Header with 2 crisp top tabs */}
        <div className="modal-head" style={{ gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div className="mode-switch" role="tablist" aria-label="Katalog & Anleitung">
              <button
                type="button"
                id="tab-modal-browser"
                className={`mode-btn ${view === 'browser' ? 'is-active' : ''}`}
                onClick={() => { setView('browser'); requestTestThumbnails(); }}
              >
                <LayoutGrid size={12} />
                <span>Alle {ALL_PRESETS.length.toLocaleString('de-DE')} Vorlagen</span>
              </button>
              <button
                type="button"
                id="tab-modal-guide"
                className={`mode-btn ${view === 'guide' ? 'is-active' : ''}`}
                onClick={() => setView('guide')}
              >
                <BookOpen size={12} />
                <span>{guide.testGuide ? 'Test-Anleitung' : 'Druck- & Mal-Guide'}</span>
              </button>
            </div>
            <button
              type="button"
              id="btn-jump-tests"
              className="btn btn--gold btn--sm"
              onClick={() => {
                setView('browser');
                setCat('test');
                setVisibleLimit(60);
                requestTestThumbnails();
              }}
            >
              <FlaskConical size={12} /> 100 Drucktests
            </button>
          </div>
          <button type="button" className="btn btn--sm btn--icon btn--ghost" aria-label="Schließen" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        {/* ── VIEW 1: FULL 2.028+ PRESET BROWSER ── */}
        {view === 'browser' && (
          <div className="modal-body" style={{ padding: '12px 16px', gap: 10 }}>
            <div className="cat-filter-bar">
              <div className="search-wrap" style={{ flex: 1, minWidth: 200 }}>
                <Search size={13} />
                <input
                  id="mega-search"
                  type="search"
                  className="search-in"
                  placeholder={`Alle ${ALL_PRESETS.length.toLocaleString('de-DE')} Eigendesigns suchen (z. B. A0001, Würfel, Vase, Bemalen, PETG)…`}
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setVisibleLimit(60); }}
                />
              </div>
              <select
                className="sel-in"
                style={{ width: 122 }}
                aria-label="Material filtern"
                value={matFilter}
                onChange={(e) => { setMatFilter(e.target.value); setVisibleLimit(60); }}
              >
                <option value="ALL">Alle Materialien</option>
                <option value="PLA">PLA / Silk / Holz</option>
                <option value="PETG">PETG Stabil</option>
                <option value="TPU">TPU Flex</option>
                <option value="ASA">ABS / ASA</option>
                <option value="PACF">PA-CF Carbon</option>
              </select>
              <select
                className="sel-in"
                style={{ width: 146 }}
                aria-label="Sortierung"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="featured">Empfohlen</option>
                <option value="time-asc">Kürzeste Druckzeit</option>
                <option value="grams-asc">Wenigstes Filament</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <div className="pill-row">
                {catKeys.map((k) => (
                  <button
                    key={k}
                    type="button"
                    data-mega-cat={k}
                    className={`fpill ${cat === k ? 'is-active' : ''}`}
                    onClick={() => { setCat(k); setVisibleLimit(60); }}
                  >
                    {CATEGORY_LABELS[k]} ({CATEGORY_COUNTS[k].toLocaleString('de-DE')})
                  </button>
                ))}
              </div>
              <div className="pill-row">
                {([
                  ['all', 'Alle'],
                  ['fast', '< 1 h'],
                  ['easy', 'Anfänger'],
                  ['nosup', '0 Stützen'],
                ] as const).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className={`fpill ${quickFilter === k ? 'is-active' : ''}`}
                    onClick={() => { setQuickFilter(k); setVisibleLimit(60); }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {cat === 'test' && (
              <div className="test-banner">
                <FlaskConical size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <div>
                  <strong>Drucktest- &amp; Kalibrierungs-Labor (100 echte Test-Vorlagen):</strong> Starte am besten mit dem{' '}
                  <strong>Atelier Mini-Kombitest (A0001 · 22 min)</strong> oder der <strong>Erste-Schicht-Karte (A0008 · 9 min)</strong>. Jede Karte enthält eine komplette Schritt-für-Schritt-Anleitung, Soll-Maße und Diagnose-Tabelle!
                </div>
              </div>
            )}

            <div style={{ fontSize: 10.6, color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
              <span>
                <strong style={{ color: 'var(--fg)' }}>{filtered.length.toLocaleString('de-DE')}</strong> passende Eigendesigns · 100 % markenfrei &amp; parametrisch
              </span>
              <span>Angezeigt: {Math.min(visibleLimit, filtered.length)} von {filtered.length.toLocaleString('de-DE')}</span>
            </div>

            <div className="mega-grid" id="mega-grid">
              {filtered.slice(0, visibleLimit).map((p) => {
                const img = thumbs[p.thumbKey || `preset:${p.id}`];
                const isAct = activePresetId === p.id;
                const pal = p.amsPalette || ['pearl', 'gold'];
                return (
                  <div key={p.id} className={`mega-card ${isAct ? 'is-active' : ''}`} data-mega-card={p.id}>
                    <button
                      type="button"
                      className="mega-card-top"
                      onClick={() => handleLoadIntoStudio(p.id, true)}
                      title="Direkt im 3D-Studio öffnen"
                    >
                      <div className="thumb-img-box" style={{ aspectRatio: '1 / 0.78' }}>
                        {img ? <img src={img} alt={p.title} /> : <Box size={22} style={{ opacity: 0.25 }} />}
                        <span className="thumb-badge">{p.code}</span>
                        {p.badge && (
                          <span className="thumb-badge" style={{ left: 'auto', right: 5, color: p.category === 'test' ? 'var(--accent)' : 'var(--fg)' }}>
                            {p.badge}
                          </span>
                        )}
                      </div>
                      <div className="mega-meta">
                        <strong>{p.title}</strong>
                        <span>{p.subtitle}</span>
                      </div>
                    </button>
                    <div className="mega-stats">
                      <span><Clock size={10} /> {formatPrintTime(p.printMin ?? 60)}</span>
                      <span>{p.grams ?? 0} g · {p.materialType || 'PLA'}</span>
                      <span className="ams-mini-dots">
                        {pal.slice(0, 3).map((fid, i) => (
                          <i key={i} style={{ background: FILAMENT_MAP[fid]?.hex || '#efeae2' }} title={FILAMENT_MAP[fid]?.short || fid} />
                        ))}
                      </span>
                    </div>
                    <div className="mega-actions">
                      <button type="button" className="btn btn--sm btn--primary" style={{ flex: 1 }} onClick={() => handleLoadIntoStudio(p.id, true)}>
                        3D laden
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm"
                        data-open-guide={p.id}
                        onClick={() => { setGuideId(p.id); setView('guide'); }}
                      >
                        <BookOpen size={11} /> {p.category === 'test' ? 'Anleitung' : 'Tipps'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {visibleLimit < filtered.length && (
              <button
                type="button"
                id="btn-mega-more"
                className="btn btn--full"
                style={{ marginTop: 4 }}
                onClick={() => setVisibleLimit((n) => n + 60)}
              >
                Weitere 60 Vorlagen laden (noch {(filtered.length - visibleLimit).toLocaleString('de-DE')} verfügbar)
              </button>
            )}
          </div>
        )}

        {/* ── VIEW 2: DETAILED PRINT, PAINT & TEST GUIDE ── */}
        {view === 'guide' && (
          <div className="modal-body" id="guide-detail-body" style={{ padding: '14px 18px', gap: 12 }}>
            {/* Top Hero Card */}
            <div className="guide-hero">
              <div className="guide-thumb">
                {guideThumb ? <img src={guideThumb} alt={guide.title} /> : <Box size={32} style={{ opacity: 0.25 }} />}
              </div>
              <div className="guide-hero-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="thumb-badge" style={{ position: 'static' }}>{guide.code}</span>
                  <span className="thumb-badge" style={{ position: 'static', color: guide.category === 'test' ? 'var(--accent)' : 'var(--muted)' }}>
                    {CATEGORY_LABELS[guide.category]}
                  </span>
                  <span className="thumb-badge" style={{ position: 'static' }}>{guide.difficulty}</span>
                  <span className="thumb-badge" style={{ position: 'static' }}>Stützen: {guide.supports}</span>
                </div>
                <h3 style={{ margin: '4px 0 2px', fontSize: 17 }}>{guide.title}</h3>
                <p style={{ margin: 0, fontSize: 11.4, color: 'var(--muted)', lineHeight: 1.4 }}>{guide.summary}</p>
                <div className="guide-kpi-row">
                  <div className="guide-kpi">
                    <Clock size={12} />
                    <div><strong>{formatPrintTime(guide.printMin)}</strong><small>Druckzeit ca.</small></div>
                  </div>
                  <div className="guide-kpi">
                    <Weight size={12} />
                    <div><strong>{guide.grams} g</strong><small>ca. {guide.meters} m</small></div>
                  </div>
                  <div className="guide-kpi">
                    <Box size={12} />
                    <div><strong>{guide.dimsText}</strong><small>Außenmaße</small></div>
                  </div>
                  <div className="guide-kpi">
                    <Printer size={12} />
                    <div><strong>{guide.recommendedPrinter}</strong><small>Drucker-Empf.</small></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recommended Slicer Settings + 1-Click Apply */}
            <div className="card-soft">
              <div className="sec-lbl">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <SlidersHorizontal size={11} /> Empfohlene Slicer-Einstellungen
                </span>
                <button type="button" id="btn-apply-slicer-guide" className="btn btn--gold btn--sm" onClick={handleApplySlicer}>
                  <Check size={11} /> In Studio-Slicer übernehmen
                </button>
              </div>
              <div className="guide-slicer-grid">
                <div><small>Material</small><strong>{guide.materialType}</strong></div>
                <div><small>Düse / Bett</small><strong>{guide.nozzleTemp}° / {guide.bedTemp}°C</strong></div>
                <div><small>Düsen-Ø</small><strong>{guide.nozzleMm.toFixed(1)} mm</strong></div>
                <div><small>Schichthöhe</small><strong>{guide.layerMm.toFixed(2).replace('.', ',')} mm</strong></div>
                <div><small>Infill</small><strong>{guide.infillPct} % Gyroid</strong></div>
                <div><small>Wandlinien</small><strong>{guide.walls} Wände</strong></div>
                <div><small>Stützen</small><strong>{guide.supports}</strong></div>
                <div><small>Haftung</small><strong>{guide.adhesion.toUpperCase()}</strong></div>
              </div>
            </div>

            {/* Dedicated Step-by-Step Print Test Guide (when category === 'test') */}
            {guide.testGuide && (
              <div className="card-soft" id="guide-test-section" style={{ borderColor: 'var(--accent-ring)' }}>
                <div className="sec-lbl">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent)' }}>
                    <FlaskConical size={12} /> Drucktest-Anleitung (Schritt für Schritt)
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.6 }}>SOLL: {guide.testGuide.expectedSpec}</span>
                </div>

                <ol className="guide-steps-list">
                  {guide.testGuide.steps.map((s, i) => (
                    <li key={i}>{s.replace(/\*\*/g, '')}</li>
                  ))}
                </ol>

                <span className="sec-lbl" style={{ marginTop: 4 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Wrench size={11} /> Auswertung &amp; Fehler-Diagnose</span>
                </span>
                <div className="diag-table-wrap">
                  <table className="diag-table">
                    <thead>
                      <tr>
                        <th>Prüfpunkt</th>
                        <th>Perfekt</th>
                        <th>Wenn nicht optimal (Slicer-Lösung)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {guide.testGuide.diagnostics.map((d, i) => (
                        <tr key={i}>
                          <td><strong>{d.check}</strong></td>
                          <td style={{ color: 'var(--ok)' }}>{d.perfect}</td>
                          <td>{d.fix}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <span className="sec-lbl" style={{ marginTop: 4 }}>Interaktive Test-Checkliste (wird lokal gespeichert)</span>
                <div className="guide-checklist">
                  {guide.testGuide.checklist.map((item, i) => {
                    const ck = `${guide.presetId}:${i}`;
                    const done = !!checks[ck];
                    return (
                      <button key={ck} type="button" className={`check-row ${done ? 'is-done' : ''}`} onClick={() => toggleCheck(ck)}>
                        {done ? <CheckSquare size={14} style={{ color: 'var(--ok)', flexShrink: 0 }} /> : <Square size={14} style={{ opacity: 0.55, flexShrink: 0 }} />}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2 Columns: Was man braucht + Maltipps & Nachbearbeitung */}
            <div className="guide-two-col">
              <div className="card-soft">
                <span className="sec-lbl">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Package size={11} /> Was man braucht (Stückliste)</span>
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {guide.needs.map((n, i) => (
                    <div key={i} className="need-row">
                      <span className="need-qty">{n.qty}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong>{n.item}</strong>
                        {n.note && <small>{n.note}</small>}
                      </div>
                      {n.optional && <span className="tree-tag">OPT</span>}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 10, color: 'var(--muted)' }}>AMS-Farben:</span>
                  {guide.amsPalette.map((fid, idx) => {
                    const f = FILAMENT_MAP[fid];
                    return (
                      <span key={idx} className="ams-chip-pill">
                        <i style={{ background: f?.hex || '#efeae2' }} />
                        {f?.short || fid}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="card-soft">
                <span className="sec-lbl">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Paintbrush size={11} /> Maltipps &amp; Nachbearbeitung</span>
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {guide.paintTips.map((tip) => (
                    <div key={tip.step} className="paint-step">
                      <span className="paint-num">{tip.step}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong>{tip.title}</strong>
                        <p>{tip.detail}</p>
                        {tip.swatches && tip.swatches.length > 0 && (
                          <div style={{ display: 'flex', gap: 5, marginTop: 4, flexWrap: 'wrap' }}>
                            {tip.swatches.map((sw, si) => (
                              <span key={si} className="ams-chip-pill">
                                <i style={{ background: sw.hex }} />
                                {sw.label}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="issue-item" style={{ fontSize: 10.6, padding: '8px 10px' }}>
              {guide.safetyNote}
            </div>

            {/* Bottom Action Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', paddingTop: 2 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn--sm" onClick={() => setView('browser')}>
                  <LayoutGrid size={12} /> Zurück zu allen {ALL_PRESETS.length.toLocaleString('de-DE')}
                </button>
                <button type="button" id="btn-download-guide-txt" className="btn btn--sm" onClick={handleDownloadTxt}>
                  <Download size={12} /> Anleitung (.TXT)
                </button>
                <button type="button" className="btn btn--sm" onClick={() => window.print()}>
                  <Printer size={12} /> Drucken
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn--gold btn--sm"
                  onClick={() => {
                    onLoadAndExport3MF(guide.presetId);
                    onClose();
                  }}
                >
                  <Download size={12} /> Laden &amp; .3MF exportieren
                </button>
                <button
                  type="button"
                  id="btn-guide-load-3d"
                  className="btn btn--primary"
                  onClick={() => handleLoadIntoStudio(guide.presetId, true)}
                >
                  <Check size={13} /> In 3D-Studio laden (+ Slicer-Werte)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
