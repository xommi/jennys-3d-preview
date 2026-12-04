/* ==========================================================================
   Jenny's Gold Atelier — Panorama-Header Engine
   Auto Season Calendar (28.11.–26.12. Xmas, NYE, Winter, Spring, Summer, Autumn)
   60s Live Chrono Logo Ring · Mouse 3D Parallax · High-DPI Particle Canvas
   HTTPS-only Open-Meteo Erfurt Weather · Light (Gold) / Dark (Nacht-Atelier)
   Volle Breite / Große Kapsel Toggle · Spotlight Search Modal Integration
   ========================================================================== */

(() => {
  'use strict';

  const headerEl = document.getElementById('atelierHeader');
  if (!headerEl) return;

  const MODE_KEY = 'jennys3d_home_mode_v1';
  const SHAPE_KEY = 'jennys3d_header_shape_v1';

  /* --- 1. Automatic Season Calendar (28.11. – 26.12. = Weihnachten) --- */
  function detectSeasonFromDate(dateObj) {
    const m = dateObj.getMonth() + 1;
    const d = dateObj.getDate();
    if ((m === 11 && d >= 28) || (m === 12 && d <= 26)) return 'xmas';
    if ((m === 12 && d >= 29) || (m === 1 && d <= 2)) return 'nye';
    if (m === 12 || m === 1 || m === 2 || m === 11) return 'winter';
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    return 'autumn';
  }

  const SEASON_ORDER = ['auto', 'xmas', 'winter', 'nye', 'spring', 'summer', 'autumn'];

  const SEASONS = {
    xmas: {
      badge: 'Weihnachtszeit · 28.11.–26.12.',
      popLabel: '28.11.–26.12. Aktiv',
      particleType: 'xmas',
      fxMode: 'winter',
      vectors: `
        <svg class="ph-xmas-lights" viewBox="0 0 560 28" fill="none" aria-hidden="true">
          <path d="M0,2 Q140,22 280,2 T560,2" stroke="#8a6520" stroke-opacity="0.38" stroke-width="0.95"/>
          <circle cx="140" cy="12" r="2.8" fill="#fff7d6" class="ph-bulb-a"/>
          <circle cx="280" cy="4" r="2.8" fill="#ec4899" class="ph-bulb-b"/>
          <circle cx="420" cy="12" r="2.8" fill="#fff7d6" class="ph-bulb-a"/>
        </svg>
        <div class="ph-pendulum" aria-hidden="true">
          <svg viewBox="0 0 100 135" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1">
            <line x1="50" y1="0" x2="50" y2="36" stroke-dasharray="2 2"/>
            <polygon points="50,34 60,62 90,62 66,79 75,108 50,90 25,108 34,79 10,62 40,62" fill="rgba(255,250,230,0.22)"/>
            <line x1="50" y1="34" x2="50" y2="90"/><line x1="10" y1="62" x2="90" y2="62"/>
            <line x1="25" y1="108" x2="60" y2="62"/><line x1="75" y1="108" x2="40" y2="62"/>
            <circle cx="50" cy="72" r="3.5" fill="#c21863" stroke="none"/>
          </svg>
        </div>
        <div class="ph-xmas-tree ph-parallax-med" aria-hidden="true">
          <svg viewBox="0 0 120 140" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.05">
            <polygon points="60,8 63.5,17 73,17 65,22.5 68,31 60,26 52,31 55,22.5 47,17 56.5,17" fill="#c21863" stroke="none"/>
            <ellipse cx="60" cy="42" rx="11" ry="3.8"/>
            <ellipse cx="60" cy="56" rx="18" ry="5"/>
            <ellipse cx="60" cy="72" rx="25" ry="6.5"/>
            <ellipse cx="60" cy="90" rx="33" ry="8"/>
            <ellipse cx="60" cy="108" rx="41" ry="9.5" stroke="#c21863"/>
            <path d="M60,31 L19,108 M60,31 L101,108" stroke-dasharray="3 3" opacity="0.65"/>
          </svg>
        </div>`
    },
    winter: {
      badge: 'Winter-Atelier · Kristall',
      popLabel: 'Winter-Modus Aktiv',
      particleType: 'snow',
      fxMode: 'winter',
      vectors: `
        <div class="ph-season-emblem ph-parallax-med" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="100%" height="100%" class="ph-gyro-spin" fill="none" stroke="currentColor" stroke-width="1">
            <line x1="60" y1="10" x2="60" y2="110"/><line x1="17" y1="35" x2="103" y2="85"/><line x1="103" y1="35" x2="17" y2="85"/>
            <polygon points="60,28 88,44 88,76 60,92 32,76 32,44" stroke-dasharray="3 3"/>
            <polygon points="60,42 76,51 76,69 60,78 44,69 44,51" stroke="#c21863"/>
          </svg>
        </div>`
    },
    nye: {
      badge: 'Silvester · Gold-Edition',
      popLabel: 'Silvester-Glanz',
      particleType: 'sparks',
      fxMode: 'gold',
      vectors: `
        <div class="ph-season-emblem ph-parallax-med" aria-hidden="true">
          <svg viewBox="0 0 140 140" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1">
            <circle cx="70" cy="70" r="14" stroke="#c21863"/>
            <circle cx="70" cy="70" r="36" stroke-dasharray="2 5"/>
            <circle cx="70" cy="70" r="56" stroke-dasharray="1 7"/>
            <path d="M70,6 L70,26 M70,114 L70,134 M6,70 L26,70 M114,70 L134,70 M25,25 L40,40 M100,100 L115,115 M115,25 L100,40 M40,100 L25,115"/>
          </svg>
        </div>`
    },
    spring: {
      badge: 'Frühlings-Atelier · Vasen',
      popLabel: 'Frühlings-Edition',
      particleType: 'petals',
      fxMode: 'gold',
      vectors: `
        <div class="ph-season-emblem ph-season-emblem--spring ph-parallax-med" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="100%" height="100%" class="ph-gyro-spin" fill="none" stroke="currentColor" stroke-width="1">
            <circle cx="60" cy="36" r="22"/><circle cx="83" cy="52" r="22"/><circle cx="74" cy="79" r="22"/><circle cx="46" cy="79" r="22"/><circle cx="37" cy="52" r="22"/>
          </svg>
        </div>`
    },
    summer: {
      badge: 'Sommer-Atelier · Silk-Gold',
      popLabel: 'Sommer-Gold',
      particleType: 'gold',
      fxMode: 'gold',
      vectors: `
        <div class="ph-season-emblem ph-parallax-slow" style="top:-22px;width:152px;height:152px;" aria-hidden="true">
          <svg viewBox="0 0 140 140" width="100%" height="100%" class="ph-gyro-spin" fill="none" stroke="currentColor" stroke-width="1">
            <circle cx="70" cy="70" r="28"/><circle cx="70" cy="70" r="48" stroke-dasharray="4 4"/><circle cx="70" cy="70" r="64" stroke="#c21863" stroke-dasharray="2 6"/>
          </svg>
        </div>`
    },
    autumn: {
      badge: 'Herbst-Atelier · Bernstein',
      popLabel: 'Herbst-Edition',
      particleType: 'autumn',
      fxMode: 'gold',
      vectors: `
        <div class="ph-season-emblem ph-parallax-med" aria-hidden="true">
          <svg viewBox="0 0 140 120" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.1">
            <path d="M20,95 Q70,10 120,30 Q95,85 20,95 Z"/><path d="M20,95 L112,34" stroke="#c21863"/>
          </svg>
        </div>`
    }
  };

  const state = {
    seasonSel: 'auto',
    capsule: localStorage.getItem(SHAPE_KEY) === 'capsule',
    particles: true,
    weatherIdx: 0,
    liveWeather: { temp: 4, cond: 'Winterklar', hum: 44, icon: 'cloudSun' }
  };

  const weatherSims = [
    { key: 'live', label: 'Live Erfurt' },
    { key: 'snow', temp: -2, cond: 'Schneefall', hum: 48, icon: 'snow' },
    { key: 'clear', temp: 6, cond: 'Wintersonne', hum: 40, icon: 'sun' },
    { key: 'frost', temp: -5, cond: 'Frostklar', hum: 36, icon: 'snow' }
  ];

  /* Reuse site toast cleanly */
  const toastEl = document.getElementById('site-toast');
  let toastT = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-visible'), 2300);
  }

  /* --- 2. Crisp Vector Weather Icons --- */
  function weatherSVG(kind) {
    if (kind === 'snow') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="3.5" y1="7" x2="20.5" y2="17"/><line x1="20.5" y1="7" x2="3.5" y2="17"/></svg>';
    }
    if (kind === 'sun') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity="0.25"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="9" cy="9" r="3.5" fill="#f59e0b" fill-opacity="0.35"/><path d="M17.5 19H8a4 4 0 0 1-.4-7.98A5 5 0 0 1 17.2 10a3.5 3.5 0 0 1 .3 9z" fill="currentColor" fill-opacity="0.15"/></svg>';
  }

  function renderWeather() {
    const sim = weatherSims[state.weatherIdx];
    const w = sim.key === 'live' ? state.liveWeather : sim;
    const ico = document.getElementById('weatherMainSvg');
    const tmp = document.getElementById('weatherTempText');
    const cnd = document.getElementById('weatherCondText');
    const pTmp = document.getElementById('popTempLarge');
    const pSub = document.getElementById('popWeatherSub');
    if (ico) ico.innerHTML = weatherSVG(w.icon);
    if (tmp) tmp.textContent = `${w.temp}°C`;
    if (cnd) cnd.textContent = w.cond;
    if (pTmp) pTmp.textContent = `${w.temp}°C`;
    if (pSub) pSub.textContent = `${w.cond} · Luftfeuchte ${w.hum}%`;
  }

  /* HTTPS-only live Open-Meteo fetch (silent fallback on local HTTP sandbox) */
  function fetchErfurtWeather() {
    if (window.location.protocol !== 'https:' || typeof fetch !== 'function') return;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=50.9848&longitude=11.0299&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Europe%2FBerlin', {
      signal: ctrl ? ctrl.signal : undefined
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (timer) clearTimeout(timer);
        if (!d || !d.current || typeof d.current.temperature_2m !== 'number') return;
        const c = d.current.weather_code;
        let icon = 'cloudSun', cond = 'Winterklar';
        if (c <= 1) { icon = 'sun'; cond = 'Klar & Sonnig'; }
        else if (c >= 71 && c <= 86) { icon = 'snow'; cond = 'Schneefall'; }
        else if (c >= 51 && c <= 67) { icon = 'cloudSun'; cond = 'Leichter Regen'; }
        state.liveWeather = {
          temp: Math.round(d.current.temperature_2m),
          hum: Math.round(d.current.relative_humidity_2m || 44),
          cond,
          icon
        };
        renderWeather();
      })
      .catch(() => { if (timer) clearTimeout(timer); });
  }

  /* --- 3. Live Seconds Clock, Full German Date, ISO Week & 60s Chrono Logo --- */
  function getISOWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  function tickClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const cEl = document.getElementById('screen2ClockPill');
    const dEl = document.getElementById('screen2FullDate');
    const kEl = document.getElementById('screen2KwLabel');
    if (cEl) cEl.textContent = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    if (dEl) dEl.textContent = `${DAYS[now.getDay()]}, ${p(now.getDate())}. ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
    if (kEl) kEl.textContent = `KW ${p(getISOWeek(now))}`;

    const sec = now.getSeconds();
    const frac = sec / 60;
    const arc = document.getElementById('logoChronoArc');
    const dot = document.getElementById('logoChronoDot');
    if (arc) {
      arc.classList.toggle('is-wrap', sec === 0);
      arc.style.strokeDashoffset = (100 * (1 - frac)).toFixed(2);
      if (dot && typeof arc.getTotalLength === 'function') {
        const len = arc.getTotalLength();
        if (len > 0) {
          const pt = arc.getPointAtLength(len * frac);
          dot.setAttribute('cx', pt.x.toFixed(2));
          dot.setAttribute('cy', pt.y.toFixed(2));
        }
      }
    }
  }

  /* --- 4. Season Engine --- */
  function activeSeasonKey() {
    return state.seasonSel === 'auto' ? detectSeasonFromDate(new Date()) : state.seasonSel;
  }

  function applySeason(notify = false) {
    const key = activeSeasonKey();
    const cfg = SEASONS[key] || SEASONS.xmas;
    const badgeEl = document.getElementById('seasonBadgeText');
    const popEl = document.getElementById('popSeasonName');
    const mountEl = document.getElementById('seasonalVectorMount');
    if (badgeEl) badgeEl.textContent = cfg.badge;
    if (popEl) popEl.textContent = cfg.popLabel;
    if (mountEl) mountEl.innerHTML = cfg.vectors;

    const fxMode = state.particles ? cfg.fxMode : 'off';
    document.documentElement.setAttribute('data-season', fxMode);
    window.JennysWinterFX?.setMode(fxMode);

    if (notify) {
      const prefix = state.seasonSel === 'auto' ? 'Auto-Saison: ' : 'Jahres-Effekt: ';
      showToast(prefix + cfg.badge);
    }
  }

  /* --- 5. Theme (Champagner-Gold Light ↔ Nacht-Atelier Dark) --- */
  function applyTheme(mode, notify = false) {
    const clean = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-mode', clean);
    try { localStorage.setItem(MODE_KEY, clean); } catch (_) {}
    window.JennysWinterFX?.setDark(clean === 'dark');
    if (notify) {
      showToast(clean === 'dark'
        ? 'Nacht-Atelier · Carbon mit Champagner-Gold-Welle'
        : 'Champagner-Gold Atelier · Heller Modus');
    }
  }

  /* --- 6. Shape (Volle Breite ↔ Große Kapsel) --- */
  const outerEl = document.getElementById('headerOuterContainer');
  const shapeBtn = document.getElementById('btnShapeToggle');
  function applyShape(notify = false) {
    if (outerEl) outerEl.classList.toggle('is-capsule', state.capsule);
    if (shapeBtn) shapeBtn.textContent = state.capsule ? 'Form: Kapsel' : 'Form: Breit';
    try { localStorage.setItem(SHAPE_KEY, state.capsule ? 'capsule' : 'full'); } catch (_) {}
    setTimeout(resizeParticles, 260);
    if (notify) {
      showToast(state.capsule ? 'Header-Form: Große abgerundete Kapsel' : 'Header-Form: Volle Panorama-Breite');
    }
  }

  /* --- 7. High-DPI 60fps Seasonal Particle Canvas --- */
  const canvas = document.getElementById('seasonalParticleCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [];

  function resizeParticles() {
    if (!canvas || !ctx) return;
    const rect = headerEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(140, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random() * rect.width,
      y: Math.random() * rect.height,
      r: Math.random() * 2.4 + 1.0,
      speedY: Math.random() * 0.42 + 0.18,
      drift: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      kind: idx % 6 === 0 ? 'berry' : (idx % 3 === 0 ? 'crystal' : 'flake'),
      alpha: Math.random() * 0.52 + 0.34
    }));
  }

  function drawFlake(x, y, rad, rot, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -rad);
      ctx.lineTo(0, rad);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  function renderParticles() {
    if (!canvas || !ctx) return;
    if (document.hidden) { requestAnimationFrame(renderParticles); return; }
    const rect = headerEl.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (state.particles) {
      const pType = (SEASONS[activeSeasonKey()] || SEASONS.xmas).particleType;
      const isDark = document.documentElement.getAttribute('data-mode') === 'dark';
      particles.forEach((p) => {
        if (!reducedMotion) {
          p.drift += 0.02;
          p.rot += 0.01;
        }
        if (pType === 'xmas' || pType === 'snow') {
          if (!reducedMotion) {
            p.y += p.speedY;
            p.x += Math.sin(p.drift) * 0.38;
            if (p.y > rect.height) { p.y = -6; p.x = Math.random() * rect.width; }
          }
          if (pType === 'xmas' && p.kind === 'berry') {
            ctx.fillStyle = `rgba(194, 24, 99, ${(p.alpha * 0.68).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.95, 0, Math.PI * 2); ctx.fill();
          } else if (p.kind === 'crystal') {
            const col = isDark ? `rgba(255, 246, 222, ${p.alpha.toFixed(2)})` : `rgba(255, 255, 255, ${Math.min(1, p.alpha + 0.24).toFixed(2)})`;
            drawFlake(p.x, p.y, p.r * 1.85, p.rot, col);
          } else {
            ctx.fillStyle = isDark ? `rgba(243, 223, 171, ${p.alpha.toFixed(2)})` : `rgba(255, 255, 255, ${Math.min(1, p.alpha + 0.28).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          if (!reducedMotion) {
            p.y -= p.speedY * 0.92;
            p.x += Math.cos(p.drift) * 0.34;
            if (p.y < -6) { p.y = rect.height + 6; p.x = Math.random() * rect.width; }
          }
          ctx.fillStyle = (p.kind === 'berry' || pType === 'petals')
            ? `rgba(194, 24, 99, ${(p.alpha * 0.56).toFixed(2)})`
            : (isDark ? `rgba(243, 223, 171, ${p.alpha.toFixed(2)})` : `rgba(148, 102, 22, ${(p.alpha * 0.56).toFixed(2)})`);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      });
    }
    if (!reducedMotion) requestAnimationFrame(renderParticles);
  }

  /* --- 8. Spotlight Search Modal Wiring --- */
  const srBg = document.getElementById('ph-search-modal');
  const srInp = document.getElementById('studio-live-search');
  function openSearch() {
    if (!srBg) return;
    srBg.classList.add('is-open');
    if (srInp) {
      setTimeout(() => {
        srInp.focus();
        srInp.dispatchEvent(new Event('focus'));
      }, 30);
    }
  }
  function closeSearch() {
    if (srBg) srBg.classList.remove('is-open');
  }
  window.J3DOpenHeaderSearch = openSearch;

  document.getElementById('btnSearch')?.addEventListener('click', openSearch);
  document.getElementById('ph-sr-esc')?.addEventListener('click', closeSearch);
  srBg?.addEventListener('click', (e) => { if (e.target === srBg) closeSearch(); });
  srBg?.querySelectorAll('[data-ph-q]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!srInp) return;
      srInp.value = chip.getAttribute('data-ph-q') || '';
      srInp.focus();
      srInp.dispatchEvent(new Event('input'));
    });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearch();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (srBg?.classList.contains('is-open')) closeSearch(); else openSearch();
    }
  });

  /* --- 9. Interactive Controls & Parallax --- */
  headerEl.addEventListener('pointermove', (e) => {
    if (reducedMotion) return;
    const r = headerEl.getBoundingClientRect();
    headerEl.style.setProperty('--ph-px', ((((e.clientX - r.left) / r.width) - 0.5) * 2).toFixed(3));
    headerEl.style.setProperty('--ph-py', ((((e.clientY - r.top) / r.height) - 0.5) * 2).toFixed(3));
  }, { passive: true });
  headerEl.addEventListener('pointerleave', () => {
    headerEl.style.setProperty('--ph-px', '0');
    headerEl.style.setProperty('--ph-py', '0');
  });

  document.getElementById('btnThemeSwitch')?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-mode');
    applyTheme(cur === 'dark' ? 'light' : 'dark', true);
  });

  document.getElementById('btnParticlesToggle')?.addEventListener('click', () => {
    state.particles = !state.particles;
    const dot = document.getElementById('particleDot');
    if (dot) dot.style.opacity = state.particles ? '1' : '0.22';
    const fxMode = state.particles ? (SEASONS[activeSeasonKey()] || SEASONS.xmas).fxMode : 'off';
    document.documentElement.setAttribute('data-season', fxMode);
    window.JennysWinterFX?.setMode(fxMode);
    showToast(state.particles ? 'Saison-Partikel & Schneefall aktiviert' : 'Partikel pausiert');
  });

  document.getElementById('seasonPillBadge')?.addEventListener('click', () => {
    const nextIdx = (SEASON_ORDER.indexOf(state.seasonSel) + 1) % SEASON_ORDER.length;
    state.seasonSel = SEASON_ORDER[nextIdx];
    applySeason(true);
  });

  document.getElementById('weatherTriggerBtn')?.addEventListener('click', () => {
    state.weatherIdx = (state.weatherIdx + 1) % weatherSims.length;
    renderWeather();
    const cur = weatherSims[state.weatherIdx];
    showToast(`Wetter: ${cur.label || cur.cond}`);
  });

  shapeBtn?.addEventListener('click', () => {
    state.capsule = !state.capsule;
    applyShape(true);
  });

  document.getElementById('ph-mini-cart-btn')?.addEventListener('click', () => {
    document.getElementById('open-cart-btn')?.click();
  });

  const navRail = document.getElementById('studio-nav-rail');
  if (navRail) {
    window.addEventListener('scroll', () => {
      navRail.classList.toggle('is-scrolled', window.scrollY > 170);
    }, { passive: true });
  }

  window.addEventListener('resize', resizeParticles);

  /* --- 10. Official 8-Stage J3D 3D Logo Choreography & Click-to-Replay (Idee #03) --- */
  const j3dStage = document.getElementById('phJ3dStage');
  const j3dReplayBtn = document.getElementById('phJ3dReplay');
  const brandLockup = document.getElementById('phBrandLockup') || (j3dStage ? j3dStage.closest('.ph-brand-lockup') : null);
  let j3dDoneTimer = null;

  function playLogoAnimation(notify = false) {
    if (!j3dStage) return;
    clearTimeout(j3dDoneTimer);

    if (reducedMotion) {
      j3dStage.classList.remove('is-playing', 'is-done');
      j3dStage.classList.add('is-static');
      if (brandLockup) {
        brandLockup.classList.remove('is-playing', 'is-done');
        brandLockup.classList.add('is-static');
      }
      if (notify) showToast('Bewegung reduziert — statisches 3D-Logo aktiv');
      return;
    }

    j3dStage.classList.remove('is-static', 'is-done', 'is-playing');
    if (brandLockup) brandLockup.classList.remove('is-static', 'is-done', 'is-playing');
    /* Force reflow so all 8 CSS keyframe stages restart cleanly on every click */
    void j3dStage.getBoundingClientRect();
    j3dStage.classList.add('is-playing');
    if (brandLockup) brandLockup.classList.add('is-playing');

    j3dDoneTimer = setTimeout(() => {
      j3dStage.classList.remove('is-playing');
      j3dStage.classList.add('is-done');
      if (brandLockup) {
        brandLockup.classList.remove('is-playing');
        brandLockup.classList.add('is-done');
      }
    }, 2720);

    if (notify) showToast('8-Stufen 3D-Logo-Animation wird abgespielt');
  }

  j3dReplayBtn?.addEventListener('click', () => playLogoAnimation(true));
  window.J3DReplayHeaderLogo = () => playLogoAnimation(false);

  /* --- 11. Boot --- */
  const savedMode = (() => { try { return localStorage.getItem(MODE_KEY); } catch (_) { return null; } })();
  applyTheme(savedMode || 'light', false);
  applyShape(false);
  tickClock();
  setInterval(tickClock, 1000);
  applySeason(false);
  renderWeather();
  fetchErfurtWeather();
  resizeParticles();
  requestAnimationFrame(renderParticles);
  playLogoAnimation(false);
})();
