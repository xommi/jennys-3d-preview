import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, Lock, ShieldCheck, X } from 'lucide-react';

const OWNER_URL_KEY = 'j3d_owner_studio_url_v1';
const DEFAULT_PRIVATE_REPO_URL =
  'https://github.com/login?return_to=%2Fxommi%2Fjennys-3d-studio-admin';

function readOwnerUrl(): string {
  try {
    const v = localStorage.getItem(OWNER_URL_KEY);
    if (v && /^https?:\/\//i.test(v.trim())) return v.trim();
  } catch { /* ignore */ }
  return '';
}

interface Props {
  open: boolean;
  reason?: string | null;
  onClose: () => void;
}

/**
 * Reines Hinweis- & Weiterleitungs-Modal im öffentlichen Kunden-Build.
 * Enthält KEINERLEI Freischalt-Logik, Passcode-Hashes, fertige Vorlagen oder Profi-CAD-Code —
 * das vollständige Inhaber-Studio läuft vollständig getrennt im privaten Repository.
 */
export const OwnerPortalModal: React.FC<Props> = ({ open, reason, onClose }) => {
  const [customUrl, setCustomUrl] = useState('');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCustomUrl(readOwnerUrl());
    setEditing(false);
    setSaved(false);
  }, [open]);

  if (!open) return null;

  const targetUrl = customUrl && /^https?:\/\//i.test(customUrl.trim())
    ? customUrl.trim()
    : DEFAULT_PRIVATE_REPO_URL;

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customUrl.trim();
    try {
      if (!clean) {
        localStorage.removeItem(OWNER_URL_KEY);
      } else if (/^https?:\/\//i.test(clean)) {
        localStorage.setItem(OWNER_URL_KEY, clean);
      } else {
        return;
      }
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 1800);
    } catch { /* ignore */ }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        id="modal-owner-portal"
        style={{ maxWidth: 460 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={15} style={{ color: 'var(--accent)' }} />
            <strong style={{ fontSize: 13 }}>Getrenntes Inhaber- &amp; Admin-Studio</strong>
          </div>
          <button
            type="button"
            className="btn btn--sm btn--icon btn--ghost"
            aria-label="Schließen"
            onClick={onClose}
          >
            <X size={14} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: '16px 18px', gap: 12 }}>
          <div className="card-soft" style={{ gap: 6, borderColor: 'var(--accent-ring)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: 'var(--fg)' }}>
              <ShieldCheck size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>100 % Quellcode- &amp; Designschutz aktiv</span>
            </div>
            <span style={{ fontSize: 11.2, lineHeight: 1.5, color: 'var(--fg)' }}>
              {reason ||
                'Fertige Atelier-Designs, interne Vorlagen, Drucktests, Slicer-Rezepte und 3D-Datei-Exporte sind in diesem öffentlichen Kunden-Build nicht enthalten. Sie befinden sich ausschließlich im getrennten, privaten Inhaber-Studio.'}
            </span>
            <span style={{ fontSize: 10.5, color: 'var(--muted)', lineHeight: 1.45 }}>
              Als Shop-Kunde kannst du dieses Fenster einfach schließen und frei deine eigene Wunsch-Idee gestalten oder unsere fertige Kollektion im Shop entdecken.
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="link-private-admin-studio"
              className="btn btn--sm btn--gold btn--full"
              style={{ textDecoration: 'none', justifyContent: 'center' }}
            >
              <ExternalLink size={12} />
              {customUrl ? 'Privates Inhaber-Studio öffnen' : 'Privates Inhaber-Repo (GitHub-Login) öffnen'}
            </a>
            {!customUrl && (
              <span style={{ fontSize: 10, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.35 }}>
                Nur mit angemeldetem Inhaber-Konto sichtbar — nicht angemeldete Besucher sehen bei GitHub absichtlich „404“.
              </span>
            )}

            <button
              type="button"
              className="btn btn--sm btn--ghost btn--full"
              style={{ fontSize: 10.5, color: 'var(--muted)' }}
              onClick={() => setEditing((v) => !v)}
            >
              {saved ? (
                <>
                  <Check size={11} /> Eigene Studio-URL gespeichert
                </>
              ) : editing ? (
                'URL-Einstellung schließen'
              ) : (
                'Eigene private Studio-URL hinterlegen (Cloudflare / lokal)'
              )}
            </button>

            {editing && (
              <form onSubmit={handleSaveUrl} className="card-soft" style={{ gap: 8 }}>
                <div className="num-box">
                  <label htmlFor="inp-owner-url">Private Inhaber-URL (nur in diesem Browser gespeichert)</label>
                  <input
                    id="inp-owner-url"
                    type="url"
                    className="text-in"
                    placeholder="https://studio-intern.deine-domain.de oder http://127.0.0.1:4173/"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                  />
                </div>
                <div className="field-grid-2">
                  <button type="submit" className="btn btn--sm btn--primary">
                    Speichern
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => {
                      setCustomUrl('');
                      try { localStorage.removeItem(OWNER_URL_KEY); } catch { /* ignore */ }
                      setEditing(false);
                    }}
                  >
                    Zurücksetzen
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="field-grid-2" style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
            <a
              href="../index.html#bestseller"
              className="btn btn--sm"
              style={{ textDecoration: 'none', justifyContent: 'center' }}
            >
              Zum Online-Shop
            </a>
            <button type="button" className="btn btn--sm btn--primary" onClick={onClose}>
              Als Kunde weiter gestalten
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
