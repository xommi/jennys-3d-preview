/* ==========================================================================
   Jenny 3D-Druckatelier — 10 Moderne 2026 Logo-Ideen (Full Brand-Kit Engine)
   Uses ALL 15 official built logo designs from jennys-3d-druckparadies
   Live WebGL2 PBR j3d-monogram.glb (Idea #01) · 8-Path Vector · Laser Engraving
   Horizontal/Vertical/Primary/Transparent/Monochrome/App-Icon/Micro-Label/Relief
   ========================================================================== */

(() => {
  'use strict';

  const FAV_KEY = 'jennys3d_logo_favs_v2';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Exact 8 official vector paths from logo-2d-simplified.svg & logo-engraving.svg */
  const P8 = {
    d:  'M 538 176 L 712 174 C 824 174, 892 222, 888 288 C 886 316, 870 338, 844 356 L 826 338 C 846 322, 852 304, 848 286 C 842 248, 794 232, 708 232 L 476 232 L 486 196 Z',
    di: 'M 668 248 L 708 248 C 776 248, 818 274, 818 316 C 818 336, 808 354, 788 370 L 772 358 C 788 346, 796 332, 796 316 C 796 286, 766 268, 706 268 L 668 268 Z',
    n3: 'M 474 246 L 654 246 C 659 246, 659 253, 654 258 L 580 318 C 636 320, 672 350, 666 398 C 662 426, 638 438, 594 444 L 474 460 C 468 461, 466 454, 472 450 C 538 438, 574 424, 574 402 C 574 384, 554 374, 522 374 L 458 374 L 458 344 L 548 278 L 466 278 Z',
    j:  'M 314 150 L 566 74 L 533 172 L 462 194 C 444 278, 424 382, 404 460 C 394 484, 344 504, 282 538 C 242 560, 218 588, 204 614 C 142 604, 84 560, 66 514 C 55 486, 70 440, 96 410 L 200 372 C 188 426, 182 470, 198 486 C 214 500, 256 488, 282 448 C 306 410, 330 322, 348 228 L 266 258 Z',
    w1: 'M 218 628 C 256 550, 336 498, 460 474 C 594 448, 732 436, 822 386 C 878 354, 906 312, 906 266 C 918 292, 916 330, 890 368 C 854 420, 778 460, 670 478 C 554 498, 438 504, 348 536 C 288 558, 250 590, 232 628 Z',
    w2: 'M 248 630 C 290 580, 362 548, 472 532 C 594 514, 734 504, 830 448 C 890 412, 922 362, 924 310 C 934 338, 928 380, 898 422 C 856 478, 774 516, 654 530 C 534 544, 424 548, 344 576 C 304 590, 278 608, 264 630 Z',
    w3: 'M 280 632 C 324 600, 392 574, 492 564 C 614 550, 746 542, 840 490 C 898 456, 928 408, 932 360 C 940 390, 930 434, 898 476 C 852 532, 770 564, 646 574 C 526 584, 420 584, 346 608 C 322 616, 304 624, 294 632 Z',
    w4: 'M 312 634 C 362 614, 430 600, 526 596 C 648 590, 762 582, 848 536 C 902 506, 930 462, 934 416 C 936 468, 906 528, 850 572 C 794 614, 716 622, 608 622 C 488 622, 392 620, 312 634 Z'
  };

  function renderWebp3D(uid) {
    return `
      <svg class="lg-webp-svg" viewBox="0 0 940 636" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}_gf" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFF5CF"/>
            <stop offset="50%" stop-color="#D4AF37"/>
            <stop offset="100%" stop-color="#C5A059"/>
          </linearGradient>
          <clipPath id="${uid}_wm"><path d="M 178 620 C 230 535, 345 488, 520 468 C 685 448, 815 415, 895 295 L 935 305 L 935 636 L 165 636 Z"/></clipPath>
          <clipPath id="${uid}_wg"><path d="M 175 620 C 218 518, 305 458, 435 430 C 575 400, 725 388, 812 332 C 868 296, 896 248, 898 205 L 925 255 C 912 340, 850 422, 715 456 C 565 492, 360 492, 210 622 Z"/></clipPath>
          <clipPath id="${uid}_j"><path d="M 0 0 L 548 0 L 516 135 L 440 164 L 382 428 C 312 456, 228 514, 174 612 L 0 612 Z"/></clipPath>
          <clipPath id="${uid}_3"><path d="M 426 198 L 652 198 L 656 392 C 570 404, 474 416, 404 426 L 426 198 Z"/></clipPath>
          <clipPath id="${uid}_d"><path d="M 442 124 L 935 124 L 935 320 L 820 358 L 656 380 L 652 198 L 434 198 Z"/></clipPath>
        </defs>
        <path class="lw-fil" d="M 178 606 C 310 584, 510 572, 665 554 C 795 538, 882 456, 916 335" fill="none" stroke="url(#${uid}_gf)" stroke-width="15" stroke-linecap="round"/>
        <g class="lw-wm"><image href="./assets/branding/monogram-j3d.webp" width="940" height="636" clip-path="url(#${uid}_wm)"/></g>
        <g class="lw-wg"><image href="./assets/branding/monogram-j3d.webp" width="940" height="636" clip-path="url(#${uid}_wg)"/></g>
        <g class="lw-j"><image href="./assets/branding/monogram-j3d.webp" width="940" height="636" clip-path="url(#${uid}_j)"/></g>
        <g class="lw-3"><image href="./assets/branding/monogram-j3d.webp" width="940" height="636" clip-path="url(#${uid}_3)"/></g>
        <g class="lw-d"><image href="./assets/branding/monogram-j3d.webp" width="940" height="636" clip-path="url(#${uid}_d)"/></g>
        <image class="lw-full" href="./assets/branding/monogram-j3d.webp" width="940" height="636"/>
      </svg>
      <span class="lg-gloss" aria-hidden="true"></span>`;
  }

  /* Official 3-layer diamond divider from 12_Canva_Trennlinie_3Schicht_Icon_Vektor.svg */
  function renderOfficialDivider(uid) {
    return `
      <svg class="lg-03-div" viewBox="0 0 1100 72" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}_dl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#C5A059" stop-opacity="0"/>
            <stop offset="40%" stop-color="#C5A059" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#D4AF37" stop-opacity="1"/>
          </linearGradient>
          <linearGradient id="${uid}_dr" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#D4AF37" stop-opacity="1"/>
            <stop offset="60%" stop-color="#C5A059" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#C5A059" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <polygon points="0,36 476,33 476,39" fill="url(#${uid}_dl)"/>
        <polygon points="1100,36 624,33 624,39" fill="url(#${uid}_dr)"/>
        <g transform="translate(550,33) scale(1.25)">
          <polygon points="0,-16 30,-4 0,8 -30,-4" fill="#D4AF37"/>
          <polygon points="-30,4 0,16 30,4 23,1 0,10 -23,1" fill="#C50078"/>
          <polygon points="-30,13 0,25 30,13 23,10 0,19 -23,10" fill="#C5A059"/>
        </g>
      </svg>`;
  }

  /* All 10 Ultra-Modern 2026 Header Ideas — 100% Real Built Brand-Kit Logos */
  const IDEAS = [
    {
      id: 1,
      num: '01',
      cat: '3d',
      catLabel: 'BRAND-KIT #15 · ECHTES WEBGL2 PBR',
      badge: 'LIVE 3D GLB',
      title: 'Echtes 3D-GLB Live-Monogramm',
      titleHtml: 'Echtes 3D-GLB <em>Live-Monogramm</em>',
      file: 'j3d-monogram.glb (42 KB)',
      animNote: '8 gefaste PBR-Teile · Z-Aufbau & Maus-3D',
      shortDesc: 'Eure echte 42-KB-3D-Datei j3d-monogram.glb rotiert live oben im Header in WebGL2 PBR und reagiert auf die Maus.',
      desc: 'Das Highlight aus eurem Brand-Kit: Wir laden direkt euer echtes 3D-Modell j3d-monogram.glb (8 gefaste Einzelteile in Metallic Gold, Champagne Gold, Premium Magenta & Electric Pink) ohne externe Library in WebGL2. Beim Start & Klick rasten alle 8 Schichten magnetisch aus der Z-Achse ein und folgen der Maus.',
      doneMs: 2450,
      droptag: false,
      glb: true,
      render: (uid, isLive) => `
        <button type="button" class="lg-root lg-01" aria-label="Idee 01 Echtes 3D-GLB Monogramm Animation abspielen">
          <span class="lg-01-stage">
            ${isLive
              ? `<canvas id="${uid}_glb" class="lg-01-canvas" width="192" height="124" aria-hidden="true"></canvas>`
              : `${renderWebp3D(uid)}`}
          </span>
          <span class="lg-01-sep" aria-hidden="true"></span>
          <span class="lg-01-word">
            <span class="lg-01-title">Jenny <b>3D-Druckatelier</b></span>
            <span class="lg-01-sub">LIVE 3D-GLB · 0,08 MM</span>
          </span>
        </button>`
    },
    {
      id: 2,
      num: '02',
      cat: '3d',
      catLabel: 'BRAND-KIT #05 · HORIZONTAL LOCKUP',
      badge: 'EMPFOHLEN',
      title: 'Horizontal-Lockup · Liquid Glass',
      titleHtml: 'Horizontal-Lockup <em>Liquid Glass</em>',
      file: 'logo-horizontal-light/dark.webp',
      animNote: 'Auto Hell/Dunkel · Wipe + Glas-Reflex + 60s',
      shortDesc: 'Euer originales 2200×560 Horizontal-Logo in einer hauchdünnen Apple-2026-Milchglas-Kapsel (wechselt Hell/Dunkel automatisch).',
      desc: 'Kein Nachbau, keine verzerrten Proportionen: Direkt euer offizielles Horizontal-Lockup (logo-horizontal-light.webp auf hellen Flächen, logo-horizontal-dark.webp im Carbon-Dark-Mode) in einer ruhigen VisionOS-Milchglas-Plakette mit feiner 60s-Magenta-Linie am Boden.',
      doneMs: 1850,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-02" aria-label="Idee 02 Offizielles Horizontal-Lockup Animation abspielen">
          <span class="lg-02-glass">
            <img class="lg-img-light" src="./assets/branding/logo-horizontal-light.webp" alt="Jenny 3D-Druckatelier Logo" width="245" height="62" />
            <img class="lg-img-dark" src="./assets/branding/logo-horizontal-dark.webp" alt="Jenny 3D-Druckatelier Logo Dunkel" width="245" height="62" />
            <span class="lg-chrono-edge" aria-hidden="true"><i data-chrono-bar></i></span>
          </span>
        </button>`
    },
    {
      id: 3,
      num: '03',
      cat: '3d',
      catLabel: 'BRAND-KIT #04 + CANVA #12 · 8-STAGE',
      badge: 'VOLL-ANIMATION',
      title: '8-Stufen Original-Choreografie',
      titleHtml: '8-Stufen <em>Original-Choreografie</em>',
      file: 'monogram-j3d.webp + Trennlinie-3Schicht.svg',
      animNote: 'Filament → Wellen → J · 3 · D → Glanz → Claim',
      shortDesc: 'Komplett freigestellt ohne Oval: Alle 8 Original-Stufen inkl. goldener 3-Schicht-Trennlinie & eurem offiziellen Claim.',
      desc: 'Eure komplette Marken-Choreografie modern für 2026 befreit — kein schwarzer 2011-Kasten mehr! Das freigestellte 3D-J3D baut sich in 6 Stufen samt Lichtreflex auf, danach gleiten „Jenny 3D-Druckatelier“, eure echte 3-Schicht-Trennlinie und „futuristisch • präzise • exklusiv • schichtbasiert“ ein.',
      doneMs: 2680,
      droptag: false,
      render: (uid) => `
        <button type="button" class="lg-root lg-03" aria-label="Idee 03 8-Stufen Original-Choreografie abspielen">
          <span class="lg-03-emblem">
            <span class="lg-03-halo" aria-hidden="true"></span>
            ${renderWebp3D(uid)}
          </span>
          <span class="lg-03-col">
            <span class="lg-03-word">Jenny <b>3D-Druckatelier</b></span>
            ${renderOfficialDivider(uid)}
            <span class="lg-03-claim">futuristisch <i>•</i> präzise <i>•</i> exklusiv <i>•</i> schichtbasiert</span>
          </span>
        </button>`
    },
    {
      id: 4,
      num: '04',
      cat: 'vector',
      catLabel: 'BRAND-KIT #09 · 2D VEREINFACHT (8 PFADE)',
      badge: 'CLEAN 2026',
      title: 'Flat 2D-Color Vektor (8 Pfade)',
      titleHtml: 'Flat 2D-Color <em>Vektor</em>',
      file: 'logo-2d-simplified.svg',
      animNote: '8 echte Vektor-Pfade inkl. innerem Gold-D',
      shortDesc: 'Eure offizielle flache 2D-Farbversion ohne 2011-Chrome-Verläufe — gestochen scharf auf weißem/rauchigem Squircle.',
      desc: 'Wenn die 3D-Metallverläufe im kleinen Header zu unruhig wirken, ist eure eigene 2D-Farbversion (logo-2d-simplified.svg) die modernste Antwort: alle 8 Vektorpfade inkl. innerem Champagner-Gold-D-Bogen, animiert in der echten Druckreihenfolge.',
      doneMs: 1450,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-04" aria-label="Idee 04 Flat 2D-Color Vektor abspielen">
          <span class="lg-04-tile">
            <svg class="lg-04-svg" viewBox="52 64 896 580" aria-hidden="true">
              <path d="${P8.w4}" fill="#C50078" style="--zd:0.04s"/>
              <path d="${P8.w3}" fill="#E60087" style="--zd:0.12s"/>
              <path d="${P8.w2}" fill="#C50078" style="--zd:0.20s"/>
              <path d="${P8.w1}" fill="#C5A059" style="--zd:0.28s"/>
              <path d="${P8.n3}" fill="#C50078" style="--zd:0.40s"/>
              <path d="${P8.d}"  fill="#C50078" style="--zd:0.50s"/>
              <path d="${P8.di}" fill="#C5A059" style="--zd:0.58s"/>
              <path d="${P8.j}"  fill="#D4AF37" style="--zd:0.68s"/>
            </svg>
          </span>
          <span class="lg-04-txt">
            <strong>Jenny</strong>
            <span>3D-Druckatelier</span>
          </span>
        </button>`
    },
    {
      id: 5,
      num: '05',
      cat: 'vector',
      catLabel: 'BRAND-KIT #14 · LASER / CNC GRAVUR',
      badge: 'SIGNATURE',
      title: 'Laser-Gravur Live-Kontur',
      titleHtml: 'Laser-Gravur <em>Live-Kontur</em>',
      file: 'logo-engraving.svg',
      animNote: '8 geschlossene Gravur-Konturen · Live-Draw',
      shortDesc: 'Eure echte Laser-/CNC-Gravur-Datei als ultrafeine Line-Art, die sich beim Laden wie von einem Laser graviert.',
      desc: 'Hochmodern, luftig und extrem edel: Nutzt eure überschneidungsfreien Laser- und Messingstempel-Konturen (logo-engraving.svg). Alle 8 Pfade zeichnen sich live mit seidenweichem Stroke-Offset direkt auf Gold, Pure White oder Carbon Black.',
      doneMs: 1650,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-05" aria-label="Idee 05 Laser Gravur Live-Kontur abspielen">
          <svg class="lg-05-svg" viewBox="52 64 896 580" aria-hidden="true">
            <path pathLength="100" d="${P8.w4}" style="--ed:0.00s"/>
            <path pathLength="100" d="${P8.w3}" class="is-accent" style="--ed:0.08s"/>
            <path pathLength="100" d="${P8.w2}" style="--ed:0.16s"/>
            <path pathLength="100" d="${P8.w1}" style="--ed:0.24s"/>
            <path pathLength="100" d="${P8.j}"  style="--ed:0.34s"/>
            <path pathLength="100" d="${P8.n3}" class="is-accent" style="--ed:0.44s"/>
            <path pathLength="100" d="${P8.di}" style="--ed:0.52s"/>
            <path pathLength="100" d="${P8.d}"  style="--ed:0.58s"/>
          </svg>
          <span class="lg-05-txt">
            <strong>Jenny’s</strong>
            <span class="lg-05-sub">3D-DRUCKATELIER <i>/</i> 0,08 MM</span>
          </span>
        </button>`
    },
    {
      id: 6,
      num: '06',
      cat: 'vector',
      catLabel: 'BRAND-KIT #07 & #08 · MONOCHROM',
      badge: 'LUXURY MINIMAL',
      title: 'Pure Monochrome Couture',
      titleHtml: 'Pure Monochrome <em>Couture</em>',
      file: 'monogram-monochrome-black/white.svg',
      animNote: '1-Farb Carbon / Pure White + 3-Schicht-Icon',
      shortDesc: 'Cartier-/Leica-Ruhe: Euer 1-Farb-Monochrom-J3D (schwarz auf hell, weiß auf dunkel) plus echtes 3-Schicht-Diamant-Icon.',
      desc: 'Maximale Ruhe ohne Rahmen und ohne Effekthascherei: Kombiniert eure offizielle Monochrome-Variante (#07 Carbon Black / #08 Pure White) mit weit spationierter Montserrat-Typo und dem winzigen 3-Schicht-Icon aus eurem Canva-Kit.',
      doneMs: 1250,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-06" aria-label="Idee 06 Pure Monochrome Couture abspielen">
          <svg class="lg-06-svg" viewBox="52 64 896 580" aria-hidden="true">
            <path class="vp-d"  d="${P8.d}"/>
            <path class="vp-di" d="${P8.di}"/>
            <path class="vp-3"  d="${P8.n3}"/>
            <path class="vp-j"  d="${P8.j}"/>
            <path class="vp-w1" d="${P8.w1}"/>
            <path class="vp-w2" d="${P8.w2}"/>
            <path class="vp-w3" d="${P8.w3}"/>
            <path class="vp-w4" d="${P8.w4}"/>
          </svg>
          <span class="lg-06-sep" aria-hidden="true"></span>
          <span class="lg-06-txt">
            <strong>
              JENNY
              <svg class="lg-06-tri" viewBox="-32 -18 64 46" aria-hidden="true">
                <polygon points="0,-16 30,-4 0,8 -30,-4" fill="#D4AF37"/>
                <polygon points="-30,4 0,16 30,4 23,1 0,10 -23,1" fill="#C50078"/>
                <polygon points="-30,13 0,25 30,13 23,10 0,19 -23,10" fill="#C5A059"/>
              </svg>
            </strong>
            <span>3D-DRUCKATELIER · 0,08 MM</span>
          </span>
        </button>`
    },
    {
      id: 7,
      num: '07',
      cat: 'badge',
      catLabel: 'BRAND-KIT #11 · APP-ICON (HELL & DUNKEL)',
      badge: 'APPLE 2026',
      title: 'App-Icon Spatial Dock',
      titleHtml: 'App-Icon <em>Spatial Dock</em>',
      file: 'app-icon-512.webp / app-icon-dark-512.webp',
      animNote: 'Auto Hell/Dunkel · Spring-Pop + Glas-Glanz',
      shortDesc: 'Euer originales App-Icon mit Champagne-Gold-Kante (schaltet automatisch Hell ↔ Dunkel) als moderner 2026 Squircle.',
      desc: 'Statt einem runden 2011-Button: Euer offiziell gestaltetes App-Icon (512 px Super-Ellipse, hell mit Pure White & dunkel mit Carbon Black) direkt im Header — fühlt sich sofort an wie eine moderne Apple-/PWA-Flagship-App.',
      doneMs: 1350,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-07" aria-label="Idee 07 App-Icon Spatial Dock abspielen">
          <span class="lg-07-icon">
            <img class="lg-img-light" src="./assets/branding/app-icon-512.webp" alt="J3D App Icon Hell" width="56" height="56" />
            <img class="lg-img-dark" src="./assets/branding/app-icon-dark-512.webp" alt="J3D App Icon Dunkel" width="56" height="56" />
          </span>
          <span class="lg-07-txt">
            <strong>Jenny</strong>
            <span>3D-Druckatelier</span>
          </span>
        </button>`
    },
    {
      id: 8,
      num: '08',
      cat: '3d',
      catLabel: 'BRAND-KIT #01–#03 & #06 · PRIMÄRLOGO',
      badge: 'BOUTIQUE TAB',
      title: 'Dior Boutique Drop-Tab',
      titleHtml: 'Dior Boutique <em>Drop-Tab</em>',
      file: 'logo-transparent.webp / logo-transparent-dark.webp',
      animNote: 'Bündig von top: 0 · 60s Magenta-Kante',
      shortDesc: 'Euer komplettes freigestelltes Primärlogo auf einem bündig von oben hängenden Porzellan-/Obsidian-Siegel.',
      desc: 'Perfekt für das komplette Primärlogo (logo-transparent.webp & dark): Das elegante Boutique-Lesezeichen hängt direkt an der obersten Fensterkante (top: 0), trägt euer gesamtes Logo inkl. Claim und zeigt unten eine hauchfeine 60s-Sekunden-Linie.',
      doneMs: 1100,
      droptag: true,
      render: () => `
        <button type="button" class="lg-root lg-08" aria-label="Idee 08 Dior Boutique Drop-Tab abspielen">
          <span class="lg-08-tab">
            <img class="lg-img-light" src="./assets/branding/logo-transparent.webp" alt="Jenny 3D-Druckatelier Primärlogo" width="96" height="62" />
            <img class="lg-img-dark" src="./assets/branding/logo-transparent-dark.webp" alt="Jenny 3D-Druckatelier Primärlogo Dunkel" width="96" height="62" />
            <span class="lg-chrono-edge" aria-hidden="true"><i data-chrono-bar></i></span>
          </span>
          <span class="lg-08-side">
            <span>ERFURT · 0,08 MM</span>
            <small>Unikate aus Gold &amp; Magenta</small>
          </span>
        </button>`
    },
    {
      id: 9,
      num: '09',
      cat: 'badge',
      catLabel: 'BRAND-KIT #13 · PRODUKTLABEL MICRO',
      badge: 'SWISS TAG',
      title: 'Product-Label Boutique Tag',
      titleHtml: 'Product-Label <em>Boutique Tag</em>',
      file: 'logo-label-micro.webp',
      animNote: 'Horizontaler Laser-Wipe + Live-Status',
      shortDesc: 'Euer offizielles Produktetikett (1200×420) als ultrakompaktes, gestochen scharfes 2026-Boutique-Label.',
      desc: 'Gebaut für maximale Lesbarkeit ab 15 mm Breite: logo-label-micro.webp verbindet euer flaches 2D-Signet, die goldene Trennlinie und „Jenny 3D-Druckatelier“ in einem knackigen Atelier-Etikett — ergänzt um einen dezenten X2D-Präzisionsstempel.',
      doneMs: 1100,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-09" aria-label="Idee 09 Product-Label Tag abspielen">
          <span class="lg-09-tag">
            <img class="lg-09-label-img" src="./assets/branding/logo-label-micro.webp" alt="Jenny 3D-Druckatelier Produktlabel" width="126" height="44" />
            <span class="lg-09-meta">
              <b><i aria-hidden="true"></i>X2D LIVE</b>
              <span>0,08 MM · ERFURT</span>
            </span>
            <span class="lg-09-beam" aria-hidden="true"></span>
          </span>
        </button>`
    },
    {
      id: 10,
      num: '10',
      cat: 'vector',
      catLabel: 'BRAND-KIT #15 · 3D-DRUCK-RELIEF (STL-PLAN)',
      badge: 'HOVER-3D',
      title: '3D-Druck-Relief Z-Schichten',
      titleHtml: '3D-Druck-Relief <em>Z-Schichten</em>',
      file: 'logo-3d-print-relief.svg (Z 3,4 → 7,4 mm)',
      animNote: '5 echte Druckhöhen · fächern bei Hover auf',
      shortDesc: 'Macht euren STL-Schichtplan interaktiv: Beim Laden & Hover fächern die 5 realen Z-Ebenen räumlich auf!',
      desc: 'Exakt nach eurem physischen 3D-Druck-Bauplan (logo-3d-print-relief.svg): Print-Schichten Z 3,4–4,2 mm, Zahl 3 & D-Bogen Z 5,0 mm, Gold-Welle & D-Innenkante Z 6,2 mm und das monumentale J auf Hero-Ebene Z 7,4 mm. Fahr mit der Maus drüber!',
      doneMs: 1350,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-10" aria-label="Idee 10 3D-Druck-Relief Z-Schichten abspielen">
          <span class="lg-10-stack" aria-hidden="true">
            <svg class="lg-10-layer" style="--z:0;--rd:0.04s" viewBox="52 64 896 580"><path d="${P8.w4}" fill="#9D0060"/><path d="${P8.w3}" fill="#C50078"/></svg>
            <svg class="lg-10-layer" style="--z:1;--rd:0.15s" viewBox="52 64 896 580"><path d="${P8.w2}" fill="#E60087"/></svg>
            <svg class="lg-10-layer" style="--z:2;--rd:0.26s" viewBox="52 64 896 580"><path d="${P8.n3}" fill="#C50078"/><path d="${P8.d}" fill="#C50078"/></svg>
            <svg class="lg-10-layer" style="--z:3;--rd:0.38s" viewBox="52 64 896 580"><path d="${P8.w1}" fill="#C5A059"/><path d="${P8.di}" fill="#C5A059"/></svg>
            <svg class="lg-10-layer" style="--z:4;--rd:0.50s" viewBox="52 64 896 580"><path d="${P8.j}" fill="#D4AF37"/></svg>
          </span>
          <span class="lg-10-txt">
            <strong>JENNY <b>3D-ATELIER</b></strong>
            <span class="lg-10-zrow">
              <span class="lg-10-dots" aria-hidden="true">
                <i style="background:#9D0060"></i>
                <i style="background:#C50078"></i>
                <i style="background:#E60087"></i>
                <i style="background:#C5A059"></i>
                <i style="background:#D4AF37"></i>
              </span>
              <span>Z 3,4 → 7,4 MM · HOVER</span>
            </span>
          </span>
        </button>`
    }
  ];

  /* Complete 15-Variant Official Brand-Kit Inventory (maps each file to its Header Idea) */
  const KIT_INVENTORY = [
    { num: '01', name: 'Primärlogo Hell', file: 'logo-primary-light.webp', thumb: './assets/branding/logo-primary-light.webp', cls: '', idea: 8 },
    { num: '02', name: 'Primärlogo Dunkel', file: 'logo-primary-dark.webp', thumb: './assets/branding/logo-primary-dark.webp', cls: 'li-kit-thumb--dark', idea: 8 },
    { num: '03', name: 'Transparent RGBA', file: 'logo-transparent.webp', thumb: './assets/branding/logo-transparent.webp', cls: 'li-kit-thumb--checker', idea: 8 },
    { num: '04', name: 'J3D Monogramm 3D', file: 'monogram-j3d.webp', thumb: './assets/branding/monogram-j3d.webp', cls: 'li-kit-thumb--checker', idea: 3 },
    { num: '05', name: 'Horizontal Hell', file: 'logo-horizontal-light.webp', thumb: './assets/branding/logo-horizontal-light.webp', cls: '', idea: 2 },
    { num: '05b', name: 'Horizontal Dunkel', file: 'logo-horizontal-dark.webp', thumb: './assets/branding/logo-horizontal-dark.webp', cls: 'li-kit-thumb--dark', idea: 2 },
    { num: '06', name: 'Vertikal Hell', file: 'logo-vertical-light.webp', thumb: './assets/branding/logo-vertical-light.webp', cls: '', idea: 8 },
    { num: '06b', name: 'Vertikal Dunkel', file: 'logo-vertical-dark.webp', thumb: './assets/branding/logo-vertical-dark.webp', cls: 'li-kit-thumb--dark', idea: 8 },
    { num: '07', name: 'Monochrom Schwarz', file: 'logo-monochrome-black.webp', thumb: './assets/branding/logo-monochrome-black.webp', cls: '', idea: 6 },
    { num: '08', name: 'Monochrom Weiß', file: 'logo-monochrome-white.webp', thumb: './assets/branding/logo-monochrome-white.webp', cls: 'li-kit-thumb--dark', idea: 6 },
    { num: '09', name: '2D Vereinfacht (8 Pfade)', file: 'logo-2d-simplified.webp', thumb: './assets/branding/logo-2d-simplified.webp', cls: '', idea: 4 },
    { num: '11', name: 'App-Icon Hell', file: 'app-icon-512.webp', thumb: './assets/branding/app-icon-512.webp', cls: 'li-kit-thumb--checker', idea: 7 },
    { num: '11b', name: 'App-Icon Dunkel', file: 'app-icon-dark-512.webp', thumb: './assets/branding/app-icon-dark-512.webp', cls: 'li-kit-thumb--dark', idea: 7 },
    { num: '13', name: 'Produktlabel Micro', file: 'logo-label-micro.webp', thumb: './assets/branding/logo-label-micro.webp', cls: '', idea: 9 },
    { num: '14', name: 'Laser / CNC Gravur', file: 'logo-engraving.svg', thumb: './assets/branding/logo-engraving.svg', cls: '', idea: 5 },
    { num: '15a', name: '3D-Druck Relief-Plan', file: 'logo-3d-print-relief.svg', thumb: './assets/branding/logo-3d-print-relief.svg', cls: '', idea: 10 },
    { num: '15b', name: 'PBR 3D-Modell (GLB)', file: 'j3d-monogram.glb · 42 KB', thumb: null, cls: 'li-kit-thumb--dark', idea: 1 }
  ];

  const state = {
    activeId: 1,
    surface: 'silk',   /* pure | silk | ribbed | dark */
    galBg: 'silk',     /* pure | silk | ribbed | dark */
    filter: 'all',
    capsule: false,
    particles: true,
    favs: new Set((() => {
      try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (_) { return []; }
    })())
  };

  const hashMatch = window.location.hash.match(/idee-0?(\d+)/i);
  if (hashMatch) {
    const n = Number(hashMatch[1]);
    if (n >= 1 && n <= IDEAS.length) state.activeId = n;
  }

  const headerOuter = document.getElementById('headerOuterContainer');
  const headerEl = document.getElementById('atelierHeader');
  const liveSlot = document.getElementById('li-live-logo-slot');
  const macroWhite = document.getElementById('liMacroWhite');
  const macroGold = document.getElementById('liMacroGold');
  const macroDark = document.getElementById('liMacroDark');
  const cardsGrid = document.getElementById('liCardsGrid');
  const kitGrid = document.getElementById('liKitGrid');
  const dockNums = document.getElementById('liDockNums');
  const toastEl = document.getElementById('liToast');

  let liveGlb = null;
  let glbRaf = 0;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  }

  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...state.favs])); } catch (_) {}
  }

  function triggerPlay(rootEl, doneMs) {
    if (!rootEl) return;
    clearTimeout(rootEl._liTimer);
    if (reducedMotion) {
      rootEl.classList.remove('is-play');
      rootEl.classList.add('is-done');
      return;
    }
    rootEl.classList.remove('is-play', 'is-done');
    void rootEl.getBoundingClientRect();
    rootEl.classList.add('is-play');
    rootEl._liTimer = setTimeout(() => {
      rootEl.classList.remove('is-play');
      rootEl.classList.add('is-done');
    }, doneMs || 2200);
  }

  function destroyLiveGlb() {
    if (glbRaf) { cancelAnimationFrame(glbRaf); glbRaf = 0; }
    if (liveGlb) { liveGlb.destroy(); liveGlb = null; }
  }

  function mountLiveGlb(canvasId) {
    destroyLiveGlb();
    const cv = document.getElementById(canvasId);
    if (!cv || !window.J3DGlbLogo) return;
    const fallback = () => {
      if (!cv || !cv.parentElement) return;
      cv.parentElement.innerHTML = `${renderWebp3D(`${canvasId}_fb`)}<span class="lg-01-pill-tag">3D</span>`;
      const root = liveSlot.querySelector('.lg-root');
      if (root) triggerPlay(root, 2400);
    };
    liveGlb = new window.J3DGlbLogo(cv, {
      url: './assets/branding/j3d-monogram.glb',
      reduced: reducedMotion,
      onFallback: fallback
    });
    const loop = () => {
      if (!liveGlb) return;
      if (!document.hidden && liveGlb.ok) liveGlb.render();
      if (!reducedMotion) glbRaf = requestAnimationFrame(loop);
    };
    glbRaf = requestAnimationFrame(loop);
  }

  function syncChronoBars() {
    const frac = Math.max(5, (new Date().getSeconds() / 60) * 100);
    const pct = `${frac.toFixed(1)}%`;
    document.querySelectorAll('[data-chrono-bar]').forEach((b) => { b.style.width = pct; });
  }

  function setActiveIdea(id, opts = {}) {
    const idea = IDEAS.find((x) => x.id === id) || IDEAS[0];
    state.activeId = idea.id;
    try { history.replaceState(null, '', `#idee-${idea.num}`); } catch (_) {}

    /* Top Live Panorama-Header Stage */
    destroyLiveGlb();
    headerEl.classList.toggle('is-droptag', !!idea.droptag);
    headerEl.setAttribute('data-tone', state.surface === 'dark' ? 'dark' : 'light');
    liveSlot.innerHTML = idea.render(`stage_${idea.id}`, true);
    const liveRoot = liveSlot.querySelector('.lg-root');
    if (liveRoot) {
      liveRoot.addEventListener('click', () => {
        if (idea.glb && liveGlb && liveGlb.ok) {
          liveGlb.replay();
          showToast('j3d-monogram.glb · 8-Teile-Aufbau gestartet');
        } else {
          triggerPlay(liveRoot, idea.doneMs);
          showToast(`Idee ${idea.num}: Animation gestartet`);
        }
      });
      triggerPlay(liveRoot, idea.doneMs);
    }
    if (idea.glb) mountLiveGlb(`stage_${idea.id}_glb`);

    /* 3-Surface Swatch Preview (Pure White · Seide Gold · Carbon Black) */
    [
      [macroWhite, 'mw'],
      [macroGold, 'mg'],
      [macroDark, 'md']
    ].forEach(([el, pfx]) => {
      if (!el) return;
      el.closest('.li-swatch')?.classList.toggle('is-droptag', !!idea.droptag);
      el.innerHTML = idea.render(`${pfx}_${idea.id}`, false);
      triggerPlay(el.querySelector('.lg-root'), idea.doneMs);
    });

    /* Metadata */
    document.getElementById('liStepBadge').textContent = `${idea.num} / 10`;
    document.getElementById('liTbTitle').textContent = idea.title;
    document.getElementById('liMetaNum').textContent = `IDEE ${idea.num} / 10`;
    document.getElementById('liMetaCat').textContent = idea.catLabel;
    document.getElementById('liMetaName').innerHTML = idea.titleHtml;
    document.getElementById('liMetaDesc').textContent = idea.desc;
    document.getElementById('liMetaFile').textContent = idea.file;
    document.getElementById('liMetaAnim').textContent = idea.animNote;

    updateFavUI();
    syncChronoBars();

    dockNums.querySelectorAll('.li-dock-num').forEach((btn) => {
      const on = Number(btn.dataset.id) === idea.id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    cardsGrid.querySelectorAll('.li-card').forEach((card) => {
      const on = Number(card.dataset.id) === idea.id;
      card.classList.toggle('is-active', on);
      const useBtn = card.querySelector('.li-card-use');
      if (useBtn) useBtn.textContent = on ? '✓ Oben aktiv' : 'Oben live testen ↑';
    });

    if (opts.scrollTop) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    if (opts.notify) showToast(`Idee ${idea.num} · ${idea.title}`);
  }

  function replayActive(notify = false) {
    const idea = IDEAS.find((x) => x.id === state.activeId) || IDEAS[0];
    triggerPlay(liveSlot.querySelector('.lg-root'), idea.doneMs);
    [macroWhite, macroGold, macroDark].forEach((el) => triggerPlay(el?.querySelector('.lg-root'), idea.doneMs));
    if (idea.glb && liveGlb && liveGlb.ok) liveGlb.replay();
    if (notify) showToast(`Animation · Idee ${idea.num}`);
  }

  function buildDock() {
    dockNums.innerHTML = IDEAS.map((idea) => `
      <button type="button" class="li-dock-num" role="tab" data-id="${idea.id}" title="Idee ${idea.num}: ${idea.title}">
        ${idea.num}
      </button>`).join('');
    dockNums.querySelectorAll('.li-dock-num').forEach((btn) => {
      btn.addEventListener('click', () => setActiveIdea(Number(btn.dataset.id), { notify: true }));
    });
  }

  function buildGallery() {
    cardsGrid.innerHTML = IDEAS.map((idea) => `
      <article class="li-card" data-id="${idea.id}" data-cat="${idea.cat}">
        <div class="li-card-stage ${idea.droptag ? 'is-droptag' : ''}" data-bg="${state.galBg}" data-tone="${state.galBg === 'dark' ? 'dark' : 'light'}">
          ${idea.render(`card_${idea.id}`, false)}
          <span class="li-card-replay-hint">↻ PLAY</span>
        </div>
        <div class="li-card-body">
          <div class="li-card-top">
            <span class="li-card-num">IDEE ${idea.num} · ${idea.catLabel.split('·')[0].trim()}</span>
            ${idea.badge ? `<span class="li-card-badge">${idea.badge}</span>` : ''}
          </div>
          <h3 class="li-card-title">${idea.title}</h3>
          <p class="li-card-desc">${idea.shortDesc}</p>
          <div class="li-card-file">Asset: ${idea.file}</div>
          <div class="li-card-foot">
            <button type="button" class="li-card-use" data-use="${idea.id}">Oben live testen ↑</button>
            <div class="li-card-actions">
              <button type="button" class="li-card-ico" data-play="${idea.id}">↻ Play</button>
              <button type="button" class="li-card-ico" data-fav="${idea.id}" aria-pressed="false">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                <span>Passt</span>
              </button>
            </div>
          </div>
        </div>
      </article>`).join('');

    cardsGrid.querySelectorAll('.li-card').forEach((card) => {
      const id = Number(card.dataset.id);
      const idea = IDEAS.find((x) => x.id === id);
      const stage = card.querySelector('.li-card-stage');
      const root = stage.querySelector('.lg-root');
      stage.addEventListener('click', () => triggerPlay(root, idea.doneMs));
      card.querySelector('[data-play]')?.addEventListener('click', () => triggerPlay(root, idea.doneMs));
      card.querySelector('[data-use]')?.addEventListener('click', () => setActiveIdea(id, { scrollTop: true, notify: true }));
      card.querySelector('[data-fav]')?.addEventListener('click', () => toggleFav(id));
      triggerPlay(root, idea.doneMs);
    });
  }

  function buildKitInventory() {
    if (!kitGrid) return;
    kitGrid.innerHTML = KIT_INVENTORY.map((item) => `
      <button type="button" class="li-kit-item" data-jump-idea="${item.idea}" title="In Idee ${String(item.idea).padStart(2, '0')} oben ansehen">
        <span class="li-kit-thumb ${item.cls}">
          ${item.thumb
            ? `<img src="${item.thumb}" alt="${item.name}" loading="lazy" />`
            : `<span class="li-kit-glb-pill">3D · GLB PBR</span>`}
        </span>
        <span class="li-kit-meta">
          <span>#${item.num} → IDEE ${String(item.idea).padStart(2, '0')} ↑</span>
          <strong>${item.name}</strong>
          <small>${item.file}</small>
        </span>
      </button>`).join('');

    kitGrid.querySelectorAll('[data-jump-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.jumpIdea);
        setActiveIdea(target, { scrollTop: true, notify: true });
      });
    });
  }

  function applySurface(mode, notify = false) {
    state.surface = mode;
    const isDark = mode === 'dark';
    document.documentElement.setAttribute('data-mode', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-surface', isDark ? 'ribbed' : mode);
    headerEl.setAttribute('data-tone', isDark ? 'dark' : 'light');
    document.querySelectorAll('[data-surface-set]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.surfaceSet === mode);
    });
    if (notify) {
      const names = {
        pure: 'Fläche: Pure White (Offizielles Brand-Kit)',
        silk: 'Fläche: Seidenmatt Gold 2026',
        ribbed: 'Fläche: Original Riffeln (Live-Startseite)',
        dark: 'Fläche: Carbon Black (Dark Mode)'
      };
      showToast(names[mode] || mode);
    }
  }

  function applyGalleryBg(bg) {
    state.galBg = bg;
    const tone = bg === 'dark' ? 'dark' : 'light';
    cardsGrid.querySelectorAll('.li-card-stage').forEach((st) => {
      st.setAttribute('data-bg', bg);
      st.setAttribute('data-tone', tone);
    });
    document.querySelectorAll('[data-gal-bg]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.galBg === bg);
    });
  }

  function applyFilter(flt) {
    state.filter = flt;
    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === flt);
    });
    cardsGrid.querySelectorAll('.li-card').forEach((card) => {
      const id = Number(card.dataset.id);
      const show = flt === 'all' || (flt === 'fav' ? state.favs.has(id) : card.dataset.cat === flt);
      card.classList.toggle('is-hidden', !show);
    });
  }

  function toggleFav(id) {
    if (state.favs.has(id)) {
      state.favs.delete(id);
      showToast(`Idee ${String(id).padStart(2, '0')} entfernt`);
    } else {
      state.favs.add(id);
      showToast(`Idee ${String(id).padStart(2, '0')} als Favorit gemerkt ★`);
    }
    saveFavs();
    updateFavUI();
    if (state.filter === 'fav') applyFilter('fav');
  }

  function updateFavUI() {
    const fltBtn = document.getElementById('liFavFilter');
    if (fltBtn) fltBtn.textContent = `Favoriten (${state.favs.size})`;
    const mainFav = document.getElementById('liFavBtn');
    if (mainFav) {
      const on = state.favs.has(state.activeId);
      mainFav.classList.toggle('is-fav', on);
      mainFav.setAttribute('aria-pressed', String(on));
      mainFav.querySelector('span').textContent = on ? 'Favorit ★' : 'Favorit';
    }
    cardsGrid.querySelectorAll('[data-fav]').forEach((btn) => {
      const on = state.favs.has(Number(btn.dataset.fav));
      btn.classList.toggle('is-fav', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  /* Live Clock & 60s Hairline Progress */
  const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  function getISOWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }
  function tickClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    document.getElementById('liClock').textContent = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    document.getElementById('liDate').textContent = `${DAYS[now.getDay()]}, ${p(now.getDate())}. ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
    document.getElementById('liKw').textContent = `KW ${p(getISOWeek(now))}`;
    syncChronoBars();
  }

  /* Minimal Ambient Particles */
  const pCanvas = document.getElementById('liParticleCanvas');
  const pCtx = pCanvas ? pCanvas.getContext('2d') : null;
  let pts = [];
  function resizeParticles() {
    if (!pCanvas || !pCtx) return;
    const r = headerEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    pCanvas.width = Math.max(320, Math.floor(r.width * dpr));
    pCanvas.height = Math.max(140, Math.floor(r.height * dpr));
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * r.width,
      y: Math.random() * r.height,
      rad: Math.random() * 1.8 + 0.8,
      vy: Math.random() * 0.3 + 0.12,
      drift: Math.random() * Math.PI * 2,
      berry: i % 6 === 0,
      a: Math.random() * 0.38 + 0.22
    }));
  }
  function renderParticles() {
    if (!pCanvas || !pCtx) return;
    if (document.hidden) { requestAnimationFrame(renderParticles); return; }
    const r = headerEl.getBoundingClientRect();
    pCtx.clearRect(0, 0, r.width, r.height);
    if (state.particles) {
      const dark = state.surface === 'dark';
      const pure = state.surface === 'pure';
      pts.forEach((pt) => {
        if (!reducedMotion) {
          pt.drift += 0.016;
          pt.y += pt.vy;
          pt.x += Math.sin(pt.drift) * 0.26;
          if (pt.y > r.height) { pt.y = -4; pt.x = Math.random() * r.width; }
        }
        pCtx.fillStyle = pt.berry
          ? `rgba(197, 0, 120, ${(pt.a * 0.6).toFixed(2)})`
          : (pure ? `rgba(197, 160, 89, ${(pt.a * 0.55).toFixed(2)})`
            : (dark ? `rgba(243, 223, 171, ${pt.a.toFixed(2)})` : `rgba(255, 255, 255, ${Math.min(1, pt.a + 0.28).toFixed(2)})`));
        pCtx.beginPath();
        pCtx.arc(pt.x, pt.y, pt.rad, 0, Math.PI * 2);
        pCtx.fill();
      });
    }
    if (!reducedMotion) requestAnimationFrame(renderParticles);
  }

  /* Wiring */
  const stepIdea = (delta) => setActiveIdea(((state.activeId - 1 + delta + IDEAS.length) % IDEAS.length) + 1, { notify: true });
  document.getElementById('liPrevBtn')?.addEventListener('click', () => stepIdea(-1));
  document.getElementById('liNextBtn')?.addEventListener('click', () => stepIdea(1));
  document.getElementById('liDockPrev')?.addEventListener('click', () => stepIdea(-1));
  document.getElementById('liDockNext')?.addEventListener('click', () => stepIdea(1));
  document.getElementById('liFavBtn')?.addEventListener('click', () => toggleFav(state.activeId));

  ['liBtnReplayTop', 'liBtnReplayBar', 'liDockReplay'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => replayActive(true));
  });
  document.querySelectorAll('[data-replay-macro]').forEach((box) => {
    box.addEventListener('click', () => {
      const idea = IDEAS.find((x) => x.id === state.activeId) || IDEAS[0];
      triggerPlay(box.querySelector('.lg-root'), idea.doneMs);
    });
  });
  document.getElementById('liReplayAll')?.addEventListener('click', () => {
    cardsGrid.querySelectorAll('.li-card').forEach((card, i) => {
      const idea = IDEAS.find((x) => x.id === Number(card.dataset.id));
      setTimeout(() => triggerPlay(card.querySelector('.lg-root'), idea.doneMs), i * 65);
    });
    showToast('Alle 10 Logo-Animationen gestartet');
  });

  document.querySelectorAll('[data-surface-set]').forEach((btn) => {
    btn.addEventListener('click', () => applySurface(btn.dataset.surfaceSet, true));
  });
  document.getElementById('liBtnTheme')?.addEventListener('click', () => {
    applySurface(state.surface === 'dark' ? 'silk' : 'dark', true);
  });
  document.getElementById('liBtnParticles')?.addEventListener('click', () => {
    state.particles = !state.particles;
    document.getElementById('liParticleDot').style.opacity = state.particles ? '1' : '0.2';
    showToast(state.particles ? 'Partikel aktiviert' : 'Partikel pausiert');
  });
  document.getElementById('liBtnShape')?.addEventListener('click', (e) => {
    state.capsule = !state.capsule;
    headerOuter.classList.toggle('is-capsule', state.capsule);
    e.currentTarget.textContent = state.capsule ? 'Kapsel' : 'Breit';
    setTimeout(resizeParticles, 260);
  });
  document.querySelectorAll('[data-gal-bg]').forEach((btn) => {
    btn.addEventListener('click', () => applyGalleryBg(btn.dataset.galBg));
  });
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  headerEl.addEventListener('pointermove', (e) => {
    if (reducedMotion) return;
    const r = headerEl.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    headerEl.style.setProperty('--ph-px', nx.toFixed(3));
    headerEl.style.setProperty('--ph-py', ny.toFixed(3));
    if (liveGlb && liveGlb.ok) liveGlb.setPointer(nx, ny, true);
  }, { passive: true });
  headerEl.addEventListener('pointerleave', () => {
    headerEl.style.setProperty('--ph-px', '0');
    headerEl.style.setProperty('--ph-py', '0');
    if (liveGlb) liveGlb.setPointer(0, 0, false);
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepIdea(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepIdea(-1); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); replayActive(true); }
    else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); replayActive(true); }
    else if (e.key === 'd' || e.key === 'D') { applySurface(state.surface === 'dark' ? 'silk' : 'dark', true); }
    else if (e.key >= '1' && e.key <= '9') { setActiveIdea(Number(e.key), { notify: true }); }
    else if (e.key === '0') { setActiveIdea(10, { notify: true }); }
  });

  window.addEventListener('resize', resizeParticles);

  /* Boot */
  buildDock();
  buildGallery();
  buildKitInventory();
  applySurface('silk', false);
  setActiveIdea(state.activeId, { notify: false });
  tickClock();
  setInterval(tickClock, 1000);
  resizeParticles();
  requestAnimationFrame(renderParticles);
})();
