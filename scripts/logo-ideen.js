/* ==========================================================================
   Jenny's 3D Druckparadies — 10 Moderne Logo-Ideen 2026 (Interactive Engine)
   Live Panorama-Header Stage · Arrow-Key Switching · Dual Macro Light/Dark
   10-Card Filterable Comparison Gallery · WebGL2 Live Sculpture (Idea #10)
   ========================================================================== */

(() => {
  'use strict';

  const FAV_KEY = 'jennys3d_logo_favs_v1';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Official 7-path vector geometry from monogram-monochrome-black.svg (cropped viewBox) */
  const VP = {
    d:  'M 538 176 L 712 174 C 824 174, 892 222, 888 288 C 886 316, 870 338, 844 356 L 826 338 C 846 322, 852 304, 848 286 C 842 248, 794 232, 708 232 L 476 232 L 486 196 Z',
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
            <stop offset="50%" stop-color="#E5C158"/>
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

  function renderVectorPaths(cls) {
    return `
      <svg class="${cls}" viewBox="52 64 896 580" aria-hidden="true">
        <path class="vp-d" d="${VP.d}"/>
        <path class="vp-3" d="${VP.n3}"/>
        <path class="vp-j" d="${VP.j}"/>
        <path class="vp-w1" d="${VP.w1}"/>
        <path class="vp-w2" d="${VP.w2}"/>
        <path class="vp-w3" d="${VP.w3}"/>
        <path class="vp-w4" d="${VP.w4}"/>
      </svg>`;
  }

  function renderSpiralVector() {
    const layers = [
      { cy: 49, rx: 12, ry: 3.1, mag: false },
      { cy: 45, rx: 14.5, ry: 3.5, mag: false },
      { cy: 41, rx: 17, ry: 3.9, mag: true },
      { cy: 37, rx: 18.8, ry: 4.2, mag: false },
      { cy: 33, rx: 19.6, ry: 4.3, mag: false },
      { cy: 29, rx: 19, ry: 4.2, mag: false },
      { cy: 25, rx: 17.4, ry: 3.9, mag: false },
      { cy: 21, rx: 15.2, ry: 3.5, mag: true },
      { cy: 17, rx: 13.6, ry: 3.2, mag: false },
      { cy: 13, rx: 14.4, ry: 3.3, mag: false },
      { cy: 9,  rx: 15.6, ry: 3.5, mag: false }
    ];
    return `
      <svg class="lg-10-spiral" viewBox="0 0 50 56" aria-hidden="true">
        ${layers.map((l, i) => `<ellipse cx="25" cy="${l.cy}" rx="${l.rx}" ry="${l.ry}" class="${l.mag ? 'is-mag' : ''}" style="--rd:${(i * 0.065).toFixed(3)}s"/>`).join('')}
      </svg>`;
  }

  const IDEAS = [
    {
      id: 1,
      num: '01',
      cat: 'vector',
      catLabel: 'VEKTOR MINIMAL · EMPFOHLEN',
      rec: 'EMPFOHLEN',
      title: 'Pure Carbon Flat J3D',
      titleHtml: 'Pure Carbon Flat <em>J3D</em>',
      shortDesc: 'Euer echtes J3D als messerscharfer, flacher Vektor direkt auf dem Gold-Header — ohne Oval, ohne Box, ohne Schatten.',
      desc: 'Schluss mit dem 2011-Glanz-Oval: Das offizielle 7-Pfad-Vektor-Monogramm steht flach und tiefmatt in Carbon direkt auf dem Gold-Header (im Dark Mode: warmes Perlweiß). Ruhig, zeitlos und sofort als Luxus-Atelier erkennbar — wie Cartier, Leica oder Porsche Design.',
      base: '7-Pfad Vektor SVG',
      anim: 'Layer-Wellen + Punkt',
      vibe: 'Apple / Leica Minimal',
      doneMs: 1450,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-01" aria-label="Idee 01 Pure Carbon Flat J3D Animation abspielen">
          ${renderVectorPaths('lg-01-svg')}
          <span class="lg-01-sep" aria-hidden="true"></span>
          <span class="lg-01-txt">
            <strong>JENNY’S<i class="lg-01-dot" aria-hidden="true"></i></strong>
            <span>3D-DRUCKATELIER · 0,08 MM</span>
          </span>
        </button>`
    },
    {
      id: 2,
      num: '02',
      cat: 'vector',
      catLabel: 'VEKTOR COUTURE · DUOTONE',
      rec: 'FAVORIT-TIPP',
      title: 'Duotone Couture J3D',
      titleHtml: 'Duotone Couture <em>J3D</em>',
      shortDesc: 'Freigestellter Vektor zweifarbig in Carbon & Premium-Magenta kombiniert mit kursiver High-Fashion-Serife.',
      desc: 'Das offizielle J3D-Signet komplett ohne Rahmen — modern zweifarbig: tiefmattes Carbon für J & D-Bogen, klares Premium-Magenta für die 3 und die mittleren Druckschichten. Beim Laden wachsen alle 7 Pfade wie echte 3D-Layer von unten nach oben.',
      base: 'Duotone Vektor SVG',
      anim: 'FDM-Layer Aufbau',
      vibe: 'Saint Laurent × Rimowa',
      doneMs: 1450,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-02" aria-label="Idee 02 Duotone Couture J3D Animation abspielen">
          ${renderVectorPaths('lg-02-svg')}
          <span class="lg-02-txt">
            <strong>Jenny’s</strong>
            <span class="lg-02-sub">GOLD ATELIER <i class="lg-02-slash">/</i> 0,08 MM</span>
          </span>
        </button>`
    },
    {
      id: 3,
      num: '03',
      cat: 'vector',
      catLabel: 'VEKTOR CAD · BAMBU X2D',
      rec: 'SIGNATURE',
      title: 'CAD Laser-Nozzle Wireframe',
      titleHtml: 'CAD Laser-Nozzle <em>Wireframe</em>',
      shortDesc: 'Zeichnet das J3D wie eine echte 0,08-mm-Druckdüse live als Vektor-Kontur und füllt es dann nahtlos aus.',
      desc: 'Maximale 3D-Druck-DNA ohne Kitsch: Die 7 offiziellen Vektorpfade werden live als präzise Drahtgitter-Linien gezeichnet und fließen danach zu massivem Carbon & Magenta zusammen. Der alte gepunktete 60s-Ring wird zur hauchfeinen horizontalen Fortschrittslinie.',
      base: 'Stroke-Path Vektor',
      anim: 'Düsen-Kontur → Fill',
      vibe: 'Präzisions-Atelier 2026',
      doneMs: 1850,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-03" aria-label="Idee 03 CAD Laser Wireframe Animation abspielen">
          <svg class="lg-03-svg" viewBox="52 64 896 580" aria-hidden="true">
            <path class="solid" d="${VP.d}"/>
            <path class="solid is-mag" d="${VP.n3}"/>
            <path class="solid" d="${VP.j}"/>
            <path class="solid" d="${VP.w1}"/>
            <path class="solid is-mag" d="${VP.w2}"/>
            <path class="solid" d="${VP.w3}"/>
            <path class="solid" d="${VP.w4}"/>
            <path class="wire" pathLength="100" style="--d:0.00s" d="${VP.w4}"/>
            <path class="wire" pathLength="100" style="--d:0.08s" d="${VP.w3}"/>
            <path class="wire is-mag" pathLength="100" style="--d:0.16s" d="${VP.w2}"/>
            <path class="wire" pathLength="100" style="--d:0.24s" d="${VP.w1}"/>
            <path class="wire" pathLength="100" style="--d:0.32s" d="${VP.j}"/>
            <path class="wire is-mag" pathLength="100" style="--d:0.42s" d="${VP.n3}"/>
            <path class="wire" pathLength="100" style="--d:0.50s" d="${VP.d}"/>
          </svg>
          <span class="lg-03-txt">
            <span class="lg-03-head">
              <strong>Jenny’s</strong>
              <span class="lg-03-sup">0.08</span>
            </span>
            <span class="lg-03-sub">GOLD ATELIER · ERFURT</span>
            <span class="lg-chrono-track" aria-hidden="true"><span class="lg-chrono-fill" data-chrono-bar></span></span>
          </span>
        </button>`
    },
    {
      id: 4,
      num: '04',
      cat: '3d',
      catLabel: 'ECHTES 3D-J3D · LIQUID GLASS',
      rec: 'EMPFOHLEN 3D',
      title: 'Frosted White Liquid Glass',
      titleHtml: 'Frosted White <em>Liquid Glass</em>',
      shortDesc: 'Euer echtes 3D-J3D endlich auf reinweißem Milchglas-Squircle (wie es gestaltet wurde) statt im schwarzen Oval.',
      desc: 'Im offiziellen Brand-Kit wurde das gebürstete 3D-J3D für helles Pure White entworfen. Diese moderne VisionOS-Milchglas-Kachel (15 px Squircle statt 2011-Oval) lässt Gold & Magenta luftig leuchten — mit eurer vollen 6-Stufen-3D-Aufbau-Animation & Metall-Glanz.',
      base: 'Original 3D WebP + Glas',
      anim: '6-Stufen 3D + Glanz',
      vibe: 'Apple VisionOS Boutique',
      doneMs: 2580,
      droptag: false,
      render: (uid) => `
        <button type="button" class="lg-root lg-04" aria-label="Idee 04 Frosted White Liquid Glass Animation abspielen">
          <span class="lg-04-tile">${renderWebp3D(uid)}</span>
          <span class="lg-04-sep" aria-hidden="true"></span>
          <span class="lg-04-txt">
            <strong>Jenny</strong>
            <span>3D-Druckatelier</span>
          </span>
        </button>`
    },
    {
      id: 5,
      num: '05',
      cat: '3d',
      catLabel: 'ECHTES 3D-J3D · ARCHITEKTUR',
      rec: 'BOUTIQUE',
      title: 'Dior Architectural Drop-Tag',
      titleHtml: 'Dior Architectural <em>Drop-Tag</em>',
      shortDesc: 'Porzellanweißes Siegel, bündig von der obersten Header-Kante herabhängend, mit feiner 60s-Magenta-Linie.',
      desc: 'Inspiriert von Pariser Luxus-Häusern: Das echte 3D-J3D sitzt auf einem nahtlos von oben einlaufenden Boutique-Tab (`top: 0`). Unten gleitet lautlos ein 2,5 px dünner 60-Sekunden-Fortschrittsfaden in Premium-Magenta entlang.',
      base: 'Original 3D WebP + Tab',
      anim: 'Drop-In + 6-Stufen 3D',
      vibe: 'High-Fashion Flagship',
      doneMs: 2580,
      droptag: true,
      render: (uid) => `
        <button type="button" class="lg-root lg-05" aria-label="Idee 05 Dior Drop-Tag Animation abspielen">
          <span class="lg-05-tag">
            ${renderWebp3D(uid)}
            <span class="lg-05-chrono" aria-hidden="true"><i data-chrono-bar></i></span>
          </span>
          <span class="lg-05-txt">
            <strong>Jenny’s</strong>
            <span>GOLD ATELIER · ERFURT</span>
          </span>
        </button>`
    },
    {
      id: 6,
      num: '06',
      cat: '3d',
      catLabel: 'ECHTES 3D-J3D · FREIGESTELLT',
      rec: '',
      title: 'Freigestellte 3D-Skulptur + Tilt',
      titleHtml: 'Freigestellte <em>3D-Skulptur</em>',
      shortDesc: 'Komplett ohne Kasten & Rahmen: Das 3D-J3D schwebt groß direkt auf dem Header und kippt leicht mit der Maus.',
      desc: 'Maximale Größe für euer echtes 3D-Monogramm (`80×54 px`): Ein unsichtbarer, weicher Elfenbein-Lichtschein hebt das goldene J sanft vom Gold-Verlauf ab, darunter liegt ein realistischer Boden-Kontaktschatten. Reagiert beim Hover mit feinem 3D-Perspektiv-Tilt.',
      base: 'Freigestelltes 3D WebP',
      anim: '6-Stufen 3D + Maus-Tilt',
      vibe: 'Spatial Skulptural',
      doneMs: 2580,
      droptag: false,
      tilt: true,
      render: (uid) => `
        <button type="button" class="lg-root lg-06" data-tilt aria-label="Idee 06 Freigestellte 3D-Skulptur Animation abspielen">
          <span class="lg-06-float">
            <span class="lg-06-halo" aria-hidden="true"></span>
            ${renderWebp3D(uid)}
            <span class="lg-06-shadow" aria-hidden="true"></span>
          </span>
          <span class="lg-06-txt">
            <strong>Jenny’s</strong>
            <span>GOLD ATELIER · 0,08 MM</span>
          </span>
        </button>`
    },
    {
      id: 7,
      num: '07',
      cat: '3d',
      catLabel: 'ECHTES 3D-J3D · SIGNATURE PLATE',
      rec: '',
      title: 'Unified Dark-Glass Bar',
      titleHtml: 'Unified Dark-Glass <em>Bar</em>',
      shortDesc: 'Wenn dunkel, dann richtig: EINE flache, matte Carbon-Plakette vereint 3D-J3D & Schriftzug ohne Gold-Fase.',
      desc: 'Behebt den Hauptfehler des isolierten schwarzen Ovals: Logo UND Wortmarke sitzen gemeinsam in einer scharfen, matten Bang-&-Olufsen-Signaturleiste (`12 px` Radius, null Bevel, null gepunkteter Ring) mit hauchdünner 60s-Magenta-Linie am Boden.',
      base: 'Original 3D + Carbon-Bar',
      anim: '6-Stufen + Glas-Wischer',
      vibe: 'Bang & Olufsen / Leica',
      doneMs: 2650,
      droptag: false,
      render: (uid) => `
        <button type="button" class="lg-root lg-07" aria-label="Idee 07 Unified Dark-Glass Bar Animation abspielen">
          <span class="lg-07-bar">
            <span class="lg-07-emblem">${renderWebp3D(uid)}</span>
            <span class="lg-07-sep" aria-hidden="true"></span>
            <span class="lg-07-txt">
              <strong>JENNY’S</strong>
              <span>3D ATELIER · 0,08 MM</span>
            </span>
            <span class="lg-07-chrono" aria-hidden="true"><i data-chrono-bar></i></span>
          </span>
        </button>`
    },
    {
      id: 8,
      num: '08',
      cat: 'vector',
      catLabel: 'VEKTOR SWISS · 0 PX GRID',
      rec: '',
      title: 'Swiss 0px Slicer-Frame',
      titleHtml: 'Swiss 0px <em>Slicer-Frame</em>',
      shortDesc: 'Architektonischer 0-px-Rahmen mit CAD-Passmarken — eine Magenta-Laserlinie druckt das J3D von unten nach oben.',
      desc: 'Kompromissloses 2026-Studio-Design im Stil von Polestar & Braun: Scharfe 90°-Ecken mit präzisen Passmarken und moderner Schweizer Grotesk. Beim Start & Klick fährt ein feiner Magenta-Laserstrahl durch den Rahmen und baut das J3D Schicht für Schicht auf.',
      base: 'Vektor SVG + CAD-Ticks',
      anim: 'Z-Achsen Laser-Scan',
      vibe: 'Polestar / Swiss Studio',
      doneMs: 1400,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-08" aria-label="Idee 08 Swiss 0px Slicer-Frame Animation abspielen">
          <span class="lg-08-frame">
            ${renderVectorPaths('lg-08-svg')}
            <span class="lg-08-beam" aria-hidden="true"></span>
          </span>
          <span class="lg-08-txt">
            <strong>JENNY’S</strong>
            <span class="lg-08-meta">
              <span>3D-ATELIER</span>
              <span class="lg-08-z">Z 0.08 MM</span>
            </span>
          </span>
        </button>`
    },
    {
      id: 9,
      num: '09',
      cat: 'neo',
      catLabel: 'NEUES 2026-SIGNET · GEOMETRISCH',
      rec: 'NEU-ANSATZ',
      title: 'Neo-Geometric Layer Mark',
      titleHtml: 'Neo-Geometric <em>Layer Mark</em>',
      shortDesc: 'Komplett neues, zeitloses Minimal-Signet aus 3 schwebenden isometrischen Druckschichten (Gold · Magenta · Carbon).',
      desc: 'Falls du dich langfristig ganz vom alten J3D-Stil lösen willst: Drei extrem reduzierte isometrische Druckschichten — inspiriert vom Diamant-Symbol eures Brand-Kits. Funktioniert messerscharf als Header-Logo, Favicon, Verpackungsprägung & 3D-Bodengravur.',
      base: 'Isometrisches Vektor-Signet',
      anim: '3D-Schicht-Fächer',
      vibe: 'Ultra-Zeitlos 2026+',
      doneMs: 1200,
      droptag: false,
      render: () => `
        <button type="button" class="lg-root lg-09" aria-label="Idee 09 Neo-Geometric Layer Mark Animation abspielen">
          <svg class="lg-09-mark" viewBox="0 0 64 64" aria-hidden="true">
            <polygon class="lg-09-bot" points="32,39 58,48.5 32,58 6,48.5" />
            <polygon class="lg-09-mid" points="32,26 58,35.5 32,45 6,35.5" />
            <polygon class="lg-09-top" points="32,12 58,21.5 32,31 6,21.5" />
          </svg>
          <span class="lg-09-txt">
            <strong>Jenny’s <em class="lg-09-3d">3D</em></strong>
            <span>DRUCKATELIER · 0,08 MM</span>
          </span>
        </button>`
    },
    {
      id: 10,
      num: '10',
      cat: 'neo',
      catLabel: 'LIVE 3D WEBGL2 · FLAGSHIP',
      rec: 'ECHTES 3D',
      title: 'Live 3D-Skulptur + Wortmarke',
      titleHtml: 'Live 3D-Skulptur <em>+ Wortmarke</em>',
      shortDesc: 'Oben dreht sich eure echte WebGL2-Spiralvase komplett frei ohne Kasten — neben ruhiger Couture-Typografie.',
      desc: 'Die minimalistischste & zugleich eindrucksvollste Lösung: Oben im Panorama-Header läuft eure echte PBR-WebGL2-3D-Engine völlig rahmenlos (in den Karten eine präzise 11-Schicht-Vektor-Spirale). Daneben eine großzügige Editorial-Wortmarke mit feinem 60s-Taktstrich.',
      base: 'WebGL2 PBR / Vektor-Spirale',
      anim: 'Echtzeit-3D-Druck + 60s',
      vibe: 'Flagship Couture 2026',
      doneMs: 1250,
      droptag: false,
      webgl: true,
      render: (uid, isLiveStage) => `
        <button type="button" class="lg-root lg-10" aria-label="Idee 10 Live 3D-Skulptur Animation abspielen">
          <span class="lg-10-stage">
            ${isLiveStage
              ? `<canvas id="${uid}_gl" class="lg-10-canvas" width="116" height="116" aria-hidden="true"></canvas>`
              : renderSpiralVector()}
          </span>
          <span class="lg-10-txt">
            <strong>Jenny’s</strong>
            <span class="lg-10-sub">
              <span class="lg-10-seal">J3D</span>
              <span>GOLD ATELIER · 0,08 MM</span>
            </span>
            <span class="lg-chrono-track" aria-hidden="true"><span class="lg-chrono-fill" data-chrono-bar></span></span>
          </span>
        </button>`
    }
  ];

  /* --- State --- */
  const state = {
    activeId: 1,
    surface: 'ribbed',   /* ribbed | silk | dark */
    galBg: 'ribbed',     /* ribbed | silk | dark */
    filter: 'all',
    capsule: false,
    particles: true,
    favs: new Set((() => {
      try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (_) { return []; }
    })())
  };

  /* Check initial hash #idee-04 */
  const hashMatch = window.location.hash.match(/idee-0?(\d+)/i);
  if (hashMatch) {
    const n = Number(hashMatch[1]);
    if (n >= 1 && n <= IDEAS.length) state.activeId = n;
  }

  /* DOM refs */
  const headerOuter = document.getElementById('headerOuterContainer');
  const headerEl = document.getElementById('atelierHeader');
  const liveSlot = document.getElementById('li-live-logo-slot');
  const macroLight = document.getElementById('liMacroLight');
  const macroDark = document.getElementById('liMacroDark');
  const cardsGrid = document.getElementById('liCardsGrid');
  const dockNums = document.getElementById('liDockNums');
  const toastEl = document.getElementById('liToast');

  let liveGL = null;
  let glRaf = 0;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2100);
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

  function bindTilt(container) {
    if (reducedMotion) return;
    container.querySelectorAll('[data-tilt]').forEach((el) => {
      const box = el.querySelector('.lg-06-float');
      if (!box) return;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        box.style.setProperty('--ty', `${(nx * 14).toFixed(1)}deg`);
        box.style.setProperty('--tx', `${(-ny * 10).toFixed(1)}deg`);
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        box.style.setProperty('--ty', '0deg');
        box.style.setProperty('--tx', '0deg');
      });
    });
  }

  function destroyLiveGL() {
    if (glRaf) { cancelAnimationFrame(glRaf); glRaf = 0; }
    if (liveGL) { liveGL.destroy(); liveGL = null; }
  }

  function mountLiveGL(canvasId) {
    destroyLiveGL();
    const cv = document.getElementById(canvasId);
    if (!cv || !window.J3DHeaderPrinter?.WebGLPrinter3D) {
      if (cv && cv.parentElement) cv.parentElement.innerHTML = renderSpiralVector();
      return;
    }
    const inst = new window.J3DHeaderPrinter.WebGLPrinter3D(cv, {
      viewMode: 'sculpture',
      dist: 2.25,
      pitch: 0.24,
      yaw: -0.45
    });
    if (!inst.ok) {
      inst.destroy();
      if (cv.parentElement) cv.parentElement.innerHTML = renderSpiralVector();
      return;
    }
    inst.filIdx = 0; /* Silk Pearl / Gold sculpture */
    liveGL = inst;
    const loop = () => {
      if (!liveGL) return;
      if (!document.hidden) liveGL.render(reducedMotion);
      if (!reducedMotion) glRaf = requestAnimationFrame(loop);
    };
    loop();
  }

  function syncChronoBars() {
    const frac = (new Date().getSeconds() / 60) * 100;
    const pct = `${Math.max(4, frac).toFixed(1)}%`;
    document.querySelectorAll('[data-chrono-bar]').forEach((bar) => {
      bar.style.width = pct;
    });
  }

  /* --- Render Active Idea into Top Live Panorama-Header + Macro Boxes --- */
  function setActiveIdea(id, opts = {}) {
    const idea = IDEAS.find((x) => x.id === id) || IDEAS[0];
    state.activeId = idea.id;

    try { history.replaceState(null, '', `#idee-${idea.num}`); } catch (_) {}

    /* Top Live Header Stage */
    destroyLiveGL();
    headerEl.classList.toggle('is-droptag', !!idea.droptag);
    headerEl.setAttribute('data-tone', state.surface === 'dark' ? 'dark' : 'light');
    liveSlot.innerHTML = idea.render(`stage_${idea.id}`, true);
    const liveRoot = liveSlot.querySelector('.lg-root');
    if (liveRoot) {
      liveRoot.addEventListener('click', () => {
        if (idea.webgl && liveGL) {
          liveGL.progress = 0.22;
          showToast('3D-Skulptur startet Schichtaufbau neu');
        } else {
          triggerPlay(liveRoot, idea.doneMs);
          showToast(`Idee ${idea.num}: Animation gestartet`);
        }
      });
      triggerPlay(liveRoot, idea.doneMs);
    }
    bindTilt(liveSlot);
    if (idea.webgl) mountLiveGL(`stage_${idea.id}_gl`);

    /* Dual Macro Boxes (Light Gold & Dark Carbon side-by-side) */
    const mLightBox = macroLight.closest('.li-macro-box');
    const mDarkBox = macroDark.closest('.li-macro-box');
    mLightBox.setAttribute('data-tone', 'light');
    mDarkBox.setAttribute('data-tone', 'dark');
    mLightBox.classList.toggle('is-droptag', !!idea.droptag);
    mDarkBox.classList.toggle('is-droptag', !!idea.droptag);

    macroLight.innerHTML = idea.render(`ml_${idea.id}`, false);
    macroDark.innerHTML = idea.render(`md_${idea.id}`, false);
    bindTilt(macroLight);
    bindTilt(macroDark);
    triggerPlay(macroLight.querySelector('.lg-root'), idea.doneMs);
    triggerPlay(macroDark.querySelector('.lg-root'), idea.doneMs);

    /* Metadata */
    document.getElementById('liStepBadge').textContent = `IDEE ${idea.num} / 10`;
    document.getElementById('liTbTitle').textContent = idea.title;
    document.getElementById('liMetaNum').textContent = `IDEE ${idea.num} VON 10`;
    document.getElementById('liMetaCat').textContent = idea.catLabel;
    document.getElementById('liMetaName').innerHTML = idea.titleHtml;
    document.getElementById('liMetaDesc').textContent = idea.desc;
    document.getElementById('liSpecBase').textContent = idea.base;
    document.getElementById('liSpecAnim').textContent = idea.anim;
    document.getElementById('liSpecVibe').textContent = idea.vibe;

    updateFavUI();
    syncChronoBars();

    /* Highlight active dock pill & gallery card */
    dockNums.querySelectorAll('.li-dock-num').forEach((btn) => {
      const on = Number(btn.dataset.id) === idea.id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    cardsGrid.querySelectorAll('.li-card').forEach((card) => {
      const on = Number(card.dataset.id) === idea.id;
      card.classList.toggle('is-active', on);
      const useBtn = card.querySelector('.li-card-use');
      if (useBtn) useBtn.textContent = on ? '✓ Oben aktiv' : 'Oben im Header testen ↑';
    });

    if (opts.scrollTop) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    if (opts.notify) {
      showToast(`Idee ${idea.num} · ${idea.title}`);
    }
  }

  function replayActive(notify = false) {
    const idea = IDEAS.find((x) => x.id === state.activeId) || IDEAS[0];
    triggerPlay(liveSlot.querySelector('.lg-root'), idea.doneMs);
    triggerPlay(macroLight.querySelector('.lg-root'), idea.doneMs);
    triggerPlay(macroDark.querySelector('.lg-root'), idea.doneMs);
    if (idea.webgl && liveGL) liveGL.progress = 0.22;
    if (notify) showToast(`Animation · Idee ${idea.num}`);
  }

  /* --- Build Dock & 10-Card Gallery --- */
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
          <div class="li-card-ghost-ui" aria-hidden="true">
            <span class="li-ghost-dot"></span>
            <span class="li-ghost-pill"></span>
          </div>
          <span class="li-card-replay-hint">↻ Klick = Play</span>
        </div>
        <div class="li-card-body">
          <div class="li-card-top">
            <span class="li-card-num">IDEE ${idea.num} · ${idea.base.toUpperCase()}</span>
            ${idea.rec ? `<span class="li-card-rec">${idea.rec}</span>` : ''}
          </div>
          <h3 class="li-card-title">${idea.title}</h3>
          <p class="li-card-desc">${idea.shortDesc}</p>
          <div class="li-card-foot">
            <button type="button" class="li-card-use" data-use="${idea.id}">Oben im Header testen ↑</button>
            <div class="li-card-actions">
              <button type="button" class="li-card-ico" data-play="${idea.id}" title="Animation abspielen">↻ Play</button>
              <button type="button" class="li-card-ico" data-fav="${idea.id}" aria-pressed="false" title="Als Favorit merken">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                <span>Passt</span>
              </button>
            </div>
          </div>
        </div>
      </article>`).join('');

    bindTilt(cardsGrid);

    cardsGrid.querySelectorAll('.li-card').forEach((card) => {
      const id = Number(card.dataset.id);
      const idea = IDEAS.find((x) => x.id === id);
      const stage = card.querySelector('.li-card-stage');
      const root = stage.querySelector('.lg-root');

      stage.addEventListener('click', () => triggerPlay(root, idea.doneMs));
      card.querySelector('[data-play]')?.addEventListener('click', () => triggerPlay(root, idea.doneMs));
      card.querySelector('[data-use]')?.addEventListener('click', () => {
        setActiveIdea(id, { scrollTop: true, notify: true });
      });
      card.querySelector('[data-fav]')?.addEventListener('click', () => toggleFav(id));
      triggerPlay(root, idea.doneMs);
    });
  }

  function applySurface(mode, notify = false) {
    state.surface = mode;
    const isDark = mode === 'dark';
    document.documentElement.setAttribute('data-mode', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-surface', mode === 'silk' ? 'silk' : 'ribbed');
    headerEl.setAttribute('data-tone', isDark ? 'dark' : 'light');

    document.querySelectorAll('[data-surface-set]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.surfaceSet === mode);
    });
    if (notify) {
      const labels = {
        ribbed: 'Header: Original Champagner-Gold (geriffelt)',
        silk: 'Header: Seidenmatt 2026 (ruhiger Gold-Schimmer)',
        dark: 'Header: Nacht-Atelier (Carbon Dark)'
      };
      showToast(labels[mode] || mode);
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
      const cat = card.dataset.cat;
      const show = flt === 'all' || (flt === 'fav' ? state.favs.has(id) : cat === flt);
      card.classList.toggle('is-hidden', !show);
    });
  }

  function toggleFav(id) {
    if (state.favs.has(id)) {
      state.favs.delete(id);
      showToast(`Idee ${String(id).padStart(2, '0')} aus Favoriten entfernt`);
    } else {
      state.favs.add(id);
      showToast(`Idee ${String(id).padStart(2, '0')} als Favorit markiert ★`);
    }
    saveFavs();
    updateFavUI();
    if (state.filter === 'fav') applyFilter('fav');
  }

  function updateFavUI() {
    const cnt = state.favs.size;
    const fltBtn = document.getElementById('liFavFilter');
    if (fltBtn) fltBtn.textContent = `Favoriten (${cnt})`;

    const mainFav = document.getElementById('liFavBtn');
    if (mainFav) {
      const on = state.favs.has(state.activeId);
      mainFav.classList.toggle('is-fav', on);
      mainFav.setAttribute('aria-pressed', String(on));
      mainFav.querySelector('span').textContent = on ? 'Favorit ★' : 'Passt!';
    }
    cardsGrid.querySelectorAll('[data-fav]').forEach((btn) => {
      const on = state.favs.has(Number(btn.dataset.fav));
      btn.classList.toggle('is-fav', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  /* --- Live Clock, ISO Week & 60s Minimal Progress Hairlines --- */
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
    const cEl = document.getElementById('liClock');
    const dEl = document.getElementById('liDate');
    const kEl = document.getElementById('liKw');
    if (cEl) cEl.textContent = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    if (dEl) dEl.textContent = `${DAYS[now.getDay()]}, ${p(now.getDate())}. ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
    if (kEl) kEl.textContent = `KW ${p(getISOWeek(now))}`;
    syncChronoBars();
  }

  /* --- Lightweight Header Particle Canvas --- */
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
    pts = Array.from({ length: 30 }, (_, i) => ({
      x: Math.random() * r.width,
      y: Math.random() * r.height,
      rad: Math.random() * 2 + 0.9,
      vy: Math.random() * 0.36 + 0.14,
      drift: Math.random() * Math.PI * 2,
      berry: i % 6 === 0,
      a: Math.random() * 0.48 + 0.25
    }));
  }

  function renderParticles() {
    if (!pCanvas || !pCtx) return;
    if (document.hidden) { requestAnimationFrame(renderParticles); return; }
    const r = headerEl.getBoundingClientRect();
    pCtx.clearRect(0, 0, r.width, r.height);
    if (state.particles) {
      const dark = state.surface === 'dark';
      pts.forEach((pt) => {
        if (!reducedMotion) {
          pt.drift += 0.018;
          pt.y += pt.vy;
          pt.x += Math.sin(pt.drift) * 0.3;
          if (pt.y > r.height) { pt.y = -4; pt.x = Math.random() * r.width; }
        }
        pCtx.fillStyle = pt.berry
          ? `rgba(194, 24, 99, ${(pt.a * 0.65).toFixed(2)})`
          : (dark ? `rgba(243, 223, 171, ${pt.a.toFixed(2)})` : `rgba(255, 255, 255, ${Math.min(1, pt.a + 0.25).toFixed(2)})`);
        pCtx.beginPath();
        pCtx.arc(pt.x, pt.y, pt.rad, 0, Math.PI * 2);
        pCtx.fill();
      });
    }
    if (!reducedMotion) requestAnimationFrame(renderParticles);
  }

  /* --- Controls & Keyboard Navigation --- */
  const stepIdea = (delta) => {
    const next = ((state.activeId - 1 + delta + IDEAS.length) % IDEAS.length) + 1;
    setActiveIdea(next, { notify: true });
  };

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
    cardsGrid.querySelectorAll('.li-card').forEach((card, idx) => {
      const idea = IDEAS.find((x) => x.id === Number(card.dataset.id));
      const root = card.querySelector('.lg-root');
      setTimeout(() => triggerPlay(root, idea.doneMs), idx * 70);
    });
    showToast('Alle 10 Logo-Animationen gestartet');
  });

  document.querySelectorAll('[data-surface-set]').forEach((btn) => {
    btn.addEventListener('click', () => applySurface(btn.dataset.surfaceSet, true));
  });
  document.getElementById('liBtnTheme')?.addEventListener('click', () => {
    applySurface(state.surface === 'dark' ? 'ribbed' : 'dark', true);
  });

  document.getElementById('liBtnParticles')?.addEventListener('click', () => {
    state.particles = !state.particles;
    const dot = document.getElementById('liParticleDot');
    if (dot) dot.style.opacity = state.particles ? '1' : '0.2';
    showToast(state.particles ? 'Partikel aktiviert' : 'Partikel pausiert');
  });

  document.getElementById('liBtnShape')?.addEventListener('click', (e) => {
    state.capsule = !state.capsule;
    headerOuter.classList.toggle('is-capsule', state.capsule);
    e.currentTarget.textContent = state.capsule ? 'Form: Kapsel' : 'Form: Breit';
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
    headerEl.style.setProperty('--ph-px', ((((e.clientX - r.left) / r.width) - 0.5) * 2).toFixed(3));
    headerEl.style.setProperty('--ph-py', ((((e.clientY - r.top) / r.height) - 0.5) * 2).toFixed(3));
  }, { passive: true });
  headerEl.addEventListener('pointerleave', () => {
    headerEl.style.setProperty('--ph-px', '0');
    headerEl.style.setProperty('--ph-py', '0');
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepIdea(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepIdea(-1); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); replayActive(true); }
    else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); replayActive(true); }
    else if (e.key === 'd' || e.key === 'D') { applySurface(state.surface === 'dark' ? 'ribbed' : 'dark', true); }
    else if (e.key >= '1' && e.key <= '9') { setActiveIdea(Number(e.key), { notify: true }); }
    else if (e.key === '0') { setActiveIdea(10, { notify: true }); }
  });

  window.addEventListener('resize', resizeParticles);

  /* --- Boot --- */
  buildDock();
  buildGallery();
  applySurface('ribbed', false);
  setActiveIdea(state.activeId, { notify: false });
  tickClock();
  setInterval(tickClock, 1000);
  resizeParticles();
  requestAnimationFrame(renderParticles);
})();
