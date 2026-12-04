import React from 'react';
import {
  Brush,
  Camera,
  Layers,
  Maximize,
  Move,
  Plus,
  Rotate3d,
  Ruler,
  Scale,
  Stamp,
  X,
} from 'lucide-react';
import { BUILTIN_SVGS, PRINTER_MAP } from '../data/catalog';
import { useStudioStore } from '../store/useStudioStore';
import type { AuditResult, CostBreakdown, SculptBrush, ShadeMode, StampMotifKind, ToolMode } from '../types';
import type { HudState } from '../engine/viewport';
import { ViewCube } from './ViewCube';

interface OverlayProps {
  audit: AuditResult;
  costs: CostBreakdown;
  hud: HudState;
  onSnapCam: (p: 'iso' | 'front' | 'back' | 'left' | 'right' | 'top') => void;
  onAutoFrame: () => void;
  onClearMeasure: () => void;
}

export const ViewportOverlays: React.FC<OverlayProps> = ({
  audit,
  costs,
  hud,
  onSnapCam,
  onAutoFrame,
  onClearMeasure,
}) => {
  const store = useStudioStore();
  const {
    isAdmin,
    appMode,
    plates,
    activePlateId,
    selectedIds,
    slicer,
    toolMode,
    shadeMode,
    wireframe,
    turntable,
    ortho,
    snapMm,
    slicePct,
    slicerOpen,
    lighting,
    sculpt,
    stamp,
    busyLabel,
    setToolMode,
    setShadeMode,
    toggleWireframe,
    toggleTurntable,
    toggleOrtho,
    setSnapMm,
    setSlicePct,
    toggleSlicerOpen,
    setLighting,
    setSculpt,
    setStamp,
    setInspectorTab,
    selectPlate,
    addPlate,
    duplicateSelected,
    mirrorSelected,
    alignSelected,
    toggleHoleSelected,
    toggleGroupSelected,
    toggleLockSelected,
    deleteSelected,
    runBoolean,
    runHollow,
  } = store;

  const printer = PRINTER_MAP[slicer.printerId] || PRINTER_MAP.x2d;
  const activePlate = plates.find((p) => p.id === activePlateId) || plates[0];
  const primary = activePlate.objects.find((o) => o.id === selectedIds[0]) || null;

  const showSculptSub = isAdmin && toolMode === 'sculpt';
  const showStampSub = isAdmin && toolMode === 'stamp';
  const showMeasureSub = toolMode === 'measure';
  const showSlicePop = isAdmin && slicerOpen && !showSculptSub && !showStampSub && !showMeasureSub;
  const showQuickBar = !!primary && !showSculptSub && !showStampSub && !showMeasureSub && !showSlicePop;

  const toolItems: { id: ToolMode; label: string; icon: React.ReactNode; keyHint: string }[] = [
    { id: 'move', label: 'Bewegen', icon: <Move size={13} />, keyHint: '1' },
    { id: 'rotate', label: 'Drehen', icon: <Rotate3d size={13} />, keyHint: '2' },
    { id: 'scale', label: 'Größe', icon: <Scale size={13} />, keyHint: '3' },
    ...(isAdmin && appMode === 'pro' ? [{ id: 'sculpt' as ToolMode, label: 'Sculpt', icon: <Brush size={13} />, keyHint: '4' }] : []),
    ...(isAdmin ? [{ id: 'stamp' as ToolMode, label: 'Stempel', icon: <Stamp size={13} />, keyHint: '7' }] : []),
    { id: 'measure', label: 'Messen', icon: <Ruler size={13} />, keyHint: '5' },
    { id: 'orbit', label: 'Kamera', icon: <Camera size={13} />, keyHint: '6' },
  ];

  const dotCls = !audit.fitsBed ? 'is-err' : audit.score < 82 ? 'is-warn' : '';

  return (
    <div className="stage-overlay-center">
      {/* Live 3D Dimension Tags projected over selection bounding box */}
      {hud.dims.map((d) =>
        d.visible ? (
          <div key={d.id} className="dim-tag" style={{ left: d.x, top: d.y }}>
            {d.text}
          </div>
        ) : null,
      )}

      {/* Top-Left Printer Build Volume Badge */}
      {isAdmin ? (
        <button
          type="button"
          id="stage-chip"
          className="stage-chip"
          title="Drucker & Druckbarkeits-Check öffnen"
          onClick={() => setInspectorTab('print')}
        >
          <span className={`status-dot ${dotCls}`} />
          <span id="stage-chip-txt">
            {printer.short} · {printer.w === printer.d && printer.d === printer.h ? `${printer.w}³` : `${printer.w}×${printer.d}`}
          </span>
        </button>
      ) : (
        <div id="stage-chip" className="stage-chip" style={{ cursor: 'default' }}>
          <span className={`status-dot ${dotCls}`} />
          <span id="stage-chip-txt">
            Max. {printer.w}×{printer.d}×{printer.h} mm
          </span>
        </div>
      )}

      {/* Top Centered Sleek Viewport Pill */}
      <div className="vp-pill" id="vp-pill" role="toolbar" aria-label="Ansichts-Optionen">
        <button
          type="button"
          id="btn-vp-ortho"
          className={`vp-pill-btn ${ortho ? 'is-active' : ''}`}
          title="Perspektive / Orthografische CAD-Ansicht (O)"
          onClick={toggleOrtho}
        >
          {ortho ? 'Ortho' : 'Persp'}
        </button>

        <select
          id="sel-shade-mode"
          className="vp-pill-sel"
          aria-label="Shading-Modus"
          value={shadeMode}
          onChange={(e) => setShadeMode(e.target.value as ShadeMode)}
        >
          <option value="pbr">PBR Studio</option>
          <option value="clay">Ton (Clay)</option>
          {isAdmin && <option value="xray">Röntgen</option>}
          {isAdmin && <option value="zebra">Zebra-Check</option>}
          {isAdmin && <option value="overhang">Überhänge</option>}
        </select>

        <span className="vp-sep" />

        <button
          type="button"
          className={`vp-pill-btn ${lighting.showDims ? 'is-active' : ''}`}
          onClick={() => setLighting({ showDims: !lighting.showDims })}
        >
          Maße
        </button>
        {isAdmin && (
          <button
            type="button"
            className={`vp-pill-btn ${wireframe ? 'is-active' : ''}`}
            onClick={toggleWireframe}
          >
            Netz
          </button>
        )}
        <button
          type="button"
          className={`vp-pill-btn ${turntable ? 'is-active' : ''}`}
          title="360° Drehteller"
          onClick={toggleTurntable}
        >
          360°
        </button>

        <span className="vp-sep" />

        <select
          id="sel-vp-snap"
          className="vp-pill-sel"
          aria-label="Raster-Fang"
          value={snapMm}
          onChange={(e) => setSnapMm(Number(e.target.value))}
        >
          <option value={0}>Frei</option>
          <option value={1}>1 mm</option>
          <option value={5}>5 mm</option>
          <option value={10}>10 mm</option>
        </select>

        <button type="button" className="vp-pill-btn" title="Kamera einpassen (Iso)" onClick={onAutoFrame}>
          <Maximize size={12} /> Iso
        </button>
      </div>

      {/* Top-Right Interactive Live 3D ViewCube */}
      <ViewCube camMatrix={hud.camMatrix} ortho={ortho} onSnap={onSnapCam} onToggleOrtho={toggleOrtho} />

      {/* Bottom-Left Multi-Build-Plate Switcher Pill (Admin / Inhaber only) */}
      {isAdmin && (
        <div className="plate-bar" id="plate-bar" aria-label="Bauplatten">
          {plates.map((pl) => (
            <button
              key={pl.id}
              type="button"
              className={`plate-tab ${pl.id === activePlateId ? 'is-active' : ''}`}
              onClick={() => selectPlate(pl.id)}
            >
              {pl.name}
            </button>
          ))}
          <button type="button" id="btn-add-plate" className="plate-add" title="Neue Bauplatte hinzufügen" aria-label="Neue Bauplatte" onClick={() => addPlate()}>
            <Plus size={13} />
          </button>
        </div>
      )}

      {/* Bottom Centered Dock: Mutually Exclusive Upper Strip + Sleek Main Tool Capsule */}
      <div className="bottom-dock" id="bottom-dock">
        {showSculptSub && (
          <div className="quick-strip" id="subbar-sculpt" style={{ height: 36, gap: 4 }}>
            {([
              ['inflate', 'Aufblasen'],
              ['carve', 'Eindrücken'],
              ['smooth', 'Glätten'],
              ['flatten', 'Flach'],
              ['pinch', 'Spitzen'],
            ] as [SculptBrush, string][]).map(([id, lbl]) => (
              <button key={id} type="button" className={`qb-btn ${sculpt.brush === id ? 'is-active' : ''}`} onClick={() => setSculpt({ brush: id })}>
                {lbl}
              </button>
            ))}
            <span className="vp-sep" />
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--muted)' }}>
              Ø <input type="range" className="studio-range" style={{ width: 58 }} min={5} max={40} value={sculpt.radius} onChange={(e) => setSculpt({ radius: Number(e.target.value) })} />
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--muted)' }}>
              Kraft <input type="range" className="studio-range" style={{ width: 52 }} min={15} max={100} value={Math.round(sculpt.strength * 100)} onChange={(e) => setSculpt({ strength: Number(e.target.value) / 100 })} />
            </label>
            <button type="button" className={`qb-btn ${sculpt.symmetry === 'x' ? 'is-active' : ''}`} onClick={() => setSculpt({ symmetry: sculpt.symmetry === 'x' ? 'none' : 'x' })}>
              Sym X
            </button>
          </div>
        )}

        {showStampSub && (
          <div className="quick-strip" id="subbar-stamp" style={{ height: 36, gap: 4, maxWidth: '100%' }}>
            {([
              ['svg', 'Motiv'],
              ['number', 'Zahl 1–24'],
              ['text', 'Text'],
            ] as [StampMotifKind, string][]).map(([id, lbl]) => (
              <button key={id} type="button" className={`qb-btn ${stamp.kind === id ? 'is-active' : ''}`} onClick={() => setStamp({ kind: id })}>
                {lbl}
              </button>
            ))}
            <span className="vp-sep" />
            {stamp.kind === 'svg' && (
              <select
                className="vp-pill-sel"
                aria-label="Stempel-Motiv"
                value={stamp.svgId}
                onChange={(e) => setStamp({ svgId: e.target.value })}
              >
                {BUILTIN_SVGS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            )}
            {stamp.kind === 'number' && (
              <>
                <input
                  type="number"
                  aria-label="Stempel-Zahl"
                  min={1}
                  max={99}
                  value={stamp.numVal}
                  onChange={(e) => setStamp({ numVal: Math.max(1, Math.min(99, Number(e.target.value) || 1)) })}
                  style={{ width: 42, height: 22, borderRadius: 6, border: '1px solid var(--border-hi)', background: 'var(--surface)', color: 'var(--fg)', fontSize: 10.5, fontFamily: 'var(--font-mono)', textAlign: 'center' }}
                />
                <button type="button" className={`qb-btn ${stamp.autoInc ? 'is-active' : ''}`} title="Nach jedem Klick automatisch +1 zählen (ideal für Adventskalender 1–24)" onClick={() => setStamp({ autoInc: !stamp.autoInc })}>
                  +1 Auto
                </button>
              </>
            )}
            {stamp.kind === 'text' && (
              <input
                type="text"
                aria-label="Stempel-Text"
                maxLength={12}
                value={stamp.text}
                onChange={(e) => setStamp({ text: e.target.value })}
                style={{ width: 72, height: 22, borderRadius: 6, border: '1px solid var(--border-hi)', background: 'var(--surface)', color: 'var(--fg)', fontSize: 10.5, padding: '0 6px' }}
              />
            )}
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, color: 'var(--muted)' }}>
              Ø{stamp.sizeMm}
              <input type="range" className="studio-range" style={{ width: 48 }} min={6} max={42} step={1} value={stamp.sizeMm} onChange={(e) => setStamp({ sizeMm: Number(e.target.value) })} />
            </label>
            <button type="button" className={`qb-btn ${stamp.asHole ? 'is-active' : ''}`} title="Als vertieftes Loch (Schnitt) statt erhabenes Relief stempeln" onClick={() => setStamp({ asHole: !stamp.asHole })}>
              {stamp.asHole ? 'Loch' : 'Relief'}
            </button>
          </div>
        )}

        {showMeasureSub && (
          <div className="quick-strip" id="subbar-measure" style={{ height: 34, gap: 8, padding: '0 12px' }}>
            <Ruler size={13} style={{ color: 'var(--accent)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600 }}>
              {hud.measureDistMm !== null && hud.measureDelta
                ? `Abstand: ${hud.measureDistMm.toFixed(1)} mm (ΔX ${hud.measureDelta[0]} · ΔY ${hud.measureDelta[1]} · ΔZ ${hud.measureDelta[2]})`
                : '2 Punkte am 3D-Modell anklicken zum Messen'}
            </span>
            <button type="button" className="qb-btn" onClick={onClearMeasure}><X size={11} /> Leeren</button>
          </div>
        )}

        {showSlicePop && (
          <div className="slicer-pop" id="slicer-pop">
            <Layers size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
            <span style={{ fontSize: 10.6, fontWeight: 600, whiteSpace: 'nowrap' }}>Z-Schnitt</span>
            <input type="range" className="studio-range" min={2} max={100} value={slicePct} onChange={(e) => setSlicePct(Number(e.target.value))} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 600, minWidth: 36, textAlign: 'right' }}>{slicePct}%</span>
            <button type="button" className="qb-btn" onClick={toggleSlicerOpen}><X size={11} /></button>
          </div>
        )}

        {showQuickBar && primary && (
          <div className="quick-strip" id="quick-bar">
            <button type="button" className="qb-btn" onClick={duplicateSelected}>Duplizieren</button>
            <button type="button" className="qb-btn" onClick={() => mirrorSelected(0)}>Spiegeln</button>
            <button type="button" className="qb-btn" onClick={() => alignSelected('bedZ')}>Boden</button>
            {appMode === 'pro' && (
              <>
                <button type="button" className={`qb-btn ${primary.isHole ? 'is-active' : ''}`} onClick={toggleHoleSelected}>Loch</button>
                <button type="button" className="qb-btn" disabled={!!busyLabel} onClick={() => void runBoolean('subtract')}>Schnitt</button>
                <button type="button" className="qb-btn" disabled={!!busyLabel} onClick={() => void runHollow()}>Aushöhlen</button>
                <button type="button" className={`qb-btn ${primary.groupId ? 'is-active' : ''}`} onClick={toggleGroupSelected}>Gruppe</button>
              </>
            )}
            <button type="button" className={`qb-btn ${primary.locked ? 'is-active' : ''}`} onClick={() => toggleLockSelected()}>Sperren</button>
            <button type="button" className="qb-btn qb-btn--danger" onClick={deleteSelected}>Löschen</button>
          </div>
        )}

        {/* Main Floating Tool Capsule */}
        <div className="capsule" id="main-capsule" role="toolbar" aria-label="3D-Werkzeuge">
          {toolItems.map((t) => (
            <button
              key={t.id}
              type="button"
              data-tool={t.id}
              className={`tool-btn ${toolMode === t.id ? 'is-active' : ''}`}
              title={`${t.label} (Taste ${t.keyHint})`}
              onClick={() => setToolMode(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
          {isAdmin && (
            <>
              <span className="vp-sep" />
              <button
                type="button"
                id="btn-dock-slice"
                className={`vp-pill-btn ${slicerOpen ? 'is-active' : ''}`}
                title="Live Z-Schichten-Slicer öffnen"
                onClick={toggleSlicerOpen}
              >
                Schichten
              </button>
              <button
                type="button"
                className="dock-status-chip"
                title="Druckbarkeits-Check & Kalkulation öffnen"
                onClick={() => setInspectorTab('print')}
              >
                <span className={`status-dot ${dotCls}`} />
                <span>{printer.short} {audit.fitsBed ? 'OK' : 'GROSS'} · ab {costs.totalEur} €</span>
              </button>
            </>
          )}
          {!isAdmin && costs.totalEur > 0 && (
            <>
              <span className="vp-sep" />
              <span className="dock-status-chip" style={{ cursor: 'default' }}>
                <span className={`status-dot ${dotCls}`} />
                <span>{audit.fitsBed ? 'Passt' : 'Zu groß'} · ab {costs.totalEur} €</span>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
