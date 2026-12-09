# Jenny’s 3D Druckparadies — Website & Admin-CMS

Offizielle Live-Website von **Jenny’s 3D Druckparadies** — der 3D-Designer ist für Shop-Kunden **vollständig geschlossen** und ausschließlich für Administratoren / Inhaber im geschützten **Admin-CMS** sichtbar.

## Seiten & 2-Repo-Architektur

- **Öffentlicher Online-Shop (`xommi/jennys-3d-preview`, `PUBLIC`):**
  - **Startseite:** `https://xommi.github.io/jennys-3d-preview/` (`index.html`) — Kollektion, Bestseller & persönliche Sonderanfertigung (keine öffentlichen 3D-Designer-Links)
  - **Advent & 3D-Welt:** `https://xommi.github.io/jennys-3d-preview/advent-und-3d-welt.html`
  - **1.367 Kleingewerbe-Fonts (Typografie-Testseite):** `https://xommi.github.io/jennys-3d-preview/font-test.html` (bzw. `/font-test/`) — 1.367 lizenzgeprüfte Open-Source-Schriften (`1.329 × SIL OFL 1.1`, `33 × Apache 2.0`, `5 × Ubuntu 1.0`, inkl. `★ Top 150` Atelier-Favoriten), 100 % `ÄÖÜäöüß€`-verifiziert, inkl. Live-Pairing-Studio, 3D-Relief-Filament-Simulator, DSGVO-Self-Hosting-Links & CSV/JSON/CSS-Export
  - **Geschlossene Designer-URL (`/studio-pro/` & `3d-designer.html`):** Zeigt eine ruhige „Bald neu“-Atelier-Seite mit Links zu Shop & Sonderanfertigung (`0` 3D-Designer-JS im öffentlichen Ordner)
  - **Admin & CMS (passwortgeschützt, `noindex`):** `https://xommi.github.io/jennys-3d-preview/admin/` — Zugang mit SHA-256-Passcode; enthält den **nur für Admins sichtbaren 3D-Designer-Bereich**, Ideen-Board für das neue Kunden-Konzept, lokale Anfragen-Liste (inkl. `.CSV`-Export), Drucktest-Checkliste (`A0008` & `A0001`) und Passcode-Verwaltung
- **Privates Inhaber-3D-Studio (`xommi/jennys-3d-studio-admin`, `PRIVATE`):**
  - Vollständiges **J3D Studio v10.0 PRO**: `3.052.028` eigendesignte 3D-Vorlagen, `100` Drucktests mit Anleitung & Checklisten, `1.367` verifizierte freie Open-Source-Schriften, Name-zu-3D-Form & Namengravur, Magnet-Andocken, Maus-Rahmen-Auswahl, Druck-Paket (Zeit/Material/Extras: Licht, Acryl- & wasserfeste Farben/Checkliste/Anleitung), automatische Druck-E-Mail an Admin & Inhaber, Projekt- & Vorlagen-Bibliothek, Auto-Save & Rückgängig, `.3MF`/`.STL`/`.OBJ`/`.HTML`/`.TXT`/`.CSV`-Export & 1-Klick-Offline-Starter (`start-admin-studio.bat` / `start-admin-studio.sh`).
