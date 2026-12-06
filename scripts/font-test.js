/* ==========================================================================
   Jenny’s 3D Druckparadies — 150 Kleingewerbe-Fonts Controller
   Pure Vanilla JS · Smart Batched Google Fonts Loader · 0 Dependencies
   ========================================================================== */
(() => {
  'use strict';

  const FONTS = Array.isArray(window.J3D_FONTS_150) ? window.J3D_FONTS_150 : [];
  const CATEGORIES = Array.isArray(window.J3D_FONT_CATEGORIES) ? window.J3D_FONT_CATEGORIES : [];
  const PAIRINGS = Array.isArray(window.J3D_FONT_PAIRINGS) ? window.J3D_FONT_PAIRINGS : [];

  const STORAGE_KEY = 'j3d_font_test_v1';
  const DEFAULT_TEXT = 'Jenny’s 3D Druckparadies';

  const USE_LABELS = {
    web: 'Website & Shop',
    logo: 'Logo & Branding',
    print3d: '3D-Druck & Gravur',
    topper: 'Cake-Topper',
    numbers: 'Preise & Zahlen',
  };

  const PRINT3D_META = {
    top:    { badge: '3D: Top',       cls: 'ft-tag--top',    rank: 1, title: 'Sehr gut mit 0,4 mm Düse druckbar — kräftige, gleichmäßige Striche' },
    good:   { badge: '3D: Gut',       cls: 'ft-tag--good',   rank: 2, title: 'Gut druckbar ab ca. 14–20 mm Versalhöhe oder im Bold-Schnitt' },
    relief: { badge: 'Web / Relief',  cls: 'ft-tag--relief', rank: 3, title: 'Feine Haarlinien — ideal für Web, Drucksachen & große Reliefs (≥ 20 mm) oder 0,2 mm Düse' },
  };

  const FILAMENT_META = {
    gold:    { name: 'Champagne Gold Silk',    base: 'carbon', desc: 'simulierte 0,16 mm FDM-Extrusion auf Carbon-Platte' },
    magenta: { name: 'Premium Magenta Silk',   base: 'carbon', desc: 'simulierte 0,16 mm FDM-Extrusion auf Carbon-Platte' },
    dual:    { name: 'Dual Silk Gold/Magenta', base: 'carbon', desc: 'AMS-Farbwechsel / Dual-Silk-Kante auf Carbon-Platte' },
    pearl:   { name: 'Pearl White PLA',        base: 'carbon', desc: 'kontraststarker Weiß-Druck auf Carbon-Platte' },
    carbon:  { name: 'Carbon Black Matt',      base: 'pearl',  desc: 'tiefmattes PA-CF / PLA auf Pearl-White-Platte' },
  };

  const byFamily = new Map(FONTS.map((f) => [f.family, f]));
  const cardRefs = new Map(); // family -> { el, specimen, umlauts, favBtn, btnH, btnB, btnP, hint }

  // =========================================================================
  // Persistent State
  // =========================================================================
  const state = {
    text: DEFAULT_TEXT,
    search: '',
    cat: 'all',
    use: 'all',
    print3d: 'all',
    lic: 'all',
    sort: 'curated',
    view: 'grid',
    filament: 'gold',
    size: 32,
    track: 0,
    weight: 'auto',
    caps: false,
    italic: false,
    umlauts: true,
    onlyFavs: false,
    onlyBrand: false,
    mode: 'light',
    pairingOpen: false,
    pairing: {
      head: 'Cormorant Garamond',
      body: 'Plus Jakarta Sans',
      print: 'Montserrat',
    },
    favs: [],
    filteredFamilies: FONTS.map((f) => f.family),
    modalFamily: null,
  };

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.favs)) {
          state.favs = parsed.favs.filter((fam) => byFamily.has(fam));
        }
        if (parsed.pairing && typeof parsed.pairing === 'object') {
          if (byFamily.has(parsed.pairing.head)) state.pairing.head = parsed.pairing.head;
          if (byFamily.has(parsed.pairing.body)) state.pairing.body = parsed.pairing.body;
          if (byFamily.has(parsed.pairing.print)) state.pairing.print = parsed.pairing.print;
        }
        if (parsed.mode === 'dark' || parsed.mode === 'light') {
          state.mode = parsed.mode;
        }
        if (parsed.filament && FILAMENT_META[parsed.filament]) {
          state.filament = parsed.filament;
        }
      }
    } catch (_) {
      /* ignore storage errors */
    }

    // Parse optional URL hash (#fav=Montserrat,Lora&h=...&b=...&p=...)
    const hash = (window.location.hash || '').replace(/^#/, '');
    if (hash && (hash.includes('fav=') || hash.includes('h='))) {
      const params = new URLSearchParams(hash);
      const favParam = params.get('fav');
      let imported = 0;
      if (favParam) {
        const list = favParam.split(',').map((s) => s.trim()).filter((fam) => byFamily.has(fam));
        if (list.length) {
          state.favs = Array.from(new Set([...list, ...state.favs]));
          imported = list.length;
        }
      }
      const h = params.get('h');
      const b = params.get('b');
      const p = params.get('p');
      if (h && byFamily.has(h)) state.pairing.head = h;
      if (b && byFamily.has(b)) state.pairing.body = b;
      if (p && byFamily.has(p)) state.pairing.print = p;
      if (imported > 0) {
        saveState();
        setTimeout(() => showToast(`${imported} geteilte Favoriten aus dem Link geladen`), 350);
      }
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          favs: state.favs,
          pairing: state.pairing,
          mode: state.mode,
          filament: state.filament,
        })
      );
    } catch (_) {
      /* ignore quota errors */
    }
  }

  // =========================================================================
  // Helpers
  // =========================================================================
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fontStack(font) {
    return `"${font.family}", ${font.fallback}`;
  }

  function nearestWeight(weights, target) {
    if (!weights || !weights.length) return 400;
    if (target === 'auto') {
      return weights.includes(400) ? 400 : weights[0];
    }
    const want = Number(target) || 400;
    let best = weights[0];
    let diff = Math.abs(best - want);
    for (let i = 1; i < weights.length; i++) {
      const d = Math.abs(weights[i] - want);
      if (d < diff || (d === diff && weights[i] > best)) {
        best = weights[i];
        diff = d;
      }
    }
    return best;
  }

  function weightName(w) {
    const map = {
      100: 'Thin',
      200: 'ExtraLight',
      300: 'Light',
      400: 'Regular',
      500: 'Medium',
      600: 'SemiBold',
      700: 'Bold',
      800: 'ExtraBold',
      900: 'Black',
    };
    return map[w] || String(w);
  }

  function css2Param(font) {
    const encoded = encodeURIComponent(font.family).replace(/%20/g, '+');
    if (font.italics && font.italics.length) {
      const tuples = font.weights.map((w) => `0,${w}`).concat(font.italics.map((w) => `1,${w}`));
      return `family=${encoded}:ital,wght@${tuples.join(';')}`;
    }
    if (font.weights.length === 1 && font.weights[0] === 400) {
      return `family=${encoded}`;
    }
    return `family=${encoded}:wght@${font.weights.join(';')}`;
  }

  function googleFontsSpecimenUrl(family) {
    return `https://fonts.google.com/specimen/${encodeURIComponent(family).replace(/%20/g, '+')}`;
  }

  function gwfhUrl(font) {
    return `https://gwfh.mranftl.com/fonts/${encodeURIComponent(font.gwfh)}?subsets=latin${font.latinExt ? ',latin-ext' : ''}`;
  }

  function githubLicenseUrl(font) {
    return `https://github.com/google/fonts/tree/main/${font.licDir}/${font.licSlug}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('ft-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(successMsg);
      } catch (__) {
        showToast('Kopieren fehlgeschlagen — bitte manuell markieren');
      }
      document.body.removeChild(ta);
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================================================
  // Smart Batched Google Fonts Lazy-Loader
  // =========================================================================
  const requested = new Set();
  const ready = new Set();
  const pendingQueue = [];
  let flushTimer = null;
  let loadAllActive = false;

  const loadFillEl = document.getElementById('ft-load-fill');
  const loadLabelEl = document.getElementById('ft-load-label');
  const loadAllBtn = document.getElementById('ft-load-all-btn');

  function updateLoadProgress() {
    const count = ready.size;
    const total = FONTS.length;
    if (loadFillEl) loadFillEl.style.width = `${Math.round((count / Math.max(1, total)) * 100)}%`;
    if (loadLabelEl) {
      loadLabelEl.textContent = count >= total ? `${total} / ${total} ✓` : `${count} / ${total}`;
    }
    if (loadAllBtn && count >= total) {
      loadAllBtn.title = 'Alle 150 Google Fonts sind geladen';
    }
  }

  function markFamilyReady(family) {
    if (ready.has(family)) return;
    ready.add(family);
    const ref = cardRefs.get(family);
    if (ref) ref.el.dataset.loaded = 'true';
    updateLoadProgress();
  }

  function enqueueFont(family, immediate = false) {
    if (!byFamily.has(family) || requested.has(family)) return;
    requested.add(family);
    pendingQueue.push(family);
    if (immediate) {
      clearTimeout(flushTimer);
      flushTimer = setTimeout(flushFontQueue, 15);
    } else if (!flushTimer) {
      flushTimer = setTimeout(flushFontQueue, 85);
    }
  }

  function loadBatch(families) {
    if (!families.length) return;
    const params = families.map((fam) => css2Param(byFamily.get(fam))).join('&');
    const href = `https://fonts.googleapis.com/css2?${params}&display=swap`;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;

    const finalize = () => {
      families.forEach((fam) => {
        const font = byFamily.get(fam);
        const defW = nearestWeight(font.weights, 'auto');
        if (document.fonts && typeof document.fonts.load === 'function') {
          Promise.race([
            document.fonts.load(`${defW} 24px "${fam}"`, 'JennyÄÖÜäöüß€'),
            new Promise((res) => setTimeout(res, 2200)),
          ]).then(() => markFamilyReady(fam));
        } else {
          markFamilyReady(fam);
        }
      });
    };

    link.onload = finalize;
    link.onerror = () => {
      // Offline / blocked fallback: make sure cards stay fully legible
      families.forEach((fam) => markFamilyReady(fam));
    };
    document.head.appendChild(link);
  }

  function flushFontQueue() {
    flushTimer = null;
    if (!pendingQueue.length) return;
    const batch = pendingQueue.splice(0, 12);
    loadBatch(batch);
    if (pendingQueue.length) {
      flushTimer = setTimeout(flushFontQueue, 110);
    }
  }

  function preloadAllFonts() {
    if (ready.size >= FONTS.length) {
      showToast('Alle 150 Schriften sind bereits geladen');
      return;
    }
    if (loadAllActive) return;
    loadAllActive = true;
    showToast('Lade alle 150 Fonts gestaffelt im Hintergrund…');
    const remaining = FONTS.map((f) => f.family).filter((fam) => !requested.has(fam));
    remaining.forEach((fam) => {
      requested.add(fam);
      pendingQueue.push(fam);
    });
    flushFontQueue();
  }

  let observer = null;
  function initObserver() {
    if (!('IntersectionObserver' in window)) {
      preloadAllFonts();
      return;
    }
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const fam = entry.target.dataset.family;
            if (fam) enqueueFont(fam);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '420px 0px' }
    );
  }

  // =========================================================================
  // DOM References
  // =========================================================================
  const gridEl = document.getElementById('ft-grid');
  const emptyEl = document.getElementById('ft-empty');
  const catTabsEl = document.getElementById('ft-cat-tabs');
  const visibleCountEl = document.getElementById('ft-visible-count');
  const filterHintEl = document.getElementById('ft-active-filter-hint');
  const previewInput = document.getElementById('ft-preview-input');
  const searchInput = document.getElementById('ft-search-input');
  const sizeRange = document.getElementById('ft-size-range');
  const sizeVal = document.getElementById('ft-size-val');
  const trackRange = document.getElementById('ft-track-range');
  const trackVal = document.getElementById('ft-track-val');
  const weightSelect = document.getElementById('ft-weight-select');
  const useSelect = document.getElementById('ft-use-select');
  const p3dSelect = document.getElementById('ft-3d-select');
  const licSelect = document.getElementById('ft-lic-select');
  const sortSelect = document.getElementById('ft-sort-select');
  const capsBtn = document.getElementById('ft-caps-btn');
  const italicBtn = document.getElementById('ft-italic-btn');
  const umlautBtn = document.getElementById('ft-umlaut-btn');
  const onlyFavsBtn = document.getElementById('ft-only-favs-btn');
  const onlyFavsN = document.getElementById('ft-only-favs-n');
  const filterBrandBtn = document.getElementById('ft-filter-brand-btn');
  const favCountBadge = document.getElementById('ft-fav-count');
  const filamentBar = document.getElementById('ft-filament-bar');
  const filamentNameEl = document.getElementById('ft-filament-name');

  // =========================================================================
  // Stats & Category Tabs
  // =========================================================================
  function renderStats() {
    const licOfl = FONTS.filter((f) => f.lic === 'SIL OFL 1.1').length;
    const licApache = FONTS.filter((f) => f.lic === 'Apache 2.0').length;
    const licUbu = FONTS.filter((f) => f.lic === 'Ubuntu 1.0').length;
    const top3d = FONTS.filter((f) => f.print3d === 'top').length;
    const statTotal = document.getElementById('ft-stat-total');
    const statLic = document.getElementById('ft-stat-lic');
    const stat3d = document.getElementById('ft-stat-3d');
    if (statTotal) statTotal.textContent = String(FONTS.length);
    if (statLic) statLic.textContent = `${licOfl} · ${licApache} · ${licUbu}`;
    if (stat3d) stat3d.textContent = String(top3d);
  }

  function renderCategoryTabs() {
    const counts = { all: FONTS.length };
    FONTS.forEach((f) => {
      counts[f.cat] = (counts[f.cat] || 0) + 1;
    });
    catTabsEl.innerHTML = CATEGORIES.map((c) => {
      const active = state.cat === c.id;
      return `<button type="button" class="ft-tab${active ? ' is-active' : ''}" role="tab" aria-selected="${active}" data-cat="${esc(c.id)}">
        <span>${esc(c.label)}</span>
        <span class="ft-tab__count">${counts[c.id] || 0}</span>
      </button>`;
    }).join('');
  }

  // =========================================================================
  // Create All 150 Cards Once (Fast Filter/Sort & 120fps CSS Variable Tuning)
  // =========================================================================
  function buildCards() {
    const frag = document.createDocumentFragment();
    FONTS.forEach((font) => {
      const p3 = PRINT3D_META[font.print3d] || PRINT3D_META.good;
      const numStr = `#${String(font.id).padStart(3, '0')}`;
      const isFav = state.favs.includes(font.family);
      const shortLic = font.lic === 'SIL OFL 1.1' ? 'OFL 1.1' : font.lic;
      const metaBits = [
        `${font.weights.length} ${font.weights.length === 1 ? 'Schnitt' : 'Schnitte'}`,
        font.italics.length ? 'Kursiv' : null,
        font.variable ? 'Variable' : null,
        font.connected ? 'Verbunden' : null,
        font.allCaps ? 'Versalien' : null,
        `ab ${font.minMm} mm`,
      ].filter(Boolean);

      const card = document.createElement('article');
      card.className = `ft-card${isFav ? ' is-fav' : ''}${font.activeIn ? ' is-active-brand' : ''}`;
      card.dataset.family = font.family;
      card.dataset.loaded = 'false';

      card.innerHTML = `
        <div class="ft-card__top">
          <div class="ft-card__title-group">
            <div class="ft-card__num-row">
              <span class="ft-card__num">${numStr}</span>
              <span class="ft-tag ft-tag--lic" title="Geprüfte Open-Source-Lizenz: ${esc(font.lic)}">${esc(shortLic)}</span>
              <span class="ft-tag ${p3.cls}" title="${esc(p3.title)}">${esc(p3.badge)}</span>
              ${font.activeIn ? `<span class="ft-tag ft-tag--brand" title="Bereits im Projekt eingesetzt">${esc(font.activeIn)}</span>` : ''}
            </div>
            <h3 class="ft-card__name">
              <button type="button" class="ft-card__name-btn" data-open-detail="${esc(font.family)}">${esc(font.family)}</button>
            </h3>
            <div class="ft-card__designer" title="Designer / Foundry: ${esc(font.designer)}">${esc(font.designer)}</div>
          </div>
          <div class="ft-card__top-right">
            <button type="button" class="ft-fav-btn${isFav ? ' is-fav' : ''}" data-fav="${esc(font.family)}" aria-pressed="${isFav}" aria-label="${esc(font.family)} ${isFav ? 'aus Merkliste entfernen' : 'merken'}" title="In Merkliste speichern">♥</button>
          </div>
        </div>

        <div class="ft-card__stage">
          <span class="ft-card__loading-hint">lädt…</span>
          <div
            class="ft-card__specimen"
            contenteditable="true"
            spellcheck="false"
            aria-label="Live-Vorschau für ${esc(font.family)}"
          ></div>
          <div class="ft-card__umlauts">ÄÖÜ äöü ß · 14,90 € · 0,08 mm · 0123456789</div>
        </div>

        <p class="ft-card__note">${esc(font.note)}</p>

        <div class="ft-card__foot">
          <div class="ft-card__meta">${esc(metaBits.join(' · '))}</div>
          <div class="ft-card__actions">
            <button type="button" class="ft-act" data-assign-role="head" data-fam="${esc(font.family)}" title="Als Website-Headline ins Live-Pairing setzen">H1</button>
            <button type="button" class="ft-act" data-assign-role="body" data-fam="${esc(font.family)}" title="Als Fließtext ins Live-Pairing setzen">Aa</button>
            <button type="button" class="ft-act" data-assign-role="print" data-fam="${esc(font.family)}" title="Als 3D-Gravur / Anhänger-Schrift testen">3D</button>
            <button type="button" class="ft-act ft-act--detail" data-open-detail="${esc(font.family)}">Details</button>
          </div>
        </div>
      `;

      const specimen = card.querySelector('.ft-card__specimen');
      const umlauts = card.querySelector('.ft-card__umlauts');
      const stack = fontStack(font);
      specimen.style.fontFamily = stack;
      specimen.style.fontWeight = String(nearestWeight(font.weights, state.weight));
      specimen.textContent = state.text;
      umlauts.style.fontFamily = stack;
      umlauts.style.fontWeight = String(nearestWeight(font.weights, 400));

      cardRefs.set(font.family, {
        el: card,
        specimen,
        umlauts,
        favBtn: card.querySelector('.ft-fav-btn'),
        btnH: card.querySelector('[data-assign-role="head"]'),
        btnB: card.querySelector('[data-assign-role="body"]'),
        btnP: card.querySelector('[data-assign-role="print"]'),
      });

      frag.appendChild(card);
    });

    gridEl.appendChild(frag);
    FONTS.forEach((f, idx) => {
      if (idx < 18) {
        enqueueFont(f.family, true);
      } else if (observer) {
        observer.observe(cardRefs.get(f.family).el);
      }
    });
  }

  // =========================================================================
  // Filter, Sort & Update Grid
  // =========================================================================
  function applyFilters() {
    const q = state.search.trim().toLowerCase();
    const list = FONTS.filter((f) => {
      if (state.cat !== 'all' && f.cat !== state.cat) return false;
      if (state.use !== 'all' && !f.uses.includes(state.use)) return false;
      if (state.lic !== 'all' && f.lic !== state.lic) return false;
      if (state.onlyFavs && !state.favs.includes(f.family)) return false;
      if (state.onlyBrand && !f.activeIn) return false;
      if (state.print3d === 'connected' && !f.connected) return false;
      if (['top', 'good', 'relief'].includes(state.print3d) && f.print3d !== state.print3d) return false;
      if (q) {
        const hay = `${f.family} ${f.designer} ${f.note} ${f.lic} ${f.activeIn} ${f.cat} ${f.uses.map((u) => USE_LABELS[u] || u).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Sort
    list.sort((a, b) => {
      switch (state.sort) {
        case 'az':
          return a.family.localeCompare(b.family, 'de');
        case 'za':
          return b.family.localeCompare(a.family, 'de');
        case 'weights':
          return b.allWeightCount - a.allWeightCount || a.id - b.id;
        case 'print3d': {
          const ra = PRINT3D_META[a.print3d].rank;
          const rb = PRINT3D_META[b.print3d].rank;
          return ra - rb || a.minMm - b.minMm || a.id - b.id;
        }
        case 'popular':
          return a.pop - b.pop;
        case 'curated':
        default:
          return a.id - b.id;
      }
    });

    const visibleSet = new Set(list.map((f) => f.family));
    state.filteredFamilies = list.map((f) => f.family);

    // Toggle hidden without destroying nodes, and apply CSS order for fast re-sort
    FONTS.forEach((f) => {
      const ref = cardRefs.get(f.family);
      if (!visibleSet.has(f.family)) {
        ref.el.hidden = true;
      } else {
        ref.el.hidden = false;
      }
    });

    list.forEach((f, idx) => {
      const ref = cardRefs.get(f.family);
      ref.el.style.order = String(idx);
      // Immediately enqueue first 12 visible after filter change so user sees live fonts right away
      if (idx < 12) enqueueFont(f.family, true);
    });

    visibleCountEl.textContent = String(list.length);
    emptyEl.hidden = list.length > 0;

    // Active filter hint text
    const hints = [];
    if (state.cat !== 'all') {
      const catObj = CATEGORIES.find((c) => c.id === state.cat);
      if (catObj) hints.push(catObj.short);
    }
    if (state.use !== 'all') hints.push(USE_LABELS[state.use] || state.use);
    if (state.print3d !== 'all') hints.push(state.print3d === 'connected' ? 'Verbunden' : PRINT3D_META[state.print3d]?.badge || state.print3d);
    if (state.lic !== 'all') hints.push(state.lic);
    if (state.onlyFavs) hints.push('Nur Favoriten');
    if (state.onlyBrand) hints.push('Aktive Projekt-Fonts');
    if (q) hints.push(`„${state.search.trim()}“`);
    filterHintEl.textContent = hints.length ? ` · Filter: ${hints.join(' · ')}` : '';
    updateSelectAllBtn();
  }

  function updateSelectAllBtn() {
    const btn = document.getElementById('ft-select-all-btn');
    if (!btn) return;
    const pool = state.filteredFamilies;
    if (!pool.length) {
      btn.hidden = true;
      return;
    }
    btn.hidden = false;
    const favSet = new Set(state.favs);
    const allSel = pool.every((fam) => favSet.has(fam));
    btn.classList.toggle('ft-btn--accent', allSel);
    btn.textContent = allSel
      ? `✓ Alle ${pool.length} ausgewählt`
      : `Alle ${pool.length} ♥ auswählen`;
  }

  function syncGlobalPreviewText(newText) {
    state.text = newText;
    const display = newText.trim() ? newText : DEFAULT_TEXT;
    cardRefs.forEach((ref) => {
      ref.specimen.textContent = display;
    });
  }

  function syncWeights() {
    FONTS.forEach((f) => {
      const ref = cardRefs.get(f.family);
      ref.specimen.style.fontWeight = String(nearestWeight(f.weights, state.weight));
    });
  }

  function syncViewMode() {
    gridEl.dataset.view = state.view;
    gridEl.dataset.filament = state.filament;
    filamentBar.hidden = state.view !== 'relief';

    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === state.view);
    });

    cardRefs.forEach((ref) => {
      if (state.view === 'relief') {
        ref.specimen.classList.add('ft-extrude');
        ref.specimen.dataset.filament = state.filament;
      } else {
        ref.specimen.classList.remove('ft-extrude');
        delete ref.specimen.dataset.filament;
      }
    });

    const fMeta = FILAMENT_META[state.filament];
    if (filamentNameEl && fMeta) {
      filamentNameEl.textContent = `${fMeta.name} · ${fMeta.desc}`;
    }
  }

  function syncFilamentSwatches() {
    document.querySelectorAll('.ft-swatch[data-fil]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fil === state.filament);
    });
    const fMeta = FILAMENT_META[state.filament];
    const kc = document.getElementById('ft-keychain');
    const kcText = document.getElementById('ft-keychain-text');
    if (kc && fMeta) kc.dataset.base = fMeta.base;
    if (kcText) kcText.dataset.filament = state.filament;
    syncViewMode();
  }

  // =========================================================================
  // Live Font-Pairing Stage
  // =========================================================================
  function renderPairingPresets() {
    const wrap = document.getElementById('ft-pairing-presets');
    if (!wrap) return;
    const label = '<span class="ft-pairing__presets-label">Kuratierte Combos:</span>';
    wrap.innerHTML =
      label +
      PAIRINGS.map(
        (p) =>
          `<button type="button" class="ft-chip" data-combo="${esc(p.id)}" title="${esc(p.desc)}">${esc(p.label)}</button>`
      ).join('');
  }

  function syncPairingUI() {
    const hFont = byFamily.get(state.pairing.head) || FONTS[0];
    const bFont = byFamily.get(state.pairing.body) || FONTS[1];
    const pFont = byFamily.get(state.pairing.print) || FONTS[0];

    enqueueFont(hFont.family, true);
    enqueueFont(bFont.family, true);
    enqueueFont(pFont.family, true);

    document.getElementById('ft-slot-head').textContent = hFont.family;
    document.getElementById('ft-slot-body').textContent = bFont.family;
    document.getElementById('ft-slot-print').textContent = pFont.family;

    const mockBrand = document.getElementById('ft-mock-brand');
    const mockNav = document.getElementById('ft-mock-nav');
    const mockH = document.getElementById('ft-mock-h');
    const mockP = document.getElementById('ft-mock-p');
    const mockPrice = document.getElementById('ft-mock-price');
    const mockCta = document.getElementById('ft-mock-cta');
    const kcText = document.getElementById('ft-keychain-text');

    if (mockBrand) mockBrand.style.fontFamily = fontStack(hFont);
    if (mockH) {
      mockH.style.fontFamily = fontStack(hFont);
      mockH.style.fontWeight = String(nearestWeight(hFont.weights, 600));
    }
    if (mockNav) mockNav.style.fontFamily = fontStack(bFont);
    if (mockP) {
      mockP.style.fontFamily = fontStack(bFont);
      mockP.style.fontWeight = String(nearestWeight(bFont.weights, 400));
    }
    if (mockPrice) {
      mockPrice.style.fontFamily = fontStack(hFont);
      mockPrice.style.fontWeight = String(nearestWeight(hFont.weights, 700));
    }
    if (mockCta) mockCta.style.fontFamily = fontStack(bFont);
    if (kcText) {
      kcText.style.fontFamily = fontStack(pFont);
      kcText.style.fontWeight = String(nearestWeight(pFont.weights, 700));
    }

    const specH = document.getElementById('ft-mock-spec-h');
    const specB = document.getElementById('ft-mock-spec-b');
    const dFont = document.getElementById('ft-mock-3d-font');
    const dBadge = document.getElementById('ft-mock-3d-badge');
    if (specH) specH.textContent = `${hFont.family} (${hFont.lic})`;
    if (specB) specB.textContent = `${bFont.family} (${bFont.lic})`;
    if (dFont) dFont.textContent = `${pFont.family} · ${pFont.lic}`;
    if (dBadge) {
      const p3 = PRINT3D_META[pFont.print3d];
      dBadge.textContent = `${p3.badge.replace('3D: ', '')} · ab ${pFont.minMm} mm`;
    }

    // Highlight active preset chip if exact match
    document.querySelectorAll('[data-combo]').forEach((btn) => {
      const c = PAIRINGS.find((x) => x.id === btn.dataset.combo);
      const match = c && c.head === hFont.family && c.body === bFont.family && c.print === pFont.family;
      btn.classList.toggle('is-active', Boolean(match));
    });

    // Update H1/Aa/3D assignment highlights on cards
    cardRefs.forEach((ref, fam) => {
      ref.btnH.classList.toggle('is-assigned', fam === hFont.family);
      ref.btnB.classList.toggle('is-assigned', fam === bFont.family);
      ref.btnP.classList.toggle('is-assigned', fam === pFont.family);
    });
  }

  function setPairingOpen(open) {
    state.pairingOpen = open;
    const sec = document.getElementById('ft-pairing');
    const panel = document.getElementById('ft-pairing-panel');
    const toggle = document.getElementById('ft-pairing-toggle');
    sec.classList.toggle('is-open', open);
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Vorschau ausblenden ▲' : 'Live-Vorschau öffnen ▼';
  }

  // =========================================================================
  // Favorites / Merkliste Drawer & Exports
  // =========================================================================
  function syncFavCounters() {
    const n = state.favs.length;
    favCountBadge.textContent = String(n);
    onlyFavsN.textContent = String(n);
    onlyFavsBtn.classList.toggle('ft-btn--accent', state.onlyFavs);
    onlyFavsBtn.setAttribute('aria-pressed', String(state.onlyFavs));
    const sub = document.getElementById('ft-drawer-sub');
    if (sub) sub.textContent = `${n} ${n === 1 ? 'Schrift' : 'Schriften'} gespeichert (lokal im Browser)`;
    updateSelectAllBtn();
  }

  function toggleFav(family, forceAdd = false) {
    const idx = state.favs.indexOf(family);
    let added = false;
    if (idx === -1) {
      state.favs.push(family);
      added = true;
    } else if (!forceAdd) {
      state.favs.splice(idx, 1);
      added = false;
    } else {
      added = true;
    }
    const ref = cardRefs.get(family);
    if (ref) {
      ref.el.classList.toggle('is-fav', added);
      ref.favBtn.classList.toggle('is-fav', added);
      ref.favBtn.setAttribute('aria-pressed', String(added));
      ref.favBtn.setAttribute('aria-label', `${family} ${added ? 'aus Merkliste entfernen' : 'merken'}`);
    }
    if (state.modalFamily === family) {
      updateModalFavBtn(family);
    }
    saveState();
    syncFavCounters();
    if (state.onlyFavs) applyFilters();
    if (!document.getElementById('ft-drawer').hidden) renderFavDrawer();
    return added;
  }

  function renderFavDrawer() {
    const body = document.getElementById('ft-drawer-body');
    syncFavCounters();
    if (!state.favs.length) {
      body.innerHTML = `
        <div style="text-align:center;padding:2.5rem 1rem;color:var(--text-muted);font-size:0.86rem;">
          <p style="font-size:1.5rem;margin:0 0 0.4rem;">♡</p>
          <strong style="color:var(--text-main);display:block;margin-bottom:0.35rem;">Deine Merkliste ist noch leer</strong>
          Klicke bei deinen Lieblings-Schriften auf <strong>♥</strong>, um sie hier direkt untereinander zu vergleichen und als Lizenz-CSV, JSON, CSS oder Chat-Wunschliste zu exportieren.
        </div>`;
      return;
    }
    const sample = state.text.trim() || DEFAULT_TEXT;
    body.innerHTML = state.favs
      .map((fam) => {
        const f = byFamily.get(fam);
        if (!f) return '';
        enqueueFont(f.family, true);
        const p3 = PRINT3D_META[f.print3d];
        return `
          <div class="ft-fav-item">
            <div class="ft-fav-item__top">
              <div>
                <strong style="font-size:0.88rem;">${esc(f.family)}</strong>
                <span class="ft-tag ft-tag--lic" style="margin-left:0.3rem;">${esc(f.lic)}</span>
                <span class="ft-tag ${p3.cls}" style="margin-left:0.2rem;">${esc(p3.badge)}</span>
              </div>
              <div style="display:flex;gap:0.25rem;">
                <button type="button" class="ft-act" data-open-detail="${esc(f.family)}">Details</button>
                <button type="button" class="ft-act" data-fav-remove="${esc(f.family)}" title="Entfernen" aria-label="${esc(f.family)} entfernen">✕</button>
              </div>
            </div>
            <div class="ft-fav-item__sample" style="font-family:${esc(fontStack(f))};font-weight:${nearestWeight(f.weights, state.weight)};">${esc(sample)}</div>
            <div class="ft-mono" style="font-size:0.65rem;color:var(--text-subtle);margin-top:0.35rem;">
              ${esc(f.designer)} · ab ${f.minMm} mm ·
              <a href="${esc(gwfhUrl(f))}" target="_blank" rel="noopener" style="color:var(--text-gold);">.woff2 laden ↗</a>
            </div>
          </div>`;
      })
      .join('');
  }

  function openDrawer() {
    renderFavDrawer();
    document.getElementById('ft-drawer-bg').hidden = false;
    document.getElementById('ft-drawer').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    document.getElementById('ft-drawer-bg').hidden = true;
    document.getElementById('ft-drawer').hidden = true;
    if (document.getElementById('ft-modal-bg').hidden) {
      document.body.style.overflow = '';
    }
  }

  function getExportFonts() {
    if (state.favs.length) {
      return state.favs.map((fam) => byFamily.get(fam)).filter(Boolean);
    }
    return [state.pairing.head, state.pairing.body, state.pairing.print]
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .map((fam) => byFamily.get(fam))
      .filter(Boolean);
  }

  function exportPromptText() {
    const list = getExportFonts();
    const srcLabel = state.favs.length ? `meine ${list.length} gemerkten Favoriten` : 'mein aktuelles Live-Pairing-Trio';
    const lines = [
      `Bitte integriere ${srcLabel} DSGVO-konform lokal (.woff2 für Website / .ttf für J3D Studio PRO) in unsere Plattform (Jenny’s 3D Druckparadies):`,
      '',
      `Aktives Pairing: Headline = "${state.pairing.head}" | Fließtext = "${state.pairing.body}" | 3D-Gravur = "${state.pairing.print}"`,
      '',
      ...list.map(
        (f, i) =>
          `${i + 1}. ${f.family} (${f.lic}, ${PRINT3D_META[f.print3d].badge}, ab ${f.minMm} mm) — ${googleFontsSpecimenUrl(f.family)}`
      ),
    ];
    copyText(lines.join('\n'), `Wunschliste (${list.length} Fonts) in die Zwischenablage kopiert!`);
  }

  function exportShareLink() {
    const params = new URLSearchParams();
    if (state.favs.length) params.set('fav', state.favs.join(','));
    params.set('h', state.pairing.head);
    params.set('b', state.pairing.body);
    params.set('p', state.pairing.print);
    const url = `${window.location.origin}${window.location.pathname}#${params.toString()}`;
    window.history.replaceState(null, '', `#${params.toString()}`);
    copyText(url, 'Auswahl-Link kopiert — einfach weiterschicken!');
  }

  function exportCsv() {
    const list = state.favs.length ? getExportFonts() : FONTS;
    const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const header = ['Nr', 'Schriftart', 'Kategorie', 'Lizenz', 'Designer', 'Schnitte', 'Variable', '3D-Eignung', 'Mindesthoehe_mm', 'Umlaute_Euro', 'Google_Fonts_URL', 'WOFF2_SelfHost_URL', 'GitHub_Lizenz_URL'];
    const rows = list.map((f) => [
      f.id,
      f.family,
      f.cat,
      f.lic,
      f.designer,
      f.weights.join('/'),
      f.variable ? 'Ja' : 'Nein',
      PRINT3D_META[f.print3d].badge,
      f.minMm,
      'ÄÖÜäöüß€ geprüft',
      googleFontsSpecimenUrl(f.family),
      gwfhUrl(f),
      githubLicenseUrl(f),
    ]);
    // UTF-8 BOM for clean umlauts in Microsoft Excel
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n');
    const fname = state.favs.length ? `jennys-3d-fonts-favoriten-${list.length}.csv` : 'jennys-3d-150-kleingewerbe-fonts-lizenzen.csv';
    downloadFile(fname, csv, 'text/csv;charset=utf-8');
    showToast(`CSV heruntergeladen (${list.length} Fonts inkl. Lizenz-Links)`);
  }

  function exportJson() {
    const list = getExportFonts();
    const payload = {
      platform: "Jenny's 3D Druckparadies",
      exportedAt: new Date().toISOString(),
      pairing: state.pairing,
      note: 'Open-Source-Schriften für kommerzielle Kleingewerbe-Nutzung. Für Live-Websites DSGVO-konform lokal als .woff2 hosten.',
      fonts: list.map((f) => ({
        family: f.family,
        category: f.cat,
        license: f.lic,
        designer: f.designer,
        weights: f.weights,
        italics: f.italics,
        variable: f.variable,
        print3d: f.print3d,
        minHeightMm: f.minMm,
        googleFontsUrl: googleFontsSpecimenUrl(f.family),
        selfHostWoff2Url: gwfhUrl(f),
        licenseRepoUrl: githubLicenseUrl(f),
      })),
    };
    downloadFile(`jennys-3d-font-auswahl-${list.length}.json`, JSON.stringify(payload, null, 2), 'application/json');
    showToast(`JSON exportiert (${list.length} Fonts)`);
  }

  function buildFontFaceSnippet(font) {
    const slug = font.gwfh;
    const w = nearestWeight(font.weights, 400);
    return `@font-face {\n  font-family: '${font.family}';\n  font-style: normal;\n  font-weight: ${w};\n  font-display: swap;\n  src: url('../assets/branding/typography/fonts/${slug}-v1-latin-${w}.woff2') format('woff2');\n}`;
  }

  function exportCss() {
    const list = getExportFonts();
    const h = byFamily.get(state.pairing.head);
    const b = byFamily.get(state.pairing.body);
    const p = byFamily.get(state.pairing.print);
    const css = [
      "/* Jenny's 3D Druckparadies — DSGVO-konforme Self-Hosting @font-face Vorlage */",
      '/* .woff2-Dateien via google-webfonts-helper laden & unter assets/branding/typography/fonts/ ablegen */',
      '',
      ...list.map((f) => `/* ${f.family} — Lizenz: ${f.lic} (${githubLicenseUrl(f)}) */\n${buildFontFaceSnippet(f)}\n`),
      ':root {',
      `  --font-display: '${h.family}', ${h.fallback};`,
      `  --font-body: '${b.family}', ${b.fallback};`,
      `  --font-print-3d: '${p.family}', ${p.fallback};`,
      '}',
      '',
    ].join('\n');
    downloadFile('jennys-3d-fonts-selfhost.css', css, 'text/css;charset=utf-8');
    showToast(`CSS @font-face Vorlage heruntergeladen (${list.length} Fonts)`);
  }

  // =========================================================================
  // Detail Inspector Modal
  // =========================================================================
  function updateModalFavBtn(family) {
    const btn = document.getElementById('ft-modal-fav');
    if (!btn) return;
    const isFav = state.favs.includes(family);
    btn.classList.toggle('ft-btn--accent', isFav);
    btn.textContent = isFav ? '♥ Gemerkt' : '♡ Merken';
  }

  function openDetailModal(family) {
    const font = byFamily.get(family);
    if (!font) return;
    state.modalFamily = family;
    enqueueFont(family, true);

    const p3 = PRINT3D_META[font.print3d];
    const catObj = CATEGORIES.find((c) => c.id === font.cat);
    const stack = fontStack(font);
    const sample = state.text.trim() || DEFAULT_TEXT;

    document.getElementById('ft-modal-title').textContent = `${font.family} (#${String(font.id).padStart(3, '0')})`;
    document.getElementById('ft-modal-sub').textContent = `${catObj ? catObj.label : font.cat} · Designer: ${font.designer} · Lizenz: ${font.lic}`;
    updateModalFavBtn(family);

    const weightsRows = [
      ...font.weights.map((w) => ({ w, ita: false, label: `${weightName(w)} ${w}` })),
      ...font.italics.map((w) => ({ w, ita: true, label: `${weightName(w)} ${w} Kursiv` })),
    ];

    const sizeRamp = [12, 14, 16, 20, 28, 40, 54];
    const fMeta = FILAMENT_META[state.filament];
    const printTip =
      font.print3d === 'top'
        ? `Mit Standard-<strong>0,4&nbsp;mm Düse</strong> sehr sauber druckbar ab ca. <strong>${font.minMm}&nbsp;mm</strong> Versalhöhe (Schlüsselanhänger, Namensschilder, Stempel).`
        : font.print3d === 'good'
        ? `Empfohlen ab <strong>${font.minMm}&nbsp;mm</strong> Versalhöhe (0,4&nbsp;mm Düse) oder für feinere Details den stärksten Schnitt + Arachne-Wandgenerator im Slicer aktivieren.`
        : `Feine Haarlinien — ideal für <strong>Website, Shop, Zertifikate &amp; große 3D-Reliefs ab ${font.minMm}&nbsp;mm</strong>. Für kleine Gravuren empfiehlt sich eine <strong>0,2&nbsp;mm Düse</strong>.`;

    const extraTip = font.connected
      ? '<li><strong>Cake-Topper-Vorteil:</strong> Verbundene Buchstaben — im CAD ggf. leichte Überlappung &amp; 2–3&nbsp;mm Tiefe geben (Stäbe/Stege ansetzen).</li>'
      : font.family.includes('Stencil') || font.family === 'Black Ops One'
      ? '<li><strong>Schablonen-Vorteil:</strong> Integrierte Stege — beim Ausschneiden fallen keine Innenflächen (O, A, B, D, P, R) heraus!</li>'
      : '<li><strong>Slicer-Tipp (Bambu Studio):</strong> Wandgenerator auf <em>Arachne</em> stellen für saubere Spitzen und Rundungen.</li>';

    const snippet = `${buildFontFaceSnippet(font)}\n\n/* Verwendung im CSS */\nfont-family: '${font.family}', ${font.fallback};`;

    const body = document.getElementById('ft-modal-body');
    body.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;justify-content:space-between;">
        <div style="display:flex;flex-wrap:wrap;gap:0.35rem;align-items:center;">
          <span class="ft-tag ft-tag--lic">${esc(font.lic)}</span>
          <span class="ft-tag ${p3.cls}">${esc(p3.badge)} · ab ${font.minMm} mm</span>
          ${font.variable ? '<span class="ft-tag ft-tag--lic">Variable Font</span>' : ''}
          ${font.connected ? '<span class="ft-tag ft-tag--top">Verbunden (Topper)</span>' : ''}
          ${font.allCaps ? '<span class="ft-tag ft-tag--lic">Nur Versalien</span>' : ''}
          ${font.activeIn ? `<span class="ft-tag ft-tag--brand">${esc(font.activeIn)}</span>` : ''}
          <span class="ft-tag ft-tag--lic">✓ ÄÖÜäöüß€ geprüft</span>
        </div>
        <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
          <button type="button" class="ft-btn ft-btn--sm" data-modal-assign="head">Als H1 setzen</button>
          <button type="button" class="ft-btn ft-btn--sm" data-modal-assign="body">Als Fließtext</button>
          <button type="button" class="ft-btn ft-btn--sm" data-modal-assign="print">Als 3D-Gravur</button>
        </div>
      </div>

      <div>
        <h3 class="ft-modal__sec-title">Live-Testfeld (anklicken &amp; direkt editieren)</h3>
        <div class="ft-modal__hero-spec" contenteditable="true" spellcheck="false" style="font-family:${esc(stack)};font-weight:${nearestWeight(font.weights, state.weight)};">${esc(sample)}</div>
        <p style="margin:0.55rem 0 0;font-size:0.86rem;color:var(--text-muted);">${esc(font.note)}</p>
      </div>

      <div>
        <h3 class="ft-modal__sec-title">3D-Druck Filament-Vorschau</h3>
        <div class="ft-mock-3d" style="padding:1.25rem;">
          <div class="ft-mock-3d__head">
            <span>Erhabene Extrusion (ca. 1,6 mm Relief)</span>
            <div class="ft-swatches" id="ft-modal-swatches">
              ${Object.keys(FILAMENT_META)
                .map(
                  (k) =>
                    `<button type="button" class="ft-swatch ft-swatch--${k}${state.filament === k ? ' is-active' : ''}" data-modal-fil="${k}" title="${esc(FILAMENT_META[k].name)}"></button>`
                )
                .join('')}
            </div>
          </div>
          <div class="ft-mock-3d__stage" style="padding:1.1rem 0.5rem;">
            <div class="ft-keychain" id="ft-modal-kc" data-base="${fMeta.base}">
              <span class="ft-keychain__hole" aria-hidden="true"></span>
              <span class="ft-keychain__text ft-extrude" id="ft-modal-kc-text" data-filament="${state.filament}" contenteditable="true" spellcheck="false" style="font-family:${esc(stack)};font-weight:${nearestWeight(font.weights, 700)};max-width:520px;font-size:clamp(1.6rem,3.6vw,2.6rem);">${esc(sample.slice(0, 26))}</span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 class="ft-modal__sec-title">Vollständiger deutscher Zeichenvorrat (Glyphen-Check)</h3>
        <div class="ft-glyph-box" style="font-family:${esc(stack)};">
          <div>ABCDEFGHIJKLMNOPQRSTUVWXYZ</div>
          <div>abcdefghijklmnopqrstuvwxyz</div>
          <div class="ft-glyph-box__highlight">Ä Ö Ü &nbsp; ä ö ü &nbsp; ß &nbsp; € &nbsp; · &nbsp; 0 1 2 3 4 5 6 7 8 9</div>
          <div style="font-size:0.85em;color:var(--text-muted);">§ % &amp; ! ? @ # + – × ÷ / ( ) [ ] „“ ‚‘ ‚ · : ; , . ♥ ★</div>
        </div>
      </div>

      <div>
        <h3 class="ft-modal__sec-title">Verfügbare geladene Schriftschnitte (${weightsRows.length})</h3>
        <div class="ft-waterfall">
          ${weightsRows
            .map(
              (r) => `
            <div class="ft-wf-row">
              <span class="ft-wf-row__label">${esc(r.label)}</span>
              <span class="ft-wf-row__sample" style="font-family:${esc(stack)};font-weight:${r.w};font-style:${r.ita ? 'italic' : 'normal'};">Jenny formt Zukunft – in 3D. (ÄÖÜ äöü ß · 29,90 €)</span>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div>
        <h3 class="ft-modal__sec-title">Größen-Treppe (Lesbarkeit von 12 px bis 54 px)</h3>
        <div class="ft-waterfall">
          ${sizeRamp
            .map(
              (px) => `
            <div class="ft-wf-row">
              <span class="ft-wf-row__label">${px} px</span>
              <span class="ft-wf-row__sample" style="font-family:${esc(stack)};font-size:${px}px;">Jenny’s 3D Druckparadies · 14,90 €</span>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="ft-modal__cols">
        <div class="ft-info-box">
          <h3 class="ft-modal__sec-title" style="margin-bottom:0.35rem;">Kleingewerbe-Lizenz: ${esc(font.lic)}</h3>
          <ul>
            <li><strong>✓ Kommerzielle Website &amp; Online-Shop</strong> (kostenlos, unbegrenzt)</li>
            <li><strong>✓ Logo, Visitenkarte, Rechnung, Verpackung &amp; Canva</strong></li>
            <li><strong>✓ Verkauf physischer 3D-Druck-Produkte</strong> (Anhänger, Schilder, Topper)</li>
            <li><strong>✕ Nicht erlaubt:</strong> Isolierter Weiterverkauf der rohen Schriftdatei</li>
          </ul>
        </div>
        <div class="ft-info-box">
          <h3 class="ft-modal__sec-title" style="margin-bottom:0.35rem;">3D-Druck &amp; Einsatzbereiche</h3>
          <p style="margin:0;">${printTip}</p>
          <ul>
            ${extraTip}
            <li><strong>Einsatz:</strong> ${esc(font.uses.map((u) => USE_LABELS[u] || u).join(' · '))}</li>
          </ul>
        </div>
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.45rem;">
          <h3 class="ft-modal__sec-title" style="margin:0;">DSGVO Self-Hosting (@font-face) &amp; Downloads</h3>
          <button type="button" class="ft-btn ft-btn--sm" id="ft-modal-copy-css">CSS kopieren</button>
        </div>
        <pre class="ft-code">${esc(snippet)}</pre>
        <div class="ft-links-row">
          <a class="ft-btn ft-btn--primary ft-btn--sm" href="${esc(googleFontsSpecimenUrl(font.family))}" target="_blank" rel="noopener">Google Fonts (.TTF für 3D-Studio) ↗</a>
          <a class="ft-btn ft-btn--sm" href="${esc(gwfhUrl(font))}" target="_blank" rel="noopener">.WOFF2 Self-Host Paket laden ↗</a>
          <a class="ft-btn ft-btn--ghost ft-btn--sm" href="${esc(githubLicenseUrl(font))}" target="_blank" rel="noopener">Original-Lizenzdatei (GitHub) ↗</a>
        </div>
      </div>
    `;

    // Wire modal-internal actions
    body.querySelectorAll('[data-modal-assign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.dataset.modalAssign;
        state.pairing[role] = font.family;
        saveState();
        syncPairingUI();
        setPairingOpen(true);
        const roleTxt = role === 'head' ? 'Headline (H1)' : role === 'body' ? 'Fließtext (Aa)' : '3D-Gravur';
        showToast(`${font.family} als ${roleTxt} gesetzt`);
      });
    });

    body.querySelectorAll('[data-modal-fil]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fil = btn.dataset.modalFil;
        const m = FILAMENT_META[fil];
        if (!m) return;
        body.querySelectorAll('[data-modal-fil]').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('ft-modal-kc').dataset.base = m.base;
        document.getElementById('ft-modal-kc-text').dataset.filament = fil;
      });
    });

    const copyBtn = document.getElementById('ft-modal-copy-css');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => copyText(snippet, `CSS-Snippet für ${font.family} kopiert`));
    }

    document.getElementById('ft-modal-bg').hidden = false;
    document.getElementById('ft-modal').scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  function closeDetailModal() {
    state.modalFamily = null;
    document.getElementById('ft-modal-bg').hidden = true;
    if (document.getElementById('ft-drawer').hidden) {
      document.body.style.overflow = '';
    }
  }

  function stepModal(delta) {
    if (!state.modalFamily) return;
    const pool = state.filteredFamilies.length ? state.filteredFamilies : FONTS.map((f) => f.family);
    const idx = pool.indexOf(state.modalFamily);
    const nextIdx = (idx + delta + pool.length) % pool.length;
    openDetailModal(pool[nextIdx]);
  }

  // =========================================================================
  // Theme (Light / Dark)
  // =========================================================================
  function syncMode() {
    document.documentElement.setAttribute('data-mode', state.mode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', state.mode === 'dark' ? '#111215' : '#f6f4ef');
    const txt = document.getElementById('ft-mode-text');
    const icon = document.getElementById('ft-mode-icon');
    if (txt) txt.textContent = state.mode === 'dark' ? 'Hell' : 'Dunkel';
    if (icon) icon.textContent = state.mode === 'dark' ? '☀' : '◐';
  }

  // =========================================================================
  // Reset Filters
  // =========================================================================
  function resetAllFilters() {
    state.search = '';
    state.cat = 'all';
    state.use = 'all';
    state.print3d = 'all';
    state.lic = 'all';
    state.sort = 'curated';
    state.onlyFavs = false;
    state.onlyBrand = false;
    state.weight = 'auto';
    state.caps = false;
    state.italic = false;
    state.size = 32;
    state.track = 0;

    searchInput.value = '';
    useSelect.value = 'all';
    p3dSelect.value = 'all';
    licSelect.value = 'all';
    sortSelect.value = 'curated';
    weightSelect.value = 'auto';
    sizeRange.value = '32';
    sizeVal.textContent = '32 px';
    trackRange.value = '0';
    trackVal.textContent = '0.00';
    capsBtn.classList.remove('is-active');
    italicBtn.classList.remove('is-active');
    filterBrandBtn.classList.remove('ft-btn--accent');

    document.documentElement.style.setProperty('--ft-size', '32px');
    document.documentElement.style.setProperty('--ft-track', '0em');
    document.documentElement.style.setProperty('--ft-transform', 'none');
    document.documentElement.style.setProperty('--ft-style', 'normal');

    renderCategoryTabs();
    syncWeights();
    syncFavCounters();
    applyFilters();
    showToast('Alle Filter zurückgesetzt — 150 Fonts sichtbar');
  }

  // =========================================================================
  // Event Binding
  // =========================================================================
  function bindEvents() {
    // Load all 150
    loadAllBtn.addEventListener('click', preloadAllFonts);

    // Light/Dark toggle
    document.getElementById('ft-mode-btn').addEventListener('click', () => {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
      syncMode();
      saveState();
    });

    // Hero shortcuts
    document.getElementById('ft-hero-pairing-btn').addEventListener('click', () => {
      setPairingOpen(true);
      document.getElementById('ft-pairing').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.getElementById('ft-hero-relief-btn').addEventListener('click', () => {
      state.view = state.view === 'relief' ? 'grid' : 'relief';
      syncViewMode();
      document.getElementById('font-galerie').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Pairing panel
    document.getElementById('ft-pairing-toggle').addEventListener('click', () => {
      setPairingOpen(!state.pairingOpen);
    });

    document.getElementById('ft-pairing-save-favs').addEventListener('click', () => {
      [state.pairing.head, state.pairing.body, state.pairing.print].forEach((fam) => toggleFav(fam, true));
      showToast('Aktives Pairing-Trio in Merkliste gespeichert ♥');
    });

    document.getElementById('ft-pairing-apply-site')?.addEventListener('click', () => {
      try {
        localStorage.setItem(
          'j3d_site_fonts_v1',
          JSON.stringify({
            head: state.pairing.head,
            body: state.pairing.body,
            engrave: state.pairing.print,
          })
        );
        localStorage.setItem('j3d_selected_engrave_font_v1', state.pairing.print);
      } catch (_) {}
      showToast(`Aktiviert für Plattform: H1 ${state.pairing.head} · Text ${state.pairing.body} · Gravur ${state.pairing.print}`);
    });

    document.getElementById('ft-pairing-presets').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-combo]');
      if (!btn) return;
      const combo = PAIRINGS.find((p) => p.id === btn.dataset.combo);
      if (!combo) return;
      state.pairing = { head: combo.head, body: combo.body, print: combo.print };
      saveState();
      syncPairingUI();
      showToast(`Combo „${combo.label}“ geladen`);
    });

    // Filament swatches (both pairing + grid bar stay synced)
    const handleSwatch = (e) => {
      const btn = e.target.closest('.ft-swatch[data-fil]');
      if (!btn) return;
      state.filament = btn.dataset.fil;
      saveState();
      syncFilamentSwatches();
    };
    document.getElementById('ft-pairing-swatches').addEventListener('click', handleSwatch);
    document.getElementById('ft-grid-swatches').addEventListener('click', handleSwatch);

    // Live preview text + preset chips
    previewInput.addEventListener('input', () => {
      syncGlobalPreviewText(previewInput.value);
      document.querySelectorAll('#ft-text-presets .ft-chip').forEach((c) => {
        c.classList.toggle('is-active', c.dataset.preset === previewInput.value);
      });
    });

    document.getElementById('ft-preview-clear').addEventListener('click', () => {
      previewInput.value = DEFAULT_TEXT;
      syncGlobalPreviewText(DEFAULT_TEXT);
      document.querySelectorAll('#ft-text-presets .ft-chip').forEach((c) => {
        c.classList.toggle('is-active', c.dataset.preset === DEFAULT_TEXT);
      });
    });

    document.getElementById('ft-text-presets').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-preset]');
      if (!chip) return;
      const txt = chip.dataset.preset;
      previewInput.value = txt;
      syncGlobalPreviewText(txt);
      // Adjust comfortable reading size for long paragraph preset
      if (txt.length > 60 && state.size > 22) {
        state.size = 18;
        sizeRange.value = '18';
        sizeVal.textContent = '18 px';
        document.documentElement.style.setProperty('--ft-size', '18px');
        document.documentElement.style.setProperty('--ft-lead', '1.52');
      } else if (txt.length <= 60 && state.size <= 20) {
        state.size = 32;
        sizeRange.value = '32';
        sizeVal.textContent = '32 px';
        document.documentElement.style.setProperty('--ft-size', '32px');
        document.documentElement.style.setProperty('--ft-lead', '1.24');
      }
      document.querySelectorAll('#ft-text-presets .ft-chip').forEach((c) => c.classList.toggle('is-active', c === chip));
    });

    // Search (debounced lightly)
    let searchTimer = null;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = searchInput.value;
        applyFilters();
      }, 90);
    });

    // Mobile filter collapse toggle
    const mobBtn = document.getElementById('ft-mobile-filter-btn');
    const ctrl = document.getElementById('ft-controls');
    mobBtn.addEventListener('click', () => {
      const open = ctrl.classList.toggle('is-mob-open');
      mobBtn.setAttribute('aria-expanded', String(open));
      mobBtn.textContent = open ? 'Filter ▲' : 'Filter ▾';
    });

    // Category tabs
    catTabsEl.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-cat]');
      if (!tab) return;
      state.cat = tab.dataset.cat;
      renderCategoryTabs();
      applyFilters();
    });

    // Sliders (CSS variables = instant 120fps)
    sizeRange.addEventListener('input', () => {
      state.size = Number(sizeRange.value);
      sizeVal.textContent = `${state.size} px`;
      document.documentElement.style.setProperty('--ft-size', `${state.size}px`);
      document.documentElement.style.setProperty('--ft-lead', state.size <= 20 ? '1.46' : '1.22');
    });

    trackRange.addEventListener('input', () => {
      const em = Number(trackRange.value) / 100;
      state.track = em;
      trackVal.textContent = em.toFixed(2);
      document.documentElement.style.setProperty('--ft-track', `${em}em`);
    });

    // Weight & toggles
    weightSelect.addEventListener('change', () => {
      state.weight = weightSelect.value;
      syncWeights();
    });

    capsBtn.addEventListener('click', () => {
      state.caps = !state.caps;
      capsBtn.classList.toggle('is-active', state.caps);
      document.documentElement.style.setProperty('--ft-transform', state.caps ? 'uppercase' : 'none');
    });

    italicBtn.addEventListener('click', () => {
      state.italic = !state.italic;
      italicBtn.classList.toggle('is-active', state.italic);
      document.documentElement.style.setProperty('--ft-style', state.italic ? 'italic' : 'normal');
    });

    umlautBtn.addEventListener('click', () => {
      state.umlauts = !state.umlauts;
      umlautBtn.classList.toggle('is-active', state.umlauts);
      gridEl.dataset.umlauts = String(state.umlauts);
    });

    // Dropdown filters
    useSelect.addEventListener('change', () => { state.use = useSelect.value; applyFilters(); });
    p3dSelect.addEventListener('change', () => { state.print3d = p3dSelect.value; applyFilters(); });
    licSelect.addEventListener('change', () => { state.lic = licSelect.value; applyFilters(); });
    sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; applyFilters(); });

    // View mode switch
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.view;
        syncViewMode();
      });
    });

    // Only Favorites & Only Active Brand Fonts
    onlyFavsBtn.addEventListener('click', () => {
      state.onlyFavs = !state.onlyFavs;
      syncFavCounters();
      applyFilters();
    });

    filterBrandBtn.addEventListener('click', () => {
      state.onlyBrand = !state.onlyBrand;
      filterBrandBtn.classList.toggle('ft-btn--accent', state.onlyBrand);
      applyFilters();
    });

    document.getElementById('ft-select-all-btn')?.addEventListener('click', () => {
      const pool = state.filteredFamilies.length ? state.filteredFamilies : FONTS.map((f) => f.family);
      const favSet = new Set(state.favs);
      const allAlready = pool.every((fam) => favSet.has(fam));
      if (allAlready) {
        state.favs = state.favs.filter((fam) => !pool.includes(fam));
      } else {
        pool.forEach((fam) => {
          if (!favSet.has(fam)) {
            favSet.add(fam);
            state.favs.push(fam);
          }
        });
      }
      cardRefs.forEach((ref, fam) => {
        const isFav = state.favs.includes(fam);
        ref.el.classList.toggle('is-fav', isFav);
        ref.favBtn.classList.toggle('is-fav', isFav);
        ref.favBtn.setAttribute('aria-pressed', String(isFav));
      });
      saveState();
      syncFavCounters();
      if (state.onlyFavs) applyFilters();
      if (!document.getElementById('ft-drawer').hidden) renderFavDrawer();
      showToast(
        allAlready
          ? `${pool.length} Schriften aus der Auswahl entfernt`
          : `Alle ${pool.length} freien Schriften als Auswahl gemerkt ♥ (${state.favs.length} gesamt)`
      );
    });

    // Reset buttons
    document.getElementById('ft-reset-btn').addEventListener('click', resetAllFilters);
    document.getElementById('ft-empty-reset-btn').addEventListener('click', resetAllFilters);

    // Delegated card actions (single listener for all 150 cards!)
    gridEl.addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        const fam = favBtn.dataset.fav;
        const added = toggleFav(fam);
        showToast(added ? `${fam} gemerkt ♥` : `${fam} entfernt`);
        return;
      }
      const assignBtn = e.target.closest('[data-assign-role]');
      if (assignBtn) {
        const role = assignBtn.dataset.assignRole;
        const fam = assignBtn.dataset.fam;
        state.pairing[role] = fam;
        saveState();
        if (role === 'print') {
          try {
            localStorage.setItem('j3d_selected_engrave_font_v1', fam);
          } catch (_) {}
        }
        syncPairingUI();
        const roleTxt = role === 'head' ? 'Headline (H1)' : role === 'body' ? 'Fließtext (Aa)' : '3D- & Shop-Gravur';
        showToast(`${fam} als ${roleTxt} aktiv`);
        return;
      }
      const detailBtn = e.target.closest('[data-open-detail]');
      if (detailBtn) {
        openDetailModal(detailBtn.dataset.openDetail);
      }
    });

    // Drawer events
    document.getElementById('ft-open-favs-btn').addEventListener('click', openDrawer);
    document.getElementById('ft-drawer-close').addEventListener('click', closeDrawer);
    document.getElementById('ft-drawer-bg').addEventListener('click', closeDrawer);
    document.getElementById('ft-fav-clear-btn').addEventListener('click', () => {
      if (!state.favs.length) return;
      [...state.favs].forEach((fam) => toggleFav(fam, false));
      showToast('Merkliste geleert');
    });
    document.getElementById('ft-drawer-body').addEventListener('click', (e) => {
      const rem = e.target.closest('[data-fav-remove]');
      if (rem) {
        toggleFav(rem.dataset.favRemove);
        return;
      }
      const det = e.target.closest('[data-open-detail]');
      if (det) {
        closeDrawer();
        openDetailModal(det.dataset.openDetail);
      }
    });

    // Export actions
    document.getElementById('ft-exp-prompt').addEventListener('click', exportPromptText);
    document.getElementById('ft-exp-share').addEventListener('click', exportShareLink);
    document.getElementById('ft-exp-csv').addEventListener('click', exportCsv);
    document.getElementById('ft-exp-json').addEventListener('click', exportJson);
    document.getElementById('ft-exp-css').addEventListener('click', exportCss);

    // Modal events
    document.getElementById('ft-modal-close').addEventListener('click', closeDetailModal);
    document.getElementById('ft-modal-bg').addEventListener('click', (e) => {
      if (e.target.id === 'ft-modal-bg') closeDetailModal();
    });
    document.getElementById('ft-modal-prev').addEventListener('click', () => stepModal(-1));
    document.getElementById('ft-modal-next').addEventListener('click', () => stepModal(1));
    document.getElementById('ft-modal-fav').addEventListener('click', () => {
      if (!state.modalFamily) return;
      const added = toggleFav(state.modalFamily);
      showToast(added ? `${state.modalFamily} gemerkt ♥` : `${state.modalFamily} entfernt`);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('ft-modal-bg').hidden) closeDetailModal();
        else if (!document.getElementById('ft-drawer').hidden) closeDrawer();
      } else if (state.modalFamily && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        const editable = document.activeElement && document.activeElement.isContentEditable;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || editable) return;
        e.preventDefault();
        stepModal(e.key === 'ArrowRight' ? 1 : -1);
      }
    });

    // Back-to-top button & compact sticky controls bar while browsing
    const toTop = document.getElementById('ft-totop');
    const ctrlWrap = document.querySelector('.ft-controls-wrap');
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        toTop.classList.toggle('is-visible', y > 900);
        if (ctrlWrap) {
          const rect = ctrlWrap.getBoundingClientRect();
          ctrlWrap.classList.toggle('is-stuck', y > 260 && rect.top <= 72);
        }
      },
      { passive: true }
    );
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // =========================================================================
  // Init
  // =========================================================================
  function init() {
    if (!FONTS.length) {
      gridEl.innerHTML = '<div class="ft-empty"><h2>Datensatz konnte nicht geladen werden</h2><p>Bitte prüfe <code>scripts/font-test-data.js</code>.</p></div>';
      return;
    }
    loadSavedState();
    syncMode();
    renderStats();
    renderCategoryTabs();
    renderPairingPresets();
    initObserver();
    buildCards();
    setPairingOpen(false); // Start compact so font specimens appear directly above the fold
    syncFilamentSwatches();
    syncPairingUI();
    syncFavCounters();
    applyFilters();
    bindEvents();
  }

  init();
})();
