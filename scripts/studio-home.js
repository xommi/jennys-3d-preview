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

  let currentMode = 'light';
  try { currentMode = localStorage.getItem(MODE_KEY) || 'light'; } catch {}
  let seasonMode = 'gold'; // 'gold' | 'winter' | 'off'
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

  /* Light (Gold) <-> Dark (Carbon) Mode */
  function applyMode(mode, save = true, notify = false) {
    currentMode = mode;
    document.documentElement.setAttribute('data-mode', mode);
    const lbl = mode === 'light' ? '☾ Carbon' : '☀ Gold';
    if (modeBtn) modeBtn.textContent = lbl;
    if (mobModeBtn) mobModeBtn.textContent = mode === 'light' ? '☾ Carbon Dark' : '☀ Gold Light';
    if (save) { try { localStorage.setItem(MODE_KEY, mode); } catch {} }
    if (notify) {
      showToast(mode === 'light' ? 'Light Mode · Champagne Gold, Weiß & Magenta' : 'Dark Mode · Carbon Black & Gold');
    }
  }
  applyMode(currentMode, false, false);
  modeBtn?.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true, true));
  mobModeBtn?.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true, true));

  /* ==========================================================================
     Subtle Seasonal Canvas (✦ Gold Sparkles · ❄ Winter Snow · ○ Off)
     ========================================================================== */
  const fxCanvas = document.getElementById('home-fx-canvas');
  const ctx = fxCanvas.getContext('2d');
  let parts = [];
  let wind = 0, windTarget = 0, lastX = window.innerWidth / 2;

  function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeFx, { passive: true });
  resizeFx();

  window.addEventListener('pointermove', (e) => {
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    windTarget = Math.max(-2, Math.min(2, windTarget + dx * 0.012));
  }, { passive: true });

  function spawnSeason(mode) {
    parts = [];
    if (mode === 'off') return;
    const W = fxCanvas.width, H = fxCanvas.height;
    const count = mode === 'winter' ? 110 : 42;
    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      const isSnow = mode === 'winter' && Math.random() < 0.7;
      parts.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: isSnow ? (1.6 + depth * 3.4) : (1.2 + depth * 2.2),
        depth,
        isSnow,
        isMag: !isSnow && Math.random() < 0.22,
        vy: mode === 'winter' ? (0.45 + depth * 1.15) : -(0.16 + depth * 0.42),
        vx: (Math.random() - 0.5) * 0.35,
        ph: Math.random() * Math.PI * 2,
        sp: 0.014 + Math.random() * 0.018,
        rot: Math.random() * Math.PI * 2,
        alpha: mode === 'winter' ? (0.42 + depth * 0.5) : (0.25 + depth * 0.38),
      });
    }
  }

  function tickFx() {
    const W = fxCanvas.width, H = fxCanvas.height;
    ctx.clearRect(0, 0, W, H);
    if (seasonMode !== 'off' && parts.length) {
      const dark = currentMode === 'dark';
      wind += (windTarget - wind) * 0.04;
      windTarget *= 0.94;
      for (const p of parts) {
        p.ph += p.sp;
        p.rot += 0.012;
        p.x += p.vx + Math.sin(p.ph) * 0.45 + (seasonMode === 'winter' ? wind * (0.4 + p.depth) : 0);
        p.y += p.vy;
        if (p.vy > 0 && p.y > H + 14) { p.y = -12; p.x = Math.random() * W; }
        if (p.vy < 0 && p.y < -14) { p.y = H + 12; p.x = Math.random() * W; }
        if (p.x > W + 14) p.x = -12;
        if (p.x < -14) p.x = W + 12;

        if (p.isSnow) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.1);
          g.addColorStop(0, `rgba(255,255,255,${p.alpha})`);
          g.addColorStop(0.55, dark ? `rgba(233,212,162,${p.alpha * 0.42})` : `rgba(200,164,93,${p.alpha * 0.36})`);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.1, 0, Math.PI * 2); ctx.fill();
        } else {
          const tw = 0.55 + Math.sin(p.ph * 2.1) * 0.45;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * tw;
          ctx.fillStyle = p.isMag ? (dark ? '#F44A98' : '#B8155E') : (dark ? '#F0DAA5' : '#C89E4A');
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            const rad = i % 2 === 0 ? p.r * 1.9 : p.r * 0.35;
            if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath(); ctx.fill(); ctx.restore();
        }
      }
    }
    requestAnimationFrame(tickFx);
  }

  function applySeason(mode, notify = false) {
    seasonMode = mode;
    spawnSeason(mode);
    const lbl = mode === 'winter' ? '❄ Winter' : (mode === 'gold' ? '✦ Gold' : '○ Aus');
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
        ? 'Winter-Edition 2026 · 0,08 mm Handfinish & Frost-Box'
        : 'Premium 3D Design Studio · 0,08 mm Handfinish';
    }
    if (notify) {
      showToast(mode === 'winter'
        ? '❄ Winter-Modus aktiv: Schneefall & Winter-Hero!'
        : (mode === 'gold' ? '✦ Dezente Gold-Funken aktiviert' : '○ Saison-Effekte ausgeschaltet'));
    }
  }
  const SEASON_SEQ = ['gold', 'winter', 'off'];
  function cycleSeason() {
    applySeason(SEASON_SEQ[(SEASON_SEQ.indexOf(seasonMode) + 1) % SEASON_SEQ.length], true);
  }
  seasonBtn?.addEventListener('click', cycleSeason);
  mobSeasonBtn?.addEventListener('click', cycleSeason);
  applySeason('gold', false);
  tickFx();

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
        </div>
        <div style="display:flex;gap:0.6rem;padding-top:1rem;border-top:1px solid var(--border-line);">
          <button type="button" class="s-btn-primary" style="flex:1;" id="qv-add">In den Warenkorb</button>
        </div>
      </div>`;
    qvBackdrop.classList.add('is-open');
    qvModal.querySelector('#qv-close').addEventListener('click', () => qvBackdrop.classList.remove('is-open'));
    qvModal.querySelectorAll('[data-qvf]').forEach((b) => b.addEventListener('click', () => {
      qvModal.querySelectorAll('[data-qvf]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      chosenFinish = b.getAttribute('data-qvf');
      qvModal.querySelector('#qv-fin-lbl').textContent = chosenFinish;
    }));
    qvModal.querySelector('#qv-add').addEventListener('click', () => {
      const grav = qvModal.querySelector('#qv-engrave').value.trim();
      addToCart({
        id: `${p.id}-${chosenFinish}-${grav}`,
        name: p.name,
        finish: `${chosenFinish}${grav ? ` · „${grav}“` : ''}`,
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

  // Live Engraving
  document.getElementById('home-engrave-in')?.addEventListener('input', (e) => {
    document.getElementById('home-engrave-out').textContent = e.target.value.trim() || 'Jenny’s · Edition 2026';
  });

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

  // Quick Inquiry Form & Legal Notice Buttons
  document.getElementById('home-quick-inquiry')?.addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    showToast('Vielen Dank! Deine Projektidee wurde ans Atelier übermittelt.');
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
    const tag = e.target?.tagName?.toLowerCase() || '';
    if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey) return;
    if (e.key.toLowerCase() === 'd') applyMode(currentMode === 'light' ? 'dark' : 'light', true, true);
  });

  renderProducts();
  renderCart();
  bindTiltCards(document);
})();
