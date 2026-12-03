/* ==========================================================================
   Jenny's 3D Druckparadies — 2026 WEBGL2 3D-PRINTER HEADERS CONTROLLER
   4 Compact (~70–88px) Spatial Liquid-Glass Headers with Live WebGL2 PBR
   3D Printer integrated directly inside each header + 30 Curated Ideas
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
    cube: '<svg class="i26 i26-sm" viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/></svg>'
  };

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
    { name: 'Champagne Gold', hex: '#edd9a8', rgb: '237, 217, 168' },
    { name: 'Premium Magenta', hex: '#f44a98', rgb: '244, 74, 152' },
    { name: 'Pearl White Silk', hex: '#f5f1e8', rgb: '245, 241, 232' },
    { name: 'Liquid Silver', hex: '#d8e3f5', rgb: '216, 227, 245' },
    { name: 'Carbon PA-CF', hex: '#7a8398', rgb: '122, 131, 152' }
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
    { id: 1, cat: 'printer', catLabel: 'WebGL2 3D-Drucker', tech: 'WebGL2 PBR', live: 1, title: 'Freigestellter WebGL2-PBR 3D-Drucker direkt im Glas-Header', desc: 'Echte 3D-Geometrie auf transparentem Alpha-Canvas: Aluminiumrahmen, fahrende CoreXY-Stahlschienen, Messingdüse, glühende Schicht und drehende Filamentspule.', why: 'Sofort klar als echter 3D-Drucker erkennbar — null 2010-Clipart!' },
    { id: 2, cat: 'printer', catLabel: 'WebGL2 3D-Drucker', tech: 'Dynamic Light', live: 1, title: 'Dynamisches Düsen-Punktlicht im GLSL-Shader', desc: 'Die heiße Messingdüse wirft in Echtzeit warmes Magenta-Gold-Licht auf die geriffelte 3D-Vase und das Druckbett, während sie die Runden fährt.', why: 'Echte physische Lichtreflexe machen 2026 WebGL2 unübersehbar.' },
    { id: 3, cat: 'printer', catLabel: 'WebGL2 3D-Drucker', tech: '3D Parallax', live: 2, title: 'Maus-reaktive 3D-Kamera-Neigung im Header', desc: 'Bewegst du die Maus über den Header, schwenkt die 3D-Kamera des Druckers sanft per Federphysik mit — wie ein echtes Hardware-Objekt im Glas.', why: 'Unmittelbares Wow-Gefühl beim allerersten Mauszug.' },
    { id: 4, cat: 'printer', catLabel: 'WebGL2 3D-Drucker', tech: 'PBR Filament', live: 4, title: 'Live PBR-Materialwechsel direkt an Spule & 3D-Objekt', desc: 'Klick auf eine der 5 Markenfarben im Header färbt sofort die rotierende 3D-Spule und das gedruckte 3D-Objekt in Metallic Gold, Glossy Magenta, Pearl Silk oder Carbon um.', why: 'Verbindet eure 5 Markenfarben live mit dem 3D-Drucker.' },
    { id: 5, cat: 'printer', catLabel: 'WebGL2 3D-Drucker', tech: '360° Studio', live: 1, title: 'Klick auf Header-Drucker öffnet 360° WebGL2-Kammer', desc: 'Ein Klick auf den kompakten Header-Drucker öffnet das schwebende 3D-Sheet zum freien 360°-Drehen und Umschalten zwischen Vase, Stern & Adventskranz.', why: 'Kompakt im Ruhezustand (~72 px), riesiges Erlebnis auf Klick.' },

    { id: 6, cat: 'layout', catLabel: '2026 Layout', tech: 'Floating Bar', live: 1, title: 'Freischwebende 70 px Liquid-Glass Studio-Leiste', desc: 'Kein 3-Balken-Stapel: Eine einzige abgerundete Kristallglas-Leiste mit dem freigestellten WebGL2-Drucker links neben dem Logo.', why: 'Modern, aufgeräumt und lässt deiner Startseite volle Bühne.' },
    { id: 7, cat: 'layout', catLabel: '2026 Layout', tech: 'Center Stage', live: 2, title: 'Zentrierter WebGL2-Drucker als Couture-Mittelstück', desc: 'Navigation symmetrisch links & rechts, genau in der Mitte schwebt der echte 3D-Drucker plastisch über dem Glas-Header.', why: 'Unverwechselbare Signatur, die kein anderer Shop hat.' },
    { id: 8, cat: 'layout', catLabel: '2026 Layout', tech: 'Shop Deck', live: 3, title: 'E-Commerce Live-Suchleiste + WebGL2-Drucker rechts', desc: 'Große, direkt tippbare Glas-Suche + klare Links in der Mitte, flankiert vom echten 3D-Drucker und dem Versandring-Korb rechts.', why: 'Maximale Verkaufs-Usability plus echter 2026 Technik-Stolz.' },
    { id: 9, cat: 'layout', catLabel: '2026 Layout', tech: 'VisionOS Pill', live: 4, title: 'Abgerundete VisionOS-Kapsel mit Filament-Orbs', desc: 'Voll abgerundete Glas-Kapsel mit 3D-Drucker + 5 geschliffenen Markenfarben-Orbs direkt daneben.', why: 'Apple-2026 Ästhetik perfekt kombiniert mit 3D-Druck.' },
    { id: 10, cat: 'layout', catLabel: '2026 Layout', tech: 'Zero Stack', live: 1, title: 'Verzicht auf klobige 3-fach gestapelte Balken', desc: 'Sekundenuhr, Advent-Countdown & 100 % Markenfrei liegen sauber im 3D-Kammer-Sheet und im Mega-Menü statt oben Balken zu stapeln.', why: 'Sofortiger Sprung von 2010 ins Jahr 2026.' },

    { id: 11, cat: 'shop', catLabel: 'Shop & Suche', tech: '⌘K Spotlight', live: 1, title: 'Raycast / Apple ⌘K Foto-Spotlight-Suche', desc: 'Klick auf die Lupe (oder ⌘K) öffnet die zentrierte Glas-Suche mit Schnell-Chips (Advent, Vasen, LED, Carbon), Produktfotos & „+ Korb“.', why: 'Findet jedes Produkt in unter 1 Sekunde.' },
    { id: 12, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Inline Search', live: 3, title: 'Direkt tippbare Kristall-Suchleiste mit Foto-Dropdown', desc: 'In Variante 03 direkt in der Mitte tippbar mit sofortigen Produktfotos, Preisen und 1-Klick „+ Korb“.', why: 'Perfekt für Kunden, die sofort nach Artikeln suchen.' },
    { id: 13, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Foto-Mega', live: 1, title: '2-Spalten Foto-Mega-Sheets für Shop, Advent & Wunschmaß', desc: 'Große, schwebende Glas-Panels mit echten Atelierfotos statt trockener Textlisten.', why: 'Hebt eure Produktfotografie ins Rampenlicht.' },
    { id: 14, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Shipping Ring', live: 3, title: 'Kreisförmiger Gratis-Versand-Ring im Warenkorb', desc: 'Ein feiner SVG-Fortschrittsring um die Artikelzahl füllt sich live bis zur 120-€-Grenze.', why: 'Minimalistisch und sofort verständlich.' },
    { id: 15, cat: 'shop', catLabel: 'Shop & Suche', tech: '3D-Designer Link', live: 1, title: 'Direkt-Einstieg zu eurem J3D Studio 3D-Designer', desc: 'Ein goldener Highlight-Link führt Besucher direkt aus dem Header in euren interaktiven 3D-Druck-Konfigurator.', why: 'Macht euer stärkstes Alleinstellungsmerkmal sofort sichtbar.' },

    { id: 16, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Spring Pill', live: 1, title: 'Flüssig gleitende Glas-Pille in der Navigation', desc: 'Ein sanfter Lichtschein gleitet beim Hovern per Federphysik von Punkt zu Punkt.', why: 'Fühlt sich an wie eine native High-End App.' },
    { id: 17, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Caustic Glass', live: 1, title: 'Maus-folgende Kristall-Lichtbrechung', desc: 'Ein weicher Gold-Silber-Reflex wandert über das gesamte Header-Glas mit dem Cursor mit.', why: 'Verbindet das Glas fühlbar mit dem Mauszeiger.' },
    { id: 18, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Slide-In Korb', live: 1, title: 'Echter Glas-Warenkorb-Drawer mit Live-Mengen', desc: '+/− Steuerung, Live-Summe & Gratis-Versand-Fortschritt ohne Seitenwechsel.', why: 'Volle E-Commerce-Funktion direkt am Header.' },
    { id: 19, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Hairline SVGs', live: 1, title: '1,65 px Präzisions-Vektoricons (Null Standard-Emojis)', desc: 'Scharfe, konsistente Haarlinien-Icons auf jedem System.', why: 'Kein bunter 2010-Emoji-Salat mehr.' },
    { id: 20, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'GLSL Strata', live: 1, title: 'Prozedurale 0,08 mm Schichtlinien + glühende Oberkante', desc: 'Der Fragment-Shader erzeugt feine seidige 3D-Druckschichten und lässt die aktuelle Druckkante sanft glühen.', why: 'Detailverliebtheit, die echte 3D-Druck-Fans sofort erkennen.' },

    { id: 21, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Weihnacht Icon', live: 1, title: '1-Klick Schneeflocken-Schalter für Winter / Neutral', desc: 'Schaltet Schneefall-Schimmer & Weihnachts-Ribbon live an oder ab — leuchtet dezent in Magenta, wenn aktiv.', why: 'Saisonal im Advent, blitzschnell neutral danach.' },
    { id: 22, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Live Clock', live: 1, title: 'Sekundenuhr & Advent-Countdown im 3D-Atelier-Sheet', desc: 'Ruhig & präzise mit Tabular-Nums abrufbar, ohne den Header mit bunten Balken vollzustopfen.', why: 'Alle Infos da, null visuelle Unruhe.' },
    { id: 23, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Dark ↔ Light', live: 1, title: 'Carbon Obsidian Dark ↔ Champagne Pearl Light', desc: 'Wechselt Header-Glas, Kontraste und Ambient-Licht live für Tag & Nacht.', why: 'Sieht im hellen Tageslicht genauso edel aus wie abends.' },
    { id: 24, cat: 'season', catLabel: 'Zeit & Saison', tech: '3D Motive', live: 1, title: 'Saisonale 3D-Druck-Objekte im Header (Vase / Stern / Kranz)', desc: 'Im Winter druckt der Header-3D-Drucker auf Wunsch den Kristall-Stern oder Nordic Adventskranz!', why: 'Weihnachtsmagie direkt im echten 3D-Modell.' },
    { id: 25, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Top Aura', live: 1, title: 'Leuchtende Licht-Orbs hinter dem Kristallglas', desc: 'Gold-, Silber- und Magenta-Lichtpools schimmern hinter dem Header hindurch und machen das Glas lebendig.', why: 'Verhindert flache schwarze Balken.' },

    { id: 26, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Zero Deps', live: 1, title: 'Null externe 3D-Bibliotheken (nur ~10 KB WebGL2)', desc: 'Kein schweres 700 KB Three.js-Bundle nötig — lädt sofort in unter 50 ms.', why: 'Ultraschnell auch über Mobilfunk.' },
    { id: 27, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Retina 2x', live: 1, title: 'Gestochen scharfes High-DPI WebGL2 Rendering', desc: 'Automatische Retina-Skalierung (devicePixelRatio bis 2x) für rasiermesserscharfe Kanten.', why: 'Keine unscharfen Kanten auf 4K-Monitoren & iPhones.' },
    { id: 28, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Mobile Drawer', live: 1, title: 'Kompakter Smartphone-Header + Glas-Menü', desc: 'Auf kleinen Bildschirmen bleiben Logo, kompakter 3D-Drucker, Korb & Menü-Button perfekt lesbar.', why: 'Kein Quetschen, kein Abschneiden.' },
    { id: 29, cat: 'mobile', catLabel: 'Mobile & Speed', tech: '100 % Markenfrei', live: 1, title: 'Rechtssicherheits-Garantie sauber integriert', desc: 'Direkt im 3D-Studio-Sheet und im Advent-Mega-Menü klar kommuniziert.', why: 'Schafft sofortiges Vertrauen.' },
    { id: 30, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Drop-In Ready', live: 1, title: 'Sofort übernehmbar für index.html & startseite.html', desc: 'Alle 4 Varianten nutzen dieselbe saubere WebGL2-Engine — dein Favorit zieht in Minuten auf deine Hauptseite um.', why: 'Direkt bereit für den Live-Betrieb.' }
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
    const circ = 2 * Math.PI * 10;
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
          <div style="display:flex;align-items:center;gap:0.65rem;padding:0.55rem;border-radius:16px;border:1px solid var(--h26-border);background:rgba(255,255,255,0.04);">
            <img src="${p.img}" alt="${p.name}" style="width:46px;height:46px;border-radius:11px;object-fit:cover;flex-shrink:0;" />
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
     RENDER ALL 4 REAL WEBGL2 3D-PRINTER HEADERS
     ========================================================================== */
  const mount = document.getElementById('h26-header-mount');

  function printerSlotHTML(mode = 'slot') {
    if (mode === 'podium') {
      return `
        <button type="button" class="webgl-podium" data-open-3d title="Echter WebGL2 Bambu Lab X2D · Klicken für 360°-Studio">
          <canvas id="hdr-webgl-printer"></canvas>
          <span class="webgl-printer-tip">360° Studio öffnen</span>
        </button>`;
    }
    return `
      <button type="button" class="webgl-printer-slot" data-open-3d title="Echter WebGL2 Bambu Lab X2D · Klicken für 360°-Studio">
        <canvas id="hdr-webgl-printer"></canvas>
        <span class="webgl-printer-tip">360° Studio öffnen</span>
      </button>`;
  }

  function brandHTML(sub = 'X2D · 0,08 mm') {
    return `
      <a href="./startseite.html" class="b26">
        <span class="b26-top"><strong>Jenny’s</strong><em>3D</em></span>
        <span class="b26-sub"><span class="h26-pulse"></span>${sub}</span>
      </a>`;
  }

  function renderHeader(id) {
    state.h = id;
    closeSheets();
    const mIco = state.mode === 'dark' ? ICO.sun : ICO.moon;
    const { count, pct } = cartStats();
    const circ = 2 * Math.PI * 10;
    const dashOff = (circ * (1 - pct / 100)).toFixed(1);
    let html = '';

    if (id === 1) {
      /* 01: SPATIAL TRIPLE-ISLAND (APPLE VISIONOS / LINEAR 2026) */
      html = `
        <div class="h1-islands h26-in">
          <div class="h1-isl h1-isl--brand lg26">
            ${printerSlotHTML()}
            ${brandHTML('X2D · 0,08 MM')}
          </div>

          <nav class="h1-isl h1-isl--nav lg26 nav26 h26-desk" data-nav26>
            <span class="nav26-pill"></span>
            <button type="button" class="nav26-a" data-mega="shop">Shop ${ICO.chev}</button>
            <button type="button" class="nav26-a" data-mega="advent">Advent &amp; 3D ${ICO.chev}</button>
            <a href="./3d-designer.html" class="nav26-a nav26-a--studio">${ICO.cube}3D-Designer</a>
            <button type="button" class="nav26-a" data-open-3d>Atelier</button>
            <button type="button" class="nav26-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
          </nav>

          <div class="h1-isl h1-isl--act lg26">
            <button type="button" class="ic26" data-open-spot title="Suche (⌘K)">${ICO.search}<span class="kbd-chip h26-sm-hide">⌘K</span></button>
            <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht / Neutral">${ICO.snow}</button>
            <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
            <button type="button" class="ic26 h26-sm-hide" data-wish-toast title="Merkliste">${ICO.heart}<span class="ic26-dot"></span></button>
            <button type="button" class="cart26" data-open-cart>${ICO.bag}<span>Korb</span><span class="cart26-badge" data-c-cnt>${count}</span></button>
            <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
          </div>
        </div>`;
    } else if (id === 2) {
      /* 02: CENTER-STAGE SCULPTURAL 3D PODIUM (AWWWARDS 2026 SPLIT) */
      html = `
        <div class="h2-wrap h26-in">
          <header class="h2-bar lg26">
            <div style="display:flex;align-items:center;gap:0.85rem;">
              ${brandHTML('ATELIER')}
              <nav class="nav26 h26-desk" data-nav26>
                <span class="nav26-pill"></span>
                <button type="button" class="nav26-a" data-mega="shop">Shop ${ICO.chev}</button>
                <button type="button" class="nav26-a" data-mega="advent">Advent ${ICO.chev}</button>
                <a href="./3d-designer.html" class="nav26-a nav26-a--studio">${ICO.cube}3D-Studio</a>
              </nav>
            </div>

            ${printerSlotHTML('podium')}

            <div style="display:flex;align-items:center;justify-content:flex-end;gap:0.2rem;">
              <nav class="nav26 h26-desk" data-nav26 style="margin-right:0.35rem;">
                <span class="nav26-pill"></span>
                <button type="button" class="nav26-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
                <a href="#ideen-30" class="nav26-a">30 Ideen</a>
              </nav>
              <button type="button" class="ic26" data-open-spot title="Suche ⌘K">${ICO.search}</button>
              <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
              <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              <button type="button" class="cart26" data-open-cart>${ICO.bag}<span class="cart26-badge" data-c-cnt>${count}</span></button>
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </div>
          </header>
        </div>`;
    } else if (id === 3) {
      /* 03: ATELIER COMMAND DECK (SINGLE-ROW LIVE SEARCH + MOLTEN LASER BEAM) */
      html = `
        <header class="h3-bar lg26 h26-in">
          <div class="h3-inner">
            <div style="display:flex;align-items:center;gap:0.3rem;">
              ${printerSlotHTML()}
              ${brandHTML('LIVE SHOP')}
            </div>

            <nav class="nav26 h26-desk" data-nav26>
              <span class="nav26-pill"></span>
              <button type="button" class="nav26-a" data-mega="shop">Shop ${ICO.chev}</button>
              <button type="button" class="nav26-a" data-mega="advent">Advent ${ICO.chev}</button>
              <a href="./3d-designer.html" class="nav26-a nav26-a--studio">${ICO.cube}3D-Designer</a>
              <button type="button" class="nav26-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
            </nav>

            <div class="h3-search h26-sm-hide">
              <span class="h3-search-ico">${ICO.search}</span>
              <input type="search" data-inline-search placeholder="Advent, Vase, Carbon, X2D…" autocomplete="off" />
              <span class="h3-search-kbd">⌘K</span>
            </div>

            <div style="display:flex;align-items:center;gap:0.2rem;">
              <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
              <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              <button type="button" class="ring-cart" data-open-cart title="Gratis-Versand ab 120 €">
                <svg class="ring-svg" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(19,16,10,0.22)" stroke-width="2.4"/>
                  <circle cx="12" cy="12" r="10" fill="none" stroke="#b8155e" stroke-width="2.4" stroke-linecap="round" data-ship-ring stroke-dasharray="${circ}" stroke-dashoffset="${dashOff}"/>
                </svg>
                <span data-c-cnt>${count}</span>
              </button>
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </div>
          </div>
          <div class="h3-laser-track" aria-hidden="true"><div class="h3-laser-fill" id="h3-laser-fill"></div></div>
        </header>`;
    } else {
      /* 04: FILAMENT COUTURE PRISM (DYNAMIC PBR CHROMA BORDER + 3D PEARLS) */
      const orbs = AURAS.map((a, idx) =>
        `<button type="button" class="fil-orb ${idx === state.filIdx ? 'is-active' : ''}" data-pick-fil="${idx}" title="3D-Filament: ${a.name}" style="background:${a.hex};"></button>`
      ).join('');
      html = `
        <div class="h4-wrap h26-in">
          <header class="h4-bar lg26">
            <div style="display:flex;align-items:center;gap:0.55rem;">
              ${printerSlotHTML()}
              ${brandHTML(AURAS[state.filIdx].name)}
              <div class="fil-orbs h26-sm-hide" title="Echtes 3D-Filament live am Drucker wechseln">${orbs}</div>
            </div>

            <nav class="nav26 h26-desk" data-nav26>
              <span class="nav26-pill"></span>
              <button type="button" class="nav26-a" data-mega="shop">Shop ${ICO.chev}</button>
              <button type="button" class="nav26-a" data-mega="advent">Advent ${ICO.chev}</button>
              <a href="./3d-designer.html" class="nav26-a nav26-a--studio">${ICO.cube}3D-Designer</a>
              <button type="button" class="nav26-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
            </nav>

            <div style="display:flex;align-items:center;gap:0.2rem;">
              <button type="button" class="ic26" data-open-spot title="Suche ⌘K">${ICO.search}</button>
              <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
              <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              <button type="button" class="cart26" data-open-cart>${ICO.bag}<span>Korb</span><span class="cart26-badge" data-c-cnt>${count}</span></button>
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </div>
          </header>
        </div>`;
    }

    mount.innerHTML = html;

    /* Mount Real Studio-PBR WebGL2 3D Printer inside Header */
    const pCanvas = document.getElementById('hdr-webgl-printer');
    if (pCanvas && window.J3DHeaderPrinter) {
      headerPrinter = new window.J3DHeaderPrinter.WebGLPrinter3D(pCanvas, {
        interactive: false,
        dist: id === 2 ? 3.06 : 3.22,
        yaw: -0.46,
        pitch: 0.26
      });
      headerPrinter.shape = state.shape;
      headerPrinter.filIdx = state.filIdx;
    }

    bindHeader();
    initFluidNav();
    initCaustics();
    document.querySelectorAll('.h26-dk[data-pick-h]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-pick-h')) === id);
    });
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
    if (state.h === 4) {
      const sub = mount.querySelector('.b26-sub');
      if (sub) sub.innerHTML = `<span class="h26-pulse"></span>${a.name}`;
    }
    toast('3D-Filament live gewechselt: ' + a.name);
  }

  function bindHeader() {
    mount.querySelectorAll('[data-mega]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); openMega(b.getAttribute('data-mega')); }));
    mount.querySelectorAll('[data-open-spot]').forEach((b) => b.addEventListener('click', openSpot));
    mount.querySelectorAll('[data-open-3d]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggle3DSheet(); }));
    mount.querySelectorAll('[data-toggle-season]').forEach((b) => b.addEventListener('click', toggleSeason));
    mount.querySelectorAll('[data-toggle-mode]').forEach((b) => b.addEventListener('click', toggleMode));
    mount.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openDrawer('drw-cart')));
    mount.querySelectorAll('[data-open-mob]').forEach((b) => b.addEventListener('click', () => openDrawer('drw-mob')));
    mount.querySelectorAll('[data-wish-toast]').forEach((b) => b.addEventListener('click', () => toast('Merkliste: Nordic Spiral Adventskranz')));
    mount.querySelectorAll('[data-pick-fil]').forEach((b) => b.addEventListener('click', () => setFilament(Number(b.getAttribute('data-pick-fil')))));
    mount.querySelectorAll('[data-inline-search]').forEach((inp) => {
      inp.addEventListener('focus', () => openInlineSearch(inp.value));
      inp.addEventListener('input', () => openInlineSearch(inp.value));
    });
  }

  function initFluidNav() {
    mount.querySelectorAll('[data-nav26]').forEach((nav) => {
      const pill = nav.querySelector('.nav26-pill');
      const links = nav.querySelectorAll('.nav26-a');
      if (!pill || !links.length) return;
      const move = (el) => {
        const nr = nav.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        pill.style.left = (er.left - nr.left) + 'px';
        pill.style.width = er.width + 'px';
        pill.style.opacity = '1';
      };
      links.forEach((a) => a.addEventListener('mouseenter', () => move(a)));
      nav.addEventListener('mouseleave', () => { pill.style.opacity = '0'; });
    });
  }

  function initCaustics() {
    document.querySelectorAll('.lg26').forEach((el) => {
      if (el.dataset.c26) return;
      el.dataset.c26 = '1';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* Mouse Parallax for the Live WebGL2 3D Printer inside Header */
  window.addEventListener('pointermove', (e) => {
    if (!headerPrinter) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    headerPrinter.setParallax(nx, ny);
  }, { passive: true });

  /* ==========================================================================
     MEGA-SHEETS, 360° WEBGL2 STUDIO SHEET, ⌘K SPOTLIGHT, DRAWERS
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
    if (e.key === 'Escape') { closeSheets(); closeSpot(); closeDrawers(); return; }
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (['1', '2', '3', '4'].includes(e.key)) renderHeader(Number(e.key));
  });
  window.addEventListener('scroll', () => { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }, { passive: true });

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

  function updateClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const txt = `${p(now.getDate())}.${p(now.getMonth() + 1)}.${now.getFullYear()} · ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    document.querySelectorAll('[data-clock26]').forEach((el) => { el.textContent = txt; });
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
    if (ts - lastHudTick > 140) {
      lastHudTick = ts;
      const pVal = Math.min(1, Math.max(0, (headerPrinter || sheetPrinter)?.progress || 0));
      const beam = document.getElementById('h3-laser-fill');
      if (beam) beam.style.width = Math.round(pVal * 100) + '%';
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
              <strong style="color:var(--h26-accent);">2026 Vorteil:</strong> ${it.why}
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <button type="button" data-jump-h="${it.live}" style="border:0;background:transparent;padding:0;color:var(--h26-mag);font-size:0.74rem;font-weight:600;cursor:pointer;">In Header 0${it.live} testen ↑</button>
            <button type="button" class="spot-chip" data-fav-k="${fk}" style="${on ? 'border-color:var(--h26-border-hi);color:var(--h26-accent);' : ''}">${on ? '★ Gemerkt' : '☆ Merken'}</button>
          </div>
        </article>`;
    }).join('') : `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--h26-ink-3);">Keine passenden Ideen.</div>`;

    ideasGrid.querySelectorAll('[data-fav-k]').forEach((b) => b.addEventListener('click', () => toggleFav(b.getAttribute('data-fav-k'))));
    ideasGrid.querySelectorAll('[data-jump-h]').forEach((b) => b.addEventListener('click', () => {
      renderHeader(Number(b.getAttribute('data-jump-h')));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast(`Header 0${b.getAttribute('data-jump-h')} mit WebGL2-Drucker aktiv`);
    }));
    initCaustics();
  }

  /* Controls */
  document.querySelectorAll('.h26-dk[data-pick-h]').forEach((b) => b.addEventListener('click', () => {
    renderHeader(Number(b.getAttribute('data-pick-h')));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
  document.getElementById('h26-copy-fav').addEventListener('click', () => {
    const pick = state.favs.size ? Array.from(state.favs).join('\n- ') : `Header 0${state.h}`;
    navigator.clipboard?.writeText('Meine 2026 WebGL2 Header-Wahl:\n- ' + pick).then(() => toast('Auswahl kopiert!'), () => toast('Auswahl gemerkt'));
  });
  document.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', () => addCart(b.getAttribute('data-quick-add'))));
  document.querySelectorAll('[data-3d-shape]').forEach((b) => b.addEventListener('click', () => {
    state.shape = b.getAttribute('data-3d-shape');
    if (headerPrinter) { headerPrinter.shape = state.shape; headerPrinter.progress = 0.14; }
    if (sheetPrinter) { sheetPrinter.shape = state.shape; sheetPrinter.progress = 0.14; }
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
