/* ==========================================================================
   Jenny's 3D Druckparadies — 2026 Luxury Winter Snow & Gold Sparkle Engine
   3-Layer Depth Parallax · Hand-Drawn 6-Pointed Ice Crystals · Soft Bokeh
   Wind Gusts · Interactive Pointer Swirl · Strict 5-Color Brand Harmony
   ========================================================================== */

(() => {
  'use strict';

  const canvas = document.getElementById('home-fx-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let mode = 'winter'; // 'winter' | 'gold' | 'off'
  let isDark = document.documentElement.getAttribute('data-mode') === 'dark';
  let particles = [];
  let wind = 0;
  let windTarget = 0;
  let gustPhase = 0;
  let lastX = window.innerWidth / 2;
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', () => {
    resize();
    spawn(mode);
  }, { passive: true });
  resize();

  window.addEventListener('pointermove', (e) => {
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    windTarget = Math.max(-2.6, Math.min(2.6, windTarget + dx * 0.015));
  }, { passive: true });

  function makeParticle(m, fromTop = false) {
    const depth = Math.random(); // 0 = far background, 1 = close foreground
    if (m === 'winter') {
      const roll = Math.random();
      // 38% crisp 6-pointed ice crystal, 42% soft bokeh flake, 20% champagne/magenta shimmer star
      const kind = roll < 0.38 ? 'crystal' : (roll < 0.8 ? 'bokeh' : 'spark');
      const r = kind === 'crystal'
        ? (3.2 + depth * 5.2)
        : (kind === 'bokeh' ? (1.5 + depth * 3.8) : (1.1 + depth * 2.2));
      return {
        kind,
        depth,
        x: Math.random() * width,
        y: fromTop ? (-18 - Math.random() * 40) : (Math.random() * height),
        r,
        vy: 0.32 + depth * 1.15 + (kind === 'crystal' ? 0.14 : 0),
        vx: (Math.random() - 0.5) * 0.35,
        swayAmp: 0.25 + depth * 0.72,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.022,
        alpha: kind === 'crystal' ? (0.45 + depth * 0.45) : (0.32 + depth * 0.52),
        isMagenta: kind === 'spark' && Math.random() < 0.28,
      };
    }
    // Subtle Year-Round Champagne Gold & Magenta Studio Sparkles
    return {
      kind: 'spark',
      depth,
      x: Math.random() * width,
      y: fromTop ? (height + 16) : (Math.random() * height),
      r: 1.1 + depth * 2.1,
      vy: -(0.14 + depth * 0.36),
      vx: (Math.random() - 0.5) * 0.24,
      swayAmp: 0.28,
      swayFreq: 0.014 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: 0.012,
      alpha: 0.24 + depth * 0.34,
      isMagenta: Math.random() < 0.22,
    };
  }

  function spawn(m) {
    particles = [];
    if (m === 'off') return;
    const isSmall = width < 700;
    const count = m === 'winter' ? (isSmall ? 68 : 128) : (isSmall ? 24 : 42);
    for (let i = 0; i < count; i++) {
      particles.push(makeParticle(m, false));
    }
  }

  /* Draw a crisp 6-pointed geometric snowflake crystal */
  function drawCrystal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.75, p.r * 0.14);
    ctx.strokeStyle = isDark
      ? 'rgba(255, 252, 245, 0.92)'
      : 'rgba(184, 146, 72, 0.68)';

    const arm = p.r;
    const branchPos = arm * 0.56;
    const branchLen = arm * 0.36;

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      ctx.moveTo(0, 0);
      ctx.lineTo(ca * arm, sa * arm);

      // Two delicate crystal side-branches per arm
      const bx = ca * branchPos;
      const by = sa * branchPos;
      const a1 = a + 0.56;
      const a2 = a - 0.56;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a1) * branchLen, by + Math.sin(a1) * branchLen);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a2) * branchLen, by + Math.sin(a2) * branchLen);
    }
    ctx.stroke();

    // Inner pearl-white luminous crystal core
    ctx.fillStyle = isDark ? '#FFF8E7' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.9, p.r * 0.2), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* Draw soft backlit bokeh snowflake */
  function drawBokeh(p) {
    const rad = p.r * 2.15;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
    if (isDark) {
      g.addColorStop(0, `rgba(255, 255, 255, ${p.alpha})`);
      g.addColorStop(0.5, `rgba(233, 212, 162, ${p.alpha * 0.45})`);
      g.addColorStop(1, 'transparent');
    } else {
      g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, p.alpha * 1.15)})`);
      g.addColorStop(0.48, `rgba(212, 177, 104, ${p.alpha * 0.44})`);
      g.addColorStop(1, 'transparent');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  /* Draw 4-point diamond sparkle (Champagne Gold or Premium Magenta) */
  function drawSpark(p) {
    const twinkle = 0.48 + Math.sin(p.phase * 2.2) * 0.52;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha * twinkle;
    ctx.fillStyle = p.isMagenta
      ? (isDark ? '#F44A98' : '#B8155E')
      : (isDark ? '#F3DFAC' : '#C89E4A');
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? p.r * 2.1 : p.r * 0.34;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    if (mode !== 'off' && particles.length) {
      gustPhase += 0.006;
      const ambientGust = mode === 'winter' ? Math.sin(gustPhase) * 0.52 : 0;
      wind += (windTarget - wind) * 0.045;
      windTarget *= 0.94;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.swayFreq;
        p.rot += p.rotSpeed;

        const drift = Math.sin(p.phase) * p.swayAmp + (ambientGust + wind) * (0.32 + p.depth * 0.9);
        p.x += p.vx + drift;
        p.y += p.vy;

        if (p.vy > 0 && p.y > height + 24) {
          particles[i] = makeParticle(mode, true);
          continue;
        }
        if (p.vy < 0 && p.y < -24) {
          particles[i] = makeParticle(mode, true);
          continue;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        if (p.kind === 'crystal') drawCrystal(p);
        else if (p.kind === 'bokeh') drawBokeh(p);
        else drawSpark(p);
      }
    }
    requestAnimationFrame(tick);
  }

  window.JennysWinterFX = {
    setMode(nextMode) {
      mode = nextMode;
      document.documentElement.setAttribute('data-season', nextMode);
      spawn(nextMode);
    },
    setDark(darkBool) {
      isDark = Boolean(darkBool);
    },
  };

  spawn(mode);
  tick();
})();
