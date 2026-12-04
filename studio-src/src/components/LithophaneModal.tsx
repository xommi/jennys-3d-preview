import React, { useEffect, useRef, useState } from 'react';
import { Check, Image as ImageIcon, Sun, Upload, X } from 'lucide-react';
import {
  LITHO_SAMPLES,
  buildWatertightLithophane,
  extractLumaGrid,
  renderSampleLithoCanvas,
  type LithoSampleId,
  type LithoShape,
} from '../engine/lithophane';
import { findBlockedBrand } from '../engine/trademark';
import { useStudioStore } from '../store/useStudioStore';

interface LithophaneModalProps {
  open: boolean;
  onClose: () => void;
}

export const LithophaneModal: React.FC<LithophaneModalProps> = ({ open, onClose }) => {
  const addGeneratedMesh = useStudioStore((s) => s.addGeneratedMesh);
  const notify = useStudioStore((s) => s.notify);

  const [sourceLabel, setSourceLabel] = useState('Winter-Alpen');
  const [sampleId, setSampleId] = useState<LithoSampleId | null>('mountains');
  const [previewUrl, setPreviewUrl] = useState('');
  const [aspect, setAspect] = useState(4 / 3);
  const [shape, setShape] = useState<LithoShape>('curved');
  const [widthMm, setWidthMm] = useState(118);
  const [curveDeg, setCurveDeg] = useState(72);
  const [minThick, setMinThick] = useState(0.8);
  const [maxThick, setMaxThick] = useState(3.2);
  const [res, setRes] = useState(64);
  const [blur, setBlur] = useState(1);
  const [frameMm, setFrameMm] = useState(4.5);
  const [invert, setInvert] = useState(true);
  const [eyelet, setEyelet] = useState(false);
  const [backlight, setBacklight] = useState(true);

  const sourceRef = useRef<HTMLImageElement | HTMLCanvasElement | null>(null);
  const fileInRef = useRef<HTMLInputElement>(null);

  const loadSample = (id: LithoSampleId) => {
    const meta = LITHO_SAMPLES.find((s) => s.id === id);
    const canvas = renderSampleLithoCanvas(id, 256, 192);
    sourceRef.current = canvas;
    setSampleId(id);
    setSourceLabel(meta?.label || 'Motiv');
    const sampled = extractLumaGrid(canvas, 64, 48, 1);
    setPreviewUrl(sampled.previewUrl);
    setAspect(sampled.aspect);
  };

  useEffect(() => {
    if (open && !sourceRef.current) {
      loadSample('mountains');
    }
  }, [open]);

  if (!open) return null;

  const heightMm = shape === 'coin' ? widthMm : Math.max(28, Math.round(widthMm / Math.max(0.45, aspect)));
  const gridW = res;
  const gridH = Math.max(24, Math.round(res / Math.max(0.45, aspect)));

  const handleFile = (file: File) => {
    const blocked = findBlockedBrand(file.name);
    if (blocked) {
      notify(`Markenschutz: Dateiname enthält „${blocked}“`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        sourceRef.current = img;
        setSampleId(null);
        setSourceLabel(file.name.replace(/\.(png|jpe?g|webp|gif|bmp)$/i, '').slice(0, 24));
        const sampled = extractLumaGrid(img, 64, Math.max(24, Math.round(64 / Math.max(0.45, img.width / Math.max(1, img.height)))), 1);
        setPreviewUrl(sampled.previewUrl);
        setAspect(sampled.aspect);
      };
      img.onerror = () => notify('Bilddatei konnte nicht geladen werden');
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleBuild = () => {
    const src = sourceRef.current || renderSampleLithoCanvas('mountains', 256, 192);
    const { luma } = extractLumaGrid(src, gridW, gridH, blur);
    const geo = buildWatertightLithophane({
      gridW,
      gridH,
      luma,
      widthMm,
      heightMm,
      minThickMm: minThick,
      maxThickMm: maxThick,
      shape,
      curveDeg,
      invert,
      frameMm,
      eyelet,
    });
    const positions = Array.from(geo.getAttribute('position').array as Float32Array);
    const normals = Array.from(geo.getAttribute('normal').array as Float32Array);
    const colAttr = geo.getAttribute('color');
    const colors = colAttr ? Array.from(colAttr.array as Float32Array) : undefined;
    geo.dispose();

    const kindTxt = invert ? 'Lithophan' : 'Foto-Relief';
    addGeneratedMesh({
      name: `${kindTxt}: ${sourceLabel}`,
      mesh: { positions, normals, colors },
      filamentId: 'pearl',
      emissiveHex: backlight && invert ? '#ffe3b3' : null,
      emissiveIntensity: backlight && invert ? 0.08 : 0,
      opType: 'litho',
      opLabel: `${kindTxt} ${gridW}×${gridH}`,
      opDetail: `${minThick.toFixed(1)}–${maxThick.toFixed(1)} mm`,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-card--wide" id="modal-litho" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3>Foto-Relief &amp; 3D-Lithophan Studio</h3>
            <small style={{ fontSize: 10.6, color: 'var(--muted)' }}>
              100 % lokal im Browser — echtes wasserdichtes 3D-Höhenfeld aus deinem Foto
            </small>
          </div>
          <button type="button" className="btn btn--sm btn--icon btn--ghost" aria-label="Schließen" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="modal-body sketch-layout">
          {/* Left: Photo Dropzone & Sample Picker */}
          <div className="sketch-board-col">
            <input
              ref={fileInRef}
              id="input-litho-photo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
            />

            <div
              className={`litho-preview-box ${backlight && invert ? 'is-backlit' : ''}`}
              onClick={() => fileInRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFile(f);
              }}
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={sourceLabel}
                  className={shape === 'coin' ? 'is-coin' : ''}
                  style={{ filter: invert ? 'contrast(1.12) sepia(0.28)' : 'contrast(1.15)' }}
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
                  <ImageIcon size={28} />
                  <span>Foto hier ablegen oder klicken</span>
                </div>
              )}
              <span className="litho-preview-tag">
                {sourceLabel} · {widthMm}×{heightMm} mm · {minThick.toFixed(1)}–{maxThick.toFixed(1)} mm
              </span>
            </div>

            <button type="button" className="btn btn--full" onClick={() => fileInRef.current?.click()}>
              <Upload size={13} /> Eigenes Foto hochladen (.JPG / .PNG / .WEBP)
            </button>

            <div>
              <span className="sec-lbl" style={{ marginBottom: 6 }}>4 Atelier-Mustermotive (sofort testen)</span>
              <div className="field-grid-2">
                {LITHO_SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-litho-sample={s.id}
                    className={`style-card ${sampleId === s.id ? 'is-active' : ''}`}
                    onClick={() => loadSample(s.id)}
                  >
                    <strong>{s.label}</strong>
                    <span>{s.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <small style={{ fontSize: 9.8, color: 'var(--muted)', lineHeight: 1.35 }}>
              Tipp: Für echten Durchlicht-Effekt mit weißem Pearl-PLA (0,12 mm Schichthöhe, 100 % Infill) drucken und warmes LED-Teelicht dahinterstellen.
            </small>
          </div>

          {/* Right: 3D Heightmap Settings */}
          <div className="sketch-side-col">
            <div className="card-soft">
              <span className="sec-lbl">3D-Form</span>
              <div className="chip-bar">
                {([
                  ['curved', 'Bogen'],
                  ['flat', 'Flach'],
                  ['coin', 'Münze'],
                ] as [LithoShape, string][]).map(([id, lbl]) => (
                  <button key={id} type="button" className={`chip ${shape === id ? 'is-active' : ''}`} onClick={() => setShape(id)}>
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="slider-row">
                <div className="slider-head"><span>{shape === 'coin' ? 'Durchmesser' : 'Breite'}</span><span className="slider-val">{widthMm} mm</span></div>
                <input type="range" className="studio-range" min={38} max={200} step={2} value={widthMm} onChange={(e) => setWidthMm(Number(e.target.value))} />
              </div>

              {shape === 'curved' && (
                <div className="slider-row">
                  <div className="slider-head"><span>Bogen-Winkel</span><span className="slider-val">{curveDeg}°</span></div>
                  <input type="range" className="studio-range" min={20} max={165} step={5} value={curveDeg} onChange={(e) => setCurveDeg(Number(e.target.value))} />
                </div>
              )}

              <div className="slider-row">
                <div className="slider-head"><span>Min-Dicke (hell)</span><span className="slider-val">{minThick.toFixed(1)} mm</span></div>
                <input type="range" className="studio-range" min={0.6} max={2.4} step={0.1} value={minThick} onChange={(e) => setMinThick(Number(e.target.value))} />
              </div>

              <div className="slider-row">
                <div className="slider-head"><span>Max-Dicke (dunkel)</span><span className="slider-val">{maxThick.toFixed(1)} mm</span></div>
                <input type="range" className="studio-range" min={1.8} max={6.0} step={0.2} value={maxThick} onChange={(e) => setMaxThick(Number(e.target.value))} />
              </div>

              <div className="slider-row">
                <div className="slider-head"><span>Bilderrahmen-Rand</span><span className="slider-val">{frameMm === 0 ? 'Ohne' : `${frameMm.toFixed(1)} mm`}</span></div>
                <input type="range" className="studio-range" min={0} max={10} step={0.5} value={frameMm} onChange={(e) => setFrameMm(Number(e.target.value))} />
              </div>
            </div>

            <div className="card-soft">
              <span className="sec-lbl">Qualität &amp; Modus</span>
              <div className="chip-bar">
                {[48, 64, 84].map((r) => (
                  <button key={r} type="button" className={`chip ${res === r ? 'is-active' : ''}`} onClick={() => setRes(r)}>
                    {r === 48 ? 'Schnell' : r === 64 ? 'Standard' : 'Fein HD'}
                  </button>
                ))}
              </div>
              <div className="slider-row">
                <div className="slider-head"><span>Glättung (Rauschen)</span><span className="slider-val">{blur}×</span></div>
                <input type="range" className="studio-range" min={0} max={3} step={1} value={blur} onChange={(e) => setBlur(Number(e.target.value))} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 10.8, cursor: 'pointer' }}>
                <input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} />
                <span>Negativ-Lithophan (dunkel = dick)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 10.8, cursor: 'pointer' }}>
                <input type="checkbox" checked={backlight} onChange={(e) => setBacklight(e.target.checked)} />
                <Sun size={11} /> <span>Warmes LED-Durchlicht (Vorschau)</span>
              </label>
              {shape !== 'curved' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 10.8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={eyelet} onChange={(e) => setEyelet(e.target.checked)} />
                  <span>Aufhänge-Öse oben anfügen</span>
                </label>
              )}
            </div>

            <button
              type="button"
              id="btn-litho-build"
              className="btn btn--primary btn--full"
              style={{ marginTop: 'auto', height: 38 }}
              onClick={handleBuild}
            >
              <Check size={14} /> 3D-{invert ? 'Lithophan' : 'Relief'} erzeugen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
