import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Clock,
  Download,
  FilePlus2,
  FlaskConical,
  FolderOpen,
  History,
  Image as ImageIcon,
  Keyboard,
  Layers,
  Link2,
  ListChecks,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  PanelRight,
  PenTool,
  Redo2,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  SunMedium,
  Undo2,
  Upload,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import type { CostBreakdown, ThemeMode, WorkspaceId } from '../types';

interface TopbarProps {
  costs: CostBreakdown;
  onExportSTL: () => void;
  onExport3MF: () => void;
  onExportOBJ: () => void;
  onExportPNG: (transparent: boolean) => void;
  onSaveProject: () => void;
  onShareLink: () => void;
  onImportFile: (file: File) => void;
  onOpenInquiry: () => void;
  onOpenQueue: () => void;
  onOpenHistory: () => void;
  onOpenShortcuts: () => void;
  onOpenSpotlight: () => void;
  onOpenSketch: () => void;
  onOpenLitho: () => void;
  onOpenCatalog: (cat?: 'all' | 'test') => void;
  onOpenGuide: (presetId?: string) => void;
  onOpenAdminAuth: () => void;
}

const WS_ITEMS: { id: WorkspaceId; label: string }[] = [
  { id: 'design', label: 'Design' },
  { id: 'shapes', label: 'Formen' },
  { id: 'text', label: 'Text & SVG' },
  { id: 'sculpt', label: 'Sculpt' },
  { id: 'cad', label: 'CAD' },
  { id: 'print', label: 'Druck' },
];

export const Topbar: React.FC<TopbarProps> = ({
  costs,
  onExportSTL,
  onExport3MF,
  onExportOBJ,
  onExportPNG,
  onSaveProject,
  onShareLink,
  onImportFile,
  onOpenInquiry,
  onOpenQueue,
  onOpenHistory,
  onOpenShortcuts,
  onOpenSpotlight,
  onOpenSketch,
  onOpenLitho,
  onOpenCatalog,
  onOpenGuide,
  onOpenAdminAuth,
}) => {
  const {
    isAdmin,
    appMode,
    theme,
    workspace,
    projectTitle,
    rightOpen,
    zenMode,
    histIdx,
    history,
    queue,
    setAppMode,
    setTheme,
    setWorkspace,
    setProjectTitle,
    setRightOpen,
    setInspectorTab,
    toggleZen,
    undo,
    redo,
    clearActivePlate,
    restoreAutoSave,
    splitActivePlateByColor,
  } = useStudioStore();

  const [openMenu, setOpenMenu] = useState<'file' | 'export' | null>(null);
  const fileInRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const cycleThemeMeta: { id: ThemeMode; title: string; icon: React.ReactNode }[] = [
    { id: 'hybrid', title: 'Maker Hybrid (Entwurf 3)', icon: <SunMedium size={13} /> },
    { id: 'daylight', title: 'Atelier Hell (Entwurf 1)', icon: <Sun size={13} /> },
    { id: 'graphite', title: 'Graphit PRO (Entwurf 2)', icon: <Moon size={13} /> },
  ];

  return (
    <header className="topbar" ref={menuRef}>
      <input
        ref={fileInRef}
        id="input-import-any"
        type="file"
        accept=".json,.j3d.json,.stl,.obj,.svg"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImportFile(f);
          e.target.value = '';
        }}
      />

      {/* Left: Shop link, Brand, File menu, Kunde | Jenny PRO Switch */}
      <div className="topbar-group">
        <a href="../index.html" className="back-shop" title="Zurück zum Shop">
          <ChevronLeft size={13} />
          <span>Shop</span>
        </a>

        <a href="./" className="brand-link" aria-label="J3D Studio PRO">
          <span className="brand-word">J3D</span>
          <span className="brand-pro">PRO</span>
        </a>

        <div className="drop-wrap">
          <button
            type="button"
            id="btn-menu-file"
            className={`btn btn--ghost ${openMenu === 'file' ? 'btn--active' : ''}`}
            aria-expanded={openMenu === 'file'}
            onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
          >
            <span>Datei</span>
            <ChevronDown size={12} />
          </button>
          {openMenu === 'file' && (
            <div className="drop-menu" id="menu-file" role="menu">
              <button type="button" className="drop-item" id="fm-new" onClick={() => { setOpenMenu(null); clearActivePlate(); setProjectTitle(isAdmin ? 'Neuer Entwurf' : 'Mein Wunsch-Design'); }}>
                <span className="drop-item-l"><FilePlus2 size={13} /> Neues leeres Projekt</span>
                <kbd>Neu</kbd>
              </button>
              {isAdmin && (
                <>
                  <button type="button" className="drop-item" id="fm-save" onClick={() => { setOpenMenu(null); onSaveProject(); }}>
                    <span className="drop-item-l"><Save size={13} /> Projekt speichern (.j3d.json)</span>
                    <kbd>Strg+S</kbd>
                  </button>
                  <button type="button" className="drop-item" id="fm-share" onClick={() => { setOpenMenu(null); onShareLink(); }}>
                    <span className="drop-item-l"><Link2 size={13} /> Projekt-Link kopieren (URL)</span>
                    <kbd>Teilen</kbd>
                  </button>
                  <button type="button" className="drop-item" id="fm-import" onClick={() => { setOpenMenu(null); fileInRef.current?.click(); }}>
                    <span className="drop-item-l"><Upload size={13} /> Import (.STL / .OBJ / .SVG / .JSON)</span>
                    <kbd>Imp</kbd>
                  </button>
                  <button type="button" className="drop-item" id="fm-autosave" onClick={() => { setOpenMenu(null); restoreAutoSave(); }}>
                    <span className="drop-item-l"><FolderOpen size={13} /> Letzten Auto-Save laden</span>
                    <kbd>Lokal</kbd>
                  </button>
                  <div className="drop-sep" />
                  <button type="button" className="drop-item" id="fm-catalog" onClick={() => { setOpenMenu(null); onOpenCatalog('all'); }}>
                    <span className="drop-item-l"><BookOpen size={13} /> Alle 2.028 Vorlagen (Katalog)</span>
                    <kbd>2028</kbd>
                  </button>
                  <button type="button" className="drop-item" id="fm-tests" onClick={() => { setOpenMenu(null); onOpenCatalog('test'); }}>
                    <span className="drop-item-l"><FlaskConical size={13} /> 100 Drucktests &amp; Anleitung</span>
                    <kbd>Test</kbd>
                  </button>
                  <button type="button" className="drop-item" id="fm-guide" onClick={() => { setOpenMenu(null); onOpenGuide(); }}>
                    <span className="drop-item-l"><BookOpen size={13} /> Druck- &amp; Mal-Guide (Vorlage)</span>
                    <kbd>Tipps</kbd>
                  </button>
                </>
              )}
              <div className="drop-sep" />
              <button type="button" className="drop-item" id="fm-sketch" onClick={() => { setOpenMenu(null); onOpenSketch(); }}>
                <span className="drop-item-l"><PenTool size={13} /> 2D-Skizzierer &amp; Drehkörper</span>
                <kbd>2D</kbd>
              </button>
              <button type="button" className="drop-item" id="fm-litho" onClick={() => { setOpenMenu(null); onOpenLitho(); }}>
                <span className="drop-item-l"><ImageIcon size={13} /> Foto-Relief / Lithophan Studio</span>
                <kbd>Foto</kbd>
              </button>
              <div className="drop-sep" />
              {isAdmin && (
                <button type="button" className="drop-item" id="fm-history" onClick={() => { setOpenMenu(null); onOpenHistory(); }}>
                  <span className="drop-item-l"><History size={13} /> Änderungs-Verlauf</span>
                  <kbd>Hist</kbd>
                </button>
              )}
              <button type="button" className="drop-item" id="fm-photo" onClick={() => { setOpenMenu(null); onExportPNG(false); }}>
                <span className="drop-item-l"><ImageIcon size={13} /> Vorschaubild (.PNG)</span>
                <kbd>PNG</kbd>
              </button>
              <button type="button" className="drop-item" id="fm-zen" onClick={() => { setOpenMenu(null); toggleZen(); }}>
                <span className="drop-item-l"><Maximize2 size={13} /> Zen-Fokusmodus</span>
                <kbd>Tab</kbd>
              </button>
              <button type="button" className="drop-item" id="fm-shortcuts" onClick={() => { setOpenMenu(null); onOpenShortcuts(); }}>
                <span className="drop-item-l"><Keyboard size={13} /> Alle Tastenkürzel</span>
                <kbd>?</kbd>
              </button>
              <div className="drop-sep" />
              <button type="button" className="drop-item" id="fm-admin" onClick={() => { setOpenMenu(null); onOpenAdminAuth(); }}>
                <span className="drop-item-l">
                  {isAdmin ? <ShieldCheck size={13} /> : <Lock size={13} />}
                  {isAdmin ? 'Inhaber-Bereich / Sperren' : 'Inhaber- & Admin-Login'}
                </span>
                <kbd>Admin</kbd>
              </button>
            </div>
          )}
        </div>

        <span className="tb-sep" />

        {/* Mode Switch (Admin only) or discreet Inhaber-Login button */}
        {isAdmin ? (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <div className="mode-switch" role="group" aria-label="Studio-Modus wählen">
              <button
                type="button"
                id="btn-mode-customer"
                className={`mode-btn ${appMode === 'customer' ? 'is-active' : ''}`}
                onClick={() => setAppMode('customer')}
              >
                Kunde
              </button>
              <button
                type="button"
                id="btn-mode-pro"
                className={`mode-btn ${appMode === 'pro' ? 'is-active' : ''}`}
                onClick={() => setAppMode('pro')}
              >
                <span>Jenny</span>
                <span className="mode-badge">PRO</span>
              </button>
            </div>
            <button
              type="button"
              id="btn-admin-auth"
              className="btn btn--sm btn--icon btn--gold"
              title="Inhaber-Modus aktiv — klicken zum Sperren oder Passcode ändern"
              aria-label="Inhaber-Bereich verwalten"
              onClick={onOpenAdminAuth}
            >
              <ShieldCheck size={13} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            id="btn-admin-auth"
            className="btn btn--sm btn--ghost"
            title="Inhaber- & Admin-Zugang (fertige Vorlagen & Profi-CAD)"
            onClick={onOpenAdminAuth}
            style={{ gap: 5, fontSize: 11, color: 'var(--muted)' }}
          >
            <Lock size={12} />
            <span>Inhaber</span>
          </button>
        )}
      </div>

      {/* Center: Project Name in Customer Mode / Full Workspace Switcher in Pro Mode */}
      <div className="topbar-center">
        {appMode === 'customer' ? (
          <input
            type="text"
            id="proj-title"
            className="proj-input"
            style={{ width: 264, textAlign: 'center', textOverflow: 'ellipsis' }}
            value={projectTitle}
            maxLength={40}
            aria-label="Projektname"
            onChange={(e) => setProjectTitle(e.target.value)}
          />
        ) : (
          <>
            <input
              type="text"
              id="proj-title"
              className="proj-input"
              value={projectTitle}
              maxLength={40}
              aria-label="Projektname"
              onChange={(e) => setProjectTitle(e.target.value)}
            />
            <nav className="ws-bar" aria-label="Arbeitsbereiche">
              {WS_ITEMS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  data-workspace={w.id}
                  className={`ws-btn ${workspace === w.id ? 'is-active' : ''}`}
                  onClick={() => setWorkspace(w.id)}
                >
                  {w.label}
                </button>
              ))}
            </nav>
          </>
        )}
        <button
          type="button"
          id="btn-open-cmd"
          className="btn btn--icon btn--ghost"
          title="Schnellsuche (Strg+K)"
          aria-label="Schnellsuche"
          onClick={onOpenSpotlight}
        >
          <Search size={14} />
        </button>
      </div>

      {/* Right: Undo/Redo/History, 3-Theme Switcher, Export, Anfragen, Zen, Inspector */}
      <div className="topbar-group">
        <button type="button" id="btn-undo" className="btn btn--icon btn--ghost" disabled={histIdx <= 0} title="Rückgängig (Strg+Z)" aria-label="Rückgängig" onClick={undo}>
          <Undo2 size={14} />
        </button>
        <button type="button" id="btn-redo" className="btn btn--icon btn--ghost" disabled={histIdx >= history.length - 1} title="Wiederholen (Strg+Y)" aria-label="Wiederholen" onClick={redo}>
          <Redo2 size={14} />
        </button>
        {isAdmin && (
          <button type="button" id="btn-open-history" className="btn btn--icon btn--ghost" title="Änderungs-Verlauf" aria-label="Verlauf" onClick={onOpenHistory}>
            <Clock size={14} />
          </button>
        )}

        {/* 3-Design-Theme Switcher (Hybrid Entwurf 3 | Hell Entwurf 1 | Graphit Entwurf 2) */}
        <div className="theme-seg" role="group" aria-label="Design-Stil">
          {cycleThemeMeta.map((t) => (
            <button
              key={t.id}
              type="button"
              id={`btn-theme-${t.id}`}
              className={`theme-btn ${theme === t.id ? 'is-active' : ''}`}
              title={t.title}
              aria-label={t.title}
              onClick={() => setTheme(t.id)}
            >
              {t.icon}
            </button>
          ))}
        </div>

        {appMode === 'customer' && costs.totalEur > 0 && (
          <button
            type="button"
            className="price-pill-top"
            title={isAdmin ? 'Live-Kalkulation öffnen' : 'Unverbindliche Anfrage öffnen'}
            onClick={() => (isAdmin ? setInspectorTab('print') : onOpenInquiry())}
          >
            ab {costs.totalEur} €
          </button>
        )}

        {isAdmin ? (
          <div className="drop-wrap">
            <button
              type="button"
              id="btn-menu-export"
              className={`btn btn--gold ${openMenu === 'export' ? 'btn--active' : ''}`}
              aria-expanded={openMenu === 'export'}
              onClick={() => setOpenMenu(openMenu === 'export' ? null : 'export')}
            >
              <Download size={13} />
              <span>Export</span>
            </button>
            {openMenu === 'export' && (
              <div className="drop-menu drop-menu--right" id="menu-export" role="menu">
                <button type="button" className="drop-item" id="btn-dl-3mf" onClick={() => { setOpenMenu(null); onExport3MF(); }}>
                  <span className="drop-item-l"><Sparkles size={13} /> Mehrfarb-.3MF (AMS)</span>
                  <kbd>AMS</kbd>
                </button>
                <button type="button" className="drop-item" id="btn-dl-stl" onClick={() => { setOpenMenu(null); onExportSTL(); }}>
                  <span className="drop-item-l"><Download size={13} /> Binär-.STL (Druckdatei)</span>
                  <kbd>STL</kbd>
                </button>
                <button type="button" className="drop-item" id="btn-dl-obj" onClick={() => { setOpenMenu(null); onExportOBJ(); }}>
                  <span className="drop-item-l"><Download size={13} /> Wavefront .OBJ (3D-Austausch)</span>
                  <kbd>OBJ</kbd>
                </button>
                <div className="drop-sep" />
                <button type="button" className="drop-item" id="btn-dl-png" onClick={() => { setOpenMenu(null); onExportPNG(false); }}>
                  <span className="drop-item-l"><ImageIcon size={13} /> Studio-Foto (.PNG)</span>
                  <kbd>HD</kbd>
                </button>
                <button type="button" className="drop-item" id="btn-dl-png-alpha" onClick={() => { setOpenMenu(null); onExportPNG(true); }}>
                  <span className="drop-item-l"><ImageIcon size={13} /> Freigestellt transparent (.PNG)</span>
                  <kbd>Alpha</kbd>
                </button>
                <div className="drop-sep" />
                <button type="button" className="drop-item" id="btn-split-ams-menu" onClick={() => { setOpenMenu(null); splitActivePlateByColor(); }}>
                  <span className="drop-item-l"><Layers size={13} /> Auf Farb-Platten trennen</span>
                  <kbd>Auto</kbd>
                </button>
                <button type="button" className="drop-item" id="btn-open-queue" onClick={() => { setOpenMenu(null); onOpenQueue(); }}>
                  <span className="drop-item-l"><ListChecks size={13} /> Druck-Warteschlange</span>
                  <kbd>{queue.length}</kbd>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            id="btn-dl-png-cust"
            className="btn btn--ghost"
            title="Vorschaubild deiner Idee speichern (.PNG)"
            onClick={() => onExportPNG(false)}
          >
            <ImageIcon size={13} />
            <span>Bild</span>
          </button>
        )}

        <button type="button" id="btn-open-inquiry" className="btn btn--primary" onClick={onOpenInquiry}>
          {isAdmin ? 'Anfragen' : 'Unikat anfragen'}
        </button>

        <button
          type="button"
          id="btn-toggle-zen"
          className={`btn btn--icon btn--ghost ${zenMode ? 'btn--active' : ''}`}
          title="Zen-Fokusmodus (Tab)"
          aria-label="Zen-Modus"
          onClick={() => toggleZen()}
        >
          {zenMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
        <button
          type="button"
          id="btn-toggle-right"
          className={`btn btn--icon btn--ghost ${rightOpen ? '' : 'btn--active'}`}
          title="Inspektor ein-/ausblenden"
          aria-label="Inspektor"
          onClick={() => setRightOpen(!rightOpen)}
        >
          <PanelRight size={14} />
        </button>
      </div>
    </header>
  );
};
