import React, { useMemo, useState } from 'react';
import {
  AlignCenterHorizontal,
  ArrowDownToLine,
  BookOpen,
  Brush,
  CheckCircle2,
  Copy,
  FlaskConical,
  Layers,
  Lock,
  RotateCcw,
  Scissors,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  FILAMENTS,
  FILAMENT_MAP,
  MATERIAL_TYPES,
  PRINTER_MAP,
  PRINTER_PROFILES,
} from '../data/catalog';
import { useStudioStore } from '../store/useStudioStore';
import { PRESET_BY_ID, formatPrintTime } from '../data/megaCatalog';
import { getObjectWorldDims } from '../engine/geometry';
import { formatMinutes } from '../engine/exporters';
import type { AuditResult, CostBreakdown, FilamentFinish, SceneObject } from '../types';

interface InspectorProps {
  orbs: Record<string, string>;
  audit: AuditResult;
  costs: CostBreakdown;
  onOpenInquiry: () => void;
  onExport3MF: () => void;
  onOpenLitho: () => void;
  onOpenGuide: (presetId: string) => void;
}

const RingGauge: React.FC<{ score: number }> = ({ score }) => {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0, Math.min(100, score)) / 100);
  const stroke = score >= 82 ? 'var(--ok)' : score >= 55 ? 'var(--warn)' : 'var(--danger)';
  return (
    <div className="gauge-box">
      <svg className="gauge-svg" viewBox="0 0 104 104" role="img" aria-label={`Druckbarkeit ${score} Prozent`}>
        <circle className="gauge-track" cx="52" cy="52" r={r} />
        <circle
          className="gauge-arc"
          cx="52"
          cy="52"
          r={r}
          stroke={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 52 52)"
        />
        <text className="gauge-val" id="audit-score" x="52" y="49" textAnchor="middle" dominantBaseline="central">
          {score}%
        </text>
        <text className="gauge-sub" x="52" y="67" textAnchor="middle">
          Druckbar
        </text>
      </svg>
    </div>
  );
};

/* ── Parametric Live Sliders per Object Kind ── */
const ParamSliders: React.FC<{ obj: SceneObject; onOpenLitho: () => void }> = ({ obj, onOpenLitho }) => {
  const updateParam = useStudioStore((s) => s.updateParam);
  const p = obj.params || {};
  const n = (k: string, d: number) => (typeof p[k] === 'number' ? p[k] : Number(p[k] ?? d));
  const str = (k: string, d: string) => (typeof p[k] === 'string' ? p[k] : d);

  const slider = (label: string, key: string, min: number, max: number, step: number, unit = ' mm') => {
    const val = n(key, min);
    return (
      <div key={key} className="slider-row">
        <div className="slider-head">
          <span>{label}</span>
          <span className="slider-val">{step < 1 ? val.toFixed(1) : Math.round(val)}{unit}</span>
        </div>
        <input
          type="range"
          className="studio-range"
          min={min}
          max={max}
          step={step}
          value={val}
          onChange={(e) => updateParam(key, Number(e.target.value), false)}
          onPointerUp={(e) => updateParam(key, Number((e.target as HTMLInputElement).value), true)}
        />
      </div>
    );
  };

  const select = (label: string, key: string, opts: [string, string][]) => (
    <div key={key} className="num-box">
      <label>{label}</label>
      <select className="sel-in" value={str(key, opts[0][0])} onChange={(e) => updateParam(key, e.target.value, true)}>
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );

  const items: React.ReactNode[] = [];
  switch (obj.kind) {
    case 'box':
      items.push(slider('Breite', 'w', 10, 240, 1), slider('Tiefe', 'd', 10, 240, 1), slider('Höhe', 'h', 3, 240, 1));
      break;
    case 'roundedbox':
      items.push(slider('Breite', 'w', 12, 240, 1), slider('Tiefe', 'd', 12, 240, 1), slider('Höhe', 'h', 4, 220, 1), slider('Abrundung (Fillet)', 'radius', 0.5, 28, 0.5));
      break;
    case 'cylinder':
      items.push(slider('Ø Unten', 'diameter', 6, 220, 1), slider('Ø Oben', 'topDiameter', 4, 220, 1), slider('Höhe', 'h', 3, 240, 1));
      break;
    case 'tube':
      items.push(slider('Außen-Ø', 'diameter', 14, 220, 1), slider('Wandstärke', 'wall', 1.6, 24, 0.4), slider('Höhe', 'h', 4, 220, 1));
      break;
    case 'sphere':
      items.push(slider('Durchmesser', 'diameter', 10, 200, 1));
      break;
    case 'dome':
      items.push(slider('Durchmesser', 'diameter', 14, 220, 1), slider('Höhe', 'h', 8, 120, 1));
      break;
    case 'cone':
      items.push(slider('Durchmesser', 'diameter', 10, 220, 1), slider('Höhe', 'h', 10, 220, 1));
      break;
    case 'pyramid':
      items.push(slider('Durchmesser', 'diameter', 12, 220, 1), slider('Höhe', 'h', 10, 200, 1), slider('Seiten', 'sides', 3, 8, 1, ''));
      break;
    case 'torus':
      items.push(slider('Ring-Radius', 'radius', 10, 100, 1), slider('Rohr-Radius', 'tube', 2, 34, 0.5));
      break;
    case 'hex':
      items.push(slider('Durchmesser', 'diameter', 12, 220, 1), slider('Höhe', 'h', 4, 180, 1), slider('Ecken', 'sides', 3, 12, 1, ''));
      break;
    case 'star':
      items.push(slider('Durchmesser', 'diameter', 14, 200, 1), slider('Zacken', 'points', 4, 12, 1, ''), slider('Höhe', 'h', 3, 45, 0.5));
      break;
    case 'heart':
      items.push(slider('Größe', 'size', 16, 180, 1), slider('Höhe', 'h', 3, 48, 0.5));
      break;
    case 'vase':
    case 'lamp':
      items.push(
        select('Silhouette', 'silhouette', [['amphora', 'Amphore'], ['tulip', 'Tulpe'], ['hourglass', 'Sanduhr'], ['chalice', 'Kelch'], ['column', 'Säule']]),
        slider('Höhe', 'h', 60, 240, 2),
        slider('Radius', 'radius', 22, 95, 1),
        slider('Plissee-Rippen', 'flutes', 0, 44, 1, ''),
        slider('Verdrehung', 'twist', 0, 280, 5, '°'),
      );
      break;
    case 'threadjar':
    case 'jarlid':
      items.push(slider('Durchmesser', 'diameter', 42, 160, 2), slider('Höhe', 'h', obj.kind === 'jarlid' ? 10 : 38, obj.kind === 'jarlid' ? 32 : 180, 1));
      if (obj.kind === 'jarlid') items.push(slider('Rändel-Rillen', 'knurls', 18, 72, 2, ''));
      else items.push(slider('Wandstärke', 'wall', 2.0, 8.0, 0.2));
      break;
    case 'gridfinity':
      items.push(
        slider('Raster X (×42 mm)', 'gx', 1, 5, 1, ' U'),
        slider('Raster Y (×42 mm)', 'gy', 1, 5, 1, ' U'),
        slider('Höhe', 'h', 21, 98, 7),
        slider('Fächer X', 'cols', 1, 5, 1, ''),
        slider('Fächer Y', 'rows', 1, 5, 1, ''),
      );
      break;
    case 'bolt':
      items.push(slider('Gewinde-Ø', 'diameter', 10, 60, 1), slider('Länge', 'h', 20, 150, 2), slider('Steigung', 'pitch', 2, 8, 0.4));
      break;
    case 'nut':
      items.push(slider('Außen-Ø', 'diameter', 16, 80, 1), slider('Bohrung Ø', 'bore', 8, 54, 1), slider('Höhe', 'h', 6, 36, 1));
      break;
    case 'gear':
      items.push(slider('Zähne', 'teeth', 6, 40, 1, ' Z'), slider('Modul', 'module', 1.8, 6.0, 0.2), slider('Höhe', 'h', 4, 36, 1), slider('Bohrung Ø', 'bore', 0, 42, 1));
      break;
    case 'cutter':
      items.push(select('Form', 'shape', [['flower', 'Blüte'], ['heart', 'Herz'], ['star', 'Stern']]), slider('Durchmesser', 'diameter', 38, 130, 2), slider('Höhe', 'h', 10, 28, 1));
      break;
    case 'coaster':
      items.push(select('Form', 'shape', [['hex', 'Sechseck'], ['round', 'Rund']]), slider('Durchmesser', 'diameter', 72, 140, 2));
      break;
    case 'displaystand':
      items.push(slider('Breite', 'w', 80, 240, 4), slider('Ebenen', 'tiers', 2, 5, 1, ''), slider('Stufen-Höhe', 'stepH', 14, 42, 2));
      break;
    case 'text3d':
      items.push(
        <div key="t" className="num-box">
          <label>Text (Markenschutz aktiv)</label>
          <input type="text" className="txt-in" maxLength={28} value={str('text', 'JENNY')} onChange={(e) => updateParam('text', e.target.value, false)} onBlur={(e) => updateParam('text', e.target.value, true)} />
        </div>,
        slider('Größe', 'size', 6, 52, 1),
        slider('3D-Tiefe', 'depth', 1.0, 24, 0.4),
        slider('Kanten-Fase', 'bevel', 0, 2.5, 0.1),
        slider('Bogen-Radius', 'arcRadius', 0, 140, 5),
      );
      break;
    case 'svg3d':
      items.push(
        select('Modus', 'mode', [['solid', 'Massiv'], ['frame', 'Offener Rahmen'], ['cutter', 'Keksausstecher']]),
        slider('Größe', 'sizeMm', 16, 200, 2),
        slider('Höhe', 'height', 1.6, 48, 0.4),
      );
      break;
    case 'frame':
      items.push(slider('Breite', 'w', 40, 230, 2), slider('Tiefe', 'd', 30, 200, 2), slider('Höhe', 'h', 4, 30, 1), slider('Rahmenbreite', 'border', 4, 28, 1));
      break;
    case 'roof':
      items.push(slider('Breite', 'w', 50, 220, 2), slider('Tiefe', 'd', 36, 140, 2), slider('Dachhöhe', 'h', 20, 110, 2), slider('Überstand', 'overhang', 0, 20, 1));
      break;
    case 'torusknot':
      items.push(slider('Radius', 'radius', 12, 62, 1), slider('Rohr-Ø', 'tube', 2.5, 14, 0.5));
      break;
    case 'spring':
      items.push(slider('Radius', 'radius', 10, 56, 1), slider('Draht', 'wire', 1.8, 8, 0.2), slider('Windungen', 'turns', 2, 12, 1, ''), slider('Höhe', 'h', 24, 160, 2));
      break;
    case 'cableclip':
      items.push(slider('Slots', 'slots', 2, 8, 1, ''), slider('Kabel-Ø', 'cableD', 3.5, 11, 0.2));
      break;
    case 'phonestand':
      items.push(slider('Breite', 'w', 54, 160, 2), slider('Höhe', 'h', 70, 160, 2), slider('Neigung', 'angle', 10, 42, 1, '°'));
      break;
    case 'wreath':
      items.push(slider('Außen-Ø', 'diameter', 150, 248, 2), slider('Ringbreite', 'ringWidth', 26, 64, 2));
      break;
    case 'lithophane':
      items.push(
        <div key="sample" className="num-box">
          <label>Mustermotiv</label>
          <select className="sel-in" value={str('sample', 'mountains')} onChange={(e) => updateParam('sample', e.target.value, true)}>
            <option value="mountains">Winter-Alpen</option>
            <option value="snowflake">Schneekristall</option>
            <option value="botanical">Eukalyptus</option>
            <option value="moon">Vollmond</option>
          </select>
        </div>,
        slider('Breite', 'w', 64, 200, 2),
        slider('Höhe', 'h', 52, 160, 2),
        slider('Bogen-Winkel', 'curve', 0, 150, 4, '°'),
        <button key="upload" type="button" className="btn btn--gold btn--sm btn--full" onClick={onOpenLitho}>
          Eigenes Foto hochladen (.JPG / .PNG)
        </button>,
      );
      break;
    default:
      break;
  }

  if (!items.length) return null;
  return (
    <div className="card-soft">
      <div className="sec-lbl">
        <span>Form-Parameter</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9 }}>{obj.kind.toUpperCase()}</span>
      </div>
      {items}
    </div>
  );
};

export const Inspector: React.FC<InspectorProps> = ({ orbs, audit, costs, onOpenInquiry, onExport3MF, onOpenLitho, onOpenGuide }) => {
  const store = useStudioStore();
  const {
    appMode,
    rightOpen,
    inspectorTab,
    activePresetId,
    plates,
    activePlateId,
    selectedIds,
    amsSlots,
    recentColors,
    lockRatio,
    slicer,
    busyLabel,
    setInspectorTab,
    setWorkspace,
    setToolMode,
    setLockRatio,
    setSlicer,
    setAmsSlotFilament,
    assignAmsSlotToSelected,
    updateSelected,
    setFilamentForSelected,
    setCustomHexForSelected,
    setFinishForSelected,
    resetPbrForSelected,
    updateMod,
    resetMods,
    applyExactDim,
    scaleSelectedMul,
    fitSelectedToBed,
    rotateQuick,
    alignSelected,
    groundAllToBed,
    duplicateSelected,
    deleteSelected,
    toggleLockSelected,
    toggleHoleSelected,
    toggleGroupSelected,
    bakeSelected,
    runBoolean,
    runHollow,
    rebuildAdvent,
  } = store;

  const activePlate = plates.find((p) => p.id === activePlateId) || plates[0];
  const selectedObjs = activePlate.objects.filter((o) => selectedIds.includes(o.id));
  const primary = selectedObjs[0] || null;
  const adventObj = activePlate.objects.find((o) => o.assemblyTag === 'adventskalender');
  const [editingAmsSlot, setEditingAmsSlot] = useState<number | null>(null);

  const dims = useMemo(() => {
    if (!primary) return null;
    try { return getObjectWorldDims(primary); } catch { return null; }
  }, [primary]);

  const activeFilId = primary
    ? (primary.amsSlot !== null && primary.amsSlot !== undefined && amsSlots[primary.amsSlot] ? amsSlots[primary.amsSlot] : primary.filamentId)
    : 'pearl';
  const activeFil = FILAMENT_MAP[activeFilId] || FILAMENT_MAP.pearl;
  const curRough = Math.round((primary?.customRough ?? activeFil.roughness) * 100);
  const curMetal = Math.round((primary?.customMetal ?? activeFil.metalness) * 100);
  const curCoat = Math.round((primary?.customCoat ?? activeFil.clearcoat) * 100);
  const curAlpha = Math.round((primary?.customAlpha ?? activeFil.opacity ?? 1) * 100);
  const printer = PRINTER_MAP[slicer.printerId] || PRINTER_MAP.x2d;

  const scoreColor = audit.score >= 82 ? 'var(--ok)' : audit.score >= 55 ? 'var(--warn)' : 'var(--danger)';

  return (
    <aside id="right-panel" className={`right-panel ${rightOpen ? '' : 'is-collapsed'}`} aria-label="Inspektor">
      {/* Object Title Quick Bar (when an object is selected in Pro Mode or non-Print tab) */}
      {primary && (
        <div className="panel-head" style={{ padding: '9px 11px' }}>
          <input
            type="text"
            id="insp-name"
            className="txt-in"
            style={{ height: 28, fontWeight: 600, fontSize: 11.5, flex: 1, minWidth: 0 }}
            value={primary.name}
            aria-label="Objektname"
            onChange={(e) => updateSelected({ name: e.target.value })}
          />
          <button type="button" className={`btn btn--sm btn--icon ${primary.locked ? 'btn--active' : 'btn--ghost'}`} title="Sperren (L)" onClick={() => toggleLockSelected()}>
            {primary.locked ? <Lock size={12} /> : <Unlock size={12} />}
          </button>
          <button type="button" className="btn btn--sm btn--icon btn--ghost" title="Duplizieren (Strg+D)" onClick={duplicateSelected}>
            <Copy size={12} />
          </button>
          <button type="button" className="btn btn--sm btn--icon btn--ghost btn--danger" title="Löschen (Entf)" onClick={deleteSelected}>
            <Trash2 size={12} />
          </button>
        </div>
      )}

      {/* Segmented Tabs: Admin gets Form|Material|Stylen|Druck, Customer gets clean Form|Material */}
      <div className="insp-tabs" role="tablist" aria-label="Inspektor-Bereiche">
        {(store.isAdmin
          ? ([
              ['form', 'Form'],
              ['material', 'Material'],
              ['cad', 'Stylen'],
              ['print', 'Druck'],
            ] as const)
          : ([
              ['form', 'Form'],
              ['material', 'Farben'],
            ] as const)
        ).map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            role="tab"
            data-itab={id}
            aria-selected={inspectorTab === id}
            className={`insp-tab ${inspectorTab === id ? 'is-active' : ''}`}
            onClick={() => setInspectorTab(id)}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="panel-scroll">
        {/* ── TAB 1: FORM ── */}
        {inspectorTab === 'form' && (
          <>
            {/* Signature Entwurf 3 Kunden-Modus Overview Card */}
            {appMode === 'customer' && store.isAdmin && (
              <div className="card-soft" style={{ alignItems: 'stretch' }}>
                <RingGauge score={audit.score} />
                <div className="num-box">
                  <label>Drucker-Profil</label>
                  <select className="sel-in" value={slicer.printerId} onChange={(e) => setSlicer({ printerId: e.target.value })}>
                    {PRINTER_PROFILES.map((pr) => (
                      <option key={pr.id} value={pr.id}>{pr.name} ({pr.w}×{pr.d})</option>
                    ))}
                  </select>
                </div>
                <span className="sec-lbl" style={{ marginTop: 2 }}>4-Fach AMS Filament-Slots</span>
                <div className="ams-row">
                  {amsSlots.map((fid, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`ams-slot ${primary?.amsSlot === idx ? 'is-active' : ''}`}
                      title={`Slot ${idx + 1}: ${FILAMENT_MAP[fid]?.name || fid} — klicken zum Zuweisen`}
                      onClick={() => {
                        if (primary) assignAmsSlotToSelected(idx);
                        else setInspectorTab('material');
                      }}
                    >
                      {orbs[fid] && <img src={orbs[fid]} alt={FILAMENT_MAP[fid]?.short || fid} />}
                      <span>AMS {idx + 1}</span>
                    </button>
                  ))}
                </div>
                <div className="cost-row cost-row--total" style={{ marginTop: 2 }}>
                  <span>{costs.grams} g · {formatMinutes(costs.minutes)}</span>
                  <span>ab {costs.totalEur} €</span>
                </div>
              </div>
            )}

            {/* Clean Customer Custom-Idea Card (zero internal printer / slicer secrets) */}
            {!store.isAdmin && (
              <div className="card-soft" style={{ alignItems: 'stretch', gap: 8 }}>
                <span className="sec-lbl">Deine Wunsch-Farben (bis 4 Slots)</span>
                <div className="ams-row">
                  {amsSlots.map((fid, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`ams-slot ${primary?.amsSlot === idx ? 'is-active' : ''}`}
                      title={`Farbe ${idx + 1}: ${FILAMENT_MAP[fid]?.name || fid}`}
                      onClick={() => {
                        if (primary) assignAmsSlotToSelected(idx);
                        else setInspectorTab('material');
                      }}
                    >
                      {orbs[fid] && <img src={orbs[fid]} alt={FILAMENT_MAP[fid]?.short || fid} />}
                      <span>Farbe {idx + 1}</span>
                    </button>
                  ))}
                </div>
                <div className="cost-row cost-row--total" style={{ marginTop: 2 }}>
                  <span>{activePlate.objects.length ? `${activePlate.objects.length} ${activePlate.objects.length === 1 ? 'Element' : 'Elemente'}` : 'Noch leer'}</span>
                  <span>{activePlate.objects.length && costs.totalEur > 0 ? `Richtpreis ab ${costs.totalEur} €` : 'Unverbindlich'}</span>
                </div>
                <button
                  type="button"
                  className="btn btn--primary btn--sm btn--full"
                  onClick={onOpenInquiry}
                >
                  Wunsch-Unikat anfragen
                </button>
              </div>
            )}

            {/* 1-Click Print, BOM, Paint Tips & Print-Test Guide Button (Admin / Inhaber only!) */}
            {store.isAdmin && activePresetId && activePresetId !== 'empty' && (() => {
              const curDef = PRESET_BY_ID.get(activePresetId);
              if (!curDef) return null;
              const isTest = curDef.category === 'test';
              return (
                <button
                  type="button"
                  id="btn-insp-open-guide"
                  className="insp-guide-btn"
                  onClick={() => onOpenGuide(activePresetId)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    {isTest ? (
                      <FlaskConical size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                    ) : (
                      <BookOpen size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <strong>{isTest ? 'Drucktest-Anleitung & Check' : 'Bedarf, Druckzeit & Maltipps'}</strong>
                      <small>
                        {curDef.code} · {formatPrintTime(curDef.printMin ?? 60)} · {curDef.grams ?? 0} g · {curDef.difficulty}
                      </small>
                    </div>
                  </div>
                  <span className="tree-tag" style={{ color: 'var(--accent)' }}>Guide</span>
                </button>
              );
            })()}

            {/* Live Advent Calendar Assembly Configurator (whenever an Advent assembly is on plate!) */}
            {adventObj?.assemblyCfg && (
              <div className="card-soft">
                <div className="sec-lbl">
                  <span>Adventskalender-Baukasten</span>
                  <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{String(adventObj.assemblyCfg.count)} Fächer</span>
                </div>
                <div className="field-grid-2">
                  <div className="num-box">
                    <label>Form</label>
                    <select
                      id="asm-style"
                      className="sel-in"
                      value={String(adventObj.assemblyCfg.style || 'haus')}
                      onChange={(e) => rebuildAdvent({ style: e.target.value })}
                    >
                      <option value="haus">Nordic Haus</option>
                      <option value="baum">Tannenbaum</option>
                      <option value="kommode">Kommode</option>
                    </select>
                  </div>
                  <div className="num-box">
                    <label>Fächer</label>
                    <select
                      id="asm-count"
                      className="sel-in"
                      value={Number(adventObj.assemblyCfg.count || 4)}
                      onChange={(e) => rebuildAdvent({ count: Number(e.target.value) })}
                    >
                      <option value={4}>4 Groß-Fächer</option>
                      <option value={12}>12 Fächer</option>
                      <option value={24}>24 Fächer</option>
                    </select>
                  </div>
                </div>
                <div className="slider-row">
                  <div className="slider-head">
                    <span>Schubladen öffnen</span>
                    <span className="slider-val">{Number(adventObj.assemblyCfg.openPct ?? 12)}%</span>
                  </div>
                  <input
                    type="range"
                    className="studio-range"
                    min={0}
                    max={65}
                    step={2}
                    value={Number(adventObj.assemblyCfg.openPct ?? 12)}
                    onChange={(e) => rebuildAdvent({ openPct: Number(e.target.value) })}
                  />
                </div>
                {adventObj.assemblyCfg.style === 'haus' && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={adventObj.assemblyCfg.ledGlow !== false}
                      onChange={(e) => rebuildAdvent({ ledGlow: e.target.checked })}
                    />
                    <span>Warmes LED-Fensterlicht (Vorschau)</span>
                  </label>
                )}
              </div>
            )}

            {/* Multi-Selection Actions Bar */}
            {selectedObjs.length > 1 && (
              <div className="card-soft">
                <span className="sec-lbl">{selectedObjs.length} Teile ausgewählt</span>
                <div className="field-grid-3">
                  <button type="button" className="btn btn--sm btn--primary" disabled={!!busyLabel} onClick={() => void runBoolean('subtract')}>Schnitt</button>
                  <button type="button" className="btn btn--sm" disabled={!!busyLabel} onClick={() => void runBoolean('union')}>Vereinen</button>
                  <button type="button" className="btn btn--sm" onClick={toggleGroupSelected}>Gruppe</button>
                </div>
              </div>
            )}

            {/* Per-Object Parameters */}
            {primary && <ParamSliders obj={primary} onOpenLitho={onOpenLitho} />}

            {/* Exact Millimeter Size & Transform */}
            {primary && dims && (
              <>
                <div className="card-soft">
                  <div className="sec-lbl">
                    <span>Größe (mm)</span>
                    <button type="button" className={`btn btn--sm ${lockRatio ? 'btn--active' : ''}`} style={{ height: 20, fontSize: 9.2 }} onClick={() => setLockRatio(!lockRatio)}>
                      {lockRatio ? 'Proportional' : 'Frei X/Y/Z'}
                    </button>
                  </div>
                  <div className="field-grid-3">
                    <div className="num-box">
                      <label><span>B</span><span style={{ opacity: 0.55 }}>(X)</span></label>
                      <input type="number" id="dim-w" className="num-in" key={`w-${primary.id}-${dims.w}`} defaultValue={dims.w} step={0.5} onBlur={(e) => applyExactDim(0, Number(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') applyExactDim(0, Number((e.target as HTMLInputElement).value)); }} />
                    </div>
                    <div className="num-box">
                      <label><span>T</span><span style={{ opacity: 0.55 }}>(Y)</span></label>
                      <input type="number" id="dim-d" className="num-in" key={`d-${primary.id}-${dims.d}`} defaultValue={dims.d} step={0.5} onBlur={(e) => applyExactDim(1, Number(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') applyExactDim(1, Number((e.target as HTMLInputElement).value)); }} />
                    </div>
                    <div className="num-box">
                      <label><span>H</span><span style={{ opacity: 0.55 }}>(Z)</span></label>
                      <input type="number" id="dim-h" className="num-in" key={`h-${primary.id}-${dims.h}`} defaultValue={dims.h} step={0.5} onBlur={(e) => applyExactDim(2, Number(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') applyExactDim(2, Number((e.target as HTMLInputElement).value)); }} />
                    </div>
                  </div>
                  <div className="chip-bar">
                    <button type="button" className="chip" onClick={() => scaleSelectedMul(0.5)}>50%</button>
                    <button type="button" className="chip" onClick={() => scaleSelectedMul(0.75)}>75%</button>
                    <button type="button" className="chip" onClick={() => scaleSelectedMul(1.25)}>125%</button>
                    <button type="button" className="chip is-active" onClick={fitSelectedToBed}>Fit Bett</button>
                  </div>
                </div>

                {appMode === 'pro' && (
                  <>
                    <div className="chip-bar">
                      <button type="button" className={`chip ${!primary.isHole ? 'is-active' : ''}`} onClick={() => { if (primary.isHole) toggleHoleSelected(); }}>Vollkörper</button>
                      <button type="button" className={`chip ${primary.isHole ? 'is-active' : ''}`} onClick={() => { if (!primary.isHole) toggleHoleSelected(); }}>Loch (Schnitt)</button>
                    </div>

                    <div className="card-soft">
                      <span className="sec-lbl">Position &amp; Drehung</span>
                      <div className="field-grid-3">
                        {(['X', 'Y', 'Z'] as const).map((ax, i) => (
                          <div key={ax} className="num-box">
                            <label>Pos {ax}</label>
                            <input
                              type="number"
                              className="num-in"
                              step={1}
                              value={primary.pos[i]}
                              onChange={(e) => {
                                const next: [number, number, number] = [...primary.pos];
                                next[i] = i === 2 ? Math.max(0, Number(e.target.value) || 0) : (Number(e.target.value) || 0);
                                updateSelected({ pos: next });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="chip-bar">
                        <button type="button" className="chip" onClick={() => rotateQuick('z:-90')}>-90°</button>
                        <button type="button" className="chip" onClick={() => rotateQuick('z:45')}>+45°</button>
                        <button type="button" className="chip" onClick={() => rotateQuick('z:90')}>+90°</button>
                        <button type="button" className="chip" onClick={() => rotateQuick('x:90')}>X 90°</button>
                        <button type="button" className="chip" onClick={() => rotateQuick('reset')}>0°</button>
                      </div>
                      <div className="field-grid-2">
                        <button type="button" className="btn btn--sm" onClick={() => alignSelected('bedZ')}><ArrowDownToLine size={11} /> Boden Z=0</button>
                        <button type="button" className="btn btn--sm" onClick={() => alignSelected('centerXY')}><AlignCenterHorizontal size={11} /> Zentrieren</button>
                        <button type="button" className="btn btn--sm" onClick={() => alignSelected('stackTop')}>Oben stapeln</button>
                        <button type="button" className="btn btn--sm" onClick={() => alignSelected('distX')}>Verteilen X</button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {!primary && appMode === 'pro' && (
              <div className="card-soft" style={{ textAlign: 'center', padding: 24, gap: 10 }}>
                <span style={{ color: 'var(--muted)', fontSize: 11.5 }}>Klicke ein 3D-Objekt an oder wähle links eine Vorlage / Form.</span>
                <button type="button" className="btn btn--sm btn--gold" onClick={() => setInspectorTab('print')}>Druck-Audit &amp; Kalkulation öffnen</button>
              </div>
            )}
          </>
        )}

        {/* ── TAB 2: MATERIAL (16 Photorealistic Spherical PBR Filament Orbs + AMS + Live Shader!) ── */}
        {inspectorTab === 'material' && (
          <>
            <div className="card-soft">
              <div className="sec-lbl">
                <span>4-Fach AMS Spulen-Slots</span>
                <span style={{ fontSize: 9, color: 'var(--dim)' }}>{editingAmsSlot !== null ? `Slot ${editingAmsSlot + 1} ändern` : 'Klick = Zuweisen'}</span>
              </div>
              <div className="ams-row">
                {amsSlots.map((fid, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`ams-slot ${editingAmsSlot === idx || primary?.amsSlot === idx ? 'is-active' : ''}`}
                    title="Klick: Zuweisen · Doppelklick: Slot-Filament tauschen"
                    onClick={() => {
                      if (editingAmsSlot === idx) setEditingAmsSlot(null);
                      else if (primary) assignAmsSlotToSelected(idx);
                      else setEditingAmsSlot(idx);
                    }}
                    onDoubleClick={() => setEditingAmsSlot(idx)}
                  >
                    {orbs[fid] && <img src={orbs[fid]} alt={FILAMENT_MAP[fid]?.short || fid} />}
                    <span>AMS {idx + 1}</span>
                  </button>
                ))}
              </div>
              <div className="ams-row">
                {[0, 1, 2, 3].map((i) => (
                  <button
                    key={i}
                    type="button"
                    className={`chip ${editingAmsSlot === i ? 'is-active' : ''}`}
                    style={{ fontSize: 8.6, height: 21, padding: '0 2px' }}
                    onClick={() => setEditingAmsSlot(editingAmsSlot === i ? null : i)}
                  >
                    Ändern
                  </button>
                ))}
              </div>
            </div>

            <div className="sec-lbl">
              <span>16 PBR Atelier-Filamente</span>
              <span style={{ color: 'var(--fg)', fontFamily: 'var(--font-mono)', fontSize: 9.2 }}>{activeFil.short} · {activeFil.temp}°C</span>
            </div>
            <div className="orb-grid" id="orb-grid">
              {FILAMENTS.map((f) => {
                const isAct = editingAmsSlot !== null
                  ? amsSlots[editingAmsSlot] === f.id
                  : (!!primary && !primary.customHex && activeFilId === f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    data-fil={f.id}
                    className={`orb-btn ${isAct ? 'is-active' : ''}`}
                    title={`${f.name} (${f.temp}°C · ${f.pricePerKg} €/kg)`}
                    onClick={() => {
                      if (editingAmsSlot !== null) {
                        setAmsSlotFilament(editingAmsSlot, f.id);
                        setEditingAmsSlot(null);
                      } else {
                        setFilamentForSelected(f.id);
                      }
                    }}
                  >
                    {orbs[f.id] && <img src={orbs[f.id]} alt={f.short} />}
                    <span>{f.short}</span>
                  </button>
                );
              })}
            </div>

            <div className="card-soft">
              <span className="sec-lbl">Eigene Farbe &amp; Dual-Color Silk</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="color"
                  id="inp-custom-col"
                  aria-label="Hauptfarbe"
                  value={primary?.customHex || activeFil.hex}
                  disabled={!primary}
                  style={{ width: 32, height: 28, border: '1px solid var(--border-hi)', borderRadius: 6, background: 'none', cursor: 'pointer', padding: 1 }}
                  onChange={(e) => setCustomHexForSelected(e.target.value, false)}
                  onBlur={(e) => setCustomHexForSelected(e.target.value, true)}
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.6, flex: 1, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    id="chk-dual-silk"
                    disabled={!primary}
                    checked={!!primary?.dualHex || activeFil.finish === 'dual'}
                    onChange={(e) => updateSelected({ dualHex: e.target.checked ? '#12735c' : null, customFinish: e.target.checked ? 'dual' : null }, 'Dual-Silk')}
                  />
                  <span>2-Farb-Seide</span>
                </label>
                <input
                  type="color"
                  id="inp-dual-col"
                  aria-label="Zweitfarbe"
                  value={primary?.dualHex || activeFil.hex2 || '#12735c'}
                  disabled={!primary}
                  style={{ width: 28, height: 26, border: '1px solid var(--border-hi)', borderRadius: 6, background: 'none', cursor: 'pointer', padding: 1 }}
                  onChange={(e) => updateSelected({ dualHex: e.target.value, customFinish: 'dual' })}
                />
              </div>

              {(primary?.dualHex || activeFil.finish === 'dual' || activeFil.finish === 'rainbow') && (
                <div className="slider-row">
                  <div className="slider-head">
                    <span>Silk-Winkel / Phase</span>
                    <span className="slider-val" id="inp-dual-angle-v">{primary?.dualAngle ?? 25}°</span>
                  </div>
                  <input
                    type="range"
                    id="inp-dual-angle"
                    className="studio-range"
                    min={0}
                    max={360}
                    step={5}
                    value={primary?.dualAngle ?? 25}
                    onChange={(e) => updateSelected({ dualAngle: Number(e.target.value) })}
                  />
                </div>
              )}

              <div className="swatch-row" id="swatch-hist">
                {recentColors.map((hex) => (
                  <button key={hex} type="button" className="swatch-dot" style={{ background: hex }} title={hex.toUpperCase()} onClick={() => setCustomHexForSelected(hex, true)} />
                ))}
              </div>
            </div>

            <div className="card-soft">
              <div className="sec-lbl">
                <span>Pro PBR-Shader</span>
                <button type="button" className="btn btn--sm" style={{ height: 20, fontSize: 9.2 }} onClick={resetPbrForSelected}>
                  <RotateCcw size={10} /> Reset
                </button>
              </div>
              <div className="field-grid-3" style={{ gap: 4 }}>
                {([
                  ['silk', 'Seide'],
                  ['matte', 'Matt'],
                  ['metal', 'Metall'],
                  ['wood', 'Holz'],
                  ['marble', 'Marmor'],
                  ['glass', 'Glas'],
                ] as [FilamentFinish, string][]).map(([fin, lbl]) => (
                  <button
                    key={fin}
                    type="button"
                    className={`chip ${(primary?.customFinish || activeFil.finish) === fin ? 'is-active' : ''}`}
                    onClick={() => setFinishForSelected(fin)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="slider-row">
                <div className="slider-head"><span>Rauheit (Roughness)</span><span className="slider-val">{curRough}%</span></div>
                <input type="range" id="pbr-rough" className="studio-range" disabled={!primary} min={5} max={95} step={2} value={curRough} onChange={(e) => updateSelected({ customRough: Number(e.target.value) / 100 })} />
              </div>
              <div className="slider-row">
                <div className="slider-head"><span>Metallisch (Metallic)</span><span className="slider-val">{curMetal}%</span></div>
                <input type="range" id="pbr-metal" className="studio-range" disabled={!primary} min={0} max={100} step={2} value={curMetal} onChange={(e) => updateSelected({ customMetal: Number(e.target.value) / 100 })} />
              </div>
              <div className="slider-row">
                <div className="slider-head"><span>Klarlack (Clearcoat)</span><span className="slider-val">{curCoat}%</span></div>
                <input type="range" id="pbr-coat" className="studio-range" disabled={!primary} min={0} max={100} step={5} value={curCoat} onChange={(e) => updateSelected({ customCoat: Number(e.target.value) / 100 })} />
              </div>
              <div className="slider-row">
                <div className="slider-head"><span>Deckkraft (Opacity)</span><span className="slider-val">{curAlpha}%</span></div>
                <input type="range" id="pbr-alpha" className="studio-range" disabled={!primary} min={20} max={100} step={4} value={curAlpha} onChange={(e) => updateSelected({ customAlpha: Number(e.target.value) / 100 })} />
              </div>
            </div>
          </>
        )}

        {/* ── TAB 3: STYLEN & QUICK CAD ── */}
        {inspectorTab === 'cad' && (
          <>
            <div className="field-grid-2">
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setToolMode('sculpt')}><Brush size={12} /> 3D-Pinsel</button>
              <button type="button" className="btn btn--gold btn--sm" disabled={!!busyLabel} onClick={() => void runHollow()}><Sparkles size={12} /> Aushöhlen</button>
            </div>
            <div className="card-soft">
              <span className="sec-lbl">Schnell-Verformungen (Live)</span>
              {([
                ['twist', 'Verdrehen (Twist)', -360, 360, 5, '°', 1],
                ['taper', 'Verjüngen (Taper)', -65, 85, 5, '%', 0.01],
                ['bulge', 'Bauchig / Taille', -55, 75, 5, '%', 0.01],
                ['bend', 'Biegen (Bend)', -160, 160, 5, '°', 1],
                ['flute', 'Plissee-Rippen', 0, 5, 0.2, ' mm', 1],
                ['ripple', 'Bambus-Ringe', 0, 4, 0.2, ' mm', 1],
              ] as const).map(([key, lbl, min, max, step, unit, mul]) => {
                const raw = primary ? primary.mods[key] : 0;
                const dv = mul !== 1 ? Math.round(raw / mul) : Number(raw.toFixed(1));
                return (
                  <div key={key} className="slider-row">
                    <div className="slider-head"><span>{lbl}</span><span className="slider-val">{dv}{unit}</span></div>
                    <input
                      type="range"
                      className="studio-range"
                      disabled={!primary}
                      min={min}
                      max={max}
                      step={step}
                      value={dv}
                      onChange={(e) => updateMod(key, Number(e.target.value) * mul, false)}
                      onPointerUp={(e) => updateMod(key, Number((e.target as HTMLInputElement).value) * mul, true)}
                    />
                  </div>
                );
              })}
              <div className="field-grid-2">
                <button type="button" className="btn btn--sm" onClick={bakeSelected}>Einbacken</button>
                <button type="button" className="btn btn--sm" onClick={resetMods}>Reset</button>
              </div>
            </div>

            <div className="card-soft">
              <span className="sec-lbl">Manifold-3D WASM Schnellwahl</span>
              <button type="button" className="btn btn--sm btn--full" disabled={!!busyLabel} onClick={() => void runBoolean('subtract')}>
                <Scissors size={12} /> Loch ausschneiden (Subtract)
              </button>
              <button type="button" className="btn btn--sm btn--gold btn--full" onClick={() => { if (appMode === 'customer') store.setAppMode('pro'); setWorkspace('sculpt'); }}>
                Alle 11 Regler &amp; 10 Stile links öffnen
              </button>
              <button type="button" className="btn btn--sm btn--full" onClick={() => { if (appMode === 'customer') store.setAppMode('pro'); setWorkspace('cad'); }}>
                <Layers size={12} /> Volles CAD-Panel öffnen
              </button>
            </div>
          </>
        )}

        {/* ── TAB 4: PRO SLICER, DRUCKBARKEITS-RING & TRANSPARENTE KALKULATION ── */}
        {inspectorTab === 'print' && (
          <>
            <div className="card-soft">
              <span className="sec-lbl">Druckbarkeits-Check (Pre-Flight)</span>
              <RingGauge score={audit.score} />
              <div className="metric-grid">
                <div className="metric-cell"><span>Überhänge</span><strong>{audit.overhangPct}%</strong></div>
                <div className="metric-cell"><span>Bett-Kontakt</span><strong>{audit.bedContactPct}%</strong></div>
                <div className="metric-cell"><span>Schichten</span><strong>{audit.layerCount.toLocaleString('de-DE')}</strong></div>
                <div className="metric-cell"><span>Dreiecke</span><strong>{(audit.totalTris / 1000).toFixed(1)}k</strong></div>
              </div>
              {audit.issues.map((iss, i) => (
                <div key={i} className={`issue-item is-${iss.level}`}>
                  <CheckCircle2 size={12} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{iss.text}</span>
                </div>
              ))}
              {audit.floatingCount > 0 && (
                <button type="button" id="btn-fix-bed-all" className="btn btn--sm btn--gold btn--full" onClick={groundAllToBed}>
                  Alle Teile sauber auf Z=0 absetzen
                </button>
              )}
            </div>

            <div className="card-soft">
              <span className="sec-lbl">Drucker &amp; Slicer-Profil</span>
              <select id="sel-printer" className="sel-in" value={slicer.printerId} onChange={(e) => setSlicer({ printerId: e.target.value })} aria-label="Drucker">
                {PRINTER_PROFILES.map((pr) => (
                  <option key={pr.id} value={pr.id}>{pr.name} ({pr.w}×{pr.d}×{pr.h})</option>
                ))}
              </select>
              <div className="field-grid-2">
                <select id="sel-material-type" className="sel-in" value={slicer.materialType} onChange={(e) => setSlicer({ materialType: e.target.value })} aria-label="Material-Typ">
                  {MATERIAL_TYPES.map((mt) => <option key={mt.id} value={mt.id}>{mt.label}</option>)}
                </select>
                <select id="sel-nozzle" className="sel-in" value={slicer.nozzleMm} onChange={(e) => setSlicer({ nozzleMm: Number(e.target.value) })} aria-label="Düse">
                  {[0.2, 0.4, 0.6, 0.8].map((n) => <option key={n} value={n}>Düse {n.toFixed(1)} mm</option>)}
                </select>
              </div>
              <div className="chip-bar" id="lh-group">
                {[0.08, 0.12, 0.16, 0.20, 0.24].map((lh) => (
                  <button key={lh} type="button" className={`chip ${slicer.layerHeight === lh ? 'is-active' : ''}`} onClick={() => setSlicer({ layerHeight: lh })}>
                    {lh.toFixed(2)}
                  </button>
                ))}
              </div>
              <div className="slider-row">
                <div className="slider-head"><span>Füllung (Infill)</span><span className="slider-val">{slicer.infillPct}%</span></div>
                <input id="inp-infill" type="range" className="studio-range" min={5} max={100} step={5} value={slicer.infillPct} onChange={(e) => setSlicer({ infillPct: Number(e.target.value) })} />
              </div>
              <div className="field-grid-2" style={{ alignItems: 'end' }}>
                <div className="num-box">
                  <label>Muster</label>
                  <select className="sel-in" value={slicer.infillPattern} onChange={(e) => setSlicer({ infillPattern: e.target.value as typeof slicer.infillPattern })}>
                    <option value="gyroid">Gyroid</option>
                    <option value="grid">Gitter</option>
                    <option value="honeycomb">Wabe</option>
                    <option value="cubic">Kubisch</option>
                    <option value="lightning">Blitz</option>
                  </select>
                </div>
                <div className="num-box">
                  <label>Wände</label>
                  <input type="number" className="num-in" min={1} max={8} value={slicer.wallLoops} onChange={(e) => setSlicer({ wallLoops: Math.max(1, Math.min(8, Number(e.target.value) || 3)) })} />
                </div>
              </div>
              <div className="field-grid-2">
                <select id="sel-support" className="sel-in" value={slicer.supportMode} onChange={(e) => setSlicer({ supportMode: e.target.value as typeof slicer.supportMode })} aria-label="Stützen">
                  <option value="none">Stützen: Aus</option>
                  <option value="tree">Baum-Stützen</option>
                  <option value="grid">Raster-Stützen</option>
                </select>
                <select className="sel-in" value={slicer.adhesion} onChange={(e) => setSlicer({ adhesion: e.target.value as typeof slicer.adhesion })} aria-label="Haftung">
                  <option value="skirt">Skirt</option>
                  <option value="brim">Brim 5 mm</option>
                  <option value="none">Keine Haftung</option>
                </select>
              </div>
            </div>

            <div className="card-soft">
              <span className="sec-lbl">Live-Kalkulation ({printer.short})</span>
              <div className="cost-row"><span>Filament ({costs.grams} g)</span><span>{costs.filamentEur.toFixed(2).replace('.', ',')} €</span></div>
              <div className="cost-row"><span>Druckzeit ({formatMinutes(costs.minutes)})</span><span>{costs.machineEur.toFixed(2).replace('.', ',')} €</span></div>
              <div className="cost-row"><span>Stromkosten</span><span>{costs.powerEur.toFixed(2).replace('.', ',')} €</span></div>
              <div className="cost-row"><span>Rüst &amp; AMS ({costs.colors.length} F)</span><span>{costs.setupEur.toFixed(2).replace('.', ',')} €</span></div>
              <div className="slider-row" style={{ marginTop: 2 }}>
                <div className="slider-head"><span>Atelier-Faktor</span><span className="slider-val">{slicer.marginMul.toFixed(1)}×</span></div>
                <input id="inp-margin" type="range" className="studio-range" min={1.0} max={2.5} step={0.1} value={slicer.marginMul} onChange={(e) => setSlicer({ marginMul: Number(e.target.value) })} />
              </div>
              <div className="cost-row cost-row--total">
                <span>Richtpreis</span>
                <span id="cost-total">ab {costs.totalEur} €</span>
              </div>
              <div className="field-grid-2" style={{ marginTop: 4 }}>
                <button type="button" className="btn btn--gold btn--sm" onClick={onExport3MF}>.3MF Export</button>
                <button type="button" className="btn btn--primary btn--sm" onClick={onOpenInquiry}>Anfragen</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Entwurf 2 Compact Live Footer Bar */}
      {store.isAdmin ? (
        <div className="insp-footer-bar" title="Druckbarkeits-Check & Kalkulation öffnen" onClick={() => setInspectorTab('print')}>
          <div className="score-line">
            <i style={{ width: `${audit.score}%`, background: scoreColor }} />
          </div>
          <div className="score-meta">
            <span style={{ color: scoreColor }}>{audit.score}% Druckbar</span>
            <span>{costs.grams} g · {formatMinutes(costs.minutes)} · ab {costs.totalEur} €</span>
          </div>
        </div>
      ) : (
        <div className="insp-footer-bar" title="Unverbindliche Anfrage senden" onClick={onOpenInquiry}>
          <div className="score-line">
            <i style={{ width: activePlate.objects.length ? `${audit.score}%` : '100%', background: 'var(--accent)' }} />
          </div>
          <div className="score-meta">
            <span>Eigenes Wunsch-Design</span>
            <span>{activePlate.objects.length && costs.totalEur > 0 ? `ab ${costs.totalEur} €` : 'Anfragen'}</span>
          </div>
        </div>
      )}
    </aside>
  );
};
