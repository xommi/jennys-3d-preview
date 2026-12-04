import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { LightingConfig, PrinterProfile, SceneObject, SculptBrush, ShadeMode, ThemeMode, ToolMode } from '../types';
import { getObjectGeometry, invalidateBakedCache, normalizeGeometry, subdivideGeometryOnce } from './geometry';
import { buildMaterialForObject, getBuildPlateTexture } from './materials';
import { sceneObjToThreeMatrix } from './exporters';

export interface DimLabel {
  id: 'w' | 'd' | 'h';
  text: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface HudState {
  camMatrix: number[]; // 9 numbers (3x3 view rotation for 3D ViewCube)
  ortho: boolean;
  dims: DimLabel[];
  measureDistMm: number | null;
  measureDelta: [number, number, number] | null;
}

export interface ViewportCallbacks {
  onSelect: (id: string | null, additive: boolean) => void;
  onTransformStart: () => void;
  onTransformCommit: (id: string, pos: [number, number, number], rot: [number, number, number], scale: [number, number, number]) => void;
  onSculptCommit: (id: string, positions: number[], normals: number[]) => void;
  onSurfaceStamp?: (worldPt: [number, number, number], worldNormal: [number, number, number], hitObjId: string) => void;
  onContextMenu: (x: number, y: number, hitId: string | null) => void;
  onHudUpdate: (hud: HudState) => void;
}

export class J3DStudioViewport {
  private host: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private pmrem: THREE.PMREMGenerator;
  private envTex: THREE.Texture;
  private scene: THREE.Scene;
  private perspCam: THREE.PerspectiveCamera;
  private orthoCam: THREE.OrthographicCamera;
  private activeCam: THREE.Camera;
  private orbit: OrbitControls;
  private transform: TransformControls;
  private transformHelper: THREE.Object3D;

  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private ledGlowLight: THREE.PointLight;

  private plateGroup: THREE.Group;
  private cageLines: THREE.LineSegments | null = null;
  private shadowPlane: THREE.Mesh;
  private modelsGroup: THREE.Group;
  private meshMap = new Map<string, THREE.Mesh>();
  private objMap = new Map<string, SceneObject>();
  private selBoxHelper: THREE.Box3Helper;
  private selBox = new THREE.Box3();
  private slicePlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 9999);
  private sliceActive = false;

  // Sculpt & Measure helpers
  private hoverRing: THREE.Mesh;
  private measureGroup: THREE.Group;
  private measurePts: THREE.Vector3[] = [];
  private isSculpting = false;
  private sculptTargetId: string | null = null;
  private lastSculptPt = new THREE.Vector2();
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDownPos = new THREE.Vector2();

  // State
  private cb: ViewportCallbacks;
  private rafId = 0;
  private resizeObserver: ResizeObserver;
  private toolMode: ToolMode = 'move';
  private ortho = false;
  private turntable = false;
  private showDims = true;
  private selectedIds = new Set<string>();
  private primaryId: string | null = null;
  private sculptCfg: { brush: SculptBrush; radius: number; strength: number; symmetry: 'none' | 'x' } = {
    brush: 'inflate',
    radius: 14,
    strength: 0.45,
    symmetry: 'none',
  };
  private stampRadius = 9;
  private lastPlateKey = '';
  private lastHudSig = '';
  private needsRender = true;
  private disposed = false;

  constructor(host: HTMLElement, cb: ViewportCallbacks) {
    this.host = host;
    this.cb = cb;

    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.localClippingEnabled = true;
    this.renderer.setClearColor(0x000000, 0);
    host.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // True HDRI Studio IBL via Three.js RoomEnvironment
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.92;

    // Cameras (Perspective + Orthographic synced)
    this.perspCam = new THREE.PerspectiveCamera(34, w / h, 1, 4000);
    this.perspCam.position.set(175, 168, 255);
    const halfH = 115;
    this.orthoCam = new THREE.OrthographicCamera(-halfH * (w / h), halfH * (w / h), halfH, -halfH, -1500, 4000);
    this.orthoCam.position.copy(this.perspCam.position);
    this.activeCam = this.perspCam;

    // Studio 3-Point Photographic Lighting
    this.hemiLight = new THREE.HemisphereLight('#ffffff', '#bcb8b0', 0.58);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#fffaf2', 1.85);
    this.keyLight.position.set(180, 310, 210);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 20;
    this.keyLight.shadow.camera.far = 950;
    const sc = 230;
    this.keyLight.shadow.camera.left = -sc;
    this.keyLight.shadow.camera.right = sc;
    this.keyLight.shadow.camera.top = sc;
    this.keyLight.shadow.camera.bottom = -sc;
    this.keyLight.shadow.bias = -0.00045;
    this.keyLight.shadow.normalBias = 0.04;
    this.keyLight.shadow.radius = 4.2;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight('#e3edf8', 0.62);
    this.fillLight.position.set(-220, 140, 110);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight('#fff0d6', 0.68);
    this.rimLight.position.set(-90, 210, -260);
    this.scene.add(this.rimLight);

    // Subtle warm point light activated when an object emits warm LED light (Adventshaus / Lichthaus!)
    this.ledGlowLight = new THREE.PointLight('#ffbd59', 0, 150, 1.8);
    this.scene.add(this.ledGlowLight);

    // Soft ambient studio shadow catcher beneath the physical PEI plate
    this.shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1400, 1400),
      new THREE.ShadowMaterial({ opacity: 0.16 }),
    );
    this.shadowPlane.rotation.x = -Math.PI / 2;
    this.shadowPlane.position.y = -4.3;
    this.shadowPlane.receiveShadow = true;
    this.scene.add(this.shadowPlane);

    this.plateGroup = new THREE.Group();
    this.scene.add(this.plateGroup);

    this.modelsGroup = new THREE.Group();
    this.scene.add(this.modelsGroup);

    // Subtle crisp selection wireframe bounding box
    this.selBoxHelper = new THREE.Box3Helper(this.selBox, new THREE.Color('#c91872'));
    this.selBoxHelper.visible = false;
    (this.selBoxHelper.material as THREE.LineBasicMaterial).transparent = true;
    (this.selBoxHelper.material as THREE.LineBasicMaterial).opacity = 0.55;
    this.scene.add(this.selBoxHelper);

    // Sculpt brush hover ring
    const ringGeo = new THREE.RingGeometry(0.86, 1.0, 36);
    this.hoverRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: '#c91872', side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthTest: false }),
    );
    this.hoverRing.visible = false;
    this.hoverRing.renderOrder = 20;
    this.scene.add(this.hoverRing);

    this.measureGroup = new THREE.Group();
    this.scene.add(this.measureGroup);

    // OrbitControls
    this.orbit = new OrbitControls(this.activeCam, this.renderer.domElement);
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.08;
    this.orbit.target.set(0, 48, 0);
    this.orbit.maxPolarAngle = Math.PI * 0.495;
    this.orbit.minDistance = 40;
    this.orbit.maxDistance = 1100;
    this.orbit.update();
    this.orbit.addEventListener('change', () => { this.needsRender = true; });

    // TransformControls (real interactive RGB gizmo!)
    this.transform = new TransformControls(this.activeCam, this.renderer.domElement);
    this.transform.setSize(0.72);
    this.transformHelper = this.transform.getHelper();
    this.scene.add(this.transformHelper);
    this.transform.addEventListener('change', () => { this.needsRender = true; });

    this.transform.addEventListener('dragging-changed', (ev) => {
      this.orbit.enabled = !ev.value;
      this.needsRender = true;
      if (ev.value) {
        this.cb.onTransformStart();
      } else {
        const obj3d = this.transform.object;
        if (obj3d && this.primaryId) {
          const e = new THREE.Euler().setFromQuaternion(obj3d.quaternion, 'YXZ');
          const pos: [number, number, number] = [
            Number(obj3d.position.x.toFixed(1)),
            Number(obj3d.position.z.toFixed(1)),
            Number(Math.max(0, obj3d.position.y).toFixed(1)),
          ];
          const rot: [number, number, number] = [
            Number(THREE.MathUtils.radToDeg(e.x).toFixed(1)),
            Number(THREE.MathUtils.radToDeg(e.z).toFixed(1)),
            Number(THREE.MathUtils.radToDeg(e.y).toFixed(1)),
          ];
          const scl: [number, number, number] = [
            Number(Math.max(0.05, obj3d.scale.x).toFixed(3)),
            Number(Math.max(0.05, obj3d.scale.z).toFixed(3)),
            Number(Math.max(0.05, obj3d.scale.y).toFixed(3)),
          ];
          this.cb.onTransformCommit(this.primaryId, pos, rot, scl);
        }
      }
    });

    this.transform.addEventListener('objectChange', () => {
      const m = this.transform.object;
      if (m && m.position.y < 0) m.position.y = 0;
      this.updateSelectionBox();
      this.needsRender = true;
    });

    // Pointer Events (Selection, Sculpting, Measuring, Context Menu)
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('contextmenu', this.onContextMenu);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(host);

    this.animate();
  }

  public requestRender(): void {
    this.needsRender = true;
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(w, h);
    this.perspCam.aspect = w / h;
    this.perspCam.updateProjectionMatrix();
    this.syncOrthoFrustum();
    this.needsRender = true;
  }

  private syncOrthoFrustum(): void {
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    const aspect = w / h;
    const dist = this.perspCam.position.distanceTo(this.orbit.target);
    const halfH = Math.max(20, dist * Math.tan(THREE.MathUtils.degToRad(this.perspCam.fov * 0.5)));
    this.orthoCam.left = -halfH * aspect;
    this.orthoCam.right = halfH * aspect;
    this.orthoCam.top = halfH;
    this.orthoCam.bottom = -halfH;
    this.orthoCam.updateProjectionMatrix();
  }

  public setBuildPlate(printer: PrinterProfile, theme: ThemeMode, showGrid: boolean, showCage: boolean): void {
    const dark = theme === 'graphite';
    const key = `${printer.w}x${printer.d}x${printer.h}:${dark ? 'd' : 'l'}:${showGrid}:${showCage}`;
    if (key === this.lastPlateKey) return;
    this.lastPlateKey = key;

    while (this.plateGroup.children.length) {
      const c = this.plateGroup.children.pop() as THREE.Mesh;
      c.geometry?.dispose();
      if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
      else c.material?.dispose();
    }
    this.cageLines = null;

    // Beveled physical 3D-printer textured PEI build plate (matches Entwurf 1, 2 & 3!)
    const thick = 4.2;
    const slabGeo = new RoundedBoxGeometry(printer.w + 10, thick, printer.d + 10, 3, 2.0);
    const slabMat = new THREE.MeshStandardMaterial({
      color: dark ? '#14161a' : '#efede8',
      roughness: dark ? 0.52 : 0.62,
      metalness: dark ? 0.35 : 0.06,
    });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.y = -thick * 0.5 - 0.05;
    slab.castShadow = true;
    slab.receiveShadow = true;
    this.plateGroup.add(slab);

    // Front textured handle tab like real Bambu Lab PEI sheet!
    const tabGeo = new RoundedBoxGeometry(Math.min(72, printer.w * 0.28), thick * 0.88, 12, 2, 1.5);
    const tab = new THREE.Mesh(tabGeo, slabMat.clone());
    tab.position.set(0, -thick * 0.5 - 0.05, printer.d * 0.5 + 8);
    tab.castShadow = true;
    this.plateGroup.add(tab);

    // Top printed surface with millimeter grid texture
    if (showGrid) {
      const tex = getBuildPlateTexture(printer.w, printer.d, dark);
      const topGeo = new THREE.PlaneGeometry(printer.w, printer.d);
      const topMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: dark ? 0.58 : 0.78,
        metalness: dark ? 0.14 : 0.02,
      });
      const top = new THREE.Mesh(topGeo, topMat);
      top.rotation.x = -Math.PI / 2;
      top.position.y = 0.01;
      top.receiveShadow = true;
      this.plateGroup.add(top);
    }

    // Subtle RGB origin axes at front-left corner of plate
    const ox = -printer.w * 0.5 - 2, oz = printer.d * 0.5 + 2;
    const axisGeo = (to: [number, number, number]) =>
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(ox, 0.6, oz), new THREE.Vector3(ox + to[0], 0.6 + to[1], oz + to[2])]);
    this.plateGroup.add(new THREE.Line(axisGeo([22, 0, 0]), new THREE.LineBasicMaterial({ color: '#e11d48' })));
    this.plateGroup.add(new THREE.Line(axisGeo([0, 22, 0]), new THREE.LineBasicMaterial({ color: '#2563eb' })));
    this.plateGroup.add(new THREE.Line(axisGeo([0, 0, -22]), new THREE.LineBasicMaterial({ color: '#16a34a' })));

    // Optional build-volume wireframe cage
    if (showCage) {
      const boxGeo = new THREE.BoxGeometry(printer.w, printer.h, printer.d);
      const edges = new THREE.EdgesGeometry(boxGeo);
      boxGeo.dispose();
      const mat = new THREE.LineBasicMaterial({
        color: dark ? '#d4af6a' : '#94a3b8',
        transparent: true,
        opacity: 0.35,
      });
      this.cageLines = new THREE.LineSegments(edges, mat);
      this.cageLines.position.y = printer.h * 0.5;
      this.plateGroup.add(this.cageLines);
    }

    (this.shadowPlane.material as THREE.ShadowMaterial).opacity = dark ? 0.34 : 0.14;
  }

  public syncLighting(cfg: LightingConfig, theme: ThemeMode): void {
    const az = THREE.MathUtils.degToRad(cfg.azimuth);
    const el = THREE.MathUtils.degToRad(cfg.elevation);
    const dist = 380;
    this.keyLight.position.set(
      Math.cos(el) * Math.cos(az) * dist,
      Math.sin(el) * dist,
      Math.cos(el) * Math.sin(az) * dist,
    );
    this.renderer.toneMappingExposure = cfg.exposure * (theme === 'graphite' ? 1.04 : 1.06);
    this.scene.environmentIntensity = cfg.envIntensity * (theme === 'graphite' ? 1.05 : 0.88);
    this.keyLight.intensity = theme === 'graphite' ? 2.15 : 1.75;
    this.keyLight.shadow.radius = 2.0 + cfg.shadowSoftness * 3.0;
    this.keyLight.castShadow = cfg.shadowSoftness > 0.02;
    this.showDims = cfg.showDims;
    if (Math.abs(this.perspCam.fov - cfg.fov) > 0.1) {
      this.perspCam.fov = cfg.fov;
      this.perspCam.updateProjectionMatrix();
      this.syncOrthoFrustum();
    }
  }

  public syncScene(opts: {
    objects: SceneObject[];
    selectedIds: string[];
    amsSlots: string[];
    shadeMode: ShadeMode;
    wireframe: boolean;
    showLayerLines: boolean;
    slicePct: number;
    slicerOpen: boolean;
    printerH: number;
    toolMode: ToolMode;
    snapMm: number;
    ortho: boolean;
    turntable: boolean;
    sculpt: { brush: SculptBrush; radius: number; strength: number; symmetry: 'none' | 'x' };
    stampSizeMm?: number;
    theme: ThemeMode;
  }): void {
    this.toolMode = opts.toolMode;
    this.turntable = opts.turntable;
    this.sculptCfg = opts.sculpt;
    if (opts.stampSizeMm) this.stampRadius = Math.max(3, opts.stampSizeMm * 0.5);
    this.selectedIds = new Set(opts.selectedIds);
    this.primaryId = opts.selectedIds[0] || null;
    this.host.dataset.tool = opts.toolMode;

    // Camera mode switch
    if (this.ortho !== opts.ortho) {
      this.ortho = opts.ortho;
      if (this.ortho) {
        this.orthoCam.position.copy(this.perspCam.position);
        this.orthoCam.quaternion.copy(this.perspCam.quaternion);
        this.syncOrthoFrustum();
        this.activeCam = this.orthoCam;
      } else {
        this.perspCam.position.copy(this.orthoCam.position);
        this.perspCam.quaternion.copy(this.orthoCam.quaternion);
        this.activeCam = this.perspCam;
      }
      this.orbit.object = this.activeCam;
      this.transform.camera = this.activeCam;
      this.orbit.update();
    }

    // Z-Layer Slicer Clipping Plane
    this.sliceActive = opts.slicerOpen && opts.slicePct < 99.5;
    let maxH = 120;
    for (const o of opts.objects) {
      if (!o.visible || o.isHole) continue;
      const g = getObjectGeometry(o);
      g.computeBoundingBox();
      if (g.boundingBox) maxH = Math.max(maxH, o.pos[2] + g.boundingBox.max.y * o.scale[2]);
    }
    const clipY = Math.max(0.5, (opts.slicePct / 100) * Math.min(opts.printerH, maxH + 4));
    this.slicePlane.constant = clipY;
    const activePlane = this.sliceActive ? this.slicePlane : null;

    // Sync meshes
    const keep = new Set<string>();
    this.objMap.clear();
    let glowSum = new THREE.Vector3();
    let glowCount = 0;

    for (const obj of opts.objects) {
      this.objMap.set(obj.id, obj);
      if (!obj.visible) continue;
      keep.add(obj.id);
      const geo = getObjectGeometry(obj);
      let mesh = this.meshMap.get(obj.id);
      const mat = buildMaterialForObject(obj, opts.amsSlots, opts.shadeMode, activePlane, opts.showLayerLines, opts.wireframe);

      if (!mesh) {
        mesh = new THREE.Mesh(geo, mat);
        mesh.userData.objId = obj.id;
        mesh.castShadow = !obj.isHole && opts.shadeMode !== 'xray';
        mesh.receiveShadow = !obj.isHole;
        this.modelsGroup.add(mesh);
        this.meshMap.set(obj.id, mesh);
      } else {
        if (mesh.geometry !== geo) mesh.geometry = geo;
        const oldMat = mesh.material;
        mesh.material = mat;
        if (Array.isArray(oldMat)) oldMat.forEach((m) => m.dispose());
        else oldMat.dispose();
        mesh.castShadow = !obj.isHole && opts.shadeMode !== 'xray';
      }

      mesh.position.set(obj.pos[0], obj.pos[2], obj.pos[1]);
      mesh.rotation.set(
        THREE.MathUtils.degToRad(obj.rot[0]),
        THREE.MathUtils.degToRad(obj.rot[2]),
        THREE.MathUtils.degToRad(obj.rot[1]),
        'YXZ',
      );
      mesh.scale.set(obj.scale[0], obj.scale[2], obj.scale[1]);
      mesh.updateMatrixWorld();

      if (obj.emissiveHex && (obj.emissiveIntensity ?? 0) > 0.2) {
        glowSum.add(new THREE.Vector3(obj.pos[0], obj.pos[2] + 10, obj.pos[1] + 16));
        glowCount++;
      }
    }

    // Remove deleted/hidden meshes
    for (const [id, mesh] of Array.from(this.meshMap.entries())) {
      if (!keep.has(id)) {
        if (this.transform.object === mesh) this.transform.detach();
        this.modelsGroup.remove(mesh);
        const m = mesh.material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else m.dispose();
        this.meshMap.delete(id);
      }
    }

    // Warm LED glow spill light
    if (glowCount > 0 && opts.shadeMode === 'pbr') {
      glowSum.divideScalar(glowCount);
      this.ledGlowLight.position.copy(glowSum);
      this.ledGlowLight.intensity = opts.theme === 'graphite' ? 280 : 120;
    } else {
      this.ledGlowLight.intensity = 0;
    }

    // Selection gizmo (TransformControls)
    const primaryObj = this.primaryId ? this.objMap.get(this.primaryId) : null;
    const primaryMesh = this.primaryId ? this.meshMap.get(this.primaryId) : null;
    const gizmoAllowed =
      primaryObj &&
      primaryMesh &&
      !primaryObj.locked &&
      (opts.toolMode === 'move' || opts.toolMode === 'rotate' || opts.toolMode === 'scale');

    if (gizmoAllowed && primaryMesh) {
      const mode = opts.toolMode === 'move' ? 'translate' : opts.toolMode === 'rotate' ? 'rotate' : 'scale';
      this.transform.setMode(mode);
      this.transform.setTranslationSnap(opts.snapMm > 0 ? opts.snapMm : null);
      this.transform.setRotationSnap(opts.snapMm > 0 ? THREE.MathUtils.degToRad(15) : null);
      this.transform.setScaleSnap(opts.snapMm > 0 ? 0.05 : null);
      if (this.transform.object !== primaryMesh) this.transform.attach(primaryMesh);
      this.transformHelper.visible = true;
    } else {
      this.transform.detach();
      this.transformHelper.visible = false;
    }

    (this.selBoxHelper.material as THREE.LineBasicMaterial).color.set(
      opts.theme === 'graphite' ? '#d4af6a' : '#c91872',
    );
    if (opts.toolMode !== 'sculpt' && opts.toolMode !== 'stamp') this.hoverRing.visible = false;
    this.updateSelectionBox();
  }

  private updateSelectionBox(): void {
    this.selBox.makeEmpty();
    let any = false;
    for (const id of this.selectedIds) {
      const m = this.meshMap.get(id);
      if (m) {
        this.selBox.expandByObject(m);
        any = true;
      }
    }
    this.selBoxHelper.visible = any && this.selectedIds.size > 0;
  }

  public autoFrame(objects?: SceneObject[]): void {
    const box = new THREE.Box3();
    if (objects && objects.length) {
      for (const o of objects) {
        if (!o.visible) continue;
        const g = getObjectGeometry(o);
        g.computeBoundingBox();
        if (g.boundingBox) box.union(g.boundingBox.clone().applyMatrix4(sceneObjToThreeMatrix(o)));
      }
    } else {
      box.setFromObject(this.modelsGroup);
    }

    if (box.isEmpty()) {
      this.orbit.target.set(0, 26, 0);
      this.perspCam.position.set(170, 155, 240);
    } else {
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z, 68);
      const dist = maxDim * 2.85;
      this.orbit.target.set(center.x, Math.max(16, center.y + maxDim * 0.02), center.z);
      this.perspCam.position.set(center.x + dist * 0.36, center.y + dist * 0.34, center.z + dist * 0.88);
    }
    if (this.ortho) {
      this.orthoCam.position.copy(this.perspCam.position);
      this.syncOrthoFrustum();
    }
    this.orbit.update();
    this.needsRender = true;
  }

  public setCameraPreset(preset: 'iso' | 'front' | 'back' | 'left' | 'right' | 'top'): void {
    const t = this.orbit.target;
    const dist = Math.max(110, this.activeCam.position.distanceTo(t));
    const dirs: Record<string, [number, number, number]> = {
      iso: [0.46, 0.38, 0.80],
      front: [0, 0.14, 1],
      back: [0, 0.14, -1],
      right: [1, 0.14, 0],
      left: [-1, 0.14, 0],
      top: [0, 0.999, 0.04],
    };
    const d = new THREE.Vector3(...(dirs[preset] || dirs.iso)).normalize().multiplyScalar(dist);
    this.perspCam.position.copy(t).add(d);
    this.orthoCam.position.copy(this.perspCam.position);
    this.syncOrthoFrustum();
    this.orbit.update();
    this.needsRender = true;
  }

  public clearMeasure(): void {
    this.measurePts = [];
    this.rebuildMeasureVisuals();
    this.lastHudSig = '';
    this.needsRender = true;
  }

  private rebuildMeasureVisuals(): void {
    while (this.measureGroup.children.length) {
      const c = this.measureGroup.children.pop() as THREE.Mesh;
      c.geometry?.dispose();
      if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
      else c.material?.dispose();
    }
    for (const pt of this.measurePts) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 16, 12),
        new THREE.MeshBasicMaterial({ color: '#c91872', depthTest: false }),
      );
      dot.position.copy(pt);
      dot.renderOrder = 30;
      this.measureGroup.add(dot);
    }
    if (this.measurePts.length === 2) {
      const geo = new THREE.BufferGeometry().setFromPoints(this.measurePts);
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#c91872', depthTest: false }));
      line.renderOrder = 29;
      this.measureGroup.add(line);
    }
  }

  public captureCleanSnapshot(includeFloor = false, bgColor: string | null = null): string {
    const prevSel = this.selBoxHelper.visible;
    const prevTrans = this.transformHelper.visible;
    const prevRing = this.hoverRing.visible;
    const prevPlate = this.plateGroup.visible;
    const prevShadow = this.shadowPlane.visible;
    const prevCage = this.cageLines ? this.cageLines.visible : false;
    const prevMeas = this.measureGroup.visible;

    this.selBoxHelper.visible = false;
    this.transformHelper.visible = false;
    this.hoverRing.visible = false;
    this.measureGroup.visible = false;
    this.plateGroup.visible = includeFloor;
    this.shadowPlane.visible = includeFloor;
    if (this.cageLines) this.cageLines.visible = false;

    const prevBg = this.scene.background;
    if (bgColor && includeFloor) {
      this.scene.background = new THREE.Color(bgColor);
      this.renderer.setClearColor(new THREE.Color(bgColor), 1);
    } else {
      this.scene.background = null;
      this.renderer.setClearColor(0x000000, 0);
    }

    this.renderer.render(this.scene, this.activeCam);
    const dataUrl = this.renderer.domElement.toDataURL('image/png');

    this.scene.background = prevBg;
    this.renderer.setClearColor(0x000000, 0);
    this.selBoxHelper.visible = prevSel;
    this.transformHelper.visible = prevTrans;
    this.hoverRing.visible = prevRing;
    this.measureGroup.visible = prevMeas;
    this.plateGroup.visible = prevPlate;
    this.shadowPlane.visible = prevShadow;
    if (this.cageLines) this.cageLines.visible = prevCage;
    this.renderer.render(this.scene, this.activeCam);
    return dataUrl;
  }

  private raycastModels(clientX: number, clientY: number): THREE.Intersection | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointerNdc, this.activeCam);
    const meshes = Array.from(this.meshMap.values());
    const hits = this.raycaster.intersectObjects(meshes, false);
    return hits.length ? hits[0] : null;
  }

  private applySculptDab(mesh: THREE.Mesh, worldPt: THREE.Vector3, worldNormal: THREE.Vector3): void {
    const id = mesh.userData.objId as string;
    const obj = this.objMap.get(id);
    if (!obj || obj.locked) return;

    // Ensure unique mutable subdivided geometry for smooth clay sculpting
    let geo = mesh.geometry;
    if (!mesh.userData.sculptOwned) {
      geo = geo.clone();
      if (geo.getAttribute('position').count / 3 < 2800) {
        const sub = subdivideGeometryOnce(geo, 16000);
        if (sub !== geo) { geo.dispose(); geo = sub; }
      }
      mesh.geometry = geo;
      mesh.userData.sculptOwned = true;
    }

    const invMat = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
    const localCenter = worldPt.clone().applyMatrix4(invMat);
    const normalMat = new THREE.Matrix3().getNormalMatrix(invMat);
    const localNorm = worldNormal.clone().applyMatrix3(normalMat).normalize();

    const avgScale = Math.max(0.1, (Math.abs(obj.scale[0]) + Math.abs(obj.scale[1]) + Math.abs(obj.scale[2])) / 3);
    const radiusLocal = this.sculptCfg.radius / avgScale;
    const r2 = radiusLocal * radiusLocal;
    const amp = (this.sculptCfg.radius * 0.052 * this.sculptCfg.strength) / avgScale;
    const brush = this.sculptCfg.brush;

    const centers = [localCenter];
    const norms = [localNorm];
    if (this.sculptCfg.symmetry === 'x') {
      centers.push(new THREE.Vector3(-localCenter.x, localCenter.y, localCenter.z));
      norms.push(new THREE.Vector3(-localNorm.x, localNorm.y, localNorm.z));
    }

    const pos = geo.getAttribute('position');
    const v = new THREE.Vector3();

    for (let s = 0; s < centers.length; s++) {
      const c = centers[s];
      const n = norms[s];
      // For smooth/flatten, estimate local average position
      let avgX = 0, avgY = 0, avgZ = 0, avgW = 0;
      if (brush === 'smooth' || brush === 'flatten') {
        for (let i = 0; i < pos.count; i++) {
          const dx = pos.getX(i) - c.x, dy = pos.getY(i) - c.y, dz = pos.getZ(i) - c.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < r2) {
            const w = 1 - Math.sqrt(d2) / radiusLocal;
            avgX += pos.getX(i) * w; avgY += pos.getY(i) * w; avgZ += pos.getZ(i) * w; avgW += w;
          }
        }
        if (avgW > 0) { avgX /= avgW; avgY /= avgW; avgZ /= avgW; }
      }

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        const dx = vx - c.x, dy = vy - c.y, dz = vz - c.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= r2) continue;
        const t = 1 - Math.sqrt(d2) / radiusLocal;
        const falloff = t * t * (3 - 2 * t);

        if (brush === 'inflate' || brush === 'carve') {
          const dir = brush === 'inflate' ? 1 : -1;
          pos.setXYZ(i, vx + n.x * amp * falloff * dir, vy + n.y * amp * falloff * dir, vz + n.z * amp * falloff * dir);
        } else if (brush === 'smooth' && avgW > 0) {
          const k = falloff * 0.16 * this.sculptCfg.strength;
          pos.setXYZ(i, vx + (avgX - vx) * k, vy + (avgY - vy) * k, vz + (avgZ - vz) * k);
        } else if (brush === 'flatten' && avgW > 0) {
          v.set(vx - avgX, vy - avgY, vz - avgZ);
          const proj = v.dot(n);
          const k = falloff * 0.28 * this.sculptCfg.strength;
          pos.setXYZ(i, vx - n.x * proj * k, vy - n.y * proj * k, vz - n.z * proj * k);
        } else if (brush === 'pinch') {
          const k = falloff * 0.10 * this.sculptCfg.strength;
          pos.setXYZ(i, vx + (c.x - vx) * k, vy + (c.y - vy) * k, vz + (c.z - vz) * k);
        }
      }
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.set(e.clientX, e.clientY);
    if (e.button !== 0) return;

    if (this.toolMode === 'sculpt') {
      const hit = this.raycastModels(e.clientX, e.clientY);
      if (hit && hit.face) {
        const mesh = hit.object as THREE.Mesh;
        const wn = hit.face.normal.clone().transformDirection(mesh.matrixWorld).normalize();
        this.isSculpting = true;
        this.sculptTargetId = mesh.userData.objId as string;
        this.orbit.enabled = false;
        this.lastSculptPt.set(e.clientX, e.clientY);
        this.cb.onTransformStart();
        this.applySculptDab(mesh, hit.point, wn);
      }
      return;
    }

    if (this.toolMode === 'measure') {
      const hit = this.raycastModels(e.clientX, e.clientY);
      if (hit) {
        if (this.measurePts.length >= 2) this.measurePts = [];
        this.measurePts.push(hit.point.clone());
        this.rebuildMeasureVisuals();
        this.lastHudSig = '';
        this.needsRender = true;
      }
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.toolMode === 'sculpt') {
      const hit = this.raycastModels(e.clientX, e.clientY);
      if (hit && hit.face) {
        const mesh = hit.object as THREE.Mesh;
        const wn = hit.face.normal.clone().transformDirection(mesh.matrixWorld).normalize();
        this.hoverRing.visible = true;
        this.hoverRing.position.copy(hit.point).addScaledVector(wn, 0.6);
        this.hoverRing.scale.setScalar(this.sculptCfg.radius);
        this.hoverRing.lookAt(hit.point.clone().add(wn));
        this.needsRender = true;

        if (this.isSculpting && this.sculptTargetId === mesh.userData.objId) {
          const distPx = Math.hypot(e.clientX - this.lastSculptPt.x, e.clientY - this.lastSculptPt.y);
          if (distPx >= 5) {
            this.lastSculptPt.set(e.clientX, e.clientY);
            this.applySculptDab(mesh, hit.point, wn);
          }
        }
      } else if (this.hoverRing.visible) {
        this.hoverRing.visible = false;
        this.needsRender = true;
      }
    }
    if (this.toolMode === 'stamp') {
      const hit = this.raycastModels(e.clientX, e.clientY);
      if (hit && hit.face) {
        const mesh = hit.object as THREE.Mesh;
        const wn = hit.face.normal.clone().transformDirection(mesh.matrixWorld).normalize();
        this.hoverRing.visible = true;
        this.hoverRing.position.copy(hit.point).addScaledVector(wn, 0.7);
        this.hoverRing.scale.setScalar(this.stampRadius);
        this.hoverRing.lookAt(hit.point.clone().add(wn));
        this.needsRender = true;
      } else if (this.hoverRing.visible) {
        this.hoverRing.visible = false;
        this.needsRender = true;
      }
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.isSculpting && this.sculptTargetId) {
      this.isSculpting = false;
      this.orbit.enabled = true;
      const mesh = this.meshMap.get(this.sculptTargetId);
      const id = this.sculptTargetId;
      this.sculptTargetId = null;
      if (mesh && mesh.userData.sculptOwned) {
        const clean = normalizeGeometry(mesh.geometry, false, true);
        mesh.geometry = clean;
        mesh.userData.sculptOwned = false;
        invalidateBakedCache(id);
        const posArr = Array.from(clean.getAttribute('position').array as Float32Array);
        const normArr = Array.from(clean.getAttribute('normal').array as Float32Array);
        this.cb.onSculptCommit(id, posArr, normArr);
      }
      return;
    }

    if (e.button !== 0 || this.transform.dragging) return;
    if (this.toolMode === 'measure' || this.toolMode === 'sculpt') return;
    if (e.target !== this.renderer.domElement) return;
    const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (moved > 5) return;

    const hit = this.raycastModels(e.clientX, e.clientY);
    if (this.toolMode === 'stamp') {
      if (hit && hit.face && this.cb.onSurfaceStamp) {
        const mesh = hit.object as THREE.Mesh;
        const wn = hit.face.normal.clone().transformDirection(mesh.matrixWorld).normalize();
        this.cb.onSurfaceStamp(
          [hit.point.x, hit.point.y, hit.point.z],
          [wn.x, wn.y, wn.z],
          mesh.userData.objId as string,
        );
      }
      return;
    }
    if (hit) {
      this.cb.onSelect(hit.object.userData.objId as string, e.shiftKey);
    } else if (!e.shiftKey) {
      this.cb.onSelect(null, false);
    }
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    const hit = this.raycastModels(e.clientX, e.clientY);
    const id = hit ? (hit.object.userData.objId as string) : null;
    this.cb.onContextMenu(e.clientX, e.clientY, id);
  };

  private projectToScreen(v: THREE.Vector3): { x: number; y: number; ok: boolean } {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const p = v.clone().project(this.activeCam);
    return {
      x: Math.round(rect.left + (p.x * 0.5 + 0.5) * rect.width),
      y: Math.round(rect.top + (-p.y * 0.5 + 0.5) * rect.height),
      ok: p.z >= -1 && p.z <= 1,
    };
  }

  private emitHudIfChanged(): void {
    const m = this.activeCam.matrixWorldInverse.elements;
    const camMatrix = [
      Number(m[0].toFixed(3)), Number(m[4].toFixed(3)), Number(m[8].toFixed(3)),
      Number(m[1].toFixed(3)), Number(m[5].toFixed(3)), Number(m[9].toFixed(3)),
      Number(m[2].toFixed(3)), Number(m[6].toFixed(3)), Number(m[10].toFixed(3)),
    ];

    const dims: DimLabel[] = [];
    if (this.showDims && this.selBoxHelper.visible && !this.selBox.isEmpty()) {
      const b = this.selBox;
      const w = b.max.x - b.min.x;
      const h = b.max.y - b.min.y;
      const d = b.max.z - b.min.z;
      const pw = this.projectToScreen(new THREE.Vector3((b.min.x + b.max.x) * 0.5, b.min.y + 1, b.max.z + 9));
      const pd = this.projectToScreen(new THREE.Vector3(b.max.x + 11, b.min.y + 1, (b.min.z + b.max.z) * 0.5));
      const ph = this.projectToScreen(new THREE.Vector3(b.max.x + 12, (b.min.y + b.max.y) * 0.5, b.max.z));
      dims.push({ id: 'w', text: `${w.toFixed(1)} mm`, x: pw.x, y: pw.y, visible: pw.ok && w > 0.5 });
      dims.push({ id: 'd', text: `${d.toFixed(1)} mm`, x: pd.x, y: pd.y, visible: pd.ok && d > 0.5 });
      dims.push({ id: 'h', text: `${h.toFixed(1)} mm`, x: ph.x, y: ph.y, visible: ph.ok && h > 0.5 });
    }

    let measureDistMm: number | null = null;
    let measureDelta: [number, number, number] | null = null;
    if (this.measurePts.length === 2) {
      const [a, b] = this.measurePts;
      measureDistMm = Number(a.distanceTo(b).toFixed(2));
      measureDelta = [
        Number(Math.abs(b.x - a.x).toFixed(1)),
        Number(Math.abs(b.z - a.z).toFixed(1)),
        Number(Math.abs(b.y - a.y).toFixed(1)),
      ];
    }

    const sig = `${camMatrix.join(',')}|${this.ortho}|${dims.map((x) => `${x.x},${x.y},${x.text}`).join(';')}|${measureDistMm}`;
    if (sig !== this.lastHudSig) {
      this.lastHudSig = sig;
      this.cb.onHudUpdate({ camMatrix, ortho: this.ortho, dims, measureDistMm, measureDelta });
    }
  }

  private animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (this.turntable && !this.transform.dragging && !this.isSculpting) {
      const t = this.orbit.target;
      const off = this.activeCam.position.clone().sub(t);
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.008);
      this.activeCam.position.copy(t).add(off);
      if (this.ortho) this.perspCam.position.copy(this.activeCam.position);
      this.needsRender = true;
    }
    const orbitChanged = this.orbit.update();
    if (orbitChanged || this.needsRender || this.transform.dragging || this.isSculpting) {
      this.needsRender = false;
      this.renderer.render(this.scene, this.activeCam);
      this.emitHudIfChanged();
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('contextmenu', this.onContextMenu);
    this.orbit.dispose();
    this.transform.dispose();
    this.envTex.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    dom.remove();
  }
}
