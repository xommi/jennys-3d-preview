/* ==========================================================================
   J3D Studio v3 — 2026 Spatial Liquid-Glass 3D CAD Controller
   Interactive 2D-Projected 3D Gizmo & Dimension HUD · Exact Millimeter Sizing
   24 Parametric Shapes · Curved 3D Text · Freehand 2D Sketchpad → 3D
   Multi-Select · Align · Merge · Mirror · Radial/Linear Array · Auto-Layout
   Command Spotlight (Ctrl+K) · 4 Studio Light Moods · STL / Multi-Color 3MF
   ========================================================================== */

(() => {
  'use strict';

  const E = window.J3DEngine;
  if (!E) {
    console.error('J3DEngine not loaded');
    return;
  }

  /* ---------- Trademark Compliance Guard (Stage 3 Keyword Filter) ---------- */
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
    for (const kw of BLOCKED_BRANDS) {
      if (norm.includes(kw)) return kw.toUpperCase();
    }
    return null;
  }

  /* ---------- Application State ---------- */
  const LIGHT_NAMES = ['Atelier', 'Studio Hell', 'Gold Warm', 'Neon Rim'];
  const SNAP_STEPS = [5, 1, 0];
  const QUEUE_KEY = 'j3d_x2d_queue_v3';

  const state = {
    objects: [],
    selectedId: null,
    selectedIds: new Set(),
    lockRatio: true,
    showDims: true,
    mode: 'customer', // 'customer' | 'pro'
    layerHeight: 0.12,
    lightPreset: 0,
    snapIdx: 0,
    activePreset: 'adventskranz',
    history: [],
    histIdx: -1,
    uploadedGrid: null,
    uploadedName: '',
    queue: loadQueue(),
    cmdIdx: 0,
    cmdMatches: [],
  };

  /* ---------- DOM References ---------- */
  const $ = (id) => document.getElementById(id);
  const stageEl = $('j3d-stage');
  const canvas = $('j3d-canvas');
  const hudSvg = $('j3d-hud');
  const leftDrawer = $('j3d-left-drawer');
  const rightDrawer = $('j3d-right-drawer');
  const toastEl = $('j3d-toast');

  /* ---------- Toast Feedback ---------- */
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2600);
  }

  /* ---------- Pointer Caustic Tracking on Floating Liquid-Glass Panels ---------- */
  document.querySelectorAll('.j3d-glass').forEach((panel) => {
    panel.addEventListener('pointermove', (e) => {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
      panel.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
    });
  });

  /* ---------- WebGL2 Studio Viewport ---------- */
  const viewport = new E.J3DViewport(canvas, (hitId, isShift) => {
    if (!hitId) {
      if (!isShift) {
        state.selectedId = null;
        state.selectedIds.clear();
        syncAll();
      }
      return;
    }
    selectObject(hitId, isShift);
  });

  viewport.onTransformStart = () => {
    pushHistory();
  };
  viewport.onTransformLive = () => {
    syncInspectorNumericFields();
    syncStatsAndBadges();
  };
  viewport.onTransformEnd = () => {
    syncAll();
  };

  /* ---------- Interactive 2D-Projected 3D SVG Handle & Dimension HUD ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  const hudNodes = (() => {
    const root = svgEl('g', { style: 'display:none' });

    // Live Dimension Callout Pills (X / Y / Z)
    const dimsGroup = svgEl('g', { class: 'hud-dims-group' });
    const mkDim = () => {
      const g = svgEl('g');
      const rect = svgEl('rect', { class: 'hud-dim-pill', x: -34, y: -10, width: 68, height: 20, rx: 10 });
      const txt = svgEl('text', { class: 'hud-dim-txt', x: 0, y: 0 });
      g.append(rect, txt);
      dimsGroup.append(g);
      return { g, rect, txt };
    };
    const dimX = mkDim(), dimY = mkDim(), dimZ = mkDim();

    // Constrained RGB Axis Arrows (X, Y, Z)
    const axesGroup = svgEl('g', { class: 'hud-axes-group' });
    const mkAxis = (axis, color) => {
      const g = svgEl('g', { class: 'hud-handle hud-axis', 'data-hud-drag': `axis-${axis}` });
      const hit = svgEl('line', { stroke: 'transparent', 'stroke-width': 16 });
      const line = svgEl('line', { stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      const knob = svgEl('circle', { r: 6, fill: color, stroke: '#070910', 'stroke-width': 1.8 });
      const lbl = svgEl('text', {
        fill: '#fff', 'font-family': 'JetBrains Mono, monospace', 'font-size': 9,
        'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central',
      });
      lbl.textContent = axis.toUpperCase();
      g.append(hit, line, knob, lbl);
      axesGroup.append(g);
      return { g, hit, line, knob, lbl };
    };
    const axisX = mkAxis('x', '#fb7185');
    const axisY = mkAxis('y', '#34d399');
    const axisZ = mkAxis('z', '#60a5fa');

    // 4 Corner Resize Handles (c0..c3)
    const corners = [0, 1, 2, 3].map((idx) => {
      const g = svgEl('g', { class: 'hud-handle hud-corner', 'data-hud-drag': `corner-${idx}` });
      const hit = svgEl('circle', { r: 14, fill: 'transparent' });
      const glow = svgEl('circle', { r: 8.5, fill: 'rgba(233,212,162,0.18)' });
      const core = svgEl('circle', { class: 'hud-node-core', r: 4.8, fill: '#e9d4a2', stroke: '#080b14', 'stroke-width': 1.8 });
      g.append(hit, glow, core);
      return { g, idx };
    });

    // Top Height Stretch Handle (Z-Height)
    const topG = svgEl('g', { class: 'hud-handle hud-top', 'data-hud-drag': 'top-h' });
    const topHit = svgEl('circle', { r: 16, fill: 'transparent' });
    const topPill = svgEl('rect', {
      class: 'hud-top-pill', x: -13, y: -9, width: 26, height: 18, rx: 9,
      fill: 'rgba(14,18,30,0.88)', stroke: '#e9d4a2', 'stroke-width': 1.4,
    });
    const topIcon = svgEl('path', {
      d: 'M-3.5 -2 L0 -5.5 L3.5 -2 M0 -5.5 L0 5.5 M-3.5 2 L0 5.5 L3.5 2',
      fill: 'none', stroke: '#f8e6bd', 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
    topG.append(topHit, topPill, topIcon);

    root.append(dimsGroup, axesGroup, ...corners.map((c) => c.g), topG);
    hudSvg.append(root);
    return { root, dimsGroup, dimX, dimY, dimZ, axesGroup, axisX, axisY, axisZ, corners, topG };
  })();

  let lastHudData = null;

  viewport.onRenderHud = (hud) => {
    lastHudData = hud;
    if (!hud || !state.selectedId) {
      hudNodes.root.style.display = 'none';
      return;
    }
    hudNodes.root.style.display = '';
    hudSvg.classList.toggle('hide-dims', !state.showDims);

    const placeDim = (node, pt, val) => {
      if (!pt) { node.g.style.display = 'none'; return; }
      node.g.style.display = '';
      node.g.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      const text = `${val.toFixed(1)} mm`;
      node.txt.textContent = text;
      const w = Math.max(58, text.length * 6.5 + 14);
      node.rect.setAttribute('x', (-w / 2).toFixed(1));
      node.rect.setAttribute('width', w.toFixed(1));
    };
    placeDim(hudNodes.dimX, hud.dimX, hud.dims.w);
    placeDim(hudNodes.dimY, hud.dimY, hud.dims.d);
    placeDim(hudNodes.dimZ, hud.dimZ, hud.dims.h);

    // Show constrained RGB axis arrows in Move mode
    const showAxes = viewport.toolMode === 'move' && hud.center;
    hudNodes.axesGroup.style.display = showAxes ? '' : 'none';
    if (showAxes) {
      const placeAxis = (node, endPt) => {
        if (!endPt) { node.g.style.display = 'none'; return; }
        node.g.style.display = '';
        const x1 = hud.center.x, y1 = hud.center.y;
        const x2 = endPt.x, y2 = endPt.y;
        node.hit.setAttribute('x1', x1); node.hit.setAttribute('y1', y1);
        node.hit.setAttribute('x2', x2); node.hit.setAttribute('y2', y2);
        node.line.setAttribute('x1', x1); node.line.setAttribute('y1', y1);
        node.line.setAttribute('x2', x2); node.line.setAttribute('y2', y2);
        node.knob.setAttribute('cx', x2); node.knob.setAttribute('cy', y2);
        node.lbl.setAttribute('x', x2); node.lbl.setAttribute('y', y2);
      };
      placeAxis(hudNodes.axisX, hud.axisX);
      placeAxis(hudNodes.axisY, hud.axisY);
      placeAxis(hudNodes.axisZ, hud.axisZ);
    }

    // 4 Corner Resize Handles
    hud.corners.forEach((c, i) => {
      const node = hudNodes.corners[i];
      if (!c.pt) { node.g.style.display = 'none'; return; }
      node.g.style.display = '';
      node.g.setAttribute('transform', `translate(${c.pt.x.toFixed(1)}, ${c.pt.y.toFixed(1)})`);
    });

    // Top Height Handle
    if (hud.topHandle) {
      hudNodes.topG.style.display = '';
      hudNodes.topG.setAttribute('transform', `translate(${hud.topHandle.x.toFixed(1)}, ${(hud.topHandle.y - 12).toFixed(1)})`);
    } else {
      hudNodes.topG.style.display = 'none';
    }
  };

  /* Interactive SVG Handle Drag Controller (Corner Resize + Height Stretch + Axis Move) */
  (() => {
    let drag = null;

    hudSvg.addEventListener('pointerdown', (e) => {
      const handleEl = e.target.closest('[data-hud-drag]');
      if (!handleEl || !lastHudData) return;
      const targets = getSelectedObjects();
      if (!targets.length) return;

      e.stopPropagation();
      e.preventDefault();
      try { handleEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      handleEl.classList.add('is-dragging');
      pushHistory();

      const kind = handleEl.dataset.hudDrag;
      const b = lastHudData.bounds;
      const cx = (b.min[0] + b.max[0]) * 0.5;
      const cy = (b.min[1] + b.max[1]) * 0.5;
      const cz = (b.min[2] + b.max[2]) * 0.5;
      const planeZ = kind.startsWith('corner') ? b.min[2] : cz;
      const startHit = viewport._intersectPlaneZ(e.clientX, e.clientY, planeZ);

      drag = {
        el: handleEl,
        kind,
        startX: e.clientX,
        startY: e.clientY,
        planeZ,
        center: [cx, cy, cz],
        startDistXY: startHit ? Math.max(8, Math.hypot(startHit[0] - cx, startHit[1] - cy)) : 40,
        startHit,
        startDims: { ...lastHudData.dims },
        startHudCenter: lastHudData.center ? { ...lastHudData.center } : { x: e.clientX, y: e.clientY },
        axisVec2D: (() => {
          if (kind === 'top-h' && lastHudData.topHandle && lastHudData.topBase) {
            const pxH = Math.max(10, Math.abs(lastHudData.topBase.y - lastHudData.topHandle.y));
            return { ux: 0, uy: -1, pxPerMm: Math.max(0.5, pxH / Math.max(2, lastHudData.dims.h)) };
          }
          const c = lastHudData.center;
          const end = kind === 'axis-x' ? lastHudData.axisX
            : kind === 'axis-y' ? lastHudData.axisY
            : kind === 'axis-z' ? lastHudData.axisZ
            : lastHudData.topHandle;
          if (!c || !end) return { ux: 0, uy: -1, pxPerMm: 2 };
          const dx = end.x - c.x, dy = end.y - c.y;
          const len = Math.max(12, Math.hypot(dx, dy));
          const worldLen = Math.max(26, Math.min(64, Math.max(lastHudData.dims.w, lastHudData.dims.d, lastHudData.dims.h) * 0.52 + 18));
          return { ux: dx / len, uy: dy / len, pxPerMm: Math.max(0.4, len / worldLen) };
        })(),
        snapshots: targets.map((o) => ({
          obj: o,
          pos: [...o.pos],
          scale: [...o.scale],
          minZ: E.getObjectWorldBounds(o).min[2],
        })),
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const snapStep = !e.altKey ? SNAP_STEPS[state.snapIdx] : 0;
      const snap = (v, step) => step > 0 ? Math.round(v / step) * step : Number(v.toFixed(1));

      if (drag.kind.startsWith('corner')) {
        const hit = viewport._intersectPlaneZ(e.clientX, e.clientY, drag.planeZ);
        let factor = 1;
        if (hit) {
          const dist = Math.hypot(hit[0] - drag.center[0], hit[1] - drag.center[1]);
          factor = Math.max(0.15, Math.min(4.5, dist / drag.startDistXY));
        } else {
          factor = Math.max(0.15, Math.min(4.5, 1 + (e.clientX - drag.startX) * 0.005));
        }
        const uniform = state.lockRatio && !e.shiftKey;
        for (const s of drag.snapshots) {
          s.obj.scale[0] = Number((s.scale[0] * factor).toFixed(3));
          s.obj.scale[1] = Number((s.scale[1] * factor).toFixed(3));
          if (uniform) s.obj.scale[2] = Number((s.scale[2] * factor).toFixed(3));
          // Keep object grounded at original minZ
          const curMinZ = E.getObjectWorldBounds(s.obj).min[2];
          s.obj.pos[2] = Number((s.obj.pos[2] + (s.minZ - curMinZ)).toFixed(2));
        }
      } else if (drag.kind === 'top-h') {
        const dy = drag.startY - e.clientY;
        const deltaMm = dy / Math.max(0.8, drag.axisVec2D.pxPerMm);
        const targetH = Math.max(2, snap(drag.startDims.h + deltaMm, snapStep ? Math.min(snapStep, 1) : 0));
        const factor = targetH / Math.max(1, drag.startDims.h);
        for (const s of drag.snapshots) {
          s.obj.scale[2] = Number((s.scale[2] * factor).toFixed(3));
          const curMinZ = E.getObjectWorldBounds(s.obj).min[2];
          s.obj.pos[2] = Number((s.obj.pos[2] + (s.minZ - curMinZ)).toFixed(2));
        }
      } else if (drag.kind.startsWith('axis-')) {
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        const projPx = dx * drag.axisVec2D.ux + dy * drag.axisVec2D.uy;
        const deltaMm = snap(projPx / drag.axisVec2D.pxPerMm, snapStep);
        const axisIdx = drag.kind === 'axis-x' ? 0 : drag.kind === 'axis-y' ? 1 : 2;
        for (const s of drag.snapshots) {
          let nextVal = s.pos[axisIdx] + deltaMm;
          if (axisIdx === 2) nextVal = Math.max(0, nextVal);
          else nextVal = Math.max(-145, Math.min(145, nextVal));
          s.obj.pos[axisIdx] = Number(nextVal.toFixed(1));
        }
      }

      syncInspectorNumericFields();
      syncStatsAndBadges();
    });

    const endDrag = () => {
      if (!drag) return;
      drag.el.classList.remove('is-dragging');
      drag = null;
      syncAll();
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  })();

  /* ---------- Selection Helpers ---------- */
  function getPrimarySelected() {
    return state.objects.find((o) => o.id === state.selectedId) || null;
  }

  function getSelectedObjects() {
    if (state.selectedIds.size) {
      const list = state.objects.filter((o) => state.selectedIds.has(o.id));
      if (list.length) return list;
    }
    const p = getPrimarySelected();
    return p ? [p] : [];
  }

  function selectObject(id, additive = false) {
    if (!id) {
      state.selectedId = null;
      state.selectedIds.clear();
    } else if (additive) {
      if (state.selectedIds.has(id) && state.selectedIds.size > 1) {
        state.selectedIds.delete(id);
        state.selectedId = Array.from(state.selectedIds).pop() || null;
      } else {
        state.selectedIds.add(id);
        state.selectedId = id;
      }
    } else {
      state.selectedId = id;
      state.selectedIds = new Set([id]);
    }
    syncAll();
  }

  /* ---------- Undo / Redo History ---------- */
  function cloneObjectsSnapshot(objs) {
    return objs.map((o) => ({
      id: o.id,
      name: o.name,
      kind: o.kind,
      params: o.params ? JSON.parse(JSON.stringify(o.params)) : {},
      filament: o.filament,
      visible: o.visible !== false,
      pos: [...o.pos],
      rot: [...o.rot],
      scale: [...o.scale],
      extraGrid: o.extraGrid || null,
      mesh: o.mesh, // reuse existing GPU-cached mesh reference
    }));
  }

  function pushHistory() {
    state.history = state.history.slice(0, state.histIdx + 1);
    state.history.push({
      objects: cloneObjectsSnapshot(state.objects),
      selectedId: state.selectedId,
      selectedIds: Array.from(state.selectedIds),
    });
    if (state.history.length > 45) state.history.shift();
    state.histIdx = state.history.length - 1;
    updateUndoButtons();
  }

  function restoreHistory(idx) {
    const snap = state.history[idx];
    if (!snap) return;
    state.histIdx = idx;
    state.objects = cloneObjectsSnapshot(snap.objects);
    state.selectedId = snap.selectedId;
    state.selectedIds = new Set(snap.selectedIds || (snap.selectedId ? [snap.selectedId] : []));
    syncAll();
    updateUndoButtons();
  }

  function updateUndoButtons() {
    $('btn-undo').disabled = state.histIdx <= 0;
    $('btn-redo').disabled = state.histIdx >= state.history.length - 1;
  }

  /* ---------- Shape Factory (24 Buildable Objects) ---------- */
  const SHAPE_DEFS = {
    box:          { name: 'Quader',           kind: 'box',        fil: 'pearl',   params: { w: 46, d: 46, h: 28, hollow: false, wall: 3.2 } },
    roundedbox:   { name: 'Soft-Block',       kind: 'roundedbox', fil: 'pearl',   params: { w: 52, d: 48, h: 26, radius: 10 } },
    cylinder:     { name: 'Zylinder',         kind: 'cylinder',   fil: 'gold',    params: { diameter: 46, topDiameter: 46, h: 38, segs: 44, hollow: false, wall: 3.2 } },
    'hollow-cyl': { name: 'Hohl-Topf',        kind: 'cylinder',   fil: 'pearl',   params: { diameter: 58, topDiameter: 58, h: 48, segs: 48, hollow: true, wall: 3.4, floorH: 3.5 } },
    tube:         { name: 'Rohr / Hülse',     kind: 'tube',       fil: 'silver',  params: { diameter: 50, wall: 4.5, h: 44 } },
    cone:         { name: 'Kegel',            kind: 'cone',       fil: 'gold',    params: { diameter: 46, h: 52 } },
    pyramid:      { name: 'Pyramide',         kind: 'pyramid',    fil: 'metgold', params: { diameter: 48, h: 50 } },
    wedge:        { name: 'Keil / Rampe',     kind: 'wedge',      fil: 'silver',  params: { w: 54, d: 42, h: 30 } },
    sphere:       { name: 'Kugel',            kind: 'sphere',     fil: 'magenta', params: { diameter: 42 } },
    dome:         { name: 'Kuppel',           kind: 'dome',       fil: 'pearl',   params: { diameter: 54 } },
    ring:         { name: 'Ring / Torus',     kind: 'ring',       fil: 'gold',    params: { diameter: 68, tube: 14 } },
    hex:          { name: 'Sechseck-Sockel',  kind: 'hex',        fil: 'carbon',  params: { diameter: 54, h: 22, sides: 6, hollow: false, wall: 3.2 } },
    wreath:       { name: 'Adventskranz-Ring', kind: 'wreath',    fil: 'pearl',   params: { diameter: 220, ringWidth: 46, height: 30, style: 'spiral', ribs: 24, twist: 1.2 } },
    'cup-led':    { name: 'LED-Halter Ø39,5', kind: 'cup',        fil: 'gold',    params: { innerD: 39.8, wall: 4.2, h: 16, floorH: 5.5 } },
    'cup-stumpe': { name: 'Stumpe-Halter Ø52', kind: 'cup',       fil: 'gold',    params: { innerD: 52.5, wall: 4.4, h: 20, floorH: 5.5 } },
    'cup-stab':   { name: 'Stabkerze Ø22',    kind: 'cup',        fil: 'metgold', params: { innerD: 22.5, wall: 4.0, h: 26, floorH: 5.5 } },
    star:         { name: '3D-Stern',         kind: 'star',       fil: 'magenta', params: { diameter: 36, points: 5, h: 10 } },
    tree:         { name: 'Mini-Tanne',       kind: 'tree',       fil: 'emerald', params: { diameter: 34, h: 52 } },
    snowflake:    { name: 'Schneeflocke',     kind: 'snowflake',  fil: 'pure',    params: { diameter: 74, arms: 6, h: 8 } },
    heart:        { name: '3D-Herz',          kind: 'heart',      fil: 'pink',    params: { size: 46, h: 12 } },
    diamond:      { name: 'Atelier-Diamant',  kind: 'diamond',    fil: 'gold',    params: { diameter: 44, h: 48 } },
    plaque:       { name: 'Gravur-Plakette',  kind: 'plaque',     fil: 'carbon',  params: { shape: 'rounded', w: 120, d: 40, thick: 4.6, keyring: false } },
    eyelet:       { name: 'Anhänger-Öse',     kind: 'eyelet',     fil: 'gold',    params: { diameter: 18, h: 5 } },
    vase:         { name: 'Spiral-Vase',      kind: 'vase',       fil: 'pearl',   params: { shape: 'tulip', h: 155, radius: 44, wall: 3.2, flutes: 18, twist: 135 } },
  };

  function makeUniqueId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function addShape(shapeKey, customPos = null) {
    const def = SHAPE_DEFS[shapeKey];
    if (!def) return;
    pushHistory();
    let pos = customPos ? [...customPos] : [0, 0, 0];
    if (!customPos && state.objects.length > 0 && shapeKey !== 'wreath') {
      const offset = (state.objects.length % 5) * 14 - 28;
      pos = [offset, offset * 0.5, 0];
    }
    const obj = {
      id: makeUniqueId(def.kind),
      name: def.name,
      kind: def.kind,
      params: { ...def.params },
      filament: def.fil,
      visible: true,
      pos,
      rot: [0, 0, 0],
      scale: [1, 1, 1],
      extraGrid: null,
      mesh: E.createMeshByKind(def.kind, def.params),
    };
    state.objects.push(obj);
    selectObject(obj.id, false);
    if (rightDrawer.classList.contains('is-collapsed')) rightDrawer.classList.remove('is-collapsed');
    showToast(`${def.name} auf Bauplatte hinzugefügt`);
  }

  function loadPreset(presetKey) {
    pushHistory();
    state.activePreset = presetKey;
    let objs;
    if (presetKey === 'adventskranz-split') {
      objs = E.buildEditablePreset('adventskranz', { diameter: 280, ringWidth: 48, height: 30, style: 'spiral', split4: true });
      $('j3d-proj-title').value = 'XL-Adventskranz (4 Steck-Teile)';
    } else {
      objs = E.buildEditablePreset(presetKey, {}, state.uploadedGrid);
      const titles = {
        adventskranz: 'Adventskranz Atelier',
        vase: 'Skulpturale Spiral-Vase',
        plakette: '3D-Plakette Atelier',
        leuchte: 'LED-Leuchte & Lithophan',
        skulptur: 'Möbius-Skulptur',
        frei: 'Freies 3D-Projekt',
      };
      $('j3d-proj-title').value = titles[presetKey] || 'J3D Entwurf';
    }
    state.objects = objs;
    state.selectedId = objs[0]?.id || null;
    state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();

    document.querySelectorAll('.j3d-preset-card').forEach((c) => {
      c.classList.toggle('is-active', c.dataset.preset === presetKey);
    });
    viewport.setCameraPreset('iso');
    const st = E.computeSceneStats(objs, state.layerHeight);
    if (st.h > 90) {
      viewport.cam.target = [0, 0, Math.round(st.h * 0.48)];
      viewport.cam.dist = Math.max(430, Math.round(st.h * 2.55));
      viewport.cam.pitch = 0.36;
    }
    syncAll();
    showToast(`Vorlage geladen (${objs.length} editierbare Teile)`);
  }

  /* ---------- Rebuild Parametric Mesh Safely ---------- */
  function rebuildObjectMesh(obj) {
    if (!obj || obj.kind === 'mesh-static') return;
    obj.mesh = E.createMeshByKind(obj.kind, obj.params, obj.extraGrid);
  }

  /* ---------- True Geometric Mirror (Baked X or Y Reflection) ---------- */
  function mirrorSelected(axisIdx) {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    pushHistory();
    for (const obj of targets) {
      if (!obj.mesh) continue;
      const src = obj.mesh.positions;
      const mb = new E.MeshBuilder();
      for (let i = 0; i < src.length; i += 9) {
        const a = [src[i], src[i + 1], src[i + 2]];
        const b = [src[i + 3], src[i + 4], src[i + 5]];
        const c = [src[i + 6], src[i + 7], src[i + 8]];
        a[axisIdx] = -a[axisIdx];
        b[axisIdx] = -b[axisIdx];
        c[axisIdx] = -c[axisIdx];
        // Reverse triangle winding so outward normals stay watertight!
        mb.addTri(a, c, b);
      }
      obj.mesh = mb.finalize(false);
      obj.kind = 'mesh-static';
    }
    syncAll();
    showToast(`Entlang ${axisIdx === 0 ? 'X' : 'Y'}-Achse gespiegelt`);
  }

  /* ---------- Align Tool (Single-Object → Bed/Center, Multi-Select → Shared Bounds) ---------- */
  function alignSelected(mode) {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    pushHistory();

    if (mode === 'bedZ') {
      for (const o of targets) {
        const b = E.getObjectWorldBounds(o);
        o.pos[2] = Number((o.pos[2] - b.min[2]).toFixed(1));
      }
      syncAll();
      showToast('Auf X2D-Druckbett (Z = 0) abgesetzt');
      return;
    }

    let refMinX = -120, refMaxX = 120, refMinY = -120, refMaxY = 120;
    if (targets.length > 1) {
      refMinX = Infinity; refMaxX = -Infinity; refMinY = Infinity; refMaxY = -Infinity;
      for (const o of targets) {
        const b = E.getObjectWorldBounds(o);
        refMinX = Math.min(refMinX, b.min[0]); refMaxX = Math.max(refMaxX, b.max[0]);
        refMinY = Math.min(refMinY, b.min[1]); refMaxY = Math.max(refMaxY, b.max[1]);
      }
    }
    const refCx = targets.length > 1 ? (refMinX + refMaxX) * 0.5 : 0;
    const refCy = targets.length > 1 ? (refMinY + refMaxY) * 0.5 : 0;

    for (const o of targets) {
      const b = E.getObjectWorldBounds(o);
      const cx = (b.min[0] + b.max[0]) * 0.5;
      const cy = (b.min[1] + b.max[1]) * 0.5;
      if (mode === 'minX')    o.pos[0] = Number((o.pos[0] + (refMinX - b.min[0])).toFixed(1));
      if (mode === 'centerX') o.pos[0] = Number((o.pos[0] + (refCx - cx)).toFixed(1));
      if (mode === 'maxX')    o.pos[0] = Number((o.pos[0] + (refMaxX - b.max[0])).toFixed(1));
      if (mode === 'minY')    o.pos[1] = Number((o.pos[1] + (refMinY - b.min[1])).toFixed(1));
      if (mode === 'centerY') o.pos[1] = Number((o.pos[1] + (refCy - cy)).toFixed(1));
      if (mode === 'maxY')    o.pos[1] = Number((o.pos[1] + (refMaxY - b.max[1])).toFixed(1));
    }
    syncAll();
    showToast('Ausgerichtet');
  }

  /* ---------- Merge Selected Objects into 1 Watertight Mesh ---------- */
  function mergeSelected() {
    const targets = getSelectedObjects();
    if (targets.length < 2) {
      showToast('Bitte mindestens 2 Teile wählen (Shift + Klick)');
      return;
    }
    pushHistory();
    const res = E.mergeObjectsToMesh(targets);
    if (!res) return;
    const primary = targets[0];
    const idSet = new Set(targets.map((t) => t.id));
    state.objects = state.objects.filter((o) => !idSet.has(o.id));
    const mergedObj = {
      id: makeUniqueId('merged'),
      name: `${primary.name} + ${targets.length - 1} vereint`,
      kind: 'mesh-static',
      params: {},
      filament: primary.filament,
      visible: true,
      pos: res.pos,
      rot: [0, 0, 0],
      scale: [1, 1, 1],
      extraGrid: null,
      mesh: res.mesh,
    };
    state.objects.push(mergedObj);
    selectObject(mergedObj.id, false);
    showToast(`${targets.length} Teile zu 1 Druckkörper vereint`);
  }

  /* ---------- Radial & Linear Pattern Arrays ---------- */
  function createRadialArray(count) {
    const obj = getPrimarySelected();
    if (!obj) return;
    const radius = Math.max(15, Math.min(130, Number($('insp-arr-radius').value) || 85));
    pushHistory();
    const zPos = obj.pos[2];
    const newIds = [obj.id];

    // Move primary to angle 0 on circle, add (count - 1) copies evenly around 360°
    obj.pos[0] = Number(radius.toFixed(1));
    obj.pos[1] = 0;
    obj.rot[2] = 0;

    for (let i = 1; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const clone = {
        id: makeUniqueId(obj.kind),
        name: `${obj.name} #${i + 1}`,
        kind: obj.kind,
        params: JSON.parse(JSON.stringify(obj.params || {})),
        filament: obj.filament,
        visible: true,
        pos: [Number((Math.cos(ang) * radius).toFixed(1)), Number((Math.sin(ang) * radius).toFixed(1)), zPos],
        rot: [obj.rot[0], obj.rot[1], Math.round((ang * 180) / Math.PI)],
        scale: [...obj.scale],
        extraGrid: obj.extraGrid || null,
        mesh: obj.mesh,
      };
      state.objects.push(clone);
      newIds.push(clone.id);
    }
    state.selectedIds = new Set(newIds);
    syncAll();
    showToast(`Kreis-Muster ×${count} (Radius ${radius} mm) erstellt`);
  }

  function createLinearArray(count) {
    const obj = getPrimarySelected();
    if (!obj) return;
    const gap = Math.max(2, Number($('insp-arr-gap').value) || 10);
    const dims = E.getExactDimensions(obj);
    const stepX = dims.w + gap;
    pushHistory();
    const totalW = stepX * (count - 1);
    const startX = -totalW * 0.5;
    obj.pos[0] = Number(startX.toFixed(1));
    const newIds = [obj.id];

    for (let i = 1; i < count; i++) {
      const clone = {
        id: makeUniqueId(obj.kind),
        name: `${obj.name} #${i + 1}`,
        kind: obj.kind,
        params: JSON.parse(JSON.stringify(obj.params || {})),
        filament: obj.filament,
        visible: true,
        pos: [Number((startX + i * stepX).toFixed(1)), obj.pos[1], obj.pos[2]],
        rot: [...obj.rot],
        scale: [...obj.scale],
        extraGrid: obj.extraGrid || null,
        mesh: obj.mesh,
      };
      state.objects.push(clone);
      newIds.push(clone.id);
    }
    state.selectedIds = new Set(newIds);
    syncAll();
    showToast(`Reihen-Muster ×${count} (${gap} mm Abstand) erstellt`);
  }

  /* ---------- Duplicate, Delete, Stack, Hollow ---------- */
  function duplicateSelected() {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    pushHistory();
    const newIds = [];
    for (const o of targets) {
      const copy = {
        id: makeUniqueId(o.kind),
        name: `${o.name} Kopie`,
        kind: o.kind,
        params: JSON.parse(JSON.stringify(o.params || {})),
        filament: o.filament,
        visible: true,
        pos: [Number((o.pos[0] + 18).toFixed(1)), Number((o.pos[1] + 12).toFixed(1)), o.pos[2]],
        rot: [...o.rot],
        scale: [...o.scale],
        extraGrid: o.extraGrid || null,
        mesh: o.mesh,
      };
      state.objects.push(copy);
      newIds.push(copy.id);
    }
    state.selectedId = newIds[0];
    state.selectedIds = new Set(newIds);
    syncAll();
    showToast(`${newIds.length} Teil(e) dupliziert`);
  }

  function deleteSelected() {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    pushHistory();
    const delSet = new Set(targets.map((t) => t.id));
    state.objects = state.objects.filter((o) => !delSet.has(o.id));
    state.selectedId = state.objects[0]?.id || null;
    state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
    syncAll();
    showToast(`${delSet.size} Teil(e) entfernt`);
  }

  function stackSelectedOnTop() {
    const obj = getPrimarySelected();
    if (!obj) return;
    const others = state.objects.filter((o) => o.id !== obj.id && o.visible !== false && o.mesh);
    if (!others.length) {
      showToast('Kein anderes Objekt zum Stapeln vorhanden');
      return;
    }
    pushHistory();
    let maxZ = 0;
    for (const o of others) {
      const b = E.getObjectWorldBounds(o);
      if (b.max[2] > maxZ) maxZ = b.max[2];
    }
    const myB = E.getObjectWorldBounds(obj);
    obj.pos[2] = Number((obj.pos[2] + (maxZ - myB.min[2] - 0.4)).toFixed(1));
    syncAll();
    showToast(`Auf Z = ${maxZ.toFixed(1)} mm gestapelt`);
  }

  function toggleHollowSelected() {
    const obj = getPrimarySelected();
    if (!obj) return;
    if (!['box', 'cylinder', 'hex'].includes(obj.kind)) {
      showToast('Aushöhlen direkt für Quader, Zylinder & Sechseck verfügbar');
      return;
    }
    pushHistory();
    obj.params.hollow = !obj.params.hollow;
    if (obj.params.hollow && !obj.params.wall) obj.params.wall = 3.2;
    rebuildObjectMesh(obj);
    syncAll();
    showToast(obj.params.hollow ? 'Objekt ausgehöhlt (3,2 mm Wand)' : 'Wieder massiv gefüllt');
  }

  /* ---------- Exact Millimeter Sizing Handlers ---------- */
  function applyExactDimension(axisIdx, rawVal) {
    const targetMm = Number(rawVal);
    if (!Number.isFinite(targetMm) || targetMm < 1) return;
    const targets = getSelectedObjects();
    if (!targets.length) return;
    const primary = targets[0];
    const curDims = E.getExactDimensions(primary);
    const curVal = axisIdx === 0 ? curDims.w : axisIdx === 1 ? curDims.d : curDims.h;
    if (curVal < 0.1 || Math.abs(targetMm - curVal) < 0.05) return;

    pushHistory();
    const factor = targetMm / curVal;
    for (const o of targets) {
      const prevMinZ = E.getObjectWorldBounds(o).min[2];
      if (state.lockRatio) {
        o.scale[0] = Number((o.scale[0] * factor).toFixed(4));
        o.scale[1] = Number((o.scale[1] * factor).toFixed(4));
        o.scale[2] = Number((o.scale[2] * factor).toFixed(4));
      } else {
        o.scale[axisIdx] = Number((o.scale[axisIdx] * factor).toFixed(4));
      }
      const nextMinZ = E.getObjectWorldBounds(o).min[2];
      o.pos[2] = Number(Math.max(0, o.pos[2] + (prevMinZ - nextMinZ)).toFixed(2));
    }
    syncAll();
  }

  function multiplySelectedScale(mul) {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    pushHistory();
    for (const o of targets) {
      const prevMinZ = E.getObjectWorldBounds(o).min[2];
      o.scale[0] = Number((o.scale[0] * mul).toFixed(4));
      o.scale[1] = Number((o.scale[1] * mul).toFixed(4));
      o.scale[2] = Number((o.scale[2] * mul).toFixed(4));
      const nextMinZ = E.getObjectWorldBounds(o).min[2];
      o.pos[2] = Number(Math.max(0, o.pos[2] + (prevMinZ - nextMinZ)).toFixed(2));
    }
    syncAll();
    showToast(`Größe auf ${Math.round(mul * 100)}% angepasst`);
  }

  function fitSelectedTo240() {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const o of targets) {
      const b = E.getObjectWorldBounds(o);
      minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]);
      minY = Math.min(minY, b.min[1]); maxY = Math.max(maxY, b.max[1]);
      minZ = Math.min(minZ, b.min[2]); maxZ = Math.max(maxZ, b.max[2]);
    }
    const maxSpan = Math.max(maxX - minX, maxY - minY, maxZ - minZ);
    if (maxSpan < 1) return;
    pushHistory();
    const factor = 240 / maxSpan;
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    for (const o of targets) {
      o.scale = o.scale.map((s) => Number((s * factor).toFixed(4)));
      o.pos[0] = Number(((o.pos[0] - cx) * factor).toFixed(1));
      o.pos[1] = Number(((o.pos[1] - cy) * factor).toFixed(1));
      const b = E.getObjectWorldBounds(o);
      o.pos[2] = Number((o.pos[2] - b.min[2]).toFixed(1));
    }
    syncAll();
    showToast('Exakt auf 240 mm X2D-Baufläche skaliert');
  }

  /* ---------- Built-in 2D Freehand Sketchpad → 3D Extruder ---------- */
  const sketchCanvas = $('j3d-sketch-pad');
  const sketchWrap = $('j3d-sketch-wrap');
  const sketchCtx = sketchCanvas.getContext('2d');
  let sketchErasing = false;
  let sketchHasInk = false;

  function clearSketchPad() {
    sketchCtx.fillStyle = '#000000';
    sketchCtx.fillRect(0, 0, sketchCanvas.width, sketchCanvas.height);
    sketchHasInk = false;
    sketchWrap.classList.remove('has-ink');
  }
  clearSketchPad();

  (() => {
    let drawing = false, lx = 0, ly = 0;
    const getPt = (e) => {
      const r = sketchCanvas.getBoundingClientRect();
      return [
        ((e.clientX - r.left) / r.width) * sketchCanvas.width,
        ((e.clientY - r.top) / r.height) * sketchCanvas.height,
      ];
    };
    sketchCanvas.addEventListener('pointerdown', (e) => {
      sketchCanvas.setPointerCapture(e.pointerId);
      drawing = true;
      [lx, ly] = getPt(e);
      sketchCtx.fillStyle = sketchErasing ? '#000000' : '#ffffff';
      const br = Number($('sketch-brush').value) || 10;
      sketchCtx.beginPath();
      sketchCtx.arc(lx, ly, br * 0.5, 0, Math.PI * 2);
      sketchCtx.fill();
      if (!sketchErasing) {
        sketchHasInk = true;
        sketchWrap.classList.add('has-ink');
      }
    });
    sketchCanvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const [x, y] = getPt(e);
      sketchCtx.strokeStyle = sketchErasing ? '#000000' : '#ffffff';
      sketchCtx.lineWidth = Number($('sketch-brush').value) || 10;
      sketchCtx.lineCap = 'round';
      sketchCtx.lineJoin = 'round';
      sketchCtx.beginPath();
      sketchCtx.moveTo(lx, ly);
      sketchCtx.lineTo(x, y);
      sketchCtx.stroke();
      lx = x; ly = y;
      if (!sketchErasing) {
        sketchHasInk = true;
        sketchWrap.classList.add('has-ink');
      }
    });
    sketchCanvas.addEventListener('pointerup', () => { drawing = false; });
    sketchCanvas.addEventListener('pointercancel', () => { drawing = false; });
  })();

  $('sketch-brush').addEventListener('input', (e) => {
    $('sketch-brush-v').textContent = `${e.target.value} px`;
  });
  $('btn-sketch-erase').addEventListener('click', (e) => {
    sketchErasing = !sketchErasing;
    e.currentTarget.classList.toggle('j3d-btn--active', sketchErasing);
  });
  $('btn-sketch-clear').addEventListener('click', clearSketchPad);

  function rasterizeCroppedSketch(srcCanvas, res = 62) {
    const w = srcCanvas.width, h = srcCanvas.height;
    const ctx = srcCanvas.getContext('2d');
    const img = ctx.getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (img[(y * w + x) * 4] > 40) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return E.rasterizeImageToGrid(srcCanvas, res);
    const pad = 6;
    const sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad);
    const sw = Math.min(w - sx, (maxX - minX) + pad * 2);
    const sh = Math.min(h - sy, (maxY - minY) + pad * 2);
    const side = Math.max(sw, sh);
    const crop = document.createElement('canvas');
    crop.width = side; crop.height = side;
    const cctx = crop.getContext('2d');
    cctx.fillStyle = '#000000';
    cctx.fillRect(0, 0, side, side);
    cctx.drawImage(srcCanvas, sx, sy, sw, sh, (side - sw) * 0.5, (side - sh) * 0.5, sw, sh);
    return E.rasterizeImageToGrid(crop, res);
  }

  $('btn-sketch-to-3d').addEventListener('click', () => {
    if (!sketchHasInk) {
      showToast('Bitte zuerst kurz auf das schwarze Feld zeichnen');
      return;
    }
    const grid = rasterizeCroppedSketch(sketchCanvas, 62);
    const mode = $('sketch-mode').value || 'silhouette';
    const params = { sizeMm: 72, baseH: 2.2, depthH: 8.0, mode, threshold: 0.28, invert: false };
    pushHistory();
    const pos = state.objects.length ? [0, -68, 0] : [0, 0, 0];
    const obj = {
      id: makeUniqueId('sketch'),
      name: mode === 'silhouette' ? '3D-Skizze (Ausstanzung)' : '3D-Skizze (Relief)',
      kind: 'heightmap',
      params,
      filament: 'gold',
      visible: true,
      pos,
      rot: [0, 0, 0],
      scale: [1, 1, 1],
      extraGrid: grid,
      mesh: E.createMeshByKind('heightmap', params, grid),
    };
    state.objects.push(obj);
    selectObject(obj.id, false);
    showToast('Freihand-Skizze als 72 mm 3D-Druckobjekt extrudiert');
  });

  /* ---------- 12 Trademark-Free Atelier Motifs + Graphic Upload ---------- */
  const motifGridEl = $('j3d-motif-grid');
  E.SAFE_MOTIFS.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'j3d-motif-btn';
    btn.title = `${m.label} als 3D-Relief einfügen`;
    btn.innerHTML = `<svg viewBox="0 0 100 100">${m.svg}</svg><span>${m.label}</span>`;
    btn.addEventListener('click', async () => {
      try {
        const grid = await E.loadSvgStringToGrid(m.svg, 56);
        const params = {
          sizeMm: Number($('graphic-size').value) || 68,
          baseH: 2.0,
          depthH: Number($('graphic-depth').value) || 4.2,
          mode: $('graphic-mode').value || 'relief',
          threshold: 0.35,
          invert: false,
        };
        pushHistory();
        const obj = {
          id: makeUniqueId('motif'),
          name: `3D-Motiv: ${m.label}`,
          kind: 'heightmap',
          params,
          filament: 'gold',
          visible: true,
          pos: [0, 0, 0],
          rot: [0, 0, 0],
          scale: [1, 1, 1],
          extraGrid: grid,
          mesh: E.createMeshByKind('heightmap', params, grid),
        };
        state.objects.push(obj);
        selectObject(obj.id, false);
        showToast(`Markenfreies Motiv „${m.label}“ als 3D eingefügt`);
      } catch (err) {
        console.error(err);
        showToast('Motiv konnte nicht geladen werden');
      }
    });
    motifGridEl.appendChild(btn);
  });

  function setUploadedImageElement(imgEl, label) {
    state.uploadedGrid = E.rasterizeImageToGrid(imgEl, 60);
    state.uploadedName = label;
    const prev = $('j3d-upload-preview');
    prev.src = imgEl.src;
    prev.classList.add('is-visible');
  }

  $('input-graphic-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const alertEl = $('graphic-tm-alert');
    const blocked = findBlockedBrand(file.name);
    if (blocked) {
      alertEl.textContent = `Markenschutz-Filter: Dateiname enthält geschützte Marke („${blocked}“). Bitte nur eigene oder lizenzfreie Motive verwenden.`;
      alertEl.classList.add('is-visible');
      e.target.value = '';
      return;
    }
    alertEl.classList.remove('is-visible');
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setUploadedImageElement(img, file.name.replace(/\.[^.]+$/, ''));
      showToast(`Grafik „${file.name}“ bereit zur 3D-Umwandlung`);
    };
    img.src = url;
  });

  $('btn-demo-graphic').addEventListener('click', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#000"/><circle cx="60" cy="60" r="48" fill="none" stroke="#fff" stroke-width="6"/><polygon points="60,18 71,45 100,47 78,65 85,94 60,78 35,94 42,65 20,47 49,45" fill="#fff"/></svg>`;
    const img = new Image();
    img.onload = () => {
      setUploadedImageElement(img, 'Atelier-Stern-Wappen');
      $('chk-trademark-ok').checked = true;
      $('graphic-tm-alert').classList.remove('is-visible');
      showToast('Demo-Wappen geladen — klicke „In 3D auf Bauplatte setzen“');
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

  $('graphic-size').addEventListener('input', (e) => { $('graphic-size-v').textContent = `${e.target.value} mm`; });
  $('graphic-depth').addEventListener('input', (e) => { $('graphic-depth-v').textContent = `${Number(e.target.value).toFixed(1)} mm`; });

  $('btn-insert-graphic').addEventListener('click', () => {
    const alertEl = $('graphic-tm-alert');
    if (!state.uploadedGrid) {
      alertEl.textContent = 'Bitte zuerst ein Bild hochladen oder „Demo-Motiv laden“ klicken.';
      alertEl.classList.add('is-visible');
      return;
    }
    if (!$('chk-trademark-ok').checked) {
      alertEl.textContent = 'Bitte zuerst das Rechte-Häkchen bestätigen (Markenschutz-Pflicht).';
      alertEl.classList.add('is-visible');
      return;
    }
    alertEl.classList.remove('is-visible');
    const mode = $('graphic-mode').value || 'relief';
    const params = {
      sizeMm: Number($('graphic-size').value) || 68,
      baseH: 2.2,
      depthH: Number($('graphic-depth').value) || 4.2,
      mode,
      threshold: 0.36,
      invert: false,
    };
    pushHistory();
    const obj = {
      id: makeUniqueId('graphic'),
      name: `3D-Grafik: ${state.uploadedName || 'Motiv'}`,
      kind: 'heightmap',
      params,
      filament: mode === 'lithophane' ? 'pure' : 'gold',
      visible: true,
      pos: [0, 0, 0],
      rot: [0, 0, 0],
      scale: [1, 1, 1],
      extraGrid: state.uploadedGrid,
      mesh: E.createMeshByKind('heightmap', params, state.uploadedGrid),
    };
    state.objects.push(obj);
    selectObject(obj.id, false);
    showToast('Grafik als echtes 3D-Objekt auf Bauplatte gesetzt');
  });

  /* ---------- 3D Text & Curved Ring Text ---------- */
  $('add-text-size').addEventListener('input', (e) => { $('add-text-size-v').textContent = `${e.target.value} mm`; });
  $('add-text-depth').addEventListener('input', (e) => { $('add-text-depth-v').textContent = `${Number(e.target.value).toFixed(1)} mm`; });
  $('add-text-arc').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    $('add-text-arc-v').textContent = v < 20 ? 'Gerade' : `R = ${v} mm`;
  });

  $('btn-add-text').addEventListener('click', () => {
    const raw = ($('add-text-val').value || '').trim();
    const alertEl = $('text-tm-alert');
    if (!raw) {
      showToast('Bitte einen 3D-Text eingeben');
      return;
    }
    const blocked = findBlockedBrand(raw);
    if (blocked) {
      alertEl.textContent = `Markenschutz: „${blocked}“ ist geschützt und kann nicht als 3D-Schriftzug erstellt werden.`;
      alertEl.classList.add('is-visible');
      return;
    }
    alertEl.classList.remove('is-visible');
    const arcRadius = Number($('add-text-arc').value) || 0;
    const params = {
      text: raw,
      size: Number($('add-text-size').value) || 14,
      depth: Number($('add-text-depth').value) || 4,
      arcRadius: arcRadius >= 20 ? arcRadius : 0,
    };
    pushHistory();
    const obj = {
      id: makeUniqueId('text'),
      name: `3D-Text „${raw.slice(0, 14)}“`,
      kind: 'text',
      params,
      filament: 'gold',
      visible: true,
      pos: [0, -75, 0],
      rot: [0, 0, 0],
      scale: [1, 1, 1],
      extraGrid: null,
      mesh: E.createMeshByKind('text', params),
    };
    state.objects.push(obj);
    selectObject(obj.id, false);
    showToast(params.arcRadius ? `Gebogener 3D-Text (R=${params.arcRadius} mm) erstellt` : `3D-Text „${raw}“ hinzugefügt`);
  });

  /* ---------- Inspector Rendering (10 Filaments + Dynamic Form Parameters) ---------- */
  const swatchContainer = $('insp-swatches');
  Object.values(E.FILAMENTS).forEach((fil) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'j3d-swatch';
    btn.dataset.fil = fil.id;
    btn.title = `${fil.name} (${fil.temp} °C)`;
    btn.style.background = `linear-gradient(145deg, ${fil.hex}, ${fil.hex}cc)`;
    btn.addEventListener('click', () => {
      const targets = getSelectedObjects();
      if (!targets.length) return;
      pushHistory();
      targets.forEach((o) => { o.filament = fil.id; });
      syncAll();
    });
    swatchContainer.appendChild(btn);
  });

  function renderShapeParams(obj) {
    const card = $('card-shape-params');
    const slot = $('insp-params-slot');
    const lbl = $('insp-kind-lbl');
    slot.innerHTML = '';

    if (!obj || obj.kind === 'mesh-static') {
      card.style.display = 'none';
      return;
    }
    card.style.display = '';
    lbl.textContent = obj.kind.toUpperCase();

    const addSlider = (label, key, min, max, step, unit = 'mm', fmt = null) => {
      const val = obj.params[key] ?? min;
      const row = document.createElement('div');
      row.className = 'j3d-slider-row';
      const head = document.createElement('div');
      head.className = 'j3d-slider-lbl';
      const spanL = document.createElement('span');
      spanL.textContent = label;
      const spanV = document.createElement('span');
      spanV.className = 'j3d-slider-val';
      spanV.textContent = fmt ? fmt(val) : `${val} ${unit}`;
      head.append(spanL, spanV);

      const input = document.createElement('input');
      input.type = 'range';
      input.className = 'j3d-range';
      input.min = min; input.max = max; input.step = step; input.value = val;
      input.addEventListener('pointerdown', () => pushHistory());
      input.addEventListener('input', () => {
        const nv = Number(input.value);
        obj.params[key] = nv;
        spanV.textContent = fmt ? fmt(nv) : `${nv} ${unit}`;
        rebuildObjectMesh(obj);
        syncInspectorNumericFields();
        syncStatsAndBadges();
      });
      row.append(head, input);
      slot.appendChild(row);
    };

    const addSelect = (label, key, options) => {
      const row = document.createElement('div');
      row.className = 'j3d-slider-row';
      const l = document.createElement('div');
      l.className = 'j3d-slider-lbl';
      l.innerHTML = `<span>${label}</span>`;
      const sel = document.createElement('select');
      sel.className = 'j3d-select';
      options.forEach(([v, txt]) => {
        const o = document.createElement('option');
        o.value = v; o.textContent = txt;
        if (obj.params[key] === v) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        pushHistory();
        obj.params[key] = sel.value;
        rebuildObjectMesh(obj);
        syncAll();
      });
      row.append(l, sel);
      slot.appendChild(row);
    };

    const addCheck = (label, key) => {
      const wrap = document.createElement('label');
      wrap.className = 'j3d-check';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!obj.params[key];
      cb.addEventListener('change', () => {
        pushHistory();
        obj.params[key] = cb.checked;
        rebuildObjectMesh(obj);
        syncAll();
      });
      const sp = document.createElement('span');
      sp.textContent = label;
      wrap.append(cb, sp);
      slot.appendChild(wrap);
    };

    switch (obj.kind) {
      case 'box':
        addSlider('Basis-Breite', 'w', 8, 220, 1);
        addSlider('Basis-Tiefe', 'd', 8, 220, 1);
        addSlider('Basis-Höhe', 'h', 3, 220, 1);
        if (obj.params.hollow) addSlider('Wandstärke', 'wall', 1.6, 12, 0.2);
        break;
      case 'roundedbox':
        addSlider('Breite', 'w', 12, 220, 1);
        addSlider('Tiefe', 'd', 12, 220, 1);
        addSlider('Höhe', 'h', 4, 180, 1);
        addSlider('Ecken-Radius', 'radius', 2, 32, 1);
        break;
      case 'cylinder':
        addSlider('Durchmesser unten', 'diameter', 8, 220, 1);
        addSlider('Durchmesser oben', 'topDiameter', 4, 220, 1);
        addSlider('Höhe', 'h', 4, 220, 1);
        if (obj.params.hollow) addSlider('Wandstärke', 'wall', 1.6, 14, 0.2);
        break;
      case 'tube':
        addSlider('Außen-Ø', 'diameter', 12, 220, 1);
        addSlider('Wandstärke', 'wall', 1.6, 20, 0.2);
        addSlider('Höhe', 'h', 4, 220, 1);
        break;
      case 'cone':
      case 'pyramid':
      case 'diamond':
        addSlider('Durchmesser', 'diameter', 12, 200, 1);
        addSlider('Höhe', 'h', 8, 220, 1);
        break;
      case 'wedge':
        addSlider('Breite', 'w', 12, 200, 1);
        addSlider('Tiefe', 'd', 12, 200, 1);
        addSlider('Höhe', 'h', 6, 180, 1);
        break;
      case 'sphere':
      case 'dome':
        addSlider('Durchmesser', 'diameter', 10, 200, 1);
        break;
      case 'ring':
        addSlider('Ring-Ø', 'diameter', 20, 220, 1);
        addSlider('Rohr-Stärke', 'tube', 4, 42, 1);
        break;
      case 'hex':
        addSlider('Durchmesser', 'diameter', 12, 220, 1);
        addSlider('Höhe', 'h', 4, 180, 1);
        addSlider('Ecken-Anzahl', 'sides', 3, 12, 1, 'Ecken');
        break;
      case 'star':
        addSlider('Durchmesser', 'diameter', 14, 180, 1);
        addSlider('Zacken', 'points', 4, 12, 1, 'Zacken');
        addSlider('Höhe', 'h', 3, 45, 0.5);
        break;
      case 'heart':
        addSlider('Größe', 'size', 16, 180, 1);
        addSlider('Höhe', 'h', 3, 45, 0.5);
        break;
      case 'tree':
        addSlider('Durchmesser', 'diameter', 14, 120, 1);
        addSlider('Höhe', 'h', 18, 180, 1);
        break;
      case 'snowflake':
        addSlider('Durchmesser', 'diameter', 24, 200, 2);
        addSlider('Arme', 'arms', 4, 10, 1, 'Arme');
        addSlider('Höhe', 'h', 3, 28, 0.5);
        break;
      case 'eyelet':
        addSlider('Durchmesser', 'diameter', 10, 60, 1);
        addSlider('Höhe', 'h', 2, 24, 0.5);
        break;
      case 'cup':
        addSlider('Kerzen-Innen-Ø', 'innerD', 18, 72, 0.5);
        addSlider('Wandstärke', 'wall', 2.4, 10, 0.2);
        addSlider('Höhe', 'h', 8, 45, 1);
        break;
      case 'wreath':
        addSelect('Kranz-Design', 'style', [
          ['spiral', 'Spiral-Skulptur'],
          ['wave', 'Sanfte Welle'],
          ['crystal', 'Kristall-Facetten'],
          ['classic', 'Klassik Glatt'],
          ['bar', 'Moderner Balken'],
        ]);
        addSlider('Außen-Ø', 'diameter', 150, 290, 2);
        addSlider('Ringbreite', 'ringWidth', 28, 72, 2);
        addSlider('Höhe', 'height', 16, 56, 1);
        addSlider('Rippen', 'ribs', 8, 40, 2, 'Stk');
        break;
      case 'vase':
        addSelect('Vasen-Form', 'shape', [
          ['tulip', 'Tulpe'],
          ['amphora', 'Amphore'],
          ['hourglass', 'Sanduhr'],
          ['chalice', 'Kelch'],
          ['column', 'Säule'],
        ]);
        addSlider('Höhe', 'h', 70, 240, 5);
        addSlider('Radius', 'radius', 24, 95, 2);
        addSlider('Rippen', 'flutes', 0, 36, 1, 'Stk');
        addSlider('Verdrehung', 'twist', 0, 270, 5, '°');
        break;
      case 'plaque':
        addSelect('Form', 'shape', [
          ['rounded', 'Abgerundet'],
          ['oval', 'Oval'],
          ['hex', 'Sechseck'],
          ['heart', 'Herz'],
        ]);
        addSlider('Breite', 'w', 45, 220, 2);
        addSlider('Tiefe', 'd', 20, 140, 2);
        addSlider('Dicke', 'thick', 2.4, 16, 0.2);
        addCheck('Schlüsselring-Öse links', 'keyring');
        break;
      case 'lamp':
        addSelect('Leucht-Muster', 'pattern', [
          ['pleat', 'Plissee-Falten'],
          ['diamond', 'Diamant-Facetten'],
          ['lithophane', '3D-Lithophan'],
        ]);
        addSlider('Höhe', 'h', 70, 220, 5);
        addSlider('Radius', 'radius', 30, 85, 2);
        break;
      case 'moebius':
        addSlider('Größe', 'size', 50, 190, 5);
        addSlider('Bandstärke', 'thick', 8, 28, 1);
        break;
      case 'text': {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'j3d-input';
        inp.value = obj.params.text || '';
        inp.maxLength = 28;
        inp.addEventListener('change', () => {
          const blocked = findBlockedBrand(inp.value);
          if (blocked) {
            showToast(`Markenschutz: „${blocked}“ blockiert`);
            inp.value = obj.params.text || '';
            return;
          }
          pushHistory();
          obj.params.text = inp.value || 'JENNY';
          obj.name = `3D-Text „${obj.params.text.slice(0, 14)}“`;
          rebuildObjectMesh(obj);
          syncAll();
        });
        slot.appendChild(inp);
        addSlider('Schriftgröße', 'size', 6, 36, 0.5);
        addSlider('Tiefe', 'depth', 1.5, 20, 0.5);
        addSlider('Bogen-Radius', 'arcRadius', 0, 150, 5, 'mm', (v) => (v < 20 ? 'Gerade' : `R = ${v} mm`));
        break;
      }
      case 'heightmap':
        addSelect('3D-Modus', 'mode', [
          ['relief', '3D-Relief auf Basis'],
          ['silhouette', 'Ausstanzung (Freistehend)'],
          ['lithophane', 'Lithophan-Platte'],
        ]);
        addSlider('Größe', 'sizeMm', 25, 190, 2);
        addSlider('Relief-Tiefe', 'depthH', 1.5, 16, 0.2);
        addCheck('Hell / Dunkel umkehren', 'invert');
        break;
      default:
        card.style.display = 'none';
    }
  }

  /* ---------- Full UI Sync ---------- */
  function syncInspectorNumericFields() {
    const obj = getPrimarySelected();
    if (!obj) return;
    const dims = E.getExactDimensions(obj);
    if (document.activeElement !== $('insp-dim-w')) $('insp-dim-w').value = dims.w;
    if (document.activeElement !== $('insp-dim-d')) $('insp-dim-d').value = dims.d;
    if (document.activeElement !== $('insp-dim-h')) $('insp-dim-h').value = dims.h;

    if (document.activeElement !== $('insp-pos-x')) $('insp-pos-x').value = Number(obj.pos[0].toFixed(1));
    if (document.activeElement !== $('insp-pos-y')) $('insp-pos-y').value = Number(obj.pos[1].toFixed(1));
    if (document.activeElement !== $('insp-pos-z')) $('insp-pos-z').value = Number(obj.pos[2].toFixed(1));
    if (document.activeElement !== $('insp-rot-x')) $('insp-rot-x').value = Math.round(obj.rot[0]);
    if (document.activeElement !== $('insp-rot-y')) $('insp-rot-y').value = Math.round(obj.rot[1]);
    if (document.activeElement !== $('insp-rot-z')) $('insp-rot-z').value = Math.round(obj.rot[2]);
  }

  function syncStatsAndBadges() {
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    viewport.setObjects(state.objects, state.selectedId, !stats.fitsX2D, state.selectedIds);

    const dimStr = `${Math.round(stats.w)} × ${Math.round(stats.d)} × ${Math.round(stats.h)} mm`;
    const hours = (stats.minutes / 60).toFixed(1).replace('.', ',');
    $('kpi-dims').textContent = dimStr;
    $('kpi-weight').textContent = `${stats.grams} g · ${hours} h`;
    $('kpi-tris').textContent = `${stats.colors.length} F · ${(stats.tris / 1000).toFixed(1)}k`;
    $('kpi-price').textContent = `ab ${stats.price} €`;

    const fitPill = $('x2d-fit-pill');
    fitPill.classList.toggle('is-over', !stats.fitsX2D);
    fitPill.textContent = stats.fitsX2D
      ? 'Passt auf Bambu Lab X2D (256 × 256 × 256 mm)'
      : 'Überschreitet 256 mm — „Fit 240“ oder 4-Steck-Teile nutzen';

    const bottomBadge = $('bottom-x2d-badge');
    bottomBadge.classList.toggle('is-over', !stats.fitsX2D);
    $('bottom-x2d-text').textContent = `${dimStr} · ${stats.fitsX2D ? 'X2D OK' : '>256mm'} · ab ${stats.price} €`;

    // Sync Z-layer slicer max
    const slicePct = Number($('j3d-slice-range').value);
    if (slicePct >= 100) {
      viewport.opts.sliceZ = 999;
      $('j3d-slice-val').textContent = '100%';
    } else {
      const zCut = Math.max(0.5, (stats.maxZ || 50) * (slicePct / 100));
      viewport.opts.sliceZ = zCut;
      $('j3d-slice-val').textContent = `${zCut.toFixed(1)} mm`;
    }
  }

  function renderSceneTree() {
    const tree = $('j3d-scene-tree');
    $('parts-count-lbl').textContent = `${state.objects.length} Teile`;
    tree.innerHTML = '';

    state.objects.forEach((o) => {
      const row = document.createElement('div');
      const isSel = state.selectedIds.has(o.id);
      row.className = `j3d-tree-row${isSel ? ' is-selected' : ''}${o.visible === false ? ' is-hidden' : ''}`;
      const fil = E.FILAMENTS[o.filament] || E.FILAMENTS.pearl;
      const d = E.getExactDimensions(o);

      row.innerHTML = `
        <span class="j3d-tree-dot" style="background:${fil.hex};"></span>
        <span class="j3d-tree-name"></span>
        <span class="j3d-tree-dim">${Math.round(d.w)}×${Math.round(d.h)}</span>
        <button type="button" class="j3d-tree-act" data-act="vis" title="Sichtbar / Ausblenden">
          <svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
        <button type="button" class="j3d-tree-act" data-act="del" title="Löschen">
          <svg class="ico ico--xs" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;
      row.querySelector('.j3d-tree-name').textContent = o.name;

      row.addEventListener('click', (e) => {
        const actBtn = e.target.closest('[data-act]');
        if (actBtn) {
          e.stopPropagation();
          if (actBtn.dataset.act === 'vis') {
            pushHistory();
            o.visible = o.visible === false ? true : false;
            syncAll();
          } else if (actBtn.dataset.act === 'del') {
            pushHistory();
            state.objects = state.objects.filter((x) => x.id !== o.id);
            state.selectedIds.delete(o.id);
            if (state.selectedId === o.id) state.selectedId = state.objects[0]?.id || null;
            if (state.selectedId && !state.selectedIds.size) state.selectedIds.add(state.selectedId);
            syncAll();
          }
          return;
        }
        selectObject(o.id, e.shiftKey);
      });
      tree.appendChild(row);
    });
  }

  function syncAll() {
    const obj = getPrimarySelected();
    const emptyEl = $('j3d-insp-empty');
    const bodyEl = $('j3d-insp-body');

    if (!obj) {
      emptyEl.style.display = 'flex';
      bodyEl.style.display = 'none';
    } else {
      emptyEl.style.display = 'none';
      bodyEl.style.display = 'flex';
      if (document.activeElement !== $('insp-name')) $('insp-name').value = obj.name;

      const multiCount = state.selectedIds.size;
      const multiBar = $('insp-multi-bar');
      if (multiCount > 1) {
        multiBar.style.display = '';
        $('insp-multi-count').textContent = `${multiCount} Teile gewählt`;
      } else {
        multiBar.style.display = 'none';
      }

      syncInspectorNumericFields();
      renderShapeParams(obj);

      const fil = E.FILAMENTS[obj.filament] || E.FILAMENTS.pearl;
      $('insp-fil-label').textContent = `${fil.short} · ${fil.temp}°C`;
      swatchContainer.querySelectorAll('.j3d-swatch').forEach((s) => {
        s.classList.toggle('is-active', s.dataset.fil === obj.filament);
      });
    }

    renderSceneTree();
    syncStatsAndBadges();
    updateUndoButtons();
    $('queue-badge').textContent = String(state.queue.length);
    viewport.renderFrame();
  }

  /* ---------- Export Helpers: STL, Multi-Color 3MF, Color-Plate Split, .j3d.json ---------- */
  function triggerDownload(bytesOrStr, filename, mime) {
    const blob = new Blob([bytesOrStr], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function safeSlug() {
    return ($('j3d-proj-title').value || 'j3d-entwurf')
      .toLowerCase().replace(/[^a-z0-9äöüß]+/gi, '-').replace(/^-|-$/g, '') || 'j3d-entwurf';
  }

  function doExportSTL() {
    const bytes = E.exportBinarySTL(state.objects);
    triggerDownload(bytes, `${safeSlug()}.stl`, 'application/octet-stream');
    showToast(`Binär-.STL gespeichert (${(bytes.length / 1024).toFixed(0)} KB)`);
  }

  function doExport3MF() {
    const title = $('j3d-proj-title').value || 'J3D Studio Entwurf';
    const bytes = E.exportMultiColor3MF(state.objects, title);
    triggerDownload(bytes, `${safeSlug()}-x2d.3mf`, 'model/3mf');
    showToast(`Mehrfarb-.3MF für Bambu Lab X2D gespeichert`);
  }

  function doExportColorPlates() {
    const byFil = {};
    for (const o of state.objects) {
      if (o.visible === false || !o.mesh) continue;
      (byFil[o.filament || 'pearl'] ||= []).push(o);
    }
    const keys = Object.keys(byFil);
    if (!keys.length) return;
    keys.forEach((k) => {
      const bytes = E.exportBinarySTL(byFil[k]);
      triggerDownload(bytes, `${safeSlug()}-platte-${k}.stl`, 'application/octet-stream');
    });
    showToast(`${keys.length} separate Farbplatten (.STL) exportiert`);
  }

  function saveProjectJson() {
    const payload = {
      version: 3,
      title: $('j3d-proj-title').value || 'J3D Projekt',
      layerHeight: state.layerHeight,
      lightPreset: state.lightPreset,
      objects: state.objects.map((o) => ({
        id: o.id,
        name: o.name,
        kind: o.kind,
        params: o.params,
        filament: o.filament,
        visible: o.visible !== false,
        pos: o.pos,
        rot: o.rot,
        scale: o.scale,
        extraGrid: o.extraGrid ? { w: o.extraGrid.w, h: o.extraGrid.h, data: Array.from(o.extraGrid.data) } : null,
        bakedPositions: o.kind === 'mesh-static' && o.mesh ? Array.from(o.mesh.positions) : null,
      })),
    };
    triggerDownload(JSON.stringify(payload, null, 2), `${safeSlug()}.j3d.json`, 'application/json');
    showToast('Projektdatei (.j3d.json) gespeichert');
  }

  function loadProjectJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!Array.isArray(data.objects)) throw new Error('Ungültiges Format');
        pushHistory();
        $('j3d-proj-title').value = data.title || 'Geladenes Projekt';
        state.objects = data.objects.map((o) => {
          const grid = o.extraGrid ? { w: o.extraGrid.w, h: o.extraGrid.h, data: new Float32Array(o.extraGrid.data) } : null;
          let mesh;
          if (o.kind === 'mesh-static' && Array.isArray(o.bakedPositions)) {
            const mb = new E.MeshBuilder();
            const p = o.bakedPositions;
            for (let i = 0; i < p.length; i += 9) {
              mb.addTri([p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]]);
            }
            mesh = mb.finalize(false);
          } else {
            mesh = E.createMeshByKind(o.kind, o.params, grid);
          }
          return {
            id: o.id || makeUniqueId('obj'),
            name: o.name || 'Objekt',
            kind: o.kind || 'box',
            params: o.params || {},
            filament: o.filament || 'pearl',
            visible: o.visible !== false,
            pos: o.pos || [0, 0, 0],
            rot: o.rot || [0, 0, 0],
            scale: o.scale || [1, 1, 1],
            extraGrid: grid,
            mesh,
          };
        });
        state.selectedId = state.objects[0]?.id || null;
        state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
        syncAll();
        showToast(`Projekt „${data.title || file.name}“ geladen`);
      } catch (err) {
        console.error(err);
        showToast('Projektdatei konnte nicht gelesen werden');
      }
    };
    reader.readAsText(file);
  }

  /* ---------- Jenny's Bambu Lab X2D Print Queue & Customer Inquiry ---------- */
  function loadQueue() {
    try {
      const raw = localStorage.getItem(QUEUE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return [
      {
        id: 'X2D-2026-01',
        title: 'Adventskranz Spiral Gold-Pearl',
        customer: 'Muster-Auftrag Atelier',
        dims: '220 × 220 × 45 mm',
        price: 54,
        tmApproved: true,
        status: 'Bereit für X2D',
        createdAt: 'Heute',
      },
    ];
  }

  function saveQueue() {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(state.queue)); } catch { /* ignore */ }
    $('queue-badge').textContent = String(state.queue.length);
  }

  function renderQueueModal() {
    const list = $('queue-list');
    list.innerHTML = '';
    if (!state.queue.length) {
      list.innerHTML = '<div style="text-align:center;padding:18px;color:var(--j3d-muted);">Noch keine Druckaufträge in der X2D-Warteschlange.</div>';
      return;
    }
    state.queue.forEach((job, idx) => {
      const card = document.createElement('div');
      card.className = 'j3d-queue-item';
      card.innerHTML = `
        <div class="j3d-queue-top">
          <strong></strong>
          <span class="${job.tmApproved ? 'j3d-pill-ok' : 'j3d-pill-wait'}">${job.tmApproved ? 'Markenrecht OK' : 'Prüfung offen'}</span>
        </div>
        <div style="font-size:11px;color:var(--j3d-muted);display:flex;justify-content:space-between;">
          <span class="q-meta"></span>
          <span style="color:var(--j3d-gold);font-family:var(--j3d-mono);">${job.price} € · ${job.status}</span>
        </div>
        <div class="j3d-row-3">
          <button type="button" class="j3d-btn j3d-btn--xs" data-q="tm">${job.tmApproved ? 'Recht Widerrufen' : '5s Recht OK'}</button>
          <button type="button" class="j3d-btn j3d-btn--xs j3d-btn--gold" data-q="status">Status weiter</button>
          <button type="button" class="j3d-btn j3d-btn--xs j3d-btn--danger" data-q="del">Entfernen</button>
        </div>
      `;
      card.querySelector('strong').textContent = `${job.title}`;
      card.querySelector('.q-meta').textContent = `${job.customer} · ${job.dims}`;
      card.querySelector('[data-q="tm"]').addEventListener('click', () => {
        job.tmApproved = !job.tmApproved;
        saveQueue();
        renderQueueModal();
      });
      card.querySelector('[data-q="status"]').addEventListener('click', () => {
        const flow = ['Neu', 'Bereit für X2D', 'Im X2D Druck', 'Fertig'];
        job.status = flow[(flow.indexOf(job.status) + 1) % flow.length];
        saveQueue();
        renderQueueModal();
      });
      card.querySelector('[data-q="del"]').addEventListener('click', () => {
        state.queue.splice(idx, 1);
        saveQueue();
        renderQueueModal();
      });
      list.appendChild(card);
    });
  }

  function openModal(id) {
    const m = $(id);
    if (!m) return;
    m.classList.add('is-open');
    m.setAttribute('aria-hidden', 'false');
  }
  function closeModal(id) {
    const m = $(id);
    if (!m) return;
    m.classList.remove('is-open');
    m.setAttribute('aria-hidden', 'true');
  }

  function openInquiryModal() {
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    $('inq-snap').src = viewport.captureSnapshot();
    $('inq-meta').textContent = `${Math.round(stats.w)}×${Math.round(stats.d)}×${Math.round(stats.h)} mm · ${stats.colors.length} Farben`;
    $('inq-price').textContent = `ab ${stats.price} €`;
    openModal('modal-inquiry');
  }

  /* ---------- Command Spotlight Palette (Ctrl+K) ---------- */
  const COMMANDS = [
    ...Object.entries(SHAPE_DEFS).map(([k, d]) => ({
      title: `Form hinzufügen: ${d.name}`,
      cat: 'BAUEN',
      run: () => addShape(k),
    })),
    { title: 'Vorlage laden: Adventskranz Spiral', cat: 'VORLAGE', run: () => loadPreset('adventskranz') },
    { title: 'Vorlage laden: XL-Kranz (4 Steck-Teile)', cat: 'VORLAGE', run: () => loadPreset('adventskranz-split') },
    { title: 'Vorlage laden: Skulpturale Spiral-Vase', cat: 'VORLAGE', run: () => loadPreset('vase') },
    { title: 'Vorlage laden: 3D-Plakette / Namensschild', cat: 'VORLAGE', run: () => loadPreset('plakette') },
    { title: 'Vorlage laden: LED-Leuchte & Lithophan', cat: 'VORLAGE', run: () => loadPreset('leuchte') },
    { title: 'Vorlage laden: Möbius-Skulptur', cat: 'VORLAGE', run: () => loadPreset('skulptur') },
    { title: 'Größe auf 240 mm X2D-Bett anpassen (Fit 240)', cat: 'GRÖSSE', run: fitSelectedTo240 },
    { title: 'Auto-Layout: Alle Teile flach aufs Bett sortieren', cat: 'CAD', run: () => { pushHistory(); E.autoArrangeOnBed(state.objects, 8); syncAll(); showToast('Alle Teile platzsparend auf X2D-Bett angeordnet'); } },
    { title: 'Gewählte Teile zu 1 Druckkörper vereinen (Merge)', cat: 'CAD', run: mergeSelected },
    { title: 'Kreis-Muster ×4 (Adventskranz-Kerzen)', cat: 'MUSTER', run: () => createRadialArray(4) },
    { title: 'Kreis-Muster ×6 erstellen', cat: 'MUSTER', run: () => createRadialArray(6) },
    { title: 'Spiegeln entlang X-Achse', cat: 'CAD', run: () => mirrorSelected(0) },
    { title: 'Objekt aushöhlen (3,2 mm Wand)', cat: 'CAD', run: toggleHollowSelected },
    { title: 'Freihand-Skizze → 3D öffnen', cat: 'SKIZZE', run: () => switchLeftTab('sketch') },
    { title: 'Studio-Lichtstimmung wechseln', cat: 'ANSICHT', run: () => setLightPreset((state.lightPreset + 1) % 4) },
    { title: 'Überhang-Analyse (>45°) umschalten', cat: 'CHECK', run: () => $('btn-vp-overhang').click() },
    { title: 'Binär-.STL herunterladen', cat: 'EXPORT', run: doExportSTL },
    { title: 'Mehrfarb-.3MF (Bambu Lab X2D) exportieren', cat: 'EXPORT', run: doExport3MF },
    { title: 'Bambu Lab X2D Druck-Warteschlange öffnen', cat: 'X2D', run: () => { renderQueueModal(); openModal('modal-queue'); } },
  ];

  function renderCmdResults(query = '') {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    state.cmdMatches = terms.length
      ? COMMANDS.filter((c) => {
        const hay = `${c.title} ${c.cat}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      : COMMANDS.slice(0, 12);
    state.cmdIdx = 0;
    const list = $('cmd-results');
    list.innerHTML = '';
    if (!state.cmdMatches.length) {
      list.innerHTML = '<div style="padding:14px;text-align:center;color:var(--j3d-muted);">Kein passender Befehl gefunden</div>';
      return;
    }
    state.cmdMatches.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `j3d-cmd-item${idx === 0 ? ' is-selected' : ''}`;
      btn.innerHTML = `<span></span><span class="j3d-cmd-cat">${cmd.cat}</span>`;
      btn.firstChild.textContent = cmd.title;
      btn.addEventListener('click', () => {
        closeModal('modal-cmd');
        cmd.run();
      });
      list.appendChild(btn);
    });
  }

  function openCmdSpotlight() {
    openModal('modal-cmd');
    const inp = $('cmd-search-input');
    inp.value = '';
    renderCmdResults('');
    setTimeout(() => inp.focus(), 20);
  }

  /* ---------- Panel & View Controls ---------- */
  function switchLeftTab(tabKey) {
    if (leftDrawer.classList.contains('is-collapsed')) leftDrawer.classList.remove('is-collapsed');
    document.querySelectorAll('.j3d-tab').forEach((t) => {
      const act = t.dataset.tab === tabKey;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', String(act));
    });
    document.querySelectorAll('.j3d-pane').forEach((p) => {
      p.classList.toggle('is-active', p.id === `pane-${tabKey}`);
    });
  }

  function setToolMode(tool) {
    viewport.toolMode = tool;
    canvas.dataset.tool = tool;
    document.querySelectorAll('.j3d-tool-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.tool === tool);
    });
    viewport.renderFrame();
  }

  function setLightPreset(idx) {
    state.lightPreset = idx;
    viewport.opts.lightPreset = idx;
    stageEl.dataset.lightPreset = String(idx);
    $('vp-light-lbl').textContent = LIGHT_NAMES[idx];
    document.querySelectorAll('#light-preset-group [data-lp]').forEach((b) => {
      b.classList.toggle('j3d-btn--active', Number(b.dataset.lp) === idx);
    });
  }

  /* ---------- Event Wiring ---------- */
  // Left & Right Drawer Collapse
  $('btn-toggle-left').addEventListener('click', () => leftDrawer.classList.toggle('is-collapsed'));
  $('btn-toggle-right').addEventListener('click', () => rightDrawer.classList.toggle('is-collapsed'));

  // Mode Toggle (Customer / Profi-CAD)
  document.querySelectorAll('.j3d-seg-btn[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      document.body.classList.toggle('is-pro', state.mode === 'pro');
      document.querySelectorAll('.j3d-seg-btn[data-mode]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.mode === state.mode);
      });
      showToast(state.mode === 'pro' ? 'Profi-CAD & Jenny X2D Modus aktiv' : 'Kunden-Atelier Modus aktiv');
    });
  });

  // Left Dock Tabs
  document.querySelectorAll('.j3d-tab').forEach((t) => {
    t.addEventListener('click', () => switchLeftTab(t.dataset.tab));
  });

  // 24 Shape Buttons
  document.querySelectorAll('[data-add-shape]').forEach((btn) => {
    btn.addEventListener('click', () => addShape(btn.dataset.addShape));
  });

  // Presets
  document.querySelectorAll('.j3d-preset-card').forEach((btn) => {
    btn.addEventListener('click', () => loadPreset(btn.dataset.preset));
  });

  // Undo / Redo / Save / Load / Export
  $('btn-undo').addEventListener('click', () => { if (state.histIdx > 0) restoreHistory(state.histIdx - 1); });
  $('btn-redo').addEventListener('click', () => { if (state.histIdx < state.history.length - 1) restoreHistory(state.histIdx + 1); });
  $('btn-save-proj').addEventListener('click', saveProjectJson);
  $('input-load-proj').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) loadProjectJson(f);
    e.target.value = '';
  });
  $('btn-dl-stl').addEventListener('click', doExportSTL);
  $('btn-dl-3mf').addEventListener('click', doExport3MF);
  $('btn-x2d-stl').addEventListener('click', doExportSTL);
  $('btn-x2d-3mf').addEventListener('click', doExport3MF);
  $('btn-x2d-plates').addEventListener('click', doExportColorPlates);
  $('btn-x2d-send').addEventListener('click', openInquiryModal);
  $('btn-open-inquiry').addEventListener('click', openInquiryModal);
  $('btn-open-queue').addEventListener('click', () => { renderQueueModal(); openModal('modal-queue'); });

  // Viewport Top Pill Controls
  document.querySelectorAll('[data-cam]').forEach((b) => {
    b.addEventListener('click', () => viewport.setCameraPreset(b.dataset.cam));
  });
  $('btn-vp-dims').addEventListener('click', (e) => {
    state.showDims = !state.showDims;
    e.currentTarget.classList.toggle('is-active', state.showDims);
    hudSvg.classList.toggle('hide-dims', !state.showDims);
  });
  $('btn-vp-overhang').addEventListener('click', (e) => {
    viewport.opts.overhang = !viewport.opts.overhang;
    e.currentTarget.classList.toggle('is-active', viewport.opts.overhang);
    showToast(viewport.opts.overhang ? 'Überhang-Check (>45° rot markiert) aktiv' : 'Überhang-Check aus');
  });
  $('btn-vp-wire').addEventListener('click', (e) => {
    viewport.opts.wireframe = !viewport.opts.wireframe;
    e.currentTarget.classList.toggle('is-active', viewport.opts.wireframe);
  });
  $('btn-vp-shadows').addEventListener('click', (e) => {
    viewport.opts.shadows = !viewport.opts.shadows;
    e.currentTarget.classList.toggle('is-active', viewport.opts.shadows);
  });
  $('btn-vp-turntable').addEventListener('click', (e) => {
    viewport.opts.turntable = !viewport.opts.turntable;
    e.currentTarget.classList.toggle('is-active', viewport.opts.turntable);
  });
  $('btn-vp-light').addEventListener('click', () => setLightPreset((state.lightPreset + 1) % 4));
  $('btn-vp-snap').addEventListener('click', (e) => {
    state.snapIdx = (state.snapIdx + 1) % SNAP_STEPS.length;
    const s = SNAP_STEPS[state.snapIdx];
    viewport.snapMm = s;
    e.currentTarget.textContent = s ? `Raster ${s}mm` : 'Raster Aus';
    e.currentTarget.classList.toggle('is-active', s > 0);
  });

  document.querySelectorAll('#light-preset-group [data-lp]').forEach((b) => {
    b.addEventListener('click', () => setLightPreset(Number(b.dataset.lp)));
  });

  document.querySelectorAll('#layer-height-group [data-lh]').forEach((b) => {
    b.addEventListener('click', () => {
      state.layerHeight = Number(b.dataset.lh);
      viewport.opts.layerHeight = state.layerHeight;
      document.querySelectorAll('#layer-height-group [data-lh]').forEach((x) => {
        x.classList.toggle('j3d-btn--active', x === b);
      });
      syncStatsAndBadges();
    });
  });

  // Bottom Context Dock & Z-Slicer
  document.querySelectorAll('.j3d-tool-btn').forEach((b) => {
    b.addEventListener('click', () => setToolMode(b.dataset.tool));
  });
  $('btn-ctx-dup').addEventListener('click', duplicateSelected);
  const runAutoArrange = () => {
    if (!state.objects.length) return;
    pushHistory();
    E.autoArrangeOnBed(state.objects, 8);
    syncAll();
    showToast('Alle Teile flach & platzsparend auf dem X2D-Bett angeordnet');
  };
  $('btn-ctx-arrange').addEventListener('click', runAutoArrange);
  $('btn-auto-arrange-left').addEventListener('click', runAutoArrange);
  $('btn-arrange-tree').addEventListener('click', runAutoArrange);

  $('btn-clear-bed').addEventListener('click', () => {
    pushHistory();
    state.objects = [];
    state.selectedId = null;
    state.selectedIds.clear();
    syncAll();
    showToast('Bauplatte geleert — wähle links neue Formen');
  });

  $('j3d-slice-range').addEventListener('input', syncStatsAndBadges);

  // Scene Tree Toolbar
  $('btn-select-all').addEventListener('click', () => {
    if (!state.objects.length) return;
    state.selectedIds = new Set(state.objects.map((o) => o.id));
    state.selectedId = state.objects[0].id;
    syncAll();
    showToast(`Alle ${state.objects.length} Teile ausgewählt`);
  });
  $('btn-merge-tree').addEventListener('click', mergeSelected);
  $('btn-multi-merge').addEventListener('click', mergeSelected);
  $('btn-multi-bed').addEventListener('click', () => alignSelected('bedZ'));
  $('btn-multi-clear').addEventListener('click', () => {
    if (state.selectedId) state.selectedIds = new Set([state.selectedId]);
    syncAll();
  });

  // Inspector Header & Exact Sizing Controls
  $('insp-name').addEventListener('change', (e) => {
    const obj = getPrimarySelected();
    if (!obj) return;
    pushHistory();
    obj.name = e.target.value.trim() || obj.name;
    renderSceneTree();
  });
  $('btn-insp-dup').addEventListener('click', duplicateSelected);
  $('btn-insp-drop').addEventListener('click', () => alignSelected('bedZ'));
  $('btn-insp-del').addEventListener('click', deleteSelected);

  $('btn-lock-ratio').addEventListener('click', (e) => {
    state.lockRatio = !state.lockRatio;
    e.currentTarget.classList.toggle('j3d-btn--active', state.lockRatio);
    $('lbl-lock-ratio').textContent = state.lockRatio ? 'Proportional' : 'Frei (X/Y/Z)';
    $('ico-lock-svg').innerHTML = state.lockRatio
      ? '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
      : '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6"/>';
  });

  $('insp-dim-w').addEventListener('change', (e) => applyExactDimension(0, e.target.value));
  $('insp-dim-d').addEventListener('change', (e) => applyExactDimension(1, e.target.value));
  $('insp-dim-h').addEventListener('change', (e) => applyExactDimension(2, e.target.value));

  document.querySelectorAll('[data-scale-mul]').forEach((b) => {
    b.addEventListener('click', () => multiplySelectedScale(Number(b.dataset.scaleMul)));
  });
  $('btn-fit-x2d').addEventListener('click', fitSelectedTo240);
  $('btn-scale-reset').addEventListener('click', () => {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    pushHistory();
    targets.forEach((o) => { o.scale = [1, 1, 1]; });
    syncAll();
    showToast('Skalierung auf 100% zurückgesetzt');
  });

  // Align, CAD Ops & Pattern Arrays
  document.querySelectorAll('[data-align]').forEach((b) => {
    b.addEventListener('click', () => alignSelected(b.dataset.align));
  });
  $('btn-stack-top').addEventListener('click', stackSelectedOnTop);
  $('btn-mirror-x').addEventListener('click', () => mirrorSelected(0));
  $('btn-mirror-y').addEventListener('click', () => mirrorSelected(1));
  $('btn-hollow-toggle').addEventListener('click', toggleHollowSelected);
  document.querySelectorAll('[data-radial]').forEach((b) => {
    b.addEventListener('click', () => createRadialArray(Number(b.dataset.radial)));
  });
  document.querySelectorAll('[data-linear]').forEach((b) => {
    b.addEventListener('click', () => createLinearArray(Number(b.dataset.linear)));
  });

  // Position & Rotation Inputs
  [
    ['insp-pos-x', 'pos', 0], ['insp-pos-y', 'pos', 1], ['insp-pos-z', 'pos', 2],
    ['insp-rot-x', 'rot', 0], ['insp-rot-y', 'rot', 1], ['insp-rot-z', 'rot', 2],
  ].forEach(([id, prop, idx]) => {
    $(id).addEventListener('change', (e) => {
      const obj = getPrimarySelected();
      if (!obj) return;
      const v = Number(e.target.value);
      if (!Number.isFinite(v)) return;
      pushHistory();
      obj[prop][idx] = prop === 'pos' && idx === 2 ? Math.max(0, v) : v;
      syncAll();
    });
  });

  $('btn-center-xy').addEventListener('click', () => {
    const targets = getSelectedObjects();
    if (!targets.length) return;
    pushHistory();
    targets.forEach((o) => {
      o.pos[0] = 0; o.pos[1] = 0;
      const b = E.getObjectWorldBounds(o);
      o.pos[2] = Number((o.pos[2] - b.min[2]).toFixed(1));
    });
    syncAll();
    showToast('In Bauplatten-Mitte zentriert');
  });

  // Modals & Command Spotlight
  $('btn-open-cmd').addEventListener('click', openCmdSpotlight);
  $('cmd-search-input').addEventListener('input', (e) => renderCmdResults(e.target.value));
  $('cmd-search-input').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal('modal-cmd'); return; }
    if (!state.cmdMatches.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      state.cmdIdx = (state.cmdIdx + (e.key === 'ArrowDown' ? 1 : -1) + state.cmdMatches.length) % state.cmdMatches.length;
      document.querySelectorAll('#cmd-results .j3d-cmd-item').forEach((el, i) => {
        el.classList.toggle('is-selected', i === state.cmdIdx);
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = state.cmdMatches[state.cmdIdx];
      closeModal('modal-cmd');
      if (cmd) cmd.run();
    }
  });

  document.querySelectorAll('[data-close-modal]').forEach((b) => {
    b.addEventListener('click', () => closeModal(b.dataset.closeModal));
  });
  document.querySelectorAll('.j3d-modal').forEach((m) => {
    m.addEventListener('click', (e) => { if (e.target === m) closeModal(m.id); });
  });

  $('inquiry-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    state.queue.unshift({
      id: `X2D-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      title: $('j3d-proj-title').value || 'Kunden-Entwurf',
      customer: `${$('inq-name').value.trim()} (${$('inq-email').value.trim()})`,
      dims: `${Math.round(stats.w)} × ${Math.round(stats.d)} × ${Math.round(stats.h)} mm`,
      price: stats.price,
      tmApproved: false,
      status: 'Neu',
      createdAt: 'Gerade eben',
    });
    saveQueue();
    closeModal('modal-inquiry');
    e.target.reset();
    showToast('Anfrage & 3D-Daten an Jenny übermittelt');
  });

  $('btn-queue-add-now').addEventListener('click', () => {
    const stats = E.computeSceneStats(state.objects, state.layerHeight);
    state.queue.unshift({
      id: `X2D-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      title: $('j3d-proj-title').value || 'Jenny Atelier-Entwurf',
      customer: 'Jenny (Atelier Eigenentwurf)',
      dims: `${Math.round(stats.w)} × ${Math.round(stats.d)} × ${Math.round(stats.h)} mm`,
      price: stats.price,
      tmApproved: true,
      status: 'Bereit für X2D',
      createdAt: 'Gerade eben',
    });
    saveQueue();
    renderQueueModal();
    showToast('Aktuelles Modell in X2D-Warteschlange eingereiht');
  });

  /* ---------- Global Keyboard Shortcuts ---------- */
  window.addEventListener('keydown', (e) => {
    const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmdSpotlight();
      return;
    }
    if (e.key === 'Escape') {
      closeModal('modal-cmd');
      closeModal('modal-inquiry');
      closeModal('modal-queue');
      return;
    }
    if (isInput) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) { if (state.histIdx < state.history.length - 1) restoreHistory(state.histIdx + 1); }
      else if (state.histIdx > 0) restoreHistory(state.histIdx - 1);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      if (state.histIdx < state.history.length - 1) restoreHistory(state.histIdx + 1);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      duplicateSelected();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      $('btn-select-all').click();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      deleteSelected();
    } else if (e.key === '1') {
      setToolMode('move');
    } else if (e.key === '2') {
      setToolMode('rotate');
    } else if (e.key === '3') {
      setToolMode('scale');
    } else if (e.key === '4') {
      setToolMode('orbit');
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      const targets = getSelectedObjects();
      if (!targets.length) return;
      e.preventDefault();
      pushHistory();
      const step = e.shiftKey ? 10 : 2;
      targets.forEach((o) => {
        if (e.key === 'ArrowLeft')  o.pos[0] = Number((o.pos[0] - step).toFixed(1));
        if (e.key === 'ArrowRight') o.pos[0] = Number((o.pos[0] + step).toFixed(1));
        if (e.key === 'ArrowUp')    o.pos[1] = Number((o.pos[1] + step).toFixed(1));
        if (e.key === 'ArrowDown')  o.pos[1] = Number((o.pos[1] - step).toFixed(1));
      });
      syncAll();
    }
  });

  /* ---------- Bootstrap Initial Editable Adventskranz Atelier Scene ---------- */
  state.objects = E.buildEditablePreset('adventskranz');
  state.selectedId = state.objects[0]?.id || null;
  state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
  pushHistory();
  syncAll();
})();
