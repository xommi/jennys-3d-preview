/* ==========================================================================
   Jenny's 3D Druckparadies — Advent-Beispiele, 3D-Welt & X2D Controller
   100 % Original & Markenrechtskonform · Light (Gold) / Dark (Carbon)
   ========================================================================== */

(() => {
  'use strict';

  const MODE_KEY = 'jennys3d_home_mode_v1';

  /* 6 Original, Trademark-Free 3D-Printed Advent & Winter Examples */
  const ADVENT_PRODUCTS = [
    {
      id: 'adv-kranz',
      sku: 'ADV-KRZ-240',
      name: 'Nordic Spiral Adventskranz (4-fach LED)',
      category: 'Advent & Licht',
      spec: 'Ø 240 mm · 0,08 mm · Dual-Nozzle Gold',
      finish: 'Pearl White Silk · Champagne Gold Ringe',
      price: 69.0,
      img: './assets/advent-wreath.jpg',
      note: '100 % Eigenentwurf · Ausschließlich für LED-Stab-/Stumpenkerzen (kein offenes Feuer).',
    },
    {
      id: 'adv-kalender',
      sku: 'ADV-KAL-24X',
      name: 'Hexa-Pyramide Adventskalender (24 Boxen)',
      category: 'Kalender & Tisch',
      spec: 'Modular · Wiederverwendbar · Dual-Nozzle',
      finish: 'Pearl White · Gold-Ziffern · Magenta-Rand',
      price: 129.0,
      img: './assets/advent-calendar.jpg',
      note: '24 steckbare Sechseck-Schubladen mit direkt eingedruckten Gold-Zahlen — jedes Jahr neu befüllbar.',
    },
    {
      id: 'adv-tanne',
      sku: 'ADV-TAN-220',
      name: 'Aurora Spiral-Leuchttanne (LED 2700K)',
      category: 'Advent & Licht',
      spec: '220 mm · Lichtdurchlässiges Pearl PLA',
      finish: 'Pearl White · Magenta Glow · Gold-Sockel',
      price: 54.0,
      img: './assets/advent-tree-lantern.jpg',
      note: 'Feinste 0,08 mm Spiralrippen streuen warmes LED-Licht ohne sichtbare Naht — inkl. LED-Sockel.',
    },
    {
      id: 'adv-sterne',
      sku: 'ADV-STR-06S',
      name: 'Kristall-Sternen-Set (6 Anhänger + Gravur)',
      category: 'Anhänger & Gravur',
      spec: '6er-Set · Dual-Nozzle Zweifarbig',
      finish: 'Pearl White · Champagne Gold · Magenta',
      price: 34.0,
      img: './assets/advent-stars-table.jpg',
      note: 'Geometrische Schneeflocken-Sterne ohne fremde Lizenzmotive — auf Wunsch mit Rückseiten-Name.',
    },
    {
      id: 'adv-laterne',
      sku: 'ADV-LAT-165',
      name: 'Winter-Frost LED-Laterne',
      category: 'Advent & Licht',
      spec: '165 mm · Facetten-Lichtspiel · LED-Teelicht',
      finish: 'Premium Magenta Frost · Champagne Gold',
      price: 49.0,
      img: './assets/winter-sculpture-snow.jpg',
      note: 'Sauber gedruckte Facetten dank X2D Dual-Nozzle Stütz-Interface — ausschließlich für LED-Teelichter.',
    },
    {
      id: 'adv-ringe',
      sku: 'ADV-RNG-04S',
      name: 'Fest-Tafel Serviettenringe (4er-Set)',
      category: 'Kalender & Tisch',
      spec: '4er-Set · Dual-Nozzle Gold-Kanten',
      finish: 'Pearl White Silk · Champagne Gold',
      price: 39.0,
      img: './assets/advent-stars-table.jpg',
      note: 'Geometrische Facettenringe für die Weihnachtstafel — optional mit eingedrucktem Familien-Monogramm.',
    },
  ];

  /* Interactive Bambu Lab X2D Feasibility & Material Advisor Data */
  const X2D_ADVISOR = {
    advent: {
      title: 'Advent- & Weihnachtsdeko (Kränze, Tannen, Kalender, Sterne)',
      desc: 'Mit der Dual-Nozzle-Technik des X2D drucken wir zweifarbige Gold-Zahlen, feine Kanten und makellose Überhänge mit separatem Stützmaterial — ganz ohne unschöne Abreißspuren.',
      mat: 'PLA Silk / Matte PLA',
      dual: 'Aktiv (Gold-Akzent & Support)',
      size: 'bis 235 × 256 × 256 mm',
      tip: 'Sicherheit & Markenrecht: Immer nur für LED-Kerzen/LED-Teelichter verwenden (PLA erweicht ab ca. 55 °C). Alle Formen sind 100 % markenfreie Eigenentwürfe.',
    },
    licht: {
      title: 'LED-Lichtobjekte & Lithophane-Fotolampen',
      desc: 'Dank 0,08 mm Schichtauflösung und PMSM-Servo-Extruder entstehen seidenweiche, lichtdurchlässige Lampenschirme und persönliche Lithophane-Motive aus deinen eigenen Fotos.',
      mat: 'Pearl White PLA / PETG',
      dual: 'Optional (Gold-Sockel)',
      size: 'bis 256 × 256 × 260 mm',
      tip: 'Wichtig: Für Fotolampen drucken wir ausschließlich deine eigenen privaten Fotos — keine geschützten Filmposter oder fremden Motive.',
    },
    geschenk: {
      title: 'Personalisierte Geschenke & Tischdeko mit Wunschname',
      desc: 'Ob Hochzeits-Tischkarten, Schlüsselanhänger, Serviettenringe oder kostenlose Bodengravur: Zweifarbige Schriften werden direkt ins Material eingedruckt — nichts blättert ab.',
      mat: 'PLA Silk + Gold / Magenta',
      dual: 'Aktiv (Zweifarb-Schrift)',
      size: 'Klein- & Mittelserien',
      tip: 'Rechte-Hinweis: Eigene Namen, Daten & freie Sprüche sind problemlos möglich — geschützte Marken-Schriftzüge oder Logos drucken wir nicht.',
    },
    alltag: {
      title: 'Alltag, Schreibtisch & Technik-Organizer',
      desc: 'Kopfhörer-Ständer mit Champagne-Gold-Linie, maßgefertigte Kabel-Caddys, Smartphone-Halter, Schubladen-Teiler und Wandhalter genau nach deinen Maßen.',
      mat: 'PETG / Matte PLA / Carbon',
      dual: 'Aktiv (Kontrast-Intarsie)',
      size: 'bis 256 × 256 × 260 mm',
      tip: 'Tipp: Durch passgenaue Eigenmaße (z. B. exakte Schubladenbreite) entsteht ein echtes Einzelstück ohne Markenbezug.',
    },
    ersatzteil: {
      title: 'Robuste Ersatzteile, Halter & Carbon-Funktionsdruck',
      desc: 'Durch das 300 °C Hotend und die aktiv auf 65 °C beheizte Kammer fertigt der X2D formstabile Teile in PA-CF (Carbon-Nylon), ASA oder ABS — hitzebeständig und hoch belastbar.',
      mat: 'PA-CF Carbon / ASA / PETG',
      dual: 'Aktiv (Präzisions-Support)',
      size: 'bis 256 × 256 × 260 mm',
      tip: 'Markenrecht: Funktionale, neutrale Ersatzhalter & Eigenkonstruktionen sind zulässig — wir drucken keine geschützten Hersteller-Embleme oder Marken-Repliken.',
    },
  };

  const toastEl = document.getElementById('site-toast');
  const scrollRail = document.getElementById('scroll-rail');
  const modeBtn = document.getElementById('mode-toggle-btn');
  const mobModeBtn = document.getElementById('mob-mode-btn');
  const seasonBtn = document.getElementById('season-toggle-btn');
  const mobSeasonBtn = document.getElementById('mob-season-btn');

  const prodGrid = document.getElementById('advent-products-grid');
  const qvBackdrop = document.getElementById('qv-backdrop');
  const qvModal = document.getElementById('qv-modal');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartBackdrop = document.getElementById('cart-backdrop');
  const mobileSheet = document.getElementById('mobile-sheet');

  let seasonMode = 'winter';
  let activeCat = 'all';

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }
  function fmtEuro(n) { return `${n.toFixed(2).replace('.', ',')} €`; }

  /* Scroll Progress Hairline */
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollRail) scrollRail.style.width = `${h > 0 ? Math.min(100, (window.scrollY / h) * 100).toFixed(1) : 0}%`;
  }, { passive: true });

  /* Specular Pointer Caustics + 3D Tilt */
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
        card.style.transform = `perspective(920px) rotateX(${(-py * 5.5).toFixed(2)}deg) rotateY(${(px * 6.5).toFixed(2)}deg) translateY(-3px)`;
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
     Cart Drawer & Quick-View Lightbox
     ========================================================================== */
  const cart = [
    { id: ADVENT_PRODUCTS[0].id, name: ADVENT_PRODUCTS[0].name, finish: ADVENT_PRODUCTS[0].finish, price: ADVENT_PRODUCTS[0].price, img: ADVENT_PRODUCTS[0].img, qty: 1 },
  ];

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
          <h3 style="margin:0;font-family:var(--site-display-font);font-size:1.9rem;line-height:1.08;">${p.name}</h3>
          <div class="mono" style="font-size:1.25rem;font-weight:600;margin:0.5rem 0 0.75rem;color:var(--text-magenta);">${fmtEuro(p.price)}</div>
          <p style="margin:0 0 0.85rem;font-size:0.84rem;color:var(--text-muted);">${p.note}</p>
          <span style="font-size:0.76rem;font-weight:600;">Finish: <span id="qv-fin-lbl" style="color:var(--text-gold);">${chosenFinish}</span></span>
          <div class="swatch-row" style="margin-bottom:0.9rem;">
            <button type="button" class="swatch-dot" style="background:#FFFFFF;" data-qvf="Pure White Matte" title="Pure White"></button>
            <button type="button" class="swatch-dot is-active" style="background:#F6F4EF;" data-qvf="Pearl White Silk" title="Pearl White"></button>
            <button type="button" class="swatch-dot" style="background:#C8A45D;" data-qvf="Champagne Gold Silk" title="Champagne Gold"></button>
            <button type="button" class="swatch-dot" style="background:#B8155E;" data-qvf="Premium Magenta Gloss" title="Premium Magenta"></button>
            <button type="button" class="swatch-dot" style="background:#111215;" data-qvf="Carbon Black PA-CF" title="Carbon Black"></button>
          </div>
          <label style="display:block;font-size:0.76rem;font-weight:600;margin-bottom:0.35rem;">Kostenlose Wunschgravur / Name (markenrechtsfrei):</label>
          <input type="text" id="qv-engrave" class="contact-field" maxlength="26" placeholder="z. B. Familie Weber · Advent 2026" />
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

  /* Render Advent Product Cards with Synced 5-Color Swatches */
  const chosenFinishes = {};
  function renderAdventProducts() {
    const list = activeCat === 'all' ? ADVENT_PRODUCTS : ADVENT_PRODUCTS.filter((p) => p.category === activeCat);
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
      const p = ADVENT_PRODUCTS.find((x) => x.id === el.getAttribute('data-qv-id'));
      if (p) openQuickView(p);
    }));
    prodGrid.querySelectorAll('[data-add-prod]').forEach((b) => b.addEventListener('click', () => {
      const p = ADVENT_PRODUCTS.find((x) => x.id === b.getAttribute('data-add-prod'));
      if (p) addToCart({ ...p, finish: chosenFinishes[p.id] || p.finish, id: `${p.id}-${chosenFinishes[p.id] || 'std'}` });
    }));
    bindTiltCards(prodGrid);
  }

  /* Category Filter Pills */
  document.querySelectorAll('#advent-cat-pills [data-acat]').forEach((b) => b.addEventListener('click', () => {
    activeCat = b.getAttribute('data-acat');
    document.querySelectorAll('#advent-cat-pills [data-acat]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderAdventProducts();
  }));

  /* Hero Featured Card */
  document.querySelectorAll('[data-quick-add]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const p = ADVENT_PRODUCTS.find((x) => x.id === b.getAttribute('data-quick-add'));
    if (p) addToCart(p);
  }));
  document.querySelectorAll('.bento-feature[data-qv-id]').forEach((el) => el.addEventListener('click', () => {
    const p = ADVENT_PRODUCTS.find((x) => x.id === el.getAttribute('data-qv-id'));
    if (p) openQuickView(p);
  }));

  /* Interactive Bambu Lab X2D Feasibility Advisor */
  function renderAdvisor(key) {
    const data = X2D_ADVISOR[key];
    if (!data) return;
    document.getElementById('adv-title').textContent = data.title;
    document.getElementById('adv-desc').textContent = data.desc;
    document.getElementById('adv-mat').textContent = data.mat;
    document.getElementById('adv-dual').textContent = data.dual;
    document.getElementById('adv-size').textContent = data.size;
    document.getElementById('adv-tip').textContent = data.tip;
  }
  document.querySelectorAll('#x2d-advisor-tabs [data-adv]').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('#x2d-advisor-tabs [data-adv]').forEach((x) => x.classList.toggle('is-active', x === btn));
    renderAdvisor(btn.getAttribute('data-adv'));
  }));
  renderAdvisor('advent');

  /* Optional 150 Free Fonts selector inside Advent inquiry form */
  let advFontCtrl = null;
  const advFontHost = document.getElementById('advent-inq-font-host');
  if (window.J3DFreeFonts && advFontHost) {
    advFontCtrl = window.J3DFreeFonts.mountControl(advFontHost, {
      id: 'advent-inq-font',
      compact: true,
      allowEmpty: true,
      emptyLabel: '— Optional: Wunsch-Schriftart (1.367 freie Fonts) —',
      ariaLabel: 'Optionale Wunsch-Schriftart aus 1.367 freien Fonts wählen',
      modalTitle: 'Wunsch-Schriftart für Anfrage wählen (1.367 freie Fonts)',
      getPreviewText: () => {
        const idea = document.querySelector('#advent-inquiry-form input[type="text"]')?.value.trim();
        return idea ? idea.slice(0, 28) : 'Frohe Weihnachten 2026';
      },
    });
  }

  /* Inquiry Form with Mandatory IP / Trademark Confirmation */
  document.getElementById('advent-inquiry-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const chk = document.getElementById('ip-confirm-check');
    if (!chk.checked) {
      showToast('Bitte bestätige zuerst den Marken- & Urheberrechts-Hinweis.');
      return;
    }
    const email = e.target.querySelector('input[type="email"]')?.value.trim() || 'Anfrage';
    const catTxt = e.target.querySelector('select')?.selectedOptions?.[0]?.textContent?.trim() || 'Advent & 3D';
    const idea = e.target.querySelector('input[type="text"]')?.value.trim() || '';
    const font = advFontCtrl ? advFontCtrl.getFont() : null;
    try {
      const key = 'j3d_cms_requests_v1';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.unshift({
        id: 'req-' + Date.now(),
        name: email,
        item: `${catTxt}: ${idea}`.slice(0, 140),
        note: font ? `Schrift: ${font.family} (FREE · ${font.lic})` : 'Ohne Schriftvorgabe',
        status: 'Neu',
        date: new Date().toLocaleDateString('de-DE'),
      });
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
    e.target.reset();
    if (advFontCtrl) advFontCtrl.setValue('', true);
    showToast(font
      ? `✓ Anfrage inkl. Schrift „${font.family}“ (FREE) vorgemerkt!`
      : '✓ Deine markenrechtsgeprüfte 3D-Anfrage wurde ans Atelier gesendet!');
  });

  /* Cart, Lightbox, Mobile Menu & Keyboard */
  document.getElementById('open-cart-btn')?.addEventListener('click', () => toggleCart(true));
  document.getElementById('close-cart-btn')?.addEventListener('click', () => toggleCart(false));
  cartBackdrop?.addEventListener('click', () => toggleCart(false));
  document.getElementById('cart-checkout-btn')?.addEventListener('click', () => showToast('Kasse & kompletter Online-Shop folgen direkt in Schritt 2!'));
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

  renderAdventProducts();
  renderCart();
  bindTiltCards(document);
})();
