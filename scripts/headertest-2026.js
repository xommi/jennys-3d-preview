/* ==========================================================================
   Jenny's 3D Druckparadies — SIGNATURE GOLD ATELIER · 12 EDITIONEN (A.01–A.12)
   Pixel-faithful alive 2026 recreation of reference screenshot + 11 variants
   ArrowLeft / ArrowRight zapping · Animated CAD Engraving · WebGL2 PBR Jewel
   Live ISO Calendar Week · German Clock (Magenta) · Optional Erfurt Weather
   ========================================================================== */

(() => {
  'use strict';

  const SIG_EDITIONS = [
    { id: 1,  name: 'Signature Gold (Original)', tag: 'A.01 · 1:1 DEIN SCREENSHOT',  mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 2,  name: 'Gold + Desktop-Menü',       tag: 'A.02 · MIT INLINE-LINKS',     mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 3,  name: 'Gold + Live-Suche',         tag: 'A.03 · EINGEBETTETE SUCHE',   mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 4,  name: 'Gold × CoreXY-Druckkopf',   tag: 'A.04 · FAHRENDER DRUCKKOPF',  mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 5,  name: 'Gold + 5 Filament-Perlen',  tag: 'A.05 · LIVE PBR-FARBEN',      mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 6,  name: 'Gold · Center-Juwel',       tag: 'A.06 · SYMMETRISCHES UHRWERK',mode: 'sculpture', dist: 2.74, progress: 0.70 },
    { id: 7,  name: 'Gold · Voller X2D-Drucker', tag: 'A.07 · LIVE BAMBU X2D 3D',    mode: 'printer',   dist: 3.22, progress: 0.56 },
    { id: 8,  name: 'Gold · Ultra-Flach',        tag: 'A.08 · KOMPAKT 1-ZEILER',     mode: 'sculpture', dist: 2.88, progress: 0.68 },
    { id: 9,  name: 'Obsidian Invert (Carbon)',  tag: 'A.09 · DUNKLES GEGENSTÜCK',   mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 10, name: 'Frosted Champagne Glass',   tag: 'A.10 · TRANSLUZENTES GLAS',   mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 11, name: 'Pearl Ivory + Gold-Kante',  tag: 'A.11 · PERLWEISS & GOLD',     mode: 'sculpture', dist: 2.86, progress: 0.68 },
    { id: 12, name: 'Bento 2-Deck Split',        tag: 'A.12 · 2 SCHWEBENDE INSELN',  mode: 'sculpture', dist: 2.86, progress: 0.68 }
  ];

  const ICO = {
    search: '<svg class="i26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m19.5 19.5-3.6-3.6"/></svg>',
    bag: '<svg class="i26" viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="7.5" width="15" height="12.5" rx="2.5"/><path d="M8.5 7.5V6a3.5 3.5 0 0 1 7 0v1.5"/><path d="M9.2 11.2a3.2 3.2 0 0 0 5.6 0"/></svg>',
    snow: '<svg class="i26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v17M4.6 7.75l14.8 8.5M19.4 7.75l-14.8 8.5"/></svg>',
    sun: '<svg class="i26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v2.1M12 19.1v2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M2.8 12h2.1M19.1 12h2.1M5.5 18.5 7 17M17 7l1.5-1.5"/></svg>',
    moon: '<svg class="i26" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.6A8.3 8.3 0 0 1 9.4 3.8a8.3 8.3 0 1 0 10.8 10.8Z"/></svg>',
    chev: '<svg class="i26 i26-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    menu: '<svg class="i26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14"/></svg>',
    cube: '<svg class="i26 i26-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/></svg>'
  };

  /* Crisp vector sun-behind-cloud icon (zero system emojis!) */
  const WEATHER_SVG = `
    <svg class="sig-weather-ico" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.2" cy="9.2" r="4.1" fill="#f3b228"/>
      <path d="M8.2 3.1v1.2M3.6 5.2l.9.9M2.3 9.2h1.2M12.8 5.2l-.9.9" stroke="#e49b12" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M7.6 14.9h6.3a2.6 2.6 0 0 0 .3-5.18A3.6 3.6 0 0 0 7.4 10.6a2.15 2.15 0 0 0 .2 4.3Z" fill="#f6f8fb" stroke="rgba(120,104,72,0.35)" stroke-width="0.65"/>
    </svg>`;

  /* Rotating Magenta Orbital Arc + Faint Dashed Compass Ring around Obsidian Jewel */
  function orbitRingSVG(variant) {
    const isObs = variant === 'obsidian';
    const arcCol = isObs ? '#f44a98' : '#c41664';
    const tickCol = isObs ? 'rgba(237,217,168,0.45)' : 'rgba(116,84,26,0.42)';
    const secondCol = isObs ? 'rgba(237,217,168,0.32)' : 'rgba(196,22,100,0.22)';
    return `
      <svg class="sig-orbit-svg" viewBox="0 0 72 72" aria-hidden="true">
        <g class="sig-orbit-ticks">
          <circle cx="36" cy="36" r="33.2" fill="none" stroke="${tickCol}" stroke-width="1" stroke-dasharray="1.8 3.6"/>
          <path d="M 10 22 A 29.8 29.8 0 0 1 25 8.5" fill="none" stroke="${secondCol}" stroke-width="1" stroke-dasharray="2.5 3"/>
        </g>
        <g class="sig-orbit-mag">
          <path d="M 36 5.4 A 30.6 30.6 0 1 1 11.4 54.4" fill="none" stroke="${arcCol}" stroke-width="2.1" stroke-linecap="round"/>
          <circle cx="11.4" cy="54.4" r="3.4" fill="${arcCol}"/>
        </g>
      </svg>`;
  }

  /* Engraved CAD Spirograph, Isometric Wireframe Cube, Flowing Filament Waves & Bokeh */
  function engravedCadSVG(variant) {
    const isObs = variant === 'obsidian';
    const isIvory = variant === 'ivory';
    const lineA = isObs ? 'rgba(237,217,168,0.16)' : isIvory ? 'rgba(168,132,62,0.17)' : 'rgba(118,84,24,0.17)';
    const lineB = isObs ? 'rgba(237,217,168,0.10)' : isIvory ? 'rgba(168,132,62,0.12)' : 'rgba(118,84,24,0.12)';
    const lineSoft = isObs ? 'rgba(255,248,230,0.16)' : isIvory ? 'rgba(200,164,93,0.18)' : 'rgba(255,253,246,0.34)';
    const pulseW = isObs ? 'rgba(255,244,214,0.88)' : isIvory ? 'rgba(200,164,93,0.85)' : 'rgba(255,254,248,0.92)';
    const pulseWHalo = isObs ? 'rgba(237,217,168,0.24)' : 'rgba(255,255,255,0.28)';
    const pulseM = isObs ? 'rgba(244,74,152,0.72)' : 'rgba(218,52,126,0.46)';
    const pulseMHalo = isObs ? 'rgba(244,74,152,0.22)' : 'rgba(218,52,126,0.16)';
    const dotM = isObs ? '#f44a98' : '#c84b76';
    const dotG = isObs ? '#edd9a8' : '#b8842a';

    return `
      <svg class="sig-bg-svg" viewBox="0 0 1380 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <!-- Rotating geometric Spirograph (left-center, matching reference!) -->
        <g class="sig-spiro" opacity="0.92">
          <g transform="translate(454 34)" fill="none" stroke="${lineA}" stroke-width="1">
            <ellipse rx="62" ry="26" transform="rotate(0)"/>
            <ellipse rx="62" ry="26" transform="rotate(45)"/>
            <ellipse rx="62" ry="26" transform="rotate(90)"/>
            <ellipse rx="62" ry="26" transform="rotate(135)"/>
            <circle r="19" stroke="${lineB}" stroke-dasharray="2.5 3.5"/>
          </g>
        </g>

        <!-- Isometric 3D Wireframe Cube (right-center) -->
        <g class="sig-iso" fill="none" stroke="${lineB}" stroke-width="0.95">
          <g transform="translate(812 18)">
            <polygon points="44,0 84,22 84,66 44,88 4,66 4,22" stroke-dasharray="3 2.5"/>
            <polyline points="4,22 44,44 84,22"/>
            <line x1="44" y1="44" x2="44" y2="88"/>
            <line x1="44" y1="0" x2="44" y2="44" stroke-dasharray="2 3" opacity="0.55"/>
            <polyline points="4,66 44,44 84,66" stroke-dasharray="2 3" opacity="0.45"/>
          </g>
        </g>

        <!-- Flowing full-width sinusoidal filament waves -->
        <path d="M -20 66 C 180 48, 340 94, 540 62 C 720 32, 910 20, 1130 56 C 1240 74, 1320 68, 1410 52" fill="none" stroke="${lineA}" stroke-width="1.05"/>
        <path d="M -20 76 C 210 92, 390 78, 590 48 C 770 21, 960 32, 1160 66 C 1265 82, 1340 72, 1410 60" fill="none" stroke="${lineB}" stroke-width="0.9"/>
        <path d="M -20 96 C 280 104, 540 86, 820 94 C 1060 101, 1240 94, 1410 90" fill="none" stroke="${lineSoft}" stroke-width="1"/>

        <!-- Traveling crisp Pearl-White glowing pulse (lower-mid wave) -->
        <path class="sig-pulse-white-halo" d="M -20 66 C 180 48, 340 94, 540 62 C 720 32, 910 20, 1130 56 C 1240 74, 1320 68, 1410 52" fill="none" stroke="${pulseWHalo}" stroke-width="5.5" stroke-linecap="round"/>
        <path class="sig-pulse-white" d="M -20 66 C 180 48, 340 94, 540 62 C 720 32, 910 20, 1130 56 C 1240 74, 1320 68, 1410 52" fill="none" stroke="${pulseW}" stroke-width="2.15" stroke-linecap="round"/>

        <!-- Traveling soft Rose-Magenta highlight pulse (upper wave) -->
        <path class="sig-pulse-mag-halo" d="M -20 76 C 210 92, 390 78, 590 48 C 770 21, 960 32, 1160 66 C 1265 82, 1340 72, 1410 60" fill="none" stroke="${pulseMHalo}" stroke-width="5" stroke-linecap="round"/>
        <path class="sig-pulse-mag" d="M -20 76 C 210 92, 390 78, 590 48 C 770 21, 960 32, 1160 66 C 1265 82, 1340 72, 1410 60" fill="none" stroke="${pulseM}" stroke-width="1.65" stroke-linecap="round"/>

        <!-- Subtle delicate rose-magenta & gold bokeh dots -->
        <g class="sig-bokeh-a">
          <circle cx="222" cy="8" r="2.6" fill="${dotM}" opacity="0.5"/>
          <circle cx="534" cy="24" r="2.1" fill="${dotM}" opacity="0.48"/>
          <circle cx="678" cy="20" r="3.2" fill="${dotM}" opacity="0.42"/>
          <circle cx="778" cy="14" r="2.4" fill="${dotM}" opacity="0.5"/>
          <circle cx="1196" cy="18" r="2.8" fill="${dotM}" opacity="0.42"/>
          <circle cx="1056" cy="64" r="2.2" fill="${dotM}" opacity="0.34"/>
        </g>
        <g class="sig-bokeh-b">
          <circle cx="144" cy="16" r="1.6" fill="${dotG}" opacity="0.45"/>
          <circle cx="324" cy="52" r="2.2" fill="${dotG}" opacity="0.32"/>
          <circle cx="508" cy="86" r="1.9" fill="${dotM}" opacity="0.45"/>
          <circle cx="614" cy="92" r="1.7" fill="${dotG}" opacity="0.42"/>
          <circle cx="964" cy="24" r="2" fill="${dotG}" opacity="0.35"/>
          <circle cx="1294" cy="74" r="2.2" fill="${dotM}" opacity="0.36"/>
        </g>
      </svg>`;
  }

  /* Gold/Obsidian CoreXY Printhead for Edition A.04 */
  const CARRIAGE_SVG = `
    <svg viewBox="0 0 44 34" aria-hidden="true">
      <defs>
        <linearGradient id="sigHeadG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2c3242"/>
          <stop offset="60%" stop-color="#12141c"/>
          <stop offset="100%" stop-color="#07080d"/>
        </linearGradient>
        <linearGradient id="sigBrassG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#fff0ca"/>
          <stop offset="50%" stop-color="#d4af61"/>
          <stop offset="100%" stop-color="#8a6522"/>
        </linearGradient>
      </defs>
      <rect x="4" y="5" width="36" height="8" rx="2.5" fill="#f3e1b4" stroke="#ffffff" stroke-width="0.6"/>
      <rect x="10" y="3" width="24" height="20" rx="4" fill="url(#sigHeadG)" stroke="#edd9a8" stroke-width="1.1"/>
      <rect x="15" y="9" width="14" height="3" rx="1.5" fill="#f44a98"/>
      <line x1="16" y1="16" x2="28" y2="16" stroke="rgba(237,217,168,0.6)" stroke-width="1"/>
      <polygon points="18,23 26,23 23.4,30 20.6,30" fill="url(#sigBrassG)"/>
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

  /* 30 Ideen rund um deinen Signature Gold Atelier Header (A.01 – A.12) */
  const IDEAS_30 = [
    { id: 1,  cat: 'layout',   catLabel: 'A.01 · Original',   tech: 'Gold Capsule',   live: 1,  title: 'Gebürstete Champagner-Gold Kapsel auch im Light Mode', desc: 'Statt im hellen Modus schwarz zu werden, schwebt warmes gebürstetes Gold mit feinem weißem Rand direkt auf Pearl White (#FAF6EE).', why: '100 % Marken-Wiedererkennung & extrem warm-luxuriös.' },
    { id: 2,  cat: 'interact', catLabel: 'A.01 · Gravur',     tech: 'CAD SVG',        live: 1,  title: 'Fein gravierter, langsam rotierender Spirograph im Gold', desc: 'Vier überlagerte geometrische Ellipsen drehen sich kaum merklich im Hintergrund — wie eine Guillochierung auf Luxusuhren.', why: 'Ersetzt tote Fläche durch edle Tiefe ohne Unruhe.' },
    { id: 3,  cat: 'interact', catLabel: 'A.01 · Wellen',     tech: 'Light Pulse',    live: 1,  title: 'Laufende Perlweiß- & Rosé-Magenta-Lichtimpulse auf Sinuswellen', desc: 'Feine Filament-Kurven ziehen sich über die volle Breite mit ruhig gleitenden Glanz-Signalen — ohne GPU-schwere Filter.', why: 'Ruckelfreie 60 fps und lebendiger 2026-Look.' },
    { id: 4,  cat: 'interact', catLabel: 'A.01 · 3D-Linie',   tech: 'Isometrie',      live: 1,  title: 'Dezent schwebender isometrischer 3D-Drahtwürfel rechts', desc: 'Greift das 3D-Druck- & CAD-Thema hinter den Milchglas-Tasten subtil als gestrichelte Gravur auf.', why: 'Verbindet Boutique-Eleganz mit echter 3D-Präzision.' },
    { id: 5,  cat: 'printer',  catLabel: 'A.01 · Orbit',      tech: 'Magenta Arc',    live: 1,  title: 'Rotierender Premium-Magenta Orbit-Ring + Perle ums 3D-Juwel', desc: 'Ein ~230° Magenta-Bogen mit leuchtender Kugel und feinem gestricheltem Kompasskreis umkreist die Pearl-Silk WebGL2-Vase.', why: 'Zieht das Auge sofort auf euer lebendes 3D-Logo.' },

    { id: 6,  cat: 'season',   catLabel: 'A.01 · Erfurt',     tech: 'Live-Wetter',    live: 1,  title: 'Integrierte Erfurt-Wetter-Leiste mit Vektor-Icon', desc: 'Schlanker rauchgoldener Fußstreifen mit gestochen scharfem Sonne-Wolke-SVG & optionalem Live-Abruf für Erfurt (Fallback 5°C).', why: 'Persönlicher Atelier-Charakter aus Thüringen ohne Emojis.' },
    { id: 7,  cat: 'season',   catLabel: 'A.01 · KW-Pill',    tech: 'ISO-8601',       live: 1,  title: 'Automatische Kalenderwoche im salbeigrünen Soft-Pill', desc: 'Berechnet selbstständig die aktuelle ISO-Kalenderwoche (z. B. KW 49) — ideal für Liefer- & Wunschmaß-Absprachen.', why: 'Sofort nützlich & farblich harmonischer Ruhepol.' },
    { id: 8,  cat: 'season',   catLabel: 'A.01 · Live-Uhr',   tech: 'Tabular Nums',   live: 1,  title: 'Deutsches Datum + sekundengenaue Magenta-Uhr rechts', desc: '„Fr, 04.12. 14:57:38“ mit festen Ziffernbreiten (tabular-nums), damit beim Sekundentakt nichts zittert.', why: 'Wirkt wie ein echtes Atelier-Instrument.' },
    { id: 9,  cat: 'interact', catLabel: 'A.01 · Progress',   tech: 'Layer Line',     live: 1,  title: 'Feine Gold-zu-Magenta-Drucklinie an der Kapsel-Unterkante', desc: 'Eine 2,8 px schmale Linie schmiegt sich unten in die Rundung und wächst synchron zur 3D-Druckschicht.', why: 'Macht den Live-Druck im ganzen Header spürbar.' },
    { id: 10, cat: 'layout',   catLabel: 'A.01 · Menü',       tech: 'Carbon Circle',  live: 1,  title: 'Ruhige Mitte + runder schwarzer Menü-Kreis (≡)', desc: 'Hält die Gold-Gravur komplett frei; ein Klick auf den tiefschwarzen Kreis öffnet den edlen Atelier-Drawer mit allen Seiten.', why: 'Maximal aufgeräumt wie High-Fashion-Boutiquen 2026.' },

    { id: 11, cat: 'layout',   catLabel: 'A.02 · Navigation', tech: 'Spring Lens',    live: 2,  title: 'Klassische Desktop-Links + schwarzer 3D-Designer-Pill', desc: 'Ergänzt deinen Screenshot in der Mitte um Shop, Advent & Wunschmaß inkl. federnd gleitender Hover-Linse.', why: 'Beste Direkt-Orientierung für neue Shop-Besucher am PC.' },
    { id: 12, cat: 'shop',     catLabel: 'A.03 · Suche',      tech: 'Inline Input',   live: 3,  title: 'Eingebettete Milchglas-Suchleiste direkt im Gold', desc: 'Sofort lostippen mit Foto-Treffern & 1-Klick „+ Korb“ direkt unter der Kapsel.', why: 'Höchste Kauf-Geschwindigkeit im Online-Shop.' },
    { id: 13, cat: 'printer',  catLabel: 'A.04 · CoreXY',     tech: 'Carbon Rail',    live: 4,  title: 'Schmale Carbon-Druckkopfschiene oben in der Gold-Kapsel', desc: 'Ein echter gold/schwarzer CoreXY-Druckkopf gleitet oben entlang & zeigt live seine X-Position in Millimetern.', why: 'Unverwechselbare 3D-Druck-Signatur ohne den Gold-Look zu verlieren.' },
    { id: 14, cat: 'printer',  catLabel: 'A.05 · Filamente',  tech: '5 PBR-Perlen',   live: 5,  title: '5 klickbare 3D-Filament-Perlen mittig in der Unterleiste', desc: 'Wechselt die Farbe der WebGL2-Vase live zwischen Gold, Magenta, Pearl Silk, Silver & Carbon PA-CF.', why: 'Spielerisch & zeigt sofort eure 5 Markenfarben.' },
    { id: 15, cat: 'layout',   catLabel: 'A.06 · Symmetrie',  tech: 'Center-Juwel',   live: 6,  title: 'Großes 78-px Orbit-Juwel in der exakten Header-Mitte', desc: 'Das drehende 3D-Objekt mit Magenta-Ring bildet das symmetrische Herzstück zwischen Links und Aktionen.', why: 'Monumentale Schmuck- & Uhren-Ästhetik.' },

    { id: 16, cat: 'printer',  catLabel: 'A.07 · X2D Live',   tech: 'Full Printer',   live: 7,  title: 'Kompletter Bambu Lab X2D 3D-Drucker im Orbit-Juwel', desc: 'Statt nur der Vase siehst du den gesamten CoreXY-Drucker inkl. Spule, PTFE-Schlauch & Schicht-Badge (S.064/120).', why: 'Direkter Blick auf echte Hardware-Kompetenz.' },
    { id: 17, cat: 'layout',   catLabel: 'A.08 · Kompakt',    tech: '68 px Pill',     live: 8,  title: 'Ultra-flacher 1-Zeiler mit integriertem Erfurt/KW-Chip', desc: 'Wenn du noch mehr Platz für große Produktbilder willst: nur 68 px hoch, Telemetrie als kleine Milchglas-Pille mittig.', why: 'Perfekt für Laptops mit kleiner Bildschirmhöhe.' },
    { id: 18, cat: 'layout',   catLabel: 'A.09 · Obsidian',   tech: 'Dark Carbon',    live: 9,  title: 'Gebürstetes Carbon-Schwarz mit Gold-Gravur', desc: 'Das dramatische dunkle Gegenstück zu deinem Screenshot — goldene CAD-Wellen, goldener Menü-Kreis & leuchtende Magenta-Uhr.', why: 'Starker Kontrast für Abend- & Luxury-Fans.' },
    { id: 19, cat: 'interact', catLabel: 'A.10 · Glas',       tech: '28px Blur',      live: 10, title: 'Transluzentes Champagner-Gold-Kristallglas', desc: 'Halbdurchsichtiges mattiertes Goldglas — beim Scrollen schimmern Fotos & Farben weich durch die Kapsel.', why: 'Besonders leichtes Apple-Liquid-Glass-Feeling.' },
    { id: 20, cat: 'layout',   catLabel: 'A.11 · Ivory',      tech: 'Pearl + Trim',   live: 11, title: 'Perlweiß-Seide mit zarter Gold-Gravur & 3-px-Goldkante', desc: 'Die hellste, luftigste Interpretation — strahlendes Elfenbein statt voller Goldfläche.', why: 'Minimalistisch & ideal für helle Produktfotos.' },

    { id: 21, cat: 'layout',   catLabel: 'A.12 · 2-Deck',     tech: 'Split Pill',     live: 12, title: 'Abgesetzte schwebende Telemetrie-Pille unter der Kapsel', desc: 'Trennt Haupt-Header und „Erfurt · KW · 100 % Markenfrei · Uhr“ in zwei elegante schwebende Inseln.', why: 'Sehr modern & lässt sich beim Scrollen sanft ausblenden.' },
    { id: 22, cat: 'season',   catLabel: 'Alle · Winter',     tech: 'Status-Dot',     live: 1,  title: 'Milchglas-Schneeflocke mit feinem Magenta-Aktivpunkt', desc: 'Zeigt auf einen Blick, ob Schneeschimmer & Advent-Stimmung an sind — 1 Klick schaltet auf neutrales Ganzjahr.', why: 'Genau wie in deinem Screenshot gelöst.' },
    { id: 23, cat: 'shop',     catLabel: 'Alle · Korb',       tech: 'Magenta Pill',   live: 1,  title: 'Kräftiger Premium-Magenta „Korb · 1“ Button', desc: 'Hebt sich als einziger vollflächiger Farb-Akzent klar vom warmen Champagner-Gold und schwarzen Menü-Kreis ab.', why: 'Höchste visuelle Klarheit für den Warenkorb.' },
    { id: 24, cat: 'shop',     catLabel: 'Alle · ⌘K',         tech: 'Spotlight',      live: 1,  title: 'Schnellsuche per Lupe oder Strg+K / ⌘K', desc: 'Findet sofort Vasen, Advent, LED, Carbon oder X2D inkl. Vorschau-Foto & direktem „+ Korb“.', why: 'Beliebt bei wiederkehrenden Käufern.' },
    { id: 25, cat: 'printer',  catLabel: 'Alle · 360°',       tech: 'Studio Sheet',   live: 1,  title: 'Klick aufs 3D-Juwel öffnet 360°-Druckkammer', desc: 'Kunden können dort den kompletten X2D-Drucker drehen & Vase, Kristall-Stern oder Nordic Kranz live testen.', why: 'Großer Wow-Effekt ohne den Header zu überladen.' },

    { id: 26, cat: 'interact', catLabel: 'Alle · Metall',     tech: 'Pointer Sheen',  live: 1,  title: 'Mausfolgender Spiegelglanz + ruhiger Sonnen-Glint', desc: 'Ein weicher Lichtschein wandert mit der Maus über die vertikalen Bürstlinien; alle 9,5 s huscht ein Glanz darüber.', why: 'Wirkt wie echtes eloxiertes Champagner-Aluminium.' },
    { id: 27, cat: 'shop',     catLabel: 'Alle · Drawer',     tech: 'Atelier-Menü',   live: 1,  title: 'Reichhaltiges Atelier-Menü inkl. 360°-Start & Statuskarte', desc: 'Im Drawer (Klick auf ≡) sitzen alle Hauptseiten, 360° Live-Start, Wunschmaß & Gratis-Gravur plus Erfurt/KW-Karte.', why: 'Funktioniert identisch sauber auf Desktop & Handy.' },
    { id: 28, cat: 'season',   catLabel: 'Alle · Theme',      tech: 'Light ↔ Dark',   live: 1,  title: 'Gold-Kapsel harmoniert mit hellem UND dunklem Modus', desc: 'Per Sonnen-/Mond-Taste wechselst du sofort den Seiten-Hintergrund (Pearl White ↔ Carbon) — die Gold-Kapsel glänzt immer.', why: 'Kein unerwarteter Farb-Bruch wie früher.' },
    { id: 29, cat: 'mobile',   catLabel: 'Alle · Motion',     tech: 'Barrierefrei',   live: 1,  title: 'Respektiert „Bewegung reduzieren“ & 0 KB 3D-Libs', desc: 'Bei `prefers-reduced-motion` ruhen Wellen & Orbit; WebGL2 gibt Kontexte beim Wechseln sauber frei.', why: 'Schnell, akkuschonend & Google-Core-Web-Vitals-fit.' },
    { id: 30, cat: 'mobile',   catLabel: 'Mix & Match',       tech: 'Live-Einbau',    live: 2,  title: 'Kombi-Option: A.01 beim Scrollen ↔ A.02 ganz oben', desc: 'Markiere deine Favoriten mit „☆ Passt!“ (Taste F) — z. B. A.01 exakt wie dein Bild oder A.02 mit Desktop-Links.', why: 'Bereit für den direkten Einbau auf der Hauptseite!' }
  ];

  const state = {
    h: 1,
    mode: 'light',
    season: 'winter',
    filIdx: 2, /* Pearl White Silk — matches the crisp white fluted vase in reference screenshot! */
    shape: 'vase',
    weatherText: '5°C Erfurt',
    cart: [{ id: 'aura-vase', qty: 1 }],
    starredHeaders: new Set(),
    favs: new Set(),
    ideaCat: 'all',
    ideaQ: ''
  };

  let headerPrinter = null;
  let sheetPrinter = null;
  const gantry = { x: 420, targetX: 420, lineX: 370, lineW: 96, hovering: false, phase: 0 };

  const mount = document.getElementById('h26-header-mount');
  const toastEl = document.getElementById('h26-toast');
  let toastT = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2100);
  }

  /* Real ISO-8601 Calendar Week */
  function getISOWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  /* Optional silent live weather fetch for Erfurt ONLY on HTTPS (avoids local sandbox errors) */
  function initErfurtWeather() {
    if (window.location.protocol !== 'https:' || typeof fetch !== 'function') return;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=50.9848&longitude=11.0299&current=temperature_2m&timezone=Europe%2FBerlin', {
      signal: ctrl ? ctrl.signal : undefined
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (timer) clearTimeout(timer);
        const t = data && data.current && typeof data.current.temperature_2m === 'number'
          ? Math.round(data.current.temperature_2m)
          : null;
        if (t !== null) {
          state.weatherText = `${t}°C Erfurt`;
          document.querySelectorAll('[data-weather-txt]').forEach((el) => { el.textContent = state.weatherText; });
        }
      })
      .catch(() => { if (timer) clearTimeout(timer); });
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
          <div style="display:flex;align-items:center;gap:0.65rem;padding:0.55rem;border-radius:14px;border:1px solid var(--h26-border);background:rgba(var(--h26-accent-rgb),0.06);">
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
      }).join('') : `<p style="font-size:0.82rem;color:var(--h26-ink-3);margin:0;">Noch leer — füge über die Suche oder das Menü ein Objekt hinzu.</p>`;
      list.querySelectorAll('[data-inc]').forEach((b) => b.addEventListener('click', () => { const x = state.cart.find((c) => c.id === b.getAttribute('data-inc')); if (x) x.qty++; syncCart(); }));
      list.querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => {
        const idx = state.cart.findIndex((c) => c.id === b.getAttribute('data-dec'));
        if (idx >= 0) { state.cart[idx].qty--; if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1); }
        syncCart();
      }));
    }
  }

  /* Reusable Signature Header Sub-Components */
  function jewelHTML({ size = '', variant = 'gold', title = '360° Bambu Lab X2D Live öffnen' } = {}) {
    return `
      <div class="sig-orbit-wrap ${size ? 'sig-orbit-wrap--' + size : ''}">
        ${orbitRingSVG(variant)}
        <button type="button" class="sig-jewel" data-open-3d title="${title}" aria-label="${title}">
          <canvas id="h26-gl-canvas"></canvas>
        </button>
      </div>`;
  }

  function brandHTML(sub = 'GOLD ATELIER · 0,08 MM') {
    return `
      <a href="#top" class="sig-brand">
        <strong>Jenny’s</strong>
        <span>${sub}</span>
      </a>`;
  }

  function actionsHTML({ hideSearch = false } = {}) {
    const modeIco = state.mode === 'light' ? ICO.sun : ICO.moon;
    const modeTitle = state.mode === 'light' ? 'In Dark Mode wechseln' : 'In Light Mode wechseln';
    const winterDot = state.season === 'winter' ? '<span class="sig-winter-dot" aria-hidden="true"></span>' : '';
    const { count } = cartStats();
    return `
      <div class="sig-actions">
        ${hideSearch ? '' : `<button type="button" class="sig-glass-ico" data-open-spot title="Schnellsuche (Strg+K)" aria-label="Suche">${ICO.search}</button>`}
        <button type="button" class="sig-glass-ico h26-sm-hide" data-toggle-season title="Weihnachts-Stimmung umschalten" aria-label="Saison umschalten">
          ${ICO.snow}${winterDot}
        </button>
        <button type="button" class="sig-glass-ico h26-sm-hide" data-toggle-mode title="${modeTitle}" aria-label="Dark / Light Mode">
          ${modeIco}
        </button>
        <button type="button" class="sig-mag-cart" data-open-cart aria-label="Warenkorb öffnen">
          ${ICO.bag}
          <span>Korb · <span data-c-cnt>${count}</span></span>
        </button>
        <button type="button" class="sig-menu-circle" data-open-mob title="Atelier-Menü öffnen" aria-label="Menü öffnen">
          ${ICO.menu}
        </button>
      </div>`;
  }

  function subbarHTML({ middle = '', extraClass = '' } = {}) {
    return `
      <div class="sig-subbar ${extraClass}">
        <div class="sig-sub-left">
          ${WEATHER_SVG}
          <span data-weather-txt>${state.weatherText}</span>
          <span class="sig-sub-dot" aria-hidden="true">·</span>
          <span class="sig-kw-pill" data-kw-pill>KW --</span>
        </div>
        ${middle ? `<div class="sig-sub-mid h26-desk">${middle}</div>` : ''}
        <div class="sig-sub-right">
          <span class="sig-date-txt" data-sig-date>--, --.--.</span>
          <span class="sig-clock-mag" data-sig-time>--:--:--</span>
        </div>
      </div>
      <div class="sig-bottom-track" aria-hidden="true">
        <div class="sig-bottom-fill" id="sig-bottom-fill" style="width:64%;"></div>
      </div>`;
  }

  function navLinksHTML() {
    return `
      <nav class="sig-nav h26-desk" data-spring-nav aria-label="Hauptnavigation">
        <span class="sig-lens" aria-hidden="true"></span>
        <button type="button" class="sig-a" data-mega="shop">Shop ${ICO.chev}</button>
        <button type="button" class="sig-a" data-mega="advent">Advent ${ICO.chev}</button>
        <button type="button" class="sig-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
        <a href="#ideen-30" class="sig-a">30 Ideen</a>
      </nav>`;
  }

  function filamentOrbsHTML() {
    const active = AURAS[state.filIdx] || AURAS[2];
    return `
      <div class="sig-fil-inline" title="WebGL2 3D-Filament live wechseln">
        ${AURAS.map((a, i) => `<button type="button" class="fil-orb ${i === state.filIdx ? 'is-active' : ''}" data-pick-fil="${i}" style="background:${a.hex};" title="${a.name}" aria-label="${a.name}"></button>`).join('')}
        <span class="sig-fil-lbl" id="sig-fil-lbl">${active.short}</span>
      </div>`;
  }

  /* 12 Distinct Signature Gold Atelier Edition Templates */
  function buildHeaderHTML(id) {
    switch (id) {
      /* A.01 · 1:1 faithful recreation of uploaded reference screenshot */
      case 1:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML()}
                  ${brandHTML('GOLD ATELIER · 0,08 MM')}
                </div>
                ${actionsHTML()}
              </div>
              ${subbarHTML()}
            </div>
          </header>`;

      /* A.02 · Signature Gold + Desktop Inline Navigation & Black 3D-Designer CTA */
      case 2:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML()}
                  ${brandHTML('GOLD ATELIER · 0,08 MM')}
                </div>
                <div style="display:inline-flex;align-items:center;gap:0.6rem;" class="h26-desk">
                  ${navLinksHTML()}
                  <a href="./3d-designer.html" class="sig-cta-black">${ICO.cube} 3D-Designer</a>
                </div>
                ${actionsHTML()}
              </div>
              ${subbarHTML()}
            </div>
          </header>`;

      /* A.03 · Signature Gold + Embedded Frosted Live Search */
      case 3:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML()}
                  ${brandHTML('GOLD ATELIER · 0,08 MM')}
                </div>
                <div class="sig-search h26-desk">
                  <span class="sig-search-ico">${ICO.search}</span>
                  <input type="search" data-inline-search placeholder="Vasen, Advent, LED, Carbon suchen…" autocomplete="off" aria-label="Produkte live suchen" />
                  <span class="sig-search-kbd">⌘K</span>
                </div>
                ${actionsHTML({ hideSearch: true })}
              </div>
              ${subbarHTML()}
            </div>
          </header>`;

      /* A.04 · Signature Gold × CoreXY Printhead Rail on Top */
      case 4:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell" data-metal>
              <div class="sig-gantry-rail" id="sig-gantry-rail" aria-hidden="true">
                <div class="sig-gantry-rod"></div>
                <div class="sig-gantry-rod sig-gantry-rod--2"></div>
                <div class="sig-gantry-trail" id="sig-gantry-trail"></div>
                <div class="sig-gantry-car" id="sig-gantry-car">${CARRIAGE_SVG}</div>
                <span class="sig-gantry-tag h26-sm-hide" id="sig-gantry-x">X 128.0 MM · COREXY</span>
              </div>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML()}
                  ${brandHTML('GOLD ATELIER · COREXY')}
                </div>
                ${navLinksHTML()}
                ${actionsHTML()}
              </div>
              ${subbarHTML({ middle: '<span class="sig-layer-pill"><span class="h26-pulse"></span><span>BAMBU LAB X2D · 220 °C</span></span>' })}
            </div>
          </header>`;

      /* A.05 · Signature Gold + 5 Live 3D Filament Pearls in Bottom Strip */
      case 5:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML()}
                  ${brandHTML('GOLD ATELIER · 5 FARBEN')}
                </div>
                ${actionsHTML()}
              </div>
              ${subbarHTML({ middle: filamentOrbsHTML(), extraClass: 'sig-subbar--fil' })}
            </div>
          </header>`;

      /* A.06 · Signature Gold · Symmetric Center Orbital Jewel */
      case 6:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row sig-row--center">
                <div class="sig-center-left">
                  ${brandHTML('GOLD ATELIER · 0,08 MM')}
                  <nav class="sig-nav h26-desk" data-spring-nav aria-label="Hauptnavigation">
                    <span class="sig-lens" aria-hidden="true"></span>
                    <button type="button" class="sig-a" data-mega="shop">Shop</button>
                    <button type="button" class="sig-a" data-mega="advent">Advent</button>
                    <a href="./3d-designer.html" class="sig-a">Designer</a>
                  </nav>
                </div>
                ${jewelHTML({ size: 'lg' })}
                <div class="sig-center-right">
                  ${actionsHTML()}
                </div>
              </div>
              ${subbarHTML()}
            </div>
          </header>`;

      /* A.07 · Signature Gold · Full Bambu Lab X2D 3D Printer inside Orbital Jewel */
      case 7:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML({ size: 'md', title: 'Live Bambu Lab X2D 3D-Drucker — 360° öffnen' })}
                  ${brandHTML('BAMBU X2D · 0,08 MM')}
                </div>
                ${actionsHTML()}
              </div>
              ${subbarHTML({ middle: '<span class="sig-layer-pill"><span class="h26-pulse"></span><span id="sig-layer-txt">SCHICHT 067 / 120 · LIVE</span></span>' })}
            </div>
          </header>`;

      /* A.08 · Ultra-Flach Single 68px Row Pill */
      case 8:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell sig-shell--flat" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML({ size: 'sm' })}
                  ${brandHTML('GOLD ATELIER · 0,08 MM')}
                </div>
                <div class="sig-inline-meta h26-desk">
                  ${WEATHER_SVG}
                  <span data-weather-txt>${state.weatherText}</span>
                  <span class="sig-sub-dot">·</span>
                  <span class="sig-kw-pill" data-kw-pill>KW --</span>
                  <span class="sig-sub-dot">·</span>
                  <span class="sig-date-txt" data-sig-date>--, --.--.</span>
                  <span class="sig-clock-mag" data-sig-time>--:--:--</span>
                </div>
                ${actionsHTML()}
              </div>
              <div class="sig-bottom-track" aria-hidden="true">
                <div class="sig-bottom-fill" id="sig-bottom-fill" style="width:64%;"></div>
              </div>
            </div>
          </header>`;

      /* A.09 · Obsidian Invert (Dark Brushed Carbon Twin of image.png) */
      case 9:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell sig-shell--obsidian" data-metal>
              ${engravedCadSVG('obsidian')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML({ variant: 'obsidian' })}
                  ${brandHTML('OBSIDIAN ATELIER · 0,08 MM')}
                </div>
                ${actionsHTML()}
              </div>
              ${subbarHTML()}
            </div>
          </header>`;

      /* A.10 · Frosted Champagne Gold Crystal Glass */
      case 10:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell sig-shell--glass" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML()}
                  ${brandHTML('CRYSTAL GOLD · 0,08 MM')}
                </div>
                ${actionsHTML()}
              </div>
              ${subbarHTML()}
            </div>
          </header>`;

      /* A.11 · Pearl Ivory Silk + 3px Gold Trim */
      case 11:
        return `
          <header class="sig-wrap h26-in">
            <div class="sig-shell sig-shell--ivory" data-metal>
              ${engravedCadSVG('ivory')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML()}
                  ${brandHTML('PEARL ATELIER · 0,08 MM')}
                </div>
                ${actionsHTML()}
              </div>
              ${subbarHTML()}
            </div>
          </header>`;

      /* A.12 · Bento 2-Deck Split (Main Gold Capsule + Floating Telemetry Pill) */
      case 12:
      default:
        return `
          <header class="sig-wrap sig-split-stack h26-in">
            <div class="sig-shell" data-metal>
              ${engravedCadSVG('gold')}
              <div class="sig-row">
                <div class="sig-brand-group">
                  ${jewelHTML({ size: 'sm' })}
                  ${brandHTML('GOLD ATELIER · 0,08 MM')}
                </div>
                ${navLinksHTML()}
                ${actionsHTML()}
              </div>
            </div>
            <div class="sig-float-pill">
              ${WEATHER_SVG}
              <span data-weather-txt>${state.weatherText}</span>
              <span class="sig-sub-dot">·</span>
              <span class="sig-kw-pill" data-kw-pill>KW --</span>
              <span class="sig-sub-dot h26-sm-hide">·</span>
              <span class="sig-split-badge h26-sm-hide">100 % Markenfrei</span>
              <span class="sig-sub-dot">·</span>
              <span class="sig-date-txt" data-sig-date>--, --.--.</span>
              <span class="sig-clock-mag" data-sig-time>--:--:--</span>
              <div class="sig-bottom-track" style="height:2px;" aria-hidden="true">
                <div class="sig-bottom-fill" id="sig-bottom-fill" style="width:64%;"></div>
              </div>
            </div>
          </header>`;
    }
  }

  function updateDock() {
    const meta = SIG_EDITIONS[state.h - 1];
    const code = `A.${String(meta.id).padStart(2, '0')}`;
    const numEl = document.getElementById('h26-now-num');
    const nameEl = document.getElementById('h26-now-name');
    const tagEl = document.getElementById('h26-now-tag');
    if (numEl) numEl.textContent = `${code} / 12`;
    if (nameEl) nameEl.textContent = meta.name;
    if (tagEl) tagEl.textContent = `${meta.tag.replace(/^A\.\d+\s*·\s*/, '')} · ← →`;

    const starBtn = document.getElementById('h26-star-h');
    const isStarred = state.starredHeaders.has(state.h);
    if (starBtn) {
      starBtn.classList.toggle('is-starred', isStarred);
      starBtn.textContent = isStarred ? '★ Gemerkt!' : '☆ Passt!';
    }
    const cntEl = document.getElementById('h26-star-cnt');
    if (cntEl) cntEl.textContent = String(state.starredHeaders.size + state.favs.size);

    const dm = document.getElementById('h26-dock-mode');
    if (dm) dm.innerHTML = state.mode === 'light' ? ICO.moon : ICO.sun;
  }

  function initPointerSheen() {
    mount.querySelectorAll('[data-metal]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
        el.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
      }, { passive: true });
    });
  }

  function initSpringNav() {
    mount.querySelectorAll('[data-spring-nav]').forEach((nav) => {
      const lens = nav.querySelector('.sig-lens');
      if (!lens) return;
      const items = nav.querySelectorAll('.sig-a');
      items.forEach((item) => {
        item.addEventListener('pointerenter', () => {
          const nr = nav.getBoundingClientRect();
          const ir = item.getBoundingClientRect();
          lens.style.left = `${(ir.left - nr.left).toFixed(1)}px`;
          lens.style.width = `${ir.width.toFixed(1)}px`;
          lens.style.opacity = '1';
        });
      });
      nav.addEventListener('pointerleave', () => { lens.style.opacity = '0'; });
    });
  }

  function stepKineticGold() {
    if (state.h !== 4) return;
    const rail = document.getElementById('sig-gantry-rail');
    const car = document.getElementById('sig-gantry-car');
    const trail = document.getElementById('sig-gantry-trail');
    const xEl = document.getElementById('sig-gantry-x');
    if (!rail || !car || !trail) return;
    const rw = Math.max(120, rail.clientWidth);
    if (!gantry.hovering) {
      gantry.phase += 0.017;
      const s = Math.sin(gantry.phase) * 0.5 + 0.5;
      gantry.targetX = 48 + s * Math.max(60, rw - 190);
      gantry.lineX = gantry.targetX - 58;
      gantry.lineW = 92;
    }
    gantry.x += (gantry.targetX - gantry.x) * 0.14;
    car.style.transform = `translate3d(${(gantry.x - 19).toFixed(1)}px, 0, 0)`;
    trail.style.transform = `translate3d(${Math.max(12, gantry.lineX).toFixed(1)}px, 0, 0)`;
    trail.style.width = `${Math.max(42, gantry.lineW).toFixed(0)}px`;
    if (xEl) {
      const mm = Math.max(0, Math.min(256, (gantry.x / rw) * 256));
      xEl.textContent = `X ${mm.toFixed(1).padStart(5, '0')} MM · COREXY`;
    }
  }

  function bindGantryHover() {
    if (state.h !== 4) return;
    const shell = mount.querySelector('.sig-shell');
    const rail = document.getElementById('sig-gantry-rail');
    if (!shell || !rail) return;
    shell.addEventListener('pointermove', (e) => {
      const rr = rail.getBoundingClientRect();
      gantry.hovering = true;
      gantry.targetX = Math.max(30, Math.min(rr.width - 30, e.clientX - rr.left));
      gantry.lineX = gantry.targetX - 52;
      gantry.lineW = 86;
    }, { passive: true });
    shell.addEventListener('pointerleave', () => { gantry.hovering = false; });
  }

  function mountHeaderPrinter(meta) {
    if (headerPrinter) {
      headerPrinter.destroy();
      headerPrinter = null;
    }
    const canvas = document.getElementById('h26-gl-canvas');
    if (canvas && window.J3DHeaderPrinter) {
      headerPrinter = new window.J3DHeaderPrinter.WebGLPrinter3D(canvas, {
        interactive: false,
        viewMode: meta.mode,
        dist: meta.dist,
        yaw: meta.mode === 'printer' ? -0.46 : -0.32,
        pitch: meta.mode === 'printer' ? 0.25 : 0.28
      });
      headerPrinter.filIdx = state.filIdx;
      headerPrinter.shape = state.shape;
      headerPrinter.progress = meta.progress || 0.64;
    }
  }

  function renderHeader(id, { updateHash = true } = {}) {
    const cleanId = ((id - 1 + SIG_EDITIONS.length) % SIG_EDITIONS.length) + 1;
    state.h = cleanId;
    const meta = SIG_EDITIONS[cleanId - 1];
    document.body.setAttribute('data-active-header', String(cleanId));
    closeSheets();
    mount.innerHTML = buildHeaderHTML(cleanId);
    bindHeader();
    initPointerSheen();
    initSpringNav();
    bindGantryHover();
    mountHeaderPrinter(meta);
    syncCart();
    updateClock();
    updateDock();
    if (ovEl.classList.contains('is-open')) renderOverview();
    if (updateHash) {
      const nextHash = `#h=${String(cleanId).padStart(2, '0')}`;
      if (window.location.hash !== nextHash) {
        try { window.history.replaceState(null, '', nextHash); } catch (_) { window.location.hash = nextHash; }
      }
    }
  }

  function stepHeader(delta) {
    renderHeader(state.h + delta);
    const m = SIG_EDITIONS[state.h - 1];
    toast(`A.${String(m.id).padStart(2, '0')} · ${m.name}`);
  }

  function setFilament(idx) {
    state.filIdx = idx;
    const a = AURAS[idx] || AURAS[2];
    if (headerPrinter) headerPrinter.filIdx = idx;
    if (sheetPrinter) sheetPrinter.filIdx = idx;
    document.querySelectorAll('[data-pick-fil]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-pick-fil')) === idx);
    });
    const fl = document.getElementById('sig-fil-lbl');
    if (fl) fl.textContent = a.short;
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
    ovGrid.innerHTML = SIG_EDITIONS.map((s) => {
      const code = `A.${String(s.id).padStart(2, '0')}`;
      const active = s.id === state.h ? 'is-active' : '';
      const star = state.starredHeaders.has(s.id) ? '★' : '';
      return `
        <button type="button" class="h26-ov-card ${active}" data-ov-pick="${s.id}">
          <span class="h26-ov-head"><span>${code}</span><span style="color:#c61565;">${star}</span></span>
          <strong>${s.name}</strong>
          <small>${s.tag.replace(/^A\.\d+\s*·\s*/, '')}</small>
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
    const m = SIG_EDITIONS[id - 1];
    const code = `A.${String(id).padStart(2, '0')}`;
    if (state.starredHeaders.has(id)) {
      state.starredHeaders.delete(id);
      toast(`Entfernt: ${code} ${m.name}`);
    } else {
      state.starredHeaders.add(id);
      toast(`★ Gemerkt: ${code} ${m.name}`);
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
      const m = SIG_EDITIONS[id - 1];
      return `Edition A.${String(m.id).padStart(2, '0')}: ${m.name}`;
    });
    const pickedI = Array.from(state.favs);
    const cur = SIG_EDITIONS[state.h - 1];
    const lines = pickedH.length || pickedI.length ? [...pickedH, ...pickedI] : [`Edition A.${String(cur.id).padStart(2, '0')}: ${cur.name}`];
    navigator.clipboard?.writeText('Meine Signature-Gold-Header-Favoriten:\n- ' + lines.join('\n- '))
      .then(() => toast('Favoriten kopiert — einfach im Chat einfügen!'), () => toast('Auswahl bereit'));
  });

  window.addEventListener('pointermove', (e) => {
    if (!headerPrinter) return;
    headerPrinter.setParallax(
      (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    );
  }, { passive: true });

  window.addEventListener('hashchange', () => {
    const hm = /^#h=(\d+)$/.exec(window.location.hash);
    if (hm) {
      const target = Math.max(1, Math.min(SIG_EDITIONS.length, Number(hm[1])));
      if (target !== state.h) renderHeader(target, { updateHash: false });
    }
  });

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

  /* Bind rich Atelier Drawer actions */
  document.querySelectorAll('[data-drw-mega]').forEach((b) => b.addEventListener('click', () => {
    const key = b.getAttribute('data-drw-mega');
    closeDrawers();
    openMega(key);
  }));
  document.querySelectorAll('[data-drw-3d]').forEach((b) => b.addEventListener('click', () => {
    closeDrawers();
    toggle3DSheet();
  }));
  document.querySelectorAll('[data-drw-spot]').forEach((b) => b.addEventListener('click', () => {
    closeDrawers();
    openSpot();
  }));

  function toggleMode() {
    state.mode = state.mode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-mode', state.mode);
    renderHeader(state.h, { updateHash: false });
    toast(state.mode === 'light' ? 'Light Mode · Pearl White + Gold' : 'Dark Mode · Carbon + Gold');
  }
  function toggleSeason() {
    state.season = state.season === 'winter' ? 'off' : 'winter';
    document.documentElement.setAttribute('data-season', state.season);
    renderHeader(state.h, { updateHash: false });
    toast(state.season === 'winter' ? 'Weihnachts-Stimmung aktiviert' : 'Ganzjahres-Clean aktiv');
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#h26-header-mount') && !e.target.closest('.sheet26') && !e.target.closest('#inline-sr-pop') && !e.target.closest('#drw-mob')) closeSheets();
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
  const flakes = Array.from({ length: 20 }, () => ({ x: Math.random(), y: Math.random(), r: 1.1 + Math.random() * 1.8, vy: 0.00032 + Math.random() * 0.00042, ph: Math.random() * 6.28, g: Math.random() < 0.55 }));
  function drawSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    if (snowC.width !== Math.round(w * dpr) || snowC.height !== Math.round(h * dpr)) { snowC.width = Math.round(w * dpr); snowC.height = Math.round(h * dpr); }
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    snowCtx.clearRect(0, 0, w, h);
    if (state.season !== 'winter') return;
    const isLight = state.mode === 'light';
    flakes.forEach((f) => {
      f.y += f.vy; f.ph += 0.014; f.x += Math.sin(f.ph) * 0.00018;
      if (f.y > 1.03) { f.y = -0.02; f.x = Math.random(); }
      const gr = snowCtx.createRadialGradient(f.x * w, f.y * h, 0, f.x * w, f.y * h, f.r * 2.5);
      gr.addColorStop(0, f.g
        ? (isLight ? 'rgba(200,164,93,0.34)' : 'rgba(237,217,168,0.48)')
        : (isLight ? 'rgba(184,21,94,0.18)' : 'rgba(235,243,255,0.44)'));
      gr.addColorStop(1, 'transparent');
      snowCtx.fillStyle = gr; snowCtx.beginPath(); snowCtx.arc(f.x * w, f.y * h, f.r * 2.5, 0, Math.PI * 2); snowCtx.fill();
    });
  }

  const WEEKDAYS_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  function updateClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const timeOnly = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    const dateShort = `${WEEKDAYS_DE[now.getDay()]}, ${p(now.getDate())}.${p(now.getMonth() + 1)}.`;
    const kw = `KW ${getISOWeek(now)}`;
    const fullTxt = `${p(now.getDate())}.${p(now.getMonth() + 1)}.${now.getFullYear()} · ${timeOnly}`;

    document.querySelectorAll('[data-sig-date]').forEach((el) => { el.textContent = dateShort; });
    document.querySelectorAll('[data-sig-time]').forEach((el) => { el.textContent = timeOnly; });
    document.querySelectorAll('[data-kw-pill]').forEach((el) => { el.textContent = kw; });
    document.querySelectorAll('[data-weather-txt]').forEach((el) => { el.textContent = state.weatherText; });
    document.querySelectorAll('[data-clock26]').forEach((el) => { el.textContent = fullTxt; });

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
    if (ts - lastHudTick > 150) {
      lastHudTick = ts;
      const pVal = Math.min(1, Math.max(0, (headerPrinter || sheetPrinter)?.progress || 0.64));
      const fill = document.getElementById('sig-bottom-fill');
      if (fill) fill.style.width = `${Math.max(18, Math.round(pVal * 100))}%`;
      const layerNum = String(Math.max(1, Math.min(120, Math.round(pVal * 120)))).padStart(3, '0');
      const lt = document.getElementById('sig-layer-txt');
      if (lt) lt.textContent = `SCHICHT ${layerNum} / 120 · LIVE`;
      const lbl = document.getElementById('sheet-layer-lbl');
      if (lbl && sheetPrinter && sheet3D.classList.contains('is-open')) {
        lbl.textContent = `SCHICHT ${String(Math.max(1, Math.min(120, Math.round(sheetPrinter.progress * 120)))).padStart(3, '0')} / 120`;
      }
    }
    drawSnow();
    requestAnimationFrame(loop);
  }

  /* 30 Signature Gold Atelier Ideas */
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
      const code = `A.${String(it.live).padStart(2, '0')}`;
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
              <strong style="color:var(--h26-accent);">Atelier-Vorteil:</strong> ${it.why}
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
      toast(`A.${String(target).padStart(2, '0')} · ${SIG_EDITIONS[target - 1].name}`);
    }));
  }

  document.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', () => addCart(b.getAttribute('data-quick-add'))));
  document.querySelectorAll('[data-3d-shape]').forEach((b) => b.addEventListener('click', () => {
    state.shape = b.getAttribute('data-3d-shape');
    if (headerPrinter) { headerPrinter.shape = state.shape; headerPrinter.progress = 0.28; }
    if (sheetPrinter) { sheetPrinter.shape = state.shape; sheetPrinter.progress = 0.28; }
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

  document.documentElement.setAttribute('data-mode', state.mode);
  const hashMatch = /^#h=(\d+)$/.exec(window.location.hash);
  const startId = hashMatch ? Math.max(1, Math.min(SIG_EDITIONS.length, Number(hashMatch[1]))) : 1;
  renderHeader(startId, { updateHash: false });
  syncCart();
  renderIdeas();
  updateClock();
  initErfurtWeather();
  requestAnimationFrame(loop);
})();
