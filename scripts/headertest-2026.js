/* ==========================================================================
   Jenny's 3D Druckparadies — HEADERTEST 2026 (Kompakt & Voll Funktionsfähig)
   4 passende 2026 Crystal Liquid-Glass Header (96–118px) über echter Startseite
   Alle echten Shop-Funktionen eingebaut + dezente 3D-Drucker + 30 Ideen
   ========================================================================== */

(() => {
  'use strict';

  /* Hairline 2026 SVG Icons */
  const ICO = {
    search: '<svg class="ht-ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg class="ht-ico" viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    heart: '<svg class="ht-ico" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9-8.8C1.7 8 3.6 5 6.8 5c1.9 0 3.3 1 5.2 3 1.9-2 3.3-3 5.2-3 3.2 0 5.1 3 3.8 6.2C19 15.5 12 20 12 20Z"/></svg>',
    snow: '<svg class="ht-ico" viewBox="0 0 24 24"><path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5"/></svg>',
    sun: '<svg class="ht-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/></svg>',
    moon: '<svg class="ht-ico" viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>',
    chev: '<svg class="ht-ico ht-ico--sm" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    menu: '<svg class="ht-ico" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    check: '<svg class="ht-ico ht-ico--sm" viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    star: '<svg class="ht-ico ht-ico--sm" viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>',
    x: '<svg class="ht-ico" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  /* Real Catalog (for Live Search & Cart Drawer) */
  const PRODUCTS = [
    { id: 'aura-vase', name: 'Aura Spiral Vase (0,08 mm)', cat: 'Vasen & Skulpturen', price: 89, img: './assets/hero-sculpture.jpg' },
    { id: 'adv-kranz', name: 'Nordic Spiral Adventskranz (4-fach LED)', cat: 'Advent & Licht', price: 69, img: './assets/advent-wreath.jpg' },
    { id: 'adv-kalender', name: 'Hexa-Pyramide Adventskalender (24 Boxen)', cat: 'Advent · Kalender', price: 129, img: './assets/advent-calendar.jpg' },
    { id: 'adv-tanne', name: 'Aurora Spiral-Leuchttanne (LED 2700K)', cat: 'Advent & Licht', price: 54, img: './assets/advent-tree-lantern.jpg' },
    { id: 'adv-sterne', name: 'Kristall-Sternen-Set (6 Anhänger + Gravur)', cat: 'Advent · Gravur', price: 34, img: './assets/advent-stars-table.jpg' },
    { id: 'lumiere-duo', name: 'Lumière Gold Plinth Duo', cat: 'Vasen & Skulpturen', price: 139, img: './assets/liquid-glass-gold-hero.jpg' },
    { id: 'couture-trio', name: 'Couture Console Trio', cat: 'Kunstobjekte', price: 219, img: './assets/liquid-glass-magenta-couture.jpg' },
    { id: 'solis-lamp', name: 'Solis Pleat LED-Tischleuchte', cat: 'Lichtobjekte', price: 149, img: './assets/product-lamp.jpg' },
    { id: 'noir-bowl', name: 'Noir Cellular Bowl (Carbon PA-CF)', cat: 'Carbon Edition', price: 119, img: './assets/product-carbon.jpg' },
    { id: 'x2d-info', name: 'Bambu Lab X2D Dual-Nozzle & 0,08 mm Technik', cat: 'Wie es entsteht', price: 0, img: './assets/making-printer.jpg' }
  ];

  const HEADER_META = {
    1: {
      name: '01 · Crystal CoreXY Bar (~114 px)',
      desc: 'Aufgeräumte 2026 Weiterentwicklung deines Headers: kompakter animierter CoreXY-3D-Drucker direkt im Top-Streifen, sofort tippbare Live-Suche, Foto-Dropdowns, Merkliste & Korb.'
    },
    2: {
      name: '02 · Floating Liquid-Glass Capsule (~96 px)',
      desc: 'Ultrakompakte, freischwebende VisionOS-Glaskapsel mit Scroll-gekoppeltem CNC-Druckkopf auf der Oberkante, allen 6 Nav-Punkten, ausfahrbarer Live-Suche & Versand-Anzeige.'
    },
    3: {
      name: '03 · Live X2D Mini-Kamera + Smart-Chip Shop (~116 px)',
      desc: 'Klickbares 122×34 px X2D-Bauraum-Fenster (echtes Makro-Druckbild + Laser-Scan → öffnet 360° 3D-Drucker-Popover) + Live-Suche mit Schnell-Chips & Gratis-Versand-Balken.'
    },
    4: {
      name: '04 · Couture Split + Filamentspule & 5 Farben (~110 px)',
      desc: 'Luxuriöse 3-Spalten-Symmetrie mit zentriertem „Jenny’s“ Monogramm, drehender Mini-Filamentspule im Top-Band, 5 klickbaren Markenfarben-Dots & zentrierter Navigation.'
    }
  };

  const BRAND_COLORS = [
    { name: 'Champagne Gold', hex: '#e9d4a2', rgb: '233, 212, 162' },
    { name: 'Premium Magenta', hex: '#f44a98', rgb: '244, 74, 152' },
    { name: 'Liquid Silver', hex: '#e6eef9', rgb: '230, 238, 249' },
    { name: 'Pure White', hex: '#ffffff', rgb: '255, 255, 255' },
    { name: 'Carbon Graphite', hex: '#9ea8bd', rgb: '158, 168, 189' }
  ];

  const IDEAS_30 = [
    { id: 1, cat: 'printer', catLabel: '3D-Drucker', tech: 'Mini-CoreXY', live: 1, title: 'Kompakter CoreXY-Druckkopf-Track im 28px Top-Band', desc: 'Statt riesigem Banner fährt ein dezenter 96×18 px 3D-Druckkopf direkt im schmalen Top-Streifen hin und her — Klick öffnet die 3D-Ansicht.', why: 'Sofortiger 3D-Druck-Charakter ohne dem Hero Höhe zu rauben.' },
    { id: 2, cat: 'printer', catLabel: '3D-Drucker', tech: 'Scroll-Düse', live: 2, title: 'Mini-Druckkopf auf der oberen Glaskante (Scroll-Sync)', desc: 'Eine präzise 22 px CNC-Düse gleitet beim Scrollen auf der oberen Rahmenlinie der Glaskapsel entlang und zieht eine Gold-Magenta-Linie.', why: 'Verbindet Scroll-Fortschritt elegant mit eurem 3D-Handwerk.' },
    { id: 3, cat: 'printer', catLabel: '3D-Drucker', tech: 'Live-Linse', live: 3, title: '122×34 px X2D Live-Kamera-Fenster im Header', desc: 'Echtes Makro-Druckbild mit animiertem Laser-Scan & 65 °C Status direkt neben dem Logo — Klick vergrößert zum drehbaren 3D-Kammer-Popover.', why: 'Fotorealistisch, platzsparend und später 1:1 mit echtem X2D-Clip füllbar.' },
    { id: 4, cat: 'printer', catLabel: '3D-Drucker', tech: 'SVG Spule', live: 4, title: 'Drehende 15 px Mini-Filamentspule im Promo-Streifen', desc: 'Eine filigrane Vektor-Spule dreht sich ruhig links im Top-Band neben dem wechselnden Vorteilssatz.', why: '0 % CPU-Last, absolut ruhig und sofort sympathisch.' },
    { id: 5, cat: 'printer', catLabel: '3D-Drucker', tech: 'Laser-Sweep', live: 4, title: '0,08 mm Laser-Schimmer unter dem „Jenny’s“-Logo', desc: 'Unter dem zentrierten Schriftzug wandert alle 3 Sekunden ein 1,5 px feiner Silber-Gold-Magenta-Lichtpunkt entlang.', why: 'Edle High-End-Signatur statt greller Blink-Effekte.' },

    { id: 6, cat: 'layout', catLabel: 'Layout 2026', tech: 'Auto-Collapse', live: 1, title: 'Top-Streifen klappt beim Scrollen auf 0 px ein', desc: 'Oben am Seitenstart sichtbar (Uhr, Countdown, Mini-Drucker); ab 35 px Scroll schmilzt der Top-Streifen butterweich weg.', why: 'Beim Stöbern bleibt der Header ultra-kompakt (~84 px).' },
    { id: 7, cat: 'layout', catLabel: 'Layout 2026', tech: 'VisionOS Pill', live: 2, title: 'Schwebende Crystal Liquid-Glass Kapsel (~96 px)', desc: 'Abgerundete Glas-Kapsel schwebt 8 px unter dem Rand und zieht sich beim Scrollen von 1340 px auf 1240 px zusammen.', why: 'Ultramoderne 2026 Optik, spart über 20 % vertikale Höhe.' },
    { id: 8, cat: 'layout', catLabel: 'Layout 2026', tech: '3-Col Grid', live: 4, title: 'Symmetrischer Couture-Split (Suche · Logo · Farben)', desc: 'Suche links, zentriertes Monogramm in der Mitte, 5 Markenfarben & Korb rechts — darunter sauber zentrierte Hauptnavigation.', why: 'Perfekt ausgewogene Luxus-Proportionen.' },
    { id: 9, cat: 'layout', catLabel: 'Layout 2026', tech: 'Crystal Rim', live: 1, title: 'Echte Silber-Gold-Magenta Glas-Lichtkante', desc: 'Hauchdünne Lichtbrechung (oben Silber-Weiß, unten Champagne-Gold) exakt passend zur Crystal-Glass Startseite.', why: 'Header und Bento-Startseite wirken wie aus einem Guss.' },
    { id: 10, cat: 'layout', catLabel: 'Layout 2026', tech: 'Focus-Expand', live: 4, title: 'Kompakte Suche, die sich beim Anklicken sanft dehnt', desc: 'Im Ruhezustand schlanke 245 px breit; sobald der Kunde hineinklickt, gleitet das Suchfeld geschmeidig auf 350 px auf.', why: 'Mehr Ruhe im Header bei voller Sofort-Tippbarkeit.' },

    { id: 11, cat: 'shop', catLabel: 'Shop-Funktion', tech: 'Foto-Suche', live: 1, title: 'Live-Suche mit Produktfoto, Preis & „+ Korb“ Direktbutton', desc: 'Beim Tippen erscheinen sofort echte Studiofotos inkl. Preis und einem direkten „+ Korb“-Button ohne Umweg.', why: 'Kunden legen gesuchte Artikel in 2 Sekunden in den Warenkorb.' },
    { id: 12, cat: 'shop', catLabel: 'Shop-Funktion', tech: 'Quick-Chips', live: 3, title: '1-Klick Schnell-Chips direkt in der Suche', desc: 'Klick ins Suchfeld zeigt sofort Chips für Advent, Vasen, LED, Carbon & X2D — ein Fingertipp filtert die Treffer.', why: 'Ideal für Handy-Besucher, die nicht tippen möchten.' },
    { id: 13, cat: 'shop', catLabel: 'Shop-Funktion', tech: 'Foto-Dropdown', live: 1, title: '2-Spalten Crystal-Glass Dropdown mit Live-Bildwechsel', desc: 'Fährst du in „Online-Shop ▾“ über Vasen, LED oder Carbon, wechselt rechts im Dropdown sofort das passende Atelier-Foto.', why: 'Verkaufsstärker und moderner als reine Textlisten.' },
    { id: 14, cat: 'shop', catLabel: 'Shop-Funktion', tech: 'Warenkorb-Drawer', live: 1, title: 'Echter Slide-In Warenkorb mit Gratis-Versand-Balken', desc: 'Klick auf „Korb (1)“ öffnet rechts den Glas-Warenkorb mit +/− Menge und automatischer Berechnung bis 120 € Versandfrei.', why: 'Volle E-Commerce-Funktion direkt am Header gekoppelt.' },
    { id: 15, cat: 'shop', catLabel: 'Shop-Funktion', tech: 'Merkliste ♥', live: 1, title: 'Wunschliste (♥) mit Live-Zähler neben dem Korb', desc: 'Ein schlankes Haarlinien-Herz speichert gemerkte Geschenk-Ideen mit rotem/magenta Zähler.', why: 'Besonders stark vor Weihnachten für Geschenk-Vergleiche.' },

    { id: 16, cat: 'interact', catLabel: 'Micro-FX', tech: 'Spring Pill', live: 1, title: 'Flüssig gleitende Glas-Pille in der Navigationszeile', desc: 'Beim Überfahren der 6 Menüpunkte gleitet die aktive Kristall-Kapsel per Federphysik butterweich mit.', why: 'Fühlt sich sofort nach 2026 Premium-Software an.' },
    { id: 17, cat: 'interact', catLabel: 'Micro-FX', tech: 'Caustic Hover', live: 1, title: 'Maus-folgender Kristall-Lichtschein im Header-Glas', desc: 'Ein weicher Silber-Gold-Reflex wandert sanft mit dem Mauszeiger über die gesamte Header-Fläche mit.', why: 'Macht das Liquid Glass physisch greifbar.' },
    { id: 18, cat: 'interact', catLabel: 'Micro-FX', tech: '5 Farbpunkte', live: 4, title: '5 klickbare Markenfarben-Dots im Header', desc: 'Gold, Magenta, Silber, Weiß & Carbon direkt anklickbar — färben Akzentlinie, Badge & 3D-Drucker sofort live um.', why: 'Spielt eure 5 Markenfarben interaktiv aus.' },
    { id: 19, cat: 'interact', catLabel: 'Micro-FX', tech: 'Shortcut ⌘K', live: 1, title: 'Tastatur-Shortcut ⌘K / Ctrl+K springt direkt in die Suche', desc: 'Desktop-Besucher drücken einfach ⌘K oder Ctrl+K und können sofort tippen.', why: 'Kleines Detail, das Technik-Fans sofort lieben.' },
    { id: 20, cat: 'interact', catLabel: 'Micro-FX', tech: 'Hairline SVGs', live: 1, title: 'Feine 1,7 px Vektor-Icons statt klobiger Standard-Emojis', desc: 'Suche, Korb, Herz, Schneeflocke, Menü und Pfeile als gestochen scharfe Haarlinien-SVGs.', why: 'Wirkt 10x edler und konsistenter auf Windows, Mac & iPhone.' },

    { id: 21, cat: 'season', catLabel: 'Saison & Zeit', tech: 'Live-Uhr', live: 1, title: 'Ruhige Sekundenuhr mit Tabular-Nums (kein Zittern)', desc: 'Datum & exakte Uhrzeit mit Sekunden in feiner Monospace-Pille ohne hüpfende Ziffern.', why: 'Präzise wie ein Instrument, ohne die Navigation zu stören.' },
    { id: 22, cat: 'season', catLabel: 'Saison & Zeit', tech: 'Advent-Pill', live: 1, title: 'Weihnacht-Schalter steuert Lichterkette, Schnee & Countdown', desc: 'Ein einziger Button schaltet nahtlos zwischen Winter-/Advent-Erlebnis und neutralem Ganzjahres-Modus um.', why: 'Ein Klick macht die Seite saisonal oder ganzjährig clean.' },
    { id: 23, cat: 'season', catLabel: 'Saison & Zeit', tech: 'USP-Rotation', live: 1, title: 'Weicher 1-Satz-USP-Wechsel statt überladener Textzeile', desc: 'Alle 4 Sekunden wechselt im Top-Streifen ruhig ein einzelner Vorteilssatz (Gravur, Versand, X2D, Markenfrei).', why: 'Bleibt auch auf 13"-Laptops komplett ohne Abschneiden lesbar.' },
    { id: 24, cat: 'season', catLabel: 'Saison & Zeit', tech: 'Shipping-Bar', live: 3, title: 'Kompakter Gratis-Versand-Balken direkt im Top-Streifen', desc: 'Zeigt live „Noch 31 € bis Versandkostenfrei ab 120 €“ mit zartem Gold-Magenta-Fortschrittsbalken.', why: 'Erhöht unaufdringlich den durchschnittlichen Bestellwert.' },
    { id: 25, cat: 'season', catLabel: 'Saison & Zeit', tech: 'Dark/Light', live: 1, title: 'Nahtloser Carbon-Dark ↔ Champagne-Gold Switch', desc: 'Ein Klick wechselt den kompletten Header samt Glas-Optik, Suche und Startseite zwischen Dark & Light.', why: 'Funktioniert tagsüber im Sonnenlicht wie abends im Dark Mode.' },

    { id: 26, cat: 'mobile', catLabel: 'Mobile & Trust', tech: 'Trust Popover', live: 1, title: 'Klickbares „✓ BAMBU LAB X2D · 100 % MARKENFREI“ Siegel', desc: 'Ein Klick öffnet ein kompaktes Info-Fenster zu Eigenentwürfen, 0,08 mm Präzision & rechtssicherem Auftragsdruck.', why: 'Verwandelt ein bloßes Text-Badge in ein echtes Vertrauens-Feature.' },
    { id: 27, cat: 'mobile', catLabel: 'Mobile & Trust', tech: 'Mobile Drawer', live: 1, title: 'Sauberes Slide-In Smartphone-Menü (☰) mit Suche & Kategorien', desc: 'Auf Mobilgeräten klappen alle 6 Menüpunkte, Unterkategorien und die Suche ordentlich im Glas-Drawer auf.', why: 'Perfekt bedienbar auf jedem Smartphone ohne horizontales Scrollen.' },
    { id: 28, cat: 'mobile', catLabel: 'Mobile & Trust', tech: 'Compact Height', live: 2, title: 'Strenges Höhen-Budget (96–116 px) über dem Hero', desc: 'Der Header bleibt bewusst schlank, damit deine Bento-Hero-Fotos sofort beim Öffnen voll im Blickfeld sitzen.', why: 'Kein überdimensionierter Kopf — 85 % des Bildschirms gehören deinen Produkten.' },
    { id: 29, cat: 'mobile', catLabel: 'Mobile & Trust', tech: '60fps GPU', live: 1, title: 'Akku- & Performance-schonende Animationen', desc: 'Mini-Drucker & Laser-Scan pausieren sauber im Hintergrund-Tab und respektieren reduzierte Bewegung.', why: 'Flüssig in Chrome ohne Lüfterrauschen.' },
    { id: 30, cat: 'mobile', catLabel: 'Mobile & Trust', tech: 'Modular Drop-In', live: 1, title: '1:1 austauschbar mit deiner echten Startseite', desc: 'Alle IDs, Dropdown-Links und Korb-Funktionen entsprechen exakt deiner bestehenden Startseite.', why: 'Sobald du 01–04 wählst, bauen wir es in 2 Minuten direkt in startseite.html ein.' }
  ];

  /* ==========================================================================
     STATE
     ========================================================================== */
  const state = {
    headerId: 1,
    mode: 'dark',
    season: 'winter', /* winter | off */
    colorIdx: 0,
    shape: 'vase',
    cart: [{ id: 'aura-vase', qty: 1 }],
    wishlist: new Set(['adv-kranz']),
    favorites: new Set(),
    ideaCat: 'all',
    ideaQuery: '',
    scrollPct: 0,
    uspIdx: 0
  };

  const USPs = [
    'Advent-Special 2026 · Gratis-Bodengravur · Versandkostenfrei ab 120 €',
    'Bambu Lab X2D Dual-Nozzle · Seidenglatte 0,08 mm Schichtpräzision',
    '100 % markenfreie Eigenentwürfe · Direkt aus Jenny’s 3D-Atelier'
  ];

  const toastEl = document.getElementById('ht-toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2300);
  }

  function cartStats() {
    let count = 0, sum = 0;
    state.cart.forEach((entry) => {
      const p = PRODUCTS.find((x) => x.id === entry.id);
      if (p) { count += entry.qty; sum += p.price * entry.qty; }
    });
    const remain = Math.max(0, 120 - sum);
    const pct = Math.min(100, Math.round((sum / 120) * 100));
    return { count, sum, remain, pct };
  }

  function addToCart(prodId) {
    const p = PRODUCTS.find((x) => x.id === prodId);
    if (!p || p.price === 0) { showToast(p ? p.name : 'Atelier-Info geöffnet'); return; }
    const existing = state.cart.find((e) => e.id === prodId);
    if (existing) existing.qty += 1;
    else state.cart.push({ id: prodId, qty: 1 });
    syncCartUI();
    showToast(`„${p.name}“ in den Korb gelegt`);
  }

  function syncCartUI() {
    const { count, sum, remain, pct } = cartStats();
    document.querySelectorAll('[data-ht-cart-cnt]').forEach((el) => { el.textContent = String(count); });
    document.querySelectorAll('[data-ht-ship-txt]').forEach((el) => {
      el.textContent = remain === 0 ? 'Gratis-Versand erreicht!' : `Noch ${remain} € bis Versandfrei`;
    });
    document.querySelectorAll('[data-ht-ship-bar]').forEach((el) => { el.style.width = pct + '%'; });
    document.querySelectorAll('[data-ht-wish-cnt]').forEach((el) => { el.textContent = String(state.wishlist.size); });

    const listEl = document.getElementById('ht-cart-items');
    if (listEl) {
      listEl.innerHTML = state.cart.length ? state.cart.map((entry) => {
        const p = PRODUCTS.find((x) => x.id === entry.id);
        return `
          <div style="display:flex;align-items:center;gap:0.65rem;padding:0.55rem;border-radius:14px;border:1px solid rgba(232,240,255,0.14);background:rgba(255,255,255,0.04);">
            <img src="${p.img}" alt="${p.name}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex-shrink:0;" />
            <div style="flex:1;min-width:0;">
              <strong style="display:block;font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</strong>
              <span class="mono" style="font-size:0.74rem;color:var(--ht-accent);">${p.price},00 €</span>
            </div>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              <button type="button" class="ht-btn ht-btn--icon" style="width:26px;height:26px;" data-c-dec="${p.id}">−</button>
              <span class="mono" style="min-width:18px;text-align:center;font-size:0.78rem;">${entry.qty}</span>
              <button type="button" class="ht-btn ht-btn--icon" style="width:26px;height:26px;" data-c-inc="${p.id}">+</button>
            </div>
          </div>`;
      }).join('') : `<p style="font-size:0.82rem;color:var(--text-muted);margin:0;">Dein Warenkorb ist leer — probiere oben die Live-Suche und klicke auf „+ Korb“!</p>`;

      listEl.querySelectorAll('[data-c-inc]').forEach((b) => b.addEventListener('click', () => {
        const e = state.cart.find((x) => x.id === b.getAttribute('data-c-inc'));
        if (e) e.qty += 1;
        syncCartUI();
      }));
      listEl.querySelectorAll('[data-c-dec]').forEach((b) => b.addEventListener('click', () => {
        const idx = state.cart.findIndex((x) => x.id === b.getAttribute('data-c-dec'));
        if (idx >= 0) {
          state.cart[idx].qty -= 1;
          if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        }
        syncCartUI();
      }));
    }
    const totEl = document.getElementById('ht-cart-total');
    if (totEl) totEl.textContent = `${sum},00 €`;
  }

  /* ==========================================================================
     SHARED NAVIGATION MARKUP (ALL 6 REAL ITEMS + PHOTO DROPDOWNS!)
     ========================================================================== */
  function navMarkup(compact = false) {
    return `
      <nav class="ht-nav ht-hide-lg" data-sliding-nav aria-label="Hauptnavigation">
        <span class="ht-nav-slider"></span>
        <a href="./startseite.html" class="ht-nav-link is-active">Startseite</a>

        <div class="ht-dd">
          <button type="button" class="ht-nav-link" data-dd-btn>Online-Shop ${ICO.chev}</button>
          <div class="ht-dd-pop is-wide">
            <div style="display:grid;gap:2px;">
              <button type="button" class="ht-dd-item" data-dd-img="./assets/liquid-glass-gold-hero.jpg" data-dd-cap="Alle 6 Atelier-Bestseller" data-toast="Online-Shop: Alle Bestseller"><strong>Alle Bestseller (6)</strong><small>Komplette Atelier-Vorschau</small></button>
              <button type="button" class="ht-dd-item" data-dd-img="./assets/hero-sculpture.jpg" data-dd-cap="Aura Spiral Vase · ab 89 €" data-toast="Kategorie: Vasen & Skulpturen"><strong>Vasen &amp; Skulpturen</strong><small>ab 89 € · 0,08 mm Spiraldruck</small></button>
              <button type="button" class="ht-dd-item" data-dd-img="./assets/product-lamp.jpg" data-dd-cap="Solis Pleat · 2700K LED" data-toast="Kategorie: LED-Lichtobjekte"><strong>LED-Lichtobjekte</strong><small>Warmes 2700K Lichtspiel</small></button>
              <button type="button" class="ht-dd-item" data-dd-img="./assets/liquid-glass-magenta-couture.jpg" data-dd-cap="Couture Trio · Magenta & Gold" data-toast="Kategorie: Kunstobjekte & Geschenke"><strong>Kunstobjekte &amp; Geschenke</strong><small>Limitierte Magenta- &amp; Gold-Editionen</small></button>
              <button type="button" class="ht-dd-item" data-dd-img="./assets/product-carbon.jpg" data-dd-cap="Noir Bowl · Carbon PA-CF" data-toast="Kategorie: Carbon PA-CF Edition"><strong>Carbon PA-CF Edition</strong><small>Tiefmatt &amp; hitzebeständig</small></button>
            </div>
            <div class="ht-dd-preview">
              <img src="./assets/liquid-glass-gold-hero.jpg" alt="Vorschau" data-dd-preview-img />
              <div class="ht-dd-preview-cap" data-dd-preview-cap>Alle 6 Atelier-Bestseller</div>
            </div>
          </div>
        </div>

        <div class="ht-dd">
          <button type="button" class="ht-nav-link" data-dd-btn>${compact ? 'Advent & 3D' : 'Advent & 3D-Welt'} ${ICO.chev}</button>
          <div class="ht-dd-pop is-wide">
            <div style="display:grid;gap:2px;">
              <a href="./advent-und-3d-welt.html#advent-kollektion" class="ht-dd-item" data-dd-img="./assets/advent-wreath.jpg" data-dd-cap="6 Advent-Unikate · LED-Kranz & Kalender"><strong>Advent-Testbeispiele (6)</strong><small>LED-Kranz, 24er Kalender &amp; Tanne</small></a>
              <a href="./advent-und-3d-welt.html#moeglichkeiten" class="ht-dd-item" data-dd-img="./assets/print-world-functional.jpg" data-dd-cap="Wohnen, Alltag, Organizer & Ersatzteile"><strong>Was 3D-Druck alles kann</strong><small>Wohnen, Alltag &amp; clevere Helfer</small></a>
              <a href="./advent-und-3d-welt.html#x2d-atelier" class="ht-dd-item" data-dd-img="./assets/making-printer.jpg" data-dd-cap="Bambu Lab X2D · Dual-Nozzle · 65 °C"><strong>Bambu Lab X2D Berater</strong><small>Dual-Nozzle, 256 mm &amp; 65 °C Kammer</small></a>
              <a href="./advent-und-3d-welt.html#markenrecht" class="ht-dd-item" data-dd-img="./assets/atelier-materials.jpg" data-dd-cap="100 % rechtssichere Eigenentwürfe"><strong>100 % Markenrechtsschutz</strong><small>Eigene Designs · Keine Fremdlogos</small></a>
            </div>
            <div class="ht-dd-preview">
              <img src="./assets/advent-wreath.jpg" alt="Advent Vorschau" data-dd-preview-img />
              <div class="ht-dd-preview-cap" data-dd-preview-cap>6 Advent-Unikate · LED-Kranz & Kalender</div>
            </div>
          </div>
        </div>

        <button type="button" class="ht-nav-link" data-open-3d>Wie es entsteht</button>
        <a href="#ideen-30" class="ht-nav-link">${compact ? 'Farben' : '5 Markenfarben'}</a>

        <div class="ht-dd">
          <button type="button" class="ht-nav-link" data-dd-btn>Sonderanfertigung ${ICO.chev}</button>
          <div class="ht-dd-pop is-right">
            <a href="./startseite.html#sonderanfertigung" class="ht-dd-item"><strong>Wunschmaß &amp; Kleinserie</strong><small>Individuelle Farb- &amp; Bodengravur-Anfrage</small></a>
            <a href="./advent-und-3d-welt.html#anfrage-check" class="ht-dd-item"><strong>Auftragsdruck &amp; Rechte-Check</strong><small>Eigene STL-Datei rechtssicher prüfen</small></a>
            <a href="#ideen-30" class="ht-dd-item"><strong>Alle 30 Header-Ideen ansehen</strong><small>Direkt unten auf dieser Testseite</small></a>
          </div>
        </div>
      </nav>`;
  }

  function searchMarkup(opts = {}) {
    return `
      <div class="ht-search ${opts.compact ? 'is-compact' : ''} ${opts.hideMobile ? 'ht-hide-sm' : ''}">
        <span class="ht-search-ico">${ICO.search}</span>
        <input type="search" class="ht-search-inp" data-live-search placeholder="${opts.placeholder || 'Suche z. B. Advent, Vase, Carbon, X2D…'}" autocomplete="off" />
        <span class="ht-kbd ht-hide-sm">⌘K</span>
        <div class="ht-search-pop" data-search-pop></div>
      </div>`;
  }

  function actionsMarkup(opts = {}) {
    const modeIco = state.mode === 'dark' ? ICO.sun : ICO.moon;
    const { count } = cartStats();
    return `
      <div class="ht-actions">
        ${opts.searchBtn ? `<button type="button" class="ht-btn" data-toggle-h2-search title="Suche öffnen">${ICO.search}<span class="ht-hide-sm">Suche</span></button>` : ''}
        <button type="button" class="ht-btn ht-btn--season ${state.season === 'winter' ? 'is-on' : ''}" data-toggle-season title="Weihnachts-Lichterkette & Schnee an/aus">${ICO.snow}<span class="ht-hide-sm">${state.season === 'winter' ? 'Weihnacht' : 'Neutral'}</span></button>
        <button type="button" class="ht-btn ht-btn--icon ht-hide-sm" data-toggle-mode title="Carbon Dark / Gold Light">${modeIco}</button>
        <button type="button" class="ht-btn ht-btn--icon ht-hide-sm" data-open-wish title="Merkliste" style="position:relative;">${ICO.heart}<span class="ht-badge-cnt" data-ht-wish-cnt style="position:absolute;top:-4px;right:-4px;">${state.wishlist.size}</span></button>
        <button type="button" class="ht-btn ht-btn--gold" data-open-cart>${ICO.bag}<span>Korb (<span data-ht-cart-cnt>${count}</span>)</span></button>
        <button type="button" class="ht-btn ht-btn--icon ht-only-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
      </div>`;
  }

  /* ==========================================================================
     RENDER ACTIVE COMPACT HEADER (01, 02, 03 OR 04)
     ========================================================================== */
  const headerMount = document.getElementById('ht-header-mount');

  function renderHeader(id) {
    state.headerId = id;
    const { remain, pct } = cartStats();
    let html = '';

    if (id === 1) {
      /* HEADER 01: Crystal CoreXY Bar (~114px total) */
      html = `
        <header class="ht-anim-in">
          <div class="ht-promo">
            <div class="ht-promo-in">
              <span data-ht-usp style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${USPs[state.uspIdx]}</span>
              <button type="button" class="ht-mini-printer-btn ht-hide-sm" data-open-3d title="Animierter Bambu Lab X2D · Klicken für 3D-Kammer">
                <canvas id="ht-h1-mini-canvas" width="96" height="18"></canvas>
                <span class="mono" style="color:#e9d4a2;font-weight:700;">X2D 0,08mm</span>
              </button>
              <div style="display:flex;align-items:center;gap:0.45rem;flex-shrink:0;">
                <span class="ht-xmas-pill ht-xmas-only ht-hide-sm" data-ht-xmas>Noch 21 Tage</span>
                <span class="ht-clock-pill" data-ht-clock>--.--.---- · --:--:--</span>
              </div>
            </div>
          </div>
          <div class="ht-glass">
            <div class="ht-row ht-tier1">
              <a href="./startseite.html" class="ht-brand"><strong>Jenny’s</strong><span class="ht-hide-sm">3D Druckparadies</span></a>
              ${searchMarkup()}
              ${actionsMarkup()}
            </div>
            <div class="ht-tier2">
              <div class="ht-row">
                ${navMarkup()}
                <button type="button" class="ht-trust-btn" data-open-trust>${ICO.check}<span>BAMBU LAB X2D · 0,08 MM · 100 % MARKENFREI</span></button>
              </div>
            </div>
          </div>
        </header>`;
    } else if (id === 2) {
      /* HEADER 02: Floating Liquid-Glass Capsule + Top Rim Nozzle (~96px total!) */
      html = `
        <div class="ht2-wrap ht-anim-in">
          <header class="ht2-capsule ht-glass">
            <div class="ht2-rail">
              <div style="position:absolute;left:0;right:0;top:4px;height:2px;border-radius:999px;background:rgba(232,240,255,0.16);overflow:hidden;">
                <div id="ht2-rim-bar" style="height:100%;width:24%;background:linear-gradient(90deg,#e6eef9,#e9d4a2 55%,#f44a98);box-shadow:0 0 10px rgba(244,74,152,0.6);"></div>
              </div>
              <div id="ht2-rim-head" style="position:absolute;top:-4px;left:24%;transform:translateX(-50%);width:22px;height:14px;">
                <svg viewBox="0 0 22 14" width="22" height="14" style="display:block;overflow:visible;">
                  <rect x="4" y="1" width="14" height="7" rx="2.5" fill="#131620" stroke="#e9d4a2" stroke-width="1.2"/>
                  <polygon points="9,8 13,8 11,12" fill="#e9d4a2"/>
                  <circle cx="11" cy="12" r="3.4" fill="#f44a98" opacity="0.55"/>
                  <circle cx="11" cy="12" r="1.4" fill="#ffffff"/>
                </svg>
              </div>
            </div>

            <div class="ht-row" style="width:100%;padding:0.46rem 0.95rem;">
              <a href="./startseite.html" class="ht-brand"><strong>Jenny’s</strong><span class="ht-hide-sm">3D</span></a>
              ${navMarkup(true)}
              ${actionsMarkup({ searchBtn: true })}
            </div>

            <div class="ht2-search-drop" id="ht2-search-drop">
              ${searchMarkup({ placeholder: 'Produkte, Advent, Vasen, Carbon oder X2D live suchen…' })}
            </div>

            <div class="ht2-sub">
              <div style="display:flex;align-items:center;gap:0.55rem;">
                <span class="ht-xmas-pill ht-xmas-only" data-ht-xmas>Noch 21 Tage</span>
                <span data-ht-ship-txt style="color:var(--ht-accent);font-weight:600;">${remain === 0 ? 'Gratis-Versand erreicht!' : `Noch ${remain} € bis Versandfrei`}</span>
                <span style="width:58px;height:4px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;display:inline-block;"><span data-ht-ship-bar style="display:block;height:100%;width:${pct}%;background:linear-gradient(90deg,#c8a45d,#f44a98);"></span></span>
              </div>
              <button type="button" class="ht-trust-btn ht-hide-lg" data-open-3d style="padding:1px 8px;">${ICO.check}<span>X2D LIVE · 0,08 MM · 100 % MARKENFREI</span></button>
              <span class="ht-clock-pill" data-ht-clock>--.--.---- · --:--:--</span>
            </div>
          </header>
        </div>`;
    } else if (id === 3) {
      /* HEADER 03: Live X2D Mini-Camera + Smart-Chip Shop Header (~116px) */
      html = `
        <header class="ht-anim-in">
          <div class="ht-promo">
            <div class="ht-promo-in">
              <div style="display:flex;align-items:center;gap:0.6rem;min-width:0;">
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Advent-Special · Gratis-Bodengravur</span>
                <span class="ht-hide-sm" style="opacity:0.4;">|</span>
                <span class="ht-hide-sm" data-ht-ship-txt style="font-weight:600;">${remain === 0 ? 'Gratis-Versand erreicht!' : `Noch ${remain} € bis Versandfrei`}</span>
                <span class="ht-hide-sm" style="width:62px;height:4px;border-radius:999px;background:rgba(255,255,255,0.18);overflow:hidden;display:inline-block;"><span data-ht-ship-bar style="display:block;height:100%;width:${pct}%;background:linear-gradient(90deg,#e9d4a2,#f44a98);"></span></span>
              </div>
              <div style="display:flex;align-items:center;gap:0.45rem;flex-shrink:0;">
                <span class="ht-xmas-pill ht-xmas-only ht-hide-sm" data-ht-xmas>Noch 21 Tage</span>
                <span class="ht-clock-pill" data-ht-clock>--.--.---- · --:--:--</span>
              </div>
            </div>
          </div>
          <div class="ht-glass">
            <div class="ht-row ht-tier1">
              <div style="display:flex;align-items:center;gap:0.65rem;">
                <a href="./startseite.html" class="ht-brand"><strong>Jenny’s</strong><span class="ht-hide-sm">3D</span></a>
                <button type="button" class="ht3-cam-btn ht-hide-sm" data-open-3d title="X2D Bauraum-Kamera groß öffnen">
                  <span class="ht3-cam-lens">
                    <img src="./assets/making-printer.jpg" alt="X2D Bauraum" />
                    <span class="ht3-cam-scan"></span>
                  </span>
                  <span style="display:flex;flex-direction:column;text-align:left;line-height:1.12;">
                    <strong class="mono" style="font-size:0.64rem;color:#e9d4a2;display:inline-flex;align-items:center;gap:4px;"><span class="ht-live-dot"></span>X2D LIVE</strong>
                    <small class="mono" style="font-size:0.6rem;opacity:0.75;">65 °C · 0,08 mm</small>
                  </span>
                </button>
              </div>
              ${searchMarkup({ placeholder: 'Suche oder klicke Chips: Advent, Vasen, LED, Carbon…' })}
              ${actionsMarkup()}
            </div>
            <div class="ht-tier2">
              <div class="ht-row">
                ${navMarkup()}
                <button type="button" class="ht-trust-btn" data-open-trust>${ICO.check}<span>100 % MARKENFREI · RECHTE-INFO</span></button>
              </div>
            </div>
          </div>
        </header>`;
    } else {
      /* HEADER 04: Couture Split Monogram + Spinning Mini Spool + 5 Color Dots (~110px) */
      const dots = BRAND_COLORS.map((c, idx) =>
        `<button type="button" class="ht-fil-dot ${idx === state.colorIdx ? 'is-active' : ''}" data-pick-color="${idx}" title="${c.name}" style="background:${c.hex};"></button>`
      ).join('');
      html = `
        <header class="ht-anim-in">
          <div class="ht-promo">
            <div class="ht-promo-in">
              <div style="display:flex;align-items:center;gap:0.5rem;min-width:0;">
                <svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0;" aria-hidden="true">
                  <g class="ht-spool-spin">
                    <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/>
                    <line x1="12" y1="2.5" x2="12" y2="9" stroke="currentColor" stroke-width="1.6"/>
                    <line x1="12" y1="15" x2="12" y2="21.5" stroke="currentColor" stroke-width="1.6"/>
                    <line x1="3.8" y1="7.2" x2="9.4" y2="10.5" stroke="currentColor" stroke-width="1.6"/>
                    <line x1="14.6" y1="13.5" x2="20.2" y2="16.8" stroke="currentColor" stroke-width="1.6"/>
                  </g>
                </svg>
                <span data-ht-usp style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${USPs[state.uspIdx]}</span>
              </div>
              <div style="display:flex;align-items:center;gap:0.45rem;flex-shrink:0;">
                <span class="ht-xmas-pill ht-xmas-only ht-hide-sm" data-ht-xmas>Noch 21 Tage</span>
                <span class="ht-clock-pill" data-ht-clock>--.--.---- · --:--:--</span>
              </div>
            </div>
          </div>
          <div class="ht-glass">
            <div class="ht4-grid">
              <div>${searchMarkup({ compact: true, hideMobile: true, placeholder: 'Suche Advent, Vase, X2D…' })}</div>
              <a href="./startseite.html" class="ht4-center">
                <strong>Jenny’s</strong>
                <small>3D Druckparadies</small>
                <span class="ht4-beam" aria-hidden="true"></span>
              </a>
              <div style="display:flex;align-items:center;justify-content:flex-end;gap:0.45rem;">
                <div class="ht-fil-dots ht-hide-lg" title="5 Markenfarben-Akzent live wechseln">${dots}</div>
                ${actionsMarkup()}
              </div>
            </div>
            <div class="ht-tier2">
              <div class="ht-row" style="justify-content:center;gap:1.2rem;">
                ${navMarkup()}
                <button type="button" class="ht-trust-btn ht-hide-sm" data-open-3d>${ICO.check}<span>X2D 0,08 MM · LIVE</span></button>
              </div>
            </div>
          </div>
        </header>`;
    }

    headerMount.innerHTML = html;
    bindHeaderInteractions();
    initSlidingNav();
    initCaustics();
    updateClock();
    syncActiveStrip();
  }

  function syncActiveStrip() {
    const m = HEADER_META[state.headerId];
    document.getElementById('ht-active-name').textContent = m.name;
    document.getElementById('ht-active-desc').textContent = m.desc;
    document.querySelectorAll('.ht-dock-btn[data-pick-h]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-pick-h')) === state.headerId);
    });
    const favBtn = document.getElementById('ht-star-active-h');
    const fKey = `HEADER ${m.name}`;
    favBtn.textContent = state.favorites.has(fKey) ? '★ Gemerkt' : '☆ Diesen Header merken';
  }

  function bindHeaderInteractions() {
    /* Live Search with Chips & Add-to-Cart */
    headerMount.querySelectorAll('[data-live-search]').forEach((inp) => {
      const pop = inp.parentElement.querySelector('[data-search-pop]');
      function renderResults() {
        const q = inp.value.trim().toLowerCase();
        const hits = PRODUCTS.filter((p) => !q || (p.name + ' ' + p.cat).toLowerCase().includes(q)).slice(0, 5);
        const chips = `
          <div class="ht-sr-chips">
            <button type="button" class="ht-chip" data-sq="Advent">Advent</button>
            <button type="button" class="ht-chip" data-sq="Vase">Vasen</button>
            <button type="button" class="ht-chip" data-sq="LED">LED-Licht</button>
            <button type="button" class="ht-chip" data-sq="Carbon">Carbon</button>
            <button type="button" class="ht-chip" data-sq="X2D">Bambu X2D</button>
          </div>`;
        const rows = hits.length ? hits.map((p) => `
          <div class="ht-sr-row">
            <img src="${p.img}" alt="${p.name}" />
            <div style="flex:1;min-width:0;">
              <strong style="display:block;font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</strong>
              <small style="display:block;font-size:0.68rem;color:var(--text-muted);">${p.cat}</small>
            </div>
            <span class="mono" style="font-size:0.74rem;font-weight:700;color:var(--ht-accent);">${p.price ? p.price + ',00 €' : 'Info'}</span>
            ${p.price ? `<button type="button" class="ht-sr-add" data-sr-add="${p.id}">+ Korb</button>` : ''}
          </div>`).join('') : `<div style="padding:0.5rem;font-size:0.76rem;color:var(--text-muted);">Keine Treffer für „${inp.value}“.</div>`;
        pop.innerHTML = chips + rows;
        pop.classList.add('is-open');
        pop.querySelectorAll('[data-sq]').forEach((c) => c.addEventListener('click', (e) => {
          e.stopPropagation();
          inp.value = c.getAttribute('data-sq');
          inp.focus();
          renderResults();
        }));
        pop.querySelectorAll('[data-sr-add]').forEach((b) => b.addEventListener('click', (e) => {
          e.stopPropagation();
          addToCart(b.getAttribute('data-sr-add'));
        }));
      }
      inp.addEventListener('focus', renderResults);
      inp.addEventListener('input', renderResults);
    });

    /* Photo Mega-Dropdowns */
    headerMount.querySelectorAll('[data-dd-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pop = btn.parentElement.querySelector('.ht-dd-pop');
        const was = pop.classList.contains('is-open');
        closeAllPops();
        if (!was) pop.classList.add('is-open');
      });
    });
    headerMount.querySelectorAll('[data-dd-img]').forEach((item) => {
      item.addEventListener('mouseenter', () => {
        const pop = item.closest('.ht-dd-pop');
        const img = pop?.querySelector('[data-dd-preview-img]');
        const cap = pop?.querySelector('[data-dd-preview-cap]');
        if (img) img.src = item.getAttribute('data-dd-img');
        if (cap) cap.textContent = item.getAttribute('data-dd-cap');
      });
    });
    headerMount.querySelectorAll('[data-toast]').forEach((el) => el.addEventListener('click', () => {
      showToast(el.getAttribute('data-toast'));
      closeAllPops();
    }));

    /* Header 02 Search Bar Toggle */
    headerMount.querySelectorAll('[data-toggle-h2-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const drop = document.getElementById('ht2-search-drop');
        if (!drop) return;
        const open = drop.classList.toggle('is-open');
        if (open) drop.querySelector('input')?.focus();
      });
    });

    /* Actions */
    headerMount.querySelectorAll('[data-toggle-season]').forEach((b) => b.addEventListener('click', toggleSeason));
    headerMount.querySelectorAll('[data-toggle-mode]').forEach((b) => b.addEventListener('click', toggleMode));
    headerMount.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openDrawer('ht-cart-drawer')));
    headerMount.querySelectorAll('[data-open-mob]').forEach((b) => b.addEventListener('click', () => openDrawer('ht-mob-drawer')));
    headerMount.querySelectorAll('[data-open-wish]').forEach((b) => b.addEventListener('click', () => {
      showToast(`Merkliste: ${state.wishlist.size} Artikel gespeichert (z. B. Nordic Spiral Adventskranz)`);
    }));
    headerMount.querySelectorAll('[data-open-3d]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSheet('ht-3d-sheet');
    }));
    headerMount.querySelectorAll('[data-open-trust]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSheet('ht-trust-sheet');
    }));
    headerMount.querySelectorAll('[data-pick-color]').forEach((dot) => dot.addEventListener('click', () => {
      state.colorIdx = Number(dot.getAttribute('data-pick-color'));
      const c = BRAND_COLORS[state.colorIdx];
      document.documentElement.style.setProperty('--ht-accent', c.hex);
      document.documentElement.style.setProperty('--ht-accent-rgb', c.rgb);
      headerMount.querySelectorAll('[data-pick-color]').forEach((d) => d.classList.toggle('is-active', d === dot));
      showToast('Markenfarbe aktiv: ' + c.name);
    }));
  }

  function initSlidingNav() {
    headerMount.querySelectorAll('[data-sliding-nav]').forEach((nav) => {
      const slider = nav.querySelector('.ht-nav-slider');
      const items = nav.querySelectorAll('.ht-nav-link');
      if (!slider || !items.length) return;
      const move = (el) => {
        const nr = nav.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        slider.style.left = (er.left - nr.left) + 'px';
        slider.style.width = er.width + 'px';
        slider.style.opacity = '1';
      };
      items.forEach((it) => it.addEventListener('mouseenter', () => move(it)));
      nav.addEventListener('mouseleave', () => move(nav.querySelector('.ht-nav-link.is-active') || items[0]));
      requestAnimationFrame(() => move(nav.querySelector('.ht-nav-link.is-active') || items[0]));
    });
  }

  function initCaustics() {
    document.querySelectorAll('.ht-glass').forEach((el) => {
      if (el.dataset.cBound) return;
      el.dataset.cBound = '1';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ==========================================================================
     MODALS, DRAWERS, MODE & SEASON TOGGLES
     ========================================================================== */
  function closeAllPops() {
    document.querySelectorAll('.ht-dd-pop.is-open, .ht-search-pop.is-open, .ht-pop-sheet.is-open').forEach((x) => x.classList.remove('is-open'));
  }
  function toggleSheet(id) {
    const el = document.getElementById(id);
    const was = el.classList.contains('is-open');
    closeAllPops();
    if (!was) el.classList.add('is-open');
  }
  function openDrawer(id) {
    closeAllPops();
    document.getElementById('ht-drawer-bg').classList.add('is-open');
    document.getElementById(id).classList.add('is-open');
  }
  function closeDrawers() {
    document.getElementById('ht-drawer-bg').classList.remove('is-open');
    document.querySelectorAll('.ht-drawer.is-open').forEach((d) => d.classList.remove('is-open'));
  }

  function toggleMode() {
    state.mode = state.mode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-mode', state.mode);
    renderHeader(state.headerId);
    showToast(state.mode === 'dark' ? 'Carbon Dark Crystal Glass aktiv' : 'Champagne Gold Light aktiv');
  }
  function toggleSeason() {
    state.season = state.season === 'winter' ? 'off' : 'winter';
    document.documentElement.setAttribute('data-season', state.season);
    renderHeader(state.headerId);
    showToast(state.season === 'winter' ? 'Weihnachts-Lichterkette & Schnee aktiviert' : 'Neutraler Ganzjahres-Modus aktiv');
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.ht-dd') && !e.target.closest('.ht-search') && !e.target.closest('.ht-pop-sheet') && !e.target.closest('[data-open-3d]') && !e.target.closest('[data-open-trust]')) {
      closeAllPops();
    }
  });
  document.getElementById('ht-drawer-bg').addEventListener('click', closeDrawers);
  document.querySelectorAll('[data-close-drawer]').forEach((b) => b.addEventListener('click', closeDrawers));
  document.querySelectorAll('[data-close-sheet]').forEach((b) => b.addEventListener('click', closeAllPops));

  /* Keyboard shortcuts: ⌘K focuses live search, 1-4 switch headers */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.headerId === 2) document.getElementById('ht2-search-drop')?.classList.add('is-open');
      headerMount.querySelector('[data-live-search]')?.focus();
      return;
    }
    if (e.key === 'Escape') { closeAllPops(); closeDrawers(); return; }
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (['1', '2', '3', '4'].includes(e.key)) renderHeader(Number(e.key));
  });

  /* ==========================================================================
     COMPACT 3D PRINTER ANIMATIONS (Header 01 Mini Ribbon + 360° 3D Sheet)
     ========================================================================== */
  let miniPhase = 0, miniProg = 0.28;
  function drawH1MiniRibbon() {
    const c = document.getElementById('ht-h1-mini-canvas');
    if (!c || c.offsetParent === null) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#090b12';
    ctx.fillRect(0, 0, w, h);

    /* Linear rail */
    const railY = 4;
    ctx.strokeStyle = 'rgba(233,212,162,0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(4, railY); ctx.lineTo(w - 4, railY); ctx.stroke();

    /* Build plate + tiny growing vase */
    const cx = w * 0.5, bedY = h - 2;
    ctx.fillStyle = '#2a3040';
    ctx.fillRect(cx - 18, bedY, 36, 1.5);
    const layers = Math.max(1, Math.floor(miniProg * 8));
    for (let i = 0; i < layers; i++) {
      const hw = 7 + Math.sin((i / 8) * Math.PI * 1.4) * 5;
      ctx.fillStyle = i % 3 === 2 ? '#f44a98' : '#e9d4a2';
      ctx.fillRect(cx - hw, bedY - (i + 1) * 1.25, hw * 2, 1);
    }

    /* Moving nozzle */
    const nx = cx + Math.sin(miniPhase) * 11;
    const ny = bedY - layers * 1.25;
    ctx.fillStyle = '#e9d4a2';
    ctx.fillRect(nx - 4, 1.5, 8, 4.5);
    ctx.fillStyle = '#f44a98';
    ctx.beginPath(); ctx.arc(nx, ny, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(nx, ny, 0.9, 0, Math.PI * 2); ctx.fill();

    miniPhase += 0.16;
    miniProg += 0.004;
    if (miniProg > 1.1) miniProg = 0.12;
  }

  /* Compact 360° 3D Printer Chamber inside Popover Sheet */
  const popCanvas = document.getElementById('ht-3d-pop-canvas');
  const popCtx = popCanvas.getContext('2d');
  let yaw = 0.6, pitch = 0.4, drag = false, lx = 0, ly = 0, popProg = 0.45, popAng = 0;
  popCanvas.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; ly = e.clientY; popCanvas.setPointerCapture?.(e.pointerId); });
  popCanvas.addEventListener('pointermove', (e) => { if (!drag) return; yaw += (e.clientX - lx) * 0.01; pitch = Math.max(0.16, Math.min(0.8, pitch + (e.clientY - ly) * 0.007)); lx = e.clientX; ly = e.clientY; });
  popCanvas.addEventListener('pointerup', () => { drag = false; });

  function proj(x, y, z, cx, cy, sc) {
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const p = 4.4 / (4.4 + z2 + 2.2);
    return { x: cx + x1 * sc * p, y: cy - y2 * sc * p, z: z2 };
  }

  function drawPop3D() {
    if (popCanvas.offsetParent === null) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = popCanvas.clientWidth || 480, h = popCanvas.clientHeight || 210;
    if (popCanvas.width !== Math.round(w * dpr) || popCanvas.height !== Math.round(h * dpr)) {
      popCanvas.width = Math.round(w * dpr); popCanvas.height = Math.round(h * dpr);
    }
    popCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    popCtx.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.66, sc = Math.min(w, h) * 0.54;

    /* Plate */
    const s = 1.0;
    const pts = [[-s,-s],[s,-s],[s,s],[-s,s]].map(([x,z]) => proj(x,-0.55,z,cx,cy,sc));
    popCtx.fillStyle = 'rgba(20,24,36,0.9)'; popCtx.strokeStyle = 'rgba(233,212,162,0.4)';
    popCtx.beginPath(); pts.forEach((p,i)=> i?popCtx.lineTo(p.x,p.y):popCtx.moveTo(p.x,p.y)); popCtx.closePath(); popCtx.fill(); popCtx.stroke();

    const layers = 28, built = Math.max(2, Math.floor(popProg * layers)), segs = 38;
    let tx = 0, ty = -0.5, tz = 0;
    for (let l = 0; l < built; l++) {
      const t = l / layers, y = -0.52 + t * 1.1;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const r = state.shape === 'star'
          ? (1 - t * 0.65) * 0.55 * (0.72 + 0.3 * Math.cos(a0 * 6 + t * 2))
          : 0.42 + Math.sin(t * Math.PI * 1.2) * 0.22 + Math.sin(a0 * 14 + t * 6) * 0.035;
        const p0 = proj(Math.cos(a0) * r, y, Math.sin(a0) * r, cx, cy, sc);
        const p1 = proj(Math.cos(a1) * r, y, Math.sin(a1) * r, cx, cy, sc);
        popCtx.strokeStyle = l === built - 1 ? '#fff' : (l % 9 === 8 ? 'rgba(244,74,152,0.8)' : 'rgba(233,212,162,0.78)');
        popCtx.lineWidth = l === built - 1 ? 1.6 : 1.25;
        popCtx.beginPath(); popCtx.moveTo(p0.x, p0.y); popCtx.lineTo(p1.x, p1.y); popCtx.stroke();
      }
      if (l === built - 1) {
        const rr = 0.46 + Math.sin(t * Math.PI * 1.2) * 0.18;
        tx = Math.cos(popAng) * rr; ty = y; tz = Math.sin(popAng) * rr;
      }
    }
    const tip = proj(tx, ty, tz, cx, cy, sc);
    const ra = proj(-s, ty + 0.3, tz, cx, cy, sc), rb = proj(s, ty + 0.3, tz, cx, cy, sc);
    popCtx.strokeStyle = 'rgba(233,212,162,0.45)'; popCtx.lineWidth = 2;
    popCtx.beginPath(); popCtx.moveTo(ra.x, ra.y); popCtx.lineTo(rb.x, rb.y); popCtx.stroke();
    const g = popCtx.createRadialGradient(tip.x, tip.y, 0.5, tip.x, tip.y, 11);
    g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#f44a98'); g.addColorStop(1, 'transparent');
    popCtx.fillStyle = g; popCtx.beginPath(); popCtx.arc(tip.x, tip.y, 11, 0, Math.PI * 2); popCtx.fill();

    if (!drag) yaw += 0.005;
    popAng += 0.14;
    popProg += 0.0018;
    if (popProg > 1.06) popProg = 0.12;
  }

  /* Delicate Snow / Sparkle Canvas (active when Weihnacht = An) */
  const fxCanvas = document.getElementById('home-fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const flakes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.2, vy: 0.0004 + Math.random() * 0.0007, ph: Math.random() * 6.28, gold: Math.random() < 0.35 }));
  function drawSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    if (fxCanvas.width !== Math.round(w * dpr) || fxCanvas.height !== Math.round(h * dpr)) { fxCanvas.width = Math.round(w * dpr); fxCanvas.height = Math.round(h * dpr); }
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, w, h);
    if (state.season !== 'winter') return;
    flakes.forEach((f) => {
      f.y += f.vy; f.ph += 0.015; f.x += Math.sin(f.ph) * 0.0002;
      if (f.y > 1.03) { f.y = -0.02; f.x = Math.random(); }
      const g = fxCtx.createRadialGradient(f.x * w, f.y * h, 0, f.x * w, f.y * h, f.r * 2.6);
      g.addColorStop(0, f.gold ? 'rgba(233,212,162,0.62)' : 'rgba(235,243,255,0.68)');
      g.addColorStop(1, 'transparent');
      fxCtx.fillStyle = g; fxCtx.beginPath(); fxCtx.arc(f.x * w, f.y * h, f.r * 2.6, 0, Math.PI * 2); fxCtx.fill();
    });
  }

  /* Scroll & Header 02 Rim Nozzle Loop */
  let h2Idle = 22, h2Dir = 1;
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    document.body.classList.toggle('is-scrolled', sy > 35);
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollPct = Math.min(1, Math.max(0, sy / maxS));
  }, { passive: true });

  function updateClock() {
    const now = new Date();
    const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    const p = (n) => String(n).padStart(2, '0');
    const txt = `${days[now.getDay()]}, ${p(now.getDate())}.${p(now.getMonth() + 1)}.${now.getFullYear()} · ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    document.querySelectorAll('[data-ht-clock]').forEach((el) => { el.textContent = txt; });
    const xmas = new Date(now.getFullYear(), 11, 24, 23, 59, 59);
    if (now > xmas) xmas.setFullYear(xmas.getFullYear() + 1);
    const diffMs = Math.max(0, xmas - now);
    const d = Math.floor(diffMs / 86400000);
    const h = Math.floor((diffMs % 86400000) / 3600000);
    const m = Math.floor((diffMs % 3600000) / 60000);
    const s = Math.floor((diffMs % 60000) / 1000);
    document.querySelectorAll('[data-ht-xmas]').forEach((el) => { el.textContent = d === 0 ? 'Frohe Weihnachten!' : `Noch ${d} Tage bis Weihnachten`; });
    const fullCd = document.getElementById('xmas-countdown-full');
    if (fullCd) fullCd.textContent = `${d} T · ${p(h)} Std · ${p(m)} Min · ${p(s)} Sek`;
  }
  setInterval(updateClock, 1000);
  setInterval(() => {
    state.uspIdx = (state.uspIdx + 1) % USPs.length;
    document.querySelectorAll('[data-ht-usp]').forEach((el) => { el.textContent = USPs[state.uspIdx]; });
  }, 4200);

  function tick() {
    drawH1MiniRibbon();
    drawPop3D();
    drawSnow();
    const bar = document.getElementById('ht2-rim-bar');
    const head = document.getElementById('ht2-rim-head');
    if (bar && head) {
      let pct;
      if (state.scrollPct > 0.015) pct = 4 + state.scrollPct * 94;
      else {
        h2Idle += 0.22 * h2Dir;
        if (h2Idle >= 92) h2Dir = -1;
        if (h2Idle <= 8) h2Dir = 1;
        pct = h2Idle;
      }
      bar.style.width = pct.toFixed(1) + '%';
      head.style.left = pct.toFixed(1) + '%';
    }
    requestAnimationFrame(tick);
  }

  /* ==========================================================================
     30 IDEAS GRID + FAVORITES
     ========================================================================== */
  const ideasGrid = document.getElementById('ht-ideas-grid');
  function toggleFav(key) {
    if (state.favorites.has(key)) { state.favorites.delete(key); showToast('Entfernt'); }
    else { state.favorites.add(key); showToast('Gemerkt: ' + key); }
    document.getElementById('ht-fav-cnt').textContent = String(state.favorites.size);
    syncActiveStrip();
    renderIdeas();
  }

  function renderIdeas() {
    const q = state.ideaQuery.trim().toLowerCase();
    const list = IDEAS_30.filter((it) => {
      const fk = `Idee #${String(it.id).padStart(2, '0')}: ${it.title}`;
      if (state.ideaCat === 'favs' && !state.favorites.has(fk)) return false;
      if (state.ideaCat !== 'all' && state.ideaCat !== 'favs' && it.cat !== state.ideaCat) return false;
      if (q && !(it.title + ' ' + it.desc + ' ' + it.why + ' ' + it.catLabel).toLowerCase().includes(q)) return false;
      return true;
    });
    ideasGrid.innerHTML = list.length ? list.map((it) => {
      const num = String(it.id).padStart(2, '0');
      const fk = `Idee #${num}: ${it.title}`;
      const on = state.favorites.has(fk);
      return `
        <article class="ht-idea-card">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.4rem;">
              <span class="mono" style="font-size:0.72rem;font-weight:700;color:var(--ht-accent);">#${num} · ${it.catLabel}</span>
              <span class="mono" style="font-size:0.64rem;padding:2px 7px;border-radius:999px;border:1px solid rgba(232,240,255,0.16);color:var(--text-muted);">${it.tech}</span>
            </div>
            <h3 style="margin:0.45rem 0 0.28rem;font-size:0.9rem;font-weight:700;line-height:1.3;">${it.title}</h3>
            <p style="margin:0;font-size:0.78rem;color:var(--text-muted);line-height:1.5;">${it.desc}</p>
            <div style="margin-top:0.55rem;padding-top:0.5rem;border-top:1px solid rgba(232,240,255,0.1);font-size:0.73rem;color:var(--text-subtle);">
              <strong style="color:var(--ht-accent);">Warum passend:</strong> ${it.why}
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <button type="button" data-try-h="${it.live}" style="border:0;background:transparent;padding:0;color:#f44a98;font-size:0.74rem;font-weight:700;cursor:pointer;">In Header 0${it.live} testen ↑</button>
            <button type="button" class="ht-btn" style="height:28px;padding:0 0.62rem;font-size:0.71rem;${on ? 'border-color:#e9d4a2;background:rgba(233,212,162,0.18);' : ''}" data-star-idea="${fk}">${on ? '★ Gemerkt' : '☆ Merken'}</button>
          </div>
        </article>`;
    }).join('') : `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-muted);">Keine passenden Ideen gefunden.</div>`;

    ideasGrid.querySelectorAll('[data-star-idea]').forEach((b) => b.addEventListener('click', () => toggleFav(b.getAttribute('data-star-idea'))));
    ideasGrid.querySelectorAll('[data-try-h]').forEach((b) => b.addEventListener('click', () => {
      renderHeader(Number(b.getAttribute('data-try-h')));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Header 0${b.getAttribute('data-try-h')} oben auf deiner Startseite aktiviert!`);
    }));
  }

  /* Bind Dock, Quick-Add on Startseite Bento, 3D Popover Shape & Idea Filters */
  document.querySelectorAll('[data-pick-h]').forEach((b) => b.addEventListener('click', () => {
    renderHeader(Number(b.getAttribute('data-pick-h')));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
  document.getElementById('ht-star-active-h').addEventListener('click', () => {
    toggleFav(`HEADER ${HEADER_META[state.headerId].name}`);
  });
  document.getElementById('ht-copy-favs').addEventListener('click', () => {
    if (!state.favorites.size) { showToast('Markiere erst deinen Lieblings-Header oder Ideen mit ★'); return; }
    const txt = 'Meine Header-Auswahl für Jenny’s 3D Startseite:\n- ' + Array.from(state.favorites).join('\n- ');
    navigator.clipboard?.writeText(txt).then(() => showToast('Auswahl kopiert!'), () => showToast(`${state.favorites.size} Favoriten gemerkt`));
  });
  document.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', () => addToCart(b.getAttribute('data-quick-add'))));
  document.querySelectorAll('[data-pop-shape]').forEach((b) => b.addEventListener('click', () => {
    state.shape = b.getAttribute('data-pop-shape'); popProg = 0.14;
    document.querySelectorAll('[data-pop-shape]').forEach((x) => x.classList.toggle('ht-btn--gold', x === b));
  }));
  document.querySelectorAll('[data-idea-cat]').forEach((b) => b.addEventListener('click', () => {
    state.ideaCat = b.getAttribute('data-idea-cat');
    document.querySelectorAll('[data-idea-cat]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderIdeas();
  }));
  document.getElementById('ht-ideas-search').addEventListener('input', (e) => {
    state.ideaQuery = e.target.value;
    renderIdeas();
  });

  /* Boot */
  renderHeader(1);
  syncCartUI();
  renderIdeas();
  updateClock();
  requestAnimationFrame(tick);
})();
