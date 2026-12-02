/* ==========================================================================
   Jenny's 3D Druckparadies — 20 Complete Finished Websites Renderer
   Builds each of the 20 unique website layouts, Light/Dark mode,
   interactive Shop + Cart Drawer, Live 3D Vase Configurator & Switcher Bar.
   ========================================================================== */

(() => {
  'use strict';

  const DESIGNS = window.JENNYS_DESIGNS || [];
  const PRODUCTS = window.JENNYS_PRODUCTS || [];
  const MODE_KEY = 'jennys3d_mode_v3';
  const FAV_KEY = 'jennys3d_site_favs_v3';

  const root = document.getElementById('website-root');
  const barSelect = document.getElementById('bar-select');
  const barPrev = document.getElementById('bar-prev');
  const barNext = document.getElementById('bar-next');
  const barModeBtn = document.getElementById('bar-mode-btn');
  const barFavBtn = document.getElementById('bar-fav-btn');
  const toastEl = document.getElementById('site-toast');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }
  function fmtEuro(n) { return `${n.toFixed(2).replace('.', ',')} €`; }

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
    barModeBtn.textContent = mode === 'light' ? '☾ Dark' : '☀ Light';
    document.querySelectorAll('[data-inline-mode-btn]').forEach((b) => {
      b.textContent = mode === 'light' ? '☾ Dark' : '☀ Light';
    });
    if (save) { try { localStorage.setItem(MODE_KEY, mode); } catch {} }
  }

  /* Live Cart State */
  const cart = [
    { id: PRODUCTS[0].id, name: PRODUCTS[0].name, finish: PRODUCTS[0].finish, price: PRODUCTS[0].price, img: PRODUCTS[0].img, qty: 1 },
  ];

  const cartDrawer = document.getElementById('cart-drawer');
  const cartBackdrop = document.getElementById('cart-backdrop');
  function toggleCart(open) {
    cartDrawer.classList.toggle('is-open', open);
    cartBackdrop.classList.toggle('is-open', open);
  }
  document.getElementById('close-cart-btn').addEventListener('click', () => toggleCart(false));
  cartBackdrop.addEventListener('click', () => toggleCart(false));
  document.getElementById('cart-checkout-btn').addEventListener('click', () => showToast('Checkout-Vorschau · Bestellung simuliert'));

  function renderCart() {
    const list = document.getElementById('cart-items');
    let total = 0;
    let count = 0;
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
        <div>
          <strong style="display:block;">${it.name}</strong>
          <small style="color:var(--text-muted);">${it.finish} · ${fmtEuro(it.price)}</small>
        </div>
        <div style="display:flex;align-items:center;gap:0.35rem;">
          <button type="button" class="icon-pill" style="padding:0.2rem 0.5rem;" data-cd="-1" data-ci="${idx}">−</button>
          <span class="mono">${it.qty}</span>
          <button type="button" class="icon-pill" style="padding:0.2rem 0.5rem;" data-cd="1" data-ci="${idx}">+</button>
        </div>
      </div>`).join('');

    list.querySelectorAll('[data-cd]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.getAttribute('data-ci'));
      const d = Number(b.getAttribute('data-cd'));
      cart[i].qty += d;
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

  /* Navigation Builder (Tailored per Design Archetype) */
  function buildNav(d) {
    const modeLabel = currentMode === 'light' ? '☾ Dark' : '☀ Light';
    const linksHtml = d.navStyle === 'swiss'
      ? `<a href="#shop">01 Kollektion</a><a href="#konfigurator">02 3D-Konfigurator</a><a href="#atelier">03 Atelier</a><a href="#kontakt">04 Kontakt</a>`
      : `<a href="#shop">Online-Shop</a><a href="#konfigurator">3D-Konfigurator</a><a href="#atelier">Atelier &amp; Farben</a><a href="#kontakt">Kontakt</a>`;

    const rightControls = `
      <div class="site-nav-right">
        <button type="button" class="icon-pill" data-inline-mode-btn>${modeLabel}</button>
        <button type="button" class="icon-pill cart-pill" data-open-cart>Warenkorb (<span data-cart-count>1</span>)</button>
      </div>`;

    if (d.navStyle === 'sidebar') {
      return ''; // Sidebar rendered directly inside wrapper
    }
    if (d.navStyle === 'masthead') {
      return `
        <header class="site-nav-wrap nav--masthead">
          <div class="site-nav">
            <div style="width:100%;max-width:1340px;display:flex;justify-content:space-between;align-items:center;font-family:'JetBrains Mono',monospace;font-size:0.68rem;color:var(--text-gold);">
              <span>AUSGABE 2026 · MÜNCHEN</span>
              <span>PURE WHITE · PEARL · CHAMPAGNE · MAGENTA · CARBON</span>
              ${rightControls}
            </div>
            <a href="#top" class="masthead-title">Jenny’s 3D Druckparadies</a>
            <nav class="site-links">${linksHtml}</nav>
          </div>
        </header>`;
    }
    if (d.navStyle === 'couture') {
      return `
        <header class="site-nav-wrap nav--couture">
          <div class="site-nav">
            <div style="width:100%;max-width:1340px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;">
              <span class="mono" style="font-size:0.68rem;color:var(--text-gold);letter-spacing:0.16em;">MAISON 3D · 2026</span>
              <a href="#top" class="site-logo" style="font-size:1.85rem;">JENNY’S</a>
              <div style="justify-self:end;">${rightControls}</div>
            </div>
            <nav class="site-links" style="letter-spacing:0.08em;text-transform:uppercase;font-size:0.74rem;">${linksHtml}</nav>
          </div>
        </header>`;
    }

    const promo = d.navStyle === 'promo'
      ? `<div class="promo-ribbon">KOSTENLOSER ATELIER-VERSAND AB 120 € · 0.08 MM PRÄZISIONSDRUCK · HANDVEREDELT</div>`
      : '';
    const pillClass = (d.navStyle === 'pill' || d.navStyle === 'magenta' || d.navStyle === 'minimal' || d.navStyle === 'poster') ? 'nav--pill' : '';
    const dockExtra = d.navStyle === 'dock'
      ? `<nav class="spatial-bottom-dock" aria-label="Spatial Dock Navigation">
           <a href="#top" class="is-hl">Start</a>
           <a href="#shop">Shop</a>
           <a href="#konfigurator">3D-Studio</a>
           <a href="#atelier">Atelier</a>
           <a href="#kontakt">Kontakt</a>
         </nav>`
      : '';

    return `
      ${promo}
      <header class="site-nav-wrap ${pillClass}">
        <div class="site-nav">
          <a href="#top" class="site-logo">Jenny’s <small>3D Druckparadies</small></a>
          ${d.navStyle === 'dock' ? '' : `<nav class="site-links">${linksHtml}</nav>`}
          ${rightControls}
        </div>
      </header>
      ${dockExtra}`;
  }

  /* Bespoke Hero Builder (20 Distinct Website First Impressions!) */
  function buildHero(d) {
    const actions = `
      <div class="hero-btns">
        <a href="#shop" class="s-btn-primary">${d.ctaPrimary}</a>
        <a href="#konfigurator" class="s-btn-secondary">${d.ctaSecondary}</a>
      </div>`;

    switch (d.heroStyle) {
      case 'centered-halo':
        return `
          <section class="hero-sec"><div class="wrap hero-halo-grid">
            <div class="halo-chip s-glass">
              <span class="s-eyebrow">Auflösung</span>
              <strong>0.08 mm</strong>
              <span style="font-size:0.82rem;color:var(--text-muted);">Nahtloser Spiralpfad in Pearl White &amp; Champagne Gold</span>
            </div>
            <div style="text-align:center;">
              <div class="halo-photo" style="max-width:440px;margin:0 auto 1.4rem;"><img src="${d.heroImage}" alt="${d.name}" /></div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2.2rem,4vw,3.4rem);">${d.headline}</h1>
              <p class="hero-p" style="margin-inline:auto;">${d.sub}</p>
              <div class="hero-btns" style="justify-content:center;"><a href="#shop" class="s-btn-primary">${d.ctaPrimary}</a><a href="#konfigurator" class="s-btn-secondary">${d.ctaSecondary}</a></div>
            </div>
            <div class="halo-chip s-glass">
              <span class="s-eyebrow">Markenpalette</span>
              <strong>5 Farben</strong>
              <span style="font-size:0.82rem;color:var(--text-muted);">Pure White · Pearl · Gold · Magenta · Carbon</span>
            </div>
          </div></section>`;

      case 'split-50':
      case 'monolith':
      case 'magenta-block':
      case 'collector-drop':
        const panelCls = d.heroStyle === 'magenta-block'
          ? 'is-magenta-panel'
          : (d.heroStyle === 'monolith' || d.heroStyle === 'collector-drop' ? 'is-carbon-panel' : '');
        const extraDrop = d.heroStyle === 'collector-drop'
          ? `<div class="mono" style="margin-bottom:1.2rem;padding:0.75rem 1rem;border-radius:14px;border:1px solid rgba(200,164,93,0.45);font-size:0.78rem;color:var(--champagne-light);">SERIENNUMMER NR. 014 / 050 · INKL. SIGNIERTEM ZERTIFIKAT · 179,00 €</div>`
          : '';
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-split-box">
              <div class="hero-split-copy ${panelCls}">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1">${d.headline}</h1>
                <p class="hero-p">${d.sub}</p>
                ${extraDrop}
                ${actions}
              </div>
              <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
            </div>
          </div></section>`;

      case 'double-frame':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-double-frame">
              <img src="${d.heroImage}" alt="${d.name}" />
              <div class="veil"></div>
              <div class="double-card s-glass">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="font-size:clamp(2.2rem,4.2vw,3.8rem);">${d.headline}</h1>
                <p class="hero-p">${d.sub}</p>
                ${actions}
              </div>
              <div class="double-card s-glass" style="display:grid;grid-template-columns:96px 1fr;gap:1rem;align-items:center;">
                <img src="./assets/product-lamp.jpg" alt="Solis Pleat" style="width:96px;height:110px;object-fit:cover;border-radius:14px;" />
                <div>
                  <span class="mono" style="font-size:0.68rem;color:var(--text-gold);">HIGHLIGHT 2026</span>
                  <strong style="display:block;font-size:1.1rem;margin:0.2rem 0;">Solis Pleat N°04</strong>
                  <span style="font-size:0.8rem;color:var(--text-muted);display:block;margin-bottom:0.55rem;">Pearl Silk &amp; Magenta Core · 149 €</span>
                  <button type="button" class="btn-add" data-quick-add="solis-lamp">+ In Warenkorb</button>
                </div>
              </div>
            </div>
          </div></section>`;

      case 'couture-center':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-couture-center">
              <img src="${d.heroImage}" alt="${d.name}" />
              <div class="veil"></div>
              <div class="couture-inner s-glass">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1">${d.headline}</h1>
                <p class="hero-p">${d.sub}</p>
                ${actions}
              </div>
            </div>
          </div></section>`;

      case 'magazine':
        return `
          <section class="hero-sec"><div class="wrap hero-magazine">
            <div class="mag-col">
              <div>
                <span class="s-eyebrow">Titelstory</span>
                <h1 class="hero-h1" style="font-size:clamp(2rem,3.1vw,2.9rem);">${d.headline}</h1>
                <p class="hero-p" style="font-size:0.9rem;">${d.sub}</p>
              </div>
              <div class="hero-btns"><a href="#shop" class="s-btn-primary">${d.ctaPrimary}</a></div>
            </div>
            <div class="mag-photo"><img src="${d.heroImage}" alt="${d.name}" /></div>
            <div class="mag-col">
              <div>
                <span class="s-eyebrow">In dieser Ausgabe</span>
                <div style="display:grid;gap:0.85rem;margin-top:1rem;font-size:0.84rem;">
                  <div style="padding-bottom:0.65rem;border-bottom:1px solid var(--border-line);"><strong class="mono" style="color:var(--text-gold);">01</strong> Aura Spiral Vasen in Pearl &amp; Gold</div>
                  <div style="padding-bottom:0.65rem;border-bottom:1px solid var(--border-line);"><strong class="mono" style="color:var(--text-gold);">02</strong> Solis Lichtobjekte mit Magenta-Kern</div>
                  <div style="padding-bottom:0.65rem;border-bottom:1px solid var(--border-line);"><strong class="mono" style="color:var(--text-gold);">03</strong> Carbon Black Architektur-Gefäße</div>
                  <div><strong class="mono" style="color:var(--text-gold);">04</strong> Live 3D-Konfigurator im Atelier</div>
                </div>
              </div>
              <a href="#konfigurator" class="s-btn-secondary">Zum 3D-Studio →</a>
            </div>
          </div></section>`;

      case 'passepartout':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-passepartout">
              <div class="passepartout-img"><img src="${d.heroImage}" alt="${d.name}" /></div>
              <div class="passepartout-foot">
                <div>
                  <span class="s-eyebrow">${d.eyebrow}</span>
                  <h1 class="hero-h1" style="margin-bottom:0;">${d.headline}</h1>
                </div>
                <div>
                  <p class="hero-p" style="margin-bottom:1.1rem;">${d.sub}</p>
                  ${actions}
                </div>
              </div>
            </div>
          </div></section>`;

      case 'configurator-hero':
        return `
          <section class="hero-sec" id="hero-3d"><div class="wrap">
            <div style="margin-bottom:1.5rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:1rem;">
              <div>
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="margin-bottom:0;font-size:clamp(2.2rem,4.2vw,3.7rem);">${d.headline}</h1>
              </div>
              <p class="hero-p" style="margin:0;max-width:44ch;font-size:0.92rem;">${d.sub}</p>
            </div>
            ${buildConfiguratorMarkup()}
          </div></section>`;

      case 'boutique-hero':
        return `
          <section class="hero-sec" style="padding-bottom:1rem;"><div class="wrap">
            <div class="hero-lens-frame" style="min-height:390px;">
              <img src="${d.heroImage}" alt="${d.name}" />
              <div class="veil"></div>
              <div class="hero-lens-card s-glass" style="padding:1.8rem 2.2rem;">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="font-size:clamp(2.1rem,3.8vw,3.3rem);">${d.headline}</h1>
                <p class="hero-p" style="margin-bottom:1.1rem;">${d.sub}</p>
                ${actions}
              </div>
            </div>
          </div></section>`;

      case 'split-lookbook':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-split-box">
              <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
              <div class="hero-split-copy" style="gap:1rem;">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="font-size:clamp(2rem,3.4vw,3.1rem);margin:0;">${d.headline}</h1>
                <p class="hero-p" style="margin:0;">${d.sub}</p>
                <div style="display:grid;gap:0.65rem;margin:0.4rem 0;">
                  ${PRODUCTS.slice(0, 3).map((p) => `
                    <div style="display:grid;grid-template-columns:58px 1fr auto;gap:0.75rem;align-items:center;padding:0.55rem;border-radius:14px;border:1px solid var(--border-line);background:var(--bg-page);">
                      <img src="${p.img}" alt="${p.name}" style="width:58px;height:58px;border-radius:10px;object-fit:cover;" />
                      <div><strong style="display:block;font-size:0.86rem;">${p.name}</strong><span class="mono" style="font-size:0.74rem;color:var(--text-gold);">${fmtEuro(p.price)}</span></div>
                      <button type="button" class="btn-add" data-quick-add="${p.id}">+ Korb</button>
                    </div>`).join('')}
                </div>
              </div>
            </div>
          </div></section>`;

      case 'stl-hero':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-split-box">
              <div class="hero-split-copy is-carbon-panel">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1">${d.headline}</h1>
                <p class="hero-p">${d.sub}</p>
                ${actions}
              </div>
              <div class="hero-split-copy" style="background:var(--bg-elevated);gap:1rem;">
                <span class="s-eyebrow">Sofort-Slicing Simulator</span>
                <div style="border:1.5px dashed var(--border-gold);border-radius:18px;padding:1.4rem;text-align:center;background:var(--bg-subtle);">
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
              </div>
            </div>
          </div></section>`;

      case 'swiss-grid':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-swiss">
              <div class="swiss-cell">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="text-transform:uppercase;letter-spacing:-0.03em;">${d.headline}</h1>
                <p class="hero-p">${d.sub}</p>
                ${actions}
              </div>
              <div class="swiss-media-stack">
                <img src="${d.heroImage}" alt="${d.name}" />
                <div class="swiss-specs">
                  <div><strong style="display:block;color:var(--text-gold);">0.08 MM</strong>SCHICHT</div>
                  <div><strong style="display:block;color:var(--text-gold);">5 FARBEN</strong>PALETTE</div>
                  <div><strong style="display:block;color:var(--text-magenta);">48 STD.</strong>EXPRESS</div>
                </div>
              </div>
            </div>
          </div></section>`;

      case 'ceramic-soft':
        return `
          <section class="hero-sec"><div class="wrap hero-ceramic">
            <div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1">${d.headline}</h1>
              <p class="hero-p">${d.sub}</p>
              ${actions}
            </div>
            <div class="ceramic-arch"><img src="${d.heroImage}" alt="${d.name}" /></div>
          </div></section>`;

      case 'typo-poster':
        return `
          <section class="hero-sec"><div class="wrap hero-poster">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="poster-giant">FORM <span class="poster-inline-pill"><img src="${d.heroImage}" alt="3D Skulptur" /></span> LICHT<br/><em>&amp; SCHICHT</em></h1>
            <p class="hero-p" style="margin-inline:auto;">${d.sub}</p>
            <div class="hero-btns" style="justify-content:center;"><a href="#shop" class="s-btn-primary">${d.ctaPrimary}</a><a href="#konfigurator" class="s-btn-secondary">${d.ctaSecondary}</a></div>
            <div class="marquee-band">PURE WHITE · PEARL WHITE · CHAMPAGNE GOLD · PREMIUM MAGENTA · CARBON BLACK</div>
          </div></section>`;

      case 'mosaic-3':
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-mosaic">
              <div class="mosaic-tile">
                <img src="./assets/atelier-showroom.jpg" alt="Atelier Showroom" />
                <div class="mosaic-float s-glass">
                  <span class="s-eyebrow">${d.eyebrow}</span>
                  <h1 class="hero-h1" style="font-size:clamp(1.9rem,3vw,2.7rem);margin:0.45rem 0 0.7rem;">${d.headline}</h1>
                  ${actions}
                </div>
              </div>
              <div class="mosaic-tile"><img src="./assets/product-lamp.jpg" alt="Lichtobjekte" /></div>
              <div class="mosaic-tile"><img src="./assets/product-carbon.jpg" alt="Carbon Edition" /></div>
            </div>
          </div></section>`;

      case 'sidebar-gallery':
      case 'flagship-ops':
      case 'lens':
      default:
        return `
          <section class="hero-sec"><div class="wrap">
            <div class="hero-lens-frame">
              <img src="${d.heroImage}" alt="${d.name}" />
              <div class="veil"></div>
              <div class="hero-lens-card s-glass">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1">${d.headline}</h1>
                <p class="hero-p">${d.sub}</p>
                ${actions}
              </div>
            </div>
          </div></section>`;
    }
  }

  /* Reusable Live 3D Vase Configurator Section (Strictly in the 5 Brand Colors!) */
  function buildConfiguratorMarkup() {
    return `
      <div class="config-box s-glass">
        <div class="config-canvas-col" id="site-vase-wrap">
          <canvas id="site-vase-canvas" width="540" height="410"></canvas>
          <span class="prod-sku" style="left:1rem;top:1rem;">3D Live-Vorschau · Ziehen zum Drehen</span>
        </div>
        <div class="config-controls-col">
          <div style="display:grid;gap:0.95rem;">
            <div>
              <span class="s-eyebrow">3D-Studio · Echtzeit</span>
              <h3 style="margin:0.35rem 0 0;font-family:var(--site-display-font);font-size:1.85rem;">Aura Vase konfigurieren</h3>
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

  /* Complete Multi-Section Website Body */
  function buildFullWebsite(d) {
    const opsSection = d.id === '20'
      ? `
        <section class="page-sec" id="ops"><div class="wrap">
          <div class="sec-head">
            <div><span class="s-eyebrow">Transparentes Atelier · Live Warenverwaltung</span><h2>Filament-Lager &amp; Drucker-Status</h2></div>
            <span class="mono" style="font-size:0.76rem;color:var(--text-gold);">3 Drucker aktiv · Versand in 48–72h</span>
          </div>
          <div class="ops-strip">
            <div class="ops-tile s-glass"><strong>Pure White</strong><div class="ops-bar"><i style="width:82%;"></i></div><span class="mono" style="font-size:0.72rem;">820 g · Bereit</span></div>
            <div class="ops-tile s-glass"><strong>Pearl White</strong><div class="ops-bar"><i style="width:91%;"></i></div><span class="mono" style="font-size:0.72rem;">910 g · Bereit</span></div>
            <div class="ops-tile s-glass"><strong>Champagne Gold</strong><div class="ops-bar"><i style="width:68%;"></i></div><span class="mono" style="font-size:0.72rem;">680 g · Bereit</span></div>
            <div class="ops-tile s-glass" style="border-color:rgba(184,21,94,0.45);"><strong>Premium Magenta</strong><div class="ops-bar"><i style="width:24%;"></i></div><span class="mono" style="font-size:0.72rem;color:var(--text-magenta);">240 g · Nachbestellt</span></div>
            <div class="ops-tile s-glass"><strong>Carbon Black</strong><div class="ops-bar"><i style="width:76%;"></i></div><span class="mono" style="font-size:0.72rem;">760 g · Bereit</span></div>
          </div>
        </div></section>`
      : '';

    const configSection = d.heroStyle === 'configurator-hero'
      ? '' // Already rendered in Hero for Design 11!
      : `
        <section class="page-sec" id="konfigurator"><div class="wrap">
          <div class="sec-head">
            <div><span class="s-eyebrow">Individuelle Maßanfertigung</span><h2>Live 3D-Produktkonfigurator</h2></div>
            <span style="font-size:0.86rem;color:var(--text-muted);max-width:42ch;">Drehe das Modell, wähle Maße und eines deiner 5 Atelier-Filamente für sofortigen Preis &amp; Druckzeit.</span>
          </div>
          ${buildConfiguratorMarkup()}
        </div></section>`;

    const mainContent = `
      <main id="top">
        ${buildHero(d)}

        <!-- Online-Shop Section -->
        <section class="page-sec" id="shop"><div class="wrap">
          <div class="sec-head">
            <div>
              <span class="s-eyebrow">Online-Shop · Handgefertigt</span>
              <h2>Kuratierte 3D-Kollektion 2026</h2>
            </div>
            <div class="cat-pills" id="shop-cat-pills">
              <button type="button" class="cat-pill is-active" data-scat="all">Alle (6)</button>
              <button type="button" class="cat-pill" data-scat="Vasen">Vasen</button>
              <button type="button" class="cat-pill" data-scat="Lichtobjekte">Licht</button>
              <button type="button" class="cat-pill" data-scat="Kunstobjekte">Kunst</button>
              <button type="button" class="cat-pill" data-scat="Carbon Edition">Carbon</button>
            </div>
          </div>

          <div class="shop-grid" id="shop-grid">
            ${PRODUCTS.map((p) => `
              <article class="prod-card s-glass" data-pcat="${p.category}">
                <div class="prod-media">
                  <img src="${p.img}" alt="${p.name}" loading="lazy" />
                  <span class="prod-sku">${p.sku}</span>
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

        ${configSection}
        ${opsSection}

        <!-- Atelier & 5-Color Craft Section -->
        <section class="page-sec" id="atelier"><div class="wrap craft-grid">
          <div class="craft-photo"><img src="./assets/atelier-materials.jpg" alt="Fünf 3D-Druck Filamente auf Liquid Glass" loading="lazy" /></div>
          <div>
            <span class="s-eyebrow">Atelier-Philosophie · 5 Signature-Töne</span>
            <h2 style="margin:0.5rem 0 0.8rem;font-family:var(--site-display-font);font-size:clamp(2rem,3.4vw,3rem);line-height:1.06;">Präzision trifft auf <em>Couture-Materialien.</em></h2>
            <p style="margin:0;color:var(--text-muted);font-size:0.94rem;">
              Jedes Objekt entsteht im klimatisierten 3D-Atelier aus sorgfältig selektierten Filamenten in
              Pure White, Pearl White, Champagne Gold, Premium Magenta und Carbon Black.
            </p>
            <div class="craft-points">
              <div class="craft-point s-glass"><span class="craft-num">01</span><div><strong>0.08 mm Mikroschicht</strong><div style="font-size:0.82rem;color:var(--text-muted);">Seidenmatte, nahezu nahtlose Oberflächen mit feiner Lichtbrechung.</div></div></div>
              <div class="craft-point s-glass"><span class="craft-num">02</span><div><strong>Handveredelt &amp; Zertifiziert</strong><div style="font-size:0.82rem;color:var(--text-muted);">Jedes Stück wird von Jenny persönlich geprüft und sicher verpackt.</div></div></div>
              <div class="craft-point s-glass"><span class="craft-num">03</span><div><strong>Maßanfertigung auf Wunsch</strong><div style="font-size:0.82rem;color:var(--text-muted);">Eigene STL-Dateien, Bodengravuren &amp; Sondergrößen in wenigen Tagen.</div></div></div>
            </div>
          </div>
        </div></section>

        <!-- Carbon Contrast Testimonial & Newsletter -->
        <section class="page-sec" id="kontakt"><div class="wrap">
          <div class="carbon-band">
            <div>
              <div style="color:var(--champagne-light);letter-spacing:0.2em;font-size:0.9rem;">★★★★★</div>
              <blockquote>„Man vergisst sofort, dass diese Skulpturen 3D-gedruckt sind — das Pearl-Finish mit Champagne Gold wirkt wie aus einer Mailänder Designgalerie.“</blockquote>
              <div class="mono" style="margin-top:1rem;font-size:0.74rem;color:var(--champagne-light);">CLARA V. · INNENARCHITEKTIN · VERIFIZIERTER KAUF</div>
            </div>
            <div style="padding:1.5rem;border-radius:20px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
              <span class="s-eyebrow" style="color:var(--champagne-light);">Atelier-Post</span>
              <h3 style="margin:0.45rem 0;font-family:var(--site-display-font);font-size:1.6rem;">Neue Editionen zuerst sichern</h3>
              <p style="margin:0 0 1rem;font-size:0.84rem;color:#c8c5bd;">Erhalte Einladungen zu limitierten Kleinserien &amp; 10 % Willkommensbonus.</p>
              <form id="newsletter-form" style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <input type="email" required placeholder="deine@email.de" style="flex:1;min-width:160px;padding:0.68rem 1rem;border-radius:999px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;" />
                <button type="submit" class="s-btn-primary">Anmelden</button>
              </form>
            </div>
          </div>
        </div></section>
      </main>

      <footer class="site-footer"><div class="wrap footer-grid">
        <div>
          <a href="#top" class="site-logo" style="margin-bottom:0.65rem;">Jenny’s <small>3D Druckparadies</small></a>
          <p style="margin:0;color:var(--text-muted);font-size:0.84rem;max-width:34ch;">Premium 3D Design Studio für skulpturale Wohnobjekte, Lichtkunst, 3D-Konfiguration und Kleinserien.</p>
        </div>
        <div><h4>Shop</h4><a href="#shop">Vasen &amp; Skulpturen</a><a href="#shop">Lichtobjekte</a><a href="#shop">Carbon Edition</a><a href="#konfigurator">3D-Konfigurator</a></div>
        <div><h4>Atelier</h4><a href="#atelier">Über Jenny</a><a href="#atelier">5 Markenfarben</a><a href="#kontakt">Maßanfertigung</a><a href="#kontakt">Versand &amp; Pflege</a></div>
        <div><h4>Rechtliches</h4><a href="#kontakt">Impressum</a><a href="#kontakt">Datenschutz</a><a href="#kontakt">AGB &amp; Widerruf</a><span class="mono" style="font-size:0.7rem;color:var(--text-gold);">Entwurf #${d.id} · ${d.name}</span></div>
      </div></footer>`;

    if (d.navStyle === 'sidebar') {
      const modeLabel = currentMode === 'light' ? '☾ Dark' : '☀ Light';
      return `
        <div class="has-sidebar-layout">
          <aside class="left-rail">
            <div>
              <a href="#top" class="site-logo" style="flex-direction:column;align-items:flex-start;gap:0.15rem;">Jenny’s <small>3D Druckparadies</small></a>
              <nav class="site-links">
                <a href="#top">Showroom</a>
                <a href="#shop">Online-Shop</a>
                <a href="#konfigurator">3D-Konfigurator</a>
                <a href="#atelier">5 Markenfarben</a>
                <a href="#kontakt">Kontakt</a>
              </nav>
            </div>
            <div style="display:grid;gap:0.45rem;">
              <button type="button" class="icon-pill" style="justify-content:center;" data-inline-mode-btn>${modeLabel}</button>
              <button type="button" class="icon-pill cart-pill" style="justify-content:center;" data-open-cart>Warenkorb (<span data-cart-count>1</span>)</button>
            </div>
          </aside>
          <div>${mainContent}</div>
        </div>`;
    }

    return `${buildNav(d)}${mainContent}`;
  }

  /* 3D Rotating Vase Canvas Controller (Strictly in the 5 Brand Colors!) */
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

    const st = { h: 240, t: 125, r: 14, c: 'pearl', rot: 0.4, drag: false, lx: 0 };

    function updateMetrics() {
      document.getElementById('sv-h-out').textContent = `${st.h} mm`;
      document.getElementById('sv-t-out').textContent = `${st.t}°`;
      document.getElementById('sv-r-out').textContent = `${st.r}`;
      const w = Math.round(78 + (st.h - 120) * 0.85 + st.r * 1.4);
      const mins = Math.round(w * 2.1);
      const price = Math.round((46 + w * 0.24) * PAL[st.c].mult);
      document.getElementById('sv-weight').textContent = `${w} g`;
      document.getElementById('sv-time').textContent = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
      document.getElementById('sv-price').textContent = `${price} €`;
      st.price = price;
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const pal = PAL[st.c];
      const layers = 42, segs = Math.max(46, st.r * 4);
      const scaleH = (0.54 + ((st.h - 140) / 180) * 0.26) * h;
      const cx = w / 2, baseY = h * 0.88, twist = (st.t * Math.PI) / 180;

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
            const fl = Math.sin(ang * st.r + t * twist) * amp;
            const sl = Math.cos(ang * st.r + t * twist) * (amp * 0.24);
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

    function loop() {
      if (!st.drag) st.rot += 0.0055;
      draw();
      vaseAnimId = requestAnimationFrame(loop);
    }

    wrap.addEventListener('pointerdown', (e) => { st.drag = true; st.lx = e.clientX; });
    window.addEventListener('pointermove', (e) => { if (!st.drag) return; st.rot += (e.clientX - st.lx) * 0.012; st.lx = e.clientX; });
    window.addEventListener('pointerup', () => { st.drag = false; });

    document.getElementById('sv-h').addEventListener('input', (e) => { st.h = Number(e.target.value); updateMetrics(); });
    document.getElementById('sv-t').addEventListener('input', (e) => { st.t = Number(e.target.value); updateMetrics(); });
    document.getElementById('sv-r').addEventListener('input', (e) => { st.r = Number(e.target.value); updateMetrics(); });
    document.querySelectorAll('#sv-swatches [data-sv-c]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('#sv-swatches [data-sv-c]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      st.c = b.getAttribute('data-sv-c');
      updateMetrics();
    }));
    document.getElementById('sv-add-btn').addEventListener('click', () => {
      addToCart({
        id: `custom-${st.c}-${st.h}-${st.r}`,
        name: `Wunsch-Vase (${st.h} mm · ${st.r} Rippen)`,
        finish: PAL[st.c].label,
        price: st.price,
        img: './assets/hero-sculpture.jpg',
      });
    });

    updateMetrics();
    loop();
  }

  /* Load & Render Any Design 01–20 */
  let activeDesignId = '01';

  function loadDesign(id, respectDefaultMode = false) {
    const d = DESIGNS.find((x) => x.id === id) || DESIGNS[0];
    activeDesignId = d.id;
    document.documentElement.setAttribute('data-design', d.id);
    document.title = `Entwurf ${d.id}/20: ${d.name} — Jenny’s 3D Druckparadies`;

    if (respectDefaultMode) {
      let hasUserPref = false;
      try { hasUserPref = Boolean(localStorage.getItem(MODE_KEY)); } catch {}
      applyMode(hasUserPref ? currentMode : d.defaultMode, false);
    }

    root.innerHTML = buildFullWebsite(d);
    barSelect.value = d.id;
    syncBarFav();
    renderCart();
    initVaseCanvas();

    // Wire inline header controls, quick-add buttons, shop filter, STL demo, newsletter
    root.querySelectorAll('[data-inline-mode-btn]').forEach((b) => b.addEventListener('click', () => {
      applyMode(currentMode === 'light' ? 'dark' : 'light', true);
    }));
    root.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', () => toggleCart(true)));
    root.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', () => {
      const prod = PRODUCTS.find((p) => p.id === b.getAttribute('data-quick-add'));
      if (prod) addToCart(prod);
    }));
    root.querySelectorAll('#shop-cat-pills [data-scat]').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('#shop-cat-pills [data-scat]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const cat = b.getAttribute('data-scat');
      root.querySelectorAll('#shop-grid .prod-card').forEach((card) => {
        card.style.display = (cat === 'all' || card.getAttribute('data-pcat') === cat) ? 'flex' : 'none';
      });
    }));
    root.querySelectorAll('[data-stl-demo]').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('[data-stl-demo]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const [name, vol, time, price] = b.getAttribute('data-stl-demo').split('|');
      document.getElementById('hero-stl-vol').textContent = vol;
      document.getElementById('hero-stl-time').textContent = time;
      document.getElementById('hero-stl-price').textContent = price;
      showToast(`STL-Analyse fertig: ${name} (${price})`);
    }));
    root.getElementById?.('newsletter-form');
    const nf = document.getElementById('newsletter-form');
    nf?.addEventListener('submit', (e) => {
      e.preventDefault();
      nf.reset();
      showToast('Vielen Dank! Du bist für exklusive Editionen vorgemerkt.');
    });

    // Update URL cleanly without reload
    const nextUrl = `${location.pathname}?id=${d.id}`;
    if (history.replaceState) history.replaceState(null, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function syncBarFav() {
    const on = favs.has(activeDesignId);
    barFavBtn.setAttribute('aria-pressed', String(on));
    barFavBtn.textContent = on ? '♥ Favorit' : '♡ Favorit';
  }

  /* Populate Floating Switcher Dropdown */
  barSelect.innerHTML = DESIGNS.map((d) => `<option value="${d.id}">${d.id} · ${d.name}</option>`).join('');
  barSelect.addEventListener('change', (e) => loadDesign(e.target.value, false));

  function stepDesign(delta) {
    const idx = DESIGNS.findIndex((x) => x.id === activeDesignId);
    const next = DESIGNS[(idx + delta + DESIGNS.length) % DESIGNS.length];
    loadDesign(next.id, false);
  }
  barPrev.addEventListener('click', () => stepDesign(-1));
  barNext.addEventListener('click', () => stepDesign(1));
  barModeBtn.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true));
  barFavBtn.addEventListener('click', () => {
    if (favs.has(activeDesignId)) { favs.delete(activeDesignId); showToast(`Webseite #${activeDesignId} entfernt`); }
    else { favs.add(activeDesignId); showToast(`Webseite #${activeDesignId} als Favorit gemerkt`); }
    saveFavs();
    syncBarFav();
  });

  /* Init from ?id=XX */
  const params = new URLSearchParams(location.search);
  const startId = params.get('id') || '01';
  applyMode(currentMode, false);
  loadDesign(startId, true);
})();
