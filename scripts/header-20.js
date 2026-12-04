/* ==========================================================================
   Jenny's 3D Druckparadies — 20 MODERNE HEADER-IDEEN 2026 (LIVE SHOWROOM)
   20 genuinely distinct live architectures rendered BOTH in the fixed top
   WebGL2 stage (← / → zapping) AND in the scrollable comparison gallery.
   ========================================================================== */

(() => {
  'use strict';

  const SCENES = {
    gold:      { img: './assets/liquid-glass-gold-hero.jpg',       label: 'Pearl-Gold' },
    dark:      { img: './assets/making-printer.jpg',               label: 'Dark X2D' },
    couture:   { img: './assets/liquid-glass-magenta-couture.jpg', label: 'Couture' },
    sculpture: { img: './assets/hero-sculpture.jpg',               label: 'Skulptur' }
  };
  const SCENE_ORDER = ['gold', 'dark', 'couture', 'sculpture'];

  const IDEAS = [
    /* 01–05: LIQUID GLASS */
    { id: 1,  cat: 'glass',     catLabel: 'Liquid Glass',       name: 'Optical Liquid Glass',         height: '64 px', feel: 'Apple 2026',      mode: 'sculpture', dist: 2.78, tone: 'light', bg: './assets/liquid-glass-gold-hero.jpg',
      why: 'Klare Kristallglas-Kapsel mit feiner Fresnel-Oberkante & magnetischer Hover-Linse — maximal ruhig, keine schweren Balken.' },
    { id: 2,  cat: 'glass',     catLabel: 'Liquid Glass',       name: 'VisionOS Tri-Island',          height: '56 px', feel: '3 Inseln',        mode: 'sculpture', dist: 2.78, tone: 'light', bg: './assets/liquid-glass-magenta-couture.jpg',
      why: 'Kein durchgehender Balken: Marke, Navigation und Aktionen schweben als 3 separate Glas-Inseln — das Foto atmet dazwischen.' },
    { id: 3,  cat: 'glass',     catLabel: 'Liquid Glass',       name: 'Dynamic Island Morph',         height: '54 px', feel: 'Hover-Dehnung',   mode: 'sculpture', dist: 2.82, tone: 'light', bg: './assets/atelier-showroom.jpg',
      why: 'Tiefschwarze OLED-Insel oben mittig: beim Drüberfahren dehnt sie sich weich aus und blendet Erfurt-Wetter & KW live ein.' },
    { id: 4,  cat: 'glass',     catLabel: 'Liquid Glass',       name: 'Smoked Obsidian Lens',         height: '58 px', feel: 'Rauchglas',       mode: 'sculpture', dist: 2.78, tone: 'dark',  bg: './assets/product-carbon.jpg',
      why: 'Schlankes Anthrazit-Rauchglas mit zarter Champagner-Kante — extrem edel auf dunklen UND hellen Produktbildern.' },
    { id: 5,  cat: 'glass',     catLabel: 'Liquid Glass',       name: 'Frosted Satin Gold 2026',      height: '64 px', feel: 'Seidenglas',      mode: 'sculpture', dist: 2.78, tone: 'light', bg: './assets/liquid-glass-gold-hero.jpg',
      why: 'Die modernisierte Evolution deines Gold-Screenshots: glattes, transluzentes Sand-Gold-Glas ganz ohne alte Nadelstreifen.' },

    /* 06–10: MODERN GOLD & LUXURY */
    { id: 6,  cat: 'gold',      catLabel: 'Gold & Luxus',       name: 'Anodized Champagne Blade',     height: '54 px', feel: 'Titanium Gold',   mode: 'sculpture', dist: 2.86, tone: 'dark',  bg: './assets/atelier-materials.jpg',
      why: 'Nur 54 px flache, eloxierte Champagner-Titan-Klinge (wie iPhone Pro Desert Titanium) mit scharfer Grotesk-Typografie.' },
    { id: 7,  cat: 'gold',      catLabel: 'Gold & Luxus',       name: 'Tourbillon Center Jewel',      height: '56 px', feel: 'Uhrwerk-Mitte',   mode: 'sculpture', dist: 2.66, tone: 'light', bg: './assets/liquid-glass-gold-hero.jpg',
      why: 'Schweizer Luxusuhr-Aura: das runde 3D-Medaillon bricht mittig aus der dünnen Brücke heraus — mit drehendem Skalenring.' },
    { id: 8,  cat: 'gold',      catLabel: 'Gold & Luxus',       name: 'Diagonal Carbon × Gold Cut',   height: '62 px', feel: '24° Schnitt',     mode: 'sculpture', dist: 2.82, tone: 'dark',  bg: './assets/making-printer.jpg',
      why: 'Sportlich-luxuriöser Diagonalschnitt: warmes Champagner-Gold links für die Marke, tiefes Carbon rechts für Shop & Uhr.' },
    { id: 9,  cat: 'gold',      catLabel: 'Gold & Luxus',       name: 'Dual-Tone Brass & Pearl',      height: '62 px', feel: 'Porzellan',       mode: 'sculpture', dist: 2.80, tone: 'light', bg: './assets/atelier-showroom.jpg',
      why: 'Reines Weiß mit hauchzarter Doppel-Goldlinie — Magenta nur als winziger Punkt am Warenkorb. Zeitloser Galerie-Stil.' },
    { id: 10, cat: 'gold',      catLabel: 'Gold & Luxus',       name: 'Signature Gold Minimal',       height: '84 px', feel: '2-Deck Slim',     mode: 'sculpture', dist: 2.84, tone: 'light', bg: './assets/liquid-glass-gold-hero.jpg',
      why: 'Dein Screenshot komplett entschlackt: glatter Satin-Gold-Verlauf, dünne helle 24-px-Mikroleiste (Erfurt · KW · Uhr) & Laserlinie.' },

    /* 11–15: 3D-DRUCK & HARDWARE TECH */
    { id: 11, cat: 'printer',   catLabel: '3D-Druck Tech',      name: 'CoreXY Laser Gantry',          height: '76 px', feel: 'Druckkopf Live',  mode: 'sculpture', dist: 2.84, tone: 'light', bg: './assets/making-cad.jpg',
      why: 'Ein schlanker Bambu-X2D-Druckkopf gleitet oben auf einer Goldstange zu deinem Cursor & zeigt live X in Millimetern.' },
    { id: 12, cat: 'printer',   catLabel: '3D-Druck Tech',      name: 'Filament Palette Bar',         height: '62 px', feel: '5 PBR-Farben',    mode: 'sculpture', dist: 2.80, tone: 'light', bg: './assets/atelier-materials.jpg',
      why: '5 klickbare 3D-Perlen (Gold, Magenta, Pearl, Silver, Carbon) färben die WebGL2-Vase UND den Header-Schimmer sofort um.' },
    { id: 13, cat: 'printer',   catLabel: '3D-Druck Tech',      name: 'Live X2D Chamber Pod',         height: '66 px', feel: 'Voller Drucker',  mode: 'printer',   dist: 3.12, tone: 'dark',  bg: './assets/making-printer.jpg',
      why: 'Breites Carbon-Sichtfenster links mit dem kompletten drehenden Bambu Lab X2D 3D-Drucker + Live-Schicht-Telemetrie.' },
    { id: 14, cat: 'printer',   catLabel: '3D-Druck Tech',      name: 'Layer-Progress Curtain',       height: '58 px', feel: '0→100 % Fill',    mode: 'sculpture', dist: 2.82, tone: 'light', bg: './assets/product-lamp.jpg',
      why: 'Der gesamte Header füllt sich zart von links nach rechts mit Champagner-Seide — synchron zur echten 3D-Druckschicht.' },
    { id: 15, cat: 'printer',   catLabel: '3D-Druck Tech',      name: 'Command Search Bar ⌘K',        height: '64 px', feel: 'Linear / Shop',   mode: 'sculpture', dist: 2.82, tone: 'light', bg: './assets/liquid-glass-magenta-couture.jpg',
      why: 'Zentrale Glas-Suchzeile mit Sofort-Foto-Dropdown („+ Korb“) — die schnellste Shop-Navigation im 2026-Standard.' },

    /* 16–20: EDITORIAL & SPATIAL */
    { id: 16, cat: 'editorial', catLabel: 'Editorial & Spatial',name: 'Zero-Chrome Ghost Overlay',    height: '68 px', feel: 'High-Fashion',    mode: 'sculpture', dist: 2.84, tone: 'dark',  bg: './assets/hero-sculpture.jpg',
      why: 'Kein Kasten, kein Rahmen — nur scharfe Typo & 1-px-Haarlinie direkt auf dem Foto (Dior/Aesop-Look; frostet beim Scrollen).' },
    { id: 17, cat: 'editorial', catLabel: 'Editorial & Spatial',name: 'Swiss 0px Architectural Grid', height: '56 px', feel: 'Bauhaus 0px',     mode: 'sculpture', dist: 2.86, tone: 'light', bg: './assets/print-world-functional.jpg',
      why: 'Millimetergenaues 0-px-Zellenraster über die volle Breite mit hartem Schwarz/Gold-Invert beim Hover — extrem eigenständig.' },
    { id: 18, cat: 'editorial', catLabel: 'Editorial & Spatial',name: 'Asymmetric Editorial Split',   height: '66 px', feel: 'Kursiv-Serif',    mode: 'sculpture', dist: 2.80, tone: 'light', bg: './assets/winter-sculpture-snow.jpg',
      why: 'Großes kursives Magazin-Logo links, gestapeltes 2-Zeilen-Kommandofeld (Erfurt · KW · Uhr + Aktionen) kompakt rechts.' },
    { id: 19, cat: 'editorial', catLabel: 'Editorial & Spatial',name: 'Architectural Bento Dock',     height: '58 px', feel: '5 Kacheln',       mode: 'printer',   dist: 3.18, tone: 'light', bg: './assets/atelier-showroom.jpg',
      why: '5 modulare Kacheln mit 6 px Abstand: 3D-Monitor, Gold-Marke, Navigation, Erfurt/KW-Uhr & Magenta-Warenkorbblock.' },
    { id: 20, cat: 'editorial', catLabel: 'Editorial & Spatial',name: 'Spatial Corners + HUD Pill',   height: '52 px', feel: '80 % Bild frei',  mode: 'sculpture', dist: 2.82, tone: 'dark',  bg: './assets/product-magenta.jpg',
      why: 'Oben nur 2 winzige Ecken-Pills (Logo links, Korb/≡ rechts) — Navigation & Uhr schweben als eigener dunkler HUD-Steg.' }
  ];

  const FILAMENTS = [
    { name: 'Champagne Gold',   short: 'GOLD',    hex: '#edd9a8', rgb: '200, 164, 93' },
    { name: 'Premium Magenta',  short: 'MAGENTA', hex: '#e51d76', rgb: '184, 21, 94' },
    { name: 'Pearl White Silk', short: 'PEARL',   hex: '#f6f3ec', rgb: '186, 174, 150' },
    { name: 'Liquid Silver',    short: 'SILVER',  hex: '#d6e0f2', rgb: '140, 158, 186' },
    { name: 'Carbon PA-CF',     short: 'CARBON',  hex: '#5e6678', rgb: '72, 80, 98' }
  ];

  const PRODUCTS = [
    { id: 'aura-vase',    name: 'Aura Spiral Vase (0,08 mm)',              cat: 'Vasen & Skulpturen', price: 89,  img: './assets/hero-sculpture.jpg' },
    { id: 'adv-kranz',    name: 'Nordic Spiral Adventskranz (4× LED)',     cat: 'Advent & Licht',     price: 69,  img: './assets/advent-wreath.jpg' },
    { id: 'adv-kalender', name: 'Hexa-Pyramide Adventskalender (24 Boxen)',cat: 'Advent · Kalender',  price: 129, img: './assets/advent-calendar.jpg' },
    { id: 'lumiere-duo',  name: 'Lumière Gold Plinth Duo',                 cat: 'Vasen & Skulpturen', price: 139, img: './assets/liquid-glass-gold-hero.jpg' },
    { id: 'couture-trio', name: 'Couture Console Trio',                    cat: 'Kunstobjekte',       price: 219, img: './assets/liquid-glass-magenta-couture.jpg' },
    { id: 'solis-lamp',   name: 'Solis Pleat LED-Tischleuchte',            cat: 'Lichtobjekte',       price: 149, img: './assets/product-lamp.jpg' },
    { id: 'noir-bowl',    name: 'Noir Cellular Bowl (Carbon PA-CF)',       cat: 'Carbon Edition',     price: 119, img: './assets/product-carbon.jpg' },
    { id: 'x2d-info',     name: 'Bambu Lab X2D · 0,08 mm Atelier',         cat: 'Technik',            price: 0,   img: './assets/making-printer.jpg' }
  ];

  const MEGA = {
    shop: {
      eyebrow: 'ONLINE-SHOP · 0,08 MM ATELIER',
      links: [
        ['Alle Bestseller (6)', 'Komplette Studio-Kollektion', 'aura-vase'],
        ['Vasen & Skulpturen', 'ab 89 € · Seidenglatter Spiraldruck', 'lumiere-duo'],
        ['LED-Lichtobjekte', 'Warmes 2700K Lichtspiel', 'solis-lamp'],
        ['Carbon PA-CF Edition', 'Tiefmatt & hitzebeständig', 'noir-bowl']
      ],
      photos: [
        { img: './assets/liquid-glass-gold-hero.jpg', tag: 'BESTSELLER', title: 'Lumière Gold Plinth Duo', price: '139 €', id: 'lumiere-duo' },
        { img: './assets/product-carbon.jpg', tag: 'CARBON PA-CF', title: 'Noir Cellular Bowl', price: '119 €', id: 'noir-bowl' }
      ]
    },
    advent: {
      eyebrow: 'ADVENT & 3D-WELT · 100 % MARKENFREI',
      links: [
        ['Nordic Adventskranz', '4-fach warmweiße LED · 69 €', 'adv-kranz'],
        ['24er Hexa-Kalender', 'Nachfüllbare 3D-Boxen · 129 €', 'adv-kalender'],
        ['Bambu Lab X2D Atelier', 'Dual-Nozzle · 0,08 mm Handfinish', 'x2d-info']
      ],
      photos: [
        { img: './assets/advent-wreath.jpg', tag: 'ADVENT 2026', title: 'Nordic Spiral Adventskranz', price: '69 €', id: 'adv-kranz' },
        { img: './assets/advent-calendar.jpg', tag: '24 BOXEN', title: 'Hexa-Pyramide Kalender', price: '129 €', id: 'adv-kalender' }
      ]
    },
    custom: {
      eyebrow: 'WUNSCHMASS & GRATIS-GRAVUR',
      links: [
        ['Individuelle Maße', 'Wunschhöhe & 5 Atelier-Farben', 'aura-vase'],
        ['Gratis-Bodengravur', 'Persönliches Monogramm auf jedem Unikat', 'couture-trio'],
        ['STL-Check & Auftragsdruck', '100 % markenrechtssicher geprüft', 'x2d-info']
      ],
      photos: [
        { img: './assets/making-printer.jpg', tag: 'BAMBU X2D', title: '0,08 mm Präzision', price: 'Atelier', id: 'x2d-info' },
        { img: './assets/advent-stars-table.jpg', tag: 'GRAVUR', title: 'Kristall-Sternen-Set', price: 'ab 34 €', id: 'adv-kranz' }
      ]
    }
  };

  const IC = {
    search: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m19.5 19.5-3.6-3.6"/></svg>',
    bag: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="7.5" width="15" height="12.5" rx="2.5"/><path d="M8.5 7.5V6a3.5 3.5 0 0 1 7 0v1.5"/></svg>',
    menu: '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8h15M4.5 12h15M4.5 16h15"/></svg>',
    chev: '<svg class="hi hi-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    weather: '<svg class="h-weather" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="9" r="3.9" fill="#eab308"/><path d="M7.5 14.8h6.2a2.5 2.5 0 0 0 .3-5 3.4 3.4 0 0 0-6.5.8 2.1 2.1 0 0 0 0 4.2Z" fill="#f5f7fb" stroke="rgba(100,90,70,0.3)" stroke-width="0.6"/></svg>',
    orbit: '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="25.5" fill="none" stroke="rgba(141,107,40,0.32)" stroke-width="1" stroke-dasharray="1.6 3.2"/><path d="M28 4A24 24 0 1 1 8.8 42.4" fill="none" stroke="#c81566" stroke-width="1.8" stroke-linecap="round"/><circle cx="8.8" cy="42.4" r="2.7" fill="#c81566"/></svg>',
    dial: '<svg class="v07-dial" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="41" fill="none" stroke="rgba(141,107,40,0.46)" stroke-width="1.2" stroke-dasharray="1.5 5"/><path d="M44 3A41 41 0 0 1 82 28" fill="none" stroke="#c81566" stroke-width="2" stroke-linecap="round"/><circle cx="82" cy="28" r="2.8" fill="#c81566"/></svg>'
  };

  const state = {
    active: 1,
    scene: 'gold',
    galCat: 'all',
    galTone: 'auto',
    filIdx: 2,
    shape: 'vase',
    weather: '5°C Erfurt',
    starred: new Set(),
    cart: [{ id: 'aura-vase', qty: 1 }]
  };

  let headerGL = null;
  let sheetGL = null;
  const gantry = { x: 420, target: 420, hover: false, phase: 0 };

  const mountEl = document.getElementById('h20-mount');
  const spatialHudEl = document.getElementById('h20-spatial-hud');
  const cardsEl = document.getElementById('h20-cards');
  const toastEl = document.getElementById('h20-toast');
  let toastTimer = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 1900);
  }

  function getISOWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  function initWeather() {
    if (window.location.protocol !== 'https:' || typeof fetch !== 'function') return;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=50.9848&longitude=11.0299&current=temperature_2m&timezone=Europe%2FBerlin', {
      signal: ctrl ? ctrl.signal : undefined
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (t) clearTimeout(t);
        const temp = d && d.current && typeof d.current.temperature_2m === 'number' ? Math.round(d.current.temperature_2m) : null;
        if (temp !== null) {
          state.weather = `${temp}°C Erfurt`;
          document.querySelectorAll('[data-weather-live]').forEach((el) => { el.textContent = state.weather; });
        }
      })
      .catch(() => { if (t) clearTimeout(t); });
  }

  function cartCount() { return state.cart.reduce((a, b) => a + b.qty, 0); }
  function cartSum() {
    return state.cart.reduce((sum, e) => {
      const p = PRODUCTS.find((x) => x.id === e.id);
      return sum + (p ? p.price * e.qty : 0);
    }, 0);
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
    const cnt = cartCount();
    const sum = cartSum();
    const remain = Math.max(0, 120 - sum);
    const pct = Math.min(100, Math.round((sum / 120) * 100));
    document.querySelectorAll('[data-c-cnt]').forEach((el) => { el.textContent = String(cnt); });
    document.querySelectorAll('[data-c-pad]').forEach((el) => { el.textContent = String(cnt).padStart(2, '0'); });
    const st = document.getElementById('h20-ship-txt');
    const sb = document.getElementById('h20-ship-bar');
    const tot = document.getElementById('h20-cart-tot');
    if (st) st.textContent = remain === 0 ? 'Gratis-Versand erreicht!' : `Noch ${remain} € bis Gratis-Versand (ab 120 €)`;
    if (sb) sb.style.width = `${pct}%`;
    if (tot) tot.textContent = `${sum},00 €`;

    const list = document.getElementById('h20-cart-list');
    if (list) {
      list.innerHTML = state.cart.length ? state.cart.map((e) => {
        const p = PRODUCTS.find((x) => x.id === e.id);
        return `
          <div style="display:flex;align-items:center;gap:0.65rem;padding:0.5rem;border-radius:13px;background:var(--pearl);border:1px solid var(--line);">
            <img src="${p.img}" alt="${p.name}" style="width:44px;height:44px;border-radius:9px;object-fit:cover;flex-shrink:0;" />
            <div style="flex:1;min-width:0;">
              <strong style="display:block;font-size:0.79rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</strong>
              <span style="font-family:var(--f-mono);font-size:0.72rem;color:var(--gold-lo);">${p.price},00 €</span>
            </div>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              <button type="button" class="h20-x" style="width:26px;height:26px;" data-dec="${p.id}">−</button>
              <span style="font-family:var(--f-mono);font-size:0.76rem;min-width:16px;text-align:center;">${e.qty}</span>
              <button type="button" class="h20-x" style="width:26px;height:26px;" data-inc="${p.id}">+</button>
            </div>
          </div>`;
      }).join('') : `<p class="h20-muted">Noch leer — füge über die Suche oder das Menü ein Objekt hinzu.</p>`;
      list.querySelectorAll('[data-inc]').forEach((b) => b.addEventListener('click', () => { const x = state.cart.find((c) => c.id === b.getAttribute('data-inc')); if (x) x.qty++; syncCart(); }));
      list.querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => {
        const i = state.cart.findIndex((c) => c.id === b.getAttribute('data-dec'));
        if (i >= 0) { state.cart[i].qty--; if (state.cart[i].qty <= 0) state.cart.splice(i, 1); }
        syncCart();
      }));
    }
  }

  /* Renders either live WebGL2 <canvas> (pinned top) or crisp studio preview photo (gallery) */
  function jewelSlot(live, { cls = '', mode = 'sculpture' } = {}) {
    const inner = live
      ? `<canvas id="h20-gl-canvas"></canvas>`
      : `<img src="${mode === 'printer' ? './assets/making-printer.jpg' : './assets/hero-sculpture.jpg'}" alt="3D Vorschau" loading="lazy" />`;
    return `<button type="button" class="hx-jewel ${cls}" data-open-3d title="360° Bambu Lab X2D Live öffnen" aria-label="360° 3D-Drucker öffnen">${inner}</button>`;
  }

  function navHTML({ dark = false, compact = false } = {}) {
    const lensCls = dark ? 'hx-lens hx-lens--dark' : 'hx-lens';
    return `
      <nav class="hx-nav hx-desk" data-spring-nav aria-label="Navigation">
        <span class="${lensCls}" aria-hidden="true"></span>
        <button type="button" class="hx-a" data-mega="shop">Shop${compact ? '' : ' ' + IC.chev}</button>
        <button type="button" class="hx-a" data-mega="advent">Advent</button>
        <a href="./3d-designer.html" class="hx-a">3D-Designer</a>
        ${compact ? '' : `<button type="button" class="hx-a" data-mega="custom">Wunschmaß</button>`}
      </nav>`;
  }

  function orbsHTML() {
    const cur = FILAMENTS[state.filIdx] || FILAMENTS[2];
    return `
      <div class="h20-orbs hx-desk" title="PBR Filament live umschalten">
        ${FILAMENTS.map((f, i) => `<button type="button" class="h20-orb ${i === state.filIdx ? 'is-active' : ''}" data-pick-fil="${i}" style="--c:${f.hex};" title="${f.name}" aria-label="${f.name}"></button>`).join('')}
        <span class="v12-lbl" data-fil-lbl>${cur.short}</span>
      </div>`;
  }

  function spatialHudHTML() {
    return `
      <div class="v20-hud-pill">
        <button type="button" class="hx-a" data-mega="shop">Shop</button>
        <button type="button" class="hx-a" data-mega="advent">Advent</button>
        <a href="./3d-designer.html" class="hx-a" style="color:var(--gold-hi);">3D-Designer</a>
        <button type="button" class="hx-a hx-sm-hide" data-mega="custom">Wunschmaß</button>
        <span class="hx-desk" style="width:1px;height:18px;background:rgba(255,255,255,0.18);"></span>
        <span class="hx-meta-mono hx-desk" style="padding:0 8px 0 4px;">
          <span data-weather-live>${state.weather}</span>
          <span>·</span>
          <span data-kw-live>KW --</span>
          <span class="hx-clock-m--hi" data-time-live>--:--:--</span>
        </span>
      </div>`;
  }

  /* ========================================================================
     ALL 20 RADICALLY MODERN 2026 HEADER TEMPLATES
     ======================================================================== */
  function buildHeader(id, live = false) {
    const c = cartCount();
    const cPad = String(c).padStart(2, '0');
    const anim = live ? 'h20-anim' : '';
    const liveAttr = live ? 'data-live-prog' : '';

    switch (id) {
      /* 01 · Optical Liquid Glass */
      case 1:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v01-bar" data-sheen>
              <div class="hx-grp">
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif">Jenny’s</strong><span class="hx-sub">ATELIER · 0,08 MM</span></a>
              </div>
              ${navHTML()}
              <div class="hx-grp-sm">
                <button type="button" class="hx-ico hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 02 · VisionOS Tri-Island */
      case 2:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v02-row">
              <div class="v02-isl v02-isl--brand" data-sheen>
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.48rem;">Jenny’s</strong><span class="hx-sub">0,08 MM</span></a>
              </div>
              <div class="v02-isl v02-isl--nav hx-desk" data-sheen>
                ${navHTML()}
              </div>
              <div class="v02-isl v02-isl--act" data-sheen>
                <button type="button" class="hx-ico hx-ico--ghost hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span data-c-cnt>${c}</span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 03 · Dynamic Island Morph */
      case 3:
        return `
          <div class="hx-wrap v03-center ${anim}">
            <div class="v03-island">
              <div class="v03-ring">
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="19" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>
                  <circle cx="22" cy="22" r="19" fill="none" stroke="#df1b73" stroke-width="2" stroke-linecap="round" stroke-dasharray="119.4" stroke-dashoffset="38" ${live ? 'id="v03-ring-c"' : ''}/>
                </svg>
                ${jewelSlot(live, { cls: 'hx-jewel--sm' })}
              </div>
              <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.42rem;color:#fff;">Jenny’s</strong><span class="hx-sub" style="color:var(--gold-hi);">3D STUDIO</span></a>
              <div class="v03-expand hx-desk">
                <button type="button" class="hx-a" data-mega="shop">Shop</button>
                <button type="button" class="hx-a" data-mega="advent">Advent</button>
                <a href="./3d-designer.html" class="hx-a" style="color:var(--gold-hi);">Designer</a>
                <span class="v03-extra"><span data-weather-live>${state.weather}</span> · <span data-kw-live>KW --</span> · <span data-time-live>--:--:--</span></span>
              </div>
              <div class="hx-grp-sm">
                <button type="button" class="hx-cart" style="height:34px;padding:0 0.85rem;" data-open-cart aria-label="Warenkorb">${IC.bag}<span data-c-cnt>${c}</span></button>
                <button type="button" class="hx-ico hx-ico--dark" style="width:34px;height:34px;" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 04 · Smoked Obsidian Lens */
      case 4:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v04-bar" data-sheen>
              <div class="hx-grp">
                ${jewelSlot(live, { cls: 'hx-jewel--sm' })}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.52rem;">Jenny’s</strong><span class="hx-sub" style="color:var(--gold-hi);">OBSIDIAN · 0,08 MM</span></a>
              </div>
              ${navHTML({ dark: true })}
              <div class="hx-grp-sm">
                <span class="hx-meta-mono hx-desk" style="margin-right:6px;"><span data-weather-live>${state.weather}</span> · <span data-kw-live>KW --</span></span>
                <button type="button" class="hx-ico hx-ico--dark hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--dark" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 05 · Frosted Satin Gold 2026 (no pinstripes!) */
      case 5:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v05-bar" data-sheen>
              <div class="hx-grp">
                <div class="hx-orbit">${IC.orbit}${jewelSlot(live)}</div>
                <a href="#top" class="hx-brand"><strong class="hx-serif">Jenny’s</strong><span class="hx-sub">SATIN GOLD · 0,08 MM</span></a>
              </div>
              <div class="hx-meta-mono hx-desk">
                ${IC.weather}<span data-weather-live>${state.weather}</span>
                <span>·</span><span class="hx-kw" data-kw-live>KW --</span>
                <span>·</span><span data-date-live>Fr, 04.12.</span>
                <span class="hx-clock-m" data-time-live>--:--:--</span>
              </div>
              <div class="hx-grp-sm">
                <button type="button" class="hx-ico hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <span class="v05-sep hx-sm-hide"></span>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 06 · Anodized Champagne Blade (54px Desert Titanium) */
      case 6:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v06-bar" data-sheen>
              <div class="hx-grp">
                ${jewelSlot(live, { cls: 'hx-jewel--sm hx-jewel--sq' })}
                <a href="#top" class="hx-brand"><strong class="hx-grotesk">JENNY’S 3D</strong><span class="hx-sub">TITANIUM GOLD · ERFURT</span></a>
              </div>
              ${navHTML({ compact: true })}
              <div class="hx-grp-sm">
                <button type="button" class="hx-ico hx-ico--ghost hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="hx-cart hx-cart--carbon" style="height:34px;" data-open-cart aria-label="Warenkorb"><span>Korb (<span data-c-cnt>${c}</span>)</span></button>
                <button type="button" class="hx-ico hx-ico--ghost" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 07 · Tourbillon Center Jewel */
      case 7:
        return `
          <div class="hx-wrap ${anim}" style="${live ? 'margin-top:20px;' : ''}">
            <div class="v07-bar" data-sheen>
              <div class="hx-grp" style="justify-content:flex-start;">
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.54rem;">Jenny’s</strong><span class="hx-sub">0,08 MM ATELIER</span></a>
                ${navHTML({ compact: true })}
              </div>
              <div class="v07-medallion">
                ${IC.dial}
                ${jewelSlot(live, { cls: 'hx-jewel--lg' })}
              </div>
              <div class="hx-grp-sm" style="justify-content:flex-end;">
                <span class="hx-meta-mono hx-desk" style="margin-right:6px;"><span data-kw-live>KW --</span> · <span class="hx-clock-m" data-time-live>--:--:--</span></span>
                <button type="button" class="hx-ico hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span><span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 08 · Diagonal Carbon × Gold Cut */
      case 8:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v08-bar">
              <div class="v08-left">
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.58rem;">Jenny’s</strong><span class="hx-sub">GOLD × CARBON</span></a>
              </div>
              <div class="v08-right">
                ${navHTML({ dark: true })}
                <div class="hx-grp-sm" style="margin-left:auto;">
                  <span class="hx-meta-mono hx-desk" style="color:var(--gold-hi);margin-right:6px;"><span data-weather-live>${state.weather}</span> · <span data-time-live>--:--:--</span></span>
                  <button type="button" class="hx-ico hx-ico--dark hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                  <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                  <button type="button" class="hx-ico hx-ico--dark" data-open-menu aria-label="Menü">${IC.menu}</button>
                </div>
              </div>
            </div>
          </div>`;

      /* 09 · Dual-Tone Brass & Pearl */
      case 9:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v09-bar" data-sheen>
              <div class="hx-grp">
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif">Jenny’s</strong><span class="hx-sub" style="color:var(--gold-lo);opacity:1;">PEARL &amp; BRASS</span></a>
              </div>
              ${navHTML()}
              <div class="hx-grp-sm">
                <button type="button" class="hx-ico hx-ico--ghost hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="v09-dot-cart" data-open-cart aria-label="Warenkorb"><span class="hx-mag-dot"></span><span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--ghost" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 10 · Signature Gold Minimal (modernized screenshot without clutter) */
      case 10:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v10-shell" data-sheen>
              <div class="v10-top">
                <div class="hx-grp">
                  <div class="hx-orbit">${IC.orbit}${jewelSlot(live)}</div>
                  <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.72rem;">Jenny’s</strong><span class="hx-sub">GOLD ATELIER · 0,08 MM</span></a>
                </div>
                ${navHTML({ compact: true })}
                <div class="hx-grp-sm">
                  <button type="button" class="hx-ico hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                  <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                  <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
                </div>
              </div>
              <div class="v10-sub">
                <span class="hx-grp-sm">${IC.weather}<strong data-weather-live>${state.weather}</strong><span>·</span><span data-kw-live>KW --</span></span>
                <span class="hx-grp-sm"><span data-date-live>Fr, 04.12.</span><span class="hx-clock-m" data-time-live>--:--:--</span></span>
                <div class="v10-laser" ${liveAttr}></div>
              </div>
            </div>
          </div>`;

      /* 11 · CoreXY Laser Gantry */
      case 11:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v11-shell" ${live ? 'id="v11-shell"' : ''}>
              <div class="v11-rail" ${live ? 'id="v11-rail"' : ''} aria-hidden="true">
                <div class="v11-rod"></div>
                <div class="v11-trail" ${live ? 'id="v11-trail"' : ''}></div>
                <div class="v11-head" ${live ? 'id="v11-head"' : ''}></div>
                <span class="v11-x hx-sm-hide" ${live ? 'id="v11-x"' : ''}>X 124.0 MM · COREXY</span>
              </div>
              <div class="v11-row">
                <div class="hx-grp">
                  ${jewelSlot(live, { cls: 'hx-jewel--sm' })}
                  <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.52rem;">Jenny’s</strong><span class="hx-sub">COREXY STUDIO</span></a>
                </div>
                ${navHTML()}
                <div class="hx-grp-sm">
                  <button type="button" class="hx-ico hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                  <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                  <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
                </div>
              </div>
            </div>
          </div>`;

      /* 12 · Filament Palette Bar */
      case 12:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v12-bar" data-sheen>
              <div class="hx-grp">
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.56rem;">Jenny’s</strong><span class="hx-sub">5 ATELIER-FARBEN</span></a>
              </div>
              ${orbsHTML()}
              <div class="hx-grp-sm">
                <button type="button" class="hx-ico hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 13 · Live X2D Chamber Pod */
      case 13:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v13-bar" data-sheen>
              <div class="hx-grp">
                ${jewelSlot(live, { cls: 'hx-jewel--pod', mode: 'printer' })}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.5rem;">Jenny’s</strong><span class="hx-sub" style="color:var(--gold-hi);">BAMBU LAB X2D</span></a>
              </div>
              <span class="v13-stat hx-desk"><span class="h20-live-dot"></span><span data-layer-live>L068/120 · 220 °C · 0,08 MM</span></span>
              ${navHTML({ dark: true, compact: true })}
              <div class="hx-grp-sm">
                <button type="button" class="hx-cart hx-cart--gold" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--dark" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 14 · Layer-Progress Curtain */
      case 14:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v14-bar">
              <div class="v14-fill" ${liveAttr}></div>
              <div class="hx-grp">
                ${jewelSlot(live, { cls: 'hx-jewel--sm' })}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.54rem;">Jenny’s</strong><span class="hx-sub">LIVE-SCHICHTDRUCK</span></a>
              </div>
              ${navHTML()}
              <div class="hx-grp-sm">
                <span class="v14-pct hx-desk" data-pct-live>68 %</span>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 15 · Command Search Bar ⌘K */
      case 15:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v15-bar">
              <div class="hx-grp">
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.54rem;">Jenny’s</strong><span class="hx-sub">3D SHOP</span></a>
              </div>
              <div class="v15-cmd hx-desk">
                <span class="v15-cmd-ico">${IC.search}</span>
                <input type="search" ${live ? 'data-inline-sr' : 'data-open-spot readonly'} placeholder="Vase, Advent, Carbon oder X2D suchen…" aria-label="Produkte suchen" />
                <span class="v15-cmd-kbd">⌘K</span>
              </div>
              <div class="hx-grp-sm">
                <a href="./3d-designer.html" class="hx-a hx-desk" style="background:var(--pearl);">3D-Designer</a>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 16 · Zero-Chrome Ghost Overlay */
      case 16:
        return `
          <div class="hx-flush ${anim}">
            <div class="v16-bar">
              <div class="hx-grp">
                ${jewelSlot(live, { cls: 'hx-jewel--sm' })}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.85rem;letter-spacing:0.04em;">JENNY’S</strong></a>
              </div>
              <nav class="hx-grp hx-desk" style="gap:28px;" aria-label="Navigation">
                <button type="button" class="v16-link" data-mega="shop">Kollektion</button>
                <button type="button" class="v16-link" data-mega="advent">Advent</button>
                <a href="./3d-designer.html" class="v16-link">Atelier CAD</a>
                <button type="button" class="v16-link" data-mega="custom">Wunschmaß</button>
              </nav>
              <div class="hx-grp" style="gap:16px;">
                <button type="button" class="v16-link hx-sm-hide" data-open-spot>Suche</button>
                <button type="button" class="v16-link" data-open-cart>Korb (<span data-c-cnt>${c}</span>)</button>
                <button type="button" class="hx-ico hx-ico--ghost" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 17 · Swiss 0px Architectural Grid */
      case 17:
        return `
          <div class="hx-flush ${anim}">
            <div class="v17-grid">
              <div class="v17-cell v17-cell--static" style="padding:0 12px;">${jewelSlot(live, { cls: 'hx-jewel--sm hx-jewel--sq' })}</div>
              <a href="#top" class="v17-cell v17-cell--brand">JENNY’S</a>
              <div class="v17-cell v17-cell--grow hx-desk">
                <button type="button" class="v17-cell" data-mega="shop">Shop</button>
                <button type="button" class="v17-cell" data-mega="advent">Advent</button>
                <a href="./3d-designer.html" class="v17-cell">3D-Designer</a>
                <button type="button" class="v17-cell" data-mega="custom">Gravur</button>
              </div>
              <div class="v17-cell v17-cell--static hx-desk" style="margin-left:auto;">
                <span data-weather-live>${state.weather}</span><span>/</span><span data-kw-live>KW --</span>
              </div>
              <button type="button" class="v17-cell hx-sm-hide" data-open-spot style="margin-left:auto;" aria-label="Suche">${IC.search}</button>
              <button type="button" class="v17-cell v17-cell--cart" data-open-cart>KORB <span data-c-pad>${cPad}</span></button>
              <button type="button" class="v17-cell" data-open-menu aria-label="Menü">${IC.menu}</button>
            </div>
          </div>`;

      /* 18 · Asymmetric Editorial Split */
      case 18:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v18-row" data-sheen>
              <div class="hx-grp">
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif-it">Jenny’s</strong><span class="hx-sub">0,08 MM · ERFURT · MARKENFREI</span></a>
              </div>
              <div class="v18-stack">
                <div class="v18-top-micro hx-desk">
                  <span data-weather-live>${state.weather}</span>
                  <span>·</span><span data-kw-live>KW --</span>
                  <span>·</span><span data-date-live>Fr, 04.12.</span>
                  <span class="hx-clock-m" data-time-live>--:--:--</span>
                </div>
                <div class="hx-grp-sm">
                  <button type="button" class="hx-a hx-desk" style="height:30px;padding:0 0.6rem;" data-mega="shop">Shop</button>
                  <a href="./3d-designer.html" class="hx-a hx-desk" style="height:30px;padding:0 0.6rem;">3D-Designer</a>
                  <button type="button" class="hx-ico hx-sm-hide" style="width:32px;height:32px;" data-open-spot aria-label="Suche">${IC.search}</button>
                  <button type="button" class="hx-cart" style="height:32px;padding:0 0.9rem;font-size:0.74rem;" data-open-cart>Korb · <span data-c-cnt>${c}</span></button>
                  <button type="button" class="hx-ico hx-ico--solid" style="width:32px;height:32px;" data-open-menu aria-label="Menü">${IC.menu}</button>
                </div>
              </div>
            </div>
          </div>`;

      /* 19 · Architectural Bento Dock (5 tiles) */
      case 19:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v19-grid">
              <div class="v19-tile v19-tile--dark">${jewelSlot(live, { cls: 'hx-jewel--sq', mode: 'printer' })}</div>
              <a href="#top" class="v19-tile v19-tile--gold" style="text-decoration:none;">
                <span class="hx-brand"><strong class="hx-serif" style="font-size:1.45rem;">Jenny’s</strong><span class="hx-sub">0,08 MM</span></span>
              </a>
              <div class="v19-tile v19-hide-md" style="justify-content:space-between;">
                ${navHTML()}
                <button type="button" class="hx-ico hx-ico--ghost" data-open-spot aria-label="Suche">${IC.search}</button>
              </div>
              <div class="v19-tile v19-hide-md">
                <span class="hx-meta-mono">${IC.weather}<span data-weather-live>${state.weather}</span> · <span data-kw-live>KW --</span> · <span class="hx-clock-m" data-time-live>--:--:--</span></span>
              </div>
              <div class="hx-grp-sm">
                <button type="button" class="v19-tile v19-tile--cart" style="height:100%;" data-open-cart>${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="v19-tile" style="height:100%;width:52px;padding:0;cursor:pointer;" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>`;

      /* 20 · Spatial Corners + Floating Bottom Pill */
      case 20:
      default:
        return `
          <div class="hx-wrap ${anim}">
            <div class="v20-top">
              <div class="v20-corner">
                ${jewelSlot(live)}
                <a href="#top" class="hx-brand"><strong class="hx-serif" style="font-size:1.42rem;">Jenny’s</strong><span class="hx-sub">0,08 MM</span></a>
              </div>
              <div class="v20-corner v20-corner--r">
                <button type="button" class="hx-ico hx-ico--ghost hx-sm-hide" data-open-spot aria-label="Suche">${IC.search}</button>
                <button type="button" class="hx-cart" data-open-cart aria-label="Warenkorb">${IC.bag}<span>Korb · <span data-c-cnt>${c}</span></span></button>
                <button type="button" class="hx-ico hx-ico--solid" data-open-menu aria-label="Menü">${IC.menu}</button>
              </div>
            </div>
          </div>
          ${live ? '' : `<div style="display:flex;justify-content:center;">${spatialHudHTML()}</div>`}`;
    }
  }

  /* Wire pointer sheen, spring lens & interactive actions inside a container */
  function wireInteractive(root) {
    root.querySelectorAll('[data-sheen]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
        el.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
      }, { passive: true });
    });
    root.querySelectorAll('[data-spring-nav]').forEach((nav) => {
      const lens = nav.querySelector('.hx-lens');
      if (!lens) return;
      nav.querySelectorAll('.hx-a').forEach((item) => {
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
    root.querySelectorAll('[data-mega]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); openMega(b.getAttribute('data-mega')); }));
    root.querySelectorAll('[data-open-spot]').forEach((b) => b.addEventListener('click', openSpot));
    root.querySelectorAll('[data-open-3d]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggle3DSheet(); }));
    root.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openDrawer('h20-drw-cart')));
    root.querySelectorAll('[data-open-menu]').forEach((b) => b.addEventListener('click', () => openDrawer('h20-drw-menu')));
    root.querySelectorAll('[data-pick-fil]').forEach((b) => b.addEventListener('click', () => setFilament(Number(b.getAttribute('data-pick-fil')))));
    root.querySelectorAll('[data-inline-sr]').forEach((inp) => {
      inp.addEventListener('focus', () => openInlineSearch(inp.value));
      inp.addEventListener('input', () => openInlineSearch(inp.value));
    });
  }

  function mountLiveGL(meta) {
    if (headerGL) {
      headerGL.destroy();
      headerGL = null;
    }
    const c = document.getElementById('h20-gl-canvas');
    if (c && window.J3DHeaderPrinter) {
      headerGL = new window.J3DHeaderPrinter.WebGLPrinter3D(c, {
        interactive: false,
        viewMode: meta.mode,
        dist: meta.dist,
        yaw: meta.mode === 'printer' ? -0.46 : -0.32,
        pitch: meta.mode === 'printer' ? 0.24 : 0.28
      });
      headerGL.filIdx = state.filIdx;
      headerGL.shape = state.shape;
      headerGL.progress = 0.66;
    }
  }

  function activateIdea(id, { updateHash = true, quiet = false } = {}) {
    const clean = ((id - 1 + IDEAS.length) % IDEAS.length) + 1;
    state.active = clean;
    const meta = IDEAS[clean - 1];
    const num = String(clean).padStart(2, '0');
    document.body.setAttribute('data-active', String(clean));
    closeSheets();

    mountEl.innerHTML = buildHeader(clean, true);
    wireInteractive(mountEl);

    if (clean === 20) {
      spatialHudEl.innerHTML = spatialHudHTML();
      spatialHudEl.setAttribute('aria-hidden', 'false');
      wireInteractive(spatialHudEl);
    } else {
      spatialHudEl.innerHTML = '';
      spatialHudEl.setAttribute('aria-hidden', 'true');
    }

    if (clean === 11) {
      const sh = document.getElementById('v11-shell');
      const rail = document.getElementById('v11-rail');
      if (sh && rail) {
        sh.addEventListener('pointermove', (e) => {
          const rr = rail.getBoundingClientRect();
          gantry.hover = true;
          gantry.target = Math.max(24, Math.min(rr.width - 140, e.clientX - rr.left));
        }, { passive: true });
        sh.addEventListener('pointerleave', () => { gantry.hover = false; });
      }
    }

    mountLiveGL(meta);

    /* Update Hero & Dock metadata */
    document.getElementById('h20-hero-num').textContent = `IDEE ${num} / 20`;
    document.getElementById('h20-hero-cat').textContent = `${meta.catLabel.toUpperCase()} · ${meta.feel.toUpperCase()}`;
    document.getElementById('h20-hero-name').textContent = meta.name;
    document.getElementById('h20-meta-h').textContent = meta.height;
    document.getElementById('h20-meta-3d').textContent = meta.mode === 'printer' ? 'Bambu X2D 3D' : 'WebGL2 Vase';
    document.getElementById('h20-meta-feel').textContent = meta.feel;
    document.getElementById('h20-meta-why').textContent = meta.why;

    document.getElementById('h20-dk-num').textContent = `${num} / 20`;
    document.getElementById('h20-dk-name').textContent = meta.name;
    document.getElementById('h20-dk-sub').textContent = `${meta.catLabel} · PFEILTASTEN ← →`;

    updateStarUI();
    updateClock();
    cardsEl.querySelectorAll('.h20-card').forEach((card) => {
      card.classList.toggle('is-live', Number(card.getAttribute('data-idea-id')) === clean);
    });

    if (updateHash) {
      const nh = `#i=${num}`;
      if (window.location.hash !== nh) {
        try { window.history.replaceState(null, '', nh); } catch (_) { window.location.hash = nh; }
      }
    }
    if (!quiet) toast(`${num} · ${meta.name}`);
  }

  function renderGallery() {
    const list = IDEAS.filter((it) => {
      if (state.galCat === 'favs') return state.starred.has(it.id);
      if (state.galCat !== 'all') return it.cat === state.galCat;
      return true;
    });

    cardsEl.innerHTML = list.length ? list.map((it) => {
      const num = String(it.id).padStart(2, '0');
      const tone = state.galTone === 'auto' ? it.tone : state.galTone;
      const isStar = state.starred.has(it.id);
      const isLive = it.id === state.active;
      const stageExtra = it.id === 20 ? 'h20-card-stage--tall' : (it.id === 16 || it.id === 17 ? 'h20-card-stage--flush' : '');
      return `
        <article class="h20-card ${isLive ? 'is-live' : ''}" data-idea-id="${it.id}">
          <div class="h20-card-bar">
            <div class="h20-card-id">
              <span class="h20-num-tag">${num}</span>
              <div>
                <h3 class="h20-card-title">${it.name}</h3>
                <span class="h20-card-cat">${it.catLabel} · ${it.height} · ${it.feel}</span>
              </div>
            </div>
            <div class="h20-card-acts">
              <button type="button" class="h20-cbtn h20-cbtn--star ${isStar ? 'is-on' : ''}" data-star-id="${it.id}">${isStar ? '★ Gemerkt' : '☆ Passt!'}</button>
              <button type="button" class="h20-cbtn h20-cbtn--try" data-try-id="${it.id}">${isLive ? 'Aktiv oben ✓' : 'Live oben testen ↑'}</button>
            </div>
          </div>
          <div class="h20-card-stage ${stageExtra}" data-tone="${tone}" style="background-image:url('${it.bg}');">
            ${buildHeader(it.id, false)}
          </div>
          <div class="h20-card-desc">
            <span><strong>Warum modern:</strong> ${it.why}</span>
            <span style="font-family:var(--f-mono);font-size:0.65rem;opacity:0.65;">${it.mode === 'printer' ? '3D: Voller Bambu X2D' : '3D: WebGL2 Skulptur'}</span>
          </div>
        </article>`;
    }).join('') : `<div style="padding:3rem 1rem;text-align:center;color:var(--ink-3);">Noch keine Favoriten markiert — klicke bei deinen Lieblings-Headern auf <strong>☆ Passt!</strong>.</div>`;

    wireInteractive(cardsEl);
    cardsEl.querySelectorAll('[data-try-id]').forEach((b) => b.addEventListener('click', () => {
      const id = Number(b.getAttribute('data-try-id'));
      activateIdea(id);
      renderGallery();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    cardsEl.querySelectorAll('[data-star-id]').forEach((b) => b.addEventListener('click', () => {
      toggleStar(Number(b.getAttribute('data-star-id')));
    }));
    updateClock();
  }

  function updateStarUI() {
    const cnt = state.starred.size;
    document.getElementById('h20-fav-cnt').textContent = String(cnt);
    document.getElementById('h20-star-cnt').textContent = String(cnt);
    const btn = document.getElementById('h20-star-btn');
    const on = state.starred.has(state.active);
    btn.classList.toggle('is-starred', on);
    btn.textContent = on ? '★ Gemerkt!' : '☆ Passt!';
  }

  function toggleStar(id) {
    const meta = IDEAS[id - 1];
    const num = String(id).padStart(2, '0');
    if (state.starred.has(id)) {
      state.starred.delete(id);
      toast(`Entfernt: ${num} ${meta.name}`);
    } else {
      state.starred.add(id);
      toast(`★ Gemerkt: ${num} ${meta.name}`);
    }
    updateStarUI();
    renderGallery();
  }

  function setScene(key) {
    if (!SCENES[key]) return;
    state.scene = key;
    document.body.setAttribute('data-scene', key);
    document.documentElement.setAttribute('data-scene', key);
    document.getElementById('h20-scene-img').src = SCENES[key].img;
    document.querySelectorAll('[data-scene-pick]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-scene-pick') === key));
    toast(`Szene: ${SCENES[key].label}`);
  }

  function setFilament(idx) {
    state.filIdx = idx;
    const f = FILAMENTS[idx] || FILAMENTS[2];
    document.documentElement.style.setProperty('--dyn-accent', f.hex);
    document.documentElement.style.setProperty('--dyn-rgb', f.rgb);
    if (headerGL) headerGL.filIdx = idx;
    if (sheetGL) sheetGL.filIdx = idx;
    document.querySelectorAll('[data-pick-fil]').forEach((b) => b.classList.toggle('is-active', Number(b.getAttribute('data-pick-fil')) === idx));
    document.querySelectorAll('[data-fil-lbl]').forEach((el) => { el.textContent = f.short; });
    toast(`Filament: ${f.name}`);
  }

  /* Sheets, Spotlight & Drawers */
  const megaEl = document.getElementById('h20-mega');
  const sheet3D = document.getElementById('h20-sheet-3d');
  const inlineSr = document.getElementById('h20-inline-sr');
  let openMegaKey = null;

  function closeSheets() {
    megaEl.classList.remove('is-open');
    sheet3D.classList.remove('is-open');
    inlineSr.classList.remove('is-open');
    openMegaKey = null;
  }

  function openMega(key) {
    if (openMegaKey === key && megaEl.classList.contains('is-open')) { closeSheets(); return; }
    closeSheets();
    openMegaKey = key;
    const d = MEGA[key];
    document.getElementById('h20-mega-eyebrow').textContent = d.eyebrow;
    document.getElementById('h20-mega-links').innerHTML = d.links.map(([t, s, pid]) =>
      `<button type="button" class="h20-drw-link" data-m-add="${pid}"><strong>${t}</strong><small>${s}</small></button>`
    ).join('');
    document.getElementById('h20-mega-photos').innerHTML = d.photos.map((ph) => `
      <button type="button" class="h20-mphoto" data-m-add="${ph.id}">
        <img src="${ph.img}" alt="${ph.title}" />
        <div class="h20-mphoto-cap">
          <span style="font-family:var(--f-mono);font-size:0.58rem;letter-spacing:0.14em;color:var(--gold-hi);display:block;">${ph.tag}</span>
          <strong style="display:block;font-size:0.88rem;">${ph.title}</strong>
          <span style="font-family:var(--f-mono);font-size:0.7rem;opacity:0.85;">${ph.price}</span>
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
      if (!sheetGL && window.J3DHeaderPrinter) {
        sheetGL = new window.J3DHeaderPrinter.WebGLPrinter3D(document.getElementById('h20-sheet-canvas'), {
          interactive: true, viewMode: 'printer', dist: 3.3, yaw: -0.48, pitch: 0.25
        });
      }
      if (sheetGL) { sheetGL.shape = state.shape; sheetGL.filIdx = state.filIdx; }
    }
  }

  function searchRowsHTML(q) {
    const s = (q || '').trim().toLowerCase();
    const hits = PRODUCTS.filter((p) => !s || (p.name + ' ' + p.cat).toLowerCase().includes(s)).slice(0, 5);
    return hits.length ? hits.map((p) => `
      <div class="h20-srow">
        <img src="${p.img}" alt="${p.name}" />
        <div style="flex:1;min-width:0;">
          <strong style="display:block;font-size:0.81rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</strong>
          <small style="color:var(--ink-3);font-size:0.71rem;">${p.cat}</small>
        </div>
        <span style="font-family:var(--f-mono);font-size:0.74rem;color:var(--gold-lo);font-weight:600;">${p.price ? p.price + ' €' : 'Info'}</span>
        ${p.price ? `<button type="button" class="h20-chip" data-sp-add="${p.id}">+ Korb</button>` : ''}
      </div>`).join('') : `<div style="padding:1rem;text-align:center;font-size:0.8rem;color:var(--ink-3);">Keine Treffer für „${q}“.</div>`;
  }

  function openInlineSearch(q) {
    megaEl.classList.remove('is-open');
    sheet3D.classList.remove('is-open');
    inlineSr.innerHTML = searchRowsHTML(q);
    inlineSr.classList.add('is-open');
    inlineSr.querySelectorAll('[data-sp-add]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); addCart(b.getAttribute('data-sp-add')); }));
  }

  const spotBg = document.getElementById('h20-spot-bg');
  const spotInp = document.getElementById('h20-spot-inp');
  const spotList = document.getElementById('h20-spot-list');
  function openSpot() { closeSheets(); spotBg.classList.add('is-open'); spotInp.value = ''; updateSpot(''); setTimeout(() => spotInp.focus(), 40); }
  function closeSpot() { spotBg.classList.remove('is-open'); }
  function updateSpot(q) {
    spotList.innerHTML = searchRowsHTML(q);
    spotList.querySelectorAll('[data-sp-add]').forEach((b) => b.addEventListener('click', () => addCart(b.getAttribute('data-sp-add'))));
  }
  spotInp.addEventListener('input', () => updateSpot(spotInp.value));
  spotBg.addEventListener('click', (e) => { if (e.target === spotBg) closeSpot(); });
  document.getElementById('h20-spot-esc').addEventListener('click', closeSpot);
  document.querySelectorAll('[data-spot-q]').forEach((c) => c.addEventListener('click', () => { spotInp.value = c.getAttribute('data-spot-q'); updateSpot(spotInp.value); spotInp.focus(); }));

  function openDrawer(id) { closeSheets(); document.getElementById('h20-drw-bg').classList.add('is-open'); document.getElementById(id).classList.add('is-open'); }
  function closeDrawers() { document.getElementById('h20-drw-bg').classList.remove('is-open'); document.querySelectorAll('.h20-drw.is-open').forEach((d) => d.classList.remove('is-open')); }
  document.getElementById('h20-drw-bg').addEventListener('click', closeDrawers);
  document.querySelectorAll('[data-close-drw]').forEach((b) => b.addEventListener('click', closeDrawers));
  document.querySelectorAll('[data-close-sheets]').forEach((b) => b.addEventListener('click', closeSheets));
  document.querySelectorAll('[data-drw-mega]').forEach((b) => b.addEventListener('click', () => { const k = b.getAttribute('data-drw-mega'); closeDrawers(); openMega(k); }));
  document.querySelectorAll('[data-drw-3d]').forEach((b) => b.addEventListener('click', () => { closeDrawers(); toggle3DSheet(); }));
  document.querySelectorAll('[data-drw-spot]').forEach((b) => b.addEventListener('click', () => { closeDrawers(); openSpot(); }));

  /* Global Controls */
  document.getElementById('h20-prev').addEventListener('click', () => activateIdea(state.active - 1));
  document.getElementById('h20-next').addEventListener('click', () => activateIdea(state.active + 1));
  document.getElementById('h20-hero-next').addEventListener('click', () => activateIdea(state.active + 1));
  document.getElementById('h20-open-3d-hero').addEventListener('click', toggle3DSheet);
  document.getElementById('h20-star-btn').addEventListener('click', () => toggleStar(state.active));
  document.getElementById('h20-scene-cycle').addEventListener('click', () => {
    const next = SCENE_ORDER[(SCENE_ORDER.indexOf(state.scene) + 1) % SCENE_ORDER.length];
    setScene(next);
  });
  document.querySelectorAll('[data-scene-pick]').forEach((b) => b.addEventListener('click', () => setScene(b.getAttribute('data-scene-pick'))));
  document.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    state.galCat = b.getAttribute('data-cat');
    document.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderGallery();
  }));
  document.querySelectorAll('[data-gal-tone]').forEach((b) => b.addEventListener('click', () => {
    state.galTone = b.getAttribute('data-gal-tone');
    document.querySelectorAll('[data-gal-tone]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderGallery();
  }));
  document.getElementById('h20-copy-fav').addEventListener('click', () => {
    const ids = state.starred.size ? Array.from(state.starred).sort((a, b) => a - b) : [state.active];
    const txt = 'Meine Header-Favoriten 2026:\n' + ids.map((id) => `- #${String(id).padStart(2, '0')} ${IDEAS[id - 1].name}`).join('\n');
    navigator.clipboard?.writeText(txt).then(() => toast('Favoriten kopiert — einfach im Chat einfügen!'), () => toast('Auswahl bereit'));
  });
  document.querySelectorAll('[data-3d-shape]').forEach((b) => b.addEventListener('click', () => {
    state.shape = b.getAttribute('data-3d-shape');
    if (headerGL) { headerGL.shape = state.shape; headerGL.progress = 0.28; }
    if (sheetGL) { sheetGL.shape = state.shape; sheetGL.progress = 0.28; }
    document.querySelectorAll('[data-3d-shape]').forEach((x) => x.classList.toggle('is-active', x === b));
    toast(`3D-Objekt: ${b.textContent}`);
  }));
  document.querySelectorAll('#h20-sheet-3d [data-pick-fil]').forEach((b) => b.addEventListener('click', () => setFilament(Number(b.getAttribute('data-pick-fil')))));

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#h20-mount') && !e.target.closest('.h20-sheet') && !e.target.closest('#h20-inline-sr') && !e.target.closest('#h20-spatial-hud') && !e.target.closest('#h20-cards')) {
      closeSheets();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); spotBg.classList.contains('is-open') ? closeSpot() : openSpot(); return; }
    if (e.key === 'Escape') { closeSheets(); closeSpot(); closeDrawers(); return; }
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (spotBg.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); activateIdea(state.active + 1); return; }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); activateIdea(state.active - 1); return; }
    if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggleStar(state.active); return; }
    if (e.key.toLowerCase() === 'b') { e.preventDefault(); setScene(SCENE_ORDER[(SCENE_ORDER.indexOf(state.scene) + 1) % SCENE_ORDER.length]); return; }
    if (e.key.toLowerCase() === 'g') { e.preventDefault(); document.getElementById('alle-20').scrollIntoView({ behavior: 'smooth' }); }
  });

  window.addEventListener('scroll', () => {
    document.body.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (!headerGL) return;
    headerGL.setParallax(
      (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    );
  }, { passive: true });

  window.addEventListener('hashchange', () => {
    const m = /^#i=(\d+)$/.exec(window.location.hash);
    if (m) {
      const id = Math.max(1, Math.min(IDEAS.length, Number(m[1])));
      if (id !== state.active) activateIdea(id, { updateHash: false, quiet: true });
    }
  });

  /* Live Clock + ISO Calendar Week */
  const DAYS_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  function updateClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const tStr = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    const dStr = `${DAYS_DE[now.getDay()]}, ${p(now.getDate())}.${p(now.getMonth() + 1)}.`;
    const kw = `KW ${getISOWeek(now)}`;
    document.querySelectorAll('[data-time-live]').forEach((el) => { el.textContent = tStr; });
    document.querySelectorAll('[data-date-live]').forEach((el) => { el.textContent = dStr; });
    document.querySelectorAll('[data-kw-live]').forEach((el) => { el.textContent = kw; });
    document.querySelectorAll('[data-weather-live]').forEach((el) => { el.textContent = state.weather; });
  }
  setInterval(updateClock, 1000);

  /* Main Animation Loop (WebGL2 + CoreXY Gantry + Live Progress HUD) */
  let lastHud = 0;
  function loop(ts) {
    if (headerGL) headerGL.render(false);
    if (sheetGL) sheetGL.render(false);

    if (state.active === 11) {
      const rail = document.getElementById('v11-rail');
      const head = document.getElementById('v11-head');
      const trail = document.getElementById('v11-trail');
      const xLbl = document.getElementById('v11-x');
      if (rail && head && trail) {
        const rw = Math.max(180, rail.clientWidth);
        if (!gantry.hover) {
          gantry.phase += 0.018;
          gantry.target = 36 + (Math.sin(gantry.phase) * 0.5 + 0.5) * Math.max(60, rw - 190);
        }
        gantry.x += (gantry.target - gantry.x) * 0.14;
        head.style.transform = `translate3d(${(gantry.x - 15).toFixed(1)}px, 0, 0)`;
        trail.style.transform = `translate3d(${Math.max(12, gantry.x - 74).toFixed(1)}px, 0, 0)`;
        if (xLbl) {
          const mm = Math.max(0, Math.min(256, (gantry.x / rw) * 256));
          xLbl.textContent = `X ${mm.toFixed(1).padStart(5, '0')} MM · COREXY`;
        }
      }
    }

    if (ts - lastHud > 160) {
      lastHud = ts;
      const prog = Math.min(1, Math.max(0, (headerGL || sheetGL)?.progress || 0.66));
      const pct = Math.max(12, Math.round(prog * 100));
      const layer = String(Math.max(1, Math.min(120, Math.round(prog * 120)))).padStart(3, '0');
      mountEl.querySelectorAll('[data-live-prog]').forEach((el) => { el.style.width = `${pct}%`; });
      mountEl.querySelectorAll('[data-pct-live]').forEach((el) => { el.textContent = `${pct} %`; });
      mountEl.querySelectorAll('[data-layer-live]').forEach((el) => { el.textContent = `L${layer}/120 · 220 °C · 0,08 MM`; });
      const ring = document.getElementById('v03-ring-c');
      if (ring) ring.setAttribute('stroke-dashoffset', (119.4 * (1 - prog)).toFixed(1));
      const sl = document.getElementById('h20-sheet-layer');
      if (sl && sheetGL && sheet3D.classList.contains('is-open')) {
        const sln = String(Math.max(1, Math.min(120, Math.round(sheetGL.progress * 120)))).padStart(3, '0');
        sl.textContent = `SCHICHT ${sln} / 120`;
      }
    }

    requestAnimationFrame(loop);
  }

  /* Init */
  const hm = /^#i=(\d+)$/.exec(window.location.hash);
  const startId = hm ? Math.max(1, Math.min(IDEAS.length, Number(hm[1]))) : 1;
  renderGallery();
  activateIdea(startId, { updateHash: false, quiet: true });
  syncCart();
  updateClock();
  initWeather();
  requestAnimationFrame(loop);
})();
