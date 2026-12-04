import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  FlipHorizontal2,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  SKETCH_TEMPLATES,
  applySymmetricContour,
  buildExtrudedSketchGeometry,
  buildLatheSketchGeometry,
  measureSketchBounds,
  sampleSketchPoints,
  type ExtrudeStyle,
  type SketchMode,
  type SketchPoint,
} from '../engine/sketchCad';
import { useStudioStore } from '../store/useStudioStore';

interface SketchPadModalProps {
  open: boolean;
  onClose: () => void;
}

const SVG_W = 540;
const SVG_H = 380;
const EXTRUDE_RANGE_X = 110; // ±110 mm
const EXTRUDE_RANGE_Y = 78;  // ±78 mm
const LATHE_MAX_R = 95;      // 0..95 mm radius (Ø190)
const LATHE_MAX_H = 165;     // 0..165 mm height

export const SketchPadModal: React.FC<SketchPadModalProps> = ({ open, onClose }) => {
  const addGeneratedMesh = useStudioStore((s) => s.addGeneratedMesh);

  const [mode, setMode] = useState<SketchMode>('extrude');
  const [points, setPoints] = useState<SketchPoint[]>(() => SKETCH_TEMPLATES[0].points.map((p) => ({ ...p })));
  const [smooth, setSmooth] = useState(false);
  const [symmetryX, setSymmetryX] = useState(false);
  const [snapMm, setSnapMm] = useState(5);
  const [style, setStyle] = useState<ExtrudeStyle>('solid');
  const [heightMm, setHeightMm] = useState(14);
  const [bevelMm, setBevelMm] = useState(0.9);
  const [wallMm, setWallMm] = useState(3.2);
  const [latheHollow, setLatheHollow] = useState(true);
  const [latheSegs, setLatheSegs] = useState(56);
  const [title, setTitle] = useState('2D-Skizze');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [hoverPt, setHoverPt] = useState<SketchPoint | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const toScreen = (p: SketchPoint): { sx: number; sy: number } => {
    if (mode === 'lathe') {
      const axisX = SVG_W * 0.42;
      const scaleX = (SVG_W * 0.52) / LATHE_MAX_R;
      const scaleY = (SVG_H - 44) / LATHE_MAX_H;
      const sc = Math.min(scaleX, scaleY);
      return {
        sx: axisX + p.x * sc,
        sy: SVG_H - 24 - p.y * sc,
      };
    }
    const sc = Math.min((SVG_W - 40) / (EXTRUDE_RANGE_X * 2), (SVG_H - 40) / (EXTRUDE_RANGE_Y * 2));
    return {
      sx: SVG_W * 0.5 + p.x * sc,
      sy: SVG_H * 0.5 - p.y * sc,
    };
  };

  const fromClient = (clientX: number, clientY: number): SketchPoint => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * SVG_W;
    const sy = ((clientY - rect.top) / rect.height) * SVG_H;
    let x = 0, y = 0;
    if (mode === 'lathe') {
      const axisX = SVG_W * 0.42;
      const sc = Math.min((SVG_W * 0.52) / LATHE_MAX_R, (SVG_H - 44) / LATHE_MAX_H);
      x = Math.max(0, Math.min(LATHE_MAX_R, (sx - axisX) / sc));
      y = Math.max(0, Math.min(LATHE_MAX_H, (SVG_H - 24 - sy) / sc));
    } else {
      const sc = Math.min((SVG_W - 40) / (EXTRUDE_RANGE_X * 2), (SVG_H - 40) / (EXTRUDE_RANGE_Y * 2));
      x = Math.max(-EXTRUDE_RANGE_X, Math.min(EXTRUDE_RANGE_X, (sx - SVG_W * 0.5) / sc));
      y = Math.max(-EXTRUDE_RANGE_Y, Math.min(EXTRUDE_RANGE_Y, (SVG_H * 0.5 - sy) / sc));
      if (symmetryX) x = Math.max(0, x);
    }
    if (snapMm > 0) {
      x = Math.round(x / snapMm) * snapMm;
      y = Math.round(y / snapMm) * snapMm;
    } else {
      x = Number(x.toFixed(1));
      y = Number(y.toFixed(1));
    }
    return { x, y };
  };

  const bounds = useMemo(() => measureSketchBounds(points, mode, symmetryX), [points, mode, symmetryX]);

  const sampledPath = useMemo(() => {
    if (points.length < 2) return '';
    if (mode === 'extrude') {
      const contour = symmetryX ? applySymmetricContour(points) : points;
      const vecs = sampleSketchPoints(contour, true, smooth);
      if (vecs.length < 2) return '';
      return vecs
        .map((v, i) => {
          const { sx, sy } = toScreen({ x: v.x, y: v.y });
          return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
        })
        .join(' ') + (vecs.length >= 3 ? ' Z' : '');
    }
    const vecs = sampleSketchPoints(points, false, smooth);
    return vecs
      .map((v, i) => {
        const { sx, sy } = toScreen({ x: v.x, y: v.y });
        return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
      })
      .join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, mode, smooth, symmetryX]);

  const latheMirrorPath = useMemo(() => {
    if (mode !== 'lathe' || points.length < 2) return '';
    const vecs = sampleSketchPoints(points, false, smooth);
    return vecs
      .map((v, i) => {
        const { sx, sy } = toScreen({ x: -v.x, y: v.y });
        return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
      })
      .join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, mode, smooth]);

  const edgeLabels = useMemo(() => {
    const out: { x: number; y: number; text: string }[] = [];
    if (points.length < 2 || points.length > 14) return out;
    const end = mode === 'extrude' && !symmetryX && points.length >= 3 ? points.length : points.length - 1;
    for (let i = 0; i < end; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist < 6) continue;
      const sa = toScreen(a);
      const sb = toScreen(b);
      out.push({ x: (sa.sx + sb.sx) * 0.5, y: (sa.sy + sb.sy) * 0.5 - 6, text: `${Math.round(dist)} mm` });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, mode, symmetryX]);

  if (!open) return null;

  const switchMode = (next: SketchMode) => {
    setMode(next);
    const first = SKETCH_TEMPLATES.find((t) => t.mode === next);
    if (first) {
      setPoints(first.points.map((p) => ({ ...p })));
      setSmooth(first.smooth);
      setSymmetryX(false);
      setTitle(first.label);
    }
  };

  const applyTemplate = (tplId: string) => {
    const tpl = SKETCH_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setMode(tpl.mode);
    setPoints(tpl.points.map((p) => ({ ...p })));
    setSmooth(tpl.smooth);
    setSymmetryX(false);
    setTitle(tpl.label);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).dataset.ptIdx !== undefined) return;
    const pt = fromClient(e.clientX, e.clientY);
    setPoints((prev) => [...prev, pt]);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = fromClient(e.clientX, e.clientY);
    setHoverPt(pt);
    if (dragIdx !== null) {
      setPoints((prev) => prev.map((p, i) => (i === dragIdx ? pt : p)));
    }
  };

  const handleBuild = () => {
    if (mode === 'extrude' && points.length < (symmetryX ? 2 : 3)) return;
    if (mode === 'lathe' && points.length < 2) return;

    const geo =
      mode === 'lathe'
        ? buildLatheSketchGeometry({
            points,
            smooth,
            hollow: latheHollow,
            wallMm,
            segments: latheSegs,
          })
        : buildExtrudedSketchGeometry({
            points,
            smooth,
            symmetryX,
            style,
            heightMm,
            bevelMm,
            wallMm,
          });

    const positions = Array.from(geo.getAttribute('position').array as Float32Array);
    const normals = Array.from(geo.getAttribute('normal').array as Float32Array);
    geo.dispose();

    const suffix =
      mode === 'lathe'
        ? 'Drehkörper'
        : style === 'cutter'
          ? 'Ausstecher'
          : style === 'frame'
            ? 'Rahmen'
            : style === 'hole'
              ? 'Loch'
              : 'Extrude';

    addGeneratedMesh({
      name: `${title || 'Skizze'} (${suffix})`,
      mesh: { positions, normals },
      filamentId: style === 'hole' ? 'magenta' : mode === 'lathe' ? 'pearl' : style === 'cutter' ? 'wood' : 'gold',
      isHole: mode === 'extrude' && style === 'hole',
      opType: 'sketch',
      opLabel: mode === 'lathe' ? `Lathe 360° (${points.length} Pkt)` : `2D-Extrude ${heightMm} mm`,
      opDetail: `${bounds.w}×${bounds.h} mm`,
    });
    onClose();
  };

  // Grid line positions (10 mm minor, 50 mm major)
  const gridLines: React.ReactNode[] = [];
  if (mode === 'extrude') {
    for (let x = -100; x <= 100; x += 10) {
      const { sx } = toScreen({ x, y: 0 });
      const major = x % 50 === 0;
      gridLines.push(
        <line key={`gx-${x}`} x1={sx} y1={12} x2={sx} y2={SVG_H - 12} stroke="currentColor" strokeOpacity={x === 0 ? 0.34 : major ? 0.16 : 0.06} strokeWidth={x === 0 ? 1.3 : 1} />,
      );
    }
    for (let y = -70; y <= 70; y += 10) {
      const { sy } = toScreen({ x: 0, y });
      const major = y % 50 === 0;
      gridLines.push(
        <line key={`gy-${y}`} x1={12} y1={sy} x2={SVG_W - 12} y2={sy} stroke="currentColor" strokeOpacity={y === 0 ? 0.34 : major ? 0.16 : 0.06} strokeWidth={y === 0 ? 1.3 : 1} />,
      );
    }
  } else {
    for (let x = -70; x <= 90; x += 10) {
      const { sx } = toScreen({ x, y: 0 });
      const major = x % 30 === 0;
      gridLines.push(
        <line
          key={`lx-${x}`}
          x1={sx}
          y1={12}
          x2={sx}
          y2={SVG_H - 20}
          stroke={x === 0 ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={x === 0 ? 0.85 : major ? 0.16 : 0.06}
          strokeDasharray={x === 0 ? '5 4' : undefined}
          strokeWidth={x === 0 ? 1.5 : 1}
        />,
      );
    }
    for (let y = 0; y <= 160; y += 10) {
      const { sy } = toScreen({ x: 0, y });
      const major = y % 40 === 0;
      gridLines.push(
        <line key={`ly-${y}`} x1={12} y1={sy} x2={SVG_W - 12} y2={sy} stroke="currentColor" strokeOpacity={y === 0 ? 0.38 : major ? 0.16 : 0.06} strokeWidth={y === 0 ? 1.4 : 1} />,
      );
    }
  }

  const modeTemplates = SKETCH_TEMPLATES.filter((t) => t.mode === mode);
  const canBuild = mode === 'lathe' ? points.length >= 2 : points.length >= (symmetryX ? 2 : 3);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-card--wide" id="modal-sketch" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3>2D-CAD-Skizzierer &amp; Drehkörper (Lathe)</h3>
            <small style={{ fontSize: 10.6, color: 'var(--muted)' }}>
              Klick = Punkt setzen · Ziehen = verschieben · Doppelklick = Punkt entfernen
            </small>
          </div>
          <button type="button" className="btn btn--sm btn--icon btn--ghost" aria-label="Schließen" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="modal-body sketch-layout">
          {/* Left: Interactive mm Drafting Board */}
          <div className="sketch-board-col">
            <div className="sketch-toolbar">
              <div className="chip-bar" style={{ width: 'auto' }}>
                <button type="button" id="sketch-mode-extrude" className={`chip ${mode === 'extrude' ? 'is-active' : ''}`} onClick={() => switchMode('extrude')}>
                  2D-Kontur (Extrude)
                </button>
                <button type="button" id="sketch-mode-lathe" className={`chip ${mode === 'lathe' ? 'is-active' : ''}`} onClick={() => switchMode('lathe')}>
                  Drehkörper (360° Lathe)
                </button>
              </div>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginLeft: 'auto' }}>
                <button type="button" className="btn btn--sm" title="Letzten Punkt entfernen" disabled={!points.length} onClick={() => setPoints((p) => p.slice(0, -1))}>
                  <Undo2 size={12} />
                </button>
                <button type="button" className="btn btn--sm" title="Skizze leeren" disabled={!points.length} onClick={() => setPoints([])}>
                  <Trash2 size={12} /> Leeren
                </button>
                <button type="button" className="btn btn--sm" title="Standard laden" onClick={() => applyTemplate(modeTemplates[0].id)}>
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>

            <div className="sketch-svg-wrap">
              <svg
                ref={svgRef}
                id="sketch-svg"
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="sketch-svg"
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={() => setDragIdx(null)}
                onPointerLeave={() => { setDragIdx(null); setHoverPt(null); }}
              >
                {gridLines}

                {/* Lathe dashed mirrored left half + horizontal rim indicator */}
                {mode === 'lathe' && latheMirrorPath && (
                  <path d={latheMirrorPath} fill="none" stroke="var(--gold)" strokeWidth={1.6} strokeDasharray="5 4" strokeOpacity={0.75} />
                )}
                {mode === 'lathe' && (
                  <text x={toScreen({ x: 0, y: LATHE_MAX_H - 6 }).sx + 6} y={24} fontSize={9.5} fill="var(--accent)" fontFamily="var(--font-mono)" fontWeight={700}>
                    DREHACHSE R=0
                  </text>
                )}

                {/* Main preview polygon / curve */}
                {sampledPath && (
                  <path
                    d={sampledPath}
                    fill={mode === 'extrude' ? 'rgba(201, 24, 114, 0.14)' : 'none'}
                    stroke="var(--accent)"
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}

                {/* Control polygon skeleton when smoothed */}
                {smooth && points.length >= 2 && (
                  <polyline
                    points={points.map((p) => { const s = toScreen(p); return `${s.sx},${s.sy}`; }).join(' ')}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={0.28}
                    strokeDasharray="3 3"
                    strokeWidth={1}
                  />
                )}

                {/* Live millimeter edge annotations */}
                {edgeLabels.map((lbl, idx) => (
                  <text
                    key={idx}
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor="middle"
                    fontSize={9}
                    fontFamily="var(--font-mono)"
                    fontWeight={600}
                    fill="var(--fg)"
                    fillOpacity={0.78}
                    style={{ pointerEvents: 'none' }}
                  >
                    {lbl.text}
                  </text>
                ))}

                {/* Interactive draggable vertices */}
                {points.map((p, idx) => {
                  const { sx, sy } = toScreen(p);
                  return (
                    <g key={idx}>
                      <circle
                        cx={sx}
                        cy={sy}
                        r={dragIdx === idx ? 7.5 : 5.5}
                        data-pt-idx={idx}
                        fill={idx === 0 ? 'var(--gold)' : 'var(--panel-solid)'}
                        stroke="var(--accent)"
                        strokeWidth={2}
                        style={{ cursor: 'grab' }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setDragIdx(idx);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setPoints((prev) => prev.filter((_, i) => i !== idx));
                        }}
                      />
                    </g>
                  );
                })}
              </svg>
              <div className="sketch-readout">
                <span>
                  {mode === 'lathe' ? `Ø ${bounds.w} × H ${bounds.h} mm` : `${bounds.w} × ${bounds.h} mm`} · {points.length} Punkte
                </span>
                <span>
                  {hoverPt
                    ? mode === 'lathe'
                      ? `R ${hoverPt.x} mm · H ${hoverPt.y} mm`
                      : `X ${hoverPt.x} · Y ${hoverPt.y} mm`
                    : `Raster: ${snapMm ? `${snapMm} mm` : 'Frei'}`}
                </span>
              </div>
            </div>

            <div className="pill-row">
              {modeTemplates.map((tpl) => (
                <button key={tpl.id} type="button" className="fpill" onClick={() => applyTemplate(tpl.id)}>
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Parameters & Build */}
          <div className="sketch-side-col">
            <div className="card-soft">
              <span className="sec-lbl">Name &amp; Raster</span>
              <input type="text" className="txt-in" value={title} maxLength={28} onChange={(e) => setTitle(e.target.value)} />
              <div className="field-grid-2">
                <select className="sel-in" value={snapMm} onChange={(e) => setSnapMm(Number(e.target.value))} aria-label="Raster-Fang">
                  <option value={0}>Frei (0.1 mm)</option>
                  <option value={1}>Raster 1 mm</option>
                  <option value={2}>Raster 2 mm</option>
                  <option value={5}>Raster 5 mm</option>
                  <option value={10}>Raster 10 mm</option>
                </select>
                <button type="button" className={`btn btn--sm ${smooth ? 'btn--active' : ''}`} onClick={() => setSmooth(!smooth)}>
                  <Sparkles size={11} /> Kurve
                </button>
              </div>
              {mode === 'extrude' && (
                <button type="button" className={`btn btn--sm btn--full ${symmetryX ? 'btn--active' : ''}`} onClick={() => setSymmetryX(!symmetryX)}>
                  <FlipHorizontal2 size={12} /> X-Symmetrie spiegeln {symmetryX ? 'AN' : 'AUS'}
                </button>
              )}
            </div>

            {mode === 'extrude' ? (
              <div className="card-soft">
                <span className="sec-lbl">3D-Extrusion</span>
                <div className="field-grid-2">
                  {([
                    ['solid', 'Massiv'],
                    ['frame', 'Rahmen'],
                    ['cutter', 'Ausstecher'],
                    ['hole', 'Loch-Abzug'],
                  ] as [ExtrudeStyle, string][]).map(([id, lbl]) => (
                    <button key={id} type="button" className={`chip ${style === id ? 'is-active' : ''}`} onClick={() => setStyle(id)}>
                      {lbl}
                    </button>
                  ))}
                </div>
                <div className="slider-row">
                  <div className="slider-head"><span>Höhe (Z)</span><span className="slider-val">{heightMm} mm</span></div>
                  <input type="range" className="studio-range" min={2} max={120} step={1} value={heightMm} onChange={(e) => setHeightMm(Number(e.target.value))} />
                </div>
                {style !== 'cutter' && (
                  <div className="slider-row">
                    <div className="slider-head"><span>Kanten-Fase</span><span className="slider-val">{bevelMm.toFixed(1)} mm</span></div>
                    <input type="range" className="studio-range" min={0} max={4} step={0.2} value={bevelMm} onChange={(e) => setBevelMm(Number(e.target.value))} />
                  </div>
                )}
                {style === 'frame' && (
                  <div className="slider-row">
                    <div className="slider-head"><span>Wandstärke</span><span className="slider-val">{wallMm.toFixed(1)} mm</span></div>
                    <input type="range" className="studio-range" min={2} max={16} step={0.4} value={wallMm} onChange={(e) => setWallMm(Number(e.target.value))} />
                  </div>
                )}
              </div>
            ) : (
              <div className="card-soft">
                <span className="sec-lbl">Drehkörper (360° Lathe)</span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, cursor: 'pointer' }}>
                  <input type="checkbox" checked={latheHollow} onChange={(e) => setLatheHollow(e.target.checked)} />
                  <span>Doppelwandig hohl (Vase / Schale)</span>
                </label>
                {latheHollow && (
                  <div className="slider-row">
                    <div className="slider-head"><span>Wandstärke</span><span className="slider-val">{wallMm.toFixed(1)} mm</span></div>
                    <input type="range" className="studio-range" min={1.8} max={10} step={0.2} value={wallMm} onChange={(e) => setWallMm(Number(e.target.value))} />
                  </div>
                )}
                <div className="slider-row">
                  <div className="slider-head"><span>Rundung (Segmente)</span><span className="slider-val">{latheSegs}</span></div>
                  <input type="range" className="studio-range" min={16} max={84} step={4} value={latheSegs} onChange={(e) => setLatheSegs(Number(e.target.value))} />
                </div>
              </div>
            )}

            <button
              type="button"
              id="btn-sketch-build"
              className="btn btn--primary btn--full"
              disabled={!canBuild}
              onClick={handleBuild}
              style={{ marginTop: 'auto', height: 38 }}
            >
              <Check size={14} /> Als wasserdichtes 3D-Objekt einfügen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
