# Jenny’s 3D Druckparadies — Website & Admin-CMS

Offizielle Live-Website von **Jenny’s 3D Druckparadies** — der 3D-Designer ist für Shop-Kunden **vollständig geschlossen** und ausschließlich für Administratoren / Inhaber im geschützten **Admin-CMS** sichtbar.

## Seiten & 2-Repo-Architektur

- **Öffentlicher Online-Shop (`xommi/jennys-3d-preview`, `PUBLIC`):**
  - **Startseite:** `https://xommi.github.io/jennys-3d-preview/` (`index.html`) — Kollektion, Bestseller & persönliche Sonderanfertigung (keine öffentlichen 3D-Designer-Links)
  - **Advent & 3D-Welt:** `https://xommi.github.io/jennys-3d-preview/advent-und-3d-welt.html`
  - **150 Kleingewerbe-Fonts (Typografie-Testseite):** `https://xommi.github.io/jennys-3d-preview/font-test.html` (bzw. `/font-test/`) — 150 lizenzgeprüfte Open-Source-Schriften (`SIL OFL 1.1`, `Apache 2.0`, `Ubuntu 1.0`), 100 % `ÄÖÜäöüß€`-verifiziert, inkl. Live-Pairing-Studio, 3D-Relief-Filament-Simulator, DSGVO-Self-Hosting-Links & CSV/JSON/CSS-Export
  - **Geschlossene Designer-URL (`/studio-pro/` & `3d-designer.html`):** Zeigt eine ruhige „Bald neu“-Atelier-Seite mit Links zu Shop & Sonderanfertigung (`0` 3D-Designer-JS im öffentlichen Ordner)
  - **Admin & CMS (passwortgeschützt, `noindex`):** `https://xommi.github.io/jennys-3d-preview/admin/` — Zugang mit SHA-256-Passcode; enthält den **nur für Admins sichtbaren 3D-Designer-Bereich**, Ideen-Board für das neue Kunden-Konzept, lokale Anfragen-Liste (inkl. `.CSV`-Export), Drucktest-Checkliste (`A0008` & `A0001`) und Passcode-Verwaltung
- **Privates Inhaber-3D-Studio (`xommi/jennys-3d-studio-admin`, `PRIVATE`):**
  - Vollständiges **J3D Studio v8.2 PRO**: `2.028` eigendesignte 3D-Vorlagen, `100` Drucktests mit Anleitung & Checklisten, `43` echte 3D-PBR-Vorschaubild-Archetypen, `manifold-3d` WASM CAD-Kern, `.3MF`/`.STL`/`.OBJ`/`.TXT`-Export, 1-Klick-Offline-Starter (`start-admin-studio.bat` / `start-admin-studio.sh`) und Cloudflare-Access-Anleitung.
