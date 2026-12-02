/* ==========================================================================
   Jenny's 3D Druckparadies — J3D Studio Application Controller
   Kunden-Studio (Geführt) & Jenny Profi-CAD (Software) · Bambu Lab X2D Ready
   ========================================================================== */

(() => {
  'use strict';

  const E = window.J3DEngine;
  if (!E) return;

  /* ---------- Trademark / Brand Word Pre-Filter (Stufe 3 Markenrechtsschutz) ---------- */
  const BLOCKED_BRANDS = [
    'disney', 'mickey', 'minnie', 'donald duck', 'elsa', 'frozen', 'pixar', 'marvel',
    'spiderman', 'spider-man', 'batman', 'superman', 'avengers', 'ironman', 'iron man',
    'pokemon', 'pokémon', 'pikachu', 'nintendo', 'mario', 'zelda', 'kirby', 'sonic',
    'lego', 'playmobil', 'barbie', 'hello kitty', 'sanrio', 'paw patrol', 'peppa',
    'harry potter', 'hogwarts', 'star wars', 'darth vader', 'yoda', 'grogu', 'mandalorian',
    'nike', 'adidas', 'puma', 'gucci', 'chanel', 'prada', 'dior', 'louis vuitton', 'rolex', 'versace',
    'bmw', 'mercedes', 'amg', 'porsche', 'audi', 'ferrari', 'lamborghini', 'vw', 'volkswagen', 'tesla',
    'fc bayern', 'bvb', 'borussia', 'schalke', 'hsv', 'eintracht', 'bundesliga', 'uefa', 'fifa',
    'apple', 'iphone', 'coca cola', 'coca-cola', 'red bull', 'redbull', 'monster energy', 'starbucks', 'netflix',
  ];

  function checkTrademarkText(str) {
    const low = String(str || '').toLowerCase();
    for (const term of BLOCKED_BRANDS) {
      if (low.includes(term)) return term;
    }
    return null;
  }

  /* ---------- Default Parametric Preset Configurations ---------- */
  const DEFAULT_CONFIGS = {
    adventskranz: {
      title: 'Mein Adventskranz 2026',
      style: 'spiral',
      diameter: 220,
      ringWidth: 46,
      height: 30,
      ribs: 24,
      twist: 1.2,
      candleType: 'tealight',
      candleLayout: 'even',
      showNumbers: true,
      showDeco: true,
      decoType: 'stars',
      split4: false,
      engraving: 'ADVENT 2026',
      mainColor: 'pearl',
      accentColor: 'gold',
      decoColor: 'magenta',
    },
    vase: {
      title: 'Atelier Spiral-Vase',
      shape: 'tulip',
      height: 175,
      radius: 48,
      wall: 3.2,
      flutes: 18,
      twist: 135,
      goldRim: true,
      mainColor: 'pearl',
      accentColor: 'gold',
    },
    plakette: {
      title: 'Personalisierte 3D-Plakette',
      shape: 'rounded',
      width: 136,
      depth: 50,
      thick: 4.8,
      line1: 'JENNY 3D',
      line2: 'ATELIER 2026',
      keyring: false,
      withBorder: true,
      mainColor: 'carbon',
      accentColor: 'gold',
      decoColor: 'magenta',
    },
    leuchte: {
      title: 'LED-Leuchte & Lithophan',
      pattern: 'pleat',
      height: 135,
      radius: 46,
      pleats: 24,
      mainColor: 'pure',
      accentColor: 'gold',
    },
    skulptur: {
      title: 'Atelier 3D-Skulptur',
      style: 'star',
      size: 112,
      arms: 6,
      thick: 16,
      withLoop: true,
      mainColor: 'gold',
      accentColor: 'magenta',
    },
    frei: {
      title: 'Freier Profi-Entwurf',
      mainColor: 'pearl',
      accentColor: 'gold',
    },
  };

  /* ---------- Studio State ---------- */
  const QUEUE_KEY = 'j3d_studio_print_queue_v1';
  const BRIDGE_KEY = 'j3d_studio_bridge_url_v1';
  const TEMPLATES_KEY = 'j3d_studio_saved_templates_v1';

  const state = {
    studioMode: 'customer', // 'customer' | 'pro'
    activePreset: 'adventskranz',
    configs: JSON.parse(JSON.stringify(DEFAULT_CONFIGS)),
    objects: [],
    selectedId: null,
    layerHeight: 0.12,
    lithoGrid: null,
    uploadedGrid: null,
    uploadedName: '',
    uploadOpts: { mode: 'relief', sizeMm: 64, depthH: 3.6, baseH: 2.0, invert: false, threshold: 0.36 },
    undoStack: [],
    redoStack: [],
    slicerPlaying: false,
    slicerAnimId: null,
    printQueue: [],
    bridgeUrl: 'http://192.168.178.50:8765/api/print-job',
    uidCounter: 1,
  };

  try {
    state.printQueue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    const savedBridge = localStorage.getItem(BRIDGE_KEY);
    if (savedBridge) state.bridgeUrl = savedBridge;
  } catch { /* ignore storage restrictions */ }

  /* ---------- DOM References ---------- */
  const $ = (id) => document.getElementById(id);
  const rootEl = $('j3d-studio-root');
  const canvasEl = $('j3d-canvas');
  const toastEl = $('site-toast');

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2900);
  }

  function downloadBytes(bytes, filename, mime = 'application/octet-stream') {
    const blob = new Blob([bytes], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  /* ---------- Initialize WebGL2 Viewport ---------- */
  const viewport = new E.J3DViewport(canvasEl, (pickedId) => {
    selectObject(pickedId);
  });

  /* ---------- Undo / Redo Snapshot Helpers ---------- */
  function snapshotScene() {
    return {
      activePreset: state.activePreset,
      configs: JSON.parse(JSON.stringify(state.configs)),
      selectedId: state.selectedId,
      objects: state.objects.map((o) => ({
        id: o.id,
        name: o.name,
        filament: o.filament,
        visible: o.visible !== false,
        pos: [...o.pos],
        rot: [...o.rot],
        scale: [...o.scale],
        mesh: o.mesh, // immutable geometry reference
        meta: o.meta ? { ...o.meta } : null,
      })),
    };
  }

  function pushUndo() {
    state.undoStack.push(snapshotScene());
    if (state.undoStack.length > 35) state.undoStack.shift();
    state.redoStack.length = 0;
    updateHistoryButtons();
  }

  function restoreSnapshot(snap) {
    state.activePreset = snap.activePreset;
    state.configs = JSON.parse(JSON.stringify(snap.configs));
    state.objects = snap.objects.map((o) => ({
      ...o,
      pos: [...o.pos],
      rot: [...o.rot],
      scale: [...o.scale],
    }));
    state.selectedId = snap.selectedId;
    syncAllUI();
  }

  function undo() {
    if (!state.undoStack.length) return;
    state.redoStack.push(snapshotScene());
    restoreSnapshot(state.undoStack.pop());
    showToast('↶ Schritt rückgängig gemacht');
  }

  function redo() {
    if (!state.redoStack.length) return;
    state.undoStack.push(snapshotScene());
    restoreSnapshot(state.redoStack.pop());
    showToast('↷ Schritt wiederhergestellt');
  }

  function updateHistoryButtons() {
    const u = $('btn-undo'), r = $('btn-redo');
    if (u) u.disabled = state.undoStack.length === 0;
    if (r) r.disabled = state.redoStack.length === 0;
  }

  /* ---------- Preset Scene Rebuilding ---------- */
  function rebuildPresetScene(keepCustomExtras = true) {
    const preset = state.activePreset;
    const cfg = state.configs[preset];
    const extras = keepCustomExtras ? state.objects.filter((o) => o.meta && o.meta.custom) : [];
    let generated = [];

    if (preset === 'adventskranz') {
      generated = E.buildAdventskranzScene(cfg);
    } else if (preset === 'vase') {
      generated = E.buildVaseScene(cfg);
    } else if (preset === 'plakette') {
      generated = E.buildPlaqueScene(cfg);
    } else if (preset === 'leuchte') {
      generated = E.buildLampScene(cfg, state.lithoGrid);
    } else if (preset === 'skulptur') {
      generated = E.buildSculptureScene(cfg);
    } else if (preset === 'frei') {
      if (!extras.length) {
        generated = [
          { id: 'free-base', name: 'Atelier-Sockel (Start)', filament: 'pearl', mesh: E.createCylinder(46, 44, 14, 48, 0), pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], meta: { custom: true } },
          { id: 'free-star', name: '3D-Stern (Gold)', filament: 'gold', mesh: E.createStar(28, 12, 5, 10, 1.8), pos: [0, 0, 14], rot: [0, 0, 0], scale: [1, 1, 1], meta: { custom: true } },
        ];
      }
    }

    state.objects = [...generated, ...extras];
    if (!state.objects.some((o) => o.id === state.selectedId)) {
      state.selectedId = state.objects[0]?.id || null;
    }
    syncSceneAndStats();
  }

  function loadPreset(presetKey, pushHistory = true) {
    if (!DEFAULT_CONFIGS[presetKey]) return;
    if (pushHistory && state.objects.length) pushUndo();
    state.activePreset = presetKey;
    state.objects = [];
    $('ip-text-alert')?.classList.remove('is-visible');
    rebuildPresetScene(false);
    // Adjust camera framing comfortably for each preset
    if (presetKey === 'vase') {
      viewport.cam = { yaw: 0.72, pitch: 0.34, dist: 430, target: [0, 0, 88] };
    } else if (presetKey === 'leuchte') {
      viewport.cam = { yaw: 0.72, pitch: 0.38, dist: 365, target: [0, 0, 68] };
    } else if (presetKey === 'plakette') {
      viewport.cam = { yaw: -Math.PI / 2, pitch: 0.88, dist: 235, target: [0, 0, 4] };
    } else if (presetKey === 'adventskranz') {
      viewport.cam = { yaw: 0.72, pitch: 0.62, dist: 415, target: [0, -8, 16] };
    } else {
      viewport.cam = { yaw: 0.72, pitch: 0.56, dist: 350, target: [0, 0, 26] };
    }
    resetSlicePlane();
    syncAllUI();
  }

  /* ---------- Mode Switching (Kunden-Studio <-> Jenny Profi-CAD) ---------- */
  function setStudioMode(mode) {
    state.studioMode = mode === 'pro' ? 'pro' : 'customer';
    rootEl?.setAttribute('data-studio-view', state.studioMode);
    document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-studio-mode') === state.studioMode);
    });
    if (state.studioMode === 'customer') {
      const shapesTab = document.querySelector('[data-left-tab="shapes"]');
      if (shapesTab?.classList.contains('is-active')) {
        document.querySelector('[data-left-tab="presets"]')?.click();
      }
    }
    const badge = $('studio-mode-sub');
    if (badge) {
      badge.textContent = state.studioMode === 'pro'
        ? 'Jenny Profi-CAD · Freier 3D-Baukasten · X2D Print-Queue'
        : 'Kunden-Studio · Geführt · 100 % Markenfrei & X2D-Geprüft';
    }
    syncAllUI();
  }

  /* ---------- Object Operations (Profi-CAD Software Tools) ---------- */
  function getSelected() {
    return state.objects.find((o) => o.id === state.selectedId) || null;
  }

  function selectObject(id) {
    state.selectedId = id;
    renderSceneTree();
    renderTransformPanel();
    syncViewportObjects();
  }

  function addCustomObject(name, mesh, filament = 'gold', pos = [0, 0, 0]) {
    pushUndo();
    const id = `obj-${Date.now()}-${state.uidCounter++}`;
    const obj = {
      id,
      name,
      filament,
      visible: true,
      mesh,
      pos: [...pos],
      rot: [0, 0, 0],
      scale: [1, 1, 1],
      meta: { custom: true },
    };
    state.objects.push(obj);
    state.selectedId = id;
    syncAllUI();
    showToast(`+ „${name}“ auf das Druckbett gelegt`);
  }

  function addPrimitive(type) {
    const fil = state.configs[state.activePreset]?.accentColor || 'gold';
    const spread = ((state.objects.length % 5) - 2) * 14;
    if (type === 'box')      addCustomObject('Quader 36×36×24', E.createBox(36, 36, 24), fil, [spread, 0, 0]);
    if (type === 'cylinder') addCustomObject('Zylinder Ø40×32', E.createCylinder(20, 20, 32, 40), fil, [spread, 0, 0]);
    if (type === 'ring')     addCustomObject('Torus-Ring Ø56', E.createTorus(22, 6, 44, 18), fil, [spread, 0, 0]);
    if (type === 'sphere')   addCustomObject('Kugel Ø36', E.createSphere(18, 28, 18), fil, [spread, 0, 0]);
    if (type === 'cone')     addCustomObject('Kegel Ø38×42', E.createCylinder(19, 0.5, 42, 36), fil, [spread, 0, 0]);
    if (type === 'hex')      addCustomObject('Sechseck-Sockel', E.createCylinder(24, 24, 18, 6), fil, [spread, 0, 0]);
    if (type === 'star')     addCustomObject('3D-Stern', E.createStar(22, 9.5, 5, 10, 1.6), 'gold', [spread, 0, 0]);
    if (type === 'tree')     addCustomObject('3D-Tannenbaum', E.createPineTree(16, 42), 'pearl', [spread, 0, 0]);
    if (type === 'heart')    addCustomObject('3D-Herz', E.createHeart(36, 10), 'magenta', [spread, 0, 0]);
    if (type === 'cup')      addCustomObject('LED-Kerzenfassung Ø39,5', E.createHollowCylinder(24.2, 19.9, 14, 36, 0, 3), 'gold', [spread, 0, 0]);
    if (type === 'plinth')   addCustomObject('Atelier-Podest Ø90', E.createCylinder(45, 43, 12, 48), 'carbon', [0, 0, 0]);
  }

  function snapSelectedToBed() {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    const b = E.getObjectWorldBounds(obj);
    obj.pos[2] = Number((obj.pos[2] - b.min[2]).toFixed(2));
    syncAllUI();
    showToast('⬇ Objekt plan auf Druckbett (Z = 0 mm) gesetzt');
  }

  function centerSelected() {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    const b = E.getObjectWorldBounds(obj);
    const cx = (b.min[0] + b.max[0]) / 2;
    const cy = (b.min[1] + b.max[1]) / 2;
    obj.pos[0] = Number((obj.pos[0] - cx).toFixed(2));
    obj.pos[1] = Number((obj.pos[1] - cy).toFixed(2));
    syncAllUI();
    showToast('◎ Objekt zentriert');
  }

  function duplicateSelected() {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    const clone = {
      id: `obj-${Date.now()}-${state.uidCounter++}`,
      name: `${obj.name} (Kopie)`,
      filament: obj.filament,
      visible: true,
      mesh: obj.mesh,
      pos: [obj.pos[0] + 22, obj.pos[1] + 10, obj.pos[2]],
      rot: [...obj.rot],
      scale: [...obj.scale],
      meta: { custom: true },
    };
    state.objects.push(clone);
    state.selectedId = clone.id;
    syncAllUI();
    showToast('⧉ Objekt dupliziert');
  }

  function circularArraySelected(count = 4) {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    const r = Math.hypot(obj.pos[0], obj.pos[1]) || 68;
    const baseAng = Math.atan2(obj.pos[1], obj.pos[0]);
    for (let i = 1; i < count; i++) {
      const ang = baseAng + (i / count) * Math.PI * 2;
      state.objects.push({
        id: `arr-${Date.now()}-${state.uidCounter++}`,
        name: `${obj.name} #${i + 1}`,
        filament: obj.filament,
        visible: true,
        mesh: obj.mesh,
        pos: [Number((Math.cos(ang) * r).toFixed(1)), Number((Math.sin(ang) * r).toFixed(1)), obj.pos[2]],
        rot: [obj.rot[0], obj.rot[1], Number((obj.rot[2] + (i / count) * 360).toFixed(1))],
        scale: [...obj.scale],
        meta: { custom: true },
      });
    }
    syncAllUI();
    showToast(`◎ Kreismuster ×${count} erstellt (Radius ${Math.round(r)} mm)`);
  }

  function mirrorSelectedX() {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    obj.pos[0] = -obj.pos[0];
    obj.rot[2] = -obj.rot[2];
    syncAllUI();
    showToast('↔ Objekt an X-Achse gespiegelt');
  }

  function deleteObject(id) {
    if (state.objects.length <= 1) {
      showToast('Mindestens ein Objekt bleibt auf dem Druckbett.');
      return;
    }
    pushUndo();
    state.objects = state.objects.filter((o) => o.id !== id);
    if (state.selectedId === id) state.selectedId = state.objects[0]?.id || null;
    syncAllUI();
    showToast('✕ Objekt entfernt');
  }

  /* ---------- Safe Atelier Motif & Custom Image/SVG → 3D ---------- */
  async function insertSafeMotif(motifId) {
    const m = E.SAFE_MOTIFS.find((x) => x.id === motifId);
    if (!m) return;
    try {
      const grid = await E.loadSvgStringToGrid(m.svg, 52);
      const mesh = E.createMeshFromLuminance(grid.data, grid.w, grid.h, {
        mode: state.uploadOpts.mode === 'lithophane' ? 'relief' : state.uploadOpts.mode,
        sizeMm: state.uploadOpts.sizeMm,
        baseH: state.uploadOpts.baseH,
        depthH: state.uploadOpts.depthH,
        invert: state.uploadOpts.invert,
        threshold: 0.35,
      });
      const stats = E.computeSceneStats(state.objects, state.layerHeight);
      const zDrop = state.activePreset === 'plakette' ? 4.4 : 0;
      addCustomObject(`Motiv: ${m.label} (Markenfrei)`, mesh, 'gold', [0, state.activePreset === 'adventskranz' ? 0 : 0, zDrop]);
    } catch (err) {
      console.error(err);
      showToast('Motiv konnte nicht konvertiert werden.');
    }
  }

  function handleUploadedImageFile(file) {
    if (!file) return;
    const ipAlert = $('ip-warning-banner');
    const rightsChk = $('upload-rights-check');
    if (rightsChk && !rightsChk.checked) {
      showToast('Bitte zuerst die Rechte-Bestätigung anhaken!');
      rightsChk.focus();
      return;
    }
    const blocked = checkTrademarkText(file.name);
    if (blocked) {
      if (ipAlert) {
        ipAlert.textContent = `⚠ Markenrechts-Schutz: Der Dateiname enthält den geschützten Begriff „${blocked.toUpperCase()}“. Fremde Markenlogos & Figuren drucken wir nicht — bitte nutze eigene Grafiken oder unsere markenfreie Bibliothek.`;
        ipAlert.classList.add('is-visible');
      }
      showToast(`⚠ Upload gestoppt: geschützter Begriff „${blocked}“ erkannt`);
      return;
    }
    if (ipAlert) ipAlert.classList.remove('is-visible');

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const grid = E.rasterizeImageToGrid(img, 60);
        state.uploadedGrid = grid;
        state.uploadedName = file.name.replace(/\.[^.]+$/, '');
        if (state.activePreset === 'leuchte' && state.configs.leuchte.pattern === 'lithophane') {
          state.lithoGrid = grid;
          rebuildPresetScene(true);
          showToast(`✨ Foto „${state.uploadedName}“ direkt als 3D-Lithophan-Leuchte angewendet!`);
          return;
        }
        const mesh = E.createMeshFromLuminance(grid.data, grid.w, grid.h, state.uploadOpts);
        const modeLabel = state.uploadOpts.mode === 'lithophane' ? 'Lithophan' : state.uploadOpts.mode === 'silhouette' ? '3D-Ausstanzung' : '3D-Relief';
        addCustomObject(`${modeLabel}: ${state.uploadedName.slice(0, 14)}`, mesh, state.uploadOpts.mode === 'lithophane' ? 'pure' : 'gold', [0, 0, 0]);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- UI Rendering: Dynamic Template Parameter Controls ---------- */
  function renderPresetParams() {
    const host = $('j3d-preset-controls');
    if (!host) return;
    const p = state.activePreset;
    const c = state.configs[p];

    const range = (key, label, min, max, step, unit = 'mm') => `
      <div class="j3d-field">
        <div class="j3d-field-head"><span>${label}</span><strong data-val-for="${key}">${c[key]} ${unit}</strong></div>
        <input type="range" class="j3d-range" data-cfg-range="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${c[key]}" />
      </div>`;

    const chips = (key, label, items) => `
      <div class="j3d-field">
        <div class="j3d-field-head"><span>${label}</span></div>
        <div class="j3d-chip-row">
          ${items.map(([val, text]) => `<button type="button" class="j3d-chip ${c[key] === val ? 'is-active' : ''}" data-cfg-chip="${key}" data-val="${val}">${text}</button>`).join('')}
        </div>
      </div>`;

    const toggle = (key, label) => `
      <label class="j3d-toggle-row">
        <span>${label}</span>
        <input type="checkbox" data-cfg-check="${key}" ${c[key] ? 'checked' : ''} />
      </label>`;

    let html = '';
    if (p === 'adventskranz') {
      html += chips('style', 'Kranz-Design', [
        ['spiral', 'Spiral-Rillen'], ['wave', 'Sanfte Welle'], ['facet', 'Facetten'], ['smooth', 'Minimal'], ['bar', '4er-Balken'],
      ]);
      html += range('diameter', 'Durchmesser / Länge', 150, 310, 5, 'mm');
      html += range('height', 'Kranz-Höhe', 20, 58, 2, 'mm');
      html += range('ribs', 'Rillen / Struktur', 0, 36, 2, '×');
      html += chips('candleType', 'Kerzenhalter (4×)', [
        ['tealight', 'LED-Teelicht Ø39,5'], ['pillar', 'LED-Stumpe Ø52'], ['stick', 'Stab + Metalltülle'],
      ]);
      html += chips('candleLayout', 'Höhen-Anordnung', [
        ['even', 'Gleichmäßig'], ['stairs', '4er-Treppe'],
      ]);
      html += toggle('showNumbers', '3D-Adventszahlen 1–4 hinzufügen');
      html += toggle('showDeco', 'Deko-Elemente (4×) hinzufügen');
      if (c.showDeco) {
        html += chips('decoType', 'Deko-Motiv', [['stars', '★ 3D-Sterne'], ['trees', '🎄 Mini-Tannen']]);
      }
      if (c.style !== 'bar') {
        html += toggle('split4', 'In 4 Steck-Segmente teilen (für >250 mm)');
      }
      html += `
        <div class="j3d-field">
          <div class="j3d-field-head"><span>Persönliche 3D-Gravur-Plakette</span><strong style="color:var(--text-subtle);">optional</strong></div>
          <input type="text" class="j3d-input" data-cfg-text="engraving" maxlength="22" value="${c.engraving || ''}" placeholder="z. B. ADVENT 2026 oder FAMILIE M." />
        </div>`;
    } else if (p === 'vase') {
      html += chips('shape', 'Vasen-Silhouette', [
        ['tulip', 'Tulpe'], ['amphora', 'Amphore'], ['hourglass', 'Sanduhr'], ['chalice', 'Kelch'], ['column', 'Säule'],
      ]);
      html += range('height', 'Höhe', 90, 240, 5, 'mm');
      html += range('radius', 'Radius', 30, 80, 2, 'mm');
      html += range('flutes', 'Skulptur-Rillen', 0, 32, 2, '×');
      html += range('twist', 'Spiral-Drehung', 0, 300, 15, '°');
      html += range('wall', 'Wandstärke', 2.0, 5.0, 0.4, 'mm');
      html += toggle('goldRim', 'Champagne-Gold Akzentrand oben');
    } else if (p === 'plakette') {
      html += chips('shape', 'Plaketten-Form', [
        ['rounded', 'Abgerundet'], ['oval', 'Oval'], ['hex', 'Sechseck'], ['heart', 'Herz'],
      ]);
      html += `
        <div class="j3d-field">
          <div class="j3d-field-head"><span>Zeile 1 (3D-Schrift)</span></div>
          <input type="text" class="j3d-input" data-cfg-text="line1" maxlength="18" value="${c.line1 || ''}" />
        </div>
        <div class="j3d-field">
          <div class="j3d-field-head"><span>Zeile 2 (optional)</span></div>
          <input type="text" class="j3d-input" data-cfg-text="line2" maxlength="22" value="${c.line2 || ''}" />
        </div>`;
      html += range('width', 'Breite', 64, 210, 4, 'mm');
      html += range('depth', 'Tiefe / Höhe', 28, 95, 2, 'mm');
      html += range('thick', 'Plattenstärke', 3.0, 10.0, 0.4, 'mm');
      html += toggle('keyring', 'Schlüsselring-Öse hinzufügen');
      html += toggle('withBorder', 'Erhabener Zierrahmen');
    } else if (p === 'leuchte') {
      html += chips('pattern', 'Leucht-Stil', [
        ['pleat', 'Plissee-Welle'], ['diamond', 'Kristall-Facetten'], ['lithophane', 'Foto-Lithophan'],
      ]);
      html += range('height', 'Leuchten-Höhe', 80, 220, 5, 'mm');
      html += range('radius', 'Radius', 32, 74, 2, 'mm');
      if (c.pattern !== 'lithophane') html += range('pleats', 'Falten / Facetten', 10, 40, 2, '×');
      if (c.pattern === 'lithophane') {
        html += `<div style="font-size:0.74rem;color:var(--text-muted);padding:0.55rem 0.65rem;border-radius:12px;background:rgba(200,164,93,0.1);border:1px solid var(--border-gold);">
          💡 <strong>Foto-Lithophan aktiv:</strong> Lade links unter <em>„Grafik → 3D“</em> dein eigenes Foto hoch — der Designer wandelt es direkt in die leuchtende Zylinderwand um (0,9–3,2 mm)!
        </div>`;
      }
    } else if (p === 'skulptur') {
      html += chips('style', 'Skulptur-Form', [
        ['star', 'Facetten-Stern'], ['snowflake', 'Schneeflocke'], ['moebius', 'Möbius-Band'],
      ]);
      html += range('size', 'Größe', 60, 190, 4, 'mm');
      if (c.style !== 'moebius') html += range('arms', 'Spitzen / Arme', 5, 10, 1, '×');
      html += range('thick', 'Tiefe / Stärke', 8, 30, 2, 'mm');
      if (c.style !== 'moebius') html += toggle('withLoop', 'Aufhänge-Öse hinzufügen');
    } else {
      html += `<div style="font-size:0.77rem;color:var(--text-muted);line-height:1.45;">
        Du befindest dich auf dem freien <strong>256 × 256 mm Bambu Lab X2D Druckbett</strong>. Füge links unter <em>„+ Formen“</em> oder <em>„Grafik → 3D“</em> beliebige 3D-Körper, 3D-Texte, sichere Motive oder eigene Grafiken hinzu!
      </div>`;
    }

    host.innerHTML = html;

    // Bind dynamic inputs
    host.querySelectorAll('[data-cfg-range]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.getAttribute('data-cfg-range');
        const unit = inp.getAttribute('data-unit') || '';
        const val = parseFloat(inp.value);
        c[key] = val;
        const lbl = host.querySelector(`[data-val-for="${key}"]`);
        if (lbl) lbl.textContent = `${val} ${unit}`;
        if (p === 'adventskranz' && key === 'diameter' && val > 250 && !c.split4 && c.style !== 'bar') {
          showToast('💡 >250 mm: Tipp — aktiviere „In 4 Steck-Segmente teilen“ für den Bambu Lab X2D!');
        }
        rebuildPresetScene(true);
      });
    });

    host.querySelectorAll('[data-cfg-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushUndo();
        c[btn.getAttribute('data-cfg-chip')] = btn.getAttribute('data-val');
        rebuildPresetScene(true);
        renderPresetParams();
      });
    });

    host.querySelectorAll('[data-cfg-check]').forEach((chk) => {
      chk.addEventListener('change', () => {
        pushUndo();
        c[chk.getAttribute('data-cfg-check')] = chk.checked;
        rebuildPresetScene(true);
        renderPresetParams();
      });
    });

    host.querySelectorAll('[data-cfg-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.getAttribute('data-cfg-text');
        const bad = checkTrademarkText(inp.value);
        const ipEl = $('ip-text-alert');
        if (bad) {
          if (ipEl) {
            ipEl.textContent = `⚠ Markenrechts-Filter: „${bad.toUpperCase()}“ ist eine geschützte Marke und wird für den Verkauf nicht geprägt.`;
            ipEl.classList.add('is-visible');
          }
          return;
        }
        if (ipEl) ipEl.classList.remove('is-visible');
        c[key] = inp.value;
        rebuildPresetScene(true);
      });
    });
  }

  /* ---------- UI Rendering: Filament Swatches, Scene Tree, Transform, Stats ---------- */
  function renderFilamentPanel() {
    const mainHost = $('j3d-swatch-main');
    const accHost = $('j3d-swatch-accent');
    const selHost = $('j3d-swatch-selected');
    const c = state.configs[state.activePreset] || {};
    const sel = getSelected();

    const makeSwatches = (activeId, attr) => Object.values(E.FILAMENTS).map((f) => `
      <button type="button" class="j3d-swatch ${activeId === f.id ? 'is-active' : ''}" ${attr}="${f.id}">
        <span class="j3d-swatch-dot" style="background:${f.hex};"></span>
        <span>${f.short}</span>
      </button>`).join('');

    if (mainHost) {
      mainHost.innerHTML = makeSwatches(c.mainColor || 'pearl', 'data-main-fil');
      mainHost.querySelectorAll('[data-main-fil]').forEach((b) => {
        b.addEventListener('click', () => {
          pushUndo();
          c.mainColor = b.getAttribute('data-main-fil');
          rebuildPresetScene(true);
          renderFilamentPanel();
        });
      });
    }

    if (accHost) {
      accHost.innerHTML = makeSwatches(c.accentColor || 'gold', 'data-acc-fil');
      accHost.querySelectorAll('[data-acc-fil]').forEach((b) => {
        b.addEventListener('click', () => {
          pushUndo();
          c.accentColor = b.getAttribute('data-acc-fil');
          rebuildPresetScene(true);
          renderFilamentPanel();
        });
      });
    }

    if (selHost) {
      selHost.innerHTML = makeSwatches(sel?.filament || 'gold', 'data-sel-fil');
      selHost.querySelectorAll('[data-sel-fil]').forEach((b) => {
        b.addEventListener('click', () => {
          const obj = getSelected();
          if (!obj) return;
          pushUndo();
          obj.filament = b.getAttribute('data-sel-fil');
          syncAllUI();
        });
      });
    }
  }

  function renderSceneTree() {
    const host = $('j3d-scene-list');
    const cnt = $('j3d-obj-count');
    if (cnt) cnt.textContent = `${state.objects.length} Teile`;
    if (!host) return;

    host.innerHTML = state.objects.map((o) => {
      const f = E.FILAMENTS[o.filament] || E.FILAMENTS.pearl;
      const isSel = o.id === state.selectedId;
      return `
        <div class="j3d-scene-item ${isSel ? 'is-selected' : ''} ${o.visible === false ? 'is-hidden' : ''}" data-sel-obj="${o.id}">
          <span class="j3d-scene-dot" style="background:${f.hex};"></span>
          <div class="j3d-scene-meta">
            <strong>${o.name}</strong>
            <small>${f.short} · Slot ${f.slot} · ${o.mesh?.triCount || 0} Δ</small>
          </div>
          <div class="j3d-scene-btns">
            <button type="button" class="j3d-icon-mini" data-vis-obj="${o.id}" title="Ein-/Ausblenden">${o.visible === false ? '○' : '👁'}</button>
            <button type="button" class="j3d-icon-mini" data-del-obj="${o.id}" title="Entfernen">✕</button>
          </div>
        </div>`;
    }).join('');

    host.querySelectorAll('[data-sel-obj]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        selectObject(row.getAttribute('data-sel-obj'));
      });
    });
    host.querySelectorAll('[data-vis-obj]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const obj = state.objects.find((x) => x.id === btn.getAttribute('data-vis-obj'));
        if (!obj) return;
        obj.visible = obj.visible === false ? true : false;
        syncAllUI();
      });
    });
    host.querySelectorAll('[data-del-obj]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteObject(btn.getAttribute('data-del-obj'));
      });
    });
  }

  function renderTransformPanel() {
    const sel = getSelected();
    const nameEl = $('j3d-sel-name');
    if (nameEl) nameEl.textContent = sel ? sel.name : 'Kein Teil gewählt';
    if (!sel) return;
    const setVal = (id, val) => { const el = $(id); if (el && document.activeElement !== el) el.value = Number(val.toFixed(1)); };
    setVal('tf-px', sel.pos[0]); setVal('tf-py', sel.pos[1]); setVal('tf-pz', sel.pos[2]);
    setVal('tf-rx', sel.rot[0]); setVal('tf-ry', sel.rot[1]); setVal('tf-rz', sel.rot[2]);
    setVal('tf-sx', sel.scale[0] * 100); setVal('tf-sy', sel.scale[1] * 100); setVal('tf-sz', sel.scale[2] * 100);
    renderFilamentPanel();
  }

  function syncViewportObjects() {
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    viewport.setObjects(state.objects, state.selectedId, !stats.fitsX2D);
    return stats;
  }

  function syncSceneAndStats() {
    const stats = syncViewportObjects();
    const dimEl = $('j3d-dims-readout');
    const bedBadge = $('j3d-bed-badge');
    if (dimEl) dimEl.textContent = `${Math.round(stats.w)} × ${Math.round(stats.d)} × ${Math.round(stats.h)} mm`;
    if (bedBadge) {
      if (stats.fitsX2D) {
        bedBadge.className = 'j3d-bed-badge';
        bedBadge.textContent = '✓ Passt auf X2D (256³)';
      } else {
        bedBadge.className = 'j3d-bed-badge is-over';
        bedBadge.textContent = '⚠ >256 mm · Segmentieren!';
      }
    }

    const fmtTime = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
    const setT = (id, t) => { const el = $(id); if (el) el.textContent = t; };
    setT('stat-weight', `${stats.grams} g`);
    setT('stat-time', fmtTime(stats.minutes));
    setT('stat-colors', `${stats.colors.length} ${stats.colors.length === 1 ? 'Farbe' : 'Farben'}`);
    setT('stat-tris', `${stats.tris.toLocaleString('de-DE')}`);
    setT('stat-price', `ab ${stats.price},00 €`);

    // Update slicer slider max height
    const sl = $('j3d-slice-range');
    if (sl) {
      const maxZ = Math.max(10, Math.ceil(stats.maxZ || 50));
      const wasFull = parseFloat(sl.value) >= parseFloat(sl.max) - 0.5;
      sl.max = String(maxZ);
      if (wasFull) {
        sl.value = String(maxZ);
        viewport.opts.sliceZ = 999;
      }
      updateSlicerLabel();
    }
    renderSceneTree();
    renderTransformPanel();
  }

  function syncAllUI() {
    document.querySelectorAll('[data-preset-key]').forEach((card) => {
      card.classList.toggle('is-active', card.getAttribute('data-preset-key') === state.activePreset);
    });
    renderPresetParams();
    renderFilamentPanel();
    syncSceneAndStats();
    updateHistoryButtons();
    renderPrintQueueBadge();
  }

  /* ---------- Z-Layer Slicer Preview Controls ---------- */
  function resetSlicePlane() {
    const sl = $('j3d-slice-range');
    if (sl) sl.value = sl.max;
    viewport.opts.sliceZ = 999;
    if (state.slicerPlaying) toggleSlicerPlay();
    updateSlicerLabel();
  }

  function updateSlicerLabel() {
    const sl = $('j3d-slice-range');
    const lbl = $('j3d-slice-label');
    if (!sl || !lbl) return;
    const z = parseFloat(sl.value);
    const maxZ = parseFloat(sl.max);
    const totalLayers = Math.max(1, Math.round(maxZ / state.layerHeight));
    const curLayer = Math.max(1, Math.round(z / state.layerHeight));
    if (z >= maxZ - 0.2) {
      lbl.textContent = `Alle ${totalLayers} Schichten (${maxZ.toFixed(0)} mm)`;
    } else {
      lbl.textContent = `Schicht ${curLayer} / ${totalLayers} (Z = ${z.toFixed(1)} mm)`;
    }
  }

  function toggleSlicerPlay() {
    const sl = $('j3d-slice-range');
    const btn = $('btn-slice-play');
    if (!sl || !btn) return;
    if (state.slicerPlaying) {
      state.slicerPlaying = false;
      clearInterval(state.slicerAnimId);
      btn.textContent = '▶ Schicht-Sim';
      return;
    }
    state.slicerPlaying = true;
    btn.textContent = '⏸ Stopp';
    let cur = 1;
    const maxZ = parseFloat(sl.max);
    sl.value = '1';
    state.slicerAnimId = setInterval(() => {
      cur += Math.max(0.8, maxZ / 95);
      if (cur >= maxZ) {
        sl.value = String(maxZ);
        viewport.opts.sliceZ = 999;
        updateSlicerLabel();
        toggleSlicerPlay();
        return;
      }
      sl.value = cur.toFixed(1);
      viewport.opts.sliceZ = cur;
      updateSlicerLabel();
    }, 45);
  }

  /* ---------- Export Handlers (Binary STL, Multi-Color 3MF, Color Plates, Project .j3d) ---------- */
  function slugTitle() {
    return (state.configs[state.activePreset]?.title || 'jennys-3d-entwurf')
      .toLowerCase().replace(/[^a-z0-9äöüß]+/gi, '-').replace(/^-|-$/g, '');
  }

  function handleExportSTL() {
    const bytes = E.exportBinarySTL(state.objects);
    const fname = `${slugTitle()}-x2d.stl`;
    downloadBytes(bytes, fname, 'application/sla');
    showToast(`⬇ Druckfertige STL „${fname}“ exportiert!`);
  }

  function handleExport3MF() {
    const bytes = E.exportMultiColor3MF(state.objects, state.configs[state.activePreset]?.title || 'J3D Entwurf');
    const fname = `${slugTitle()}-multicolor-x2d.3mf`;
    downloadBytes(bytes, fname, 'model/3mf');
    showToast(`⬇ Mehrfarb-.3MF „${fname}“ (für Bambu Studio / OrcaSlicer) exportiert!`);
  }

  function handleExportColorPlates() {
    const groups = new Map();
    for (const o of state.objects) {
      if (o.visible === false) continue;
      const k = o.filament || 'pearl';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(o);
    }
    let idx = 1;
    for (const [fil, list] of groups.entries()) {
      const bytes = E.exportBinarySTL(list);
      downloadBytes(bytes, `${slugTitle()}-platte-${idx}-${fil}.stl`, 'application/sla');
      idx++;
    }
    showToast(`⬇ ${groups.size} getrennte Farb-Druckplatten als STL heruntergeladen!`);
  }

  function handleSaveProject() {
    const payload = {
      app: 'J3D Studio',
      version: 1,
      savedAt: new Date().toISOString(),
      activePreset: state.activePreset,
      configs: state.configs,
      layerHeight: state.layerHeight,
    };
    downloadBytes(JSON.stringify(payload, null, 2), `${slugTitle()}.j3d.json`, 'application/json');
    showToast('💾 Projekt-Datei (.j3d.json) gespeichert');
  }

  function handleLoadProject(file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (data.configs && data.activePreset && DEFAULT_CONFIGS[data.activePreset]) {
          pushUndo();
          state.configs = { ...DEFAULT_CONFIGS, ...data.configs };
          state.layerHeight = data.layerHeight || 0.12;
          loadPreset(data.activePreset, false);
          showToast(`📂 Projekt „${file.name}“ geladen!`);
        }
      } catch {
        showToast('Projektdatei konnte nicht gelesen werden.');
      }
    };
    r.readAsText(file);
  }

  /* ---------- Customer Inquiry Modal & Jenny X2D Print Queue Modal ---------- */
  function openInquiryModal() {
    const modal = $('j3d-inquiry-modal');
    if (!modal) return;
    const snap = viewport.captureSnapshot();
    const img = $('inq-preview-img');
    if (img && snap) img.src = snap;
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    const colNames = stats.colors.map((k) => E.FILAMENTS[k]?.short || k).join(', ');
    const sum = $('inq-summary-text');
    if (sum) {
      sum.textContent = `${state.configs[state.activePreset]?.title || 'Eigenentwurf'} · ${Math.round(stats.w)}×${Math.round(stats.d)}×${Math.round(stats.h)} mm · ${colNames} · ~${stats.grams} g · Richtwert ab ${stats.price},00 €`;
    }
    modal.classList.add('is-open');
  }

  function saveQueue() {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(state.printQueue)); } catch {}
    renderPrintQueueBadge();
  }

  function renderPrintQueueBadge() {
    const b = $('queue-count-badge');
    if (b) b.textContent = String(state.printQueue.length);
  }

  function addCurrentToPrintQueue(customerEmail = 'Jenny (Atelier intern)') {
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    const job = {
      id: `J3D-${String(Date.now()).slice(-5)}`,
      title: state.configs[state.activePreset]?.title || 'Eigenentwurf',
      preset: state.activePreset,
      from: customerEmail,
      dims: `${Math.round(stats.w)}×${Math.round(stats.d)}×${Math.round(stats.h)} mm`,
      grams: stats.grams,
      minutes: stats.minutes,
      colors: stats.colors.map((k) => E.FILAMENTS[k]?.short || k),
      layerHeight: state.layerHeight,
      ipApproved: customerEmail.includes('Atelier'),
      bedChecked: false,
      status: 'Wartet auf Freigabe',
      createdAt: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
    };
    state.printQueue.unshift(job);
    saveQueue();
    return job;
  }

  function renderQueueModal() {
    const list = $('j3d-queue-list');
    const urlInp = $('x2d-bridge-url');
    if (urlInp) urlInp.value = state.bridgeUrl;
    if (!list) return;

    if (!state.printQueue.length) {
      list.innerHTML = `<div style="font-size:0.8rem;color:var(--text-muted);padding:0.9rem;text-align:center;border:1px dashed var(--border-line);border-radius:14px;">
        Noch keine Druckjobs in der Warteschlange. Klicke auf <strong>„+ Aktuellen Entwurf einreihen“</strong> oder sende eine Kunden-Anfrage.
      </div>`;
      return;
    }

    list.innerHTML = state.printQueue.map((j) => {
      const ready = j.ipApproved && j.bedChecked;
      return `
        <div class="j3d-queue-card">
          <div class="j3d-queue-top">
            <div>
              <strong style="font-size:0.86rem;">${j.id} · ${j.title}</strong>
              <div style="font-size:0.71rem;color:var(--text-subtle);">${j.from} · ${j.createdAt} Uhr · ${j.dims} · ${j.grams} g · ${j.colors.join(' + ')}</div>
            </div>
            <span class="j3d-status-pill ${ready ? 'is-ok' : ''}">${j.status}</span>
          </div>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;font-size:0.73rem;">
            <label style="display:flex;align-items:center;gap:0.35rem;cursor:pointer;">
              <input type="checkbox" data-q-ip="${j.id}" ${j.ipApproved ? 'checked' : ''} style="accent-color:#4fe0a2;" />
              5-Sek. Markenrecht ✓
            </label>
            <label style="display:flex;align-items:center;gap:0.35rem;cursor:pointer;">
              <input type="checkbox" data-q-bed="${j.id}" ${j.bedChecked ? 'checked' : ''} style="accent-color:#c8a45d;" />
              X2D Druckbett &amp; Filament frei ✓
            </label>
          </div>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
            <button type="button" class="j3d-tool-btn is-gold" data-q-3mf="${j.id}">⬇ .3MF für Bambu Studio</button>
            <button type="button" class="j3d-tool-btn is-primary" data-q-send="${j.id}" ${ready ? '' : 'disabled'}>🖨 An X2D Bridge senden</button>
            <button type="button" class="j3d-tool-btn is-danger" data-q-del="${j.id}">✕</button>
          </div>
        </div>`;
    }).join('');

    list.querySelectorAll('[data-q-ip]').forEach((c) => c.addEventListener('change', () => {
      const j = state.printQueue.find((x) => x.id === c.getAttribute('data-q-ip'));
      if (j) { j.ipApproved = c.checked; j.status = (j.ipApproved && j.bedChecked) ? 'Bereit für X2D' : 'Wartet auf Freigabe'; saveQueue(); renderQueueModal(); }
    }));
    list.querySelectorAll('[data-q-bed]').forEach((c) => c.addEventListener('change', () => {
      const j = state.printQueue.find((x) => x.id === c.getAttribute('data-q-bed'));
      if (j) { j.bedChecked = c.checked; j.status = (j.ipApproved && j.bedChecked) ? 'Bereit für X2D' : 'Wartet auf Freigabe'; saveQueue(); renderQueueModal(); }
    }));
    list.querySelectorAll('[data-q-3mf]').forEach((b) => b.addEventListener('click', () => handleExport3MF()));
    list.querySelectorAll('[data-q-del]').forEach((b) => b.addEventListener('click', () => {
      state.printQueue = state.printQueue.filter((x) => x.id !== b.getAttribute('data-q-del'));
      saveQueue();
      renderQueueModal();
    }));
    list.querySelectorAll('[data-q-send]').forEach((b) => b.addEventListener('click', async () => {
      const j = state.printQueue.find((x) => x.id === b.getAttribute('data-q-send'));
      if (!j) return;
      const endpoint = ($('x2d-bridge-url')?.value || state.bridgeUrl).trim();
      state.bridgeUrl = endpoint;
      try { localStorage.setItem(BRIDGE_KEY, endpoint); } catch {}
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ job: j, printer: 'Bambu Lab X2D' }),
        });
        if (res.ok) {
          j.status = 'An X2D gesendet ✓';
          saveQueue();
          renderQueueModal();
          showToast(`🖨 Job ${j.id} erfolgreich an deine lokale X2D-Bridge gesendet!`);
          return;
        }
      } catch { /* fallback when local bridge not running yet */ }
      // Graceful fallback: download ready .3MF directly for Bambu Studio / Bambu Connect
      handleExport3MF();
      j.status = '.3MF für Bambu Studio exportiert';
      saveQueue();
      renderQueueModal();
      showToast('ℹ Lokale X2D-Bridge offline — .3MF-Projekt direkt für Bambu Studio heruntergeladen!');
    }));
  }

  /* ---------- Wire Static UI Controls & Keyboard Shortcuts ---------- */
  function bindStaticEvents() {
    // Left panel tabs
    document.querySelectorAll('[data-left-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-left-tab');
        document.querySelectorAll('[data-left-tab]').forEach((t) => t.classList.toggle('is-active', t === tab));
        document.querySelectorAll('[data-left-pane]').forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-left-pane') === target));
      });
    });

    // Mode switcher
    document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setStudioMode(btn.getAttribute('data-studio-mode')));
    });

    // Presets
    document.querySelectorAll('[data-preset-key]').forEach((card) => {
      card.addEventListener('click', () => loadPreset(card.getAttribute('data-preset-key')));
    });

    // Primitives
    document.querySelectorAll('[data-add-prim]').forEach((btn) => {
      btn.addEventListener('click', () => addPrimitive(btn.getAttribute('data-add-prim')));
    });

    // Add 3D Text button (Profi-CAD)
    $('btn-add-3d-text')?.addEventListener('click', () => {
      const inp = $('pro-text-input');
      const sz = parseFloat($('pro-text-size')?.value || '16');
      const dp = parseFloat($('pro-text-depth')?.value || '4');
      const val = (inp?.value || 'JENNY 3D').trim();
      const bad = checkTrademarkText(val);
      if (bad) {
        showToast(`⚠ Markenrechts-Filter: „${bad.toUpperCase()}“ blockiert`);
        return;
      }
      addCustomObject(`3D-Text „${val.slice(0, 12)}“`, E.createText3D(val, sz, dp), 'gold', [0, 0, 0]);
    });

    // Render 12 Safe Atelier Motifs
    const motifGrid = $('j3d-motif-grid');
    if (motifGrid) {
      motifGrid.innerHTML = E.SAFE_MOTIFS.map((m) => `
        <button type="button" class="j3d-add-tile" data-safe-motif="${m.id}" title="100 % markenfreies Atelier-Motiv: ${m.label}">
          <svg viewBox="0 0 100 100" width="26" height="26" style="display:block;">${m.svg}</svg>
          <span>${m.label}</span>
        </button>`).join('');
      motifGrid.querySelectorAll('[data-safe-motif]').forEach((b) => {
        b.addEventListener('click', () => insertSafeMotif(b.getAttribute('data-safe-motif')));
      });
    }

    // Upload image / SVG to 3D
    $('j3d-img-upload')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) handleUploadedImageFile(f);
      e.target.value = '';
    });
    document.querySelectorAll('[data-upload-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        state.uploadOpts.mode = b.getAttribute('data-upload-mode');
        document.querySelectorAll('[data-upload-mode]').forEach((x) => x.classList.toggle('is-active', x === b));
      });
    });
    $('upload-depth-range')?.addEventListener('input', (e) => {
      state.uploadOpts.depthH = parseFloat(e.target.value);
      const lbl = $('upload-depth-val');
      if (lbl) lbl.textContent = `${state.uploadOpts.depthH.toFixed(1)} mm`;
    });
    $('upload-size-range')?.addEventListener('input', (e) => {
      state.uploadOpts.sizeMm = parseFloat(e.target.value);
      const lbl = $('upload-size-val');
      if (lbl) lbl.textContent = `${state.uploadOpts.sizeMm} mm`;
    });
    $('upload-invert-chk')?.addEventListener('change', (e) => {
      state.uploadOpts.invert = e.target.checked;
    });

    // Viewport Camera & Analysis Toolbar
    document.querySelectorAll('[data-cam-view]').forEach((b) => {
      b.addEventListener('click', () => viewport.setCameraPreset(b.getAttribute('data-cam-view')));
    });
    $('btn-vp-turn')?.addEventListener('click', (e) => {
      viewport.opts.turntable = !viewport.opts.turntable;
      e.currentTarget.classList.toggle('is-active', viewport.opts.turntable);
    });
    $('btn-vp-wire')?.addEventListener('click', (e) => {
      viewport.opts.wireframe = !viewport.opts.wireframe;
      e.currentTarget.classList.toggle('is-active', viewport.opts.wireframe);
    });
    $('btn-vp-overhang')?.addEventListener('click', (e) => {
      viewport.opts.overhang = !viewport.opts.overhang;
      e.currentTarget.classList.toggle('is-active', viewport.opts.overhang);
      showToast(viewport.opts.overhang ? '⚠ Überhang-Analyse (>45° rot markiert) aktiv' : 'Überhang-Analyse beendet');
    });
    $('btn-vp-cage')?.addEventListener('click', (e) => {
      viewport.opts.showCage = !viewport.opts.showCage;
      e.currentTarget.classList.toggle('is-active', viewport.opts.showCage);
    });
    $('btn-vp-photo')?.addEventListener('click', () => {
      const dataUrl = viewport.captureSnapshot();
      if (!dataUrl) return;
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${slugTitle()}-3d-vorschau.png`;
      a.click();
      showToast('📷 Studio-Vorschaubild (.PNG) gespeichert!');
    });

    // Layer-Slicer Scrub Slider
    $('j3d-slice-range')?.addEventListener('input', (e) => {
      const z = parseFloat(e.target.value);
      const maxZ = parseFloat(e.target.max);
      viewport.opts.sliceZ = z >= maxZ - 0.2 ? 999 : z;
      updateSlicerLabel();
    });
    $('btn-slice-play')?.addEventListener('click', toggleSlicerPlay);

    // Layer Height selector
    document.querySelectorAll('[data-layer-h]').forEach((b) => {
      b.addEventListener('click', () => {
        state.layerHeight = parseFloat(b.getAttribute('data-layer-h'));
        viewport.opts.layerHeight = state.layerHeight;
        document.querySelectorAll('[data-layer-h]').forEach((x) => x.classList.toggle('is-active', x === b));
        syncSceneAndStats();
      });
    });

    // Transform numeric inputs (Profi-CAD)
    const bindTf = (id, prop, idx, scaleMul = 1) => {
      $(id)?.addEventListener('change', (e) => {
        const obj = getSelected();
        if (!obj) return;
        const v = parseFloat(e.target.value);
        if (Number.isNaN(v)) return;
        pushUndo();
        obj[prop][idx] = scaleMul === 1 ? v : Math.max(0.15, v / 100);
        syncSceneAndStats();
      });
    };
    bindTf('tf-px', 'pos', 0); bindTf('tf-py', 'pos', 1); bindTf('tf-pz', 'pos', 2);
    bindTf('tf-rx', 'rot', 0); bindTf('tf-ry', 'rot', 1); bindTf('tf-rz', 'rot', 2);
    bindTf('tf-sx', 'scale', 0, 100); bindTf('tf-sy', 'scale', 1, 100); bindTf('tf-sz', 'scale', 2, 100);

    $('btn-tf-bed')?.addEventListener('click', snapSelectedToBed);
    $('btn-tf-center')?.addEventListener('click', centerSelected);
    $('btn-tf-dup')?.addEventListener('click', duplicateSelected);
    $('btn-tf-mirror')?.addEventListener('click', mirrorSelectedX);
    $('btn-tf-array4')?.addEventListener('click', () => circularArraySelected(4));
    $('btn-tf-array6')?.addEventListener('click', () => circularArraySelected(6));

    // Topbar & Export actions
    $('btn-undo')?.addEventListener('click', undo);
    $('btn-redo')?.addEventListener('click', redo);
    $('btn-reset-scene')?.addEventListener('click', () => {
      pushUndo();
      state.configs[state.activePreset] = JSON.parse(JSON.stringify(DEFAULT_CONFIGS[state.activePreset]));
      loadPreset(state.activePreset, false);
      showToast('↺ Vorlage zurückgesetzt');
    });
    $('btn-save-proj')?.addEventListener('click', handleSaveProject);
    $('j3d-load-proj')?.addEventListener('change', (e) => { handleLoadProject(e.target.files?.[0]); e.target.value = ''; });
    $('btn-export-stl')?.addEventListener('click', handleExportSTL);
    $('btn-export-stl-side')?.addEventListener('click', handleExportSTL);
    $('btn-export-3mf')?.addEventListener('click', handleExport3MF);
    $('btn-export-3mf-side')?.addEventListener('click', handleExport3MF);
    $('btn-export-plates')?.addEventListener('click', handleExportColorPlates);

    // Modals: Customer Inquiry & X2D Print Queue
    $('btn-open-inquiry')?.addEventListener('click', openInquiryModal);
    $('btn-open-inquiry-side')?.addEventListener('click', openInquiryModal);
    $('btn-close-inquiry')?.addEventListener('click', () => $('j3d-inquiry-modal')?.classList.remove('is-open'));
    $('j3d-inquiry-modal')?.addEventListener('click', (e) => { if (e.target.id === 'j3d-inquiry-modal') e.target.classList.remove('is-open'); });

    $('j3d-inquiry-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('inq-email')?.value.trim();
      const note = $('inq-note')?.value.trim();
      const bad = checkTrademarkText(note);
      if (bad) {
        showToast(`⚠ Markenrechts-Schutz: Begriff „${bad.toUpperCase()}“ bitte entfernen.`);
        return;
      }
      const job = addCurrentToPrintQueue(email || 'Kunden-Anfrage');
      $('j3d-inquiry-modal')?.classList.remove('is-open');
      showToast(`✨ Entwurf ${job.id} mit Rechte-Check eingereicht! (Auch in Jennys Atelier-Queue sichtbar)`);
    });

    $('btn-open-queue')?.addEventListener('click', () => { renderQueueModal(); $('j3d-queue-modal')?.classList.add('is-open'); });
    $('btn-open-queue-side')?.addEventListener('click', () => { renderQueueModal(); $('j3d-queue-modal')?.classList.add('is-open'); });
    $('btn-close-queue')?.addEventListener('click', () => $('j3d-queue-modal')?.classList.remove('is-open'));
    $('j3d-queue-modal')?.addEventListener('click', (e) => { if (e.target.id === 'j3d-queue-modal') e.target.classList.remove('is-open'); });

    $('btn-enqueue-now')?.addEventListener('click', () => {
      const job = addCurrentToPrintQueue('Jenny (Atelier Profi-CAD)');
      renderQueueModal();
      showToast(`✓ Entwurf ${job.id} in die X2D-Warteschlange eingereiht`);
    });

    $('btn-save-template')?.addEventListener('click', () => {
      try {
        const list = JSON.parse(localStorage.getItem(TEMPLATES_KEY) || '[]');
        list.unshift({
          id: `tpl-${Date.now()}`,
          title: state.configs[state.activePreset]?.title || 'Neue Vorlage',
          preset: state.activePreset,
          config: state.configs[state.activePreset],
          savedAt: new Date().toLocaleDateString('de-DE'),
        });
        localStorage.setItem(TEMPLATES_KEY, JSON.stringify(list.slice(0, 12)));
        showToast('★ Als neue Atelier-Kundenvorlage gespeichert!');
      } catch {
        showToast('Vorlage konnte lokal nicht gespeichert werden.');
      }
    });

    // Season toggle & Mobile menu (consistent with Startseite & Advent page!)
    const seasonBtn = $('season-toggle-btn');
    const mobSeasonBtn = $('mob-season-btn');
    let seasonMode = 'winter';
    const applySeason = (mode) => {
      seasonMode = mode;
      document.documentElement.setAttribute('data-season', mode);
      const label = mode === 'winter' ? '🎄 Weihnacht' : mode === 'gold' ? '✦ Silber & Gold' : '○ Effekte Aus';
      if (seasonBtn) { seasonBtn.textContent = label; seasonBtn.classList.toggle('is-winter', mode === 'winter'); }
      if (mobSeasonBtn) mobSeasonBtn.textContent = label;
      window.JennysWinterFX?.setMode(mode);
    };
    window.JennysWinterFX?.setDark(true);
    applySeason('winter');
    const cycleSeason = () => applySeason(seasonMode === 'winter' ? 'gold' : seasonMode === 'gold' ? 'off' : 'winter');
    seasonBtn?.addEventListener('click', cycleSeason);
    mobSeasonBtn?.addEventListener('click', cycleSeason);

    const mobileSheet = $('mobile-sheet');
    $('open-mobile-btn')?.addEventListener('click', () => mobileSheet?.classList.add('is-open'));
    $('close-mobile-btn')?.addEventListener('click', () => mobileSheet?.classList.remove('is-open'));
    mobileSheet?.querySelectorAll('[data-close-mobile]').forEach((a) => a.addEventListener('click', () => mobileSheet.classList.remove('is-open')));

    // Keyboard shortcuts (Ctrl+Z, Ctrl+Y, Delete)
    window.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); redo(); }
    });
  }

  /* ---------- Boot Sequence (respects ?preset=... & ?mode=pro URL params) ---------- */
  bindStaticEvents();
  const params = new URLSearchParams(window.location.search);
  const initMode = params.get('mode') === 'pro' ? 'pro' : 'customer';
  const initPreset = DEFAULT_CONFIGS[params.get('preset')] ? params.get('preset') : 'adventskranz';
  setStudioMode(initMode);
  loadPreset(initPreset, false);
})();
