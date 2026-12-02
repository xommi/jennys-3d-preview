/* ==========================================================================
   Jenny's 3D Druckparadies — Testseite 2 Gallery Controller (Designs 41–80)
   Light Mode: Gold · Pure/Pearl White · Magenta | Dark Mode: Carbon Black
   ========================================================================== */

(() => {
  'use strict';

  const DESIGNS = window.JENNYS_DESIGNS_V2 || [];
  const MODE_KEY = 'jennys3d_v2_mode_v1';
  const FAV_KEY = 'jennys3d_v2_favs_v1';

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

  /* Light (Gold) / Dark (Carbon) Mode Sync */
  const lightBtn = document.getElementById('mode-light-btn');
  const darkBtn = document.getElementById('mode-dark-btn');

  function setMode(mode, silent = false) {
    document.documentElement.setAttribute('data-mode', mode);
    lightBtn.setAttribute('aria-pressed', String(mode === 'light'));
    darkBtn.setAttribute('aria-pressed', String(mode === 'dark'));
    try { localStorage.setItem(MODE_KEY, mode); } catch {}
    if (!silent) showToast(mode === 'light' ? 'Light Mode · Champagne Gold, Weiß & Magenta' : 'Dark Mode · Carbon Black & Gold');
  }

  let initMode = 'light';
  try { initMode = localStorage.getItem(MODE_KEY) || 'light'; } catch {}
  setMode(initMode, true);

  lightBtn.addEventListener('click', () => setMode('light'));
  darkBtn.addEventListener('click', () => setMode('dark'));

  /* Persistent Favorites for Testseite 2 */
  let favs = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    if (Array.isArray(raw)) favs = new Set(raw);
  } catch {}
  function saveFavs() { try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch {} }

  /* Bespoke Mini Website Preview Markup matching each V2 Liquid Glass Architecture */
  function buildMiniCanvas(d) {
    const isDarkCard = d.defaultMode === 'dark';

    if (d.heroStyle === 'v2-bento-gold' || d.heroStyle === 'v2-bento-magenta' || d.heroStyle === 'v2-masterpiece-80') {
      const topChip = d.heroStyle === 'v2-bento-magenta' ? 'is-mag' : (isDarkCard ? 'is-carb' : 'is-gold');
      const botChip = d.heroStyle === 'v2-bento-magenta' ? 'is-gold' : 'is-mag';
      return `
        <div class="mini-v2-bento">
          <img src="${d.heroImage}" alt="${d.name}" />
          <div class="mini-v2-side">
            <div class="mini-v2-chip ${topChip}"><span>0.08 mm</span><strong>${d.id} · Bento</strong></div>
            <div class="mini-v2-chip ${botChip}"><span>Shop 2026</span><strong>${d.ctaPrimary}</strong></div>
          </div>
        </div>`;
    }

    if (d.heroStyle === 'v2-arch-gold' || d.heroStyle === 'v2-arch-magenta') {
      return `
        <div class="mini-v2-arch">
          <div>
            <span style="font-family:'JetBrains Mono',monospace;font-size:0.55rem;color:var(--text-gold);display:block;">DESIGN ${d.id}</span>
            <h4 style="margin:0.2rem 0 0.45rem;font-family:'Cormorant Garamond',serif;font-size:1.08rem;line-height:1.08;">${d.name}</h4>
            <span style="display:inline-block;padding:0.2rem 0.52rem;border-radius:999px;background:var(--premium-magenta);color:#fff;font-size:0.58rem;font-weight:600;">${d.ctaPrimary}</span>
          </div>
          <div class="mini-v2-arch-img"><img src="${d.heroImage}" alt="${d.name}" /></div>
        </div>`;
    }

    if (d.heroStyle === 'v2-triptych') {
      return `
        <div class="mini-mosaic">
          <img src="./assets/liquid-glass-gold-hero.jpg" alt="${d.name}" />
          <img src="./assets/liquid-glass-magenta-couture.jpg" alt="" />
          <img src="./assets/product-lamp.jpg" alt="" />
        </div>`;
    }

    if (d.heroStyle === 'v2-gold-split' || d.heroStyle === 'v2-magenta-split' || d.heroStyle === 'v2-drop-gold' || d.heroStyle === 'v2-stl-gold' || d.heroStyle === 'carbon-tech' || d.heroStyle === 'live-printer-hero' || d.heroStyle === 'light-dimmer') {
      const bgStyle = d.heroStyle === 'v2-magenta-split'
        ? 'background:linear-gradient(145deg,#e0247a,#b8155e);color:#fff;'
        : (isDarkCard
          ? 'background:linear-gradient(145deg,#181a21,#0c0d11);color:#fff;'
          : 'background:linear-gradient(145deg,#dfbe78,#b48b3c);color:#fff;');
      return `
        <div class="mini-split">
          <div class="mini-split-left" style="${bgStyle}">
            <span style="font-size:0.55rem;letter-spacing:0.12em;text-transform:uppercase;opacity:0.9;">✦ ${d.groupLabel}</span>
            <h4 style="margin:0.22rem 0 0.38rem;font-family:'Cormorant Garamond',serif;font-size:1.1rem;line-height:1.08;">${d.name}</h4>
            <span style="display:inline-block;width:fit-content;padding:0.2rem 0.55rem;border-radius:999px;background:${d.heroStyle === 'v2-magenta-split' ? '#fff' : '#b8155e'};color:${d.heroStyle === 'v2-magenta-split' ? '#2a2216' : '#fff'};font-size:0.58rem;font-weight:600;">${d.ctaPrimary}</span>
          </div>
          <div class="mini-split-right"><img src="${d.heroImage}" alt="${d.name}" /></div>
        </div>`;
    }

    if (d.heroStyle === 'v2-halo-gold' || d.heroStyle === 'typo-poster' || d.heroStyle === 'v2-orbital-gold' || d.heroStyle === 'v2-deck-gold') {
      return `
        <img src="${d.heroImage}" alt="${d.name}" class="mini-bg" />
        <div class="mini-center-veil">
          <div>
            <span style="font-family:'JetBrains Mono',monospace;font-size:0.56rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--text-gold);">LIQUID GLASS · ${d.id}</span>
            <h4>${d.name}</h4>
            <span style="display:inline-block;margin-top:0.2rem;padding:0.22rem 0.65rem;border-radius:999px;background:var(--premium-magenta);color:#fff;font-size:0.6rem;font-weight:600;">${d.ctaPrimary}</span>
          </div>
        </div>
        ${d.navStyle === 'dock' ? '<div class="mini-dock-pill"><span>Start</span><span>Shop</span><span style="color:var(--premium-magenta);">3D</span><span>Entstehung</span></div>' : ''}`;
    }

    return `
      <img src="${d.heroImage}" alt="${d.name}" class="mini-bg" />
      <div class="mini-overlay-lens">
        <span style="font-family:'JetBrains Mono',monospace;font-size:0.55rem;letter-spacing:0.12em;color:var(--text-gold);text-transform:uppercase;">${d.groupLabel}</span>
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
      const url = `./site-v2.html?id=${d.id}`;
      return `
        <article class="site-card glass ${isFav ? 'is-starred' : ''} ${show ? '' : 'is-hidden'}" data-id="${d.id}">
          <a href="${url}" class="mini-browser" aria-label="Webseite ${d.id} ${d.name} öffnen">
            <div class="mini-chrome">
              <span class="mini-dots"><i></i><i></i><i></i></span>
              <span>jennys-3d.de/liquid-${d.id}</span>
              <span>${d.defaultMode === 'dark' ? '☾ Carbon Dark' : '☀ Gold Light'}</span>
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
                  <div class="card-kicker"><b>Design #${d.id}</b> · ${d.groupLabel}</div>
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
          showToast(`Design #${id} aus Favoriten entfernt`);
        } else {
          favs.add(id);
          showToast(`Design #${id} als Favorit gemerkt`);
        }
        saveFavs();
        syncFavUI();
      });
    });
  }

  function syncFavUI() {
    favBadge.textContent = String(favs.size);
    if (favs.size === 0) {
      favList.innerHTML = `<div class="fav-row" style="justify-content:center;color:var(--text-muted);padding:1.3rem;">Noch kein Design gemerkt — klicke auf „♡ Merken“.</div>`;
    } else {
      favList.innerHTML = [...favs].sort().map((id) => {
        const d = DESIGNS.find((x) => x.id === id);
        return `
          <div class="fav-row">
            <div><span class="mono" style="color:var(--text-gold);margin-right:0.4rem;">#${id}</span><strong>${d ? d.name : id}</strong></div>
            <div style="display:flex;gap:0.35rem;">
              <a href="./site-v2.html?id=${id}" class="btn-star" style="text-decoration:none;">Öffnen</a>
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
    if (!favs.size) return showToast('Bitte merke dir zuerst mindestens ein Design.');
    const lines = [...favs].sort().map((id) => {
      const d = DESIGNS.find((x) => x.id === id);
      return `- Design #${id}: ${d ? d.name : ''}`;
    });
    const txt = `Jenny's 3D Druckparadies (Testseite 2) — Meine Favoriten:\n${lines.join('\n')}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast('Favoriten kopiert!'));
    } else {
      showToast(lines.join(', '));
    }
  });

  syncFavUI();
})();
