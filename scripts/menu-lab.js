/* ==========================================================================
   Jenny's 3D Druckparadies — Menü-Ideen Labor (12 Interaktive 2026 Menüs)
   Pfeiltasten ← / → · Favoriten · Gold Light / Carbon Dark · Live Suche
   ========================================================================== */

(() => {
  'use strict';

  const MODE_KEY = 'jennys3d_home_mode_v1';
  const FAV_KEY = 'jennys3d_menu_favs_v1';

  const CATALOG = [
    { name: 'Nordic Spiral Adventskranz (LED)', cat: 'Advent & Winter', price: '69,00 €', img: './assets/advent-wreath.jpg', target: './advent-und-3d-welt.html' },
    { name: 'Hexa-Pyramide Adventskalender (24 Boxen)', cat: 'Advent & Winter', price: '129,00 €', img: './assets/advent-calendar.jpg', target: './advent-und-3d-welt.html' },
    { name: 'Aurora Spiral-Leuchttanne (LED 2700K)', cat: 'Lichtobjekte', price: '54,00 €', img: './assets/advent-tree-lantern.jpg', target: './advent-und-3d-welt.html' },
    { name: 'Lumière Gold Plinth Duo', cat: 'Vasen & Skulpturen', price: '139,00 €', img: './assets/liquid-glass-gold-hero.jpg', target: './startseite.html#bestseller' },
    { name: 'Couture Glass Console Trio', cat: 'Kunstobjekte', price: '219,00 €', img: './assets/liquid-glass-magenta-couture.jpg', target: './startseite.html#bestseller' },
    { name: 'Kristall-Sternen-Set (6 Anhänger)', cat: 'Geschenke & Gravur', price: '34,00 €', img: './assets/advent-stars-table.jpg', target: './advent-und-3d-welt.html' },
    { name: 'Carbon PA-CF Kopfhörer-Ständer & Organizer', cat: 'Alltag & Carbon X2D', price: '89,00 €', img: './assets/print-world-functional.jpg', target: './advent-und-3d-welt.html#moeglichkeiten' },
    { name: 'Noir Cellular Bowl (Carbon Edition)', cat: 'Carbon Edition', price: '119,00 €', img: './assets/product-carbon.jpg', target: './startseite.html#bestseller' },
  ];

  const NAV_ITEMS = [
    { id: 'start', num: '01', ico: '✦', label: 'Startseite', sub: 'Liquid-Glass Bento Überblick', img: './assets/liquid-glass-gold-hero.jpg', href: './startseite.html' },
    { id: 'advent', num: '02', ico: '❄', label: 'Advent & 3D-Welt', sub: '6 Advent-Beispiele · X2D · Markenrecht', img: './assets/advent-wreath.jpg', href: './advent-und-3d-welt.html' },
    { id: 'shop', num: '03', ico: '◈', label: 'Online-Shop', sub: 'Vasen, Lichtobjekte & Geschenke', img: './assets/liquid-glass-magenta-couture.jpg', href: './startseite.html#bestseller' },
    { id: 'x2d', num: '04', ico: '⚙', label: 'X2D & Entstehung', sub: 'Dual-Nozzle 0,08 mm & Live-Gravur', img: './assets/print-world-functional.jpg', href: './advent-und-3d-welt.html#x2d-atelier' },
    { id: 'colors', num: '05', ico: '◉', label: '5 Markenfarben', sub: 'Weiß · Pearl · Gold · Magenta · Carbon', img: './assets/atelier-materials.jpg', href: './startseite.html#farbwelt' },
    { id: 'custom', num: '06', ico: '✉', label: 'Sonderanfertigung', sub: 'Wunschmaß & rechtssicherer Auftragsdruck', img: './assets/advent-tree-lantern.jpg', href: './advent-und-3d-welt.html#anfrage-check' },
  ];

  const MENUS = [
    {
      id: 1,
      group: 'mega',
      badge: 'Mega-Menü',
      name: 'Floating Pill + Live-Foto Mega-Menü',
      short: 'Schwebende Liquid-Glass-Pille mit aufklappendem 3-Spalten-Mega-Menü & dynamischer Bildvorschau.',
      tryHint: 'Klicke oben auf „Online-Shop ▾“ und fahre über die Kategorien — rechts wechselt das Studiofoto live!',
      pros: ['Extrem modern & luftig über dem Hero', 'Zeigt Advent, Vasen & X2D sofort mit Foto'],
      ideal: 'Allrounder für Luxus-Optik + großen Online-Shop',
    },
    {
      id: 2,
      group: 'klassisch',
      badge: 'Boutique',
      name: 'Centered Monogram Split-Header',
      short: 'Symmetrische Edel-Navigation mit großem „Jenny’s“ Logo genau in der Mitte — wie Luxus-Juweliere.',
      tryHint: 'Klicke links auf „Kollektionen ▾“ für die sanfte Kollektions-Schublade unter dem zentrierten Logo.',
      pros: ['Maximale Marken- & Logo-Präsenz in der Mitte', 'Sehr ruhig, edel und zeitlos'],
      ideal: 'Wenn euer neues Logo im Mittelpunkt stehen soll',
    },
    {
      id: 3,
      group: 'shop',
      badge: 'E-Commerce',
      name: '2-Ebenen Shop-Header + Live-Suche',
      short: 'Oben echte Suchleiste mit Sofort-Treffern (Foto & Preis) — darunter eine übersichtliche Kategorie-Leiste.',
      tryHint: 'Tippe oben ins Suchfeld z. B. „Advent“, „Vase“ oder „Carbon“ für Live-Treffer mit Foto!',
      pros: ['Kunden finden Produkte in 2 Sekunden', 'Alle Shop-Kategorien dauerhaft sichtbar'],
      ideal: 'Wachsende Online-Shops mit vielen Produkten',
    },
    {
      id: 4,
      group: 'mega',
      badge: 'Spatial 2026',
      name: 'Bento-Kachel Mega-Menü (Bildstark)',
      short: 'Statt trockener Textlisten öffnet ein Klick auf „Entdecken ▾“ ein visuelles Liquid-Glass Bento-Menü.',
      tryHint: 'Klicke oben auf „Entdecken ▾“ — alle Bereiche erscheinen als leuchtende Foto-Kacheln!',
      pros: ['Passt 1:1 zu deiner gewählten Bento-Startseite', 'Hohe Klickrate auf Advent- & Highlight-Welten'],
      ideal: 'Design-Studios mit starken eigenen Produktfotos',
    },
    {
      id: 5,
      group: 'minimal',
      badge: 'Couture',
      name: 'Fullscreen Couture Curtain-Menü',
      short: 'Ultraschlanke Kopfzeile ohne Ablenkung — ein Klick auf „Menü ☰“ öffnet eine edle Vollbild-Glasbühne.',
      tryHint: 'Klicke oben rechts auf „Menü ☰“ und fahre über 01–06 für den großen Foto-Wechsel!',
      pros: ['100 % Ruhe für deinen Hero & dein Logo', 'Starker Galerie- & Wow-Effekt beim Öffnen'],
      ideal: 'Hochwertige Atelier- & Kunstobjekt-Inszenierung',
    },
    {
      id: 6,
      group: 'app',
      badge: 'Studio Rail',
      name: 'Einklappbare Seitenleiste (Left Glass Rail)',
      short: 'Schlanke vertikale Liquid-Glass-Navigation links am Rand — per Klick schmal oder breit einklappbar.',
      tryHint: 'Klicke links oben in der Leiste auf „⇄“ zum Einklappen und probiere die Menüpunkte durch!',
      pros: ['Alle Seiten dauerhaft mit einem Blick erreichbar', 'Oben bleibt 100 % volle Höhe für den Hero'],
      ideal: 'Studio-Feeling + später perfekt für Konfigurator & Warenverwaltung',
    },
    {
      id: 7,
      group: 'app',
      badge: 'VisionOS 2026',
      name: 'Spatial Bottom Liquid-Glass Dock',
      short: 'Futuristische, daumenfreundliche Dock-Leiste am unteren Rand (wie VisionOS/macOS) + zartes Logo oben.',
      tryHint: 'Schau nach unten ans Dock — bewege die Maus über die Buttons für den sanften Lift-Effekt!',
      pros: ['Perfekt für Smartphone & moderne 2026-Optik', 'Lässt den oberen Bildbereich komplett frei'],
      ideal: 'Ultramoderne Marken, die sofort aus der Masse stechen',
    },
    {
      id: 8,
      group: 'app',
      badge: 'Smart ⌘K',
      name: 'Spotlight Command-Header (⌘K Schnellsuche)',
      short: 'Aufgeräumter Header mit zentraler „Suchen oder springen…“-Pille — öffnet eine blitzschnelle Command-Palette.',
      tryHint: 'Klicke auf „🔍 Suchen & Springen (⌘K)“ (oder tippe Taste K) und filtere Seiten & Produkte live!',
      pros: ['Sucht Seiten, Advent-Artikel & Aktionen gleichzeitig', 'Super aufgeräumt und technisch topmodern'],
      ideal: 'Technik-affine 3D-Druck-Kunden & schnelle Bedienung',
    },
    {
      id: 9,
      group: 'klassisch',
      badge: 'Klassisch Edel',
      name: 'Gold-Promo-Band + Klassische Dropdowns',
      short: 'Edles Champagne-Gold Hinweisband ganz oben (Gratis-Gravur / Versand) + klassische Dropdown-Menüs.',
      tryHint: 'Klicke auf „Shop ▾“, „Advent & 3D ▾“ oder „Atelier ▾“ für die kompakten Glas-Dropdowns.',
      pros: ['Sofort vertraut für jede Altersgruppe', 'Ideal für Saison-Aktionen wie Advent oder Rabatte'],
      ideal: 'Verkaufsstarke Shops mit klaren Aktions-Hinweisen',
    },
    {
      id: 10,
      group: 'minimal',
      badge: 'Drawer',
      name: 'Slide-Over Atelier Drawer (Rechts)',
      short: 'Schlichte Kopfzeile mit Schnelllinks + elegantem Seiten-Panel rechts inkl. Akkordeon-Untermenüs.',
      tryHint: 'Klicke oben rechts auf „Atelier-Menü →“ und klappe die Unterpunkte im Seitenpanel auf!',
      pros: ['Identisches Bediengefühl auf Desktop & Handy', 'Viel Platz für Unterkategorien & 5-Farben-Vorschau'],
      ideal: 'Sehr saubere Optik mit strukturierter Tiefe',
    },
    {
      id: 11,
      group: 'minimal',
      badge: 'Avantgarde',
      name: 'Floating Corner Pill-Fächer (Radial)',
      short: 'Kein klassischer Balken! Nur Logo links & ein gold-magenta „✦ Menü“-Button rechts, der Pillen auffächert.',
      tryHint: 'Klicke oben rechts auf „✦ Menü öffnen“ und sieh den federnden Pillen-Fächer!',
      pros: ['Maximale Bühne für eure 3D-Skulpturen & Fotos', 'Kreativer Blickfang mit Feder-Animation'],
      ideal: 'Künstlerische, außergewöhnliche Markenwirkung',
    },
    {
      id: 12,
      group: 'mega',
      badge: 'Empfehlung ★',
      name: '2026 Flagship Hybrid (Pill + Bento + ⌘K)',
      short: 'Das Beste aus allem: schwebende Liquid-Glass-Pille + Bento-Foto-Menü + ⌘K Schnellsuche + Winter/Carbon.',
      tryHint: 'Teste sowohl „Kollektion ▾“ (Bento-Menü) als auch „🔍 ⌘K“ (Spotlight) direkt in einem Header!',
      pros: ['Kombiniert Luxus-Design, Foto-Inspiration & Schnellsuche', 'Wächst nahtlos mit Shop, Konfigurator & Admin mit'],
      ideal: 'Perfekte Langzeit-Lösung für Jenny’s 3D Druckparadies',
    },
  ];

  const stage = document.getElementById('menu-stage');
  const overlayHost = document.getElementById('menu-overlay-host');
  const labBar = document.getElementById('lab-bar');
  const labSelect = document.getElementById('lab-select');
  const labFavBtn = document.getElementById('lab-fav-btn');
  const labModeBtn = document.getElementById('lab-mode-btn');
  const favCountEl = document.getElementById('fav-count-el');
  const ideasGrid = document.getElementById('ideas-grid');
  const toastEl = document.getElementById('site-toast');

  let currentId = 1;
  let activeGroup = 'all';
  let currentMode = 'light';
  try { currentMode = localStorage.getItem(MODE_KEY) || 'light'; } catch {}
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch {}

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2500);
  }

  function applyMode(mode, save = true, notify = false) {
    currentMode = mode;
    document.documentElement.setAttribute('data-mode', mode);
    if (labModeBtn) labModeBtn.textContent = mode === 'light' ? '☾ Carbon' : '☀ Gold';
    document.querySelectorAll('[data-inline-mode]').forEach((b) => {
      b.textContent = mode === 'light' ? '☾ Carbon' : '☀ Gold';
    });
    if (save) { try { localStorage.setItem(MODE_KEY, mode); } catch {} }
    if (notify) showToast(mode === 'light' ? 'Light Mode · Champagne Gold, Weiß & Magenta' : 'Dark Mode · Carbon Black & Gold');
  }
  applyMode(currentMode, false, false);

  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch {}
    if (favCountEl) favCountEl.textContent = String(favs.length);
  }
  function syncFavButton() {
    const isFav = favs.includes(currentId);
    labFavBtn.classList.toggle('is-fav', isFav);
    labFavBtn.textContent = isFav ? '★ Gemerkt' : '☆ Favorit';
  }

  /* Close any active menu overlays */
  function closeOverlays() {
    overlayHost.querySelectorAll('.is-open').forEach((el) => el.classList.remove('is-open'));
    stage.querySelectorAll('.ml-dd-pop.is-open, .ml-search-results.is-open, .ml-radial-fan.is-open').forEach((el) => el.classList.remove('is-open'));
  }

  /* Shared Command Palette (used by Menü 08 & 12) */
  function renderCommandPalette() {
    return `
      <div class="ml-cmd-backdrop" id="ml-cmd-backdrop" role="dialog" aria-modal="true" aria-label="Schnellsuche">
        <div class="ml-cmd-box">
          <div class="ml-cmd-head">
            <span style="color:var(--text-gold);">🔍</span>
            <input type="text" id="ml-cmd-input" placeholder="Suche Seite, Advent-Artikel oder Aktion (z. B. Vase, X2D, Carbon)…" />
            <button type="button" class="icon-pill" id="ml-cmd-close">ESC</button>
          </div>
          <div class="ml-cmd-list" id="ml-cmd-list"></div>
        </div>
      </div>`;
  }

  function bindCommandPalette() {
    const bd = document.getElementById('ml-cmd-backdrop');
    const inp = document.getElementById('ml-cmd-input');
    const list = document.getElementById('ml-cmd-list');
    if (!bd || !inp || !list) return;

    function fill(q = '') {
      const s = q.trim().toLowerCase();
      const entries = [
        ...NAV_ITEMS.map((n) => ({ title: n.label, sub: n.sub, tag: 'Seite', act: () => showToast(`Menü-Sprung: ${n.label}`) })),
        ...CATALOG.map((p) => ({ title: p.name, sub: `${p.cat} · ${p.price}`, tag: 'Produkt', act: () => showToast(`Produkt gewählt: ${p.name}`) })),
        { title: 'Light (Gold) ↔ Dark (Carbon) umschalten', sub: 'Farbmodus sofort wechseln', tag: 'Aktion', act: () => applyMode(currentMode === 'light' ? 'dark' : 'light', true, true) },
      ].filter((e) => !s || e.title.toLowerCase().includes(s) || e.sub.toLowerCase().includes(s));

      list.innerHTML = entries.slice(0, 8).map((e, i) => `
        <button type="button" class="ml-cmd-row" data-cmd-i="${i}">
          <div><strong style="display:block;font-size:0.86rem;">${e.title}</strong><small style="color:var(--text-muted);font-size:0.74rem;">${e.sub}</small></div>
          <span class="mono" style="font-size:0.66rem;color:var(--text-gold);">${e.tag}</span>
        </button>`).join('') || `<div style="padding:1rem;text-align:center;color:var(--text-muted);font-size:0.84rem;">Keine Treffer für „${q}“</div>`;

      list.querySelectorAll('[data-cmd-i]').forEach((b) => b.addEventListener('click', () => {
        entries[Number(b.getAttribute('data-cmd-i'))].act();
        bd.classList.remove('is-open');
      }));
    }
    fill('');
    inp.addEventListener('input', () => fill(inp.value));
    document.getElementById('ml-cmd-close')?.addEventListener('click', () => bd.classList.remove('is-open'));
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.remove('is-open'); });
    stage.querySelectorAll('[data-open-cmd]').forEach((btn) => btn.addEventListener('click', () => {
      closeOverlays();
      bd.classList.add('is-open');
      setTimeout(() => inp.focus(), 60);
    }));
  }

  /* Render each of the 12 Live Menu Architectures */
  function mountMenu(id) {
    currentId = id;
    document.body.classList.remove('has-left-rail', 'rail-collapsed', 'has-bottom-dock');
    labBar.classList.remove('is-top-docked');
    overlayHost.innerHTML = '';

    const modeLbl = currentMode === 'light' ? '☾ Carbon' : '☀ Gold';
    let html = '';
    let ov = '';

    if (id === 1) {
      html = `
        <header class="home-nav-wrap">
          <div class="home-nav s-glass">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Druckparadies</span></a>
            <nav class="home-links">
              <button type="button" class="home-link is-active" data-nav-toast="Startseite">Startseite</button>
              <button type="button" class="home-link" data-toggle-ov="mega-01">Online-Shop ▾</button>
              <button type="button" class="home-link" data-nav-toast="Advent & 3D-Welt">Advent &amp; 3D-Welt</button>
              <button type="button" class="home-link" data-nav-toast="X2D Atelier">X2D Atelier</button>
              <button type="button" class="home-link" data-nav-toast="Markenrecht">Markenrecht</button>
            </nav>
            <div class="home-controls">
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2 Artikel)">Korb (2)</button>
              <button type="button" class="icon-pill mobile-menu-btn" data-toggle-ov="mega-01">☰</button>
            </div>
          </div>
        </header>`;
      ov = `
        <div class="ml-mega-panel" id="mega-01">
          <div class="ml-mega-grid">
            <div class="ml-mega-col">
              <h5>Kollektionen &amp; Saison</h5>
              <button type="button" class="ml-mega-item is-active" data-mp-img="./assets/advent-wreath.jpg" data-mp-title="Advent & Winter 2026" data-mp-sub="LED-Adventskränze, 24er Kalender & Sterne — 100 % Eigenentwürfe"><strong>❄ Advent &amp; Winter-Special</strong><span>Wiederverwendbare LED-Deko</span></button>
              <button type="button" class="ml-mega-item" data-mp-img="./assets/hero-sculpture.jpg" data-mp-title="Vasen & Skulpturen" data-mp-sub="0,08 mm Spiraldruck in Pearl White & Champagne Gold"><strong>Vasen &amp; Skulpturen</strong><span>Seidenglatter Präzisionsdruck</span></button>
              <button type="button" class="ml-mega-item" data-mp-img="./assets/product-lamp.jpg" data-mp-title="LED-Lichtobjekte" data-mp-sub="Warmes 2700K Lichtspiel mit Magenta- & Gold-Akzent"><strong>LED-Lichtobjekte</strong><span>Tischleuchten &amp; Laternen</span></button>
            </div>
            <div class="ml-mega-col">
              <h5>Individual &amp; Technik</h5>
              <button type="button" class="ml-mega-item" data-mp-img="./assets/advent-stars-table.jpg" data-mp-title="Geschenke mit Gratis-Gravur" data-mp-sub="Boden-Monogramm & Zweifarb-Namensschilder"><strong>Geschenke &amp; Bodengravur</strong><span>Persönlich &amp; markenrechtsfrei</span></button>
              <button type="button" class="ml-mega-item" data-mp-img="./assets/print-world-functional.jpg" data-mp-title="Alltag & Carbon PA-CF (X2D)" data-mp-sub="Kopfhörer-Ständer, Kabel-Organizer & robuste Ersatzteile"><strong>Alltag &amp; Carbon X2D</strong><span>Dual-Nozzle &amp; 65 °C Kammer</span></button>
              <button type="button" class="ml-mega-item" data-mp-img="./assets/atelier-materials.jpg" data-mp-title="Deine 5 Markenfarben" data-mp-sub="Pure White · Pearl White · Champagne Gold · Magenta · Carbon"><strong>5 Atelier-Farben</strong><span>Material- &amp; Finish-Übersicht</span></button>
            </div>
            <div class="ml-mega-preview">
              <img id="mp-img" src="./assets/advent-wreath.jpg" alt="Vorschau" />
              <div class="ml-mega-preview-cap">
                <strong id="mp-title" style="display:block;font-size:0.92rem;">Advent &amp; Winter 2026</strong>
                <span id="mp-sub" style="font-size:0.74rem;color:var(--text-muted);">LED-Adventskränze, 24er Kalender &amp; Sterne — 100 % Eigenentwürfe</span>
              </div>
            </div>
          </div>
        </div>`;
    } else if (id === 2) {
      html = `
        <header class="ml-bar-full">
          <div class="ml-split-grid">
            <div class="home-links ml-split-left-links">
              <button type="button" class="home-link is-active" data-nav-toast="Startseite">Startseite</button>
              <button type="button" class="home-link" data-toggle-ov="mega-02">Kollektionen ▾</button>
              <button type="button" class="home-link" data-nav-toast="Advent-Special">Advent</button>
            </div>
            <a href="./startseite.html" class="ml-split-center">
              <strong>Jenny’s</strong>
              <span>3D Druckparadies · Atelier</span>
            </a>
            <div class="home-controls" style="justify-content:flex-end;">
              <button type="button" class="home-link lab-hide-sm" data-nav-toast="X2D Technik">X2D Atelier</button>
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
              <button type="button" class="icon-pill mobile-menu-btn" data-toggle-ov="mega-02">☰</button>
            </div>
          </div>
        </header>`;
      ov = `
        <div class="ml-mega-panel" id="mega-02" style="top:4.65rem;">
          <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0.85rem;">
            ${NAV_ITEMS.slice(0, 4).map((n) => `
              <button type="button" class="ml-bento-tile" data-nav-toast="${n.label}">
                <img src="${n.img}" alt="${n.label}" />
                <div class="ml-bento-tile-cap"><strong>${n.label}</strong><span>${n.sub}</span></div>
              </button>`).join('')}
          </div>
        </div>`;
    } else if (id === 3) {
      html = `
        <header class="ml-bar-full">
          <div class="ml-bar-inner">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>Shop</span></a>
            <div class="ml-shop-search-wrap">
              <span class="ml-search-ico">🔍</span>
              <input type="text" class="ml-shop-search" id="live-shop-search" placeholder="Suche z. B. Advent, Vase, Carbon, Sterne…" aria-label="Produktsuche" />
              <div class="ml-search-results" id="live-shop-results"></div>
            </div>
            <div class="home-controls">
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
            </div>
          </div>
          <div class="ml-tier2">
            <div class="ml-tier2-inner">
              <button type="button" class="home-link is-active" data-nav-toast="Alle Unikate">Alle Unikate</button>
              <button type="button" class="home-link" data-nav-toast="Advent & Winter ★">❄ Advent &amp; Winter ★</button>
              <button type="button" class="home-link" data-nav-toast="Vasen & Skulpturen">Vasen</button>
              <button type="button" class="home-link" data-nav-toast="LED-Lichtobjekte">Lichtobjekte</button>
              <button type="button" class="home-link" data-nav-toast="Geschenke mit Gravur">Geschenke &amp; Gravur</button>
              <button type="button" class="home-link" data-nav-toast="Alltag & Carbon X2D">Alltag &amp; Carbon X2D</button>
              <button type="button" class="home-link" data-nav-toast="Markenrechtsschutz">Markenrecht</button>
            </div>
          </div>
        </header>`;
    } else if (id === 4) {
      html = `
        <header class="home-nav-wrap">
          <div class="home-nav s-glass">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Druckparadies</span></a>
            <nav class="home-links">
              <button type="button" class="home-link is-active" data-toggle-ov="mega-04">⊞ Entdecken ▾</button>
              <button type="button" class="home-link" data-nav-toast="Advent-Special">Advent-Beispiele</button>
              <button type="button" class="home-link" data-nav-toast="X2D Dual-Nozzle">X2D Technik</button>
              <button type="button" class="home-link" data-nav-toast="Sonderanfertigung">Anfrage</button>
            </nav>
            <div class="home-controls">
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
              <button type="button" class="icon-pill mobile-menu-btn" data-toggle-ov="mega-04">⊞</button>
            </div>
          </div>
        </header>`;
      ov = `
        <div class="ml-mega-panel" id="mega-04">
          <div class="ml-bento-menu">
            <button type="button" class="ml-bento-tile is-tall" data-nav-toast="Advent & Winter-Kollektion 2026">
              <img src="./assets/advent-wreath.jpg" alt="Advent" />
              <div class="ml-bento-tile-cap"><strong>❄ Advent &amp; Winter 2026</strong><span>LED-Kränze, 24er Kalender &amp; Sterne · 100 % markenfrei</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="Vasen & Lichtobjekte">
              <img src="./assets/product-lamp.jpg" alt="Licht" />
              <div class="ml-bento-tile-cap"><strong>Vasen &amp; LED-Licht</strong><span>0,08 mm Spiraldruck</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="Alltag & Carbon PA-CF (X2D)">
              <img src="./assets/print-world-functional.jpg" alt="Carbon X2D" />
              <div class="ml-bento-tile-cap"><strong>Alltag &amp; X2D Carbon</strong><span>Organizer &amp; Ersatzteile</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="Geschenke mit Gratis-Gravur">
              <img src="./assets/advent-stars-table.jpg" alt="Gravur" />
              <div class="ml-bento-tile-cap"><strong>Gratis Wunschgravur</strong><span>Namen &amp; Hochzeitsdeko</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="Marken- & Urheberrechts-Garantie">
              <img src="./assets/atelier-materials.jpg" alt="5 Farben" />
              <div class="ml-bento-tile-cap"><strong>5 Farben &amp; Markenrecht</strong><span>100 % rechtssichere Unikate</span></div>
            </button>
          </div>
        </div>`;
    } else if (id === 5) {
      html = `
        <header class="home-nav-wrap">
          <div class="home-nav s-glass">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Druckparadies</span></a>
            <div class="home-controls">
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
              <button type="button" class="s-btn-primary" style="padding:0.46rem 1.05rem;font-size:0.8rem;" data-toggle-ov="curtain-05">Menü ☰</button>
            </div>
          </div>
        </header>`;
      ov = `
        <div class="ml-curtain" id="curtain-05" role="dialog" aria-modal="true" aria-label="Vollbild-Menü">
          <div style="display:flex;justify-content:space-between;align-items:center;width:min(100%,1240px);margin-inline:auto;">
            <div class="home-brand"><strong>Jenny’s</strong><span>Couture Menü</span></div>
            <button type="button" class="icon-pill" data-close-ov>Schließen ✕</button>
          </div>
          <div class="ml-curtain-body">
            <div class="ml-curtain-links">
              ${NAV_ITEMS.map((n, idx) => `
                <button type="button" class="ml-curtain-link${idx === 0 ? ' is-active' : ''}" data-curt-img="${n.img}" data-nav-toast="${n.label}">
                  <b>${n.num}</b><span>${n.label}</span>
                </button>`).join('')}
            </div>
            <div class="ml-curtain-photo">
              <img id="curt-img" src="./assets/liquid-glass-gold-hero.jpg" alt="Menü Vorschau" />
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;width:min(100%,1240px);margin-inline:auto;font-size:0.76rem;color:var(--text-gold);" class="mono">
            <span>PURE WHITE · PEARL · CHAMPAGNE GOLD · MAGENTA · CARBON</span>
            <span>BAMBU LAB X2D · 100 % MARKENFREI</span>
          </div>
        </div>`;
    } else if (id === 6) {
      document.body.classList.add('has-left-rail');
      html = `
        <aside class="ml-left-rail" id="rail-06">
          <div style="width:100%;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.1rem;padding-inline:0.2rem;">
              <a href="./startseite.html" class="home-brand" style="gap:0.35rem;">
                <strong style="font-size:1.35rem;">J’s</strong>
                <span class="rail-label">3D Studio</span>
              </a>
              <button type="button" class="icon-pill" id="rail-collapse-btn" style="padding:0.28rem 0.48rem;" title="Leiste ein-/ausklappen">⇄</button>
            </div>
            <nav class="ml-rail-nav">
              ${NAV_ITEMS.map((n, idx) => `
                <button type="button" class="ml-rail-btn${idx === 0 ? ' is-active' : ''}" data-rail-item data-nav-toast="${n.label}">
                  <span class="ml-rail-ico">${n.ico}</span>
                  <span class="rail-label">${n.label}</span>
                </button>`).join('')}
            </nav>
          </div>
          <div style="display:grid;gap:0.45rem;width:100%;">
            <button type="button" class="icon-pill" style="justify-content:center;" data-inline-mode>${modeLbl}</button>
            <button type="button" class="icon-pill cart-pill" style="justify-content:center;" data-nav-toast="Warenkorb (2)">
              <span>🛍</span><span class="rail-label">Korb (2)</span>
            </button>
          </div>
        </aside>
        <header class="home-nav-wrap" style="margin-top:0.75rem;">
          <div class="home-nav s-glass" style="padding-left:1rem;">
            <span class="mono" style="font-size:0.72rem;color:var(--text-gold);">← SEITENLEISTE LINKS (DESKTOP) · KLICKE „⇄“ ZUM EINKLAPPEN</span>
            <div class="home-controls">
              <button type="button" class="icon-pill" data-nav-toast="Schnellsuche">🔍</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
            </div>
          </div>
        </header>`;
    } else if (id === 7) {
      document.body.classList.add('has-bottom-dock');
      labBar.classList.add('is-top-docked');
      html = `
        <div class="wrap" style="padding-top:0.65rem;display:flex;justify-content:space-between;align-items:center;">
          <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Druckparadies</span></a>
          <span class="mono" style="font-size:0.7rem;color:var(--text-gold);">↓ SPATIAL DOCK UNTEN AM BILDSCHIRMRAND</span>
        </div>
        <nav class="ml-bottom-dock-wrap" aria-label="Spatial Bottom Dock">
          <div class="ml-bottom-dock">
            ${NAV_ITEMS.slice(0, 5).map((n, idx) => `
              <button type="button" class="ml-dock-item${idx === 0 ? ' is-active' : ''}" data-dock-item data-nav-toast="${n.label}">
                <span>${n.ico}</span><span>${n.label}</span>
              </button>`).join('')}
            <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
            <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
          </div>
        </nav>`;
    } else if (id === 8) {
      html = `
        <header class="home-nav-wrap">
          <div class="home-nav s-glass">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Studio</span></a>
            <button type="button" class="icon-pill" data-open-cmd style="flex:1;min-width:0;max-width:420px;overflow:hidden;justify-content:space-between;padding:0.44rem 0.78rem;">
              <span style="color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🔍 Suchen<span class="lab-hide-sm"> oder direkt springen…</span></span>
              <span class="mono" style="font-size:0.66rem;color:var(--text-gold);border:1px solid var(--border-gold);padding:0.08rem 0.36rem;border-radius:6px;flex-shrink:0;">⌘K</span>
            </button>
            <div class="home-controls">
              <button type="button" class="home-link lab-hide-sm" data-nav-toast="Advent-Special">Advent</button>
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
            </div>
          </div>
        </header>`;
      ov = renderCommandPalette();
    } else if (id === 9) {
      html = `
        <div class="ml-promo-bar">❄ Advent-Special 2026 · Kostenlose Bodengravur &amp; Gratis-Versand ab 120 € · 100 % markenfreie Eigenentwürfe</div>
        <header class="ml-bar-full">
          <div class="ml-bar-inner">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Druckparadies</span></a>
            <nav class="home-links">
              <button type="button" class="home-link is-active" data-nav-toast="Startseite">Startseite</button>
              <div class="ml-dd-wrap">
                <button type="button" class="home-link" data-dd="dd-shop">Shop ▾</button>
                <div class="ml-dd-pop" id="dd-shop">
                  <button type="button" class="ml-mega-item" data-nav-toast="Vasen & Skulpturen"><strong>Vasen &amp; Skulpturen</strong><span>ab 89 € · 0,08 mm</span></button>
                  <button type="button" class="ml-mega-item" data-nav-toast="LED-Lichtobjekte"><strong>LED-Lichtobjekte</strong><span>Warmes 2700K Licht</span></button>
                  <button type="button" class="ml-mega-item" data-nav-toast="Carbon PA-CF Edition"><strong>Carbon PA-CF Edition</strong><span>Hitzestabil &amp; tiefmatt</span></button>
                </div>
              </div>
              <div class="ml-dd-wrap">
                <button type="button" class="home-link" data-dd="dd-advent">Advent &amp; 3D ▾</button>
                <div class="ml-dd-pop" id="dd-advent">
                  <button type="button" class="ml-mega-item" data-nav-toast="LED-Adventskränze"><strong>❄ LED-Adventskränze</strong><span>Wiederverwendbar</span></button>
                  <button type="button" class="ml-mega-item" data-nav-toast="24er Adventskalender"><strong>24-Boxen Kalender</strong><span>Dual-Nozzle Gold-Ziffern</span></button>
                  <button type="button" class="ml-mega-item" data-nav-toast="Alltags-Organizer & Ersatzteile"><strong>Alltag &amp; Ersatzteile</strong><span>Maßdruck auf dem X2D</span></button>
                </div>
              </div>
              <div class="ml-dd-wrap">
                <button type="button" class="home-link" data-dd="dd-atelier">Atelier ▾</button>
                <div class="ml-dd-pop" id="dd-atelier">
                  <button type="button" class="ml-mega-item" data-nav-toast="Bambu Lab X2D Technik"><strong>Dual-Nozzle X2D</strong><span>256×256×260 mm · 65 °C</span></button>
                  <button type="button" class="ml-mega-item" data-nav-toast="Marken- & Urheberrecht"><strong>Markenrechtsschutz</strong><span>100 % Eigenentwürfe</span></button>
                </div>
              </div>
            </nav>
            <div class="home-controls">
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
            </div>
          </div>
        </header>`;
    } else if (id === 10) {
      html = `
        <header class="home-nav-wrap">
          <div class="home-nav s-glass">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Druckparadies</span></a>
            <div class="home-controls">
              <button type="button" class="home-link lab-hide-sm" data-nav-toast="Advent-Special">Advent</button>
              <button type="button" class="home-link lab-hide-sm" data-nav-toast="Online-Shop">Shop</button>
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
              <button type="button" class="icon-pill" style="border-color:var(--border-gold);font-weight:700;" data-toggle-ov="drawer-10">Atelier-Menü →</button>
            </div>
          </div>
        </header>`;
      ov = `
        <aside class="ml-right-drawer" id="drawer-10" role="dialog" aria-modal="true" aria-label="Atelier Seitenmenü">
          <div style="display:grid;gap:0.85rem;overflow-y:auto;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="home-brand"><strong>Jenny’s</strong><span>Atelier-Menü</span></div>
              <button type="button" class="icon-pill" data-close-ov>✕</button>
            </div>
            <div class="ml-acc-item is-open">
              <button type="button" class="ml-acc-head" data-acc><span>❄ Advent &amp; Saison-Deko</span><span>▾</span></button>
              <div class="ml-acc-body">
                <button type="button" class="ml-mega-item" data-nav-toast="LED-Adventskranz"><strong>Nordic Spiral Adventskranz</strong><span>Pearl &amp; Champagne Gold</span></button>
                <button type="button" class="ml-mega-item" data-nav-toast="24er Kalender"><strong>24-Boxen Adventskalender</strong><span>Modular &amp; wiederverwendbar</span></button>
                <button type="button" class="ml-mega-item" data-nav-toast="Aurora LED-Tanne"><strong>Aurora Spiral-Leuchttanne</strong><span>Warmes 2700K LED-Licht</span></button>
              </div>
            </div>
            <div class="ml-acc-item">
              <button type="button" class="ml-acc-head" data-acc><span>◈ Online-Shop &amp; 3D-Welt</span><span>▾</span></button>
              <div class="ml-acc-body">
                <button type="button" class="ml-mega-item" data-nav-toast="Vasen & Lichtobjekte"><strong>Vasen &amp; Lichtobjekte</strong><span>0,08 mm Handfinish</span></button>
                <button type="button" class="ml-mega-item" data-nav-toast="Alltag & Carbon PA-CF"><strong>Alltag &amp; Ersatzteile (X2D)</strong><span>Kopfhörer-Stand, Kabel, PA-CF</span></button>
              </div>
            </div>
            <div class="ml-acc-item">
              <button type="button" class="ml-acc-head" data-acc><span>✓ X2D Technik &amp; Markenrecht</span><span>▾</span></button>
              <div class="ml-acc-body">
                <button type="button" class="ml-mega-item" data-nav-toast="Bambu Lab X2D Berater"><strong>Dual-Nozzle X2D Berater</strong><span>Material- &amp; Größen-Check</span></button>
                <button type="button" class="ml-mega-item" data-nav-toast="Markenrechtsschutz"><strong>100 % Markenrechts-Garantie</strong><span>Nur Eigenentwürfe &amp; Lizenzen</span></button>
              </div>
            </div>
          </div>
          <button type="button" class="s-btn-primary" style="width:100%;" data-nav-toast="Sonderanfertigung anfragen">Wunschdruck anfragen →</button>
        </aside>`;
    } else if (id === 11) {
      html = `
        <header class="ml-radial-stage">
          <a href="./startseite.html" class="home-brand s-glass" style="padding:0.5rem 1.05rem;border-radius:999px;border:1px solid var(--border-gold);">
            <strong>Jenny’s</strong><span>3D Studio</span>
          </a>
          <div class="ml-radial-wrap">
            <div style="display:flex;gap:0.35rem;">
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="s-btn-primary" id="radial-trigger" style="padding:0.52rem 1.15rem;font-size:0.82rem;">✦ Menü öffnen</button>
            </div>
            <div class="ml-radial-fan" id="radial-fan">
              ${NAV_ITEMS.map((n) => `<button type="button" class="ml-radial-pill" data-nav-toast="${n.label}"><span>${n.ico}</span><span>${n.label}</span></button>`).join('')}
            </div>
          </div>
        </header>`;
    } else if (id === 12) {
      html = `
        <header class="home-nav-wrap">
          <div class="home-nav s-glass">
            <a href="./startseite.html" class="home-brand"><strong>Jenny’s</strong><span>3D Druckparadies</span></a>
            <nav class="home-links">
              <button type="button" class="home-link is-active" data-nav-toast="Startseite">Startseite</button>
              <button type="button" class="home-link" data-toggle-ov="mega-12">Kollektion ▾</button>
              <button type="button" class="home-link" data-nav-toast="Advent & 3D-Welt">Advent &amp; 3D</button>
              <button type="button" class="home-link" data-nav-toast="X2D Technik">X2D Atelier</button>
              <button type="button" class="home-link" data-nav-toast="Markenrecht">Markenrecht</button>
            </nav>
            <div class="home-controls">
              <button type="button" class="icon-pill" data-open-cmd title="Schnellsuche (⌘K)">🔍 <span class="mono lab-hide-sm" style="font-size:0.66rem;color:var(--text-gold);">⌘K</span></button>
              <button type="button" class="icon-pill" data-inline-mode>${modeLbl}</button>
              <button type="button" class="icon-pill cart-pill" data-nav-toast="Warenkorb (2)">Korb (2)</button>
              <button type="button" class="icon-pill mobile-menu-btn" data-toggle-ov="mega-12">☰</button>
            </div>
          </div>
        </header>`;
      ov = `
        <div class="ml-mega-panel" id="mega-12">
          <div class="ml-bento-menu">
            <button type="button" class="ml-bento-tile is-tall" data-nav-toast="Advent & Winter-Special">
              <img src="./assets/advent-tree-lantern.jpg" alt="Advent" />
              <div class="ml-bento-tile-cap"><strong>❄ Advent &amp; Winter-Special</strong><span>LED-Tannen, Kränze &amp; 24er Kalender</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="Bestseller & Vasen">
              <img src="./assets/liquid-glass-gold-hero.jpg" alt="Bestseller" />
              <div class="ml-bento-tile-cap"><strong>Bestseller 2026</strong><span>Gold, Weiß &amp; Magenta</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="X2D Dual-Nozzle & Carbon">
              <img src="./assets/print-world-functional.jpg" alt="X2D" />
              <div class="ml-bento-tile-cap"><strong>X2D Alltag &amp; Carbon</strong><span>Organizer &amp; Ersatzteile</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="Gratis Gravur-Studio">
              <img src="./assets/advent-stars-table.jpg" alt="Gravur" />
              <div class="ml-bento-tile-cap"><strong>Gratis Gravur</strong><span>Persönliche Unikate</span></div>
            </button>
            <button type="button" class="ml-bento-tile" data-nav-toast="Marken- & Urheberrechts-Garantie">
              <img src="./assets/atelier-materials.jpg" alt="Rechtssicher" />
              <div class="ml-bento-tile-cap"><strong>100 % Markenfrei</strong><span>Eigene Studio-Designs</span></div>
            </button>
          </div>
        </div>
        ${renderCommandPalette()}`;
    }

    stage.innerHTML = html;
    overlayHost.innerHTML = ov;

    /* Bind interactive behaviors for mounted menu */
    stage.querySelectorAll('[data-inline-mode]').forEach((b) => b.addEventListener('click', () => {
      applyMode(currentMode === 'light' ? 'dark' : 'light', true, true);
    }));
    stage.querySelectorAll('[data-nav-toast]').forEach((b) => b.addEventListener('click', () => {
      showToast(`Navigiert zu: ${b.getAttribute('data-nav-toast')}`);
      closeOverlays();
    }));
    overlayHost.querySelectorAll('[data-nav-toast]').forEach((b) => b.addEventListener('click', () => {
      showToast(`Ausgewählt: ${b.getAttribute('data-nav-toast')}`);
      closeOverlays();
    }));
    overlayHost.querySelectorAll('[data-close-ov]').forEach((b) => b.addEventListener('click', closeOverlays));

    stage.querySelectorAll('[data-toggle-ov]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = document.getElementById(btn.getAttribute('data-toggle-ov'));
      const wasOpen = target?.classList.contains('is-open');
      closeOverlays();
      if (target && !wasOpen) target.classList.add('is-open');
    }));

    // Menü 01 Mega preview hover
    overlayHost.querySelectorAll('[data-mp-img]').forEach((it) => {
      const swap = () => {
        overlayHost.querySelectorAll('[data-mp-img]').forEach((x) => x.classList.remove('is-active'));
        it.classList.add('is-active');
        const img = document.getElementById('mp-img');
        if (img) img.src = it.getAttribute('data-mp-img');
        const t = document.getElementById('mp-title');
        if (t) t.textContent = it.getAttribute('data-mp-title');
        const s = document.getElementById('mp-sub');
        if (s) s.textContent = it.getAttribute('data-mp-sub');
      };
      it.addEventListener('pointerenter', swap);
      it.addEventListener('click', () => { swap(); showToast(`Gewählt: ${it.getAttribute('data-mp-title')}`); closeOverlays(); });
    });

    // Menü 03 Live Shop Search
    const shopInp = document.getElementById('live-shop-search');
    const shopRes = document.getElementById('live-shop-results');
    if (shopInp && shopRes) {
      const updateSearch = () => {
        const q = shopInp.value.trim().toLowerCase();
        const hits = CATALOG.filter((p) => !q || p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q));
        shopRes.innerHTML = hits.slice(0, 5).map((p) => `
          <button type="button" class="ml-search-row" data-s-pick="${p.name}">
            <img src="${p.img}" alt="${p.name}" />
            <div><strong style="display:block;font-size:0.82rem;">${p.name}</strong><small style="color:var(--text-muted);font-size:0.72rem;">${p.cat}</small></div>
            <span class="mono" style="font-size:0.78rem;color:var(--text-gold);font-weight:600;">${p.price}</span>
          </button>`).join('') || `<div style="padding:0.75rem;font-size:0.8rem;color:var(--text-muted);">Keine Treffer für „${shopInp.value}“</div>`;
        shopRes.classList.add('is-open');
        shopRes.querySelectorAll('[data-s-pick]').forEach((r) => r.addEventListener('click', () => {
          showToast(`Suchtreffer geöffnet: ${r.getAttribute('data-s-pick')}`);
          shopRes.classList.remove('is-open');
        }));
      };
      shopInp.addEventListener('focus', updateSearch);
      shopInp.addEventListener('input', updateSearch);
    }

    // Menü 05 Curtain hover photo
    overlayHost.querySelectorAll('[data-curt-img]').forEach((it) => it.addEventListener('pointerenter', () => {
      overlayHost.querySelectorAll('[data-curt-img]').forEach((x) => x.classList.remove('is-active'));
      it.classList.add('is-active');
      const ci = document.getElementById('curt-img');
      if (ci) ci.src = it.getAttribute('data-curt-img');
    }));

    // Menü 06 Left Rail collapse & active state
    document.getElementById('rail-collapse-btn')?.addEventListener('click', () => {
      document.getElementById('rail-06')?.classList.toggle('is-collapsed');
      document.body.classList.toggle('rail-collapsed');
    });
    stage.querySelectorAll('[data-rail-item]').forEach((b) => b.addEventListener('click', () => {
      stage.querySelectorAll('[data-rail-item]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
    }));

    // Menü 07 Bottom Dock active state
    stage.querySelectorAll('[data-dock-item]').forEach((b) => b.addEventListener('click', () => {
      stage.querySelectorAll('[data-dock-item]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
    }));

    // Menü 09 Dropdowns
    stage.querySelectorAll('[data-dd]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = document.getElementById(btn.getAttribute('data-dd'));
      const open = pop?.classList.contains('is-open');
      closeOverlays();
      if (pop && !open) pop.classList.add('is-open');
    }));

    // Menü 10 Accordions
    overlayHost.querySelectorAll('[data-acc]').forEach((h) => h.addEventListener('click', () => {
      h.closest('.ml-acc-item')?.classList.toggle('is-open');
    }));

    // Menü 11 Radial Fan
    const radBtn = document.getElementById('radial-trigger');
    const radFan = document.getElementById('radial-fan');
    if (radBtn && radFan) {
      radBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = radFan.classList.toggle('is-open');
        radBtn.textContent = open ? '✕ Schließen' : '✦ Menü öffnen';
      });
    }

    // Menü 08 & 12 Command Palette
    bindCommandPalette();

    // Update Brief Card & Switcher
    const m = MENUS.find((x) => x.id === id);
    document.getElementById('brief-num').textContent = `MENÜ-IDEE ${String(m.id).padStart(2, '0')} / 12`;
    document.getElementById('brief-badge').textContent = m.badge;
    document.getElementById('brief-title').textContent = m.name;
    document.getElementById('brief-desc').textContent = m.short;
    document.getElementById('brief-try').textContent = m.tryHint;
    document.getElementById('brief-ideal').textContent = m.ideal;
    document.getElementById('brief-pros').innerHTML = m.pros.map((p) => `<li>✓ ${p}</li>`).join('');
    if (labSelect) labSelect.value = String(id);
    syncFavButton();
    renderIdeasGrid();
  }

  /* Overview Grid of all 12 Menu Ideas */
  function renderIdeasGrid() {
    const list = activeGroup === 'all' ? MENUS : MENUS.filter((m) => m.group === activeGroup);
    ideasGrid.innerHTML = list.map((m) => {
      const isCur = m.id === currentId;
      const isFav = favs.includes(m.id);
      return `
        <button type="button" class="idea-tile${isCur ? ' is-current' : ''}" data-pick-menu="${m.id}">
          <div class="idea-tile-top">
            <span class="idea-num">MENÜ ${String(m.id).padStart(2, '0')}</span>
            <span class="mono" style="font-size:0.65rem;color:${isFav ? 'var(--text-magenta)' : 'var(--text-gold)'};">${isFav ? '★ FAVORIT · ' : ''}${m.badge}</span>
          </div>
          <h3>${m.name}</h3>
          <p>${m.short}</p>
        </button>`;
    }).join('');
    ideasGrid.querySelectorAll('[data-pick-menu]').forEach((b) => b.addEventListener('click', () => {
      const nid = Number(b.getAttribute('data-pick-menu'));
      mountMenu(nid);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Menü ${String(nid).padStart(2, '0')} aktiv — oben direkt ausprobieren!`);
    }));
  }

  /* Populate Select + Filter Pills + Controls */
  labSelect.innerHTML = MENUS.map((m) => `<option value="${m.id}">${String(m.id).padStart(2, '0')} · ${m.name}</option>`).join('');
  labSelect.addEventListener('change', () => mountMenu(Number(labSelect.value)));

  function stepMenu(dir) {
    const next = ((currentId - 1 + dir + MENUS.length) % MENUS.length) + 1;
    mountMenu(next);
    showToast(`Menü ${String(next).padStart(2, '0')} / 12 · ${MENUS[next - 1].name}`);
  }
  document.getElementById('lab-prev-btn')?.addEventListener('click', () => stepMenu(-1));
  document.getElementById('lab-next-btn')?.addEventListener('click', () => stepMenu(1));
  labModeBtn?.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true, true));

  labFavBtn?.addEventListener('click', () => {
    if (favs.includes(currentId)) favs = favs.filter((x) => x !== currentId);
    else favs.push(currentId);
    saveFavs();
    syncFavButton();
    renderIdeasGrid();
    showToast(favs.includes(currentId) ? `★ Menü ${String(currentId).padStart(2, '0')} als Favorit gemerkt!` : 'Aus Favoriten entfernt');
  });

  document.querySelectorAll('#menu-group-pills [data-mg]').forEach((b) => b.addEventListener('click', () => {
    activeGroup = b.getAttribute('data-mg');
    document.querySelectorAll('#menu-group-pills [data-mg]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderIdeasGrid();
  }));

  /* Click outside closes dropdowns / mega-menus */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#menu-stage') && !e.target.closest('#menu-overlay-host')) {
      closeOverlays();
    }
  });

  /* Keyboard Navigation: Left/Right switches Menu 01–12, D switches Light/Dark, K opens Spotlight on #08/#12 */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOverlays();
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      return;
    }
    const tag = e.target?.tagName?.toLowerCase() || '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      const bd = document.getElementById('ml-cmd-backdrop');
      if (bd) { e.preventDefault(); bd.classList.add('is-open'); document.getElementById('ml-cmd-input')?.focus(); }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepMenu(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepMenu(-1); }
    else if (e.key.toLowerCase() === 'd') applyMode(currentMode === 'light' ? 'dark' : 'light', true, true);
    else if (e.key.toLowerCase() === 'k') {
      const bd = document.getElementById('ml-cmd-backdrop');
      if (bd) { e.preventDefault(); bd.classList.add('is-open'); document.getElementById('ml-cmd-input')?.focus(); }
    }
  });

  saveFavs();
  mountMenu(1);
})();
