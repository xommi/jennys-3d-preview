/* ==========================================================================
   Jenny's 3D Druckparadies — TRUE 2026 SPATIAL HEADERS ENGINE
   01 Dynamic Island (Morphing 3D-Extruder)
   02 Molten Horizon (66px Single Crystal Plane + Hot-End Spark Beam)
   03 Modular Bento Rail (Nav↔Search Morph + X2D Lens + Shipping Ring)
   04 Frameless Couture (Transparent→Crystal + Monogram + 5 Aura Orbs)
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
    x: '<svg class="i26" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>'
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
    { name: 'Champagne Gold', hex: '#e9d4a2', rgb: '233, 212, 162' },
    { name: 'Premium Magenta', hex: '#f44a98', rgb: '244, 74, 152' },
    { name: 'Liquid Silver', hex: '#e8f0ff', rgb: '232, 240, 255' },
    { name: 'Pure White', hex: '#ffffff', rgb: '255, 255, 255' },
    { name: 'Carbon Graphite', hex: '#9ea8bd', rgb: '158, 168, 189' }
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
    { id: 1, cat: 'printer', catLabel: '3D-Drucker', tech: 'Dynamic Island', live: 1, title: 'Apple Dynamic Island mit live aufklappbarem 3D-Drucker', desc: 'Im Ruhezustand nur ein 28px leuchtender 3D-Orb in der schwebenden Glas-Insel — Klick morpht die Insel geschmeidig auf und zeigt den laufenden 3D-Druck, Uhrzeit & Advent.', why: 'Kein 2011-Balken! Ultrasauber im Alltag und pure 2026 Magie auf Klick.' },
    { id: 2, cat: 'printer', catLabel: '3D-Drucker', tech: 'Hot-End Laser', live: 2, title: 'Glühender Hot-End Extruder-Strahl auf der Glaskante', desc: 'Auf der unteren 2px-Kristallkante des Headers gleitet ein leuchtender Extruder-Lichtpunkt samt feinsten Gold-Magenta-Funken mit dem Scrollen entlang.', why: 'Flüsterleise, hyper-modern und unverkennbar 3D-Druck.' },
    { id: 3, cat: 'printer', catLabel: '3D-Drucker', tech: 'X2D Lens', live: 3, title: 'Fotorealistische X2D-Bauraum-Linse im Bento-Modul', desc: 'Echtes Makro-Druckbild in einer 42×30 px Glas-Linse mit laufendem Laser-Scan — Klick öffnet das drehbare 3D-Drucker-Fenster.', why: 'Sieht nach Hardware-Flagship 2026 aus statt nach alter Pixel-Grafik.' },
    { id: 4, cat: 'printer', catLabel: '3D-Drucker', tech: '3D Orb', live: 1, title: 'Echtzeit-3D-Vase im 28px Micro-Orb', desc: 'Eine perspektivisch gerenderte 3D-Vase dreht sich live mit leuchtender Düse in einem winzigen geschliffenen Glas-Kreis.', why: 'Erzeugt sofort Neugier, ohne Platz im Header zu fressen.' },
    { id: 5, cat: 'printer', catLabel: '3D-Drucker', tech: 'Laser-Signatur', live: 4, title: '1px Laser-Lichtlauf unter dem Couture-Monogramm', desc: 'Unter dem zentrierten „Jenny’s“ gleitet ein hauchfeiner Gold-Magenta-Laserstrich periodisch hindurch.', why: 'Subtile Handwerks-Signatur auf Cartier-Niveau.' },

    { id: 6, cat: 'layout', catLabel: '2026 Architektur', tech: '3 Floating Islands', live: 1, title: '3 schwebende Kristall-Inseln statt durchgehendem Balken', desc: 'Logo-Insel links, Dynamic Island mittig, Action-Insel rechts — mit echtem Lichtraum dazwischen statt einem 2011-Klotz.', why: 'Lässt eure Seite sofort wie 2026 statt 2011 aussehen!' },
    { id: 7, cat: 'layout', catLabel: '2026 Architektur', tech: 'Single 66px Plane', live: 2, title: 'Nur 1 einzige 66px Glas-Ebene (Null 3-Balken-Stapel)', desc: 'Keine gestapelte Promo-Leiste, keine zweite Nav-Zeile: Alles sauber, luftig und lesbar auf exakt 66 px Höhe.', why: 'Schluss mit dem alten Amazon-2011-Dreifachbalken.' },
    { id: 8, cat: 'layout', catLabel: '2026 Architektur', tech: 'Bento Modules', live: 3, title: 'Präzisionsgefräste Bento-Glasmodule (8px Abstand)', desc: 'Drei abgerundete 56px-Module aus echtem Milchglas harmonieren 1:1 mit eurer Bento-Startseite.', why: 'Architektonische Ruhe und modernste Formsprache.' },
    { id: 9, cat: 'layout', catLabel: '2026 Architektur', tech: 'Frameless Hero', live: 4, title: 'Rahmenlos transparent über dem Hero, Rauchglas beim Scrollen', desc: 'Ganz oben schwebt reine Typografie ohne Balken; erst beim Scrollen zieht sich geschliffenes Kristallglas darunter.', why: 'Maximale Eleganz für Luxus-Wohnobjekte.' },
    { id: 10, cat: 'layout', catLabel: '2026 Architektur', tech: 'Zero Pill Spam', live: 1, title: 'Rahmenlose Icons direkt auf Glas statt 12 umrandeter Pillen', desc: 'Suche, Weihnacht, Dark/Light und Herz sitzen ohne klobige Rahmen auf dem Glas — nur der Gold-Korb setzt den bewussten Fokus.', why: 'Reduziert visuelle Unruhe um 70 %.' },

    { id: 11, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Nav↔Search Morph', live: 3, title: 'Navigation morpht in-place zur Live-Suche', desc: 'Klick auf die Lupe verwandelt das mittlere Glas-Modul selbst in eine breite Live-Suchleiste mit Foto-Treffern & Chips.', why: 'Spart 400 px Platz und fühlt sich magisch modern an.' },
    { id: 12, cat: 'shop', catLabel: 'Shop & Suche', tech: '⌘K Spotlight', live: 1, title: 'Raycast / Apple ⌘K Spotlight-Suche mit „+ Korb“', desc: 'Zentrierte Glas-Spotlight-Suche mit Schnell-Chips (Advent, Vasen, LED, Carbon), Studiofotos & 1-Klick-Warenkorb.', why: 'Schnellste Produktsuche im modernen Web.' },
    { id: 13, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Morphing Mega', live: 1, title: 'Stripe-Style Foto-Mega-Sheet statt Text-Dropdown', desc: 'Ein Klick auf Shop, Advent oder Wunschmaß morpht ein großes schwebendes Glas-Blatt mit 2 großen Studiofotos auf.', why: 'Stellt eure 3D-Kunst ins Rampenlicht.' },
    { id: 14, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Shipping Ring', live: 3, title: 'Kreisförmiger Gratis-Versand-Ring im Warenkorb-Button', desc: 'Statt lautem Textbalken füllt sich ein feiner SVG-Kreisring direkt um das Warenkorb-Icon (100 % ab 120 €).', why: 'Genial kompakt und typisch 2026 Apple-Design.' },
    { id: 15, cat: 'shop', catLabel: 'Shop & Suche', tech: 'Inline Lens', live: 2, title: 'Kompakte 196px Glas-Suchlinse (dehnt sich auf 310px)', desc: 'Direkt tippbar im 66px-Header, wächst bei Fokus weich per Federphysik und zeigt sofort Produktfotos.', why: 'Sofortige Tippbarkeit ohne dominanten Suchbalken.' },

    { id: 16, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Fluid Highlight', live: 1, title: 'Einzige flüssig gleitende Hover-Kapsel in der Nav', desc: 'Ein sanfter Lichtschein gleitet nahtlos von Link zu Link per Spring-Physik.', why: 'Fühlt sich an wie eine native iOS/macOS App.' },
    { id: 17, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Caustic Glass', live: 1, title: 'Maus-folgende Lichtbrechung im Kristallglas', desc: 'Der Mauszeiger wirft einen realistischen Lichtreflex auf die geschliffene Glas-Oberfläche.', why: 'Passt 1:1 zu eurem Kristall-Glassockel.' },
    { id: 18, cat: 'interact', catLabel: 'Micro-FX 2026', tech: '5 Aura-Orbs', live: 4, title: '5 geschliffene Markenfarben-Orbs färben das Licht um', desc: 'Ein Klick auf Gold, Magenta, Silber, Weiß oder Carbon verändert live das Umgebungslicht hinter dem Glas.', why: 'Spielerisches Luxus-Erlebnis eurer Markenpalette.' },
    { id: 19, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Slide-In Korb', live: 1, title: 'Glas-Warenkorb-Drawer mit Live-Mengen & Versandziel', desc: 'Klick auf Korb öffnet den nahtlosen Glas-Drawer rechts inkl. +/− Steuerung und Gratis-Versand-Status.', why: '100 % echte Shop-Funktion ohne Seitenwechsel.' },
    { id: 20, cat: 'interact', catLabel: 'Micro-FX 2026', tech: 'Hairline SVGs', live: 1, title: '1,6 px Präzisions-Vektoricons (Null bunte Emojis)', desc: 'Durchgängig hauchfeine, maßgeschneiderte SVG-Linien auf jedem Betriebssystem gleich scharf.', why: 'Eliminiert sofort jeden Bastel-Eindruck.' },

    { id: 21, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Island Status', live: 1, title: 'Sekundenuhr & Advent-Countdown dezent in der Island', desc: 'Statt pinkem 2011-Sticker ganz oben sitzen Uhrzeit & Countdown stilvoll in der aufklappbaren Dynamic Island.', why: 'Alle Infos da, aber 0 % visueller Müll.' },
    { id: 22, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Whisper Pill', live: 2, title: 'Ruhige Status-Pille „● X2D · 0,08 mm · Noch 22 T.“', desc: 'Eine einzige dezente Monospace-Pille bündelt Live-Status & Countdown — Klick öffnet Details.', why: 'Minimalismus trifft echte Information.' },
    { id: 23, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Season Icon', live: 1, title: '1-Klick Schneeflocken-Icon für Weihnacht / Neutral', desc: 'Leuchtet dezent in Magenta, wenn Lichterkette & feiner Schneeschimmer aktiv sind.', why: 'Festlich im Dezember, blitzschnell neutral im Januar.' },
    { id: 24, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Ambient Aura', live: 1, title: 'Lebendige Lichtpools hinter dem transparenten Glas', desc: 'Sanfte Gold-, Silber- und Magenta-Lichtfelder schimmern hinter dem Header-Glas hindurch.', why: 'Erst so wirkt Liquid Glass wirklich wie echtes Glas statt Schwarz.' },
    { id: 25, cat: 'season', catLabel: 'Zeit & Saison', tech: 'Dark ↔ Light', live: 1, title: 'Sofort-Wechsel Carbon Obsidian ↔ Champagne Pearl', desc: 'Wechselt Glas-Brechung, Kontraste und Ambient-Licht flüssig zwischen Abend- und Tageslicht.', why: 'Sieht in beiden Welten wie ein Design-Preisgewinner aus.' },

    { id: 26, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'True Glass Blur', live: 1, title: 'backdrop-filter: blur(36px) saturate(210%)', desc: 'Sorgt für echte optische Sättigung der Hero-Farben hinter dem schwebenden Header.', why: 'Der authentische Apple-2026-Glas-Look in Chrome.' },
    { id: 27, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Mobile Drawer', live: 1, title: 'Sauberes Smartphone-Glasmenü ohne Überladung', desc: 'Auf kleinen Screens schrumpft der Header auf Logo + Suche + Korb + Menü-Icon — null Umbruch-Chaos.', why: 'Perfekte Lesbarkeit auf iPhone & Android.' },
    { id: 28, cat: 'mobile', catLabel: 'Mobile & Speed', tech: '100 % Markenfrei', live: 1, title: 'Atelier-Garantie elegant im Info-Sheet statt Textwand', desc: 'Erklärt Eigenentwürfe & 0,08 mm Qualität kompakt auf Abruf.', why: 'Vertrauen ohne klobige Fußnoten im Header.' },
    { id: 29, cat: 'mobile', catLabel: 'Mobile & Speed', tech: '60fps Canvas', live: 2, title: 'Ultraleichte GPU-Animationen (< 1 % CPU)', desc: 'Der 3D-Orb und der Hot-End-Laserstrahl laufen butterweich mit 60fps in Chrome.', why: 'Spürbar schnell und akkuschonend.' },
    { id: 30, cat: 'mobile', catLabel: 'Mobile & Speed', tech: 'Drop-In Ready', live: 1, title: 'Direkt fertig für deine echte Startseite', desc: 'Jeder der 4 Header lässt sich 1:1 als neuer Haupt-Header in startseite.html übernehmen.', why: 'Du wählst deinen Favoriten — wir bauen ihn sofort ein.' }
  ];

  const state = {
    h: 1,
    mode: 'dark',
    season: 'winter',
    aura: 0,
    shape: 'vase',
    diExpanded: false,
    cart: [{ id: 'aura-vase', qty: 1 }],
    wish: new Set(['adv-kranz']),
    favs: new Set(),
    ideaCat: 'all',
    ideaQ: '',
    scrollPct: 0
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
    document.querySelectorAll('[data-ship-ring]').forEach((circle) => {
      const circ = 2 * Math.PI * 10;
      circle.setAttribute('stroke-dasharray', String(circ));
      circle.setAttribute('stroke-dashoffset', String(circ * (1 - pct / 100)));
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
     RENDER THE 4 TRUE 2026 HEADERS (SINGLE-ROW, ZERO 2011 BAR STACKING!)
     ========================================================================== */
  const mount = document.getElementById('h26-header-mount');

  function navItemsHTML(compact = false) {
    return `
      <nav class="nav26 h26-desk" data-nav26>
        <span class="nav26-pill"></span>
        <button type="button" class="nav26-a" data-mega="shop">Shop ${ICO.chev}</button>
        <button type="button" class="nav26-a" data-mega="advent">${compact ? 'Advent' : 'Advent & 3D'} ${ICO.chev}</button>
        <button type="button" class="nav26-a" data-open-3d>Atelier</button>
        ${compact ? '' : `<a href="#ideen-30" class="nav26-a">30 Ideen</a>`}
        <button type="button" class="nav26-a" data-mega="custom">Wunschmaß ${ICO.chev}</button>
      </nav>`;
  }

  function renderHeader(id) {
    state.h = id;
    state.diExpanded = false;
    closeSheets();
    const mIco = state.mode === 'dark' ? ICO.sun : ICO.moon;
    const { count, pct } = cartStats();
    const circ = 2 * Math.PI * 10;
    const dashOff = (circ * (1 - pct / 100)).toFixed(1);
    let html = '';

    if (id === 1) {
      /* 01: APPLE 2026 DYNAMIC ISLAND (3 FLOATING CRYSTAL ISLANDS · 52px!) */
      html = `
        <div class="h26-01-wrap h26-in">
          <a href="./startseite.html" class="h26-01-brand lg26 b26">
            <strong>Jenny’s</strong><span class="b26-sep"></span><span>3D</span>
          </a>

          <div class="h26-01-island lg26" id="di-island">
            <div class="h26-01-island-row">
              <button type="button" class="di-printer-trigger" id="di-toggle" title="Dynamic Island öffnen: 3D-Drucker, Uhrzeit & Advent">
                <span class="di-orb"><canvas id="di-orb-canvas" width="56" height="56"></canvas></span>
                <span class="mono" style="color:#e9d4a2;font-weight:700;">X2D</span>
                <span class="h26-pulse"></span>
              </button>
              ${navItemsHTML()}
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </div>
            <div class="di-expand">
              <div class="di-expand-inner">
                <div class="di-expand-body">
                  <div class="di-3d-stage">
                    <canvas id="di-big-canvas"></canvas>
                    <span class="mono" style="position:absolute;top:6px;left:8px;font-size:0.6rem;color:#e9d4a2;">0,08 MM · LIVE</span>
                  </div>
                  <div style="display:grid;gap:0.45rem;font-size:0.76rem;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                      <strong style="font-size:0.84rem;">Bambu Lab X2D · Aura Vase</strong>
                      <span class="mono" style="font-size:0.68rem;color:var(--h26-accent);" data-clock26>--:--:--</span>
                    </div>
                    <div style="color:var(--h26-ink-2);font-size:0.73rem;">Gratis-Bodengravur · Versandfrei ab 120 € · 100 % Markenfrei</div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
                      <span class="mono" style="font-size:0.68rem;color:var(--h26-mag);font-weight:700;" data-xmas26>NOCH 22 TAGE</span>
                      <div style="display:flex;gap:0.3rem;">
                        <button type="button" class="spot-chip" data-set-shape="vase">Vase</button>
                        <button type="button" class="spot-chip" data-set-shape="star">Stern</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="h26-01-utils lg26">
            <button type="button" class="ic26" data-open-spot title="Suche (⌘K)">${ICO.search}</button>
            <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnachts-Stimmung an/aus">${ICO.snow}</button>
            <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
            <button type="button" class="ic26 h26-sm-hide" data-wish-toast title="Merkliste">${ICO.heart}<span class="ic26-dot"></span></button>
            <button type="button" class="cart26" data-open-cart>${ICO.bag}<span><span data-c-cnt>${count}</span></span></button>
          </div>
        </div>`;
    } else if (id === 2) {
      /* 02: MOLTEN HORIZON — SINGLE 66px CRYSTAL PLANE + LIVE HOT-END SPARK BEAM */
      html = `
        <header class="h26-02 lg26 h26-in">
          <div class="h26-02-inner">
            <div style="display:flex;align-items:center;gap:0.95rem;">
              <a href="./startseite.html" class="b26"><strong>Jenny’s</strong><span class="b26-sep"></span><span class="h26-sm-hide">3D Druckparadies</span></a>
              <button type="button" class="h26-02-status h26-desk" data-open-3d title="Live X2D-Kammer & Uhrzeit öffnen">
                <span class="h26-pulse"></span>
                <span>X2D · 0,08 mm · <span data-xmas26>22 T.</span></span>
              </button>
            </div>

            ${navItemsHTML(true)}

            <div style="display:flex;align-items:center;gap:0.35rem;">
              <div class="lens-search h26-sm-hide">
                <span class="lens-search-ico">${ICO.search}</span>
                <input type="search" data-inline-search placeholder="Suche Advent, Vase…" autocomplete="off" />
                <span class="lens-search-kbd">⌘K</span>
              </div>
              <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
              <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              <button type="button" class="ic26 h26-sm-hide" data-wish-toast title="Merkliste">${ICO.heart}<span class="ic26-dot"></span></button>
              <button type="button" class="cart26" data-open-cart>${ICO.bag}<span>Korb (<span data-c-cnt>${count}</span>)</span></button>
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
            </div>
          </div>
          <canvas id="h26-02-laser" class="h26-02-laser-canvas"></canvas>
        </header>`;
    } else if (id === 3) {
      /* 03: MODULAR BENTO RAIL — NAV↔SEARCH MORPH + X2D LENS + SHIPPING RING */
      html = `
        <div class="h26-03-wrap h26-in">
          <div class="h26-03-mod lg26">
            <a href="./startseite.html" class="b26"><strong>Jenny’s</strong><span class="b26-sep"></span><span>3D</span></a>
            <button type="button" class="x2d-mini-lens h26-sm-hide" data-open-3d title="Live X2D Druckkammer öffnen">
              <span class="x2d-mini-pic"><img src="./assets/making-printer.jpg" alt="X2D" /></span>
              <span class="mono" style="font-size:0.64rem;line-height:1.15;text-align:left;">
                <strong style="display:block;color:#e9d4a2;">X2D LIVE</strong>
                <span style="opacity:0.7;">65 °C · 0,08</span>
              </span>
            </button>
          </div>

          <div class="h26-03-mid lg26" id="bento-mid">
            <div class="h26-03-nav-view" style="display:flex;align-items:center;justify-content:space-between;width:100%;">
              ${navItemsHTML()}
              <button type="button" class="ic26" id="bento-search-open" title="Suche öffnen (⌘K)">${ICO.search}<span class="mono h26-sm-hide" style="font-size:0.72rem;opacity:0.65;">Suche</span></button>
            </div>
            <div class="h26-03-search-view">
              <span style="color:var(--h26-accent);display:inline-flex;">${ICO.search}</span>
              <input type="search" id="bento-search-inp" data-inline-search placeholder="Suche Advent, Vase, LED, Carbon, X2D…" autocomplete="off" />
              <button type="button" class="ic26" id="bento-search-close" aria-label="Suche schließen">${ICO.x}</button>
            </div>
          </div>

          <div class="h26-03-mod lg26" style="padding:0 0.45rem 0 0.55rem;gap:0.2rem;">
            <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
            <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
            <button type="button" class="ic26 h26-sm-hide" data-wish-toast title="Merkliste">${ICO.heart}<span class="ic26-dot"></span></button>
            <button type="button" class="ring-cart" data-open-cart title="Gratis-Versand Fortschritt ab 120 €">
              <svg class="ring-svg" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(19,16,10,0.2)" stroke-width="2.4"/>
                <circle cx="12" cy="12" r="10" fill="none" stroke="#b8155e" stroke-width="2.4" stroke-linecap="round" data-ship-ring stroke-dasharray="${circ}" stroke-dashoffset="${dashOff}"/>
              </svg>
              <span><span data-c-cnt>${count}</span></span>
            </button>
            <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
          </div>
        </div>`;
    } else {
      /* 04: FRAMELESS COUTURE GLASS + CENTERED MONOGRAM + 5 AURA ORBS */
      const orbs = AURAS.map((a, idx) =>
        `<button type="button" class="orb26 ${idx === state.aura ? 'is-active' : ''}" data-pick-aura="${idx}" title="${a.name}" style="background:${a.hex};"></button>`
      ).join('');
      html = `
        <header class="h26-04 h26-in">
          <div class="h26-04-grid">
            <div style="display:flex;align-items:center;gap:0.4rem;">
              <button type="button" class="ic26 h26-mob" data-open-mob aria-label="Menü">${ICO.menu}</button>
              ${navItemsHTML(true)}
            </div>

            <a href="./startseite.html" class="h26-04-mono" data-open-3d title="Klicken für Live-X2D Vorschau">
              <strong>Jenny’s</strong>
              <small>3D Druckparadies</small>
              <span class="h26-04-laser"></span>
            </a>

            <div style="display:flex;align-items:center;justify-content:flex-end;gap:0.28rem;">
              <div class="orb-row h26-desk" title="5 Markenfarben-Aura live umschalten">${orbs}</div>
              <button type="button" class="ic26" data-open-spot title="Suche ⌘K">${ICO.search}</button>
              <button type="button" class="ic26 ${state.season === 'winter' ? 'is-lit' : ''}" data-toggle-season title="Weihnacht">${ICO.snow}</button>
              <button type="button" class="ic26 h26-sm-hide" data-toggle-mode title="Dark / Light">${mIco}</button>
              <button type="button" class="cart26" data-open-cart>${ICO.bag}<span><span data-c-cnt>${count}</span></span></button>
            </div>
          </div>
        </header>`;
    }

    mount.innerHTML = html;
    bindHeader();
    initFluidNav();
    initCaustics();
    updateClock();
    document.querySelectorAll('.h26-dk[data-pick-h]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-pick-h')) === id);
    });
  }

  function bindHeader() {
    mount.querySelectorAll('[data-mega]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      openMega(b.getAttribute('data-mega'));
    }));
    mount.querySelectorAll('[data-open-spot]').forEach((b) => b.addEventListener('click', openSpot));
    mount.querySelectorAll('[data-open-3d]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle3DSheet();
    }));
    mount.querySelectorAll('[data-toggle-season]').forEach((b) => b.addEventListener('click', toggleSeason));
    mount.querySelectorAll('[data-toggle-mode]').forEach((b) => b.addEventListener('click', toggleMode));
    mount.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openDrawer('drw-cart')));
    mount.querySelectorAll('[data-open-mob]').forEach((b) => b.addEventListener('click', () => openDrawer('drw-mob')));
    mount.querySelectorAll('[data-wish-toast]').forEach((b) => b.addEventListener('click', () => toast('Merkliste: Nordic Spiral Adventskranz gespeichert')));
    mount.querySelectorAll('[data-pick-aura]').forEach((b) => b.addEventListener('click', () => setAura(Number(b.getAttribute('data-pick-aura')))));

    /* Dynamic Island Morph (Header 01) */
    const diBtn = document.getElementById('di-toggle');
    const diIsland = document.getElementById('di-island');
    if (diBtn && diIsland) {
      diBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSheets();
        state.diExpanded = !state.diExpanded;
        diIsland.classList.toggle('is-expanded', state.diExpanded);
      });
    }
    mount.querySelectorAll('[data-set-shape]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      state.shape = b.getAttribute('data-set-shape');
      toast('3D-Objekt: ' + b.textContent);
    }));

    /* Bento Nav↔Search Morph (Header 03) */
    const bMid = document.getElementById('bento-mid');
    document.getElementById('bento-search-open')?.addEventListener('click', (e) => {
      e.stopPropagation();
      bMid?.classList.add('is-searching');
      const inp = document.getElementById('bento-search-inp');
      inp?.focus();
      openInlineSearch('');
    });
    document.getElementById('bento-search-close')?.addEventListener('click', () => {
      bMid?.classList.remove('is-searching');
      document.getElementById('inline-sr-pop').classList.remove('is-open');
    });

    /* Inline live search inputs (Header 02 & 03) */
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

  /* ==========================================================================
     MEGA-SHEETS, ⌘K SPOTLIGHT, INLINE SEARCH, 3D CHAMBER, DRAWERS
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
          <span class="mono" style="font-size:0.62rem;letter-spacing:0.14em;color:#e9d4a2;display:block;">${ph.tag}</span>
          <strong style="display:block;font-size:0.88rem;">${ph.title}</strong>
          <span class="mono" style="font-size:0.72rem;opacity:0.82;">${ph.price}</span>
        </div>
      </button>`).join('');
    megaEl.querySelectorAll('[data-m-add]').forEach((b) => b.addEventListener('click', () => {
      addCart(b.getAttribute('data-m-add'));
      closeSheets();
    }));
    megaEl.classList.add('is-open');
  }

  function toggle3DSheet() {
    const was = sheet3D.classList.contains('is-open');
    closeSheets();
    if (!was) sheet3D.classList.add('is-open');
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
    inlinePop.querySelectorAll('[data-sp-add]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      addCart(b.getAttribute('data-sp-add'));
    }));
  }

  /* ⌘K Spotlight Modal */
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
  document.querySelectorAll('[data-spot-q]').forEach((c) => c.addEventListener('click', () => {
    spotInp.value = c.getAttribute('data-spot-q');
    updateSpot(spotInp.value);
    spotInp.focus();
  }));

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

  function setAura(idx) {
    state.aura = idx;
    const a = AURAS[idx];
    document.documentElement.style.setProperty('--h26-accent', a.hex);
    document.documentElement.style.setProperty('--h26-accent-rgb', a.rgb);
    mount.querySelectorAll('[data-pick-aura]').forEach((d) => d.classList.toggle('is-active', Number(d.getAttribute('data-pick-aura')) === idx));
    toast('Markenfarbe aktiv: ' + a.name);
  }
  function toggleMode() {
    state.mode = state.mode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-mode', state.mode);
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
    if (!e.target.closest('#h26-header-mount') && !e.target.closest('.sheet26') && !e.target.closest('#inline-sr-pop')) {
      closeSheets();
      document.getElementById('di-island')?.classList.remove('is-expanded');
      state.diExpanded = false;
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); spotBg.classList.contains('is-open') ? closeSpot() : openSpot(); return; }
    if (e.key === 'Escape') { closeSheets(); closeSpot(); closeDrawers(); return; }
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (['1', '2', '3', '4'].includes(e.key)) renderHeader(Number(e.key));
  });

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    document.body.classList.toggle('is-scrolled', sy > 28);
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollPct = Math.min(1, Math.max(0, sy / maxS));
  }, { passive: true });

  /* ==========================================================================
     60FPS 2026 CANVAS ENGINES:
     1) True 3D Vase Renderer (for Dynamic Island Orb, Dynamic Island Stage & 3D Sheet)
     2) Molten Hot-End Spark Extruder Beam (for Header 02 bottom glass edge)
     3) Delicate Winter/Gold Bokeh Snow
     ========================================================================== */
  let t3d = 0, prog3d = 0.44;
  function draw3D(canvas, mini = false) {
    if (!canvas || canvas.offsetParent === null) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || (mini ? 28 : 220);
    const h = canvas.clientHeight || (mini ? 28 : 140);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5, cy = h * 0.68, sc = Math.min(w, h) * (mini ? 0.96 : 0.58);
    const yaw = t3d * (mini ? 0.7 : 0.35), pitch = 0.42;
    const proj = (x, y, z) => {
      const x1 = x * Math.cos(yaw) - z * Math.sin(yaw);
      const z1 = x * Math.sin(yaw) + z * Math.cos(yaw);
      const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
      const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
      const p = 4.2 / (4.2 + z2 + 2.1);
      return { x: cx + x1 * sc * p, y: cy - y2 * sc * p };
    };

    const layers = mini ? 10 : 24;
    const built = Math.max(2, Math.floor(prog3d * layers));
    const segs = mini ? 18 : 34;
    let tip = { x: cx, y: cy };

    if (!mini) {
      const s = 0.95;
      const b = [[-s,-s],[s,-s],[s,s],[-s,s]].map(([x,z]) => proj(x, -0.52, z));
      ctx.fillStyle = 'rgba(20,24,36,0.85)'; ctx.strokeStyle = 'rgba(233,212,162,0.34)';
      ctx.beginPath(); b.forEach((p,i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    for (let l = 0; l < built; l++) {
      const f = l / layers, y = -0.48 + f * 1.02;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const r = state.shape === 'star'
          ? (1 - f * 0.65) * 0.52 * (0.74 + 0.28 * Math.cos(a0 * 6 + f * 2))
          : 0.38 + Math.sin(f * Math.PI * 1.2) * 0.2 + Math.sin(a0 * 12 + f * 5) * 0.035;
        const p0 = proj(Math.cos(a0) * r, y, Math.sin(a0) * r);
        const p1 = proj(Math.cos(a1) * r, y, Math.sin(a1) * r);
        ctx.strokeStyle = l === built - 1 ? '#ffffff' : (l % 6 === 5 ? 'rgba(244,74,152,0.85)' : 'rgba(233,212,162,0.85)');
        ctx.lineWidth = mini ? 1.15 : (l === built - 1 ? 1.5 : 1.15);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
      if (l === built - 1) {
        const rr = 0.42 + Math.sin(f * Math.PI * 1.2) * 0.16;
        const a = t3d * 4.5;
        tip = proj(Math.cos(a) * rr, y, Math.sin(a) * rr);
      }
    }
    const gr = mini ? 4.2 : 9;
    const g = ctx.createRadialGradient(tip.x, tip.y, 0.5, tip.x, tip.y, gr);
    g.addColorStop(0, '#fff'); g.addColorStop(0.42, '#f44a98'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tip.x, tip.y, gr, 0, Math.PI * 2); ctx.fill();
  }

  /* Header 02 Molten Hot-End Laser Beam with micro-sparks */
  let laserX = 0.18, laserDir = 1;
  const laserSparks = [];
  function drawMoltenHorizon() {
    const c = document.getElementById('h26-02-laser');
    if (!c || c.offsetParent === null) return;
    const ctx = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = c.clientWidth || window.innerWidth, h = 14;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (state.scrollPct > 0.015) {
      laserX = 0.03 + state.scrollPct * 0.94;
    } else {
      laserX += 0.0022 * laserDir;
      if (laserX > 0.94) laserDir = -1;
      if (laserX < 0.06) laserDir = 1;
    }
    const px = laserX * w;
    const y = 6;

    /* Extruded luminous filament line */
    const grad = ctx.createLinearGradient(0, 0, px, 0);
    grad.addColorStop(0, 'rgba(232,240,255,0.08)');
    grad.addColorStop(0.65, 'rgba(233,212,162,0.58)');
    grad.addColorStop(1, 'rgba(244,74,152,0.95)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(px, y); ctx.stroke();

    /* Volumetric hot-end spark bloom */
    const g = ctx.createRadialGradient(px, y, 0.5, px, y, 12);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.32, '#f44a98');
    g.addColorStop(0.7, 'rgba(233,212,162,0.28)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, y, 12, 0, Math.PI * 2); ctx.fill();

    if (Math.random() < 0.35 && laserSparks.length < 10) {
      laserSparks.push({ x: px, y, vx: -laserDir * (0.4 + Math.random() * 1.1), vy: (Math.random() - 0.3) * 0.6, life: 1 });
    }
    for (let i = laserSparks.length - 1; i >= 0; i--) {
      const s = laserSparks[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.04;
      if (s.life <= 0) { laserSparks.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(233,212,162,${s.life})`;
      ctx.fillRect(s.x, s.y, 1.5, 1.5);
    }
  }

  /* Subtle Winter / Gold Snowflakes */
  const snowC = document.getElementById('home-fx-canvas');
  const snowCtx = snowC.getContext('2d');
  const flakes = Array.from({ length: 28 }, () => ({ x: Math.random(), y: Math.random(), r: 1.1 + Math.random() * 2, vy: 0.00035 + Math.random() * 0.0005, ph: Math.random() * 6.28, g: Math.random() < 0.38 }));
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
      gr.addColorStop(0, f.g ? 'rgba(233,212,162,0.55)' : 'rgba(235,243,255,0.6)');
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
    document.querySelectorAll('[data-xmas26]').forEach((el) => { el.textContent = d === 0 ? 'Weihnachten!' : `${d} Tage`; });
    const full = document.getElementById('xmas-countdown-full');
    if (full) full.textContent = `${d} T · ${p(h)} Std · ${p(m)} Min · ${p(s)} Sek`;
  }
  setInterval(updateClock, 1000);

  function loop() {
    t3d += 0.018;
    prog3d += 0.0022;
    if (prog3d > 1.08) prog3d = 0.14;
    draw3D(document.getElementById('di-orb-canvas'), true);
    draw3D(document.getElementById('di-big-canvas'), false);
    draw3D(document.getElementById('sheet-3d-canvas'), false);
    drawMoltenHorizon();
    drawSnow();
    requestAnimationFrame(loop);
  }

  /* ==========================================================================
     30 MODERN 2026 IDEAS + FAVORITES
     ========================================================================== */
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
      toast(`Header 0${b.getAttribute('data-jump-h')} oben live aktiviert`);
    }));
    initCaustics();
  }

  /* Dock, Filters & Quick-Add */
  document.querySelectorAll('.h26-dk[data-pick-h]').forEach((b) => b.addEventListener('click', () => {
    renderHeader(Number(b.getAttribute('data-pick-h')));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
  document.getElementById('h26-copy-fav').addEventListener('click', () => {
    const pick = state.favs.size ? Array.from(state.favs).join('\n- ') : `Header 0${state.h}`;
    navigator.clipboard?.writeText('Meine 2026 Header-Wahl:\n- ' + pick).then(() => toast('Auswahl kopiert!'), () => toast('Gemerkte Auswahl bereit'));
  });
  document.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', () => addCart(b.getAttribute('data-quick-add'))));
  document.querySelectorAll('[data-3d-shape]').forEach((b) => b.addEventListener('click', () => { state.shape = b.getAttribute('data-3d-shape'); prog3d = 0.14; }));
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
