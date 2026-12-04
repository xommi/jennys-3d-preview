import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  hasCustomAdminHash,
  resetAdminPasscodeToDefault,
  updateAdminPasscode,
  verifyAndUnlockAdmin,
} from '../engine/adminAuth';
import { useStudioStore } from '../store/useStudioStore';
import type { PresetCategory } from '../types';

interface Props {
  open: boolean;
  reason?: string | null;
  onClose: () => void;
  onUnlocked: () => void;
  onOpenCatalog: (cat: 'all' | 'top' | PresetCategory) => void;
}

export const AdminAuthModal: React.FC<Props> = ({
  open,
  reason,
  onClose,
  onUnlocked,
  onOpenCatalog,
}) => {
  const isAdmin = useStudioStore((s) => s.isAdmin);
  const setAdminUnlocked = useStudioStore((s) => s.setAdminUnlocked);
  const notify = useStudioStore((s) => s.notify);

  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Change PIN panel (visible only when unlocked)
  const [changeOpen, setChangeOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [newPin2, setNewPin2] = useState('');
  const [savedHash, setSavedHash] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);
  const [customHashFlag, setCustomHashFlag] = useState(() => hasCustomAdminHash());

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setPin('');
    setErr(null);
    setChangeOpen(false);
    setNewPin('');
    setNewPin2('');
    setSavedHash(null);
    setCopiedHash(false);
    setCustomHashFlag(hasCustomAdminHash());
    if (!isAdmin) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open, isAdmin]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!pin.trim()) {
      setErr('Bitte Inhaber-Passcode eingeben.');
      return;
    }
    setBusy(true);
    try {
      const ok = await verifyAndUnlockAdmin(pin, remember);
      if (!ok) {
        setErr('Passcode nicht korrekt. Bitte erneut prüfen.');
        return;
      }
      setAdminUnlocked(true);
      setPin('');
      onUnlocked();
    } finally {
      setBusy(false);
    }
  };

  const handleLock = () => {
    setAdminUnlocked(false);
    onClose();
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (newPin.trim().length < 6) {
      setErr('Der neue Passcode muss mindestens 6 Zeichen lang sein.');
      return;
    }
    if (newPin.trim() !== newPin2.trim()) {
      setErr('Beide Eingaben stimmen nicht überein.');
      return;
    }
    try {
      const h = await updateAdminPasscode(newPin, true);
      setSavedHash(h);
      setCustomHashFlag(true);
      setNewPin('');
      setNewPin2('');
      notify('Neuer Inhaber-Passcode auf diesem Gerät gespeichert');
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : 'Fehler beim Speichern');
    }
  };

  const handleResetPin = () => {
    resetAdminPasscodeToDefault();
    setCustomHashFlag(false);
    setSavedHash(null);
    notify('Standard-Inhaber-Passcode wiederhergestellt');
  };

  const copyHash = async () => {
    if (!savedHash) return;
    try {
      await navigator.clipboard.writeText(savedHash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1800);
    } catch { /* ignore */ }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        id="modal-admin-auth"
        style={{ maxWidth: 460 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isAdmin ? (
              <ShieldCheck size={16} style={{ color: 'var(--ok)' }} />
            ) : (
              <Lock size={16} style={{ color: 'var(--accent)' }} />
            )}
            <strong style={{ fontSize: 13 }}>
              {isAdmin ? 'Inhaber- & Admin-Bereich (aktiv)' : 'Inhaber- & Admin-Zugang'}
            </strong>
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
          {!isAdmin ? (
            <>
              <div className="card-soft" style={{ gap: 6 }}>
                <span style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--fg)' }}>
                  {reason ||
                    'Fertige Atelier-Designs (2.028 Vorlagen), 100 Drucktests, Profi-CAD-Werkzeuge sowie .3MF/.STL/.OBJ-Exporte sind urheberrechtlich geschützt und ausschließlich für Admins / Inhaber freigeschaltet.'}
                </span>
                <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                  Als Shop-Kunde kannst du dieses Fenster einfach schließen und auf der freien Bauplatte dein eigenes Wunsch-Unikat gestalten &amp; anfragen.
                </span>
              </div>

              <form onSubmit={(e) => void handleSubmit(e)} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="num-box">
                  <label htmlFor="inp-admin-pin">Inhaber-Passcode</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      ref={inputRef}
                      id="inp-admin-pin"
                      type={showPin ? 'text' : 'password'}
                      className="text-in"
                      autoComplete="current-password"
                      placeholder="Passcode eingeben..."
                      value={pin}
                      onChange={(e) => { setPin(e.target.value); setErr(null); }}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn--sm btn--icon"
                      title={showPin ? 'Verbergen' : 'Anzeigen'}
                      aria-label={showPin ? 'Passcode verbergen' : 'Passcode anzeigen'}
                      onClick={() => setShowPin((v) => !v)}
                    >
                      {showPin ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>
                </div>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 11,
                    color: 'var(--muted)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    id="chk-admin-remember"
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Auf diesem Gerät angemeldet bleiben
                </label>

                {err && (
                  <div
                    id="admin-auth-error"
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      fontSize: 11,
                      color: 'var(--danger)',
                      background: 'color-mix(in srgb, var(--danger) 10%, transparent)',
                      border: '1px solid color-mix(in srgb, var(--danger) 35%, transparent)',
                    }}
                  >
                    {err}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                  <button type="button" className="btn btn--sm" onClick={onClose}>
                    Als Kunde bleiben
                  </button>
                  <button
                    type="submit"
                    id="btn-admin-unlock"
                    className="btn btn--sm btn--primary"
                    disabled={busy}
                    style={{ flex: 1 }}
                  >
                    <KeyRound size={12} /> {busy ? 'Prüfe...' : 'Inhaber-Studio freischalten'}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              <div
                className="card-soft"
                style={{
                  gap: 6,
                  borderColor: 'color-mix(in srgb, var(--ok) 45%, var(--border))',
                }}
              >
                <strong style={{ fontSize: 12, color: 'var(--ok)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Check size={13} /> Voller Inhaber-Zugriff entsperrt
                </strong>
                <span style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.45 }}>
                  Alle 2.028 fertigen Atelier-Vorlagen, 100 Drucktests inkl. Anleitungen, Jenny PRO CAD/Sculpting, Slicer-Werte und .3MF/.STL/.OBJ-Exporte sind aktiv. Normale Shop-Besucher sehen keines davon.
                </span>
              </div>

              <div className="field-grid-2">
                <button
                  type="button"
                  className="btn btn--sm btn--gold"
                  onClick={() => { onClose(); onOpenCatalog('all'); }}
                >
                  <LayoutGrid size={12} /> 2.028 Vorlagen
                </button>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => { onClose(); onOpenCatalog('test'); }}
                >
                  <FlaskConical size={12} /> 100 Drucktests
                </button>
              </div>

              <button
                type="button"
                className="btn btn--sm btn--full"
                onClick={() => { setChangeOpen((v) => !v); setErr(null); }}
              >
                <KeyRound size={12} /> {changeOpen ? 'Passcode-Formular schließen' : 'Eigenen Passcode ändern (dieses Gerät)'}
              </button>

              {changeOpen && (
                <form
                  onSubmit={(e) => void handleChangePin(e)}
                  className="card-soft"
                  style={{ gap: 8 }}
                >
                  <div className="num-box">
                    <label htmlFor="inp-admin-new1">Neuer Passcode (min. 6 Zeichen)</label>
                    <input
                      id="inp-admin-new1"
                      type="password"
                      className="text-in"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                    />
                  </div>
                  <div className="num-box">
                    <label htmlFor="inp-admin-new2">Neuen Passcode wiederholen</label>
                    <input
                      id="inp-admin-new2"
                      type="password"
                      className="text-in"
                      value={newPin2}
                      onChange={(e) => setNewPin2(e.target.value)}
                    />
                  </div>
                  {err && (
                    <span style={{ fontSize: 10.5, color: 'var(--danger)' }}>{err}</span>
                  )}
                  <div className="field-grid-2">
                    <button type="submit" className="btn btn--sm btn--primary">
                      Passcode speichern
                    </button>
                    {customHashFlag && (
                      <button type="button" className="btn btn--sm" onClick={handleResetPin}>
                        <RotateCcw size={11} /> Standard
                      </button>
                    )}
                  </div>
                  {savedHash && (
                    <div style={{ fontSize: 10, color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span>SHA-256 Hash (für dauerhafte Übernahme im Code):</span>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        <code
                          style={{
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontSize: 9.5,
                            padding: '4px 6px',
                            borderRadius: 6,
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                          }}
                        >
                          {savedHash}
                        </code>
                        <button type="button" className="btn btn--sm btn--icon" onClick={() => void copyHash()} title="Hash kopieren">
                          {copiedHash ? <Check size={11} /> : <Copy size={11} />}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}

              <div style={{ fontSize: 10, color: 'var(--muted)', lineHeight: 1.45, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                Sicherheitshinweis: Auf einer öffentlichen GitHub-Pages-Vorschau schützt dieser Login die komplette Oberfläche. Für 100 % Schutz vor Technik-Profis sollte das Inhaber-Studio später auf einem privaten Repository oder hinter Server-Login (z. B. Cloudflare Access) laufen.
              </div>

              <button
                type="button"
                id="btn-admin-lock"
                className="btn btn--sm btn--full"
                style={{ color: 'var(--danger)', borderColor: 'color-mix(in srgb, var(--danger) 35%, var(--border))' }}
                onClick={handleLock}
              >
                <LogOut size={12} /> Sperren &amp; Kunden-Ansicht testen
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
