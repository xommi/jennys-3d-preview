/* ==========================================================================
   Jenny's 3D Druckparadies — J3D Studio v2 Controller
   Intuitive 3D CAD Software · Direct 3D Drag/Rotate/Scale · Live Shape Editor
   12 Safe Motifs · PNG/SVG→3D Relief & Lithophane · STL/3MF & Bambu Lab X2D
   ========================================================================== */

(() => {
  'use strict';

  const E = window.J3DEngine;
  if (!E) return;

  const $ = (id) => document.getElementById(id);

  /* ---------- Trademark Pre-Filter ---------- */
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

  function checkTrademark(str) {
    const low = String(str || '').toLowerCase();
    for (const term of BLOCKED_BRANDS) {
      if (low.includes(term)) return term;
    }
    return null;
  }

  /* ---------- Application State ---------- */
  const QUEUE_KEY = 'j3d_studio_print_queue_v2';
  const BRIDGE_KEY = 'j3d_studio_bridge_url_v2';

  const state = {
    studioMode: 'pro', // 'pro' | 'customer' (both can build & move freely!)
    toolMode: 'move',  // 'move' | 'rotate' | 'scale' | 'orbit'
    snapStepIdx: 0,    // 0 -> 5mm, 1 -> 1mm, 2 -> 0 (free)
    objects: [],
    selectedId: null,
    layerHeight: 0.12,
    uploadMode: 'relief',
    uploadSize: 64,
    uploadDepth: 3.6,
    uploadInvert: false,
    stagedGrid: null,
    stagedName: '',
    undoStack: [],
    redoStack: [],
    slicerPlaying: false,
    slicerTimer: null,
    printQueue: [],
    bridgeUrl: 'http://192.168.178.50:8765/api/print-job',
    uid: 1,
  };

  try {
    state.printQueue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    const savedBridge = localStorage.getItem(BRIDGE_KEY);
    if (savedBridge) state.bridgeUrl = savedBridge;
  } catch { /* ignore */ }

  const SNAP_STEPS = [5, 1, 0];
  const rootEl = $('j3d-studio-root');
  const canvasEl = $('j3d-canvas');
  const toastEl = $('j3d-toast');

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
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

  function projectSlug() {
    return ($('j3d-project-title')?.value || 'jennys-3d-entwurf')
      .toLowerCase().replace(/[^a-z0-9äöüß]+/gi, '-').replace(/^-|-$/g, '') || 'jennys-3d-entwurf';
  }

  /* ---------- WebGL2 Interactive Viewport ---------- */
  const viewport = new E.J3DViewport(canvasEl, (pickedId) => {
    selectObject(pickedId);
  });

  viewport.onTransformStart = () => pushUndo();
  viewport.onTransformLive = () => {
    updateLiveTransformReadouts();
    updateStatsOnly();
  };
  viewport.onTransformEnd = () => {
    renderInspector();
    renderPartsList();
    updateStatsOnly();
  };

  /* ---------- Undo / Redo ---------- */
  function cloneObjects(list) {
    return list.map((o) => ({
      id: o.id,
      name: o.name,
      kind: o.kind,
      params: JSON.parse(JSON.stringify(o.params || {})),
      filament: o.filament,
      visible: o.visible !== false,
      pos: [...o.pos],
      rot: [...o.rot],
      scale: [...o.scale],
      extraGrid: o.extraGrid || null,
      mesh: o.mesh,
    }));
  }

  function pushUndo() {
    state.undoStack.push({ objects: cloneObjects(state.objects), selectedId: state.selectedId });
    if (state.undoStack.length > 40) state.undoStack.shift();
    state.redoStack.length = 0;
    updateHistoryBtns();
  }

  function undo() {
    if (!state.undoStack.length) return;
    state.redoStack.push({ objects: cloneObjects(state.objects), selectedId: state.selectedId });
    const snap = state.undoStack.pop();
    state.objects = snap.objects;
    state.selectedId = snap.selectedId;
    syncAll();
    showToast('↶ Rückgängig');
  }

  function redo() {
    if (!state.redoStack.length) return;
    state.undoStack.push({ objects: cloneObjects(state.objects), selectedId: state.selectedId });
    const snap = state.redoStack.pop();
    state.objects = snap.objects;
    state.selectedId = snap.selectedId;
    syncAll();
    showToast('↷ Wiederhergestellt');
  }

  function updateHistoryBtns() {
    const u = $('btn-undo'), r = $('btn-redo');
    if (u) u.disabled = !state.undoStack.length;
    if (r) r.disabled = !state.redoStack.length;
  }

  /* ---------- Object Helpers ---------- */
  function getSelected() {
    return state.objects.find((o) => o.id === state.selectedId) || null;
  }

  function selectObject(id) {
    state.selectedId = id || null;
    viewport.setObjects(state.objects, state.selectedId, !E.computeSceneStats(state.objects, state.layerHeight).fitsX2D);
    renderQuickBar();
    renderPartsList();
    renderInspector();
  }

  function rebuildObjectMesh(obj) {
    if (!obj || obj.kind === 'mesh-static') return;
    obj.mesh = E.createMeshByKind(obj.kind, obj.params, obj.extraGrid);
  }

  /* Smart placement when adding new items so they appear visibly on top or beside */
  function smartSpawnPosition(mesh) {
    const sel = getSelected();
    if (sel && sel.visible !== false && sel.mesh) {
      const sb = E.getObjectWorldBounds(sel);
      const mh = (mesh.bounds.max[2] - mesh.bounds.min[2]) || 10;
      // Place directly centered on top of selected object if flat/wide enough
      const sw = sb.max[0] - sb.min[0];
      const sd = sb.max[1] - sb.min[1];
      if (sw >= 26 && sd >= 26 && sb.max[2] < 160 && mh < 90) {
        return [
          Number((((sb.min[0] + sb.max[0]) * 0.5)).toFixed(1)),
          Number((((sb.min[1] + sb.max[1]) * 0.5)).toFixed(1)),
          Number(Math.max(0, sb.max[2] - 0.6).toFixed(1)),
        ];
      }
      return [Number((sel.pos[0] + 35).toFixed(1)), Number(sel.pos[1].toFixed(1)), 0];
    }
    const idx = state.objects.length;
    if (idx === 0) return [0, 0, 0];
    const ang = idx * 1.15;
    const rad = Math.min(85, 24 + idx * 9);
    return [Number((Math.cos(ang) * rad).toFixed(1)), Number((Math.sin(ang) * rad).toFixed(1)), 0];
  }

  function addNewObject(name, kind, params, filament = 'gold', customPos = null, extraGrid = null) {
    pushUndo();
    const mesh = E.createMeshByKind(kind, params, extraGrid);
    const pos = customPos ? [...customPos] : smartSpawnPosition(mesh);
    const obj = {
      id: `obj-${Date.now().toString(36)}-${state.uid++}`,
      name,
      kind,
      params: { ...params },
      filament,
      visible: true,
      pos,
      rot: [0, 0, 0],
      scale: [1, 1, 1],
      extraGrid,
      mesh,
    };
    state.objects.push(obj);
    state.selectedId = obj.id;
    syncAll();
    showToast(`+ „${name}“ hinzugefügt — direkt in 3D verschiebbar!`);
    return obj;
  }

  function addCatalogItem(key) {
    switch (key) {
      case 'wreath':     return addNewObject('Adventskranz-Ring', 'wreath', { diameter: 220, ringWidth: 46, height: 30, style: 'spiral', ribs: 24, twist: 1.2 }, 'pearl', [0, 0, 0]);
      case 'cup-tea':    return addNewObject('LED-Kerzenhalter Ø39,5', 'cup', { innerD: 39.8, wall: 4.2, h: 16, floorH: 5.5 }, 'gold');
      case 'cup-pillar': return addNewObject('Stumpenkerzen-Halter Ø52', 'cup', { innerD: 52.4, wall: 4.4, h: 16, floorH: 5.5 }, 'gold');
      case 'cup-stick':  return addNewObject('Stabkerzen-Halter Ø22', 'cup', { innerD: 22.4, wall: 4.4, h: 22, floorH: 5.5 }, 'gold');
      case 'star':       return addNewObject('3D-Stern', 'star', { diameter: 30, points: 5, h: 8 }, 'magenta');
      case 'tree':       return addNewObject('3D-Tannenbaum', 'tree', { diameter: 28, h: 42 }, 'pearl');
      case 'snowflake':  return addNewObject('Schneeflocke', 'snowflake', { diameter: 66, arms: 6, h: 8 }, 'silver');
      case 'plaque':     return addNewObject('Gravur-Plakette', 'plaque', { shape: 'rounded', w: 110, d: 38, thick: 4.6, keyring: false }, 'carbon', [0, 0, 0]);
      case 'eyelet':     return addNewObject('Schlüsselring-Öse', 'eyelet', { diameter: 18, h: 5 }, 'gold');
      case 'box':        return addNewObject('Quader', 'box', { w: 46, d: 46, h: 28, hollow: false, wall: 3.2 }, 'pearl', [0, 0, 0]);
      case 'cylinder':   return addNewObject('Zylinder', 'cylinder', { diameter: 48, topDiameter: 48, h: 36, segs: 40, hollow: false, wall: 3.2 }, 'pearl', [0, 0, 0]);
      case 'vessel':     return addNewObject('Hohl-Gefäß', 'cylinder', { diameter: 68, topDiameter: 68, h: 54, segs: 44, hollow: true, wall: 3.2 }, 'pearl', [0, 0, 0]);
      case 'ring':       return addNewObject('Torus-Ring', 'ring', { diameter: 66, tube: 14 }, 'gold');
      case 'sphere':     return addNewObject('Kugel', 'sphere', { diameter: 40 }, 'magenta');
      case 'cone':       return addNewObject('Kegel', 'cone', { diameter: 44, h: 52 }, 'gold');
      case 'hex':        return addNewObject('Sechseck-Sockel', 'hex', { diameter: 58, h: 20, hollow: false, wall: 3.2 }, 'carbon', [0, 0, 0]);
      case 'heart':      return addNewObject('3D-Herz', 'heart', { size: 42, h: 10 }, 'magenta');
      case 'vase':       return addNewObject('Spiral-Vase', 'vase', { shape: 'tulip', h: 155, radius: 44, wall: 3.2, flutes: 18, twist: 135 }, 'pearl', [0, 0, 0]);
    }
  }

  /* ---------- Load Editable Decomposed Preset ---------- */
  function loadPreset(presetKey, pushHistory = true) {
    if (pushHistory && state.objects.length) pushUndo();
    const isSplit = presetKey === 'adventskranz-split';
    const baseKey = isSplit ? 'adventskranz' : presetKey;
    state.objects = E.buildEditablePreset(baseKey, { split4: isSplit });
    state.selectedId = state.objects[0]?.id || null;

    const titleMap = {
      adventskranz: 'Mein Adventskranz 2026',
      'adventskranz-split': 'Adventskranz (4 Steck-Teile)',
      vase: 'Atelier Spiral-Vase',
      plakette: '3D-Namensplakette',
      leuchte: 'LED-Leuchte & Lithophan',
      skulptur: 'Möbius-Skulptur',
      frei: 'Mein eigener 3D-Entwurf',
    };
    const titleInp = $('j3d-project-title');
    if (titleInp && titleMap[presetKey]) titleInp.value = titleMap[presetKey];

    if (baseKey === 'vase') viewport.cam = { yaw: 0.72, pitch: 0.32, dist: 430, target: [0, 0, 86] };
    else if (baseKey === 'leuchte') viewport.cam = { yaw: 0.72, pitch: 0.36, dist: 365, target: [0, 0, 68] };
    else if (baseKey === 'plakette') viewport.cam = { yaw: -Math.PI / 2, pitch: 0.88, dist: 235, target: [0, 0, 4] };
    else if (baseKey === 'adventskranz') viewport.cam = { yaw: 0.72, pitch: 0.62, dist: 420, target: [0, -8, 16] };
    else viewport.cam = { yaw: 0.72, pitch: 0.56, dist: 310, target: [0, 0, 22] };

    resetSlice();
    syncAll();
    showToast(`✦ Vorlage „${titleMap[presetKey] || presetKey}“ geladen — jedes Teil einzeln anklick- & verschiebbar!`);
  }

  /* ---------- Object Actions (Z=0, Stack On Top, Hollow, Duplicate, Array, Mirror, Delete) ---------- */
  function snapToBed() {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    const b = E.getObjectWorldBounds(obj);
    obj.pos[2] = Number((obj.pos[2] - b.min[2]).toFixed(1));
    syncAll();
    showToast('⬇ Auf Druckbett (Z = 0 mm) gesetzt');
  }

  function stackOnTop() {
    const obj = getSelected();
    if (!obj) return;
    const ob = E.getObjectWorldBounds(obj);
    const cx = (ob.min[0] + ob.max[0]) * 0.5;
    const cy = (ob.min[1] + ob.max[1]) * 0.5;
    let bestTop = 0;
    let foundName = '';
    for (const other of state.objects) {
      if (other.id === obj.id || other.visible === false || !other.mesh) continue;
      const b = E.getObjectWorldBounds(other);
      const overlapsXY = cx >= b.min[0] - 8 && cx <= b.max[0] + 8 && cy >= b.min[1] - 8 && cy <= b.max[1] + 8;
      if (overlapsXY && b.max[2] > bestTop) {
        bestTop = b.max[2];
        foundName = other.name;
      }
    }
    pushUndo();
    const delta = (bestTop > 0 ? bestTop - 0.6 : 0) - ob.min[2];
    obj.pos[2] = Number(Math.max(0, obj.pos[2] + delta).toFixed(1));
    syncAll();
    showToast(foundName ? `⬆ Sauber oben auf „${foundName}“ gestapelt` : '⬇ Kein Objekt darunter — auf Druckbett gesetzt');
  }

  function toggleHollow() {
    const obj = getSelected();
    if (!obj) return;
    if (!['box', 'cylinder', 'hex'].includes(obj.kind)) {
      showToast('ℹ Aushöhlen funktioniert bei Quader, Zylinder und Sechseck (oder nutze „Hohl-Topf“).');
      return;
    }
    pushUndo();
    obj.params.hollow = !obj.params.hollow;
    obj.params.wall = obj.params.wall || 3.2;
    rebuildObjectMesh(obj);
    syncAll();
    showToast(obj.params.hollow ? '🕳 Objekt ausgehöhlt (3,2 mm Wand + Boden)' : '▣ Objekt wieder massiv gefüllt');
  }

  function duplicateSelected() {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    const clone = {
      id: `obj-${Date.now().toString(36)}-${state.uid++}`,
      name: `${obj.name} (Kopie)`,
      kind: obj.kind,
      params: JSON.parse(JSON.stringify(obj.params || {})),
      filament: obj.filament,
      visible: true,
      pos: [Number((obj.pos[0] + 24).toFixed(1)), Number((obj.pos[1] + 10).toFixed(1)), obj.pos[2]],
      rot: [...obj.rot],
      scale: [...obj.scale],
      extraGrid: obj.extraGrid || null,
      mesh: obj.mesh,
    };
    state.objects.push(clone);
    state.selectedId = clone.id;
    syncAll();
    showToast('⧉ Objekt dupliziert');
  }

  function circularArraySelected(count = 4) {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    const r = Math.hypot(obj.pos[0], obj.pos[1]) > 8 ? Math.hypot(obj.pos[0], obj.pos[1]) : 76;
    const baseAng = Math.hypot(obj.pos[0], obj.pos[1]) > 8 ? Math.atan2(obj.pos[1], obj.pos[0]) : Math.PI / 4;
    if (Math.hypot(obj.pos[0], obj.pos[1]) <= 8) {
      obj.pos[0] = Number((Math.cos(baseAng) * r).toFixed(1));
      obj.pos[1] = Number((Math.sin(baseAng) * r).toFixed(1));
    }
    for (let i = 1; i < count; i++) {
      const ang = baseAng + (i / count) * Math.PI * 2;
      state.objects.push({
        id: `arr-${Date.now().toString(36)}-${state.uid++}`,
        name: `${obj.name} #${i + 1}`,
        kind: obj.kind,
        params: JSON.parse(JSON.stringify(obj.params || {})),
        filament: obj.filament,
        visible: true,
        pos: [Number((Math.cos(ang) * r).toFixed(1)), Number((Math.sin(ang) * r).toFixed(1)), obj.pos[2]],
        rot: [obj.rot[0], obj.rot[1], Number((obj.rot[2] + (i / count) * 360).toFixed(1))],
        scale: [...obj.scale],
        extraGrid: obj.extraGrid || null,
        mesh: obj.mesh,
      });
    }
    syncAll();
    showToast(`◎ ${count}× perfekt im Kreis angeordnet (Radius ${Math.round(r)} mm)`);
  }

  function mirrorSelected() {
    const obj = getSelected();
    if (!obj) return;
    pushUndo();
    obj.pos[0] = -obj.pos[0];
    obj.rot[2] = -obj.rot[2];
    syncAll();
    showToast('↔ An X-Achse gespiegelt');
  }

  function deleteObject(id) {
    const target = id || state.selectedId;
    if (!target) return;
    pushUndo();
    state.objects = state.objects.filter((o) => o.id !== target);
    if (state.selectedId === target) state.selectedId = state.objects[0]?.id || null;
    syncAll();
    showToast('🗑 Objekt entfernt');
  }

  /* ---------- Safe Motifs & PNG/SVG/Demo -> 3D ---------- */
  async function addSafeMotif(motifId) {
    const m = E.SAFE_MOTIFS.find((x) => x.id === motifId);
    if (!m) return;
    try {
      const grid = await E.loadSvgStringToGrid(m.svg, 54);
      const params = {
        mode: state.uploadMode === 'lithophane' ? 'relief' : state.uploadMode,
        sizeMm: state.uploadSize,
        depthH: state.uploadDepth,
        baseH: 2.0,
        invert: state.uploadInvert,
        threshold: 0.34,
      };
      addNewObject(`Motiv: ${m.label}`, 'heightmap', params, 'gold', null, grid);
    } catch {
      showToast('Motiv konnte nicht geladen werden.');
    }
  }

  function stageDemoImage() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#181e30');
    grad.addColorStop(1, '#080a12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    // Moon + winter mountains + pine silhouettes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(88, 34, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8dee9';
    ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(36, 56); ctx.lineTo(74, 128); ctx.fill();
    ctx.fillStyle = '#a0aac0';
    ctx.beginPath(); ctx.moveTo(46, 128); ctx.lineTo(94, 48); ctx.lineTo(128, 128); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (const [sx, sy] of [[24, 24], [48, 18], [62, 34], [112, 22]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    const prev = $('up-preview-img');
    if (prev) { prev.src = c.toDataURL('image/png'); prev.classList.add('is-visible'); }
    const img = new Image();
    img.onload = () => {
      state.stagedGrid = E.rasterizeImageToGrid(img, 58);
      state.stagedName = 'Winter-Nacht Demo';
      const chk = $('up-rights-check');
      if (chk) chk.checked = true;
      const btn = $('btn-insert-upload');
      if (btn) btn.disabled = false;
      showToast('✨ Demo-Motiv geladen — klicke „+ Als 3D-Objekt einfügen“!');
    };
    img.src = c.toDataURL('image/png');
  }

  function handleFileStage(file) {
    if (!file) return;
    const alertEl = $('up-ip-alert');
    const bad = checkTrademark(file.name);
    if (bad) {
      if (alertEl) {
        alertEl.textContent = `⚠ Markenrechts-Schutz: Dateiname enthält „${bad.toUpperCase()}“. Fremde Marken/Figuren sind blockiert.`;
        alertEl.classList.add('is-visible');
      }
      showToast(`⚠ Upload blockiert: geschützter Begriff „${bad}“`);
      return;
    }
    if (alertEl) alertEl.classList.remove('is-visible');

    const reader = new FileReader();
    reader.onload = () => {
      const prev = $('up-preview-img');
      if (prev) { prev.src = reader.result; prev.classList.add('is-visible'); }
      const img = new Image();
      img.onload = () => {
        state.stagedGrid = E.rasterizeImageToGrid(img, 58);
        state.stagedName = file.name.replace(/\.[^.]+$/, '').slice(0, 16);
        const btn = $('btn-insert-upload');
        if (btn) btn.disabled = false;
        showToast(`✓ „${state.stagedName}“ bereit — jetzt „+ Als 3D-Objekt einfügen“ klicken!`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function insertStagedUpload() {
    if (!state.stagedGrid) {
      showToast('Bitte zuerst eine Datei wählen oder „Demo-Motiv“ testen.');
      return;
    }
    const chk = $('up-rights-check');
    if (chk && !chk.checked) {
      showToast('Bitte zuerst die Markenrechts-Bestätigung anhaken!');
      chk.focus();
      return;
    }
    // If a Lamp is selected and mode is lithophane, apply photo directly onto the cylinder!
    const sel = getSelected();
    if (sel && sel.kind === 'lamp' && state.uploadMode === 'lithophane') {
      pushUndo();
      sel.params.pattern = 'lithophane';
      sel.extraGrid = state.stagedGrid;
      rebuildObjectMesh(sel);
      syncAll();
      showToast(`💡 Foto „${state.stagedName}“ direkt als 3D-Lithophan auf deine Leuchte gelegt!`);
      return;
    }
    const params = {
      mode: state.uploadMode,
      sizeMm: state.uploadSize,
      depthH: state.uploadDepth,
      baseH: 2.0,
      invert: state.uploadInvert,
      threshold: 0.36,
    };
    const label = state.uploadMode === 'lithophane' ? 'Lithophan' : state.uploadMode === 'silhouette' ? 'Ausstanzung' : '3D-Relief';
    addNewObject(`${label}: ${state.stagedName}`, 'heightmap', params, state.uploadMode === 'lithophane' ? 'pure' : 'gold', null, state.stagedGrid);
  }

  /* ---------- Render UI: Quick Bar, Parts List, Contextual Right Inspector ---------- */
  function renderQuickBar() {
    const bar = $('j3d-quick-bar');
    const sel = getSelected();
    if (!bar) return;
    if (!sel) {
      bar.classList.add('is-empty');
      return;
    }
    bar.classList.remove('is-empty');
    const lbl = $('quick-sel-name');
    if (lbl) lbl.textContent = sel.name;

    const dots = $('quick-color-dots');
    if (dots) {
      dots.innerHTML = Object.values(E.FILAMENTS).map((f) => `
        <button type="button" class="j3d-cdot ${sel.filament === f.id ? 'is-active' : ''}" data-q-fil="${f.id}" title="${f.name}" style="background:${f.hex};"></button>
      `).join('');
      dots.querySelectorAll('[data-q-fil]').forEach((b) => {
        b.addEventListener('click', () => {
          pushUndo();
          sel.filament = b.getAttribute('data-q-fil');
          syncAll();
        });
      });
    }

    const hollowBtn = $('q-hollow');
    if (hollowBtn) {
      const canHollow = ['box', 'cylinder', 'hex'].includes(sel.kind);
      hollowBtn.style.display = canHollow ? '' : 'none';
      hollowBtn.classList.toggle('is-active', !!sel.params?.hollow);
    }
  }

  function renderPartsList() {
    const list = $('j3d-parts-list');
    const cnt = $('parts-count-lbl');
    if (cnt) cnt.textContent = `${state.objects.length} Teile`;
    if (!list) return;

    if (!state.objects.length) {
      list.innerHTML = `<div style="font-size:0.76rem;color:#9298ab;text-align:center;padding:1rem;border:1px dashed rgba(255,255,255,0.14);border-radius:12px;">
        Druckbett ist leer.<br/>Klicke links auf <strong>＋ Bauen</strong> oder <strong>✦ Vorlagen</strong>!
      </div>`;
      return;
    }

    list.innerHTML = state.objects.map((o) => {
      const f = E.FILAMENTS[o.filament] || E.FILAMENTS.pearl;
      const isSel = o.id === state.selectedId;
      return `
        <div class="j3d-part-row ${isSel ? 'is-selected' : ''} ${o.visible === false ? 'is-hidden' : ''}" data-p-sel="${o.id}">
          <span class="j3d-dot" style="background:${f.hex};"></span>
          <div class="j3d-part-info">
            <strong>${o.name}</strong>
            <small>${f.short} · Slot ${f.slot}</small>
          </div>
          <div class="j3d-mini-acts">
            <button type="button" class="j3d-mini-btn" data-p-vis="${o.id}" title="Ein-/Ausblenden">${o.visible === false ? '○' : '👁'}</button>
            <button type="button" class="j3d-mini-btn" data-p-del="${o.id}" title="Entfernen">✕</button>
          </div>
        </div>`;
    }).join('');

    list.querySelectorAll('[data-p-sel]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        selectObject(row.getAttribute('data-p-sel'));
      });
    });
    list.querySelectorAll('[data-p-vis]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const o = state.objects.find((x) => x.id === btn.getAttribute('data-p-vis'));
        if (o) { o.visible = o.visible === false ? true : false; syncAll(); }
      });
    });
    list.querySelectorAll('[data-p-del]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteObject(btn.getAttribute('data-p-del'));
      });
    });
  }

  /* Contextual Right Inspector — Clean & tailored to ONLY the selected object! */
  function renderInspector() {
    const host = $('j3d-inspector-body');
    if (!host) return;
    const sel = getSelected();
    const stats = E.computeSceneStats(state.objects, state.layerHeight);

    if (!sel) {
      const fmtT = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
      host.innerHTML = `
        <div class="j3d-sec"><span>Druckbett-Übersicht</span><small>${state.objects.length} Teile</small></div>
        <div class="j3d-box" style="font-size:0.76rem;color:#b7bdd0;line-height:1.45;">
          <strong style="color:#f4e0b1;">So einfach geht’s:</strong>
          <span>1. Klicke links unter <strong>＋ Bauen</strong> auf beliebige Formen, Kerzenhalter, Sterne oder 3D-Text.</span>
          <span>2. Klicke ein Objekt im 3D-Fenster an und <strong>ziehe es direkt mit der Maus</strong> übers Druckbett (Shift = Höhe Z).</span>
          <span>3. Klicke auf ein Objekt, um Größe, Text, Muster &amp; Filamentfarbe hier rechts live anzupassen.</span>
        </div>
        <div class="j3d-kpis">
          <div class="j3d-kpi"><strong>${stats.grams} g</strong><span>Filament</span></div>
          <div class="j3d-kpi"><strong>${fmtT(stats.minutes)}</strong><span>X2D Zeit</span></div>
          <div class="j3d-kpi is-full"><span>Richtpreis</span><strong>ab ${stats.price},00 €</strong></div>
        </div>
        <div style="display:grid;gap:0.4rem;">
          <button type="button" class="j3d-btn is-gold" id="insp-go-build">＋ Neues Objekt hinzufügen</button>
          <button type="button" class="j3d-btn" id="insp-go-presets">✦ Fertige Vorlage laden</button>
        </div>`;
      $('insp-go-build')?.addEventListener('click', () => document.querySelector('[data-left-tab="build"]')?.click());
      $('insp-go-presets')?.addEventListener('click', () => document.querySelector('[data-left-tab="presets"]')?.click());
      return;
    }

    const p = sel.params || {};
    const range = (key, label, min, max, step, unit = 'mm') => `
      <div class="j3d-field">
        <div class="j3d-field-head"><span>${label}</span><strong data-p-lbl="${key}">${p[key]} ${unit}</strong></div>
        <input type="range" class="j3d-range" data-p-range="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${p[key]}" />
      </div>`;
    const chips = (key, label, list) => `
      <div class="j3d-field">
        <div class="j3d-field-head"><span>${label}</span></div>
        <div class="j3d-chips">
          ${list.map(([v, txt]) => `<button type="button" class="j3d-chip ${p[key] === v ? 'is-active' : ''}" data-p-chip="${key}" data-val="${v}">${txt}</button>`).join('')}
        </div>
      </div>`;
    const toggle = (key, label) => `
      <label class="j3d-toggle">
        <span>${label}</span>
        <input type="checkbox" data-p-check="${key}" ${p[key] ? 'checked' : ''} />
      </label>`;

    let shapeHtml = '';
    if (sel.kind === 'wreath') {
      shapeHtml += chips('style', 'Kranz-Stil', [['spiral', 'Spiral'], ['wave', 'Welle'], ['facet', 'Facetten'], ['smooth', 'Glatt'], ['bar', '4er-Balken']]);
      shapeHtml += range('diameter', 'Durchmesser', 140, 310, 4, 'mm');
      shapeHtml += range('ringWidth', 'Ringbreite', 30, 68, 2, 'mm');
      shapeHtml += range('height', 'Höhe', 18, 60, 2, 'mm');
      shapeHtml += range('ribs', 'Rillen / Struktur', 0, 36, 2, '×');
    } else if (sel.kind === 'cup') {
      shapeHtml += `<div class="j3d-chips">
        <button type="button" class="j3d-chip ${Math.abs((p.innerD||0) - 39.8) < 1 ? 'is-active' : ''}" data-cup-preset="39.8">LED Ø39,5</button>
        <button type="button" class="j3d-chip ${Math.abs((p.innerD||0) - 52.4) < 1 ? 'is-active' : ''}" data-cup-preset="52.4">Stumpe Ø52</button>
        <button type="button" class="j3d-chip ${Math.abs((p.innerD||0) - 22.4) < 1 ? 'is-active' : ''}" data-cup-preset="22.4">Stab Ø22</button>
      </div>`;
      shapeHtml += range('innerD', 'Innen-Ø', 14, 70, 0.5, 'mm');
      shapeHtml += range('h', 'Höhe', 10, 48, 1, 'mm');
      shapeHtml += range('wall', 'Wandstärke', 2.0, 8.0, 0.4, 'mm');
    } else if (sel.kind === 'box') {
      shapeHtml += range('w', 'Breite (X)', 12, 220, 2, 'mm');
      shapeHtml += range('d', 'Tiefe (Y)', 12, 220, 2, 'mm');
      shapeHtml += range('h', 'Höhe (Z)', 4, 180, 2, 'mm');
      shapeHtml += toggle('hollow', '🕳 Aushöhlen (Box / Gefäß)');
      if (p.hollow) shapeHtml += range('wall', 'Wandstärke', 1.6, 8.0, 0.4, 'mm');
    } else if (sel.kind === 'cylinder' || sel.kind === 'hex') {
      shapeHtml += range('diameter', 'Durchmesser', 12, 220, 2, 'mm');
      shapeHtml += range('h', 'Höhe', 4, 200, 2, 'mm');
      shapeHtml += toggle('hollow', '🕳 Aushöhlen (Gefäß / Topf)');
      if (p.hollow) shapeHtml += range('wall', 'Wandstärke', 1.6, 8.0, 0.4, 'mm');
    } else if (sel.kind === 'star') {
      shapeHtml += range('diameter', 'Durchmesser', 14, 160, 2, 'mm');
      shapeHtml += range('points', 'Zacken', 4, 12, 1, '×');
      shapeHtml += range('h', 'Höhe', 3, 40, 1, 'mm');
    } else if (sel.kind === 'tree' || sel.kind === 'cone') {
      shapeHtml += range('diameter', 'Durchmesser', 14, 130, 2, 'mm');
      shapeHtml += range('h', 'Höhe', 16, 180, 2, 'mm');
    } else if (sel.kind === 'snowflake') {
      shapeHtml += range('diameter', 'Durchmesser', 24, 180, 4, 'mm');
      shapeHtml += range('arms', 'Arme', 5, 10, 1, '×');
      shapeHtml += range('h', 'Dicke', 3, 24, 1, 'mm');
    } else if (sel.kind === 'ring') {
      shapeHtml += range('diameter', 'Ring-Ø', 20, 220, 4, 'mm');
      shapeHtml += range('tube', 'Rohrstärke', 4, 36, 1, 'mm');
    } else if (sel.kind === 'sphere') {
      shapeHtml += range('diameter', 'Durchmesser', 12, 140, 2, 'mm');
    } else if (sel.kind === 'heart') {
      shapeHtml += range('size', 'Größe', 16, 150, 2, 'mm');
      shapeHtml += range('h', 'Höhe', 3, 36, 1, 'mm');
    } else if (sel.kind === 'vase') {
      shapeHtml += chips('shape', 'Silhouette', [['tulip', 'Tulpe'], ['amphora', 'Amphore'], ['hourglass', 'Sanduhr'], ['chalice', 'Kelch'], ['column', 'Säule']]);
      shapeHtml += range('h', 'Höhe', 70, 240, 5, 'mm');
      shapeHtml += range('radius', 'Radius', 28, 80, 2, 'mm');
      shapeHtml += range('flutes', 'Rillen', 0, 32, 2, '×');
      shapeHtml += range('twist', 'Twist', 0, 300, 15, '°');
      shapeHtml += range('wall', 'Wandstärke', 2.0, 5.0, 0.4, 'mm');
    } else if (sel.kind === 'plaque') {
      shapeHtml += chips('shape', 'Form', [['rounded', 'Abgerundet'], ['oval', 'Oval'], ['hex', 'Sechseck'], ['heart', 'Herz']]);
      shapeHtml += range('w', 'Breite', 44, 210, 4, 'mm');
      shapeHtml += range('d', 'Tiefe', 18, 100, 2, 'mm');
      shapeHtml += range('thick', 'Stärke', 2.4, 12, 0.4, 'mm');
      shapeHtml += toggle('keyring', 'Schlüsselring-Öse');
    } else if (sel.kind === 'lamp') {
      shapeHtml += chips('pattern', 'Muster', [['pleat', 'Plissee'], ['diamond', 'Kristall'], ['lithophane', 'Foto-Lithophan']]);
      shapeHtml += range('h', 'Höhe', 75, 220, 5, 'mm');
      shapeHtml += range('radius', 'Radius', 30, 72, 2, 'mm');
      if (p.pattern !== 'lithophane') shapeHtml += range('pleats', 'Falten', 10, 40, 2, '×');
    } else if (sel.kind === 'moebius') {
      shapeHtml += range('size', 'Größe', 55, 180, 5, 'mm');
      shapeHtml += range('thick', 'Bandstärke', 8, 28, 2, 'mm');
    } else if (sel.kind === 'text') {
      shapeHtml += `
        <div class="j3d-field">
          <div class="j3d-field-head"><span>3D-Text (live bearbeiten)</span></div>
          <input type="text" class="j3d-input" id="insp-text-val" maxlength="24" value="${p.text || ''}" />
          <div class="j3d-alert" id="insp-ip-alert"></div>
        </div>`;
      shapeHtml += range('size', 'Schriftgröße', 6, 44, 0.5, 'mm');
      shapeHtml += range('depth', 'Tiefe / Höhe', 1.5, 20, 0.5, 'mm');
    } else if (sel.kind === 'heightmap') {
      shapeHtml += chips('mode', '3D-Modus', [['relief', 'Relief'], ['silhouette', 'Ausstanzung'], ['lithophane', 'Lithophan']]);
      shapeHtml += range('sizeMm', 'Größe', 24, 150, 2, 'mm');
      shapeHtml += range('depthH', '3D-Tiefe', 1.2, 10, 0.4, 'mm');
      shapeHtml += toggle('invert', 'Invertieren');
    } else if (sel.kind === 'eyelet') {
      shapeHtml += range('diameter', 'Ösen-Ø', 10, 36, 1, 'mm');
      shapeHtml += range('h', 'Stärke', 2, 12, 0.5, 'mm');
    }

    const swatchesHtml = Object.values(E.FILAMENTS).map((f) => `
      <button type="button" class="j3d-swatch ${sel.filament === f.id ? 'is-active' : ''}" data-insp-fil="${f.id}">
        <span class="j3d-dot" style="background:${f.hex};"></span>
        <span>${f.short}</span>
      </button>`).join('');

    const uniformPct = Math.round(sel.scale[0] * 100);
    const fmtT = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;

    host.innerHTML = `
      <div class="j3d-sec"><span>Ausgewähltes Objekt</span><small>live</small></div>
      <input type="text" id="insp-obj-name" class="j3d-input" value="${sel.name}" aria-label="Objektname" />

      ${shapeHtml ? `<div class="j3d-box"><div class="j3d-sec"><span>Form-Parameter</span></div>${shapeHtml}</div>` : ''}

      <div class="j3d-box">
        <div class="j3d-sec"><span>Filament-Farbe</span><small>Slot ${E.FILAMENTS[sel.filament]?.slot || 1}</small></div>
        <div class="j3d-swatch-grid">${swatchesHtml}</div>
      </div>

      <div class="j3d-box">
        <div class="j3d-sec"><span>Position (mm) &amp; Drehung (°)</span></div>
        <div class="j3d-xyz">
          <label>Pos X<input type="number" id="tf-px" step="2" value="${Number(sel.pos[0].toFixed(1))}" /></label>
          <label>Pos Y<input type="number" id="tf-py" step="2" value="${Number(sel.pos[1].toFixed(1))}" /></label>
          <label>Höhe Z<input type="number" id="tf-pz" step="1" value="${Number(sel.pos[2].toFixed(1))}" /></label>
        </div>
        <div class="j3d-xyz">
          <label>Rot X°<input type="number" id="tf-rx" step="15" value="${Math.round(sel.rot[0])}" /></label>
          <label>Rot Y°<input type="number" id="tf-ry" step="15" value="${Math.round(sel.rot[1])}" /></label>
          <label>Rot Z°<input type="number" id="tf-rz" step="15" value="${Math.round(sel.rot[2])}" /></label>
        </div>
        <div class="j3d-field">
          <div class="j3d-field-head"><span>Größe (Skalierung)</span><strong id="tf-scale-lbl">${uniformPct} %</strong></div>
          <input type="range" class="j3d-range" id="tf-scale-slider" min="25" max="250" step="5" value="${uniformPct}" />
        </div>
      </div>

      <div class="j3d-kpis">
        <div class="j3d-kpi"><strong id="insp-g">${stats.grams} g</strong><span>Gesamt-Filament</span></div>
        <div class="j3d-kpi"><strong id="insp-t">${fmtT(stats.minutes)}</strong><span>X2D Druckzeit</span></div>
        <div class="j3d-kpi is-full"><span>Atelier-Richtpreis</span><strong id="insp-p">ab ${stats.price},00 €</strong></div>
      </div>`;

    // Bind Name
    $('insp-obj-name')?.addEventListener('change', (e) => {
      sel.name = e.target.value.trim() || sel.name;
      renderQuickBar();
      renderPartsList();
    });

    // Bind Live Parametric Sliders
    host.querySelectorAll('[data-p-range]').forEach((inp) => {
      inp.addEventListener('pointerdown', () => pushUndo());
      inp.addEventListener('input', () => {
        const key = inp.getAttribute('data-p-range');
        const unit = inp.getAttribute('data-unit') || '';
        const val = parseFloat(inp.value);
        sel.params[key] = val;
        if (sel.kind === 'cylinder' && key === 'diameter') sel.params.topDiameter = val;
        const lbl = host.querySelector(`[data-p-lbl="${key}"]`);
        if (lbl) lbl.textContent = `${val} ${unit}`;
        rebuildObjectMesh(sel);
        updateStatsOnly();
      });
    });

    host.querySelectorAll('[data-p-chip]').forEach((b) => {
      b.addEventListener('click', () => {
        pushUndo();
        sel.params[b.getAttribute('data-p-chip')] = b.getAttribute('data-val');
        rebuildObjectMesh(sel);
        syncAll();
      });
    });

    host.querySelectorAll('[data-cup-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        pushUndo();
        sel.params.innerD = parseFloat(b.getAttribute('data-cup-preset'));
        rebuildObjectMesh(sel);
        syncAll();
      });
    });

    host.querySelectorAll('[data-p-check]').forEach((chk) => {
      chk.addEventListener('change', () => {
        pushUndo();
        sel.params[chk.getAttribute('data-p-check')] = chk.checked;
        rebuildObjectMesh(sel);
        syncAll();
      });
    });

    $('insp-text-val')?.addEventListener('input', (e) => {
      const val = e.target.value;
      const bad = checkTrademark(val);
      const alertEl = $('insp-ip-alert');
      if (bad) {
        if (alertEl) { alertEl.textContent = `⚠ Marken-Filter: „${bad.toUpperCase()}“ blockiert.`; alertEl.classList.add('is-visible'); }
        return;
      }
      if (alertEl) alertEl.classList.remove('is-visible');
      sel.params.text = val || ' ';
      rebuildObjectMesh(sel);
      updateStatsOnly();
    });

    // Bind Filament Swatches
    host.querySelectorAll('[data-insp-fil]').forEach((b) => {
      b.addEventListener('click', () => {
        pushUndo();
        sel.filament = b.getAttribute('data-insp-fil');
        syncAll();
      });
    });

    // Bind XYZ Transform Inputs
    const bindNum = (id, prop, idx) => {
      $(id)?.addEventListener('change', (e) => {
        const v = parseFloat(e.target.value);
        if (Number.isNaN(v)) return;
        pushUndo();
        sel[prop][idx] = v;
        updateStatsOnly();
      });
    };
    bindNum('tf-px', 'pos', 0); bindNum('tf-py', 'pos', 1); bindNum('tf-pz', 'pos', 2);
    bindNum('tf-rx', 'rot', 0); bindNum('tf-ry', 'rot', 1); bindNum('tf-rz', 'rot', 2);

    $('tf-scale-slider')?.addEventListener('pointerdown', () => pushUndo());
    $('tf-scale-slider')?.addEventListener('input', (e) => {
      const pct = parseFloat(e.target.value);
      const f = pct / 100;
      sel.scale = [f, f, f];
      const lbl = $('tf-scale-lbl');
      if (lbl) lbl.textContent = `${pct} %`;
      updateStatsOnly();
    });
  }

  function updateLiveTransformReadouts() {
    const sel = getSelected();
    if (!sel) return;
    const set = (id, v) => { const el = $(id); if (el && document.activeElement !== el) el.value = v; };
    set('tf-px', Number(sel.pos[0].toFixed(1)));
    set('tf-py', Number(sel.pos[1].toFixed(1)));
    set('tf-pz', Number(sel.pos[2].toFixed(1)));
    set('tf-rz', Math.round(sel.rot[2]));
    const sl = $('tf-scale-slider'), lbl = $('tf-scale-lbl');
    const pct = Math.round(sel.scale[0] * 100);
    if (sl) sl.value = String(pct);
    if (lbl) lbl.textContent = `${pct} %`;
  }

  function updateStatsOnly() {
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    viewport.setObjects(state.objects, state.selectedId, !stats.fitsX2D);

    const dims = $('vp-dims-lbl');
    if (dims) dims.textContent = `${Math.round(stats.w)} × ${Math.round(stats.d)} × ${Math.round(stats.h)} mm`;
    const pill = $('vp-bed-pill');
    if (pill) {
      pill.className = `j3d-bed-pill ${stats.fitsX2D ? '' : 'is-over'}`;
      pill.textContent = stats.fitsX2D ? '✓ X2D 256³' : '⚠ >256 mm';
    }

    const fmtT = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
    const setT = (id, t) => { const el = $(id); if (el) el.textContent = t; };
    setT('kpi-weight', `${stats.grams} g`);
    setT('kpi-time', fmtT(stats.minutes));
    setT('kpi-colors', `${stats.colors.length} ${stats.colors.length === 1 ? 'Farbe' : 'Farben'}`);
    setT('kpi-tris', stats.tris.toLocaleString('de-DE'));
    setT('kpi-price', `ab ${stats.price},00 €`);
    setT('insp-g', `${stats.grams} g`);
    setT('insp-t', fmtT(stats.minutes));
    setT('insp-p', `ab ${stats.price},00 €`);

    const sr = $('slice-range');
    if (sr) {
      const maxZ = Math.max(10, Math.ceil(stats.maxZ || 50));
      const atTop = parseFloat(sr.value) >= parseFloat(sr.max) - 0.5;
      sr.max = String(maxZ);
      if (atTop) { sr.value = String(maxZ); viewport.opts.sliceZ = 999; }
      updateSliceLabel();
    }
  }

  function syncAll() {
    updateStatsOnly();
    renderQuickBar();
    renderPartsList();
    renderInspector();
    updateHistoryBtns();
    const qb = $('queue-count-badge');
    if (qb) qb.textContent = String(state.printQueue.length);
  }

  /* ---------- Layer Slicer Simulation ---------- */
  function resetSlice() {
    const sr = $('slice-range');
    if (sr) sr.value = sr.max;
    viewport.opts.sliceZ = 999;
    if (state.slicerPlaying) toggleSlicePlay();
    updateSliceLabel();
  }

  function updateSliceLabel() {
    const sr = $('slice-range'), lbl = $('slice-lbl');
    if (!sr || !lbl) return;
    const z = parseFloat(sr.value), maxZ = parseFloat(sr.max);
    const total = Math.max(1, Math.round(maxZ / state.layerHeight));
    const cur = Math.max(1, Math.round(z / state.layerHeight));
    lbl.textContent = z >= maxZ - 0.2 ? `Alle ${total} Schichten` : `Schicht ${cur}/${total} (${z.toFixed(1)} mm)`;
  }

  function toggleSlicePlay() {
    const sr = $('slice-range'), btn = $('btn-slice-play');
    if (!sr || !btn) return;
    if (state.slicerPlaying) {
      state.slicerPlaying = false;
      clearInterval(state.slicerTimer);
      btn.textContent = '▶ Schicht-Sim';
      return;
    }
    state.slicerPlaying = true;
    btn.textContent = '⏸ Stopp';
    let cur = 1;
    const maxZ = parseFloat(sr.max);
    sr.value = '1';
    state.slicerTimer = setInterval(() => {
      cur += Math.max(0.8, maxZ / 90);
      if (cur >= maxZ) {
        sr.value = String(maxZ);
        viewport.opts.sliceZ = 999;
        updateSliceLabel();
        toggleSlicePlay();
        return;
      }
      sr.value = cur.toFixed(1);
      viewport.opts.sliceZ = cur;
      updateSliceLabel();
    }, 45);
  }

  /* ---------- Tool Mode & Studio Mode ---------- */
  function setToolMode(tool) {
    state.toolMode = tool;
    viewport.toolMode = tool;
    canvasEl?.setAttribute('data-tool', tool);
    document.querySelectorAll('[data-tool-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-tool-mode') === tool);
    });
  }

  function setStudioMode(mode) {
    state.studioMode = mode === 'customer' ? 'customer' : 'pro';
    rootEl?.setAttribute('data-studio-view', state.studioMode);
    document.querySelectorAll('[data-studio-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-studio-mode') === state.studioMode);
    });
  }

  /* ---------- Export: Binary STL, Multi-Color 3MF, Color Plates, Full Project .j3d.json ---------- */
  function exportSTL() {
    if (!state.objects.length) return showToast('Druckbett ist leer.');
    const bytes = E.exportBinarySTL(state.objects);
    const name = `${projectSlug()}-x2d.stl`;
    downloadBytes(bytes, name, 'application/sla');
    showToast(`⬇ Druckfertige STL „${name}“ gespeichert!`);
  }

  function export3MF() {
    if (!state.objects.length) return showToast('Druckbett ist leer.');
    const bytes = E.exportMultiColor3MF(state.objects, $('j3d-project-title')?.value || 'J3D Entwurf');
    const name = `${projectSlug()}-multicolor-x2d.3mf`;
    downloadBytes(bytes, name, 'model/3mf');
    showToast(`⬇ Mehrfarb-.3MF „${name}“ (Bambu Studio / X2D) gespeichert!`);
  }

  function exportColorPlates() {
    const groups = new Map();
    for (const o of state.objects) {
      if (o.visible === false) continue;
      const k = o.filament || 'pearl';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(o);
    }
    let idx = 1;
    for (const [fil, list] of groups.entries()) {
      downloadBytes(E.exportBinarySTL(list), `${projectSlug()}-platte-${idx}-${fil}.stl`, 'application/sla');
      idx++;
    }
    showToast(`⬇ ${groups.size} getrennte Farb-Platten (.STL) exportiert!`);
  }

  function saveProject() {
    const payload = {
      app: 'J3D Studio v2',
      title: $('j3d-project-title')?.value || 'J3D Entwurf',
      layerHeight: state.layerHeight,
      objects: state.objects.filter((o) => o.kind !== 'mesh-static').map((o) => ({
        name: o.name, kind: o.kind, params: o.params, filament: o.filament,
        visible: o.visible !== false, pos: o.pos, rot: o.rot, scale: o.scale,
      })),
    };
    downloadBytes(JSON.stringify(payload, null, 2), `${projectSlug()}.j3d.json`, 'application/json');
    showToast('💾 Projekt (.j3d.json) vollständig gespeichert!');
  }

  function loadProjectFile(file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!Array.isArray(data.objects)) throw new Error('invalid');
        pushUndo();
        if (data.title && $('j3d-project-title')) $('j3d-project-title').value = data.title;
        state.layerHeight = data.layerHeight || 0.12;
        state.objects = data.objects.map((o, i) => ({
          id: `loaded-${i}-${Date.now().toString(36)}`,
          name: o.name || 'Objekt',
          kind: o.kind || 'box',
          params: o.params || {},
          filament: o.filament || 'pearl',
          visible: o.visible !== false,
          pos: o.pos || [0, 0, 0],
          rot: o.rot || [0, 0, 0],
          scale: o.scale || [1, 1, 1],
          mesh: E.createMeshByKind(o.kind || 'box', o.params || {}),
        }));
        state.selectedId = state.objects[0]?.id || null;
        syncAll();
        showToast(`📂 Projekt „${file.name}“ geladen (${state.objects.length} Teile)`);
      } catch {
        showToast('Projektdatei konnte nicht gelesen werden.');
      }
    };
    r.readAsText(file);
  }

  /* ---------- Inquiry & Bambu Lab X2D Print Queue ---------- */
  function saveQueue() {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(state.printQueue)); } catch {}
    const qb = $('queue-count-badge');
    if (qb) qb.textContent = String(state.printQueue.length);
  }

  function enqueueCurrent(from = 'Jenny (Profi-CAD)') {
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    const job = {
      id: `J3D-${String(Date.now()).slice(-5)}`,
      title: $('j3d-project-title')?.value || 'Eigenentwurf',
      from,
      dims: `${Math.round(stats.w)}×${Math.round(stats.d)}×${Math.round(stats.h)} mm`,
      grams: stats.grams,
      colors: stats.colors.map((k) => E.FILAMENTS[k]?.short || k),
      ipOk: from.includes('Jenny'),
      bedOk: false,
      status: 'Wartet auf Freigabe',
      time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
    };
    state.printQueue.unshift(job);
    saveQueue();
    return job;
  }

  function renderQueueModal() {
    const list = $('queue-list');
    const urlInp = $('x2d-bridge-url');
    if (urlInp) urlInp.value = state.bridgeUrl;
    if (!list) return;
    if (!state.printQueue.length) {
      list.innerHTML = `<div style="font-size:0.78rem;color:#9399ab;text-align:center;padding:0.9rem;border:1px dashed rgba(255,255,255,0.14);border-radius:12px;">Noch keine Druckjobs. Klicke oben auf <strong>„+ Aktuelles Modell einreihen“</strong>.</div>`;
      return;
    }
    list.innerHTML = state.printQueue.map((j) => {
      const ready = j.ipOk && j.bedOk;
      return `
        <div class="j3d-queue-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
            <div>
              <strong style="font-size:0.82rem;">${j.id} · ${j.title}</strong>
              <div style="font-size:0.69rem;color:#969cb0;">${j.from} · ${j.time} Uhr · ${j.dims} · ${j.grams} g · ${j.colors.join(' + ')}</div>
            </div>
            <span class="j3d-bed-pill ${ready ? '' : 'is-over'}" style="${ready ? '' : 'background:rgba(200,164,93,0.18);border-color:rgba(231,212,168,0.45);color:#f4e1b5;'}">${j.status}</span>
          </div>
          <div style="display:flex;gap:0.8rem;flex-wrap:wrap;font-size:0.72rem;">
            <label style="display:flex;align-items:center;gap:0.35rem;cursor:pointer;"><input type="checkbox" data-qi="${j.id}" ${j.ipOk ? 'checked' : ''} /> 5-Sek. Markenrecht ✓</label>
            <label style="display:flex;align-items:center;gap:0.35rem;cursor:pointer;"><input type="checkbox" data-qb="${j.id}" ${j.bedOk ? 'checked' : ''} /> X2D Bett &amp; Filament frei ✓</label>
          </div>
          <div style="display:flex;gap:0.38rem;flex-wrap:wrap;">
            <button type="button" class="j3d-btn is-gold" data-q3="${j.id}">⬇ .3MF</button>
            <button type="button" class="j3d-btn is-primary" data-qs="${j.id}" ${ready ? '' : 'disabled'}>🖨 An X2D senden</button>
            <button type="button" class="j3d-btn is-danger" data-qd="${j.id}">✕</button>
          </div>
        </div>`;
    }).join('');

    list.querySelectorAll('[data-qi]').forEach((c) => c.addEventListener('change', () => {
      const j = state.printQueue.find((x) => x.id === c.getAttribute('data-qi'));
      if (j) { j.ipOk = c.checked; j.status = (j.ipOk && j.bedOk) ? 'Bereit für X2D' : 'Wartet auf Freigabe'; saveQueue(); renderQueueModal(); }
    }));
    list.querySelectorAll('[data-qb]').forEach((c) => c.addEventListener('change', () => {
      const j = state.printQueue.find((x) => x.id === c.getAttribute('data-qb'));
      if (j) { j.bedOk = c.checked; j.status = (j.ipOk && j.bedOk) ? 'Bereit für X2D' : 'Wartet auf Freigabe'; saveQueue(); renderQueueModal(); }
    }));
    list.querySelectorAll('[data-q3]').forEach((b) => b.addEventListener('click', export3MF));
    list.querySelectorAll('[data-qd]').forEach((b) => b.addEventListener('click', () => {
      state.printQueue = state.printQueue.filter((x) => x.id !== b.getAttribute('data-qd'));
      saveQueue();
      renderQueueModal();
    }));
    list.querySelectorAll('[data-qs]').forEach((b) => b.addEventListener('click', async () => {
      const j = state.printQueue.find((x) => x.id === b.getAttribute('data-qs'));
      if (!j) return;
      const endpoint = ($('x2d-bridge-url')?.value || state.bridgeUrl).trim();
      state.bridgeUrl = endpoint;
      try { localStorage.setItem(BRIDGE_KEY, endpoint); } catch {}
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ job: j, printer: 'Bambu Lab X2D' }) });
        if (res.ok) { j.status = 'An X2D gesendet ✓'; saveQueue(); renderQueueModal(); showToast(`🖨 Job ${j.id} an X2D Bridge gesendet!`); return; }
      } catch { /* fallback */ }
      export3MF();
      j.status = '.3MF exportiert';
      saveQueue();
      renderQueueModal();
      showToast('ℹ Lokale Bridge offline — .3MF direkt für Bambu Studio heruntergeladen!');
    }));
  }

  function openInquiryModal() {
    const m = $('modal-inquiry');
    if (!m) return;
    const snap = viewport.captureSnapshot();
    if ($('inq-snap') && snap) $('inq-snap').src = snap;
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    const cols = stats.colors.map((k) => E.FILAMENTS[k]?.short || k).join(', ');
    if ($('inq-summary')) $('inq-summary').textContent = `${$('j3d-project-title')?.value || 'Unikat'} · ${Math.round(stats.w)}×${Math.round(stats.d)}×${Math.round(stats.h)} mm · ${cols} · ~${stats.grams} g · ab ${stats.price},00 €`;
    m.classList.add('is-open');
  }

  /* ---------- Wire All Events ---------- */
  function bindEvents() {
    // Left dock tabs
    document.querySelectorAll('[data-left-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-left-tab');
        document.querySelectorAll('[data-left-tab]').forEach((t) => t.classList.toggle('is-active', t === tab));
        document.querySelectorAll('[data-left-pane]').forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-left-pane') === target));
      });
    });

    // Studio Mode
    document.querySelectorAll('[data-studio-mode]').forEach((b) => {
      b.addEventListener('click', () => setStudioMode(b.getAttribute('data-studio-mode')));
    });

    // 1-Click Add Catalog Items
    document.querySelectorAll('[data-add-item]').forEach((b) => {
      b.addEventListener('click', () => addCatalogItem(b.getAttribute('data-add-item')));
    });

    // Add 3D Text
    $('btn-add-text')?.addEventListener('click', () => {
      const val = ($('add-text-input')?.value || 'JENNY 3D').trim();
      const size = parseFloat($('add-text-size')?.value || '14');
      const depth = parseFloat($('add-text-depth')?.value || '4');
      const alertEl = $('add-text-alert');
      const bad = checkTrademark(val);
      if (bad) {
        if (alertEl) { alertEl.textContent = `⚠ Markenrechts-Filter: „${bad.toUpperCase()}“ ist geschützt und wird nicht geprägt.`; alertEl.classList.add('is-visible'); }
        return;
      }
      if (alertEl) alertEl.classList.remove('is-visible');
      addNewObject(`3D-Text „${val.slice(0, 12)}“`, 'text', { text: val, size, depth }, 'gold');
    });

    $('btn-clear-bed')?.addEventListener('click', () => {
      if (!state.objects.length) return;
      pushUndo();
      state.objects = [];
      state.selectedId = null;
      syncAll();
      showToast('🗑 Druckbett geleert — füge links neue Formen hinzu!');
    });

    $('btn-quick-adventskranz')?.addEventListener('click', () => loadPreset('adventskranz', true));

    // Presets
    document.querySelectorAll('[data-load-preset]').forEach((b) => {
      b.addEventListener('click', () => loadPreset(b.getAttribute('data-load-preset'), true));
    });

    // 12 Safe Atelier Motifs
    const motifGrid = $('j3d-motif-grid');
    if (motifGrid) {
      motifGrid.innerHTML = E.SAFE_MOTIFS.map((m) => `
        <button type="button" class="j3d-tile" data-motif="${m.id}" title="100 % markenfrei: ${m.label}">
          <svg viewBox="0 0 100 100" width="24" height="24">${m.svg}</svg>
          <span>${m.label}</span>
        </button>`).join('');
      motifGrid.querySelectorAll('[data-motif]').forEach((b) => {
        b.addEventListener('click', () => addSafeMotif(b.getAttribute('data-motif')));
      });
    }

    // Grafik Upload Controls
    document.querySelectorAll('[data-up-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        state.uploadMode = b.getAttribute('data-up-mode');
        document.querySelectorAll('[data-up-mode]').forEach((x) => x.classList.toggle('is-active', x === b));
      });
    });
    $('up-size')?.addEventListener('input', (e) => {
      state.uploadSize = parseFloat(e.target.value);
      if ($('up-size-lbl')) $('up-size-lbl').textContent = `${state.uploadSize} mm`;
    });
    $('up-depth')?.addEventListener('input', (e) => {
      state.uploadDepth = parseFloat(e.target.value);
      if ($('up-depth-lbl')) $('up-depth-lbl').textContent = `${state.uploadDepth.toFixed(1)} mm`;
    });
    $('up-invert')?.addEventListener('change', (e) => { state.uploadInvert = e.target.checked; });
    $('up-file-input')?.addEventListener('change', (e) => { handleFileStage(e.target.files?.[0]); e.target.value = ''; });
    $('btn-demo-litho')?.addEventListener('click', stageDemoImage);
    $('btn-insert-upload')?.addEventListener('click', insertStagedUpload);

    // Viewport Tool Modes & Toggles
    document.querySelectorAll('[data-tool-mode]').forEach((b) => {
      b.addEventListener('click', () => setToolMode(b.getAttribute('data-tool-mode')));
    });

    $('btn-snap-toggle')?.addEventListener('click', (e) => {
      state.snapStepIdx = (state.snapStepIdx + 1) % SNAP_STEPS.length;
      const step = SNAP_STEPS[state.snapStepIdx];
      viewport.snapMm = step;
      e.currentTarget.textContent = step > 0 ? `🧲 ${step} mm` : '🧲 Frei';
      e.currentTarget.classList.toggle('is-active', step > 0);
      showToast(step > 0 ? `🧲 Raster-Snap: ${step} mm` : '🧲 Freies Verschieben (ohne Raster)');
    });

    $('btn-vp-overhang')?.addEventListener('click', (e) => {
      viewport.opts.overhang = !viewport.opts.overhang;
      e.currentTarget.classList.toggle('is-active', viewport.opts.overhang);
      showToast(viewport.opts.overhang ? '⚠ Überhang-Analyse (>45° rot) aktiv' : 'Überhang-Analyse aus');
    });
    $('btn-vp-wire')?.addEventListener('click', (e) => {
      viewport.opts.wireframe = !viewport.opts.wireframe;
      e.currentTarget.classList.toggle('is-active', viewport.opts.wireframe);
    });
    $('btn-vp-cage')?.addEventListener('click', (e) => {
      viewport.opts.showCage = !viewport.opts.showCage;
      e.currentTarget.classList.toggle('is-active', viewport.opts.showCage);
    });
    $('btn-vp-turn')?.addEventListener('click', (e) => {
      viewport.opts.turntable = !viewport.opts.turntable;
      e.currentTarget.classList.toggle('is-active', viewport.opts.turntable);
    });
    $('btn-vp-photo')?.addEventListener('click', () => {
      const url = viewport.captureSnapshot();
      if (!url) return;
      const a = document.createElement('a');
      a.href = url; a.download = `${projectSlug()}-3d.png`; a.click();
      showToast('📷 3D-Vorschaubild (.PNG) gespeichert!');
    });
    document.querySelectorAll('[data-cam-view]').forEach((b) => {
      b.addEventListener('click', () => viewport.setCameraPreset(b.getAttribute('data-cam-view')));
    });

    // Bottom Quick Actions
    $('q-bed')?.addEventListener('click', snapToBed);
    $('q-stack')?.addEventListener('click', stackOnTop);
    $('q-hollow')?.addEventListener('click', toggleHollow);
    $('q-dup')?.addEventListener('click', duplicateSelected);
    $('q-arr4')?.addEventListener('click', () => circularArraySelected(4));
    $('q-mirror')?.addEventListener('click', mirrorSelected);
    $('q-del')?.addEventListener('click', () => deleteObject());

    // Layer Slicer & Layer Height
    $('slice-range')?.addEventListener('input', (e) => {
      const z = parseFloat(e.target.value), maxZ = parseFloat(e.target.max);
      viewport.opts.sliceZ = z >= maxZ - 0.2 ? 999 : z;
      updateSliceLabel();
    });
    $('btn-slice-play')?.addEventListener('click', toggleSlicePlay);

    document.querySelectorAll('[data-layer-h]').forEach((b) => {
      b.addEventListener('click', () => {
        state.layerHeight = parseFloat(b.getAttribute('data-layer-h'));
        viewport.opts.layerHeight = state.layerHeight;
        document.querySelectorAll('[data-layer-h]').forEach((x) => x.classList.toggle('is-active', x === b));
        updateStatsOnly();
      });
    });

    // Appbar & Printer Exports
    $('btn-undo')?.addEventListener('click', undo);
    $('btn-redo')?.addEventListener('click', redo);
    $('btn-save-proj')?.addEventListener('click', saveProject);
    $('j3d-load-proj')?.addEventListener('change', (e) => { loadProjectFile(e.target.files?.[0]); e.target.value = ''; });
    $('btn-export-stl')?.addEventListener('click', exportSTL);
    $('btn-exp-stl-2')?.addEventListener('click', exportSTL);
    $('btn-export-3mf')?.addEventListener('click', export3MF);
    $('btn-exp-3mf-2')?.addEventListener('click', export3MF);
    $('btn-exp-plates')?.addEventListener('click', exportColorPlates);

    // Modals
    $('btn-open-inquiry')?.addEventListener('click', openInquiryModal);
    $('btn-open-inquiry-2')?.addEventListener('click', openInquiryModal);
    $('btn-close-inquiry')?.addEventListener('click', () => $('modal-inquiry')?.classList.remove('is-open'));
    $('modal-inquiry')?.addEventListener('click', (e) => { if (e.target.id === 'modal-inquiry') e.target.classList.remove('is-open'); });
    $('form-inquiry')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('inq-email')?.value.trim() || 'Kunde';
      const note = $('inq-note')?.value.trim() || '';
      const bad = checkTrademark(note);
      if (bad) return showToast(`⚠ Marken-Filter: „${bad.toUpperCase()}“ bitte entfernen.`);
      const job = enqueueCurrent(email);
      $('modal-inquiry')?.classList.remove('is-open');
      showToast(`✨ Entwurf ${job.id} mit Rechte-Check eingereicht!`);
    });

    const openQueue = () => { renderQueueModal(); $('modal-queue')?.classList.add('is-open'); };
    $('btn-open-queue')?.addEventListener('click', openQueue);
    $('btn-open-queue-2')?.addEventListener('click', openQueue);
    $('btn-close-queue')?.addEventListener('click', () => $('modal-queue')?.classList.remove('is-open'));
    $('modal-queue')?.addEventListener('click', (e) => { if (e.target.id === 'modal-queue') e.target.classList.remove('is-open'); });
    $('btn-enqueue-now')?.addEventListener('click', () => {
      const j = enqueueCurrent('Jenny (Profi-CAD)');
      renderQueueModal();
      showToast(`✓ Job ${j.id} in die X2D-Warteschlange eingereiht`);
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if ((e.metaKey || e.ctrlKey) && (k === 'y' || (e.shiftKey && k === 'z'))) { e.preventDefault(); redo(); return; }
      if ((e.metaKey || e.ctrlKey) && k === 'd') { e.preventDefault(); duplicateSelected(); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteObject(); return; }
      if (k === '1') setToolMode('orbit');
      if (k === '2') setToolMode('move');
      if (k === '3') setToolMode('rotate');
      if (k === '4') setToolMode('scale');

      // Arrow keys nudge selected object cleanly!
      const sel = getSelected();
      if (sel && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)) {
        e.preventDefault();
        pushUndo();
        const step = e.shiftKey ? 10 : 2;
        if (e.key === 'ArrowLeft') sel.pos[0] -= step;
        if (e.key === 'ArrowRight') sel.pos[0] += step;
        if (e.key === 'ArrowUp') sel.pos[1] += step;
        if (e.key === 'ArrowDown') sel.pos[1] -= step;
        if (e.key === 'PageUp') sel.pos[2] += step;
        if (e.key === 'PageDown') sel.pos[2] = Math.max(0, sel.pos[2] - step);
        syncAll();
      }
    });
  }

  /* ---------- Boot Sequence ---------- */
  bindEvents();
  const params = new URLSearchParams(window.location.search);
  const startMode = params.get('mode') === 'customer' ? 'customer' : 'pro';
  const startPreset = params.get('preset') || 'adventskranz';
  setStudioMode(startMode);
  setToolMode('move');
  loadPreset(startPreset, false);
})();
