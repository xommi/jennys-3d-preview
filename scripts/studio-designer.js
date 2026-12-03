/* ==========================================================================
   J3D Studio v4.5 — 2026 Spatial 3D Product, Assembly & CAD Studio Controller
   - Smart German Idea-to-3D Assistant + 20 Real-World Product & Assembly Builders
   - Live Complex Assemblies: Adventskalender (24/12/4), Gift Box + Lid, LED Light House
   - 30 Free CAD Shapes, 6 Snap Building Blocks & Translucent Hole-Cutters
   - Real BSP 3D Boolean CSG (Subtract / Union / Intersect) + Direct Plane Cut
   - 2D Shelf/Matrix Grid Cloner (X × Z) + Multi-Part Exploded View
   - Live Non-Destructive Modifiers Stack (Twist, Taper, Bend, Wave)
   - Interactive 2D Lathe Spline Editor, 5-Font 3D Typography & Sketchpad
   - Real .STL / .OBJ / .j3d.json Importer + Spec .STL & 12-Material .3MF
   ========================================================================== */

(() => {
  'use strict';

  const E = window.J3DEngine;
  if (!E) return;

  const BLOCKED_BRANDS = [
    'nike', 'adidas', 'puma', 'gucci', 'chanel', 'prada', 'dior', 'versace',
    'louis vuitton', 'rolex', 'hermes', 'balenciaga', 'disney', 'mickey',
    'marvel', 'avengers', 'spiderman', 'batman', 'superman', 'pokemon',
    'pikachu', 'nintendo', 'mario', 'zelda', 'star wars', 'darth vader',
    'lego', 'barbie', 'hello kitty', 'harry potter', 'hogwarts', 'minecraft',
    'fortnite', 'coca cola', 'pepsi', 'red bull', 'starbucks', 'apple',
    'iphone', 'ferrari', 'porsche', 'lamborghini', 'mercedes', 'bmw', 'audi',
    'volkswagen', 'tesla', 'fc bayern', 'bvb', 'fifa', 'uefa',
  ];

  function findBlockedBrand(str) {
    if (!str) return null;
    const norm = String(str).toLowerCase().replace(/[-_./]+/g, ' ');
    for (const kw of BLOCKED_BRANDS) if (norm.includes(kw)) return kw.toUpperCase();
    return null;
  }

  const SNAP_STEPS = [5, 1, 0];
  const QUEUE_KEY = 'j3d_x2d_queue_v4';
  const RAIL_META = {
    studio:   ['Produkt-Studio',   'Idee eingeben oder 20 Baukästen wählen'],
    shapes:   ['Formen & Module',  '30 Bauteile, Schubladen & Schnitt-Körper'],
    text:     ['3D-Typografie',    '5 echte Schriftarten & Aufsteller'],
    create2d: ['2D → 3D Studio',   'Drehbank, Skizze, Motive & Foto'],
    cad:      ['Profi-CAD Tools',  'Boolean, Zerschneiden, Regal-Gitter'],
    parts:    ['Teile & Szenen',   'Mehrfachauswahl & Projekt-Dateien'],
    x2d:      ['Bambu Lab X2D',    'Live-Check, Licht & Export'],
  };

  const state = {
    objects: [],
    selectedId: null,
    selectedIds: new Set(),
    lockRatio: true,
    showDims: true,
    layerHeight: 0.12,
    lightPreset: 0, // 0=Daylight, 1=Obsidian, 2=Champagne, 3=Neon
    snapIdx: 0,
    activeRail: 'studio',
    activePreset: 'adventskalender',
    exploded: false,
    history: [],
    histIdx: -1,
    uploadedGrid: null,
    uploadedName: '',
    queue: loadQueue(),
    cmdIdx: 0,
    cmdMatches: [],
    lathePts: [[34, 0], [12, 18], [11, 56], [42, 92], [52, 136], [46, 152]],
  };

  const $ = (id) => document.getElementById(id);
  const stageEl = $('j3d-stage');
  const canvas = $('j3d-canvas');
  const hudSvg = $('j3d-hud');
  const leftPanel = $('left-panel');
  const rightPanel = $('right-panel');
  const toastEl = $('toast');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2600);
  }

  /* ---------- WebGL2 PBR Viewport ---------- */
  const viewport = new E.J3DViewport(canvas, (hitId, isShift) => {
    if (!hitId) {
      if (!isShift) { state.selectedId = null; state.selectedIds.clear(); syncAll(); }
      return;
    }
    selectObject(hitId, isShift);
  });

  viewport.onTransformStart = () => pushHistory();
  viewport.onTransformLive = () => { syncInspectorNumbers(); syncStats(); };
  viewport.onTransformEnd = () => syncAll();

  /* ---------- Interactive SVG 3D Handle & Dimension HUD ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  const hudNodes = (() => {
    const root = svgEl('g', { style: 'display:none' });
    const dimsGroup = svgEl('g', { class: 'hud-dims-group' });
    const mkDim = () => {
      const g = svgEl('g');
      const rect = svgEl('rect', { class: 'hud-dim-pill', x: -34, y: -10, width: 68, height: 20, rx: 10 });
      const txt = svgEl('text', { class: 'hud-dim-txt', x: 0, y: 0 });
      g.append(rect, txt); dimsGroup.append(g);
      return { g, rect, txt };
    };
    const dimX = mkDim(), dimY = mkDim(), dimZ = mkDim();

    const axesGroup = svgEl('g', { class: 'hud-axes-group' });
    const mkAxis = (axis, color) => {
      const g = svgEl('g', { class: 'hud-handle hud-axis', 'data-hud-drag': `axis-${axis}` });
      const hit = svgEl('line', { stroke: 'transparent', 'stroke-width': 16 });
      const line = svgEl('line', { stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      const knob = svgEl('circle', { r: 6.5, fill: color, stroke: '#ffffff', 'stroke-width': 1.8 });
      const lbl = svgEl('text', { fill: '#fff', 'font-family': 'JetBrains Mono, monospace', 'font-size': 8.5, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
      lbl.textContent = axis.toUpperCase();
      g.append(hit, line, knob, lbl); axesGroup.append(g);
      return { g, hit, line, knob, lbl };
    };
    const axisX = mkAxis('x', '#f43f5e'), axisY = mkAxis('y', '#10b981'), axisZ = mkAxis('z', '#3b82f6');

    const corners = [0, 1, 2, 3].map((idx) => {
      const g = svgEl('g', { class: 'hud-handle hud-corner', 'data-hud-drag': `corner-${idx}` });
      const hit = svgEl('circle', { r: 14, fill: 'transparent' });
      const core = svgEl('circle', { r: 5.2, fill: '#ffffff', stroke: '#c91872', 'stroke-width': 2.2 });
      g.append(hit, core);
      return { g, idx };
    });

    const topG = svgEl('g', { class: 'hud-handle hud-top', 'data-hud-drag': 'top-h' });
    const topHit = svgEl('circle', { r: 16, fill: 'transparent' });
    const topPill = svgEl('rect', { x: -13, y: -9, width: 26, height: 18, rx: 9, fill: '#0f172a', stroke: '#ffffff', 'stroke-width': 1.6 });
    const topIcon = svgEl('path', { d: 'M-3.5 -2 L0 -5.5 L3.5 -2 M0 -5.5 L0 5.5 M-3.5 2 L0 5.5 L3.5 2', fill: 'none', stroke: '#ffffff', 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    topG.append(topHit, topPill, topIcon);

    root.append(dimsGroup, axesGroup, ...corners.map((c) => c.g), topG);
    hudSvg.append(root);
    return { root, dimsGroup, dimX, dimY, dimZ, axesGroup, axisX, axisY, axisZ, corners, topG };
  })();

  let lastHud = null;
  viewport.onRenderHud = (hud) => {
    lastHud = hud;
    if (!hud || !state.selectedId) { hudNodes.root.style.display = 'none'; return; }
    hudNodes.root.style.display = '';
    hudSvg.classList.toggle('hide-dims', !state.showDims);

    const placeDim = (n, pt, val) => {
      if (!pt) { n.g.style.display = 'none'; return; }
      n.g.style.display = '';
      n.g.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      const text = `${val.toFixed(1)} mm`;
      n.txt.textContent = text;
      const w = Math.max(58, text.length * 6.5 + 14);
      n.rect.setAttribute('x', (-w / 2).toFixed(1)); n.rect.setAttribute('width', w.toFixed(1));
    };
    placeDim(hudNodes.dimX, hud.dimX, hud.dims.w);
    placeDim(hudNodes.dimY, hud.dimY, hud.dims.d);
    placeDim(hudNodes.dimZ, hud.dimZ, hud.dims.h);

    const showAxes = viewport.toolMode === 'move' && hud.center;
    hudNodes.axesGroup.style.display = showAxes ? '' : 'none';
    if (showAxes) {
      const placeAxis = (n, end) => {
        if (!end) { n.g.style.display = 'none'; return; }
        n.g.style.display = '';
        n.hit.setAttribute('x1', hud.center.x); n.hit.setAttribute('y1', hud.center.y);
        n.hit.setAttribute('x2', end.x); n.hit.setAttribute('y2', end.y);
        n.line.setAttribute('x1', hud.center.x); n.line.setAttribute('y1', hud.center.y);
        n.line.setAttribute('x2', end.x); n.line.setAttribute('y2', end.y);
        n.knob.setAttribute('cx', end.x); n.knob.setAttribute('cy', end.y);
        n.lbl.setAttribute('x', end.x); n.lbl.setAttribute('y', end.y);
      };
      placeAxis(hudNodes.axisX, hud.axisX);
      placeAxis(hudNodes.axisY, hud.axisY);
      placeAxis(hudNodes.axisZ, hud.axisZ);
    }

    hud.corners.forEach((c, i) => {
      const n = hudNodes.corners[i];
      if (!c.pt) { n.g.style.display = 'none'; return; }
      n.g.style.display = ''; n.g.setAttribute('transform', `translate(${c.pt.x.toFixed(1)}, ${c.pt.y.toFixed(1)})`);
    });

    if (hud.topHandle) {
      hudNodes.topG.style.display = '';
      hudNodes.topG.setAttribute('transform', `translate(${hud.topHandle.x.toFixed(1)}, ${(hud.topHandle.y - 12).toFixed(1)})`);
    } else hudNodes.topG.style.display = 'none';
  };

  /* Window-bound Interactive Handle Dragging (Corner Resize, Top Height, Constrained X/Y/Z Axis) */
  (() => {
    let drag = null;
    hudSvg.addEventListener('pointerdown', (e) => {
      const handleEl = e.target.closest('[data-hud-drag]');
      if (!handleEl || !lastHud) return;
      const targets = getSelectedObjects();
      if (!targets.length) return;
      e.stopPropagation(); e.preventDefault();
      pushHistory();
      const kind = handleEl.dataset.hudDrag;
      const b = lastHud.bounds;
      const cx = (b.min[0] + b.max[0]) * 0.5, cy = (b.min[1] + b.max[1]) * 0.5, cz = (b.min[2] + b.max[2]) * 0.5;
      const planeZ = kind.startsWith('corner') ? b.min[2] : cz;
      const startHit = viewport._intersectPlaneZ(e.clientX, e.clientY, planeZ);

      drag = {
        kind, startX: e.clientX, startY: e.clientY, planeZ, center: [cx, cy, cz],
        startDistXY: startHit ? Math.max(8, Math.hypot(startHit[0] - cx, startHit[1] - cy)) : 40,
        startDims: { ...lastHud.dims },
        axisVec: (() => {
          if (kind === 'top-h' && lastHud.topHandle && lastHud.topBase) {
            return { ux: 0, uy: -1, pxPerMm: Math.max(0.5, Math.abs(lastHud.topBase.y - lastHud.topHandle.y) / Math.max(2, lastHud.dims.h)) };
          }
          const c = lastHud.center;
          const end = kind === 'axis-x' ? lastHud.axisX : kind === 'axis-y' ? lastHud.axisY : lastHud.axisZ;
          if (!c || !end) return { ux: 0, uy: -1, pxPerMm: 2 };
          const dx = end.x - c.x, dy = end.y - c.y, len = Math.max(12, Math.hypot(dx, dy));
          const wLen = Math.max(26, Math.min(62, Math.max(lastHud.dims.w, lastHud.dims.d, lastHud.dims.h) * 0.48 + 16));
          return { ux: dx / len, uy: dy / len, pxPerMm: Math.max(0.4, len / wLen) };
        })(),
        snaps: targets.map((o) => ({ obj: o, pos: [...o.pos], scale: [...o.scale], minZ: E.getObjectWorldBounds(o).min[2] })),
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const snapStep = !e.altKey ? SNAP_STEPS[state.snapIdx] : 0;
      const snap = (v, step) => step > 0 ? Math.round(v / step) * step : Number(v.toFixed(1));
      if (drag.kind.startsWith('corner')) {
        const hit = viewport._intersectPlaneZ(e.clientX, e.clientY, drag.planeZ);
        const factor = hit
          ? Math.max(0.15, Math.min(4.5, Math.hypot(hit[0] - drag.center[0], hit[1] - drag.center[1]) / drag.startDistXY))
          : Math.max(0.15, Math.min(4.5, 1 + (e.clientX - drag.startX) * 0.005));
        const uni = state.lockRatio && !e.shiftKey;
        for (const s of drag.snaps) {
          s.obj.scale[0] = Number((s.scale[0] * factor).toFixed(3));
          s.obj.scale[1] = Number((s.scale[1] * factor).toFixed(3));
          if (uni) s.obj.scale[2] = Number((s.scale[2] * factor).toFixed(3));
          const curMinZ = E.getObjectWorldBounds(s.obj).min[2];
          s.obj.pos[2] = Number(Math.max(0, s.obj.pos[2] + (s.minZ - curMinZ)).toFixed(2));
        }
      } else if (drag.kind === 'top-h') {
        const deltaMm = (drag.startY - e.clientY) / Math.max(0.7, drag.axisVec.pxPerMm);
        const targetH = Math.max(2, snap(drag.startDims.h + deltaMm, snapStep ? Math.min(snapStep, 1) : 0));
        const factor = targetH / Math.max(1, drag.startDims.h);
        for (const s of drag.snaps) {
          s.obj.scale[2] = Number((s.scale[2] * factor).toFixed(3));
          const curMinZ = E.getObjectWorldBounds(s.obj).min[2];
          s.obj.pos[2] = Number(Math.max(0, s.obj.pos[2] + (s.minZ - curMinZ)).toFixed(2));
        }
      } else if (drag.kind.startsWith('axis-')) {
        const proj = (e.clientX - drag.startX) * drag.axisVec.ux + (e.clientY - drag.startY) * drag.axisVec.uy;
        const deltaMm = snap(proj / drag.axisVec.pxPerMm, snapStep);
        const ai = drag.kind === 'axis-x' ? 0 : drag.kind === 'axis-y' ? 1 : 2;
        for (const s of drag.snaps) {
          let nv = s.pos[ai] + deltaMm;
          nv = ai === 2 ? Math.max(0, nv) : Math.max(-145, Math.min(145, nv));
          s.obj.pos[ai] = Number(nv.toFixed(1));
        }
      }
      syncInspectorNumbers();
      syncStats();
    });

    const endDrag = () => { if (!drag) return; drag = null; syncAll(); };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  })();

  /* ---------- Selection & History ---------- */
  const getPrimary = () => state.objects.find((o) => o.id === state.selectedId) || null;
  function getSelectedObjects() {
    if (state.selectedIds.size) {
      const l = state.objects.filter((o) => state.selectedIds.has(o.id));
      if (l.length) return l;
    }
    const p = getPrimary();
    return p ? [p] : [];
  }

  function selectObject(id, additive = false) {
    if (!id) { state.selectedId = null; state.selectedIds.clear(); }
    else if (additive) {
      if (state.selectedIds.has(id) && state.selectedIds.size > 1) {
        state.selectedIds.delete(id); state.selectedId = Array.from(state.selectedIds).pop() || null;
      } else { state.selectedIds.add(id); state.selectedId = id; }
    } else { state.selectedId = id; state.selectedIds = new Set([id]); }
    syncAll();
  }

  function cloneSnap(objs) {
    return objs.map((o) => ({
      id: o.id, name: o.name, kind: o.kind,
      assemblyType: o.assemblyType || null,
      assemblyRole: o.assemblyRole || null,
      assemblyCfg: o.assemblyCfg ? { ...o.assemblyCfg } : null,
      params: o.params ? JSON.parse(JSON.stringify(o.params)) : {},
      mods: o.mods ? { ...o.mods } : { twist: 0, taper: 0, bend: 0, wave: 0 },
      filament: o.filament, visible: o.visible !== false, isHole: !!o.isHole,
      pos: [...o.pos], rot: [...o.rot], scale: [...o.scale],
      extraGrid: o.extraGrid || null, baseMesh: o.baseMesh || o.mesh, mesh: o.mesh,
    }));
  }

  function pushHistory() {
    state.history = state.history.slice(0, state.histIdx + 1);
    state.history.push({ objects: cloneSnap(state.objects), selectedId: state.selectedId, selectedIds: Array.from(state.selectedIds) });
    if (state.history.length > 45) state.history.shift();
    state.histIdx = state.history.length - 1;
    updateUndoBtns();
  }

  function restoreHistory(idx) {
    const snap = state.history[idx];
    if (!snap) return;
    state.histIdx = idx;
    state.objects = cloneSnap(snap.objects);
    state.selectedId = snap.selectedId;
    state.selectedIds = new Set(snap.selectedIds || []);
    state.exploded = false;
    $('btn-cad-explode')?.classList.remove('btn--active');
    lastAsmSig = '';
    syncAll();
  }

  function updateUndoBtns() {
    $('btn-undo').disabled = state.histIdx <= 0;
    $('btn-redo').disabled = state.histIdx >= state.history.length - 1;
  }

  /* ---------- Rebuild Object Mesh with Live Modifiers ---------- */
  function rebuildObject(obj, rebuildBase = true) {
    if (!obj) return;
    if (rebuildBase && obj.kind !== 'mesh-static') {
      obj.baseMesh = E.createRawMeshByKind(obj.kind, obj.params, obj.extraGrid);
    }
    const base = obj.baseMesh || obj.mesh;
    obj.mesh = E.applyModifiersToMesh(base, obj.mods);
  }

  /* ---------- Shape Factory & 20 Product/Assembly Presets ---------- */
  const SHAPE_DEFS = {
    'drawer-unit': { name: 'Fertige Schublade', kind: 'drawer-unit', fil: 'pearl',      params: { w: 38, d: 46, h: 34, wall: 2.2, handleStyle: 'knob' } },
    'cubby-unit':  { name: 'Regal-Fach (Offen)', kind: 'cubby-unit', fil: 'emerald',    params: { w: 42, d: 50, h: 38, wall: 2.8 } },
    'roof-gable':  { name: 'Giebeldach',         kind: 'roof-gable', fil: 'terracotta', params: { w: 140, d: 64, h: 48, overhang: 8 } },
    knob:          { name: 'Möbel-Knauf',        kind: 'knob',       fil: 'gold',       params: { diameter: 14, h: 11 } },
    dovetail:      { name: 'Steck-Verbinder',    kind: 'dovetail',   fil: 'silver',     params: { w: 26, d: 16, h: 10 } },
    'window-arch': { name: 'Fenster-Bogen',      kind: 'window-arch', fil: 'glass',     params: { w: 22, d: 18, h: 30 } },
    box:           { name: 'Quader',             kind: 'box',        fil: 'pearl',      params: { w: 48, d: 48, h: 30, hollow: false, wall: 3.2 } },
    roundedbox:    { name: 'Soft-Block',         kind: 'roundedbox', fil: 'pearl',      params: { w: 54, d: 50, h: 28, radius: 10 } },
    cylinder:      { name: 'Zylinder',           kind: 'cylinder',   fil: 'gold',       params: { diameter: 44, topDiameter: 44, h: 46, segs: 40, hollow: false, wall: 3.2 } },
    'hollow-cyl':  { name: 'Hohl-Topf',          kind: 'cylinder',   fil: 'pearl',      params: { diameter: 58, topDiameter: 58, h: 48, segs: 44, hollow: true, wall: 3.4, floorH: 3.5 } },
    tube:          { name: 'Rohr / Hülse',       kind: 'tube',       fil: 'silver',     params: { diameter: 50, wall: 4.5, h: 44 } },
    cone:          { name: 'Kegel',              kind: 'cone',       fil: 'gold',       params: { diameter: 46, h: 52 } },
    pyramid:       { name: 'Pyramide',           kind: 'pyramid',    fil: 'metgold',    params: { diameter: 48, h: 50 } },
    wedge:         { name: 'Keil / Rampe',       kind: 'wedge',      fil: 'silver',     params: { w: 54, d: 42, h: 30 } },
    sphere:        { name: 'Kugel',              kind: 'sphere',     fil: 'magenta',    params: { diameter: 42 } },
    dome:          { name: 'Kuppel',             kind: 'dome',       fil: 'pearl',      params: { diameter: 54 } },
    ring:          { name: 'Ring / Torus',       kind: 'ring',       fil: 'gold',       params: { diameter: 68, tube: 14 } },
    hex:           { name: 'Sechseck-Sockel',    kind: 'hex',        fil: 'carbon',     params: { diameter: 54, h: 24, sides: 6, hollow: false, wall: 3.2 } },
    gear:          { name: 'Zahnrad (20Z)',      kind: 'gear',       fil: 'silver',     params: { teeth: 20, module: 3.2, h: 14, bore: 12 } },
    organizer:     { name: 'Fächer-Box (2×2)',   kind: 'organizer',  fil: 'carbon',     params: { w: 110, d: 86, h: 38, cols: 2, rows: 2, wall: 3.0 } },
    cableclip:     { name: 'Kabel-Clip (4×)',    kind: 'cableclip',  fil: 'carbon',     params: { slots: 4, cableD: 5.8 } },
    coaster:       { name: 'Untersetzer',        kind: 'coaster',    fil: 'terracotta', params: { diameter: 98, shape: 'hex', h: 7.5 } },
    'cup-led':     { name: 'LED-Halter Ø39,5',   kind: 'cup',        fil: 'gold',       params: { innerD: 39.8, wall: 4.2, h: 16, floorH: 5.5 } },
    wreath:        { name: 'Kranz-Ring',         kind: 'wreath',     fil: 'pearl',      params: { diameter: 220, ringWidth: 46, height: 30, style: 'spiral', ribs: 24, twist: 1.2 } },
    star:          { name: '3D-Stern',           kind: 'star',       fil: 'magenta',    params: { diameter: 38, points: 5, h: 10 } },
    heart:         { name: '3D-Herz',            kind: 'heart',      fil: 'pink',       params: { size: 46, h: 12 } },
    diamond:       { name: 'Atelier-Diamant',    kind: 'diamond',    fil: 'gold',       params: { diameter: 44, h: 48 } },
    plaque:        { name: 'Plakette',           kind: 'plaque',     fil: 'carbon',     params: { shape: 'rounded', w: 120, d: 42, thick: 4.6, keyring: false } },
    eyelet:        { name: 'Anhänger-Öse',       kind: 'eyelet',     fil: 'gold',       params: { diameter: 18, h: 5 } },
    tree:          { name: 'Mini-Tanne',         kind: 'tree',       fil: 'emerald',    params: { diameter: 34, h: 52 } },
  };

  const makeId = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  function addShape(key, asHole = null) {
    const def = SHAPE_DEFS[key];
    if (!def) return;
    const isHole = asHole !== null ? asHole : $('chk-add-as-hole').checked;
    pushHistory();
    const baseMesh = E.createRawMeshByKind(def.kind, def.params);
    const pos = isHole ? [0, 0, 0] : (state.objects.length ? [((state.objects.length % 5) - 2) * 18, ((state.objects.length % 3) - 1) * 14, 0] : [0, 0, 0]);
    const obj = {
      id: makeId(def.kind), name: isHole ? `Loch: ${def.name}` : def.name,
      kind: def.kind, params: { ...def.params }, mods: { twist: 0, taper: 0, bend: 0, wave: 0 },
      filament: def.fil, visible: true, isHole, pos, rot: [0, 0, 0], scale: [1, 1, 1],
      extraGrid: null, baseMesh, mesh: baseMesh,
    };
    state.objects.push(obj);
    selectObject(obj.id, false);
    if (rightPanel.classList.contains('is-collapsed')) rightPanel.classList.remove('is-collapsed');
    showToast(isHole ? `${def.name} als Schnitt-Körper (Loch) eingefügt` : `${def.name} hinzugefügt`);
  }

  const PRESET_TITLES = {
    adventskalender: 'Adventskalender Baum (24)',
    'adventskalender-haus': 'Adventskalender Haus (24)',
    'adventskalender-kommode': 'Advents-Kommode (24)',
    drawerchest: 'Schubladen-Schrank (12)',
    giftbox: 'Geschenkbox mit Deckel',
    lighthaus: 'LED-Lichthaus',
    planter: 'Designer-Pflanztopf', organizer: 'Organizer-Box (3×2)', phonestand: 'Handy- & Tablet-Ständer',
    gear: 'Präzisions-Zahnradset', namesign: '3D-Namens-Aufsteller', keychain: 'Personalisierter Anhänger',
    coaster: 'Designer-Untersetzer', cableclip: 'Kabel-Organizer', jewelry: 'Schmuck- & Ring-Schale',
    lithophane: '3D-Foto-Lithophan', vase: 'Skulpturale Spiral-Vase', lamp: 'LED-Atmosphären-Leuchte',
    lathe: 'Drehbank-Kelch', adventskranz: 'Adventskranz Atelier', skulptur: 'Möbius-Skulptur', frei: 'Freies 3D-Design',
  };

  let lastAsmSig = '';

  function loadPreset(presetKey, opts = {}, customTitle = null) {
    pushHistory();
    state.activePreset = presetKey;
    state.exploded = false;
    $('btn-cad-explode')?.classList.remove('btn--active');
    lastAsmSig = '';
    const objs = E.buildEditablePreset(presetKey, opts, state.uploadedGrid);
    state.objects = objs;
    state.selectedId = objs[0]?.id || null;
    state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
    $('proj-title').value = customTitle || PRESET_TITLES[presetKey] || 'J3D Entwurf';
    document.querySelectorAll('.prod-card').forEach((c) => c.classList.toggle('is-active', c.dataset.preset === presetKey));
    if (rightPanel.classList.contains('is-collapsed')) rightPanel.classList.remove('is-collapsed');
    viewport.autoFrame(objs);
    syncAll();
    showToast(`${customTitle || PRESET_TITLES[presetKey] || presetKey} gebaut (${objs.length} Teile)`);
  }

  /* ---------- Smart German Text-to-3D Idea Builder ---------- */
  function buildFromIdea(rawInput) {
    const raw = String(rawInput || '').trim();
    if (!raw) { showToast('Beschreibe kurz deine Idee, z. B. „Adventskalender Haus 24 in Gold“'); return; }
    const blocked = findBlockedBrand(raw);
    if (blocked) { showToast(`Markenschutz: „${blocked}“ ist geschützt. Bitte markenfreie Idee eingeben.`); return; }

    const low = raw.toLowerCase();

    // 1. Parse requested colors in order of mention
    const colorPatterns = [
      ['gold', /\b(gold|champagner|messing)\w*/i],
      ['magenta', /\b(magenta|beere|weinrot|rot|bordeaux|rubin)\w*/i],
      ['emerald', /\b(smaragd|grün|gruen|tanne|waldgrün|waldgruen)\w*/i],
      ['pearl', /\b(perlmutt|pearl|creme|elfenbein|weiß|weiss)\w*/i],
      ['pure', /\b(reinweiß|reinweiss|schneeweiß|schneeweiss)\w*/i],
      ['carbon', /\b(schwarz|carbon|anthrazit|dunkel|obsidian)\w*/i],
      ['pink', /\b(pink|rosa|rosé|rose)\w*/i],
      ['navy', /\b(blau|navy|marine|ozean)\w*/i],
      ['silver', /\b(silber|grau|chrom|metall|stahl)\w*/i],
      ['terracotta', /\b(terracotta|braun|kupfer|holz|zimt|orange)\w*/i],
      ['glass', /\b(glas|transparent|klar|kristall)\w*/i],
    ];
    const foundCols = [];
    for (const [id, re] of colorPatterns) {
      const m = re.exec(raw);
      if (m) foundCols.push({ id, idx: m.index });
    }
    foundCols.sort((a, b) => a.idx - b.idx);
    const cols = foundCols.map((c) => c.id);

    // 2. Parse optional size in mm or cm
    let sizeMm = null;
    const sizeMatch = /(\d+(?:[.,]\d+)?)\s*(mm|cm)\b/i.exec(raw);
    if (sizeMatch) {
      const n = parseFloat(sizeMatch[1].replace(',', '.'));
      sizeMm = sizeMatch[2].toLowerCase() === 'cm' ? Math.round(n * 10) : Math.round(n);
    }

    // 3. Parse optional drawer count (4 / 12 / 24)
    const countMatch = /\b(24|12|4)\b/.exec(raw);
    const countVal = countMatch ? Number(countMatch[1]) : null;

    // 4. Parse optional custom name / text
    let customText = null;
    const quoted = /[„"']([^„"']{1,22})[“"']/.exec(raw);
    if (quoted) customText = quoted[1].trim();
    else {
      const named = /(?:mit\s+(?:name(?:n)?|text|gravur)|namensschild|aufsteller|anhänger|für|fuer)\s+([a-zäöüß0-9][a-zäöüß0-9 &-]{1,18})/i.exec(raw);
      if (named) customText = named[1].replace(/\b(in|aus|mit|und|gold|silber|rot|grün|weiß|schwarz|magenta|pink|blau)\b.*$/i, '').trim();
    }

    // 5. Route to the best complex assembly or product preset
    let presetKey = null;
    const opts = {};
    let title = null;

    if (/adventskalender|kalender|türchen|tuerchen/.test(low)) {
      if (/haus|häuschen|haeuschen|dach|hütte|huette/.test(low)) {
        presetKey = 'adventskalender-haus';
        opts.style = 'haus';
        title = `Adventskalender Haus (${countVal || 24})`;
      } else if (/kommode|schrank|regal|würfel|wuerfel|eckig/.test(low)) {
        presetKey = 'adventskalender-kommode';
        opts.style = 'kommode';
        title = `Advents-Kommode (${countVal || 24})`;
      } else {
        presetKey = 'adventskalender';
        opts.style = 'baum';
        title = `Adventskalender Baum (${countVal || 24})`;
      }
      if (countVal) opts.count = countVal;
      if (/stern/.test(low)) opts.handleStyle = 'star';
      else if (/schlitz|leiste|minimal/.test(low)) opts.handleStyle = 'slot';
      if (/offen|geöffnet|geoeffnet|ausgezogen/.test(low)) opts.openPct = 78;
      if (/ohne\s*zahlen/.test(low)) opts.showNumbers = false;
      if (cols[0]) opts.colFrame = cols[0];
      if (cols[1]) opts.colA = cols[1];
      if (cols[2]) opts.colB = cols[2];
      else if (cols[0] === 'gold') opts.colAcc = 'gold';
    } else if (/schublad|kommode|schrank|kleinteil/.test(low)) {
      presetKey = 'drawerchest';
      if (countVal) opts.count = countVal;
      if (cols[0]) opts.colFrame = cols[0];
      if (cols[1]) { opts.colA = cols[1]; opts.colB = cols[1]; }
      title = `Schubladen-Schrank (${opts.count || 12})`;
    } else if (/geschenk|box|schachtel|dose|deckel|kiste/.test(low)) {
      presetKey = 'giftbox';
      opts.shape = /rund|zylinder|kreis/.test(low) ? 'round' : 'square';
      if (sizeMm) opts.size = Math.max(65, Math.min(180, sizeMm));
      if (cols[0]) opts.colBox = cols[0];
      if (cols[1]) opts.colLid = cols[1];
      if (cols[2]) opts.colBow = cols[2];
      else if (cols[0] === 'gold' && cols[1]) { opts.colBox = 'pearl'; opts.colBow = cols[0]; opts.colLid = cols[1]; }
      title = `Geschenkbox ${opts.shape === 'round' ? 'Rund' : 'Quadrat'} ${opts.size || 108} mm`;
    } else if (/lichthaus|weihnachtsdorf|häuser|haus|häuschen|haeuschen|laterne/.test(low)) {
      presetKey = 'lighthaus';
      if (sizeMm) opts.w = Math.max(66, Math.min(140, sizeMm));
      if (cols[0]) opts.colWall = cols[0];
      if (cols[1]) opts.colRoof = cols[1];
      title = 'LED-Lichthaus';
    } else if (/adventskranz|kranz/.test(low)) {
      presetKey = 'adventskranz';
      if (customText) opts.text = customText.toUpperCase();
    } else if (/pflanz|blumen|topf|übertopf|uebertopf/.test(low)) {
      presetKey = 'planter';
    } else if (/organizer|sortier|fächer|faecher|ablage/.test(low)) {
      presetKey = 'organizer';
    } else if (/handy|smartphone|tablet|ständer|staender|halter/.test(low)) {
      presetKey = 'phonestand';
    } else if (/zahnrad|getriebe|ritzel/.test(low)) {
      presetKey = 'gear';
    } else if (/schlüssel|schluessel|anhänger|anhaenger|keychain/.test(low)) {
      presetKey = 'keychain';
      if (customText) opts.text = customText.toUpperCase();
      if (cols[0]) opts.colFrame = cols[0];
      if (cols[1]) opts.colAcc = cols[1];
    } else if (/name|schild|aufsteller|schrift|logo/.test(low)) {
      presetKey = 'namesign';
      if (customText) opts.text = customText.toUpperCase();
      if (cols[0]) opts.colAcc = cols[0];
    } else if (/untersetzer|coaster|tasse/.test(low)) {
      presetKey = 'coaster';
      if (customText) opts.text = customText.toUpperCase();
    } else if (/kabel|clip/.test(low)) {
      presetKey = 'cableclip';
    } else if (/schmuck|ring|schale/.test(low)) {
      presetKey = 'jewelry';
    } else if (/lithophan|foto|bild/.test(low)) {
      presetKey = 'lithophane';
    } else if (/vase/.test(low)) {
      presetKey = 'vase';
    } else if (/leuchte|lampe|teelicht|licht/.test(low)) {
      presetKey = 'lamp';
    } else if (/kelch|pokal|drehbank/.test(low)) {
      presetKey = 'lathe';
    } else if (/skulptur|möbius|moebius|kunst/.test(low)) {
      presetKey = 'skulptur';
    } else if (customText) {
      presetKey = 'namesign';
      opts.text = customText.toUpperCase();
    } else {
      showToast('Idee nicht erkannt — probiere z. B. „Adventskalender Haus 24“, „Geschenkbox rund 120mm“ oder „Lichthaus“');
      return;
    }

    loadPreset(presetKey, opts, title);

    // Apply requested colors / target millimeter size to non-assembly presets as well
    const isAssembly = state.objects.some((o) => !!o.assemblyType);
    if (!isAssembly) {
      if (cols[0] && state.objects[0]) state.objects[0].filament = cols[0];
      if (cols[1] && state.objects[1]) state.objects[1].filament = cols[1];
      if (sizeMm && sizeMm >= 20 && sizeMm <= 245 && state.objects[0]) {
        const d = E.getExactDimensions(state.objects[0]);
        const curMax = Math.max(d.w, d.d, d.h);
        if (curMax > 1) {
          const f = sizeMm / curMax;
          state.objects.forEach((o) => {
            o.scale = o.scale.map((s) => Number((s * f).toFixed(4)));
            o.pos = [Number((o.pos[0] * f).toFixed(1)), Number((o.pos[1] * f).toFixed(1)), Number((o.pos[2] * f).toFixed(1))];
          });
          viewport.autoFrame(state.objects);
        }
      }
      syncAll();
    }
  }

  /* ---------- Real 3D Boolean CSG (Subtract / Union / Intersect) & Plane Cut ---------- */
  function runCSG(op) {
    const selected = getSelectedObjects();
    let solids = [], cutters = [];

    if (op === 'subtract') {
      const selHoles = selected.filter((o) => o.isHole);
      const selSolids = selected.filter((o) => !o.isHole);
      if (selHoles.length && selSolids.length) {
        solids = selSolids; cutters = selHoles;
      } else if (selHoles.length && !selSolids.length) {
        // Subtract selected hole(s) from all visible non-hole scene objects!
        cutters = selHoles;
        solids = state.objects.filter((o) => !o.isHole && o.visible !== false);
      } else if (selected.length >= 2) {
        solids = [selected[0]]; cutters = selected.slice(1);
      } else {
        // Check if ANY hole exists in the scene
        const anyHoles = state.objects.filter((o) => o.isHole && o.visible !== false);
        const anySolids = state.objects.filter((o) => !o.isHole && o.visible !== false);
        if (anyHoles.length && anySolids.length) { solids = anySolids; cutters = anyHoles; }
      }
      if (!solids.length || !cutters.length) {
        showToast('Markiere ein Teil als „Loch (Schnitt)“ oder wähle 2 Teile (Shift+Klick)');
        return;
      }
      pushHistory();
      let cutCount = 0;
      const cutterSet = new Set(cutters.map((c) => c.id));
      for (const target of solids) {
        const tb = E.getObjectWorldBounds(target);
        let cur = target;
        let touched = false;
        for (const cut of cutters) {
          const cb = E.getObjectWorldBounds(cut);
          const overlaps = tb.min[0] <= cb.max[0] && tb.max[0] >= cb.min[0] && tb.min[1] <= cb.max[1] && tb.max[1] >= cb.min[1] && tb.min[2] <= cb.max[2] && tb.max[2] >= cb.min[2];
          if (!overlaps && solids.length > 1) continue;
          const res = E.runBooleanCSG(cur, cut, 'subtract');
          if (res && res.mesh && res.mesh.triCount > 0) {
            cur.mesh = res.mesh; cur.baseMesh = res.mesh; cur.pos = res.pos; cur.rot = [0, 0, 0]; cur.scale = [1, 1, 1];
            cur.kind = 'mesh-static'; cur.mods = { twist: 0, taper: 0, bend: 0, wave: 0 };
            touched = true;
          }
        }
        if (touched) cutCount++;
      }
      state.objects = state.objects.filter((o) => !cutterSet.has(o.id));
      state.selectedId = solids[0]?.id || state.objects[0]?.id || null;
      state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
      syncAll();
      showToast(cutCount ? `Boolean-Schnitt erfolgreich an ${cutCount} Objekt(en) ausgeführt` : 'Schnitt-Körper entfernt');
      return;
    }

    // Union or Intersect on 2+ selected parts
    if (selected.length < 2) { showToast('Bitte mindestens 2 Teile mit Shift + Klick auswählen'); return; }
    pushHistory();
    let acc = selected[0];
    for (let i = 1; i < selected.length; i++) {
      const res = E.runBooleanCSG(acc, selected[i], op);
      if (res && res.mesh && res.mesh.triCount > 0) {
        acc = {
          id: makeId('csg'), name: op === 'union' ? `${selected[0].name} vereint` : `Schnittmenge`,
          kind: 'mesh-static', params: {}, mods: { twist: 0, taper: 0, bend: 0, wave: 0 },
          filament: selected[0].filament, visible: true, isHole: false,
          pos: res.pos, rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: res.mesh, mesh: res.mesh,
        };
      }
    }
    const delSet = new Set(selected.map((s) => s.id));
    state.objects = state.objects.filter((o) => !delSet.has(o.id));
    state.objects.push(acc);
    selectObject(acc.id, false);
    showToast(op === 'union' ? 'Teile per 3D-Boolean vereint' : '3D-Schnittmenge berechnet');
  }

  function runPlaneCut(axis) {
    const obj = getPrimary();
    if (!obj) { showToast('Bitte ein Objekt zum Zerschneiden auswählen'); return; }
    pushHistory();
    const parts = E.planeCutObject(obj, axis);
    if (parts.length < 2) { showToast('Objekt konnte nicht geteilt werden'); return; }
    state.objects = state.objects.filter((o) => o.id !== obj.id);
    const created = parts.map((p, idx) => {
      const shift = idx === 0 ? -8 : 8;
      const pos = [...p.pos];
      if (axis === 'x') pos[0] += shift; else if (axis === 'y') pos[1] += shift; else pos[0] += shift * 1.6;
      const o = {
        id: makeId('cut'), name: `${obj.name} Teil ${idx + 1}`,
        kind: 'mesh-static', params: {}, mods: { twist: 0, taper: 0, bend: 0, wave: 0 },
        filament: obj.filament, visible: true, isHole: false,
        pos, rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: p.mesh, mesh: p.mesh,
      };
      // Set lower piece flat on bed Z=0
      const b = E.getObjectWorldBounds(o);
      o.pos[2] = Number((o.pos[2] - b.min[2]).toFixed(1));
      state.objects.push(o);
      return o;
    });
    state.selectedId = created[0].id;
    state.selectedIds = new Set(created.map((c) => c.id));
    syncAll();
    showToast(`Modell entlang ${axis.toUpperCase()}-Ebene in 2 druckbare Hälften geteilt`);
  }

  /* ---------- Interactive 2D Profile Lathe / Revolve Curve Editor ---------- */
  const latheCanvas = $('lathe-canvas');
  const latheCtx = latheCanvas.getContext('2d');
  const LATHE_PRESETS = {
    goblet: [[34, 0], [12, 18], [11, 56], [42, 92], [52, 136], [46, 152]],
    vase:   [[32, 0], [50, 42], [44, 96], [24, 134], [34, 156], [30, 164]],
    chess:  [[30, 0], [26, 22], [14, 62], [22, 96], [10, 118], [22, 146]],
    candle: [[38, 0], [18, 28], [26, 74], [14, 112], [32, 140], [30, 152]],
  };

  function drawLatheEditor() {
    const w = latheCanvas.width, h = latheCanvas.height, cx = w * 0.5;
    latheCtx.fillStyle = '#0c101a';
    latheCtx.fillRect(0, 0, w, h);
    // Symmetry axis
    latheCtx.strokeStyle = 'rgba(233,212,162,0.28)';
    latheCtx.setLineDash([4, 4]);
    latheCtx.beginPath(); latheCtx.moveTo(cx, 12); latheCtx.lineTo(cx, h - 18); latheCtx.stroke();
    latheCtx.setLineDash([]);

    const toPx = ([r, z]) => [cx + (r / 75) * (w * 0.42), h - 22 - (z / 170) * (h - 36)];
    const toMir = ([r, z]) => [cx - (r / 75) * (w * 0.42), h - 22 - (z / 170) * (h - 36)];

    // Filled silhouette preview
    latheCtx.fillStyle = 'rgba(233,212,162,0.16)';
    latheCtx.beginPath();
    state.lathePts.forEach((pt, i) => { const [x, y] = toPx(pt); if (i === 0) latheCtx.moveTo(x, y); else latheCtx.lineTo(x, y); });
    for (let i = state.lathePts.length - 1; i >= 0; i--) { const [x, y] = toMir(state.lathePts[i]); latheCtx.lineTo(x, y); }
    latheCtx.closePath(); latheCtx.fill();

    // Crisp right outline + left ghost
    latheCtx.strokeStyle = '#e9d4a2'; latheCtx.lineWidth = 2.2;
    latheCtx.beginPath();
    state.lathePts.forEach((pt, i) => { const [x, y] = toPx(pt); if (i === 0) latheCtx.moveTo(x, y); else latheCtx.lineTo(x, y); });
    latheCtx.stroke();

    // Control nodes
    state.lathePts.forEach((pt) => {
      const [x, y] = toPx(pt);
      latheCtx.fillStyle = '#f44a98';
      latheCtx.beginPath(); latheCtx.arc(x, y, 5.5, 0, Math.PI * 2); latheCtx.fill();
      latheCtx.strokeStyle = '#ffffff'; latheCtx.lineWidth = 1.6; latheCtx.stroke();
    });
  }

  (() => {
    let dragIdx = -1;
    const toPx = ([r, z]) => [latheCanvas.width * 0.5 + (r / 75) * (latheCanvas.width * 0.42), latheCanvas.height - 22 - (z / 170) * (latheCanvas.height - 36)];
    const getPos = (e) => {
      const rect = latheCanvas.getBoundingClientRect();
      return [((e.clientX - rect.left) / rect.width) * latheCanvas.width, ((e.clientY - rect.top) / rect.height) * latheCanvas.height];
    };
    latheCanvas.addEventListener('pointerdown', (e) => {
      const [mx, my] = getPos(e);
      dragIdx = state.lathePts.findIndex((pt) => { const [px, py] = toPx(pt); return Math.hypot(mx - px, my - py) < 16; });
      if (dragIdx >= 0) latheCanvas.setPointerCapture(e.pointerId);
    });
    latheCanvas.addEventListener('pointermove', (e) => {
      if (dragIdx < 0) return;
      const [mx, my] = getPos(e);
      const r = Math.max(5, Math.min(72, ((mx - latheCanvas.width * 0.5) / (latheCanvas.width * 0.42)) * 75));
      const z = Math.max(0, Math.min(168, ((latheCanvas.height - 22 - my) / (latheCanvas.height - 36)) * 170));
      state.lathePts[dragIdx] = [Math.round(r), dragIdx === 0 ? 0 : Math.round(z)];
      drawLatheEditor();
      // Live-morph selected lathe object if active!
      const sel = getPrimary();
      if (sel && sel.kind === 'lathe') {
        sel.params.points = state.lathePts.map((p) => [...p]);
        rebuildObject(sel, true);
        syncStats();
      }
    });
    latheCanvas.addEventListener('pointerup', () => { dragIdx = -1; });
  })();

  $('lathe-preset').addEventListener('change', (e) => {
    const pts = LATHE_PRESETS[e.target.value];
    if (!pts) return;
    state.lathePts = pts.map((p) => [...p]);
    drawLatheEditor();
    const sel = getPrimary();
    if (sel && sel.kind === 'lathe') {
      pushHistory();
      sel.params.points = state.lathePts.map((p) => [...p]);
      rebuildObject(sel, true);
      syncAll();
    }
  });

  $('btn-lathe-add').addEventListener('click', () => {
    pushHistory();
    const params = { points: state.lathePts.map((p) => [...p]), wall: 3.4 };
    const baseMesh = E.createRawMeshByKind('lathe', params);
    const obj = {
      id: makeId('lathe'), name: 'Drehbank-Skulptur', kind: 'lathe', params,
      mods: { twist: 0, taper: 0, bend: 0, wave: 0 }, filament: 'gold',
      visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
      extraGrid: null, baseMesh, mesh: baseMesh,
    };
    state.objects.push(obj);
    selectObject(obj.id, false);
    viewport.autoFrame(state.objects);
    viewport.renderFrame();
    showToast('2D-Kurve um 360° in 3D gedreht');
  });
  drawLatheEditor();

  /* ---------- Freehand Sketchpad → 3D Object / Cookie Cutter / Relief ---------- */
  const sketchCanvas = $('sketch-canvas');
  const sketchCtx = sketchCanvas.getContext('2d');
  let sketchErasing = false, sketchInk = false;
  function clearSketch() {
    sketchCtx.fillStyle = '#000'; sketchCtx.fillRect(0, 0, sketchCanvas.width, sketchCanvas.height);
    sketchInk = false;
  }
  clearSketch();
  (() => {
    let draw = false, lx = 0, ly = 0;
    const pt = (e) => { const r = sketchCanvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * sketchCanvas.width, ((e.clientY - r.top) / r.height) * sketchCanvas.height]; };
    sketchCanvas.addEventListener('pointerdown', (e) => {
      sketchCanvas.setPointerCapture(e.pointerId); draw = true; [lx, ly] = pt(e);
      sketchCtx.fillStyle = sketchErasing ? '#000' : '#fff';
      sketchCtx.beginPath(); sketchCtx.arc(lx, ly, 6, 0, Math.PI * 2); sketchCtx.fill();
      if (!sketchErasing) sketchInk = true;
    });
    sketchCanvas.addEventListener('pointermove', (e) => {
      if (!draw) return; const [x, y] = pt(e);
      sketchCtx.strokeStyle = sketchErasing ? '#000' : '#fff'; sketchCtx.lineWidth = 12; sketchCtx.lineCap = 'round';
      sketchCtx.beginPath(); sketchCtx.moveTo(lx, ly); sketchCtx.lineTo(x, y); sketchCtx.stroke();
      lx = x; ly = y; if (!sketchErasing) sketchInk = true;
    });
    sketchCanvas.addEventListener('pointerup', () => { draw = false; });
  })();

  $('btn-sketch-erase').addEventListener('click', (e) => { sketchErasing = !sketchErasing; e.currentTarget.classList.toggle('btn--active', sketchErasing); });
  $('btn-sketch-clear').addEventListener('click', clearSketch);

  function cropSketchToGrid(srcCanvas, res = 60) {
    const w = srcCanvas.width, h = srcCanvas.height;
    const img = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (img[(y * w + x) * 4] > 40) {
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    if (maxX <= minX || maxY <= minY) return E.rasterizeImageToGrid(srcCanvas, res);
    const pad = 6, sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad);
    const sw = Math.min(w - sx, maxX - minX + pad * 2), sh = Math.min(h - sy, maxY - minY + pad * 2);
    const side = Math.max(sw, sh), crop = document.createElement('canvas');
    crop.width = side; crop.height = side;
    const cctx = crop.getContext('2d'); cctx.fillStyle = '#000'; cctx.fillRect(0, 0, side, side);
    cctx.drawImage(srcCanvas, sx, sy, sw, sh, (side - sw) * 0.5, (side - sh) * 0.5, sw, sh);
    return E.rasterizeImageToGrid(crop, res);
  }

  $('btn-sketch-to-3d').addEventListener('click', () => {
    if (!sketchInk) { showToast('Bitte zuerst auf die schwarze Zeichenfläche malen'); return; }
    const grid = cropSketchToGrid(sketchCanvas, 58);
    const mode = $('sketch-mode').value || 'silhouette';
    const params = { sizeMm: 78, baseH: 2.2, depthH: mode === 'cutter' ? 16 : 8, mode, threshold: 0.28, invert: false };
    pushHistory();
    const baseMesh = E.createRawMeshByKind('heightmap', params, grid);
    const obj = {
      id: makeId('sketch'), name: mode === 'cutter' ? '3D-Keksausstecher' : (mode === 'relief' ? '3D-Skizze Relief' : '3D-Skizze'),
      kind: 'heightmap', params, mods: { twist: 0, taper: 0, bend: 0, wave: 0 }, filament: mode === 'cutter' ? 'magenta' : 'gold',
      visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: grid, baseMesh, mesh: baseMesh,
    };
    state.objects.push(obj); selectObject(obj.id, false);
    showToast(`${obj.name} erstellt`);
  });

  /* ---------- 12 Trademark-Free Motifs & Graphic Upload ---------- */
  const motifGrid = $('motif-grid');
  E.SAFE_MOTIFS.forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'motif-btn';
    b.innerHTML = `<svg viewBox="0 0 100 100">${m.svg}</svg><span>${m.label}</span>`;
    b.addEventListener('click', async () => {
      const grid = await E.loadSvgStringToGrid(m.svg, 54);
      const mode = $('graphic-mode').value || 'relief';
      const params = { sizeMm: 76, baseH: 2.0, depthH: mode === 'cutter' ? 16 : 5, mode, threshold: 0.35, invert: false };
      pushHistory();
      const baseMesh = E.createRawMeshByKind('heightmap', params, grid);
      const obj = {
        id: makeId('motif'), name: mode === 'cutter' ? `Ausstecher: ${m.label}` : `Motiv: ${m.label}`,
        kind: 'heightmap', params, mods: { twist: 0, taper: 0, bend: 0, wave: 0 }, filament: 'gold',
        visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: grid, baseMesh, mesh: baseMesh,
      };
      state.objects.push(obj); selectObject(obj.id, false);
      showToast(`Markenfreies Motiv „${m.label}“ als 3D eingefügt`);
    });
    motifGrid.appendChild(b);
  });

  function setUploadedImg(imgEl, label) {
    state.uploadedGrid = E.rasterizeImageToGrid(imgEl, 58);
    state.uploadedName = label;
    const prev = $('upload-preview'); prev.src = imgEl.src; prev.classList.add('is-visible');
  }

  $('input-graphic-file').addEventListener('change', (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const al = $('graphic-tm-alert');
    const blocked = findBlockedBrand(f.name);
    if (blocked) { al.textContent = `Markenschutz: „${blocked}“ ist geschützt. Bitte nur eigene Motive verwenden.`; al.classList.add('is-visible'); e.target.value = ''; return; }
    al.classList.remove('is-visible');
    const img = new Image();
    img.onload = () => { setUploadedImg(img, f.name.replace(/\.[^.]+$/, '')); showToast(`Grafik „${f.name}“ geladen`); };
    img.src = URL.createObjectURL(f);
  });

  $('btn-demo-graphic').addEventListener('click', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#000"/><circle cx="60" cy="60" r="46" fill="none" stroke="#fff" stroke-width="6"/><polygon points="60,18 71,45 100,47 78,65 85,94 60,78 35,94 42,65 20,47 49,45" fill="#fff"/></svg>`;
    const img = new Image();
    img.onload = () => { setUploadedImg(img, 'Atelier-Wappen'); $('chk-tm-ok').checked = true; $('graphic-tm-alert').classList.remove('is-visible'); showToast('Demo-Wappen bereit'); };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

  $('btn-insert-graphic').addEventListener('click', () => {
    const al = $('graphic-tm-alert');
    if (!state.uploadedGrid) { al.textContent = 'Bitte zuerst ein Bild hochladen oder „Demo-Wappen“ klicken.'; al.classList.add('is-visible'); return; }
    if (!$('chk-tm-ok').checked) { al.textContent = 'Bitte das Rechte-Häkchen bestätigen.'; al.classList.add('is-visible'); return; }
    al.classList.remove('is-visible');
    const mode = $('graphic-mode').value || 'relief';
    const params = { sizeMm: 76, baseH: 2.2, depthH: mode === 'cutter' ? 16 : 5, mode, threshold: 0.36, invert: false };
    pushHistory();
    const baseMesh = E.createRawMeshByKind('heightmap', params, state.uploadedGrid);
    const obj = {
      id: makeId('gfx'), name: `3D-Grafik: ${state.uploadedName}`, kind: 'heightmap', params,
      mods: { twist: 0, taper: 0, bend: 0, wave: 0 }, filament: mode === 'lithophane' ? 'pure' : 'gold',
      visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: state.uploadedGrid, baseMesh, mesh: baseMesh,
    };
    state.objects.push(obj); selectObject(obj.id, false);
    showToast('Grafik als echtes 3D-Druckteil eingefügt');
  });

  /* ---------- Real 5-Font 3D Typography ---------- */
  $('text-size').addEventListener('input', (e) => { $('text-size-v').textContent = `${e.target.value} mm`; });
  $('text-depth').addEventListener('input', (e) => { $('text-depth-v').textContent = `${Number(e.target.value).toFixed(1)} mm`; });
  $('text-arc').addEventListener('input', (e) => { const v = Number(e.target.value); $('text-arc-v').textContent = v < 20 ? 'Gerade' : `R = ${v} mm`; });

  $('btn-add-text').addEventListener('click', () => {
    const raw = ($('text-val').value || '').trim();
    const al = $('text-tm-alert');
    if (!raw) { showToast('Bitte Text eingeben'); return; }
    const blocked = findBlockedBrand(raw);
    if (blocked) { al.textContent = `Markenschutz: „${blocked}“ blockiert.`; al.classList.add('is-visible'); return; }
    al.classList.remove('is-visible');
    const arc = Number($('text-arc').value) || 0;
    const params = {
      text: raw, font: $('text-font').value || 'sans',
      size: Number($('text-size').value) || 18, depth: Number($('text-depth').value) || 5,
      arcRadius: arc >= 20 ? arc : 0, standing: $('text-standing').checked,
    };
    pushHistory();
    const baseMesh = E.createRawMeshByKind('text', params);
    const obj = {
      id: makeId('text'), name: `3D-Text „${raw.slice(0, 14)}“`, kind: 'text', params,
      mods: { twist: 0, taper: 0, bend: 0, wave: 0 }, filament: 'gold',
      visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh, mesh: baseMesh,
    };
    state.objects.push(obj); selectObject(obj.id, false);
    showToast(`3D-Typografie „${raw}“ erstellt`);
  });

  /* ---------- Real .STL / .OBJ / .j3d.json 3D Importer ---------- */
  $('input-import-3d').addEventListener('change', async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const ext = f.name.toLowerCase().split('.').pop();
    try {
      if (ext === 'json' || ext === 'j3d') {
        loadProjectJson(f);
      } else if (ext === 'stl' || ext === 'obj') {
        let mesh = null;
        if (ext === 'stl') mesh = E.parseSTLBuffer(await f.arrayBuffer());
        else mesh = E.parseOBJText(await f.text());
        if (!mesh || !mesh.triCount) throw new Error('Leere 3D-Datei');
        pushHistory();
        const obj = {
          id: makeId('imp'), name: f.name.replace(/\.[^.]+$/, ''), kind: 'mesh-static', params: {},
          mods: { twist: 0, taper: 0, bend: 0, wave: 0 }, filament: 'silver',
          visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: mesh, mesh,
        };
        state.objects.push(obj); selectObject(obj.id, false); viewport.autoFrame(state.objects);
        showToast(`3D-Modell „${f.name}“ importiert (${mesh.triCount} Dreiecke)`);
      }
    } catch (err) {
      console.error(err);
      showToast('Datei konnte nicht importiert werden');
    }
    e.target.value = '';
  });

  /* ---------- 12 Spherical Material Orbs ---------- */
  const orbGrid = $('orb-grid');
  Object.values(E.FILAMENTS).forEach((fil) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'orb'; btn.dataset.fil = fil.id;
    btn.title = `${fil.name} (${fil.temp} °C)`;
    btn.style.background = fil.finish === 'glass'
      ? `radial-gradient(circle at 32% 28%, #ffffff, ${fil.hex} 58%, #6cb2df 100%)`
      : `radial-gradient(circle at 32% 28%, #ffffffcc, ${fil.hex} 48%, ${fil.hex} 100%)`;
    btn.addEventListener('click', () => {
      const targets = getSelectedObjects(); if (!targets.length) return;
      pushHistory();
      targets.forEach((o) => { o.filament = fil.id; });
      syncAll();
    });
    orbGrid.appendChild(btn);
  });

  /* ---------- Dynamic Form Parameter Sliders for ALL 30+ Kinds ---------- */
  function renderParams(obj) {
    const sec = $('sec-params'), slot = $('params-slot');
    slot.innerHTML = '';
    if (!obj || obj.kind === 'mesh-static') { sec.style.display = 'none'; return; }
    sec.style.display = ''; $('insp-kind-tag').textContent = obj.kind.toUpperCase();

    const addSlider = (label, key, min, max, step, unit = 'mm', fmt = null) => {
      const val = obj.params[key] ?? min;
      const row = document.createElement('div'); row.className = 'slider-row';
      const head = document.createElement('div'); head.className = 'slider-head';
      const sL = document.createElement('span'); sL.textContent = label;
      const sV = document.createElement('span'); sV.className = 'slider-val'; sV.textContent = fmt ? fmt(val) : `${val} ${unit}`;
      head.append(sL, sV);
      const inp = document.createElement('input'); inp.type = 'range'; inp.className = 'range';
      inp.min = min; inp.max = max; inp.step = step; inp.value = val;
      inp.addEventListener('pointerdown', () => pushHistory());
      inp.addEventListener('input', () => {
        obj.params[key] = Number(inp.value);
        sV.textContent = fmt ? fmt(obj.params[key]) : `${obj.params[key]} ${unit}`;
        rebuildObject(obj, true);
        syncInspectorNumbers(); syncStats(); viewport.renderFrame();
      });
      row.append(head, inp); slot.appendChild(row);
    };

    const addSelect = (label, key, opts) => {
      const row = document.createElement('div'); row.className = 'slider-row';
      row.innerHTML = `<div class="slider-head"><span>${label}</span></div>`;
      const sel = document.createElement('select'); sel.className = 'select'; sel.style.height = '30px';
      opts.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; if (obj.params[key] === v) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', () => { pushHistory(); obj.params[key] = sel.value; rebuildObject(obj, true); syncAll(); });
      row.appendChild(sel); slot.appendChild(row);
    };

    const addCheck = (label, key) => {
      const w = document.createElement('label'); w.className = 'check';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!obj.params[key];
      cb.addEventListener('change', () => { pushHistory(); obj.params[key] = cb.checked; rebuildObject(obj, true); syncAll(); });
      const sp = document.createElement('span'); sp.textContent = label;
      w.append(cb, sp); slot.appendChild(w);
    };

    switch (obj.kind) {
      case 'planter':
        addSelect('Oberflächen-Muster', 'pattern', [['twist', 'Spiral-Rippen'], ['ribbed', 'Vertikal-Rippen'], ['diamond', 'Diamant-Facetten'], ['wave', 'Organische Welle']]);
        addSlider('Durchmesser', 'diameter', 65, 220, 2); addSlider('Höhe', 'h', 55, 220, 2); addSlider('Rippen', 'flutes', 8, 36, 2, 'Stk'); break;
      case 'organizer':
        addSlider('Breite', 'w', 50, 230, 2); addSlider('Tiefe', 'd', 45, 220, 2); addSlider('Höhe', 'h', 18, 120, 2);
        addSlider('Spalten (X)', 'cols', 1, 5, 1, 'Fächer'); addSlider('Reihen (Y)', 'rows', 1, 4, 1, 'Fächer'); break;
      case 'phonestand':
        addSlider('Breite', 'w', 56, 160, 2); addSlider('Höhe', 'h', 70, 180, 2); addSlider('Neigungswinkel', 'angle', 50, 78, 1, '°'); break;
      case 'gear':
        addSlider('Zähnezahl', 'teeth', 8, 44, 1, 'Z'); addSlider('Modul (Größe)', 'module', 1.6, 5.5, 0.2); addSlider('Dicke', 'h', 4, 40, 1); addSlider('Achs-Bohrung Ø', 'bore', 0, 36, 1); break;
      case 'cableclip':
        addSlider('Kabel-Slots', 'slots', 2, 7, 1, 'Stk'); addSlider('Kabel-Ø', 'cableD', 3.2, 9.5, 0.2); break;
      case 'coaster':
        addSelect('Form', 'shape', [['hex', 'Sechseck'], ['round', 'Rund'], ['square', 'Quadrat']]); addSlider('Durchmesser', 'diameter', 75, 140, 2); break;
      case 'jewelry':
        addSlider('Schalen-Ø', 'diameter', 80, 210, 2); addSlider('Ring-Kegel Höhe', 'coneH', 40, 130, 2); break;
      case 'lithostand':
        addSlider('Breite', 'width', 80, 210, 2); addSlider('Höhe', 'h', 60, 170, 2); addSlider('Bogen-Winkel', 'curve', 20, 110, 5, '°'); break;
      case 'lathe':
        addSlider('Wandstärke (0 = massiv)', 'wall', 0, 8, 0.4); break;
      case 'vase':
        addSelect('Silhouette', 'shape', [['tulip', 'Tulpe'], ['amphora', 'Amphore'], ['hourglass', 'Sanduhr'], ['chalice', 'Kelch'], ['column', 'Säule']]);
        addSlider('Höhe', 'h', 70, 235, 5); addSlider('Radius', 'radius', 24, 92, 2); addSlider('Rippen', 'flutes', 0, 36, 1, 'Stk'); addSlider('Verdrehung', 'twist', 0, 270, 5, '°'); break;
      case 'wreath':
        addSelect('Kranz-Stil', 'style', [['spiral', 'Spiral-Skulptur'], ['wave', 'Welle'], ['crystal', 'Kristall'], ['classic', 'Glatt'], ['bar', 'Balken']]);
        addSlider('Außen-Ø', 'diameter', 150, 250, 2); addSlider('Ringbreite', 'ringWidth', 28, 70, 2); addSlider('Höhe', 'height', 16, 52, 1); break;
      case 'lamp':
        addSelect('Muster', 'pattern', [['pleat', 'Plissee'], ['diamond', 'Diamant'], ['lithophane', 'Lithophan']]); addSlider('Höhe', 'h', 70, 210, 5); addSlider('Radius', 'radius', 30, 80, 2); break;
      case 'plaque':
        addSelect('Form', 'shape', [['rounded', 'Abgerundet'], ['oval', 'Oval'], ['hex', 'Sechseck'], ['heart', 'Herz'], ['shield', 'Wappen']]);
        addSlider('Breite', 'w', 45, 220, 2); addSlider('Tiefe', 'd', 20, 130, 2); addCheck('Schlüsselring-Öse', 'keyring'); break;
      case 'text': {
        const ti = document.createElement('input'); ti.type = 'text'; ti.className = 'input'; ti.value = obj.params.text || ''; ti.maxLength = 26;
        ti.addEventListener('change', () => {
          const b = findBlockedBrand(ti.value);
          if (b) { showToast(`Markenschutz: „${b}“ blockiert`); ti.value = obj.params.text || ''; return; }
          pushHistory(); obj.params.text = ti.value || 'JENNY'; obj.name = `3D-Text „${obj.params.text.slice(0, 14)}“`; rebuildObject(obj, true); syncAll();
        });
        slot.appendChild(ti);
        addSelect('Schriftart', 'font', [['sans', 'Modern Sans'], ['serif', 'Elegant Serif'], ['display', 'Heavy Display'], ['script', 'Italic Script'], ['mono', 'Tech Mono']]);
        addSlider('Schrifthöhe', 'size', 8, 44, 1); addSlider('Tiefe', 'depth', 1.6, 22, 0.4);
        addSlider('Bogen-Radius', 'arcRadius', 0, 150, 5, 'mm', (v) => (v < 20 ? 'Gerade' : `R = ${v} mm`));
        addCheck('Stehender Aufsteller mit Sockel', 'standing'); break;
      }
      case 'box': addSlider('Breite', 'w', 10, 220, 1); addSlider('Tiefe', 'd', 10, 220, 1); addSlider('Höhe', 'h', 4, 220, 1); addCheck('Ausgehöhlt (Box)', 'hollow'); break;
      case 'roundedbox': addSlider('Breite', 'w', 12, 220, 1); addSlider('Tiefe', 'd', 12, 220, 1); addSlider('Höhe', 'h', 4, 180, 1); addSlider('Radius', 'radius', 2, 32, 1); break;
      case 'cylinder': addSlider('Ø Unten', 'diameter', 8, 220, 1); addSlider('Ø Oben', 'topDiameter', 4, 220, 1); addSlider('Höhe', 'h', 4, 220, 1); addCheck('Ausgehöhlt (Topf)', 'hollow'); break;
      case 'tube': addSlider('Außen-Ø', 'diameter', 12, 220, 1); addSlider('Wandstärke', 'wall', 1.6, 20, 0.2); addSlider('Höhe', 'h', 4, 220, 1); break;
      case 'cup': addSlider('Innen-Ø', 'innerD', 18, 72, 0.5); addSlider('Wand', 'wall', 2.4, 10, 0.2); addSlider('Höhe', 'h', 8, 45, 1); break;
      case 'hex': addSlider('Durchmesser', 'diameter', 12, 220, 1); addSlider('Höhe', 'h', 4, 180, 1); addSlider('Ecken', 'sides', 3, 12, 1, 'Ecken'); break;
      case 'star': addSlider('Durchmesser', 'diameter', 14, 180, 1); addSlider('Zacken', 'points', 4, 12, 1, 'Z'); addSlider('Höhe', 'h', 3, 45, 0.5); break;
      case 'drawer-unit':
        addSelect('Griff-Art', 'handleStyle', [['knob', 'Gedrehter Knauf'], ['star', '3D-Stern'], ['slot', 'Griff-Leiste']]);
        addSlider('Breite', 'w', 22, 95, 1); addSlider('Tiefe', 'd', 26, 110, 1); addSlider('Höhe', 'h', 20, 75, 1); addSlider('Wand', 'wall', 1.6, 5, 0.2); break;
      case 'cubby-unit':
        addSlider('Breite', 'w', 26, 105, 1); addSlider('Tiefe', 'd', 28, 120, 1); addSlider('Höhe', 'h', 24, 85, 1); addSlider('Wand', 'wall', 1.8, 6, 0.2); break;
      case 'roof-gable':
        addSlider('Breite', 'w', 60, 230, 2); addSlider('Tiefe', 'd', 36, 140, 2); addSlider('Dachhöhe', 'h', 20, 110, 2); addSlider('Überstand', 'overhang', 0, 22, 1); break;
      case 'knob':
        addSlider('Durchmesser', 'diameter', 8, 32, 1); addSlider('Höhe', 'h', 6, 26, 1); break;
      case 'dovetail':
        addSlider('Breite', 'w', 14, 54, 1); addSlider('Tiefe', 'd', 10, 34, 1); addSlider('Höhe', 'h', 4, 26, 1); break;
      case 'window-arch':
        addSlider('Breite', 'w', 12, 60, 1); addSlider('Tiefe', 'd', 8, 40, 1); addSlider('Höhe', 'h', 16, 72, 1); break;
      case 'heightmap':
        addSelect('3D-Modus', 'mode', [['relief', '3D-Relief'], ['silhouette', 'Ausstanzung'], ['cutter', 'Keksausstecher'], ['lithophane', 'Lithophan']]);
        addSlider('Größe', 'sizeMm', 25, 190, 2); addSlider('Tiefe / Klinge', 'depthH', 1.6, 22, 0.4); break;
      default:
        if ('diameter' in obj.params) addSlider('Durchmesser', 'diameter', 10, 200, 1);
        if ('h' in obj.params) addSlider('Höhe', 'h', 4, 200, 1);
        if ('size' in obj.params) addSlider('Größe', 'size', 16, 180, 1);
    }
  }

  /* ---------- Live Complex Assembly Configurator (Adventskalender / GiftBox / LightHouse) ---------- */
  function rebuildAssembly(asmType, patch, isLiveInput = false, doReframe = false) {
    const asmObjs = state.objects.filter((o) => o.assemblyType === asmType);
    if (!asmObjs.length) return;
    const extras = state.objects.filter((o) => o.assemblyType !== asmType);
    const activeRole = getPrimary()?.assemblyRole || asmObjs[0].assemblyRole;
    const roleCols = {};
    asmObjs.forEach((o) => { if (o.assemblyRole) roleCols[o.assemblyRole] = o.filament; });

    const curCfg = { ...(asmObjs[0].assemblyCfg || {}), ...patch };
    let newParts = [];
    if (asmType === 'adventskalender') {
      const opts = {
        ...curCfg,
        colFrame: roleCols.frame,
        colA: roleCols.drawersA,
        colB: roleCols.drawersB,
        colAcc: roleCols.accents,
        colRoof: roleCols.topper,
      };
      newParts = E.buildAdventskalenderAssembly(opts);
    } else if (asmType === 'giftbox') {
      const opts = { ...curCfg, colBox: roleCols.base, colLid: roleCols.lid, colBow: roleCols.bow };
      newParts = E.buildGiftBoxAssembly(opts);
    } else if (asmType === 'lighthaus') {
      const opts = { ...curCfg, colWall: roleCols.walls, colRoof: roleCols.roof, colBase: roleCols.base };
      newParts = E.buildLightHouseAssembly(opts);
    }
    if (!newParts.length) return;

    state.exploded = false;
    $('btn-cad-explode')?.classList.remove('btn--active');
    state.objects = [...newParts, ...extras];
    const match = newParts.find((p) => p.assemblyRole === activeRole) || newParts[0];
    state.selectedId = match.id;
    state.selectedIds = new Set([match.id]);

    if (doReframe) viewport.autoFrame(state.objects);
    if (isLiveInput) {
      syncInspectorNumbers();
      renderTree();
      syncStats();
      viewport.renderFrame();
    } else {
      lastAsmSig = '';
      syncAll();
    }
  }

  function renderAssemblyConfigurator() {
    const sec = $('sec-assembly');
    const slot = $('asm-slot');
    if (!sec || !slot) return;
    const anchor = state.objects.find((o) => o.assemblyType && o.assemblyCfg);
    if (!anchor) {
      sec.style.display = 'none';
      lastAsmSig = '';
      return;
    }
    sec.style.display = 'flex';
    const type = anchor.assemblyType;
    const cfg = anchor.assemblyCfg;
    const sig = type === 'adventskalender'
      ? `${type}:${cfg.style}:${cfg.count}:${cfg.handleStyle}:${cfg.showNumbers ? 1 : 0}`
      : type === 'giftbox'
        ? `${type}:${cfg.shape}`
        : `${type}`;

    if (sig === lastAsmSig && slot.childElementCount > 0) return;
    lastAsmSig = sig;
    slot.innerHTML = '';

    const addAsmSelect = (label, key, opts, reframe = true) => {
      const row = document.createElement('div'); row.className = 'slider-row';
      row.innerHTML = `<div class="slider-head"><span>${label}</span></div>`;
      const sel = document.createElement('select'); sel.className = 'select'; sel.style.height = '30px';
      sel.dataset.asmKey = key;
      opts.forEach(([v, t]) => {
        const o = document.createElement('option'); o.value = String(v); o.textContent = t;
        if (String(cfg[key]) === String(v)) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        pushHistory();
        const raw = sel.value;
        const val = /^\d+$/.test(raw) ? Number(raw) : raw;
        const patch = { [key]: val };
        // Auto-adjust sensible cell size when switching 24 / 12 / 4 drawers so it always fits X2D!
        if (key === 'count') patch.cellSize = val === 24 ? 29 : val === 12 ? 38 : 52;
        if (type === 'adventskalender' && key === 'style') {
          const pKey = val === 'haus' ? 'adventskalender-haus' : val === 'kommode' ? 'adventskalender-kommode' : 'adventskalender';
          state.activePreset = pKey;
          $('proj-title').value = PRESET_TITLES[pKey] || 'Adventskalender';
          document.querySelectorAll('.prod-card').forEach((c) => c.classList.toggle('is-active', c.dataset.preset === pKey));
        }
        rebuildAssembly(type, patch, false, reframe);
      });
      row.appendChild(sel); slot.appendChild(row);
    };

    const addAsmSlider = (label, key, min, max, step, unit = 'mm') => {
      const val = cfg[key] ?? min;
      const row = document.createElement('div'); row.className = 'slider-row';
      const head = document.createElement('div'); head.className = 'slider-head';
      const sL = document.createElement('span'); sL.textContent = label;
      const sV = document.createElement('span'); sV.className = 'slider-val'; sV.textContent = `${val} ${unit}`;
      head.append(sL, sV);
      const inp = document.createElement('input'); inp.type = 'range'; inp.className = 'range';
      inp.dataset.asmKey = key;
      inp.min = min; inp.max = max; inp.step = step; inp.value = val;
      inp.addEventListener('pointerdown', () => pushHistory());
      inp.addEventListener('input', () => {
        const nv = Number(inp.value);
        sV.textContent = `${nv} ${unit}`;
        rebuildAssembly(type, { [key]: nv }, true, false);
      });
      row.append(head, inp); slot.appendChild(row);
    };

    const addAsmCheck = (label, key) => {
      const w = document.createElement('label'); w.className = 'check';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!cfg[key];
      cb.dataset.asmKey = key;
      cb.addEventListener('change', () => { pushHistory(); rebuildAssembly(type, { [key]: cb.checked }, false, false); });
      const sp = document.createElement('span'); sp.textContent = label;
      w.append(cb, sp); slot.appendChild(w);
    };

    const addFlatBtn = () => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn--xs btn--gold btn--full';
      btn.id = 'btn-asm-flat';
      btn.textContent = 'Alle Teile flach für X2D trennen';
      btn.addEventListener('click', () => {
        pushHistory();
        if (type === 'adventskalender') rebuildAssembly(type, { openPct: 0 }, false, false);
        if (type === 'giftbox') rebuildAssembly(type, { lidLift: 0 }, false, false);
        E.autoArrangeOnBed(state.objects, 10);
        viewport.autoFrame(state.objects);
        syncAll();
        showToast('Baugruppe flach aufs Bambu Lab X2D Druckbett getrennt');
      });
      slot.appendChild(btn);
    };

    if (type === 'adventskalender') {
      $('asm-title').textContent = cfg.showNumbers ? 'Adventskalender-Baukasten' : 'Schubladen-Schrank';
      $('asm-badge').textContent = `${cfg.count} Fächer`;
      addAsmSelect('Kalender-Form', 'style', [['baum', 'Tannenbaum (+ 3D-Stern)'], ['haus', 'Weihnachtshaus (+ Dach)'], ['kommode', 'Kommode / Schrank']], true);
      addAsmSelect('Anzahl Fächer', 'count', [[24, '24 Schubladen (Klassisch)'], [12, '12 Schubladen (Halb)'], [4, '4 Schubladen (Advent)']], true);
      addAsmSelect('Griff-Design', 'handleStyle', [['knob', 'Gedrehter Knauf'], ['star', '3D-Stern-Griff'], ['slot', 'Moderne Griff-Leiste']], false);
      addAsmSlider('Schubladen öffnen (Vorschau)', 'openPct', 0, 100, 2, '%');
      addAsmSlider('Fach-Größe', 'cellSize', 24, 52, 1, 'mm');
      addAsmSlider('Tiefe', 'depth', 34, 72, 2, 'mm');
      addAsmCheck('Erhabene 3D-Zahlen (1–24)', 'showNumbers');
      addFlatBtn();
    } else if (type === 'giftbox') {
      $('asm-title').textContent = 'Geschenkbox-Baukasten';
      $('asm-badge').textContent = 'Deckel +0,7mm';
      addAsmSelect('Box-Form', 'shape', [['square', 'Quadratisch'], ['round', 'Rund (Zylinder)']], true);
      addAsmSlider('Deckel abheben (Vorschau)', 'lidLift', 0, 70, 2, 'mm');
      addAsmSlider('Breite / Ø', 'size', 65, 160, 2, 'mm');
      addAsmSlider('Box-Höhe', 'h', 45, 115, 2, 'mm');
      addFlatBtn();
    } else if (type === 'lighthaus') {
      $('asm-title').textContent = 'LED-Lichthaus Baukasten';
      $('asm-badge').textContent = 'Ø40 Teelicht';
      addAsmSlider('Haus-Breite', 'w', 66, 130, 2, 'mm');
      addAsmSlider('Haus-Tiefe', 'd', 60, 115, 2, 'mm');
      addAsmSlider('Wandhöhe', 'wallH', 70, 145, 2, 'mm');
      addAsmSlider('Dachhöhe', 'roofH', 34, 80, 2, 'mm');
      addFlatBtn();
    }
  }

  /* ---------- Inspector & Stats Sync ---------- */
  function syncInspectorNumbers() {
    const obj = getPrimary(); if (!obj) return;
    const d = E.getExactDimensions(obj);
    if (document.activeElement !== $('dim-w')) $('dim-w').value = d.w;
    if (document.activeElement !== $('dim-d')) $('dim-d').value = d.d;
    if (document.activeElement !== $('dim-h')) $('dim-h').value = d.h;
    if (document.activeElement !== $('pos-x')) $('pos-x').value = Number(obj.pos[0].toFixed(1));
    if (document.activeElement !== $('pos-y')) $('pos-y').value = Number(obj.pos[1].toFixed(1));
    if (document.activeElement !== $('pos-z')) $('pos-z').value = Number(obj.pos[2].toFixed(1));
    if (document.activeElement !== $('rot-x')) $('rot-x').value = Math.round(obj.rot[0]);
    if (document.activeElement !== $('rot-y')) $('rot-y').value = Math.round(obj.rot[1]);
    if (document.activeElement !== $('rot-z')) $('rot-z').value = Math.round(obj.rot[2]);
  }

  function syncStats() {
    const st = E.computeSceneStats(state.objects, state.layerHeight);
    viewport.setObjects(state.objects, state.selectedId, !st.fitsX2D, state.selectedIds);
    const dimStr = `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm`;
    $('kpi-dims').textContent = dimStr;
    $('kpi-weight').textContent = `${st.grams} g · ${(st.minutes / 60).toFixed(1).replace('.', ',')} h`;
    $('kpi-tris').textContent = `${st.colors.length} F · ${(st.tris / 1000).toFixed(1)}k`;
    $('kpi-price').textContent = `ab ${st.price} €`;

    const fb = $('x2d-fit-banner');
    fb.classList.toggle('is-over', !st.fitsX2D);
    fb.textContent = st.fitsX2D ? 'Passt perfekt auf Bambu Lab X2D (256³ mm)' : 'Über 256 mm — „Fit 240“ oder Plane-Cut nutzen';

    const ds = $('dock-status');
    ds.classList.toggle('is-over', !st.fitsX2D);
    $('dock-status-txt').textContent = `${st.fitsX2D ? 'X2D OK' : '>256mm'} · ab ${st.price} €`;

    const pct = Number($('slice-range').value);
    if (pct >= 100) { viewport.opts.sliceZ = 999; $('slice-val').textContent = '100%'; }
    else { const z = Math.max(0.5, (st.maxZ || 50) * (pct / 100)); viewport.opts.sliceZ = z; $('slice-val').textContent = `${z.toFixed(1)} mm`; }
  }

  function renderTree() {
    const tree = $('scene-tree');
    $('parts-count').textContent = String(state.objects.length);
    tree.innerHTML = '';
    state.objects.forEach((o) => {
      const row = document.createElement('div');
      row.className = `tree-row${state.selectedIds.has(o.id) ? ' is-selected' : ''}${o.visible === false ? ' is-hidden' : ''}`;
      const fil = E.FILAMENTS[o.filament] || E.FILAMENTS.pearl;
      row.innerHTML = `
        <span class="tree-dot" style="background:${o.isHole ? '#e11d48' : fil.hex};"></span>
        <span class="tree-name"></span>
        ${o.isHole ? '<span class="tree-tag">LOCH</span>' : ''}
        <button type="button" class="tree-act" data-act="vis" title="Sichtbar"><svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></button>
        <button type="button" class="tree-act" data-act="del" title="Entfernen"><svg class="ico ico--xs" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      `;
      row.querySelector('.tree-name').textContent = o.name;
      row.addEventListener('click', (e) => {
        const a = e.target.closest('[data-act]');
        if (a) {
          e.stopPropagation(); pushHistory();
          if (a.dataset.act === 'vis') o.visible = o.visible === false;
          else { state.objects = state.objects.filter((x) => x.id !== o.id); state.selectedIds.delete(o.id); if (state.selectedId === o.id) state.selectedId = state.objects[0]?.id || null; }
          syncAll(); return;
        }
        selectObject(o.id, e.shiftKey);
      });
      tree.appendChild(row);
    });
  }

  function syncAll() {
    const obj = getPrimary();
    if (!obj) { $('insp-empty').style.display = 'flex'; $('insp-body').style.display = 'none'; }
    else {
      $('insp-empty').style.display = 'none'; $('insp-body').style.display = 'flex';
      if (document.activeElement !== $('insp-name')) $('insp-name').value = obj.name;
      $('btn-role-solid').classList.toggle('is-active', !obj.isHole);
      $('btn-role-hole').classList.toggle('is-active', !!obj.isHole);

      const mc = state.selectedIds.size;
      $('multi-bar').style.display = mc > 1 ? 'flex' : 'none';
      if (mc > 1) $('multi-lbl').textContent = `${mc} Teile gewählt`;

      renderAssemblyConfigurator();
      syncInspectorNumbers();
      renderParams(obj);

      const m = obj.mods || { twist: 0, taper: 0, bend: 0, wave: 0 };
      $('mod-twist').value = m.twist || 0; $('mod-twist-v').textContent = `${m.twist || 0}°`;
      $('mod-taper').value = Math.round((m.taper || 0) * 100); $('mod-taper-v').textContent = `${Math.round((m.taper || 0) * 100)}%`;
      $('mod-bend').value = m.bend || 0; $('mod-bend-v').textContent = `${m.bend || 0}°`;
      $('mod-wave').value = m.wave || 0; $('mod-wave-v').textContent = `${Number(m.wave || 0).toFixed(1)} mm`;

      const fil = E.FILAMENTS[obj.filament] || E.FILAMENTS.pearl;
      $('insp-fil-name').textContent = `${fil.short} · ${fil.temp}°C`;
      orbGrid.querySelectorAll('.orb').forEach((el) => el.classList.toggle('is-active', el.dataset.fil === obj.filament));
    }
    renderTree();
    syncStats();
    updateUndoBtns();
    $('queue-badge').textContent = String(state.queue.length);
    viewport.renderFrame();
  }

  /* ---------- Exact Millimeter Sizing, Align, Arrays, Mirror ---------- */
  function applyExactDim(axisIdx, raw) {
    const target = Number(raw); if (!Number.isFinite(target) || target < 1) return;
    const targets = getSelectedObjects(); if (!targets.length) return;
    const curD = E.getExactDimensions(targets[0]);
    const cur = axisIdx === 0 ? curD.w : axisIdx === 1 ? curD.d : curD.h;
    if (cur < 0.1 || Math.abs(target - cur) < 0.05) return;
    pushHistory();
    const f = target / cur;
    for (const o of targets) {
      const pZ = E.getObjectWorldBounds(o).min[2];
      if (state.lockRatio) o.scale = o.scale.map((s) => Number((s * f).toFixed(4)));
      else o.scale[axisIdx] = Number((o.scale[axisIdx] * f).toFixed(4));
      o.pos[2] = Number(Math.max(0, o.pos[2] + (pZ - E.getObjectWorldBounds(o).min[2])).toFixed(2));
    }
    syncAll();
  }

  function mulScale(mul) {
    const targets = getSelectedObjects(); if (!targets.length) return;
    pushHistory();
    for (const o of targets) {
      const pZ = E.getObjectWorldBounds(o).min[2];
      o.scale = o.scale.map((s) => Number((s * mul).toFixed(4)));
      o.pos[2] = Number(Math.max(0, o.pos[2] + (pZ - E.getObjectWorldBounds(o).min[2])).toFixed(2));
    }
    syncAll();
  }

  function fit240() {
    const targets = getSelectedObjects(); if (!targets.length) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const o of targets) {
      const b = E.getObjectWorldBounds(o);
      minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]);
      minY = Math.min(minY, b.min[1]); maxY = Math.max(maxY, b.max[1]);
      minZ = Math.min(minZ, b.min[2]); maxZ = Math.max(maxZ, b.max[2]);
    }
    const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ); if (span < 1) return;
    pushHistory();
    const f = 240 / span, cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    for (const o of targets) {
      o.scale = o.scale.map((s) => Number((s * f).toFixed(4)));
      o.pos[0] = Number(((o.pos[0] - cx) * f).toFixed(1));
      o.pos[1] = Number(((o.pos[1] - cy) * f).toFixed(1));
      o.pos[2] = Number((o.pos[2] - E.getObjectWorldBounds(o).min[2]).toFixed(1));
    }
    syncAll(); showToast('Exakt auf 240 mm X2D-Bett skaliert');
  }

  function mirrorSelected(axisIdx) {
    const targets = getSelectedObjects(); if (!targets.length) return;
    pushHistory();
    for (const o of targets) {
      const src = o.mesh.positions, mb = new E.MeshBuilder();
      for (let i = 0; i < src.length; i += 9) {
        const a = [src[i], src[i + 1], src[i + 2]], b = [src[i + 3], src[i + 4], src[i + 5]], c = [src[i + 6], src[i + 7], src[i + 8]];
        a[axisIdx] = -a[axisIdx]; b[axisIdx] = -b[axisIdx]; c[axisIdx] = -c[axisIdx];
        mb.addTri(a, c, b);
      }
      o.mesh = o.baseMesh = mb.finalize(false, true); o.kind = 'mesh-static';
    }
    syncAll(); showToast(`An ${axisIdx === 0 ? 'X' : 'Y'}-Achse gespiegelt`);
  }

  function alignSelected(mode) {
    const targets = getSelectedObjects(); if (!targets.length) return;
    pushHistory();
    if (mode === 'bedZ') {
      targets.forEach((o) => { o.pos[2] = Number((o.pos[2] - E.getObjectWorldBounds(o).min[2]).toFixed(1)); });
      syncAll(); showToast('Auf Druckbett Z = 0 abgesetzt'); return;
    }
    let minX = -115, maxX = 115;
    if (targets.length > 1) {
      minX = Infinity; maxX = -Infinity;
      targets.forEach((o) => { const b = E.getObjectWorldBounds(o); minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]); });
    }
    const cx = targets.length > 1 ? (minX + maxX) * 0.5 : 0;
    targets.forEach((o) => {
      const b = E.getObjectWorldBounds(o), ocx = (b.min[0] + b.max[0]) * 0.5;
      if (mode === 'minX') o.pos[0] = Number((o.pos[0] + (minX - b.min[0])).toFixed(1));
      if (mode === 'centerX') o.pos[0] = Number((o.pos[0] + (cx - ocx)).toFixed(1));
      if (mode === 'maxX') o.pos[0] = Number((o.pos[0] + (maxX - b.max[0])).toFixed(1));
    });
    syncAll();
  }

  function createRadialArray(count) {
    const o = getPrimary(); if (!o) return;
    const r = Math.max(15, Math.min(125, Number($('arr-r').value) || 80));
    pushHistory();
    o.pos[0] = r; o.pos[1] = 0; o.rot[2] = 0;
    const ids = [o.id];
    for (let i = 1; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const c = { ...cloneSnap([o])[0], id: makeId(o.kind), name: `${o.name} #${i + 1}`, pos: [Number((Math.cos(a) * r).toFixed(1)), Number((Math.sin(a) * r).toFixed(1)), o.pos[2]], rot: [o.rot[0], o.rot[1], Math.round(a * 180 / Math.PI)] };
      state.objects.push(c); ids.push(c.id);
    }
    state.selectedIds = new Set(ids); syncAll(); showToast(`Kreis-Muster ×${count} erstellt`);
  }

  function createLinearArray(count) {
    const o = getPrimary(); if (!o) return;
    const gap = Math.max(2, Number($('arr-g').value) || 10);
    const step = E.getExactDimensions(o).w + gap;
    pushHistory();
    const startX = -step * (count - 1) * 0.5;
    o.pos[0] = Number(startX.toFixed(1));
    const ids = [o.id];
    for (let i = 1; i < count; i++) {
      const c = { ...cloneSnap([o])[0], id: makeId(o.kind), name: `${o.name} #${i + 1}`, pos: [Number((startX + i * step).toFixed(1)), o.pos[1], o.pos[2]] };
      state.objects.push(c); ids.push(c.id);
    }
    state.selectedIds = new Set(ids); syncAll(); showToast(`Reihen-Muster ×${count} erstellt`);
  }

  function buildShelfMatrix() {
    let baseObj = getPrimary();
    const cols = Math.max(1, Math.min(6, Math.round(Number($('mat-cols')?.value) || 4)));
    const rows = Math.max(1, Math.min(6, Math.round(Number($('mat-rows')?.value) || 6)));
    if (cols * rows <= 1) { showToast('Bitte mehr als 1 Fach (Spalten × Etagen) wählen'); return; }
    pushHistory();

    if (!baseObj) {
      const def = SHAPE_DEFS['cubby-unit'];
      const m = E.createRawMeshByKind(def.kind, def.params);
      baseObj = {
        id: makeId(def.kind), name: def.name, kind: def.kind, params: { ...def.params },
        mods: { twist: 0, taper: 0, bend: 0, wave: 0 }, filament: def.fil, visible: true,
        isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: m, mesh: m,
      };
      state.objects.push(baseObj);
    }

    const d = E.getExactDimensions(baseObj);
    const stepX = Math.max(4, d.w - 0.5);
    const stepZ = Math.max(4, d.h - 0.5);
    const startX = -stepX * (cols - 1) * 0.5;
    const baseY = baseObj.pos[1];
    const baseZ = Math.max(0, baseObj.pos[2] - E.getObjectWorldBounds(baseObj).min[2]);
    const tmpl = cloneSnap([baseObj])[0];
    tmpl.assemblyType = null; tmpl.assemblyRole = null; tmpl.assemblyCfg = null;

    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const clone = cloneSnap([tmpl])[0];
        clone.id = makeId(tmpl.kind);
        clone.name = `${tmpl.name} (${c + 1}/${r + 1})`;
        clone.pos = [Number((startX + c * stepX).toFixed(1)), baseY, Number((baseZ + r * stepZ).toFixed(1))];
        cells.push(clone);
      }
    }

    // Remove the single source object and replace with either individual selectable cells (<= 12) or a clean merged shelf grid (> 12)
    state.objects = state.objects.filter((o) => o.id !== baseObj.id);
    if (cells.length > 12) {
      const merged = E.mergeObjectsToMesh(cells);
      if (merged && merged.mesh) {
        const gridObj = {
          id: makeId('matrix'), name: `Regal-Gitter ${cols}×${rows} (${cells.length} Fächer)`,
          kind: 'mesh-static', params: {}, mods: { twist: 0, taper: 0, bend: 0, wave: 0 },
          filament: baseObj.filament, visible: true, isHole: false,
          pos: merged.pos, rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null,
          baseMesh: merged.mesh, mesh: merged.mesh,
        };
        state.objects.push(gridObj);
        selectObject(gridObj.id, false);
      }
    } else {
      cells.forEach((c) => state.objects.push(c));
      state.selectedId = cells[0].id;
      state.selectedIds = new Set(cells.map((c) => c.id));
    }
    viewport.autoFrame(state.objects);
    syncAll();
    showToast(`2D-Regal ${cols}×${rows} (${cells.length} Fächer) erstellt`);
  }

  function toggleExplodeView() {
    const visible = state.objects.filter((o) => o.visible !== false && o.mesh);
    if (visible.length < 2) { showToast('Explosionsansicht benötigt mindestens 2 Bauteile'); return; }
    pushHistory();
    if (!state.exploded) {
      let cx = 0, cy = 0, cz = 0;
      const centers = visible.map((o) => {
        const b = E.getObjectWorldBounds(o);
        const c = [(b.min[0] + b.max[0]) * 0.5, (b.min[1] + b.max[1]) * 0.5, (b.min[2] + b.max[2]) * 0.5];
        cx += c[0]; cy += c[1]; cz += c[2];
        return { o, c };
      });
      cx /= visible.length; cy /= visible.length; cz /= visible.length;

      centers.forEach(({ o, c }, idx) => {
        o._origPos = [...o.pos];
        if (o.assemblyType === 'adventskalender') {
          if (o.assemblyRole === 'frame') o.pos[1] += 28;
          else if (o.assemblyRole === 'drawersA') { o.pos[0] -= 22; o.pos[1] -= 30; }
          else if (o.assemblyRole === 'drawersB') { o.pos[0] += 22; o.pos[1] -= 30; }
          else if (o.assemblyRole === 'accents') o.pos[1] -= 58;
          else if (o.assemblyRole === 'topper') o.pos[2] += 36;
        } else if (o.assemblyType === 'giftbox') {
          if (o.assemblyRole === 'lid') o.pos[2] += 36;
          else if (o.assemblyRole === 'bow') o.pos[2] += 66;
        } else if (o.assemblyType === 'lighthaus') {
          if (o.assemblyRole === 'walls') o.pos[2] += 24;
          else if (o.assemblyRole === 'roof') o.pos[2] += 54;
        } else {
          let dx = c[0] - cx, dy = c[1] - cy, dz = c[2] - cz;
          const len = Math.hypot(dx, dy, dz);
          if (len < 2) {
            const ang = (idx / visible.length) * Math.PI * 2;
            dx = Math.cos(ang); dy = Math.sin(ang); dz = 0.25;
          } else { dx /= len; dy /= len; dz /= len; }
          o.pos[0] = Number((o.pos[0] + dx * 34).toFixed(1));
          o.pos[1] = Number((o.pos[1] + dy * 34).toFixed(1));
          o.pos[2] = Number(Math.max(0, o.pos[2] + Math.max(0, dz) * 34 + idx * 4).toFixed(1));
        }
      });
      state.exploded = true;
      $('btn-cad-explode')?.classList.add('btn--active');
      viewport.autoFrame(state.objects);
      syncAll();
      showToast('Explosionsansicht aktiviert — erneut klicken zum Zusammenbauen');
    } else {
      state.objects.forEach((o) => {
        if (Array.isArray(o._origPos)) { o.pos = [...o._origPos]; delete o._origPos; }
      });
      state.exploded = false;
      $('btn-cad-explode')?.classList.remove('btn--active');
      viewport.autoFrame(state.objects);
      syncAll();
      showToast('Baugruppe wieder zusammengesetzt');
    }
  }

  function duplicateSelected() {
    const targets = getSelectedObjects(); if (!targets.length) return;
    pushHistory();
    const ids = [];
    for (const o of targets) {
      const c = { ...cloneSnap([o])[0], id: makeId(o.kind), name: `${o.name} Kopie`, pos: [Number((o.pos[0] + 18).toFixed(1)), Number((o.pos[1] + 12).toFixed(1)), o.pos[2]] };
      state.objects.push(c); ids.push(c.id);
    }
    state.selectedId = ids[0]; state.selectedIds = new Set(ids); syncAll();
  }

  function deleteSelected() {
    const targets = getSelectedObjects(); if (!targets.length) return;
    pushHistory();
    const del = new Set(targets.map((t) => t.id));
    state.objects = state.objects.filter((o) => !del.has(o.id));
    state.selectedId = state.objects[0]?.id || null;
    state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
    syncAll();
  }

  /* ---------- Theme & Studio Lighting Mood ---------- */
  function setStudioMood(moodIdx) {
    state.lightPreset = moodIdx;
    viewport.opts.lightPreset = moodIdx;
    stageEl.dataset.stageMood = String(moodIdx);
    const isLight = moodIdx === 0;
    document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
    $('btn-theme-light').classList.toggle('is-active', isLight);
    $('btn-theme-dark').classList.toggle('is-active', !isLight);
    document.querySelectorAll('#mood-group [data-mood]').forEach((b) => b.classList.toggle('btn--active', Number(b.dataset.mood) === moodIdx));
    viewport.renderFrame();
  }

  /* ---------- Exports & Project Save/Load ---------- */
  const slug = () => ($('proj-title').value || 'j3d-entwurf').toLowerCase().replace(/[^a-z0-9äöüß]+/gi, '-').replace(/^-|-$/g, '') || 'j3d-entwurf';
  function downloadBlob(data, filename, mime) {
    const url = URL.createObjectURL(new Blob([data], { type: mime }));
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  const exportSTL = () => { const b = E.exportBinarySTL(state.objects); downloadBlob(b, `${slug()}.stl`, 'application/octet-stream'); showToast(`Binär-.STL gespeichert (${(b.length / 1024).toFixed(0)} KB)`); };
  const export3MF = () => { const b = E.exportMultiColor3MF(state.objects, $('proj-title').value); downloadBlob(b, `${slug()}-x2d.3mf`, 'model/3mf'); showToast('Mehrfarb-.3MF für Bambu Lab X2D gespeichert'); };
  function exportColorPlates() {
    const map = {};
    state.objects.forEach((o) => { if (o.visible !== false && !o.isHole && o.mesh) (map[o.filament || 'pearl'] ||= []).push(o); });
    const ks = Object.keys(map);
    ks.forEach((k) => downloadBlob(E.exportBinarySTL(map[k]), `${slug()}-platte-${k}.stl`, 'application/octet-stream'));
    showToast(`${ks.length} Farbplatten (.STL) exportiert`);
  }

  function saveProjectJson() {
    const data = {
      version: 4.5, title: $('proj-title').value, lightPreset: state.lightPreset,
      objects: state.objects.map((o) => ({
        id: o.id, name: o.name, kind: o.kind,
        assemblyType: o.assemblyType || null, assemblyRole: o.assemblyRole || null, assemblyCfg: o.assemblyCfg || null,
        params: o.params, mods: o.mods, filament: o.filament,
        visible: o.visible !== false, isHole: !!o.isHole, pos: o.pos, rot: o.rot, scale: o.scale,
        extraGrid: o.extraGrid ? { w: o.extraGrid.w, h: o.extraGrid.h, data: Array.from(o.extraGrid.data) } : null,
        bakedPositions: o.kind === 'mesh-static' ? Array.from(o.mesh.positions) : null,
      })),
    };
    downloadBlob(JSON.stringify(data, null, 2), `${slug()}.j3d.json`, 'application/json');
    showToast('Projektdatei (.j3d.json) gespeichert');
  }

  function loadProjectJson(file) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(String(r.result));
        if (!Array.isArray(d.objects)) throw new Error('Format');
        pushHistory(); $('proj-title').value = d.title || 'Projekt';
        lastAsmSig = '';
        state.objects = d.objects.map((o) => {
          const grid = o.extraGrid ? { w: o.extraGrid.w, h: o.extraGrid.h, data: new Float32Array(o.extraGrid.data) } : null;
          let baseMesh;
          if (o.kind === 'mesh-static' && Array.isArray(o.bakedPositions)) {
            const mb = new E.MeshBuilder(), p = o.bakedPositions;
            for (let i = 0; i < p.length; i += 9) mb.addTri([p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]]);
            baseMesh = mb.finalize(false, true);
          } else baseMesh = E.createRawMeshByKind(o.kind, o.params, grid);
          const mods = o.mods || { twist: 0, taper: 0, bend: 0, wave: 0 };
          return {
            id: o.id || makeId('obj'), name: o.name || 'Teil', kind: o.kind || 'box',
            assemblyType: o.assemblyType || null, assemblyRole: o.assemblyRole || null, assemblyCfg: o.assemblyCfg || null,
            params: o.params || {}, mods,
            filament: o.filament || 'pearl', visible: o.visible !== false, isHole: !!o.isHole,
            pos: o.pos || [0, 0, 0], rot: o.rot || [0, 0, 0], scale: o.scale || [1, 1, 1], extraGrid: grid, baseMesh, mesh: E.applyModifiersToMesh(baseMesh, mods),
          };
        });
        state.selectedId = state.objects[0]?.id || null;
        state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
        syncAll(); showToast(`Projekt geladen`);
      } catch { showToast('Projekt konnte nicht geladen werden'); }
    };
    r.readAsText(file);
  }

  /* ---------- Queue & Modals ---------- */
  function loadQueue() {
    try { const raw = localStorage.getItem(QUEUE_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
    return [{ id: 'X2D-01', title: 'Adventskalender Baum (24 Schubladen)', customer: 'Atelier Muster', dims: '199×54×236 mm', price: 59, tmApproved: true, status: 'Bereit für X2D' }];
  }
  const saveQueue = () => { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(state.queue)); } catch { /* ignore */ } $('queue-badge').textContent = String(state.queue.length); };

  function renderQueue() {
    const list = $('queue-list'); list.innerHTML = '';
    if (!state.queue.length) { list.innerHTML = '<div style="text-align:center;padding:16px;color:var(--muted);">Warteschlange leer</div>'; return; }
    state.queue.forEach((job, idx) => {
      const c = document.createElement('div'); c.className = 'queue-card';
      c.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong></strong><span class="${job.tmApproved ? 'pill-ok' : 'pill-wait'}">${job.tmApproved ? 'Markenrecht OK' : 'Prüfung offen'}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);"><span class="qm"></span><span style="color:var(--accent);font-family:var(--mono);font-weight:700;">${job.price} € · ${job.status}</span></div>
        <div class="row-3">
          <button type="button" class="btn btn--xs" data-q="tm">${job.tmApproved ? 'Widerrufen' : '5s Recht OK'}</button>
          <button type="button" class="btn btn--xs btn--gold" data-q="st">Status +</button>
          <button type="button" class="btn btn--xs btn--danger" data-q="del">Löschen</button>
        </div>`;
      c.querySelector('strong').textContent = job.title;
      c.querySelector('.qm').textContent = `${job.customer} · ${job.dims}`;
      c.querySelector('[data-q="tm"]').addEventListener('click', () => { job.tmApproved = !job.tmApproved; saveQueue(); renderQueue(); });
      c.querySelector('[data-q="st"]').addEventListener('click', () => { const f = ['Neu', 'Bereit für X2D', 'Im X2D Druck', 'Fertig']; job.status = f[(f.indexOf(job.status) + 1) % f.length]; saveQueue(); renderQueue(); });
      c.querySelector('[data-q="del"]').addEventListener('click', () => { state.queue.splice(idx, 1); saveQueue(); renderQueue(); });
      list.appendChild(c);
    });
  }

  const openModal = (id) => { const m = $(id); if (m) { m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); } };
  const closeModal = (id) => { const m = $(id); if (m) { m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); } };

  /* ---------- Command Spotlight (Ctrl+K) ---------- */
  const COMMANDS = [
    ...Object.entries(PRESET_TITLES).map(([k, title]) => ({ title: `Produkt öffnen: ${title}`, cat: 'STUDIO', run: () => loadPreset(k) })),
    ...Object.entries(SHAPE_DEFS).map(([k, d]) => ({ title: `Form hinzufügen: ${d.name}`, cat: 'FORM', run: () => addShape(k, false) })),
    { title: 'Loch-Zylinder zum Ausschneiden einfügen', cat: 'CAD', run: () => addShape('cylinder', true) },
    { title: 'Boolean Ausschneiden (Loch in Körper schneiden)', cat: 'CAD', run: () => runCSG('subtract') },
    { title: 'Boolean Vereinen (Union)', cat: 'CAD', run: () => runCSG('union') },
    { title: 'Modell horizontal zerschneiden (Plane Cut Z)', cat: 'CAD', run: () => runPlaneCut('z') },
    { title: '2D-Regal / Matrix-Gitter (X × Z) erstellen', cat: 'CAD', run: buildShelfMatrix },
    { title: 'Explosionsansicht ein-/ausschalten', cat: 'CAD', run: toggleExplodeView },
    { title: '2D-Drehbank / Kurven-Editor öffnen', cat: '2D→3D', run: () => openRail('create2d') },
    { title: 'Echte 3D-Typografie öffnen', cat: 'TEXT', run: () => openRail('text') },
    { title: 'Auf 240 mm X2D-Bett skalieren (Fit 240)', cat: 'GRÖSSE', run: fit240 },
    { title: 'Auto-Layout auf X2D-Bett', cat: 'CAD', run: () => { pushHistory(); E.autoArrangeOnBed(state.objects, 10); syncAll(); showToast('Auto-Layout angewendet'); } },
    { title: 'Studio Hell / Daylight aktivieren', cat: 'LOOK', run: () => setStudioMood(0) },
    { title: 'Studio Obsidian Dunkel aktivieren', cat: 'LOOK', run: () => setStudioMood(1) },
    { title: 'Binär-.STL herunterladen', cat: 'EXPORT', run: exportSTL },
    { title: 'Mehrfarb-.3MF (Bambu Lab X2D) exportieren', cat: 'EXPORT', run: export3MF },
  ];

  function renderCmd(q = '') {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    state.cmdMatches = terms.length ? COMMANDS.filter((c) => terms.every((t) => `${c.title} ${c.cat}`.toLowerCase().includes(t))) : COMMANDS.slice(0, 12);
    state.cmdIdx = 0;
    const list = $('cmd-results'); list.innerHTML = '';
    state.cmdMatches.forEach((cmd, idx) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = `cmd-item${idx === 0 ? ' is-selected' : ''}`;
      b.innerHTML = `<span></span><span class="cmd-cat">${cmd.cat}</span>`;
      b.firstChild.textContent = cmd.title;
      b.addEventListener('click', () => { closeModal('modal-cmd'); cmd.run(); });
      list.appendChild(b);
    });
  }

  /* ---------- Rail & Tool Switching ---------- */
  function openRail(key) {
    if (state.activeRail === key && !leftPanel.classList.contains('is-collapsed')) {
      leftPanel.classList.add('is-collapsed');
      document.querySelectorAll('.rail-btn').forEach((b) => b.classList.remove('is-active'));
      return;
    }
    state.activeRail = key;
    leftPanel.classList.remove('is-collapsed');
    const [t, s] = RAIL_META[key] || ['Studio', ''];
    $('left-panel-title').textContent = t; $('left-panel-sub').textContent = s;
    document.querySelectorAll('.rail-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.rail === key));
    document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('is-active', p.id === `pane-${key}`));
  }

  function setTool(tool) {
    viewport.toolMode = tool; canvas.dataset.tool = tool;
    document.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.tool === tool));
    viewport.renderFrame();
  }

  /* ---------- Event Wiring ---------- */
  document.querySelectorAll('.rail-btn').forEach((b) => b.addEventListener('click', () => openRail(b.dataset.rail)));
  $('btn-close-left').addEventListener('click', () => { leftPanel.classList.add('is-collapsed'); document.querySelectorAll('.rail-btn').forEach((b) => b.classList.remove('is-active')); });
  $('btn-toggle-right').addEventListener('click', () => rightPanel.classList.toggle('is-collapsed'));

  $('btn-theme-light').addEventListener('click', () => setStudioMood(0));
  $('btn-theme-dark').addEventListener('click', () => setStudioMood(1));
  document.querySelectorAll('#mood-group [data-mood]').forEach((b) => b.addEventListener('click', () => setStudioMood(Number(b.dataset.mood))));

  $('idea-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    buildFromIdea($('idea-input')?.value);
  });

  document.querySelectorAll('.prod-card').forEach((b) => b.addEventListener('click', () => loadPreset(b.dataset.preset)));
  document.querySelectorAll('[data-add-shape]').forEach((b) => b.addEventListener('click', () => addShape(b.dataset.addShape)));

  $('btn-undo').addEventListener('click', () => { if (state.histIdx > 0) restoreHistory(state.histIdx - 1); });
  $('btn-redo').addEventListener('click', () => { if (state.histIdx < state.history.length - 1) restoreHistory(state.histIdx + 1); });
  $('btn-save-proj').addEventListener('click', saveProjectJson);
  $('btn-dl-stl').addEventListener('click', exportSTL);
  $('btn-dl-3mf').addEventListener('click', export3MF);
  $('btn-x2d-stl').addEventListener('click', exportSTL);
  $('btn-x2d-3mf').addEventListener('click', export3MF);
  $('btn-x2d-plates').addEventListener('click', exportColorPlates);

  const openInquiry = () => {
    const st = E.computeSceneStats(state.objects, state.layerHeight);
    $('inq-snap').src = viewport.captureSnapshot();
    $('inq-meta').textContent = `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm · ${st.colors.length} Farben`;
    $('inq-price').textContent = `ab ${st.price} €`;
    openModal('modal-inquiry');
  };
  $('btn-open-inquiry').addEventListener('click', openInquiry);
  $('btn-x2d-send').addEventListener('click', openInquiry);
  $('btn-open-queue').addEventListener('click', () => { renderQueue(); openModal('modal-queue'); });

  // Viewport Top Pill
  document.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => { viewport.setCameraPreset(b.dataset.cam); viewport.renderFrame(); }));
  $('btn-vp-dims').addEventListener('click', (e) => { state.showDims = !state.showDims; e.currentTarget.classList.toggle('is-active', state.showDims); hudSvg.classList.toggle('hide-dims', !state.showDims); });
  $('btn-vp-overhang').addEventListener('click', (e) => { viewport.opts.overhang = !viewport.opts.overhang; e.currentTarget.classList.toggle('is-active', viewport.opts.overhang); viewport.renderFrame(); });
  $('btn-vp-wire').addEventListener('click', (e) => { viewport.opts.wireframe = !viewport.opts.wireframe; e.currentTarget.classList.toggle('is-active', viewport.opts.wireframe); viewport.renderFrame(); });
  $('btn-vp-turntable').addEventListener('click', (e) => { viewport.opts.turntable = !viewport.opts.turntable; e.currentTarget.classList.toggle('is-active', viewport.opts.turntable); });
  $('btn-vp-snap').addEventListener('click', (e) => {
    state.snapIdx = (state.snapIdx + 1) % SNAP_STEPS.length;
    const s = SNAP_STEPS[state.snapIdx]; viewport.snapMm = s;
    e.currentTarget.textContent = s ? `${s} mm` : 'Frei'; e.currentTarget.classList.toggle('is-active', s > 0);
  });

  // Bottom Dock
  document.querySelectorAll('.tool-btn').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
  $('btn-dock-cut').addEventListener('click', () => runCSG('subtract'));
  $('btn-dock-slice').addEventListener('click', (e) => { const open = $('slicer-pop').classList.toggle('is-open'); e.currentTarget.classList.toggle('is-active', open); });
  const doArrange = () => { if (!state.objects.length) return; pushHistory(); E.autoArrangeOnBed(state.objects, 10); syncAll(); showToast('Alle Teile flach aufs X2D-Bett sortiert'); };
  $('btn-dock-arrange')?.addEventListener('click', doArrange);
  $('btn-cad-arrange').addEventListener('click', doArrange);
  $('slice-range').addEventListener('input', () => { syncStats(); viewport.renderFrame(); });

  // CAD Pane Operations
  $('btn-csg-sub').addEventListener('click', () => runCSG('subtract'));
  $('btn-csg-union').addEventListener('click', () => runCSG('union'));
  $('btn-csg-inter').addEventListener('click', () => runCSG('intersect'));
  $('btn-multi-sub').addEventListener('click', () => runCSG('subtract'));
  $('btn-multi-union').addEventListener('click', () => runCSG('union'));
  document.querySelectorAll('[data-cut-axis]').forEach((b) => b.addEventListener('click', () => runPlaneCut(b.dataset.cutAxis)));
  $('btn-matrix-build')?.addEventListener('click', buildShelfMatrix);
  $('btn-cad-explode')?.addEventListener('click', toggleExplodeView);
  $('btn-cad-mirror-x').addEventListener('click', () => mirrorSelected(0));
  $('btn-cad-mirror-y')?.addEventListener('click', () => mirrorSelected(1));
  $('btn-cad-hollow').addEventListener('click', () => {
    const o = getPrimary(); if (!o || !['box', 'cylinder', 'hex'].includes(o.kind)) { showToast('Aushöhlen direkt für Quader, Zylinder & Sechseck'); return; }
    pushHistory(); o.params.hollow = !o.params.hollow; if (o.params.hollow && !o.params.wall) o.params.wall = 3.2; rebuildObject(o, true); syncAll();
  });

  // Parts Pane
  $('btn-select-all').addEventListener('click', () => {
    if (!state.objects.length) return;
    state.selectedIds = new Set(state.objects.map((o) => o.id)); state.selectedId = state.objects[0].id; syncAll();
  });
  $('btn-clear-bed').addEventListener('click', () => { pushHistory(); state.objects = []; state.selectedId = null; state.selectedIds.clear(); syncAll(); showToast('Bauplatte geleert'); });

  // Layer Height
  document.querySelectorAll('#lh-group [data-lh]').forEach((b) => b.addEventListener('click', () => {
    state.layerHeight = Number(b.dataset.lh); viewport.opts.layerHeight = state.layerHeight;
    document.querySelectorAll('#lh-group [data-lh]').forEach((x) => x.classList.toggle('chip--accent', x === b));
    syncStats(); viewport.renderFrame();
  }));

  // Inspector Controls
  $('insp-name').addEventListener('change', (e) => { const o = getPrimary(); if (!o) return; pushHistory(); o.name = e.target.value.trim() || o.name; renderTree(); });
  $('btn-insp-dup').addEventListener('click', duplicateSelected);
  $('btn-insp-del').addEventListener('click', deleteSelected);
  $('btn-role-solid').addEventListener('click', () => { const ts = getSelectedObjects(); if (!ts.length) return; pushHistory(); ts.forEach((o) => { o.isHole = false; }); syncAll(); });
  $('btn-role-hole').addEventListener('click', () => { const ts = getSelectedObjects(); if (!ts.length) return; pushHistory(); ts.forEach((o) => { o.isHole = true; }); syncAll(); showToast('Als Schnitt-Körper (Loch) markiert — klicke „Ausschneiden“'); });
  $('btn-multi-single').addEventListener('click', () => { if (state.selectedId) state.selectedIds = new Set([state.selectedId]); syncAll(); });

  $('btn-lock-ratio').addEventListener('click', (e) => { state.lockRatio = !state.lockRatio; e.currentTarget.classList.toggle('btn--active', state.lockRatio); e.currentTarget.textContent = state.lockRatio ? 'Proportional' : 'Frei (X/Y/Z)'; });
  $('dim-w').addEventListener('change', (e) => applyExactDim(0, e.target.value));
  $('dim-d').addEventListener('change', (e) => applyExactDim(1, e.target.value));
  $('dim-h').addEventListener('change', (e) => applyExactDim(2, e.target.value));
  document.querySelectorAll('[data-scale-mul]').forEach((b) => b.addEventListener('click', () => mulScale(Number(b.dataset.scaleMul))));
  $('btn-fit-240').addEventListener('click', fit240);

  // Live 3D Modifiers (Twist / Taper / Bend / Wave)
  const bindMod = (id, key, scale = 1, fmt) => {
    const el = $(id);
    el.addEventListener('pointerdown', () => pushHistory());
    el.addEventListener('input', () => {
      const o = getPrimary(); if (!o) return;
      o.mods = o.mods || { twist: 0, taper: 0, bend: 0, wave: 0 };
      const raw = Number(el.value);
      o.mods[key] = raw * scale;
      $(`${id}-v`).textContent = fmt(raw);
      rebuildObject(o, false);
      syncInspectorNumbers(); syncStats(); viewport.renderFrame();
    });
  };
  bindMod('mod-twist', 'twist', 1, (v) => `${v}°`);
  bindMod('mod-taper', 'taper', 0.01, (v) => `${v}%`);
  bindMod('mod-bend',  'bend',  1, (v) => `${v}°`);
  bindMod('mod-wave',  'wave',  1, (v) => `${Number(v).toFixed(1)} mm`);

  // Pos / Rot / Align / Arrays
  [['pos-x', 'pos', 0], ['pos-y', 'pos', 1], ['pos-z', 'pos', 2], ['rot-x', 'rot', 0], ['rot-y', 'rot', 1], ['rot-z', 'rot', 2]].forEach(([id, prop, idx]) => {
    $(id).addEventListener('change', (e) => {
      const o = getPrimary(); const v = Number(e.target.value); if (!o || !Number.isFinite(v)) return;
      pushHistory(); o[prop][idx] = prop === 'pos' && idx === 2 ? Math.max(0, v) : v; syncAll();
    });
  });
  document.querySelectorAll('[data-align]').forEach((b) => b.addEventListener('click', () => alignSelected(b.dataset.align)));
  $('btn-center-xy').addEventListener('click', () => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    pushHistory(); ts.forEach((o) => { o.pos[0] = 0; o.pos[1] = 0; o.pos[2] = Number((o.pos[2] - E.getObjectWorldBounds(o).min[2]).toFixed(1)); }); syncAll();
  });
  $('btn-stack-top').addEventListener('click', () => {
    const o = getPrimary(); const others = state.objects.filter((x) => x.id !== o?.id && x.visible !== false && x.mesh);
    if (!o || !others.length) return;
    pushHistory();
    const maxZ = Math.max(...others.map((x) => E.getObjectWorldBounds(x).max[2]));
    o.pos[2] = Number((o.pos[2] + (maxZ - E.getObjectWorldBounds(o).min[2] - 0.3)).toFixed(1));
    syncAll();
  });
  document.querySelectorAll('[data-radial]').forEach((b) => b.addEventListener('click', () => createRadialArray(Number(b.dataset.radial))));
  document.querySelectorAll('[data-linear]').forEach((b) => b.addEventListener('click', () => createLinearArray(Number(b.dataset.linear))));

  // Command Spotlight & Modals
  $('btn-open-cmd').addEventListener('click', () => { openModal('modal-cmd'); $('cmd-input').value = ''; renderCmd(''); setTimeout(() => $('cmd-input').focus(), 20); });
  $('cmd-input').addEventListener('input', (e) => renderCmd(e.target.value));
  $('cmd-input').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal('modal-cmd'); return; }
    if (!state.cmdMatches.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); state.cmdIdx = (state.cmdIdx + (e.key === 'ArrowDown' ? 1 : -1) + state.cmdMatches.length) % state.cmdMatches.length;
      document.querySelectorAll('#cmd-results .cmd-item').forEach((el, i) => el.classList.toggle('is-selected', i === state.cmdIdx));
    } else if (e.key === 'Enter') { e.preventDefault(); const c = state.cmdMatches[state.cmdIdx]; closeModal('modal-cmd'); if (c) c.run(); }
  });
  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.closeModal)));
  document.querySelectorAll('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) closeModal(m.id); }));

  $('inquiry-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const st = E.computeSceneStats(state.objects, state.layerHeight);
    state.queue.unshift({ id: `X2D-${Date.now().toString(36).slice(-4).toUpperCase()}`, title: $('proj-title').value || 'Entwurf', customer: `${$('inq-name').value.trim()}`, dims: `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm`, price: st.price, tmApproved: false, status: 'Neu' });
    saveQueue(); closeModal('modal-inquiry'); e.target.reset(); showToast('Entwurf an Jenny übermittelt');
  });
  $('btn-queue-add').addEventListener('click', () => {
    const st = E.computeSceneStats(state.objects, state.layerHeight);
    state.queue.unshift({ id: `X2D-${Date.now().toString(36).slice(-4).toUpperCase()}`, title: $('proj-title').value || 'Atelier-Design', customer: 'Jenny Atelier', dims: `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm`, price: st.price, tmApproved: true, status: 'Bereit für X2D' });
    saveQueue(); renderQueue(); showToast('In X2D-Warteschlange eingereiht');
  });

  // Global Shortcuts
  window.addEventListener('keydown', (e) => {
    const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('btn-open-cmd').click(); return; }
    if (e.key === 'Escape') { ['modal-cmd', 'modal-inquiry', 'modal-queue'].forEach(closeModal); return; }
    if (inField) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) $('btn-redo').click(); else $('btn-undo').click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); $('btn-redo').click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); $('btn-select-all').click(); }
    else if (e.key === 'Delete' || e.key === 'Backspace') deleteSelected();
    else if (e.key === '1') setTool('move'); else if (e.key === '2') setTool('rotate'); else if (e.key === '3') setTool('scale'); else if (e.key === '4') setTool('orbit');
  });

  /* ---------- Bootstrap: Open on 24-Drawer Christmas Tree Adventskalender in Bright 2026 Studio ---------- */
  state.objects = E.buildEditablePreset('adventskalender', { style: 'baum', count: 24, openPct: 22 });
  state.selectedId = state.objects[0]?.id || null;
  state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
  viewport.autoFrame(state.objects);
  pushHistory();
  syncAll();
})();
