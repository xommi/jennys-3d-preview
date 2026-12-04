import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { PRESET_DEFS, SHAPE_DEFS } from '../data/catalog';
import { ALL_PRESETS } from '../data/megaCatalog';
import { useStudioStore } from '../store/useStudioStore';
import type { AuditResult, CostBreakdown } from '../types';

export type ActiveModal = 'spotlight' | 'history' | 'shortcuts' | 'inquiry' | 'queue' | 'sketch' | 'litho' | null;

interface ModalsProps {
  activeModal: ActiveModal;
  onClose: () => void;
  audit: AuditResult;
  costs: CostBreakdown;
  inquirySnap: string;
  ctxMenu: { x: number; y: number } | null;
  onCloseCtx: () => void;
  onExport3MF: () => void;
  onExportSTL: () => void;
  onExportOBJ: () => void;
  onExportPNG: (transparent: boolean) => void;
  onOpenSketch: () => void;
  onOpenLitho: () => void;
  onShareLink: () => void;
  onOpenCatalog: (cat?: 'all' | 'test') => void;
  onOpenGuide: (presetId?: string) => void;
  onOpenAdminAuth: () => void;
}

export const ModalsAndContext: React.FC<ModalsProps> = ({
  activeModal,
  onClose,
  audit,
  costs,
  inquirySnap,
  ctxMenu,
  onCloseCtx,
  onExport3MF,
  onExportSTL,
  onExportOBJ,
  onExportPNG,
  onOpenSketch,
  onOpenLitho,
  onShareLink,
  onOpenCatalog,
  onOpenGuide,
  onOpenAdminAuth,
}) => {
  const store = useStudioStore();
  const [cmdQ, setCmdQ] = useState('');
  const [cmdIdx, setCmdIdx] = useState(0);
  const cmdInRef = useRef<HTMLInputElement>(null);

  // Inquiry form state
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqNote, setInqNote] = useState('');
  const [inqTm, setInqTm] = useState(true);

  useEffect(() => {
    if (activeModal === 'spotlight') {
      setCmdQ('');
      setCmdIdx(0);
      setTimeout(() => cmdInRef.current?.focus(), 20);
    }
  }, [activeModal]);

  const commands = useMemo(() => {
    const safeShapes = store.isAdmin ? SHAPE_DEFS : SHAPE_DEFS.filter((s) => !s.isHole);
    const common = [
      { title: 'Freie Bauplatte (Eigene Wunsch-Idee starten)', cat: 'START', run: () => store.loadPreset('empty') },
      { title: 'Wunschtext-Plakette (Rohling)', cat: 'START', run: () => store.loadPreset('customer-plaque') },
      { title: 'Schlüsselanhänger (Rohling)', cat: 'START', run: () => store.loadPreset('customer-tag') },
      { title: '2D-Skizzierer & Drehkörper (Lathe) öffnen', cat: 'STUDIO', run: onOpenSketch },
      { title: 'Foto-Relief & 3D-Lithophan Studio öffnen', cat: 'FOTO', run: onOpenLitho },
      ...safeShapes.map((s) => ({ title: `Form einfügen: ${s.name}`, cat: s.isHole ? 'LOCH' : 'FORM', run: () => store.addShape(s.kind, !!s.isHole) })),
      { title: 'Theme: Atelier Hell', cat: 'LOOK', run: () => store.setTheme('daylight') },
      { title: 'Theme: Graphit Dunkel', cat: 'LOOK', run: () => store.setTheme('graphite') },
      { title: 'Theme: Maker Hybrid', cat: 'LOOK', run: () => store.setTheme('hybrid') },
      { title: '3D-Millimeter-Lineal (Messen)', cat: 'TOOL', run: () => store.setToolMode('measure') },
      { title: 'Kamera: Orthografisch / Perspektive umschalten', cat: 'ANSICHT', run: () => store.toggleOrtho() },
      { title: 'Zen-Fokusmodus ein-/ausschalten', cat: 'ANSICHT', run: () => store.toggleZen() },
      { title: 'Vorschaubild (.PNG) speichern', cat: 'BILD', run: () => onExportPNG(false) },
      { title: store.isAdmin ? 'Inhaber-Bereich verwalten / sperren' : 'Inhaber- & Admin-Login (Strg+Shift+A)', cat: 'ADMIN', run: onOpenAdminAuth },
    ];
    if (!store.isAdmin) return common;
    return [
      { title: `Alle ${ALL_PRESETS.length.toLocaleString('de-DE')} Vorlagen durchsuchen (Groß-Katalog)`, cat: 'KATALOG', run: () => onOpenCatalog('all') },
      { title: '100 Drucktests & Kalibrier-Labor mit Anleitung öffnen', cat: 'TEST', run: () => onOpenCatalog('test') },
      { title: 'Druck-, Mal- & Test-Guide zur aktuellen Vorlage', cat: 'GUIDE', run: () => onOpenGuide(store.activePresetId) },
      { title: 'Auf-Fläche-Stempeln (Motive & Zahlen 1–24)', cat: 'TOOL', run: () => store.setToolMode('stamp') },
      { title: 'Projekt-Link kopieren (URL teilen)', cat: 'TEILEN', run: onShareLink },
      ...PRESET_DEFS.map((p) => ({ title: `Vorlage laden: ${p.title}`, cat: 'VORLAGE', run: () => store.loadPreset(p.id) })),
      { title: 'Kunden-Modus (Maker Hybrid)', cat: 'MODUS', run: () => store.setAppMode('customer') },
      { title: 'Jenny PRO Workstation (Graphit PRO)', cat: 'MODUS', run: () => store.setAppMode('pro') },
      { title: 'Boolean Ausschneiden (manifold-3d WASM)', cat: 'CAD', run: () => void store.runBoolean('subtract') },
      { title: 'Boolean Vereinen (manifold-3d WASM)', cat: 'CAD', run: () => void store.runBoolean('union') },
      { title: 'Gefäß / Box wasserdicht aushöhlen (WASM)', cat: 'CAD', run: () => void store.runHollow() },
      { title: 'Horizontal teilen — Plane Cut Z (WASM)', cat: 'CAD', run: () => void store.runPlaneCut('z') },
      { title: 'Auf AMS-Farb-Platten trennen', cat: 'PLATTEN', run: () => store.splitActivePlateByColor() },
      { title: 'Neue Bauplatte hinzufügen', cat: 'PLATTEN', run: () => store.addPlate() },
      { title: 'Auto-Layout auf aktiver Platte', cat: 'PLATTEN', run: () => store.arrangeActivePlate() },
      { title: '3D-Pinsel (Sculpting)', cat: 'TOOL', run: () => store.setToolMode('sculpt') },
      { title: 'Shader: Ton (ZBrush Clay)', cat: 'SHADER', run: () => store.setShadeMode('clay') },
      { title: 'Shader: Röntgen (X-Ray)', cat: 'SHADER', run: () => store.setShadeMode('xray') },
      { title: 'Shader: Zebra-Reflexionscheck', cat: 'SHADER', run: () => store.setShadeMode('zebra') },
      { title: 'Shader: Überhang-Analyse (>45°)', cat: 'SHADER', run: () => store.setShadeMode('overhang') },
      { title: 'Shader: PBR Studio Real', cat: 'SHADER', run: () => store.setShadeMode('pbr') },
      { title: 'Mehrfarb-.3MF exportieren', cat: 'EXPORT', run: onExport3MF },
      { title: 'Binär-.STL exportieren', cat: 'EXPORT', run: onExportSTL },
      { title: 'Wavefront .OBJ exportieren', cat: 'EXPORT', run: onExportOBJ },
      { title: 'Freigestelltes transparentes .PNG speichern', cat: 'EXPORT', run: () => onExportPNG(true) },
      ...common,
    ];
  }, [store, onExport3MF, onExportSTL, onExportOBJ, onExportPNG, onOpenSketch, onOpenLitho, onShareLink, onOpenCatalog, onOpenGuide, onOpenAdminAuth]);

  const cmdMatches = useMemo(() => {
    const terms = cmdQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return commands.slice(0, 14);
    const baseHits = commands.filter((c) => terms.every((t) => `${c.title} ${c.cat}`.toLowerCase().includes(t))).slice(0, 10);
    if (!store.isAdmin) return baseHits;
    const extraNeeded = Math.max(0, 18 - baseHits.length);
    if (!extraNeeded) return baseHits;
    const megaHits: { title: string; cat: string; run: () => void }[] = [];
    for (const p of ALL_PRESETS) {
      if (p.isFlagship) continue;
      const hay = `${p.code || ''} ${p.title} ${p.subtitle} ${p.tags}`.toLowerCase();
      if (terms.every((t) => hay.includes(t))) {
        megaHits.push({
          title: `${p.code}: ${p.title}`,
          cat: p.category === 'test' ? 'TEST' : p.category === 'paint' ? 'MALEN' : 'DESIGN',
          run: () => store.loadPreset(p.id),
        });
        if (megaHits.length >= extraNeeded) break;
      }
    }
    return [...baseHits, ...megaHits];
  }, [commands, cmdQ, store]);

  const shortcuts: [string, string][] = [
    ['Schnellsuche (Spotlight)', 'Strg + K'],
    ['Projekt speichern (.j3d.json)', 'Strg + S'],
    ['Rückgängig / Wiederholen', 'Strg + Z / Y'],
    ['Duplizieren', 'Strg + D'],
    ['Gruppieren / Auflösen', 'Strg + G'],
    ['Alle auswählen', 'Strg + A'],
    ['Zen-Fokusmodus', 'Tab'],
    ['Ortho / Perspektive', 'O'],
    ['Bewegen / Drehen / Größe', '1 / 2 / 3'],
    ['Sculpt / Messen / Kamera', '4 / 5 / 6'],
    ['Auf-Fläche-Stempeln', '7'],
    ['Flach auf Boden (Z=0)', 'B'],
    ['Auf Bett zentrieren', 'C'],
    ['Spiegeln (X-Achse)', 'X'],
    ['Als Loch / Vollkörper', 'H'],
    ['Sperren / Entsperren', 'L'],
    ['Löschen', 'Entf'],
  ];

  return (
    <>
      {/* Spatial Right-Click Context Menu */}
      {ctxMenu && (
        <div
          id="ctx-menu"
          className="ctx-menu"
          style={{
            left: Math.min(window.innerWidth - 236, Math.max(10, ctxMenu.x)),
            top: Math.min(window.innerHeight - 420, Math.max(10, ctxMenu.y)),
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.duplicateSelected(); }}><span>Duplizieren</span><kbd>Strg+D</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.mirrorSelected(0); }}><span>Spiegeln (X)</span><kbd>X</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.alignSelected('bedZ'); }}><span>Auf Boden (Z=0)</span><kbd>B</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.alignSelected('centerXY'); }}><span>Zentrieren</span><kbd>C</kbd></button>
          <div className="drop-sep" />
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.toggleHoleSelected(); }}><span>Als Loch / Vollkörper</span><kbd>H</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); void store.runBoolean('subtract'); }}><span>Boolean Schnitt (WASM)</span><kbd>CSG</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); void store.runBoolean('union'); }}><span>Boolean Vereinen</span><kbd>CSG</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); void store.runHollow(); }}><span>Aushöhlen (Shell)</span><kbd>WASM</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); void store.runPlaneCut('z'); }}><span>Horizontal teilen (Z)</span><kbd>Cut</kbd></button>
          <div className="drop-sep" />
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.bakeSelected(); }}><span>Einbacken (Bake)</span><kbd>Bake</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.repairSelectedNormals(); }}><span>Netz reparieren</span><kbd>Fix</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.toggleGroupSelected(); }}><span>Gruppieren</span><kbd>Strg+G</kbd></button>
          <button type="button" className="drop-item" onClick={() => { onCloseCtx(); store.toggleLockSelected(); }}><span>Sperren</span><kbd>L</kbd></button>
          <div className="drop-sep" />
          <button type="button" className="drop-item" style={{ color: 'var(--danger)' }} onClick={() => { onCloseCtx(); store.deleteSelected(); }}><span>Löschen</span><kbd>Entf</kbd></button>
        </div>
      )}

      {/* Command Spotlight (Strg+K) */}
      {activeModal === 'spotlight' && (
        <div className="modal-backdrop" id="modal-cmd" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <div className="modal-card" style={{ maxWidth: 520 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
              <Search size={15} style={{ color: 'var(--muted)' }} />
              <input
                ref={cmdInRef}
                id="cmd-input"
                type="text"
                placeholder="Vorlage, Form, CAD-Befehl, Shader oder Export suchen…"
                style={{ flex: 1, border: 0, background: 'transparent', color: 'var(--fg)', fontSize: 13.5, outline: 'none' }}
                value={cmdQ}
                onChange={(e) => { setCmdQ(e.target.value); setCmdIdx(0); }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setCmdIdx((i) => (i + 1) % Math.max(1, cmdMatches.length)); }
                  else if (e.key === 'ArrowUp') { e.preventDefault(); setCmdIdx((i) => (i - 1 + Math.max(1, cmdMatches.length)) % Math.max(1, cmdMatches.length)); }
                  else if (e.key === 'Enter' && cmdMatches[cmdIdx]) { e.preventDefault(); onClose(); cmdMatches[cmdIdx].run(); }
                }}
              />
              <button type="button" className="btn btn--sm btn--icon btn--ghost" onClick={onClose}><X size={14} /></button>
            </div>
            <div className="modal-body" style={{ padding: 8, gap: 3 }}>
              {cmdMatches.map((c, idx) => (
                <button
                  key={`${c.cat}-${c.title}`}
                  type="button"
                  className={`hist-row ${idx === cmdIdx ? 'is-current' : ''}`}
                  onClick={() => { onClose(); c.run(); }}
                >
                  <span className="hist-lbl">{c.title}</span>
                  <span className="tree-tag">{c.cat}</span>
                </button>
              ))}
              {!cmdMatches.length && <div style={{ padding: 20, textAlign: 'center', color: 'var(--muted)' }}>Kein passender Befehl gefunden</div>}
            </div>
          </div>
        </div>
      )}

      {/* History Timeline Modal */}
      {activeModal === 'history' && (
        <div className="modal-backdrop" id="modal-history" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <div className="modal-card">
            <div className="modal-head">
              <h3>Änderungs-Verlauf (Zeitleiste)</h3>
              <button type="button" className="btn btn--sm btn--icon btn--ghost" onClick={onClose}><X size={14} /></button>
            </div>
            <div className="modal-body" id="history-list">
              <small style={{ color: 'var(--muted)' }}>Klicke einen beliebigen Zeitpunkt an, um sofort dorthin zurückzuspringen.</small>
              {[...store.history].map((h, i) => ({ h, i })).reverse().map(({ h, i }) => (
                <button
                  key={h.id}
                  type="button"
                  className={`hist-row ${i === store.histIdx ? 'is-current' : ''}`}
                  onClick={() => {
                    store.restoreHistory(i);
                    onClose();
                    store.notify(`Verlauf #${i + 1} wiederhergestellt`);
                  }}
                >
                  <span className="hist-idx">#{i + 1}</span>
                  <span className="hist-lbl">{h.label}</span>
                  <span className="hist-time">{i === store.histIdx ? `Aktiv · ${h.time}` : h.time}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal (?) */}
      {activeModal === 'shortcuts' && (
        <div className="modal-backdrop" id="modal-shortcuts" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <div className="modal-card" style={{ maxWidth: 540 }}>
            <div className="modal-head">
              <h3>Tastenkürzel &amp; Steuerung</h3>
              <button type="button" className="btn btn--sm btn--icon btn--ghost" onClick={onClose}><X size={14} /></button>
            </div>
            <div className="modal-body">
              <div className="kbd-grid">
                {shortcuts.map(([lbl, k]) => (
                  <div key={lbl} className="kbd-row">
                    <span>{lbl}</span>
                    <kbd>{k}</kbd>
                  </div>
                ))}
              </div>
              <small style={{ color: 'var(--muted)', marginTop: 4 }}>
                Maus: Linksklick = Auswählen (Shift = Mehrfach) · Ziehen = Kamera drehen · Mausrad = Zoom · Rechtsklick = Kontext-Menü.
              </small>
            </div>
          </div>
        </div>
      )}

      {/* Inquiry Modal */}
      {activeModal === 'inquiry' && (
        <div className="modal-backdrop" id="modal-inquiry" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <div className="modal-card">
            <div className="modal-head">
              <h3>Druckauftrag an Jenny senden</h3>
              <button type="button" className="btn btn--sm btn--icon btn--ghost" onClick={onClose}><X size={14} /></button>
            </div>
            <form
              className="modal-body"
              onSubmit={(e) => {
                e.preventDefault();
                store.addQueueJob({
                  title: store.projectTitle || 'Atelier-Entwurf',
                  customer: inqName.trim() || 'Shop-Kunde',
                  email: inqEmail.trim(),
                  note: inqNote.trim(),
                  dims: `${Math.round(audit.dims.w)}×${Math.round(audit.dims.d)}×${Math.round(audit.dims.h)} mm`,
                  platesCount: store.plates.length,
                  material: store.slicer.materialType,
                  priceEur: costs.totalEur,
                  tmApproved: false,
                  status: 'Neu',
                  thumb: inquirySnap,
                });
                setInqName(''); setInqEmail(''); setInqNote('');
                onClose();
                store.notify('Entwurf in Jennys Auftrags-Warteschlange gespeichert');
              }}
            >
              {inquirySnap && (
                <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--thumb-bg)', height: 165, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={inquirySnap} alt="3D-Vorschau" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.4, fontFamily: 'var(--font-mono)' }}>
                <span>{Math.round(audit.dims.w)}×{Math.round(audit.dims.d)}×{Math.round(audit.dims.h)} mm · {store.plates.length} Platte(n) · {store.slicer.materialType}</span>
                <strong style={{ color: 'var(--accent)', fontSize: 14 }}>ab {costs.totalEur} €</strong>
              </div>
              <div className="field-grid-2">
                <input required className="txt-in" placeholder="Dein Name *" value={inqName} onChange={(e) => setInqName(e.target.value)} />
                <input required type="email" className="txt-in" placeholder="E-Mail-Adresse *" value={inqEmail} onChange={(e) => setInqEmail(e.target.value)} />
              </div>
              <textarea className="txt-in" style={{ height: 64, padding: 8, resize: 'vertical' }} placeholder="Wunschfarben, Liefertermin oder Sonderwünsche…" value={inqNote} onChange={(e) => setInqNote(e.target.value)} />
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 10.6, color: 'var(--muted)', cursor: 'pointer' }}>
                <input required type="checkbox" checked={inqTm} onChange={(e) => setInqTm(e.target.checked)} style={{ marginTop: 2 }} />
                <span>Ich bestätige, dass mein Entwurf keine geschützten fremden Markenlogos oder Urheberrechte verletzt.</span>
              </label>
              <button type="submit" className="btn btn--primary btn--full">Unverbindlich anfragen</button>
            </form>
          </div>
        </div>
      )}

      {/* Jenny Production Queue Modal */}
      {activeModal === 'queue' && store.isAdmin && (
        <div className="modal-backdrop" id="modal-queue" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <div className="modal-card" style={{ maxWidth: 560 }}>
            <div className="modal-head">
              <h3>Atelier Druck-Warteschlange ({store.queue.length})</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn--sm btn--gold"
                  onClick={() => {
                    store.addQueueJob({
                      title: store.projectTitle || 'Atelier-Design',
                      customer: 'Jenny Atelier',
                      dims: `${Math.round(audit.dims.w)}×${Math.round(audit.dims.d)}×${Math.round(audit.dims.h)} mm`,
                      platesCount: store.plates.length,
                      material: store.slicer.materialType,
                      priceEur: costs.totalEur,
                      tmApproved: true,
                      status: 'Bereit für Druck',
                    });
                    store.notify('Aktueller Entwurf eingereiht');
                  }}
                >
                  + Aktuelles Projekt
                </button>
                <button type="button" className="btn btn--sm btn--icon btn--ghost" onClick={onClose}><X size={14} /></button>
              </div>
            </div>
            <div className="modal-body">
              {store.queue.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>Warteschlange ist leer</div>
              ) : (
                store.queue.map((j) => (
                  <div key={j.id} className="card-soft">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 12.2 }}>{j.title}</strong>
                      <span className="tree-tag" style={{ background: j.tmApproved ? 'var(--ok-soft)' : 'var(--warn-soft)', color: j.tmApproved ? 'var(--ok)' : 'var(--warn)', padding: '2px 7px' }}>
                        {j.tmApproved ? 'Markenrecht OK' : 'Prüfung offen'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.6, color: 'var(--muted)' }}>
                      <span>{j.customer} · {j.dims} · {j.material} · {j.platesCount} Pl.</span>
                      <strong style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{j.priceEur} € · {j.status}</strong>
                    </div>
                    <div className="field-grid-3">
                      <button type="button" className="btn btn--sm" onClick={() => store.toggleQueueTm(j.id)}>{j.tmApproved ? 'Widerrufen' : '5s Recht OK'}</button>
                      <button type="button" className="btn btn--sm btn--gold" onClick={() => store.advanceQueueStatus(j.id)}>Status +</button>
                      <button type="button" className="btn btn--sm btn--danger" onClick={() => store.removeQueueJob(j.id)}>Löschen</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
