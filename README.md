# Jenny’s 3D Druckparadies — Öffentliche Website & J3D Wunsch-Studio (v8.2)

Offizielle Live-Website mit integriertem, **streng getrenntem Kunden-Wunsch-Studio** (`Vite + React 19 + Three.js PBR/HDRI`).

## 2-Repo-Architektur (100 % Quellcode- & Designschutz)

- **Öffentliches Repo (dieses Repo — `xommi/jennys-3d-preview`):**
  - Startseite: `https://xommi.github.io/jennys-3d-preview/` (`index.html`)
  - **Öffentliches Kunden-Wunsch-Studio:** `https://xommi.github.io/jennys-3d-preview/studio-pro/` (alte URL `3d-designer.html` leitet sofort weiter)
  - Enthält **keine einzige fertige Atelier-Vorlage**, keine Drucktests, keine Slicer-/Mal-Guides, kein `manifold-3d` WASM, keinen Passcode-Hash und keine `.3MF`/`.STL`/`.OBJ`-Exporter im JavaScript-Code.
  - Kunden können ausschließlich **eigene Wunsch-Ideen** gestalten: leere Bauplatte, neutrale Wunschtext-Plakette, Schlüsselanhänger-Rohling, eigenes Foto-Lithophan, eigene 2D-Skizze, solide Grundformen & 16 Filament-Farben → **`.PNG`-Vorschau & unverbindliche Anfrage**.
  - **Advent & 3D-Welt:** `https://xommi.github.io/jennys-3d-preview/advent-und-3d-welt.html`
  - **150 Kleingewerbe-Fonts (Typografie-Testseite):** `https://xommi.github.io/jennys-3d-preview/font-test.html` (bzw. `/font-test/`) — 150 lizenzgeprüfte Open-Source-Schriften (`SIL OFL 1.1`, `Apache 2.0`, `Ubuntu 1.0`), 100 % `ÄÖÜäöüß€`-verifiziert, inkl. Live-Pairing-Studio, 3D-Relief-Filament-Simulator, DSGVO-Self-Hosting-Links & CSV/JSON/CSS-Export
- **Privates Inhaber-Repo (`xommi/jennys-3d-studio-admin` — `PRIVATE`):**
  - Enthält das vollständige **J3D Studio v8.2 PRO** ausschließlich für Inhaber & Admins: alle **2.028 eigendesignten 3D-Vorlagen**, **100 Drucktests inkl. Schritt-für-Schritt-Anleitung & Checklisten**, **43 echte 3D-PBR-Vorschaubild-Archetypen**, `manifold-3d` WASM CAD-Kern, 3D-Sculpting, Stempel `1–24`, Multi-Bauplatten, Druck-Warteschlange & vollen **`.3MF` / `.STL` / `.OBJ` / `.TXT`**-Export inkl. 1-Klick-Offline-Start (`start-admin-studio.bat` / `start-admin-studio.sh`) und Cloudflare-Access-Anleitung.
