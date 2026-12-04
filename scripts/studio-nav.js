/* ==========================================================================
   Jenny's 3D Druckparadies — Einheitliche 3+9 Flagship Navigation
   Gold-Promo-Band + Live-Produktsuche + Kategorie-Dropdowns (Desktop & Mobile)
   ========================================================================== */

(() => {
  'use strict';

  /* Unified Live Search Catalog (Startseite Bestsellers + Advent & 3D-Welt) */
  const SEARCH_ITEMS = [
    { id: 'j3d-designer-adv', name: '✦ 3D-Designer: Eigenen Adventskranz entwerfen', cat: 'J3D Studio · Live 3D', price: 'Kostenlos', img: './assets/advent-wreath.jpg', page: 'designer', url: './3d-designer.html?preset=adventskranz' },
    { id: 'j3d-designer-pro', name: '🛠 Jenny Profi-CAD Software (STL & Mehrfarb-.3MF)', cat: 'J3D Studio · Bambu Lab X2D', price: 'Studio', img: './assets/making-cad.jpg', page: 'designer', url: './3d-designer.html?preset=frei&mode=pro' },
    { id: 'j3d-designer-litho', name: '💡 Foto-Lithophan & Grafik-zu-3D Generator', cat: 'J3D Studio · Markenfrei', price: 'Live 3D', img: './assets/advent-tree-lantern.jpg', page: 'designer', url: './3d-designer.html?preset=leuchte' },
    { id: 'adv-kranz', name: 'Nordic Spiral Adventskranz (4-fach LED)', cat: 'Advent & Licht', price: '69,00 €', img: './assets/advent-wreath.jpg', page: 'advent', url: './advent-und-3d-welt.html#advent-kollektion' },
    { id: 'adv-kalender', name: 'Hexa-Pyramide Adventskalender (24 Boxen)', cat: 'Advent · Kalender & Tisch', price: '129,00 €', img: './assets/advent-calendar.jpg', page: 'advent', url: './advent-und-3d-welt.html#advent-kollektion' },
    { id: 'adv-tanne', name: 'Aurora Spiral-Leuchttanne (LED 2700K)', cat: 'Advent & Licht', price: '54,00 €', img: './assets/advent-tree-lantern.jpg', page: 'advent', url: './advent-und-3d-welt.html#advent-kollektion' },
    { id: 'adv-sterne', name: 'Kristall-Sternen-Set (6 Anhänger + Gravur)', cat: 'Advent · Gravur', price: '34,00 €', img: './assets/advent-stars-table.jpg', page: 'advent', url: './advent-und-3d-welt.html#advent-kollektion' },
    { id: 'adv-laterne', name: 'Winter-Frost LED-Laterne', cat: 'Advent & Licht', price: '49,00 €', img: './assets/winter-sculpture-snow.jpg', page: 'advent', url: './advent-und-3d-welt.html#advent-kollektion' },
    { id: 'adv-ringe', name: 'Fest-Tafel Serviettenringe (4er-Set)', cat: 'Advent · Tischdeko', price: '39,00 €', img: './assets/advent-stars-table.jpg', page: 'advent', url: './advent-und-3d-welt.html#advent-kollektion' },
    { id: 'lumiere-duo', name: 'Lumière Gold Plinth Duo', cat: 'Vasen & Skulpturen', price: '139,00 €', img: './assets/liquid-glass-gold-hero.jpg', page: 'home', url: './index.html#bestseller' },
    { id: 'couture-trio', name: 'Couture Glass Console Set', cat: 'Kunstobjekte', price: '219,00 €', img: './assets/liquid-glass-magenta-couture.jpg', page: 'home', url: './index.html#bestseller' },
    { id: 'aura-vase', name: 'Aura Spiral Vase (0,08 mm)', cat: 'Vasen & Skulpturen', price: '89,00 €', img: './assets/hero-sculpture.jpg', page: 'home', url: './index.html#bestseller' },
    { id: 'solis-lamp', name: 'Solis Pleat Tischleuchte (LED)', cat: 'Lichtobjekte', price: '149,00 €', img: './assets/product-lamp.jpg', page: 'home', url: './index.html#bestseller' },
    { id: 'velvet-ribbon', name: 'Velvet Ribbon N°01', cat: 'Kunstobjekte', price: '179,00 €', img: './assets/product-magenta.jpg', page: 'home', url: './index.html#bestseller' },
    { id: 'noir-bowl', name: 'Noir Cellular Bowl (Carbon PA-CF)', cat: 'Carbon Edition', price: '119,00 €', img: './assets/product-carbon.jpg', page: 'home', url: './index.html#bestseller' },
    { id: 'x2d-info', name: 'Bambu Lab X2D Dual-Nozzle & Material-Berater', cat: 'Technik & Möglichkeiten', price: 'Info', img: './assets/print-world-functional.jpg', page: 'advent', url: './advent-und-3d-welt.html#x2d-atelier' },
    { id: 'markenrecht-info', name: 'Markenrecht & Urheberrecht im 3D-Druck', cat: '100 % Rechtssicher', price: 'Info', img: './assets/atelier-materials.jpg', page: 'advent', url: './advent-und-3d-welt.html#markenrecht' },
  ];

  const headerEl = document.getElementById('studio-header');
  const navRoot = document.getElementById('studio-nav-rail') || headerEl;
  if (!headerEl && !navRoot) return;

  const currentPage = (headerEl || navRoot).getAttribute('data-nav-page') || 'home';

  /* ---------- Dropdown Menus (Menu 09 DNA) ---------- */
  function closeAllDropdowns() {
    navRoot.querySelectorAll('.sn-dd-pop.is-open').forEach((p) => p.classList.remove('is-open'));
    navRoot.querySelectorAll('.sn-dd-btn[aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

  navRoot.querySelectorAll('[data-sn-dd]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = document.getElementById(btn.getAttribute('data-sn-dd'));
      const wasOpen = pop?.classList.contains('is-open');
      closeAllDropdowns();
      closeSearchResults();
      if (pop && !wasOpen) {
        pop.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* Direct Category Filter Jump inside Dropdowns (on startseite.html / advent-und-3d-welt.html) */
  navRoot.querySelectorAll('[data-sn-filter-home]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const cat = el.getAttribute('data-sn-filter-home');
      const pill = document.querySelector(`#home-cat-pills [data-hcat="${cat}"]`);
      if (pill) {
        e.preventDefault();
        pill.click();
        closeAllDropdowns();
        document.getElementById('bestseller')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
  navRoot.querySelectorAll('[data-sn-filter-advent]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const cat = el.getAttribute('data-sn-filter-advent');
      const pill = document.querySelector(`#advent-cat-pills [data-acat="${cat}"]`);
      if (pill) {
        e.preventDefault();
        pill.click();
        closeAllDropdowns();
        document.getElementById('advent-kollektion')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ---------- Live Product & Topic Search (Menu 03 DNA) ---------- */
  const searchInp = document.getElementById('studio-live-search');
  const searchRes = document.getElementById('studio-search-results');

  function closeSearchResults() {
    searchRes?.classList.remove('is-open');
  }

  function renderSearch(query = '') {
    if (!searchRes) return;
    const q = query.trim().toLowerCase();
    const hits = SEARCH_ITEMS.filter((item) =>
      !q || item.name.toLowerCase().includes(q) || item.cat.toLowerCase().includes(q)
    );

    if (!hits.length) {
      searchRes.innerHTML = `<div class="sn-search-empty">Keine Treffer für „${query}“ — probiere z. B. <strong>Advent</strong>, <strong>Vase</strong>, <strong>Carbon</strong> oder <strong>X2D</strong>.</div>`;
    } else {
      searchRes.innerHTML = hits.slice(0, 6).map((item) => `
        <a href="${item.url}" class="sn-search-row" data-sr-id="${item.id}" data-sr-page="${item.page}">
          <img src="${item.img}" alt="${item.name}" />
          <div>
            <strong>${item.name}</strong>
            <small>${item.cat}</small>
          </div>
          <span class="mono sn-search-price">${item.price}</span>
        </a>`).join('');

      searchRes.querySelectorAll('.sn-search-row').forEach((row) => {
        row.addEventListener('click', (e) => {
          const itemId = row.getAttribute('data-sr-id');
          const itemPage = row.getAttribute('data-sr-page');
          if (itemPage === currentPage) {
            const qvEl = document.querySelector(`[data-qv-id="${itemId}"]`);
            if (qvEl) {
              e.preventDefault();
              closeSearchResults();
              document.getElementById('ph-search-modal')?.classList.remove('is-open');
              searchInp?.blur();
              qvEl.click();
              return;
            }
          }
          closeSearchResults();
          document.getElementById('ph-search-modal')?.classList.remove('is-open');
        });
      });
    }
    searchRes.classList.add('is-open');
  }

  if (searchInp && searchRes) {
    searchInp.addEventListener('focus', () => {
      closeAllDropdowns();
      renderSearch(searchInp.value);
    });
    searchInp.addEventListener('input', () => renderSearch(searchInp.value));
  }

  /* ---------- Live German Date + Time (with Seconds) & Christmas Countdown ---------- */
  const clockEl = document.getElementById('sn-live-clock');
  const xmasBadgeEl = document.getElementById('sn-xmas-days');
  const xmasFullEl = document.getElementById('xmas-countdown-full');

  const pad2 = (n) => String(n).padStart(2, '0');
  const WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  function updateClockAndCountdown() {
    const now = new Date();
    const dayName = WEEKDAYS[now.getDay()];
    const dateStr = `${pad2(now.getDate())}.${pad2(now.getMonth() + 1)}.${now.getFullYear()}`;
    const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

    if (clockEl) {
      clockEl.innerHTML = `<span class="sn-clock-day">${dayName}, </span>${dateStr} · <strong>${timeStr}</strong><span class="sn-clock-day"> Uhr</span>`;
    }

    // Target: Dec 24, 18:00 local time (rolls over cleanly after Dec 26)
    let targetYear = now.getFullYear();
    const dec26End = new Date(targetYear, 11, 26, 23, 59, 59);
    if (now > dec26End) targetYear += 1;
    const xmasTarget = new Date(targetYear, 11, 24, 18, 0, 0);
    const diffMs = xmasTarget.getTime() - now.getTime();

    if (diffMs <= 0) {
      if (xmasBadgeEl) xmasBadgeEl.textContent = '🎄 Frohe Weihnachten!';
      if (xmasFullEl) xmasFullEl.textContent = '🎄 Frohe Weihnachten aus Jenny’s 3D-Atelier!';
    } else {
      const totalSec = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSec / 86400);
      const hrs = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      if (xmasBadgeEl) {
        xmasBadgeEl.textContent = days === 0
          ? `🎄 Noch ${pad2(hrs)}:${pad2(mins)}:${pad2(secs)} bis Heiligabend`
          : `🎄 Noch ${days} ${days === 1 ? 'Tag' : 'Tage'} bis Weihnachten`;
      }
      if (xmasFullEl) {
        xmasFullEl.textContent = `${days} T · ${pad2(hrs)} Std · ${pad2(mins)} Min · ${pad2(secs)} Sek`;
      }
    }
  }
  updateClockAndCountdown();
  setInterval(updateClockAndCountdown, 1000);

  /* Mobile Accordion Sub-Groups inside #mobile-sheet */
  document.querySelectorAll('[data-mob-acc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.mob-acc-group')?.classList.toggle('is-open');
    });
  });

  /* Outside Click & Escape Cleanup */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#studio-header') && !e.target.closest('#studio-nav-rail')) {
      closeAllDropdowns();
    }
    if (!e.target.closest('#studio-header') && !e.target.closest('#ph-search-modal')) {
      closeSearchResults();
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      closeSearchResults();
      if (document.activeElement === searchInp) searchInp.blur();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && searchInp && !window.J3DOpenHeaderSearch) {
      e.preventDefault();
      searchInp.focus();
    }
  });
})();
