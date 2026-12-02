/* ==========================================================================
   Jenny's 3D Druckparadies — Testseite 2 Bespoke Liquid Glass Hero Module
   Ultra-Modern 2026 Architectures (Designs 41–80)
   Light Mode: Pure/Pearl White · Champagne Gold · Premium Magenta
   Dark Mode:  Carbon Black · Champagne Gold · Premium Magenta · White
   ========================================================================== */

window.JENNYS_BUILD_V2_HERO = function buildV2Hero(d, h) {
  const { fmtEuro, PRODUCTS, buildLivePrinterMarkup } = h;

  const actions = `
    <div class="hero-btns">
      <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
      <button type="button" class="s-btn-secondary" data-go-page="entstehung">${d.ctaSecondary}</button>
    </div>`;

  switch (d.heroStyle) {
    case 'v2-horizon':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-lens-frame flash-shimmer">
          <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
          <div class="hero-lens-card s-glass">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            <div class="cfg-metrics" style="margin-bottom:1.25rem;">
              <div><strong style="color:var(--text-gold);">Gold Light</strong><span>Tages-Optik</span></div>
              <div><strong style="color:var(--text-magenta);">Magenta</strong><span>Signature CTA</span></div>
              <div><strong>Carbon</strong><span>Dark Mode</span></div>
            </div>
            ${actions}
          </div>
        </div></div></section>`;

    case 'v2-bento-gold':
    case 'v2-bento-magenta': {
      const isMag = d.heroStyle === 'v2-bento-magenta';
      const sideProd = isMag ? PRODUCTS[3] : PRODUCTS[1];
      return `
        <section class="hero-sec"><div class="wrap v2-bento-grid">
          <div class="v2-bento-main flash-shimmer">
            <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
            <div class="v2-bento-glass s-glass">
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2.1rem,3.9vw,3.45rem);">${d.headline}</h1>
              <p class="hero-p" style="margin-bottom:1.2rem;">${d.sub}</p>
              ${actions}
            </div>
          </div>

          <div class="v2-bento-side">
            <div class="v2-bento-photo">
              <img src="${sideProd.img}" alt="${sideProd.name}" />
              <div class="v2-bento-badge s-glass">
                <div>
                  <span class="mono" style="font-size:0.64rem;color:var(--text-gold);display:block;">HIGHLIGHT 2026</span>
                  <strong style="font-size:0.95rem;">${sideProd.name}</strong>
                </div>
                <button type="button" class="btn-add" data-quick-add="${sideProd.id}">+ ${fmtEuro(sideProd.price)}</button>
              </div>
            </div>

            <div class="v2-bento-mini-row">
              <div class="v2-stat-tile ${isMag ? 'is-magenta-tile' : 'is-gold-tile'}">
                <span class="mono" style="font-size:0.64rem;opacity:0.86;letter-spacing:0.12em;">PRÄZISION</span>
                <strong style="font-family:var(--site-display-font);font-size:2rem;line-height:1;">0.08 mm</strong>
                <span style="font-size:0.75rem;opacity:0.9;">Seidenglatter Spiraldruck</span>
              </div>
              <div class="v2-stat-tile ${isMag ? 'is-gold-tile' : 'is-magenta-tile'}" style="cursor:pointer;" data-go-page="entstehung">
                <span class="mono" style="font-size:0.64rem;opacity:0.88;letter-spacing:0.12em;">LIVE ANSEHEN</span>
                <strong style="font-family:var(--site-display-font);font-size:1.85rem;line-height:1;">3D-Druck</strong>
                <span style="font-size:0.75rem;opacity:0.92;">Wie es entsteht →</span>
              </div>
            </div>
          </div>
        </div></section>`;
    }

    case 'v2-arch-gold':
    case 'v2-arch-magenta':
      return `
        <section class="hero-sec"><div class="wrap v2-arch-stage">
          <div>
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            <div class="cfg-metrics" style="margin-bottom:1.35rem;">
              <div><strong style="color:var(--text-gold);">Champagne</strong><span>Light-Basis</span></div>
              <div><strong style="color:var(--text-magenta);">Magenta</strong><span>Signature</span></div>
              <div><strong>0.08 mm</strong><span>Atelier-Druck</span></div>
            </div>
            ${actions}
          </div>
          <div class="v2-arch-frame s-glass">
            <div class="v2-arch-inner flash-shimmer"><img src="${d.heroImage}" alt="${d.name}" /></div>
            <div class="v2-arch-float s-glass">
              <span class="mono" style="font-size:0.64rem;color:var(--text-gold);display:block;">LIQUID GLASS EDITION</span>
              <strong style="display:block;font-size:0.95rem;margin:0.15rem 0;">${d.heroStyle === 'v2-arch-magenta' ? 'Velvet Ribbon N°01' : 'Couture Console Trio'}</strong>
              <span class="mono" style="font-size:0.76rem;color:var(--text-magenta);font-weight:600;">${d.heroStyle === 'v2-arch-magenta' ? '179,00 € · Limitiert' : '219,00 € · Handfinish'}</span>
            </div>
          </div>
        </div></section>`;

    case 'v2-triptych':
      return `
        <section class="hero-sec"><div class="wrap v2-triptych">
          <div class="v2-trip-card s-glass v2-trip-copy">
            <div>
              <span class="s-eyebrow">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2.1rem,3.4vw,3.1rem);margin-top:0.65rem;">${d.headline}</h1>
              <p class="hero-p" style="font-size:0.9rem;">${d.sub}</p>
            </div>
            <div style="display:grid;gap:0.75rem;">
              <div style="display:flex;gap:0.4rem;">
                <span style="flex:1;height:6px;border-radius:99px;background:#FFFFFF;border:1px solid var(--border-gold);"></span>
                <span style="flex:1;height:6px;border-radius:99px;background:linear-gradient(90deg,#e5c680,#b58d3f);"></span>
                <span style="flex:1;height:6px;border-radius:99px;background:#B8155E;"></span>
              </div>
              ${actions}
            </div>
          </div>
          <div class="v2-trip-card flash-shimmer">
            <img src="./assets/liquid-glass-gold-hero.jpg" alt="Liquid Glass Gold Podest" />
            <div class="v2-bento-badge s-glass">
              <div><span class="mono" style="font-size:0.62rem;color:var(--text-gold);display:block;">01 · GOLD PODEST</span><strong>Lumière Duo</strong></div>
              <button type="button" class="btn-add" data-qv-id="lumiere-plinth">Details</button>
            </div>
          </div>
          <div class="v2-trip-card">
            <img src="./assets/liquid-glass-magenta-couture.jpg" alt="Magenta Couture Konsole" />
            <div class="v2-bento-badge s-glass">
              <div><span class="mono" style="font-size:0.62rem;color:var(--text-magenta);display:block;">02 · MAGENTA GLAS</span><strong>Couture Trio</strong></div>
              <button type="button" class="btn-add" data-qv-id="couture-trio">Details</button>
            </div>
          </div>
        </div></section>`;

    case 'v2-capsule-swatch':
      return `
        <section class="hero-sec"><div class="wrap">
          <div class="v2-capsule-stage flash-shimmer">
            <img src="./assets/liquid-glass-gold-hero.jpg" alt="${d.name}" id="v2-cap-img" /><div class="veil"></div>
            <div class="v2-capsule-card s-glass">
              <span class="s-eyebrow" id="v2-cap-eye">${d.eyebrow}</span>
              <h1 class="hero-h1" style="font-size:clamp(2.1rem,4vw,3.45rem);">${d.headline}</h1>
              <p class="hero-p" id="v2-cap-sub">${d.sub}</p>
              <div class="cat-pills" id="v2-cap-swatches" style="margin-bottom:1.3rem;">
                <button type="button" class="cat-pill is-active" data-v2c="./assets/liquid-glass-gold-hero.jpg|Champagne Gold & Pearl|Warme Lichtbrechung über dem Liquid-Glass-Podest mit Pearl White & Champagne Gold.">✦ Gold &amp; Weiß</button>
                <button type="button" class="cat-pill" data-v2c="./assets/liquid-glass-magenta-couture.jpg|Premium Magenta Couture|Expressive Magenta-Skulptur auf schwebender Glaskonsole mit Gold-Halterung.">✦ Magenta Couture</button>
                <button type="button" class="cat-pill" data-v2c="./assets/product-lamp.jpg|Solis Abend-Glow|Transluzentes Plissee-Pearl-White mit warm leuchtendem Premium-Magenta-Kern.">✦ Licht-Objekt</button>
                <button type="button" class="cat-pill" data-v2c="./assets/product-carbon.jpg|Carbon Black (Dark)|Tiefmattes kohlefaserverstärktes PA-CF mit feiner Champagne-Gold-Linie.">✦ Carbon Black</button>
              </div>
              ${actions}
            </div>
          </div>
        </div></section>`;

    case 'v2-passepartout-gold':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-passepartout s-glass">
          <div class="passepartout-img" style="position:relative;">
            <img src="${d.heroImage}" alt="${d.name}" />
            <div class="v2-bento-badge s-glass" style="left:auto;max-width:300px;">
              <div><span class="mono" style="font-size:0.64rem;color:var(--text-gold);display:block;">SOFORT LIEFERBAR</span><strong>Lumière Gold Plinth</strong></div>
              <button type="button" class="btn-add" data-quick-add="lumiere-plinth">+ 139 €</button>
            </div>
          </div>
          <div class="passepartout-foot">
            <div><span class="s-eyebrow">${d.eyebrow}</span><h1 class="hero-h1" style="margin-bottom:0;">${d.headline}</h1></div>
            <div><p class="hero-p" style="margin-bottom:1.1rem;">${d.sub}</p>${actions}</div>
          </div>
        </div></div></section>`;

    case 'v2-halo-gold':
      return `
        <section class="hero-sec"><div class="wrap hero-halo-grid">
          <div class="halo-chip s-glass"><span class="s-eyebrow">Light Mode</span><strong>Gold &amp; Weiß</strong><span style="font-size:0.82rem;color:var(--text-muted);">Champagne Gold + Pure/Pearl White + Premium Magenta</span></div>
          <div style="text-align:center;">
            <div class="halo-photo flash-shimmer" style="max-width:430px;margin:0 auto 1.35rem;border-width:2px;"><img src="${d.heroImage}" alt="${d.name}" /></div>
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1" style="font-size:clamp(2.2rem,4vw,3.4rem);">${d.headline}</h1>
            <p class="hero-p" style="margin-inline:auto;">${d.sub}</p>
            <div class="hero-btns" style="justify-content:center;"><button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button><button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button></div>
          </div>
          <div class="halo-chip s-glass"><span class="s-eyebrow">Dark Mode</span><strong>Carbon</strong><span style="font-size:0.82rem;color:var(--text-muted);">Geräuchertes Carbon-Liquid-Glass mit Goldkanten</span></div>
        </div></section>`;

    case 'v2-gold-split':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-split-box flash-shimmer">
          <div class="hero-split-copy is-gold-panel">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            <div class="hero-btns">
              <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
              <button type="button" class="s-btn-secondary" data-go-page="atelier">${d.ctaSecondary}</button>
            </div>
          </div>
          <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
        </div></div></section>`;

    case 'v2-magenta-split':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-split-box flash-shimmer">
          <div class="hero-split-copy is-magenta-panel">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            <div class="hero-btns">
              <button type="button" class="s-btn-primary" data-go-page="shop">${d.ctaPrimary}</button>
              <button type="button" class="s-btn-secondary" data-go-page="konfigurator">${d.ctaSecondary}</button>
            </div>
          </div>
          <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
        </div></div></section>`;

    case 'v2-cinema-gold':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-lens-frame flash-shimmer">
          <img src="./assets/liquid-glass-gold-hero.jpg" alt="${d.name}" id="cinema-bg-img" /><div class="veil"></div>
          <div class="hero-lens-card s-glass">
            <span class="s-eyebrow" id="cinema-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p" id="cinema-sub">${d.sub}</p>
            <div class="cat-pills" id="cinema-scenes" style="margin-bottom:1.3rem;">
              <button type="button" class="cat-pill is-active" data-c-img="./assets/liquid-glass-gold-hero.jpg" data-c-eye="Szene 01 · Liquid Glass Gold Podest" data-c-sub="Pearl White Spiral-Vase &amp; Premium Magenta Skulptur auf geschliffenem Gold-Glas.">01 Gold-Podest</button>
              <button type="button" class="cat-pill" data-c-img="./assets/liquid-glass-magenta-couture.jpg" data-c-eye="Szene 02 · Magenta Couture Konsole" data-c-sub="Drei Atelier-Ikonen in Weiß, Magenta und Champagne Gold auf schwebendem Glas.">02 Magenta-Konsole</button>
              <button type="button" class="cat-pill" data-c-img="./assets/making-printer.jpg" data-c-eye="Szene 03 · 0.08 mm Live 3D-Druck" data-c-sub="Direkter Blick an die erhitzte Messingdüse während der Schicht-für-Schicht Fertigung.">03 Live-Düse</button>
            </div>
            ${actions}
          </div>
        </div></div></section>`;

    case 'v2-stl-gold':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
          <div class="hero-split-copy is-gold-panel">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            <div class="hero-btns">
              <button type="button" class="s-btn-primary" data-go-page="konfigurator">${d.ctaPrimary}</button>
              <button type="button" class="s-btn-secondary" data-go-page="shop">${d.ctaSecondary}</button>
            </div>
          </div>
          <div class="hero-split-copy" style="background:var(--bg-elevated);gap:1rem;">
            <span class="s-eyebrow">Sofort-Slicing Simulator · Liquid Glass</span>
            <div style="border:1.5px dashed var(--border-gold);border-radius:18px;padding:1.35rem;text-align:center;background:var(--bg-subtle);">
              <strong style="display:block;margin-bottom:0.35rem;">STL / 3MF / OBJ testen</strong>
              <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.45rem;margin-top:0.75rem;">
                <button type="button" class="cat-pill is-active" data-stl-demo="Lumiere_Vase.stl|148 cm³|7h 20m|89 €">Lumiere_Vase.stl</button>
                <button type="button" class="cat-pill" data-stl-demo="Magenta_Knot.3mf|112 cm³|6h 05m|94 €">Magenta_Knot.3mf</button>
                <button type="button" class="cat-pill" data-stl-demo="Gold_Vessel.obj|76 cm³|4h 10m|59 €">Gold_Vessel.obj</button>
              </div>
            </div>
            <div class="cfg-metrics">
              <div><strong id="hero-stl-vol">148 cm³</strong><span>Volumen</span></div>
              <div><strong id="hero-stl-time">7h 20m</strong><span>Druckzeit</span></div>
              <div><strong id="hero-stl-price" style="color:var(--text-magenta);">89 €</strong><span>Sofortpreis</span></div>
            </div>
            <button type="button" class="s-btn-secondary" data-go-page="konfigurator">Zum vollen 3D-Konfigurator →</button>
          </div>
        </div></div></section>`;

    case 'v2-drop-gold':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-split-box flash-shimmer">
          <div class="hero-split-copy is-gold-panel" style="gap:1rem;">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1" style="margin:0;">${d.headline}</h1>
            <p class="hero-p" style="margin:0;">${d.sub}</p>
            <div style="padding:1rem 1.15rem;border-radius:18px;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.38);backdrop-filter:blur(16px);">
              <span class="mono" style="font-size:0.68rem;display:block;margin-bottom:0.35rem;opacity:0.9;">LIMITIERTE GOLD &amp; MAGENTA EDITION ENDET IN</span>
              <strong class="mono" id="hero-drop-timer" style="font-size:clamp(1.25rem,2.4vw,1.8rem);letter-spacing:0.08em;">02T : 14H : 38M : 45S</strong>
              <div style="display:flex;justify-content:space-between;font-size:0.72rem;margin-top:0.55rem;opacity:0.92;"><span>Noch 14 / 50 Exemplare frei</span><span>72% reserviert</span></div>
              <div class="ops-bar" style="margin-top:0.35rem;background:rgba(255,255,255,0.28);"><i style="width:72%;"></i></div>
            </div>
            <div class="hero-btns">
              <button type="button" class="s-btn-primary" data-quick-add="couture-trio">${d.ctaPrimary} (219 €)</button>
              <button type="button" class="s-btn-secondary" data-go-page="shop">${d.ctaSecondary}</button>
            </div>
          </div>
          <div class="hero-split-media"><img src="${d.heroImage}" alt="${d.name}" /></div>
        </div></div></section>`;

    case 'v2-deck-gold': {
      const deckItems = [
        { img: './assets/liquid-glass-gold-hero.jpg', title: 'Lumière Gold Plinth Duo', tag: '01 · Gold & Liquid Glass', meta: '139,00 €' },
        { img: './assets/liquid-glass-magenta-couture.jpg', title: 'Couture Glass Console Set', tag: '02 · Magenta & Gold', meta: '219,00 €' },
        { img: './assets/making-printer.jpg', title: 'Live 0.08 mm 3D-Druck', tag: '03 · Wie es entsteht', meta: '215 °C Düse' },
        { img: './assets/product-lamp.jpg', title: 'Solis Pleat Tischleuchte', tag: '04 · Magenta Glow', meta: '149,00 €' },
      ];
      return `
        <section class="hero-sec"><div class="wrap deck-grid">
          <div>
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            <div style="display:flex;align-items:center;gap:0.55rem;margin-bottom:1.35rem;flex-wrap:wrap;">
              <button type="button" class="icon-pill" id="deck-prev-btn">← Zurück</button>
              <button type="button" class="icon-pill menu-btn" id="deck-next-btn">Nächste Karte →</button>
              <span class="mono" id="deck-counter" style="font-size:0.76rem;color:var(--text-gold);margin-left:0.3rem;">01 / 04</span>
            </div>
            ${actions}
          </div>
          <div class="deck-stack" id="hero-deck-stack">
            ${deckItems.map((it, idx) => `
              <div class="deck-card flash-shimmer" data-deck-idx="${idx}">
                <img src="${it.img}" alt="${it.title}" />
                <div class="deck-card-cap">
                  <div><span class="mono" style="font-size:0.66rem;color:var(--text-gold);display:block;">${it.tag}</span><strong>${it.title}</strong></div>
                  <span class="mono" style="font-size:0.78rem;color:var(--text-magenta);font-weight:600;">${it.meta}</span>
                </div>
              </div>`).join('')}
          </div>
        </div></section>`;
    }

    case 'v2-orbital-gold':
      return `
        <section class="hero-sec"><div class="wrap orbital-box">
          <div>
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            <div class="s-glass" style="border-radius:18px;padding:1rem 1.2rem;margin-bottom:1.3rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
              <div><span class="mono" id="orb-sub" style="font-size:0.7rem;color:var(--text-gold);">ORBIT 01 · GOLD &amp; GLAS</span><strong id="orb-title" style="display:block;font-size:1.15rem;">Lumière Gold Plinth Duo</strong></div>
              <strong class="mono" id="orb-price" style="color:var(--text-magenta);font-size:1.05rem;">139,00 €</strong>
            </div>
            ${actions}
          </div>
          <div class="orbital-stage s-glass" style="padding:1.6rem;">
            <div class="orbital-ring-line"></div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:1.1rem;position:relative;z-index:2;">
              <div class="orbital-center flash-shimmer"><img src="./assets/liquid-glass-gold-hero.jpg" alt="Orbital Fokus" id="orbital-center-img" /></div>
              <div class="orbital-nodes" id="orbital-nodes">
                <button type="button" class="cat-pill is-active" data-orb="./assets/liquid-glass-gold-hero.jpg|Lumière Gold Plinth Duo|ORBIT 01 · GOLD & GLAS|139,00 €">Gold Plinth</button>
                <button type="button" class="cat-pill" data-orb="./assets/liquid-glass-magenta-couture.jpg|Couture Console Trio|ORBIT 02 · MAGENTA & GOLD|219,00 €">Couture Trio</button>
                <button type="button" class="cat-pill" data-orb="./assets/product-lamp.jpg|Solis Pleat Leuchte|ORBIT 03 · MAGENTA CORE|149,00 €">Solis Licht</button>
                <button type="button" class="cat-pill" data-orb="./assets/product-carbon.jpg|Noir Cellular Bowl|ORBIT 04 · CARBON DARK|119,00 €">Carbon Bowl</button>
                <button type="button" class="cat-pill" data-orb="./assets/making-printer.jpg|Live 0.08 mm Druck|ORBIT 05 · WIE ES ENTSTEHT|215 °C Düse">3D-Drucker</button>
              </div>
            </div>
          </div>
        </div></section>`;

    case 'v2-book-gold':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-split-box">
          <div class="hero-split-media flash-shimmer"><img src="./assets/liquid-glass-gold-hero.jpg" alt="Lookbook Kapitel" id="v2-book-img" /></div>
          <div class="hero-split-copy" style="gap:1rem;">
            <span class="s-eyebrow" id="v2-book-chap">Kapitel I · Champagne Gold &amp; Liquid Glass</span>
            <h1 class="hero-h1" style="margin:0;font-size:clamp(2.1rem,3.6vw,3.2rem);" id="v2-book-title">${d.headline}</h1>
            <p class="hero-p" style="margin:0;" id="v2-book-text">${d.sub}</p>
            <div class="cat-pills" id="v2-book-tabs">
              <button type="button" class="cat-pill is-active" data-v2b="0">I · Gold</button>
              <button type="button" class="cat-pill" data-v2b="1">II · Magenta</button>
              <button type="button" class="cat-pill" data-v2b="2">III · 3D-Druck</button>
              <button type="button" class="cat-pill" data-v2b="3">IV · Carbon</button>
            </div>
            ${actions}
          </div>
        </div></div></section>`;

    case 'v2-vision-gold':
      return `
        <section class="hero-sec"><div class="wrap"><div class="hero-double-frame flash-shimmer" style="min-height:570px;">
          <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
          <div class="double-card s-glass">
            <span class="s-eyebrow">${d.eyebrow}</span>
            <h1 class="hero-h1" style="font-size:clamp(2.2rem,4vw,3.6rem);">${d.headline}</h1>
            <p class="hero-p">${d.sub}</p>
            ${actions}
          </div>
          <div style="position:relative;z-index:2;display:grid;gap:0.9rem;">
            <div class="s-glass" style="border-radius:20px;padding:1.1rem 1.25rem;">
              <div class="mono" style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-gold);margin-bottom:0.35rem;"><span>ATELIER 01 · PEARL &amp; GOLD</span><span>84%</span></div>
              <strong style="display:block;font-size:0.96rem;margin-bottom:0.45rem;">Lumière Gold Plinth · 0.08 mm</strong>
              <div class="ops-bar"><i style="width:84%;"></i></div>
            </div>
            <div class="s-glass" style="border-radius:20px;padding:1rem;display:grid;grid-template-columns:68px 1fr auto;gap:0.8rem;align-items:center;">
              <img src="./assets/liquid-glass-magenta-couture.jpg" alt="Couture Trio" style="width:68px;height:68px;border-radius:12px;object-fit:cover;" />
              <div><strong style="display:block;font-size:0.92rem;">Couture Console Trio</strong><span class="mono" style="font-size:0.76rem;color:var(--text-magenta);">219,00 €</span></div>
              <button type="button" class="btn-add" data-quick-add="couture-trio">+ Korb</button>
            </div>
          </div>
        </div></div></section>`;

    case 'v2-masterpiece-80':
      return `
        <section class="hero-sec"><div class="wrap" style="display:grid;gap:1.5rem;">
          <div class="v2-bento-grid">
            <div class="v2-bento-main flash-shimmer" style="min-height:430px;">
              <img src="${d.heroImage}" alt="${d.name}" /><div class="veil"></div>
              <div class="v2-bento-glass s-glass">
                <span class="s-eyebrow">${d.eyebrow}</span>
                <h1 class="hero-h1" style="font-size:clamp(2.1rem,4vw,3.5rem);margin-bottom:0.65rem;">${d.headline}</h1>
                <p class="hero-p" style="margin-bottom:1.15rem;">${d.sub}</p>
                ${actions}
              </div>
            </div>
            <div class="v2-bento-side">
              <div class="v2-bento-photo" style="min-height:220px;">
                <img src="./assets/liquid-glass-magenta-couture.jpg" alt="Couture Trio" />
                <div class="v2-bento-badge s-glass">
                  <div><span class="mono" style="font-size:0.62rem;color:var(--text-magenta);display:block;">NEU 2026</span><strong>Couture Trio</strong></div>
                  <button type="button" class="btn-add" data-quick-add="couture-trio">+ 219 €</button>
                </div>
              </div>
              <div class="v2-bento-mini-row">
                <div class="v2-stat-tile is-gold-tile" style="cursor:pointer;" data-toggle-mode-card>
                  <span class="mono" style="font-size:0.62rem;opacity:0.88;">LIGHT / DARK</span>
                  <strong style="font-family:var(--site-display-font);font-size:1.55rem;line-height:1.1;">Gold ↔ Carbon</strong>
                  <span style="font-size:0.72rem;opacity:0.9;">Klicken zum Testen</span>
                </div>
                <div class="v2-stat-tile is-magenta-tile" style="cursor:pointer;" data-go-page="konfigurator">
                  <span class="mono" style="font-size:0.62rem;opacity:0.88;">3D-STUDIO</span>
                  <strong style="font-family:var(--site-display-font);font-size:1.55rem;line-height:1.1;">Konfigurator</strong>
                  <span style="font-size:0.72rem;opacity:0.9;">Live in 3D →</span>
                </div>
              </div>
            </div>
          </div>
          ${buildLivePrinterMarkup(true)}
        </div></section>`;

    default:
      return null;
  }
};

window.JENNYS_WIRE_V2_HEROES = function wireV2Heroes() {
  // Design #45: Sunlit Gold Capsule live color-world switcher
  document.querySelectorAll('#v2-cap-swatches [data-v2c]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#v2-cap-swatches [data-v2c]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const [img, eye, sub] = b.getAttribute('data-v2c').split('|');
      const im = document.getElementById('v2-cap-img');
      if (im) im.src = img;
      const ey = document.getElementById('v2-cap-eye');
      if (ey) ey.textContent = eye;
      const sb = document.getElementById('v2-cap-sub');
      if (sb) sb.textContent = sub;
    });
  });

  // Design #69: 4-Chapter Glass Lookbook (V2 chapters)
  const v2BookTabs = document.querySelectorAll('#v2-book-tabs [data-v2b]');
  if (v2BookTabs.length) {
    const chaps = [
      { img: './assets/liquid-glass-gold-hero.jpg', chap: 'Kapitel I · Champagne Gold & Liquid Glass', title: 'Vier Kapitel <em>moderner 3D-Kunst.</em>', text: 'Sonnenlicht bricht sich in geschliffenem Kristallglas — Pearl White und Champagne Gold prägen den hellen Light Mode.' },
      { img: './assets/liquid-glass-magenta-couture.jpg', chap: 'Kapitel II · Premium Magenta Couture', title: 'Selbstbewusstes <em>Signature Magenta.</em>', text: 'Hochglänzende Skulpturen in tiefem Rubin-Magenta setzen den unverwechselbaren Fokus auf jeder Konsole.' },
      { img: './assets/making-printer.jpg', chap: 'Kapitel III · 0.08 mm Präzisionsdruck', title: 'Schicht für Schicht <em>im Atelier.</em>', text: 'Unsere erhitzte Messingdüse baut bis zu 3.000 hauchdünne Spiral-Schichten ganz ohne sichtbare Naht.' },
      { img: './assets/product-carbon.jpg', chap: 'Kapitel IV · Carbon Black Dark Mode', title: 'Nacht-Luxus in <em>Carbon Black.</em>', text: 'Im Dark Mode taucht die gesamte Website in edles tiefmattes Carbon Black mit leuchtenden Gold- und Magenta-Kanten.' },
    ];
    v2BookTabs.forEach((b) => b.addEventListener('click', () => {
      v2BookTabs.forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      const c = chaps[Number(b.getAttribute('data-v2b'))];
      document.getElementById('v2-book-img').src = c.img;
      document.getElementById('v2-book-chap').textContent = c.chap;
      document.getElementById('v2-book-title').innerHTML = c.title;
      document.getElementById('v2-book-text').textContent = c.text;
    }));
  }
};
