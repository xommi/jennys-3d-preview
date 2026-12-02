/* ==========================================================================
   Jenny's 3D Druckparadies — 20 Websites Overview Gallery Controller
   ========================================================================== */

(() => {
  'use strict';

  const DESIGNS = window.JENNYS_DESIGNS || [];
  const MODE_KEY = 'jennys3d_mode_v3';
  const FAV_KEY = 'jennys3d_site_favs_v3';

  const grid = document.getElementById('sites-grid');
  const filterCount = document.getElementById('filter-count');
  const favBadge = document.getElementById('fav-count-badge');
  const favList = document.getElementById('fav-list');
  const favDrawer = document.getElementById('fav-drawer');
  const favBackdrop = document.getElementById('fav-backdrop');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2300);
  }

  /* Light / Dark Mode Sync */
  const lightBtn = document.getElementById('mode-light-btn');
  const darkBtn = document.getElementById('mode-dark-btn');

  function setMode(mode, silent = false) {
    document.documentElement.setAttribute('data-mode', mode);
    lightBtn.setAttribute('aria-pressed', String(mode === 'light'));
    darkBtn.setAttribute('aria-pressed', String(mode === 'dark'));
    try { localStorage.setItem(MODE_KEY, mode); } catch {}
    if (!silent) showToast(mode === 'light' ? 'Light Mode (Pure & Pearl White)' : 'Dark Mode (Carbon Black)');
  }

  let initMode = 'light';
  try { initMode = localStorage.getItem(MODE_KEY) || 'light'; } catch {}
  setMode(initMode, true);

  lightBtn.addEventListener('click', () => setMode('light'));
  darkBtn.addEventListener('click', () => setMode('dark'));

  /* Favorites */
  let favs = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    if (Array.isArray(raw)) favs = new Set(raw);
  } catch {}

  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch {}
  }

  /* Bespoke Mini Website Preview Markup matching each Website's Real Layout */
  function buildMiniCanvas(d) {
    if (d.heroStyle === 'mosaic-3') {
      return `
        <div class="mini-mosaic">
          <img src="./assets/atelier-showroom.jpg" alt="${d.name}" />
          <img src="./assets/product-lamp.jpg" alt="" />
          <img src="./assets/product-carbon.jpg" alt="" />
        </div>`;
    }
    if (d.heroStyle === 'sidebar-gallery') {
      return `
        <div class="mini-sidebar-layout">
          <div class="mini-rail">
            <strong style="font-family:'Cormorant Garamond',serif;font-size:0.85rem;">Jenny’s</strong>
            <div style="display:grid;gap:3px;opacity:0.7;"><span>Shop</span><span>3D-Lab</span><span>Atelier</span><span>Kontakt</span></div>
            <span style="color:var(--text-gold);">Light/Dark</span>
          </div>
          <div style="position:relative;overflow:hidden;">
            <img src="${d.heroImage}" alt="${d.name}" class="mini-bg" />
            <div class="mini-overlay-lens" style="max-width:78%;margin:0.9rem;">
              <h4 style="font-size:1.05rem;">${d.name}</h4>
              <span class="mini-cta">Entdecken</span>
            </div>
          </div>
        </div>`;
    }
    if (d.heroStyle === 'magenta-block' || d.heroStyle === 'split-50' || d.heroStyle === 'monolith' || d.heroStyle === 'collector-drop' || d.heroStyle === 'stl-hero' || d.heroStyle === 'split-lookbook') {
      const panelCls = d.heroStyle === 'magenta-block' ? 'is-magenta' : (d.defaultMode === 'dark' ? 'is-carbon' : '');
      return `
        <div class="mini-split">
          <div class="mini-split-left ${panelCls}">
            <span style="font-size:0.58rem;letter-spacing:0.12em;text-transform:uppercase;color:${panelCls === 'is-magenta' ? '#fff' : 'var(--champagne-gold)'};">Design ${d.id}</span>
            <h4 style="margin:0.25rem 0 0.4rem;font-family:'Cormorant Garamond',serif;font-size:1.15rem;line-height:1.08;">${d.name}</h4>
            <span style="display:inline-block;width:fit-content;padding:0.22rem 0.55rem;border-radius:999px;background:${panelCls === 'is-magenta' ? '#fff' : 'var(--premium-magenta)'};color:${panelCls === 'is-magenta' ? '#111215' : '#fff'};font-size:0.6rem;font-weight:600;">${d.ctaPrimary}</span>
          </div>
          <div class="mini-split-right"><img src="${d.heroImage}" alt="${d.name}" /></div>
        </div>`;
    }
    if (d.heroStyle === 'couture-center' || d.heroStyle === 'typo-poster' || d.heroStyle === 'centered-halo') {
      return `
        <img src="${d.heroImage}" alt="${d.name}" class="mini-bg" />
        <div class="mini-center-veil">
          <div>
            <span style="font-family:'JetBrains Mono',monospace;font-size:0.58rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--text-gold);">JENNY’S 3D · ${d.id}</span>
            <h4>${d.name}</h4>
            <span style="display:inline-block;margin-top:0.2rem;padding:0.22rem 0.65rem;border-radius:999px;background:var(--premium-magenta);color:#fff;font-size:0.62rem;font-weight:600;">${d.ctaPrimary}</span>
          </div>
        </div>
        ${d.navStyle === 'dock' ? '<div class="mini-dock-pill"><span>Start</span><span>Shop</span><span style="color:var(--premium-magenta);">3D</span><span>Atelier</span></div>' : ''}`;
    }
    if (d.heroStyle === 'cad-reveal' || d.heroStyle === 'live-printer-hero' || d.heroStyle === 'flash-curtain' || d.heroStyle === 'light-dimmer' || d.heroStyle === 'carbon-tech' || d.heroStyle === 'flash-drop' || d.heroStyle === 'brutalist-flash') {
      const panelCls = d.heroStyle === 'brutalist-flash' ? 'is-magenta' : 'is-carbon';
      return `
        <div class="mini-split">
          <div class="mini-split-left ${panelCls}">
            <span style="font-size:0.56rem;letter-spacing:0.12em;text-transform:uppercase;color:${panelCls === 'is-magenta' ? '#fff' : 'var(--champagne-gold)'};">⚡ ${d.groupLabel}</span>
            <h4 style="margin:0.22rem 0 0.38rem;font-family:'Cormorant Garamond',serif;font-size:1.12rem;line-height:1.08;">${d.name}</h4>
            <span style="display:inline-block;width:fit-content;padding:0.2rem 0.55rem;border-radius:999px;background:${panelCls === 'is-magenta' ? '#fff' : 'var(--premium-magenta)'};color:${panelCls === 'is-magenta' ? '#111215' : '#fff'};font-size:0.58rem;font-weight:600;">${d.ctaPrimary}</span>
          </div>
          <div class="mini-split-right"><img src="${d.heroImage}" alt="${d.name}" /></div>
        </div>`;
    }
    return `
      <img src="${d.heroImage}" alt="${d.name}" class="mini-bg" />
      <div class="mini-overlay-lens">
        <span style="font-family:'JetBrains Mono',monospace;font-size:0.56rem;letter-spacing:0.12em;color:var(--text-gold);text-transform:uppercase;">${d.groupLabel}</span>
        <h4>${d.name}</h4>
        <span class="mini-cta">${d.ctaPrimary}</span>
      </div>`;
  }

  let activeGroup = 'all';

  function renderGrid() {
    let visible = 0;
    grid.innerHTML = DESIGNS.map((d) => {
      const isFav = favs.has(d.id);
      const show = activeGroup === 'all' || (activeGroup === 'favs' ? isFav : d.group === activeGroup);
      if (show) visible++;
      const url = `./site.html?id=${d.id}`;
      return `
        <article class="site-card glass ${isFav ? 'is-starred' : ''} ${show ? '' : 'is-hidden'}" data-id="${d.id}">
          <a href="${url}" class="mini-browser" aria-label="Webseite ${d.id} ${d.name} öffnen">
            <div class="mini-chrome">
              <span class="mini-dots"><i></i><i></i><i></i></span>
              <span>jennys-3d.de/design-${d.id}</span>
              <span>${d.defaultMode === 'dark' ? '☾ Dark-Start' : '☀ Light-Start'}</span>
            </div>
            <div class="mini-canvas">
              ${buildMiniCanvas(d)}
              <span class="mini-hover-pill">Vollbild ansehen ↗</span>
            </div>
          </a>

          <div class="card-body">
            <div>
              <div class="card-top">
                <div>
                  <div class="card-kicker"><b>Webseite ${d.id} / ${DESIGNS.length}</b> · ${d.groupLabel}</div>
                  <h2>${d.name}</h2>
                </div>
                <button type="button" class="btn-star" data-fav="${d.id}" aria-pressed="${isFav}">
                  ${isFav ? '♥ Favorit' : '♡ Merken'}
                </button>
              </div>
              <p class="card-note">${d.layoutNote}</p>
            </div>

            <div class="card-actions">
              <span class="card-font">${d.fontPair}</span>
              <a href="${url}" class="btn-open">Webseite öffnen →</a>
            </div>
          </div>
        </article>`;
    }).join('');

    filterCount.textContent = `${visible} von ${DESIGNS.length} Webseiten`;

    grid.querySelectorAll('[data-fav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-fav');
        if (favs.has(id)) {
          favs.delete(id);
          showToast(`Webseite #${id} aus Favoriten entfernt`);
        } else {
          favs.add(id);
          showToast(`Webseite #${id} als Favorit gemerkt`);
        }
        saveFavs();
        syncFavUI();
      });
    });
  }

  function syncFavUI() {
    favBadge.textContent = String(favs.size);
    if (favs.size === 0) {
      favList.innerHTML = `<div class="fav-row" style="justify-content:center;color:var(--text-muted);padding:1.3rem;">Noch keine Website gemerkt — klicke auf „♡ Merken“.</div>`;
    } else {
      favList.innerHTML = [...favs].sort().map((id) => {
        const d = DESIGNS.find((x) => x.id === id);
        return `
          <div class="fav-row">
            <div><span class="mono" style="color:var(--text-gold);margin-right:0.4rem;">#${id}</span><strong>${d ? d.name : id}</strong></div>
            <div style="display:flex;gap:0.35rem;">
              <a href="./site.html?id=${id}" class="btn-star" style="text-decoration:none;">Öffnen</a>
              <button type="button" class="btn-star" data-rm="${id}">✕</button>
            </div>
          </div>`;
      }).join('');
      favList.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => {
        favs.delete(b.getAttribute('data-rm'));
        saveFavs();
        syncFavUI();
      }));
    }
    renderGrid();
  }

  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      activeGroup = tab.getAttribute('data-group');
      renderGrid();
    });
  });

  function toggleDrawer(o) {
    favDrawer.classList.toggle('is-open', o);
    favBackdrop.classList.toggle('is-open', o);
  }
  document.getElementById('open-fav-btn').addEventListener('click', () => toggleDrawer(true));
  document.getElementById('close-fav-btn').addEventListener('click', () => toggleDrawer(false));
  favBackdrop.addEventListener('click', () => toggleDrawer(false));

  document.getElementById('copy-fav-btn').addEventListener('click', () => {
    if (!favs.size) return showToast('Bitte merke dir zuerst mindestens eine Website.');
    const lines = [...favs].sort().map((id) => {
      const d = DESIGNS.find((x) => x.id === id);
      return `- Webseite #${id}: ${d ? d.name : ''}`;
    });
    const txt = `Jenny's 3D Druckparadies — Meine Website-Favoriten:\n${lines.join('\n')}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast('Favoriten in die Zwischenablage kopiert!'));
    } else {
      showToast(lines.join(', '));
    }
  });

  syncFavUI();
})();
