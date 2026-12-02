/* ==========================================================================
   Jenny's 3D Druckparadies — 2026 Liquid Glass & 6 Color-Concept Engine
   Powers live 6-theme switching, dynamic swatch ribbon, 3D vase shader sync,
   filament spool inventory sync, all 20 interactive ideas & Design-Brief.
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- 6 Curated Ultra-Modern 2026 Color Concepts ---------- */
  const THEMES = {
    'pearl-magenta': {
      code: '01',
      name: 'Couture Pearl & Magenta',
      mood: 'Haute-Couture 3D Atelier · Hell, edel & skulptural',
      swatches: [
        { name: 'Pure White', role: 'Licht & Glanz', hex: '#FFFFFF', bg: '#FFFFFF', rgb: [252, 252, 254], shade: [192, 196, 204], darkBg: false },
        { name: 'Pearl White', role: 'Atelier-Flächen', hex: '#F6F4EF', bg: 'linear-gradient(145deg,#fbfaf6,#ebe7dd)', rgb: [248, 244, 235], shade: [186, 175, 155], darkBg: false },
        { name: 'Champagne Gold', role: 'Veredelung', hex: '#C8A45D', bg: 'linear-gradient(135deg,#ead7aa,#c8a45d 55%,#9f7c37)', rgb: [232, 204, 140], shade: [130, 98, 38], darkBg: true },
        { name: 'Premium Magenta', role: 'Couture-Akzent', hex: '#B8155E', bg: 'linear-gradient(135deg,#dc2578,#b8155e 55%,#840b41)', rgb: [214, 30, 114], shade: [92, 8, 48], darkBg: false },
        { name: 'Carbon Black', role: 'Kontrast & Tiefe', hex: '#111215', bg: 'linear-gradient(135deg,#272a32,#111215 62%,#08090b)', rgb: [56, 60, 70], shade: [12, 13, 17], darkBg: false },
      ],
      rimRgb: [214, 180, 108],
      rimShade: [145, 110, 48],
      defaultVaseIdx: 1,
    },
    'obsidian-gold': {
      code: '02',
      name: 'Obsidian Gold & Silk',
      mood: 'High-Fashion Night Gallery · Samtig & dramatisch',
      swatches: [
        { name: 'Deep Obsidian', role: 'Nacht-Fläche', hex: '#0C0D10', bg: 'linear-gradient(135deg,#1d2028,#0c0d10)', rgb: [48, 52, 62], shade: [10, 11, 15], darkBg: false },
        { name: 'Smoked Slate', role: 'Rauchglas', hex: '#1B1E26', bg: 'linear-gradient(135deg,#2d3240,#181b23)', rgb: [72, 78, 94], shade: [22, 25, 34], darkBg: false },
        { name: 'Brushed Champagne', role: 'Gold-Signatur', hex: '#D8B770', bg: 'linear-gradient(135deg,#f3dfa9,#d8b770 55%,#9d7b38)', rgb: [236, 208, 142], shade: [134, 100, 40], darkBg: true },
        { name: 'Luminous Magenta', role: 'Juwel-Akzent', hex: '#CF2A76', bg: 'linear-gradient(135deg,#ee4695,#cf2a76 55%,#8a144b)', rgb: [222, 46, 128], shade: [102, 14, 58], darkBg: true },
        { name: 'Warm Alabaster', role: 'Typo & Licht', hex: '#F8F7F3', bg: 'linear-gradient(145deg,#ffffff,#ece9e0)', rgb: [248, 246, 240], shade: [188, 182, 170], darkBg: true },
      ],
      rimRgb: [236, 208, 142],
      rimShade: [148, 112, 46],
      defaultVaseIdx: 2,
    },
    'porcelain-sage': {
      code: '03',
      name: 'Porcelain & Matcha Sage',
      mood: 'Biophilic Minimal 2026 · Organisch, ruhig & skandinavisch',
      swatches: [
        { name: 'Chalk White', role: 'Porzellan-Licht', hex: '#FCFBF8', bg: '#FCFBF8', rgb: [252, 250, 245], shade: [198, 194, 184], darkBg: false },
        { name: 'Warm Limestone', role: 'Natur-Fläche', hex: '#F1EFE8', bg: 'linear-gradient(145deg,#f6f4ee,#e4e0d4)', rgb: [238, 234, 222], shade: [176, 170, 154], darkBg: false },
        { name: 'Brushed Brass', role: 'Messing-Detail', hex: '#B69454', bg: 'linear-gradient(135deg,#dec38d,#b69454 55%,#856830)', rgb: [214, 184, 122], shade: [122, 96, 44], darkBg: false },
        { name: 'Mineral Sage', role: 'Botanischer Fokus', hex: '#3D6352', bg: 'linear-gradient(135deg,#5a8973,#3d6352 55%,#264235)', rgb: [92, 138, 116], shade: [36, 62, 50], darkBg: false },
        { name: 'Deep Forest Ink', role: 'Kontrast-Typo', hex: '#17201B', bg: 'linear-gradient(135deg,#2a3830,#17201b)', rgb: [46, 62, 54], shade: [14, 22, 18], darkBg: false },
      ],
      rimRgb: [208, 178, 118],
      rimShade: [130, 102, 48],
      defaultVaseIdx: 3,
    },
    'ice-cobalt': {
      code: '04',
      name: 'Ice Glass & Cobalt Titanium',
      mood: 'Spatial Vision 2026 · Kristallklar, futuristisch & präzise',
      swatches: [
        { name: 'Pure Ice', role: 'Kristall-Licht', hex: '#FFFFFF', bg: '#FFFFFF', rgb: [252, 253, 255], shade: [194, 204, 218], darkBg: false },
        { name: 'Glacial Mist', role: 'Spatial Fläche', hex: '#EEF2F8', bg: 'linear-gradient(145deg,#f6f8fc,#dfe6f2)', rgb: [232, 238, 248], shade: [168, 180, 200], darkBg: false },
        { name: 'Liquid Silver', role: 'Titan-Kanten', hex: '#94A3B8', bg: 'linear-gradient(135deg,#d2dce8,#94a3b8 55%,#64748b)', rgb: [184, 198, 216], shade: [94, 108, 128], darkBg: true },
        { name: 'Klein Cobalt', role: 'Präzisions-Akzent', hex: '#1D4ED8', bg: 'linear-gradient(135deg,#3b82f6,#1d4ed8 55%,#1e3a8a)', rgb: [56, 112, 238], shade: [18, 46, 134], darkBg: false },
        { name: 'Titanium Ink', role: 'Tiefe & Typo', hex: '#0E1626', bg: 'linear-gradient(135deg,#22304d,#0e1626)', rgb: [38, 52, 80], shade: [10, 16, 28], darkBg: false },
      ],
      rimRgb: [198, 212, 228],
      rimShade: [104, 118, 138],
      defaultVaseIdx: 3,
    },
    'terracotta-espresso': {
      code: '05',
      name: 'Terracotta Silk & Espresso',
      mood: 'Milanese Craft 2026 · Warm, sinnlich & künstlerisch',
      swatches: [
        { name: 'Cream Linen', role: 'Leinen-Licht', hex: '#FDFAF6', bg: '#FDFAF6', rgb: [252, 247, 240], shade: [204, 192, 178], darkBg: false },
        { name: 'Travertine', role: 'Stein-Fläche', hex: '#F6EFE7', bg: 'linear-gradient(145deg,#faf4ed,#e9dccd)', rgb: [240, 228, 214], shade: [182, 162, 140], darkBg: false },
        { name: 'Warm Gold', role: 'Atelier-Gold', hex: '#C49A56', bg: 'linear-gradient(135deg,#e8ca94,#c49a56 55%,#926c2d)', rgb: [224, 188, 124], shade: [130, 96, 40], darkBg: true },
        { name: 'Terracotta Silk', role: 'Skulptur-Akzent', hex: '#B84930', bg: 'linear-gradient(135deg,#d8664c,#b84930 55%,#822d1b)', rgb: [208, 92, 66], shade: [106, 36, 22], darkBg: false },
        { name: 'Deep Espresso', role: 'Kontrast & Typo', hex: '#211714', bg: 'linear-gradient(135deg,#3d2b25,#211714)', rgb: [66, 48, 42], shade: [20, 14, 12], darkBg: false },
      ],
      rimRgb: [224, 188, 124],
      rimShade: [136, 98, 40],
      defaultVaseIdx: 3,
    },
    'cashmere-plum': {
      code: '06',
      name: 'Cashmere Blush & Velvet Plum',
      mood: 'Paris Concept Atelier 2026 · Weich, feminin & modern',
      swatches: [
        { name: 'Silk White', role: 'Seiden-Licht', hex: '#FEFCFD', bg: '#FEFCFD', rgb: [253, 249, 251], shade: [206, 192, 200], darkBg: false },
        { name: 'Cashmere Mist', role: 'Blush-Fläche', hex: '#F5EFF3', bg: 'linear-gradient(145deg,#faf5f8,#e8dce4)', rgb: [242, 232, 238], shade: [184, 166, 178], darkBg: false },
        { name: 'Champagne Rose', role: 'Roségold-Kante', hex: '#CF9C86', bg: 'linear-gradient(135deg,#ecc2b0,#cf9c86 55%,#9a6853)', rgb: [226, 178, 158], shade: [138, 92, 74], darkBg: false },
        { name: 'Velvet Plum', role: 'Couture-Akzent', hex: '#7A1C52', bg: 'linear-gradient(135deg,#a32c70,#7a1c52 55%,#520f35)', rgb: [158, 42, 108], shade: [68, 12, 44], darkBg: false },
        { name: 'Charcoal Ink', role: 'Kontrast-Typo', hex: '#1B1318', bg: 'linear-gradient(135deg,#33242e,#1b1318)', rgb: [58, 44, 54], shade: [16, 11, 14], darkBg: false },
      ],
      rimRgb: [228, 182, 162],
      rimShade: [140, 94, 74],
      defaultVaseIdx: 3,
    },
  };

  let currentThemeKey = 'pearl-magenta';

  /* ---------- Utilities & Toast ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  function formatEuro(amount) {
    return `${amount.toFixed(2).replace('.', ',')} €`;
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Text im Feld markiert — bitte mit Strg/Cmd+C kopieren.');
    }
    document.body.removeChild(area);
  }

  /* ---------- 1. Pointer-Reactive Liquid Glass Specular Optics ---------- */
  document.querySelectorAll('.lg-reactive').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x.toFixed(1)}%`);
      card.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  });

  /* ---------- 2. Live 6-Theme Color-Concept Engine ---------- */
  const livePaletteGrid = document.getElementById('live-palette-grid');
  const activeThemeLabel = document.getElementById('active-theme-label');
  const activeThemeMood = document.getElementById('active-theme-mood');
  const briefActiveTheme = document.getElementById('brief-active-theme');
  const footerThemeSummary = document.getElementById('footer-theme-summary');
  const splitLeftEyebrow = document.getElementById('split-left-eyebrow');
  const splitLeftHex = document.getElementById('split-left-hex');
  const tunerSpecimenTitle = document.getElementById('tuner-specimen-title');

  // Shared state for 3D vase & spools so theme change syncs them live
  const vaseState = {
    height: 240,
    twist: 125,
    ribs: 14,
    swatchIdx: 1,
    rotY: 0.4,
    dragging: false,
    lastX: 0,
  };
  const spoolGrams = [820, 910, 640, 190, 750];

  function renderLivePalette(theme) {
    if (!livePaletteGrid) return;
    livePaletteGrid.innerHTML = theme.swatches
      .map(
        (s) => `
        <button type="button" class="swatch-card lg-reactive" data-copy-hex="${s.hex}">
          <div class="swatch-chip" style="background: ${s.bg};"></div>
          <div class="swatch-info">
            <strong>${s.name}</strong>
            <div class="swatch-meta">
              <span>${s.role}</span>
              <span class="mono">${s.hex}</span>
            </div>
          </div>
        </button>`
      )
      .join('');

    livePaletteGrid.querySelectorAll('[data-copy-hex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-copy-hex');
        const name = btn.querySelector('strong')?.textContent || hex;
        copyText(hex, `${name} (${hex}) kopiert`);
      });
    });
  }

  function renderVaseSwatches(theme) {
    const wrap = document.getElementById('cfg-color-swatches');
    if (!wrap) return;
    wrap.innerHTML = theme.swatches
      .map(
        (s, idx) => `
        <button type="button" class="pdp-swatch ${idx === vaseState.swatchIdx ? 'is-active' : ''}"
          style="background: ${s.hex};" data-cfg-idx="${idx}" title="${s.name}" aria-label="${s.name}"></button>`
      )
      .join('');

    wrap.querySelectorAll('[data-cfg-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vaseState.swatchIdx = Number(btn.getAttribute('data-cfg-idx'));
        wrap.querySelectorAll('[data-cfg-idx]').forEach((b, i) => b.classList.toggle('is-active', i === vaseState.swatchIdx));
        updateVaseMetrics();
      });
    });
  }

  function applyTheme(key, announce = true) {
    const theme = THEMES[key];
    if (!theme) return;
    currentThemeKey = key;
    document.documentElement.setAttribute('data-theme', key);

    document.querySelectorAll('[data-set-theme]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-set-theme') === key);
    });

    const fullLabel = `${theme.code} · ${theme.name}`;
    if (activeThemeLabel) activeThemeLabel.textContent = fullLabel;
    if (activeThemeMood) activeThemeMood.textContent = theme.mood;
    if (briefActiveTheme) briefActiveTheme.textContent = fullLabel;
    if (footerThemeSummary) footerThemeSummary.textContent = `${fullLabel} · ${theme.swatches.map((s) => s.hex).join(' · ')}`;
    if (splitLeftEyebrow) splitLeftEyebrow.textContent = theme.name;
    if (splitLeftHex) splitLeftHex.textContent = theme.swatches.slice(0, 3).map((s) => s.hex).join(' · ');
    if (tunerSpecimenTitle) tunerSpecimenTitle.textContent = theme.name;

    vaseState.swatchIdx = theme.defaultVaseIdx;
    renderLivePalette(theme);
    renderVaseSwatches(theme);
    updateVaseMetrics();
    renderSpools();
    syncFavoriteUI();

    if (announce) showToast(`Farbkonzept aktiv: ${fullLabel}`);
  }

  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-set-theme'), true));
  });

  /* ---------- 3. Favorites / Design-Brief System + Category Filter ---------- */
  const STORAGE_KEY = 'jennys3d_favorites_2026_v2';
  let favorites = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) favorites = new Set(saved);
  } catch {
    favorites = new Set();
  }

  const allCards = Array.from(document.querySelectorAll('.idea-card'));
  const catHeaders = Array.from(document.querySelectorAll('[data-cat-header]'));
  const briefCountBadge = document.getElementById('brief-count-badge');
  const heroStarredStat = document.getElementById('hero-starred-stat');
  const filterStatusText = document.getElementById('filter-status-text');
  const briefListEl = document.getElementById('brief-list');
  const briefExportBox = document.getElementById('brief-export-box');
  const briefDrawer = document.getElementById('brief-drawer');
  const briefBackdrop = document.getElementById('brief-backdrop');
  let activeFilter = 'all';

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
    } catch {
      /* ignore */
    }
  }

  function buildBriefText() {
    const theme = THEMES[currentThemeKey];
    const hexList = theme.swatches.map((s) => `${s.name} (${s.hex})`).join(', ');
    const lines = [...favorites].sort().map((id) => {
      const card = document.querySelector(`.idea-card[data-idea="${id}"]`);
      return `- Idee #${id}: ${card?.getAttribute('data-title') || ''}`;
    });
    return (
      `Jenny's 3D Druckparadies — Design-Brief 2026\n` +
      `Gewähltes Farbkonzept: ${theme.code} · ${theme.name}\n` +
      `Farbpalette: ${hexList}\n` +
      `Favorisierte Designideen (${favorites.size}):\n` +
      (lines.length ? lines.join('\n') : '- (Noch keine einzelnen Ideen markiert)')
    );
  }

  function syncFavoriteUI() {
    allCards.forEach((card) => {
      const id = card.getAttribute('data-idea');
      const isStarred = favorites.has(id);
      card.classList.toggle('is-starred', isStarred);
      const btn = card.querySelector('.star-btn');
      if (btn) {
        btn.setAttribute('aria-pressed', String(isStarred));
        btn.textContent = isStarred ? '♥ Gemerkt' : '♡ Merken';
      }
    });

    const count = favorites.size;
    if (briefCountBadge) briefCountBadge.textContent = String(count);
    if (heroStarredStat) heroStarredStat.textContent = String(count);

    if (briefListEl) {
      if (count === 0) {
        briefListEl.innerHTML = `<div class="brief-item" style="justify-content:center;color:var(--c-muted);padding:1.25rem;">Noch keine Ideen gemerkt — klicke auf „♡ Merken“.</div>`;
      } else {
        briefListEl.innerHTML = [...favorites]
          .sort()
          .map((id) => {
            const card = document.querySelector(`.idea-card[data-idea="${id}"]`);
            return `<div class="brief-item"><div><span class="mono" style="color:var(--c-metal-deep);margin-right:0.35rem;">#${id}</span><strong>${card?.getAttribute('data-title') || ''}</strong></div><button type="button" class="micro-pill" data-remove-fav="${id}">✕</button></div>`;
          })
          .join('');
        briefListEl.querySelectorAll('[data-remove-fav]').forEach((b) => {
          b.addEventListener('click', () => {
            favorites.delete(b.getAttribute('data-remove-fav'));
            saveFavorites();
            syncFavoriteUI();
          });
        });
      }
    }
    if (briefExportBox && briefExportBox.classList.contains('is-shown')) {
      briefExportBox.value = buildBriefText();
    }
    if (activeFilter === 'starred') applyFilter('starred');
  }

  document.querySelectorAll('.star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-star');
      if (favorites.has(id)) {
        favorites.delete(id);
        showToast(`Idee #${id} aus Merkliste entfernt`);
      } else {
        favorites.add(id);
        showToast(`Idee #${id} zur Merkliste hinzugefügt`);
      }
      saveFavorites();
      syncFavoriteUI();
    });
  });

  function applyFilter(filter) {
    activeFilter = filter;
    let visibleCount = 0;
    allCards.forEach((card) => {
      const cat = card.getAttribute('data-category');
      const id = card.getAttribute('data-idea');
      const show = filter === 'all' || (filter === 'starred' ? favorites.has(id) : cat === filter);
      card.classList.toggle('is-hidden', !show);
      if (show) visibleCount++;
    });
    catHeaders.forEach((header) => {
      const cat = header.getAttribute('data-cat-header');
      header.style.display = allCards.some((c) => c.getAttribute('data-category') === cat && !c.classList.contains('is-hidden')) ? 'flex' : 'none';
    });
    if (filterStatusText) filterStatusText.textContent = `${visibleCount} von 20 Konzepten sichtbar`;
  }

  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      applyFilter(tab.getAttribute('data-filter'));
    });
  });

  function toggleBriefDrawer(open) {
    briefDrawer?.classList.toggle('is-open', open);
    briefBackdrop?.classList.toggle('is-open', open);
  }
  document.getElementById('open-brief-btn')?.addEventListener('click', () => toggleBriefDrawer(true));
  document.getElementById('close-brief-btn')?.addEventListener('click', () => toggleBriefDrawer(false));
  briefBackdrop?.addEventListener('click', () => toggleBriefDrawer(false));

  document.getElementById('copy-brief-btn')?.addEventListener('click', () => {
    const txt = buildBriefText();
    if (briefExportBox) {
      briefExportBox.value = txt;
      briefExportBox.classList.add('is-shown');
      briefExportBox.select();
    }
    copyText(txt, 'Farbkonzept & Favoriten kopiert!');
  });

  document.getElementById('clear-brief-btn')?.addEventListener('click', () => {
    favorites.clear();
    saveFavorites();
    syncFavoriteUI();
    briefExportBox?.classList.remove('is-shown');
    showToast('Merkliste geleert');
  });

  /* ---------- Idea #01: Liquid Lens Switcher ---------- */
  const lensEl = document.getElementById('idea01-lens');
  const lensModes = { crystal: { b: '12px', a: '0.4' }, silk: { b: '22px', a: '0.6' }, deep: { b: '34px', a: '0.8' } };
  document.querySelectorAll('[data-lens-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-lens-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const cfg = lensModes[btn.getAttribute('data-lens-mode')];
      if (lensEl && cfg) {
        lensEl.style.setProperty('--lens-blur', cfg.b);
        lensEl.style.setProperty('--lens-alpha', cfg.a);
      }
    });
  });
  document.getElementById('idea01-cta')?.addEventListener('click', () => document.getElementById('cat-shop')?.scrollIntoView({ behavior: 'smooth' }));
  document.getElementById('idea01-secondary')?.addEventListener('click', () => document.getElementById('cat-config')?.scrollIntoView({ behavior: 'smooth' }));

  /* ---------- Idea #02: Spatial Dock ---------- */
  const dockEl = document.getElementById('spatial-dock');
  const gliderEl = document.getElementById('dock-glider');
  const dockButtons = Array.from(document.querySelectorAll('.dock-btn'));
  const dockStage = document.getElementById('idea02-stage');
  function positionDockGlider(activeBtn) {
    if (!dockEl || !gliderEl || !activeBtn) return;
    const dr = dockEl.getBoundingClientRect();
    const br = activeBtn.getBoundingClientRect();
    gliderEl.style.width = `${br.width}px`;
    gliderEl.style.transform = `translateX(${br.left - dr.left + dockEl.scrollLeft - 5}px)`;
  }
  dockButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dockButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const [t, sub] = (btn.getAttribute('data-dock') || '').split('|');
      document.getElementById('dock-title').textContent = t;
      document.getElementById('dock-subtitle').textContent = sub;
      positionDockGlider(btn);
    });
  });
  document.getElementById('dock-backdrop-toggle')?.addEventListener('click', (e) => {
    const dark = dockStage?.classList.toggle('is-dark-backdrop');
    e.target.textContent = dark ? 'Hell testen' : 'Dunkel testen';
  });
  window.addEventListener('resize', () => positionDockGlider(dockEl?.querySelector('.dock-btn.is-active')));
  setTimeout(() => positionDockGlider(dockButtons[0]), 90);

  /* ---------- Idea #03 & #04 ---------- */
  document.querySelectorAll('[data-toast-msg]').forEach((el) => el.addEventListener('click', () => showToast(el.getAttribute('data-toast-msg'))));
  document.getElementById('split-reveal-range')?.addEventListener('input', (e) => {
    document.getElementById('idea03-split')?.style.setProperty('--split', `${e.target.value}%`);
  });

  /* ---------- Idea #05: Timeline ---------- */
  const timelineData = [
    { title: '01 · Parametrischer Skulptur-Entwurf', desc: 'Organische Geometrien werden algorithmisch geformt, sodass Lichtreflexe und Balance exakt harmonieren.', spec: 'NURBS · Rhino/Blender', pct: '0%' },
    { title: '02 · Mikrometer-Slicing & Pfad-Choreografie', desc: 'Jede Außenkontur wird als nahtloser Spiralpfad berechnet, damit Licht fließend über die Oberfläche gleitet.', spec: '0.08 mm · Seam-Free', pct: '33%' },
    { title: '03 · Präzisionsdruck im klimatisierten Atelier', desc: 'Hochreine Filamente werden temperaturstabil und verzugsfrei Schicht für Schicht gefertigt.', spec: '215 °C · 6h 40m', pct: '66%' },
    { title: '04 · Handveredelung & Qualitäts-Siegel', desc: 'Jedes Objekt wird von Jenny geprüft, seidenmatt veredelt und mit nummeriertem Atelier-Pass verpackt.', spec: '100% Handgeprüft', pct: '100%' },
  ];
  const tlButtons = Array.from(document.querySelectorAll('.timeline-step'));
  tlButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-step'));
      const item = timelineData[idx];
      tlButtons.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      document.getElementById('timeline-fill').style.width = item.pct;
      document.getElementById('tl-title').textContent = item.title;
      document.getElementById('tl-desc').textContent = item.desc;
      document.getElementById('tl-spec').textContent = item.spec;
    });
  });

  /* ---------- Idea #06: Product Swatches ---------- */
  document.querySelectorAll('[data-pdp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pdp]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const [name, price, sku, sheen, img] = btn.getAttribute('data-pdp').split('|');
      document.getElementById('pdp-finish-name').textContent = name;
      document.getElementById('pdp-price').textContent = price;
      document.getElementById('pdp-sku').textContent = sku;
      document.getElementById('pdp-sheen').style.backgroundColor = sheen;
      if (img) document.getElementById('pdp-img').src = img;
    });
  });
  document.getElementById('pdp-add-btn')?.addEventListener('click', () => showToast(`Solis Pleat (${document.getElementById('pdp-finish-name')?.textContent}) in den Warenkorb gelegt`));

  /* ---------- Idea #07: Mini-Cart ---------- */
  const cartRows = Array.from(document.querySelectorAll('[data-cart-item]'));
  function recalcCart() {
    let sum = 0;
    cartRows.forEach((row) => {
      sum += Number(row.getAttribute('data-unit-price')) * Number(row.querySelector('[data-qty-val]')?.textContent || 0);
    });
    document.getElementById('cart-total-val').textContent = formatEuro(sum);
    const pct = Math.min(100, Math.round((sum / 120) * 100));
    document.getElementById('cart-shipping-pct').textContent = `${pct}%`;
    document.getElementById('cart-shipping-bar').style.width = `${pct}%`;
    document.getElementById('cart-shipping-msg').textContent = sum >= 120 ? 'Kostenloser versicherter Atelier-Versand freigeschaltet!' : `Noch ${formatEuro(120 - sum)} bis zum kostenlosen Atelier-Versand`;
  }
  cartRows.forEach((row) => {
    const qtyEl = row.querySelector('[data-qty-val]');
    row.querySelectorAll('[data-qty-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        qtyEl.textContent = String(Math.max(0, Math.min(9, Number(qtyEl.textContent) + Number(btn.getAttribute('data-qty-delta')))));
        recalcCart();
      });
    });
  });
  document.getElementById('cart-checkout-btn')?.addEventListener('click', () => showToast(`Express-Checkout Demo (${document.getElementById('cart-total-val')?.textContent})`));

  /* ---------- Idea #08: Macro Loupe ---------- */
  const loupeStage = document.getElementById('loupe-stage');
  const loupeLens = document.getElementById('loupe-lens');
  let loupeUltra = true;
  loupeStage?.addEventListener('pointermove', (e) => {
    const rect = loupeStage.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(10, Math.min(82, ((e.clientY - rect.top) / rect.height) * 100));
    loupeLens.style.left = `${x}%`;
    loupeLens.style.top = `${y}%`;
    loupeLens.style.backgroundPosition = `${x}% ${y}%`;
  });
  document.getElementById('loupe-mode-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    loupeUltra = !loupeUltra;
    e.target.textContent = loupeUltra ? 'Modus: 0.08 mm' : 'Modus: 0.16 mm';
    loupeLens.style.backgroundSize = loupeUltra ? '280%' : '210%';
    document.getElementById('loupe-readout').textContent = loupeUltra ? '2.8× Optik · 0.08 mm Seiden-Finish' : '2.1× Optik · 0.16 mm Architektur-Rippe';
  });

  /* ---------- Idea #09: Micro Catalog ---------- */
  let microCat = 'all';
  const microPriceRange = document.getElementById('micro-price-range');
  function filterMicro() {
    const maxP = Number(microPriceRange?.value || 180);
    document.getElementById('micro-price-label').textContent = `${maxP} €`;
    document.querySelectorAll('.micro-item').forEach((item) => {
      item.style.display = (microCat === 'all' || item.getAttribute('data-mcat') === microCat) && Number(item.getAttribute('data-mprice')) <= maxP ? 'flex' : 'none';
    });
  }
  document.querySelectorAll('#micro-cat-pills [data-mcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#micro-cat-pills [data-mcat]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      microCat = btn.getAttribute('data-mcat');
      filterMicro();
    });
  });
  microPriceRange?.addEventListener('input', filterMicro);

  /* ---------- Idea #10: Testimonials ---------- */
  const testimonials = [
    { q: '„Man vergisst sofort, dass diese Vase 3D-gedruckt ist — das Finish schimmert wie handgedrehtes Porzellan, und die feine Kante wirkt wie aus einer Mailänder Galerie.“', n: 'Clara V. · Innenarchitektin, München', i: 'Verifizierter Kauf · Aura Spiral Vase (240 mm)' },
    { q: '„Die Solis-Tischlampe wirft abends das schönste Licht im ganzen Wohnzimmer. Selbst die Verpackung war ein kleines Kunstwerk.“', n: 'Miriam K. · Designliebhaberin, Hamburg', i: 'Verifizierter Kauf · Solis Pleat N°04' },
    { q: '„Über den STL-Upload haben wir 12 maßgefertigte Carbon-Objekte für unser Studio bestellt. Exakte Maßhaltigkeit und fantastische Kommunikation.“', n: 'Lukas B. · Kreativdirektor, Zürich', i: 'Verifizierter Kauf · Carbon Black Sonderauftrag' },
  ];
  let tIdx = 0;
  function stepTesti(d) {
    tIdx = (tIdx + d + testimonials.length) % testimonials.length;
    document.getElementById('testimonial-quote').textContent = testimonials[tIdx].q;
    document.getElementById('testimonial-name').textContent = testimonials[tIdx].n;
    document.getElementById('testimonial-item').textContent = testimonials[tIdx].i;
  }
  document.getElementById('testi-prev')?.addEventListener('click', () => stepTesti(-1));
  document.getElementById('testi-next')?.addEventListener('click', () => stepTesti(1));

  /* ---------- Idea #11: Live Interactive 3D Sculptural Vase ---------- */
  const canvas = document.getElementById('vase-canvas');
  const ctx = canvas?.getContext('2d');
  const canvasWrap = document.getElementById('vase-canvas-wrap');

  function updateVaseMetrics() {
    const theme = THEMES[currentThemeKey];
    const sw = theme.swatches[vaseState.swatchIdx] || theme.swatches[0];
    document.getElementById('cfg-height-out').textContent = `${vaseState.height} mm`;
    document.getElementById('cfg-twist-out').textContent = `${vaseState.twist}°`;
    document.getElementById('cfg-ribs-out').textContent = `${vaseState.ribs}`;
    const weight = Math.round(78 + (vaseState.height - 120) * 0.85 + vaseState.ribs * 1.4);
    const mins = Math.round(weight * 2.1);
    const mult = vaseState.swatchIdx >= 2 ? 1.14 : 1.04;
    document.getElementById('cfg-weight').textContent = `${weight} g`;
    document.getElementById('cfg-time').textContent = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
    document.getElementById('cfg-price').textContent = `${Math.round((46 + weight * 0.24) * mult)} €`;
    canvasWrap?.classList.toggle('is-dark-studio', Boolean(sw.darkBg));
  }

  function drawVase() {
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const theme = THEMES[currentThemeKey];
    const sw = theme.swatches[vaseState.swatchIdx] || theme.swatches[0];
    const layers = 44;
    const segs = Math.max(48, vaseState.ribs * 4);
    const scaleH = (0.54 + ((vaseState.height - 140) / 180) * 0.26) * h;
    const cx = w / 2;
    const baseY = h * 0.88;
    const twistRad = (vaseState.twist * Math.PI) / 180;

    const sg = ctx.createRadialGradient(cx, baseY + 10, 12, cx, baseY + 10, 96);
    sg.addColorStop(0, 'rgba(17,18,21,0.24)');
    sg.addColorStop(1, 'rgba(17,18,21,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 10, 96, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    const profile = (t) =>
      44 +
      Math.sin(t * Math.PI) * 34 +
      Math.exp(-Math.pow((t - 0.78) / 0.14, 2)) * -20 +
      (t > 0.84 ? Math.pow((t - 0.84) / 0.16, 1.4) * 14 : 0);

    const quads = [];
    for (let i = 0; i < layers; i++) {
      const t0 = i / layers;
      const t1 = (i + 1) / layers;
      const isRim = t0 >= 0.89;
      const y0 = baseY - t0 * scaleH;
      const y1 = baseY - t1 * scaleH;

      for (let j = 0; j < segs; j++) {
        const a0 = (j / segs) * Math.PI * 2;
        const a1 = ((j + 1) / segs) * Math.PI * 2;
        const pt = (t, ang, yP, smooth) => {
          const amp = smooth ? 0 : Math.sin(Math.min(1, t / 0.88) * Math.PI) * 5.2 + 1.4;
          const fl = Math.sin(ang * vaseState.ribs + t * twistRad) * amp;
          const sl = Math.cos(ang * vaseState.ribs + t * twistRad) * (amp * 0.24);
          const r = profile(t) + fl;
          const a = ang + vaseState.rotY;
          const nx = Math.cos(a) - Math.sin(a) * sl;
          const nz = Math.sin(a) + Math.cos(a) * sl;
          const l = Math.hypot(nx, nz) || 1;
          return { x: cx + Math.cos(a) * r, y: yP + Math.sin(a) * r * 0.15, z: Math.sin(a) * r, nx: nx / l, nz: nz / l };
        };

        const p00 = pt(t0, a0, y0, isRim);
        const p10 = pt(t0, a1, y0, isRim);
        const p11 = pt(t1, a1, y1, t1 >= 0.89);
        const p01 = pt(t1, a0, y1, t1 >= 0.89);
        const avgZ = (p00.z + p10.z + p11.z + p01.z) / 4;
        if (avgZ > -14) {
          const nx = (p00.nx + p10.nx) * 0.5;
          const nz = (p00.nz + p10.nz) * 0.5;
          const light = Math.max(0.05, Math.min(1, nx * -0.52 + nz * 0.78 + 0.28));
          const spec = Math.pow(Math.max(0, nx * -0.42 + nz * 0.9), 12) * (isRim ? 0.55 : 0.28);
          quads.push({ p00, p10, p11, p01, avgZ, light, spec, isRim });
        }
      }
    }

    quads.sort((a, b) => a.avgZ - b.avgZ);
    for (const q of quads) {
      const bC = q.isRim ? theme.rimRgb : sw.rgb;
      const sC = q.isRim ? theme.rimShade : sw.shade;
      const col = `rgb(${Math.min(255, Math.round(sC[0] + (bC[0] - sC[0]) * q.light + q.spec * 255))},${Math.min(255, Math.round(sC[1] + (bC[1] - sC[1]) * q.light + q.spec * 255))},${Math.min(255, Math.round(sC[2] + (bC[2] - sC[2]) * q.light + q.spec * 255))})`;
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(q.p00.x, q.p00.y);
      ctx.lineTo(q.p10.x, q.p10.y);
      ctx.lineTo(q.p11.x, q.p11.y);
      ctx.lineTo(q.p01.x, q.p01.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  function animateVase() {
    if (!vaseState.dragging) vaseState.rotY += 0.0055;
    drawVase();
    requestAnimationFrame(animateVase);
  }

  canvasWrap?.addEventListener('pointerdown', (e) => {
    vaseState.dragging = true;
    vaseState.lastX = e.clientX;
  });
  window.addEventListener('pointermove', (e) => {
    if (!vaseState.dragging) return;
    vaseState.rotY += (e.clientX - vaseState.lastX) * 0.012;
    vaseState.lastX = e.clientX;
  });
  window.addEventListener('pointerup', () => {
    vaseState.dragging = false;
  });

  document.getElementById('cfg-height')?.addEventListener('input', (e) => {
    vaseState.height = Number(e.target.value);
    updateVaseMetrics();
  });
  document.getElementById('cfg-twist')?.addEventListener('input', (e) => {
    vaseState.twist = Number(e.target.value);
    updateVaseMetrics();
  });
  document.getElementById('cfg-ribs')?.addEventListener('input', (e) => {
    vaseState.ribs = Number(e.target.value);
    updateVaseMetrics();
  });
  document.getElementById('cfg-order-btn')?.addEventListener('click', () => {
    const sw = THEMES[currentThemeKey].swatches[vaseState.swatchIdx];
    showToast(`3D-Konfiguration (${vaseState.height} mm · ${sw.name}) vorgemerkt`);
  });
  if (canvas && ctx) animateVase();

  /* ---------- Idea #12: STL Upload ---------- */
  const stlDropzone = document.getElementById('stl-dropzone');
  function runStl(n, v, d, t, p) {
    document.getElementById('stl-filename').textContent = n;
    document.getElementById('stl-status').textContent = 'Analysiere Mesh…';
    document.getElementById('stl-progress').style.width = '18%';
    setTimeout(() => {
      document.getElementById('stl-progress').style.width = '100%';
      document.getElementById('stl-status').textContent = 'Druckbar · 0 Fehler';
      document.getElementById('stl-vol').textContent = v;
      document.getElementById('stl-dim').textContent = d.split(' × ').slice(0, 2).join('×');
      document.getElementById('stl-time').textContent = t;
      document.getElementById('stl-price').textContent = p;
      showToast(`Slicing abgeschlossen: ${n} (${p})`);
    }, 380);
  }
  document.querySelectorAll('[data-stl]').forEach((b) => b.addEventListener('click', () => runStl(...b.getAttribute('data-stl').split('|'))));
  stlDropzone?.addEventListener('dragover', (e) => { e.preventDefault(); stlDropzone.classList.add('is-dragover'); });
  stlDropzone?.addEventListener('dragleave', () => stlDropzone.classList.remove('is-dragover'));
  stlDropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    stlDropzone.classList.remove('is-dragover');
    const f = e.dataTransfer?.files?.[0];
    runStl(f ? f.name : 'Custom_Mesh.stl', '118 cm³', '185 × 185 × 210', '6h 05m', '76 €');
  });

  /* ---------- Idea #13: Material Matrix ---------- */
  const materialsData = {
    pure: { l: 42, d: 98, s: 80, n: '<strong>Matte Weiß PLA:</strong> Kreidig-samtige Galerie-Oberfläche für skulpturale Klarheit.' },
    pearl: { l: 88, d: 96, s: 78, n: '<strong>PLA Silk Pearl:</strong> Porzellanartiger Perlmutt-Schimmer, ideal für Vasen &amp; Lichtobjekte.' },
    gold: { l: 95, d: 92, s: 76, n: '<strong>Metallic Silk:</strong> Feiner metallischer Glanz ohne Kitsch — perfekt für Ränder &amp; Signaturen.' },
    magenta: { l: 91, d: 94, s: 84, n: '<strong>PETG Couture Gloss:</strong> Lichtbrechende Tiefe für leuchtende Statement-Stücke.' },
    carbon: { l: 34, d: 95, s: 98, n: '<strong>PA-CF Carbon:</strong> Kohlefaser-verstärkt, ultramatt und extrem hitze- sowie formbeständig.' },
  };
  document.querySelectorAll('#matrix-tabs [data-mat]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#matrix-tabs [data-mat]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const m = materialsData[b.getAttribute('data-mat')];
      document.getElementById('mat-bar-luster').style.width = `${m.l}%`;
      document.getElementById('mat-val-luster').textContent = `${m.l}%`;
      document.getElementById('mat-bar-detail').style.width = `${m.d}%`;
      document.getElementById('mat-val-detail').textContent = `${m.d}%`;
      document.getElementById('mat-bar-strength').style.width = `${m.s}%`;
      document.getElementById('mat-val-strength').textContent = `${m.s}%`;
      document.getElementById('mat-note').innerHTML = m.n;
    });
  });

  /* ---------- Idea #14: Engraving ---------- */
  const fontMap = { serif: 'var(--font-display)', sans: 'var(--font-sans)', mono: 'var(--font-mono)' };
  document.getElementById('engrave-input')?.addEventListener('input', (e) => {
    document.getElementById('engrave-output').textContent = e.target.value.trim() || 'Jenny’s · Edition 2026';
  });
  document.querySelectorAll('#engrave-font-pills [data-efont]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#engrave-font-pills [data-efont]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      document.getElementById('engrave-output').style.fontFamily = fontMap[b.getAttribute('data-efont')];
    });
  });
  document.querySelectorAll('#engrave-style-pills [data-estyle]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#engrave-style-pills [data-estyle]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const [f, i] = b.getAttribute('data-estyle').split('|');
      const pq = document.getElementById('engrave-plaque');
      pq.setAttribute('data-finish', f);
      pq.setAttribute('data-inlay', i);
    });
  });

  /* ---------- Idea #15: Calculator ---------- */
  const calcInputs = Array.from(document.querySelectorAll('[data-calc-opt]'));
  const calcLabels = { fine: '0.08 mm Ultra-Feindruck', polish: 'Handpolitur & Siegel', box: 'Geschenkbox Atelier', express: '48h Express-Fertigung' };
  function updateCalculator() {
    let total = 68;
    let isExpress = false;
    const rows = [`<div class="receipt-line"><span>Basisdruck (Atelier Silk)</span><span class="mono">68,00 €</span></div>`];
    calcInputs.forEach((inp) => {
      if (inp.checked) {
        const k = inp.getAttribute('data-calc-opt');
        const p = Number(inp.getAttribute('data-calc-price'));
        total += p;
        if (k === 'express') isExpress = true;
        rows.push(`<div class="receipt-line"><span>${calcLabels[k]}</span><span class="mono">${formatEuro(p)}</span></div>`);
      }
    });
    document.getElementById('calc-lines').innerHTML = rows.join('');
    document.getElementById('calc-total').textContent = formatEuro(total);
    document.getElementById('calc-eta').textContent = isExpress ? 'Garantierte Express-Lieferung in 48h' : 'Lieferung in 4–5 Werktagen';
  }
  calcInputs.forEach((inp) => inp.addEventListener('change', updateCalculator));

  /* ---------- Idea #16: Filament Spools (Theme-Synced!) ---------- */
  const spoolsGrid = document.getElementById('spools-grid');
  function renderSpools() {
    if (!spoolsGrid) return;
    const theme = THEMES[currentThemeKey];
    const circ = 2 * Math.PI * 26;
    let totalG = 0;
    let lowCount = 0;

    spoolsGrid.innerHTML = theme.swatches
      .map((s, idx) => {
        const g = spoolGrams[idx];
        totalG += g;
        const pct = Math.round((g / 1000) * 100);
        const isLow = g < 250;
        if (isLow) lowCount++;
        const stroke = s.hex.toUpperCase() === '#FFFFFF' || s.hex.toUpperCase() === '#FCFBF8' || s.hex.toUpperCase() === '#FDFAF6' || s.hex.toUpperCase() === '#FEFCFD' ? '#B9BDC6' : s.hex;
        return `
          <div class="spool-tile ${isLow ? 'is-low' : ''}">
            <div class="spool-ring">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(128,128,128,0.2)" stroke-width="5" />
                <circle cx="32" cy="32" r="26" fill="none" stroke="${stroke}" stroke-width="5"
                  stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - pct / 100)).toFixed(1)}" />
              </svg>
              <span>${pct}%</span>
            </div>
            <strong>${s.name}</strong>
            <small>${g} g ${isLow ? '· Nachbestellen!' : ''}</small>
            <div class="spool-btns">
              <button type="button" data-spool-idx="${idx}" data-spool-delta="-150">−150g</button>
              <button type="button" data-spool-idx="${idx}" data-spool-delta="500">+500g</button>
            </div>
          </div>`;
      })
      .join('');

    spoolsGrid.querySelectorAll('[data-spool-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-spool-idx'));
        const d = Number(btn.getAttribute('data-spool-delta'));
        spoolGrams[i] = Math.max(0, Math.min(1000, spoolGrams[i] + d));
        renderSpools();
      });
    });
    document.getElementById('spools-summary').textContent = `Gesamtbestand: ${totalG.toLocaleString('de-DE')} g · ${lowCount} Farbe${lowCount === 1 ? '' : 'n'} niedrig`;
  }
  document.getElementById('spools-restock-all')?.addEventListener('click', () => {
    for (let i = 0; i < spoolGrams.length; i++) if (spoolGrams[i] < 500) spoolGrams[i] = 1000;
    renderSpools();
    showToast('Niedrige Filament-Spulen auf 1.000 g aufgefüllt');
  });

  /* ---------- Idea #17: Printer Fleet ---------- */
  const printers = [
    { name: 'Bambu X1E · Atelier 01', job: 'Aura Vase (Silk)', pct: 78, temp: '215 °C', paused: false },
    { name: 'Prusa XL · Atelier 02', job: 'Solis Lamp (Accent)', pct: 44, temp: '230 °C', paused: false },
    { name: 'Bambu P1S · Atelier 03', job: 'Noir Bowl (Carbon CF)', pct: 91, temp: '260 °C', paused: false },
  ];
  const fleetStage = document.getElementById('fleet-stage');
  function renderFleet() {
    if (!fleetStage) return;
    fleetStage.innerHTML = printers
      .map(
        (p, idx) => `
        <div class="printer-row">
          <div><strong>${p.name}</strong><small>${p.job} · Düse ${p.temp}</small></div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.72rem;" class="mono"><span>${p.paused ? 'Pausiert' : 'Aktiv'}</span><span>${p.pct}%</span></div>
            <div class="printer-bar-track"><div class="printer-bar-fill ${p.paused ? 'is-paused' : ''}" style="width:${p.pct}%;"></div></div>
          </div>
          <button type="button" class="micro-pill" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.22);" data-toggle-printer="${idx}">${p.paused ? 'Fortsetzen' : 'Pause'}</button>
        </div>`
      )
      .join('');
    fleetStage.querySelectorAll('[data-toggle-printer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-toggle-printer'));
        printers[i].paused = !printers[i].paused;
        renderFleet();
      });
    });
  }
  renderFleet();
  setInterval(() => {
    let ch = false;
    printers.forEach((p) => { if (!p.paused) { p.pct = p.pct >= 100 ? 12 : p.pct + 1; ch = true; } });
    if (ch) renderFleet();
  }, 2600);

  /* ---------- Idea #18: Production Kanban ---------- */
  const kanbanCols = ['Neu', 'Slicing', 'Im Druck', 'Versand'];
  const kanbanOrders = [
    { id: '#2041', title: 'Aura Vase · Silk', col: 0 },
    { id: '#2042', title: 'Solis Lamp · Accent', col: 1 },
    { id: '#2039', title: 'Noir Bowl · Carbon', col: 2 },
    { id: '#2036', title: 'Monogramm · Metall', col: 3 },
  ];
  const kanbanStage = document.getElementById('kanban-stage');
  function renderKanban() {
    if (!kanbanStage) return;
    kanbanStage.innerHTML = kanbanCols
      .map((colName, cIdx) => {
        const items = kanbanOrders.filter((o) => o.col === cIdx);
        return `
          <div class="kanban-col">
            <div class="kanban-col-head"><span>${colName}</span><span>${items.length}</span></div>
            ${items.map((o) => `<button type="button" class="order-chip" data-advance-order="${o.id}"><strong>${o.title}</strong><span>${o.id} · Weiter →</span></button>`).join('')}
          </div>`;
      })
      .join('');
    kanbanStage.querySelectorAll('[data-advance-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const o = kanbanOrders.find((x) => x.id === btn.getAttribute('data-advance-order'));
        o.col = (o.col + 1) % kanbanCols.length;
        renderKanban();
        showToast(`Auftrag ${o.id} → ${kanbanCols[o.col]}`);
      });
    });
  }
  renderKanban();

  /* ---------- Idea #19: Atelier Pass ---------- */
  const passMsgs = [
    'Status: Präzisionsdruck mit 0.08 mm Atelier-Filament erfolgreich abgeschlossen (6h 42m).',
    'Status: Handveredelung & optische Schichtprüfung durch Jenny mit 100% bestanden.',
    'Status: Liebevoll in der Atelier-Box mit Echtheitskarte verpackt — Abholung durch DHL GoGreen heute 16:00 Uhr.',
    'Status: Erfolgreich zugestellt — Atelier-Zertifikat digital im Kundenkonto gespeichert.',
  ];
  const passBtns = Array.from(document.querySelectorAll('#pass-steps [data-pstep]'));
  passBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-pstep'));
      passBtns.forEach((b, i) => {
        b.classList.toggle('is-done', i < idx);
        b.classList.toggle('is-current', i === idx);
      });
      document.getElementById('pass-status-msg').textContent = passMsgs[idx];
    });
  });

  /* ---------- Idea #20: Live Liquid-Glass & Color-Concept Tuner ---------- */
  const tunerBlur = document.getElementById('tuner-blur');
  const tunerAlpha = document.getElementById('tuner-alpha');
  const tunerGold = document.getElementById('tuner-gold');
  const tunerSpecimen = document.getElementById('tuner-specimen');
  const tunerCta = document.getElementById('tuner-specimen-cta');

  function updateTunerPreview() {
    document.getElementById('tuner-blur-val').textContent = `${tunerBlur.value} px`;
    document.getElementById('tuner-alpha-val').textContent = `${tunerAlpha.value} %`;
    document.getElementById('tuner-gold-val').textContent = `${tunerGold.value} %`;
    tunerSpecimen?.style.setProperty('--specimen-blur', `${tunerBlur.value}px`);
    tunerSpecimen?.style.setProperty('--specimen-alpha', (Number(tunerAlpha.value) / 100).toFixed(2));
    tunerSpecimen?.style.setProperty('--specimen-gold', (Number(tunerGold.value) / 100).toFixed(2));
  }
  [tunerBlur, tunerAlpha, tunerGold].forEach((el) => el?.addEventListener('input', updateTunerPreview));

  document.querySelectorAll('#tuner-accent-pills [data-taccent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#tuner-accent-pills [data-taccent]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const a = btn.getAttribute('data-taccent');
      tunerCta.className = a === 'accent' ? 'btn-accent' : a === 'metal' ? 'btn-metal' : 'btn-ink';
    });
  });

  document.getElementById('tuner-apply-page')?.addEventListener('click', () => {
    document.documentElement.style.setProperty('--glass-blur', `${tunerBlur.value}px`);
    document.documentElement.style.setProperty('--glass-bg-alpha', (Number(tunerAlpha.value) / 100).toFixed(2));
    document.documentElement.style.setProperty('--glass-gold-sheen', (Number(tunerGold.value) / 100).toFixed(2));
    showToast(`Liquid Glass (${tunerBlur.value}px Blur · ${tunerAlpha.value}%) live angewendet`);
  });

  document.getElementById('tuner-copy-css')?.addEventListener('click', () => {
    const theme = THEMES[currentThemeKey];
    const vars = theme.swatches.map((s, i) => `  --color-${i + 1}: ${s.hex}; /* ${s.name} */`).join('\n');
    copyText(`/* ${theme.code} · ${theme.name} (2026 Liquid Glass) */\n:root {\n${vars}\n  --glass-blur: ${tunerBlur.value}px;\n  --glass-bg-alpha: ${(Number(tunerAlpha.value) / 100).toFixed(2)};\n  --glass-gold-sheen: ${(Number(tunerGold.value) / 100).toFixed(2)};\n}`, `CSS-Tokens für „${theme.name}“ kopiert!`);
  });

  /* ---------- Init ---------- */
  applyTheme('pearl-magenta', false);
  updateTunerPreview();
})();
