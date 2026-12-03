/* ==========================================================================
   Jenny's 3D Druckparadies — 4 RADICALLY DIFFERENT 2026 HEADER ARCHITECTURES
   01 Kinetic Gantry   (Header IS a CoreXY 3D Printer with moving printhead!)
   02 Couture Editorial(Parisian Luxury Serif + Zero-Gravity 3D Sculpture)
   03 Bento Matrix     (5-Tile Modular Hardware Cockpit Strip)
   04 Spatial Side-Rail(No Top Bar! Open Sky + Vertical Rail + Photo Curtain)
   ========================================================================== */

(() => {
  'use strict';

  const ICO = {
    search: '<svg class="i26" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg class="i26" viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    heart: '<svg class="i26" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9-8.8C1.7 8 3.6 5 6.8 5c1.9 0 3.3 1 5.2 3 1.9-2 3.3-3 5.2-3 3.2 0 5.1 3 3.8 6.2C19 15.5 12 20 12 20Z"/></svg>',
    snow: '<svg class="i26" viewBox="0 0 24 24"><path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5"/></svg>',
    sun: '<svg class="i26" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/></svg>',
    moon: '<svg class="i26" viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>',
    chev: '<svg class="i26 i26-sm" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    menu: '<svg class="i26" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    cube: '<svg class="i26 i26-sm" viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/></svg>',
    spark: '<svg class="i26" viewBox="0 0 24 24"><path d="M12 3v4m0 10v4M3 12h4m10 0h4m-2.8-6.2-2.8 2.8m-6.8 6.8-2.8 2.8m0-12.4 2.8 2.8m6.8 6.8 2.8 2.8"/></svg>',
    ruler: '<svg class="i26" viewBox="0 0 24 24"><path d="M4 16 16 4l4 4L8 20H4v-4Z"/><path d="m12 8 2 2m-5 1 2 2"/></svg>',
    printer: '<svg class="i26" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16M8 15h8M12 8v4"/></svg>'
  };

  /* Detailed SVG CoreXY Printhead Carriage + Brass Nozzle for Header 01 */
  const CARRIAGE_SVG = `
    <svg viewBox="0 0 44 34" aria-hidden="true">
      <defs>
        <linearGradient id="gHead" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3c465c"/>
          <stop offset="55%" stop-color="#191e2b"/>
          <stop offset="100%" stop-color="#0d1018"/>
        </linearGradient>
        <linearGradient id="gBrass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#f7e6bd"/>
          <stop offset="50%" stop-color="#c8a45d"/>
          <stop offset="100%" stop-color="#8a6522"/>
        </linearGradient>
      </defs>
      <!-- Linear Rail Steel Bearing Clamps -->
      <rect x="4" y="6" width="36" height="8" rx="2.5" fill="#c8d4e8" stroke="#ffffff" stroke-width="0.6"/>
      <rect x="8" y="8" width="28" height="4" rx="1" fill="#4f5b72"/>
      <!-- Anodized CoreXY Toolhead Body -->
      <rect x="10" y="3" width="24" height="20" rx="4" fill="url(#gHead)" stroke="rgba(237,217,168,0.68)" stroke-width="1"/>
      <!-- Glowing Champagne Status Bar -->
      <rect x="15" y="10" width="14" height="3" rx="1.5" fill="#edd9a8"/>
      <!-- Cooling Fins -->
      <line x1="16" y1="16" x2="28" y2="16" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
      <line x1="17" y1="19" x2="27" y2="19" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
      <!-- Machined Brass Nozzle Cone -->
      <polygon points="18,23 26,23 23.4,30 20.6,30" fill="url(#gBrass)"/>
      <!-- Glowing Molten Tip Spark -->
      <circle cx="22" cy="31.5" r="2.3" fill="#f44a98"/>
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

  const IDEAS_30 = [
    { id: 1, cat: 'printer', catLabel: 'Konzept 01 · Gantry', tech: 'CoreXY Rail', live: 1, title: 'Der gesamte Header IST eine fahrende CoreXY-Drucker-Schiene', desc: 'Statt einer Standard-Leiste läuft oben eine gebürstete Stahlstange mit Millimeter-Skala, auf der ein echter Druckkopf mit Messingdüse über deine Menüpunkte fährt.', why: 'Kein 0815-Balken — dein Produkt wird direkt zur Navigation!' },
    { id: 2, cat: 'printer', catLabel: 'Konzept 01 · Gantry', tech: 'Molten Trail', live: 1, title: 'Druckkopf „extrudiert“ glühende Filament-Linie unterm Hover-Link', desc: 'Fährst du über Shop, Advent oder 3D-Designer, gleitet der Druckkopf per Federphysik dorthin und zieht eine leuchtende Gold-Magenta-Spur direkt darunter.', why: 'Jeder Mauszug fühlt sich wie echter 3D-Druck an.' },
    { id: 3, cat: 'printer', catLabel: 'Konzept 01 · Gantry', tech: 'X-Koordinate', live: 1, title: 'Live X-Achsen-Koordinaten & 220 °C Düsen-Telemetrie', desc: 'Zeigt die echte Millimeter-Position (0–256 mm) des fahrenden Druckkopfs im Header in Echtzeit an.', why: 'Präzise Ingenieurskunst im Stil von Teenage Engineering & Bambu.' },
    { id: 4, cat: 'printer', catLabel: 'Konzept 02 · Couture', tech: 'Zero-G 3D', live: 2, title: 'Schwebende 3D-gedruckte Gold-Skulptur ohne Käfig in der Mitte', desc: 'Im Pariser Luxus-Header schwebt nur die rotierende 3D-Spiralvase frei im Raum auf einem Goldring, während ein kleiner Lichtfunke Schicht für Schicht aufbaut.', why: 'Pure Cartier/Dior-Ästhetik statt technischem Kasten.' },
    { id: 5, cat: 'printer', catLabel: 'Konzept 01–04', tech: '360° Studio', live: 1, title: 'Klick auf Drucker/Skulptur öffnet 360°-WebGL2-Atelierkammer', desc: 'Mit Softbox-Reflexionen, PEI-Lasergitter, gebogenem Filamentschlauch, Schichtzähler und Wechsel zwischen Vase, Stern & Adventskranz.', why: 'Kompakt im Header, Museumserlebnis auf Klick.' },

    { id: 6, cat: 'layout', catLabel: 'Konzept 02 · Couture', tech: 'Zero Pills', live: 2, title: 'Pariser Editorial-Header komplett ohne runde SaaS-Buttons', desc: 'Nur hauchfeine 0,5-px-Goldlinien, große Cormorant-Garamond-Typografie, gesperrte Versalien und ein scharfkantiger „TASCHE · 01“-Rahmen.', why: '100 % Gegenentwurf zu austauschbaren 0815-Tech-Navbars.' },
    { id: 7, cat: 'layout', catLabel: 'Konzept 03 · Bento', tech: '5-Tile Grid', live: 3, title: '5-Kachel Bento-Cockpit statt durchgehendem Balken', desc: '5 getrennte Präzisions-Kacheln: Live X2D-Kamera, Marken-Ticker, Kombi-Suche+Nav, 5-Filament-Materialmatrix und Vollhöhen-Warenkorb-Kachel.', why: 'Sieht aus wie ein modernes Hardware-Dashboard statt Webseite.' },
    { id: 8, cat: 'layout', catLabel: 'Konzept 04 · Side-Rail', tech: 'Open Sky', live: 4, title: 'Kein oberer Balken — 80 % freier Blick auf dein Hero-Kunstwerk', desc: 'Oben links schwebt nur der 3D-Drucker-Anker, oben rechts die Menü-Taste — die gesamte Navigation sitzt als schlanke 54-px-Rail am linken Rand.', why: 'Typisches Awwwards-2026-Layout für echte Design-Studios.' },
    { id: 9, cat: 'layout', catLabel: 'Konzept 04 · Side-Rail', tech: 'Photo Curtain', live: 4, title: 'Vollbild-Foto-Vorhang-Menü mit riesiger Editorial-Typografie', desc: 'Klick auf „MENÜ“ öffnet den Glas-Vorhang mit nummerierten Groß-Links (01–05), deren Hover sofort das große Atelier-Foto rechts wechselt.', why: 'Spektakulärer Luxus-Moment statt kleinem Dropdown.' },
    { id: 10, cat: 'layout', catLabel: 'Konzept 03 · Bento', tech: 'Split Cart Tile', live: 3, title: 'Warenkorb-Kachel mit Live-Summe & Gratis-Versandbalken direkt im Header', desc: 'Zeigt Artikelzahl, Euro-Summe (89 €) und den Fortschritt zur 120-€-Versandgrenze direkt sichtbar in einer eigenen Bento-Kachel.', why: 'Steigert den Warenkorbwert ohne Popups.' },

    { id: 11, cat: 'shop', catLabel: 'Shop & Suche', tech: '⌘K Spotlight', live: 1, title: 'Raycast / Apple ⌘K Foto-Spotlight-Suche', desc: 'Klick auf die Lupe (oder ⌘K) öffnet die zentrierte Glas-Suche mit Schnell-Chips (Advent, Vasen, LED, Carbon), Produktfotos & „+ Korb“.', why: 'Findet jedes Produkt in unter 1 Sekunde.' },
    { id: 12, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Cmd-Tile', live: 3, title: 'Direkt tippbare Suche verschmolzen mit Segment-Tabs', desc: 'In der Bento-Matrix (03) sitzen Suchfeld und Schnell-Kategorien als eine logische Kommando-Kachel zusammen.', why: 'Extrem schnelles Einkaufen ohne Platzverschwendung.' },
    { id: 13, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Foto-Mega', live: 1, title: '2-Spalten Foto-Mega-Sheets für Shop, Advent & Wunschmaß', desc: 'Schwebende Glas-Panels mit echten Produktfotos und 1-Klick „+ Korb“ statt trockener Linklisten.', why: 'Setzt eure 0,08-mm-Objekte sofort in Szene.' },
    { id: 14, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Filament Matrix', live: 3, title: 'Live PBR-Filament-Umschalter direkt in Kachel 04', desc: 'Ein Klick auf Gold, Magenta, Pearl, Silver oder Carbon färbt sofort Spule, Schlauch und gedruckte 3D-Vase in Kachel 01 live um.', why: 'Macht eure 5 Markenfarben spielerisch erlebbar.' },
    { id: 15, cat: 'shop', catLabel: 'Shop & Suche', tech: '3D-Designer', live: 1, title: 'Prominenter Direkt-Zugang zu eurem J3D 3D-Designer', desc: 'In jedem der 4 Konzepte als unverwechselbares Highlight eingebaut.', why: 'Leitet Besucher direkt in euren eigenen CAD-Konfigurator.' },

    { id: 16, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Spring Physics', live: 1, title: 'Echte Federphysik auf Druckkopf & 3D-Kamera', desc: 'Sanftes Beschleunigen und Abbremsen statt ruckartiger CSS-Sprünge.', why: 'Fühlt sich spürbar nach High-End-Hardware an.' },
    { id: 17, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Vertical Scroll', live: 4, title: 'Vertikale geschmolzene Gold-Magenta Scroll-Anzeige in der Side-Rail', desc: 'Zeigt beim Scrollen fließend an, wie weit man durch das Atelier gereist ist.', why: 'Dezente Orientierung ohne Ballast.' },
    { id: 18, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Slide-In Korb', live: 1, title: 'Glas-Warenkorb-Drawer mit Live-Mengen (+/−)', desc: 'Sofortiges Hinzufügen, Mengenanpassung und Versand-Fortschritt ohne Seitenwechsel.', why: 'Echtes Shop-Gefühl direkt am Header.' },
    { id: 19, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'PEI Laser Grid', live: 1, title: 'Prozedurales PEI-Bauplatten-Lasergitter + Kontaktschatten im Shader', desc: 'Der WebGL2-Shader berechnet ein feines goldenes Kalibrier-Raster und weichen Bodenschatten unter der Vase.', why: 'Photorealistische Tiefe statt flachem 3D.' },
    { id: 20, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Softbox IBL', live: 2, title: 'Prozedurale Studio-Softbox-Reflexionen auf Metall & Seide', desc: 'Titan, Chromstangen und Gold-Filament spiegeln virtuelle Studio-Lichtwände in Echtzeit.', why: 'Verhindert billige Plastik-Optik.' },

    { id: 21, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Weihnacht Icon', live: 1, title: '1-Klick Schneeflocken-Schalter für Winter / Ganzjahr', desc: 'Schaltet Schneeschimmer & Weihnachts-Ribbon blitzschnell an oder ab.', why: 'Perfekt für die Adventssaison und neutral danach.' },
    { id: 22, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Live Ticker', live: 3, title: 'Live-Uhr & Markenfrei-Ticker in Bento-Kachel 02', desc: 'Präzise Tabular-Nums-Uhrzeit und 0,08-mm-Info elegant eingebettet ohne Promo-Balken.', why: 'Volle Information ohne optischen Lärm.' },
    { id: 23, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Dark ↔ Light', live: 2, title: 'Alle 4 Konzepte perfekt in Carbon Dark & Champagne Pearl Light', desc: 'Jedes Konzept wechselt Materialien, Kontraste und Schienen-Reflexe sauber für Tag & Nacht.', why: 'Helle Tagesansicht wirkt genauso luxuriös wie Dark Mode.' },
    { id: 24, cat: 'season', catLabel: 'Zeit & Saison', tech: '3D Motive', live: 2, title: 'Vase, Kristall-Stern & Nordic Kranz im Header drucken', desc: 'Im 360°-Sheet einfach das Motiv wechseln — sofort druckt auch dein Header-Drucker bzw. die Couture-Skulptur das neue Objekt.', why: 'Saisonale Lebendigkeit auf 2026-Niveau.' },
    { id: 25, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Hairline Gold', live: 2, title: 'Feine Gold-Haarlinien als roter Faden aller 4 Konzepte', desc: 'Hält eure 5 Markenfarben auch bei völlig unterschiedlichen Layouts konsequent zusammen.', why: 'Starker Wiedererkennungswert.' },

    { id: 26, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Zero Deps', live: 1, title: 'Kein 700-KB Three.js nötig — pure ~12 KB WebGL2 Engine', desc: 'Startet verzögerungsfrei in Millisekunden.', why: 'Blitzschnell auf Desktop & Smartphone.' },
    { id: 27, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Smart Shift', live: 4, title: 'Automatisches Layout-Einrücken für die Side-Rail (Null Überlappung)', desc: 'Auf Desktop rückt die Startseite sanft um 74 px ein; auf Tablets klappt die Rail sauber weg.', why: 'Kein einziges Pixel des Hero wird verdeckt.' },
    { id: 28, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Tastatur 1–4', live: 1, title: 'Blitz-Vergleich per Tasten 1, 2, 3, 4 und ⌘K', desc: 'Wechsle sekundenschnell zwischen Gantry, Couture, Bento und Side-Rail.', why: 'Direkter A/B/C/D-Vergleich im echten Browser.' },
    { id: 29, cat: 'mobile', catLabel: 'Mobile & Speed', tech: '100 % Markenfrei', live: 3, title: 'Vertrauens- & Rechtssicherheits-Hinweis direkt integriert', desc: 'Sauber platziert im Bento-Ticker, im 360°-Sheet und im Advent-Menü.', why: 'Schafft Vertrauen ohne störende Banner.' },
    { id: 30, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Mix & Match', live: 1, title: 'Jedes Element frei kombinierbar für deine Hauptseite', desc: 'Zum Beispiel: Fahrender Druckkopf aus 01 + Editorial-Typo aus 02 + Foto-Vorhang aus 04!', why: 'Baut dir am Ende deinen 100 % einzigartigen Traum-Header.' }
  ];

  const state = {
    h: 1,
    mode: 'dark',
    season: 'winter',
    filIdx: 0,
    shape: 'vase',
    cart: [{ id: 'aura-vase', qty: 1 }],
    favs: new Set(),
    ideaCat: 'all',
    ideaQ: ''
  };

  let headerPrinter = null;
  let sheetPrinter = null;

  /* Kinetic Gantry Printhead Physics State (Concept 01) */
  const gantry = {
    x: 520,
    targetX: 520,
    lineX: 470,
    lineW: 96,
    hovering: false,
    phase: 0
  };

  const toastEl = document.getElementById('h26-toast');
  let toastT = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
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
    document.querySelectorAll('[data-c-cnt]').forEach((el) => { el.textContent = String(count); });
    document.querySelectorAll('[data-c-pad]').forEach((el) => { el.textContent = String(count).padStart(2, '0'); });
    document.querySelectorAll('[data-c-sum]').forEach((el) => { el.textContent = `${sum} €`; });
    document.querySelectorAll('[data-c-rem]').forEach((el) => { el.textContent = remain === 0 ? 'Gratis-Versand!' : `Noch ${remain} € → Gratis`; });
    document.querySelectorAll('[data-c-pct]').forEach((el) => { el.style.width = pct + '%'; });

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
     RENDER THE 4 RADICALLY DIFFERENT 2026 HEADER ARCHITECTURES
     ========================================================================== */
  const mount = document.getElementById('h26-header-mount');

  function renderHeader(id) {
    state.h = id;
    document.body.setAttribute('data-active-header', String(id));
    closeSheets();
    closeCurtain();
    const mIco = state.mode === 'dark' ? ICO.sun : ICO.moon;
    const { count, sum, remain, pct } = cartStats();
    const padCnt = String(count).padStart(2, '0');
    const curFil = AURAS[state.filIdx] || AURAS[0];
    let html = '';

    if (id === 1) {
      /* ======================================================================
         01: KINETIC COREXY GANTRY — THE ENTIRE HEADER *IS* A 3D PRINTER!
         Full-width brushed-chrome rail + real moving printhead extruding light!
         ====================================================================== */
      html = `
        <header class="gantry-hdr h26-in" id="gantry-hdr">
          <div class="gantry-ruler" aria-hidden="true"></div>
          <div class="gantry-rail" aria-hidden="true"></div>
          <div class="gantry-carriage" id="gantry-carriage">${CARRIAGE_SVG}</div>
          <div class="gantry-filament-line" id="gantry-filament-line" aria-hidden="true"></div>

          <div class="gantry-inner">
            <a href="./startseite.html" class="gantry-brand">
              <span class="gantry-brand-mark">J3D</span>
              <div class="gantry-brand-txt">
                <strong>Jenny’s 3D</strong>
                <span><span class="h26-pulse"></span>COREXY · 0,08 MM</span>
              </div>
            </a>

            <nav class="gantry-nav h26-desk" id="gantry-nav">
              <button type="button" class="gantry-link" data-gantry-link data-mega="shop"><small>01</small>Shop</button>
              <button type="button" class="gantry-link" data-gantry-link data-mega="advent"><small>02</small>Advent &amp; 3D</button>
              <a href="./3d-designer.html" class="gantry-link gantry-link--accent is-hot" data-gantry-link><small>03</small>${ICO.cube}3D-Designer</a>
              <button type="button" class="gantry-link" data-gantry-link data-open-3d><small>04</small>Atelier X2D</button>
              <button type="button" class="gantry-link" data-gantry-link data-mega="custom"><small>05</small>Wunschmaß</button>
            </nav>

            <div class="gantry-right">
              <div class="gantry-telemetry h26-desk">
                <strong id="gantry-x-read">X 128.4 MM</strong>
                <span>NOZZLE 220 °C</span>
              </div>
              <button type="button" class="gantry-cam h26-sm-hide" data-open-3d title="Bambu Lab X2D Live-Kammer · Klick für 360°">
                <canvas id="hdr-webgl-printer"></canvas>
              </button>
              <button type="button" class="ic26" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
              <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht / Neutral">${ICO.snow}</button>
              <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              <button type="button" class="gantry-cart" data-open-cart>${ICO.bag}<span>KORB [<span data-c-pad>${padCnt}</span>]</span></button>
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </div>
          </div>
        </header>`;
    } else if (id === 2) {
      /* ======================================================================
         02: COUTURE EDITORIAL — PARISIAN LUXURY (CARTIER × DIOR × VOGUE 2026)
         Zero SaaS pills! Grand Serif + Floating Zero-Gravity 3D Gold Sculpture!
         ====================================================================== */
      html = `
        <header class="couture-hdr h26-in">
          <div class="c26-inner">
            <div class="couture-left">
              <a href="./startseite.html" class="couture-brand">
                <strong>Jenny’s</strong>
                <em>Atelier 3D · 0,08 mm</em>
              </a>
              <nav class="couture-nav h26-desk">
                <button type="button" class="couture-link" data-mega="shop">Kollektion</button>
                <button type="button" class="couture-link" data-mega="advent">Advent</button>
                <a href="./3d-designer.html" class="couture-link couture-link--gold">3D-Studio</a>
              </nav>
            </div>

            <button type="button" class="couture-sculpture-btn" data-open-3d title="Freischwebende 3D-Skulptur · Klick für 360°-Atelier">
              <canvas id="hdr-webgl-printer"></canvas>
            </button>

            <div class="couture-right">
              <nav class="couture-nav h26-desk">
                <button type="button" class="couture-link" data-mega="custom">Wunschmaß</button>
                <button type="button" class="couture-link" data-open-spot>Suche</button>
              </nav>
              <div style="display:inline-flex;align-items:center;gap:0.15rem;">
                <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
                <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              </div>
              <button type="button" class="couture-bag" data-open-cart>
                <span>Tasche</span>
                <strong data-c-pad>${padCnt}</strong>
              </button>
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </div>
          </div>
        </header>`;
    } else if (id === 3) {
      /* ======================================================================
         03: BENTO MATRIX — 5-TILE MODULAR HARDWARE COCKPIT (NOTHING × PORSCHE)
         Zero continuous bar! 5 sharp luminous hardware instrument tiles!
         ====================================================================== */
      const orbs = AURAS.map((a, idx) =>
        `<button type="button" class="fil-orb ${idx === state.filIdx ? 'is-active' : ''}" data-pick-fil="${idx}" title="Filament: ${a.name}" style="background:${a.hex};"></button>`
      ).join('');
      html = `
        <header class="bento-hdr-wrap h26-in">
          <!-- TILE 01: Live WebGL2 X2D Chamber Monitor (unobstructed!) -->
          <button type="button" class="b-tile b-tile--cam" data-open-3d title="360° WebGL2 Drucker öffnen">
            <span class="b-tile-live"><span class="h26-pulse"></span></span>
            <canvas id="hdr-webgl-printer"></canvas>
          </button>

          <!-- TILE 02: Brand + Live Telemetry / Clock Ticker -->
          <a href="./startseite.html" class="b-tile b-tile--brand">
            <span class="b-tile-lbl">02//ATELIER</span>
            <strong>Jenny’s 3D</strong>
            <small id="bento-ticker" data-clock-short>0,08 mm · Markenfrei</small>
          </a>

          <!-- TILE 03: Fused Inline Live Search + Segmented Nav -->
          <div class="b-tile b-tile--cmd">
            <div class="b-cmd-top">
              <span style="color:var(--h26-accent);display:inline-flex;">${ICO.search}</span>
              <input type="search" data-inline-search placeholder="Suche Advent, Adventskranz, Vase, Carbon, X2D…" autocomplete="off" />
              <span class="mono" style="font-size:0.58rem;color:var(--h26-ink-3);">⌘K</span>
            </div>
            <div class="b-cmd-tabs">
              <button type="button" class="b-tab" data-mega="shop">Shop</button>
              <button type="button" class="b-tab" data-mega="advent">Advent</button>
              <a href="./3d-designer.html" class="b-tab b-tab--hot">${ICO.cube}3D-Designer</a>
              <button type="button" class="b-tab" data-mega="custom">Wunschmaß</button>
              <a href="#ideen-30" class="b-tab">30 Ideen</a>
            </div>
          </div>

          <!-- TILE 04: Live 5-Filament PBR Material Switcher -->
          <div class="b-tile b-tile--fil">
            <span class="b-tile-lbl">04//FILAMENT</span>
            <div class="b-fil-name" id="bento-fil-lbl">${curFil.short}</div>
            <div class="b-fil-row">${orbs}</div>
          </div>

          <!-- TILE 05: Full-Height Split Cart & Shipping Progress Tile -->
          <div class="b-tile b-tile--cart">
            <div class="b-cart-top">
              <button type="button" class="b-cart-open" data-open-cart>
                <strong>KORB · <span data-c-cnt>${count}</span> (<span data-c-sum>${sum} €</span>)</strong>
                <small data-c-rem>${remain === 0 ? 'Gratis-Versand!' : `Noch ${remain} € → Gratis`}</small>
              </button>
              <div style="display:inline-flex;gap:2px;">
                <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" style="width:28px;height:28px;min-width:28px;" data-toggle-season title="Weihnacht">${ICO.snow}</button>
                <button type="button" class="ic26" style="width:28px;height:28px;min-width:28px;" data-toggle-mode title="Dark / Light">${mIco}</button>
                <button type="button" class="ic26 h26-mob" style="width:28px;height:28px;min-width:28px;" data-open-mob aria-label="Menü">${ICO.menu}</button>
              </div>
            </div>
            <div class="b-ship-bar"><div class="b-ship-fill" data-c-pct style="width:${pct}%;"></div></div>
          </div>
        </header>`;
    } else {
      /* ======================================================================
         04: SPATIAL SIDE-RAIL — NO TOP BAR! AWWWARDS OPEN SKY + VERTICAL RAIL
         80 % open cinematic top + vertical left Studio Rail + giant Photo Curtain!
         ====================================================================== */
      html = `
        <div class="rail4-top h26-in">
          <div class="rail4-anchor lg26">
            <button type="button" class="rail4-cam" data-open-3d title="360° WebGL2 3D-Drucker öffnen">
              <canvas id="hdr-webgl-printer"></canvas>
            </button>
            <a href="./startseite.html" class="rail4-brand">
              <strong>Jenny’s</strong>
              <span>3D STUDIO</span>
            </a>
          </div>

          <div class="rail4-actions">
            <button type="button" class="ic26 lg26" style="height:44px;width:44px;border-radius:50%;" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
            <button type="button" class="cart26" style="height:44px;" data-open-cart>${ICO.bag}<span>Korb (<span data-c-cnt>${count}</span>)</span></button>
            <button type="button" class="rail4-menu-btn" data-open-curtain>
              ${ICO.menu}<span>Menü</span>
            </button>
          </div>
        </div>

        <aside class="rail4-side lg26 h26-in" aria-label="Vertikale Studio-Navigation">
          <button type="button" class="rail4-btn" data-mega="shop">${ICO.bag}<span class="rail4-tip">Online-Shop</span></button>
          <button type="button" class="rail4-btn" data-mega="advent">${ICO.spark}<span class="rail4-tip">Advent &amp; 3D-Welt</span></button>
          <a href="./3d-designer.html" class="rail4-btn rail4-btn--accent">${ICO.cube}<span class="rail4-tip">J3D 3D-Designer</span></a>
          <button type="button" class="rail4-btn" data-open-3d>${ICO.printer}<span class="rail4-tip">360° Bambu X2D</span></button>
          <button type="button" class="rail4-btn" data-mega="custom">${ICO.ruler}<span class="rail4-tip">Wunschmaß &amp; Gravur</span></button>
          <div class="rail4-scroll-track" aria-hidden="true"><div class="rail4-scroll-fill" id="rail4-scroll-fill"></div></div>
          <button type="button" class="rail4-btn ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season>${ICO.snow}<span class="rail4-tip">Weihnacht an/aus</span></button>
          <button type="button" class="rail4-btn" data-toggle-mode>${mIco}<span class="rail4-tip">Dark / Light Mode</span></button>
        </aside>`;
    }

    mount.innerHTML = html;

    /* Mount WebGL2 3D Engine in appropriate mode per concept */
    const pCanvas = document.getElementById('hdr-webgl-printer');
    if (pCanvas && window.J3DHeaderPrinter) {
      const isSculpt = id === 2;
      headerPrinter = new window.J3DHeaderPrinter.WebGLPrinter3D(pCanvas, {
        interactive: false,
        viewMode: isSculpt ? 'sculpture' : 'printer',
        dist: isSculpt ? 2.46 : 3.22,
        yaw: isSculpt ? -0.25 : -0.46,
        pitch: isSculpt ? 0.24 : 0.26
      });
      headerPrinter.shape = state.shape;
      headerPrinter.filIdx = state.filIdx;
    }

    bindHeader();
    if (id === 1) initKineticGantry();

    document.querySelectorAll('.h26-dk[data-pick-h]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-pick-h')) === id);
    });
  }

  /* ==========================================================================
     CONCEPT 01: KINETIC COREXY PRINTHEAD RAIL PHYSICS
     ========================================================================== */
  function initKineticGantry() {
    const hdr = document.getElementById('gantry-hdr');
    const links = mount.querySelectorAll('[data-gantry-link]');
    if (!hdr || !links.length) return;

    const focusLink = (el) => {
      const r = el.getBoundingClientRect();
      gantry.targetX = r.left + r.width * 0.5;
      gantry.lineX = r.left;
      gantry.lineW = r.width;
      links.forEach((l) => l.classList.toggle('is-hot', l === el));
    };

    const hot = mount.querySelector('.gantry-link.is-hot') || links[2] || links[0];
    if (hot) {
      const r = hot.getBoundingClientRect();
      gantry.x = r.left + r.width * 0.5;
      focusLink(hot);
    }

    links.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        gantry.hovering = true;
        focusLink(el);
      });
    });
    hdr.addEventListener('mouseleave', () => {
      gantry.hovering = false;
    });
  }

  function stepKineticGantry() {
    if (state.h !== 1) return;
    const car = document.getElementById('gantry-carriage');
    const line = document.getElementById('gantry-filament-line');
    const xRead = document.getElementById('gantry-x-read');
    const nav = document.getElementById('gantry-nav');
    if (!car || !line) return;

    if (!gantry.hovering && nav && nav.offsetWidth > 0) {
      /* Subtle live idle CoreXY sweep across the nav links */
      gantry.phase += 0.015;
      const nr = nav.getBoundingClientRect();
      const sweep = (Math.sin(gantry.phase) * 0.5 + 0.5);
      gantry.targetX = nr.left + 26 + sweep * Math.max(40, nr.width - 52);
      gantry.lineX = gantry.targetX - 48;
      gantry.lineW = 96;
    }

    gantry.x += (gantry.targetX - gantry.x) * 0.14;
    car.style.transform = `translate3d(${(gantry.x - 22).toFixed(1)}px, 0, 0)`;
    line.style.transform = `translate3d(${Math.max(0, gantry.lineX).toFixed(1)}px, 0, 0)`;
    line.style.width = `${Math.max(40, gantry.lineW).toFixed(0)}px`;

    if (xRead) {
      const mm = Math.max(0, Math.min(256, (gantry.x / Math.max(1, window.innerWidth)) * 256));
      xRead.textContent = `X ${mm.toFixed(1).padStart(5, '0')} MM`;
    }
  }

  function setFilament(idx) {
    state.filIdx = idx;
    const a = AURAS[idx];
    const lightSafeHex = (state.mode === 'light' && (idx === 0 || idx === 2 || idx === 3)) ? '#9a742b' : a.hex;
    document.documentElement.style.setProperty('--h26-accent', lightSafeHex);
    document.documentElement.style.setProperty('--h26-accent-rgb', a.rgb);
    if (headerPrinter) headerPrinter.filIdx = idx;
    if (sheetPrinter) sheetPrinter.filIdx = idx;
    document.querySelectorAll('[data-pick-fil]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-pick-fil')) === idx);
    });
    const fl = document.getElementById('bento-fil-lbl');
    if (fl) fl.textContent = a.short;
    toast('3D-Filament live gewechselt: ' + a.name);
  }

  function bindHeader() {
    mount.querySelectorAll('[data-mega]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); openMega(b.getAttribute('data-mega')); }));
    mount.querySelectorAll('[data-open-spot]').forEach((b) => b.addEventListener('click', openSpot));
    mount.querySelectorAll('[data-open-3d]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggle3DSheet(); }));
    mount.querySelectorAll('[data-open-curtain]').forEach((b) => b.addEventListener('click', openCurtain));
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

  /* Mouse Parallax for WebGL2 Printer */
  window.addEventListener('pointermove', (e) => {
    if (!headerPrinter) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    headerPrinter.setParallax(nx, ny);
  }, { passive: true });

  /* ==========================================================================
     CONCEPT 04: FULL-WIDTH EDITORIAL PHOTO-CURTAIN MENU
     ========================================================================== */
  const curtainEl = document.getElementById('curtain26');
  const curtainImg = document.getElementById('curtain-img');
  const curtainTag = document.getElementById('curtain-tag');
  const curtainTitle = document.getElementById('curtain-title');
  function openCurtain() { closeSheets(); curtainEl.classList.add('is-open'); }
  function closeCurtain() { curtainEl.classList.remove('is-open'); }
  document.getElementById('curtain-close').addEventListener('click', closeCurtain);
  curtainEl.addEventListener('click', (e) => { if (e.target === curtainEl) closeCurtain(); });
  curtainEl.querySelectorAll('[data-curtain-close]').forEach((a) => a.addEventListener('click', closeCurtain));
  curtainEl.querySelectorAll('[data-curtain-action]').forEach((b) => b.addEventListener('click', () => {
    closeCurtain();
    openMega(b.getAttribute('data-curtain-action'));
  }));
  curtainEl.querySelectorAll('.curtain-item').forEach((item) => {
    item.addEventListener('mouseenter', () => {
      const img = item.getAttribute('data-c-img');
      if (img && curtainImg) curtainImg.src = img;
      if (curtainTag) curtainTag.textContent = item.getAttribute('data-c-tag') || '';
      if (curtainTitle) curtainTitle.textContent = item.getAttribute('data-c-title') || '';
    });
  });

  /* ==========================================================================
     MEGA-SHEETS, 360° STUDIO SHEET, ⌘K SPOTLIGHT, DRAWERS
     ========================================================================== */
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
          interactive: true,
          viewMode: 'printer',
          dist: 3.32,
          yaw: -0.48,
          pitch: 0.26
        });
      }
      if (sheetPrinter) {
        sheetPrinter.shape = state.shape;
        sheetPrinter.filIdx = state.filIdx;
      }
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
  function openSpot() {
    closeSheets();
    closeCurtain();
    spotBg.classList.add('is-open');
    spotInp.value = '';
    updateSpot('');
    setTimeout(() => spotInp.focus(), 50);
  }
  function closeSpot() { spotBg.classList.remove('is-open'); }
  function updateSpot(q) {
    spotList.innerHTML = renderSearchHTML(q);
    spotList.querySelectorAll('[data-sp-add]').forEach((b) => b.addEventListener('click', () => addCart(b.getAttribute('data-sp-add'))));
  }
  spotInp.addEventListener('input', () => updateSpot(spotInp.value));
  spotBg.addEventListener('click', (e) => { if (e.target === spotBg) closeSpot(); });
  document.getElementById('spot-esc').addEventListener('click', closeSpot);
  document.querySelectorAll('[data-spot-q]').forEach((c) => c.addEventListener('click', () => { spotInp.value = c.getAttribute('data-spot-q'); updateSpot(spotInp.value); spotInp.focus(); }));

  function openDrawer(id) {
    closeSheets();
    closeCurtain();
    document.getElementById('drw-bg').classList.add('is-open');
    document.getElementById(id).classList.add('is-open');
  }
  function closeDrawers() {
    document.getElementById('drw-bg').classList.remove('is-open');
    document.querySelectorAll('.drw.is-open').forEach((d) => d.classList.remove('is-open'));
  }
  document.getElementById('drw-bg').addEventListener('click', closeDrawers);
  document.querySelectorAll('[data-close-drw]').forEach((b) => b.addEventListener('click', closeDrawers));
  document.querySelectorAll('[data-close-sheets]').forEach((b) => b.addEventListener('click', closeSheets));

  function toggleMode() {
    state.mode = state.mode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-mode', state.mode);
    const a = AURAS[state.filIdx];
    const lightSafeHex = (state.mode === 'light' && (state.filIdx === 0 || state.filIdx === 2 || state.filIdx === 3)) ? '#9a742b' : a.hex;
    document.documentElement.style.setProperty('--h26-accent', lightSafeHex);
    renderHeader(state.h);
    toast(state.mode === 'dark' ? 'Carbon Obsidian Dark' : 'Champagne Pearl Light');
  }
  function toggleSeason() {
    state.season = state.season === 'winter' ? 'off' : 'winter';
    document.documentElement.setAttribute('data-season', state.season);
    renderHeader(state.h);
    toast(state.season === 'winter' ? 'Weihnacht-Stimmung aktiviert' : 'Ganzjahres-Clean aktiv');
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#h26-header-mount') && !e.target.closest('.sheet26') && !e.target.closest('#inline-sr-pop')) closeSheets();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); spotBg.classList.contains('is-open') ? closeSpot() : openSpot(); return; }
    if (e.key === 'Escape') { closeSheets(); closeSpot(); closeDrawers(); closeCurtain(); return; }
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (['1', '2', '3', '4'].includes(e.key)) renderHeader(Number(e.key));
  });
  window.addEventListener('scroll', () => {
    document.body.classList.toggle('is-scrolled', window.scrollY > 24);
    const sf = document.getElementById('rail4-scroll-fill');
    if (sf) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      sf.style.height = Math.max(14, Math.min(100, (window.scrollY / maxS) * 100)) + '%';
    }
  }, { passive: true });

  /* Snow / Gold Bokeh */
  const snowC = document.getElementById('home-fx-canvas');
  const snowCtx = snowC.getContext('2d');
  const flakes = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: 1.1 + Math.random() * 2, vy: 0.00035 + Math.random() * 0.0005, ph: Math.random() * 6.28, g: Math.random() < 0.4 }));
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
      gr.addColorStop(0, f.g ? 'rgba(237,217,168,0.52)' : 'rgba(235,243,255,0.56)');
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
      const msgs = [
        `${timeOnly} · 0,08 mm`,
        '100 % Markenfrei',
        'Bambu X2D · Live'
      ];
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
    stepKineticGantry();
    if (ts - lastHudTick > 140) {
      lastHudTick = ts;
      const lbl = document.getElementById('sheet-layer-lbl');
      if (lbl && sheetPrinter && sheet3D.classList.contains('is-open')) {
        const layer = Math.max(1, Math.min(120, Math.round(sheetPrinter.progress * 120)));
        lbl.textContent = `SCHICHT ${String(layer).padStart(3, '0')} / 120`;
      }
    }
    drawSnow();
    requestAnimationFrame(loop);
  }

  /* 30 Curated Ideas */
  const ideasGrid = document.getElementById('h26-ideas-grid');
  function toggleFav(key) {
    if (state.favs.has(key)) { state.favs.delete(key); toast('Entfernt'); }
    else { state.favs.add(key); toast('Gemerkt: ' + key); }
    document.getElementById('h26-fav-cnt').textContent = String(state.favs.size);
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
              <strong style="color:var(--h26-accent);">Warum kein 0815:</strong> ${it.why}
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <button type="button" data-jump-h="${it.live}" style="border:0;background:transparent;padding:0;color:var(--h26-mag);font-size:0.74rem;font-weight:600;cursor:pointer;">In Konzept 0${it.live} testen ↑</button>
            <button type="button" class="spot-chip" data-fav-k="${fk}" style="${on ? 'border-color:var(--h26-border-hi);color:var(--h26-accent);' : ''}">${on ? '★ Gemerkt' : '☆ Merken'}</button>
          </div>
        </article>`;
    }).join('') : `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--h26-ink-3);">Keine passenden Ideen.</div>`;

    ideasGrid.querySelectorAll('[data-fav-k]').forEach((b) => b.addEventListener('click', () => toggleFav(b.getAttribute('data-fav-k'))));
    ideasGrid.querySelectorAll('[data-jump-h]').forEach((b) => b.addEventListener('click', () => {
      renderHeader(Number(b.getAttribute('data-jump-h')));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast(`Konzept 0${b.getAttribute('data-jump-h')} aktiviert`);
    }));
  }

  /* Controls */
  document.querySelectorAll('.h26-dk[data-pick-h]').forEach((b) => b.addEventListener('click', () => {
    renderHeader(Number(b.getAttribute('data-pick-h')));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
  document.getElementById('h26-copy-fav').addEventListener('click', () => {
    const names = { 1: '01 Kinetic Gantry', 2: '02 Couture Editorial', 3: '03 Bento Matrix', 4: '04 Spatial Side-Rail' };
    const pick = state.favs.size ? Array.from(state.favs).join('\n- ') : names[state.h];
    navigator.clipboard?.writeText('Meine 2026 Header-Wahl:\n- ' + pick).then(() => toast('Auswahl kopiert!'), () => toast('Auswahl gemerkt'));
  });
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

  /* Boot */
  renderHeader(1);
  syncCart();
  renderIdeas();
  updateClock();
  requestAnimationFrame(loop);
})();
