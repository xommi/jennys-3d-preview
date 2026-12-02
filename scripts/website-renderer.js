/* ==========================================================================
   Jenny's 3D Druckparadies — 40 Complete 2026 Multi-Page Websites Engine
   Real 7-Page Navigation · Flash Kinetic Effects · Live 3D-Printer Simulation
   Mega-Menu · Fullscreen Glass Menu · Quick-Search · Quick-View · Light/Dark
   ========================================================================== */

(() => {
  'use strict';

  const IS_V2 = document.documentElement.getAttribute('data-edition') === 'v2';
  const DESIGNS = (IS_V2 ? window.JENNYS_DESIGNS_V2 : window.JENNYS_DESIGNS) || [];
  const PRODUCTS = (IS_V2 ? window.JENNYS_PRODUCTS_V2 : window.JENNYS_PRODUCTS) || [];
  const MODE_KEY = IS_V2 ? 'jennys3d_v2_mode_v1' : 'jennys3d_mode_v3';
  const FAV_KEY = IS_V2 ? 'jennys3d_v2_favs_v1' : 'jennys3d_site_favs_v3';

  const PAGE_META = {
    home: { label: 'Startseite', num: '01' },
    shop: { label: 'Online-Shop', num: '02' },
    konfigurator: { label: '3D-Konfigurator', num: '03' },
    entstehung: { label: 'Wie es entsteht', num: '04' },
    atelier: { label: 'Atelier & Farben', num: '05' },
    studio: { label: 'Warenverwaltung', num: '06' },
    kontakt: { label: 'Kontakt', num: '07' },
  };

  const root = document.getElementById('website-root');
  const barSelect = document.getElementById('bar-select');
  const barPrev = document.getElementById('bar-prev');
  const barNext = document.getElementById('bar-next');
  const barModeBtn = document.getElementById('bar-mode-btn');
  const barFavBtn = document.getElementById('bar-fav-btn');
  const toastEl = document.getElementById('site-toast');
  const scrollRail = document.getElementById('scroll-rail');

  const megaPanel = document.getElementById('mega-panel');
  const fullmenuOverlay = document.getElementById('fullmenu-overlay');
  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdResults = document.getElementById('cmd-results');
  const qvBackdrop = document.getElementById('qv-backdrop');
  const qvModal = document.getElementById('qv-modal');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartBackdrop = document.getElementById('cart-backdrop');

  let activeDesignId = DESIGNS[0]?.id || '01';
  let activePage = 'home';
  let shopCategory = 'all';
  let shopQuery = '';
  let shopSort = 'featured';

  /* Toast & Format */
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2300);
  }
  function fmtEuro(n) { return `${n.toFixed(2).replace('.', ',')} €`; }

  /* 2026 Scroll Progress Gold Rail */
  window.addEventListener('scroll', () => {
    if (!scrollRail) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0;
    scrollRail.style.width = `${pct.toFixed(1)}%`;
  }, { passive: true });

  /* 2026 Specular Pointer Caustic Tracking */
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.s-glass');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  }, { passive: true });

  /* Persistent Favorites */
  let favs = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    if (Array.isArray(raw)) favs = new Set(raw);
  } catch {}
  function saveFavs() { try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch {} }

  /* Persistent Light / Dark Mode */
  let currentMode = 'light';
  try { currentMode = localStorage.getItem(MODE_KEY) || 'light'; } catch {}

  function applyMode(mode, save = true) {
    currentMode = mode;
    document.documentElement.setAttribute('data-mode', mode);
    const lbl = IS_V2
      ? (mode === 'light' ? '☾ Carbon' : '☀ Gold')
      : (mode === 'light' ? '☾ Dark' : '☀ Light');
    barModeBtn.textContent = lbl;
    document.querySelectorAll('[data-inline-mode-btn]').forEach((b) => {
      b.textContent = lbl;
    });
    if (save) { try { localStorage.setItem(MODE_KEY, mode); } catch {} }
  }

  /* Overlay Controllers (Mega-Menu, Full-Screen Menu, Command Palette, Quick-View, Cart) */
  function closeAllOverlays() {
    megaPanel.classList.remove('is-open');
    fullmenuOverlay.classList.remove('is-open');
    cmdBackdrop.classList.remove('is-open');
    qvBackdrop.classList.remove('is-open');
    cartDrawer.classList.remove('is-open');
    cartBackdrop.classList.remove('is-open');
  }

  function toggleMega(force) {
    const open = typeof force === 'boolean' ? force : !megaPanel.classList.contains('is-open');
    closeAllOverlays();
    if (open) megaPanel.classList.add('is-open');
  }

  function toggleFullMenu(force) {
    const open = typeof force === 'boolean' ? force : !fullmenuOverlay.classList.contains('is-open');
    closeAllOverlays();
    if (open) {
      fullmenuOverlay.querySelectorAll('.fullmenu-link').forEach((l) => {
        l.classList.toggle('is-active', l.getAttribute('data-go-page') === activePage);
      });
      fullmenuOverlay.classList.add('is-open');
    }
  }

  function toggleCmd(force) {
    const open = typeof force === 'boolean' ? force : !cmdBackdrop.classList.contains('is-open');
    closeAllOverlays();
    if (open) {
      cmdBackdrop.classList.add('is-open');
      cmdInput.value = '';
      renderCmdResults('');
      setTimeout(() => cmdInput.focus(), 50);
    }
  }

  function toggleCart(open) {
    closeAllOverlays();
    if (open) {
      cartDrawer.classList.add('is-open');
      cartBackdrop.classList.add('is-open');
    }
  }

  document.getElementById('close-mega-btn').addEventListener('click', () => toggleMega(false));
  document.getElementById('close-fullmenu-btn').addEventListener('click', () => toggleFullMenu(false));
  document.getElementById('close-cmd-btn').addEventListener('click', () => toggleCmd(false));
  cmdBackdrop.addEventListener('click', (e) => { if (e.target === cmdBackdrop) toggleCmd(false); });
  qvBackdrop.addEventListener('click', (e) => { if (e.target === qvBackdrop) qvBackdrop.classList.remove('is-open'); });
  document.getElementById('close-cart-btn').addEventListener('click', () => toggleCart(false));
  cartBackdrop.addEventListener('click', () => toggleCart(false));
  document.getElementById('cart-checkout-btn').addEventListener('click', () => showToast('Checkout-Vorschau · Bestellung simuliert'));

  // Fullscreen menu hover preview switching
  const fmImg = document.getElementById('fm-preview-img');
  const fmCap = document.getElementById('fm-preview-cap');
  document.querySelectorAll('.fullmenu-link').forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      if (fmImg) fmImg.src = btn.getAttribute('data-fm-img');
      if (fmCap) fmCap.textContent = btn.getAttribute('data-fm-cap');
    });
    btn.addEventListener('click', () => {
      goToPage(btn.getAttribute('data-go-page'));
    });
  });

  // Mega-menu clicks
  megaPanel.querySelectorAll('[data-go-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-shop-cat');
      if (cat) shopCategory = cat;
      goToPage(btn.getAttribute('data-go-page'));
    });
  });
  megaPanel.querySelectorAll('[data-mega-qv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRODUCTS.find((x) => x.id === btn.getAttribute('data-mega-qv'));
      if (p) openQuickView(p);
    });
  });

  // Global keyboard shortcuts (Escape, Ctrl/Cmd+K, ArrowLeft/ArrowRight design switch, D mode, F favorite)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      toggleCmd(true);
      return;
    }

    // Ignore arrow / letter shortcuts while typing in inputs, dragging sliders, or when an overlay is open
    const tag = e.target?.tagName?.toLowerCase() || '';
    const isEditing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
    const overlayOpen =
      cmdBackdrop.classList.contains('is-open') ||
      qvBackdrop.classList.contains('is-open') ||
      fullmenuOverlay.classList.contains('is-open') ||
      cartDrawer.classList.contains('is-open');

    if (isEditing || overlayOpen || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepDesign(1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepDesign(-1, true);
    } else if (e.key.toLowerCase() === 'd') {
      applyMode(currentMode === 'light' ? 'dark' : 'light', true);
      showToast(currentMode === 'light'
        ? (IS_V2 ? 'Light Mode · Champagne Gold, Weiß & Magenta' : 'Light Mode aktiviert')
        : 'Dark Mode · Carbon Black aktiviert');
    } else if (e.key.toLowerCase() === 'f') {
      barFavBtn.click();
    }
  });

  // Wire static overlay buttons (search + dark mode inside fullscreen menu)
  fullmenuOverlay.querySelector('[data-open-cmd]')?.addEventListener('click', () => toggleCmd(true));
  fullmenuOverlay.querySelector('[data-inline-mode-btn]')?.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true));

  /* Quick-Search Command Palette Rendering */
  function renderCmdResults(q) {
    const term = q.trim().toLowerCase();
    const items = [];
    Object.entries(PAGE_META).forEach(([key, meta]) => {
      if (!term || meta.label.toLowerCase().includes(term) || key.includes(term)) {
        items.push({ type: 'Seite', title: meta.label, sub: `Seite ${meta.num}`, action: () => goToPage(key) });
      }
    });
    PRODUCTS.forEach((p) => {
      if (!term || p.name.toLowerCase().includes(term) || p.finish.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)) {
        items.push({ type: 'Objekt', title: p.name, sub: fmtEuro(p.price), action: () => openQuickView(p) });
      }
    });
    DESIGNS.forEach((d) => {
      if (term && (d.name.toLowerCase().includes(term) || d.id.includes(term) || d.groupLabel.toLowerCase().includes(term))) {
        items.push({ type: `Design #${d.id}`, title: d.name, sub: d.groupLabel, action: () => { toggleCmd(false); loadDesign(d.id, activePage, false); } });
      }
    });

    cmdResults.innerHTML = items.slice(0, 10).map((it, idx) => `
      <button type="button" class="cmd-row" data-cmd-idx="${idx}">
        <div><span class="mono" style="font-size:0.68rem;color:var(--text-gold);margin-right:0.5rem;">${it.type}</span><strong>${it.title}</strong></div>
        <span class="mono" style="font-size:0.74rem;color:var(--text-muted);">${it.sub}</span>
      </button>`).join('') || `<div style="padding:1rem;text-align:center;color:var(--text-muted);font-size:0.84rem;">Keine Treffer für „${q}“</div>`;

    cmdResults.querySelectorAll('[data-cmd-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        const it = items[Number(b.getAttribute('data-cmd-idx'))];
        if (it) it.action();
      });
    });
  }
  cmdInput.addEventListener('input', (e) => renderCmdResults(e.target.value));

  /* Product Quick-View Modal */
  function openQuickView(p) {
    closeAllOverlays();
    let chosenFinish = p.finish;
    let extraFine = true;

    qvModal.innerHTML = `
      <div class="qv-media"><img src="${p.img}" alt="${p.name}" /></div>
      <div class="qv-body">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
            <span class="s-eyebrow">${p.category} · ${p.sku}</span>
            <button type="button" class="icon-pill" id="qv-close">✕</button>
          </div>
          <h3 style="margin:0;font-family:var(--site-display-font);font-size:2rem;line-height:1.08;">${p.name}</h3>
          <div class="mono" style="font-size:1.25rem;font-weight:600;margin:0.55rem 0 0.9rem;color:var(--text-magenta);" id="qv-price">${fmtEuro(p.price)}</div>
          <p style="margin:0 0 1rem;font-size:0.86rem;color:var(--text-muted);">Präzisionsgefertigt auf 0,08 mm im Atelier von Jenny’s 3D Druckparadies. Wähle dein Wunsch-Finish aus deinen 5 Markenfarben:</p>

          <span style="font-size:0.76rem;font-weight:600;">Finish: <span id="qv-fin-label" style="color:var(--text-gold);">${chosenFinish}</span></span>
          <div class="swatch-row" id="qv-swatches" style="margin-bottom:1rem;">
            <button type="button" class="swatch-dot" style="background:#FFFFFF;" data-qvf="Pure White Matte" title="Pure White"></button>
            <button type="button" class="swatch-dot is-active" style="background:#F6F4EF;" data-qvf="Pearl White Silk" title="Pearl White"></button>
            <button type="button" class="swatch-dot" style="background:#C8A45D;" data-qvf="Champagne Gold Silk" title="Champagne Gold"></button>
            <button type="button" class="swatch-dot" style="background:#B8155E;" data-qvf="Premium Magenta Gloss" title="Premium Magenta"></button>
            <button type="button" class="swatch-dot" style="background:#111215;" data-qvf="Carbon Black Matte" title="Carbon Black"></button>
          </div>

          <label style="display:block;font-size:0.76rem;font-weight:600;margin-bottom:0.35rem;">Optionale Bodengravur (+0 €):</label>
          <input type="text" id="qv-engrave" class="contact-field" maxlength="24" placeholder="z. B. Für Lena · 2026" style="margin-bottom:0.8rem;" />

          <label style="display:flex;align-items:center;gap:0.55rem;font-size:0.8rem;cursor:pointer;">
            <input type="checkbox" id="qv-fine" checked style="accent-color:var(--premium-magenta);" />
            <span>0.08 mm Ultra-Seidenschicht (Atelier-Standard)</span>
          </label>
        </div>

        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;padding-top:1rem;border-top:1px solid var(--border-line);">
          <button type="button" class="s-btn-primary" style="flex:1;" id="qv-add">In den Warenkorb</button>
          <button type="button" class="s-btn-secondary" id="qv-to-3d">In 3D anpassen</button>
        </div>
      </div>`;

    qvBackdrop.classList.add('is-open');
    qvModal.querySelector('#qv-close').addEventListener('click', () => qvBackdrop.classList.remove('is-open'));
    qvModal.querySelectorAll('[data-qvf]').forEach((b) => b.addEventListener('click', () => {
      qvModal.querySelectorAll('[data-qvf]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      chosenFinish = b.getAttribute('data-qvf');
      qvModal.querySelector('#qv-fin-label').textContent = chosenFinish;
    }));
    qvModal.querySelector('#qv-fine').addEventListener('change', (e) => { extraFine = e.target.checked; });
    qvModal.querySelector('#qv-add').addEventListener('click', () => {
      const grav = qvModal.querySelector('#qv-engrave').value.trim();
      addToCart({
        id: `${p.id}-${chosenFinish}-${grav}`,
        name: p.name,
        finish: `${chosenFinish}${grav ? ` · „${grav}“` : ''}${extraFine ? ' · 0.08mm' : ''}`,
        price: p.price,
        img: p.img,
      });
      qvBackdrop.classList.remove('is-open');
    });
    qvModal.querySelector('#qv-to-3d').addEventListener('click', () => {
      qvBackdrop.classList.remove('is-open');
      goToPage('konfigurator');
    });
  }

  /* Live Cart State */
  const cart = PRODUCTS.length
    ? [{ id: PRODUCTS[0].id, name: PRODUCTS[0].name, finish: PRODUCTS[0].finish, price: PRODUCTS[0].price, img: PRODUCTS[0].img, qty: 1 }]
    : [];

  function renderCart() {
    const list = document.getElementById('cart-items');
    let total = 0, count = 0;
    cart.forEach((it) => { total += it.price * it.qty; count += it.qty; });

    document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = String(count); });
    document.getElementById('cart-total').textContent = fmtEuro(total);
    const pct = Math.min(100, Math.round((total / 120) * 100));
    document.getElementById('cart-ship-pct').textContent = `${pct}%`;
    document.getElementById('cart-ship-bar').style.width = `${pct}%`;
    document.getElementById('cart-ship-text').textContent = total >= 120
      ? 'Kostenloser Atelier-Versand freigeschaltet!'
      : `Noch ${fmtEuro(120 - total)} bis zum kostenlosen Versand`;

    if (!cart.length) {
      list.innerHTML = `<div style="padding:1.4rem;text-align:center;color:var(--text-muted);font-size:0.84rem;">Dein Warenkorb ist leer.</div>`;
      return;
    }
    list.innerHTML = cart.map((it, idx) => `
      <div class="cart-line">
        <img src="${it.img}" alt="${it.name}" />
        <div><strong style="display:block;">${it.name}</strong><small style="color:var(--text-muted);">${it.finish} · ${fmtEuro(it.price)}</small></div>
        <div style="display:flex;align-items:center;gap:0.35rem;">
          <button type="button" class="icon-pill" style="padding:0.2rem 0.5rem;" data-cd="-1" data-ci="${idx}">−</button>
          <span class="mono">${it.qty}</span>
          <button type="button" class="icon-pill" style="padding:0.2rem 0.5rem;" data-cd="1" data-ci="${idx}">+</button>
        </div>
      </div>`).join('');

    list.querySelectorAll('[data-cd]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.getAttribute('data-ci'));
      cart[i].qty += Number(b.getAttribute('data-cd'));
      if (cart[i].qty <= 0) cart.splice(i, 1);
      renderCart();
    }));
  }

  function addToCart(prod) {
    const found = cart.find((x) => x.id === prod.id);
    if (found) found.qty++;
    else cart.push({ id: prod.id, name: prod.name, finish: prod.finish, price: prod.price, img: prod.img, qty: 1 });
    renderCart();
    showToast(`„${prod.name}“ in den Warenkorb gelegt`);
  }

  /* ==========================================================================
     REAL Interactive Navigation Builder (Mega-Menu + Multi-Page + ⌘K + ☰ Menü)
     ========================================================================== */
  function buildNavButtons(swissStyle) {
    const pages = [
      { key: 'home', label: swissStyle ? '01 Start' : 'Start' },
      { key: 'shop', label: swissStyle ? '02 Shop' : 'Shop' },
      { key: 'konfigurator', label: swissStyle ? '03 3D-Studio' : '3D-Studio' },
      { key: 'entstehung', label: swissStyle ? '04 Entstehung' : 'Wie es entsteht' },
      { key: 'atelier', label: swissStyle ? '05 Atelier' : 'Atelier' },
      { key: 'studio', label: swissStyle ? '06 Lager' : 'Lager' },
      { key: 'kontakt', label: swissStyle ? '07 Kontakt' : 'Kontakt' },
    ];
    return `
      <button type="button" class="nav-link" data-toggle-mega>Kollektionen ▾</button>
      ${pages.map((p) => `<button type="button" class="nav-link ${activePage === p.key ? 'is-active' : ''}" data-go-page="${p.key}">${p.label}</button>`).join('')}`;
  }

  function buildNav(d) {
    const modeLabel = currentMode === 'light' ? '☾ Dark' : '☀ Light';
    const linksHtml = buildNavButtons(d.navStyle === 'swiss');
    const rightControls = `
      <div class="site-nav-right">
        <button type="button" class="icon-pill desktop-only" data-open-cmd title="Suche (Strg+K)">⌕ <span class="mono" style="font-size:0.66rem;opacity:0.7;">⌘K</span></button>
        <button type="button" class="icon-pill" data-inline-mode-btn>${modeLabel}</button>
        <button type="button" class="icon-pill cart-pill" data-open-cart>Korb (<span data-cart-count>1</span>)</button>
        <button type="button" class="icon-pill menu-btn" data-open-fullmenu aria-label="Menü öffnen">☰ Menü</button>
      </div>`;

    if (d.navStyle === 'sidebar') return '';

    if (d.navStyle === 'masthead') {
      return `
        <header class="site-nav-wrap nav--masthead">
          <div class="site-nav">
            <div style="width:100%;max-width:1340px;display:flex;justify-content:space-between;align-items:center;gap:0.5rem;font-family:'JetBrains Mono',monospace;font-size:0.68rem;color:var(--text-gold);">
              <span class="desktop-only">AUSGABE 2026 · MÜNCHEN</span>
              <span class="desktop-only">PURE · PEARL · CHAMPAGNE · MAGENTA · CARBON</span>
              ${rightControls}
            </div>
            <button type="button" class="masthead-title" style="border:0;background:transparent;" data-go-page="home">Jenny’s 3D Druckparadies</button>
            <nav class="site-links">${linksHtml}</nav>
          </div>
        </header>`;
    }

    if (d.navStyle === 'couture') {
      return `
        <header class="site-nav-wrap nav--couture">
          <div class="site-nav">
            <div style="width:100%;max-width:1340px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:0.5rem;">
              <span class="mono desktop-only" style="font-size:0.68rem;color:var(--text-gold);letter-spacing:0.16em;">MAISON 3D · 2026</span>
              <button type="button" class="site-logo" style="border:0;background:transparent;font-size:1.85rem;" data-go-page="home">JENNY’S</button>
              <div style="justify-self:end;">${rightControls}</div>
            </div>
            <nav class="site-links" style="letter-spacing:0.06em;">${linksHtml}</nav>
          </div>
        </header>`;
    }

    const promo = d.navStyle === 'promo'
      ? `<div class="promo-ribbon">KOSTENLOSER ATELIER-VERSAND AB 120 € · 0.08 MM PRÄZISIONSDRUCK · HANDVEREDELT</div>`
      : '';
    const pillClass = (d.navStyle === 'pill' || d.navStyle === 'magenta' || d.navStyle === 'minimal' || d.navStyle === 'poster') ? 'nav--pill' : '';
    const dockExtra = d.navStyle === 'dock'
      ? `<nav class="spatial-bottom-dock" aria-label="Spatial Dock Navigation">
           ${Object.entries(PAGE_META).map(([k, m]) => `<button type="button" class="${activePage === k ? 'is-active' : ''}" data-go-page="${k}">${m.label}</button>`).join('')}
         </nav>`
      : '';

    return `
      ${promo}
      <header class="site-nav-wrap ${pillClass}">
        <div class="site-nav">
          <button type="button" class="site-logo" style="border:0;background:transparent;padding:0;" data-go-page="home">Jenny’s <small>3D Druckparadies</small></button>
          ${d.navStyle === 'dock' ? `<nav class="site-links"><button type="button" class="nav-link" data-toggle-mega>Kollektionen ▾</button></nav>` : `<nav class="site-links">${linksHtml}</nav>`}
          ${rightControls}
        </div>
      </header>
      ${dockExtra}`;
  }

  /* ==========================================================================
     Bespoke Heroes for Home Page (All 20 Distinct Designs!)
     ========================================================================== */
  function buildHero(d) {
    if (typeof window.JENNYS_BUILD_V2_HERO === 'function') {
      const v2Html = window.JENNYS_BUILD_V2_HERO(d, { fmtEuro, PRODUCTS, buildLivePrinterMarkup });
      if (v2Html) return v2Html;
    }

    const actions = `
      <div class="hero-btns">
        <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
        <button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button>
      </div>`;

    switch (d.heroStyle) {
      case 'centered-halo':
        return `
          <section class="hero-sec"><div class="wrap hero-halo-grid">
            <div class="halo-chip s-glass"><span class="s-eyebrow">Auflösung</span><strong>0.08 mm</strong><span style="font-size:0.82rem;color:var(--text-muted);">Nahtloser Spiralpfad in Pearl White &amp; Champagne Gold</span></div>
            <div style="text-align:center;">
              <div class="halo-photo" style="max-width:430px;margin:0 auto 1.35rem;"><img src="${d.heroImage}" alt="${d.name}" /></div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2.2rem,4vw,3.4rem);">${d.headline}</h1>
              <p class="hero-p" style="margin-inline:auto;">${d.sub}</p>
              <div class="hero-btns" style="justify-content:center;"><button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button><button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button></div>
            </div>
            <div class="halo-chip s-glass"><span class="s-eyebrow">Markenpalette</span><strong>5 Farben</strong><span style="font-size:0.82rem;color:var(--text-muted);">Pure White · Pearl · Gold · Magenta · Carbon</span></div>
          </div></section>`;

      case 'split-50':
      case 'monolith':
      case 'magenta-block':
      case 'collector-drop':
        const panelCls = d.heroStyle === 'magenta-block'
          ? 'is-magenta-panel'
          : (d.heroStyle === 'monolith' || d.heroStyle === 'collector-drop' ? 'is-carbon-panel' : '');
        const extraDrop = d.heroStyle === 'collector-drop'
          ? `<div class="mono" style="margin-bottom:1.1rem;padding:0.72rem 1rem;border-radius:14px;border:1px solid rgba(200,164,93,0.45);font-size:0.78rem;color:var(--champagne-light);">SERIENNUMMER NR. 014 / 050 · SIGNIERTES ZERTIFIKAT · 179,00 €</div>`
          : '';
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
            <div class="hero-split-copy ${panelCls}"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1">${d.headline}</h1><p class="hero-p">${d.sub}</p>${extraDrop}${actions}</div>
            <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
          </div></div></section>`;

      case 'double-frame':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-double-frame">
            <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
            <div class="double-card s-glass"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1" style="font-size:clamp(2.2rem,4vw,3.7rem);">${d.headline}</h1><p class="hero-p">${d.sub}</p>${actions}</div>
            <div class="double-card s-glass" style="display:grid;grid-template-columns:96px 1fr;gap:1rem;align-items:center;">
              <img src="./assets/product-lamp.jpg" alt="Solis Pleat" style="width:96px;height:110px;object-fit:cover;border-radius:14px;" />
              <div>
                <span class="mono" style="font-size:0.68rem;color:var(--text-gold);">HIGHLIGHT 2026</span>
                <strong style="display:block;font-size:1.1rem;margin:0.2rem 0;">Solis Pleat N°04</strong>
                <span style="font-size:0.8rem;color:var(--text-muted);display:block;margin-bottom:0.55rem;">Pearl Silk &amp; Magenta Core · 149 €</span>
                <button type="button" class="btn-add" data-qv-id="solis-lamp">Schnellansicht →</button>
              </div>
            </div>
          </div></div></section>`;

      case 'couture-center':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-couture-center">
            <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
            <div class="couture-inner s-glass"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1">${d.headline}</h1><p class="hero-p">${d.sub}</p>${actions}</div>
          </div></div></section>`;

      case 'magazine':
        return `
          <section class="hero-sec"><div class="wrap hero-magazine">
            <div class="mag-col"><div><span class="s-eyebrow">Titelstory</span><h1 class="hero-h1" style="font-size:clamp(2rem,3.1vw,2.9rem);">${d.headline}</h1><p class="hero-p" style="font-size:0.9rem;">${d.sub}</p></div><div class="hero-btns"><button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button></div></div>
            <div class="mag-photo"><img src="${d.heroImage}" alt="${d.name}" /></div>
            <div class="mag-col">
              <div>
                <span class="s-eyebrow">Seiten dieser Ausgabe</span>
                <div style="display:grid;gap:0.6rem;margin-top:0.9rem;">
                  <button type="button" class="mega-nav-item" data-go-page="shop"><span>02 · Online-Shop &amp; Kollektion</span><span>→</span></button>
                  <button type="button" class="mega-nav-item" data-go-page="konfigurator"><span>03 · Live 3D-Konfigurator</span><span>→</span></button>
                  <button type="button" class="mega-nav-item" data-go-page="entstehung"><span>04 · Wie es entsteht (Live-Druck)</span><span>→</span></button>
                  <button type="button" class="mega-nav-item" data-go-page="atelier"><span>05 · Makro-Lupe &amp; 5 Farben</span><span>→</span></button>
                  <button type="button" class="mega-nav-item" data-go-page="studio"><span>06 · Atelier Warenverwaltung</span><span>→</span></button>
                </div>
              </div>
              <button type="button" class="s-btn-secondary" data-go-page="kontakt">Sonderanfertigung →</button>
            </div>
          </div></section>`;

      case 'passepartout':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-passepartout">
            <div class="passepartout-img"><img src="${d.heroImage}" alt="${d.name}" /></div>
            <div class="passepartout-foot">
              <div><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1" style="margin-bottom:0;">${d.headline}</h1></div>
              <div><p class="hero-p" style="margin-bottom:1.1rem;">${d.sub}</p>${actions}</div>
            </div>
          </div></div></section>`;

      case 'configurator-hero':
        return `
          <section class="hero-sec"><div class="wrap">
            <div style="margin-bottom:1.4rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:1rem;">
              <div><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1" style="margin-bottom:0;font-size:clamp(2.2rem,4.2vw,3.6rem);">${d.headline}</h1></div>
              <button type="button" class="s-btn-secondary" data-go-page="konfigurator">Vollbild 3D-Studio &amp; Gravur →</button>
            </div>
            ${buildConfiguratorMarkup()}
          </div></section>`;

      case 'boutique-hero':
        return `
          <section class="hero-sec" style="padding-bottom:1rem;"><div class="wrap"><div class="hero-lens-frame" style="min-height:390px;">
            <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
            <div class="hero-lens-card s-glass" style="padding:1.8rem 2.2rem;"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1" style="font-size:clamp(2.1rem,3.8vw,3.2rem);">${d.headline}</h1><p class="hero-p" style="margin-bottom:1.1rem;">${d.sub}</p>${actions}</div>
          </div></div></section>`;

      case 'split-lookbook':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
            <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
            <div class="hero-split-copy" style="gap:1rem;">
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2rem,3.4vw,3rem);margin:0;">${d.headline}</h1>
              <p class="hero-p" style="margin:0;">${d.sub}</p>
              <div style="display:grid;gap:0.65rem;margin:0.3rem 0;">
                ${PRODUCTS.slice(0, 3).map((p) => `
                  <div style="display:grid;grid-template-columns:56px 1fr auto;gap:0.75rem;align-items:center;padding:0.55rem;border-radius:14px;border:1px solid var(--border-line);background:var(--bg-page);">
                    <img src="${p.img}" alt="${p.name}" style="width:56px;height:56px;border-radius:10px;object-fit:cover;cursor:pointer;" data-qv-id="${p.id}" />
                    <div><strong style="display:block;font-size:0.86rem;">${p.name}</strong><span class="mono" style="font-size:0.74rem;color:var(--text-gold);">${fmtEuro(p.price)}</span></div>
                    <button type="button" class="btn-add" data-quick-add="${p.id}">+ Korb</button>
                  </div>`).join('')}
              </div>
              <button type="button" class="s-btn-primary" data-go-page="shop">Zum kompletten Online-Shop →</button>
            </div>
          </div></div></section>`;

      case 'stl-hero':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
            <div class="hero-split-copy is-carbon-panel"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1">${d.headline}</h1><p class="hero-p">${d.sub}</p>${actions}</div>
            <div class="hero-split-copy" style="background:var(--bg-elevated);gap:1rem;">
              <span class="s-eyebrow">Sofort-Slicing Simulator</span>
              <div style="border:1.5px dashed var(--border-gold);border-radius:18px;padding:1.35rem;text-align:center;background:var(--bg-subtle);">
                <strong style="display:block;margin-bottom:0.35rem;">STL / 3MF / OBJ testen</strong>
                <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.45rem;margin-top:0.75rem;">
                  <button type="button" class="cat-pill is-active" data-stl-demo="Aura_Vase.stl|142 cm³|7h 15m|84 €">Aura_Vase.stl</button>
                  <button type="button" class="cat-pill" data-stl-demo="Solis_Shade.3mf|98 cm³|5h 20m|69 €">Solis_Shade.3mf</button>
                  <button type="button" class="cat-pill" data-stl-demo="Carbon_Stand.obj|64 cm³|3h 10m|49 €">Carbon_Stand.obj</button>
                </div>
              </div>
              <div class="cfg-metrics">
                <div><strong id="hero-stl-vol">142 cm³</strong><span>Volumen</span></div>
                <div><strong id="hero-stl-time">7h 15m</strong><span>Druckzeit</span></div>
                <div><strong id="hero-stl-price" style="color:var(--text-magenta);">84 €</strong><span>Sofortpreis</span></div>
              </div>
              <button type="button" class="s-btn-secondary" data-go-page="konfigurator">Zum vollen 3D-Konfigurator →</button>
            </div>
          </div></div></section>`;

      case 'swiss-grid':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-swiss">
            <div class="swiss-cell"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1" style="text-transform:uppercase;letter-spacing:-0.03em;">${d.headline}</h1><p class="hero-p">${d.sub}</p>${actions}</div>
            <div class="swiss-media-stack">
              <img src="${d.heroImage}" alt="${d.name}" />
              <div class="swiss-specs">
                <div><strong style="display:block;color:var(--text-gold);">0.08 MM</strong>SCHICHT</div>
                <div><strong style="display:block;color:var(--text-gold);">5 FARBEN</strong>PALETTE</div>
                <div><strong style="display:block;color:var(--text-magenta);">7 SEITEN</strong>ECHTES MENÜ</div>
              </div>
            </div>
          </div></div></section>`;

      case 'ceramic-soft':
        return `
          <section class="hero-sec"><div class="wrap hero-ceramic">
            <div><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1">${d.headline}</h1><p class="hero-p">${d.sub}</p>${actions}</div>
            <div class="ceramic-arch"><img src="${d.heroImage}" alt="${d.name}" /></div>
          </div></section>`;

      case 'typo-poster':
        return `
          <section class="hero-sec"><div class="wrap hero-poster">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="poster-giant">FORM <span class="poster-inline-pill"><img src="${d.heroImage}" alt="3D Skulptur" /></span> LICHT<br/><em>&amp; SCHICHT</em></h1>
            <p class="hero-p" style="margin-inline:auto;">${d.sub}</p>
            <div class="hero-btns" style="justify-content:center;"><button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button><button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button></div>
            <div class="marquee-band">PURE WHITE · PEARL WHITE · CHAMPAGNE GOLD · PREMIUM MAGENTA · CARBON BLACK</div>
          </div></section>`;

      case 'mosaic-3':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-mosaic">
            <div class="mosaic-tile">
              <img src="./assets/atelier-showroom.jpg" alt="Atelier Showroom" />
              <div class="mosaic-float s-glass"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1" style="font-size:clamp(1.9rem,3vw,2.7rem);margin:0.45rem 0 0.7rem;">${d.headline}</h1>${actions}</div>
            </div>
            <div class="mosaic-tile"><img src="./assets/product-lamp.jpg" alt="Lichtobjekte" /></div>
            <div class="mosaic-tile"><img src="./assets/product-carbon.jpg" alt="Carbon Edition" /></div>
          </div></div></section>`;

      /* ==================== 20 NEW FLASH & MAKING-OF HEROES (21–40) ==================== */
      case 'flash-curtain':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-lens-frame flash-shimmer">
            <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
            <div class="hero-lens-card s-glass">
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1">${d.headline}</h1>
              <p class="hero-p">${d.sub}</p>
              <div class="cfg-metrics" style="margin-bottom:1.25rem;">
                <div><strong style="color:var(--text-gold);">0.08 mm</strong><span>Feindruck</span></div>
                <div><strong style="color:var(--text-magenta);">Flash</strong><span>Licht-Sweep</span></div>
                <div><strong>5 Farben</strong><span>Kuratiert</span></div>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
              </div>
            </div>
          </div></div></section>`;

      case 'live-printer-hero':
        return `
          <section class="hero-sec"><div class="wrap">
            <div style="margin-bottom:1.4rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:1rem;">
              <div>
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="margin-bottom:0.35rem;font-size:clamp(2.2rem,4.3vw,3.8rem);">${d.headline}</h1>
                <p class="hero-p" style="margin:0;">${d.sub}</p>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="konfigurator">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
              </div>
            </div>
            ${buildLivePrinterMarkup(true)}
          </div></section>`;

      case 'flash-spotlight':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="spotlight-stage" id="hero-spotlight-stage">
              <img src="${d.heroImage}" alt="${d.name}" />
              <div class="spotlight-mask"></div>
              <div class="spotlight-copy">
                <span class="s-eyebrow" style="color:var(--champagne-light);">${d.eyebrow}</span>
                <h1 class="hero-h1" style="color:#ffffff;">${d.headline}</h1>
                <p class="hero-p" style="color:#d6d2c8;">${d.sub}</p>
                <div class="mono" style="margin-bottom:1.25rem;display:inline-flex;align-items:center;gap:0.5rem;padding:0.42rem 0.9rem;border-radius:999px;border:1px solid rgba(200,164,93,0.45);background:rgba(17,18,21,0.72);font-size:0.72rem;color:var(--champagne-light);">✦ Maus oder Finger über die Bühne bewegen</div>
                <div class="hero-btns">
                  <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                  <button type="button" class="s-btn-secondary" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.3);" data-go-page="entstehung">${d.ctaSecondary}</button>
                </div>
              </div>
            </div>
          </div></section>`;

      case 'flash-deck': {
        const deckItems = [
          { img: './assets/hero-sculpture.jpg', title: 'Aura Spiral Vase', tag: '01 · Pearl & Gold', meta: '89,00 €' },
          { img: './assets/making-printer.jpg', title: 'Live 0.08 mm 3D-Druck', tag: '02 · Wie es entsteht', meta: '215 °C Düse' },
          { img: './assets/product-lamp.jpg', title: 'Solis Pleat Leuchte', tag: '03 · Magenta Glow', meta: '149,00 €' },
          { img: './assets/atelier-showroom.jpg', title: 'Mailänder Showroom', tag: '04 · 5 Markenfarben', meta: 'Atelier 2026' },
        ];
        return `
          <section class="hero-sec"><div class="wrap deck-grid">
            <div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1">${d.headline}</h1>
              <p class="hero-p">${d.sub}</p>
              <div style="display:flex;align-items:center;gap:0.55rem;margin-bottom:1.35rem;flex-wrap:wrap;">
                <button type="button" class="icon-pill" id="deck-prev-btn">← Zurück</button>
                <button type="button" class="icon-pill menu-btn" id="deck-next-btn">Nächste Karte →</button>
                <span class="mono" id="deck-counter" style="font-size:0.76rem;color:var(--text-gold);margin-left:0.3rem;">01 / 04</span>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="deck-stack" id="hero-deck-stack">
              ${deckItems.map((it, idx) => `
                <div class="deck-card flash-shimmer" data-deck-idx="${idx}">
                  <img src="${it.img}" alt="${it.title}" />
                  <div class="deck-card-cap">
                    <div><span class="mono" style="font-size:0.66rem;color:var(--text-gold);display:block;">${it.tag}</span><strong>${it.title}</strong></div>
                    <span class="mono" style="font-size:0.78rem;color:var(--text-magenta);font-weight:600;">${it.meta}</span>
                  </div>
                </div>`).join('')}
            </div>
          </div></section>`;
      }

      case 'flash-cinema':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-lens-frame flash-shimmer" id="hero-cinema-frame">
            <img src="./assets/making-printer.jpg" alt="${d.name}" id="cinema-bg-img" /><div class="veil"></div>
            <div class="hero-lens-card s-glass">
              <span class="s-eyebrow" id="cinema-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1">${d.headline}</h1>
              <p class="hero-p" id="cinema-sub">${d.sub}</p>
              <div class="cat-pills" id="cinema-scenes" style="margin-bottom:1.3rem;">
                <button type="button" class="cat-pill" data-c-img="./assets/making-cad.jpg" data-c-eye="Szene 01 · Parametrisches CAD" data-c-sub="Jede Skulptur beginnt als mathematisch perfekte 3D-Geometrie auf dem Atelier-Tablet.">01 Entwurf</button>
                <button type="button" class="cat-pill is-active" data-c-img="./assets/making-printer.jpg" data-c-eye="Szene 02 · 0.08 mm 3D-Druck" data-c-sub="Schicht für Schicht legt die Messingdüse das seidenmatte Pearl-White-Filament ohne Z-Naht.">02 3D-Druck</button>
                <button type="button" class="cat-pill" data-c-img="./assets/atelier-showroom.jpg" data-c-eye="Szene 03 · Showroom &amp; Finish" data-c-sub="Nach Handfinish und Champagne-Gold-Veredelung bereit für außergewöhnliche Wohnräume.">03 Showroom</button>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
              </div>
            </div>
          </div></div></section>`;

      case 'story-5steps':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
            <div class="hero-split-copy" style="gap:1rem;">
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2rem,3.6vw,3.2rem);margin:0;">${d.headline}</h1>
              <p class="hero-p" style="margin:0;">${d.sub}</p>
              <div style="display:grid;gap:0.42rem;" id="story5-buttons">
                <button type="button" class="mega-nav-item is-active" style="border-color:var(--border-gold);background:var(--champagne-soft);" data-s5="0"><span>01 · Parametrischer CAD-Entwurf</span><span class="mono" style="color:var(--text-gold);">45 Min</span></button>
                <button type="button" class="mega-nav-item" data-s5="1"><span>02 · 0.08 mm Spiral-Slicing</span><span class="mono" style="color:var(--text-gold);">3.000 Layer</span></button>
                <button type="button" class="mega-nav-item" data-s5="2"><span>03 · Klimatisierter 3D-Druck</span><span class="mono" style="color:var(--text-gold);">6h 40m</span></button>
                <button type="button" class="mega-nav-item" data-s5="3"><span>04 · Handfinish &amp; Champagne Gold</span><span class="mono" style="color:var(--text-gold);">Handarbeit</span></button>
                <button type="button" class="mega-nav-item" data-s5="4"><span>05 · Siegel &amp; Pearl-Box Versand</span><span class="mono" style="color:var(--text-gold);">Zertifikat</span></button>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="entstehung">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="hero-split-media" style="display:flex;flex-direction:column;justify-content:flex-end;padding:1.4rem;">
              <img src="./assets/making-cad.jpg" alt="Making-of Phase" id="story5-img" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;" />
              <div class="s-glass" style="position:relative;z-index:2;border-radius:20px;padding:1.15rem 1.3rem;">
                <span class="mono" id="story5-badge" style="font-size:0.7rem;color:var(--text-gold);">PHASE 01 / 05 · PARAMETRISCHES CAD</span>
                <strong id="story5-title" style="display:block;font-size:1.15rem;margin:0.25rem 0;">Mathematische Spiral-Geometrie</strong>
                <p id="story5-desc" style="margin:0;font-size:0.83rem;color:var(--text-muted);">Jede Flutungs-Welle wird auf 0,1 mm Wandstärke berechnet, damit Licht seidenweich über Pearl White gleitet.</p>
              </div>
            </div>
          </div></div></section>`;

      case 'cad-reveal':
        return `
          <section class="hero-sec"><div class="wrap" style="display:grid;gap:1.5rem;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:1rem;">
              <div>
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="margin-bottom:0.35rem;font-size:clamp(2.2rem,4.3vw,3.7rem);">${d.headline}</h1>
                <p class="hero-p" style="margin:0;">${d.sub}</p>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="konfigurator">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="shop">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="cad-reveal-box" data-cad-reveal style="--cad-split:50%;">
              <div class="cad-reveal-layer"><img src="./assets/hero-sculpture.jpg" alt="Fertige 3D-Skulptur" /></div>
              <div class="cad-reveal-layer cad-reveal-top"><img src="./assets/making-cad.jpg" alt="Digitaler CAD-Entwurf" /></div>
              <span class="cad-reveal-tag" style="left:1rem;">01 · CAD-ENTWURF (TABLET)</span>
              <span class="cad-reveal-tag" style="right:1rem;">02 · GEDRUCKTES ORIGINAL (0.08 MM)</span>
              <div class="cad-reveal-line"><div class="cad-reveal-knob">↔</div></div>
              <input type="range" class="cad-reveal-input" min="8" max="92" value="50" aria-label="CAD und Original vergleichen" />
            </div>
          </div></section>`;

      case 'studio-behind':
        return `
          <section class="hero-sec"><div class="wrap" style="display:grid;gap:1.25rem;">
            <div class="hero-lens-frame flash-shimmer" style="min-height:470px;">
              <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
              <div class="hero-lens-card s-glass">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="font-size:clamp(2.1rem,3.9vw,3.4rem);">${d.headline}</h1>
                <p class="hero-p">${d.sub}</p>
                <div class="hero-btns">
                  <button type="button" class="s-btn-primary" data-go-page="entstehung">${d.ctaPrimary}</button>
                  <button type="button" class="s-btn-secondary" data-go-page="shop">${d.ctaSecondary}</button>
                </div>
              </div>
            </div>
            <div class="shop-grid">
              <div class="s-glass" style="border-radius:20px;padding:1.15rem 1.3rem;"><span class="s-eyebrow">Live Extrusion</span><strong class="mono" style="display:block;font-size:1.45rem;color:var(--text-gold);margin-top:0.25rem;">215 °C · Aktiv</strong><span style="font-size:0.8rem;color:var(--text-muted);">Präzisions-Messingdüse · Bambu X1E</span></div>
              <div class="s-glass" style="border-radius:20px;padding:1.15rem 1.3rem;"><span class="s-eyebrow">Schichthöhe</span><strong class="mono" style="display:block;font-size:1.45rem;color:var(--text-magenta);margin-top:0.25rem;">0.08 mm</strong><span style="font-size:0.8rem;color:var(--text-muted);">Nahtloser Spiral-Vasenpfad</span></div>
              <div class="s-glass" style="border-radius:20px;padding:1.15rem 1.3rem;"><span class="s-eyebrow">Druckdauer</span><strong class="mono" style="display:block;font-size:1.45rem;margin-top:0.25rem;">6h 40m</strong><span style="font-size:0.8rem;color:var(--text-muted);">3.000 Mikroschichten · Aura Vase</span></div>
            </div>
          </div></section>`;

      case 'loupe-hero':
        return `
          <section class="hero-sec"><div class="wrap two-col" style="align-items:center;">
            <div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1">${d.headline}</h1>
              <p class="hero-p">${d.sub}</p>
              <div class="cfg-metrics" style="margin-bottom:1.35rem;">
                <div><strong style="color:var(--text-gold);">2.8×</strong><span>Glas-Lupe</span></div>
                <div><strong style="color:var(--text-magenta);">0.08 mm</strong><span>Schichthöhe</span></div>
                <div><strong>0 Nähte</strong><span>Spiralpfad</span></div>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="atelier">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="shop">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="loupe-box" id="hero-loupe-box" style="min-height:450px;">
              <img src="${d.heroImage}" alt="0.08 mm Makro-Qualität" />
              <div class="loupe-glass" id="hero-loupe-glass"></div>
              <span class="prod-sku" style="bottom:1rem;top:auto;">2.8× Makro-Lupe · Maus oder Finger bewegen</span>
            </div>
          </div></section>`;

      case 'alchemy-hero':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
            <div class="hero-split-copy" style="gap:1rem;">
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="margin:0;font-size:clamp(2.1rem,3.6vw,3.2rem);">${d.headline}</h1>
              <p class="hero-p" style="margin:0;">${d.sub}</p>
              <div class="cat-pills" id="alchemy-pills">
                <button type="button" class="cat-pill" data-alch="pure">Pure White</button>
                <button type="button" class="cat-pill is-active" data-alch="pearl">Pearl White</button>
                <button type="button" class="cat-pill" data-alch="gold">Champagne Gold</button>
                <button type="button" class="cat-pill" data-alch="magenta">Premium Magenta</button>
                <button type="button" class="cat-pill" data-alch="carbon">Carbon Black</button>
              </div>
              <div class="cfg-metrics">
                <div><strong id="alch-temp" style="color:var(--text-gold);">215 °C</strong><span>Düse</span></div>
                <div><strong id="alch-gloss" style="color:var(--text-magenta);">Seidenmatt</strong><span>Finish</span></div>
                <div><strong id="alch-mat">PLA Silk</strong><span>Polymer</span></div>
              </div>
              <p id="alch-desc" style="margin:0;font-size:0.86rem;color:var(--text-muted);"><strong>Pearl White Silk:</strong> Sanfter Porzellan-Perlmutt-Schimmer — der Signature-Ton für unsere Aura Vasen.</p>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="hero-split-media flash-shimmer"><img src="${d.heroImage}" alt="${d.name}" /></div>
          </div></div></section>`;

      case 'flash-runway': {
        const p0 = PRODUCTS[0];
        return `
          <section class="hero-sec"><div class="wrap two-col" style="align-items:center;">
            <div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1">${d.headline}</h1>
              <p class="hero-p">${d.sub}</p>
              <div style="display:flex;align-items:center;gap:0.55rem;margin-bottom:1.35rem;flex-wrap:wrap;">
                <button type="button" class="icon-pill" id="runway-prev">← Vorheriges</button>
                <button type="button" class="icon-pill menu-btn" id="runway-next">Nächstes Objekt →</button>
                <span class="mono" id="runway-idx" style="font-size:0.76rem;color:var(--text-gold);">01 / ${String(PRODUCTS.length).padStart(2, '0')}</span>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button>
              </div>
            </div>
            <article class="prod-card s-glass flash-shimmer" id="runway-card">
              <div class="prod-media" id="runway-media" style="aspect-ratio:4/3.1;">
                <img src="${p0.img}" alt="${p0.name}" id="runway-img" />
                <span class="prod-sku" id="runway-sku">${p0.sku}</span>
                <span class="prod-qv-badge">Schnellansicht</span>
              </div>
              <div class="prod-body">
                <div>
                  <span class="mono" id="runway-cat" style="font-size:0.7rem;color:var(--text-gold);text-transform:uppercase;">${p0.category} · ${p0.spec}</span>
                  <h3 id="runway-name" style="font-size:1.7rem;margin:0.2rem 0;">${p0.name}</h3>
                  <div class="prod-meta" id="runway-fin">${p0.finish}</div>
                </div>
                <div class="prod-foot">
                  <span class="prod-price" id="runway-price">${fmtEuro(p0.price)}</span>
                  <button type="button" class="s-btn-primary" style="padding:0.55rem 1.15rem;font-size:0.8rem;" id="runway-add">+ Warenkorb</button>
                </div>
              </div>
            </article>
          </div></section>`;
      }

      case 'wedding-engrave':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
            <div class="hero-split-copy" style="gap:1rem;">
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="margin:0;font-size:clamp(2.1rem,3.6vw,3.3rem);">${d.headline}</h1>
              <p class="hero-p" style="margin:0;">${d.sub}</p>
              <div class="engrave-plaque" id="hero-engrave-out" style="min-height:118px;">Anna &amp; Lukas · 12.09.2026</div>
              <input type="text" id="hero-engrave-in" class="contact-field" maxlength="30" value="Anna & Lukas · 12.09.2026" aria-label="Wunschgravur testen" placeholder="Name oder Datum eingeben…" />
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="hero-split-media flash-shimmer"><img src="${d.heroImage}" alt="${d.name}" /></div>
          </div></div></section>`;

      case 'light-dimmer':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="dimmer-box" id="hero-dimmer-box" style="--dim-bright:0.74;--dim-contrast:1.2;--dim-sat:1.28;--dim-glow:0.42;">
              <div class="hero-split-copy is-carbon-panel" style="gap:1.1rem;">
                <span class="s-eyebrow" style="color:var(--champagne-light);">${d.eyebrow}</span>
                <h1 class="hero-h1" style="margin:0;color:#ffffff;">${d.headline}</h1>
                <p class="hero-p" style="margin:0;">${d.sub}</p>
                <div class="cfg-slider" style="padding:1rem;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(200,164,93,0.34);">
                  <label style="color:#ffffff;"><span>Raumlicht dimmen</span><span class="mono" id="dimmer-label" style="color:var(--champagne-light);">Abendlicht · 32%</span></label>
                  <input type="range" id="hero-dimmer-range" min="15" max="100" value="32" />
                </div>
                <div class="hero-btns">
                  <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                  <button type="button" class="s-btn-secondary" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.3);" data-go-page="entstehung">${d.ctaSecondary}</button>
                </div>
              </div>
              <div class="dimmer-media">
                <img src="${d.heroImage}" alt="Solis Tischleuchte" />
                <div class="dimmer-glow"></div>
              </div>
            </div>
          </div></section>`;

      case 'carbon-tech':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-swiss flash-shimmer">
            <div class="swiss-cell" style="background:var(--carbon-black);color:#ffffff;">
              <span class="s-eyebrow" style="color:var(--champagne-light);">${d.eyebrow}</span>
              <h1 class="hero-h1" style="text-transform:uppercase;letter-spacing:-0.03em;color:#ffffff;">${d.headline}</h1>
              <p class="hero-p" style="color:#c8c5bd;">${d.sub}</p>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" style="background:rgba(255,255,255,0.08);color:#fff;border-color:rgba(200,164,93,0.45);" data-go-page="konfigurator">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="swiss-media-stack">
              <img src="${d.heroImage}" alt="${d.name}" />
              <div class="swiss-specs">
                <div><strong style="display:block;color:var(--text-gold);">260 °C</strong>PA-CF DÜSE</div>
                <div><strong style="display:block;color:var(--text-magenta);">±0.05 MM</strong>TOLERANZ</div>
                <div><strong style="display:block;color:var(--text-gold);">100%</strong>FORMSTABIL</div>
              </div>
            </div>
          </div></div></section>`;

      case 'flash-drop':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box flash-shimmer">
            <div class="hero-split-copy is-carbon-panel" style="gap:1rem;">
              <span class="s-eyebrow" style="color:var(--champagne-light);">${d.eyebrow}</span>
              <h1 class="hero-h1" style="margin:0;color:#ffffff;">${d.headline}</h1>
              <p class="hero-p" style="margin:0;">${d.sub}</p>
              <div style="padding:1rem 1.15rem;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(200,164,93,0.45);">
                <span class="mono" style="font-size:0.68rem;color:var(--champagne-light);display:block;margin-bottom:0.35rem;">NÄCHSTER ATELIER-DROP SCHLIESST IN</span>
                <strong class="mono" id="hero-drop-timer" style="font-size:clamp(1.25rem,2.4vw,1.8rem);letter-spacing:0.08em;color:#ffffff;">02T : 14H : 38M : 45S</strong>
                <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:#c8c5bd;margin-top:0.55rem;"><span>Noch 14 / 50 Stück verfügbar</span><span style="color:var(--magenta-luminous);">72% reserviert</span></div>
                <div class="ops-bar" style="margin-top:0.35rem;"><i style="width:72%;"></i></div>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-quick-add="velvet-ribbon">${d.ctaPrimary} (179 €)</button>
                <button type="button" class="s-btn-secondary" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.3);" data-go-page="shop">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
          </div></div></section>`;

      case 'orbital-ring':
        return `
          <section class="hero-sec"><div class="wrap orbital-box">
            <div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1">${d.headline}</h1>
              <p class="hero-p">${d.sub}</p>
              <div class="s-glass" style="border-radius:18px;padding:1rem 1.2rem;margin-bottom:1.3rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
                <div><span class="mono" id="orb-sub" style="font-size:0.7rem;color:var(--text-gold);">ORBIT 01 · PEARL &amp; GOLD</span><strong id="orb-title" style="display:block;font-size:1.15rem;">Aura Spiral Vase</strong></div>
                <strong class="mono" id="orb-price" style="color:var(--text-magenta);font-size:1.05rem;">89,00 €</strong>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
              </div>
            </div>
            <div class="orbital-stage s-glass" style="padding:1.6rem;">
              <div class="orbital-ring-line"></div>
              <div style="display:flex;flex-direction:column;align-items:center;gap:1.1rem;position:relative;z-index:2;">
                <div class="orbital-center flash-shimmer"><img src="./assets/hero-sculpture.jpg" alt="Orbital Fokus" id="orbital-center-img" /></div>
                <div class="orbital-nodes" id="orbital-nodes">
                  <button type="button" class="cat-pill is-active" data-orb="./assets/hero-sculpture.jpg|Aura Spiral Vase|ORBIT 01 · PEARL & GOLD|89,00 €">Aura Vase</button>
                  <button type="button" class="cat-pill" data-orb="./assets/product-lamp.jpg|Solis Pleat Leuchte|ORBIT 02 · MAGENTA CORE|149,00 €">Solis Licht</button>
                  <button type="button" class="cat-pill" data-orb="./assets/product-carbon.jpg|Noir Cellular Bowl|ORBIT 03 · CARBON PA-CF|119,00 €">Noir Bowl</button>
                  <button type="button" class="cat-pill" data-orb="./assets/product-magenta.jpg|Velvet Ribbon N°01|ORBIT 04 · MAGENTA EDITION|179,00 €">Velvet Ribbon</button>
                  <button type="button" class="cat-pill" data-orb="./assets/making-printer.jpg|Live 0.08 mm Druck|ORBIT 05 · WIE ES ENTSTEHT|215 °C Düse">3D-Drucker</button>
                </div>
              </div>
            </div>
          </div></section>`;

      case 'brutalist-flash':
        return `
          <section class="hero-sec"><div class="wrap" style="display:grid;gap:1.25rem;">
            <div class="hero-split-box flash-shimmer" style="border-width:2px;border-color:var(--text-main);">
              <div class="hero-split-copy" style="justify-content:space-between;">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="font-size:clamp(3.2rem,6.8vw,6rem);line-height:0.9;margin:0.8rem 0;">${d.headline}</h1>
                <div>
                  <p class="hero-p" style="margin-bottom:1.15rem;">${d.sub}</p>
                  <div class="hero-btns">
                    <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                    <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
                  </div>
                </div>
              </div>
              <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);height:14px;border-radius:999px;overflow:hidden;border:1px solid var(--border-line);">
              <span style="background:#FFFFFF;" title="Pure White"></span>
              <span style="background:#F6F4EF;" title="Pearl White"></span>
              <span style="background:#C8A45D;" title="Champagne Gold"></span>
              <span style="background:#B8155E;" title="Premium Magenta"></span>
              <span style="background:#111215;" title="Carbon Black"></span>
            </div>
          </div></section>`;

      case 'flip-book':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
            <div class="hero-split-media flash-shimmer"><img src="./assets/making-cad.jpg" alt="Lookbook Kapitel" id="book-img" /></div>
            <div class="hero-split-copy" style="gap:1rem;">
              <span class="s-eyebrow" id="book-chap">Kapitel I · Parametrische Form</span>
              <h1 class="hero-h1" style="margin:0;font-size:clamp(2.1rem,3.6vw,3.2rem);" id="book-title">${d.headline}</h1>
              <p class="hero-p" style="margin:0;" id="book-text">${d.sub}</p>
              <div class="cat-pills" id="book-tabs">
                <button type="button" class="cat-pill is-active" data-book="0">I · Form</button>
                <button type="button" class="cat-pill" data-book="1">II · Druck</button>
                <button type="button" class="cat-pill" data-book="2">III · Licht</button>
                <button type="button" class="cat-pill" data-book="3">IV · Finish</button>
              </div>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
              </div>
            </div>
          </div></div></section>`;

      case 'vision-depth':
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-double-frame flash-shimmer" style="min-height:570px;">
            <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
            <div class="double-card s-glass">
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2.2rem,4vw,3.6rem);">${d.headline}</h1>
              <p class="hero-p">${d.sub}</p>
              <div class="hero-btns">
                <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                <button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button>
              </div>
            </div>
            <div style="position:relative;z-index:2;display:grid;gap:0.9rem;">
              <div class="s-glass" style="border-radius:20px;padding:1.1rem 1.25rem;">
                <div class="mono" style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-gold);margin-bottom:0.35rem;"><span>LIVE DRUCKER · ATELIER 01</span><span>78%</span></div>
                <strong style="display:block;font-size:0.96rem;margin-bottom:0.45rem;">Aura Spiral Vase · 0.08 mm</strong>
                <div class="ops-bar"><i style="width:78%;"></i></div>
              </div>
              <div class="s-glass" style="border-radius:20px;padding:1rem;display:grid;grid-template-columns:68px 1fr auto;gap:0.8rem;align-items:center;">
                <img src="./assets/hero-sculpture.jpg" alt="Aura Vase" style="width:68px;height:68px;border-radius:12px;object-fit:cover;" />
                <div><strong style="display:block;font-size:0.92rem;">Aura Spiral Vase</strong><span class="mono" style="font-size:0.76rem;color:var(--text-magenta);">89,00 €</span></div>
                <button type="button" class="btn-add" data-quick-add="aura-vase">+ Korb</button>
              </div>
            </div>
          </div></div></section>`;

      case 'masterpiece-40':
        return `
          <section class="hero-sec"><div class="wrap" style="display:grid;gap:1.5rem;">
            <div class="s-glass flash-shimmer" style="border-radius:var(--card-radius);padding:clamp(1.6rem,3.6vw,2.7rem);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:1.4rem;">
              <div style="max-width:680px;">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="margin-bottom:0.65rem;font-size:clamp(2.2rem,4.5vw,3.9rem);">${d.headline}</h1>
                <p class="hero-p" style="margin:0;">${d.sub}</p>
              </div>
              <div style="display:grid;gap:0.75rem;">
                <div class="hero-btns">
                  <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
                  <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
                </div>
                <div class="cat-pills">
                  <button type="button" class="cat-pill" data-go-page="konfigurator">3D-Studio</button>
                  <button type="button" class="cat-pill" data-go-page="atelier">Makro-Lupe</button>
                  <button type="button" class="cat-pill" data-go-page="studio">Warenverwaltung</button>
                  <button type="button" class="cat-pill" data-go-page="kontakt">Kontakt</button>
                </div>
              </div>
            </div>
            ${buildLivePrinterMarkup(true)}
          </div></section>`;

      default:
        return `
          <section class="hero-sec"><div class="wrap"><div class="hero-lens-frame">
            <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
            <div class="hero-lens-card s-glass"><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1">${d.headline}</h1><p class="hero-p">${d.sub}</p>${actions}</div>
          </div></div></section>`;
    }
  }

  /* Reusable Live 3D Vase Configurator Markup */
  function buildConfiguratorMarkup() {
    return `
      <div class="config-box s-glass">
        <div class="config-canvas-col" id="site-vase-wrap">
          <canvas id="site-vase-canvas" width="540" height="410"></canvas>
          <span class="prod-sku" style="left:1rem;top:1rem;">3D Live-Vorschau · Ziehen zum Drehen</span>
        </div>
        <div class="config-controls-col">
          <div style="display:grid;gap:0.9rem;">
            <div>
              <span class="s-eyebrow">3D-Studio · Echtzeit</span>
              <h3 style="margin:0.3rem 0 0;font-family:var(--site-display-font);font-size:1.85rem;">Aura Vase konfigurieren</h3>
            </div>
            <div class="cfg-slider"><label><span>Höhe</span><span class="mono" id="sv-h-out">240 mm</span></label><input type="range" min="140" max="320" value="240" id="sv-h" /></div>
            <div class="cfg-slider"><label><span>Spiral-Twist</span><span class="mono" id="sv-t-out">125°</span></label><input type="range" min="0" max="240" value="125" id="sv-t" /></div>
            <div class="cfg-slider"><label><span>Rippenanzahl</span><span class="mono" id="sv-r-out">14</span></label><input type="range" min="6" max="24" value="14" id="sv-r" /></div>
            <div>
              <span style="font-size:0.78rem;font-weight:500;">Filament-Farbe (deine 5 Markenfarben):</span>
              <div class="swatch-row" id="sv-swatches">
                <button type="button" class="swatch-dot" style="background:#FFFFFF;" data-sv-c="pure" title="Pure White"></button>
                <button type="button" class="swatch-dot is-active" style="background:#F6F4EF;" data-sv-c="pearl" title="Pearl White"></button>
                <button type="button" class="swatch-dot" style="background:#C8A45D;" data-sv-c="gold" title="Champagne Gold"></button>
                <button type="button" class="swatch-dot" style="background:#B8155E;" data-sv-c="magenta" title="Premium Magenta"></button>
                <button type="button" class="swatch-dot" style="background:#111215;" data-sv-c="carbon" title="Carbon Black"></button>
              </div>
            </div>
          </div>
          <div class="cfg-metrics">
            <div><strong id="sv-weight">200 g</strong><span>Filament</span></div>
            <div><strong id="sv-time">7h 00m</strong><span>Druckzeit</span></div>
            <div><strong id="sv-price" style="color:var(--text-magenta);">99 €</strong><span>Atelier-Preis</span></div>
          </div>
          <button type="button" class="s-btn-primary" id="sv-add-btn">Konfiguration in den Warenkorb</button>
        </div>
      </div>`;
  }

  /* Reusable Live 3D-Printer Extrusion Simulation Markup */
  function buildLivePrinterMarkup(inHero) {
    return `
      <div class="printer-sim-box s-glass">
        <div class="printer-sim-stage">
          <div class="printer-hud">
            <span id="pr-hud-layer">SCHICHT 001 / 140 · 0.08 MM</span>
            <span id="pr-hud-temp">DÜSE 215 °C · AKTIV</span>
          </div>
          <canvas id="live-printer-canvas" width="540" height="370"></canvas>
        </div>
        <div class="printer-sim-panel">
          <div style="display:grid;gap:0.9rem;">
            <div>
              <span class="s-eyebrow">Live 3D-Druck Simulation · Echtzeit</span>
              <h3 style="margin:0.3rem 0 0.35rem;font-family:var(--site-display-font);font-size:1.75rem;">Schicht für Schicht im Atelier</h3>
              <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Beobachte den Druckkopf live beim Aufbau der geriffelten <em>Aura Spiral Vase</em> und wechsle jederzeit die Filament-Farbe:</p>
            </div>
            <div>
              <span style="font-size:0.78rem;font-weight:600;">Filament live wechseln: <span id="pr-color-name" style="color:var(--text-gold);">Pearl White Silk</span></span>
              <div class="swatch-row" id="pr-swatches">
                <button type="button" class="swatch-dot" style="background:#FFFFFF;" data-pr-c="pure" title="Pure White"></button>
                <button type="button" class="swatch-dot is-active" style="background:#F6F4EF;" data-pr-c="pearl" title="Pearl White"></button>
                <button type="button" class="swatch-dot" style="background:#C8A45D;" data-pr-c="gold" title="Champagne Gold"></button>
                <button type="button" class="swatch-dot" style="background:#B8155E;" data-pr-c="magenta" title="Premium Magenta"></button>
                <button type="button" class="swatch-dot" style="background:#111215;" data-pr-c="carbon" title="Carbon Black"></button>
              </div>
            </div>
            <div>
              <div class="mono" style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:0.35rem;">
                <span id="pr-status-label">Spiral-Extrusion läuft…</span>
                <strong id="pr-pct-label" style="color:var(--text-magenta);">0%</strong>
              </div>
              <div class="ops-bar"><i id="pr-progress-bar" style="width:0%;"></i></div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
              <button type="button" class="icon-pill" id="pr-toggle-btn">⏸ Pause</button>
              <button type="button" class="icon-pill" id="pr-speed-btn">⚡ Tempo: 1×</button>
              <button type="button" class="icon-pill" id="pr-reset-btn">↺ Neu drucken</button>
            </div>
          </div>
          <div style="display:grid;gap:0.75rem;">
            <div class="cfg-metrics">
              <div><strong id="pr-m-layer">001</strong><span>Schicht</span></div>
              <div><strong id="pr-m-temp" style="color:var(--text-gold);">215 °C</strong><span>Düse</span></div>
              <div><strong style="color:var(--text-magenta);">0.08 mm</strong><span>Auflösung</span></div>
            </div>
            ${inHero
              ? `<button type="button" class="s-btn-primary" data-go-page="entstehung">Ganze Making-of Seite öffnen →</button>`
              : `<button type="button" class="s-btn-primary" data-go-page="konfigurator">Dieses Objekt in 3D konfigurieren →</button>`}
          </div>
        </div>
      </div>`;
  }

  /* ==========================================================================
     7 REAL DEDICATED SUBPAGES PER WEBSITE (NO Anchor Scroll Jumps!)
     ========================================================================== */

  function buildHomeView(d) {
    return `
      <div class="page-view">
        ${buildHero(d)}

        <!-- Featured Highlights Trio -->
        <section class="page-sec"><div class="wrap">
          <div class="sec-head">
            <div><span class="s-eyebrow">Ausgewählte Stücke</span><h2>Bestseller 2026</h2></div>
            <button type="button" class="s-btn-secondary" data-go-page="shop">Alle 6 Objekte im Online-Shop →</button>
          </div>
          <div class="shop-grid">
            ${PRODUCTS.slice(0, 3).map((p) => `
              <article class="prod-card s-glass">
                <div class="prod-media" data-qv-id="${p.id}">
                  <img src="${p.img}" alt="${p.name}" loading="lazy" />
                  <span class="prod-sku">${p.sku}</span>
                  <span class="prod-qv-badge">Schnellansicht</span>
                </div>
                <div class="prod-body">
                  <div>
                    <span class="mono" style="font-size:0.68rem;color:var(--text-gold);text-transform:uppercase;">${p.category} · ${p.spec}</span>
                    <h3>${p.name}</h3>
                    <div class="prod-meta">${p.finish}</div>
                  </div>
                  <div class="prod-foot">
                    <span class="prod-price">${fmtEuro(p.price)}</span>
                    <button type="button" class="btn-add" data-quick-add="${p.id}">+ Warenkorb</button>
                  </div>
                </div>
              </article>`).join('')}
          </div>
        </div></section>

        <!-- Real Multi-Page Portal Cards -->
        <section class="page-sec"><div class="wrap">
          <div class="sec-head">
            <div><span class="s-eyebrow">Bereiche entdecken · Echtes 7-Seiten-Menü</span><h2>Mehr als ein Shop — dein 3D-Atelier</h2></div>
          </div>
          <div class="two-col">
            <article class="prod-card s-glass" style="padding:1.5rem;justify-content:space-between;gap:1rem;">
              <div><span class="s-eyebrow">Seite 03</span><h3 style="margin:0.5rem 0;font-family:var(--site-display-font);font-size:1.7rem;">Live 3D-Konfigurator</h3><p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Eigene Vase in 3D drehen, Bodengravur gestalten oder STL/3MF-Datei direkt kalkulieren.</p></div>
              <button type="button" class="s-btn-secondary" data-go-page="konfigurator">3D-Konfigurator öffnen →</button>
            </article>
            <article class="prod-card s-glass" style="padding:1.5rem;justify-content:space-between;gap:1rem;border-color:var(--border-gold);">
              <div><span class="s-eyebrow">Seite 04 · Neu</span><h3 style="margin:0.5rem 0;font-family:var(--site-display-font);font-size:1.7rem;">Wie es entsteht (Live-Druck)</h3><p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Animierte 3D-Drucker-Simulation, CAD-Vergleichs-Slider, 5 Phasen &amp; 3 echte Praxis-Beispiele.</p></div>
              <button type="button" class="s-btn-primary" data-go-page="entstehung">Entstehung ansehen →</button>
            </article>
            <article class="prod-card s-glass" style="padding:1.5rem;justify-content:space-between;gap:1rem;">
              <div><span class="s-eyebrow">Seite 05</span><h3 style="margin:0.5rem 0;font-family:var(--site-display-font);font-size:1.7rem;">Atelier &amp; Makro-Lupe</h3><p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Inspektiere 0,08 mm Schichtlinien mit 2,8× Lupe und vergleiche alle 5 Marken-Filamente.</p></div>
              <button type="button" class="s-btn-secondary" data-go-page="atelier">Atelier entdecken →</button>
            </article>
            <article class="prod-card s-glass" style="padding:1.5rem;justify-content:space-between;gap:1rem;">
              <div><span class="s-eyebrow">Seite 06</span><h3 style="margin:0.5rem 0;font-family:var(--site-display-font);font-size:1.7rem;">Warenverwaltung &amp; Ops</h3><p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Live Filament-Spulen-Lager, Drucker-Flotten-Status &amp; interaktives Auftrags-Kanban.</p></div>
              <button type="button" class="s-btn-secondary" data-go-page="studio">Warenverwaltung öffnen →</button>
            </article>
          </div>
        </div></section>

        <!-- Signature Showcase Band (V2: Brushed Champagne Gold in Light Mode / Carbon Black in Dark Mode) -->
        <section class="page-sec"><div class="wrap">
          ${IS_V2 ? `
          <div class="v2-signature-band">
            <div>
              <div style="color:var(--text-gold);letter-spacing:0.2em;font-size:0.9rem;">★★★★★</div>
              <blockquote>„Das Zusammenspiel aus Liquid Glass, warmem Champagne Gold, Pearl White und Premium Magenta wirkt wie eine internationale 2026 Design-Galerie.“</blockquote>
              <div class="mono" style="margin-top:1rem;font-size:0.74rem;color:var(--text-gold);">CLARA V. · INNENARCHITEKTIN · VERIFIZIERTER KAUF</div>
            </div>
            <div class="v2-sig-card">
              <span class="s-eyebrow">Maßanfertigung?</span>
              <h3 style="margin:0.45rem 0;font-family:var(--site-display-font);font-size:1.65rem;">Projekt mit Jenny planen</h3>
              <p style="margin:0 0 1rem;font-size:0.84rem;color:var(--text-muted);">Hochzeitsdeko, Hotel-Ausstattung oder individuelle Kleinserie in Gold, Weiß, Magenta oder Carbon.</p>
              <button type="button" class="s-btn-primary" data-go-page="kontakt">Zur Kontaktseite →</button>
            </div>
          </div>` : `
          <div class="carbon-band">
            <div>
              <div style="color:var(--champagne-light);letter-spacing:0.2em;font-size:0.9rem;">★★★★★</div>
              <blockquote>„Man vergisst sofort, dass diese Skulpturen 3D-gedruckt sind — das Pearl-Finish mit Champagne Gold wirkt wie aus einer Mailänder Designgalerie.“</blockquote>
              <div class="mono" style="margin-top:1rem;font-size:0.74rem;color:var(--champagne-light);">CLARA V. · INNENARCHITEKTIN · VERIFIZIERTER KAUF</div>
            </div>
            <div style="padding:1.45rem;border-radius:20px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
              <span class="s-eyebrow" style="color:var(--champagne-light);">Maßanfertigung?</span>
              <h3 style="margin:0.45rem 0;font-family:var(--site-display-font);font-size:1.65rem;">Projekt mit Jenny planen</h3>
              <p style="margin:0 0 1rem;font-size:0.84rem;color:#c8c5bd;">Hochzeitsdeko, Hotel-Ausstattung oder individuelle Kleinserie in deinen 5 Wunschfarben.</p>
              <button type="button" class="s-btn-primary" data-go-page="kontakt">Zur Kontaktseite →</button>
            </div>
          </div>`}
        </div></section>
      </div>`;
  }

  function buildShopView() {
    let list = PRODUCTS.filter((p) => {
      const catOk = shopCategory === 'all' || p.category === shopCategory;
      const qOk = !shopQuery || p.name.toLowerCase().includes(shopQuery) || p.finish.toLowerCase().includes(shopQuery);
      return catOk && qOk;
    });
    if (shopSort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (shopSort === 'desc') list = [...list].sort((a, b) => b.price - a.price);

    return `
      <div class="page-view">
        <section class="subpage-hero"><div class="wrap subpage-hero-inner">
          <div>
            <div class="breadcrumb"><button type="button" data-go-page="home">Startseite</button><span>/</span><span>Online-Shop</span></div>
            <span class="s-eyebrow">Seite 02 · Kuratierter Online-Shop</span>
            <h1 class="hero-h1" style="margin:0.45rem 0 0;font-size:clamp(2.2rem,4.2vw,3.8rem);">3D-Kollektion <em>2026</em></h1>
          </div>
          <p class="hero-p" style="margin:0;max-width:44ch;font-size:0.9rem;">Klicke auf ein Produktfoto für die 2026 Schnellansicht mit 5-Farben-Finish &amp; optionaler Bodengravur.</p>
        </div></section>

        <section class="wrap" style="padding-bottom:4rem;">
          <div class="shop-toolbar s-glass">
            <div class="cat-pills" id="shop-cat-pills">
              ${['all', 'Vasen', 'Lichtobjekte', 'Kunstobjekte', 'Carbon Edition', 'Material-Set'].map((c) => `
                <button type="button" class="cat-pill ${shopCategory === c ? 'is-active' : ''}" data-scat="${c}">${c === 'all' ? 'Alle (6)' : c}</button>`).join('')}
            </div>
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
              <input type="search" class="shop-search" id="shop-search-input" value="${shopQuery}" placeholder="Objekt oder Farbe suchen…" />
              <select class="shop-search" style="min-width:165px;" id="shop-sort-select" aria-label="Sortierung">
                <option value="featured" ${shopSort === 'featured' ? 'selected' : ''}>Empfohlen</option>
                <option value="asc" ${shopSort === 'asc' ? 'selected' : ''}>Preis: aufsteigend</option>
                <option value="desc" ${shopSort === 'desc' ? 'selected' : ''}>Preis: absteigend</option>
              </select>
            </div>
          </div>

          <div class="shop-grid" id="shop-grid">
            ${list.map((p) => `
              <article class="prod-card s-glass">
                <div class="prod-media" data-qv-id="${p.id}">
                  <img src="${p.img}" alt="${p.name}" />
                  <span class="prod-sku">${p.sku}</span>
                  <span class="prod-qv-badge">Schnellansicht</span>
                </div>
                <div class="prod-body">
                  <div>
                    <span class="mono" style="font-size:0.68rem;color:var(--text-gold);text-transform:uppercase;">${p.category} · ${p.spec}</span>
                    <h3>${p.name}</h3>
                    <div class="prod-meta">${p.finish}</div>
                  </div>
                  <div class="prod-foot">
                    <span class="prod-price">${fmtEuro(p.price)}</span>
                    <div style="display:flex;gap:0.35rem;">
                      <button type="button" class="btn-add" data-qv-id="${p.id}">Details</button>
                      <button type="button" class="btn-add" data-quick-add="${p.id}">+ Korb</button>
                    </div>
                  </div>
                </div>
              </article>`).join('') || `<div class="s-glass" style="grid-column:1/-1;padding:2.5rem;text-align:center;border-radius:22px;">Keine Objekte gefunden.</div>`}
          </div>
        </section>
      </div>`;
  }

  function buildKonfiguratorView() {
    return `
      <div class="page-view">
        <section class="subpage-hero"><div class="wrap subpage-hero-inner">
          <div>
            <div class="breadcrumb"><button type="button" data-go-page="home">Startseite</button><span>/</span><span>3D-Konfigurator</span></div>
            <span class="s-eyebrow">Seite 03 · Interaktives 3D-Studio</span>
            <h1 class="hero-h1" style="margin:0.45rem 0 0;font-size:clamp(2.2rem,4.2vw,3.8rem);">Live 3D-Konfigurator &amp; <em>Gravur</em></h1>
          </div>
          <p class="hero-p" style="margin:0;max-width:44ch;font-size:0.9rem;">Forme deine eigene Skulptur, teste Wunschgravuren oder kalkuliere eigene STL/3MF-Dateien in Sekunden.</p>
        </div></section>

        <section class="wrap" style="display:grid;gap:2.2rem;padding-bottom:4rem;">
          ${buildConfiguratorMarkup()}

          <div class="two-col">
            <div class="engrave-card s-glass">
              <div>
                <span class="s-eyebrow">Personalisierung</span>
                <h3 style="margin:0.35rem 0 0.8rem;font-family:var(--site-display-font);font-size:1.75rem;">Live Boden-Monogramm</h3>
              </div>
              <div class="engrave-plaque" id="sub-engrave-out">Jenny’s · Edition 2026</div>
              <input type="text" id="sub-engrave-in" class="contact-field" maxlength="28" value="Jenny’s · Edition 2026" aria-label="Gravurtext" />
            </div>

            <div class="engrave-card s-glass">
              <div>
                <span class="s-eyebrow">Eigene 3D-Datei</span>
                <h3 style="margin:0.35rem 0 0.8rem;font-family:var(--site-display-font);font-size:1.75rem;">STL / 3MF Sofort-Kalkulation</h3>
              </div>
              <div style="border:1.5px dashed var(--border-gold);border-radius:18px;padding:1.25rem;text-align:center;background:var(--bg-subtle);">
                <strong style="display:block;margin-bottom:0.5rem;">Beispiel-Datei für Live-Slicing wählen:</strong>
                <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.4rem;">
                  <button type="button" class="cat-pill is-active" data-stl-demo="Aura_Vase.stl|142 cm³|7h 15m|84 €">Aura_Vase.stl</button>
                  <button type="button" class="cat-pill" data-stl-demo="Solis_Shade.3mf|98 cm³|5h 20m|69 €">Solis_Shade.3mf</button>
                  <button type="button" class="cat-pill" data-stl-demo="Carbon_Stand.obj|64 cm³|3h 10m|49 €">Carbon_Stand.obj</button>
                </div>
              </div>
              <div class="cfg-metrics">
                <div><strong id="hero-stl-vol">142 cm³</strong><span>Volumen</span></div>
                <div><strong id="hero-stl-time">7h 15m</strong><span>Druckzeit</span></div>
                <div><strong id="hero-stl-price" style="color:var(--text-magenta);">84 €</strong><span>Sofortpreis</span></div>
              </div>
            </div>
          </div>
        </section>
      </div>`;
  }

  /* 7th Real Subpage: „Wie es entsteht“ — Live 3D-Printer + CAD Slider + 5 Phases + 3 Real Examples */
  function buildEntstehungView() {
    return `
      <div class="page-view">
        <section class="subpage-hero"><div class="wrap subpage-hero-inner">
          <div>
            <div class="breadcrumb"><button type="button" data-go-page="home">Startseite</button><span>/</span><span>Wie es entsteht</span></div>
            <span class="s-eyebrow">Seite 04 · Making-of &amp; Live 3D-Druck</span>
            <h1 class="hero-h1" style="margin:0.45rem 0 0;font-size:clamp(2.2rem,4.2vw,3.8rem);">Wie dein <em>3D-Unikat entsteht.</em></h1>
          </div>
          <p class="hero-p" style="margin:0;max-width:46ch;font-size:0.9rem;">Von der ersten CAD-Kurve bis zur fertigen Skulptur in deinen 5 Markenfarben — erlebe den Druck live, vergleiche Entwurf &amp; Original und entdecke 3 echte Fertigungsbeispiele.</p>
        </div></section>

        <section class="wrap" style="display:grid;gap:3rem;padding-bottom:4.5rem;">
          <!-- 1. Live 3D-Printer Extrusion Canvas -->
          <div>
            <div class="sec-head" style="margin-bottom:1.2rem;">
              <div><span class="s-eyebrow">01 · Live-Animation</span><h2>Schicht-für-Schicht 3D-Druck Simulation</h2></div>
              <span class="mono" style="font-size:0.74rem;color:var(--text-gold);">LIVE CANVAS · ALLE 5 FARBEN TESTBAR</span>
            </div>
            ${buildLivePrinterMarkup(false)}
          </div>

          <!-- 2. Interactive CAD Blueprint vs. Printed Sculpture Slider -->
          <div>
            <div class="sec-head" style="margin-bottom:1.2rem;">
              <div><span class="s-eyebrow">02 · Vorher / Nachher Vergleich</span><h2>Vom digitalen CAD-Netz zur echten Skulptur</h2></div>
              <span class="mono" style="font-size:0.74rem;color:var(--text-gold);">GOLD-LINIE ZIEHEN ZUM VERGLEICHEN ↔</span>
            </div>
            <div class="cad-reveal-box" data-cad-reveal style="--cad-split:50%;min-height:460px;">
              <div class="cad-reveal-layer"><img src="./assets/hero-sculpture.jpg" alt="Fertige Aura Spiral Vase" /></div>
              <div class="cad-reveal-layer cad-reveal-top"><img src="./assets/making-cad.jpg" alt="Digitaler CAD-Entwurf auf Tablet" /></div>
              <span class="cad-reveal-tag" style="left:1rem;">LINKS · CAD-KONSTRUKTION (DIGITAL)</span>
              <span class="cad-reveal-tag" style="right:1rem;">RECHTS · GEDRUCKTES ORIGINAL (0.08 MM)</span>
              <div class="cad-reveal-line"><div class="cad-reveal-knob">↔</div></div>
              <input type="range" class="cad-reveal-input" min="8" max="92" value="50" aria-label="CAD Entwurf und fertige Skulptur vergleichen" />
            </div>
          </div>

          <!-- 3. 5-Phasen Making-of Schritt für Schritt -->
          <div>
            <div class="sec-head" style="margin-bottom:1.2rem;">
              <div><span class="s-eyebrow">03 · Der 5-Schritte Atelier-Prozess</span><h2>Präzision in fünf Phasen</h2></div>
            </div>
            <div class="making-phases">
              <article class="phase-card s-glass">
                <span class="phase-num">PHASE 01</span>
                <h3>Parametrisches CAD</h3>
                <p>Jede Kurve, Wandstärke &amp; Lichtbrechung wird digital auf den Zehntelmillimeter konstruiert.</p>
              </article>
              <article class="phase-card s-glass">
                <span class="phase-num">PHASE 02</span>
                <h3>0,08 mm Slicing</h3>
                <p>Kontinuierliche Spiral-Vasenpfade entfernen sichtbare Z-Nähte für seidenweiche Außenflächen.</p>
              </article>
              <article class="phase-card s-glass">
                <span class="phase-num">PHASE 03</span>
                <h3>Präzisionsdruck</h3>
                <p>Klimatisierte Baukammer mit 215–260 °C Messing- &amp; gehärteten Düsen für perfekte Maßhaltigkeit.</p>
              </article>
              <article class="phase-card s-glass">
                <span class="phase-num">PHASE 04</span>
                <h3>Handfinish &amp; Gold</h3>
                <p>Manuelle Lichtkontrolle, Kantenveredelung, Boden-Monogramm &amp; Champagne-Gold-Akzente.</p>
              </article>
              <article class="phase-card s-glass">
                <span class="phase-num">PHASE 05</span>
                <h3>Siegel &amp; Pearl-Box</h3>
                <p>Nummerierte Echtheitskarte, maßgepolsterte Pearl-White-Box &amp; klimaneutraler Atelier-Versand.</p>
              </article>
            </div>
          </div>

          <!-- 4. 3 Reale Praxis-Beispiele aus Jenny's Atelier -->
          <div>
            <div class="sec-head" style="margin-bottom:1.2rem;">
              <div><span class="s-eyebrow">04 · Echte Fertigungs-Beispiele</span><h2>Drei Objekte — ihre Daten &amp; Entstehung</h2></div>
              <button type="button" class="s-btn-secondary" data-go-page="shop">Alle 6 im Online-Shop →</button>
            </div>
            <div class="making-cases">
              <article class="case-card s-glass">
                <img src="./assets/hero-sculpture.jpg" alt="Aura Spiral Vase Beispiel" />
                <div class="case-body">
                  <span class="mono" style="font-size:0.68rem;color:var(--text-gold);">BEISPIEL 01 · SPIRAL-VASENMODUS</span>
                  <h3 style="margin:0;font-family:var(--site-display-font);font-size:1.55rem;">Aura Spiral Vase (240 mm)</h3>
                  <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Ohne einzigen Absetzpunkt in 3.000 Mikroschichten aus Pearl White Silk gedruckt, anschließend mit seidenmattem Champagne-Gold-Rand veredelt.</p>
                  <div class="case-specs">
                    <div><strong>195 g</strong>Filament</div>
                    <div><strong>6h 40m</strong>Druckzeit</div>
                    <div><strong>3.000</strong>Schichten</div>
                  </div>
                  <button type="button" class="s-btn-secondary" style="width:100%;" data-go-page="konfigurator">Selbst in 3D anpassen →</button>
                </div>
              </article>

              <article class="case-card s-glass">
                <img src="./assets/product-lamp.jpg" alt="Solis Pleat Tischleuchte Beispiel" />
                <div class="case-body">
                  <span class="mono" style="font-size:0.68rem;color:var(--text-magenta);">BEISPIEL 02 · DUAL-MATERIAL LICHT</span>
                  <h3 style="margin:0;font-family:var(--site-display-font);font-size:1.55rem;">Solis Pleat Tischleuchte</h3>
                  <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Zweistufige Fertigung: hauchdünner Plissee-Schirm aus transluzentem Pearl White über einem tiefen Premium-Magenta-Leuchtkern auf Gold-Sockel.</p>
                  <div class="case-specs">
                    <div><strong>220 g</strong>Filament</div>
                    <div><strong>9h 15m</strong>Druckzeit</div>
                    <div><strong>Dual</strong>Pearl/Mag</div>
                  </div>
                  <button type="button" class="s-btn-secondary" style="width:100%;" data-qv-id="solis-lamp">Schnellansicht öffnen →</button>
                </div>
              </article>

              <article class="case-card s-glass">
                <img src="./assets/product-carbon.jpg" alt="Noir Cellular Bowl Beispiel" />
                <div class="case-body">
                  <span class="mono" style="font-size:0.68rem;color:var(--text-gold);">BEISPIEL 03 · HIGH-TEMP CARBON</span>
                  <h3 style="margin:0;font-family:var(--site-display-font);font-size:1.55rem;">Noir Cellular Bowl</h3>
                  <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Bei 260 °C durch eine gehärtete Stahldüse aus kohlefaserverstärktem PA-CF Carbon Black gefertigt — tiefmatt, ultrasteif &amp; mit Gold-Akzentlinie.</p>
                  <div class="case-specs">
                    <div><strong>245 g</strong>PA-CF</div>
                    <div><strong>8h 05m</strong>Druckzeit</div>
                    <div><strong>260 °C</strong>Düse</div>
                  </div>
                  <button type="button" class="s-btn-secondary" style="width:100%;" data-qv-id="noir-bowl">Schnellansicht öffnen →</button>
                </div>
              </article>
            </div>
          </div>
        </section>
      </div>`;
  }

  function buildAtelierView() {
    return `
      <div class="page-view">
        <section class="subpage-hero"><div class="wrap subpage-hero-inner">
          <div>
            <div class="breadcrumb"><button type="button" data-go-page="home">Startseite</button><span>/</span><span>Atelier &amp; Farben</span></div>
            <span class="s-eyebrow">Seite 05 · Materialkunde &amp; Qualität</span>
            <h1 class="hero-h1" style="margin:0.45rem 0 0;font-size:clamp(2.2rem,4.2vw,3.8rem);">Fünf Farben. <em>0,08 mm Handwerk.</em></h1>
          </div>
          <p class="hero-p" style="margin:0;max-width:44ch;font-size:0.9rem;">Bewege die optische Glas-Lupe über das Objekt links, um unsere feinen Mikroschichten im Detail zu prüfen.</p>
        </div></section>

        <section class="wrap" style="display:grid;gap:2.4rem;padding-bottom:4rem;">
          <div class="two-col">
            <div class="loupe-box" id="sub-loupe-box">
              <img src="./assets/hero-sculpture.jpg" alt="Makro Schichtlinien" />
              <div class="loupe-glass" id="sub-loupe-glass"></div>
              <span class="prod-sku" style="bottom:1rem;top:auto;">2.8× Makro-Lupe · Maus/Finger bewegen</span>
            </div>

            <div class="s-glass" style="border-radius:var(--card-radius);padding:1.6rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
              <div>
                <span class="s-eyebrow">Deine 5 Marken-Filamente</span>
                <h3 style="margin:0.35rem 0 0.85rem;font-family:var(--site-display-font);font-size:1.8rem;">Material-Vergleich</h3>
                <div class="cat-pills" id="mat-pills" style="margin-bottom:1.1rem;">
                  <button type="button" class="cat-pill" data-mat="pure">Pure White</button>
                  <button type="button" class="cat-pill is-active" data-mat="pearl">Pearl White</button>
                  <button type="button" class="cat-pill" data-mat="gold">Champagne Gold</button>
                  <button type="button" class="cat-pill" data-mat="magenta">Premium Magenta</button>
                  <button type="button" class="cat-pill" data-mat="carbon">Carbon Black</button>
                </div>
                <div style="display:grid;gap:0.7rem;font-size:0.82rem;">
                  <div><div style="display:flex;justify-content:space-between;"><span>Seidenglanz</span><strong class="mono" id="m-l-v">88%</strong></div><div class="ops-bar"><i id="m-l-b" style="width:88%;"></i></div></div>
                  <div><div style="display:flex;justify-content:space-between;"><span>Detail-Schärfe</span><strong class="mono" id="m-d-v">96%</strong></div><div class="ops-bar"><i id="m-d-b" style="width:96%;"></i></div></div>
                  <div><div style="display:flex;justify-content:space-between;"><span>Formstabilität</span><strong class="mono" id="m-s-v">78%</strong></div><div class="ops-bar"><i id="m-s-b" style="width:78%;"></i></div></div>
                </div>
              </div>
              <p id="m-desc" style="margin:0;font-size:0.86rem;color:var(--text-muted);"><strong>PLA Silk Pearl White:</strong> Porzellanartiger Perlmutt-Schimmer, ideal für Vasen, Lichtobjekte &amp; Hochzeitsgeschenke.</p>
            </div>
          </div>

          <div class="craft-grid">
            <div class="craft-photo"><img src="./assets/atelier-materials.jpg" alt="Atelier Materialien" /></div>
            <div class="craft-points" style="margin-top:0;">
              <div class="craft-point s-glass"><span class="craft-num">01</span><div><strong>Parametrischer Entwurf</strong><div style="font-size:0.83rem;color:var(--text-muted);">Jede Kurve wird speziell für seidenweiche Lichtreflexe modelliert.</div></div></div>
              <div class="craft-point s-glass"><span class="craft-num">02</span><div><strong>Nahtloses 0,08 mm Slicing</strong><div style="font-size:0.83rem;color:var(--text-muted);">Spiralpfade eliminieren sichtbare Z-Nähte auf Vasen &amp; Leuchten.</div></div></div>
              <div class="craft-point s-glass"><span class="craft-num">03</span><div><strong>Klimatisierter Präzisionsdruck</strong><div style="font-size:0.83rem;color:var(--text-muted);">Konstante Kammertemperatur garantiert exakte Maßhaltigkeit.</div></div></div>
              <div class="craft-point s-glass"><span class="craft-num">04</span><div><strong>Handfinish &amp; Echtheitspass</strong><div style="font-size:0.83rem;color:var(--text-muted);">Jedes Stück wird geprüft, versiegelt und mit Serienkarte verpackt.</div></div></div>
            </div>
          </div>
        </section>
      </div>`;
  }

  /* Persistent Ops State for Warenverwaltung Page */
  const opsSpools = [
    { name: 'Pure White', g: 820 },
    { name: 'Pearl White', g: 910 },
    { name: 'Champagne Gold', g: 640 },
    { name: 'Premium Magenta', g: 190 },
    { name: 'Carbon Black', g: 750 },
  ];
  const opsPrinters = [
    { name: 'Bambu X1E · Atelier 01', job: 'Aura Vase (Pearl Silk)', pct: 78, temp: '215 °C', paused: false },
    { name: 'Prusa XL · Atelier 02', job: 'Solis Lamp (Magenta Core)', pct: 46, temp: '230 °C', paused: false },
    { name: 'Bambu P1S · Atelier 03', job: 'Noir Bowl (Carbon CF)', pct: 91, temp: '260 °C', paused: false },
  ];
  const opsKanbanCols = ['Eingang', 'Slicing', 'Im Druck', 'Versandbereit'];
  const opsOrders = [
    { id: '#2041', title: 'Aura Vase · Pearl White', col: 0 },
    { id: '#2042', title: 'Solis Lamp · Magenta Core', col: 1 },
    { id: '#2039', title: 'Noir Bowl · Carbon Black', col: 2 },
    { id: '#2036', title: 'Velvet Ribbon · Limitiert', col: 3 },
  ];

  function buildStudioView() {
    return `
      <div class="page-view">
        <section class="subpage-hero"><div class="wrap subpage-hero-inner">
          <div>
            <div class="breadcrumb"><button type="button" data-go-page="home">Startseite</button><span>/</span><span>Warenverwaltung</span></div>
            <span class="s-eyebrow">Seite 06 · Atelier Warenverwaltung &amp; Live-Ops</span>
            <h1 class="hero-h1" style="margin:0.45rem 0 0;font-size:clamp(2.2rem,4.2vw,3.8rem);">Lager, Drucker &amp; <em>Aufträge</em></h1>
          </div>
          <button type="button" class="s-btn-secondary" id="ops-restock-btn">Niedrige Spulen auffüllen</button>
        </div></section>

        <section class="wrap" style="display:grid;gap:2.2rem;padding-bottom:4rem;">
          <div>
            <h2 style="margin:0 0 1rem;font-family:var(--site-display-font);font-size:1.75rem;">Filament-Spulen Bestand (5 Markenfarben)</h2>
            <div class="ops-strip" id="ops-spools-grid"></div>
          </div>

          <div class="carbon-band" style="grid-template-columns:1fr;gap:1.2rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
              <div><span class="s-eyebrow" style="color:var(--champagne-light);">Live Produktion</span><h2 style="margin:0.3rem 0 0;font-family:var(--site-display-font);font-size:1.85rem;">Drucker-Flotte</h2></div>
              <span class="mono" style="font-size:0.74rem;color:var(--champagne-light);">Klicke Pause / Fortsetzen zum Testen</span>
            </div>
            <div id="ops-printers-list" style="display:grid;gap:0.75rem;"></div>
          </div>

          <div>
            <h2 style="margin:0 0 0.4rem;font-family:var(--site-display-font);font-size:1.75rem;">Auftrags-Pipeline (Klicken zum Weiterbewegen)</h2>
            <p style="margin:0 0 1rem;font-size:0.84rem;color:var(--text-muted);">Jeder Klick bewegt einen Auftrag direkt eine Stufe weiter bis zum Versand.</p>
            <div class="kanban-grid" id="ops-kanban"></div>
          </div>
        </section>
      </div>`;
  }

  function buildKontaktView() {
    return `
      <div class="page-view">
        <section class="subpage-hero"><div class="wrap subpage-hero-inner">
          <div>
            <div class="breadcrumb"><button type="button" data-go-page="home">Startseite</button><span>/</span><span>Kontakt &amp; Auftrag</span></div>
            <span class="s-eyebrow">Seite 07 · Persönliche Beratung</span>
            <h1 class="hero-h1" style="margin:0.45rem 0 0;font-size:clamp(2.2rem,4.2vw,3.8rem);">Dein Projekt mit <em>Jenny’s Atelier</em></h1>
          </div>
          <p class="hero-p" style="margin:0;max-width:44ch;font-size:0.9rem;">Sondergrößen, Event-Dekoration, B2B-Kleinserien oder Fragen zur Bestellung — wir melden uns innerhalb von 24h.</p>
        </div></section>

        <section class="wrap two-col" style="padding-bottom:4rem;align-items:start;">
          <form class="s-glass" id="contact-form" style="border-radius:var(--card-radius);padding:1.8rem;display:grid;gap:0.95rem;">
            <span class="s-eyebrow">Anfrage senden</span>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
              <input type="text" required class="contact-field" placeholder="Dein Name" />
              <input type="email" required class="contact-field" placeholder="deine@email.de" />
            </div>
            <select class="contact-field" aria-label="Projektart">
              <option>Sonderanfertigung / Wunschmaß</option>
              <option>Eigene 3D-Datei (STL / 3MF) drucken</option>
              <option>Kleinserie / B2B / Event-Ausstattung</option>
              <option>Frage zu einer Shop-Bestellung</option>
            </select>
            <select class="contact-field" aria-label="Wunschfarbe">
              <option>Wunschfarbe: Pearl White &amp; Champagne Gold</option>
              <option>Wunschfarbe: Pure White Matte</option>
              <option>Wunschfarbe: Premium Magenta Couture</option>
              <option>Wunschfarbe: Carbon Black Edition</option>
            </select>
            <textarea rows="4" required class="contact-field" placeholder="Erzähl uns kurz von deiner Idee, gewünschten Maßen oder Stückzahl…"></textarea>
            <button type="submit" class="s-btn-primary">Unverbindliche Anfrage senden</button>
          </form>

          <div style="display:grid;gap:1rem;">
            <div class="s-glass" style="border-radius:var(--card-radius);padding:1.5rem;">
              <span class="s-eyebrow">Atelier &amp; Showroom</span>
              <h3 style="margin:0.4rem 0;font-family:var(--site-display-font);font-size:1.65rem;">Jenny’s 3D Druckparadies</h3>
              <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Atelier-Besuche &amp; Material-Bemusterung nach Vereinbarung.<br/>Mo–Fr: 09:00 – 18:00 Uhr · Antwortzeit &lt; 24 Std.</p>
            </div>
            <details class="faq-item" open><summary><span>Wie lange dauert die Fertigung?</span><span>+</span></summary><p>Standard-Objekte verlassen das Atelier in 3–5 Werktagen. Mit 48h Express-Option drucken wir bevorzugt.</p></details>
            <details class="faq-item"><summary><span>Sind die Vasen wasserdicht?</span><span>+</span></summary><p>Alle Vasen werden mit versiegelter Innenwand oder herausnehmbarem Glaseinsatz für echte Schnittblumen geliefert.</p></details>
            <details class="faq-item"><summary><span>Kann ich eigene 3D-Dateien drucken lassen?</span><span>+</span></summary><p>Ja! Lade STL, 3MF oder OBJ direkt im 3D-Konfigurator hoch oder sende uns deine Skizze über dieses Formular.</p></details>
          </div>
        </section>
      </div>`;
  }

  /* Assemble Complete Page (Nav + Active Subpage + Footer) */
  function buildFullWebsite(d) {
    let viewHtml = '';
    if (activePage === 'shop') viewHtml = buildShopView();
    else if (activePage === 'konfigurator') viewHtml = buildKonfiguratorView();
    else if (activePage === 'entstehung') viewHtml = buildEntstehungView();
    else if (activePage === 'atelier') viewHtml = buildAtelierView();
    else if (activePage === 'studio') viewHtml = buildStudioView();
    else if (activePage === 'kontakt') viewHtml = buildKontaktView();
    else viewHtml = buildHomeView(d);

    const footerHtml = `
      <footer class="site-footer"><div class="wrap footer-grid">
        <div>
          <button type="button" class="site-logo" style="border:0;background:transparent;padding:0;margin-bottom:0.65rem;" data-go-page="home">Jenny’s <small>3D Druckparadies</small></button>
          <p style="margin:0;color:var(--text-muted);font-size:0.84rem;max-width:34ch;">Premium 3D Design Studio — Pure White, Pearl White, Champagne Gold, Premium Magenta &amp; Carbon Black.</p>
        </div>
        <div><h4>Seiten</h4><button type="button" data-go-page="home">Startseite</button><button type="button" data-go-page="shop">Online-Shop</button><button type="button" data-go-page="konfigurator">3D-Konfigurator</button><button type="button" data-go-page="entstehung">Wie es entsteht</button></div>
        <div><h4>Studio</h4><button type="button" data-go-page="atelier">Atelier &amp; 5 Farben</button><button type="button" data-go-page="studio">Warenverwaltung</button><button type="button" data-go-page="kontakt">Kontakt &amp; Auftrag</button></div>
        <div><h4>Entwurf</h4><button type="button" data-open-fullmenu>Vollbild-Menü öffnen</button><button type="button" data-open-cmd>Schnellsuche (⌘K)</button><span class="mono" style="font-size:0.7rem;color:var(--text-gold);">Design #${d.id} · ${d.name}</span></div>
      </div></footer>`;

    const bodyInner = `<main id="top">${viewHtml}</main>${footerHtml}`;

    if (d.navStyle === 'sidebar') {
      const modeLabel = currentMode === 'light' ? '☾ Dark' : '☀ Light';
      return `
        <div class="has-sidebar-layout">
          <aside class="left-rail">
            <div>
              <button type="button" class="site-logo" style="border:0;background:transparent;padding:0;flex-direction:column;align-items:flex-start;gap:0.15rem;" data-go-page="home">Jenny’s <small>3D Druckparadies</small></button>
              <nav class="site-links">${buildNavButtons(false)}</nav>
            </div>
            <div style="display:grid;gap:0.42rem;">
              <button type="button" class="icon-pill" style="justify-content:center;" data-open-cmd>⌕ Suche (⌘K)</button>
              <button type="button" class="icon-pill" style="justify-content:center;" data-inline-mode-btn>${modeLabel}</button>
              <button type="button" class="icon-pill cart-pill" style="justify-content:center;" data-open-cart>Korb (<span data-cart-count>1</span>)</button>
              <button type="button" class="icon-pill menu-btn" style="justify-content:center;" data-open-fullmenu>☰ Menü</button>
            </div>
          </aside>
          <div>${bodyInner}</div>
        </div>`;
    }
    return `${buildNav(d)}${bodyInner}`;
  }

  /* 3D Rotating Vase Canvas Controller */
  let vaseAnimId = null;
  function initVaseCanvas() {
    if (vaseAnimId) cancelAnimationFrame(vaseAnimId);
    const canvas = document.getElementById('site-vase-canvas');
    const wrap = document.getElementById('site-vase-wrap');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const PAL = {
      pure: { base: [252, 252, 254], shade: [190, 194, 202], rim: [212, 179, 108], rimS: [148, 114, 52], label: 'Pure White', mult: 1.0 },
      pearl: { base: [248, 244, 235], shade: [186, 175, 155], rim: [212, 179, 108], rimS: [145, 110, 48], label: 'Pearl White', mult: 1.05 },
      gold: { base: [232, 204, 140], shade: [130, 98, 38], rim: [248, 232, 190], rimS: [176, 138, 66], label: 'Champagne Gold', mult: 1.18 },
      magenta: { base: [214, 30, 114], shade: [92, 8, 48], rim: [229, 206, 154], rimS: [152, 118, 54], label: 'Premium Magenta', mult: 1.14 },
      carbon: { base: [56, 60, 70], shade: [12, 13, 17], rim: [224, 194, 128], rimS: [142, 108, 46], label: 'Carbon Black', mult: 1.2 },
    };
    const st = { h: 240, t: 125, r: 14, c: 'pearl', rot: 0.4, drag: false, lx: 0, price: 99 };
    function upd() {
      document.getElementById('sv-h-out').textContent = `${st.h} mm`;
      document.getElementById('sv-t-out').textContent = `${st.t}°`;
      document.getElementById('sv-r-out').textContent = `${st.r}`;
      const w = Math.round(78 + (st.h - 120) * 0.85 + st.r * 1.4), mins = Math.round(w * 2.1);
      st.price = Math.round((46 + w * 0.24) * PAL[st.c].mult);
      document.getElementById('sv-weight').textContent = `${w} g`;
      document.getElementById('sv-time').textContent = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
      document.getElementById('sv-price').textContent = `${st.price} €`;
    }
    function draw() {
      const w = canvas.width, h = canvas.height; ctx.clearRect(0, 0, w, h);
      const pal = PAL[st.c], layers = 42, segs = Math.max(46, st.r * 4);
      const scaleH = (0.54 + ((st.h - 140) / 180) * 0.26) * h, cx = w / 2, baseY = h * 0.88, twist = (st.t * Math.PI) / 180;
      const sg = ctx.createRadialGradient(cx, baseY + 10, 12, cx, baseY + 10, 92);
      sg.addColorStop(0, 'rgba(17,18,21,0.24)'); sg.addColorStop(1, 'rgba(17,18,21,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(cx, baseY + 10, 92, 17, 0, 0, Math.PI * 2); ctx.fill();
      const prof = (t) => 44 + Math.sin(t * Math.PI) * 34 + Math.exp(-Math.pow((t - 0.78) / 0.14, 2)) * -20 + (t > 0.84 ? Math.pow((t - 0.84) / 0.16, 1.4) * 14 : 0);
      const quads = [];
      for (let i = 0; i < layers; i++) {
        const t0 = i / layers, t1 = (i + 1) / layers, isRim = t0 >= 0.89;
        const y0 = baseY - t0 * scaleH, y1 = baseY - t1 * scaleH;
        for (let j = 0; j < segs; j++) {
          const a0 = (j / segs) * Math.PI * 2, a1 = ((j + 1) / segs) * Math.PI * 2;
          const pt = (t, ang, yP, sm) => {
            const amp = sm ? 0 : Math.sin(Math.min(1, t / 0.88) * Math.PI) * 5.2 + 1.4;
            const fl = Math.sin(ang * st.r + t * twist) * amp, sl = Math.cos(ang * st.r + t * twist) * (amp * 0.24);
            const r = prof(t) + fl, a = ang + st.rot;
            const nx = Math.cos(a) - Math.sin(a) * sl, nz = Math.sin(a) + Math.cos(a) * sl, l = Math.hypot(nx, nz) || 1;
            return { x: cx + Math.cos(a) * r, y: yP + Math.sin(a) * r * 0.15, z: Math.sin(a) * r, nx: nx / l, nz: nz / l };
          };
          const p00 = pt(t0, a0, y0, isRim), p10 = pt(t0, a1, y0, isRim), p11 = pt(t1, a1, y1, t1 >= 0.89), p01 = pt(t1, a0, y1, t1 >= 0.89);
          const avgZ = (p00.z + p10.z + p11.z + p01.z) / 4;
          if (avgZ > -14) {
            const nx = (p00.nx + p10.nx) * 0.5, nz = (p00.nz + p10.nz) * 0.5;
            const light = Math.max(0.05, Math.min(1, nx * -0.52 + nz * 0.78 + 0.28));
            const spec = Math.pow(Math.max(0, nx * -0.42 + nz * 0.9), 12) * (isRim ? 0.55 : 0.28);
            quads.push({ p00, p10, p11, p01, avgZ, light, spec, isRim });
          }
        }
      }
      quads.sort((a, b) => a.avgZ - b.avgZ);
      for (const q of quads) {
        const bC = q.isRim ? pal.rim : pal.base, sC = q.isRim ? pal.rimS : pal.shade;
        const col = `rgb(${Math.min(255, Math.round(sC[0] + (bC[0] - sC[0]) * q.light + q.spec * 255))},${Math.min(255, Math.round(sC[1] + (bC[1] - sC[1]) * q.light + q.spec * 255))},${Math.min(255, Math.round(sC[2] + (bC[2] - sC[2]) * q.light + q.spec * 255))})`;
        ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(q.p00.x, q.p00.y); ctx.lineTo(q.p10.x, q.p10.y); ctx.lineTo(q.p11.x, q.p11.y); ctx.lineTo(q.p01.x, q.p01.y); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    function loop() { if (!st.drag) st.rot += 0.0055; draw(); vaseAnimId = requestAnimationFrame(loop); }
    wrap.addEventListener('pointerdown', (e) => { st.drag = true; st.lx = e.clientX; });
    wrap.addEventListener('pointermove', (e) => { if (!st.drag) return; st.rot += (e.clientX - st.lx) * 0.012; st.lx = e.clientX; });
    wrap.addEventListener('pointerup', () => { st.drag = false; });
    wrap.addEventListener('pointerleave', () => { st.drag = false; });
    document.getElementById('sv-h').addEventListener('input', (e) => { st.h = Number(e.target.value); upd(); });
    document.getElementById('sv-t').addEventListener('input', (e) => { st.t = Number(e.target.value); upd(); });
    document.getElementById('sv-r').addEventListener('input', (e) => { st.r = Number(e.target.value); upd(); });
    document.querySelectorAll('#sv-swatches [data-sv-c]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('#sv-swatches [data-sv-c]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active'); st.c = b.getAttribute('data-sv-c'); upd();
    }));
    document.getElementById('sv-add-btn').addEventListener('click', () => {
      addToCart({ id: `custom-${st.c}-${st.h}-${st.r}`, name: `Wunsch-Vase (${st.h} mm · ${st.r} Rippen)`, finish: PAL[st.c].label, price: st.price, img: './assets/hero-sculpture.jpg' });
    });
    upd(); loop();
  }

  /* Live 3D-Printer Layer-by-Layer Extrusion Canvas Controller (Designs #22, #40 & page=entstehung) */
  let printerAnimId = null;
  function initLivePrinterCanvas() {
    if (printerAnimId) cancelAnimationFrame(printerAnimId);
    const canvas = document.getElementById('live-printer-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const FILAMENTS = {
      pure: { label: 'Pure White Matte', temp: '210 °C', base: [250, 250, 253], mid: [222, 224, 232], shade: [148, 152, 165], rim: [212, 179, 108] },
      pearl: { label: 'Pearl White Silk', temp: '215 °C', base: [248, 244, 235], mid: [224, 215, 198], shade: [142, 132, 114], rim: [212, 179, 108] },
      gold: { label: 'Champagne Gold Silk', temp: '220 °C', base: [236, 208, 146], mid: [196, 158, 84], shade: [110, 82, 32], rim: [248, 234, 194] },
      magenta: { label: 'Premium Magenta Gloss', temp: '230 °C', base: [228, 42, 128], mid: [176, 18, 88], shade: [82, 8, 42], rim: [226, 196, 134] },
      carbon: { label: 'Carbon Black PA-CF', temp: '260 °C', base: [74, 79, 92], mid: [40, 43, 52], shade: [16, 18, 22], rim: [212, 179, 108] },
    };

    const TOTAL_LAYERS = 140;
    const st = {
      color: 'pearl',
      progress: 42, // Start partially extruded for immediate visual wow
      speed: 1,
      paused: false,
      holdFrames: 0,
      phase: 0,
    };

    const hudLayer = document.getElementById('pr-hud-layer');
    const hudTemp = document.getElementById('pr-hud-temp');
    const colorNameEl = document.getElementById('pr-color-name');
    const statusLabel = document.getElementById('pr-status-label');
    const pctLabel = document.getElementById('pr-pct-label');
    const progBar = document.getElementById('pr-progress-bar');
    const mLayer = document.getElementById('pr-m-layer');
    const mTemp = document.getElementById('pr-m-temp');
    const toggleBtn = document.getElementById('pr-toggle-btn');
    const speedBtn = document.getElementById('pr-speed-btn');
    const resetBtn = document.getElementById('pr-reset-btn');

    function vaseRadiusAt(t) {
      return 56 + Math.sin(t * Math.PI) * 44 - Math.exp(-Math.pow((t - 0.78) / 0.14, 2)) * 24 + (t > 0.85 ? Math.pow((t - 0.85) / 0.15, 1.35) * 16 : 0);
    }

    function syncHud() {
      const f = FILAMENTS[st.color];
      const layerNum = Math.min(TOTAL_LAYERS, Math.max(1, Math.floor(st.progress)));
      const pct = Math.min(100, Math.round((layerNum / TOTAL_LAYERS) * 100));
      const padL = String(layerNum).padStart(3, '0');
      if (hudLayer) hudLayer.textContent = `SCHICHT ${padL} / ${TOTAL_LAYERS} · 0.08 MM`;
      if (hudTemp) hudTemp.textContent = `DÜSE ${f.temp} · ${st.paused ? 'PAUSIERT' : (pct >= 100 ? 'FERTIG' : 'AKTIV')}`;
      if (colorNameEl) colorNameEl.textContent = f.label;
      if (statusLabel) statusLabel.textContent = pct >= 100 ? 'Druck abgeschlossen · Handfinish bereit!' : (st.paused ? 'Druck pausiert' : 'Spiral-Extrusion läuft…');
      if (pctLabel) pctLabel.textContent = `${pct}%`;
      if (progBar) progBar.style.width = `${pct}%`;
      if (mLayer) mLayer.textContent = padL;
      if (mTemp) mTemp.textContent = f.temp;
    }

    function drawFrame() {
      const W = canvas.width;
      const H = canvas.height;
      const cx = W * 0.5;
      const plateY = H * 0.84;
      const vaseH = H * 0.57;
      const f = FILAMENTS[st.color];

      ctx.clearRect(0, 0, W, H);

      // Background subtle dark chamber vignette
      const bg = ctx.createRadialGradient(cx, H * 0.45, 24, cx, H * 0.5, W * 0.65);
      bg.addColorStop(0, '#222631');
      bg.addColorStop(1, '#0b0c0f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Left & Right precision Z-axis rails
      ctx.fillStyle = '#181b22';
      ctx.fillRect(28, 34, 14, H - 64);
      ctx.fillRect(W - 42, 34, 14, H - 64);
      ctx.strokeStyle = 'rgba(200, 164, 93, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(48, 40); ctx.lineTo(48, H - 38);
      ctx.moveTo(W - 48, 40); ctx.lineTo(W - 48, H - 38);
      ctx.stroke();

      // Carbon Black Heated Perspective Build Plate
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(74, plateY - 12);
      ctx.lineTo(W - 74, plateY - 12);
      ctx.lineTo(W - 42, plateY + 32);
      ctx.lineTo(42, plateY + 32);
      ctx.closePath();
      const bedGrad = ctx.createLinearGradient(0, plateY - 12, 0, plateY + 32);
      bedGrad.addColorStop(0, '#1c1f27');
      bedGrad.addColorStop(1, '#0e1015');
      ctx.fillStyle = bedGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(200, 164, 93, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Perspective calibration grid on build plate
      ctx.strokeStyle = 'rgba(200, 164, 93, 0.13)';
      ctx.lineWidth = 1;
      for (let g = -4; g <= 4; g++) {
        ctx.beginPath();
        ctx.moveTo(cx + g * 38, plateY - 11);
        ctx.lineTo(cx + g * 48, plateY + 31);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(62, plateY + 4); ctx.lineTo(W - 62, plateY + 4);
      ctx.moveTo(52, plateY + 18); ctx.lineTo(W - 52, plateY + 18);
      ctx.stroke();
      ctx.restore();

      // Soft ambient shadow under vase
      const sh = ctx.createRadialGradient(cx, plateY + 4, 14, cx, plateY + 4, 108);
      sh.addColorStop(0, 'rgba(0,0,0,0.65)');
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(cx, plateY + 4, 108, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw extruded layers from 0 up to current layer
      const curL = Math.min(TOTAL_LAYERS, Math.floor(st.progress));
      const frac = st.progress - curL;
      const layerStep = vaseH / TOTAL_LAYERS;

      for (let i = 0; i < curL; i++) {
        const t = i / TOTAL_LAYERS;
        const y = plateY - t * vaseH;
        const r = vaseRadiusAt(t);
        const isRim = t >= 0.87;
        const baseRgb = isRim ? f.rim : f.base;
        const midRgb = isRim ? [184, 146, 74] : f.mid;
        const shRgb = isRim ? [122, 92, 38] : f.shade;

        // Horizontal shaded slice with flute rib modulation
        const grad = ctx.createLinearGradient(cx - r, y, cx + r, y);
        grad.addColorStop(0, `rgb(${shRgb[0]},${shRgb[1]},${shRgb[2]})`);
        grad.addColorStop(0.28, `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`);
        grad.addColorStop(0.55, `rgb(${midRgb[0]},${midRgb[1]},${midRgb[2]})`);
        grad.addColorStop(0.84, `rgb(${shRgb[0]},${shRgb[1]},${shRgb[2]})`);
        grad.addColorStop(1, `rgb(${Math.max(10, shRgb[0] - 24)},${Math.max(10, shRgb[1] - 24)},${Math.max(10, shRgb[2] - 24)})`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, y, r, 10.5, 0, 0, Math.PI);
        ctx.lineTo(cx - r, y - layerStep - 0.8);
        ctx.ellipse(cx, y - layerStep - 0.8, r, 10.5, 0, Math.PI, 0, true);
        ctx.closePath();
        ctx.fill();

        // Spiral flute rib specular highlights every few degrees
        if (!isRim && i % 2 === 0) {
          for (let rib = -3; rib <= 3; rib++) {
            const ang = (rib * 0.42) + t * 2.1;
            const sx = Math.sin(ang);
            if (Math.cos(ang) > -0.1) {
              const rx = cx + sx * r * 0.94;
              ctx.fillStyle = rib === -1 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)';
              ctx.fillRect(rx - 2.2, y - layerStep, 4.4, layerStep + 0.5);
            }
          }
        }
      }

      // Active top rim ellipse & nozzle position
      const activeT = Math.min(1, curL / TOTAL_LAYERS);
      const activeY = plateY - activeT * vaseH;
      const activeR = vaseRadiusAt(activeT);

      // Draw inner rim opening so vase looks hollow & genuinely 3D
      if (curL > 2) {
        ctx.beginPath();
        ctx.ellipse(cx, activeY, activeR, 10.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(14, 15, 19, 0.72)';
        ctx.fill();
        ctx.strokeStyle = activeT >= 0.87 ? 'rgba(232, 206, 146, 0.9)' : 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Compute smooth sweeping nozzle X across active layer circumference
      const sweepAng = st.phase * 4.5 + frac * Math.PI * 2;
      const isDone = curL >= TOTAL_LAYERS;
      const nozzleX = isDone ? cx + 115 : cx + Math.cos(sweepAng) * activeR;
      const nozzleY = isDone ? Math.max(66, activeY - 36) : activeY + Math.sin(sweepAng) * 8.5;

      // X-Gantry horizontal beam climbing with Z
      const gantryY = Math.max(46, nozzleY - 56);
      ctx.fillStyle = '#252934';
      ctx.fillRect(34, gantryY, W - 68, 12);
      ctx.fillStyle = 'rgba(200, 164, 93, 0.45)';
      ctx.fillRect(34, gantryY, W - 68, 2);

      // Printhead carriage housing
      ctx.save();
      ctx.fillStyle = '#14161c';
      ctx.strokeStyle = 'rgba(200, 164, 93, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(nozzleX - 24, gantryY - 12, 48, 42, 8);
      ctx.fill();
      ctx.stroke();

      // Status LED on printhead (Premium Magenta glow)
      ctx.fillStyle = isDone ? '#C8A45D' : '#DB2075';
      ctx.beginPath();
      ctx.arc(nozzleX + 12, gantryY + 6, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Brass/Champagne-Gold Extruder Heatblock & Tapered Nozzle
      ctx.fillStyle = '#B89249';
      ctx.fillRect(nozzleX - 9, gantryY + 30, 18, 12);
      ctx.beginPath();
      ctx.moveTo(nozzleX - 7, gantryY + 42);
      ctx.lineTo(nozzleX + 7, gantryY + 42);
      ctx.lineTo(nozzleX + 1.6, nozzleY);
      ctx.lineTo(nozzleX - 1.6, nozzleY);
      ctx.closePath();
      const nGrad = ctx.createLinearGradient(nozzleX - 7, gantryY + 42, nozzleX + 7, nozzleY);
      nGrad.addColorStop(0, '#E7D4A8');
      nGrad.addColorStop(1, '#967330');
      ctx.fillStyle = nGrad;
      ctx.fill();
      ctx.restore();

      // Molten filament glow right at nozzle tip while printing
      if (!isDone && !st.paused) {
        const glow = ctx.createRadialGradient(nozzleX, nozzleY, 1, nozzleX, nozzleY, 26);
        glow.addColorStop(0, 'rgba(255, 240, 200, 0.95)');
        glow.addColorStop(0.35, 'rgba(219, 32, 117, 0.55)');
        glow.addColorStop(1, 'rgba(219, 32, 117, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(nozzleX, nozzleY, 26, 0, Math.PI * 2);
        ctx.fill();
      } else if (isDone) {
        // Celebratory specular shimmer sweep across finished sculpture
        const sweepX = ((st.holdFrames * 8) % (W + 140)) - 70;
        const sGrad = ctx.createLinearGradient(sweepX - 35, 0, sweepX + 35, 0);
        sGrad.addColorStop(0, 'rgba(255,255,255,0)');
        sGrad.addColorStop(0.5, 'rgba(229,209,163,0.22)');
        sGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sGrad;
        ctx.fillRect(cx - 110, plateY - vaseH - 14, 220, vaseH + 24);
      }
    }

    function step() {
      if (!st.paused) {
        st.phase += 0.032 * st.speed;
        if (st.progress < TOTAL_LAYERS) {
          st.progress = Math.min(TOTAL_LAYERS, st.progress + 0.16 * st.speed);
        } else {
          st.holdFrames++;
          if (st.holdFrames > 140) {
            st.progress = 1;
            st.holdFrames = 0;
          }
        }
      }
      drawFrame();
      syncHud();
      printerAnimId = requestAnimationFrame(step);
    }

    document.querySelectorAll('#pr-swatches [data-pr-c]').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#pr-swatches [data-pr-c]').forEach((x) => x.classList.remove('is-active'));
        b.classList.add('is-active');
        st.color = b.getAttribute('data-pr-c');
        syncHud();
        showToast(`Filament live gewechselt: ${FILAMENTS[st.color].label}`);
      });
    });
    toggleBtn?.addEventListener('click', () => {
      st.paused = !st.paused;
      toggleBtn.textContent = st.paused ? '▶ Weiter' : '⏸ Pause';
      syncHud();
    });
    speedBtn?.addEventListener('click', () => {
      st.speed = st.speed === 1 ? 3 : 1;
      speedBtn.textContent = `⚡ Tempo: ${st.speed}×`;
    });
    resetBtn?.addEventListener('click', () => {
      st.progress = 1;
      st.holdFrames = 0;
      st.paused = false;
      if (toggleBtn) toggleBtn.textContent = '⏸ Pause';
      syncHud();
    });

    syncHud();
    step();
  }

  /* Subpage & Bespoke Hero Interactive Hydrators */
  let dropTimerId = null;
  function wireSubpageWidgets() {
    if (dropTimerId) { clearInterval(dropTimerId); dropTimerId = null; }

    // Shop search, category, sort
    document.querySelectorAll('#shop-cat-pills [data-scat]').forEach((b) => b.addEventListener('click', () => {
      shopCategory = b.getAttribute('data-scat');
      renderCurrent();
    }));
    document.getElementById('shop-search-input')?.addEventListener('input', (e) => {
      shopQuery = e.target.value.toLowerCase();
      renderCurrent();
      const inp = document.getElementById('shop-search-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    document.getElementById('shop-sort-select')?.addEventListener('change', (e) => {
      shopSort = e.target.value;
      renderCurrent();
    });

    // Engraving live update (Konfigurator page + Design #32 Wedding Hero)
    document.getElementById('sub-engrave-in')?.addEventListener('input', (e) => {
      document.getElementById('sub-engrave-out').textContent = e.target.value.trim() || 'Jenny’s · Edition 2026';
    });
    document.getElementById('hero-engrave-in')?.addEventListener('input', (e) => {
      document.getElementById('hero-engrave-out').textContent = e.target.value.trim() || 'Anna & Lukas · 12.09.2026';
    });

    // STL preset quote
    document.querySelectorAll('[data-stl-demo]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('[data-stl-demo]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const [name, vol, time, price] = b.getAttribute('data-stl-demo').split('|');
      document.getElementById('hero-stl-vol').textContent = vol;
      document.getElementById('hero-stl-time').textContent = time;
      document.getElementById('hero-stl-price').textContent = price;
      showToast(`STL-Analyse fertig: ${name} (${price})`);
    }));

    // Reusable 2.8× Macro Loupe helper (Atelier page + Design #29 Hero)
    function bindLoupe(boxId, glassId) {
      const lb = document.getElementById(boxId), lg = document.getElementById(glassId);
      if (!lb || !lg) return;
      lb.addEventListener('pointermove', (e) => {
        const r = lb.getBoundingClientRect();
        const x = Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100));
        const y = Math.max(10, Math.min(88, ((e.clientY - r.top) / r.height) * 100));
        lg.style.left = `${x}%`; lg.style.top = `${y}%`; lg.style.backgroundPosition = `${x}% ${y}%`;
      });
    }
    bindLoupe('sub-loupe-box', 'sub-loupe-glass');
    bindLoupe('hero-loupe-box', 'hero-loupe-glass');

    // CAD Blueprint ↔ Real Sculpture Reveal Sliders (Design #27 + Entstehung Page)
    document.querySelectorAll('[data-cad-reveal]').forEach((box) => {
      const range = box.querySelector('.cad-reveal-input');
      range?.addEventListener('input', (e) => {
        box.style.setProperty('--cad-split', `${e.target.value}%`);
      });
    });

    // Design #23: Prismatic Spotlight Stage pointer tracking
    const spotStage = document.getElementById('hero-spotlight-stage');
    spotStage?.addEventListener('pointermove', (e) => {
      const r = spotStage.getBoundingClientRect();
      spotStage.style.setProperty('--sx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      spotStage.style.setProperty('--sy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });

    // Design #24: Holographic Flash Card Deck
    const deckStack = document.getElementById('hero-deck-stack');
    if (deckStack) {
      const cards = [...deckStack.querySelectorAll('.deck-card')];
      let deckIdx = 0;
      const counter = document.getElementById('deck-counter');
      const layoutDeck = () => {
        cards.forEach((c, i) => {
          const offset = (i - deckIdx + cards.length) % cards.length;
          c.style.zIndex = String(cards.length - offset);
          c.style.opacity = offset > 3 ? '0' : String(1 - offset * 0.14);
          c.style.transform = `translateY(${offset * 16}px) translateX(${offset * 12}px) scale(${1 - offset * 0.055}) rotate(${offset * 2.2 - 1}deg)`;
        });
        if (counter) counter.textContent = `${String(deckIdx + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
      };
      document.getElementById('deck-next-btn')?.addEventListener('click', () => { deckIdx = (deckIdx + 1) % cards.length; layoutDeck(); });
      document.getElementById('deck-prev-btn')?.addEventListener('click', () => { deckIdx = (deckIdx - 1 + cards.length) % cards.length; layoutDeck(); });
      cards.forEach((c) => c.addEventListener('click', () => { deckIdx = (deckIdx + 1) % cards.length; layoutDeck(); }));
      layoutDeck();
    }

    // Design #25: Cinema Flash Reel scene switcher
    document.querySelectorAll('#cinema-scenes [data-c-img]').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#cinema-scenes [data-c-img]').forEach((x) => x.classList.remove('is-active'));
        b.classList.add('is-active');
        const img = document.getElementById('cinema-bg-img');
        if (img) img.src = b.getAttribute('data-c-img');
        const eye = document.getElementById('cinema-eyebrow');
        if (eye) eye.textContent = b.getAttribute('data-c-eye');
        const sub = document.getElementById('cinema-sub');
        if (sub) sub.textContent = b.getAttribute('data-c-sub');
      });
    });

    // Design #26: Story 5-Steps Making-of Hero
    const s5Btns = document.querySelectorAll('#story5-buttons [data-s5]');
    if (s5Btns.length) {
      const phases = [
        { img: './assets/making-cad.jpg', badge: 'PHASE 01 / 05 · PARAMETRISCHES CAD', title: 'Mathematische Spiral-Geometrie', desc: 'Jede Flutungs-Welle wird auf 0,1 mm Wandstärke berechnet, damit Licht seidenweich über Pearl White gleitet.' },
        { img: './assets/making-cad.jpg', badge: 'PHASE 02 / 05 · 0.08 MM SLICING', title: 'Nahtloser Spiral-Vasenpfad', desc: 'Statt 3.000 einzelner Absetzpunkte erzeugt unser Slicer eine einzige endlose Kurve ohne sichtbare Z-Naht.' },
        { img: './assets/making-printer.jpg', badge: 'PHASE 03 / 05 · KLIMATISIERTER DRUCK', title: 'Präzision an der Messingdüse', desc: 'Bei konstanten 215 °C baut die Düse Schicht für Schicht auf dem Carbon-Heizbett das Original auf.' },
        { img: './assets/atelier-materials.jpg', badge: 'PHASE 04 / 05 · HANDFINISH & GOLD', title: 'Kantenpolitur & Champagne-Gold-Rand', desc: 'Jedes Stück wird im Atelier unter Streiflicht geprüft, von Hand veredelt und mit Bodengravur signiert.' },
        { img: './assets/atelier-showroom.jpg', badge: 'PHASE 05 / 05 · SIEGEL & PEARL-BOX', title: 'Bereit für dein Zuhause', desc: 'Verpackt in unserer maßgepolsterten Pearl-White-Box inklusive nummerierter Echtheitskarte.' },
      ];
      s5Btns.forEach((b) => b.addEventListener('click', () => {
        s5Btns.forEach((x) => { x.classList.remove('is-active'); x.style.borderColor = 'transparent'; x.style.background = 'transparent'; });
        b.classList.add('is-active'); b.style.borderColor = 'var(--border-gold)'; b.style.background = 'var(--champagne-soft)';
        const p = phases[Number(b.getAttribute('data-s5'))];
        document.getElementById('story5-img').src = p.img;
        document.getElementById('story5-badge').textContent = p.badge;
        document.getElementById('story5-title').textContent = p.title;
        document.getElementById('story5-desc').textContent = p.desc;
      }));
    }

    // Design #30: 5-Color Material Alchemy Hero
    const alchInfo = {
      pure: ['210 °C', 'Ultramatt', 'Matte PLA', '<strong>Pure White Matte:</strong> Samtig-ruhige Galerie-Oberfläche für minimalistische Architektur-Akzente.'],
      pearl: ['215 °C', 'Seidenmatt', 'PLA Silk', '<strong>Pearl White Silk:</strong> Sanfter Porzellan-Perlmutt-Schimmer — der Signature-Ton für unsere Aura Vasen.'],
      gold: ['220 °C', 'Metall-Seide', 'Silk Gold', '<strong>Champagne Gold Silk:</strong> Feiner champagnerfarbener Glanz für Ränder, Sockel und Gravuren.'],
      magenta: ['230 °C', 'Hochglanz', 'PETG Gloss', '<strong>Premium Magenta Gloss:</strong> Tiefes Rubin-Magenta mit leuchtender Lichtbrechung für Statement-Objekte.'],
      carbon: ['260 °C', 'Tiefmatt CF', 'PA-CF Carbon', '<strong>Carbon Black PA-CF:</strong> Kohlefaserverstärkt, hitzebeständig und extrem formstabil.'],
    };
    document.querySelectorAll('#alchemy-pills [data-alch]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('#alchemy-pills [data-alch]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const [temp, gloss, mat, desc] = alchInfo[b.getAttribute('data-alch')];
      document.getElementById('alch-temp').textContent = temp;
      document.getElementById('alch-gloss').textContent = gloss;
      document.getElementById('alch-mat').textContent = mat;
      document.getElementById('alch-desc').innerHTML = desc;
    }));

    // Design #31: Flash Runway Carousel
    if (document.getElementById('runway-card')) {
      let rIdx = 0;
      const syncRunway = () => {
        const p = PRODUCTS[rIdx];
        document.getElementById('runway-img').src = p.img;
        document.getElementById('runway-img').alt = p.name;
        document.getElementById('runway-sku').textContent = p.sku;
        document.getElementById('runway-cat').textContent = `${p.category} · ${p.spec}`;
        document.getElementById('runway-name').textContent = p.name;
        document.getElementById('runway-fin').textContent = p.finish;
        document.getElementById('runway-price').textContent = fmtEuro(p.price);
        document.getElementById('runway-idx').textContent = `${String(rIdx + 1).padStart(2, '0')} / ${String(PRODUCTS.length).padStart(2, '0')}`;
      };
      document.getElementById('runway-next')?.addEventListener('click', () => { rIdx = (rIdx + 1) % PRODUCTS.length; syncRunway(); });
      document.getElementById('runway-prev')?.addEventListener('click', () => { rIdx = (rIdx - 1 + PRODUCTS.length) % PRODUCTS.length; syncRunway(); });
      document.getElementById('runway-add')?.addEventListener('click', () => addToCart(PRODUCTS[rIdx]));
      document.getElementById('runway-media')?.addEventListener('click', () => openQuickView(PRODUCTS[rIdx]));
    }

    // Design #33: Light-Dimmer Ambient Gallery
    const dimRange = document.getElementById('hero-dimmer-range');
    const dimBox = document.getElementById('hero-dimmer-box');
    const dimLbl = document.getElementById('dimmer-label');
    dimRange?.addEventListener('input', (e) => {
      const v = Number(e.target.value); // 15 (evening) -> 100 (daylight)
      const bright = (0.58 + (v / 100) * 0.56).toFixed(2);
      const contrast = (1.3 - (v / 100) * 0.25).toFixed(2);
      const sat = (1.42 - (v / 100) * 0.35).toFixed(2);
      const glow = Math.max(0.06, (0.62 - (v / 100) * 0.52)).toFixed(2);
      dimBox.style.setProperty('--dim-bright', bright);
      dimBox.style.setProperty('--dim-contrast', contrast);
      dimBox.style.setProperty('--dim-sat', sat);
      dimBox.style.setProperty('--dim-glow', glow);
      const mood = v < 40 ? 'Abendlicht' : (v < 75 ? 'Atelier-Dämmerung' : 'Tageslicht');
      if (dimLbl) dimLbl.textContent = `${mood} · ${v}%`;
    });

    // Design #35: Flash-Drop Live Countdown Timer
    const dropTimerEl = document.getElementById('hero-drop-timer');
    if (dropTimerEl) {
      let secs = 2 * 86400 + 14 * 3600 + 38 * 60 + 45;
      const tickDrop = () => {
        secs = Math.max(0, secs - 1);
        const d = Math.floor(secs / 86400);
        const h = Math.floor((secs % 86400) / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;
        dropTimerEl.textContent = `${String(d).padStart(2, '0')}T : ${String(h).padStart(2, '0')}H : ${String(m).padStart(2, '0')}M : ${String(s).padStart(2, '0')}S`;
      };
      dropTimerId = setInterval(tickDrop, 1000);
    }

    // Design #36: Orbital Glass Ring
    document.querySelectorAll('#orbital-nodes [data-orb]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('#orbital-nodes [data-orb]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const [img, title, sub, price] = b.getAttribute('data-orb').split('|');
      document.getElementById('orbital-center-img').src = img;
      document.getElementById('orb-title').textContent = title;
      document.getElementById('orb-sub').textContent = sub;
      document.getElementById('orb-price').textContent = price;
    }));

    // Design #38: Interactive Glass Lookbook
    const bookTabs = document.querySelectorAll('#book-tabs [data-book]');
    if (bookTabs.length) {
      const chapters = [
        { img: './assets/making-cad.jpg', chap: 'Kapitel I · Parametrische Form', title: 'Blättere durch das <em>Atelier-Buch.</em>', text: 'Jede Skulptur entsteht als digitale Welle — millimetergenau für sanftes Lichtspiel optimiert.' },
        { img: './assets/making-printer.jpg', chap: 'Kapitel II · 0.08 mm 3D-Druck', title: 'Schicht für Schicht <em>ohne Naht.</em>', text: 'Unsere präzisionskalibrierte Messingdüse baut bis zu 3.000 feinste Mikroschichten im Spiralmodus auf.' },
        { img: './assets/product-lamp.jpg', chap: 'Kapitel III · Licht & Magenta', title: 'Transluzentes <em>Abendleuchten.</em>', text: 'Hauchdünne Plissee-Wände streuen das innere Premium-Magenta wie mundgeblasenes Kristallglas.' },
        { img: './assets/atelier-showroom.jpg', chap: 'Kapitel IV · Showroom & Finish', title: 'Bereit für <em>deine Räume.</em>', text: 'Von Hand geprüft, mit Champagne-Gold-Rand veredelt und nummeriert in der Pearl-White-Box geliefert.' },
      ];
      bookTabs.forEach((b) => b.addEventListener('click', () => {
        bookTabs.forEach((x) => x.classList.remove('is-active'));
        b.classList.add('is-active');
        const c = chapters[Number(b.getAttribute('data-book'))];
        document.getElementById('book-img').src = c.img;
        document.getElementById('book-chap').textContent = c.chap;
        document.getElementById('book-title').innerHTML = c.title;
        document.getElementById('book-text').textContent = c.text;
      }));
    }

    // Atelier Material Matrix
    const mInfo = {
      pure: [42, 98, 80, '<strong>Pure White Matte PLA:</strong> Samtig-ruhige Galerie-Haptik mit hoher Konturenschärfe.'],
      pearl: [88, 96, 78, '<strong>PLA Silk Pearl White:</strong> Porzellanartiger Perlmutt-Schimmer, ideal für Vasen &amp; Lichtobjekte.'],
      gold: [95, 92, 76, '<strong>Champagne Gold Silk:</strong> Feiner metallischer Champagner-Glanz für Ränder &amp; Signaturen.'],
      magenta: [91, 94, 84, '<strong>PETG Premium Magenta:</strong> Tiefes Rubin-Magenta mit lichtbrechender Transparenz.'],
      carbon: [34, 95, 98, '<strong>PA-CF Carbon Black:</strong> Kohlefaser-verstärkt, ultramatt und extrem hitzebeständig.'],
    };
    document.querySelectorAll('#mat-pills [data-mat]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('#mat-pills [data-mat]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const [l, d, s, desc] = mInfo[b.getAttribute('data-mat')];
      document.getElementById('m-l-v').textContent = `${l}%`; document.getElementById('m-l-b').style.width = `${l}%`;
      document.getElementById('m-d-v').textContent = `${d}%`; document.getElementById('m-d-b').style.width = `${d}%`;
      document.getElementById('m-s-v').textContent = `${s}%`; document.getElementById('m-s-b').style.width = `${s}%`;
      document.getElementById('m-desc').innerHTML = desc;
    }));

    // Warenverwaltung / Studio Ops Page
    const spGrid = document.getElementById('ops-spools-grid');
    if (spGrid) {
      const renderOpsSpools = () => {
        spGrid.innerHTML = opsSpools.map((s, idx) => {
          const pct = Math.round(s.g / 10), low = s.g < 250;
          return `
            <div class="ops-tile s-glass ${low ? 'is-low' : ''}">
              <strong>${s.name}</strong>
              <div class="ops-bar"><i style="width:${pct}%;"></i></div>
              <span class="mono" style="font-size:0.74rem;">${s.g} g ${low ? '· Niedrig!' : ''}</span>
              <div style="display:flex;gap:0.35rem;">
                <button type="button" class="icon-pill" style="padding:0.2rem 0.5rem;font-size:0.68rem;" data-osp="${idx}" data-od="-150">−150g</button>
                <button type="button" class="icon-pill" style="padding:0.2rem 0.5rem;font-size:0.68rem;" data-osp="${idx}" data-od="500">+500g</button>
              </div>
            </div>`;
        }).join('');
        spGrid.querySelectorAll('[data-osp]').forEach((b) => b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-osp'));
          opsSpools[i].g = Math.max(0, Math.min(1000, opsSpools[i].g + Number(b.getAttribute('data-od'))));
          renderOpsSpools();
        }));
      };
      renderOpsSpools();
      document.getElementById('ops-restock-btn')?.addEventListener('click', () => {
        opsSpools.forEach((s) => { if (s.g < 500) s.g = 1000; });
        renderOpsSpools();
        showToast('Alle niedrigen Spulen auf 1.000 g aufgefüllt');
      });

      const prList = document.getElementById('ops-printers-list');
      const renderOpsPrinters = () => {
        prList.innerHTML = opsPrinters.map((p, idx) => `
          <div style="display:grid;grid-template-columns:1.2fr 1fr auto;gap:1rem;align-items:center;padding:0.85rem 1rem;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
            <div><strong style="display:block;">${p.name}</strong><small class="mono" style="color:#c8c5bd;">${p.job} · ${p.temp}</small></div>
            <div><div class="mono" style="display:flex;justify-content:space-between;font-size:0.72rem;margin-bottom:0.3rem;"><span>${p.paused ? 'Pausiert' : 'Aktiv'}</span><span>${p.pct}%</span></div><div class="ops-bar" style="margin:0;"><i style="width:${p.pct}%;"></i></div></div>
            <button type="button" class="icon-pill" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.22);" data-tp="${idx}">${p.paused ? 'Fortsetzen' : 'Pause'}</button>
          </div>`).join('');
        prList.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-tp'));
          opsPrinters[i].paused = !opsPrinters[i].paused;
          renderOpsPrinters();
        }));
      };
      renderOpsPrinters();

      const kb = document.getElementById('ops-kanban');
      const renderOpsKanban = () => {
        kb.innerHTML = opsKanbanCols.map((cn, ci) => {
          const items = opsOrders.filter((o) => o.col === ci);
          return `
            <div class="kanban-col s-glass">
              <div class="mono" style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-gold);text-transform:uppercase;"><span>${cn}</span><span>${items.length}</span></div>
              ${items.map((o) => `<button type="button" class="kanban-card" data-adv="${o.id}"><strong style="display:block;font-size:0.82rem;">${o.title}</strong><span class="mono" style="font-size:0.7rem;color:var(--text-muted);">${o.id} · Weiter →</span></button>`).join('')}
            </div>`;
        }).join('');
        kb.querySelectorAll('[data-adv]').forEach((b) => b.addEventListener('click', () => {
          const o = opsOrders.find((x) => x.id === b.getAttribute('data-adv'));
          o.col = (o.col + 1) % opsKanbanCols.length;
          renderOpsKanban();
          showToast(`Auftrag ${o.id} → ${opsKanbanCols[o.col]}`);
        }));
      };
      renderOpsKanban();
    }

    // Contact form
    document.getElementById('contact-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      e.target.reset();
      showToast('Vielen Dank! Deine Anfrage wurde ans Atelier übermittelt.');
    });

    // Testseite 2 bespoke hero widgets
    if (typeof window.JENNYS_WIRE_V2_HEROES === 'function') {
      window.JENNYS_WIRE_V2_HEROES();
    }
  }

  /* Core Navigation Router & Full Render */
  function goToPage(page) {
    if (!PAGE_META[page]) page = 'home';
    closeAllOverlays();
    activePage = page;
    renderCurrent();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderCurrent() {
    if (vaseAnimId) { cancelAnimationFrame(vaseAnimId); vaseAnimId = null; }
    if (printerAnimId) { cancelAnimationFrame(printerAnimId); printerAnimId = null; }
    if (dropTimerId) { clearInterval(dropTimerId); dropTimerId = null; }

    const d = DESIGNS.find((x) => x.id === activeDesignId) || DESIGNS[0];
    document.title = `${PAGE_META[activePage].label} · Design #${d.id}: ${d.name} — Jenny’s 3D Druckparadies`;
    root.innerHTML = buildFullWebsite(d);
    applyMode(currentMode, false);
    renderCart();
    initVaseCanvas();
    initLivePrinterCanvas();
    wireSubpageWidgets();

    // Wire real navigation, mega-menu, fullscreen menu, command palette, cart, quick-view
    root.querySelectorAll('[data-go-page]').forEach((b) => b.addEventListener('click', () => goToPage(b.getAttribute('data-go-page'))));
    root.querySelectorAll('[data-toggle-mega]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggleMega(); }));
    root.querySelectorAll('[data-open-fullmenu]').forEach((b) => b.addEventListener('click', () => toggleFullMenu(true)));
    root.querySelectorAll('[data-open-cmd]').forEach((b) => b.addEventListener('click', () => toggleCmd(true)));
    root.querySelectorAll('[data-inline-mode-btn], [data-toggle-mode-card]').forEach((b) => b.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true)));
    root.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', () => toggleCart(true)));
    root.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const prod = PRODUCTS.find((p) => p.id === b.getAttribute('data-quick-add'));
      if (prod) addToCart(prod);
    }));
    root.querySelectorAll('[data-qv-id]').forEach((b) => b.addEventListener('click', () => {
      const prod = PRODUCTS.find((p) => p.id === b.getAttribute('data-qv-id'));
      if (prod) openQuickView(prod);
    }));

    // Sync URL cleanly (?id=XX&page=YY)
    const nextUrl = `${location.pathname}?id=${d.id}&page=${activePage}`;
    if (history.replaceState) history.replaceState(null, '', nextUrl);
  }

  function loadDesign(id, page = 'home', respectDefaultMode = false) {
    const d = DESIGNS.find((x) => x.id === id) || DESIGNS[0];
    activeDesignId = d.id;
    activePage = PAGE_META[page] ? page : 'home';
    document.documentElement.setAttribute('data-design', d.id);

    if (respectDefaultMode) {
      let hasPref = false;
      try { hasPref = Boolean(localStorage.getItem(MODE_KEY)); } catch {}
      applyMode(hasPref ? currentMode : d.defaultMode, false);
    }

    barSelect.value = d.id;
    syncBarFav();
    renderCurrent();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function syncBarFav() {
    const on = favs.has(activeDesignId);
    barFavBtn.setAttribute('aria-pressed', String(on));
    barFavBtn.textContent = on ? '♥ Favorit' : '♡ Favorit';
  }

  /* Floating Switcher Bar */
  barSelect.innerHTML = DESIGNS.map((d) => `<option value="${d.id}">${d.id} · ${d.name}</option>`).join('');
  barSelect.addEventListener('change', (e) => loadDesign(e.target.value, activePage, false));

  function stepDesign(delta, showHint = false) {
    const idx = DESIGNS.findIndex((x) => x.id === activeDesignId);
    const next = DESIGNS[(idx + delta + DESIGNS.length) % DESIGNS.length];
    loadDesign(next.id, activePage, false);
    if (showHint) {
      showToast(`Design #${next.id} · ${next.name} (← / → · D: Light/Dark · F: Favorit)`);
    }
  }
  barPrev.addEventListener('click', () => stepDesign(-1, false));
  barNext.addEventListener('click', () => stepDesign(1, false));
  barModeBtn.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true));
  barFavBtn.addEventListener('click', () => {
    if (favs.has(activeDesignId)) { favs.delete(activeDesignId); showToast(`Design #${activeDesignId} entfernt`); }
    else { favs.add(activeDesignId); showToast(`Design #${activeDesignId} als Favorit gemerkt`); }
    saveFavs();
    syncBarFav();
  });

  // Close Mega-Menu when clicking outside
  document.addEventListener('click', (e) => {
    if (megaPanel.classList.contains('is-open') && !megaPanel.contains(e.target) && !e.target.closest('[data-toggle-mega]')) {
      toggleMega(false);
    }
  });

  /* Init from URL (?id=XX&page=YY) */
  const params = new URLSearchParams(location.search);
  applyMode(currentMode, false);
  loadDesign(params.get('id') || DESIGNS[0]?.id || '01', params.get('page') || 'home', true);
})();
