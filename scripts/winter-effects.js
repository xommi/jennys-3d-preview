/* ==========================================================================
   Jenny's 3D Druckparadies — 5 Seitenaufbau-Beispiele & Winter-Effekte 2026
   Multi-Mode 60fps Snow/Gold-Sparkle Canvas · Frost Glass · 3D Card Tilt
   Magnetic CTA · Scroll Reveal · Live 3D-Printer · CAD Slider · Gift Finder
   Keyboard: ← / → (Aufbau 01–05) · S (Schnee-Modus) · D (Gold/Carbon Mode)
   ========================================================================== */

(() => {
  'use strict';

  const PRODUCTS = window.JENNYS_PRODUCTS_V2 || [];
  const WINTER_PROD = {
    id: 'winter-lantern',
    sku: 'J3D-WIN-2026',
    name: 'Winter-Edition Spiral & Laterne',
    category: 'Winter-Geschenke',
    price: 159,
    finish: 'Pearl White Silk · Champagne Gold · Magenta Laterne',
    spec: 'Limitiert · Frost-Box',
    img: './assets/winter-sculpture-snow.jpg',
  };
  const ALL_PRODS = [WINTER_PROD, ...PRODUCTS];

  const archRoot = document.getElementById('arch-root');
  const archTabs = document.querySelectorAll('#arch-tabs [data-arch]');
  const archSelect = document.getElementById('arch-select');
  const snowSelect = document.getElementById('snow-mode-select');
  const frostBtn = document.getElementById('fx-frost-btn');
  const tiltBtn = document.getElementById('fx-tilt-btn');
  const topModeBtn = document.getElementById('top-mode-btn');
  const dockModeBtn = document.getElementById('dock-mode-btn');
  const toastEl = document.getElementById('site-toast');
  const scrollRail = document.getElementById('scroll-rail');
  const cursorGlow = document.getElementById('fx-cursor-glow');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartBackdrop = document.getElementById('cart-backdrop');

  let activeArch = 0;
  let currentMode = 'light';
  let snowMode = 'gold-snow'; // gold-snow | gentle | blizzard | gold-sparkle | off
  let frostOn = true;
  let tiltOn = true;
  let shopCat = 'all';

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

  /* Mode Switch (Light Gold <-> Dark Carbon) */
  function applyMode(mode, notify = false) {
    currentMode = mode;
    document.documentElement.setAttribute('data-mode', mode);
    const lbl = mode === 'light' ? '☾ Carbon' : '☀ Gold';
    if (topModeBtn) topModeBtn.textContent = lbl;
    if (dockModeBtn) dockModeBtn.textContent = lbl;
    if (notify) {
      showToast(mode === 'light' ? 'Light Mode · Champagne Gold, Weiß & Magenta' : 'Dark Mode · Carbon Black & Winter-Glanz');
    }
  }
  topModeBtn?.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true));
  dockModeBtn?.addEventListener('click', () => applyMode(currentMode === 'light' ? 'dark' : 'light', true));

  /* Cart Drawer */
  const cart = [{ ...WINTER_PROD, qty: 1 }];
  function toggleCart(open) {
    cartDrawer.classList.toggle('is-open', open);
    cartBackdrop.classList.toggle('is-open', open);
  }
  function renderCart() {
    let total = 0, count = 0;
    cart.forEach((it) => { total += it.price * it.qty; count += it.qty; });
    document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = String(count); });
    document.getElementById('cart-total').textContent = fmtEuro(total);
    const list = document.getElementById('cart-items');
    if (!cart.length) {
      list.innerHTML = `<div style="padding:1.4rem;text-align:center;color:var(--text-muted);font-size:0.84rem;">Dein Warenkorb ist leer.</div>`;
      return;
    }
    list.innerHTML = cart.map((it, idx) => `
      <div class="cart-line">
        <img src="${it.img}" alt="${it.name}" />
        <div><strong style="display:block;">${it.name}</strong><small style="color:var(--text-muted);">${fmtEuro(it.price)}</small></div>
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
    showToast(`❄ „${prod.name}“ in den Warenkorb gelegt`);
  }
  document.getElementById('open-cart-btn')?.addEventListener('click', () => toggleCart(true));
  document.getElementById('close-cart-btn')?.addEventListener('click', () => toggleCart(false));
  cartBackdrop?.addEventListener('click', () => toggleCart(false));
  document.getElementById('cart-checkout-btn')?.addEventListener('click', () => showToast('Winter-Checkout simuliert · Geschenkbox gratis!'));

  /* ==========================================================================
     60fps Multi-Mode Winter Snow & Gold-Sparkle Canvas Engine
     ========================================================================== */
  const snowCanvas = document.getElementById('fx-snow-canvas');
  const sCtx = snowCanvas.getContext('2d');
  let particles = [];
  let wind = 0;
  let windTarget = 0;
  let lastMouseX = window.innerWidth / 2;

  function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeSnow, { passive: true });
  resizeSnow();

  // Subtle breeze from pointer movement + cursor spotlight halo
  window.addEventListener('pointermove', (e) => {
    const dx = e.clientX - lastMouseX;
    lastMouseX = e.clientX;
    windTarget = Math.max(-2.6, Math.min(2.6, windTarget + dx * 0.015));

    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
    const glass = e.target.closest?.('.s-glass');
    if (glass) {
      const r = glass.getBoundingClientRect();
      glass.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      glass.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    }
  }, { passive: true });

  function spawnParticles(mode) {
    particles = [];
    if (mode === 'off') return;
    const W = snowCanvas.width;
    const H = snowCanvas.height;
    const count = mode === 'blizzard' ? 185 : (mode === 'gold-snow' ? 125 : (mode === 'gentle' ? 92 : 70));

    for (let i = 0; i < count; i++) {
      const depth = Math.random(); // 0 = far, 1 = close foreground
      const kindRand = Math.random();
      let kind = 'snow';
      if (mode === 'gold-sparkle') {
        kind = kindRand < 0.78 ? 'gold-star' : 'magenta-gem';
      } else if (mode === 'gold-snow') {
        kind = kindRand < 0.62 ? 'snow' : (kindRand < 0.9 ? 'gold-star' : 'magenta-gem');
      } else if (mode === 'blizzard') {
        kind = kindRand < 0.82 ? 'snow' : 'gold-star';
      }

      const r = mode === 'blizzard'
        ? (1.6 + depth * 5.2)
        : (1.5 + depth * 3.6);

      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r,
        depth,
        kind,
        vy: mode === 'gold-sparkle'
          ? -(0.22 + depth * 0.65)
          : (mode === 'blizzard' ? (1.1 + depth * 2.5) : (0.42 + depth * 1.15)),
        vx: (Math.random() - 0.5) * 0.45,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.02,
        rot: Math.random() * Math.PI * 2,
        rotSpd: (Math.random() - 0.5) * 0.025,
        alpha: 0.42 + depth * 0.52,
      });
    }
  }

  function drawSnowCrystal(ctx, x, y, r, rot, isDark, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Soft halo so snow is unmistakably luminous even on bright Pearl/Pure White!
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
    if (isDark) {
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.55, `rgba(233, 212, 162, ${alpha * 0.42})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    } else {
      grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha + 0.15)})`);
      grad.addColorStop(0.55, `rgba(200, 164, 93, ${alpha * 0.36})`);
      grad.addColorStop(1, 'rgba(200, 164, 93, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 6-pointed crystalline arms for medium/large flakes
    if (r > 2.4) {
      ctx.strokeStyle = isDark
        ? `rgba(255, 255, 255, ${alpha * 0.85})`
        : `rgba(176, 136, 59, ${alpha * 0.58})`;
      ctx.lineWidth = 0.85;
      for (let a = 0; a < 3; a++) {
        ctx.beginPath();
        ctx.moveTo(-r * 1.15, 0);
        ctx.lineTo(r * 1.15, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSparkleStar(ctx, x, y, r, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    const outer = r * 1.9;
    const inner = r * 0.36;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? outer : inner;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tickSnow() {
    const W = snowCanvas.width;
    const H = snowCanvas.height;
    sCtx.clearRect(0, 0, W, H);

    if (snowMode !== 'off' && particles.length) {
      const isDark = currentMode === 'dark';
      wind += (windTarget - wind) * 0.04;
      windTarget *= 0.94;

      for (const p of particles) {
        p.swayPhase += p.swaySpeed;
        p.rot += p.rotSpd;
        const breeze = wind * (0.45 + p.depth * 1.1);
        p.x += p.vx + Math.sin(p.swayPhase) * (0.45 + p.depth * 0.55) + breeze;
        p.y += p.vy;

        if (p.vy > 0 && p.y > H + 16) { p.y = -14; p.x = Math.random() * W; }
        if (p.vy < 0 && p.y < -16) { p.y = H + 14; p.x = Math.random() * W; }
        if (p.x > W + 18) p.x = -14;
        if (p.x < -18) p.x = W + 14;

        if (p.kind === 'snow') {
          drawSnowCrystal(sCtx, p.x, p.y, p.r, p.rot, isDark, p.alpha);
        } else if (p.kind === 'gold-star') {
          const twinkle = 0.55 + Math.sin(p.swayPhase * 2.2) * 0.45;
          drawSparkleStar(sCtx, p.x, p.y, p.r, p.rot, isDark ? '#F0DAA5' : '#C89E4A', p.alpha * twinkle);
        } else {
          const twinkle = 0.5 + Math.sin(p.swayPhase * 2.5) * 0.5;
          drawSparkleStar(sCtx, p.x, p.y, p.r * 0.9, p.rot, isDark ? '#F44A98' : '#B8155E', p.alpha * twinkle * 0.85);
        }
      }
    }
    requestAnimationFrame(tickSnow);
  }
  spawnParticles(snowMode);
  tickSnow();

  /* ==========================================================================
     5 Concrete High-Modern Page Architecture Examples (01–05)
     ========================================================================== */
  const ARCH_META = [
    {
      num: '01',
      name: 'Spatial Bento Flagship',
      why: 'Ideal für modernen 2026 Luxus: Besucher sehen sofort Marke, Winter-Highlight, 0,08 mm Qualität & Schnellkauf in gläsernen Bento-Kacheln.',
      steps: ['01 Bento Hero', '02 3D-Tilt Produkte', '03 CAD-Vergleich', '04 4-Phasen Frost', '05 Gold-Abschluss'],
    },
    {
      num: '02',
      name: 'Storytelling Scrolly-Journey',
      why: 'Perfekt für starke Markenbindung: erst großes Winter-Kino, dann Kennzahlen, interaktives Making-of, Bogen-Kollektion & Live-Gravur.',
      steps: ['01 Cinema Hero', '02 Atelier-Zahlen', '03 Making-of Bühne', '04 Bogen-Kollektion', '05 Live-Gravur'],
    },
    {
      num: '03',
      name: 'Conversion Flagship Boutique',
      why: 'Maximal verkaufsstark: goldenes Winter-Banner, direkter Top-3 Schnellkauf oben, filterbarer 3D-Tilt Shop & klare Vertrauens-Leiste.',
      steps: ['01 Gold-Banner', '02 Split Schnellkauf', '03 Filter-Shop', '04 Vertrauens-Leiste', '05 Kundenstimmen'],
    },
    {
      num: '04',
      name: 'Interaktives 3D-Erlebnis & Live-Druck',
      why: 'Technologischer Wow-Faktor: 2,8× Makro-Glas-Lupe oben, echte Live-3D-Drucker-Animation & Abendlicht-Dimmer machen Qualität fühlbar.',
      steps: ['01 2,8× Lupen-Hero', '02 Live-3D-Drucker', '03 Licht-Dimmer', '04 Praxis-Beispiele'],
    },
    {
      num: '05',
      name: 'Winter-Edition & Saison-Kampagne ❄',
      why: 'Saisonale Verkaufs-Rakete (Nov–Feb): frostiger Kristall-Bogen mit Liefer-Countdown, 3-Klick Geschenk-Finder & Weihnachts-Gravur-Studio.',
      steps: ['01 Frost-Arch Hero', '02 Geschenk-Finder', '03 Weihnachts-Gravur', '04 Winter-Bestseller'],
    },
  ];

  function buildBlueprintBar(idx) {
    const m = ARCH_META[idx];
    return `
      <div class="wrap">
        <div class="blueprint-strip s-glass">
          <div class="blueprint-head">
            <div>
              <span class="s-eyebrow">Aufbau-Beispiel ${m.num} / 05 · Bauplan dieser Startseite</span>
              <strong style="display:block;font-family:var(--site-display-font);font-size:1.45rem;margin-top:0.15rem;">${m.name}</strong>
            </div>
            <span style="font-size:0.82rem;color:var(--text-muted);max-width:54ch;">${m.why}</span>
          </div>
          <div class="blueprint-steps">
            ${m.steps.map((s, i) => `
              <a href="#sec-${i + 1}" class="bp-step"><b>${s.slice(0, 2)}</b><span>${s.slice(3)}</span></a>
              ${i < m.steps.length - 1 ? '<span class="bp-arrow">→</span>' : ''}
            `).join('')}
          </div>
        </div>
      </div>`;
  }

  function buildTiltProductCards(items) {
    return `
      <div class="shop-grid">
        ${items.map((p) => `
          <article class="prod-card s-glass fx-tilt">
            <div class="prod-media">
              <img src="${p.img}" alt="${p.name}" />
              <span class="prod-sku">${p.sku}</span>
              <span class="prod-qv-badge">3D-Tilt Effekt</span>
            </div>
            <div class="prod-body">
              <div>
                <span class="mono" style="font-size:0.68rem;color:var(--text-gold);text-transform:uppercase;">${p.category} · ${p.spec}</span>
                <h3>${p.name}</h3>
                <div class="prod-meta">${p.finish}</div>
              </div>
              <div class="prod-foot">
                <span class="prod-price">${fmtEuro(p.price)}</span>
                <button type="button" class="btn-add fx-magnetic" data-quick-add="${p.id}">+ Warenkorb</button>
              </div>
            </div>
          </article>`).join('')}
      </div>`;
  }

  function buildArch01() {
    return `
      <!-- 01. Spatial Bento Flagship Hero -->
      <section class="hero-sec" id="sec-1"><div class="wrap v2-bento-grid">
        <div class="v2-bento-main flash-shimmer">
          <img src="./assets/winter-sculpture-snow.jpg" alt="Winter Edition 2026" /><div class="veil"></div>
          <div class="v2-bento-glass s-glass fx-tilt">
            <span class="s-eyebrow">Aufbau 01 · Spatial Bento + Winter-Schnee</span>
            <h1 class="hero-h1" style="font-size:clamp(2.1rem,4vw,3.55rem);">Winter-Magie in <em>Gold, Weiß &amp; Magenta.</em></h1>
            <p class="hero-p" style="margin-bottom:1.25rem;">Schneekristalle gleiten sanft über frostiges Liquid Glass, während die 4 Bento-Kacheln sofort Orientierung, Preis und Wow-Effekt liefern.</p>
            <div class="hero-btns">
              <a href="#sec-2" class="s-btn-primary fx-magnetic" style="text-decoration:none;">Winter-Kollektion</a>
              <a href="#sec-3" class="s-btn-secondary" style="text-decoration:none;">CAD-Vergleich testen</a>
            </div>
          </div>
        </div>
        <div class="v2-bento-side">
          <div class="v2-bento-photo fx-tilt">
            <img src="./assets/liquid-glass-magenta-couture.jpg" alt="Couture Glass Set" />
            <div class="v2-bento-badge s-glass">
              <div><span class="mono" style="font-size:0.62rem;color:var(--text-gold);display:block;">WINTER-HIGHLIGHT</span><strong>Couture Glass Set</strong></div>
              <button type="button" class="btn-add fx-magnetic" data-quick-add="couture-trio">+ 219 €</button>
            </div>
          </div>
          <div class="v2-bento-mini-row">
            <div class="v2-stat-tile is-gold-tile fx-tilt">
              <span class="mono" style="font-size:0.62rem;opacity:0.88;">FEINDRUCK</span>
              <strong style="font-family:var(--site-display-font);font-size:1.95rem;line-height:1;">0.08 mm</strong>
              <span style="font-size:0.74rem;opacity:0.92;">Seidenglattes Frost-Finish</span>
            </div>
            <div class="v2-stat-tile is-magenta-tile fx-tilt" style="cursor:pointer;" id="bento-snow-cycle">
              <span class="mono" style="font-size:0.62rem;opacity:0.88;">EFFEKT TESTEN</span>
              <strong style="font-family:var(--site-display-font);font-size:1.75rem;line-height:1;">❄ Schnee</strong>
              <span style="font-size:0.74rem;opacity:0.92;">Klicken für Modus →</span>
            </div>
          </div>
        </div>
      </div></section>

      <!-- 02. 3D-Tilt Product Stage -->
      <section class="page-sec fx-reveal" id="sec-2"><div class="wrap">
        <div class="sec-head">
          <div><span class="s-eyebrow">Sektion 02 · Interaktive 3D-Karten</span><h2>Fahre über die Karten für 3D-Tilt &amp; Lichtreflex</h2></div>
        </div>
        ${buildTiltProductCards([WINTER_PROD, PRODUCTS[0], PRODUCTS[1]])}
      </div></section>

      <!-- 03. CAD Blueprint vs Original Slider -->
      <section class="page-sec fx-reveal" id="sec-3"><div class="wrap">
        <div class="sec-head">
          <div><span class="s-eyebrow">Sektion 03 · Interaktiver Qualitätsbeweis</span><h2>Vom digitalen CAD-Netz zum echten Unikat</h2></div>
          <span class="mono" style="font-size:0.74rem;color:var(--text-gold);">GOLD-LINIE ZIEHEN ↔</span>
        </div>
        <div class="cad-reveal-box" data-cad-reveal style="--cad-split:50%;min-height:430px;">
          <div class="cad-reveal-layer"><img src="./assets/hero-sculpture.jpg" alt="Gedruckte Vase" /></div>
          <div class="cad-reveal-layer cad-reveal-top"><img src="./assets/making-cad.jpg" alt="CAD Entwurf" /></div>
          <span class="cad-reveal-tag" style="left:1rem;">01 · CAD-NETZ (DIGITAL)</span>
          <span class="cad-reveal-tag" style="right:1rem;">02 · 0.08 MM ORIGINAL</span>
          <div class="cad-reveal-line"><div class="cad-reveal-knob">↔</div></div>
          <input type="range" class="cad-reveal-input" min="8" max="92" value="50" aria-label="CAD und Original vergleichen" />
        </div>
      </div></section>

      <!-- 04. 4-Phase Frost Story Strip -->
      <section class="page-sec fx-reveal" id="sec-4"><div class="wrap">
        <div class="sec-head"><div><span class="s-eyebrow">Sektion 04 · So entsteht dein Stück</span><h2>Vier Schritte im Frost-Glas-Atelier</h2></div></div>
        <div class="trust-row">
          <div class="trust-tile s-glass fx-tilt"><span class="mono" style="font-size:0.68rem;color:var(--text-gold);">01 ENTWURF</span><strong>CAD-Kurven</strong><span style="font-size:0.8rem;color:var(--text-muted);">Jede Spiral-Welle wird auf Lichtbrechung berechnet.</span></div>
          <div class="trust-tile s-glass fx-tilt"><span class="mono" style="font-size:0.68rem;color:var(--text-gold);">02 DRUCK</span><strong>0.08 mm</strong><span style="font-size:0.8rem;color:var(--text-muted);">Nahtlos im klimatisierten Spiral-Vasenmodus.</span></div>
          <div class="trust-tile s-glass fx-tilt"><span class="mono" style="font-size:0.68rem;color:var(--text-gold);">03 FINISH</span><strong>Handarbeit</strong><span style="font-size:0.8rem;color:var(--text-muted);">Champagne-Gold-Veredelung &amp; Wunschgravur.</span></div>
          <div class="trust-tile s-glass fx-tilt"><span class="mono" style="font-size:0.68rem;color:var(--text-gold);">04 VERSAND</span><strong>Pearl-Box</strong><span style="font-size:0.8rem;color:var(--text-muted);">Bruchsichere Winter-Geschenkbox inkl. Siegel.</span></div>
        </div>
      </div></section>

      <!-- 05. Gold Light / Carbon Dark Closing Band -->
      <section class="page-sec fx-reveal" id="sec-5"><div class="wrap">
        <div class="v2-signature-band">
          <div>
            <span class="s-eyebrow">Sektion 05 · Starker Abschluss</span>
            <blockquote>„Ein hochmoderner Aufbau führt Besucherinnen spielerisch vom ersten Staunen bis zum sicheren Kauf.“</blockquote>
          </div>
          <div class="v2-sig-card">
            <h3 style="margin:0 0 0.5rem;font-family:var(--site-display-font);font-size:1.6rem;">Gefällt dir Aufbau 01?</h3>
            <p style="margin:0 0 1rem;font-size:0.84rem;color:var(--text-muted);">Drücke einfach <strong>→</strong> auf deiner Tastatur für Aufbau 02 (Storytelling) oder teste unten andere Schnee-Effekte!</p>
            <button type="button" class="s-btn-primary fx-magnetic" id="next-arch-cta">Weiter zu Aufbau 02 →</button>
          </div>
        </div>
      </div></section>`;
  }

  function buildArch02() {
    return `
      <!-- 01. Fullscreen Winter Cinema Hero -->
      <section class="hero-sec" id="sec-1"><div class="wrap">
        <div class="hero-couture-center flash-shimmer">
          <img src="./assets/winter-sculpture-snow.jpg" alt="Winter Cinema Atelier" /><div class="veil"></div>
          <div class="couture-inner s-glass fx-tilt">
            <span class="s-eyebrow">Aufbau 02 · Emotionales Storytelling</span>
            <h1 class="hero-h1">Kunst, die aus <em>Licht &amp; Winter</em> entsteht.</h1>
            <p class="hero-p">Statt sofort Produkte aufzuzählen, eröffnet dieser Aufbau mit filmreifer Atmosphäre, großen Zahlen und einer echten Werkstatt-Geschichte.</p>
            <div class="hero-btns">
              <a href="#sec-3" class="s-btn-primary fx-magnetic" style="text-decoration:none;">Geschichte entdecken</a>
              <a href="#sec-5" class="s-btn-secondary" style="text-decoration:none;">Live-Gravur testen</a>
            </div>
          </div>
        </div>
      </div></section>

      <!-- 02. Editorial Proof Numbers -->
      <section class="page-sec fx-reveal" id="sec-2"><div class="wrap">
        <div class="trust-row">
          <div class="trust-tile s-glass fx-tilt"><strong>0.08 mm</strong><span style="font-size:0.8rem;color:var(--text-muted);">Feinste Atelier-Mikroschichten</span></div>
          <div class="trust-tile s-glass fx-tilt"><strong>3.000+</strong><span style="font-size:0.8rem;color:var(--text-muted);">Spiral-Layer pro Designer-Vase</span></div>
          <div class="trust-tile s-glass fx-tilt"><strong>5 Farben</strong><span style="font-size:0.8rem;color:var(--text-muted);">Pure · Pearl · Gold · Magenta · Carbon</span></div>
          <div class="trust-tile s-glass fx-tilt"><strong>48 Std.</strong><span style="font-size:0.8rem;color:var(--text-muted);">Express-Fertigung für Wintergeschenke</span></div>
        </div>
      </div></section>

      <!-- 03. Interactive Making-of Stage -->
      <section class="page-sec fx-reveal" id="sec-3"><div class="wrap">
        <div class="hero-split-box">
          <div class="hero-split-media"><img src="./assets/making-printer.jpg" alt="Making-of Bühne" id="w-story-img" /></div>
          <div class="hero-split-copy" style="gap:0.95rem;">
            <span class="s-eyebrow">Sektion 03 · Klickbare Entstehungs-Bühne</span>
            <h2 style="margin:0;font-family:var(--site-display-font);font-size:clamp(1.85rem,3vw,2.6rem);">Ein Blick hinter die Kulissen</h2>
            <div style="display:grid;gap:0.45rem;" id="w-story-btns">
              <button type="button" class="mega-nav-item" style="border-color:var(--border-gold);background:var(--champagne-soft);" data-ws="./assets/making-printer.jpg|Präzision an der 215 °C Messingdüse: jede Spiral-Schicht verschmilzt nahtlos."><span>01 · 3D-Druck an der Düse</span><span class="mono" style="color:var(--text-gold);">Live</span></button>
              <button type="button" class="mega-nav-item" data-ws="./assets/making-cad.jpg|Auf dem Atelier-Tablet entsteht jede Form millimetergenau als parametrisches 3D-Netz."><span>02 · Parametrischer Entwurf</span><span class="mono" style="color:var(--text-gold);">CAD</span></button>
              <button type="button" class="mega-nav-item" data-ws="./assets/atelier-materials.jpg|Handverlesene Filamente in Pure White, Pearl, Champagne Gold, Magenta &amp; Carbon."><span>03 · Deine 5 Atelier-Farben</span><span class="mono" style="color:var(--text-gold);">5 Töne</span></button>
              <button type="button" class="mega-nav-item" data-ws="./assets/winter-sculpture-snow.jpg|Endkontrolle unter Streiflicht, goldener Rand und Verpackung in der Winter-Pearl-Box."><span>04 · Handfinish &amp; Geschenkbox</span><span class="mono" style="color:var(--text-gold);">Finish</span></button>
            </div>
            <p id="w-story-desc" style="margin:0;font-size:0.86rem;color:var(--text-muted);">Präzision an der 215 °C Messingdüse: jede Spiral-Schicht verschmilzt nahtlos.</p>
          </div>
        </div>
      </div></section>

      <!-- 04. Curated Collection -->
      <section class="page-sec fx-reveal" id="sec-4"><div class="wrap">
        <div class="sec-head"><div><span class="s-eyebrow">Sektion 04 · Kuratierte Auswahl</span><h2>Lieblingsstücke dieser Saison</h2></div></div>
        ${buildTiltProductCards([WINTER_PROD, PRODUCTS[3], PRODUCTS[4]])}
      </div></section>

      <!-- 05. Live Winter Engraving Studio -->
      <section class="page-sec fx-reveal" id="sec-5"><div class="wrap two-col">
        <div class="engrave-card s-glass fx-tilt">
          <div>
            <span class="s-eyebrow">Sektion 05 · Emotionale Bindung</span>
            <h3 style="margin:0.35rem 0 0.7rem;font-family:var(--site-display-font);font-size:1.85rem;">Live Winter-Gravur testen</h3>
            <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Tippe einen Namen oder Weihnachtsgruß ein und sieh sofort das goldene Boden-Monogramm:</p>
          </div>
          <div class="engrave-plaque" id="w-eng-out">Frohe Weihnachten · 2026</div>
          <input type="text" id="w-eng-in" class="contact-field" maxlength="30" value="Frohe Weihnachten · 2026" aria-label="Winter Gravurtext" />
        </div>
        <div class="v2-sig-card s-glass" style="display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
          <div>
            <span class="s-eyebrow">Warum Aufbau 02 funktioniert</span>
            <h3 style="margin:0.4rem 0;font-family:var(--site-display-font);font-size:1.8rem;">Vom Staunen zum Wunsch-Unikat</h3>
            <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">Besucherinnen verlieben sich zuerst in dein Handwerk, bevor sie den Preis sehen — das erhöht die Wertigkeit spürbar.</p>
          </div>
          <button type="button" class="s-btn-primary fx-magnetic" id="next-arch-cta">Weiter zu Aufbau 03 (Conversion Shop) →</button>
        </div>
      </div></section>`;
  }

  function buildArch03() {
    const filtered = shopCat === 'all' ? ALL_PRODS : ALL_PRODS.filter((p) => p.category === shopCat);
    return `
      <!-- 01. Gold Winter Promo Ribbon -->
      <div class="wrap" id="sec-1" style="margin-top:1.1rem;">
        <div class="promo-ribbon" style="border-radius:999px;">❄ WINTER-EDITION 2026 · KOSTENLOSER VERSAND AB 120 € · GRATIS BODENGRAVUR &amp; PEARL-GESCHENKBOX ❄</div>
      </div>

      <!-- 02. Compact Split Quick-Buy Hero -->
      <section class="hero-sec" id="sec-2"><div class="wrap"><div class="hero-split-box">
        <div class="hero-split-media flash-shimmer"><img src="./assets/winter-sculpture-snow.jpg" alt="Winter Boutique" /></div>
        <div class="hero-split-copy" style="gap:1rem;">
          <span class="s-eyebrow">Aufbau 03 · Maximaler Shop-Fokus</span>
          <h1 class="hero-h1" style="font-size:clamp(2rem,3.4vw,3rem);margin:0;">Sofort stöbern &amp; <em>direkt bestellen.</em></h1>
          <p class="hero-p" style="margin:0;">Top-3 Winter-Geschenke direkt im ersten Sichtfeld — ideal für hohe Verkaufszahlen ohne Umwege.</p>
          <div style="display:grid;gap:0.6rem;">
            ${[WINTER_PROD, PRODUCTS[0], PRODUCTS[3]].map((p) => `
              <div style="display:grid;grid-template-columns:56px 1fr auto;gap:0.75rem;align-items:center;padding:0.55rem;border-radius:14px;border:1px solid var(--border-gold);background:var(--bg-page);">
                <img src="${p.img}" alt="${p.name}" style="width:56px;height:56px;border-radius:10px;object-fit:cover;" />
                <div><strong style="display:block;font-size:0.86rem;">${p.name}</strong><span class="mono" style="font-size:0.74rem;color:var(--text-gold);">${fmtEuro(p.price)}</span></div>
                <button type="button" class="btn-add fx-magnetic" data-quick-add="${p.id}">+ Korb</button>
              </div>`).join('')}
          </div>
        </div>
      </div></div></section>

      <!-- 03. Interactive Filterable 3D-Tilt Shop -->
      <section class="page-sec fx-reveal" id="sec-3"><div class="wrap">
        <div class="sec-head">
          <div><span class="s-eyebrow">Sektion 03 · Direkt-Katalog</span><h2>Alle Objekte nach Kategorie filtern</h2></div>
          <div class="cat-pills" id="w-shop-cats">
            ${['all', 'Winter-Geschenke', 'Vasen', 'Lichtobjekte', 'Kunstobjekte', 'Carbon Edition'].map((c) => `
              <button type="button" class="cat-pill ${shopCat === c ? 'is-active' : ''}" data-wcat="${c}">${c === 'all' ? 'Alle (7)' : c}</button>`).join('')}
          </div>
        </div>
        ${buildTiltProductCards(filtered)}
      </div></section>

      <!-- 04. Trust Strip -->
      <section class="page-sec fx-reveal" id="sec-4"><div class="wrap">
        <div class="trust-row">
          <div class="trust-tile s-glass"><strong>48h</strong><span style="font-size:0.8rem;color:var(--text-muted);">Express-Druck vor Weihnachten</span></div>
          <div class="trust-tile s-glass"><strong>0 €</strong><span style="font-size:0.8rem;color:var(--text-muted);">Personalisierte Bodengravur inklusive</span></div>
          <div class="trust-tile s-glass"><strong>100%</strong><span style="font-size:0.8rem;color:var(--text-muted);">Handgeprüftes 0,08 mm Atelier-Finish</span></div>
          <div class="trust-tile s-glass"><strong>5★</strong><span style="font-size:0.8rem;color:var(--text-muted);">Bruchsichere Pearl-White-Geschenkbox</span></div>
        </div>
      </div></section>

      <!-- 05. Social Proof -->
      <section class="page-sec fx-reveal" id="sec-5"><div class="wrap">
        <div class="v2-signature-band">
          <div><div style="color:var(--text-gold);letter-spacing:0.2em;">★★★★★</div><blockquote>„Schnell gefunden, Gravur eingegeben und 3 Tage später in einer wunderschönen Pearl-Box erhalten!“</blockquote></div>
          <div class="v2-sig-card">
            <strong style="display:block;font-size:1.25rem;margin-bottom:0.5rem;">Nächstes Aufbau-Beispiel ansehen</strong>
            <button type="button" class="s-btn-primary fx-magnetic" id="next-arch-cta">Aufbau 04: Interaktives 3D &amp; Live-Druck →</button>
          </div>
        </div>
      </div></section>`;
  }

  function buildArch04() {
    return `
      <!-- 01. Interactive 2.8x Macro Loupe Hero -->
      <section class="hero-sec" id="sec-1"><div class="wrap two-col" style="align-items:center;">
        <div>
          <span class="s-eyebrow">Aufbau 04 · Interaktives High-Tech Erlebnis</span>
          <h1 class="hero-h1">Qualität, die man <em>interaktiv prüft.</em></h1>
          <p class="hero-p">Statt nur Versprechen zu lesen, testen deine Besucherinnen direkt auf der Startseite die 2,8× Makro-Lupe, den Live-3D-Drucker und den Abendlicht-Dimmer.</p>
          <div class="hero-btns">
            <a href="#sec-2" class="s-btn-primary fx-magnetic" style="text-decoration:none;">Live-3D-Drucker starten</a>
            <a href="#sec-3" class="s-btn-secondary" style="text-decoration:none;">Licht-Dimmer testen</a>
          </div>
        </div>
        <div class="loupe-box" id="w-loupe-box" style="min-height:430px;">
          <img src="./assets/hero-sculpture.jpg" alt="Makro Qualität" />
          <div class="loupe-glass" id="w-loupe-glass"></div>
          <span class="prod-sku" style="bottom:1rem;top:auto;">2.8× Makro-Lupe · Maus bewegen</span>
        </div>
      </div></section>

      <!-- 02. Live 3D Printer Extrusion Canvas -->
      <section class="page-sec fx-reveal" id="sec-2"><div class="wrap">
        <div class="sec-head">
          <div><span class="s-eyebrow">Sektion 02 · Echtzeit 3D-Drucker-Canvas</span><h2>Sieh live zu, wie Schicht für Schicht gedruckt wird</h2></div>
        </div>
        <div class="printer-sim-box s-glass">
          <div class="printer-sim-stage">
            <div class="printer-hud">
              <span id="wp-hud-l">SCHICHT 048 / 140 · 0.08 MM</span>
              <span id="wp-hud-t">DÜSE 215 °C · AKTIV</span>
            </div>
            <canvas id="w-printer-canvas" width="540" height="360"></canvas>
          </div>
          <div class="printer-sim-panel">
            <div style="display:grid;gap:0.9rem;">
              <div>
                <span class="s-eyebrow">Live 3D-Druck im Browser</span>
                <h3 style="margin:0.3rem 0;font-family:var(--site-display-font);font-size:1.75rem;">Filament live umschalten</h3>
                <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Klicke auf eine deiner 5 Farben und beobachte den sofortigen Wechsel an der Messingdüse:</p>
              </div>
              <div class="swatch-row" id="wp-swatches">
                <button type="button" class="swatch-dot" style="background:#FFFFFF;" data-wpc="pure" title="Pure White"></button>
                <button type="button" class="swatch-dot is-active" style="background:#F6F4EF;" data-wpc="pearl" title="Pearl White"></button>
                <button type="button" class="swatch-dot" style="background:#C8A45D;" data-wpc="gold" title="Champagne Gold"></button>
                <button type="button" class="swatch-dot" style="background:#B8155E;" data-wpc="magenta" title="Premium Magenta"></button>
                <button type="button" class="swatch-dot" style="background:#111215;" data-wpc="carbon" title="Carbon Black"></button>
              </div>
              <div class="ops-bar"><i id="wp-bar" style="width:34%;"></i></div>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="icon-pill" id="wp-pause">⏸ Pause</button>
                <button type="button" class="icon-pill" id="wp-speed">⚡ 1×</button>
                <button type="button" class="icon-pill" id="wp-reset">↺ Neu</button>
              </div>
            </div>
            <button type="button" class="s-btn-primary fx-magnetic" data-quick-add="aura-vase">Aura Vase bestellen (89 €)</button>
          </div>
        </div>
      </div></section>

      <!-- 03. Evening Light Dimmer -->
      <section class="page-sec fx-reveal" id="sec-3"><div class="wrap">
        <div class="dimmer-box" id="w-dimmer-box" style="--dim-bright:0.74;--dim-contrast:1.2;--dim-sat:1.28;--dim-glow:0.42;">
          <div class="hero-split-copy is-carbon-panel" style="gap:1.1rem;">
            <span class="s-eyebrow" style="color:var(--champagne-light);">Sektion 03 · Interaktiver Licht-Regler</span>
            <h2 style="margin:0;font-family:var(--site-display-font);font-size:clamp(2rem,3.5vw,3rem);color:#ffffff;">Winter-Abendlicht per Regler</h2>
            <p class="hero-p" style="margin:0;">Dimme den Raum herunter und erlebe, wie die Solis-Tischleuchte ihren warmen Premium-Magenta-Kern entfaltet.</p>
            <div class="cfg-slider" style="padding:1rem;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(200,164,93,0.38);">
              <label style="color:#ffffff;"><span>Raumlicht</span><span class="mono" id="w-dim-lbl" style="color:var(--champagne-light);">Abendlicht · 32%</span></label>
              <input type="range" id="w-dim-range" min="15" max="100" value="32" />
            </div>
          </div>
          <div class="dimmer-media"><img src="./assets/product-lamp.jpg" alt="Solis Tischleuchte" /><div class="dimmer-glow"></div></div>
        </div>
      </div></section>

      <!-- 04. Next CTA -->
      <section class="page-sec fx-reveal" id="sec-4"><div class="wrap">
        <div class="v2-signature-band">
          <div><span class="s-eyebrow">Sektion 04 · Weiter zum Winter-Special</span><blockquote>„Interaktive Beweise erzeugen sofort Vertrauen und machen deine 3D-Qualität einzigartig.“</blockquote></div>
          <div class="v2-sig-card">
            <button type="button" class="s-btn-primary fx-magnetic" style="width:100%;" id="next-arch-cta">Weiter zu Aufbau 05: Winter-Kampagne ❄ →</button>
          </div>
        </div>
      </div></section>`;
  }

  function buildArch05() {
    return `
      <!-- 01. Curved Frost-Arch Winter Campaign Hero -->
      <section class="hero-sec" id="sec-1"><div class="wrap v2-arch-stage">
        <div>
          <span class="s-eyebrow">Aufbau 05 · Saisonale Winter-Kampagne ❄</span>
          <h1 class="hero-h1">Winter-Zauber in <em>Gold &amp; Frost-Glas.</em></h1>
          <p class="hero-p">So verwandelst du deine Website von November bis Februar in ein unvergessliches Winter-Atelier — mit leisem Schneefall, Frost-Glas-Kanten und Geschenk-Finder!</p>
          <div class="s-glass" style="border-radius:20px;padding:1rem 1.2rem;margin-bottom:1.3rem;">
            <span class="mono" style="font-size:0.68rem;color:var(--text-gold);display:block;margin-bottom:0.25rem;">❄ GARANTIERTE WEIHNACHTS-LIEFERUNG ENDET IN</span>
            <strong class="mono" id="w-xmas-timer" style="font-size:1.35rem;letter-spacing:0.08em;color:var(--text-magenta);">14T : 08H : 42M : 19S</strong>
          </div>
          <div class="hero-btns">
            <a href="#sec-2" class="s-btn-primary fx-magnetic" style="text-decoration:none;">Geschenk-Finder starten</a>
            <button type="button" class="s-btn-secondary" data-quick-add="winter-lantern">Winter-Set bestellen (159 €)</button>
          </div>
        </div>
        <div class="v2-arch-frame s-glass fx-tilt">
          <div class="v2-arch-inner flash-shimmer"><img src="./assets/winter-sculpture-snow.jpg" alt="Winter Edition Laterne & Vase" /></div>
          <div class="v2-arch-float s-glass">
            <span class="mono" style="font-size:0.64rem;color:var(--text-gold);display:block;">WINTER EDITION 2026</span>
            <strong style="display:block;font-size:0.95rem;margin:0.15rem 0;">Spiral Vase &amp; Magenta Laterne</strong>
            <span class="mono" style="font-size:0.76rem;color:var(--text-magenta);font-weight:600;">159,00 € · Inkl. Frost-Box</span>
          </div>
        </div>
      </div></section>

      <!-- 02. Interactive 3-Click Winter Gift Finder -->
      <section class="page-sec fx-reveal" id="sec-2"><div class="wrap">
        <div class="sec-head"><div><span class="s-eyebrow">Sektion 02 · Interaktiver Geschenk-Berater</span><h2>Das perfekte 3D-Geschenk in 2 Klicks</h2></div></div>
        <div class="gift-finder-grid">
          <div class="s-glass" style="border-radius:26px;padding:1.6rem;display:grid;gap:1.15rem;align-content:start;">
            <div>
              <span class="mono" style="font-size:0.7rem;color:var(--text-gold);display:block;margin-bottom:0.5rem;">01 · WELCHE FARBWELT PASST AM BESTEN?</span>
              <div class="cat-pills" id="gf-style">
                <button type="button" class="cat-pill is-active" data-gf="winter">❄ Winter-Gold &amp; Magenta</button>
                <button type="button" class="cat-pill" data-gf="gold">✦ Champagne Gold &amp; Weiß</button>
                <button type="button" class="cat-pill" data-gf="lamp">🕯 Warmes Abendlicht</button>
                <button type="button" class="cat-pill" data-gf="carbon">◆ Edles Carbon Black</button>
              </div>
            </div>
            <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Klicke auf einen Stil — rechts erscheint sofort die passende Geschenk-Empfehlung inkl. Preis &amp; Gratis-Gravur.</p>
            <div style="padding:0.95rem 1.1rem;border-radius:16px;background:var(--bg-subtle);border:1px solid var(--border-gold);font-size:0.82rem;">
              <strong>Tipp für den Winter:</strong> Im unteren Dock kannst du live zwischen <em>❄ Gold &amp; Schnee</em>, <em>❄ Leiser Schnee</em>, <em>🌨 3D-Schneesturm</em> und <em>✦ Gold-Funken</em> (für Sommer/Ganzjahr) wechseln!
            </div>
          </div>

          <div class="gift-result-card s-glass fx-tilt" id="gf-card">
            <img src="./assets/winter-sculpture-snow.jpg" alt="Empfehlung" id="gf-img" />
            <div style="padding:1.45rem;display:flex;flex-direction:column;justify-content:space-between;gap:0.9rem;">
              <div>
                <span class="mono" style="font-size:0.68rem;color:var(--text-gold);" id="gf-tag">UNSERE WINTER-EMPFEHLUNG</span>
                <h3 style="margin:0.3rem 0 0.45rem;font-family:var(--site-display-font);font-size:1.7rem;" id="gf-title">Winter-Edition Spiral &amp; Laterne</h3>
                <p style="margin:0;font-size:0.84rem;color:var(--text-muted);" id="gf-desc">Festliches Duo aus Pearl-White-Spiralvase mit Goldrand &amp; leuchtender Premium-Magenta-Laterne in der Winter-Box.</p>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:0.8rem;border-top:1px solid var(--border-line);">
                <strong class="mono" style="font-size:1.2rem;color:var(--text-magenta);" id="gf-price">159,00 €</strong>
                <button type="button" class="s-btn-primary fx-magnetic" style="padding:0.55rem 1.1rem;font-size:0.8rem;" id="gf-add">+ In den Korb</button>
              </div>
            </div>
          </div>
        </div>
      </div></section>

      <!-- 03. Live Christmas Engraving -->
      <section class="page-sec fx-reveal" id="sec-3"><div class="wrap two-col">
        <div class="engrave-card s-glass fx-tilt">
          <div>
            <span class="s-eyebrow">Sektion 03 · Weihnachts-Personalisierung</span>
            <h3 style="margin:0.35rem 0 0.7rem;font-family:var(--site-display-font);font-size:1.85rem;">Goldene Boden-Signatur live testen</h3>
          </div>
          <div class="engrave-plaque" id="w-eng-out">Für Mama · Weihnachten 2026</div>
          <input type="text" id="w-eng-in" class="contact-field" maxlength="30" value="Für Mama · Weihnachten 2026" aria-label="Weihnachtsgravur" />
        </div>
        <div class="s-glass" style="border-radius:var(--card-radius);padding:1.6rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
          <div>
            <span class="s-eyebrow">Saison-Effekt per 1 Klick umschaltbar</span>
            <h3 style="margin:0.4rem 0;font-family:var(--site-display-font);font-size:1.8rem;">Im Winter Schnee — im Sommer Gold-Funken</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Auf deiner fertigen Website können wir Saison-Effekte einfach im Admin-Schalter an- und ausschalten (z. B. Schnee im Dezember, dezente Gold-Funken zu Hochzeiten oder komplett puristisch).</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="cat-pill" data-set-snow="gold-snow">❄ Gold &amp; Schnee</button>
            <button type="button" class="cat-pill" data-set-snow="blizzard">🌨 Schneesturm</button>
            <button type="button" class="cat-pill" data-set-snow="gold-sparkle">✦ Gold-Funken</button>
            <button type="button" class="cat-pill" data-set-snow="off">○ Puristisch Aus</button>
          </div>
        </div>
      </div></section>

      <!-- 04. Winter Bestsellers -->
      <section class="page-sec fx-reveal" id="sec-4"><div class="wrap">
        <div class="sec-head"><div><span class="s-eyebrow">Sektion 04 · Frost-Glas Kollektion</span><h2>Winter-Bestseller mit 3D-Tilt</h2></div></div>
        ${buildTiltProductCards([WINTER_PROD, PRODUCTS[0], PRODUCTS[3]])}
      </div></section>`;
  }

  /* ==========================================================================
     Interactive Hydrators (3D Tilt, Magnetic Buttons, Scroll Reveal, Widgets)
     ========================================================================== */
  let printerAnim = null;
  let xmasTimer = null;

  function initMiniPrinter() {
    if (printerAnim) cancelAnimationFrame(printerAnim);
    const c = document.getElementById('w-printer-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const COLS = {
      pure: { temp: '210 °C', base: [250, 250, 253], shade: [148, 152, 165], rim: [212, 179, 108] },
      pearl: { temp: '215 °C', base: [248, 244, 235], shade: [142, 132, 114], rim: [212, 179, 108] },
      gold: { temp: '220 °C', base: [236, 208, 146], shade: [110, 82, 32], rim: [248, 234, 194] },
      magenta: { temp: '230 °C', base: [228, 42, 128], shade: [82, 8, 42], rim: [226, 196, 134] },
      carbon: { temp: '260 °C', base: [74, 79, 92], shade: [16, 18, 22], rim: [212, 179, 108] },
    };
    const st = { col: 'pearl', prog: 48, spd: 1, paused: false, ph: 0 };
    const rad = (t) => 54 + Math.sin(t * Math.PI) * 42 - Math.exp(-Math.pow((t - 0.78) / 0.14, 2)) * 22;

    function draw() {
      const W = c.width, H = c.height, cx = W / 2, py = H * 0.85, vh = H * 0.56, pal = COLS[st.col];
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#111319';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(200,164,93,0.4)';
      ctx.strokeRect(44, py - 8, W - 88, 24);

      const L = Math.min(140, Math.floor(st.prog));
      const step = vh / 140;
      for (let i = 0; i < L; i++) {
        const t = i / 140, y = py - t * vh, r = rad(t), rim = t >= 0.87;
        const b = rim ? pal.rim : pal.base, s = rim ? [122, 92, 38] : pal.shade;
        const g = ctx.createLinearGradient(cx - r, y, cx + r, y);
        g.addColorStop(0, `rgb(${s[0]},${s[1]},${s[2]})`);
        g.addColorStop(0.32, `rgb(${b[0]},${b[1]},${b[2]})`);
        g.addColorStop(0.9, `rgb(${s[0]},${s[1]},${s[2]})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, y, r, 9, 0, 0, Math.PI);
        ctx.lineTo(cx - r, y - step - 1);
        ctx.ellipse(cx, y - step - 1, r, 9, 0, Math.PI, 0, true);
        ctx.fill();
      }
      const at = L / 140, ay = py - at * vh, ar = rad(at);
      const nx = cx + Math.cos(st.ph * 4.5) * ar;
      const gy = Math.max(40, ay - 52);
      ctx.fillStyle = '#262b36'; ctx.fillRect(30, gy, W - 60, 10);
      ctx.fillStyle = '#C8A45D'; ctx.beginPath(); ctx.moveTo(nx - 6, gy + 10); ctx.lineTo(nx + 6, gy + 10); ctx.lineTo(nx, ay); ctx.fill();
      const gl = ctx.createRadialGradient(nx, ay, 1, nx, ay, 22);
      gl.addColorStop(0, 'rgba(255,244,210,0.95)'); gl.addColorStop(0.4, 'rgba(219,32,117,0.55)'); gl.addColorStop(1, 'transparent');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(nx, ay, 22, 0, Math.PI * 2); ctx.fill();

      const hl = document.getElementById('wp-hud-l'), ht = document.getElementById('wp-hud-t'), bar = document.getElementById('wp-bar');
      if (hl) hl.textContent = `SCHICHT ${String(L).padStart(3, '0')} / 140 · 0.08 MM`;
      if (ht) ht.textContent = `DÜSE ${pal.temp} · ${st.paused ? 'PAUSIERT' : 'AKTIV'}`;
      if (bar) bar.style.width = `${Math.round((L / 140) * 100)}%`;
    }
    function loop() {
      if (!st.paused) {
        st.ph += 0.032 * st.spd;
        st.prog = st.prog >= 140 ? 2 : st.prog + 0.18 * st.spd;
      }
      draw();
      printerAnim = requestAnimationFrame(loop);
    }
    document.querySelectorAll('#wp-swatches [data-wpc]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('#wp-swatches [data-wpc]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active'); st.col = b.getAttribute('data-wpc');
    }));
    document.getElementById('wp-pause')?.addEventListener('click', (e) => { st.paused = !st.paused; e.target.textContent = st.paused ? '▶ Weiter' : '⏸ Pause'; });
    document.getElementById('wp-speed')?.addEventListener('click', (e) => { st.spd = st.spd === 1 ? 3 : 1; e.target.textContent = `⚡ ${st.spd}×`; });
    document.getElementById('wp-reset')?.addEventListener('click', () => { st.prog = 2; st.paused = false; });
    loop();
  }

  function wireKineticAndWidgets() {
    if (printerAnim) { cancelAnimationFrame(printerAnim); printerAnim = null; }
    if (xmasTimer) { clearInterval(xmasTimer); xmasTimer = null; }

    // Scroll reveal observer
    const reveals = archRoot.querySelectorAll('.fx-reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { threshold: 0.08 });
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-in'));
    }

    // 3D Tilt Liquid Glass Cards
    archRoot.querySelectorAll('.fx-tilt').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (!tiltOn) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    // Magnetic Buttons
    archRoot.querySelectorAll('.fx-magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (!tiltOn) return;
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 8;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    // Quick Add to Cart
    archRoot.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', () => {
      const p = ALL_PRODS.find((x) => x.id === b.getAttribute('data-quick-add'));
      if (p) addToCart(p);
    }));

    // Next Architecture CTA
    document.getElementById('next-arch-cta')?.addEventListener('click', () => loadArch((activeArch + 1) % ARCH_META.length, true));
    document.getElementById('bento-snow-cycle')?.addEventListener('click', cycleSnowMode);

    // CAD Reveal Slider (Aufbau 01)
    archRoot.querySelectorAll('[data-cad-reveal]').forEach((box) => {
      box.querySelector('.cad-reveal-input')?.addEventListener('input', (e) => {
        box.style.setProperty('--cad-split', `${e.target.value}%`);
      });
    });

    // Storytelling Making-of switcher (Aufbau 02)
    const wsBtns = archRoot.querySelectorAll('#w-story-btns [data-ws]');
    wsBtns.forEach((b) => b.addEventListener('click', () => {
      wsBtns.forEach((x) => { x.style.borderColor = 'transparent'; x.style.background = 'transparent'; });
      b.style.borderColor = 'var(--border-gold)'; b.style.background = 'var(--champagne-soft)';
      const [img, desc] = b.getAttribute('data-ws').split('|');
      document.getElementById('w-story-img').src = img;
      document.getElementById('w-story-desc').textContent = desc;
    }));

    // Live Engraving (Aufbau 02 & 05)
    document.getElementById('w-eng-in')?.addEventListener('input', (e) => {
      document.getElementById('w-eng-out').textContent = e.target.value.trim() || 'Jenny’s Winter 2026';
    });

    // Shop Category Filter (Aufbau 03)
    archRoot.querySelectorAll('#w-shop-cats [data-wcat]').forEach((b) => b.addEventListener('click', () => {
      shopCat = b.getAttribute('data-wcat');
      renderArch();
    }));

    // 2.8x Macro Loupe & Dimmer & Printer (Aufbau 04)
    const lb = document.getElementById('w-loupe-box'), lg = document.getElementById('w-loupe-glass');
    lb?.addEventListener('pointermove', (e) => {
      const r = lb.getBoundingClientRect();
      const x = Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100));
      const y = Math.max(10, Math.min(88, ((e.clientY - r.top) / r.height) * 100));
      lg.style.left = `${x}%`; lg.style.top = `${y}%`; lg.style.backgroundPosition = `${x}% ${y}%`;
    });
    const dr = document.getElementById('w-dim-range'), db = document.getElementById('w-dimmer-box'), dl = document.getElementById('w-dim-lbl');
    dr?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      db.style.setProperty('--dim-bright', (0.58 + (v / 100) * 0.56).toFixed(2));
      db.style.setProperty('--dim-glow', Math.max(0.06, 0.62 - (v / 100) * 0.52).toFixed(2));
      if (dl) dl.textContent = `${v < 40 ? 'Abendlicht' : (v < 75 ? 'Dämmerung' : 'Tageslicht')} · ${v}%`;
    });
    initMiniPrinter();

    // Winter Gift Finder + Countdown + Inline Snow Switchers (Aufbau 05)
    const gfMap = {
      winter: { prod: WINTER_PROD, tag: 'WINTER-EMPFEHLUNG', desc: 'Festliches Duo aus Pearl-White-Spiralvase mit Goldrand & leuchtender Premium-Magenta-Laterne in der Winter-Box.' },
      gold: { prod: PRODUCTS[0], tag: 'CHAMPAGNE GOLD KLASSIKER', desc: 'Geschwungenes Liquid-Glass-Podest mit Pearl White Vase & Goldrand — zeitloser Luxus für jedes Wohnzimmer.' },
      lamp: { prod: PRODUCTS[3], tag: 'WARMES WINTERLICHT', desc: 'Plissee-Tischleuchte aus Pearl White mit gemütlichem Premium-Magenta-Leuchtkern für dunkle Winterabende.' },
      carbon: { prod: PRODUCTS[5], tag: 'ARCHITEKTUR & DARK MODE', desc: 'Kohlefaserverstärkte PA-CF Carbon-Black-Schale mit feiner Goldlinie — für Liebhaber klarer Linien.' },
    };
    let activeGfProd = WINTER_PROD;
    archRoot.querySelectorAll('#gf-style [data-gf]').forEach((b) => b.addEventListener('click', () => {
      archRoot.querySelectorAll('#gf-style [data-gf]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const g = gfMap[b.getAttribute('data-gf')];
      activeGfProd = g.prod;
      document.getElementById('gf-img').src = g.prod.img;
      document.getElementById('gf-tag').textContent = g.tag;
      document.getElementById('gf-title').textContent = g.prod.name;
      document.getElementById('gf-desc').textContent = g.desc;
      document.getElementById('gf-price').textContent = fmtEuro(g.prod.price);
    }));
    document.getElementById('gf-add')?.addEventListener('click', () => addToCart(activeGfProd));

    archRoot.querySelectorAll('[data-set-snow]').forEach((b) => b.addEventListener('click', () => {
      setSnowMode(b.getAttribute('data-set-snow'), true);
    }));

    const xt = document.getElementById('w-xmas-timer');
    if (xt) {
      let s = 14 * 86400 + 8 * 3600 + 42 * 60 + 19;
      xmasTimer = setInterval(() => {
        s = Math.max(0, s - 1);
        const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sc = s % 60;
        xt.textContent = `${String(d).padStart(2, '0')}T : ${String(h).padStart(2, '0')}H : ${String(m).padStart(2, '0')}M : ${String(sc).padStart(2, '0')}S`;
      }, 1000);
    }
  }

  function renderArch() {
    const builders = [buildArch01, buildArch02, buildArch03, buildArch04, buildArch05];
    archRoot.innerHTML = `<div class="page-view">${buildBlueprintBar(activeArch)}${builders[activeArch]()}</div>`;
    archTabs.forEach((t) => t.classList.toggle('is-active', Number(t.getAttribute('data-arch')) === activeArch));
    if (archSelect) archSelect.value = String(activeArch);
    wireKineticAndWidgets();
  }

  function loadArch(idx, notify = false) {
    activeArch = (idx + ARCH_META.length) % ARCH_META.length;
    renderArch();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (notify) {
      const m = ARCH_META[activeArch];
      showToast(`Aufbau ${m.num} / 05 · ${m.name} (← / → · S: Schnee · D: Gold/Carbon)`);
    }
  }

  /* Snow & Effect Controls */
  const SNOW_ORDER = ['gold-snow', 'gentle', 'blizzard', 'gold-sparkle', 'off'];
  const SNOW_NAMES = {
    'gold-snow': '❄ Gold & Schnee aktiviert',
    gentle: '❄ Leiser Winter-Schnee aktiviert',
    blizzard: '🌨 3D-Schneesturm (Tiefen-Parallax) aktiviert',
    'gold-sparkle': '✦ Ganzjahres Gold-Funken aktiviert',
    off: '○ Partikel-Effekt ausgeschaltet',
  };
  function setSnowMode(m, notify = false) {
    snowMode = m;
    if (snowSelect) snowSelect.value = m;
    spawnParticles(m);
    if (notify) showToast(SNOW_NAMES[m] || m);
  }
  function cycleSnowMode() {
    const next = SNOW_ORDER[(SNOW_ORDER.indexOf(snowMode) + 1) % SNOW_ORDER.length];
    setSnowMode(next, true);
  }

  snowSelect?.addEventListener('change', (e) => setSnowMode(e.target.value, true));
  frostBtn?.addEventListener('click', () => {
    frostOn = !frostOn;
    document.documentElement.setAttribute('data-frost', frostOn ? 'on' : 'off');
    frostBtn.setAttribute('aria-pressed', String(frostOn));
    showToast(frostOn ? '🧊 Frost-Glas-Kanten aktiviert' : 'Frost-Glas deaktiviert');
  });
  tiltBtn?.addEventListener('click', () => {
    tiltOn = !tiltOn;
    document.documentElement.setAttribute('data-tilt', tiltOn ? 'on' : 'off');
    tiltBtn.setAttribute('aria-pressed', String(tiltOn));
    showToast(tiltOn ? '🎯 3D-Karten-Tilt & Magnet-Buttons an' : '3D-Tilt ausgeschaltet');
  });

  archTabs.forEach((b) => b.addEventListener('click', () => loadArch(Number(b.getAttribute('data-arch')), false)));
  document.querySelectorAll('[data-arch-jump]').forEach((b) => b.addEventListener('click', () => loadArch(Number(b.getAttribute('data-arch-jump')), true)));
  archSelect?.addEventListener('change', (e) => loadArch(Number(e.target.value), false));
  document.getElementById('arch-prev-btn')?.addEventListener('click', () => loadArch(activeArch - 1, true));
  document.getElementById('arch-next-btn')?.addEventListener('click', () => loadArch(activeArch + 1, true));

  // Keyboard shortcuts (← / → Aufbau, S Schnee-Modus, D Light/Dark, Esc Cart)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { toggleCart(false); return; }
    const tag = e.target?.tagName?.toLowerCase() || '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); loadArch(activeArch + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); loadArch(activeArch - 1, true); }
    else if (e.key.toLowerCase() === 's') { cycleSnowMode(); }
    else if (e.key.toLowerCase() === 'd') { applyMode(currentMode === 'light' ? 'dark' : 'light', true); }
  });

  // Init (support ?arch=1..5)
  const qArch = Number(new URLSearchParams(location.search).get('arch'));
  renderCart();
  applyMode('light', false);
  loadArch(qArch >= 1 && qArch <= 5 ? qArch - 1 : 0, false);
})();
