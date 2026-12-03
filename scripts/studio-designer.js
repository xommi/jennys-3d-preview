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
  const AUTOSAVE_KEY = 'j3d_autosave_v6';
  const RAIL_META = {
    studio:   ['Produkt-Studio',   '26 Baukästen & Text-zu-3D Assistent'],
    shapes:   ['Formen & Module',  '40 Bauteile, Technik & Schnitt-Körper'],
    style:    ['Formen stylen',    '12 Verformungen, 10 Stile & 3D-Pinsel'],
    create2d: ['2D → 3D Studio',   'Vektor-Formen, Drehbank, Skizze & Foto'],
    text:     ['3D-Typografie',    '5 echte Schriftarten & Aufsteller'],
    cad:      ['Profi-CAD Tools',  'Boolean, Cut, Helix & Mesh-Reparatur'],
    parts:    ['Teile & Gruppen',  'Suche, Gruppieren, Sperren & Save'],
    x2d:      ['Render & Licht',   'HDRI, Kamera, PNG-Foto & Export'],
  };

  const DEFAULT_MODS = () => ({ twist: 0, taper: 0, bend: 0, bulge: 0, shear: 0, flute: 0, wave: 0, noise: 0, facet: 0, smooth: 0, inflate: 0, ripple: 0 });

  const state = {
    objects: [],
    selectedId: null,
    selectedIds: new Set(),
    lockRatio: true,
    showDims: true,
    layerHeight: 0.12,
    lightPreset: 0,
    snapIdx: 0,
    activeRail: 'studio',
    activeItab: 'form',
    activePreset: 'adventskalender',
    exploded: false,
    groupSeq: 1,
    cutRatio: 0.5,
    partsQuery: '',
    recentColors: ['#e9d4a2', '#c91872', '#1f7a61', '#223b6b', '#b86a43', '#262a34'],
    slicer: {
      printerId: 'x2d',
      materialType: 'PLA',
      nozzleMm: 0.4,
      layerHeight: 0.12,
      infillPct: 20,
      infillPattern: 'gyroid',
      wallLoops: 3,
      supportMode: 'none',
      adhesion: 'skirt',
      marginMul: 1.0,
    },
    sculpt: { brush: 'draw', radius: 18, strength: 0.55, symmetry: 'none' },
    stamp: { shape: 'star', size: 0.65, asHole: false },
    measurePts: [],
    vecPts: E.VECTOR_SHAPE_PRESETS.heart.map((p) => [...p]),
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

  /* ---------- WebGL2 PBR Viewport + Direct Tools (Sculpt / Stamp / Measure / Context Menu) ---------- */
  const viewport = new E.J3DViewport(canvas, (hitId, isShift) => {
    closeCtxMenu();
    if (!hitId) {
      if (!isShift) { state.selectedId = null; state.selectedIds.clear(); syncAll(); }
      return;
    }
    selectObject(hitId, isShift);
  });

  viewport.sculptRadius = state.sculpt.radius;
  viewport.stampRadius = 14;
  viewport.onTransformStart = () => pushHistory();
  viewport.onTransformLive = () => { syncInspectorNumbers(); syncStats(); };
  viewport.onTransformEnd = () => syncAll();

  viewport.onAltDuplicate = (obj) => {
    pushHistory();
    const copy = cloneSnap([obj])[0];
    copy.id = makeId(obj.kind);
    copy.name = `${obj.name} Kopie`;
    copy.assemblyType = null; copy.assemblyRole = null; copy.assemblyCfg = null;
    state.objects.push(copy);
    state.selectedId = copy.id;
    state.selectedIds = new Set([copy.id]);
    showToast(`Schnell-Kopie von „${obj.name}“ erstellt`);
    return copy;
  };

  let sculptSession = null;
  viewport.onToolPointerDown = (tool, e) => {
    closeCtxMenu();
    if (tool === 'sculpt') {
      let hit = viewport.raycastScene(e.clientX, e.clientY, state.selectedId);
      if (!hit) {
        hit = viewport.raycastScene(e.clientX, e.clientY);
        if (hit && hit.obj.id !== state.selectedId) selectObject(hit.obj.id, false);
      }
      if (!hit || hit.obj.locked) return false;
      pushHistory();
      const obj = hit.obj;
      sculptSession = { obj, lastLocal: [...hit.localPos], lastNormal: [...hit.localNormal], lastClient: [e.clientX, e.clientY] };
      if (state.sculpt.brush !== 'grab') {
        E.applySculptStroke(obj, hit.localPos, hit.localNormal, state.sculpt);
      }
      viewport.hoverHit = hit;
      syncStats(); viewport.renderFrame();
      return true;
    }

    if (tool === 'stamp') {
      const hit = viewport.raycastScene(e.clientX, e.clientY);
      const bedPt = !hit ? viewport._intersectPlaneZ(e.clientX, e.clientY, 0) : null;
      if (!hit && !bedPt) return false;
      const key = state.stamp.shape || 'star';
      const def = SHAPE_DEFS[key];
      if (!def) return false;
      pushHistory();
      const baseMesh = E.createRawMeshByKind(def.kind, def.params);
      const s = Number(state.stamp.size || 0.65);
      const isHole = !!state.stamp.asHole;
      const n = hit ? hit.worldNormal : [0, 0, 1];
      const rot = E.normalToEulerDeg(n);
      const wp = hit ? hit.worldPos : bedPt;
      const offset = isHole ? -6 * s : -1.5 * s;
      const pos = [
        Number((wp[0] + n[0] * offset).toFixed(1)),
        Number((wp[1] + n[1] * offset).toFixed(1)),
        Number(Math.max(0, wp[2] + n[2] * offset).toFixed(1)),
      ];
      const obj = {
        id: makeId(def.kind), name: isHole ? `Loch: ${def.name}` : `Stempel: ${def.name}`,
        kind: def.kind, params: { ...def.params }, mods: DEFAULT_MODS(),
        filament: def.fil, visible: true, isHole, pos, rot, scale: [s, s, s],
        extraGrid: null, baseMesh, mesh: baseMesh,
      };
      state.objects.push(obj);
      selectObject(obj.id, false);
      showToast(isHole ? `Loch „${def.name}“ auf Fläche gestempelt — „Ausschneiden“ zum Ausstanzen` : `„${def.name}“ direkt auf 3D-Fläche angebracht`);
      return true;
    }

    if (tool === 'measure') {
      const hit = viewport.raycastScene(e.clientX, e.clientY);
      const pt = hit ? hit.worldPos : viewport._intersectPlaneZ(e.clientX, e.clientY, 0);
      if (!pt) return false;
      if (state.measurePts.length >= 2) state.measurePts = [];
      state.measurePts.push(pt.map((v) => Number(v.toFixed(1))));
      viewport.measurePts = state.measurePts;
      updateMeasureReadout();
      viewport.renderFrame();
      return true;
    }
    return false;
  };

  viewport.onToolPointerMove = (tool, e) => {
    if (tool !== 'sculpt' || !sculptSession) return;
    const obj = sculptSession.obj;
    if (state.sculpt.brush === 'grab') {
      const dx = (e.clientX - sculptSession.lastClient[0]) * 0.25;
      const dy = -(e.clientY - sculptSession.lastClient[1]) * 0.25;
      sculptSession.lastClient = [e.clientX, e.clientY];
      const cy = Math.cos(viewport.cam.yaw), sy = Math.sin(viewport.cam.yaw);
      const dragDelta = [-sy * dx, cy * dx, dy];
      E.applySculptStroke(obj, sculptSession.lastLocal, sculptSession.lastNormal, { ...state.sculpt, dragDelta });
      sculptSession.lastLocal = [sculptSession.lastLocal[0] + dragDelta[0] * 0.4, sculptSession.lastLocal[1] + dragDelta[1] * 0.4, sculptSession.lastLocal[2] + dragDelta[2] * 0.4];
      syncStats(); viewport.renderFrame();
      return;
    }
    if (Math.hypot(e.clientX - sculptSession.lastClient[0], e.clientY - sculptSession.lastClient[1]) < 5) return;
    sculptSession.lastClient = [e.clientX, e.clientY];
    const hit = viewport.raycastScene(e.clientX, e.clientY, obj.id);
    if (!hit) return;
    viewport.hoverHit = hit;
    E.applySculptStroke(obj, hit.localPos, hit.localNormal, state.sculpt);
    syncStats(); viewport.renderFrame();
  };

  viewport.onToolPointerUp = (tool) => {
    if (tool === 'sculpt' && sculptSession) {
      sculptSession = null;
      syncAll();
    }
  };

  function updateMeasureReadout() {
    const el = $('measure-readout');
    if (!el) return;
    if (state.measurePts.length === 0) {
      el.textContent = '2 Punkte auf Objekt oder Bett anklicken';
    } else if (state.measurePts.length === 1) {
      const a = state.measurePts[0];
      el.textContent = `Start (${a[0]}, ${a[1]}, ${a[2]}) — 2. Punkt wählen`;
    } else {
      const [a, b] = state.measurePts;
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      el.textContent = `${dist.toFixed(1)} mm  (ΔX ${Math.abs(b[0] - a[0]).toFixed(1)} · ΔY ${Math.abs(b[1] - a[1]).toFixed(1)} · ΔZ ${Math.abs(b[2] - a[2]).toFixed(1)})`;
    }
  }

  /* ---------- Interactive SVG 3D Gizmos & Dimension HUD ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  const hudNodes = (() => {
    const root = svgEl('g', { style: 'display:none' });
    const selGroup = svgEl('g');

    const dimsGroup = svgEl('g', { class: 'hud-dims-group' });
    const mkDim = () => {
      const g = svgEl('g');
      const rect = svgEl('rect', { class: 'hud-dim-pill', x: -34, y: -10, width: 68, height: 20, rx: 10 });
      const txt = svgEl('text', { class: 'hud-dim-txt', x: 0, y: 0 });
      g.append(rect, txt); dimsGroup.append(g);
      return { g, rect, txt };
    };
    const dimX = mkDim(), dimY = mkDim(), dimZ = mkDim();

    // Move Plane Pads (XY / XZ / YZ)
    const planesGroup = svgEl('g');
    const mkPlane = (id, fill, stroke) => {
      const poly = svgEl('polygon', { class: 'hud-plane', 'data-hud-drag': `plane-${id}`, fill, stroke });
      planesGroup.appendChild(poly);
      return poly;
    };
    const planeXY = mkPlane('xy', '#3b82f6', '#2563eb');
    const planeXZ = mkPlane('xz', '#10b981', '#059669');
    const planeYZ = mkPlane('yz', '#f43f5e', '#e11d48');

    // Move & Scale Axes (Arrows in Move mode, Cubes in Scale mode!)
    const axesGroup = svgEl('g', { class: 'hud-axes-group' });
    const mkAxis = (axis, color) => {
      const g = svgEl('g', { class: 'hud-handle hud-axis', 'data-hud-drag': `axis-${axis}` });
      const hit = svgEl('line', { stroke: 'transparent', 'stroke-width': 16 });
      const line = svgEl('line', { stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      const knob = svgEl('circle', { r: 6.5, fill: color, stroke: '#ffffff', 'stroke-width': 1.8 });
      const cube = svgEl('rect', { width: 12, height: 12, rx: 2.5, fill: color, stroke: '#ffffff', 'stroke-width': 1.8, style: 'display:none' });
      const lbl = svgEl('text', { fill: '#fff', 'font-family': 'JetBrains Mono, monospace', 'font-size': 8.5, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
      lbl.textContent = axis.toUpperCase();
      g.append(hit, line, knob, cube, lbl); axesGroup.append(g);
      return { g, hit, line, knob, cube, lbl };
    };
    const axisX = mkAxis('x', '#f43f5e'), axisY = mkAxis('y', '#10b981'), axisZ = mkAxis('z', '#3b82f6');

    // 3D RGB Rotation Rings (Red X, Green Y, Blue Z)
    const rotGroup = svgEl('g', { style: 'display:none' });
    const mkRotRing = (axis, color) => {
      const g = svgEl('g', { 'data-hud-drag': `rot-${axis}` });
      const hit = svgEl('polyline', { class: 'hud-rot-hit' });
      const vis = svgEl('polyline', { class: 'hud-rot-ring', stroke: color });
      g.append(hit, vis); rotGroup.append(g);
      return { g, hit, vis };
    };
    const rotX = mkRotRing('x', '#f43f5e'), rotY = mkRotRing('y', '#10b981'), rotZ = mkRotRing('z', '#3b82f6');
    const rotReadout = mkDim(); rotReadout.g.style.display = 'none';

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

    selGroup.append(dimsGroup, rotGroup, planesGroup, axesGroup, ...corners.map((c) => c.g), topG, rotReadout.g);

    // Live 3D Sculpt / Stamp Brush Surface Ring
    const sculptGroup = svgEl('g', { style: 'display:none;pointer-events:none' });
    const sculptPoly = svgEl('polyline', { class: 'hud-sculpt-ring' });
    const sculptNorm = svgEl('line', { stroke: '#e11d74', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    const sculptDot = svgEl('circle', { r: 3.2, fill: '#e11d74' });
    sculptGroup.append(sculptPoly, sculptNorm, sculptDot);

    // Live 3D Millimeter Ruler Overlay
    const measureGroup = svgEl('g', { style: 'display:none;pointer-events:none' });
    const measureLine = svgEl('line', { class: 'hud-measure-line' });
    const measureA = svgEl('circle', { r: 5.5, fill: '#f43f5e', stroke: '#ffffff', 'stroke-width': 2 });
    const measureB = svgEl('circle', { r: 5.5, fill: '#f43f5e', stroke: '#ffffff', 'stroke-width': 2 });
    const measurePill = mkDim();
    measureGroup.append(measureLine, measureA, measureB, measurePill.g);

    root.append(selGroup, sculptGroup, measureGroup);
    hudSvg.append(root);
    return {
      root, selGroup, dimsGroup, dimX, dimY, dimZ,
      planesGroup, planeXY, planeXZ, planeYZ,
      axesGroup, axisX, axisY, axisZ,
      rotGroup, rotX, rotY, rotZ, rotReadout,
      corners, topG, sculptGroup, sculptPoly, sculptNorm, sculptDot,
      measureGroup, measureLine, measureA, measureB, measurePill,
    };
  })();

  /* ---------- Live Interactive 3D Orientation ViewCube / Axis Gimbal ---------- */
  const vcSvg = $('viewcube-svg');
  const vcAxes = [
    { id: 'right', lbl: 'X',  v: [ 1,  0,  0], col: '#ef4444', pos: true  },
    { id: 'left',  lbl: '-X', v: [-1,  0,  0], col: '#ef4444', pos: false },
    { id: 'back',  lbl: 'Y',  v: [ 0,  1,  0], col: '#10b981', pos: true  },
    { id: 'front', lbl: '-Y', v: [ 0, -1,  0], col: '#10b981', pos: false },
    { id: 'top',   lbl: 'Z',  v: [ 0,  0,  1], col: '#3b82f6', pos: true  },
  ];
  let lastVcSig = '';
  function updateViewCube(cam) {
    if (!vcSvg || !cam) return;
    const sig = `${cam.yaw.toFixed(3)},${cam.pitch.toFixed(3)},${cam.ortho ? 1 : 0}`;
    if (sig === lastVcSig) return;
    lastVcSig = sig;
    const tag = $('vc-mode-tag');
    if (tag) tag.textContent = cam.ortho ? 'ORTHO' : 'PERSP';
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    // Camera right, up, forward vectors in Z-up world coordinates
    const fwd = [-cp * cy, -cp * sy, -sp];
    const right = [-sy, cy, 0];
    const up = [-sp * cy, -sp * sy, cp];
    const R = 24;
    const items = vcAxes.map((a) => {
      const px = (a.v[0] * right[0] + a.v[1] * right[1] + a.v[2] * right[2]) * R;
      const py = -(a.v[0] * up[0] + a.v[1] * up[1] + a.v[2] * up[2]) * R;
      const depth = -(a.v[0] * fwd[0] + a.v[1] * fwd[1] + a.v[2] * fwd[2]);
      return { ...a, px, py, depth };
    }).sort((a, b) => a.depth - b.depth);
    vcSvg.innerHTML = '';
    const bg = svgEl('circle', { cx: 0, cy: 0, r: 30, fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.08, 'stroke-width': 1 });
    vcSvg.appendChild(bg);
    items.forEach((it) => {
      if (it.pos) {
        vcSvg.appendChild(svgEl('line', {
          x1: 0, y1: 0, x2: it.px.toFixed(1), y2: it.py.toFixed(1),
          stroke: it.col, 'stroke-width': it.depth > 0 ? 2 : 1.2, 'stroke-opacity': it.depth > 0 ? 0.9 : 0.35, 'stroke-linecap': 'round',
        }));
      }
      const g = svgEl('g', { class: 'vc-node', 'data-vc-cam': it.id });
      const rad = it.pos ? (it.depth > 0 ? 8.2 : 6.8) : 5.4;
      g.appendChild(svgEl('circle', {
        cx: it.px.toFixed(1), cy: it.py.toFixed(1), r: rad.toFixed(1),
        fill: it.pos ? it.col : 'var(--surface-strong)',
        stroke: it.pos ? '#ffffff' : it.col,
        'stroke-width': it.pos ? 1.4 : 1.2,
        opacity: it.depth > -0.2 ? 0.98 : 0.48,
      }));
      if (it.pos) {
        const t = svgEl('text', { class: 'vc-lbl', x: it.px.toFixed(1), y: it.py.toFixed(1), fill: '#ffffff' });
        t.textContent = it.lbl;
        g.appendChild(t);
      }
      vcSvg.appendChild(g);
    });
    const ctr = svgEl('circle', { class: 'vc-center', 'data-vc-cam': 'iso', cx: 0, cy: 0, r: 4, fill: 'var(--ink)', opacity: 0.25 });
    vcSvg.appendChild(ctr);
  }
  vcSvg?.addEventListener('click', (e) => {
    const t = e.target.closest('[data-vc-cam]');
    if (!t) return;
    viewport.setCameraPreset(t.getAttribute('data-vc-cam'));
    viewport.renderFrame();
  });

  let lastHud = null;
  viewport.onRenderHud = (hud) => {
    lastHud = hud;
    if (hud?.cam) updateViewCube(hud.cam);
    if (!hud) { hudNodes.root.style.display = 'none'; return; }
    hudNodes.root.style.display = '';
    hudSvg.classList.toggle('hide-dims', !state.showDims);

    const placePill = (n, pt, text) => {
      if (!pt) { n.g.style.display = 'none'; return; }
      n.g.style.display = '';
      n.g.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      n.txt.textContent = text;
      const w = Math.max(58, text.length * 6.5 + 14);
      n.rect.setAttribute('x', (-w / 2).toFixed(1)); n.rect.setAttribute('width', w.toFixed(1));
    };

    // 1. Live Sculpt / Stamp Surface Cursor Ring
    if (hud.sculptRing && hud.sculptRing.pts.length > 2) {
      hudNodes.sculptGroup.style.display = '';
      hudNodes.sculptPoly.setAttribute('points', hud.sculptRing.pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
      if (hud.sculptRing.center && hud.sculptRing.normalTip) {
        hudNodes.sculptNorm.setAttribute('x1', hud.sculptRing.center.x); hudNodes.sculptNorm.setAttribute('y1', hud.sculptRing.center.y);
        hudNodes.sculptNorm.setAttribute('x2', hud.sculptRing.normalTip.x); hudNodes.sculptNorm.setAttribute('y2', hud.sculptRing.normalTip.y);
        hudNodes.sculptDot.setAttribute('cx', hud.sculptRing.center.x); hudNodes.sculptDot.setAttribute('cy', hud.sculptRing.center.y);
      }
    } else hudNodes.sculptGroup.style.display = 'none';

    // 2. Live 3D Millimeter Ruler
    if (hud.measureHud && hud.measureHud.a) {
      const m = hud.measureHud;
      hudNodes.measureGroup.style.display = '';
      hudNodes.measureA.setAttribute('cx', m.a.x); hudNodes.measureA.setAttribute('cy', m.a.y);
      if (m.b) {
        hudNodes.measureB.style.display = ''; hudNodes.measureLine.style.display = '';
        hudNodes.measureB.setAttribute('cx', m.b.x); hudNodes.measureB.setAttribute('cy', m.b.y);
        hudNodes.measureLine.setAttribute('x1', m.a.x); hudNodes.measureLine.setAttribute('y1', m.a.y);
        hudNodes.measureLine.setAttribute('x2', m.b.x); hudNodes.measureLine.setAttribute('y2', m.b.y);
        placePill(hudNodes.measurePill, m.mid, `${m.dist.toFixed(1)} mm`);
      } else {
        hudNodes.measureB.style.display = 'none'; hudNodes.measureLine.style.display = 'none'; hudNodes.measurePill.g.style.display = 'none';
      }
    } else hudNodes.measureGroup.style.display = 'none';

    // 3. Selection Gizmos (only when an object is selected and not in Sculpt/Measure focus!)
    const showSel = hud.bounds && state.selectedId && !['sculpt', 'stamp', 'measure'].includes(viewport.toolMode);
    hudNodes.selGroup.style.display = showSel ? '' : 'none';
    if (!showSel) return;

    placePill(hudNodes.dimX, hud.dimX, `${hud.dims.w.toFixed(1)} mm`);
    placePill(hudNodes.dimY, hud.dimY, `${hud.dims.d.toFixed(1)} mm`);
    placePill(hudNodes.dimZ, hud.dimZ, `${hud.dims.h.toFixed(1)} mm`);

    const isMove = viewport.toolMode === 'move';
    const isScale = viewport.toolMode === 'scale';
    const isRotate = viewport.toolMode === 'rotate';

    // Plane Move Pads (Move mode)
    hudNodes.planesGroup.style.display = isMove ? '' : 'none';
    if (isMove) {
      const setPoly = (el, pts) => {
        if (!pts || pts.some((p) => !p)) { el.style.display = 'none'; return; }
        el.style.display = '';
        el.setAttribute('points', pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
      };
      setPoly(hudNodes.planeXY, hud.planeXY);
      setPoly(hudNodes.planeXZ, hud.planeXZ);
      setPoly(hudNodes.planeYZ, hud.planeYZ);
    }

    // X/Y/Z Axis Arrows (Move) or Scale Cubes (Scale)
    const showAxes = (isMove || isScale) && hud.center;
    hudNodes.axesGroup.style.display = showAxes ? '' : 'none';
    if (showAxes) {
      const placeAxis = (n, axisKey, end) => {
        if (!end) { n.g.style.display = 'none'; return; }
        n.g.style.display = '';
        n.g.dataset.hudDrag = isScale ? `scale-${axisKey}` : `axis-${axisKey}`;
        n.hit.setAttribute('x1', hud.center.x); n.hit.setAttribute('y1', hud.center.y);
        n.hit.setAttribute('x2', end.x); n.hit.setAttribute('y2', end.y);
        n.line.setAttribute('x1', hud.center.x); n.line.setAttribute('y1', hud.center.y);
        n.line.setAttribute('x2', end.x); n.line.setAttribute('y2', end.y);
        n.knob.style.display = isScale ? 'none' : '';
        n.cube.style.display = isScale ? '' : 'none';
        if (isScale) {
          n.cube.setAttribute('x', (end.x - 6).toFixed(1)); n.cube.setAttribute('y', (end.y - 6).toFixed(1));
        } else {
          n.knob.setAttribute('cx', end.x); n.knob.setAttribute('cy', end.y);
        }
        n.lbl.setAttribute('x', end.x); n.lbl.setAttribute('y', end.y);
      };
      placeAxis(hudNodes.axisX, 'x', hud.axisX);
      placeAxis(hudNodes.axisY, 'y', hud.axisY);
      placeAxis(hudNodes.axisZ, 'z', hud.axisZ);
    }

    // 3D RGB Rotation Rings (Rotate mode!)
    hudNodes.rotGroup.style.display = (isRotate && hud.rotRings) ? '' : 'none';
    if (isRotate && hud.rotRings) {
      const setRing = (n, pts) => {
        const s = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        n.hit.setAttribute('points', s); n.vis.setAttribute('points', s);
      };
      setRing(hudNodes.rotX, hud.rotRings.x);
      setRing(hudNodes.rotY, hud.rotRings.y);
      setRing(hudNodes.rotZ, hud.rotRings.z);
    }

    const showCorners = isMove || isScale;
    hud.corners.forEach((c, i) => {
      const n = hudNodes.corners[i];
      if (!c.pt || !showCorners) { n.g.style.display = 'none'; return; }
      n.g.style.display = ''; n.g.setAttribute('transform', `translate(${c.pt.x.toFixed(1)}, ${c.pt.y.toFixed(1)})`);
    });

    if (hud.topHandle && showCorners) {
      hudNodes.topG.style.display = '';
      hudNodes.topG.setAttribute('transform', `translate(${hud.topHandle.x.toFixed(1)}, ${(hud.topHandle.y - 12).toFixed(1)})`);
    } else hudNodes.topG.style.display = 'none';
  };

  /* Window-bound Interactive Handle Dragging (Move Arrows + Plane Pads, 3D RGB Rotate Rings, Scale Cubes, Corner & Top Resize!) */
  (() => {
    let drag = null;
    hudSvg.addEventListener('contextmenu', (e) => e.preventDefault());
    hudSvg.addEventListener('pointerdown', (e) => {
      if (e.button === 2) {
        e.stopPropagation(); e.preventDefault();
        viewport.onContextMenu?.(e.clientX, e.clientY, state.selectedId);
        return;
      }
      if (e.button !== 0) return;
      const handleEl = e.target.closest('[data-hud-drag]');
      if (!handleEl || !lastHud || !lastHud.bounds) return;
      const targets = getSelectedObjects().filter((o) => !o.locked);
      if (!targets.length) { showToast('Ausgewähltes Objekt ist gesperrt'); return; }
      e.stopPropagation(); e.preventDefault();
      pushHistory();
      const kind = handleEl.dataset.hudDrag;
      const b = lastHud.bounds;
      const cx = (b.min[0] + b.max[0]) * 0.5, cy = (b.min[1] + b.max[1]) * 0.5, cz = (b.min[2] + b.max[2]) * 0.5;
      const planeZ = kind.startsWith('corner') ? b.min[2] : cz;
      const startHit = viewport._intersectPlaneZ(e.clientX, e.clientY, planeZ);
      const axisEnd = kind.endsWith('-x') ? lastHud.axisX : kind.endsWith('-y') ? lastHud.axisY : lastHud.axisZ;

      drag = {
        kind, startX: e.clientX, startY: e.clientY, planeZ, center: [cx, cy, cz],
        center2D: lastHud.center || { x: e.clientX, y: e.clientY },
        startAngle: lastHud.center ? Math.atan2(e.clientY - lastHud.center.y, e.clientX - lastHud.center.x) : 0,
        startHit,
        startDistXY: startHit ? Math.max(8, Math.hypot(startHit[0] - cx, startHit[1] - cy)) : 40,
        startDims: { ...lastHud.dims },
        axisVec: (() => {
          if (kind === 'top-h' && lastHud.topHandle && lastHud.topBase) {
            return { ux: 0, uy: -1, pxPerMm: Math.max(0.5, Math.abs(lastHud.topBase.y - lastHud.topHandle.y) / Math.max(2, lastHud.dims.h)) };
          }
          const c = lastHud.center;
          if (!c || !axisEnd) return { ux: 0, uy: -1, pxPerMm: 2 };
          const dx = axisEnd.x - c.x, dy = axisEnd.y - c.y, len = Math.max(12, Math.hypot(dx, dy));
          const wLen = lastHud.gLen || 42;
          return { ux: dx / len, uy: dy / len, pxPerMm: Math.max(0.4, len / wLen) };
        })(),
        snaps: targets.map((o) => ({ obj: o, pos: [...o.pos], rot: [...o.rot], scale: [...o.scale], minZ: E.getObjectWorldBounds(o).min[2] })),
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const snapStep = !e.altKey ? SNAP_STEPS[state.snapIdx] : 0;
      const snap = (v, step) => step > 0 ? Math.round(v / step) * step : Number(v.toFixed(1));

      if (drag.kind.startsWith('rot-')) {
        const ai = drag.kind === 'rot-x' ? 0 : drag.kind === 'rot-y' ? 1 : 2;
        const curAng = Math.atan2(e.clientY - drag.center2D.y, e.clientX - drag.center2D.x);
        let dDeg = ((curAng - drag.startAngle) * 180) / Math.PI;
        if (dDeg > 180) dDeg -= 360; if (dDeg < -180) dDeg += 360;
        const stepDeg = !e.altKey && snapStep > 0 ? 15 : 1;
        for (const s of drag.snaps) {
          const nv = Math.round((s.rot[ai] + dDeg) / stepDeg) * stepDeg;
          s.obj.rot[ai] = nv;
        }
        const disp = drag.snaps[0].obj.rot[ai];
        hudNodes.rotReadout.g.style.display = '';
        hudNodes.rotReadout.g.setAttribute('transform', `translate(${(drag.center2D.x).toFixed(1)}, ${(drag.center2D.y - 26).toFixed(1)})`);
        hudNodes.rotReadout.txt.textContent = `${drag.kind.slice(-1).toUpperCase()} ${disp}°`;
      } else if (drag.kind.startsWith('scale-')) {
        const ai = drag.kind === 'scale-x' ? 0 : drag.kind === 'scale-y' ? 1 : 2;
        const proj = (e.clientX - drag.startX) * drag.axisVec.ux + (e.clientY - drag.startY) * drag.axisVec.uy;
        const deltaMm = proj / Math.max(0.5, drag.axisVec.pxPerMm);
        const baseDim = ai === 0 ? drag.startDims.w : ai === 1 ? drag.startDims.d : drag.startDims.h;
        const f = Math.max(0.15, Math.min(4.5, (baseDim + deltaMm) / Math.max(2, baseDim)));
        for (const s of drag.snaps) {
          s.obj.scale[ai] = Number((s.scale[ai] * f).toFixed(3));
          const curMinZ = E.getObjectWorldBounds(s.obj).min[2];
          s.obj.pos[2] = Number(Math.max(0, s.obj.pos[2] + (s.minZ - curMinZ)).toFixed(2));
        }
      } else if (drag.kind.startsWith('plane-')) {
        if (drag.kind === 'plane-xy') {
          const hit = viewport._intersectPlaneZ(e.clientX, e.clientY, drag.planeZ);
          if (hit && drag.startHit) {
            for (const s of drag.snaps) {
              s.obj.pos[0] = Math.max(-145, Math.min(145, snap(s.pos[0] + (hit[0] - drag.startHit[0]), snapStep)));
              s.obj.pos[1] = Math.max(-145, Math.min(145, snap(s.pos[1] + (hit[1] - drag.startHit[1]), snapStep)));
            }
          }
        } else {
          const dz = snap((drag.startY - e.clientY) * (viewport.cam.dist * 0.0014), snapStep ? Math.min(snapStep, 2) : 0);
          const dh = snap((e.clientX - drag.startX) * (viewport.cam.dist * 0.0014), snapStep);
          const hAxis = drag.kind === 'plane-xz' ? 0 : 1;
          for (const s of drag.snaps) {
            s.obj.pos[hAxis] = Math.max(-145, Math.min(145, Number((s.pos[hAxis] + dh).toFixed(1))));
            s.obj.pos[2] = Math.max(0, Number((s.pos[2] + dz).toFixed(1)));
          }
        }
      } else if (drag.kind.startsWith('corner')) {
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

    const endDrag = () => {
      if (!drag) return;
      drag = null;
      hudNodes.rotReadout.g.style.display = 'none';
      syncAll();
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  })();

  /* ---------- Selection (Group-Aware) & History (Sculpt-Safe) ---------- */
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
    else {
      const hitObj = state.objects.find((o) => o.id === id);
      const grpIds = (!additive && hitObj?.groupId)
        ? state.objects.filter((o) => o.groupId === hitObj.groupId).map((o) => o.id)
        : [id];
      if (additive) {
        if (state.selectedIds.has(id) && state.selectedIds.size > 1) {
          state.selectedIds.delete(id); state.selectedId = Array.from(state.selectedIds).pop() || null;
        } else { state.selectedIds.add(id); state.selectedId = id; }
      } else { state.selectedId = id; state.selectedIds = new Set(grpIds); }
    }
    syncAll();
  }

  function cloneMeshForHistory(mesh) {
    if (!mesh || !mesh._sculpt) return mesh;
    return {
      positions: new Float32Array(mesh.positions),
      normals: new Float32Array(mesh.normals),
      triCount: mesh.triCount,
      bounds: { min: [...mesh.bounds.min], max: [...mesh.bounds.max] },
      volumeCm3: mesh.volumeCm3,
      _rev: (mesh._rev || 0) + 1,
      _sculpt: { uPts: mesh._sculpt.uPts.map((p) => [...p]), idx: mesh._sculpt.idx, adj: mesh._sculpt.adj },
    };
  }

  function cloneSnap(objs) {
    return objs.map((o) => {
      const mCopy = cloneMeshForHistory(o.mesh);
      return {
        id: o.id, name: o.name, kind: o.kind,
        assemblyType: o.assemblyType || null,
        assemblyRole: o.assemblyRole || null,
        assemblyCfg: o.assemblyCfg ? { ...o.assemblyCfg } : null,
        groupId: o.groupId || null,
        locked: !!o.locked,
        customColor: o.customColor || null,
        dualColor: o.dualColor || null,
        customFinish: o.customFinish || null,
        dualAngle: o.dualAngle ?? 0,
        rainbowSilk: !!o.rainbowSilk,
        customRough: o.customRough ?? null,
        customMetal: o.customMetal ?? null,
        customClearcoat: o.customClearcoat ?? null,
        customAlpha: o.customAlpha ?? null,
        params: o.params ? JSON.parse(JSON.stringify(o.params)) : {},
        mods: o.mods ? { ...DEFAULT_MODS(), ...o.mods } : DEFAULT_MODS(),
        filament: o.filament, visible: o.visible !== false, isHole: !!o.isHole,
        pos: [...o.pos], rot: [...o.rot], scale: [...o.scale],
        extraGrid: o.extraGrid || null,
        baseMesh: o.baseMesh === o.mesh ? mCopy : cloneMeshForHistory(o.baseMesh || o.mesh),
        mesh: mCopy,
      };
    });
  }

  let autoSaveTimer = null;
  function scheduleAutoSave() {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      try {
        const pack = {
          version: 6,
          title: $('proj-title')?.value || 'Entwurf',
          savedAt: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
          slicer: state.slicer,
          objects: state.objects.filter((o) => o.kind !== 'mesh-static').map((o) => ({
            id: o.id, name: o.name, kind: o.kind, params: o.params, mods: o.mods,
            filament: o.filament, customColor: o.customColor || null, dualColor: o.dualColor || null,
            dualAngle: o.dualAngle ?? 0, rainbowSilk: !!o.rainbowSilk, customFinish: o.customFinish || null,
            customRough: o.customRough ?? null, customMetal: o.customMetal ?? null,
            customClearcoat: o.customClearcoat ?? null, customAlpha: o.customAlpha ?? null,
            groupId: o.groupId || null, locked: !!o.locked, visible: o.visible !== false, isHole: !!o.isHole,
            pos: o.pos, rot: o.rot, scale: o.scale,
          })),
        };
        if (pack.objects.length) localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(pack));
      } catch { /* ignore quota errors */ }
    }, 650);
  }

  function pushHistory(label = '') {
    const tStr = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const count = state.objects.length;
    const autoLbl = label || (count ? `Stand (${count} ${count === 1 ? 'Teil' : 'Teile'})` : 'Leeres Bett');
    state.history = state.history.slice(0, state.histIdx + 1);
    state.history.push({ label: autoLbl, time: tStr, objects: cloneSnap(state.objects), selectedId: state.selectedId, selectedIds: Array.from(state.selectedIds) });
    if (state.history.length > 45) state.history.shift();
    state.histIdx = state.history.length - 1;
    updateUndoBtns();
    scheduleAutoSave();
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

  /* ---------- Shape Factory (40 Shapes) & 24 Product/Assembly Presets ---------- */
  const SHAPE_DEFS = {
    bolt:          { name: 'Gewinde-Bolzen',     kind: 'bolt',       fil: 'silver',     params: { diameter: 22, h: 48, pitch: 4.0, headH: 8 } },
    nut:           { name: 'Mutter 6-Kant',      kind: 'nut',        fil: 'silver',     params: { diameter: 36, bore: 20, h: 14 } },
    lbracket:      { name: 'L-Winkel (Verstärkt)', kind: 'lbracket', fil: 'carbon',     params: { w: 64, d: 34, h: 58, thick: 6.5 } },
    tslot:         { name: 'T-Nut-Schiene 2020', kind: 'tslot',      fil: 'silver',     params: { size: 24, h: 110 } },
    elbow:         { name: 'Rohr-Bogen 90°',     kind: 'elbow',      fil: 'copper',     params: { radius: 32, diameter: 26, wall: 3.6 } },
    capsule:       { name: 'Kapsel / Pille',     kind: 'capsule',    fil: 'pearl',      params: { diameter: 34, h: 76 } },
    octa:          { name: 'Kristall-Oktaeder',  kind: 'octa',       fil: 'gold',       params: { diameter: 52, h: 64, sides: 6 } },
    torusknot:     { name: 'Torus-Knoten 3D',    kind: 'torusknot',  fil: 'copper',     params: { diameter: 78, tube: 7.5, p: 2, q: 3 } },
    spring:        { name: 'Spiral-Feder',       kind: 'spring',     fil: 'silver',     params: { diameter: 46, wire: 6, turns: 5, h: 68 } },
    frame:         { name: 'Bilder-Rahmen',      kind: 'frame',      fil: 'gold',       params: { w: 116, d: 148, border: 16, h: 14 } },
    'drawer-unit': { name: 'Fertige Schublade',  kind: 'drawer-unit', fil: 'pearl',     params: { w: 38, d: 46, h: 34, wall: 2.2, handleStyle: 'knob' } },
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
    pushHistory(`+ ${def.name}`);
    const baseMesh = E.createRawMeshByKind(def.kind, def.params);
    const pos = isHole ? [0, 0, 0] : (state.objects.length ? [((state.objects.length % 5) - 2) * 18, ((state.objects.length % 3) - 1) * 14, 0] : [0, 0, 0]);
    const obj = {
      id: makeId(def.kind), name: isHole ? `Loch: ${def.name}` : def.name,
      kind: def.kind, params: { ...def.params }, mods: DEFAULT_MODS(),
      filament: def.fil, visible: true, isHole, pos, rot: [0, 0, 0], scale: [1, 1, 1],
      extraGrid: null, baseMesh, mesh: baseMesh,
    };
    state.objects.push(obj);
    selectObject(obj.id, false);
    if (rightPanel.classList.contains('is-collapsed')) { rightPanel.classList.remove('is-collapsed'); document.body.classList.remove('right-closed'); }
    showToast(isHole ? `${def.name} als Schnitt-Körper (Loch) eingefügt` : `${def.name} hinzugefügt`);
  }

  const PRESET_TITLES = {
    adventskalender: 'Adventskalender Baum (24)',
    'adventskalender-haus': 'Adventskalender Haus (24)',
    'adventskalender-kommode': 'Advents-Kommode (24)',
    drawerchest: 'Schubladen-Schrank (12)',
    giftbox: 'Geschenkbox mit Deckel',
    lighthaus: 'LED-Lichthaus',
    threadjar: 'Schraub-Dose mit Gewinde',
    gridfinity: 'Gridfinity 3×2 System-Box',
    signboard: 'Wand-Schild / Hausnummer',
    displaystand: 'Stufen-Display Etagere',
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
    pushHistory(`Teilen (${axis.toUpperCase()})`);
    const parts = E.planeCutObject(obj, axis, state.cutRatio ?? 0.5);
    if (parts.length < 2) { showToast('Objekt konnte an dieser Position nicht geteilt werden'); return; }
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

  /* ---------- Interactive 2D Vector Shape & Spline Curve Designer ---------- */
  const vecCanvas = $('vec-canvas');
  const vecCtx = vecCanvas ? vecCanvas.getContext('2d') : null;

  function drawVectorEditor() {
    if (!vecCtx) return;
    const w = vecCanvas.width, h = vecCanvas.height, cx = w * 0.5, cy = h * 0.5, sc = 1.9;
    vecCtx.fillStyle = '#0c101a';
    vecCtx.fillRect(0, 0, w, h);
    // Subtle coordinate grid
    vecCtx.strokeStyle = 'rgba(255,255,255,0.06)'; vecCtx.lineWidth = 1;
    for (let x = 20; x < w; x += 24) { vecCtx.beginPath(); vecCtx.moveTo(x, 0); vecCtx.lineTo(x, h); vecCtx.stroke(); }
    for (let y = 20; y < h; y += 24) { vecCtx.beginPath(); vecCtx.moveTo(0, y); vecCtx.lineTo(w, y); vecCtx.stroke(); }

    const toPx = ([x, y]) => [cx + x * sc, cy - y * sc];
    const smooth = $('vec-smooth')?.checked !== false;
    const pts = state.vecPts;
    const drawPts = smooth && pts.length >= 3 ? (() => {
      const out = [], n = pts.length;
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        for (let s = 0; s < 5; s++) {
          const t = s / 5, t2 = t * t, t3 = t2 * t;
          const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
          const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
          out.push([x, y]);
        }
      }
      return out;
    })() : pts;

    if (drawPts.length >= 3) {
      vecCtx.fillStyle = 'rgba(201, 24, 114, 0.22)';
      vecCtx.strokeStyle = '#f44a98'; vecCtx.lineWidth = 2.2;
      vecCtx.beginPath();
      drawPts.forEach((pt, i) => { const [x, y] = toPx(pt); if (i === 0) vecCtx.moveTo(x, y); else vecCtx.lineTo(x, y); });
      vecCtx.closePath(); vecCtx.fill(); vecCtx.stroke();
    }

    pts.forEach((pt) => {
      const [x, y] = toPx(pt);
      vecCtx.fillStyle = '#e9d4a2';
      vecCtx.beginPath(); vecCtx.arc(x, y, 4.8, 0, Math.PI * 2); vecCtx.fill();
      vecCtx.strokeStyle = '#ffffff'; vecCtx.lineWidth = 1.4; vecCtx.stroke();
    });
  }

  function syncLiveVectorObj() {
    const sel = getPrimary();
    if (sel && sel.kind === 'vector') {
      sel.params.points = state.vecPts.map((p) => [...p]);
      sel.params.smooth = $('vec-smooth')?.checked !== false;
      sel.params.height = Number($('vec-h')?.value || 18);
      sel.params.bevel = Number($('vec-bevel')?.value || 2);
      sel.params.mode = $('vec-mode')?.value || 'solid';
      rebuildObject(sel, true);
      syncStats(); viewport.renderFrame();
    }
  }

  if (vecCanvas) {
    let vDrag = -1;
    const sc = 1.9;
    const toPx = ([x, y]) => [vecCanvas.width * 0.5 + x * sc, vecCanvas.height * 0.5 - y * sc];
    const fromPx = (mx, my) => [Math.round(Math.max(-62, Math.min(62, (mx - vecCanvas.width * 0.5) / sc))), Math.round(Math.max(-42, Math.min(42, (vecCanvas.height * 0.5 - my) / sc)))];
    const getPos = (e) => { const r = vecCanvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * vecCanvas.width, ((e.clientY - r.top) / r.height) * vecCanvas.height]; };

    vecCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
    vecCanvas.addEventListener('pointerdown', (e) => {
      const [mx, my] = getPos(e);
      const hitIdx = state.vecPts.findIndex((pt) => { const [px, py] = toPx(pt); return Math.hypot(mx - px, my - py) < 12; });
      if (e.button === 2 && hitIdx >= 0 && state.vecPts.length > 3) {
        state.vecPts.splice(hitIdx, 1); drawVectorEditor(); syncLiveVectorObj(); return;
      }
      if (hitIdx >= 0) { vDrag = hitIdx; vecCanvas.setPointerCapture(e.pointerId); }
    });
    vecCanvas.addEventListener('pointermove', (e) => {
      if (vDrag < 0) return;
      const [mx, my] = getPos(e);
      state.vecPts[vDrag] = fromPx(mx, my);
      drawVectorEditor();
      syncLiveVectorObj();
    });
    vecCanvas.addEventListener('pointerup', () => { vDrag = -1; });
    vecCanvas.addEventListener('dblclick', (e) => {
      const [mx, my] = getPos(e);
      let bestI = 0, bestD = Infinity;
      for (let i = 0; i < state.vecPts.length; i++) {
        const a = toPx(state.vecPts[i]), b = toPx(state.vecPts[(i + 1) % state.vecPts.length]);
        const midX = (a[0] + b[0]) * 0.5, midY = (a[1] + b[1]) * 0.5;
        const d = Math.hypot(mx - midX, my - midY);
        if (d < bestD) { bestD = d; bestI = i + 1; }
      }
      state.vecPts.splice(bestI, 0, fromPx(mx, my));
      drawVectorEditor(); syncLiveVectorObj();
      showToast('Neuer Kurven-Punkt hinzugefügt');
    });

    $('vec-preset')?.addEventListener('change', (e) => {
      const p = E.VECTOR_SHAPE_PRESETS[e.target.value];
      if (!p) return;
      state.vecPts = p.map((pt) => [...pt]);
      drawVectorEditor(); syncLiveVectorObj();
    });
    $('vec-h')?.addEventListener('input', (e) => { $('vec-h-v').textContent = `${e.target.value} mm`; syncLiveVectorObj(); });
    $('vec-bevel')?.addEventListener('input', (e) => { $('vec-bevel-v').textContent = `${Number(e.target.value).toFixed(1)} mm`; syncLiveVectorObj(); });
    $('vec-smooth')?.addEventListener('change', () => { drawVectorEditor(); syncLiveVectorObj(); });
    $('vec-mode')?.addEventListener('change', syncLiveVectorObj);

    $('btn-vec-add')?.addEventListener('click', () => {
      pushHistory();
      const mode = $('vec-mode')?.value || 'solid';
      const params = {
        points: state.vecPts.map((p) => [...p]),
        height: Number($('vec-h')?.value || 18),
        bevel: Number($('vec-bevel')?.value || 2),
        smooth: $('vec-smooth')?.checked !== false,
        mode, wall: 3.2, sizeMm: 86,
      };
      const baseMesh = E.createRawMeshByKind('vector', params);
      const labels = { solid: 'Vektor-Form', bowl: 'Vektor-Schale', frame: 'Vektor-Rahmen', cutter: 'Vektor-Ausstecher' };
      const obj = {
        id: makeId('vec'), name: labels[mode] || 'Eigene Form', kind: 'vector', params,
        mods: DEFAULT_MODS(), filament: mode === 'cutter' ? 'magenta' : 'gold',
        visible: true, isHole: false, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1],
        extraGrid: null, baseMesh, mesh: baseMesh,
      };
      state.objects.push(obj);
      selectObject(obj.id, false);
      viewport.autoFrame(state.objects);
      viewport.renderFrame();
      showToast(`${obj.name} in 3D erstellt — Punkte links weiter formbar!`);
    });
    drawVectorEditor();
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

  /* ---------- 16 Spherical Material Orbs ---------- */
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
      pushHistory(`Filament: ${fil.short}`);
      targets.forEach((o) => {
        o.filament = fil.id;
        o.customColor = null;
        o.customFinish = null;
        o.rainbowSilk = false;
        o.customRough = null;
        o.customMetal = null;
        o.customClearcoat = null;
        o.customAlpha = null;
      });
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
      const fmtVal = (v) => {
        if (fmt) return fmt(v);
        const n = Number(v);
        const txt = Number.isFinite(n) ? (Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1)) : String(v);
        return `${txt} ${unit}`;
      };
      const row = document.createElement('div'); row.className = 'slider-row';
      const head = document.createElement('div'); head.className = 'slider-head';
      const sL = document.createElement('span'); sL.textContent = label;
      const sV = document.createElement('span'); sV.className = 'slider-val'; sV.textContent = fmtVal(val);
      head.append(sL, sV);
      const inp = document.createElement('input'); inp.type = 'range'; inp.className = 'range';
      inp.min = min; inp.max = max; inp.step = step; inp.value = val;
      inp.addEventListener('pointerdown', () => pushHistory());
      inp.addEventListener('input', () => {
        obj.params[key] = Number(inp.value);
        sV.textContent = fmtVal(obj.params[key]);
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
      case 'vector':
        addSelect('Extrusions-Typ', 'mode', [['solid', 'Vollkörper + Fase'], ['bowl', 'Schale / Box (hohl)'], ['frame', 'Offener Rahmen'], ['cutter', 'Keksausstecher']]);
        addSlider('Größe', 'sizeMm', 30, 210, 2); addSlider('Höhe', 'height', 3, 120, 1); addSlider('Fase (Bevel)', 'bevel', 0, 8, 0.5);
        addCheck('Weiche Spline-Kurve', 'smooth'); break;
      case 'bolt':
        addSlider('Gewinde-Ø', 'diameter', 10, 56, 1); addSlider('Länge', 'h', 18, 140, 2);
        addSlider('Steigung (Pitch)', 'pitch', 2.0, 8.0, 0.4); addSlider('Kopf-Höhe', 'headH', 5, 22, 1); break;
      case 'nut':
        addSlider('Außen-Ø (6-Kant)', 'diameter', 16, 72, 1); addSlider('Bohrung Ø', 'bore', 8, 48, 1); addSlider('Höhe', 'h', 6, 36, 1); break;
      case 'lbracket':
        addSlider('Schenkel X', 'w', 26, 180, 2); addSlider('Breite Y', 'd', 16, 120, 2); addSlider('Höhe Z', 'h', 24, 160, 2); addSlider('Wandstärke', 'thick', 3, 16, 0.5); break;
      case 'tslot':
        addSlider('Profil-Größe', 'size', 16, 50, 2); addSlider('Länge', 'h', 30, 240, 5); break;
      case 'elbow':
        addSlider('Biege-Radius', 'radius', 18, 90, 2); addSlider('Rohr-Ø', 'diameter', 14, 68, 2); addSlider('Wandstärke', 'wall', 2, 10, 0.4); break;
      case 'capsule':
        addSlider('Durchmesser', 'diameter', 14, 110, 2); addSlider('Gesamthöhe', 'h', 28, 220, 2); break;
      case 'octa':
        addSlider('Durchmesser', 'diameter', 18, 150, 2); addSlider('Höhe', 'h', 20, 180, 2); addSlider('Seiten', 'sides', 4, 12, 1, 'Fl.'); break;
      case 'torusknot':
        addSlider('Größe', 'diameter', 36, 180, 2); addSlider('Rohr-Radius', 'tube', 3, 16, 0.5);
        addSlider('Windungen P', 'p', 2, 5, 1, '×'); addSlider('Schleifen Q', 'q', 2, 7, 1, '×'); break;
      case 'spring':
        addSlider('Durchmesser', 'diameter', 20, 120, 2); addSlider('Draht-Ø', 'wire', 3, 14, 0.5);
        addSlider('Windungen', 'turns', 2, 12, 0.5, '×'); addSlider('Höhe', 'h', 24, 180, 2); break;
      case 'frame':
        addSlider('Breite', 'w', 50, 240, 2); addSlider('Tiefe', 'd', 50, 240, 2); addSlider('Rahmen-Breite', 'border', 8, 36, 1); addSlider('Höhe', 'h', 5, 34, 1); break;
      case 'threadjar':
        addSlider('Durchmesser', 'diameter', 40, 180, 2);
        if (obj.params.isLid) addSlider('Deckel-Höhe', 'lidH', 14, 40, 1);
        else { addSlider('Dosen-Höhe', 'h', 36, 190, 2); addSlider('Wandstärke', 'wall', 2.6, 8, 0.2); }
        break;
      case 'gridfinity':
        addSlider('Raster X (42mm)', 'ux', 1, 5, 1, 'U'); addSlider('Raster Y (42mm)', 'uy', 1, 5, 1, 'U');
        addSlider('Höhe', 'h', 21, 112, 7); addSlider('Fächer', 'divs', 1, 4, 1, 'Stk'); addCheck('Etikett-Leiste vorn', 'labelShelf'); break;
      case 'displaystand':
        addSelect('Form', 'shape', [['rect', 'Rechteck-Stufen'], ['round', 'Runde Etagere']]);
        addSlider('Ebenen', 'tiers', 2, 5, 1, 'Stk'); addSlider('Breite / Ø', 'w', 70, 240, 2);
        addSlider('Stufen-Tiefe', 'stepD', 20, 65, 2); addSlider('Stufen-Höhe', 'stepH', 12, 50, 2); break;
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

  let lastAuditSig = '';
  function syncStats() {
    state.slicer.layerHeight = state.layerHeight;
    const st = E.computeSceneStats(state.objects, state.slicer);
    const printer = st.printer || E.PRINTER_PROFILES.x2d;
    viewport.setObjects(state.objects, state.selectedId, !st.fitsBed, state.selectedIds);

    const dimStr = `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm`;
    const timeStr = st.minutes >= 60 ? `${(st.minutes / 60).toFixed(1).replace('.', ',')} h` : `${st.minutes} min`;
    $('kpi-dims').textContent = dimStr;
    $('kpi-weight').textContent = `${st.grams} g · ${timeStr}`;
    $('kpi-tris').textContent = `${st.colors.length} F · ${(st.tris / 1000).toFixed(1)}k`;
    $('kpi-price').textContent = `ab ${st.price} €`;

    const fb = $('x2d-fit-banner');
    if (fb) {
      fb.classList.toggle('is-over', !st.fitsBed);
      fb.textContent = st.fitsBed
        ? `Passt perfekt auf ${printer.name} (${printer.w}×${printer.d}×${printer.h} mm)`
        : `Über ${printer.short}-Maß (${printer.w}×${printer.d}×${printer.h}) — „Fit Bett“ oder Cut`;
    }

    const chip = $('stage-chip');
    if (chip) {
      chip.classList.toggle('is-over', !st.fitsBed);
      const sq = printer.w === printer.d && printer.d === printer.h;
      $('stage-chip-txt').textContent = `${printer.short} · ${sq ? `${printer.w}³` : `${printer.w}×${printer.d}`}`;
    }

    const ds = $('dock-status');
    ds.classList.toggle('is-over', !st.fitsBed);
    $('dock-status-txt').textContent = `${st.fitsBed ? `${printer.short} OK` : `>${printer.w}mm`} · ab ${st.price} €`;

    // Live Transparent Cost Calculator Table (Druck Tab)
    const eur = (v) => `${Number(v || 0).toFixed(2).replace('.', ',')} €`;
    if ($('cost-grams')) $('cost-grams').textContent = `${st.grams} g`;
    if ($('cost-fil'))   $('cost-fil').textContent = eur(st.filamentCost);
    if ($('cost-time'))  $('cost-time').textContent = timeStr;
    if ($('cost-mach'))  $('cost-mach').textContent = eur(st.machineCost);
    if ($('cost-pwr'))   $('cost-pwr').textContent = eur(st.powerCost);
    if ($('cost-setup')) $('cost-setup').textContent = eur(st.setupCost);
    if ($('cost-total')) $('cost-total').textContent = `ab ${st.price} €`;
    if ($('audit-layers')) $('audit-layers').textContent = String(st.layerCount || 0);
    if ($('audit-tris'))   $('audit-tris').textContent = st.tris > 999 ? `${(st.tris / 1000).toFixed(1)}k` : String(st.tris);

    // Pre-Flight Printability Audit (cached by geometry + printer signature)
    const aSig = `${printer.id}|${state.objects.map((o) => `${o.id}:${o.visible}:${o.isHole}:${o.pos[2].toFixed(1)}:${o.rot}:${o.scale}:${o.mesh?.triCount}:${o.mesh?._rev||0}`).join(',')}`;
    if (aSig !== lastAuditSig) {
      lastAuditSig = aSig;
      const au = E.auditPrintability(state.objects, printer);
      const scEl = $('audit-score');
      if (scEl) {
        scEl.textContent = `${au.score}%`;
        scEl.classList.toggle('is-warn', au.score < 85 && au.score >= 60);
        scEl.classList.toggle('is-bad', au.score < 60);
      }
      const bar = $('audit-bar');
      if (bar) {
        bar.style.width = `${au.score}%`;
        bar.style.background = au.score >= 85 ? 'var(--ok)' : (au.score >= 60 ? 'var(--warn)' : 'var(--danger)');
      }
      if ($('audit-overhang')) $('audit-overhang').textContent = `${au.overhangPct}%`;
      if ($('audit-bed'))      $('audit-bed').textContent = `${au.bedContactPct}%`;
      const iss = $('audit-issues');
      if (iss) {
        iss.innerHTML = au.issues.length
          ? au.issues.map((m) => `<span>• ${m}</span>`).join('')
          : '<span style="color:var(--ok);">• Druckbereit — keine Probleme erkannt</span>';
      }
      if ($('btn-fix-bed-all')) $('btn-fix-bed-all').style.display = au.floatingCount > 0 ? '' : 'none';
    }

    const pct = Number($('slice-range').value);
    if (pct >= 100) { viewport.opts.sliceZ = 999; $('slice-val').textContent = '100%'; }
    else { const z = Math.max(0.5, (st.maxZ || 50) * (pct / 100)); viewport.opts.sliceZ = z; $('slice-val').textContent = `${z.toFixed(1)} mm`; }
  }

  function renderTree() {
    const tree = $('scene-tree');
    const q = (state.partsQuery || '').trim().toLowerCase();
    const list = q ? state.objects.filter((o) => String(o.name || '').toLowerCase().includes(q) || String(o.kind || '').toLowerCase().includes(q)) : state.objects;
    $('parts-count').textContent = q ? `${list.length}/${state.objects.length}` : String(state.objects.length);
    tree.innerHTML = '';
    list.forEach((o) => {
      const row = document.createElement('div');
      row.className = `tree-row${state.selectedIds.has(o.id) ? ' is-selected' : ''}${o.visible === false ? ' is-hidden' : ''}`;
      const fil = E.FILAMENTS[o.filament] || E.FILAMENTS.pearl;
      const dotCol = o.isHole ? '#e11d48' : (o.customColor || fil.hex);
      const tags = [
        o.isHole ? '<span class="tree-tag">LOCH</span>' : '',
        o.groupId ? `<span class="tree-tag" style="background:var(--gold-soft);color:var(--gold);">GRP</span>` : '',
        o.locked ? `<span class="tree-tag" style="background:var(--surface-hover);color:var(--muted);">FIX</span>` : '',
      ].join('');
      row.innerHTML = `
        <span class="tree-dot" style="background:${dotCol};"></span>
        <span class="tree-name"></span>
        ${tags}
        <button type="button" class="tree-act" data-act="vis" title="Sichtbar"><svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></button>
        <button type="button" class="tree-act" data-act="del" title="Entfernen"><svg class="ico ico--xs" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      `;
      row.querySelector('.tree-name').textContent = o.name;
      row.addEventListener('click', (e) => {
        const a = e.target.closest('[data-act]');
        if (a) {
          e.stopPropagation(); pushHistory(a.dataset.act === 'vis' ? 'Sichtbarkeit' : `Entfernt: ${o.name}`);
          if (a.dataset.act === 'vis') o.visible = o.visible === false;
          else { state.objects = state.objects.filter((x) => x.id !== o.id); state.selectedIds.delete(o.id); if (state.selectedId === o.id) state.selectedId = state.objects[0]?.id || null; }
          syncAll(); return;
        }
        selectObject(o.id, e.shiftKey);
      });
      tree.appendChild(row);
    });
  }

  function renderSwatchHistory() {
    const box = $('swatch-hist');
    if (!box) return;
    box.innerHTML = '';
    state.recentColors.slice(0, 8).forEach((hex) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'swatch-dot'; b.style.background = hex; b.title = hex.toUpperCase();
      b.addEventListener('click', () => {
        const ts = getSelectedObjects(); if (!ts.length) return;
        pushHistory('Farbe');
        ts.forEach((o) => { o.customColor = hex; o.rainbowSilk = false; });
        syncAll();
      });
      box.appendChild(b);
    });
  }

  function syncStyleSliders(obj) {
    const m = { ...DEFAULT_MODS(), ...(obj?.mods || {}) };
    const setPair = (id, raw, txt) => { const el = $(id); if (el) el.value = raw; const v = $(`${id}-v`); if (v) v.textContent = txt; };
    // Inspector quick sliders
    setPair('mod-twist', Math.round(m.twist), `${Math.round(m.twist)}°`);
    setPair('mod-taper', Math.round(m.taper * 100), `${Math.round(m.taper * 100)}%`);
    setPair('mod-bulge', Math.round(m.bulge * 100), `${Math.round(m.bulge * 100)}%`);
    setPair('mod-bend',  Math.round(m.bend), `${Math.round(m.bend)}°`);
    setPair('mod-wave',  m.wave, `${Number(m.wave).toFixed(1)} mm`);
    // Full 12 sliders in 'Stylen' workspace
    setPair('sty-smooth',  Math.round(m.smooth * 100), `${Math.round(m.smooth * 100)}%`);
    setPair('sty-inflate', m.inflate, `${Number(m.inflate).toFixed(1)} mm`);
    setPair('sty-bulge',   Math.round(m.bulge * 100), `${Math.round(m.bulge * 100)}%`);
    setPair('sty-twist',   Math.round(m.twist), `${Math.round(m.twist)}°`);
    setPair('sty-taper',   Math.round(m.taper * 100), `${Math.round(m.taper * 100)}%`);
    setPair('sty-bend',    Math.round(m.bend), `${Math.round(m.bend)}°`);
    setPair('sty-shear',   Math.round(m.shear), `${Math.round(m.shear)}°`);
    setPair('sty-flute',   m.flute, `${Number(m.flute).toFixed(1)} mm`);
    setPair('sty-ripple',  m.ripple, `${Number(m.ripple).toFixed(1)} mm`);
    setPair('sty-wave',    m.wave, `${Number(m.wave).toFixed(1)} mm`);
    setPair('sty-facet',   Math.round(m.facet * 100), `${Math.round(m.facet * 100)}%`);
    setPair('sty-noise',   m.noise, `${Number(m.noise).toFixed(1)} mm`);
  }

  function refreshQuickBarVisibility() {
    const qb = $('quick-bar');
    if (!qb) return;
    const subOpen = ['sculpt', 'stamp', 'measure'].includes(viewport.toolMode) || $('slicer-pop')?.classList.contains('is-open');
    const obj = getPrimary();
    qb.classList.toggle('is-open', !!obj && !subOpen);
    if (obj) {
      $('qb-hole')?.classList.toggle('is-active', !!obj.isHole);
      $('qb-lock')?.classList.toggle('is-active', !!obj.locked);
      $('qb-group')?.classList.toggle('is-active', !!obj.groupId);
    }
  }

  function syncAll() {
    const obj = getPrimary();
    const allowPrintWhenEmpty = state.activeItab === 'print';
    if (!obj && !allowPrintWhenEmpty) {
      $('insp-empty').style.display = 'flex'; $('insp-body').style.display = 'none';
    } else {
      $('insp-empty').style.display = 'none'; $('insp-body').style.display = 'flex';
    }
    refreshQuickBarVisibility();

    if (obj) {
      if (document.activeElement !== $('insp-name')) $('insp-name').value = obj.name;
      $('btn-insp-lock')?.classList.toggle('btn--active', !!obj.locked);
      $('btn-role-solid').classList.toggle('is-active', !obj.isHole);
      $('btn-role-hole').classList.toggle('is-active', !!obj.isHole);

      const mc = state.selectedIds.size;
      $('multi-bar').style.display = mc > 1 ? 'flex' : 'none';
      if (mc > 1) $('multi-lbl').textContent = `${mc} Teile gewählt`;

      renderAssemblyConfigurator();
      syncInspectorNumbers();
      renderParams(obj);
      syncStyleSliders(obj);

      const fil = E.FILAMENTS[obj.filament] || E.FILAMENTS.pearl;
      const mat = E.resolveObjectMaterial(obj);
      $('insp-fil-name').textContent = obj.rainbowSilk
        ? 'Regenbogen-Silk'
        : (obj.customColor ? `${obj.customColor.toUpperCase()}${obj.dualColor ? ' + Dual' : ''}` : `${fil.short} · ${fil.temp}°C`);
      orbGrid.querySelectorAll('.orb').forEach((el) => el.classList.toggle('is-active', !obj.customColor && !obj.rainbowSilk && el.dataset.fil === obj.filament));
      if ($('inp-custom-col')) $('inp-custom-col').value = obj.customColor || fil.hex;
      if ($('chk-dual-silk')) $('chk-dual-silk').checked = !!obj.dualColor;
      if ($('inp-dual-col') && obj.dualColor) $('inp-dual-col').value = obj.dualColor;
      if ($('chk-rainbow-silk')) $('chk-rainbow-silk').checked = !!obj.rainbowSilk;
      if ($('inp-dual-angle')) {
        const ang = Math.round(obj.dualAngle ?? 0);
        $('inp-dual-angle').value = ang;
        if ($('inp-dual-angle-v')) $('inp-dual-angle-v').textContent = `${ang}°`;
      }
      const curFin = obj.customFinish || fil.finish;
      document.querySelectorAll('#finish-group [data-finish]').forEach((b) => b.classList.toggle('chip--accent', b.dataset.finish === curFin));

      // Live PBR Shader sliders sync
      const setPbr = (id, pct) => { if ($(id)) $(id).value = pct; if ($(`${id}-v`)) $(`${id}-v`).textContent = `${pct}%`; };
      setPbr('pbr-rough', Math.round(mat.rough * 100));
      setPbr('pbr-metal', Math.round(mat.metal * 100));
      setPbr('pbr-coat',  Math.round(mat.clearcoat * 100));
      setPbr('pbr-alpha', Math.round(mat.alpha * 100));
      renderSwatchHistory();
    }
    renderTree();
    syncStats();
    updateUndoBtns();
    $('queue-badge').textContent = String(state.queue.length);
    viewport.renderFrame();
  }

  /* ---------- Exact Millimeter Sizing, Align, Distribute, Grouping, Locking, Arrays, Mirror ---------- */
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
    const printer = E.PRINTER_PROFILES[state.slicer.printerId] || E.PRINTER_PROFILES.x2d;
    const maxSpan = Math.max(80, Math.min(printer.w, printer.d) - 16);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const o of targets) {
      const b = E.getObjectWorldBounds(o);
      minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]);
      minY = Math.min(minY, b.min[1]); maxY = Math.max(maxY, b.max[1]);
      minZ = Math.min(minZ, b.min[2]); maxZ = Math.max(maxZ, b.max[2]);
    }
    const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ); if (span < 1) return;
    pushHistory(`Fit ${maxSpan} mm`);
    const f = maxSpan / span, cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    for (const o of targets) {
      o.scale = o.scale.map((s) => Number((s * f).toFixed(4)));
      o.pos[0] = Number(((o.pos[0] - cx) * f).toFixed(1));
      o.pos[1] = Number(((o.pos[1] - cy) * f).toFixed(1));
      o.pos[2] = Number((o.pos[2] - E.getObjectWorldBounds(o).min[2]).toFixed(1));
    }
    syncAll(); showToast(`Exakt auf ${maxSpan} mm (${printer.short || printer.name}) skaliert`);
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
    if (mode === 'distX') {
      if (targets.length < 3) { showToast('Zum gleichmäßigen Verteilen mindestens 3 Teile wählen'); return; }
      const sorted = [...targets].sort((a, b) => a.pos[0] - b.pos[0]);
      const x0 = sorted[0].pos[0], x1 = sorted[sorted.length - 1].pos[0];
      sorted.forEach((o, i) => { o.pos[0] = Number((x0 + ((x1 - x0) * i) / (sorted.length - 1)).toFixed(1)); });
      syncAll(); showToast('Gleichmäßig auf X-Achse verteilt'); return;
    }
    if (mode === 'topZ') {
      const maxZ = Math.max(...targets.map((o) => E.getObjectWorldBounds(o).max[2]));
      targets.forEach((o) => { o.pos[2] = Number(Math.max(0, o.pos[2] + (maxZ - E.getObjectWorldBounds(o).max[2])).toFixed(1)); });
      syncAll(); showToast('Oberkante auf gleiche Höhe ausgerichtet'); return;
    }
    let minX = -115, maxX = 115, minY = -115, maxY = 115;
    if (targets.length > 1) {
      minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity;
      targets.forEach((o) => {
        const b = E.getObjectWorldBounds(o);
        minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]);
        minY = Math.min(minY, b.min[1]); maxY = Math.max(maxY, b.max[1]);
      });
    }
    const cx = targets.length > 1 ? (minX + maxX) * 0.5 : 0;
    const cy = targets.length > 1 ? (minY + maxY) * 0.5 : 0;
    targets.forEach((o) => {
      const b = E.getObjectWorldBounds(o), ocx = (b.min[0] + b.max[0]) * 0.5, ocy = (b.min[1] + b.max[1]) * 0.5;
      if (mode === 'minX') o.pos[0] = Number((o.pos[0] + (minX - b.min[0])).toFixed(1));
      if (mode === 'centerX') o.pos[0] = Number((o.pos[0] + (cx - ocx)).toFixed(1));
      if (mode === 'maxX') o.pos[0] = Number((o.pos[0] + (maxX - b.max[0])).toFixed(1));
      if (mode === 'centerY') o.pos[1] = Number((o.pos[1] + (cy - ocy)).toFixed(1));
    });
    syncAll();
  }

  function groupSelected() {
    const ts = getSelectedObjects();
    if (ts.length < 2) { showToast('Mindestens 2 Teile mit Shift + Klick zum Gruppieren wählen'); return; }
    pushHistory();
    const gid = `grp-${state.groupSeq++}`;
    ts.forEach((o) => { o.groupId = gid; });
    syncAll();
    showToast(`${ts.length} Teile zu einer Gruppe verbunden`);
  }

  function ungroupSelected() {
    const ts = getSelectedObjects();
    const hasGrp = ts.some((o) => o.groupId);
    if (!hasGrp) { showToast('Auswahl gehört zu keiner Gruppe'); return; }
    pushHistory();
    ts.forEach((o) => { o.groupId = null; });
    syncAll();
    showToast('Gruppe aufgelöst — Teile wieder einzeln bewegbar');
  }

  function toggleGroupSelected() {
    const ts = getSelectedObjects();
    if (ts.some((o) => o.groupId)) ungroupSelected();
    else groupSelected();
  }

  function toggleLockSelected() {
    const ts = getSelectedObjects();
    if (!ts.length) return;
    pushHistory();
    const next = !ts[0].locked;
    ts.forEach((o) => { o.locked = next; });
    syncAll();
    showToast(next ? 'Position gesperrt (Schutz vor Verschieben)' : 'Objekt wieder entsperrt');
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
  const export3MF = () => { const b = E.exportMultiColor3MF(state.objects, $('proj-title').value); downloadBlob(b, `${slug()}-x2d.3mf`, 'model/3mf'); showToast('Mehrfarb-.3MF für Bambu Lab / Prusa gespeichert'); };
  const exportOBJ = () => {
    const txt = E.exportOBJ(state.objects, $('proj-title').value || 'J3D-Entwurf');
    downloadBlob(txt, `${slug()}.obj`, 'text/plain;charset=utf-8');
    showToast(`Wavefront .OBJ gespeichert (${(txt.length / 1024).toFixed(0)} KB)`);
  };
  const exportStudioPNG = (transparent = false) => {
    const dataUrl = viewport.captureCleanSnapshot(!transparent);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${slug()}${transparent ? '-freigestellt' : '-studio'}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    showToast(transparent ? 'Freigestelltes Studio-.PNG gespeichert' : 'Studio-Render (.PNG) gespeichert');
  };
  function exportColorPlates() {
    const map = {};
    state.objects.forEach((o) => { if (o.visible !== false && !o.isHole && o.mesh) (map[o.filament || 'pearl'] ||= []).push(o); });
    const ks = Object.keys(map);
    ks.forEach((k) => downloadBlob(E.exportBinarySTL(map[k]), `${slug()}-platte-${k}.stl`, 'application/octet-stream'));
    showToast(`${ks.length} Farbplatten (.STL) exportiert`);
  }

  function hydrateSavedObject(o) {
    const grid = o.extraGrid ? { w: o.extraGrid.w, h: o.extraGrid.h, data: new Float32Array(o.extraGrid.data) } : null;
    let baseMesh;
    if (o.kind === 'mesh-static' && Array.isArray(o.bakedPositions)) {
      const mb = new E.MeshBuilder(), p = o.bakedPositions;
      for (let i = 0; i < p.length; i += 9) mb.addTri([p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]]);
      baseMesh = mb.finalize(false, true);
    } else baseMesh = E.createRawMeshByKind(o.kind, o.params, grid);
    const mods = { ...DEFAULT_MODS(), ...(o.mods || {}) };
    return {
      id: o.id || makeId('obj'), name: o.name || 'Teil', kind: o.kind || 'box',
      assemblyType: o.assemblyType || null, assemblyRole: o.assemblyRole || null, assemblyCfg: o.assemblyCfg || null,
      groupId: o.groupId || null, locked: !!o.locked,
      customColor: o.customColor || null, dualColor: o.dualColor || null,
      dualAngle: o.dualAngle ?? 0, rainbowSilk: !!o.rainbowSilk,
      customFinish: o.customFinish || null,
      customRough: o.customRough ?? null, customMetal: o.customMetal ?? null,
      customClearcoat: o.customClearcoat ?? null, customAlpha: o.customAlpha ?? null,
      params: o.params || {}, mods,
      filament: o.filament || 'pearl', visible: o.visible !== false, isHole: !!o.isHole,
      pos: o.pos || [0, 0, 0], rot: o.rot || [0, 0, 0], scale: o.scale || [1, 1, 1],
      extraGrid: grid, baseMesh, mesh: E.applyModifiersToMesh(baseMesh, mods),
    };
  }

  function applySlicerStateToUI() {
    const s = state.slicer;
    if ($('sel-printer')) $('sel-printer').value = s.printerId;
    const p = E.PRINTER_PROFILES[s.printerId] || E.PRINTER_PROFILES.x2d;
    viewport.setPrinterSize(p.w, p.d, p.h);
    if ($('sel-material-type')) $('sel-material-type').value = s.materialType;
    if ($('sel-nozzle')) $('sel-nozzle').value = String(s.nozzleMm);
    state.layerHeight = s.layerHeight;
    viewport.opts.layerHeight = s.layerHeight;
    document.querySelectorAll('#lh-group [data-lh]').forEach((x) => x.classList.toggle('chip--accent', Number(x.dataset.lh) === s.layerHeight));
    if ($('inp-infill')) $('inp-infill').value = s.infillPct;
    if ($('inp-infill-v')) $('inp-infill-v').textContent = `${s.infillPct}%`;
    if ($('sel-infill-pat')) $('sel-infill-pat').value = s.infillPattern;
    if ($('inp-walls')) $('inp-walls').value = s.wallLoops;
    if ($('sel-support')) $('sel-support').value = s.supportMode;
    if ($('sel-adhesion')) $('sel-adhesion').value = s.adhesion;
    if ($('inp-margin')) $('inp-margin').value = s.marginMul;
    if ($('inp-margin-v')) $('inp-margin-v').textContent = `${Number(s.marginMul).toFixed(1)}×`;
  }

  function restoreAutoSave() {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) { showToast('Kein lokaler Auto-Save vorhanden'); return; }
      const d = JSON.parse(raw);
      if (!Array.isArray(d.objects) || !d.objects.length) { showToast('Auto-Save ist leer'); return; }
      pushHistory('Auto-Save geladen');
      $('proj-title').value = d.title || 'Wiederhergestellt';
      if (d.slicer) { state.slicer = { ...state.slicer, ...d.slicer }; applySlicerStateToUI(); }
      lastAsmSig = '';
      state.objects = d.objects.map(hydrateSavedObject);
      state.selectedId = state.objects[0]?.id || null;
      state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
      viewport.autoFrame(state.objects);
      syncAll();
      showToast(`Auto-Save (${d.savedAt || 'lokal'}) wiederhergestellt`);
    } catch { showToast('Auto-Save konnte nicht gelesen werden'); }
  }

  function saveProjectJson() {
    const data = {
      version: 6.0, title: $('proj-title').value, lightPreset: state.lightPreset,
      slicer: state.slicer,
      objects: state.objects.map((o) => ({
        id: o.id, name: o.name, kind: o.kind,
        assemblyType: o.assemblyType || null, assemblyRole: o.assemblyRole || null, assemblyCfg: o.assemblyCfg || null,
        groupId: o.groupId || null, locked: !!o.locked,
        customColor: o.customColor || null, dualColor: o.dualColor || null,
        dualAngle: o.dualAngle ?? 0, rainbowSilk: !!o.rainbowSilk,
        customFinish: o.customFinish || null,
        customRough: o.customRough ?? null, customMetal: o.customMetal ?? null,
        customClearcoat: o.customClearcoat ?? null, customAlpha: o.customAlpha ?? null,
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
        pushHistory('Projekt geladen'); $('proj-title').value = d.title || 'Projekt';
        if (d.slicer) { state.slicer = { ...state.slicer, ...d.slicer }; applySlicerStateToUI(); }
        lastAsmSig = '';
        state.objects = d.objects.map(hydrateSavedObject);
        state.selectedId = state.objects[0]?.id || null;
        state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
        syncAll(); showToast('Projekt geladen');
      } catch { showToast('Projekt konnte nicht geladen werden'); }
    };
    r.readAsText(file);
  }

  /* ---------- Queue & Modals ---------- */
  function loadQueue() {
    try { const raw = localStorage.getItem(QUEUE_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
    return [{ id: 'X2D-01', title: 'Adventskalender Baum (24 Schubladen)', customer: 'Atelier Muster', dims: '196×65×236 mm', price: 156, tmApproved: true, status: 'Bereit für X2D' }];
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

  /* ---------- v6 PRO CAD Helpers: Bake, Repair, Match Size, Helix Array ---------- */
  function bakeSelectedModifiers() {
    const targets = getSelectedObjects();
    if (!targets.length) { showToast('Bitte zuerst ein 3D-Objekt auswählen'); return; }
    pushHistory('Verformungen eingebacken');
    for (const o of targets) {
      if (!o.mesh) continue;
      o.baseMesh = o.mesh;
      o.mods = DEFAULT_MODS();
      o.kind = 'mesh-static';
    }
    syncAll();
    showToast(`${targets.length === 1 ? 'Verformungen eingebacken' : `${targets.length} Objekte eingebacken`}`);
  }

  function repairSelectedMesh() {
    const targets = getSelectedObjects();
    if (!targets.length) { showToast('Bitte zuerst ein 3D-Objekt auswählen'); return; }
    pushHistory('Netz repariert');
    let totalTris = 0;
    for (const o of targets) {
      if (!o.mesh) continue;
      E.repairMeshNormals(o, false);
      totalTris += o.mesh.triCount || 0;
    }
    syncAll();
    showToast(`Netz & Normalen repariert (${totalTris.toLocaleString('de-DE')} Dreiecke)`);
  }

  function matchSelectedSize() {
    const targets = getSelectedObjects();
    if (targets.length < 2) { showToast('Mindestens 2 Teile wählen (Shift+Klick) zum Angleichen'); return; }
    const ref = getPrimary() || targets[0];
    const refD = E.getExactDimensions(ref);
    const refSpan = Math.max(refD.w, refD.d, refD.h);
    if (refSpan < 0.5) return;
    pushHistory('Größe angeglichen');
    let changed = 0;
    for (const o of targets) {
      if (o.id === ref.id) continue;
      const d = E.getExactDimensions(o);
      const sp = Math.max(d.w, d.d, d.h);
      if (sp < 0.5) continue;
      const pZ = E.getObjectWorldBounds(o).min[2];
      const f = refSpan / sp;
      o.scale = o.scale.map((s) => Number((s * f).toFixed(4)));
      o.pos[2] = Number(Math.max(0, o.pos[2] + (pZ - E.getObjectWorldBounds(o).min[2])).toFixed(1));
      changed++;
    }
    syncAll();
    showToast(`${changed} ${changed === 1 ? 'Teil' : 'Teile'} an „${ref.name}“ (${Math.round(refSpan)} mm) angeglichen`);
  }

  function buildHelixArray() {
    const o = getPrimary();
    if (!o) { showToast('Bitte zuerst ein Basis-Objekt auswählen'); return; }
    const count = Math.max(3, Math.min(24, Number($('hlx-cnt')?.value) || 8));
    const rad = Math.max(10, Math.min(120, Number($('hlx-rad')?.value) || 56));
    const dz = Math.max(0, Math.min(50, Number($('hlx-dz')?.value) || 12));
    pushHistory(`Helix-Spirale (${count}×)`);
    const baseCx = o.pos[0], baseCy = o.pos[1], baseZ = o.pos[2];
    const createdIds = [o.id];
    o.pos = [Number((baseCx + rad).toFixed(1)), Number(baseCy.toFixed(1)), Number(baseZ.toFixed(1))];
    for (let i = 1; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const copy = cloneSnap([o])[0];
      copy.id = makeId('hlx');
      copy.name = `${o.name} #${i + 1}`;
      copy.pos = [
        Number((baseCx + Math.cos(ang) * rad).toFixed(1)),
        Number((baseCy + Math.sin(ang) * rad).toFixed(1)),
        Number((baseZ + i * dz).toFixed(1)),
      ];
      copy.rot = [o.rot[0], o.rot[1], Number(((o.rot[2] + (i * 360) / count) % 360).toFixed(1))];
      state.objects.push(copy);
      createdIds.push(copy.id);
    }
    state.selectedIds = new Set(createdIds);
    state.selectedId = o.id;
    syncAll();
    showToast(`Helix-Spirale mit ${count} Objekten erstellt`);
  }

  function renderHistoryModal() {
    const list = $('history-list');
    if (!list) return;
    list.innerHTML = '';
    if (!state.history.length) {
      list.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);">Noch kein Verlauf vorhanden</div>';
      return;
    }
    for (let i = state.history.length - 1; i >= 0; i--) {
      const h = state.history[i];
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `hist-row${i === state.histIdx ? ' is-current' : ''}`;
      const num = document.createElement('span'); num.className = 'hist-idx'; num.textContent = `#${i + 1}`;
      const lbl = document.createElement('span'); lbl.className = 'hist-lbl'; lbl.textContent = h.label || `Stand (${h.objects.length} Teile)`;
      const tm = document.createElement('span'); tm.className = 'hist-time'; tm.textContent = i === state.histIdx ? `Aktiv · ${h.time || ''}` : (h.time || '');
      row.append(num, lbl, tm);
      row.addEventListener('click', () => {
        restoreHistory(i);
        closeModal('modal-history');
        showToast(`Verlauf #${i + 1} wiederhergestellt`);
      });
      list.appendChild(row);
    }
  }

  /* ---------- Right-Click Spatial Context Menu ---------- */
  const ctxMenu = $('ctx-menu');
  function closeCtxMenu() { ctxMenu?.classList.remove('is-open'); }
  function closeDropMenus() {
    $('menu-file')?.classList.remove('is-open');
    $('menu-export')?.classList.remove('is-open');
    $('btn-menu-file')?.setAttribute('aria-expanded', 'false');
    $('btn-menu-export')?.setAttribute('aria-expanded', 'false');
  }
  viewport.onContextMenu = (cx, cy, hitId) => {
    closeDropMenus();
    if (hitId && !state.selectedIds.has(hitId)) selectObject(hitId, false);
    if (!ctxMenu) return;
    const mw = 228, mh = 430;
    const left = Math.min(window.innerWidth - mw - 12, Math.max(12, cx));
    const top = Math.min(window.innerHeight - mh - 12, Math.max(12, cy));
    ctxMenu.style.left = `${left}px`;
    ctxMenu.style.top = `${top}px`;
    ctxMenu.classList.add('is-open');
  };
  window.addEventListener('pointerdown', (e) => {
    if (ctxMenu && !ctxMenu.contains(e.target)) closeCtxMenu();
    const inFile = $('menu-file')?.contains(e.target) || $('btn-menu-file')?.contains(e.target);
    const inExp = $('menu-export')?.contains(e.target) || $('btn-menu-export')?.contains(e.target);
    if (!inFile && !inExp) closeDropMenus();
  });
  ctxMenu?.querySelectorAll('[data-ctx]').forEach((b) => b.addEventListener('click', () => {
    const act = b.dataset.ctx;
    closeCtxMenu();
    if (act === 'dup') duplicateSelected();
    else if (act === 'mirrorX') mirrorSelected(0);
    else if (act === 'bedZ') alignSelected('bedZ');
    else if (act === 'center') $('btn-center-xy')?.click();
    else if (act === 'sculpt') setTool('sculpt');
    else if (act === 'toggleHole') {
      const ts = getSelectedObjects(); if (!ts.length) return;
      pushHistory('Loch / Vollkörper'); const nxt = !ts[0].isHole; ts.forEach((o) => { o.isHole = nxt; }); syncAll();
    } else if (act === 'cut') runCSG('subtract');
    else if (act === 'union') runCSG('union');
    else if (act === 'cutZ') runPlaneCut('z');
    else if (act === 'bake') bakeSelectedModifiers();
    else if (act === 'repair') repairSelectedMesh();
    else if (act === 'group') toggleGroupSelected();
    else if (act === 'lock') toggleLockSelected();
    else if (act === 'del') deleteSelected();
  }));

  /* ---------- Command Spotlight (Ctrl+K) ---------- */
  const COMMANDS = [
    ...Object.entries(PRESET_TITLES).map(([k, title]) => ({ title: `Produkt öffnen: ${title}`, cat: 'STUDIO', run: () => loadPreset(k) })),
    ...Object.entries(SHAPE_DEFS).map(([k, d]) => ({ title: `Form hinzufügen: ${d.name}`, cat: 'FORM', run: () => addShape(k, false) })),
    { title: '3D-Pinsel (Sculpting direkt am Modell)', cat: 'SCULPT', run: () => setTool('sculpt') },
    { title: 'Auf 3D-Fläche stempeln (Form / Loch)', cat: 'TOOL', run: () => setTool('stamp') },
    { title: '3D-Millimeter-Lineal (Messen)', cat: 'TOOL', run: () => setTool('measure') },
    { title: '3D-Drehringe (X / Y / Z) aktivieren', cat: 'TOOL', run: () => setTool('rotate') },
    { title: 'Formen stylen Studio öffnen (12 Regler)', cat: 'STYLEN', run: () => openRail('style', true) },
    { title: '2D-Vektor Form-Designer öffnen', cat: '2D→3D', run: () => openRail('create2d', true) },
    { title: 'Loch-Zylinder zum Ausschneiden einfügen', cat: 'CAD', run: () => addShape('cylinder', true) },
    { title: 'Boolean Ausschneiden (Loch in Körper schneiden)', cat: 'CAD', run: () => runCSG('subtract') },
    { title: 'Boolean Vereinen (Union)', cat: 'CAD', run: () => runCSG('union') },
    { title: 'Modell horizontal zerschneiden (Plane Cut Z)', cat: 'CAD', run: () => runPlaneCut('z') },
    { title: 'Helix-Spirale (3D Array) erstellen', cat: 'CAD', run: buildHelixArray },
    { title: 'Verformungen dauerhaft einbacken (Bake)', cat: 'CAD', run: bakeSelectedModifiers },
    { title: 'Netz & Normalen reparieren', cat: 'CAD', run: repairSelectedMesh },
    { title: 'Größe an Hauptobjekt angleichen (Match Size)', cat: 'CAD', run: matchSelectedSize },
    { title: '2D-Regal / Matrix-Gitter (X × Z) erstellen', cat: 'CAD', run: buildShelfMatrix },
    { title: 'Explosionsansicht ein-/ausschalten', cat: 'CAD', run: toggleExplodeView },
    { title: 'Ausgewählte Teile gruppieren / auflösen', cat: 'TEILE', run: toggleGroupSelected },
    { title: 'Echte 3D-Typografie öffnen', cat: 'TEXT', run: () => openRail('text', true) },
    { title: 'Auf aktives Druckbett skalieren (Fit)', cat: 'GRÖSSE', run: fit240 },
    { title: 'Auto-Layout auf Druckbett', cat: 'CAD', run: () => { pushHistory('Auto-Layout'); E.autoArrangeOnBed(state.objects, 10); syncAll(); showToast('Auto-Layout angewendet'); } },
    { title: 'Druckbarkeits-Check & Slicer öffnen', cat: 'DRUCK', run: () => setInspectorTab('print') },
    { title: 'Änderungs-Verlauf (Timeline) öffnen', cat: 'VERLAUF', run: () => { renderHistoryModal(); openModal('modal-history'); } },
    { title: 'Letzten Auto-Save wiederherstellen', cat: 'DATEI', run: restoreAutoSave },
    { title: 'Orthografische / Perspektivische Kamera umschalten', cat: 'ANSICHT', run: () => toggleOrthoCamera() },
    { title: 'Shader: Ton (ZBrush Clay)', cat: 'SHADER', run: () => setShadeMode(1) },
    { title: 'Shader: Röntgen (X-Ray)', cat: 'SHADER', run: () => setShadeMode(2) },
    { title: 'Shader: Zebra-Reflexionscheck', cat: 'SHADER', run: () => setShadeMode(3) },
    { title: 'Shader: Real PBR Studio', cat: 'SHADER', run: () => setShadeMode(0) },
    { title: 'Zen-Fokusmodus ein-/ausschalten', cat: 'ANSICHT', run: () => toggleZenMode() },
    { title: 'Studio Hell / Daylight aktivieren', cat: 'LOOK', run: () => setStudioMood(0) },
    { title: 'Studio Graphit Dunkel aktivieren', cat: 'LOOK', run: () => setStudioMood(1) },
    { title: 'Alle Tastenkürzel anzeigen (?)', cat: 'HILFE', run: () => openModal('modal-shortcuts') },
    { title: 'Mehrfarb-.3MF (Bambu Lab / Prusa) exportieren', cat: 'EXPORT', run: export3MF },
    { title: 'Binär-.STL herunterladen', cat: 'EXPORT', run: exportSTL },
    { title: 'Wavefront .OBJ herunterladen', cat: 'EXPORT', run: exportOBJ },
    { title: 'Studio-Render (.PNG) speichern', cat: 'EXPORT', run: () => exportStudioPNG(false) },
    { title: 'Freigestelltes Studio-.PNG (transparent)', cat: 'EXPORT', run: () => exportStudioPNG(true) },
  ];

  function renderCmd(q = '') {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    state.cmdMatches = terms.length ? COMMANDS.filter((c) => terms.every((t) => `${c.title} ${c.cat}`.toLowerCase().includes(t))) : COMMANDS.slice(0, 14);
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

  /* ---------- Panel Body Sync, Rail, Inspector Tabs, Workspaces, Zen & Tools ---------- */
  function syncPanelBodyClasses() {
    document.body.classList.toggle('left-closed', leftPanel.classList.contains('is-collapsed'));
    document.body.classList.toggle('right-closed', rightPanel.classList.contains('is-collapsed'));
  }

  function openRail(key, forceOpen = false) {
    if (!forceOpen && state.activeRail === key && !leftPanel.classList.contains('is-collapsed')) {
      leftPanel.classList.add('is-collapsed');
      document.querySelectorAll('.rail-btn').forEach((b) => b.classList.remove('is-active'));
      syncPanelBodyClasses();
      return;
    }
    state.activeRail = key;
    leftPanel.classList.remove('is-collapsed');
    const [t, s] = RAIL_META[key] || ['Studio', ''];
    $('left-panel-title').textContent = t; $('left-panel-sub').textContent = s;
    document.querySelectorAll('.rail-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.rail === key));
    document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('is-active', p.id === `pane-${key}`));
    syncPanelBodyClasses();
  }

  function setInspectorTab(tab) {
    state.activeItab = tab;
    rightPanel.classList.remove('is-collapsed');
    document.querySelectorAll('.insp-tab[data-itab]').forEach((b) => {
      const active = b.dataset.itab === tab;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.insp-tab-pane').forEach((p) => p.classList.toggle('is-active', p.id === `itab-${tab}`));
    syncPanelBodyClasses();
    syncAll();
  }

  function setWorkspaceMode(ws) {
    document.querySelectorAll('.ws-btn[data-workspace]').forEach((b) => b.classList.toggle('is-active', b.dataset.workspace === ws));
    if (document.body.classList.contains('is-zen')) toggleZenMode(false);
    if (ws === 'design') { openRail('studio', true); setInspectorTab('form'); setTool('move', true); }
    else if (ws === 'model') { openRail('shapes', true); setInspectorTab('form'); setTool('move', true); }
    else if (ws === 'sculpt') { openRail('style', true); setInspectorTab('style'); setTool('sculpt', true); }
    else if (ws === 'cad') { openRail('cad', true); setInspectorTab('form'); setTool('move', true); }
    else if (ws === 'print') { openRail('x2d', true); setInspectorTab('print'); setTool('orbit', true); }
  }

  function toggleZenMode(force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('is-zen');
    document.body.classList.toggle('is-zen', next);
    $('btn-toggle-zen')?.classList.toggle('is-active', next);
    requestAnimationFrame(() => viewport.renderFrame());
    setTimeout(() => viewport.renderFrame(), 220);
    if (next) showToast('Zen-Fokusmodus aktiv — Tab oder Button beendet ihn');
  }

  function toggleOrthoCamera() {
    viewport.cam.ortho = !viewport.cam.ortho;
    const btn = $('btn-vp-ortho');
    if (btn) {
      btn.classList.toggle('is-active', viewport.cam.ortho);
      btn.textContent = viewport.cam.ortho ? 'Ortho' : 'Persp';
    }
    if ($('vc-mode-tag')) $('vc-mode-tag').textContent = viewport.cam.ortho ? 'ORTHO' : 'PERSP';
    viewport.renderFrame();
    showToast(viewport.cam.ortho ? 'Orthografische CAD-Kamera (maßhaltig)' : 'Perspektivische Studio-Kamera');
  }

  function setShadeMode(mode) {
    const m = Math.max(0, Math.min(3, Number(mode) || 0));
    viewport.opts.shadeMode = m;
    if ($('sel-shade-mode')) $('sel-shade-mode').value = String(m);
    viewport.renderFrame();
  }

  function setTool(tool, silent = false) {
    viewport.toolMode = tool; canvas.dataset.tool = tool;
    if (tool !== 'sculpt' && tool !== 'stamp') viewport.hoverHit = null;
    document.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.tool === tool));
    $('subbar-sculpt')?.classList.toggle('is-open', tool === 'sculpt');
    $('subbar-stamp')?.classList.toggle('is-open', tool === 'stamp');
    $('subbar-measure')?.classList.toggle('is-open', tool === 'measure');
    refreshQuickBarVisibility();
    if (!silent) {
      if (tool === 'sculpt') showToast('3D-Pinsel aktiv — fahre übers Objekt & ziehe zum Modellieren (Rechtsklick dreht Kamera)');
      else if (tool === 'stamp') showToast('Stempeln aktiv — klicke eine beliebige 3D-Fläche an');
      else if (tool === 'measure') { updateMeasureReadout(); showToast('3D-Lineal aktiv — klicke 2 Punkte an'); }
      else if (tool === 'rotate') showToast('3D-Drehringe (Rot X · Grün Y · Blau Z) ziehen zum Drehen');
    } else if (tool === 'measure') {
      updateMeasureReadout();
    }
    viewport.renderFrame();
  }

  /* ---------- Event Wiring ---------- */
  document.querySelectorAll('.rail-btn').forEach((b) => b.addEventListener('click', () => openRail(b.dataset.rail)));
  $('btn-close-left').addEventListener('click', () => {
    leftPanel.classList.add('is-collapsed');
    document.querySelectorAll('.rail-btn').forEach((b) => b.classList.remove('is-active'));
    syncPanelBodyClasses();
  });
  $('btn-toggle-right').addEventListener('click', () => {
    rightPanel.classList.toggle('is-collapsed');
    syncPanelBodyClasses();
  });
  $('btn-toggle-zen')?.addEventListener('click', () => toggleZenMode());

  // Topbar Dropdown Menus (Datei & Export)
  const toggleDrop = (btnId, menuId) => {
    const menu = $(menuId), btn = $(btnId);
    if (!menu) return;
    const wasOpen = menu.classList.contains('is-open');
    closeDropMenus();
    if (!wasOpen) { menu.classList.add('is-open'); btn?.setAttribute('aria-expanded', 'true'); }
  };
  $('btn-menu-file')?.addEventListener('click', (e) => { e.stopPropagation(); toggleDrop('btn-menu-file', 'menu-file'); });
  $('btn-menu-export')?.addEventListener('click', (e) => { e.stopPropagation(); toggleDrop('btn-menu-export', 'menu-export'); });
  document.querySelectorAll('.drop-menu .drop-item').forEach((item) => item.addEventListener('click', () => {
    if (item.tagName !== 'LABEL') closeDropMenus();
  }));

  // File Menu Actions
  $('fm-new')?.addEventListener('click', () => {
    pushHistory('Neues Projekt');
    $('proj-title').value = 'Neuer Entwurf';
    state.objects = []; state.selectedId = null; state.selectedIds.clear();
    lastAsmSig = '';
    syncAll();
    showToast('Neues leeres Projekt gestartet');
  });
  $('fm-save')?.addEventListener('click', saveProjectJson);
  $('fm-autosave')?.addEventListener('click', restoreAutoSave);
  $('fm-history')?.addEventListener('click', () => { renderHistoryModal(); openModal('modal-history'); });
  $('fm-photo')?.addEventListener('click', () => exportStudioPNG(false));
  $('fm-zen')?.addEventListener('click', () => toggleZenMode());
  $('fm-shortcuts')?.addEventListener('click', () => openModal('modal-shortcuts'));
  $('btn-open-history')?.addEventListener('click', () => { renderHistoryModal(); openModal('modal-history'); });
  $('btn-autosave-restore')?.addEventListener('click', restoreAutoSave);

  // Workspace Mode Switcher & 4-Tab Right Inspector
  document.querySelectorAll('.ws-btn[data-workspace]').forEach((b) => b.addEventListener('click', () => setWorkspaceMode(b.dataset.workspace)));
  document.querySelectorAll('.insp-tab[data-itab]').forEach((b) => b.addEventListener('click', () => setInspectorTab(b.dataset.itab)));
  $('btn-empty-print')?.addEventListener('click', () => setInspectorTab('print'));
  $('stage-chip')?.addEventListener('click', () => setInspectorTab('print'));

  // Studio, Shapes & Parts Live Search / Category Filters
  let activeStudioCat = 'all';
  function filterStudioCatalog() {
    const q = ($('studio-search')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#pane-studio [data-scat-group]').forEach((grp) => {
      const gCat = grp.dataset.scatGroup;
      const catOk = activeStudioCat === 'all' || gCat === activeStudioCat;
      let visibleCount = 0;
      grp.querySelectorAll('.prod-card').forEach((card) => {
        const hay = `${card.dataset.tags || ''} ${card.textContent || ''}`.toLowerCase();
        const show = catOk && (!q || hay.includes(q));
        card.style.display = show ? '' : 'none';
        if (show) visibleCount++;
      });
      grp.style.display = visibleCount > 0 ? '' : 'none';
    });
  }
  $('studio-search')?.addEventListener('input', filterStudioCatalog);
  document.querySelectorAll('#studio-cat-pills [data-scat]').forEach((b) => b.addEventListener('click', () => {
    activeStudioCat = b.dataset.scat || 'all';
    document.querySelectorAll('#studio-cat-pills [data-scat]').forEach((x) => x.classList.toggle('is-active', x === b));
    filterStudioCatalog();
  }));

  $('shape-search')?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('#pane-shapes .shape-grid').forEach((grid) => {
      let vis = 0;
      grid.querySelectorAll('.shape-btn').forEach((btn) => {
        const hay = `${btn.dataset.addShape || ''} ${btn.textContent || ''}`.toLowerCase();
        const show = !q || hay.includes(q);
        btn.style.display = show ? '' : 'none';
        if (show) vis++;
      });
      grid.style.display = vis > 0 ? '' : 'none';
      const prev = grid.previousElementSibling;
      if (prev && prev.classList.contains('section-lbl')) prev.style.display = vis > 0 ? '' : 'none';
    });
  });

  $('parts-search')?.addEventListener('input', (e) => {
    state.partsQuery = e.target.value.trim().toLowerCase();
    renderTree();
  });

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
  $('btn-save-proj')?.addEventListener('click', saveProjectJson);
  $('btn-dl-stl')?.addEventListener('click', exportSTL);
  $('btn-dl-3mf')?.addEventListener('click', export3MF);
  $('btn-dl-obj')?.addEventListener('click', exportOBJ);
  $('btn-dl-plates')?.addEventListener('click', exportColorPlates);
  $('btn-dl-png')?.addEventListener('click', () => exportStudioPNG(false));
  $('btn-dl-png-alpha')?.addEventListener('click', () => exportStudioPNG(true));
  $('btn-x2d-stl')?.addEventListener('click', exportSTL);
  $('btn-x2d-3mf')?.addEventListener('click', export3MF);
  $('btn-x2d-obj')?.addEventListener('click', exportOBJ);
  $('btn-x2d-plates')?.addEventListener('click', exportColorPlates);
  $('btn-ren-png')?.addEventListener('click', () => exportStudioPNG(false));
  $('btn-ren-alpha')?.addEventListener('click', () => exportStudioPNG(true));

  const openInquiry = () => {
    const st = E.computeSceneStats(state.objects, state.slicer);
    $('inq-snap').src = viewport.captureSnapshot();
    $('inq-meta').textContent = `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm · ${st.colors.length} Farben · ${state.slicer.materialType}`;
    $('inq-price').textContent = `ab ${st.price} €`;
    openModal('modal-inquiry');
  };
  $('btn-open-inquiry').addEventListener('click', openInquiry);
  $('btn-x2d-send')?.addEventListener('click', openInquiry);
  $('btn-open-queue')?.addEventListener('click', () => { renderQueue(); openModal('modal-queue'); });

  // Viewport Top Pill
  document.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => { viewport.setCameraPreset(b.dataset.cam); viewport.renderFrame(); }));
  $('btn-vp-ortho')?.addEventListener('click', toggleOrthoCamera);
  $('sel-shade-mode')?.addEventListener('change', (e) => setShadeMode(e.target.value));
  $('btn-vp-dims')?.addEventListener('click', (e) => { state.showDims = !state.showDims; e.currentTarget.classList.toggle('is-active', state.showDims); hudSvg.classList.toggle('hide-dims', !state.showDims); });
  $('btn-vp-overhang')?.addEventListener('click', (e) => { viewport.opts.overhang = !viewport.opts.overhang; e.currentTarget.classList.toggle('is-active', viewport.opts.overhang); viewport.renderFrame(); });
  $('btn-vp-wire')?.addEventListener('click', (e) => { viewport.opts.wireframe = !viewport.opts.wireframe; e.currentTarget.classList.toggle('is-active', viewport.opts.wireframe); viewport.renderFrame(); });
  $('btn-vp-turntable')?.addEventListener('click', (e) => { viewport.opts.turntable = !viewport.opts.turntable; e.currentTarget.classList.toggle('is-active', viewport.opts.turntable); });
  $('sel-vp-snap')?.addEventListener('change', (e) => {
    const s = Number(e.target.value) || 0;
    viewport.snapMm = s;
    showToast(s ? `Raster-Fang: ${s} mm` : 'Freies Verschieben (ohne Raster)');
  });
  $('btn-vp-fit')?.addEventListener('click', () => { viewport.autoFrame(state.objects); viewport.renderFrame(); });

  // Render & Studio Lighting Sliders (#pane-x2d)
  $('ren-lyaw')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    viewport.opts.lightYaw = v;
    if ($('ren-lyaw-v')) $('ren-lyaw-v').textContent = `${v}°`;
    viewport.renderFrame();
  });
  $('ren-lpitch')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    viewport.opts.lightPitch = v;
    if ($('ren-lpitch-v')) $('ren-lpitch-v').textContent = `${v}°`;
    viewport.renderFrame();
  });
  $('ren-exp')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    viewport.opts.exposure = v / 100;
    if ($('ren-exp-v')) $('ren-exp-v').textContent = `${v}%`;
    viewport.renderFrame();
  });
  $('ren-shad')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    viewport.opts.shadowStrength = v / 100;
    if ($('ren-shad-v')) $('ren-shad-v').textContent = `${v}%`;
    viewport.renderFrame();
  });
  $('ren-fov')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    viewport.cam.fov = v;
    if ($('ren-fov-v')) $('ren-fov-v').textContent = `${v}°`;
    viewport.renderFrame();
  });
  $('chk-show-floor')?.addEventListener('change', (e) => { viewport.opts.showFloor = e.target.checked; viewport.renderFrame(); });
  $('chk-show-cage')?.addEventListener('change', (e) => { viewport.opts.showCage = e.target.checked; viewport.renderFrame(); });

  // Bottom-Docked Quick-Action Strip (#quick-bar)
  $('qb-dup')?.addEventListener('click', duplicateSelected);
  $('qb-mirror')?.addEventListener('click', () => mirrorSelected(0));
  $('qb-bed')?.addEventListener('click', () => alignSelected('bedZ'));
  $('qb-hole')?.addEventListener('click', () => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    pushHistory('Loch / Vollkörper'); const nxt = !ts[0].isHole; ts.forEach((o) => { o.isHole = nxt; }); syncAll();
    showToast(nxt ? 'Als Loch markiert — „Ausschneiden“ klicken zum Ausstanzen' : 'Wieder als Vollkörper markiert');
  });
  $('qb-cut')?.addEventListener('click', () => runCSG('subtract'));
  $('qb-group')?.addEventListener('click', toggleGroupSelected);
  $('qb-lock')?.addEventListener('click', toggleLockSelected);
  $('qb-del')?.addEventListener('click', deleteSelected);

  // Bottom Dock & Contextual Tool Sub-Bars (Sculpt / Stamp / Measure)
  document.querySelectorAll('.tool-btn').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
  $('btn-dock-cut')?.addEventListener('click', () => runCSG('subtract'));
  $('btn-dock-slice')?.addEventListener('click', (e) => {
    const open = $('slicer-pop').classList.toggle('is-open');
    e.currentTarget.classList.toggle('is-active', open);
    refreshQuickBarVisibility();
  });
  const doArrange = () => { if (!state.objects.length) return; pushHistory('Auto-Layout'); E.autoArrangeOnBed(state.objects, 10); syncAll(); showToast('Alle Teile flach aufs Druckbett sortiert'); };
  $('btn-dock-arrange')?.addEventListener('click', doArrange);
  $('btn-cad-arrange')?.addEventListener('click', doArrange);
  $('slice-range')?.addEventListener('input', () => { syncStats(); viewport.renderFrame(); });

  document.querySelectorAll('#sculpt-brush-group [data-brush]').forEach((b) => b.addEventListener('click', () => {
    state.sculpt.brush = b.dataset.brush;
    document.querySelectorAll('#sculpt-brush-group [data-brush]').forEach((x) => x.classList.toggle('is-active', x === b));
  }));
  $('sculpt-radius')?.addEventListener('input', (e) => { state.sculpt.radius = Number(e.target.value); viewport.sculptRadius = state.sculpt.radius; viewport.renderFrame(); });
  $('sculpt-strength')?.addEventListener('input', (e) => { state.sculpt.strength = Number(e.target.value) / 100; });
  $('sculpt-sym')?.addEventListener('change', (e) => { state.sculpt.symmetry = e.target.value; });

  $('stamp-shape')?.addEventListener('change', (e) => { state.stamp.shape = e.target.value; });
  $('stamp-size')?.addEventListener('input', (e) => { state.stamp.size = Number(e.target.value) / 100; viewport.stampRadius = 18 * state.stamp.size; });
  $('stamp-as-hole')?.addEventListener('change', (e) => { state.stamp.asHole = e.target.checked; });

  $('btn-measure-clear')?.addEventListener('click', () => {
    state.measurePts = []; viewport.measurePts = []; updateMeasureReadout(); viewport.renderFrame();
  });

  // Dedicated 'Stylen' Workspace (10 1-Click Presets, 12 Live Deformers, Sculpt Launchers & 6 Functional Extras)
  const STYLE_PRESETS = {
    crystal:   { facet: 0.55, twist: 25, bulge: 0.15 },
    plissee:   { flute: 3.6, twist: 45, bulge: 0.20 },
    spiral:    { twist: 180, taper: 0.25, flute: 2.4 },
    bulge:     { bulge: 0.45, smooth: 0.60 },
    wave:      { wave: 3.8, bulge: 0.20, twist: 30 },
    organic:   { noise: 3.2, smooth: 0.40, bulge: 0.15 },
    bamboo:    { ripple: 2.6, bulge: 0.08, smooth: 0.20 },
    arch:      { bend: 38, shear: 14, smooth: 0.15 },
    puff:      { inflate: 2.4, bulge: 0.30, smooth: 0.75 },
    hourglass: { bulge: -0.38, taper: 0.18, smooth: 0.35 },
  };
  document.querySelectorAll('[data-style-preset]').forEach((b) => b.addEventListener('click', () => {
    const o = getPrimary();
    if (!o) { showToast('Bitte zuerst ein 3D-Objekt auswählen'); return; }
    const pre = STYLE_PRESETS[b.dataset.stylePreset];
    if (!pre) return;
    pushHistory(`Stil: ${b.querySelector('strong')?.textContent || b.dataset.stylePreset}`);
    o.mods = { ...DEFAULT_MODS(), ...pre };
    rebuildObject(o, false);
    syncAll();
    showToast(`Form-Stil „${b.querySelector('strong')?.textContent}“ angewendet`);
  }));
  const resetStyleMods = () => {
    const o = getPrimary(); if (!o) return;
    pushHistory('Styling Reset'); o.mods = DEFAULT_MODS(); rebuildObject(o, false); syncAll(); showToast('Styling zurückgesetzt');
  };
  $('btn-style-reset')?.addEventListener('click', resetStyleMods);
  $('btn-insp-mod-reset')?.addEventListener('click', resetStyleMods);
  $('btn-bake-mods')?.addEventListener('click', bakeSelectedModifiers);
  $('btn-insp-bake')?.addEventListener('click', bakeSelectedModifiers);
  $('btn-launch-sculpt')?.addEventListener('click', () => setTool('sculpt'));
  $('btn-insp-sculpt')?.addEventListener('click', () => setTool('sculpt'));
  $('btn-launch-stamp')?.addEventListener('click', () => setTool('stamp'));
  $('btn-insp-stamp')?.addEventListener('click', () => setTool('stamp'));
  $('btn-open-full-styler')?.addEventListener('click', () => openRail('style', true));
  $('btn-mesh-hd')?.addEventListener('click', () => {
    const o = getPrimary(); if (!o) return;
    pushHistory('HD-Netz');
    E.subdivideObjectMeshHD(o);
    syncAll();
    showToast(`Netz auf ${o.mesh.triCount} Dreiecke verfeinert — bereit für feines Sculpting`);
  });

  // 6 Quick Functional Extras (Sockel, Öse, Magnet Ø8, Schraube M4, Ablauf Ø10, Passstift Ø6)
  const addFunctionalExtra = (kind) => {
    const o = getPrimary();
    if (!o) { showToast('Bitte zuerst ein 3D-Objekt auswählen'); return; }
    const b = E.getObjectWorldBounds(o);
    const cx = (b.min[0] + b.max[0]) * 0.5, cy = (b.min[1] + b.max[1]) * 0.5;
    const w = b.max[0] - b.min[0], d = b.max[1] - b.min[1];
    pushHistory(`Extra: ${kind}`);
    let ex = null;
    if (kind === 'plinth') {
      const pw = Math.round((w + 14) * 10) / 10, pd = Math.round((d + 14) * 10) / 10;
      const m = E.createRawMeshByKind('roundedbox', { w: pw, d: pd, h: 8, radius: 8 });
      o.pos[2] = Number((o.pos[2] + 7.5).toFixed(1));
      ex = { id: makeId('plinth'), name: 'Atelier-Sockel', kind: 'roundedbox', params: { w: pw, d: pd, h: 8, radius: 8 }, mods: DEFAULT_MODS(), filament: 'carbon', visible: true, isHole: false, pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: m, mesh: m };
    } else if (kind === 'eyelet') {
      const m = E.createRawMeshByKind('eyelet', { diameter: 18, h: 5 });
      ex = { id: makeId('eye'), name: 'Aufhänge-Öse', kind: 'eyelet', params: { diameter: 18, h: 5 }, mods: DEFAULT_MODS(), filament: 'gold', visible: true, isHole: false, pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), Number((b.max[2] - 2).toFixed(1))], rot: [90, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: m, mesh: m };
    } else if (kind === 'magnet') {
      const m = E.createRawMeshByKind('cylinder', { diameter: 8.4, topDiameter: 8.4, h: 3.6, segs: 32, hollow: false });
      ex = { id: makeId('mag'), name: 'Loch: Magnet Ø8×3', kind: 'cylinder', params: { diameter: 8.4, topDiameter: 8.4, h: 3.6, segs: 32, hollow: false }, mods: DEFAULT_MODS(), filament: 'magenta', visible: true, isHole: true, pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: m, mesh: m };
    } else if (kind === 'screw') {
      const sh = Math.round(Math.max(24, b.max[2] - b.min[2] + 8));
      const m = E.createRawMeshByKind('cylinder', { diameter: 4.6, topDiameter: 4.6, h: sh, segs: 28, hollow: false });
      ex = { id: makeId('scr'), name: 'Loch: Schraube M4', kind: 'cylinder', params: { diameter: 4.6, topDiameter: 4.6, h: sh, segs: 28, hollow: false }, mods: DEFAULT_MODS(), filament: 'magenta', visible: true, isHole: true, pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), Number(Math.max(0, b.min[2] - 2).toFixed(1))], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: m, mesh: m };
    } else if (kind === 'drain') {
      const m = E.createRawMeshByKind('cylinder', { diameter: 10.4, topDiameter: 10.4, h: 16, segs: 32, hollow: false });
      ex = { id: makeId('drn'), name: 'Loch: Ablauf Ø10', kind: 'cylinder', params: { diameter: 10.4, topDiameter: 10.4, h: 16, segs: 32, hollow: false }, mods: DEFAULT_MODS(), filament: 'magenta', visible: true, isHole: true, pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), 0], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: m, mesh: m };
    } else if (kind === 'pin') {
      const m = E.createRawMeshByKind('cylinder', { diameter: 5.8, topDiameter: 5.4, h: 14, segs: 28, hollow: false });
      ex = { id: makeId('pin'), name: 'Passstift Ø6×14', kind: 'cylinder', params: { diameter: 5.8, topDiameter: 5.4, h: 14, segs: 28, hollow: false }, mods: DEFAULT_MODS(), filament: 'pearl', visible: true, isHole: false, pos: [Number(cx.toFixed(1)), Number(cy.toFixed(1)), Number(Math.max(0, b.max[2] - 2).toFixed(1))], rot: [0, 0, 0], scale: [1, 1, 1], extraGrid: null, baseMesh: m, mesh: m };
    }
    if (ex) {
      state.objects.push(ex);
      selectObject(ex.id, false);
      showToast(ex.isHole ? `${ex.name} platziert — klicke „Ausschneiden“ zum Ausstanzen` : `${ex.name} angefügt`);
    }
  };
  $('btn-extra-plinth')?.addEventListener('click', () => addFunctionalExtra('plinth'));
  $('btn-extra-eyelet')?.addEventListener('click', () => addFunctionalExtra('eyelet'));
  $('btn-extra-magnet')?.addEventListener('click', () => addFunctionalExtra('magnet'));
  $('btn-extra-screw')?.addEventListener('click', () => addFunctionalExtra('screw'));
  $('btn-extra-drain')?.addEventListener('click', () => addFunctionalExtra('drain'));
  $('btn-extra-pin')?.addEventListener('click', () => addFunctionalExtra('pin'));

  // CAD Pane Operations
  $('btn-csg-sub')?.addEventListener('click', () => runCSG('subtract'));
  $('btn-csg-union')?.addEventListener('click', () => runCSG('union'));
  $('btn-csg-inter')?.addEventListener('click', () => runCSG('intersect'));
  $('btn-multi-sub')?.addEventListener('click', () => runCSG('subtract'));
  $('btn-multi-union')?.addEventListener('click', () => runCSG('union'));
  $('btn-multi-group')?.addEventListener('click', groupSelected);
  $('cut-offset')?.addEventListener('input', (e) => {
    const pct = Number(e.target.value) || 50;
    state.cutRatio = pct / 100;
    if ($('cut-offset-v')) $('cut-offset-v').textContent = pct === 50 ? 'Mitte (50%)' : `${pct}%`;
  });
  document.querySelectorAll('[data-cut-axis]').forEach((b) => b.addEventListener('click', () => runPlaneCut(b.dataset.cutAxis)));
  $('btn-matrix-build')?.addEventListener('click', buildShelfMatrix);
  $('btn-helix-build')?.addEventListener('click', buildHelixArray);
  $('btn-cad-explode')?.addEventListener('click', toggleExplodeView);
  $('btn-cad-mirror-x')?.addEventListener('click', () => mirrorSelected(0));
  $('btn-cad-mirror-y')?.addEventListener('click', () => mirrorSelected(1));
  $('btn-cad-bake')?.addEventListener('click', bakeSelectedModifiers);
  $('btn-cad-repair')?.addEventListener('click', repairSelectedMesh);
  $('btn-cad-match')?.addEventListener('click', matchSelectedSize);
  $('btn-cad-hollow')?.addEventListener('click', () => {
    const o = getPrimary(); if (!o || !['box', 'cylinder', 'hex'].includes(o.kind)) { showToast('Aushöhlen direkt für Quader, Zylinder & Sechseck'); return; }
    pushHistory('Aushöhlen'); o.params.hollow = !o.params.hollow; if (o.params.hollow && !o.params.wall) o.params.wall = 3.2; rebuildObject(o, true); syncAll();
  });

  // Parts & Grouping Pane
  $('btn-select-all').addEventListener('click', () => {
    if (!state.objects.length) return;
    state.selectedIds = new Set(state.objects.map((o) => o.id)); state.selectedId = state.objects[0].id; syncAll();
  });
  $('btn-clear-bed').addEventListener('click', () => { pushHistory('Bauplatte geleert'); state.objects = []; state.selectedId = null; state.selectedIds.clear(); syncAll(); showToast('Bauplatte geleert'); });
  $('btn-group-sel')?.addEventListener('click', groupSelected);
  $('btn-ungroup-sel')?.addEventListener('click', ungroupSelected);

  // Pro Slicer, Printer Profiles & Cost Calculator (#itab-print)
  $('sel-printer')?.addEventListener('change', (e) => {
    const id = e.target.value;
    const p = E.PRINTER_PROFILES[id];
    if (!p) return;
    state.slicer.printerId = id;
    viewport.setPrinterSize(p.w, p.d, p.h);
    syncStats();
    viewport.renderFrame();
    scheduleAutoSave();
    showToast(`Drucker gewechselt: ${p.name} (${p.w}×${p.d}×${p.h} mm)`);
  });
  $('sel-material-type')?.addEventListener('change', (e) => { state.slicer.materialType = e.target.value; syncStats(); scheduleAutoSave(); });
  $('sel-nozzle')?.addEventListener('change', (e) => { state.slicer.nozzleMm = Number(e.target.value) || 0.4; syncStats(); scheduleAutoSave(); });
  document.querySelectorAll('#lh-group [data-lh]').forEach((b) => b.addEventListener('click', () => {
    const lh = Number(b.dataset.lh);
    state.layerHeight = lh;
    state.slicer.layerHeight = lh;
    viewport.opts.layerHeight = lh;
    document.querySelectorAll('#lh-group [data-lh]').forEach((x) => x.classList.toggle('chip--accent', x === b));
    syncStats(); viewport.renderFrame(); scheduleAutoSave();
  }));
  $('inp-infill')?.addEventListener('input', (e) => {
    const v = Number(e.target.value) || 20;
    state.slicer.infillPct = v;
    if ($('inp-infill-v')) $('inp-infill-v').textContent = `${v}%`;
    syncStats();
  });
  $('sel-infill-pat')?.addEventListener('change', (e) => { state.slicer.infillPattern = e.target.value; syncStats(); scheduleAutoSave(); });
  $('inp-walls')?.addEventListener('change', (e) => { state.slicer.wallLoops = Math.max(1, Math.min(8, Number(e.target.value) || 3)); e.target.value = String(state.slicer.wallLoops); syncStats(); scheduleAutoSave(); });
  $('sel-support')?.addEventListener('change', (e) => { state.slicer.supportMode = e.target.value; syncStats(); scheduleAutoSave(); });
  $('sel-adhesion')?.addEventListener('change', (e) => { state.slicer.adhesion = e.target.value; syncStats(); scheduleAutoSave(); });
  $('inp-margin')?.addEventListener('input', (e) => {
    const v = Number(e.target.value) || 1.0;
    state.slicer.marginMul = v;
    if ($('inp-margin-v')) $('inp-margin-v').textContent = `${v.toFixed(1)}×`;
    syncStats();
  });
  $('btn-fix-bed-all')?.addEventListener('click', () => {
    const vis = state.objects.filter((o) => o.visible !== false && !o.isHole && o.mesh);
    if (!vis.length) return;
    pushHistory('Alle Teile auf Z=0');
    vis.forEach((o) => { o.pos[2] = Number((o.pos[2] - E.getObjectWorldBounds(o).min[2]).toFixed(1)); });
    syncAll();
    showToast('Alle schwebenden Teile sauber auf Z = 0 abgesetzt');
  });

  // Inspector Controls & Custom Material / Dual-Color / Rainbow / PBR Shader Studio
  $('insp-name').addEventListener('change', (e) => { const o = getPrimary(); if (!o) return; pushHistory('Umbenannt'); o.name = e.target.value.trim() || o.name; renderTree(); });
  $('btn-insp-lock')?.addEventListener('click', toggleLockSelected);
  $('btn-insp-dup').addEventListener('click', duplicateSelected);
  $('btn-insp-del').addEventListener('click', deleteSelected);
  $('btn-role-solid').addEventListener('click', () => { const ts = getSelectedObjects(); if (!ts.length) return; pushHistory('Vollkörper'); ts.forEach((o) => { o.isHole = false; }); syncAll(); });
  $('btn-role-hole').addEventListener('click', () => { const ts = getSelectedObjects(); if (!ts.length) return; pushHistory('Loch-Körper'); ts.forEach((o) => { o.isHole = true; }); syncAll(); showToast('Als Schnitt-Körper (Loch) markiert — klicke „Ausschneiden“'); });
  $('btn-multi-single').addEventListener('click', () => { if (state.selectedId) state.selectedIds = new Set([state.selectedId]); syncAll(); });

  const pushRecentColor = (hex) => {
    if (!hex) return;
    const norm = hex.toLowerCase();
    state.recentColors = [norm, ...state.recentColors.filter((c) => c.toLowerCase() !== norm)].slice(0, 8);
    renderSwatchHistory();
  };
  $('inp-custom-col')?.addEventListener('input', (e) => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    ts.forEach((o) => { o.customColor = e.target.value; o.rainbowSilk = false; });
    syncAll();
  });
  $('inp-custom-col')?.addEventListener('change', (e) => {
    pushRecentColor(e.target.value);
    pushHistory(`Farbe ${e.target.value.toUpperCase()}`);
  });
  $('chk-dual-silk')?.addEventListener('change', (e) => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    pushHistory('Dual-Color Silk');
    const col2 = $('inp-dual-col')?.value || '#c91872';
    ts.forEach((o) => { o.dualColor = e.target.checked ? col2 : null; if (e.target.checked) { o.rainbowSilk = false; if (!o.customFinish) o.customFinish = 'silk'; } });
    syncAll();
  });
  $('inp-dual-col')?.addEventListener('input', (e) => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    if ($('chk-dual-silk')) $('chk-dual-silk').checked = true;
    ts.forEach((o) => { o.dualColor = e.target.value; o.rainbowSilk = false; });
    syncAll();
  });
  $('inp-dual-angle')?.addEventListener('pointerdown', () => pushHistory('Dual-Winkel'));
  $('inp-dual-angle')?.addEventListener('input', (e) => {
    const ang = Number(e.target.value) || 0;
    if ($('inp-dual-angle-v')) $('inp-dual-angle-v').textContent = `${ang}°`;
    const ts = getSelectedObjects(); if (!ts.length) return;
    ts.forEach((o) => { o.dualAngle = ang; });
    viewport.renderFrame();
  });
  $('chk-rainbow-silk')?.addEventListener('change', (e) => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    pushHistory('Regenbogen-Silk');
    ts.forEach((o) => { o.rainbowSilk = e.target.checked; if (e.target.checked) o.customFinish = 'silk'; });
    syncAll();
  });
  document.querySelectorAll('#finish-group [data-finish]').forEach((b) => b.addEventListener('click', () => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    pushHistory(`Finish: ${b.dataset.finish}`);
    ts.forEach((o) => { o.customFinish = b.dataset.finish; o.customRough = null; o.customMetal = null; o.customClearcoat = null; o.customAlpha = null; });
    syncAll();
  }));

  // 4 Live PBR Shader Fine-Tuning Sliders
  const bindPbr = (id, prop) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('pointerdown', () => pushHistory('PBR-Shader'));
    el.addEventListener('input', () => {
      const pct = Number(el.value);
      if ($(`${id}-v`)) $(`${id}-v`).textContent = `${pct}%`;
      const ts = getSelectedObjects(); if (!ts.length) return;
      ts.forEach((o) => { o[prop] = Number((pct / 100).toFixed(2)); });
      viewport.renderFrame();
    });
  };
  bindPbr('pbr-rough', 'customRough');
  bindPbr('pbr-metal', 'customMetal');
  bindPbr('pbr-coat', 'customClearcoat');
  bindPbr('pbr-alpha', 'customAlpha');
  $('btn-pbr-reset')?.addEventListener('click', () => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    pushHistory('Shader Reset');
    ts.forEach((o) => {
      o.customRough = null; o.customMetal = null; o.customClearcoat = null; o.customAlpha = null;
      o.dualAngle = 0; o.rainbowSilk = false;
    });
    syncAll();
    showToast('PBR-Shader auf Filament-Standard zurückgesetzt');
  });

  $('btn-lock-ratio').addEventListener('click', (e) => { state.lockRatio = !state.lockRatio; e.currentTarget.classList.toggle('btn--active', state.lockRatio); e.currentTarget.textContent = state.lockRatio ? 'Proportional' : 'Frei (X/Y/Z)'; });
  $('dim-w').addEventListener('change', (e) => applyExactDim(0, e.target.value));
  $('dim-d').addEventListener('change', (e) => applyExactDim(1, e.target.value));
  $('dim-h').addEventListener('change', (e) => applyExactDim(2, e.target.value));
  document.querySelectorAll('[data-scale-mul]').forEach((b) => b.addEventListener('click', () => mulScale(Number(b.dataset.scaleMul))));
  $('btn-fit-240').addEventListener('click', fit240);

  // Unified Live 12-Stage 3D Modifiers (Synced across both Inspector & Stylen Tab!)
  const bindMod = (id, key, scale = 1) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('pointerdown', () => pushHistory(`Deformer: ${key}`));
    el.addEventListener('input', () => {
      const o = getPrimary(); if (!o) return;
      o.mods = { ...DEFAULT_MODS(), ...(o.mods || {}) };
      o.mods[key] = Number(el.value) * scale;
      syncStyleSliders(o);
      rebuildObject(o, false);
      syncInspectorNumbers(); syncStats(); viewport.renderFrame();
    });
  };
  bindMod('mod-twist',   'twist',   1);
  bindMod('mod-taper',   'taper',   0.01);
  bindMod('mod-bulge',   'bulge',   0.01);
  bindMod('mod-bend',    'bend',    1);
  bindMod('mod-wave',    'wave',    1);
  bindMod('sty-smooth',  'smooth',  0.01);
  bindMod('sty-inflate', 'inflate', 1);
  bindMod('sty-bulge',   'bulge',   0.01);
  bindMod('sty-twist',   'twist',   1);
  bindMod('sty-taper',   'taper',   0.01);
  bindMod('sty-bend',    'bend',    1);
  bindMod('sty-shear',   'shear',   1);
  bindMod('sty-flute',   'flute',   1);
  bindMod('sty-ripple',  'ripple',  1);
  bindMod('sty-wave',    'wave',    1);
  bindMod('sty-facet',   'facet',   0.01);
  bindMod('sty-noise',   'noise',   1);

  // Pos / Rot / Quick Rotation Chips / Align / Arrays
  [['pos-x', 'pos', 0], ['pos-y', 'pos', 1], ['pos-z', 'pos', 2], ['rot-x', 'rot', 0], ['rot-y', 'rot', 1], ['rot-z', 'rot', 2]].forEach(([id, prop, idx]) => {
    $(id).addEventListener('change', (e) => {
      const o = getPrimary(); const v = Number(e.target.value); if (!o || !Number.isFinite(v)) return;
      pushHistory('Transform'); o[prop][idx] = prop === 'pos' && idx === 2 ? Math.max(0, v) : v; syncAll();
    });
  });
  document.querySelectorAll('[data-rot-step]').forEach((b) => b.addEventListener('click', () => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    const spec = b.dataset.rotStep;
    pushHistory('Drehen');
    if (spec === 'reset') {
      ts.forEach((o) => { o.rot = [0, 0, 0]; o.pos[2] = Number(Math.max(0, o.pos[2] - E.getObjectWorldBounds(o).min[2]).toFixed(1)); });
    } else {
      const [ax, degStr] = spec.split(':');
      const idx = ax === 'x' ? 0 : ax === 'y' ? 1 : 2;
      const deg = Number(degStr) || 0;
      ts.forEach((o) => {
        const pZ = E.getObjectWorldBounds(o).min[2];
        o.rot[idx] = ((o.rot[idx] + deg) % 360 + 360) % 360;
        o.pos[2] = Number(Math.max(0, o.pos[2] + (pZ - E.getObjectWorldBounds(o).min[2])).toFixed(1));
      });
    }
    syncAll();
  }));
  document.querySelectorAll('[data-align]').forEach((b) => b.addEventListener('click', () => alignSelected(b.dataset.align)));
  $('btn-center-xy').addEventListener('click', () => {
    const ts = getSelectedObjects(); if (!ts.length) return;
    pushHistory('Zentrieren'); ts.forEach((o) => { o.pos[0] = 0; o.pos[1] = 0; o.pos[2] = Number((o.pos[2] - E.getObjectWorldBounds(o).min[2]).toFixed(1)); }); syncAll();
  });
  $('btn-stack-top').addEventListener('click', () => {
    const o = getPrimary(); const others = state.objects.filter((x) => x.id !== o?.id && x.visible !== false && x.mesh);
    if (!o || !others.length) return;
    pushHistory('Stapeln');
    const maxZ = Math.max(...others.map((x) => E.getObjectWorldBounds(x).max[2]));
    o.pos[2] = Number((o.pos[2] + (maxZ - E.getObjectWorldBounds(o).min[2] - 0.3)).toFixed(1));
    syncAll();
  });
  document.querySelectorAll('[data-radial]').forEach((b) => b.addEventListener('click', () => createRadialArray(Number(b.dataset.radial))));
  document.querySelectorAll('[data-linear]').forEach((b) => b.addEventListener('click', () => createLinearArray(Number(b.dataset.linear))));

  // Command Spotlight & Modals
  $('btn-open-cmd').addEventListener('click', () => { closeDropMenus(); openModal('modal-cmd'); $('cmd-input').value = ''; renderCmd(''); setTimeout(() => $('cmd-input').focus(), 20); });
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
    const st = E.computeSceneStats(state.objects, state.slicer);
    state.queue.unshift({ id: `X2D-${Date.now().toString(36).slice(-4).toUpperCase()}`, title: $('proj-title').value || 'Entwurf', customer: `${$('inq-name').value.trim()}`, dims: `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm`, price: st.price, tmApproved: false, status: 'Neu' });
    saveQueue(); closeModal('modal-inquiry'); e.target.reset(); showToast('Entwurf an Jenny übermittelt');
  });
  $('btn-queue-add').addEventListener('click', () => {
    const st = E.computeSceneStats(state.objects, state.slicer);
    state.queue.unshift({ id: `X2D-${Date.now().toString(36).slice(-4).toUpperCase()}`, title: $('proj-title').value || 'Atelier-Design', customer: 'Jenny Atelier', dims: `${Math.round(st.w)}×${Math.round(st.d)}×${Math.round(st.h)} mm`, price: st.price, tmApproved: true, status: 'Bereit für X2D' });
    saveQueue(); renderQueue(); showToast('In Druck-Warteschlange eingereiht');
  });

  // Global Shortcuts (1..7 Tools, Ctrl+Z/Y/S/D/G/A/K, Tab Zen, O Ortho, ?, Del, B/C/H/X/L)
  window.addEventListener('keydown', (e) => {
    const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); $('btn-open-cmd').click(); return; }
    if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); saveProjectJson(); return; }
    if (e.key === 'Escape') {
      closeCtxMenu();
      closeDropMenus();
      ['modal-cmd', 'modal-inquiry', 'modal-queue', 'modal-history', 'modal-shortcuts'].forEach(closeModal);
      if (document.body.classList.contains('is-zen')) toggleZenMode(false);
      return;
    }
    if (inField) return;
    if (e.key === 'Tab') { e.preventDefault(); toggleZenMode(); return; }
    if (e.key === '?') { e.preventDefault(); openModal('modal-shortcuts'); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) $('btn-redo').click(); else $('btn-undo').click(); }
    else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); $('btn-redo').click(); }
    else if ((e.ctrlKey || e.metaKey) && k === 'd') { e.preventDefault(); duplicateSelected(); }
    else if ((e.ctrlKey || e.metaKey) && k === 'g') { e.preventDefault(); if (e.shiftKey) ungroupSelected(); else toggleGroupSelected(); }
    else if ((e.ctrlKey || e.metaKey) && k === 'a') { e.preventDefault(); $('btn-select-all').click(); }
    else if (e.key === 'Delete' || e.key === 'Backspace') deleteSelected();
    else if (k === '1' || k === 'w') setTool('move');
    else if (k === '2' || k === 'e') setTool('rotate');
    else if (k === '3' || k === 'r') setTool('scale');
    else if (k === '4' || k === 's') setTool('sculpt');
    else if (k === '5' || k === 'f') setTool('stamp');
    else if (k === '6' || k === 'm') setTool('measure');
    else if (k === '7') setTool('orbit');
    else if (k === 'o') toggleOrthoCamera();
    else if (k === 'b') alignSelected('bedZ');
    else if (k === 'c') $('btn-center-xy')?.click();
    else if (k === 'x') mirrorSelected(0);
    else if (k === 'h') $('qb-hole')?.click();
    else if (k === 'l') toggleLockSelected();
  });

  /* ---------- Bootstrap: Open on 24-Drawer Christmas Tree Adventskalender in Bright 2026 Studio ---------- */
  syncPanelBodyClasses();
  applySlicerStateToUI();
  state.objects = E.buildEditablePreset('adventskalender', { style: 'baum', count: 24, openPct: 22 });
  state.selectedId = state.objects[0]?.id || null;
  state.selectedIds = state.selectedId ? new Set([state.selectedId]) : new Set();
  viewport.autoFrame(state.objects);
  pushHistory('Start: Adventskalender Baum');
  syncAll();
})();
