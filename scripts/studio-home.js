/* ==========================================================================
   Jenny's 3D Druckparadies — Produktion Startseite Controller (Schritt 1)
   Konzept A: Modernes 2026 Liquid-Glass Bento
   Light Mode: Gold, Weiß & Magenta · Dark Mode: Carbon Black
   Saison-Schalter: ✦ Gold-Funken · ❄ Winter-Schnee · ○ Aus
   ========================================================================== */

(() => {
  'use strict';

  const PRODUCTS = window.JENNYS_PRODUCTS_V2 || [];
  const MODE_KEY = 'jennys3d_home_mode_v1';

  const toastEl = document.getElementById('site-toast');
  const scrollRail = document.getElementById('scroll-rail');
  const modeBtn = document.getElementById('mode-toggle-btn');
  const mobModeBtn = document.getElementById('mob-mode-btn');
  const seasonBtn = document.getElementById('season-toggle-btn');
  const mobSeasonBtn = document.getElementById('mob-season-btn');
  const heroImg = document.getElementById('hero-main-img');
  const heroEyebrow = document.getElementById('hero-eyebrow');

  const prodGrid = document.getElementById('home-products-grid');
  const qvBackdrop = document.getElementById('qv-backdrop');
  const qvModal = document.getElementById('qv-modal');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartBackdrop = document.getElementById('cart-backdrop');
  const mobileSheet = document.getElementById('mobile-sheet');

  let seasonMode = 'winter'; // 'winter' | 'gold' | 'off'
  let activeCat = 'all';

  /* Toast & Format */
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }
  function fmtEuro(n) { return `${n.toFixed(2).replace('.', ',')} €`; }

  /* Scroll Progress Hairline */
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollRail) scrollRail.style.width = `${h > 0 ? Math.min(100, (window.scrollY / h) * 100).toFixed(1) : 0}%`;
  }, { passive: true });

  /* Specular Liquid-Glass Pointer Caustic + 3D Tilt */
  document.addEventListener('pointermove', (e) => {
    const g = e.target.closest?.('.s-glass');
    if (g) {
      const r = g.getBoundingClientRect();
      g.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      g.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    }
  }, { passive: true });

  function bindTiltCards(scope = document) {
    scope.querySelectorAll('.fx-tilt').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(920px) rotateX(${(-py * 6.5).toFixed(2)}deg) rotateY(${(px * 7.5).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* Respect saved Light (Champagner-Gold) / Dark (Nacht-Atelier) preference */
  const initMode = (() => { try { return localStorage.getItem(MODE_KEY) || 'light'; } catch (_) { return 'light'; } })();
  document.documentElement.setAttribute('data-mode', initMode);
  window.JennysWinterFX?.setDark(initMode === 'dark');

  /* ==========================================================================
     Upgraded Seasonal Mode (🎄 Weihnacht · ✦ Silber & Gold · ○ Aus)
     ========================================================================== */
  function applySeason(mode, notify = false) {
    seasonMode = mode;
    document.documentElement.setAttribute('data-season', mode);
    window.JennysWinterFX?.setMode(mode);
    const lbl = mode === 'winter' ? '🎄 Weihnacht' : (mode === 'gold' ? '✦ Silber & Gold' : '○ Aus');
    if (seasonBtn) {
      seasonBtn.textContent = lbl;
      seasonBtn.classList.toggle('is-winter', mode === 'winter');
    }
    if (mobSeasonBtn) mobSeasonBtn.textContent = `Effekt: ${lbl}`;
    if (heroImg) {
      heroImg.src = mode === 'winter' ? './assets/winter-sculpture-snow.jpg' : './assets/liquid-glass-gold-hero.jpg';
    }
    if (heroEyebrow) {
      heroEyebrow.textContent = mode === 'winter'
        ? '🎄 Weihnachts-Edition 2026 · 0,08 mm Handfinish & Frost-Box'
        : 'Premium 3D Design Studio · Liquid Glass & 0,08 mm Handfinish';
    }
    if (notify) {
      showToast(mode === 'winter'
        ? '🎄 Weihnachts-Design & Silber-Schneekristalle aktiv!'
        : (mode === 'gold' ? '✦ Ganzjahres-Design mit Silber- & Gold-Funken' : '○ Saison-Effekte ausgeschaltet'));
    }
  }
  const SEASON_SEQ = ['winter', 'gold', 'off'];
  function cycleSeason() {
    applySeason(SEASON_SEQ[(SEASON_SEQ.indexOf(seasonMode) + 1) % SEASON_SEQ.length], true);
  }
  seasonBtn?.addEventListener('click', cycleSeason);
  mobSeasonBtn?.addEventListener('click', cycleSeason);
  applySeason('winter', false);

  /* ==========================================================================
     Live Cart Drawer & Quick-View Lightbox
     ========================================================================== */
  const cart = PRODUCTS.length
    ? [{ id: PRODUCTS[0].id, name: PRODUCTS[0].name, finish: PRODUCTS[0].finish, price: PRODUCTS[0].price, img: PRODUCTS[0].img, qty: 1 }]
    : [];

  function toggleCart(open) {
    cartDrawer.classList.toggle('is-open', open);
    cartBackdrop.classList.toggle('is-open', open);
  }

  function renderCart() {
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

    const list = document.getElementById('cart-items');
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
    const f = cart.find((x) => x.id === prod.id);
    if (f) f.qty++; else cart.push({ ...prod, qty: 1 });
    renderCart();
    showToast(`„${prod.name}“ in den Warenkorb gelegt`);
  }

  function openQuickView(p) {
    let chosenFinish = p.finish;
    qvModal.innerHTML = `
      <div class="qv-media"><img src="${p.img}" alt="${p.name}" /></div>
      <div class="qv-body">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
            <span class="s-eyebrow">${p.category} · ${p.sku}</span>
            <button type="button" class="icon-pill" id="qv-close">✕</button>
          </div>
          <h3 style="margin:0;font-family:var(--site-display-font);font-size:2rem;line-height:1.08;">${p.name}</h3>
          <div class="mono" style="font-size:1.25rem;font-weight:600;margin:0.55rem 0 0.9rem;color:var(--text-magenta);">${fmtEuro(p.price)}</div>
          <p style="margin:0 0 1rem;font-size:0.86rem;color:var(--text-muted);">Präzisionsgefertigt auf 0,08 mm im Atelier von Jenny’s 3D Druckparadies. Wähle dein Wunsch-Finish:</p>
          <span style="font-size:0.76rem;font-weight:600;">Finish: <span id="qv-fin-lbl" style="color:var(--text-gold);">${chosenFinish}</span></span>
          <div class="swatch-row" style="margin-bottom:1rem;">
            <button type="button" class="swatch-dot" style="background:#FFFFFF;" data-qvf="Pure White Matte" title="Pure White"></button>
            <button type="button" class="swatch-dot is-active" style="background:#F6F4EF;" data-qvf="Pearl White Silk" title="Pearl White"></button>
            <button type="button" class="swatch-dot" style="background:#C8A45D;" data-qvf="Champagne Gold Silk" title="Champagne Gold"></button>
            <button type="button" class="swatch-dot" style="background:#B8155E;" data-qvf="Premium Magenta Gloss" title="Premium Magenta"></button>
            <button type="button" class="swatch-dot" style="background:#111215;" data-qvf="Carbon Black PA-CF" title="Carbon Black"></button>
          </div>
          <label style="display:block;font-size:0.76rem;font-weight:600;margin-bottom:0.35rem;">Kostenlose Bodengravur (optional):</label>
          <input type="text" id="qv-engrave" class="contact-field" maxlength="26" placeholder="z. B. Für Anna · 2026" />
          <label style="display:block;font-size:0.74rem;font-weight:600;margin:0.65rem 0 0.3rem;">Gravur-Schriftart (1.367 freie Schriften):</label>
          <div id="qv-engrave-font-host"></div>
        </div>
        <div style="display:flex;gap:0.6rem;padding-top:1rem;border-top:1px solid var(--border-line);">
          <button type="button" class="s-btn-primary" style="flex:1;" id="qv-add">In den Warenkorb</button>
        </div>
      </div>`;
    qvBackdrop.classList.add('is-open');
    const qvEngraveIn = qvModal.querySelector('#qv-engrave');
    const qvFontHost = qvModal.querySelector('#qv-engrave-font-host');
    const ff = window.J3DFreeFonts;
    let qvFontCtrl = null;
    if (ff && qvFontHost) {
      qvFontCtrl = ff.mountControl(qvFontHost, {
        id: 'qv-engrave-font',
        compact: true,
        showMiniPreview: true,
        value: ff.getSelectedEngraveFont(),
        ariaLabel: 'Schriftart für Bodengravur wählen (1.367 freie Fonts)',
        modalTitle: 'Gravur-Schriftart wählen (1.367 freie Fonts)',
        getPreviewText: () => qvEngraveIn.value.trim() || 'Für Anna · 2026',
        onChange: (font) => {
          if (font) ff.setSelectedEngraveFont(font.family);
        },
      });
      qvEngraveIn.addEventListener('input', () => qvFontCtrl?.refreshPreview());
    }
    qvModal.querySelector('#qv-close').addEventListener('click', () => qvBackdrop.classList.remove('is-open'));
    qvModal.querySelectorAll('[data-qvf]').forEach((b) => b.addEventListener('click', () => {
      qvModal.querySelectorAll('[data-qvf]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      chosenFinish = b.getAttribute('data-qvf');
      qvModal.querySelector('#qv-fin-lbl').textContent = chosenFinish;
    }));
    qvModal.querySelector('#qv-add').addEventListener('click', () => {
      const grav = qvEngraveIn.value.trim();
      const chosenFont = qvFontCtrl ? qvFontCtrl.getValue() : '';
      const gravMeta = grav ? ` · „${grav}“${chosenFont ? ` (${chosenFont})` : ''}` : '';
      addToCart({
        id: `${p.id}-${chosenFinish}-${grav}-${chosenFont}`,
        name: p.name,
        finish: `${chosenFinish}${gravMeta}`,
        price: p.price,
        img: p.img,
      });
      qvBackdrop.classList.remove('is-open');
    });
  }

  /* ==========================================================================
     Interactive Bestseller Grid (with Live 5-Color Swatches per Card)
     ========================================================================== */
  const chosenFinishes = {};
  function renderProducts() {
    const list = activeCat === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeCat);
    prodGrid.innerHTML = list.map((p) => {
      const fin = chosenFinishes[p.id] || p.finish;
      return `
        <article class="prod-card s-glass fx-tilt">
          <div class="prod-media" data-qv-id="${p.id}">
            <img src="${p.img}" alt="${p.name}" />
            <span class="prod-sku">${p.sku}</span>
            <span class="prod-qv-badge">Schnellansicht</span>
          </div>
          <div class="prod-body">
            <div>
              <span class="mono" style="font-size:0.68rem;color:var(--text-gold);text-transform:uppercase;">${p.category} · ${p.spec}</span>
              <h3>${p.name}</h3>
              <div class="prod-meta" data-fin-for="${p.id}">${fin}</div>
              <div class="card-swatches" data-sw-for="${p.id}">
                ${[
                  ['#FFFFFF', 'Pure White Matte', 'Pure White'],
                  ['#F6F4EF', 'Pearl White Silk', 'Pearl White'],
                  ['#C8A45D', 'Champagne Gold Silk', 'Champagne Gold'],
                  ['#B8155E', 'Premium Magenta Gloss', 'Premium Magenta'],
                  ['#111215', 'Carbon Black PA-CF', 'Carbon Black'],
                ].map(([bg, val, title], idx) => {
                  const isAct = chosenFinishes[p.id] ? chosenFinishes[p.id] === val : idx === 1;
                  return `<button type="button" class="mini-swatch${isAct ? ' is-active' : ''}" style="background:${bg};" data-sw-val="${val}" title="${title}"></button>`;
                }).join('')}
              </div>
            </div>
            <div class="prod-foot">
              <span class="prod-price">${fmtEuro(p.price)}</span>
              <button type="button" class="btn-add" data-add-prod="${p.id}">+ Warenkorb</button>
            </div>
          </div>
        </article>`;
    }).join('');

    prodGrid.querySelectorAll('[data-sw-for]').forEach((row) => {
      const pid = row.getAttribute('data-sw-for');
      row.querySelectorAll('[data-sw-val]').forEach((dot) => dot.addEventListener('click', (e) => {
        e.stopPropagation();
        row.querySelectorAll('[data-sw-val]').forEach((x) => x.classList.remove('is-active'));
        dot.classList.add('is-active');
        const v = dot.getAttribute('data-sw-val');
        chosenFinishes[pid] = v;
        const lbl = prodGrid.querySelector(`[data-fin-for="${pid}"]`);
        if (lbl) lbl.textContent = v;
      }));
    });
    prodGrid.querySelectorAll('[data-qv-id]').forEach((el) => el.addEventListener('click', () => {
      const p = PRODUCTS.find((x) => x.id === el.getAttribute('data-qv-id'));
      if (p) openQuickView(p);
    }));
    prodGrid.querySelectorAll('[data-add-prod]').forEach((b) => b.addEventListener('click', () => {
      const p = PRODUCTS.find((x) => x.id === b.getAttribute('data-add-prod'));
      if (p) addToCart({ ...p, finish: chosenFinishes[p.id] || p.finish, id: `${p.id}-${chosenFinishes[p.id] || 'std'}` });
    }));
    bindTiltCards(prodGrid);
  }

  // Filter pills + 4-Category jump cards
  document.querySelectorAll('#home-cat-pills [data-hcat]').forEach((b) => b.addEventListener('click', () => {
    activeCat = b.getAttribute('data-hcat');
    document.querySelectorAll('#home-cat-pills [data-hcat]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderProducts();
  }));
  document.querySelectorAll('[data-jump-cat]').forEach((card) => card.addEventListener('click', () => {
    const cat = card.getAttribute('data-jump-cat');
    activeCat = cat;
    document.querySelectorAll('#home-cat-pills [data-hcat]').forEach((x) => x.classList.toggle('is-active', x.getAttribute('data-hcat') === cat));
    renderProducts();
    document.getElementById('bestseller')?.scrollIntoView({ behavior: 'smooth' });
  }));

  // Hero highlight Quick-Add & Quick-View
  document.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const p = PRODUCTS.find((x) => x.id === b.getAttribute('data-quick-add'));
    if (p) addToCart(p);
  }));
  document.querySelectorAll('.bento-feature[data-qv-id]').forEach((el) => el.addEventListener('click', () => {
    const p = PRODUCTS.find((x) => x.id === el.getAttribute('data-qv-id'));
    if (p) openQuickView(p);
  }));

  // CAD Reveal Slider
  document.querySelectorAll('[data-cad-reveal]').forEach((box) => {
    box.querySelector('.cad-reveal-input')?.addEventListener('input', (e) => {
      box.style.setProperty('--cad-split', `${e.target.value}%`);
    });
  });

  // Live Engraving + 150 Free Fonts Selector
  const homeEngraveIn = document.getElementById('home-engrave-in');
  const homeEngraveOut = document.getElementById('home-engrave-out');
  const homeEngraveFontHost = document.getElementById('home-engrave-font-host');
  let homeEngraveFontCtrl = null;

  function applyHomeEngraveFont(font) {
    if (!homeEngraveOut || !font || !window.J3DFreeFonts) return;
    window.J3DFreeFonts.loadFont(font.family, true);
    homeEngraveOut.style.fontFamily = window.J3DFreeFonts.fontStack(font);
    homeEngraveOut.style.textTransform = font.allCaps ? 'uppercase' : 'none';
  }

  homeEngraveIn?.addEventListener('input', (e) => {
    if (homeEngraveOut) homeEngraveOut.textContent = e.target.value.trim() || 'Jenny’s · Edition 2026';
  });

  if (window.J3DFreeFonts && homeEngraveFontHost) {
    const startFam = window.J3DFreeFonts.getSelectedEngraveFont();
    homeEngraveFontCtrl = window.J3DFreeFonts.mountControl(homeEngraveFontHost, {
      id: 'home-engrave-font',
      compact: true,
      value: startFam,
      ariaLabel: 'Schriftart für Live-Bodengravur wählen (1.367 freie Fonts)',
      modalTitle: 'Alle 1.367 freien Gravur-Schriften',
      getPreviewText: () => homeEngraveIn?.value.trim() || 'Jenny’s · Edition 2026',
      onChange: (font) => {
        if (!font) return;
        window.J3DFreeFonts.setSelectedEngraveFont(font.family);
        applyHomeEngraveFont(font);
      },
    });
    const initFont = window.J3DFreeFonts.findFont(startFam);
    if (initFont) applyHomeEngraveFont(initFont);

    window.addEventListener('j3d-font-changed', (ev) => {
      const fam = ev.detail?.family || ev.detail?.engrave;
      if (fam && homeEngraveFontCtrl && homeEngraveFontCtrl.getValue() !== fam) {
        homeEngraveFontCtrl.setValue(fam, true);
        const f = window.J3DFreeFonts.findFont(fam);
        if (f) applyHomeEngraveFont(f);
      }
    });
  }

  // 5-Color Atelier Matrix
  const MAT_DATA = {
    pure: ['210 °C', 'Ultramatt', 'Matte PLA', '<strong>Pure White Matte (210 °C):</strong> Samtig-ruhige Galerie-Oberfläche mit maximaler Konturenschärfe für minimalistische Räume.'],
    pearl: ['215 °C', 'Seidenmatt', 'PLA Silk', '<strong>Pearl White Silk (215 °C):</strong> Porzellanartiger Perlmutt-Schimmer — der harmonische Grundton für Vasen, Lichtobjekte und Hochzeitsgeschenke.'],
    gold: ['220 °C', 'Metall-Seide', 'Silk Gold', '<strong>Champagne Gold Silk (220 °C):</strong> Warmer metallischer Champagner-Glanz für edle Ränder, Sockel und Boden-Signaturen.'],
    magenta: ['230 °C', 'Hochglanz', 'PETG Gloss', '<strong>Premium Magenta Gloss (230 °C):</strong> Tiefes Rubin-Magenta mit leuchtender Lichtbrechung für selbstbewusste Signature-Objekte.'],
    carbon: ['260 °C', 'Tiefmatt CF', 'PA-CF Carbon', '<strong>Carbon Black PA-CF (260 °C):</strong> Kohlefaserverstärkt, hitzebeständig und extrem formstabil — unsere edle Dark-Mode-Signatur.'],
  };
  document.querySelectorAll('#home-color-pills [data-hmat]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('#home-color-pills [data-hmat]').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    const [temp, fin, type, desc] = MAT_DATA[b.getAttribute('data-hmat')];
    document.getElementById('mat-temp').textContent = temp;
    document.getElementById('mat-finish').textContent = fin;
    document.getElementById('mat-type').textContent = type;
    document.getElementById('mat-detail-text').innerHTML = desc;
  }));

  // Quick Inquiry Form + Optional 150 Free Fonts Selector & Admin CMS sync
  let homeInqFontCtrl = null;
  const homeInqFontHost = document.getElementById('home-inq-font-host');
  if (window.J3DFreeFonts && homeInqFontHost) {
    homeInqFontCtrl = window.J3DFreeFonts.mountControl(homeInqFontHost, {
      id: 'home-inq-font',
      compact: true,
      allowEmpty: true,
      emptyLabel: '— Optional: Wunsch-Schriftart (1.367 freie Fonts) —',
      ariaLabel: 'Optionale Wunsch-Schriftart aus 1.367 freien Fonts wählen',
      modalTitle: 'Wunsch-Schriftart für Projekt wählen (1.367 freie Fonts)',
      getPreviewText: () => {
        const idea = document.querySelector('#home-quick-inquiry input[type="text"]')?.value.trim();
        return idea ? idea.slice(0, 28) : (homeEngraveIn?.value.trim() || 'Jenny’s 3D Druckparadies');
      },
    });
  }

  document.getElementById('home-quick-inquiry')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]')?.value.trim() || 'Anfrage';
    const idea = e.target.querySelector('input[type="text"]')?.value.trim() || '';
    const font = homeInqFontCtrl ? homeInqFontCtrl.getFont() : null;
    try {
      const key = 'j3d_cms_requests_v1';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.unshift({
        id: 'req-' + Date.now(),
        name: email,
        item: idea.slice(0, 140),
        note: font ? `Schrift: ${font.family} (FREE · ${font.lic})` : 'Ohne Schriftvorgabe',
        status: 'Neu',
        date: new Date().toLocaleDateString('de-DE'),
      });
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
    e.target.reset();
    if (homeInqFontCtrl) homeInqFontCtrl.setValue('', true);
    showToast(font
      ? `Vielen Dank! Projektidee inkl. Schrift „${font.family}“ (FREE) vorgemerkt.`
      : 'Vielen Dank! Deine Projektidee wurde ans Atelier übermittelt.');
  });
  document.querySelectorAll('[data-legal-note]').forEach((b) => b.addEventListener('click', () => {
    showToast(`${b.getAttribute('data-legal-note')} wird in Schritt 5 (Kontakt & Rechtliches) ergänzt.`);
  }));

  // Cart, Lightbox & Mobile Sheet Listeners
  document.getElementById('open-cart-btn')?.addEventListener('click', () => toggleCart(true));
  document.getElementById('close-cart-btn')?.addEventListener('click', () => toggleCart(false));
  cartBackdrop?.addEventListener('click', () => toggleCart(false));
  document.getElementById('cart-checkout-btn')?.addEventListener('click', () => showToast('Schritt 2 ergänzt die komplette Shop- & Kassen-Seite!'));
  qvBackdrop?.addEventListener('click', (e) => { if (e.target === qvBackdrop) qvBackdrop.classList.remove('is-open'); });

  document.getElementById('open-mobile-btn')?.addEventListener('click', () => mobileSheet.classList.add('is-open'));
  document.getElementById('close-mobile-btn')?.addEventListener('click', () => mobileSheet.classList.remove('is-open'));
  document.querySelectorAll('[data-close-mobile]').forEach((a) => a.addEventListener('click', () => mobileSheet.classList.remove('is-open')));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleCart(false);
      qvBackdrop.classList.remove('is-open');
      mobileSheet.classList.remove('is-open');
    }
  });

  renderProducts();
  renderCart();
  bindTiltCards(document);
})();
