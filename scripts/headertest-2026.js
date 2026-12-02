/* ==========================================================================
   Jenny's 3D Druckparadies — HEADERTEST 2026 ENGINE
   True 3D Perspective Printer Engine · 4 Live Spatial Headers ·
   ⌘K Spotlight Command Palette · Caustic Glass · 30 Curated Ideas
   ========================================================================== */

(() => {
  'use strict';

  /* ==========================================================================
     1. HAIRLINE SVG ICON SYSTEM (Zero 2011 Emojis in UI!)
     ========================================================================== */
  const ICO = {
    search: '<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    sun: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
    moon: '<svg class="ico" viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>',
    chevron: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    spark: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 3 14.2 9.8 21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z"/></svg>',
    star: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>',
    arrowUp: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    layers: '<svg class="ico" viewBox="0 0 24 24"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    cube: '<svg class="ico" viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/></svg>',
    close: '<svg class="ico" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    play: '<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
  };

  /* ==========================================================================
     2. DATA: 4 HEADERS, CATALOG & 30 MODERN 2026 IDEAS
     ========================================================================== */
  const HEADERS = [
    {
      id: 1,
      short: '01 · Kinetic CoreXY',
      kicker: 'Architektur 01 / 04 · Industrial Couture',
      title: 'Kinetic <em>CoreXY</em> Filament Header.',
      lead: 'Eine hauchdünne, architektonische Glasleiste mit integriertem Live-Extruder-Strahl ganz oben — und einem klickbaren 3D-Druckkopf-Badge, aus dem sich eine interaktive 3D-Druckbühne entfaltet. Beim Scrollen klappt das Top-Band butterweich ein.',
      heroImg: 0,
      specs: [
        ['30px → 0px', 'Auto-Collapse Top-Rail'],
        ['0,08 mm', 'Live 3D-Extruder-Badge'],
        ['Spring Pill', 'Gleitende Glas-Navigation']
      ],
      tryHint: 'Klick oben auf „X2D LIVE“ oder scrolle nach unten, um das Morphing live zu erleben.'
    },
    {
      id: 2,
      short: '02 · VisionOS Capsule',
      kicker: 'Architektur 02 / 04 · Spatial Floating Glass',
      title: 'VisionOS <em>Spatial</em> Glass Capsule.',
      lead: 'Freischwebende Liquid-Glass-Kapsel über randloser Studio-Fotografie. Entlang der oberen Glaskante fährt ein präzisionsgefräster Mini-Druckkopf und extrudiert live eine glühende Gold-Magenta-Fortschrittslinie exakt synchron zu deinem Chrome-Scrollweg.',
      heroImg: 1,
      specs: [
        ['Scroll-Sync', 'Druckkopf auf Glaskante'],
        ['Mega-Sheet', '4-Foto Kollektions-Bühne'],
        ['1240 → 1120px', 'Sanfte Scroll-Verdichtung']
      ],
      tryHint: 'Scrolle sanft nach unten — der Druckkopf auf der oberen Glaskante extrudiert exakt mit!'
    },
    {
      id: 3,
      short: '03 · Couture Monogram',
      kicker: 'Architektur 03 / 04 · High-Fashion Atelier',
      title: 'Couture Split &amp; <em>5-Farben</em> Aura.',
      lead: 'Inspiriert von High-End-Designhäusern 2026: Oben komplett transparent über dem Hero, beim Scrollen verwandelt sich der Header in Rauchglas. Klicke oben rechts auf die 5 Markenfarben — Licht-Aura, Laser-Linie und 3D-Skulptur morphen sofort in Echtzeit.',
      heroImg: 2,
      specs: [
        ['1fr · auto · 1fr', 'Exakte Logo-Symmetrie'],
        ['5 Aura-Orbs', 'Live Filament-Farbmorph'],
        ['0,5px Beam', 'Laser-Schicht-Signatur']
      ],
      tryHint: 'Klick oben rechts auf einen der 5 Farbpunkte (Gold, Magenta, Pearl, Weiß, Carbon)!'
    },
    {
      id: 4,
      short: '04 · Live X2D Aperture',
      kicker: 'Architektur 04 / 04 · Tech-Luxury Flagship',
      title: 'Live X2D <em>Aperture</em> &amp; Command.',
      lead: 'Fotorealistische Bauraum-Linse direkt im Header (echtes Makro-Druckbild mit animiertem Laser-Scan & 65 °C Live-Status) kombiniert mit einer Raycast-Style ⌘K Schnellsuche. Ein Klick auf die Linse öffnet das drehbare 3D-Druckkammer-Theater.',
      heroImg: 3,
      specs: [
        ['Live-Linse', 'Foto + Laser-Scan Overlay'],
        ['⌘K Spotlight', 'Echtzeit Foto-Suche'],
        ['360° Theater', 'Klickbares 3D-Kammer-Sheet']
      ],
      tryHint: 'Klick oben links auf die „LIVE X2D“ Linse oder drücke ⌘K / Ctrl+K für die Schnellsuche!'
    }
  ];

  const CATALOG = [
    { name: 'Nordic Spiral Adventskranz (4-fach LED)', cat: 'Advent & Licht', price: '69,00 €', img: './assets/advent-wreath.jpg' },
    { name: 'Hexa-Pyramide Adventskalender (24 Boxen)', cat: 'Advent · Kalender', price: '129,00 €', img: './assets/advent-calendar.jpg' },
    { name: 'Aurora Spiral-Leuchttanne (2700K LED)', cat: 'Advent & Licht', price: '54,00 €', img: './assets/advent-tree-lantern.jpg' },
    { name: 'Kristall-Sternen-Set (6 Anhänger + Gravur)', cat: 'Advent · Gravur', price: '34,00 €', img: './assets/advent-stars-table.jpg' },
    { name: 'Lumière Gold Plinth Duo', cat: 'Vasen & Skulpturen', price: '139,00 €', img: './assets/liquid-glass-gold-hero.jpg' },
    { name: 'Couture Glass Console Set', cat: 'Kunstobjekte', price: '219,00 €', img: './assets/liquid-glass-magenta-couture.jpg' },
    { name: 'Aura Spiral Vase (0,08 mm)', cat: 'Vasen & Skulpturen', price: '89,00 €', img: './assets/hero-sculpture.jpg' },
    { name: 'Solis Pleat LED-Tischleuchte', cat: 'Lichtobjekte', price: '149,00 €', img: './assets/product-lamp.jpg' },
    { name: 'Noir Cellular Bowl (Carbon PA-CF)', cat: 'Carbon Edition', price: '119,00 €', img: './assets/product-carbon.jpg' },
    { name: 'Bambu Lab X2D Atelier & 0,08 mm Technik', cat: 'Wie es entsteht', price: 'Atelier', img: './assets/making-printer.jpg' }
  ];

  const AURA_COLORS = [
    { name: 'Champagne Gold', hex: '#eddcb6', rgb: '237, 220, 182', fil: [237, 212, 158] },
    { name: 'Premium Magenta', hex: '#ef3387', rgb: '239, 51, 135', fil: [239, 51, 135] },
    { name: 'Pure White', hex: '#ffffff', rgb: '255, 255, 255', fil: [250, 250, 252] },
    { name: 'Pearl Ivory', hex: '#e8e0cf', rgb: '232, 224, 207', fil: [238, 231, 216] },
    { name: 'Carbon Graphite', hex: '#9ea3b4', rgb: '158, 163, 180', fil: [145, 150, 168] }
  ];

  const IDEAS_30 = [
    /* 01–05: 3D-Drucker & Kinetic Optics */
    { id: 1, cat: 'printer', catLabel: '3D-Drucker', tech: '3D Perspective', live: 1, title: 'Echtzeit-3D-Extruder-Badge mit aufklappbarem Druck-Theater', desc: 'Im Header schwebt eine winzige 3D-rotierende Vorschau („X2D LIVE“). Ein Klick entfaltet ein schwereloses Glas-Theater mit drehbarer 3D-Skulptur im Schichtaufbau.', why: 'Kein 2011-Banner-Klotz — modern, edel und auf Wunsch sofort tief erlebbar.' },
    { id: 2, cat: 'printer', catLabel: '3D-Drucker', tech: 'Scroll-Extrusion', live: 2, title: 'Druckkopf auf der oberen Glaskante (Scroll-Extrusion)', desc: 'Eine präzisionsgefräste Mini-Düse gleitet beim Scrollen entlang der oberen Header-Kante und zieht eine glühende Gold-Magenta-Filamentlinie.', why: 'Verwandelt einen profanen Scrollbalken in ein unverwechselbares 3D-Markenzeichen.' },
    { id: 3, cat: 'printer', catLabel: '3D-Drucker', tech: 'Photo + Scan', live: 4, title: 'Fotorealistische X2D Live-Kamera-Linse (Aperture)', desc: 'Eine kapselrunde Glas-Linse fusioniert ein echtes Makro-Druckfoto (oder später 3-Sek.-Zeitraffer-Loop) mit animiertem Laser-Scan und 65 °C Status.', why: 'Sieht 100 % nach 2026 High-End-Hardware aus statt nach künstlicher Clipart.' },
    { id: 4, cat: 'printer', catLabel: '3D-Drucker', tech: 'Layer Reveal', title: '0,08 mm Schichtaufbau-Animation für das „Jenny’s“-Logo', desc: 'Beim ersten Seitenaufruf zeichnet ein feiner goldener Lichtstrahl das Serif-Logo in 1,1 Sekunden von unten nach oben in feinen Schichten.', why: 'Filmreifer erster Moment ohne Wartezeit oder dauerhaftes Blinken.' },
    { id: 5, cat: 'printer', catLabel: '3D-Drucker', tech: 'G-Code Micro-HUD', live: 1, title: 'Hauchdünne G-Code Koordinaten-Leiste (X / Y / Z)', desc: 'Im obersten 30px-Streifen laufen ultraleise echte Live-Koordinaten (0,08 mm Schichthöhe) neben dem wandernden Lichtstrahl — beim Scrollen klappt sie weg.', why: 'Signalisiert technische Präzision auf Bambu-Lab-Niveau mit maximaler Ruhe.' },

    /* 06–10: 2026 Spatial Layouts */
    { id: 6, cat: 'layout', catLabel: 'Spatial Layout', tech: 'VisionOS 2026', live: 2, title: 'Freischwebende VisionOS Liquid-Glass-Kapsel', desc: 'Eine randlose, abgerundete Glas-Insel schwebt 16px unter dem oberen Bildschirmrand und verdichtet sich beim Scrollen sanft von 1240px auf 1120px.', why: 'Lässt eure Studio-Fotografie vollflächig atmen — sofort erkennbar als 2026.' },
    { id: 7, cat: 'layout', catLabel: 'Spatial Layout', tech: 'Transparent Morph', live: 3, title: 'Transparent-zu-Rauchglas Hero-Morphing', desc: 'Bei Scroll-Position 0 schwebt die Typografie kristallklar ohne Balken über dem Foto; ab 40px Scroll blendet sich samtiges Rauchglas ein.', why: 'Maximale Magazin- und Luxus-Atelier-Wirkung auf der Startseite.' },
    { id: 8, cat: 'layout', catLabel: 'Spatial Layout', tech: 'Grid Symmetry', live: 3, title: 'Zentriertes Couture-Monogramm mit Laser-Haarlinie', desc: '„Jenny’s“ ruht exakt in der Mitte (1fr · auto · 1fr), darunter zieht ein 1px breiter Champagne-Magenta-Lichtstrahl hauchzart hindurch.', why: 'Positioniert eure Marke auf Augenhöhe mit Cartier, Rimowa & Bang & Olufsen.' },
    { id: 9, cat: 'layout', catLabel: 'Spatial Layout', tech: 'Scroll Collapse', live: 1, title: '2-zu-1 Auto-Collapse beim Lesen', desc: 'Ganz oben zeigt der Header feine Telemetrie + Sekundenuhr; sobald der Besucher scrollt, schrumpft er geschmeidig auf eine ultra-schlanke 64px-Leiste.', why: 'Volle Information beim Einstieg, null Platzverlust beim Produkt-Stöbern.' },
    { id: 10, cat: 'layout', catLabel: 'Spatial Layout', tech: 'Split Islands', title: 'Getrennte Spatial-Inseln (Logo · Nav · Korb)', desc: 'Statt einer langen Leiste schweben drei fein abgestimmte Glas-Inseln links, mittig und rechts — der Hintergrund blitzt dazwischen hervor.', why: 'Extrem leicht, skulptural und harmoniert perfekt mit Bento-Layouts.' },

    /* 11–15: ⌘K Spotlight & E-Commerce */
    { id: 11, cat: 'shop', catLabel: 'Shop & ⌘K', tech: 'Command Palette', live: 4, title: 'Raycast / Apple ⌘K Spotlight-Suche mit Studiofotos', desc: 'Kein überladenes Textfeld im Header: Ein eleganter ⌘K-Trigger öffnet eine zentrierte Glas-Palette mit echten Produktfotos, Preisen & Schnellbefehlen.', why: 'Sucht Produkte, Kategorien und Modi in unter 1 Sekunde — Top-UX 2026.' },
    { id: 12, cat: 'shop', catLabel: 'Shop & ⌘K', tech: 'Spatial Mega-Sheet', live: 2, title: '4-Foto Kollektions-Mega-Sheet mit Tiefen-Zoom', desc: 'Ein Klick auf „Kollektionen“ morpht ein schwebendes Liquid-Glass-Blatt mit 4 vollflächigen Studiofotos (Vasen, Advent, Licht, Carbon) auf.', why: 'Eure genialen Fotos verkaufen 10x stärker als trockene Text-Dropdowns.' },
    { id: 13, cat: 'shop', catLabel: 'Shop & ⌘K', tech: 'Smart Cart', title: 'Minimaler Korb-Button mit Gratis-Versand-Ring', desc: 'Statt buntem Text-Balken umschließt ein feiner kreisförmiger Gold-Fortschrittsring die Artikelzahl im Warenkorb (100 % ab 120 €).', why: 'Fördert Zusatzkäufe auf eine super diskrete, luxuriöse Art.' },
    { id: 14, cat: 'shop', catLabel: 'Shop & ⌘K', tech: 'Quick Preview', title: 'Live-Hover-Vorschau im Korb-Popover', desc: 'Beim Hovern über „Korb“ öffnet sich ein hauchdünnes Glas-Blatt mit Mini-Foto, Gratis-Gravur-Status und direktem „Zur Kasse“-Button.', why: 'Kein störender Seitenwechsel nötig, um den eigenen Korb zu prüfen.' },
    { id: 15, cat: 'shop', catLabel: 'Shop & ⌘K', tech: 'Custom Concierge', title: 'Atelier-Anfrage („Wunschmaß & Gravur“) als eigener Focus-Link', desc: 'Ein klar typografisch abgesetzter Link öffnet ein schwebendes Glas-Modal für eigene Maße, Wunschfarbe und rechtssicheren STL-Check.', why: 'Macht individuelle Sonderanfertigungen sofort greifbar.' },

    /* 16–20: Kinetic Micro-Interactions */
    { id: 16, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Caustic Shader', live: 2, title: 'Maus-folgende Kristall-Lichtbrechung (Caustic Glass)', desc: 'Fährt die Maus über den Header, wandert ein sanfter Champagne-Gold-Lichtreflex realistisch über die geschliffene Glas-Oberfläche mit.', why: 'Erinnert direkt an den Kristall-Sockel eurer Studio-Fotografie!' },
    { id: 17, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Spring Pill', live: 1, title: 'Flüssig gleitende Glas-Pille in der Navigation', desc: 'Statt abrupter Hover-Farben gleitet eine transparente Glas-Kapsel per Federphysik butterweich von Menüpunkt zu Menüpunkt.', why: 'Fühlt sich an wie eine native Apple-App statt einer klassischen Webseite.' },
    { id: 18, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Aura Tokens', live: 3, title: '5-Markenfarben Live-Aura-Switcher im Header', desc: 'Fünf winzige geschliffene Farbpunkte (Gold, Magenta, Weiß, Pearl, Carbon) färben per Klick Licht-Orbs, Laser-Strahl und 3D-Skulptur live um.', why: 'Macht eure exklusive 5-Farben-Welt spielerisch spürbar.' },
    { id: 19, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Magnetic Pull', live: 2, title: 'Subtil magnetische Premium-Buttons', desc: 'Der Gold-Warenkorb und Haupt-CTAs ziehen sich beim Annähern der Maus 3–4 Pixel geschmeidig zum Cursor hin und federn weich zurück.', why: 'Hochwertigste Haptik im Browser — dezent, aber sofort spürbar.' },
    { id: 20, cat: 'interact', catLabel: 'Micro-FX 2026', tech: '0,08 mm Loupe', title: 'Interaktive „0,08 mm“-Qualitäts-Lupe per Klick', desc: 'Ein Klick auf das dezente 0,08 mm Präzisions-Siegel öffnet einen stufenlosen Vorher-Nachher-Slider (0,28 mm Standard vs. Jenny’s 0,08 mm).', why: 'Beweist eure Qualität visuell in 2 Sekunden statt mit langem Text.' },

    /* 21–25: Saison, Zeit & Atmosphäre */
    { id: 21, cat: 'season', catLabel: 'Atmosphäre', tech: 'No-Emoji Luxury', title: 'Minimalistische Haarlinien-Icons statt bunter Standard-Emojis', desc: 'Sämtliche Symbole (Suche, Korb, Modus, Advent-Stern) sind hauchfeine 1,5px-Vektorlinien statt klobiger System-Emojis.', why: 'Der größte Sofort-Unterschied zwischen 2011-Baukasten und 2026 Luxusmarke.' },
    { id: 22, cat: 'season', catLabel: 'Atmosphäre', tech: 'Tabular Clock', live: 1, title: 'Präzise Live-Uhr (Sekunden) & stiller Advent-Counter', desc: 'In ruhiger Monospace-Typografie (tabular-nums, kein Zittern der Ziffern!) laufen Datum, Uhrzeit und Advent-Countdown ganz dezent im Top-Streifen.', why: 'Wirkt wie eine Schweizer Luxus-Uhr statt wie ein bunter Shop-Sticker.' },
    { id: 23, cat: 'season', catLabel: 'Atmosphäre', tech: 'Optical Bokeh', title: 'Feine Champagne-Lichtpartikel / Kristallschnee im Hintergrund', desc: 'Statt grober weißer Schneebälle schweben hauchzarte, unscharfe Gold- und Licht-Bokeh-Partikel tief hinter der Glas-Navigation (jederzeit abschaltbar).', why: 'Verleiht Winter- und Adventsmagie auf absolutem Boutique-Niveau.' },
    { id: 24, cat: 'season', catLabel: 'Atmosphäre', tech: 'Adaptive Light', title: 'Nahtloser Carbon Dark ↔ Pearl Gold Lichtwechsel', desc: 'Ein Klick verwandelt nicht nur Farben, sondern auch Glas-Brechung, Hero-Schleier und Schatten von tiefem Carbon-Obsidian zu hellem Tageslicht-Pearl.', why: 'Eure Fotos strahlen sowohl tagsüber im hellen Atelier als auch abends in Dark Mode.' },
    { id: 25, cat: 'season', catLabel: 'Atmosphäre', tech: 'Editorial Crossfade', live: 1, title: 'Sanfter 1-Satz-USP Crossfade statt Text-Bandwurm', desc: 'Statt vier Sätze mit Trennpunkten aneinanderzukleben, gleitet alle 4,5 Sekunden ein einzelner, ruhiger Satz vertikal ein und aus.', why: 'Schafft Ruhe im Blickfeld und liest sich auf jedem Display souverän.' },

    /* 26–30: Mobile, Vertrauen & Speed */
    { id: 26, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Smart Reveal', title: 'Intelligentes Ausblenden beim Runterscrollen', desc: 'Auf Smartphones gleitet der Header beim Herunterlesen sanft aus dem Blickfeld und erscheint beim kleinsten Hochwischen sofort wieder.', why: 'Maximale Produktbild-Höhe auf iPhone & Android.' },
    { id: 27, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Bottom Dock', title: 'VisionOS Mobile Bottom-Dock für den Daumen', desc: 'Auf schmalen Displays unter 640px liegen Suche, Kollektionen, 3D-Kamera und Korb ergonomisch am unteren Bildschirmrand.', why: 'Einhändig bedienbar ohne lästiges Umgreifen nach ganz oben.' },
    { id: 28, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Trust Micro-Card', title: 'Klickbares „100 % Markenfrei“-Atelier-Siegel', desc: 'Ein ruhiges Monospace-Siegel im Header öffnet eine elegante Glas-Karte mit eurer Garantie für geschützte Eigenentwürfe.', why: 'Stärkt Seriosität und Vertrauen auf den allerersten Blick.' },
    { id: 29, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Zero Layout Shift', title: '100 % GPU-beschleunigt (transform & opacity only)', desc: 'Alle Header-Animationen laufen ausschließlich auf der Grafikkarte — 60fps in Chrome, null Ruckeln, perfekter Google Core Web Vitals Score.', why: 'Luxus-Feeling beginnt bei spürbarer Geschwindigkeit.' },
    { id: 30, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Reduced Motion', title: 'Respektiert System-Ruhemodus & 1-Klick Pause', desc: 'Erkennt automatisch „Bewegung reduzieren“ im Betriebssystem und bietet im Dock einen direkten Pause-Schalter für maximale Barrierefreiheit.', why: 'Durchdachtes, professionelles Engineering bis ins kleinste Detail.' }
  ];

  /* ==========================================================================
     3. GLOBAL STATE
     ========================================================================== */
  const state = {
    headerId: 1,
    mode: 'dark',
    auraIdx: 0,
    shape: 'vase',
    fxMode: 'gold', /* gold | snow | off */
    paused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    cart: 1,
    favorites: new Set(),
    ideaCat: 'all',
    ideaQuery: '',
    scrollPct: 0
  };

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2400);
  }

  /* ==========================================================================
     4. TRUE 3D PERSPECTIVE COREXY PRINTER ENGINE (Drag-to-Orbit, 60fps Retina)
     ========================================================================== */
  class Printer3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.mini = !!opts.mini;
      this.yaw = opts.yaw ?? 0.55;
      this.pitch = opts.pitch ?? 0.42;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.progress = 0.42;
      this.angle = 0;
      this.sparks = [];
      if (!this.mini) this.bindOrbit();
    }

    bindOrbit() {
      const el = this.canvas;
      const down = (x, y) => { this.dragging = true; this.lastX = x; this.lastY = y; };
      const move = (x, y) => {
        if (!this.dragging) return;
        this.yaw += (x - this.lastX) * 0.0085;
        this.pitch = Math.max(0.14, Math.min(0.85, this.pitch + (y - this.lastY) * 0.006));
        this.lastX = x; this.lastY = y;
      };
      const up = () => { this.dragging = false; };
      el.addEventListener('pointerdown', (e) => { el.setPointerCapture?.(e.pointerId); down(e.clientX, e.clientY); });
      el.addEventListener('pointermove', (e) => move(e.clientX, e.clientY));
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    }

    project(x, y, z, cx, cy, scale) {
      const cyw = Math.cos(this.yaw), syw = Math.sin(this.yaw);
      const x1 = x * cyw - z * syw;
      const z1 = x * syw + z * cyw;
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const fov = 4.6;
      const persp = fov / (fov + z2 + 2.2);
      return { x: cx + x1 * scale * persp, y: cy - y2 * scale * persp, z: z2, s: persp };
    }

    shapeRadius(shape, theta, t) {
      if (shape === 'vase') {
        const silhouette = 0.42 + Math.sin(t * Math.PI * 1.15 + 0.2) * 0.24 - Math.pow(t - 0.52, 2) * 0.22;
        const ribs = Math.sin(theta * 14 + t * 7.2) * 0.038;
        return Math.max(0.14, silhouette + ribs);
      }
      if (shape === 'star') {
        const taper = (1 - t * 0.72) * 0.62;
        const points = 0.72 + 0.34 * Math.cos(theta * 6 + t * 2.4);
        return Math.max(0.08, taper * points);
      }
      /* Nordic Kranz / Fluted Crown */
      const arch = 0.56 + Math.sin(t * Math.PI) * 0.14;
      const pleats = Math.cos(theta * 18 - t * 4.5) * 0.048;
      return Math.max(0.24, arch + pleats);
    }

    render() {
      if (!this.canvas || this.canvas.offsetParent === null) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.canvas.clientWidth || (this.mini ? 24 : 420);
      const h = this.canvas.clientHeight || (this.mini ? 24 : 340);
      if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
      }
      const ctx = this.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = this.mini ? h * 0.68 : h * 0.64;
      const scale = this.mini ? h * 0.96 : Math.min(w, h) * 0.48;
      const aura = AURA_COLORS[state.auraIdx];
      const [fr, fg, fb] = aura.fil;

      if (!this.mini) {
        /* Subtle 3D Chamber Radial Warmth */
        const amb = ctx.createRadialGradient(cx, cy - scale * 0.25, 10, cx, cy, scale * 1.45);
        amb.addColorStop(0, `rgba(${aura.rgb}, 0.14)`);
        amb.addColorStop(0.55, 'rgba(239, 51, 135, 0.05)');
        amb.addColorStop(1, 'transparent');
        ctx.fillStyle = amb;
        ctx.fillRect(0, 0, w, h);

        /* Perspective Heated PEI Build Plate */
        const plateSize = 1.05;
        const p1 = this.project(-plateSize, -0.58, -plateSize, cx, cy, scale);
        const p2 = this.project(plateSize, -0.58, -plateSize, cx, cy, scale);
        const p3 = this.project(plateSize, -0.58, plateSize, cx, cy, scale);
        const p4 = this.project(-plateSize, -0.58, plateSize, cx, cy, scale);

        ctx.fillStyle = 'rgba(18, 20, 28, 0.92)';
        ctx.strokeStyle = `rgba(${aura.rgb}, 0.35)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        /* Fine Build Plate Measurement Grid */
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
        ctx.lineWidth = 0.75;
        for (let i = -3; i <= 3; i++) {
          const v = (i / 4) * plateSize;
          const a = this.project(v, -0.58, -plateSize, cx, cy, scale);
          const b = this.project(v, -0.58, plateSize, cx, cy, scale);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          const c = this.project(-plateSize, -0.58, v, cx, cy, scale);
          const d = this.project(plateSize, -0.58, v, cx, cy, scale);
          ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
        }

        /* Subtle 4 Corner Z-Columns of Bambu X2D Chamber */
        const corners = [[-plateSize, -plateSize], [plateSize, -plateSize], [plateSize, plateSize], [-plateSize, plateSize]];
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1.2;
        corners.forEach(([kx, kz]) => {
          const bot = this.project(kx, -0.58, kz, cx, cy, scale);
          const top = this.project(kx, 0.96, kz, cx, cy, scale);
          ctx.beginPath(); ctx.moveTo(bot.x, bot.y); ctx.lineTo(top.x, top.y); ctx.stroke();
        });
      }

      /* 3D Stacked Sculptural Ribbed Layers (0,08 mm visual strata) */
      const totalLayers = this.mini ? 12 : 42;
      const activeLayers = Math.max(2, Math.floor(this.progress * totalLayers));
      const segs = this.mini ? 22 : 52;
      const objHeight = 1.18;

      let tipX = 0, tipY = -0.58, tipZ = 0;

      for (let l = 0; l < activeLayers; l++) {
        const t = l / totalLayers;
        const y = -0.56 + t * objHeight;
        const isTop = l === activeLayers - 1;
        const isAccentBand = !this.mini && (l % 11 === 10);

        for (let s = 0; s < segs; s++) {
          const th0 = (s / segs) * Math.PI * 2;
          const th1 = ((s + 1) / segs) * Math.PI * 2;
          const r0 = this.shapeRadius(state.shape, th0, t);
          const r1 = this.shapeRadius(state.shape, th1, t);

          const x0 = Math.cos(th0) * r0, z0 = Math.sin(th0) * r0;
          const x1 = Math.cos(th1) * r1, z1 = Math.sin(th1) * r1;

          const q0 = this.project(x0, y, z0, cx, cy, scale);
          const q1 = this.project(x1, y, z1, cx, cy, scale);

          /* Directional specular lighting based on rotated normal */
          const midTh = (th0 + th1) * 0.5 + this.yaw;
          const light = 0.42 + 0.58 * Math.max(0, Math.cos(midTh - 0.75));
          const depthAlpha = q0.z < 0.18 ? 0.92 : 0.34;

          if (isTop) {
            ctx.strokeStyle = `rgba(255, 240, 210, ${depthAlpha})`;
            ctx.lineWidth = this.mini ? 1.1 : 1.75;
          } else if (isAccentBand) {
            ctx.strokeStyle = `rgba(239, 51, 135, ${depthAlpha * 0.75 * light})`;
            ctx.lineWidth = 1.45;
          } else {
            const cr = Math.min(255, Math.round(fr * (0.45 + light * 0.65)));
            const cg = Math.min(255, Math.round(fg * (0.45 + light * 0.65)));
            const cb = Math.min(255, Math.round(fb * (0.45 + light * 0.65)));
            ctx.strokeStyle = `rgba(${cr},${cg},${cb},${depthAlpha})`;
            ctx.lineWidth = this.mini ? 1.0 : 1.55;
          }

          ctx.beginPath();
          ctx.moveTo(q0.x, q0.y);
          ctx.lineTo(q1.x, q1.y);
          ctx.stroke();
        }

        if (isTop) {
          const topR = this.shapeRadius(state.shape, this.angle, t);
          tipX = Math.cos(this.angle) * topR;
          tipY = y;
          tipZ = Math.sin(this.angle) * topR;
        }
      }

      /* 3D CoreXY Crossing Linear Rails & Precision Printhead */
      const tipP = this.project(tipX, tipY, tipZ, cx, cy, scale);
      if (!this.mini) {
        const railY = tipY + 0.36;
        const rxA = this.project(-1.05, railY, tipZ, cx, cy, scale);
        const rxB = this.project(1.05, railY, tipZ, cx, cy, scale);
        const ryA = this.project(tipX, railY, -1.05, cx, cy, scale);
        const ryB = this.project(tipX, railY, 1.05, cx, cy, scale);

        /* Brushed Metallic CoreXY Rods */
        ctx.strokeStyle = 'rgba(237, 220, 182, 0.42)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(rxA.x, rxA.y); ctx.lineTo(rxB.x, rxB.y); ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(ryA.x, ryA.y); ctx.lineTo(ryB.x, ryB.y); ctx.stroke();

        /* Extruder Carriage Block */
        const headTop = this.project(tipX, railY + 0.09, tipZ, cx, cy, scale);
        const headBot = this.project(tipX, tipY + 0.11, tipZ, cx, cy, scale);

        /* Flexible PTFE Filament Tube arching from chamber top */
        const feedP = this.project(-0.85, 1.05, -0.5, cx, cy, scale);
        ctx.strokeStyle = `rgba(${aura.rgb}, 0.55)`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(feedP.x, feedP.y);
        ctx.quadraticCurveTo((feedP.x + headTop.x) * 0.5, Math.min(feedP.y, headTop.y) - 24, headTop.x, headTop.y);
        ctx.stroke();

        /* Carbon Carriage Body */
        const hw = 18 * headTop.s;
        const hh = Math.max(18, headBot.y - headTop.y);
        ctx.fillStyle = '#131620';
        ctx.strokeStyle = '#eddcb6';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(headTop.x - hw * 0.5, headTop.y, hw, hh, 4);
        ctx.fill();
        ctx.stroke();

        /* Machined Brass Nozzle Cone */
        ctx.fillStyle = '#d4af63';
        ctx.beginPath();
        ctx.moveTo(headBot.x - 4.5, headBot.y);
        ctx.lineTo(headBot.x + 4.5, headBot.y);
        ctx.lineTo(tipP.x, tipP.y);
        ctx.closePath();
        ctx.fill();
      }

      /* Volumetric Molten Hot-End Glow */
      const glowR = this.mini ? 4.5 : 15;
      const g = ctx.createRadialGradient(tipP.x, tipP.y, 0.5, tipP.x, tipP.y, glowR);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.32, '#ef3387');
      g.addColorStop(0.68, `rgba(${aura.rgb}, 0.35)`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tipP.x, tipP.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      /* Step Physics */
      if (!state.paused) {
        if (!this.dragging) this.yaw += this.mini ? 0.015 : 0.0042;
        this.angle += 0.13;
        this.progress += 0.00125;
        if (this.progress > 1.06) this.progress = 0.08;
      }

      /* Live G-Code HUD Update (for main hero viewport) */
      if (!this.mini) {
        const layer = Math.min(240, Math.max(1, Math.round(Math.min(1, this.progress) * 240)));
        const gx = (128 + tipX * 48).toFixed(1);
        const gy = (128 + tipZ * 48).toFixed(1);
        const gz = (layer * 0.08).toFixed(2);
        const hudL = document.getElementById('hero-3d-layer');
        const hudG = document.getElementById('hero-3d-gcode');
        if (hudL) hudL.textContent = `LAYER ${String(layer).padStart(3, '0')} / 240`;
        if (hudG) hudG.textContent = `X${gx} Y${gy} Z${gz}`;
        const thL = document.getElementById('theater-layer');
        if (thL) thL.textContent = `SCHICHT ${layer} / 240 · Z ${gz} MM`;
      }
    }
  }

  /* ==========================================================================
     5. LIVE HEADER RENDERER (MOUNTS 01 / 02 / 03 / 04 AT VIEWPORT TOP)
     ========================================================================== */
  const headerMount = document.getElementById('live-header-mount');
  let miniPrinter = null;
  let uspIndex = 0;
  const USPs = [
    'Bambu Lab X2D · 0,08 mm Seidenglanz-Präzision · 100 % markenfreie Eigenentwürfe',
    'Advent-Special 2026 · Gratis-Bodengravur auf jedes Unikat · Versandkostenfrei ab 120 €',
    'Exklusiv in 5 Markenfarben: Pure White · Pearl · Champagne Gold · Magenta · Carbon'
  ];

  function renderLiveHeader(id) {
    closeOverlays();
    const modeIcon = state.mode === 'dark' ? ICO.sun : ICO.moon;
    const modeLabel = state.mode === 'dark' ? 'Gold' : 'Carbon';
    let html = '';

    if (id === 1) {
      /* HEADER 01: Kinetic CoreXY Architectural Bar */
      html = `
        <header class="hdr01 hdr-animate-in">
          <div class="hdr01-rail-strip">
            <div class="wrap hdr01-rail-inner">
              <span id="hdr-usp" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${USPs[uspIndex]}</span>
              <div style="display:flex;align-items:center;gap:0.9rem;flex-shrink:0;">
                <span class="mono hide-sm" style="color:var(--mag);font-weight:600;" id="hdr-xmas">ADVENT 2026</span>
                <span class="mono live-clock" style="color:var(--gold);">--:--:--</span>
              </div>
            </div>
            <svg class="hdr01-extruder-track" viewBox="0 0 1440 4" preserveAspectRatio="none">
              <defs>
                <linearGradient id="h1Beam" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="transparent"/>
                  <stop offset="55%" stop-color="#eddcb6"/>
                  <stop offset="85%" stop-color="#ef3387"/>
                  <stop offset="100%" stop-color="#ffffff"/>
                </linearGradient>
              </defs>
              <rect id="h1-beam-rect" x="0" y="1" width="240" height="2" fill="url(#h1Beam)"/>
            </svg>
          </div>
          <div class="wrap hdr01-main">
            <a href="./startseite.html" class="brand-lockup">
              <strong>Jenny’s</strong>
              <span class="brand-mark-dot" aria-hidden="true"></span>
              <span class="hide-sm">3D Druckparadies</span>
            </a>

            <nav class="nav-rail hide-md" data-sliding-nav>
              <span class="nav-slider"></span>
              <button type="button" class="nav-btn is-active" data-nav-toast="Startseite aktiv">Atelier</button>
              <button type="button" class="nav-btn" data-open-mega>Kollektionen ${ICO.chevron}</button>
              <button type="button" class="nav-btn" data-nav-toast="Advent & 3D-Welt">Advent</button>
              <button type="button" class="nav-btn" data-open-theater>Wie es entsteht</button>
              <button type="button" class="nav-btn" data-jump-ideas>30 Ideen</button>
            </nav>

            <div style="display:flex;align-items:center;gap:0.45rem;">
              <button type="button" class="hdr01-x2d-pill" data-open-theater title="3D-Druck-Theater öffnen">
                <span class="hdr01-mini-canvas"><canvas id="hdr01-mini-3d" width="24" height="24"></canvas></span>
                <span class="live-dot"></span>
                <span class="mono" style="font-weight:700;">X2D LIVE</span>
                <span class="mono hide-sm" style="color:var(--gold);">0,08 mm</span>
              </button>
              <button type="button" class="act-btn" data-open-cmd title="Schnellsuche (⌘K)">${ICO.search}<span class="kbd-chip hide-sm">⌘K</span></button>
              <button type="button" class="act-btn act-btn--icon" data-toggle-mode title="Light / Dark umschalten">${modeIcon}</button>
              <button type="button" class="act-btn act-btn--gold mag-pull" data-add-cart>${ICO.bag}<span>Korb (<span class="cart-num">${state.cart}</span>)</span></button>
            </div>
          </div>
        </header>`;
    } else if (id === 2) {
      /* HEADER 02: VisionOS Floating Spatial Glass Capsule + Scroll-Extruded Rim */
      html = `
        <div class="hdr02-wrap hdr-animate-in">
          <header class="hdr02-capsule liquid-glass">
            <div class="hdr02-edge-rail">
              <div style="position:absolute;left:0;right:0;top:4px;height:2px;border-radius:999px;background:rgba(237,220,182,0.16);overflow:hidden;">
                <div id="h2-rim-line" style="height:100%;width:26%;background:linear-gradient(90deg,#c8a45d,#eddcb6 68%,#ef3387);box-shadow:0 0 12px rgba(239,51,135,0.65);"></div>
              </div>
              <div id="h2-rim-head" style="position:absolute;top:-4px;left:26%;transform:translateX(-50%);width:24px;height:16px;">
                <svg viewBox="0 0 24 16" width="24" height="16" style="display:block;overflow:visible;">
                  <rect x="4" y="1" width="16" height="8" rx="3" fill="#131620" stroke="#eddcb6" stroke-width="1.2"/>
                  <line x1="8" y1="5" x2="16" y2="5" stroke="#eddcb6" stroke-opacity="0.5" stroke-width="1"/>
                  <polygon points="9.5,9 14.5,9 12,13.5" fill="#d4af63"/>
                  <circle cx="12" cy="13.5" r="4.2" fill="#ef3387" opacity="0.55"/>
                  <circle cx="12" cy="13.5" r="1.6" fill="#ffffff"/>
                </svg>
              </div>
            </div>

            <a href="./startseite.html" class="brand-lockup">
              <strong>Jenny’s</strong>
              <span class="hide-sm">3D Atelier</span>
            </a>

            <nav class="nav-rail hide-md" data-sliding-nav>
              <span class="nav-slider"></span>
              <button type="button" class="nav-btn is-active" data-nav-toast="Startseite">Atelier</button>
              <button type="button" class="nav-btn" data-open-mega>Kollektionen ${ICO.chevron}</button>
              <button type="button" class="nav-btn" data-nav-toast="Advent-Special 2026">Advent</button>
              <button type="button" class="nav-btn" data-open-theater>3D Live-Druck</button>
              <button type="button" class="nav-btn" data-jump-ideas>30 Ideen</button>
            </nav>

            <div style="display:flex;align-items:center;gap:0.45rem;">
              <span class="mono hide-md" style="font-size:0.7rem;color:var(--ink-3);padding-right:0.35rem;" id="h2-scroll-readout">0,08 MM · LIVE</span>
              <button type="button" class="act-btn" data-open-cmd>${ICO.search}<span class="hide-sm">Suchen</span><span class="kbd-chip hide-sm">⌘K</span></button>
              <button type="button" class="act-btn act-btn--icon" data-toggle-mode title="Light / Dark">${modeIcon}</button>
              <button type="button" class="act-btn act-btn--gold mag-pull" data-add-cart>${ICO.bag}<span><span class="cart-num">${state.cart}</span></span></button>
            </div>
          </header>
        </div>`;
    } else if (id === 3) {
      /* HEADER 03: Editorial Couture Split Monogram + 5-Color Filament Aura Orbs */
      const dots = AURA_COLORS.map((c, idx) =>
        `<button type="button" class="aura-dot ${idx === state.auraIdx ? 'is-active' : ''}" data-aura="${idx}" title="${c.name}" style="background:${c.hex};"></button>`
      ).join('');
      html = `
        <header class="hdr03 hdr-animate-in">
          <div class="wrap hdr03-grid">
            <nav class="nav-rail hide-md" data-sliding-nav>
              <span class="nav-slider"></span>
              <button type="button" class="nav-btn is-active" data-open-mega>Kollektionen ${ICO.chevron}</button>
              <button type="button" class="nav-btn" data-nav-toast="Advent 2026">Advent</button>
              <button type="button" class="nav-btn" data-open-theater>Atelier X2D</button>
              <button type="button" class="nav-btn" data-jump-ideas>30 Ideen</button>
            </nav>

            <a href="./startseite.html" class="hdr03-center">
              <strong>Jenny’s</strong>
              <small>3D Druckparadies</small>
              <span class="hdr03-beam" aria-hidden="true"></span>
            </a>

            <div style="display:flex;align-items:center;justify-content:flex-end;gap:0.5rem;">
              <div class="aura-swatches hide-sm" title="5 Markenfarben-Aura live umschalten">${dots}</div>
              <button type="button" class="act-btn act-btn--icon" data-open-cmd title="Suche ⌘K">${ICO.search}</button>
              <button type="button" class="act-btn act-btn--icon" data-toggle-mode title="${modeLabel}">${modeIcon}</button>
              <button type="button" class="act-btn act-btn--gold mag-pull" data-add-cart>${ICO.bag}<span class="hide-sm">Korb (<span class="cart-num">${state.cart}</span>)</span></button>
            </div>
          </div>
        </header>`;
    } else {
      /* HEADER 04: Photorealistic Live X2D Chamber Aperture + Spatial Command Bar */
      html = `
        <div class="hdr04-wrap hdr-animate-in">
          <header class="hdr04-shell liquid-glass">
            <div style="display:flex;align-items:center;gap:0.85rem;">
              <a href="./startseite.html" class="brand-lockup">
                <strong>Jenny’s</strong>
                <span class="hide-sm">3D</span>
              </a>

              <button type="button" class="x2d-aperture" data-open-theater title="3D-Bauraum-Kamera groß öffnen">
                <span class="x2d-lens">
                  <img src="./assets/making-printer.jpg" alt="Bambu Lab X2D Live Bauraum" />
                  <span class="x2d-lens-scan"></span>
                </span>
                <span class="x2d-aperture-meta">
                  <strong><span class="live-dot"></span>X2D KAMMER</strong>
                  <small class="mono">65 °C · 0,08 mm · Live</small>
                </span>
              </button>
            </div>

            <button type="button" class="cmd-trigger-wide hide-md" data-open-cmd>
              <span style="display:inline-flex;align-items:center;gap:0.55rem;">${ICO.search}<span>Suche Advent, Vasen, Carbon, X2D…</span></span>
              <span class="kbd-chip">⌘K</span>
            </button>

            <div style="display:flex;align-items:center;gap:0.45rem;">
              <button type="button" class="act-btn hide-sm" data-open-mega>${ICO.layers}<span>Shop</span></button>
              <button type="button" class="act-btn act-btn--icon" data-toggle-mode title="Light / Dark">${modeIcon}</button>
              <button type="button" class="act-btn act-btn--gold mag-pull" data-add-cart>${ICO.bag}<span>Korb (<span class="cart-num">${state.cart}</span>)</span></button>
            </div>
          </header>
        </div>`;
    }

    headerMount.innerHTML = html;
    bindHeaderEvents();
    initSlidingNavs();
    initMagneticPull();
    initCausticGlass();

    if (id === 1) {
      const miniC = document.getElementById('hdr01-mini-3d');
      miniPrinter = miniC ? new Printer3D(miniC, { mini: true, pitch: 0.38 }) : null;
    } else {
      miniPrinter = null;
    }
    updateClock();
  }

  function bindHeaderEvents() {
    headerMount.querySelectorAll('[data-open-mega]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSheet('mega-sheet');
    }));
    headerMount.querySelectorAll('[data-open-theater]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSheet('theater-sheet');
    }));
    headerMount.querySelectorAll('[data-open-cmd]').forEach((b) => b.addEventListener('click', openCmd));
    headerMount.querySelectorAll('[data-toggle-mode]').forEach((b) => b.addEventListener('click', toggleMode));
    headerMount.querySelectorAll('[data-add-cart]').forEach((b) => b.addEventListener('click', () => {
      state.cart = state.cart >= 6 ? 1 : state.cart + 1;
      document.querySelectorAll('.cart-num').forEach((n) => { n.textContent = String(state.cart); });
      showToast(`Warenkorb aktualisiert · ${state.cart} Artikel`);
    }));
    headerMount.querySelectorAll('[data-jump-ideas]').forEach((b) => b.addEventListener('click', () => {
      closeOverlays();
      document.getElementById('ideen-section')?.scrollIntoView({ behavior: 'smooth' });
    }));
    headerMount.querySelectorAll('[data-nav-toast]').forEach((b) => b.addEventListener('click', () => {
      closeOverlays();
      showToast(b.getAttribute('data-nav-toast'));
    }));
    headerMount.querySelectorAll('[data-aura]').forEach((dot) => dot.addEventListener('click', () => {
      applyAura(Number(dot.getAttribute('data-aura')));
    }));
  }

  /* Sliding Spring Pill on Nav Links */
  function initSlidingNavs() {
    document.querySelectorAll('[data-sliding-nav]').forEach((nav) => {
      const slider = nav.querySelector('.nav-slider');
      const btns = nav.querySelectorAll('.nav-btn');
      if (!slider || !btns.length) return;
      const move = (el) => {
        if (!el) return;
        const nr = nav.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        slider.style.left = (er.left - nr.left) + 'px';
        slider.style.width = er.width + 'px';
        slider.style.opacity = '1';
      };
      btns.forEach((btn) => {
        btn.addEventListener('mouseenter', () => move(btn));
        btn.addEventListener('click', () => {
          btns.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          move(btn);
        });
      });
      nav.addEventListener('mouseleave', () => move(nav.querySelector('.nav-btn.is-active') || btns[0]));
      requestAnimationFrame(() => move(nav.querySelector('.nav-btn.is-active') || btns[0]));
    });
  }

  /* ==========================================================================
     6. HERO SYNC, AURA MORPHING & MODE SWITCH
     ========================================================================== */
  function selectHeader(id, scrollTop = false) {
    state.headerId = id;
    const cfg = HEADERS.find((h) => h.id === id) || HEADERS[0];
    renderLiveHeader(id);

    /* Update Hero Editorial Copy */
    document.getElementById('hero-kicker').textContent = cfg.kicker;
    document.getElementById('hero-title').innerHTML = cfg.title;
    document.getElementById('hero-lead').textContent = cfg.lead;
    document.getElementById('hero-try-hint').textContent = cfg.tryHint;
    document.getElementById('hero-specs').innerHTML = cfg.specs.map(([val, lbl]) =>
      `<div class="hero-spec"><strong>${val}</strong><span>${lbl}</span></div>`
    ).join('');

    /* Crossfade Full-Bleed Hero Photography */
    document.querySelectorAll('.hero-bg-img').forEach((img, idx) => {
      img.classList.toggle('is-active', idx === cfg.heroImg);
    });

    /* Sync Dock & 4 Comparison Cards */
    document.querySelectorAll('[data-pick-header]').forEach((el) => {
      const match = Number(el.getAttribute('data-pick-header')) === id;
      el.classList.toggle('is-active', match);
      el.classList.toggle('is-selected', match);
    });

    syncFavButtons();
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyAura(idx) {
    state.auraIdx = idx;
    const a = AURA_COLORS[idx];
    document.documentElement.style.setProperty('--active-aura', a.hex);
    document.documentElement.style.setProperty('--active-aura-rgb', a.rgb);
    document.querySelectorAll('[data-aura]').forEach((d) => {
      d.classList.toggle('is-active', Number(d.getAttribute('data-aura')) === idx);
    });
    showToast(`Markenfarbe aktiv: ${a.name}`);
  }

  function toggleMode() {
    state.mode = state.mode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-mode', state.mode);
    renderLiveHeader(state.headerId);
    document.getElementById('dock-mode-btn').innerHTML = state.mode === 'dark' ? `${ICO.sun}<span class="hide-sm">Gold</span>` : `${ICO.moon}<span class="hide-sm">Carbon</span>`;
    showToast(state.mode === 'dark' ? 'Carbon Obsidian Dark aktiv' : 'Champagne Pearl Light aktiv');
  }

  /* ==========================================================================
     7. OVERLAYS: MEGA-SHEET, 3D THEATER, ⌘K COMMAND PALETTE, FAVORITES DRAWER
     ========================================================================== */
  function closeOverlays() {
    document.getElementById('mega-sheet')?.classList.remove('is-open');
    document.getElementById('theater-sheet')?.classList.remove('is-open');
  }
  function toggleSheet(id) {
    const target = document.getElementById(id);
    const was = target.classList.contains('is-open');
    closeOverlays();
    if (!was) target.classList.add('is-open');
  }

  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdResults = document.getElementById('cmd-results');

  function openCmd() {
    closeOverlays();
    cmdBackdrop.classList.add('is-open');
    cmdInput.value = '';
    renderCmdResults('');
    setTimeout(() => cmdInput.focus(), 60);
  }
  function closeCmd() { cmdBackdrop.classList.remove('is-open'); }

  function renderCmdResults(q) {
    const query = q.trim().toLowerCase();
    const hits = CATALOG.filter((item) => !query || (item.name + ' ' + item.cat).toLowerCase().includes(query));
    cmdResults.innerHTML = hits.length
      ? hits.map((item) => `
          <button type="button" class="cmd-item" data-cmd-pick="${item.name}">
            <img src="${item.img}" alt="${item.name}" />
            <div style="flex:1;min-width:0;">
              <strong style="display:block;font-size:0.86rem;">${item.name}</strong>
              <small style="color:var(--ink-3);font-size:0.74rem;">${item.cat}</small>
            </div>
            <span class="mono" style="font-size:0.78rem;font-weight:600;color:var(--gold);">${item.price}</span>
          </button>
        `).join('')
      : `<div style="padding:1.4rem;text-align:center;font-size:0.84rem;color:var(--ink-3);">Keine Treffer für „${q}“ — versuche Advent, Vase, Carbon oder X2D.</div>`;

    cmdResults.querySelectorAll('[data-cmd-pick]').forEach((b) => b.addEventListener('click', () => {
      showToast('Ausgewählt: ' + b.getAttribute('data-cmd-pick'));
      closeCmd();
    }));
  }

  cmdInput.addEventListener('input', () => renderCmdResults(cmdInput.value));
  cmdBackdrop.addEventListener('click', (e) => { if (e.target === cmdBackdrop) closeCmd(); });
  document.getElementById('cmd-close-btn').addEventListener('click', closeCmd);

  /* Keyboard Shortcuts: ⌘K / Ctrl+K, Arrows ←/→, 1–4, Esc */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdBackdrop.classList.contains('is-open') ? closeCmd() : openCmd();
      return;
    }
    if (e.key === 'Escape') {
      closeOverlays();
      closeCmd();
      document.getElementById('fav-drawer')?.classList.remove('is-open');
      return;
    }
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') selectHeader(state.headerId >= 4 ? 1 : state.headerId + 1);
    if (e.key === 'ArrowLeft') selectHeader(state.headerId <= 1 ? 4 : state.headerId - 1);
    if (['1', '2', '3', '4'].includes(e.key)) selectHeader(Number(e.key));
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#mega-sheet') && !e.target.closest('#theater-sheet') && !e.target.closest('#live-header-mount')) {
      closeOverlays();
    }
  });

  /* ==========================================================================
     8. POINTER CAUSTIC REFRACTION & MAGNETIC PULL
     ========================================================================== */
  function initCausticGlass() {
    document.querySelectorAll('.liquid-glass').forEach((el) => {
      if (el.dataset.causticBound) return;
      el.dataset.causticBound = '1';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  function initMagneticPull() {
    document.querySelectorAll('.mag-pull').forEach((el) => {
      if (el.dataset.magBound) return;
      el.dataset.magBound = '1';
      el.addEventListener('pointermove', (e) => {
        if (state.paused) return;
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ==========================================================================
     9. SCROLL SYNC & HEADER 01 / 02 CONTINUOUS EXTRUDER ANIMATION
     ========================================================================== */
  let h1BeamX = 0;
  let h2IdlePos = 24;
  let h2IdleDir = 1;

  function onScroll() {
    const sy = window.scrollY;
    document.body.classList.toggle('is-scrolled', sy > 36);
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollPct = Math.min(1, Math.max(0, sy / maxS));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function updateClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const txt = `${p(now.getDate())}.${p(now.getMonth() + 1)}.${now.getFullYear()} · ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    document.querySelectorAll('.live-clock').forEach((el) => { el.textContent = txt; });
    const xmas = new Date(now.getFullYear(), 11, 24, 23, 59, 59);
    if (now > xmas) xmas.setFullYear(xmas.getFullYear() + 1);
    const days = Math.max(0, Math.ceil((xmas - now) / (1000 * 60 * 60 * 24)));
    const xEl = document.getElementById('hdr-xmas');
    if (xEl) xEl.textContent = days === 0 ? 'FROHE WEIHNACHTEN' : `NOCH ${days} TAGE BIS WEIHNACHTEN`;
  }
  setInterval(updateClock, 1000);
  setInterval(() => {
    if (state.paused) return;
    uspIndex = (uspIndex + 1) % USPs.length;
    const uEl = document.getElementById('hdr-usp');
    if (uEl) uEl.textContent = USPs[uspIndex];
  }, 4500);

  /* ==========================================================================
     10. AMBIENT CHAMPAGNE BOKEH / SNOW PARTICLE ENGINE
     ========================================================================== */
  const fxCanvas = document.getElementById('fx-ambient-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const particles = Array.from({ length: 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.2 + Math.random() * 2.6,
    vy: 0.00025 + Math.random() * 0.00055,
    vx: (Math.random() - 0.5) * 0.0002,
    ph: Math.random() * Math.PI * 2,
    mag: Math.random() < 0.25
  }));

  function drawAmbientFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    if (fxCanvas.width !== Math.round(w * dpr) || fxCanvas.height !== Math.round(h * dpr)) {
      fxCanvas.width = Math.round(w * dpr);
      fxCanvas.height = Math.round(h * dpr);
    }
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, w, h);
    if (state.fxMode === 'off') return;

    particles.forEach((pt) => {
      if (!state.paused) {
        pt.y += state.fxMode === 'snow' ? pt.vy * 1.45 : -pt.vy * 0.55;
        pt.x += pt.vx + Math.sin(pt.ph) * 0.00018;
        pt.ph += 0.015;
        if (pt.y > 1.04) { pt.y = -0.04; pt.x = Math.random(); }
        if (pt.y < -0.04) { pt.y = 1.04; pt.x = Math.random(); }
        if (pt.x > 1.04) pt.x = -0.04;
        if (pt.x < -0.04) pt.x = 1.04;
      }
      const px = pt.x * w, py = pt.y * h;
      const g = fxCtx.createRadialGradient(px, py, 0, px, py, pt.r * 3.2);
      if (state.fxMode === 'snow') {
        g.addColorStop(0, 'rgba(255,255,255,0.72)');
        g.addColorStop(1, 'transparent');
      } else {
        g.addColorStop(0, pt.mag ? 'rgba(239,51,135,0.42)' : 'rgba(237,220,182,0.48)');
        g.addColorStop(1, 'transparent');
      }
      fxCtx.fillStyle = g;
      fxCtx.beginPath();
      fxCtx.arc(px, py, pt.r * 3.2, 0, Math.PI * 2);
      fxCtx.fill();
    });
  }

  /* ==========================================================================
     11. 30 MODERN 2026 IDEAS BENTO + FAVORITES SYSTEM
     ========================================================================== */
  const ideasBento = document.getElementById('ideas-bento');
  const ideasSearch = document.getElementById('ideas-search');

  function toggleFavorite(key) {
    if (state.favorites.has(key)) {
      state.favorites.delete(key);
      showToast('Von Favoriten entfernt');
    } else {
      state.favorites.add(key);
      showToast('Gemerkt: ' + key);
    }
    syncFavButtons();
    renderIdeas();
  }

  function syncFavButtons() {
    const cnt = state.favorites.size;
    document.getElementById('dock-fav-cnt').textContent = String(cnt);
    document.getElementById('tab-fav-cnt').textContent = String(cnt);

    const activeHdrKey = `HEADER 0${state.headerId}: ${HEADERS[state.headerId - 1].short}`;
    const heroFavBtn = document.getElementById('hero-fav-btn');
    if (heroFavBtn) {
      const isF = state.favorites.has(activeHdrKey);
      heroFavBtn.innerHTML = `${ICO.star}<span>${isF ? 'Header 0' + state.headerId + ' gemerkt' : 'Header 0' + state.headerId + ' merken'}</span>`;
    }

    const favList = document.getElementById('fav-list');
    if (favList) {
      favList.innerHTML = cnt
        ? Array.from(state.favorites).map((k) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.6rem;padding:0.62rem 0.78rem;border-radius:14px;border:1px solid var(--hairline);background:rgba(255,255,255,0.03);font-size:0.8rem;">
              <span>${k}</span>
              <button type="button" data-rm-fav="${k}" style="border:0;background:transparent;color:var(--ink-3);cursor:pointer;">✕</button>
            </div>
          `).join('')
        : `<p style="color:var(--ink-3);font-size:0.84rem;margin:0;">Noch keine Favoriten markiert. Markiere oben deinen Lieblings-Header oder einzelne Ideen mit ★.</p>`;
      favList.querySelectorAll('[data-rm-fav]').forEach((b) => b.addEventListener('click', () => toggleFavorite(b.getAttribute('data-rm-fav'))));
    }
  }

  function renderIdeas() {
    const q = state.ideaQuery.trim().toLowerCase();
    const list = IDEAS_30.filter((item) => {
      const fk = `Idee #${String(item.id).padStart(2, '0')}: ${item.title}`;
      if (state.ideaCat === 'favs' && !state.favorites.has(fk)) return false;
      if (state.ideaCat !== 'all' && state.ideaCat !== 'favs' && item.cat !== state.ideaCat) return false;
      if (q && !(item.title + ' ' + item.desc + ' ' + item.why + ' ' + item.catLabel + ' ' + item.tech).toLowerCase().includes(q)) return false;
      return true;
    });

    ideasBento.innerHTML = list.length ? list.map((item) => {
      const num = String(item.id).padStart(2, '0');
      const fk = `Idee #${num}: ${item.title}`;
      const isFav = state.favorites.has(fk);
      return `
        <article class="idea-tile liquid-glass">
          <div>
            <div class="idea-tile-head">
              <span class="idea-num">#${num} · ${item.catLabel}</span>
              <span class="idea-tag">${item.tech}</span>
            </div>
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
            <div class="idea-impact"><strong>2026 Effekt:</strong> ${item.why}</div>
          </div>
          <div class="idea-tile-foot">
            ${item.live
              ? `<button type="button" class="idea-try" data-try-hdr="${item.live}">In Header 0${item.live} testen ${ICO.arrowUp}</button>`
              : `<span class="mono" style="font-size:0.68rem;color:var(--ink-3);">Modular kombinierbar</span>`
            }
            <button type="button" class="star-btn ${isFav ? 'is-fav' : ''}" data-star="${fk}">${ICO.star}<span>${isFav ? 'Gemerkt' : 'Merken'}</span></button>
          </div>
        </article>
      `;
    }).join('') : `<div style="grid-column:1/-1;text-align:center;padding:3rem;border-radius:24px;border:1px solid var(--hairline);color:var(--ink-3);">Keine Ideen für diesen Filter gefunden.</div>`;

    ideasBento.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', () => toggleFavorite(b.getAttribute('data-star'))));
    ideasBento.querySelectorAll('[data-try-hdr]').forEach((b) => b.addEventListener('click', () => {
      selectHeader(Number(b.getAttribute('data-try-hdr')), true);
      showToast(`Header 0${b.getAttribute('data-try-hdr')} oben live aktiviert!`);
    }));
    initCausticGlass();
  }

  /* ==========================================================================
     12. WIRE STATIC CONTROLS & START MASTER 60FPS LOOP
     ========================================================================== */
  const heroPrinter = new Printer3D(document.getElementById('hero-3d-canvas'));
  const theaterPrinter = new Printer3D(document.getElementById('theater-3d-canvas'), { yaw: 0.9, pitch: 0.36 });

  document.querySelectorAll('[data-pick-header]').forEach((el) => {
    el.addEventListener('click', () => selectHeader(Number(el.getAttribute('data-pick-header')), el.classList.contains('arch-card')));
  });

  document.querySelectorAll('[data-shape]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shape = btn.getAttribute('data-shape');
      heroPrinter.progress = 0.14;
      theaterPrinter.progress = 0.14;
      document.querySelectorAll('[data-shape]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-shape') === state.shape));
    });
  });

  document.querySelectorAll('[data-aura-btn]').forEach((b) => {
    b.addEventListener('click', () => applyAura(Number(b.getAttribute('data-aura-btn'))));
  });

  document.getElementById('hero-fav-btn').addEventListener('click', () => {
    toggleFavorite(`HEADER 0${state.headerId}: ${HEADERS[state.headerId - 1].short}`);
  });
  document.getElementById('hero-theater-btn').addEventListener('click', () => toggleSheet('theater-sheet'));
  document.getElementById('theater-close-btn').addEventListener('click', closeOverlays);
  document.getElementById('mega-close-btn').addEventListener('click', closeOverlays);
  document.querySelectorAll('#mega-sheet .mega-card').forEach((c) => c.addEventListener('click', () => {
    showToast('Kollektion geöffnet: ' + c.querySelector('strong').textContent);
    closeOverlays();
  }));

  document.getElementById('dock-mode-btn').addEventListener('click', toggleMode);
  document.getElementById('dock-fx-btn').addEventListener('click', () => {
    state.fxMode = state.fxMode === 'gold' ? 'snow' : (state.fxMode === 'snow' ? 'off' : 'gold');
    const lbl = state.fxMode === 'gold' ? 'Gold' : (state.fxMode === 'snow' ? 'Schnee' : 'Aus');
    document.getElementById('dock-fx-lbl').textContent = lbl;
    showToast('Atmosphäre: ' + lbl);
  });
  document.getElementById('dock-pause-btn').addEventListener('click', () => {
    state.paused = !state.paused;
    document.getElementById('dock-pause-btn').innerHTML = state.paused ? ICO.play : ICO.pause;
    showToast(state.paused ? 'Animationen pausiert' : '60fps Animationen aktiv');
  });
  document.getElementById('dock-fav-btn').addEventListener('click', () => {
    document.getElementById('fav-drawer').classList.toggle('is-open');
  });
  document.getElementById('fav-close-btn').addEventListener('click', () => {
    document.getElementById('fav-drawer').classList.remove('is-open');
  });
  document.getElementById('copy-fav-btn').addEventListener('click', () => {
    if (!state.favorites.size) { showToast('Markiere erst mindestens 1 Favoriten mit ★'); return; }
    const txt = 'Meine 2026 Header-Favoriten für Jenny’s 3D Druckparadies:\n- ' + Array.from(state.favorites).join('\n- ');
    navigator.clipboard?.writeText(txt).then(
      () => showToast('Favoriten in die Zwischenablage kopiert!'),
      () => showToast(`${state.favorites.size} Favoriten ausgewählt`)
    );
  });

  document.querySelectorAll('.f-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ideaCat = btn.getAttribute('data-cat');
      document.querySelectorAll('.f-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderIdeas();
    });
  });
  ideasSearch.addEventListener('input', () => {
    state.ideaQuery = ideasSearch.value;
    renderIdeas();
  });

  /* Master 60fps Animation Loop */
  function loop() {
    heroPrinter.render();
    theaterPrinter.render();
    if (miniPrinter) miniPrinter.render();
    drawAmbientFx();

    /* Header 01 gliding top extruder laser */
    const h1Beam = document.getElementById('h1-beam-rect');
    if (h1Beam && !state.paused) {
      h1BeamX = (h1BeamX + 4.2) % 1680;
      h1Beam.setAttribute('x', String(h1BeamX - 240));
    }

    /* Header 02 scroll-linked (or gentle idle) nozzle riding the glass rim */
    const h2Line = document.getElementById('h2-rim-line');
    const h2Head = document.getElementById('h2-rim-head');
    if (h2Line && h2Head) {
      let pct;
      if (state.scrollPct > 0.015) {
        pct = 4 + state.scrollPct * 94;
      } else {
        if (!state.paused) {
          h2IdlePos += 0.24 * h2IdleDir;
          if (h2IdlePos >= 92) h2IdleDir = -1;
          if (h2IdlePos <= 10) h2IdleDir = 1;
        }
        pct = h2IdlePos;
      }
      const pctStr = pct.toFixed(2) + '%';
      h2Line.style.width = pctStr;
      h2Head.style.left = pctStr;
      const ro = document.getElementById('h2-scroll-readout');
      if (ro) ro.textContent = state.scrollPct > 0.015 ? `SCROLL ${Math.round(state.scrollPct * 100)} %` : `X2D · ${Math.round(pct)} %`;
    }

    requestAnimationFrame(loop);
  }

  /* Boot */
  selectHeader(1);
  renderIdeas();
  syncFavButtons();
  initCausticGlass();
  initMagneticPull();
  requestAnimationFrame(loop);
})();
