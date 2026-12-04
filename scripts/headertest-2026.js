/* ==========================================================================
   Jenny's 3D Druckparadies — NR. 6 GOLD MONOLITH · 12 MODERNE 2026 EDITIONEN
   ArrowLeft / ArrowRight zapping · Pointer Metallic Gold Sheen · Glint Sweep
   Live WebGL2 Studio-PBR 3D Printer & Sculpture · 30 Gold-Evolution Ideas
   ========================================================================== */

(() => {
  'use strict';

  const GOLD_EDITIONS = [
    { id: 1,  name: 'Liquid-Gold Capsule',   tag: '6.01 · SCHWEBENDE KAPSEL',   mode: 'sculpture', dist: 2.34 },
    { id: 2,  name: 'Gold × CoreXY Head',    tag: '6.02 · FAHRENDER DRUCKKOPF', mode: 'printer',   dist: 3.16 },
    { id: 3,  name: 'Triple Gold Islands',   tag: '6.03 · 3 GOLD-INSELN',       mode: 'sculpture', dist: 2.34 },
    { id: 4,  name: 'Gold / Carbon Split',   tag: '6.04 · SCHRÄGSCHNITT',       mode: 'printer',   dist: 3.16 },
    { id: 5,  name: 'Frosted Gold Glass',    tag: '6.05 · GOLD-KRISTALLGLAS',   mode: 'sculpture', dist: 2.34 },
    { id: 6,  name: 'Center Gold Medallion', tag: '6.06 · 3D-UHRWERK-MITTE',    mode: 'sculpture', dist: 2.22 },
    { id: 7,  name: 'Gold Bento Cockpit',    tag: '6.07 · 5 GOLD-KACHELN',      mode: 'printer',   dist: 3.18 },
    { id: 8,  name: 'Gold Dynamic Notch',    tag: '6.08 · HARDWARE-ISLAND',     mode: 'printer',   dist: 3.14 },
    { id: 9,  name: 'Swiss Gold Grid',       tag: '6.09 · BAUHAUS 0PX RASTER',  mode: 'printer',   dist: 3.14 },
    { id: 10, name: 'Pearl-Silk & Gold',     tag: '6.10 · ELFENBEIN + GOLD',    mode: 'sculpture', dist: 2.34 },
    { id: 11, name: 'Gold Command Search',   tag: '6.11 · LIVE-SUCHE + LASER',  mode: 'printer',   dist: 3.16 },
    { id: 12, name: 'Gold + Filament-Dial',  tag: '6.12 · 5 FARBEN + SCHICHT',  mode: 'sculpture', dist: 2.34 }
  ];

  const ICO = {
    search: '<svg class="i26" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg class="i26" viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    snow: '<svg class="i26" viewBox="0 0 24 24"><path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5"/></svg>',
    sun: '<svg class="i26" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/></svg>',
    moon: '<svg class="i26" viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>',
    chev: '<svg class="i26 i26-sm" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    menu: '<svg class="i26" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    cube: '<svg class="i26 i26-sm" viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/></svg>'
  };

  /* Luxury Gold/Obsidian CoreXY Printhead for Style 6.02 */
  const CARRIAGE_SVG = `
    <svg viewBox="0 0 44 34" aria-hidden="true">
      <defs>
        <linearGradient id="gHeadG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2c3242"/>
          <stop offset="60%" stop-color="#12141c"/>
          <stop offset="100%" stop-color="#07080d"/>
        </linearGradient>
        <linearGradient id="gBrassG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#fff0ca"/>
          <stop offset="50%" stop-color="#d4af61"/>
          <stop offset="100%" stop-color="#8a6522"/>
        </linearGradient>
      </defs>
      <rect x="4" y="5" width="36" height="8" rx="2.5" fill="#f3e1b4" stroke="#ffffff" stroke-width="0.6"/>
      <rect x="10" y="3" width="24" height="20" rx="4" fill="url(#gHeadG)" stroke="#edd9a8" stroke-width="1.1"/>
      <rect x="15" y="9" width="14" height="3" rx="1.5" fill="#f44a98"/>
      <line x1="16" y1="16" x2="28" y2="16" stroke="rgba(237,217,168,0.6)" stroke-width="1"/>
      <line x1="17" y1="19" x2="27" y2="19" stroke="rgba(237,217,168,0.4)" stroke-width="1"/>
      <polygon points="18,23 26,23 23.4,30 20.6,30" fill="url(#gBrassG)"/>
      <circle cx="22" cy="31.5" r="2.4" fill="#e02175"/>
      <circle cx="22" cy="31.5" r="1.1" fill="#ffffff"/>
    </svg>`;

  const PRODUCTS = [
    { id: 'aura-vase', name: 'Aura Spiral Vase (0,08 mm)', cat: 'Vasen & Skulpturen', price: 89, img: './assets/hero-sculpture.jpg' },
    { id: 'adv-kranz', name: 'Nordic Spiral Adventskranz (4-fach LED)', cat: 'Advent & Licht', price: 69, img: './assets/advent-wreath.jpg' },
    { id: 'adv-kalender', name: 'Hexa-Pyramide Adventskalender (24 Boxen)', cat: 'Advent · Kalender', price: 129, img: './assets/advent-calendar.jpg' },
    { id: 'adv-tanne', name: 'Aurora Spiral-Leuchttanne (2700K LED)', cat: 'Advent & Licht', price: 54, img: './assets/advent-tree-lantern.jpg' },
    { id: 'adv-sterne', name: 'Kristall-Sternen-Set (6 Anhänger + Gravur)', cat: 'Advent · Gravur', price: 34, img: './assets/advent-stars-table.jpg' },
    { id: 'lumiere-duo', name: 'Lumière Gold Plinth Duo', cat: 'Vasen & Skulpturen', price: 139, img: './assets/liquid-glass-gold-hero.jpg' },
    { id: 'couture-trio', name: 'Couture Console Trio', cat: 'Kunstobjekte', price: 219, img: './assets/liquid-glass-magenta-couture.jpg' },
    { id: 'solis-lamp', name: 'Solis Pleat LED-Tischleuchte', cat: 'Lichtobjekte', price: 149, img: './assets/product-lamp.jpg' },
    { id: 'noir-bowl', name: 'Noir Cellular Bowl (Carbon PA-CF)', cat: 'Carbon Edition', price: 119, img: './assets/product-carbon.jpg' },
    { id: 'x2d-info', name: 'Bambu Lab X2D Dual-Nozzle & 0,08 mm Technik', cat: 'Wie es entsteht', price: 0, img: './assets/making-printer.jpg' }
  ];

  const AURAS = [
    { name: 'Champagne Gold', short: 'SILK GOLD', hex: '#edd9a8', rgb: '237, 217, 168' },
    { name: 'Premium Magenta', short: 'MAGENTA', hex: '#f44a98', rgb: '244, 74, 152' },
    { name: 'Pearl White Silk', short: 'PEARL SILK', hex: '#f5f1e8', rgb: '245, 241, 232' },
    { name: 'Liquid Silver', short: 'SILVER', hex: '#d8e3f5', rgb: '216, 227, 245' },
    { name: 'Carbon PA-CF', short: 'CARBON CF', hex: '#6d768c', rgb: '109, 118, 140' }
  ];

  const MEGA_CONTENT = {
    shop: {
      eyebrow: 'Online-Shop · 0,08 mm Atelier',
      links: [
        ['Alle Bestseller (6)', 'Komplette Studio-Kollektion', 'aura-vase'],
        ['Vasen & Skulpturen', 'ab 89 € · Seidenglanz-Spiraldruck', 'lumiere-duo'],
        ['LED-Lichtobjekte', 'Warmes 2700K Lichtspiel', 'solis-lamp'],
        ['Kunstobjekte & Geschenke', 'Limitierte Magenta- & Gold-Editionen', 'couture-trio'],
        ['Carbon PA-CF Edition', 'Tiefmatt & hitzebeständig', 'noir-bowl']
      ],
      photos: [
        { img: './assets/liquid-glass-gold-hero.jpg', tag: 'BESTSELLER', title: 'Lumière Gold Plinth Duo', price: '139 €', id: 'lumiere-duo' },
        { img: './assets/product-carbon.jpg', tag: 'CARBON PA-CF', title: 'Noir Cellular Bowl', price: '119 €', id: 'noir-bowl' }
      ]
    },
    advent: {
      eyebrow: 'Advent & 3D-Welt · 100 % Markenfrei',
      links: [
        ['Advent-Kollektion 2026 (6)', 'LED-Kranz, 24er Kalender & Leuchttanne', 'adv-kranz'],
        ['Was 3D-Druck alles kann', 'Wohnen, Alltag, Organizer & Ersatzteile', 'x2d-info'],
        ['Bambu Lab X2D Atelier', 'Dual-Nozzle · 256 mm · 65 °C Kammer', 'x2d-info'],
        ['100 % Markenrechtsschutz', 'Eigene Entwürfe · Keine Fremdlogos', 'x2d-info']
      ],
      photos: [
        { img: './assets/advent-wreath.jpg', tag: 'ADVENT 2026', title: 'Nordic Spiral Adventskranz', price: '69 €', id: 'adv-kranz' },
        { img: './assets/advent-calendar.jpg', tag: '24 BOXEN', title: 'Hexa-Pyramide Kalender', price: '129 €', id: 'adv-kalender' }
      ]
    },
    custom: {
      eyebrow: 'Sonderanfertigung & Gravur',
      links: [
        ['Wunschmaß & Kleinserie', 'Individuelle Größe & Wunschfarbe aus 5 Tönen', 'aura-vase'],
        ['Gratis-Bodengravur', 'Persönliches Monogramm auf jedem Unikat', 'adv-sterne'],
        ['Auftragsdruck & Rechte-Check', 'Eigene STL-Datei rechtssicher prüfen lassen', 'x2d-info']
      ],
      photos: [
        { img: './assets/making-printer.jpg', tag: 'BAMBU X2D', title: '0,08 mm Handfinish', price: 'Atelier', id: 'x2d-info' },
        { img: './assets/advent-stars-table.jpg', tag: 'GRAVUR', title: 'Kristall-Sternen-Set', price: '34 €', id: 'adv-sterne' }
      ]
    }
  };

  /* 30 Fresh Ideas specifically expanding Nr. 6 (Gold Monolith) into 2026 */
  const IDEAS_30 = [
    { id: 1, cat: 'layout', catLabel: 'Gold 6.01 · Form', tech: 'Floating Pill', live: 1, title: 'Freischwebende Liquid-Gold Kapsel statt kantigem Balken', desc: 'Rückt 12 px vom oberen Rand ab mit voll abgerundeten 999-px-Kanten — sofort moderner & leichter als eine starre Leiste.', why: 'Apple-2026-Look in eurem warmen Champagner-Gold.' },
    { id: 2, cat: 'interact', catLabel: 'Gold 6.01 · Licht', tech: 'Caustic Sheen', live: 1, title: 'Mausfolgender Spiegelglanz auf gebürstetem Gold', desc: 'Ein weicher weiß-goldener Metallreflex wandert live mit deinem Cursor über die gesamte gebürstete Oberfläche.', why: 'Fühlt sich wie echtes gefrästes Schmuck-Metall an.' },
    { id: 3, cat: 'interact', catLabel: 'Gold 6.01 · FX', tech: 'Glint Sweep', live: 1, title: 'Subtiler diagonaler Licht-Sweep alle 7,5 Sekunden', desc: 'Ein ganz ruhiger diagonaler Glanzschimmer huscht gelegentlich wie Sonnenlicht über die Goldkapsel.', why: 'Edel und lebendig ohne billiges Blinken.' },
    { id: 4, cat: 'printer', catLabel: 'Gold 6.02 · CoreXY', tech: 'Gold + Rail', live: 2, title: 'Eingelassene schwarze Carbon-Schiene + fahrender Druckkopf', desc: 'Verbindet deinen Favoriten Nr. 6 mit dem echten fahrenden CoreXY-Druckkopf + goldener Führungsschiene & Magenta-Spur.', why: 'Einzigartige Kombination aus Luxus-Gold & 3D-Druck-Action.' },
    { id: 5, cat: 'layout', catLabel: 'Gold 6.03 · VisionOS', tech: '3 Gold-Inseln', live: 3, title: 'Aufgesplittet in 3 schwebende Gold-Kapseln', desc: 'Logo+Juwel, Navigation und Aktionen schweben als 3 getrennte Gold-Inseln über dem dunklen Hero.', why: 'Maximale Luftigkeit & sofort als 2026 erkennbar.' },

    { id: 6, cat: 'layout', catLabel: 'Gold 6.04 · Split', tech: 'Diagonal Cut', live: 4, title: 'Architektonischer Schrägschnitt: Gold links · Carbon rechts', desc: 'Scharfer Diagonal-Schnitt (clip-path) trennt die leuchtende Gold-Markenzone von dunklem Rauchglas rechts.', why: 'Sportlich-luxuriös wie Porsche Design & Rimowa.' },
    { id: 7, cat: 'layout', catLabel: 'Gold 6.05 · Glas', tech: 'Frosted Gold', live: 5, title: 'Transluzentes Champagner-Gold-Kristallglas', desc: 'Halbtransparentes mattiertes Goldglas mit 28-px-Blur, durch das Hero-Lichter warm hindurchschimmern.', why: 'Weicher & gläserner als deckendes Metall.' },
    { id: 8, cat: 'printer', catLabel: 'Gold 6.06 · Uhrwerk', tech: 'Center Medaillon', live: 6, title: 'Großes 92-px Obsidian-3D-Medaillon in der exakten Mitte', desc: 'Die Gold-Leiste öffnet sich mittig zu einer runden Uhrwerk-Fassung, in der die 3D-Skulptur rotiert.', why: 'Schweizer Luxusuhren-Aura (Audemars Piguet Style).' },
    { id: 9, cat: 'layout', catLabel: 'Gold 6.07 · Bento', tech: '5 Kacheln', live: 7, title: '5 modulare Kacheln in Gold, Carbon & Magenta', desc: 'Carbon X2D-Monitor | Gold-Marke + Uhr | Gold-Suche + Tabs | Filament-Perlen | Voll-Magenta Warenkorb-Kachel.', why: 'Strukturierter geht es nicht — jede Funktion hat ihren Platz.' },
    { id: 10, cat: 'layout', catLabel: 'Gold 6.08 · Notch', tech: 'Gold Island', live: 8, title: 'Oben angedockte Gold Dynamic Notch mit Hover-Dehnung', desc: 'Kompakte Gold-Insel mittig an der Oberkante, die beim Drüberfahren geschmeidig breiter wird.', why: 'Linke & rechte obere Ecke bleiben komplett frei.' },

    { id: 11, cat: 'layout', catLabel: 'Gold 6.09 · Swiss', tech: '0px Raster', live: 9, title: '0-px Bauhaus-Raster mit feinen dunklen Trennlinien', desc: 'Gebürstetes Gold aufgeteilt in scharfe Architektur-Zellen mit hartem Schwarz-Invert-Hover & Magenta-Korbblock.', why: 'Extrem minimalistisch, modern & galerietauglich.' },
    { id: 12, cat: 'layout', catLabel: 'Gold 6.10 · Pearl', tech: 'Ivory + Trim', live: 10, title: 'Helles Pearl-Silk (Elfenbein) mit 3-px Flüssiggold-Kante', desc: 'Die hellere, frischere Variante von Nr. 6 — strahlendes Perlweiß mit edler gebürsteter Gold-Abschlusslinie.', why: 'Ultra-frischer Boutique-Kontrast ohne zu viel Goldfläche.' },
    { id: 13, cat: 'shop', catLabel: 'Gold 6.11 · Search', tech: 'Inline Suche', live: 11, title: 'Eingelassene Milchglas-Suchleiste direkt im Gold-Header', desc: 'Sofort lostippen mit Foto-Ergebnissen & 1-Klick „+ Korb“, ohne erst ein Suchfenster zu öffnen.', why: 'Maximale Verkaufs-Geschwindigkeit im Shop.' },
    { id: 14, cat: 'shop', catLabel: 'Gold 6.11 · Versand', tech: 'Shipping Ring', live: 11, title: 'Gratis-Versand-Ring im Magenta-Korb (ab 120 €)', desc: 'Feiner weiß-goldener Fortschrittsring rund um die Artikelzahl füllt sich live bei jedem Artikel.', why: 'Dezent, modern & steigert den Warenkorbwert.' },
    { id: 15, cat: 'interact', catLabel: 'Gold 6.11 · Laser', tech: 'Layer Beam', live: 11, title: 'Glühender Magenta-Druckfortschrittsfaden an der Unterkante', desc: 'Ein 3-px-Laserstrahl wächst synchron zum echten WebGL2-Drucker von 0 % bis 100 % über die Goldkante.', why: 'Macht den 3D-Druck im gesamten Header spürbar.' },

    { id: 16, cat: 'printer', catLabel: 'Gold 6.12 · Dial', tech: '5 PBR-Perlen', live: 12, title: 'Dunkles Juwel-Dial mit 5 klickbaren Filament-Perlen', desc: 'Direkt im Gold-Header wechseln Kunden live zwischen Gold, Magenta, Pearl Silk, Silver & Carbon PA-CF.', why: 'Interaktiver Spielspaß mit euren 5 Markenfarben.' },
    { id: 17, cat: 'printer', catLabel: 'Gold 6.12 · Live', tech: 'Schicht-Badge', live: 12, title: 'Eingraviertes Live-Schicht-Badge (S.064/120)', desc: 'Zählt in Echtzeit die aktuelle Druckschicht der WebGL2-Vase im Juwel mit.', why: 'Zeigt eure 0,08-mm-Präzision subtil & modern.' },
    { id: 18, cat: 'season', catLabel: 'Alle · Light Mode', tech: 'Auto-Invert', live: 1, title: 'Dramatische Auto-Invertierung: Gold (Dark) ↔ Obsidian (Light)', desc: 'Auf dunkler Seite leuchtet gebürstetes Gold; auf heller Pearl-Seite kontrastiert tiefes Carbon mit Goldrand.', why: 'Starker Kontrast in BEIDEN Modi — nie blass!' },
    { id: 19, cat: 'interact', catLabel: 'Alle · Hover', tech: 'Spring Lens', live: 1, title: 'Federnd gleitende Schatten-Linse hinter den Gold-Links', desc: 'Kein hartes Aufblinken — eine weiche abgedunkelte Linse gleitet per Federphysik von Link zu Link.', why: 'Fühlt sich an wie eine native 2026-App.' },
    { id: 20, cat: 'shop', catLabel: 'Alle · CTA', tech: 'Carbon Pill', live: 1, title: 'Tiefschwarzer „3D-Designer“-Button als Anker im Gold', desc: 'Durchbricht das warme Gold mit einer scharfen Carbon-Kapsel — lenkt sofort den Blick auf euren CAD-Designer.', why: 'Maximale Klickrate für euer Alleinstellungsmerkmal.' },

    { id: 21, cat: 'shop', catLabel: 'Alle · Korb', tech: 'Magenta Jewel', live: 1, title: 'Glänzender Premium-Magenta Warenkorb mit Zähler-Kreis', desc: 'Die perfekte Farb-Triade: Champagner-Gold + Carbon-Schwarz + leuchtender Magenta-Korb ganz rechts.', why: 'Klarster Kauf-Button im gesamten Sichtfeld.' },
    { id: 22, cat: 'printer', catLabel: 'Alle · 360°', tech: 'Klick-Juwel', live: 6, title: 'Doppelte Tiefe: Dunkles 3D-Juwel öffnet 360°-Atelier', desc: 'Ein Klick auf den runden Ausschnitt öffnet die große drehbare X2D-Kammer mit Vase, Stern & Kranz.', why: 'Ruhig im Alltag, beeindruckend auf Klick.' },
    { id: 23, cat: 'interact', catLabel: 'Idee · Zukunft', tech: 'Scroll Shrink', live: 1, title: 'Scroll-Morph: Volle Leiste oben → schwebende Gold-Kapsel', desc: 'Option beim Live-Einbau: Ganz oben breit (6.09), ab 60 px Scrollen schnurrt sie animiert zur schwebenden Kapsel (6.01) zusammen.', why: 'Vereint 2 Lieblings-Styles in einem!' },
    { id: 24, cat: 'interact', catLabel: 'Idee · Zukunft', tech: 'Micro-Texture', live: 1, title: 'Feine 1-px-Bürstung statt flachem Gelb-Verlauf', desc: 'Horizontale Haarlinien erzeugen echten gebürsteten Metall-Schliff (wie MacBook/Apple-Watch-Gehäuse).', why: 'Verhindert billige „PowerPoint-Gold“-Optik.' },
    { id: 25, cat: 'season', catLabel: 'Idee · Saison', tech: 'Winter-Gravur', live: 1, title: 'Dezente Schneeflocken-Taste in tiefem Rubin-Magenta', desc: 'Schaltet Schneeschimmer & Weihnachts-Ribbon an/aus — im Januar mit 1 Klick ganzjährig neutral.', why: 'Flexibel für Advent & restliches Jahr.' },

    { id: 26, cat: 'shop', catLabel: 'Idee · Mega', tech: 'Foto-Sheet', live: 1, title: 'Dunkle Glas-Mega-Menüs als Kontrast unter Gold-Header', desc: 'Klick auf Shop, Advent oder Wunschmaß öffnet schwebende Rauchglas-Panels mit großen Atelier-Fotos.', why: 'Gold oben + dunkles Glas darunter wirkt extrem edel.' },
    { id: 27, cat: 'shop', catLabel: 'Idee · Suche', tech: '⌘K Spotlight', live: 1, title: 'Tastatur-Schnellsuche (⌘K / Strg+K) mit Schnell-Chips', desc: 'Findet sofort Advent, Vasen, LED, Carbon oder X2D inkl. Produktfoto & „+ Korb“.', why: 'Modernster E-Commerce-Standard 2026.' },
    { id: 28, cat: 'mobile', catLabel: 'Idee · Speed', tech: 'WebGL2 Clean', live: 1, title: 'Null externe 3D-Bibliotheken + saubere Kontext-Freigabe', desc: 'Nur ~12 KB eigener WebGL2-Code, ruckelfrei beim Pfeiltasten-Wechsel und auf Smartphones.', why: 'Schnelle Ladezeit & gutes Google-Ranking.' },
    { id: 29, cat: 'mobile', catLabel: 'Idee · Mobile', tech: 'Touch-Ready', live: 1, title: 'Auf Handy kompakt: Juwel + Jenny’s + Magenta-Korb + Menü', desc: 'Auf kleinen Displays bleibt die Gold-Ästhetik komplett erhalten ohne gequetschte Texte.', why: 'Über 70 % der Shop-Kunden kommen mobil.' },
    { id: 30, cat: 'mobile', catLabel: 'Idee · Hybrid', tech: 'Mix & Match', live: 1, title: 'Dein Wunsch-Mix: z. B. Kapsel 6.01 + Suche 6.11 + Druckkopf 6.02', desc: 'Markiere deine 1–2 Favoriten mit „☆ Passt!“ (Taste F) — wir bauen daraus deinen exakten Live-Header.', why: '100 % maßgeschneidert für eure Hauptseite.' }
  ];

  const state = {
    h: 1,
    mode: 'dark',
    season: 'winter',
    filIdx: 0,
    shape: 'vase',
    cart: [{ id: 'aura-vase', qty: 1 }],
    starredHeaders: new Set(),
    favs: new Set(),
    ideaCat: 'all',
    ideaQ: ''
  };

  let headerPrinter = null;
  let sheetPrinter = null;
  const gantry = { x: 520, targetX: 520, lineX: 470, lineW: 96, hovering: false, phase: 0 };

  const toastEl = document.getElementById('h26-toast');
  let toastT = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2000);
  }

  function cartStats() {
    let count = 0, sum = 0;
    state.cart.forEach((e) => {
      const p = PRODUCTS.find((x) => x.id === e.id);
      if (p) { count += e.qty; sum += p.price * e.qty; }
    });
    return { count, sum, remain: Math.max(0, 120 - sum), pct: Math.min(100, Math.round((sum / 120) * 100)) };
  }

  function addCart(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p || !p.price) { toast(p ? p.name : 'Atelier-Info'); return; }
    const ex = state.cart.find((e) => e.id === id);
    if (ex) ex.qty += 1; else state.cart.push({ id, qty: 1 });
    syncCart();
    toast(`„${p.name}“ im Korb`);
  }

  function syncCart() {
    const { count, sum, remain, pct } = cartStats();
    const circ = 2 * Math.PI * 10;
    document.querySelectorAll('[data-c-cnt]').forEach((el) => { el.textContent = String(count); });
    document.querySelectorAll('[data-c-pad]').forEach((el) => { el.textContent = String(count).padStart(2, '0'); });
    document.querySelectorAll('[data-c-sum]').forEach((el) => { el.textContent = `${sum} €`; });
    document.querySelectorAll('[data-c-rem]').forEach((el) => { el.textContent = remain === 0 ? 'Gratis-Versand!' : `Noch ${remain} € → Gratis`; });
    document.querySelectorAll('[data-c-pct]').forEach((el) => { el.style.width = pct + '%'; });
    document.querySelectorAll('[data-ship-ring]').forEach((c) => {
      c.setAttribute('stroke-dasharray', String(circ));
      c.setAttribute('stroke-dashoffset', String(circ * (1 - pct / 100)));
    });
    const stxt = document.getElementById('drw-ship-txt');
    const sbar = document.getElementById('drw-ship-bar');
    if (stxt) stxt.textContent = remain === 0 ? 'Gratis-Versand erreicht!' : `Noch ${remain} € bis Gratis-Versand (ab 120 €)`;
    if (sbar) sbar.style.width = pct + '%';
    const tot = document.getElementById('drw-cart-tot');
    if (tot) tot.textContent = `${sum},00 €`;

    const list = document.getElementById('drw-cart-list');
    if (list) {
      list.innerHTML = state.cart.length ? state.cart.map((e) => {
        const p = PRODUCTS.find((x) => x.id === e.id);
        return `
          <div style="display:flex;align-items:center;gap:0.65rem;padding:0.55rem;border-radius:14px;border:1px solid var(--h26-border);background:rgba(255,255,255,0.04);">
            <img src="${p.img}" alt="${p.name}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex-shrink:0;" />
            <div style="flex:1;min-width:0;">
              <strong style="display:block;font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</strong>
              <span class="mono" style="font-size:0.74rem;color:var(--h26-accent);">${p.price},00 €</span>
            </div>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              <button type="button" class="ic26" style="width:26px;height:26px;min-width:26px;padding:0;" data-dec="${p.id}">−</button>
              <span class="mono" style="font-size:0.78rem;min-width:16px;text-align:center;">${e.qty}</span>
              <button type="button" class="ic26" style="width:26px;height:26px;min-width:26px;padding:0;" data-inc="${p.id}">+</button>
            </div>
          </div>`;
      }).join('') : `<p style="font-size:0.82rem;color:var(--h26-ink-3);margin:0;">Noch leer — füge über die Suche oder das Mega-Menü ein Objekt hinzu.</p>`;
      list.querySelectorAll('[data-inc]').forEach((b) => b.addEventListener('click', () => { const x = state.cart.find((c) => c.id === b.getAttribute('data-inc')); if (x) x.qty++; syncCart(); }));
      list.querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => {
        const idx = state.cart.findIndex((c) => c.id === b.getAttribute('data-dec'));
        if (idx >= 0) { state.cart[idx].qty--; if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1); }
        syncCart();
      }));
    }
  }

  /* ==========================================================================
     RENDER ALL 12 ULTRA-MODERN NR. 6 GOLD-MONOLITH 2026 EDITIONS
     ========================================================================== */
  const mount = document.getElementById('h26-header-mount');

  function updateDock() {
    const meta = GOLD_EDITIONS[state.h - 1] || GOLD_EDITIONS[0];
    document.getElementById('h26-now-num').textContent = `6.${String(meta.id).padStart(2, '0')} / 12`;
    document.getElementById('h26-now-name').textContent = meta.name;
    document.getElementById('h26-now-tag').textContent = `${meta.tag} · ← →`;

    const starBtn = document.getElementById('h26-star-h');
    const on = state.starredHeaders.has(meta.id);
    starBtn.classList.toggle('is-starred', on);
    starBtn.textContent = on ? '★ Gemerkt' : '☆ Passt!';
    document.getElementById('h26-star-cnt').textContent = String(state.starredHeaders.size + state.favs.size);
    const modeBtn = document.getElementById('h26-dock-mode');
    if (modeBtn) modeBtn.innerHTML = state.mode === 'dark' ? ICO.sun : ICO.moon;
    renderOverview();
  }

  function renderHeader(rawId, opts = {}) {
    const total = GOLD_EDITIONS.length;
    const id = ((rawId - 1) % total + total) % total + 1;
    state.h = id;
    const meta = GOLD_EDITIONS[id - 1];
    document.body.setAttribute('data-active-header', String(id));
    if (opts.updateHash !== false) history.replaceState(null, '', '#h=' + String(id).padStart(2, '0'));

    if (headerPrinter) { headerPrinter.destroy(); headerPrinter = null; }
    closeSheets();

    const mIco = state.mode === 'dark' ? ICO.sun : ICO.moon;
    const { count, sum, remain, pct } = cartStats();
    const padCnt = String(count).padStart(2, '0');
    const curFil = AURAS[state.filIdx] || AURAS[0];
    const circ = 2 * Math.PI * 10;
    const dashOff = (circ * (1 - pct / 100)).toFixed(1);
    const orbsHTML = AURAS.map((a, idx) =>
      `<button type="button" class="fil-orb ${idx === state.filIdx ? 'is-active' : ''}" data-pick-fil="${idx}" title="3D-Filament: ${a.name}" style="background:${a.hex};"></button>`
    ).join('');

    const navDefault = `
      <nav class="g-nav h26-desk" data-g-nav>
        <span class="g-lens"></span>
        <button type="button" class="g-a" data-mega="shop">Shop ${ICO.chev}</button>
        <button type="button" class="g-a" data-mega="advent">Advent &amp; 3D ${ICO.chev}</button>
        <a href="./3d-designer.html" class="g-a g-a--dark">${ICO.cube}3D-Designer</a>
        <button type="button" class="g-a" data-open-3d>Bambu X2D</button>
        <button type="button" class="g-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
      </nav>`;

    const actsDefault = `
      <div style="display:flex;align-items:center;gap:0.18rem;">
        <button type="button" class="g-ico" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
        <button type="button" class="g-ico ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
        <button type="button" class="g-ico h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
        <button type="button" class="g-cart-mag" data-open-cart>${ICO.bag}<span>Korb</span><span class="g-cart-cnt" data-c-cnt>${count}</span></button>
        <button type="button" class="g-ico h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
      </div>`;

    let html = '';

    switch (id) {
      case 1: /* 6.01: FLOATING LIQUID-GOLD CAPSULE */
        html = `
          <div class="gm01-wrap h26-in">
            <header class="gm01-bar g26-metal">
              <div style="display:flex;align-items:center;gap:0.65rem;">
                <button type="button" class="g-jewel" data-open-3d title="360° 3D-Atelier öffnen"><canvas id="hdr-webgl-printer"></canvas></button>
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span><span class="h26-pulse"></span>Gold Atelier · 0,08 mm</span></a>
              </div>
              ${navDefault}
              ${actsDefault}
            </header>
          </div>`;
        break;

      case 2: /* 6.02: GOLD × KINETIC COREXY PRINTHEAD */
        html = `
          <header class="gm02-hdr g26-metal h26-in" id="gm02-hdr">
            <div class="gm02-track-bg" aria-hidden="true"></div>
            <div class="gm02-ruler" aria-hidden="true"></div>
            <div class="gm02-rail" aria-hidden="true"></div>
            <div class="gm02-carriage" id="gm02-carriage">${CARRIAGE_SVG}</div>
            <div class="gm02-trail" id="gm02-trail" aria-hidden="true"></div>
            <div class="gm02-in">
              <div style="display:flex;align-items:center;gap:0.65rem;">
                <button type="button" class="g-jewel" style="width:50px;height:50px;border-radius:12px;" data-open-3d title="360° Bambu X2D"><canvas id="hdr-webgl-printer"></canvas></button>
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span>CoreXY Gold · 0,08 mm</span></a>
              </div>
              <nav class="g-nav h26-desk" id="gm02-nav">
                <button type="button" class="g-a" data-g-link data-mega="shop">Shop</button>
                <button type="button" class="g-a" data-g-link data-mega="advent">Advent &amp; 3D</button>
                <a href="./3d-designer.html" class="g-a g-a--dark is-hot" data-g-link>${ICO.cube}3D-Designer</a>
                <button type="button" class="g-a" data-g-link data-open-3d>Atelier X2D</button>
                <button type="button" class="g-a" data-g-link data-mega="custom">Wunschmaß</button>
              </nav>
              <div style="display:flex;align-items:center;gap:0.35rem;">
                <span class="gm02-x h26-desk" id="gm02-x">X 128.0 MM</span>
                ${actsDefault}
              </div>
            </div>
          </header>`;
        break;

      case 3: /* 6.03: TRIPLE GOLD ISLANDS */
        html = `
          <div class="gm03-wrap h26-in">
            <div class="gm03-isl gm03-isl--brand g26-metal">
              <button type="button" class="g-jewel" style="width:50px;height:50px;" data-open-3d title="360° Studio"><canvas id="hdr-webgl-printer"></canvas></button>
              <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span>0,08 mm Gold</span></a>
            </div>
            <div class="gm03-isl gm03-isl--nav g26-metal h26-desk">${navDefault}</div>
            <div class="gm03-isl gm03-isl--act g26-metal">${actsDefault}</div>
          </div>`;
        break;

      case 4: /* 6.04: DUAL-TONE GOLD / OBSIDIAN DIAGONAL SPLIT */
        html = `
          <div class="gm04-wrap h26-in">
            <header class="gm04-bar">
              <div class="gm04-left">
                <button type="button" class="g-jewel" style="width:52px;height:52px;border-radius:13px;" data-open-3d title="360° X2D"><canvas id="hdr-webgl-printer"></canvas></button>
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span>Gold × Carbon</span></a>
              </div>
              <div class="gm04-right">
                <nav class="g-nav h26-desk" data-g-nav>
                  <span class="g-lens" style="background:rgba(237,217,168,0.16);"></span>
                  <button type="button" class="g-a" style="color:inherit;" data-mega="shop">Shop ${ICO.chev}</button>
                  <button type="button" class="g-a" style="color:inherit;" data-mega="advent">Advent &amp; 3D ${ICO.chev}</button>
                  <a href="./3d-designer.html" class="g-a" style="opacity:1;background:linear-gradient(135deg,#f6e7c4,#c8a45d);color:#14110b;">${ICO.cube}3D-Designer</a>
                  <button type="button" class="g-a" style="color:inherit;" data-mega="custom">Wunschmaß ${ICO.chev}</button>
                </nav>
                <div style="display:flex;align-items:center;gap:0.2rem;margin-left:auto;">
                  <button type="button" class="g-ico" style="color:inherit;" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
                  <button type="button" class="g-ico ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
                  <button type="button" class="g-ico h26-sm-hide" style="color:inherit;" data-toggle-mode title="Dark / Light">${mIco}</button>
                  <button type="button" class="g-cart-mag" data-open-cart>${ICO.bag}<span>Korb</span><span class="g-cart-cnt" data-c-cnt>${count}</span></button>
                  <button type="button" class="g-ico h26-mob" style="color:inherit;" data-open-mob aria-label="Menü">${ICO.menu}</button>
                </div>
              </div>
            </header>
          </div>`;
        break;

      case 5: /* 6.05: FROSTED CHAMPAGNE GLASS */
        html = `
          <div class="gm05-wrap h26-in">
            <header class="gm05-bar">
              <div style="display:flex;align-items:center;gap:0.65rem;">
                <button type="button" class="g-jewel" data-open-3d title="360° Studio"><canvas id="hdr-webgl-printer"></canvas></button>
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span>Frosted Champagne</span></a>
              </div>
              <nav class="g-nav h26-desk" data-g-nav>
                <span class="g-lens" style="background:rgba(20,16,8,0.1);"></span>
                <button type="button" class="g-a" data-mega="shop">Shop ${ICO.chev}</button>
                <button type="button" class="g-a" data-mega="advent">Advent &amp; 3D ${ICO.chev}</button>
                <a href="./3d-designer.html" class="g-a" style="opacity:1;background:#141008;color:#f7e9c7;">${ICO.cube}3D-Designer</a>
                <button type="button" class="g-a" data-open-3d>Bambu X2D</button>
                <button type="button" class="g-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
              </nav>
              ${actsDefault}
            </header>
          </div>`;
        break;

      case 6: /* 6.06: SCULPTED GOLD CENTER-MEDALLION */
        html = `
          <div class="gm06-wrap h26-in">
            <header class="gm06-bar g26-metal">
              <div style="display:flex;align-items:center;gap:1.1rem;">
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span>Atelier 3D</span></a>
                <nav class="g-nav h26-desk" data-g-nav>
                  <span class="g-lens"></span>
                  <button type="button" class="g-a" data-mega="shop">Shop ${ICO.chev}</button>
                  <button type="button" class="g-a" data-mega="advent">Advent ${ICO.chev}</button>
                  <a href="./3d-designer.html" class="g-a g-a--dark">${ICO.cube}3D-Studio</a>
                </nav>
              </div>
              <button type="button" class="gm06-medallion" data-open-3d title="3D-Skulptur · Klick für 360°-Atelier">
                <canvas id="hdr-webgl-printer"></canvas>
              </button>
              <div style="display:flex;align-items:center;justify-content:flex-end;gap:0.2rem;">
                <nav class="g-nav h26-desk" data-g-nav style="margin-right:0.25rem;">
                  <span class="g-lens"></span>
                  <button type="button" class="g-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
                  <a href="#ideen-30" class="g-a">30 Ideen</a>
                </nav>
                <button type="button" class="g-ico" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
                <button type="button" class="g-ico ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
                <button type="button" class="g-ico h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
                <button type="button" class="g-cart-mag" data-open-cart>${ICO.bag}<span class="g-cart-cnt" data-c-cnt>${count}</span></button>
                <button type="button" class="g-ico h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
              </div>
            </header>
          </div>`;
        break;

      case 7: /* 6.07: GOLD BENTO HARDWARE TILES */
        html = `
          <header class="gm07-grid h26-in">
            <button type="button" class="gm07-tile gm07-cam" data-open-3d title="360° WebGL2 X2D">
              <span class="h26-pulse" style="position:absolute;top:7px;right:7px;z-index:3;"></span>
              <canvas id="hdr-webgl-printer"></canvas>
            </button>
            <a href="./startseite.html" class="gm07-tile g26-metal" style="display:flex;flex-direction:column;justify-content:flex-end;padding:0.42rem 0.72rem;text-decoration:none;">
              <span class="gm07-lbl">GOLD//ATELIER</span>
              <strong style="font-family:'Cormorant Garamond',serif;font-size:1.54rem;font-weight:700;line-height:1;">Jenny’s 3D</strong>
              <small id="bento-ticker" class="mono" style="font-size:0.59rem;font-weight:700;opacity:0.74;margin-top:2px;">0,08 mm · Markenfrei</small>
            </a>
            <div class="gm07-tile g26-metal gm07-cmd">
              <div class="gm07-inp-row">
                <span style="display:inline-flex;opacity:0.75;">${ICO.search}</span>
                <input type="search" data-inline-search placeholder="Suche Advent, Adventskranz, Vase, Carbon, X2D…" autocomplete="off" />
                <span class="mono" style="font-size:0.58rem;opacity:0.6;">⌘K</span>
              </div>
              <div class="gm07-tabs">
                <button type="button" class="gm07-tab" data-mega="shop">Shop</button>
                <button type="button" class="gm07-tab" data-mega="advent">Advent</button>
                <a href="./3d-designer.html" class="gm07-tab gm07-tab--hot">${ICO.cube}3D-Designer</a>
                <button type="button" class="gm07-tab" data-mega="custom">Wunschmaß</button>
                <a href="#ideen-30" class="gm07-tab">30 Ideen</a>
              </div>
            </div>
            <div class="gm07-tile g26-metal gm07-fil-hide" style="display:flex;flex-direction:column;justify-content:flex-end;padding:0.42rem 0.62rem;gap:4px;">
              <span class="gm07-lbl">FILAMENT</span>
              <div class="mono" id="bento-fil-lbl" style="font-size:0.6rem;font-weight:800;">${curFil.short}</div>
              <div class="fil-orbs" style="padding:3px 7px;justify-content:space-between;">${orbsHTML}</div>
            </div>
            <div class="gm07-tile gm07-cart-tile">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                <button type="button" data-open-cart style="border:0;background:transparent;padding:0;color:#fff;text-align:left;cursor:pointer;">
                  <strong class="mono" style="display:block;font-size:0.84rem;">KORB · <span data-c-cnt>${count}</span> (<span data-c-sum>${sum} €</span>)</strong>
                  <small data-c-rem style="font-size:0.62rem;opacity:0.9;">${remain === 0 ? 'Gratis-Versand!' : `Noch ${remain} € → Gratis`}</small>
                </button>
                <div style="display:inline-flex;gap:1px;">
                  <button type="button" class="g-ico" style="color:#fff;width:27px;height:27px;" data-toggle-season title="Weihnacht">${ICO.snow}</button>
                  <button type="button" class="g-ico" style="color:#fff;width:27px;height:27px;" data-toggle-mode title="Dark / Light">${mIco}</button>
                  <button type="button" class="g-ico h26-mob" style="color:#fff;width:27px;height:27px;" data-open-mob aria-label="Menü">${ICO.menu}</button>
                </div>
              </div>
              <div style="height:4px;border-radius:999px;background:rgba(255,255,255,0.24);overflow:hidden;">
                <div data-c-pct style="height:100%;width:${pct}%;background:#f8ecd0;transition:width 0.3s ease;"></div>
              </div>
            </div>
          </header>`;
        break;

      case 8: /* 6.08: GOLD DYNAMIC NOTCH */
        html = `
          <div class="gm08-wrap h26-in">
            <header class="gm08-notch g26-metal">
              <button type="button" class="g-jewel" style="width:46px;height:46px;border-radius:14px;" data-open-3d title="360° X2D"><canvas id="hdr-webgl-printer"></canvas></button>
              <a href="./startseite.html" style="text-decoration:none;color:inherit;font-family:'Cormorant Garamond',serif;font-size:1.45rem;font-weight:700;padding:0 4px;white-space:nowrap;">Jenny’s</a>
              <span class="gm08-sep h26-desk"></span>
              <nav class="g-nav h26-desk" data-g-nav>
                <span class="g-lens"></span>
                <button type="button" class="g-a" style="padding:0 0.65rem;font-size:0.76rem;" data-mega="shop">Shop</button>
                <button type="button" class="g-a" style="padding:0 0.65rem;font-size:0.76rem;" data-mega="advent">Advent</button>
                <a href="./3d-designer.html" class="g-a g-a--dark" style="height:32px;padding:0 0.72rem;font-size:0.74rem;">${ICO.cube}3D-Studio</a>
                <button type="button" class="g-a" style="padding:0 0.65rem;font-size:0.76rem;" data-mega="custom">Wunschmaß</button>
              </nav>
              <span class="gm08-sep"></span>
              <button type="button" class="g-ico" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
              <button type="button" class="g-ico ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
              <button type="button" class="g-ico h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              <button type="button" class="g-cart-mag" style="height:36px;" data-open-cart>${ICO.bag}<span class="g-cart-cnt" data-c-cnt>${count}</span></button>
              <button type="button" class="g-ico h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </header>
          </div>`;
        break;

      case 9: /* 6.09: SWISS GOLD GRID (0PX BAUHAUS / RIMOWA) */
        html = `
          <header class="gm09-bar g26-metal h26-in">
            <button type="button" class="gm09-cell gm09-cell--cam" data-open-3d title="360° X2D"><canvas id="hdr-webgl-printer"></canvas></button>
            <a href="./startseite.html" class="gm09-cell gm09-cell--brand">
              <strong>JENNY’S 3D</strong>
              <small>GOLD MONOLITH // 0.08 MM</small>
            </a>
            <button type="button" class="gm09-cell h26-desk" data-mega="shop">Shop</button>
            <button type="button" class="gm09-cell h26-desk" data-mega="advent">Advent</button>
            <a href="./3d-designer.html" class="gm09-cell h26-desk" style="background:rgba(20,17,11,0.1);">3D-Designer ↗</a>
            <button type="button" class="gm09-cell h26-desk" data-mega="custom">Wunschmaß</button>
            <button type="button" class="gm09-cell gm09-cell--ico" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
            <button type="button" class="gm09-cell gm09-cell--ico h26-sm-hide" data-toggle-season title="Weihnacht">${ICO.snow}</button>
            <button type="button" class="gm09-cell gm09-cell--ico h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
            <button type="button" class="gm09-cell gm09-cell--cart" data-open-cart>KORB (<span data-c-pad>${padCnt}</span>)</button>
            <button type="button" class="gm09-cell gm09-cell--ico h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
          </header>`;
        break;

      case 10: /* 6.10: PEARL-SILK & GOLD TRIM */
        html = `
          <div class="gm10-wrap h26-in">
            <header class="gm10-bar">
              <div style="display:flex;align-items:center;gap:0.65rem;">
                <button type="button" class="g-jewel" data-open-3d title="360° Studio"><canvas id="hdr-webgl-printer"></canvas></button>
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span style="color:#8c6720;opacity:1;">Pearl &amp; Gold · 0,08 mm</span></a>
              </div>
              <nav class="g-nav h26-desk" data-g-nav>
                <span class="g-lens" style="background:rgba(200,164,93,0.18);"></span>
                <button type="button" class="g-a" data-mega="shop">Shop ${ICO.chev}</button>
                <button type="button" class="g-a" data-mega="advent">Advent &amp; 3D ${ICO.chev}</button>
                <a href="./3d-designer.html" class="g-a gm10-badge">${ICO.cube}3D-Designer</a>
                <button type="button" class="g-a" data-open-3d>Bambu X2D</button>
                <button type="button" class="g-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
              </nav>
              ${actsDefault}
            </header>
          </div>`;
        break;

      case 11: /* 6.11: GOLD COMMAND BAR (LIVE-SUCHE + VERSANDRING + LASER) */
        html = `
          <div class="gm11-wrap h26-in">
            <header class="gm11-bar g26-metal">
              <div style="display:flex;align-items:center;gap:0.55rem;">
                <button type="button" class="g-jewel" style="width:50px;height:50px;border-radius:13px;" data-open-3d title="360° X2D"><canvas id="hdr-webgl-printer"></canvas></button>
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span>Gold Live-Shop</span></a>
              </div>
              <div class="gm11-search h26-sm-hide">
                <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);opacity:0.75;display:inline-flex;pointer-events:none;">${ICO.search}</span>
                <input type="search" data-inline-search placeholder="Advent, Vase, LED, Carbon…" autocomplete="off" />
                <span class="mono" style="position:absolute;right:11px;top:50%;transform:translateY(-50%);font-size:0.58rem;opacity:0.58;">⌘K</span>
              </div>
              <nav class="g-nav h26-desk" data-g-nav>
                <span class="g-lens"></span>
                <button type="button" class="g-a" data-mega="shop">Shop ${ICO.chev}</button>
                <button type="button" class="g-a" data-mega="advent">Advent ${ICO.chev}</button>
                <a href="./3d-designer.html" class="g-a g-a--dark">${ICO.cube}3D-Designer</a>
                <button type="button" class="g-a" data-mega="custom">Wunschmaß</button>
              </nav>
              <div style="display:flex;align-items:center;gap:0.18rem;">
                <button type="button" class="g-ico ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
                <button type="button" class="g-ico h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
                <button type="button" class="g-cart-mag" style="padding:0 0.85rem 0 0.36rem;" data-open-cart title="Gratis-Versand ab 120 €">
                  <svg style="width:25px;height:25px;transform:rotate(-90deg);" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.4"/>
                    <circle cx="12" cy="12" r="10" fill="none" stroke="#f8ecd0" stroke-width="2.4" stroke-linecap="round" data-ship-ring stroke-dasharray="${circ}" stroke-dashoffset="${dashOff}"/>
                  </svg>
                  <span data-c-cnt>${count}</span>
                </button>
                <button type="button" class="g-ico h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
              </div>
              <div class="gm11-laser" id="gm11-laser" aria-hidden="true"></div>
            </header>
          </div>`;
        break;

      case 12: /* 6.12: HAUTE-COUTURE GOLD + FILAMENT-DIAL + LIVE LAYER BADGE */
      default:
        html = `
          <div class="gm12-wrap h26-in">
            <header class="gm12-bar g26-metal">
              <div style="display:flex;align-items:center;gap:0.6rem;">
                <button type="button" class="g-jewel" data-open-3d title="360° Studio"><canvas id="hdr-webgl-printer"></canvas></button>
                <a href="./startseite.html" class="g-brand"><strong>Jenny’s</strong><span id="gm12-fil-sub">${curFil.name}</span></a>
                <div class="gm12-dial h26-sm-hide" title="3D-Filament live wechseln">${orbsHTML}</div>
              </div>
              <nav class="g-nav h26-desk" data-g-nav>
                <span class="g-lens"></span>
                <button type="button" class="g-a" data-mega="shop">Shop ${ICO.chev}</button>
                <button type="button" class="g-a" data-mega="advent">Advent ${ICO.chev}</button>
                <a href="./3d-designer.html" class="g-a g-a--dark">${ICO.cube}3D-Designer</a>
                <button type="button" class="g-a" data-mega="custom">Wunschmaß</button>
              </nav>
              <div style="display:flex;align-items:center;gap:0.25rem;">
                <span class="gm12-layer h26-desk" id="gm12-layer">S.064 / 120</span>
                <button type="button" class="g-ico" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
                <button type="button" class="g-ico h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
                <button type="button" class="g-cart-mag" data-open-cart>${ICO.bag}<span>Korb</span><span class="g-cart-cnt" data-c-cnt>${count}</span></button>
                <button type="button" class="g-ico h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
              </div>
            </header>
          </div>`;
        break;
    }

    mount.innerHTML = html;

    const pCanvas = document.getElementById('hdr-webgl-printer');
    if (pCanvas && window.J3DHeaderPrinter) {
      headerPrinter = new window.J3DHeaderPrinter.WebGLPrinter3D(pCanvas, {
        interactive: false,
        viewMode: meta.mode,
        dist: meta.dist,
        yaw: meta.mode === 'sculpture' ? -0.25 : -0.46,
        pitch: meta.mode === 'sculpture' ? 0.24 : 0.26
      });
      headerPrinter.shape = state.shape;
      headerPrinter.filIdx = state.filIdx;
    }

    bindHeader();
    initGoldSheen();
    initGoldLens();
    if (id === 2) initKineticGold();
    updateClock();
    updateDock();
  }

  function stepHeader(delta) {
    renderHeader(state.h + delta);
    const m = GOLD_EDITIONS[state.h - 1];
    toast(`6.${String(m.id).padStart(2, '0')} · ${m.name}`);
  }

  /* Pointer-Following Metallic Gold Specular Sheen */
  function initGoldSheen() {
    mount.querySelectorAll('.g26-metal').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  /* Spring-Gliding Hover Lens */
  function initGoldLens() {
    mount.querySelectorAll('[data-g-nav]').forEach((nav) => {
      const lens = nav.querySelector('.g-lens');
      const links = nav.querySelectorAll('.g-a:not(.g-a--dark):not(.gm10-badge)');
      if (!lens || !links.length) return;
      links.forEach((a) => a.addEventListener('mouseenter', () => {
        const nr = nav.getBoundingClientRect();
        const er = a.getBoundingClientRect();
        lens.style.left = (er.left - nr.left) + 'px';
        lens.style.width = er.width + 'px';
        lens.style.opacity = '1';
      }));
      nav.addEventListener('mouseleave', () => { lens.style.opacity = '0'; });
    });
  }

  /* Style 6.02: Kinetic CoreXY Printhead over Gold Bar */
  function initKineticGold() {
    const hdr = document.getElementById('gm02-hdr');
    const links = mount.querySelectorAll('[data-g-link]');
    if (!hdr || !links.length) return;
    const focus = (el) => {
      const r = el.getBoundingClientRect();
      gantry.targetX = r.left + r.width * 0.5;
      gantry.lineX = r.left;
      gantry.lineW = r.width;
    };
    const hot = mount.querySelector('.is-hot') || links[2] || links[0];
    if (hot) {
      const r = hot.getBoundingClientRect();
      gantry.x = r.left + r.width * 0.5;
      focus(hot);
    }
    links.forEach((el) => el.addEventListener('mouseenter', () => { gantry.hovering = true; focus(el); }));
    hdr.addEventListener('mouseleave', () => { gantry.hovering = false; });
  }

  function stepKineticGold() {
    if (state.h !== 2) return;
    const car = document.getElementById('gm02-carriage');
    const trail = document.getElementById('gm02-trail');
    const xEl = document.getElementById('gm02-x');
    const nav = document.getElementById('gm02-nav');
    if (!car || !trail) return;
    if (!gantry.hovering && nav && nav.offsetWidth > 0) {
      gantry.phase += 0.015;
      const nr = nav.getBoundingClientRect();
      const s = Math.sin(gantry.phase) * 0.5 + 0.5;
      gantry.targetX = nr.left + 26 + s * Math.max(40, nr.width - 52);
      gantry.lineX = gantry.targetX - 48;
      gantry.lineW = 96;
    }
    gantry.x += (gantry.targetX - gantry.x) * 0.14;
    car.style.transform = `translate3d(${(gantry.x - 22).toFixed(1)}px, 0, 0)`;
    trail.style.transform = `translate3d(${Math.max(0, gantry.lineX).toFixed(1)}px, 0, 0)`;
    trail.style.width = `${Math.max(40, gantry.lineW).toFixed(0)}px`;
    if (xEl) {
      const mm = Math.max(0, Math.min(256, (gantry.x / Math.max(1, window.innerWidth)) * 256));
      xEl.textContent = `X ${mm.toFixed(1).padStart(5, '0')} MM`;
    }
  }

  function setFilament(idx) {
    state.filIdx = idx;
    const a = AURAS[idx];
    if (headerPrinter) headerPrinter.filIdx = idx;
    if (sheetPrinter) sheetPrinter.filIdx = idx;
    document.querySelectorAll('[data-pick-fil]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-pick-fil')) === idx);
    });
    const fl = document.getElementById('bento-fil-lbl');
    if (fl) fl.textContent = a.short;
    const s12 = document.getElementById('gm12-fil-sub');
    if (s12) s12.textContent = a.name;
    toast('3D-Filament: ' + a.name);
  }

  function bindHeader() {
    mount.querySelectorAll('[data-mega]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); openMega(b.getAttribute('data-mega')); }));
    mount.querySelectorAll('[data-open-spot]').forEach((b) => b.addEventListener('click', openSpot));
    mount.querySelectorAll('[data-open-3d]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggle3DSheet(); }));
    mount.querySelectorAll('[data-toggle-season]').forEach((b) => b.addEventListener('click', toggleSeason));
    mount.querySelectorAll('[data-toggle-mode]').forEach((b) => b.addEventListener('click', toggleMode));
    mount.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openDrawer('drw-cart')));
    mount.querySelectorAll('[data-open-mob]').forEach((b) => b.addEventListener('click', () => openDrawer('drw-mob')));
    mount.querySelectorAll('[data-pick-fil]').forEach((b) => b.addEventListener('click', () => setFilament(Number(b.getAttribute('data-pick-fil')))));
    mount.querySelectorAll('[data-inline-search]').forEach((inp) => {
      inp.addEventListener('focus', () => openInlineSearch(inp.value));
      inp.addEventListener('input', () => openInlineSearch(inp.value));
    });
  }

  /* 12-Edition Overview Popover */
  const ovEl = document.getElementById('h26-overview');
  const ovGrid = document.getElementById('h26-ov-grid');
  function toggleOverview(force) {
    const open = typeof force === 'boolean' ? force : !ovEl.classList.contains('is-open');
    ovEl.classList.toggle('is-open', open);
    if (open) renderOverview();
  }
  function renderOverview() {
    if (!ovGrid) return;
    ovGrid.innerHTML = GOLD_EDITIONS.map((s) => {
      const code = `6.${String(s.id).padStart(2, '0')}`;
      const active = s.id === state.h ? 'is-active' : '';
      const star = state.starredHeaders.has(s.id) ? '★' : '';
      return `
        <button type="button" class="h26-ov-card ${active}" data-ov-pick="${s.id}">
          <span class="h26-ov-head"><span>${code}</span><span style="color:#f44a98;">${star}</span></span>
          <strong>${s.name}</strong>
          <small>${s.tag.replace(/^6\.\d+\s*·\s*/, '')}</small>
        </button>`;
    }).join('');
    ovGrid.querySelectorAll('[data-ov-pick]').forEach((b) => b.addEventListener('click', () => {
      renderHeader(Number(b.getAttribute('data-ov-pick')));
      toggleOverview(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
  }

  function toggleStarCurrent() {
    const id = state.h;
    const m = GOLD_EDITIONS[id - 1];
    if (state.starredHeaders.has(id)) {
      state.starredHeaders.delete(id);
      toast(`Entfernt: 6.${String(id).padStart(2, '0')} ${m.name}`);
    } else {
      state.starredHeaders.add(id);
      toast(`★ Gemerkt: 6.${String(id).padStart(2, '0')} ${m.name}`);
    }
    updateDock();
  }

  document.getElementById('h26-prev').addEventListener('click', () => stepHeader(-1));
  document.getElementById('h26-next').addEventListener('click', () => stepHeader(1));
  document.getElementById('h26-ov-toggle').addEventListener('click', (e) => { e.stopPropagation(); toggleOverview(); });
  document.getElementById('h26-ov-btn').addEventListener('click', (e) => { e.stopPropagation(); toggleOverview(); });
  document.getElementById('h26-ov-close').addEventListener('click', () => toggleOverview(false));
  document.getElementById('h26-star-h').addEventListener('click', toggleStarCurrent);
  document.getElementById('h26-dock-mode').addEventListener('click', toggleMode);
  document.getElementById('h26-copy-fav').addEventListener('click', () => {
    const pickedH = Array.from(state.starredHeaders).sort((a, b) => a - b).map((id) => {
      const m = GOLD_EDITIONS[id - 1];
      return `Gold ${`6.${String(m.id).padStart(2, '0')}`}: ${m.name}`;
    });
    const pickedI = Array.from(state.favs);
    const cur = GOLD_EDITIONS[state.h - 1];
    const lines = pickedH.length || pickedI.length ? [...pickedH, ...pickedI] : [`Gold 6.${String(cur.id).padStart(2, '0')}: ${cur.name}`];
    navigator.clipboard?.writeText('Meine Gold-Header-Favoriten:\n- ' + lines.join('\n- '))
      .then(() => toast('Favoriten kopiert — einfach im Chat einfügen!'), () => toast('Auswahl bereit'));
  });

  window.addEventListener('pointermove', (e) => {
    if (!headerPrinter) return;
    headerPrinter.setParallax(
      (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    );
  }, { passive: true });

  /* Sheets, Spotlight & Drawers */
  const megaEl = document.getElementById('mega26-sheet');
  const sheet3D = document.getElementById('sheet-3d');
  const inlinePop = document.getElementById('inline-sr-pop');
  let openMegaKey = null;

  function closeSheets() {
    megaEl.classList.remove('is-open');
    sheet3D.classList.remove('is-open');
    inlinePop.classList.remove('is-open');
    openMegaKey = null;
  }

  function openMega(key) {
    if (openMegaKey === key && megaEl.classList.contains('is-open')) { closeSheets(); return; }
    closeSheets();
    openMegaKey = key;
    const data = MEGA_CONTENT[key];
    document.getElementById('mega26-eyebrow').textContent = data.eyebrow;
    document.getElementById('mega26-links').innerHTML = data.links.map(([t, s, pid]) =>
      `<button type="button" class="mega26-link" data-m-add="${pid}"><strong>${t}</strong><small>${s}</small></button>`
    ).join('');
    document.getElementById('mega26-visuals').innerHTML = data.photos.map((ph) => `
      <button type="button" class="mega26-photo" data-m-add="${ph.id}">
        <img src="${ph.img}" alt="${ph.title}" />
        <div class="mega26-photo-meta">
          <span class="mono" style="font-size:0.62rem;letter-spacing:0.14em;color:#edd9a8;display:block;">${ph.tag}</span>
          <strong style="display:block;font-size:0.88rem;">${ph.title}</strong>
          <span class="mono" style="font-size:0.72rem;opacity:0.82;">${ph.price}</span>
        </div>
      </button>`).join('');
    megaEl.querySelectorAll('[data-m-add]').forEach((b) => b.addEventListener('click', () => { addCart(b.getAttribute('data-m-add')); closeSheets(); }));
    megaEl.classList.add('is-open');
  }

  function toggle3DSheet() {
    const was = sheet3D.classList.contains('is-open');
    closeSheets();
    if (!was) {
      sheet3D.classList.add('is-open');
      if (!sheetPrinter && window.J3DHeaderPrinter) {
        sheetPrinter = new window.J3DHeaderPrinter.WebGLPrinter3D(document.getElementById('sheet-3d-canvas'), {
          interactive: true, viewMode: 'printer', dist: 3.32, yaw: -0.48, pitch: 0.26
        });
      }
      if (sheetPrinter) { sheetPrinter.shape = state.shape; sheetPrinter.filIdx = state.filIdx; }
    }
  }

  function renderSearchHTML(q) {
    const query = (q || '').trim().toLowerCase();
    const hits = PRODUCTS.filter((p) => !query || (p.name + ' ' + p.cat).toLowerCase().includes(query)).slice(0, 5);
    return hits.length ? hits.map((p) => `
      <div class="spot-row">
        <img src="${p.img}" alt="${p.name}" />
        <div style="flex:1;min-width:0;">
          <strong style="display:block;font-size:0.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</strong>
          <small style="color:var(--h26-ink-3);font-size:0.72rem;">${p.cat}</small>
        </div>
        <span class="mono" style="font-size:0.76rem;color:var(--h26-accent);font-weight:600;">${p.price ? p.price + ' €' : 'Info'}</span>
        ${p.price ? `<button type="button" class="spot-add" data-sp-add="${p.id}">+ Korb</button>` : ''}
      </div>`).join('') : `<div style="padding:1rem;text-align:center;font-size:0.8rem;color:var(--h26-ink-3);">Keine Treffer für „${q}“.</div>`;
  }

  function openInlineSearch(q) {
    megaEl.classList.remove('is-open');
    sheet3D.classList.remove('is-open');
    inlinePop.innerHTML = `
      <div class="spot-chips" style="padding:0.2rem 0.25rem 0.5rem;">
        <button type="button" class="spot-chip" data-iq="Advent">Advent</button>
        <button type="button" class="spot-chip" data-iq="Vase">Vasen</button>
        <button type="button" class="spot-chip" data-iq="LED">LED</button>
        <button type="button" class="spot-chip" data-iq="Carbon">Carbon</button>
        <button type="button" class="spot-chip" data-iq="X2D">X2D</button>
      </div>
      <div class="spot-list" style="padding:0;">${renderSearchHTML(q)}</div>`;
    inlinePop.classList.add('is-open');
    inlinePop.querySelectorAll('[data-iq]').forEach((c) => c.addEventListener('click', (e) => {
      e.stopPropagation();
      const inp = mount.querySelector('[data-inline-search]');
      if (inp) { inp.value = c.getAttribute('data-iq'); inp.focus(); }
      openInlineSearch(c.getAttribute('data-iq'));
    }));
    inlinePop.querySelectorAll('[data-sp-add]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); addCart(b.getAttribute('data-sp-add')); }));
  }

  const spotBg = document.getElementById('spot-bg');
  const spotInp = document.getElementById('spot-inp');
  const spotList = document.getElementById('spot-list');
  function openSpot() { closeSheets(); toggleOverview(false); spotBg.classList.add('is-open'); spotInp.value = ''; updateSpot(''); setTimeout(() => spotInp.focus(), 50); }
  function closeSpot() { spotBg.classList.remove('is-open'); }
  function updateSpot(q) {
    spotList.innerHTML = renderSearchHTML(q);
    spotList.querySelectorAll('[data-sp-add]').forEach((b) => b.addEventListener('click', () => addCart(b.getAttribute('data-sp-add'))));
  }
  spotInp.addEventListener('input', () => updateSpot(spotInp.value));
  spotBg.addEventListener('click', (e) => { if (e.target === spotBg) closeSpot(); });
  document.getElementById('spot-esc').addEventListener('click', closeSpot);
  document.querySelectorAll('[data-spot-q]').forEach((c) => c.addEventListener('click', () => { spotInp.value = c.getAttribute('data-spot-q'); updateSpot(spotInp.value); spotInp.focus(); }));

  function openDrawer(id) { closeSheets(); toggleOverview(false); document.getElementById('drw-bg').classList.add('is-open'); document.getElementById(id).classList.add('is-open'); }
  function closeDrawers() { document.getElementById('drw-bg').classList.remove('is-open'); document.querySelectorAll('.drw.is-open').forEach((d) => d.classList.remove('is-open')); }
  document.getElementById('drw-bg').addEventListener('click', closeDrawers);
  document.querySelectorAll('[data-close-drw]').forEach((b) => b.addEventListener('click', closeDrawers));
  document.querySelectorAll('[data-close-sheets]').forEach((b) => b.addEventListener('click', closeSheets));

  function toggleMode() {
    state.mode = state.mode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-mode', state.mode);
    renderHeader(state.h, { updateHash: false });
    toast(state.mode === 'dark' ? 'Dark · Champagner-Gold' : 'Light · Obsidian Kontrast');
  }
  function toggleSeason() {
    state.season = state.season === 'winter' ? 'off' : 'winter';
    document.documentElement.setAttribute('data-season', state.season);
    renderHeader(state.h, { updateHash: false });
    toast(state.season === 'winter' ? 'Weihnacht-Stimmung aktiviert' : 'Ganzjahres-Clean aktiv');
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#h26-header-mount') && !e.target.closest('.sheet26') && !e.target.closest('#inline-sr-pop')) closeSheets();
    if (!e.target.closest('#h26-overview') && !e.target.closest('.h26-dock')) toggleOverview(false);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); spotBg.classList.contains('is-open') ? closeSpot() : openSpot(); return; }
    if (e.key === 'Escape') { closeSheets(); closeSpot(); closeDrawers(); toggleOverview(false); return; }
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (spotBg.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepHeader(1); return; }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); stepHeader(-1); return; }
    if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggleStarCurrent(); return; }
    if (e.key.toLowerCase() === 'g') { e.preventDefault(); toggleOverview(); return; }
  });

  /* Subtle Snow Bokeh */
  const snowC = document.getElementById('home-fx-canvas');
  const snowCtx = snowC.getContext('2d');
  const flakes = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), r: 1.1 + Math.random() * 1.8, vy: 0.00035 + Math.random() * 0.00045, ph: Math.random() * 6.28, g: Math.random() < 0.45 }));
  function drawSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    if (snowC.width !== Math.round(w * dpr) || snowC.height !== Math.round(h * dpr)) { snowC.width = Math.round(w * dpr); snowC.height = Math.round(h * dpr); }
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    snowCtx.clearRect(0, 0, w, h);
    if (state.season !== 'winter') return;
    flakes.forEach((f) => {
      f.y += f.vy; f.ph += 0.014; f.x += Math.sin(f.ph) * 0.00018;
      if (f.y > 1.03) { f.y = -0.02; f.x = Math.random(); }
      const gr = snowCtx.createRadialGradient(f.x * w, f.y * h, 0, f.x * w, f.y * h, f.r * 2.5);
      gr.addColorStop(0, f.g ? 'rgba(237,217,168,0.5)' : 'rgba(235,243,255,0.5)');
      gr.addColorStop(1, 'transparent');
      snowCtx.fillStyle = gr; snowCtx.beginPath(); snowCtx.arc(f.x * w, f.y * h, f.r * 2.5, 0, Math.PI * 2); snowCtx.fill();
    });
  }

  let tickerStep = 0;
  function updateClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const timeOnly = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    const txt = `${p(now.getDate())}.${p(now.getMonth() + 1)}.${now.getFullYear()} · ${timeOnly}`;
    document.querySelectorAll('[data-clock26]').forEach((el) => { el.textContent = txt; });
    const bt = document.getElementById('bento-ticker');
    if (bt) {
      tickerStep++;
      const msgs = [`${timeOnly} · 0,08 mm`, '100 % Markenfrei', 'Bambu X2D · Live'];
      bt.textContent = msgs[Math.floor(tickerStep / 3) % msgs.length];
    }
    const xmas = new Date(now.getFullYear(), 11, 24, 23, 59, 59);
    if (now > xmas) xmas.setFullYear(xmas.getFullYear() + 1);
    const diff = Math.max(0, xmas - now);
    const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
    const full = document.getElementById('xmas-countdown-full');
    if (full) full.textContent = `${d} T · ${p(h)} Std · ${p(m)} Min · ${p(s)} Sek`;
  }
  setInterval(updateClock, 1000);

  let lastHudTick = 0;
  function loop(ts) {
    if (headerPrinter) headerPrinter.render(false);
    if (sheetPrinter) sheetPrinter.render(false);
    stepKineticGold();
    if (ts - lastHudTick > 140) {
      lastHudTick = ts;
      const pVal = Math.min(1, Math.max(0, (headerPrinter || sheetPrinter)?.progress || 0));
      const laser = document.getElementById('gm11-laser');
      if (laser) laser.style.width = Math.round(pVal * 100) + '%';
      const l12 = document.getElementById('gm12-layer');
      if (l12 && headerPrinter) l12.textContent = `S.${String(Math.max(1, Math.min(120, Math.round(pVal * 120)))).padStart(3, '0')} / 120`;
      const lbl = document.getElementById('sheet-layer-lbl');
      if (lbl && sheetPrinter && sheet3D.classList.contains('is-open')) {
        lbl.textContent = `SCHICHT ${String(Math.max(1, Math.min(120, Math.round(sheetPrinter.progress * 120)))).padStart(3, '0')} / 120`;
      }
    }
    drawSnow();
    requestAnimationFrame(loop);
  }

  /* 30 Gold-Monolith Evolution Ideas */
  const ideasGrid = document.getElementById('h26-ideas-grid');
  function toggleFav(key) {
    if (state.favs.has(key)) { state.favs.delete(key); toast('Entfernt'); }
    else { state.favs.add(key); toast('★ Gemerkt: ' + key); }
    document.getElementById('h26-fav-cnt').textContent = String(state.favs.size);
    document.getElementById('h26-star-cnt').textContent = String(state.starredHeaders.size + state.favs.size);
    renderIdeas();
  }
  function renderIdeas() {
    const q = state.ideaQ.trim().toLowerCase();
    const list = IDEAS_30.filter((it) => {
      const fk = `Idee #${String(it.id).padStart(2, '0')}: ${it.title}`;
      if (state.ideaCat === 'favs' && !state.favs.has(fk)) return false;
      if (state.ideaCat !== 'all' && state.ideaCat !== 'favs' && it.cat !== state.ideaCat) return false;
      if (q && !(it.title + ' ' + it.desc + ' ' + it.why + ' ' + it.catLabel).toLowerCase().includes(q)) return false;
      return true;
    });
    ideasGrid.innerHTML = list.length ? list.map((it) => {
      const num = String(it.id).padStart(2, '0');
      const code = `6.${String(it.live).padStart(2, '0')}`;
      const fk = `Idee #${num}: ${it.title}`;
      const on = state.favs.has(fk);
      return `
        <article class="h26-idea-card lg26">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.4rem;">
              <span class="mono" style="font-size:0.7rem;font-weight:700;color:var(--h26-accent);">#${num} · ${it.catLabel}</span>
              <span class="mono" style="font-size:0.62rem;padding:2px 7px;border-radius:999px;border:1px solid var(--h26-border);color:var(--h26-ink-3);">${it.tech}</span>
            </div>
            <h3 style="margin:0.45rem 0 0.28rem;font-size:0.9rem;font-weight:600;line-height:1.3;">${it.title}</h3>
            <p style="margin:0;font-size:0.78rem;color:var(--h26-ink-2);line-height:1.5;">${it.desc}</p>
            <div style="margin-top:0.55rem;padding-top:0.5rem;border-top:1px solid var(--h26-border);font-size:0.73rem;color:var(--h26-ink-3);">
              <strong style="color:var(--h26-accent);">Gold-Vorteil:</strong> ${it.why}
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <button type="button" data-jump-h="${it.live}" style="border:0;background:transparent;padding:0;color:var(--h26-mag);font-size:0.74rem;font-weight:600;cursor:pointer;">In Edition ${code} testen ↑</button>
            <button type="button" class="spot-chip" data-fav-k="${fk}" style="${on ? 'border-color:var(--h26-border-hi);color:var(--h26-accent);' : ''}">${on ? '★ Gemerkt' : '☆ Merken'}</button>
          </div>
        </article>`;
    }).join('') : `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--h26-ink-3);">Keine passenden Ideen.</div>`;
    ideasGrid.querySelectorAll('[data-fav-k]').forEach((b) => b.addEventListener('click', () => toggleFav(b.getAttribute('data-fav-k'))));
    ideasGrid.querySelectorAll('[data-jump-h]').forEach((b) => b.addEventListener('click', () => {
      const target = Number(b.getAttribute('data-jump-h'));
      renderHeader(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast(`6.${String(target).padStart(2, '0')} · ${GOLD_EDITIONS[target - 1].name}`);
    }));
  }

  document.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', () => addCart(b.getAttribute('data-quick-add'))));
  document.querySelectorAll('[data-3d-shape]').forEach((b) => b.addEventListener('click', () => {
    state.shape = b.getAttribute('data-3d-shape');
    if (headerPrinter) { headerPrinter.shape = state.shape; headerPrinter.progress = 0.22; }
    if (sheetPrinter) { sheetPrinter.shape = state.shape; sheetPrinter.progress = 0.22; }
    document.querySelectorAll('[data-3d-shape]').forEach((x) => x.classList.toggle('is-active', x === b));
    toast('3D-Druckobjekt: ' + b.textContent);
  }));
  document.querySelectorAll('#sheet-3d [data-pick-fil]').forEach((b) => b.addEventListener('click', () => setFilament(Number(b.getAttribute('data-pick-fil')))));
  document.querySelectorAll('[data-idea-cat]').forEach((b) => b.addEventListener('click', () => {
    state.ideaCat = b.getAttribute('data-idea-cat');
    document.querySelectorAll('[data-idea-cat]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderIdeas();
  }));
  document.getElementById('h26-idea-search').addEventListener('input', (e) => { state.ideaQ = e.target.value; renderIdeas(); });

  const hashMatch = /^#h=(\d+)$/.exec(window.location.hash);
  const startId = hashMatch ? Math.max(1, Math.min(GOLD_EDITIONS.length, Number(hashMatch[1]))) : 1;
  renderHeader(startId, { updateHash: false });
  syncCart();
  renderIdeas();
  updateClock();
  requestAnimationFrame(loop);
})();
