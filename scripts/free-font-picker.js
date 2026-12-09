/* ==========================================================================
   Jenny’s 3D Druckparadies — Shared 1.367+ Free Commercial Fonts Picker
   Single Source of Truth: window.J3D_FONTS_ALL / window.J3D_FONTS_150
   Alle 1.367 Fonts: 100 % FREE für Kleingewerbe (SIL OFL 1.1 / Apache 2.0 / Ubuntu 1.0)
   & 100 % ÄÖÜäöüß€ geprüft.
   ========================================================================== */
(() => {
  'use strict';

  const KEY_ENGRAVE = 'j3d_selected_engrave_font_v1';
  const KEY_SITE = 'j3d_site_fonts_v1';
  const KEY_TEST_STATE = 'j3d_font_test_v1';
  const MODAL_PAGE = 48;

  const DEFAULTS = {
    head: 'Cormorant Garamond',
    body: 'Plus Jakarta Sans',
    engrave: 'Cormorant Garamond',
  };

  const CAT_LABELS = {
    sans: 'Sans-Serif & UI',
    serif: 'Serif & Luxus',
    display: 'Display & Logos',
    script: 'Script & Topper',
    rounded: 'Rund & Kids',
    mono: 'Mono & CAD',
    slab: 'Slab & Schablone',
  };

  const CAT_ORDER = ['sans', 'serif', 'display', 'script', 'rounded', 'mono', 'slab'];
  const fmtNum = (n) => Number(n).toLocaleString('de-DE');

  function getFonts() {
    if (Array.isArray(window.J3D_FONTS_ALL)) return window.J3D_FONTS_ALL;
    return Array.isArray(window.J3D_FONTS_150) ? window.J3D_FONTS_150 : [];
  }

  let _familyMap = null;
  function findFont(family) {
    if (!family) return null;
    const fonts = getFonts();
    if (!_familyMap || _familyMap.size !== fonts.length) {
      _familyMap = new Map(fonts.map((f) => [f.family, f]));
    }
    return _familyMap.get(family) || null;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fontStack(font) {
    if (!font) return `'Cormorant Garamond', Georgia, serif`;
    return `'${font.family}', ${font.fallback || 'sans-serif'}`;
  }

  function shortLic(lic) {
    return lic === 'SIL OFL 1.1' ? 'OFL 1.1' : lic;
  }

  function getFavoriteSet() {
    try {
      const raw = localStorage.getItem(KEY_TEST_STATE);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed.favs) ? parsed.favs : []);
    } catch {
      return new Set();
    }
  }

  /* ------------------------------------------------------------------------
     Deduplicated Batched Google Fonts CSS2 Loader (exact valid weights!)
     ------------------------------------------------------------------------ */
  const requested = new Set();
  const queue = [];
  let flushTimer = null;

  function css2Param(font) {
    const enc = encodeURIComponent(font.family).replace(/%20/g, '+');
    const ws = Array.isArray(font.weights) && font.weights.length ? font.weights : [400];
    const pick = [ws.includes(400) ? 400 : ws[0], ...(ws.includes(600) ? [600] : []), ...(ws.includes(700) ? [700] : [])]
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => a - b);
    if (pick.length === 1 && pick[0] === 400) return `family=${enc}`;
    return `family=${enc}:wght@${pick.join(';')}`;
  }

  function flushQueue() {
    flushTimer = null;
    if (!queue.length || typeof document === 'undefined') return;
    const batch = queue.splice(0, 14);
    const params = batch.map((fam) => {
      const f = findFont(fam);
      return f ? css2Param(f) : `family=${encodeURIComponent(fam).replace(/%20/g, '+')}`;
    });
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
    link.onerror = () => {};
    document.head.appendChild(link);
    if (queue.length) {
      flushTimer = setTimeout(flushQueue, 110);
    }
  }

  function loadFont(family, immediate = false) {
    if (!family || requested.has(family) || !findFont(family)) return;
    requested.add(family);
    queue.push(family);
    if (immediate) {
      clearTimeout(flushTimer);
      flushTimer = setTimeout(flushQueue, 10);
    } else if (!flushTimer) {
      flushTimer = setTimeout(flushQueue, 70);
    }
  }

  function loadBatch(families) {
    if (!Array.isArray(families)) return;
    families.forEach((fam) => loadFont(fam, false));
  }

  /* ------------------------------------------------------------------------
     Persistent Selections (shared across index, advent, font-test & /admin/)
     ------------------------------------------------------------------------ */
  function getSiteFonts() {
    try {
      const raw = localStorage.getItem(KEY_SITE);
      if (!raw) return { ...DEFAULTS, custom: false };
      const p = JSON.parse(raw);
      return {
        head: findFont(p.head) ? p.head : DEFAULTS.head,
        body: findFont(p.body) ? p.body : DEFAULTS.body,
        engrave: findFont(p.engrave) ? p.engrave : DEFAULTS.engrave,
        custom: true,
      };
    } catch {
      return { ...DEFAULTS, custom: false };
    }
  }

  function setSiteFonts(next) {
    const cur = getSiteFonts();
    const merged = {
      head: findFont(next.head) ? next.head : cur.head,
      body: findFont(next.body) ? next.body : cur.body,
      engrave: findFont(next.engrave) ? next.engrave : cur.engrave,
    };
    try {
      localStorage.setItem(KEY_SITE, JSON.stringify(merged));
      localStorage.setItem(KEY_ENGRAVE, merged.engrave);
    } catch {}
    applySavedSiteFonts();
    window.dispatchEvent(new CustomEvent('j3d-font-changed', { detail: { type: 'site', ...merged } }));
    return merged;
  }

  function resetSiteFonts() {
    try {
      localStorage.removeItem(KEY_SITE);
      localStorage.setItem(KEY_ENGRAVE, DEFAULTS.engrave);
    } catch {}
    document.documentElement.style.removeProperty('--site-display-font');
    document.documentElement.style.removeProperty('--site-body-font');
    window.dispatchEvent(new CustomEvent('j3d-font-changed', { detail: { type: 'reset', ...DEFAULTS } }));
  }

  function applySavedSiteFonts() {
    const cfg = getSiteFonts();
    if (!cfg.custom) return cfg;
    const hf = findFont(cfg.head);
    const bf = findFont(cfg.body);
    if (hf) {
      loadFont(hf.family, true);
      document.documentElement.style.setProperty('--site-display-font', fontStack(hf));
    }
    if (bf) {
      loadFont(bf.family, true);
      document.documentElement.style.setProperty('--site-body-font', fontStack(bf));
    }
    return cfg;
  }

  function getSelectedEngraveFont() {
    try {
      const saved = localStorage.getItem(KEY_ENGRAVE);
      if (saved && findFont(saved)) return saved;
    } catch {}
    return getSiteFonts().engrave || DEFAULTS.engrave;
  }

  function setSelectedEngraveFont(family) {
    if (!findFont(family)) return getSelectedEngraveFont();
    try {
      localStorage.setItem(KEY_ENGRAVE, family);
    } catch {}
    loadFont(family, true);
    window.dispatchEvent(new CustomEvent('j3d-font-changed', { detail: { type: 'engrave', family } }));
    return family;
  }

  /* ------------------------------------------------------------------------
     Populate native <select> with ALL 1.367+ free fonts grouped by category
     ------------------------------------------------------------------------ */
  function populateSelect(selectEl, selectedFamily, opts = {}) {
    if (!selectEl) return;
    const fonts = getFonts();
    const totalStr = fmtNum(fonts.length);
    const allowEmpty = Boolean(opts.allowEmpty);
    const emptyLabel = opts.emptyLabel || `— Optional: Wunsch-Schrift wählen (${totalStr} freie Fonts) —`;

    const frag = document.createDocumentFragment();
    if (allowEmpty) {
      const opt0 = document.createElement('option');
      opt0.value = '';
      opt0.textContent = emptyLabel;
      frag.appendChild(opt0);
    }

    CAT_ORDER.forEach((catId) => {
      const list = fonts.filter((f) => f.cat === catId);
      if (!list.length) return;
      const og = document.createElement('optgroup');
      og.label = `${CAT_LABELS[catId] || catId} (${fmtNum(list.length)} · FREE)`;
      list.forEach((f) => {
        const o = document.createElement('option');
        o.value = f.family;
        const p3 = f.print3d === 'top' ? ' · ★ Top 3D' : '';
        o.textContent = `${String(f.id).padStart(4, '0')} · ${f.family} (FREE · ${shortLic(f.lic)}${p3})`;
        if (f.family === selectedFamily) o.selected = true;
        og.appendChild(o);
      });
      frag.appendChild(og);
    });

    selectEl.innerHTML = '';
    selectEl.appendChild(frag);
    if (selectedFamily && findFont(selectedFamily)) {
      selectEl.value = selectedFamily;
    } else if (allowEmpty) {
      selectEl.value = '';
    }
  }

  /* ------------------------------------------------------------------------
     Visual 1.367+ Free Fonts Picker Modal (paginated + infinite scroll!)
     ------------------------------------------------------------------------ */
  let modalEl = null;
  let modalObserver = null;
  let currentCallback = null;
  let modalFiltered = [];
  let modalRendered = 0;

  let modalState = {
    activeFamily: '',
    previewText: 'Jenny’s · Edition 2026',
    cat: 'all',
    lic: 'all',
    query: '',
  };

  function getFontTestHref() {
    return window.location.pathname.includes('/admin') ? '../font-test.html' : './font-test.html';
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    const fonts = getFonts();
    const totalStr = fmtNum(fonts.length);
    const oflN = fonts.filter((f) => f.lic === 'SIL OFL 1.1').length;
    const apN = fonts.filter((f) => f.lic === 'Apache 2.0').length;
    const ubN = fonts.filter((f) => f.lic === 'Ubuntu 1.0').length;

    const wrap = document.createElement('div');
    wrap.className = 'ffp-backdrop';
    wrap.id = 'ffp-modal-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'ffp-modal-title');
    wrap.hidden = true;

    wrap.innerHTML = `
      <div class="ffp-dialog">
        <div class="ffp-head">
          <div>
            <h2 id="ffp-modal-title">Alle ${totalStr} freien Schriften auswählen</h2>
            <p id="ffp-modal-sub">100&nbsp;% kostenlos &amp; gewerblich nutzbar (SIL OFL 1.1, Apache 2.0, Ubuntu 1.0) · Alle ÄÖÜäöüß€ geprüft</p>
          </div>
          <button type="button" class="ffp-close" id="ffp-modal-close" aria-label="Schriften-Auswahl schließen">✕</button>
        </div>

        <div class="ffp-toolbar">
          <div class="ffp-inputs">
            <input type="search" id="ffp-search" class="ffp-input" placeholder="Schrift suchen (z. B. Pacifico, Hochzeit, Rund, Stencil)…" aria-label="Alle ${totalStr} freien Schriften durchsuchen" autocomplete="off" />
            <input type="text" id="ffp-sample-in" class="ffp-input" placeholder="Eigenen Vorschautext testen…" aria-label="Vorschautext für Schriften" autocomplete="off" />
            <select id="ffp-lic-filter" class="ffp-lic-select" aria-label="Nach kostenloser Lizenz filtern">
              <option value="all">Alle Free-Lizenzen (${totalStr})</option>
              <option value="SIL OFL 1.1">FREE · SIL OFL 1.1 (${fmtNum(oflN)})</option>
              <option value="Apache 2.0">FREE · Apache 2.0 (${apN})</option>
              <option value="Ubuntu 1.0">FREE · Ubuntu 1.0 (${ubN})</option>
            </select>
          </div>
          <div class="ffp-cats" id="ffp-cats" role="tablist" aria-label="Schriftkategorien"></div>
          <div class="ffp-status-row">
            <span id="ffp-count-label">Zeige ${totalStr} von ${totalStr} freien Schriften</span>
            <a href="${esc(getFontTestHref())}" target="_blank" rel="noopener">Großes ${totalStr}-Font-Labor öffnen ↗</a>
          </div>
        </div>

        <div class="ffp-body" id="ffp-body">
          <div class="ffp-grid" id="ffp-grid"></div>
          <div id="ffp-more-bar" style="display:flex;justify-content:center;gap:0.5rem;flex-wrap:wrap;margin-top:0.9rem;" hidden>
            <button type="button" class="ffp-browse-btn" id="ffp-more-btn">+60 weitere laden</button>
            <button type="button" class="ffp-cat-btn" id="ffp-more-all-btn">Alle anzeigen</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);
    modalEl = wrap;

    const bodyEl = wrap.querySelector('#ffp-body');
    if ('IntersectionObserver' in window) {
      modalObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              const fam = en.target.getAttribute('data-ffp-fam');
              if (fam) loadFont(fam, false);
              modalObserver.unobserve(en.target);
            }
          });
        },
        { root: bodyEl, rootMargin: '260px 0px' }
      );
    }

    bodyEl.addEventListener(
      'scroll',
      () => {
        if (modalRendered < modalFiltered.length && bodyEl.scrollTop + bodyEl.clientHeight >= bodyEl.scrollHeight - 280) {
          appendModalCards(MODAL_PAGE);
        }
      },
      { passive: true }
    );

    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) closePickerModal();
    });
    wrap.querySelector('#ffp-modal-close').addEventListener('click', closePickerModal);
    wrap.querySelector('#ffp-more-btn').addEventListener('click', () => appendModalCards(60));
    wrap.querySelector('#ffp-more-all-btn').addEventListener('click', () => appendModalCards(modalFiltered.length));

    let sTimer = null;
    wrap.querySelector('#ffp-search').addEventListener('input', (e) => {
      clearTimeout(sTimer);
      sTimer = setTimeout(() => {
        modalState.query = e.target.value;
        renderModalGrid();
      }, 70);
    });

    wrap.querySelector('#ffp-sample-in').addEventListener('input', (e) => {
      modalState.previewText = e.target.value;
      const txt = modalState.previewText.trim() || 'Jenny’s · ÄÖÜß';
      wrap.querySelectorAll('.ffp-card__sample').forEach((el) => {
        el.textContent = txt;
      });
    });

    wrap.querySelector('#ffp-lic-filter').addEventListener('change', (e) => {
      modalState.lic = e.target.value;
      renderModalGrid();
    });

    wrap.querySelector('#ffp-cats').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ffp-cat]');
      if (!btn) return;
      modalState.cat = btn.getAttribute('data-ffp-cat');
      renderModalCats();
      renderModalGrid();
    });

    wrap.querySelector('#ffp-grid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-ffp-fam]');
      if (!card) return;
      const fam = card.getAttribute('data-ffp-fam');
      const f = findFont(fam);
      if (!f) return;
      loadFont(f.family, true);
      if (typeof currentCallback === 'function') {
        currentCallback(f);
      }
      closePickerModal();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.hidden) {
        closePickerModal();
      }
    });

    return modalEl;
  }

  function renderModalCats() {
    if (!modalEl) return;
    const fonts = getFonts();
    const favs = getFavoriteSet();
    const topN = fonts.filter((f) => f.print3d === 'top').length;
    const curN = fonts.filter((f) => f.curated).length;
    const defs = [
      { id: 'all', label: `Alle (${fmtNum(fonts.length)})` },
      ...(curN ? [{ id: 'curated', label: `★ Top ${curN}` }] : []),
      { id: 'top', label: `Top 3D (${fmtNum(topN)})` },
      ...(favs.size ? [{ id: 'favs', label: `♥ Gemerkt (${fmtNum(favs.size)})` }] : []),
      ...CAT_ORDER.map((id) => ({
        id,
        label: `${CAT_LABELS[id].split(' ')[0]} (${fmtNum(fonts.filter((f) => f.cat === id).length)})`,
      })),
    ];
    modalEl.querySelector('#ffp-cats').innerHTML = defs
      .map(
        (d) =>
          `<button type="button" class="ffp-cat-btn${modalState.cat === d.id ? ' is-active' : ''}" role="tab" aria-selected="${modalState.cat === d.id}" data-ffp-cat="${esc(d.id)}">${esc(d.label)}</button>`
      )
      .join('');
  }

  function buildModalCardHtml(f, sample) {
    const isSel = f.family === modalState.activeFamily;
    const p3Tag =
      f.print3d === 'top'
        ? `<span class="ffp-pill ffp-pill--top">Top 3D</span>`
        : `<span class="ffp-pill ffp-pill--soft">ab ${f.minMm} mm</span>`;
    const w = Array.isArray(f.weights) && f.weights.includes(400) ? 400 : (f.weights?.[0] || 400);
    return `
      <button type="button" class="ffp-card${isSel ? ' is-selected' : ''}" data-ffp-fam="${esc(f.family)}">
        <div class="ffp-card__top">
          <span class="ffp-card__title"><span class="ffp-card__num">#${String(f.id).padStart(4, '0')}</span>${isSel ? '✓ ' : ''}${esc(f.family)}</span>
          ${p3Tag}
        </div>
        <div class="ffp-card__sample" style="font-family:${esc(fontStack(f))};font-weight:${w};${f.allCaps ? 'text-transform:uppercase;' : ''}">${esc(sample)}</div>
        <div class="ffp-card__foot">
          <span class="ffp-pill ffp-pill--free">FREE · ${esc(shortLic(f.lic))}</span>
          <span>${f.connected ? 'Verbunden · ' : ''}ab ${f.minMm} mm</span>
        </div>
      </button>`;
  }

  function updateModalMoreBar() {
    if (!modalEl) return;
    const bar = modalEl.querySelector('#ffp-more-bar');
    const btn = modalEl.querySelector('#ffp-more-btn');
    const allBtn = modalEl.querySelector('#ffp-more-all-btn');
    const rem = modalFiltered.length - modalRendered;
    if (rem <= 0) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    btn.textContent = `+${Math.min(60, rem)} weitere zeigen (${fmtNum(rem)} übrig)`;
    allBtn.textContent = `Alle ${fmtNum(modalFiltered.length)} zeigen`;
  }

  function appendModalCards(count) {
    if (!modalEl) return;
    const grid = modalEl.querySelector('#ffp-grid');
    const start = modalRendered;
    const end = Math.min(modalFiltered.length, start + count);
    if (start >= end) {
      updateModalMoreBar();
      return;
    }
    const sample = modalState.previewText.trim() || 'Jenny’s · ÄÖÜß';
    const tmp = document.createElement('div');
    let html = '';
    for (let i = start; i < end; i++) {
      html += buildModalCardHtml(modalFiltered[i], sample);
    }
    tmp.innerHTML = html;
    const frag = document.createDocumentFragment();
    const addedCards = Array.from(tmp.children);
    addedCards.forEach((el, idx) => {
      frag.appendChild(el);
      const fam = el.getAttribute('data-ffp-fam');
      if (idx < 15) loadFont(fam, true);
      else if (modalObserver) modalObserver.observe(el);
      else loadFont(fam, false);
    });
    grid.appendChild(frag);
    modalRendered = end;
    updateModalMoreBar();
  }

  function renderModalGrid() {
    if (!modalEl) return;
    const fonts = getFonts();
    const favs = getFavoriteSet();
    const q = modalState.query.trim().toLowerCase();
    modalFiltered = fonts.filter((f) => {
      if (modalState.cat === 'curated' && !f.curated) return false;
      if (modalState.cat === 'top' && f.print3d !== 'top') return false;
      if (modalState.cat === 'favs' && !favs.has(f.family)) return false;
      if (!['all', 'curated', 'top', 'favs'].includes(modalState.cat) && f.cat !== modalState.cat) return false;
      if (modalState.lic !== 'all' && f.lic !== modalState.lic) return false;
      if (q) {
        const hay = `${f.family} ${f.designer} ${f.cat} ${f.lic} ${f.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    modalEl.querySelector('#ffp-count-label').textContent =
      `Zeige ${fmtNum(modalFiltered.length)} von ${fmtNum(fonts.length)} freien Schriften · Alle 100 % kostenlos (gewerblich nutzbar)`;

    const grid = modalEl.querySelector('#ffp-grid');
    if (modalObserver) modalObserver.disconnect();
    grid.innerHTML = '';
    modalRendered = 0;

    if (!modalFiltered.length) {
      grid.innerHTML = `<div class="ffp-empty" style="grid-column:1/-1;">Keine freie Schriftart passt zu dieser Suche.</div>`;
      modalEl.querySelector('#ffp-more-bar').hidden = true;
      return;
    }

    appendModalCards(MODAL_PAGE);
    modalEl.querySelector('#ffp-body').scrollTop = 0;
  }

  function openPickerModal(opts = {}) {
    const el = ensureModal();
    const totalStr = fmtNum(getFonts().length);
    if (opts.adminTheme) el.classList.add('ffp-theme-admin');
    else el.classList.remove('ffp-theme-admin');

    modalState.activeFamily = opts.activeFamily || '';
    modalState.previewText = opts.previewText || 'Jenny’s · Edition 2026';
    modalState.query = '';
    modalState.cat = opts.initialCat || 'all';
    modalState.lic = 'all';
    currentCallback = opts.onSelect || null;

    el.querySelector('#ffp-modal-title').textContent = opts.title || `Alle ${totalStr} freien Schriften auswählen`;
    if (opts.subtitle) el.querySelector('#ffp-modal-sub').textContent = opts.subtitle;

    el.querySelector('#ffp-search').value = '';
    el.querySelector('#ffp-sample-in').value = modalState.previewText;
    el.querySelector('#ffp-lic-filter').value = 'all';

    renderModalCats();
    renderModalGrid();
    el.hidden = false;
    setTimeout(() => el.querySelector('#ffp-search')?.focus(), 40);
  }

  function closePickerModal() {
    if (!modalEl) return;
    modalEl.hidden = true;
    currentCallback = null;
  }

  /* ------------------------------------------------------------------------
     Mount a Compact Reusable Control (<select> + "Alle 1.367" Modal Button)
     ------------------------------------------------------------------------ */
  function mountControl(containerEl, opts = {}) {
    const fonts = getFonts();
    if (!containerEl || !fonts.length) return null;
    const totalStr = fmtNum(fonts.length);
    const allowEmpty = Boolean(opts.allowEmpty);
    const showMiniPreview = Boolean(opts.showMiniPreview);
    const idPrefix = opts.id || `ffp-${Math.random().toString(36).slice(2, 8)}`;
    const compact = Boolean(opts.compact);
    let current = opts.value !== undefined ? opts.value : (allowEmpty ? '' : getSelectedEngraveFont());

    containerEl.innerHTML = `
      <div class="ffp-control${compact ? ' ffp-control--compact' : ''}${opts.adminTheme ? ' ffp-theme-admin' : ''}">
        <div class="ffp-row">
          <select id="${esc(idPrefix)}" class="ffp-select" aria-label="${esc(opts.ariaLabel || `Schriftart aus ${totalStr} freien Fonts wählen`)}"></select>
          <button type="button" class="ffp-browse-btn" id="${esc(idPrefix)}-btn" title="Alle ${totalStr} kostenlosen Schriften mit Live-Vorschau durchsuchen">
            Aa · Alle ${totalStr}
          </button>
        </div>
        ${showMiniPreview ? `<div class="ffp-mini-preview" id="${esc(idPrefix)}-prev"></div>` : ''}
        <div class="ffp-meta" id="${esc(idPrefix)}-meta"></div>
      </div>
    `;

    const sel = containerEl.querySelector(`#${idPrefix}`);
    const btn = containerEl.querySelector(`#${idPrefix}-btn`);
    const meta = containerEl.querySelector(`#${idPrefix}-meta`);
    const prev = showMiniPreview ? containerEl.querySelector(`#${idPrefix}-prev`) : null;

    populateSelect(sel, current, { allowEmpty, emptyLabel: opts.emptyLabel });

    function updateVisual(fam) {
      current = fam || '';
      sel.value = current;
      const f = findFont(current);
      if (f) {
        loadFont(f.family, true);
        meta.innerHTML = `
          <span class="ffp-meta__badges">
            <span class="ffp-pill ffp-pill--free">FREE · ${esc(f.lic)}</span>
            ${f.print3d === 'top' ? '<span class="ffp-pill ffp-pill--top">★ Top 3D</span>' : `<span class="ffp-pill ffp-pill--soft">ab ${f.minMm} mm</span>`}
            <span>✓ ÄÖÜäöüß€</span>
          </span>
          <span>${esc(CAT_LABELS[f.cat] || f.cat)}</span>
        `;
        if (prev) {
          const sampleTxt = (typeof opts.getPreviewText === 'function' ? opts.getPreviewText() : opts.previewText) || 'Für Anna · 2026';
          prev.hidden = false;
          prev.style.fontFamily = fontStack(f);
          prev.style.textTransform = f.allCaps ? 'uppercase' : 'none';
          prev.textContent = sampleTxt;
        }
      } else {
        meta.innerHTML = `<span class="ffp-meta__badges"><span class="ffp-pill ffp-pill--free">${totalStr} FREE Fonts</span><span>OFL 1.1 · Apache 2.0 · Ubuntu 1.0</span></span>`;
        if (prev) prev.hidden = true;
      }
    }

    updateVisual(current);

    sel.addEventListener('change', () => {
      updateVisual(sel.value);
      if (typeof opts.onChange === 'function') opts.onChange(findFont(sel.value), sel.value);
    });

    btn.addEventListener('click', () => {
      const pTxt = (typeof opts.getPreviewText === 'function' ? opts.getPreviewText() : opts.previewText) || 'Jenny’s · Edition 2026';
      openPickerModal({
        activeFamily: current,
        previewText: pTxt,
        title: opts.modalTitle || `Alle ${totalStr} freien Schriften auswählen`,
        subtitle: opts.modalSubtitle || '100 % kostenlos & gewerblich nutzbar (SIL OFL 1.1 / Apache 2.0 / Ubuntu 1.0) · ÄÖÜäöüß€ geprüft',
        adminTheme: Boolean(opts.adminTheme),
        onSelect: (font) => {
          updateVisual(font.family);
          if (typeof opts.onChange === 'function') opts.onChange(font, font.family);
        },
      });
    });

    return {
      getValue: () => current,
      getFont: () => findFont(current),
      setValue: (fam, silent = true) => {
        updateVisual(fam);
        if (!silent && typeof opts.onChange === 'function') opts.onChange(findFont(fam), fam || '');
      },
      refreshPreview: () => updateVisual(current),
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => applySavedSiteFonts());
  } else {
    applySavedSiteFonts();
  }

  window.J3DFreeFonts = {
    DEFAULTS,
    CAT_LABELS,
    getFonts,
    findFont,
    fontStack,
    loadFont,
    loadBatch,
    populateSelect,
    openPickerModal,
    closePickerModal,
    mountControl,
    getSelectedEngraveFont,
    setSelectedEngraveFont,
    getSiteFonts,
    setSiteFonts,
    resetSiteFonts,
    applySavedSiteFonts,
  };
})();
